import React, { createContext, useContext, useMemo } from 'react';
import PropTypes from 'prop-types';
import { useLocalStorage } from '../hooks/useLocalStorage';

/**
 * @typedef {Object} StudentInfo
 * @property {string} name
 * @property {string} targetExam
 * @property {string} examDate
 */

/**
 * @typedef {Object} MoodEntry
 * @property {string} id
 * @property {string} date - ISO string YYYY-MM-DD
 * @property {string} mood - Calm, Anxious, Overwhelmed, Sad, Focused
 * @property {string[]} triggers
 * @property {string} note
 * @property {boolean} isHighPressure
 */

/**
 * @typedef {Object} JournalEntry
 * @property {string} id
 * @property {string} date
 * @property {string} text
 */

/**
 * @typedef {Object} StreakData
 * @property {number} count
 * @property {string|null} lastCheckInDate
 */

/**
 * @typedef {Object} BreathingStreak
 * @property {number} count
 * @property {string|null} lastBreatheDate
 */

/**
 * @typedef {Object} ChatMessage
 * @property {string} role - 'user' | 'assistant'
 * @property {string} content
 * @property {number} timestamp
 */

/**
 * @typedef {Object} MicroWin
 * @property {string} id
 * @property {string} text
 * @property {string} date
 */

/**
 * @typedef {Object} WellnessState
 * @property {boolean} onboardingComplete
 * @property {StudentInfo} studentInfo
 * @property {MoodEntry[]} moodHistory
 * @property {JournalEntry[]} journalEntries
 * @property {StreakData} streakData
 * @property {BreathingStreak} breathingStreak
 * @property {ChatMessage[]} aiConversation
 * @property {MicroWin[]} microWins
 * @property {boolean} isDarkMode
 */

const WellnessContext = createContext(null);

const initialState = {
  onboardingComplete: false,
  studentInfo: { name: '', targetExam: '', examDate: '' },
  moodHistory: [],
  journalEntries: [],
  streakData: { count: 0, lastCheckInDate: null },
  breathingStreak: { count: 0, lastBreatheDate: null },
  aiConversation: [],
  microWins: [],
  isDarkMode: true,
};

export function WellnessProvider({ children }) {
  const [state, setState] = useLocalStorage('mindmate_state', initialState);

  // Helper to format date as YYYY-MM-DD local time
  const getLocalDateString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Check if a date string is yesterday
  const isYesterday = (dateStr) => {
    if (!dateStr) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dateToCheck = new Date(dateStr);
    dateToCheck.setHours(0, 0, 0, 0);
    const diffTime = today - dateToCheck;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays === 1;
  };

  const setOnboarding = (complete, studentInfo) => {
    setState((prev) => ({
      ...prev,
      onboardingComplete: complete,
      studentInfo,
    }));
  };

  const setStudentInfo = (studentInfo) => {
    setState((prev) => ({
      ...prev,
      studentInfo,
    }));
  };

  const logMood = (mood, triggers, note, isHighPressure) => {
    const todayStr = getLocalDateString();
    
    // Calculate daily mood streak
    let currentStreakCount = state.streakData.count;
    const lastCheckIn = state.streakData.lastCheckInDate;

    if (lastCheckIn === todayStr) {
      // Already logged today, streak stays the same
      if (currentStreakCount === 0) currentStreakCount = 1;
    } else if (isYesterday(lastCheckIn) || lastCheckIn === null) {
      // Logged yesterday or first check-in
      currentStreakCount += 1;
    } else {
      // Broken streak
      currentStreakCount = 1;
    }

    const newMoodEntry = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      date: todayStr,
      mood,
      triggers,
      note,
      isHighPressure,
    };

    setState((prev) => {
      // Prevent multiple entries for the exact same day in charts if we only want daily trends,
      // but let's keep all entries and filter/average in insights, or replace today's log.
      // Let's replace today's log to keep the database clean, or append. Let's append but keep a daily record.
      const filteredHistory = prev.moodHistory.filter(item => item.date !== todayStr);
      return {
        ...prev,
        moodHistory: [...filteredHistory, newMoodEntry],
        streakData: {
          count: currentStreakCount,
          lastCheckInDate: todayStr,
        },
      };
    });

    return newMoodEntry;
  };

  const saveJournalEntry = (text) => {
    const todayStr = getLocalDateString();
    const id = todayStr; // Keep one entry per day for simplicity, or generate random id. 
    const newEntry = {
      id,
      date: todayStr,
      text,
    };

    setState((prev) => {
      const filtered = prev.journalEntries.filter((e) => e.date !== todayStr);
      return {
        ...prev,
        journalEntries: [...filtered, newEntry],
      };
    });
  };

  const logBreathingActivity = () => {
    const todayStr = getLocalDateString();
    let breatheCount = state.breathingStreak.count;
    const lastBreathe = state.breathingStreak.lastBreatheDate;

    if (lastBreathe === todayStr) {
      if (breatheCount === 0) breatheCount = 1;
    } else if (isYesterday(lastBreathe) || lastBreathe === null) {
      breatheCount += 1;
    } else {
      breatheCount = 1;
    }

    setState((prev) => ({
      ...prev,
      breathingStreak: {
        count: breatheCount,
        lastBreatheDate: todayStr,
      },
    }));
  };

  const addMicroWin = (text) => {
    const todayStr = getLocalDateString();
    const newWin = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      text,
      date: todayStr,
    };

    setState((prev) => ({
      ...prev,
      microWins: [newWin, ...prev.microWins],
    }));
  };

  const updateChatHistory = (updater) => {
    setState((prev) => {
      const newChat = typeof updater === 'function' ? updater(prev.aiConversation) : updater;
      return {
        ...prev,
        aiConversation: newChat,
      };
    });
  };

  const clearChatHistory = () => {
    setState((prev) => ({
      ...prev,
      aiConversation: [],
    }));
  };

  const toggleDarkMode = () => {
    setState((prev) => {
      const nextMode = !prev.isDarkMode;
      const root = window.document.documentElement;
      if (nextMode) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      return {
        ...prev,
        isDarkMode: nextMode,
      };
    });
  };

  // Ensure HTML has dark class set correctly on mount
  React.useEffect(() => {
    const root = window.document.documentElement;
    if (state.isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.isDarkMode]);

  const value = useMemo(() => ({
    state,
    setOnboarding,
    setStudentInfo,
    logMood,
    saveJournalEntry,
    logBreathingActivity,
    addMicroWin,
    updateChatHistory,
    clearChatHistory,
    toggleDarkMode,
  }), [state]);

  return (
    <WellnessContext.Provider value={value}>
      {children}
    </WellnessContext.Provider>
  );
}

WellnessProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export function useWellness() {
  const context = useContext(WellnessContext);
  if (!context) {
    throw new Error('useWellness must be used within a WellnessProvider');
  }
  return context;
}
