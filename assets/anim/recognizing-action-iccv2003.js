/* Recognizing Action at a Distance (ICCV 2003) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ollda-nips2010.js"></script>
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
  /* ============ Scene 1: the task — action at a distance ============ */
  step(
    "The goal: name the action of a person who may be only 30 pixels tall — in broadcast footage, from a different person than the training clips.",
    "Near field: tracking. Medium field (~30 px): this paper. Far field: out of reach.",
    function (g) {
      S("rect", { x: 55, y: 108, width: 400, height: 272, rx: 10, fill: "none", stroke: C.line }, g);
      TX(g, 75, 136, "How big is the person?", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var rows = [
        { name: "near field", px: 300, w: 150, note: "tracking works", c: C.blue },
        { name: "medium field", px: 30, w: 26, note: "this paper — motion only", c: C.teal },
        { name: "far field", px: 3, w: 6, note: "beyond recognition", c: C.red }
      ];
      var bars = [], sq = [], i;
      for (i = 0; i < 3; i++) {
        var ry = 156 + i * 74;
        TX(g, 75, ry + 14, rows[i].name, { "font-size": 14.5, fill: C.sub });
        bars.push(S("rect", { x: 75, y: ry + 24, width: 0, height: 12, rx: 3, fill: rows[i].c, opacity: 0.8 }, g));
        sq.push(S("rect", { x: 400 - rows[i].w / 2, y: ry + 4, width: rows[i].w, height: rows[i].w, rx: 2, fill: "none", stroke: rows[i].c, opacity: 0 }, g));
        TX(g, 75, ry + 56, "~" + rows[i].px + " px — " + rows[i].note, { "font-size": 13, fill: C.dim });
      }
      TX(g, 75, 372, "Squares at right: true relative size of a person.", { "font-size": 13, fill: C.dim });

      S("rect", { x: 485, y: 108, width: 420, height: 272, rx: 10, fill: "none", stroke: C.line }, g);
      TX(g, 505, 136, "Three datasets, three difficulties", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var ds = [
        { n: "Ballet", a: "16 classes · 24,800 frames", b: "choreographed; male db ↔ female test", c: C.teal },
        { n: "Tennis", a: "6 classes · 4,610 vs 1,805 frames", b: "~50 px figures; female db → male test", c: C.blue },
        { n: "Football", a: "8 classes · 4,500 frames", b: "~30 px NTSC broadcast, zoom + pan", c: C.orange }
      ];
      var cards = [];
      for (i = 0; i < 3; i++) {
        var cy = 152 + i * 74;
        var cg = S("g", {}, g);
        S("rect", { x: 505, y: cy, width: 380, height: 62, rx: 8, fill: "#121a22", stroke: ds[i].c }, cg);
        TX(cg, 520, cy + 22, ds[i].n, { "font-size": 15, "font-weight": 700, fill: ds[i].c });
        TX(cg, (ds[i].n === "Football") ? 604 : 590, cy + 22, ds[i].a, { "font-size": 13.5, fill: C.ink });
        TX(cg, 520, cy + 44, ds[i].b, { "font-size": 12.5, fill: C.dim });
        cards.push(cg);
      }
      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "px-tall football player" },
        { x: 480, c: C.blue, label: "ballet frames classified" },
        { x: 800, c: C.red, label: "training iterations — pure retrieval" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.8, 0, 1)), i2;
          for (i2 = 0; i2 < 3; i2++) {
            bars[i2].setAttribute("width", rows[i2].w * e);
            sq[i2].setAttribute("opacity", ease(clamp(t * 2 - 0.4 - i2 * 0.2, 0, 1)) * 0.9);
            cards[i2].setAttribute("opacity", ease(clamp(t * 2.2 - 0.5 - i2 * 0.25, 0, 1)));
          }
          ctr.set(["30", "24,800", "0"]);
        }
      };
    }
  );

  /* ============ Scene 2: the pipeline (Figure 2) ============ */
  step(
    "One pipeline: stabilize the figure, describe its motion, then match against a database of preclassified actions. No learning anywhere.",
    "The database is the classifier; the query returns label, joints and appearance.",
    function (g) {
      function box(x, y, w, h, title, sub, col) {
        var bg = S("g", {}, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#121a22", stroke: col }, bg);
        TX(bg, x + 12, y + 24, title, { "font-size": 13.5, "font-weight": 700, fill: col });
        TX(bg, x + 12, y + 44, sub, { "font-size": 12, fill: C.sub });
        return bg;
      }
      function arrow(x1, y1, x2, y2) {
        return S("path", { d: "M" + x1 + "," + y1 + " L" + x2 + "," + y2 + " m-8,-5 l8,5 l-8,5", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
      }
      TX(g, 40, 130, "input video", { "font-size": 14, fill: C.sub });
      var a0 = arrow(98, 125, 128, 125);
      var b1 = box(130, 100, 150, 52, "track + stabilize", "figure-centric crops", C.blue);
      var a1 = arrow(284, 125, 314, 125);
      var b2 = box(316, 100, 168, 52, "motion descriptor", "flow → rectify → blur", C.teal);
      var a2 = arrow(488, 125, 512, 125);
      var db = box(514, 100, 152, 52, "k-NN retrieve", "preclassified actions", C.orange);
      var a3 = arrow(670, 125, 694, 125);
      var outs = [
        box(696, 96, 222, 26, "action label", "", C.teal),
        box(696, 126, 222, 26, "joint locations", "", C.blue),
        box(696, 156, 222, 26, "matched appearance", "", C.orange)
      ];
      var dbArrow = S("path", { d: "M590,196 l0,-30 m-6,8 l6,-9 l6,9", stroke: C.dim, "stroke-width": 2, fill: "none" }, g);
      TX(g, 596, 200, "database of labeled clips", { "font-size": 12.5, fill: C.dim });

      S("rect", { x: 55, y: 236, width: 850, height: 148, rx: 10, fill: "none", stroke: C.line }, g);
      TX(g, 75, 264, "What makes it work (Section 2)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(g, 75, 292, "1. Motion only — appearance pixels never enter the descriptor.", { "font-size": 14, fill: C.sub });
      TX(g, 75, 318, "2. Flow treated as a spatial pattern (rectified, blurred), not as pixel displacements.", { "font-size": 14, fill: C.sub });
      TX(g, 75, 344, "3. Speed-tolerant similarity: near-diagonal kernel absorbs different execution rates.", { "font-size": 14, fill: C.sub });
      TX(g, 75, 370, "4. Retrieval instead of classification — the database grows, the method never retrains.", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 160, c: C.blue, label: "nearest neighbors (ballet, tennis)" },
        { x: 480, c: C.orange, label: "nearest neighbor (football)" },
        { x: 800, c: C.teal, label: "outputs per query: label, joints, look" }
      ]);
      var seq = [a0, b1, a1, b2, a2, db, a3, outs[0], outs[1], outs[2], dbArrow];
      return {
        update: function (t) {
          var i;
          for (i = 0; i < seq.length; i++) {
            seq[i].setAttribute("opacity", ease(clamp(t * (seq.length + 2) - i * 0.9, 0, 1)));
          }
          ctr.set(["5", "1", "3"]);
        }
      };
    }
  );

  /* ============ Scene 3: the motion descriptor ============ */
  step(
    "Build the descriptor: optical flow, split into signs, rectify into four non-negative channels, then blur. The pattern survives noise.",
    "Fx = Fx+ − Fx− and same for y — four sparse channels per frame.",
    function (g) {
      /* left: stick figure with flow arrows */
      var fig = S("g", {}, g);
      S("circle", { cx: 150, cy: 150, r: 16, fill: "none", stroke: C.ink, "stroke-width": 2 }, fig);
      S("path", { d: "M150,166 L150,220 M150,180 L118,204 M150,180 L184,196 M150,220 L124,262 M150,220 L180,258", stroke: C.ink, "stroke-width": 3, fill: "none" }, fig);
      var arrows = [];
      var pts = [[118, 204, 96, 214], [184, 196, 210, 186], [124, 262, 104, 276], [180, 258, 202, 268], [150, 150, 150, 122], [164, 158, 190, 148]];
      for (var i = 0; i < pts.length; i++) {
        arrows.push(S("path", { d: "M" + pts[i][0] + "," + pts[i][1] + " L" + pts[i][2] + "," + pts[i][3] + " m-7,-3 l7,3 l-6,4", stroke: C.orange, "stroke-width": 2, fill: "none" }, g));
      }
      TX(g, 70, 300, "Lucas-Kanade flow", { "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(g, 70, 320, "noisy at 30 px: interlace, blur,", { "font-size": 12.5, fill: C.dim });
      TX(g, 70, 338, "low-contrast limbs", { "font-size": 12.5, fill: C.dim });

      /* middle: four rectified channels */
      TX(g, 330, 130, "rectify: 4 channels", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var names = ["Fx+", "Fx−", "Fy+", "Fy−"];
      var tiles = [], blobs = [];
      var rnd = mulberry32(7);
      for (i = 0; i < 4; i++) {
        var tx = 330 + (i % 2) * 105, ty = 145 + Math.floor(i / 2) * 105;
        tiles.push(S("rect", { x: tx, y: ty, width: 95, height: 95, rx: 6, fill: "#121a22", stroke: C.line }, g));
        TX(g, tx + 6, ty + 16, names[i], { "font-size": 13, fill: C.teal });
        for (var b = 0; b < 5; b++) {
          blobs.push(S("circle", { cx: tx + 20 + rnd() * 60, cy: ty + 30 + rnd() * 50, r: 3 + rnd() * 6, fill: C.teal, opacity: 0 }, g));
        }
      }
      TX(g, 330, 372, "sparse + non-negative:", { "font-size": 12.5, fill: C.dim });
      TX(g, 330, 390, "correlation = pattern match", { "font-size": 12.5, fill: C.dim });

      /* right: blurred channels */
      TX(g, 600, 130, "Gaussian blur →", { "font-size": 14, "font-weight": 700, fill: C.blue });
      TX(g, 600, 150, "motion descriptor", { "font-size": 14, "font-weight": 700, fill: C.blue });
      var blurB = [];
      var rnd2 = mulberry32(21);
      for (i = 0; i < 4; i++) {
        var bx = 600 + (i % 2) * 130, by = 165 + Math.floor(i / 2) * 105;
        S("rect", { x: bx, y: by, width: 120, height: 95, rx: 6, fill: "#121a22", stroke: C.line }, g);
        for (b = 0; b < 3; b++) {
          blurB.push(S("circle", { cx: bx + 30 + rnd2() * 60, cy: by + 30 + rnd2() * 45, r: 14 + rnd2() * 12, fill: C.blue, opacity: 0 }, g));
        }
      }
      TX(g, 600, 388, "blurring absorbs crop wobble", { "font-size": 12.5, fill: C.dim });
      TX(g, 600, 406, "and sensor noise", { "font-size": 12.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 160, c: C.orange, label: "flow components (x, y)" },
        { x: 480, c: C.teal, label: "sparse non-negative channels" },
        { x: 800, c: C.red, label: "appearance pixels in descriptor" }
      ]);
      return {
        update: function (t) {
          var i;
          for (i = 0; i < arrows.length; i++) {
            arrows[i].setAttribute("opacity", ease(clamp(t * 3 - i * 0.12, 0, 1)));
          }
          for (i = 0; i < tiles.length; i++) {
            tiles[i].setAttribute("opacity", ease(clamp(t * 2.4 - 0.5, 0, 1)));
          }
          for (i = 0; i < blobs.length; i++) {
            blobs[i].setAttribute("opacity", ease(clamp(t * 2.4 - 0.8, 0, 1)) * 0.75);
          }
          for (i = 0; i < blurB.length; i++) {
            blurB[i].setAttribute("opacity", ease(clamp(t * 2 - 1.2, 0, 1)) * 0.35);
          }
          ctr.set(["2", "4", "0"]);
        }
      };
    }
  );

  /* ============ Scene 4: similarity + speed-tolerant kernel ============ */
  step(
    "Compare descriptors by correlating the channels (Eq. 1), computed as a frame-to-frame matrix Sff. Same action at another speed tilts the bands — the blurry-I kernel (Eq. 2) still collects them.",
    "Identity kernel: exact alignment. Blurry-I: sum over near-diagonal rates r.",
    function (g) {
      /* left: Sff matrix with slanted bright band */
      var N = 20, cell = 9, x0 = 80, y0 = 130;
      TX(g, x0, y0 - 12, "Sff: frame-to-frame similarity", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var cells = [], i, j;
      for (i = 0; i < N; i++) {
        for (j = 0; j < N; j++) {
          var d = Math.abs(i - 1.2 * j);           /* slanted band: rate 1.2 */
          var v = d < 1.6 ? 0.95 - d * 0.35 : (d < 4 ? 0.25 : 0.04);
          cells.push(S("rect", { x: x0 + j * cell, y: y0 + i * cell, width: cell - 1, height: cell - 1, fill: C.teal, opacity: 0 }, g));
          cells[cells.length - 1].dataset.v = v;
        }
      }
      TX(g, x0, y0 + N * cell + 22, "frames of clip A (rows) vs B (cols)", { "font-size": 12.5, fill: C.dim });
      TX(g, x0, y0 + N * cell + 42, "band is slanted: B runs ~20% faster", { "font-size": 12.5, fill: C.orange });

      /* middle-right: two kernels */
      TX(g, 420, y0 - 12, "identity kernel I_T", { "font-size": 14, "font-weight": 700, fill: C.blue });
      var K1 = 16, c1 = 9;
      for (i = 0; i < K1; i++) {
        for (j = 0; j < K1; j++) {
          S("rect", { x: 420 + j * c1, y: y0 + i * c1, width: c1 - 1, height: c1 - 1, fill: (i === j) ? C.blue : C.line, opacity: (i === j) ? 0.9 : 0.5 }, g);
        }
      }
      TX(g, 420, y0 + K1 * c1 + 22, "S = Sff ⋆ I_T : plain sum", { "font-size": 12.5, fill: C.dim });
      TX(g, 420, y0 + K1 * c1 + 42, "over the T-frame window", { "font-size": 12.5, fill: C.dim });

      TX(g, 640, y0 - 12, "blurry-I kernel (Eq. 2)", { "font-size": 14, "font-weight": 700, fill: C.orange });
      var K2 = 16, c2 = 9, klines = [];
      for (i = 0; i < K2; i++) {
        for (j = 0; j < K2; j++) {
          var on = false, w = 0;
          var rs = [1, 1.2, 0.8, 1.4, 0.6];
          for (var r = 0; r < rs.length; r++) {
            if (Math.abs(j - i / rs[r]) < 0.5) { on = true; w = 1 - r * 0.18; }
          }
          var rect = S("rect", { x: 640 + j * c2, y: y0 + i * c2, width: c2 - 1, height: c2 - 1, fill: on ? C.orange : C.line, opacity: 0 }, g);
          if (on) { rect.dataset.w = w; klines.push(rect); }
        }
      }
      TX(g, 640, y0 + K2 * c2 + 22, "K(i,j) = Σ w(r) χ(i, rj),", { "font-size": 12.5, fill: C.dim });
      TX(g, 640, y0 + K2 * c2 + 42, "w(r) peaked at r = 1", { "font-size": 12.5, fill: C.dim });

      S("rect", { x: 55, y: 372, width: 850, height: 44, rx: 8, fill: "#12241f", stroke: C.teal }, g);
      TX(g, 75, 399, "Convolving Sff with the blurry-I kernel sums the slanted band into the match: speed changes stop mattering.", { "font-size": 14, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "ballet temporal extent (frames)" },
        { x: 480, c: C.blue, label: "tennis temporal extent" },
        { x: 800, c: C.orange, label: "football temporal extent" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.6, 0, 1)), i;
          for (i = 0; i < cells.length; i++) {
            cells[i].setAttribute("opacity", parseFloat(cells[i].dataset.v) * e);
          }
          for (i = 0; i < klines.length; i++) {
            klines[i].setAttribute("opacity", parseFloat(klines[i].dataset.w) * ease(clamp(t * 2 - 0.8, 0, 1)));
          }
          ctr.set(["51", "7", "13"]);
        }
      };
    }
  );

  /* ============ Scene 5: one query, four uses ============ */
  step(
    "The same nearest-neighbor query powers four things: the label, skeleton transfer, action synthesis, and cleaning the figure itself.",
    "Synthesis picks a database path by dynamic programming in O(n·m²).",
    function (g) {
      var panels = [];
      function panel(x, y, w, h, title, col) {
        var pg = S("g", {}, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#121a22", stroke: col }, pg);
        TX(pg, x + 12, y + 22, title, { "font-size": 14.5, "font-weight": 700, fill: col });
        panels.push(pg);
        return pg;
      }
      var p1 = panel(55, 108, 415, 130, "1 · classification", C.teal);
      TX(p1, 70, 152, "query descriptor → k-NN → vote the label", { "font-size": 13, fill: C.sub });
      TX(p1, 70, 174, "ballet 0.62–1.00 · tennis 0.42–0.88", { "font-size": 12.5, fill: C.dim });
      TX(p1, 70, 194, "football 0.58–0.79 on broadcast video", { "font-size": 12.5, fill: C.dim });
      var p2 = panel(490, 108, 415, 130, "2 · skeleton transfer", C.blue);
      S("path", { d: "M560,208 L560,168 M560,180 L540,196 M560,180 L582,192 M560,168 L560,160", stroke: C.red, "stroke-width": 3, fill: "none" }, p2);
      TX(p2, 620, 152, "draw matched clip's joints over the input", { "font-size": 13, fill: C.sub });
      TX(p2, 620, 174, "2D hand-marked, or 3D rendered mocap", { "font-size": 12.5, fill: C.dim });
      TX(p2, 620, 194, "viewed from many directions", { "font-size": 12.5, fill: C.dim });
      var p3 = panel(55, 252, 415, 130, "3 · action synthesis", C.orange);
      TX(p3, 70, 296, "“Do as I Do”: follow a database actor's motion;", { "font-size": 13, fill: C.sub });
      TX(p3, 70, 316, "“Do as I Say”: commands fix the label path.", { "font-size": 13, fill: C.sub });
      TX(p3, 70, 340, "optimal path π by dynamic programming,", { "font-size": 12.5, fill: C.dim });
      TX(p3, 70, 358, "cost = action mismatch + switching penalty", { "font-size": 12.5, fill: C.dim });
      var p4 = panel(490, 252, 415, 130, "4 · figure correction", C.red);
      TX(p4, 505, 296, "replace noisy frames by the median of their", { "font-size": 13, fill: C.sub });
      TX(p4, 505, 316, "nearest matches: interlace & compression go,", { "font-size": 13, fill: C.sub });
      TX(p4, 505, 336, "the motion stays — the figure gets clean.", { "font-size": 13, fill: C.sub });
      TX(p4, 505, 360, "the database as a prior on clean figures", { "font-size": 12.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 160, c: C.blue, label: "skeleton sources: 2D + 3D mocap" },
        { x: 480, c: C.orange, label: "synthesis modes: Do as I Do / Say" },
        { x: 800, c: C.teal, label: "primitive behind all four: k-NN" }
      ]);
      return {
        update: function (t) {
          var i;
          for (i = 0; i < panels.length; i++) {
            panels[i].setAttribute("opacity", ease(clamp(t * 2.4 - i * 0.45, 0, 1)));
          }
          ctr.set(["2", "2", "1"]);
        }
      };
    }
  );

  /* ============ Scene 6: headline results ============ */
  step(
    "Headline: recognition works at a distance and across people — ballet diagonal up to 1.00, tennis 0.88 on combined actions, football 0.79 on 30-pixel broadcast frames.",
    "ICCV 2017 Helmholtz Prize · ~1,410 citations · the motion-descriptor recipe",
    function (g) {
      TX(g, 60, 128, "Confusion-matrix diagonal, per dataset (best classes)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var rows = [
        { n: "ballet · arms 1st pos. → 2nd pos.", v: 1.00, c: C.teal },
        { n: "ballet · worst: arms 2nd → high fifth", v: 0.62, c: C.dim },
        { n: "tennis · move right and swing", v: 0.88, c: C.blue },
        { n: "tennis · worst: stand", v: 0.42, c: C.dim },
        { n: "football · walk in/out", v: 0.79, c: C.orange },
        { n: "football · worst: run left / run right", v: 0.58, c: C.dim }
      ];
      var x0 = 380, maxw = 430, bars = [], i;
      for (i = 0; i < rows.length; i++) {
        var ry = 150 + i * 38;
        TX(g, 60, ry + 16, rows[i].n, { "font-size": 13.5, fill: C.sub });
        bars.push(S("rect", { x: x0, y: ry, width: 0, height: 22, rx: 4, fill: rows[i].c, opacity: 0.9 }, g));
        var vt = TX(g, x0 + 6, ry + 16, rows[i].v.toFixed(2), { "font-size": 13.5, "font-weight": 700, fill: C.ink });
        vt.dataset.w = rows[i].v * maxw;
      }
      TX(g, 60, 382, "No appearance information at all — yet matches cross gender, clothing and scale (Fig. 7),", { "font-size": 13, fill: C.dim });
      TX(g, 60, 400, "and football confuses only near-identical classes, never left vs right.", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "best ballet class rate" },
        { x: 480, c: C.blue, label: "tennis: move right & swing" },
        { x: 800, c: C.orange, label: "football: walk in/out" }
      ]);
      return {
        update: function (t) {
          var i;
          for (i = 0; i < bars.length; i++) {
            bars[i].setAttribute("width", rows[i].v * maxw * ease(clamp(t * 1.8 - i * 0.12, 0, 1)));
          }
          ctr.set(["1.00", "0.88", "0.79"]);
        }
      };
    }
  );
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
    TX(svg, 40, 54, "Recognizing action at a distance", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Recognizing Action at a Distance — Efros, Berg, Mori & Malik, ICCV 2003 · ICCV 2017 Helmholtz Prize", { "font-size": 16, fill: "#9aa8b6" });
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