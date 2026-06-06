import React from 'react';
import PropTypes from 'prop-types';
import { Home, BookOpen, BarChart3, Wind, MessageSquare } from 'lucide-react';

/**
 * Navigation component featuring Desktop Sidebar and Mobile Bottom Bar.
 * 
 * @param {Object} props
 * @param {string} props.activeTab - Current active tab identifier.
 * @param {(tab: string) => void} props.setActiveTab - State setter for active tab.
 */
export function Navigation({ activeTab, setActiveTab }) {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'journal', label: 'Journal', icon: BookOpen },
    { id: 'insights', label: 'Insights', icon: BarChart3 },
    { id: 'breathe', label: 'Breathe', icon: Wind },
    { id: 'chat', label: 'Chat', icon: MessageSquare },
  ];

  return (
    <>
      {/* Desktop Left Sidebar (Visible on large screens) */}
      <aside className="hidden md:flex flex-col w-60 fixed left-0 top-16 bottom-0 border-r bg-brand-light dark:bg-brand-dark border-slate-200 dark:border-slate-800 p-4 transition-colors duration-300">
        <nav aria-label="Main navigation" className="flex flex-col gap-2 mt-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-heading text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-brand-indigo text-white shadow-md shadow-brand-indigo/20'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Bottom Navigation (Visible on mobile/tablet screens) */}
      <nav aria-label="Main navigation" className="md:hidden fixed bottom-0 left-0 right-0 h-16 border-t bg-brand-light/95 dark:bg-brand-dark/95 backdrop-blur-md border-slate-200 dark:border-slate-800 flex items-center justify-around z-40 transition-colors duration-300 pb-safe">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              className="relative flex flex-col items-center justify-center w-16 h-full py-1 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-all duration-200 cursor-pointer"
            >
              <Icon className={`w-5 h-5 transition-transform duration-200 ${isActive ? 'text-brand-indigo scale-110' : ''}`} />
              <span className={`text-[10px] font-heading font-semibold mt-1 transition-all ${isActive ? 'text-brand-indigo font-bold' : ''}`}>
                {item.label}
              </span>
              {isActive && (
                <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-brand-indigo shadow-md shadow-brand-indigo/50 animate-bounce" />
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}

Navigation.propTypes = {
  activeTab: PropTypes.string.isRequired,
  setActiveTab: PropTypes.func.isRequired,
};
