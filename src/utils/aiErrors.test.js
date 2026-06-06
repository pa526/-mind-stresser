import { describe, it, expect } from 'vitest';
import { sanitizeErrorMessage, mapAiHttpError } from './aiErrors';

describe('aiErrors', () => {
  it('redacts API key fragments from error messages', () => {
    const result = sanitizeErrorMessage('Incorrect API key provided: sk-secret123abc. You can find your key at...');
    expect(result).not.toContain('sk-secret');
    expect(result).toContain('Invalid API key');
  });

  it('maps 401 to auth error', () => {
    const err = mapAiHttpError(401, { code: 'API_ERROR', message: 'Unauthorized' });
    expect(err.code).toBe('AUTH_ERROR');
    expect(err.userMessage).toContain('Invalid API key');
  });

  it('maps 429 to rate limit error', () => {
    const err = mapAiHttpError(429, { code: 'RATE_LIMITED' });
    expect(err.userMessage).toContain('Too many requests');
  });
});
