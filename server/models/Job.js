const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Job title is required'], trim: true },
    jobType: {
      type: String,
      enum: ['Full-Time', 'Part-Time', 'Internship'],
      required: [true, 'Job type is required'],
    },
    experience: { type: String, trim: true },
    salaryRange: { type: String, trim: true },
    openings: { type: Number, default: 1, min: 1 },
    description: { type: String, required: [true, 'Job description is required'] },
    requirements: [{ type: String }],
    isActive: { type: Boolean, default: true },
    postedDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Job', jobSchema);
