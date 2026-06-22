import dotenv from 'dotenv';
if (process.env.NODE_ENV !== 'production') {
  dotenv.config();
}

import app from './app.js';
import connectDB from './config/db.js';
import { initChroma } from './config/chroma.js';
import { initGemini } from './config/gemini.js';
import { logHuggingFaceStatus } from './config/huggingface.js';
import { initLocalEmbeddings } from './services/embedding.service.js';
import logger from './utils/logger.js';

const PORT = process.env.PORT || 5000;

// Start Express server immediately to ensure Render detects the open port
app.listen(PORT, '0.0.0.0', () => {
  logger.info(`IndustrialBrain API running on port ${PORT}`);
});

// Initialize DB and other services asynchronously without blocking the server
const initializeServices = async () => {
  try {
    await connectDB();
    
    // Attempt to initialize other services
    try { await initGemini(); } catch (e) { logger.warn(`Gemini init error: ${e.message}`); }
    logHuggingFaceStatus();
    try { await initChroma(); } catch (e) { logger.warn(`Chroma init error: ${e.message}`); }
    try { await initLocalEmbeddings(); } catch (e) { logger.warn(`Local embeddings error: ${e.message}`); }
    
  } catch (err) {
    logger.error(`Failed to initialize services: ${err.message}`);
    // We log the error but do not process.exit(1) so the Render health checks pass
  }
};

initializeServices();
