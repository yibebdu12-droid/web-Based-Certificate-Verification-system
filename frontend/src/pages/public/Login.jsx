import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/authService';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Lockout state
  const [locked, setLocked] = useState(false);
  const [permanent, setPermanent] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [attemptsLeft, setAttemptsLeft] = useState(null);
  const timerRef = useRef(null);

  // Countdown timer
  useEffect(() => {
    if (locked && secondsLeft > 0) {
      timerRef.current = setInterval(() => {
        setSecondsLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setLocked(false);
            setError('');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [locked, secondsLeft]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (locked || permanent) return;

    setError('');
    setLoading(true);

    try {
      const response = await authService.login(formData.username, formData.password);

      if (response.success) {
        setAttemptsLeft(null);
        const user = response.data.user;
        switch (user.role) {
          case 'STUDENT':  navigate('/student/dashboard'); break;
          case 'SCHOOL':   navigate('/school/dashboard');  break;
          case 'ADMIN':    navigate('/admin/dashboard');   break;
          case 'VERIFIER': navigate('/verifier/verify');   break;
          default:         navigate('/');
        }
      }
    } catch (err) {
      const data = err.response?.data;

      if (data?.permanent) {
        setPermanent(true);
        setLocked(true);
        setError(data.message);
        return;
      }

      if (data?.locked && data?.secondsLeft) {
        setLocked(true);
        setSecondsLeft(data.secondsLeft);
        setError(data.message);
        return;
      }

      if (data?.attemptsLeft !== undefined) {
        setAttemptsLeft(data.attemptsLeft);
      }

      setError(data?.message || err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        {/* Header */}
        <div className="login-header">
          <div className="login-logo">🎓</div>
          <h2>Certificate Verification</h2>
          <p>Sign in to your account</p>
        </div>

        {/* Permanent lock */}
        {permanent && (
          <div className="alert alert-error" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🔒</div>
            <strong>Account Permanently Locked</strong>
            <p style={{ marginTop: 6, fontSize: 13 }}>
              Your account has been locked due to too many failed login attempts.
              Please contact the administrator to unlock your account.
            </p>
          </div>
        )}

        {/* Countdown lock */}
        {locked && !permanent && (
          <div className="lockout-box">
            <div className="lockout-icon">⏳</div>
            <div className="lockout-title">Account Temporarily Locked</div>
            <div className="lockout-timer">{formatTime(secondsLeft)}</div>
            <div className="lockout-msg">Too many failed attempts. Please wait before trying again.</div>
          </div>
        )}

        {/* Error (non-lock) */}
        {error && !locked && !permanent && (
          <div className="alert alert-error">
            {error}
            {attemptsLeft !== null && attemptsLeft > 0 && (
              <div style={{ marginTop: 4, fontSize: 12, opacity: 0.85 }}>
                ⚠️ {attemptsLeft} attempt{attemptsLeft !== 1 ? 's' : ''} remaining
              </div>
            )}
          </div>
        )}

        {/* Form — hidden when permanently locked */}
        {!permanent && (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                placeholder="Enter your username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
                disabled={locked}
                autoComplete="username"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="password-input-wrapper">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  disabled={locked}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  disabled={locked}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn login-btn"
              disabled={loading || locked}
            >
              {loading ? 'Signing in...' : locked ? `Locked (${formatTime(secondsLeft)})` : '🔐 Sign In'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
