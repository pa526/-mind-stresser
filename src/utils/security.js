/** Maximum character limits for user-generated content sent to AI. */
export const LIMITS = {
  CHAT_MESSAGE: 2000,
  JOURNAL_ENTRY: 5000,
  MOOD_NOTE: 500,
  MICRO_WIN: 80,
  MAX_CHAT_HISTORY: 30,
};

const VALID_MOODS = new Set(['Calm', 'Anxious', 'Overwhelmed', 'Sad', 'Focused']);

/**
 * Truncate text to a maximum length with ellipsis.
 * @param {string} text
 * @param {number} maxLength
 * @returns {string}
 */
export function truncateText(text, maxLength) {
  if (typeof text !== 'string') return '';
  const trimmed = text.trim();
  if (trimmed.length <= maxLength) return trimmed;
  return `${trimmed.slice(0, maxLength - 1)}…`;
}

/**
 * Sanitize user text by trimming and enforcing length limits.
 * @param {string} text
 * @param {number} maxLength
 * @returns {string}
 */
export function sanitizeUserText(text, maxLength) {
  return truncateText(text, maxLength);
}

/**
 * @param {string} mood
 * @returns {boolean}
 */
export function isValidMood(mood) {
  return VALID_MOODS.has(mood);
}

/**
 * Keep only the most recent messages within the configured limit.
 * @param {Array<{ role: string, content: string }>} history
 * @returns {Array<{ role: string, content: string }>}
 */
export function truncateChatHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .slice(-LIMITS.MAX_CHAT_HISTORY)
    .map((msg) => ({
      role: msg.role,
      content: sanitizeUserText(msg.content, LIMITS.CHAT_MESSAGE),
    }));
}

/**
 * Detect potential crisis language for wellness safety routing.
 * @param {string} text
 * @returns {boolean}
 */
export function containsCrisisLanguage(text) {
  if (typeof text !== 'string') return false;
  const normalized = text.toLowerCase();
  const patterns = [
    'kill myself',
    'want to die',
    'end my life',
    'suicide',
    'self-harm',
    'hurt myself',
    'no reason to live',
  ];
  return patterns.some((pattern) => normalized.includes(pattern));
}
