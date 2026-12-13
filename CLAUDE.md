# Say It Clearly – flipped-classroom app

Presenter app for a 75-minute flipped-classroom lesson given by a team of 6 students.
Part 1 (min 3–38) Professional Communication in the Workplace: Members 1–3.
Part 2 (min 38–73) Academic Writing for a Bachelor's Thesis: Members 4–6.
Projected on a beamer; the presenter clicks Next. Plain HTML/CSS/JS, no build step, no framework.

Run: `python -m http.server 8000` in this folder → http://localhost:8000
(the camera only works on localhost/https, not file://).

## Goals the team set (keep these)
- **All material students need is inside the app** (concepts, activity cards, extracts, checklists, model answers,
  summary handout). Students must never need outside research.
- Member 1 still has **placeholder** concept text (`PH(1)` in `js/content.js`) and a draft activity; Member 5's
  APA concept is still a placeholder and its activity is draft. The team fills those in. Don't invent research for them.
- **Never scroll**: the whole app is one fixed 1600×900 deck scaled to the screen. Long text shrinks via `.fit`.
- **Characters must move** (walk, talk, jump, react), not be faces in a box. Style reference: the user's older
  project "rewind-jeffs-day" (paper grain, big bold type, soft rounded cards, tilted labels, stamps, timeline).
- Palette: paper/ink with coral = Part 1, teal = Part 2, sun = highlights, plum = session pages.

## Files
- `index.html` – deck shell: top bar (session clock, 3/5/2 phase timer, team scores), `#view`, bottom timeline + Next.
- `js/content.js` – ALL lesson text (`window.CONTENT`): members, teams, sections, summary rows, references.
- `js/app.js` – deck scaling, slides per section (`slidesFor`), navigation (`#page/slideIndex`), timers,
  scoreboard (localStorage `sic.*`), reveal modal, `fit()`, bar chart, fast-forward transition between sections.
- `js/skits.js` – the animated opening scene of every section (`window.SKITS`), a list of actions; see file header.
- `js/cast.js` – character engine: `Rig` (layered sprite rig + frame animations), `Stage` (backdrops, skit player,
  cheer/alarm reactions), WebAudio sfx. `SPRITES` table maps members to frame strips.
- `js/curl.js` – Member 6 "Live Data Lab": MediaPipe PoseLandmarker (CDN) counts dumbbell curls from the elbow angle
  (down >145°, up <60°); member 4 is a gym coach that mirrors the arm. Manual +/− fallback. Axis-from-0 vs truncated chart.
- `js/rigs.js`, `js/frames.js` – GENERATED metadata, don't edit by hand.
- `css/style.css` – deck styles first, then stage/character/backdrop CSS, then overrides at the end.

## Character pipelines (Python: Pillow, numpy, scipy)
- `tools/build_rigs.py` – cuts `assets/characters/sheets/memberN.jpg` into layers in `assets/rigs/memberN/`
  (body, outfit, special, head, face1–3, extra-*). Shirt + trousers are fitted as two pieces (trousers tucked under the
  hem, stretched to the ankles), shoes come from the sheets' accessories (`shoes` in SPEC), `COVERED` outfits hide the body.
- `tools/build_frames.py` – cuts `assets/frames/sheets/{team,dumbbell}.jpg` into animation strips (idle, walk, jump,
  hit, victory; run/attack rows skipped). Team sheet columns: c1=M2, c2=M6, c3=(M4 sports, darker skin – unused),
  c4=M1, c5=M5, c6=M3. Dumbbell sheet = M4 in gym clothes.
- Sheet → member: image1→M2, 4.jpg→M4, 5.jpg→M1, 6.jpg→M6, 7.jpg→M3, 8.jpg→M5.
- After rebuilding images, bump `window.ASSET_V` and the `?v=` numbers in `index.html` (browser cache).

## Checking changes
Click through every slide (or a headless browser) and confirm: no JS errors, no `.fit` box still overflowing,
nothing outside `#view`. Characters/animations only show correctly in real time (CSS animations), so screenshot
after waiting a few seconds.
