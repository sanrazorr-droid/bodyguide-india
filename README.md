# bodyguide — India Edition (Unlocked)

An interactive 3D human anatomy and self-care guide adapted from [bodyguide.tech](https://bodyguide.tech/) (`GalianoAI/bodyguide`) in Next.js 16, React 19, TypeScript, and Three.js r180.

## Key Changes from Upstream
- **All 56 guides unlocked immediately** — removes the client-side X-post link gate so every pain (15), muscle (18), and organ (23) guide opens directly with all 89 animated 2-frame exercise sprites, equipment filters, and 67 source citations.
- **Indian emergency numbers & helpline directory** — replaces `911` / `999` emergency references with India's **`112`** (ERSS) and **`108`** (ambulance) across all 35 emergency spots, and adds an **India helplines** modal in the header containing 11 categories, 30 verified services, and 42 dialable `tel:` numbers (verified December 2026 against official `.gov.in` / PIB / MoHFW / organizational sources).

> **Medical Disclaimer:** Educational reference only — not a doctor. In an emergency in India, call **112** or **108**.

## Commands

```bash
npm install
npm run dev       # Start local dev server
npm run check     # Run ESLint + TypeScript check + production build
```

## Deploy to Vercel

Zero-config Next.js 16 deployment:
1. Push this repository to GitHub.
2. Open [vercel.com/new](https://vercel.com/new) and import the repository.
3. Keep the default Framework Preset (**Next.js**) and click **Deploy**.

## Attribution & Licensing

This repository adapts CC BY-SA 4.0 content and assets alongside the MIT-licensed project scaffold:
- **Site & guide copy**: Adapted from [`GalianoAI/bodyguide`](https://github.com/GalianoAI/bodyguide) (**CC BY-SA 4.0**).
- **3D body model (`public/sites/bodyguide/body.bin`)**: [Z-Anatomy](https://www.z-anatomy.com) (**CC BY-SA 4.0**), based on BodyParts3D, The Database Center for Life Science (**CC BY 4.0**). Modified: simplified, repaired, recoloured, some organs rebuilt.
- **Exercise drawings (`public/sites/bodyguide/*.webp`)**: [Everkinetic](https://github.com/everkinetic/data) by Greg Priday (**CC BY-SA 4.0**). Modified: cropped and recoloured.
- **3D engine**: Three.js r180 (**MIT**).
- **Typography**: Archivo variable font (**SIL Open Font License 1.1**).
- **App scaffold**: [`JCodesMore/ai-website-cloner-template`](https://github.com/JCodesMore/ai-website-cloner-template) (**MIT**, see `LICENSE`).
- **Medical citations**: Linked per guide (NHS, NHS inform, US National Eye Institute, Chartered Society of Physiotherapy).
