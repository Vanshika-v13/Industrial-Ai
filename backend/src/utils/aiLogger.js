import logger from './logger.js';

const MAX_RESPONSE_BODY_LENGTH = 500;

const PROVIDER_LABELS = {
  gemini: 'Gemini',
  huggingface: 'HuggingFace',
  fallback: 'Fallback',
  routing: 'Routing',
  rag: 'RAG',
};

export const trimResponseBody = (body, maxLength = MAX_RESPONSE_BODY_LENGTH) => {
  const text = typeof body === 'string' ? body : JSON.stringify(body ?? '');
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}…`;
};

export const formatLatency = (startMs) => `${Date.now() - startMs}ms`;

const buildLogMessage = (payload) => {
  const providerLabel = PROVIDER_LABELS[payload.provider] || payload.provider;
  const parts = [];

  if (payload.status === 'start' || payload.status === 'skipped') {
    parts.push(`AI Provider Attempted: ${providerLabel}`);
  }

  if (payload.status === 'success') {
    parts.push(`AI Provider Used: ${providerLabel}`);
    if (payload.latency) parts.push(`Latency: ${payload.latency}`);
  }

  if (payload.status === 'triggered' && payload.provider === 'fallback') {
    parts.push('AI Provider Attempted: Fallback');
    if (payload.reason) parts.push(`Failure Reason: ${payload.reason}`);
    if (payload.failureChain?.length) {
      const chainSummary = payload.failureChain
        .map((entry) => {
          const label = PROVIDER_LABELS[entry.provider] || entry.provider;
          const statusPart = entry.httpStatus ? `HTTP ${entry.httpStatus}` : entry.failureType;
          return `${label}: ${entry.status} (${statusPart}) — ${entry.failureReason}`;
        })
        .join(' → ');
      parts.push(`Failure Chain: ${chainSummary}`);
    }
  }

  if (payload.provider === 'rag' && payload.status === 'success') {
    parts.push(`RAG Retrieved: ${payload.chunkCount ?? 0} chunks`);
  }

  const failureReason = payload.failureReason || payload.error;
  if (payload.status === 'failure' && failureReason) {
    parts.push(`Failure Reason: ${failureReason}`);
  }

  if (payload.failureType) {
    parts.push(`Failure Type: ${payload.failureType}`);
  }

  if (payload.status === 'skipped' && payload.reason) {
    parts.push(`Skip Reason: ${payload.reason}`);
  }

  return parts.length > 0 ? parts.join(' | ') : `AI provider event (${providerLabel})`;
};

/**
 * Structured AI provider log. Always emitted at info/warn so routing failures
 * are visible regardless of NODE_ENV log level.
 */
export const logAiProvider = (payload) => {
  const entry = {
    ...payload,
    latency: payload.latency ?? undefined,
  };

  const humanMessage = buildLogMessage(payload);
  const structured = JSON.stringify(entry);

  if (payload.status === 'failure' || payload.status === 'error') {
    logger.warn(`${humanMessage} | ${structured}`);
  } else {
    logger.info(`${humanMessage} | ${structured}`);
  }
};

export default { logAiProvider, trimResponseBody, formatLatency };
