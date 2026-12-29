# Bodyguide — Exhaustive Helpline, Emergency Number & Regional Framing Audit

Audited every line of `index.html`, `places.js`, `guides.js`, and `app.js` (including all 56 guides: 15 pain, 18 muscle, 23 organ, plus `EX` and `SRC`).

## Summary Findings

1. **Phone numbers / emergency hotlines present**: The source site contains **ONLY unified/medical emergency numbers: `911`, `112`, and `999`**.
   - **Zero** mental health, suicide (`988`), domestic violence, poison control, childline, substance abuse, senior, sexual health, or LGBTQ+ helplines appear anywhere in the HTML, JS, CSS, or guide copy.
   - *(False positives verified and excluded: CSS `font-stretch: 112%`, exercise IDs `'101'`, `'104'`, `'111'`, `'112'`, and SVG path coordinates in `#ld`.)*
2. **Exact count of user-visible emergency number occurrences to update for India**:
   - **4 hardcoded template/copy locations** (`index.html:57`, `places.js:11`, `places.js:27`, `app.js:82`, `app.js:87` — 5 total lines across 4 templates) which render across **35 user-visible spots**:
     - `1` footer disclaimer (`#sub`)
     - `1` chest pain lead line (`PLACES.chest.l`)
     - `1` chest pain top red alert banner (`p.hot` on `PLACES.chest`)
     - `32` red alert cards (`1` hardcoded in `GUIDE.back` + `20` in `ORG` + `11` in `PAIN`)
3. **Recommended Verified Indian Replacements** (from `@india-helplines` board post #4, checked Dec 2026 against MHA/PIB/MoHFW):
   - Replace **`911 or 112`** with **`112 or 108`** (ERSS unified emergency `112` + emergency trauma/critical-care ambulance `108`, both toll-free 24x7 across India; note `112` is MHA primary, `108` is state-run NHM ambulance in ~34+ States/UTs).
   - Replace **`Call 911, 112 or 999 now`** with **`Call 112 or 108 now`** (or `Call 112 (or 108 for ambulance) now`).
   - Do **not** inject unrelated category numbers (suicide/DV/cybercrime/etc.) into physical anatomy red alerts unless adding a separate optional Indian Support Helplines footer/modal—keep red alerts crisp and medically faithful to each guide. (Wait: if an optional compact Indian Emergency & Helplines reference is desired, verified numbers in #4 include Tele-MANAS `14416` / `1-800-891-4416`, Women Helpline `181`, NCW `14490`, Child Helpline `1098`, De-addiction `14446`, AIIMS Poison Control `1800-116-117`, Elderline `14567`, NACO AIDS `1097`, Cybercrime `1930` — avoid deprecated `1800-599-0019` KIRAN and `155260`.)

---

## 1. Exact Emergency / Telephone Occurrences (Verbatim)

| # | Source File & Line | Guide / Field | Exact Verbatim Text | Recommended India Replacement |
|---|---|---|---|---|
| 1 | `index.html:57` | `#sub small` (global footer) | `Not a doctor. In an emergency call 911 or 112.` | `Not a doctor. In an emergency call 112 or 108.` (with `<a href="tel:112">112</a>` / `<a href="tel:108">108</a>` optional) |
| 2 | `places.js:11` | `PLACES.chest.l` (lead copy) | `Tight, heavy or new pain here? Close this site and call 911 or 112 now.` | `Tight, heavy or new pain here? Close this site and call 112 or 108 now.` |
| 3 | `places.js:27` | `GUIDE.back` (hardcoded HTML `.al.r`) | `<b>Call 911, 112 or 999 now</b>Pain, tingling or weakness in both legs. No feeling around your genitals. New trouble with peeing or pooing. Chest pain. Or it started after a serious accident.` | `<b>Call 112 or 108 now</b>...` |
| 4 | `app.js:82` | `al()` helper (renders `.al.r` for **31 guides** below) | `<b>Call 911, 112 or 999 now</b>${p.r}` | `<b>Call 112 or 108 now</b>${p.r}` |
| 5 | `app.js:87` | `panel()` hot banner (`PLACES.chest` only, `hot:1`) | `<b>Call 911 or 112 if</b>The pain does not stop, spreads to your arm, neck or jaw, or you sweat, feel sick or cannot breathe well.` | `<b>Call 112 or 108 if</b>...` |

### All 32 Guides Rendering `.al.r` ("Call 911, 112 or 999 now")

- **Pain guides (12 of 15)**: `back` (`GUIDE.back`, hardcoded in `places.js:27`), `neck`, `head`, `shoulder`, `upback`, `belly`, `wrist`, `hip`, `thigh`, `knee`, `calf`, `foot`. *(Note: `chest` uses the top `hot:1` banner instead of `p.r`; `jaw` and `elbow` have no red alert.)*
- **Organ guides (20 of 23)**: `brain`, `eyes`, `tonsils`, `heart`, `vessels`, `lungs`, `diaphragm`, `gullet`, `stomach`, `liver`, `gall`, `pancreas`, `spleen`, `adrenals`, `smallbowel`, `largebowel`, `appendix`, `bladder`, `nerves`, `bones`. *(`teeth`, `thyroid`, and `kidneys` have no `r` field.)*
- **Muscle guides (0 of 18)**: none have `.al.r` (only yellow `"Stop if it is sharp"` card).

### Indirect Emergency Call Mentions (No Number)

| Source File & Line | Guide / Field | Exact Verbatim Text | Note |
|---|---|---|---|
| `guides.js:153` | `PAIN.chest.d[0]` | `['Pain right now?','Read the red box above. If one thing fits, call.']` | Refers to the `hot:1` chest banner above — stays accurate once banner shows `112 or 108`. |

---

## 2. Non-Indian Country-Specific Healthcare / Framing Notes

Keep these factual nuances visible so builders make deliberate, accurate choices (do NOT invent medical facts — only adjust framing/currency where clearly region-locked):

| Category | Exact Locations | Original Text / Framing | India / Adaptation Note |
|---|---|---|---|
| **Currency (`$0`)** | `app.js:87` | `Open the full guide, $0` (preview button — unused if all guides open directly, or keep `Free` / `₹0`) | Since guides are unlocked by default, this button is removed or replaced with direct full-guide rendering; never show `$0` for India if kept. |
| **Medical source citations** | `places.js:28`, `guides.js:2–8` (`SRC`) | 67 citations: UK `NHS` (`www.nhs.uk`), Scotland `NHS inform` (`www.nhsinform.scot`), UK `Chartered Society of Physiotherapy` (`www.csp.org.uk`), `US National Eye Institute` (`www.nei.nih.gov`) | Keep original source URLs accurate (the medical facts actually came from those pages — do NOT swap citation URLs to unrelated sites without verifying the specific condition pages!). Add clear attribution that content is adapted from Bodyguide (`CC BY-SA 4.0`). |
| **UK alcohol unit standard** | `guides.js:135` (`ORG.liver.c[0]`) | `'14 units a week at most','That is 6 pints of beer or 10 small glasses of wine, spread over 3 days or more.'` | UK Chief Medical Officers' guideline & British "pints" framing. Leave intact or add brief "(UK guideline)" qualifier rather than changing medical dosage. |
| **Acute MI Aspirin note** | `guides.js:129` (`ORG.heart.r`) | `'...Aspirin 300 mg, if you have it and are not allergic.'` | 300 mg soluble/chewable aspirin is standard UK/NHS/Indian emergency cardiology pre-hospital dose (some Indian cardiologists cite 300–325 mg) — medically keep accurate with attribution, or note "while waiting for `112`/`108`". |
| **NHS Steroid Emergency Card** | `guides.js:140` (`ORG.adrenals.c[2]`) | `'On steroid medicine?','Carry the emergency card with you.'` | Refers to NHS Steroid Emergency Card; in India patients carry a steroid alert card / medical ID bracelet/note. Good minor copy polish if localizing, otherwise acceptable. |
| **UK pharmacy BP checks** | `guides.js:124` (`ORG.brain.c[2]`), `guides.js:130` (`ORG.vessels.c[0]`) | `'It takes two minutes at a pharmacy.'` / `'Many pharmacies do it free after 40.'` | Reflects NHS England Pharmacy Blood Pressure Check Service (free 40+). In India, clinics/pharmacies/Ayushman Arogya Mandirs check BP (often free or low-cost). |
| **UK vitamin D latitude framing** | `guides.js:146` (`ORG.bones.c[2]`) | `'Vitamin D','Sun in summer, a supplement in winter.'` | High-latitude UK/European framing; in India deficiency is common year-round despite sun due to indoor lifestyles/skin tone — keep simple or note honestly without inventing medical claims. |
| **UK tooth-care / spelling / sports idioms** | `places.js:17`, `guides.js:120,124,126,131,134,138,141,142,146` | UK English: `coeliac`, `diarrhoea`, `yoghurt`, `wholemeal`, `paracetamol`, `optician`, `1,350 ppm`, `bum`, `pee`, `poo`, `football`, `scooters`, `metres`/`litres`/`grams`/`kilos`/`cm` | Metric units (`metres`, `litres`, `grams`, `kilos`, `cm`) and British spellings (`paracetamol`, `coeliac`, `diarrhoea`, `football`, `optician`, `wholemeal`) actually match **Indian English** well! |
| **Temporal / calendar quips** | `places.js:26` (`"March"`), `guides.js:108` (`"Monday"`), `guides.js:143` (`"Friday"`) | Lighthearted conversational copy (`"still do in March"`, `"Every Monday, in every gym on earth"`, `"ruins your Friday"`) | Universal/harmless idioms — keep verbatim to preserve voice. |
