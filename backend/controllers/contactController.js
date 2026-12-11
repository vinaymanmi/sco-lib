const ContactMessage = require('../models/ContactMessage');

// POST /api/contact (Public)
const submitContact = async (req, res, next) => {
  try {
    const { name, email, studentClass, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, subject, and message are required.',
      });
    }

    const created = await ContactMessage.create({
      name: name.trim(),
      email: email.trim(),
      studentClass: studentClass ? studentClass.trim() : '',
      subject: subject.trim(),
      message: message.trim(),
    });

    return res.status(201).json({
      success: true,
      message: 'Thank you for contacting SCO-Library! Your message has been received.',
      contactId: created._id,
    });
  } catch (error) {
    return next(error);
  }
};

// GET /api/contact (Admin)
const getContactMessages = async (req, res, next) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 }).limit(100).lean();
    return res.status(200).json({
      success: true,
      messages,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  submitContact,
  getContactMessages,
};
