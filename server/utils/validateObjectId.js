const mongoose = require('mongoose');

/**
 * Returns an Express middleware that validates req.params.id is a valid MongoDB ObjectId.
 * Prevents NoSQL injection through malformed ID parameters.
 */
const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid ID format' });
  }
  next();
};

module.exports = validateObjectId;
