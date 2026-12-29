/* MEMAE: MEMORIZING NORMALITY FOR ANOMALY DETECTION - animation.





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

  /* ---------- scene 1: the failure of plain autoencoders ---------- */
  step("Reconstruction-based detectors assume anomalies reconstruct poorly - but a strong autoencoder 'generalizes' so well it rebuilds anomalies too, and misses them.",
    "Too-good decoders erase the very error signal anomaly detection lives on.", function (g) {
    box(g, 40, 118, 420, 168, C.red);
    txt(g, 58, 142, "plain autoencoder (trained on normals)", { "font-size": 13, fill: C.red, "font-weight": 700 });
    txt(g, 76, 196, "9", { "font-size": 30, fill: C.text, "font-weight": 700 });
    txt(g, 130, 186, "->", { "font-size": 16, fill: C.dim });
    txt(g, 160, 196, "9", { "font-size": 30, fill: C.text, "font-weight": 700 });
    txt(g, 214, 186, "->", { "font-size": 16, fill: C.dim });
    S("rect", { x: 244, y: 168, width: 96, height: 36, rx: 5, fill: "#241a1a", stroke: C.red }, g);
    txt(g, 256, 191, "e = 0.12", { "font-size": 13, fill: C.red, "font-weight": 700 });
    txt(g, 58, 232, "anomalous input '9' reconstructed faithfully;", { "font-size": 11, fill: C.sub });
    txt(g, 58, 248, "error stays low  ->  anomaly slips through.", { "font-size": 11, fill: C.dim });
    box(g, 500, 118, 420, 168, C.blue);
    txt(g, 518, 142, "the assumption that breaks", { "font-size": 13, fill: C.blue, "font-weight": 700 });
    txt(g, 518, 170, "'anomaly error > normal error' holds only", { "font-size": 11, fill: C.sub });
    txt(g, 518, 186, "while the decoder is weak enough to fail", { "font-size": 11, fill: C.sub });
    txt(g, 518, 206, "on unseen patterns. A better decoder makes", { "font-size": 11, fill: C.sub });
    txt(g, 518, 222, "detection worse, not better.", { "font-size": 11, fill: C.orange });
    box(g, 40, 306, 880, 126, C.line);
    txt(g, 60, 332, "what a detector actually needs", { "font-size": 12.5, fill: C.text, "font-weight": 700 });
    txt(g, 60, 356, "1  cap the decoder's reach: reconstructions must come only from normal patterns", { "font-size": 11, fill: C.sub });
    txt(g, 60, 380, "2  keep the encoder/decoder design free - no per-task architecture surgery", { "font-size": 11, fill: C.sub });
    txt(g, 60, 410, "MemAE's answer: sandwich an external memory of normality between encoder and decoder.", { "font-size": 10.5, fill: C.green });
    note(g, "Anomaly detection trains on normal data only; the autoencoder's reconstruction error is the score.",
      "But if the decoder can reconstruct anything, nothing looks anomalous - the signal dies. Freeze what it may rebuild.");
    return { update: function () {} };
  });

  /* ---------- scene 2: MemAE architecture ---------- */
  step("The encoding z becomes a query: softmax attention over cosine similarities retrieves memory rows, hard shrinkage zeroes weak ones, and the decoder only sees that mixture.",
    "z queries memory M; decoder input is a weighted mix of normal prototypes - nothing else.", function (g) {
    S("rect", { x: 40, y: 146, width: 56, height: 56, rx: 3, fill: "#1d2b38", stroke: C.text }, g);
    txt(g, 46, 224, "input x", { "font-size": 10.5, fill: C.sub });
    arrow(g, 100, 174, 134, 174, C.line);
    box(g, 140, 150, 92, 48, C.blue);
    txt(g, 158, 172, "Encoder", { "font-size": 12, fill: C.blue, "font-weight": 700 });
    txt(g, 156, 190, "fe( . )", { "font-size": 10.5, fill: C.sub });
    arrow(g, 236, 174, 268, 174, C.line);
    S("rect", { x: 274, y: 156, width: 40, height: 36, rx: 3, fill: "#241a2a", stroke: C.orange }, g);
    txt(g, 286, 180, "z", { "font-size": 14, fill: C.orange, "font-weight": 700 });
    txt(g, 262, 214, "query", { "font-size": 10, fill: C.orange });
    arrow(g, 318, 174, 350, 174, C.line);
    box(g, 356, 150, 108, 48, C.green);
    txt(g, 366, 170, "Attention", { "font-size": 11.5, fill: C.green, "font-weight": 700 });
    txt(g, 364, 188, "softmax(cos d)", { "font-size": 10, fill: C.sub });
    arrow(g, 468, 174, 500, 174, C.line);
    box(g, 506, 150, 96, 48, C.orange);
    txt(g, 516, 170, "Hard", { "font-size": 11.5, fill: C.orange, "font-weight": 700 });
    txt(g, 514, 188, "shrinkage", { "font-size": 10.5, fill: C.sub });
    arrow(g, 606, 174, 638, 174, C.line);
    S("rect", { x: 644, y: 156, width: 40, height: 36, rx: 3, fill: "#241a2a", stroke: C.orange }, g);
    txt(g, 650, 180, "zh", { "font-size": 13, fill: C.orange, "font-weight": 700 });
    arrow(g, 688, 174, 720, 174, C.line);
    box(g, 726, 150, 92, 48, C.blue);
    txt(g, 742, 172, "Decoder", { "font-size": 12, fill: C.blue, "font-weight": 700 });
    txt(g, 742, 190, "fd( . )", { "font-size": 10.5, fill: C.sub });
    arrow(g, 822, 174, 852, 174, C.line);
    S("rect", { x: 858, y: 152, width: 56, height: 44, rx: 3, fill: "#1d3327", stroke: C.green }, g);
    txt(g, 864, 180, "xhat", { "font-size": 13, fill: C.green, "font-weight": 700 });
    box(g, 356, 240, 300, 66, C.line);
    txt(g, 372, 260, "Memory M  (N slots x C dims)", { "font-size": 11.5, fill: C.text, "font-weight": 700 });
    for (var r = 0; r < 4; r++) {
      S("rect", { x: 372, y: 268 + r * 9, width: 180, height: 6, rx: 2,
        fill: r < 2 ? "#1d3327" : "#1c2530", stroke: r < 2 ? C.green : C.dim, "stroke-width": 0.8 }, g);
    }
    txt(g, 566, 276, "normal", { "font-size": 9.5, fill: C.green });
    txt(g, 566, 290, "prototypes", { "font-size": 9.5, fill: C.dim });
    arrow(g, 410, 198, 410, 238, C.orange);
    arrow(g, 560, 238, 560, 200, C.line);
    txt(g, 40, 336, "zh = sum_i  wh_i . m_i        wh = shrink( softmax( cos_sim(z, M)) )", { "font-size": 13.5, fill: C.green, "font-weight": 700 });
    txt(g, 40, 358, "weights are non-negative and sum to 1; shrinkage zeroes entries below lambda (in [1/N, 3/N]) and renormalizes.", { "font-size": 11, fill: C.sub });
    box(g, 40, 374, 880, 62, C.line);
    txt(g, 60, 398, "plain AE: decoder sees z directly - it can encode anything.   MemAE: decoder sees a mixture of memory rows - normality only.", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 420, "sparse addressing costs one forward pass - no iterative sparse-coding loop at test time.", { "font-size": 10.5, fill: C.dim });
    note(g, "The whole design is one constraint: the decoder's input must be a convex combination of rows learned on normal data.",
      "Everything else - conv nets, 3D convs, FC layers - stays a standard autoencoder.");
    return { update: function () {} };
  });

  /* ---------- scene 3: training - memory learns normality, sparsity bites ---------- */
  step("Training minimizes reconstruction error plus a weight-entropy penalty; memory, encoder, and decoder update jointly, and only addressed slots receive gradients.",
    "One alpha, one pass: entropy shapes sparsity, hard shrinkage enforces it every forward pass.", function (g) {
    box(g, 40, 118, 430, 150, C.line);
    txt(g, 58, 144, "the objective", { "font-size": 12.5, fill: C.text, "font-weight": 700 });
    txt(g, 58, 172, "L = (1/T) sum_t [ ||x_t - xhat_t||^2  +  alpha . E(w_t) ]", { "font-size": 12.5, fill: C.green, "font-weight": 700 });
    txt(g, 58, 196, "E(w) = -sum_i w_i log w_i   (entropy of the addressing weights)", { "font-size": 10.5, fill: C.sub });
    txt(g, 58, 218, "alpha = 0.0002 for every dataset; Adam, lr 1e-4; trained on NORMAL data only.", { "font-size": 10.5, fill: C.sub });
    txt(g, 58, 244, "only slots with non-zero weight get gradients - unused rows stay put.", { "font-size": 10.5, fill: C.orange });
    box(g, 500, 118, 460, 150, C.line);
    txt(g, 518, 140, "weights: before | after", { "font-size": 11.5, fill: C.text, "font-weight": 700 });
    var w0 = [0.34, 0.27, 0.16, 0.11, 0.07, 0.05];
    var w1 = [0.57, 0.43, 0, 0, 0, 0];
    for (var i = 0; i < 6; i++) {
      bar(g, 522 + i * 34, 244, 24, w0[i] * 200, C.dim);
      bar(g, 730 + i * 34, 244, 24, w1[i] * 200, C.green);
    }
    txt(g, 522, 262, "w (softmax)", { "font-size": 9.5, fill: C.dim });
    txt(g, 730, 262, "wh (shrunk, renormalized)", { "font-size": 9.5, fill: C.green });
    S("line", { x1: 514, y1: 244 - 0.12 * 200, x2: 722, y2: 244 - 0.12 * 200, stroke: C.red, "stroke-width": 1.2, "stroke-dasharray": "4 3" }, g);
    txt(g, 664, 216, "lambda", { "font-size": 9.5, fill: C.red });
    box(g, 40, 286, 880, 150, C.line);
    txt(g, 60, 308, "ablation on UCSD-Ped2 (AUC): every sparsity ingredient pays", { "font-size": 12, fill: C.text, "font-weight": 700 });
    txt(g, 60, 328, "shrinkage forces sparse retrieval at test time; entropy loss shapes sparse weights early.", { "font-size": 10.5, fill: C.sub });
    var ab = [["AE", 0.917], ["AE+L1", 0.9286], ["nonSpar", 0.9293], ["-shrink", 0.9324], ["-entropy", 0.9372], ["MemAE", 0.941]];
    var bx = 70;
    for (var j = 0; j < ab.length; j++) {
      var col = j === 5 ? C.green : (j === 0 ? C.dim : C.blue);
      bar(g, bx, 414, 100, (ab[j][1] - 0.90) * 1600, col);
      txt(g, bx + 24, 414 - (ab[j][1] - 0.90) * 1600 - 6, ab[j][1].toFixed(3), { "font-size": 10, fill: C.text, "font-weight": 700 });
      txt(g, bx + 26, 428, ab[j][0], { "font-size": 9.5, fill: C.dim });
      bx += 140;
    }
    note(g, "The memory drifts toward the prototypical normal patterns reconstructions rely on - single slots decode as clean digit strokes.",
      "L1-regularizing the code (AE-L1) does not work: it lacks a mechanism to make anomalies reconstruct badly.");
    return { update: function () {} };
  });

  /* ---------- scene 4: test time - anomalies reconstruct as normals ---------- */
  step("At test time the memory is frozen. A normal input rebuilds cleanly; an anomaly retrieves the nearest normal prototypes and comes back as them - a large error.",
    "The 9 goes in, a 5-ish reconstruction comes out, and the error screams 'anomaly'.", function (g) {
    box(g, 40, 118, 420, 156, C.line);
    txt(g, 58, 142, "normal input", { "font-size": 12.5, fill: C.text, "font-weight": 700 });
    txt(g, 76, 196, "5", { "font-size": 30, fill: C.text, "font-weight": 700 });
    txt(g, 130, 186, "->", { "font-size": 16, fill: C.dim });
    txt(g, 160, 196, "5", { "font-size": 30, fill: C.green, "font-weight": 700 });
    txt(g, 214, 186, "->", { "font-size": 16, fill: C.dim });
    S("rect", { x: 244, y: 168, width: 96, height: 36, rx: 5, fill: "#12261c", stroke: C.green }, g);
    txt(g, 256, 191, "e small", { "font-size": 13, fill: C.green, "font-weight": 700 });
    txt(g, 58, 232, "memory rows match the input's prototypes;", { "font-size": 11, fill: C.sub });
    txt(g, 58, 248, "reconstruction tracks it. Score stays low.", { "font-size": 11, fill: C.dim });
    box(g, 500, 118, 460, 156, C.line);
    txt(g, 518, 142, "anomalous input  (Fig 4: trained on 5s)", { "font-size": 12.5, fill: C.text, "font-weight": 700 });
    txt(g, 536, 196, "9", { "font-size": 30, fill: C.text, "font-weight": 700 });
    txt(g, 590, 186, "->", { "font-size": 16, fill: C.dim });
    txt(g, 620, 196, "5", { "font-size": 30, fill: C.orange, "font-weight": 700 });
    txt(g, 674, 186, "->", { "font-size": 16, fill: C.dim });
    S("rect", { x: 708, y: 168, width: 130, height: 36, rx: 5, fill: "#2a1616", stroke: C.red }, g);
    txt(g, 720, 191, "e large: FLAG", { "font-size": 12.5, fill: C.red, "font-weight": 700 });
    txt(g, 518, 232, "no 9-prototypes exist in memory; the nearest 5-parts", { "font-size": 11, fill: C.sub });
    txt(g, 518, 248, "are retrieved, so the output drifts to a blurry 5.", { "font-size": 11, fill: C.dim });
    box(g, 40, 296, 880, 124, C.line);
    txt(g, 60, 322, "video: score every 16-frame cuboid, normalize per episode", { "font-size": 12, fill: C.text, "font-weight": 700 });
    txt(g, 60, 346, "p_u = 1 - (e_u - min e) / (max e - min e);   p_u near 0 -> abnormal frame", { "font-size": 11.5, fill: C.green });
    txt(g, 60, 370, "the error map localizes the anomaly: on UCSD-Ped2, MemAE highlights the vehicle and bicycle (Fig 6)", { "font-size": 10.5, fill: C.sub });
    txt(g, 60, 390, "while the plain AE reconstructs the anomaly and scatters random errors over pedestrians.", { "font-size": 10.5, fill: C.dim });
    txt(g, 60, 410, "3D-conv encoder on stacked frames; N = 2000 pixel-wise slots -> memory 2000 x 256.", { "font-size": 10.5, fill: C.sub });
    note(g, "Anomalies are not rejected - they are reconstructed as the closest normal pattern. That substitution IS the detection signal.",
      "Memory size barely matters: AUC stays flat from 500 to 3000 slots on UCSD-Ped2 (Fig 7).");
    return { update: function () {} };
  });

  /* ---------- scene 5: results across three tasks ---------- */
  step("MemAE beats the same-capacity AE everywhere: video AUC 0.941, MNIST 0.975, CIFAR-10 0.609, and KDDCUP99 F1 0.964 - at 38 fps with a 4e-4 s overhead.",
    "One memory module, three tasks, no per-task redesign - only the nets change.", function (g) {
    txt(g, 60, 130, "UCSD-Ped2 AUC (higher is better)", { "font-size": 12, fill: C.text, "font-weight": 700 });
    var data = [["AE", 0.917, C.dim], ["nonSpar", 0.929, C.blue], ["MemAE", 0.941, C.green]];
    var base = 300;
    for (var i = 0; i < data.length; i++) {
      var h = (data[i][1] - 0.90) * 2600;
      bar(g, 80 + i * 110, base, 70, h, data[i][2]);
      txt(g, 92 + i * 110, base - h - 8, data[i][1].toFixed(3), { "font-size": 11.5, fill: C.text, "font-weight": 700 });
      txt(g, 86 + i * 110, base + 18, data[i][0], { "font-size": 10, fill: C.sub });
    }
    S("line", { x1: 70, y1: base - (0.954 - 0.90) * 2600, x2: 340, y2: base - (0.954 - 0.90) * 2600, stroke: C.orange, "stroke-width": 1.2, "stroke-dasharray": "4 3" }, g);
    txt(g, 250, base - (0.954 - 0.90) * 2600 - 6, "Frame-Pred 0.954 (non-recon.)", { "font-size": 9, fill: C.orange });
    txt(g, 70, 344, "CUHK 0.833 - best among reconstruction-based.", { "font-size": 10.5, fill: C.dim });
    box(g, 420, 116, 540, 122, C.line);
    txt(g, 438, 140, "beyond video", { "font-size": 11.5, fill: C.text, "font-weight": 700 });
    var chips = [["MNIST", "0.9751", "vs AE 0.9619"], ["CIFAR-10", "0.6088", "vs AE 0.5706"], ["KDDCUP99 F1", "0.9641", "vs DAGMM 0.9369"]];
    var cx = 438;
    for (var j = 0; j < chips.length; j++) {
      txt(g, cx, 168, chips[j][0], { "font-size": 10, fill: C.sub });
      txt(g, cx, 192, chips[j][1], { "font-size": 17, fill: C.green, "font-weight": 700 });
      txt(g, cx, 212, chips[j][2], { "font-size": 9.5, fill: C.dim });
      cx += 176;
    }
    box(g, 420, 254, 540, 96, C.green);
    txt(g, 438, 280, "cheap by construction", { "font-size": 11.5, fill: C.green, "font-weight": 700 });
    txt(g, 438, 304, "38 fps on a GTX 1080 Ti; memory adds 4e-4 s/frame over plain AE.", { "font-size": 10.5, fill: C.sub });
    txt(g, 438, 324, "N = 100 (MNIST), 500 (CIFAR), 2000 (video), 50 (KDD) - all work.", { "font-size": 10.5, fill: C.sub });
    box(g, 40, 384, 380, 44, C.line);
    txt(g, 58, 412, "same design: images, video, cybersecurity vectors", { "font-size": 11, fill: C.sub });
    note(g, "MemAE never claims the best number - Frame-Pred still leads UCSD - but it makes any AE-based detector better.",
      "Takeaway: constrain the decoder to a frozen dictionary of normality, and reconstruction error becomes a sharp anomaly signal again.");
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
    TX(svg, 40, 54, "MEMAE: MEMORIZING NORMALITY FOR ANOMALY DETECTION", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ICCV 2019: frozen memory of normal prototypes - anomalies reconstruct as normal, errors grow", { "font-size": 16, fill: C.sub });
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