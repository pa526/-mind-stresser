import React, { useState } from 'react';
import { WellnessProvider, useWellness } from './context/WellnessContext';
import { Onboarding } from './components/Onboarding';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { MoodCheck } from './components/MoodCheck';
import { Journal } from './components/Journal';
import { Insights } from './components/Insights';
import { BreathingExercise } from './components/BreathingExercise';
import { AICompanion } from './components/AICompanion';

/**
 * Main application content container that uses the Wellness Context.
 */
function AppContent() {
  const { state } = useWellness();
  const [activeTab, setActiveTab] = useState('home');
  const [isBreathingActive, setIsBreathingActive] = useState(false);

  // If onboarding is not complete, show Onboarding component
  if (!state.onboardingComplete) {
    return <Onboarding onComplete={() => setActiveTab('home')} />;
  }

  return (
    <div className="min-h-screen bg-brand-light dark:bg-brand-dark transition-colors duration-300 flex flex-col">
      {/* Hide header during active breathing sessions to minimize distractions */}
      {!isBreathingActive && <Header />}

      <div className="flex-1 flex flex-col md:flex-row relative">
        {/* Navigation - Sidebar (Desktop) or Bottom Bar (Mobile) */}
        {!isBreathingActive && (
          <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
        )}

        {/* Main Content Area: offsets for sidebar and mobile bottom nav */}
        <main 
          className={`flex-1 min-w-0 transition-all duration-300 ${
            isBreathingActive 
              ? 'p-0' 
              : 'md:pl-60 pb-16 md:pb-0'
          }`}
        >
          {activeTab === 'home' && <MoodCheck />}
          {activeTab === 'journal' && <Journal />}
          {activeTab === 'insights' && <Insights />}
          {activeTab === 'breathe' && (
            <BreathingExercise onSessionToggle={setIsBreathingActive} />
          )}
          {activeTab === 'chat' && <AICompanion />}
        </main>
      </div>
    </div>
  );
}

/**
 * Root App entrypoint exporting named React shell wrapped in WellnessProvider.
 */
export default function App() {
  return (
    <WellnessProvider>
      <AppContent />
    </WellnessProvider>
  );
}
