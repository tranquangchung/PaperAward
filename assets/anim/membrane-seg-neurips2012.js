/* membrane-seg-neurips2012.js — animation for "Deep Neural Networks Segment Neuronal Membranes in Electron Microscopy Images"
   — Ciresan, Giusti, Gambardella, Schmidhuber — NIPS 2012.
   5 scenes: data problem -> window transforms -> N4 ladder -> calibrate/average -> headline.
   Engine from spectral-bias. */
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

  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

  /* ================= Scene 1 — the data problem ================= */
  step("Step 1: Connectomics needs every neuron membrane in stacks of electron-microscopy slices - 50-nm sections imaged at 4×4 nm per pixel, 512×512 px each, 30 slices per stack. Membranes are thin dark curves in very noisy tissue, so manual tracing of terapixel-scale data is infeasible. The authors' answer: treat segmentation as pixel classification with a deep convolutional network.",
    "The raw slice is noise to a human; a pattern to a CNN",
    function (g) {
      TX(g, 60, 132, "THE DATA PROBLEM", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      /* left: noisy EM slice */
      var sg = S("g", {}, g);
      S("rect", { x: 60, y: 150, width: 190, height: 190, fill: "#8a8f94", rx: 2 }, sg);
      for (var i = 0; i < 150; i++) {
        var v = 90 + Math.floor(rnd() * 110);
        S("rect", { x: 60 + rnd() * 182, y: 150 + rnd() * 182, width: 3 + rnd() * 7, height: 2 + rnd() * 5, fill: "rgb(" + v + "," + v + "," + (v + 4) + ")", opacity: 0.55 }, sg);
      }
      S("path", { d: "M 60 200 C 110 190 130 230 170 225 S 230 260 250 250", stroke: "#23262a", "stroke-width": 3.5, fill: "none" }, sg);
      S("path", { d: "M 150 150 C 155 190 140 240 165 280 S 175 320 170 340", stroke: "#26292d", "stroke-width": 3, fill: "none" }, sg);
      S("path", { d: "M 60 300 C 100 295 140 310 180 300 S 230 315 250 305", stroke: "#23262a", "stroke-width": 3, fill: "none" }, sg);
      TX(sg, 60, 362, "one ssTEM slice (raw)", { "font-size": 11, fill: C.sub });
      /* arrow to ground truth */
      var ag = S("g", {}, g);
      S("line", { x1: 262, y1: 245, x2: 330, y2: 245, stroke: C.sub, "stroke-width": 1.6 }, ag);
      arrowHead(332, 245, "r", C.sub, ag);
      TX(ag, 268, 232, "annotated", { "font-size": 10.5, fill: C.dim });
      TX(ag, 268, 262, "by hand", { "font-size": 10.5, fill: C.dim });
      /* right: ground truth */
      var gg = S("g", {}, g);
      S("rect", { x: 344, y: 150, width: 190, height: 190, fill: "#e8ebee", rx: 2 }, gg);
      S("path", { d: "M 344 200 C 394 190 414 230 454 225 S 514 260 534 250", stroke: "#111", "stroke-width": 4, fill: "none" }, gg);
      S("path", { d: "M 434 150 C 439 190 424 240 449 280 S 459 320 454 340", stroke: "#111", "stroke-width": 3.5, fill: "none" }, gg);
      S("path", { d: "M 344 300 C 384 295 424 310 464 300 S 514 315 534 305", stroke: "#111", "stroke-width": 3.5, fill: "none" }, gg);
      S("path", { d: "M 470 225 C 480 260 500 280 534 285", stroke: "#111", "stroke-width": 3, fill: "none" }, gg);
      TX(gg, 344, 362, "ground truth: black = membranes", { "font-size": 11, fill: C.sub });
      /* right column: scale cards */
      var cards = [["50 nm", "section thickness"], ["4×4 nm", "pixel size"], ["512×512×30", "train & test stack"], ["2×2×1.5 µm", "volume per stack"]];
      var cg2 = S("g", {}, g);
      cards.forEach(function (cd, i) {
        var y = 150 + i * 52;
        S("rect", { x: 600, y: y, width: 300, height: 42, rx: 6, fill: "#141a21", stroke: C.line, "stroke-width": 1 }, cg2);
        TX(cg2, 614, y + 19, cd[0], { "font-size": 14, "font-weight": 800, fill: C.teal });
        TX(cg2, 614, y + 34, cd[1], { "font-size": 10.5, fill: C.sub });
      });
      TX(cg2, 600, 372, "Drosophila larva ventral nerve cord (ISBI 2012 dataset)", { "font-size": 10.5, fill: C.dim });
      var bot = TX(g, 60, 420, "Manual tracing cannot keep up: imaging throughput is huge, annotation is the bottleneck.", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
      var bot2 = TX(g, 60, 442, "2012 pipelines patched this with hand-crafted features + graph cuts, tuned per dataset.", { "font-size": 11.5, fill: C.sub });
      var all = [sg, ag, gg, cg2, bot, bot2];
      return { update: function (t) { var e = ease(clamp(t, 0, 1)); all.forEach(function (n) { n.setAttribute("opacity", e); }); } };
    });

  /* ================= Scene 2 — window + transforms ================= */
  step("Step 2: Every pixel is classified from a raw square window of side w (65 or 95) centered on it; border windows are completed by mirroring. Two transforms enlarge context for free: foveation blurs the periphery with a disk kernel while the fovea stays sharp, and non-uniform sampling fisheyes the window so it covers more tissue with the same neurons.",
    "Raw pixels in - the convolutional layers learn the features",
    function (g) {
      TX(g, 60, 132, "ONE PIXEL, ONE WINDOW", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      /* left: patch + window + pixel */
      var lg = S("g", {}, g);
      S("rect", { x: 60, y: 150, width: 170, height: 170, fill: "#8a8f94", rx: 2 }, lg);
      for (var i = 0; i < 90; i++) {
        var v = 90 + Math.floor(rnd() * 110);
        S("rect", { x: 60 + rnd() * 162, y: 150 + rnd() * 162, width: 3 + rnd() * 6, height: 2 + rnd() * 4, fill: "rgb(" + v + "," + v + "," + (v + 4) + ")", opacity: 0.5 }, lg);
      }
      S("path", { d: "M 60 210 C 100 205 130 235 165 228 S 210 250 230 244", stroke: "#23262a", "stroke-width": 3.5, fill: "none" }, lg);
      S("rect", { x: 105, y: 185, width: 80, height: 80, fill: "none", stroke: C.blue, "stroke-width": 2 }, lg);
      S("circle", { cx: 145, cy: 225, r: 3.4, fill: C.blue }, lg);
      TX(lg, 152, 220, "p", { "font-size": 11, fill: C.blue, "font-weight": 700 });
      TX(lg, 105, 178, "w", { "font-size": 11, fill: C.blue, "font-weight": 700 });
      TX(lg, 60, 342, "square window, odd w", { "font-size": 11, fill: C.sub });
      /* mirror inset */
      var mg = S("g", {}, g);
      S("rect", { x: 60, y: 360, width: 60, height: 60, fill: "#8a8f94", rx: 2 }, mg);
      S("rect", { x: 120, y: 360, width: 60, height: 60, fill: "none", stroke: C.dim, "stroke-width": 1.4, "stroke-dasharray": "4 3" }, mg);
      S("line", { x1: 120, y1: 360, x2: 120, y2: 420, stroke: C.orange, "stroke-width": 1.6 }, mg);
      TX(mg, 60, 436, "image border mirrored", { "font-size": 10.5, fill: C.dim });
      /* middle: foveation */
      var fg = S("g", {}, g);
      S("rect", { x: 280, y: 150, width: 170, height: 170, fill: "#8a8f94", rx: 2 }, fg);
      S("path", { d: "M 280 210 C 320 205 350 235 385 228 S 430 250 450 244", stroke: "#23262a", "stroke-width": 3.5, fill: "none", opacity: 0.28 }, fg);
      S("path", { d: "M 280 210 C 320 205 350 235 385 228 S 430 250 450 244", stroke: "#23262a", "stroke-width": 4, fill: "none" }, fg);
      S("rect", { x: 280, y: 150, width: 170, height: 170, fill: "none", stroke: C.purple, "stroke-width": 2, opacity: 0.5 }, fg);
      S("circle", { cx: 365, cy: 235, r: 46, fill: "none", stroke: C.purple, "stroke-width": 1.6, "stroke-dasharray": "5 4" }, fg);
      TX(fg, 330, 232, "fovea", { "font-size": 10.5, fill: C.purple, "font-weight": 700 });
      TX(fg, 292, 172, "blurred", { "font-size": 10.5, fill: C.purple });
      TX(fg, 280, 342, "foveation: disk-kernel blur outside", { "font-size": 11, fill: C.sub });
      /* right: fisheye grid */
      var ng = S("g", {}, g);
      S("rect", { x: 500, y: 150, width: 170, height: 170, fill: "#141a21", stroke: C.line, "stroke-width": 1, rx: 2 }, ng);
      var offs = [0, 4, 10, 18, 28, 40, 54, 70, 88, 108, 130, 152, 170];
      offs.forEach(function (o, k) {
        if (o > 0 && o < 170) {
          S("line", { x1: 500 + o, y1: 150, x2: 500 + o, y2: 320, stroke: C.blue, "stroke-width": 0.9, opacity: 0.75 }, ng);
          S("line", { x1: 500, y1: 150 + o, x2: 670, y2: 150 + o, stroke: C.blue, "stroke-width": 0.9, opacity: 0.75 }, ng);
        }
        if (170 - o > 0 && 170 - o < 170 && k > 0) {
          S("line", { x1: 500 + 170 - o, y1: 150, x2: 500 + 170 - o, y2: 320, stroke: C.blue, "stroke-width": 0.9, opacity: 0.75 }, ng);
          S("line", { x1: 500, y1: 150 + 170 - o, x2: 670, y2: 150 + 170 - o, stroke: C.blue, "stroke-width": 0.9, opacity: 0.75 }, ng);
        }
      });
      S("circle", { cx: 585, cy: 235, r: 3, fill: C.teal }, ng);
      TX(ng, 508, 262, "1:1 at center", { "font-size": 10, fill: C.teal });
      TX(ng, 500, 342, "non-uniform sampling: fisheye", { "font-size": 11, fill: C.sub });
      /* right column bullets */
      var bg = S("g", {}, g);
      var bl = [["w = 65 (N1-N3) or 95 (N4)", C.ink], ["mirroring completes border windows", C.sub], ["fovea sharp, periphery defocused", C.sub], ["more tissue, same neuron count", C.sub]];
      bl.forEach(function (b, i) {
        var y = 160 + i * 44;
        S("rect", { x: 710, y: y, width: 210, height: 34, rx: 6, fill: "#141a21", stroke: C.line, "stroke-width": 1 }, bg);
        TX(bg, 722, y + 21, b[0], { "font-size": 10.5, fill: b[1], "font-weight": i === 0 ? 700 : 400 });
      });
      TX(bg, 710, 360, "Fov+Nu = multi-resolution window:", { "font-size": 10.5, fill: C.dim });
      TX(bg, 710, 376, "fine at center, coarse at periphery.", { "font-size": 10.5, fill: C.dim });
      var all = [lg, mg, fg, ng, bg];
      return { update: function (t) { var e = ease(clamp(t, 0, 1)); all.forEach(function (n) { n.setAttribute("opacity", e); }); } };
    });
  /* ================= Scene 3 — the N4 ladder ================= */
  step("Step 3: The window becomes an 11-layer stack for N4 (w=95, Table 1): five convolutional stages of 48 maps with small 4×4/5×5 kernels, four fixed 2×2 max-pool stages shrinking 92→46→21→9→3, then fully connected 200 and a 2-neuron softmax head. Small kernels mean a bigger window simply buys more depth, and max-pooling keeps the strongest local feature at every scale.",
    "Hierarchical features replace hand-crafted ones",
    function (g) {
      TX(g, 60, 132, "N4: ELEVEN LAYERS, ONE PIXEL CLASSIFIER", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var layers = [
        ["input", "95×95", 115, C.blue],
        ["conv 4×4", "48@92²", 112, C.teal],
        ["pool 2×2", "48@46²", 66, C.grey],
        ["conv 5×5", "48@42²", 62, C.teal],
        ["pool 2×2", "48@21²", 41, C.grey],
        ["conv 4×4", "48@18²", 38, C.teal],
        ["pool 2×2", "48@9²", 29, C.grey],
        ["conv 4×4", "48@6²", 26, C.teal],
        ["pool 2×2", "48@3²", 23, C.grey],
        ["FC", "200", 44, C.purple],
        ["softmax", "2", 20, C.teal]
      ];
      var lg = S("g", {}, g);
      layers.forEach(function (L, i) {
        var x = 60 + i * 76;
        var y = 250 - L[2] / 2;
        var isConv = L[0].indexOf("conv") === 0;
        S("rect", { x: x, y: y, width: 56, height: L[2], rx: 4, fill: L[3], opacity: isConv ? 0.22 : (L[3] === C.grey ? 0.75 : 0.5), stroke: L[3], "stroke-width": 1.6 }, lg);
        TX(lg, x + 28, 150, L[0], { "font-size": 9.5, fill: L[3] === C.grey ? C.sub : L[3], "font-weight": 700, "text-anchor": "middle" });
        TX(lg, x + 28, 330, L[1], { "font-size": 9, fill: C.sub, "text-anchor": "middle" });
        if (i < 10) {
          S("line", { x1: x + 58, y1: 250, x2: x + 74, y2: 250, stroke: C.dim, "stroke-width": 1.4 }, lg);
          arrowHead(x + 74, 250, "r", C.dim, lg);
        }
      });
      TX(lg, 60, 356, "layer index grows left → right; box height = spatial extent of the maps", { "font-size": 10.5, fill: C.dim });
      var ng = S("g", {}, g);
      var notes = [
        ["conv: 48 maps, small kernels", "filters learn membrane-like edges from raw pixels"],
        ["max-pool: fixed 2×2", "non-trainable; keeps the strongest local activation"],
        ["head: FC 200 → softmax 2", "output = Pr(p = membrane), per pixel"]
      ];
      notes.forEach(function (n, i) {
        var y = 376 + i * 26;
        TX(ng, 60, y, "· " + n[0] + " — " + n[1], { "font-size": 11, fill: i === 2 ? C.ink : C.sub });
      });
      var all = [lg, ng];
      return { update: function (t) { var e = ease(clamp(t, 0, 1)); all.forEach(function (n) { n.setAttribute("opacity", e); }); } };
    });

  /* ================= Scene 4 — calibrate, average, threshold ================= */
  step("Step 4: Training balanced the classes 50/50 but the test stack is ~20% membrane, so raw scores overestimate: pixels scored 50% are only ~18% truly membrane. A monotone cubic polynomial, least-squares fitted on 2.6M held-out instances (20 train / 10 test slices), recalibrates every net; the four calibrated maps are averaged, median-filtered (r=2) and thresholded. No graph cuts, no problem-specific post-processing.",
    "Calibration + averaging turn scores into clean membranes",
    function (g) {
      TX(g, 60, 132, "FROM SCORES TO SEGMENTATION", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      /* calibration plot */
      var pg = S("g", {}, g);
      S("line", { x1: 80, y1: 320, x2: 260, y2: 320, stroke: C.line, "stroke-width": 1.4 }, pg);
      S("line", { x1: 80, y1: 320, x2: 80, y2: 160, stroke: C.line, "stroke-width": 1.4 }, pg);
      S("line", { x1: 80, y1: 320, x2: 260, y2: 160, stroke: C.dim, "stroke-width": 1.2, "stroke-dasharray": "4 4" }, pg);
      S("path", { d: "M 80 320 C 130 300 180 260 260 175", stroke: C.teal, "stroke-width": 2.4, fill: "none" }, pg);
      S("circle", { cx: 170, cy: 293, r: 4, fill: C.red }, pg);
      TX(pg, 178, 288, "50% score ⇒ ~18% true", { "font-size": 10.5, fill: C.red, "font-weight": 700 });
      TX(pg, 80, 152, "true P(membrane)", { "font-size": 10, fill: C.sub });
      TX(pg, 190, 336, "raw output", { "font-size": 10, fill: C.sub });
      TX(pg, 262, 168, "identity", { "font-size": 9.5, fill: C.dim });
      TX(pg, 80, 356, "monotone cubic, least squares", { "font-size": 10.5, fill: C.dim });
      /* ensemble column */
      var eg = S("g", {}, g);
      var names = ["N1", "N2", "N3", "N4"];
      names.forEach(function (nm, i) {
        var x = 330 + i * 62;
        S("rect", { x: x, y: 160, width: 50, height: 50, fill: "#8a8f94", rx: 3 }, eg);
        for (var k = 0; k < 16; k++) {
          var v = 100 + Math.floor(rnd() * 90);
          S("rect", { x: x + rnd() * 42, y: 160 + rnd() * 42, width: 3 + rnd() * 5, height: 2 + rnd() * 4, fill: "rgb(" + v + "," + v + "," + v + ")", opacity: 0.6 }, eg);
        }
        S("path", { d: "M " + x + " 180 C " + (x + 15) + " 176 " + (x + 30) + " 192 " + (x + 50) + " 186", stroke: "#26292d", "stroke-width": 2.4, fill: "none", opacity: 0.7 }, eg);
        TX(eg, x + 25, 224, nm, { "font-size": 10, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      });
      S("line", { x1: 430, y1: 232, x2: 430, y2: 248, stroke: C.dim, "stroke-width": 1.4 }, eg);
      arrowHead(430, 250, "d", C.dim, eg);
      S("rect", { x: 350, y: 252, width: 160, height: 30, rx: 6, fill: "#141a21", stroke: C.teal, "stroke-width": 1.6 }, eg);
      TX(eg, 430, 271, "average calibrated maps", { "font-size": 10.5, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      S("line", { x1: 430, y1: 284, x2: 430, y2: 298, stroke: C.dim, "stroke-width": 1.4 }, eg);
      arrowHead(430, 300, "d", C.dim, eg);
      S("rect", { x: 350, y: 302, width: 160, height: 30, rx: 6, fill: "#141a21", stroke: C.blue, "stroke-width": 1.6 }, eg);
      TX(eg, 430, 321, "median r=2 + threshold", { "font-size": 10.5, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      S("line", { x1: 512, y1: 317, x2: 528, y2: 317, stroke: C.dim, "stroke-width": 1.4 }, eg);
      arrowHead(530, 317, "r", C.dim, eg);
      /* final clean map */
      var fg = S("g", {}, eg);
      S("rect", { x: 540, y: 272, width: 90, height: 90, fill: "#e8ebee", rx: 3 }, fg);
      S("path", { d: "M 540 300 C 560 296 575 310 595 305 S 620 315 630 310", stroke: "#111", "stroke-width": 3, fill: "none" }, fg);
      S("path", { d: "M 585 272 C 588 295 580 320 592 340 S 596 355 594 362", stroke: "#111", "stroke-width": 2.6, fill: "none" }, fg);
      S("path", { d: "M 540 335 C 565 332 585 340 610 334", stroke: "#111", "stroke-width": 2.4, fill: "none" }, fg);
      TX(fg, 540, 378, "membrane map", { "font-size": 10, fill: C.sub });
      /* right bullets */
      var bg = S("g", {}, g);
      var bl = ["fit on 2.6M held-out instances", "(20 train slices / 10 test slices)", "same cubic calibrates every net", "scoring: 9 thresholds, keep min error", "no graph cuts, no per-dataset tuning"];
      bl.forEach(function (b, i) {
        TX(bg, 700, 170 + i * 30, "· " + b, { "font-size": 11, fill: i === 4 ? C.ink : C.sub, "font-weight": i === 4 ? 700 : 400 });
      });
      TX(bg, 700, 340, "Averaging is free variance reduction:", { "font-size": 10.5, fill: C.dim });
      TX(bg, 700, 356, "rand error 57-68 (single) → 48.", { "font-size": 11, fill: C.teal, "font-weight": 700 });
      var all = [pg, eg, bg];
      return { update: function (t) { var e = ease(clamp(t, 0, 1)); all.forEach(function (n) { n.setAttribute("opacity", e); }); } };
    });

  /* ================= Scene 5 — headline ================= */
  step("Step 5: Headline result on the ISBI 2012 EM Segmentation Challenge (Table 2): rand error 48×10⁻³ beats the best competing algorithm (65) and warping 434×10⁻³ is best among algorithms; pixel error 60×10⁻³ is the only one below the second human observer's 67×10⁻³ - achieved with a generic classifier and no problem-specific post-processing.",
    "A deep pixel classifier out-segmented the 2012 state of the art",
    function (g) {
      TX(g, 60, 132, "RAND ERROR [×10⁻³], LOWER IS BETTER (TABLE 2)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var rows = [
        ["2nd human observer", 27, C.grey],
        ["Our approach", 48, C.teal],
        ["Laptev et al. (1)", 65, C.grey],
        ["Sumbul et al.", 76, C.grey],
        ["Liu et al. (1)", 84, C.grey],
        ["Iftikhar et al.", 230, C.red]
      ];
      var bg = S("g", {}, g);
      rows.forEach(function (r, i) {
        var y = 152 + i * 30;
        TX(bg, 60, y + 13, r[0], { "font-size": 11, fill: r[2] === C.teal ? C.ink : C.sub, "font-weight": r[2] === C.teal ? 700 : 400 });
        var w = r[1] / 230 * 430;
        S("rect", { x: 250, y: y, width: w, height: 17, rx: 3, fill: r[2], opacity: r[2] === C.teal ? 0.95 : 0.6 }, bg);
        TX(bg, 256 + w, y + 13, String(r[1]), { "font-size": 11, fill: r[2] === C.teal ? C.teal : C.sub, "font-weight": 700 });
      });
      TX(bg, 250, 348, "simple thresholding: 445  ·  every algorithm: ≥ 65  ·  humans: 27", { "font-size": 10.5, fill: C.dim });
      /* stat cards */
      var cg = S("g", {}, g);
      var cards = [["48", "rand error - best algorithm"], ["60", "pixel error - beats human 67"], ["434", "warping error - best algorithm"]];
      cards.forEach(function (cd, i) {
        var x = 60 + i * 290;
        S("rect", { x: x, y: 366, width: 270, height: 52, rx: 8, fill: "#141a21", stroke: C.line, "stroke-width": 1 }, cg);
        TX(cg, x + 16, 400, cd[0], { "font-size": 20, "font-weight": 800, fill: C.teal });
        TX(cg, x + 64, 396, cd[1], { "font-size": 10, fill: C.sub });
      });
      var ban = TX(g, 60, 448, "Deep CNN as a generic pixel classifier beat every 2012 pipeline - and a human observer on pixel error.", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
      var all = [bg, cg, ban];
      return { update: function (t) { var e = ease(clamp(t, 0, 1)); all.forEach(function (n) { n.setAttribute("opacity", e); }); } };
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
    TX(svg, 40, 54, "DNNs Segment Neuronal Membranes in EM Images", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Ciresan, Giusti, Gambardella, Schmidhuber — ISBI 2012 EM Segmentation Challenge winner", { "font-size": 17, fill: C.sub });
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