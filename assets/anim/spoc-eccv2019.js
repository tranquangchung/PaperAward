/* SPOS: SINGLE PATH ONE-SHOT NEURAL ARCHITECTURE SEARCH - animation.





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


  C.green = "#39d98a";
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function note(g, l1, l2) {
    box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, l1, { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, l2, { "font-size": 12.5, fill: C.sub });
  }
  function bar(g, x, base, w, h, col) {
    return S("rect", { x: x, y: base - h, width: w, height: h, rx: 4, fill: col }, g);
  }

  /* ---------- scene 1: the paradigm - train once, search forever ---------- */
  step("One-shot NAS trains a supernet once, then searches architectures without retraining. The old ways to fill the first stage were fragile; SPOS drops nothing.",
    "Three ways to use a supernet. DARTS couples everything; path dropout couples weights; SPOS drops nothing.", function (g) {
    box(g, 40, 110, 275, 190, C.line);
    txt(g, 177, 136, "DARTS: joint bi-level", { "font-size": 13, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 60, 164, "train theta + W together", { "font-size": 11, fill: C.dim });
    txt(g, 60, 184, "Eq. 3: argmin L(N(A(theta), W))", { "font-size": 11, fill: C.dim });
    txt(g, 60, 212, "costly, unstable, one run", { "font-size": 11, fill: C.dim });
    txt(g, 60, 232, "per constraint", { "font-size": 11, fill: C.dim });
    box(g, 343, 110, 275, 190, C.line);
    txt(g, 480, 136, "path dropout (prior one-shot)", { "font-size": 13, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 363, 164, "skip edges randomly each step", { "font-size": 11, fill: C.dim });
    txt(g, 363, 184, "sensitive to drop rate (Fig. 1)", { "font-size": 11, fill: C.dim });
    txt(g, 363, 212, "every weight shared by", { "font-size": 11, fill: C.dim });
    txt(g, 363, 232, "exponentially many paths", { "font-size": 11, fill: C.dim });
    box(g, 646, 110, 275, 190, C.green, "#12241c");
    txt(g, 783, 136, "SPOS: single path", { "font-size": 13, fill: C.green, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 666, 164, "sample ONE full path / batch", { "font-size": 11, fill: C.sub });
    txt(g, 666, 184, "uniform over the space", { "font-size": 11, fill: C.sub });
    txt(g, 666, 212, "weights DECOUPLED - each", { "font-size": 11, fill: C.sub });
    txt(g, 666, 232, "updates only its own paths", { "font-size": 11, fill: C.sub });
    box(g, 40, 330, 881, 88, C.teal);
    txt(g, 60, 358, "phase 1: train supernet", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
    txt(g, 60, 380, "120 epochs, batch 1024, sampled paths only -> frozen W_A", { "font-size": 11.5, fill: C.sub });
    txt(g, 490, 358, "phase 2: search", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
    txt(g, 490, 380, "50 candidates x 1 epoch each, evolve  ->  a*, retrain from scratch (240 ep)", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 404, "Eq. 8:  W_A = argmin_W  E_{a ~ Uniform} [ L_train( N(a, W(a)) ) ]        Eq. 7:  a* = argmax_a ACC_val( N(a, W_A(a)) )", { "font-size": 12, fill: C.ink });
    return { update: function () {} };
  });

  /* ---------- scene 2: Fig. 1 - drop nothing ---------- */
  step("The paper's key measurement: validation accuracy during supernet training for every path-dropout rate - and for dropping nothing at all.",
    "Fig. 1: validation top-1 accuracy vs training iterations (CIFAR-style toy supernet). Single path dominates.", function (g) {
    var X0 = 120, Y0 = 420, X1 = 880, Y1 = 120;
    arrow(g, X0, Y0, X1 + 20, Y0, C.sub);
    arrow(g, X0, Y0, X0, Y1 - 10, C.sub);
    for (var t = 1; t <= 5; t++) {
      txt(g, X0 + t * 145, Y0 + 20, (t * 30000).toLocaleString("en-US"), { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    }
    txt(g, 500, Y0 + 40, "training iters", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    for (var a = 1; a <= 6; a++) {
      txt(g, X0 - 12, Y0 - a * 48 + 4, (a * 10) + "%", { "font-size": 10.5, fill: C.dim, "text-anchor": "end" });
    }
    function curve(pts, col, wdt, dash) {
      var p = pts.map(function (v, i) { return (X0 + i * 145) + "," + (Y0 - v * 4.8); }).join(" ");
      return S("polyline", { points: p, fill: "none", stroke: col, "stroke-width": wdt,
        "stroke-dasharray": dash || "none", "stroke-linejoin": "round" }, g);
    }
    curve([0.5, 1.5, 2.5, 3, 3.2, 3.4, 3.3], "#5aa7f0", 2);
    curve([1, 4, 7, 9.5, 11, 11.5, 11], "#f5a623", 2);
    curve([1.5, 8, 15, 19.5, 21.5, 22, 22], "#39d98a", 2);
    curve([2, 17, 29, 37, 41, 43, 44], "#f4587a", 2);
    curve([1, 9, 24, 37, 48, 55, 58], C.purple, 3);
    txt(g, 700, 140, "single path", { "font-size": 12, fill: C.purple, "font-weight": 700 });
    txt(g, 700, 160, "drop 0.5", { "font-size": 11, fill: C.red });
    txt(g, 700, 178, "drop 0.1", { "font-size": 11, fill: C.green });
    txt(g, 700, 196, "drop 0.05", { "font-size": 11, fill: C.orange });
    txt(g, 700, 214, "drop 0.01", { "font-size": 11, fill: C.blue });
    note(g, "Drop rate 1.0 (single path) reaches ~65% val acc; every dropout rate plateaus far lower (0.01: ~2%).",
      "More dropping = more weight coupling = worse fidelity for every architecture the supernet contains.");
    return { update: function () {} };
  });

  /* ---------- scene 3: choice blocks (Fig. 3) ---------- */
  step("The supernet is a stack of choice blocks. SPOS adds two novel blocks: channel-count search by weight slicing, and mixed-precision quantization search.",
    "Fig. 3: (a) one choice per block = one path. (b) slice preallocated max weights. (c) sample feature/weight bit widths.", function (g) {
    box(g, 40, 110, 250, 320, C.line);
    txt(g, 165, 136, "(a) single-path supernet", { "font-size": 12, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
    for (var b = 0; b < 3; b++) {
      var by = 160 + b * 84;
      S("rect", { x: 90, y: by, width: 150, height: 44, rx: 7, fill: "#3a2417", stroke: C.orange, "stroke-width": 1.5 }, g);
      txt(g, 165, by + 27, "Choice Block", { "font-size": 11.5, fill: C.orange, "text-anchor": "middle" });
      var ch = [0, 1, 2][b];
      S("circle", { cx: 165, cy: by - 14, r: 5, fill: C.purple }, g);
      S("line", { x1: 165, y1: by - 9, x2: 165, y2: by, stroke: C.purple, "stroke-width": 2 }, g);
      S("line", { x1: 165, y1: by + 44, x2: 165, y2: by + 58, stroke: C.purple, "stroke-width": 2 }, g);
      txt(g, 252, by + 27, "choice " + (ch + 1), { "font-size": 9.5, fill: C.purple });
    }
    S("line", { x1: 165, y1: 396, x2: 165, y2: 412, stroke: C.purple, "stroke-width": 2 }, g);
    txt(g, 165, 424, "one path = 20 sampled choices", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    box(g, 310, 110, 300, 320, C.line);
    txt(g, 460, 136, "(b) channel-number search", { "font-size": 12, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
    S("rect", { x: 350, y: 165, width: 130, height: 110, rx: 6, fill: "#16222e", stroke: C.blue, "stroke-width": 1.5 }, g);
    S("rect", { x: 350, y: 165, width: 84, height: 66, rx: 4, fill: "#22405c", stroke: C.teal, "stroke-width": 2 }, g);
    txt(g, 415, 296, "max weights", { "font-size": 10, fill: C.blue, "text-anchor": "middle" });
    txt(g, 415, 312, "(max_c_out, max_c_in, k)", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 500, 220, 540, 220, C.sub);
    txt(g, 520, 200, "slice", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    S("rect", { x: 380, y: 180, width: 70, height: 52, rx: 4, fill: "none", stroke: C.green, "stroke-width": 2, "stroke-dasharray": "4 4" }, g);
    txt(g, 460, 340, "W[:c_out, :c_in, :]", { "font-size": 11.5, fill: C.green, "text-anchor": "middle", "font-weight": 700 });
    txt(g, 460, 362, "c_out, c_in sampled per batch;", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    txt(g, 460, 380, "mid-channels 0.2x-1.6x searched,", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    txt(g, 460, 398, "no extra parameters", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    box(g, 630, 110, 290, 320, C.line);
    txt(g, 775, 136, "(c) quantization search", { "font-size": 12, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
    S("rect", { x: 655, y: 185, width: 110, height: 40, rx: 7, fill: "#152a22", stroke: C.green, "stroke-width": 1.5 }, g);
    txt(g, 710, 210, "Conv Layer", { "font-size": 11, fill: C.green, "text-anchor": "middle" });
    S("rect", { x: 800, y: 185, width: 95, height: 40, rx: 7, fill: "#3a2417", stroke: C.orange, "stroke-width": 1.5 }, g);
    txt(g, 847, 210, "Quantizer", { "font-size": 11, fill: C.orange, "text-anchor": "middle" });
    arrow(g, 797, 205, 770, 205, C.sub);
    S("rect", { x: 655, y: 255, width: 110, height: 34, rx: 7, fill: "none", stroke: C.dim, "stroke-width": 1.2, "stroke-dasharray": "4 4" }, g);
    txt(g, 710, 277, "feature bits", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 710, 252, 710, 230, C.dim);
    S("rect", { x: 800, y: 255, width: 95, height: 34, rx: 7, fill: "none", stroke: C.dim, "stroke-width": 1.2, "stroke-dasharray": "4 4" }, g);
    txt(g, 847, 277, "weight bits", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 847, 252, 847, 230, C.dim);
    txt(g, 775, 330, "bit pairs sampled from", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    txt(g, 775, 350, "{(1,2),(2,2),(1,4),(2,4),(3,4),(4,4)}", { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
    txt(g, 775, 380, "space (3 x 6)^N on ResNet-18/34", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    note(g, "20 choice blocks x 4 candidates = 4^20 architectures, all single paths - the structural price of decoupling.",
      "Channel and quantization blocks reuse the same uniform-sampling machinery; only the choice encoding changes.");
    return { update: function () {} };
  });

  /* ---------- scene 4: evolutionary search (Algorithm 1) ---------- */
  step("Search never retrains an architecture: each candidate inherits supernet weights, runs one training epoch, and is scored by validation accuracy.",
    "Algorithm 1: P=50, top-k=10, crossover n=25, mutation m=25 (p=0.1), T=20 generations. Search: <1 GPU-day.", function (g) {
    box(g, 40, 110, 430, 320, C.line);
    txt(g, 255, 136, "evolution loop (frozen W_A)", { "font-size": 12, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
    box(g, 70, 160, 150, 56, C.teal);
    txt(g, 145, 184, "population", { "font-size": 11.5, fill: C.teal, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 145, 202, "P = 50 paths", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 224, 188, 280, 188, C.sub);
    box(g, 284, 160, 156, 56, C.blue);
    txt(g, 362, 184, "score each", { "font-size": 11.5, fill: C.blue, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 362, 202, "1 epoch -> ACC_val", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 362, 220, 362, 250, C.sub);
    box(g, 284, 254, 156, 56, C.blue);
    txt(g, 362, 278, "keep top-k = 10", { "font-size": 11.5, fill: C.blue, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 362, 296, "Eq. 7, inference-only", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 280, 282, 224, 282, C.sub);
    arrow(g, 145, 250, 145, 220, C.sub);
    box(g, 70, 330, 370, 72, C.orange);
    txt(g, 255, 352, "crossover n = 25  +  mutation m = 25", { "font-size": 11, fill: C.orange, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 255, 372, "per-block mutation prob 0.1; repeat T = 20", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    txt(g, 255, 390, "best a* satisfies the FLOPs / latency budget", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    box(g, 490, 110, 430, 320, C.line);
    txt(g, 705, 136, "Fig. 2: evolution beats random search", { "font-size": 12, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
    var gx = 530, gy = 400, gw = 360, gh = 220;
    arrow(g, gx, gy, gx + gw, gy, C.sub);
    arrow(g, gx, gy, gx, gy - gh, C.sub);
    txt(g, 710, gy + 36, "generation", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    txt(g, gx - 46, gy - 100, "top-1 %", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    for (var i = 1; i <= 20; i += 2) {
      txt(g, gx + i * 17, gy + 16, i, { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
    }
    var rnd = [68.21, 68.15, 68.27, 68.31, 68.24, 68.3, 68.28, 68.31, 68.29, 68.3];
    for (var j = 0; j < 10; j++) {
      S("path", { d: "M " + (gx + (j * 2 + 1) * 17 - 4) + " " + (gy - (rnd[j] - 67.8) * 200 - 4) +
        " l 8 8 M " + (gx + (j * 2 + 1) * 17 + 4) + " " + (gy - (rnd[j] - 67.8) * 200 - 4) +
        " l -8 8", stroke: C.green, "stroke-width": 1.6, fill: "none" }, g);
    }
    var evo = [67.95, 68.1, 68.25, 68.4, 68.5, 68.58, 68.62, 68.65, 68.68, 68.7];
    for (var k = 0; k < 10; k++) {
      S("circle", { cx: gx + (k * 2 + 1) * 17, cy: gy - (evo[k] - 67.8) * 200, r: 3.4, fill: C.orange }, g);
    }
    txt(g, 830, 170, "evolution", { "font-size": 10.5, fill: C.orange });
    txt(g, 830, 188, "random", { "font-size": 10.5, fill: C.green });
    note(g, "68.7% vs 68.3% in 20 generations - the optimizer matters even with a cheap oracle (random search:",
      "73.8 vs 74.3 in Table 3). Scoring a candidate ~ one epoch; the whole search costs <1 GPU-day (Table 7).");
    return { update: function () {} };
  });

  /* ---------- scene 5: same space, same latency - SPOC wins ---------- */
  step("Inside FBNet's and ProxylessNAS's own search space (21 blocks x 7 choices) and their latency budgets, one SPOS supernet matches or beats both.",
    "Table 5: ImageNet top-1 acc, Titan XP batch 32. Taller = better; grey = baseline, green = SPOS at same latency.", function (g) {
    var rows = [["FBNet-A", 13, 73.0, 73.3], ["FBNet-B", 17, 74.1, 74.8], ["FBNet-C", 19, 74.9, 75.1],
                ["Proxyless-R", 17, 74.2, 74.8], ["Proxyless-GPU", 22, 74.7, 75.3]];
    var base = 400, sc = function (v) { return (v - 72.5) / 3.0 * 240; };
    S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 5" }, g);
    for (var i = 0; i < rows.length; i++) {
      var x = 90 + i * 168, r = rows[i];
      bar(g, x, base, 52, sc(r[2]), "#3a4754");
      bar(g, x + 60, base, 52, sc(r[3]), C.green);
      txt(g, x + 26, base - sc(r[2]) - 8, r[2].toFixed(1), { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      txt(g, x + 86, base - sc(r[3]) - 8, r[3].toFixed(1), { "font-size": 11.5, fill: C.green, "text-anchor": "middle", "font-weight": 700 });
      txt(g, x + 56, base + 20, r[0], { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
      txt(g, x + 56, base + 38, r[1] + " ms", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    }
    note(g, "All five architectures come from ONE trained supernet - constraints are applied at search time (Eq. 5).",
      "ProxylessNAS and FBNet each needed a fresh supernet per constraint; SPOS reuses the same W_A for all.");
    return { update: function () {} };
  });

  /* ---------- scene 6: cost, quantization, and the honest limit ---------- */
  step("The bill of materials: 29 GPU-days total with search under one day, the same recipe quantizes ResNets better than DNAS - and rankings stay only partly trustworthy.",
    "Left: Table 7 GPU-days. Middle: Table 6 ResNet-34. Right: Table 8 correlation - the limitation.", function (g) {
    box(g, 40, 110, 280, 320, C.line);
    txt(g, 180, 134, "cost (Table 7, Gds)", { "font-size": 12, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
    var cost = [["Proxyless", 31, "#3a4754"], ["FBNet", 36, "#3a4754"], ["SPOS", 29, C.green]];
    var cbase = 360, csc = function (v) { return v / 36 * 190; };
    for (var i = 0; i < 3; i++) {
      var x = 75 + i * 85;
      bar(g, x, cbase, 55, csc(cost[i][1]), cost[i][2]);
      txt(g, x + 27, cbase - csc(cost[i][1]) - 8, cost[i][1], { "font-size": 11.5, fill: cost[i][2] === C.green ? C.green : C.dim, "text-anchor": "middle", "font-weight": 700 });
      txt(g, x + 27, cbase + 18, cost[i][0], { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
    }
    txt(g, 180, 408, "SPOS: 12 train + <1 search + 16 retrain", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    box(g, 340, 110, 300, 320, C.line);
    txt(g, 490, 134, "quantization (Table 6, R34)", { "font-size": 12, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
    var q = [["uniform", 72.5, 73.5], ["DNAS", 73.2, 74.0], ["ours", 73.9, 74.6]];
    var qbase = 390, qsc = function (v) { return (v - 71.5) / 3.5 * 170; };
    var qcol = ["#3a4754", "#5aa7f0", C.green];
    for (var j = 0; j < 3; j++) {
      var x2 = 368 + j * 92;
      bar(g, x2, qbase, 36, qsc(q[j][1]), qcol[j]);
      bar(g, x2 + 42, qbase, 36, qsc(q[j][2]), qcol[j]);
      txt(g, x2 + 18, qbase - qsc(q[j][1]) - 6, q[j][1].toFixed(1), { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      txt(g, x2 + 60, qbase - qsc(q[j][2]) - 6, q[j][2].toFixed(1), { "font-size": 10, fill: j === 2 ? C.green : C.dim, "text-anchor": "middle", "font-weight": j === 2 ? 700 : 400 });
      txt(g, x2 + 39, qbase + 16, q[j][0], { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
    }
    txt(g, 490, 425, "left bar 3W3A, right bar 4W4A", { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
    box(g, 660, 110, 260, 320, C.line);
    txt(g, 790, 134, "correlation (Table 8)", { "font-size": 12, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 790, 170, "Kendall tau, supernet vs real", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    txt(g, 790, 190, "ranking on NAS-Bench-201", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    var tau = [["CIFAR-10", 0.64], ["CIFAR-100", 0.59], ["IN-16-120", 0.55]];
    for (var t2 = 0; t2 < 3; t2++) {
      var y3 = 224 + t2 * 46;
      txt(g, 690, y3 + 12, tau[t2][0], { "font-size": 10.5, fill: C.sub });
      bar(g, 800, y3 + 16, tau[t2][1] / 0.7 * 90, 14, C.teal);
      txt(g, 800 + tau[t2][1] / 0.7 * 90 + 8, y3 + 14, tau[t2][1].toFixed(2), { "font-size": 10.5, fill: C.teal });
    }
    txt(g, 790, 380, "random search = 0.00", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    txt(g, 790, 400, "informative, not perfect", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    note(g, "Honest limit: tau ~0.55-0.64 means SPOS finds near-best architectures, not provably the best -",
      "retrain the top few candidates; simpler spaces correlate better. That is the price of a cheap oracle.");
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
    TX(svg, 40, 54, "SPOS: SINGLE PATH ONE-SHOT NEURAL ARCHITECTURE SEARCH", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ECCV 2019: no path dropout - uniform single-path sampling; inference-only search under 1 GPU-day", { "font-size": 16, fill: C.sub });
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