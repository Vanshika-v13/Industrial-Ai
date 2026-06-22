import { GoogleGenerativeAI } from '@google/generative-ai';
import logger from '../utils/logger.js';
import { formatLatency, logAiProvider } from '../utils/aiLogger.js';
import { recordGeminiCall } from '../utils/providerCooldown.js';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

let genAI = null;
let configuredModel = 'gemini-1.5-flash';
let availableModels = [];

export const isGeminiConfigured = () => Boolean(process.env.GEMINI_API_KEY?.trim());

export const getSelectedGeminiModel = () => configuredModel;

export const getAvailableGeminiModels = () => [...availableModels];

const normalizeModelName = (name) => (name?.startsWith('models/') ? name.slice('models/'.length) : name);

const modelNamesMatch = (a, b) => normalizeModelName(a) === normalizeModelName(b);

/**
 * Lists models available to the current API key via the Gemini REST API.
 * The legacy @google/generative-ai client does not expose listModels().
 */
export const listModels = async (apiKey) => {
  const models = [];
  let pageToken;

  do {
    const url = new URL(`${GEMINI_API_BASE}/models`);
    url.searchParams.set('key', apiKey);
    url.searchParams.set('pageSize', '100');
    if (pageToken) {
      url.searchParams.set('pageToken', pageToken);
    }

    const response = await fetch(url);
    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new Error(`HTTP ${response.status}${body ? `: ${body.slice(0, 200)}` : ''}`);
    }

    const data = await response.json();
    for (const model of data.models ?? []) {
      models.push({
        name: normalizeModelName(model.name),
        fullName: model.name,
        supportedMethods: model.supportedGenerationMethods ?? [],
      });
    }
    pageToken = data.nextPageToken;
  } while (pageToken);

  return models;
};

const logAvailableModels = (models) => {
  logger.info(`Gemini: ${models.length} model(s) available for this API key`);
  for (const model of models) {
    const methods = model.supportedMethods.length > 0 ? model.supportedMethods.join(', ') : 'none';
    logger.info(`  - ${model.name} (methods: ${methods})`);
  }
};

const resolveModelSelection = (requestedModel, models) => {
  const generateContentModels = models.filter((model) =>
    model.supportedMethods.includes('generateContent'),
  );

  const configuredIsAvailable = generateContentModels.some((model) =>
    modelNamesMatch(model.name, requestedModel),
  );

  if (configuredIsAvailable) {
    return normalizeModelName(requestedModel);
  }

  if (generateContentModels.length === 0) {
    logger.warn(
      'No Gemini models with generateContent support are available for this API key. Gemini requests may fail.',
    );
    return normalizeModelName(requestedModel);
  }

  const fallbackModel = generateContentModels[0].name;
  logger.warn(`Configured Gemini model not available. Falling back to ${fallbackModel}`);
  return fallbackModel;
};

export const initGemini = async () => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const requestedModel = process.env.GEMINI_MODEL?.trim() || 'gemini-1.5-flash';
  configuredModel = requestedModel;
  availableModels = [];

  if (!apiKey) {
    genAI = null;
    logger.warn(
      'Gemini misconfigured — GEMINI_API_KEY is missing or empty. Gemini will be skipped for all LLM requests.',
    );
    return false;
  }

  genAI = new GoogleGenerativeAI(apiKey);

  try {
    availableModels = await listModels(apiKey);
    logAvailableModels(availableModels);
    configuredModel = resolveModelSelection(requestedModel, availableModels);
  } catch (error) {
    logger.warn(
      `Gemini model discovery failed (${error.message}). Continuing with configured model: ${configuredModel}`,
    );
  }

  logger.info(`Gemini API initialized (selected model: ${configuredModel})`);
  return true;
};

const classifyGeminiError = (errorMessage) => {
  const isQuotaError =
    /429|quota exceeded|RESOURCE_EXHAUSTED|Too Many Requests/i.test(errorMessage);

  if (isQuotaError) {
    return {
      failureType: 'quota_exhausted',
      failureReason: errorMessage,
    };
  }

  return {
    failureType: 'api_error',
    failureReason: errorMessage,
  };
};

export const generateWithGemini = async (prompt, systemPrompt = '') => {
  const startMs = Date.now();
  const model = configuredModel;

  logAiProvider({
    provider: 'gemini',
    status: 'start',
    model,
  });

  if (!genAI) {
    const failureReason = 'Gemini not initialized — GEMINI_API_KEY is missing or empty';
    logAiProvider({
      provider: 'gemini',
      status: 'failure',
      failureType: 'not_configured',
      failureReason,
      latency: formatLatency(startMs),
    });
    return { success: false, failureType: 'not_configured', failureReason, httpStatus: null };
  }

  try {
    recordGeminiCall();
    const generativeModel = genAI.getGenerativeModel({
      model,
      systemInstruction: systemPrompt || undefined,
    });
    const result = await generativeModel.generateContent(prompt);
    const text = result.response.text()?.trim();

    if (!text) {
      const failureReason = 'Gemini returned an empty response';
      logAiProvider({
        provider: 'gemini',
        status: 'failure',
        failureType: 'empty_response',
        failureReason,
        latency: formatLatency(startMs),
        model,
      });
      return { success: false, failureType: 'empty_response', failureReason, httpStatus: null };
    }

    logAiProvider({
      provider: 'gemini',
      status: 'success',
      latency: formatLatency(startMs),
      model,
    });
    return { success: true, text };
  } catch (error) {
    const errorMessage = error.message || String(error);
    const { failureType, failureReason } = classifyGeminiError(errorMessage);

    const httpStatus = failureType === 'quota_exhausted' ? 429 : null;

    logAiProvider({
      provider: 'gemini',
      status: 'failure',
      failureType,
      failureReason,
      httpStatus,
      latency: formatLatency(startMs),
      model,
    });
    return { success: false, failureType, failureReason, httpStatus };
  }
};

export default {
  initGemini,
  generateWithGemini,
  isGeminiConfigured,
  listModels,
  getSelectedGeminiModel,
  getAvailableGeminiModels,
};
