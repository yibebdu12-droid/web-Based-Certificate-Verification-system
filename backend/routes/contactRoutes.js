const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const { authenticate } = require('../middleware/auth');
const { isAdmin } = require('../middleware/roleCheck');

// Public: anyone can submit a message
router.post('/', contactController.submitMessage);

// Admin only: manage messages
router.get('/', authenticate, isAdmin, contactController.getMessages);
router.put('/:id/read', authenticate, isAdmin, contactController.markAsRead);
router.put('/:id/reply', authenticate, isAdmin, contactController.replyMessage);
router.delete('/:id', authenticate, isAdmin, contactController.deleteMessage);

module.exports = router;
