const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const { jwtSecret, jwtExpire } = require('../config/env');

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role,
      institution_id: user.institution_id
    },
    jwtSecret,
    { expiresIn: jwtExpire }
  );
};

// ─── Lockout stages ───────────────────────────────────────────────────────────
// Stage 1: 5 failures  → locked 10 min,  then 3 attempts allowed
// Stage 2: 3 failures  → locked 30 min,  then 1 attempt allowed
// Stage 3: 1 failure   → permanently locked (status = LOCKED)
// ─────────────────────────────────────────────────────────────────────────────

const STAGES = [
  { maxAttempts: 5, lockMinutes: 10,  nextMaxAttempts: 3  },
  { maxAttempts: 3, lockMinutes: 30,  nextMaxAttempts: 1  },
  { maxAttempts: 1, lockMinutes: null, nextMaxAttempts: 0 }, // permanent
];

/**
 * Returns lockout info for a username.
 * { locked: bool, secondsLeft: number, permanent: bool, attemptsLeft: number }
 */
async function getLockoutInfo(username) {
  // Count recent failed attempts in windows
  const now = new Date();

  // Get all failed attempts ordered newest first
  const [rows] = await db.query(
    `SELECT attempted_at FROM login_attempts
     WHERE username = ? AND success = 0
     ORDER BY attempted_at DESC`,
    [username]
  );

  if (rows.length === 0) {
    return { locked: false, secondsLeft: 0, permanent: false, attemptsLeft: STAGES[0].maxAttempts };
  }

  // ── Stage 3 check: permanent lock ──
  // If user has >= 5+3+1 = 9 total failures and last lock window expired once already,
  // we track via users.status = 'LOCKED' (set in login handler).
  // Here we just compute stage from attempt counts in time windows.

  // Count failures in last 10 min
  const t10 = new Date(now - 10 * 60 * 1000);
  const t30 = new Date(now - 30 * 60 * 1000);

  const failsLast10 = rows.filter(r => new Date(r.attempted_at) >= t10).length;
  const failsLast30 = rows.filter(r => new Date(r.attempted_at) >= t30).length;

  // Stage 1: 5+ failures in last 10 min window
  if (failsLast10 >= STAGES[0].maxAttempts) {
    const oldest5InWindow = rows.filter(r => new Date(r.attempted_at) >= t10)
      .sort((a, b) => new Date(a.attempted_at) - new Date(b.attempted_at));
    // Lock started when the 5th failure happened
    const lockStart = new Date(oldest5InWindow[STAGES[0].maxAttempts - 1]?.attempted_at || now);
    const unlockAt = new Date(lockStart.getTime() + 10 * 60 * 1000);
    const secondsLeft = Math.ceil((unlockAt - now) / 1000);
    if (secondsLeft > 0) {
      return { locked: true, secondsLeft, permanent: false, attemptsLeft: 0, stage: 1 };
    }
    // Lock expired — now in stage 2 window: 3 attempts allowed
    const failsAfterUnlock = rows.filter(r => new Date(r.attempted_at) >= unlockAt).length;
    if (failsAfterUnlock >= STAGES[1].maxAttempts) {
      // Stage 2 lock: 30 min
      const lockStart2 = rows.filter(r => new Date(r.attempted_at) >= unlockAt)
        .sort((a, b) => new Date(a.attempted_at) - new Date(b.attempted_at))[STAGES[1].maxAttempts - 1];
      const unlockAt2 = new Date(new Date(lockStart2.attempted_at).getTime() + 30 * 60 * 1000);
      const secondsLeft2 = Math.ceil((unlockAt2 - now) / 1000);
      if (secondsLeft2 > 0) {
        return { locked: true, secondsLeft: secondsLeft2, permanent: false, attemptsLeft: 0, stage: 2 };
      }
      // Stage 2 lock expired — 1 attempt allowed
      const failsAfterUnlock2 = rows.filter(r => new Date(r.attempted_at) >= unlockAt2).length;
      if (failsAfterUnlock2 >= STAGES[2].maxAttempts) {
        // Permanent lock
        return { locked: true, secondsLeft: 0, permanent: true, attemptsLeft: 0, stage: 3 };
      }
      return { locked: false, secondsLeft: 0, permanent: false, attemptsLeft: STAGES[2].maxAttempts - failsAfterUnlock2, stage: 2 };
    }
    return { locked: false, secondsLeft: 0, permanent: false, attemptsLeft: STAGES[1].maxAttempts - failsAfterUnlock, stage: 1 };
  }

  // Not yet at stage 1 threshold
  return {
    locked: false,
    secondsLeft: 0,
    permanent: false,
    attemptsLeft: STAGES[0].maxAttempts - failsLast10,
    stage: 0
  };
}

// Login
exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const ip = req.ip || req.connection?.remoteAddress || 'unknown';

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password are required.' });
    }

    // ── Find user ──
    const [users] = await db.query(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );

    // If user not found, still record attempt to prevent username enumeration
    if (users.length === 0) {
      await db.query(
        'INSERT INTO login_attempts (username, ip_address, success) VALUES (?, ?, 0)',
        [username, ip]
      );
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });
    }

    const user = users[0];

    // ── Permanent lock check ──
    if (user.status === 'LOCKED') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been permanently locked due to too many failed login attempts. Please contact the administrator.',
        permanent: true
      });
    }

    // ── Lockout stage check ──
    const lockInfo = await getLockoutInfo(username);

    if (lockInfo.permanent) {
      // Set permanent lock in DB
      await db.query('UPDATE users SET status = ? WHERE id = ?', ['LOCKED', user.id]);
      return res.status(403).json({
        success: false,
        message: 'Your account has been permanently locked due to too many failed login attempts. Please contact the administrator.',
        permanent: true
      });
    }

    if (lockInfo.locked) {
      const mins = Math.ceil(lockInfo.secondsLeft / 60);
      return res.status(429).json({
        success: false,
        message: `Too many failed attempts. Account locked. Try again in ${mins} minute${mins !== 1 ? 's' : ''}.`,
        locked: true,
        secondsLeft: lockInfo.secondsLeft
      });
    }

    // ── Inactive check ──
    if (user.status === 'INACTIVE') {
      return res.status(403).json({ success: false, message: 'Your account is inactive. Contact the administrator.' });
    }

    // ── Verify password ──
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      // Record failed attempt
      await db.query(
        'INSERT INTO login_attempts (username, ip_address, success) VALUES (?, ?, 0)',
        [username, ip]
      );

      // Re-check lockout after recording
      const newLockInfo = await getLockoutInfo(username);

      if (newLockInfo.permanent) {
        await db.query('UPDATE users SET status = ? WHERE id = ?', ['LOCKED', user.id]);
        return res.status(403).json({
          success: false,
          message: 'Your account has been permanently locked due to too many failed login attempts. Please contact the administrator.',
          permanent: true
        });
      }

      if (newLockInfo.locked) {
        const mins = Math.ceil(newLockInfo.secondsLeft / 60);
        return res.status(429).json({
          success: false,
          message: `Too many failed attempts. Account locked for ${mins} minute${mins !== 1 ? 's' : ''}.`,
          locked: true,
          secondsLeft: newLockInfo.secondsLeft
        });
      }

      const left = newLockInfo.attemptsLeft;
      return res.status(401).json({
        success: false,
        message: `Invalid username or password. ${left > 0 ? `${left} attempt${left !== 1 ? 's' : ''} remaining before lockout.` : ''}`,
        attemptsLeft: left
      });
    }

    // ── Success ──
    // Record successful login & clear old failed attempts
    await db.query(
      'INSERT INTO login_attempts (username, ip_address, success) VALUES (?, ?, 1)',
      [username, ip]
    );
    await db.query(
      'UPDATE users SET last_login = NOW() WHERE id = ?',
      [user.id]
    );

    const token = generateToken(user);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          full_name: user.full_name,
          institution_id: user.institution_id
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get current user profile
exports.getProfile = async (req, res, next) => {
  try {
    const [users] = await db.query(
      `SELECT u.id, u.username, u.email, u.role, u.full_name, u.phone,
              u.institution_id, i.name as institution_name
       FROM users u
       LEFT JOIN institutions i ON u.institution_id = i.id
       WHERE u.id = ?`,
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, data: users[0] });
  } catch (error) {
    next(error);
  }
};

// Change password
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const [users] = await db.query(
      'SELECT password_hash FROM users WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const isMatch = await bcrypt.compare(currentPassword, users[0].password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await db.query(
      'UPDATE users SET password_hash = ? WHERE id = ?',
      [hashedPassword, req.user.id]
    );

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    next(error);
  }
};
