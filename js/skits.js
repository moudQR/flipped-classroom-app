/* =====================================================================
   SCENES: the short animated skit at the top of every section.
   Edit freely. Each step is one action; an array [ ... ] runs its steps
   at the same time. Add  after: 300  to delay a step by 300 ms.

   Actions:
     {enter: 3, from: "left"|"right", to: 30}   walk in to x = 30 % of the stage
     {walk: [3, 60]}            walk to x = 60 %
     {exit: 3, to: "left"}      walk out
     {place: [3, 40]}           appear at x = 40 % without walking
     {say: 3, text: "...", role: "as the client"}   speech bubble (typed)
     {jump: 3} {hop: 3} {shake: 3} {spin: 3} {nod: 3}
     {victory: 3} {knockdown: 3}   frame animations from assets/frames when the member has them
                                    (see SPRITES in cast.js), otherwise a jump / shake
     {mood: [3, "happy"|"laugh"|"focus"|null], ms: 2000}  swap face (members 1, 2, 4, 6)
     {outfit: [6, "special"|"outfit"]}          costume change with a poof
     {pose: 6}                                  costume pose (sunglasses, sword, basketball…), held until the next move
     {mood: [1, "happy"|"laugh"|"focus"|"wow"|"wave"|"facepalm"|"shrug"|"point"|"proud"|"sad"]}  pose on members drawn
       with frames (thumbs, laugh, thinking, surprised, wave, facepalm, shrug, point, proud nod, sad). Members also
       gesture while they talk and, when idle 8-15 s, look around / check their phone / stretch.
     {prop: [4, "2/cap", "head"|"hand"|"front"|"face"], drop: true}  props from any sheet
     {clearProps: 4}
     {stamp: "TEXT", color: "coral"|"teal"|"plum"|"sun"}
     {popup: "html", x: 70, y: 30, cls: "mailp"|"chat"|"card2"|"ring", ms: 3000}
     {sparkle: 1, x: 50, y: 30}   {clearFx: 1}   {wait: 500}

   Tip in class: click a character to make it react, double-click to swap its outfit.
   ===================================================================== */
window.SKITS = {
  intro: {
    backdrop: "hall", names: true,
    script: [
      [{ enter: 1, to: 10 }, { enter: 2, to: 26, after: 250 }, { enter: 3, to: 42, after: 500 },
       { enter: 4, from: "right", to: 58, after: 150 }, { enter: 5, from: "right", to: 74, after: 400 }, { enter: 6, from: "right", to: 90, after: 650 }],
      { say: 1, text: "Welcome! Today: two situations you WILL face.", role: "Noaman" },
      [{ jump: 1 }, { jump: 2, after: 120 }, { jump: 3, after: 240 }],
      { stamp: "PART 1 · AT WORK", color: "coral" },
      [{ jump: 4 }, { jump: 5, after: 120 }, { jump: 6, after: 240 }],
      { stamp: "PART 2 · THESIS", color: "teal" },
      { say: 6, text: "3 min explain · 5 min activity · 2 min discuss. Win points for your team!", role: "Vitor" },
      { sparkle: 1, x: 50, y: 25 },
    ],
  },

  m1: {
    backdrop: "office",
    script: [
      { enter: 1, to: 28 },
      { say: 1, text: "The test server crashed three times today…", role: "Noaman" },
      { knockdown: 1 },
      { enter: 4, from: "right", to: 76 },
      { say: 4, text: "What's going on with the login feature?", role: "as your manager" },
      { mood: [1, "focus"], ms: 3000 },
      { say: 1, text: "Clear subject. Right greeting. Purpose in line one." },
      { stamp: "WOULD YOU SEND THIS?", color: "coral" },
      [{ nod: 4 }, { mood: [1, "point"], ms: 2000 }],
    ],
  },

  m2: {
    backdrop: "office",
    script: [
      { enter: 2, to: 26 },
      { popup: "📧 <b>Subject: Update</b><br>Hi Sarah, I just wanted to send you a quick email in order to give you an update with regards to the current status of the login feature… the payment API is returning a 401 after the token refresh…", x: 70, y: 30, cls: "mailp" },
      { enter: 5, from: "right", to: 84 },
      [{ shake: 5 }, { mood: [5, "facepalm"], ms: 2200 }],
      { clearFx: 1 },
      { say: 5, text: "…a 401? What do I need to do?", role: "as Sarah (project manager)" },
      { say: 2, text: "Main point first. No jargon. Who does what. Max 80 words.", role: "Axl" },
      { jump: 2 },
      { stamp: "60-SECOND REWRITE", color: "coral" },
    ],
  },

  m3: {
    backdrop: "office",
    script: [
      [{ enter: 3, to: 26 }, { enter: 2, from: "right", to: 78 }],
      { popup: "📧 Is everything on track?", x: 78, y: 18, cls: "mailp ring", ms: 2600 },
      { say: 2, text: "Is everything on track for Friday?", role: "as the client" },
      { knockdown: 3 },
      { mood: [3, "sad"], ms: 2600 },
      { say: 3, text: "(It is NOT on track.)", hold: 900 },
      { say: 3, text: "Timely. Empathetic. Clear. Honest.", role: "Azaam" },
      { stamp: "T · E · C · H", color: "coral" },
      { say: 3, text: "New date: 21 November. Here is our plan." },
      { nod: 2 },
      [{ mood: [2, "happy"], ms: 2200 }, { jump: 2 }, { victory: 3 }],
    ],
  },

  challenge1: {
    backdrop: "office",
    script: [
      [{ enter: 1, to: 18 }, { enter: 2, to: 50, after: 200 }, { enter: 3, from: "right", to: 82, after: 400 }],
      { popup: "📧 Client: Why am I hearing this from someone else?", x: 22, y: 16, cls: "mailp ring", ms: 7000 },
      { shake: 1 },
      { popup: "💬 Manager: Need an update before 17:00", x: 52, y: 10, cls: "chat ring", ms: 6500 },
      { shake: 2 },
      { popup: "⏳ Daan: (no reply since Monday)", x: 80, y: 16, cls: "card2", ms: 6000 },
      { shake: 3 },
      { say: 2, text: "Who do we contact first?!" },
      { stamp: "YOUR CALL", color: "sun" },
    ],
  },

  bridge: {
    backdrop: "campus",
    script: [
      [{ place: [1, 14] }, { place: [2, 27] }, { place: [3, 40] }],
      { say: 3, text: "That was work. Now… your thesis.", role: "Azaam" },
      [{ exit: 1, to: "left" }, { exit: 2, to: "left", after: 150 }, { exit: 3, to: "left", after: 300 }],
      [{ enter: 4, from: "right", to: 38 }, { enter: 5, from: "right", to: 58, after: 300 }, { enter: 6, from: "right", to: 78, after: 600 }],
      { prop: [4, "2/cap", "head"], drop: true },
      { jump: 4 },
      { say: 4, text: "Same skills. But now you also show HOW you know.", role: "Mohammed" },
      { sparkle: 1, x: 38, y: 20 },
    ],
  },

  m4: {
    backdrop: "campus",
    script: [
      { enter: 4, to: 30 },
      { prop: [4, "4/ball", "hand"] },
      { say: 4, text: "\"The Use of AI in IT\"? Way too big for a thesis.", role: "Mohammed" },
      [{ shake: 4 }, { mood: [4, "facepalm"], ms: 2000 }],
      { clearProps: 4 },
      { mood: [4, "focus"], ms: 3500 },
      { say: 4, text: "Feasible. Interesting. Novel. Ethical. Relevant." },
      { stamp: "F · I · N · E · R", color: "teal" },
      [{ mood: [4, "happy"], ms: 2000 }, { jump: 4 }],
      { say: 4, text: "Pick a question you can actually answer!" },
    ],
  },

  m5: {
    backdrop: "campus",
    script: [
      { enter: 5, to: 28 },
      { popup: "📄 \"…found and fixed syntax errors 12% <u>quicker</u> than the control group…\"", x: 72, y: 28, cls: "card2" },
      { walk: [5, 50] },
      { say: 5, text: "Same sentence, three words swapped… and no source?", role: "Mika" },
      [{ shake: 5 }, { mood: [5, "shrug"], ms: 2000 }],
      { stamp: "PLAGIARISM?", color: "plum" },
      { clearFx: 1 },
      { walk: [5, 32] },
      { say: 5, text: "Your words, your structure, and ALWAYS the source." },
      { hop: 5 },
      { say: 5, text: "(Lee & Park, 2024) ✓" },
      { mood: [5, "proud"], ms: 2500 },
    ],
  },

  m6: {
    backdrop: "jury",
    cast: { 1: { x: 70, height: 270 }, 4: { x: 86, height: 270 } },
    script: [
      { enter: 6, to: 28 },
      { say: 6, text: "You wrote the thesis. Now the jury asks: why should we trust it?", role: "Vitor" },
      [{ place: [1, 70] }, { place: [4, 86] }],
      { say: 1, text: "How do you know it's not chance?", role: "jury" },
      { shake: 6 },
      { outfit: [6, "special"] },
      { pose: 6 },
      { say: 6, text: "Claim + grounds + warrant. And these are my limitations." },
      [{ nod: 1 }, { nod: 4, after: 150 }],
      [{ mood: [6, "laugh"], ms: 2000 }, { jump: 6 }],
      { stamp: "DEFENDED!", color: "teal" },
    ],
  },

  quiz: {
    backdrop: "hall", names: true,
    script: [
      [{ enter: 2, to: 22 }, { enter: 5, from: "right", to: 78, after: 200 }],
      { say: 2, text: "Last round! Ten questions. First team to buzz answers.", role: "quiz host" },
      [{ jump: 2 }, { jump: 5, after: 150 }],
      { say: 5, text: "Right answer: +1. Wrong: the others can steal!", role: "quiz host" },
      { stamp: "BUZZ!", color: "sun" },
      { sparkle: 1, x: 50, y: 30 },
    ],
  },

  end: {
    backdrop: "hall", names: true,
    script: [
      [{ enter: 1, to: 10 }, { enter: 2, to: 26, after: 200 }, { enter: 3, to: 42, after: 400 },
       { enter: 4, from: "right", to: 58, after: 100 }, { enter: 5, from: "right", to: 74, after: 300 }, { enter: 6, from: "right", to: 90, after: 500 }],
      { say: 3, text: "Say the main thing early. Support it. Own it. Propose the next step.", role: "all of us" },
      [{ victory: 1 }, { victory: 3, after: 150 }, { victory: 5, after: 300 }, { nod: 2 }, { nod: 4 }, { nod: 6 }],
      [{ outfit: [1, "special"] }, { outfit: [2, "special"], after: 150 }, { outfit: [3, "special"], after: 300 },
       { outfit: [4, "special"], after: 450 }, { outfit: [5, "special"], after: 600 }, { outfit: [6, "special"], after: 750 }],
      [{ victory: 1 }, { victory: 2, after: 100 }, { victory: 3, after: 200 }, { victory: 4, after: 300 }, { victory: 5, after: 400 }, { victory: 6, after: 500 }],
      [{ pose: 1 }, { pose: 2, after: 100 }, { pose: 3, after: 200 }, { pose: 4, after: 300 }, { pose: 5, after: 400 }, { pose: 6, after: 500 }],
      { sparkle: 1, x: 50, y: 30 },
      { stamp: "THANK YOU!", color: "sun" },
    ],
  },
};
