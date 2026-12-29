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
  /* ---------- Scene 1: two tasks, one score ---------- */
  step(
    "In 2014, ranking images against captions and generating captions were separate problems. Both secretly need the same thing: a score for how well a sentence matches an image.",
    "Scene 1 - Ranking and generation share one score function",
    function (g) {
      var gL = S("g", {}, g), gR = S("g", {}, g), gB = S("g", {}, g);
      S("rect", { x: 50, y: 120, width: 410, height: 250, rx: 12, fill: "#131a22", stroke: C.line }, gL);
      TX(gL, 74, 156, "TASK 1 - Rank", { "font-size": 19, "font-weight": 800, fill: C.ink });
      TX(gL, 74, 184, "Which sentence describes this image?", { fill: C.sub, "font-size": 15 });
      S("rect", { x: 74, y: 200, width: 120, height: 80, rx: 8, fill: "#0e1217", stroke: C.slate, "stroke-width": 2 }, gL);
      TX(gL, 134, 246, "image", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      TX(gL, 214, 224, "“the cat sat on the mat”   high s(x,v)", { fill: C.teal, "font-size": 15 });
      TX(gL, 214, 252, "“the dog ran in the park”   low s(x,v)", { fill: C.red, "font-size": 15 });
      TX(gL, 214, 282, "…scored against ALL candidates", { fill: C.dim, "font-size": 14 });
      S("rect", { x: 500, y: 120, width: 410, height: 250, rx: 12, fill: "#131a22", stroke: C.line }, gR);
      TX(gR, 524, 156, "TASK 2 - Generate", { "font-size": 19, "font-weight": 800, fill: C.ink });
      TX(gR, 524, 184, "Write a NEW caption for this image", { fill: C.sub, "font-size": 15 });
      S("rect", { x: 524, y: 200, width: 120, height: 80, rx: 8, fill: "#0e1217", stroke: C.slate, "stroke-width": 2 }, gR);
      TX(gR, 584, 246, "image", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      TX(gR, 668, 228, "the cat sat", { "font-size": 18, fill: C.violet, "font-weight": 700 });
      TX(gR, 668, 258, "on the …", { "font-size": 18, fill: C.violet });
      TX(gR, 668, 288, "word by word, no candidate list", { fill: C.dim, "font-size": 14 });
      TX(gB, 480, 424, "Both tasks reduce to ONE scoring function:  s(x, v) - image x vs sentence v.", { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      var gs = [gL, gR, gB];
      return { update: function (t) { fade(gs, t * 1.6); } };
    }
  );

  /* ---------- Scene 2: CNN + LSTM encoder ---------- */
  step(
    "The encoder: a CNN turns the image into 4096-d features, projected by W_I; an LSTM reads the sentence and its final hidden state m_N is the sentence vector. Both live in one K = 300 space.",
    "Scene 2 - CNN + LSTM encoder into a shared 300-d space",
    function (g) {
      var gI = S("g", {}, g), gS = S("g", {}, g), gJ = S("g", {}, g), gA = S("g", {}, g), gB = S("g", {}, g);
      S("rect", { x: 60, y: 140, width: 110, height: 74, rx: 8, fill: "#0e1217", stroke: C.slate, "stroke-width": 2 }, gI);
      TX(gI, 115, 182, "image", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      arrow(gI, 176, 177, 234, 177, C.blue);
      S("rect", { x: 240, y: 150, width: 156, height: 54, rx: 8, fill: "#131a22", stroke: C.line }, gI);
      TX(gI, 318, 172, "CNN (ImageNet)", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(gI, 318, 192, "q: 4096-d features", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      arrow(gI, 402, 177, 466, 177, C.blue);
      TX(gI, 434, 166, "W_I", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      S("circle", { cx: 502, cy: 177, r: 26, fill: "#131a22", stroke: C.blue, "stroke-width": 2 }, gI);
      TX(gI, 502, 184, "x", { "font-size": 18, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      TX(gS, 60, 268, "“the cat sat on the mat”", { "font-size": 16, fill: C.sub, "font-style": "italic" });
      arrow(gS, 296, 262, 356, 262, C.violet);
      TX(gS, 326, 250, "W_T fixed, CBOW-init", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 362, y: 238, width: 154, height: 50, rx: 8, fill: "#131a22", stroke: C.line }, gS);
      TX(gS, 439, 258, "LSTM 1 layer", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(gS, 439, 278, "300 units", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      arrow(gS, 522, 262, 586, 262, C.violet);
      S("circle", { cx: 622, cy: 262, r: 26, fill: "#131a22", stroke: C.violet, "stroke-width": 2 }, gS);
      TX(gS, 622, 269, "v", { "font-size": 18, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      TX(gS, 622, 308, "v = m_N", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      S("rect", { x: 700, y: 150, width: 200, height: 150, rx: 12, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, gJ);
      TX(gJ, 800, 186, "shared space", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(gJ, 800, 212, "K = 300 dims", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(gJ, 800, 242, "s(x,v) = x·v", { "font-size": 16, "text-anchor": "middle", fill: C.ink });
      TX(gJ, 800, 266, "unit-norm ⇒ cosine", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      arrow(gA, 532, 182, 692, 202, C.blue, "5 4");
      arrow(gA, 652, 260, 692, 242, C.violet, "5 4");
      TX(gB, 480, 424, "One space, one dot product: image-sentence agreement becomes geometry.", { "font-size": 19, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      var gs = [gI, gS, gJ, gA, gB];
      return { update: function (t) { fade(gs, t * 1.8); } };
    }
  );  /* ---------- Scene 3: pairwise ranking loss ---------- */
  step(
    "The pairwise ranking loss (eq. 6): the matching pair must win by a margin α = 0.2 in cosine score, in both directions. Pairs already separated by the margin contribute no gradient.",
    "Scene 3 - Pairwise ranking loss with margin α = 0.2",
    function (g) {
      var gAx = S("g", {}, g), gP = S("g", {}, g), gV = S("g", {}, g), gN = S("g", {}, g);
      S("line", { x1: 120, y1: 300, x2: 840, y2: 300, stroke: C.line, "stroke-width": 2 }, gAx);
      TX(gAx, 856, 306, "s", { "font-size": 16, fill: C.dim });
      TX(gAx, 120, 332, "−1", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(gAx, 840, 332, "+1", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(gAx, 480, 220, "cosine score of image x vs candidate sentences", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      S("circle", { cx: 732, cy: 300, r: 11, fill: C.teal }, gP);
      TX(gP, 732, 272, "matched  s(x,v)", { "font-size": 14, "text-anchor": "middle", fill: C.teal });
      S("circle", { cx: 588, cy: 300, r: 11, fill: C.red }, gP);
      TX(gP, 570, 272, "contrastive  s(x,vₖ)", { "font-size": 14, "text-anchor": "middle", fill: C.red });
      S("line", { x1: 588, y1: 344, x2: 732, y2: 344, stroke: C.orange, "stroke-width": 2 }, gP);
      S("line", { x1: 588, y1: 338, x2: 588, y2: 350, stroke: C.orange, "stroke-width": 2 }, gP);
      S("line", { x1: 732, y1: 338, x2: 732, y2: 350, stroke: C.orange, "stroke-width": 2 }, gP);
      TX(gP, 660, 372, "need gap ≥ α = 0.2", { "font-size": 15, "text-anchor": "middle", fill: C.orange });
      S("circle", { cx: 676, cy: 300, r: 11, fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "4 3" }, gV);
      TX(gV, 700, 252, "gap only 0.1 → violation", { "font-size": 13, "text-anchor": "middle", fill: C.red });
      TX(gV, 676, 404, "max{0, α − s(x,v) + s(x,vₖ)} pushes them apart", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(gN, 480, 448, "Symmetric rule for sentence → image search · SGD lr 1, batch 40 / 100, no momentum", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      var gs = [gAx, gP, gV, gN];
      return { update: function (t) { fade(gs, t * 1.9); } };
    }
  );

  /* ---------- Scene 4: SC-NLM decoder ---------- */
  step(
    "The decoder: a multiplicative language model conditioned on the space. SC-NLM adds structure - POS tags - so the attribute û mixes a grammar template with the meaning vector; words come out one at a time.",
    "Scene 4 - SC-NLM: structure (POS) + content (v) → next word",
    function (g) {
      var gIn = S("g", {}, g), gAt = S("g", {}, g), gSx = S("g", {}, g);
      var words = [], i;
      TX(gIn, 70, 156, "structure: POS tags tₙ…ₙ₊ₖ", { "font-size": 14, fill: C.sub });
      TX(gIn, 70, 184, "det  nn  vbd  prep  det  nn", { "font-size": 16, fill: C.orange, "font-family": "monospace" });
      TX(gIn, 70, 236, "content: sentence vector v", { "font-size": 14, fill: C.sub });
      S("rect", { x: 70, y: 248, width: 190, height: 42, rx: 8, fill: "#131a22", stroke: C.violet }, gIn);
      TX(gIn, 165, 274, "v = m_N  (K=300)", { "font-size": 14, "text-anchor": "middle", fill: C.violet });
      arrow(gAt, 268, 190, 372, 224, C.orange);
      arrow(gAt, 268, 268, 372, 250, C.violet);
      S("rect", { x: 378, y: 206, width: 208, height: 68, rx: 10, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, gAt);
      TX(gAt, 482, 234, "û = [Σ T⁽ⁱ⁾tᵢ + T(u)u + b]₊", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      TX(gAt, 482, 292, "structure ⊕ content, ReLU (eq. 11)", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      arrow(gAt, 592, 240, 646, 240, C.teal);
      S("rect", { x: 652, y: 206, width: 148, height: 68, rx: 10, fill: "#131a22", stroke: C.line }, gAt);
      TX(gAt, 726, 232, "factors  F = 100", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(gAt, 726, 254, "f = (W_fk r̂)•(W_fd û)", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      arrow(gAt, 726, 282, 726, 314, C.teal);
      S("rect", { x: 70, y: 320, width: 820, height: 52, rx: 10, fill: "#131a22", stroke: C.line }, gSx);
      TX(gSx, 94, 352, "softmax over the vocabulary V, conditioned on û:", { "font-size": 14, fill: C.sub });
      var seq = ["the", "cat", "sat", "on", "the", "mat"];
      for (i = 0; i < seq.length; i++) {
        (function (w, k) {
          var gw = S("g", {}, g);
          TX(gw, 94 + k * 130, 424, w, { "font-size": 24, "font-weight": 800, fill: C.violet });
          words.push(gw);
        })(seq[i], i);
      }
      var gs = [gIn, gAt, gSx].concat(words);
      return { update: function (t) { fade(gs, t * 2.6); } };
    }
  );  /* ---------- Scene 5: cross-modal arithmetic ---------- */
  step(
    "Multimodal regularities: with a LINEAR encoder (v = sum of word vectors) the space supports meaning edits - subtract 'blue', add 'red', and the nearest images flip to red cars.",
    "Scene 5 - Cross-modal vector arithmetic (eq. 15)",
    function (g) {
      var gEq = S("g", {}, g), gQ = S("g", {}, g), gR = S("g", {}, g);
      function car(parent, x, y, col) {
        S("rect", { x: x, y: y, width: 86, height: 22, rx: 6, fill: col }, parent);
        S("rect", { x: x + 20, y: y - 14, width: 44, height: 16, rx: 5, fill: col }, parent);
        S("circle", { cx: x + 20, cy: y + 24, r: 8, fill: "#0e1217", stroke: col, "stroke-width": 3 }, parent);
        S("circle", { cx: x + 66, cy: y + 24, r: 8, fill: "#0e1217", stroke: col, "stroke-width": 3 }, parent);
      }
      TX(gEq, 480, 152, "x* = argmax_x  (q − w_n + w_p)·x / ‖q − w_n + w_p‖", { "font-size": 21, "text-anchor": "middle", "font-weight": 700, fill: C.ink });
      TX(gEq, 480, 186, "q: query image    w_n: word to remove    w_p: word to add    (needs the linear encoder)", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      S("rect", { x: 90, y: 230, width: 160, height: 110, rx: 10, fill: "#0e1217", stroke: C.blue, "stroke-width": 2 }, gQ);
      car(gQ, 128, 288, C.blue);
      TX(gQ, 170, 366, "query: blue car", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(gQ, 288, 292, "−", { "font-size": 30, "text-anchor": "middle", fill: C.ink, "font-weight": 800 });
      S("rect", { x: 316, y: 262, width: 96, height: 44, rx: 8, fill: "#131a22", stroke: C.blue }, gQ);
      TX(gQ, 364, 290, "v_blue", { "font-size": 15, "text-anchor": "middle", fill: C.blue });
      TX(gQ, 448, 292, "+", { "font-size": 30, "text-anchor": "middle", fill: C.ink, "font-weight": 800 });
      S("rect", { x: 476, y: 262, width: 88, height: 44, rx: 8, fill: "#131a22", stroke: C.red }, gQ);
      TX(gQ, 520, 290, "v_red", { "font-size": 15, "text-anchor": "middle", fill: C.red });
      arrow(gR, 580, 284, 636, 284, C.teal);
      S("rect", { x: 644, y: 224, width: 250, height: 122, rx: 10, fill: "#0e1217", stroke: C.red, "stroke-width": 2 }, gR);
      car(gR, 668, 262, C.red);
      car(gR, 788, 262, C.red);
      car(gR, 668, 312, C.red);
      car(gR, 788, 312, C.red);
      TX(gR, 769, 372, "top-4 nearest, re-sorted by mean distance", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(gR, 480, 434, "v_car ≈ I_bcar − v_blue  (eq. 12):  the LSTM ranks better, but only the linear encoder keeps arithmetic alive.", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      var gs = [gEq, gQ, gR];
      return { update: function (t) { fade(gs, t * 1.7); } };
    }
  );

  /* ---------- Scene 6: headline - Flickr30K state of the art ---------- */
  step(
    "Headline: on Flickr30K (Table 2), OxfordNet features lift the joint space to a new state of the art - annotation R@1 23.0, search R@1 16.8, median rank 5.",
    "Scene 6 - Flickr30K state of the art (Table 2, OxfordNet)",
    function (g) {
      var gBar = S("g", {}, g), gCt = S("g", {}, g);
      TX(gBar, 80, 140, "Flickr30K · image annotation R@1", { "font-size": 15, fill: C.sub });
      TX(gBar, 80, 176, "Toronto ConvNet", { "font-size": 13, fill: C.dim });
      TX(gBar, 80, 212, "OxfordNet", { "font-size": 13, fill: C.dim });
      TX(gBar, 80, 268, "Flickr30K · image search R@1", { "font-size": 15, fill: C.sub });
      TX(gBar, 80, 304, "Toronto ConvNet", { "font-size": 13, fill: C.dim });
      TX(gBar, 80, 340, "OxfordNet", { "font-size": 13, fill: C.dim });
      TX(gBar, 700, 176, "m-RNN: 18.4", { "font-size": 13, fill: C.dim });
      TX(gBar, 700, 304, "m-RNN: 12.6", { "font-size": 13, fill: C.dim });
      var b1 = S("rect", { x: 250, y: 160, width: 0, height: 24, rx: 4, fill: C.slate }, gBar);
      var b2 = S("rect", { x: 250, y: 196, width: 0, height: 24, rx: 4, fill: C.teal }, gBar);
      var b3 = S("rect", { x: 250, y: 288, width: 0, height: 24, rx: 4, fill: C.slate }, gBar);
      var b4 = S("rect", { x: 250, y: 324, width: 0, height: 24, rx: 4, fill: C.blue }, gBar);
      var t1 = TX(gBar, 0, 177, "", { "font-size": 14, fill: C.sub });
      var t2 = TX(gBar, 0, 213, "", { "font-size": 14, "font-weight": 800, fill: C.teal });
      var t3 = TX(gBar, 0, 305, "", { "font-size": 14, fill: C.sub });
      var t4 = TX(gBar, 0, 341, "", { "font-size": 14, "font-weight": 800, fill: C.blue });
      var counters = makeCounters(gCt, [
        { x: 240, label: "annot. R@1  (base 14.8)", c: C.teal },
        { x: 480, label: "search R@1  (base 11.8)", c: C.blue },
        { x: 720, label: "annot. Med r  (base 10)", c: C.violet }
      ]);
      return {
        update: function (t) {
          fade([gBar], t * 2);
          var a = ease(clamp(t * 1.5, 0, 1));
          b1.setAttribute("width", 14.8 * 16 * a); t1.setAttribute("x", 250 + 14.8 * 16 * a + 10); t1.textContent = "14.8";
          b2.setAttribute("width", 23.0 * 16 * a); t2.setAttribute("x", 250 + 23.0 * 16 * a + 10); t2.textContent = "23.0";
          b3.setAttribute("width", 11.8 * 16 * a); t3.setAttribute("x", 250 + 11.8 * 16 * a + 10); t3.textContent = "11.8";
          b4.setAttribute("width", 16.8 * 16 * a); t4.setAttribute("x", 250 + 16.8 * 16 * a + 10); t4.textContent = "16.8";
          var vis = ease(clamp((t - 0.45) / 0.2, 0, 1));
          counters.hide(vis);
          var c = ease(clamp((t - 0.5) / 0.45, 0, 1));
          counters.set([(23.0 * c).toFixed(1), (16.8 * c).toFixed(1), String(Math.round(5 * c))]);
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
    TX(svg, 40, 54, "Unifying Visual-Semantic Embeddings with Multimodal NLMs", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Kiros, Salakhutdinov & Zemel - NeurIPS 2014 deep learning workshop: one space for ranking and captioning", { "font-size": 16, fill: C.sub });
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
