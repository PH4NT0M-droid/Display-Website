const { validationResult } = require('express-validator');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const getAll = async (req, res, next) => {
  try {
    const data = await Product.find({ isActive: true }).sort({ order: 1, createdAt: -1 });
    res.json({ success: true, count: data.length, data });
  } catch (error) {
    next(error);
  }
};

const getAllAdmin = async (req, res, next) => {
  try {
    const data = await Product.find().sort({ order: 1, createdAt: -1 });
    res.json({ success: true, count: data.length, data });
  } catch (error) {
    next(error);
  }
};

const getBySection = async (req, res, next) => {
  try {
    const section = String(req.params.section).substring(0, 100);
    const data = await Product.find({ section, isActive: true }).sort({ order: 1 });
    res.json({ success: true, count: data.length, data });
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = new mongoose.Types.ObjectId(req.params.id);
    const item = await Product.findById(id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, data: item });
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
    const item = await Product.create(req.body);
    res.status(201).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const id = new mongoose.Types.ObjectId(req.params.id);
    const item = await Product.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = new mongoose.Types.ObjectId(req.params.id);
    const item = await Product.findByIdAndDelete(id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, message: 'Product deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getAllAdmin, getBySection, getById, create, update, remove };
