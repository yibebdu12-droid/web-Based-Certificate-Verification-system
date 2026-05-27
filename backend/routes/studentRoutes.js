const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { authenticate } = require('../middleware/auth');
const { isStudent } = require('../middleware/roleCheck');
const upload = require('../middleware/upload');
const { correctionValidation, validate } = require('../utils/validation');

// All routes require authentication and STUDENT role
router.use(authenticate, isStudent);

router.get('/dashboard', studentController.getDashboard);
router.get('/academic-status', studentController.getAcademicStatus);
router.get('/certificates', studentController.getCertificates);
router.post('/corrections/request', upload.single('attachment'), correctionValidation, validate, studentController.requestCorrection);
router.get('/corrections/status', studentController.getCorrectionStatus);
router.get('/profile', studentController.getProfile);
router.post('/profile/photo', upload.single('photo'), studentController.uploadProfilePhoto);

module.exports = router;
