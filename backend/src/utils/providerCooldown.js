/**
 * Time-based provider cooldowns and Gemini request throttling.
 * Avoids permanent disable after transient failures and prevents quota hammering.
 */

const GEMINI_MIN_INTERVAL_MS = Number(process.env.GEMINI_MIN_INTERVAL_MS) || 8_000;
const GEMINI_QUOTA_COOLDOWN_MS = Number(process.env.GEMINI_COOLDOWN_MS) || 90_000;
const HF_MODEL_ERROR_COOLDOWN_MS = Number(process.env.HF_MODEL_COOLDOWN_MS) || 180_000;
const HF_MODEL_ERROR_THRESHOLD = Number(process.env.HF_MODEL_ERROR_THRESHOLD) || 2;

const state = {
  gemini: {
    cooldownUntil: 0,
    lastCallAt: 0,
    lastFailureType: null,
    lastFailureReason: null,
    lastHttpStatus: null,
  },
  huggingface: {
    cooldownUntil: 0,
    consecutiveModelErrors: 0,
    lastFailureType: null,
    lastFailureReason: null,
    lastHttpStatus: null,
  },
};

const getRemainingMs = (provider) => Math.max(0, state[provider].cooldownUntil - Date.now());

export const isProviderOnCooldown = (provider) => getRemainingMs(provider) > 0;

export const getProviderCooldownRemaining = (provider) => getRemainingMs(provider);

export const getGeminiThrottleRemainingMs = () => {
  if (!state.gemini.lastCallAt) return 0;
  return Math.max(0, GEMINI_MIN_INTERVAL_MS - (Date.now() - state.gemini.lastCallAt));
};

export const isGeminiThrottled = () => getGeminiThrottleRemainingMs() > 0;

export const recordGeminiCall = () => {
  state.gemini.lastCallAt = Date.now();
};

export const recordProviderFailure = (provider, result) => {
  const entry = state[provider];
  entry.lastFailureType = result.failureType ?? null;
  entry.lastFailureReason = result.failureReason ?? null;
  entry.lastHttpStatus = result.httpStatus ?? null;

  if (
    provider === 'gemini' &&
    (result.failureType === 'quota_exhausted' || result.httpStatus === 429)
  ) {
    entry.cooldownUntil = Date.now() + GEMINI_QUOTA_COOLDOWN_MS;
    return;
  }

  if (provider === 'huggingface' && result.failureType === 'model_not_supported') {
    entry.consecutiveModelErrors += 1;
    if (entry.consecutiveModelErrors >= HF_MODEL_ERROR_THRESHOLD) {
      entry.cooldownUntil = Date.now() + HF_MODEL_ERROR_COOLDOWN_MS;
    }
  }
};

export const recordProviderSuccess = (provider) => {
  if (provider === 'huggingface') {
    state.huggingface.consecutiveModelErrors = 0;
  }
};

export const resetProviderCooldowns = () => {
  state.gemini = {
    cooldownUntil: 0,
    lastCallAt: 0,
    lastFailureType: null,
    lastFailureReason: null,
    lastHttpStatus: null,
  };
  state.huggingface = {
    cooldownUntil: 0,
    consecutiveModelErrors: 0,
    lastFailureType: null,
    lastFailureReason: null,
    lastHttpStatus: null,
  };
};

export const getProviderState = () => ({
  gemini: {
    ...state.gemini,
    cooldownRemainingMs: getRemainingMs('gemini'),
    throttleRemainingMs: getGeminiThrottleRemainingMs(),
  },
  huggingface: { ...state.huggingface, cooldownRemainingMs: getRemainingMs('huggingface') },
});

export default {
  isProviderOnCooldown,
  getProviderCooldownRemaining,
  getGeminiThrottleRemainingMs,
  isGeminiThrottled,
  recordGeminiCall,
  recordProviderFailure,
  recordProviderSuccess,
  resetProviderCooldowns,
  getProviderState,
};
