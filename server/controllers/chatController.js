const Chat = require('../models/Chat');
const crypto = require('crypto');
const path = require('path');

const sanitizeUserId = (raw) => String(raw || '').trim();
const createSessionToken = () => crypto.randomBytes(24).toString('hex');

const STATUS_ALIASES = {
  active: 'In Progress',
  closed: 'Complete',
  pending: 'Pending',
  inprogress: 'In Progress',
  'in progress': 'In Progress',
  complete: 'Complete',
};

const normalizeStatus = (value) => {
  const normalized = String(value || '').trim();
  if (!normalized) return 'Pending';
  return STATUS_ALIASES[normalized.toLowerCase()] || normalized;
};

const buildPublicOrigin = (req) => {
  const explicit = String(process.env.PUBLIC_SERVER_URL || '').trim();
  if (explicit) return explicit.replace(/\/$/, '');
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.get('host');
  return host ? `${proto}://${host}` : '';
};

const buildAttachment = (file, req) => {
  if (!file) return undefined;
  const mime = String(file.mimetype || '').toLowerCase();
  const originalName = String(file.originalname || '').toLowerCase();
  const baseUrl = buildPublicOrigin(req);
  
  // Determine file type
  let kind = 'file';
  if (mime.startsWith('image/')) {
    kind = 'image';
  } else if (mime === 'application/pdf' || mime === 'application/x-pdf' || originalName.endsWith('.pdf')) {
    kind = 'pdf';
  }
  
  return {
    filename: file.filename,
    originalName: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
    url: baseUrl ? `${baseUrl}/uploads/chat/${file.filename}` : `/uploads/chat/${file.filename}`,
    kind: kind, // 'image' | 'pdf' | 'file'
  };
};

const createOrGetChat = async ({ userId, userName, userEmail, sessionToken }) => {
  let safeUserId = sanitizeUserId(userId);
  const safeSessionToken = String(sessionToken || '').trim();

  if (safeSessionToken) {
    const existingBySession = await Chat.findOne({ sessionToken: safeSessionToken, isDeleted: { $ne: true } }).select('userId');
    if (existingBySession?.userId) {
      safeUserId = existingBySession.userId;
    }
  }

  if (!safeUserId) {
    const err = new Error('userId is required');
    err.statusCode = 400;
    throw err;
  }

  const update = {
    $setOnInsert: {
      userId: safeUserId,
      sessionToken: safeSessionToken || createSessionToken(),
      messages: [],
      status: 'Pending',
      isDeleted: false,
    },
    $set: {
      lastMessageAt: new Date(),
    },
  };

  if (userName) update.$set.userName = String(userName).trim();
  if (userEmail) update.$set.userEmail = String(userEmail).trim().toLowerCase();

  return Chat.findOneAndUpdate({ userId: safeUserId }, update, {
    upsert: true,
    new: true,
    runValidators: true,
    setDefaultsOnInsert: true,
  });
};

const getChatAttachmentUpload = async (req, res, next) => {
  try {
    const userId = sanitizeUserId(req.params.userId);
    if (!userId) {
      return res.status(400).json({ success: false, message: 'userId is required' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const chat = await Chat.findOne({ userId });
    if (chat && !req.user?._id) {
      if (chat.isDeleted) {
        return res.status(410).json({ success: false, message: 'Chat has been deleted' });
      }
      const incomingToken = String(req.headers['x-chat-token'] || req.query.sessionToken || '').trim();
      if (!incomingToken || incomingToken !== chat.sessionToken) {
        return res.status(401).json({ success: false, message: 'Invalid chat session token' });
      }
    }

    const attachment = buildAttachment(req.file, req);
    const payload = {
      success: true,
      message: 'Attachment uploaded successfully',
      data: attachment,
    };

    return res.status(201).json(payload);
  } catch (error) {
    next(error);
  }
};

const toAdminListItem = (chat) => {
  const lastMessage = chat.messages?.length ? chat.messages[chat.messages.length - 1] : null;
  return {
    _id: chat._id,
    userId: chat.userId,
    userName: chat.userName,
    userEmail: chat.userEmail,
    status: normalizeStatus(chat.status),
    isDeleted: Boolean(chat.isDeleted),
    isUserOnline: chat.isUserOnline,
    unreadForAdmin: chat.unreadForAdmin,
    unreadForUser: chat.unreadForUser,
    lastMessage: lastMessage
      ? {
          sender: lastMessage.sender,
          message: lastMessage.message,
          timestamp: lastMessage.timestamp,
        }
      : null,
    lastMessageAt: chat.lastMessageAt,
    updatedAt: chat.updatedAt,
  };
};

const getChatsAdmin = async (req, res, next) => {
  try {
    const chats = await Chat.find({ isDeleted: { $ne: true } }).sort({ status: 1, lastMessageAt: -1 });
    res.json({
      success: true,
      count: chats.length,
      data: chats.map(toAdminListItem),
    });
  } catch (error) {
    next(error);
  }
};

const upsertChatSession = async (req, res, next) => {
  try {
    const { userId, userName, userEmail, sessionToken } = req.body || {};
    const chat = await createOrGetChat({ userId, userName, userEmail, sessionToken });
    res.json({ success: true, data: chat });
  } catch (error) {
    next(error);
  }
};

const getChatByUserId = async (req, res, next) => {
  try {
    const userId = sanitizeUserId(req.params.userId);
    if (!userId) {
      return res.status(400).json({ success: false, message: 'userId is required' });
    }

    const chat = await Chat.findOne({ userId });
    if (!chat) {
      return res.json({
        success: true,
        data: {
          userId,
          messages: [],
          status: 'Pending',
          isDeleted: false,
        },
      });
    }

    if (chat.isDeleted) {
      return res.status(410).json({ success: false, message: 'Chat has been deleted', data: { isDeleted: true } });
    }

    if (!req.user?._id) {
      const incomingToken = String(req.headers['x-chat-token'] || req.query.sessionToken || '').trim();
      if (!incomingToken || incomingToken !== chat.sessionToken) {
        return res.status(401).json({ success: false, message: 'Invalid chat session token' });
      }
    }

    res.json({ success: true, data: { ...chat.toObject(), status: normalizeStatus(chat.status) } });
  } catch (error) {
    next(error);
  }
};

const updateChatStatus = async (req, res, next) => {
  try {
    const chatId = sanitizeUserId(req.params.id);
    const { status } = req.body || {};
    const nextStatus = normalizeStatus(status);
    if (!['Pending', 'In Progress', 'Complete'].includes(nextStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const chat = await Chat.findByIdAndUpdate(chatId, { $set: { status: nextStatus } }, { new: true });

    if (!chat) {
      return res.status(404).json({ success: false, message: 'Chat not found' });
    }

    const io = req.app.get('io');
    if (io) {
      io.to(`chat:${chat.userId}`).emit('chat_status_update', { userId: chat.userId, status: normalizeStatus(chat.status) });
      const refreshed = await Chat.find({ isDeleted: { $ne: true } }).sort({ status: 1, lastMessageAt: -1 });
      io.to('admins').emit('chat:list_update', refreshed.map(toAdminListItem));
    }

    res.json({ success: true, data: { ...chat.toObject(), status: normalizeStatus(chat.status) } });
  } catch (error) {
    next(error);
  }
};

const deleteChat = async (req, res, next) => {
  try {
    const chatId = sanitizeUserId(req.params.id);
    const chat = await Chat.findByIdAndUpdate(
      chatId,
      { $set: { isDeleted: true, status: 'Complete' } },
      { new: true }
    );

    if (!chat) {
      return res.status(404).json({ success: false, message: 'Chat not found' });
    }

    const io = req.app.get('io');
    if (io) {
      io.to(`chat:${chat.userId}`).emit('chat_deleted', { userId: chat.userId });
      const refreshed = await Chat.find({ isDeleted: { $ne: true } }).sort({ status: 1, lastMessageAt: -1 });
      io.to('admins').emit('chat:list_update', refreshed.map(toAdminListItem));
    }

    res.json({ success: true, data: { ...chat.toObject(), status: normalizeStatus(chat.status), isDeleted: true } });
  } catch (error) {
    next(error);
  }
};

const markAdminRead = async (req, res, next) => {
  try {
    const userId = sanitizeUserId(req.params.userId);
    const chat = await Chat.findOneAndUpdate(
      { userId },
      { $set: { unreadForAdmin: 0, isRead: true } },
      { new: true }
    );

    if (!chat) {
      return res.status(404).json({ success: false, message: 'Chat not found' });
    }

    res.json({ success: true, data: chat });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getChatsAdmin,
  upsertChatSession,
  getChatByUserId,
  updateChatStatus,
  deleteChat,
  markAdminRead,
  toAdminListItem,
  createOrGetChat,
  getChatAttachmentUpload,
  buildAttachment,
  normalizeStatus,
};
