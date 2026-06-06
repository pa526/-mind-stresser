import React from 'react';
import { Phone } from 'lucide-react';

/**
 * Crisis helpline resources for Indian students.
 */
export function CrisisResources({ compact = false }) {
  const helplines = [
    { name: 'Tele-MANAS', number: '14416', note: '24/7 mental health support' },
    { name: 'iCall', number: '9152987821', note: 'Mon–Sat, 10am–8pm' },
    { name: 'Vandrevala Foundation', number: '1860 2662 345', note: '24/7 counselling' },
  ];

  if (compact) {
    return (
      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
        In crisis? Call{' '}
        <a href="tel:14416" className="text-brand-indigo dark:text-brand-lavender underline font-semibold">
          Tele-MANAS 14416
        </a>{' '}
        or{' '}
        <a href="tel:9152987821" className="text-brand-indigo dark:text-brand-lavender underline font-semibold">
          iCall 9152987821
        </a>
        . MindMate is not a substitute for professional help.
      </p>
    );
  }

  return (
    <aside
      aria-label="Crisis support helplines"
      className="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/20"
    >
      <h3 className="text-sm font-heading font-bold text-rose-600 dark:text-rose-400 mb-2 flex items-center gap-2">
        <Phone className="w-4 h-4" aria-hidden="true" />
        Need immediate support?
      </h3>
      <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
        {helplines.map((line) => (
          <li key={line.name}>
            <a
              href={`tel:${line.number.replace(/\s/g, '')}`}
              className="font-semibold text-brand-indigo dark:text-brand-lavender hover:underline"
            >
              {line.name}: {line.number}
            </a>
            <span className="text-slate-500"> — {line.note}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[10px] text-slate-500">
        MindMate is a wellness companion, not a therapist or emergency service.
      </p>
    </aside>
  );
}
