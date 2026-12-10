/* Live Data Lab: one student, one dumbbell. Google MediaPipe Pose Landmarker
   counts bicep curls from the webcam; the reps become real data that the class
   must present honestly (Member 6: data presentation + conclusions). */
(() => {
  const MP_VER = "0.10.14";
  const MP_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VER}`;
  const MODEL = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";
  // Landmark indices (person's own left/right): shoulder, elbow, wrist
  const ARMS = { left: [11, 13, 15], right: [12, 14, 16] };
  const UP_ANGLE = 60;    // elbow angle below this = curl at the top
  const DOWN_ANGLE = 145; // elbow angle above this = arm extended again

  let landmarker = null, stream = null, raf = 0, ui = null, api = null, coach = null;

  /* Member 4 in gym clothes as a live coach: copies the student's arm from the camera */
  function coachSay(text, ms = 900, typed = false) {
    if (!coach) return;
    coach.say(text, { hold: ms, type: typed }).then(() => coach && coach.hush());
  }
  // coach follows the student's elbow angle; goes back to idle when the arm is lost
  let mirrorT = 0;
  function mirror(a) {
    coach.pose("curl", (DOWN_ANGLE - a) / (DOWN_ANGLE - UP_ANGLE));
    clearTimeout(mirrorT);
    mirrorT = setTimeout(() => coach && coach.idle(), 900);
  }
  const st = {
    rounds: [
      { label: "Left arm", arm: "left", value: 0 },
      { label: "Right arm", arm: "right", value: 0 },
    ],
    duration: 30, active: -1, endAt: 0, truncated: false,
    arm: { left: { state: "down", angle: null }, right: { state: "down", angle: null } },
  };

  const $ = (s) => ui.querySelector(s);
  const angle = (a, b, c) => {
    const ab = Math.atan2(a.y - b.y, a.x - b.x), cb = Math.atan2(c.y - b.y, c.x - b.x);
    let deg = Math.abs((ab - cb) * 180 / Math.PI);
    return deg > 180 ? 360 - deg : deg;
  };

  function mount(el, appApi) {
    api = appApi; ui = el;
    el.innerHTML = `
    <div class="lab">
      <div class="lab-cam">
        <div class="stage">
          <video id="cv" playsinline muted></video><canvas id="cc"></canvas>
          <div class="hud"><div>REPS <span class="reps" id="hudReps">0</span></div><div id="hudAngle">ANGLE –</div><div id="hudTime">–</div></div>
          <div class="overlay"><div><div class="count" id="ovCount"></div><div class="msg" id="ovMsg">Press START CAMERA.<br>Stand ~2 m away, side or front on,<br>whole upper body in view.</div></div></div>
        </div>
        <div class="lab-controls noprint">
          <button class="btn go sm" id="camBtn">📷 Start camera</button>
          <label>Seconds <input id="dur" type="number" min="10" max="120" value="${st.duration}"></label>
        </div>
        <div class="status" id="status">Camera off. Needs internet once to load the Google MediaPipe model.</div>
      </div>
      <div class="lab-mid">
        <div id="coachHost"></div>
        <div class="rounds" id="rounds"></div>
      </div>
      <div class="lab-right">
        <div class="chart-box">
          <div class="lab-controls noprint">
            <div class="toggle"><button id="z0" class="on">Axis from 0</button><button id="zt">Truncated axis</button></div>
            <button class="btn sm" id="resetLab">↺ Reset</button>
          </div>
          <div class="fignum">Figure 1</div>
          <div class="figtitle">Number of Bicep Curls in <span id="durTxt2">${st.duration}</span> Seconds per Condition (n = 1)</div>
          <div id="labChart"></div>
          <div class="fignote"><i>Note.</i> One participant, one trial per condition, counted by an AI pose model.</div>
        </div>
        <div class="card fit present"><div class="card-k">Now present it like a thesis · 2 min</div>
          <ol class="steps">
            <li>Toggle the axis. <b>Which version goes in your thesis, and why?</b> (Yang et al., 2021: truncated bars make differences look bigger.)</li>
            <li>Write <b>one claim</b> with a <b>qualifier</b>: <i>"In this single trial, the volunteer completed slightly more curls with the right arm."</i></li>
            <li>Name <b>two limitations</b> (n = 1, one trial, fatigue from round 1, AI counting errors…).</li>
            <li>What would a <b>jury</b> ask? What would make the result more convincing?</li>
          </ol>
        </div>
        <div id="labAward"></div>
      </div>
    </div>`;
    const durTxt = document.createElement("span"); durTxt.id = "durTxt"; durTxt.hidden = true; el.appendChild(durTxt);
    $("#labAward").appendChild(api.awardBox(() => 2, "+2 most honest conclusion"));
    if (window.Cast) {
      const main = Cast.Stage.current;          // keep the big scene as the one that cheers for points
      const st = new Cast.Stage($("#coachHost"), "plain");
      Cast.Stage.current = main;
      st.el.classList.add("mini");
      coach = st.add(4, { x: 30, height: 210, frameSet: "gym" });
      coach.idle();
      setTimeout(() => coachSay("I'm your coach. Start the camera!", 2200, true), 600);
    }
    $("#camBtn").onclick = startCamera;
    $("#dur").onchange = (e) => { st.duration = Math.max(10, Math.min(120, +e.target.value || 30)); $("#durTxt").textContent = $("#durTxt2").textContent = st.duration; };
    $("#z0").onclick = () => { st.truncated = false; drawChart(); };
    $("#zt").onclick = () => { st.truncated = true; drawChart(); };
    $("#resetLab").onclick = () => { st.rounds.forEach((r) => (r.value = 0)); stopRound(); renderRounds(); drawChart(); };
    renderRounds(); drawChart();
  }

  function renderRounds() {
    const box = $("#rounds"); box.innerHTML = "";
    st.rounds.forEach((r, i) => {
      const el = document.createElement("div");
      el.className = "round" + (st.active === i ? " active" : "");
      el.innerHTML = `
        <input class="rl" value="${r.label}" style="width:100%;font:600 14px Inter;background:transparent;color:inherit;border:0;border-bottom:2px dashed #666;margin-bottom:6px">
        <div class="val">${r.value}</div>
        <div class="noprint" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
          <select class="ra" style="font:13px Inter;background:#222;color:#eee;border:2px solid #000">
            <option value="left">left arm</option><option value="right">right arm</option><option value="both">both arms</option></select>
          <button class="btn go sm rb">${st.active === i ? "■ Stop" : "▶ Round " + (i + 1)}</button>
        </div>
        <div class="manual noprint"><button class="mini m">−</button><button class="mini p">+</button><span class="status">manual</span></div>`;
      el.querySelector(".ra").value = r.arm;
      el.querySelector(".rl").onchange = (e) => { r.label = e.target.value; drawChart(); };
      el.querySelector(".ra").onchange = (e) => { r.arm = e.target.value; };
      el.querySelector(".rb").onclick = () => (st.active === i ? stopRound() : startRound(i));
      el.querySelector(".m").onclick = () => { r.value = Math.max(0, r.value - 1); renderRounds(); drawChart(); };
      el.querySelector(".p").onclick = () => { r.value++; renderRounds(); drawChart(); if (coach) coach.curl(1); };
      box.appendChild(el);
    });
  }

  function drawChart() {
    $("#z0").classList.toggle("on", !st.truncated); $("#zt").classList.toggle("on", st.truncated);
    const data = st.rounds.map((r) => ({ label: r.label, value: r.value }));
    const vals = data.map((d) => d.value), lo = Math.min(...vals), hi = Math.max(...vals);
    const opt = { ylabel: "Curls (count)" };
    if (st.truncated && hi > 0) { opt.min = Math.max(0, lo - 1); opt.max = hi + 1; }
    api.barChart($("#labChart"), data, opt);
  }

  /* ---------------- camera + model ---------------- */
  async function startCamera() {
    const status = $("#status");
    if (stream) { stopCamera(); return; }
    if (!window.isSecureContext) {
      status.textContent = "Camera blocked: open the app via http://localhost (see README), not as a file. Use the manual +/− buttons meanwhile.";
      status.classList.add("err"); return;
    }
    try {
      status.classList.remove("err");
      if (!landmarker) {
        status.textContent = "Loading Google MediaPipe pose model…";
        const vision = await import(`${MP_URL}/vision_bundle.mjs`);
        const files = await vision.FilesetResolver.forVisionTasks(`${MP_URL}/wasm`);
        const opts = (delegate) => ({ baseOptions: { modelAssetPath: MODEL, delegate }, runningMode: "VIDEO", numPoses: 1 });
        try { landmarker = await vision.PoseLandmarker.createFromOptions(files, opts("GPU")); }
        catch { landmarker = await vision.PoseLandmarker.createFromOptions(files, opts("CPU")); }
      }
      status.textContent = "Starting camera…";
      stream = await navigator.mediaDevices.getUserMedia({ video: { width: 960, height: 720, facingMode: "user" }, audio: false });
      const v = $("#cv"); v.srcObject = stream; await v.play();
      $("#camBtn").textContent = "■ Stop camera";
      status.textContent = "Camera on. Choose the arm for each round, then press ▶ Round 1.";
      $("#ovMsg").innerHTML = ""; loop();
    } catch (e) {
      console.error(e);
      status.textContent = "Could not start the AI camera (" + (e.message || e.name) + "). Use the manual +/− buttons.";
      status.classList.add("err"); stopCamera(true);
    }
  }

  function stopCamera(silent) {
    cancelAnimationFrame(raf); raf = 0;
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null;
    if (ui && !silent) { $("#camBtn").textContent = "📷 Start camera"; $("#status").textContent = "Camera off."; }
  }

  let lastT = -1;
  function loop() {
    const v = $("#cv"), c = $("#cc");
    if (!v || !stream) return;
    if (v.readyState >= 2 && v.currentTime !== lastT) {
      lastT = v.currentTime;
      if (c.width !== v.videoWidth) { c.width = v.videoWidth; c.height = v.videoHeight; }
      const res = landmarker.detectForVideo(v, performance.now());
      const ctx = c.getContext("2d"); ctx.clearRect(0, 0, c.width, c.height);
      const lm = res.landmarks && res.landmarks[0];
      if (lm) process(lm, ctx, c);
      else $("#hudAngle").textContent = "NO PERSON";
    }
    updateClock();
    raf = requestAnimationFrame(loop);
  }

  function process(lm, ctx, c) {
    const r = st.rounds[st.active];
    const want = r ? r.arm : "both";
    const shown = [];
    for (const side of ["left", "right"]) {
      const [s, e, w] = ARMS[side].map((i) => lm[i]);
      const visible = [s, e, w].every((p) => (p.visibility ?? 1) > 0.5);
      const used = want === "both" || want === side;
      // draw arm
      ctx.lineWidth = used ? 10 : 4; ctx.strokeStyle = used ? "#ffd54a" : "#ffffff66"; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(s.x * c.width, s.y * c.height); ctx.lineTo(e.x * c.width, e.y * c.height); ctx.lineTo(w.x * c.width, w.y * c.height); ctx.stroke();
      for (const p of [s, e, w]) { ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(p.x * c.width, p.y * c.height, used ? 9 : 5, 0, 7); ctx.fill(); }
      if (!visible) continue;
      const arm = st.arm[side];
      const a = angle(s, e, w);
      arm.angle = arm.angle == null ? a : arm.angle * 0.5 + a * 0.5; // smooth
      if (used) shown.push(`${side[0].toUpperCase()} ${Math.round(arm.angle)}°`);
      if (used && coach) mirror(arm.angle);
      if (arm.angle > DOWN_ANGLE) arm.state = "down";
      if (arm.angle < UP_ANGLE && arm.state === "down") {
        arm.state = "up";
        if (r && used && Date.now() < st.endAt) {
          r.value++; $("#hudReps").textContent = r.value;
          window.App.beep(880, 0.05);
          if (coach) { coachSay(r.value + (r.value % 5 === 0 ? "! Keep going!" : "!"), 700); }
          renderRounds(); drawChart();
        }
      }
    }
    $("#hudAngle").textContent = shown.length ? shown.join(" · ") : "ARM NOT VISIBLE";
  }

  /* ---------------- rounds ---------------- */
  let countdownT = 0;
  function startRound(i) {
    stopRound();
    if (!stream) { $("#status").textContent = "Start the camera first, or count by hand with + / −."; return; }
    st.rounds[i].value = 0; st.active = i; renderRounds(); drawChart();
    Object.values(st.arm).forEach((a) => (a.state = "up")); // must extend arm first
    $("#hudReps").textContent = "0";
    let n = 3; const ov = $("#ovCount");
    ov.textContent = n; window.App.beep(520);
    if (coach) { coach.mood("focus", 3200); coachSay("3… 2… 1…", 2600, true); }
    st.endAt = 0;
    countdownT = setInterval(() => {
      n--;
      if (n > 0) { ov.textContent = n; window.App.beep(520); }
      else {
        clearInterval(countdownT); ov.textContent = "GO!"; window.App.beep(990, 0.2);
        st.endAt = Date.now() + st.duration * 1000;
        setTimeout(() => { if (ov.textContent === "GO!") ov.textContent = ""; }, 700);
      }
    }, 1000);
  }

  function updateClock() {
    if (st.active < 0 || !st.endAt) { $("#hudTime").textContent = st.active >= 0 ? "GET READY" : "–"; return; }
    const left = Math.max(0, (st.endAt - Date.now()) / 1000);
    $("#hudTime").textContent = `${left.toFixed(0)} s`;
    if (left <= 0) {
      const r = st.rounds[st.active];
      $("#ovCount").textContent = r.value; $("#ovMsg").textContent = `${r.label}: ${r.value} curls`;
      if (coach) { coach.mood("laugh", 2500); coach.victory().then(() => coach && coach.idle()); coachSay(`${r.value} curls! Now present it honestly.`, 2400); }
      window.App.beep(440, 0.25, 2);
      stopRound();
      setTimeout(() => { if (ui) { $("#ovCount").textContent = ""; $("#ovMsg").textContent = ""; } }, 3500);
    }
  }

  function stopRound() {
    clearInterval(countdownT);
    st.active = -1; st.endAt = 0;
    if (ui) renderRounds();
  }

  function unmount() { stopRound(); stopCamera(true); ui = null; coach = null; }

  window.CurlLab = { mount, unmount };
})();
