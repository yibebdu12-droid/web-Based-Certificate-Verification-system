const bcrypt = require('bcryptjs');
const db = require('../config/database');
const { generateQRCode } = require('../utils/qrGenerator');

// Review academic submissions
exports.reviewSubmissions = async (req, res, next) => {
  try {
    const { status } = req.query;
    const allowedStatuses = ['PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'NEEDS_CORRECTION'];
    let statusFilter = "asub.status IN ('PENDING', 'UNDER_REVIEW')";
    const params = [];
    if (status === 'ALL') {
      statusFilter = '1=1';
    } else if (status && allowedStatuses.includes(status)) {
      statusFilter = 'asub.status = ?';
      params.push(status);
    }

    const [submissions] = await db.query(
      `SELECT asub.*,
              asub.student_id as student_fk_id,
              s.student_id as student_code,
              u.full_name as student_name,
              u.profile_photo as student_photo,
              i.name as institution_name, i.code as institution_code
       FROM academic_submissions asub
       JOIN students s ON asub.student_id = s.id
       JOIN users u ON s.user_id = u.id
       JOIN institutions i ON asub.institution_id = i.id
       WHERE ${statusFilter}
       ORDER BY asub.submitted_at ASC`,
      params
    );

    res.json({ success: true, data: submissions });
  } catch (error) {
    next(error);
  }
};

// Approve/Reject/NeedsCorrection submission
exports.updateSubmissionStatus = async (req, res, next) => {
  try {
    const { submission_id, status, review_notes } = req.body;
    await db.query(
      `UPDATE academic_submissions
       SET status = ?, reviewed_by = ?, review_notes = ?, reviewed_at = NOW()
       WHERE id = ?`,
      [status, req.user.id, review_notes, submission_id]
    );
    res.json({ success: true, message: 'Submission status updated successfully' });
  } catch (error) {
    next(error);
  }
};

// Issue certificate
exports.issueCertificate = async (req, res, next) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const { student_id, academic_submission_id, certificate_type, program, level, gpa, grade, issue_date, expiry_date } = req.body;

    const numStudentId = parseInt(student_id, 10);
    const numSubmissionId = parseInt(academic_submission_id, 10);

    if (isNaN(numStudentId) || isNaN(numSubmissionId)) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'Invalid student or submission ID. Please select a valid submission.' });
    }

    const timestamp = Date.now();
    const certificate_id = `CERT-${timestamp}-${numStudentId}`;

    const [students] = await connection.query('SELECT institution_id FROM students WHERE id = ?', [numStudentId]);
    if (students.length === 0) throw new Error('Student not found');

    const institution_id = students[0].institution_id;
    const qr_code_path = await generateQRCode(certificate_id);

    const [result] = await connection.query(
      `INSERT INTO certificates
       (certificate_id, student_id, institution_id, academic_submission_id,
        certificate_type, program, level, gpa, grade, issue_date, expiry_date,
        qr_code_path, status, issued_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?)`,
      [certificate_id, numStudentId, institution_id, numSubmissionId,
       certificate_type, program, level, gpa || null, grade, issue_date, expiry_date || null,
       qr_code_path, req.user.id]
    );

    await connection.commit();
    res.status(201).json({ success: true, message: 'Certificate issued successfully', data: { certificate_id, id: result.insertId } });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

// Get institutions
exports.getInstitutions = async (req, res, next) => {
  try {
    const [institutions] = await db.query('SELECT * FROM institutions ORDER BY name ASC');
    res.json({ success: true, data: institutions });
  } catch (error) {
    next(error);
  }
};

exports.createInstitution = async (req, res, next) => {
  try {
    const { name, code, type, address, contact_email, contact_phone } = req.body;
    const [result] = await db.query(
      `INSERT INTO institutions (name, code, type, address, contact_email, contact_phone) VALUES (?, ?, ?, ?, ?, ?)`,
      [name, code, type, address, contact_email, contact_phone]
    );
    res.status(201).json({ success: true, message: 'Institution created successfully', data: { id: result.insertId } });
  } catch (error) {
    next(error);
  }
};

exports.updateInstitution = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, type, address, contact_email, contact_phone, status } = req.body;
    await db.query(
      `UPDATE institutions SET name=?, type=?, address=?, contact_email=?, contact_phone=?, status=? WHERE id=?`,
      [name, type, address, contact_email, contact_phone, status, id]
    );
    res.json({ success: true, message: 'Institution updated successfully' });
  } catch (error) {
    next(error);
  }
};

// Get users
exports.getUsers = async (req, res, next) => {
  try {
    const { role } = req.query;
    let query = `SELECT u.*, i.name as institution_name FROM users u LEFT JOIN institutions i ON u.institution_id = i.id`;
    const params = [];
    if (role) { query += ' WHERE u.role = ?'; params.push(role); }
    query += ' ORDER BY u.created_at DESC';
    const [users] = await db.query(query, params);
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

exports.createUser = async (req, res, next) => {
  try {
    const { username, email, password, role, institution_id, full_name, phone } = req.body;
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);
    const [result] = await db.query(
      `INSERT INTO users (username, email, password_hash, role, institution_id, full_name, phone) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [username, email, password_hash, role, institution_id || null, full_name, phone]
    );
    res.status(201).json({ success: true, message: 'User created successfully', data: { id: result.insertId } });
  } catch (error) {
    next(error);
  }
};

exports.updateUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    await db.query('UPDATE users SET status = ? WHERE id = ?', [status, id]);
    res.json({ success: true, message: 'User status updated successfully' });
  } catch (error) {
    next(error);
  }
};

exports.deleteInstitution = async (req, res, next) => {
  try {
    const { id } = req.params;
    // Check if institution has users linked
    const [users] = await db.query('SELECT id FROM users WHERE institution_id = ?', [id]);
    if (users.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete: ${users.length} user(s) are linked to this institution. Remove or reassign them first.`
      });
    }
    await db.query('DELETE FROM institutions WHERE id = ?', [id]);
    res.json({ success: true, message: 'Institution deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// Get CERTIFICATE corrections
exports.getCorrections = async (req, res, next) => {
  try {
    const [corrections] = await db.query(
      `SELECT c.*, s.student_id as student_code, u.full_name as student_name,
              cert.certificate_id, cert.certificate_type, cert.program,
              cert.level, cert.gpa, cert.grade
       FROM corrections c
       JOIN students s ON c.student_id = s.id
       JOIN users u ON s.user_id = u.id
       LEFT JOIN certificates cert ON c.reference_id = cert.id
       WHERE c.correction_type = 'CERTIFICATE'
       ORDER BY c.submitted_at DESC`
    );
    res.json({ success: true, data: corrections });
  } catch (error) {
    next(error);
  }
};

// Handle CERTIFICATE correction
exports.handleCorrection = async (req, res, next) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const { correction_id, action, response_notes, updated_data } = req.body;

    const [corrections] = await connection.query(
      'SELECT * FROM corrections WHERE id = ? AND correction_type = ?',
      [correction_id, 'CERTIFICATE']
    );

    if (corrections.length === 0) {
      await connection.rollback();
      return res.status(403).json({ success: false, message: 'Invalid correction type or not found' });
    }

    const correction = corrections[0];

    await connection.query(
      `UPDATE corrections SET status=?, handled_by=?, response_notes=?, handled_at=NOW() WHERE id=?`,
      [action === 'approve' ? 'APPROVED' : 'REJECTED', req.user.id, response_notes, correction_id]
    );

    if (action === 'approve' && updated_data) {
      const updates = [];
      const values = [];
      if (updated_data.program) { updates.push('program = ?'); values.push(updated_data.program); }
      if (updated_data.level)   { updates.push('level = ?');   values.push(updated_data.level); }
      if (updated_data.gpa)     { updates.push('gpa = ?');     values.push(updated_data.gpa); }
      if (updated_data.grade)   { updates.push('grade = ?');   values.push(updated_data.grade); }
      if (updates.length > 0) {
        values.push(correction.reference_id);
        await connection.query(`UPDATE certificates SET ${updates.join(', ')}, updated_at=NOW() WHERE id=?`, values);
      }

      // Update student full_name in users table if provided
      if (updated_data.student_name && updated_data.student_name.trim()) {
        const [stuRow] = await connection.query(
          'SELECT user_id FROM students WHERE id = ?', [correction.student_id]
        );
        if (stuRow.length > 0) {
          await connection.query(
            'UPDATE users SET full_name = ?, updated_at = NOW() WHERE id = ?',
            [updated_data.student_name.trim(), stuRow[0].user_id]
          );
        }
      }
    }

    await connection.commit();
    res.json({ success: true, message: `Correction ${action === 'approve' ? 'approved' : 'rejected'} successfully` });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

// Verification logs
exports.getVerificationLogs = async (req, res, next) => {
  try {
    const { startDate, endDate, result } = req.query;
    let query = `SELECT vl.*, u.full_name as verifier_name FROM verification_logs vl LEFT JOIN users u ON vl.verifier_id = u.id WHERE 1=1`;
    const params = [];
    if (startDate) { query += ' AND vl.verified_at >= ?'; params.push(startDate); }
    if (endDate)   { query += ' AND vl.verified_at <= ?'; params.push(endDate); }
    if (result)    { query += ' AND vl.verification_result = ?'; params.push(result); }
    query += ' ORDER BY vl.verified_at DESC LIMIT 1000';
    const [logs] = await db.query(query, params);
    res.json({ success: true, data: logs });
  } catch (error) {
    next(error);
  }
};

// Generate reports
exports.generateReports = async (req, res, next) => {
  try {
    const [stats] = await db.query(`
      SELECT
        (SELECT COUNT(*) FROM institutions WHERE status='ACTIVE') as active_institutions,
        (SELECT COUNT(*) FROM students WHERE status='ACTIVE') as active_students,
        (SELECT COUNT(*) FROM certificates WHERE status='ACTIVE') as active_certificates,
        (SELECT COUNT(*) FROM academic_submissions WHERE status='PENDING') as pending_submissions,
        (SELECT COUNT(*) FROM corrections WHERE status='PENDING') as pending_corrections,
        (SELECT COUNT(*) FROM verification_logs WHERE DATE(verified_at)=CURDATE()) as today_verifications
    `);
    res.json({ success: true, data: stats[0] });
  } catch (error) {
    next(error);
  }
};
