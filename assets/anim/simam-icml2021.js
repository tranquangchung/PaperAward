/* SimAM (ICML 2021, PMLR 139) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/simam-icml2021.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ============ scene 1 - the module in one picture ============ */
  step("SimAM never learns anything: one pass of channel statistics, a closed-form energy per neuron, then a sigmoid gain.",
    "SimAM: 7 lines of PyTorch, 0 parameters (Figure 3).",
    function (g) {
      TX(g, 60, 122, "SimAM: a closed-form energy scores every neuron, a sigmoid gain applies it", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      var hl = S("rect", { x: 44, y: 148, width: 876, height: 86, rx: 10, fill: "#12312a", opacity: 0 }, g);
      var xs = [50, 196, 342, 488, 634, 780], i;
      box(g, xs[0], 158, 116, 66, C.blue, "X", 17);
      box(g, xs[1], 158, 116, 66, C.violet, "mu, sigma", 14);
      box(g, xs[2], 158, 116, 66, C.violet, "w_t, b_t", 14);
      box(g, xs[3], 158, 116, 66, C.orange, "e*_t", 15);
      box(g, xs[4], 158, 116, 66, C.teal, "sigmoid(1/E)", 13);
      box(g, xs[5], 158, 116, 66, C.blue, "X~", 17);
      for (i = 0; i < 5; i++) arrow(g, xs[i] + 120, 191, xs[i + 1] - 6, 191, C.dim);
      TX(g, 108, 244, "feature map", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 254, 244, "one pass / channel", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 400, 244, "closed form (3-4)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 546, 244, "minimal energy (5)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 692, 244, "grouped per channel", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 838, 244, "refined features", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

      TX(g, 60, 292, "w_t = -2(t - mu_t) / ((t - mu_t)^2 + 2 sigma_t^2 + 2 lambda)      (Eqn 3)", { "font-size": 15, fill: C.sub });
      TX(g, 60, 320, "e*_t = 4(sigma^2 + lambda) / ((t - mu)^2 + 2 sigma^2 + 2 lambda)   (Eqn 5)", { "font-size": 15, fill: C.sub });
      TX(g, 60, 348, "importance = 1/e*_t        X~ = sigmoid(1/E) (x) X                (Eqn 6)", { "font-size": 15, fill: C.sub });
      TX(g, 60, 386, "No arrow above carries a learned weight: every stage is arithmetic on the channel's own values.", { "font-size": 14, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "learned parameters" },
        { x: 520, c: C.blue, label: "lines of PyTorch (Fig 3)" },
        { x: 800, c: C.orange, label: "attention resolution" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          hl.setAttribute("opacity", clamp((e - 0.3) / 0.5, 0, 1) * 0.9);
          ctr.set(["0", "7", "3-D"]);
        }
      };
    });

  /* ============ scene 2 - separability on a 1-D channel ============ */
  step("One channel as 12 neighbours plus a target: the further t sits from the channel mean, the more separable - and important - it is.",
    "Eqn (5): e* shrinks as (t - mu)^2 grows, so importance 1/e* grows with the outlier.",
    function (g) {
      TX(g, 60, 122, "Spatial suppression: a neuron that stands out from its channel scores high", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      var vals = [1, 2, 3, 1.5, 2.5, 1, 3, 2, 1.5, 2.5, 2, 3], i;
      var mu = 0, v = 0, B = 300;
      for (i = 0; i < 12; i++) mu += vals[i];
      mu /= 12;
      for (i = 0; i < 12; i++) v += (vals[i] - mu) * (vals[i] - mu);
      v /= 12;
      for (i = 0; i < 12; i++) {
        var nh = 10 + vals[i] * 10;
        S("rect", { x: 70 + i * 40, y: B - nh, width: 30, height: nh, rx: 4, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, 85 + i * 40, B + 20, String(vals[i]), { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      }
      var tgt = S("rect", { x: 70 + 12 * 40, y: B - 30, width: 30, height: 30, rx: 4, fill: "#5a1c2c", stroke: C.red, "stroke-width": 2 }, g);
      var tgtTx = TX(g, 70 + 12 * 40 + 15, B - 38, "9.0", { "font-size": 12, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 70, 344, "12 neighbour neurons of one channel (grey) + target t (red)", { "font-size": 13, fill: C.dim });
      TX(g, 70, 370, "mu = " + mu.toFixed(2) + ",  sigma^2 = " + v.toFixed(2) + "  over the neighbours (Eqn 3-4 statistics)", { "font-size": 14, fill: C.sub });

      box(g, 620, 150, 300, 190, C.blue);
      TX(g, 640, 180, "closed form for the target:", { "font-size": 14, fill: C.sub });
      var r1 = TX(g, 640, 210, "t = 2.00", { "font-size": 15, fill: C.ink });
      var r2 = TX(g, 640, 236, "w_t = 0.000", { "font-size": 15, fill: C.ink });
      var r3 = TX(g, 640, 262, "e*_t = 1.98", { "font-size": 15, fill: C.ink });
      var r4 = TX(g, 640, 288, "importance 1/e*_t = 0.51", { "font-size": 15, fill: C.teal });
      TX(g, 640, 320, "lambda = 0 here for readability", { "font-size": 12, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "target value t" },
        { x: 520, c: C.blue, label: "energy e*_t" },
        { x: 800, c: C.teal, label: "importance 1/e*_t" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var tv = lerp(2, 9, e);
          var dev = tv - mu;
          var w = -2 * dev / (dev * dev + 2 * v);
          var es = 4 * v / (dev * dev + 2 * v);
          var imp = 1 / es;
          var h = 10 + tv * 10;
          tgt.setAttribute("y", 300 - h);
          tgt.setAttribute("height", h);
          tgtTx.setAttribute("y", 300 - h - 8);
          tgtTx.textContent = tv.toFixed(1);
          r1.textContent = "t = " + tv.toFixed(2);
          r2.textContent = "w_t = " + w.toFixed(3);
          r3.textContent = "e*_t = " + es.toFixed(3);
          r4.textContent = "importance 1/e*_t = " + imp.toFixed(1);
          ctr.set([tv.toFixed(1), es.toFixed(2), imp.toFixed(1)]);
        }
      };
    });

  /* ============ scene 3 - the energy curve ============ */
  step("Plotting Eqn (5) for mu = 2, sigma^2 = 0.6: energy is a bump at the mean and collapses for outliers, so 1/e* is the importance.",
    "Eqn (5): low energy = distinctive neuron; importance is 1/e*.",
    function (g) {
      TX(g, 60, 122, "The closed-form energy e*(t): a bump at the channel mean, a collapse at outliers", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      TX(g, 60, 170, "e*(t) =", { "font-size": 16, fill: C.sub });
      TX(g, 60, 200, "4 (sigma^2 + lambda)", { "font-size": 15, fill: C.ink });
      S("line", { x1: 60, y1: 210, x2: 250, y2: 210, stroke: C.dim, "stroke-width": 1.4 }, g);
      TX(g, 60, 232, "(t - mu)^2 + 2 sigma^2 + 2 lambda", { "font-size": 15, fill: C.ink });
      TX(g, 60, 280, "numerator fixed by the channel noise;", { "font-size": 14, fill: C.dim });
      TX(g, 60, 302, "denominator grows with the deviation", { "font-size": 14, fill: C.dim });
      TX(g, 60, 324, "(t - mu)^2, so far neurons get small e*.", { "font-size": 14, fill: C.dim });

      box(g, 470, 145, 450, 215, C.line);
      var mu = 2.0, v = 0.6, pts = [], i, tv, ev;
      for (i = 0; i <= 60; i++) {
        tv = i / 6;
        ev = 4 * v / ((tv - mu) * (tv - mu) + 2 * v);
        pts.push((500 + tv * 38) + "," + (340 - ev * 80));
      }
      S("polyline", { points: pts.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2.2 }, g);
      S("line", { x1: 500, y1: 340, x2: 890, y2: 340, stroke: C.dim, "stroke-width": 1.4 }, g);
      S("line", { x1: 500, y1: 340, x2: 500, y2: 165, stroke: C.dim, "stroke-width": 1.4 }, g);
      TX(g, 695, 356, "neuron value t", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 486, 250, "e*", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      var dOrd = S("circle", { cx: 500 + 2 * 38, cy: 340 - 2 * 80, r: 6, fill: C.teal }, g);
      var dOut = S("circle", { cx: 500 + 9 * 38, cy: 340 - 0.048 * 80, r: 6, fill: C.red }, g);
      TX(g, 500 + 2 * 38 + 12, 340 - 2 * 80 + 4, "ordinary: 1/e* = 0.5", { "font-size": 13, fill: C.teal });
      TX(g, 500 + 9 * 38 - 8, 340 - 0.048 * 80 - 10, "outlier: 1/e* = 20.9", { "font-size": 13, fill: C.red, "text-anchor": "end" });
      var dot = S("circle", { cx: 500, cy: 340 - 2 * 80, r: 7, fill: C.orange, stroke: C.ink, "stroke-width": 1.5 }, g);

      var ctr = makeCounters(g, [
        { x: 240, c: C.orange, label: "sweeping t" },
        { x: 520, c: C.blue, label: "energy e*(t)" },
        { x: 800, c: C.teal, label: "importance 1/e*" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          tv = lerp(0, 10, e);
          ev = 4 * v / ((tv - mu) * (tv - mu) + 2 * v);
          dot.setAttribute("cx", 500 + tv * 38);
          dot.setAttribute("cy", 340 - Math.min(ev, 2.4) * 80);
          ctr.set([tv.toFixed(1), ev.toFixed(2), (1 / ev).toFixed(1)]);
        }
      };
    });

  /* ============ scene 4 - one 4x4 channel scored ============ */
  step("A whole 4x4 channel in one pass of statistics: squared deviations d, variance v, then E_inv = d/(4(v+lambda)) + 0.5 per cell.",
    "Fig 3: d = (X-u)^2, v = sum(d)/n, E_inv = d/(4(v+lambda)) + 0.5.",
    function (g) {
      TX(g, 60, 122, "One pass of statistics scores all 16 neurons of a channel (Figure 3 lines)", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      var vals = [2.0, 2.2, 2.0, 2.4, 2.0, 9.0, 2.2, 2.0, 2.4, 2.0, 2.2, 2.0, 2.0, 2.4, 2.0, 2.2];
      var u = 0, i, j, sumd = 0, d = [];
      for (i = 0; i < 16; i++) u += vals[i];
      u /= 16;
      for (i = 0; i < 16; i++) { d[i] = (vals[i] - u) * (vals[i] - u); sumd += d[i]; }
      var v = sumd / 15;
      var cells = [], gains = [];
      for (i = 0; i < 16; i++) {
        var ei = d[i] / (4 * (v + 1e-4)) + 0.5;
        var gn = 1 / (1 + Math.exp(-ei));
        gains.push(gn);
        cells.push(S("rect", { x: 80 + (i % 4) * 58, y: 150 + Math.floor(i / 4) * 58, width: 52, height: 52, rx: 6, fill: "#2dd4a7", opacity: 0 }, g));
        S("rect", { x: 80 + (i % 4) * 58, y: 150 + Math.floor(i / 4) * 58, width: 52, height: 52, rx: 6, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
        TX(g, 80 + (i % 4) * 58 + 26, 150 + Math.floor(i / 4) * 58 + 31, vals[i].toFixed(1), { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      }
      TX(g, 80, 398, "cell value X; teal tint = sigmoid gain applied to it", { "font-size": 13, fill: C.dim });

      box(g, 420, 150, 500, 210, C.blue);
      var lines = [
        "n = X.shape[2] * X.shape[3] - 1        # 15",
        "d = (X - X.mean(dim=[2,3])).pow(2)     # squared dev.",
        "v = d.sum(dim=[2,3]) / n               # " + v.toFixed(2),
        "E_inv = d / (4 * (v + lambda)) + 0.5",
        "return X * sigmoid(E_inv)"
      ];
      var txs = [];
      for (i = 0; i < lines.length; i++) txs.push(TX(g, 440, 185 + i * 34, lines[i], { "font-size": 14, fill: C.ink, opacity: 0 }));
      TX(g, 440, 350 - 4, "u = " + u.toFixed(2) + ";  the 9.0 cell gets E_inv = " + (d[5] / (4 * (v + 1e-4)) + 0.5).toFixed(2) + " -> gain " + gains[5].toFixed(2), { "font-size": 13, fill: C.sub });

      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "channel mean u" },
        { x: 520, c: C.violet, label: "variance v" },
        { x: 800, c: C.teal, label: "gain on the 9.0 cell" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 16; i++) {
            cells[i].setAttribute("opacity", clamp((e - i / 16 * 0.5) / 0.5, 0, 1) * gains[i] * 0.85);
          }
          for (i = 0; i < 5; i++) txs[i].setAttribute("opacity", clamp((e - i * 0.15) * 4, 0, 1));
          ctr.set([u.toFixed(2), v.toFixed(2), gains[5].toFixed(2)]);
        }
      };
    });
  /* ============ scene 5 - where it plugs in ============ */
  step("SimAM drops into any CNN backbone: one module after the second conv of each block, nothing else changes.",
    "Inserted after the second conv of every block; no other change to the backbone.",
    function (g) {
      TX(g, 60, 122, "Plug-and-play: after the second conv of every residual block", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      var xs = [70, 280, 490, 700], labs = ["conv 3x3", "conv 3x3", "SimAM", "conv 3x3 + sum"], i;
      for (i = 0; i < 4; i++) {
        box(g, xs[i], 180, 150, 64, i === 2 ? C.teal : C.dim, labs[i], 15);
      }
      arrow(g, 222, 212, 276, 212, C.line);
      arrow(g, 432, 212, 486, 212, C.line);
      arrow(g, 642, 212, 696, 212, C.line);
      var hl = S("rect", { x: 484, y: 174, width: 162, height: 76, rx: 9, fill: "none", stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);
      TX(g, 565, 280, "one per block", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });

      TX(g, 60, 322, "Same depths, same widths, same training recipes - only the gain is new.", { "font-size": 14, fill: C.sub });
      TX(g, 60, 350, "ResNet / PreResNet / WideResNet / MobileNetV2 on CIFAR-10 and ImageNet;", { "font-size": 14, fill: C.sub });
      TX(g, 60, 378, "also Faster R-CNN and Mask R-CNN backbones on COCO (Table 4).", { "font-size": 14, fill: C.sub });

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "added parameters" },
        { x: 560, c: C.blue, label: "PyTorch lines (Figure 3)" }
      ]);
      ctr.set(["0", "7"]);
      return {
        update: function (t) {
          hl.setAttribute("opacity", ease(t) * 0.9);
        }
      };
    });

  /* ============ scene 6 - Table 2 CIFAR-10 bars ============ */
  step("Table 2, five trials per cell: every backbone gains Top-1 on CIFAR-10 while adding zero parameters.",
    "Table 2 (5 trials): +0.18 to +0.50 Top-1 on CIFAR-10 with exactly 0 added parameters.",
    function (g) {
      TX(g, 60, 122, "CIFAR-10 Top-1 (%): baseline vs +SimAM (Table 2)", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      S("rect", { x: 560, y: 142, width: 16, height: 14, rx: 3, fill: C.dim }, g);
      TX(g, 584, 154, "baseline", { "font-size": 13, fill: C.sub });
      S("rect", { x: 690, y: 142, width: 16, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 714, 154, "+SimAM", { "font-size": 13, fill: C.sub });

      var rows = [
        ["ResNet-20", 92.33, 92.73], ["ResNet-56", 93.58, 93.76],
        ["ResNet-110", 94.51, 94.72], ["MNv2", 91.86, 92.36]
      ];
      var xs = [110, 310, 510, 710], B = 370, i, base = [], sim = [], vals = [];
      for (i = 0; i < 4; i++) {
        var hb = (rows[i][1] - 90) * 36, hs = (rows[i][2] - 90) * 36;
        base.push(S("rect", { x: xs[i], y: B, width: 56, height: 0, rx: 4, fill: C.dim }, g));
        sim.push(S("rect", { x: xs[i] + 66, y: B, width: 56, height: 0, rx: 4, fill: C.teal }, g));
        vals.push([hb, hs]);
        TX(g, xs[i] + 28, B - hb - 8, rows[i][1].toFixed(2), { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(g, xs[i] + 94, B - hs - 8, rows[i][2].toFixed(2), { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
        TX(g, xs[i] + 58, 396, rows[i][0], { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      }
      S("line", { x1: 60, y1: B, x2: 860, y2: B, stroke: C.line, "stroke-width": 1.5 }, g);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 4; i++) {
            base[i].setAttribute("height", vals[i][0] * e);
            base[i].setAttribute("y", B - vals[i][0] * e);
            sim[i].setAttribute("height", vals[i][1] * e);
            sim[i].setAttribute("y", B - vals[i][1] * e);
          }
        }
      };
    });

  /* ============ scene 7 - headline: ImageNet R101 + FPS ============ */
  step("The headline (Table 3): ResNet-101 on ImageNet gains +0.83 Top-1 from a module with zero parameters.",
    "Headline: +0.83 Top-1 on ImageNet ResNet-101 with exactly zero added parameters.",
    function (g) {
      TX(g, 60, 122, "ImageNet (Table 3): ResNet-101 +0.83 Top-1, and what attention costs in FPS", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      var rows = [
        ["R18 baseline", 215, C.dim], ["R18 + SimAM", 147, C.teal],
        ["R18 + SE", 144, C.blue], ["R18 + CBAM", 78, C.orange]
      ];
      var bars = [], ws = [], i;
      for (i = 0; i < 4; i++) {
        TX(g, 60, 215 + i * 36, rows[i][0], { "font-size": 14, fill: C.ink });
        bars.push(S("rect", { x: 300, y: 200 + i * 36, width: 0, height: 20, rx: 4, fill: rows[i][2] }, g));
        ws.push(rows[i][1] * 1.8);
        TX(g, 300 + ws[i] + 10, 215 + i * 36, rows[i][1] + " FPS", { "font-size": 14, fill: C.sub });
      }
      TX(g, 60, 360, "SE buys +0.57 Top-1 with +4.743M params; SimAM buys +0.83 with 0 params.", { "font-size": 14, fill: C.sub });
      TX(g, 60, 388, "FPS on a single GTX 1080 Ti (Table 3); ResNet-18 keeps 147 FPS with SimAM.", { "font-size": 14, fill: C.sub });

      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "R101 Top-1 acc (%)" },
        { x: 500, c: C.blue, label: "added params (M)" },
        { x: 800, c: C.violet, label: "Top-1 gain" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 4; i++) bars[i].setAttribute("width", ws[i] * e);
          ctr.set([(77.82 + 0.83 * e).toFixed(2), "0.000", "+" + (0.83 * e).toFixed(2)]);
        }
      };
    });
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
    TX(svg, 40, 54, "SimAM: attention with zero parameters", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A closed-form energy over channel statistics scores every neuron; a sigmoid gain applies it.",
      { "font-size": 17, fill: C.sub });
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
