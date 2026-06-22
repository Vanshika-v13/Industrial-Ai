import DocumentChunk from '../models/DocumentChunk.js';
import { addToChroma, deleteFromChroma, isChromaAvailable, queryChroma } from '../config/chroma.js';
import { generateEmbedding, generateEmbeddings, cosineSimilarity } from './embedding.service.js';
import { splitText } from '../utils/textSplitter.js';
import logger from '../utils/logger.js';

const searchMongoChunks = async (queryEmbedding, limit, documentId = null) => {
  const filter = documentId ? { documentId } : {};
  const allChunks = await DocumentChunk.find(filter).lean();
  if (!allChunks.length) return [];

  const scored = allChunks.map((chunk) => ({
    content: chunk.content,
    documentId: chunk.documentId.toString(),
    documentName: chunk.metadata?.documentName,
    score: cosineSimilarity(queryEmbedding, chunk.embedding),
  }));

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
};

export const chunkAndStore = async (documentId, text, metadata = {}) => {
  if (!text?.trim()) {
    logger.warn(`No text to chunk for document ${documentId}`);
    return 0;
  }

  const chunks = splitText(text);
  let embeddings;

  try {
    embeddings = await generateEmbeddings(chunks);
  } catch (error) {
    logger.error(`Embedding generation failed for document ${documentId}: ${error.message}`);
    return 0;
  }

  await DocumentChunk.deleteMany({ documentId });

  const chunkDocs = chunks.map((content, index) => ({
    documentId,
    chunkIndex: index,
    content,
    embedding: embeddings[index],
    metadata: {
      asset: metadata.asset || '',
      department: metadata.department || '',
      documentName: metadata.documentName || '',
    },
  }));

  await DocumentChunk.insertMany(chunkDocs);

  if (isChromaAvailable()) {
    const chromaIds = chunks.map((_, i) => `${documentId}_${i}`);
    const chromaMetadatas = chunks.map((_, i) => ({
      documentId: documentId.toString(),
      chunkIndex: i,
      asset: metadata.asset || '',
      department: metadata.department || '',
      documentName: metadata.documentName || '',
    }));
    await addToChroma(chromaIds, embeddings, chunks, chromaMetadatas);
  }

  return chunks.length;
};

export const deleteDocumentChunks = async (documentId) => {
  if (isChromaAvailable()) {
    const chunks = await DocumentChunk.find({ documentId }).select('chunkIndex');
    const chromaIds = chunks.map((c) => `${documentId}_${c.chunkIndex}`);
    if (chromaIds.length) await deleteFromChroma(chromaIds);
  }
  await DocumentChunk.deleteMany({ documentId });
};

export const searchSimilarChunks = async (query, limit = 5, documentId = null) => {
  let queryEmbedding;

  try {
    queryEmbedding = await generateEmbedding(query);
  } catch (error) {
    logger.error(`Embedding generation failed for search: ${error.message}`);
    return [];
  }

  if (isChromaAvailable()) {
    const chromaResults = await queryChroma(queryEmbedding, limit, documentId);
    if (chromaResults?.documents?.[0]?.length) {
      return chromaResults.documents[0].map((content, i) => ({
        content,
        documentId: chromaResults.metadatas?.[0]?.[i]?.documentId,
        documentName: chromaResults.metadatas?.[0]?.[i]?.documentName,
        score: chromaResults.distances?.[0]?.[i] != null ? 1 - chromaResults.distances[0][i] : 0.8,
      }));
    }
  }

  return searchMongoChunks(queryEmbedding, limit, documentId);
};

export default { chunkAndStore, deleteDocumentChunks, searchSimilarChunks };
