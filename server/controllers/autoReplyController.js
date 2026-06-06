const AutoReply = require('../models/AutoReply');

const normalizeKeyword = (value) => String(value || '').trim().toLowerCase();

const getAutoReplies = async (req, res, next) => {
  try {
    const rows = await AutoReply.find().sort({ createdAt: -1 });
    res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    next(error);
  }
};

const createAutoReply = async (req, res, next) => {
  try {
    const keyword = normalizeKeyword(req.body?.keyword);
    const responseMessage = String(req.body?.responseMessage || '').trim();
    const isActive = req.body?.isActive ?? true;

    if (!keyword || !responseMessage) {
      return res.status(400).json({ success: false, message: 'Keyword and responseMessage are required' });
    }

    const row = await AutoReply.create({ keyword, responseMessage, isActive });
    res.status(201).json({ success: true, data: row });
  } catch (error) {
    next(error);
  }
};

const updateAutoReply = async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.keyword !== undefined) updates.keyword = normalizeKeyword(req.body.keyword);
    if (req.body.responseMessage !== undefined) updates.responseMessage = String(req.body.responseMessage || '').trim();
    if (req.body.isActive !== undefined) updates.isActive = Boolean(req.body.isActive);

    const row = await AutoReply.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!row) {
      return res.status(404).json({ success: false, message: 'Auto reply not found' });
    }

    res.json({ success: true, data: row });
  } catch (error) {
    next(error);
  }
};

const deleteAutoReply = async (req, res, next) => {
  try {
    const row = await AutoReply.findByIdAndDelete(req.params.id);
    if (!row) {
      return res.status(404).json({ success: false, message: 'Auto reply not found' });
    }

    res.json({ success: true, message: 'Auto reply deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAutoReplies,
  createAutoReply,
  updateAutoReply,
  deleteAutoReply,
};
