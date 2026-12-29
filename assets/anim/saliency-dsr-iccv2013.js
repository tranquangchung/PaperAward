/* Saliency Detection via Dense and Sparse Reconstruction
 * (Li et al. - ICCV 2013):
 * saliency as reconstruction error against boundary background
 * templates - dense PCA and sparse L1 rebuilds - propagated over
 * K-means contexts, integrated over 8 superpixel scales, refined by
 * an object-biased Gaussian and fused by Bayes; higher recall and
 * F-measure than 17 state-of-the-art methods on MSRA/ASD/SOD.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/saliency-dsr-iccv2013.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  function cl01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- scene 1: pipeline map ---------- */
  step("Pipeline: saliency is what the background model cannot rebuild",
    "Boundary templates feed two reconstructions; errors propagate, scale, refine and fuse",
    function (g) {
      var box = function (x, y, w, h, l1, l2, c) {
        var r = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#182029", stroke: c || C.line, "stroke-width": 1.4 }, r);
        TX(r, x + w / 2, y + (l2 ? 26 : h / 2 + 5), l1, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        if (l2) TX(r, x + w / 2, y + 46, l2, { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
        return r;
      };
      var arrow = function (x1, y1, x2, y2, c) {
        var r = S("g", { opacity: 0 }, g);
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: c || C.sub, "stroke-width": 1.8 }, r);
        var dx = x2 - x1, dy = y2 - y1, n = Math.sqrt(dx * dx + dy * dy) || 1;
        dx /= n; dy /= n;
        S("polygon", { points: (x2) + "," + (y2) + " " + (x2 - 11 * dx - 5 * dy) + "," + (y2 - 11 * dy + 5 * dx) + " " + (x2 - 11 * dx + 5 * dy) + "," + (y2 - 11 * dy - 5 * dx), fill: c || C.sub }, r);
        return r;
      };
      var A = box(40, 110, 180, 64, "image + SLIC", "8-d pixel features");
      var B = box(270, 110, 200, 64, "boundary templates", "PCA basis U_B + dictionary B", C.teal);
      var C1 = box(520, 92, 190, 46, "dense: PCA rebuild", null, C.blue);
      var D1 = box(520, 152, 190, 46, "sparse: L1 rebuild", null, C.orange);
      var E = box(140, 240, 200, 64, "errors ed, es", "reconstruction residual");
      var F = box(380, 240, 210, 64, "context propagation", "Eq. 5-6, K=8, tau=0.5");
      var G = box(630, 240, 210, 64, "multi-scale", "Eq. 7, 8 scales 50..400");
      var H = box(140, 360, 240, 64, "object-biased Gaussian", "Eq. 8-9, sigma = 0.25 H/W", C.orange);
      var I = box(430, 360, 240, 64, "Bayesian fusion", "Eq. 10-14");
      var J = box(720, 360, 200, 64, "integrated map S_B", null, C.teal);
      var ar = [
        arrow(220, 142, 268, 142), arrow(470, 128, 518, 116), arrow(470, 156, 518, 172),
        arrow(560, 138, 300, 238, C.blue), arrow(560, 176, 320, 238, C.orange),
        arrow(340, 272, 378, 272), arrow(590, 272, 628, 272),
        arrow(700, 304, 300, 358), arrow(380, 392, 428, 392), arrow(670, 392, 718, 392)
      ];
      var parts = [A, B, C1, D1, E, F, G, H, I, J].concat(ar);
      return {
        update: function (t) {
          for (var k = 0; k < parts.length; k++) {
            parts[k].setAttribute("opacity", cl01(t * 3.2 - k * 0.085));
          }
        }
      };
    });

  /* ---------- scene 2: dense vs sparse complementarity ---------- */
  step("Two errors catch two different kinds of surprise",
    "Dense flags smooth global deviation; sparse flags structure few atoms cannot rebuild",
    function (g) {
      var data = [["background patch", 5, 4], ["smooth deviation", 42, 12], ["object structure", 15, 45]];
      var base = 400, sc = 4.6;
      TX(g, 40, 120, "reconstruction error by patch type (schematic of Fig. 2)", { "font-size": 15, fill: C.sub });
      var bars = [];
      for (var i = 0; i < 3; i++) {
        var cx = 200 + i * 280;
        TX(g, cx, 432, data[i][0], { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        var b1 = S("rect", { x: cx - 52, y: base, width: 46, height: 0, fill: C.blue }, g);
        var b2 = S("rect", { x: cx + 6, y: base, width: 46, height: 0, fill: C.orange }, g);
        var t1 = TX(g, cx - 29, base, "", { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
        var t2 = TX(g, cx + 29, base, "", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
        bars.push([b1, b2, t1, t2, data[i][1], data[i][2]]);
      }
      legend(g, [{ c: C.blue, label: "dense error (PCA)" }, { c: C.orange, label: "sparse error (L1)" }], 150, 250);
      TX(g, 40, 470, "each model fails where the other still explains: the two residuals are complementary evidence", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var b = bars[i], e = ease(cl01(t * 2.2 - i * 0.18));
            b[0].setAttribute("height", b[4] * sc * e);
            b[0].setAttribute("y", base - b[4] * sc * e);
            b[1].setAttribute("height", b[5] * sc * e);
            b[1].setAttribute("y", base - b[5] * sc * e);
            b[2].setAttribute("y", base - b[4] * sc * e - 6);
            b[3].setAttribute("y", base - b[5] * sc * e - 6);
            b[2].textContent = Math.round(b[4] * e);
            b[3].textContent = Math.round(b[5] * e);
          }
        }
      };
    });

  /* ---------- scene 3: context-based propagation ---------- */
  step("Propagation lets consistent segments vouch for leaked ones",
    "K-means clusters + similarity weights blend each error with its cluster-mates (tau = 0.5)",
    function (g) {
      TX(g, 40, 116, "cluster A: object segment leaked into the background template (low own error)", { "font-size": 15, fill: C.sub });
      var before = [0.12, 0.90, 0.86], after = [0.50, 0.70, 0.67];
      var bgb = [0.30, 0.28, 0.32], bga = [0.30, 0.29, 0.31];
      var sq = function (x, y, w, c) {
        S("rect", { x: x, y: y, width: 96, height: 74, rx: 6, fill: "#182029", stroke: c, "stroke-width": 1.6 }, g);
      };
      var lift = [];
      for (var i = 0; i < 3; i++) {
        var x = 60 + i * 150;
        sq(x, 140, 96, C.red);
        TX(g, x + 48, 168, "before", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        TX(g, x + 48, 196, before[i].toFixed(2), { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        sq(x, 260, 96, C.teal);
        TX(g, x + 48, 288, "after Eq. 5", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        var tv = TX(g, x + 48, 316, "", { "font-size": 20, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
        lift.push(tv);
        if (i < 2) {
          S("line", { x1: x + 100, y1: 177, x2: x + 146, y2: 177, stroke: C.line, "stroke-width": 1.6 }, g);
          S("line", { x1: x + 100, y1: 297, x2: x + 146, y2: 297, stroke: C.line, "stroke-width": 1.6 }, g);
        }
      }
      S("line", { x1: 108, y1: 214, x2: 108, y2: 258, stroke: C.sub, "stroke-width": 1.8 }, g);
      S("polygon", { points: "108,258 102,246 114,246", fill: C.sub }, g);
      TX(g, 124, 240, "tau = 0.5 blend", { "font-size": 13, fill: C.sub });
      TX(g, 40, 372, "cluster B: consistent background segments barely move under the same rule", { "font-size": 15, fill: C.sub });
      for (var j = 0; j < 3; j++) {
        var x2 = 60 + j * 150;
        sq(x2, 392, 96, C.line);
        TX(g, x2 + 48, 420, bgb[j].toFixed(2) + " -> " + bga[j].toFixed(2), { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      }
      TX(g, 560, 168, "own error of the leaked", { "font-size": 13.5, fill: C.dim });
      TX(g, 560, 188, "segment is 0.12; its cluster", { "font-size": 13.5, fill: C.dim });
      TX(g, 560, 208, "mates carry 0.90 and 0.86,", { "font-size": 13.5, fill: C.dim });
      TX(g, 560, 228, "so the blend lifts it to 0.50.", { "font-size": 13.5, fill: C.dim });
      TX(g, 560, 300, "Fig. 3: propagated errors highlight", { "font-size": 13.5, fill: C.dim });
      TX(g, 560, 320, "whole objects uniformly, even the", { "font-size": 13.5, fill: C.dim });
      TX(g, 560, 340, "segments the templates mislabeled.", { "font-size": 13.5, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            lift[i].textContent = (before[i] + (after[i] - before[i]) * ease(cl01(t * 2 - i * 0.2))).toFixed(2);
          }
        }
      };
    });

  /* ---------- scene 4: object-biased Gaussian ---------- */
  step("A Gaussian centered on the error, not on the image",
    "Object-biased prior (Eq. 8-9) follows off-center objects; center bias washes them out",
    function (g) {
      TX(g, 40, 116, "image", { "font-size": 14, fill: C.dim });
      S("rect", { x: 40, y: 130, width: 280, height: 200, rx: 6, fill: "#182029", stroke: C.line, "stroke-width": 1.4 }, g);
      S("ellipse", { cx: 120, cy: 200, rx: 46, ry: 40, fill: C.orange, opacity: 0.85 }, g);
      TX(g, 180, 320, "salient object (off-center)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("circle", { cx: 180, cy: 230, r: 66, fill: "none", stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      TX(g, 258, 246, "G_c", { "font-size": 15, fill: C.dim });
      var go = S("circle", { cx: 120, cy: 200, r: 70, fill: "none", stroke: C.teal, "stroke-width": 2.4, opacity: 0 }, g);
      var gotx = TX(g, 60, 352, "", { "font-size": 14, fill: C.teal, opacity: 0 });
      TX(g, 360, 116, "refined maps  S(z) = G(z) * E(z)", { "font-size": 14, fill: C.dim });
      S("rect", { x: 360, y: 130, width: 150, height: 110, rx: 6, fill: "#0a0d11", stroke: C.line, "stroke-width": 1.2 }, g);
      S("ellipse", { cx: 435, cy: 185, rx: 40, ry: 34, fill: C.orange, opacity: 0.22 }, g);
      S("ellipse", { cx: 470, cy: 200, rx: 26, ry: 24, fill: C.orange, opacity: 0.75 }, g);
      TX(g, 435, 262, "center-biased G_c", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 560, y: 130, width: 150, height: 110, rx: 6, fill: "#0a0d11", stroke: C.line, "stroke-width": 1.2 }, g);
      var ob = S("ellipse", { cx: 605, cy: 172, rx: 42, ry: 36, fill: C.orange, opacity: 0 }, g);
      TX(g, 635, 262, "object-biased G_o", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(g, 760, 150, "center x_o, y_o from error-", { "font-size": 14, fill: C.sub });
      TX(g, 760, 170, "weighted means (Eq. 9)", { "font-size": 14, fill: C.sub });
      TX(g, 760, 200, "widths sigma_x = 0.25 H,", { "font-size": 14, fill: C.dim });
      TX(g, 760, 220, "sigma_y = 0.25 W", { "font-size": 14, fill: C.dim });
      TX(g, 760, 250, "Fig. 5: off-center object stays", { "font-size": 14, fill: C.dim });
      TX(g, 760, 270, "bright; center bias dims it", { "font-size": 14, fill: C.dim });
      TX(g, 40, 400, "multiplying the prior by the multi-scale error map keeps the object lit and pushes background down", { "font-size": 14.5, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(cl01(t * 2 - 0.3));
          go.setAttribute("opacity", e);
          gotx.setAttribute("opacity", e);
          gotx.textContent = "G_o follows the error-weighted center";
          ob.setAttribute("opacity", 0.25 + 0.6 * e);
        }
      };
    });

  /* ---------- scene 5: Bayesian fusion ---------- */
  step("Bayes makes the two maps vouch for each other",
    "Each map is prior for one Bayes run and likelihood for the other; posteriors add to S_B",
    function (g) {
      var box = function (x, y, w, h, l1, l2, c) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#182029", stroke: c || C.line, "stroke-width": 1.4 }, g);
        TX(g, x + w / 2, y + (l2 ? 26 : h / 2 + 5), l1, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        if (l2) TX(g, x + w / 2, y + 46, l2, { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      };
      var arrow = function (x1, y1, x2, y2) {
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: C.sub, "stroke-width": 1.8 }, g);
        S("polygon", { points: (x2) + "," + (y2) + " " + (x2 - 10) + "," + (y2 - 5) + " " + (x2 - 10) + "," + (y2 + 5), fill: C.sub });
      };
      box(40, 120, 170, 60, "S1 dense map", "threshold at mean", C.blue);
      box(40, 250, 170, 60, "S2 sparse map", "threshold at mean", C.orange);
      box(280, 120, 190, 60, "binary F1 / B1", "from S1");
      box(280, 250, 190, 60, "binary F2 / B2", "from S2");
      var bay1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 540, y: 110, width: 200, height: 64, rx: 8, fill: "#182029", stroke: C.teal, "stroke-width": 1.6 }, bay1);
      TX(bay1, 640, 136, "p(F1|S2(z))", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(bay1, 640, 158, "Eq. 13, prior S1", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      var bay2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 540, y: 240, width: 200, height: 64, rx: 8, fill: "#182029", stroke: C.teal, "stroke-width": 1.6 }, bay2);
      TX(bay2, 640, 266, "p(F2|S1(z))", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(bay2, 640, 288, "Eq. 13, prior S2", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      var sum = S("g", { opacity: 0 }, g);
      S("rect", { x: 540, y: 356, width: 200, height: 60, rx: 8, fill: "#12241f", stroke: C.teal, "stroke-width": 2 }, sum);
      TX(sum, 640, 382, "S_B = sum", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      TX(sum, 640, 402, "Eq. 14", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      arrow(210, 150, 278, 150); arrow(210, 280, 278, 280);
      arrow(470, 150, 538, 142); arrow(470, 280, 538, 272);
      arrow(470, 165, 538, 262); arrow(470, 265, 538, 158);
      arrow(640, 174, 640, 238); arrow(640, 304, 640, 354);
      TX(g, 40, 356, "likelihoods count how often the other", { "font-size": 14, fill: C.dim });
      TX(g, 40, 376, "map's values fall in foreground /", { "font-size": 14, fill: C.dim });
      TX(g, 40, 396, "background bins (Eq. 12) - a saliency", { "font-size": 14, fill: C.dim });
      TX(g, 40, 416, "map beats a Lab histogram (Sec. 4)", { "font-size": 14, fill: C.dim });
      TX(g, 780, 380, "Fig. 6", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          bay1.setAttribute("opacity", cl01(t * 2.4 - 0.4));
          bay2.setAttribute("opacity", cl01(t * 2.4 - 0.7));
          sum.setAttribute("opacity", cl01(t * 2.4 - 1.0));
        }
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("Headline: above seventeen curves on three benchmarks",
    "Comparable precision with higher recall and F-measure on MSRA, ASD and SOD (Figs. 9-10)",
    function (g) {
      TX(g, 40, 120, "precision-recall (schematic of Figs. 9-10)", { "font-size": 14, fill: C.dim });
      S("rect", { x: 60, y: 140, width: 380, height: 300, rx: 6, fill: "#0a0d11", stroke: C.line, "stroke-width": 1.2 }, g);
      S("line", { x1: 60, y1: 440, x2: 440, y2: 440, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: 60, y1: 140, x2: 60, y2: 440, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 250, 462, "recall", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 34, 300, "precision", { "font-size": 13, fill: C.dim, "text-anchor": "middle", transform: "rotate(-90 34 300)" });
      var bundle = ["80,180 140,168 200,162 260,170 320,196 380,250 430,330",
        "80,200 140,190 200,186 260,196 320,224 380,282 430,360",
        "80,230 140,222 200,220 260,232 320,262 380,320 430,392"];
      for (var i = 0; i < 3; i++) {
        S("polyline", { points: bundle[i], fill: "none", stroke: C.dim, "stroke-width": 1.6, opacity: 0.7 }, g);
      }
      var ours = S("polyline", { points: "80,162 140,148 200,142 260,148 320,168 380,214 430,300", fill: "none", stroke: C.red, "stroke-width": 3, opacity: 0 }, g);
      S("line", { x1: 260, y1: 416, x2: 290, y2: 416, stroke: C.red, "stroke-width": 3 }, g);
      TX(g, 296, 420, "proposed (ours)", { "font-size": 13, fill: C.red, "font-weight": 700 });
      var cards = [[500, "17", "state-of-the-art baselines"], [700, "3", "benchmarks: MSRA, ASD, SOD"],
        [500, "5000/1000/300", "images per database"], [700, "8", "scales, 50..400 segments"]];
      var cs = [];
      for (var k = 0; k < 4; k++) {
        var cx = 480 + (k % 2) * 200, cy = 140 + Math.floor(k / 2) * 120;
        var c = S("g", { opacity: 0 }, g);
        S("rect", { x: cx, y: cy, width: 190, height: 100, rx: 10, fill: "#182029", stroke: C.line, "stroke-width": 1.2 }, c);
        TX(c, cx + 95, cy + 44, cards[k][1], { "font-size": cards[k][1].length > 6 ? 17 : 26, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
        TX(c, cx + 95, cy + 72, cards[k][2], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
        cs.push(c);
      }
      TX(g, 480, 400, "higher recall and F-measure than every baseline;", { "font-size": 14.5, fill: C.sub });
      TX(g, 480, 422, "S_B also beats identity/exp/log/mult fusion (Fig. 8c)", { "font-size": 14.5, fill: C.sub });
      return {
        update: function (t) {
          ours.setAttribute("opacity", ease(cl01(t * 2 - 0.2)));
          for (var k = 0; k < 4; k++) cs[k].setAttribute("opacity", cl01(t * 2.6 - 0.5 - k * 0.15));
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
TX(svg, 40, 54, "Saliency Detection via Dense and Sparse Reconstruction", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Li et al. - ICCV 2013 - what the background model cannot rebuild, densely or sparsely, is what the eye calls salient", { "font-size": 15, fill: C.sub });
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
