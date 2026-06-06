import { describe, it, expect } from 'vitest';
import { getBreathingTip, getChatStarters } from './staticContent';

describe('staticContent', () => {
  it('returns breathing tip for known technique', () => {
    expect(getBreathingTip('Box Breathing')).toContain('Inhale');
  });

  it('returns mood-based chat starters', () => {
    const starters = getChatStarters({ mood: 'Anxious', triggers: ['Study Load'] });
    expect(starters).toHaveLength(3);
    expect(starters[0]).toContain('anxious');
  });

  it('falls back to default starters', () => {
    expect(getChatStarters(null)).toHaveLength(3);
  });
});
