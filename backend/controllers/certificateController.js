const db = require('../config/database');

// Public certificate verification (NO LOGIN REQUIRED)
exports.verifyCertificate = async (req, res, next) => {
  try {
    const { certificate_id, method } = req.body;
    const verifier_id = req.user ? req.user.id : null;
    const ip_address = req.ip || req.connection.remoteAddress;
    const user_agent = req.headers['user-agent'];

    // Find certificate
    const [certificates] = await db.query(
      `SELECT cert.*, s.student_id as student_code, u.full_name as student_name,
              u.profile_photo as student_photo,
              i.name as institution_name, i.code as institution_code
       FROM certificates cert
       JOIN students s ON cert.student_id = s.id
       JOIN users u ON s.user_id = u.id
       JOIN institutions i ON cert.institution_id = i.id
       WHERE cert.certificate_id = ?`,
      [certificate_id]
    );

    let verification_result;
    let certificateData = null;

    if (certificates.length === 0) {
      verification_result = 'NOT_FOUND';
    } else {
      const cert = certificates[0];
      
      if (cert.status === 'REVOKED') {
        verification_result = 'REVOKED';
      } else if (cert.expiry_date && new Date(cert.expiry_date) < new Date()) {
        verification_result = 'EXPIRED';
      } else {
        verification_result = 'SUCCESS';
        certificateData = {
          certificate_id: cert.certificate_id,
          student_name: cert.student_name,
          student_id: cert.student_id,
          student_code: cert.student_code,
          student_photo: cert.student_photo || null,
          institution_name: cert.institution_name,
          institution_code: cert.institution_code,
          certificate_type: cert.certificate_type,
          program: cert.program,
          level: cert.level,
          gpa: cert.gpa,
          grade: cert.grade,
          issue_date: cert.issue_date,
          expiry_date: cert.expiry_date,
          qr_code_path: cert.qr_code_path || null,
          status: cert.status
        };
      }
    }

    // Log verification attempt
    await db.query(
      `INSERT INTO verification_logs 
       (certificate_id, verifier_id, verification_method, ip_address, user_agent, verification_result)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [certificate_id, verifier_id, method || 'CERTIFICATE_ID', ip_address, user_agent, verification_result]
    );

    res.json({
      success: verification_result === 'SUCCESS',
      result: verification_result,
      data: certificateData,
      message: verification_result === 'SUCCESS' 
        ? 'Certificate verified successfully' 
        : verification_result === 'NOT_FOUND'
        ? 'Certificate not found'
        : verification_result === 'REVOKED'
        ? 'Certificate has been revoked'
        : 'Certificate has expired'
    });
  } catch (error) {
    next(error);
  }
};

// Get verification history (for logged-in verifiers)
exports.getVerificationHistory = async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'VERIFIER') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    const [logs] = await db.query(
      `SELECT * FROM verification_logs 
       WHERE verifier_id = ?
       ORDER BY verified_at DESC
       LIMIT 100`,
      [req.user.id]
    );

    res.json({
      success: true,
      data: logs
    });
  } catch (error) {
    next(error);
  }
};
