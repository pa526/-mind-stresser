const MAX_MESSAGES = 40;
const MAX_MESSAGE_LENGTH = 4000;
const MAX_TOTAL_CONTENT = 32000;

/**
 * @param {unknown} messages
 * @returns {Array<{ role: string, content: string }>}
 */
export function validateMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new Error('INVALID_MESSAGES');
  }

  if (messages.length > MAX_MESSAGES) {
    throw new Error('TOO_MANY_MESSAGES');
  }

  let totalLength = 0;
  const sanitized = messages.map((msg) => {
    if (!msg || typeof msg !== 'object') {
      throw new Error('INVALID_MESSAGE');
    }

    const { role, content } = msg;

    if (!['system', 'user', 'assistant'].includes(role)) {
      throw new Error('INVALID_ROLE');
    }

    if (typeof content !== 'string' || content.trim().length === 0) {
      throw new Error('INVALID_CONTENT');
    }

    if (content.length > MAX_MESSAGE_LENGTH) {
      throw new Error('MESSAGE_TOO_LONG');
    }

    totalLength += content.length;
    return { role, content: content.trim() };
  });

  if (totalLength > MAX_TOTAL_CONTENT) {
    throw new Error('PAYLOAD_TOO_LARGE');
  }

  return sanitized;
}

/**
 * @param {string} message
 * @returns {string}
 */
export function sanitizeOpenAiError(message) {
  if (typeof message !== 'string') return 'OpenAI request failed.';
  return message
    .replace(/sk-[a-zA-Z0-9_-]+/g, '[REDACTED]')
    .replace(/Incorrect API key provided[^.]*/i, 'Invalid API key configured on the server.')
    .slice(0, 300);
}
