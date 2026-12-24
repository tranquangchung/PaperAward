/* Vector quantization — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-vector quantization.js.js"></script>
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

/* helpers local to this concept */
function chip(g, x, y, w, h, txt, col, fs, dash) {
  var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#151c25", stroke: col, "stroke-width": 2 }, g);
  if (dash) r.setAttribute("stroke-dasharray", dash);
  if (txt) TX(g, x + w / 2, y + h / 2 + fs * 0.36, txt, { "font-size": fs, "font-weight": 700, fill: col, "text-anchor": "middle" });
  return r;
}
function harrow(g, x1, x2, y, col) {
  S("line", { x1: x1, y1: y, x2: x2 - 8, y2: y, stroke: col, "stroke-width": 2 }, g);
  S("polygon", { points: (x2 - 10) + "," + (y - 6) + " " + (x2 - 10) + "," + (y + 6) + " " + x2 + "," + y, fill: col }, g);
}
function dot(g, x, y, r, col, txt) {
  S("circle", { cx: x, cy: y, r: r, fill: col }, g);
  if (txt) TX(g, x, y + r * 0.4, txt, { "font-size": 11, "font-weight": 800, fill: C.bg, "text-anchor": "middle" });
}

/* ============ scene 1 — nearest code wins ============ */
step("Quantization snaps the encoder vector to its nearest codebook entry — here z lands on code A.",
  "K = 4 codes carry one frame in log2 4 = 2 bits",
  function (g) {
    TX(g, 480, 118, "the codebook: four entries, one winner", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    var codes = [["A", 420, 295, C.teal], ["B", 280, 185, C.blue], ["C", 378, 218, C.purple], ["D", 210, 196, C.orange]];
    var zx = 406, zy = 284, i;
    var gl = [];
    for (i = 0; i < 4; i++) {
      var ga = S("g", { opacity: 0 }, g); gl.push(ga);
      S("line", { x1: zx, y1: zy, x2: codes[i][1], y2: codes[i][2], stroke: i === 0 ? C.teal : C.dim, "stroke-width": i === 0 ? 3 : 1.5 }, ga);
    }
    var labs = [[430, 270, "0.141", C.teal], [346, 214, "1.273", C.dim], [410, 246, "0.632", C.dim], [280, 252, "1.612", C.dim]];
    for (i = 0; i < 4; i++) {
      var gt = S("g", { opacity: 0 }, g); gl.push(gt);
      TX(gt, labs[i][0], labs[i][1], labs[i][2], { "font-size": 13, "font-weight": 700, fill: labs[i][3], "text-anchor": "middle" });
    }
    var gZ = S("g", { opacity: 0 }, g);
    S("circle", { cx: zx, cy: zy, r: 9, fill: "#151c25", stroke: C.ink, "stroke-width": 2 }, gZ);
    TX(gZ, zx, zy + 4, "z", { "font-size": 11, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    TX(gZ, 382, 288, "z = (0.9, 0.1)", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "end" });
    for (i = 0; i < 4; i++) dot(g, codes[i][1], codes[i][2], 9, codes[i][3], codes[i][0]);
    var gR = S("g", { opacity: 0 }, g);
    TX(gR, 700, 180, "nearest code wins:", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(gR, 700, 212, "A(1, 0) — distance 0.141", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    TX(gR, 700, 242, "z = (0.9, 0.1) snaps to A", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(gR, 700, 272, "the code replaces the vector", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    TX(gR, 700, 306, "K = 4 codes → log2 4 = 2 bits per frame", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 480, 368, "quantization = snap the encoder vector to its nearest codebook entry", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.teal, label: "codes (K)" },
      { x: 480, c: C.teal, label: "nearest distance" },
      { x: 780, c: C.orange, label: "nearest code" }
    ]).set(["4", "0.141", "A"]);
    return {
      update: function (t) {
        var j;
        for (j = 0; j < 8; j++) gl[j].setAttribute("opacity", clamp(t * 3 - j * 0.3, 0, 1).toFixed(2));
        gZ.setAttribute("opacity", clamp(t * 3, 0, 1).toFixed(2));
        gR.setAttribute("opacity", clamp(t * 2.5 - 1.4, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 2 — the snap ============ */
step("On a number line the rule is one picture: 2.6 sits closer to 3, so the frame becomes the code 3.",
  "the snap loses 0.4 — quantization error is the price of discreteness",
  function (g) {
    TX(g, 480, 118, "the snap: a continuous vector becomes one discrete code", { "font-size": 18, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
    S("line", { x1: 160, y1: 240, x2: 800, y2: 240, stroke: C.line, "stroke-width": 2 }, g);
    var ticks = ["0", "1", "2", "3"], tx = [200, 380, 560, 740], i;
    for (i = 0; i < 4; i++) {
      S("line", { x1: tx[i], y1: 232, x2: tx[i], y2: 248, stroke: C.ink, "stroke-width": 2 }, g);
      TX(g, tx[i], 274, ticks[i], { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    }
    var gS = S("g", { opacity: 0 }, g);
    harrow(gS, 658, 566, 240, C.dim);
    TX(gS, 612, 222, "0.6", { "font-size": 14, "font-weight": 700, fill: C.dim, "text-anchor": "middle" });
    var gT = S("g", { opacity: 0 }, g);
    harrow(gT, 678, 736, 240, C.teal);
    TX(gT, 706, 222, "0.4", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    S("circle", { cx: 740, cy: 240, r: 14, fill: "none", stroke: C.teal, "stroke-width": 2 }, gT);
    var gX = S("g", { opacity: 0 }, g);
    S("circle", { cx: 668, cy: 240, r: 8, fill: C.red }, gX);
    TX(gX, 668, 208, "x = 2.6", { "font-size": 15, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
    TX(g, 480, 320, "the snap: 2.6 → 3 with error 0.4 — every frame now lands on a code", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    TX(g, 480, 352, "in 2-D the same rule picks the nearest entry of the codebook", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.red, label: "encoder output" },
      { x: 480, c: C.teal, label: "snapped to code" },
      { x: 780, c: C.orange, label: "quantization error" }
    ]).set(["2.6", "3", "0.4"]);
    return {
      update: function (t) {
        gX.setAttribute("opacity", clamp(t * 3, 0, 1).toFixed(2));
        gS.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1).toFixed(2));
        gT.setAttribute("opacity", clamp(t * 3 - 1.2, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 3 — straight-through ============ */
step("The snap is discrete, so its derivative does not exist — straight-through passes the gradient anyway.",
  "forward uses the code; backward pretends the snap never happened",
  function (g) {
    TX(g, 480, 118, "the snap has no gradient — so we fake one", { "font-size": 18, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
    TX(g, 480, 164, "forward: e = argmin over k of ‖z − e_k‖ (error 0.141)   ·   backward: dL/dz = dL/de (factor 1.0)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    chip(g, 140, 200, 120, 46, "z = (0.9, 0.1)", C.ink, 14);
    chip(g, 360, 200, 160, 46, "quantize (argmin)", C.purple, 14);
    chip(g, 620, 200, 120, 46, "e = (1, 0)", C.teal, 16);
    harrow(g, 264, 356, 223, C.ink);
    harrow(g, 524, 616, 223, C.ink);
    var gB = S("g", { opacity: 0 }, g);
    S("line", { x1: 680, y1: 246, x2: 680, y2: 300, stroke: C.orange, "stroke-width": 2.5 }, gB);
    S("line", { x1: 680, y1: 300, x2: 204, y2: 300, stroke: C.orange, "stroke-width": 2.5 }, gB);
    S("line", { x1: 200, y1: 300, x2: 200, y2: 254, stroke: C.orange, "stroke-width": 2.5 }, gB);
    S("polygon", { points: "194,258 206,258 200,246", fill: C.orange }, gB);
    TX(gB, 440, 326, "straight-through: the gradient flows back as if the snap never happened", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(g, 480, 368, "the code is used in the forward pass; the identity in the backward pass — one trick keeps VQ trainable", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.ink, label: "z, continuous" },
      { x: 480, c: C.teal, label: "e, the code" },
      { x: 780, c: C.orange, label: "gradient factor" }
    ]).set(["(0.9, 0.1)", "(1, 0)", "1.0"]);
    return {
      update: function (t) {
        gB.setAttribute("opacity", clamp(t * 2.5 - 0.8, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 4 — audio becomes tokens ============ */
step("With codes as tokens, a speech model is just a sequence model: 8 frames of audio become 4 discrete tokens.",
  "8 frames at 100 fps span 80 ms — the LM sees them exactly like 4 words",
  function (g) {
    TX(g, 480, 118, "audio becomes tokens: frames in, codes out", { "font-size": 18, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
    TX(g, 400, 146, "8 frames · 80 ms at 100 fps", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var gf = S("g", { opacity: 0 }, g), i;
    for (i = 0; i < 8; i++) chip(gf, 180 + i * 46, 160, 40, 30, null, C.blue, 12);
    S("line", { x1: 400, y1: 196, x2: 400, y2: 214, stroke: C.ink, "stroke-width": 2 }, gf);
    S("polygon", { points: "394,212 406,212 400,222", fill: C.ink }, gf);
    var gB = S("g", { opacity: 0 }, g);
    chip(gB, 300, 226, 200, 44, "encoder + VQ", C.purple, 16);
    S("line", { x1: 400, y1: 274, x2: 400, y2: 290, stroke: C.teal, "stroke-width": 2 }, gB);
    S("polygon", { points: "394,288 406,288 400,298", fill: C.teal }, gB);
    var gC = S("g", { opacity: 0 }, g);
    var cs = ["2", "0", "3", "1"];
    for (i = 0; i < 4; i++) chip(gC, 311 + i * 46, 304, 40, 34, cs[i], C.teal, 15);
    TX(g, 480, 368, "8 frames (80 ms) become 4 tokens — a speech LM models audio exactly like words", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.blue, label: "frames in (80 ms)" },
      { x: 480, c: C.teal, label: "code tokens out" },
      { x: 780, c: C.orange, label: "compression" }
    ]).set(["8", "4", "2×"]);
    return {
      update: function (t) {
        gf.setAttribute("opacity", clamp(t * 3, 0, 1).toFixed(2));
        gB.setAttribute("opacity", clamp(t * 3 - 0.8, 0, 1).toFixed(2));
        gC.setAttribute("opacity", clamp(t * 3 - 1.6, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 5 — dead codes ============ */
step("A codebook can waste itself: a dead code is unused vocabulary — usage entropy 1.030 vs a max of 1.386.",
  "keep the codebook busy and the tokens stay informative",
  function (g) {
    TX(g, 480, 118, "how much of the codebook is alive?", { "font-size": 18, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
    var us = [0.5, 0.3, 0.2, 0.0], bx = [330, 435, 540, 645], cols = [C.teal, C.blue, C.purple, C.grey], i;
    var bars = [];
    for (i = 0; i < 4; i++) {
      var rc = S("rect", { x: bx[i], y: 330, width: 70, height: 0, rx: 6, fill: cols[i] }, g);
      bars.push(rc);
    }
    var ul = [];
    for (i = 0; i < 4; i++) {
      var gt = S("g", { opacity: 0 }, g); ul.push(gt);
      TX(gt, bx[i] + 35, 330 - us[i] * 200 - 8, "ABCD"[i] + " " + us[i].toFixed(1), { "font-size": 13, "font-weight": 700, fill: i === 3 ? C.dim : C.sub, "text-anchor": "middle" });
    }
    var gT = S("g", { opacity: 0 }, g);
    TX(gT, 150, 200, "H = 1.030 nats", { "font-size": 17, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
    TX(gT, 150, 232, "max (uniform, 4 codes) = ln 4 = 1.386", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(gT, 150, 262, "74% as peaked as uniform", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(g, 480, 368, "usage [0.5, 0.3, 0.2, 0.0]: entropy 1.030 vs max 1.386 — a dead code is wasted vocabulary", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.orange, label: "usage entropy" },
      { x: 480, c: C.sub, label: "maximum entropy" },
      { x: 780, c: C.blue, label: "of uniform" }
    ]).set(["1.030", "1.386", "74%"]);
    return {
      update: function (t) {
        var j, pr;
        for (j = 0; j < 4; j++) {
          pr = clamp(t * 2 - j * 0.3, 0, 1);
          bars[j].setAttribute("height", (us[j] * 200 * pr).toFixed(1));
          bars[j].setAttribute("y", (330 - us[j] * 200 * pr).toFixed(1));
          ul[j].setAttribute("opacity", clamp(t * 2 - j * 0.3 - 0.2, 0, 1).toFixed(2));
        }
        gT.setAttribute("opacity", clamp(t * 2 - 1.0, 0, 1).toFixed(2));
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
    TX(svg, 40, 54, "Vector quantization: discrete codes", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Snap vectors to the nearest codebook entry: the code is the token, gradients pass straight through.", { "font-size": 17, fill: C.sub });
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