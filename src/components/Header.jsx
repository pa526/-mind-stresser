import React from 'react';
import { Flame, Moon, Sun, Brain } from 'lucide-react';
import { useWellness } from '../context/WellnessContext';

/**
 * Header component showing logo, greeting, streak, and theme toggle.
 */
export function Header() {
  const { state, toggleDarkMode } = useWellness();
  const { studentInfo, streakData, isDarkMode } = state;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const studentName = studentInfo.name || 'Student';

  return (
    <header className="sticky top-0 z-40 w-full h-16 border-b bg-brand-light/85 dark:bg-brand-dark/85 backdrop-blur-md border-slate-200 dark:border-slate-800 transition-colors duration-300">
      <div className="flex items-center justify-between h-full px-6 max-w-7xl mx-auto">
        
        {/* Logo */}
        <div className="flex items-center gap-2 select-none">
          <div className="p-1.5 rounded-lg bg-brand-indigo/10 text-brand-indigo">
            <Brain className="w-6 h-6" />
          </div>
          <span className="font-heading font-extrabold text-xl bg-gradient-to-r from-brand-indigo to-brand-lavender bg-clip-text text-transparent">
            MindMate
          </span>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-4">
          
          {/* Greeting */}
          <span className="hidden sm:inline text-sm font-medium text-slate-600 dark:text-slate-300">
            {getGreeting()}, <span className="font-bold text-slate-800 dark:text-white">{studentName}</span>
          </span>

          {/* Streak counter */}
          <div 
            className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 select-none animate-pulse"
            title="Your Daily Check-in Streak"
          >
            <Flame className="w-4 h-4 fill-current" />
            <span className="text-sm font-bold">{streakData.count}</span>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-white transition-all duration-200 cursor-pointer"
            aria-label="Toggle dark/light mode"
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          
        </div>
        
      </div>
    </header>
  );
}
