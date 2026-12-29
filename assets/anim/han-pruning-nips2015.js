/* Learning Both Weights and Connections for Efficient Neural Networks — animated explainer.
 * Song Han, Jeff Pool, John Tran, William J. Dally — NeurIPS 2015.
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/svrg-nips2013.js.
 * Usage: <script src="assets/anim/han-pruning-nips2015.js"></script>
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
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }
  function path(pts) {
    var d = "M", i;
    for (i = 0; i < pts.length; i++) d += pts[i][0].toFixed(1) + " " + pts[i][1].toFixed(1) + (i < pts.length - 1 ? " L " : "");
    return d;
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* arrow with a proper head */
  function ARR(parent, x1, y1, x2, y2, color, w) {
    var g = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 3, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 11, sp = 0.42;
    var p = [[x2, y2],
      [x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)],
      [x2 - L * Math.cos(ang + sp), y2 - L * Math.sin(ang + sp)]];
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }
  function axes(g, x0, y0, x1, y1) {
    S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.grey, "stroke-width": 1.5 }, g);
    S("line", { x1: x0, y1: y0, x2: x0, y2: y1, stroke: C.grey, "stroke-width": 1.5 }, g);
  }
  /* polyline with progressive draw: returns {el, set(e)} */
  function drawPath(g, pts, color, w) {
    var el = S("path", { d: path(pts), fill: "none", stroke: color, "stroke-width": w || 3, "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
    var total = 0, i;
    for (i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    el.setAttribute("stroke-dasharray", total);
    return {
      el: el,
      set: function (e) { el.setAttribute("stroke-dashoffset", total * (1 - e)); el.setAttribute("opacity", e > 0.001 ? 1 : 0); }
    };
  }

  /* ============ scene builders ============ */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: the redundancy problem — data movement is the enemy ---- */
  step(
    "AlexNet's 61M weights are mostly redundant. Fetching them from DRAM is what burns the power, not the math.",
    "One 32-bit on-chip SRAM access ≈ 5 pJ · one 32-bit off-chip DRAM access ≈ 640 pJ (Section 1) — memory access dominates energy.",
    function (g) {
      TX(g, 60, 138, "Energy per operation (45 nm, Table in Fig. 1)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* energy bars */
      var base = 410, i;
      var bars = [
        { x: 120, h: 6, c: C.teal, v: "5 pJ", lab: "one SRAM access" },
        { x: 300, h: 230, c: C.red, v: "640 pJ", lab: "one DRAM access" }
      ];
      S("line", { x1: 80, y1: base, x2: 440, y2: base, stroke: C.grey, "stroke-width": 1.5 }, g);
      var rects = [], vls = [], lbs = [];
      for (i = 0; i < bars.length; i++) {
        rects.push(S("rect", { x: bars[i].x, y: base, width: 64, height: 0, rx: 4, fill: bars[i].c }, g));
        vls.push(TX(g, bars[i].x + 32, base - bars[i].h - 12, bars[i].v,
          { "font-size": 19, "font-weight": 800, fill: bars[i].c, "text-anchor": "middle", opacity: 0 }));
        lbs.push(TX(g, bars[i].x + 32, base + 26, bars[i].lab,
          { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      var badge = TX(g, 246, 260, "≈ 700×", { "font-size": 22, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      /* dense network, right side */
      TX(g, 680, 138, "…but the network is dense anyway", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var A = [], B = [], D = [], r, cIdx;
      for (i = 0; i < 4; i++) A.push([585, 190 + i * 56]);
      for (i = 0; i < 6; i++) B.push([745, 165 + i * 50]);
      for (i = 0; i < 2; i++) D.push([880, 230 + i * 60]);
      var wires = [];
      for (r = 0; r < A.length; r++) for (cIdx = 0; cIdx < B.length; cIdx++)
        wires.push(S("line", { x1: A[r][0], y1: A[r][1], x2: B[cIdx][0], y2: B[cIdx][1], stroke: C.teal, "stroke-width": 1, opacity: 0 }, g));
      for (r = 0; r < B.length; r++) for (cIdx = 0; cIdx < D.length; cIdx++)
        wires.push(S("line", { x1: B[r][0], y1: B[r][1], x2: D[cIdx][0], y2: D[cIdx][1], stroke: C.teal, "stroke-width": 1, opacity: 0 }, g));
      var nodes = A.concat(B).concat(D), nd;
      for (i = 0; i < nodes.length; i++) {
        nd = nodes[i];
        S("circle", { cx: nd[0], cy: nd[1], r: 9, fill: C.bg, stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      }
      var pow = TX(g, 680, 452, "", { "font-size": 32, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      var connTx = TX(g, 680, 478, "1B connections fetched 20×/s", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e1 = ph(t, 0.05, 0.45), e2 = ph(t, 0.35, 0.6), e3 = ph(t, 0.45, 0.75), e4 = ph(t, 0.6, 0.95);
          for (i = 0; i < bars.length; i++) {
            rects[i].setAttribute("height", Math.max(0.5, bars[i].h * e1));
            rects[i].setAttribute("y", base - Math.max(0.5, bars[i].h * e1));
          }
          for (i = 0; i < vls.length; i++) { vls[i].setAttribute("opacity", e2); lbs[i].setAttribute("opacity", e2); }
          badge.setAttribute("opacity", e2);
          for (i = 0; i < wires.length; i++) wires[i].setAttribute("opacity", 0.16 * e3);
          var circ = g.querySelectorAll("circle");
          for (i = 0; i < circ.length; i++) circ[i].setAttribute("opacity", e3);
          pow.textContent = (12.8 * e4).toFixed(1) + " W";
          connTx.setAttribute("opacity", e4);
        }
      };
    });

  /* ---- Scene 2: the three-step pipeline ---- */
  step(
    "The pipeline: train once, then alternate pruning and retraining. Each round deletes what the network can live without.",
    "One threshold per layer: keep |w| ≥ q·σℓ. Prune + retrain repeated (5× for AlexNet) pushes 5× sparsity to 9×.",
    function (g) {
      var by = 210, bh = 88, bw = 190;
      var boxes = [
        { x: 60, t: "1 · Train", s: "normal SGD on the full net", c: C.blue },
        { x: 330, t: "2 · Prune", s: "zero |w| < q·σℓ per layer", c: C.red },
        { x: 600, t: "3 · Retrain", s: "fine-tune the survivors", c: C.teal }
      ];
      var boxEls = [], i;
      for (i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: b.x, y: by, width: bw, height: bh, rx: 12, fill: C.bg, stroke: b.c, "stroke-width": 2.5 }, grp);
        TX(grp, b.x + bw / 2, by + 34, b.t, { "font-size": 21, "font-weight": 800, fill: b.c, "text-anchor": "middle" });
        TX(grp, b.x + bw / 2, by + 62, b.s, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        boxEls.push(grp);
      }
      var ar1 = ARR(g, 258, by + bh / 2, 322, by + bh / 2, C.dim, 3);
      var ar2 = ARR(g, 528, by + bh / 2, 592, by + bh / 2, C.dim, 3);
      ar1.setAttribute("opacity", 0); ar2.setAttribute("opacity", 0);
      /* loop arrow over the top: retrain -> prune */
      var loop = S("path", {
        d: "M 695 " + (by - 4) + " C 695 120, 425 120, 425 " + (by - 8),
        fill: "none", stroke: C.orange, "stroke-width": 3, "stroke-dasharray": "7 6", opacity: 0
      }, g);
      var loopHead = S("path", { d: "M 425 " + (by - 6) + " l -6 -12 l 12 0 z", fill: C.orange, opacity: 0 }, g);
      var loopTx = TX(g, 560, 116, "× 5 iterations", { "font-size": 17, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      /* bottom badge */
      var badgeG = S("g", { opacity: 0 }, g);
      S("rect", { x: 210, y: 360, width: 540, height: 64, rx: 12, fill: C.teal, opacity: 0.12 }, badgeG);
      S("rect", { x: 210, y: 360, width: 540, height: 64, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, badgeG);
      TX(badgeG, 480, 388, "AlexNet: 61M → 6.7M params (9×), same accuracy", { "font-size": 18, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(badgeG, 480, 412, "dead neurons dropped for free · FLOPs 3× fewer", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 466, "Fig. 2 — “Three-Step Training Pipeline.”", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (i = 0; i < boxEls.length; i++) boxEls[i].setAttribute("opacity", ph(t, 0.05 + i * 0.16, 0.18 + i * 0.16));
          ar1.setAttribute("opacity", ph(t, 0.2, 0.34));
          ar2.setAttribute("opacity", ph(t, 0.38, 0.52));
          var eL = ph(t, 0.55, 0.75);
          loop.setAttribute("opacity", eL); loopHead.setAttribute("opacity", eL); loopTx.setAttribute("opacity", eL);
          badgeG.setAttribute("opacity", ph(t, 0.78, 0.95));
        }
      };
    });

  /* ---- Scene 3: thresholding a layer's weights ---- */
  step(
    "Per-layer thresholding: every weight smaller than q·σℓ is deleted. Small weights carry little signal; big weights survive.",
    "Threshold = q × std of that layer's weights (a Caffe mask). Zeroed weights are restored at retraining.",
    function (g) {
      TX(g, 480, 134, "Weight histogram of one layer (before pruning)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var x0 = 150, x1 = 810, base = 384, nb = 33, i;
      axes(g, x0, base, x1 + 14, 170);
      TX(g, 480, base + 30, "weight value  (σℓ = std of this layer)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var bw = (x1 - x0) / nb - 3;
      var bars = [], zs = [], q = 0.9, zq = q; /* z in units of sigma, [-4, 4] */
      function xOf(z) { return x0 + (z + 4) / 8 * (x1 - x0); }
      for (i = 0; i < nb; i++) {
        var z = -4 + 8 * i / (nb - 1);
        var h = 188 * Math.exp(-z * z / 2);
        var inBand = Math.abs(z) < zq;
        bars.push(S("rect", { x: xOf(z) - bw / 2, y: base, width: bw, height: 0, rx: 2, fill: inBand ? C.red : C.teal, opacity: inBand ? 0.85 : 0.9 }, g));
        zs.push({ z: z, h: h, inBand: inBand });
      }
      /* band + threshold lines */
      var band = S("rect", { x: xOf(-zq), y: 176, width: xOf(zq) - xOf(-zq), height: base - 176, fill: C.red, opacity: 0 }, g);
      var lnL = S("line", { x1: xOf(-zq), y1: 176, x2: xOf(-zq), y2: base, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var lnR = S("line", { x1: xOf(zq), y1: 176, x2: xOf(zq), y2: base, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var tL = TX(g, xOf(-zq), 166, "−qσℓ", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var tR = TX(g, xOf(zq), 166, "+qσℓ", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var kL = TX(g, x0 + 40, 428, "kept: |w| ≥ qσℓ", { "font-size": 15, fill: C.teal, opacity: 0 });
      var kM = TX(g, 480, 428, "→ set to 0", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var kR = TX(g, x1 - 40, 428, "kept: |w| ≥ qσℓ", { "font-size": 15, fill: C.teal, "text-anchor": "end", opacity: 0 });
      TX(g, 480, 466, "Fig. 3 — “Synapses and neurons before and after pruning.”", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var eB = ph(t, 0.05, 0.4), eT = ph(t, 0.42, 0.6), eZ = ph(t, 0.62, 0.95), i2;
          for (i2 = 0; i2 < nb; i2++) {
            var zz = zs[i2];
            var h = zz.h * eB;
            if (zz.inBand) h = h * (1 - eZ) + 3 * eZ;
            bars[i2].setAttribute("height", Math.max(1, h));
            bars[i2].setAttribute("y", base - Math.max(1, h));
            if (zz.inBand) bars[i2].setAttribute("fill", eZ > 0.5 ? C.grey : C.red);
          }
          band.setAttribute("opacity", 0.07 * eT);
          lnL.setAttribute("opacity", eT); lnR.setAttribute("opacity", eT);
          tL.setAttribute("opacity", eT); tR.setAttribute("opacity", eT);
          kL.setAttribute("opacity", eZ); kM.setAttribute("opacity", eZ); kR.setAttribute("opacity", eZ);
        }
      };
    });

  /* ---- Scene 4: why iterate — the trade-off curve (schematic of Fig. 5) ---- */
  step(
    "Pruning only a little at a time wins: each prune→retrain round finds better connections than one aggressive cut.",
    "AlexNet (Fig. 5): one-shot pruning collapses beyond ~3×; iterating reaches ~9–10× with no accuracy loss.",
    function (g) {
      TX(g, 480, 132, "Accuracy vs. compression — schematic of Fig. 5 (AlexNet, ImageNet)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var X0 = 150, X1 = 850, Y0 = 404, Y1 = 176, i;
      function px(x) { return X0 + (x - 1) / 9 * (X1 - X0); }
      function py(drop) { return Y0 - drop / 8 * (Y0 - Y1); }
      axes(g, X0, Y0, X1 + 16, Y1 - 14);
      var ticks = [1, 3, 5, 7, 9, 10];
      for (i = 0; i < ticks.length; i++) {
        TX(g, px(ticks[i]), Y0 + 26, ticks[i] + "×", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 500, Y0 + 52, "compression factor", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var drops = [2, 4, 6, 8];
      for (i = 0; i < drops.length; i++) {
        S("line", { x1: X0, y1: py(drops[i]), x2: X1, y2: py(drops[i]), stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 5" }, g);
        TX(g, X0 - 12, py(drops[i]) + 5, "−" + drops[i] + "%", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      }
      TX(g, 60, 280, "top-5 error increase", { "font-size": 14, fill: C.dim, transform: "rotate(-90 60 280)", "text-anchor": "middle" });
      /* curves */
      function pts(fn, a, b) { var out = [], n = 60, k; for (k = 0; k <= n; k++) { var x = a + (b - a) * k / n; out.push([px(x), py(fn(x))]); } return out; }
      var fRed = function (x) { return x <= 2.5 ? 0 : Math.min(8, 8 * Math.pow((x - 2.5) / 2.5, 1.6)); };
      var fOra = function (x) { return 0.06 * (x - 1) * (x - 1); };
      var fTea = function (x) { return 0.012 * Math.pow(x - 1, 1.6); };
      var cR = drawPath(g, pts(fRed, 1, 5), C.red, 3.5);
      var cO = drawPath(g, pts(fOra, 1, 10), C.orange, 3.5);
      var cT = drawPath(g, pts(fTea, 1, 10), C.teal, 3.5);
      /* endpoint markers + notes */
      var mR = S("circle", { cx: px(2.5), cy: py(0), r: 5, fill: C.red, opacity: 0 }, g);
      var nR = TX(g, px(2.5) - 10, py(0) - 16, "prune only — breaks at ≈3×", { "font-size": 14, fill: C.red, "text-anchor": "end", opacity: 0 });
      var nO = TX(g, px(8.6), py(fOra(8.6)) - 16, "prune + retrain", { "font-size": 14, fill: C.orange, "text-anchor": "end", opacity: 0 });
      var mT = S("circle", { cx: px(10), cy: py(fTea(10)), r: 5, fill: C.teal, opacity: 0 }, g);
      var nT = TX(g, px(10) - 8, py(fTea(10)) - 14, "iterative — ≈10×, flat", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "end", opacity: 0 });
      return {
        update: function (t) {
          var eR = ph(t, 0.08, 0.4), eO = ph(t, 0.3, 0.62), eT = ph(t, 0.52, 0.88);
          cR.set(eR); cO.set(eO); cT.set(eT);
          mR.setAttribute("opacity", ph(t, 0.36, 0.46)); nR.setAttribute("opacity", ph(t, 0.36, 0.46));
          nO.setAttribute("opacity", ph(t, 0.58, 0.68));
          mT.setAttribute("opacity", eT > 0.99 ? 1 : 0); nT.setAttribute("opacity", ph(t, 0.86, 0.96));
        }
      };
    });

  /* ---- Scene 5: results (Table 1) ---- */
  step(
    "Results (Table 1): 9–13× fewer parameters with no accuracy drop — sometimes even slightly better.",
    "Params: AlexNet 61M→6.7M (9×) · VGG-16 138M→10.3M (13×) · LeNet 267K→22K (12×) · AlexNet FLOPs 3× fewer",
    function (g) {
      TX(g, 480, 126, "Parameters before vs. after pruning (Table 1)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 150, "bar height ∝ log₁₀(count)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var base = 404, i, j;
      var groups = [
        { cx: 220, name: "AlexNet", before: "61M", after: "6.7M", ratio: "9×", hb: 144, ha: 115 },
        { cx: 480, name: "VGG-16", before: "138M", after: "10.3M", ratio: "13×", hb: 154, ha: 120 },
        { cx: 740, name: "LeNet-300-100", before: "267K", after: "22K", ratio: "12×", hb: 73, ha: 40 }
      ];
      var bars = [], labs = [], bad = [];
      axes(g, 90, base, 900, 172);
      for (i = 0; i < groups.length; i++) {
        var gr = groups[i];
        var bw2 = 56, gap = 12;
        var xb = gr.cx - bw2 - gap / 2, xa = gr.cx + gap / 2;
        bars.push(S("rect", { x: xb, y: base, width: bw2, height: 0, rx: 3, fill: C.grey }, g));
        bars.push(S("rect", { x: xa, y: base, width: bw2, height: 0, rx: 3, fill: C.teal }, g));
        labs.push(TX(g, xb + bw2 / 2, base - gr.hb - 10, gr.before, { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        labs.push(TX(g, xa + bw2 / 2, base - gr.ha - 10, gr.after, { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
        bad.push(TX(g, gr.cx, base + 30, gr.name, { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
        bad.push(TX(g, gr.cx, base + 56, gr.ratio + " fewer params", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      }
      TX(g, 480, 478, "top-5 error: AlexNet 19.73%→19.67%  ·  VGG-16 11.32%→10.88% — slightly better after pruning!", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var accTx = g.querySelector("text:last-child");
      return {
        update: function (t) {
          var eB = ph(t, 0.05, 0.45), eA = ph(t, 0.35, 0.75), i2;
          for (i2 = 0; i2 < bars.length; i2 += 2) {
            var hb = groups[i2 / 2].hb * eB, ha = groups[i2 / 2].ha * eA;
            bars[i2].setAttribute("height", Math.max(1, hb)); bars[i2].setAttribute("y", base - Math.max(1, hb));
            bars[i2 + 1].setAttribute("height", Math.max(1, ha)); bars[i2 + 1].setAttribute("y", base - Math.max(1, ha));
            labs[i2].setAttribute("opacity", ph(t, 0.4, 0.5));
            labs[i2 + 1].setAttribute("opacity", ph(t, 0.7, 0.8));
            bad[i2 + 1].setAttribute("opacity", ph(t, 0.75, 0.9));
          }
          accTx.setAttribute("opacity", ph(t, 0.85, 1));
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
    TX(svg, 40, 54, "Pruning: delete the weights that don't matter", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Train → prune → retrain: 9–13× fewer parameters, same accuracy, and far less energy.", { "font-size": 17, fill: C.sub });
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