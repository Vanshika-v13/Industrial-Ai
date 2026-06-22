import logger from '../utils/logger.js';
import { formatLatency, logAiProvider, trimResponseBody } from '../utils/aiLogger.js';

const HF_API_BASE = 'https://router.huggingface.co/hf-inference/models';
const ALLOWED_MODELS = ['google/flan-t5-base', 'facebook/blenderbot-400M-distill'];
const DEFAULT_HF_MODEL = 'google/flan-t5-base';

const resolveModel = () => {
  const configured = process.env.HUGGINGFACE_MODEL?.trim();
  if (!configured) return DEFAULT_HF_MODEL;
  if (ALLOWED_MODELS.includes(configured)) return configured;
  logger.warn(
    `HUGGINGFACE_MODEL "${configured}" is not on the allowed list; using ${DEFAULT_HF_MODEL}`,
  );
  return DEFAULT_HF_MODEL;
};

export const HF_MODEL = resolveModel();

export { ALLOWED_MODELS, DEFAULT_HF_MODEL };

export const AI_UNAVAILABLE_MESSAGE = 'AI service temporarily unavailable';

const buildPrompt = (prompt, systemPrompt = '') => {
  if (systemPrompt) {
    return `${systemPrompt}\n\n${prompt}`;
  }
  return prompt;
};

const parseGeneratedText = (data) => {
  if (typeof data === 'string' && data.trim()) {
    return data.trim();
  }
  if (Array.isArray(data)) {
    if (typeof data[0] === 'string' && data[0].trim()) {
      return data[0].trim();
    }
    if (data[0]?.generated_text) {
      return data[0].generated_text.trim();
    }
  }
  if (data?.generated_text) {
    return data.generated_text.trim();
  }
  return null;
};

const classifyHuggingFaceError = (httpStatus, responseBody) => {
  const bodyText = typeof responseBody === 'string' ? responseBody : JSON.stringify(responseBody);
  const isModelError =
    httpStatus === 400 &&
    /not supported|model not supported|unsupported model/i.test(bodyText);

  if (isModelError) {
    return {
      failureType: 'model_not_supported',
      failureReason: `HTTP ${httpStatus}: ${trimResponseBody(bodyText)}`,
    };
  }

  return {
    failureType: 'api_error',
    failureReason: `HTTP ${httpStatus}: ${trimResponseBody(bodyText)}`,
  };
};

export const isHuggingFaceConfigured = () => Boolean(process.env.HUGGINGFACE_API_KEY?.trim());

export const logHuggingFaceStatus = () => {
  if (isHuggingFaceConfigured()) {
    logger.info(`HuggingFace configured (model: ${HF_MODEL})`);
  } else {
    logger.warn(
      'HuggingFace misconfigured — HUGGINGFACE_API_KEY is missing or empty. HuggingFace will be skipped for all LLM requests.',
    );
  }
};

export const generateWithHuggingFace = async (prompt, systemPrompt = '') => {
  const startMs = Date.now();
  const apiKey = process.env.HUGGINGFACE_API_KEY?.trim();
  const model = HF_MODEL;

  logAiProvider({
    provider: 'huggingface',
    status: 'start',
    model,
  });

  if (!apiKey) {
    const failureReason = 'HuggingFace not configured — HUGGINGFACE_API_KEY is missing or empty';
    logAiProvider({
      provider: 'huggingface',
      status: 'failure',
      failureType: 'not_configured',
      failureReason,
      latency: formatLatency(startMs),
      model,
    });
    return { success: false, failureType: 'not_configured', failureReason, httpStatus: null };
  }

  try {
    const inputs = buildPrompt(prompt, systemPrompt);
    const url = `${HF_API_BASE}/${model}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inputs }),
    });

    const responseBody = await response.text();

    if (!response.ok) {
      const { failureType, failureReason } = classifyHuggingFaceError(
        response.status,
        responseBody,
      );
      logAiProvider({
        provider: 'huggingface',
        status: 'failure',
        failureType,
        failureReason,
        httpStatus: response.status,
        responseBody: trimResponseBody(responseBody),
        latency: formatLatency(startMs),
        model,
      });
      return { success: false, failureType, failureReason, httpStatus: response.status };
    }

    let data;
    try {
      data = JSON.parse(responseBody);
    } catch (parseError) {
      const failureReason = `Invalid JSON response: ${parseError.message}`;
      logAiProvider({
        provider: 'huggingface',
        status: 'failure',
        failureType: 'invalid_response',
        failureReason,
        httpStatus: response.status,
        responseBody: trimResponseBody(responseBody),
        latency: formatLatency(startMs),
        model,
      });
      return {
        success: false,
        failureType: 'invalid_response',
        failureReason,
        httpStatus: response.status,
      };
    }

    const text = parseGeneratedText(data);
    if (!text) {
      const failureReason = 'HuggingFace response missing generated text';
      logAiProvider({
        provider: 'huggingface',
        status: 'failure',
        failureType: 'invalid_response',
        failureReason,
        httpStatus: response.status,
        responseBody: trimResponseBody(responseBody),
        latency: formatLatency(startMs),
        model,
      });
      return {
        success: false,
        failureType: 'invalid_response',
        failureReason,
        httpStatus: response.status,
      };
    }

    logAiProvider({
      provider: 'huggingface',
      status: 'success',
      httpStatus: response.status,
      latency: formatLatency(startMs),
      model,
    });
    return { success: true, text };
  } catch (error) {
    const failureReason = error.message || String(error);
    logAiProvider({
      provider: 'huggingface',
      status: 'failure',
      failureType: 'api_error',
      failureReason,
      latency: formatLatency(startMs),
      model,
    });
    return { success: false, failureType: 'api_error', failureReason, httpStatus: null };
  }
};

export default {
  generateWithHuggingFace,
  logHuggingFaceStatus,
  isHuggingFaceConfigured,
  AI_UNAVAILABLE_MESSAGE,
  HF_MODEL,
  ALLOWED_MODELS,
  DEFAULT_HF_MODEL,
};
