/* MobileViT: Mobile-friendly Vision Transformer (ICLR 2022) — animated explainer.
 *
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/mobilevit-iclr2022.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- scene 1: the problem ---------- */
  step("CNNs see 3x3; ViTs see everything, but at heavy cost",
    "ViTs also need big models, heavy augmentation, per-size fine-tuning",
    function (g) {
      var i, j;
      for (i = 0; i < 8; i++) for (j = 0; j < 8; j++) {
        S("rect", { x: 60 + j * 20, y: 150 + i * 20, width: 20, height: 20,
          fill: (i >= 2 && i <= 4 && j >= 2 && j <= 4) ? "rgba(45,212,167,0.30)" : "#182029",
          stroke: C.line, "stroke-width": 1 }, g);
      }
      S("rect", { x: 100, y: 190, width: 60, height: 60, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 60, 335, "CNN: each pixel sees", { "font-size": 14 });
      TX(g, 60, 355, "only its 3x3 window", { "font-size": 14 });
      var sq = [560, 620, 680, 740, 800];
      for (i = 0; i < 5; i++) {
        S("rect", { x: sq[i], y: 160, width: 44, height: 44, rx: 6, fill: "#182029", stroke: C.sub, "stroke-width": 1.4 }, g);
        TX(g, sq[i] + 22, 187, "p" + (i + 1), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      var arcs = [[0, 4], [1, 3], [0, 2], [1, 4], [2, 4], [0, 3]];
      for (i = 0; i < arcs.length; i++) {
        var a = sq[arcs[i][0]] + 22, b = sq[arcs[i][1]] + 22, mid = (a + b) / 2;
        var lift = 18 + 10 * Math.abs(arcs[i][1] - arcs[i][0]);
        S("path", { d: "M" + a + ",158 Q" + mid + "," + (158 - lift) + " " + b + ",158",
          fill: "none", stroke: C.red, "stroke-width": 1.4, opacity: 0.75 }, g);
      }
      TX(g, 560, 240, "ViT: every patch attends to", { "font-size": 14 });
      TX(g, 560, 260, "every other patch  (O(N²d))", { "font-size": 14 });
      TX(g, 560, 284, "no spatial order left", { "font-size": 13, fill: C.dim });
      TX(g, 560, 306, "DeIT: L = 12, d = 192", { "font-size": 13, fill: C.dim });
      TX(g, 480, 400, "Can a phone-sized net see the whole image, cheaply?",
        { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      var ct = makeCounters(g, [
        { x: 250, c: C.teal, label: "CNN window per layer" },
        { x: 710, c: C.red, label: "DeIT layers x dim" }
      ]);
      ct.set(["3×3", "12 × 192"]);
      return { update: function () {} };
    });

  /* ---------- scene 2: the block pipeline ---------- */
  step("One block: conv locally, transformer per position, conv again",
    "Unfold-transform-fold keeps the spatial layout a convolution has",
    function (g) {
      function box(x, y, w, t1, t2, col) {
        S("rect", { x: x, y: y, width: w, height: 46, rx: 8, fill: "#182029", stroke: col || C.sub, "stroke-width": 1.4 }, g);
        TX(g, x + w / 2, y + 20, t1, { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, x + w / 2, y + 38, t2, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      function arr(x1, y1, x2, y2) {
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: C.sub, "stroke-width": 1.8 }, g);
        var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy);
        var ux = dx / L, uy = dy / L;
        S("polygon", { points: (x2) + "," + (y2) + " " + (x2 - 10 * ux - 5 * uy) + "," + (y2 - 10 * uy + 5 * ux) + " " + (x2 - 10 * ux + 5 * uy) + "," + (y2 - 10 * uy - 5 * ux), fill: C.sub }, g);
      }
      box(60, 120, 110, "X", "H×W×C input");
      box(210, 120, 100, "conv n×n", "local 3×3");
      box(350, 120, 150, "conv 1×1", "project to d channels");
      box(540, 120, 170, "Unfold", "X_U:  P×N×d", C.blue);
      box(540, 262, 170, "Transformer ×P", "Eq. 1, per position", C.teal);
      box(350, 262, 110, "Fold", "X_F: H×W×d", C.teal);
      box(200, 262, 110, "1×1 + concat", "back to C, keep X");
      box(30, 262, 135, "conv n×n fuse", "output Y");
      arr(170, 143, 206, 143); arr(310, 143, 346, 143); arr(500, 143, 536, 143);
      arr(625, 166, 625, 258);
      arr(540, 285, 464, 285); arr(350, 285, 314, 285); arr(200, 285, 171, 285);
      S("path", { d: "M115,166 L115,232 L255,232 L255,258", fill: "none", stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "5 4" }, g);
      S("polygon", { points: "255,262 249,250 261,250", fill: C.orange }, g);
      TX(g, 125, 226, "skip: keep X", { "font-size": 12, fill: C.orange });
      TX(g, 60, 350, "local in, local out; the middle is where the image gets global",
        { "font-size": 13, fill: C.dim });
      var ct = makeCounters(g, [
        { x: 250, c: C.blue, label: "kernel n" },
        { x: 710, c: C.teal, label: "patch size h×w" }
      ]);
      ct.set(["3", "2×2"]);
      return { update: function () {} };
    });

  /* ---------- scene 3: unfold mechanics ---------- */
  step("Unfold: pixels group by their cell inside each 2x2 patch",
    "Each stack is one token sequence of N patches spread over the image",
    function (g) {
      var i, j, p;
      var posCol = [C.red, C.orange, C.blue, C.teal];
      function arr(x1, y1, x2, y2) {
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: C.sub, "stroke-width": 1.8 }, g);
        var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy);
        var ux = dx / L, uy = dy / L;
        S("polygon", { points: (x2) + "," + (y2) + " " + (x2 - 10 * ux - 5 * uy) + "," + (y2 - 10 * uy + 5 * ux) + " " + (x2 - 10 * ux + 5 * uy) + "," + (y2 - 10 * uy - 5 * ux), fill: C.sub }, g);
      }
      for (i = 0; i < 8; i++) for (j = 0; j < 8; j++) {
        p = (i % 2) * 2 + (j % 2);
        S("rect", { x: 70 + j * 22, y: 130 + i * 22, width: 22, height: 22,
          fill: posCol[p], opacity: 0.8, stroke: "#0e1217", "stroke-width": 1 }, g);
      }
      for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) {
        S("rect", { x: 70 + j * 44, y: 130 + i * 44, width: 44, height: 44,
          fill: "none", stroke: C.ink, "stroke-width": 1, "stroke-dasharray": "4 3", opacity: 0.6 }, g);
      }
      TX(g, 70, 118, "8×8 feature map cut into 2×2 patches", { "font-size": 13, fill: C.ink });
      arr(262, 218, 404, 218);
      TX(g, 288, 208, "unfold", { "font-size": 13 });
      var names = ["pos 1: top-left of each patch", "pos 2: top-right", "pos 3: bottom-left", "pos 4: bottom-right"];
      for (p = 0; p < 4; p++) {
        var yy = 140 + p * 44;
        for (i = 0; i < 16; i++) {
          S("rect", { x: 420 + i * 14, y: yy, width: 12, height: 12, fill: posCol[p], opacity: 0.85, rx: 2 }, g);
        }
        TX(g, 656, yy + 11, names[p], { "font-size": 12, fill: C.dim });
      }
      TX(g, 420, 122, "one transformer stack per position", { "font-size": 13, fill: C.ink });
      TX(g, 70, 336, "N = 16 patches per stack", { "font-size": 13, fill: C.dim });
      TX(g, 70, 358, "P = 4 stacks (positions)", { "font-size": 13, fill: C.dim });
      var ct = makeCounters(g, [
        { x: 250, c: C.red, label: "tokens per stack (N)" },
        { x: 710, c: C.orange, label: "positions (P)" }
      ]);
      ct.set(["16", "4"]);
      return { update: function () {} };
    });

  /* ---------- scene 4: global reach, light cost ---------- */
  step("Local summaries plus one attention step reach every pixel",
    "Theory says P times the attention cost; practice says 2x fewer FLOPs",
    function (g) {
      var i, j, rx = 80 + 1 * 18 + 9, ry = 140 + 1 * 18 + 9;
      for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) {
        S("rect", { x: 80 + j * 36, y: 140 + i * 36, width: 36, height: 36,
          fill: "none", stroke: C.line, "stroke-width": 1 }, g);
      }
      for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) {
        if (i === 1 && j === 1) continue;
        S("rect", { x: 80 + j * 36 + 2, y: 140 + i * 36 + 2, width: 14, height: 14, fill: C.blue, opacity: 0.85 }, g);
        S("line", { x1: rx, y1: ry, x2: 80 + j * 36 + 9, y2: 140 + i * 36 + 9,
          stroke: C.red, "stroke-width": 0.8, opacity: 0.55 }, g);
      }
      S("rect", { x: 80 + 1 * 36 + 2, y: 140 + 1 * 36 + 2, width: 14, height: 14, fill: C.red }, g);
      TX(g, 80, 316, "red pixel attends to the same cell", { "font-size": 13, fill: C.dim });
      TX(g, 80, 336, "in every patch; blue cells already", { "font-size": 13, fill: C.dim });
      TX(g, 80, 356, "hold their 3×3 context from convs", { "font-size": 13, fill: C.dim });
      TX(g, 500, 140, "why it stays light:", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 500, 168, "conv-like spatial bias kept,", { "font-size": 14 });
      TX(g, 500, 188, "so networks stay shallow, narrow;", { "font-size": 14 });
      TX(g, 500, 208, "FFN hidden width 2d, not 4d.", { "font-size": 14 });
      TX(g, 500, 248, "attention cost:", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 500, 276, "ViT:        O(N²d)", { "font-size": 14, fill: C.sub });
      TX(g, 500, 296, "MobileViT: O(N²Pd),  P = 4", { "font-size": 14, fill: C.sub });
      TX(g, 500, 336, "in practice vs DeIT:", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 500, 364, "2× fewer FLOPs · 1.85× faster · +1.8% acc", { "font-size": 14, fill: C.teal });
      var ct = makeCounters(g, [
        { x: 250, c: C.teal, label: "effective receptive field" },
        { x: 710, c: C.blue, label: "FLOPs vs DeIT" }
      ]);
      ct.set(["H × W", "2× fewer"]);
      return { update: function () {} };
    });

  /* ---------- scene 5: multi-scale sampler ---------- */
  step("Multi-scale sampler: smaller image, bigger batch, fewer updates",
    "232k updates and 270 s epochs instead of 375k and 380 s, plus +0.5%",
    function (g) {
      var res = [160, 192, 256, 288, 320], bat = ["4b", "2.8b", "1.6b", "1.2b", "b"];
      var x = 70, i;
      TX(g, 70, 128, "sample (Ht, Wt) per GPU, per iteration", { "font-size": 14, fill: C.ink });
      for (i = 0; i < 5; i++) {
        var s = res[i] / 4;
        S("rect", { x: x, y: 280 - s, width: s, height: s, fill: "rgba(90,167,240,0.18)", stroke: C.blue, "stroke-width": 1.4 }, g);
        TX(g, x + s / 2, 300, String(res[i]), { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(g, x + s / 2, 320, bat[i], { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
        x += s + 26;
      }
      TX(g, 70, 356, "b(t) = Hn·Wn·b / (Ht·Wt):  smaller resolution, bigger batch",
        { "font-size": 13, fill: C.dim });
      function hbar(y, w, col, lab) {
        S("rect", { x: 520, y: y, width: w, height: 18, rx: 4, fill: col, opacity: 0.85 }, g);
        TX(g, 520 + w + 10, y + 14, lab, { "font-size": 13, fill: C.sub });
      }
      TX(g, 520, 140, "updates per epoch", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      hbar(150, 200, C.red, "375k  standard");
      hbar(178, 124, C.teal, "232k  multi-scale");
      TX(g, 520, 232, "epoch time", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      hbar(242, 200, C.red, "380 s  standard");
      hbar(270, 142, C.teal, "270 s  multi-scale");
      legend(g, [{ c: C.red, label: "standard sampler" }, { c: C.teal, label: "multi-scale (ours)" }], 330, 520);
      TX(g, 520, 368, "+0.5% accuracy, smaller train-validation gap", { "font-size": 13, fill: C.dim });
      var ct = makeCounters(g, [
        { x: 250, c: C.teal, label: "updates per epoch" },
        { x: 710, c: C.orange, label: "epoch time" }
      ]);
      ct.set(["232k", "270 s"]);
      return { update: function () {} };
    });

  /* ---------- scene 6: headline result ---------- */
  step("Result: 78.4% at 5.6M params, ahead of far bigger CNNs and ViTs",
    "Also 27.7 mAP detection and 79.1 mIOU segmentation at ~6M params",
    function (g) {
      var data = [
        ["MobileNetv2", "2.6M", 69.8, C.sub],
        ["MobileViT-XS", "2.3M", 74.8, C.teal],
        ["DeIT", "5.7M", 72.2, C.red],
        ["EfficientNet-B0", "5.3M", 76.3, C.sub],
        ["MobileViT-S", "5.6M", 78.4, C.teal]
      ];
      TX(g, 90, 118, "ImageNet-1k top-1, basic aug.", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 870, 118, "iPhone 12 (CoreML): MobileViT-XS = 7.28 ms, 0.7 GFLOPs",
        { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      var cx = [150, 310, 470, 630, 790], i;
      S("line", { x1: 80, y1: 370, x2: 880, y2: 370, stroke: C.line, "stroke-width": 1.4 }, g);
      for (i = 0; i < 5; i++) {
        var v = data[i][2], h = (v - 64) * 14, top = 370 - h;
        S("rect", { x: cx[i] - 40, y: top, width: 80, height: h, rx: 4, fill: data[i][3], opacity: 0.85 }, g);
        TX(g, cx[i], top - 10, v.toFixed(1) + "%", { "font-size": 18, "font-weight": 800, fill: data[i][3], "text-anchor": "middle" });
        TX(g, cx[i], 392, data[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(g, cx[i], 410, data[i][1] + " params", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      return { update: function () {} };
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
TX(svg, 40, 54, "MobileViT: A Transformer That Fits on a Phone", { "font-size": 33, fill: C.ink });
    TX(svg, 40, 84, "Mehta & Rastegari · Apple · ICLR 2022 · transformers as convolutions for mobile vision", { "font-size": 16, fill: C.sub });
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
