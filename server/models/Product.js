const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    section: { type: String, required: [true, 'Section is required'], trim: true },
    title: { type: String, required: [true, 'Title is required'], trim: true },
    content: { type: String, required: [true, 'Content is required'] },
    imageUrl: { type: String },
    features: [{ type: String }],
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
