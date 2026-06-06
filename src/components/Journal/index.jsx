import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Brain, Check, RefreshCw, PenTool } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';
import { useAIRequest } from '../../hooks/useAIRequest';
import { getJournalResponse, getTriggerAnalysis } from '../../services/claudeService';

/**
 * Ruled-paper style reflective journal space with AI support.
 */
export function Journal() {
  const { state, saveJournalEntry } = useWellness();
  const { journalEntries, isDarkMode } = state;

  const todayStr = new Date().toISOString().split('T')[0];
  const todayEntry = journalEntries.find(e => e.date === todayStr);
  const initialText = todayEntry ? todayEntry.text : '';

  const [text, setText] = useState(initialText);
  const [showSavedIndicator, setShowSavedIndicator] = useState(false);
  const editorRef = useRef(null);

  // Sync editor content only on mount
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerText = initialText;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced auto-save to localStorage
  useEffect(() => {
    // If the text actually changed, run auto-save after 1.5s
    if (text === initialText) return;

    const timer = setTimeout(() => {
      saveJournalEntry(text);
      setShowSavedIndicator(true);
      
      const indicatorTimer = setTimeout(() => {
        setShowSavedIndicator(false);
      }, 2000);

      return () => clearTimeout(indicatorTimer);
    }, 1500);

    return () => clearTimeout(timer);
  }, [text, initialText, saveJournalEntry]);

  // AI Hooks
  const reflectionRequest = useAIRequest(getJournalResponse);
  const patternsRequest = useAIRequest(getTriggerAnalysis);

  const handleInput = (e) => {
    setText(e.currentTarget.innerText);
  };

  // Get AI Reflection
  const handleGetReflection = async () => {
    if (!text.trim()) return;
    await reflectionRequest.execute({ journalText: text });
  };

  // Get Pattern Analysis
  const handleGetPatterns = async () => {
    // Take last 7 entries
    const sortedEntries = [...journalEntries]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 7);

    await patternsRequest.execute({ journalEntries: sortedEntries });
  };

  // Format today's date for header in a handwriting-friendly way
  const formatTodayDate = () => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date().toLocaleDateString('en-US', options);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 md:px-6 py-6 pb-24 md:pb-12 text-slate-800 dark:text-slate-200">
      
      <div className="flex flex-col gap-6">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h1 className="text-3xl font-heading font-extrabold text-slate-800 dark:text-white mb-1">
              Reflective Diary
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Clear your mind, release exam pressure, and discover insights.
            </p>
          </div>
          <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500">
            <PenTool className="w-5 h-5 animate-pulse" />
          </div>
        </div>

        {/* Journal Editor Box */}
        <div className="relative border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-lg shadow-slate-100/50 dark:shadow-none bg-white dark:bg-slate-900/40">
          
          {/* Saved Indicator */}
          <div className="absolute top-4 right-6 z-10 flex items-center gap-1.5 text-xs text-brand-teal font-semibold transition-all duration-300">
            {showSavedIndicator && (
              <span className="flex items-center gap-1 bg-brand-teal/10 border border-brand-teal/20 px-2 py-1 rounded-lg animate-fade-up">
                <Check className="w-3.5 h-3.5" />
                Saved
              </span>
            )}
          </div>

          {/* Date Label */}
          <div className="px-6 md:px-8 pt-6 pb-2">
            <h3 className="font-heading font-semibold text-lg md:text-xl text-brand-indigo/80 dark:text-brand-lavender/90 italic tracking-wide select-none">
              {formatTodayDate()}
            </h3>
          </div>

          {/* Ruled paper writing container */}
          <div 
            className={`min-h-[250px] md:min-h-[350px] px-6 md:px-8 py-4 outline-none font-sans leading-relaxed text-sm md:text-base text-slate-800 dark:text-slate-200 overflow-y-auto ${
              isDarkMode ? 'journal-grid-dark' : 'journal-grid-light'
            }`}
          >
            {/* contenteditable element */}
            <div
              ref={editorRef}
              contentEditable
              onInput={handleInput}
              className="w-full h-full min-h-[220px] md:min-h-[320px] outline-none relative"
              data-placeholder="What's weighing on you today? Write freely — this is only yours."
            />
            {/* Pseudo-placeholder */}
            {!text && (
              <div className="absolute top-[16px] left-[24px] md:left-[32px] pointer-events-none italic text-slate-400 dark:text-slate-500 font-sans select-none text-sm md:text-base">
                What's weighing on you today? Write freely — this is only yours.
              </div>
            )}
          </div>

        </div>

        {/* Buttons Panel */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={handleGetReflection}
            disabled={!text.trim() || reflectionRequest.loading}
            className="flex-1 py-3.5 px-6 rounded-2xl bg-brand-indigo hover:bg-brand-indigo/90 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 font-heading font-semibold text-white flex items-center justify-center gap-2 transition-all duration-200 shadow-md shadow-brand-indigo/10 active:scale-95 cursor-pointer"
          >
            {reflectionRequest.loading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4 text-brand-lavender" />
            )}
            Get AI Reflection
          </button>
          
          <button
            onClick={handleGetPatterns}
            disabled={journalEntries.length === 0 || patternsRequest.loading}
            className="flex-1 py-3.5 px-6 rounded-2xl border border-brand-lavender hover:bg-brand-lavender/5 disabled:bg-transparent disabled:border-slate-200 dark:disabled:border-slate-800 disabled:text-slate-400 font-heading font-semibold text-brand-indigo dark:text-brand-lavender flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 cursor-pointer"
          >
            {patternsRequest.loading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Brain className="w-4 h-4" />
            )}
            Identify My Patterns
          </button>
        </div>

        {/* AI Response Card 1: Reflection */}
        {reflectionRequest.data && (
          <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl border-l-4 border-l-brand-indigo animate-fade-up">
            <h4 className="font-heading font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2 select-none">
              <Sparkles className="w-4 h-4 text-brand-indigo" />
              MindMate Reflection
            </h4>
            
            <div className="flex flex-col gap-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              <div>
                <span className="font-bold text-slate-900 dark:text-white block mb-1">Acknowledgement</span>
                <p className="font-sans italic">{reflectionRequest.data.acknowledgement}</p>
              </div>
              <hr className="border-slate-100 dark:border-slate-800" />
              <div>
                <span className="font-bold text-slate-900 dark:text-white block mb-1">Observed Emotion</span>
                <p className="font-sans font-medium">{reflectionRequest.data.reflection}</p>
              </div>
              <hr className="border-slate-100 dark:border-slate-800" />
              <div>
                <span className="font-bold text-slate-900 dark:text-white block mb-1">Suggestion</span>
                <p className="font-sans">{reflectionRequest.data.suggestion}</p>
              </div>
            </div>
          </div>
        )}

        {/* AI Request Failure Fallback for Reflection */}
        {reflectionRequest.error && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-600 dark:text-rose-400 flex items-center justify-between text-sm select-none animate-fade-up">
            <span>{reflectionRequest.error.userMessage}</span>
            <button 
              onClick={handleGetReflection} 
              className="px-3 py-1 bg-rose-500 text-white rounded-lg text-xs font-semibold hover:bg-rose-600 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* AI Response Card 2: Patterns */}
        {patternsRequest.data && (
          <div className="bg-brand-lavender/10 border border-brand-lavender/30 rounded-3xl p-6 shadow-xl animate-fade-up">
            <h4 className="font-heading font-bold text-brand-indigo dark:text-brand-lavender mb-4 flex items-center gap-2 select-none">
              <Brain className="w-5 h-5 text-brand-lavender" />
              Emotional Patterns (Last 7 Logs)
            </h4>

            <div className="flex flex-col gap-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              <div>
                <span className="font-bold text-slate-900 dark:text-white block mb-1 select-none">Dominant Emotion</span>
                <span className="px-3 py-1 bg-brand-indigo/15 text-brand-indigo dark:text-brand-lavender font-bold rounded-lg text-xs">
                  {patternsRequest.data.dominantEmotion}
                </span>
              </div>
              <hr className="border-brand-lavender/20" />
              <div>
                <span className="font-bold text-slate-900 dark:text-white block mb-1 select-none">Recurring Stress Triggers</span>
                <div className="flex flex-wrap gap-2">
                  {patternsRequest.data.recurringTriggers?.map((trigger, idx) => (
                    <span key={idx} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-750 text-slate-600 dark:text-slate-300 text-xs rounded-full">
                      {trigger}
                    </span>
                  )) || <span className="text-slate-400 italic">None detected</span>}
                </div>
              </div>
              <hr className="border-brand-lavender/20" />
              <div>
                <span className="font-bold text-slate-900 dark:text-white block mb-1 select-none">Pattern Insight</span>
                <p className="font-sans font-medium text-brand-indigo dark:text-brand-lavender-light italic">
                  "{patternsRequest.data.patternInsight}"
                </p>
              </div>
            </div>
          </div>
        )}

        {/* AI Request Failure Fallback for Patterns */}
        {patternsRequest.error && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-600 dark:text-rose-400 flex items-center justify-between text-sm select-none animate-fade-up">
            <span>{patternsRequest.error.userMessage}</span>
            <button 
              onClick={handleGetPatterns} 
              className="px-3 py-1 bg-rose-500 text-white rounded-lg text-xs font-semibold hover:bg-rose-600 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

      </div>

    </div>
  );
}
