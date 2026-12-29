# Bodyguide — Complete Asset Map & Verification

All runtime assets are downloaded into `/home/antigravity/bodyguide-clone/public/sites/bodyguide/` (served at `/sites/bodyguide/<file>`). Reference source snapshots live in `/home/antigravity/bodyguide-clone/docs/research/bodyguide/source/` (NOT imported in `src/`).

## Totals

- **Runtime assets in `public/sites/bodyguide/`**: **92 files**, **4,623,095 bytes (4.41 MiB)**
  - `body.bin`: 1 file, 3,132,939 bytes
  - `archivo.woff`: 1 file, 144,056 bytes
  - `card.jpg`: 1 file, 70,680 bytes
  - Exercise sprite sheets (`*.webp`): 89 files, 1,275,420 bytes (1,245.5 KiB)
- **Missing / 404 on source**: `034.webp` (HTTP 404; `EX['034']` "Cable turn-in" is unused in all 18 muscle guides), `robots.txt` (HTTP 404), `sitemap.xml` (HTTP 404).

## Core Runtime Assets

| Source URL | Local Path | Bytes | Format / Magic / Dimensions | SHA-256 / Notes | License & Attribution |
|---|---|---|---|---|---|
| `https://cdn.jsdelivr.net/gh/GalianoAI/bodyguide@6ef8ac721a41c05a4d579177af356dc1c6347d54/body.bin` | `public/sites/bodyguide/body.bin` | `3,132,939` | Gzip (`1f8b0800`), `application/octet-stream`; decompresses to `9,350,801` bytes (4 layers, 333,157 verts, 657,312 tris, 1,067 structures) | `sha256:a3482dd732aa0069b3bc524c5aff7671eb119e523ec6f3dd03036658a1b756d7` (`sp: 1.74, lo: [-0.36, -0.16, -0.01]`) | Z-Anatomy (CC BY-SA 4.0) / BodyParts3D, DBCLS (CC BY 4.0) — modified by GalianoAI/bodyguide |
| `https://bodyguide.tech/archivo.woff` | `public/sites/bodyguide/archivo.woff` | `144,056` | WOFF 1.0 (`wOFF`, flavor `0x10000`), `font/woff`; 20 tables incl. `fvar`, `gvar`, `avar`, `HVAR`, `STAT` (variable weight `100–900`, width `62%–125%`) | `sha256:9585a1125e5df5c2ba0516ce83f8ccb3039503ab1fdfd503be9cf64e4ab20b1f` | Archivo (SIL Open Font License 1.1) |
| `https://bodyguide.tech/card.jpg` | `public/sites/bodyguide/card.jpg` | `70,680` | JPEG (`ffd8ffe0`), `image/jpeg`, `1200×630` | `sha256:d13a31f83adb799063239a3a5121b5069eb4d8af19a538c6a216d517de7a0ab2` | GalianoAI/bodyguide (CC BY-SA 4.0) |
| Inline `data:image/svg+xml` (`index.html:2`, `56`) | Inline in component/layout | ~300 | SVG `viewBox="0 0 40 40"` | Brand mark & favicon | GalianoAI/bodyguide (CC BY-SA 4.0) |
| Inline `<svg viewBox="0 0 351 1000">` (`index.html:54`) | Inline in loader component | ~5,063 | SVG path (2,482 chars, duplicated inside base + red clipped `<i>`) | Body-fill loader silhouette | GalianoAI/bodyguide (CC BY-SA 4.0) |

## Exercise Sprite Sheets (`89` files, all valid RIFF/VP8X WebP, all `700×316`)

Each file is a horizontal 2-frame sprite sheet (`350×316` left frame + `350×316` right frame) animated via CSS `@keyframes two` (`background-size: 200% 100%; animation: two 1.7s steps(1) infinite`).

- **Source URL pattern**: `https://bodyguide.tech/<id>.webp`
- **Local path pattern**: `public/sites/bodyguide/<id>.webp` (served at `/sites/bodyguide/<id>.webp`)
- **Format / Magic**: All 89 verified `RIFF....WEBPVP8X`, dimensions `700×316`
- **Combined size**: `1,275,420` bytes (`1,245.5 KiB`)
- **License**: [Everkinetic](https://github.com/everkinetic/data) by Greg Priday (**CC BY-SA 4.0**), cropped & recoloured.
- **Complete ID list (89 downloaded, all used by `MUS`)**:
  `001`, `002`, `005`, `018`, `019`, `020`, `021`, `025`, `026`, `027`, `028`, `030`, `032`, `033`, `035`, `037`, `042`, `048`, `054`, `055`, `056`, `075`, `077`, `080`, `086`, `087`, `092`, `095`, `098`, `099`, `101`, `103`, `104`, `105`, `107`, `109`, `111`, `112`, `113`, `115`, `116`, `117`, `118`, `119`, `120`, `121`, `122`, `127`, `129`, `130`, `135`, `137`, `142`, `152`, `155`, `156`, `157`, `160`, `162`, `180`, `188`, `192`, `199`, `202`, `204`, `206`, `208`, `211`, `220`, `224`, `227`, `239`, `241`, `251`, `257`, `261`, `270`, `274`, `275`, `276`, `280`, `284`, `286`, `287`, `289`, `291`, `293`, `294`, `296`
- **Unused / HTTP 404 (excluded)**: `034` (`Cable turn-in`) — listed in `EX` (`guides.js:26`) but not referenced in any of the 18 muscle guides and returns HTTP 404 from `https://bodyguide.tech/034.webp` and `https://bodyguide.tech/ex/034.webp`.

## Reference-Only Source Snapshots (`docs/research/bodyguide/source/`)

Do NOT copy or bundle these directly into `src/` (install `three@0.180.0` via npm instead).

| Source URL | Saved Path | Bytes | Purpose |
|---|---|---|---|
| `https://bodyguide.tech/` | `source/index.html` (+ `.headers.txt`) | `19,635` | HTML, CSS variables/rules, inline SVG logo & loader path |
| `https://bodyguide.tech/places.js?v=8` | `source/places.js` (+ `.headers.txt`) | `9,680` | 15 pain zones, `GUIDE.back`, gate config (`GATE`/`ME`/`POST`) |
| `https://bodyguide.tech/guides.js?v=8` | `source/guides.js` (+ `.headers.txt`) | `68,450` | `SRC` (67), `EX` (90), `MUS` (18), `ORG` (23), `PAIN` (14) |
| `https://bodyguide.tech/app.js?v=8` | `source/app.js` (+ `.headers.txt`) | `27,810` | Three.js scene, GLSL shaders, binary loader, interactions |
| `https://bodyguide.tech/three.module.min.js` | `source/three.module.min.js` (+ `.headers.txt`) | `338,908` | Reference confirming Three.js r180 (`MIT`) |
| `https://bodyguide.tech/three.core.min.js` | `source/three.core.min.js` (+ `.headers.txt`) | `381,124` | Reference confirming `const t="180"` (`three@0.180.0`) |
| `https://raw.githubusercontent.com/GalianoAI/bodyguide/6ef8ac721a41c05a4d579177af356dc1c6347d54/README.md` | `source/README.md` | `1,006` | Credits & CC BY-SA 4.0 license statement |
| `https://bodyguide.tech/archivo.woff` | `source/archivo.woff` (+ `.headers.txt`) | `144,056` | Duplicate snapshot alongside `public/sites/bodyguide/archivo.woff` |
| `https://bodyguide.tech/card.jpg` | `source/card.jpg` (+ `.headers.txt`) | `70,680` | Duplicate snapshot alongside `public/sites/bodyguide/card.jpg` |
| jsDelivr `body.bin` | `source/body.bin.headers.txt` | headers | Download metadata only (binary lives in `public/sites/bodyguide/body.bin`) |
