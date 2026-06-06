import React, { useState, useEffect, useRef } from 'react';
import { Calendar, Star, Sparkles, X, AlertCircle, Award } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';
import { useAIRequest } from '../../hooks/useAIRequest';
import { getMoodInsight } from '../../services/claudeService';
import { LIMITS } from '../../utils/security';

/**
 * Mood check-in and dashboard hub for students.
 */
export function MoodCheck() {
  const { state, logMood, addMicroWin } = useWellness();
  const { studentInfo, moodHistory } = state;
  const { targetExam, examDate } = studentInfo;

  // Selected states for log
  const [selectedMood, setSelectedMood] = useState(null);
  const [selectedTriggers, setSelectedTriggers] = useState([]);
  const [note, setNote] = useState('');
  
  // UI states
  const [showTriggers, setShowTriggers] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '' });
  const [isWinModalOpen, setIsWinModalOpen] = useState(false);
  const [winText, setWinText] = useState('');

  const toastTimerRef = useRef(null);

  // AI request for mood insights
  const { loading, execute } = useAIRequest(getMoodInsight);

  // Trigger chips list
  const moodOptions = ['Calm', 'Anxious', 'Overwhelmed', 'Sad', 'Focused'];

  const triggersList = [
    'Study Load',
    'Sleep Deprivation',
    'Parental Pressure',
    'Peer Comparison',
    'Fear of Failure',
    'Loneliness',
    'Burnout',
    'Physical Tiredness',
  ];

  // Calculate days to exam
  const getDaysLeft = () => {
    if (!examDate) return null;
    const exam = new Date(examDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    exam.setHours(0, 0, 0, 0);
    const diffTime = exam - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const daysLeft = getDaysLeft();
  const showExamBanner = daysLeft !== null && daysLeft >= 0 && daysLeft <= 30;
  const isHighPressure = daysLeft !== null && daysLeft >= 0 && daysLeft <= 14;

  // Handle mood click
  const handleMoodSelect = (mood) => {
    setSelectedMood(mood);
    setShowTriggers(true);
  };

  // Toggle trigger chip
  const toggleTrigger = (trigger) => {
    setSelectedTriggers(prev =>
      prev.includes(trigger)
        ? prev.filter(t => t !== trigger)
        : [...prev, trigger]
    );
  };

  // Toast helper
  const showToast = (message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ visible: true, message });
    toastTimerRef.current = setTimeout(() => {
      setToast({ visible: false, message: '' });
    }, 6000);
  };

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Handle Log Mood Submit
  const handleSubmitLog = async () => {
    if (!selectedMood) return;

    // Save locally
    logMood(selectedMood, selectedTriggers, note, isHighPressure);

    // Context for AI
    const examContext = targetExam ? `${daysLeft} days left to ${targetExam}` : 'upcoming exams';

    if (state.aiConsentGiven) {
      const response = await execute({
        mood: selectedMood,
        triggers: selectedTriggers,
        note,
        examContext,
        highPressure: isHighPressure,
      });

      if (response.success && response.data?.insight) {
        showToast(response.data.insight);
      } else if (response.error) {
        showToast(`Logged successfully. (Insight Error: ${response.error.userMessage})`);
      }
    } else {
      showToast('Mood logged! Enable AI in the Chat tab to receive personalized insights.');
    }

    setSelectedMood(null);
    setSelectedTriggers([]);
    setNote('');
    setShowTriggers(false);
  };

  // Micro-win submission
  const handleSaveWin = (e) => {
    e.preventDefault();
    if (!winText.trim()) return;
    addMicroWin(winText.trim());
    setWinText('');
    setIsWinModalOpen(false);
    showToast('🏆 Small win logged! Keep celebrating the tiny steps.');
  };

  // Get current check-in details for UI if logged today
  const getTodayLog = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    return moodHistory.find(h => h.date === todayStr);
  };
  const todayLog = getTodayLog();

  return (
    <div className="relative w-full max-w-4xl mx-auto px-4 md:px-6 py-6 pb-24 md:pb-12 text-slate-800 dark:text-slate-200">
      
      {/* 1. Exam Countdown Banners */}
      {showExamBanner && (
        <div className="mb-6 flex flex-col gap-3">
          {/* Main Countdown Banner */}
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 select-none animate-fade-up">
            <Calendar className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm font-semibold">
              {daysLeft === 0 
                ? `Today is your ${targetExam} exam! You've got this, take a deep breath.` 
                : `${daysLeft} days to ${targetExam} — you're doing great, one day at a time`}
            </span>
          </div>

          {/* High Pressure Detector */}
          {isHighPressure && (
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 select-none animate-pulse">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm font-bold">
                High-pressure zone detected — extra care mode active. Focus on rest and breathing.
              </span>
            </div>
          )}
        </div>
      )}

      {/* Main Grid: Left is Mood Check, Right is Daily Info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Interactive Mood Wheel Widget */}
        <div className="lg:col-span-7 flex flex-col items-center bg-white dark:bg-slate-900/60 backdrop-blur border border-slate-100 dark:border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-100 dark:shadow-none">
          
          <h2 className="text-xl md:text-2xl font-heading font-extrabold text-slate-800 dark:text-white mb-2 text-center">
            How are you feeling today?
          </h2>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mb-6 text-center">
            Select the sector matching your current primary state.
          </p>

          {/* Circular Mood Wheel */}
          <div className="relative flex items-center justify-center mb-6">
            <svg 
              viewBox="0 0 200 200" 
              className="w-64 h-64 md:w-80 md:h-80 select-none drop-shadow-lg"
            >
              {/* Radial Slices:
                  Center: (100,100), R: 90. 5 zones of 72 degrees each.
                  Slices angles:
                  1. Calm (Teal): -90 to -18. Path: M 100 100 L 100 10 A 90 90 0 0 1 185.6 72.2 Z
                  2. Anxious (Amber): -18 to 54. Path: M 100 100 L 185.6 72.2 A 90 90 0 0 1 152.9 172.8 Z
                  3. Overwhelmed (Rose): 54 to 126. Path: M 100 100 L 152.9 172.8 A 90 90 0 0 1 47.1 172.8 Z
                  4. Sad (Blue): 126 to 198. Path: M 100 100 L 47.1 172.8 A 90 90 0 0 1 14.4 72.2 Z
                  5. Focused (Indigo): 198 to 270. Path: M 100 100 L 14.4 72.2 A 90 90 0 0 1 100 10 Z
              */}
              
              {/* 1. Calm (teal) */}
              <path
                d="M 100 100 L 100 10 A 90 90 0 0 1 185.6 72.2 Z"
                fill="#2DD4BF"
                fillOpacity={selectedMood === 'Calm' ? 1.0 : selectedMood ? 0.4 : 0.85}
                role="button"
                tabIndex={0}
                aria-label="Select Calm mood"
                aria-pressed={selectedMood === 'Calm'}
                className="transition-all duration-300 transform origin-[100px_100px] hover:scale-[1.03] hover:fill-opacity-100 cursor-pointer stroke-[1.5] stroke-white dark:stroke-slate-900"
                onClick={() => handleMoodSelect('Calm')}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleMoodSelect('Calm'); } }}
              />
              
              {/* 2. Anxious (amber) - Pulses in High Pressure */}
              <path
                d="M 100 100 L 185.6 72.2 A 90 90 0 0 1 152.9 172.8 Z"
                fill="#F59E0B"
                fillOpacity={selectedMood === 'Anxious' ? 1.0 : selectedMood ? 0.4 : 0.85}
                role="button"
                tabIndex={0}
                aria-label="Select Anxious mood"
                aria-pressed={selectedMood === 'Anxious'}
                className={`transition-all duration-300 transform origin-[100px_100px] hover:scale-[1.03] hover:fill-opacity-100 cursor-pointer stroke-[1.5] stroke-white dark:stroke-slate-900 ${
                  isHighPressure ? 'animate-[pulse_1.5s_infinite] shadow-inner' : ''
                }`}
                onClick={() => handleMoodSelect('Anxious')}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleMoodSelect('Anxious'); } }}
              />
              
              {/* 3. Overwhelmed (rose) - Pulses in High Pressure */}
              <path
                d="M 100 100 L 152.9 172.8 A 90 90 0 0 1 47.1 172.8 Z"
                fill="#FB7185"
                fillOpacity={selectedMood === 'Overwhelmed' ? 1.0 : selectedMood ? 0.4 : 0.85}
                role="button"
                tabIndex={0}
                aria-label="Select Overwhelmed mood"
                aria-pressed={selectedMood === 'Overwhelmed'}
                className={`transition-all duration-300 transform origin-[100px_100px] hover:scale-[1.03] hover:fill-opacity-100 cursor-pointer stroke-[1.5] stroke-white dark:stroke-slate-900 ${
                  isHighPressure ? 'animate-[pulse_1.5s_infinite]' : ''
                }`}
                onClick={() => handleMoodSelect('Overwhelmed')}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleMoodSelect('Overwhelmed'); } }}
              />
              
              {/* 4. Sad (blue) */}
              <path
                d="M 100 100 L 47.1 172.8 A 90 90 0 0 1 14.4 72.2 Z"
                fill="#3B82F6"
                fillOpacity={selectedMood === 'Sad' ? 1.0 : selectedMood ? 0.4 : 0.85}
                role="button"
                tabIndex={0}
                aria-label="Select Sad mood"
                aria-pressed={selectedMood === 'Sad'}
                className="transition-all duration-300 transform origin-[100px_100px] hover:scale-[1.03] hover:fill-opacity-100 cursor-pointer stroke-[1.5] stroke-white dark:stroke-slate-900"
                onClick={() => handleMoodSelect('Sad')}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleMoodSelect('Sad'); } }}
              />
              
              {/* 5. Focused (indigo) */}
              <path
                d="M 100 100 L 14.4 72.2 A 90 90 0 0 1 100 10 Z"
                fill="#4F46E5"
                fillOpacity={selectedMood === 'Focused' ? 1.0 : selectedMood ? 0.4 : 0.85}
                role="button"
                tabIndex={0}
                aria-label="Select Focused mood"
                aria-pressed={selectedMood === 'Focused'}
                className="transition-all duration-300 transform origin-[100px_100px] hover:scale-[1.03] hover:fill-opacity-100 cursor-pointer stroke-[1.5] stroke-white dark:stroke-slate-900"
                onClick={() => handleMoodSelect('Focused')}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleMoodSelect('Focused'); } }}
              />

              {/* Central Circle */}
              <circle 
                cx="100" 
                cy="100" 
                r="30" 
                className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800"
              />
              <text 
                x="100" 
                y="104" 
                textAnchor="middle" 
                className="font-heading font-bold text-[10px] fill-slate-700 dark:fill-slate-300 uppercase tracking-wider"
              >
                {selectedMood || 'Mood'}
              </text>
            </svg>

            {/* Helper Labels around the wheel on Desktop */}
            <div className="absolute top-[2%] left-1/2 -translate-x-1/2 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest bg-brand-teal/10 px-2 py-0.5 rounded-full">Calm</div>
            <div className="absolute top-[28%] right-[-14%] text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest bg-amber-500/10 px-2 py-0.5 rounded-full">Anxious</div>
            <div className="absolute bottom-[28%] right-[-14%] text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest bg-brand-rose/10 px-2 py-0.5 rounded-full">Overwhelmed</div>
            <div className="absolute bottom-[2%] left-1/2 -translate-x-1/2 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest bg-blue-500/10 px-2 py-0.5 rounded-full">Sad</div>
            <div className="absolute top-[35%] left-[-12%] text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest bg-brand-indigo/10 px-2 py-0.5 rounded-full">Focused</div>
          </div>

          {/* Keyboard-accessible mood selector */}
          <div
            role="radiogroup"
            aria-label="Select your mood"
            className="flex flex-wrap justify-center gap-2 mt-2 w-full"
          >
            {moodOptions.map((mood) => (
              <button
                key={mood}
                type="button"
                role="radio"
                aria-checked={selectedMood === mood}
                onClick={() => handleMoodSelect(mood)}
                className={`text-xs px-3 py-1.5 rounded-full border font-semibold transition-colors cursor-pointer ${
                  selectedMood === mood
                    ? 'bg-brand-indigo border-brand-indigo text-white'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-brand-indigo'
                }`}
              >
                {mood}
              </button>
            ))}
          </div>
          
        </div>

        {/* Right Column: Trigger Details, Note Inputs and submission */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          
          <div className="flex flex-col gap-6">
            
            {/* Show trigger chips and note input only after selecting a mood */}
            {showTriggers ? (
              <div className="bg-white dark:bg-slate-900/60 backdrop-blur border border-slate-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-xl shadow-slate-100 dark:shadow-none animate-fade-up">
                
                <h3 className="text-lg font-heading font-extrabold text-slate-800 dark:text-white mb-2">
                  What is contributing to this?
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                  Select all relevant stress triggers.
                </p>

                {/* Trigger Chips Grid */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {triggersList.map(trigger => {
                    const isSelected = selectedTriggers.includes(trigger);
                    return (
                      <button
                        key={trigger}
                        onClick={() => toggleTrigger(trigger)}
                        className={`text-xs px-3.5 py-1.8 rounded-full border transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? 'bg-brand-indigo border-brand-indigo text-white shadow-sm'
                            : 'bg-transparent border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-brand-indigo/60 hover:text-brand-indigo'
                        }`}
                      >
                        {trigger}
                      </button>
                    );
                  })}
                </div>

                {/* Note Field */}
                <div className="flex flex-col gap-2">
                  <label htmlFor="quick-note" className="text-xs font-heading font-semibold text-slate-500 dark:text-slate-400">
                    Anything on your mind right now? (optional)
                  </label>
                  <input
                    id="quick-note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    maxLength={LIMITS.MOOD_NOTE}
                    placeholder="e.g. Mock test stress, sleep cycle issues..."
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-brand-indigo focus:ring-1 focus:ring-brand-indigo text-sm outline-none text-slate-800 dark:text-white transition-all"
                  />
                </div>

                {/* Log Button */}
                <button
                  onClick={handleSubmitLog}
                  disabled={loading}
                  className="w-full mt-6 py-3 px-6 bg-brand-indigo hover:bg-brand-indigo/90 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white font-heading font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-brand-indigo/20 active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Sparkles className="w-4 h-4 animate-spin" />
                      Logging & analyzing...
                    </>
                  ) : (
                    <>
                      Log My Mood
                    </>
                  )}
                </button>

              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl h-60 text-center">
                <Sparkles className="w-8 h-8 text-brand-indigo/40 mb-3 animate-pulse" />
                <h3 className="font-heading font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Ready for check-in
                </h3>
                <p className="text-xs text-slate-400 max-w-[200px]">
                  Select a mood on the wheel to customize triggers and log your day.
                </p>
              </div>
            )}

            {/* Display logged status if logged today */}
            {todayLog && !selectedMood && (
              <div className="p-5 rounded-2xl bg-brand-teal/5 border border-brand-teal/20 text-brand-teal text-center flex flex-col items-center gap-1 select-none animate-fade-up">
                <Award className="w-5 h-5" />
                <span className="text-sm font-semibold">Mood logged for today</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Log: {todayLog.mood} ({todayLog.triggers.join(', ') || 'no triggers'}). Feel free to log again if your state changes.
                </span>
              </div>
            )}

          </div>
          
        </div>

      </div>

      {/* Floating Gold Star Micro-Win Button in Bottom Corner */}
      <div className="fixed bottom-20 right-6 md:bottom-6 md:right-8 z-30">
        <button
          type="button"
          onClick={() => setIsWinModalOpen(true)}
          aria-label="Log a micro-win"
          className="group w-14 h-14 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 shadow-xl shadow-amber-400/30 flex items-center justify-center hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer"
        >
          <Star className="w-6 h-6 text-white fill-white group-hover:rotate-12 transition-transform" />
        </button>
      </div>

      {/* Micro-Win Logger Modal */}
      {isWinModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4" role="presentation">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="micro-win-title"
            className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl animate-fade-up"
          >
            
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500 fill-amber-500" aria-hidden="true" />
                <h3 id="micro-win-title" className="font-heading font-extrabold text-xl text-slate-800 dark:text-white">
                  Log a Micro-Win
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsWinModalOpen(false)}
                aria-label="Close micro-win dialog"
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Academic stress feeds negativity bias. Log one small thing you did well today (e.g. "Slept on time", "Finished a physics chapter", "Drank enough water") to celebrate your tiny victories.
            </p>

            <form onSubmit={handleSaveWin} className="flex flex-col gap-4">
              <input
                type="text"
                required
                value={winText}
                onChange={(e) => setWinText(e.target.value)}
                placeholder="Today I managed to..."
                maxLength={80}
                className="w-full py-3 px-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 text-sm outline-none text-slate-800 dark:text-white"
              />
              
              <button
                type="submit"
                className="py-3 px-6 bg-amber-500 hover:bg-amber-600 text-white font-heading font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-amber-400/20 active:scale-95 transition-all duration-200 cursor-pointer"
              >
                Add to Wins Wall
              </button>
            </form>
          </div>
        </div>
      )}

      {/* AI encouraging Insight Toast Notification */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={`fixed bottom-20 md:bottom-8 left-1/2 -translate-x-1/2 w-full max-w-md px-4 z-50 transition-all duration-500 ${
          toast.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'
        }`}
      >
        <div className="bg-slate-950/90 dark:bg-slate-900 border border-brand-indigo/30 text-white p-4 rounded-2xl shadow-2xl shadow-brand-indigo/10 flex gap-3 items-start backdrop-blur-md">
          <Sparkles className="w-5 h-5 text-brand-lavender flex-shrink-0 mt-0.5 animate-bounce" />
          <div className="flex-1 flex flex-col">
            <span className="text-xs font-bold text-brand-lavender uppercase tracking-wider mb-0.5">MindMate Insight</span>
            <p className="text-xs md:text-sm text-slate-200 leading-relaxed font-sans font-medium">
              {toast.message}
            </p>
          </div>
          <button 
            onClick={() => setToast({ visible: false, message: '' })}
            className="p-0.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  );
}
