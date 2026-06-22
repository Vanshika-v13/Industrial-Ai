import 'dotenv/config';

import app from './app.js';
import connectDB from './config/db.js';
import { initChroma } from './config/chroma.js';
import { initGemini } from './config/gemini.js';
import { logHuggingFaceStatus } from './config/huggingface.js';
import { initLocalEmbeddings } from './services/embedding.service.js';
import logger from './utils/logger.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  await initGemini();
  logHuggingFaceStatus();
  await initChroma();
  await initLocalEmbeddings();

  app.listen(PORT, '0.0.0.0', () => {
    logger.info(`IndustrialBrain API running on http://localhost:${PORT}`);
    logger.info(`Documents API: GET http://localhost:${PORT}/api/documents`);
  });
};

startServer().catch((err) => {
  logger.error(`Failed to start server: ${err.message}`);
  process.exit(1);
});
