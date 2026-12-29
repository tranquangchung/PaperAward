/* Socher et al. 2013 (EMNLP): Recursive Deep Models for Semantic Compositionality — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/bpe-acl2016.js.
 * Usage: <script src="assets/anim/socher-emnlp2013.js"></script>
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
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }
  /* vertical dashed arrow pointing down: for top-down error flow */
  function darr(g, x, y1, y2, color, w) {
    var ln = S("line", { x1: x, y1: y1, x2: x, y2: y2, stroke: color, "stroke-width": w || 2, "stroke-dasharray": "5 4", opacity: 0 }, g);
    var hd = S("path", { d: "M" + x + " " + y2 + " l-5 -9 h10 z", fill: color, opacity: 0 }, g);
    return {
      g: ln, hd: hd,
      grow: function (e) {
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function nfmt(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* the paper's Fig. 9 sentence, as a mini parse tree with phrase sentiment labels */
  var SENT = ["It's", "definitely", "not", "dull", "."];
  var WORD_W = [56, 106, 50, 60, 26];
  function wordTiles(g, y) {
    var total = 0, i;
    for (i = 0; i < WORD_W.length; i++) total += WORD_W[i] + 10;
    var cx = 480 - (total - 10) / 2, tiles = [];
    for (i = 0; i < SENT.length; i++) {
      var w = WORD_W[i];
      var r = S("rect", { x: cx, y: y, width: w, height: 38, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g);
      var t = TX(g, cx + w / 2, y + 25, SENT[i], { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      tiles.push({ r: r, t: t, x: cx, w: w, cx: cx + w / 2 });
      cx += w + 10;
    }
    return tiles;
  }
  function phraseNode(g, cx, cy, label, color, w) {
    w = w || label.length * 9 + 34;
    var r = S("rect", { x: cx - w / 2, y: cy - 17, width: w, height: 34, rx: 17, fill: "#151c25", stroke: color, "stroke-width": 1.8, opacity: 0 }, g);
    var t = TX(g, cx, cy + 6, label, { "font-size": 15, "font-weight": 700, fill: color, "text-anchor": "middle", opacity: 0 });
    return { r: r, t: t, cx: cx, cy: cy };
  }

  /* ---------- scene 1: the phrase-labeled treebank ---------- */
  step("a parse tree where every phrase carries its own sentiment label",
       "11,855 parsed review sentences · every phrase labeled by 3 judges into 5 classes",
       function (g) {
    var tiles = wordTiles(g, 350);
    /* nodes: not-dull (neutral), definitely-not-dull (pos), whole sentence (pos) */
    var n1 = phraseNode(g, 553, 292, "not dull → neutral", C.dim, 168);
    var n2 = phraseNode(g, 490, 226, "definitely not dull → positive", C.teal, 244);
    var n3 = phraseNode(g, 412, 158, "It’s definitely not dull. → positive", C.teal, 288);
    var e1 = [], e2 = [], e3 = [], i;
    for (i = 0; i < 2; i++) {
      var c = tiles[i + 2];
      e1.push(S("line", { x1: c.cx, y1: 350, x2: n1.cx + (i ? 46 : -46), y2: 309, stroke: C.line, "stroke-width": 1.4, opacity: 0 }, g));
    }
    e2.push(S("line", { x1: tiles[1].cx, y1: 350, x2: n2.cx - 60, y2: 243, stroke: C.line, "stroke-width": 1.4, opacity: 0 }, g));
    e2.push(S("line", { x1: n1.cx, y1: 275, x2: n2.cx + 50, y2: 243, stroke: C.line, "stroke-width": 1.4, opacity: 0 }, g));
    e3.push(S("line", { x1: tiles[0].cx, y1: 350, x2: n3.cx - 70, y2: 175, stroke: C.line, "stroke-width": 1.4, opacity: 0 }, g));
    e3.push(S("line", { x1: n2.cx, y1: 209, x2: n3.cx + 60, y2: 175, stroke: C.line, "stroke-width": 1.4, opacity: 0 }, g));
    var note = TX(g, 480, 116, "labels come from the paper’s own example: negation flips the phrase, and the flip propagates upward", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var hist = TX(g, 760, 300, "short n-grams", { "font-size": 13, "font-weight": 600, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var hist2 = TX(g, 760, 318, "lean neutral", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var hb = [], rnd = mulberry32(7), h;
    for (i = 0; i < 9; i++) {
      h = 8 + rnd() * 34;
      hb.push(S("rect", { x: 706 + i * 12, y: 366 - h, width: 9, height: h, rx: 2, fill: i === 4 ? C.teal : C.line, opacity: 0 }, g));
    }
    S("line", { x1: 700, y1: 368, x2: 820, y2: 368, stroke: C.line, "stroke-width": 1.2 }, g);
    var ct = makeCounters(g, [
      { x: 180, c: C.ink, label: "parsed sentences (train 8,544)" },
      { x: 480, c: C.teal, label: "phrases labeled with sentiment" },
      { x: 780, c: C.blue, label: "judges per phrase, merged to 5 classes" }
    ]);
    return {
      update: function (t) {
        note.setAttribute("opacity", ease(t / 0.1));
        for (var i = 0; i < tiles.length; i++) {
          var e = ease((t - i * 0.02) / 0.1);
          tiles[i].r.setAttribute("opacity", e);
          tiles[i].t.setAttribute("opacity", e);
        }
        for (i = 0; i < 2; i++) e1[i].setAttribute("opacity", ease((t - 0.14) / 0.1));
        var e1n = ease((t - 0.16) / 0.12);
        n1.r.setAttribute("opacity", e1n); n1.t.setAttribute("opacity", e1n);
        for (i = 0; i < 2; i++) e2[i].setAttribute("opacity", ease((t - 0.3) / 0.1));
        var e2n = ease((t - 0.34) / 0.12);
        n2.r.setAttribute("opacity", e2n); n2.t.setAttribute("opacity", e2n);
        for (i = 0; i < 2; i++) e3[i].setAttribute("opacity", ease((t - 0.48) / 0.1));
        var e3n = ease((t - 0.52) / 0.12);
        n3.r.setAttribute("opacity", e3n); n3.t.setAttribute("opacity", e3n);
        hist.setAttribute("opacity", ease((t - 0.62) / 0.1));
        hist2.setAttribute("opacity", ease((t - 0.62) / 0.1));
        for (i = 0; i < hb.length; i++) hb[i].setAttribute("opacity", ease((t - 0.64 - i * 0.015) / 0.08));
        ct.set([nfmt(Math.round(11855 * ease((t - 0.05) / 0.5))), nfmt(Math.round(215154 * ease((t - 0.05) / 0.5))), "3"]);
      }
    };
  });

  /* ---------- scene 2: word vectors, recursion, softmax at every node ---------- */
  step("word vectors are composed bottom-up, and a softmax scores every node",
       "p(y | node) = softmax(W_s x + b): sentiment at every node, not just the root",
       function (g) {
    var eq = TX(g, 480, 124, "p₁ = f(W [b; c])    then    p(y) = softmax(W_s p₁ + b_s),   f = tanh", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    /* left: word vector grid */
    var vlab = TX(g, 150, 160, "word vector e", { "font-size": 14, "font-weight": 600, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var cells = [], rnd = mulberry32(11), i, r, c;
    for (r = 0; r < 5; r++) for (c = 0; c < 3; c++) {
      var v = (rnd() * 2 - 1).toFixed(1);
      cells.push({
        rect: S("rect", { x: 112 + c * 26, y: 174 + r * 26, width: 24, height: 24, rx: 4, fill: "#182029", stroke: C.line, opacity: 0 }, g),
        tx: TX(g, 124 + c * 26, 191 + r * 26, v, { "font-size": 11, fill: C.sub, "text-anchor": "middle", opacity: 0 })
      });
    }
    var ecap = TX(g, 150, 322, "each word = one vector", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    /* middle: concatenation → W → tanh */
    var bC = S("rect", { x: 268, y: 182, width: 40, height: 96, rx: 6, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, g);
    var bT = TX(g, 288, 236, "[b;c]", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
    var bL = TX(g, 288, 300, "children’s vectors", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var a1 = arrow(g, 316, 230, 44, C.sub, 2.2);
    var wM = S("rect", { x: 368, y: 182, width: 96, height: 96, rx: 6, fill: "rgba(245,166,35,0.10)", stroke: C.orange, "stroke-width": 1.6, opacity: 0 }, g);
    var wT = TX(g, 416, 224, "W", { "font-size": 22, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var wS = TX(g, 416, 248, "d × 2d", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var wL = TX(g, 416, 300, "one shared W", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var a2 = arrow(g, 472, 230, 44, C.sub, 2.2);
    var fB = S("rect", { x: 524, y: 196, width: 76, height: 68, rx: 6, fill: "#182029", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g);
    var fT = TX(g, 562, 236, "p₁", { "font-size": 20, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var fL = TX(g, 562, 300, "p₁ = tanh(W[b;c])", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    /* right: softmax over 5 classes */
    var a3 = arrow(g, 612, 230, 44, C.sub, 2.2);
    var sl = TX(g, 760, 168, "softmax at this node", { "font-size": 14, "font-weight": 600, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var cls = ["neg", "neg", "neutral", "pos", "pos"];
    var colr = [C.red, C.red, C.dim, C.teal, C.teal];
    var bars = [], blabs = [], heights = [0.18, 0.3, 0.22, 0.95, 0.5];
    for (i = 0; i < 5; i++) {
      var x = 688 + i * 38;
      bars.push(S("rect", { x: x, y: 300, width: 26, height: 0, rx: 3, fill: colr[i], opacity: 0.9 }, g));
      blabs.push(TX(g, x + 13, 318, cls[i], { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
    }
    var pick = TX(g, 760, 348, "argmax → the node’s sentiment", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [
      { x: 180, c: C.ink, label: "sentiment classes per node" },
      { x: 480, c: C.blue, label: "vector dims (best on dev set)" },
      { x: 780, c: C.teal, label: "nodes with their own softmax" }
    ]);
    return {
      update: function (t) {
        eq.setAttribute("opacity", ease(t / 0.1));
        vlab.setAttribute("opacity", ease((t - 0.04) / 0.08));
        for (i = 0; i < cells.length; i++) {
          var e = ease((t - 0.06 - i * 0.006) / 0.08);
          cells[i].rect.setAttribute("opacity", e);
          cells[i].tx.setAttribute("opacity", e);
        }
        ecap.setAttribute("opacity", ease((t - 0.2) / 0.1));
        var be = ease((t - 0.22) / 0.1);
        bC.setAttribute("opacity", be); bT.setAttribute("opacity", be); bL.setAttribute("opacity", be);
        a1.grow(ease((t - 0.3) / 0.08));
        var we = ease((t - 0.34) / 0.1);
        wM.setAttribute("opacity", we); wT.setAttribute("opacity", we); wS.setAttribute("opacity", we); wL.setAttribute("opacity", we);
        a2.grow(ease((t - 0.44) / 0.08));
        var fe = ease((t - 0.48) / 0.1);
        fB.setAttribute("opacity", fe); fT.setAttribute("opacity", fe); fL.setAttribute("opacity", fe);
        a3.grow(ease((t - 0.56) / 0.08));
        sl.setAttribute("opacity", ease((t - 0.6) / 0.1));
        for (i = 0; i < 5; i++) {
          var e = ease((t - 0.62 - i * 0.04) / 0.1);
          var h = 110 * heights[i] * e;
          bars[i].setAttribute("height", h);
          bars[i].setAttribute("y", 300 - h);
          blabs[i].setAttribute("opacity", e);
        }
        pick.setAttribute("opacity", ease((t - 0.84) / 0.1));
        ct.set(["5", String(Math.round(lerp(1, 25, ease((t - 0.1) / 0.5)))), "every node"]);
      }
    };
  });

  /* ---------- scene 3: three composition functions ---------- */
  step("three ways to compose two children: RNN, MV-RNN, RNTN",
       "RNN: one shared W · MV-RNN: two matrices · RNTN: d slices of one 3-way tensor",
       function (g) {
    var cols = [
      { x: 60,  name: "RNN",    col: C.blue },
      { x: 360, name: "MV-RNN", col: C.orange },
      { x: 660, name: "RNTN",   col: C.teal }
    ];
    var heads = [], subs = [], i;
    for (i = 0; i < 3; i++) {
      heads.push(TX(g, cols[i].x + 130, 132, cols[i].name, { "font-size": 20, "font-weight": 800, fill: cols[i].col, "text-anchor": "middle", opacity: 0 }));
      subs.push(S("line", { x1: cols[i].x + 40, y1: 142, x2: cols[i].x + 220, y2: 142, stroke: cols[i].col, "stroke-width": 1.4, opacity: 0 }, g));
    }
    /* RNN column: [b][c] → W → f */
    var r1a = S("rect", { x: 96, y: 178, width: 52, height: 40, rx: 5, fill: "rgba(90,167,240,0.12)", stroke: C.blue, opacity: 0 }, g);
    var r1t = TX(g, 122, 203, "b", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
    var r2a = S("rect", { x: 154, y: 178, width: 52, height: 40, rx: 5, fill: "rgba(90,167,240,0.12)", stroke: C.blue, opacity: 0 }, g);
    var r2t = TX(g, 180, 203, "c", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
    var r1w = S("rect", { x: 128, y: 244, width: 96, height: 34, rx: 5, fill: "rgba(245,166,35,0.10)", stroke: C.orange, opacity: 0 }, g);
    var r1wt = TX(g, 176, 266, "W", { "font-size": 16, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var r1e = TX(g, 190, 316, "p₁ = f(W [b; c])", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var r1n = TX(g, 190, 344, "one matrix shared by every node —", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var r1n2 = TX(g, 190, 360, "the same function for [not; dull]", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var r1n3 = TX(g, 190, 376, "and for [very; good]", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    /* MV-RNN column: 4 vectors → W and W_M */
    var mT = [], mLab = [];
    for (i = 0; i < 4; i++) {
      mT.push(S("rect", { x: 402 + i * 44, y: 178, width: 38, height: 40, rx: 5, fill: "rgba(245,166,35,0.10)", stroke: C.orange, opacity: 0 }, g));
      mLab.push(TX(g, 421 + i * 44, 203, ["b₁", "b₂", "c₁", "c₂"][i], { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
    }
    var m1w = S("rect", { x: 402, y: 244, width: 76, height: 34, rx: 5, fill: "#182029", stroke: C.orange, opacity: 0 }, g);
    var m1t = TX(g, 440, 266, "W", { "font-size": 15, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var m2w = S("rect", { x: 490, y: 244, width: 76, height: 34, rx: 5, fill: "#182029", stroke: C.orange, opacity: 0 }, g);
    var m2t = TX(g, 528, 266, "W_M", { "font-size": 15, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var m1e = TX(g, 490, 316, "p₁ = f(W [B; C])", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var m2e = TX(g, 490, 340, "P₁ = f(W_M [B; C])", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var mn = TX(g, 490, 368, "each child split into two vectors;", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var mn2 = TX(g, 490, 384, "orders of magnitude more parameters", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    /* RNTN column: sandwich */
    var t1a = S("rect", { x: 700, y: 178, width: 44, height: 56, rx: 5, fill: "rgba(45,212,167,0.10)", stroke: C.teal, opacity: 0 }, g);
    var t1t = TX(g, 722, 210, "[b;c]", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var t2a = S("rect", { x: 758, y: 170, width: 60, height: 72, rx: 5, fill: "rgba(90,167,240,0.12)", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
    var t2t = TX(g, 788, 200, "V^[i]", { "font-size": 15, "font-weight": 800, fill: C.blue, "text-anchor": "middle", opacity: 0 });
    var t2s = TX(g, 788, 220, "2d×2d", { "font-size": 11, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var t3a = S("rect", { x: 832, y: 178, width: 44, height: 56, rx: 5, fill: "rgba(45,212,167,0.10)", stroke: C.teal, opacity: 0 }, g);
    var t3t = TX(g, 854, 210, "[b;c]", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var t1e = TX(g, 790, 292, "hᵢ = [b;c]ᵀ V^[i] [b;c]", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var t2e = TX(g, 790, 316, "h = Σᵢ hᵢ   (i = 1…d)", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var tn = TX(g, 790, 348, "d slices, each its own bilinear rule —", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var tn2 = TX(g, 790, 364, "one slice can say “left child flips right”", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [
      { x: 180, c: C.blue, label: "matrices in the plain RNN" },
      { x: 480, c: C.orange, label: "parameter scale of the MV-RNN" },
      { x: 780, c: C.teal, label: "slices in the RNTN (d of them)" }
    ]);
    var all = [r1a, r1t, r2a, r2t, r1w, r1wt, r1e, r1n, r1n2, r1n3].concat(mT, [m1w, m1t, m2w, m2t, m1e, m2e, mn, mn2], [t1a, t1t, t2a, t2t, t2s, t3a, t3t, t1e, t2e, tn, tn2]);
    return {
      update: function (t) {
        for (i = 0; i < 3; i++) {
          var he = ease((t - i * 0.22) / 0.08);
          heads[i].setAttribute("opacity", he);
          subs[i].setAttribute("opacity", he);
        }
        for (var j = 0; j < 10; j++) {
          var e = ease((t - 0.05 - j * 0.014) / 0.06);
          all[j].setAttribute("opacity", e);
        }
        for (var j = 0; j < 4; j++) {
          var me = ease((t - 0.27 - j * 0.014) / 0.06);
          mT[j].setAttribute("opacity", me);
          mLab[j].setAttribute("opacity", me);
        }
        var m2 = [m1w, m1t, m2w, m2t, m1e, m2e, mn, mn2];
        for (var j = 0; j < 8; j++) m2[j].setAttribute("opacity", ease((t - 0.3 - j * 0.016) / 0.06));
        var rnt = [t1a, t1t, t2a, t2t, t2s, t3a, t3t, t1e, t2e, tn, tn2];
        for (var j = 0; j < 11; j++) rnt[j].setAttribute("opacity", ease((t - 0.5 - j * 0.016) / 0.06));
        ct.set(["1", "≫", String(25)]);
      }
    };
  });

  /* ---------- scene 4: the RNTN tensor slices ---------- */
  step("the RNTN: d matrix slices, each applying one composition rule",
       "h = Σᵢ [b; c]ᵀ V^[i] [b; c] — every slice is a 2d×2d matrix",
       function (g) {
    var note = TX(g, 480, 122, "V^[1:d] ∈ ℝ^(2d×2d×d): a stack of d matrices, one per “slice”", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    /* left: stack of slices */
    var stack = [], i;
    for (i = 0; i < 5; i++) {
      stack.push(S("rect", {
        x: 90 + i * 14, y: 168 + i * 12, width: 120, height: 120, rx: 8,
        fill: i === 4 ? "rgba(45,212,167,0.10)" : "#151c25",
        stroke: i === 4 ? C.teal : C.line, "stroke-width": i === 4 ? 2 : 1.2, opacity: 0
      }, g));
    }
    var vd = TX(g, 206, 240, "V^[d]", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var stackLab = TX(g, 175, 344, "V^[1] … V^[d]  (d = 25)", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    /* middle: one slice enlarged with numbers */
    var big = S("rect", { x: 350, y: 168, width: 150, height: 150, rx: 8, fill: "#151c25", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
    var bigLab = TX(g, 425, 158, "slice i: 2d × 2d", { "font-size": 13, "font-weight": 600, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var grid = [], rnd = mulberry32(23), r, c;
    for (r = 0; r < 4; r++) for (c = 0; c < 4; c++) {
      var neg = (r === 1 && c === 2) || (r === 2 && c === 1);
      grid.push({
        rect: S("rect", { x: 362 + c * 32, y: 180 + r * 32, width: 30, height: 30, rx: 3, fill: neg ? "rgba(244,88,122,0.25)" : "#182029", stroke: neg ? C.red : C.line, opacity: 0 }, g),
        tx: TX(g, 377 + c * 32, 200 + r * 32, (rnd() * 2 - 1).toFixed(1), { "font-size": 10, fill: neg ? C.red : C.sub, "text-anchor": "middle", opacity: 0 })
      });
    }
    var gridNote = TX(g, 425, 348, "one slice can hold a “negate the right child” rule", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    /* right: contraction into scalars */
    var c1 = TX(g, 620, 196, "[b;c]ᵀ", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var c2 = TX(g, 700, 196, "V^[i]", { "font-size": 17, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
    var c3 = TX(g, 780, 196, "[b;c]", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var c4 = arrow(g, 640, 220, 100, C.sub, 2);
    var c5 = TX(g, 700, 276, "scalar hᵢ", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var sumL = TX(g, 700, 308, "sum over i = 1…d", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var c6 = arrow(g, 640, 322, 100, C.teal, 2);
    var c7 = TX(g, 700, 362, "parent hidden vector h", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var scal = [];
    for (i = 0; i < 4; i++) scal.push(TX(g, 660 + i * 28, 246, "h" + (i + 1), { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
    var ct = makeCounters(g, [
      { x: 180, c: C.teal, label: "slices per parent node" },
      { x: 480, c: C.blue, label: "matrix size of each slice" },
      { x: 780, c: C.ink, label: "scalars summed into h" }
    ]);
    return {
      update: function (t) {
        note.setAttribute("opacity", ease(t / 0.1));
        for (i = 0; i < 5; i++) stack[i].setAttribute("opacity", ease((t - 0.06 - i * 0.04) / 0.08));
        vd.setAttribute("opacity", ease((t - 0.2) / 0.08));
        stackLab.setAttribute("opacity", ease((t - 0.24) / 0.08));
        var be = ease((t - 0.26) / 0.1);
        big.setAttribute("opacity", be); bigLab.setAttribute("opacity", be);
        for (i = 0; i < grid.length; i++) {
          var e = ease((t - 0.3 - i * 0.008) / 0.06);
          grid[i].rect.setAttribute("opacity", e);
          grid[i].tx.setAttribute("opacity", e);
        }
        gridNote.setAttribute("opacity", ease((t - 0.5) / 0.1));
        var ce = ease((t - 0.52) / 0.08);
        c1.setAttribute("opacity", ce); c2.setAttribute("opacity", ce); c3.setAttribute("opacity", ce);
        c4.grow(ease((t - 0.58) / 0.08));
        c5.setAttribute("opacity", ease((t - 0.64) / 0.08));
        for (i = 0; i < 4; i++) scal[i].setAttribute("opacity", ease((t - 0.64 - i * 0.03) / 0.06));
        sumL.setAttribute("opacity", ease((t - 0.72) / 0.08));
        c6.grow(ease((t - 0.76) / 0.08));
        c7.setAttribute("opacity", ease((t - 0.84) / 0.08));
        ct.set([String(Math.round(lerp(1, 25, ease((t - 0.05) / 0.3)))), "2d × 2d", String(Math.round(lerp(1, 25, ease((t - 0.6) / 0.25))))]);
      }
    };
  });

  /* ---------- scene 5: top-down error messages ---------- */
  step("top-down error messages: the root’s mistake flows down to the words",
       "Table 2: negation detection — RNTN 71.4% / 81.8% vs biNB 19.0% / 27.3%",
       function (g) {
    var tiles = wordTiles(g, 350);
    var n1 = phraseNode(g, 553, 292, "not dull", C.dim, 110);
    var n2 = phraseNode(g, 490, 226, "definitely not dull", C.teal, 186);
    var n3 = phraseNode(g, 412, 158, "whole sentence", C.teal, 150);
    var e1 = [], i;
    for (i = 0; i < 2; i++) e1.push(S("line", { x1: tiles[i + 2].cx, y1: 350, x2: n1.cx + (i ? 30 : -30), y2: 309, stroke: C.line, "stroke-width": 1.4 }, g));
    e1.push(S("line", { x1: tiles[1].cx, y1: 350, x2: n2.cx - 40, y2: 243, stroke: C.line, "stroke-width": 1.4 }, g));
    e1.push(S("line", { x1: n1.cx, y1: 275, x2: n2.cx + 40, y2: 243, stroke: C.line, "stroke-width": 1.4 }, g));
    e1.push(S("line", { x1: tiles[0].cx, y1: 350, x2: n3.cx - 30, y2: 175, stroke: C.line, "stroke-width": 1.4 }, g));
    e1.push(S("line", { x1: n2.cx, y1: 209, x2: n3.cx + 40, y2: 175, stroke: C.line, "stroke-width": 1.4 }, g));
    /* the mistake: model says negative, truth is positive */
    n3.r.setAttribute("stroke", C.red);
    var wrong = TX(g, 412, 136, "model: negative", { "font-size": 13, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
    var right = TX(g, 412, 118, "truth: positive", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    /* error messages flowing down */
    var d1 = darr(g, 452, 178, 210, C.red, 2.4);
    var d2 = darr(g, 520, 246, 276, C.red, 2.4);
    var d3 = darr(g, 560, 312, 344, C.red, 2.4);
    var d4 = darr(g, 470, 246, 344, C.red, 2.4);
    var flow = TX(g, 60, 250, "δ from the root", { "font-size": 13, "font-weight": 600, fill: C.red, opacity: 0 });
    var flow2 = TX(g, 60, 268, "is passed to every", { "font-size": 13, fill: C.dim, opacity: 0 });
    var flow3 = TX(g, 60, 286, "child, then to words", { "font-size": 13, fill: C.dim, opacity: 0 });
    var hotN = TX(g, 552, 400, "‘not’ learns to flip ‘dull’", { "font-size": 12, "font-weight": 600, fill: C.red, "text-anchor": "middle", opacity: 0 });
    /* right panel: Table 2 */
    var ttl = TX(g, 800, 130, "Table 2 — negation detection", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var rows = [["biNB", 19.0, C.dim], ["RNN", 33.3, C.blue], ["MV-RNN", 52.4, C.orange], ["RNTN", 71.4, C.teal]];
    var rbars = [], rvals = [], rlabs = [];
    for (i = 0; i < 4; i++) {
      var y = 158 + i * 44;
      rlabs.push(TX(g, 700, y + 16, rows[i][0], { "font-size": 13, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      rbars.push(S("rect", { x: 768, y: y, width: 0, height: 22, rx: 4, fill: rows[i][2], opacity: 0.85 }, g));
      rvals.push(TX(g, 774, y + 16, "", { "font-size": 13, "font-weight": 700, fill: C.ink, opacity: 0 }));
    }
    var t2n = TX(g, 800, 356, "negated-negative accuracy:", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var t2n2 = TX(g, 800, 376, "RNTN 81.8% — the model raises", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var t2n3 = TX(g, 800, 394, "positive activation in >81% of cases", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [
      { x: 180, c: C.teal, label: "RNTN: negated-positive accuracy (%)" },
      { x: 480, c: C.red, label: "RNTN: negated-negative accuracy (%)" },
      { x: 780, c: C.dim, label: "biNB on negated-positive (%)" }
    ]);
    return {
      update: function (t) {
        for (i = 0; i < tiles.length; i++) {
          var e = ease((t - i * 0.02) / 0.08);
          tiles[i].r.setAttribute("opacity", e);
          tiles[i].t.setAttribute("opacity", e);
        }
        var ne = ease((t - 0.08) / 0.08);
        n1.r.setAttribute("opacity", ne); n1.t.setAttribute("opacity", ne);
        n2.r.setAttribute("opacity", ne); n2.t.setAttribute("opacity", ne);
        n3.r.setAttribute("opacity", ne); n3.t.setAttribute("opacity", ne);
        right.setAttribute("opacity", ease((t - 0.14) / 0.08));
        wrong.setAttribute("opacity", ease((t - 0.2) / 0.08));
        d1.grow(ease((t - 0.26) / 0.08));
        d2.grow(ease((t - 0.34) / 0.08));
        d4.grow(ease((t - 0.42) / 0.08));
        d3.grow(ease((t - 0.5) / 0.08));
        flow.setAttribute("opacity", ease((t - 0.3) / 0.08));
        flow2.setAttribute("opacity", ease((t - 0.34) / 0.08));
        flow3.setAttribute("opacity", ease((t - 0.38) / 0.08));
        hotN.setAttribute("opacity", ease((t - 0.56) / 0.08));
        ttl.setAttribute("opacity", ease((t - 0.16) / 0.08));
        for (i = 0; i < 4; i++) {
          var e = ease((t - 0.24 - i * 0.1) / 0.1);
          rlabs[i].setAttribute("opacity", e);
          rbars[i].setAttribute("width", rows[i][1] / 75 * 120 * e);
          rvals[i].setAttribute("opacity", e);
          rvals[i].textContent = (rows[i][1] * e).toFixed(1);
          rvals[i].setAttribute("x", 774 + rows[i][1] / 75 * 120 * e + 6);
        }
        t2n.setAttribute("opacity", ease((t - 0.66) / 0.08));
        t2n2.setAttribute("opacity", ease((t - 0.7) / 0.08));
        t2n3.setAttribute("opacity", ease((t - 0.74) / 0.08));
        ct.set([String(Math.round(71.4 * ease((t - 0.5) / 0.3))), String(Math.round(81.8 * ease((t - 0.56) / 0.3))), "19.0"]);
      }
    };
  });

  /* ---------- scene 6: the headline result (Table 1) ---------- */
  step("the headline: 80.7% fine-grained, 85.4% binary — state of the art",
       "Table 1: fine-grained accuracy over all phrases — RNTN 80.7%; binary root 85.4%",
       function (g) {
    var note = TX(g, 480, 122, "fine-grained accuracy over all 215,154 phrases (left) and binary accuracy at the root (right)", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var base = 376, i;
    S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1.4 }, g);
    var vals = [64.3, 71.0, 73.3, 79.0, 78.7, 80.7];
    var names = ["SVM", "BiNB", "VecAvg", "RNN", "MV-RNN", "RNTN"];
    var bars = [], vlab = [], nlab = [];
    for (i = 0; i < 6; i++) {
      var x = 92 + i * 88;
      var col = i === 5 ? C.teal : C.blue;
      bars.push(S("rect", { x: x, y: base, width: 56, height: 0, rx: 4, fill: col, opacity: 0.85 }, g));
      vlab.push(TX(g, x + 28, base - 8, vals[i].toFixed(1), { "font-size": 15, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 }));
      nlab.push(TX(g, x + 28, 396, names[i], { "font-size": 13, "font-weight": 600, fill: i === 5 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 }));
    }
    /* the binary-root bar */
    var bx = 700;
    var bb = S("rect", { x: bx, y: base, width: 70, height: 0, rx: 4, fill: C.orange, opacity: 0.9 }, g);
    var bv = TX(g, bx + 35, base - 8, "85.4", { "font-size": 17, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var bn = TX(g, bx + 35, 396, "binary · root", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var div = S("line", { x1: 660, y1: 150, x2: 660, y2: 396, stroke: C.line, "stroke-width": 1.2, "stroke-dasharray": "4 4", opacity: 0 }, g);
    var up = TX(g, 790, 210, "+5.4 over the", { "font-size": 13, fill: C.sub, opacity: 0 });
    var up2 = TX(g, 790, 228, "previous state of the art", { "font-size": 13, fill: C.sub, opacity: 0 });
    var up3 = TX(g, 790, 254, "(80% → 85.4%)", { "font-size": 13, fill: C.dim, opacity: 0 });
    var ct = makeCounters(g, [
      { x: 180, c: C.teal, label: "RNTN fine-grained, all phrases (%)" },
      { x: 480, c: C.orange, label: "RNTN binary at the root (%)" },
      { x: 780, c: C.ink, label: "gain over bag-of-features baselines" }
    ]);
    return {
      update: function (t) {
        note.setAttribute("opacity", ease(t / 0.08));
        div.setAttribute("opacity", ease((t - 0.5) / 0.1));
        for (i = 0; i < 6; i++) {
          var e = ease((t - 0.06 - i * 0.07) / 0.14);
          var h = (vals[i] - 40) / 50 * 230 * e;
          bars[i].setAttribute("height", Math.max(0, h));
          bars[i].setAttribute("y", base - h);
          vlab[i].setAttribute("opacity", e);
          vlab[i].setAttribute("y", base - h - 8);
          nlab[i].setAttribute("opacity", ease((t - 0.08 - i * 0.07) / 0.1));
        }
        var be = ease((t - 0.56) / 0.18);
        var bh = (85.4 - 40) / 50 * 230 * be;
        bb.setAttribute("height", Math.max(0, bh));
        bb.setAttribute("y", base - bh);
        bv.setAttribute("opacity", be);
        bv.setAttribute("y", base - bh - 8);
        bn.setAttribute("opacity", ease((t - 0.6) / 0.1));
        up.setAttribute("opacity", ease((t - 0.76) / 0.08));
        up2.setAttribute("opacity", ease((t - 0.8) / 0.08));
        up3.setAttribute("opacity", ease((t - 0.84) / 0.08));
        ct.set([String(Math.round(80.7 * ease((t - 0.4) / 0.25))), String(Math.round(85.4 * ease((t - 0.58) / 0.25))), "+9.7"]);
      }
    };
  });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Recursive Deep Models for Semantic Compositionality", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Sentiment at every phrase of a parse tree: the RNN, the MV-RNN, and the RNTN tensor", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label;
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();