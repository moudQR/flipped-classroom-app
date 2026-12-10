# Say It Clearly – flipped-classroom app

Presenter app for the 75-minute session: Part 1 Workplace Communication (Members 1–3) and Part 2 Bachelor's Thesis (Members 4–6). All lesson material is inside the app, so students need no outside research. The six team characters are animated. They walk on stage, talk, react, and change outfits.

## Run it

The camera only works from `localhost` or `https`, so don't double-click `index.html`. Run a small local server instead:

```
cd html/flipped-classroom-app
python -m http.server 8000
```

Then open http://localhost:8000 in Chrome or Edge. The app needs internet once to load the fonts and the Google MediaPipe pose model.

## Using it in class

- The app is one fixed 16:9 screen that scales to any laptop or beamer, so **nothing ever scrolls**. Long text shrinks to fit its box.
- **Next ▶** (or → / Space / a presenter clicker's PageDown) walks through each section: scene → the 5 concepts one at a time → activity (→ lab / backup). **◀** goes back. Moving to another section plays a fast-forward (or rewind) transition.
- The **timeline** at the bottom shows every section with its start minute; click a face to jump there. The dots next to Next show where you are inside the section.
- **Reveal** buttons open the answer as a big card on top (Esc or ✕ closes it).
- **Scenes:** each section opens with a short animated skit. Use **↺ replay** to play it again, **⏭** to skip it, and 🔊 to turn sound on or off.
- **Characters:** click one to make it jump and say something. Double-click one to swap it into its special outfit (knight, maid, secret agent…) and back.
- **SESSION** is the 75-minute clock. **TIMER 3 / 5 / 2** starts the explain / activity / discuss phases. When time runs out, the characters panic.
- **Scoreboard:** click a team name to rename it. Use + and − for points. Giving points, revealing an answer, or completing a checklist makes the characters cheer.
- **Summary notes** (last page) prints the handout, or saves it as a PDF.

## AI curl camera (Member 6 → "Live Data Lab")

One volunteer and one dumbbell stand about 2 m from the webcam with their whole upper body in view. Member 6 stands next to the camera as a coach. The coach counts every rep out loud and celebrates when a round ends.

1. Press **Start camera** and allow camera access.
2. Choose the arm for each round, then press **▶ Round 1**. A 3-2-1 countdown runs, then 30 seconds of curls. A rep counts when the elbow goes from straight (>145°) to fully bent (<60°).
3. Do the same for Round 2, then switch between **Axis from 0** and **Truncated axis** so the class sees how the chart can mislead.

If the camera or internet fails, use the manual **+ / −** buttons under each round.

## Editing

| What | Where |
|---|---|
| Lesson text, activities, answers, handout | `js/content.js`. Search for `PLACEHOLDER` to find what Members 1, 2 and 5 still have to fill in. |
| Member names | `members` at the top of `js/content.js` |
| The animated skits | `js/skits.js`. The list of actions is at the top of that file. |
| Colors | the `:root` variables at the top of `css/style.css` |

### How the characters are built

`tools/build_rigs.py` cuts the sprite sheets in `assets/characters/sheets/` into separate layers in `assets/rigs/memberN/`:
- body
- outfit
- special outfit
- head
- expression faces
- props

All layers share the same canvas size, so the browser can stack them and animate the head, body and whole character separately. `js/cast.js` holds the animations: walk, idle breathing, head bob, talk, jump, shake, spin, nod, outfit swap and props.

If you change a sprite sheet, run `python tools/build_rigs.py` again. It needs Pillow, numpy and scipy.

## Frame animations (walk, jump, knockdown, victory, curls)

The two animation sheets are in `assets/frames/sheets/` (`team.jpg`, `dumbbell.jpg`).
`python tools/build_frames.py` cuts them into strips in `assets/frames/team/` and
`assets/frames/dumbbell/` and writes `js/frames.js`. Which strip each member uses is the
`SPRITES` table at the top of `js/cast.js`; a member without a strip for a move falls back
to the squash-and-stretch animation. Bigger sheets with the same layout work: replace the
file and run the script again.

After rebuilding any images, raise `window.ASSET_V` (and the `?v=` numbers) in `index.html`
so browsers load the new files instead of cached ones.
