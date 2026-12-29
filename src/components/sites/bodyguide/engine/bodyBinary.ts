import * as THREE from 'three';

import type {
  BodySide,
  EngineColorRule,
  EngineConfig,
  LayerMeta,
  LoadedModel,
  PlaceRuntimeMeta,
  RawBodyHeader,
  StructureTextures,
} from './types';

export const DEFAULT_BODY_URL = '/sites/bodyguide/body.bin';
export const DEFAULT_GZIP_BYTES = 3_132_939;
export const DEFAULT_RAW_BYTES = 9_350_801;

const TENDON_REGEX = /apon|tendon|tract|ligament|tarsus|Linea|arch|fascia/i;
const SKIN_HEX = '#EDEBE7';
const NERVE_HEX = '#F0C62E';
const MUSCLE_HEX = '#B23A30';
const TENDON_HEX = '#E4D8C6';
const DEFAULT_BONE_HEX = '#E8DCC4';

const MUSCLE_TINT_WEIGHTS = [0.1, 0.16, 0.14] as const;

function hexToRgb(hex: string): [number, number, number] {
  return [
    parseInt(hex.slice(1, 3), 16) / 255,
    parseInt(hex.slice(3, 5), 16) / 255,
    parseInt(hex.slice(5, 7), 16) / 255,
  ];
}

function isGzipMagic(bytes: Uint8Array): boolean {
  return bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
}

function concatChunks(chunks: readonly Uint8Array[], totalLength: number): Uint8Array {
  const merged = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return merged;
}

function createAbortError(): Error {
  const err = new Error('The operation was aborted.');
  err.name = 'AbortError';
  return err;
}

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) return Promise.reject(createAbortError());
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(createAbortError());
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

async function decompressGzipStream(
  stream: ReadableStream<Uint8Array>,
): Promise<Uint8Array> {
  if (typeof DecompressionStream !== 'function') {
    throw new Error('This browser does not support gzip DecompressionStream.');
  }
  // TS's DOM lib narrows ReadableStream.pipeThrough for Uint8Array<ArrayBufferLike>;
  // casting through TransformStream<BufferSource, Uint8Array> keeps zero-`any` safety.
  const decompressor = new DecompressionStream('gzip') as unknown as TransformStream<
    Uint8Array,
    Uint8Array
  >;
  const buffer = await new Response(stream.pipeThrough(decompressor)).arrayBuffer();
  return new Uint8Array(buffer);
}

/**
 * Fetches `/sites/bodyguide/body.bin` with byte-level progress tracking and
 * magic-byte gzip detection so servers sending `Content-Encoding: gzip`
 * (pre-decompressed by `fetch`) never trigger a double-decompression error.
 */
async function fetchAndDecompressBody(
  url: string,
  expectedGzipBytes: number,
  expectedRawBytes: number,
  onProgress?: (pct: number, label: string) => void,
  signal?: AbortSignal,
): Promise<Uint8Array> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Failed to fetch anatomy binary (${response.status}).`);
  }

  const contentLengthHeader = response.headers.get('content-length');
  const contentEncoding = (response.headers.get('content-encoding') ?? '').toLowerCase();
  const parsedLength = contentLengthHeader ? Number.parseInt(contentLengthHeader, 10) : NaN;
  const hasWireLength = Number.isFinite(parsedLength) && parsedLength > 0;

  const report = (ratio: number) => {
    const pct = Math.min(100, Math.max(0, Math.round(ratio * 100)));
    onProgress?.(pct, 'Loading your body');
  };

  if (!response.body) {
    const raw = new Uint8Array(await response.arrayBuffer());
    report(1);
    if (!isGzipMagic(raw)) return raw;
    const oneShot = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(raw);
        controller.close();
      },
    });
    return decompressGzipStream(oneShot);
  }

  const reader = response.body.getReader();
  const initialChunks: Uint8Array[] = [];
  let initialLength = 0;

  const onAbort = () => {
    void reader.cancel().catch(() => undefined);
  };
  signal?.addEventListener('abort', onAbort, { once: true });

  try {
    // Buffer up to 2 bytes first so we can reliably inspect gzip magic headers.
    while (initialLength < 2) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value && value.byteLength > 0) {
        initialChunks.push(value);
        initialLength += value.byteLength;
      }
    }

    if (signal?.aborted) {
      throw createAbortError();
    }

    const head = concatChunks(initialChunks, initialLength);
    const compressed = isGzipMagic(head);
    const totalBytes = compressed
      ? !contentEncoding.includes('gzip') && hasWireLength
        ? parsedLength
        : expectedGzipBytes
      : !contentEncoding && hasWireLength
        ? parsedLength
        : expectedRawBytes;

    let loadedBytes = initialLength;
    report(loadedBytes / totalBytes);

    const trackedStream = new ReadableStream<Uint8Array>({
      start(controller) {
        for (const chunk of initialChunks) {
          controller.enqueue(chunk);
        }
      },
      async pull(controller) {
        try {
          const { value, done } = await reader.read();
          if (done) {
            report(1);
            controller.close();
            return;
          }
          if (value && value.byteLength > 0) {
            loadedBytes += value.byteLength;
            report(loadedBytes / totalBytes);
            controller.enqueue(value);
          }
        } catch (err) {
          controller.error(err);
        }
      },
      cancel(reason) {
        return reader.cancel(reason);
      },
    });

    if (compressed) {
      return await decompressGzipStream(trackedStream);
    }
    const buffer = await new Response(trackedStream).arrayBuffer();
    return new Uint8Array(buffer);
  } finally {
    signal?.removeEventListener('abort', onAbort);
  }
}

function makeDataTexture(
  data: Float32Array | Uint8Array,
  width: number,
  type: THREE.TextureDataType,
): THREE.DataTexture {
  const texture = new THREE.DataTexture(data, width, 1, THREE.RGBAFormat, type);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Computes average vertex position within a 2D XY radius box (subsampled every 3rd vertex),
 * matching `centre()` in `source/app.js:67`.
 */
export function computeRegionCentre(
  layers: readonly LayerMeta[],
  partsList: ReadonlyArray<readonly [layerIndex: number, partIndex: number]>,
  box: { x: number; y: number; r: number },
): THREE.Vector3 | null {
  let sx = 0;
  let sy = 0;
  let sz = 0;
  let count = 0;

  for (const [li, k] of partsList) {
    const layer = layers[li];
    const start = layer.starts[k];
    const end = start + layer.counts[k];
    const positions = layer.positions;
    for (let q = start; q < end; q += 3) {
      const x = positions[q * 3];
      const y = positions[q * 3 + 1];
      const z = positions[q * 3 + 2];
      if (Math.hypot(x - box.x, y - box.y) > box.r) continue;
      sx += x;
      sy += y;
      sz += z;
      count++;
    }
  }

  return count > 0 ? new THREE.Vector3(sx / count, sy / count, sz / count) : null;
}

/**
 * Returns the vertex closest to a part group's centroid (with Z weighted by `0.35`),
 * so callout dots always attach directly onto visible geometry (`source/app.js:69`).
 */
export function findAnchorSpot(
  layers: readonly LayerMeta[],
  partsList: ReadonlyArray<readonly [layerIndex: number, partIndex: number]>,
  box: { x: number; y: number; r: number },
): THREE.Vector3 | null {
  const center = computeRegionCentre(layers, partsList, box);
  if (!center) return null;

  let bestLayer: LayerMeta | null = null;
  let bestOffset = -1;
  let bestDist = 9;

  for (const [li, k] of partsList) {
    const layer = layers[li];
    const start = layer.starts[k];
    const end = start + layer.counts[k];
    const positions = layer.positions;
    for (let q = start; q < end; q += 2) {
      const offset = q * 3;
      const dist = Math.hypot(
        positions[offset] - center.x,
        positions[offset + 1] - center.y,
        (positions[offset + 2] - center.z) * 0.35,
      );
      if (dist < bestDist) {
        bestDist = dist;
        bestOffset = offset;
        bestLayer = layer;
      }
    }
  }

  if (!bestLayer || bestOffset < 0) return null;
  return new THREE.Vector3(
    bestLayer.positions[bestOffset],
    bestLayer.positions[bestOffset + 1],
    bestLayer.positions[bestOffset + 2],
  );
}

/**
 * Finds all mesh part references matching a structure name regex (`source/app.js:66`).
 */
export function findMatchingParts(
  layers: readonly LayerMeta[],
  pattern: string,
  side: BodySide | null,
): Array<[layerIndex: number, partIndex: number]> {
  const regex = new RegExp(pattern);
  const out: Array<[number, number]> = [];
  layers.forEach((layer, li) => {
    if (li === 0) return;
    layer.names.forEach((name, k) => {
      if (regex.test(name) && (!side || !/\.[lr]$/.test(name) || name.endsWith(`.${side}`))) {
        out.push([li, k]);
      }
    });
  });
  return out;
}

function buildStructureTextures(
  layers: readonly LayerMeta[],
  totalStructures: number,
  colorRules: readonly EngineColorRule[],
): StructureTextures {
  const colorData = new Float32Array(totalStructures * 4);
  const axisData = new Float32Array(totalStructures * 4);
  const stateData = new Uint8Array(totalStructures * 4);

  const skinRgb = hexToRgb(SKIN_HEX);
  const nerveRgb = hexToRgb(NERVE_HEX);
  const muscleBaseRgb = hexToRgb(MUSCLE_HEX);
  const tendonRgb = hexToRgb(TENDON_HEX);

  layers.forEach((layer, li) => {
    layer.names.forEach((name, k) => {
      const texOffset = (layer.base + k) * 4;
      let rgb: [number, number, number];

      if (li === 1) {
        const variation = (Math.sin(k * 12.9898) * 43758.5) % 1;
        if (TENDON_REGEX.test(name)) {
          rgb = tendonRgb;
        } else {
          rgb = [
            muscleBaseRgb[0] * (1 + variation * MUSCLE_TINT_WEIGHTS[0]),
            muscleBaseRgb[1] * (1 + variation * MUSCLE_TINT_WEIGHTS[1]),
            muscleBaseRgb[2] * (1 + variation * MUSCLE_TINT_WEIGHTS[2]),
          ];
        }

        // Principal muscle fiber axis via 24-iteration power method on covariance matrix Q.
        const start = layer.starts[k];
        const count = layer.counts[k];
        const positions = layer.positions;

        if (count > 0) {
          let cx = 0;
          let cy = 0;
          let cz = 0;
          for (let q = start; q < start + count; q++) {
            cx += positions[q * 3] / count;
            cy += positions[q * 3 + 1] / count;
            cz += positions[q * 3 + 2] / count;
          }

          let q00 = 0;
          let q01 = 0;
          let q02 = 0;
          let q11 = 0;
          let q12 = 0;
          let q22 = 0;
          for (let q = start; q < start + count; q++) {
            const x = positions[q * 3] - cx;
            const y = positions[q * 3 + 1] - cy;
            const z = positions[q * 3 + 2] - cz;
            q00 += x * x;
            q01 += x * y;
            q02 += x * z;
            q11 += y * y;
            q12 += y * z;
            q22 += z * z;
          }

          let vx = 0.3;
          let vy = 1;
          let vz = 0.2;
          for (let iter = 0; iter < 24; iter++) {
            const wx = q00 * vx + q01 * vy + q02 * vz;
            const wy = q01 * vx + q11 * vy + q12 * vz;
            const wz = q02 * vx + q12 * vy + q22 * vz;
            const len = Math.hypot(wx, wy, wz) || 1;
            vx = wx / len;
            vy = wy / len;
            vz = wz / len;
          }

          axisData[texOffset] = vx;
          axisData[texOffset + 1] = vy;
          axisData[texOffset + 2] = vz;
        } else {
          axisData[texOffset + 1] = 1;
        }
      } else if (li === 3) {
        rgb = nerveRgb;
      } else if (li === 0) {
        rgb = skinRgb;
      } else {
        const match = colorRules.find(([rx]) => rx.test(name));
        rgb = hexToRgb(match ? match[1] : DEFAULT_BONE_HEX);
      }

      colorData[texOffset] = rgb[0];
      colorData[texOffset + 1] = rgb[1];
      colorData[texOffset + 2] = rgb[2];
      colorData[texOffset + 3] = 0;
    });
  });

  return {
    colorTexture: makeDataTexture(colorData, totalStructures, THREE.FloatType),
    axisTexture: makeDataTexture(axisData, totalStructures, THREE.FloatType),
    stateTexture: makeDataTexture(stateData, totalStructures, THREE.UnsignedByteType),
    stateData,
  };
}

function decodeLayers(bytes: Uint8Array, header: RawBodyHeader, payloadOffset: number): {
  layers: LayerMeta[];
  totalStructures: number;
} {
  let base = 0;
  const layers: LayerMeta[] = [];

  for (const raw of header.L) {
    const N = raw.nv;
    const positions = new Float32Array(N * 3);
    const pStart = payloadOffset + raw.p;

    // Planar zigzag-encoded 24-bit vertex coordinates with Z-up -> Y-up axis swap:
    // (x, y, z) -> (x, z - 0.86, -y).
    for (let a = 0; a < 3; a++) {
      let sum = 0;
      for (let i = 0; i < N; i++) {
        const j = pStart + a * N + i;
        const k = bytes[j] | (bytes[j + 3 * N] << 8) | (bytes[j + 6 * N] << 16);
        sum += (k >>> 1) ^ -(k & 1);
        const value = (sum / 65535) * header.sp + header.lo[a];
        if (a === 0) {
          positions[i * 3] = value;
        } else if (a === 1) {
          positions[i * 3 + 2] = -value;
        } else {
          positions[i * 3 + 1] = value - 0.86;
        }
      }
    }

    // High-water-mark decoded 24-bit planar triangle indices.
    const M = raw.nf * 3;
    const indices = new Uint32Array(M);
    const iStart = payloadOffset + raw.i;
    let hi = 0;
    for (let i = 0; i < M; i++) {
      const k = bytes[iStart + i] | (bytes[iStart + M + i] << 8) | (bytes[iStart + 2 * M + i] << 16);
      const index = hi - k;
      indices[i] = index;
      if (index === hi) hi++;
    }

    const structureIds = new Float32Array(N);
    const starts: number[] = [];
    let cursor = 0;
    raw.cn.forEach((count, k) => {
      starts.push(cursor);
      structureIds.fill(base + k, cursor, cursor + count);
      cursor += count;
    });

    const ao = bytes.slice(payloadOffset + raw.a, payloadOffset + raw.a + N);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('sid', new THREE.BufferAttribute(structureIds, 1));
    geometry.setAttribute('ao', new THREE.BufferAttribute(ao, 1, true));
    geometry.setIndex(new THREE.BufferAttribute(indices, 1));
    geometry.computeVertexNormals();

    layers.push({
      key: raw.k ?? String(layers.length),
      vertexCount: N,
      faceCount: raw.nf,
      names: raw.names,
      counts: raw.cn,
      starts,
      base,
      regions: raw.reg,
      regionIndices:
        raw.r != null ? bytes.slice(payloadOffset + raw.r, payloadOffset + raw.r + N) : undefined,
      positions,
      geometry,
    });

    base += raw.cn.length;
  }

  return { layers, totalStructures: base };
}

function buildLookups(
  layers: readonly LayerMeta[],
  config: EngineConfig,
): {
  skinRegionLookup: Array<[key: string, side: BodySide]>;
  ownership: Record<'m' | 'o', Array<string | undefined>>;
  placeMeta: Record<string, PlaceRuntimeMeta>;
} {
  const painMatchers = config.groups.p
    .map((key) => {
      const place = config.places[key];
      return place?.r ? ([key, new RegExp(place.r, 'i')] as const) : null;
    })
    .filter((entry): entry is readonly [string, RegExp] => entry !== null);

  const skinRegions = layers[0]?.regions ?? [];
  const skinRegionLookup: Array<[string, BodySide]> = skinRegions.map((name) => {
    const matched = painMatchers.find(([, rx]) => rx.test(name));
    const sideChar = name.slice(-1);
    const side: BodySide = sideChar === 'r' ? 'r' : 'l';
    return [matched ? matched[0] : 'hip', side];
  });

  const ownership: Record<'m' | 'o', Array<string | undefined>> = { m: [], o: [] };
  const placeMeta: Record<string, PlaceRuntimeMeta> = {};

  for (const key of config.groups.p) {
    const place = config.places[key];
    if (place) {
      placeMeta[key] = {
        ids: [],
        mid: null,
        at: place.at ?? [0, 1.0],
      };
    }
  }

  for (const groupKey of ['m', 'o'] as const) {
    const targetLayer = groupKey === 'm' ? 1 : 2;
    for (const key of config.groups[groupKey]) {
      const place = config.places[key];
      if (!place) continue;

      const pattern =
        place.m ||
        place.s
          .map((spec) => spec[0])
          .filter((expr) => expr[0] !== '!')
          .join('|');
      const rx = new RegExp(pattern);
      const ids: Array<[number, number]> = [];

      layers.forEach((layer, j) => {
        if (j === 0) return;
        layer.names.forEach((name, q) => {
          if (
            rx.test(name) &&
            (j === targetLayer || Boolean(place.show) || (key === 'o_nerves' && j === 3))
          ) {
            ids.push([j, q]);
            if (j === targetLayer && !ownership[groupKey][q]) {
              ownership[groupKey][q] = key;
            }
          }
        });
      });

      const nonRightIds = ids.filter(([j, q]) => !/\.r$/.test(layers[j].names[q]));
      const mid = computeRegionCentre(layers, nonRightIds, { x: 0, y: 0, r: 9 });
      const fallbackCenter = place.at
        ? null
        : computeRegionCentre(layers, ids, { x: 0, y: 0, r: 9 });
      const at: readonly [number, number] =
        place.at ?? (fallbackCenter ? [fallbackCenter.x, fallbackCenter.y + 0.86] : [0, 1.0]);

      placeMeta[key] = { ids, mid, at };
    }
  }

  return { skinRegionLookup, ownership, placeMeta };
}

/**
 * Loads, decompresses, decodes, and prepares the 4-layer Three.js anatomy model
 * and RGBA lookup textures without mutating caller configuration objects.
 */
export async function loadAnatomyModel(
  config: EngineConfig,
  onProgress?: (pct: number, label: string) => void,
  signal?: AbortSignal,
): Promise<LoadedModel> {
  const bytes = await fetchAndDecompressBody(
    config.bodyUrl ?? DEFAULT_BODY_URL,
    config.expectedGzipBytes ?? DEFAULT_GZIP_BYTES,
    config.expectedRawBytes ?? DEFAULT_RAW_BYTES,
    onProgress,
    signal,
  );

  // Brief yield lets the browser paint 100% progress before synchronous decode.
  await delay(60, signal);

  if (bytes.byteLength < 4) {
    throw new Error('Anatomy binary header is truncated.');
  }

  const headerLength = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(
    0,
    true,
  );
  if (bytes.byteLength < 4 + headerLength) {
    throw new Error('Anatomy binary JSON header is truncated.');
  }

  const headerJson = new TextDecoder().decode(bytes.subarray(4, 4 + headerLength));
  const header = JSON.parse(headerJson) as RawBodyHeader;
  const payloadOffset = 4 + headerLength;

  const { layers, totalStructures } = decodeLayers(bytes, header, payloadOffset);
  const textures = buildStructureTextures(layers, totalStructures, config.colorRules);
  const { skinRegionLookup, ownership, placeMeta } = buildLookups(layers, config);

  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    for (const layer of layers) {
      layer.geometry.dispose();
    }
    textures.colorTexture.dispose();
    textures.axisTexture.dispose();
    textures.stateTexture.dispose();
  };

  if (signal?.aborted) {
    dispose();
    throw createAbortError();
  }

  return {
    lo: header.lo,
    sp: header.sp,
    totalStructures,
    layers,
    skinRegionLookup,
    ownership,
    placeMeta,
    textures,
    dispose,
  };
}
