/* ICLR 2021 Performers (Choromanski et al.). FAVOR+: Fast Attention Via
 * positive Orthogonal Random features. Softmax attention is a softmax kernel;
 * a positive random feature map (Lemma 1) estimates it unbiasedly with
 * vanishing MSE as kernel values shrink, orthogonalization (Theorem 2) cuts
 * variance further, and reordering the products to Q'((K')ᵀV) removes the
 * L x L score matrix: O(L^2 d) -> O(L r d). Results: matches exact
 * Transformers on 36-layer TrEMBL, trains ImageNet64 at L=12288 and
 * TrEMBL-Concat at L=8192, beats the exact Transformer on protein BID test
 * (36.09 acc / 8.36 ppl). All numbers from the paper: Sec 4, Figs 1-7, Table 2.
 * Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/performers-iclr2021.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the quadratic wall ============ */
  step("Softmax attention compares every token with every other: an L-by-L score matrix, time O(L^2 d) and space O(L^2 + L d). Performer keeps the same model but reorders the products through random features, reaching O(L r d) time - enough to train protein models at L=1024, concatenated proteins at L=8192, and ImageNet64 at L=12288, where the exact model dies on a 16GB V100.",
    "Quadratic memory, not mathematics, caps sequence length (Figure 3).",
    function (g) {
      var els = [], i, r, c;
      els.push(S("rect", { x: 60, y: 118, width: 400, height: 176, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 80, 148, "Regular softmax attention", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      for (r = 0; r < 10; r++) for (c = 0; c < 10; c++) {
        els.push(S("rect", { x: 80 + c * 10, y: 166 + r * 10, width: 9, height: 9, rx: 1, fill: "#1a2430", stroke: C.line, opacity: 0 }, g));
      }
      els.push(TX(g, 200, 196, "L x L score matrix", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 200, 220, "time   O(L^2 d)", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 200, 244, "space   O(L^2 + L d)", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 200, 268, "every token vs every token", { "font-size": 12, fill: C.dim }));
      els.push(S("rect", { x: 500, y: 118, width: 400, height: 176, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 520, 148, "Performer: FAVOR+ linear attention", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(S("rect", { x: 520, y: 170, width: 64, height: 64, rx: 6, fill: "#10161d", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 552, 206, "Q'", { "font-size": 18, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 552, 226, "L x r", { "font-size": 11, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 600, 208, "x", { "font-size": 18, fill: C.sub, "text-anchor": "middle" }));
      els.push(S("rect", { x: 620, y: 170, width: 64, height: 64, rx: 6, fill: "#10161d", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 652, 202, "(K')ᵀV", { "font-size": 13, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 652, 222, "r x d", { "font-size": 11, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 700, 208, "x", { "font-size": 18, fill: C.sub, "text-anchor": "middle" }));
      els.push(S("rect", { x: 720, y: 170, width: 64, height: 64, rx: 6, fill: "#10161d", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 752, 206, "out", { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 752, 226, "L x d", { "font-size": 11, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 520, 268, "time O(L r d)   space O(L r + L d + r d)", { "font-size": 12.5, fill: C.sub }));
      els.push(TX(g, 520, 288, "the L x L matrix never forms", { "font-size": 12, fill: C.dim }));
      var chips = ["proteins  L = 1024", "TrEMBL-Concat  L = 8192", "ImageNet64  L = 12288"];
      for (i = 0; i < chips.length; i++) {
        var cx = 60 + i * 285;
        els.push(S("rect", { x: cx, y: 322, width: 270, height: 34, rx: 17, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, cx + 135, 344, chips[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      }
      els.push(TX(g, 480, 392, "Exact attention runs out of memory on a 16GB V100 at these lengths (Figure 3).", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" }));
      var ctr = makeCounters(g, [
        { x: 380, c: C.teal, label: "ImageNet64 tokens (exact OOMs)" },
        { x: 620, c: C.red, label: "V100 GPU memory wall" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["12288", "16GB"]);
        }
      };
    });

  /* ============ scene 2 — kernel factorization, reordered products ============ */
  step("Attention scores are a kernel: score(x,y) is an expectation of feature inner products. Factor the softmax kernel with m random features phi, then use associativity of matrix multiplication: contract keys with values into an r-by-d matrix first, and mix queries into it. The L-by-L score matrix is replaced by two cheap factors, and prefix sums keep causal attention equally linear.",
    "Reorder the products: Q'((K')ᵀV) in O(L r d) - the score matrix never forms (Figure 1).",
    function (g) {
      var els = [], i;
      els.push(TX(g, 60, 136, "Same output, reordered products - the score matrix never forms:", { "font-size": 14.5, "font-weight": 700, fill: C.ink }));
      els.push(S("rect", { x: 70, y: 160, width: 110, height: 110, rx: 6, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 125, 210, "A", { "font-size": 20, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 125, 234, "L x L", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 200, 222, "x", { "font-size": 20, fill: C.sub, "text-anchor": "middle" }));
      els.push(S("rect", { x: 220, y: 160, width: 110, height: 110, rx: 6, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 275, 210, "V", { "font-size": 20, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 275, 234, "L x d", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 195, 306, "AV   at   O(L^2 d)", { "font-size": 14, fill: C.red, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 350, 215, 410, 215, C.sub));
      els.push(S("rect", { x: 430, y: 160, width: 100, height: 110, rx: 6, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 480, 210, "Q'", { "font-size": 20, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 480, 234, "L x r", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 550, 222, "x", { "font-size": 20, fill: C.sub, "text-anchor": "middle" }));
      els.push(S("rect", { x: 570, y: 160, width: 110, height: 110, rx: 6, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 625, 210, "(K')ᵀV", { "font-size": 16, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 625, 234, "r x d", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push(S("rect", { x: 562, y: 152, width: 126, height: 126, rx: 8, fill: "none", stroke: C.teal, "stroke-dasharray": "5 4", opacity: 0 }, g));
      els.push(TX(g, 625, 300, "contract keys x values first", { "font-size": 12, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 700, 222, "x", { "font-size": 20, fill: C.sub, "text-anchor": "middle" }));
      els.push(S("rect", { x: 720, y: 160, width: 100, height: 110, rx: 6, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 770, 210, "out", { "font-size": 16, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 770, 234, "L x d", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 620, 330, "Q'((K')ᵀV)   at   O(L r d)", { "font-size": 14, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 60, 362, "Kernel view:  score(x,y) = E[ phi(x)ᵀ phi(y) ]  -  estimate it with m random features", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 60, 386, "Positive phi:  h(x) = exp(-||x||²/2),  f = exp  ->  features never negative;  prefix sums for causal", { "font-size": 13, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 380, c: C.red, label: "regular attention time" },
        { x: 620, c: C.teal, label: "Performer time" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["O(L^2 d)", "O(L r d)"]);
        }
      };
    });
  /* ============ scene 3 — positive beats trigonometric ============ */
  step("Lemma 2 gives exact MSEs. For the trigonometric sin/cos estimator the MSE carries a factor SM^-2: as kernel values approach zero the error explodes, negative features make normalization unstable, and PG-19 training hits NaNs. The positive exp-based estimator carries SM^2 instead: its error vanishes with the kernel value. Orthogonalizing the projections subtracts an explicit gap (Theorem 2), and Fig 4 confirms on L=4096, d=16.",
    "Lemma 2 + Theorem 2: positivity and orthogonality fix the trig failure (Figures 2, 4).",
    function (g) {
      var els = [], i;
      var bars = [
        { x: 140, h: 175, c: C.red, lab: "MSE ~ SM^-2", lc: C.red, name: "sin/cos features" },
        { x: 430, h: 30, c: C.teal, lab: "MSE ~ SM^2", lc: C.teal, name: "positive features" },
        { x: 720, h: 12, c: C.blue, lab: "less again", lc: C.blue, name: "+ orthogonal (Thm 2)" }
      ];
      els.push(TX(g, 60, 136, "As the kernel value SM -> 0, the two estimators diverge in opposite directions:", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(S("line", { x1: 100, y1: 360, x2: 860, y2: 360, stroke: C.line }, g));
      var rects = [];
      for (i = 0; i < bars.length; i++) {
        var b = bars[i];
        rects.push(S("rect", { x: b.x, y: 360, width: 90, height: 0, rx: 3, fill: b.c, opacity: 0.85 }, g));
        els.push(TX(g, b.x + 45, 0, b.lab, { "font-size": 13, fill: b.lc, "text-anchor": "middle", opacity: 0 }));
        els.push(TX(g, b.x + 45, 382, b.name, { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" }));
      }
      els.push(TX(g, 480, 402, "Schematic of MSE vs kernel value; Fig 4 measures it on L=4096, d=16, 15 samples.", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" }));
      var ctr = makeCounters(g, [
        { x: 380, c: C.teal, label: "orthogonal MSE, m=125 (Fig 4)" },
        { x: 620, c: C.red, label: "sin/cos MSE range (Fig 4)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          for (kk = 0; kk < rects.length; kk++) {
            var hh = bars[kk].h * clamp(e * 1.6 - kk * 0.09, 0, 1);
            rects[kk].setAttribute("height", hh);
            rects[kk].setAttribute("y", 360 - hh);
          }
          for (kk = 0; kk < bars.length; kk++) {
            var lab = els[2 + kk * 2];
            lab.setAttribute("y", 360 - bars[kk].h * clamp(e * 1.6 - kk * 0.09, 0, 1) - 10);
          }
          ctr.set(["1e-2", "1e2-1e4"]);
        }
      };
    });

  /* ============ scene 4 — transfer and stability ============ */
  step("Performers replace only the attention sublayers, so a pretrained Transformer's weights transfer directly: on LM1B the transferred model starts at 0.07 accuracy and recovers in a small fraction of the original gradient steps. On PG-19 the trigonometric softmax approximation becomes unstable with perplexity spikes near 60K and NaNs, while positive features with periodic redrawing match the Transformer; SMREG regularization converges faster still.",
    "Pretrained weights transfer; positive + redrawn features stay stable (Figure 5).",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 118, width: 400, height: 200, rx: 8, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 80, 146, "LM1B backward transfer (L = 512)", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(S("line", { x1: 90, y1: 290, x2: 430, y2: 290, stroke: C.line }, g));
      els.push(S("line", { x1: 90, y1: 160, x2: 90, y2: 290, stroke: C.line }, g));
      els.push(S("line", { x1: 90, y1: 268, x2: 430, y2: 268, stroke: C.orange, "stroke-dasharray": "4 4" }, g));
      els.push(S("path", { d: "M90,286 L130,240 L170,205 L230,180 L300,170 L430,166", fill: "none", stroke: C.teal, "stroke-width": 2 }, g));
      els.push(TX(g, 100, 260, "0.07 initial (transferred)", { "font-size": 11.5, fill: C.orange }));
      els.push(TX(g, 260, 212, "recovers in a fraction of steps", { "font-size": 11.5, fill: C.teal }));
      els.push(TX(g, 430, 306, "gradient steps", { "font-size": 11, fill: C.dim, "text-anchor": "end" }));
      els.push(S("rect", { x: 500, y: 118, width: 400, height: 200, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 520, 146, "PG-19 language modeling (L = 1024)", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 520, 176, "TRIG softmax: unstable, NaNs, spikes ~60K", { "font-size": 12.5, fill: C.red }));
      els.push(TX(g, 520, 200, "POS + redraw: matches the Transformer", { "font-size": 12.5, fill: C.teal }));
      els.push(TX(g, 520, 224, "POS w/o redraw, Linformer: plateau together", { "font-size": 12.5, fill: C.sub }));
      els.push(TX(g, 520, 248, "SMREG regularization: faster convergence", { "font-size": 12.5, fill: C.sub }));
      els.push(S("path", { d: "M520,292 L560,288 L570,264 L580,290 L620,286 L630,260 L640,288 L700,284", fill: "none", stroke: C.red, "stroke-width": 1.5, opacity: 0.8 }, g));
      var ctr = makeCounters(g, [
        { x: 380, c: C.orange, label: "initial transferred accuracy" },
        { x: 620, c: C.red, label: "TRIG perplexity spikes (PG-19)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["0.07", "60K"]);
        }
      };
    });
  /* ============ scene 5 — lengths exact attention cannot fit ============ */
  step("Two regimes where exact attention dies on memory and Performer trains. ImageNet64 at L=12288: Performer with 6 layers matches Reformer with 12, and Performer with 12 matches Reformer with 24, up to 2x faster in Jax. Concatenated TrEMBL at L=8192: the regular Transformer runs out of memory even at batch 1 per chip, a small Transformer caps near 19% accuracy, while Performer reaches about 24%.",
    "L=12288 images and L=8192 proteins: infeasible becomes routine (Figure 7).",
    function (g) {
      var els = [], i;
      els.push(TX(g, 60, 136, "Two regimes where exact attention dies on memory, Performer trains:", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 60, 172, "ImageNet64,  L = 12288  (Figure 7 left)", { "font-size": 13.5, "font-weight": 700, fill: C.ink }));
      var left = [
        "Performer 6 layers   ~   Reformer 12 layers",
        "Performer 12 layers   ~   Reformer 24 layers",
        "up to 2x faster than Reformer in Jax",
        "exact attention: infeasible at this length"
      ];
      for (i = 0; i < left.length; i++) {
        els.push(TX(g, 60, 202 + i * 26, left[i], { "font-size": 13, fill: i < 3 ? C.sub : C.dim }));
      }
      els.push(TX(g, 500, 172, "TrEMBL-Concat,  L = 8192  (Figure 7 right)", { "font-size": 13.5, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 520, 208, "small Transformer", { "font-size": 12, fill: C.dim }));
      var rects = [];
      rects.push(S("rect", { x: 520, y: 216, width: 0, height: 20, rx: 3, fill: C.dim, opacity: 0.9 }, g));
      els.push(TX(g, 762, 232, "19%", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 520, 264, "Performer (8,6,2048,512)", { "font-size": 12, fill: C.dim }));
      rects.push(S("rect", { x: 520, y: 272, width: 0, height: 20, rx: 3, fill: C.teal, opacity: 0.9 }, g));
      els.push(TX(g, 822, 288, "24%", { "font-size": 13, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 500, 330, "regular Transformer OOMs even at batch 1 per chip", { "font-size": 12.5, fill: C.dim }));
      els.push(TX(g, 480, 392, "Same model family at 8x-12x typical length: linear cost turns infeasible into routine.", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          var bw = [228, 288];
          for (kk = 0; kk < 2; kk++) {
            rects[kk].setAttribute("width", bw[kk] * clamp(e * 1.6 - kk * 0.12, 0, 1));
          }
        }
      };
    });

  /* ============ scene 6 — headline: protein results ============ */
  step("The headline: on single TrEMBL protein sequences at L=1024, the generalized Performer beats the exact Transformer on the bidirectional test - 36.09 accuracy at 8.36 perplexity versus 33.32 and 9.22 - and on 36-layer TrEMBL it matches exact-softmax attention while Reformer and Linformer drop. Linear-time attention that matches, or beats, exact Transformers.",
    "Linear attention that matches - or beats - exact Transformers (Table 2, Figure 6).",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 130, width: 840, height: 84, rx: 8, fill: "rgba(45,212,167,0.08)", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 480, 164, "Single protein sequences (Table 2, bidirectional test):", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 480, 196, "Performer (generalized)  36.09 acc / 8.36 ppl    vs    Transformer  33.32 / 9.22", { "font-size": 15, fill: C.teal, "text-anchor": "middle" }));
      var cards = [
        { x: 70, v: "36.09", c: C.teal, l: "Performer BID-test accuracy" },
        { x: 350, v: "8.36", c: C.teal, l: "its perplexity (vs 9.22)" },
        { x: 630, v: "36 layers", c: C.blue, l: "TrEMBL matched exactly (Fig 6)" }
      ];
      for (i = 0; i < cards.length; i++) {
        var cd = cards[i];
        els.push(S("rect", { x: cd.x, y: 240, width: 260, height: 110, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, cd.x + 130, 292, cd.v, { "font-size": cd.v.length > 4 ? 24 : 30, "font-weight": 800, fill: cd.c, "text-anchor": "middle" }));
        els.push(TX(g, cd.x + 130, 322, cd.l, { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      }
      els.push(TX(g, 480, 392, "FAVOR+: positive orthogonal random features - linear-time softmax attention with provable accuracy.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
        }
      };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Performer: Linear-Time Softmax Attention", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Choromanski et al. (ICLR 2021): random features make softmax attention linear in time and memory", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      return { g: g, build: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0b0e12;border-top:1px solid " + C.line + ";";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var prevB = document.createElement("button"); prevB.textContent = "Prev"; prevB.style.cssText = btnCss;
    var playB = document.createElement("button"); playB.textContent = "Pause"; playB.style.cssText = btnCss;
    var nextB = document.createElement("button"); nextB.textContent = "Next"; nextB.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);

    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = {
      idx: isFinite(qStep) ? clamp(qStep - 1, 0, scenes.length - 1) : 0,
      t: 1,
      playing: false,
      last: 0,
      raf: 0
    };
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq && mq.matches && !isFinite(qStep)) { state.t = 1; state.playing = false; }
    else if (!isFinite(qStep)) state.playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.style.display = (i === state.idx) ? "" : "none";
      scenes[state.idx].build.update(clamp(state.t, 0, 1));
      footerTx.textContent = STEPS[state.idx].footer;
      capTx.textContent = STEPS[state.idx].caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      playB.textContent = state.playing ? "Pause" : "Play";
    }

    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last;
      state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }

    prevB.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    nextB.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    playB.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };

    state.raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(state.raf);
      root.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();