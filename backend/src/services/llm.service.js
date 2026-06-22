import { generateWithHuggingFace, AI_UNAVAILABLE_MESSAGE } from '../config/huggingface.js';
import { generateWithGemini } from '../config/gemini.js';
import { searchSimilarChunks } from './vectorStore.service.js';
import { logAiProvider } from '../utils/aiLogger.js';
import {
  isProviderOnCooldown,
  getProviderCooldownRemaining,
  getGeminiThrottleRemainingMs,
  recordProviderFailure,
  recordProviderSuccess,
  resetProviderCooldowns,
} from '../utils/providerCooldown.js';

const INDUSTRIAL_SYSTEM = `You are IndustrialBrain AI, an expert industrial operations assistant.
You analyze maintenance logs, inspection reports, safety manuals, and incident data for industrial plants.
Always cite specific evidence from the provided context. Be precise, technical, and actionable.
If context is insufficient, state what additional data would help.`;

const buildSkippedResult = (provider, reason, failureType) => ({
  success: false,
  skipped: true,
  provider,
  failureType,
  failureReason: reason,
});

const attemptProvider = async (provider, fn, attemptedProviders) => {
  if (attemptedProviders.has(provider)) {
    return buildSkippedResult(
      provider,
      `${provider} already attempted in this request — loop prevented`,
      'loop_prevented',
    );
  }
  attemptedProviders.add(provider);

  if (provider === 'gemini') {
    const throttleRemainingMs = getGeminiThrottleRemainingMs();
    if (throttleRemainingMs > 0) {
      const reason = `Gemini skipped — request throttled (retry in ${Math.ceil(throttleRemainingMs / 1000)}s)`;
      logAiProvider({
        provider: 'gemini',
        status: 'skipped',
        failureType: 'throttle',
        reason,
        throttleRemainingMs,
      });
      return buildSkippedResult('gemini', reason, 'throttle');
    }
  }

  if (isProviderOnCooldown(provider)) {
    const remainingMs = getProviderCooldownRemaining(provider);
    const reason =
      provider === 'gemini'
        ? `Gemini skipped — quota cooldown active (retry in ${Math.ceil(remainingMs / 1000)}s)`
        : `${provider} on cooldown — retry in ${Math.ceil(remainingMs / 1000)}s`;
    logAiProvider({
      provider,
      status: 'skipped',
      failureType: 'cooldown',
      reason,
      cooldownRemainingMs: remainingMs,
    });
    return buildSkippedResult(provider, reason, 'cooldown');
  }

  const result = await fn();
  result.provider = provider;

  if (result.success) {
    recordProviderSuccess(provider);
    return result;
  }

  recordProviderFailure(provider, result);
  return result;
};

const buildFailureChainEntry = (result) => ({
  provider: result.provider,
  status: result.skipped ? 'skipped' : 'failure',
  failureType: result.failureType ?? null,
  failureReason: result.failureReason ?? null,
  httpStatus: result.httpStatus ?? null,
  cooldownRemainingMs:
    result.skipped && result.failureType === 'cooldown'
      ? getProviderCooldownRemaining(result.provider)
      : undefined,
  throttleRemainingMs:
    result.skipped && result.failureType === 'throttle'
      ? getGeminiThrottleRemainingMs()
      : undefined,
});

const retrieveRagContext = async (prompt, options) => {
  if (options.context !== undefined) {
    return options.context;
  }
  if (options.skipRag) {
    return '';
  }

  const limit = options.ragLimit ?? 6;
  logAiProvider({ provider: 'rag', status: 'start', ragLimit: limit });

  try {
    const chunks = await searchSimilarChunks(prompt, limit);
    const context = chunks.map((c) => c.content).join('\n---\n');

    logAiProvider({
      provider: 'rag',
      status: 'success',
      chunkCount: chunks.length,
      hasContext: Boolean(context),
    });

    return context;
  } catch (error) {
    const failureReason = error.message || String(error);
    logAiProvider({
      provider: 'rag',
      status: 'failure',
      failureType: 'retrieval_error',
      failureReason,
    });
    return '';
  }
};

const describeFallbackReason = (context, huggingFaceResult, geminiResult) => {
  const parts = [];

  if (huggingFaceResult.skipped) {
    parts.push(`HuggingFace skipped (${huggingFaceResult.failureType})`);
  } else if (!huggingFaceResult.success) {
    parts.push(`HuggingFace failed (${huggingFaceResult.failureType ?? 'unknown'})`);
  }

  if (geminiResult.skipped) {
    if (geminiResult.failureType === 'throttle') {
      parts.push('Gemini skipped (request throttled)');
    } else if (geminiResult.failureType === 'cooldown') {
      parts.push('Gemini skipped (quota cooldown after 429)');
    } else {
      parts.push(`Gemini skipped (${geminiResult.failureType})`);
    }
  } else if (!geminiResult.success) {
    if (geminiResult.failureType === 'quota_exhausted' || geminiResult.httpStatus === 429) {
      parts.push('Gemini failed (quota exhausted — temporary cooldown applied)');
    } else {
      parts.push(`Gemini failed (${geminiResult.failureType ?? 'unknown'})`);
    }
  }

  const providerSummary = parts.length > 0 ? parts.join('; ') : 'all LLM providers exhausted';
  return context
    ? `Static fallback — ${providerSummary}; using RAG context`
    : `Static fallback — ${providerSummary}; no RAG context available`;
};

export const generateLLMResponse = async (prompt, options = {}) => {
  const systemPrompt = options.systemPrompt || INDUSTRIAL_SYSTEM;
  const attemptedProviders = new Set();
  let geminiResult = null;
  let huggingFaceResult = null;

  const context = await retrieveRagContext(prompt, options);

  const fullPrompt = context
    ? `Context from knowledge base:\n${context}\n\nQuestion: ${prompt}\n\nProvide a detailed, evidence-based answer.`
    : prompt;

  try {
    huggingFaceResult = await attemptProvider('huggingface', () =>
      generateWithHuggingFace(fullPrompt, systemPrompt),
      attemptedProviders,
    );

    if (huggingFaceResult.success) {
      logAiProvider({
        provider: 'routing',
        status: 'success',
        selectedProvider: 'huggingface',
        ragContextUsed: Boolean(context),
      });
      return huggingFaceResult.text;
    }

    geminiResult = await attemptProvider('gemini', () =>
      generateWithGemini(fullPrompt, systemPrompt),
      attemptedProviders,
    );

    if (geminiResult.success) {
      logAiProvider({
        provider: 'routing',
        status: 'success',
        selectedProvider: 'gemini',
        ragContextUsed: Boolean(context),
        huggingfaceFailure: huggingFaceResult.failureReason,
        huggingfaceFailureType: huggingFaceResult.failureType,
      });
      return geminiResult.text;
    }

    const failureChain = [
      buildFailureChainEntry(huggingFaceResult),
      buildFailureChainEntry(geminiResult),
    ];

    const fallbackReason = describeFallbackReason(context, huggingFaceResult, geminiResult);

    logAiProvider({
      provider: 'fallback',
      status: 'triggered',
      reason: fallbackReason,
      failureChain,
      huggingfaceFailure: huggingFaceResult.failureReason,
      huggingfaceFailureType: huggingFaceResult.failureType,
      huggingfaceHttpStatus: huggingFaceResult.httpStatus ?? null,
      geminiFailure: geminiResult.failureReason,
      geminiFailureType: geminiResult.failureType,
      geminiHttpStatus: geminiResult.httpStatus ?? null,
    });

    return generateFallbackResponse(prompt, context);
  } catch (error) {
    const failureReason = error.message || String(error);
    const failureChain = [
      huggingFaceResult ? buildFailureChainEntry(huggingFaceResult) : null,
      geminiResult ? buildFailureChainEntry(geminiResult) : null,
      { provider: 'routing', status: 'failure', failureType: 'unexpected_error', failureReason },
    ].filter(Boolean);

    logAiProvider({
      provider: 'fallback',
      status: 'triggered',
      reason: `Unexpected LLM routing error: ${failureReason}`,
      failureChain,
      huggingfaceFailure: huggingFaceResult?.failureReason ?? 'not reached',
      geminiFailure: geminiResult?.failureReason ?? 'not reached',
    });

    return generateFallbackResponse(prompt, context);
  }
};

const generateFallbackResponse = (prompt, context) => {
  if (context) {
    const snippets = context.split('\n---\n').slice(0, 3);
    return `Based on the indexed knowledge base, here is what I found regarding "${prompt}":\n\n${snippets.join('\n\n')}\n\nThis analysis is synthesized from ${snippets.length} relevant document sections. For critical operational decisions, please verify against the original source documents.`;
  }
  return AI_UNAVAILABLE_MESSAGE;
};

/** Reset cooldown state (useful for tests or after config reload). */
export const resetProviderState = () => {
  resetProviderCooldowns();
};

export default { generateLLMResponse, resetProviderState };
