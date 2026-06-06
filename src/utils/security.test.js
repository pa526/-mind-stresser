import { describe, it, expect } from 'vitest';
import {
  truncateText,
  sanitizeUserText,
  isValidMood,
  truncateChatHistory,
  containsCrisisLanguage,
  LIMITS,
} from './security';

describe('security utils', () => {
  it('truncates long text with ellipsis', () => {
    expect(truncateText('hello world', 5)).toBe('hell…');
  });

  it('sanitizes and trims user text', () => {
    expect(sanitizeUserText('  hello  ', 100)).toBe('hello');
  });

  it('validates mood values', () => {
    expect(isValidMood('Calm')).toBe(true);
    expect(isValidMood('Angry')).toBe(false);
  });

  it('truncates chat history to max messages', () => {
    const history = Array.from({ length: 40 }, (_, i) => ({
      role: 'user',
      content: `message ${i}`,
    }));
    const result = truncateChatHistory(history);
    expect(result).toHaveLength(LIMITS.MAX_CHAT_HISTORY);
    expect(result[0].content).toBe(`message ${10}`);
  });

  it('detects crisis language', () => {
    expect(containsCrisisLanguage('I want to end my life')).toBe(true);
    expect(containsCrisisLanguage('I am stressed about exams')).toBe(false);
  });
});
