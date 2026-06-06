/**
 * Maps raw API/proxy errors to safe, user-friendly messages.
 * Never surfaces API keys or internal stack traces.
 */

const API_KEY_PATTERN = /sk-[a-zA-Z0-9_-]+/g;

/**
 * @param {string} message
 * @returns {string}
 */
export function sanitizeErrorMessage(message) {
  if (typeof message !== 'string' || !message.trim()) {
    return 'AI service returned an unexpected error.';
  }

  let safe = message.replace(API_KEY_PATTERN, '[REDACTED]');

  if (/incorrect api key/i.test(safe) || /invalid_api_key/i.test(safe)) {
    return 'Invalid API key. Add a valid OPENAI_API_KEY to your .env file and restart the dev server.';
  }

  if (/insufficient_quota|billing/i.test(safe)) {
    return 'OpenAI account has no remaining quota. Check billing at platform.openai.com.';
  }

  if (/rate limit/i.test(safe)) {
    return 'OpenAI rate limit reached. Please wait a moment and try again.';
  }

  if (safe.length > 200) {
    return `${safe.slice(0, 197)}…`;
  }

  return safe;
}

/**
 * @param {number} status
 * @param {{ code?: string, message?: string }} [error]
 * @returns {{ code: string, userMessage: string }}
 */
export function mapAiHttpError(status, error = {}) {
  const code = error.code || 'API_ERROR';

  if (status === 429 || code === 'RATE_LIMITED') {
    return {
      code: 'RATE_LIMITED',
      userMessage: 'Too many requests. Please wait a moment and try again.',
    };
  }

  if (status === 503 || code === 'MISSING_API_KEY') {
    return {
      code: 'MISSING_API_KEY',
      userMessage: 'AI service is not configured. Add OPENAI_API_KEY to your .env file and restart the dev server.',
    };
  }

  if (status === 401 || status === 403) {
    return {
      code: 'AUTH_ERROR',
      userMessage: 'Invalid API key. Add a valid OPENAI_API_KEY to your .env file and restart the dev server.',
    };
  }

  return {
    code,
    userMessage: sanitizeErrorMessage(error.message || `Request failed with status ${status}`),
  };
}
