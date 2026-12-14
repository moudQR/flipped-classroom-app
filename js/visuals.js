/* Key-frame visuals for the concept slides (window.KV).
   A concept in content.js picks one with `vis: { type, ... }`. The visual is shown inside `.kf`, which gets the
   classes s1, s2, s3 as the presenter presses Next (frame 1, 2, 3). Helpers used by every type:
     at: 2      → element fades/pops in at frame 2 (classes at1..at3)
     v: "2"     → element is only shown at frame 2 (v1, v2, v3, v12 = frames 1–2, v23 = frames 2–3)
     cls        → extra class (bad / good / ok)
     stickers   → [{ t, at, cls, x, y }] tilted labels on top of any visual (x/y in %)
   Types: redline, chat, meter, bars, flow, check, email, timeline, funnel, sort, panels, chain. */
(function () {
  const A = (o) => (o.at ? ` at${o.at}` : "") + (o.v ? ` v${o.v}` : "") + (o.fade ? ` fade${o.fade}` : "") + (o.cls ? ` ${o.cls}` : "");
  const K = (k) => `style="--k:${k}"`;
  const T = {};

  /* paper draft corrected with a red pen: frame 2 marks the problems, frame 3 shows the corrected text.
     tokens: "text" | {cut, note} | {fix: [old, new], note} | {add} */
  T.redline = (v) => `<div class="vz rl"><div class="rl-head"><span class="v1">✎ DRAFT</span><span class="v2">✎ RED PEN</span><span class="v3">✓ FINAL</span>${v.label ? `<em>${v.label}</em>` : ""}</div>
    <div class="rl-text">${v.tokens.map((t, k) => typeof t === "string" ? t
      : t.cut != null ? `<span class="rl-cut" ${K(k)}>${t.cut}${t.note ? `<sup>${t.note}</sup>` : ""}</span>`
      : t.fix ? `<span class="rl-fix" ${K(k)}><s>${t.fix[0]}${t.note ? `<sup>${t.note}</sup>` : ""}</s><ins>${t.fix[1]}</ins></span>`
      : `<ins class="rl-add" ${K(k)}>${t.add}</ins>`).join("")}</div></div>`;

  /* chat window: msgs [{me, who, t, time, react, at, fade, cls}] or {sys, at} */
  T.chat = (v) => `<div class="vz chat"><div class="ch-head"><i></i>${v.title || ""}</div><div class="ch-body">${v.msgs.map((m) => m.sys
      ? `<div class="ch-sys${A(m)}">${m.sys}</div>`
      : `<div class="ch-msg ${m.me ? "me" : "them"}${A(m)}">${m.who ? `<b>${m.who}</b>` : ""}<p>${m.t}</p>${m.time ? `<time>${m.time}</time>` : ""}${m.react ? `<i class="ch-react">${m.react}</i>` : ""}</div>`).join("")}</div></div>`;

  /* scale from left to right with pins: pins [{x, t, s, up, at, cls}], marks [{x, t, at}] */
  T.meter = (v) => `<div class="vz meter">${v.title ? `<div class="mt-title">${v.title}</div>` : ""}
    <div class="mt-zone"><div class="mt-track"><span>${v.left}</span><span>${v.right}</span></div>
    ${(v.marks || []).map((m) => `<div class="mt-mark${A(m)}" style="--x:${m.x}%">${m.t}</div>`).join("")}
    ${v.pins.map((p) => `<div class="mt-pin${p.up ? " up" : ""}${A(p)}" style="--x:${p.x}%"><b>${p.t}</b>${p.s ? `<small>${p.s}</small>` : ""}</div>`).join("")}</div></div>`;

  /* bar chart: bars [{l, v, at, cls}], max, min2/min3 (axis start at frame 2 / 3 → truncated vs honest axis) */
  T.bars = (v) => {
    const max = v.max, m2 = v.min2 || 0, m3 = v.min3 != null ? v.min3 : m2, u = v.unit || "";
    const hh = (x, m) => Math.max(2, ((x - m) / (max - m)) * 100).toFixed(1);
    return `<div class="vz bars"><div class="bz-title">${v.title || ""}</div><div class="bz-plot">
      <div class="bz-axis"><span>${max}${u}</span>${m2 !== m3 ? `<span class="v12 bz-cut">${m2}${u}</span><span class="v3">${m3}${u}</span>` : `<span>${m2}${u}</span>`}</div>
      ${v.bars.map((b) => `<div class="bz-col${A(b)}"><div class="bz-bar" style="--h:${hh(b.v, m2)};--h3:${hh(b.v, m3)}"><b>${b.v}${u}</b></div><span>${b.l}</span></div>`).join("")}
      </div>${v.src ? `<small class="bz-src">${v.src}</small>` : ""}</div>`;
  };

  /* steps in a row: steps [{t, s, at, cls}]; shuffle: [step index per slot at frame 2] → mixed up at 2, sorted at 3 */
  T.flow = (v) => {
    const n = v.steps.length, sh = v.shuffle;
    return `<div class="vz flow${sh ? " shuffle" : ""}" style="--n:${n}">${v.steps.map((s, i) =>
      `<div class="fl-n${A(s)}" style="--p1:${i};--p2:${sh ? sh.indexOf(i) : i};--p3:${i};--r:${(i % 2 ? 3 : -3)}deg;--k:${i}"><b>${s.t}</b>${s.s ? `<small>${s.s}</small>` : ""}</div>` +
      (!sh && i < n - 1 ? `<em class="fl-arr${A({ at: v.steps[i + 1].at })}">→</em>` : "")).join("")}
      ${sh ? v.steps.slice(1).map((_, i) => `<em class="fl-arr" style="--i:${i + 1}">→</em>`).join("") : ""}</div>`;
  };

  /* checklist: a specimen (? → weak → better) checked against items; fail = indexes the weak one misses */
  T.check = (v) => `<div class="vz check"><div class="kc-spec">
      <div class="kc-card v1"><span>?</span></div>
      <div class="kc-card bad v2"><span class="kv-tag">✗ WEAK</span><p>${v.weak}</p></div>
      <div class="kc-card good v3"><span class="kv-tag">✓ BETTER</span><p>${v.better}</p></div></div>
    <ul class="kc-list">${v.title ? `<label>${v.title}</label>` : ""}${v.items.map((t, i) => `<li ${K(i)}><i class="kc-box"><span class="v2 ${(v.fail || []).includes(i) ? "f" : "p"}">${(v.fail || []).includes(i) ? "✗" : "✓"}</span><span class="v3 p">✓</span></i>${t}</li>`).join("")}</ul></div>`;

  /* email window: parts [{t, tag, at, v, cls}] */
  T.email = (v) => `<div class="vz email"><div class="em-head"><div><b>To</b> ${v.to || ""}</div><div><b>Subject</b> ${v.subj || ""}</div></div>
    <div class="em-body">${v.parts.map((p) => `<div class="em-p${A(p)}">${p.tag ? `<span class="em-tag">${p.tag}</span>` : ""}${p.t}</div>`).join("")}</div></div>`;

  /* timeline: points [{x, time, t, up, at, cls}], spans [{from, to, t, at, cls}] (x in %) */
  T.timeline = (v) => `<div class="vz tline"><div class="tl-axis">${(v.days || []).map((d, i, a) => `<span style="--x:${(i / (a.length - 1)) * 100}%">${d}</span>`).join("")}</div>
    ${(v.spans || []).map((s) => `<div class="tl-span${A(s)}" style="--a:${s.from}%;--b:${s.to}%"><span>${s.t}</span></div>`).join("")}
    ${v.points.map((p) => `<div class="tl-pt${p.up ? " up" : ""}${A(p)}" style="--x:${p.x}%"><time>${p.time}</time><p>${p.t}</p></div>`).join("")}</div>`;

  /* funnel: layers [{l, t, at, cls}] from wide to narrow */
  T.funnel = (v) => `<div class="vz funnel">${v.layers.map((l, i) => `<div class="fn-l${A(l)}" style="--i:${i}"><label>${l.l}</label><span>${l.t}</span></div>`).join("")}</div>`;

  /* cards that move between a pile and columns: cols [{l, at, v, cls}], items [{t, c: [frame1, frame2, frame3]}]
     c values: -1 = pile, n = column n, null = not shown yet. Moved with FLIP in KV.post. */
  T.sort = (v) => `<div class="vz sort"><div class="so-pile"></div><div class="so-cols">${v.cols.map((c, k) => `<div class="so-col${A(c)}" data-c="${k}"><label>${c.l}</label><div class="so-in"></div></div>`).join("")}</div>
    <div class="so-src">${v.items.map((it) => `<div class="so-it ${it.cls || ""}" data-c='${JSON.stringify(it.c)}'>${it.t}</div>`).join("")}</div></div>`;

  /* side-by-side panels revealed one per frame: items [{tag, t, note, at, cls}] */
  T.panels = (v) => `<div class="vz panels">${v.items.map((p) => `<div class="pn r${p.at || 1} ${p.cls || ""}"><span class="kv-tag">${p.tag}</span><div class="pn-t">${p.t}</div>${p.note ? `<small>${p.note}</small>` : ""}</div>`).join("")}</div>`;

  /* sentences with gaps: parts [{s, s3}] or {link}; frame 2 shows ? in the gaps, frame 3 the transition words */
  T.chain = (v) => `<div class="vz chain">${v.parts.map((p, k) => p.link != null
      ? `<span class="cn-gap" ${K(k)}><i class="v2">?</i><b class="v3">${p.link}</b></span>`
      : `<span class="cn-s">${p.s3 ? `<span class="v12">${p.s}</span><span class="v3">${p.s3}</span>` : p.s}</span>`).join("")}</div>`;

  const stickers = (v) => (v.stickers || []).map((s, k) => `<div class="vz-st${A(s)}" style="left:${s.x}%;top:${s.y}%;--r:${k % 2 ? 3 : -4}deg">${s.t}</div>`).join("");

  function build(v) {
    const f = T[v.type];
    if (!f) return `<div class="vz">unknown visual "${v.type}"</div>`;
    return f(v).replace(/<\/div>$/, stickers(v) + "</div>");
  }

  /* FLIP for sort cards: remember positions before the frame classes change, animate after */
  function pre(kf) {
    const m = new Map();
    kf.querySelectorAll(".so-it").forEach((el) => m.set(el, el.getBoundingClientRect()));
    return m;
  }
  function post(kf, f, before) {
    const so = kf.querySelector(".sort"); if (!so) return;
    const pile = so.querySelector(".so-pile");
    so.querySelectorAll(".so-it").forEach((el) => {
      const c = JSON.parse(el.dataset.c);
      let t = null; for (let k = 0; k <= f && k < c.length; k++) if (c[k] != null) t = c[k];
      if (t == null) { el.classList.add("hid"); so.querySelector(".so-src").appendChild(el); return; }
      const box = t < 0 ? pile : so.querySelector(`.so-col[data-c="${t}"] .so-in`);
      const wasHidden = el.classList.contains("hid");
      el.classList.remove("hid");
      if (el.parentNode !== box) box.appendChild(el);
      el.classList.toggle("in-col", t >= 0);
      if (wasHidden) { el.animate([{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "none" }], { duration: 400, easing: "cubic-bezier(.2,1.4,.4,1)" }); return; }
    });
    requestAnimationFrame(() => so.querySelectorAll(".so-it:not(.hid)").forEach((el, i) => {
      const a = before && before.get(el), b = el.getBoundingClientRect();
      if (!a || !a.width) return;
      const k = b.width / el.offsetWidth || 1; /* the deck is scaled: rects are in screen px, translate in deck px */
      const dx = (a.left - b.left) / k, dy = (a.top - b.top) / k;
      if (Math.abs(dx) + Math.abs(dy) < 2) return;
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 600, delay: i * 50, easing: "cubic-bezier(.2,1.1,.3,1)", fill: "backwards" });
    }));
  }

  window.KV = { build, pre, post, types: Object.keys(T) };
})();
