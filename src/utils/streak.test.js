import { describe, it, expect } from 'vitest';
import { isYesterday, calculateStreak } from './streak';

describe('streak utils', () => {
  it('detects yesterday correctly', () => {
    expect(isYesterday('2026-06-05', '2026-06-06')).toBe(true);
    expect(isYesterday('2026-06-04', '2026-06-06')).toBe(false);
    expect(isYesterday(null, '2026-06-06')).toBe(false);
  });

  it('increments streak on consecutive days', () => {
    expect(calculateStreak(3, '2026-06-05', '2026-06-06')).toBe(4);
  });

  it('keeps streak when already logged today', () => {
    expect(calculateStreak(5, '2026-06-06', '2026-06-06')).toBe(5);
    expect(calculateStreak(0, '2026-06-06', '2026-06-06')).toBe(1);
  });

  it('resets streak after a gap', () => {
    expect(calculateStreak(10, '2026-06-01', '2026-06-06')).toBe(1);
  });

  it('starts streak on first check-in', () => {
    expect(calculateStreak(0, null, '2026-06-06')).toBe(1);
  });
});
