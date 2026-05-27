// Role-based authorization middleware
const checkRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication required.' 
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. Insufficient permissions.' 
      });
    }

    next();
  };
};

// Specific role checkers
const isAdmin = checkRole('ADMIN');
const isSchool = checkRole('SCHOOL');
const isStudent = checkRole('STUDENT');
const isVerifier = checkRole('VERIFIER');
const isSchoolOrAdmin = checkRole('SCHOOL', 'ADMIN');
const isStudentOrAdmin = checkRole('STUDENT', 'ADMIN');

module.exports = {
  checkRole,
  isAdmin,
  isSchool,
  isStudent,
  isVerifier,
  isSchoolOrAdmin,
  isStudentOrAdmin
};
