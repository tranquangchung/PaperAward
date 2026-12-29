/* CLIP SCALING LAWS - animation.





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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }


  function F(t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); }
  function O(el, v) { el.setAttribute("opacity", v); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }
  function bar(g, x, base, w, h, col) {
    return S("rect", { x: x, y: base - h, width: w, height: h, rx: 4, fill: col }, g);
  }
  function poly(g, pts, col, w) {
    return S("polyline", { points: pts, fill: "none", stroke: col, "stroke-width": w || 2.4 }, g);
  }
  function dash(g, x1, y1, x2, y2, col) {
    return S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 1.6,
      "stroke-dasharray": "5 4" }, g);
  }
  function cdot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

  /* ---------- scene 1: the private-systems wall ---------- */
  step("Scaling laws for language were public; for vision-language, the best systems were sealed. Every number to beat came from private data, private code, private compute.",
    "ALIGN, BASIC, LiT, CoCa: ~85-86% ImageNet, none reproducible. This paper rebuilds the whole stack from open parts.", function (g) {
    box(g, 60, 130, 380, 210, C.line);
    txt(g, 80, 160, "Private recipes (2021-22)", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    var rows = [["ALIGN", "Google, 8B noisy pairs"], ["BASIC", "Google, scaled up ALIGN"], ["LiT", "Google, frozen backbone"], ["CoCa", "OpenAI-ish recipe, JFT"]];
    for (var i = 0; i < rows.length; i++) {
      txt(g, 80, 192 + i * 32, rows[i][0], { "font-size": 12, fill: C.sub, "font-weight": 700 });
      txt(g, 170, 192 + i * 32, rows[i][1], { "font-size": 11, fill: C.dim });
    }
    txt(g, 80, 322, "85-86% ImageNet - nobody can check", { "font-size": 11.5, fill: C.red });
    box(g, 520, 130, 380, 210, C.teal);
    txt(g, 540, 160, "Open parts exist", { "font-size": 13, fill: C.teal, "font-weight": 700 });
    txt(g, 540, 192, "Data: LAION - public web crawl", { "font-size": 11.5, fill: C.sub });
    txt(g, 540, 214, "Code: OpenCLIP - reimplementation", { "font-size": 11.5, fill: C.sub });
    txt(g, 540, 236, "Arch: ViT-B/32 to g/14 - published", { "font-size": 11.5, fill: C.sub });
    txt(g, 540, 266, "Missing: does scale behave the same", { "font-size": 11.5, fill: C.orange });
    txt(g, 540, 284, "when you swap private WIT for public LAION?", { "font-size": 11.5, fill: C.orange });
    var fb = box(g, 230, 368, 500, 56, C.blue);
    txt(g, 250, 392, "This paper: train the grid openly, fit E = beta C^alpha,", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    txt(g, 250, 412, "and release every model + the evaluation workflow.", { "font-size": 12.5, fill: C.sub });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "A scaling law you cannot rerun is an anecdote. Making the data, code and weights public turns the", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "question 'is CLIP special?' into a curve anyone can extend.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 2: the open scale grid ---------- */
  step("The experiment is a grid: 5 ViT encoders x 3 LAION datasets x 3 samples-seen levels, all trained with one recipe on up to 1520 A100s.",
    "Samples seen = epochs axis: 3B / 13B / 34B. Global batch 86-88K, the InfoNCE score matrix sharded n x N per worker.", function (g) {
    var GX = 250, GY = 152, CW = 170, CH = 44;
    var cols = ["LAION-80M", "LAION-400M", "LAION-2B"];
    var rowsN = ["ViT-B/32", "ViT-B/16", "ViT-L/14", "ViT-H/14", "ViT-g/14"];
    txt(g, GX, GY - 44, "data scale  →", { "font-size": 12, fill: C.dim });
    for (var c = 0; c < 3; c++) {
      txt(g, GX + c * CW + 30, GY - 18, cols[c], { "font-size": 11.5, fill: C.sub, "font-weight": 700 });
    }
    for (var r = 0; r < 5; r++) {
      txt(g, 120, GY + r * CH + 24, rowsN[r], { "font-size": 12, fill: r >= 3 ? C.teal : C.ink, "font-weight": 700 });
      for (var c2 = 0; c2 < 3; c2++) {
        var fill = (r >= 3 && c2 === 0) ? C.dim : C.line;
        box(g, GX + c2 * CW, GY + r * CH, CW - 14, CH - 8, fill);
      }
    }
    txt(g, 830, GY + 56, "samples seen", { "font-size": 11.5, fill: C.dim });
    txt(g, 830, GY + 76, "3B / 13B / 34B", { "font-size": 11.5, fill: C.sub, "font-weight": 700 });
    txt(g, 830, GY + 96, "(each cell trained", { "font-size": 10.5, fill: C.dim });
    txt(g, 830, GY + 110, "at all three levels)", { "font-size": 10.5, fill: C.dim });
    var hb = box(g, 120, 380, 780, 46, C.line);
    txt(g, 140, 400, "1520 A100s on JUWELS Booster + Stability AI AWS  |  batch 86-88K (InfoNCE bound: I ≥ log N − L)", { "font-size": 11.5, fill: C.sub, "font-weight": 700 });
    txt(g, 140, 418, "grey cell: H/14 and g/14 measured only at the top data scale, where they were affordable.", { "font-size": 10.5, fill: C.dim });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "Total compute C = GMACs per sample × samples seen collapses model size, data size and epochs onto", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "one axis - so every cell of the grid becomes one point on the scaling plot.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 3: the log-log fit ---------- */
  step("Plot error vs compute on log-log axes, bin the axis, keep the best model per bin - the frontier collapses onto a straight line.",
    "E = beta C^alpha. ImageNet error: LAION alpha = -0.11, WIT alpha = -0.16. WIT starts worse but falls steeper.", function (g) {
    var ox = 90, oy = 380, pw = 420, ph = 230;
    poly(g, ox + "," + oy + " " + (ox + pw) + "," + oy, C.dim, 1.4);
    poly(g, ox + "," + oy + " " + ox + "," + (oy - ph), C.dim, 1.4);
    txt(g, ox + pw - 130, oy + 40, "total compute C (GMAC·samples)", { "font-size": 11, fill: C.dim });
    txt(g, ox - 30, oy - ph + 12, "E %", { "font-size": 11, fill: C.dim });
    function px(t) { return ox + t * pw; }
    function pe(e) { return oy - e / 24 * ph; }
    var wit = [[0.06, 22.5], [0.30, 15.0], [0.55, 10.2], [0.80, 7.0], [0.95, 5.4]];
    var laion = [[0.06, 13.5], [0.30, 11.2], [0.55, 9.6], [0.80, 8.7], [0.95, 8.2]];
    for (var b = 1; b < 5; b++) dash(g, ox + b * pw / 5, oy, ox + b * pw / 5, oy - ph, C.line);
    for (var i = 0; i < wit.length; i++) {
      cdot(g, px(wit[i][0]), pe(wit[i][1]), 4, C.blue);
      cdot(g, px(laion[i][0]), pe(laion[i][1]), 4, C.orange);
    }
    var wp = "", lp = "";
    for (var k = 0; k < wit.length; k++) {
      wp += px(wit[k][0]) + "," + pe(wit[k][1]) + " ";
      lp += px(laion[k][0]) + "," + pe(laion[k][1]) + " ";
    }
    poly(g, wp, C.blue, 2.4);
    poly(g, lp, C.orange, 2.4);
    cdot(g, px(0.72), pe(12.0), 6, C.teal);
    txt(g, px(0.72) - 90, pe(12.0) - 14, "lines cross", { "font-size": 10.5, fill: C.teal });
    var rb = box(g, 580, 130, 340, 290, C.line);
    txt(g, 600, 158, "The fitting procedure", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    txt(g, 600, 186, "1.  C = GMACs/sample × samples seen", { "font-size": 11, fill: C.sub });
    txt(g, 600, 206, "2.  Bin the log-compute axis (dashed)", { "font-size": 11, fill: C.sub });
    txt(g, 600, 226, "3.  Keep the BEST model in each bin -", { "font-size": 11, fill: C.sub });
    txt(g, 614, 244, "bad runs measure luck, not scale", { "font-size": 10.5, fill: C.dim });
    txt(g, 600, 264, "4.  Straight line through the frontier:", { "font-size": 11, fill: C.sub });
    txt(g, 600, 286, "E = beta · C^alpha   (log-log)", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
    txt(g, 600, 314, "Blue  WIT CLIP:   E = 23.18 C^-0.16", { "font-size": 11, fill: C.blue });
    txt(g, 600, 334, "Orange LAION:     E = 5.86 C^-0.11", { "font-size": 11, fill: C.orange });
    txt(g, 600, 362, "Same architectures. Different data.", { "font-size": 11.5, fill: C.ink, "font-weight": 700 });
    txt(g, 600, 382, "The dataset is the scaling variable.", { "font-size": 11.5, fill: C.ink, "font-weight": 700 });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "Error, not accuracy, is what goes linear: a 10× compute increase cuts ImageNet error by ~1.29× at", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "alpha = -0.11 - gains are real but steadily slower as you scale.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 4: the dataset decides the task ---------- */
  step("Same fitted procedure, four tasks - and the ordering flips. Classification scales better on WIT; retrieval scales better on LAION.",
    "Robustness alpha: WIT -0.24 vs LAION -0.13. MS-COCO retrieval: LAION -0.08 vs WIT -0.05. Flickr30K: -0.19 vs -0.10.", function (g) {
    function panel(x0, title, sub, alphaL, alphaW, wy1, wy2, ly1, ly2) {
      box(g, x0, 130, 410, 240, C.line);
      txt(g, x0 + 20, 158, title, { "font-size": 13, fill: C.ink, "font-weight": 700 });
      txt(g, x0 + 20, 176, sub, { "font-size": 10.5, fill: C.dim });
      var ox = x0 + 40, oy = 330, pw = 330, ph = 120;
      poly(g, ox + "," + oy + " " + (ox + pw) + "," + oy, C.dim, 1.2);
      poly(g, ox + "," + oy + " " + ox + "," + (oy - ph), C.dim, 1.2);
      poly(g, ox + "," + (oy - wy1) + " " + (ox + pw) + "," + (oy - wy2), C.blue, 2.2);
      poly(g, ox + "," + (oy - ly1) + " " + (ox + pw) + "," + (oy - ly2), C.orange, 2.2);
      txt(g, ox + 8, oy - wy1 - 8, "WIT", { "font-size": 10.5, fill: C.blue });
      txt(g, ox + 8, oy - ly1 - 8, "LAION", { "font-size": 10.5, fill: C.orange });
      txt(g, x0 + 20, 352, alphaL, { "font-size": 11, fill: C.orange });
      txt(g, x0 + 220, 352, alphaW, { "font-size": 11, fill: C.blue });
    }
    panel(50, "Classification error", "ImageNet top-1 + 4 robustness sets", "-0.11", "-0.16", 100, 30, 60, 44);
    panel(500, "Retrieval error", "MS-COCO R@5 / Flickr30K", "-0.08 vs -0.05", "-0.19 vs -0.10", 70, 48, 95, 20);
    var fb = box(g, 150, 388, 660, 46, C.teal);
    txt(g, 170, 408, "Hypothesis: WIT's curation is ImageNet-like; LAION is CLIP-score filtered, so its", { "font-size": 11.5, fill: C.ink });
    txt(g, 170, 426, "embeddings align better with retrieval queries. Data affinity, not architecture.", { "font-size": 11.5, fill: C.ink });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "Batch-size controls rule out the recipe explanation: 32K→88K moves accuracy 0.2-0.5%, trial variance", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "~0.1%. A flipped exponent ordering can only come from what the models were trained on.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 5: bottlenecks in the grid ---------- */
  step("Where an axis saturates, the other stops paying. The raw grid (Table 19) shows both bottlenecks side by side.",
    "ViT-B/32, ImageNet zero-shot: 400M→2B data gains nothing at 13B samples seen; it gains once samples seen reach 34B.", function (g) {
    var base = 380;
    function accBar(x, acc, col, lab) {
      var h = (acc - 40) * 16;
      S("rect", { x: x, y: base - h, width: 54, height: h, rx: 4, fill: col }, g);
      txt(g, x + 4, base - h - 8, acc.toFixed(2), { "font-size": 11, fill: C.ink, "font-weight": 700 });
      txt(g, x + 6, base + 18, lab, { "font-size": 10.5, fill: C.dim });
    }
    txt(g, 130, 132, "13B samples seen", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    accBar(130, 48.97, C.blue, "400M");
    accBar(210, 48.83, C.blue, "2B");
    txt(g, 118, 205, "no gain (−0.14)", { "font-size": 11, fill: C.red });
    txt(g, 400, 132, "34B samples seen", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    accBar(400, 50.12, C.blue, "400M");
    accBar(480, 52.51, C.teal, "2B");
    txt(g, 545, 190, "+2.39", { "font-size": 11, fill: C.teal, "font-weight": 700 });
    txt(g, 60, 418, "bar heights start at 40% to make the gap visible - axes are not zero-based.", { "font-size": 10.5, fill: C.dim });
    var rb = box(g, 600, 150, 320, 230, C.line);
    txt(g, 620, 178, "Second bottleneck: L/14 retrieval", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    txt(g, 620, 204, "On LAION-400M, 13B→34B samples", { "font-size": 11, fill: C.sub });
    txt(g, 620, 220, "seen barely moves COCO R@5.", { "font-size": 11, fill: C.sub });
    txt(g, 620, 244, "At LAION-2B the same epochs", { "font-size": 11, fill: C.sub });
    txt(g, 620, 260, "gain finally shows up (Table 21).", { "font-size": 11, fill: C.sub });
    txt(g, 620, 288, "Data is exhausted before epochs are:", { "font-size": 11, fill: C.orange });
    txt(g, 620, 304, "the two axes must grow together.", { "font-size": 11, fill: C.orange });
    txt(g, 620, 332, "Controls: pHash dup check ~1% overlap,", { "font-size": 10.5, fill: C.dim });
    txt(g, 620, 346, "removing dups changes accuracy < 0.1%.", { "font-size": 10.5, fill: C.dim });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "A fitted line averages over bottlenecks and hides them. Reading the raw grid next to the fit is how", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "you learn WHERE to spend the next GPU-hour: model, data or epochs.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 6: extrapolate and release ---------- */
  step("The payoff of a scaling law: extend the fitted line into territory nobody has trained, and publish everything.",
    "Predicted at 68B samples seen: H/14 79.73, g/14 80.66, G/14 81.92 ImageNet top-1 - vs 85-86% for private-JFT LiT/CoCa.", function (g) {
    var ox = 90, oy = 380, pw = 420, ph = 240;
    poly(g, ox + "," + oy + " " + (ox + pw) + "," + oy, C.dim, 1.4);
    poly(g, ox + "," + oy + " " + ox + "," + (oy - ph), C.dim, 1.4);
    txt(g, ox + pw - 118, oy + 40, "samples seen (billion)", { "font-size": 11, fill: C.dim });
    txt(g, ox - 34, oy - ph + 12, "acc %", { "font-size": 11, fill: C.dim });
    function px(t) { return ox + t * pw; }
    function pa(a) { return oy - (a - 55) / 30 * ph; }
    dash(g, px(0.62), oy, px(0.62), oy - ph, C.line);
    txt(g, px(0.62) - 46, oy - ph - 6, "34B", { "font-size": 10.5, fill: C.dim });
    var meas = [[0.10, 62.0], [0.28, 66.5], [0.46, 71.1], [0.62, 78.0]];
    for (var i = 0; i < meas.length; i++) cdot(g, px(meas[i][0]), pa(meas[i][1]), 4.5, C.teal);
    var mp = "";
    for (var k = 0; k < meas.length; k++) mp += px(meas[k][0]) + "," + pa(meas[k][1]) + " ";
    poly(g, mp, C.teal, 2.4);
    dash(g, px(0.62), pa(78.0), px(0.98), pa(81.9), C.orange);
    txt(g, px(0.66), pa(80.6) - 8, "extrapolation", { "font-size": 10.5, fill: C.orange });
    cdot(g, px(0.80), pa(79.73), 4.5, C.blue);
    cdot(g, px(0.90), pa(80.66), 4.5, C.blue);
    cdot(g, px(0.98), pa(81.92), 6, C.orange);
    txt(g, px(0.98) - 96, pa(81.92) - 12, "G/14: 81.92 predicted", { "font-size": 11, fill: C.orange, "font-weight": 700 });
    txt(g, px(0.80) - 20, pa(79.73) + 20, "H/14", { "font-size": 10.5, fill: C.blue });
    txt(g, px(0.90) - 16, pa(80.66) + 20, "g/14", { "font-size": 10.5, fill: C.blue });
    var rb = box(g, 600, 130, 320, 290, C.line);
    txt(g, 620, 158, "Predictions at 68B (Table 4)", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    txt(g, 620, 186, "H/14:  79.73  (+1.76)", { "font-size": 11.5, fill: C.sub });
    txt(g, 620, 206, "g/14:  80.66  (+4.0)", { "font-size": 11.5, fill: C.sub });
    txt(g, 620, 226, "G/14:  81.92  (ImageNet)", { "font-size": 11.5, fill: C.orange, "font-weight": 700 });
    txt(g, 620, 246, "COCO R@5:  up to 76.99", { "font-size": 11.5, fill: C.sub });
    txt(g, 620, 274, "For context: LiT 85.2, CoCa 86.1 -", { "font-size": 11, fill: C.dim });
    txt(g, 620, 290, "but trained on private JFT with", { "font-size": 11, fill: C.dim });
    txt(g, 620, 306, "multi-stage recipes.", { "font-size": 11, fill: C.dim });
    txt(g, 620, 334, "Released: all trained models, the", { "font-size": 11, fill: C.teal });
    txt(g, 620, 350, "fitted laws, and the eval workflow.", { "font-size": 11, fill: C.teal });
    txt(g, 620, 374, "Extrapolation caveat: saturation", { "font-size": 10.5, fill: C.dim });
    txt(g, 620, 390, "outside the fitted range is invisible.", { "font-size": 10.5, fill: C.dim });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "The reference point for open vision-language scaling: DataComp, siglip and the OpenCLIP lineage all", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "measure against these laws - and the reproducible recipe is now the community norm.", { "font-size": 12.5, fill: C.sub });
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
    TX(svg, 40, 54, "CLIP SCALING LAWS", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "CVPR 2023: power-law scaling of open CLIP models on LAION-2B - up to 81.9% predicted zero-shot ImageNet", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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