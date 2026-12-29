import type * as THREE from 'three';

export type BodyMode = 'p' | 'm' | 'o';

export type BodySide = 'l' | 'r';

/**
 * Tuple describing a structure callout:
 * `[structureRegex, displayTitle, shortDescription]`.
 * Prefix `structureRegex` with `!` to mute highlighting while still placing a leader point.
 */
export type PlaceCalloutSpec = readonly [
  pattern: string,
  title: string,
  description: string,
];

/**
 * Regex-to-hex color mapping applied to deep layer (`li === 2`) anatomical structures.
 */
export type EngineColorRule = readonly [pattern: RegExp, hexColor: string];

/**
 * Decoupled place definition consumed by the Three.js anatomy engine.
 * Maps 1:1 to fields used by `source/app.js` without depending on `src/data/bodyguide/`.
 */
export interface EnginePlace {
  /** Guide group / mode: pain (`p`), muscle (`m`), or organ (`o`). */
  g: BodyMode;
  /** Display name shown in tooltips and chips. */
  n: string;
  /** Target camera yaw in degrees when focused. */
  yaw: number;
  /** Target framing distance scale when focused. */
  z: number;
  /** Optional body-space focus target `[x, y_raw]` where `y_world = y_raw - 0.86`. */
  at?: readonly [number, number];
  /** Optional skin region regex for pain-mode raycast lookup. */
  r?: string;
  /** Optional structure regex for muscle/organ ownership lookup. */
  m?: string;
  /** Optional regex of structures to hide while viewing or hovering this place. */
  hide?: string;
  /** Optional X-clip range `[minX, maxX]` applied inside the shader while focused. */
  x?: readonly [number, number];
  /** Keep bones/cage visible in organ mode (e.g. `o_bones`). */
  show?: number | boolean;
  /** Keep rib meshes visible in organ mode (e.g. `o_heart`). */
  ribs?: number | boolean;
  /** Internal structure callout specs rendered as leader lines on focus. */
  s: readonly PlaceCalloutSpec[];
}

export interface EngineGroups {
  p: readonly string[];
  m: readonly string[];
  o: readonly string[];
}

export interface EngineTours {
  p: readonly string[];
  m: readonly string[];
  o: readonly string[];
}

export interface EngineModeHints {
  p: string;
  m: string;
  o: string;
}

export interface EngineConfig {
  /** Defaults to `/sites/bodyguide/body.bin`. */
  bodyUrl?: string;
  /** Expected gzipped byte length for loader progress calculation (defaults to `3132939`). */
  expectedGzipBytes?: number;
  /** Expected decompressed byte length fallback when response is pre-decompressed (defaults to `9350801`). */
  expectedRawBytes?: number;
  /** Map of all place keys (pain, muscle, organ) to engine metadata. */
  places: Readonly<Record<string, EnginePlace>>;
  /** Ordered place keys per mode. */
  groups: EngineGroups;
  /** Auto-tour stop sequences per mode. */
  tours: EngineTours;
  /** Regex matching internal organs hidden in muscle mode (`ORGN`). */
  organRegex: RegExp;
  /** Regex matching thoracic/cranial cage structures hidden in organ mode (`CAGE`). */
  cageRegex: RegExp;
  /** Color assignment regex table for layer 2 (`COL`). */
  colorRules: readonly EngineColorRule[];
  /** Hover subtitle strings shown in the tooltip pill per mode. */
  modeHints: EngineModeHints;
}

export interface TipState {
  /** True when `over && !cur && age > 1.8`. */
  visible: boolean;
  /** Active place key under pointer or auto-tour, or `null`. */
  key: string | null;
  /** Place display label. */
  label: string;
  /** Subtitle text shown during manual pointer hover. */
  hint: string;
  /** True while lens is actively tracking the pointer rather than auto-touring. */
  manual: boolean;
  /** True while pointer is manually hovering a valid anatomical region (`cv.classList.on`). */
  overTarget: boolean;
  /** Smoothed lens center X in CSS pixels relative to canvas. */
  lensX: number;
  /** Smoothed lens center Y in CSS pixels relative to canvas. */
  lensY: number;
  /** Effective pill clearance radius in CSS pixels (`lr`). */
  effectiveRadius: number;
  /** Viewport/canvas width in CSS pixels. */
  viewportWidth: number;
  /** Viewport/canvas height in CSS pixels. */
  viewportHeight: number;
  /** True when width < 821px. */
  isPhone: boolean;
}

export interface CalloutPoint {
  /** Original index matching `place.s` order (for indexing DOM elements). */
  index: number;
  /** Callout title. */
  name: string;
  /** Callout short explanation. */
  text: string;
  /** Projected anchor X in CSS pixels. */
  x: number;
  /** Projected anchor Y in CSS pixels. */
  y: number;
  /** Vertical stack rank sorted ascending by projected Y. */
  stackIndex: number;
  /** Computed CSS `top` value for the callout card. */
  stackY: number;
}

/**
 * Callbacks invoked by the WebGL engine.
 *
 * Frame-rate notes:
 * - `onTipUpdate` fires every `requestAnimationFrame` while the tooltip is visible (so consumers
 *   should mutate DOM refs directly rather than calling React `setState`), and fires once with
 *   `visible: false` when the tooltip hides.
 * - `onCalloutsUpdate` fires every `requestAnimationFrame` while a place is focused and
 *   `foc > 0.5` (again intended for direct DOM/SVG ref updates), and fires once with an empty
 *   array when leaving focus.
 */
export interface EngineCallbacks {
  onProgress?: (pct: number, label: string) => void;
  onReady?: () => void;
  onError?: (message: string) => void;
  onSelectPlace?: (key: string | null, side: BodySide | null) => void;
  onModeChange?: (mode: BodyMode) => void;
  onTipUpdate?: (tip: TipState) => void;
  onCalloutsUpdate?: (
    points: readonly CalloutPoint[],
    width: number,
    height: number,
    isPhone: boolean,
  ) => void;
}

export interface RawLayerHeader {
  k?: string;
  nv: number;
  nf: number;
  p: number;
  i: number;
  a: number;
  r?: number;
  names: string[];
  cn: number[];
  reg?: string[];
}

export interface RawBodyHeader {
  lo: [number, number, number];
  sp: number;
  L: RawLayerHeader[];
}

export interface LayerMeta {
  key: string;
  vertexCount: number;
  faceCount: number;
  names: string[];
  counts: number[];
  starts: number[];
  base: number;
  regions?: string[];
  regionIndices?: Uint8Array;
  positions: Float32Array;
  geometry: THREE.BufferGeometry;
}

export interface StructureTextures {
  colorTexture: THREE.DataTexture;
  axisTexture: THREE.DataTexture;
  stateTexture: THREE.DataTexture;
  stateData: Uint8Array;
}

export interface PlaceRuntimeMeta {
  ids: Array<[layerIndex: number, partIndex: number]>;
  mid: THREE.Vector3 | null;
  at: readonly [number, number];
}

export interface LoadedModel {
  lo: [number, number, number];
  sp: number;
  totalStructures: number;
  layers: LayerMeta[];
  skinRegionLookup: Array<[key: string, side: BodySide]>;
  ownership: Record<'m' | 'o', Array<string | undefined>>;
  placeMeta: Record<string, PlaceRuntimeMeta>;
  textures: StructureTextures;
  dispose: () => void;
}

export interface AnatomyUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uL: THREE.IUniform<THREE.Vector4>;
  uX: THREE.IUniform<THREE.Vector2>;
  uF: THREE.IUniform<number>;
  uT: THREE.IUniform<number>;
  uMid: THREE.IUniform<number>;
  uM: THREE.IUniform<number>;
  uW: THREE.IUniform<number>;
  uN: THREE.IUniform<number>;
  tC: THREE.IUniform<THREE.DataTexture>;
  tS: THREE.IUniform<THREE.DataTexture>;
  tA: THREE.IUniform<THREE.DataTexture>;
}

export interface AnatomyEngineController {
  setMode: (mode: BodyMode) => void;
  focusPlace: (key: string | null, side?: BodySide) => void;
  setHoverChip: (key: string | null) => void;
  nudgeYaw: (delta: number) => void;
  resize: () => void;
  dispose: () => void;
}
