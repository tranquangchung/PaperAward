/* lpips-cvpr2018 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js and assets/anim/dropout-jmlr2014.js.
 * Usage: <script src="assets/anim/lpips-cvpr2018.js"></script>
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* pseudo-random but deterministic: stable per (i, phase) */
  function rnd(i, phase) { return ((i * 37 + phase * 91 + 13) * 2654435761 % 997) / 997; }

  /* 8×8 cell "image patch" built from deterministic noise */
  function patch(g, x, y, seed, hue, sat, base, spread) {
    for (var i = 0; i < 64; i++) {
      var cx = x + (i % 8) * 12, cy = y + Math.floor(i / 8) * 12;
      var v = base + (rnd(i, seed) - 0.5) * spread;
      S("rect", { x: cx, y: cy, width: 12, height: 12, fill: "hsl(" + hue + "," + sat + "%," + Math.round(clamp(v, 8, 88)) + "%)" }, g);
    }
  }

  /* ============ scene 1 — the 2AFC question ============ */
  step("The data: for each reference patch, two distorted versions — humans answer which is closer. BAPPS collects 484k such judgments.",
    "Section 3: two-alternative forced choice (2AFC) — the primitive every metric is scored against",
    function (g) {
      TX(g, 60, 140, "Which patch is closer to the reference?", { "font-size": 18, "font-weight": 700, fill: C.teal });
      var px = [110, 400, 645], seeds = [5, 17, 42];
      patch(g, px[0], 165, seeds[0], 200, 35, 55, 26);   /* reference */
      patch(g, px[1], 165, seeds[1], 200, 30, 55, 30);   /* mild distortion */
      patch(g, px[2], 165, seeds[2], 190, 45, 52, 60);   /* strong distortion */
      S("rect", { x: px[0] - 3, y: 162, width: 102, height: 102, fill: "none", stroke: C.ink, "stroke-width": 1.6, opacity: 0.7 }, g);
      S("rect", { x: px[1] - 3, y: 162, width: 102, height: 102, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
      S("rect", { x: px[2] - 3, y: 162, width: 102, height: 102, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, px[0] + 48, 292, "reference x₀", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
      TX(g, px[1] + 48, 292, "distorted A", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(g, px[2] + 48, 292, "distorted B", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      /* arrows reference -> A and B */
      S("line", { x1: px[0] + 104, y1: 200, x2: px[1] - 12, y2: 200, stroke: C.dim, "stroke-width": 1.4, "stroke-dasharray": "4 4" }, g);
      S("line", { x1: px[0] + 104, y1: 240, x2: px[2] - 12, y2: 240, stroke: C.dim, "stroke-width": 1.4, "stroke-dasharray": "4 4" }, g);
      /* answer ring on A */
      var ring = S("rect", { x: px[1] - 7, y: 158, width: 114, height: 114, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2.6, opacity: 0 }, g);
      var ansTx = TX(g, 400, 330, "A — the milder distortion — is the human choice", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 60, 386, "2AFC protocol: per pair, humans pick the closer patch;", { "font-size": 14, fill: C.sub });
      TX(g, 60, 408, "2 judgments per pair in training, 5 in test.", { "font-size": 14, fill: C.sub });
      var noteTx = TX(g, 60, 448, "BAPPS: 484k judgments · 22 distortion algorithms · real algorithm outputs too", { "font-size": 14, "font-weight": 700, fill: C.orange, opacity: 0 });
      return {
        update: function (t) {
          var f = ease(t * 1.7 - 0.5);
          ring.setAttribute("opacity", f);
          ansTx.setAttribute("opacity", f);
          noteTx.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
        }
      };
    });

  /* ============ scene 2 — the metric pipeline ============ */
  step("LPIPS = weighted ℓ² distance between normalized deep features of two patches: extract, normalize, scale each layer by a learned wₗ, average, sum.",
    "Equation 1: d(x,x₀) = Σₗ (1/HₗWₗ) Σ pixels ‖ wₗ ⊙ (ŷˡ(x) − ŷˡ(x₀)) ‖₂²",
    function (g) {
      TX(g, 60, 140, "One pass through a CNN, then one weighted distance", { "font-size": 17, "font-weight": 700, fill: C.blue });
      /* top chain */
      var boxes = [
        { x: 60, w: 150, lab: ["patches", "x  and  x₀"] },
        { x: 250, w: 130, lab: ["CNN φ", "(AlexNet/VGG)"] },
        { x: 420, w: 170, lab: ["channel-normalize", "ŷ = (y−μ)/σ"] },
        { x: 630, w: 200, lab: ["per-layer diff", "ŷˡ(x) − ŷˡ(x₀)"] }
      ];
      for (var b = 0; b < boxes.length; b++) {
        var B = boxes[b];
        S("rect", { x: B.x, y: 160, width: B.w, height: 62, rx: 10, fill: "#151c24", stroke: C.line, "stroke-width": 1.4 }, g);
        TX(g, B.x + B.w / 2, 185, B.lab[0], { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        TX(g, B.x + B.w / 2, 207, B.lab[1], { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        if (b < boxes.length - 1) {
          S("line", { x1: B.x + B.w + 3, y1: 191, x2: boxes[b + 1].x - 5, y2: 191, stroke: C.teal, "stroke-width": 1.8 }, g);
          S("path", { d: "M" + (boxes[b + 1].x - 12) + " 186 L" + (boxes[b + 1].x - 4) + " 191 L" + (boxes[b + 1].x - 12) + " 196 Z", fill: C.teal }, g);
        }
      }
      /* layer columns */
      var lx = [110, 262, 414, 566, 718], names = ["conv1", "conv2", "conv3", "conv4", "conv5"];
      var hts = [46, 78, 104, 88, 62]; /* illustrative wₗ heights — learned, not from the paper */
      var bars = [];
      for (var i = 0; i < 5; i++) {
        TX(g, lx[i] + 44, 262, names[i], { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        var bar = S("rect", { x: lx[i] + 14, y: 380, width: 60, height: 0, rx: 4, fill: C.teal, opacity: 0.85 }, g);
        var wt = TX(g, lx[i] + 44, 400, "× wₗ", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        TX(g, lx[i] + 44, 246, "‖wₗ ⊙ diff‖₂²", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
        bars.push(bar);
        if (i < 4) S("text", { x: lx[i] + 112, y: 340, fill: C.dim, "font-size": 16 }, g).textContent = "+";
      }
      S("line", { x1: 60, y1: 412, x2: 840, y2: 412, stroke: C.line, "stroke-width": 1 }, g);
      var eqTx = TX(g, 450, 448, "d(x,x₀)  =  Σₗ (1/HₗWₗ) Σ pixels  ‖ wₗ ⊙ (ŷˡ(x) − ŷˡ(x₀)) ‖₂²", { "font-size": 16, "text-anchor": "middle", "font-weight": 700, fill: C.ink, opacity: 0 });
      var noteTx = TX(g, 450, 472, "bar heights illustrative — wₗ is learned on BAPPS (Section 4.2)", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var f = ease(clamp(t * 1.8 - i * 0.12, 0, 1));
            bars[i].setAttribute("height", hts[i] * f);
            bars[i].setAttribute("y", 380 - hts[i] * f);
          }
          var q = ease(clamp(t * 2 - 0.9, 0, 1));
          eqTx.setAttribute("opacity", q);
          noteTx.setAttribute("opacity", q);
        }
      };
    });

  /* ============ scene 3 — calibrating G on human judgments ============ */
  step("The weights wₗ come from a tiny network G trained so its output is the probability that patch 1 is closer — fitted to human 2AFC answers with cross-entropy.",
    "Equations 2 + 3: p̂ = G(feature diff); loss = −[y·log p̂ + (1−y)·log(1−p̂)] over 484k judgments",
    function (g) {
      TX(g, 60, 140, "Learn the scale wₗ from humans, not by hand", { "font-size": 17, "font-weight": 700, fill: C.purple });
      /* feature-diff stack */
      for (var i = 0; i < 7; i++) {
        S("rect", { x: 70, y: 180 + i * 22, width: 90 + rnd(i, 3) * 50, height: 12, rx: 3, fill: C.blue, opacity: 0.5 + rnd(i, 7) * 0.4 }, g);
      }
      TX(g, 70, 172, "diff vector", { "font-size": 13, fill: C.dim });
      S("line", { x1: 230, y1: 255, x2: 292, y2: 255, stroke: C.teal, "stroke-width": 1.8 }, g);
      S("path", { d: "M285 250 L293 255 L285 260 Z", fill: C.teal }, g);
      /* G box */
      S("rect", { x: 300, y: 195, width: 210, height: 120, rx: 12, fill: "#151c24", stroke: C.purple, "stroke-width": 1.8 }, g);
      TX(g, 405, 235, "G", { "font-size": 30, "font-weight": 800, "text-anchor": "middle", fill: C.purple });
      TX(g, 405, 262, "3-layer conv net", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, 405, 282, "weights learned on BAPPS", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      S("line", { x1: 518, y1: 255, x2: 580, y2: 255, stroke: C.teal, "stroke-width": 1.8 }, g);
      S("path", { d: "M573 250 L581 255 L573 260 Z", fill: C.teal }, g);
      /* probability gauge */
      S("circle", { cx: 650, cy: 255, r: 42, fill: "none", stroke: C.line, "stroke-width": 6 }, g);
      var arc = S("circle", { cx: 650, cy: 255, r: 42, fill: "none", stroke: C.teal, "stroke-width": 6, "stroke-linecap": "round", transform: "rotate(-90 650 255)" }, g);
      var circ = 2 * Math.PI * 42;
      arc.setAttribute("stroke-dasharray", circ);
      var pTx = TX(g, 650, 262, "", { "font-size": 18, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      TX(g, 650, 322, "p̂ = patch 1 closer", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, 730, 210, "y = the human answer", { "font-size": 14, fill: C.sub });
      TX(g, 730, 232, "loss = −[y·log p̂", { "font-size": 14, fill: C.orange });
      TX(g, 730, 252, "     + (1−y)·log(1−p̂)]", { "font-size": 14, fill: C.orange });
      TX(g, 730, 288, "cross-entropy (Eq. 2)", { "font-size": 12, fill: C.dim });
      /* loss curve */
      S("line", { x1: 120, y1: 450, x2: 560, y2: 450, stroke: C.line, "stroke-width": 1.2 }, g);
      S("line", { x1: 120, y1: 370, x2: 120, y2: 450, stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 128, 384, "loss", { "font-size": 12, fill: C.dim });
      TX(g, 540, 468, "training", { "font-size": 12, "text-anchor": "end", fill: C.dim });
      var path = "M120 385 ", pts = [];
      for (var k = 1; k <= 40; k++) {
        var xx = 120 + k * 10.5;
        var yy = 385 + 60 * (1 - Math.exp(-k / 9)) * -1 + 58 * (1 - Math.exp(-k / 16));
        yy = 443 - 58 * (1 - Math.exp(-k / 11));
        pts.push([xx, yy]);
        path += "L" + xx.toFixed(1) + " " + yy.toFixed(1) + " ";
      }
      var curve = S("path", { d: path, fill: "none", stroke: C.orange, "stroke-width": 2.4 }, g);
      var total = 700; curve.setAttribute("stroke-dasharray", total); curve.setAttribute("stroke-dashoffset", total);
      var dot = S("circle", { cx: 120, cy: 443, r: 4.5, fill: C.ink }, g);
      return {
        update: function (t) {
          var f = ease(t * 1.5);
          curve.setAttribute("stroke-dashoffset", total * (1 - f));
          var idx = Math.min(pts.length - 1, Math.floor(f * (pts.length - 1)));
          dot.setAttribute("cx", pts[idx][0]); dot.setAttribute("cy", pts[idx][1]);
          var p = 0.5 + 0.42 * ease(clamp(t * 1.8 - 0.4, 0, 1));
          arc.setAttribute("stroke-dashoffset", circ * (1 - p));
          pTx.textContent = p.toFixed(2);
        }
      };
    });

  /* ============ scene 4 — three calibration regimes ============ */
  step("Three ways to fit the metric: keep the CNN frozen and learn only wₗ (lin), fine-tune the whole CNN (tune), or train a CNN from scratch (scratch) — all on BAPPS.",
    "Table 5: scratch wins on synthetic distortions (70.2), but lin wins on real algorithm outputs (65.3)",
    function (g) {
      TX(g, 60, 126, "Three regimes for fitting LPIPS on BAPPS", { "font-size": 16, "font-weight": 700, fill: C.purple });
      var panels = [
        { x: 60, name: "lin", c: C.blue, l1: "CNN frozen", l2: "only wₗ learned", big: "65.3", cap1: "AlexNet-lin, real-alg", cap2: "best transfer" },
        { x: 360, name: "tune", c: C.teal, l1: "whole CNN", l2: "fine-tuned", big: "69.8", cap1: "VGG-tune, all-6-sets", cap2: "near-best in-domain" },
        { x: 660, name: "scratch", c: C.orange, l1: "CNN from random", l2: "init, trained", big: "70.2", cap1: "AlexNet-scratch", cap2: "best in-domain" }
      ];
      var gs = [];
      for (var i = 0; i < panels.length; i++) {
        var P = panels[i], gg = S("g", { opacity: 0 }, g);
        S("rect", { x: P.x, y: 150, width: 240, height: 216, rx: 12, fill: "#151c24", stroke: C.line, "stroke-width": 1.4 }, gg);
        S("rect", { x: P.x + 16, y: 166, width: 64, height: 26, rx: 6, fill: P.c, opacity: 0.16 }, gg);
        TX(gg, P.x + 48, 184, P.name, { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: P.c });
        TX(gg, P.x + 20, 222, P.l1, { "font-size": 14, fill: C.sub });
        TX(gg, P.x + 20, 242, P.l2, { "font-size": 14, fill: C.sub });
        TX(gg, P.x + 20, 300, P.big + "%", { "font-size": 36, "font-weight": 800, fill: P.c });
        TX(gg, P.x + 20, 326, P.cap1, { "font-size": 13, fill: C.dim });
        TX(gg, P.x + 20, 344, P.cap2, { "font-size": 13, fill: C.dim });
        gs.push(gg);
      }
      var badge = S("rect", { x: 60, y: 400, width: 840, height: 38, rx: 8, fill: C.teal, opacity: 0, stroke: C.teal, "stroke-opacity": 0.55 }, g);
      var badgeTx = TX(g, 76, 425, "Frozen features + learned calibration transfer better than fine-tuning on real outputs", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 });
      var noteTx = TX(g, 60, 468, "Table 5: on real algorithm outputs lin beats tune for every backbone — over-fitting the synthetic distortions hurts", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", ease(clamp(t * 1.7 - i * 0.18, 0, 1)));
          var bf = clamp(t * 2 - 1.2, 0, 1);
          badge.setAttribute("opacity", bf * 0.16);
          badgeTx.setAttribute("opacity", bf);
          noteTx.setAttribute("opacity", bf);
        }
      };
    });

  /* ============ scene 5 — headline: all six synthetic sets ============ */
  step("On all six synthetic distortion sets of BAPPS, deep-feature metrics reach 69–70% agreement with humans — well above L2 (63.2) and SSIM (63.1) — but not above humans.",
    "Table 5 (All-6-sets): 2AFC agreement with human judgments (%), higher is better",
    function (g) {
      TX(g, 60, 126, "2AFC agreement on BAPPS, all 6 synthetic distortion sets (%)", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var rows = [
        { lab: "SSIM", v: 63.1, c: C.grey },
        { lab: "L2 (MSE)", v: 63.2, c: C.grey },
        { lab: "FSIMc", v: 63.8, c: C.grey },
        { lab: "AlexNet (raw features)", v: 68.9, c: C.blue },
        { lab: "AlexNet-lin", v: 69.8, c: C.teal },
        { lab: "VGG-tune", v: 69.8, c: C.teal },
        { lab: "AlexNet-scratch", v: 70.2, c: C.teal },
        { lab: "Human", v: 73.9, c: C.orange }
      ];
      rows.sort(function (a, b) { return a.v - b.v; });
      var x0 = 60, labW = 250, wmax = 470, max = 73.9, y0 = 156, rh = 34, bh = 22;
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = y0 + i * rh, r = rows[i];
        TX(g, x0 + labW - 12, y + bh - 5, r.lab, { "font-size": 13, "text-anchor": "end", fill: C.sub });
        var bar = S("rect", { x: x0 + labW, y: y, width: 0, height: bh, rx: 4, fill: r.c, opacity: 0.9 }, g);
        var vt = TX(g, x0 + labW + 8, y + bh - 5, "", { "font-size": 13, "font-weight": 700, fill: C.ink });
        bars.push({ bar: bar, vt: vt, r: r });
      }
      var badge = S("rect", { x: 60, y: 440, width: 790, height: 34, rx: 8, fill: C.orange, opacity: 0, stroke: C.orange, "stroke-opacity": 0.55 }, g);
      var badgeTx = TX(g, 76, 463, "Human 73.9 — LPIPS closes most of the gap (70.2 vs 63.2 for L2) but does not exceed it", { "font-size": 14, "font-weight": 700, fill: C.orange, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var f = ease(clamp(t * 1.5 - i * 0.09, 0, 1));
            var w = bars[i].r.v / max * wmax * f;
            bars[i].bar.setAttribute("width", w);
            bars[i].vt.setAttribute("x", x0 + labW + 8 + w);
            bars[i].vt.textContent = bars[i].r.v.toFixed(1);
            bars[i].vt.setAttribute("opacity", f);
          }
          var bf = clamp(t * 2 - 1.5, 0, 1);
          badge.setAttribute("opacity", bf * 0.16);
          badgeTx.setAttribute("opacity", bf);
        }
      };
    });

  /* ============ scene 6 — real algorithm outputs ============ */
  step("The real test: outputs of real super-resolution, deblurring, colorization and frame-interpolation algorithms. Lin-calibrated AlexNet leads every metric at 65.3%; humans reach 69.5%.",
    "Table 5 (All-real-algs): 2AFC agreement with human judgments (%) — every number from the paper",
    function (g) {
      TX(g, 60, 126, "Outputs of real algorithms — agreement with humans (%)", { "font-size": 16, "font-weight": 700, fill: C.orange });
      var rows = [
        { lab: "VGG-tune", v: 64.0, c: C.teal },
        { lab: "VGG-lin", v: 64.1, c: C.blue },
        { lab: "AlexNet-tune", v: 64.3, c: C.teal },
        { lab: "SqueezeNet-tune", v: 64.5, c: C.teal },
        { lab: "SqueezeNet-lin", v: 65.1, c: C.blue },
        { lab: "AlexNet-lin", v: 65.3, c: C.blue },
        { lab: "Human", v: 69.5, c: C.orange }
      ];
      rows.sort(function (a, b) { return a.v - b.v; });
      var x0 = 60, labW = 250, wmax = 460, max = 69.5, y0 = 168, rh = 38, bh = 24;
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = y0 + i * rh, r = rows[i];
        TX(g, x0 + labW - 12, y + bh - 6, r.lab, { "font-size": 14, "text-anchor": "end", fill: C.sub });
        var bar = S("rect", { x: x0 + labW, y: y, width: 0, height: bh, rx: 4, fill: r.c, opacity: 0.9 }, g);
        var vt = TX(g, x0 + labW + 8, y + bh - 6, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
        bars.push({ bar: bar, vt: vt, r: r });
      }
      var badge = S("rect", { x: 60, y: 446, width: 830, height: 34, rx: 8, fill: C.blue, opacity: 0, stroke: C.blue, "stroke-opacity": 0.55 }, g);
      var badgeTx = TX(g, 76, 469, "AlexNet-lin 65.3 — frozen features + learned wₗ beat every fine-tuned net on real outputs", { "font-size": 14, "font-weight": 700, fill: C.blue, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var f = ease(clamp(t * 1.5 - i * 0.1, 0, 1));
            var w = bars[i].r.v / max * wmax * f;
            bars[i].bar.setAttribute("width", w);
            bars[i].vt.setAttribute("x", x0 + labW + 8 + w);
            bars[i].vt.textContent = bars[i].r.v.toFixed(1);
            bars[i].vt.setAttribute("opacity", f);
          }
          var bf = clamp(t * 2 - 1.5, 0, 1);
          badge.setAttribute("opacity", bf * 0.16);
          badgeTx.setAttribute("opacity", bf);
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
    TX(svg, 40, 54, "LPIPS: deep features as a perceptual metric", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A weighted distance between CNN features, calibrated on 484k human judgments — beats L2, SSIM and FSIM at predicting perception.", { "font-size": 17, fill: C.sub });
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