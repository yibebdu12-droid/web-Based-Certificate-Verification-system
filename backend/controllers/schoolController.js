const bcrypt = require('bcryptjs');
const db = require('../config/database');

// Register new student
exports.registerStudent = async (req, res, next) => {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();

    const {
      username, email, password, full_name, phone,
      student_id, national_id, date_of_birth, gender,
      address, enrollment_date, program, level
    } = req.body;

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // Profile photo path (if uploaded)
    const profile_photo = req.file ? `/uploads/profiles/${req.file.filename}` : null;

    // Insert user
    const [userResult] = await connection.query(
      `INSERT INTO users (username, email, password_hash, role, institution_id, full_name, phone, profile_photo, status)
       VALUES (?, ?, ?, 'STUDENT', ?, ?, ?, ?, 'ACTIVE')`,
      [username, email, password_hash, req.user.institution_id, full_name, phone, profile_photo]
    );

    const userId = userResult.insertId;

    // Insert student
    await connection.query(
      `INSERT INTO students (user_id, institution_id, student_id, national_id, date_of_birth, 
                             gender, address, enrollment_date, program, level, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, req.user.institution_id, student_id, national_id || null, date_of_birth, 
       gender, address, enrollment_date, program, level, req.user.id]
    );

    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Student registered successfully',
      data: { userId, student_id }
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

// Submit academic data
exports.submitAcademicData = async (req, res, next) => {
  try {
    const {
      student_id, academic_year, semester, program, level,
      gpa, total_credits, subjects_data
    } = req.body;

    const documents_path = req.file ? `/uploads/documents/${req.file.filename}` : null;

    const [result] = await db.query(
      `INSERT INTO academic_submissions 
       (student_id, institution_id, submitted_by, academic_year, semester, program, level,
        gpa, total_credits, subjects_data, documents_path, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')`,
      [student_id, req.user.institution_id, req.user.id, academic_year, semester,
       program, level, gpa, total_credits, JSON.stringify(subjects_data), documents_path]
    );

    res.status(201).json({
      success: true,
      message: 'Academic data submitted successfully',
      data: { submission_id: result.insertId }
    });
  } catch (error) {
    next(error);
  }
};

// Get submission status
exports.getSubmissionStatus = async (req, res, next) => {
  try {
    const [submissions] = await db.query(
      `SELECT asub.*, s.student_id, s.user_id, u.full_name as student_name,
              rev.full_name as reviewer_name
       FROM academic_submissions asub
       JOIN students s ON asub.student_id = s.id
       JOIN users u ON s.user_id = u.id
       LEFT JOIN users rev ON asub.reviewed_by = rev.id
       WHERE asub.institution_id = ?
       ORDER BY asub.submitted_at DESC`,
      [req.user.institution_id]
    );

    res.json({
      success: true,
      data: submissions
    });
  } catch (error) {
    next(error);
  }
};

// Get students list
exports.getStudentsList = async (req, res, next) => {
  try {
    const [students] = await db.query(
      `SELECT s.*, u.username, u.email, u.full_name, u.phone, u.status as user_status
       FROM students s
       JOIN users u ON s.user_id = u.id
       WHERE s.institution_id = ?
       ORDER BY s.created_at DESC`,
      [req.user.institution_id]
    );

    res.json({
      success: true,
      data: students
    });
  } catch (error) {
    next(error);
  }
};

// Get ACADEMIC corrections only
exports.getCorrections = async (req, res, next) => {
  try {
    const [corrections] = await db.query(
      `SELECT c.*, s.student_id, u.full_name as student_name,
              asub.academic_year, asub.program, asub.level
       FROM corrections c
       JOIN students s ON c.student_id = s.id
       JOIN users u ON s.user_id = u.id
       LEFT JOIN academic_submissions asub ON c.reference_id = asub.id
       WHERE c.correction_type = 'ACADEMIC' 
       AND s.institution_id = ?
       ORDER BY c.submitted_at DESC`,
      [req.user.institution_id]
    );

    res.json({
      success: true,
      data: corrections
    });
  } catch (error) {
    next(error);
  }
};

// Handle ACADEMIC correction
exports.handleCorrection = async (req, res, next) => {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();

    const { correction_id, action, response_notes, updated_data } = req.body;

    // Verify correction belongs to this institution and is ACADEMIC
    const [corrections] = await connection.query(
      `SELECT c.*, s.institution_id 
       FROM corrections c
       JOIN students s ON c.student_id = s.id
       WHERE c.id = ? AND c.correction_type = 'ACADEMIC'`,
      [correction_id]
    );

    if (corrections.length === 0 || corrections[0].institution_id !== req.user.institution_id) {
      await connection.rollback();
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied or invalid correction type' 
      });
    }

    const correction = corrections[0];

    // Update correction status
    await connection.query(
      `UPDATE corrections 
       SET status = ?, handled_by = ?, response_notes = ?, handled_at = NOW()
       WHERE id = ?`,
      [action === 'approve' ? 'APPROVED' : 'REJECTED', req.user.id, response_notes, correction_id]
    );

    // If approved, update academic submission AND student profile data
    if (action === 'approve' && updated_data) {
      // Update academic_submissions
      const subUpdates = [];
      const subValues = [];
      if (updated_data.gpa)     { subUpdates.push('gpa = ?');     subValues.push(updated_data.gpa); }
      if (updated_data.program) { subUpdates.push('program = ?'); subValues.push(updated_data.program); }
      if (updated_data.level)   { subUpdates.push('level = ?');   subValues.push(updated_data.level); }
      if (updated_data.subjects_data) {
        subUpdates.push('subjects_data = ?');
        subValues.push(JSON.stringify(updated_data.subjects_data));
      }
      if (subUpdates.length > 0) {
        subValues.push(correction.reference_id);
        await connection.query(
          `UPDATE academic_submissions SET ${subUpdates.join(', ')}, updated_at = NOW() WHERE id = ?`,
          subValues
        );
      }

      // Also update students table (program and level)
      const stuUpdates = [];
      const stuValues = [];
      if (updated_data.program) { stuUpdates.push('program = ?'); stuValues.push(updated_data.program); }
      if (updated_data.level)   { stuUpdates.push('level = ?');   stuValues.push(updated_data.level); }
      if (stuUpdates.length > 0) {
        stuValues.push(correction.student_id);
        await connection.query(
          `UPDATE students SET ${stuUpdates.join(', ')}, updated_at = NOW() WHERE id = ?`,
          stuValues
        );
      }

      // Update student full_name in users table if provided
      if (updated_data.student_name && updated_data.student_name.trim()) {
        const [stuRow] = await connection.query('SELECT user_id FROM students WHERE id = ?', [correction.student_id]);
        if (stuRow.length > 0) {
          await connection.query(
            'UPDATE users SET full_name = ?, updated_at = NOW() WHERE id = ?',
            [updated_data.student_name.trim(), stuRow[0].user_id]
          );
        }
      }
    }

    await connection.commit();

    res.json({
      success: true,
      message: `Correction ${action === 'approve' ? 'approved' : 'rejected'} successfully`
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

// Get institution info (type, name) for the logged-in school user
exports.getInstitutionInfo = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, type, code FROM institutions WHERE id = ?',
      [req.user.institution_id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Institution not found' });
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    next(error);
  }
};

// Delete (revert) a student registration
// Only allowed if student has NO academic submissions yet
exports.deleteStudent = async (req, res, next) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params; // students.id

    // Verify student belongs to this institution
    const [students] = await connection.query(
      'SELECT s.*, u.id as user_id FROM students s JOIN users u ON s.user_id = u.id WHERE s.id = ? AND s.institution_id = ?',
      [id, req.user.institution_id]
    );

    if (students.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Student not found in your institution' });
    }

    // Block deletion if academic submissions exist
    const [subs] = await connection.query(
      'SELECT id FROM academic_submissions WHERE student_id = ?', [id]
    );
    if (subs.length > 0) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: `Cannot remove student: ${subs.length} academic submission(s) already exist. You can only remove students with no submissions.`
      });
    }

    // Block deletion if certificates exist
    const [certs] = await connection.query(
      'SELECT id FROM certificates WHERE student_id = ?', [id]
    );
    if (certs.length > 0) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Cannot remove student: a certificate has already been issued for this student.'
      });
    }

    const userId = students[0].user_id;

    // Delete student record first (FK constraint), then user account
    await connection.query('DELETE FROM students WHERE id = ?', [id]);
    await connection.query('DELETE FROM users WHERE id = ?', [userId]);

    await connection.commit();
    res.json({ success: true, message: 'Student registration removed successfully' });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};
