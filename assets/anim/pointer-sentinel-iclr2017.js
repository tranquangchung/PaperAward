/* Pointer Sentinel Mixture Models (Merity et al., ICLR 2017) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/pointer-sentinel-iclr2017.js"></script>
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
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
/* ---- Scene 1: the fixed-vocabulary bottleneck ---- */
step("Scene 1 - The LSTM ends with a softmax over a fixed vocabulary. Frequent words get mass; a name like 'rosenthal', seen 3 times in training, gets almost none - and 4.8% of Penn Treebank tokens are simply out of vocabulary.",
  "Merity, Xiong, Bradbury & Socher (ICLR 2017, arXiv 1609.07843): the fixed-vocabulary bottleneck",
  function (g) {
    var g1 = S("g", {}, g);
    function node(x, y, w, label, sub, col) {
      S("rect", { x: x, y: y, width: w, height: 64, rx: 8, fill: "#1b2430", stroke: col || C.line, "stroke-width": col ? 2 : 1 }, g1);
      TX(g1, x + w / 2, y + 27, label, { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      if (sub) TX(g1, x + w / 2, y + 48, sub, { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
    }
    node(60, 130, 170, "LSTM", "2 layers, H = 650");
    node(290, 130, 150, "h(N-1)", "last hidden state");
    node(500, 130, 200, "softmax head", "p_vocab = softmax(U h)");
    arrow(g, 230, 162, 288, 162, C.teal);
    arrow(g, 440, 162, 498, 162, C.teal);
    /* vocabulary bars */
    var g2 = S("g", {}, g);
    var words = ["the", "said", "<unk>", "rosenthal"];
    var hs = [150, 95, 38, 5];
    var cols = [C.slate, C.slate, C.orange, C.red];
    var i, bx, bh;
    S("line", { x1: 320, y1: 420, x2: 900, y2: 420, stroke: C.line, "stroke-width": 1.5 }, g2);
    for (i = 0; i < 4; i++) {
      bx = 360 + i * 135;
      bh = hs[i];
      S("rect", { x: bx, y: 420 - bh, width: 80, height: bh, fill: cols[i] }, g2);
      TX(g2, bx + 40, 444, words[i], { "font-size": 14, "text-anchor": "middle", fill: i === 3 ? C.red : C.sub, "font-weight": i === 3 ? 700 : 400 });
    }
    TX(g2, 330, 268, "softmax mass", { "font-size": 13, fill: C.dim });
    var g3 = S("g", {}, g);
    S("line", { x1: 780, y1: 352, x2: 800, y2: 410, stroke: C.red, "stroke-width": 2 }, g3);
    TX(g3, 800, 320, "3 training occurrences", { "font-size": 13.5, "text-anchor": "middle", fill: C.red, "font-weight": 700 });
    TX(g3, 800, 340, "almost no probability mass", { "font-size": 13, "text-anchor": "middle", fill: C.red });
    var g4 = S("g", {}, g);
    TX(g4, 620, 478, "the hidden state must also carry every fact it might repeat - it saturates, and rare names fall through", { "font-size": 13.5, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        fadeN2([g1, g2], t);
        g3.setAttribute("opacity", ease(clamp((t - 0.45) / 0.3, 0, 1)));
        g4.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
      }
    };
  });

/* ---- shared fade helper (staggered) ---- */
function fadeN2(gs, t) {
  for (var i = 0; i < gs.length; i++) {
    gs[i].setAttribute("opacity", ease(clamp((t - 0.14 * i) / 0.32, 0, 1)));
  }
}

/* ---- Scene 2: the pointer copies from a 100-word window ---- */
step("Scene 2 - The pointer scores every hidden state of the last 100 timesteps against a query, softmaxes the scores, then sums attention over all positions of the same word: repeats pool their evidence, never-seen words get zero.",
  "Eqs. 2-5:  q = tanh(W h + b);  z_i = q^T h_i;  a = softmax(z);  p_ptr(w) = sum of a_i over I(w, x)",
  function (g) {
    var g1 = S("g", {}, g);
    var q = { x: 60, y: 116, w: 170, h: 56 };
    S("rect", { x: q.x, y: q.y, width: q.w, height: q.h, rx: 8, fill: "#1b2430", stroke: C.teal, "stroke-width": 2 }, g1);
    TX(g1, q.x + q.w / 2, q.y + 24, "query q", { "font-size": 15, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
    TX(g1, q.x + q.w / 2, q.y + 44, "q = tanh(W h + b)", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
    /* window cells */
    var words = ["the", "market", "fell", "bruce", "rosenthal", "said", "that", "it", "was", "mr.", "rosenthal", "and", "shares", "rose", "yesterday", "on", "the", "floor", "of", "the", "nyse", "..."];
    var attn = [0.05, 0.06, 0.05, 0.18, 0.42, 0.10, 0.06, 0.05, 0.05, 0.12, 0.38, 0.06, 0.05, 0.05, 0.08, 0.05, 0.05, 0.05, 0.05, 0.05, 0.10, 0.04];
    var i, cx = 60, hot = [];
    for (i = 0; i < words.length; i++) {
      var isHot = words[i] === "rosenthal";
      if (isHot) hot.push(i);
      var cw = isHot ? 62 : 32;
      S("rect", { x: cx, y: 230, width: cw, height: 34, fill: isHot ? "#12271f" : "#1b2430", stroke: isHot ? C.teal : C.line, "stroke-width": isHot ? 2 : 1 }, g1);
      TX(g1, cx + cw / 2, 251, words[i].slice(0, isHot ? 9 : 6), { "font-size": isHot ? 10.5 : 9, "text-anchor": "middle", fill: isHot ? C.teal : C.sub, "font-weight": isHot ? 700 : 400 });
      /* attention bar */
      var bh = 6 + attn[i] * 90;
      S("rect", { x: cx + 3, y: 352 - bh, width: cw - 6, height: bh, fill: isHot ? C.teal : C.slate }, g1);
      cx += cw + 4;
    }
    S("line", { x1: 60, y1: 352, x2: 912, y2: 352, stroke: C.line, "stroke-width": 1.5 }, g1);
    TX(g1, 60, 376, "attention  a_i = softmax(z)_i   (bars above; window = last L = 100 timesteps, 22 shown)", { "font-size": 12.5, fill: C.dim });
    var g2 = S("g", {}, g);
    arrow(g2, 145, 172, 235, 226, C.teal, "5 4");
    arrow(g2, 175, 172, 481, 226, C.teal, "5 4");
    TX(g2, 520, 200, "z_i = q^T h_i", { "font-size": 13, fill: C.teal });
    var g3 = S("g", {}, g);
    S("rect", { x: 260, y: 396, width: 440, height: 58, rx: 8, fill: "#12271f", stroke: C.teal, "stroke-width": 2 }, g3);
    TX(g3, 480, 420, "sum over all positions of the word", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
    TX(g3, 480, 442, "p_ptr(rosenthal) = a_i + a_j   -   other words: 0", { "font-size": 14.5, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
    var g4 = S("g", {}, g);
    TX(g4, 480, 478, "copying pools every occurrence; a word that never occurred in the window gets zero pointer mass", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        fadeN2([g1, g2], t);
        g3.setAttribute("opacity", ease(clamp((t - 0.45) / 0.3, 0, 1)));
        g4.setAttribute("opacity", ease(clamp((t - 0.72) / 0.28, 0, 1)));
      }
    };
  });/* ---- Scene 3: the sentinel logit and the gate ---- */
step("Scene 3 - One extra logit - the sentinel - joins the attention softmax. Its weight is the gate g: tiny for a copyable rare name, huge for a common word. The copy-or-generate decision becomes a single differentiable choice.",
  "Eqs. 6-7:  a = softmax([z; q^T s]),  g = a[V+1]  - the sentinel's own softmax weight is the gate",
  function (g) {
    var g1 = S("g", {}, g);
    S("rect", { x: 60, y: 112, width: 300, height: 64, rx: 8, fill: "#1b2430", stroke: C.line }, g1);
    TX(g1, 210, 138, "window scores  z_i = q^T h_i", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    TX(g1, 210, 160, "L entries, one per timestep", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
    S("rect", { x: 420, y: 112, width: 240, height: 64, rx: 8, fill: "#241b2e", stroke: C.violet, "stroke-width": 2 }, g1);
    TX(g1, 540, 138, "sentinel logit  q^T s", { "font-size": 14, "text-anchor": "middle", fill: C.violet, "font-weight": 700 });
    TX(g1, 540, 160, "1 extra entry - same form", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
    S("rect", { x: 720, y: 112, width: 180, height: 64, rx: 8, fill: "#1b2430", stroke: C.line }, g1);
    TX(g1, 810, 138, "one softmax", { "font-size": 14, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g1, 810, 160, "over L + 1 entries", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
    arrow(g, 360, 144, 418, 144, C.line);
    arrow(g, 660, 144, 718, 144, C.violet);
    /* two stacked-mass examples */
    var g2 = S("g", {}, g);
    function massBar(y, title, sentW, note, sentCol) {
      TX(g2, 60, y - 8, title, { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var w = 560, x0 = 60;
      S("rect", { x: x0, y: y, width: w * (1 - sentW), height: 34, fill: C.slate }, g2);
      S("rect", { x: x0 + w * (1 - sentW), y: y, width: w * sentW, height: 34, fill: sentCol || C.violet }, g2);
      var labX = (1 - sentW) > 0.25 ? x0 + w * (1 - sentW) / 2 : x0 + w + 14;
      TX(g2, labX, y + 22, "window attention mass  1 - g", { "font-size": 13, "text-anchor": (1 - sentW) > 0.25 ? "middle" : "start", fill: C.ink });
      TX(g2, x0 + w / 2, y + 56, note, { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    }
    massBar(230, "predicting a rare name (target copied from the window)", 0.10, "g = 0.10  ->  pointer side takes 90% of the mass");
    massBar(330, "predicting a frequent word (nothing to copy)", 0.93, "g = 0.93  ->  the vocabulary softmax takes over", C.blue);
    var g3 = S("g", {}, g);
    S("rect", { x: 60, y: 408, width: 840, height: 56, rx: 8, fill: "#12271f", stroke: C.teal, "stroke-width": 2 }, g3);
    TX(g3, 480, 432, "g = a[V+1]: the sentinel's own softmax weight is the mixture gate", { "font-size": 15, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
    TX(g3, 480, 454, "gate and copy scores share one normalization - the decision is made where the evidence is", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    var g4 = S("g", {}, g);
    TX(g4, 480, 482, "(illustrative gate values; the mechanism, not the numbers, is the point)", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        fadeN2([g1], t);
        g2.setAttribute("opacity", ease(clamp((t - 0.2) / 0.3, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.55) / 0.3, 0, 1)));
        g4.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
      }
    };
  });

/* ---- Scene 4: the mixture ---- */
step("Scene 4 - The next-word distribution is a convex blend of the two. For a rare name almost all mass rides the pointer; for a frequent word almost all rides the vocabulary softmax. Both parts stay proper distributions.",
  "Eq. 6:  p(y_i | x_i) = g . p_vocab(y_i | x_i) + (1 - g) . p_ptr(y_i | x_i)",
  function (g) {
    var g1 = S("g", {}, g);
    function row(y, word, gval, pptr, plabel, note, col) {
      TX(g1, 60, y + 22, word, { "font-size": 16, "font-weight": 700, fill: col });
      var x0 = 200, w = 560;
      /* mixture bar: blue = g*p_vocab portion, teal = (1-g)*p_ptr portion */
      var vbw = w * gval * plabel[0];
      var ptw = w * (1 - gval) * plabel[1];
      S("rect", { x: x0, y: y, width: vbw, height: 34, fill: C.blue, opacity: 0.85 }, g1);
      S("rect", { x: x0 + vbw, y: y, width: ptw, height: 34, fill: C.teal, opacity: 0.9 }, g1);
      S("rect", { x: x0, y: y, width: w, height: 34, fill: "none", stroke: C.line, "stroke-width": 1 }, g1);
      TX(g1, x0 + w + 16, y + 22, "g = " + gval.toFixed(2), { "font-size": 13.5, fill: C.sub });
      TX(g1, x0, y + 54, note, { "font-size": 13, fill: C.sub });
    }
    TX(g1, 60, 122, "mass of the final mixture p(y_i | x_i), split by component", { "font-size": 14, fill: C.dim });
    /* rosenthal: g=0.10, pointer gives ~0.90 to the word, vocab ~0.01 */
    row(150, "rosenthal", 0.10, 0.90, [0.01, 1.0], "g . p_vocab is negligible; (1 - g) . p_ptr carries almost the whole word", C.teal);
    /* the: g=0.93 */
    row(250, "the", 0.93, 0.10, [1.0, 0.1], "frequent words flow through the vocabulary softmax as in a plain LSTM", C.blue);
    /* said: mixed */
    row(350, "said", 0.50, 0.50, [0.6, 0.4], "even frequent verbs can mix: the pointer copies recent usage ('he said')", C.violet);
    var g2 = S("g", {}, g);
    S("rect", { x: 60, y: 420, width: 840, height: 52, rx: 8, fill: "#1b2430", stroke: C.line }, g2);
    TX(g2, 480, 442, "p_vocab and p_ptr are each normalized; g is their learned blend - the whole model stays one distribution", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
    TX(g2, 480, 462, "the pointer distribution is renormalized by 1/(1 - g) so it sums to one   (Eq. 8)", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
    var g3 = S("g", {}, g);
    TX(g3, 480, 490, "(bar widths illustrate the mechanism, not measured probabilities)", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.4, 0, 1)));
        g2.setAttribute("opacity", ease(clamp((t - 0.5) / 0.3, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
      }
    };
  });/* ---- Scene 5: rare-word results (Figure 4) ---- */
step("Scene 5 - On Penn Treebank, words are sorted into ten equal-size frequency buckets. The mean log-perplexity gain over the plain LSTM grows as words get rarer - and qualitatively the pointer copies names like 'rosenthal' (3 training occurrences) from 65 timesteps back.",
  "Figure 4 & supplementary Figures 5-12: the mixture helps most exactly where the softmax helps least",
  function (g) {
    var g1 = S("g", {}, g);
    /* axis */
    var x0 = 90, yBase = 400, wMax = 520, i;
    S("line", { x1: x0, y1: yBase, x2: x0, y2: 130, stroke: C.line, "stroke-width": 1.5 }, g1);
    S("line", { x1: x0, y1: yBase, x2: x0 + wMax + 30, y2: yBase, stroke: C.line, "stroke-width": 1.5 }, g1);
    var ticks = [0.0, 0.5, 1.0, 1.5, 2.0, 2.5];
    for (i = 0; i < ticks.length; i++) {
      var ty = yBase - (ticks[i] / 2.5) * 250;
      S("line", { x1: x0 - 5, y1: ty, x2: x0 + wMax + 30, y2: ty, stroke: C.line, "stroke-width": 0.7, "stroke-dasharray": "3 4" }, g1);
      TX(g1, x0 - 12, ty + 5, ticks[i].toFixed(1), { "font-size": 12, "text-anchor": "end", fill: C.dim });
    }
    TX(g1, x0 - 12, 118, "mean difference in log perplexity", { "font-size": 12.5, fill: C.sub });
    /* ten buckets, growing toward rare (shape of Figure 4) */
    var shape = [0.28, 0.36, 0.44, 0.52, 0.62, 0.72, 0.82, 0.92, 1.02, 1.14];
    for (i = 0; i < 10; i++) {
      var bh = shape[i] * 250 * 0.88;
      var bx = x0 + 18 + i * 54;
      var col = i < 3 ? C.slate : (i < 7 ? C.blue : C.teal);
      S("rect", { x: bx, y: yBase - bh, width: 40, height: bh, fill: col, opacity: 0.9 }, g1);
      TX(g1, bx + 20, yBase + 20, String(i + 1), { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    }
    TX(g1, x0 + wMax / 2 + 20, yBase + 44, "word buckets of equal size  (frequent  ->  rare)", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    var g2 = S("g", {}, g);
    S("rect", { x: 690, y: 140, width: 230, height: 128, rx: 8, fill: "#1b2430", stroke: C.teal, "stroke-width": 1.5 }, g2);
    TX(g2, 805, 164, "'rosenthal' example", { "font-size": 14, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
    TX(g2, 805, 190, "3 training occurrences", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
    TX(g2, 805, 212, "copied from 65 timesteps back", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g2, 805, 234, "gate sends ~all mass to pointer", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g2, 805, 256, "(Figure 11, supplementary)", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    var g3 = S("g", {}, g);
    S("rect", { x: 690, y: 286, width: 230, height: 106, rx: 8, fill: "#1b2430", stroke: C.line }, g3);
    TX(g3, 805, 310, "long horizons work", { "font-size": 14, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g3, 805, 334, "attention reaches position 97", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g3, 805, 354, "of the 100-step window (Fig. 9)", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g3, 805, 376, "typical BPTT: only 35 steps", { "font-size": 13, "text-anchor": "middle", fill: C.orange });
    var g4 = S("g", {}, g);
    TX(g4, 400, 470, "even on PTB - a relative absence of rare words - the pointer helps directly; frequent words improve too", { "font-size": 13.5, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        fadeN2([g1], t);
        g2.setAttribute("opacity", ease(clamp((t - 0.4) / 0.3, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.6) / 0.3, 0, 1)));
        g4.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
      }
    };
  });

/* ---- Scene 6: headline results ---- */
step("Scene 6 - Headline: 70.9 test perplexity on Penn Treebank - state of the art at publication - with 21M parameters, below the 66M-parameter variational LSTM, and without Monte Carlo dropout averaging. WikiText-2: 80.8 vs 96.3.",
  "Tables 2-3: medium model = 2-layer LSTM, hidden 650; extra parameters over plain LSTM: H^2 + 2H",
  function (g) {
    var g1 = S("g", {}, g);
    var cnt = makeCounters(g1, [
      { x: 180, label: "PTB test perplexity", c: C.teal },
      { x: 480, label: "WikiText-2 test perplexity", c: C.teal },
      { x: 780, label: "parameters (medium)", c: C.ink }
    ]);
    var g2 = S("g", {}, g);
    /* comparison bars: PTB test perplexity */
    var rows = [
      ["Zaremba LSTM (large, 66M)", 78.4, C.slate],
      ["Gal variational LSTM (large, 66M)", 75.2, C.slate],
      ["Gal variational LSTM (large + MC)", 73.4, C.slate],
      ["Zilly RHN (32M)", 71.3, C.blue],
      ["Pointer Sentinel-LSTM (21M)", 70.9, C.teal]
    ];
    var y0 = 190, i;
    TX(g2, 60, 168, "Penn Treebank test perplexity (lower better)", { "font-size": 14, fill: C.sub });
    for (i = 0; i < rows.length; i++) {
      var y = y0 + i * 46;
      var bw = (rows[i][1] - 68) * 40;
      TX(g2, 60, y + 18, rows[i][0], { "font-size": 13, fill: i === 4 ? C.teal : C.sub, "font-weight": i === 4 ? 700 : 400 });
      S("rect", { x: 380, y: y, width: bw, height: 26, fill: rows[i][2], opacity: 0.9 }, g2);
      TX(g2, 380 + bw + 12, y + 18, rows[i][1].toFixed(1), { "font-size": 13.5, "text-anchor": "start", fill: i === 4 ? C.teal : C.ink, "font-weight": i === 4 ? 700 : 400 });
    }
    var g3 = S("g", {}, g);
    TX(g3, 920, 128, "a third of the parameters of the 66M variational LSTM,", { "font-size": 13.5, "text-anchor": "end", fill: C.sub });
    TX(g3, 920, 148, "no Monte Carlo dropout averaging at test time", { "font-size": 13.5, "text-anchor": "end", fill: C.sub });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        cnt.set(t > 0.5 ? ["70.9", "80.8", "21M"] : ["", "", ""]);
        g2.setAttribute("opacity", ease(clamp((t - 0.3) / 0.3, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
      }
    };
  });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Pointer Sentinel Mixture Models", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Merity, Xiong, Bradbury & Socher (ICLR 2017): mixing an LSTM softmax with a copying pointer", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
