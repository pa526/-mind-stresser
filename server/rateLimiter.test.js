import { describe, it, expect, beforeEach } from 'vitest';
import { checkRateLimit, resetRateLimiter } from './rateLimiter.js';

describe('rateLimiter', () => {
  beforeEach(() => {
    resetRateLimiter();
  });

  it('allows requests under the limit', () => {
    for (let i = 0; i < 30; i++) {
      expect(checkRateLimit('test-client').allowed).toBe(true);
    }
  });

  it('blocks requests over the limit', () => {
    for (let i = 0; i < 30; i++) {
      checkRateLimit('blocked-client');
    }
    const result = checkRateLimit('blocked-client');
    expect(result.allowed).toBe(false);
    expect(result.retryAfterMs).toBeGreaterThan(0);
  });
});
