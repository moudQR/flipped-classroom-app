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
  function scaleDeck() { deck.style.transform = `scale(${Math.min(innerWidth / 1600, innerHeight / 900)})`; }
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
    $(".timer").classList.remove("done"); beep(520);
  }
  $$("[data-phase]").forEach((b) => (b.onclick = () => startPhase(b.dataset.phase, +b.dataset.min)));
  $("#phaseStop").onclick = () => { phase = null; tick(); };

  function tick() {
    const s = sessionSeconds();
    $("#sessionClock").textContent = mmss(s);
    $("#sessState").textContent = session.running ? "PLAY" : "PAUSE";
    $("#sessionToggle").classList.toggle("on", session.running);
    $("#sessionClock").classList.toggle("over", s > 75 * 60);
    const tb = $(".timer");
    if (phase) {
      const left = Math.max(0, (phase.end - Date.now()) / 1000);
      $("#phaseClock").textContent = mmss(Math.ceil(left));
      $("#phaseLabel").textContent = phase.label.toUpperCase();
      tb.classList.toggle("running", left > 30); tb.classList.toggle("low", left <= 30 && left > 0);
      if (left <= 0) { tb.classList.remove("low", "running"); tb.classList.add("done"); beep(440, 0.25, 3); toast(`${phase.label} time is up!`); alarm("Time's up!"); phase = null; }
    } else {
      $("#phaseClock").textContent = "--:--"; $("#phaseLabel").textContent = "TIMER";
      tb.classList.remove("running", "low");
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
  function closeModal() { modal.classList.remove("on"); }
  $(".x", modal).onclick = closeModal;
  modal.onclick = (e) => { if (e.target === modal) closeModal(); };
  function revealBtn(label, html, after) {
    const b = h(`<button class="btn primary">👁 ${label}</button>`);
    b.onclick = () => { openModal(label, html); cheer(praise()); if (after) after(); };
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
  function stage(p, host) {
    const sk = window.SKITS && window.SKITS[p.id];
    if (!sk || !window.Cast) return null;
    const st = new Cast.Stage(host, sk.backdrop || (p.part === 2 ? "campus" : "office"));
    const name = (m) => (sk.names ? C.members[m].name : undefined);
    Object.entries(sk.cast || {}).forEach(([m, o]) => st.add(+m, { ...o, hidden: true, name: name(+m) }));
    JSON.stringify(sk.script).replace(/"(?:enter|walk|exit|place|say|jump|hop|shake|spin|nod|mood|outfit|prop|clearProps|victory|knockdown)":\[?(\d)/g,
      (all, m) => { st.add(+m, { hidden: true, x: -20, name: name(+m) }); return all; });
    st.reset = () => {
      Object.entries(st.cast).forEach(([m, r]) => {
        r.el.style.visibility = "hidden"; r.place(-20); r.clearProps(); r.mood(null); r.stopSprite && r.stopSprite();
        if (r.outfitName !== "outfit") {
          r.outfitName = "outfit";
          r.el.querySelector(".outfit").src = `assets/rigs/member${m}/outfit.png${V}`;
          r.el.querySelector(".body").src = `assets/rigs/member${m}/body.png${V}`;
        }
      });
    };
    st.final = () => {
      const l = st.cast[p.member] || Object.values(st.cast)[0];
      if (l && l.el.style.visibility === "hidden") { l.el.style.visibility = ""; l.place(30); }
      st.el.querySelector(".fx").innerHTML = "";
    };
    setTimeout(() => st.el.isConnected && st.play(sk.script), 250);
    return st;
  }

  /* ================= SLIDES ================= */

  /* 1 · opening scene: big animated stage + title + core question */
  function sceneSlide(p) {
    return { name: "Scene", render(v) {
      const s = h(`<div class="s-scene ${p.intro ? "has-intro" : ""}"><div class="scene-wrap"></div>
        <div class="scene-info">
          <div class="title-block">
            <div class="kicker">${partTag(p)} · ${timeTag(p)}</div>
            <h1>${p.title}</h1>
            ${p.member ? `<div class="sub"><b>${C.members[p.member].name}</b> · ${p.sub || ""}</div>` : ""}
          </div>
          <div class="core-card"><span class="ask">${p.core ? "CORE QUESTION" : p.id === "end" ? "TAKE AWAY" : "TODAY"}</span>
            <div class="fit">${p.core || p.lead || ""}${p.intro ? `<p class="intro">${p.intro}</p>` : ""}</div></div>
        </div></div>`);
      v.appendChild(s);
      stage(p, $(".scene-wrap", s));
      if (p.timer) $(".core-card", s).appendChild(timerBtn("Challenge", p.timer));
    } };
  }

  /* 2 · the 5 concepts, one per Next press */
  function conceptSlide(p) {
    let idx = 0, rig = null, root = null;
    const n = p.concepts.length;
    const show = (i) => {
      idx = i;
      const c = p.concepts[i];
      $$(".tabs button", root).forEach((b, j) => { b.classList.toggle("on", i === j); if (j <= i) b.classList.add("seen"); });
      const card = $(".concept-card", root);
      card.innerHTML = `<div class="fit"><h3><span class="num">${c.n || i + 1}</span>${c.term}</h3><div class="ctext">${c.text}</div>
        <div class="compare"><div class="weak"><span>✗ WEAK</span>${c.weak}</div><div class="better"><span>✓ BETTER</span>${c.better}</div></div>
        <div class="keys">${c.keys.split(",").map((k) => `<i>${k.trim()}</i>`).join("")}</div></div>`;
      card.classList.remove("swap"); void card.offsetWidth; card.classList.add("swap");
      fit($(".fit", card));
      if (rig) { rig.hop(); rig.say(c.term, { hold: 1600, type: false }).then(() => rig.hush()); }
      renderStepper();
    };
    return {
      name: "Concepts", sub: () => [idx, n],
      render(v, fromEnd) {
        const sp = split(v, p); rig = sp.rig; root = sp.main;
        root.appendChild(head(`${partTag(p)} · THE 5 CONCEPTS · ~35 S EACH`, p.title, [timerBtn("Explain", 3)]));
        const tabs = h(`<div class="tabs"></div>`);
        p.concepts.forEach((c, i) => { const b = h(`<button><span class="num">${c.n || i + 1}</span>${c.term}</button>`); b.onclick = () => show(i); tabs.appendChild(b); });
        root.appendChild(tabs);
        root.appendChild(h(`<div class="card concept-card"></div>`));
        show(fromEnd ? n - 1 : 0);
      },
      step(d) { const j = idx + d; if (j < 0 || j >= n) return false; show(j); return true; },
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
        const votes = a.options.map(() => 0);
        const col = h(`<div class="col fit">${intro}<div class="three"></div></div>`);
        a.options.forEach((o, i) => {
          const el = h(`<div class="card opt"><span class="votes"></span><div class="card-k">${o.label}</div><div class="mail">${o.html}</div>
            <div class="vote-btns noprint"><button class="btn sm">+ vote</button><button class="btn sm">−</button></div></div>`);
          const [plus, minus] = $$("button", el);
          const upd = () => { $(".votes", el).textContent = votes[i] ? `${votes[i]} ★` : ""; const mx = Math.max(...votes); $$(".opt", col).forEach((c, j) => c.classList.toggle("voted", mx > 0 && votes[j] === mx)); };
          plus.onclick = () => { votes[i]++; beep(700, 0.05); upd(); };
          minus.onclick = () => { votes[i] = Math.max(0, votes[i] - 1); upd(); };
          $(".three", col).appendChild(el);
        });
        body.appendChild(col);
        body.appendChild(actions([awardBox(() => 2, "+2 best explanation"), revealBtn("Reveal answer", a.answer)]));
      }

      if (a.kind === "rewrite") {
        body.classList.add("two");
        body.appendChild(h(`<div class="col fit">${intro}<div class="mail">${a.text}</div></div>`));
        const right = h(`<div class="col"></div>`);
        right.appendChild(checklist(a.checklist));
        const extra = `${a.point ? `<p class="point"><b>What to point out:</b> ${a.point}</p>` : ""}${a.discuss ? `<p class="point"><b>Discuss:</b> ${a.discuss.join(" · ")}</p>` : ""}${a.bridge ? `<p class="point"><b>Bridge:</b> ${a.bridge}</p>` : ""}`;
        right.appendChild(actions([revealBtn("Reveal model rewrite", `<div class="mail">${a.answer}</div>${extra}`)]));
        body.appendChild(right);
      }

      if (a.kind === "cards") {
        body.classList.add("two");
        body.appendChild(h(`<div class="col fit">${intro}${a.cards.map((c) => `<div class="card scenario"><div class="card-k">${c.label}</div><p>${c.html}</p></div>`).join("")}</div>`));
        const right = h(`<div class="col"></div>`);
        right.appendChild(checklist(a.checklist));
        right.appendChild(actions(a.answers.map((x) => revealBtn(x.label, `<div class="mail">${x.html}</div><p class="point"><b>What to point out:</b> ${x.point}</p>`))));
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
        const left = h(`<div class="col"><div class="card fit"><div class="card-k">Your 60-second pitch</div><ol class="steps">${a.tasks.map((t) => `<li>${t}</li>`).join("")}</ol><p class="tip"><b>Tip:</b> ${a.tip}</p></div></div>`);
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
        right.appendChild(actions([draw, awardBox(() => 2, "+2 best defence")]));
        body.appendChild(left); body.appendChild(right);
      }
      if (last) main.appendChild(future(p));
    } };
  }
  const actions = (items) => { const el = h(`<div class="actions"></div>`); items.forEach((x) => x && el.appendChild(x)); return el; };
  const future = (p) => h(`<div class="future"><b>USE IT LATER</b><span>${p.future}</span></div>`);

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
    slides.push({ name: "References", render(v) {
      const w = h(`<div class="s-full"></div>`); v.appendChild(w);
      w.appendChild(head("HANDOUT · SUMMARY NOTES", "References", [printBtn()]));
      w.appendChild(h(`<div class="card fit refs"><ul>${C.references.map((r) => `<li>${r}</li>`).join("")}</ul></div>`));
    } });
    function printHandout() {
      $("#print").innerHTML = `<h1>${C.title} – summary notes</h1>` + C.summary.map((s) => `<h2>${s.part}</h2>${table(s)}`).join("") +
        `<h2>References</h2><ul>${C.references.map((r) => `<li>${r}</li>`).join("")}</ul>`;
      window.print();
    }
    return slides;
  }

  /* closing slide of a member section: the presenter takes a bow */
  function slidesFor(p) {
    if (p.type === "summary") return summarySlides();
    const s = [sceneSlide(p)];
    if (p.type === "member") {
      s.push(conceptSlide(p));
      const extra = [];
      if (p.curl) extra.push((last) => labSlide(p, last));
      if (p.backup) extra.push((last) => backupSlide(p, last));
      s.push(activitySlide(p, !extra.length));
      extra.forEach((f, i) => s.push(f(i === extra.length - 1)));
    } else if (p.blocks && p.blocks.length) s.push(blocksSlide(p));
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
    const sl = cur.slides[cur.i];
    if (sl && sl.step && sl.step(d)) return;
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
    if (e.target.closest("input, textarea, select, [contenteditable=true]")) return;
    if (e.key === "Escape") return closeModal();
    if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); closeModal(); go(1); }
    if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); closeModal(); go(-1); }
  });
  window.addEventListener("hashchange", () => {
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
    $("#prevBtn").disabled = PAGES.indexOf(cur.p) === 0 && cur.i === 0 && !(sub && sub[0] > 0);
  }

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
    const v = $("#view"); v.innerHTML = "";
    v.className = "view"; void v.offsetWidth; v.classList.add("enter", dir < 0 ? "back" : "fwd");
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

  window.App = { barChart, addPoints, render, beep, toast, fit };
  renderScores(); tick();
  if (document.fonts) document.fonts.ready.then(() => fitAll($("#view")));
  // curl.js loads after this file; render once it is defined.
  window.addEventListener("DOMContentLoaded", render);
})();
