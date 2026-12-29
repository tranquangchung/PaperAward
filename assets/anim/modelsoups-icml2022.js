/* modelsoups-icml2022.js — animation for "Model soups: averaging weights of multiple fine-tuned models improves accuracy without increasing inference time"
   — Wortsman et al. — ICML 2022 (arXiv 2203.05482).
   5 scenes: sweep -> soup idea -> basin/mode connectivity -> angle phi -> greedy recipe -> headline.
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

  /* ================= Scene 1 — one sweep, three endings; the soup wins ================= */
  step("Step 1: Fine-tune a pre-trained model 72 times over hyperparameters (learning rate, augmentation, mixup...). You end with 72 checkpoints. The usual endings: keep the best and throw away the rest, or ensemble them all at k times inference cost. Third ending: average the WEIGHTS into one vector \u2014 same cost as a single model, and it beats the best individual run.",
    "One sweep, three endings \u2014 only the soup improves accuracy for free",
    function (g) {
      TX(g, 60, 128, "ONE SWEEP \u2192 72 CHECKPOINTS", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      /* theta0 node */
      S("rect", { x: 60, y: 150, width: 118, height: 52, rx: 8, fill: "none", stroke: C.grey, "stroke-width": 1.5 }, g);
      TX(g, 119, 172, "\u03B8\u2080 pre-trained", { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 119, 192, "CLIP / ALIGN / ViT", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      /* fan of checkpoints */
      var accs = [80.4, 80.2, 79.9, 78.8, 76.1, 71.3];
      var cols = [C.teal, C.teal, C.blue, C.blue, C.orange, C.red];
      var ck = [];
      for (var i = 0; i < accs.length; i++) {
        var cy = 132 + i * 24;
        var cx = 250;
        var ln = S("line", { x1: 178, y1: 176, x2: cx - 6, y2: cy + 8, stroke: C.line, "stroke-width": 1.2 }, g);
        var box = S("rect", { x: cx, y: cy, width: 86, height: 17, rx: 4, fill: "none", stroke: cols[i], "stroke-width": 1.3 }, g);
        var lab = TX(g, cx + 8, cy + 12.5, "LR run: " + accs[i].toFixed(1), { "font-size": 10.5, fill: cols[i] });
        var tag = TX(g, cx + 100, cy + 12.5, i === 5 ? "\u2190 the bad one" : "", { "font-size": 10.5, fill: C.red });
        ck.push(ln, box, lab, tag);
      }
      TX(g, 250, 292, "... 72 fine-tunes total", { "font-size": 11.5, fill: C.dim });
      /* three endings cards */
      var ends = [
        { x: 60, y: 320, t1: "KEEP BEST", t2: "discard the other 71", t3: "80.38 top-1", c: C.grey },
        { x: 265, y: 320, t1: "ENSEMBLE", t2: "average logits, run all 72", t3: "k\u00D7 inference cost", c: C.orange },
        { x: 470, y: 320, t1: "SOUP", t2: "\u03B8\u209B = average of weights", t3: "O(1) cost, better model", c: C.teal }
      ];
      var ecards = [];
      ends.forEach(function (b) {
        var grp = S("g", {}, g);
        S("rect", { x: b.x, y: b.y, width: 190, height: 84, rx: 9, fill: "none", stroke: b.c, "stroke-width": 2 }, grp);
        TX(grp, b.x + 95, b.y + 26, b.t1, { "font-size": 14, "font-weight": 800, fill: b.c, "text-anchor": "middle" });
        TX(grp, b.x + 95, b.y + 48, b.t2, { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
        TX(grp, b.x + 95, b.y + 68, b.t3, { "font-size": 12.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        ecards.push(grp);
      });
      var soupArrow = S("path", { d: "M 352 305 L 565 305 L 565 316", stroke: C.teal, "stroke-width": 1.6, fill: "none" }, g);
      arrowHead(565, 317, "d", C.teal, g);
      /* right: CLIP comparison bars */
      TX(g, 620, 128, "CLIP FINE-TUNED ON IMAGENET", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var groups = [
        { x: 675, name: "ImageNet", a: 80.38, b: 81.03 },
        { x: 810, name: "shifts avg", a: 47.83, b: 50.75 }
      ];
      var bars = [];
      S("line", { x1: 640, y1: 400, x2: 920, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);
      groups.forEach(function (gp) {
        var sc = 4.4; /* px per accuracy point */
        var b1 = S("rect", { x: gp.x, y: 400, width: 44, height: 0, fill: C.grey }, g);
        var b2 = S("rect", { x: gp.x + 56, y: 400, width: 44, height: 0, fill: C.teal }, g);
        var v1 = TX(g, gp.x + 22, 400, gp.a.toFixed(1), { "font-size": 12, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
        var v2 = TX(g, gp.x + 78, 400, gp.b.toFixed(1), { "font-size": 12.5, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
        TX(g, gp.x + 50, 422, gp.name, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        bars.push([gp, b1, b2, v1, v2, sc]);
      });
      var lg = TX(g, 640, 448, "\u25A0 best single    \u25A0 soup", { "font-size": 12, fill: C.dim });
      var q = TX(g, 60, 452, "Soup wins on BOTH columns \u2014 at single-model cost.", { "font-size": 14, "font-weight": 700, fill: C.ink });
      return {
        update: function (t) {
          for (var i = 0; i < ck.length; i++) {
            ck[i].setAttribute("opacity", clamp((t - i * 0.012) * 4, 0, 1));
          }
          ecards.forEach(function (grp, i) {
            grp.setAttribute("opacity", clamp((t - 0.25 - i * 0.12) * 4, 0, 1));
          });
          soupArrow.setAttribute("opacity", clamp((t - 0.55) * 4, 0, 1));
          bars.forEach(function (rec, i) {
            var gp = rec[0], b1 = rec[1], b2 = rec[2], v1 = rec[3], v2 = rec[4], sc = rec[5];
            var t0 = 0.35 + i * 0.15;
            var h1 = ease(clamp((t - t0) * 3, 0, 1)) * (gp.a - 40) * sc / 4.4;
            var h2 = ease(clamp((t - t0 - 0.15) * 3, 0, 1)) * (gp.b - 40) * sc / 4.4;
            b1.setAttribute("height", h1); b1.setAttribute("y", 400 - h1);
            b2.setAttribute("height", h2); b2.setAttribute("y", 400 - h2);
            v1.setAttribute("y", 400 - h1 - 6); v2.setAttribute("y", 400 - h2 - 6);
            v1.setAttribute("opacity", clamp((t - t0 - 0.2) * 4, 0, 1));
            v2.setAttribute("opacity", clamp((t - t0 - 0.3) * 4, 0, 1));
          });
          lg.setAttribute("opacity", clamp((t - 0.7) * 4, 0, 1));
          q.setAttribute("opacity", clamp((t - 0.8) * 5, 0, 1));
        }
      };
    });

  /* ================= Scene 2 — one basin: why averaging weights works ================= */
  step("Step 2: Why can you average weights of independently trained models at all? Because they all started from the SAME \u03B8\u2080, their fine-tuned versions live in one basin of the loss landscape. The straight line between \u03B8\u2081 and \u03B8\u2082 stays inside that basin \u2014 so the midpoint \u00BD\u03B8\u2081+\u00BD\u03B8\u2082 is still a low-loss model, often better than both endpoints.",
    "Shared initialization \u2192 linear mode connectivity \u2192 weight averaging is safe",
    function (g) {
      TX(g, 60, 128, "LOSS LANDSCAPE ALONG THE WEIGHT PATH", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      /* basin U curve */
      var curve = S("path", {
        d: "M 110 150 C 210 400 320 442 480 442 C 640 442 750 400 850 150",
        fill: "none", stroke: C.grey, "stroke-width": 2.5
      }, g);
      var curveFill = S("path", {
        d: "M 110 150 C 210 400 320 442 480 442 C 640 442 750 400 850 150 L 850 470 L 110 470 Z",
        fill: C.teal, opacity: 0
      }, g);
      TX(g, 88, 176, "high loss", { "font-size": 11.5, fill: C.dim });
      TX(g, 790, 196, "high loss", { "font-size": 11.5, fill: C.dim });
      /* chord theta1 - theta2 */
      var chord = S("line", { x1: 300, y1: 372, x2: 668, y2: 384, stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      /* points */
      function dot(x, y, color, r) {
        return S("circle", { cx: x, cy: y, r: r || 6, fill: color }, g);
      }
      var p0 = dot(480, 442, C.ink, 7);
      var p1 = dot(300, 372, C.blue);
      var p2 = dot(668, 384, C.orange);
      var pm = dot(484, 378, C.teal, 8);
      var star = TX(g, 484, 360, "\u2605", { "font-size": 17, fill: C.teal, "text-anchor": "middle" });
      /* labels */
      var l0 = TX(g, 480, 466, "\u03B8\u2080 (shared init)", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var l1 = TX(g, 268, 356, "\u03B8\u2081 (LR 3\u00B710\u207B\u2075)", { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
      var l2 = TX(g, 706, 372, "\u03B8\u2082 (diff. seed)", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
      var lm = TX(g, 484, 408, "\u00BD\u03B8\u2081+\u00BD\u03B8\u2082: still low loss", { "font-size": 12, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      var fan = [];
      for (var i = 0; i < 5; i++) {
        fan.push(S("line", { x1: 480, y1: 442, x2: 380 + i * 50, y2: 430 - (i % 2) * 26, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "2 3" }, g));
      }
      /* right-side takeaways */
      var notes = [
        TX(g, 60, 200, "Same \u03B8\u2080 \u2192 fine-tunes are", { "font-size": 13.5, "font-weight": 700, fill: C.ink }),
        TX(g, 60, 220, "MODE CONNECTED", { "font-size": 13.5, "font-weight": 800, fill: C.teal })
      ];
      var q = TX(g, 60, 262, "Different runs, different seeds, different", { "font-size": 12.5, fill: C.sub });
      var q2 = TX(g, 60, 280, "learning rates \u2014 yet the chord between any", { "font-size": 12.5, fill: C.sub });
      var q3 = TX(g, 60, 298, "two stays inside the basin. That is the", { "font-size": 12.5, fill: C.sub });
      var q4 = TX(g, 60, 316, "one property that makes soups possible.", { "font-size": 12.5, fill: C.sub });
      return {
        update: function (t) {
          var cp = ease(clamp(t * 2.2, 0, 1));
          curve.setAttribute("opacity", cp);
          curveFill.setAttribute("opacity", clamp((t - 0.3) * 2, 0, 1) * 0.06);
          var po = clamp((t - 0.35) * 4, 0, 1);
          p0.setAttribute("opacity", po); l0.setAttribute("opacity", po);
          fan.forEach(function (f) { f.setAttribute("opacity", po * 0.9); });
          var p1o = clamp((t - 0.5) * 4, 0, 1);
          p1.setAttribute("opacity", p1o); l1.setAttribute("opacity", p1o);
          var p2o = clamp((t - 0.62) * 4, 0, 1);
          p2.setAttribute("opacity", p2o); l2.setAttribute("opacity", p2o);
          var co = clamp((t - 0.72) * 4, 0, 1);
          chord.setAttribute("opacity", co);
          var mo = clamp((t - 0.82) * 5, 0, 1);
          pm.setAttribute("opacity", mo); star.setAttribute("opacity", mo); lm.setAttribute("opacity", mo);
          notes[0].setAttribute("opacity", clamp(t * 4, 0, 1));
          notes[1].setAttribute("opacity", clamp((t - 0.1) * 4, 0, 1));
          [q, q2, q3, q4].forEach(function (e, i) { e.setAttribute("opacity", clamp((t - 0.2 - i * 0.06) * 4, 0, 1)); });
        }
      };
    });

  /* ================= Scene 3 — angle phi predicts the interpolation gain ================= */
  step("Step 3: The paper measures WHEN interpolation helps: the angle \u03C6 between the displacement vectors \u03B8\u2081\u2212\u03B8\u2080 and \u03B8\u2082\u2212\u03B8\u2080. Pairs that differ only by random seed sit at small angles and gain almost nothing; pairs that differ in learning rate, augmentation, or mixup spread out and gain up to ~5 points. Gain grows roughly linearly with \u03C6 \u2014 so sweep hyperparameters, not just seeds.",
    "Diversity of the sweep = angle in weight space = size of the soup gain",
    function (g) {
      TX(g, 60, 128, "TWO DISPLACEMENTS FROM \u03B8\u2080", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      /* left mini-diagram: origin + two vectors */
      var ox = 150, oy = 320;
      var o = S("circle", { cx: ox, cy: oy, r: 5, fill: C.ink }, g);
      TX(g, ox - 10, oy + 22, "\u03B8\u2080", { "font-size": 13, "font-weight": 700, fill: C.ink });
      var v1 = S("line", { x1: ox, y1: oy, x2: ox + 130, y2: oy - 40, stroke: C.blue, "stroke-width": 2.5 }, g);
      var v1h = arrowHead(ox + 130, oy - 40, "r", C.blue, g);
      var v2 = S("line", { x1: ox, y1: oy, x2: ox + 118, y2: oy - 130, stroke: C.orange, "stroke-width": 2.5 }, g);
      var v2h = arrowHead(ox + 118, oy - 130, "u", C.orange, g);
      var arc = S("path", { d: "M " + (ox + 52) + " " + (oy - 16) + " A 52 52 0 0 0 " + (ox + 44) + " " + (oy - 49), fill: "none", stroke: C.teal, "stroke-width": 1.8 }, g);
      var phi = TX(g, ox + 66, oy - 44, "\u03C6", { "font-size": 15, "font-weight": 800, fill: C.teal });
      var e1 = TX(g, ox + 118, oy - 46, "\u03B8\u2081\u2212\u03B8\u2080", { "font-size": 12, fill: C.blue });
      var e2 = TX(g, ox + 126, oy - 132, "\u03B8\u2082\u2212\u03B8\u2080", { "font-size": 12, fill: C.orange });
      var sm = TX(g, 60, 380, "small \u03C6: same LR, different seed", { "font-size": 12.5, fill: C.sub });
      var bg = TX(g, 60, 402, "big \u03C6: vary LR / augmentation / mixup", { "font-size": 12.5, fill: C.sub });
      /* right: scatter */
      TX(g, 420, 128, "INTERPOLATION GAIN vs ANGLE \u03C6", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var x0 = 450, y0 = 400, x1 = 900, y1 = 160;
      S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y1, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, (x0 + x1) / 2, 426, "angle \u03C6 between fine-tuning directions \u2192", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var yl = TX(g, 0, 0, "gain (pts) \u2192", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      yl.setAttribute("transform", "translate(" + (x0 - 26) + "," + ((y0 + y1) / 2) + ") rotate(-90)");
      /* data: seed pairs cluster low-left, varied pairs climb */
      var pts = [
        [0.08, 0.4, C.blue], [0.12, 0.9, C.blue], [0.10, 1.3, C.blue], [0.18, 0.7, C.blue],
        [0.30, 1.6, C.orange], [0.38, 2.2, C.orange], [0.45, 2.6, C.orange], [0.52, 3.1, C.orange],
        [0.60, 3.6, C.orange], [0.68, 4.1, C.orange], [0.75, 4.4, C.orange], [0.85, 4.9, C.orange]
      ];
      var trend = S("line", { x1: x0 + 10, y1: y0 - 6, x2: x1 - 14, y2: y1 + 26, stroke: C.teal, "stroke-width": 1.6, "stroke-dasharray": "7 5" }, g);
      var dots = [];
      pts.forEach(function (p) {
        dots.push(S("circle", { cx: x0 + p[0] * (x1 - x0 - 30), cy: y0 - p[1] * (y0 - y1 - 40) / 5.5, r: 4.5, fill: p[2], opacity: 0 }, g));
      });
      var cseed = TX(g, x0 + 14, y0 - 196, "\u25CF seed-only pairs: small gain", { "font-size": 12, fill: C.blue });
      var cvary = TX(g, x0 + 14, y0 - 216, "\u25CF LR / aug / mixup pairs: up to ~5 pts", { "font-size": 12, fill: C.orange });
      var note = TX(g, 420, 452, "gain \u2248 linear in \u03C6  \u2192  a diverse sweep is what pays", { "font-size": 13, "font-weight": 700, fill: C.ink });
      return {
        update: function (t) {
          var vo = clamp(t * 3, 0, 1);
          [o, v1, v1h, v2, v2h, arc, phi, e1, e2].forEach(function (e) { e.setAttribute("opacity", vo); });
          sm.setAttribute("opacity", clamp((t - 0.2) * 4, 0, 1));
          bg.setAttribute("opacity", clamp((t - 0.3) * 4, 0, 1));
          dots.forEach(function (d, i) { d.setAttribute("opacity", clamp((t - 0.25 - i * 0.045) * 5, 0, 1)); });
          trend.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
          cseed.setAttribute("opacity", clamp((t - 0.5) * 4, 0, 1));
          cvary.setAttribute("opacity", clamp((t - 0.55) * 4, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.8) * 5, 0, 1));
        }
      };
    });
  /* ================= Scene 4 — the greedy recipe ================= */
  step("Step 4: Recipe 1, greedy soup: sort candidates by validation accuracy, then walk down the list. Keep a candidate only if adding it does not DECREASE the validation accuracy of the running average. The gate is evaluated on held-out data, never on the test set. Result on CLIP: 5 of 72 models pass, and the soup beats every individual run.",
    "Sort, then add-if-not-worse \u2014 a soup that cannot be worse than the best single model",
    function (g) {
      TX(g, 60, 128, "CANDIDATES, SORTED BY HELD-OUT VAL ACC", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var cands = [
        { a: 80.4, m: "\u2713" }, { a: 80.3, m: "\u2713" }, { a: 80.1, m: "\u2717" },
        { a: 79.6, m: "\u2717" }, { a: 78.0, m: "\u2717" }, { a: 71.3, m: "\u2717" }
      ];
      var rows = [];
      cands.forEach(function (cd, i) {
        var y = 148 + i * 34;
        var grp = S("g", {}, g);
        S("rect", { x: 60, y: y, width: 300, height: 26, rx: 5, fill: "none", stroke: C.line, "stroke-width": 1.2 }, grp);
        TX(grp, 72, y + 18, "LR run " + (i + 1), { "font-size": 12.5, fill: C.sub });
        var barw = (cd.a - 70) * 4.2;
        S("rect", { x: 150, y: y + 7, width: barw, height: 12, rx: 3, fill: cd.m === "\u2713" ? C.teal : C.grey }, grp);
        TX(grp, 372, y + 18, cd.a.toFixed(1), { "font-size": 12.5, "font-weight": 700, fill: C.ink });
        var mk = TX(grp, 412, y + 19, cd.m, { "font-size": 15, "font-weight": 800, fill: cd.m === "\u2713" ? C.teal : C.red });
        rows.push(grp, mk);
      });
      TX(g, 442, 166, "\u2713 into the soup", { "font-size": 12, fill: C.teal });
      TX(g, 442, 188, "\u2717 blocked by the gate", { "font-size": 12, fill: C.red });
      /* right: running soup accuracy */
      TX(g, 560, 128, "SOUP ACCURACY AS IT GROWS", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var cx0 = 590, cy0 = 400, cw = 300, ch = 210;
      S("line", { x1: cx0, y1: cy0, x2: cx0 + cw, y2: cy0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: cx0, y1: cy0, x2: cx0, y2: cy0 - ch, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, cx0 + cw / 2, cy0 + 24, "greedy trial \u2192", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var vals = [80.4, 80.6, 80.5, 80.5, 80.9, 81.03];
      var keep = [true, true, false, false, true, true];
      var pathD = "";
      var ptsArr = [];
      vals.forEach(function (v, i) {
        var px = cx0 + 24 + i * ((cw - 60) / 5);
        var py = cy0 - (v - 80.0) / 1.4 * ch / 1.6;
        ptsArr.push([px, py, v, keep[i]]);
        pathD += (i === 0 ? "M " : " L ") + px + " " + py;
      });
      var line = S("path", { d: pathD, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var mkArr = [];
      ptsArr.forEach(function (p) {
        mkArr.push(S("circle", { cx: p[0], cy: p[1], r: 5, fill: p[3] ? C.teal : C.red }, g));
      });
      var last = TX(g, ptsArr[5][0] + 6, ptsArr[5][1] - 10, "81.03", { "font-size": 13.5, "font-weight": 800, fill: C.teal });
      var rej = TX(g, ptsArr[2][0] - 8, ptsArr[2][1] - 12, "drop \u2192 skip", { "font-size": 11, fill: C.red, "text-anchor": "middle" });
      /* gate formula strip */
      var gate = S("g", {}, g);
      S("rect", { x: 60, y: 380, width: 430, height: 66, rx: 9, fill: "none", stroke: C.grey, "stroke-width": 1.5, "stroke-dasharray": "6 4" }, gate);
      TX(gate, 76, 406, "gate:  ValAcc(avg + \u03B8\u1D62)  \u2265  ValAcc(avg)", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      TX(gate, 76, 430, "held-out validation set only \u2014 test set never touched", { "font-size": 11.5, fill: C.dim });
      var fin = TX(g, 560, 452, "5 of 72 selected \u2192 soup beats all 72 individual runs", { "font-size": 13, "font-weight": 700, fill: C.ink });
      return {
        update: function (t) {
          for (var i = 0; i < 6; i++) {
            var t0 = 0.08 + i * 0.1;
            rows[i * 2].setAttribute("opacity", clamp((t - t0) * 4, 0, 1));
            rows[i * 2 + 1].setAttribute("opacity", clamp((t - t0 - 0.06) * 5, 0, 1));
          }
          line.setAttribute("opacity", clamp((t - 0.25) * 2.5, 0, 1));
          mkArr.forEach(function (m, i) { m.setAttribute("opacity", clamp((t - 0.28 - i * 0.1) * 5, 0, 1)); });
          last.setAttribute("opacity", clamp((t - 0.85) * 6, 0, 1));
          rej.setAttribute("opacity", clamp((t - 0.5) * 5, 0, 1));
          gate.setAttribute("opacity", clamp((t - 0.62) * 4, 0, 1));
          fin.setAttribute("opacity", clamp((t - 0.88) * 6, 0, 1));
        }
      };
    });

  /* ================= Scene 5 — headline: free state of the art ================= */
  step("Step 5: The headline. On a 58-model ViT-G/14 JFT-3B sweep, the greedy soup selects 14 models and reaches 90.94% ImageNet top-1 \u2014 state of the art, above CoAtNet-7's 90.88% \u2014 with 85.02% averaged over five distribution shifts, beating even an oracle that picks the best individual model per test set (84.68%). All of it from ONE weight vector at single-model inference cost.",
    "Sweep once, soup the checkpoints, ship one file",
    function (g) {
      TX(g, 60, 126, "ViT-G/14 JFT-3B \u2014 GREEDY SOUP OF 14 OF 58 RUNS", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var cards = [
        { x: 60, big: "90.94%", lab: "ImageNet top-1", sub: "SOTA \u00B7 CoAtNet-7 90.88\nViT-G re-evaluated 90.47", c: C.teal },
        { x: 355, big: "85.02%", lab: "avg 5 distribution shifts", sub: "beats per-test-set oracle\n(84.68%)", c: C.blue },
        { x: 650, big: "O(1)", lab: "inference cost", sub: "one weight vector, one\nforward pass (ensemble: k\u00D7)", c: C.orange }
      ];
      var cgroups = [];
      cards.forEach(function (cd) {
        var grp = S("g", {}, g);
        S("rect", { x: cd.x, y: 150, width: 250, height: 140, rx: 12, fill: "none", stroke: cd.c, "stroke-width": 2.5 }, grp);
        TX(grp, cd.x + 125, 200, cd.big, { "font-size": 34, "font-weight": 800, fill: cd.c, "text-anchor": "middle" });
        TX(grp, cd.x + 125, 226, cd.lab, { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        var parts = cd.sub.split("\n");
        TX(grp, cd.x + 125, 252, parts[0], { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        if (parts[1]) TX(grp, cd.x + 125, 270, parts[1], { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        cgroups.push(grp);
      });
      /* transfer row */
      TX(g, 60, 330, "AND IT TRANSFERS", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var tr = [
        { x: 60, w: 270, t1: "CLIP ViT-B/32", t2: "81.03 top-1 / 50.75 shifts", t3: "vs 80.38 / 47.83 best single" },
        { x: 350, w: 260, t1: "T5-base on GLUE", t2: "+0.1 to +0.8 on all 4 tasks", t3: "MRPC, RTE, CoLA, SST-2" },
        { x: 630, w: 290, t1: "BASIC vs CoCa", t2: "90.98% ties the multimodal record", t3: "at 25% fewer inference FLOPs" }
      ];
      var tgroups = [];
      tr.forEach(function (cd) {
        var grp = S("g", {}, g);
        S("rect", { x: cd.x, y: 346, width: cd.w, height: 78, rx: 9, fill: "none", stroke: C.grey, "stroke-width": 1.4 }, grp);
        TX(grp, cd.x + cd.w / 2, 370, cd.t1, { "font-size": 13, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
        TX(grp, cd.x + cd.w / 2, 391, cd.t2, { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
        TX(grp, cd.x + cd.w / 2, 410, cd.t3, { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
        tgroups.push(grp);
      });
      var q = TX(g, 480, 466, "The best checkpoint of a sweep is a means, not an end.", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          cgroups.forEach(function (grp, i) {
            grp.setAttribute("opacity", clamp((t - i * 0.14) * 4, 0, 1));
          });
          tgroups.forEach(function (grp, i) {
            grp.setAttribute("opacity", clamp((t - 0.5 - i * 0.1) * 4, 0, 1));
          });
          q.setAttribute("opacity", clamp((t - 0.85) * 6, 0, 1));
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
    TX(svg, 40, 54, "Model Soups: Averaging Weights of Multiple Fine-Tuned Models", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wortsman et al. — ICML 2022 — sweep once, ship the average: 90.94% ImageNet at single-model cost", { "font-size": 17, fill: C.sub });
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