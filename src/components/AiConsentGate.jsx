import React from 'react';
import PropTypes from 'prop-types';
import { useWellness } from '../context/WellnessContext';
import { PrivacyConsent } from './PrivacyConsent';

/**
 * Wraps AI-powered features and requires privacy consent before first use.
 */
export function AiConsentGate({ children, fallback = null }) {
  const { state, setAiConsent } = useWellness();
  const [showModal, setShowModal] = React.useState(false);

  if (state.aiConsentGiven) {
    return children;
  }

  const handleRequestAccess = () => setShowModal(true);

  return (
    <>
      {fallback ?? (
        <div className="p-6 text-center max-w-md mx-auto">
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
            AI features require your consent before sending data to OpenAI&apos;s servers.
          </p>
          <button
            type="button"
            onClick={handleRequestAccess}
            className="py-3 px-6 bg-brand-indigo hover:bg-brand-indigo/90 text-white font-heading font-semibold rounded-xl cursor-pointer"
          >
            Review Privacy &amp; Enable AI
          </button>
        </div>
      )}

      {showModal && (
        <PrivacyConsent
          onAccept={() => {
            setAiConsent(true);
            setShowModal(false);
          }}
          onDecline={() => setShowModal(false)}
        />
      )}
    </>
  );
}

AiConsentGate.propTypes = {
  children: PropTypes.node.isRequired,
  fallback: PropTypes.node,
};
