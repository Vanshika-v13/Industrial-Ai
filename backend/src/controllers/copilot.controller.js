import { queryCopilot } from '../services/rag.service.js';
import Chat from '../models/Chat.js';
import QueryHistory from '../models/QueryHistory.js';
import logger from '../utils/logger.js';

export const query = async (req, res) => {
  const { question, chatId, documentId } = req.body;

  logger.info(`[Copilot] Query from user ${req.user._id}${documentId ? ` (documentId=${documentId})` : ''}: "${question.slice(0, 80)}"`);

  const result = await queryCopilot(question, req.user._id, chatId, documentId || null);

  res.json({
    success: true,
    data: result,
  });
};

export const getChatHistory = async (req, res) => {
  const chats = await Chat.find({ user: req.user._id, module: 'Copilot' })
    .sort({ updatedAt: -1 })
    .limit(20)
    .select('title updatedAt createdAt messages');

  res.json({
    success: true,
    data: chats.map((c) => ({
      id: c._id,
      label: c.title,
      time: c.updatedAt,
      messageCount: c.messages.length,
    })),
  });
};

export const getChatById = async (req, res) => {
  const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
  if (!chat) {
    res.status(404);
    throw new Error('Chat not found');
  }

  res.json({ success: true, data: chat });
};

export const createNewChat = async (req, res) => {
  const chat = await Chat.create({
    user: req.user._id,
    title: 'New Conversation',
    messages: [],
    module: 'Copilot',
  });

  res.status(201).json({ success: true, data: chat });
};

export const getRecentQueries = async (_req, res) => {
  const queries = await QueryHistory.find().sort({ createdAt: -1 }).limit(50);
  res.json({ success: true, data: queries });
};

export default { query, getChatHistory, getChatById, createNewChat, getRecentQueries };
