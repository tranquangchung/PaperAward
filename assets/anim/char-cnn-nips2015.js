/*
 * PaperAward animation - Character-level Convolutional Networks for Text Classification
 * (Zhang, Zhao, LeCun, NIPS 2015)
 * Host contract: window.PaperAnim.mount(containerEl)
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

  /* horizontal bar row helper */
  function barRow(parent, x, y, row, scale, col) {
    TX(parent, x, y + 4, row.lab, { "font-size": 14, fill: row.lc || C.sub, "text-anchor": "end" });
    var bar = S("rect", { x: x + 12, y: y - 11, width: 0, height: 18, rx: 3, fill: col || C.blue, opacity: 0.9 }, parent);
    var val = TX(parent, x + 20, y + 4, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
    return {
      set: function (t) {
        var w = row.v * scale * ease(t);
        bar.setAttribute("width", w.toFixed(1));
        val.setAttribute("x", (x + 12 + w + 8).toFixed(1));
        val.textContent = row.dis || (row.v + "%");
      }
    };
  }

  function lcg(seed) {
    var s = seed;
    return function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  }

  /* ============ scene 1 - the problem: words vs raw characters ============ */
  step("In 2015 most text classifiers assumed words: tokenize, map to a vocabulary, embed - and pay for out-of-vocabulary words, tokenization choices, and brittle pre-processing on noisy user text. This paper asks a blunt question: treat text the way vision treats pixels - as a raw character signal - and see whether a plain ConvNet can compete. Answer: yes, but only once the dataset is big.",
    "Sec 1: delete the vocabulary - text as raw signal, like images are for CNNs",
    function (g) {
      var els = [];
      els.push(TX(g, 24, 130, "The word pipeline (status quo)", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      var stages = ["text", "tokenize", "vocabulary", "embeddings", "model"];
      var i, xs = [24, 140, 280, 420, 570];
      for (i = 0; i < stages.length; i++) {
        els.push(S("rect", { x: xs[i], y: 148, width: i === 4 ? 110 : 100, height: 40, rx: 6, fill: "#141b23", stroke: C.line }, g));
        els.push(TX(g, xs[i] + (i === 4 ? 55 : 50), 173, stages[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
        if (i < 4) els = els.concat(ARW(g, xs[i] + (i === 4 ? 110 : 100) + 2, 168, xs[i + 1] - 4, 168, C.dim));
      }
      els.push(TX(g, 24, 222, "costs: a vocabulary, OOV words, tokenization choices,", { "font-size": 14, fill: C.red }));
      els.push(TX(g, 24, 242, "pre-processing that breaks on misspellings and emoji", { "font-size": 14, fill: C.red }));

      els.push(TX(g, 24, 292, "The alternative: raw characters", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      var chars = "Terrible!!! food w";
      for (i = 0; i < chars.length; i++) {
        els.push(S("rect", { x: 24 + i * 26, y: 310, width: 22, height: 30, rx: 3, fill: "#141b23", stroke: C.teal, opacity: 0.9 }, g));
        els.push(TX(g, 35 + i * 26, 330, chars[i], { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
      }
      els.push(TX(g, 24, 372, "one-hot over a 70-symbol alphabet, backward-quantized to length 1014", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 560, 310, "Question:", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 560, 334, "can a plain ConvNet on raw", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 560, 354, "characters match the word", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 560, 374, "models at scale?", { "font-size": 14, fill: C.sub }));

      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "symbol alphabet" },
        { x: 480, c: C.orange, label: "input length (chars)" },
        { x: 760, c: C.blue, label: "vocabularies needed" }
      ]);
      ctr.set(["70", "1014", "0"]);
      ctr.hide(1);
      return {
        update: function (t) {
          stagger(els, t);
          ctr.hide(ease(clamp(t * 2 - 1, 0, 1)));
        }
      };
    });
  /* ============ scene 2 - architecture ============ */
  step("The model is deliberately plain: 9 layers - six 1-D convolutions then three fully connected layers. Input is the backward-quantized character stream: each character is a 1-of-70 one-hot vector, fixed length 1014, most recent characters first so the FC layers can key on the latest reading. Conv layers 1-2 use kernel 7 with max-pool 3; layers 3-6 kernel 3; 1024 features (large) or 256 (small). FC stack: 2048/1024 units, two dropout-0.5 modules, softmax output.",
    "Sec 2.3 + Tables 1-2: 6 conv layers + 3 FC layers, dropout 0.5, softmax",
    function (g) {
      var els = [];
      /* character stream */
      var i, stream = [];
      for (i = 0; i < 18; i++) {
        stream.push(S("rect", { x: 24 + i * 14, y: 140, width: 11, height: 34, fill: "#141b23", stroke: C.teal, opacity: 0.85 }, g));
      }
      els.push(TX(g, 24, 128, "one-hot chars, length 1014, backward order", { "font-size": 13.5, fill: C.dim }));
      /* conv stack: 6 blocks shrinking */
      var bw = [70, 60, 50, 42, 36, 30], bx = 320, by = 120, k;
      for (k = 0; k < 6; k++) {
        els.push(S("rect", { x: bx, y: by + 100 - bw[k], width: 46, height: bw[k] * 2, rx: 3, fill: k < 2 ? C.blue : C.teal, opacity: 0.75 }, g));
        bx += 56;
      }
      els.push(TX(g, 320, 300, "6 conv layers", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 320, 322, "k=7 + pool: layers 1-2", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 320, 342, "k=3: layers 3-6", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 320, 362, "1024 feats (Lg) / 256 (Sm)", { "font-size": 13, fill: C.dim }));
      /* FC layers */
      els.push(S("rect", { x: 700, y: 150, width: 40, height: 130, rx: 3, fill: C.orange, opacity: 0.8 }, g));
      els.push(S("rect", { x: 756, y: 165, width: 40, height: 100, rx: 3, fill: C.orange, opacity: 0.7 }, g));
      els.push(S("rect", { x: 812, y: 180, width: 34, height: 70, rx: 3, fill: C.red, opacity: 0.85 }, g));
      els.push(TX(g, 700, 316, "3 FC layers", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 700, 338, "2048 / 1024 units", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 700, 358, "dropout 0.5 x 2", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 700, 378, "softmax over classes", { "font-size": 13, fill: C.dim }));
      els = els.concat(ARW(g, 288, 157, 314, 157, C.teal));
      els = els.concat(ARW(g, 668, 215, 694, 215, C.orange));
      els.push(TX(g, 292, 145, "stream", { "font-size": 12.5, fill: C.teal }));
      els.push(TX(g, 654, 203, "feats", { "font-size": 12, fill: C.orange }));
      els.push(TX(g, 24, 240, "temporal max-pooling after", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 24, 260, "layers 1, 2, 6 (width 3) -", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 24, 280, "the trick that made >6-layer", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 24, 300, "ConvNets trainable", { "font-size": 13.5, fill: C.sub }));

      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "conv layers" },
        { x: 440, c: C.blue, label: "FC layers" },
        { x: 680, c: C.orange, label: "total depth" },
        { x: 880, c: C.red, label: "dropout" }
      ]);
      ctr.set(["6", "3", "9", "0.5"]);
      ctr.hide(1);
      return {
        update: function (t) {
          stagger(els, t);
          var e = ease(clamp(t * 1.6 - 0.4, 0, 1));
          for (var j = 0; j < stream.length; j++) stream[j].setAttribute("opacity", (0.85 * clamp(e * 3 - j * 0.1, 0, 1)).toFixed(2));
          ctr.hide(ease(clamp(t * 2 - 1, 0, 1)));
        }
      };
    });
  /* ============ scene 3 - core modules ============ */
  step("Three modules do all the work. The 1-D convolution slides a width-k filter over the sequence: each output is a weighted sum of k inputs plus a bias. Temporal max-pooling keeps the largest response over a window of 3 - translation-invariant and it is what made depths beyond 6 layers trainable. The rectifier h(x)=max(0,x) adds nonlinearity, replacing the tanh of earlier ConvNets for faster training.",
    "Eqs 1-3: conv, temporal max-pool, rectifier - all 1-D over the character axis",
    function (g) {
      var els = [];
      /* --- left card: conv slide --- */
      els.push(S("rect", { x: 24, y: 110, width: 560, height: 280, rx: 6, fill: "#131a22", stroke: C.line }, g));
      els.push(TX(g, 44, 140, "1. Convolution (Eq 1):  h(y) = sum_x f(x) g(y*d - x + c)", { "font-size": 15, fill: C.ink }));
      /* signal row */
      var sig = [], i;
      for (i = 0; i < 26; i++) sig.push(S("rect", { x: 48 + i * 20, y: 170, width: 16, height: 26, fill: "#1b2530", stroke: C.line }, g));
      /* kernel window slides */
      var win = S("rect", { x: 44, y: 164, width: 76, height: 38, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      var out = S("rect", { x: 48, y: 228, width: 16, height: 26, fill: C.teal, opacity: 0 }, g);
      els.push(win, out);
      els.push(TX(g, 48, 278, "kernel width k slides by stride d over the character signal", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 48, 302, "y: output index   x: position in kernel   c = k - d + 1", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 48, 326, "kernel 7 after layers 1-2; kernel 3 after; stride 1", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 48, 358, "one filter = one learned feature detector", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 48, 380, "1024 filters per conv layer (large model)", { "font-size": 13.5, fill: C.sub }));
      /* --- right card: pool + relu --- */
      els.push(S("rect", { x: 612, y: 110, width: 340, height: 132, rx: 6, fill: "#131a22", stroke: C.line }, g));
      els.push(TX(g, 630, 140, "2. Temporal max-pool (Eq 2)", { "font-size": 15, fill: C.ink }));
      els.push(TX(g, 630, 164, "h(y) = max_x g(y*d - x + c),  k = 3", { "font-size": 14, fill: C.teal }));
      els.push(TX(g, 630, 192, "keeps the strongest local response -", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 630, 212, "enabled training past 6 layers", { "font-size": 13, fill: C.dim }));
      els.push(S("rect", { x: 612, y: 258, width: 340, height: 132, rx: 6, fill: "#131a22", stroke: C.line }, g));
      els.push(TX(g, 630, 288, "3. Rectifier (Eq 3)", { "font-size": 15, fill: C.ink }));
      els.push(TX(g, 630, 312, "h(x) = max{0, x}", { "font-size": 14, fill: C.orange }));
      els.push(TX(g, 630, 340, "faster than tanh - no saturating", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 630, 360, "gradients, deeper nets train", { "font-size": 13, fill: C.dim }));
      /* relu mini-curve */
      var rx0 = 878, ry0 = 370;
      els.push(S("path", { d: "M " + rx0 + " " + ry0 + " L " + (rx0 + 22) + " " + (ry0 - 22) + " L " + (rx0 + 52) + " " + (ry0 - 22), stroke: C.orange, "stroke-width": 2, fill: "none" }, g));
      els.push(ARW(g, rx0, ry0 + 6, rx0 + 60, ry0 + 6, C.dim));
      els.push(ARW(g, rx0 - 4, ry0 + 12, rx0 - 4, ry0 - 30, C.dim));
      /* kernel animation state */
      var kx = 0;
      return {
        update: function (t) {
          stagger(els, t);
          var cyc = (t * 2) % 1;
          kx = 44 + cyc * 470;
          win.setAttribute("x", kx.toFixed(1));
          var op = cyc < 0.9 ? clamp(t * 3 - 0.5, 0, 1) : clamp((1 - cyc) * 10, 0, 1) * clamp(t * 3 - 0.5, 0, 1);
          out.setAttribute("x", (kx + 30).toFixed(1));
          out.setAttribute("opacity", (0.85 * op).toFixed(2));
        }
      };
    });
  /* ============ scene 4 - Table 4 bars ============ */
  step("Test error on two very different regimes, from Table 4. Yelp Full (650K train, 50K test; raw noisy reviews): the char ConvNet hits 38.04% vs 42.01% bag-of-words and 45.20% n-gram TFIDF - and beats the LSTM's 41.83%. Amazon Polarity (3.6M train): 5.50% vs BoW 9.60% and LSTM 6.10%. Bag-of-means - averaging word2vec vectors - is worse than BoW on every dataset in Table 4: 18.39% vs 9.60% on Amazon P.",
    "Table 4: test error % - lower is better; ConvNet column highlighted in teal",
    function (g) {
      var els = [];
      els.push(TX(g, 24, 118, "Yelp Full - raw user text, 50K train (error %)", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      var scale1 = 10;
      var rowY = 136;
      var rowsY = [
        { lab: "BoW", v: 42.01, lc: C.sub }, { lab: "n-gram TFIDF", v: 45.20, lc: C.sub },
        { lab: "LSTM", v: 41.83, lc: C.sub }, { lab: "Conv (full+th)", v: 38.04, lc: C.teal }
      ];
      var bars1 = [];
      for (var i = 0; i < rowsY.length; i++) bars1.push(barRow(g, 128, rowY + i * 34, rowsY[i], scale1, i === 3 ? C.teal : C.blue));
      els.push(TX(g, 24, 292, "Amazon Full - 650K train (error %)", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      var rowsA = [
        { lab: "BoW", v: 9.60, lc: C.sub }, { lab: "LSTM", v: 6.10, lc: C.sub },
        { lab: "Conv (Sm)", v: 5.50, lc: C.teal }
      ];
      var barsA = [];
      for (i = 0; i < rowsA.length; i++) barsA.push(barRow(g, 128, 310 + i * 34, rowsA[i], 34, i === 2 ? C.teal : C.blue));
      els.push(TX(g, 700, 310, "Bag-of-means (Amazon P):", { "font-size": 13.5, fill: C.dim }));
      els.push(TX(g, 700, 332, "18.39% error vs 9.60% BoW -", { "font-size": 13.5, fill: C.red }));
      els.push(TX(g, 700, 354, "worst on ALL 8 datasets", { "font-size": 13.5, fill: C.red }));
      els.push(TX(g, 700, 388, "Yelp Full ablation: 39.62", { "font-size": 13.5, fill: C.dim }));
      els.push(TX(g, 700, 410, "lowercase -> 38.40 full ->", { "font-size": 13.5, fill: C.dim }));
      els.push(TX(g, 700, 432, "38.04 full + thesaurus", { "font-size": 13.5, fill: C.dim }));
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.8 - 0.2, 0, 1));
          for (i = 0; i < bars1.length; i++) bars1[i].set(e);
          for (i = 0; i < barsA.length; i++) barsA[i].set(clamp(t * 1.8 - 0.5, 0, 1));
          stagger(els, clamp(t * 2, 0, 1));
        }
      };
    });
  /* ============ scene 5 - crossover + headline ============ */
  step("The headline finding is a crossover, not a knockout. On the smaller sets - AG news (120K) and Sogou - n-gram TFIDF still wins (7.64% vs 9.51% on AG). Once training data reaches millions - Amazon 3.6M - the character ConvNet wins outright: 5.50% vs 8.46% TFIDF and 9.60% BoW. The paper notes that misspellings and emoticons may be learnt from characters (Section 1).",
    "Sec 3.2 + Table 4: no free lunch - the best model depends on dataset size",
    function (g) {
      var els = [];
      /* crossover chart */
      els.push(S("rect", { x: 24, y: 108, width: 560, height: 250, rx: 6, fill: "#131a22", stroke: C.line }, g));
      var ox = 90, oy = 320, ow = 440, oh = 170;
      els.push(ARW(g, ox, oy, ox + ow, oy, C.dim));
      els.push(ARW(g, ox, oy, ox, oy - oh, C.dim));
      els.push(TX(g, ox + 330, oy - 10, "training size (log)  ->", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 30, oy - oh + 8, "error %", { "font-size": 13, fill: C.dim }));
      /* two lines: TFIDF (flat-ish, wins small) and ConvNet (drops with scale) */
      var tf = S("path", { d: "M " + (ox + 20) + " 160 L " + (ox + 420) + " 200", stroke: C.orange, "stroke-width": 3, fill: "none" }, g);
      var cv = S("path", { d: "M " + (ox + 20) + " 250 L " + (ox + 420) + " 150", stroke: C.teal, "stroke-width": 3, fill: "none" }, g);
      var xMark = ox + 220;
      els.push(S("line", { x1: xMark, y1: oy, x2: xMark, y2: 130, stroke: C.dim, "stroke-dasharray": "4 4" }, g));
      els.push(TX(g, xMark + 8, 138, "crossover ~500K", { "font-size": 13, fill: C.ink }));
      els.push(TX(g, ox + 20, 148, "n-gram TFIDF", { "font-size": 13.5, fill: C.orange }));
      els.push(TX(g, ox + 20, 274, "char ConvNet", { "font-size": 13.5, fill: C.teal }));
      /* dataset labels */
      els.push(TX(g, ox + 6, 348, "AG 120K", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, ox + 130, 348, "Yelp 50-650K", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, ox + 330, 348, "Amz 3.0-3.6M", { "font-size": 12, fill: C.dim }));
      /* right column cards */
      els.push(S("rect", { x: 612, y: 108, width: 340, height: 76, rx: 6, fill: "#131a22", stroke: C.line }, g));
      els.push(TX(g, 630, 136, "Case matters at scale", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 630, 158, "lowercase-only ConvNet ties or beats case", { "font-size": 12.5, fill: C.dim }));
      els.push(TX(g, 630, 176, "aware ConvNet on big sets - case can hurt", { "font-size": 12.5, fill: C.dim }));
      els.push(S("rect", { x: 612, y: 198, width: 340, height: 76, rx: 6, fill: "#131a22", stroke: C.line }, g));
      els.push(TX(g, 630, 226, "Task-agnostic", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 630, 248, "same architecture wins on topics, ratings", { "font-size": 12.5, fill: C.dim }));
      els.push(TX(g, 630, 266, "and intent - the semantics don't matter", { "font-size": 12.5, fill: C.dim }));
      els.push(S("rect", { x: 612, y: 288, width: 340, height: 70, rx: 6, fill: "#131a22", stroke: C.line }, g));
      els.push(TX(g, 630, 316, "Raw signal is enough", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 630, 338, "no tokenization, no vocab, no embeddings", { "font-size": 12.5, fill: C.dim }));
      /* counters */
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "Yelp Full err % (vs BoW 42.01)" },
        { x: 520, c: C.teal, label: "Amz P err % (vs BoW 9.60)" },
        { x: 800, c: C.orange, label: "datasets tested" }
      ]);
      ctr.set(["38.04", "5.50", "8"]);
      ctr.hide(1);
      return {
        update: function (t) {
          stagger(els, t);
          var e = ease(clamp(t * 2 - 0.4, 0, 1));
          ctr.hide(ease(clamp(t * 2 - 1, 0, 1)));
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "12px";
    root.style.padding = "10px 10px 8px";
    root.style.boxShadow = "0 2px 18px rgba(0,0,0,0.45)";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 24, 54, "Character-level Convolutional Networks for Text Classification", {
      "font-size": 24, "font-weight": 800, fill: C.ink
    });
    TX(svg, 24, 84, "Zhang, Zhao, LeCun (NIPS 2015) - text as raw signal: a plain 1-D ConvNet on characters beats words at scale", {
      "font-size": 15, fill: C.sub
    });
    S("line", { x1: 24, y1: 496, x2: 936, y2: 496, stroke: C.line }, svg);
    var capTx = null, indTx = null, btnPrev, btnPause, btnNext;
    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      var ft = TX(g, 24, 522, st.footer, { "font-size": 14.5, fill: C.dim });
      var scene = st.build(g);
      return { g: g, scene: scene, st: st, ft: ft };
    });
    var DUR = 2600, HOLD = 500;
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:8px;";
    function mkBtn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      return b;
    }
    btnPrev = mkBtn("Prev"); btnPause = mkBtn("Pause"); btnNext = mkBtn("Next");
    capTx = document.createElement("span");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:13.5px;line-height:1.4;";
    indTx = document.createElement("span");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    bar.appendChild(btnPrev); bar.appendChild(btnPause); bar.appendChild(btnNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);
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
      scenes[state.idx].scene.update(clamp(state.t, 0, 1));
      scenes[state.idx].ft.setAttribute("opacity", 1);
      capTx.textContent = scenes[state.idx].st.caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      btnPause.textContent = state.playing ? "Pause" : "Play";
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
    btnPrev.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnNext.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnPause.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };
    state.raf = requestAnimationFrame(tick);
    render();
    el._pwaDestroy = function () {
      if (state.raf) cancelAnimationFrame(state.raf);
      el.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();