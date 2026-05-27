const db = require('../config/database');

// Get student dashboard data
exports.getDashboard = async (req, res, next) => {
  try {
    const [students] = await db.query(
      'SELECT * FROM students WHERE user_id = ?',
      [req.user.id]
    );

    if (students.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Student record not found' 
      });
    }

    const student = students[0];

    const [stats] = await db.query(`
      SELECT 
        (SELECT COUNT(*) FROM academic_submissions WHERE student_id = ?) as total_submissions,
        (SELECT COUNT(*) FROM certificates WHERE student_id = ? AND status = 'ACTIVE') as total_certificates,
        (SELECT COUNT(*) FROM corrections WHERE student_id = ? AND status = 'PENDING') as pending_corrections
    `, [student.id, student.id, student.id]);

    res.json({
      success: true,
      data: {
        student,
        stats: stats[0]
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get academic status
exports.getAcademicStatus = async (req, res, next) => {
  try {
    const [students] = await db.query(
      'SELECT id FROM students WHERE user_id = ?',
      [req.user.id]
    );

    if (students.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Student record not found' 
      });
    }

    const [submissions] = await db.query(
      `SELECT asub.*, i.name as institution_name, rev.full_name as reviewer_name
       FROM academic_submissions asub
       JOIN institutions i ON asub.institution_id = i.id
       LEFT JOIN users rev ON asub.reviewed_by = rev.id
       WHERE asub.student_id = ?
       ORDER BY asub.submitted_at DESC`,
      [students[0].id]
    );

    res.json({
      success: true,
      data: submissions
    });
  } catch (error) {
    next(error);
  }
};

// Get certificates
exports.getCertificates = async (req, res, next) => {
  try {
    const [students] = await db.query(
      'SELECT id FROM students WHERE user_id = ?',
      [req.user.id]
    );

    if (students.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Student record not found' 
      });
    }

    const [certificates] = await db.query(
      `SELECT cert.*, i.name as institution_name, 
              u.full_name as student_name, u.email as student_email,
              u.profile_photo as student_photo,
              s.student_id as student_code,
              iss.full_name as issued_by_name
       FROM certificates cert
       JOIN institutions i ON cert.institution_id = i.id
       JOIN students s ON cert.student_id = s.id
       JOIN users u ON s.user_id = u.id
       JOIN users iss ON cert.issued_by = iss.id
       WHERE cert.student_id = ?
       ORDER BY cert.issue_date DESC`,
      [students[0].id]
    );

    res.json({
      success: true,
      data: certificates
    });
  } catch (error) {
    next(error);
  }
};

// Request correction
exports.requestCorrection = async (req, res, next) => {
  try {
    const { correction_type, reference_id, description } = req.body;
    const attachment_path = req.file ? `/uploads/corrections/${req.file.filename}` : null;

    // Get student ID
    const [students] = await db.query(
      'SELECT id FROM students WHERE user_id = ?',
      [req.user.id]
    );

    if (students.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Student record not found' 
      });
    }

    // Check if student already has a pending correction for this reference
    const [existing] = await db.query(
      `SELECT id FROM corrections 
       WHERE student_id = ? AND correction_type = ? AND reference_id = ? AND status = 'PENDING'`,
      [students[0].id, correction_type, reference_id]
    );

    if (existing.length > 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'You already have a pending correction request for this item' 
      });
    }

    const [result] = await db.query(
      `INSERT INTO corrections (student_id, correction_type, reference_id, description, attachment_path)
       VALUES (?, ?, ?, ?, ?)`,
      [students[0].id, correction_type, reference_id, description, attachment_path]
    );

    res.status(201).json({
      success: true,
      message: 'Correction request submitted successfully',
      data: { id: result.insertId }
    });
  } catch (error) {
    next(error);
  }
};

// Get correction status
exports.getCorrectionStatus = async (req, res, next) => {
  try {
    const [students] = await db.query(
      'SELECT id FROM students WHERE user_id = ?',
      [req.user.id]
    );

    if (students.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Student record not found' 
      });
    }

    const [corrections] = await db.query(
      `SELECT c.*, h.full_name as handled_by_name
       FROM corrections c
       LEFT JOIN users h ON c.handled_by = h.id
       WHERE c.student_id = ?
       ORDER BY c.submitted_at DESC`,
      [students[0].id]
    );

    res.json({
      success: true,
      data: corrections
    });
  } catch (error) {
    next(error);
  }
};

// Get student profile (with photo)
exports.getProfile = async (req, res, next) => {
  try {
    // profile_photo may not exist yet — use COALESCE to handle gracefully
    const [rows] = await db.query(
      `SELECT u.id, u.username, u.full_name, u.email, u.phone,
              IFNULL(u.profile_photo, NULL) as profile_photo,
              s.student_id, s.program, s.level, s.gender, s.date_of_birth,
              s.address, s.enrollment_date, s.status,
              i.name as institution_name
       FROM users u
       JOIN students s ON s.user_id = u.id
       JOIN institutions i ON s.institution_id = i.id
       WHERE u.id = ?`,
      [req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Profile not found' });
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    // If profile_photo column doesn't exist yet, retry without it
    try {
      const [rows] = await db.query(
        `SELECT u.id, u.username, u.full_name, u.email, u.phone,
                NULL as profile_photo,
                s.student_id, s.program, s.level, s.gender, s.date_of_birth,
                s.address, s.enrollment_date, s.status,
                i.name as institution_name
         FROM users u
         JOIN students s ON s.user_id = u.id
         JOIN institutions i ON s.institution_id = i.id
         WHERE u.id = ?`,
        [req.user.id]
      );
      if (rows.length === 0) return res.status(404).json({ success: false, message: 'Profile not found' });
      res.json({ success: true, data: rows[0] });
    } catch (err) {
      next(err);
    }
  }
};

// Upload profile photo
exports.uploadProfilePhoto = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const photoPath = `/uploads/profiles/${req.file.filename}`;
    await db.query('UPDATE users SET profile_photo = ? WHERE id = ?', [photoPath, req.user.id]);
    res.json({ success: true, message: 'Profile photo updated', data: { profile_photo: photoPath } });
  } catch (error) {
    next(error);
  }
};
