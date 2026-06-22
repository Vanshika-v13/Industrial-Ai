import logger from '../utils/logger.js';

const REDIS_URL = process.env.REDIS_URL;

try {
  if (!REDIS_URL) {
    logger.info("Redis disabled");
  }
} catch (error) {
  logger.error("Redis initialization failed: " + error.message);
}

export default {
  url: REDIS_URL,
  getClient: () => null,
  isAvailable: () => Boolean(REDIS_URL),
};
