/**
 * Local wellness insights — no API calls required.
 */

const MOOD_SCORE = {
  Sad: 1,
  Anxious: 2,
  Overwhelmed: 3,
  Calm: 4,
  Focused: 5,
};

/**
 * @param {Array<{ date: string, mood: string, triggers?: string[] }>} moodEntries
 * @returns {{ weekSummary: string, strongestDay: string, hardestTrigger: string, weeklyTip: string }}
 */
export function computeWeeklyInsight(moodEntries) {
  if (!moodEntries?.length) {
    return {
      weekSummary: 'Start logging your mood to unlock personalized weekly insights.',
      strongestDay: '—',
      hardestTrigger: 'None',
      weeklyTip: 'Try a 2-minute breathing exercise before your next study block.',
    };
  }

  let bestDay = moodEntries[0];
  let bestScore = MOOD_SCORE[moodEntries[0].mood] ?? 0;

  const triggerCounts = {};

  moodEntries.forEach((entry) => {
    const score = MOOD_SCORE[entry.mood] ?? 0;
    if (score > bestScore) {
      bestScore = score;
      bestDay = entry;
    }
    (entry.triggers || []).forEach((t) => {
      triggerCounts[t] = (triggerCounts[t] || 0) + 1;
    });
  });

  const hardestTrigger = Object.entries(triggerCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None';
  const strongestDay = new Date(bestDay.date).toLocaleDateString('en-US', { weekday: 'long' });
  const avgScore = moodEntries.reduce((sum, e) => sum + (MOOD_SCORE[e.mood] ?? 0), 0) / moodEntries.length;

  const weekSummary = avgScore >= 4
    ? 'You had several grounded days this week — that consistency matters.'
    : avgScore >= 2.5
      ? 'This week had ups and downs, which is normal during exam prep.'
      : 'This week felt heavy — be gentle with yourself and prioritize rest.';

  const weeklyTip = hardestTrigger !== 'None'
    ? `When "${hardestTrigger}" shows up, take a 5-minute break before pushing through study.`
    : 'Keep your daily mood check-in — small reflections build long-term resilience.';

  return { weekSummary, strongestDay, hardestTrigger, weeklyTip };
}

/**
 * @param {Array<{ text: string }>} journalEntries
 * @param {Array<{ mood: string, triggers?: string[] }>} moodHistory
 * @returns {{ dominantEmotion: string, recurringTriggers: string[], patternInsight: string }}
 */
export function computeLocalPatterns(journalEntries, moodHistory) {
  const moodCounts = {};
  const triggerCounts = {};

  moodHistory.slice(-7).forEach((entry) => {
    moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
    (entry.triggers || []).forEach((t) => {
      triggerCounts[t] = (triggerCounts[t] || 0) + 1;
    });
  });

  const dominantEmotion = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Mixed';
  const recurringTriggers = Object.entries(triggerCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name]) => name);

  const hasJournal = journalEntries.length > 0;
  const patternInsight = recurringTriggers.length > 0
    ? `"${recurringTriggers[0]}" has appeared often — naming the trigger is the first step to managing it.`
    : hasJournal
      ? 'Your journal shows you are processing emotions actively — keep writing even on small days.'
      : 'Log moods and journal entries for a few days to reveal your patterns.';

  return { dominantEmotion, recurringTriggers, patternInsight };
}
