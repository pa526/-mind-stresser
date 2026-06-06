import { describe, it, expect } from 'vitest';
import { validateMessages, sanitizeOpenAiError } from './validateRequest.js';

describe('validateMessages', () => {
  it('accepts valid messages', () => {
    const result = validateMessages([
      { role: 'system', content: 'You are helpful.' },
      { role: 'user', content: 'Hello' },
    ]);
    expect(result).toHaveLength(2);
  });

  it('rejects empty messages array', () => {
    expect(() => validateMessages([])).toThrow('INVALID_MESSAGES');
  });

  it('rejects invalid roles', () => {
    expect(() => validateMessages([{ role: 'admin', content: 'hi' }])).toThrow('INVALID_ROLE');
  });

  it('rejects oversized content', () => {
    expect(() => validateMessages([{ role: 'user', content: 'x'.repeat(5000) }])).toThrow('MESSAGE_TOO_LONG');
  });
});

describe('sanitizeOpenAiError', () => {
  it('redacts API keys from OpenAI errors', () => {
    const result = sanitizeOpenAiError('Incorrect API key provided: sk-abc123xyz');
    expect(result).not.toContain('sk-abc');
    expect(result).toContain('Invalid API key');
  });
});
