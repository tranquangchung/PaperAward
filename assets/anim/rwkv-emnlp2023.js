/* rwkv-emnlp2023 — animated explainer for Peng et al. 2023,
 * "RWKV: Reinventing RNNs for the Transformer Era" (Findings of EMNLP 2023).
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/high-level-features-icml2012.js.
 * Usage: <script src="assets/anim/rwkv-emnlp2023.js"></script>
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the problem: quadratic past vs constant state ============ */
  step("Scene 1: softmax attention re-scores the whole past at every token — RWKV keeps two running vectors instead.",
    "Attention cells grow like T² per layer; the RWKV state is always 2 vectors per layer",
    function (g) {
      TX(g, 60, 128, "softmax attention: T × T score matrix per layer", { "font-size": 16, fill: C.red });
      TX(g, 560, 128, "RWKV: state (a, b), size never changes", { "font-size": 16, fill: C.teal });
      /* left: growing triangular grid, 8 tokens */
      var cells = [], i, r, c, x, y;
      for (r = 0; r < 8; r++) {
        for (c = 0; c <= r; c++) {
          x = 92 + c * 40; y = 170 + r * 26;
          cells.push({ n: S("rect", { x: x, y: y, width: 34, height: 20, rx: 3, fill: C.red, opacity: 0 }, g), row: r });
        }
      }
      var toks = [];
      for (i = 0; i < 8; i++) {
        toks.push(S("circle", { cx: 109 + i * 40, cy: 152, r: 7, fill: C.ink, opacity: 0 }, g));
      }
      TX(g, 430, 385, "cells = T(T+1)/2 →", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      /* right: fixed state box */
      S("rect", { x: 600, y: 165, width: 240, height: 130, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      S("rect", { x: 625, y: 195, width: 190, height: 26, rx: 5, fill: C.blue, opacity: 0.85 }, g);
      S("rect", { x: 625, y: 235, width: 190, height: 26, rx: 5, fill: C.orange, opacity: 0.85 }, g);
      TX(g, 720, 213, "numerator a", { "font-size": 15, fill: C.bg, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 720, 253, "denominator b", { "font-size": 15, fill: C.bg, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 720, 320, "update per token: O(1)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var pulse = S("rect", { x: 600, y: 165, width: 240, height: 130, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var ctr = makeCounters(g, [
        { x: 170, c: C.ink, label: "tokens seen" },
        { x: 480, c: C.red, label: "attention cells (growing)" },
        { x: 790, c: C.teal, label: "RWKV state vectors" }
      ]);
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.7, 0, 1));
          var row = Math.round(1 + p * 7); /* 1..8 rows revealed */
          for (var i = 0; i < cells.length; i++) {
            cells[i].n.setAttribute("opacity", cells[i].row < row ? 0.75 : 0);
          }
          for (var j = 0; j < toks.length; j++) toks[j].setAttribute("opacity", j < row + 1 ? 1 : 0);
          var pp = (t * 2.2) % 1;
          pulse.setAttribute("opacity", 0.6 * (1 - pp));
          pulse.setAttribute("stroke-width", 2 + 4 * pp);
          var cellsN = row * (row + 1) / 2;
          ctr.set([String(row + 1), String(cellsN), "2 — always"]);
        }
      };
    });

  /* ============ scene 2 — token shift ============ */
  step("Scene 2: token shift — every position mixes its own embedding with the previous token's, by a learned per-channel ratio.",
    "xs = μ·x(t) + (1−μ)·x(t−1); keys and values get their own mixes μk, μv",
    function (g) {
      /* two source circles */
      TX(g, 210, 112, "previous token", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var cPrev = S("circle", { cx: 210, cy: 165, r: 40, fill: C.blue, opacity: 0.9 }, g);
      var cCur = S("circle", { cx: 210, cy: 295, r: 40, fill: C.teal, opacity: 0.9 }, g);
      TX(g, 210, 171, "x(t−1)", { "font-size": 18, fill: C.bg, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 210, 301, "x(t)", { "font-size": 18, fill: C.bg, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 210, 362, "current token", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* mixer */
      S("path", { d: "M470 230 L560 180 L650 230 L560 280 Z", fill: C.grey, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 560, 226, "mix", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 560, 248, "μ learned", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var aPrev = S("path", { d: "M252 178 C340 190 400 205 462 222", fill: "none", stroke: C.blue, "stroke-width": 3, opacity: 0.8 }, g);
      var aCur = S("path", { d: "M252 282 C340 270 400 255 462 238", fill: "none", stroke: C.teal, "stroke-width": 3, opacity: 0.8 }, g);
      var aOut = S("path", { d: "M650 230 L740 230", fill: "none", stroke: C.purple, "stroke-width": 3 }, g);
      /* output box */
      var out = S("rect", { x: 748, y: 195, width: 150, height: 70, rx: 10, fill: C.purple, opacity: 0.25, stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, 823, 226, "xs", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 823, 248, "shifted vector", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      /* blend slider */
      var bx0 = 240, bx1 = 880, by = 380;
      S("line", { x1: bx0, y1: by, x2: bx1, y2: by, stroke: C.line, "stroke-width": 6, "stroke-linecap": "round" }, g);
      TX(g, bx0 - 12, by + 5, "x(t−1)", { "font-size": 15, fill: C.blue, "text-anchor": "end" });
      TX(g, bx1 + 12, by + 5, "x(t)", { "font-size": 15, fill: C.teal });
      var knob = S("circle", { cx: bx0, cy: by, r: 11, fill: C.purple, stroke: C.bg, "stroke-width": 2 }, g);
      var muTx = TX(g, 560, by - 18, "μ = 0.00", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      return {
        update: function (t) {
          /* mu sweeps 0 → 1 → settles at 0.72 */
          var p = ease(clamp(t * 1.6, 0, 1));
          var mu = p < 0.7 ? p / 0.7 : 1 - 0.28 * ease((p - 0.7) / 0.3);
          var kx = bx0 + mu * (bx1 - bx0);
          knob.setAttribute("cx", kx);
          muTx.textContent = "μ = " + mu.toFixed(2);
          /* circle sizes reflect weight */
          cPrev.setAttribute("r", 24 + 22 * (1 - mu));
          cCur.setAttribute("r", 24 + 22 * mu);
          aPrev.setAttribute("opacity", 0.25 + 0.6 * (1 - mu));
          aCur.setAttribute("opacity", 0.25 + 0.6 * mu);
          out.setAttribute("opacity", 0.2 + 0.5 * ease(clamp(t * 2 - 1, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — the WKV running average ============ */
  step("Scene 3: the WKV operator — a running, decay-weighted average. Old values shrink by e^(−w) each step; keys decide who counts.",
    "a = e^(−w)·a(prev) + e^k·v,  b = e^(−w)·b(prev) + e^k;  output = (a(prev) + e^(u+k)·v) / (b(prev) + e^(u+k))",
    function (g) {
      var V = [1, 2, 1.5, 3, 2, 4, 2.5, 5], LAM = 0.6, i;
      TX(g, 60, 128, "token values (bars) with decaying weight (ghost outlines)", { "font-size": 15, fill: C.sub });
      var baseY = 330, xs = [], vb = [], wb = [];
      for (i = 0; i < 8; i++) {
        xs.push(110 + i * 74);
        TX(g, xs[i], baseY + 24, "t−" + (8 - i), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        vb.push(S("rect", { x: xs[i] - 18, y: baseY, width: 36, height: 0, rx: 3, fill: C.blue, opacity: 0.9 }, g));
        wb.push(S("rect", { x: xs[i] - 18, y: baseY, width: 36, height: 0, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g));
      }
      /* meters for a and b */
      TX(g, 777, 150, "num a", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      S("rect", { x: 750, y: 160, width: 54, height: 190, rx: 6, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      var mA = S("rect", { x: 754, y: 346, width: 46, height: 0, rx: 4, fill: C.blue }, g);
      TX(g, 867, 150, "den b", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      S("rect", { x: 840, y: 160, width: 54, height: 190, rx: 6, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      var mB = S("rect", { x: 844, y: 346, width: 46, height: 0, rx: 4, fill: C.orange }, g);
      var outTx = TX(g, 800, 385, "state a/b = 0.00", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      /* cursor */
      var cur = S("line", { x1: 70, y1: 150, x2: 70, y2: 340, stroke: C.teal, "stroke-width": 2.5, opacity: 0.9 }, g);
      /* precompute states */
      var A = [0], B = [0], a = 0, b = 0;
      for (i = 0; i < 8; i++) {
        a = LAM * a + V[i]; b = LAM * b + 1;
        A.push(a); B.push(b);
      }
      var AMAX = 10, BMAX = 3;
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.35, 0, 1));
          var pos = p * 8; /* cursor advances through columns */
          var tc = Math.min(8, Math.floor(pos) + 1); /* tokens consumed */
          cur.setAttribute("x1", 70 + pos * 74);
          cur.setAttribute("x2", 70 + pos * 74);
          for (var j = 0; j < 8; j++) {
            var h = V[j] * 34;
            vb[j].setAttribute("height", j < tc ? h : 0);
            vb[j].setAttribute("y", baseY - (j < tc ? h : 0));
            /* ghost weight bar: e^{-λ·(tc - j)} for consumed tokens */
            if (j < tc) {
              var wgt = Math.pow(LAM, tc - 1 - j);
              var gh = h * wgt;
              wb[j].setAttribute("opacity", 0.85);
              wb[j].setAttribute("height", Math.max(2, gh));
              wb[j].setAttribute("y", baseY - Math.max(2, gh) - 6);
            } else {
              wb[j].setAttribute("opacity", 0);
            }
          }
          var av = A[tc], bv = B[tc];
          mA.setAttribute("height", clamp(av / AMAX, 0, 1) * 182);
          mA.setAttribute("y", 346 - clamp(av / AMAX, 0, 1) * 182);
          mB.setAttribute("height", clamp(bv / BMAX, 0, 1) * 182);
          mB.setAttribute("y", 346 - clamp(bv / BMAX, 0, 1) * 182);
          outTx.textContent = "state a/b = " + (av / bv).toFixed(2);
        }
      };
    });

  /* ============ scene 4 — two modes: parallel training, sequential decoding ============ */
  step("Scene 4: the same math runs two ways — one parallel matrix pass over the whole sequence in training, one token at a time at inference.",
    "Training: time-parallel (GPU-friendly). Inference: time-sequential with constant state — no KV cache",
    function (g) {
      TX(g, 60, 130, "TRAINING — time-parallel", { "font-size": 17, fill: C.teal, "font-weight": 700 });
      var chips = [], i;
      for (i = 0; i < 8; i++) {
        chips.push(S("rect", { x: 110 + i * 62, y: 150, width: 48, height: 28, rx: 6, fill: C.grey, stroke: C.line, "stroke-width": 1.5 }, g));
        TX(g, 134 + i * 62, 169, "x" + (i + 1), { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      var blk = S("rect", { x: 105, y: 196, width: 500, height: 52, rx: 8, fill: C.blue, opacity: 0.2, stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 355, 227, "WKV as masked matrix product — all 8 tokens at once", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      var glow = S("rect", { x: 105, y: 196, width: 500, height: 52, rx: 8, fill: C.teal, opacity: 0 }, g);
      /* right panel: mini legend */
      TX(g, 660, 165, "one pass,", { "font-size": 16, fill: C.sub });
      TX(g, 660, 187, "no per-token loop", { "font-size": 16, fill: C.sub });
      TX(g, 660, 225, "GPU sees plain", { "font-size": 16, fill: C.sub });
      TX(g, 660, 247, "matrix multiplies", { "font-size": 16, fill: C.sub });
      /* bottom: inference loop */
      S("line", { x1: 60, y1: 280, x2: 900, y2: 280, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 60, 312, "INFERENCE — time-sequential", { "font-size": 17, fill: C.orange, "font-weight": 700 });
      var tok = S("rect", { x: 110, y: 330, width: 120, height: 40, rx: 8, fill: C.grey, stroke: C.orange, "stroke-width": 2 }, g);
      var tokTx = TX(g, 170, 355, "token 1", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      S("path", { d: "M235 350 L295 350", stroke: C.sub, "stroke-width": 2.5, fill: "none", "marker-end": "" }, g);
      S("rect", { x: 300, y: 325, width: 150, height: 50, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 375, 348, "RWKV cell", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 375, 366, "update (a, b)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      S("path", { d: "M455 350 L515 350", stroke: C.sub, "stroke-width": 2.5, fill: "none" }, g);
      S("rect", { x: 520, y: 325, width: 120, height: 50, rx: 8, fill: C.blue, opacity: 0.25, stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 580, 355, "state (a, b)", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      /* loop-back arrow */
      S("path", { d: "M580 380 L580 402 L170 402 L170 375", fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      TX(g, 375, 396, "next token — same O(1) update", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      TX(g, 700, 340, "no cache growth:", { "font-size": 15, fill: C.sub });
      TX(g, 700, 362, "state size is fixed", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "training pass" },
        { x: 500, c: C.orange, label: "inference work / token" },
        { x: 800, c: C.blue, label: "stored state" }
      ]);
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.8, 0, 1));
          glow.setAttribute("opacity", 0.25 * Math.sin(p * Math.PI));
          for (var i = 0; i < chips.length; i++) {
            chips[i].setAttribute("fill", p > i / 9 ? C.blue : C.grey);
            chips[i].setAttribute("opacity", p > i / 9 ? 0.55 : 1);
          }
          var q = ((t * 2.4) % 1);
          var stepN = 1 + Math.floor(q * 8);
          tokTx.textContent = "token " + stepN;
          ctr.set(["all T at once", "O(1)", "2 vectors"]);
        }
      };
    });

  /* ============ scene 5 — learned time decays ============ */
  step("Scene 5: the model learns how fast each layer forgets — early layers are local, late layers hold long memory (Figure 10).",
    "Retention e^(−w·d) per layer of RWKV-169M: steep curves process locally, flat curves remember far",
    function (g) {
      TX(g, 60, 130, "retention e^(−w·d) vs distance d (tokens)", { "font-size": 16, fill: C.sub });
      var X0 = 130, X1 = 860, Y0 = 390, Y1 = 160, DMAX = 16;
      S("line", { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: X0, y1: Y0, x2: X0, y2: Y1, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, (X0 + X1) / 2, Y0 + 42, "distance d (tokens) →", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      for (var d = 0; d <= DMAX; d += 4) {
        TX(g, X0 + d / DMAX * (X1 - X0), Y0 + 18, String(d), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, X0 - 10, Y1 + 6, "1", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      TX(g, X0 - 10, Y0 + 4, "0", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      function pathFor(lam) {
        var pts = [], i;
        for (i = 0; i <= 40; i++) {
          var dd = i / 40 * DMAX;
          var ret = Math.exp(-lam * dd);
          pts.push([X0 + dd / DMAX * (X1 - X0), Y0 - ret * (Y0 - Y1)]);
        }
        return pts;
      }
      var curves = [
        { lam: 2.4, color: C.red, label: "early layers: ≈0 fast → local processing" },
        { lam: 0.7, color: C.orange, label: "middle layers" },
        { lam: 0.1, color: C.teal, label: "late layers: ≈1 slow → long memory" }
      ];
      var paths = [], labels = [];
      for (var ci = 0; ci < curves.length; ci++) {
        var el = S("path", { d: "", fill: "none", stroke: curves[ci].color, "stroke-width": 3 }, g);
        paths.push({ pts: pathFor(curves[ci].lam), el: el });
        labels.push(TX(g, X1 - 6, Y1 + 20 + ci * 22, curves[ci].label,
          { "font-size": 14, fill: curves[ci].color, "text-anchor": "end", opacity: 0 }));
      }
      function dOf(pts, upto) {
        var n = Math.max(2, Math.round(upto * pts.length)), d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1), i;
        for (i = 1; i < n; i++) d += " L" + pts[i][0].toFixed(1) + " " + pts[i][1].toFixed(1);
        return d;
      }
      return {
        update: function (t) {
          for (var i = 0; i < paths.length; i++) {
            var p = ease(clamp(t * 2.2 - i * 0.35, 0, 1));
            paths[i].el.setAttribute("d", p > 0.01 ? dOf(paths[i].pts, p) : "");
            labels[i].setAttribute("opacity", p > 0.95 ? 1 : 0);
          }
        }
      };
    });

  /* ============ scene 6 — scaling laws ============ */
  step("Scene 6: 45 models of varied size fit a straight log-log line — RWKV scales like a Transformer (r² = 0.994).",
    "Test loss vs training FLOPs, log-log; dashed segment = one-order-of-magnitude extrapolation (r² = 0.875)",
    function (g) {
      var rnd = mulberry32(23051304);
      TX(g, 60, 130, "test loss ↓  vs  training FLOPs →  (log-log)", { "font-size": 16, fill: C.sub });
      var X0 = 140, X1 = 850, Y0 = 390, Y1 = 165;
      S("line", { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: X0, y1: Y0, x2: X0, y2: Y1, stroke: C.line, "stroke-width": 1.5 }, g);
      /* points along a descending line with noise; last 4 are the extrapolation */
      var pts = [], i;
      for (i = 0; i < 18; i++) {
        var xn = i / 17;
        var yn = 0.12 + 0.72 * xn + (rnd() - 0.5) * 0.07;
        pts.push([X0 + 20 + xn * (X1 - X0 - 40), Y1 + 10 + yn * (Y0 - Y1 - 20), i >= 14]);
      }
      var dots = [];
      for (i = 0; i < pts.length; i++) {
        dots.push(S("circle", { cx: pts[i][0], cy: pts[i][1], r: 5, fill: pts[i][2] ? C.orange : C.blue, opacity: 0 }, g));
      }
      var trend = S("line", { x1: pts[0][0], y1: pts[0][1], x2: pts[0][0], y2: pts[0][1], stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      var extrap = S("line", { x1: pts[13][0], y1: pts[13][1], x2: pts[13][0], y2: pts[13][1], stroke: C.orange, "stroke-width": 2.5, "stroke-dasharray": "7 6", opacity: 0 }, g);
      var badge = TX(g, 700, 195, "r² = 0.994", { "font-size": 22, fill: C.teal, "font-weight": 800, opacity: 0 });
      var badge2 = TX(g, 700, 222, "extrapolation r² = 0.875", { "font-size": 14, fill: C.orange, opacity: 0 });
      TX(g, 160, 190, "169M", { "font-size": 13, fill: C.dim });
      TX(g, 800, 370, "14B", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "models trained" },
        { x: 500, c: C.teal, label: "log-log fit r²" },
        { x: 790, c: C.orange, label: "parameter range" }
      ]);
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.7, 0, 1));
          var n = Math.round(p * pts.length);
          for (var i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", i < n ? 0.9 : 0);
          var tl = clamp((t - 0.55) * 2.6, 0, 1);
          trend.setAttribute("opacity", tl > 0 ? 0.9 : 0);
          trend.setAttribute("x2", pts[0][0] + ease(tl) * (pts[13][0] - pts[0][0]));
          trend.setAttribute("y2", pts[0][1] + ease(tl) * (pts[13][1] - pts[0][1]));
          var el = clamp((t - 0.75) * 3.2, 0, 1);
          extrap.setAttribute("opacity", el > 0 ? 0.9 : 0);
          extrap.setAttribute("x2", pts[13][0] + ease(el) * (pts[17][0] - pts[13][0]));
          extrap.setAttribute("y2", pts[13][1] + ease(el) * (pts[17][1] - pts[13][1]));
          badge.setAttribute("opacity", clamp((t - 0.7) * 4, 0, 1));
          badge2.setAttribute("opacity", clamp((t - 0.85) * 5, 0, 1));
          ctr.set([String(Math.max(1, Math.round(p * 45))), tl > 0.9 ? "0.994" : "…", "0.1B → 14B"]);
        }
      };
    });

  /* ============ scene 7 — headline: linear generation time ============ */
  step("Scene 7: the payoff — generating 1,000 tokens takes linear time for RWKV while quadratic-attention models curve upward (Figure 7).",
    "Constant state per token ⇒ no re-scoring the past; open weights from 0.1B to 14B parameters",
    function (g) {
      TX(g, 60, 130, "cumulative generation time vs tokens generated", { "font-size": 16, fill: C.sub });
      var X0 = 140, X1 = 850, Y0 = 390, Y1 = 170;
      S("line", { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: X0, y1: Y0, x2: X0, y2: Y1, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, X0 - 12, Y1 + 8, "time", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      function qp(xn) { return Y0 - 40 - xn * xn * (Y0 - Y1 - 60); }   /* quadratic ends high */
      function lp(xn) { return Y0 - 20 - xn * (Y0 - Y1 - 120); }        /* linear ends lower */
      var quad = S("path", { d: "", fill: "none", stroke: C.red, "stroke-width": 3 }, g);
      var lin = S("path", { d: "", fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var lq = TX(g, X1 - 4, qp(1) - 10, "softmax attention — quadratic", { "font-size": 14, fill: C.red, "text-anchor": "end", opacity: 0 });
      var ll = TX(g, X1 - 4, lp(1) + 22, "RWKV — linear", { "font-size": 14, fill: C.teal, "text-anchor": "end", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 190, c: C.teal, label: "scaling-law fit r²" },
        { x: 480, c: C.blue, label: "Pile tokens, 1 epoch" },
        { x: 770, c: C.orange, label: "largest dense RNN" }
      ]);
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.5, 0, 1));
          var n = Math.max(2, Math.round(p * 60)), d1 = "M" + X0 + " " + lp(0).toFixed(1), d2 = "M" + X0 + " " + qp(0).toFixed(1), i, xn;
          for (i = 1; i <= n; i++) {
            xn = i / 60;
            d1 += " L" + (X0 + xn * (X1 - X0)).toFixed(1) + " " + lp(xn).toFixed(1);
            d2 += " L" + (X0 + xn * (X1 - X0)).toFixed(1) + " " + qp(xn).toFixed(1);
          }
          lin.setAttribute("d", d1);
          quad.setAttribute("d", d2);
          lq.setAttribute("opacity", p > 0.9 ? 1 : 0);
          ll.setAttribute("opacity", p > 0.9 ? 1 : 0);
          ctr.set([p > 0.6 ? "0.994" : "…", "330B", p > 0.8 ? "14B params" : "…"]);
        }
      };
    });

  /* ============ mount ============ */
  var DUR = 2800, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "RWKV: Reinventing RNNs for the Transformer Era", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Peng et al., Findings of EMNLP 2023 — attention rewritten as a two-vector recurrence, trained to 14B parameters.",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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