# Hyperframes Composition Brief: InstantKA

## Objective
Create a 20-second polished launch-style brag video for **InstantKA** (`instantka.com`) showcasing its 2026 Current Affairs Year-End Course and interactive Student Studio.

## Output
- Composition directory: `brag-output/composition/`
- Rendered video: `brag-output/brag.mp4`
- Format: landscape — `1920x1080` at `30fps`
- Duration: `20s`

## Source Material
- Project root: `e:\instant-ka`
- Primary files read: `src/app/page.tsx`, `src/app/globals.css`, `src/app/layout.tsx`, `public/brand/logo-light.png`, `public/brand/logo-dark.png`
- Product name: **InstantKA**
- Tagline / strongest claim: *"Ditch 3-hour boring marathons and 400-page Telegram PDFs. Master 2026 Current Affairs in Crisp 15–20 Min Visual Sprints."*
- Key UI or visual moments to recreate:
  1. Kinetic Flip-Word Hero Headline (`Master 2026 [Polity & Bills → ISRO & Space → Budget & RBI] in Crisp 15–20 Min Visual Sprints`)
  2. Lesson Studio split view: 16-min HD Video Sprint player + Swipeable Mobile Slide E-Book card deck + Watermarked PDF Notes badge
  3. Interactive Daily 5-MCQ card with simulated cursor click (`Aditya-L1`) → instant emerald feedback + Daily Streak, Spaced-Repetition Flashcards, and 1-Page Exam-Eve Cram Sheet cards
- Copy that must appear verbatim (grounded in `src/app/page.tsx` & `src/app/layout.tsx`):
  - `3-hour boring marathons.`
  - `400-page Telegram PDFs.`
  - `2026 Year-End Edition`
  - `Master 2026` / `in Crisp 15–20 Min Visual Sprints`
  - `Polity & Bills`, `ISRO & Space`, `Budget & RBI`
  - `UPSC • SSC • Banking • Railways • PSC`
  - `Slide E-Book` / `Watermarked PDF Notes` / `1-Page Exam-Eve Cram Sheet`
  - `instantka.com`

## Creative Direction
- Tone preset: `app-store` (with `polished` editorial finish)
- Creative direction: Kinetic, high-craft modern EdTech launch film
- Interpretation: Crisp editorial serif headings paired with clean geometric sans UI cards, snappy 0.35–0.5s entrances followed by generous settled reading holds, real interactive study moments, and zero generic SaaS buzzwords.
- Angle: Contrasts the real aspirant pain of 3-hour marathons and 400-page Telegram PDFs against InstantKA's focused 15–20 minute visual sprints, swipeable Slide E-Books, and interactive MCQ active recall.
- Hook: `"3-hour boring marathons."` / `"400-page Telegram PDFs."` slashed away by a volt-lime pill: `"There's a faster way to master 2026."`
- Outro / punchline: InstantKA logo on deep royal-indigo `#141B5E` card + `"2026 Current Affairs. Mastered in Minutes."` + `"Start 3-Day Free Trial — instantka.com"`.
- Avoid:
  - Generic SaaS language ("Streamline your workflow", "All-in-one solution", etc.)
  - Abstract filler visuals or waveform/equalizer graphics
  - Real student names, emails, phone numbers, or database rows
  - `oklch()` colors (use exact sRGB hex values so WCAG contrast checking audits every text node cleanly)

## Visual Identity
- Background: `#F2F3F7` (editorial dot-grid canvas), `#FFFFFF` (cards), `#141B5E` (deep royal indigo finish card)
- Text: `#141B5E` (headings on light), `#181A1F` (body ink), `#475569` (secondary text on light, high contrast), `#FFFFFF` (text on `#141B5E` / `#2563EB`)
- Accent: `#2563EB` (electric blue), `#1D4ED8` (blue depth), `#C9F269` (volt lime badge with `#141B5E` dark text), `#F5B041` (VIP gold), `#059669` / `#10B981` (emerald success)
- Display font: `DM Serif Display` (Google Fonts)
- Body font: `Plus Jakarta Sans` (Google Fonts)
- Visual references from the project: `public/brand/logo-light.png`, `public/brand/logo-dark.png`, `src/app/page.tsx` hero & studio cards

## Storyboard
Use `brag-output/brag-plan.md` as the creative contract.

Scene summary (total = 20.0s):
1. **Scene 1 — The Problem Hook** — `3.0s` (`0.0s–3.0s`): `"3-hour boring marathons."` + `"400-page Telegram PDFs."` → crisp strike-through → volt-lime pill `"There's a faster way to master 2026."`
2. **Scene 2 — Kinetic Hero Reveal** — `4.0s` (`3.0s–7.0s`): InstantKA logo + `2026 Year-End Edition` pill + flip-word headline (`Polity & Bills` → `ISRO & Space` → `Budget & RBI`) + 3 grounded trust badges.
3. **Scene 3 — Lesson Studio & Slide E-Book** — `4.5s` (`7.0s–11.5s`): Split studio UI showing 16-min HD Video Sprint player + animated swipe of Mobile Slide E-Book (`Aditya-L1` → `Gaganyaan 2026`) + `Watermarked PDF Notes` badge.
4. **Scene 4 — Interactive MCQ & Active Recall** — `4.5s` (`11.5s–16.0s`): Live MCQ card with animated cursor clicking `B. Aditya-L1` → emerald correct state + explanation, paired with 3 study power-ups (`Daily 5-MCQ Streak`, `Spaced-Repetition Flashcards`, `1-Page Exam-Eve Cram Sheet`).
5. **Scene 5 — VIP Outro & Launch CTA** — `4.0s` (`16.0s–20.0s`): Deep indigo `#141B5E` finish card, InstantKA `logo-dark.png`, `"2026 Current Affairs. Mastered in Minutes."`, volt-lime CTA `"Start 3-Day Free Trial — instantka.com"`, and exam list.

## Audio
- Audio role: Clean upbeat launch bed with tactile UI/reveal accents
- Audio arc: Energetic bed from 0s–20s (volume `0.32`, smooth fade-out 18.2s–20.0s) punctuated by 6 clean, low/medium-HF-risk SFX aligned to real UI actions and strong beats.
- Music: `happy-beats-business-moves-vol-1-by-ende-dot-app.mp3`
- Music cue guidance: Bundled preset at `.agents/skills/brag/assets/music/cues/happy-beats-business-moves-vol-1-by-ende-dot-app.music-cues.json` (`120.19 BPM`).
  - Strong cue locks: `16.02s` (Scene 5 entrance), `17.02s` (CTA pill lock)
  - Beat grid snaps: `3.02s` (Scene 2 reveal), `7.02s` (Scene 3 studio), `11.52s` (Scene 4 MCQ), `13.51s` / `14.02s` / `14.52s` (3 active-recall badges)
- Audio-reactive treatment: Subtle CSS/GSAP ambient glow modulation synced to the 120.19 BPM pulse (gentle breathing on hero ambient orb and outro card glow — zero waveform/equalizer visuals).
- SFX selection (from `.agents/skills/brag/assets/sfx/sfx-analysis.md`, low/medium HF risk):
  - `interface/drop_001.ogg` (Scene 1 volt-lime pill pop at `1.25s`)
  - `impact/impactSoft_medium_001.ogg` (Scene 2 hero reveal at `3.02s` & Scene 5 outro at `16.02s`)
  - `casino/card-slide-1.ogg` (Scene 3 Slide E-Book swipe at `8.80s`)
  - `interface/click_003.ogg` (Scene 4 cursor click on Option B at `12.90s`)
  - `impact/impactBell_heavy_000.ogg` (Scene 4 correct answer confirmation at `13.10s`, soft volume `0.55`)
  - `impact/impactBell_heavy_003.ogg` (Scene 5 final CTA lock at `17.02s`, volume `0.62`)
- Audio files: Copy chosen music, SFX, and brand logos (`logo-light.png`, `logo-dark.png`) into `brag-output/composition/assets/`.

## Hyperframes Requirements
- Single self-contained Hyperframes composition in `brag-output/composition/index.html` using `data-composition-id`, `data-width="1920"`, `data-height="1080"`, `data-fps="30"`, `data-start`, `data-duration`, and GSAP timeline registered via `window.__hf.register(tl)` (or standard Hyperframes contract).
- All text uses high-contrast sRGB hex colors so `npx hyperframes check` audits 100% of visible DOM text with zero WCAG contrast or layout errors.
- Pass `npx hyperframes check` with 0 errors before rendering.
- Render locally to `brag-output/brag.mp4`, pick settled best poster frame to `brag-output/brag.jpg`, bake `brag.jpg` into frame 0 of `brag.mp4`, and write `brag-output/share-copy.txt`.
