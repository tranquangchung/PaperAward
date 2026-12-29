/* Attribute and Simile Classifiers for Face Verification (ICCV 2009) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/attr-iccv2009.js"></script>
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
  /* deterministic PRNG so every visitor sees the same speck pattern */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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

  /* ---------- schematic face (not a real photo) ---------- */
  function drawFace(g, cx, cy, s, squish, dark, smile) {
    var grp = S("g", {}, g);
    var rx = 34 * s * squish, ry = 44 * s;
    S("ellipse", { cx: cx, cy: cy, rx: rx, ry: ry, fill: "#1b2530", stroke: C.line, "stroke-width": 1.5 }, grp);
    S("circle", { cx: cx - 13 * s * squish, cy: cy - 12 * s, r: 3.2 * s, fill: C.sub }, grp);
    S("circle", { cx: cx + 13 * s * squish, cy: cy - 12 * s, r: 3.2 * s, fill: C.sub }, grp);
    S("path", {
      d: "M" + cx + " " + (cy - 5 * s) + " L" + (cx - 3 * s) + " " + (cy + 6 * s) + " L" + (cx + 2 * s),
      stroke: C.dim, fill: "none", "stroke-width": 1.2
    }, grp);
    var my = cy + 18 * s;
    S("path", {
      d: smile
        ? "M" + (cx - 12 * s * squish) + " " + (my - 3 * s) + " Q" + cx + " " + (my + 6 * s) + " " + (cx + 12 * s * squish) + " " + (my - 3 * s)
        : "M" + (cx - 10 * s * squish) + " " + my + " L" + (cx + 10 * s * squish) + " " + my,
      stroke: C.sub, fill: "none", "stroke-width": 1.6
    }, grp);
    if (dark) S("ellipse", { cx: cx, cy: cy, rx: rx, ry: ry, fill: "#000", opacity: dark }, grp);
    return grp;
  }
  function photoCard(g, x, y, w, h) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: C.panel, stroke: C.line, "stroke-width": 1.2 }, g);
  }

  /* ============ scene 1 — same person, different pixels ============ */
  step("Two photos of one person: pose, lighting, and expression change the pixels — pixel-level comparison calls them different.",
    "Same person, yet pixels differ: pose, light, expression",
    function (g) {
      TX(g, 60, 124, "Two photos, one person", { "font-size": 16, fill: C.sub });
      photoCard(g, 60, 134, 150, 180);
      drawFace(g, 135, 224, 1.0, 1.0, 0, true);
      TX(g, 135, 334, "frontal · soft light", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      photoCard(g, 250, 134, 150, 180);
      drawFace(g, 325, 224, 1.0, 0.72, 0.35, false);
      TX(g, 325, 334, "turned · dim · other expression", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      S("rect", { x: 450, y: 150, width: 170, height: 150, rx: 10, fill: C.panel, stroke: C.red, "stroke-width": 1.2, "stroke-dasharray": "6 5" }, g);
      TX(g, 535, 140, "pixel diff", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
      var specks = [], r = mulberry32(11), i;
      for (i = 0; i < 46; i++) {
        specks.push(S("circle", {
          cx: 462 + r() * 146, cy: 162 + r() * 126, r: 1.6 + r() * 2.2,
          fill: C.red, opacity: 0
        }, g));
      }
      var veryDiff = TX(g, 535, 240, "very different", { "font-size": 20, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var verdict = TX(g, 535, 322, "", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });

      S("rect", { x: 670, y: 150, width: 240, height: 150, rx: 10, fill: C.panel, stroke: C.line }, g);
      TX(g, 790, 184, "ground truth", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(g, 790, 228, "SAME PERSON", { "font-size": 26, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 790, 264, "humans: 99.20% on LFW", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });

      TX(g, 60, 366, "The photo changes; the person does not:", { "font-size": 15, fill: C.dim });
      var chips = [], names = ["pose", "illumination", "expression", "image quality"], x = 60;
      for (i = 0; i < names.length; i++) {
        var w = names[i].length * 8.4 + 26;
        S("rect", { x: x, y: 378, width: w, height: 28, rx: 14, fill: C.panel, stroke: C.line }, g);
        chips.push(TX(g, x + w / 2, 397, names[i], { "font-size": 14, fill: C.orange, "text-anchor": "middle" }));
        x += w + 14;
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "LFW images" },
        { x: 480, c: C.teal, label: "LFW people" },
        { x: 780, c: C.blue, label: "human accuracy" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < specks.length; i2++) {
            specks[i2].setAttribute("opacity", e > 0.25 ? 0.35 + 0.5 * Math.abs(Math.sin(t * 14 + i2)) : 0);
          }
          veryDiff.setAttribute("opacity", e > 0.45 ? 1 : 0);
          verdict.textContent = e > 0.5 ? "← what a pixel method sees" : "";
          for (i2 = 0; i2 < chips.length; i2++) chips[i2].setAttribute("opacity", clamp(e * 4 - i2 * 0.7, 0, 1));
          ctr.set(["13,233", "5,749", "99.20%"]);
        }
      };
    });

  /* ============ scene 2 — attribute classifiers ============ */
  step("65 attribute classifiers score each face in [-1, 1]; identity traits agree across the pair while lighting traits disagree.",
    "65 attributes: identity traits agree, lighting traits don't",
    function (g) {
      TX(g, 60, 120, "Each classifier scores a face; the two photos should agree on who they are:", { "font-size": 16, fill: C.sub });
      photoCard(g, 60, 140, 110, 120);
      drawFace(g, 115, 200, 0.62, 1.0, 0, true);
      TX(g, 115, 282, "Image 1", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      photoCard(g, 190, 140, 110, 120);
      drawFace(g, 245, 200, 0.62, 0.8, 0.3, false);
      TX(g, 245, 282, "Image 2", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });

      var zy = 250; /* zero line */
      S("line", { x1: 370, y1: zy, x2: 910, y2: zy, stroke: C.line, "stroke-width": 1.5 }, g);
      var groups = [
        { name: "Smiling", v1: 0.90, v2: 0.85, agree: true },
        { name: "Eyeglasses", v1: 0.95, v2: 0.92, agree: true },
        { name: "Male", v1: -0.95, v2: -0.90, agree: true },
        { name: "Flash", v1: -0.80, v2: 0.90, agree: false },
        { name: "Shiny Skin", v1: -0.60, v2: 0.70, agree: false }
      ];
      var bars = [], marks = [], gi, i;
      for (gi = 0; gi < groups.length; gi++) {
        var cxg = 410 + gi * 118, G = groups[gi];
        bars.push(S("rect", { x: cxg - 26, y: zy, width: 24, height: 0, rx: 3, fill: C.teal }, g));
        bars.push(S("rect", { x: cxg + 2, y: zy, width: 24, height: 0, rx: 3, fill: C.blue }, g));
        TX(g, cxg, 386, G.name, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        if (!G.agree) {
          marks.push(TX(g, cxg, 158, "≠", { "font-size": 26, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 }));
        } else {
          marks.push(TX(g, cxg, 158, "=", { "font-size": 26, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
        }
      }
      TX(g, 640, 414, "bar height = classifier response (illustrative)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      legend(g, [{ c: C.teal, label: "Image 1" }, { c: C.blue, label: "Image 2" }], 446);
      TX(g, 60, 478, "Labels: Amazon Mechanical Turk — 3 workers per job, unanimous votes only", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < bars.length; i2++) {
            var G = groups[Math.floor(i2 / 2)], v = i2 % 2 === 0 ? G.v1 : G.v2;
            var h = Math.abs(v) * 88 * clamp(e * 2.4 - Math.floor(i2 / 2) * 0.28, 0, 1);
            bars[i2].setAttribute("height", h);
            bars[i2].setAttribute("y", v > 0 ? zy - h : zy);
          }
          for (i2 = 0; i2 < marks.length; i2++) marks[i2].setAttribute("opacity", e > 0.82 ? 1 : 0);
        }
      };
    });
  /* ============ scene 3 — simile classifiers ============ */
  step("Simile classifiers measure how each face region resembles 60 reference people — responses agree across photos for the same person.",
    "Similes: every region vs 60 reference people (84.14% alone)",
    function (g) {
      TX(g, 60, 120, "How much does each region look like reference person j?", { "font-size": 16, fill: C.sub });
      var regions = ["Eyes", "Nose", "Mouth", "Chin"];
      var heat = [
        [0.85, 0.20, 0.72, 0.15, 0.30, 0.10],
        [0.18, 0.80, 0.22, 0.65, 0.12, 0.28],
        [0.60, 0.14, 0.78, 0.20, 0.35, 0.12],
        [0.12, 0.55, 0.18, 0.70, 0.25, 0.62]
      ];
      var cells = [], r, c;
      for (c = 0; c < 6; c++) TX(g, 218 + c * 46, 148, "R" + (c + 1), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      for (r = 0; r < 4; r++) {
        var baseY = 160 + r * 66;
        TX(g, 60, baseY + 18, regions[r], { "font-size": 15, fill: C.sub });
        TX(g, 114, baseY + 14, "img 1", { "font-size": 12, fill: C.dim });
        TX(g, 114, baseY + 40, "img 2", { "font-size": 12, fill: C.dim });
        for (c = 0; c < 6; c++) {
          var h1 = heat[r][c], h2 = clamp(h1 + (r === 1 && c === 4 ? 0.35 : 0.04), 0.05, 0.95);
          cells.push({ e: S("rect", { x: 180 + c * 46, y: baseY, width: 38, height: 18, rx: 3, fill: C.teal, opacity: 0 }, g), h: h1 });
          cells.push({ e: S("rect", { x: 180 + c * 46, y: baseY + 26, width: 38, height: 18, rx: 3, fill: C.blue, opacity: 0 }, g), h: h2 });
        }
      }
      /* highlight the columns where both photos respond strongly alike */
      var hi = [];
      hi.push(S("rect", { x: 176, y: 156, width: 46, height: 52, rx: 5, fill: "none", stroke: C.orange, "stroke-width": 1.6, opacity: 0 }, g));
      hi.push(S("rect", { x: 314, y: 156, width: 46, height: 52, rx: 5, fill: "none", stroke: C.orange, "stroke-width": 1.6, opacity: 0 }, g));

      S("rect", { x: 540, y: 150, width: 370, height: 210, rx: 10, fill: C.panel, stroke: C.line }, g);
      TX(g, 564, 188, "60 reference people", { "font-size": 22, "font-weight": 800, fill: C.orange });
      TX(g, 564, 216, "each compared in 8 regions × 6 feature types", { "font-size": 15, fill: C.sub });
      TX(g, 564, 244, "≤ 600 positives per reference person", { "font-size": 14, fill: C.dim });
      TX(g, 564, 268, "≤ 10× as many negatives", { "font-size": 14, fill: C.dim });
      S("line", { x1: 564, y1: 288, x2: 886, y2: 288, stroke: C.line }, g);
      TX(g, 564, 318, "simile-only on LFW:", { "font-size": 15, fill: C.sub });
      TX(g, 564, 348, "84.14% ± 1.31%", { "font-size": 24, "font-weight": 800, fill: C.teal });

      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "reference people" },
        { x: 480, c: C.blue, label: "regions each" },
        { x: 780, c: C.teal, label: "feature types" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < cells.length; i++) {
            var rr = Math.floor(i / 12); /* 12 cells per region row */
            var appear = clamp(e * 5.2 - rr * 1.15, 0, 1);
            cells[i].e.setAttribute("opacity", appear * (0.25 + 0.75 * cells[i].h));
          }
          for (i = 0; i < hi.length; i++) hi[i].setAttribute("opacity", e > 0.8 ? 1 : 0);
          ctr.set(["60", "8", "6"]);
        }
      };
    });

  /* ============ scene 4 — trait vectors ============ */
  step("Each face is scored once into a 65–3000 dimensional trait vector; verification compares the vectors, never the pixels.",
    "Each face → one short trait vector (65–3000 dims)",
    function (g) {
      TX(g, 60, 120, "Score every face once — then compare vectors:", { "font-size": 16, fill: C.sub });
      photoCard(g, 60, 145, 110, 110);
      drawFace(g, 115, 200, 0.58, 1.0, 0, true);
      TX(g, 115, 276, "I₁", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      photoCard(g, 60, 310, 110, 110);
      drawFace(g, 115, 365, 0.58, 0.8, 0.3, false);
      TX(g, 115, 441, "I₂", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });

      var NC = 34, strips = [], i;
      var rnd = mulberry32(23);
      for (i = 0; i < NC; i++) {
        strips.push({
          a: S("rect", { x: 0, y: 0, width: 9, height: 20, rx: 2, fill: C.teal, opacity: 0.9 }, g),
          b: S("rect", { x: 0, y: 0, width: 9, height: 20, rx: 2, fill: C.blue, opacity: 0.9 }, g),
          ha: 0.3 + 0.7 * rnd(), hb: 0.3 + 0.7 * rnd(), i: i
        });
      }
      function place(el, x, y, op) { el.setAttribute("x", x); el.setAttribute("y", y); el.setAttribute("opacity", op); }
      var lab1 = TX(g, 280, 252, "C(I₁) · trait vector · 65–3000 dims", { "font-size": 14, fill: C.dim, opacity: 0 });
      var lab2 = TX(g, 280, 417, "C(I₂) · trait vector · 65–3000 dims", { "font-size": 14, fill: C.dim, opacity: 0 });

      S("rect", { x: 730, y: 180, width: 190, height: 180, rx: 10, fill: C.panel, stroke: C.line }, g);
      var vTx = [];
      vTx.push(TX(g, 825, 216, "v(I₁, I₂) =", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      vTx.push(TX(g, 825, 244, "D(C(I₁), C(I₂))", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      vTx.push(TX(g, 825, 272, "the only comparison step", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      S("line", { x1: 754, y1: 292, x2: 896, y2: 292, stroke: C.line }, g);
      vTx.push(TX(g, 825, 318, "same person?", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      vTx.push(TX(g, 825, 344, "attributes + similes", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      TX(g, 60, 480, "No pairwise image alignment — traits carry the identity.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < strips.length; i2++) {
            var s = strips[i2], k = clamp(e * 1.9 - s.i * 0.028, 0, 1), ke = ease(k);
            var xa = lerp(115, 280 + s.i * 12, ke), ya = lerp(200, 190, ke);
            var xb = lerp(115, 280 + s.i * 12, ke), yb = lerp(365, 355, ke);
            place(s.a, xa, ya, k > 0 ? 0.25 + 0.75 * s.ha * k : 0);
            place(s.b, xb, yb, k > 0 ? 0.25 + 0.75 * s.hb * k : 0);
          }
          lab1.setAttribute("opacity", e > 0.75 ? 1 : 0);
          lab2.setAttribute("opacity", e > 0.75 ? 1 : 0);
          for (i2 = 0; i2 < vTx.length; i2++) vTx[i2].setAttribute("opacity", clamp(e * 3 - 1.4 - i2 * 0.2, 0, 1));
        }
      };
    });
  /* ============ scene 5 — Gaussian-weighted comparison ============ */
  step("Per trait, D receives the absolute difference and product of the two responses, weighted by a Gaussian at their average.",
    "p = (|a−b|, a·b) × g(pair mean); 2n dims into SVM D",
    function (g) {
      TX(g, 60, 120, "How D reads two trait vectors — one trait at a time:", { "font-size": 16, fill: C.sub });
      TX(g, 60, 166, "pᵢ = (|a − b|,  a·b) · g( ½(a + b) )", { "font-size": 20, "font-weight": 800, fill: C.ink });
      TX(g, 60, 194, "g = Gaussian (mean 0, var 1): weights a pair by its average response", { "font-size": 14, fill: C.dim });
      TX(g, 60, 250, "a = Cᵢ(I₁),  b = Cᵢ(I₂) — one trait each", { "font-size": 15, fill: C.sub });
      TX(g, 60, 276, "difference and product both go to D", { "font-size": 14, fill: C.dim });
      TX(g, 60, 322, "n traits → 2n numbers per pair", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 60, 348, "D's exact form moves accuracy < 1%", { "font-size": 14, fill: C.dim });

      var X0 = 620, SX = 180, Y0 = 400, AMP = 160;
      function gx(u) { return X0 + u * SX; }
      function gy(u) { return Y0 - AMP * Math.exp(-u * u / 2); }
      S("line", { x1: 350, y1: Y0, x2: 890, y2: Y0, stroke: C.line, "stroke-width": 1.5 }, g);
      var ticks = [[-1, "−1"], [0, "0"], [1, "+1"]], i;
      for (i = 0; i < ticks.length; i++) {
        S("line", { x1: gx(ticks[i][0]), y1: Y0, x2: gx(ticks[i][0]), y2: Y0 + 6, stroke: C.line }, g);
        TX(g, gx(ticks[i][0]), Y0 + 22, ticks[i][1], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 890, Y0 - AMP - 14, "g(mean)", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      var curve = S("polyline", { fill: "none", stroke: C.orange, "stroke-width": 2.5, points: "" }, g);
      function stemAt(u, col, label, lx) {
        var line = S("line", { x1: gx(u), y1: Y0, x2: gx(u), y2: Y0, stroke: col, "stroke-width": 1.6, "stroke-dasharray": "4 4", opacity: 0 }, g);
        var dot = S("circle", { cx: gx(u), cy: Y0, r: 4.5, fill: col, opacity: 0 }, g);
        var tx = TX(g, lx, 452, label, { "font-size": 13, fill: col, "text-anchor": "middle", opacity: 0 });
        return {
          set: function (k) {
            var top = gy(u), y = lerp(Y0, top, k);
            line.setAttribute("y2", y); line.setAttribute("opacity", k);
            dot.setAttribute("cy", y); dot.setAttribute("opacity", k);
            tx.setAttribute("opacity", k > 0.9 ? 1 : 0);
          }
        };
      }
      var st1 = stemAt(0.05, C.teal, "mean ≈ 0 → full weight", 540);
      var st2 = stemAt(0.95, C.blue, "mean far from 0 → less weight", 800);
      return {
        update: function (t) {
          var e = ease(t), pts = [], n = 1 + Math.floor(clamp(e * 1.5, 0, 1) * 56), i2;
          for (i2 = 0; i2 < n; i2++) {
            var u = -1.4 + (2.8 * i2) / 56;
            pts.push(gx(u).toFixed(1) + "," + gy(u).toFixed(1));
          }
          curve.setAttribute("points", pts.join(" "));
          st1.set(clamp((e - 0.45) / 0.15, 0, 1));
          st2.set(clamp((e - 0.65) / 0.15, 0, 1));
        }
      };
    });

  /* ============ scene 6 — results ============ */
  step("On LFW View 2 the hybrid reaches 85.29% (±1.23%) — a 31.68% error reduction; humans reach 99.20%.",
    "Hybrid: 85.29% on LFW — 31.68% less error than prior SOTA",
    function (g) {
      TX(g, 60, 120, "LFW View 2 — 10 folds, 6,000 pairs, images only:", { "font-size": 16, fill: C.sub });
      legend(g, [
        { c: C.dim, label: "previous methods" },
        { c: C.teal, label: "attributes 83.62%" },
        { c: C.blue, label: "similes 84.14%" },
        { c: C.orange, label: "hybrid 85.29%" }
      ], 152);

      var ox = 110, oy = 420, W = 450, H = 240;
      S("line", { x1: ox, y1: oy, x2: ox + W + 12, y2: oy, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: ox, y1: oy, x2: ox, y2: oy - H - 12, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, ox + W / 2, oy + 26, "false positive rate →", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, ox - 24, oy - H / 2, "true positive rate", { "font-size": 13, fill: C.dim, "text-anchor": "middle", transform: "rotate(-90 " + (ox - 24) + " " + (oy - H / 2) + ")" });
      var curves = [
        { p: 1.5, c: C.dim, w: 2, dash: "7 6", k: 0 },
        { p: 0.62, c: C.teal, w: 2.2, dash: "", k: 1 },
        { p: 0.55, c: C.blue, w: 2.2, dash: "", k: 2 },
        { p: 0.46, c: C.orange, w: 3, dash: "", k: 3 }
      ];
      var i, j;
      for (i = 0; i < curves.length; i++) {
        curves[i].el = S("polyline", {
          fill: "none", stroke: curves[i].c, "stroke-width": curves[i].w,
          "stroke-dasharray": curves[i].dash, points: ""
        }, g);
      }

      S("rect", { x: 660, y: 170, width: 260, height: 250, rx: 10, fill: C.panel, stroke: C.line }, g);
      TX(g, 680, 202, "hybrid accuracy", { "font-size": 14, fill: C.dim });
      var big = TX(g, 680, 248, "0.00%", { "font-size": 40, "font-weight": 800, fill: C.orange });
      TX(g, 680, 274, "± 1.23%, 10-fold average", { "font-size": 14, fill: C.dim });
      S("line", { x1: 680, y1: 290, x2: 900, y2: 290, stroke: C.line }, g);
      TX(g, 680, 316, "less error than prior SOTA", { "font-size": 14, fill: C.dim });
      TX(g, 680, 350, "−31.68%", { "font-size": 28, "font-weight": 800, fill: C.teal });
      S("line", { x1: 680, y1: 366, x2: 900, y2: 366, stroke: C.line }, g);
      TX(g, 680, 392, "human accuracy on LFW", { "font-size": 14, fill: C.dim });
      TX(g, 680, 414, "99.20%", { "font-size": 20, "font-weight": 700, fill: C.sub });
      TX(g, 60, 478, "All three beat all previous methods; 53 of 6,000 pairs had a detector failure (assumed average).", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), i2, j2;
          for (i2 = 0; i2 < curves.length; i2++) {
            var cv = curves[i2], pr = clamp(e * 2 - cv.k * 0.22, 0, 1), pts = [];
            var n = 1 + Math.floor(pr * 40);
            for (j2 = 0; j2 < n; j2++) {
              var u = j2 / 40;
              pts.push((ox + W * u).toFixed(1) + "," + (oy - H * Math.pow(u, cv.p)).toFixed(1));
            }
            cv.el.setAttribute("points", pts.join(" "));
          }
          big.textContent = (85.29 * clamp((e - 0.35) / 0.5, 0, 1)).toFixed(2) + "%";
        }
      };
    });

  /* ============ mount / player ============ */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:14px 14px 10px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:" + C.ink + ";";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    TX(svg, 40, 54, "Face verification by visual traits", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "65 attribute classifiers + similes to 60 reference people → trait vectors → 85.29% on LFW", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g);
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 16px;border-radius:10px;border:1px solid " + C.line + ";background:" + color + ";color:#08121a;font-weight:700;font-size:15px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.35;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      capTx.textContent = scenes[idx].caption;
      footerTx.textContent = scenes[idx].footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; };
    bPlay.onclick = function () { playing = !playing; last = 0; };
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();