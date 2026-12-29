/* Context-dependent sentiment in user-generated videos (ACL 2017) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/context-dep-sentiment-acl2017.js"></script>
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

  /* ---------- palette (matches the site's dark cards) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- scene 1: one video is a sequence of utterances ---------- */
  step("One review video, four utterances. The first sounds negative alone — its neighbors say otherwise.",
    "Poria, Cambria, Hazarika, Majumder, Zadeh & Morency · ACL 2017",
    function (g) {
      TX(g, 40, 168, "A video is a sequence of utterances", { "font-size": 21, "font-weight": 700, fill: C.ink });

      var chips = [
        { x: 50,  y: 200, l1: "\u201CWhat would have been a better", l2: "name for the movie?\u201D" },
        { x: 520, y: 200, l1: "\u201CAnd I really enjoyed it\u201D" },
        { x: 50,  y: 300, l1: "\u201CIreland was astoundingly", l2: "beautiful\u201D" },
        { x: 520, y: 300, l1: "\u201C…amazing special effects\u201D" }
      ];
      var els = [];
      chips.forEach(function (c) {
        var r = S("rect", { x: c.x, y: c.y, width: 390, height: 74, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
        var t1 = TX(g, c.x + 18, c.y + 30, c.l1, { "font-size": 16, fill: C.ink, opacity: 0 });
        var grp = [r, t1];
        if (c.l2) grp.push(TX(g, c.x + 18, c.y + 54, c.l2, { "font-size": 16, fill: C.ink, opacity: 0 }));
        els.push(grp);
      });

      /* arrows u1 -> others (context flows to the first utterance) */
      var arrows = [];
      [[440, 237, 512, 237], [245, 274, 245, 292], [512, 262, 448, 320]].forEach(function (a) {
        var ln = S("line", { x1: a[0], y1: a[1], x2: a[2], y2: a[3], stroke: C.purple, "stroke-width": 2, opacity: 0 }, g);
        arrows.push(ln);
      });
      var ctxTx = TX(g, 470, 258, "context", { "font-size": 13, fill: C.purple, opacity: 0, "text-anchor": "middle" });

      var vBad = TX(g, 50, 428, "Alone:  u1 \u2192 NEGATIVE \u2717", { "font-size": 20, "font-weight": 700, fill: C.red, opacity: 0 });
      var vGood = TX(g, 330, 428, "\u2192  With context:  POSITIVE \u2713", { "font-size": 20, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 50, 462, "Baselines and RNTN miss it — the sentence is a lead-in to praise.", { "font-size": 14, fill: C.dim, opacity: 0 });
      var note = g.childNodes[g.childNodes.length - 1];

      return {
        update: function (t) {
          var i, j, a;
          for (i = 0; i < els.length; i++) {
            a = ease(clamp((t - i * 0.09) * 5, 0, 1));
            for (j = 0; j < els[i].length; j++) els[i][j].setAttribute("opacity", a);
          }
          for (i = 0; i < arrows.length; i++) arrows[i].setAttribute("opacity", ease(clamp((t - 0.45 - i * 0.05) * 5, 0, 1)));
          ctxTx.setAttribute("opacity", clamp((t - 0.55) * 5, 0, 1));
          vBad.setAttribute("opacity", clamp((t - 0.62) * 5, 0, 1));
          vGood.setAttribute("opacity", clamp((t - 0.78) * 5, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.86) * 6, 0, 1));
        }
      };
    });

  /* ---------- scene 2: three encoders per utterance ---------- */
  step("Each utterance gets three encoders: text-CNN, openSMILE audio, 3D-CNN faces.",
    "text-CNN 500-d · openSMILE 6373-d @ 30 Hz · 3D-CNN faces 300-d",
    function (g) {
      TX(g, 40, 168, "Three dedicated unimodal encoders", { "font-size": 21, "font-weight": 700, fill: C.ink });

      var cols = [
        { x: 70,  name: "TEXT", c: C.blue,
          src: ["word2vec 300-d", "Google News 100B"],
          enc: "CNN, kernels 3 & 4", sub: "max-pool 2×2 → dense 500" },
        { x: 385, name: "AUDIO", c: C.orange,
          src: ["openSMILE IS13-ComParE", "100-ms windows, 30 Hz"],
          enc: "6373 standardized", sub: "features → utterance vector" },
        { x: 700, name: "FACE", c: C.purple,
          src: ["227×227 face crops", "3×5×5×5 filters ×32"],
          enc: "3D-CNN + 3×3×3 pool", sub: "dense 300 per utterance" }
      ];

      cols.forEach(function (col, ci) {
        var base = 0.05 + ci * 0.12;
        var nb = TX(g, col.x, 208, col.name, { "font-size": 17, "font-weight": 800, fill: col.c, opacity: 0 });
        var s1 = TX(g, col.x, 236, col.src[0], { "font-size": 14, fill: C.sub, opacity: 0 });
        var s2 = TX(g, col.x, 258, col.src[1], { "font-size": 13, fill: C.dim, opacity: 0 });
        var box = S("rect", { x: col.x - 10, y: 276, width: 250, height: 64, rx: 10, fill: "#141b23", stroke: col.c, "stroke-width": 1.5, opacity: 0 }, g);
        var e1 = TX(g, col.x + 115, 302, col.enc, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        var e2 = TX(g, col.x + 115, 324, col.sub, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        /* feature vector strip */
        var vec = [];
        for (var i = 0; i < 10; i++) {
          vec.push(S("rect", { x: col.x + i * 24, y: 366, width: 18, height: 26, rx: 3, fill: col.c, opacity: 0 }, g));
        }
        var vt = TX(g, col.x, 416, "per-utterance feature vector", { "font-size": 13, fill: C.dim, opacity: 0 });
        var seq = [
          { els: [nb], at: base }, { els: [s1, s2], at: base + 0.06 },
          { els: [box, e1, e2], at: base + 0.12 }
        ];
        vec.forEach(function (v, i) { seq.push({ els: [v], at: base + 0.2 + i * 0.015 }); });
        seq.push({ els: [vt], at: base + 0.38 });
        col.seq = seq;
      });

      var note = TX(g, 70, 462, "All three run per utterance — the LSTM later reads the whole sequence.", { "font-size": 14, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          cols.forEach(function (col) {
            col.seq.forEach(function (s) {
              var a = ease(clamp((t - s.at) * 6, 0, 1));
              s.els.forEach(function (e) { e.setAttribute("opacity", a); });
            });
          });
          note.setAttribute("opacity", clamp((t - 0.88) * 6, 0, 1));
        }
      };
    });

  /* ---------- scene 3: Level-1 LSTMs, one per modality ---------- */
  step("Level-1: each modality gets its own LSTM, so every feature vector sees its neighbors.",
    "Level-1 context: per-modality LSTMs emit z^T, z^V, z^A per utterance",
    function (g) {
      TX(g, 40, 168, "Level-1: one LSTM per modality", { "font-size": 21, "font-weight": 700, fill: C.ink });

      var rows = [
        { y: 215, name: "text  x\u1d40\u207f", c: C.blue,   z: "z\u1d40" },
        { y: 305, name: "vision x\u1d5b",     c: C.purple, z: "z\u1d5b" },
        { y: 395, name: "audio x\u1d43",      c: C.orange, z: "z\u1d43" }
      ];
      rows.forEach(function (row, ri) {
        var base = 0.05 + ri * 0.1;
        var nm = TX(g, 60, row.y + 26, row.name, { "font-size": 15, "font-weight": 700, fill: row.c, opacity: 0 });
        var cells = [];
        for (var i = 0; i < 5; i++) {
          var cell = S("rect", { x: 190 + i * 88, y: row.y, width: 70, height: 40, rx: 8, fill: "#141b23", stroke: row.c, "stroke-width": 1.5, opacity: 0 }, g);
          var lb = TX(g, 225 + i * 88, row.y + 26, "u" + (i + 1), { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
          cells.push([cell, lb]);
        }
        var hArrows = [];
        for (var j = 0; j < 4; j++) {
          hArrows.push(S("line", { x1: 262 + j * 88, y1: row.y + 20, x2: 276 + j * 88, y2: row.y + 20, stroke: row.c, "stroke-width": 2, opacity: 0 }, g));
          hArrows.push(S("path", { d: "M " + (276 + j * 88) + " " + (row.y + 20) + " l -6 -4 v 8 z", fill: row.c, opacity: 0 }, g));
        }
        var toZ = S("line", { x1: 630, y1: row.y + 20, x2: 690, y2: row.y + 20, stroke: row.c, "stroke-width": 2, opacity: 0 }, g);
        var zb = S("rect", { x: 695, y: row.y - 2, width: 120, height: 44, rx: 9, fill: "#101820", stroke: row.c, "stroke-width": 1.5, opacity: 0 }, g);
        var zt = TX(g, 755, row.y + 26, row.z, { "font-size": 17, "font-weight": 700, fill: row.c, "text-anchor": "middle", opacity: 0 });

        var seq = [{ els: [nm], at: base }];
        cells.forEach(function (pair, i) { seq.push({ els: pair, at: base + 0.04 + i * 0.03 }); });
        seq.push({ els: hArrows, at: base + 0.2 });
        seq.push({ els: [toZ, zb, zt], at: base + 0.28 });
        row.seq = seq;
      });

      var lbl = TX(g, 60, 470, "h\u209c sees u\u2081…u\u209c\u208b\u2081 — a dense layer + ReLU turns the state into the z vector.", { "font-size": 14, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          rows.forEach(function (row) {
            row.seq.forEach(function (s) {
              var a = ease(clamp((t - s.at) * 6, 0, 1));
              s.els.forEach(function (e) { e.setAttribute("opacity", a); });
            });
          });
          lbl.setAttribute("opacity", clamp((t - 0.9) * 6, 0, 1));
        }
      };
    });

  /* ---------- scene 4: Level-2 fusion LSTM ---------- */
  step("Level-2: the three z vectors are concatenated per utterance and fed to a fusion LSTM, then dense + softmax.",
    "Hierarchical fusion beats non-hierarchical (Table 3): bc-LSTM 80.3 vs 78.1 on MOSI",
    function (g) {
      TX(g, 40, 168, "Level-2: a fusion LSTM reads all three streams", { "font-size": 21, "font-weight": 700, fill: C.ink });

      /* left: z stacks per utterance */
      var ux = [120, 250, 380];
      TX(g, 250, 208, "per-utterance concatenation", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var stacks = [];
      ux.forEach(function (x, i) {
        var parts = [];
        var defs = [
          { c: C.blue, l: "z\u1d40" }, { c: C.purple, l: "z\u1d5b" }, { c: C.orange, l: "z\u1d43" }
        ];
        defs.forEach(function (d, k) {
          var r = S("rect", { x: x - 45, y: 222 + k * 26, width: 90, height: 22, rx: 5, fill: "#141b23", stroke: d.c, "stroke-width": 1.5, opacity: 0 }, g);
          var t = TX(g, x, 238 + k * 26, d.l, { "font-size": 13, "font-weight": 700, fill: d.c, "text-anchor": "middle", opacity: 0 });
          parts.push({ els: [r, t], at: 0.05 + i * 0.06 + k * 0.02 });
        });
        var cap = TX(g, x, 320, "u" + (i + 1), { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        stacks.push({ parts: parts, cap: cap });
      });

      /* arrows into fusion chain */
      var inArr = [];
      ux.forEach(function (x, i) {
        var ln = S("path", { d: "M " + x + " 332 C " + x + " 356, 250 350, 250 372", stroke: C.purple, "stroke-width": 1.8, fill: "none", opacity: 0 }, g);
        inArr.push({ els: [ln], at: 0.28 + i * 0.04 });
      });

      /* fusion LSTM chain */
      var cells = [];
      for (var i = 0; i < 3; i++) {
        var cell = S("rect", { x: 130 + i * 88, y: 375, width: 70, height: 42, rx: 9, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
        var lb = TX(g, 165 + i * 88, 401, "bc", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
        cells.push({ els: [cell, lb], at: 0.32 + i * 0.05 });
      }
      var ha = [];
      for (var j = 0; j < 2; j++) ha.push({ els: [S("line", { x1: 204 + j * 88, y1: 396, x2: 214 + j * 88, y2: 396, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g)], at: 0.46 + j * 0.03 });
      var clbl = TX(g, 130, 452, "bidirectional context LSTM (level 2)", { "font-size": 13, fill: C.dim, opacity: 0 });

      /* dense + softmax */
      var dArr = { els: [S("path", { d: "M 380 396 H 480", stroke: C.teal, "stroke-width": 2, fill: "none", opacity: 0 }, g)], at: 0.55 };
      var db = { els: [
        S("rect", { x: 485, y: 375, width: 130, height: 42, rx: 9, fill: "#101820", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g),
        TX(g, 550, 401, "dense + ReLU", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 })
      ], at: 0.6 };
      var sArr = { els: [S("path", { d: "M 615 396 H 665", stroke: C.teal, "stroke-width": 2, fill: "none", opacity: 0 }, g)], at: 0.68 };
      var sm = { els: [
        S("rect", { x: 670, y: 375, width: 130, height: 42, rx: 9, fill: "#101820", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g),
        TX(g, 735, 401, "softmax", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 })
      ], at: 0.72 };
      var out = { els: [
        S("rect", { x: 830, y: 375, width: 92, height: 42, rx: 9, fill: "#0f1f1a", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g),
        TX(g, 876, 401, "sentiment", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 })
      ], at: 0.8 };
      var oArr = { els: [S("path", { d: "M 800 396 H 826", stroke: C.teal, "stroke-width": 2, fill: "none", opacity: 0 }, g)], at: 0.76 };

      var all = [];
      stacks.forEach(function (s) { s.parts.forEach(function (p) { all.push(p); }); all.push({ els: [s.cap], at: 0.1 }); });
      inArr.forEach(function (a) { all.push(a); });
      cells.forEach(function (c) { all.push(c); });
      ha.forEach(function (a) { all.push(a); });
      all.push({ els: [clbl], at: 0.5 });
      [dArr, db, sArr, sm, oArr, out].forEach(function (a) { all.push(a); });

      return {
        update: function (t) {
          all.forEach(function (s) {
            var a = ease(clamp((t - s.at) * 6, 0, 1));
            s.els.forEach(function (e) { e.setAttribute("opacity", a); });
          });
        }
      };
    });

  /* ---------- scene 5: context flips the verdict ---------- */
  step("The same sentence, alone vs. with its neighbors: the score crosses the 0.5 line and the verdict flips.",
    "\u03C3(\u22120.8) = 0.31 negative \u2192 \u03C3(0.05) = 0.51 positive after blending neighbors",
    function (g) {
      TX(g, 40, 168, "\u201CWhat would have been a better name for the movie?\u201D", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 196, "Mood score before softmax: negative alone, neutral-positive with video context", { "font-size": 14, fill: C.dim });

      /* two gauge cards */
      var cards = [
        { x: 80,  title: "sentence alone",      score: "\u03C3(\u22120.8) = 0.31", verdict: "NEGATIVE", col: C.red,    fill: 0.31, at: 0.1 },
        { x: 520, title: "with neighbors",      score: "\u03C3(0.05) = 0.51",     verdict: "POSITIVE", col: C.teal,   fill: 0.51, at: 0.55 }
      ];
      var seq = [];
      cards.forEach(function (cd) {
        var bg = S("rect", { x: cd.x, y: 220, width: 360, height: 200, rx: 12, fill: "#141b23", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
        var ti = TX(g, cd.x + 24, 252, cd.title, { "font-size": 16, "font-weight": 700, fill: C.sub, opacity: 0 });
        var trk = S("rect", { x: cd.x + 24, y: 272, width: 312, height: 22, rx: 11, fill: "#0b0f14", stroke: C.line, opacity: 0 }, g);
        var bar = S("rect", { x: cd.x + 24, y: 272, width: 0, height: 22, rx: 11, fill: cd.col, opacity: 0 }, g);
        var sc = TX(g, cd.x + 24, 330, cd.score, { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 });
        var vd = TX(g, cd.x + 24, 376, cd.verdict, { "font-size": 24, "font-weight": 800, fill: cd.col, opacity: 0 });
        seq.push({ els: [bg, ti, trk], at: cd.at });
        seq.push({ els: [bar], at: cd.at + 0.1, bar: bar, fill: cd.fill, x0: cd.x + 24, wmax: 312 });
        seq.push({ els: [sc], at: cd.at + 0.22 });
        seq.push({ els: [vd], at: cd.at + 0.3 });
      });

      /* 0.5 marker on right card */
      var mid = S("line", { x1: 520 + 24 + 156, y1: 266, x2: 520 + 24 + 156, y2: 300, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 3", opacity: 0 }, g);
      var midTx = TX(g, 520 + 24 + 156, 316, "0.5", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });

      var eq = TX(g, 80, 458, "blend: 0.5\u00B7(\u22120.8) + 0.5\u00B7((0.6 + 1.2)/2) = 0.05   \u2192   \u03C3(0.05) = 0.51", { "font-size": 15, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          seq.forEach(function (s) {
            var a = ease(clamp((t - s.at) * 5, 0, 1));
            s.els.forEach(function (e) { e.setAttribute("opacity", a); });
            if (s.bar) s.bar.setAttribute("width", s.wmax * s.fill * a);
          });
          var m = clamp((t - 0.62) * 5, 0, 1);
          mid.setAttribute("opacity", m); midTx.setAttribute("opacity", m);
          eq.setAttribute("opacity", clamp((t - 0.85) * 6, 0, 1));
        }
      };
    });

  /* ---------- scene 6: headline result ---------- */
  step("On all three benchmarks the context model beats the prior state of the art by 5–10% accuracy.",
    "Table 3 (bc-LSTM, hierarchical): MOSI 80.3 · MOUD 68.1 · IEMOCAP 76.1",
    function (g) {
      TX(g, 40, 168, "Accuracy vs. previous state of the art (%)", { "font-size": 21, "font-weight": 700, fill: C.ink });

      var groups = [
        { x: 130, ds: "MOSI",    prev: 73.55, ours: 80.3 },
        { x: 420, ds: "MOUD",    prev: 63.25, ours: 68.11 },
        { x: 710, ds: "IEMOCAP", prev: 73.1,  ours: 76.1 }
      ];
      var Y0 = 430, HMAX = 190, TOP = 230;
      function hgt(v) { return HMAX * (v - 55) / 30; }

      var axis = S("line", { x1: 60, y1: Y0, x2: 900, y2: Y0, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 60, Y0 + 26, "values scaled from 55% to 85%", { "font-size": 12, fill: C.dim, opacity: 0 });

      var seq = [{ els: [axis], at: 0.02 }];
      var bars = [];
      groups.forEach(function (gp, gi) {
        var base = 0.06 + gi * 0.1;
        var b1 = S("rect", { x: gp.x, y: Y0, width: 74, height: 0, fill: "#3a4653", opacity: 0 }, g);
        var v1 = TX(g, gp.x + 37, Y0 - hgt(gp.prev) - 10, String(gp.prev), { "font-size": 16, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        var b2 = S("rect", { x: gp.x + 94, y: Y0, width: 74, height: 0, fill: C.teal, opacity: 0 }, g);
        var v2 = TX(g, gp.x + 131, Y0 - hgt(gp.ours) - 10, String(gp.ours), { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
        var dl = TX(g, gp.x + 131, Y0 - hgt(gp.ours) - 36, "+" + (gp.ours - gp.prev).toFixed(1), { "font-size": 15, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
        var ds = TX(g, gp.x + 85, Y0 + 26, gp.ds, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        bars.push({ e: b1, v: v1, h: hgt(gp.prev), at: base });
        bars.push({ e: b2, v: v2, h: hgt(gp.ours), at: base + 0.06 });
        bars.push({ d: dl, at: base + 0.16 });
        bars.push({ els: [ds], at: base + 0.02 });
      });

      /* legend */
      var lg = [
        { c: "#3a4653", l: "previous SOTA" },
        { c: C.teal,   l: "context-dependent model (this paper)" }
      ];
      var lgEls = [];
      lg.forEach(function (d, i) {
        var sw = S("rect", { x: 620, y: 190 + i * 26, width: 18, height: 14, rx: 3, fill: d.c, opacity: 0 }, g);
        var t = TX(g, 646, 202 + i * 26, d.l, { "font-size": 13, fill: C.sub, opacity: 0 });
        lgEls.push({ els: [sw, t], at: 0.45 + i * 0.04 });
      });

      var note = TX(g, 60, 478, "5–10% over the state of the art on MOSI, MOUD and IEMOCAP (Table 3, Table 4).", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });

      return {
        update: function (t) {
          bars.forEach(function (b) {
            var a = ease(clamp((t - b.at) * 4, 0, 1));
            if (b.e) {
              b.e.setAttribute("opacity", a);
              var hh = b.h * a;
              b.e.setAttribute("height", hh);
              b.e.setAttribute("y", Y0 - hh);
            }
            if (b.v) { b.v.setAttribute("opacity", a); b.v.setAttribute("y", Y0 - b.h - 10); }
            if (b.d) b.d.setAttribute("opacity", clamp((t - b.at) * 5, 0, 1));
            if (b.els) b.els.forEach(function (e) { e.setAttribute("opacity", a); });
          });
          lgEls.forEach(function (s) {
            var a = clamp((t - s.at) * 5, 0, 1);
            s.els.forEach(function (e) { e.setAttribute("opacity", a); });
          });
          note.setAttribute("opacity", clamp((t - 0.86) * 6, 0, 1));
        }
      };
    });

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) { try { el._pwaDestroy(); } catch (e) {} }
    if (el) el.innerHTML = "";

    var root = document.createElement("div");
    if (el) el.appendChild(root);
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, root);
    svg.style.display = "block";
    svg.style.height = "auto";
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);

    TX(svg, 40, 54, "Context-Dependent Sentiment in User-Generated Videos", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Poria et al. · ACL 2017 · multimodal context over utterances (MOSI, MOUD, IEMOCAP)", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);

    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:8px;margin-top:10px;flex-wrap:wrap}" +
      ".pwa-ctl button{min-height:44px;padding:8px 16px;border-radius:9px;border:1px solid #2b3644;background:#182029;color:#eef3f8;font-size:15px;cursor:pointer}" +
      ".pwa-ctl button.pwa-nav{background:#3b82f6;border-color:#3b82f6;color:#fff}" +
      ".pwa-ctl button.pwa-play{background:#2dd4bf;border-color:#2dd4bf;color:#06281f;font-weight:700}" +
      ".pwa-cap{flex:1 1 240px;font-size:14px;color:#9aa8b6;line-height:1.35}" +
      ".pwa-ind{font-size:13px;color:#66737f;min-width:52px;text-align:right}";
    root.appendChild(style);

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.type = "button"; b.className = cls || ""; b.textContent = label;
      if (title) b.title = title;
      ctl.appendChild(b);
      return b;
    }
    var bPrev = btn("\u2039 Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next \u203A", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    ctl.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    ctl.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    try {
      var q = new URLSearchParams(window.location.search);
      var qs = q.get("step");
      if (qs) { idx = clamp((parseInt(qs, 10) || 1) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) {}
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) t = 1;

    function render() {
      scenes.forEach(function (s, i) {
        s.g.setAttribute("display", i === idx ? "inline" : "none");
        if (i === idx) s.api.update(clamp(t, 0, 1));
      });
      footerTx.textContent = scenes[idx].footer;
      capTx.textContent = scenes[idx].caption;
      indTx.textContent = (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; playing = false; last = null; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; last = null; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el._pwaDestroy = null;
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();