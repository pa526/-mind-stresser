import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { Play, RotateCcw, X, Info, CheckCircle, Wind } from 'lucide-react';
import { useWellness } from '../../context/WellnessContext';
import { getBreathingGuidance } from '../../services/claudeService';
import { useAIRequest } from '../../hooks/useAIRequest';

/**
 * Guided breathing exercise component.
 * 
 * @param {Object} props
 * @param {(active: boolean) => void} props.onSessionToggle - Callback to show/hide app header & navigation.
 */
export function BreathingExercise({ onSessionToggle }) {
  const { state, logBreathingActivity } = useWellness();
  const { breathingStreak } = state;

  const [selectedTechnique, setSelectedTechnique] = useState('box');
  const [duration, setDuration] = useState(60); // default 1 minute (60 seconds)
  const [isActive, setIsActive] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  
  // Timer states
  const [sessionSecondsLeft, setSessionSecondsLeft] = useState(60);
  const [cycleCount, setCycleCount] = useState(0);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [stepSecondsLeft, setStepSecondsLeft] = useState(4);
  const [isPaused, setIsPaused] = useState(false);

  // AI Guidance Hook
  const { data: aiTip, execute: fetchTip } = useAIRequest(getBreathingGuidance);

  // Audio / Sound states (optional or silent representation)
  // Techniques definitions
  const techniques = {
    box: {
      name: 'Box Breathing',
      description: 'Used by navy seals to clear stress, restore focus, and ground thoughts.',
      steps: [
        { name: 'Inhale', duration: 4, action: 'breathe-in' },
        { name: 'Hold', duration: 4, action: 'hold' },
        { name: 'Exhale', duration: 4, action: 'breathe-out' },
        { name: 'Hold', duration: 4, action: 'hold' },
      ],
    },
    '478': {
      name: '4-7-8 Breathing',
      description: 'A natural tranquilizer for the nervous system. Great for exam anxiety and sleep issues.',
      steps: [
        { name: 'Inhale', duration: 4, action: 'breathe-in' },
        { name: 'Hold', duration: 7, action: 'hold' },
        { name: 'Exhale', duration: 8, action: 'breathe-out' },
      ],
    },
    calm: {
      name: 'Deep Calm',
      description: 'Equal inhalation and exhalation rhythm. Restores neural balance and lowers heart rate.',
      steps: [
        { name: 'Inhale', duration: 5, action: 'breathe-in' },
        { name: 'Exhale', duration: 5, action: 'breathe-out' },
      ],
    },
  };

  const activeTech = techniques[selectedTechnique];
  const steps = activeTech.steps;
  const currentStep = steps[currentStepIndex];

  // Ref timers
  const timerIntervalRef = useRef(null);

  // Fetch AI breathing tip when technique changes
  useEffect(() => {
    fetchTip({ technique: activeTech.name });
  }, [selectedTechnique]);

  // Handle Session Start
  const startSession = () => {
    setIsActive(true);
    setIsCompleted(false);
    setSessionSecondsLeft(duration);
    setCycleCount(0);
    setCurrentStepIndex(0);
    setStepSecondsLeft(steps[0].duration);
    setIsPaused(false);
    onSessionToggle(true); // Hide header/nav
  };

  // Handle Session Quit / Stop
  const quitSession = () => {
    setIsActive(false);
    setIsCompleted(false);
    setIsPaused(false);
    onSessionToggle(false); // Restore header/nav
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
  };

  // Timer loop
  useEffect(() => {
    if (!isActive || isPaused || isCompleted) {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      return;
    }

    timerIntervalRef.current = setInterval(() => {
      // 1. Session Countdown
      setSessionSecondsLeft(prev => {
        if (prev <= 1) {
          setIsCompleted(true);
          setIsActive(false);
          onSessionToggle(false);
          logBreathingActivity(); // Log activity streak on completion
          clearInterval(timerIntervalRef.current);
          return 0;
        }
        return prev - 1;
      });

      // 2. Step Countdown
      setStepSecondsLeft(prevStepSec => {
        if (prevStepSec <= 1) {
          // Move to next step
          setCurrentStepIndex(prevIndex => {
            const nextIndex = (prevIndex + 1) % steps.length;
            if (nextIndex === 0) {
              setCycleCount(prevCycle => prevCycle + 1);
            }
            // Reset step seconds for next phase
            setStepSecondsLeft(steps[nextIndex].duration);
            return nextIndex;
          });
          return 0; // Temp, will be reset by sync step
        }
        return prevStepSec - 1;
      });

    }, 1000);

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isActive, isPaused, isCompleted, steps, onSessionToggle, logBreathingActivity]);

  // Compute scale and transition based on breathing phase
  const getOrbStyle = () => {
    let scale = 0.6;
    let transitionTime = currentStep.duration;

    if (currentStep.action === 'breathe-in') {
      // Scale from 0.6 to 1.0
      const elapsed = currentStep.duration - stepSecondsLeft;
      scale = 0.6 + (0.4 * elapsed) / currentStep.duration;
      transitionTime = 1;
    } else if (currentStep.action === 'breathe-out') {
      // Scale from 1.0 to 0.6
      const elapsed = currentStep.duration - stepSecondsLeft;
      scale = 1.0 - (0.4 * elapsed) / currentStep.duration;
      transitionTime = 1;
    } else if (currentStep.action === 'hold') {
      scale = currentStepIndex === 1 ? 1.0 : 0.6; // Hold after inhale is 1.0, hold after exhale is 0.6
      transitionTime = 0.5;
    }

    return {
      transform: `scale(${scale})`,
      transition: `transform ${transitionTime}s ease-out`,
    };
  };

  // Circular timer details (R=90, Circumference=565.5)
  const strokeCircumference = 565.5;
  const strokeOffset = strokeCircumference - (strokeCircumference * (stepSecondsLeft / currentStep.duration));

  return (
    <div className="w-full max-w-4xl mx-auto px-4 md:px-6 py-6 pb-24 md:pb-12 text-slate-800 dark:text-slate-200">
      
      {!isActive && !isCompleted ? (
        /* Configuration view */
        <div className="flex flex-col gap-6 animate-fade-up">
          
          {/* Header */}
          <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
            <h1 className="text-3xl font-heading font-extrabold text-slate-800 dark:text-white mb-1">
              Guided Breathing
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Select a breathing exercise to lower cortisol, calm exams stress, and focus your mind.
            </p>
          </div>

          {/* Streak Banner */}
          <div className="p-4 bg-brand-teal/10 border border-brand-teal/20 rounded-2xl flex items-center justify-between text-brand-teal select-none">
            <span className="text-sm font-semibold flex items-center gap-2">
              <Wind className="w-5 h-5 animate-pulse" />
              Your Breathing Streak:
            </span>
            <span className="text-lg font-bold">{breathingStreak.count} consecutive check-ins</span>
          </div>

          {/* AI tip bubble */}
          {aiTip?.tip && (
            <div className="p-4 bg-brand-lavender/10 border border-brand-lavender/35 rounded-2xl flex items-start gap-3 text-sm italic select-none">
              <Info className="w-5 h-5 text-brand-lavender flex-shrink-0 mt-0.5" />
              <span>"{aiTip.tip}"</span>
            </div>
          )}

          {/* Techniques Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Object.entries(techniques).map(([key, tech]) => (
              <button
                key={key}
                onClick={() => setSelectedTechnique(key)}
                className={`p-6 rounded-3xl border text-left flex flex-col gap-3 transition-all duration-300 cursor-pointer ${
                  selectedTechnique === key
                    ? 'border-brand-indigo bg-brand-indigo/5 dark:bg-brand-indigo/10 shadow-lg shadow-brand-indigo/5'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 hover:border-brand-indigo/40'
                }`}
              >
                <h3 className={`font-heading font-extrabold text-lg ${
                  selectedTechnique === key ? 'text-brand-indigo dark:text-brand-lavender' : 'text-slate-800 dark:text-white'
                }`}>
                  {tech.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans">
                  {tech.description}
                </p>
                <div className="flex gap-1.5 mt-auto">
                  {tech.steps.map((s, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-[9px] font-semibold rounded-md border border-slate-200 dark:border-slate-700/60 uppercase">
                      {s.name} ({s.duration}s)
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>

          {/* Bottom Settings Panel */}
          <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
            
            {/* Duration Selector */}
            <div className="flex flex-col gap-2 w-full sm:w-auto">
              <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase select-none">
                Session Duration
              </label>
              <div className="flex gap-2">
                {[60, 180, 300].map((sec) => (
                  <button
                    key={sec}
                    onClick={() => setDuration(sec)}
                    className={`px-4 py-2 text-xs font-heading font-semibold rounded-xl border transition-all duration-200 cursor-pointer ${
                      duration === sec
                        ? 'bg-brand-indigo border-brand-indigo text-white'
                        : 'bg-transparent border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-brand-indigo/40'
                    }`}
                  >
                    {sec / 60} {sec === 60 ? 'Minute' : 'Minutes'}
                  </button>
                ))}
              </div>
            </div>

            {/* Play Button */}
            <button
              onClick={startSession}
              className="w-full sm:w-auto py-4 px-8 bg-brand-indigo hover:bg-brand-indigo/90 active:scale-95 text-white font-heading font-semibold rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-brand-indigo/25 transition-all duration-200 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              Start Breathing Session
            </button>

          </div>

        </div>
      ) : isActive ? (
        /* ACTIVE Breathing session (fullscreen zen mode) */
        <div className="fixed inset-0 z-50 flex flex-col justify-between items-center bg-brand-dark/95 backdrop-blur-md text-white p-6 md:p-12 transition-opacity duration-300">
          
          {/* Header row with quit option */}
          <div className="w-full max-w-4xl flex justify-between items-center select-none">
            <span className="font-heading font-extrabold text-slate-400 uppercase tracking-widest text-xs md:text-sm">
              {activeTech.name}
            </span>
            <button 
              onClick={quitSession}
              className="p-2 rounded-full border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Central Breathing Orb */}
          <div className="relative flex flex-col items-center justify-center">
            
            {/* SVG Countdown Timer Ring */}
            <svg viewBox="0 0 200 200" className="w-72 h-72 md:w-96 md:h-96 transform -rotate-90 select-none">
              <circle
                cx="100"
                cy="100"
                r="90"
                stroke="rgba(255, 255, 255, 0.05)"
                strokeWidth="4"
                fill="none"
              />
              <circle
                cx="100"
                cy="100"
                r="90"
                stroke={currentStep.action === 'hold' ? '#818CF8' : '#2DD4BF'}
                strokeWidth="4"
                fill="none"
                strokeDasharray={strokeCircumference}
                strokeDashoffset={strokeOffset}
                className="transition-all duration-1000 ease-linear"
              />
            </svg>

            {/* Glowing Orb Inside */}
            <div 
              className={`absolute w-52 h-52 md:w-68 md:h-68 rounded-full flex flex-col justify-center items-center shadow-2xl ${
                currentStep.action === 'hold'
                  ? 'bg-gradient-to-tr from-brand-indigo/60 to-brand-lavender/70 shadow-brand-indigo/30'
                  : currentStep.action === 'breathe-in'
                  ? 'bg-gradient-to-tr from-brand-teal/60 to-brand-teal/80 shadow-brand-teal/30'
                  : 'bg-gradient-to-tr from-brand-rose/60 to-brand-rose/80 shadow-brand-rose/30'
              }`}
              style={getOrbStyle()}
            >
              <span className="text-xs uppercase tracking-widest text-white/70 select-none mb-1">
                {currentStep.name}
              </span>
              <span className="text-3xl font-heading font-extrabold select-none">
                {stepSecondsLeft}s
              </span>
            </div>

          </div>

          {/* Lower controls (Pause, cycle counters, time remaining) */}
          <div className="w-full max-w-sm flex flex-col items-center gap-4 select-none">
            
            <div className="flex justify-between items-center w-full text-slate-400 text-xs font-semibold px-4">
              <span>Time Left: {Math.floor(sessionSecondsLeft / 60)}:{(sessionSecondsLeft % 60).toString().padStart(2, '0')}</span>
              <span>Cycles completed: {cycleCount}</span>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setIsPaused(prev => !prev)}
                className="py-3 px-6 bg-slate-800 hover:bg-slate-700 font-heading font-semibold rounded-xl text-xs flex items-center gap-2 border border-slate-700 transition cursor-pointer"
              >
                {isPaused ? 'Resume Session' : 'Pause Session'}
              </button>
            </div>
          </div>

        </div>
      ) : (
        /* Session Completed view */
        <div className="max-w-md mx-auto p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col items-center gap-6 text-center animate-fade-up">
          <div className="w-16 h-16 rounded-full bg-brand-teal/15 text-brand-teal flex items-center justify-center select-none">
            <CheckCircle className="w-8 h-8 animate-bounce" />
          </div>

          <div>
            <h2 className="text-2xl font-heading font-extrabold text-slate-800 dark:text-white mb-2">
              Well Done!
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-sans">
              You completed a full breathing session. Taking small pauses like this resets your nervous system and builds mental resilience.
            </p>
          </div>

          <div className="w-full bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl flex justify-around text-sm font-semibold select-none border border-slate-100 dark:border-slate-850">
            <div>
              <span className="text-slate-400 text-[10px] block uppercase">Time Spent</span>
              <span className="text-brand-indigo text-base font-extrabold">{duration / 60} {duration === 60 ? 'Min' : 'Mins'}</span>
            </div>
            <div className="border-r border-slate-200 dark:border-slate-800" />
            <div>
              <span className="text-slate-400 text-[10px] block uppercase">Cycles Done</span>
              <span className="text-brand-indigo text-base font-extrabold">{cycleCount} cycles</span>
            </div>
          </div>

          <button
            onClick={quitSession}
            className="w-full py-4 bg-brand-indigo hover:bg-brand-indigo/90 text-white font-heading font-semibold rounded-2xl shadow-lg shadow-brand-indigo/25 active:scale-95 transition cursor-pointer"
          >
            Log Activity & Exit
          </button>
        </div>
      )}

    </div>
  );
}

BreathingExercise.propTypes = {
  onSessionToggle: PropTypes.func.isRequired,
};
