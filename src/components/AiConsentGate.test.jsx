import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WellnessProvider } from '../context/WellnessContext';
import { AiConsentGate } from './AiConsentGate';

describe('AiConsentGate', () => {
  it('shows consent prompt before rendering children', () => {
    render(
      <WellnessProvider>
        <AiConsentGate>
          <p>AI Content</p>
        </AiConsentGate>
      </WellnessProvider>
    );

    expect(screen.getByText(/require your consent/i)).toBeInTheDocument();
    expect(screen.queryByText('AI Content')).not.toBeInTheDocument();
  });

  it('renders children after accepting consent', async () => {
    const user = userEvent.setup();
    const storage = {};

    vi.stubGlobal('localStorage', {
      getItem: (key) => storage[key] ?? null,
      setItem: (key, val) => { storage[key] = val; },
      removeItem: (key) => { delete storage[key]; },
    });

    render(
      <WellnessProvider>
        <AiConsentGate>
          <p>AI Content</p>
        </AiConsentGate>
      </WellnessProvider>
    );

    await user.click(screen.getByRole('button', { name: /review privacy/i }));
    await user.click(screen.getByRole('button', { name: /I Understand, Enable AI/i }));

    expect(await screen.findByText('AI Content')).toBeInTheDocument();

    vi.unstubAllGlobals();
  });
});
