const db = require('../config/database');

// Public: submit a contact message
exports.submitMessage = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }
    await db.query(
      `INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)`,
      [name, email, subject, message]
    );
    res.status(201).json({ success: true, message: 'Message sent successfully.' });
  } catch (error) {
    next(error);
  }
};

// Admin: get all messages
exports.getMessages = async (req, res, next) => {
  try {
    const { status } = req.query;
    let query = 'SELECT * FROM contact_messages';
    const params = [];
    if (status && ['UNREAD', 'READ', 'REPLIED'].includes(status)) {
      query += ' WHERE status = ?';
      params.push(status);
    }
    query += ' ORDER BY created_at DESC';
    const [messages] = await db.query(query, params);
    res.json({ success: true, data: messages });
  } catch (error) {
    next(error);
  }
};

// Admin: mark message as read
exports.markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    await db.query(
      `UPDATE contact_messages SET status = 'READ' WHERE id = ? AND status = 'UNREAD'`,
      [id]
    );
    res.json({ success: true, message: 'Marked as read.' });
  } catch (error) {
    next(error);
  }
};

// Admin: reply to a message
exports.replyMessage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reply } = req.body;
    if (!reply || !reply.trim()) {
      return res.status(400).json({ success: false, message: 'Reply text is required.' });
    }
    await db.query(
      `UPDATE contact_messages SET reply = ?, status = 'REPLIED', replied_at = NOW() WHERE id = ?`,
      [reply.trim(), id]
    );
    res.json({ success: true, message: 'Reply saved successfully.' });
  } catch (error) {
    next(error);
  }
};

// Admin: delete a message
exports.deleteMessage = async (req, res, next) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM contact_messages WHERE id = ?', [id]);
    res.json({ success: true, message: 'Message deleted.' });
  } catch (error) {
    next(error);
  }
};
