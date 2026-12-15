/* Live audience (presenter side).
   Students scan a QR code (opening screen button "Join on your phone", 📱 in the bottom bar, key Q) and open
   join.html on the hosted site. This file tells the phones what is on screen (Live.idle / Live.ask / Live.update)
   and polls live/api.php for players, answers and emoji reactions.
   The API is always the hosted one (CONTENT.live.site), so this also works when the deck runs on localhost.
   If the site cannot be reached nothing breaks: the 📱 button just stays grey. */
(() => {
  const C = window.CONTENT;
  // ?live=http://localhost:8003/ in the address bar points the deck at a test server instead
  const SITE = (new URLSearchParams(location.search).get("live") || (C.live && C.live.site) ||location.href.replace(/[#?].*$/, "").replace(/[^/]*$/, "")).replace(/\/?$/, "/");
  const API = SITE + "live/api.php";
  const JOIN = SITE + "join.html";
  const TEAM_COLORS = ["#e4572e", "#1f9e89", "#f6b93b", "#6c4ab6", "#2e9d5b", "#d64545", "#5b6280", "#b3344c"];
  const esc = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };

  let prompt = { kind: "idle", title: "The lesson starts soon" };
  let watch = null;              // { qid, fn(answers, players) }
  let players = {}, online = false, since = null, pubT = null, panel = null, lastCheer = 0;
  // emoji reactions on/off (😀 button, key R): off = nothing floats on the beamer and the phones hide their emoji bar
  let reactOn = localStorage.getItem("sic.liveReacts") === "1";   // off unless switched on in the QR panel

  async function api(a, body, q = "") {
    const r = await fetch(`${API}?a=${a}${q}`, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : { cache: "no-store" });
    const j = await r.json();
    if (!r.ok || j.error) throw new Error(j.error || "HTTP " + r.status);
    return j;
  }
  const teamNames = () => (window.App && App.teams ? App.teams().map((t) => t.name) : C.teams);

  /* ---------- tell the phones what is on screen ---------- */
  function publish() {
    clearTimeout(pubT);    // a slide often calls idle() then ask() right after: only send the last one
    pubT = setTimeout(() => api("host", { prompt: { ...prompt, reactions: reactOn }, teams: teamNames() }).then(ok, fail), 120);
  }
  const Live = {
    idle(title) { watch = null; prompt = { kind: "idle", title: strip(title) }; publish(); },
    ask(p, fn) { prompt = { ...p, open: p.open !== false }; watch = fn ? { qid: p.qid, fn } : null; publish(); poll(); },
    update(patch) { prompt = { ...prompt, ...patch }; publish(); },
    get players() { return players; },
    get online() { return online; },
    teamColor: (i) => TEAM_COLORS[i % 8],
    open: openPanel, toggle: () => (panel ? closePanel() : openPanel()),
    toggleReactions,
    joinUrl: JOIN,
  };
  const strip = (html) => String(html ?? "").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim();

  /* ---------- poll results ---------- */
  let pollT = null;
  async function poll() {
    clearTimeout(pollT);
    try {
      const qid = watch ? watch.qid : "";
      const r = await api("results", null, `&qid=${encodeURIComponent(qid)}&since=${since ?? 1e12}`);
      ok();
      players = r.players || {};
      if (since === null) since = r.reactId;              // don't replay old reactions after a reload
      else { r.reacts.forEach(float); if (r.reacts.length) since = r.reactId; }
      if (watch && watch.qid === qid) watch.fn(r.answers || {}, players);
      if (panel) renderPanel();
      badge();
    } catch (e) { fail(); }
    pollT = setTimeout(poll, online ? 1200 : 6000);
  }
  function ok() { online = true; badge(); }
  function fail() { online = false; badge(); }
  function badge() {
    const n = Object.keys(players).length;
    document.querySelectorAll(".live-btn").forEach((b) => {
      b.classList.toggle("on", online);
      const c = b.querySelector(".lc"); if (c) c.textContent = online && n ? n : "";
    });
    const oc = document.querySelector(".op-join .lc"); if (oc) oc.textContent = online && n ? `${n} joined` : "";
  }

  /* ---------- emoji reactions float up the screen ---------- */
  let layer = null;
  function toggleReactions() {
    reactOn = !reactOn; localStorage.setItem("sic.liveReacts", reactOn ? "1" : "0");
    if (!reactOn && layer) layer.innerHTML = "";
    publish(); reactUI();
    window.App && App.toast(reactOn ? "😀 Emoji reactions on" : "Emoji reactions off: phones hide their emoji bar");
  }
  function reactUI() {
    document.querySelectorAll(".react-btn").forEach((b) => { b.classList.toggle("off", !reactOn); b.title = `Emoji reactions are ${reactOn ? "ON" : "OFF"}: click to turn them ${reactOn ? "off" : "on"} (R)`; });
  }
  function float(r) {
    if (!reactOn) return;
    if (!layer || !layer.isConnected) { layer = h(`<div class="live-float"></div>`); document.body.appendChild(layer); }
    if (layer.childElementCount > 30) return;
    const el = h(`<div class="lf" style="--x:${68 + Math.random() * 28}%;--d:${(Math.random() * 1.2).toFixed(2)}s;--w:${(Math.random() * 40 - 20).toFixed(0)}px">
      <span class="e">${esc(r.e)}</span><span class="n" style="background:${TEAM_COLORS[r.team % 8]}">${esc(r.name)}</span></div>`);
    layer.appendChild(el);
    setTimeout(() => el.remove(), 4200);
    // a big round of applause makes the character on screen cheer
    if ((r.e === "👏" || r.e === "🔥" || r.e === "❤️") && Date.now() - lastCheer > 6000 && Math.random() < 0.5) {
      lastCheer = Date.now();
      const st = window.Cast && Cast.Stage.current; if (st && st.el.isConnected) st.cheer(r.e + " " + r.e);
    }
  }

  /* ---------- QR panel ---------- */
  let qrLib = null;
  function loadQR() {
    if (window.qrcode) return Promise.resolve();
    return qrLib || (qrLib = new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js";
      s.onload = res; s.onerror = rej; document.head.appendChild(s);
    }));
  }
  function qrSvg(text) {
    const q = qrcode(0, "M"); q.addData(text); q.make();
    const n = q.getModuleCount(), m = 2; let d = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + m} ${r + m}h1v1h-1z`;
    return `<svg viewBox="0 0 ${n + m * 2} ${n + m * 2}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#1e2640"/></svg>`;
  }
  function openPanel() {
    if (panel) return;
    panel = h(`<div class="live-panel"><div class="lp-card">
      <div class="lp-qr"><div class="lp-load">QR…</div></div>
      <div class="lp-side">
        <div class="lp-kick">PLAY ALONG ON YOUR PHONE</div>
        <h2>Scan to join<br>your team</h2>
        <div class="lp-url">${esc(JOIN.replace(/^https?:\/\//, ""))}</div>
        <div class="lp-count"></div>
        <div class="lp-teams"></div>
        <div class="lp-btns"><button class="react-btn lp-react">😀 Reactions</button><button class="lp-reset" title="Clear all players and answers">↺ New session</button><button class="lp-close">Close ✕</button></div>
      </div></div></div>`);
    document.body.appendChild(panel);
    requestAnimationFrame(() => panel.classList.add("on"));
    panel.onclick = (e) => { if (e.target === panel) closePanel(); };
    panel.querySelector(".lp-close").onclick = closePanel;
    panel.querySelector(".lp-reset").onclick = async () => {
      if (!confirm("Start a new live session? Everyone has to join again.")) return;
      try { await api("reset", { teams: teamNames(), prompt }); players = {}; since = null; renderPanel(); poll(); }
      catch (e) { alert("Could not reach " + SITE + "\n" + e.message); }
    };
    loadQR().then(() => { if (panel) panel.querySelector(".lp-qr").innerHTML = qrSvg(JOIN); })
      .catch(() => { if (panel) panel.querySelector(".lp-qr").innerHTML = `<div class="lp-load">Open<br>${esc(JOIN)}</div>`; });
    renderPanel(); reactUI(); poll();
  }
  function closePanel() { if (!panel) return; const p = panel; panel = null; p.classList.remove("on"); setTimeout(() => p.remove(), 300); }
  let shown = new Set();
  function renderPanel() {
    if (!panel) return;
    const list = Object.entries(players), names = teamNames();
    panel.querySelector(".lp-count").innerHTML = !online ? `<span class="off">Not connected to ${esc(SITE.replace(/^https?:\/\//, ""))}</span>`
      : `<b>${list.length}</b> joined`;
    panel.querySelector(".lp-teams").innerHTML = names.map((t, i) => {
      const ps = list.filter(([, p]) => p.team === i);
      return `<div class="lp-team" style="--c:${TEAM_COLORS[i % 8]}"><div class="lp-tn">${esc(t)} <small>${ps.length}</small></div>
        <div class="lp-names">${ps.map(([id, p]) => `<span class="${shown.has(id) ? "" : "new"}">${esc(p.name)}</span>`).join("")}</div></div>`;
    }).join("");
    list.forEach(([id]) => shown.add(id));
  }
  document.addEventListener("keydown", (e) => {
    if (e.target.closest?.("input, textarea, select, [contenteditable=true]")) return;
    if (e.key === "q" || e.key === "Q") Live.toggle();
    else if (e.key === "r" || e.key === "R") toggleReactions();
    else if (e.key === "Escape" && panel) { closePanel(); e.stopImmediatePropagation(); }
  }, true);
  document.addEventListener("click", (e) => {
    if (e.target.closest(".lp-react")) toggleReactions();
    else if (e.target.closest(".live-btn")) Live.toggle();
  });
  reactUI();

  window.Live = Live;
  poll();
  if (new URLSearchParams(location.search).has("qr")) addEventListener("load", () => setTimeout(openPanel, 300));   // ?qr opens the QR code right away
})();
