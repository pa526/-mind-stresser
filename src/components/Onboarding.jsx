import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { ArrowRight, BookOpen, ShieldAlert, Sparkles } from 'lucide-react';
import { useWellness } from '../context/WellnessContext';

/**
 * Onboarding screen for first-time visitors.
 * 
 * @param {Object} props
 * @param {() => void} props.onComplete - Callback when onboarding is complete.
 */
export function Onboarding({ onComplete }) {
  const { setOnboarding } = useWellness();
  const [name, setName] = useState('');
  const [targetExam, setTargetExam] = useState('JEE');
  const [examDate, setExamDate] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [isFading, setIsFading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    setIsFading(true);
    setTimeout(() => {
      setOnboarding(true, {
        name: name.trim(),
        targetExam,
        examDate: examDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // default 30 days away if empty
      });
      onComplete();
    }, 600); // match transition duration
  };

  return (
    <div className={`fixed inset-0 z-50 flex flex-col justify-center items-center bg-brand-dark text-slate-100 px-6 overflow-y-auto transition-opacity duration-500 ${isFading ? 'opacity-0' : 'opacity-100'}`}>
      {/* Pulse gradient orb */}
      <div className="gradient-orb" />

      {/* Main Container */}
      <div className="relative z-10 max-w-4xl w-full text-center py-12 flex flex-col items-center">
        
        {/* App Title */}
        <h1 className="text-5xl md:text-6xl font-heading font-extrabold tracking-tight text-white mb-3 glow-lavender select-none">
          MindMate
        </h1>
        <p className="text-lg md:text-xl font-sans italic text-brand-lavender/90 mb-12 select-none">
          Your calm companion through every exam season.
        </p>

        {!showForm ? (
          /* Presentation Step */
          <div className="w-full flex flex-col items-center">
            {/* Feature Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mb-12">
              
              {/* Card 1 */}
              <div 
                className="bg-brand-dark/40 backdrop-blur-md border border-brand-lavender/20 rounded-2xl p-6 text-left flex flex-col hover:border-brand-lavender/40 transition-all duration-300 animate-fade-up"
                style={{ animationDelay: '0ms' }}
              >
                <div className="w-12 h-12 rounded-xl bg-brand-indigo/20 flex items-center justify-center text-brand-lavender mb-4">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-heading font-semibold text-white mb-2">Track Your Mood Daily</h3>
                <p className="text-sm text-slate-300 leading-relaxed font-sans">
                  Visualize your emotional trends and log stress levels as you study.
                </p>
              </div>

              {/* Card 2 */}
              <div 
                className="bg-brand-dark/40 backdrop-blur-md border border-brand-lavender/20 rounded-2xl p-6 text-left flex flex-col hover:border-brand-lavender/40 transition-all duration-300 animate-fade-up"
                style={{ animationDelay: '150ms' }}
              >
                <div className="w-12 h-12 rounded-xl bg-brand-rose/20 flex items-center justify-center text-brand-rose mb-4">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-heading font-semibold text-white mb-2">Identify Stress Triggers</h3>
                <p className="text-sm text-slate-300 leading-relaxed font-sans">
                  Pinpoint study load, peer pressure, and burnout patterns at a glance.
                </p>
              </div>

              {/* Card 3 */}
              <div 
                className="bg-brand-dark/40 backdrop-blur-md border border-brand-lavender/20 rounded-2xl p-6 text-left flex flex-col hover:border-brand-lavender/40 transition-all duration-300 animate-fade-up"
                style={{ animationDelay: '300ms' }}
              >
                <div className="w-12 h-12 rounded-xl bg-brand-teal/20 flex items-center justify-center text-brand-teal mb-4">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-heading font-semibold text-white mb-2">Talk to Your AI Companion</h3>
                <p className="text-sm text-slate-300 leading-relaxed font-sans">
                  Get gentle support, micro-tips, and custom advice from an empathetic senior.
                </p>
              </div>

            </div>

            {/* Next Button */}
            <button
              onClick={() => setShowForm(true)}
              className="group py-4 px-8 bg-brand-indigo hover:bg-brand-indigo/90 active:scale-95 text-white font-heading font-semibold rounded-xl flex items-center gap-2 shadow-lg shadow-brand-indigo/35 transition-all duration-300 cursor-pointer"
            >
              Get Started
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        ) : (
          /* Form Step */
          <form 
            onSubmit={handleSubmit}
            className="w-full max-w-md bg-brand-dark/60 backdrop-blur-lg border border-brand-lavender/20 rounded-3xl p-8 text-left shadow-2xl animate-fade-up flex flex-col gap-6"
          >
            <h2 className="text-2xl font-heading font-bold text-white text-center mb-2">Tell Us About Yourself</h2>
            <p className="text-sm text-slate-300 text-center mb-4">We personalize your coping strategies and exam timelines.</p>

            <div className="flex flex-col gap-2">
              <label htmlFor="student-name" className="text-sm font-heading font-semibold text-slate-300">
                What should we call you? *
              </label>
              <input
                id="student-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Priyesh"
                className="py-3 px-4 rounded-xl bg-brand-dark/80 border border-brand-lavender/30 focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/20 text-white outline-none transition-all duration-200"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="target-exam" className="text-sm font-heading font-semibold text-slate-300">
                Which competitive exam are you preparing for?
              </label>
              <select
                id="target-exam"
                value={targetExam}
                onChange={(e) => setTargetExam(e.target.value)}
                className="py-3 px-4 rounded-xl bg-brand-dark/80 border border-brand-lavender/30 focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/20 text-white outline-none transition-all duration-200 cursor-pointer"
              >
                <option value="JEE">JEE (Mains / Advanced)</option>
                <option value="NEET">NEET</option>
                <option value="CUET">CUET</option>
                <option value="CAT">CAT</option>
                <option value="GATE">GATE</option>
                <option value="UPSC">UPSC (Civil Services)</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="exam-date" className="text-sm font-heading font-semibold text-slate-300">
                When is your exam date? (Approximate is fine)
              </label>
              <input
                id="exam-date"
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="py-3 px-4 rounded-xl bg-brand-dark/80 border border-brand-lavender/30 focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/20 text-white outline-none transition-all duration-200 cursor-pointer"
              />
            </div>

            <button
              type="submit"
              className="w-full mt-4 py-4 px-6 bg-brand-indigo hover:bg-brand-indigo/90 active:scale-95 text-white font-heading font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-brand-indigo/35 transition-all duration-300 cursor-pointer"
            >
              Enter MindMate
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

Onboarding.propTypes = {
  onComplete: PropTypes.func.isRequired,
};
