/* fast-corner-eccv2006 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/intriguing-iclr2014.js.
 * Usage: <script src="assets/anim/fast-corner-eccv2006.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowMarker(g, id, color) {
    var defs = S("defs", null, g);
    var mk = S("marker", { id: id, viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: color }, mk);
  }

  /* ============ scene 1 — the budget problem ============ */
  step("Real-time SLAM needs features from every video frame, but the good detectors are too expensive: on a 2.6GHz Opteron, Harris eats 120% of the per-frame budget and SIFT's DoG detection stage 301%. Only SUSAN (37.9%) is in the same cost class as the video.",
    "Table 1: PAL fields 768×288, ~500 features/frame — ms and % of processing budget",
    function (g) {
      arrowMarker(g, "arrS1", C.dim);
      /* video frame icon */
      S("rect", { x: 70, y: 150, width: 170, height: 110, rx: 8, fill: "#1a222c", stroke: C.grey, "stroke-width": 1.5 }, g);
      TX(g, 82, 210, "live PAL video", { "font-size": 14, fill: C.sub });
      TX(g, 82, 232, "768×288 / field", { "font-size": 13, fill: C.dim });
      TX(g, 70, 292, "every frame must be", { "font-size": 14, fill: C.sub });
      TX(g, 70, 312, "processed — features", { "font-size": 14, fill: C.sub });
      TX(g, 70, 332, "included", { "font-size": 14, fill: C.sub });
      /* budget bars: 130 px = 100% budget */
      TX(g, 380, 130, "% of one frame's processing budget (Opteron, Table 1)", { "font-size": 14, fill: C.dim });
      var rows = [
        { name: "DoG (SIFT)", v: 301, c: C.red },
        { name: "Harris", v: 120, c: C.orange },
        { name: "SUSAN", v: 37.9, c: C.blue }
      ];
      var bars = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 160 + i * 46;
        TX(g, 380, y + 20, rows[i].name, { "font-size": 15, "font-weight": 700, fill: C.sub });
        var bar = S("rect", { x: 480, y: y, width: 0, height: 26, rx: 5, fill: rows[i].c, opacity: 0.9 }, g);
        var vt = TX(g, 490, y + 20, "", { "font-size": 15, "font-weight": 800, fill: rows[i].c });
        bars.push({ bar: bar, vt: vt, v: rows[i].v, w: rows[i].v * 1.3 });
      }
      /* 100% budget line */
      S("line", { x1: 610, y1: 148, x2: 610, y2: 300, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
      TX(g, 618, 316, "100% budget", { "font-size": 12, fill: C.dim });
      var note = TX(g, 380, 352, "A detector that cannot run at video rate makes every downstream stage wait.", { "font-size": 14, fill: C.orange, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "FAST target: under 7% (Table 1: 6.65)" },
        { x: 480, c: C.orange, label: "Harris, % of budget" },
        { x: 780, c: C.red, label: "DoG, % of budget" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            var f = ease(clamp(t * 3 - k * 0.5, 0, 1));
            bars[k].bar.setAttribute("width", bars[k].w * f);
            bars[k].vt.setAttribute("x", 490 + bars[k].w * f);
            bars[k].vt.textContent = Math.round(bars[k].v * f * 100) / 100 + "%";
          }
          note.setAttribute("opacity", clamp(t * 3 - 2, 0, 1));
          ctr.set([(6.65 * ease(clamp(t * 3, 0, 1))).toFixed(2) + "%", String(Math.round(120 * ease(clamp(t * 3 - 0.5, 0, 1)))), String(Math.round(301 * ease(clamp(t * 3 - 1, 0, 1))))]);
        }
      };
    });

  /* ============ scene 2 — the segment test ============ */
  step("FAST's rule (Figure 1): draw a ring of 16 pixels around candidate p. If n = 12 contiguous pixels are ALL brighter than Iₚ+t — or all darker than Iₚ−t — p is a corner. The original detector pre-checked only positions 1, 5, 9, 13, but that layout hides assumptions about what corners look like.",
    "n = 12: at least 3 of the 4 compass pixels (1,5,9,13) must agree — else p cannot be a corner",
    function (g) {
      /* ring of 16 squares around p at (210, 260) */
      var cx = 210, cy = 260, R = 92, sq = 26, i;
      S("circle", { cx: cx, cy: cy, r: R, fill: "none", stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, g);
      var bright = {};
      for (i = 1; i <= 7; i++) bright[i] = true; /* positions 1..7 bright like Figure 1 */
      var cells = [];
      for (i = 1; i <= 16; i++) {
        var a = (i - 1) * Math.PI / 8 - Math.PI / 2;
        var x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
        var cell = S("rect", { x: x - sq / 2, y: y - sq / 2, width: sq, height: sq, rx: 3, fill: bright[i] ? "#d8e2ea" : "#2a3542", stroke: C.line, "stroke-width": 1 }, g);
        TX(g, x, y - sq / 2 - 5, String(i), { "font-size": 11, "text-anchor": "middle", fill: (i === 1 || i === 5 || i === 9 || i === 13) ? C.orange : C.dim });
        cells.push(cell);
      }
      S("rect", { x: cx - 13, y: cy - 13, width: 26, height: 26, rx: 3, fill: "#39424e", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, cx, cy + 6, "p", { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      /* dashed bright arc through positions 1..7 */
      var arc = S("path", {
        d: "M " + (cx + R * Math.cos(-7 * Math.PI / 8 - Math.PI / 2)) + " " + (cy + R * Math.sin(-7 * Math.PI / 8 - Math.PI / 2)) +
           " A " + R + " " + R + " 0 0 1 " + (cx + R * Math.cos(6 * Math.PI / 8 - Math.PI / 2)) + " " + (cy + R * Math.sin(6 * Math.PI / 8 - Math.PI / 2)),
        fill: "none", stroke: C.teal, "stroke-width": 2.5, "stroke-dasharray": "6 5", opacity: 0
      }, g);
      /* rule text */
      TX(g, 400, 150, "corner test", { "font-size": 18, "font-weight": 800, fill: C.ink });
      TX(g, 400, 180, "p is a corner if some set of n contiguous", { "font-size": 15, fill: C.sub });
      TX(g, 400, 202, "ring pixels are all brighter than Iₚ + t,", { "font-size": 15, fill: C.teal });
      TX(g, 400, 224, "or all darker than Iₚ − t.", { "font-size": 15, fill: C.teal });
      TX(g, 400, 258, "The dashed arc (7 shown, need n = 12):", { "font-size": 14, fill: C.sub });
      TX(g, 400, 280, "7 bright pixels here → not yet a corner.", { "font-size": 14, fill: C.dim });
      var w1 = TX(g, 400, 316, "Weaknesses of the handwritten test:", { "font-size": 15, "font-weight": 700, fill: C.orange, opacity: 0 });
      var w2 = TX(g, 400, 340, "1·5·9·13 pre-check fits only n = 12;", { "font-size": 14, fill: C.sub, opacity: 0 });
      var w3 = TX(g, 400, 362, "pixel order assumes corner statistics; first", { "font-size": 14, fill: C.sub, opacity: 0 });
      var w4 = TX(g, 400, 384, "4 answers are discarded → learn the order.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "pixels on the ring" },
        { x: 480, c: C.teal, label: "contiguous needed (n = 12)" },
        { x: 780, c: C.orange, label: "compass pixels in fast pre-test" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < 7; k++) cells[k].setAttribute("opacity", clamp(t * 3 - k * 0.12, 0.15, 1));
          arc.setAttribute("opacity", clamp(t * 3 - 1, 0, 1) * 0.9);
          var o = clamp(t * 3 - 1.8, 0, 1);
          w1.setAttribute("opacity", o); w2.setAttribute("opacity", o);
          w3.setAttribute("opacity", clamp(t * 3 - 1.9, 0, 1)); w4.setAttribute("opacity", clamp(t * 3 - 2, 0, 1));
          ctr.set(["16", "12", "4"]);
        }
      };
    });

  /* ============ scene 3 — ID3 learns the test ============ */
  step("Machine learning replaces the hand-picked order (Section 2.2). Each ring position reads 'darker / similar / brighter' (Eq. 5); ID3 picks the position with maximum information gain about corner-ness (Eqs. 6-7), recurses on the three subsets, and stops at zero entropy. The tree becomes nested if-then-else C code.",
    "Learned tree asks 2.26 questions/pixel (n = 9) — fewer than the handwritten 2.8",
    function (g) {
      TX(g, 70, 140, "entropy of corner-ness (Eq. 6)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 70, 168, "H(P) = (c+¬c)·log₂(c+¬c) − c·log₂c − ¬c·log₂¬c", { "font-size": 15, fill: C.sub });
      TX(g, 70, 200, "information gain of ring position x (Eq. 7)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 70, 228, "Δ(x) = H(P) − H(P_d) − H(P_s) − H(P_b)", { "font-size": 15, fill: C.teal });
      TX(g, 70, 268, "c = corners in P,  ¬c = non-corners", { "font-size": 13, fill: C.dim });
      TX(g, 70, 290, "gain 0 ⇒ no more questions needed", { "font-size": 13, fill: C.dim });
      var steps = [
        "1. slow full test labels training pixels",
        "2. test each of 16 positions → gain Δ(x)",
        "3. best x becomes a node; recurse on d/s/b",
        "4. zero-entropy leaves stop the recursion",
        "5. emit C: nested if-then-else, compiled twice"
      ];
      /* right: small decision tree */
      var tg = S("g", null, g);
      arrowMarker(g, "arrS3", C.dim);
      function node(x, y, label, color, key) {
        var n = S("g", { opacity: 0 }, tg);
        S("rect", { x: x, y: y, width: 118, height: 34, rx: 8, fill: "#16202b", stroke: color, "stroke-width": 1.5 }, n);
        TX(n, x + 59, y + 22, label, { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: color });
        return n;
      }
      var root = node(600, 130, "pos 5: d / s / b ?", C.orange, "r");
      var l1 = node(500, 210, "pos 13: b ?", C.blue, "l");
      var l2 = node(710, 210, "pos 9: b ?", C.blue, "m");
      var leaf1 = node(480, 290, "corner", C.teal, "a");
      var leaf2 = node(620, 290, "not corner", C.red, "b");
      S("path", { d: "M 630 164 L 560 210", stroke: C.dim, "stroke-width": 1.5, fill: "none", "marker-end": "url(#arrS3)" }, tg);
      S("path", { d: "M 690 164 L 760 210", stroke: C.dim, "stroke-width": 1.5, fill: "none", "marker-end": "url(#arrS3)" }, tg);
      S("path", { d: "M 545 244 L 525 290", stroke: C.dim, "stroke-width": 1.5, fill: "none", "marker-end": "url(#arrS3)" }, tg);
      S("path", { d: "M 580 244 L 655 290", stroke: C.dim, "stroke-width": 1.5, fill: "none", "marker-end": "url(#arrS3)" }, tg);
      TX(tg, 480, 350, "…each branch picks its own next", { "font-size": 13, fill: C.dim });
      TX(tg, 480, 370, "best position, until subsets are pure", { "font-size": 13, fill: C.dim });
      /* left list of the 5 pipeline steps */
      var ls = [];
      for (var j = 0; j < 5; j++) {
        ls.push(TX(g, 70, 316 + j * 22, steps[j], { "font-size": 14, fill: C.sub, opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "questions / pixel, learned (n = 9)" },
        { x: 480, c: C.blue, label: "questions / pixel, learned (n = 12)" },
        { x: 780, c: C.orange, label: "questions / pixel, handwritten" }
      ]);
      return {
        update: function (t) {
          var ops = [root, l1, l2, leaf1, leaf2];
          for (var k = 0; k < ops.length; k++) ops[k].setAttribute("opacity", clamp(t * 3 - k * 0.35, 0, 1));
          for (var j = 0; j < 5; j++) ls[j].setAttribute("opacity", clamp(t * 3 - j * 0.4, 0, 1));
          ctr.set([(2.26 * ease(clamp(t * 3, 0, 1))).toFixed(2), (2.39 * ease(clamp(t * 3 - 0.6, 0, 1))).toFixed(2), String(Math.round(2.8 * ease(clamp(t * 3 - 1.2, 0, 1)) * 10) / 10)]);
        }
      };
    });

  /* ============ scene 4 — detection pipeline ============ */
  step("At detection time the learned tree runs as compiled C. Most pixels fail after a handful of reads; the few survivors get the full 16-pixel check, a V score (Eq. 8) and non-maximum suppression.",
    "Detection = run compiled tree, score survivors with V (Eq. 8), suppress neighbours",
    function (g) {
      arrowMarker(g, "arrS4", C.dim);
      var chips = [
        { x: 40, t1: "compiled C tree", t2: "if / else on 4 pixels", col: C.orange },
        { x: 220, t1: "maybe corner", t2: "pre-test passed", col: C.blue },
        { x: 400, t1: "segment test", t2: "16-pixel ring, n = 9", col: C.teal },
        { x: 580, t1: "score with V", t2: "Eq. 8, ring intensities", col: C.purple },
        { x: 760, t1: "NMS", t2: "keep strongest local", col: C.red }
      ];
      var chipEls = [], i;
      for (i = 0; i < chips.length; i++) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: chips[i].x, y: 170, width: 150, height: 66, rx: 10, fill: "#1a222c", stroke: chips[i].col, "stroke-width": 1.5 }, cg);
        TX(cg, chips[i].x + 75, 198, chips[i].t1, { "font-size": 15, "font-weight": 700, fill: chips[i].col, "text-anchor": "middle" });
        TX(cg, chips[i].x + 75, 220, chips[i].t2, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        chipEls.push(cg);
        if (i < 4) S("line", { x1: chips[i].x + 152, y1: 203, x2: chips[i].x + 186, y2: 203, stroke: C.dim, "stroke-width": 1.5, "marker-end": "url(#arrS4)" }, cg);
      }
      TX(g, 70, 300, "A pixel costs at most 4 reads before it is rejected — the learned", { "font-size": 14, fill: C.sub });
      TX(g, 70, 322, "test order means cheap questions come first (2.26 on average).", { "font-size": 14, fill: C.sub });
      TX(g, 70, 356, "V (Eq. 8) ranks candidates by how much the bright and dark", { "font-size": 14, fill: C.sub });
      TX(g, 70, 378, "arc segments deviate from Iₚ, then NMS keeps local winners.", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "ms per field, n = 9 with NMS" },
        { x: 480, c: C.orange, label: "% of per-frame budget" },
        { x: 780, c: C.blue, label: "features per field (target)" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < chipEls.length; k++) chipEls[k].setAttribute("opacity", clamp(t * 3 - k * 0.4, 0, 1));
          ctr.set([String(Math.round(1.33 * ease(clamp(t * 3, 0, 1)) * 100) / 100), String(Math.round(6.65 * ease(clamp(t * 3 - 0.6, 0, 1)) * 100) / 100), String(Math.round(500 * ease(clamp(t * 3 - 1.2, 0, 1))))]);
        }
      };
    });

  /* ============ scene 5 — repeatability protocol ============ */
  step("How do you judge a corner detector? Schmid's criterion: photograph a scene, warp it with a 3-D model, and count how many detected features are the SAME real-world points in both views (Figure 2).",
    "Repeatability = same real-world points re-detected across views, checked with 1000 random points",
    function (g) {
      /* frame A */
      S("rect", { x: 80, y: 140, width: 280, height: 200, rx: 8, fill: "#1a222c", stroke: C.grey, "stroke-width": 1.5 }, g);
      TX(g, 80, 128, "view A (real image)", { "font-size": 14, fill: C.sub });
      /* frame B */
      S("rect", { x: 580, y: 140, width: 280, height: 200, rx: 8, fill: "#1a222c", stroke: C.grey, "stroke-width": 1.5 }, g);
      TX(g, 580, 128, "view B (projected via 3-D model)", { "font-size": 14, fill: C.sub });
      /* model + warp arrow */
      S("rect", { x: 410, y: 165, width: 120, height: 60, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      TX(g, 470, 190, "3-D model", { "font-size": 14, fill: C.purple, "text-anchor": "middle" });
      TX(g, 470, 210, "hand-aligned", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      arrowMarker(g, "arrS5", C.dim);
      S("line", { x1: 532, y1: 195, x2: 574, y2: 210, stroke: C.dim, "stroke-width": 1.5, "marker-end": "url(#arrS5)" }, g);
      S("line", { x1: 362, y1: 195, x2: 404, y2: 185, stroke: C.dim, "stroke-width": 1.5, "marker-end": "url(#arrS5)" }, g);
      /* features: matched (teal) + missed (red) */
      var mA = [[130, 180], [200, 240], [280, 190], [320, 290], [160, 300], [250, 310]];
      var mB = [[640, 210], [700, 250], [790, 200], [820, 300], [660, 305], [760, 315]];
      var uA = [[110, 250], [330, 160], [210, 170]];
      var dotsA = [], dotsB = [], dotsU = [], i;
      for (i = 0; i < mA.length; i++) {
        dotsA.push(S("circle", { cx: mA[i][0], cy: mA[i][1], r: 5, fill: C.teal, opacity: 0 }, g));
        dotsB.push(S("circle", { cx: mB[i][0], cy: mB[i][1], r: 5, fill: C.teal, opacity: 0 }, g));
      }
      for (i = 0; i < uA.length; i++) dotsU.push(S("circle", { cx: uA[i][0], cy: uA[i][1], r: 5, fill: C.red, opacity: 0 }, g));
      /* legend + notes */
      S("circle", { cx: 90, cy: 370, r: 5, fill: C.teal }, g);
      TX(g, 104, 375, "same real-world point, found in both views", { "font-size": 14, fill: C.sub });
      S("circle", { cx: 590, cy: 370, r: 5, fill: C.red }, g);
      TX(g, 604, 375, "missed — the detector failed to re-find it", { "font-size": 14, fill: C.sub });
      TX(g, 90, 400, "Matched features are compared against 1000 random points to rule out luck.", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "datasets: box, maze, bas-relief" },
        { x: 480, c: C.orange, label: "random points for the matching test" },
        { x: 780, c: C.blue, label: "corners/frame where FAST leads most" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < dotsA.length; k++) dotsA[k].setAttribute("opacity", clamp(t * 3 - k * 0.25, 0, 1));
          for (var k2 = 0; k2 < dotsB.length; k2++) dotsB[k2].setAttribute("opacity", clamp(t * 3 - 1 - k2 * 0.25, 0, 1));
          for (var k3 = 0; k3 < dotsU.length; k3++) dotsU[k3].setAttribute("opacity", clamp(t * 3 - 2.2, 0, 1));
          ctr.set([String(Math.round(3 * ease(clamp(t * 3, 0, 1)))), String(Math.round(1000 * ease(clamp(t * 3 - 0.8, 0, 1)))), String(Math.round(200 * ease(clamp(t * 3 - 1.6, 0, 1))) + "+")]);
        }
      };
    });

  /* ============ scene 6 — headline result ============ */
  step("Table 1, n = 9 with NMS: FAST costs 1.33 ms — 6.65% of the budget — and in Figures 6A–C it is also the MOST repeatable detector above ~200 corners/frame. The learned detector won on both axes.",
    "Built for live video: 6.65% of the frame budget at n = 9 on the Opteron",
    function (g) {
      TX(g, 70, 130, "% of one frame's processing budget (768×288, ~500 features, Opteron — Table 1)", { "font-size": 14, fill: C.dim });
      var rows = [
        { name: "FAST n=9", v: 6.65, c: C.teal },
        { name: "SUSAN", v: 37.9, c: C.blue },
        { name: "Harris", v: 120, c: C.orange },
        { name: "DoG", v: 301, c: C.red }
      ];
      var bars = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 150 + i * 44;
        TX(g, 70, y + 20, rows[i].name, { "font-size": 15, "font-weight": 700, fill: C.sub });
        var bar = S("rect", { x: 190, y: y, width: 0, height: 26, rx: 5, fill: rows[i].c, opacity: 0.9 }, g);
        var vt = TX(g, 200, y + 20, "", { "font-size": 15, "font-weight": 800, fill: rows[i].c });
        bars.push({ bar: bar, vt: vt, v: rows[i].v, w: rows[i].v * 1.3 });
      }
      S("line", { x1: 320, y1: 140, x2: 320, y2: 326, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
      TX(g, 328, 342, "100% budget", { "font-size": 12, fill: C.dim });
      var star = TX(g, 560, 190, "fastest AND most repeatable", { "font-size": 18, "font-weight": 800, fill: C.teal, opacity: 0 });
      var star2 = TX(g, 560, 216, "(Figure 6: A n=9 wins; B–C above ~200 corners)", { "font-size": 14, fill: C.sub, opacity: 0 });
      var star3 = TX(g, 560, 250, "ECCV 2016 Koenderink Prize", { "font-size": 16, "font-weight": 700, fill: C.orange, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "ms per field (n=9, NMS)" },
        { x: 480, c: C.orange, label: "% of budget vs Harris's 120" },
        { x: 780, c: C.purple, label: "× more affordable than DoG's 301%" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            var f = ease(clamp(t * 3 - k * 0.45, 0, 1));
            bars[k].bar.setAttribute("width", bars[k].w * f);
            bars[k].vt.setAttribute("x", 200 + bars[k].w * f);
            bars[k].vt.textContent = Math.round(bars[k].v * f * 100) / 100 + "%";
          }
          star.setAttribute("opacity", clamp(t * 3 - 1.6, 0, 1));
          star2.setAttribute("opacity", clamp(t * 3 - 1.8, 0, 1));
          star3.setAttribute("opacity", clamp(t * 3 - 2, 0, 1));
          ctr.set([String(Math.round(1.33 * ease(clamp(t * 3, 0, 1)) * 100) / 100), String(Math.round(6.65 * ease(clamp(t * 3 - 0.5, 0, 1)) * 100) / 100), String(Math.round(301 / 6.65 * ease(clamp(t * 3 - 1, 0, 1))))]);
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
    TX(svg, 40, 54, "Machine Learning for High-Speed Corner Detection", { "font-size": 29, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Rosten & Drummond, ECCV 2006 — learn the fast test instead of writing it by hand (Koenderink Prize 2016)", { "font-size": 17, fill: C.sub });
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