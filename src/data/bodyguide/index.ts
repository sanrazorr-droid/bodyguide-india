export * from './types';
export { SOURCES } from './sources';
export { EQUIPMENT_LABELS, EXERCISES } from './exercises';
export {
  CAGE,
  CHIPS,
  COL,
  EMERGENCY_COPY,
  GR,
  GUIDE_BACK,
  MODE_META,
  MUSCLE_DOSAGE,
  ORGN,
  PLACES,
  TM,
  TO,
  TOUR,
} from './places';
export { ALL_PAIN_GUIDES, GUIDES, MUS, ORG, PAIN } from './guides';
export {
  getIndiaHelplinesByCategory,
  INDIA_HELPLINE_CATEGORIES,
  INDIA_HELPLINE_VERIFIED_DATE,
  INDIA_HELPLINES,
} from './indiaHelplines';

import { EXERCISES } from './exercises';
import { GUIDES } from './guides';
import { GR, PLACES } from './places';
import { SOURCES } from './sources';
import type {
  BodyGuide,
  BodyMode,
  Exercise,
  ExerciseId,
  GuideCallout,
  MuscleGuide,
  OrganGuide,
  PainGuide,
  PlaceKey,
  PlaceMeta,
  RawCalloutTuple,
  SourceCitation,
  SourceId,
} from './types';

export function isPlaceKey(key: string): key is PlaceKey {
  return Object.prototype.hasOwnProperty.call(PLACES, key);
}

export function getPlace(key: PlaceKey): PlaceMeta {
  return PLACES[key];
}

export function getGuide(key: PlaceKey): BodyGuide {
  return GUIDES[key];
}

export function getExercise(id: ExerciseId): Exercise {
  return EXERCISES[id];
}

export function getSource(id: SourceId): SourceCitation {
  return SOURCES[id];
}

export function getModePlaces(mode: BodyMode): readonly PlaceMeta[] {
  return GR[mode].map((key) => PLACES[key]);
}

export function parseCallout([rawPattern, title, text]: RawCalloutTuple): GuideCallout {
  const mute = rawPattern.startsWith('!');
  return {
    pattern: mute ? rawPattern.slice(1) : rawPattern,
    title,
    text,
    mute,
  };
}

export function isPainGuide(guide: BodyGuide): guide is PainGuide {
  return guide.g === 'p';
}

export function isMuscleGuide(guide: BodyGuide): guide is MuscleGuide {
  return guide.g === 'm';
}

export function isOrganGuide(guide: BodyGuide): guide is OrganGuide {
  return guide.g === 'o';
}

/** Counts summary for quick UI badges and sanity assertions. */
export const BODYGUIDE_COUNTS = {
  places: 56,
  pain: GR.p.length,
  muscles: GR.m.length,
  organs: GR.o.length,
  exercises: Object.keys(EXERCISES).length,
  sources: Object.keys(SOURCES).length,
} as const;
