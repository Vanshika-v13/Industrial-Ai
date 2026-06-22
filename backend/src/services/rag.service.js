import { searchSimilarChunks } from './vectorStore.service.js';
import { generateLLMResponse } from './llm.service.js';
import Document from '../models/Document.js';
import QueryHistory from '../models/QueryHistory.js';
import Chat from '../models/Chat.js';
import logger from '../utils/logger.js';

export const queryCopilot = async (question, userId, chatId = null, documentId = null) => {
  if (documentId) {
    logger.info(`[Copilot] Scoping RAG search to document ${documentId}`);
  }

  const chunks = await searchSimilarChunks(question, 6, documentId || null);
  const context = chunks.map((c) => c.content).join('\n---\n');

  const answer = await generateLLMResponse(question, { context });

  const docIds = [...new Set(chunks.map((c) => c.documentId).filter(Boolean))];
  const documents = await Document.find({ _id: { $in: docIds } }).select('name type department asset');

  const citations = documents.map((doc) => ({
    name: doc.name,
    type: doc.type || 'Document',
    documentId: doc._id,
  }));

  const relatedDocuments = documents.map((doc) => ({
    id: doc._id,
    name: doc.name,
    asset: doc.asset,
    department: doc.department,
  }));

  const confidence = Math.min(98, Math.max(72, Math.round(75 + chunks.length * 3 + (chunks[0]?.score || 0) * 20)));

  const followups = generateFollowups(question, documents);

  let chat = chatId ? await Chat.findOne({ _id: chatId, user: userId }) : null;
  if (!chat) {
    chat = await Chat.create({
      user: userId,
      title: question.slice(0, 60),
      messages: [],
      module: 'Copilot',
    });
  }

  chat.messages.push({ role: 'user', content: question });
  chat.messages.push({
    role: 'assistant',
    content: answer,
    confidence,
    sources: citations,
    followups,
  });
  await chat.save();

  await QueryHistory.create({
    user: userId,
    query: question,
    module: 'Copilot',
    answer,
    status: 'answered',
    chat: chat._id,
    citations: citations.map((c) => ({ documentId: c.documentId, name: c.name })),
  });

  return {
    answer,
    citations,
    relatedDocuments,
    confidence,
    followups,
    chatId: chat._id,
  };
};

const generateFollowups = (question, documents) => {
  const asset = documents[0]?.asset;
  const followups = [];
  if (asset && asset !== 'All Assets') {
    followups.push(`Show full maintenance history for ${asset}`);
    followups.push(`Are similar assets at risk?`);
  }
  followups.push('What corrective actions were taken?');
  followups.push('Generate a summary report');
  return followups.slice(0, 3);
};

export default { queryCopilot };
