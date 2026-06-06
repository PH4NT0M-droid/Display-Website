const { validationResult } = require('express-validator');
const mongoose = require('mongoose');
const Contact = require('../models/Contact');

// @desc    Submit contact form (public)
// @route   POST /api/contact
// @access  Public
const submitContact = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    const payload = { ...req.body, mobile: req.body.mobile || req.body.phone };
    const contact = await Contact.create(payload);
    const io = req.app.get('io');
    if (io) io.to('admins').emit('new_notification');
    res.status(201).json({ success: true, message: 'Your message has been received. We will get back to you soon!', data: contact });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all contacts (admin)
// @route   GET /api/contact
// @access  Private
const getAllContacts = async (req, res, next) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.json({ success: true, count: contacts.length, data: contacts });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete contact (admin)
// @route   DELETE /api/contact/:id
// @access  Private
const deleteContact = async (req, res, next) => {
  try {
    const id = new mongoose.Types.ObjectId(req.params.id);
    const contact = await Contact.findByIdAndDelete(id);
    if (!contact) {
      return res.status(404).json({ success: false, message: 'Contact not found' });
    }
    res.json({ success: true, message: 'Contact deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { submitContact, getAllContacts, deleteContact };
