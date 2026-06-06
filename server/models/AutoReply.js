const mongoose = require('mongoose');

const autoReplySchema = new mongoose.Schema(
  {
    keyword: {
      type: String,
      required: [true, 'Keyword is required'],
      trim: true,
      lowercase: true,
      unique: true,
      index: true,
    },
    responseMessage: {
      type: String,
      required: [true, 'Response message is required'],
      trim: true,
      maxlength: [2000, 'Response message is too long'],
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AutoReply', autoReplySchema);
