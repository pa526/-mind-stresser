import React from 'react';
import PropTypes from 'prop-types';
import { Shield, X } from 'lucide-react';

/**
 * Modal shown before first AI feature use to explain data handling.
 */
export function PrivacyConsent({ onAccept, onDecline }) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="privacy-consent-title"
        aria-describedby="privacy-consent-desc"
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl animate-fade-up"
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-brand-indigo" aria-hidden="true" />
            <h2 id="privacy-consent-title" className="font-heading font-extrabold text-lg text-slate-800 dark:text-white">
              AI Privacy Notice
            </h2>
          </div>
          <button
            type="button"
            onClick={onDecline}
            aria-label="Decline and close"
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p id="privacy-consent-desc" className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
          When you use MindMate&apos;s AI features (chat, journal insights, mood tips), your messages and wellness
          data are sent to OpenAI&apos;s servers to generate responses. Your data is stored locally on this device
          and is not uploaded to a MindMate server.
        </p>

        <ul className="text-xs text-slate-500 dark:text-slate-400 space-y-1.5 mb-6 list-disc pl-4">
          <li>Do not share passwords or highly sensitive personal details.</li>
          <li>MindMate is not a therapist or emergency service.</li>
          <li>You can clear chat history anytime from the Chat tab.</li>
        </ul>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onAccept}
            className="flex-1 py-3 px-4 bg-brand-indigo hover:bg-brand-indigo/90 text-white font-heading font-semibold rounded-xl transition-colors cursor-pointer"
          >
            I Understand, Enable AI
          </button>
          <button
            type="button"
            onClick={onDecline}
            className="flex-1 py-3 px-4 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-heading font-semibold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Not Now
          </button>
        </div>
      </div>
    </div>
  );
}

PrivacyConsent.propTypes = {
  onAccept: PropTypes.func.isRequired,
  onDecline: PropTypes.func.isRequired,
};
