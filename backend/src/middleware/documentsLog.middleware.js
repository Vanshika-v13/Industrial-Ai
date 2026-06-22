import logger from '../utils/logger.js';

const logDocumentsRequest = (req, res, next) => {
  const startedAt = Date.now();
  logger.info(
    `[Documents] → ${req.method} ${req.originalUrl} | user=${req.user?._id ?? 'unauthenticated'} | query=${JSON.stringify(req.query)}`
  );

  const originalJson = res.json.bind(res);
  res.json = (body) => {
    const durationMs = Date.now() - startedAt;
    const itemCount = Array.isArray(body?.documents)
      ? body.documents.length
      : body?.data
        ? (Array.isArray(body.data) ? body.data.length : 'n/a')
        : 'n/a';

    logger.info(
      `[Documents] ← ${req.method} ${req.originalUrl} | status=${res.statusCode} | success=${body?.success} | items=${itemCount} | ${durationMs}ms`
    );

    if (body?.success === false) {
      logger.error(`[Documents] Error response: ${body.message} | detail=${body.error ?? 'none'}`);
    }

    return originalJson(body);
  };

  next();
};

export default logDocumentsRequest;
