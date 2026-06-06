import { describe, it, expect } from 'vitest';
import { computeWeeklyInsight, computeLocalPatterns } from './localInsights';

describe('localInsights', () => {
  it('returns defaults when no mood entries exist', () => {
    const result = computeWeeklyInsight([]);
    expect(result.strongestDay).toBe('—');
    expect(result.hardestTrigger).toBe('None');
  });

  it('computes strongest day and hardest trigger', () => {
    const entries = [
      { date: '2026-06-01', mood: 'Sad', triggers: ['Study Load'] },
      { date: '2026-06-02', mood: 'Focused', triggers: ['Sleep Deprivation'] },
      { date: '2026-06-03', mood: 'Anxious', triggers: ['Study Load'] },
    ];
    const result = computeWeeklyInsight(entries);
    expect(result.strongestDay).toBe('Tuesday');
    expect(result.hardestTrigger).toBe('Study Load');
  });

  it('computes local patterns from mood history', () => {
    const moods = [
      { mood: 'Anxious', triggers: ['Study Load'] },
      { mood: 'Anxious', triggers: ['Burnout'] },
      { mood: 'Calm', triggers: [] },
    ];
    const result = computeLocalPatterns([{ text: 'test' }], moods);
    expect(result.dominantEmotion).toBe('Anxious');
    expect(result.recurringTriggers).toContain('Study Load');
  });
});
