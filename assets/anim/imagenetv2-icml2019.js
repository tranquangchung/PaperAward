/* imagenetv2-icml2019.js — animation for "Do ImageNet Classifiers Generalize to ImageNet?"
   — Recht, Roelofs, Schmidt, Shankar — ICML 2019 (arXiv 1902.10811).
   5 scenes: three-gap decomposition -> replication pipeline -> every model drops -> slope>1 fit -> headline.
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

  /* ================= Scene 1 — three gaps in one drop ================= */
  step("Step 1: Replacing a test set S with a new one S\u2032 moves the score for exactly three additive reasons: the adaptivity gap (the model was tuned against S), the distribution gap (the two collections sample different images), and the generalization gap (finite-sample noise, at most \u00b11% on 10,000 images). Which one is it?",
    "The whole paper is a differential diagnosis of one drop",
    function (g) {
      TX(g, 60, 150, "WHERE DOES THE DROP COME FROM?", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      /* left: formula card */
      var card = S("rect", { x: 60, y: 170, width: 400, height: 120, rx: 10, fill: "none", stroke: C.grey, "stroke-width": 1.5 }, g);
      TX(g, 80, 205, "L\u209b \u2212 L\u209b\u2032  =", { "font-size": 24, "font-weight": 800, fill: C.ink });
      TX(g, 80, 240, "( L\u209b \u2212 L\u1d05 )   adaptivity", { "font-size": 15, fill: C.orange });
      TX(g, 80, 262, "+ ( L\u1d05 \u2212 L\u1d05\u2032 )   distribution", { "font-size": 15, fill: C.teal });
      TX(g, 80, 284, "+ ( L\u1d05\u2032 \u2212 L\u209b\u2032 )   sampling noise", { "font-size": 15, fill: C.dim });
      /* right: stacked bar of the observed 11-14% ImageNet drop */
      var bx = 560, bw = 90, yb = 400, sc = 12; /* px per accuracy point */
      TX(g, 545, 150, "THE OBSERVED DROP (IMAGE NET)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      S("line", { x1: bx - 20, y1: yb, x2: 900, y2: yb, stroke: C.line, "stroke-width": 1.5 }, g);
      var segA = S("rect", { x: bx, y: yb, width: bw, height: 0, fill: C.orange }, g);
      var segD = S("rect", { x: bx + 130, y: yb, width: bw, height: 0, fill: C.teal }, g);
      var segN = S("rect", { x: bx + 260, y: yb, width: bw, height: 0, fill: C.grey }, g);
      var labA = TX(g, bx + 45, 0, "tiny", { "font-size": 12.5, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      var labD = TX(g, bx + 175, 0, "11\u201314 pts", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      var labN = TX(g, bx + 305, 0, "\u2264 \u00b11 pt", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var note = TX(g, bx - 20, 432, "retuning recovers \u2264 0.5 pt \u2192 not adaptivity", { "font-size": 12.5, fill: C.dim });
      var q1 = TX(g, 60, 350, "So the drop must be the distribution gap \u2014 but is", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var q2 = TX(g, 60, 374, "the new set really from a different distribution?", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      return {
        update: function (t) {
          card.setAttribute("opacity", clamp(t * 5, 0, 1));
          var hA = ease(clamp(t * 3, 0, 1)) * 2;
          var hD = ease(clamp((t - 0.2) * 2.5, 0, 1)) * 12 * 12 * 0.75;
          var hN = ease(clamp((t - 0.45) * 3, 0, 1)) * 12;
          segA.setAttribute("height", hA); segA.setAttribute("y", yb - hA);
          segD.setAttribute("height", hD); segD.setAttribute("y", yb - hD);
          segN.setAttribute("height", hN); segN.setAttribute("y", yb - hN);
          labA.setAttribute("y", yb - hA - 8); labA.setAttribute("opacity", clamp((t - 0.25) * 4, 0, 1));
          labD.setAttribute("y", yb - hD - 10); labD.setAttribute("opacity", clamp((t - 0.55) * 4, 0, 1));
          labN.setAttribute("y", yb - hN - 8); labN.setAttribute("opacity", clamp((t - 0.7) * 4, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.6) * 4, 0, 1));
          q1.setAttribute("opacity", clamp((t - 0.75) * 4, 0, 1));
          q2.setAttribute("opacity", clamp((t - 0.75) * 4, 0, 1));
        }
      };
    });

  /* ================= Scene 2 — rebuild the test set from the same recipe ================= */
  step("Step 2: The fix is replication, not re-collection from scratch. For ImageNetV2: pull Flickr images uploaded July 11 2012 \u2013 July 11 2013 (the window that fed the original set), label them on MTurk with 48-image grids that embed known original validation images as fidelity checks, then sample the final 10,000 images three ways from one pool.",
    "Same source, same window, same instructions \u2014 only the sampling rule is the variable",
    function (g) {
      var boxes = [
        { x: 50, w: 185, t1: "FLICKR", t2: "uploaded", t3: "Jul 2012 \u2013 Jul 2013", c: C.blue },
        { x: 290, w: 185, t1: "MTURK LABEL", t2: "48-image grids,", c3: null, t3: "originals embedded", c: C.purple },
        { x: 530, w: 170, t1: "CANDIDATE POOL", t2: "10,000 images", t3: "< 1% of ImageNet", c: C.grey },
        { x: 755, w: 155, t1: "3 TEST SETS", t2: "sampled at freq", t3: "0.73 / 0.85 / 0.93", c: C.teal }
      ];
      var els = [];
      boxes.forEach(function (b, i) {
        var grp = S("g", {}, g);
        S("rect", { x: b.x, y: 185, width: b.w, height: 110, rx: 10, fill: "none", stroke: b.c, "stroke-width": 2 }, grp);
        TX(grp, b.x + b.w / 2, 215, b.t1, { "font-size": 13.5, "font-weight": 800, fill: b.c === C.grey ? C.sub : b.c, "text-anchor": "middle" });
        TX(grp, b.x + b.w / 2, 240, b.t2, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        if (b.t3) TX(grp, b.x + b.w / 2, 260, b.t3, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        els.push(grp);
      });
      var arrows = [];
      [[240, 290], [480, 530], [705, 755]].forEach(function (p) {
        var a = S("line", { x1: p[0], y1: 240, x2: p[1] - 10, y2: 240, stroke: C.grey, "stroke-width": 2 }, g);
        var h = arrowHead(p[1] - 2, 240, "r", C.grey, g);
        arrows.push(a, h);
      });
      /* MTurk fidelity detail */
      var fid = S("g", {}, g);
      S("rect", { x: 290, y: 320, width: 410, height: 74, rx: 8, fill: "none", stroke: C.grey, "stroke-width": 1.2, "stroke-dasharray": "5 4" }, fid);
      TX(fid, 305, 344, "fidelity check: every grid hides \u2265 6 known originals", { "font-size": 12.5, fill: C.sub });
      TX(fid, 305, 364, "3 same-class + 3 WordNet-neighbor; \u2265 10 workers/task;", { "font-size": 12.5, fill: C.sub });
      TX(fid, 305, 384, "\u2265 20 annotated validation images per class", { "font-size": 12.5, fill: C.sub });
      var fidArrow = S("path", { d: "M 382 320 L 382 300", stroke: C.grey, "stroke-width": 1.5, fill: "none" }, fid);
      arrowHead(382, 297, "u", C.grey, fid);
      var c10 = TX(g, 50, 170, "CIFAR-10.1: 2,000 images from Tiny Images, relabeled by two of the authors under the original instructions", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < els.length; i++) {
            els[i].setAttribute("opacity", clamp((t - i * 0.16) * 4, 0, 1));
          }
          arrows.forEach(function (a, j) {
            a.setAttribute("opacity", clamp((t - 0.12 - Math.floor(j / 2) * 0.16) * 4, 0, 1));
          });
          fid.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
          c10.setAttribute("opacity", clamp((t - 0.7) * 4, 0, 1));
        }
      };
    });
  /* ================= Scene 3 — every model drops ================= */
  step("Step 3: Run a decade of models on both sets. PNASNet-Large falls 82.9 \u2192 72.2, VGG-19-BN 74.2 \u2192 61.9, AlexNet 56.5 \u2192 44.0, even Fisher vectors 35.1 \u2192 24.1. Every drop is 10\u00d7 larger than the \u00b11% Clopper\u2013Pearson noise floor \u2014 and every model's rank moves at most 3 places.",
    "A uniform shift down the whole testbed, not one bad model",
    function (g) {
      var rows = [
        { n: "PNASNet-Large", o: 82.9, w: 72.2 },
        { n: "VGG-19-BN", o: 74.2, w: 61.9 },
        { n: "AlexNet", o: 56.5, w: 44.0 },
        { n: "Fisher vectors", o: 35.1, w: 24.1 }
      ];
      var leg = S("text", { x: 60, y: 150, "font-size": 12.5, "font-weight": 800, fill: C.sub }, g);
      var l1 = S("tspan", { fill: C.grey }, leg); l1.textContent = "TOP-1 ACCURACY  \u25a0 original";
      var l2 = S("tspan", { fill: C.teal }, leg); l2.textContent = "   \u25a0 ImageNetV2";
      var x0 = 220, sc = 7.4, yb = 170, rh = 66;
      var groups = [];
      rows.forEach(function (r, i) {
        var y = yb + i * rh;
        var grp = S("g", {}, g);
        TX(grp, 60, y + 26, r.n, { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
        var bo = S("rect", { x: x0, y: y + 6, width: 0, height: 22, rx: 3, fill: C.grey }, grp);
        var bn = S("rect", { x: x0, y: y + 32, width: 0, height: 22, rx: 3, fill: C.teal }, grp);
        var to = TX(grp, x0, y + 23, "", { "font-size": 12.5, fill: C.sub });
        var tn = TX(grp, x0, y + 49, "", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
        var gap = TX(grp, 0, y + 49, "", { "font-size": 13, fill: C.red, "font-weight": 800 });
        groups.push({ bo: bo, bn: bn, to: to, tn: tn, gap: gap, r: r, y: y });
      });
      S("line", { x1: x0, y1: 160, x2: x0, y2: yb + 4 * rh - 14, stroke: C.line, "stroke-width": 1.5 }, g);
      var note = TX(g, 60, 460, "", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
      return {
        update: function (t) {
          for (var i = 0; i < groups.length; i++) {
            var G = groups[i], d = clamp((t - i * 0.14) * 3, 0, 1);
            var wo = G.bo.getAttribute("width") == 0 ? 0 : parseFloat(G.bo.getAttribute("width"));
            G.bo.setAttribute("width", G.r.o * sc * ease(clamp(d * 1.6, 0, 1)));
            G.bn.setAttribute("width", G.r.w * sc * ease(clamp((d - 0.3) * 1.6, 0, 1)));
            if (d > 0.5) {
              G.to.setAttribute("x", x0 + G.r.o * sc + 8); G.to.textContent = G.r.o.toFixed(1);
              G.tn.setAttribute("x", x0 + G.r.w * sc + 8); G.tn.textContent = G.r.w.toFixed(1);
            }
            var gd = clamp((d - 0.6) * 3, 0, 1);
            G.gap.setAttribute("opacity", gd);
            if (gd > 0) {
              var mx = x0 + G.r.o * sc + 70;
              G.gap.setAttribute("x", mx);
              G.gap.textContent = "\u2212" + (G.r.o - G.r.w).toFixed(1);
            }
          }
          note.setAttribute("opacity", clamp((t - 0.72) * 4, 0, 1));
          note.textContent = "CIFAR-10 does the same: 98.4 \u2192 95.5 down to 85.6 \u2192 73.1";
        }
      };
    });

  /* ================= Scene 4 — the fit: slope > 1 ================= */
  step("Step 4: Plot new accuracy against old for every model. The points hug a straight line with slope 1.11 on ImageNet (1.69 on CIFAR-10, CI [1.63, 1.76]) \u2014 above the 45\u00b0 identity line. Each point of progress on the old set buys MORE than a point on the new one: the signature of a distribution gap, not of models overfitting a reused test set.",
    "Adaptive overfitting would flatten future gains \u2014 here the line tilts the other way",
    function (g) {
      /* axes: acc 30..90 mapped to x,y in [70,430] */
      var X = function (a) { return 90 + (a - 30) * 5.2; };
      var Y = function (a) { return 430 - (a - 30) * 4.6; };
      S("line", { x1: X(30), y1: 440, x2: X(90), y2: 440, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: X(30), y1: 440, x2: X(30), y2: 150, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, X(90), 484, "original accuracy", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      TX(g, 46, 160, "new", { "font-size": 12, fill: C.dim });
      for (var a = 40; a <= 80; a += 20) {
        TX(g, X(a), 458, String(a), { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
        TX(g, X(30) - 8, Y(a) + 4, String(a), { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      }
      /* identity line */
      var idl = S("line", { x1: X(30), y1: Y(30), x2: X(90), y2: Y(90), stroke: C.grey, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, g);
      TX(g, X(84), Y(84) - 8, "old = new", { "font-size": 11.5, fill: C.dim });
      /* fit: acc_new = 1.11 acc_orig - 20.2 -> visible range 40..80 -> 24.2..68.6 clipped to axis */
      var fit = S("line", { x1: X(45), y1: Y(1.11 * 45 - 20.2), x2: X(80), y2: Y(1.11 * 80 - 20.2), stroke: C.teal, "stroke-width": 2.5 }, g);
      var fitLab = TX(g, X(66), Y(1.11 * 66 - 20.2) - 20, "acc\u2032 = 1.11\u00b7acc \u2212 20.2%", { "font-size": 13, fill: C.teal, "font-weight": 800 });
      /* model points (original, new) from Table 1 */
      var pts = [[56.5, 44.0], [62.0, 51.2], [70.5, 59.8], [74.2, 61.9], [78.3, 67.0], [82.9, 72.2], [35.1, 24.1]];
      var dots = pts.map(function (p) {
        return S("circle", { cx: X(clamp(p[0], 31, 89)), cy: Y(clamp(p[1], 31, 89)), r: 5, fill: C.blue, stroke: C.bg, "stroke-width": 1.5 }, g);
      });
      var note = TX(g, 560, 176, "", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      var note2 = TX(g, 560, 202, "", { "font-size": 12.5, fill: C.sub });
      var note3 = TX(g, 560, 228, "", { "font-size": 12.5, fill: C.sub });
      var slope = TX(g, 560, 270, "slope 1.11  >  1", { "font-size": 22, fill: C.teal, "font-weight": 800 });
      var verdict = TX(g, 560, 300, "progress transfers \u2014 and amplifies", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
      return {
        update: function (t) {
          dots.forEach(function (d, i) { d.setAttribute("opacity", clamp((t - 0.1 - i * 0.06) * 5, 0, 1)); });
          fit.setAttribute("opacity", clamp((t - 0.45) * 3, 0, 1));
          fitLab.setAttribute("opacity", clamp((t - 0.55) * 4, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.5) * 4, 0, 1));
          note.textContent = "7 of ~50 models shown;";
          note2.setAttribute("opacity", clamp((t - 0.5) * 4, 0, 1));
          note2.textContent = "AlexNet 56.5\u219244.0 \u00b7 PNASNet 82.9\u219272.2";
          note3.setAttribute("opacity", clamp((t - 0.6) * 4, 0, 1));
          note3.textContent = "Fisher vectors fall on the same line as deep nets";
          slope.setAttribute("opacity", clamp((t - 0.7) * 4, 0, 1));
          verdict.setAttribute("opacity", clamp((t - 0.8) * 5, 0, 1));
        }
      };
    });

  /* ================= Scene 5 — headline: the sampling rule alone moves 14% ================= */
  step("Step 5: The decisive control. One candidate pool, three sampling rules: keep the most-selected images (TopImages, freq 0.93) and models score +2.1% ABOVE the original set; match the original's average frequency (0.73) and they score \u221211.8% below. That 14% swing from data collection alone exceeds the spread of every post-AlexNet model.",
    "The old benchmark had, by accident, collected easier images",
    function (g) {
      TX(g, 60, 150, "AVERAGE TOP-1 CHANGE VS ORIGINAL, ONE POOL, THREE SAMPLING RULES", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var y0 = 260; /* zero line */
      S("line", { x1: 80, y1: y0, x2: 620, y2: y0, stroke: C.grey, "stroke-width": 1.5 }, g);
      var bars = [
        { n: "TopImages", f: "freq 0.93", v: 2.1, c: C.teal },
        { n: "Threshold0.7", f: "freq 0.85", v: -3.2, c: C.orange },
        { n: "MatchedFrequency", f: "freq 0.73", v: -11.8, c: C.red }
      ];
      var sc = 14; /* px per point */
      var els = [];
      bars.forEach(function (b, i) {
        var x = 110 + i * 175;
        var grp = S("g", {}, g);
        var r = S("rect", { x: x, y: y0, width: 90, height: 0, fill: b.c }, grp);
        var v = TX(grp, x + 45, y0, "", { "font-size": 15, "font-weight": 800, fill: b.c, "text-anchor": "middle" });
        var nm = TX(grp, x + 45, 0, b.n, { "font-size": 13, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
        var fq = TX(grp, x + 45, 0, b.f, { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        els.push({ r: r, v: v, nm: nm, fq: fq, b: b, x: x });
      });
      /* right column: the harder-images facts, wrapped to fit */
      var facts = [];
      ["mid-frequency images ([0.4, 0.6) selected):", "models score \u2248 20% lower",
       "hardest images are not beyond humans:", "9 labelers, \u22120.8% average gap",
       "sampling swing 14% > spread of all", "post-AlexNet convnets"].forEach(function (s, i) {
        var f = TX(g, 660, 186 + i * 19, (i % 2 ? "   " : "\u00b7 ") + s, { "font-size": 12.5, fill: C.sub });
        facts.push(f);
      });
      var head = TX(g, 660, 330, "", { "font-size": 17, "font-weight": 800, fill: C.ink });
      var head2 = TX(g, 660, 356, "", { "font-size": 17, "font-weight": 800, fill: C.teal });
      var head3 = TX(g, 660, 390, "", { "font-size": 13, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < els.length; i++) {
            var E = els[i], b = E.b;
            var d = ease(clamp((t - 0.08 - i * 0.15) * 2.5, 0, 1));
            var h = Math.abs(b.v) * sc * d;
            if (b.v >= 0) { E.r.setAttribute("y", y0 - h); E.r.setAttribute("height", h); }
            else { E.r.setAttribute("y", y0); E.r.setAttribute("height", h); }
            E.v.textContent = (b.v > 0 ? "+" : "") + (b.v * (d > 0.9 ? 1 : d)).toFixed(1) + "%";
            E.v.setAttribute("opacity", clamp((t - 0.15 - i * 0.15) * 4, 0, 1));
            if (b.v >= 0) {
              E.v.setAttribute("y", y0 - h - 10);
              E.fq.setAttribute("y", y0 - h - 30);
              E.nm.setAttribute("y", y0 - h - 50);
            } else {
              E.v.setAttribute("y", y0 + h + 20);
              E.nm.setAttribute("y", y0 + h + 40);
              E.fq.setAttribute("y", y0 + h + 58);
            }
          }
          facts.forEach(function (f, j) { f.setAttribute("opacity", clamp((t - 0.45 - j * 0.1) * 4, 0, 1)); });
          head.setAttribute("opacity", clamp((t - 0.7) * 4, 0, 1));
          head.textContent = "Same dataset process";
          head2.setAttribute("opacity", clamp((t - 0.75) * 4, 0, 1));
          head2.textContent = "\u2260 same test set.";
          head3.setAttribute("opacity", clamp((t - 0.82) * 5, 0, 1));
          head3.textContent = "ImageNetV2: the standard second opinion.";
        }
      };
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
    TX(svg, 40, 54, "Do ImageNet Classifiers Generalize to ImageNet?", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Recht et al. — ICML 2019 — rebuild the test set, every model drops 11-14%", { "font-size": 17, fill: C.sub });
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