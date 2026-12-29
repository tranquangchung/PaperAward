/* structured-forests-iccv2013.js — animation for "Structured Forests for Fast
   Edge Detection" — Dollár & Zitnick — ICCV 2013. 6 scenes: teaser tradeoff ->
   lookup features -> masks as pair vectors + medoid -> training -> dense
   inference -> BSDS500 headline. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }
  function strip(g, y, txt, color) {
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color || C.line, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, fill: "#151c25", rx: 6, stroke: color || C.line }, g);
  }
  function dot(g, x, y, r, color, label, lx, ly) {
    S("circle", { cx: x, cy: y, r: r, fill: color, stroke: C.bg, "stroke-width": 1.5 }, g);
    TX(g, lx, ly, label, { "font-size": 14, "font-weight": 700, fill: color, "text-anchor": "middle" });
  }
  function hbar(g, x, y, wmax, frac, color, valTxt) {
    S("rect", { x: x, y: y, width: Math.round(wmax * frac), height: 16, fill: color, rx: 3 }, g);
    TX(g, x + Math.round(wmax * frac) + 8, y + 13, valTxt, { "font-size": 13, "font-weight": 700, fill: color });
  }
  function numDot(g, x, y, r, color, label) {
    S("circle", { cx: x, cy: y, r: r, fill: color }, g);
    TX(g, x, y + 4.5, label, { "font-size": 13, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" });
  }
  function blob(g, x, y, rx, ry, rot, color) {
    S("ellipse", { cx: x, cy: y, rx: rx, ry: ry, fill: color, opacity: 0.85, transform: "rotate(" + rot + " " + x + " " + y + ")" }, g);
  }
  function vgrid(g, x, y, w, h, cols, rows, on) {
    var cw = w / cols, ch = h / rows, i, j;
    for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) {
      var lit = on && on.indexOf(i + "-" + j) >= 0;
      S("rect", { x: x + i * cw, y: y + j * ch, width: cw - 1.5, height: ch - 1.5,
        fill: lit ? C.teal : "#1b2430", stroke: C.line, "stroke-opacity": 0.8 }, g);
    }
  }

  /* edge-mask patterns on a 16x16 grid */
  var PAT_A = [], PAT_B = [], PAT_C = [], _i, _j;
  for (_i = 0; _i < 16; _i++) PAT_A.push(_i + "-" + _i);
  for (_i = 0; _i < 16; _i++) { PAT_B.push(_i + "-" + _i); PAT_B.push(_i + "-11"); }
  for (_j = 0; _j < 16; _j++) PAT_C.push("3-" + _j);
  PAT_B = PAT_B.concat(PAT_C);
  /* ============ Scene 1: the two-video dilemma ============ */
  step("Two videos, same overall quality - different perspectives.", "Figure 1: clear-but-meaningless vs blurry-but-meaningful", function (g) {
    // left video card: sharp, meaningless
    card(g, 60, 90, 380, 320, C.teal);
    TX(g, 84, 128, "(a) SHARP, MEANINGLESS", { fill: C.teal, "font-size": 17, "font-weight": "bold" });
    // clean grid = sharp texture
    var i;
    for (i = 0; i < 6; i++) {
      S("line", { x1: 90 + i * 56, y1: 150, x2: 90 + i * 56, y2: 290, stroke: C.teal, "stroke-width": 1, opacity: 0.5 }, g);
      S("line", { x1: 90, y1: 150 + i * 28, x2: 370, y2: 150 + i * 28, stroke: C.teal, "stroke-width": 1, opacity: 0.5 }, g);
    }
    TX(g, 84, 330, "crisp pixels, boring content", { fill: C.sub, "font-size": 14 });
    TX(g, 84, 360, "technical  4.2", { fill: C.teal, "font-size": 15, "font-weight": "bold" });
    TX(g, 84, 386, "aesthetic  0.9", { fill: C.red, "font-size": 15 });
    // right video card: blurry, meaningful
    card(g, 520, 90, 380, 320, C.purple);
    TX(g, 544, 128, "(b) BLURRY, MEANINGFUL", { fill: C.purple, "font-size": 17, "font-weight": "bold" });
    blob(g, 620, 200, 70, 40, 10, C.purple);
    blob(g, 720, 230, 90, 50, -8, C.blue);
    blob(g, 660, 260, 60, 34, 20, C.teal);
    TX(g, 544, 330, "soft pixels, moving story", { fill: C.sub, "font-size": 14 });
    TX(g, 544, 360, "technical  1.1", { fill: C.red, "font-size": 15, "font-weight": "bold" });
    TX(g, 544, 386, "aesthetic  3.8", { fill: C.purple, "font-size": 15 });
    // VS + tie
    TX(g, 480, 250, "VS", { fill: C.dim, "font-size": 22, "font-weight": "bold", "text-anchor": "middle" });
    strip(g, 462, "Which is better? Overall MOS barely separates them - perspective decides.", C.orange);
  });

  /* ============ Scene 2: DIVIDE-3k study ============ */
  step("DIVIDE-3k: 35 annotators rate every clip three ways.", "450K opinions; overall = 0.428 aesthetic + 0.572 technical", function (g) {
    // left: pipeline
    card(g, 60, 90, 330, 330, C.blue);
    TX(g, 84, 126, "THE STUDY", { fill: C.blue, "font-size": 16, "font-weight": "bold" });
    TX(g, 84, 162, "400K pool: YFCC-100M", { fill: C.sub, "font-size": 14 });
    TX(g, 84, 186, "+ Kinetics-400", { fill: C.sub, "font-size": 14 });
    TX(g, 84, 218, "3,270 clips histogram-", { fill: C.sub, "font-size": 14 });
    TX(g, 84, 238, "matched to the pool", { fill: C.sub, "font-size": 14 });
    TX(g, 84, 270, "35 lab annotators", { fill: C.ink, "font-size": 15, "font-weight": "bold" });
    TX(g, 84, 296, "19 male, 16 female;", { fill: C.sub, "font-size": 13 });
    TX(g, 84, 316, "calibrated on 8 distortion", { fill: C.sub, "font-size": 13 });
    TX(g, 84, 336, "types + AVA aesthetics", { fill: C.sub, "font-size": 13 });
    TX(g, 84, 368, "3 ratings per clip:", { fill: C.sub, "font-size": 14 });
    TX(g, 84, 392, "overall / technical / aesthetic", { fill: C.teal, "font-size": 14, "font-weight": "bold" });
    arrowHead(400, 250, "r", C.dim, g);
    // right: fusion result
    card(g, 420, 90, 480, 330, C.teal);
    TX(g, 444, 126, "FUSION FIT", { fill: C.teal, "font-size": 16, "font-weight": "bold" });
    TX(g, 444, 166, "MOS vs aesthetic-only", { fill: C.sub, "font-size": 14 });
    TX(g, 880, 166, "0.9350", { fill: C.ink, "font-size": 15, "font-weight": "bold", "text-anchor": "end" });
    TX(g, 444, 200, "MOS vs technical-only", { fill: C.sub, "font-size": 14 });
    TX(g, 880, 200, "0.9642", { fill: C.ink, "font-size": 15, "font-weight": "bold", "text-anchor": "end" });
    TX(g, 444, 234, "0.428 MOS-A + 0.572 MOS-T", { fill: C.teal, "font-size": 15, "font-weight": "bold" });
    TX(g, 880, 234, "0.9834", { fill: C.teal, "font-size": 17, "font-weight": "bold", "text-anchor": "end" });
    TX(g, 444, 262, "(SROCC; weighted blend wins)", { fill: C.dim, "font-size": 13 });
    // weight bar
    S("rect", { x: 444, y: 300, width: 205, height: 26, fill: C.purple }, g);
    S("rect", { x: 649, y: 300, width: 231, height: 26, fill: C.teal }, g);
    TX(g, 546, 318, "A 0.428", { fill: C.bg, "font-size": 14, "font-weight": "bold", "text-anchor": "middle" });
    TX(g, 764, 318, "T 0.572", { fill: C.bg, "font-size": 14, "font-weight": "bold", "text-anchor": "middle" });
    TX(g, 444, 366, "Technical impact per clip ranges", { fill: C.sub, "font-size": 14 });
    TX(g, 444, 390, "0.364 - 0.698 across DIVIDE-3k", { fill: C.ink, "font-size": 14, "font-weight": "bold" });
    strip(g, 462, "Humans already fuse the two views with fixed weights - learn those weights.", C.orange);
  });
  /* ============ Scene 3: view decomposition ============ */
  step("View Decomposition: bias each branch's input to one perspective.", "Aesthetic: sparse full frames. Technical: dense patches of continuous frames.", function (g) {
    // center video source
    card(g, 380, 100, 200, 64, C.blue);
    TX(g, 480, 126, "UGC VIDEO", { fill: C.blue, "font-size": 15, "font-weight": "bold", "text-anchor": "middle" });
    TX(g, 480, 150, "32 continuous frames", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
    // left branch: aesthetic view
    arrowHead(376, 132, "l", C.teal, g);
    card(g, 60, 180, 400, 240, C.teal);
    TX(g, 84, 212, "AESTHETIC VIEW", { fill: C.teal, "font-size": 15, "font-weight": "bold" });
    // sparse frames row: 32 frames -> 32 uniform samples drawn as 8 frames
    var i;
    for (i = 0; i < 8; i++) {
      S("rect", { x: 88 + i * 44, y: 228, width: 36, height: 26, fill: "none", stroke: C.teal, "stroke-width": 1.4 }, g);
    }
    TX(g, 84, 280, "downsample to 224x224, keep N=32", { fill: C.sub, "font-size": 13 });
    TX(g, 84, 304, "uniform frames - semantics kept,", { fill: C.sub, "font-size": 13 });
    TX(g, 84, 324, "blur / noise / flicker destroyed", { fill: C.sub, "font-size": 13 });
    TX(g, 84, 358, "branch: inflated ConvNeXt Tiny", { fill: C.ink, "font-size": 14, "font-weight": "bold" });
    TX(g, 84, 382, "warm-started on AVA aesthetics", { fill: C.dim, "font-size": 13 });
    // right branch: technical view
    arrowHead(584, 132, "r", C.orange, g);
    card(g, 500, 180, 400, 240, C.orange);
    TX(g, 524, 212, "TECHNICAL VIEW", { fill: C.orange, "font-size": 15, "font-weight": "bold" });
    // 7x7 patch grid
    for (i = 0; i < 7; i++) {
      S("rect", { x: 528 + i * 22, y: 228, width: 18, height: 18, fill: "none", stroke: C.orange, "stroke-width": 1.2 }, g);
    }
    TX(g, 700, 244, "32x32 patches,", { fill: C.sub, "font-size": 13 });
    TX(g, 700, 262, "7x7 grid", { fill: C.sub, "font-size": 13 });
    TX(g, 524, 280, "continuous 32-frame clips -", { fill: C.sub, "font-size": 13 });
    TX(g, 524, 300, "distortions and motion kept,", { fill: C.sub, "font-size": 13 });
    TX(g, 524, 320, "composition shredded", { fill: C.sub, "font-size": 13 });
    TX(g, 524, 358, "branch: Video Swin Tiny + GRPB", { fill: C.ink, "font-size": 14, "font-weight": "bold" });
    TX(g, 524, 382, "Kinetics-400 init, 68.6% top-1", { fill: C.dim, "font-size": 13 });
    strip(g, 462, "Different subsampling forces each branch to specialize - no extra labels needed.", C.orange);
  });

  /* ============ Scene 4: supervision + fusion ============ */
  step("Supervision keeps views honest; fusion copies the human blend.", "LVBS + cross-scale restraint; DOVER++ adds direct perspective labels.", function (g) {
    // two branch outputs
    card(g, 60, 90, 380, 120, C.teal);
    TX(g, 84, 122, "AESTHETIC BRANCH", { fill: C.teal, "font-size": 15, "font-weight": "bold" });
    TX(g, 84, 152, "Q-A: sees sparse frames only,", { fill: C.sub, "font-size": 13 });
    TX(g, 84, 174, "so its score is aesthetic-led", { fill: C.sub, "font-size": 13 });
    card(g, 60, 240, 380, 120, C.orange);
    TX(g, 84, 272, "TECHNICAL BRANCH", { fill: C.orange, "font-size": 15, "font-weight": "bold" });
    TX(g, 84, 302, "Q-T: sees raw patches only,", { fill: C.sub, "font-size": 13 });
    TX(g, 84, 324, "so its score is distortion-led", { fill: C.sub, "font-size": 13 });
    // losses column
    card(g, 480, 90, 420, 150, C.blue);
    TX(g, 504, 120, "TRAINING LOSSES", { fill: C.blue, "font-size": 15, "font-weight": "bold" });
    TX(g, 504, 150, "LVBS (w 0.5): both branches vs overall MOS", { fill: C.sub, "font-size": 13 });
    TX(g, 504, 172, "Cross-scale restraint (w 0.3): 224 vs 128 views", { fill: C.sub, "font-size": 13 });
    TX(g, 504, 194, "of aesthetic branch stay cosine-similar", { fill: C.sub, "font-size": 13 });
    TX(g, 504, 220, "DOVER++: + direct perspective supervision", { fill: C.teal, "font-size": 13 });
    // fusion
    arrowHead(440, 150, "r", C.dim, g);
    arrowHead(440, 300, "r", C.dim, g);
    card(g, 480, 270, 420, 100, C.purple);
    TX(g, 504, 300, "FUSION  (SIF)", { fill: C.purple, "font-size": 15, "font-weight": "bold" });
    TX(g, 504, 330, "Q = 0.428 Q-A + 0.572 Q-T", { fill: C.ink, "font-size": 17, "font-weight": "bold" });
    TX(g, 504, 356, "weights fitted from DIVIDE-3k opinions", { fill: C.dim, "font-size": 13 });
    strip(g, 462, "One overall score supervises; the views keep the split alive.", C.orange);
  });

  /* ============ Scene 5: headline result ============ */
  step("Result: SOTA UGC quality at single-branch cost.", "LSVQ test, plus generalization to KoNViD-1k and LIVE-VQC", function (g) {
    // left card: benchmark bars
    card(g, 60, 100, 560, 320, C.blue);
    TX(g, 84, 132, "LSVQ TEST (SROCC)", { fill: C.sub, "font-size": 13, "font-weight": "bold" });
    var rows = [
      ["FAST-VQA", 0.876, C.grey],
      ["DOVER", 0.888, C.teal]
    ], i, y;
    for (i = 0; i < 2; i++) {
      y = 150 + i * 44;
      TX(g, 84, y + 4, rows[i][0], { "font-size": 12.5, fill: C.sub });
      hbar(g, 250, y, 280, (rows[i][1] - 0.7) / 0.22, rows[i][2], rows[i][1].toFixed(3));
    }
    TX(g, 84, 254, "LSVQ 1080p (SROCC)", { fill: C.sub, "font-size": 13, "font-weight": "bold" });
    var rows2 = [
      ["FAST-VQA", 0.779, C.grey],
      ["DOVER", 0.795, C.teal]
    ];
    for (i = 0; i < 2; i++) {
      y = 272 + i * 44;
      TX(g, 84, y + 4, rows2[i][0], { "font-size": 12.5, fill: C.sub });
      hbar(g, 250, y, 280, (rows2[i][1] - 0.7) / 0.22, rows2[i][2], rows2[i][1].toFixed(3));
    }
    TX(g, 84, 380, "generalization over FAST-VQA (PLCC):", { fill: C.sub, "font-size": 12.5 });
    TX(g, 84, 402, "+2.9% KoNViD-1k, +2.0% LIVE-VQC, +2.0% 1080p", { fill: C.teal, "font-size": 13.5, "font-weight": "bold" });
    // right cards: cost + extra evidence
    card(g, 660, 100, 240, 150, C.blue);
    TX(g, 684, 132, "COST", { fill: C.blue, "font-size": 15, "font-weight": "bold" });
    TX(g, 684, 162, "282.3 GFLOPs", { fill: C.ink, "font-size": 14, "font-weight": "bold" });
    TX(g, 684, 184, "vs 279.1 FAST-VQA", { fill: C.dim, "font-size": 12 });
    TX(g, 684, 212, "47 ms / clip on GPU", { fill: C.ink, "font-size": 14, "font-weight": "bold" });
    TX(g, 684, 234, "vs 45 ms FAST-VQA", { fill: C.dim, "font-size": 12 });
    card(g, 660, 270, 240, 150, C.teal);
    TX(g, 684, 300, "MORE EVIDENCE", { fill: C.teal, "font-size": 13, "font-weight": "bold" });
    TX(g, 684, 328, "DIVIDE-3k overall:", { fill: C.sub, "font-size": 12.5 });
    TX(g, 684, 348, "DOVER++ 0.8442 SROCC", { fill: C.ink, "font-size": 13, "font-weight": "bold" });
    TX(g, 684, 378, "User studies: votes follow", { fill: C.sub, "font-size": 12.5 });
    TX(g, 684, 398, "the matching branch", { fill: C.sub, "font-size": 12.5 });
    strip(g, 462, "Two views, one score: better than single-branch at equal cost.", C.teal);
  });
  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Exploring Video Quality Assessment on User Generated Contents", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wu et al. — Sensetime, NTU — ICCV 2023 — aesthetic vs technical views split UGC quality", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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