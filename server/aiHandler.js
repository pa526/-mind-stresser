import { checkRateLimit } from './rateLimiter.js';
import { validateMessages, sanitizeOpenAiError } from './validateRequest.js';

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';

const ERROR_MAP = {
  INVALID_MESSAGES: { status: 400, message: 'Invalid request format.' },
  TOO_MANY_MESSAGES: { status: 400, message: 'Conversation is too long. Please clear chat history.' },
  INVALID_MESSAGE: { status: 400, message: 'Invalid message in request.' },
  INVALID_ROLE: { status: 400, message: 'Invalid message role.' },
  INVALID_CONTENT: { status: 400, message: 'Message content cannot be empty.' },
  MESSAGE_TOO_LONG: { status: 400, message: 'A message exceeds the maximum allowed length.' },
  PAYLOAD_TOO_LARGE: { status: 400, message: 'Request payload is too large.' },
  BODY_TOO_LARGE: { status: 413, message: 'Request body is too large.' },
  RATE_LIMITED: { status: 429, message: 'Too many requests. Please wait a moment and try again.' },
  MISSING_API_KEY: { status: 503, message: 'AI service is not configured. Set OPENAI_API_KEY in your .env file.' },
  INVALID_JSON: { status: 400, message: 'Request body must be valid JSON.' },
};

/**
 * @param {import('http').IncomingMessage} req
 * @returns {Promise<string>}
 */
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 500_000) {
        reject(new Error('BODY_TOO_LARGE'));
      }
    });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

/**
 * @param {import('http').ServerResponse} res
 * @param {number} status
 * @param {string} code
 * @param {string} message
 */
function sendError(res, status, code, message) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify({ error: { code, message } }));
}

/**
 * Creates middleware that proxies AI requests to OpenAI without exposing the API key.
 * @param {{ OPENAI_API_KEY?: string }} env
 */
export function createAiHandler(env) {
  return async (req, res, next) => {
    if (req.method !== 'POST') {
      return next();
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');

    const clientId = req.socket.remoteAddress || 'unknown';
    const rateCheck = checkRateLimit(clientId);

    if (!rateCheck.allowed) {
      const err = ERROR_MAP.RATE_LIMITED;
      res.setHeader('Retry-After', String(Math.ceil((rateCheck.retryAfterMs ?? 60000) / 1000)));
      sendError(res, err.status, 'RATE_LIMITED', err.message);
      return;
    }

    const apiKey = env.OPENAI_API_KEY?.trim();
    if (!apiKey || !apiKey.startsWith('sk-')) {
      const err = ERROR_MAP.MISSING_API_KEY;
      sendError(res, err.status, 'MISSING_API_KEY', err.message);
      return;
    }

    try {
      const rawBody = await readBody(req);
      let parsed;
      try {
        parsed = JSON.parse(rawBody);
      } catch {
        throw new Error('INVALID_JSON');
      }

      const messages = validateMessages(parsed.messages);
      const jsonMode = Boolean(parsed.jsonMode);

      const body = {
        model: 'gpt-4o-mini',
        messages,
        max_tokens: 1000,
      };

      if (jsonMode) {
        body.response_format = { type: 'json_object' };
      }

      const response = await fetch(OPENAI_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(body),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const safeMessage = sanitizeOpenAiError(data.error?.message || `OpenAI returned HTTP ${response.status}`);
        sendError(res, response.status, 'API_ERROR', safeMessage);
        return;
      }

      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(data));
    } catch (error) {
      const code = error instanceof Error ? error.message : 'UNKNOWN';
      const mapped = ERROR_MAP[code] ?? { status: 500, message: 'An unexpected server error occurred.' };
      sendError(res, mapped.status, code, mapped.message);
    }
  };
}
