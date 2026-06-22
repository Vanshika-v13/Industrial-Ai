import { pipeline } from '@xenova/transformers';
import logger from '../utils/logger.js';

let embedder = null;
const MODEL = 'Xenova/all-MiniLM-L6-v2';

export const initLocalEmbeddings = async () => {
  if (process.env.USE_LOCAL_EMBEDDINGS === 'false') return;
  try {
    embedder = await pipeline('feature-extraction', MODEL, { quantized: true });
    logger.info('Local embedding model loaded');
  } catch (error) {
    logger.error(`Failed to load local embeddings: ${error.message}`);
  }
};

const meanPool = (tensor) => {
  const data = tensor.data;
  const dims = tensor.dims;
  const seqLen = dims[1];
  const hidden = dims[2];
  const result = new Array(hidden).fill(0);
  for (let i = 0; i < seqLen; i++) {
    for (let j = 0; j < hidden; j++) {
      result[j] += data[i * hidden + j];
    }
  }
  return result.map((v) => v / seqLen);
};

export const generateEmbedding = async (text) => {
  if (!embedder) {
    await initLocalEmbeddings();
  }
  if (!embedder) {
    throw new Error('Embedding model not available');
  }
  const output = await embedder(text, { pooling: 'mean', normalize: true });
  if (output?.data) return Array.from(output.data);
  return meanPool(output);
};

export const generateEmbeddings = async (texts) => {
  const embeddings = [];
  for (const text of texts) {
    embeddings.push(await generateEmbedding(text));
  }
  return embeddings;
};

export const cosineSimilarity = (a, b) => {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
};

export default { initLocalEmbeddings, generateEmbedding, generateEmbeddings, cosineSimilarity };
