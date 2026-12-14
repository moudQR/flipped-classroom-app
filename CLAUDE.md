# Say It Clearly – flipped-classroom app

Presenter app for a 75-minute flipped-classroom lesson given by a team of 6 students.
Part 1 (min 3–38) Professional Communication in the Workplace: Members 1–3.
Part 2 (min 38–73) Academic Writing for a Bachelor's Thesis: Members 4–6.
Members: 1 Noman, 2 Axl, 3 Azaam, 4 Mohammed, 5 Mika, 6 Vitor (names in `content.js` members).
Projected on a beamer; the presenter clicks Next. Plain HTML/CSS/JS, no build step, no framework.

Run: `python -m http.server 8000` in this folder → http://localhost:8000
(the camera only works on localhost/https, not file://).

## Goals the team set (keep these)
- **All material students need is inside the app** (concepts, activity cards, extracts, checklists, model answers,
  summary handout). Students must never need outside research.
- Member 1 (Noman) concepts are filled in from their script (Dec 2026); the activity is still draft. Member 5's
  APA concept is still a placeholder and its activity is draft. The team fills those in. Don't invent research for them.
- **Never scroll**: the whole app is one fixed 1600×900 deck scaled to the screen. Long text shrinks via `.fit`.
- **Characters must move** (walk, talk, jump, react), not be faces in a box. Style reference: the user's older
  project "rewind-jeffs-day" (paper grain, big bold type, soft rounded cards, tilted labels, stamps, timeline).
- Palette: paper/ink with coral = Part 1, teal = Part 2, sun = highlights, plum = session pages.

## Files
- `index.html` – deck shell: top bar (session clock, 3/5/2 phase timer, team scores), `#view`, bottom timeline + Next.
- `js/content.js` – ALL lesson text (`window.CONTENT`): members, teams, sections, summary rows, references.
  Every concept has `frames` (3 key points, one per Next press) and `vis: {type, …}`, an animated visual from
  `js/visuals.js` + `css/visuals.css` (types: redline, chat, meter, bars, flow (shuffle), check, email, timeline, funnel,
  sort, panels, chain; helpers `at`, `v`, `stickers` – see the file header). Each member's 5 concepts use 5 different
  types, so keep it varied. A raw `visual` (HTML) overrides it (M1 Subject Line = inbox). The full `text` stays hidden
  behind "Full explanation" (button or key E), closed by default.
- `js/app.js` – deck scaling, slides per section (`slidesFor`), navigation (`#page/slideIndex`), timers,
  scoreboard (localStorage `sic.*`), reveal modal, `fit()`, bar chart, fast-forward transition between sections.
  Opening screen (`showOpening`/`startLesson`): fixed full-window layer (curtains/valance at the window edges, `.op-box`
  1600x900 scaled via --k in `scaleDeck`), marquee title, stickers, doodles, characters run in; shown on load without a
  #page, at `#start`, or with ◀ on the first slide; START (click/Space/→/Enter) cheers, starts the session clock, opens intro.
  Voice commands (🎙 in the bottom bar / on the opening, key V): Web Speech API (Chrome/Edge, online), only short
  stand-alone commands (`VOICE` regexes: "please go next please", "please go back please", reveal the answer, "please start a N minute timer", stop timer, close,
  "Mandom" = back with a sepia rewind, "King Crimson" = next through a crimson star void (original homage, no anime art), "please pause/resume the timer",
  secret "The World" = pause the timer with a time-stop effect, "time resumes" = resume; see `timeFx`; Mohammed plays
  `member4-time.jpg` (pocket-watch rewind / time-skip poses) for these when he is on screen); a visible character
  reacts with the `-voice.jpg` poses (listen, ok, forward, backward, watch, ta_da). Test without a mic: `App.say("next")` in the console.
  Also: big timer pop-up (⛶ / key T), email checker (`CHECKS`/`RX`; an activity opts in with `checker:` in
  content.js), buzzer quiz section (`type: "quiz"`, min 68–73, keys 1–4 teams / A–D answers).
- Live audience (phones): `js/live.js` (presenter side), `join.html` + `js/join.js` + `css/join.css` (phone page),
  `live/api.php` (PHP relay, state in `live/data/state.json`, polling, CORS open so the deck can run on localhost).
  Site = `CONTENT.live.site` (https://flippedclass.sinners.be/, uploaded with FileZilla; needs PHP + a writable `live/`).
  QR panel: "Join on your phone" on the opening, 📱 in the bottom bar, key Q, or `?qr` in the URL; "New session" clears players.
  `render()` sends every slide as `Live.idle(title)`; the quiz (`Live.ask` kind quiz, qid `quiz-N`, first answer locks,
  reveal goes to phones, "+1 phone winners" button = teams whose phones were mostly right) and the M1 vote (`vote-m1`,
  phone votes add to the hand votes) ask their own. Emoji reactions float up (`.live-float`); 😀 button / key R switches them off (no floats, phones hide the emoji bar via `prompt.reactions`). Test against another
  server with `?live=http://host:port/`.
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
  `ANCHOR` outfits get their sleeve length stretched so the cuffs end at the wrists; `MOVE_ARMS` outfits get their
  hands/forearms slid sideways under the sleeve openings (fists = widest arm row, `fist` in SPEC overrides it).
  Shoes sit under the trouser legs. The script also writes the square tab icon `assets/icon.png` from M1's head.
- **Characters are drawn with frames only** (Dec 2026): Gemini grid pictures in `assets/frames/sheets/`, no text,
  flat grey background: `memberN-walk.jpg` (3x3: idle 3 + walk 6), `-jump.jpg` (3x2), `-emotes.jpg` (3x2: wave, thumbs,
  surprised, think, clap, cheer), `-run.jpg` (3x2), `-special.jpg` (3x3 costume: idle, cheer, signature pose), `-talk.jpg` (3x2 gestures, played
  while the bubble types), `-wait.jpg` (3x3: look around / phone / stretch, played after 8-15 s idle), `-voice.jpg` (3x2 voice-command answers), `-react.jpg`
  (3x2: facepalm, shrug, point, proud, laugh, sad = moods). M2 has no react sheet yet (moods fall back to emotes).
  `tools/build_frames.py` cuts them into `assets/frames/memberN/*.png`, all scaled to one standing height (jump/run
  matched by head size) and removes background trapped between arm and head. `cast.js` builds `SPRITES` from them:
  members with frames never show the layered rig (moods = emote poses, `outfit special` = costume frames,
  `{pose: N}` = costume pose). Layered rigs (`build_rigs.py`) stay only as fallback. Old 5-row sheet: `sheets/old/`.
  `team.jpg`/`dumbbell.jpg` are still cut (M4's gym coach in the curl lab uses `dumbbell`).
- Member 1's sheet (Dec 2026) has a *clothed* base (`clothed=True` in SPEC): outfit 1 is the base itself.
  Timeline portraits come from `tools/crop.py` (`python tools/crop.py member1` for one member). Team sheet columns: c1=M2, c2=M6, c3=(M4 sports, darker skin – unused),
  c4=M1, c5=M5, c6=M3. Dumbbell sheet = M4 in gym clothes.
- Sheet → member: image1→M2, 4.jpg→M4, 5.jpg→M1, 6.jpg→M6, 7.jpg→M3, 8.jpg→M5.
- After rebuilding images, bump `window.ASSET_V` and the `?v=` numbers in `index.html` (browser cache).

## Checking changes
Click through every slide (or a headless browser) and confirm: no JS errors, no `.fit` box still overflowing,
nothing outside `#view`. Characters/animations only show correctly in real time (CSS animations), so screenshot
after waiting a few seconds.
