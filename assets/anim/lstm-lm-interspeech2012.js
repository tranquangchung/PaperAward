/* LSTM Neural Networks for Language Modeling
 * (Sundermeyer, Schluter & Ney - Interspeech 2012). Gated LSTM cells make
 * recurrent language models trainable: ~8% relative perplexity gain over
 * sigmoid RNNs on Treebank-3, and real WER gains on Quaero French when
 * interpolated with a Kneser-Ney model. All numbers from the paper:
 * Sections 2-4, Figs. 1-3, Tables 1-2. Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/lstm-lm-interspeech2012.js"></script>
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

  /* ============ scene 1 — the n-gram problem ============ */
  step("The chain rule says a word depends on ALL its predecessors. N-gram models truncate to a window of n-1 words and, for unseen n-grams, back off to a shorter context - silently throwing history away. A recurrent net could use the full history, but plain RNN gradients vanish over time steps.",
    "N-grams forget on purpose. Plain RNNs forget by accident.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 118, width: 390, height: 210, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 80, 148, "n-gram backing-off", { "font-size": 15, "font-weight": 700, fill: C.red }));
      var words = ["I", "take", "coffee", "b..."];
      for (i = 0; i < 4; i++) {
        els.push(S("rect", { x: 80 + i * 82, y: 164, width: 70, height: 30, rx: 4, fill: "#1a2530", stroke: i >= 1 && i <= 2 ? C.orange : C.line, opacity: 0 }, g));
        els.push(TX(g, 115 + i * 82, 184, words[i], { "font-size": 13, "text-anchor": "middle", fill: i >= 1 && i <= 2 ? C.orange : C.dim }));
      }
      els.push(TX(g, 80, 218, "3-gram window: only the last 2 words count", { "font-size": 12.5, fill: C.dim }));
      els.push(TX(g, 80, 244, "unseen n-gram  ->  no estimate at all", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 80, 268, "back off:  p(w|h) = g(h) * p(w|h-bar)", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 80, 292, "history older than n-1 words is lost", { "font-size": 13.5, fill: C.sub }));
      els.push(S("rect", { x: 510, y: 118, width: 390, height: 210, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 530, 148, "the exact target", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 530, 180, "p(w1..wN) = product of p(wm | all previous)", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 530, 208, "- every predecessor word should count", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 530, 232, "- a recurrent net is the natural fit", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 530, 256, "- but plain RNNs die of vanishing gradients:", { "font-size": 13.5, fill: C.red }));
      els.push(TX(g, 530, 280, "  scaling factor != 1 -> gradients decay", { "font-size": 13.5, fill: C.red }));
      els.push(TX(g, 530, 308, "one architecture can keep the whole history", { "font-size": 13, fill: C.dim }));
      els.push.apply(els, ARW(g, 456, 224, 506, 224, C.orange, false));
      els.push(TX(g, 60, 358, "Time steps in a language model are word positions - so a vanishing gradient means", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 60, 382, "the model never learns the long-range dependencies it was built for.", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.dim, label: "words of history an n-gram keeps" },
        { x: 705, c: C.teal, label: "words the chain rule wants" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["n-1", "all"]);
        }
      };
    });

  /* ============ scene 2 — the gated memory cell ============ */
  step("The fix: redesign the unit so its gradient scaling factor is fixed to one. Three sigmoid gates in (0,1) meter what enters memory (input), what is kept (forget), and what leaves (output). Plus two cited tweaks: peepholes from the cell into the gates, and precise gate timing.",
    "Three valves, one constant: gradients survive any distance.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 190, y: 140, width: 440, height: 190, rx: 10, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 210, 168, "LSTM memory cell", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push.apply(els, ARW(g, 90, 235, 182, 235, C.orange, false));
      els.push(TX(g, 100, 222, "a (input)", { "font-size": 12.5, fill: C.dim }));
      els.push(S("circle", { cx: 240, cy: 235, r: 17, fill: "#1a2530", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 240, 240, "phi", { "font-size": 13, "text-anchor": "middle", fill: C.blue }));
      els.push.apply(els, ARW(g, 258, 235, 300, 235, C.line, false));
      els.push(S("rect", { x: 302, y: 217, width: 36, height: 36, rx: 6, fill: "#1a2530", stroke: C.ink, opacity: 0 }, g));
      els.push(TX(g, 320, 241, "x", { "font-size": 16, "text-anchor": "middle", fill: C.ink }));
      els.push.apply(els, ARW(g, 340, 235, 400, 235, C.line, false));
      els.push(S("rect", { x: 402, y: 217, width: 36, height: 36, rx: 18, fill: "#1a2530", stroke: C.ink, opacity: 0 }, g));
      els.push(TX(g, 420, 241, "+", { "font-size": 16, "text-anchor": "middle", fill: C.ink }));
      els.push.apply(els, ARW(g, 440, 235, 490, 235, C.line, false));
      els.push(S("rect", { x: 492, y: 217, width: 36, height: 36, rx: 6, fill: "#1a2530", stroke: C.ink, opacity: 0 }, g));
      els.push(TX(g, 510, 241, "x", { "font-size": 16, "text-anchor": "middle", fill: C.ink }));
      els.push.apply(els, ARW(g, 530, 235, 570, 235, C.line, false));
      els.push(S("circle", { cx: 592, cy: 235, r: 17, fill: "#1a2530", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 592, 240, "psi", { "font-size": 12, "text-anchor": "middle", fill: C.blue }));
      els.push.apply(els, ARW(g, 610, 235, 700, 235, C.orange, false));
      els.push(TX(g, 612, 262, "b (output)", { "font-size": 12.5, fill: C.dim }));
      /* gates */
      els.push(S("rect", { x: 285, y: 120, width: 70, height: 30, rx: 6, fill: "#1a2530", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 320, 140, "gate i", { "font-size": 12.5, "text-anchor": "middle", fill: C.orange }));
      els.push.apply(els, ARW(g, 320, 152, 320, 212, C.orange, false));
      els.push(S("rect", { x: 470, y: 120, width: 80, height: 30, rx: 6, fill: "#1a2530", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 510, 140, "gate o", { "font-size": 12.5, "text-anchor": "middle", fill: C.orange }));
      els.push.apply(els, ARW(g, 510, 152, 510, 212, C.orange, false));
      els.push(S("rect", { x: 360, y: 348, width: 120, height: 30, rx: 6, fill: "#1a2530", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 420, 368, "prev cell x gate f", { "font-size": 11.5, "text-anchor": "middle", fill: C.orange }));
      els.push.apply(els, ARW(g, 420, 346, 420, 258, C.orange, true));
      els.push(TX(g, 545, 368, "sigmoid gates in (0,1)", { "font-size": 12.5, fill: C.dim }));
      /* right notes */
      els.push(TX(g, 700, 150, "what the gates do", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 700, 178, "- i: what enters memory", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 700, 200, "- f: what is kept", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 700, 222, "- o: what leaves the cell", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 700, 252, "scaling fixed at 1", { "font-size": 13.5, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 700, 274, "-> gradients stay alive", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 700, 296, "over hundreds of words", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 60, 402, "Plain units are a special case - nothing is lost by switching to gates.", { "font-size": 13.5, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 250, c: C.orange, label: "gates per cell (i, f, o)" },
        { x: 660, c: C.teal, label: "internal gradient scaling" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["3", "x 1"]);
        }
      };
    });
  /* ============ scene 3 — the LM stack (Fig. 2) ============ */
  step("The full language model: words encoded 1-of-K (no normalization - it slowed convergence), an optional projection layer, a recurrent layer of LSTM cells, and a softmax scoring every vocabulary word. Training is cross-entropy, i.e. maximum likelihood on next-word prediction.",
    "One stack, trained by maximum likelihood.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 180, width: 120, height: 90, rx: 8, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 120, 216, "word w", { "font-size": 14, "text-anchor": "middle", fill: C.blue }));
      els.push(TX(g, 120, 240, "1-of-K", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 184, 225, 236, 225, C.line, false));
      els.push(S("rect", { x: 240, y: 180, width: 150, height: 90, rx: 8, fill: "#141b23", stroke: C.dim, "stroke-dasharray": "5 4", opacity: 0 }, g));
      els.push(TX(g, 315, 212, "projection", { "font-size": 14, "text-anchor": "middle", fill: C.sub }));
      els.push(TX(g, 315, 234, "standard units", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      els.push(TX(g, 315, 254, "(optional)", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 394, 225, 446, 225, C.line, false));
      els.push(S("rect", { x: 450, y: 158, width: 200, height: 134, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 550, 186, "recurrent layer", { "font-size": 14, "text-anchor": "middle", "font-weight": 700, fill: C.teal }));
      for (i = 0; i < 3; i++) els.push(S("rect", { x: 478 + i * 56, y: 206, width: 44, height: 44, rx: 8, fill: "#1a2530", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 500, 233, "L", { "font-size": 14, "text-anchor": "middle", fill: C.teal }));
      els.push(TX(g, 556, 233, "L", { "font-size": 14, "text-anchor": "middle", fill: C.teal }));
      els.push(TX(g, 612, 233, "L", { "font-size": 14, "text-anchor": "middle", fill: C.teal }));
      els.push(S("path", { d: "M500,252 C500,278 612,278 612,252", fill: "none", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(TX(g, 550, 284, "recurrence over word positions", { "font-size": 11.5, "text-anchor": "middle", fill: C.orange }));
      els.push.apply(els, ARW(g, 654, 225, 706, 225, C.line, false));
      els.push(S("rect", { x: 710, y: 180, width: 190, height: 90, rx: 8, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 805, 212, "softmax output", { "font-size": 14, "text-anchor": "middle", fill: C.blue }));
      els.push(TX(g, 805, 234, "scores every word", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      els.push(TX(g, 805, 254, "in the vocabulary", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      els.push(TX(g, 60, 340, "- no input normalization: zero-meaning and unit-variance slowed convergence", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 60, 364, "- training minimizes cross-entropy = maximum likelihood on next-word prediction", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 60, 388, "- the dense output layer dominates cost once the vocabulary is huge", { "font-size": 13.5, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.blue, label: "vocabulary scored (Quaero French)" },
        { x: 680, c: C.teal, label: "hidden layers in the stack" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["170K", "2"]);
        }
      };
    });

  /* ============ scene 4 — size vs perplexity (Fig. 3a) ============ */
  step("On Treebank-3 the LSTM curve sits about 8% below the sigmoid curve at every hidden-layer size. The LSTM at 150 nodes costs 7.6M parameters versus 3.0M for the sigmoid net - but growing the sigmoid net to a comparable 7.1M (350 nodes) yields no significant improvement. Training times are similar.",
    "Not capacity - the gates are what pay off.",
    function (g) {
      var els = [], i;
      var base = 330, sc = 18; /* px per M params */
      var bars = [
        { x: 130, h: 3.0, c: C.dim, top: "baseline PPL", lab: "sigmoid RNN", sub: "150 nodes / 3.0M" },
        { x: 350, h: 7.6, c: C.teal, top: "PPL ~8% lower", lab: "LSTM", sub: "150 nodes / 7.6M" },
        { x: 570, h: 7.1, c: C.dim, top: "no significant gain", lab: "sigmoid RNN", sub: "350 nodes / 7.1M" }
      ];
      els.push(S("line", { x1: 90, y1: base, x2: 730, y2: base, stroke: C.line, opacity: 0 }, g));
      for (i = 0; i < bars.length; i++) {
        var b = bars[i], hh = b.h * sc;
        els.push(S("rect", { x: b.x, y: base - hh, width: 120, height: hh, rx: 4, fill: "#1a2530", stroke: b.c, opacity: 0 }, g));
        els.push(TX(g, b.x + 60, base - hh - 24, b.top, { "font-size": 13, "text-anchor": "middle", "font-weight": 700, fill: b.c }));
        els.push(TX(g, b.x + 60, base - hh - 6, b.h.toFixed(1) + "M params", { "font-size": 12, "text-anchor": "middle", fill: C.sub }));
        els.push(TX(g, b.x + 60, base + 20, b.lab, { "font-size": 13, "text-anchor": "middle", fill: C.ink }));
        els.push(TX(g, b.x + 60, base + 38, b.sub, { "font-size": 11.5, "text-anchor": "middle", fill: C.dim }));
      }
      els.push(TX(g, 760, 170, "reading the chart", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 760, 198, "- Treebank-3, one hidden layer", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 760, 220, "- ~8% PPL gain at every size", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 760, 242, "- bigger sigmoid: no gain", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 760, 264, "- training times similar", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 760, 286, "- sigmoid PPL matches rnnlm", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 60, 398, "Bar height = parameter count. Scaled-up sigmoid nets still lose: the architecture, not the size, does the work.", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "relative perplexity gain" },
        { x: 660, c: C.blue, label: "LSTM-150 parameters" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["~8%", "7.6M"]);
        }
      };
    });
  /* ============ scene 5 — longer contexts ============ */
  step("Training on single sentences caps context at ~21 words (the Treebank average). Concatenating consecutive sentences extends it: one to two sentences gives a small improvement, and a linear projection layer - useless for single sentences - now helps. Past a threshold, perplexity climbs anyway: the output layer cannot distinguish enough words for long-range learning.",
    "More context helps a little, then hits a wall.",
    function (g) {
      var els = [], i;
      var sents = ["sentence 1", "sentence 2", "sentence 3"];
      for (i = 0; i < 3; i++) {
        els.push(S("rect", { x: 70, y: 150 + i * 52, width: 130, height: 38, rx: 6, fill: "#1a2530", stroke: C.blue, opacity: 0 }, g));
        els.push(TX(g, 135, 174 + i * 52, sents[i], { "font-size": 13, "text-anchor": "middle", fill: C.blue }));
      }
      els.push.apply(els, ARW(g, 208, 220, 280, 220, C.orange, false));
      els.push(TX(g, 244, 206, "concat", { "font-size": 12, "text-anchor": "middle", fill: C.orange }));
      els.push(S("rect", { x: 286, y: 186, width: 170, height: 68, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 371, 214, "LSTM LM", { "font-size": 14, "text-anchor": "middle", "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 371, 236, "one long stream", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      els.push(TX(g, 70, 330, "- one sentence = ~21 words on Treebank", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 70, 354, "- 1 -> 2 sentences: small improvement", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 70, 378, "- linear projection helps only here", { "font-size": 13.5, fill: C.sub }));
      /* right: threshold curve */
      els.push(S("line", { x1: 540, y1: 320, x2: 900, y2: 320, stroke: C.line, opacity: 0 }, g));
      els.push(S("line", { x1: 540, y1: 320, x2: 540, y2: 150, stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 540, 340, "context length (sentences)", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      els.push(TX(g, 522, 160, "PPL", { "font-size": 12, "text-anchor": "end", fill: C.dim }));
      els.push(S("path", { d: "M560,290 C620,262 660,258 700,262 C760,270 820,230 890,180", fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      els.push(S("line", { x1: 710, y1: 150, x2: 710, y2: 320, stroke: C.red, "stroke-dasharray": "5 4", opacity: 0 }, g));
      els.push(TX(g, 718, 164, "threshold", { "font-size": 12, fill: C.red }));
      els.push(TX(g, 566, 246, "small dip", { "font-size": 12, fill: C.teal }));
      els.push(TX(g, 740, 300, "PPL rises past it", { "font-size": 12, fill: C.red }));
      els.push(TX(g, 560, 378, "the output layer cannot tell apart enough words", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 560, 398, "to learn complex long-range dependencies", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 250, c: C.blue, label: "avg words per Treebank sentence" },
        { x: 700, c: C.teal, label: "concatenated sentences = small gain" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["21", "2"]);
        }
      };
    });

  /* ============ scene 6 — headline: French WER ============ */
  step("Quaero French broadcast podcasts: a state-of-the-art 2011 recognizer (4B+ words of backing-off LM) emits 1000-best lists; a 300-node LSTM LM trained on 27M in-domain words is interpolated in. Even against an n-gram with 100x more data, WER drops 0.5 points on dev and 0.3 on test.",
    "Perplexity is a proxy. WER is the truth - and it moved.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 130, width: 390, height: 190, rx: 8, fill: "#141b23", stroke: C.dim, opacity: 0 }, g));
      els.push(TX(g, 80, 162, "KN 4-gram only", { "font-size": 15, "font-weight": 700, fill: C.sub }));
      els.push(TX(g, 80, 200, "dev2   19.7 %", { "font-size": 17, fill: C.ink, "font-weight": 700 }));
      els.push(TX(g, 80, 232, "test   17.6 %", { "font-size": 17, fill: C.ink, "font-weight": 700 }));
      els.push(TX(g, 80, 268, "trained on > 4B words", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 80, 292, "state-of-the-art 2011 system", { "font-size": 13, fill: C.dim }));
      els.push(S("rect", { x: 510, y: 130, width: 390, height: 190, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 530, 162, "KN 4-gram + LSTM", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 530, 200, "dev2   19.2 %", { "font-size": 17, fill: C.teal, "font-weight": 800 }));
      els.push(TX(g, 530, 232, "test   17.3 %", { "font-size": 17, fill: C.teal, "font-weight": 800 }));
      els.push(TX(g, 530, 268, "LSTM: 300 hidden nodes, 27M in-domain words", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 530, 292, "interpolated with the n-gram, n-best lists rescored", { "font-size": 13, fill: C.sub }));
      els.push.apply(els, ARW(g, 456, 225, 506, 225, C.orange, false));
      els.push(TX(g, 481, 210, "interp.", { "font-size": 11.5, "text-anchor": "middle", fill: C.orange }));
      els.push(TX(g, 60, 352, "n-best lists of size n = 1000 extracted from recognizer lattices; the LSTM alone never replaced the n-gram -", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 60, 376, "interpolation let a 27M-word neural LM beat an n-gram trained on more than a hundred times its data.", { "font-size": 13.5, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "dev2 WER points gained" },
        { x: 680, c: C.teal, label: "test WER points gained" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["-0.5", "-0.3"]);
        }
      };
    });

  /* ============ engine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "The language model that remembers", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Sundermeyer, Schluter & Ney (Interspeech 2012): LSTM Neural Networks for Language Modeling", { "font-size": 16, fill: C.sub });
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