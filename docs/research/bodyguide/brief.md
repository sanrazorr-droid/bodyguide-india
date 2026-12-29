# Bodyguide (`https://bodyguide.tech/`) — Source Extraction & Engineering Brief

> Extracted 2026-12-29 from live `https://bodyguide.tech/` (served by GitHub Pages, `last-modified: Tue, 29 Dec 2026 02:06:38 GMT`, backed by `GalianoAI/bodyguide@6ef8ac721a41c05a4d579177af356dc1c6347d54`). Raw reference snapshots are saved in `docs/research/bodyguide/source/` (reference only — do NOT import from `src/`).

## 1. Gate & Data Availability Finding (Critical)

- **ALL 56 guides are 100% publicly served directly in client JavaScript** — zero backend API, zero server-side auth, zero paywall, zero CAPTCHA:
  - **15 Pain guides** (`g: 'p'`): `PLACES` metadata in `places.js` (lines 6–20), full guide for `back` in `GUIDE.back` (`places.js:23–28`), remaining 14 in `PAIN` (`guides.js:148–162`).
  - **18 Muscle guides** (`g: 'm'`): `MUS` in `guides.js:104–122`.
  - **23 Organ guides** (`g: 'o'`): `ORG` in `guides.js:123–146`.
  - **Total: 15 + 18 + 23 = 56 guides**, plus `EX` (90 exercise entries, 89 used & downloaded as `.webp`) and `SRC` (67 citation entries).
- **The X-post copy-paste link gate is strictly client-side cosmetic UI**:
  - `places.js:3`: `const GATE=new URLSearchParams(location.search).get('gate')||'link',ME='Gal1an0',POST='';`
  - `app.js:5–18`: checks `localStorage.bodyguide == 'open'`, opens `<dialog id="ga">` asking the visitor to paste any `x.com/.../status/...` link and click "Follow @Gal1an0", then sets `localStorage.bodyguide='open'`. Even the source comment notes `'false = everything is open.'`
- **Clone target behavior**: remove the X-post link gate completely (default all 56 guides open immediately; clicking any part or chip opens the full guide directly with zero modal/link gate; header button can show `"All guides open"` as a calm static pill/badge or jump/toggle without prompting for X links). Note: keep `dialog#ga` styling documented only for reference; do not recreate the X gate.
- **No external routes**: `bodyguide.tech` is a single-page application (`/`). All state transitions (mode switch `p`/`m`/`o`, selecting any of the 56 places, equipment filter `a`/`h`/`d`/`g`, cross-guide links) happen in-place on `/`.

## 2. Three.js Package & Rendering Architecture

- **Exact Three.js version**: **r180** (`three@0.180.0` — verified `const t="180"` in `source/three.core.min.js`). Install `three@0.180.0` (and `@types/three`) via npm instead of loading the vendored CDN/static minified files.
- **Renderer setup** (`app.js:45–47, 108`):
  - `WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })`
  - `setClearAlpha(0)`, `outputColorSpace = THREE.LinearSRGBColorSpace` (gamma is applied manually inside the fragment shader: `pow(clamp(o, 0., 1.), vec3(1./2.2))`!)
  - `DP = Math.min(devicePixelRatio || 1, 2)`
  - Adaptive DPR downscaling (`app.js:107`): when `age > 3 && DP > 1`, track EMA frame delta `sl = sl * 0.97 + dt * 0.03`; if `sl > 0.024`, reset `sl = 0.016`, step `DP = Math.max(1, DP - 0.5)`, and resize renderer. Always re-render immediately after `setPixelRatio`/`setSize` because resizing clears the canvas.
- **Scene & Camera** (`app.js:46, 71–72, 101`):
  - `Scene` containing one root `Group` (`G`) rotated by `G.rotation.y = yaw`.
  - `PerspectiveCamera(20, W/H, 0.2, 20)`.
  - Resting `view.z = full() = phone() ? 2.95 : 1.93` (initial state before first `full()` call was `1.86`, immediately overwritten to `full()`).
  - Distance: `di = view.z / 2 / Math.tan(cam.fov * Math.PI / 360)`.
  - Camera position: `(foc * v.x, view.y + (1 - foc) * (phone() ? 0.10 : -0.012), di)` looking at `(cx, cam.position.y, 0)`.
  - Asymmetric framing via `cam.setViewOffset(W, H, sx, sy, W, H)`:
    - Desktop: `sx = shift * W * 0.078`, `sy = 0` (shifts body left to clear right `#pn` drawer)
    - Mobile (`<=820px`): `sx = -shift * W * 0.13`, `sy = shift * H * 0.24` (shifts body up to clear bottom sheet)
- **`body.bin` binary format** (`app.js:22–26`):
  - Served locally from `/sites/bodyguide/body.bin` (3,132,939 bytes gzip; 9,350,801 bytes decompressed via `DecompressionStream('gzip')`). Keep the fallback/local fetch clean; we own the file locally so no jsDelivr dependency is needed (while preserving full attribution).
  - Byte layout after gzip decompression:
    - `0..4`: `uint32 LE` JSON header length `n`
    - `4..4+n`: UTF-8 JSON `{ lo: [-0.36, -0.16, -0.01], sp: 1.74, L: [...] }`
    - `o = 4 + n`: binary payload base
    - Per layer `L` (4 layers, `renderOrder = 3 - i`):
      - **Layer 0** (skin): `nv=61163`, `nf=121981`, `names=1`, `reg=252` (skin region lookup table), `r` byte array (per-vertex region index)
      - **Layer 1** (muscles): `nv=100542`, `nf=200478`, `names=401`
      - **Layer 2** (organs + skeleton/cartilage/vessels/brain/eyes/teeth/ligaments): `nv=146113`, `nf=288733`, `names=506`
      - **Layer 3** (nerves): `nv=25339`, `nf=46120`, `names=159`
      - Total: **333,157 vertices, 657,312 triangles, 1,067 named structures**
    - Vertex positions: 3 planar axes (`a = 0,1,2`), each `N` vertices split across 3 byte-planes (`b[j] | b[j+3*N]<<8 | b[j+6*N]<<16`), zigzag-decoded (`s += (k>>>1) ^ -(k&1)`), scaled `s / 65535 * H.sp + H.lo[a]`, axis-swapped `(x, z - 0.86, -y)` to convert Z-up to Three.js Y-up centered vertically.
    - Indices: `M = nf * 3` planar 24-bit byte-planes (`b[q+i] | b[q+M+i]<<8 | b[q+2*M+i]<<16`), high-water-mark decoded (`x = hi - k; I[i] = x; if (x == hi) hi++`).
    - Per-vertex attributes: `ao` (`Uint8`, normalized), `sid` (`Float32`, global structure index `base + k`), plus `computeVertexNormals()`.
- **DataTexture lookup tables** (`app.js:29–31, 49–55`):
  - Width `H.n` (`1067`), height `1`, `RGBAFormat`:
    - `tC` (`FloatType`): base RGB color per structure (`li==0` skin `#EDEBE7`; `li==3` nerves `#F0C62E`; `li==1` muscles `#B23A30` with deterministic sine-hash lightness variation and `#E4D8C6` for aponeurosis/tendon/tract/ligament/tarsus/Linea/arch/fascia; `li==2` matched by `COL` regex table, fallback bone `#E8DCC4`).
    - `tA` (`FloatType`): principal muscle fiber axis per muscle structure computed via 24-iteration power method on the vertex covariance matrix `Q` (starting vector `[0.3, 1, 0.2]`).
    - `tS` (`UnsignedByteType`): state per structure — `.r` = highlight (`255`/`0`), `.g` = hidden (`255`/`0`).
  - Note: Check WebGL float-texture linear/nearest filter compatibility (`NearestFilter` default on `DataTexture` works cleanly in WebGL2).
- **Custom GLSL Shaders** (`app.js:32–43`, verbatim logic in `source/app.js`):
  - Uniforms: `uL` (`vec4`: lens x, y in physical px with Y flipped `(H-LY)*DP`, radius `* DP`, `DP`), `uX` (`vec2`: x-clip interval for side-specific pain guides, default `[-9, 9]`), `uF` (focus 0..1), `uK` (layer index 0..3), `uT` (age in seconds; `0` if reduced motion), `uMid` (`di + 0.012`), `uM` (`0`=pain, `1`=muscles, `2`=organs), `uW` (hover/tour highlight weight `0..0.85`), `uN` (`H.n`), `tC`, `tS`, `tA`.
  - Organic animated lens boundary wobble: `R = uL.z * (1. + 0.045 * sin(a * 3. + uT * 1.3) + 0.03 * sin(a * 5. - uT * 1.9))`.
  - Layer 0 (skin): discards fragments inside lens (`d < R && (near > .5 || uM > .5)`), paints crisp anatomical cut-edge rim transitioning off-white `vec3(.93,.92,.905)` to flesh-red `vec3(.80,.36,.31)` using `smoothstep(w*1.6, w*.6, d-R)` where `w = DP * 1.5`; back faces inside cut appear shadowed flesh `vec3(.50,.17,.15)*(.55+.45*ao)`.
  - Layer 1 (muscles): visible only inside lens (`d <= R + 3*DP`), discards inner aperture `r = R * mix(.60,.80,uF)` when `mode==p` and non-highlighted (x-ray cutaway to organs/bones), completely hidden when `mode==o` (`uM > 1.5`). Procedural 3D value noise (`ns()`) stretched along PCA fiber axis `vX` (`1500` & `520` freq) creates realistic muscle striations.
  - Layers 2 & 3 (organs/bones & nerves): visible inside lens; darkened rim shadow vignette, specular `sp = uK>2.5 ? .35 : .24`.
  - Highlighting: pulses gently at `sin(uT * 3.6)`; nerves flash yellow `vec3(1.,.80,.10)`, muscles brighten red-warm `c*1.05+vec3(.24,0,-.02)`, organs mix `vec3(.98,.20,.11)` at `0.5`. Unhighlighted structures desaturate slightly during focus (`uF`).
  - Lighting (in linear RGB `pow(c, 2.2)`): hemisphere ambient `mix((.17,.19,.23), (.44,.48,.54), N.y*.5+.5) * ao`, warm key `L1 = normalize(-.55,.75,.62)` `(.1, .95, .88) * .86`, cool rim `L2 = normalize(.9,.15,-.10)` `(.42,.55,.72) * .55`, Blinn-Phong specular (`pow(..., 42)`), Fresnel rim `pow(1-N·V, 3) * .20 * (.75,.88,1.)`, soft Reinhard compress `o / (1 + .16*o)`, sRGB encode `pow(clamp(o,0,1), 1/2.2)`.

## 3. CSS Design Tokens & Typography

Exact rules from `source/index.html:6–51`:

```css
@font-face {
  font-family: Archivo;
  src: url(/sites/bodyguide/archivo.woff);
  font-weight: 100 900;
  font-stretch: 62% 125%;
  font-display: block;
}
:root {
  --bg: #C7D1D9;
  --b2: #E4EAEE;
  --ink: #0E1318;
  --mu: #46525E;
  --rd: #D92B21;
  --ez: cubic-bezier(.2, .9, .25, 1);
}
```
- **Font verification**: `archivo.woff` is a true variable TrueType WOFF 1.0 font (144,056 bytes, 20 tables including `fvar`, `gvar`, `avar`, `HVAR`, `STAT`). Note: CSS uses `font-stretch` (`108%`, `110%`, `112%`, `115%`, `116%`, `118%`) and fractional weights (`520`, `560`, `660`, `680`, `700`, `720`, `780`, `800`, `820`, `830`, `850`, `860`, `880`, `890`, `900`) — load it directly via `@font-face` in CSS (NOT `next/font/google`, which may miss exact Archivo variable axis range/metrics).
- **Root background**: `radial-gradient(60% 70% at 50% 46%, var(--b2), var(--bg))`, `html, body { height: 100%; overflow: hidden }`, base font `500 17px/1.45 Archivo, Arial, sans-serif`, `-webkit-font-smoothing: antialiased`.
- **Focus ring**: `:focus-visible { outline: 3px solid #1B4FD8; outline-offset: 3px; border-radius: 8px }`.
- **Semantic alert surfaces**:
  - `.al.r` (red emergency): `background: #D92B21; color: #fff`
  - `.al.y` (yellow urgent): `background: #FFD23E; color: var(--ink)`
  - `.al.w` (neutral/book visit): `background: #E9EEF2; color: var(--ink)`
  - Borders inside `#pn`: `#DDE3E8` (`.toc`), `#E4E9ED` (`.g li`, `.xr`). Soft pill bg: `#EDF1F4`.

## 4. Layout Geometry, Z-Index Stack & Breakpoints

| Layer / Element | `z-index` | Desktop (`>=1181px`) | Tablet (`821–1180px`) | Mobile (`<=820px`) |
|---|---|---|---|---|
| `h1` split hero title (`Guide / to your` \| `body.`) | `1` | `inset: 0`, `--t: calc(13vh + 20px)`, `font-size: max(44px, min(calc((50vw - 18vh - 28px)/4.08), 25vh, calc((87vh - 330px)/1.9)))`, `.l` `right: calc(50% + 18vh)`, `.r` `left: calc(50% + 18vh); top: calc(var(--t) + .84em)`, color `--rd`, `font-weight: 900; font-stretch: 118%; letter-spacing: -.06em; line-height: .84` | Same | `font-size: 12.1vw`, `<br>` hidden, `.l` centered `top: 72px`, `.r` centered `font-size: 30vw; top: calc(72px + 11vw)` |
| `#ld` silhouette loader | `1` | `left: 50%; top: 5.43%; height: 89.6%; aspect-ratio: 351/1000; transform: translateX(-54.1%)` | Same | `top: 24.63%; height: 58.42%` |
| `#cv` WebGL canvas | `2` | `position: absolute; inset: 0; cursor: grab` (`.on`: `cursor: none`, `.fo`: `cursor: grab`), `touch-action: none` | Same | Same |
| `#sub` bottom-left tagline & credits | `3` | `left: 28px; bottom: 28px; width: min(330px, 27vw); font-size: 18px; line-height: 1.35` (`small`: `13.5px`, `--mu`) | Same | `display: none` |
| `#lt` loader status pill | `4` | `left: calc(50% + 18vh); top: 50.5%`, `font-size: 21px` | Same | `left: 50%; top: 51%; transform: translateX(-50%); font-size: 18px` |
| `#tip` hover/tour pill | `4` | White rounded `9px` pill, `font-size: 21px; font-weight: 800; font-stretch: 108%` (`small`: `14.5px; --mu`) | Clamped `yy >= 132px` | `font-size: 18px` |
| `#lb` leader-line callouts | `4` | `div`: `left: 22px; width: 206px; bg: #fffffff0; radius: 10px; 19px/1.12` + `small 14.5px`; SVG `stroke: #0E1318 1.6px`, circle `r=6.5` fill `--rd` stroke `#fff 2.5px`; stacked at `y0 = H * (.24 + j * .23)` | Same | `div`: `left: 14px; width: 128px; font-size: 14px`, transparent bg with `box-decoration-break: clone` white highlight on `<b>`; `<small>` hidden; `y0 = 90 + j * 76` |
| `#ch` bottom-right chips | `5` | `right: 28px; bottom: 28px; width: min(430px, 31vw)`, wrapped right-aligned buttons `7px 11px; 14.5px` | Same | `left: 0; right: 0; bottom: 16px; width: auto`, single horizontal scrollable row (`flex-wrap: nowrap; scrollbar-width: none; padding: 4px 16px`), `<p>` hidden, buttons `12px 15px` |
| `header` (`lg`, `#tb` mode tabs, `#op` status/button) | `6` | `padding: 18px 28px`; `.lg` `27px / 880 / 115% / -.05em`, icon `36×36`; `#tb` inline flex right-aligned (`margin: 0 10px 0 auto`), buttons `18px / 800 / -.02em` | `#tb` `position: absolute; right: 28px; top: 76px; margin: 0` | `header`: `padding: 14px 16px`; `#tb`: `position: fixed; left: 16px; right: 16px; bottom: 78px; margin: 0`, equal flex buttons `17px` |
| `#pn` slide-in guide drawer | `7` | Right drawer `width: min(460px, 37vw); padding: 30px 32px 40px; transform: translateX(102%)` | Same | Bottom sheet `top: auto; left: 0; width: auto; height: 56%; border-radius: 18px 18px 0 0; transform: translateY(102%); padding: 18px 20px 34px` |

## 5. Exact Animations, Transitions & Motion Rules

1. **SVG Silhouette Body-Fill Loader (`#ld`)**:
   - Two identical inline `<svg viewBox="0 0 351 1000">` paths (2,482-char anatomical outline path in `source/index.html:54`). Base path fill `#0E131814`. Overlay inside `<i>` has `fill: var(--rd)` and `clip-path: inset(calc(100% - var(--p, 0%)) 0 0 0); transition: clip-path .35s linear`.
   - Progress updates per chunk in `TransformStream` reading `body.bin` (`BT = 3132939`). Note: in live `app.js:20`, `SIGN=0` suppresses `.ldg` class on `body` during load unless enabled or an error occurs (`.bad`); consider keeping `.ldg` visible during load (`SIGN=1`) for exact visual feedback — or check live screenshot behavior first!
2. **Opening Lens Boom (`app.js:104`)**:
   - Over `age` `0.5s → 2.0s`: `boom = Math.pow(1 - cl((age - 0.5) / 1.5), 3) * H * 1.1` expands the x-ray lens radius from full-body down to the cursor/tour radius (disabled when `prefers-reduced-motion: reduce`).
3. **Hero Split Title Focus Transition (`index.html:15–17`)**:
   - When `.fo` is added to `body`: `h1` fades (`opacity .5s`) and `.l` slides left (`translateX(-12vw)`, `transform .8s cubic-bezier(.2,.9,.25,1)`). `#sub`, `#ch`, `#tb`, `#tip` fade out (`opacity .4s`).
4. **2-Frame Exercise Sprite Loop (`index.html:40`, `51`)**:
   - `@keyframes two { 0%, 100% { background-position: 0 0 } 50% { background-position: 100% 0 } }`
   - `.ex`: `width: 132px; aspect-ratio: 350/316; background-size: 200% 100%; background-repeat: no-repeat; animation: two 1.7s steps(1) infinite`.
   - Inside `.pv` preview strip: `display: flex; gap: 6px; margin-top: 20px`, `.pv .ex { flex: 1; width: 0 }`.
   - Under `prefers-reduced-motion: reduce`: animations disabled, `.ex` shows both frames side by side (`width: 200px; aspect-ratio: 700/316; background-size: 100% 100%`).
5. **Camera Orbit, Drag, Wheel, Keyboard & Lerps (`app.js:93–104`)**:
   - Exponential damping: camera `foc`/`view`/`yaw`/`shift`: `k = 1 - exp(-dt * 5.2)` (`60` if RM); hover weight `uW`: `ks = 1 - exp(-dt * 9)`; lens center `LX/LY`: `kl = 1 - exp(-dt * (man ? 26 : 7))`; lens radius `LR`: `4.5` in pain mode, `2.2` in muscle/organ mode (`60` if RM).
   - Initial `yaw = -0.5` rad (~`-28.6°`). Auto-rotation after `1800ms` idle (not focused, not RM): `+0.34 rad/s` (or tracks hovered muscle/organ yaw at `2.6 rad/s`).
   - While focused (`cur != null`): gentle breathing sway `ty + Math.sin(age * 0.5) * 0.10`.
   - Drag: `yaw += dx * 0.0085`, momentum `vyaw = dx * 0.5`, decayed `vyaw *= Math.exp(-dt * 3)`. Tap threshold `< 7px` movement.
   - Wheel (when unfocused): `yaw += e.deltaY * 0.0012` (`passive: true`).
   - Keyboard: `Escape` returns home; `ArrowLeft`/`ArrowRight` on focused canvas sets `vyaw = ±3`.
6. **Auto-Tour Lens (`app.js:73–74, 103`)**:
   - Cycles every `1700ms` when not hovering/touching for `>1800ms` and not focused. Per stop: holds `42%` (`714ms`), glides `58%` (`986ms`) with smoothstep `s*s*(3-2*s)`.
   - Stops: Pain `TOUR = ['chest','belly','knee','shoulder','back','head','hip','foot']`, Muscles `TM = ['m_chest','m_biceps','m_abs','m_quads','m_shins','m_glutes','m_lats','m_traps']`, Organs `TO = ['o_heart','o_brain','o_lungs','o_liver','o_kidneys','o_stomach','o_largebowel','o_bladder']`.
7. **Tooltip Pill `#tip` (`app.js:105`)**:
   - Visible when `over && !cur && age > 1.8`. Shows place name + mode-specific subtitle when manual pointer hovering (`'Tap to see why it hurts'`, `'Tap for the exercises'`, `'Tap to look inside'`). Dynamically positioned left/right of lens (`lr + 16px`) avoiding edges and tablet `#tb` band (`yy >= 132`).
8. **Drawer `#pn` & Leader-Line Callouts `#lb` (`index.html:29–32`, `app.js:80, 106`)**:
   - `go(k, s)` sets `.fo`, waits `520ms` (`0ms` if RM) before adding `.in` (slides `#pn` in over `.7s var(--ez)` and fades `#lb` in over `.4s`).
   - Note: `#lb` SVG path recomputes every frame while `cur && foc > 0.5`: sorts callout target points by screen Y, stacks cards at `y0`, draws orthogonal horizontal stub (`H min(px-24, x0 + (phone?16:46))` if `px > x0 + 34`) then diagonal `L px py` ending in a `6.5px` red dot with `2.5px` white border.
9. **Focus Checkmark `@keyframes ck` (`index.html:45`)**:
   - Belonged to the removed X-post gate modal (`stroke-dasharray: 50; animation: ck .45s .1s both ease-out`). Not needed once guides are unlocked.

## 6. Key Interactions & Edge Cases

- **Skin raycast (`hit`, `app.js:75`)**: intersects skin mesh `H.L[0].m`, reads region ID from `H.L[0].R[r.face.a]`, maps via `regZ` (`places.js` regex `p.r` + trailing side char `'l'`/`'r'`). Special rule: `if (z == 'upback' && r.point.y < 0.30) z = 'back'`.
- **Muscle/Organ raycast (`hit2`, `app.js:76–77`)**: skips hidden structures (`St[(base+q)*4+1] != 0`). For `m_obliques`, points within `|l.x| < 0.058 && l.z > 0` remap to `m_abs`. Falls back to nearest muscle centroid. For organs, snaps within `60px` (`46px` mobile) in screen space to non-structural organ centroids (excluding `o_bones`, `o_nerves`, `o_vessels`).
- **Special `flags(k)` visibility rules (`app.js:62`)**:
  - `mode=='m'`: hides nerves (`li==3`) and internal organs (`ORGN` regex in `li==2`); hovering `m_abs` dynamically hides external oblique (`p.hide`).
  - `mode=='o'`: hides nerves (except `o_nerves`), hides rib cage/skull/clavicle/scapula/diaphragm (`CAGE`) and arm/hand bones unless overridden by `p.show` (`o_bones`), `p.ribs` (`o_heart`), `o_diaphragm`, or `o_vessels`.
- **Mode chips (`#ch`)**: displays ALL 15 pain / 18 muscle / 23 organ chips (note `CHIPS` in `places.js:21` is unused by `app.js:91`; `app.js` renders `GR[mode]`). Hovering a chip in muscle/organ mode highlights its 3D structure live.
- **Equipment filter (`.fl button`)**: `All` / `At home` (`h`) / `Dumbbells` (`d`) / `Gym` (`g`) — only shows categories present in the active muscle's `ex` array.
- **Unused asset `034`**: `EX['034']` (`Cable turn-in`) is defined in `guides.js:26` but referenced by **zero** muscle guides and returns **HTTP 404** on `bodyguide.tech`. Do not try to render it; safely omit or keep noted.
- **Inline brand/UI SVGs**:
  - Logo / favicon (`index.html:2, 56`): `40×40` rounded rect `rx=10` fill `#D92B21`, white stick figure (`circle cx=20 cy=9.5 r=4`, `path d="M9.5 17.5H30.5M20 17.5V24M16.8 34V24H23.2V34"` stroke `#fff` width `4.2` round).
  - Body silhouette loader SVG (`index.html:54`): copy exact `<path d="...">` from `docs/research/bodyguide/source/index.html:54`.

## 7. Attribution & Licensing (Required!)

Per `GalianoAI/bodyguide@6ef8ac721a41c05a4d579177af356dc1c6347d54/README.md`:
- **bodyguide site**: CC BY-SA 4.0 (preserve attribution and ShareAlike license notice since we adapt the content with Indian emergency helplines and unlocked access).
- **3D body model (`body.bin`)**: [Z-Anatomy](https://www.z-anatomy.com) (CC BY-SA 4.0), based on BodyParts3D, The Database Center for Life Science (CC BY 4.0). Modified: simplified, repaired, recoloured, some organs rebuilt.
- **Exercise drawings (`*.webp`)**: [Everkinetic](https://github.com/everkinetic/data) by Greg Priday (CC BY-SA 4.0). Modified: cropped and recoloured.
- **3D engine**: Three.js r180 (MIT).
- **Font**: Archivo (SIL Open Font License 1.1).
- **Health facts**: NHS, NHS inform, US National Eye Institute, Chartered Society of Physiotherapy (linked per guide).
