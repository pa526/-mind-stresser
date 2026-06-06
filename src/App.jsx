import { lazy, Suspense, useState } from 'react';
import { WellnessProvider, useWellness } from './context/WellnessContext';
import { Onboarding } from './components/Onboarding';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { MoodCheck } from './components/MoodCheck';
import { AiConsentGate } from './components/AiConsentGate';

const Journal = lazy(() => import('./components/Journal').then((m) => ({ default: m.Journal })));
const Insights = lazy(() => import('./components/Insights').then((m) => ({ default: m.Insights })));
const BreathingExercise = lazy(() => import('./components/BreathingExercise').then((m) => ({ default: m.BreathingExercise })));
const AICompanion = lazy(() => import('./components/AICompanion').then((m) => ({ default: m.AICompanion })));

function TabLoading() {
  return (
    <div className="flex items-center justify-center py-24" role="status" aria-live="polite">
      <span className="text-sm text-slate-500 dark:text-slate-400">Loading…</span>
    </div>
  );
}

function AppContent() {
  const { state } = useWellness();
  const [activeTab, setActiveTab] = useState('home');
  const [isBreathingActive, setIsBreathingActive] = useState(false);

  if (!state.onboardingComplete) {
    return <Onboarding onComplete={() => setActiveTab('home')} />;
  }

  return (
    <div className="min-h-screen bg-brand-light dark:bg-brand-dark transition-colors duration-300 flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:bg-brand-indigo focus:text-white focus:rounded-lg focus:font-semibold"
      >
        Skip to main content
      </a>

      {!isBreathingActive && <Header />}

      <div className="flex-1 flex flex-col md:flex-row relative">
        {!isBreathingActive && (
          <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
        )}

        <main
          id="main-content"
          tabIndex={-1}
          className={`flex-1 min-w-0 transition-all duration-300 ${
            isBreathingActive ? 'p-0' : 'md:pl-60 pb-16 md:pb-0'
          }`}
        >
          <Suspense fallback={<TabLoading />}>
            {activeTab === 'home' && <MoodCheck />}
            {activeTab === 'journal' && <Journal />}
            {activeTab === 'insights' && <Insights />}
            {activeTab === 'breathe' && (
              <BreathingExercise onSessionToggle={setIsBreathingActive} />
            )}
            {activeTab === 'chat' && (
              <AiConsentGate>
                <AICompanion />
              </AiConsentGate>
            )}
          </Suspense>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <WellnessProvider>
      <AppContent />
    </WellnessProvider>
  );
}
