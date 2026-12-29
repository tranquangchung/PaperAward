/* TokenSkip: Controllable Chain-of-Thought Compression in LLMs (EMNLP 2025)
 * - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/tokenskip-emnlp2025.js"></script>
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
  /* ---------- scene 1: verbose CoT pays per token ---------- */
  step("CoT is verbose - and every token costs a forward pass",
    "GSM8K 'bakery' problem: LLaMA-3.1-8B writes 180 CoT tokens for one answer",
    function (g) {
      TX(g, 60, 132, "ONE QUESTION, ONE LONG CHAIN", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var qcard = S("rect", { x: 60, y: 144, width: 400, height: 96, rx: 10, fill: "#141b23", stroke: C.line }, g);
      TX(g, 78, 172, "Toula bought 3 dozen donuts ($68/doz),", { "font-size": 12, fill: C.ink, "font-family": "monospace" });
      TX(g, 78, 192, "2 dozen cupcakes ($80), 6 dozen cheesecakes", { "font-size": 12, fill: C.ink, "font-family": "monospace" });
      TX(g, 78, 212, "($55).  Total cost?", { "font-size": 12, fill: C.ink, "font-family": "monospace" });
      TX(g, 490, 132, "ORIGINAL CoT  -  180 tokens", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      var cbox = S("rect", { x: 490, y: 144, width: 410, height: 96, rx: 10, fill: "#141b23", stroke: C.line }, g);
      var L = ["To find the total cost, we need to calculate", "the cost of each type of pastry and then", "add them together.  Step 1: Calculate the", "cost of the donuts.  3 dozen donuts cost $68", "per dozen, so the total cost of the donuts is:", "3 x $68 = $204 ..."];
      var ltx = [];
      for (var i = 0; i < L.length; i++) ltx.push(TX(g, 506, 166 + i * 14, L[i], { "font-size": 10.5, fill: C.dim, "font-family": "monospace", opacity: 0 }));
      TX(g, 60, 268, "TOKEN WALL  -  gray = filler, teal = reasoning", { "font-size": 12, fill: C.sub, "font-weight": 700 });
      var words = ["To", "find", "the", "total", "cost,", "we", "need", "to", "calculate", "the", "cost", "of", "each", "type", "3", "x", "$68", "=", "$204", "Step", "1:", "2", "x", "$80", "=", "$160", "add", "them", "together.", "so", "the", "total", "cost", "is:"];
      var fillset = { "To": 1, "the": 1, "we": 1, "need": 1, "of": 1, "each": 1, "type": 1, "Step": 1, "add": 1, "them": 1, "together.": 1, "so": 1, "is:": 1, "cost,": 1, "calculate": 1, "find": 1, "total": 1 };
      var chips = [], cht = [];
      var x = 60, y = 284;
      for (var i = 0; i < words.length; i++) {
        var w = 12 + words[i].length * 7.4;
        if (x + w > 900) { x = 60; y += 30; }
        var isF = words[i] in fillset;
        chips.push(S("rect", { x: x, y: y, width: w, height: 24, rx: 6, fill: "none", stroke: isF ? C.line : C.teal, opacity: 0 }));
        cht.push(TX(g, x + 6, y + 16, words[i], { "font-size": 11, fill: isF ? C.dim : C.teal, "font-family": "monospace", opacity: 0 }));
        x += w + 8;
      }
      var stat = TX(g, 60, 380, "180 tokens  =  180 forward passes  =  5.96 s per answer", { "font-size": 13, fill: C.ink, "font-weight": 700, opacity: 0 });
      var stat2 = TX(g, 60, 404, "MATH-500 is worse: 502.6 tokens, 16.37 s (Table 1)", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 60, 440, "Not every token earns its keep - connectors and filler ride along for free?", { "font-size": 12, fill: C.orange, opacity: 0 });
      return { update: function (t) {
        qcard.setAttribute("opacity", clamp((t - 0.02) * 3, 0, 1));
        cbox.setAttribute("opacity", clamp((t - 0.06) * 3, 0, 1));
        for (var i = 0; i < ltx.length; i++) ltx[i].setAttribute("opacity", clamp((t - 0.08 - i * 0.02) * 4, 0, 1));
        for (var i = 0; i < chips.length; i++) {
          var o = clamp((t - 0.35 - i * 0.012) * 5, 0, 1);
          chips[i].setAttribute("opacity", o);
          cht[i].setAttribute("opacity", o);
        }
        stat.setAttribute("opacity", clamp((t - 0.78) * 4, 0, 1));
        stat2.setAttribute("opacity", clamp((t - 0.84) * 4, 0, 1));
        var q = g.children[g.children.length - 1];
        q.setAttribute("opacity", clamp((t - 0.9) * 4, 0, 1));
      } };
    });

  /* ---------- scene 2: token importance ---------- */
  step("Score every token: LLMLingua-2 reads importance bidirectionally",
    "I(x_i) = P(x_i | x_<=n) from a BERT-size model trained on GPT-4 labels",
    function (g) {
      TX(g, 60, 132, "THE SAME CoT, TWO SCORERS  -  brighter = more important", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      TX(g, 60, 162, "Selective Context:  I = -log P(x_i | x_<i)   (causal, position-biased)", { "font-size": 12, fill: C.sub, "font-family": "monospace" });
      var toks = ["Let's", "break", "it", "down", "step", "by", "step:", "1.", "Deanna", "is", "26", "years", "old.", "2.", "Marcus", "is", "26", "-", "5", "=", "21", "years", "old.", "4.", "Leo's", "age", "is", "2", "x", "21", "=", "42."];
      var imp = [0.10, 0.08, 0.06, 0.09, 0.07, 0.05, 0.12, 0.10, 0.75, 0.20, 0.85, 0.15, 0.12, 0.10, 0.70, 0.18, 0.85, 0.30, 0.45, 0.60, 0.90, 0.15, 0.12, 0.10, 0.72, 0.25, 0.18, 0.55, 0.40, 0.50, 0.62, 0.95];
      var x = 60, y = 178, chips = [], fills = [];
      for (var i = 0; i < toks.length; i++) {
        var w = 12 + toks[i].length * 8.2;
        if (x + w > 900) { x = 60; y += 34; }
        var v = imp[i];
        var col = v > 0.5 ? C.teal : (v > 0.25 ? C.orange : "#39434e");
        chips.push(S("rect", { x: x, y: y, width: w, height: 26, rx: 6, fill: col, opacity: 0 }, g));
        fills.push(TX(g, x + 6, y + 18, toks[i], { "font-size": 11.5, fill: v > 0.25 ? "#0e1217" : C.sub, "font-family": "monospace", "font-weight": v > 0.5 ? 700 : 400, opacity: 0 }));
        x += w + 7;
      }
      var leg = TX(g, 60, 292, "equations & numbers light up;  'so', 'the', 'let's break it down' fade", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      var b1 = S("rect", { x: 60, y: 318, width: 410, height: 96, rx: 10, fill: "#141b23", stroke: C.line }, g);
      TX(g, 78, 344, "Why not the LLM's own perplexity?", { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
      TX(g, 78, 368, "- sentence-end tokens look falsely confident", { "font-size": 11.5, fill: C.sub, "font-family": "monospace" });
      TX(g, 78, 388, "- causal attention misses right-side context", { "font-size": 11.5, fill: C.sub, "font-family": "monospace" });
      var b2 = S("rect", { x: 490, y: 318, width: 410, height: 96, rx: 10, fill: "#141b23", stroke: C.teal }, g);
      TX(g, 508, 344, "LLMLingua-2 fixes both", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      TX(g, 508, 368, "- bidirectional BERT, full context", { "font-size": 11.5, fill: C.ink, "font-family": "monospace" });
      TX(g, 508, 388, "- trained once on GPT-4 'important' labels", { "font-size": 11.5, fill: C.ink, "font-family": "monospace" });
      var note = TX(g, 60, 442, "GPT-4o scores better still - but costs an API call per CoT (Figure 8)", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < chips.length; i++) {
          var o = clamp((t - 0.05 - i * 0.014) * 6, 0, 1);
          chips[i].setAttribute("opacity", o * 0.9);
          fills[i].setAttribute("opacity", o);
        }
        leg.setAttribute("opacity", clamp((t - 0.58) * 4, 0, 1));
        b1.setAttribute("opacity", clamp((t - 0.64) * 3, 0, 1));
        b2.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1));
        note.setAttribute("opacity", clamp((t - 0.86) * 4, 0, 1));
      } };
    });
  /* ---------- scene 3: gamma-quantile pruning ---------- */
  step("Prune: keep tokens above the gamma-quantile of importance",
    "I_gamma = Q_gamma(I(c_1),...,I(c_m))   -   answer never touched",
    function (g) {
      TX(g, 60, 132, "180 CoT TOKENS, SORTED BY IMPORTANCE", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var bars = [], N = 40;
      var vals = [];
      for (var i = 0; i < N; i++) {
        var f = i / (N - 1);
        vals.push(0.08 + 0.87 * Math.pow(1 - f, 1.6));
      }
      for (var i = 0; i < N; i++) {
        var h = vals[i] * 180;
        bars.push(S("rect", { x: 70 + i * 12.5, y: 300 - h, width: 9, height: h, rx: 2, fill: C.teal, opacity: 0 }, g));
      }
      var thr = S("line", { x1: 62, y1: 300, x2: 585, y2: 300, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var thrT = TX(g, 500, 316, "I_gamma", { "font-size": 12, fill: C.red, "font-family": "monospace", opacity: 0 });
      var ax = S("line", { x1: 62, y1: 300, x2: 585, y2: 300, stroke: C.line, "stroke-width": 1.5 }, g);
      var axT = TX(g, 62, 322, "rank: most important  ->  least important", { "font-size": 11, fill: C.dim, "font-family": "monospace" });
      TX(g, 620, 150, "gamma = keep-fraction", { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
      var gam = [];
      var gvals = ["1.0", "0.9", "0.8", "0.7", "0.6", "0.5"];
      var gkeep = ["180", "165", "146", "128", "109", "90"];
      for (var i = 0; i < 6; i++) {
        var y = 166 + i * 30;
        var r = S("rect", { x: 620, y: y, width: 64, height: 24, rx: 6, fill: "none", stroke: C.orange, opacity: 0 }, g);
        var t1 = TX(g, 630, y + 17, "g=" + gvals[i], { "font-size": 12, fill: C.orange, "font-family": "monospace", opacity: 0 });
        var t2 = TX(g, 694, y + 17, "keep ~" + gkeep[i] + " tok", { "font-size": 11.5, fill: C.sub, "font-family": "monospace", opacity: 0 });
        gam.push(r); gam.push(t1); gam.push(t2);
      }
      var r1 = S("rect", { x: 60, y: 348, width: 400, height: 96, rx: 10, fill: "#141b23", stroke: C.line }, g);
      TX(g, 78, 374, "Original (180 tok):", { "font-size": 11.5, fill: C.dim, "font-family": "monospace" });
      TX(g, 78, 394, "'To find the total cost, we need to", { "font-size": 11, fill: C.dim, "font-family": "monospace" });
      TX(g, 78, 412, "calculate the cost of each type...'", { "font-size": 11, fill: C.dim, "font-family": "monospace" });
      TX(g, 78, 432, "3 x $68 = $204", { "font-size": 11, fill: C.teal, "font-family": "monospace", "font-weight": 700 });
      var r2 = S("rect", { x: 490, y: 348, width: 410, height: 96, rx: 10, fill: "#141b23", stroke: C.teal }, g);
      TX(g, 508, 374, "Pruned at gamma=0.6 (115 tok):", { "font-size": 11.5, fill: C.teal, "font-family": "monospace" });
      TX(g, 508, 394, "'Step 1: Calculate cost donuts", { "font-size": 11, fill: C.ink, "font-family": "monospace" });
      TX(g, 508, 412, "Toula bought 3 dozen $68/doz...'", { "font-size": 11, fill: C.ink, "font-family": "monospace" });
      TX(g, 508, 432, "3 * $68 = $204   (steps kept)", { "font-size": 11, fill: C.teal, "font-family": "monospace", "font-weight": 700 });
      var note = TX(g, 490, 468, "all reasoning steps survive - filler does not", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var cut = i / N < 0.6;
          bars[i].setAttribute("opacity", clamp((t - 0.04 - i * 0.006) * 5, 0, 1) * (cut ? 0.95 : 0.18));
        }
        var mv = clamp((t - 0.42) * 2.5, 0, 1);
        var yy = 300 - 0.45 * 180 * mv;
        thr.setAttribute("y1", yy); thr.setAttribute("y2", yy);
        thr.setAttribute("opacity", clamp((t - 0.42) * 4, 0, 1));
        thrT.setAttribute("y", yy + 16);
        thrT.setAttribute("opacity", clamp((t - 0.42) * 4, 0, 1));
        for (var i = 0; i < gam.length; i++) {
          gam[i].setAttribute("opacity", clamp((t - 0.6 - i * 0.008) * 4, 0, 1));
        }
        r1.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1));
        r2.setAttribute("opacity", clamp((t - 0.8) * 3, 0, 1));
        note.setAttribute("opacity", clamp((t - 0.9) * 4, 0, 1));
      } };
    });

  /* ---------- scene 4: training with gamma in the prompt ---------- */
  step("Fine-tune once on mixed gammas: the ratio goes in the prompt",
    "LoRA = 0.2% of params - 7,473 GSM8K + 7,500 MATH samples, ~2.5 h on 2x3090",
    function (g) {
      TX(g, 60, 132, "TRAINING SAMPLE FORMAT", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var parts = [["Q  question", C.blue], ["[EOS]", C.dim], ["gamma", C.orange], ["[EOS]", C.dim], ["compressed CoT", C.teal], ["A  answer", C.blue]];
      var x = 60;
      var pR = [], pT = [];
      for (var i = 0; i < parts.length; i++) {
        var w = 20 + parts[i][0].length * 8.6;
        var r = S("rect", { x: x, y: 148, width: w, height: 34, rx: 8, fill: "none", stroke: parts[i][1], opacity: 0 }, g);
        var t = TX(g, x + 10, 170, parts[i][0], { "font-size": 12.5, fill: parts[i][1], "font-family": "monospace", "font-weight": 700, opacity: 0 });
        pR.push(r); pT.push(t);
        x += w + 10;
      }
      var fnote = TX(g, 60, 212, "one gamma drawn per sample from {0.5, 0.6, 0.7, 0.8, 0.9, 1.0};  gamma=1 keeps the full CoT", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      var mix = [];
      var gvals4 = ["1.0", "0.9", "0.8", "0.7", "0.6", "0.5"];
      for (var i = 0; i < 6; i++) {
        var gx = 60 + i * 78;
        var r = S("rect", { x: gx, y: 236, width: 66, height: 40, rx: 8, fill: "#141b23", stroke: C.orange, opacity: 0 }, g);
        var t = TX(g, gx + 13, 262, "g=" + gvals4[i], { "font-size": 12.5, fill: C.orange, "font-family": "monospace", "font-weight": 700, opacity: 0 });
        mix.push(r); mix.push(t);
      }
      var arrow = S("path", { d: "M 545 256 L 632 256", stroke: C.sub, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      var aHead = S("path", { d: "M 630 250 L 641 256 L 630 262 Z", fill: C.sub, opacity: 0 }, g);
      var llm = S("rect", { x: 640, y: 226, width: 150, height: 60, rx: 12, fill: "#16222e", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var llmT = TX(g, 676, 252, "LLM + LoRA", { "font-size": 13.5, fill: C.ink, "font-weight": 700, opacity: 0 });
      var llmS = TX(g, 656, 272, "0.2% of params", { "font-size": 11, fill: C.teal, "font-family": "monospace", opacity: 0 });
      var cost = S("rect", { x: 60, y: 310, width: 730, height: 84, rx: 10, fill: "#141b23", stroke: C.line }, g);
      TX(g, 78, 338, "next-token loss on (question, gamma, compressed CoT, answer)", { "font-size": 12.5, fill: C.ink, "font-family": "monospace" });
      TX(g, 78, 362, "L = sum_i log P(y_i | x, gamma, y_<i)", { "font-size": 12.5, fill: C.teal, "font-family": "monospace", "font-weight": 700 });
      TX(g, 78, 384, "only correctly-answered trajectories used; answer never compressed", { "font-size": 11.5, fill: C.sub });
      var chips2 = [];
      var c2 = ["14,973 examples", "~2 h (7B) / 2.5 h (14B)", "2x RTX 3090"];
      var cx = 60;
      for (var i = 0; i < 3; i++) {
        var w = 22 + c2[i].length * 7.4;
        chips2.push(S("rect", { x: cx, y: 418, width: w, height: 26, rx: 13, fill: "none", stroke: C.blue, opacity: 0 }));
        chips2.push(TX(g, cx + 11, 435, c2[i], { "font-size": 11.5, fill: C.blue, opacity: 0 }));
        cx += w + 14;
      }
      var why = TX(g, 60, 470, "The model learns a STYLE of thin writing - not a pruning rule to run at inference", { "font-size": 12, fill: C.orange, opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < pR.length; i++) {
          var o = clamp((t - 0.04 - i * 0.05) * 4, 0, 1);
          pR[i].setAttribute("opacity", o); pT[i].setAttribute("opacity", o);
        }
        fnote.setAttribute("opacity", clamp((t - 0.4) * 4, 0, 1));
        for (var i = 0; i < mix.length; i++) mix[i].setAttribute("opacity", clamp((t - 0.46 - i * 0.01) * 4, 0, 1));
        arrow.setAttribute("opacity", clamp((t - 0.58) * 4, 0, 1));
        aHead.setAttribute("opacity", clamp((t - 0.58) * 4, 0, 1));
        llm.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
        llmT.setAttribute("opacity", clamp((t - 0.62) * 4, 0, 1));
        llmS.setAttribute("opacity", clamp((t - 0.66) * 4, 0, 1));
        cost.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1));
        for (var i = 0; i < chips2.length; i++) chips2[i].setAttribute("opacity", clamp((t - 0.8 - i * 0.008) * 4, 0, 1));
        why.setAttribute("opacity", clamp((t - 0.9) * 4, 0, 1));
      } };
    });

  /* ---------- scene 5: the gamma dial at inference ---------- */
  step("At inference: turn the dial - prompts can't count tokens, truncation breaks",
    "Qwen2.5-14B on GSM8K (Table 2): gamma sets tokens AND accuracy together",
    function (g) {
      TX(g, 60, 132, "PROMPT:  Q  [EOS]  gamma  [EOS]   ->   model writes the thin CoT itself", { "font-size": 12.5, fill: C.teal, "font-family": "monospace", "font-weight": 700 });
      TX(g, 60, 168, "gamma", { "font-size": 12, fill: C.orange, "font-family": "monospace", "font-weight": 700 });
      var dial = S("line", { x1: 104, y1: 164, x2: 360, y2: 164, stroke: C.line, "stroke-width": 3 }, g);
      var knob = S("circle", { cx: 104, cy: 164, r: 9, fill: C.orange }, g);
      var dl = ["0.5", "0.6", "0.7", "0.8", "0.9", "1.0"];
      for (var i = 0; i < 6; i++) TX(g, 98 + i * 51, 188, dl[i], { "font-size": 10.5, fill: C.dim, "font-family": "monospace" });
      TX(g, 60, 222, "Qwen2.5-14B, GSM8K", { "font-size": 12.5, fill: C.sub, "font-weight": 700 });
      var rows = [["original", "-", "93.1", "313 tok", C.dim], ["g=0.9", "+0.2", "93.3", "269 tok", C.teal], ["g=0.7", "+0.3", "93.4", "219 tok", C.teal], ["g=0.6", "-0.4", "92.7", "181 tok", C.teal], ["g=0.5", "-1.7", "91.4", "157 tok", C.orange]];
      var rowE = [];
      for (var i = 0; i < 5; i++) {
        var y = 236 + i * 30;
        var r = S("rect", { x: 60, y: y, width: 340, height: 26, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g);
        var t1 = TX(g, 72, y + 18, rows[i][0], { "font-size": 11.5, fill: rows[i][4], "font-family": "monospace", "font-weight": 700, opacity: 0 });
        var t2 = TX(g, 150, y + 18, "acc " + rows[i][2] + "  (" + rows[i][1] + ")", { "font-size": 11.5, fill: C.ink, "font-family": "monospace", opacity: 0 });
        var t3 = TX(g, 300, y + 18, rows[i][3], { "font-size": 11.5, fill: C.sub, "font-family": "monospace", opacity: 0 });
        rowE.push(r); rowE.push(t1); rowE.push(t2); rowE.push(t3);
      }
      TX(g, 470, 222, "Why not the obvious ways?", { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
      var w1 = S("rect", { x: 470, y: 236, width: 430, height: 74, rx: 10, fill: "#141b23", stroke: C.line }, g);
      TX(g, 488, 260, "Prompt 'be concise' (LC-Prompt):", { "font-size": 11.5, fill: C.ink, "font-family": "monospace", "font-weight": 700 });
      TX(g, 488, 280, "asks 0.9 -> gets ActRatio 1.06 (LONGER!)", { "font-size": 11.5, fill: C.red, "font-family": "monospace" });
      TX(g, 488, 298, "models cannot count tokens while writing", { "font-size": 11, fill: C.dim });
      var w2 = S("rect", { x: 470, y: 322, width: 430, height: 74, rx: 10, fill: "#141b23", stroke: C.line }, g);
      TX(g, 488, 346, "Truncate at a token budget:", { "font-size": 11.5, fill: C.ink, "font-family": "monospace", "font-weight": 700 });
      TX(g, 488, 366, "LLaMA-3.1-8B GSM8K: 86.2 -> 25.9 at g=0.7", { "font-size": 11.5, fill: C.red, "font-family": "monospace" });
      TX(g, 488, 384, "amputates the chain mid-reasoning (Table 1)", { "font-size": 11, fill: C.dim });
      var sk = S("rect", { x: 470, y: 408, width: 430, height: 56, rx: 10, fill: "#12211c", stroke: C.teal, opacity: 0 }, g);
      var skT = TX(g, 488, 432, "Skipped tokens score low, kept ones high", { "font-size": 11.5, fill: C.teal, "font-family": "monospace", opacity: 0 });
      var skT2 = TX(g, 488, 452, "- the model learned WHERE to cut (Figure 7)", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      var foot = TX(g, 60, 482, "TokenSkip hits the dial AND keeps the chain", { "font-size": 12, fill: C.orange, opacity: 0 });
      return { update: function (t) {
        knob.setAttribute("cx", 104 + 256 * clamp((t - 0.05) * 0.5, 0, 1) * (0.6 + 0.4 * Math.sin(t * 6)));
        for (var i = 0; i < rowE.length; i++) rowE[i].setAttribute("opacity", clamp((t - 0.1 - i * 0.03) * 4, 0, 1));
        w1.setAttribute("opacity", clamp((t - 0.35) * 3, 0, 1));
        w2.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
        sk.setAttribute("opacity", clamp((t - 0.68) * 3, 0, 1));
        skT.setAttribute("opacity", clamp((t - 0.72) * 4, 0, 1));
        skT2.setAttribute("opacity", clamp((t - 0.76) * 4, 0, 1));
        foot.setAttribute("opacity", clamp((t - 0.88) * 4, 0, 1));
      } };
    });

  /* ---------- scene 6: headline - bigger models compress cheaper ---------- */
  step("Headline: Qwen2.5-14B cuts 40% of tokens for -0.4 accuracy",
    "Table 2 + Figure 5: GSM8K accuracy vs reasoning tokens across model scales",
    function (g) {
      TX(g, 60, 132, "GSM8K: ACCURACY vs REASONING TOKENS  (Qwen2.5-Instruct)", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var x0 = 100, y0 = 440, w = 560, h = 270;
      var ax1 = S("line", { x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
      var ax2 = S("line", { x1: x0, y1: y0, x2: x0, y2: y0 - h, stroke: C.line, "stroke-width": 1.5 }, g);
      for (var v = 70; v <= 95; v += 5) {
        var yy = y0 - (v - 70) / 25 * h;
        S("line", { x1: x0 - 4, y1: yy, x2: x0, y2: yy, stroke: C.line }, g);
        TX(g, x0 - 40, yy + 4, String(v), { "font-size": 10.5, fill: C.dim, "font-family": "monospace" });
      }
      for (var tv = 150; tv <= 325; tv += 25) {
        var xx = x0 + (tv - 150) / 175 * w;
        S("line", { x1: xx, y1: y0, x2: xx, y2: y0 + 4, stroke: C.line }, g);
        TX(g, xx - 12, y0 + 18, String(tv), { "font-size": 10.5, fill: C.dim, "font-family": "monospace" });
      }
      TX(g, x0 + 220, y0 + 40, "average CoT tokens", { "font-size": 11, fill: C.sub, "font-family": "monospace" });
      function px(tok) { return x0 + (tok - 150) / 175 * w; }
      function py(acc) { return y0 - (acc - 70) / 25 * h; }
      var curves = [
        { name: "3B", col: C.blue, pts: [[314.9, 83.7], [262.9, 83.2], [233.0, 80.1], [199.6, 77.3], [170.6, 74.4]] },
        { name: "7B", col: C.orange, pts: [[297.8, 91.4], [254.8, 91.1], [216.7, 89.9], [178.1, 87.9], [151.4, 86.0]] },
        { name: "14B", col: C.teal, pts: [[313.1, 93.1], [269.2, 93.3], [218.6, 93.4], [180.7, 92.7], [156.9, 91.4]] }
      ];
      for (var ci = 0; ci < 3; ci++) {
        var cu = curves[ci], dstr = "";
        for (var i = 0; i < cu.pts.length; i++) {
          dstr += (i ? " L " : "M ") + px(cu.pts[i][0]).toFixed(1) + " " + py(cu.pts[i][1]).toFixed(1);
        }
        var p = S("path", { d: dstr, stroke: cu.col, "stroke-width": 2.5, fill: "none" }, g);
        var len = 900;
        p.setAttribute("stroke-dasharray", len);
        for (var i = 0; i < cu.pts.length; i++) {
          S("circle", { cx: px(cu.pts[i][0]), cy: py(cu.pts[i][1]), r: 3.5, fill: cu.col }, g);
        }
        cu.path = p;
      }
      var star = TX(g, px(180.7) - 8, py(92.7) - 12, "*", { "font-size": 22, fill: C.teal, "font-weight": 700, opacity: 0 });
      var s1 = TX(g, px(180.7) + 14, py(92.7) - 14, "313 -> 181 tok  (-40%)", { "font-size": 12, fill: C.teal, "font-family": "monospace", "font-weight": 700, opacity: 0 });
      var s2 = TX(g, px(180.7) + 14, py(92.7) + 20, "93.1 -> 92.7  (-0.4)", { "font-size": 12, fill: C.ink, "font-family": "monospace", opacity: 0 });
      TX(g, 700, 150, "the scale trend", { "font-size": 12, fill: C.sub, "font-weight": 700 });
      TX(g, 700, 172, "3B  loses 9.3 pts at g=0.5", { "font-size": 11.5, fill: C.blue, "font-family": "monospace" });
      TX(g, 700, 192, "7B  loses 5.4", { "font-size": 11.5, fill: C.orange, "font-family": "monospace" });
      TX(g, 700, 212, "14B loses 1.7", { "font-size": 11.5, fill: C.teal, "font-family": "monospace" });
      TX(g, 700, 232, "bigger models find", { "font-size": 11.5, fill: C.dim });
      TX(g, 700, 250, "cheaper shortcuts", { "font-size": 11.5, fill: C.dim });
      var st1 = S("rect", { x: 700, y: 272, width: 200, height: 52, rx: 8, fill: "#141b23", stroke: C.line }, g);
      TX(g, 712, 294, "MATH-500, LLaMA-8B:", { "font-size": 11, fill: C.sub, "font-family": "monospace" });
      TX(g, 712, 314, "30% fewer tok, -3.4 acc", { "font-size": 11.5, fill: C.ink, "font-family": "monospace" });
      var st2 = S("rect", { x: 700, y: 334, width: 200, height: 52, rx: 8, fill: "#141b23", stroke: C.line }, g);
      TX(g, 712, 356, "latency  1.8x faster:", { "font-size": 11, fill: C.sub, "font-family": "monospace" });
      TX(g, 712, 376, "5.96 s -> 3.40 s (g=0.5)", { "font-size": 11.5, fill: C.teal, "font-family": "monospace", "font-weight": 700 });
      var st3 = S("rect", { x: 700, y: 396, width: 200, height: 52, rx: 8, fill: "#12211c", stroke: C.teal }, g);
      TX(g, 712, 418, "CommonsenseQA g=0.5:", { "font-size": 11, fill: C.sub, "font-family": "monospace" });
      TX(g, 712, 438, "82.1 = 82.1, half tok", { "font-size": 11.5, fill: C.teal, "font-family": "monospace", "font-weight": 700 });
      var foot = TX(g, 540, 484, "compressed CoT -> full prose again, via any LLM", { "font-size": 11.5, fill: C.dim });
      return { update: function (t) {
        for (var ci = 0; ci < 3; ci++) {
          var cu = curves[ci];
          var o = clamp((t - 0.08 - ci * 0.12) * 2.2, 0, 1);
          cu.path.setAttribute("stroke-dashoffset", (1 - o) * 900);
        }
        star.setAttribute("opacity", clamp((t - 0.55) * 4, 0, 1));
        s1.setAttribute("opacity", clamp((t - 0.58) * 4, 0, 1));
        s2.setAttribute("opacity", clamp((t - 0.62) * 4, 0, 1));
        st1.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
        st2.setAttribute("opacity", clamp((t - 0.78) * 3, 0, 1));
        st3.setAttribute("opacity", clamp((t - 0.86) * 3, 0, 1));
      } };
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
TX(svg, 40, 54, "TokenSkip: Controllable Chain-of-Thought Compression in LLMs", { "font-size": 24, fill: C.ink });
    TX(svg, 40, 84, "Xia et al. - EMNLP 2025 - prune low-importance CoT tokens, fine-tune with gamma in the prompt", { "font-size": 16, fill: C.sub });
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
