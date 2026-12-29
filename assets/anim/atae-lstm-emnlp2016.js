/* Attention-based LSTM for Aspect-level Sentiment Classification (EMNLP 2016)
 * - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/atae-lstm-emnlp2016.js"></script>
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
  /* ---------- scene 1: one sentence, two aspects ---------- */
  step("One sentence, two aspects - polarity flips with the aspect",
    "'The appetizers are ok, but the service is slow.' - food: neutral, service: negative",
    function (g) {
      TX(g, 60, 128, "One sentence, two aspects", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var words = ["The", "appetizers", "are", "ok,", "but", "the", "service", "is", "slow"];
      for (var i = 0; i < words.length; i++) {
        S("rect", { x: 60 + i * 93, y: 150, width: 85, height: 30, rx: 6, fill: "#182029", stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 60 + i * 93 + 42, 170, words[i], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      }
      var okHL = S("rect", { x: 60 + 3 * 93, y: 150, width: 85, height: 30, rx: 6, fill: C.teal, opacity: 0 }, g);
      var svcHL = S("rect", { x: 60 + 6 * 93, y: 150, width: 85, height: 30, rx: 6, fill: C.red, opacity: 0 }, g);
      var slowHL = S("rect", { x: 60 + 8 * 93, y: 150, width: 85, height: 30, rx: 6, fill: C.red, opacity: 0 }, g);

      S("rect", { x: 60, y: 205, width: 840, height: 80, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 78, 232, "aspect = food", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var fRead = TX(g, 300, 232, "attention reads 'ok,'", { "font-size": 13, fill: C.sub });
      var fPred = TX(g, 790, 232, "-> neutral", { "font-size": 15, fill: C.teal, "font-weight": 700 });

      S("rect", { x: 60, y: 305, width: 840, height: 80, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 78, 332, "aspect = service", { "font-size": 14, fill: C.red, "font-weight": 700 });
      var sRead = TX(g, 300, 332, "attention reads 'service' + 'slow'", { "font-size": 13, fill: C.sub });
      var sPred = TX(g, 790, 332, "-> negative", { "font-size": 15, fill: C.red, "font-weight": 700 });

      var big = TX(g, 480, 430, "same LSTM, same sentence - the aspect decides which words get read", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var big2 = TX(g, 480, 458, "a plain encoder produces one h_N and cannot flip", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        okHL.setAttribute("opacity", clamp((t - 0.15) * 3, 0, 1) * 0.35);
        fRead.setAttribute("opacity", clamp((t - 0.2) * 3, 0, 1));
        fPred.setAttribute("opacity", clamp((t - 0.3) * 3, 0, 1));
        svcHL.setAttribute("opacity", clamp((t - 0.45) * 3, 0, 1) * 0.35);
        slowHL.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1) * 0.35);
        sRead.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
        sPred.setAttribute("opacity", clamp((t - 0.65) * 3, 0, 1));
        big.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1));
        big2.setAttribute("opacity", clamp((t - 0.85) * 3, 0, 1));
      } };
    });

  /* ---------- scene 2: plain LSTM baseline ---------- */
  step("Baseline: plain LSTM encodes the sentence once",
    "eqs (1)-(6): gated cell state c_t; hidden h_t = o_t . tanh(c_t); h_N is the sentence vector",
    function (g) {
      TX(g, 60, 128, "Baseline: plain LSTM - one encoding for the whole sentence", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 70 + i * 230, y: 170, width: 180, height: 56, rx: 8, fill: "#182029", stroke: C.sub, "stroke-width": 1.2 }, g);
        TX(g, 70 + i * 230 + 90, 194, "LSTM cell", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
        TX(g, 70 + i * 230 + 90, 214, "gates f_t, i_t, o_t", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
        if (i < 2) S("line", { x1: 70 + i * 230 + 180, y1: 198, x2: 70 + (i + 1) * 230, y2: 198, stroke: C.sub, "stroke-width": 1.4 }, g);
      }
      TX(g, 70, 252, "x_1 ... x_N   (GloVe word embeddings, dim 300)", { "font-size": 11, fill: C.dim });
      var hN = S("rect", { x: 740, y: 176, width: 90, height: 44, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g);
      var hNT = TX(g, 785, 203, "h_N", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      S("line", { x1: 710, y1: 198, x2: 740, y2: 198, stroke: C.sub, "stroke-width": 1.4 }, g);
      var sm = S("rect", { x: 560, y: 280, width: 270, height: 46, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g);
      var smT = TX(g, 695, 308, "softmax -> positive / negative / neutral", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var smLine = S("line", { x1: 785, y1: 220, x2: 785, y2: 280, stroke: C.sub, "stroke-width": 1.4, opacity: 0 }, g);
      var bad = TX(g, 60, 380, "aspect-blind: the same sentence always yields the same polarity", { "font-size": 14, fill: C.red, opacity: 0 });
      var eqs = TX(g, 60, 410, "c_t = f_t . c_{t-1} + i_t . tanh(W_c X + b_c),   h_t = o_t . tanh(c_t),   X = [h_{t-1}; x_t]", { "font-size": 11, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        hN.setAttribute("opacity", clamp((t - 0.25) * 3, 0, 1));
        hNT.setAttribute("opacity", clamp((t - 0.25) * 3, 0, 1));
        smLine.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
        sm.setAttribute("opacity", clamp((t - 0.45) * 3, 0, 1));
        smT.setAttribute("opacity", clamp((t - 0.45) * 3, 0, 1));
        eqs.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
        bad.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1));
      } };
    });

  /* ---------- scene 3: AT-LSTM attention pipeline ---------- */
  step("AT-LSTM: score every word against the aspect",
    "eqs (7)-(11): M, alpha, r = H alpha^T, h*, y - only W_v and w change per aspect",
    function (g) {
      TX(g, 60, 128, "AT-LSTM: attention conditioned on the aspect", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var b1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 160, width: 170, height: 56, rx: 8, fill: "#182029", stroke: C.sub, "stroke-width": 1.2 }, b1);
      TX(b1, 145, 184, "H = [h_1 ... h_N]", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(b1, 145, 204, "hidden states", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      var b2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 246, width: 170, height: 44, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.2 }, b2);
      TX(b2, 145, 273, "v_a  aspect embedding", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
      var bM = S("g", { opacity: 0 }, g);
      S("rect", { x: 300, y: 170, width: 220, height: 80, rx: 8, fill: "#182029", stroke: C.sub, "stroke-width": 1.2 }, bM);
      TX(bM, 410, 200, "M = tanh([W_h H ;", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      TX(bM, 410, 218, " W_v v_a (x) e_N ])", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      TX(bM, 410, 240, "aspect repeated per word", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      var bA = S("g", { opacity: 0 }, g);
      S("rect", { x: 580, y: 170, width: 160, height: 56, rx: 8, fill: "#182029", stroke: C.sub, "stroke-width": 1.2 }, bA);
      TX(bA, 660, 194, "alpha = softmax(w^T M)", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      TX(bA, 660, 214, "per-word weights", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      var bR = S("g", { opacity: 0 }, g);
      S("rect", { x: 790, y: 170, width: 110, height: 56, rx: 8, fill: "#182029", stroke: C.sub, "stroke-width": 1.2 }, bR);
      TX(bR, 845, 194, "r = H alpha^T", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      TX(bR, 845, 214, "weighted sum", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 230, y1: 188, x2: 300, y2: 200, stroke: C.sub, "stroke-width": 1.4 }, bM);
      S("line", { x1: 230, y1: 268, x2: 300, y2: 230, stroke: C.teal, "stroke-width": 1.4 }, bM);
      S("line", { x1: 520, y1: 198, x2: 580, y2: 198, stroke: C.sub, "stroke-width": 1.4 }, bA);
      S("line", { x1: 740, y1: 198, x2: 790, y2: 198, stroke: C.sub, "stroke-width": 1.4 }, bR);
      var bH = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 280, width: 250, height: 50, rx: 8, fill: "#182029", stroke: C.sub, "stroke-width": 1.2 }, bH);
      TX(bH, 685, 302, "h* = tanh(W_p r + W_x h_N)", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      TX(bH, 685, 320, "attended + last hidden state", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 845, y1: 226, x2: 845, y2: 305, stroke: C.sub, "stroke-width": 1.4 }, bH);
      S("line", { x1: 845, y1: 305, x2: 810, y2: 305, stroke: C.sub, "stroke-width": 1.4 }, bH);
      var bY = S("g", { opacity: 0 }, g);
      S("rect", { x: 300, y: 280, width: 220, height: 50, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.2 }, bY);
      TX(bY, 410, 302, "y = softmax(W_s h* + b_s)", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      TX(bY, 410, 320, "positive / negative / neutral", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 560, y1: 305, x2: 520, y2: 305, stroke: C.sub, "stroke-width": 1.4 }, bY);
      var n1 = TX(g, 60, 400, "r replaces the last hidden state - the sentence is re-read through the aspect", { "font-size": 12, fill: C.teal, opacity: 0 });
      var n2 = TX(g, 60, 424, "one trained encoder serves every aspect: W_h, H are shared, only W_v and w rescore", { "font-size": 12, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        b1.setAttribute("opacity", clamp(t * 3, 0, 1));
        b2.setAttribute("opacity", clamp((t - 0.12) * 3, 0, 1));
        bM.setAttribute("opacity", clamp((t - 0.25) * 3, 0, 1));
        bA.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
        bR.setAttribute("opacity", clamp((t - 0.52) * 3, 0, 1));
        bH.setAttribute("opacity", clamp((t - 0.64) * 3, 0, 1));
        bY.setAttribute("opacity", clamp((t - 0.74) * 3, 0, 1));
        n1.setAttribute("opacity", clamp((t - 0.82) * 3, 0, 1));
        n2.setAttribute("opacity", clamp((t - 0.88) * 3, 0, 1));
      } };
    });

  /* ---------- scene 4: ATAE-LSTM input path ---------- */
  step("ATAE-LSTM: the aspect also enters every input word",
    "Fig. 3: [w_t ; v_a] feeds each cell, so h_t already knows the aspect before attention runs",
    function (g) {
      TX(g, 60, 128, "ATAE-LSTM: aspect appended to every input", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var vs = [];
      for (var i = 0; i < 6; i++) {
        S("rect", { x: 70 + i * 130, y: 160, width: 120, height: 34, rx: 6, fill: "#182029", stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 70 + i * 130 + 60, 182, "w_" + (i + 1), { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        S("line", { x1: 70 + i * 130 + 60, y1: 194, x2: 70 + i * 130 + 60, y2: 206, stroke: C.sub, "stroke-width": 1.2 }, g);
        var vb = S("g", { opacity: 0 }, g);
        S("rect", { x: 70 + i * 130, y: 206, width: 120, height: 26, rx: 6, fill: C.teal, "fill-opacity": 0.18, stroke: C.teal, "stroke-width": 1 }, vb);
        TX(vb, 70 + i * 130 + 60, 224, "v_a", { "font-size": 11, fill: C.teal, "text-anchor": "middle" });
        vs.push(vb);
      }
      for (var j = 0; j < 4; j++) {
        S("rect", { x: 70 + j * 200, y: 280, width: 170, height: 52, rx: 8, fill: "#182029", stroke: C.sub, "stroke-width": 1.2 }, g);
        TX(g, 70 + j * 200 + 85, 302, "LSTM cell", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
        TX(g, 70 + j * 200 + 85, 320, "h_t aspect-aware", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
        S("line", { x1: 70 + j * 130 + 60, y1: 232, x2: 70 + j * 200 + 85, y2: 280, stroke: C.teal, "stroke-width": 1.2 }, g);
        if (j < 3) S("line", { x1: 70 + j * 200 + 170, y1: 306, x2: 70 + (j + 1) * 200, y2: 306, stroke: C.sub, "stroke-width": 1.4 }, g);
      }
      var n1 = TX(g, 60, 372, "h_t now encodes word + aspect, so alpha models the word-aspect dependence", { "font-size": 12, fill: C.dim, opacity: 0 });
      var c1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 120, y: 396, width: 200, height: 40, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, c1);
      TX(c1, 220, 421, "AT-LSTM   83.1", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var c2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 380, y: 396, width: 200, height: 40, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, c2);
      TX(c2, 480, 421, "AE-LSTM   82.5", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var c3 = S("g", { opacity: 0 }, g);
      S("rect", { x: 640, y: 396, width: 220, height: 40, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4 }, c3);
      TX(c3, 750, 421, "ATAE-LSTM   84.0", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      var n2 = TX(g, 480, 466, "three-way accuracy, restaurant aspect-level (Table 2) - both paths add up", { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < 6; i++) vs[i].setAttribute("opacity", clamp((t - 0.15 - i * 0.03) * 3, 0, 1));
        n1.setAttribute("opacity", clamp((t - 0.45) * 3, 0, 1));
        c1.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
        c2.setAttribute("opacity", clamp((t - 0.65) * 3, 0, 1));
        c3.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1));
        n2.setAttribute("opacity", clamp((t - 0.85) * 3, 0, 1));
      } };
    });

  /* ---------- scene 5: attention visualizations ---------- */
  step("Figure 4: the aspect moves the attention weights",
    "color depth = alpha; a multi-word phrase and two keypoints are both caught",
    function (g) {
      TX(g, 60, 128, "Attention visualizations (Figure 4)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 180, "service", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var wa = ["The", "staff", "gave", "the", "fastest", "delivery", "times"];
      for (var i = 0; i < wa.length; i++) {
        S("rect", { x: 150 + i * 105, y: 160, width: 98, height: 30, rx: 6, fill: "#182029", stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 150 + i * 105 + 49, 180, wa[i], { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      }
      var ha = [];
      [4, 5, 6].forEach(function (k) {
        ha.push(S("rect", { x: 150 + k * 105, y: 160, width: 98, height: 30, rx: 6, fill: C.teal, opacity: 0 }, g));
      });
      TX(g, 60, 300, "food", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      var wb = ["The", "pizza", "was", "tasteless", "and", "too", "sweet"];
      for (var j = 0; j < wb.length; j++) {
        S("rect", { x: 150 + j * 105, y: 280, width: 98, height: 30, rx: 6, fill: "#182029", stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 150 + j * 105 + 49, 300, wb[j], { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      }
      var hb = [];
      [3, 5, 6].forEach(function (k) {
        hb.push(S("rect", { x: 150 + k * 105, y: 280, width: 98, height: 30, rx: 6, fill: C.orange, opacity: 0 }, g));
      });
      var n1 = TX(g, 60, 360, "(a) 'fastest delivery times' - a multi-semantic phrase that fits other aspects too", { "font-size": 12, fill: C.dim, opacity: 0 });
      var n2 = TX(g, 60, 384, "(b) two keypoints in one sentence: 'tasteless' AND 'too sweet'", { "font-size": 12, fill: C.dim, opacity: 0 });
      var big = TX(g, 480, 440, "the aspect, not the sentence, decides what is important", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        ha[0].setAttribute("opacity", clamp((t - 0.15) * 3, 0, 1) * 0.5);
        ha[1].setAttribute("opacity", clamp((t - 0.25) * 3, 0, 1) * 0.5);
        ha[2].setAttribute("opacity", clamp((t - 0.35) * 3, 0, 1) * 0.5);
        hb[0].setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1) * 0.5);
        hb[1].setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1) * 0.5);
        hb[2].setAttribute("opacity", clamp((t - 0.68) * 3, 0, 1) * 0.5);
        n1.setAttribute("opacity", clamp((t - 0.45) * 3, 0, 1));
        n2.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1));
        big.setAttribute("opacity", clamp((t - 0.85) * 3, 0, 1));
      } };
    });

  /* ---------- scene 6: results ---------- */
  step("SemEval 2014 Task 4: attention + aspect input win on restaurants",
    "Table 2 three-way accuracy; laptops (Table 4) are the honest caveat",
    function (g) {
      TX(g, 60, 128, "Restaurant aspect-level accuracy, three-way (Table 2)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var models = [["LSTM", 82.0], ["TD-LSTM", 82.6], ["TC-LSTM", 81.9], ["AE-LSTM", 82.5], ["AT-LSTM", 83.1], ["ATAE-LSTM", 84.0]];
      var bars = [], vals = [];
      for (var i = 0; i < 6; i++) {
        var y = 156 + i * 42;
        var top = i === 5;
        TX(g, 70, y + 17, models[i][0], { "font-size": 12, fill: top ? C.teal : C.sub, "font-weight": top ? 700 : 400 });
        bars.push(S("rect", { x: 200, y: y, width: 0, height: 24, rx: 4, fill: top ? C.teal : C.line, "fill-opacity": top ? 0.85 : 0.65 }, g));
        vals.push(TX(g, 200 + (models[i][1] - 80) * 140 + 10, y + 17, models[i][1].toFixed(1), { "font-size": 12, fill: top ? C.teal : C.dim, opacity: 0 }));
      }
      TX(g, 200, 414, "scale: 80% -> 84%", { "font-size": 10, fill: C.dim });
      var bin = TX(g, 60, 436, "binary (Pos./Neg.): LSTM 88.3 -> ATAE-LSTM 89.9", { "font-size": 12, fill: C.sub, opacity: 0 });
      var cav = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 450, width: 840, height: 46, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.2 }, cav);
      TX(cav, 78, 470, "Laptops (Table 4): three-way AE-LSTM 68.9 vs ATAE-LSTM 68.7 - attention's one loss;", { "font-size": 11, fill: C.orange });
      TX(cav, 78, 488, "binary flips back: 87.4 vs 87.6.  Headline: 84.0% three-way / 89.9% binary on restaurants.", { "font-size": 11, fill: C.dim });
      return { update: function (t) {
        for (var i = 0; i < 6; i++) {
          var p = clamp((t - i * 0.07) * 2.2, 0, 1);
          bars[i].setAttribute("width", (models[i][1] - 80) * 140 * p);
          vals[i].setAttribute("opacity", clamp((t - 0.25 - i * 0.07) * 3, 0, 1));
        }
        bin.setAttribute("opacity", clamp((t - 0.65) * 3, 0, 1));
        cav.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1));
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
TX(svg, 40, 54, "Attention-based LSTM", { "font-size": 30, fill: C.ink });
    TX(svg, 40, 84, "Wang et al. - EMNLP 2016 - aspect-conditioned attention for aspect-level sentiment", { "font-size": 16, fill: C.sub });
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
