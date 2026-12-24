/* Residual connection — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-residual connection.js.js"></script>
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
function node(g, x, y, r) {
  S("circle", { cx: x, cy: y, r: r, fill: "#151c25", stroke: C.ink, "stroke-width": 2 }, g);
  TX(g, x, y + r * 0.42, "+", { "font-size": r + 2, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
}

/* ============ scene 1 — the plain net fades ============ */
step("A plain 10-block net keeps only half the signal per block — after ten, one thousandth is left.",
  "gradients die the same way: each block multiplies the backward signal by 0.5",
  function (g) {
    TX(g, 480, 118, "a plain deep net fades: each block keeps half the signal", { "font-size": 18, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
    var bars = [], i, k, h;
    S("line", { x1: 110, y1: 210, x2: 790, y2: 210, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "5 5" }, g);
    TX(g, 790, 200, "signal entering the net", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
    for (k = 0; k <= 10; k++) {
      h = Math.pow(0.5, k) * 120;
      var rc = S("rect", { x: 120 + k * 62, y: 330, width: 38, height: 0, rx: 3, fill: C.red, opacity: Math.max(0.15, Math.pow(0.5, k) * 1.2) }, g);
      bars.push(rc);
    }
    var labs = [[139, 198, "1.0"], [201, 262, "0.5"], [263, 292, "0.25"], [759, 318, "0.001"]];
    var gl = [];
    for (i = 0; i < labs.length; i++) {
      var gt = S("g", { opacity: 0 }, g); gl.push(gt);
      TX(gt, labs[i][0], labs[i][1], labs[i][2], { "font-size": 14, "font-weight": 700, fill: i === 3 ? C.red : C.sub, "text-anchor": "middle" });
    }
    var ax = [[139, "block 0"], [449, "5"], [759, "10"]];
    for (i = 0; i < 3; i++) TX(g, ax[i][0], 356, ax[i][1], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    TX(g, 480, 384, "after 10 blocks: 0.5^10 = 0.001 of the signal survives — gradients die the same way", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.red, label: "blocks deep" },
      { x: 480, c: C.orange, label: "kept per block" },
      { x: 780, c: C.red, label: "signal left" }
    ]).set(["10", "0.5×", "0.001"]);
    return {
      update: function (t) {
        var j, pr;
        for (j = 0; j <= 10; j++) {
          pr = clamp(t * 2.5 - j * 0.06, 0, 1);
          bars[j].setAttribute("height", (Math.pow(0.5, j) * 120 * pr).toFixed(1));
          bars[j].setAttribute("y", (330 - Math.pow(0.5, j) * 120 * pr).toFixed(1));
        }
        for (j = 0; j < 4; j++) gl[j].setAttribute("opacity", clamp(t * 2.5 - 0.8 - j * 0.2, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 2 — the fix: y = F(x) + x ============ */
step("The fix is one addition: y = F(x) + x. The identity path carries x through untouched, whatever F does.",
  "if the block learns F ≈ 0 it is a no-op — deep stacks start safe and learn corrections",
  function (g) {
    TX(g, 480, 118, "one addition changes everything: y = F(x) + x", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    chip(g, 100, 220, 100, 46, "x = 4.0", C.teal, 17);
    var gA = S("g", { opacity: 0 }, g);
    S("line", { x1: 200, y1: 243, x2: 250, y2: 243, stroke: C.ink, "stroke-width": 2 }, gA);
    S("line", { x1: 250, y1: 243, x2: 250, y2: 175, stroke: C.ink, "stroke-width": 2 }, gA);
    S("line", { x1: 250, y1: 175, x2: 326, y2: 175, stroke: C.ink, "stroke-width": 2 }, gA);
    chip(gA, 330, 150, 160, 50, "F(x) = 0.5", C.purple, 18);
    S("line", { x1: 490, y1: 175, x2: 575, y2: 175, stroke: C.ink, "stroke-width": 2 }, gA);
    S("line", { x1: 575, y1: 175, x2: 575, y2: 243, stroke: C.ink, "stroke-width": 2 }, gA);
    TX(gA, 410, 136, "the correction the block learns", { "font-size": 13, fill: C.purple, "text-anchor": "middle" });
    var gB = S("g", { opacity: 0 }, g);
    harrow(gB, 250, 572, 243, C.orange);
    TX(gB, 413, 272, "identity path — factor 1, untouched", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
    var gC = S("g", { opacity: 0 }, g);
    node(gC, 595, 243, 20);
    harrow(gC, 615, 676, 243, C.ink);
    chip(gC, 680, 220, 110, 46, "y = 4.5", C.teal, 18);
    TX(g, 480, 368, "y = F(x) + x: with x = 4.0 and F(x) = 0.5 the output is 4.5 — and if F ≈ 0 the block is a no-op", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.teal, label: "x in" },
      { x: 480, c: C.purple, label: "F(x) learned" },
      { x: 780, c: C.teal, label: "y out" }
    ]).set(["4.0", "0.5", "4.5"]);
    return {
      update: function (t) {
        gA.setAttribute("opacity", clamp(t * 3 - 0.4, 0, 1).toFixed(2));
        gB.setAttribute("opacity", clamp(t * 3 - 1.0, 0, 1).toFixed(2));
        gC.setAttribute("opacity", clamp(t * 3 - 1.6, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 3 — gradients get a highway home ============ */
step("Backprop through the skips multiplies by (1 + F′) ≈ 1 per block instead of 0.5 — 1024× more gradient.",
  "the skip is a gradient highway: identity backward multiplies by 1, not 0.5",
  function (g) {
    TX(g, 480, 118, "gradients get a highway home", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    var bx = [80, 240, 400], i;
    var gs = [];
    for (i = 0; i < 3; i++) {
      var gb = S("g", { opacity: 0 }, g); gs.push(gb);
      S("path", { d: "M" + (bx[i] + 20) + " 198 C " + (bx[i] + 20) + " 160, " + (bx[i] + 90) + " 160, " + (bx[i] + 90) + " 198", fill: "none", stroke: C.orange, "stroke-width": 2 }, gb);
      chip(gb, bx[i], 200, 110, 44, "block " + (i + 1), C.blue, 14);
      S("line", { x1: bx[i] + 55, y1: 246, x2: bx[i] + 55, y2: 282, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "4 4" }, gb);
    }
    var gA = S("g", { opacity: 0 }, g);
    S("line", { x1: 470, y1: 290, x2: 80, y2: 290, stroke: C.teal, "stroke-width": 3 }, gA);
    S("polygon", { points: "88,284 88,296 78,290", fill: C.teal }, gA);
    TX(gA, 270, 318, "gradient walks home through the skips — factor ≈ 1 per block", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
    var gT = S("g", { opacity: 0 }, g);
    TX(gT, 620, 150, "plain deep net:", { "font-size": 16, "font-weight": 800, fill: C.red });
    TX(gT, 620, 182, "0.5^10 = 0.001", { "font-size": 20, "font-weight": 800, fill: C.red });
    TX(gT, 620, 224, "residual stack:", { "font-size": 16, "font-weight": 800, fill: C.teal });
    TX(gT, 620, 256, "(1 + F')^10 ≈ 1.0", { "font-size": 20, "font-weight": 800, fill: C.teal });
    TX(gT, 620, 296, "1024× more gradient reaches block 1", { "font-size": 13, fill: C.sub });
    TX(g, 480, 368, "each skip adds a copy of the gradient: the identity path never attenuates what it carries", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.red, label: "plain, 10 blocks" },
      { x: 480, c: C.teal, label: "residual, 10 blocks" },
      { x: 780, c: C.orange, label: "gradient ratio" }
    ]).set(["0.001", "1.0", "1024×"]);
    return {
      update: function (t) {
        var j;
        for (j = 0; j < 3; j++) gs[j].setAttribute("opacity", clamp(t * 3 - j * 0.4, 0, 1).toFixed(2));
        gA.setAttribute("opacity", clamp(t * 3 - 1.2, 0, 1).toFixed(2));
        gT.setAttribute("opacity", clamp(t * 2.5 - 1.4, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 4 — one shape everywhere ============ */
step("The same y = F(x) + x shape powers ResNet blocks and every transformer block — two skips each.",
  "attention and feed-forward are just two corrections added to what came before",
  function (g) {
    TX(g, 480, 112, "one block shape powers ResNets and transformers", { "font-size": 18, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
    var gS = S("g", { opacity: 0 }, g);
    chip(gS, 60, 210, 70, 46, "x", C.ink, 18);
    harrow(gS, 134, 186, 233, C.ink);
    chip(gS, 190, 210, 140, 46, "attention", C.blue, 16);
    harrow(gS, 334, 360, 233, C.ink);
    node(gS, 380, 233, 16);
    harrow(gS, 400, 446, 233, C.ink);
    chip(gS, 450, 210, 150, 46, "feed-forward", C.purple, 16);
    harrow(gS, 604, 630, 233, C.ink);
    node(gS, 650, 233, 16);
    harrow(gS, 670, 696, 233, C.ink);
    chip(gS, 700, 210, 70, 46, "y", C.ink, 18);
    var gK = S("g", { opacity: 0 }, g);
    S("path", { d: "M95 210 L95 170 L380 170 L380 211", fill: "none", stroke: C.orange, "stroke-width": 2 }, gK);
    S("polygon", { points: "374,209 386,209 380,217", fill: C.orange }, gK);
    TX(gK, 237, 160, "+ x", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    S("path", { d: "M423 233 L423 140 L650 140 L650 211", fill: "none", stroke: C.orange, "stroke-width": 2 }, gK);
    S("polygon", { points: "644,209 656,209 650,217", fill: C.orange }, gK);
    TX(gK, 536, 130, "+ attention out", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(g, 480, 368, "ResNet (2015) and every transformer block use this shape — corrections added, never replacements", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.orange, label: "skips per block" },
      { x: 480, c: C.purple, label: "blocks in a deep stack" },
      { x: 780, c: C.teal, label: "skip paths total" }
    ]).set(["2", "12", "24"]);
    return {
      update: function (t) {
        gS.setAttribute("opacity", clamp(t * 2.5, 0, 1).toFixed(2));
        gK.setAttribute("opacity", clamp(t * 2.5 - 0.8, 0, 1).toFixed(2));
      }
    };
  });

/* ============ scene 5 — depth becomes free ============ */
step("With skips, a 50-block stack starts as identity and gradients flow from step 1 — depth becomes free capacity.",
  "plain 50-block nets could not even forward-propagate: 0.5^50 = 9e−16 of the signal",
  function (g) {
    TX(g, 480, 118, "depth becomes free capacity", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    S("line", { x1: 120, y1: 340, x2: 520, y2: 340, stroke: C.line, "stroke-width": 2 }, g);
    S("line", { x1: 120, y1: 340, x2: 120, y2: 140, stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 132, 156, "loss", { "font-size": 13, fill: C.dim });
    TX(g, 320, 362, "training steps", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    var p1 = S("polyline", { points: "120,180 220,170 320,168 420,167 520,167", fill: "none", stroke: C.red, "stroke-width": 3, opacity: 0 }, g);
    var p2 = S("polyline", { points: "120,180 220,220 320,270 420,300 520,315", fill: "none", stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);
    S("rect", { x: 620, y: 170, width: 13, height: 13, rx: 3, fill: C.red }, g);
    TX(g, 639, 181, "plain 50 blocks", { "font-size": 15, fill: C.sub });
    S("rect", { x: 620, y: 198, width: 13, height: 13, rx: 3, fill: C.teal }, g);
    TX(g, 639, 209, "with skips", { "font-size": 15, fill: C.sub });
    var gT = S("g", { opacity: 0 }, g);
    TX(gT, 700, 240, "at init every F ≈ 0,", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(gT, 700, 268, "so a 50-block stack starts", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(gT, 700, 296, "as a 50-block identity", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(gT, 700, 330, "— gradients flow from step 1", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(g, 480, 388, "the stack begins as a perfect signal path and each block only adds a small correction", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.purple, label: "blocks deep (toy)" },
      { x: 480, c: C.teal, label: "signal with skips" },
      { x: 780, c: C.red, label: "signal without" }
    ]).set(["50", "1.0", "9e−16"]);
    return {
      update: function (t) {
        p1.setAttribute("opacity", clamp(t * 3 - 0.3, 0, 1).toFixed(2));
        p2.setAttribute("opacity", clamp(t * 3 - 1.0, 0, 1).toFixed(2));
        gT.setAttribute("opacity", clamp(t * 2.5 - 1.2, 0, 1).toFixed(2));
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
    TX(svg, 40, 54, "Residual connections: the +1 shortcut", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Every block learns y = F(x) + x, so the identity path carries signal and gradients through any depth.", { "font-size": 17, fill: C.sub });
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