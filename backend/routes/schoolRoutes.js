const express = require('express');
const router = express.Router();
const schoolController = require('../controllers/schoolController');
const { authenticate } = require('../middleware/auth');
const { isSchool } = require('../middleware/roleCheck');
const upload = require('../middleware/upload');
const { registerStudentValidation, academicSubmissionValidation, validate } = require('../utils/validation');

// All routes require authentication and SCHOOL role
router.use(authenticate, isSchool);

router.post('/students/register', upload.single('photo'), registerStudentValidation, validate, schoolController.registerStudent);
router.post('/academic/submit', upload.single('document'), academicSubmissionValidation, validate, schoolController.submitAcademicData);
router.get('/academic/status', schoolController.getSubmissionStatus);
router.get('/students', schoolController.getStudentsList);
router.delete('/students/:id', schoolController.deleteStudent);
router.get('/institution-info', schoolController.getInstitutionInfo);
router.get('/corrections', schoolController.getCorrections);
router.put('/corrections/handle', schoolController.handleCorrection);

module.exports = router;
