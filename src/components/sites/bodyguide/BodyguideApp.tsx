'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CAGE,
  COL,
  GR,
  MODE_META,
  ORGN,
  PLACES,
  TM,
  TO,
  TOUR,
  isPlaceKey,
  type BodyMode,
  type PlaceKey,
} from '@/data/bodyguide';
import { BodyLoader } from './BodyLoader';
import { CalloutOverlay, type CalloutOverlayHandle } from './CalloutOverlay';
import { GuideDrawer } from './GuideDrawer';
import { Header } from './Header';
import { HeroOverlay } from './HeroOverlay';
import { IndiaHelplinesDialog } from './IndiaHelplinesDialog';
import { createAnatomyEngine } from './engine/anatomyEngine';
import type { AnatomyEngineController, EngineConfig } from './engine/types';

const ENGINE_CONFIG: EngineConfig = {
  places: PLACES,
  groups: {
    p: GR.p,
    m: GR.m,
    o: GR.o,
  },
  tours: {
    p: TOUR,
    m: TM,
    o: TO,
  },
  organRegex: ORGN,
  cageRegex: CAGE,
  colorRules: COL,
  modeHints: {
    p: MODE_META.p.hoverSubtitle,
    m: MODE_META.m.hoverSubtitle,
    o: MODE_META.o.hoverSubtitle,
  },
};

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function BodyguideApp() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<AnatomyEngineController | null>(null);
  const overlayRef = useRef<CalloutOverlayHandle | null>(null);
  const loaderFillRef = useRef<HTMLElement | null>(null);
  const loaderLabelRef = useRef<HTMLElement | null>(null);
  const loaderPctRef = useRef<HTMLElement | null>(null);

  const drawerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingUiTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingUiKeyRef = useRef<PlaceKey | null>(null);
  const isReadyRef = useRef(false);
  const selectedKeyRef = useRef<PlaceKey | null>(null);

  const [mode, setMode] = useState<BodyMode>('p');
  const [selectedKey, setSelectedKey] = useState<PlaceKey | null>(null);
  const [displayedKey, setDisplayedKey] = useState<PlaceKey | null>(null);
  const [visitId, setVisitId] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [helplinesOpen, setHelplinesOpen] = useState(false);

  const clearTimers = useCallback(() => {
    if (drawerTimerRef.current !== null) {
      clearTimeout(drawerTimerRef.current);
      drawerTimerRef.current = null;
    }
    if (pendingUiTimerRef.current !== null) {
      clearTimeout(pendingUiTimerRef.current);
      pendingUiTimerRef.current = null;
    }
  }, []);

  const revealPlace = useCallback((key: PlaceKey) => {
    if (drawerTimerRef.current !== null) {
      clearTimeout(drawerTimerRef.current);
      drawerTimerRef.current = null;
    }

    selectedKeyRef.current = key;
    setSelectedKey(key);
    setDisplayedKey(key);
    setVisitId((prev) => prev + 1);

    if (prefersReducedMotion()) {
      setDrawerOpen(true);
      return;
    }

    drawerTimerRef.current = setTimeout(() => {
      drawerTimerRef.current = null;
      if (selectedKeyRef.current === key) {
        setDrawerOpen(true);
      }
    }, 520);
  }, []);

  const resetHomeState = useCallback(() => {
    pendingUiKeyRef.current = null;
    clearTimers();
    selectedKeyRef.current = null;
    setSelectedKey(null);
    setDrawerOpen(false);
  }, [clearTimers]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    isReadyRef.current = false;

    const controller = createAnatomyEngine(canvas, ENGINE_CONFIG, {
      onProgress(pct, label) {
        const clamped = Math.max(0, Math.min(100, pct));
        if (loaderFillRef.current) {
          loaderFillRef.current.style.setProperty('--p', `${clamped}%`);
        }
        if (loaderLabelRef.current && label && !/^\d+%$/.test(label.trim())) {
          loaderLabelRef.current.textContent = label;
        }
        if (loaderPctRef.current) {
          loaderPctRef.current.textContent = `${clamped}%`;
        }
      },
      onReady() {
        isReadyRef.current = true;
        setLoading(false);
        const queued = pendingUiKeyRef.current;
        if (queued) {
          pendingUiKeyRef.current = null;
          pendingUiTimerRef.current = setTimeout(() => {
            pendingUiTimerRef.current = null;
            if (!selectedKeyRef.current) {
              setMode(PLACES[queued].g);
              revealPlace(queued);
            }
          }, 900);
        }
      },
      onError(message) {
        isReadyRef.current = false;
        setLoading(false);
        setLoadError(message);
      },
      onModeChange(nextMode) {
        setMode(nextMode);
      },
      onSelectPlace(key) {
        if (key === null) {
          resetHomeState();
          return;
        }
        if (isPlaceKey(key)) {
          setMode(PLACES[key].g);
          revealPlace(key);
        }
      },
      onTipUpdate(tip) {
        overlayRef.current?.updateTip(tip);
      },
      onCalloutsUpdate(points, width, height, isPhone) {
        overlayRef.current?.updateCallouts(points, width, height, isPhone);
      },
    });

    engineRef.current = controller;

    return () => {
      clearTimers();
      isReadyRef.current = false;
      controller.dispose();
      engineRef.current = null;
    };
  }, [clearTimers, resetHomeState, revealPlace]);

  const handleModeChange = useCallback(
    (nextMode: BodyMode) => {
      if (nextMode === mode) return;
      pendingUiKeyRef.current = null;
      clearTimers();
      setMode(nextMode);
      if (selectedKeyRef.current) {
        selectedKeyRef.current = null;
        setSelectedKey(null);
        setDrawerOpen(false);
      }
      engineRef.current?.setMode(nextMode);
    },
    [clearTimers, mode],
  );

  const handleHome = useCallback(() => {
    resetHomeState();
    engineRef.current?.focusPlace(null);
  }, [resetHomeState]);

  const handleSelectPlace = useCallback(
    (key: PlaceKey) => {
      const place = PLACES[key];
      if (!isReadyRef.current) {
        pendingUiKeyRef.current = key;
        setMode(place.g);
        engineRef.current?.focusPlace(key);
        return;
      }

      if (place.g !== mode) {
        setMode(place.g);
      }
      engineRef.current?.focusPlace(key);
      revealPlace(key);
    },
    [mode, revealPlace],
  );

  const handleHoverChip = useCallback((key: PlaceKey | null) => {
    engineRef.current?.setHoverChip(key);
  }, []);

  const handleOpenHelplines = useCallback(() => {
    setHelplinesOpen(true);
  }, []);

  const handleCloseHelplines = useCallback(() => {
    setHelplinesOpen(false);
  }, []);

  const rootClasses = [
    selectedKey ? 'fo' : '',
    selectedKey && drawerOpen ? 'in' : '',
    loading ? 'ldg' : '',
    loadError ? 'bad' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div id="bg-app" className={rootClasses} data-m={mode}>
      <HeroOverlay
        mode={mode}
        onSelectPlace={handleSelectPlace}
        onHoverChip={handleHoverChip}
        onOpenHelplines={handleOpenHelplines}
      />

      <BodyLoader
        fillRef={loaderFillRef}
        labelRef={loaderLabelRef}
        pctRef={loaderPctRef}
        error={loadError}
      />

      <canvas
        ref={canvasRef}
        id="cv"
        tabIndex={0}
        role="application"
        aria-label="A 3D human body. Tap a place on it, or use the buttons"
      />

      <Header
        mode={mode}
        onModeChange={handleModeChange}
        onHome={handleHome}
        onOpenHelplines={handleOpenHelplines}
      />

      <CalloutOverlay ref={overlayRef} />

      <GuideDrawer
        placeKey={displayedKey}
        visitId={visitId}
        isOpen={Boolean(selectedKey && drawerOpen)}
        onClose={handleHome}
        onSelectPlace={handleSelectPlace}
        onOpenHelplines={handleOpenHelplines}
      />

      <IndiaHelplinesDialog
        open={helplinesOpen}
        onClose={handleCloseHelplines}
      />
    </div>
  );
}
