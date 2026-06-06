const { validationResult } = require('express-validator');
const mongoose = require('mongoose');
const Job = require('../models/Job');

const normalizeJobPayload = (body = {}) => ({
  ...body,
  jobType: body.jobType || body.type,
  salaryRange: body.salaryRange || body.salary,
});

const getAll = async (req, res, next) => {
  try {
    const jobs = await Job.find().sort({ postedDate: -1 });
    res.json({ success: true, count: jobs.length, data: jobs });
  } catch (error) {
    next(error);
  }
};

const VALID_JOB_TYPES = ['Full-Time', 'Part-Time', 'Internship'];

const getActive = async (req, res, next) => {
  try {
    const query = { isActive: true };
    if (req.query.jobType) {
      const jobType = String(req.query.jobType);
      if (VALID_JOB_TYPES.includes(jobType)) {
        query.jobType = jobType;
      }
    }
    const jobs = await Job.find(query).sort({ postedDate: -1 });
    res.json({ success: true, count: jobs.length, data: jobs });
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = new mongoose.Types.ObjectId(req.params.id);
    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    res.json({ success: true, data: job });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    const job = await Job.create(normalizeJobPayload(req.body));
    res.status(201).json({ success: true, data: job });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const id = new mongoose.Types.ObjectId(req.params.id);
    const job = await Job.findByIdAndUpdate(id, normalizeJobPayload(req.body), {
      new: true,
      runValidators: true,
    });
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    res.json({ success: true, data: job });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = new mongoose.Types.ObjectId(req.params.id);
    const job = await Job.findByIdAndDelete(id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    res.json({ success: true, message: 'Job deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getActive, getById, create, update, remove };
