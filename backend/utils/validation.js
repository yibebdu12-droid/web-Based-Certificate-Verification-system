const { body, param, query, validationResult } = require('express-validator');

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      message: 'Validation failed', 
      errors: errors.array() 
    });
  }
  next();
};

// Common validation rules
const loginValidation = [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required')
];

const registerStudentValidation = [
  body('username').trim().notEmpty().withMessage('Username is required').isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('full_name').trim().notEmpty().withMessage('Full name is required'),
  body('student_id').trim().notEmpty().withMessage('Student ID is required'),
  body('date_of_birth').notEmpty().withMessage('Date of birth is required'),
  body('gender').isIn(['MALE', 'FEMALE', 'OTHER']).withMessage('Valid gender is required'),
  body('enrollment_date').notEmpty().withMessage('Enrollment date is required'),
  body('program').trim().notEmpty().withMessage('Program is required'),
  body('level').trim().notEmpty().withMessage('Level is required')
];

const academicSubmissionValidation = [
  body('student_id').notEmpty().withMessage('Student ID is required').toInt(),
  body('academic_year').trim().notEmpty().withMessage('Academic year is required'),
  body('program').trim().notEmpty().withMessage('Program is required'),
  body('level').trim().notEmpty().withMessage('Level is required'),
  body('gpa').optional({ checkFalsy: true }).isFloat({ min: 0, max: 4 }).withMessage('GPA must be between 0 and 4')
];

const certificateValidation = [
  body('student_id').notEmpty().withMessage('Student ID is required').toInt(),
  body('academic_submission_id').notEmpty().withMessage('Academic submission ID is required').toInt(),
  body('certificate_type').isIn(['DIPLOMA', 'DEGREE', 'CERTIFICATE', 'TRANSCRIPT']).withMessage('Valid certificate type is required'),
  body('issue_date').notEmpty().withMessage('Issue date is required').isDate().withMessage('Valid issue date is required'),
  body('gpa').optional({ checkFalsy: true }).isFloat({ min: 0, max: 4 }).withMessage('GPA must be between 0 and 4')
];

const correctionValidation = [
  body('correction_type').isIn(['ACADEMIC', 'CERTIFICATE']).withMessage('Valid correction type is required'),
  body('reference_id').isInt().withMessage('Valid reference ID is required'),
  body('description').trim().notEmpty().withMessage('Description is required')
];

module.exports = {
  validate,
  loginValidation,
  registerStudentValidation,
  academicSubmissionValidation,
  certificateValidation,
  correctionValidation
};
