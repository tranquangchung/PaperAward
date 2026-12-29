/* dropout-jmlr2014 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/mobilenet-arxiv2017.js and assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/dropout-jmlr2014.js"></script>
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* pseudo-random but deterministic: stable per (i, phase) */
  function rnd(i, phase) { return ((i * 37 + phase * 91 + 13) * 2654435761 % 997) / 997; }

  /* ============ scene 1 — a fresh thinned net per training case ============ */
  step("Every training case keeps each hidden unit with probability p — a different sub-network is sampled, trained, and thrown away.",
    "Figure 1: crossed units are dropped for that case; every case sees a different thinned network",
    function (g) {
      TX(g, 60, 126, "One net in, 2ⁿ thinned nets out — a fresh mask per training case", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var xs = [90, 250, 430, 600], counts = [4, 6, 5, 3];
      var colors = [C.blue, C.teal, C.teal, C.orange];
      var nodes = [], i, j, l;
      function colY(n, k) { return 250 + (k - (n - 1) / 2) * 36; }
      for (l = 0; l < counts.length; l++) {
        for (i = 0; i < counts[l]; i++) {
          var y = colY(counts[l], i);
          nodes.push({ l: l, i: i, x: xs[l], y: y, c: colors[l] });
        }
      }
      /* edges first, under the nodes */
      var k2 = 0;
      for (l = 0; l < counts.length - 1; l++) {
        for (i = 0; i < counts[l]; i++) {
          for (j = 0; j < counts[l + 1]; j++) {
            S("line", {
              x1: xs[l] + 9, y1: colY(counts[l], i), x2: xs[l + 1] - 9, y2: colY(counts[l + 1], j),
              stroke: C.line, "stroke-width": 0.8, opacity: 0.55
            }, g);
            k2++;
          }
        }
      }
      var dots = [];
      for (i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        var grp = S("g", null, g);
        var dot = S("circle", { cx: n.x, cy: n.y, r: 9, fill: n.c, opacity: 0.9 }, grp);
        var x1 = S("line", { x1: n.x - 8, y1: n.y - 8, x2: n.x + 8, y2: n.y + 8, stroke: C.red, "stroke-width": 2.4, opacity: 0 }, grp);
        var x2 = S("line", { x1: n.x - 8, y1: n.y + 8, x2: n.x + 8, y2: n.y - 8, stroke: C.red, "stroke-width": 2.4, opacity: 0 }, grp);
        dots.push({ dot: dot, x1: x1, x2: x2, n: n });
      }
      TX(g, 90, 150, "input", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      TX(g, 250, 150, "hidden 1", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      TX(g, 430, 150, "hidden 2", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      TX(g, 600, 150, "output", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      TX(g, 690, 200, "keep prob. p per unit,", { "font-size": 14, fill: C.sub });
      TX(g, 690, 222, "drawn fresh each case", { "font-size": 14, fill: C.sub });
      TX(g, 690, 258, "hidden layers: p ≈ 0.5", { "font-size": 14, fill: C.teal });
      TX(g, 690, 280, "(Figure 9: error is flat", { "font-size": 13, fill: C.dim });
      TX(g, 690, 298, "for p in 0.4 – 0.8)", { "font-size": 13, fill: C.dim });
      var caseTx = TX(g, 90, 402, "training case #1", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var noteTx = TX(g, 90, 424, "each case trains a different thinned net; all share one weight vector", { "font-size": 13, fill: C.dim });
      var lastPhase = -1;
      return {
        update: function (t) {
          var phase = Math.floor(t * 7);
          if (phase !== lastPhase) {
            lastPhase = phase;
            caseTx.textContent = "training case #" + (phase + 1);
          }
          for (var q = 0; q < dots.length; q++) {
            var d = dots[q];
            var hidden = d.n.l === 1 || d.n.l === 2;
            var dropped = hidden && rnd(d.n.i * 7 + d.n.l * 13, phase) < 0.5;
            d.dot.setAttribute("fill", dropped ? C.grey : d.n.c);
            d.dot.setAttribute("opacity", dropped ? 0.4 : 0.9);
            d.x1.setAttribute("opacity", dropped ? 0.95 : 0);
            d.x2.setAttribute("opacity", dropped ? 0.95 : 0);
          }
          noteTx.setAttribute("opacity", clamp(t * 2 - 0.8, 0, 1));
        }
      };
    });

  /* ============ scene 2 — train: drop; test: scale by p ============ */
  step("At training time a unit is present with probability p; at test time it is always present but its weights are multiplied by p, so the expected output matches.",
    "Figure 2 + Eq. 2: one set of weights, used at p during training and at 1 at test (equivalently weights scaled by p)",
    function (g) {
      TX(g, 60, 126, "Training: keep with prob. p.  Test: always keep, weights times p.", { "font-size": 16, "font-weight": 700, fill: C.blue });
      /* panel frames */
      S("rect", { x: 60, y: 150, width: 390, height: 250, rx: 12, fill: "none", stroke: C.line }, g);
      S("rect", { x: 510, y: 150, width: 390, height: 250, rx: 12, fill: "none", stroke: C.line }, g);
      TX(g, 255, 178, "TRAINING (one case)", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(g, 705, 178, "TEST (all cases)", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      /* training side: unit flickers in/out */
      var tUnit = S("circle", { cx: 150, cy: 275, r: 16, fill: C.teal }, g);
      var tLab = TX(g, 150, 320, "", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, 150, 225, "unit", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var tEdges = [], tWL = [];
      for (var i = 0; i < 3; i++) {
        var ey = 225 + i * 50;
        tEdges.push(S("line", { x1: 168, y1: 275, x2: 330, y2: ey, stroke: C.teal, "stroke-width": 1.6, opacity: 0.8 }, g));
        tWL.push(TX(g, 250, ey - 8, "w", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
        S("circle", { cx: 342, cy: ey, r: 8, fill: C.blue, opacity: 0.85 }, g);
      }
      TX(g, 415, 265, "next", { "font-size": 13, fill: C.dim });
      TX(g, 415, 283, "layer", { "font-size": 13, fill: C.dim });
      /* test side: always present, weights × p */
      S("circle", { cx: 600, cy: 275, r: 16, fill: C.orange }, g);
      TX(g, 600, 320, "always present", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, 600, 225, "unit", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var pWL = [];
      for (i = 0; i < 3; i++) {
        var ey2 = 225 + i * 50;
        S("line", { x1: 618, y1: 275, x2: 780, y2: ey2, stroke: C.orange, "stroke-width": 1.6, opacity: 0.8 }, g);
        pWL.push(TX(g, 700, ey2 - 8, "p·w", { "font-size": 14, fill: C.orange, "text-anchor": "middle" }));
        S("circle", { cx: 792, cy: ey2, r: 8, fill: C.blue, opacity: 0.85 }, g);
      }
      TX(g, 862, 265, "next", { "font-size": 13, fill: C.dim });
      TX(g, 862, 283, "layer", { "font-size": 13, fill: C.dim });
      var eqTx = TX(g, 480, 434, "expected test output = expected training output:  E[y] = p·y + (1−p)·0  =  p·y", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      eqTx.setAttribute("opacity", 0);
      var lastPhase = -1;
      return {
        update: function (t) {
          var phase = Math.floor(t * 8);
          if (phase !== lastPhase) {
            lastPhase = phase;
            var up = rnd(3, phase) < 0.5;
            tUnit.setAttribute("opacity", up ? 1 : 0.25);
            tUnit.setAttribute("fill", up ? C.teal : C.grey);
            tLab.textContent = up ? "present (p)" : "dropped (1−p)";
            for (var q = 0; q < tEdges.length; q++) tEdges[q].setAttribute("opacity", up ? 0.8 : 0.12);
            for (q = 0; q < tWL.length; q++) tWL[q].setAttribute("opacity", up ? 1 : 0.15);
          }
          var f = ease(t * 1.6 - 0.5);
          eqTx.setAttribute("opacity", f);
          for (q = 0; q < pWL.length; q++) pWL[q].setAttribute("fill", f > 0.5 ? C.orange : C.sub);
        }
      };
    });

  /* ============ scene 3 — 2ⁿ sub-networks, one shared weight set ============ */
  step("A 10-unit network has 2¹⁰ distinct thinned sub-networks; they all share the same O(n²) weights, so training costs one net, not 2ⁿ.",
    "Section 2: bagging would need 2ⁿ full nets; dropout shares one weight vector across all of them",
    function (g) {
      TX(g, 60, 126, "2ⁿ sub-networks trained as one: masks differ, weights are shared", { "font-size": 16, "font-weight": 700, fill: C.purple });
      /* three mini 3x3 grids, one per case */
      var gridX = [110, 260, 410], masks = [[1, 0, 1, 1, 1, 0, 1, 1, 1], [0, 1, 1, 1, 0, 1, 1, 1, 0], [1, 1, 0, 0, 1, 1, 0, 1, 1]];
      var cells = [], ring = S("rect", { x: 0, y: 0, width: 116, height: 116, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 2.4, opacity: 0 }, g);
      for (var c = 0; c < 3; c++) {
        TX(g, gridX[c] + 48, 176, "case " + (c + 1), { "font-size": 13, "text-anchor": "middle", fill: C.dim });
        for (var i = 0; i < 9; i++) {
          var cx = gridX[c] + (i % 3) * 34, cy = 190 + Math.floor(i / 3) * 34;
          var dropped = !masks[c][i];
          S("rect", { x: cx, y: cy, width: 26, height: 26, rx: 4, fill: dropped ? C.grey : C.teal, opacity: dropped ? 0.35 : 0.85 }, g);
          if (dropped) {
            S("line", { x1: cx + 4, y1: cy + 4, x2: cx + 22, y2: cy + 22, stroke: C.red, "stroke-width": 2, opacity: 0.9 }, g);
            S("line", { x1: cx + 4, y1: cy + 22, x2: cx + 22, y2: cy + 4, stroke: C.red, "stroke-width": 2, opacity: 0.9 }, g);
          }
        }
        cells.push(c);
      }
      TX(g, 590, 200, "bagging: 2ⁿ full nets,", { "font-size": 15, fill: C.red });
      TX(g, 590, 222, "each with own weights", { "font-size": 15, fill: C.red });
      TX(g, 590, 258, "dropout: 2ⁿ thin nets,", { "font-size": 15, fill: C.teal });
      TX(g, 590, 280, "one shared weight set", { "font-size": 15, fill: C.teal });
      TX(g, 590, 316, "O(n²) weights, not 2ⁿ × O(n²)", { "font-size": 14, fill: C.ink });
      var noteTx = TX(g, 110, 360, "the ring cycles the training cases — the masks are redrawn every case, weights never are", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, label: "sub-networks in a 10-unit net", c: C.purple },
        { x: 520, label: "weight sets stored", c: C.teal },
        { x: 810, label: "weights for one layer pair", c: C.orange }
      ]);
      var lastPhase = -1;
      return {
        update: function (t) {
          var phase = Math.floor(t * 5);
          if (phase !== lastPhase) {
            lastPhase = phase;
            var k = phase % 3;
            ring.setAttribute("x", gridX[k] - 8);
            ring.setAttribute("y", 184);
          }
          ring.setAttribute("opacity", 0.9);
          ctr.set(["2¹⁰ = 1024", "1", "O(n²)"]);
          noteTx.setAttribute("opacity", clamp(t * 2 - 0.9, 0, 1));
        }
      };
    });

  /* ============ scene 4 — the p sweep (Figure 9) ============ */
  step("Test error is remarkably insensitive to p between 0.4 and 0.8 on MNIST: too little dropout leaves co-adaptation, too much starves the net.",
    "Figure 9: MNIST test error vs dropout rate — flat across p = 0.4 – 0.8 (qualitative curve, shape from the paper)",
    function (g) {
      TX(g, 60, 126, "Pick p anywhere in 0.4 – 0.8 and MNIST barely notices", { "font-size": 16, "font-weight": 700, fill: C.orange });
      var x0 = 150, x1 = 780, yTop = 190, yBot = 380;
      /* flat band highlight */
      S("rect", { x: x0 + (x1 - x0) * 0.4, y: yTop, width: (x1 - x0) * 0.4, height: yBot - yTop, fill: C.teal, opacity: 0.08 }, g);
      TX(g, x0 + (x1 - x0) * 0.6, yTop - 8, "flat region", { "font-size": 13, "text-anchor": "middle", fill: C.teal });
      /* axes */
      S("line", { x1: x0, y1: yBot, x2: x1 + 20, y2: yBot, stroke: C.line, "stroke-width": 1.4 }, g);
      S("line", { x1: x0, y1: yTop, x2: x0, y2: yBot, stroke: C.line, "stroke-width": 1.4 }, g);
      for (var pv = 0; pv <= 10; pv += 2) {
        var px = x0 + (x1 - x0) * pv / 10;
        S("line", { x1: px, y1: yBot, x2: px, y2: yBot + 5, stroke: C.dim, "stroke-width": 1 }, g);
        TX(g, px, yBot + 24, (pv / 10).toFixed(1), { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      }
      TX(g, (x0 + x1) / 2, yBot + 48, "dropout rate p", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      /* qualitative curve: U-shape, flat 0.4-0.8 */
      var pts = [], i;
      function errAt(p) { return 1 + 5.2 * Math.pow(Math.max(0, 0.55 - p), 1.35) + 0.9 * Math.pow(Math.max(0, p - 0.85), 1.1); }
      var path = "";
      for (i = 0; i <= 60; i++) {
        var p = i / 60, px2 = x0 + (x1 - x0) * p, py = yBot - (errAt(p) - 0.9) / 3.4 * (yBot - yTop - 20);
        pts.push([px2, py]);
        path += (i === 0 ? "M" : "L") + px2.toFixed(1) + " " + py.toFixed(1) + " ";
      }
      var curve = S("path", { d: path, fill: "none", stroke: C.orange, "stroke-width": 2.6 }, g);
      var total = 900; curve.setAttribute("stroke-dasharray", total); curve.setAttribute("stroke-dashoffset", total);
      var dot = S("circle", { cx: pts[0][0], cy: pts[0][1], r: 5, fill: C.ink }, g);
      var loTx = TX(g, x0 + 60, yTop + 30, "p too small: units co-adapt,", { "font-size": 13, fill: C.red });
      var loTx2 = TX(g, x0 + 60, yTop + 48, "network overfits", { "font-size": 13, fill: C.red });
      var hiTx = TX(g, x1 - 210, 290, "p too big: net starved", { "font-size": 13, fill: C.red });
      var hiTx2 = TX(g, x1 - 210, 308, "of units per case", { "font-size": 13, fill: C.red });
      var capTx = TX(g, 60, 462, "MNIST 784-1024-1024-2048-10, p = 0.5 hidden layers, 0.8 input layer (paper's setting)", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var f = ease(t * 1.3);
          curve.setAttribute("stroke-dashoffset", total * (1 - f));
          var idx = Math.min(pts.length - 1, Math.floor(f * (pts.length - 1)));
          dot.setAttribute("cx", pts[idx][0]); dot.setAttribute("cy", pts[idx][1]);
          loTx.setAttribute("opacity", clamp(f * 2 - 0.4, 0, 1)); loTx2.setAttribute("opacity", clamp(f * 2 - 0.4, 0, 1));
          hiTx.setAttribute("opacity", clamp(f * 2 - 0.9, 0, 1)); hiTx2.setAttribute("opacity", clamp(f * 2 - 0.9, 0, 1));
          capTx.setAttribute("opacity", clamp(t * 2 - 1.1, 0, 1));
        }
      };
    });

  /* ============ scene 5 — MNIST, Table 2 ============ */
  step("On MNIST, dropout alone beats every hand-designed model of its day — and combined with a deep belief net it sets the record: 0.79% test error.",
    "Table 2: MNIST test error, lower is better — every number from the paper",
    function (g) {
      TX(g, 60, 126, "MNIST test error (%) — dropout rewrites the leaderboard", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var rows = [
        { lab: "SVM, Gaussian kernel", v: 1.40, c: C.blue },
        { lab: "Standard NN (Simard et al.)", v: 1.60, c: C.grey },
        { lab: "Dropout NN, logistic", v: 1.35, c: C.teal },
        { lab: "Dropout NN + max-norm", v: 1.06, c: C.teal },
        { lab: "DBM + dropout, fine-tuned", v: 0.79, c: C.orange }
      ];
      rows.sort(function (a, b) { return a.v - b.v; });
      var x0 = 60, labW = 250, wmax = 480, max = 1.60, y0 = 168, rh = 46, bh = 24;
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = y0 + i * rh, r = rows[i];
        TX(g, x0 + labW - 12, y + bh - 5, r.lab, { "font-size": 14, "text-anchor": "end", fill: C.sub });
        var bar = S("rect", { x: x0 + labW, y: y, width: 0, height: bh, rx: 4, fill: r.c, opacity: 0.9 }, g);
        var vt = TX(g, x0 + labW + 8, y + bh - 5, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
        bars.push({ bar: bar, vt: vt, r: r });
      }
      var badge = S("rect", { x: 60, y: 424, width: 690, height: 34, rx: 8, fill: C.orange, opacity: 0, stroke: C.orange, "stroke-opacity": 0.55 }, g);
      var badgeTx = TX(g, 76, 447, "0.79% — \"the best performance ever reported for the permutation invariant setting\"", { "font-size": 14, "font-weight": 700, fill: C.orange, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var f = ease(clamp(t * 1.6 - i * 0.12, 0, 1));
            var w = bars[i].r.v / max * wmax * f;
            bars[i].bar.setAttribute("width", w);
            bars[i].vt.setAttribute("x", x0 + labW + 8 + w);
            bars[i].vt.textContent = bars[i].r.v.toFixed(2);
            bars[i].vt.setAttribute("opacity", f);
          }
          var bf = clamp(t * 2 - 1.5, 0, 1);
          badge.setAttribute("opacity", bf * 0.16);
          badgeTx.setAttribute("opacity", bf);
        }
      };
    });

  /* ============ scene 6 — ILSVRC-2012, Table 6 ============ */
  step("On ImageNet 2012 the same trick wins: an average of 5 dropout conv nets takes test top-5 error to 16.4%, beating every feature-based classifier.",
    "Table 6: ILSVRC-2012 test top-5 error, lower is better — every number from the paper",
    function (g) {
      TX(g, 60, 126, "ILSVRC-2012 test top-5 error (%) — five dropout nets win", { "font-size": 16, "font-weight": 700, fill: C.orange });
      var rows = [
        { lab: "SVM on Fisher vectors (SIFT + CS)", v: 27.3, c: C.grey },
        { lab: "Avg of FV classifiers (SIFT/LBP/GIST/CSIFT)", v: 26.2, c: C.grey },
        { lab: "Avg of 5 Conv Nets + dropout", v: 16.4, c: C.teal }
      ];
      var x0 = 60, labW = 340, wmax = 420, max = 27.3, y0 = 180, rh = 56, bh = 28;
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = y0 + i * rh, r = rows[i];
        TX(g, x0 + labW - 12, y + bh - 6, r.lab, { "font-size": 14, "text-anchor": "end", fill: C.sub });
        var bar = S("rect", { x: x0 + labW, y: y, width: 0, height: bh, rx: 4, fill: r.c, opacity: 0.9 }, g);
        var vt = TX(g, x0 + labW + 8, y + bh - 6, "", { "font-size": 15, "font-weight": 700, fill: C.ink });
        bars.push({ bar: bar, vt: vt, r: r });
      }
      var winG = S("g", { opacity: 0 }, g);
      var winBar = S("rect", { x: 60, y: 356, width: 380, height: 36, rx: 8, fill: C.teal, opacity: 0.16 }, winG);
      var winTx = TX(winG, 76, 380, "WINNER — dropout nets top ILSVRC-2012", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var noteTx = TX(g, 60, 430, "Validation top-5 for the average: 16.4% too (Table 6); single net val top-1 40.7%", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var f = ease(clamp(t * 1.5 - i * 0.15, 0, 1));
            var w = bars[i].r.v / max * wmax * f;
            bars[i].bar.setAttribute("width", w);
            bars[i].vt.setAttribute("x", x0 + labW + 8 + w);
            bars[i].vt.textContent = bars[i].r.v.toFixed(1);
            bars[i].vt.setAttribute("opacity", f);
          }
          winG.setAttribute("opacity", clamp(t * 2 - 1.3, 0, 1));
          noteTx.setAttribute("opacity", clamp(t * 2 - 1.1, 0, 1));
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
    TX(svg, 40, 54, "Dropout: 2ⁿ thinned nets, one weight set", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Drop each unit with probability p while training, scale weights by p at test — 0.79% MNIST, 16.4% ILSVRC-2012 top-5.", { "font-size": 17, fill: C.sub });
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