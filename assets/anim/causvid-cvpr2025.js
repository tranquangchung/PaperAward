/* CausVid: Slow Teacher, Fast Streaming Student — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/causvid-cvpr2025.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- tiny DOM/SVG helpers ---------- */
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var n = S("text", a, parent);
    n.textContent = str;
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

function box(g, x, y, w, h, fill, stroke) {
  const r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  r.setAttribute("x", x); r.setAttribute("y", y);
  r.setAttribute("width", w); r.setAttribute("height", h);
  r.setAttribute("rx", 8);
  r.setAttribute("fill", fill); r.setAttribute("stroke", stroke);
  r.setAttribute("stroke-width", "1.5");
  g.appendChild(r); return r;
}
function ramp(t, t0, dur) { return Math.max(0, Math.min(1, (t - t0) / dur)); }
function chip(g, x, y, w, label, color) {
  const r = box(g, x, y, w, 26, "#141b23", color);
  const tx = document.createElementNS("http://www.w3.org/2000/svg", "text");
  tx.setAttribute("x", x + w / 2); tx.setAttribute("y", y + 17);
  tx.setAttribute("text-anchor", "middle"); tx.setAttribute("fill", color);
  tx.setAttribute("font-size", "12"); tx.textContent = label;
  g.appendChild(tx); return r;
}
function arrow(g, x0, y0, x1, y1, color) {
  const l = document.createElementNS("http://www.w3.org/2000/svg", "line");
  l.setAttribute("x1", x0); l.setAttribute("y1", y0);
  l.setAttribute("x2", x1); l.setAttribute("y2", y1);
  l.setAttribute("stroke", color); l.setAttribute("stroke-width", "1.5");
  l.setAttribute("marker-end", "url(#arrowhead)");
  g.appendChild(l); return l;
}
function flatify(els) {
  const out = [];
  for (const e of els) { if (Array.isArray(e[0])) out.push(...flatify(e[0])); else out.push(e); }
  return out;
}

step("Step 1: the latency wall of bidirectional video diffusion", "every frame waits for every other frame - nothing shows until the end", function (g) {
  const els = [];
  els.push([box(g, 50, 100, 360, 200, "#1d242e", C.red), 0.05]);
  els.push([TX(g, 230, 128, "Bidirectional teacher", {"text-anchor": "middle", fill: C.red, "font-size": 14}), 0.1]);
  els.push([TX(g, 230, 152, "all frames attend to all frames", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.16]);
  els.push([TX(g, 230, 172, "100 denoising steps, full sequence", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.22]);
  for (let i = 0; i < 12; i++) {
    els.push([box(g, 80 + i * 26, 195, 20, 14, "#2a2f3a", C.line), 0.3 + i * 0.02]);
  }
  els.push([TX(g, 230, 240, "screen is blank until 219 s", {"text-anchor": "middle", fill: C.red, "font-size": 13}), 0.62]);
  els.push([box(g, 490, 100, 360, 200, "#1d242e", C.teal), 0.12]);
  els.push([TX(g, 670, 128, "CausVid causal student", {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.18]);
  els.push([TX(g, 670, 152, "denoises one chunk at a time", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.24]);
  els.push([TX(g, 670, 172, "4 steps per chunk, causal attention", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.3]);
  for (let i = 0; i < 6; i++) {
    els.push([box(g, 520 + i * 52, 195, 44, 14, i === 0 ? C.teal : "#2a2f3a", i === 0 ? C.teal : C.line), 0.42 + i * 0.05]);
  }
  els.push([TX(g, 670, 240, "first frames at 1.3 s, then 9.4 FPS", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.72]);
  els.push([arrow(g, 410, 200, 490, 200, C.orange), 0.55]);
  els.push([TX(g, 450, 188, "distill", {"text-anchor": "middle", fill: C.orange, "font-size": 11}), 0.6]);
  els.push([chip(g, 250, 340, 400, "160x lower latency - no quality cut (Table 1, Table 3)", C.teal), 0.82]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 2: block-wise causal attention", "bidirectional inside a chunk, strictly backward across chunks", function (g) {
  const els = [];
  const names = ["chunk 1", "chunk 2", "chunk 3"];
  for (let c = 0; c < 3; c++) {
    const x = 120 + c * 250;
    els.push([box(g, x, 130, 200, 110, "#1d242e", c === 2 ? C.teal : C.line), 0.05 + c * 0.1]);
    els.push([TX(g, x + 100, 152, names[c], {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.08 + c * 0.1]);
    for (let i = 0; i < 5; i++) {
      els.push([box(g, x + 12 + i * 37, 165, 30, 24, "#2a2f3a", c === 2 ? C.teal : C.line), 0.1 + c * 0.1 + i * 0.02]);
    }
    for (let i = 0; i < 4; i++) {
      els.push([arrow(g, x + 42 + i * 37, 205, x + 79 + i * 37, 205, C.blue), 0.35 + c * 0.08]);
      els.push([arrow(g, x + 79 + i * 37, 215, x + 42 + i * 37, 215, C.blue), 0.35 + c * 0.08]);
    }
  }
  for (let i = 0; i < 3; i++) {
    els.push([arrow(g, 324, 150 + i * 12, 366, 150 + i * 12, C.teal), 0.62 + i * 0.02]);
    els.push([arrow(g, 574, 150 + i * 12, 616, 150 + i * 12, C.teal), 0.66 + i * 0.02]);
  }
  els.push([TX(g, 450, 108, "past chunks feed the future - never the reverse", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.74]);
  els.push([chip(g, 160, 290, 260, "chunk = 5 latent frames = 16 raw frames", C.blue), 0.8]);
  els.push([chip(g, 445, 290, 330, "same latency as fully causal, better local motion", C.blue), 0.84]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 3: two-stage training - warm start, then asymmetric DMD", "the teacher never becomes causal; only the student does", function (g) {
  const els = [];
  els.push([box(g, 50, 95, 800, 120, "#16202b", C.blue), 0.05]);
  els.push([TX(g, 70, 120, "1. ODE initialization", {fill: C.blue, "font-size": 13}), 0.1]);
  els.push([TX(g, 70, 145, "teacher solves ODE on 1000 noise inputs", {fill: C.ink, "font-size": 12}), 0.16]);
  els.push([arrow(g, 290, 140, 330, 140, C.blue), 0.2]);
  els.push([TX(g, 340, 145, "regress student onto clean endpoints", {fill: C.ink, "font-size": 12}), 0.26]);
  els.push([arrow(g, 560, 140, 600, 140, C.blue), 0.3]);
  els.push([chip(g, 610, 127, 220, "3000 iters - lr 5e-6 (MSE)", C.blue), 0.36]);
  els.push([box(g, 50, 245, 800, 160, "#241d18", C.orange), 0.45]);
  els.push([TX(g, 70, 270, "2. Asymmetric distillation with DMD", {fill: C.orange, "font-size": 13}), 0.5]);
  els.push([box(g, 70, 290, 150, 90, "#1d242e", C.line), 0.55]);
  els.push([TX(g, 145, 315, "noisy chunk", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.6]);
  els.push([arrow(g, 220, 335, 260, 335, C.orange), 0.62]);
  els.push([box(g, 260, 290, 150, 90, "#1d242e", C.teal), 0.64]);
  els.push([TX(g, 335, 320, "causal student", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.68]);
  els.push([TX(g, 335, 340, "4 steps", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.7]);
  els.push([arrow(g, 410, 335, 450, 335, C.orange), 0.72]);
  els.push([box(g, 450, 290, 250, 90, "#1d242e", C.red), 0.74]);
  els.push([TX(g, 575, 315, "score difference", {"text-anchor": "middle", fill: C.red, "font-size": 12}), 0.78]);
  els.push([TX(g, 575, 338, "frozen bidirectional teacher", {"text-anchor": "middle", fill: C.ink, "font-size": 11}), 0.8]);
  els.push([TX(g, 575, 356, "minus learned fake score", {"text-anchor": "middle", fill: C.ink, "font-size": 11}), 0.82]);
  els.push([arrow(g, 700, 320, 760, 320, C.teal), 0.84]);
  els.push([TX(g, 790, 335, "update", {"text-anchor": "middle", fill: C.teal, "font-size": 11}), 0.86]);
  els.push([chip(g, 250, 430, 400, "6000 iters - 2 days on 64 H100 GPUs", C.orange), 0.9]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 4: streaming inference with a KV cache", "constant cost per chunk, however long the video", function (g) {
  const els = [];
  els.push([box(g, 60, 120, 170, 70, "#1d242e", C.line), 0.05]);
  els.push([TX(g, 145, 150, "pure noise", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.1]);
  els.push([TX(g, 145, 170, "for next chunk", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.12]);
  els.push([arrow(g, 230, 155, 290, 155, C.orange), 0.18]);
  els.push([box(g, 290, 110, 220, 90, "#1d242e", C.teal), 0.22]);
  els.push([TX(g, 400, 140, "4 denoise steps", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.28]);
  els.push([TX(g, 400, 165, "t = 999, 748, 502, 247", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.32]);
  els.push([arrow(g, 510, 155, 570, 155, C.orange), 0.36]);
  els.push([box(g, 570, 120, 150, 70, "#1d242e", C.blue), 0.4]);
  els.push([TX(g, 645, 150, "VAE decode", {"text-anchor": "middle", fill: C.blue, "font-size": 12}), 0.44]);
  els.push([TX(g, 645, 170, "stream frames", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.46]);
  els.push([arrow(g, 400, 200, 400, 270, C.teal), 0.52]);
  els.push([box(g, 290, 270, 220, 80, "#1d242e", C.red), 0.56]);
  els.push([TX(g, 400, 300, "KV cache", {"text-anchor": "middle", fill: C.red, "font-size": 13}), 0.6]);
  els.push([TX(g, 400, 325, "keys + values of past chunks", {"text-anchor": "middle", fill: C.ink, "font-size": 11}), 0.62]);
  els.push([arrow(g, 350, 270, 350, 205, C.red), 0.66]);
  els.push([arrow(g, 640, 270, 515, 292, C.red), 0.7]);
  els.push([TX(g, 560, 265, "append new KV", {"text-anchor": "middle", fill: C.red, "font-size": 11}), 0.72]);
  els.push([arrow(g, 290, 310, 145, 195, C.line), 0.74]);
  els.push([chip(g, 240, 390, 420, "past never recomputed - long videos stay cheap (14 min demo)", C.teal), 0.8]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 5: headline - as good as the teacher, 160x faster", "user preference and leaderboard results", function (g) {
  const els = [];
  const rows = [["vs MovieGen", 60.9, C.blue], ["vs CogVideoX", 69.0, C.blue], ["vs its own teacher", 51.7, C.teal], ["vs Pyramid Flow", 87.4, C.teal]];
  for (let i = 0; i < rows.length; i++) {
    const y = 110 + i * 46;
    els.push([TX(g, 242, y + 17, rows[i][0], {"text-anchor": "end", fill: C.ink, "font-size": 12}), 0.05 + i * 0.08]);
    els.push([box(g, 250, y, rows[i][1] * 4.2, 24, rows[i][2], rows[i][2]), 0.1 + i * 0.08]);
    els.push([TX(g, 258 + rows[i][1] * 4.2, y + 17, rows[i][1].toFixed(1) + "%", {fill: C.ink, "font-size": 12}), 0.2 + i * 0.08]);
  }
  els.push([box(g, 700, 120, 150, 170, "#16202b", C.teal), 0.5]);
  els.push([TX(g, 775, 165, "84.27", {"text-anchor": "middle", fill: C.teal, "font-size": 24}), 0.55]);
  els.push([TX(g, 775, 195, "VBench-Long", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.6]);
  els.push([TX(g, 775, 215, "total score", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.62]);
  els.push([TX(g, 775, 245, "1st place", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.65]);
  els.push([TX(g, 775, 265, "of all officially", {"text-anchor": "middle", fill: C.sub, "font-size": 10}), 0.68]);
  els.push([TX(g, 775, 278, "evaluated models", {"text-anchor": "middle", fill: C.sub, "font-size": 10}), 0.7]);
  els.push([chip(g, 210, 330, 480, "1.3 s first frame vs 219 s teacher - streaming at 9.4 FPS on one H100", C.orange), 0.8]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "CausVid: Slow Teacher, Fast Streaming Student", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Asymmetric distillation of a video diffusion model - CVPR 2025", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

    /* state */
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.title = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();