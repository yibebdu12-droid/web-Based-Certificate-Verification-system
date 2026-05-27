const express = require('express');
const router = express.Router();
const certificateController = require('../controllers/certificateController');
const { optionalAuth } = require('../middleware/auth');

// Public verification (no login required, but logs if user is authenticated)
router.post('/verify', optionalAuth, certificateController.verifyCertificate);

// Verification history (requires VERIFIER login)
router.get('/verification-history', optionalAuth, certificateController.getVerificationHistory);

module.exports = router;
