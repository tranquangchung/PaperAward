/* square-attack-eccv2019.js — animation for "Square Attack: a query-efficient
   black-box adversarial attack via random search" — Andriushchenko et al. —
   ECCV 2019. 6 scenes: dilemma -> one iteration -> sampling geometry -> why
   squares -> ablation -> headline. */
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

  /* ============ Scene 1: the dilemma ============ */
  step("Two failure modes, one missing tool",
    "Gradient attacks are fooled by masked gradients; blind attacks waste queries.", function (g) {
    card(g, 45, 126, 420, 310, C.orange);
    TX(g, 60, 152, "GRADIENT ATTACKS CAN BE FOOLED", { "font-size": 12.5, "font-weight": 700, fill: C.orange });
    TX(g, 60, 188, "obfuscation / flattening: gradients hide or vanish", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 218, "PGD then reports robustness that is not there", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 248, "finite-difference attacks inherit the same blindness", { "font-size": 12.5, fill: C.ink });
    S("line", { x1: 60, y1: 272, x2: 450, y2: 272, stroke: C.line }, g);
    TX(g, 60, 298, "One defense: PGD-estimated 88.4% robust on CIFAR-10.", { "font-size": 12, fill: C.dim });
    TX(g, 60, 318, "A gradient-free attack later found 15.8%.", { "font-size": 12, fill: C.dim });
    strip(g, 462, "You cannot trust any attack that needs gradients", C.orange);

    card(g, 535, 126, 380, 310, C.blue);
    TX(g, 550, 152, "BLIND ATTACKS BURN QUERIES", { "font-size": 12.5, "font-weight": 700, fill: C.blue });
    TX(g, 550, 188, "Bandits: ~1000 queries per image", { "font-size": 12.5, fill: C.ink });
    TX(g, 550, 218, "DFO / CMA: rebuild gradients from", { "font-size": 12.5, fill: C.ink });
    TX(g, 550, 238, "finite differences — and still fail", { "font-size": 12.5, fill: C.ink });
    TX(g, 550, 268, "SignHunter: best rival, still 1.8-3x", { "font-size": 12.5, fill: C.ink });
    TX(g, 550, 288, "more queries, higher failure rate", { "font-size": 12.5, fill: C.ink });
    S("line", { x1: 550, y1: 312, x2: 900, y2: 312, stroke: C.line }, g);
    TX(g, 550, 338, "Auditing models at scale needs far", { "font-size": 12, fill: C.dim });
    TX(g, 550, 358, "fewer queries per image.", { "font-size": 12, fill: C.dim });
    strip(g, 462, "You cannot trust any attack that needs gradients", C.orange);
  });

  /* ============ Scene 2: one iteration of Square Attack ============ */
  step("One iteration = exactly one classifier query",
    "Stamp, project, query, keep only if the loss improved.", function (g) {
    card(g, 45, 200, 130, 110, C.blue);
    var gx = 65, gy = 226, cell = 10;
    for (var r = 0; r < 6; r++) {
      for (var cc = 0; cc < 6; cc++) {
        S("rect", { x: gx + cc * cell, y: gy + r * cell, width: cell - 1, height: cell - 1, fill: "#232e3b" }, g);
      }
    }
    S("rect", { x: gx + 2 * cell, y: gy + 1 * cell, width: 3 * cell - 1, height: 3 * cell - 1, fill: C.teal, "fill-opacity": 0.85 }, g);
    TX(g, 110, 340, "current x̂", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });

    card(g, 235, 160, 250, 190, C.teal);
    TX(g, 250, 186, "STAMP A SQUARE", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    TX(g, 250, 216, "random position (r, s)", { "font-size": 12.5, fill: C.ink });
    TX(g, 250, 240, "side h, shrinking on schedule", { "font-size": 12.5, fill: C.ink });
    TX(g, 250, 264, "value ρ = ±2ε", { "font-size": 12.5, fill: C.ink });
    TX(g, 250, 288, "same sign in every channel", { "font-size": 12.5, fill: C.ink });
    TX(g, 250, 322, "no gradients anywhere", { "font-size": 12, fill: C.dim });

    card(g, 545, 160, 150, 190, C.orange);
    TX(g, 560, 186, "PROJECT", { "font-size": 12.5, "font-weight": 700, fill: C.orange });
    TX(g, 560, 216, "clip into ε-ball:", { "font-size": 12.5, fill: C.ink });
    TX(g, 560, 240, "pixels land at", { "font-size": 12.5, fill: C.ink });
    TX(g, 560, 260, "±ε corners", { "font-size": 12.5, fill: C.ink });
    TX(g, 560, 290, "clip into [0,1]", { "font-size": 12.5, fill: C.ink });

    card(g, 745, 160, 160, 190, C.purple);
    TX(g, 760, 186, "QUERY f", { "font-size": 12.5, "font-weight": 700, fill: C.purple });
    TX(g, 760, 216, "one call:", { "font-size": 12.5, fill: C.ink });
    TX(g, 760, 236, "L(f(x̂new), y)", { "font-size": 12.5, fill: C.ink });
    TX(g, 760, 266, "accept if the", { "font-size": 12.5, fill: C.ink });
    TX(g, 760, 286, "loss improved,", { "font-size": 12.5, fill: C.ink });
    TX(g, 760, 306, "else discard", { "font-size": 12.5, fill: C.ink });

    S("line", { x1: 175, y1: 255, x2: 228, y2: 255, stroke: C.dim }, g);
    arrowHead(228, 255, "r", C.dim, g);
    S("line", { x1: 485, y1: 255, x2: 538, y2: 255, stroke: C.dim }, g);
    arrowHead(538, 255, "r", C.dim, g);
    S("line", { x1: 695, y1: 255, x2: 738, y2: 255, stroke: C.dim }, g);
    arrowHead(738, 255, "r", C.dim, g);
    S("path", { d: "M 825 350 L 825 400 L 360 400 L 360 358", fill: "none", stroke: C.dim, "stroke-dasharray": "4 4" }, g);
    arrowHead(360, 358, "u", C.dim, g);
    TX(g, 590, 418, "next iteration (up to N = 10,000; stop at first misclassification)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    strip(g, 462, "The proposal distribution carries all the prior knowledge", C.teal);
  });
  /* ============ Scene 3: square sampling + p-halving schedule ============ */
  step("Random search, but shaped like a square",
    "Squares cover every full s×s filter; the budget p halves to fine-tune.", function (g) {
    card(g, 45, 126, 420, 310, C.line);
    TX(g, 60, 152, "SQUARES COVER EVERY FILTER FULLY", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
    var gx = 70, gy = 172, cell = 12, W = 19;
    for (var r = 0; r < W; r++) {
      for (var c2 = 0; c2 < W; c2++) {
        S("rect", { x: gx + c2 * cell, y: gy + r * cell, width: cell - 1, height: cell - 1, fill: (r + c2) % 2 ? "#1a222c" : "#151c25" }, g);
      }
    }
    var sq = [[gx + 2 * cell, gy + 3 * cell, 6, C.teal], [gx + 10 * cell, gy + 7 * cell, 4, C.blue], [gx + 15 * cell, gy + 12 * cell, 2, C.orange]];
    for (var i = 0; i < sq.length; i++) {
      S("rect", { x: sq[i][0], y: sq[i][1], width: sq[i][2] * cell - 1, height: sq[i][2] * cell - 1, fill: sq[i][3], "fill-opacity": 0.85, stroke: C.bg, "stroke-width": 1 }, g);
    }
    S("rect", { x: gx + 10 * cell + 2, y: gy + 7 * cell + 2, width: 3 * cell - 5, height: 3 * cell - 5, fill: "none", stroke: C.ink, "stroke-width": 1.5, "stroke-dasharray": "3 2" }, g);
    TX(g, 60, 424, "dashed: one s×s filter, fully inside a square — every pixel reachable", { "font-size": 11.5, fill: C.dim });

    card(g, 500, 126, 415, 310, C.purple);
    TX(g, 515, 152, "BUDGET p HALVES ON SCHEDULE", { "font-size": 12.5, "font-weight": 700, fill: C.purple });
    TX(g, 515, 184, "p = share of pixels that may change", { "font-size": 12.5, fill: C.ink });
    TX(g, 515, 214, "side h = closest int to √(p · w²)", { "font-size": 12.5, fill: C.ink });
    TX(g, 515, 244, "halve p at iters 10, 50, 200, 1000,", { "font-size": 12.5, fill: C.ink });
    TX(g, 515, 264, "2000, 4000, 6000, 8000  (N = 10,000)", { "font-size": 12.5, fill: C.ink });
    S("line", { x1: 515, y1: 288, x2: 900, y2: 288, stroke: C.line }, g);
    TX(g, 515, 314, "big squares move mass fast early,", { "font-size": 12, fill: C.dim });
    TX(g, 515, 334, "small squares finish with fine detail;", { "font-size": 12, fill: C.dim });
    TX(g, 515, 354, "one shape, every scale.", { "font-size": 12, fill: C.dim });
    TX(g, 515, 412, "l2 version: h ≥ 3, init = 5×5 tiling", { "font-size": 12, fill: C.dim });
    strip(g, 462, "A square maximizes the full s×s filters each pixel can reach", C.teal);
  });

  /* ============ Scene 4: shape matters (Table 1 ablation) ============ */
  step("Shape matters: ablation on ResNet-50, MNIST",
    "ε = 0.05, 10,000 queries — queries until misclassification.", function (g) {
    var rows = [
      ["random, signs·h², vert. stripes", 401, C.grey],
      ["random, signs·h², uniform", 393, C.grey],
      ["random, constant, vertical", 339, C.grey],
      ["square, signs·h², vert. stripes", 153, C.sub],
      ["rectangle, constant, vert.", 93, C.blue],
      ["square, constant, uniform", 91, C.blue],
      ["square, constant, vert. stripes", 73, C.teal]
    ];
    var y = 138;
    for (var i = 0; i < rows.length; i++) {
      TX(g, 60, y + 13, rows[i][0], { "font-size": 12.5, fill: i === 6 ? C.ink : C.sub, "font-weight": i === 6 ? 700 : 400 });
      hbar(g, 340, y, 420, rows[i][1] / 420, rows[i][2], String(rows[i][1]));
      y += 34;
    }
    TX(g, 60, y + 16, "queries to fool ResNet-50 (Table 1). The square is the whole story: 401 → 73.", { "font-size": 12.5, fill: C.dim });
    strip(g, 462, "Square + constant sign + stripes: 5.5x fewer queries than the random baseline", C.teal);
  });
  /* ============ Scene 5: query efficiency on ImageNet (Table 2) ============ */
  step("ImageNet: 3x fewer queries, failures nearly vanish",
    "Untargeted l∞ attacks on three ImageNet models, 10,000-query limit.", function (g) {
    var rows = [
      ["Bandits", 727, C.grey],
      ["DFO – Diag. CMA", 417, C.grey],
      ["DFO – CMA", 270, C.sub],
      ["SignHunter", 129, C.blue],
      ["Square Attack", 73, C.teal]
    ];
    var y = 132;
    for (var i = 0; i < rows.length; i++) {
      TX(g, 60, y + 13, rows[i][0], { "font-size": 12.5, fill: i === 4 ? C.ink : C.sub, "font-weight": i === 4 ? 700 : 400 });
      hbar(g, 330, y, 420, rows[i][1] / 750, rows[i][2], rows[i][1] + " queries");
      y += 36;
    }
    S("line", { x1: 60, y1: y - 10, x2: 900, y2: y - 10, stroke: C.line }, g);
    TX(g, 60, y + 12, "Avg. queries on ResNet-50 (Table 2). On Inception v3: 957 → 197.", { "font-size": 12.5, fill: C.dim });
    TX(g, 60, y + 32, "Failure rates over the three models: Square 0.3/0.0/0.0 vs SignHunter 1.0/0.1/0.3.", { "font-size": 12.5, fill: C.dim });
    TX(g, 60, y + 52, "Median on ResNet-50: 11 queries — one query is often enough.", { "font-size": 12.5, fill: C.dim });
    strip(g, 462, "1.8x–3x fewer queries than the best rival — and the failures nearly vanish", C.teal);
  });

  /* ============ Scene 6: headline — gradient masking was an artifact ============ */
  step("The headline: masking inflated every robustness number",
    "MNIST, Madry's l∞-trained model, l2 threat model, ε2 = 2.0/2.5/3.0.", function (g) {
    card(g, 45, 126, 420, 310, C.orange);
    TX(g, 60, 152, "WHAT WHITE-BOX PGD REPORTED", { "font-size": 12.5, "font-weight": 700, fill: C.orange });
    TX(g, 60, 180, "robust accuracy, ε2 = 2.0 / 2.5 / 3.0:", { "font-size": 12, fill: C.dim });
    var w1 = [["PGD, 1 restart", 79.6, 69.2, 57.6], ["PGD, 10 restarts", 67.4, 51.3, 29.8], ["PGD, 100 restarts", 59.8, 36.0, 12.7], ["SignHunter (black-box)", 95.9, 94.9, 93.8]];
    var yy = 204;
    for (var i = 0; i < w1.length; i++) {
      TX(g, 60, yy + 13, w1[i][0], { "font-size": 12.5, fill: i === 3 ? C.sub : C.ink });
      TX(g, 235, yy + 13, w1[i][1].toFixed(1), { "font-size": 12.5, fill: C.orange });
      TX(g, 300, yy + 13, w1[i][2].toFixed(1), { "font-size": 12.5, fill: C.orange });
      TX(g, 365, yy + 13, w1[i][3].toFixed(1), { "font-size": 12.5, fill: C.orange });
      yy += 30;
    }
    TX(g, 60, yy + 16, "Gradient masking hides the attack: 100", { "font-size": 12, fill: C.dim });
    TX(g, 60, yy + 34, "restarts of PGD still report 12.7%.", { "font-size": 12, fill: C.dim });

    card(g, 535, 126, 380, 310, C.teal);
    TX(g, 550, 152, "SQUARE ATTACK: THE TRUTH", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    TX(g, 550, 180, "one run, 10k queries, no masking:", { "font-size": 12, fill: C.dim });
    TX(g, 550, 212, "16.7 / 2.4 / 0.6 %", { "font-size": 17, "font-weight": 700, fill: C.teal });
    TX(g, 550, 234, "robust accuracy remaining", { "font-size": 12, fill: C.dim });
    S("line", { x1: 550, y1: 254, x2: 900, y2: 254, stroke: C.line }, g);
    TX(g, 550, 280, "MNIST l∞, ε = 0.3: new SOTA 92.58%", { "font-size": 12, fill: C.ink });
    TX(g, 550, 300, "on the TRADES model (claimed 93.33%).", { "font-size": 12, fill: C.ink });
    TX(g, 550, 330, "Obfuscation defenses (Table 12):", { "font-size": 12, fill: C.dim });
    TX(g, 550, 350, "ImageNet 76.1% → 0.4%, CIFAR 88.4% → 15.8%.", { "font-size": 12, fill: C.dim });
    strip(g, 462, "3x fewer queries — and beats white-box PGD on masked models", C.teal);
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
    TX(svg, 40, 54, "Square Attack: Adversarial Examples from Random Squares", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Andriushchenko et al. — ECCV 2019 — random squares at the ball corners, 3x fewer queries", { "font-size": 17, fill: C.sub });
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