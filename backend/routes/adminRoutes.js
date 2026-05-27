const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate } = require('../middleware/auth');
const { isAdmin } = require('../middleware/roleCheck');
const { certificateValidation, validate } = require('../utils/validation');

// All routes require authentication and ADMIN role
router.use(authenticate, isAdmin);

// Academic submissions
router.get('/submissions', adminController.reviewSubmissions);
router.put('/submissions/status', adminController.updateSubmissionStatus);

// Certificates
router.post('/certificates/issue', certificateValidation, validate, adminController.issueCertificate);

// Institutions
router.get('/institutions', adminController.getInstitutions);
router.post('/institutions', adminController.createInstitution);
router.put('/institutions/:id', adminController.updateInstitution);
router.delete('/institutions/:id', adminController.deleteInstitution);

// Users
router.get('/users', adminController.getUsers);
router.post('/users', adminController.createUser);
router.put('/users/:id/status', adminController.updateUserStatus);

// Corrections
router.get('/corrections', adminController.getCorrections);
router.put('/corrections/handle', adminController.handleCorrection);

// Logs and Reports
router.get('/verification-logs', adminController.getVerificationLogs);
router.get('/reports', adminController.generateReports);

module.exports = router;
