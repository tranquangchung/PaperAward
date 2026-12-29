/* You Only Look Once: one pass, 45 fps — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/yolo-cvpr2016.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  step("Before YOLO, detection was a pipeline: thousands of region proposals, each classified on its own.",
    "Two-stage detectors (R-CNN family): propose → warp → classify → rescore",
    function (g) {
      TX(g, 480, 124, "Thousands of proposals, each classified separately — then YOLO looks once", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      /* left: old pipeline */
      S("rect", { x: 120, y: 150, width: 160, height: 64, rx: 8, fill: "none", stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, 200, 178, "image", { "text-anchor": "middle", fill: C.ink, "font-size": 16 });
      TX(g, 200, 200, "any size", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      S("line", { x1: 200, y1: 214, x2: 200, y2: 244, stroke: C.line, "stroke-width": 2 }, g);
      S("path", { d: "M200 252 l-5 -10 h10 z", fill: C.sub }, g);
      TX(g, 200, 276, "thousands of region proposals", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      /* proposal squares appear one by one */
      var rnd = mulberry32(7), sq = [], i;
      for (i = 0; i < 26; i++) {
        sq.push(S("rect", {
          x: (60 + rnd() * 280).toFixed(0), y: (288 + rnd() * 52).toFixed(0),
          width: 14, height: 11, fill: "none", stroke: C.dim, "stroke-width": 1.2, opacity: 0
        }, g));
      }
      TX(g, 200, 368, "each proposal classified on its own", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      TX(g, 200, 396, "→ slow, and errors fire on background", { "text-anchor": "middle", "font-size": 15, fill: C.red });
      /* divider */
      S("line", { x1: 480, y1: 140, x2: 480, y2: 420, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 6" }, g);
      /* right: YOLO */
      S("rect", { x: 620, y: 150, width: 160, height: 64, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 700, 178, "image 448 × 448", { "text-anchor": "middle", fill: C.ink, "font-size": 16 });
      TX(g, 700, 200, "one network, 24 conv layers", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      var a1 = arrow(g, 700, 226, 40, C.teal, 4);
      TX(g, 790, 250, "one evaluation", { "font-size": 15, fill: C.teal });
      /* 7x7 grid appears */
      var grid = S("g", {}, g), cell = 14, gx = 700 - 49, gy = 268, ci;
      for (i = 0; i <= 7; i++) {
        S("line", { x1: gx + i * cell, y1: gy, x2: gx + i * cell, y2: gy + 7 * cell, stroke: C.teal, "stroke-width": 0.8, opacity: 0.8 }, grid);
        S("line", { x1: gx, y1: gy + i * cell, x2: gx + 7 * cell, y2: gy + i * cell, stroke: C.teal, "stroke-width": 0.8, opacity: 0.8 }, grid);
      }
      for (i = 0; i < 14; i++) {
        ci = S("rect", { x: gx + ((i * 5) % 7) * cell, y: gy + Math.floor((i * 5) / 7) * cell, width: cell, height: cell, fill: C.teal, opacity: 0 }, grid);
        sq.push(ci);
      }
      TX(g, 700, 400, "7 × 7 × 30 tensor: boxes + classes, all at once", { "text-anchor": "middle", "font-size": 15, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "proposals before" },
        { x: 480, c: C.teal, label: "network pass for YOLO" },
        { x: 780, c: C.orange, label: "numbers per cell (2×5 + 20)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          a1.grow(clamp(e * 2, 0, 1));
          for (var k = 0; k < sq.length; k++) {
            sq[k].setAttribute("opacity", ease(clamp((t - 0.25 - k * 0.022) / 0.1, 0, 1)) * (k < 26 ? 0.9 : 0.55));
          }
          ctr.set(["1000s", e > 0.5 ? "1" : "…", "30"]);
        }
      };
    });

  step("The grid: the cell that contains an object's center owns that object — 98 candidates per image.",
    "S = 7 cells per side, B = 2 boxes per cell, C = 20 VOC classes",
    function (g) {
      TX(g, 480, 124, "Cell (3,4) owns the cat: whoever holds the object's center is responsible for it", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      /* left: image with grid */
      var x0 = 60, y0 = 140, S7 = 224, cs = S7 / 7, i;
      S("rect", { x: x0, y: y0, width: S7, height: S7, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      var gl = S("g", {}, g);
      for (i = 1; i < 7; i++) {
        S("line", { x1: x0 + i * cs, y1: y0, x2: x0 + i * cs, y2: y0 + S7, stroke: C.line, "stroke-width": 1, opacity: 0 }, gl);
        S("line", { x1: x0, y1: y0 + i * cs, x2: x0 + S7, y2: y0 + i * cs, stroke: C.line, "stroke-width": 1, opacity: 0 }, gl);
      }
      var hl = S("rect", { x: x0 + 3 * cs, y: y0 + 4 * cs, width: cs, height: cs, fill: C.teal, opacity: 0 }, g);
      var catc = { x: x0 + 3.5 * cs, y: y0 + 4.5 * cs };
      var cat = S("g", { opacity: 0 }, g);
      S("ellipse", { cx: catc.x, cy: catc.y + 3, rx: 17, ry: 11, fill: C.orange }, cat);
      S("circle", { cx: catc.x, cy: catc.y - 8, r: 7, fill: C.orange }, cat);
      S("path", { d: "M" + (catc.x - 6) + " " + (catc.y - 13) + " l2 -6 l4 5 z M" + (catc.x + 6) + " " + (catc.y - 13) + " l-2 -6 l-4 5 z", fill: C.orange }, cat);
      S("circle", { cx: catc.x, cy: catc.y, r: 2.6, fill: C.red }, cat);
      TX(g, x0 + S7 / 2, y0 + S7 + 26, "cell (3,4) owns the cat's center", { "text-anchor": "middle", "font-size": 15, fill: C.teal });
      /* right: the arithmetic */
      var rows = [
        ["448 × 448 input, resized once", C.sub],
        ["7 × 7 = 49 cells", C.ink],
        ["× 2 boxes per cell", C.ink],
        ["= 98 candidate boxes per image", C.teal]
      ];
      var re = [];
      for (i = 0; i < rows.length; i++) {
        re.push(TX(g, 400, 180 + i * 46, rows[i][0], { "font-size": i === 3 ? 22 : 18, "font-weight": i === 3 ? 800 : 400, fill: rows[i][1], opacity: 0 }));
      }
      TX(g, 400, 372, "spatial ownership replaces sliding windows", { "font-size": 15, fill: C.dim });
      TX(g, 400, 398, "— duplicate boxes die young", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "px input" },
        { x: 480, c: C.ink, label: "cells" },
        { x: 780, c: C.teal, label: "candidate boxes" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < gl.children.length; k++) {
            gl.children[k].setAttribute("opacity", ease(clamp((t - k * 0.03) / 0.2, 0, 1)) * 0.9);
          }
          cat.setAttribute("opacity", ease(clamp((t - 0.45) / 0.2, 0, 1)));
          hl.setAttribute("opacity", ease(clamp((t - 0.55) / 0.2, 0, 1)) * 0.22);
          for (var k2 = 0; k2 < re.length; k2++) {
            re[k2].setAttribute("opacity", ease(clamp((t - 0.15 - k2 * 0.18) / 0.15, 0, 1)));
          }
          ctr.set(["448", Math.round(49 * ease(clamp((t - 0.2) / 0.3, 0, 1))), Math.round(98 * ease(clamp((t - 0.6) / 0.3, 0, 1)))]);
        }
      };
    });

  step("Inside one cell: two boxes, a confidence each, and one shared class vector.",
    "x, y are offsets within the cell · w, h are fractions of the whole image",
    function (g) {
      TX(g, 480, 124, "Zoom into cell (3,4): what exactly does one cell predict?", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      /* left: zoomed cell with box A */
      var cx0 = 90, cy0 = 160, cw = 180;
      S("rect", { x: cx0, y: cy0, width: cw, height: cw, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, cx0 + cw / 2, cy0 - 10, "cell (3,4)", { "text-anchor": "middle", "font-size": 14, fill: C.teal });
      var dot = { x: cx0 + 0.4 * cw, y: cy0 + 0.6 * cw };
      var boxA = S("rect", { x: dot.x - 54, y: dot.y - 90, width: 108, height: 150, fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g);
      S("circle", { cx: dot.x, cy: dot.y, r: 4, fill: C.orange }, g);
      TX(g, dot.x + 10, dot.y + 20, "(0.4, 0.6)", { "font-size": 14, fill: C.orange });
      TX(g, 180, 372, "box A: orange — center in cell units,", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      TX(g, 180, 396, "size in whole-image units", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      /* right: the output card */
      var lines = [
        ["Box A   x 0.4   y 0.6   w 0.3   h 0.5", C.ink, 18, 168],
        ["Box B — a second guess (toy coords omitted)", C.sub, 15, 200],
        ["confidence = Pr(object) × IoU = 0.8", C.ink, 17, 248],
        ["Pr(cat) = 0.7 — shared by both boxes", C.ink, 17, 282],
        ["20 class probabilities per cell, not per box", C.dim, 15, 316]
      ];
      var le = [];
      for (var i = 0; i < lines.length; i++) {
        le.push(TX(g, 420, lines[i][3], lines[i][0], { "font-size": lines[i][2], fill: lines[i][1], opacity: 0 }));
      }
      S("rect", { x: 410, y: 340, width: 340, height: 52, rx: 10, fill: "#12241f", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g).setAttribute("class", "yoloCard");
      var scoreTx = TX(g, 580, 374, "score = 0.8 × 0.7 = 0.56", { "text-anchor": "middle", "font-size": 22, "font-weight": 800, fill: C.teal, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "box A confidence" },
        { x: 480, c: C.blue, label: "Pr(cat)" },
        { x: 780, c: C.teal, label: "class score" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          boxA.setAttribute("opacity", e);
          var g2 = g.querySelector(".yoloCard");
          if (g2) g2.setAttribute("opacity", ease(clamp((t - 0.55) / 0.2, 0, 1)));
          for (var k = 0; k < le.length; k++) {
            le[k].setAttribute("opacity", ease(clamp((t - 0.08 - k * 0.1) / 0.14, 0, 1)));
          }
          scoreTx.setAttribute("opacity", ease(clamp((t - 0.7) / 0.2, 0, 1)));
          ctr.set([e > 0.3 ? "0.8" : "…", e > 0.45 ? "0.7" : "…", e > 0.75 ? "0.56" : "…"]);
        }
      };
    });
  step("Training re-weights the loss: coordinates ×5, empty cells ×0.5 — or SSE training destabilises.",
    "λ_coord = 5 · λ_noobj = 0.5 · sqrt on w,h · only the best-IoU box pays (toy numbers)",
    function (g) {
      TX(g, 480, 124, "One toy cell vs its ground-truth box (0.5, 0.5, 0.25, 0.55), IoU ≈ 0.77", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      var rows = [
        { y: 175, lab: "coordinate loss — box A", form: "5 × [(0.4−0.5)² + (0.6−0.5)² + √wh errors] = 5 × 0.0235", badge: "×5", bc: C.red, val: 0.117, col: C.teal, vt: "0.117" },
        { y: 262, lab: "classification loss — cat", form: "(0.7 − 1)² = 0.09  ·  other 19 classes: 0", badge: "×1", bc: C.blue, val: 0.09, col: C.blue, vt: "0.09" },
        { y: 349, lab: "empty-cell confidence", form: "0.5 × (0.3 − 0)²  — a background cell that fires", badge: "×0.5", bc: C.orange, val: 0.045, col: C.orange, vt: "0.045" }
      ];
      var els = [], i;
      for (i = 0; i < rows.length; i++) {
        var r = rows[i];
        els.push(TX(g, 70, r.y, r.lab, { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 }));
        els.push(S("rect", { x: 402, y: r.y - 17, width: 52, height: 24, rx: 6, fill: "none", stroke: r.bc, "stroke-width": 1.5, opacity: 0 }));
        els.push(TX(g, 428, r.y, r.badge, { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: r.bc, opacity: 0 }));
        els.push(TX(g, 70, r.y + 26, r.form, { "font-size": 15, fill: C.sub, opacity: 0 }));
        els.push(S("rect", { x: 490, y: r.y - 14, width: 0, height: 26, rx: 5, fill: r.col, opacity: 0.85 }, g));
        els.push(TX(g, 800, r.y + 5, r.vt, { "font-size": 19, "font-weight": 800, fill: r.col, opacity: 0 }));
      }
      TX(g, 480, 396, "box B pays no coordinate loss — only the best-IoU box per cell is trained", { "text-anchor": "middle", "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "coordinate loss" },
        { x: 480, c: C.blue, label: "class loss" },
        { x: 780, c: C.orange, label: "empty-cell loss" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < 3; k++) {
            var e = ease(clamp((t - k * 0.24) / 0.2, 0, 1)), r = rows[k];
            els[k * 6].setAttribute("opacity", e);
            els[k * 6 + 1].setAttribute("opacity", e);
            els[k * 6 + 2].setAttribute("opacity", e);
            els[k * 6 + 3].setAttribute("opacity", e);
            els[k * 6 + 4].setAttribute("opacity", e * 0.85);
            els[k * 6 + 4].setAttribute("width", 300 * (r.val / 0.117) * e);
            els[k * 6 + 5].setAttribute("opacity", e);
          }
          ctr.set([
            (0.117 * ease(clamp(t / 0.24, 0, 1))).toFixed(3),
            (0.09 * ease(clamp((t - 0.24) / 0.24, 0, 1))).toFixed(2).replace(/0$/, ""),
            (0.045 * ease(clamp((t - 0.48) / 0.24, 0, 1))).toFixed(3)
          ]);
        }
      };
    });

  step("At test time: multiply confidence by class probability, then NMS deletes the duplicates.",
    "class score = Pr(class | object) × Pr(object) × IoU · non-maximum suppression adds 2–3% mAP",
    function (g) {
      TX(g, 480, 124, "Two boxes fire on the same cat — NMS keeps the best one", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      /* left: the scene */
      var x0 = 70, y0 = 150, w0 = 250, h0 = 210;
      S("rect", { x: x0, y: y0, width: w0, height: h0, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      S("ellipse", { cx: x0 + 125, cy: y0 + 115, rx: 42, ry: 27, fill: C.orange, opacity: 0.85 }, g);
      S("circle", { cx: x0 + 125, cy: y0 + 78, r: 17, fill: C.orange, opacity: 0.85 }, g);
      var b1 = S("rect", { x: x0 + 60, y: y0 + 45, width: 130, height: 140, fill: "none", stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);
      var b2 = S("rect", { x: x0 + 78, y: y0 + 58, width: 130, height: 132, fill: "none", stroke: C.red, "stroke-width": 3, opacity: 0 }, g);
      var t1 = TX(g, x0 + 60, y0 + 36, "0.56", { "font-size": 17, "font-weight": 800, fill: C.teal, opacity: 0 });
      var t2 = TX(g, x0 + 212, y0 + 52, "0.41", { "font-size": 17, "font-weight": 800, fill: C.red, opacity: 0 });
      var keep = TX(g, x0 + 66, y0 + 205, "keep ✓", { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
      var drop = TX(g, x0 + 212, y0 + 205, "suppressed", { "font-size": 16, fill: C.red, opacity: 0 });
      /* right: the steps */
      var st = [
        ["1.  score = confidence × Pr(class)", C.ink],
        ["        = 0.8 × 0.7 = 0.56", C.sub],
        ["2.  two boxes fire on the cat", C.ink],
        ["3.  NMS: the highest score survives", C.ink],
        ["4.  the other is suppressed", C.sub],
        ["      → +2–3% mAP for free", C.teal]
      ];
      var se = [];
      for (var i = 0; i < st.length; i++) {
        se.push(TX(g, 420, 180 + i * 40, st[i][0], { "font-size": 18, fill: st[i][1], opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "kept (highest score)" },
        { x: 480, c: C.red, label: "suppressed by NMS" },
        { x: 780, c: C.orange, label: "mAP gained" }
      ]);
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.2, 0, 1));
          b1.setAttribute("opacity", e1); t1.setAttribute("opacity", e1);
          var e2 = ease(clamp((t - 0.2) / 0.2, 0, 1));
          b2.setAttribute("opacity", e2); t2.setAttribute("opacity", e2);
          var kill = ease(clamp((t - 0.55) / 0.2, 0, 1));
          b2.setAttribute("opacity", e2 * (1 - kill * 0.85));
          b2.setAttribute("stroke-dasharray", kill > 0.5 ? "6 5" : "none");
          t2.setAttribute("opacity", e2 * (1 - kill));
          keep.setAttribute("opacity", ease(clamp((t - 0.65) / 0.15, 0, 1)));
          drop.setAttribute("opacity", ease(clamp((t - 0.75) / 0.15, 0, 1)));
          for (var k = 0; k < se.length; k++) {
            se[k].setAttribute("opacity", ease(clamp((t - 0.05 - k * 0.13) / 0.12, 0, 1)));
          }
          ctr.set([kill > 0.5 ? "0.56" : "…", kill > 0.5 ? "0.41" : "…", kill > 0.8 ? "+2–3%" : "…"]);
        }
      };
    });

  step("The payoff: a speed–accuracy frontier no two-stage detector could touch in 2016.",
    "PASCAL VOC 2007 test (Table 1) · one Titan X, no batching · mAP at IoU 0.5",
    function (g) {
      TX(g, 480, 124, "Speed vs accuracy — YOLO and Fast YOLO own the real-time corner", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      var px = 70, py = 150, pw = 490, ph = 220;
      function sx(f) { return px + f / 160 * pw; }
      function sy(m) { return py + ph - m / 80 * ph; }
      S("line", { x1: px, y1: py + ph, x2: px + pw, y2: py + ph, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: px, y1: py, x2: px, y2: py + ph, stroke: C.line, "stroke-width": 1.5 }, g);
      var ticks = [0, 40, 80, 120, 160], i;
      for (i = 0; i < ticks.length; i++) {
        TX(g, sx(ticks[i]), py + ph + 22, "" + ticks[i], { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      }
      var mt = [0, 20, 40, 60, 80];
      for (i = 0; i < mt.length; i++) {
        TX(g, px - 8, sy(mt[i]) + 5, "" + mt[i], { "text-anchor": "end", "font-size": 14, fill: C.dim });
      }
      TX(g, px + pw, py + ph + 44, "fps →", { "text-anchor": "end", "font-size": 14, fill: C.dim });
      TX(g, px - 40, py - 8, "mAP %", { "font-size": 14, fill: C.dim });
      var pts = [
        { f: 100, m: 16.0, lab: "100 Hz DPM", c: C.dim, an: "middle", ly: 24 },
        { f: 30, m: 26.1, lab: "30 Hz DPM", c: C.dim, an: "middle", ly: 24 },
        { f: 21, m: 66.4, lab: "VGG-16 66.4", c: C.dim, an: "middle", ly: 22 },
        { f: 7, m: 73.2, lab: "Faster R-CNN 73.2", c: C.dim, an: "start", lx: 10, ly: -8 },
        { f: 155, m: 52.7, lab: "Fast YOLO", c: C.orange, an: "end", lx: -10, ly: 6 },
        { f: 45, m: 63.4, lab: "YOLO", c: C.teal, an: "start", lx: 12, ly: -8 }
      ];
      var dots = [], labs = [];
      for (i = 0; i < pts.length; i++) {
        var p = pts[i];
        dots.push(S("circle", { cx: sx(p.f), cy: sy(p.m), r: p.c === C.teal || p.c === C.orange ? 8 : 6, fill: p.c, opacity: 0 }, g));
        labs.push(TX(g, sx(p.f) + (p.lx || 0), sy(p.m) + (p.ly || 0), p.lab, { "text-anchor": p.an, "font-size": 15, "font-weight": p.c === C.dim ? 400 : 700, fill: p.c, opacity: 0 }));
      }
      var fr = S("path", { d: "M" + sx(155) + " " + sy(52.7) + " L" + sx(45) + " " + sy(63.4) + " L" + sx(21) + " " + sy(66.4) + " L" + sx(7) + " " + sy(73.2), fill: "none", stroke: C.dim, "stroke-width": 1.2, "stroke-dasharray": "4 5", opacity: 0 }, g);
      /* right: takeaways */
      var tk = [
        [C.orange, "Fast YOLO: 155 fps · 52.7 mAP"],
        [C.sub, "≈ 2× mAP of any real-time detector"],
        [C.teal, "YOLO: 45 fps · 63.4 mAP"],
        [C.sub, "background errors < ½ of Faster R-CNN"]
      ];
      var te = [];
      for (i = 0; i < tk.length; i++) {
        te.push(S("rect", { x: 615, y: 172 + i * 58, width: 14, height: 14, rx: 3, fill: tk[i][0], opacity: 0 }, g));
        te.push(TX(g, 639, 185 + i * 58, tk[i][1], { "font-size": 15, fill: tk[i][0] === C.sub ? C.ink : tk[i][0], opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "fps · Fast YOLO" },
        { x: 480, c: C.teal, label: "mAP · YOLO" },
        { x: 780, c: C.blue, label: "real-time mAP gain" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < pts.length; k++) {
            var e = ease(clamp((t - k * 0.11) / 0.1, 0, 1));
            dots[k].setAttribute("opacity", e);
            labs[k].setAttribute("opacity", e);
          }
          fr.setAttribute("opacity", ease(clamp((t - 0.7) / 0.2, 0, 1)) * 0.8);
          for (var k2 = 0; k2 < tk.length; k2++) {
            te[k2 * 2].setAttribute("opacity", ease(clamp((t - 0.3 - k2 * 0.14) / 0.12, 0, 1)));
            te[k2 * 2 + 1].setAttribute("opacity", ease(clamp((t - 0.3 - k2 * 0.14) / 0.12, 0, 1)));
          }
          ctr.set([
            "" + Math.round(155 * ease(clamp(t / 0.3, 0, 1))),
            (63.4 * ease(clamp((t - 0.2) / 0.3, 0, 1))).toFixed(1),
            ease(clamp((t - 0.5) / 0.2, 0, 1)) > 0.9 ? "≈ 2×" : "…"
          ]);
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
    TX(svg, 40, 54, "You Only Look Once: one pass, 45 fps", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "No proposals, no two-stage pipeline — a 7×7 grid regresses everything in one evaluation.", { "font-size": 17, fill: C.sub });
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