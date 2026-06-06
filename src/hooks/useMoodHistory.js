import { useWellness } from '../context/WellnessContext';

/**
 * Custom hook to interact with mood history logs and streaks.
 * 
 * @returns {{
 *   moodHistory: Array<import('../context/WellnessContext').MoodEntry>,
 *   streakData: import('../context/WellnessContext').StreakData,
 *   logMood: (mood: string, triggers: string[], note: string, isHighPressure: boolean) => import('../context/WellnessContext').MoodEntry
 * }}
 */
export function useMoodHistory() {
  const { state, logMood } = useWellness();
  
  return {
    moodHistory: state.moodHistory,
    streakData: state.streakData,
    logMood,
  };
}
