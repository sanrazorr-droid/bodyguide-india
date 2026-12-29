'use client';

import { useEffect, useRef } from 'react';
import {
  BODYGUIDE_COUNTS,
  GR,
  MODE_META,
  PLACES,
  type BodyMode,
  type PlaceKey,
} from '@/data/bodyguide';

interface HeroOverlayProps {
  mode: BodyMode;
  onSelectPlace: (key: PlaceKey) => void;
  onHoverChip: (key: PlaceKey | null) => void;
  onOpenHelplines: () => void;
}

export function HeroOverlay({
  mode,
  onSelectPlace,
  onHoverChip,
  onOpenHelplines,
}: HeroOverlayProps) {
  const chipsContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (chipsContainerRef.current) {
      chipsContainerRef.current.scrollLeft = 0;
    }
  }, [mode]);

  const placeKeys = GR[mode];

  return (
    <>
      <h1 aria-label="Guide to your body">
        <span className="l" aria-hidden="true">
          Guide <br />
          to your
        </span>
        <span className="r" aria-hidden="true">
          body.
        </span>
      </h1>

      <p id="sub">
        <b>How to train it, what kills it, and when to run to a doctor.</b>
        <small>
          {BODYGUIDE_COUNTS.muscles} muscles, {BODYGUIDE_COUNTS.organs} organs,{' '}
          {BODYGUIDE_COUNTS.pain} pains. Free.
          <br />
          Not a doctor. In an emergency call <a href="tel:112">112</a> or{' '}
          <a href="tel:108">108</a>.{' '}
          <button type="button" className="sub-hl-link" onClick={onOpenHelplines}>
            All India helplines
          </button>
          <br />
          Body:{' '}
          <a
            href="https://www.z-anatomy.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Z-Anatomy
          </a>{' '}
          (CC BY-SA 4.0) &amp; BodyParts3D (CC BY 4.0). Art:{' '}
          <a
            href="https://github.com/everkinetic/data"
            target="_blank"
            rel="noopener noreferrer"
          >
            Everkinetic
          </a>{' '}
          (CC BY-SA 4.0). Site:{' '}
          <a
            href="https://bodyguide.tech/"
            target="_blank"
            rel="noopener noreferrer"
          >
            bodyguide
          </a>{' '}
          (CC BY-SA 4.0).
        </small>
      </p>

      <div id="ch">
        <p>{MODE_META[mode].prompt}</p>
        <div
          ref={chipsContainerRef}
          onPointerLeave={() => onHoverChip(null)}
        >
          {placeKeys.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => onSelectPlace(key)}
              onPointerEnter={(event) => {
                if (mode !== 'p' && event.pointerType !== 'touch') {
                  onHoverChip(key);
                }
              }}
            >
              {PLACES[key].n}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
