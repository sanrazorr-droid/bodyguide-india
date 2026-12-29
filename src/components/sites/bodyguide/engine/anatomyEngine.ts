import * as THREE from 'three';

import { findAnchorSpot, findMatchingParts, loadAnatomyModel } from './bodyBinary';
import { createAnatomyUniforms, createLayerMaterial } from './shaders';
import type {
  AnatomyEngineController,
  AnatomyUniforms,
  BodyMode,
  BodySide,
  CalloutPoint,
  EngineCallbacks,
  EngineConfig,
  LoadedModel,
  TipState,
} from './types';

const ARM_HAND_HIDE_RX =
  /Humerus|Radius|Ulna$|Ulna\.|of hand|metacarpal|Scaphoid|Lunate|Triquetrum|Pisiform|Trapez|Capitate|Hamate|membrane of forearm|ollateral ligament/;

const PHONE_BREAKPOINT = 821;
const TWO_PI_APPROX = 6.2832;
const FULL_ZOOM_PHONE = 2.95;
const FULL_ZOOM_DESKTOP = 1.93;

const clamp = (x: number, min = 0, max = 1): number => Math.min(max, Math.max(min, x));
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

interface HitResult {
  key: string;
  side: BodySide;
  point?: THREE.Vector3;
}

interface OverState {
  key: string;
  isTour: boolean;
}

interface InternalCallout {
  name: string;
  text: string;
  point: THREE.Vector3;
}

interface DragState {
  x: number;
  moved: number;
}

export interface ComputedTipPosition {
  x: number;
  y: number;
}

/**
 * Pure helper replicating the exact tooltip placement & tablet/title-band avoidance
 * logic from `source/app.js:105`. Consumers pass the rendered pill's `offsetWidth`
 * so placement stays flush without triggering React re-renders.
 */
export function computeTipPosition(tip: TipState, tipWidth: number): ComputedTipPosition {
  const { lensX, lensY, effectiveRadius, viewportWidth, viewportHeight, isPhone } = tip;
  const up = !isPhone && lensY < viewportHeight * 0.27;
  const placeRight =
    lensX + effectiveRadius + 16 + tipWidth < viewportWidth - 8 &&
    (up || lensX >= viewportWidth / 2 - 4 || lensX - effectiveRadius - 16 - tipWidth < 8);

  let y = lensY - 14;
  if (!isPhone && viewportWidth < 1181) {
    y = Math.max(y, 132);
  }
  if (!isPhone && y > viewportHeight * 0.13 && y < viewportHeight * 0.5) {
    y =
      lensY < viewportHeight * 0.27
        ? viewportWidth < 1181
          ? 132
          : viewportHeight * 0.115
        : viewportHeight * 0.505;
  }

  const x = placeRight
    ? lensX + effectiveRadius + 16
    : Math.max(8, lensX - effectiveRadius - 16 - tipWidth);

  return { x, y };
}

function createNoopController(): AnatomyEngineController {
  return {
    setMode: () => undefined,
    focusPlace: () => undefined,
    setHoverChip: () => undefined,
    nudgeYaw: () => undefined,
    resize: () => undefined,
    dispose: () => undefined,
  };
}

function isAbortError(err: unknown): boolean {
  return err instanceof Error && err.name === 'AbortError';
}

/**
 * Creates the strictly typed Three.js r180 WebGL anatomy engine matching `source/app.js` 1:1.
 *
 * StrictMode safety:
 * - Uses an `AbortController` to cancel pending `body.bin` downloads on unmount.
 * - Never mutates `config.places`.
 * - Disposes geometries, materials, textures, listeners, RAF loop, and renderer without
 *   calling `forceContextLoss()` so React 19 StrictMode double-mounting on the same
 *   `<canvas>` element re-acquires WebGL cleanly.
 */
export function createAnatomyEngine(
  canvas: HTMLCanvasElement,
  config: EngineConfig,
  callbacks: EngineCallbacks = {},
): AnatomyEngineController {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? `WebGL is unavailable: ${err.message}`
        : 'WebGL is unavailable on this device.';
    callbacks.onError?.(message);
    return createNoopController();
  }

  renderer.setClearAlpha(0);
  // Fragment shader performs manual Reinhard tone mapping + gamma encoding (pow 1/2.2).
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

  const scene = new THREE.Scene();
  const group = new THREE.Group();
  scene.add(group);

  const camera = new THREE.PerspectiveCamera(20, 1, 0.2, 20);
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const tgt = new THREE.Vector3();
  const projVec = new THREE.Vector3();
  const localVec = new THREE.Vector3();

  const motionQuery =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
  let reducedMotion = motionQuery?.matches ?? false;

  const onMotionChange = (event: MediaQueryListEvent) => {
    reducedMotion = event.matches;
  };
  motionQuery?.addEventListener('change', onMotionChange);

  let width = 1;
  let height = 1;
  let canvasLeft = 0;
  let canvasTop = 0;
  let pixelRatio = 1;
  let needsResize = true;
  let contextLost = false;
  let disposed = false;

  const isPhone = (): boolean => width < PHONE_BREAKPOINT;
  const fullZoom = (): number => (isPhone() ? FULL_ZOOM_PHONE : FULL_ZOOM_DESKTOP);

  const updateCanvasBounds = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width || window.innerWidth || 1);
    height = Math.max(1, rect.height || window.innerHeight || 1);
    canvasLeft = rect.left;
    canvasTop = rect.top;
  };

  const handleResize = () => {
    updateCanvasBounds();
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    needsResize = true;
    camera.aspect = width / height;
    if (!cur) {
      vT.z = fullZoom();
    }
  };

  // Engine runtime state (mirrors `source/app.js:64, 71-72, 92, 97`).
  let model: LoadedModel | null = null;
  let uniforms: AnatomyUniforms | null = null;
  const meshes: THREE.Mesh[] = [];
  const materials: THREE.ShaderMaterial[] = [];

  let mode: BodyMode = 'p';
  let lit: string | null = null;
  let hovc: string | null = null;
  let cur: string | null = null;
  let side: BodySide | null = null;
  let pendingFocus: { key: string; side?: BodySide } | null = null;
  let pendingTimer: ReturnType<typeof setTimeout> | null = null;

  let yaw = -0.5;
  let vyaw = 0;
  let ty: number | null = null;
  let mx = 0;
  let my = 0;
  let live = 0;
  let hv = 0;
  let over: OverState | null = null;
  let foc = 0;
  let fT = 0;
  let t0 = 0;
  let born = 0;
  let dragging: DragState | null = null;
  let tk = 0;
  let sl = 0.016;
  let lensX = 0;
  let lensY = 0;
  let lensR = 0;
  let shift = 0;
  let tipWasVisible = false;
  let calloutsWereVisible = false;
  let activeCallouts: InternalCallout[] = [];

  const view = { x: 0, y: 0, z: 1.86 };
  let vT = { x: 0, y: 0, z: 1.86 };

  handleResize();
  view.z = vT.z = fullZoom();

  const projectPoint = (point: THREE.Vector3): [number, number] => {
    projVec.copy(point).applyMatrix4(group.matrixWorld).project(camera);
    return [(projVec.x * 0.5 + 0.5) * width, (0.5 - projVec.y * 0.5) * height];
  };

  /**
   * Applies visibility flags to `tS.g` per mode and optional focused/hovered place (`source/app.js:62`).
   */
  const updateFlags = (placeKey?: string | null) => {
    if (!model) return;
    const place = placeKey ? config.places[placeKey] : undefined;
    const hideRx = place?.hide ? new RegExp(place.hide) : null;
    const stateData = model.textures.stateData;

    model.layers.forEach((layer, li) => {
      if (!layer.names) return;
      layer.names.forEach((name, q) => {
        let hidden = 0;
        if (li > 1 || (li === 1 && hideRx)) {
          if (mode === 'm') {
            hidden = li === 3 || (li === 2 && config.organRegex.test(name)) ? 1 : 0;
          }
          if (mode === 'o' && !(place && place.show)) {
            hidden =
              (li === 3 && placeKey !== 'o_nerves') ||
              (li === 2 &&
                config.cageRegex.test(name) &&
                !(
                  (placeKey === 'o_diaphragm' && /Diaph/.test(name)) ||
                  (placeKey === 'o_vessels' && /artery/.test(name)) ||
                  (place && place.ribs && / rib(\.|$)/.test(name) && !/artilage/.test(name))
                ))
                ? 1
                : 0;
          }
          if (
            place &&
            mode === 'o' &&
            placeKey !== 'o_nerves' &&
            !place.show &&
            ARM_HAND_HIDE_RX.test(name)
          ) {
            hidden = 1;
          }
          if (hideRx && hideRx.test(name)) {
            hidden = 1;
          }
        }
        stateData[(layer.base + q) * 4 + 1] = hidden ? 255 : 0;
      });
    });

    model.textures.stateTexture.needsUpdate = true;
  };

  /**
   * Highlights a muscle/organ group in `tS.r` and toggles abs oblique cutaway (`source/app.js:63`).
   */
  const setHighlight = (placeKey: string | null) => {
    if (!model || placeKey === lit) return;
    if ((placeKey === 'm_abs') !== (lit === 'm_abs') && !cur) {
      updateFlags(placeKey === 'm_abs' ? placeKey : null);
    }
    lit = placeKey;
    const stateData = model.textures.stateData;
    for (let i = 0; i < stateData.length; i += 4) {
      stateData[i] = 0;
    }
    if (placeKey) {
      model.placeMeta[placeKey]?.ids.forEach(([li, q]) => {
        stateData[(model!.layers[li].base + q) * 4] = 255;
      });
    }
    model.textures.stateTexture.needsUpdate = true;
  };

  const clearCallouts = () => {
    if (!calloutsWereVisible) return;
    calloutsWereVisible = false;
    callbacks.onCalloutsUpdate?.([], width, height, isPhone());
  };

  const hideTip = () => {
    if (!tipWasVisible) return;
    tipWasVisible = false;
    callbacks.onTipUpdate?.({
      visible: false,
      key: null,
      label: '',
      hint: '',
      manual: false,
      overTarget: false,
      lensX,
      lensY,
      effectiveRadius: lensR,
      viewportWidth: width,
      viewportHeight: height,
      isPhone: isPhone(),
    });
  };

  const goHome = () => {
    cur = null;
    side = null;
    activeCallouts = [];
    if (uniforms) uniforms.uX.value.set(-9, 9);
    fT = 0;
    ty = null;
    vT = { x: 0, y: 0, z: fullZoom() };
    live = 0;
    lit = null;
    if (model) {
      const stateData = model.textures.stateData;
      for (let i = 0; i < stateData.length; i += 4) {
        stateData[i] = 0;
      }
      updateFlags(null);
    }
    tk = performance.now();
    clearCallouts();
    hideTip();
    canvas.classList.remove('on');
  };

  const applyMode = (nextMode: BodyMode, notify: boolean) => {
    if (nextMode === mode) return;
    mode = nextMode;
    over = null;
    hovc = null;
    if (cur) goHome();
    setHighlight(null);
    if (model) updateFlags(null);
    tk = performance.now();
    if (notify) {
      callbacks.onModeChange?.(mode);
    }
  };

  const goToPlace = (key: string, requestedSide?: BodySide, notifyMode = false) => {
    const place = config.places[key];
    if (!place) return;

    if (place.g !== mode) {
      applyMode(place.g, notifyMode);
    }

    lit = null;
    if (!model || !uniforms) {
      pendingFocus = { key, side: requestedSide };
      return;
    }

    const meta = model.placeMeta[key];
    const at = meta?.at ?? place.at ?? [0, 1.0];
    const nextSide: BodySide | null = at[0] ? requestedSide || 'l' : null;
    if (cur === key && side === nextSide) {
      return;
    }

    updateFlags(key);
    cur = key;
    fT = 1;
    side = nextSide;

    const sx = side === 'r' ? -1 : 1;
    vT = {
      x: 0,
      y: at[1] - 0.86,
      z: place.z * (isPhone() ? 1.75 : 1.36),
    };
    ty = (sx * place.yaw * Math.PI) / 180;
    ty += Math.round((yaw - ty) / TWO_PI_APPROX) * TWO_PI_APPROX;
    tgt.set(at[0] * sx, at[1] - 0.86, 0);

    const xClip = place.x ?? [-9, 9];
    uniforms.uX.value.set(
      sx > 0 ? xClip[0] : -xClip[1],
      sx > 0 ? xClip[1] : -xClip[0],
    );

    const stateData = model.textures.stateData;
    for (let i = 0; i < stateData.length; i += 4) {
      stateData[i] = 0;
    }

    if (meta?.ids && mode === 'o') {
      meta.ids.forEach(([li, q]) => {
        stateData[(model!.layers[li].base + q) * 4] = 255;
      });
    }

    activeCallouts = place.s
      .map(([rawPattern, name, text]): InternalCallout | null => {
        const mute = rawPattern[0] === '!';
        const matched = findMatchingParts(model!.layers, rawPattern.replace('!', ''), side)
          .filter(([li, q]) => !stateData[(model!.layers[li].base + q) * 4 + 1])
          .filter(
            ([li, q]) =>
              Boolean(side) ||
              li !== 1 ||
              mode !== 'p' ||
              !model!.layers[li].names[q].endsWith('.r'),
          );

        if (!mute) {
          matched.forEach(([li, q]) => {
            stateData[(model!.layers[li].base + q) * 4] = 255;
          });
        }

        const point = findAnchorSpot(
          model!.layers,
          mode === 'p' || side
            ? matched
            : matched.filter(([li, q]) => !/\.r$/.test(model!.layers[li].names[q])),
          { x: tgt.x, y: tgt.y, r: place.z * 0.62 },
        );

        return point ? { name, text, point } : null;
      })
      .filter((entry): entry is InternalCallout => entry !== null);

    model.textures.stateTexture.needsUpdate = true;
    hideTip();
    canvas.classList.remove('on');
  };

  /**
   * Raycasts muscle/organ layers (`source/app.js:76-77`).
   */
  const hitDeep = (x: number, y: number): HitResult | null => {
    if (!model) return null;
    ndc.set((x / width) * 2 - 1, 1 - (y / height) * 2);
    raycaster.setFromCamera(ndc, camera);

    const targetLayerIndex = mode === 'm' ? 1 : 2;
    const layer = model.layers[targetLayerIndex];
    const mesh = meshes[targetLayerIndex];
    const sidAttr = layer.geometry.getAttribute('sid');
    const stateData = model.textures.stateData;
    const ownMap = mode === 'm' ? model.ownership.m : model.ownership.o;

    const intersections = raycaster.intersectObject(mesh);
    for (const hit of intersections) {
      if (!hit.face) continue;
      const globalId = sidAttr.getX(hit.face.a);
      const q = globalId - layer.base;
      if (stateData[(layer.base + q) * 4 + 1]) continue;

      const name = layer.names[q] ?? '';
      let z = ownMap[q];
      if (z === 'm_obliques') {
        localVec.copy(hit.point);
        group.worldToLocal(localVec);
        if (Math.abs(localVec.x) < 0.058 && localVec.z > 0) {
          z = 'm_abs';
        }
      }

      if (z && z !== 'o_bones') {
        return { key: z, side: /\.r$/.test(name) ? 'r' : 'l', point: hit.point };
      }

      if (mode === 'm') {
        localVec.copy(hit.point);
        group.worldToLocal(localVec);
        let bestKey: string | null = null;
        let bestDist = 9;
        for (const key of config.groups.m) {
          const mid = model.placeMeta[key]?.mid;
          if (!mid) continue;
          const dist = Math.hypot(
            Math.abs(localVec.x) - Math.abs(mid.x),
            localVec.y - mid.y,
            localVec.z - mid.z,
          );
          if (dist < bestDist) {
            bestDist = dist;
            bestKey = key;
          }
        }
        if (bestKey) {
          return { key: bestKey, side: localVec.x < 0 ? 'r' : 'l', point: hit.point };
        }
      }
    }

    if (mode === 'o') {
      let bestKey: string | null = null;
      let bestDist = isPhone() ? 46 : 60;
      for (const key of config.groups.o) {
        if (key === 'o_bones' || key === 'o_nerves' || key === 'o_vessels') continue;
        const mid = model.placeMeta[key]?.mid;
        if (!mid) continue;
        const [px, py] = projectPoint(mid);
        const dist = Math.hypot(px - x, py - y);
        if (dist < bestDist) {
          bestDist = dist;
          bestKey = key;
        }
      }
      if (bestKey) {
        return { key: bestKey, side: 'l' };
      }

      const fallback = intersections.find((item) => {
        if (!item.face) return false;
        const globalId = sidAttr.getX(item.face.a);
        return !stateData[globalId * 4 + 1];
      });
      if (fallback?.face) {
        const q = sidAttr.getX(fallback.face.a) - layer.base;
        return { key: ownMap[q] || 'o_bones', side: 'l', point: fallback.point };
      }
    }

    return null;
  };

  /**
   * Raycasts skin regions in pain mode, delegating to `hitDeep` in muscle/organ modes (`source/app.js:75`).
   */
  const hitTest = (x: number, y: number): HitResult | null => {
    if (!model) return null;
    if (mode !== 'p') return hitDeep(x, y);

    ndc.set((x / width) * 2 - 1, 1 - (y / height) * 2);
    raycaster.setFromCamera(ndc, camera);
    const skinMesh = meshes[0];
    const hit = raycaster.intersectObject(skinMesh)[0];
    if (!hit || !hit.face) return null;

    const regionIndices = model.layers[0].regionIndices;
    if (!regionIndices) return null;
    const regionId = regionIndices[hit.face.a];
    const entry = model.skinRegionLookup[regionId];
    if (!entry) return null;

    let key = entry[0];
    const sideHit = entry[1];
    if (key === 'upback' && hit.point.y < 0.30) {
      key = 'back';
    }
    return { key, side: sideHit, point: hit.point };
  };

  const getTourPoint = (key: string): THREE.Vector3 => {
    const mid = model?.placeMeta[key]?.mid;
    if (mid) return mid.clone();
    const at = model?.placeMeta[key]?.at ?? config.places[key]?.at ?? [0, 1.0];
    return new THREE.Vector3(at[0], at[1] - 0.86, 0);
  };

  // Input handlers.
  const onPointerMove = (event: PointerEvent) => {
    mx = event.clientX - canvasLeft;
    my = event.clientY - canvasTop;
    live = event.pointerType === 'touch' ? 0 : performance.now();

    if (dragging) {
      const dx = event.clientX - dragging.x;
      dragging.moved += Math.abs(dx);
      if (dragging.moved > 6) {
        yaw += dx * 0.0085;
        vyaw = dx * 0.5;
        ty = null;
      }
      dragging.x = event.clientX;
    } else if (!cur && performance.now() - hv > 70) {
      hv = performance.now();
      const result = hitTest(mx, my);
      over = result ? { key: result.key, isTour: false } : null;
    }
  };

  const onPointerDown = (event: PointerEvent) => {
    updateCanvasBounds();
    dragging = { x: event.clientX, moved: 0 };
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic pointer events may not hold an active pointer id.
    }
  };

  const onPointerUp = (event: PointerEvent) => {
    const drag = dragging;
    dragging = null;
    if (drag && drag.moved < 7) {
      const result = hitTest(event.clientX - canvasLeft, event.clientY - canvasTop);
      if (result) {
        const nextSide: BodySide = result.side === 'r' ? 'r' : 'l';
        goToPlace(result.key, nextSide, true);
        callbacks.onSelectPlace?.(result.key, nextSide);
      } else if (cur) {
        goHome();
        callbacks.onSelectPlace?.(null, null);
      }
    }
  };

  const onPointerCancel = () => {
    dragging = null;
  };

  const onPointerLeave = () => {
    live = 0;
    over = null;
    tk = performance.now();
  };

  const onWheel = (event: WheelEvent) => {
    if (cur) return;
    yaw += event.deltaY * 0.0012;
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && cur) {
      if (event.defaultPrevented || Boolean(document.querySelector('dialog[open]'))) {
        return;
      }
      goHome();
      callbacks.onSelectPlace?.(null, null);
      return;
    }
    if (event.target === canvas && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      vyaw = event.key === 'ArrowLeft' ? -3 : 3;
      ty = null;
    }
  };

  const onContextLost = (event: Event) => {
    event.preventDefault();
    contextLost = true;
    callbacks.onError?.('WebGL rendering context was lost. Please reload to continue.');
  };

  const onContextRestored = () => {
    contextLost = false;
    needsResize = true;
  };

  window.addEventListener('resize', handleResize);
  window.addEventListener('keydown', onKeyDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerCancel);
  canvas.addEventListener('pointerleave', onPointerLeave);
  canvas.addEventListener('wheel', onWheel, { passive: true });
  canvas.addEventListener('webglcontextlost', onContextLost);
  canvas.addEventListener('webglcontextrestored', onContextRestored);

  // Main animation loop (`source/app.js:98-109`).
  let rafId = 0;
  const frame = (t: number) => {
    if (disposed) return;
    rafId = requestAnimationFrame(frame);

    const dt = Math.min(0.05, (t - t0) / 1000);
    t0 = t;
    if (!model || !uniforms || contextLost) return;

    if (!born) born = t;
    const age = (t - born) / 1000;
    const k = 1 - Math.exp(-dt * (reducedMotion ? 60 : 5.2));
    const ks = 1 - Math.exp(-dt * (reducedMotion ? 60 : 9));

    foc = mix(foc, fT, k);

    if (ty !== null) {
      yaw = mix(yaw, ty + (cur && !reducedMotion ? Math.sin(age * 0.5) * 0.10 : 0), k);
    } else if (!dragging) {
      yaw += vyaw * dt;
      vyaw *= Math.exp(-dt * 3);
      if (!cur && t - live > 1800 && !reducedMotion) {
        if (mode !== 'p' && over && over.isTour) {
          let targetYaw = (config.places[over.key].yaw * Math.PI) / 180;
          targetYaw += Math.round((yaw - targetYaw) / TWO_PI_APPROX) * TWO_PI_APPROX;
          yaw += clamp(targetYaw - yaw, -1, 1) * dt * 2.6;
        } else {
          yaw += dt * 0.34;
        }
      }
    }

    view.x = mix(view.x, vT.x, k);
    view.y = mix(view.y, vT.y, k);
    view.z = mix(view.z, vT.z, k);
    shift = mix(shift, cur ? 1 : 0, k);

    group.rotation.y = yaw;
    group.updateMatrixWorld();

    projVec.copy(tgt).applyMatrix4(group.matrixWorld);
    const cx = foc * projVec.x;
    const di = view.z / 2 / Math.tan((camera.fov * Math.PI) / 360);
    const phone = isPhone();

    camera.position.set(cx, view.y + (1 - foc) * (phone ? 0.10 : -0.012), di);
    camera.lookAt(cx, camera.position.y, 0);
    camera.fov = 20;

    const shiftX = phone ? -shift * width * 0.13 : shift * width * 0.078;
    const shiftY = phone ? shift * height * 0.24 : 0;
    camera.setViewOffset(width, height, shiftX, shiftY, width, height);
    camera.updateMatrixWorld();

    // Lens: follows pointer during interaction, or tours stops automatically.
    let targetX = 0;
    let targetY = 0;
    let targetR = (phone ? 0.105 : 0.135) * height;
    const tourList =
      mode === 'm' ? config.tours.m : mode === 'o' ? config.tours.o : config.tours.p;
    const man = !cur && live > 0 && ((over !== null && !over.isTour) || t - live < 1800);

    if (cur) {
      [targetX, targetY] = projectPoint(tgt);
      targetR = height * (phone ? 0.20 : 0.37);
    } else if (man) {
      targetX = mx;
      targetY = my;
      if (t - hv > 180) {
        hv = t;
        const result = hitTest(mx, my);
        over = result ? { key: result.key, isTour: false } : null;
      }
      if (!over) targetR *= 0.55;
    } else if (tourList.length > 0) {
      const q = Math.max(0, t - tk) / 1700;
      const i = Math.floor(q);
      const f = q - i;
      const s = f < 0.42 ? 0 : (f - 0.42) / 0.58;
      const eased = s * s * (3 - 2 * s);
      const a = getTourPoint(tourList[i % tourList.length]);
      const b = getTourPoint(tourList[(i + 1) % tourList.length]);
      if (mode === 'p') {
        a.x *= Math.cos(yaw) < 0 ? -1 : 1;
      }
      [targetX, targetY] = projectPoint(a.lerp(b, eased));
      over = {
        isTour: true,
        key: tourList[(i + (s > 0.5 ? 1 : 0)) % tourList.length],
      };
    }

    const kl = 1 - Math.exp(-dt * (man ? 26 : reducedMotion ? 60 : 7));
    lensX = lensX ? mix(lensX, targetX, kl) : targetX;
    lensY = lensY ? mix(lensY, targetY, kl) : targetY;

    if (mode !== 'p') {
      targetR = Math.hypot(width, height) * 1.15;
    }
    lensR = mix(
      lensR,
      targetR,
      mode === 'p'
        ? 1 - Math.exp(-dt * (reducedMotion ? 60 : 4.5))
        : 1 - Math.exp(-dt * (reducedMotion ? 60 : 2.2)),
    );

    if (!cur && mode !== 'p') {
      setHighlight(hovc ?? over?.key ?? null);
    }

    uniforms.uM.value = mode === 'p' ? 0 : mode === 'm' ? 1 : 2;
    uniforms.uW.value = mix(
      uniforms.uW.value,
      mode !== 'p' && !cur && lit ? 0.85 : 0,
      ks,
    );

    const boom = reducedMotion ? 0 : Math.pow(1 - clamp((age - 0.5) / 1.5), 3) * height * 1.1;
    uniforms.uL.value.set(
      lensX * pixelRatio,
      (height - lensY) * pixelRatio,
      (lensR + boom) * pixelRatio,
      pixelRatio,
    );
    uniforms.uF.value = foc;
    uniforms.uT.value = reducedMotion ? 0 : age;
    uniforms.uMid.value = di + 0.012;

    const overTarget = Boolean(man && over);
    canvas.classList.toggle('on', overTarget);

    if (over && !cur && age > 1.8) {
      const place = config.places[over.key];
      const effectiveRadius = mode === 'p' ? lensR : man ? 26 : Math.max(40, height * 0.11);
      tipWasVisible = true;
      callbacks.onTipUpdate?.({
        visible: true,
        key: over.key,
        label: place?.n ?? '',
        hint: man ? config.modeHints[mode] : '',
        manual: man,
        overTarget,
        lensX,
        lensY,
        effectiveRadius,
        viewportWidth: width,
        viewportHeight: height,
        isPhone: phone,
      });
    } else {
      hideTip();
    }

    if (cur && foc > 0.5) {
      calloutsWereVisible = true;
      const projected = activeCallouts
        .map((callout, index) => {
          const [px, py] = projectPoint(callout.point);
          return { index, callout, x: px, y: py };
        })
        .sort((a, b) => a.y - b.y);

      const points: CalloutPoint[] = projected.map((item, stackIndex) => ({
        index: item.index,
        name: item.callout.name,
        text: item.callout.text,
        x: item.x,
        y: item.y,
        stackIndex,
        stackY: phone ? 90 + stackIndex * 76 : height * (0.24 + stackIndex * 0.23),
      }));

      callbacks.onCalloutsUpdate?.(points, width, height, phone);
    } else {
      clearCallouts();
    }

    // Adaptive DPR step-down (`source/app.js:107`).
    if (age > 3 && pixelRatio > 1) {
      sl = sl * 0.97 + dt * 0.03;
      if (sl > 0.024) {
        sl = 0.016;
        pixelRatio = Math.max(1, pixelRatio - 0.5);
        needsResize = true;
      }
    }

    if (needsResize) {
      needsResize = false;
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
    }

    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(frame);

  const abortController = new AbortController();
  void loadAnatomyModel(config, callbacks.onProgress, abortController.signal)
    .then((loaded) => {
      if (disposed || abortController.signal.aborted) {
        loaded.dispose();
        return;
      }

      model = loaded;
      uniforms = createAnatomyUniforms(loaded);
      loaded.layers.forEach((layer, i) => {
        const material = createLayerMaterial(uniforms!, i);
        const mesh = new THREE.Mesh(layer.geometry, material);
        mesh.renderOrder = 3 - i;
        materials.push(material);
        meshes.push(mesh);
        group.add(mesh);
      });

      updateFlags(null);
      tk = performance.now();
      callbacks.onReady?.();

      if (pendingFocus) {
        const target = pendingFocus;
        pendingFocus = null;
        pendingTimer = setTimeout(() => {
          pendingTimer = null;
          if (!disposed && !cur) {
            goToPlace(target.key, target.side, true);
          }
        }, 900);
      }
    })
    .catch((err: unknown) => {
      if (disposed || abortController.signal.aborted || isAbortError(err)) {
        return;
      }
      const message = err instanceof Error ? err.message : 'The body model failed to load.';
      callbacks.onError?.(message);
    });

  const cancelPendingFocus = () => {
    pendingFocus = null;
    if (pendingTimer !== null) {
      clearTimeout(pendingTimer);
      pendingTimer = null;
    }
  };

  return {
    setMode(nextMode: BodyMode) {
      cancelPendingFocus();
      applyMode(nextMode, false);
    },
    focusPlace(key: string | null, requestedSide?: BodySide) {
      if (key === null) {
        cancelPendingFocus();
        if (cur) goHome();
        return;
      }
      goToPlace(key, requestedSide, true);
    },
    setHoverChip(key: string | null) {
      hovc = key && mode !== 'p' && model ? key : null;
    },
    nudgeYaw(delta: number) {
      vyaw = delta;
      ty = null;
    },
    resize() {
      handleResize();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      abortController.abort();
      cancelAnimationFrame(rafId);
      cancelPendingFocus();

      motionQuery?.removeEventListener('change', onMotionChange);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', onKeyDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      canvas.classList.remove('on');
      for (const material of materials) {
        material.dispose();
      }
      materials.length = 0;
      meshes.length = 0;
      model?.dispose();
      model = null;
      renderer.dispose();
    },
  };
}
