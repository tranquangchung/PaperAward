/* refined-part-pooling-eccv2018 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/refined-part-pooling-eccv2018.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 - the problem: global pooling erases where ============ */
  step("Person re-ID retrieves one person across cameras; a global descriptor averages away where each cue sits on the body.",
        "Sec. 1-2 · IDE baseline", function (g) {
      S("rect", { x: 40, y: 116, width: 300, height: 220, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      S("circle", { cx: 120, cy: 168, r: 16, fill: C.sub, opacity: 0 }, g);
      S("rect", { x: 100, y: 188, width: 40, height: 62, rx: 6, fill: C.blue, "fill-opacity": 0.7, opacity: 0 }, g);
      S("rect", { x: 104, y: 254, width: 14, height: 52, rx: 4, fill: C.blue, "fill-opacity": 0.5, opacity: 0 }, g);
      S("rect", { x: 122, y: 254, width: 14, height: 52, rx: 4, fill: C.blue, "fill-opacity": 0.5, opacity: 0 }, g);
      TX(g, 190, 170, "query image", { "font-size": 13, fill: C.sub, opacity: 0 });
      TX(g, 190, 192, "same person,", { "font-size": 13, fill: C.sub, opacity: 0 });
      TX(g, 190, 210, "other cameras", { "font-size": 13, fill: C.sub, opacity: 0 });
      var ar = arrowFn([]);
      ar(352, 226, 428, 226, C.dim, g);
      S("rect", { x: 440, y: 206, width: 190, height: 40, rx: 8, fill: C.grey, "fill-opacity": 0.6, opacity: 0 }, g);
      TX(g, 535, 231, "global descriptor (IDE)", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      S("rect", { x: 660, y: 116, width: 260, height: 220, rx: 10, fill: "#151c24", stroke: C.red, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 680, 146, "Averaging the whole map", { "font-size": 13, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 680, 172, "loses WHERE on the body", { "font-size": 13, fill: C.sub, opacity: 0 });
      TX(g, 680, 192, "a cue occurred. Learned", { "font-size": 13, fill: C.sub, opacity: 0 });
      TX(g, 680, 212, "part models fix this, but", { "font-size": 13, fill: C.sub, opacity: 0 });
      TX(g, 680, 232, "need labels or attention.", { "font-size": 13, fill: C.sub, opacity: 0 });
      TX(g, 680, 268, "This paper: uniform stripes", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 680, 288, "+ one classifier per stripe.", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 });
      S("rect", { x: 40, y: 366, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 394, "PCB: part-based convolutional baseline  ·  RPP: refined part pooling repairs bad stripe assignments.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 442, "Benchmarks: Market-1501 · DukeMTMC-reID · CUHK03 · single-query mode, no re-ranking.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - PCB structure ============ */
  step("PCB: partition T into p = 6 stripes, pool each stripe, and give every stripe its own FC + softmax classifier.",
        "Fig. 2 · Sec. 3", function (g) {
      S("rect", { x: 40, y: 122, width: 84, height: 58, rx: 6, fill: C.blue, "fill-opacity": 0.35, stroke: C.blue, opacity: 0 }, g);
      TX(g, 82, 155, "384×128", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var ar = arrowFn([]);
      ar(132, 151, 168, 151, C.dim, g);
      S("rect", { x: 176, y: 118, width: 190, height: 66, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 271, 145, "ResNet50 backbone", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 271, 166, "last down-sampling removed", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      ar(374, 151, 410, 151, C.dim, g);
      var cols = ["#2dd4a7", "#f5a623", "#5aa7f0", "#c084fc", "#f4587a", "#9aa8b6"];
      for (var i = 0; i < 6; i++) {
        S("rect", { x: 418, y: 112 + i * 14, width: 74, height: 12, fill: cols[i], "fill-opacity": 0.75, opacity: 0 }, g);
      }
      TX(g, 502, 145, "T  24×8×2048", { "font-size": 12.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      ar(455, 202, 455, 236, C.dim, g);
      TX(g, 470, 224, "average pooling, p = 6 stripes", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      for (var j = 0; j < 6; j++) {
        S("rect", { x: 60 + j * 46, y: 250, width: 38, height: 38, rx: 6, fill: cols[j], "fill-opacity": 0.75, opacity: 0 }, g);
      }
      TX(g, 60, 312, "g: six 2048-d column vectors", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      ar(344, 269, 380, 269, C.dim, g);
      TX(g, 362, 258, "1×1 conv", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      for (var k = 0; k < 6; k++) {
        S("rect", { x: 392 + k * 32, y: 254, width: 26, height: 30, rx: 5, fill: cols[k], "fill-opacity": 0.6, opacity: 0 }, g);
      }
      TX(g, 392, 312, "h: 256-d each", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      ar(592, 269, 628, 269, C.dim, g);
      for (var m = 0; m < 6; m++) {
        S("rect", { x: 636, y: 240 + m * 17, width: 86, height: 14, rx: 4, fill: "#151c24", stroke: cols[m], opacity: 0 }, g);
        TX(g, 679, 250 + m * 17, "FC + softmax", { "font-size": 9.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      ar(730, 269, 766, 269, C.dim, g);
      S("rect", { x: 774, y: 244, width: 140, height: 52, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, opacity: 0 }, g);
      TX(g, 844, 266, "Σ cross-entropy", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 844, 285, "p losses, one per part", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 356, width: 880, height: 40, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 381, "Testing: concatenate the p vectors → G = 12288-d (from g) or H = 1536-d (from h).", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 428, "Rejected variants: single global loss (Variant 1) −8–10 mAP · shared FC weights (Variant 2) −2.4/−3.3/−7.4 mAP.", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - within-part inconsistency ============ */
  step("Uniform stripes mis-assign boundary columns: many are closer to another stripe's mean than to their own.",
        "Fig. 3 · Sec. 4.1", function (g) {
      var cols = ["#2dd4a7", "#f5a623", "#5aa7f0", "#c084fc", "#f4587a", "#9aa8b6"];
      S("rect", { x: 70, y: 124, width: 170, height: 216, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      for (var i = 0; i < 6; i++) {
        S("rect", { x: 70, y: 124 + i * 36, width: 170, height: 36, fill: cols[i], "fill-opacity": 0.35, opacity: 0 }, g);
      }
      TX(g, 155, 362, "uniform stripes (training)", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var ar = arrowFn([]);
      ar(262, 232, 330, 232, C.dim, g);
      TX(g, 296, 216, "cosine dist.", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 296, 254, "to stripe means", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 342, y: 124, width: 170, height: 216, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      var odd = [[1, 2, 1], [1, 4, 2], [2, 3, 1], [2, 5, 4], [3, 1, 3], [3, 4, 2], [4, 2, 4], [4, 5, 3], [5, 3, 5]];
      for (var r = 0; r < 6; r++) {
        for (var c = 0; c < 5; c++) {
          var col = cols[r];
          for (var o = 0; o < odd.length; o++) {
            if (odd[o][0] === r && odd[o][1] === c) col = cols[odd[o][2]];
          }
          S("rect", { x: 344 + c * 33.6, y: 126 + r * 35.6, width: 31, height: 33, fill: col, "fill-opacity": 0.55, opacity: 0 }, g);
        }
      }
      TX(g, 427, 362, "columns painted by closest part", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 560, y: 124, width: 360, height: 216, rx: 10, fill: "#151c24", stroke: C.red, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 580, 154, "Within-part inconsistency", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 580, 182, "A shoulder column can resemble the", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 580, 202, "head stripe more than the torso stripe", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 580, 222, "it lies in. Averaging such a stripe", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 580, 242, "mixes incompatible evidence.", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 580, 278, "Fix: let every column choose its part", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 580, 298, "by probability instead of geometry.", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 });
      S("rect", { x: 40, y: 392, width: 880, height: 40, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 417, "Refined part pooling (RPP): a learned soft assignment replaces the fixed stripes.", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - RPP mechanism ============ */
  step("RPP: a part classifier scores every column over p parts (Eq. 1) and each part samples all columns by those weights (Eq. 2).",
        "Fig. 4 · Sec. 4.2", function (g) {
      S("rect", { x: 40, y: 116, width: 420, height: 108, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 144, "Eq. 1 · part classifier (one linear layer)", { "font-size": 12, "font-weight": 700, fill: C.dim, opacity: 0 });
      TX(g, 60, 176, "P(P_i | f) = softmax(W_i^T f)", { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 60, 202, "f = column vector of T · W_i = weights of part i", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 240, width: 420, height: 108, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 268, "Eq. 2 · refined part sampling", { "font-size": 12, "font-weight": 700, fill: C.dim, opacity: 0 });
      TX(g, 60, 300, "P_i = { P(P_i | f) × f,  for all f in F }", { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 60, 326, "every part mixes ALL columns, weighted by probability", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      var ar = arrowFn([]);
      ar(470, 232, 520, 232, C.dim, g);
      S("rect", { x: 530, y: 116, width: 390, height: 232, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 550, 144, "one column f, six part votes", { "font-size": 12.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      var votes = [["part 1 (head)", 0.70, C.teal], ["part 2 (torso)", 0.20, C.orange], ["part 3", 0.05, C.blue], ["part 4", 0.03, C.purple], ["part 5", 0.01, C.red], ["part 6", 0.01, C.sub]];
      for (var i = 0; i < 6; i++) {
        TX(g, 550, 176 + i * 26, votes[i][0], { "font-size": 11.5, fill: C.sub, opacity: 0 });
        S("rect", { x: 660, y: 165 + i * 26, width: 190 * votes[i][1] / 0.7, height: 12, rx: 3, fill: votes[i][2], "fill-opacity": 0.8, opacity: 0 }, g);
        TX(g, 862, 175 + i * 26, votes[i][1].toFixed(2), { "font-size": 11, fill: votes[i][2], opacity: 0 });
      }
      S("rect", { x: 40, y: 368, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 396, "Outliers flow to the part they resemble: +4.2 mAP on Market-1501 over PCB, and +8.6 / +20.5 on Duke / CUHK03.", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - induced training ============ */
  step("Induced training: freeze the converged PCB, train only the part classifier, penalized to stay near the uniform partition.",
        "Alg. 1 · Sec. 4.3", function (g) {
      var cards = [["1 · Train PCB", "uniform partition to convergence — the stripes are the labels", C.blue],
                   ["2 · Append head", "p-category part classifier on T; remove average pooling", C.orange],
                   ["3 · Freeze & train", "only the classifier: 10 epochs, lr 0.01, closeness penalty", C.teal]];
      var ar = arrowFn([]);
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 40 + i * 300, y: 130, width: 270, height: 120, rx: 10, fill: "#151c24", stroke: cards[i][2], "stroke-opacity": 0.6, opacity: 0 }, g);
        TX(g, 60 + i * 300, 162, cards[i][0], { "font-size": 15, "font-weight": 800, fill: cards[i][2], opacity: 0 });
        TX(g, 60 + i * 300, 192, cards[i][1].slice(0, 34), { "font-size": 11.5, fill: C.sub, opacity: 0 });
        TX(g, 60 + i * 300, 210, cards[i][1].slice(34), { "font-size": 11.5, fill: C.sub, opacity: 0 });
        if (i < 2) ar(316 + i * 300, 190, 336 + i * 300, 190, C.dim, g);
      }
      S("rect", { x: 40, y: 282, width: 880, height: 44, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 307, "The penalty keeps the learned partition close to uniform — otherwise ID predictions drift.", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      S("rect", { x: 40, y: 344, width: 880, height: 60, rx: 8, fill: C.red, "fill-opacity": 0.12, stroke: C.red, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 368, "Without induction the head degenerates into attention: 74.6 mAP vs 81.6 for PCB+RPP (Table 4).", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 480, 390, "Semi-supervised refinement: uniform stripes supervise, the classifier only repairs outliers.", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 6 - headline result ============ */
  step("PCB + RPP: 81.6% mAP and 93.8% rank-1 on Market-1501 — new state of the art on three datasets.",
        "Tables 1-3 · Sec. 5.3", function (g) {
      var groups = [["Market-1501", 68.5, 77.4, 81.6], ["DukeMTMC-reID", 52.8, 66.1, 69.2], ["CUHK03", 38.9, 53.2, 56.7]];
      var base = 400, scale = 3.2;
      var series = [["IDE", C.grey], ["PCB", C.blue], ["PCB+RPP", C.teal]];
      for (var i = 0; i < 3; i++) {
        var x0 = 90 + i * 190;
        for (var s = 0; s < 3; s++) {
          var v = groups[i][s + 1];
          var h = v * scale;
          S("rect", { x: x0 + s * 44, y: base - h, width: 36, height: h, rx: 4, fill: series[s][1], "fill-opacity": s === 2 ? 0.9 : 0.65, opacity: 0 }, g);
          TX(g, x0 + s * 44 + 18, base - h - 7, String(v), { "font-size": 11.5, "font-weight": 700, "text-anchor": "middle", fill: series[s][1], opacity: 0 });
        }
        TX(g, x0 + 62, base + 22, groups[i][0], { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      S("line", { x1: 60, y1: base, x2: 640, y2: base, stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 112, "mAP (%) — single-query, no re-ranking", { "font-size": 13, "font-weight": 700, fill: C.ink, opacity: 0 });
      for (var l = 0; l < 3; l++) {
        S("rect", { x: 70 + l * 180, y: 448, width: 14, height: 14, rx: 3, fill: series[l][1], "fill-opacity": l === 2 ? 0.9 : 0.65, opacity: 0 }, g);
        TX(g, 92 + l * 180, 460, series[l][0], { "font-size": 12, fill: C.sub, opacity: 0 });
      }
      S("rect", { x: 670, y: 116, width: 250, height: 200, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 690, 146, "Market-1501", { "font-size": 13, "font-weight": 700, fill: C.sub, opacity: 0 });
      TX(g, 690, 186, "81.6%", { "font-size": 34, "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, 690, 208, "mAP  (+4.2 over PCB)", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 690, 240, "93.8%", { "font-size": 24, "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, 690, 262, "rank-1  (+1.5 over PCB)", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 690, 292, "with re-ranking: 91.9 mAP", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 670, y: 336, width: 250, height: 60, rx: 10, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 795, 360, "New state of the art on", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 795, 380, "Market · Duke · CUHK03", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Beyond Part Models: Person Retrieval with Refined Part Pooling", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Yifan Sun, Liang Zheng, Yi Yang, Qi Tian, Shengjin Wang · Tsinghua / UTS / UT San Antonio · ECCV 2018", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();