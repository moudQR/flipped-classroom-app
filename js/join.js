/* Audience page (join.html): a phone joins a team, then shows whatever the presenter screen asks for:
   - idle: "look at the screen" + the current slide title
   - quiz: A–D buttons (first tap counts), then right / wrong + why when the presenter reveals
   - vote: one button per option (you can change your vote while it is open)
   - an emoji bar that floats reactions up on the beamer.
   Talks to live/api.php by polling (no websockets needed on plain shared hosting). */
(() => {
  const API = "live/api.php";
  const TEAM_COLORS = ["#e4572e", "#1f9e89", "#f6b93b", "#6c4ab6", "#2e9d5b", "#d64545", "#5b6280", "#b3344c"];
  const EMOJI = ["👏", "😂", "😮", "❤️", "🔥", "🤔"];
  const LET = "ABCDEFGH";
  const $ = (s) => document.querySelector(s);
  const app = $("#app");
  const ls = { get: (k) => { try { return JSON.parse(localStorage.getItem("sicj." + k)); } catch { return null; } }, set: (k, v) => localStorage.setItem("sicj." + k, JSON.stringify(v)) };

  let pid = ls.get("pid"), session = ls.get("session");
  let st = null, view = "", busy = false, fails = 0, picked = null, editing = false;

  const esc = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  async function api(a, body, q = "") {
    const r = await fetch(`${API}?a=${a}${q}`, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : { cache: "no-store" });
    const j = await r.json().catch(() => ({ error: "Server error" }));
    if (!r.ok || j.error) throw Object.assign(new Error(j.error || "Error"), { status: r.status });
    return j;
  }
  const buzz = (ms = 30) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (_) {} };

  /* ---------- join ---------- */
  function joinView() {
    view = "join"; $("#me").hidden = true; $("#reacts").hidden = true;
    const teams = (st && st.teams) || ["Team A", "Team B", "Team C", "Team D"];
    let team = ls.get("team") ?? -1;
    app.innerHTML = `<section class="card join">
      <div class="kick">FLIPPED CLASSROOM · LIVE</div>
      <h1>Join the lesson</h1>
      <label>Your nickname<input id="nm" maxlength="20" autocomplete="nickname" placeholder="e.g. Sam" value="${esc(ls.get("name") || "")}"></label>
      <div class="lbl">Your team (where you sit)</div>
      <div class="teams">${teams.map((t, i) => `<button class="team" data-i="${i}" style="--c:${TEAM_COLORS[i % 8]}">${esc(t)}</button>`).join("")}</div>
      <button class="go" id="go">Join ▶</button>
      <p class="err" id="err"></p>
    </section>`;
    const mark = () => app.querySelectorAll(".team").forEach((b) => b.classList.toggle("on", +b.dataset.i === team));
    app.querySelectorAll(".team").forEach((b) => (b.onclick = () => { team = +b.dataset.i; mark(); buzz(); }));
    mark();
    $("#go").onclick = async () => {
      const name = $("#nm").value.trim();
      if (!name) return ($("#err").textContent = "Type a nickname first.");
      if (team < 0) return ($("#err").textContent = "Pick your team.");
      $("#go").disabled = true;
      try {
        const r = await api("join", { name, team, pid });
        pid = r.pid; session = r.session; ls.set("pid", pid); ls.set("session", session); ls.set("name", name); ls.set("team", team);
        buzz(60); view = ""; editing = false; poll(true);
      } catch (e) { $("#err").textContent = e.message; $("#go").disabled = false; }
    };
  }

  /* ---------- main screens ---------- */
  function header() {
    const me = st.me; if (!me) return;
    const el = $("#me"); el.hidden = false;
    el.innerHTML = `<span class="dot" style="background:${TEAM_COLORS[me.team % 8]}"></span>${esc(me.name)} · <b>${esc(st.teams[me.team] || "")}</b>`;
    el.onclick = () => { if (confirm("Change your name or team?")) { editing = true; joinView(); } };
  }

  function render() {
    const p = st.prompt || { kind: "idle" };
    header(); $("#reacts").hidden = p.reactions === false;   // the presenter can switch emoji off
    // only rebuild when the screen really changes (keeps taps and animations smooth)
    const key = JSON.stringify([p.kind, p.qid, p.open, p.reveal, p.title, st.mine, p.reactions]);
    if (key === view) return;
    view = key;
    if (p.kind === "quiz") return quizView(p);
    if (p.kind === "vote") return voteView(p);
    if (p.kind === "write") return writeView(p);
    app.innerHTML = `<section class="card idle">
      <div class="eyes">👀</div>
      <div class="kick">NOW ON SCREEN</div>
      <h2>${p.title || "Look at the screen"}</h2>
      <p class="muted">Questions and votes will pop up here.${p.reactions === false ? "" : "<br>Send a reaction any time ↓"}</p>
    </section>`;
  }

  function quizView(p) {
    const mine = st.mine ?? (picked && picked.qid === p.qid ? picked.c : null);
    const revealed = p.reveal !== undefined && p.reveal !== null;
    let status = "";
    if (revealed) status = mine === null ? `<div class="res none">You did not answer.</div>` : mine === p.reveal ? `<div class="res ok">✓ Right! +1 for your team</div>` : `<div class="res bad">✗ Not this time</div>`;
    else if (mine !== null) status = `<div class="res wait">Locked in: <b>${LET[mine]}</b>. Wait for the reveal…</div>`;
    else if (!p.open) status = `<div class="res none">Time's up!</div>`;
    app.innerHTML = `<section class="card quiz">
      <div class="kick">${esc(p.n || "QUIZ")}</div>
      <h2 class="q">${p.q}</h2>
      <div class="opts">${p.options.map((o, i) => `<button class="opt ${mine === i ? "mine" : ""} ${revealed && i === p.reveal ? "right" : ""} ${revealed && mine === i && i !== p.reveal ? "wrong" : ""}"
        data-i="${i}" ${mine !== null || !p.open || revealed ? "disabled" : ""}><b>${LET[i]}</b><span>${o}</span></button>`).join("")}</div>
      ${status}
      ${revealed && p.why ? `<p class="why">${p.why}</p>` : ""}
    </section>`;
    if (revealed && mine === p.reveal) buzz([40, 60, 40]);
    app.querySelectorAll(".opt").forEach((b) => (b.onclick = () => send(p, +b.dataset.i)));
  }

  function voteView(p) {
    const mine = st.mine ?? (picked && picked.qid === p.qid ? picked.c : null);
    app.innerHTML = `<section class="card vote">
      <div class="kick">VOTE${p.open ? "" : " · CLOSED"}</div>
      <h2>${p.title || "Vote"}</h2>
      ${p.q ? `<p class="muted">${p.q}</p>` : ""}
      <div class="opts">${p.options.map((o, i) => `<button class="opt ${mine === i ? "mine" : ""}" data-i="${i}" ${p.open ? "" : "disabled"}><b>${LET[i]}</b><span>${o}</span></button>`).join("")}</div>
      ${mine !== null ? `<div class="res wait">Your vote: <b>${esc(p.options[mine])}</b>${p.open ? " · tap another to change" : ""}</div>` : ""}
    </section>`;
    app.querySelectorAll(".opt").forEach((b) => (b.onclick = () => send(p, +b.dataset.i)));
  }

  /* write rounds (Inbox Rescue): rewrite the bad message and send it; the presenter screen rates every email
     with the email checker and the best one of each team counts */
  function writeView(p) {
    const sent = st.mine !== null && st.mine !== undefined;
    const draft = ls.get("draft." + p.qid) ?? "";
    app.innerHTML = `<section class="card write">
      <div class="kick">${esc(p.n || "INBOX RESCUE")}${p.open ? "" : " · CLOSED"}</div>
      <h2>${esc(p.title || "Rewrite the message")}</h2>
      ${p.q ? `<p class="muted">${esc(p.q)}</p>` : ""}
      ${p.bad ? `<details class="bad"><summary>Show the bad message</summary><pre>${esc(p.bad)}</pre></details>` : ""}
      <textarea id="mail" rows="12" ${p.open ? "" : "disabled"} placeholder="Subject: …&#10;&#10;Hi …,&#10;&#10;…&#10;&#10;Kind regards,&#10;Your name">${esc(draft)}</textarea>
      <button class="go" id="send" ${p.open ? "" : "disabled"}>${sent ? "Send again ▶" : "Send ▶"}</button>
      <div class="res ${sent ? "ok" : p.open ? "wait" : "none"}" id="wres">${sent ? "✓ Sent! You can still change it and send again." : p.open ? "One email per person. The best one of your team counts." : "Time's up!"}</div>
    </section>`;
    const ta = $("#mail");
    ta.oninput = () => ls.set("draft." + p.qid, ta.value);
    $("#send").onclick = async () => {
      if (busy) return;
      if (!ta.value.trim()) { $("#wres").textContent = "Write your email first."; return; }
      busy = true; buzz(); $("#send").disabled = true;
      try { await api("submit", { pid, qid: p.qid, text: ta.value }); st.mine = true; buzz([40, 60, 40]);
        $("#wres").className = "res ok"; $("#wres").textContent = "✓ Sent! You can still change it and send again."; $("#send").textContent = "Send again ▶"; }
      catch (e) { $("#wres").className = "res bad"; $("#wres").textContent = e.message; }
      busy = false; if (p.open) $("#send").disabled = false;
    };
  }

  async function send(p, c) {
    if (busy) return; busy = true; buzz();
    picked = { qid: p.qid, c }; st.mine = c; view = ""; render();
    try { await api("answer", { pid, qid: p.qid, c }); }
    catch (e) { if (e.status === 409) { picked = null; st.mine = null; } alert(e.message); }
    busy = false; poll(true);
  }

  /* ---------- reactions ---------- */
  let lastReact = 0;
  $("#reacts").innerHTML = EMOJI.map((e) => `<button>${e}</button>`).join("");
  $("#reacts").querySelectorAll("button").forEach((b) => (b.onclick = () => {
    if (Date.now() - lastReact < 1200 || !pid) return;
    lastReact = Date.now(); buzz(20);
    b.classList.remove("sent"); void b.offsetWidth; b.classList.add("sent");
    api("react", { pid, e: b.textContent }).catch(() => {});
  }));

  /* ---------- polling ---------- */
  let timer;
  async function poll(now) {
    clearTimeout(timer);
    try {
      st = await api("poll", null, pid ? `&pid=${encodeURIComponent(pid)}` : "");
      fails = 0; $("#net").hidden = true;
      if (picked && st.mine === null && st.prompt.qid === picked.qid) st.mine = picked.c;   // our answer may still be on its way
      if (!pid || !st.me || st.session !== session) { if (view !== "join") joinView(); }
      else if (!editing && !(document.activeElement && document.activeElement.id === "mail" && st.prompt.kind === "write" && st.prompt.open)) render();
    } catch (e) {
      if (++fails > 2) $("#net").hidden = false;
    }
    timer = setTimeout(poll, document.hidden ? 5000 : 1500);
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) poll(true); });
  poll(true);
})();
