const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
  {
    section: {
      type: String,
      enum: ['about', 'vision', 'mission', 'founder'],
      required: [true, 'Section is required'],
    },
    title: { type: String, required: [true, 'Title is required'], trim: true },
    content: { type: String, required: [true, 'Content is required'] },
    imageUrl: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Company', companySchema);
