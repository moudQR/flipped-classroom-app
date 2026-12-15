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
/* One story per part.
   Part 1 (Monday to Friday at the IT company): the client's login feature is due Friday, the test server crashes.
     m1 Noman emails his manager Mark (Mohammed) -> m2 Axl updates project manager Sarah (Mika)
     -> m3 Azaam tells the client, Ms. Jansen (Vitor) -> game1: the team rescues the week's three bad drafts.
   Part 2 (one thesis, start to finish): AI coding assistants and debugging.
     m4 Mohammed narrows the topic to a question -> m5 Mika backs it with sources, without plagiarism
     -> m6 Vitor defends it before the jury (Noman and Azaam) -> game2: find the mistakes in the first draft. */
window.SKITS = {
  intro: {
    backdrop: "hall", names: true,
    script: [
      [{ enter: 1, to: 10 }, { enter: 2, to: 26, after: 250 }, { enter: 3, to: 42, after: 500 },
       { enter: 4, from: "right", to: 58, after: 150 }, { enter: 5, from: "right", to: 74, after: 400 }, { enter: 6, from: "right", to: 90, after: 650 }],
      { say: 1, text: "Welcome! Today we follow one project and one thesis, from start to finish.", role: "Noman" },
      [{ jump: 1 }, { jump: 2, after: 120 }, { jump: 3, after: 240 }],
      { stamp: "PART 1 · AT WORK", color: "coral" },
      { say: 3, text: "Part 1: our client's login feature is due Friday… and things go wrong.", role: "Azaam" },
      [{ jump: 4 }, { jump: 5, after: 120 }, { jump: 6, after: 240 }],
      { stamp: "PART 2 · THESIS", color: "teal" },
      { say: 4, text: "Part 2: you start your bachelor's thesis, and we build it step by step.", role: "Mohammed" },
      { say: 6, text: "After each part we play a team game. Every right answer wins points!", role: "Vitor" },
      { sparkle: 1, x: 50, y: 25 },
    ],
  },

  m1: {
    backdrop: "office",
    script: [
      { enter: 1, to: 28 },
      { popup: "📅 <b>Monday</b> · login feature for the client due <b>Friday</b>", x: 72, y: 30, cls: "card2" },
      { say: 1, text: "Monday morning. Four days until we deliver the login feature.", role: "Noman" },
      { clearFx: 1 },
      { popup: "⚠️ Test server crashed <b>(3rd time today)</b>", x: 70, y: 14, cls: "mailp ring", ms: 2600 },
      { knockdown: 1 },
      { say: 1, text: "My manager has to know. Quick email: \"problem\". Sent!" },
      { enter: 4, from: "right", to: 76 },
      { say: 4, text: "Noman, your email just says \"problem\". Problem with what?", role: "as Mark, your manager" },
      [{ mood: [1, "facepalm"], ms: 2200 }, { shake: 1 }],
      { say: 1, text: "Right: clear subject, right greeting, purpose in line one." },
      [{ nod: 4 }, { mood: [1, "point"], ms: 2000 }],
      { say: 4, text: "Better. Now I know what is going on." },
    ],
  },

  m2: {
    backdrop: "office",
    script: [
      [{ enter: 2, to: 26 }, { enter: 5, from: "right", to: 84 }],
      { say: 5, text: "Axl, how is the login feature doing? I'm calling the client this afternoon.", role: "as Sarah, project manager" },
      { say: 2, text: "I'll send you an update!", role: "Axl" },
      { popup: "📧 <b>Subject: Update</b><br>Hi Sarah, I just wanted to send you a quick email in order to give you an update with regards to the current status of the login feature… the payment API is returning a 401 after the token refresh…", x: 55, y: 58, cls: "mailp" },
      [{ shake: 5 }, { mood: [5, "facepalm"], ms: 2200 }],
      { say: 5, text: "…a 401? Token refresh? I just need to know: are we on time?", role: "as Sarah" },
      { clearFx: 1 },
      { mood: [2, "focus"], ms: 2500 },
      { say: 2, text: "Right. Main point first, no jargon, who does what." },
      { jump: 2 },
    ],
  },

  m3: {
    backdrop: "office",
    script: [
      [{ enter: 3, to: 26 }, { enter: 6, from: "right", to: 78 }],
      { popup: "📧 New email from the client", x: 50, y: 14, cls: "mailp ring", ms: 2600 },
      { say: 6, text: "Is everything on track for Friday?", role: "as Ms. Jansen, the client" },
      { knockdown: 3 },
      { mood: [3, "sad"], ms: 2600 },
      { say: 3, text: "(It is NOT on track.)", hold: 900, role: "Azaam" },
      { say: 3, text: "Bad news, so: timely, empathetic, clear, honest." },
      { stamp: "T · E · C · H", color: "coral" },
      { say: 3, text: "We found a bug, so Friday won't work. New date: 21 November. Here is our plan." },
      { nod: 6 },
      { say: 6, text: "Thank you for telling me early.", role: "as Ms. Jansen" },
      [{ mood: [6, "happy"], ms: 2200 }, { victory: 3 }],
    ],
  },

  game1: {
    backdrop: "office",
    script: [
      [{ enter: 1, to: 12 }, { enter: 2, to: 28, after: 200 }, { enter: 3, from: "right", to: 88, after: 400 }],
      { say: 3, text: "Friday is saved. But look at the drafts we almost sent this week…", role: "Azaam" },
      [{ popup: "📧 Subject: problem", x: 60, y: 18, cls: "mailp" },
       { popup: "📧 …the payment API is returning a 401 after the token refresh…", x: 60, y: 40, cls: "mailp", after: 400 },
       { popup: "📧 Sorry sorry!! not our fault", x: 60, y: 62, cls: "mailp", after: 800 }],
      [{ shake: 1 }, { shake: 2, after: 150 }, { shake: 3, after: 300 }],
      { say: 1, text: "Your turn: rescue them! One message per round.", role: "Noman" },
      { stamp: "INBOX RESCUE", color: "sun" },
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
      { say: 4, text: "Same skills: a clear purpose, a clear structure. But now you also show HOW you know.", role: "Mohammed" },
      { say: 5, text: "Our example: AI coding assistants and debugging. We write it together.", role: "Mika" },
      { sparkle: 1, x: 38, y: 20 },
    ],
  },

  m4: {
    backdrop: "campus",
    script: [
      { enter: 4, to: 30 },
      { say: 4, text: "Step one of our thesis: the topic.", role: "Mohammed" },
      { popup: "📝 \"The Use of AI in IT\"", x: 70, y: 22, cls: "card2" },
      { say: 4, text: "Way too big. That's ten years of research!" },
      [{ shake: 4 }, { mood: [4, "facepalm"], ms: 2000 }],
      { clearFx: 1 },
      { mood: [4, "focus"], ms: 3500 },
      { say: 4, text: "Feasible. Interesting. Novel. Ethical. Relevant." },
      { stamp: "F · I · N · E · R", color: "teal" },
      { popup: "📝 How do AI coding assistants affect the time bachelor IT students need to fix bugs?", x: 70, y: 26, cls: "card2" },
      [{ mood: [4, "happy"], ms: 2000 }, { jump: 4 }],
      { say: 4, text: "A question we can actually answer!" },
    ],
  },

  m5: {
    backdrop: "campus",
    script: [
      { enter: 5, to: 28 },
      { say: 5, text: "Mohammed has the question. I find the evidence.", role: "Mika" },
      { popup: "📄 \"…found and fixed syntax errors 12% <u>quicker</u> than the control group…\"", x: 72, y: 28, cls: "card2" },
      { walk: [5, 50] },
      { say: 5, text: "Wait: Lee and Park's sentence, three words swapped… and no source?" },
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
    cast: { 1: { x: 70, height: 270 }, 3: { x: 86, height: 270 } },
    script: [
      { enter: 6, to: 28 },
      { say: 6, text: "We have a question and sources. Now the jury asks: why should we trust it?", role: "Vitor" },
      [{ place: [1, 70] }, { place: [3, 86] }],
      { say: 1, text: "Students with AI were faster. How do you know it's not chance?", role: "jury" },
      { shake: 6 },
      { outfit: [6, "special"] },
      { pose: 6 },
      { say: 6, text: "Claim + grounds + warrant. And these are my limitations." },
      [{ nod: 1 }, { nod: 3, after: 150 }],
      { say: 3, text: "Convincing. And the conclusion answers your question.", role: "jury" },
      [{ mood: [6, "laugh"], ms: 2000 }, { jump: 6 }],
      { stamp: "DEFENDED!", color: "teal" },
    ],
  },

  game2: {
    backdrop: "campus",
    script: [
      [{ enter: 4, to: 22 }, { enter: 5, to: 50, after: 200 }, { enter: 6, from: "right", to: 78, after: 400 }],
      { say: 6, text: "Defended! But before that, our first draft looked like this…", role: "Vitor" },
      { popup: "📄 <b>Draft 1</b> · introduction · literature review · results", x: 50, y: 12, cls: "card2", ms: 3000 },
      [{ shake: 4 }, { mood: [4, "facepalm"], ms: 2000 }],
      { outfit: [5, "special"] },
      { pose: 5 },
      { say: 5, text: "Three mistakes per page. Can your team find them?", role: "Mika" },
      { stamp: "THESIS DETECTIVE", color: "sun" },
    ],
  },

  end: {
    backdrop: "hall", names: true,
    script: [
      [{ enter: 1, to: 10 }, { enter: 2, to: 26, after: 200 }, { enter: 3, to: 42, after: 400 },
       { enter: 4, from: "right", to: 58, after: 100 }, { enter: 5, from: "right", to: 74, after: 300 }, { enter: 6, from: "right", to: 90, after: 500 }],
      { say: 1, text: "A crashing server became three clear messages.", role: "Noman" },
      { say: 6, text: "A topic that was too big became a thesis the jury trusts.", role: "Vitor" },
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
