/* Presenter app.
   Everything lives on one fixed 1600×900 deck that is scaled to the screen, so nothing scrolls.
   Every section is a short list of SLIDES; Next / → / Space / PageDown walks through them
   (and through the 5 concepts one by one), then on to the next section. */
(() => {
  const C = window.CONTENT;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem("sic." + k)) ?? d; } catch { return d; } },
    set: (k, v) => localStorage.setItem("sic." + k, JSON.stringify(v)),
  };
  const V = "?v=" + (window.ASSET_V || 1);

  const PAGES = [...C.sections, { id: "summary", type: "summary", nav: "Summary notes", part: 0 }];
  const img = (m, kind = "head") => `assets/characters/${C.members[m].img}-${kind}.png`;
  const face = (m, mood) => { const n = C.members[m].faces; return n ? img(m, "face" + Math.min(mood, n)) : img(m); };
  const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const partTag = (p) => (p.part === 1 ? "PART 1 · WORKPLACE" : p.part === 2 ? "PART 2 · THESIS" : "SESSION");
  const timeTag = (p) => (p.minutes ? `MIN ${p.start}–${p.start + p.minutes}` : p.start !== undefined ? `MIN ${p.start}` : "HANDOUT");
  const lead = (p) => p.member || (p.host && p.host.length ? p.host[0] : 1);

  /* ---------------- deck scaling ---------------- */
  const deck = $("#deck");
  function scaleDeck() {
    const k = Math.min(innerWidth / 1600, innerHeight / 900);
    deck.style.transform = `scale(${k})`;
    const op = document.querySelector(".opening");   // the opening screen fills the whole window, its content scales like the deck
    if (op) { op.style.setProperty("--k", k); op.style.setProperty("--side", Math.max(0, (innerWidth - 1600 * k) / 2) + "px"); }
  }
  addEventListener("resize", scaleDeck); scaleDeck();

  /* shrink text inside .fit boxes until it fits (never a scrollbar) */
  function fit(el) {
    if (!el || !el.isConnected) return;
    el.style.fontSize = "";
    const base = parseFloat(getComputedStyle(el).fontSize);
    let k = 1;
    while (el.scrollHeight > el.clientHeight + 2 && k > 0.5) { k -= 0.04; el.style.fontSize = base * k + "px"; }
  }
  const fitAll = (root) => $$(".fit", root).forEach(fit);

  /* ---------------- toast + sound ---------------- */
  let toastT;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2200);
  }
  let actx;
  function beep(freq = 660, dur = 0.12, times = 1) {
    try {
      actx = actx || new AudioContext();
      for (let i = 0; i < times; i++) {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = "square"; o.frequency.value = freq; g.gain.value = 0.08;
        o.connect(g).connect(actx.destination);
        const t0 = actx.currentTime + i * (dur + 0.08);
        o.start(t0); o.stop(t0 + dur);
      }
    } catch { /* audio not allowed yet */ }
  }

  /* ---------------- character reactions ---------------- */
  const cheer = (msg) => { const st = window.Cast && Cast.Stage.current; if (st && st.el.isConnected) st.cheer(msg); };
  const alarm = (msg) => { const st = window.Cast && Cast.Stage.current; if (st && st.el.isConnected) st.alarm(msg); };
  const PRAISE = ["That's it!", "Nailed it!", "Exactly!", "See? Easy.", "Good one!"];
  const praise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];

  /* ---------------- scoreboard ---------------- */
  let teams = store.get("teams", C.teams.map((n) => ({ name: n, pts: 0 })));
  function saveTeams() { store.set("teams", teams); renderScores(); }
  function addPoints(i, n) {
    teams[i].pts = Math.max(0, teams[i].pts + n); saveTeams();
    if (n > 0) {
      toast(`+${n} for ${teams[i].name}!`); beep(880, 0.08, 2); cheer(`+${n} ${teams[i].name}!`);
      const el = $$("#scoreboard .team")[i]; if (el) { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
    }
  }
  function renderScores() {
    const max = Math.max(...teams.map((t) => t.pts));
    const sb = $("#scoreboard"); sb.innerHTML = "";
    teams.forEach((t, i) => {
      const el = h(`<div class="team ${max > 0 && t.pts === max ? "leader" : ""}">
        <span class="tname" contenteditable="true" spellcheck="false" title="Click to rename">${t.name}</span>
        <button title="-1">−</button><span class="pts">${t.pts}</span><button title="+1">+</button></div>`);
      const [minus, plus] = $$("button", el);
      minus.onclick = () => addPoints(i, -1);
      plus.onclick = () => addPoints(i, 1);
      const nm = $(".tname", el);
      nm.onblur = () => { teams[i].name = nm.textContent.trim() || t.name; saveTeams(); };
      nm.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); nm.blur(); } };
      sb.appendChild(el);
    });
    const reset = h(`<button class="ghost" title="Reset all points">↺</button>`);
    reset.onclick = () => { if (confirm("Reset all team points to 0?")) { teams.forEach((t) => (t.pts = 0)); saveTeams(); } };
    sb.appendChild(reset);
    $$(".team-select").forEach(fillTeamSelect);
  }
  function fillTeamSelect(sel) {
    const v = sel.value; sel.innerHTML = teams.map((t, i) => `<option value="${i}">${t.name}</option>`).join(""); if (v) sel.value = v;
  }
  function awardBox(getPoints, label = "Give points") {
    const box = h(`<div class="award noprint"><select class="team-select"></select><button class="btn go sm">${label}</button></div>`);
    fillTeamSelect($("select", box));
    $("button", box).onclick = () => { const n = getPoints(); if (n > 0) addPoints(+$("select", box).value, n); };
    return box;
  }

  /* ---------------- clocks ---------------- */
  const session = store.get("session", { running: false, startedAt: 0, elapsed: 0 });
  function sessionSeconds() { return session.elapsed + (session.running ? (Date.now() - session.startedAt) / 1000 : 0); }
  $("#sessionToggle").onclick = () => {
    if (session.running) { session.elapsed = sessionSeconds(); session.running = false; }
    else { session.startedAt = Date.now(); session.running = true; }
    store.set("session", session); tick();
  };
  $("#sessionReset").onclick = () => { if (confirm("Reset the 75-minute session clock?")) { Object.assign(session, { running: false, startedAt: 0, elapsed: 0 }); store.set("session", session); tick(); } };

  let phase = null; // {label, end, total}
  function startPhase(label, minutes) {
    phase = { label, end: Date.now() + minutes * 60000, total: minutes * 60 };
    $(".timer").classList.remove("done"); $("#bigTimer").classList.remove("done"); beep(520); tick();
  }
  $$("[data-phase]").forEach((b) => (b.onclick = () => startPhase(b.dataset.phase, +b.dataset.min)));
  $("#phaseStop").onclick = () => { phase = null; tick(); };
  // pause / resume (voice: "please pause the timer" / "please resume the timer", or the secret "The World")
  function pausePhase() { if (!phase || phase.paused) return false; phase.paused = Math.max(0, phase.end - Date.now()); tick(); return true; }
  function resumePhase() { if (!phase || phase.paused === undefined) return false; phase.end = Date.now() + phase.paused; delete phase.paused; tick(); return true; }

  /* big timer: the same phase timer as a full-screen pop-up, readable from the back of the room (button ⛶ or key T) */
  const big = $("#bigTimer");
  const openBig = () => { big.classList.add("on"); tick(); };
  const closeBig = () => big.classList.remove("on");
  $("#phaseBig").onclick = () => (big.classList.contains("on") ? closeBig() : openBig());
  $(".x", big).onclick = closeBig;
  big.onclick = (e) => { if (e.target === big) closeBig(); };
  $$("[data-big]", big).forEach((b) => (b.onclick = () => startPhase(b.dataset.big, +b.dataset.min)));
  $(".bt-stop", big).onclick = () => { phase = null; tick(); };

  function tick() {
    const s = sessionSeconds();
    $("#sessionClock").textContent = mmss(s);
    $("#sessState").textContent = session.running ? "PLAY" : "PAUSE";
    $("#sessionToggle").classList.toggle("on", session.running);
    $("#sessionClock").classList.toggle("over", s > 75 * 60);
    const tb = $(".timer"), bt = $("#bigTimer");
    if (!phase || phase.paused === undefined) deck.classList.remove("world-still");   // time flows again
    if (phase) {
      const left = Math.max(0, (phase.paused !== undefined ? phase.paused : phase.end - Date.now()) / 1000);
      $("#phaseClock").textContent = $(".bt-clock", bt).textContent = mmss(Math.ceil(left));
      $("#phaseLabel").textContent = $(".bt-label", bt).textContent = phase.paused !== undefined ? "⏸ PAUSED" : phase.label.toUpperCase();
      [tb, bt].forEach((x) => x.classList.toggle("paused", phase.paused !== undefined));
      $(".bt-bar i", bt).style.width = `${(left / phase.total) * 100}%`;
      [tb, bt].forEach((x) => { x.classList.remove("done"); x.classList.toggle("running", left > 30); x.classList.toggle("low", left <= 30 && left > 0); });
      if (left <= 0) { [tb, bt].forEach((x) => { x.classList.remove("low", "running"); x.classList.add("done"); }); beep(440, 0.25, 3); toast(`${phase.label} time is up!`); alarm("Time's up!"); phase = null; }
    } else {
      $("#phaseClock").textContent = "--:--"; $("#phaseLabel").textContent = "TIMER";
      if (!bt.classList.contains("done")) { $(".bt-clock", bt).textContent = "--:--"; $(".bt-label", bt).textContent = "PICK A TIMER"; $(".bt-bar i", bt).style.width = "0"; }
      [tb, bt].forEach((x) => x.classList.remove("running", "low", "paused"));
    }
  }
  setInterval(tick, 250);

  /* ---------------- modal (reveals) ---------------- */
  const modal = $("#modal");
  function openModal(kicker, html) {
    $("#modalKicker").textContent = kicker;
    $("#modalBody").innerHTML = html;
    modal.classList.add("on");
    requestAnimationFrame(() => fit($("#modalBody")));
  }
  function closeModal() { modal.classList.remove("on", "tool"); }
  /* modal with an interactive tool inside (no shrink-to-fit) */
  function openTool(kicker, el) {
    $("#modalKicker").textContent = kicker;
    const body = $("#modalBody"); body.innerHTML = ""; body.style.fontSize = ""; body.appendChild(el);
    modal.classList.add("on", "tool");
  }
  $(".x", modal).onclick = closeModal;
  modal.onclick = (e) => { if (e.target === modal) closeModal(); };
  function revealBtn(label, html, after) {
    const b = h(`<button class="btn primary reveal-btn">👁 ${label}</button>`);
    b.onclick = () => { openModal(label, html); cheer(praise()); if (after) after(); };
    return b;
  }


  /* ---------------- email checker (Members 2 & 3) ----------------
     A team types (or pastes) its email; every check runs live. Which checks an activity uses is set in
     js/content.js (activity.checker.checks). The checks are simple text rules: a helper for the discussion,
     not a replacement for the peer checklist. */
  const RX = {
    filler: /\b(just|basically|actually|really|very|quite|in order to|with regards? to|i wanted to|quick email|might possibly|possibly|maybe|kind of|sort of|as you know|at this point in time|due to the fact that)\b/gi,
    jargon: /\b(API|401|404|500|tokens?|middleware|race condition|regression|auth|endpoint|deploy(?:ment)?|UI|refactor(?:ing)?|merge|repo|hotfix|stack ?trace|null pointer)\b/g,
    passive: /\b(?:is|are|was|were|be|been|being)\s+(?:\w+ly\s+)?(?:\w+ed|done|made|found|given|taken|seen|told|sent|built|put|known|shown|written|broken|chosen|held)\b/gi,
    spelling: /\b(alot|the fix are|their is|loggin|recieve[ds]?|definately|wich|untill|seperate|occured|tommorow|adress|wether|accomodate)\b|\b(\w+)\s+\2\b/gi,
    delay: /\b(not be ready|won'?t be ready|will not be ready|delay(?:ed)?|late|miss(?:ed)?|postpone[ds]?|moved?|new (?:release |delivery )?date|not on track|behind)\b/i,
    request: /\b(could you|can you|would you|please|i need|we need)\b/i,
    time: /\b(today|tomorrow|tonight|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d{1,2}[:.]\d{2}|\d{1,2}\s?(?:am|pm)|end of (?:the )?(?:day|week)|\d{1,2} (?:january|february|march|april|may|june|july|august|september|october|november|december))\b/i,
    sorry: /\b(sorry|apologi[sz]e|apologies)\b/gi,
    blame: /\b(their fault|not our fault|(?:his|her|their) mistake|because of (?:daan|him|her|them|the backend team|the other team)|blame|mistakes were made)\b/i,
    aggressive: /(as i (?:already )?(?:said|mentioned|wrote)|per my (?:last|previous) (?:e-?mail|message)|as previously stated|i already asked|still waiting|!!+|\?\?+)/i,
    plan: /\b(plan|next step|we will|we'?ll|i will|i'?ll|deliver on|propose|by (?:monday|tuesday|wednesday|thursday|friday)|i can come|instead)\b/i,
    signoff: /^\s*(kind regards|best regards|warm regards|regards|best|thanks(?: a lot)?|thank you|cheers|sincerely)\b[ ,!.]*$/i,
    greeting: /^\s*(hi|hello|dear|hey|good (?:morning|afternoon))\b[^!?]{0,40}$/i,
  };
  const words = (t) => t.match(/[A-Za-zÀ-ÿ0-9'’-]+/g) || [];
  const count = (t, rx) => (t.match(new RegExp(rx.source, rx.flags.includes("g") ? rx.flags : rx.flags + "g")) || []).length;
  function parseEmail(raw) {
    let lines = raw.replace(/\r/g, "").split("\n");
    const subj = lines.find((l) => /^\s*subject\s*:/i.test(l)) || "";
    lines = lines.filter((l) => l !== subj);
    const so = lines.findIndex((l) => RX.signoff.test(l));
    const sign = so >= 0 ? lines.slice(so).filter((l) => l.trim()) : [];
    if (so >= 0) lines = lines.slice(0, so);
    const gi = lines.findIndex((l) => l.trim());
    if (gi >= 0 && RX.greeting.test(lines[gi])) lines = lines.slice(gi + 1);
    const text = lines.join("\n").trim();
    return { subj, sign, text, sentences: text.split(/(?<=[.!?])\s+/).filter((x) => x.trim()), paras: text.split(/\n+/).filter((x) => x.trim()) };
  }
  const CHECKS = {
    early: (e) => { const first = e.sentences.slice(0, 2).join(" "); const ok = RX.delay.test(first) || RX.request.test(first);
      return [ok, ok ? "The main point is in the first two sentences." : "Put the main point (the delay or your request) in the first two sentences."]; },
    words: (e, c) => { const n = words(e.text).length; return [n > 0 && n <= c.maxWords, `${n} words (max ${c.maxWords}, without greeting and sign-off).`]; },
    filler: (e) => { const n = count(e.text, RX.filler); return [n === 0, n ? `${n} filler word${n > 1 ? "s" : ""}: delete them.` : "No filler words."]; },
    jargon: (e, c) => { const n = count(e.text, RX.jargon); return [n === 0, n ? `${n} technical term${n > 1 ? "s" : ""} ${c.reader ? "for " + c.reader : ""}: replace, don't explain.` : "No jargon for this reader."]; },
    passive: (e) => { const n = count(e.text, RX.passive);
      return [n <= 2, !n ? "Active voice: clear who does what." : n <= 2 ? `${n} passive phrase${n > 1 ? "s" : ""}: fine if on purpose (who does it doesn't matter).` : `${n} passive phrases: is it clear who does what?`]; },
    spelling: (e) => { const n = count(e.subj + " " + e.text, RX.spelling); return [n === 0, n ? `${n} spelling or grammar trap${n > 1 ? "s" : ""} found.` : "No common spelling traps found (still read it aloud!)."]; },
    paragraphs: (e) => { const long = e.paras.some((p) => words(p).length > 45); const ok = e.paras.length >= 3 && !long;
      return [ok, ok ? `${e.paras.length} short paragraphs: easy to scan.` : long ? "A paragraph is longer than 45 words: split it." : "Use at least 3 short paragraphs (one idea each)."]; },
    ask: (e) => { const ok = (/\?/.test(e.text) || RX.request.test(e.text)) && RX.time.test(e.text);
      return [ok, ok ? "Clear ask with a deadline." : "End with a clear question and a deadline (what, who, by when)."]; },
    sorry: (e) => { const n = count(e.text, RX.sorry); return [n <= 1, n > 1 ? `"Sorry" ${n} times: polite, not over-apologising.` : "Polite without over-apologising."]; },
    blame: (e) => { const ok = !RX.blame.test(e.text); return [ok, ok ? "No blaming: you own it." : "Sounds like blaming someone: use \"we\" and own it."]; },
    aggressive: (e) => { const ok = !RX.aggressive.test(e.text); return [ok, ok ? "Friendly tone." : "Sounds passive-aggressive (\"as I already said\", \"!!\"): rephrase."]; },
    plan: (e) => { const ok = RX.plan.test(e.text); return [ok, ok ? "Brings a plan or next step." : "Add a plan or next step."]; },
    signature: (e) => { const ok = e.sign.length >= 2; return [ok, ok ? "Sign-off with your name." : "Add a sign-off and your name (and role for a client)."]; },
  };
  const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  function highlight(raw) {
    let html = esc(raw);
    [["spelling", "m-sp"], ["passive", "m-pa"], ["jargon", "m-ja"], ["filler", "m-fi"]].forEach(([k, cls]) => {
      html = html.replace(new RegExp(RX[k].source, RX[k].flags.includes("g") ? RX[k].flags : RX[k].flags + "g"), (m) => `<mark class="${cls}">${m}</mark>`);
    });
    return html.replace(/\n/g, "<br>");
  }
  function checkerBtn(a) {
    const c = a.checker;
    const b = h(`<button class="btn sun">🔍 Email checker</button>`);
    b.onclick = () => {
      const el = h(`<div class="checker">
        <div class="ck-left"><textarea spellcheck="true" placeholder="Type or paste your team's email here…&#10;&#10;Subject: …&#10;Hi …,&#10;…&#10;Kind regards,&#10;Name"></textarea>
          <div class="ck-legend"><mark class="m-fi">filler</mark><mark class="m-ja">jargon</mark><mark class="m-pa">passive</mark><mark class="m-sp">spelling</mark></div>
          <div class="ck-preview"></div></div>
        <div class="ck-right"><div class="ck-score"></div><ul class="ck-list"></ul></div></div>`);
      const ta = $("textarea", el);
      let passed = 0;
      const run = () => {
        const e = parseEmail(ta.value), empty = !ta.value.trim();
        const res = c.checks.map((k) => (CHECKS[k] ? CHECKS[k](e, c) : [false, k]));
        passed = empty ? 0 : res.filter((r) => r[0]).length;
        $(".ck-list", el).innerHTML = res.map(([ok, note]) => `<li class="${empty ? "" : ok ? "ok" : "no"}">${empty ? "·" : ok ? "✓" : "✗"} ${note}</li>`).join("");
        $(".ck-score", el).innerHTML = empty ? `Reader: <b>${c.reader || "your reader"}</b>` : `<b>${passed}</b> / ${res.length} checks passed`;
        $(".ck-preview", el).innerHTML = empty ? "" : highlight(ta.value);
      };
      ta.oninput = run; run();
      $(".ck-right", el).appendChild(awardBox(() => passed, "Give these points"));
      openTool("Email checker", el);
      setTimeout(() => ta.focus(), 50);
    };
    return b;
  }

  /* ---------------- building blocks ---------------- */
  function head(kicker, title, extra) {
    const el = h(`<div class="slide-head"><div><div class="kicker">${kicker}</div><h2>${title}</h2></div><div class="tools"></div></div>`);
    (extra || []).forEach((x) => x && $(".tools", el).appendChild(x));
    return el;
  }
  function timerBtn(label, min) {
    const b = h(`<button class="btn go">⏱ ${min} min</button>`);
    b.onclick = () => startPhase(label, min);
    return b;
  }
  function checklist(items) {
    const box = h(`<div class="card list"><div class="card-k">Scoring checklist · 1 point each</div><div class="checklist"></div></div>`);
    const list = $(".checklist", box);
    items.forEach((it) => list.appendChild(h(`<label><input type="checkbox"> <span>${it}</span></label>`)));
    const count = () => $$("input:checked", list).length;
    box.appendChild(awardBox(() => { const n = count(); $$("input", list).forEach((i) => (i.checked = false)); return n; }, "Give checked points"));
    list.onchange = (e) => {
      if (count() === items.length) { cheer("Full score!"); return; }
      const st = window.Cast && Cast.Stage.current;
      const r = st && Object.values(st.cast).find((x) => x.el.style.visibility !== "hidden");
      if (r && e.target.checked) r.hop();
    };
    return box;
  }

  /* split layout: the presenter stands on the left, content on the right */
  function split(v, p, cls = "") {
    const el = h(`<div class="s-split ${cls}"><div class="col-pres"></div><div class="col-main"></div></div>`);
    v.appendChild(el);
    const rig = presenter(p, $(".col-pres", el));
    return { main: $(".col-main", el), rig };
  }
  function presenter(p, host) {
    if (!window.Cast) return null;
    const st = new Cast.Stage(host, "presenter");
    st.el.classList.add("presenter", "p" + p.part);
    const who = lead(p);
    const r = st.add(who, { x: 50, height: 400, name: C.members[who].name });
    return r;
  }

  /* animated scene (js/skits.js) */
  function stage(p, host, fromEnd) {
    const sk = window.SKITS && window.SKITS[p.id];
    if (!sk || !window.Cast) return null;
    const st = new Cast.Stage(host, sk.backdrop || (p.part === 2 ? "campus" : "office"));
    const name = (m) => (sk.names ? C.members[m].name : undefined);
    Object.entries(sk.cast || {}).forEach(([m, o]) => st.add(+m, { ...o, hidden: true, name: name(+m) }));
    JSON.stringify(sk.script).replace(/"(?:enter|walk|exit|place|say|jump|hop|shake|spin|nod|mood|outfit|prop|clearProps|victory|knockdown|pose)":\[?(\d)/g,
      (all, m) => { st.add(+m, { hidden: true, x: -20, name: name(+m) }); return all; });
    st.reset = () => {
      Object.entries(st.cast).forEach(([m, r]) => {
        r.el.style.visibility = "hidden"; r.place(-20); r.clearProps(); r.mood(null); r.stopSprite && r.stopSprite();
        if (r.outfitName !== "outfit") {
          r.outfitName = "outfit";
          r.el.querySelector(".outfit").src = `assets/rigs/member${m}/outfit.png${V}`;
          r.el.querySelector(".body").src = `assets/rigs/member${m}/body.png${V}`;
        }
        if (r.framed) r.idle();
      });
    };
    st.final = () => {
      const l = st.cast[p.member] || Object.values(st.cast)[0];
      if (l && l.el.style.visibility === "hidden") { l.el.style.visibility = ""; l.place(30); }
      st.el.querySelector(".fx").innerHTML = "";
    };
    // presenter mode: every Next press plays one line of the scene; the bubble stays until the next click
    st.script = sk.script;
    st.presenter = true;
    st.beatList = st.beats(sk.script);
    st.beat = fromEnd ? st.beatList.length - 1 : 0;
    st.el.querySelector('[data-a="replay"]').onclick = () => st.playBeat(st.beat || 0, true);
    setTimeout(() => st.el.isConnected && st.playBeat(st.beat, st.beat > 0), 250);
    return st;
  }

  /* ================= SLIDES ================= */

  /* 1 · opening scene: big animated stage + title + core question */
  function sceneSlide(p) {
    let st = null;
    const nb = () => (st && st.beatList ? st.beatList.length : 1);
    return { name: "Scene", sub: () => [st ? st.beat || 0 : 0, nb()],
      step(d) {
        if (!st || !st.el.isConnected) return false;
        const j = (st.beat || 0) + d;
        if (j < 0 || j >= nb()) return false;
        st.playBeat(j, d < 0); renderStepper(); return true;
      },
      render(v, fromEnd) {
      const s = h(`<div class="s-scene ${p.intro ? "has-intro" : ""}"><div class="scene-wrap"></div>
        <div class="scene-info">
          <div class="title-block">
            <div class="kicker">${partTag(p)} · ${timeTag(p)}</div>
            <h1>${p.title}</h1>
            ${p.member ? `<div class="sub"><b>${C.members[p.member].name}</b> · ${p.sub || ""}</div>` : ""}
          </div>
          <div class="core-card"><span class="ask">${p.core ? "CORE QUESTION" : p.id === "end" ? "TAKE AWAY" : p.type === "game" ? "THE GAME" : "TODAY"}</span>
            <div class="fit">${p.core || p.lead || ""}${p.intro ? `<p class="intro">${p.intro}</p>` : ""}${p.future ? `<p class="intro"><b class="later">USE IT LATER</b> ${p.future}</p>` : ""}</div></div>
        </div></div>`);
      v.appendChild(s);
      st = stage(p, $(".scene-wrap", s), fromEnd);
      if (p.timer) $(".core-card", s).appendChild(timerBtn("Challenge", p.timer));
    } };
  }

  /* default key-frame visual: idea board (frame 1) → WEAK stamped ✗ (frame 2) → BETTER stamped ✓ (frame 3).
     `idea` in content.js is either { stat, label, src } or { chips: [...], flow: true|false, label } */
  function kfVisual(c) {
    const x = c.idea || {};
    const idea = x.stat
      ? `<div class="kv-stat"><b>${x.stat}</b><span>${x.label || ""}${x.src ? `<small>${x.src}</small>` : ""}</span></div>`
      : `<div class="kv-chips${x.flow ? " flow" : ""}">${x.label ? `<label>${x.label}</label>` : ""}${(x.chips || []).map((t, k) => `<i style="--k:${k}">${t}</i>`).join(x.flow ? "<em>→</em>" : "")}</div>`;
    return `<div class="kv"><div class="kv-idea">${idea}</div>
      <div class="kv-pair">
        <div class="kv-msg weak fit"><span class="kv-tag">✗ WEAK</span><div class="kv-txt">${c.weak}</div><i class="kv-stamp">✗</i></div>
        <div class="kv-msg better fit"><span class="kv-tag">✓ BETTER</span><div class="kv-txt">${c.better}</div><i class="kv-stamp">✓</i></div>
      </div></div>`;
  }

  /* 2 · the 5 concepts, one per Next press (concepts with `frames`: one key frame per Next press) */
  function conceptSlide(p) {
    let idx = 0, fi = 0, rig = null, root = null;
    const n = p.concepts.length;
    const nf = (i) => (p.concepts[i].frames || []).length;
    /* key frames: reveal frame f (0-based); the visual gets classes s1..s(f+1) for its CSS animations */
    const frame = (f) => {
      fi = f;
      const kf = $(".kf", root); if (!kf) return;
      const before = window.KV && KV.pre(kf);
      for (let k = 1; k <= 6; k++) kf.classList.toggle("s" + k, k <= f + 1);
      $$(".kf-step", kf).forEach((el, j) => { el.classList.toggle("on", j === f); el.classList.toggle("done", j < f); });
      if (window.KV) KV.post(kf, f, before);
    };
    const show = (i, f = 0) => {
      idx = i;
      const c = p.concepts[i];
      $$(".tabs button", root).forEach((b, j) => { b.classList.toggle("on", i === j); if (j <= i) b.classList.add("seen"); });
      const card = $(".concept-card", root);
      const compare = `<div class="compare"><div class="weak"><span>✗ WEAK</span>${c.weak}</div><div class="better"><span>✓ BETTER</span>${c.better}</div></div>`;
      const keys = `<div class="keys">${c.keys.split(",").map((k) => `<i>${k.trim()}</i>`).join("")}</div>`;
      const title = `<h3>${c.term}</h3>`;
      card.classList.toggle("has-kf", !!c.frames);
      card.classList.remove("open");
      card.innerHTML = c.frames
        ? `<div class="kf"><div class="kf-head">${title}<button class="kf-more" title="Show / hide the full explanation (E)"><span class="o">📖 Full explanation ▸</span><span class="c">✕ Hide explanation</span></button></div>
            <div class="kf-vis">${c.visual || (c.vis && window.KV ? KV.build(c.vis) : kfVisual(c))}</div>
            <ol class="kf-steps">${c.frames.map((x, j) => `<li class="kf-step"><b>${j + 1}</b><div><strong>${x.t}</strong><span>${x.s}</span></div></li>`).join("")}</ol></div>
          <aside class="kf-side"><div class="fit"><div class="kf-label">THE FULL EXPLANATION</div><div class="ctext">${c.text}</div>${c.visual || c.vis ? compare : ""}${keys}</div></aside>`
        : `<div class="fit">${title}<div class="ctext">${c.text}</div>${compare}${keys}</div>`;
      card.classList.remove("swap"); void card.offsetWidth; card.classList.add("swap");
      const more = $(".kf-more", card);
      if (more) more.onclick = () => { card.classList.toggle("open"); requestAnimationFrame(() => $$(".fit", card).forEach(fit)); setTimeout(() => $$(".fit", card).forEach(fit), 500); };
      $$(".fit", card).forEach(fit);
      if (c.frames) frame(Math.min(f, c.frames.length - 1));
      if (rig) { rig.hop(); rig.say(c.term, { hold: 1600, type: false }).then(() => rig.hush()); }
      renderStepper();
    };
    return {
      name: "Concepts", sub: () => [idx, n, fi, nf(idx)],
      render(v, fromEnd) {
        const sp = split(v, p); rig = sp.rig; root = sp.main;
        root.appendChild(head(`${partTag(p)} · THE 5 CONCEPTS · ~${p.minutes - 2} MIN`, p.title, [timerBtn("Explain", p.minutes - 2)]));
        const tabs = h(`<div class="tabs"></div>`);
        p.concepts.forEach((c, i) => { const b = h(`<button>${c.term}</button>`); b.onclick = () => show(i); tabs.appendChild(b); });
        root.appendChild(tabs);
        root.appendChild(h(`<div class="card concept-card"></div>`));
        show(fromEnd ? n - 1 : 0, fromEnd ? nf(n - 1) - 1 : 0);
      },
      step(d) {
        const f = fi + d;
        if (nf(idx) && f >= 0 && f < nf(idx)) { frame(f); return true; }
        const j = idx + d; if (j < 0 || j >= n) return false;
        show(j, d < 0 ? nf(j) - 1 : 0); return true;
      },
    };
  }

  /* 3 · activity */
  function activitySlide(p, last) {
    const a = p.activity;
    return { name: "Activity", render(v) {
      const { main } = split(v, p);
      main.appendChild(head(`ACTIVITY · ${a.minutes} MIN`, a.name, [timerBtn("Activity", a.minutes)]));
      const body = h(`<div class="act-body"></div>`);
      main.appendChild(body);
      const intro = `${a.note ? `<div class="note-draft">✎ ${a.note}</div>` : ""}<p class="act-intro">${a.intro}</p>`;

      if (a.kind === "vote") {
        const votes = a.options.map(() => 0), phone = a.options.map(() => 0);   // hand votes + phone votes
        const col = h(`<div class="col fit">${intro}<div class="three"></div></div>`);
        const upd = () => {
          const tot = votes.map((x, j) => x + phone[j]), mx = Math.max(...tot);
          $$(".opt", col).forEach((c, j) => { $(".votes", c).textContent = tot[j] ? `${tot[j]} ★${phone[j] ? ` (📱${phone[j]})` : ""}` : ""; c.classList.toggle("voted", mx > 0 && tot[j] === mx); });
        };
        a.options.forEach((o, i) => {
          const el = h(`<div class="card opt"><span class="votes"></span><div class="card-k">${o.label}</div><div class="mail">${o.html}</div>
            <div class="vote-btns noprint"><button class="btn sm">+ vote</button><button class="btn sm">−</button></div></div>`);
          const [plus, minus] = $$("button", el);
          plus.onclick = () => { votes[i]++; beep(700, 0.05); upd(); };
          minus.onclick = () => { votes[i] = Math.max(0, votes[i] - 1); upd(); };
          $(".three", col).appendChild(el);
        });
        if (window.Live) Live.ask({ kind: "vote", qid: `vote-${p.id}`, title: a.name, q: "Which one would you send?", options: a.options.map((o) => o.label) },
          (ans) => { const before = phone.join(); phone.fill(0); Object.values(ans).forEach((x) => phone[x.c]++); if (phone.join() !== before) { upd(); if (col.isConnected) beep(700, 0.04); } });
        body.appendChild(col);
        body.appendChild(actions([awardBox(() => 2, "+2 best explanation"), revealBtn("Reveal answer", a.answer)]));
      }

      if (a.kind === "rewrite") {
        body.classList.add("two");
        body.appendChild(h(`<div class="col fit">${intro}<div class="mail">${a.text}</div></div>`));
        const right = h(`<div class="col"></div>`);
        right.appendChild(checklist(a.checklist));
        const extra = `${a.point ? `<p class="point"><b>What to point out:</b> ${a.point}</p>` : ""}${a.discuss ? `<p class="point"><b>Discuss:</b> ${a.discuss.join(" · ")}</p>` : ""}${a.bridge ? `<p class="point"><b>Bridge:</b> ${a.bridge}</p>` : ""}`;
        right.appendChild(actions([a.checker && checkerBtn(a), revealBtn("Reveal model rewrite", `<div class="mail">${a.answer}</div>${extra}`)]));
        body.appendChild(right);
      }

      if (a.kind === "cards") {
        body.classList.add("two");
        body.appendChild(h(`<div class="col fit">${intro}${a.cards.map((c) => `<div class="card scenario"><div class="card-k">${c.label}</div><p>${c.html}</p></div>`).join("")}</div>`));
        const right = h(`<div class="col"></div>`);
        right.appendChild(checklist(a.checklist));
        right.appendChild(actions([a.checker && checkerBtn(a), ...a.answers.map((x) => revealBtn(x.label, `<div class="mail">${x.html}</div><p class="point"><b>What to point out:</b> ${x.point}</p>`))]));
        body.appendChild(right);
      }

      if (a.kind === "topics") {
        body.appendChild(h(`<div class="col fit">${intro}<div class="three">${a.options.map((o) => `<div class="card opt"><div class="card-k">${o.label}</div><p class="big">${o.html}</p></div>`).join("")}</div>
          <ol class="steps">${a.tasks.map((t) => `<li>${t}</li>`).join("")}</ol></div>`));
        body.appendChild(actions([awardBox(() => 2, "+2 strong answer"), revealBtn("Reveal answer", a.answer)]));
      }

      if (a.kind === "investigation") {
        body.classList.add("two");
        const shown = a.evidence.slice(0, 3), hidden = a.evidence[3];
        body.appendChild(h(`<div class="col fit">${intro}<div class="ev">${shown.map((e) => `<div class="card"><div class="card-k">${e.label}</div><div class="mail">${e.html}</div></div>`).join("")}</div></div>`));
        const right = h(`<div class="col"><div class="card fit qs"><div class="card-k">Your questions</div><ol class="steps">${a.questions.map((t) => `<li>${t}</li>`).join("")}</ol></div></div>`);
        right.appendChild(actions([awardBox(() => 1, "+1 per correct answer"),
          revealBtn("Reveal answers + correct APA", `${a.answer}${hidden ? `<div class="card"><div class="card-k">${hidden.label}</div><div class="mail">${hidden.html}</div></div>` : ""}`)]));
        body.appendChild(right);
      }

      if (a.kind === "jury") {
        body.classList.add("two");
        const left = h(`<div class="col">${a.intro ? `<p class="act-intro">${a.intro}</p>` : ""}<div class="card fit"><div class="card-k">Your 60-second pitch</div><ol class="steps">${a.tasks.map((t) => `<li>${t}</li>`).join("")}</ol><p class="tip"><b>Tip:</b> ${a.tip}</p></div></div>`);
        const pitch = h(`<button class="btn go">⏱ 60 s pitch</button>`); pitch.onclick = () => startPhase("Pitch", 1);
        left.appendChild(actions([pitch]));
        const right = h(`<div class="col"><div class="card jury"><div class="card-k">Jury question</div><p class="jq">Press the button to draw a question.</p></div>
          <div class="card fit grad"><div class="card-k">At your real graduation, the jury expects</div><ul class="steps">${a.graduation.map((g) => `<li>${g}</li>`).join("")}</ul></div></div>`);
        const draw = h(`<button class="btn danger">🎲 Draw jury question</button>`);
        let lastQ = -1;
        draw.onclick = () => {
          let i; do { i = Math.floor(Math.random() * a.jury.length); } while (i === lastQ && a.jury.length > 1);
          lastQ = i; const q = $(".jq", right); q.textContent = a.jury[i]; q.classList.remove("pop"); void q.offsetWidth; q.classList.add("pop"); beep(330, 0.1, 2);
        };
        right.appendChild(actions([draw, awardBox(() => 2, "+2 best defence"), a.answer && revealBtn("Reveal model pitch", a.answer)]));
        body.appendChild(left); body.appendChild(right);
      }
      if (last) main.appendChild(future(p));
    } };
  }
  const actions = (items) => { const el = h(`<div class="actions"></div>`); items.forEach((x) => x && el.appendChild(x)); return el; };
  const future = (p) => h(`<div class="future"><b>USE IT LATER</b><span>${p.future}</span></div>`);


  /* final buzzer quiz: one question per Next press. A team buzzes (click its name or press 1–4), then click
     the option it says (or press A–D). Right: +1. Wrong: that team is out for this question, others can steal. */
  function quizSlide(p) {
    const Q = p.questions, n = Q.length, LET = "ABCD";
    let idx = 0, root = null, cur = null, out = new Set(), done = false, timer = null, t0 = 0;
    let phone = {};   // answers from phones for this question: pid -> {c, t, team}
    const keys = (e) => {
      if (!root || !root.isConnected) return document.removeEventListener("keydown", keys);
      if (e.target.closest?.("input, textarea, [contenteditable=true]")) return;
      const k = e.key.toUpperCase();
      if ("1234".includes(k) && k) buzz(+k - 1);
      else if (LET.includes(k) && k.length === 1) pick(LET.indexOf(k));
    };
    function bar() {
      clearInterval(timer); t0 = Date.now();
      timer = setInterval(() => {
        if (!root || !root.isConnected) return clearInterval(timer);
        const left = Math.max(0, p.seconds - (Date.now() - t0) / 1000);
        const b = $(".qz-bar i", root); if (b) b.style.width = `${(left / p.seconds) * 100}%`;
        if (left <= 0) { clearInterval(timer); if (!done) { beep(300, 0.2, 2); $(".qz-bar", root).classList.add("over"); window.Live && Live.update({ open: false }); } }
      }, 100);
    }
    function teamsRow() {
      $(".qz-teams", root).innerHTML = teams.map((t, i) => `<button class="qz-team ${cur === i ? "on" : ""} ${out.has(i) ? "out" : ""}" data-i="${i}"><kbd>${i + 1}</kbd>${t.name}</button>`).join("");
      $$(".qz-team", root).forEach((b) => (b.onclick = () => buzz(+b.dataset.i)));
    }
    function buzz(i) {
      if (done || out.has(i) || i >= teams.length) return;
      cur = i; beep(980, 0.12); teamsRow();
      $(".qz-status", root).innerHTML = `<b>${teams[i].name}</b> buzzed! Click their answer (or press A–D).`;
    }
    function pick(o) {
      const q = Q[idx]; if (done || o >= q.options.length) return;
      const opt = $$(".qz-opt", root)[o];
      if (cur === null) { $(".qz-status", root).innerHTML = "First click the team that buzzed (or press 1–4)."; opt.classList.remove("nudge"); void opt.offsetWidth; opt.classList.add("nudge"); return; }
      if (o === q.answer) {
        opt.classList.add("right"); done = true; clearInterval(timer);
        addPoints(cur, 1); finish(`<b>${teams[cur].name}</b> got it! +1`);
      } else {
        opt.classList.add("wrong"); beep(180, 0.3); alarm("Steal!");
        out.add(cur); const who = teams[cur].name; cur = null; teamsRow();
        if (out.size >= teams.length) finish("Nobody got it this time.");
        else $(".qz-status", root).innerHTML = `Not ${LET[o]}, ${who}. <b>Other teams: steal it!</b>`;
      }
    }
    function finish(msg) {
      done = true; clearInterval(timer);
      const q = Q[idx];
      $$(".qz-opt", root)[q.answer].classList.add("right");
      $(".qz-status", root).innerHTML = `${msg} <span class="qz-why">${q.why}</span>`;
      if (window.Live) { Live.update({ open: false, reveal: q.answer, why: q.why }); phoneRow(); }
    }
    /* phones: how many answered (per team) while the question is open; after the reveal, the counts per option
       and a button that gives +1 to every team whose phones mostly got it right */
    function phoneRow() {
      const el = root && $(".qz-phones", root); if (!el) return;
      const list = Object.values(phone), q = Q[idx], nP = Object.keys(Live.players).length;
      if (!nP && !list.length) { el.innerHTML = ""; return; }
      const per = teams.map((t, i) => { const a = list.filter((x) => x.team === i); return { n: a.length, ok: a.filter((x) => x.c === q.answer).length }; });
      el.innerHTML = `<span class="qp-n">📱 <b>${list.length}</b>/${nP} answered</span>` + per.map((x, i) =>
        `<span class="qp-t" style="--c:${Live.teamColor(i)}">${teams[i].name} ${done && x.n ? `<b>${x.ok}/${x.n}</b> ✓` : `<b>${x.n}</b>`}</span>`).join("");
      $$(".qz-opt", root).forEach((b, j) => {
        let c = $(".qz-pc", b); if (!c) { c = h(`<i class="qz-pc"></i>`); b.appendChild(c); }
        const k = list.filter((x) => x.c === j).length; c.textContent = done && k ? `📱 ${k}` : "";
      });
      const win = per.map((x, i) => (x.n && x.ok * 2 > x.n ? i : -1)).filter((i) => i >= 0);
      if (done && win.length && !$(".qp-award", el)) {
        const b = h(`<button class="btn go sm qp-award">+1 phone winners: ${win.map((i) => teams[i].name).join(", ")}</button>`);
        b.onclick = () => { win.forEach((i) => addPoints(i, 1)); b.remove(); };
        el.appendChild(b);
      }
    }
    function show(i) {
      idx = i; cur = null; out = new Set(); done = false;
      const q = Q[i];
      $(".qz-q", root).innerHTML = `<span class="qz-n">Q${i + 1}<small>/${n}</small></span><span class="qz-from">${q.from}</span><div class="qz-text fit">${q.q}</div>`;
      $(".qz-opts", root).innerHTML = q.options.map((o, j) => `<button class="qz-opt"><b>${LET[j]}</b><span>${o}</span></button>`).join("");
      $$(".qz-opt", root).forEach((b, j) => (b.onclick = () => pick(j)));
      $(".qz-status", root).innerHTML = "First team to shout <b>BUZZ!</b> answers. Click that team (or press 1–4).";
      $(".qz-bar", root).classList.remove("over");
      teamsRow(); bar(); fit($(".qz-text", root)); renderStepper();
      phone = {}; $(".qz-phones", root).innerHTML = "";
      if (window.Live) Live.ask({ kind: "quiz", qid: `quiz-${i}`, n: `Question ${i + 1} / ${n}`, title: p.title, q: q.q, options: q.options },
        (ans) => { if (idx !== i) return; phone = ans; phoneRow(); });
    }
    return {
      name: "Quiz", sub: () => [idx, n],
      render(v, fromEnd) {
        root = h(`<div class="s-quiz"></div>`); v.appendChild(root);
        root.appendChild(head(`BUZZER QUIZ · ${p.minutes} MIN · KEYS 1–4 TEAMS, A–D ANSWERS`, p.title));
        const reveal = h(`<button class="btn primary">👁 Reveal</button>`);
        reveal.onclick = () => { if (!done) finish("Answer:"); };
        $(".tools", root).appendChild(reveal);
        root.appendChild(h(`<div class="qz-card"><div class="qz-q"></div><div class="qz-bar"><i></i></div><div class="qz-opts"></div><div class="qz-phones"></div></div>`));
        root.appendChild(h(`<div class="qz-foot"><div class="qz-teams"></div><div class="qz-status"></div></div>`));
        document.addEventListener("keydown", keys);
        show(fromEnd ? n - 1 : 0);
      },
      step(d) { const j = idx + d; if (j < 0 || j >= n) return false; show(j); return true; },
    };
  }

  /* member 6 · live curl lab (full width; the gym coach lives inside it) */
  function labSlide(p) {
    return { name: "Live lab", render(v) {
      const wrap = h(`<div class="s-lab"></div>`); v.appendChild(wrap);
      wrap.appendChild(head("LIVE DATA LAB · AI CAMERA", "One volunteer. One dumbbell. Real data."));
      const lab = h(`<div id="curlLab"></div>`); wrap.appendChild(lab);
      if (window.CurlLab) window.CurlLab.mount(lab, { barChart, addPoints, awardBox, startPhase, face: (n) => face(6, n), fit });
    } };
  }

  /* member 6 · backup activity */
  function backupSlide(p, last) {
    const b = p.backup;
    return { name: "Backup", render(v) {
      const { main } = split(v, p);
      main.appendChild(head(`BACKUP ACTIVITY · ${b.minutes} MIN`, b.name, [timerBtn("Activity", b.minutes)]));
      const body = h(`<div class="act-body two"></div>`); main.appendChild(body);
      body.appendChild(h(`<div class="col fit"><p class="act-intro">${b.intro}</p><div class="mail">${b.extract}</div></div>`));
      barChart($("#bad-chart", body), [{ label: "No AI", value: 48 }, { label: "AI", value: 45 }], { min: 40, max: 50, bad: true });
      const right = h(`<div class="col"></div>`);
      right.appendChild(checklist(b.checklist));
      right.appendChild(actions([revealBtn("Reveal answer key", b.answer)]));
      body.appendChild(right);
      if (last) main.appendChild(future(p));
    } };
  }

  /* game round: "rescue" = rewrite a bad message, "detective" = find the hidden mistakes on a thesis page */
  function roundSlide(p, r, i) {
    const src = (PAGES.find((x) => x.id === r.from) || {}).activity || {};
    const R = { ...r, text: r.text || src.text, checklist: r.checklist || src.checklist, checker: r.checker || src.checker, answer: r.answer || src.answer };
    return { name: `Round ${i + 1}`, render(v) {
      const { main } = split(v, { ...p, member: r.host });
      main.appendChild(head(`GAME · ${p.title.toUpperCase()} · ROUND ${i + 1} OF ${p.rounds.length}`, R.name.replace(/^Round \d+ · /, ""), [timerBtn("Round", R.minutes || 2)]));
      const body = h(`<div class="act-body two"></div>`); main.appendChild(body);
      if (R.kind === "rescue") {
        body.appendChild(h(`<div class="col fit"><ol class="gm-steps"><li><b>Read</b> the bad message</li><li><b>Rewrite</b> it on your phone and send it · ${R.minutes || 2} min</li><li><b>Best email per team counts:</b> 1 point per check passed</li></ol><p class="act-intro">${R.task}</p><div class="card-k gm-label">The bad message</div><div class="mail">${R.text}</div></div>`));
        const right = h(`<div class="col"></div>`);
        right.appendChild(checklist(R.checklist));
        if (R.checker && window.Live) right.appendChild(phoneBox(p, R, i));
        right.appendChild(actions([R.checker && checkerBtn(R), revealBtn("Reveal model answer", `<div class="mail">${R.answer}</div>`)]));
        body.appendChild(right);
        return;
      }
      const left = h(`<div class="col fit"><p class="act-intro">${R.task}</p>${R.source ? `<div class="card gm-source">${R.source}</div>` : ""}<div class="card gm-page">${R.page}${R.chart ? `<div class="gm-chart"></div>` : ""}</div></div>`);
      body.appendChild(left);
      if (R.chart) barChart($(".gm-chart", left), R.chart.data, { min: R.chart.min, max: R.chart.max, bad: true });
      const flaws = $$(".flaw", left);
      const right = h(`<div class="col"><div class="card list gm-fixes"><div class="card-k">Mistakes found · +1 each</div><ol class="gm-list"></ol></div></div>`);
      const list = $(".gm-list", right);
      R.fixes.forEach((f, k) => {
        const li = h(`<li><button class="btn sun sm">🔍 Reveal mistake ${k + 1}</button></li>`);
        $("button", li).onclick = () => {
          li.innerHTML = `<b>${f.what}</b> <span>${f.fix}</span>`;
          if (flaws[k]) { flaws[k].classList.add("shown"); flaws[k].dataset.n = k + 1; }
          cheer(praise());
        };
        list.appendChild(li);
      });
      $(".gm-fixes", right).appendChild(awardBox(() => 1, "+1 point"));
      body.appendChild(right);
    } };
  }

  /* Inbox Rescue on phones: every student sends a rewrite (join.html, prompt kind "write"); the email checker
     rates each one and the best email of each team counts: 1 point per check passed. */
  function rateEmail(c, text) {
    const e = parseEmail(text), res = c.checks.map((k) => (CHECKS[k] ? CHECKS[k](e, c) : [false, k]));
    return { res, score: res.filter((x) => x[0]).length };
  }
  function phoneBox(p, R, i) {
    const box = h(`<div class="card list gm-phones"><div class="card-k">📱 Phone emails · best per team</div><div class="gp-rows"><p class="muted">Press 📱 so students can join, then they write on their phone.</p></div>
      <div class="gp-btns"><button class="btn sm gp-close">⏹ Close sending</button><button class="btn sun sm gp-show">👁 Show best emails</button><button class="btn go sm gp-all">Give all points</button></div></div>`);
    const qid = `rescue-${p.id}-${i}`, n = R.checker.checks.length;
    const plain = (html) => html.replace(/<\/p>\s*<p>/g, "\n").replace(/<br\s*\/?>/g, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").trim();
    let best = [];
    const given = store.get("given-" + qid, {});
    const show = (b) => {
      const el = h(`<div class="checker"><div class="ck-left"><div class="ck-preview"></div></div><div class="ck-right"><div class="ck-score"></div><ul class="ck-list"></ul></div></div>`);
      $(".ck-preview", el).innerHTML = highlight(b.text);
      $(".ck-score", el).innerHTML = `<b>${b.score}</b> / ${n} checks passed · ${esc(b.name)}, ${teams[b.team].name}`;
      $(".ck-list", el).innerHTML = b.res.map(([ok, note]) => `<li class="${ok ? "ok" : "no"}">${ok ? "✓" : "✗"} ${note}</li>`).join("");
      openTool(`Best email · ${teams[b.team].name}`, el);
    };
    const give = (b) => { if (given[b.team] || !b.score) return; given[b.team] = b.score; store.set("given-" + qid, given); addPoints(b.team, b.score); draw(); };
    const draw = () => {
      const rows = $(".gp-rows", box);
      if (!best.length) return;
      rows.innerHTML = "";
      best.forEach((b) => {
        const row = h(`<div class="gp-row" style="--c:${Live.teamColor(b.team)}"><b>${teams[b.team].name}</b><span>${b.count} sent · best <b>${b.score}/${n}</b></span>
          <button class="btn sm">👁 Show</button><button class="btn go sm" ${given[b.team] ? "disabled" : ""}>${given[b.team] ? `+${given[b.team]} given` : `+${b.score}`}</button></div>`);
        const [sh, gv] = $$("button", row); sh.onclick = () => show(b); gv.onclick = () => give(b);
        rows.appendChild(row);
      });
    };
    $(".gp-close", box).onclick = (e) => { Live.update({ open: false }); e.target.disabled = true; e.target.textContent = "Sending closed"; };
    $(".gp-all", box).onclick = () => best.forEach(give);
    /* all teams' best emails side by side, every check in green (passed) or red (missed) */
    $(".gp-show", box).onclick = () => {
      if (!best.length) { toast("No emails yet"); return; }
      const el = h(`<div class="gp-best n${best.length}"></div>`);
      best.forEach((b) => {
        const col = h(`<div class="gp-col" style="--c:${Live.teamColor(b.team)}">
          <div class="gp-head"><b>${teams[b.team].name}</b><span><b>${b.score}</b> / ${n}</span></div>
          <div class="gp-mail">${highlight(b.text)}</div>
          <ul class="ck-list">${b.res.map(([ok, note]) => `<li class="${ok ? "ok" : "no"}">${ok ? "✓" : "✗"} ${note}</li>`).join("")}</ul>
          <div class="gp-by">by ${esc(b.name)}</div></div>`);
        const g = h(`<button class="btn go sm" ${given[b.team] || !b.score ? "disabled" : ""}>${given[b.team] ? `+${given[b.team]} given` : `Give +${b.score}`}</button>`);
        g.onclick = () => { give(b); g.disabled = true; g.textContent = `+${b.score} given`; };
        col.appendChild(g);
        el.appendChild(col);
      });
      openTool(`Best email per team · ${R.name.replace(/^Round \d+ · /, "")}`, el);
    };
    Live.ask({ kind: "write", qid, n: `INBOX RESCUE · ROUND ${i + 1}`, title: R.name.replace(/^Round \d+ · /, ""), q: plain(R.task), bad: plain(R.text), open: true }, (answers) => {
      const per = {};
      Object.values(answers).forEach((a) => {
        if (!a.text || !teams[a.team]) return;
        const r = rateEmail(R.checker, a.text), cur = per[a.team], count = (cur ? cur.count : 0) + 1;
        if (!cur || r.score > cur.score || (r.score === cur.score && a.t < cur.t)) per[a.team] = { ...r, text: a.text, name: a.name || "", team: a.team, t: a.t, count };
        else cur.count = count;
      });
      const next = Object.values(per).sort((a, b) => a.team - b.team);
      const sig = (l) => JSON.stringify(l.map((b) => [b.team, b.count, b.score, b.t]));
      if (sig(next) !== sig(best)) { best = next; if (box.isConnected) draw(); }
    });
    return box;
  }

  /* info sections (intro, challenge, bridge, end): the blocks side by side */
  function blocksSlide(p) {
    return { name: "Details", render(v) {
      const { main } = split(v, p);
      main.appendChild(head(`${partTag(p)} · ${timeTag(p)}`, p.title, [p.timer ? timerBtn("Challenge", p.timer) : null]));
      const normal = p.blocks.filter((b) => !b.reveal), rev = p.blocks.filter((b) => b.reveal);
      const grid = h(`<div class="blocks n${normal.length}"></div>`);
      normal.forEach((b) => grid.appendChild(h(`<div class="card fit"><div class="card-k">${b.h}</div><div>${b.html}</div></div>`)));
      main.appendChild(grid);
      const acts = rev.map((b) => revealBtn(b.h, b.html));
      if (p.id === "challenge1") acts.unshift(awardBox(() => 3, "+3 best answer"));
      if (acts.length) main.appendChild(actions(acts));
      if (p.id === "end") renderPodium();
    } };
  }

  function renderPodium() {
    const el = $("#podium"); if (!el) return;
    const sorted = [...teams].sort((a, b) => b.pts - a.pts);
    el.className = "podium";
    el.innerHTML = sorted.map((t, i) => `<div style="height:${150 - i * 28}px"><div class="medal">${["🥇", "🥈", "🥉", "4"][i] || i + 1}</div><div class="p">${t.pts}</div><div class="n">${t.name}</div></div>`).join("");
  }

  /* summary handout: one slide per part + references; print builds the full handout */
  function summarySlides() {
    const table = (s) => `<table class="tbl"><tr><th>Concept</th><th>Remember</th><th>Check before you send / submit</th></tr>
      ${s.rows.map((r) => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</table>`;
    const printBtn = () => { const b = h(`<button class="btn primary">🖨 Print / save as PDF</button>`); b.onclick = printHandout; return b; };
    const slides = C.summary.map((s) => ({ name: s.part, render(v) {
      const w = h(`<div class="s-full"></div>`); v.appendChild(w);
      w.appendChild(head("HANDOUT · SUMMARY NOTES", s.part, [printBtn()]));
      w.appendChild(h(`<div class="card fit tblwrap">${table(s)}</div>`));
    } }));
    const refl = (r) => `<div class="card rf"><div class="rf-who"><img src="${img(r.member)}" alt=""><div><b>${C.members[r.member].name}</b><span>${((C.sections.find((s) => s.member === r.member) || {}).title || "").replace(/<[^>]+>/g, "")}</span></div></div>
      <p><b>What I learned</b>${r.learned}</p><p><b>What went well</b>${r.well}</p><p><b>What could be better</b>${r.better}</p></div>`;
    [[1, 2, 3], [4, 5, 6]].forEach((grp, i) => slides.push({ name: `Reflections ${i + 1}`, render(v) {
      const w = h(`<div class="s-full"></div>`); v.appendChild(w);
      w.appendChild(head("OUR REFLECTIONS", i ? "Part 2 · Mohammed, Mika, Vitor" : "Part 1 · Noman, Axl, Azaam"));
      w.appendChild(h(`<div class="rf-grid">${(C.reflections || []).filter((r) => grp.includes(r.member)).map(refl).join("")}</div>`));
    } }));
    slides.push({ name: "References", render(v) {
      const w = h(`<div class="s-full"></div>`); v.appendChild(w);
      w.appendChild(head("HANDOUT · SUMMARY NOTES", "References", [printBtn()]));
      w.appendChild(h(`<div class="card fit refs"><ul>${C.references.map((r) => `<li>${r}</li>`).join("")}</ul></div>`));
    } });
    function printHandout() {
      $("#print").innerHTML = `<h1>${C.title} – summary notes</h1>` + C.summary.map((s) => `<h2>${s.part}</h2>${table(s)}`).join("") +
        `<h2>Our reflections</h2>` + (C.reflections || []).map((r) => `<h3>${C.members[r.member].name}</h3><p><b>What I learned:</b> ${r.learned}</p><p><b>What went well:</b> ${r.well}</p><p><b>What could be better:</b> ${r.better}</p>`).join("") +
        `<h2>References</h2><ul>${C.references.map((r) => `<li>${r}</li>`).join("")}</ul>`;
      window.print();
    }
    return slides;
  }

  /* closing slide of a member section: the presenter takes a bow */
  function slidesFor(p) {
    if (p.type === "summary") return summarySlides();
    const s = [sceneSlide(p)];
    /* games: an intro slide, then one slide per round (each member hosts their own round) */
    if (p.type === "game") return [...(window.SKITS && SKITS[p.id] ? s : []), blocksSlide(p), ...p.rounds.map((r, i) => roundSlide(p, r, i))];
    if (p.type === "member") {
      /* a member section = scene + the 5 concepts. The member's activity is played as their round in the
         part's game (game1 / game2); the activity data in content.js stays as the source for those rounds. */
      s.push(conceptSlide(p));
      if (p.curl) s.push(labSlide(p));
    } else if (p.type === "quiz") s.push(quizSlide(p));
    else if (p.blocks && p.blocks.length) s.push(blocksSlide(p));
    return s;
  }

  /* ================= NAVIGATION ================= */
  let cur = { p: null, slides: [], i: 0 };
  let lastPage = null, dir = 1;
  const parse = () => { const [id, s] = (location.hash.slice(1) || PAGES[0].id).split("/"); return [id, +s || 0]; };
  const current = () => parse()[0];
  const setHash = (id, i) => { location.hash = i ? `${id}/${i}` : id; };

  function go(d) {
    dir = d;
    if (d < 0 && PAGES.indexOf(cur.p) === 0 && cur.i === 0 && !(cur.slides[0].sub && cur.slides[0].sub()[0] > 0)) return showOpening();
    const sl = cur.slides[cur.i];
    if (sl && sl.step && sl.step(d)) { sendState(); return; }
    const i = cur.i + d;
    if (i >= 0 && i < cur.slides.length) return setHash(cur.p.id, i);
    const pi = PAGES.indexOf(cur.p) + d;
    if (pi < 0 || pi >= PAGES.length) return;
    const np = PAGES[pi];
    setHash(np.id, d > 0 ? 0 : slidesFor(np).length - 1);
  }
  $("#prevBtn").onclick = () => go(-1);
  $("#nextBtn").onclick = () => go(1);
  document.addEventListener("keydown", (e) => {
    if (e.target.closest?.("input, textarea, select, [contenteditable=true]")) return;
    if (e.key === "Escape") { closeBig(); return closeModal(); }
    if (e.key === "t" || e.key === "T") return $("#phaseBig").click();
    if (e.key === "p" || e.key === "P") return openPresenter();
    if ((e.key === "e" || e.key === "E") && $(".kf-more")) return $(".kf-more").click();
    if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); closeModal(); go(1); }
    if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); closeModal(); go(-1); }
  });
  window.addEventListener("hashchange", () => {
    if (location.hash === "#start") return showOpening();
    const [id] = parse();
    if (cur.p && id !== cur.p.id) fastForward(render); else render();
  });

  function renderTimeline() {
    const tl = $("#timeline"); tl.innerHTML = "";
    const ci = PAGES.indexOf(cur.p);
    PAGES.forEach((p, i) => {
      const who = p.member || (p.host && p.host.length === 1 ? p.host[0] : null);
      const dot = who ? `<img src="${img(who)}" alt="">` : p.type === "summary" ? "📄" : "★";
      const t = p.start !== undefined ? `${p.start}'` : "75'";
      const a = h(`<a href="#${p.id}" class="tl-stop p${p.part} ${i < ci ? "done" : ""} ${i === ci ? "current" : ""}" title="${p.nav}">
        <div class="tl-dot">${dot}</div><div class="tl-time">${t}</div><div class="tl-name">${p.nav}</div></a>`);
      a.onclick = () => { dir = 1; };
      tl.appendChild(a);
    });
  }
  function renderStepper() {
    const st = $("#stepper"); st.innerHTML = "";
    cur.slides.forEach((s, i) => st.appendChild(h(`<i class="${i === cur.i ? "on" : i < cur.i ? "done" : ""}" title="${s.name}"></i>`)));
    const sl = cur.slides[cur.i];
    const sub = sl && sl.sub ? sl.sub() : null;
    const label = sub ? `${sl.name} ${sub[0] + 1}/${sub[1]}` : sl ? sl.name : "";
    st.appendChild(h(`<span>${label}</span>`));
    const atEnd = PAGES.indexOf(cur.p) === PAGES.length - 1 && cur.i === cur.slides.length - 1;
    $("#nextBtn").disabled = atEnd && !(sub && sub[0] < sub[1] - 1);
    $("#prevBtn").disabled = false;   // ◀ on the first slide opens the opening screen
    sendState();
  }

  /* ---------------- presenter view (P): notes window on the laptop, deck on the beamer ---------------- */
  var chan = "BroadcastChannel" in window ? new BroadcastChannel("sic-presenter") : null;
  function sendState() {
    if (!chan || !cur.p) return;
    const sl = cur.slides[cur.i];
    chan.postMessage({ type: "state", id: cur.p.id, i: cur.i, names: cur.slides.map((x) => x.name),
      sub: sl && sl.sub ? sl.sub() : null, clock: $("#sessionClock").textContent,
      phase: $("#phaseClock").textContent, phaseLabel: $("#phaseLabel").textContent, opening: !!opening });
  }
  if (chan) {
    chan.onmessage = (e) => {
      const m = e.data || {};
      if (m.type === "go") { if (opening) { if (m.d > 0) startLesson(); return; } closeModal(); go(m.d); }
      if (m.type === "hello") sendState();
    };
    setInterval(sendState, 1000);
  }
  function openPresenter() { window.open("presenter.html", "sic-presenter", "width=1280,height=800"); }
  if ($("#notesBtn")) $("#notesBtn").onclick = openPresenter;

  /* ---------------- fast-forward transition between sections ---------------- */
  function fastForward(done) {
    const to = PAGES.find((x) => x.id === current()) || PAGES[0];
    const from = lastPage;
    if (!from || from === to || to.start === undefined || from.start === undefined) return done();
    const back = to.start < from.start || PAGES.indexOf(to) < PAGES.indexOf(from);
    let ff = $(".ff");
    if (!ff) { ff = h(`<div class="ff"><div class="mode"></div><div class="min"></div><div class="lbl2">MINUTE</div><div class="runner"></div></div>`); document.body.appendChild(ff); }
    $(".mode", ff).innerHTML = back ? "◀◀ REWIND" : "▶▶ FAST FORWARD";
    const who = to.member ? [to.member] : (window.SKITS && SKITS[to.id] ? [1, 2, 3, 4, 5, 6] : []);
    $(".runner", ff).innerHTML = who.map((m) => `<img src="${img(m)}" alt="">`).join("");
    $(".runner", ff).style.animationDirection = back ? "reverse" : "normal";
    ff.classList.add("on");
    if (window.Cast) Cast.sfx[back ? "drop" : "poof"]();
    const a = from.start, b = to.start, t0 = performance.now(), ms = 650;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      $(".min", ff).textContent = String(Math.round(a + (b - a) * k)).padStart(2, "0") + "'";
      if (k < 1) requestAnimationFrame(step);
      else { done(); setTimeout(() => ff.classList.remove("on"), 120); }
    };
    $(".runner", ff).style.animation = "none"; void ff.offsetWidth; $(".runner", ff).style.animation = "";
    requestAnimationFrame(step);
  }

  /* ---------------- opening screen (shown while students come in) ----------------
     Opens when the app starts without a #page, at #start, or with ◀ on the very first slide.
     START (click, Space, → or Enter): everyone cheers, the session clock starts, the lesson begins. */
  let opening = null;
  const DOODLES = ["✉", "Dear Ms. Jansen,", "BLUF", "(Lee & Park, 2024)", "Kind regards,", "?!", "✓", "Subject: …", "RQ", "p. 12", "→ by Friday", "“ ”"];
  function showOpening() {
    if (opening) return;
    const letters = (w, o) => [...w].map((c, i) => (c === " " ? `<i class="sp"> </i>` : `<i style="--i:${i + o}">${c}</i>`)).join("");
    const bulbs = (n, side) => Array.from({ length: n }, (_, i) => `<b class="bulb ${side}" style="--p:${((i + 0.5) / n) * 100}%"></b>`).join("");
    const el = h(`<div class="opening">
      <div class="op-wall"></div>
      <div class="op-box">
        <div class="op-sky">${Array.from({ length: 18 }, (_, i) => `<i style="--x:${(i * 53) % 100}%;--y:${(i * 37) % 60}%;--d:${(i % 6) * -0.5}s"></i>`).join("")}</div>
        <div class="op-doodles">${DOODLES.map((d, i) => `<span style="--x:${i % 2 ? 87 + (i % 3) * 2.5 : 5 + (i % 3) * 2.5}%;--d:${-i * 1.7}s;--r:${(i % 5) * 4 - 8}deg">${d}</span>`).join("")}</div>
        <div class="op-bunting">${Array.from({ length: 60 }, (_, i) => `<i style="--i:${i}"></i>`).join("")}</div>
        <div class="bd-spot s1"></div><div class="bd-spot s2"></div>
        <div class="op-floor"></div>
        <div class="op-stage"></div>
        <div class="op-crowd">${Array.from({ length: 64 }, (_, i) => `<i style="--i:${i}"></i>`).join("")}</div>
        <div class="op-top">
          <div class="op-kicker">FLIPPED CLASSROOM · 75 MINUTES · 6 PRESENTERS</div>
          <div class="op-marquee"><div class="op-bulbs">${bulbs(24, "t")}${bulbs(24, "b")}${bulbs(4, "l")}${bulbs(4, "r")}</div>
            <h1 class="op-title"><span>${letters("SAY IT", 0)}</span> <span>${letters("CLEARLY,", 7)}</span></h1>
            <div class="op-title op-back"><span>${letters("BACK IT UP", 15)}</span></div>
            <div class="op-sticker s1">No googling<br>needed ✓</div>
            <div class="op-sticker s2">Win points<br>for your team ★</div>
          </div>
          <div class="op-parts">
            <span class="op-part p1"><b>PART 1</b> Professional communication at work</span>
            <span class="op-part p2"><b>PART 2</b> Academic writing for your bachelor's thesis</span>
          </div>
        </div>
        <button class="op-start" title="Start the lesson (Space / →)"><span class="arr">▶</span> START THE LESSON</button>
        <div class="op-hint">Space · → · Enter to start &nbsp;·&nbsp; sit with your team &nbsp;·&nbsp; psst: click a character</div>
        <button class="op-join live-btn" title="Show the QR code so students can join on their phone (Q)">📱 JOIN ON YOUR PHONE <span class="lc"></span></button>
        <button class="voice-toggle op-voice" title="Voice commands on/off (V)">🎙<span class="vh"></span></button>
      </div>
      <div class="op-valance"></div>
      <div class="op-curtain l"></div><div class="op-curtain r"></div>
    </div>`);
    document.body.appendChild(el);
    opening = { el, rigs: [] };
    scaleDeck();
    if (window.Cast) {
      const st = new Cast.Stage($(".op-stage", el), "opening");
      st.el.querySelector(".stage-ctl").remove();
      opening.stage = st;
      // they run in from both wings, then turn and wave
      [1, 2, 3, 4, 5, 6].forEach((m, i) => {
        const r = st.add(m, { x: i < 3 ? -12 : 112, height: 318, name: C.members[m].name, hidden: true });
        opening.rigs.push(r);
        const order = [2, 1, 0, 0, 1, 2][i];
        setTimeout(() => el.isConnected && !opening.leaving && r.enter(i < 3 ? "left" : "right", 14 + i * 14.4, 11)
          .then(() => r.mood("wave", 1400)), 500 + order * 380 + (i >= 3 ? 190 : 0));
      });
      // now and then someone waves, jumps or strikes a pose (they also look around / stretch by themselves)
      const tick = () => {
        if (!opening || !el.isConnected) return;
        const r = opening.rigs[Math.floor(Math.random() * 6)];
        if (r && !r.playing && !r.walkingNow) {
          const pick = Math.random();
          if (pick < 0.35) r.mood("wave", 1500); else if (pick < 0.65) r.jump(); else r.mood(Math.random() < 0.5 ? "happy" : "proud", 1500);
        }
        opening.t = setTimeout(tick, 2400 + Math.random() * 2600);
      };
      opening.t = setTimeout(tick, 4500);
    }
    $(".op-start", el).onclick = startLesson;
    window.Live && Live.idle("The lesson starts soon: sit with your team!");
    $(".op-voice", el).onclick = toggleVoice; voiceUI();
    requestAnimationFrame(() => el.classList.add("on"));
  }
  function startLesson() {
    if (!opening || opening.leaving) return;
    const o = opening; o.leaving = true; clearTimeout(o.t);
    o.el.classList.add("go");
    if (window.Cast) {
      Cast.sfx.cheer();
      o.rigs.forEach((r, i) => setTimeout(() => { if (r.walkingNow) return; r.has("victory") ? r.victory() : r.jump(); }, i * 80));
      if (o.stage) [20, 50, 80].forEach((x, i) => setTimeout(() => o.stage.sparkle(x, 22, 18), i * 160));
    }
    if (!session.running) $("#sessionToggle").click();   // the 75-minute clock starts with the lesson
    setTimeout(() => {
      o.el.classList.add("out");
      const [id, i] = parse();
      if (id === PAGES[0].id && !i && location.hash) render(); else setHash(PAGES[0].id, 0);
      setTimeout(() => { o.el.remove(); if (opening === o) opening = null; }, 650);
    }, 1100);
  }
  // keys go to the opening screen while it is up
  document.addEventListener("keydown", (e) => {
    if (!opening) return;
    if (["ArrowRight", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); startLesson(); }
    else if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  /* ---------------- voice commands (Chrome / Edge: Web Speech API) ----------------
     Only short commands said on their own count ("next", "go back"), so "the next point is…" does nothing.
     The browser sends the audio to its speech service (Google / Microsoft) to turn it into text. */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let voice = { on: false, rec: null, run: 0 };
  const VOICE = [
    // next / back need the polite sentence, so normal talking never flips a slide
    [/^please go next( please)?$/, "next"],
    [/^please go back( please)?$/, "back"],
    // JoJo time stands: Mandom (Part 7) rewinds 6 seconds, King Crimson (Part 5) erases time and skips ahead
    [/^(mandom|man ?dom|man ?doom|man ?dumb|man ?down|man ?done|mandam|mandem|mandum|mondom|mandome)!?$/, "mandom"],
    [/^(king ?crimson|king ?crimsin|king ?krimson|king crimson ?(ability)?)$/, "crimson"],
    [/^(start( the lesson)?|let'?s (go|start|begin)|begin)$/, "start"],
    [/^(reveal|show|show me)( the| me the)? answers?$|^reveal$/, "reveal"],
    [/^stop( the)? timer$/, "stop"],
    [/^please pause the timer( please)?$/, "pause"],
    [/^please (resume|continue|unpause) the timer( please)?$/, "resume"],
    // secret: The World (Part 3) stops time = pause the timer; "time resumes" starts it again
    [/^(the world|za warudo|za world|the world stop time|za warudo toki yo tomare|toki yo tomare|stop time|the world time stop)$/, "world"],
    [/^(time resumes|and time resumes|time moves again|toki wa ugoki dasu|time flows again)$/, "flow"],
    [/^(big|show( the)?) timer$/, "big"],
    [/^(close|close it|close that)$/, "close"],
    [/^(stop listening|voice off|microphone off)$/, "off"],
  ];
  const NUM = { two: 2, "2": 2, three: 3, "3": 3, five: 5, "5": 5, one: 1, "1": 1 };
  function voiceCmd(raw) {
    const t = raw.toLowerCase().replace(/[.,!?]/g, "").replace(/\s+/g, " ").trim();
    if (!t || t.split(" ").length > 7) return null;
    for (const [rx, c] of VOICE) if (rx.test(t)) return c;
    // timers need the full sentence, so they never start by accident: "please start a five minute timer"
    const m = t.match(/^please start (a |the )?(one|two|three|five|1|2|3|5)[ -]minutes? timer$/);
    if (m) return "timer" + NUM[m[2]];
    return null;
  }
  // a character on screen answers the command
  function voiceReact(cmd) {
    const pool = opening ? opening.rigs : (Cast.Stage.current && Cast.Stage.current.el.isConnected ? Object.values(Cast.Stage.current.cast) : []);
    const vis = pool.filter((r) => r.el.isConnected && r.el.style.visibility !== "hidden" && !r.walkingNow);
    if (!vis.length) return;
    // time commands: Mohammed is the time guy when he is on screen (his pocket-watch frames)
    const timeGuy = ["mandom", "crimson", "world", "flow"].includes(cmd) && vis.find((x) => x.m === 4 && x.has("time-back"));
    if (timeGuy) {
      timeGuy.playSprite(cmd === "mandom" || cmd === "flow" ? "time-back" : "time-skip", { fps: 3.5 });
      const ln = { mandom: "Mandom. 6 seconds back.", crimson: "King Crimson!", world: "The World!", flow: "Time moves again." }[cmd];
      if (!timeGuy.el.querySelector(".bubble.show")) timeGuy.say(ln, { type: false, hold: 1400 }).then(() => timeGuy.hush());
      return;
    }
    const r = vis[Math.floor(Math.random() * vis.length)];
    const [mood, line] = { next: ["forward", "Next!"], back: ["backward", "Back we go!"], reveal: ["ta_da", "Ta-da!"],
      timer: ["watch", "Timer's on!"], stop: ["ok", "Timer stopped."], big: ["ta_da", "Big timer!"], on: ["listen", "I'm listening!"],
      pause: ["ok", "Timer paused."], resume: ["watch", "Timer running!"], world: ["ta_da", "Time has stopped!"], flow: ["watch", "Time moves again."],
      mandom: ["backward", "6 seconds back!"], crimson: ["forward", "Time skipped!"] }[cmd.replace(/\d/, "")] || ["ok", "On it!"];
    r.mood(mood, 1600);
    if (!r.el.querySelector(".bubble.show")) r.say(line, { type: false, hold: 900 }).then(() => r.hush());
  }
  function voiceDo(cmd, heard) {
    const flash = (ok) => document.querySelectorAll(".voice-toggle .vh").forEach((e) => {
      e.textContent = `“${heard}”${ok ? " ✓" : ""}`; e.classList.add("show"); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove("show"), 1800); });
    flash(true);
    if (cmd === "off") return toggleVoice();
    if (opening) {
      if (["next", "start", "crimson"].includes(cmd)) { if (cmd === "crimson") timeFx(cmd); voiceReact("next"); startLesson(); }
      return;
    }
    const react = () => window.Cast && setTimeout(() => voiceReact(cmd), 450);   // after the new slide is drawn
    if (cmd === "next" || cmd === "back") { closeModal(); go(cmd === "next" ? 1 : -1); return react(); }
    if (cmd === "mandom" || cmd === "crimson") {
      closeModal(); timeFx(cmd);
      setTimeout(() => { go(cmd === "crimson" ? 1 : -1); window.Cast && setTimeout(() => voiceReact(cmd), 500); }, cmd === "crimson" ? 1450 : 520);
      return;
    }
    if (cmd === "reveal") { const b = $("#view .reveal-btn"); if (b) { b.click(); react(); } return; }
    if (cmd === "close") { closeBig(); return closeModal(); }
    if (cmd === "stop") { $("#phaseStop").click(); return react(); }
    if (cmd === "pause" || cmd === "resume") { if ((cmd === "pause" ? pausePhase : resumePhase)()) react(); return; }
    if (cmd === "world") { if (!phase) return toast("⏸ No timer running to stop"); pausePhase(); timeFx("world"); return setTimeout(react, 1300); }
    if (cmd === "flow") { if (resumePhase()) { timeFx("flow"); setTimeout(react, 700); } return; }
    if (cmd === "big") { $("#phaseBig").click(); return; }
    if (cmd.startsWith("timer")) {
      const n = +cmd.slice(5), b = $(`.timer [data-min="${n}"]`);
      if (b) b.click(); else { $("#phaseBig").click(); const bb = $(`#bigTimer [data-min="${n}"]`); if (bb) bb.click(); }
      return react();
    }
  }
  // Mandom: sepia VHS rewind, clock hand spinning back 6 s · King Crimson: crimson flash, time erased
  function timeFx(kind) {
    if (kind === "world" || kind === "flow") {
      const fx = h(kind === "world"
        ? `<div class="timefx world"><div class="tf-ring"></div><div class="tf-big">THE WORLD</div><div class="tf-sub">TIME HAS STOPPED ⏸</div></div>`
        : `<div class="timefx flow"><div class="tf-sub">…and time moves again ▶</div></div>`);
      deck.appendChild(fx);
      if (kind === "world") { deck.classList.add("fx-world"); if (window.Cast) Cast.sfx.drop(); }
      else deck.classList.remove("fx-world", "world-still");
      setTimeout(() => { fx.classList.add("out"); if (kind === "world") { deck.classList.remove("fx-world"); deck.classList.add("world-still"); } }, kind === "world" ? 1700 : 900);
      setTimeout(() => fx.remove(), kind === "world" ? 2200 : 1400);
      return;
    }
    const fx = h(kind === "mandom"
      ? `<div class="timefx mandom"><div class="tf-clock"><i></i></div><div class="tf-big">◀◀ MANDOM</div><div class="tf-sub">− 6 SECONDS</div></div>`
      : `<div class="timefx crimson"><div class="kc-void"><b class="kc-stars s1"></b><b class="kc-stars s2"></b><b class="kc-stars s3"></b><b class="kc-swirl"></b></div>
          <div class="kc-ghost"></div><div class="kc-label"><span class="tf-big">KING CRIMSON</span><span class="tf-sub">time erased · skipping to the result</span></div><div class="kc-cut"></div></div>`);
    if (kind === "crimson") {   // the slide drifts away as a see-through ghost inside the void
      const g = $("#view").cloneNode(true); g.removeAttribute("id"); g.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id"));
      fx.querySelector(".kc-ghost").appendChild(g);
    }
    deck.appendChild(fx);
    deck.classList.add("fx-" + kind);
    if (window.Cast) Cast.sfx[kind === "mandom" ? "drop" : "poof"]();
    const t = kind === "crimson" ? 1750 : 1050;
    setTimeout(() => { deck.classList.remove("fx-" + kind); fx.classList.add("out"); }, t);
    setTimeout(() => fx.remove(), t + 450);
  }
  function listen() {
    const run = ++voice.run, rec = (voice.rec = new SR());
    rec.lang = "en-US"; rec.continuous = true; rec.interimResults = false; rec.maxAlternatives = 3;
    rec.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i]; if (!res.isFinal) continue;
        for (let a = 0; a < res.length; a++) {
          const cmd = voiceCmd(res[a].transcript);
          if (cmd) { voiceDo(cmd, res[a].transcript.trim()); break; }
        }
      }
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") { voice.on = false; voiceUI(); toast("🎙 Microphone blocked: allow it in the address bar"); }
      else if (e.error === "network") toast("🎙 Voice needs an internet connection");
    };
    rec.onend = () => { if (voice.on && run === voice.run) setTimeout(() => voice.on && run === voice.run && listen(), 250); };  // Chrome stops after silence: keep going
    try { rec.start(); } catch (_) {}
  }
  function toggleVoice() {
    if (!SR) return toast("🎙 Voice commands need Chrome or Edge");
    voice.on = !voice.on;
    if (voice.on) { listen(); toast("🎙 Listening: “please go next please”, “please go back please”, “reveal the answer”, “please start a five minute timer”"); window.Cast && voiceReact("on"); }
    else { voice.run++; try { voice.rec && voice.rec.abort(); } catch (_) {} toast("🎙 Voice off"); }
    voiceUI();
  }
  function voiceUI() {
    document.querySelectorAll(".voice-toggle").forEach((b) => { b.classList.toggle("on", voice.on); b.classList.toggle("na", !SR); });
  }
  $("#voiceBtn").onclick = toggleVoice; voiceUI();
  document.addEventListener("keydown", (e) => {
    if ((e.key === "v" || e.key === "V") && !e.target.closest?.("input, textarea, select, [contenteditable=true]")) toggleVoice();
  });

  /* ---------------- main render ---------------- */
  function render() {
    const [id, s] = parse();
    const p = PAGES.find((x) => x.id === id) || PAGES[0];
    if (cur.p !== p) cur = { p, slides: slidesFor(p), i: 0 };
    cur.i = Math.max(0, Math.min(cur.slides.length - 1, s));
    lastPage = p;
    if (window.CurlLab && window.CurlLab.unmount) window.CurlLab.unmount();
    closeModal();
    deck.className = `deck p${p.part}`;
    document.body.className = `p${p.part}`;  // the page around the deck takes the same tint
    const v = $("#view"); v.innerHTML = "";
    v.className = "view"; void v.offsetWidth; v.classList.add("enter", dir < 0 ? "back" : "fwd");
    window.Live && Live.idle(p.title || p.nav);
    cur.slides[cur.i].render(v, dir < 0);
    dir = 1;
    renderTimeline(); renderStepper();
    requestAnimationFrame(() => fitAll(v));
    setTimeout(() => fitAll(v), 500); // again once images / fonts are in
  }

  /* ---------------- bar chart (SVG) ---------------- */
  function barChart(el, data, opt = {}) {
    if (!el) return;
    const W = 520, H = 280, L = 60, B = 40, T = 16, R = 16;
    const vmax = Math.max(1, ...data.map((d) => d.value));
    const min = opt.min ?? 0;
    const max = opt.max ?? (Math.ceil((vmax * 1.15) / 5) * 5 || 5);
    const y = (val) => T + (H - T - B) * (1 - (Math.max(min, val) - min) / (max - min || 1));
    const ticks = 5, step = (max - min) / ticks;
    const bw = (W - L - R) / data.length * 0.5;
    const colors = ["#e4572e", "#1f9e89", "#f6b93b", "#6c4ab6"];
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px;font-family:Inter,sans-serif">`;
    for (let i = 0; i <= ticks; i++) {
      const val = min + step * i, yy = y(val);
      svg += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" stroke="#e5dccb"/>`;
      svg += `<text x="${L - 8}" y="${yy + 4}" font-size="12" text-anchor="end" fill="#5b6280">${Math.round(val * 10) / 10}</text>`;
    }
    data.forEach((d, i) => {
      const cx = L + ((W - L - R) / data.length) * (i + 0.5);
      const top = y(d.value), base = y(min);
      svg += `<rect x="${cx - bw / 2}" y="${top}" width="${bw}" height="${Math.max(0, base - top)}" rx="6" fill="${opt.bad ? "#8a8fa3" : colors[i % 4]}"/>`;
      svg += `<text x="${cx}" y="${top - 6}" font-size="14" font-weight="800" text-anchor="middle" fill="#1e2640">${opt.bad ? "" : d.value}</text>`;
      svg += `<text x="${cx}" y="${H - B + 18}" font-size="13" text-anchor="middle" fill="#1e2640">${d.label}</text>`;
    });
    svg += `<line x1="${L}" x2="${L}" y1="${T}" y2="${H - B}" stroke="#1e2640" stroke-width="2"/><line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="#1e2640" stroke-width="2"/>`;
    if (opt.ylabel) svg += `<text transform="translate(16 ${(H - B + T) / 2}) rotate(-90)" font-size="12" text-anchor="middle" fill="#1e2640">${opt.ylabel}</text>`;
    svg += `</svg>`;
    el.innerHTML = opt.bad ? `<div class="chart-box">${svg}</div>` : svg;
  }

  window.App = { barChart, addPoints, render, beep, toast, fit, teams: () => teams, say: (t) => { const c = voiceCmd(t); if (c) voiceDo(c, t); return c; } };  // App.say("next") tests a voice command
  renderScores(); tick();
  if (document.fonts) document.fonts.ready.then(() => fitAll($("#view")));
  // curl.js loads after this file; render once it is defined.
  window.addEventListener("DOMContentLoaded", () => {
    const fresh = !location.hash || location.hash === "#start";
    render();
    if (fresh) showOpening();
  });
})();
