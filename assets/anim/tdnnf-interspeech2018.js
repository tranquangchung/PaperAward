/* TDNN-F: Semi-Orthogonal Low-Rank Matrix Factorization for Deep Neural Networks
 * (Povey, Cheng, Wang, Li, Xu, Yarmohammadi, Khudanpur - Interspeech 2018).
 * Splits each TDNN layer's big weight matrix into a semi-orthogonal input-side
 * factor M times a small free factor A through a 256-unit bottleneck: 80M -> 20M
 * params, 211s -> 154s training, and 8.7/12.7/15.1 Switchboard test WER with
 * 23M params at RTF 0.45 - better than BLSTM and TDNN-LSTM at a fraction of cost.
 * Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/tdnnf-interspeech2018.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* arrow: line from (x1,y1) to (x2,y2) with a small head at the end */
  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < defs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  function DOT(parent, x, y, r, color, ring) {
    var c = S("circle", { cx: x, cy: y, r: r, fill: color }, parent);
    if (ring) S("circle", { cx: x, cy: y, r: r + 4, fill: "none", stroke: color, "stroke-width": 1.5 }, parent);
    return c;
  }

  /* deterministic PRNG so every render shows the same values */
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — dense vs factorized layer ============ */
  step("A standard TDNN layer is one dense 700x2100 matrix: 1.47M parameters. TDNN-F splits it into two thin matrices through a 250-unit bottleneck - 700x250 plus 250x2100 - and the parameter count drops 2.1-fold at this size.",
    "One dense block vs two thin blocks: 1.47M -> 0.70M params per layer.",
    function (g) {
      var els = [];
      /* left panel: standard layer */
      els.push(TX(g, 80, 122, "STANDARD LAYER (Fig. 1)", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 80, 176, "input", { "font-size": 13, fill: C.ink }));
      els.push(TX(g, 80, 194, "2100-dim", { "font-size": 12, fill: C.dim }));
      els.push(S("rect", { x: 170, y: 140, width: 96, height: 96, rx: 6, fill: "#1a222c", stroke: C.line }, g));
      els.push(S("line", { x1: 202, y1: 140, x2: 202, y2: 236, stroke: C.line, opacity: 0.7 }, g));
      els.push(S("line", { x1: 234, y1: 140, x2: 234, y2: 236, stroke: C.line, opacity: 0.7 }, g));
      els.push(S("line", { x1: 170, y1: 172, x2: 266, y2: 172, stroke: C.line, opacity: 0.7 }, g));
      els.push(S("line", { x1: 170, y1: 204, x2: 266, y2: 204, stroke: C.line, opacity: 0.7 }, g));
      els.push.apply(els, ARW(g, 132, 188, 162, 188, C.sub));
      els.push(TX(g, 300, 176, "output", { "font-size": 13, fill: C.ink }));
      els.push(TX(g, 300, 194, "700-dim", { "font-size": 12, fill: C.dim }));
      els.push.apply(els, ARW(g, 274, 188, 292, 188, C.sub));
      els.push(TX(g, 218, 262, "dense 700 x 2100", { "font-size": 13, "text-anchor": "middle" }));
      els.push(TX(g, 218, 286, "1.47M params / layer", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle" }));
      /* right panel: factorized layer */
      els.push(TX(g, 520, 122, "FACTORIZED LAYER (Fig. 2)", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 520, 176, "input", { "font-size": 13, fill: C.ink }));
      els.push(TX(g, 520, 194, "2100-dim", { "font-size": 12, fill: C.dim }));
      els.push.apply(els, ARW(g, 580, 188, 608, 188, C.sub));
      els.push(TX(g, 629, 140, "M", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 }));
      els.push(S("rect", { x: 616, y: 148, width: 26, height: 80, fill: "#12312a", stroke: C.teal }, g));
      els.push.apply(els, ARW(g, 650, 188, 678, 188, C.sub));
      els.push(TX(g, 697, 160, "250", { "font-size": 12, fill: C.blue, "text-anchor": "middle" }));
      els.push(S("rect", { x: 686, y: 170, width: 22, height: 36, fill: "#20304a", stroke: C.blue }, g));
      els.push.apply(els, ARW(g, 716, 188, 728, 188, C.sub));
      els.push(TX(g, 756, 144, "A", { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }));
      els.push(S("rect", { x: 734, y: 152, width: 44, height: 72, fill: "#1a222c", stroke: C.line }, g));
      els.push.apply(els, ARW(g, 786, 188, 804, 188, C.sub));
      els.push(TX(g, 812, 176, "output", { "font-size": 13, fill: C.ink }));
      els.push(TX(g, 812, 194, "700-dim", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 690, 262, "M (250x2100, semi-orthogonal) then A (700x250, free)", { "font-size": 13, "text-anchor": "middle" }));
      els.push(TX(g, 690, 286, "0.70M params / layer - half", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 480, 330, "Same input and output shapes; everything in between squeezes through a 250-unit bottleneck.", { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
      var pulse = DOT(g, 580, 188, 5, C.teal, false);
      return {
        update: function (t) {
          var e = ease(t);
          pulse.setAttribute("cx", (580 + (790 - 580) * e).toFixed(1));
        }
      };
    });

  /* ============ scene 2 — the squeeze (11 factorized layers) ============ */
  step("Eleven factorized layers with 1536 hidden units through a 256-unit bottleneck: 20M parameters instead of 80M, and 154s of training instead of 211s on Switchboard - with WER shown in the next steps.",
    "80M -> 20M params, 211s -> 154s training (Table 1, 1536-hidden configs).",
    function (g) {
      var els = [];
      els.push(TX(g, 80, 122, "THE SQUEEZE - 11 FACTORIZED LAYERS (Table 1)", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      /* flow blocks, all centered on y=188 */
      els.push(S("rect", { x: 100, y: 140, width: 60, height: 96, rx: 4, fill: "#1a222c", stroke: C.line }, g));
      els.push(S("rect", { x: 220, y: 160, width: 26, height: 56, fill: "#12312a", stroke: C.teal }, g));
      els.push(S("rect", { x: 306, y: 170, width: 22, height: 36, fill: "#20304a", stroke: C.blue }, g));
      els.push(S("rect", { x: 388, y: 160, width: 44, height: 56, fill: "#1a222c", stroke: C.line }, g));
      els.push(S("rect", { x: 492, y: 140, width: 60, height: 96, rx: 4, fill: "#1a222c", stroke: C.line }, g));
      els.push.apply(els, ARW(g, 168, 188, 212, 188, C.sub));
      els.push.apply(els, ARW(g, 254, 188, 298, 188, C.sub));
      els.push.apply(els, ARW(g, 336, 188, 380, 188, C.sub));
      els.push.apply(els, ARW(g, 440, 188, 484, 188, C.sub));
      var names = ["input", "M semi-orth", "bottleneck", "A free", "hidden"];
      var dims = ["2100", "256x2100", "256", "1536x256", "1536"];
      var cxs = [130, 233, 317, 410, 522], k;
      for (k = 0; k < 5; k++) {
        els.push(TX(g, cxs[k], 256, names[k], { "font-size": 12, fill: C.ink, "text-anchor": "middle" }));
        els.push(TX(g, cxs[k], 276, dims[k], { "font-size": 11, fill: C.dim, "text-anchor": "middle" }));
      }
      els.push(TX(g, 80, 316, "Eleven layers, one shared bottleneck size. Only the hidden width changed: 700 -> 1280 or 1536.", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 342, "Wider hidden layers help accuracy; the bottleneck keeps the total parameter count down.", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 368, "Factorized (1536-256): 20M params vs 80M for the plain 1536-hidden TDNN (Table 1).", { "font-size": 14, fill: C.ink }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.red, label: "model params (M)" },
        { x: 660, c: C.teal, label: "train time (s)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([String(Math.round(80 + (20 - 80) * e)), String(Math.round(211 + (154 - 211) * e))]);
        }
      };
    });

  /* ============ scene 3 — semi-orthogonal projection ============ */
  step("The input-side factor M is repeatedly projected toward orthonormal rows: M <- M - 1/2 (MM^T - I) M, every 4 SGD steps at 1/8 learning rate. The error converges quadratically - a handful of projections is enough.",
    "Projection every 4 SGD steps; quadratic convergence keeps deep stacks stable.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "SEMI-ORTHOGONAL PROJECTION", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 80, 166, "M  <-  M - (1/2) (M M^T - I) M", { "font-size": 22, "font-weight": 700, fill: C.ink, "font-family": "ui-monospace,Menlo,Consolas,monospace" }));
      /* convergence chart */
      els.push(S("line", { x1: 90, y1: 210, x2: 90, y2: 360, stroke: C.line }, g));
      els.push(S("line", { x1: 90, y1: 360, x2: 436, y2: 360, stroke: C.line }, g));
      els.push(TX(g, 98, 204, "orthonormality error", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 386, 380, "projections", { "font-size": 12, fill: C.dim }));
      var dx = [110, 210, 310, 410], dy = [352, 306, 254, 222];
      var segs = [], dots = [];
      for (k = 0; k < 3; k++) {
        segs.push(S("line", { x1: dx[k], y1: dy[k], x2: dx[k], y2: dy[k], stroke: C.teal, "stroke-width": 2 }, g));
      }
      for (k = 0; k < 4; k++) dots.push(DOT(g, dx[k], dy[k], 5, C.teal, false));
      els.push(TX(g, 100, 404, "Error converges quadratically - each projection squares it.", { "font-size": 13, fill: C.sub }));
      /* right explanation */
      var rtx = S("g", { opacity: 0 }, g);
      TX(rtx, 490, 210, "Keep the input-side factor M close to orthonormal:", { "font-size": 14, fill: C.ink });
      TX(rtx, 490, 232, "its 256 rows stay unit-norm and mutually orthogonal.", { "font-size": 14, fill: C.sub });
      TX(rtx, 490, 266, "Applied every 4 SGD steps, at 1/8 the learning rate,", { "font-size": 14, fill: C.sub });
      TX(rtx, 490, 288, "so ordinary SGD barely disturbs it in between.", { "font-size": 14, fill: C.sub });
      TX(rtx, 490, 322, "Glorot-initialized M is far from orthonormal at first;", { "font-size": 14, fill: C.sub });
      TX(rtx, 490, 344, "the projections pull it in - and converge fast.", { "font-size": 14, fill: C.sub });
      TX(rtx, 490, 378, "Unconstrained low-rank stacks are hard to train;", { "font-size": 14, fill: C.sub });
      TX(rtx, 490, 400, "this constraint is what makes deep TDNN-Fs stable.", { "font-size": 14, fill: C.sub });
      for (k = 0; k < 8; k++) els.push(rtx.childNodes[k]);
      return {
        update: function (t) {
          var e = ease(t), p = e * 3, f;
          for (k = 0; k < 3; k++) {
            f = clamp(p - k, 0, 1);
            segs[k].setAttribute("x2", (dx[k] + (dx[k + 1] - dx[k]) * f).toFixed(1));
            segs[k].setAttribute("y2", (dy[k] + (dy[k + 1] - dy[k]) * f).toFixed(1));
          }
          for (k = 0; k < 4; k++) dots[k].setAttribute("opacity", p >= k ? 1 : 0.15);
          rtx.setAttribute("opacity", e.toFixed(2));
        }
      };
    });

  /* ============ scene 4 — the full recipe ============ */
  step("Four extra ingredients complete TDNN-F: a floating alpha so l2 actually regularizes, 3-stage splicing through two bottlenecks, time-shared dropout with one scale per hidden unit per utterance, and skip connections between bottleneck layers.",
    "Floating alpha, 3-stage splicing, time-shared dropout, bottleneck skips.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "THE FULL RECIPE - FOUR EXTRA INGREDIENTS", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      var igs = [];
      var items = [
        { y: 150, color: C.teal, title: "Floating alpha",
          d: [172, "alpha = sqrt( tr(P P^T) / tr(P) ), where P = M M^T. BatchNorm + ReLU stop l2",
              190, "from truly shrinking weights, so alpha floats - recomputed at each projection."] },
        { y: 226, color: C.blue, title: "3-stage splicing",
          d: [248, "Widen the input context: 1280 -> 256 -> 256 -> 1280 across two bottlenecks. +0.2-0.3% absolute WER."] },
        { y: 302, color: C.orange, title: "Time-shared dropout",
          d: [324, "One dropout scale per utterance, uniform in [1 - 2a, 1 + 2a]; a ramps 0 -> 0.5 -> 0; after ReLU + BatchNorm."] },
        { y: 378, color: C.red, title: "Bottleneck skips",
          d: [400, "Concatenate up to 3 recent non-consecutive bottleneck outputs (small to large)."] }
      ];
      for (k = 0; k < 4; k++) {
        var it = items[k], ig = S("g", { opacity: 0 }, g);
        S("rect", { x: 80, y: it.y - 9, width: 10, height: 10, fill: it.color }, ig);
        TX(ig, 100, it.y, it.title, { "font-size": 15, "font-weight": 700, fill: C.ink });
        for (var m = 1; m < it.d.length; m += 2) TX(ig, 100, it.d[m - 1], it.d[m], { "font-size": 13, fill: C.sub });
        igs.push(ig);
        els.push(ig);
      }
      return {
        update: function (t) {
          for (var k = 0; k < 4; k++) igs[k].setAttribute("opacity", clamp((t - 0.15 * k) * 5, 0, 1).toFixed(2));
        }
      };
    });

  /* ============ scene 5 — ablation bars (Table 1) ============ */
  step("Table 1, Switchboard eval WER: plain factorization costs 0.2 points, but the semi-orthogonal constraint and time-shared dropout more than pay it back - the final system beats the l2-tuned 1536 baseline by 0.7.",
    "Semi-orthogonal constraint is the single biggest win: 17.0 -> 16.0 eval WER.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "ABLATION ON SWITCHBOARD (Table 1)", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 80, 150, "Eval WER (%), lower is better - each row builds on the row above it.", { "font-size": 14, fill: C.sub }));
      els.push(S("line", { x1: 110, y1: 370, x2: 880, y2: 370, stroke: C.line }, g));
      var vals = [17.2, 16.6, 17.4, 17.0, 16.0, 15.9];
      var cols = [C.dim, C.dim, C.blue, C.blue, C.teal, C.teal];
      var n1 = ["Baseline", "Baseline", "Factorized", "Factorized", "+ semi-orth", "+ dropout"];
      var n2 = ["(1536)", "+ l2", "(1536-256)", "+ l2", "", ""];
      var scale = 180 / 19, bars = [], vls = [];
      for (k = 0; k < 6; k++) {
        var x = 130 + k * 128;
        bars.push(S("rect", { x: x, y: 370, width: 92, height: 0, fill: cols[k] }, g));
        vls.push(TX(g, x + 46, 360, "0.0", { "font-size": 15, "font-weight": 700, fill: cols[k], "text-anchor": "middle" }));
        els.push(TX(g, x + 46, 394, n1[k], { "font-size": 11, fill: C.ink, "text-anchor": "middle" }));
        if (n2[k]) els.push(TX(g, x + 46, 410, n2[k], { "font-size": 11, fill: C.sub, "text-anchor": "middle" }));
      }
      els.push(TX(g, 80, 440, "Factorizing alone costs a little; the semi-orthogonal constraint (-1.0) and dropout pay it back with interest.", { "font-size": 13, fill: C.sub }));
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < 6; k++) {
            var h = vals[k] * scale * e;
            bars[k].setAttribute("height", h.toFixed(1));
            bars[k].setAttribute("y", (370 - h).toFixed(1));
            vls[k].textContent = (vals[k] * e).toFixed(1);
            vls[k].setAttribute("y", (370 - h - 10).toFixed(1));
          }
        }
      };
    });

  /* ============ scene 6 — headline (Table 2) ============ */
  step("Table 2, Switchboard test WER: TDNN-F hits 8.7 / 12.7 / 15.1 (Eval2000-SWBD / Eval2000 Total / RT03) with 23M parameters at RTF 0.45 - better than BLSTM and the TDNN-LSTM hybrid at a fraction of the cost.",
    "TDNN-F: best Switchboard WER, RTF 0.45 vs 1.26 for the TDNN-LSTM hybrid.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "SWITCHBOARD TEST WER (%) - Table 2", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 80, 150, "LF-MMI trained, 3-fold speed-perturbed data. Lower is better.", { "font-size": 14, fill: C.sub }));
      els.push(S("line", { x1: 120, y1: 360, x2: 880, y2: 360, stroke: C.line }, g));
      var vals = [15.1, 15.6, 16.0, 17.5];
      var cols = [C.teal, C.blue, C.orange, C.dim];
      var names = ["TDNN-F", "TDNN-LSTM", "BLSTM", "TDNN"];
      var pars = ["23M params", "40M params", "41M params", "19M params"];
      var rtfs = ["RTF 0.45", "RTF 1.26", "RTF 1.77", "RTF 0.36"];
      var scale = 160 / 19, bars = [], vls = [];
      for (k = 0; k < 4; k++) {
        var x = 160 + k * 190;
        bars.push(S("rect", { x: x, y: 360, width: 120, height: 0, fill: cols[k] }, g));
        vls.push(TX(g, x + 60, 350, "0.0", { "font-size": 24, "font-weight": 800, fill: cols[k], "text-anchor": "middle" }));
        els.push(TX(g, x + 60, 384, names[k], { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
        els.push(TX(g, x + 60, 402, pars[k], { "font-size": 12, fill: C.sub, "text-anchor": "middle" }));
        els.push(TX(g, x + 60, 420, rtfs[k], { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      }
      els.push(TX(g, 80, 448, "TDNN-F: best WER at roughly a third of the LSTM hybrid's runtime.", { "font-size": 13, fill: C.sub }));
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < 4; k++) {
            var h = vals[k] * scale * e;
            bars[k].setAttribute("height", h.toFixed(1));
            bars[k].setAttribute("y", (360 - h).toFixed(1));
            vls[k].textContent = (vals[k] * e).toFixed(1);
            vls[k].setAttribute("y", (360 - h - 12).toFixed(1));
          }
        }
      };
    });

  /* ============ engine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" });
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "TDNN-F: semi-orthogonal low-rank TDNNs", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Povey et al. (Interspeech 2018): small factorized layers that beat LSTMs on Switchboard.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      var api = st.build(g);
      return { st: st, g: g, api: api };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var bPrev = document.createElement("button"); bPrev.textContent = "Prev"; bPrev.style.cssText = btnCss;
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause"; bPlay.style.cssText = btnCss;
    var bNext = document.createElement("button"); bNext.textContent = "Next"; bNext.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;line-height:1.4;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);

    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = { idx: 0, t: 1, playing: false, last: 0, raf: 0 };

    function show(i) {
      for (var k = 0; k < scenes.length; k++) scenes[k].g.style.display = k === i ? "" : "none";
      scenes[i].api.update(1);
      footerTx.textContent = scenes[i].st.footer;
      capTx.textContent = scenes[i].st.caption;
      indTx.textContent = "step " + (i + 1) + " / " + scenes.length;
    }
    function goto(i) {
      state.idx = clamp(i, 0, scenes.length - 1);
      state.t = 1; state.playing = false; bPlay.textContent = "Play";
      if (state.raf) { cancelAnimationFrame(state.raf); state.raf = 0; }
      show(state.idx);
    }
    function tick(ts) {
      state.raf = requestAnimationFrame(tick);
      if (!state.last) state.last = ts;
      var dt = Math.min(64, ts - state.last); state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) {
          if (state.idx < scenes.length - 1) { state.idx++; state.t = 0; show(state.idx); }
          else { state.playing = false; bPlay.textContent = "Replay"; state.t = 1; }
        }
        scenes[state.idx].api.update(clamp(state.t, 0, 1));
      }
    }
    function play() {
      state.playing = true; bPlay.textContent = "Pause";
      if (!state.raf) { state.last = 0; state.raf = requestAnimationFrame(tick); }
    }
    bPrev.addEventListener("click", function () { goto(state.idx - 1); });
    bNext.addEventListener("click", function () { goto(state.idx + 1); });
    bPlay.addEventListener("click", function () {
      if (state.playing) { state.playing = false; bPlay.textContent = "Play"; }
      else { if (state.t >= 1) state.t = 0; if (state.idx === scenes.length - 1 && state.t >= 1) state.idx = 0; play(); show(state.idx); }
    });

    if (qStep >= 1 && qStep <= scenes.length) { state.idx = qStep - 1; state.t = 1; }
    show(state.idx);
    var prm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prm && !(qStep >= 1)) { state.t = 0; play(); scenes[state.idx].api.update(0); }

    el._pwaDestroy = function () {
      if (state.raf) cancelAnimationFrame(state.raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();