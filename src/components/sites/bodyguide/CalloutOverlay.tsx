'use client';

import { useImperativeHandle, useRef } from 'react';
import { computeTipPosition } from './engine/anatomyEngine';
import type { CalloutPoint, TipState } from './engine/types';

const MAX_CALLOUT_SLOTS = 6;
const SLOT_INDICES = Array.from({ length: MAX_CALLOUT_SLOTS }, (_, i) => i);

export interface CalloutOverlayHandle {
  updateTip: (tip: TipState) => void;
  updateCallouts: (
    points: readonly CalloutPoint[],
    width: number,
    height: number,
    isPhone: boolean,
  ) => void;
}

interface CalloutOverlayProps {
  ref?: React.Ref<CalloutOverlayHandle>;
}

export function CalloutOverlay({ ref }: CalloutOverlayProps) {
  const tipRef = useRef<HTMLDivElement | null>(null);
  const tipTitleRef = useRef<HTMLSpanElement | null>(null);
  const tipHintRef = useRef<HTMLElement | null>(null);
  const lastTipKeyRef = useRef<string>('');

  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const cardTitleRefs = useRef<Array<HTMLElement | null>>([]);
  const cardTextRefs = useRef<Array<HTMLElement | null>>([]);
  const pathRefs = useRef<Array<SVGPathElement | null>>([]);
  const circleRefs = useRef<Array<SVGCircleElement | null>>([]);
  const lastCardTextRef = useRef<string[]>(Array(MAX_CALLOUT_SLOTS).fill(''));

  useImperativeHandle(ref, () => ({
    updateTip(tip: TipState) {
      const tipEl = tipRef.current;
      if (!tipEl) return;

      if (!tip.visible) {
        tipEl.style.opacity = '0';
        return;
      }

      const cacheKey = `${tip.key ?? ''}:${tip.manual ? 1 : 0}:${tip.label}:${tip.hint}`;
      if (lastTipKeyRef.current !== cacheKey) {
        lastTipKeyRef.current = cacheKey;
        if (tipTitleRef.current) {
          tipTitleRef.current.textContent = tip.label;
        }
        if (tipHintRef.current) {
          tipHintRef.current.textContent = tip.hint;
        }
      }

      const tipWidth = tipEl.offsetWidth;
      const { x, y } = computeTipPosition(tip, tipWidth);
      tipEl.style.transform = `translate(${x}px,${y}px)`;
      tipEl.style.opacity = '1';
    },

    updateCallouts(
      points: readonly CalloutPoint[],
      _width: number,
      _height: number,
      isPhone: boolean,
    ) {
      const usedSlots = new Set<number>();

      for (const point of points) {
        const slot =
          point.index >= 0 && point.index < MAX_CALLOUT_SLOTS
            ? point.index
            : point.stackIndex;
        if (slot < 0 || slot >= MAX_CALLOUT_SLOTS) continue;
        usedSlots.add(slot);

        const card = cardRefs.current[slot];
        const path = pathRefs.current[slot];
        const circle = circleRefs.current[slot];
        if (!card || !path || !circle) continue;

        const textKey = `${point.name}\0${point.text}`;
        if (lastCardTextRef.current[slot] !== textKey) {
          lastCardTextRef.current[slot] = textKey;
          const titleEl = cardTitleRefs.current[slot];
          const textEl = cardTextRefs.current[slot];
          if (titleEl) titleEl.textContent = point.name;
          if (textEl) textEl.textContent = point.text;
        }

        card.style.display = 'block';
        card.style.top = `${point.stackY}px`;

        const titleEl = cardTitleRefs.current[slot];
        const measuredWidth = isPhone ? (titleEl ? titleEl.offsetWidth : 120) - 4 : 200;
        const x0 = card.offsetLeft + measuredWidth;
        const stub =
          point.x > x0 + 34
            ? `H${Math.min(point.x - 24, x0 + (isPhone ? 16 : 46))}`
            : '';

        path.setAttribute(
          'd',
          `M${x0 + 6} ${point.stackY + 11}${stub}L${point.x} ${point.y}`,
        );
        circle.setAttribute('cx', String(point.x));
        circle.setAttribute('cy', String(point.y));
        circle.style.display = '';
      }

      for (let i = 0; i < MAX_CALLOUT_SLOTS; i++) {
        if (usedSlots.has(i)) continue;
        const card = cardRefs.current[i];
        const path = pathRefs.current[i];
        const circle = circleRefs.current[i];
        if (card) card.style.display = 'none';
        if (path) path.setAttribute('d', '');
        if (circle) circle.style.display = 'none';
      }
    },
  }));

  return (
    <>
      <div id="tip" ref={tipRef} aria-hidden="true" style={{ opacity: 0 }}>
        <span ref={tipTitleRef} />
        <small ref={tipHintRef} />
      </div>

      <div id="lb" aria-hidden="true">
        <svg>
          {SLOT_INDICES.map((slot) => (
            <g key={slot}>
              <path
                ref={(el) => {
                  pathRefs.current[slot] = el;
                }}
              />
              <circle
                r="6.5"
                style={{ display: 'none' }}
                ref={(el) => {
                  circleRefs.current[slot] = el;
                }}
              />
            </g>
          ))}
        </svg>

        {SLOT_INDICES.map((slot) => (
          <div
            key={slot}
            style={{ display: 'none' }}
            ref={(el) => {
              cardRefs.current[slot] = el;
            }}
          >
            <b
              ref={(el) => {
                cardTitleRefs.current[slot] = el;
              }}
            />
            <small
              ref={(el) => {
                cardTextRefs.current[slot] = el;
              }}
            />
          </div>
        ))}
      </div>
    </>
  );
}
