/* Convolution — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-convolution.js.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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

/* ============ shared cell helpers ============ */
function cellBox(g, x, y, w, h, val, vcol, fs) {
  S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#151c25", stroke: C.line, "stroke-width": 1.5 }, g);
  TX(g, x + w / 2, y + h / 2 + (fs || 20) * 0.35, val, { "font-size": fs || 20, "font-weight": 700, fill: vcol || C.ink, "text-anchor": "middle" });
}
function signCol(v) { return v > 0 ? C.teal : v < 0 ? C.red : C.sub; }

/* ============ scene 1 — slide, multiply, sum ============ */
step("A 3-wide filter [1, 0, −1] slides over x = [1, 4, 2, 6, 3]; at every stop it multiplies and sums.",
  "toy numbers from the page — out[j] = x[j]·1 + x[j+1]·0 + x[j+2]·(−1), i.e. left minus right",
  function (g) {
    var X = [1, 4, 2, 6, 3], W = [1, 0, -1], OUT = [-1, -2, -1], i;
    var cx = function (i) { return 260 + i * 88 + 44; };
    TX(g, 240, 202, "filter w", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
    TX(g, 240, 294, "input x", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
    for (i = 0; i < 5; i++) cellBox(g, 260 + i * 88, 262, 88, 52, String(X[i]), C.ink);
    var gk = S("g", {}, g);
    var wcol = [C.teal, C.sub, C.red];
    for (i = 0; i < 3; i++) {
      S("rect", { x: 260 + i * 88, y: 170, width: 88, height: 52, rx: 8, fill: "#151c25", stroke: C.line, "stroke-width": 1.5 }, gk);
      TX(gk, 260 + i * 88 + 44, 202, String(W[i]), { "font-size": 20, "font-weight": 700, fill: wcol[i], "text-anchor": "middle" });
      S("path", { d: "M" + cx(i) + " 222 L" + cx(i) + " 262", stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, gk);
    }
    var band = S("rect", { x: 254, y: 162, width: 276, height: 160, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
    var read = TX(g, 480, 372, "", { "font-size": 20, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var ctr = makeCounters(g, [
      { x: 180, c: C.blue, label: "window position j" },
      { x: 480, c: C.teal, label: "dot product out[j]" },
      { x: 780, c: C.purple, label: "outputs (5 − 3 + 1)" }
    ]);
    ctr.set(["0", "-1", "3"]);
    return {
      update: function (t) {
        var p = ease(t) * 2, j = Math.round(p);
        gk.setAttribute("transform", "translate(" + (p * 88).toFixed(1) + ",0)");
        band.setAttribute("x", (254 + p * 88).toFixed(1));
        read.textContent = X[j] + "·1 + " + X[j + 1] + "·0 + " + X[j + 2] + "·(−1) = " + OUT[j];
        ctr.set([String(j), String(OUT[j]), "3"]);
      }
    };
  });

/* ============ scene 2 — the feature map ============ */
step("Slide to every stop and you get a feature map: here three numbers, [−1, −2, −1].",
  "length = n − k + 1 = 5 − 3 + 1 = 3 — one number per position, the map lights up where the pattern matches",
  function (g) {
    var X = [1, 4, 2, 6, 3], OUT = [-1, -2, -1], i;
    for (i = 0; i < 5; i++) cellBox(g, 260 + i * 88, 150, 88, 52, String(X[i]), C.ink);
    TX(g, 240, 182, "input x", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
    var band = S("rect", { x: 254, y: 144, width: 276, height: 64, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
    TX(g, 480, 262, "out[j] = x[j] − x[j+2]   (the middle weight is 0)", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
    var cells = [];
    for (i = 0; i < 3; i++) {
      cells.push(S("g", { opacity: 0 }, g));
      cellBox(cells[i], 260 + i * 88, 320, 88, 52, String(OUT[i]), signCol(OUT[i]));
    }
    TX(g, 240, 352, "feature map", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
    makeCounters(g, [
      { x: 180, c: C.blue, label: "inputs" },
      { x: 480, c: C.orange, label: "outputs" },
      { x: 780, c: C.red, label: "out[1] — steepest rise" }
    ]).set(["5", "3", "-2"]);
    return {
      update: function (t) {
        var p = ease(t) * 2, j;
        band.setAttribute("x", (254 + p * 88).toFixed(1));
        for (j = 0; j < 3; j++) cells[j].setAttribute("opacity", clamp((p - j) * 2 + 1, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 3 — stride & padding ============ */
step("Stride jumps over positions (fewer outputs); padding adds zeros to keep the size.",
  "same filter, three settings: 5 inputs → 3 / 2 / 5 outputs",
  function (g) {
    var X = [1, 4, 2, 6, 3];
    var P = [
      { px: 60, col: C.blue, ttl: "stride 1", sub: "3 outputs — every stop", outs: [-1, -2, -1] },
      { px: 345, col: C.teal, ttl: "stride 2", sub: "2 outputs — jumps a stop", outs: [-1, -1] },
      { px: 630, col: C.orange, ttl: "pad 1", sub: "5 outputs — zeros keep size", outs: [-4, -1, -2, -1, 6] }
    ];
    var groups = [], k, i;
    for (k = 0; k < 3; k++) {
      var p = P[k], gp = S("g", { opacity: 0 }, g);
      groups.push(gp);
      TX(gp, p.px + 135, 118, p.ttl, { "font-size": 18, "font-weight": 800, fill: p.col, "text-anchor": "middle" });
      for (i = 0; i < 5; i++) cellBox(gp, p.px + i * 54, 150, 50, 34, String(X[i]), C.ink, 15);
      S("path", { d: "M" + (p.px + 135) + " 196 L" + (p.px + 135) + " 232", stroke: C.dim, "stroke-width": 1.5 }, gp);
      S("polygon", { points: (p.px + 130) + ",230 " + (p.px + 140) + ",230 " + (p.px + 135) + ",240", fill: C.dim }, gp);
      for (i = 0; i < p.outs.length; i++) cellBox(gp, p.px + i * 54, 252, 50, 34, String(p.outs[i]), signCol(p.outs[i]), 15);
      TX(gp, p.px + 135, 322, p.sub, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    }
    makeCounters(g, [
      { x: 195, c: C.blue, label: "stride (left)" },
      { x: 480, c: C.teal, label: "stride (middle)" },
      { x: 765, c: C.orange, label: "pad each side (right)" }
    ]).set(["1", "2", "1"]);
    return {
      update: function (t) {
        var j;
        for (j = 0; j < 3; j++) groups[j].setAttribute("opacity", clamp((t * 3 - j) * 2.5, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 4 — depth buys receptive field ============ */
step("Depth buys view: each 3-wide layer stacks its window, so one late output sees more.",
  "layer 1 sees 3 cells · layer 2 sees 5 · two layers collapse the signal into one number",
  function (g) {
    var X = [1, 4, 2, 6, 3], i;
    for (i = 0; i < 5; i++) cellBox(g, 260 + i * 88, 150, 88, 52, String(X[i]), C.ink);
    TX(g, 240, 182, "input x", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
    var b1 = S("g", { opacity: 0 }, g);
    S("path", { d: "M262 236 L262 248 L522 248 L522 236", fill: "none", stroke: C.blue, "stroke-width": 2.5 }, b1);
    TX(b1, 392, 274, "one layer-1 output sees 3 cells", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
    var b2 = S("g", { opacity: 0 }, g);
    S("path", { d: "M262 292 L262 304 L698 304 L698 292", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, b2);
    TX(b2, 480, 330, "a second 3-wide layer: now one output sees all 5", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
    var og = S("g", { opacity: 0 }, g);
    cellBox(og, 436, 352, 88, 44, "Σ", C.purple, 22);
    TX(og, 540, 380, "← everything below it", { "font-size": 14, fill: C.sub });
    makeCounters(g, [
      { x: 180, c: C.blue, label: "view after 1 layer" },
      { x: 480, c: C.teal, label: "view after 2 layers" },
      { x: 780, c: C.purple, label: "numbers it became" }
    ]).set(["3", "5", "1"]);
    return {
      update: function (t) {
        b1.setAttribute("opacity", clamp(t * 3, 0, 1).toFixed(2));
        b2.setAttribute("opacity", clamp(t * 3 - 1, 0, 1).toFixed(2));
        og.setAttribute("opacity", clamp(t * 3 - 2, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 5 — shared weights: 15 vs 3 ============ */
step("The trick: the same 3 weights are reused at every stop — a dense layer would wire all 15 pairs.",
  "15 wired pairs vs 3 shared weights — sharing also finds the pattern anywhere",
  function (g) {
    var X = [1, 4, 2, 6, 3], W = [1, 0, -1], OUT = [-1, -2, -1], i, k;
    TX(g, 240, 128, "dense: every pair wired", { "font-size": 17, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
    for (i = 0; i < 5; i++) {
      S("circle", { cx: 120 + i * 60, cy: 180, r: 16, fill: "#151c25", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 120 + i * 60, 186, String(X[i]), { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    }
    for (i = 0; i < 3; i++) S("circle", { cx: 160 + i * 80, cy: 300, r: 16, fill: "#151c25", stroke: C.line, "stroke-width": 1.5 }, g);
    var lines = [];
    for (i = 0; i < 5; i++) for (k = 0; k < 3; k++) {
      lines.push(S("path", { d: "M" + (120 + i * 60) + " 196 L" + (160 + k * 80) + " 284", stroke: C.grey, "stroke-width": 1, opacity: 0 }, g));
    }
    TX(g, 240, 352, "5 × 3 = 15 weights", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
    TX(g, 720, 128, "conv: 3 weights, reused", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    var gr = S("g", { opacity: 0 }, g);
    var wcol = [C.teal, C.sub, C.red];
    for (i = 0; i < 3; i++) {
      cellBox(gr, 636 + i * 56, 160, 56, 40, String(W[i]), wcol[i], 16);
      S("path", { d: "M" + (664 + i * 56) + " 200 L" + (664 + i * 56) + " 276", stroke: C.orange, "stroke-width": 2 }, gr);
      S("polygon", { points: (659 + i * 56) + ",274 " + (669 + i * 56) + ",274 " + (664 + i * 56) + ",284", fill: C.orange }, gr);
      cellBox(gr, 636 + i * 56, 288, 56, 40, String(OUT[i]), signCol(OUT[i]), 16);
    }
    TX(gr, 720, 352, "same 3 weights, three stops → three numbers", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.red, label: "dense weights" },
      { x: 480, c: C.teal, label: "conv weights" },
      { x: 780, c: C.orange, label: "fewer, and shared" }
    ]).set(["15", "3", "5×"]);
    return {
      update: function (t) {
        var j;
        for (j = 0; j < lines.length; j++) lines[j].setAttribute("opacity", (clamp((t * 2 - j * 0.05) * 3, 0, 1) * 0.55).toFixed(2));
        gr.setAttribute("opacity", clamp((t * 2 - 1) * 2, 0, 1).toFixed(2));
      }
    };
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
    TX(svg, 40, 54, "Convolution: one tiny filter, slid everywhere", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Multiply and sum at every stop: a local pattern becomes one number — stacking filters stacks the view.", { "font-size": 17, fill: C.sub });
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