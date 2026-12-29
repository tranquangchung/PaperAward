/* hog-cvpr2005 — animated explainer for Dalal & Triggs 2005,
 * "Histograms of Oriented Gradients for Human Detection".
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/high-level-features-icml2012.js.
 * Usage: <script src="assets/anim/hog-cvpr2005.js"></script>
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
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the other paper animations) ---------- */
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
        "font-size": 38, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  /* simple upright stick person, centered at (cx, cy), height h */
  function person(g, cx, cy, h, col) {
    var r = h * 0.11;
    S("circle", { cx: cx, cy: cy - h / 2 + r, r: r, fill: "none", stroke: col, "stroke-width": 3 }, g);
    S("line", { x1: cx, y1: cy - h / 2 + 2 * r, x2: cx, y2: cy + h * 0.16, stroke: col, "stroke-width": 4 }, g);
    S("line", { x1: cx - h * 0.16, y1: cy - h * 0.12, x2: cx + h * 0.16, y2: cy - h * 0.12, stroke: col, "stroke-width": 3 }, g);
    S("line", { x1: cx, y1: cy + h * 0.16, x2: cx - h * 0.14, y2: cy + h / 2, stroke: col, "stroke-width": 3 }, g);
    S("line", { x1: cx, y1: cy + h * 0.16, x2: cx + h * 0.14, y2: cy + h / 2, stroke: col, "stroke-width": 3 }, g);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- Scene 1: the problem - same person, two lights ---------- */
  step("Same person, sunlight vs shadow. Raw pixel histograms differ, so a pixel/wavelet detector sees two different things - and cluttered backgrounds add thousands of false alarms.",
    "The 2005 problem: robust features for person vs background",
    function (g) {
      var rnd = mulberry32(20050601);
      var panels = [];
      [[150, "#d9e6f2", "sunlight"], [560, "#2a3138", "shadow"]].forEach(function (p, pi) {
        var x0 = p[0], bg = p[1];
        var rect = S("rect", { x: x0, y: 110, width: 250, height: 220, fill: bg, stroke: C.line, rx: 8 }, g);
        person(g, x0 + 125, 220, 120, pi === 0 ? "#37424d" : "#8fa2b3");
        TX(g, x0 + 125, 352, p[2] + " - same person", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
        /* raw intensity histogram under each panel */
        var bars = [], heights = pi === 0 ? [30, 52, 44, 26, 14] : [12, 20, 17, 10, 5];
        for (var i = 0; i < 5; i++) {
          bars.push(S("rect", { x: x0 + 45 + i * 34, y: 440 - heights[i], width: 24, height: heights[i], fill: pi === 0 ? C.blue : C.grey }, g));
        }
        TX(g, x0 + 125, 380, "raw intensity histogram", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
        panels.push({ bars: bars, heights: heights });
      });
      TX(g, 480, 250, "≠", { "text-anchor": "middle", "font-size": 54, "font-weight": 800, fill: C.red });
      TX(g, 480, 292, "raw vectors", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      var warn = TX(g, 480, 470, "", { "text-anchor": "middle", "font-size": 17, fill: C.red, "font-weight": 700 });
      return {
        update: function (t) {
          warn.textContent = t > 0.6 ? "Wavelet detectors drown in false positives here" : "";
          var pulse = 0.6 + 0.4 * Math.sin(t * 6.28);
          panels.forEach(function (p) {
            p.bars.forEach(function (b) { b.setAttribute("opacity", t > 0.6 ? pulse : 1); });
          });
        }
      };
    });

  /* ---------- Scene 2: gradient votes into orientation cells ---------- */
  step("Step 1-2: gradients at the finest scale (no smoothing), then every pixel votes its magnitude into one of 9 orientation bins over 0-180 deg, accumulated per 8x8 cell.",
    "Fine-scale gradients, fine orientation bins",
    function (g) {
      var rnd = mulberry32(77);
      /* detection window with person + cell grid */
      var wx = 90, wy = 120, ww = 120, wh = 240;
      S("rect", { x: wx, y: wy, width: ww, height: wh, fill: "#141a21", stroke: C.line, rx: 4 }, g);
      person(g, wx + ww / 2, wy + wh / 2, 190, C.sub);
      for (var r = 0; r < 6; r++) for (var c = 0; c < 3; c++) {
        S("rect", { x: wx + c * 40, y: wy + r * 40, width: 40, height: 40, fill: "none", stroke: C.grey, "stroke-width": 1 }, g);
      }
      TX(g, wx + ww / 2, 388, "64x128 window, 8x8 cells", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      /* zoomed cell with gradient arrows */
      var zx = 330, zy = 130, zs = 150;
      S("rect", { x: zx, y: zy, width: zs, height: zs, fill: "#141a21", stroke: C.teal, "stroke-width": 2, rx: 4 }, g);
      TX(g, zx + zs / 2, zy - 12, "one cell, zoomed", { "text-anchor": "middle", "font-size": 14, fill: C.teal });
      var arrows = [];
      for (var i = 0; i < 7; i++) {
        var ax = zx + 25 + (i % 3) * 50, ay = zy + 30 + Math.floor(i / 3) * 45;
        var ang = (i * 47) % 180;
        var rad = ang * Math.PI / 180, L = 16 + rnd() * 8;
        arrows.push(S("line", {
          x1: ax - L * Math.cos(rad), y1: ay - L * Math.sin(rad),
          x2: ax + L * Math.cos(rad), y2: ay + L * Math.sin(rad),
          stroke: C.orange, "stroke-width": 3
        }, g));
        S("circle", { cx: ax, cy: ay, r: 2.5, fill: C.orange }, g);
      }
      /* 9-bin histogram */
      var hx = 560, hy = 330, bw = 26, gap = 6;
      TX(g, 704, 140, "9-bin orientation histogram (0-180 deg)", { "text-anchor": "middle", "font-size": 15, fill: C.ink });
      var hb = [], hgt = [8, 64, 22, 6, 90, 34, 10, 4, 16];
      for (i = 0; i < 9; i++) {
        hb.push(S("rect", { x: hx + i * (bw + gap), y: hy - hgt[i], width: bw, height: hgt[i], fill: C.grey, rx: 2 }, g));
      }
      S("line", { x1: hx - 8, y1: hy, x2: hx + 9 * (bw + gap), y2: hy, stroke: C.line, "stroke-width": 1 }, g);
      for (i = 0; i < 9; i++) TX(g, hx + i * (bw + gap) + bw / 2, hy + 20, String(i * 20), { "text-anchor": "middle", "font-size": 12, fill: C.dim });
      var note1 = TX(g, 704, 166, "", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      var note2 = TX(g, 704, 188, "", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var e2 = ease(t * 1.3);
          hb.forEach(function (b, i) {
            b.setAttribute("fill", clamp(e2 * 9 - i * 0.5, 0, 1) > 0.5 ? (i === 4 ? C.teal : C.blue) : C.grey);
          });
          note1.textContent = t > 0.7 ? "magnitude-weighted," : "";
          note2.textContent = t > 0.7 ? "bilinear between bins" : "";
        }
      };
    });

  /* ---------- Scene 3: L2-Hys block normalization ---------- */
  step("Step 3-4: group cells into overlapping 16x16 blocks and contrast-normalize each (L2-Hys): divide by the block's energy, clip entries at 0.2, renormalize. Now sun and shadow give the SAME vector.",
    "Strong local contrast normalization in overlapping blocks",
    function (g) {
      var raw = [], norm = [];
      /* left: two raw vectors (sun tall, shadow short) */
      TX(g, 150, 130, "raw block vectors", { "font-size": 15, fill: C.sub });
      var sunH = [70, 120, 40, 25, 90, 30, 18, 12, 50, 22, 15, 9];
      var shaH = sunH.map(function (v) { return v * 0.33; });
      for (var i = 0; i < 12; i++) {
        raw.push(S("rect", { x: 70 + i * 22, y: 360 - sunH[i], width: 16, height: sunH[i], fill: C.blue, opacity: 0.85 }, g));
        raw.push(S("rect", { x: 70 + i * 22, y: 360 - shaH[i], width: 16, height: shaH[i], fill: C.grey }, g));
      }
      TX(g, 70, 388, "sunlit (blue) vs shadow (grey): 3x different lengths", { "font-size": 14, fill: C.dim });
      /* arrow + op */
      var op = TX(g, 430, 250, "÷ ‖v‖₂ , clip 0.2, renorm", { "text-anchor": "middle", "font-size": 19, fill: C.teal, "font-weight": 700 });
      S("line", { x1: 360, y1: 262, x2: 500, y2: 262, stroke: C.teal, "stroke-width": 2 }, g);
      S("path", { d: "M 500 262 l -10 -6 v 12 z", fill: C.teal }, g);
      /* right: normalized - both collapse to identical bars */
      TX(g, 640, 130, "after L2-Hys", { "font-size": 15, fill: C.sub });
      var nrm = [0.55, 0.9, 0.3, 0.2, 0.2, 0.2, 0.14, 0.1, 0.38, 0.17, 0.12, 0.08];
      for (i = 0; i < 12; i++) {
        norm.push(S("rect", { x: 560 + i * 22, y: 360 - nrm[i] * 90, width: 16, height: nrm[i] * 90, fill: C.teal }, g));
      }
      S("line", { x1: 552, y1: 360 - 90, x2: 830, y2: 360 - 90, stroke: C.red, "stroke-dasharray": "4 4" }, g);
      TX(g, 838, 360 - 86, "0.2 clip", { "font-size": 13, fill: C.red });
      var same = TX(g, 700, 400, "", { "text-anchor": "middle", "font-size": 17, fill: C.teal, "font-weight": 700 });
      return {
        update: function (t) {
          var e = clamp(ease((t - 0.25) * 1.5), 0, 1);
          for (var i = 0; i < 12; i++) {
            var h = sunH[i] + (nrm[i] * 90 - sunH[i]) * e;
            raw[i * 2].setAttribute("height", Math.max(0, h));
            raw[i * 2].setAttribute("y", 360 - h);
          }
          same.textContent = t > 0.75 ? "identical vectors - illumination gone" : "";
        }
      };
    });

  /* ---------- Scene 4: overlapping blocks stride 8 -> one SVM ---------- */
  step("Step 5-7: scan a 64x128 window with stride 8, so every cell sits in up to 4 overlapping blocks; concatenate all normalized blocks and train one linear SVM (C=0.01, hard-negative mining).",
    "Overlapping 2x2-cell blocks at stride 8 feed a linear SVM",
    function (g) {
      var rnd = mulberry32(4242);
      var wx = 80, wy = 110, ww = 200, wh = 320;
      S("rect", { x: wx, y: wy, width: ww, height: wh, fill: "#141a21", stroke: C.line, rx: 4 }, g);
      person(g, wx + ww / 2, wy + wh / 2, 250, C.sub);
      /* blocks: 2x2 cells of 16px -> 32px block, stride 8 */
      var blocks = [], hl = [];
      for (var by = 0; by < 7; by++) for (var bx = 0; bx < 4; bx++) {
        var x = wx + 12 + bx * 32, y = wy + 12 + by * 32;
        if (x + 32 > wx + ww - 4 || y + 32 > wy + wh - 4) continue;
        blocks.push(S("rect", { x: x, y: y, width: 32, height: 32, fill: "none", stroke: C.blue, "stroke-width": 1.2, opacity: 0.9 }, g));
        hl.push({ x: x, y: y });
      }
      TX(g, wx + ww / 2, wy + wh + 24, "blocks of 2x2 cells, stride 8", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      /* highlighted cell in 4 blocks */
      var cx0 = wx + 76, cy0 = wy + 140;
      var cellHi = S("rect", { x: cx0, y: cy0, width: 16, height: 16, fill: C.orange, opacity: 0 }, g);
      var four = [];
      for (var k = 0; k < 4; k++) {
        four.push(S("rect", {
          x: cx0 - 16 + (k % 2) * 16, y: cy0 - 16 + Math.floor(k / 2) * 16,
          width: 32, height: 32, fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0
        }, g));
      }
      /* vector strip */
      var vx = 340, vy = 130;
      TX(g, vx + 90, vy - 14, "concatenated vector (~3780 dims)", { "font-size": 15, fill: C.ink });
      var strip = [];
      for (var i = 0; i < 40; i++) {
        strip.push(S("rect", { x: vx + i * 4.5, y: vy, width: 3.5, height: 120, fill: C.blue, opacity: 0.8 }, g));
      }
      /* SVM node */
      var svx = 560, svy = 300;
      S("rect", { x: svx, y: svy, width: 200, height: 90, fill: "#182029", stroke: C.teal, "stroke-width": 2, rx: 10 }, g);
      TX(g, svx + 100, svy + 38, "linear SVM", { "text-anchor": "middle", "font-size": 20, "font-weight": 800, fill: C.teal });
      TX(g, svx + 100, svy + 66, "C = 0.01, SVMLight", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      S("line", { x1: 525, y1: svy + 45, x2: svx - 8, y2: svy + 45, stroke: C.teal, "stroke-width": 2 }, g);
      S("path", { d: "M " + (svx - 2) + " " + (svy + 45) + " l -10 -6 v 12 z", fill: C.teal }, g);
      var out = TX(g, svx + 100, svy + 130, "", { "text-anchor": "middle", "font-size": 18, "font-weight": 700 });
      var hn = TX(g, svx + 100, svy - 30, "", { "text-anchor": "middle", "font-size": 15, fill: C.red });
      return {
        update: function (t) {
          cellHi.setAttribute("opacity", clamp(t * 5 - 2, 0, 1));
          four.forEach(function (f, i) { f.setAttribute("opacity", clamp(t * 5 - 3 - i * 0.4, 0, 1)); });
          out.textContent = t > 0.75 ? "person" : "";
          out.setAttribute("fill", t > 0.75 ? C.teal : "none");
          hn.textContent = t > 0.55 ? "+ hard negatives until 1e-4 FPPW" : "";
        }
      };
    });

  /* ---------- Scene 5: DET curves, an order of magnitude better ---------- */
  step("Step 8: detection error tradeoff on INRIA. At the 1e-4 false-positives-per-window operating point HOG misses ~10.4% vs ~32% for wavelets - and beats PCA-SIFT, which needs 80 of its 512 PCs to match.",
    "Miss rate vs false positives per window (log-log, INRIA test set)",
    function (g) {
      var px = 120, py = 120, pw = 640, ph = 260;
      S("rect", { x: px, y: py, width: pw, height: ph, fill: "#10151b", stroke: C.line, rx: 6 }, g);
      TX(g, px + pw / 2, py - 14, "miss rate vs FPPW (INRIA, Figure 3 right)", { "text-anchor": "middle", "font-size": 16, fill: C.ink });
      TX(g, px + pw / 2, py + ph + 46, "false positives per detection window (log)", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      TX(g, px - 16, py + ph / 2, "miss rate", { "font-size": 14, fill: C.dim, transform: "rotate(-90 " + (px - 16) + " " + (py + ph / 2) + ")", "text-anchor": "middle" });
      /* mapping: x log10 fppw in [-6,-1] -> [px+40, px+pw-20]; y miss 0.02..0.5 -> [py+ph-20, py+10] */
      function X(lx) { return px + 40 + (lx + 6) / 5 * (pw - 60); }
      function Y(m) { return py + ph - 20 - (m - 0.02) / 0.48 * (ph - 30); }
      for (var lx = -6; lx <= -1; lx++) {
        S("line", { x1: X(lx), y1: py + ph, x2: X(lx), y2: py + ph - 6, stroke: C.dim }, g);
        TX(g, X(lx), py + ph + 18, "1e" + lx, { "text-anchor": "middle", "font-size": 12, fill: C.dim });
      }
      /* 1e-4 line */
      S("line", { x1: X(-4), y1: py + 8, x2: X(-4), y2: py + ph - 8, stroke: C.red, "stroke-dasharray": "5 5", "stroke-width": 1.5 }, g);
      TX(g, X(-4) + 6, py + 22, "1e-4 FPPW", { "font-size": 13, fill: C.red });
      /* curves */
      var curves = [
        { name: "HOG", col: C.teal, pts: [[-6, 0.45], [-5, 0.3], [-4, 0.104], [-3, 0.06], [-2, 0.04], [-1, 0.03]], w: 3 },
        { name: "wavelet", col: C.red, pts: [[-6, 0.5], [-5, 0.42], [-4, 0.32], [-3, 0.22], [-2, 0.14], [-1, 0.1]], w: 2 },
        { name: "PCA-SIFT", col: C.orange, pts: [[-6, 0.5], [-5, 0.44], [-4, 0.36], [-3, 0.27], [-2, 0.18], [-1, 0.12]], w: 2 },
        { name: "shape ctx", col: C.purple, pts: [[-6, 0.5], [-5, 0.47], [-4, 0.4], [-3, 0.33], [-2, 0.25], [-1, 0.17]], w: 2 }
      ];
      curves.forEach(function (cv) {
        var d = cv.pts.map(function (p, i) { return (i ? "L" : "M") + " " + X(p[0]) + " " + Y(p[1]); }).join(" ");
        var path = S("path", { d: d, fill: "none", stroke: cv.col, "stroke-width": cv.w }, g);
        cv.path = path;
      });
      /* legend */
      curves.forEach(function (cv, i) {
        S("rect", { x: px + pw + 30, y: py + 16 + i * 26, width: 16, height: 5, fill: cv.col }, g);
        TX(g, px + pw + 54, py + 24 + i * 26, cv.name, { "font-size": 14, fill: C.sub });
      });
      var tag = TX(g, X(-4) + 6, Y(0.104) - 8, "10.4%", { "font-size": 18, "font-weight": 800, fill: C.teal });
      var tag2 = TX(g, X(-4) + 6, Y(0.32) - 8, "~32%", { "font-size": 16, "font-weight": 700, fill: C.red });
      return {
        update: function (t) {
          curves[0].path.setAttribute("stroke-width", 3 + 0.8 * Math.sin(t * 6.28));
          tag.setAttribute("opacity", clamp((t - 0.7) * 4, 0, 1));
          tag2.setAttribute("opacity", clamp((t - 0.8) * 4, 0, 1));
        }
      };
    });

  /* ---------- Scene 6: headline result ---------- */
  step("Headline: HOG + linear SVM detects people with 10.4% miss rate at 1e-4 FPPW using only 1805 training images and under 1 GB of RAM - over 10x fewer false positives than wavelets. Longuet-Higgins Prize, CVPR 2015.",
    "Dalal & Triggs, CVPR 2005 - the feature every detector used until 2014",
    function (g) {
      var rnd = mulberry32(9);
      TX(g, 480, 140, "HOG + linear SVM on INRIA", { "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: C.ink });
      TX(g, 480, 172, "1805 training images, 1 GB RAM, one round of hard-negative mining", { "text-anchor": "middle", "font-size": 16, fill: C.sub });
      /* mini detections strip */
      for (var i = 0; i < 6; i++) {
        var x = 150 + i * 115;
        S("rect", { x: x, y: 210, width: 90, height: 130, fill: "#141a21", stroke: C.line, rx: 4 }, g);
        person(g, x + 45, 275, 95, C.sub);
        S("rect", { x: x + 12, y: 222, width: 66, height: 106, fill: "none", stroke: C.teal, "stroke-width": 2, rx: 2 }, g);
      }
      TX(g, 480, 372, "teal = detector box", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      var counters = makeCounters(g, [
        { x: 140, c: C.teal, label: "INRIA training images" },
        { x: 380, c: C.teal, label: "miss rate @ 1e-4 FPPW" },
        { x: 620, c: C.orange, label: "fewer false positives" },
        { x: 850, c: C.purple, label: "Longuet-Higgins Prize" }
      ]);
      counters.set(["1805", "10.4%", ">10x", "2015"]);
      var scan = S("line", { x1: 140, y1: 205, x2: 140, y2: 345, stroke: C.teal, "stroke-width": 2, opacity: 0.7 }, g);
      return {
        update: function (t) {
          scan.setAttribute("x1", 140 + 690 * t);
          scan.setAttribute("x2", 140 + 690 * t);
        }
      };
    });

  /* ---------- engine: timing + mount ---------- */
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();

    var root = document.createElement("div");
    root.style.cssText = "position:relative;width:100%;max-width:960px;margin:0 auto;background:" + C.bg +
      ";border-radius:12px;overflow:hidden;font-family:'Segoe UI',system-ui,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);

    TX(svg, 40, 54, "Histograms of Oriented Gradients for Human Detection", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Dalal & Triggs, CVPR 2005 - Longuet-Higgins Prize 2015", { "font-size": 16, fill: C.sub });

    var scene = S("g", {}, svg);
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });

    /* nav */
    var nav = document.createElement("div");
    nav.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 16px 14px;background:" + C.bg + ";";
    root.appendChild(nav);
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:#182029;color:" + C.ink + ";border:1px solid " + C.line +
        ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      nav.appendChild(b);
      return b;
    }
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:13px;line-height:1.45;";
    var stepTx = document.createElement("div");
    stepTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    nav.appendChild(capTx);
    nav.appendChild(stepTx);

    var groups = STEPS.map(function () { return S("g", {}, scene); });
    var scenes = STEPS.map(function (s, i) { return s.build(groups[i]); });
    var idx = 0, t = 0, playing = true, last = null, raf = null;
    var playBtn = btn("Play", function () {
      playing = !playing;
      playBtn.textContent = playing ? "Pause" : "Play";
      if (playing) last = null;
    });
    btn("Prev", function () { idx = (idx - 1 + STEPS.length) % STEPS.length; t = 0; last = null; render(); });
    btn("Next", function () { idx = (idx + 1) % STEPS.length; t = 0; last = null; render(); });

    function render() {
      var s = STEPS[idx];
      for (var i = 0; i < groups.length; i++) groups[i].style.display = i === idx ? "" : "none";
      capTx.textContent = s.caption;
      footerTx.textContent = s.footer;
      stepTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      scenes[idx].update(0);
    }

    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!playing) { last = ts; return; }
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { idx = (idx + 1) % STEPS.length; t = 0; render(); }
      scenes[idx].update(clamp(t, 0, 1));
    }

    /* ?step=N opens paused on that step (1-based) */
    var m = /[?&]step=(\d+)/.exec(window.location.search);
    if (m) {
      idx = clamp(parseInt(m[1], 10) - 1, 0, STEPS.length - 1);
      playing = false; playBtn.textContent = "Play";
    }

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      if (raf) cancelAnimationFrame(raf);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();