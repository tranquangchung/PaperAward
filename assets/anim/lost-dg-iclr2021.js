/* In Search of Lost Domain Generalization
 * (Gulrajani & Lopez-Paz, ICLR 2021). Introduces DOMAINBED: 7 datasets x
 * 9 algorithms x 3 model-selection criteria, 3 repetitions, 45,900 trained
 * networks. Under equal conditions and honest tuning, ERM is competitive with
 * or beats published DG methods (Table 4 train-val Avg: CORAL 67.2, ERM 67.0,
 * DRO 65.5) and beats the prior literature on four datasets (Table 1).
 * Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/lost-dg-iclr2021.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* arrow: line from (x1,y1) to (x2,y2) with a small head at the end */
  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
  }

  function DOT(parent, x, y, r, color, ring) {
    var c = S("circle", { cx: x, cy: y, r: r, fill: color }, parent);
    if (ring) S("circle", { cx: x, cy: y, r: r + 4, fill: "none", stroke: color, "stroke-width": 1.5 }, parent);
    return c;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 - the domain generalization problem ============ */
  step("Domain generalization: train on several domains, deploy on an unseen test domain (d_te = d_tr + 1). Standard supervised learning assumes train and test come from the same distribution; DG drops that assumption - but for years nobody knew which DG algorithm actually worked.",
    "The setup: train on seen domains, predict on one you never saw.",
    function (g) {
      var els = [];
      els.push(TX(g, 80, 112, "THE PROBLEM", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 80, 142, "Predict on a domain you have never seen", { "font-size": 21, "font-weight": 800, fill: C.ink }));
      /* three training domain boxes */
      var dnames = ["domain 1", "domain 2", "domain 3"], i;
      var domEls = [];
      for (i = 0; i < 3; i++) {
        var by = 176 + i * 78;
        var bgr = S("rect", { x: 90, y: by, width: 200, height: 62, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5 }, g);
        var lab = TX(g, 190, by + 20, dnames[i], { "font-size": 13, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
        var dots = [];
        var pts = [[130, 40], [165, 34], [200, 44], [240, 36], [150, 50], [215, 52]];
        for (var k = 0; k < pts.length; k++) dots.push(DOT(g, 90 + pts[k][0], by + pts[k][1] - 6, 4, C.blue, false));
        domEls.push(bgr, lab, dots);
      }
      /* model box */
      var mbox = S("rect", { x: 430, y: 240, width: 180, height: 84, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 2 }, g);
      var mlab1 = TX(g, 520, 272, "predictor f(x, y)", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var mlab2 = TX(g, 520, 296, "trained on pooled data", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      /* arrows domains -> model */
      var arrows = [];
      for (i = 0; i < 3; i++) arrows.push(ARW(g, 292, 207 + i * 78, 426, 268 + (i - 1) * 12, C.blue));
      /* unseen test domain */
      var tbox = S("rect", { x: 700, y: 214, width: 190, height: 112, rx: 10, fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      var tlab = TX(g, 795, 244, "test domain", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      var tlab2 = TX(g, 795, 264, "UNSEEN during training", { "font-size": 11, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var tpts = [[735, 286], [770, 296], [805, 284], [840, 294], [760, 310], [820, 310]];
      var tdots = [];
      for (i = 0; i < tpts.length; i++) tdots.push(DOT(g, tpts[i][0], tpts[i][1], 4, C.red, false));
      var a2 = ARW(g, 612, 278, 694, 272, C.teal);
      /* pulse traveling domains -> model -> test */
      var pulse = DOT(g, 292, 282, 6, C.teal, true);
      els.push(TX(g, 80, 430, "d_te = d_tr + 1:  the test domain is one step beyond anything seen in training.", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 80, 456, "For years, DG papers reported wins - under different baselines, tuning and selection rules.", { "font-size": 14, fill: C.sub }));
      return {
        update: function (t) {
          for (var i2 = 0; i2 < 3; i2++) {
            var e = ease(clamp(t * 3 - i2 * 0.3, 0, 1));
            for (var j = 0; j < domEls[i2].length; j++) domEls[i2][j].setAttribute("opacity", e.toFixed(2));
            var ea = ease(clamp(t * 3 - 0.6, 0, 1));
            arrows[i2][0].setAttribute("opacity", (0.95 * ea).toFixed(2));
            arrows[i2][1].setAttribute("opacity", (0.95 * ea).toFixed(2));
          }
          var em = ease(clamp(t * 2.5 - 0.8, 0, 1));
          mbox.setAttribute("opacity", em.toFixed(2));
          mlab1.setAttribute("opacity", em.toFixed(2));
          mlab2.setAttribute("opacity", em.toFixed(2));
          var et = ease(clamp(t * 2.5 - 1.2, 0, 1));
          tbox.setAttribute("opacity", et.toFixed(2));
          tlab.setAttribute("opacity", et.toFixed(2));
          tlab2.setAttribute("opacity", et.toFixed(2));
          for (i2 = 0; i2 < tdots.length; i2++) tdots[i2].setAttribute("opacity", et.toFixed(2));
          a2[0].setAttribute("opacity", (0.95 * et).toFixed(2));
          a2[1].setAttribute("opacity", (0.95 * et).toFixed(2));
          /* pulse position: segment 1 to model, segment 2 to test */
          var pe = clamp(t * 1.4 - 0.2, 0, 1);
          var px, py;
          if (pe < 0.5) { var u = pe / 0.5; px = 292 + (600 - 292) * u; py = 282; }
          else { var v = (pe - 0.5) / 0.5; px = 600 + (694 - 600) * v; py = 282 + (272 - 282) * v; }
          pulse.setAttribute("cx", px.toFixed(1));
          pulse.setAttribute("cy", py.toFixed(1));
          pulse.setAttribute("opacity", (pe > 0 && pe < 1 ? 1 : 0).toFixed(2));
        }
      };
    });

  /* ============ scene 2 - DOMAINBED factorial design ============ */
  step("DOMAINBED puts everything on equal footing: the same 7 datasets, the same 9 algorithms (ERM, Group DRO, Inter-domain Mixup, MLDG, DANN, C-DANN, CORAL, MMD, IRM), the same tuning budget, and the same model-selection criteria - trained 3 times with fresh hyperparameters, inits and splits. Total: 45,900 networks.",
    "One benchmark: 7 datasets x 9 algorithms x 3 criteria x 3 repetitions.",
    function (g) {
      var els = [];
      els.push(TX(g, 80, 112, "THE BENCHMARK", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 80, 142, "DOMAINBED: everything trained under equal conditions", { "font-size": 21, "font-weight": 800, fill: C.ink }));
      function chipCol(x, w, y0, header, items, color) {
        els.push(TX(g, x + w / 2, y0 - 8, header, { "font-size": 13, "font-weight": 700, fill: color, "text-anchor": "middle" }));
        var out = [];
        for (var i = 0; i < items.length; i++) {
          var y = y0 + i * 27;
          out.push(S("rect", { x: x, y: y, width: w, height: 22, rx: 6, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g));
          out.push(TX(g, x + w / 2, y + 15, items[i], { "font-size": 12, "font-weight": 700, fill: C.sub, "text-anchor": "middle" }));
        }
        return out;
      }
      var col1 = chipCol(90, 190, 166, "7 DATASETS", ["Colored MNIST", "Rotated MNIST", "VLCS", "PACS", "Office-Home", "TerraIncognita", "DomainNet"], C.blue);
      els.push(TX(g, 300, 262, "x", { "font-size": 24, "font-weight": 800, fill: C.dim, "text-anchor": "middle" }));
      var col2 = chipCol(325, 180, 166, "9 ALGORITHMS", ["ERM", "Group DRO", "Inter-d. Mixup", "MLDG", "DANN", "C-DANN", "CORAL", "MMD", "IRM"], C.blue);
      els.push(TX(g, 525, 262, "x", { "font-size": 24, "font-weight": 800, fill: C.dim, "text-anchor": "middle" }));
      var col3 = chipCol(550, 165, 200, "3 CRITERIA", ["Train-val", "LODO", "Oracle"], C.orange);
      els.push(TX(g, 742, 262, "x 3", { "font-size": 20, "font-weight": 800, fill: C.dim, "text-anchor": "middle" }));
      var numTx = TX(g, 845, 250, "0", { "font-size": 36, "font-weight": 800, fill: C.teal, "text-anchor": "middle", "font-family": "ui-monospace,Menlo,Consolas,monospace" });
      var numSub = TX(g, 845, 278, "trained networks", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var numSub2 = TX(g, 845, 300, "fresh hyperparameters,", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      var numSub3 = TX(g, 845, 316, "inits and splits", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      els.push(TX(g, 80, 448, "Same ResNet-50 backbone, same strong augmentation, same 20-trial hyperparameter search for every algorithm.", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 472, "The comparison finally means something.", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      return {
        update: function (t) {
          var cols = [col1, col2, col3], ci;
          for (ci = 0; ci < 3; ci++) {
            var e = ease(clamp(t * 2.6 - ci * 0.5, 0, 1));
            for (var j = 0; j < cols[ci].length; j++) cols[ci][j].setAttribute("opacity", e.toFixed(2));
          }
          var en = ease(clamp(t * 2.5 - 1.5, 0, 1));
          numTx.setAttribute("opacity", en.toFixed(2));
          numSub.setAttribute("opacity", en.toFixed(2));
          numSub2.setAttribute("opacity", en.toFixed(2));
          numSub3.setAttribute("opacity", en.toFixed(2));
          var n = Math.round(45900 * en);
          numTx.textContent = n.toLocaleString("en-US");
        }
      };
    });

  /* ============ scene 3 - three model-selection criteria ============ */
  step("Which model do you ship? The choice of hyperparameters and checkpoint needs a validation set, and in DG the test domain is off-limits. DOMAINBED compares three criteria: train-domain validation (honest, assumes similar distributions), leave-one-domain-out CV (honest, needs a meta-distribution), and a test-domain oracle (cheating - used only to measure headroom, about +2 points).",
    "Model selection is part of the algorithm - DOMAINBED tests three criteria.",
    function (g) {
      var els = [];
      els.push(TX(g, 80, 112, "MODEL SELECTION", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 80, 142, "Three ways to pick hyperparameters and checkpoints", { "font-size": 21, "font-weight": 800, fill: C.ink }));
      var panels = [];
      function panel(px, title, color) {
        var p = [];
        p.push(S("rect", { x: px, y: 170, width: 250, height: 240, rx: 10, fill: "#141b23", stroke: color, "stroke-width": 1.5 }, g));
        p.push(TX(g, px + 125, 198, title, { "font-size": 14, "font-weight": 800, fill: color, "text-anchor": "middle" }));
        panels.push(p);
        return p;
      }
      /* panel A: train-domain validation */
      var pA = panel(80, "Train-domain validation", C.blue);
      pA.push(S("rect", { x: 105, y: 220, width: 122, height: 60, rx: 6, fill: C.teal, opacity: 0.75 }, g));
      pA.push(S("rect", { x: 233, y: 220, width: 72, height: 60, rx: 6, fill: C.blue, opacity: 0.85 }, g));
      pA.push(TX(g, 166, 255, "train 80%", { "font-size": 12, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" }));
      pA.push(TX(g, 269, 255, "val", { "font-size": 12, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" }));
      pA.push(TX(g, 205, 302, "validation from the SAME domains", { "font-size": 11, "font-weight": 700, fill: C.sub, "text-anchor": "middle" }));
      pA.push(TX(g, 205, 330, "honest, but assumes train and test", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      pA.push(TX(g, 205, 348, "are similarly distributed", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      /* panel B: leave-one-domain-out */
      var pB = panel(355, "Leave-one-domain-out (LODO)", C.orange);
      var bpos = [[390, 222], [470, 222], [390, 282], [470, 282]];
      var blab = ["train", "train", "train", "val"];
      var bcol = [C.teal, C.teal, C.teal, C.orange];
      for (var i = 0; i < 4; i++) {
        pB.push(S("rect", { x: bpos[i][0], y: bpos[i][1], width: 68, height: 46, rx: 6, fill: bcol[i], opacity: i === 3 ? 0.9 : 0.7 }, g));
        pB.push(TX(g, bpos[i][0] + 34, bpos[i][1] + 28, blab[i], { "font-size": 11, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" }));
      }
      pB.push(TX(g, 480, 352, "one domain held out for validation", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      /* panel C: oracle */
      var pC = panel(630, "Oracle (test-domain val)", C.red);
      pC.push(S("rect", { x: 655, y: 222, width: 96, height: 60, rx: 6, fill: C.teal, opacity: 0.75 }, g));
      pC.push(TX(g, 703, 257, "train", { "font-size": 12, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" }));
      var oracleBox = S("rect", { x: 761, y: 222, width: 96, height: 60, rx: 6, fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
      pC.push(oracleBox);
      pC.push(TX(g, 809, 250, "test", { "font-size": 12, "font-weight": 700, fill: C.red, "text-anchor": "middle" }));
      pC.push(TX(g, 809, 268, "domain", { "font-size": 12, "font-weight": 700, fill: C.red, "text-anchor": "middle" }));
      pC.push(TX(g, 755, 316, "peeks at data that is off-limits", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      pC.push(TX(g, 755, 340, "invalid for honest benchmarking -", { "font-size": 12, "font-weight": 700, fill: C.red, "text-anchor": "middle" }));
      pC.push(TX(g, 755, 358, "measures headroom only (~ +2 pts)", { "font-size": 12, "font-weight": 700, fill: C.red, "text-anchor": "middle" }));
      els.push(TX(g, 80, 452, "DOMAINBED reports every algorithm under ALL three criteria - the choice of criterion can change the verdict.", { "font-size": 14, fill: C.sub }));
      return {
        update: function (t) {
          for (var pi = 0; pi < 3; pi++) {
            var e = ease(clamp(t * 2.4 - pi * 0.45, 0, 1));
            for (var j = 0; j < panels[pi].length; j++) panels[pi][j].setAttribute("opacity", e.toFixed(2));
          }
        }
      };
    });

  /* ============ scene 4 - Table 4 train-val Avg bar chart ============ */
  step("Under training-domain validation, tuned ERM (67.0 avg) sits within 1.7 points of the best method on seven datasets: CORAL 67.2, Inter-domain Mixup 67.1, ERM 67.0, MLDG and MMD 66.8, DANN 66.4, C-DANN 66.1, IRM 66.0, Group DRO 65.5. Group DRO - the invariance-flavored method - lands LAST.",
    "Table 4, train-domain validation: nine algorithms inside 1.7 points - ERM among them.",
    function (g) {
      var els = [];
      els.push(TX(g, 80, 112, "EQUAL CONDITIONS, HONEST SELECTION", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 80, 142, "Avg test-domain accuracy over 7 datasets (Table 4)", { "font-size": 21, "font-weight": 800, fill: C.ink }));
      var data = [
        ["CORAL", 67.2, C.blue], ["Inter-domain Mixup", 67.1, C.blue], ["ERM", 67.0, C.teal],
        ["MLDG", 66.8, C.blue], ["MMD", 66.8, C.blue], ["DANN", 66.4, C.blue],
        ["C-DANN", 66.1, C.blue], ["IRM", 66.0, C.blue], ["Group DRO", 65.5, C.blue]
      ];
      var bars = [], x0 = 260, SCALE = 7.4;
      for (var i = 0; i < data.length; i++) {
        var y = 168 + i * 28;
        els.push(TX(g, 245, y + 14, data[i][0], { "font-size": 13, "font-weight": 700, fill: data[i][2] === C.teal ? C.teal : C.sub, "text-anchor": "end" }));
        var bw = S("rect", { x: x0, y: y, width: 0, height: 19, rx: 3, fill: data[i][2], opacity: data[i][2] === C.teal ? 0.95 : 0.55 }, g);
        var vt = TX(g, x0 + 8, y + 14, "", { "font-size": 13, "font-weight": 700, fill: data[i][2] === C.teal ? C.teal : C.sub, "font-family": "ui-monospace,Menlo,Consolas,monospace" });
        bars.push([bw, vt]);
      }
      els.push(TX(g, 80, 442, "Spread from worst to best: just 1.7 points - and ERM needs no extra machinery.", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 80, 466, "Group DRO, built to be robust across domains, finishes last under this criterion.", { "font-size": 14, fill: C.sub }));
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp(t * 1.7 - i * 0.07, 0, 1));
            var w = data[i][1] * SCALE * e;
            bars[i][0].setAttribute("width", w.toFixed(1));
            bars[i][1].setAttribute("x", (x0 + w + 8).toFixed(1));
            bars[i][1].textContent = data[i][1].toFixed(1);
            bars[i][1].setAttribute("opacity", e.toFixed(2));
          }
        }
      };
    });

  /* ============ scene 5 - Table 1: tuned ERM vs prior best ============ */
  step("How did ERM get so strong? Careful re-tuning. Table 1: tuned ERM with ResNet-50 and strong augmentation beats the previously reported best on every dataset: Rotated MNIST 97.2 -> 98.0, VLCS 75.9 -> 77.4, PACS 84.5 -> 85.7, Office-Home 65.5 -> 67.5. Many 'specialized' DG methods were never compared against a properly tuned baseline.",
    "Table 1: tuned ERM beats previously published results on all four datasets.",
    function (g) {
      var els = [];
      els.push(TX(g, 80, 112, "THE BASELINE WAS UNDER-TUNED", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 80, 142, "Tuned ERM vs the best numbers in the prior literature (Table 1)", { "font-size": 21, "font-weight": 800, fill: C.ink }));
      var cols = [100, 330, 480, 620];
      var heads = ["DATASET", "PRIOR BEST", "TUNED ERM", "DELTA"];
      for (var h = 0; h < heads.length; h++) {
        els.push(TX(g, cols[h], 186, heads[h], { "font-size": 13, "font-weight": 800, fill: C.sub, "letter-spacing": "1" }));
      }
      els.push(S("line", { x1: 100, y1: 198, x2: 720, y2: 198, stroke: C.line, "stroke-width": 1 }, g));
      var rows = [
        ["Rotated MNIST", "97.2", "98.0", "+0.8"],
        ["VLCS", "75.9", "77.4", "+1.5"],
        ["PACS", "84.5", "85.7", "+1.2"],
        ["Office-Home", "65.5", "67.5", "+2.0"]
      ];
      var rowEls = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 228 + i * 38;
        var rr = [];
        rr.push(S("rect", { x: 90, y: y - 24, width: 640, height: 34, rx: 6, fill: i % 2 === 0 ? "#141b23" : "none" }, g));
        rr.push(TX(g, cols[0], y, rows[i][0], { "font-size": 15, "font-weight": 700, fill: C.ink }));
        rr.push(TX(g, cols[1], y, rows[i][1], { "font-size": 15, fill: C.sub, "font-family": "ui-monospace,Menlo,Consolas,monospace" }));
        rr.push(TX(g, cols[2], y, rows[i][2], { "font-size": 15, "font-weight": 800, fill: C.teal, "font-family": "ui-monospace,Menlo,Consolas,monospace" }));
        var arrow = ARW(g, 390, y - 5, 462, y - 5, C.dim);
        rr.push(arrow[0]); rr.push(arrow[1]);
        rr.push(TX(g, cols[3], y, rows[i][3], { "font-size": 15, "font-weight": 800, fill: C.orange, "font-family": "ui-monospace,Menlo,Consolas,monospace" }));
        rowEls.push(rr);
      }
      els.push(S("rect", { x: 90, y: 396, width: 640, height: 78, rx: 10, fill: "#141b23", stroke: C.line }, g));
      els.push(TX(g, 108, 424, "Why tuned ERM wins:", { "font-size": 14, "font-weight": 800, fill: C.teal }));
      els.push(TX(g, 108, 448, "ResNet-50 backbone  -  strong augmentation  -  20-trial hyperparameter search  -  full MNIST data", { "font-size": 13, fill: C.sub }));
      return {
        update: function (t) {
          for (var i = 0; i < rowEls.length; i++) {
            var e = ease(clamp(t * 2.2 - i * 0.35, 0, 1));
            for (var j = 0; j < rowEls[i].length; j++) rowEls[i][j].setAttribute("opacity", e.toFixed(2));
          }
        }
      };
    });

  /* ============ scene 6 - headline result ============ */
  step("The headline: a plain, strongly-tuned ERM baseline is state of the art for domain generalization on the benchmarks that matter. Two takeaways became community norms: state which model-selection criterion you use, and treat oracle results as headroom measurements only. DOMAINBED remains the standard DG testbed.",
    "Tuned ERM is state of the art - and DOMAINBED is now the standard DG testbed.",
    function (g) {
      var els = [];
      els.push(TX(g, 80, 112, "THE HEADLINE", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      var big = TX(g, 480, 208, "ERM is state of the art.", { "font-size": 42, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      els.push(big);
      var sub1 = TX(g, 480, 250, "7 datasets  x  9 algorithms  x  3 selection criteria", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      var sub2 = TX(g, 480, 278, "45,900 trained networks - one fair comparison", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      els.push(sub1); els.push(sub2);
      /* recommendation 1 */
      var r1 = [];
      r1.push(S("rect", { x: 110, y: 320, width: 350, height: 128, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g));
      r1.push(TX(g, 130, 352, "RECOMMENDATION 1", { "font-size": 13, "font-weight": 800, fill: C.teal }));
      r1.push(TX(g, 130, 380, "Algorithm papers must state which", { "font-size": 14, fill: C.ink }));
      r1.push(TX(g, 130, 400, "model-selection criterion they use -", { "font-size": 14, fill: C.ink }));
      r1.push(TX(g, 130, 420, "it is part of the algorithm.", { "font-size": 14, fill: C.ink }));
      /* recommendation 2 */
      var r2 = [];
      r2.push(S("rect", { x: 500, y: 320, width: 350, height: 128, rx: 10, fill: "#141b23", stroke: C.orange, "stroke-width": 1.5 }, g));
      r2.push(TX(g, 520, 352, "RECOMMENDATION 2", { "font-size": 13, "font-weight": 800, fill: C.orange }));
      r2.push(TX(g, 520, 380, "Oracle (test-domain) results measure", { "font-size": 14, fill: C.ink }));
      r2.push(TX(g, 520, 400, "headroom only - always report them", { "font-size": 14, fill: C.ink }));
      r2.push(TX(g, 520, 420, "with a clear disclaimer.", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 480, 478, "", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
      return {
        update: function (t) {
          var e0 = ease(clamp(t * 2.2, 0, 1));
          big.setAttribute("opacity", e0.toFixed(2));
          big.setAttribute("transform", "translate(0," + ((1 - e0) * 18).toFixed(1) + ")");
          var e1 = ease(clamp(t * 2.0 - 0.35, 0, 1));
          sub1.setAttribute("opacity", e1.toFixed(2));
          sub2.setAttribute("opacity", e1.toFixed(2));
          var er1 = ease(clamp(t * 2.0 - 0.7, 0, 1));
          for (var j = 0; j < r1.length; j++) r1[j].setAttribute("opacity", er1.toFixed(2));
          var er2 = ease(clamp(t * 2.0 - 0.95, 0, 1));
          for (var k = 0; k < r2.length; k++) r2[k].setAttribute("opacity", er2.toFixed(2));
        }
      };
    });

  /* ==================== engine / mount ==================== */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.textContent = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "In Search of Lost Domain Generalization", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Can a tuned ERM baseline beat nine domain-generalization algorithms? (Gulrajani & Lopez-Paz, ICLR 2021)", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var up = st.build(g);
      if (up) g.__upd = up;
      return g;
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var bPrev = document.createElement("button"); bPrev.textContent = "Prev"; bPrev.style.cssText = btnCss;
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause"; bPlay.style.cssText = btnCss;
    var bNext = document.createElement("button"); bNext.textContent = "Next"; bNext.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;line-height:1.45;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);

    var state = { idx: 0, t: 0, playing: true, raf: 0, last: 0, up: null };
    function goto(i) {
      state.idx = clamp(i, 0, STEPS.length - 1);
      state.t = 0;
      for (var k = 0; k < scenes.length; k++) scenes[k].setAttribute("display", k === state.idx ? "inline" : "none");
      var st = STEPS[state.idx];
      footerTx.textContent = st.footer;
      capTx.textContent = st.caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + STEPS.length;
      if (scenes[state.idx].__upd) state.up = scenes[state.idx].__upd;
      if (state.up) state.up.update(0);
      bPlay.textContent = state.playing ? "Pause" : "Play";
    }
    function tick(ts) {
      state.raf = requestAnimationFrame(tick);
      if (!state.playing) { state.last = ts; return; }
      var dt = state.last ? ts - state.last : 16; state.last = ts;
      state.t += dt / DUR;
      if (state.up) state.up.update(clamp(state.t, 0, 1));
      if (state.t >= 1 + HOLD / DUR) {
        if (state.idx < STEPS.length - 1) goto(state.idx + 1);
        else { state.t = 1 + HOLD / DUR; state.playing = false; bPlay.textContent = "Replay"; }
      }
    }
    function play() { if (!state.raf) state.raf = requestAnimationFrame(tick); }
    bPrev.addEventListener("click", function () { goto(state.idx - 1); });
    bNext.addEventListener("click", function () { goto(state.idx + 1); });
    bPlay.addEventListener("click", function () {
      if (bPlay.textContent === "Replay") { state.playing = true; state.t = 0; goto(0); state.playing = true; play(); return; }
      state.playing = !state.playing;
      bPlay.textContent = state.playing ? "Pause" : "Play";
    });
    el._pwaDestroy = function () {
      cancelAnimationFrame(state.raf);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    var qStep = 0;
    try {
      var q = new URLSearchParams(location.search).get("step");
      if (q) qStep = parseInt(q, 10) || 0;
    } catch (e) {}
    var prm = false;
    try { prm = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    goto(qStep >= 1 && qStep <= STEPS.length ? qStep - 1 : 0);
    if (qStep >= 1 && qStep <= STEPS.length) { state.t = 1; if (state.up) state.up.update(1); }
    if (!prm && !(qStep >= 1)) { state.playing = true; play(); }
    else { state.playing = false; bPlay.textContent = "Play"; }
  }

  window.PaperAnim = { mount: mount };
})();