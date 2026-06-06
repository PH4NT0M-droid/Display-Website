const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    designation: { type: String, trim: true },
    company: { type: String, trim: true },
    review: { type: String, required: [true, 'Review is required'] },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    imageUrl: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Testimonial', testimonialSchema);
