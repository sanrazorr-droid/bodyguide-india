'use client';

import { Phone } from 'lucide-react';
import { MODE_META, type BodyMode } from '@/data/bodyguide';

const MODES: readonly BodyMode[] = ['p', 'm', 'o'];

interface HeaderProps {
  mode: BodyMode;
  onModeChange: (mode: BodyMode) => void;
  onHome: () => void;
  onOpenHelplines: () => void;
}

export function Header({ mode, onModeChange, onHome, onOpenHelplines }: HeaderProps) {
  return (
    <header>
      <button type="button" className="lg" onClick={onHome} aria-label="bodyguide home">
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#D92B21" />
          <circle cx="20" cy="9.5" r="4" fill="#fff" />
          <path
            d="M9.5 17.5H30.5M20 17.5V24M16.8 34V24H23.2V34"
            fill="none"
            stroke="#fff"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>bodyguide</span>
      </button>

      <nav id="tb" aria-label="What to look at">
        {MODES.map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => onModeChange(m)}
          >
            {MODE_META[m].label}
          </button>
        ))}
      </nav>

      <button type="button" className="b" id="op" onClick={onOpenHelplines}>
        <Phone size={17} strokeWidth={2.4} aria-hidden="true" />
        <span>India helplines</span>
      </button>
    </header>
  );
}
