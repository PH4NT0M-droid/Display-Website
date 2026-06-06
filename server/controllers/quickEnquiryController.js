const { validationResult } = require('express-validator');
const mongoose = require('mongoose');
const QuickEnquiry = require('../models/QuickEnquiry');

// @desc    Submit quick enquiry (public)
// @route   POST /api/quick-enquiry
// @access  Public
const submitQuickEnquiry = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    const payload = { ...req.body, mobile: req.body.mobile || req.body.phone };
    const enquiry = await QuickEnquiry.create(payload);
    const io = req.app.get('io');
    if (io) io.to('admins').emit('new_notification');
    res.status(201).json({ success: true, message: 'Enquiry submitted successfully!', data: enquiry });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all quick enquiries (admin)
// @route   GET /api/quick-enquiry
// @access  Private
const getAllQuickEnquiries = async (req, res, next) => {
  try {
    const enquiries = await QuickEnquiry.find().sort({ createdAt: -1 });
    res.json({ success: true, count: enquiries.length, data: enquiries });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete quick enquiry (admin)
// @route   DELETE /api/quick-enquiry/:id
// @access  Private
const deleteQuickEnquiry = async (req, res, next) => {
  try {
    const id = new mongoose.Types.ObjectId(req.params.id);
    const enquiry = await QuickEnquiry.findByIdAndDelete(id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found' });
    }
    res.json({ success: true, message: 'Enquiry deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { submitQuickEnquiry, getAllQuickEnquiries, deleteQuickEnquiry };
