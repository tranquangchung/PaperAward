/* facenet-cvpr2015.js — animation for "FaceNet: A Unified Embedding for
   Face Recognition and Clustering" — Schroff, Kalenichenko, Philbin —
   CVPR 2015.
   5 scenes: triplet geometry -> hinge loss -> semi-hard mining ->
   one embedding, three tasks -> headline result. */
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
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, fill: "#151c25", rx: 6, stroke: color || C.line }, g);
  }
  function dot(g, x, y, r, color, label, lx, ly) {
    S("circle", { cx: x, cy: y, r: r, fill: color, stroke: C.bg, "stroke-width": 1.5 }, g);
    TX(g, lx, ly, label, { "font-size": 14, "font-weight": 700, fill: color, "text-anchor": "middle" });
  }

  /* ============ Scene 1: triplet geometry ============ */
  step("The triplet constraint", "FaceNet trains with triplets: anchor, positive (same person), negative (different person) — one inequality to satisfy.", function (g) {
    /* BEFORE panel */
    card(g, 50, 122, 380, 220, C.line);
    TX(g, 240, 148, "BEFORE training", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    dot(g, 130, 250, 9, C.blue, "anchor", 130, 282);
    dot(g, 210, 190, 9, C.teal, "positive", 214, 174);
    dot(g, 360, 220, 9, C.red, "negative", 360, 198);
    S("line", { x1: 141, y1: 244, x2: 200, y2: 197, stroke: C.sub, "stroke-width": 1.5 }, g);
    S("line", { x1: 141, y1: 254, x2: 349, y2: 226, stroke: C.sub, "stroke-width": 1.5 }, g);
    TX(g, 158, 236, "d(ap)", { "font-size": 12, fill: C.sub });
    TX(g, 258, 262, "d(an)", { "font-size": 12, fill: C.sub });
    TX(g, 240, 318, "distance says nothing about identity", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

    /* LEARNING arrow */
    S("line", { x1: 442, y1: 232, x2: 508, y2: 232, stroke: C.orange, "stroke-width": 2.5 }, g);
    arrowHead(508, 232, "r", C.orange, g);
    TX(g, 475, 210, "TRIPLET", { "font-size": 12, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(g, 475, 258, "LOSS", { "font-size": 12, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });

    /* AFTER panel */
    card(g, 520, 122, 390, 220, C.teal);
    TX(g, 715, 148, "AFTER training", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    dot(g, 610, 240, 9, C.blue, "anchor", 610, 272);
    dot(g, 662, 202, 9, C.teal, "positive", 662, 186);
    dot(g, 848, 258, 9, C.red, "negative", 850, 236);
    S("line", { x1: 619, y1: 233, x2: 654, y2: 209, stroke: C.teal, "stroke-width": 1.5 }, g);
    S("line", { x1: 620, y1: 246, x2: 837, y2: 256, stroke: C.red, "stroke-width": 1.5 }, g);
    TX(g, 600, 208, "small", { "font-size": 12, fill: C.teal });
    TX(g, 720, 236, "large", { "font-size": 12, fill: C.red });
    TX(g, 715, 318, "same person → close · different person → far", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

    /* constraint equation */
    card(g, 150, 362, 660, 84, C.orange);
    TX(g, 480, 392, "for every triplet  i ∈ T:", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 480, 424, "‖f(xᵃ) − f(xᵖ)‖² + α  <  ‖f(xᵃ) − f(xⁿ)‖²      (Eq. 1,  margin α = 0.2)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    strip(g, 462, "One inequality is the whole method: same-person pairs closer than different-person pairs, with a safety gap α", C.line);
  });
  /* ============ Scene 2: the hinge loss ============ */
  step("Hinge loss: only violations cost", "L = [ d(ap) − d(an) + α ]₊  —  with u = d(an) − d(ap), any triplet with u ≥ α already passes and trains nothing.", function (g) {
    /* axes */
    var ox = 110, oy = 380, sx = 150, sy = 130;   /* u=0 at ox; loss scale */
    S("line", { x1: ox, y1: oy, x2: ox + 430, y2: oy, stroke: C.dim, "stroke-width": 1.5 }, g);
    S("line", { x1: ox, y1: oy, x2: ox, y2: oy - 230, stroke: C.dim, "stroke-width": 1.5 }, g);
    arrowHead(ox + 430, oy, "r", C.dim, g);
    arrowHead(ox, oy - 230, "u", C.dim, g);
    TX(g, ox + 430, oy + 24, "u = d(an) − d(ap)", { "font-size": 13, fill: C.sub, "text-anchor": "end" });
    TX(g, ox - 12, oy - 216, "loss", { "font-size": 13, fill: C.sub, "text-anchor": "end" });

    /* loss curve: red descending segment for u<alpha, flat 0 after */
    var aX = ox + 0.2 * sx;
    S("line", { x1: ox - 60, y1: oy - 0.8 * sy, x2: aX, y2: oy, stroke: C.red, "stroke-width": 3 }, g);
    S("line", { x1: aX, y1: oy, x2: ox + 430, y2: oy, stroke: C.teal, "stroke-width": 3 }, g);
    S("line", { x1: aX, y1: oy, x2: aX, y2: oy - 26, stroke: C.orange, "stroke-width": 1, "stroke-dasharray": "3,3" }, g);
    TX(g, aX + 6, oy - 32, "α = 0.2", { "font-size": 13, "font-weight": 700, fill: C.orange });
    TX(g, ox + 120, oy - 16, "u ≥ α:  loss = 0 — nothing to learn", { "font-size": 13, "font-weight": 600, fill: C.teal });
    TX(g, ox + 8, oy - 110, "u < α:  loss = α − u", { "font-size": 13, "font-weight": 600, fill: C.red });
    TX(g, ox + 8, oy - 88, "gradient pulls them apart", { "font-size": 12, fill: C.sub });

    /* example from Fig 1 */
    card(g, 600, 132, 310, 150, C.teal);
    TX(g, 614, 158, "Example (Fig. 1 distances):", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 614, 184, "d(ap) = 0.5,  d(an) = 2.8", { "font-size": 13, fill: C.sub });
    TX(g, 614, 206, "u = 2.3  ≥  α  →  loss = 0", { "font-size": 14, "font-weight": 700, fill: C.teal });
    TX(g, 614, 232, "this pair is already ranked right —", { "font-size": 12, fill: C.dim });
    TX(g, 614, 250, "training ignores it completely", { "font-size": 12, fill: C.dim });

    /* violated example */
    card(g, 600, 298, 310, 128, C.red);
    TX(g, 614, 324, "Violated triplet:", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 614, 350, "d(ap) = 2.5,  d(an) = 2.6", { "font-size": 13, fill: C.sub });
    TX(g, 614, 372, "loss = [2.5 − 2.6 + 0.2]₊ = 0.1", { "font-size": 14, "font-weight": 700, fill: C.red });
    TX(g, 614, 398, "only these triplets shape the embedding", { "font-size": 12, fill: C.dim });
    strip(g, 462, "The hinge zeroes out every pair the network already ranks correctly — capacity goes only to confusable pairs", C.line);
  });

  /* ============ Scene 3: semi-hard negative mining ============ */
  step("Semi-hard negatives", "Hardest negatives are mislabels in disguise; easy ones teach nothing. Semi-hard negatives (Eq. 4) carry useful gradient.", function (g) {
    /* anchor + positive reference */
    var ax = 150;                       /* anchor x */
    var px = ax + 0.5 * 110;            /* positive at d = 0.5 */
    TX(g, 40, 140, "distance →", { "font-size": 13, fill: C.sub });
    S("line", { x1: ax, y1: 190, x2: ax, y2: 390, stroke: C.grey, "stroke-width": 1.5 }, g);
    dot(g, ax, 290, 9, C.blue, "anchor", 108, 296);
    S("line", { x1: px, y1: 128, x2: px, y2: 400, stroke: C.teal, "stroke-width": 1, "stroke-dasharray": "4,4" }, g);
    TX(g, px + 6, 142, "positive: d = 0.5", { "font-size": 12, "font-weight": 600, fill: C.teal });

    /* lane 1: hardest */
    var y1 = 190, h1 = ax + 0.3 * 110;
    S("line", { x1: ax, y1: y1, x2: h1, y2: y1, stroke: C.red, "stroke-width": 2.5 }, g);
    dot(g, h1, y1, 7, C.red, "", h1, y1);
    TX(g, 400, y1 - 8, "hardest negative  d = 0.30", { "font-size": 13, "font-weight": 700, fill: C.red });
    TX(g, 400, y1 + 14, "closer than the positive! usually a mislabel or a", { "font-size": 12, fill: C.sub });
    TX(g, 400, y1 + 32, "blurry image — chasing it destabilises training", { "font-size": 12, fill: C.sub });

    /* lane 2: semi-hard */
    var y2 = 290, h2 = ax + 0.62 * 110;
    S("line", { x1: ax, y1: y2, x2: h2, y2: y2, stroke: C.teal, "stroke-width": 2.5 }, g);
    dot(g, h2, y2, 7, C.teal, "", h2, y2);
    TX(g, 400, y2 - 8, "semi-hard negative  d = 0.62", { "font-size": 13, "font-weight": 700, fill: C.teal });
    TX(g, 400, y2 + 14, "farther than the positive (Eq. 4: d(ap) < d(an)) but", { "font-size": 12, fill: C.sub });
    TX(g, 400, y2 + 32, "still violating the margin — informative AND stable  ✓", { "font-size": 12, fill: C.teal });

    /* lane 3: easy */
    var y3 = 390, h3 = ax + 2.8 * 110;
    S("line", { x1: ax, y1: y3, x2: Math.min(h3, 860), y2: y3, stroke: C.grey, "stroke-width": 2.5 }, g);
    arrowHead(Math.min(h3, 860), y3, "r", C.grey, g);
    TX(g, 400, y3 - 8, "easy negative  d = 2.80", { "font-size": 13, "font-weight": 700, fill: C.sub });
    TX(g, 400, y3 + 14, "u = 2.3 ≥ α → loss 0 — already ranked right, no gradient", { "font-size": 12, fill: C.dim });

    TX(g, 40, 420, "mined inside each mini-batch: ~1800 faces, ~40 per identity, anchor paired with ALL its positives", { "font-size": 12.5, fill: C.dim });
    strip(g, 462, "Mining rule (Eq. 4): pick negatives farther than the positive but still inside the violated region", C.line);
  });
  /* ============ Scene 4: one embedding, three tasks ============ */
  step("One embedding, three tasks", "The same 128-D vector does verification (threshold), recognition (nearest neighbour) and clustering — no classifier, no per-identity units.", function (g) {
    var chain = [
      ["Batch of triplets", "~1800 faces, ~40/identity"],
      ["CNN — NN2 Inception", "7.5M params · 1.6B FLOPS"],
      ["L2 normalize", "unit hypersphere"],
      ["f(x): 128-D embedding", "the entire model output"]
    ];
    var x = 46, bw = 200, gap = 28;
    for (var i = 0; i < chain.length; i++) {
      var col = i === 3 ? C.teal : C.line;
      card(g, x, 130, bw, 74, col);
      TX(g, x + bw / 2, 160, chain[i][0], { "font-size": 13.5, "font-weight": 700, fill: i === 3 ? C.teal : C.ink, "text-anchor": "middle" });
      TX(g, x + bw / 2, 184, chain[i][1], { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      if (i < 3) {
        S("line", { x1: x + bw + 4, y1: 167, x2: x + bw + gap - 6, y2: 167, stroke: C.teal, "stroke-width": 2 }, g);
        arrowHead(x + bw + gap - 6, 167, "r", C.teal, g);
      }
      x += bw + gap;
    }

    var tasks = [
      ["Verification", "threshold the distance", "d ≤ 1.242 → same person", C.blue, "(LFW protocol)"],
      ["Recognition", "nearest-neighbour search", "new identity = new vector,", C.teal, "no retraining"],
      ["Clustering", "agglomerative on embeddings", "one user's whole photo set", C.purple, "pulled together (Fig. 7)"]
    ];
    x = 46;
    for (i = 0; i < tasks.length; i++) {
      card(g, x, 250, 276, 130, tasks[i][3]);
      TX(g, x + 138, 280, tasks[i][0], { "font-size": 15, "font-weight": 800, fill: tasks[i][3], "text-anchor": "middle" });
      TX(g, x + 138, 306, tasks[i][1], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, x + 138, 328, tasks[i][2], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, x + 138, 348, tasks[i][4], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: x + 138, y1: 208, x2: x + 138, y2: 246, stroke: C.dim, "stroke-width": 1.5 }, g);
      arrowHead(x + 138, 246, "d", C.dim, g);
      x += 276 + 38;
    }

    card(g, 150, 400, 660, 48, C.orange);
    TX(g, 480, 424, "Downscaling for phones: NNS2 — 4.3M params, 20M FLOPS, 30 ms per image on mobile", { "font-size": 13, "font-weight": 600, fill: C.orange, "text-anchor": "middle" });
    TX(g, 480, 442, "128-dim embedding quantises to 128 bytes without any accuracy loss", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    strip(g, 462, "Training used 100M–200M face thumbnails, ~8M identities, 1000–2000 h on a CPU cluster (SGD + AdaGrad, lr 0.05)", C.line);
  });

  /* ============ Scene 5: headline result ============ */
  step("State of the art on both benchmarks", "99.63% on LFW and 95.12% on YouTube Faces — error cut by 30% versus the best published result on both datasets.", function (g) {
    /* two stat cards */
    card(g, 60, 126, 400, 116, C.teal);
    TX(g, 260, 158, "LFW", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    TX(g, 260, 208, "99.63%", { "font-size": 44, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(g, 260, 232, "± 0.09  —  5 of 13 false rejects are LFW mislabels (Fig. 6)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    card(g, 500, 126, 400, 116, C.teal);
    TX(g, 700, 158, "YouTube Faces DB", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    TX(g, 700, 208, "95.12%", { "font-size": 44, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(g, 700, 232, "± 0.39  —  95.18% with 1000 frames per video", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

    /* YTF accuracy bars */
    TX(g, 60, 278, "YTF accuracy — the error rate is what gets cut:", { "font-size": 13, "font-weight": 700, fill: C.ink });
    var bars = [
      ["DeepFace (2014)", 91.4, C.grey, "error nearly halved"],
      ["DeepId2+ (2014)", 93.2, C.grey, "30% error reduction"],
      ["FaceNet (NN1)", 95.12, C.teal, "this paper"]
    ];
    var bx = 250, bwMax = 480, by = 288;
    for (var i = 0; i < bars.length; i++) {
      var y = by + i * 40;
      TX(g, 240, y + 16, bars[i][0], { "font-size": 12.5, fill: C.sub, "text-anchor": "end" });
      var w = (bars[i][1] - 88) / 10 * bwMax;   /* zoom 88-100% */
      S("rect", { x: bx, y: y, width: w, height: 22, rx: 3, fill: bars[i][2], "fill-opacity": i === 2 ? 1 : 0.75 }, g);
      TX(g, bx + w + 8, y + 16, bars[i][1] + "%", { "font-size": 13, "font-weight": 700, fill: i === 2 ? C.teal : C.sub });
      TX(g, 880, y + 16, bars[i][3], { "font-size": 11, fill: C.dim, "text-anchor": "end" });
    }
    TX(g, 250, 416, "(axis zoomed to 88–100% so error differences are visible)", { "font-size": 11, fill: C.dim });

    card(g, 60, 424, 840, 32, C.orange);
    TX(g, 480, 445, "−30% error vs DeepId2+ on BOTH datasets · 128-D → 128 bytes · NN2: 89.4 VAL at 7.5M params", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    strip(g, 462, "One embedding for verification, recognition and clustering (the paper's three tasks)", C.line);
  });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "FaceNet: A Unified Embedding for Face Recognition and Clustering", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Schroff, Kalenichenko, Philbin — CVPR 2015 — one embedding, one distance, three face tasks", { "font-size": 17, fill: C.sub });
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