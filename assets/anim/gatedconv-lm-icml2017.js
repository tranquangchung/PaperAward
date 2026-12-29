/* ICML 2017 "Language Modeling with Gated Convolutional Networks" (Dauphin,
 * Fan, Auli, Grangier). Replaces recurrence with stacks of gated convolutional
 * blocks: the gated linear unit h(X) = (X*W+b) (x) sigmoid(X*V+c) keeps a
 * linear gradient path unscaled, causal padding + residual bottleneck blocks
 * build context, adaptive softmax scores an 800K vocabulary. Results: GBW
 * 38.1 PPL on ONE GPU (vs 39.8 for the comparable 2-layer LSTM) and 31.9 with
 * 8 GPUs; WikiText-103 37.2 - then state of the art; test-time
 * responsiveness 45,878 vs 2,282 tokens/s for a 2048-unit LSTM (20x).
 * Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/gatedconv-lm-icml2017.js"></script>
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

  function stagger(els, t) {
    var e = ease(t), kk, st = 1.15 / els.length;
    for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
  }

  /* horizontal bar row helper: label left, bar, value at end. returns {set(t)} */
  function barRow(parent, x, y, wMax, row, scale, col) {
    TX(parent, x, y + 4, row.lab, { "font-size": 14, fill: C.sub, "text-anchor": "end" });
    var bar = S("rect", { x: x + 12, y: y - 11, width: 0, height: 18, rx: 3, fill: col || C.blue, opacity: 0.9 }, parent);
    var val = TX(parent, x + 20, y + 4, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
    return {
      set: function (t) {
        var w = row.v * scale * ease(t);
        bar.setAttribute("width", w.toFixed(1));
        val.setAttribute("x", (x + 12 + w + 8).toFixed(1));
        val.textContent = row.dis || row.v;
      }
    };
  }

  /* ============ scene 1 — the problem: recurrence waits, convolution leaps ============ */
  step("A language model scores text word by word, and an LSTM does it one step at a time: the hidden state for word t must be finished before word t+1 can begin. On a GPU that means N tiny sequential operations while most of the hardware idles. Dauphin, Fan, Auli and Grangier ask a simple question: can convolutions do the job? A causal convolution at position t sees a window of earlier words - and every position computes at the same instant, so a whole sentence is processed in a single pass. The catch is reach: one layer sees only its kernel width, so context must be built by stacking layers. The payoff shows up in Table 4: responsiveness jumps from 2,282 to 45,878 tokens per second - roughly 20 times faster than a 2048-unit LSTM.",
    "Recurrence crawls; convolution leaps - every position computed in parallel.",
    function (g) {
      var els = [], i;
      els.push(TX(g, 60, 142, "LSTM: strictly sequential - word t must finish before word t+1 starts", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      for (i = 0; i < 5; i++) {
        els.push(S("rect", { x: 60 + i * 105, y: 156, width: 86, height: 42, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, 103 + i * 105, 183, "t=" + (i + 1), { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
        if (i < 4) els.push.apply(els, ARW(g, 150 + i * 105, 177, 161 + i * 105, 177, C.red));
      }
      els.push(TX(g, 620, 170, "GPU idles between steps", { "font-size": 14, fill: C.dim }));
      els.push(TX(g, 620, 190, "N words -> N sequential ops", { "font-size": 14, fill: C.dim }));
      els.push(TX(g, 60, 262, "GCNN: one causal convolution pass - all positions at once", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      var words = ["the", "cat", "sat", "on", "mat"];
      for (i = 0; i < 5; i++) {
        els.push(S("rect", { x: 60 + i * 105, y: 276, width: 86, height: 42, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
        els.push(TX(g, 103 + i * 105, 303, words[i], { "font-size": 16, "text-anchor": "middle", "font-weight": 600, fill: C.ink, opacity: 0 }));
      }
      els.push(S("rect", { x: 48, y: 268, width: 530, height: 58, rx: 10, fill: "none", stroke: C.teal, "stroke-dasharray": "5 5", opacity: 0 }, g));
      els.push(TX(g, 620, 290, "no waiting: one pass", { "font-size": 14, fill: C.teal }));
      els.push(TX(g, 620, 310, "scores every position", { "font-size": 14, fill: C.teal }));
      els.push(TX(g, 48, 352, "causal padding: position t sees only words up to t - all five convolutions run in parallel", { "font-size": 13, fill: C.dim }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "sequential steps: LSTM" },
        { x: 500, c: C.teal, label: "sequential passes: GCNN" },
        { x: 800, c: C.orange, label: "responsiveness gain (Table 4)" }
      ]);
      return {
        update: function (t) {
          stagger(els, t);
          cnt.set(["N", "1", "20x"]);
        }
      };
    });

  /* ============ scene 2 — the architecture ============ */
  step("The architecture (Figure 1) is a stack of convolutional blocks on a word-embedding lookup. The workhorse is the gated linear unit (Equation 1): from the same input E, one convolution produces the signal A = E*W + b and another produces the gate B = E*V + c; the output is A elementwise-multiplied by sigmoid(B), so the gate is a learned soft switch deciding what the signal keeps. Blocks are residual with 1x1 bottleneck convolutions, kernel widths 3-5, 128-2048 units, stacked 7-12 layers deep; causal padding guarantees position t never sees a future word. An adaptive softmax scores the 800K-word Google Billion Words vocabulary. Context fades beyond roughly 40 words (Figure 4) - limited reach is the price of parallelism.",
    "Figure 1: embed -> gated convolutions -> residual stack -> adaptive softmax.",
    function (g) {
      var els = [];
      function box(x, y, w, h, title, lines, col) {
        els.push(S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: col, "stroke-width": 1.2, opacity: 0 }, g));
        els.push(TX(g, x + 12, y + 24, title, { "font-size": 15, "font-weight": 700, fill: col }));
        for (var i = 0; i < lines.length; i++) els.push(TX(g, x + 12, y + 46 + i * 17, lines[i], { "font-size": 12 }));
      }
      box(40, 132, 104, 92, "words", ["\"the cat sat", "on mat\""], C.sub);
      els.push.apply(els, ARW(g, 148, 178, 166, 178, C.dim));
      box(170, 132, 152, 92, "embed + pad", ["word lookup E", "causal padding:", "t sees only <= t"], C.blue);
      els.push.apply(els, ARW(g, 326, 178, 346, 178, C.dim));
      box(350, 132, 182, 92, "gated conv", ["A = E*W + b", "B = E*V + c", "out = A (x) sigmoid(B)"], C.teal);
      els.push.apply(els, ARW(g, 536, 178, 556, 178, C.dim));
      box(560, 132, 172, 92, "blocks x L", ["residual + gated", "1x1 bottlenecks", "7-12 blocks"], C.teal);
      els.push.apply(els, ARW(g, 736, 178, 756, 178, C.dim));
      box(760, 132, 160, 92, "softmax", ["adaptive, over the", "800K vocabulary", "-> next word"], C.orange);
      els.push(S("rect", { x: 40, y: 258, width: 880, height: 150, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 60, 288, "inside one gated convolution (Equation 1)", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 555, 288, "the gate is a learned, data-dependent soft switch", { "font-size": 13, fill: C.dim }));
      els.push(S("rect", { x: 70, y: 318, width: 64, height: 44, rx: 6, fill: "none", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      els.push(TX(g, 102, 346, "E", { "font-size": 18, "font-weight": 800, "text-anchor": "middle", fill: C.blue }));
      els.push(S("rect", { x: 210, y: 304, width: 170, height: 34, rx: 6, fill: "none", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 295, 326, "A = E*W + b", { "font-size": 14, "text-anchor": "middle", fill: C.ink }));
      els.push(S("rect", { x: 210, y: 360, width: 170, height: 34, rx: 6, fill: "none", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 295, 382, "B = E*V + c", { "font-size": 14, "text-anchor": "middle", fill: C.ink }));
      els.push(S("rect", { x: 450, y: 360, width: 120, height: 34, rx: 6, fill: "none", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 510, 382, "sigmoid(B)", { "font-size": 14, "text-anchor": "middle", fill: C.orange }));
      els.push(S("circle", { cx: 660, cy: 349, r: 20, fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(TX(g, 660, 356, "(x)", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.teal }));
      els.push(S("rect", { x: 730, y: 330, width: 160, height: 40, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      els.push(TX(g, 810, 355, "h = A (x) sigmoid(B)", { "font-size": 14, "text-anchor": "middle", fill: C.ink }));
      els.push.apply(els, ARW(g, 134, 330, 206, 322, C.dim));
      els.push.apply(els, ARW(g, 134, 350, 206, 376, C.dim));
      els.push.apply(els, ARW(g, 380, 321, 638, 342, C.dim));
      els.push.apply(els, ARW(g, 380, 377, 446, 377, C.dim));
      els.push.apply(els, ARW(g, 570, 377, 642, 356, C.dim));
      els.push.apply(els, ARW(g, 680, 349, 726, 349, C.teal));
      var cnt = makeCounters(g, [
        { x: 240, c: C.teal, label: "convolutional blocks stacked" },
        { x: 540, c: C.blue, label: "useful context reach (Fig 4)" },
        { x: 820, c: C.orange, label: "vocabulary, GBW" }
      ]);
      return {
        update: function (t) {
          stagger(els, t);
          cnt.set(["7-12", "~40 words", "800K+"]);
        }
      };
    });

  /* ============ scene 3 — why the gate: gradients ============ */
  step("Why a gate instead of a plain nonlinearity? Compare the gradients. In an LSTM-style gated tanh unit, backpropagation multiplies by tanh'(X*V+c) at every layer - and tanh' is always below 1, so the signal is scaled down again and again and deep stacks starve. In the gated linear unit the multiplicative term sigmoid(B) carries no derivative of its own: Equation 3's second term passes the output gradient through sigma(B) UNSCALED - a linear highway for gradients. The ablation shows the gate does real work: on Google Billion Words, GLU beats ReLU by roughly 5 perplexity (Figure 3), and linear or bilinear 'gates' do far worse (Figure 5) - the sigmoid switch itself is what matters.",
    "Equation 3: the gate path carries gradient with no tanh-prime scaling.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 40, y: 118, width: 420, height: 236, rx: 8, fill: "#141b23", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      els.push(TX(g, 60, 148, "GTU: LSTM-style tanh gate", { "font-size": 16, "font-weight": 700, fill: C.red }));
      var gt = ["h(X) = tanh(X*W+b) (x) tanh(X*V+c)", "backprop multiplies by tanh′(...) at", "every layer - and tanh′ < 1 always,", "so the signal shrinks layer after layer.", "Deep stacks: vanishing gradients."];
      for (i = 0; i < gt.length; i++) els.push(TX(g, 60, 178 + i * 24, gt[i], { "font-size": 13.5, fill: i === 4 ? C.red : C.sub }));
      els.push.apply(els, ARW(g, 400, 300, 340, 300, C.red));
      els.push.apply(els, ARW(g, 320, 300, 280, 300, C.red));
      els.push.apply(els, ARW(g, 260, 300, 235, 300, C.red));
      els.push(TX(g, 60, 330, "gradient flowing backwards: shorter and weaker each layer", { "font-size": 12.5, fill: C.dim }));
      els.push(S("rect", { x: 500, y: 118, width: 420, height: 236, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      els.push(TX(g, 520, 148, "GLU: sigmoid gate (this paper)", { "font-size": 16, "font-weight": 700, fill: C.teal }));
      var gl = ["h(X) = (X*W+b) (x) sigmoid(X*V+c)", "gradient (Eq. 3) has two terms; the", "second passes through sigmoid(B) with", "NO derivative factor of its own -", "an unscaled path. Deep stacks train."];
      for (i = 0; i < gl.length; i++) els.push(TX(g, 520, 178 + i * 24, gl[i], { "font-size": 13.5, fill: i === 4 ? C.teal : C.sub }));
      els.push.apply(els, ARW(g, 860, 300, 800, 300, C.teal));
      els.push.apply(els, ARW(g, 780, 300, 720, 300, C.teal));
      els.push.apply(els, ARW(g, 700, 300, 640, 300, C.teal));
      els.push(TX(g, 520, 330, "gradient flowing backwards: full strength at every layer", { "font-size": 12.5, fill: C.dim }));
      var cnt = makeCounters(g, [
        { x: 300, c: C.teal, label: "GLU vs ReLU on GBW (Fig 3)" },
        { x: 700, c: C.orange, label: "unscaled gradient path (Eq. 3)" }
      ]);
      return {
        update: function (t) {
          stagger(els, t);
          cnt.set(["~5 PPL", "x1"]);
        }
      };
    });

  /* ============ scene 4 — the stability kit ============ */
  step("Large learning rates are what let a 14-layer convnet train at all - and they need stability. Every convolutional and embedding weight is reparameterized by weight normalization; with it, a learning rate of 1 converges more than 2x faster than 0.01 without (Figure 6). Steps are further constrained by trust-region clipping (Equation 4): any update whose norm exceeds epsilon = 0.1 is rescaled down to exactly that radius. On top sit Nesterov momentum 0.99 and Kaiming initialization. Training runs on 8 Tesla M40 GPUs with NCCL all-reduce: the largest model, GCNN-14 Bottleneck, takes about 2 weeks on those 8 GPUs - versus 3 weeks on 32 GPUs for the best recurrent baseline.",
    "Weight norm + trust-region clipping (epsilon = 0.1) tame learning rate 1.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 40, y: 118, width: 400, height: 244, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 60, 148, "The stability kit (Section 4)", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      var kit = ["weight normalization on conv + embedding weights", "learning rate uniform in [1, 2] - large on purpose", "trust-region clipping: rescale any step with norm", "above epsilon = 0.1 down to exactly that radius", "Nesterov momentum 0.99; Kaiming initialization", "8x Tesla M40 GPUs, NCCL all-reduce"];
      for (i = 0; i < kit.length; i++) els.push(TX(g, 60, 180 + i * 26, kit[i], { "font-size": 13.5 }));
      els.push(S("rect", { x: 470, y: 118, width: 450, height: 244, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 490, 148, "Figure 6: weight norm (schematic)", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      els.push(S("line", { x1: 520, y1: 300, x2: 890, y2: 300, stroke: C.line }, g));
      els.push(S("line", { x1: 520, y1: 160, x2: 520, y2: 300, stroke: C.line }, g));
      els.push(TX(g, 508, 172, "PPL", { "font-size": 12, fill: C.dim, "text-anchor": "end" }));
      els.push(TX(g, 888, 318, "training time ->", { "font-size": 12, fill: C.dim, "text-anchor": "end" }));
      els.push(S("path", { d: "M 520,168 C 580,270 660,285 890,292", fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g));
      els.push(S("path", { d: "M 520,168 C 620,225 740,250 890,268", fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g));
      els.push(S("line", { x1: 540, y1: 330, x2: 570, y2: 330, stroke: C.teal, "stroke-width": 2.5 }, g));
      els.push(TX(g, 578, 335, "WeightNorm, lr = 1: converges >2x faster", { "font-size": 13, fill: C.teal }));
      els.push(S("line", { x1: 540, y1: 350, x2: 570, y2: 350, stroke: C.orange, "stroke-width": 2.5 }, g));
      els.push(TX(g, 578, 355, "no WeightNorm, lr = 0.01", { "font-size": 13, fill: C.orange }));
      var cnt = makeCounters(g, [
        { x: 250, c: C.teal, label: "faster convergence, WeightNorm + lr 1" },
        { x: 620, c: C.orange, label: "clip radius epsilon (Eq. 4)" },
        { x: 870, c: C.blue, label: "Nesterov momentum" }
      ]);
      return {
        update: function (t) {
          stagger(els, t);
          cnt.set([">2x", "0.1", "0.99"]);
        }
      };
    });

  /* ============ scene 5 — speed: Table 4 + Figure 2 ============ */
  step("Speed comes from two places. First, parallelism: Table 4 measures test-time tokens per second for models all reaching about 43.9 perplexity on GBW. Throughput - many sentences batched - is a wash (45,878 vs 45,622 tokens/s), but responsiveness, the speed of processing one sequence on its own, jumps from 2,282 to 45,878: a 20x gain, because the GCNN needs no batch to be fast. Second, efficiency per flop (Figure 2): the GCNN reaches perplexity near 32 using roughly 250 MFlops per example, while a comparably-sized LSTM needs about 950 MFlops to reach 30.6 - convolution turns hardware cycles into likelihood far more efficiently than recurrence.",
    "Table 4 + Figure 2: 20x responsiveness, ~4x fewer flops per unit of quality.",
    function (g) {
      var els = [], rows = [], i;
      els.push(TX(g, 60, 140, "Table 4: test-time speed at ~43.9 PPL on GBW (tokens/s)", { "font-size": 17, "font-weight": 700, fill: C.ink }));
      var rr = [
        { lab: "LSTM-2048", v: 2282, dis: "2,282", c: C.dim },
        { lab: "GCNN-9", v: 29116, dis: "29,116", c: C.blue },
        { lab: "GCNN-8 Bottleneck", v: 45878, dis: "45,878", c: C.teal }
      ];
      for (i = 0; i < rr.length; i++) rows.push(barRow(g, 330, 185 + i * 50, 400, rr[i], 0.0082, rr[i].c));
      els.push(TX(g, 60, 322, "responsiveness = one sequence processed alone; the LSTM must batch 750 sentences to keep", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 60, 340, "throughput up, while the GCNN is equally fast with or without a batch", { "font-size": 13, fill: C.dim }));
      els.push(S("rect", { x: 60, y: 356, width: 840, height: 44, rx: 6, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 78, 376, "Figure 2: the GCNN reaches ~32 PPL using ~250 MFlops per example - an LSTM needs ~950 MFlops", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 78, 394, "for ~30.6. Convolutions spend their compute where recurrence cannot.", { "font-size": 14, fill: C.ink }));
      var cnt = makeCounters(g, [
        { x: 300, c: C.teal, label: "responsiveness, GCNN-8B (Table 4)" },
        { x: 700, c: C.orange, label: "vs LSTM-2048 responsiveness" }
      ]);
      return {
        update: function (t) {
          stagger(els, t);
          var e = ease(t);
          for (var k = 0; k < rows.length; k++) rows[k].set(clamp(e * 1.6 - k * 0.1, 0, 1));
          cnt.set(["45,878", "20x"]);
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("The headline numbers. On the Google Billion Words benchmark (Table 2), controlling for hardware and the same adaptive softmax output, a 13-layer GCNN on ONE GPU posts 38.1 test perplexity - ahead of the comparable 2-layer LSTM-2048 at 39.8 - and the 8-GPU GCNN-14 Bottleneck reaches 31.9 in 2 weeks of training versus 3 weeks on 32 GPUs for the 2-layer 8192-unit LSTM at 30.6. On WikiText-103, where the model is conditioned on an entire paragraph instead of one sentence, GCNN-14 posts 37.2 against 48.7 for a 1024-unit LSTM: the then state of the art on long-form text. Same objective, same data - only the arithmetic changed, from recurrence to gated convolution.",
    "Table 2 + Table 3: 38.1 on one GPU (GBW); 37.2 state of the art (WikiText-103).",
    function (g) {
      var els = [], rows = [], i;
      els.push(TX(g, 250, 140, "One Billion Word (Table 2) - test PPL", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      var rl = [
        { lab: "KN 5-gram", v: 67.6, c: C.dim },
        { lab: "LSTM-2048-512", v: 43.7, c: C.dim },
        { lab: "2L LSTM-8192", v: 30.6, c: C.dim },
        { lab: "2L LSTM-2048 (1 GPU)", v: 39.8, c: C.dim },
        { lab: "GCNN-13 (1 GPU)", v: 38.1, dis: "38.1", c: C.teal },
        { lab: "GCNN-14B (8 GPUs)", v: 31.9, dis: "31.9", c: C.teal }
      ];
      for (i = 0; i < rl.length; i++) rows.push(barRow(g, 210, 172 + i * 34, 240, rl[i], 3.2, rl[i].c));
      els.push(TX(g, 700, 140, "WikiText-103 (Table 3) - test PPL", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      var rr = [
        { lab: "LSTM-1024", v: 48.7, c: C.dim },
        { lab: "GCNN-8 (1 GPU)", v: 44.9, c: C.teal },
        { lab: "GCNN-14 (4 GPUs)", v: 37.2, dis: "37.2", c: C.teal }
      ];
      for (i = 0; i < rr.length; i++) rows.push(barRow(g, 650, 172 + i * 34, 240, rr[i], 3.2, rr[i].c));
      els.push(TX(g, 520, 300, "conditioned on a whole paragraph,", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 520, 318, "not one sentence - and 37.2 was", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 520, 336, "the new state of the art (abstract).", { "font-size": 13, fill: C.dim }));
      els.push(S("rect", { x: 60, y: 358, width: 840, height: 42, rx: 6, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 78, 376, "Fair fight on GBW - same adaptive softmax, one GPU: GCNN-13 posts 38.1 vs 39.8 for the 2-layer LSTM.", { "font-size": 13.5, fill: C.ink }));
      els.push(TX(g, 78, 393, "8 GPUs: 31.9 in 2 weeks vs 30.6 in 3 weeks on 32 GPUs. WikiText-103: 37.2, state of the art.", { "font-size": 13.5, fill: C.ink }));
      var cnt = makeCounters(g, [
        { x: 260, c: C.teal, label: "GBW PPL - GCNN-13 on 1 GPU" },
        { x: 700, c: C.blue, label: "WikiText-103 PPL - state of the art" }
      ]);
      return {
        update: function (t) {
          stagger(els, t);
          var e = ease(t);
          for (var k = 0; k < rows.length; k++) rows[k].set(clamp(e * 1.6 - k * 0.07, 0, 1));
          cnt.set(["38.1", "37.2"]);
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Language Modeling with Gated Convolutions", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Dauphin et al. (ICML 2017): gated convolutional stacks replace recurrence - 20x faster scoring, state-of-the-art perplexity", { "font-size": 15, fill: C.sub });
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

    var DUR = 2600, HOLD = 500;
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