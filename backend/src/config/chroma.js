import { ChromaClient } from 'chromadb';
import logger from '../utils/logger.js';

let client = null;
let collection = null;
let chromaAvailable = false;
let startupLogged = false;

const COLLECTION_NAME = process.env.CHROMA_COLLECTION || 'industrialbrain_docs';

const isChromaEnabled = () => process.env.USE_CHROMA === 'true';

const logVectorBackend = (message) => {
  if (startupLogged) return;
  startupLogged = true;
  logger.info(message);
};

export const initChroma = async () => {
  if (!process.env.CHROMA_URL) {
    logger.info("Chroma disabled");
    return;
  }

  if (!isChromaEnabled()) {
    logVectorBackend('Vector search: MongoDB (ChromaDB disabled — set USE_CHROMA=true to enable)');
    return;
  }

  try {
    client = new ChromaClient({ path: process.env.CHROMA_URL });
    await client.heartbeat();
    collection = await client.getOrCreateCollection({
      name: COLLECTION_NAME,
      metadata: { description: 'IndustrialBrain document embeddings' },
    });
    chromaAvailable = true;
    logVectorBackend('Vector search: ChromaDB connected (MongoDB available as fallback)');
  } catch (error) {
    chromaAvailable = false;
    logVectorBackend(`Vector search: MongoDB (ChromaDB unavailable: ${error.message})`);
  }
};

export const isChromaAvailable = () => chromaAvailable;

export const getChromaCollection = () => collection;

export const addToChroma = async (ids, embeddings, documents, metadatas) => {
  if (!chromaAvailable || !collection) return false;
  try {
    await collection.add({ ids, embeddings, documents, metadatas });
    return true;
  } catch (error) {
    logger.debug(`ChromaDB add skipped: ${error.message}`);
    return false;
  }
};

export const queryChroma = async (queryEmbedding, nResults = 5, documentId = null) => {
  if (!chromaAvailable || !collection) return null;
  try {
    const queryParams = {
      queryEmbeddings: [queryEmbedding],
      nResults,
    };
    if (documentId) {
      queryParams.where = { documentId: documentId.toString() };
    }
    const results = await collection.query(queryParams);
    return results;
  } catch (error) {
    logger.debug(`ChromaDB query skipped: ${error.message}`);
    return null;
  }
};

export const deleteFromChroma = async (ids) => {
  if (!chromaAvailable || !collection) return false;
  try {
    await collection.delete({ ids });
    return true;
  } catch (error) {
    logger.debug(`ChromaDB delete skipped: ${error.message}`);
    return false;
  }
};

export default { initChroma, isChromaAvailable, getChromaCollection, addToChroma, queryChroma, deleteFromChroma };
