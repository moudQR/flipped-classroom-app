/* =====================================================================
   CAST: animated characters built from sprite layers (body, outfit,
   head, expression faces, props). Every action returns a Promise, so a
   skit is just a list of steps played one after another.
   ===================================================================== */
(() => {
  const R = window.RIGS;
  const FD = window.FRAMEDATA || {};
  const V = "?v=" + (window.ASSET_V || 1);          // bump ASSET_V in index.html after rebuilding images
  const dir = (m) => `assets/rigs/member${m}/`;
  const src = (m, file) => `${dir(m)}${file}.png${V}`;

  /* Frame animations from assets/frames (tools/build_frames.py).
     Per member and per outfit: which strip plays for walk / jump / hit / victory / idle.
     [strip, [frame order]] picks frames; members only use frames that match their outfit. */
  /* Every member has drawn frame sets (tools/build_frames.py, Gemini grid sheets):
       memberN/idle, walk, run, jump, emote (wave, thumbs, surprised, think, clap, cheer),
       special-idle, special-victory, special-pose (costume).
     Members with frames are drawn ONLY with frames; the layered rig is the fallback if a strip is missing. */
  const memberSet = (m) => {
    const k = (s) => `member${m}/${s}`;
    return {
      outfit: { idle: [k("idle"), [0, 1, 2, 1]], walk: k("walk"), run: k("run"), jump: k("jump"),
                wave: [k("emote"), [0]], thumbs: [k("emote"), [1]], hit: [k("emote"), [2]], think: [k("emote"), [3]],
                clap: [k("emote"), [4]], cheer: [k("emote"), [5]], victory: [k("emote"), [4, 5, 4, 5, 5]],
                // talking gestures (while the speech bubble types), waiting actions (when idle), reactions
                talk: [k("talk"), [0, 1, 2, 3, 4, 5, 1, 3]],
                "wait-look": [k("wait-look"), [1, 0, 0, 1, 2, 2, 1]], "wait-phone": [k("wait-phone"), [0, 1, 1, 1, 1, 2]],
                "wait-stretch": [k("wait-stretch"), [0, 1, 1, 1, 2]],
                facepalm: [k("react"), [0]], shrug: [k("react"), [1]], point: [k("react"), [2]],
                proud: [k("react"), [3]], laugh: [k("react"), [4]], sad: [k("react"), [5]],
                // voice-command answers
                listen: [k("voice"), [0]], ok: [k("voice"), [1]], forward: [k("voice"), [2]], backward: [k("voice"), [3]],
                watch: [k("voice"), [4]], ta_da: [k("voice"), [5]],
                // Mohammed only (member4-time.jpg): pocket-watch rewind (Mandom) and time-skip poses (King Crimson / The World)
                "time-back": [k("time-back"), [0, 0, 1, 1, 1, 2, 2]], "time-skip": [k("time-skip"), [0, 0, 1, 1, 2, 2, 2]] },
      special: { idle: [k("special-idle"), [0, 1, 2, 1]], walk: [k("special-idle"), [0, 1, 2, 1]],
                 victory: [k("special-victory"), [0, 1, 2, 1, 2]], pose: k("special-pose") },
    };
  };
  const SPRITES = {};
  const dropMissing = (set) => { Object.values(set).forEach((g) => Object.keys(g).forEach((a) => {
    const v = g[a], name = Array.isArray(v) ? v[0] : v, [sheet, strip] = name.split("/");
    if (!FD[sheet] || !FD[sheet][strip]) delete g[a]; })); return set; };
  [1, 2, 3, 4, 5, 6].forEach((m) => { if (FD[`member${m}`] && FD[`member${m}`].idle) SPRITES[m] = dropMissing(memberSet(m)); });
  // member 4 is also the gym coach in member 6's curl lab (dumbbell sheet)
  SPRITES[4] = { ...(SPRITES[4] || {}), gym: { idle: "dumbbell/c1-idle", curl: ["dumbbell/c2-walk", [3, 2]],
    victory: "dumbbell/c1-victory", jump: "dumbbell/c1-jump" } };
  // moods show an emote pose on members drawn with frames
  // (a list = first one the member has; member 2 has no reactions sheet yet)
  const MOOD_POSE = { happy: ["thumbs"], laugh: ["laugh", "clap"], focus: ["think"], wow: ["hit"], wave: ["wave"],
    facepalm: ["facepalm", "hit"], listen: ["listen", "think"], ok: ["ok", "thumbs"], forward: ["forward", "point", "wave"],
    backward: ["backward", "shrug", "think"], watch: ["watch", "think"], ta_da: ["ta_da", "hit"], shrug: ["shrug", "think"], point: ["point", "wave"], proud: ["proud", "thumbs"], sad: ["sad", "hit"] };
  const WAITS = ["wait-look", "wait-phone", "wait-stretch"];

  // Which expression file means what, per member (see assets/rigs/memberN/faceX.png)
  const MOODS = {
    1: { happy: "face2", laugh: "face2", focus: "face3", neutral: "face1" },
    2: { happy: "face1", laugh: "face2", focus: "face3" },
    4: { happy: "face1", laugh: "face1", focus: "face2" },
    6: { happy: "face2", laugh: "face3", focus: "face1" },
  };
  const QUIPS = ["Hi!", "Ready?", "Let's go!", "Nice one!", "Ask me anything.", "👀", "Focus, team!", "You got this."];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------------- sound (generated, no files) ---------------- */
  let actx = null, soundOn = true;
  function ac() {
    if (!soundOn) return null;
    try { actx = actx || new AudioContext(); if (actx.state === "suspended") actx.resume(); return actx; } catch { return null; }
  }
  function tone(type, f1, f2, dur, vol = 0.08, delay = 0) {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f1, t0); o.frequency.exponentialRampToValueAtTime(Math.max(1, f2), t0 + dur);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  const sfx = {
    step: () => tone("square", 180, 120, 0.04, 0.025),
    blip: () => tone("square", 900 + Math.random() * 300, 900, 0.025, 0.02),
    jump: () => tone("square", 300, 900, 0.18, 0.06),
    land: () => tone("triangle", 160, 60, 0.12, 0.08),
    shake: () => { tone("sawtooth", 140, 90, 0.25, 0.06); },
    poof: () => { tone("triangle", 600, 1400, 0.15, 0.06); tone("triangle", 900, 1800, 0.15, 0.05, 0.08); },
    stamp: () => { tone("sine", 150, 50, 0.3, 0.3); },
    cheer: () => [523, 659, 784, 1046].forEach((f, i) => tone("square", f, f, 0.12, 0.05, i * 0.09)),
    drop: () => { tone("sine", 1200, 300, 0.35, 0.05); tone("triangle", 200, 80, 0.1, 0.08, 0.35); },
  };

  /* ---------------- one character ---------------- */
  class Rig {
    constructor(m, opts = {}) {
      this.m = m; this.r = R[m];
      this.outfitName = opts.outfit || "outfit";
      this.frameSet = opts.frameSet || null;
      this.framed = !!(SPRITES[m] && SPRITES[m].outfit && SPRITES[m].outfit.idle);
      const el = (this.el = document.createElement("div"));
      el.className = "rig";
      el.dataset.m = m;
      el.style.setProperty("--ar", this.r.w / this.r.h);
      el.style.setProperty("--neck", `${(this.r.neck / this.r.h) * 100}%`);
      el.style.setProperty("--d", `${(-Math.random() * 2).toFixed(2)}s`);
      const faces = [1, 2, 3].slice(0, this.r.faces).map((i) => `<img class="l face" data-f="face${i}" src="${src(m, "face" + i)}" alt="">`).join("");
      el.innerHTML = `
        <div class="rig-shadow"></div>
        <div class="rig-flip"><div class="rig-inner">
          <div class="torso">
            <img class="l body" src="${src(m, this.outfitName === "special" ? "body-special" : "body")}" alt="">
            <img class="l outfit" src="${src(m, this.outfitName)}" alt="">
          </div>
          <div class="headwrap"><img class="l head" src="${src(m, "head")}" alt="">${faces}</div>
          <div class="props"></div>
        </div><div class="sprite"></div></div>
        <div class="bubble"><span class="role"></span><span class="txt"></span></div>
        ${opts.name ? `<div class="nametag">${opts.name}</div>` : ""}`;
      this.x = opts.x ?? 50;
      el.style.left = this.x + "%";
      if (opts.height) el.style.setProperty("--h", opts.height + "px");
      el.addEventListener("click", (e) => { e.stopPropagation(); this.poke(); });
      if (this.framed) { el.classList.add("framed"); this.idle(); }
      el.addEventListener("dblclick", (e) => { e.stopPropagation(); this.outfit(this.outfitName === "special" ? "outfit" : "special"); });
    }

    /* --- helpers --- */
    once(cls, ms) {
      return new Promise((res) => {
        const inner = this.el.querySelector(".rig-inner");
        this.el.classList.remove(cls); void inner.offsetWidth;
        this.el.classList.add(cls);
        setTimeout(() => { this.el.classList.remove(cls); res(); }, ms);
      });
    }
    face(toRight) { this.el.classList.toggle("left", !toRight); }

    /* --- frame animations --- */
    anim(name) {
      const set = SPRITES[this.m] && SPRITES[this.m][this.frameSet || this.outfitName];
      const e = set && set[name];
      if (!e) return null;
      const [key, order] = Array.isArray(e) ? e : [e, null];
      const [sheet, strip] = key.split("/");
      const d = FD[sheet] && FD[sheet][strip];
      if (!d) return null;
      const col = strip.split("-")[0];
      const ref = (FD[sheet][col + "-idle"] || FD[sheet].idle || d).stand; // scale by the standing height of this character
      return { url: `assets/frames/${sheet}/${strip}.png${V}`, d, ref, order: order || [...Array(d.n).keys()] };
    }
    has(name) { return !!this.anim(name); }
    showFrame(a, i) {
      const sp = this.el.querySelector(".sprite");
      const H = this.el.offsetHeight || 280;
      const visible = H * (this.r.h - 20 - this.r.head.y) / this.r.h;  // drawn character height of the layered rig
      const k = visible / a.ref;
      const feet = H * 20 / this.r.h;
      if (!this.el.isConnected) { if (++this.offTicks > 40) { clearInterval(this.spriteT); this.spriteT = null; } }
      else this.offTicks = 0;
      Object.assign(sp.style, {
        marginLeft: -a.d.w * k / 2 + "px",
        width: a.d.w * k + "px", height: a.d.h * k + "px", bottom: feet - a.d.pad * k + "px",
        backgroundImage: `url("${a.url}")`, backgroundSize: `${a.d.w * a.d.n * k}px ${a.d.h * k}px`,
        backgroundPosition: `${-a.order[i % a.order.length] * a.d.w * k}px 0`,
      });
      this.el.classList.add("sprite-on");
    }
    /* end of an animation: members drawn with frames go back to breathing, others to the layered rig */
    stopSprite() {
      clearInterval(this.spriteT); this.spriteT = null;
      if (this.framed && this.anim("idle")) this.idle();
      else this.el.classList.remove("sprite-on");
    }
    loopSprite(name, fps = 10) {
      const a = this.anim(name); if (!a) return null;
      clearInterval(this.spriteT);
      this.loopName = name;
      let i = 0; this.showFrame(a, i);
      this.spriteT = setInterval(() => this.showFrame(a, ++i), 1000 / fps);
      return () => this.stopSprite();
    }
    playSprite(name, { fps = 8, holdLast = 0, holdAt = null, holdMs = 0, stay = false } = {}) {
      const a = this.anim(name); if (!a) return Promise.resolve(false);
      clearInterval(this.spriteT); this.spriteT = null;
      const token = (this.playing = {});
      this.loopName = null;
      return new Promise(async (res) => {
        for (let i = 0; i < a.order.length; i++) {
          if (this.playing !== token) return res(true);   // another animation took over
          this.showFrame(a, i);
          await wait(1000 / fps + (i === holdAt ? holdMs : 0));
        }
        if (holdLast) await wait(holdLast);
        if (this.playing === token) { this.playing = null; if (!stay) this.stopSprite(); }
        res(true);
      });
    }
    /* costume pose (sunglasses, sword, basketball…): plays once and keeps the last frame until the next move */
    async strike() { if (!(await this.playSprite("pose", { fps: 4, stay: true }))) await this.victory(); }
    /* live pose 0..1 (used by the curl coach to copy the student) */
    pose(name, t) {
      const a = this.anim(name); if (!a) return;
      clearInterval(this.spriteT); this.spriteT = null;
      this.showFrame(a, Math.round(Math.max(0, Math.min(1, t)) * (a.order.length - 1)));
    }

    /* --- moves --- */
    place(x) { this.x = x; this.el.style.transition = "none"; this.el.style.left = x + "%"; void this.el.offsetWidth; this.el.style.transition = ""; return this; }
    async walkTo(x, speed = 22) { // speed: ms per 1% of stage width
      const dist = Math.abs(x - this.x);
      if (dist < 0.5) return;
      this.face(x > this.x);
      const ms = Math.max(350, dist * speed);
      this.el.style.transition = `left ${ms}ms linear`;
      const gait = speed < 14 && this.has("run") ? "run" : "walk";
      const framed = this.has(gait);
      this.playing = null;
      if (framed) this.loopSprite(gait, gait === "run" ? 12 : 9); else this.el.classList.add("walking");
      const steps = setInterval(sfx.step, framed ? 222 : 180);
      this.walkingNow = true;
      this.el.style.left = x + "%"; this.x = x;
      await wait(ms);
      clearInterval(steps);
      this.walkingNow = false;
      if (framed) this.stopSprite();
      this.el.classList.remove("walking");
      this.el.style.transition = "";
      if (this.x > -5 && this.x < 105) this.face(true); // turn back to the audience
    }
    async enter(from = "left", x = 50, speed) {
      this.place(from === "left" ? -12 : 112);
      this.el.style.visibility = "";
      await this.walkTo(x, speed);
    }
    async exit(to = "right", speed) { await this.walkTo(to === "left" ? -15 : 115, speed); }
    async jump() {
      sfx.jump();
      if (this.has("jump")) { this.el.classList.add("sprite-jump"); await this.playSprite("jump", { fps: 9 }); this.el.classList.remove("sprite-jump"); }
      else await this.once("jumping", 620);
      sfx.land();
    }
    /* big win pose (frames if the character has them, otherwise a jump) */
    async victory() {
      sfx.cheer();
      if (!(await this.playSprite("victory", { fps: 5, holdLast: 500 }))) await this.jump();
    }
    /* knocked over by bad news (frames), otherwise a shake */
    async knockdown() {
      sfx.shake();
      if (this.framed && this.has("hit")) { this.shake(); await this.playSprite("hit", { fps: 1, holdLast: 600 }); return; }
      if (!(await this.playSprite("hit", { fps: 5, holdAt: 2, holdMs: 900 }))) await this.shake();
    }
    async curl(times = 1) {
      for (let k = 0; k < times; k++) {
        const a = this.anim("curl"); if (!a) return this.hop();
        const n = a.order.length;
        for (let i = 0; i < n; i++) { this.showFrame(a, i); await wait(90); }
        for (let i = n - 2; i >= 0; i--) { this.showFrame(a, i); await wait(90); }
      }
      this.idle();
    }
    /* idle loop with frames (coach), or back to the layered rig */
    idle() {
      this.playing = null;
      if ((this.frameSet || this.framed) && this.has("idle")) { this.loopSprite("idle", 4); this.planWait(); }
      else this.stopSprite();
    }
    /* like in games: after 8-15 s of standing still, look around, check the phone or stretch */
    planWait() {
      clearTimeout(this.waitT);
      if (!this.framed || this.frameSet || !this.has("wait-look")) return;
      this.waitT = setTimeout(() => {
        if (!this.el.isConnected) return;                         // slide is gone: stop
        const calm = this.loopName === "idle" && !this.playing && !this.walkingNow && !this.talkingNow
          && this.el.style.visibility !== "hidden" && !this.el.classList.contains("talking");
        if (!calm) return this.planWait();
        const pick = WAITS.filter((w) => this.has(w));
        this.playSprite(pick[Math.floor(Math.random() * pick.length)], { fps: 2.5 });   // ends in idle() -> plans the next one
      }, 8000 + Math.random() * 7000);
    }
    async hop() { await this.once("hopping", 360); }
    async shake() { sfx.shake(); await this.once("shaking", 560); }
    async spin() { sfx.poof(); await this.once("spinning", 700); }
    async nod() { await this.once("nodding", 700); }

    mood(name, ms) {
      if (this.framed && !this.frameSet) {  // frames: hold an emote pose for a moment
        clearTimeout(this.moodT);
        const pose = name && (MOOD_POSE[name] || [name]).find((p) => this.has(p));
        const a = pose && this.anim(pose);
        if (!a) { if (!name && !this.playing && !this.walkingNow) this.idle(); return; }
        if ((this.playing && this.playing !== this.moodToken) || this.walkingNow) return;   // don't interrupt a jump or a walk
        clearInterval(this.spriteT); this.spriteT = null; this.loopName = null;
        const token = (this.playing = this.moodToken = {});
        this.showFrame(a, 0);
        this.moodT = setTimeout(() => { if (this.playing === token) this.idle(); }, ms || 1600);
        return;
      }
      const file = name && MOODS[this.m] && MOODS[this.m][name];
      this.el.querySelectorAll(".face").forEach((f) => f.classList.toggle("on", f.dataset.f === file));
      this.el.querySelector(".head").classList.toggle("off", !!file);
      clearTimeout(this.moodT);
      if (ms) this.moodT = setTimeout(() => this.mood(null), ms);
    }

    async say(text, { role = "", hold, type = true } = {}) {
      const b = this.el.querySelector(".bubble");
      b.querySelector(".role").textContent = role;
      b.classList.toggle("has-role", !!role);
      b.classList.toggle("flip", this.x > 62);
      b.classList.toggle("flipl", this.x < 18);
      const t = b.querySelector(".txt");
      t.textContent = "";
      b.classList.add("show");
      this.el.classList.add("talking");
      // members drawn with frames gesture while they speak (unless they are busy with another move)
      let talkLoop = null;
      if (this.framed && !this.frameSet && !this.playing && !this.walkingNow && this.has("talk")) {
        this.loopSprite("talk", 2.6); talkLoop = this.spriteT; this.talkingNow = true;
      }
      const endTalk = () => { if (talkLoop && this.spriteT === talkLoop) this.idle(); talkLoop = null; this.talkingNow = false; };
      const tok = this.sayTok = (this.sayTok || 0) + 1;   // a newer line (or a click to the next beat) stops this one
      if (type) {
        for (let i = 1; i <= text.length; i++) {
          if (this.sayTok !== tok) { endTalk(); return; }
          if (this.cancelled) break;
          t.textContent = text.slice(0, i);
          if (i % 2) sfx.blip();
          await wait(text[i - 1] === "." || text[i - 1] === "?" || text[i - 1] === "!" ? 260 : 36);
        }
      }
      t.textContent = text;
      this.el.classList.remove("talking");
      const rest = hold ?? Math.min(3600, 900 + text.length * 32);
      await wait(Math.min(700, rest)); endTalk();
      await wait(Math.max(0, rest - 700));
    }
    hush() { this.el.querySelector(".bubble").classList.remove("show"); this.el.classList.remove("talking"); }

    async outfit(name) {
      this.outfitName = name;
      sfx.poof();
      this.el.classList.add("poof");
      await wait(220);
      this.el.querySelector(".outfit").src = src(this.m, name);
      this.el.querySelector(".body").src = src(this.m, name === "special" ? "body-special" : "body");
      if (this.framed) this.idle();
      await wait(380);
      this.el.classList.remove("poof");
    }

    /* prop: src like "2/cap"; spot: "head" | "hand" | "front" | {x,y,w} (percent of rig) */
    async prop(what, spot = "hand", { drop = false, id } = {}) {
      const [pm, name] = what.split("/");
      const img = document.createElement("img");
      img.className = "prop" + (drop ? " drop" : "");
      img.src = src(pm, "extra-" + name);
      if (id) img.dataset.id = id;
      const h = this.r.head;
      const spots = {
        head: { x: ((h.x + h.w / 2) / this.r.w) * 100, y: (h.y / this.r.h) * 100 - 1, w: 62 },
        hand: { x: 88, y: 66, w: 34 },
        front: { x: 50, y: 70, w: 44 },
        face: { x: 50, y: ((h.y + h.h * 0.52) / this.r.h) * 100, w: 58 },
      };
      const p = typeof spot === "string" ? spots[spot] : spot;
      Object.assign(img.style, { left: p.x + "%", top: p.y + "%", width: p.w + "%" });
      this.el.querySelector(".props").appendChild(img);
      if (drop) { sfx.drop(); await wait(700); }
      return img;
    }
    clearProps() { this.el.querySelector(".props").innerHTML = ""; }

    async poke() {
      if (this.busy) return; this.busy = true;
      this.mood("happy", 1400);
      if (this.frameSet && this.has("curl")) this.curl(2); else this.jump();
      await this.say(QUIPS[Math.floor(Math.random() * QUIPS.length)], { hold: 900 });
      this.hush(); this.busy = false;
    }
  }

  /* ---------------- backdrops (pure CSS/HTML, no images) ---------------- */
  const BACKDROPS = {
    office: `
      <div class="bd-wall"></div>
      <div class="bd-beam"></div>
      <div class="bd-window"><b class="sun"></b><i class="cloud c1"></i><i class="cloud c2"></i><i class="bird"></i><i class="bird b2"></i></div>
      <div class="bd-hanglamp"></div>
      <div class="bd-poster"><span>SHIP IT</span></div>
      <div class="bd-clock"><i></i></div>
      <div class="bd-board"><span>SPRINT 12</span><b></b><b></b><b class="late"></b></div>
      <div class="bd-plant"></div>
      <div class="bd-desk"><div class="bd-monitor"><span>build: <em>FAILED</em></span><s></s></div><div class="bd-mug"><i></i><i></i></div></div>
      <div class="bd-skirt"></div>
      <div class="bd-floor"></div>
      <div class="bd-dust"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>`,
    campus: `
      <div class="bd-wall alt"></div>
      <div class="bd-bunting"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <div class="bd-chalk"><span>RQ → H → data → conclusion</span><b class="chalkdust"></b></div>
      <div class="bd-plane"></div>
      <div class="bd-shelf left"><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <div class="bd-shelf right"><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <div class="bd-lamp"></div>
      <div class="bd-skirt alt"></div>
      <div class="bd-floor alt"></div>
      <div class="bd-dust"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>`,
    hall: `
      <div class="bd-wall hall"></div>
      <div class="bd-stars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <div class="bd-curtain l"></div><div class="bd-curtain r"></div>
      <div class="bd-bunting hall"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <div class="bd-banner"><span>SAY IT CLEARLY, BACK IT UP</span></div>
      <div class="bd-spot s1"></div><div class="bd-spot s2"></div>
      <div class="bd-floor hall"></div>`,
    jury: `
      <div class="bd-wall alt"></div>
      <div class="bd-beam"></div>
      <div class="bd-frames"><i></i><i></i><i></i></div>
      <div class="bd-banner small"><span>GRADUATION JURY</span></div>
      <div class="bd-hanglamp jl1"></div><div class="bd-hanglamp jl2"></div>
      <div class="bd-skirt alt"></div>
      <div class="bd-floor alt"></div>
      <div class="bd-dust"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>`,
    // tall narrow column next to the slide content
    presenter: `
      <div class="bd-wall pres"></div>
      <div class="bd-glow"></div>
      <div class="bd-floor pres"></div>
      <div class="bd-dust"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>`,
  };
  // things drawn IN FRONT of the characters
  const FRONT = {
    jury: `<div class="bd-bench"><i class="mic"></i><i class="glass"></i></div>`,
    // a row of audience heads that bob along
    hall: `<div class="bd-crowd">${Array.from({ length: 22 }, (_, i) => `<i style="--i:${i}"></i>`).join("")}</div>`,
  };

  /* ---------------- stage: holds rigs + plays skits ---------------- */
  class Stage {
    constructor(host, kind = "office") {
      this.el = document.createElement("div");
      this.el.className = `stage-box bd-${kind}`;
      this.el.innerHTML = `<div class="backdrop">${BACKDROPS[kind] || ""}</div><div class="actors"></div><div class="front">${FRONT[kind] || ""}</div><div class="fx"></div>
        <div class="stage-ctl noprint"><button class="mini" data-a="replay" title="Replay scene">↺ replay</button><button class="mini" data-a="skip" title="Skip">⏭</button><button class="mini" data-a="sound" title="Sound on/off">🔊</button></div>`;
      host.appendChild(this.el);
      this.cast = {};
      this.run = 0;
      this.el.querySelector('[data-a="replay"]').onclick = () => this.play(this.script);
      this.el.querySelector('[data-a="skip"]').onclick = () => this.skip();
      const sb = this.el.querySelector('[data-a="sound"]');
      sb.textContent = soundOn ? "🔊" : "🔇";
      sb.onclick = () => { soundOn = !soundOn; sb.textContent = soundOn ? "🔊" : "🔇"; };
      Stage.current = this;
    }
    add(m, opts = {}) {
      if (this.cast[m]) return this.cast[m];
      const r = new Rig(m, opts);
      this.cast[m] = r;
      if (opts.hidden) r.el.style.visibility = "hidden";
      this.el.querySelector(".actors").appendChild(r.el);
      return r;
    }
    get(m) { return this.cast[m] || this.add(m, { hidden: true }); }

    stamp(text, color = "coral") {
      sfx.stamp();
      const s = document.createElement("div");
      s.className = `stamp ${color}`; s.textContent = text;
      this.el.querySelector(".fx").appendChild(s);
      setTimeout(() => s.remove(), 2600);
      return wait(700);
    }
    sparkle(x = 50, y = 30, n = 14) {
      const fx = this.el.querySelector(".fx");
      for (let i = 0; i < n; i++) {
        const s = document.createElement("i");
        s.className = "spark";
        s.style.left = x + "%"; s.style.top = y + "%";
        s.style.setProperty("--dx", (Math.random() * 2 - 1) * 140 + "px");
        s.style.setProperty("--dy", (-Math.random() * 120 - 20) + "px");
        s.style.setProperty("--c", ["#f6b93b", "#e4572e", "#1f9e89", "#6c4ab6"][i % 4]);
        fx.appendChild(s);
        setTimeout(() => s.remove(), 900);
      }
    }
    popup(text, x = 50, y = 20, cls = "") {
      const p = document.createElement("div");
      p.className = "popup " + cls; p.innerHTML = text;
      p.style.left = x + "%"; p.style.top = y + "%";
      this.el.querySelector(".fx").appendChild(p);
      return p;
    }

    /* ---- skit player ---- */
    async step(s, token) {
      if (token !== this.run) return;
      if (Array.isArray(s)) return Promise.all(s.map((x) => this.step(x, token)));
      if (s.after) { await wait(s.after); if (token !== this.run) return; }
      const k = Object.keys(s).find((x) => !["after", "from", "to", "speed", "text", "role", "hold", "keep", "ms", "drop", "color", "x", "y", "cls", "left"].includes(x));
      const v = s[k];
      const rig = (m) => this.get(m);
      switch (k) {
        case "enter": { const r = rig(v); r.el.style.visibility = ""; return r.enter(s.from || "left", s.to ?? 50, s.speed); }
        case "walk": return rig(v[0]).walkTo(v[1], s.speed);
        case "exit": return rig(v).exit(s.to || "right", s.speed);
        case "place": { const r = rig(v[0]); r.el.style.visibility = ""; r.place(v[1]); if (s.left) r.face(false); return; }
        case "face": return rig(v[0]).face(v[1] === "right");
        case "say": { const r = rig(v); await r.say(s.text, { role: s.role, hold: s.hold }); if (!s.keep) r.hush(); return; }
        case "jump": return rig(v).jump();
        case "victory": return rig(v).victory();
        case "pose": return rig(v).strike();
        case "knockdown": return rig(v).knockdown();
        case "hop": return rig(v).hop();
        case "shake": return rig(v).shake();
        case "spin": return rig(v).spin();
        case "nod": return rig(v).nod();
        case "mood": return rig(v[0]).mood(v[1], s.ms);
        case "outfit": return rig(v[0]).outfit(v[1]);
        case "prop": return rig(v[0]).prop(v[1], v[2], { drop: s.drop });
        case "clearProps": return rig(v).clearProps();
        case "stamp": return this.stamp(v, s.color);
        case "sparkle": this.sparkle(s.x ?? 50, s.y ?? 30); sfx.cheer(); return wait(300);
        case "popup": { const p = this.popup(v, s.x, s.y, s.cls); if (s.ms) setTimeout(() => p.remove(), s.ms); return wait(300); }
        case "clearFx": this.el.querySelector(".fx").innerHTML = ""; return;
        case "wait": return wait(v);
      }
    }
    async play(script) {
      this.script = script;
      const token = ++this.run;
      Object.values(this.cast).forEach((r) => { r.cancelled = false; r.hush(); r.mood(null); });
      this.el.querySelector(".fx").innerHTML = "";
      if (this.reset) this.reset();
      for (const s of script || []) {
        if (token !== this.run) return;
        await this.step(s, token);
      }
      if (token === this.run) Object.values(this.cast).forEach((r) => r.hush());
    }
    /* ---- presenter mode: one beat (up to and including one speech line) per Next press ---- */
    beats(script) {
      const has = (s) => Array.isArray(s) ? s.some(has) : !!(s && s.say !== undefined);
      const out = []; let cur = [];
      for (const s of script || []) { cur.push(s); if (has(s)) { out.push(cur); cur = []; } }
      if (cur.length) { if (out.length) out[out.length - 1].push(...cur); else out.push(cur); }
      return out;
    }
    /* jump to the end state of some steps without animation (used when going back) */
    applyFast(steps) {
      for (const s of steps) {
        if (Array.isArray(s)) { this.applyFast(s); continue; }
        const k = Object.keys(s).find((x) => !["after", "from", "to", "speed", "text", "role", "hold", "keep", "ms", "drop", "color", "x", "y", "cls", "left"].includes(x));
        const v = s[k], r = (m) => this.get(m);
        if (k === "enter") { const g = r(v); g.el.style.visibility = ""; g.place(s.to ?? 50); g.face(true); }
        else if (k === "walk") r(v[0]).place(v[1]);
        else if (k === "exit") r(v).place(s.to === "left" ? -15 : 115);
        else if (k === "place") { const g = r(v[0]); g.el.style.visibility = ""; g.place(v[1]); if (s.left) g.face(false); }
        else if (k === "face") r(v[0]).face(v[1] === "right");
        else if (k === "outfit") {
          const g = r(v[0]); g.outfitName = v[1];
          g.el.querySelector(".outfit").src = src(g.m, v[1]);
          g.el.querySelector(".body").src = src(g.m, v[1] === "special" ? "body-special" : "body");
          if (g.framed) g.idle();
        }
        else if (k === "prop") r(v[0]).prop(v[1], v[2], {});
        else if (k === "clearProps") r(v).clearProps();
        else if (k === "clearFx") this.el.querySelector(".fx").innerHTML = "";
      }
    }
    /* play beat i; with fromStart the stage is first rebuilt silently up to that beat (going back) */
    async playBeat(i, fromStart) {
      const B = this.beatList || (this.beatList = this.beats(this.script));
      if (i < 0 || i >= B.length) return;
      const token = ++this.run;
      this.beat = i;
      Object.values(this.cast).forEach((r) => { r.sayTok = (r.sayTok || 0) + 1; r.hush(); });
      if (fromStart) {
        Object.values(this.cast).forEach((r) => r.mood(null));
        this.el.querySelector(".fx").innerHTML = "";
        if (this.reset) this.reset();
        for (let j = 0; j < i; j++) this.applyFast(B[j]);
      }
      for (const s of B[i]) {
        if (token !== this.run) return;
        await this.step(this.presenter ? this.hold(s) : s, token);
      }
    }
    /* in presenter mode a speech bubble stays until the next click */
    hold(s) {
      if (Array.isArray(s)) return s.map((x) => this.hold(x));
      return s && s.say !== undefined ? { ...s, hold: 0, keep: true } : s;
    }
    skip() {
      this.run++;
      Object.values(this.cast).forEach((r) => { r.cancelled = true; r.hush(); });
      if (this.final) this.final();
    }

    /* reactions used by the rest of the app */
    cheer(msg) {
      const rs = Object.values(this.cast).filter((r) => r.el.style.visibility !== "hidden");
      rs.forEach((r, i) => setTimeout(() => { r.mood("happy", 1600); r.has("victory") ? r.victory() : r.jump(); }, i * 90));
      this.sparkle(50, 35); sfx.cheer();
      if (msg && rs[0]) rs[0].say(msg, { hold: 1200 }).then(() => rs[0].hush());
    }
    alarm(msg) {
      const rs = Object.values(this.cast).filter((r) => r.el.style.visibility !== "hidden");
      rs.forEach((r) => { r.mood("focus", 1500); r.has("hit") ? r.knockdown() : r.shake(); });
      if (msg && rs[0]) rs[0].say(msg, { hold: 1200 }).then(() => rs[0].hush());
    }
  }

  window.Cast = { Rig, Stage, sfx, MOODS, get sound() { return soundOn; } };
})();
