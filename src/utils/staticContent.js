/**
 * Static content replacing low-value AI API calls.
 */

const BREATHING_TIPS = {
  'Box Breathing': 'Inhale for 4, hold for 4, exhale for 4 — let your shoulders drop with each cycle.',
  '4-7-8 Breathing': 'The long exhale signals safety to your nervous system — perfect before sleep or mocks.',
  'Deep Calm': 'Match your inhale and exhale rhythm — steady breath, steady mind.',
};

const DEFAULT_STARTERS = [
  "I'm feeling burnt out",
  "I can't focus today",
  "I'm scared of failing my exam",
];

const MOOD_STARTERS = {
  Anxious: [
    "My anxiety is spiking before today's study session",
    "I keep overthinking mock test results",
    "I need help calming down right now",
  ],
  Overwhelmed: [
    "My syllabus feels impossible to finish",
    "I'm drowning in backlogs and guilt",
    "Everything feels like too much today",
  ],
  Sad: [
    "I feel low and unmotivated to study",
    "Comparison with friends is hitting hard",
    "I had a bad day and can't shake it off",
  ],
  Calm: [
    "I want to keep this calm momentum going",
    "How do I protect this peaceful headspace?",
    "I'm feeling okay but worried it won't last",
  ],
  Focused: [
    "I'm in a good flow — how do I sustain it?",
    "I finally focused today and want to repeat it",
    "What's a good way to end a productive day?",
  ],
};

/**
 * @param {string} techniqueName
 * @returns {string}
 */
export function getBreathingTip(techniqueName) {
  return BREATHING_TIPS[techniqueName] || 'Focus on slow, steady breaths — your body will follow.';
}

/**
 * @param {{ mood?: string, triggers?: string[] } | null} latestLog
 * @returns {string[]}
 */
export function getChatStarters(latestLog) {
  if (!latestLog?.mood) return DEFAULT_STARTERS;

  const moodStarters = MOOD_STARTERS[latestLog.mood];
  if (!moodStarters) return DEFAULT_STARTERS;

  const trigger = latestLog.triggers?.[0];
  if (trigger) {
    return [
      `I'm feeling ${latestLog.mood.toLowerCase()} because of ${trigger.toLowerCase()}`,
      moodStarters[1],
      moodStarters[2],
    ];
  }

  return moodStarters;
}
