/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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
  /* ---------- Scene 1: the recurrent bottleneck ---------- */
  step(
    "Recurrent seq2seq processes a sentence one word at a time: nothing parallelizes inside a sequence, and the first word's gradient must survive every step.",
    "Gehring et al. - Convolutional Sequence to Sequence Learning (ICML 2017)",
    function (g) {
      var gW = S("g", null, g), gG = S("g", null, g), gT = S("g", null, g);
      TX(g, 480, 128, "The problem: recurrence is sequential", { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      /* word row with hidden states */
      var words = ["They", "agree", ".", "</s>"];
      var i, x0 = 190, step = 150;
      for (i = 0; i < 4; i++) {
        S("rect", { x: x0 + i * step, y: 168, width: 110, height: 48, rx: 8, fill: C.slate, stroke: C.line, "stroke-width": 2 }, gW);
        TX(gW, x0 + i * step + 55, 198, words[i], { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
        TX(gW, x0 + i * step + 55, 246, "h" + (i + 1), { "font-size": 16, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
        if (i < 3) arrow(gW, x0 + i * step + 116, 192, x0 + (i + 1) * step - 6, 192, C.sub);
      }
      TX(gW, 480, 274, "h(i+1) depends on h(i): one time step at a time", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      /* gradient path back */
      arrow(gG, 690, 300, 210, 300, C.red);
      TX(gG, 450, 292, "gradient path: n non-linearities", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
      /* consequences */
      TX(gT, 300, 350, "training: no parallelism", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(gT, 300, 378, "GPU idles between steps", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(gT, 680, 350, "long sentences: slow", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(gT, 680, 378, "cost grows linearly with length", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(gT, 480, 430, "Can a pure convolutional model match RNN accuracy - and parallelize?", { "font-size": 19, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var gs = [gW, gG, gT];
      return {
        update: function (t) { fade(gs, t * 1.7); }
      };
    }
  );

  /* ---------- Scene 2: the convolutional block ---------- */
  step(
    "The building block: a 1-D convolution over a window of k states, a gated linear unit A * sigmoid(B), and a residual connection scaled by sqrt(0.5).",
    "Fixed number of non-linearities per position - independent of sentence length",
    function (g) {
      var gN = S("g", null, g), gF = S("g", null, g), gL = S("g", null, g);
      TX(g, 480, 128, "One block: conv + gate + residual", { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      /* state row with k=3 window */
      var words = ["z(i-2)", "z(i-1)", "z(i)", "z(i+1)", "z(i+2)"];
      var i, x0 = 130, st = 145;
      for (i = 0; i < 5; i++) {
        S("rect", { x: x0 + i * st, y: 164, width: 118, height: 44, rx: 8, fill: C.slate, stroke: C.line, "stroke-width": 2 }, gN);
        TX(gN, x0 + i * st + 59, 192, words[i], { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      }
      S("rect", { x: x0 + st - 8, y: 156, width: st * 3 - 6, height: 60, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 3 }, gN);
      TX(gN, 480, 244, "kernel width k = 3 window", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      /* formula */
      TX(gF, 480, 292, "h = sqrt(0.5) * ( v( W [z(i-1), z(i), z(i+1)] + b ) + z(i) )", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      /* GLU */
      S("rect", { x: 210, y: 330, width: 160, height: 52, rx: 10, fill: C.slate, stroke: C.blue, "stroke-width": 2 }, gL);
      TX(gL, 290, 362, "conv out  Y=[A B]", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(gL, 395, 362, "->", { "font-size": 20, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 420, y: 330, width: 250, height: 52, rx: 10, fill: C.slate, stroke: C.violet, "stroke-width": 2 }, gL);
      TX(gL, 545, 362, "v([A B]) = A * sigmoid(B)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(gL, 700, 362, "-> d dims", { "font-size": 15, fill: C.sub });
      TX(gL, 480, 414, "the gate sigmoid(B) selects which context features survive", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(gL, 480, 446, "residual keeps the signal; sqrt(0.5) keeps variance steady", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var gs = [gN, gF, gL];
      return {
        update: function (t) { fade(gs, t * 1.7); }
      };
    }
  );  /* ---------- Scene 3: stacking grows the receptive field ---------- */
  step(
    "Stacking blocks is cheaper than a chain: nearby words interact low, distant words interact high, and path length between two words shrinks to logarithmic.",
    "Each layer widens the receptive field; Figure 2: encoder accuracy climbs to ~9 layers",
    function (g) {
      var g1 = S("g", null, g), g2 = S("g", null, g), g3 = S("g", null, g);
      TX(g, 480, 128, "Stacking: hierarchy, not a chain", { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      /* layer 1: fine windows */
      var i, x0 = 200, st = 70;
      for (i = 0; i < 8; i++) {
        S("rect", { x: x0 + i * st, y: 164, width: 58, height: 34, rx: 6, fill: C.slate, stroke: C.line, "stroke-width": 2 }, g1);
      }
      for (i = 0; i < 6; i++) {
        S("rect", { x: x0 + i * st + st - 6, y: 158, width: 58, height: 46, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g1);
      }
      TX(g1, 60, 186, "layer 1", { "font-size": 15, fill: C.sub });
      TX(g1, 790, 186, "k = 3", { "font-size": 15, fill: C.teal });
      /* layer 2 merged */
      for (i = 0; i < 4; i++) {
        S("rect", { x: x0 + i * st * 2, y: 236, width: st * 2 - 12, height: 34, rx: 6, fill: C.slate, stroke: C.line, "stroke-width": 2 }, g2);
      }
      TX(g2, 60, 258, "layer 2", { "font-size": 15, fill: C.sub });
      TX(g2, 790, 258, "wider window", { "font-size": 15, fill: C.teal });
      /* top layer wide */
      S("rect", { x: x0, y: 306, width: st * 8 - 12, height: 34, rx: 6, fill: "none", stroke: C.violet, "stroke-width": 3 }, g3);
      TX(g3, 60, 328, "layer L", { "font-size": 15, fill: C.sub });
      TX(g3, 790, 328, "sees all", { "font-size": 15, fill: C.violet });
      /* compare */
      TX(g3, 480, 384, "RNN: distance d costs d steps - O(n) non-linearities", { "font-size": 17, fill: C.red, "text-anchor": "middle" });
      TX(g3, 480, 414, "CNN: O(n/k) operations per window - log-length paths", { "font-size": 17, fill: C.teal, "text-anchor": "middle" });
      TX(g3, 480, 452, "Figure 2: encoder accuracy climbs to ~9 layers; a 2-layer decoder already suffices", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var gs = [g1, g2, g3];
      return {
        update: function (t) { fade(gs, t * 1.7); }
      };
    }
  );

  /* ---------- Scene 4: attention in every decoder layer ---------- */
  step(
    "Each decoder layer gets its own attention: query the source with state plus last word, pool (encoder state + word embedding), add back, attend again - several hops per step.",
    "d = W_d h + b_d + g_i    |    a = softmax(d . z)    |    c = sum_j a_ij (z_j + e_j)",
    function (g) {
      var gA = S("g", null, g), gB = S("g", null, g), gC = S("g", null, g);
      TX(g, 480, 128, "Multi-step attention", { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      /* mini heat grid: 4 target x 5 source */
      var gx = 150, gy = 164, cw = 44, ch = 30, r, c;
      var hot = [[1, 0, 0, 0, 0], [0, 1, 0, 0, 0], [0, 0, 1, 1, 0], [0, 0, 0, 1, 1]];
      for (r = 0; r < 4; r++) {
        for (c = 0; c < 5; c++) {
          S("rect", { x: gx + c * cw, y: gy + r * ch, width: cw - 4, height: ch - 4, fill: hot[r][c] ? C.teal : "#1d2733", stroke: C.line, "stroke-width": 1 }, gA);
        }
        TX(gA, gx - 12, gy + r * ch + 20, "y" + (r + 1), { "font-size": 14, fill: C.sub, "text-anchor": "end" });
      }
      TX(gA, gx + 2 * cw, gy + 4 * ch + 22, "source words ->", { "font-size": 14, fill: C.dim });
      /* formulas right side */
      TX(gB, 620, 190, "1.  d = W_d h + b_d + g_i", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(gB, 620, 220, "query = state + last word", { "font-size": 14, fill: C.dim });
      TX(gB, 620, 258, "2.  a_ij = softmax(d . z_j)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(gB, 620, 288, "all positions computed in one batch", { "font-size": 14, fill: C.dim });
      TX(gB, 620, 326, "3.  c_i = sum_j a_ij (z_j + e_j)", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(gB, 620, 356, "key-value: context z_j + point info e_j", { "font-size": 14, fill: C.dim });
      /* bottom */
      TX(gC, 480, 410, "c_i is ADDED to the layer state, so layer l+1 attends again: multiple hops per time step", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(gC, 480, 444, "all 5 layers: 21.63 BLEU (PPL 6.65) vs single layer: 21.26 (PPL 7.15) - only 4% slower", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var gs = [gA, gB, gC];
      return {
        update: function (t) { fade(gs, t * 1.7); }
      };
    }
  );  /* ---------- Scene 5: fully parallel training ---------- */
  step(
    "Teacher forcing plus position embeddings means every target position is computed at once - no loop, no waiting for step t-1. All layers see the whole output sequence.",
    "Nesterov 0.99 | gradient renorm > 0.1 | lr 0.25 decayed per epoch | batch 64",
    function (g) {
      var gA = S("g", null, g), gB = S("g", null, g), gC = S("g", null, g);
      TX(g, 480, 128, "Parallel training", { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      /* RNN row: sequential */
      TX(gA, 60, 186, "RNN:", { "font-size": 16, "font-weight": 700, fill: C.red });
      var i;
      for (i = 0; i < 5; i++) {
        S("rect", { x: 130 + i * 88, y: 162, width: 64, height: 34, rx: 6, fill: C.slate, stroke: C.line, "stroke-width": 2 }, gA);
        TX(gA, 162 + i * 88, 184, "h" + (i + 1), { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        if (i < 4) arrow(gA, 130 + i * 88 + 66, 179, 130 + (i + 1) * 88 - 4, 179, C.dim);
      }
      TX(gA, 600, 184, "step t needs t-1 done first", { "font-size": 15, fill: C.red });
      /* CNN row: all at once */
      TX(gB, 60, 262, "ConvS2S:", { "font-size": 16, "font-weight": 700, fill: C.teal });
      for (i = 0; i < 5; i++) {
        S("rect", { x: 150 + i * 88, y: 238, width: 64, height: 34, rx: 6, fill: "#173a30", stroke: C.teal, "stroke-width": 2 }, gB);
        TX(gB, 182 + i * 88, 260, "y" + (i + 1), { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      }
      arrow(gB, 182, 300, 182, 276, C.teal);
      arrow(gB, 270, 300, 270, 276, C.teal);
      arrow(gB, 358, 300, 358, 276, C.teal);
      arrow(gB, 446, 300, 446, 276, C.teal);
      arrow(gB, 534, 300, 534, 276, C.teal);
      TX(gB, 620, 262, "one batch = all positions", { "font-size": 15, fill: C.teal });
      /* what makes it safe */
      TX(gC, 60, 348, "Position embeddings e = w + p inject word order - conv alone cannot see it", { "font-size": 16, fill: C.sub });
      TX(gC, 60, 380, "Causal masking: zero-pad k-1 left, drop k tail - position i never reads future words", { "font-size": 16, fill: C.sub });
      TX(gC, 60, 412, "Every block is a big batched matrix multiply -> GPU-friendly, no recurrence", { "font-size": 16, fill: C.sub });
      TX(gC, 60, 452, "Result: 1080Ti generates the En-Fr dev set in 142 s (batch 1) vs GNMT 3028 s on K80", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var gs = [gA, gB, gC];
      return {
        update: function (t) { fade(gs, t * 1.7); }
      };
    }
  );

  /* ---------- Scene 6: headline results ---------- */
  step(
    "State of the art at the time, on all three pairs - and an order of magnitude faster to generate: batched convolutions over 6003 dev sentences.",
    "Table 1 & 3: En-Fr 40.51 BLEU single model | 142 s generation vs 3028 s (GNMT, K80) = 21.3x",
    function (g) {
      var gBars = S("g", null, g), gCount = S("g", null, g);
      /* bars: En-Fr BLEU */
      var rows = [
        { label: "GNMT word", v: 37.90, col: C.slate },
        { label: "GNMT word-piece", v: 38.95, col: C.slate },
        { label: "GNMT +RL", v: 39.92, col: C.blue },
        { label: "ConvS2S", v: 40.51, col: C.teal }
      ];
      var bx = 300, bw = 380, y0 = 170, bh = 38, gap = 52;
      var lo = 36.0, hi = 41.0;
      TX(gBars, 60, 140, "En-Fr BLEU (test, single models)", { "font-size": 16, "font-weight": 700, fill: C.sub });
      var i, bars = [], labs = [];
      for (i = 0; i < rows.length; i++) {
        TX(gBars, 285, y0 + i * gap + 24, rows[i].label, { "font-size": 15, fill: C.sub, "text-anchor": "end" });
        bars.push(S("rect", { x: bx, y: y0 + i * gap, width: 0, height: bh, rx: 5, fill: rows[i].col }, gBars));
        labs.push(TX(gBars, bx, y0 + i * gap + 25, "", { "font-size": 17, "font-weight": 800, fill: rows[i].col }));
      }
      /* counters */
      var cnt = makeCounters(gCount, [
        { x: 170, label: "BLEU En-Fr", c: C.teal },
        { x: 400, label: "BLEU En-De", c: C.blue },
        { x: 620, label: "BLEU En-Ro", c: C.violet },
        { x: 830, label: "x faster than GNMT", c: C.orange }
      ]);
      return {
        update: function (t) {
          var a = ease(clamp(t * 1.4, 0, 1));
          for (i = 0; i < rows.length; i++) {
            var w2 = (rows[i].v - lo) / (hi - lo) * bw * a;
            bars[i].setAttribute("width", Math.max(0, w2));
            labs[i].setAttribute("x", bx + w2 + 12);
            labs[i].textContent = (rows[i].v * a).toFixed(2);
          }
          var vis = ease(clamp((t - 0.4) / 0.4, 0, 1));
          cnt.hide(vis);
          var cv = ease(clamp((t - 0.45) / 0.45, 0, 1));
          cnt.set([(40.51 * cv).toFixed(2), (25.16 * cv).toFixed(2), (29.45 * cv).toFixed(2), (21.3 * cv).toFixed(1)]);
        }
      };
    }
  );  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Convolutional Sequence to Sequence Learning", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Gehring, Auli, Grangier, Yarats & Dauphin - ICML 2017: gated convolutions + per-layer attention, no recurrence", { "font-size": 16, fill: C.sub });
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
