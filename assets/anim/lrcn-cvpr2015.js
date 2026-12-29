/* lrcn-cvpr2015.js — animation for "Long-term Recurrent Convolutional
   Networks for Visual Recognition and Description" — Donahue, Anne
   Hendricks, Guadarrama, Rohrbach, Venugopalan, Saenko, Darrell —
   CVPR 2015.
   6 scenes: big picture -> LSTM cell -> activity recognition ->
   captioning variants -> decoding strategies -> headline results. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }
  function strip(g, y, txt, color) {
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }

  /* ================= Scene 1 — big picture ================= */
  step("Step 1: LRCN is one architecture for sequential vision tasks. A convolutional network encodes each input (frame or image), its weights shared across time, and a stack of LSTMs turns the feature sequence into an output at every time step. The same machine does three jobs (Figure 3): label 16-frame activity clips, describe a single image, or narrate a video. The visual parameters V and the recurrent parameters W are trained jointly by SGD with backpropagation through time, so the features learn to serve the sequence task.",
    "shared CNN per frame + LSTM stack = one end-to-end model for labels, captions, descriptions",
    function (g) {
      TX(g, 60, 118, "One architecture, three tasks (Figure 1, Figure 3)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* frame strip */
      for (var i = 0; i < 5; i++) {
        var fx = 46 + i * 58;
        S("rect", { x: fx, y: 140, width: 50, height: 36, rx: 4, fill: "#171d26", stroke: C.blue, "stroke-opacity": 0.8 }, g);
        TX(g, fx + 25, 163, "x" + "₁₂₃₄₅"[i], { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 336, 163, "...", { "font-size": 14, fill: C.sub });
      arrowHead(364, 158, "r", C.teal, g);
      /* CNN */
      S("rect", { x: 376, y: 138, width: 140, height: 40, rx: 6, fill: "#12241f", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 446, 155, "shared CNN", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 446, 171, "features per frame", { "font-size": 9.5, fill: C.sub, "text-anchor": "middle" });
      arrowHead(526, 158, "r", C.purple, g);
      /* LSTM chain */
      TX(g, 668, 132, "LSTM stack", { "font-size": 10.5, fill: C.purple, "text-anchor": "middle", "font-weight": 700 });
      for (var k = 0; k < 3; k++) {
        var lx = 538 + k * 100;
        S("rect", { x: lx, y: 138, width: 86, height: 40, rx: 6, fill: "#1c1726", stroke: C.purple, "stroke-width": 1.4 }, g);
        TX(g, lx + 43, 163, "h" + "₁₂₃"[k], { "font-size": 12, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
        if (k < 2) arrowHead(lx + 93, 158, "r", C.purple, g);
      }
      arrowHead(812, 158, "r", C.orange, g);
      /* output */
      S("rect", { x: 824, y: 138, width: 92, height: 40, rx: 6, fill: "#221d16", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 870, 155, "softmax", { "font-size": 11.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 870, 171, "y at each step", { "font-size": 9, fill: C.sub, "text-anchor": "middle" });
      TX(g, 446, 198, "weights tied across time", { "font-size": 9.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 668, 198, "context carried through time", { "font-size": 9.5, fill: C.sub, "text-anchor": "middle" });
      /* task cards */
      var tasks = [
        { t: "A) ACTIVITY RECOGNITION", c: C.blue, lines: ["16-frame clip -> one activity label", "softmax averaged across frames", "UCF101: 82.34% (Table 1)"] },
        { t: "B) IMAGE DESCRIPTION", c: C.purple, lines: ["single image -> English sentence", "words decoded one step at a time", "Flickr30k R@1: 23.6 (Table 4)"] },
        { t: "C) VIDEO DESCRIPTION", c: C.orange, lines: ["clip -> natural-language description", "of the events over time", "TACoS cooking videos (Table 9)"] }
      ];
      for (var f = 0; f < 3; f++) {
        var cx = 46 + f * 300;
        S("rect", { x: cx, y: 214, width: 280, height: 104, rx: 7, fill: "#171d26", stroke: tasks[f].c, "stroke-opacity": 0.75 }, g);
        TX(g, cx + 14, 236, tasks[f].t, { "font-size": 11.5, "font-weight": 700, fill: tasks[f].c });
        TX(g, cx + 14, 258, tasks[f].lines[0], { "font-size": 10.5, fill: C.ink });
        TX(g, cx + 14, 274, tasks[f].lines[1], { "font-size": 10.5, fill: C.ink });
        TX(g, cx + 14, 296, tasks[f].lines[2], { "font-size": 10.5, fill: tasks[f].c, "font-weight": 600 });
      }
      strip(g, 344, "one objective trains V and W jointly by SGD with backprop through time (Section 3)", C.orange);
      strip(g, 388, "recognition emits a label per step; captioning emits a word per step - same cell, same training", C.teal);
    });

  /* ================= Scene 2 — LSTM cell ================= */
  step("Step 2: The LSTM cell (Section 3, Eqs. 3-8) replaces the plain RNN's single saturating update (Eq. 1) with a memory cell and three sigmoid gates. The input gate i and candidate g decide what to add, the forget gate f decides what to erase, and the output gate o decides what the hidden state h reveals. The cell update is additive: c_t = f (x) c(t-1) + i (x) g — the gates scale the memory but never push it through a nonlinearity, so gradients survive backpropagation through time and long-range dependencies are learnable.",
    "additive memory + sigmoid gates: the cell learns what to remember and when",
    function (g) {
      TX(g, 60, 118, "Inside an LSTM cell (Section 3, Eqs. 3-8)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* inputs */
      S("rect", { x: 56, y: 146, width: 64, height: 32, rx: 5, fill: "#171d26", stroke: C.blue }, g);
      TX(g, 88, 167, "xₜ", { "font-size": 12, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      S("rect", { x: 56, y: 216, width: 64, height: 32, rx: 5, fill: "#171d26", stroke: C.purple }, g);
      TX(g, 88, 237, "hₜ₋₁", { "font-size": 12, fill: C.purple, "text-anchor": "middle", "font-weight": 700 });
      /* cell line */
      TX(g, 168, 180, "cₜ₋₁", { "font-size": 11.5, fill: C.sub, "text-anchor": "end" });
      S("line", { x1: 176, y1: 175, x2: 756, y2: 175, stroke: C.teal, "stroke-width": 2.5 }, g);
      /* junctions */
      var jx = [272, 477, 682];
      var sym = ["×", "+", "×"];
      var jc = [C.red, C.teal, C.blue];
      for (var j = 0; j < 3; j++) {
        S("circle", { cx: jx[j], cy: 175, r: 10, fill: C.bg, stroke: jc[j], "stroke-width": 2 }, g);
        TX(g, jx[j], 180, sym[j], { "font-size": 12, "font-weight": 700, fill: jc[j], "text-anchor": "middle" });
      }
      TX(g, 374, 164, "fₜ ⊙ cₜ₋₁", { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 580, 164, "cₜ", { "font-size": 11.5, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      /* h_t out */
      S("rect", { x: 756, y: 158, width: 120, height: 34, rx: 5, fill: "#12241f", stroke: C.teal, "stroke-width": 1.4 }, g);
      TX(g, 816, 180, "hₜ = oₜ ⊙ tanh(cₜ)", { "font-size": 10, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      /* gate cards */
      var gates = [
        { x: 190, c: C.red, t: "FORGET  fₜ  (Eq. 4)", e: "σ(W_xf xₜ + W_hf hₜ₋₁ + b_f)", n: "what to erase from memory" },
        { x: 395, c: C.teal, t: "INPUT  iₜ  (Eq. 3)", e: "σ(W_xi xₜ + W_hi hₜ₋₁ + b_i)", n: "what to add: iₜ ⊙ gₜ, Eq. 6" },
        { x: 600, c: C.blue, t: "OUTPUT  oₜ  (Eq. 5)", e: "σ(W_xo xₜ + W_ho hₜ₋₁ + b_o)", n: "what hₜ reveals of cₜ" }
      ];
      for (var q = 0; q < 3; q++) {
        var G = gates[q];
        S("rect", { x: G.x, y: 212, width: 165, height: 58, rx: 6, fill: "#171d26", stroke: G.c, "stroke-opacity": 0.8 }, g);
        TX(g, G.x + 10, 230, G.t, { "font-size": 10, "font-weight": 700, fill: G.c });
        TX(g, G.x + 10, 246, G.e, { "font-size": 8.5, fill: C.ink });
        TX(g, G.x + 10, 262, G.n, { "font-size": 9, fill: C.sub });
        arrowHead(G.x + 82, 190, "u", G.c, g);
      }
      TX(g, 480, 292, "all three gates read the current input xₜ and the previous hidden state hₜ₋₁", { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
      /* equations */
      S("rect", { x: 46, y: 306, width: 430, height: 128, rx: 7, fill: "#171d26", stroke: C.line }, g);
      TX(g, 60, 326, "THE CELL, EXACTLY (Eqs. 3-8)", { "font-size": 10, "font-weight": 700, fill: C.sub });
      var eqs = [
        "iₜ = σ(W_xi xₜ + W_hi hₜ₋₁ + b_i)",
        "fₜ = σ(W_xf xₜ + W_hf hₜ₋₁ + b_f)",
        "oₜ = σ(W_xo xₜ + W_ho hₜ₋₁ + b_o)",
        "gₜ = tanh(W_xc xₜ + W_hc hₜ₋₁ + b_c)",
        "cₜ = fₜ ⊙ cₜ₋₁ + iₜ ⊙ gₜ",
        "hₜ = oₜ ⊙ tanh(cₜ)"
      ];
      for (var e2 = 0; e2 < eqs.length; e2++) {
        TX(g, 60, 346 + e2 * 15, eqs[e2], { "font-size": 10.5, fill: C.teal });
      }
      /* why card */
      S("rect", { x: 496, y: 306, width: 424, height: 128, rx: 7, fill: "#12241f", stroke: C.teal, "stroke-opacity": 0.6 }, g);
      TX(g, 512, 326, "WHY THIS BEATS THE PLAIN RNN (Eq. 1)", { "font-size": 10, "font-weight": 700, fill: C.teal });
      TX(g, 512, 346, "plain RNN pushes h through one tanh every step:", { "font-size": 10, fill: C.ink });
      TX(g, 512, 361, "gradients vanish over 16+ frame clips", { "font-size": 10, fill: C.ink });
      TX(g, 512, 381, "LSTM's cell path is additive (Eq. 7): gates scale,", { "font-size": 10, fill: C.ink });
      TX(g, 512, 396, "they never saturate the memory - BPTT survives", { "font-size": 10, fill: C.ink });
      TX(g, 512, 416, "each σ gate is a learned keep / erase knob in (0,1)", { "font-size": 10, fill: C.sub });
      strip(g, 452, "same SGD loss as any RNN (Section 3) - the gates learn what to remember from the data", C.orange);
    });

  /* ================= Scene 3 — activity recognition ================= */
  step("Step 3: Activity recognition (Section 4). Videos are resized to 240x320 and augmented with 227x227 crops and mirroring; training uses 16-frame clips, and short clips act as data augmentation in time, like image crops for still images. The CNN sees each frame - RGB, or a 3-channel flow image with x, y and magnitude scaled to [-128, +128]. The LSTM predicts the activity class at every time step; softmax probabilities are averaged across the clip's frames, and at test time stride-8 clips are averaged per video. On UCF101 the temporal model beats the single-frame baseline on every input: 78.94 to 82.34 on the 1/3-2/3 weighted average (Table 1).",
    "UCF101: LRCN 82.34% vs single frame 78.94% - temporal context is worth 3-5 points",
    function (g) {
      TX(g, 60, 118, "Task 1: activity recognition - UCF101 (Section 4, Table 1)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* clip strip */
      for (var i = 0; i < 5; i++) {
        S("rect", { x: 46 + i * 31, y: 140, width: 26, height: 26, rx: 3, fill: "#171d26", stroke: C.blue, "stroke-opacity": 0.8 }, g);
      }
      TX(g, 212, 158, "...", { "font-size": 13, fill: C.sub });
      S("rect", { x: 232, y: 140, width: 26, height: 26, rx: 3, fill: "#171d26", stroke: C.blue, "stroke-opacity": 0.8 }, g);
      TX(g, 268, 158, "x₁₆", { "font-size": 10.5, fill: C.sub });
      TX(g, 46, 186, "16-frame clips (stride 8 at test time)", { "font-size": 10.5, fill: C.sub });
      arrowHead(200, 202, "d", C.teal, g);
      S("rect", { x: 60, y: 210, width: 280, height: 36, rx: 6, fill: "#12241f", stroke: C.teal, "stroke-width": 1.4 }, g);
      TX(g, 200, 233, "shared CNN - RGB or 3-ch flow image", { "font-size": 11, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      arrowHead(200, 254, "d", C.purple, g);
      S("rect", { x: 60, y: 260, width: 280, height: 36, rx: 6, fill: "#1c1726", stroke: C.purple, "stroke-width": 1.4 }, g);
      TX(g, 200, 283, "LSTM predicts the class at every step", { "font-size": 11, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      arrowHead(200, 304, "d", C.orange, g);
      TX(g, 200, 326, "average softmax over frames -> clip label", { "font-size": 10.5, fill: C.ink, "text-anchor": "middle" });
      TX(g, 46, 352, "flow: x, y, magnitude channels in [-128, +128]", { "font-size": 10, fill: C.sub });
      TX(g, 46, 368, "aug: 240x320 videos, 227x227 crops, mirroring", { "font-size": 10, fill: C.sub });
      /* chart */
      TX(g, 460, 140, "UCF101 accuracy, avg over 3 splits (Table 1)", { "font-size": 12, "font-weight": 700, fill: C.ink });
      var groups = [
        { n: "RGB", a: 67.37, b: 68.20 },
        { n: "Flow", a: 74.37, b: 77.28 },
        { n: "avg 1/2-1/2", a: 75.46, b: 80.90 },
        { n: "avg 1/3-2/3", a: 78.94, b: 82.34 }
      ];
      for (var r = 0; r < groups.length; r++) {
        var gy = 152 + r * 52;
        TX(g, 556, gy + 22, groups[r].n, { "font-size": 10.5, fill: C.ink, "text-anchor": "end", "font-weight": 600 });
        S("rect", { x: 564, y: gy, width: 300, height: 15, fill: "#161d26", rx: 2 }, g);
        S("rect", { x: 564, y: gy, width: Math.round(300 * groups[r].a / 100), height: 15, fill: C.grey, rx: 2 }, g);
        TX(g, 564 + Math.round(300 * groups[r].a / 100) + 7, gy + 12, groups[r].a.toFixed(2), { "font-size": 9.5, fill: C.sub });
        S("rect", { x: 564, y: gy + 19, width: 300, height: 15, fill: "#161d26", rx: 2 }, g);
        S("rect", { x: 564, y: gy + 19, width: Math.round(300 * groups[r].b / 100), height: 15, fill: C.teal, rx: 2 }, g);
        TX(g, 564 + Math.round(300 * groups[r].b / 100) + 7, gy + 31, groups[r].b.toFixed(2), { "font-size": 9.5, fill: C.teal, "font-weight": 700 });
      }
      S("rect", { x: 564, y: 352, width: 10, height: 10, fill: C.grey }, g);
      TX(g, 580, 362, "single frame", { "font-size": 9.5, fill: C.sub });
      S("rect", { x: 674, y: 352, width: 10, height: 10, fill: C.teal }, g);
      TX(g, 690, 362, "LRCN-fc6 (ours)", { "font-size": 9.5, fill: C.sub });
      strip(g, 388, "LRCN beats the single-frame baseline on every input: 67.37->68.20 RGB, 74.37->77.28 flow", C.orange);
      strip(g, 430, "short 16-frame clips = data augmentation in time, like image crops for still images", C.teal);
    });
  /* ================= Scene 4 — captioning variants ================= */
  step("Step 4: Image description (Section 5). The previous word enters as a one-hot vector projected through an embedding matrix W_e; the image feature is injected either concatenated with the word embedding at the bottom layer (unfactored, u) or at an upper layer (factored, f), where the lower LSTMs stay blind to the image and specialize in language dynamics while the top layer fuses text with vision. Three variants are compared: 1u, 2u and 2f. On Flickr30k retrieval, LRCN 2f sets a new state of the art - R@1 23.6 image-to-caption and 17.5 caption-to-image versus 18.4 and 12.6 for m-RNN (Table 4) - and 2u is the weakest variant throughout: stacking LSTM layers alone does not help.",
    "factored 2f wins: Flickr30k R@1 23.6 vs 18.4 (m-RNN); stacking layers alone (2u) hurts",
    function (g) {
      TX(g, 60, 118, "Task 2: image description - three variants (Figure 4, Section 5)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* --- card 1u --- */
      S("rect", { x: 46, y: 136, width: 284, height: 150, rx: 7, fill: "#171d26", stroke: C.blue, "stroke-opacity": 0.8 }, g);
      TX(g, 60, 158, "LRCN 1u — ONE LAYER", { "font-size": 10.5, "font-weight": 700, fill: C.blue });
      S("rect", { x: 60, y: 170, width: 56, height: 22, rx: 4, fill: "#12241f", stroke: C.teal }, g);
      TX(g, 88, 185, "φ_V(x)", { "font-size": 8.5, fill: C.teal, "text-anchor": "middle" });
      S("rect", { x: 60, y: 198, width: 56, height: 22, rx: 4, fill: "#1c1726", stroke: C.purple }, g);
      TX(g, 88, 213, "W_e yₜ₋₁", { "font-size": 8.5, fill: C.purple, "text-anchor": "middle" });
      S("line", { x1: 116, y1: 181, x2: 150, y2: 194, stroke: C.dim, "stroke-width": 1 }, g);
      S("line", { x1: 116, y1: 209, x2: 150, y2: 200, stroke: C.dim, "stroke-width": 1 }, g);
      arrowHead(148, 197, "r", C.sub, g);
      S("rect", { x: 156, y: 182, width: 88, height: 30, rx: 5, fill: "#1c1726", stroke: C.purple, "stroke-width": 1.3 }, g);
      TX(g, 200, 201, "LSTM ×1000", { "font-size": 9, fill: C.purple, "text-anchor": "middle", "font-weight": 600 });
      arrowHead(252, 197, "r", C.sub, g);
      S("rect", { x: 260, y: 182, width: 56, height: 30, rx: 5, fill: "#221d16", stroke: C.orange }, g);
      TX(g, 288, 201, "softmax", { "font-size": 8, fill: C.orange, "text-anchor": "middle" });
      TX(g, 60, 240, "image features and the embedded", { "font-size": 9.5, fill: C.ink });
      TX(g, 60, 255, "previous word are concatenated", { "font-size": 9.5, fill: C.ink });
      TX(g, 60, 270, "at the single LSTM input", { "font-size": 9.5, fill: C.ink });
      /* --- card 2u --- */
      S("rect", { x: 340, y: 136, width: 284, height: 150, rx: 7, fill: "#171d26", stroke: C.orange, "stroke-opacity": 0.8 }, g);
      TX(g, 354, 158, "LRCN 2u — TWO LAYERS", { "font-size": 10.5, "font-weight": 700, fill: C.orange });
      S("rect", { x: 354, y: 162, width: 56, height: 22, rx: 4, fill: "#1c1726", stroke: C.purple }, g);
      TX(g, 382, 177, "W_e yₜ₋₁", { "font-size": 8.5, fill: C.purple, "text-anchor": "middle" });
      S("rect", { x: 354, y: 196, width: 56, height: 22, rx: 4, fill: "#12241f", stroke: C.teal }, g);
      TX(g, 382, 211, "φ_V(x)", { "font-size": 8.5, fill: C.teal, "text-anchor": "middle" });
      S("line", { x1: 410, y1: 173, x2: 444, y2: 173, stroke: C.dim, "stroke-width": 1 }, g);
      S("line", { x1: 410, y1: 203, x2: 444, y2: 180, stroke: C.dim, "stroke-width": 1 }, g);
      S("line", { x1: 410, y1: 210, x2: 444, y2: 210, stroke: C.dim, "stroke-width": 1 }, g);
      S("rect", { x: 446, y: 160, width: 80, height: 26, rx: 5, fill: "#1c1726", stroke: C.purple, "stroke-width": 1.3 }, g);
      TX(g, 486, 177, "LSTM 1", { "font-size": 9, fill: C.purple, "text-anchor": "middle", "font-weight": 600 });
      arrowHead(486, 192, "d", C.sub, g);
      S("rect", { x: 446, y: 196, width: 80, height: 26, rx: 5, fill: "#1c1726", stroke: C.purple, "stroke-width": 1.3 }, g);
      TX(g, 486, 213, "LSTM 2", { "font-size": 9, fill: C.purple, "text-anchor": "middle", "font-weight": 600 });
      arrowHead(534, 209, "r", C.sub, g);
      S("rect", { x: 542, y: 196, width: 56, height: 26, rx: 5, fill: "#221d16", stroke: C.orange }, g);
      TX(g, 570, 213, "softmax", { "font-size": 8, fill: C.orange, "text-anchor": "middle" });
      TX(g, 354, 248, "both layers receive the image;", { "font-size": 9.5, fill: C.ink });
      TX(g, 354, 263, "2u is the weakest variant on", { "font-size": 9.5, fill: C.ink });
      TX(g, 354, 278, "every metric (Section 5.1)", { "font-size": 9.5, fill: C.orange, "font-weight": 600 });
      /* --- card 2f --- */
      S("rect", { x: 634, y: 136, width: 284, height: 150, rx: 7, fill: "#171d26", stroke: C.teal, "stroke-width": 1.6 }, g);
      TX(g, 648, 158, "LRCN 2f — FACTORED", { "font-size": 10.5, "font-weight": 700, fill: C.teal });
      S("rect", { x: 648, y: 162, width: 56, height: 22, rx: 4, fill: "#1c1726", stroke: C.purple }, g);
      TX(g, 676, 177, "W_e yₜ₋₁", { "font-size": 8.5, fill: C.purple, "text-anchor": "middle" });
      S("rect", { x: 648, y: 196, width: 56, height: 22, rx: 4, fill: "#12241f", stroke: C.teal }, g);
      TX(g, 676, 211, "φ_V(x)", { "font-size": 8.5, fill: C.teal, "text-anchor": "middle" });
      S("line", { x1: 704, y1: 173, x2: 738, y2: 173, stroke: C.dim, "stroke-width": 1 }, g);
      S("line", { x1: 704, y1: 209, x2: 738, y2: 209, stroke: C.dim, "stroke-width": 1 }, g);
      S("rect", { x: 740, y: 160, width: 80, height: 26, rx: 5, fill: "#1c1726", stroke: C.purple, "stroke-width": 1.3 }, g);
      TX(g, 780, 177, "LSTM 1", { "font-size": 9, fill: C.purple, "text-anchor": "middle", "font-weight": 600 });
      arrowHead(780, 192, "d", C.sub, g);
      S("rect", { x: 740, y: 196, width: 80, height: 26, rx: 5, fill: "#1c1726", stroke: C.purple, "stroke-width": 1.3 }, g);
      TX(g, 780, 213, "LSTM 2", { "font-size": 9, fill: C.purple, "text-anchor": "middle", "font-weight": 600 });
      arrowHead(828, 209, "r", C.sub, g);
      S("rect", { x: 836, y: 196, width: 56, height: 26, rx: 5, fill: "#221d16", stroke: C.orange }, g);
      TX(g, 864, 213, "softmax", { "font-size": 8, fill: C.orange, "text-anchor": "middle" });
      TX(g, 648, 248, "layer 1 is blind to the image:", { "font-size": 9.5, fill: C.ink });
      TX(g, 648, 263, "it learns language dynamics;", { "font-size": 9.5, fill: C.ink });
      TX(g, 648, 278, "layer 2 fuses text + vision", { "font-size": 9.5, fill: C.teal, "font-weight": 600 });
      /* --- Flickr30k chart --- */
      TX(g, 46, 312, "Flickr30k image -> caption retrieval, R@1 (Table 4)", { "font-size": 12, "font-weight": 700, fill: C.ink });
      var ret = [
        { n: "DeViSE", v: 4.5 }, { n: "SDT-RNN", v: 9.6 }, { n: "ConvNet", v: 14.8 },
        { n: "DeFrag", v: 16.4 }, { n: "m-RNN", v: 18.4 }, { n: "LRCN 2f", v: 23.6 }
      ];
      for (var r = 0; r < ret.length; r++) {
        var ry = 324 + r * 22;
        var mine = r === 5;
        TX(g, 150, ry + 11, ret[r].n, { "font-size": 9.5, fill: mine ? C.teal : C.sub, "text-anchor": "end", "font-weight": mine ? 700 : 400 });
        S("rect", { x: 158, y: ry, width: 330, height: 14, fill: "#161d26", rx: 2 }, g);
        S("rect", { x: 158, y: ry, width: Math.round(330 * ret[r].v / 25), height: 14, fill: mine ? C.teal : C.grey, rx: 2 }, g);
        TX(g, 158 + Math.round(330 * ret[r].v / 25) + 7, ry + 11, ret[r].v.toFixed(1), { "font-size": 9.5, fill: mine ? C.teal : C.sub, "font-weight": mine ? 700 : 400 });
      }
      /* --- facts card --- */
      S("rect", { x: 590, y: 300, width: 330, height: 160, rx: 7, fill: "#171d26", stroke: C.line }, g);
      TX(g, 604, 320, "FLICKR30K — TABLE 4 (R@1 / R@5 / R@10)", { "font-size": 10, "font-weight": 700, fill: C.ink });
      TX(g, 604, 340, "image -> caption", { "font-size": 9.5, fill: C.sub, "font-weight": 600 });
      TX(g, 604, 355, "LRCN 2f    23.6 / 46.6 / 58.3", { "font-size": 10, fill: C.teal, "font-weight": 700 });
      TX(g, 604, 370, "m-RNN       18.4 / 40.2 / 50.9", { "font-size": 10, fill: C.ink });
      TX(g, 604, 385, "DeFrag      16.4 / 40.2 / 54.7", { "font-size": 10, fill: C.ink });
      TX(g, 604, 403, "caption -> image", { "font-size": 9.5, fill: C.sub, "font-weight": 600 });
      TX(g, 604, 418, "LRCN 2f    17.5 / 40.3 / 50.8", { "font-size": 10, fill: C.teal, "font-weight": 700 });
      TX(g, 604, 433, "m-RNN       12.6 / 31.2 / 41.5", { "font-size": 10, fill: C.ink });
      TX(g, 604, 451, "2u < 1u: stacking layers alone does not help", { "font-size": 9.5, fill: C.orange });
    });

  /* ================= Scene 5 — decoding strategies ================= */
  step("Step 5: Decoding strategy matters as much as architecture (Table 6, COCO 2014 validation). Greedy search - beam width 1 - reaches CIDEr-D 0.839; widening the beam to 3-5 lifts it to 0.888 and saturates, and width 10 degrades. Sampling is better still: draw N=100 captions from the softmax with temperature T=1.5 and keep the most probable - 0.896. The full recipe: an LSTM unit beats a plain RNN (0.660 to 0.717 at beam width 1), fine-tuning the visual model adds roughly +0.04 CIDEr-D for CaffeNet and +0.07 for VGGNet, and switching CaffeNet to VGGNet adds +0.13.",
    "sample N=100, T=1.5: 0.896 CIDEr-D vs greedy 0.839 - decoding is a hyperparameter too",
    function (g) {
      TX(g, 60, 118, "Decoding strategy matters (Table 6 - COCO 2014 validation)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 46, 146, "CIDEr-D by decoding strategy (VGGNet FT + LSTM 2f)", { "font-size": 12, "font-weight": 700, fill: C.ink });
      var dec = [
        { n: "beam 1 (greedy)", v: 0.839, c: C.grey },
        { n: "beam 2", v: 0.879, c: C.grey },
        { n: "beam 3", v: 0.888, c: C.grey },
        { n: "beam 4", v: 0.888, c: C.grey },
        { n: "beam 5", v: 0.888, c: C.grey },
        { n: "sample N=100, T=1.5", v: 0.896, c: C.teal }
      ];
      for (var r = 0; r < dec.length; r++) {
        var dy = 160 + r * 26;
        var mine = r === 5;
        TX(g, 200, dy + 12, dec[r].n, { "font-size": 10, fill: mine ? C.teal : C.sub, "text-anchor": "end", "font-weight": mine ? 700 : 400 });
        S("rect", { x: 208, y: dy, width: 300, height: 16, fill: "#161d26", rx: 2 }, g);
        S("rect", { x: 208, y: dy, width: Math.round(300 * (dec[r].v - 0.80) / 0.10), height: 16, fill: dec[r].c, rx: 2 }, g);
        TX(g, 208 + Math.round(300 * (dec[r].v - 0.80) / 0.10) + 7, dy + 12, dec[r].v.toFixed(3), { "font-size": 10, fill: mine ? C.teal : C.ink, "font-weight": mine ? 700 : 400 });
      }
      TX(g, 208, 330, "scale starts at 0.80 - gaps are small but consistent", { "font-size": 9.5, fill: C.sub });
      /* why sampling wins */
      S("rect", { x: 590, y: 140, width: 330, height: 150, rx: 7, fill: "#1c1726", stroke: C.purple, "stroke-opacity": 0.7 }, g);
      TX(g, 604, 162, "WHY SAMPLING WINS", { "font-size": 10.5, "font-weight": 700, fill: C.purple });
      TX(g, 604, 184, "beam width saturates at 3-5;", { "font-size": 10, fill: C.ink });
      TX(g, 604, 200, "width 10 degrades - search hurts", { "font-size": 10, fill: C.sub });
      TX(g, 604, 216, "sampling: draw N=100 captions,", { "font-size": 10, fill: C.ink });
      TX(g, 604, 232, "keep the most probable;", { "font-size": 10, fill: C.ink });
      TX(g, 604, 248, "T=1.5 beats T=1 and T=2", { "font-size": 10, fill: C.ink });
      TX(g, 604, 264, "large N wants small T - else", { "font-size": 10, fill: C.sub });
      TX(g, 604, 280, "samples are redundant", { "font-size": 10, fill: C.sub });
      /* recipe */
      S("rect", { x: 590, y: 306, width: 330, height: 124, rx: 7, fill: "#221d16", stroke: C.orange, "stroke-opacity": 0.7 }, g);
      TX(g, 604, 326, "THE RECIPE (CIDEr-D, beam-1 rows)", { "font-size": 10.5, "font-weight": 700, fill: C.orange });
      TX(g, 604, 348, "RNN unit:              0.660", { "font-size": 10.5, fill: C.sub });
      TX(g, 604, 366, "+ LSTM unit:          0.717", { "font-size": 10.5, fill: C.ink });
      TX(g, 604, 384, "+ fine-tuned VGG:     0.839", { "font-size": 10.5, fill: C.ink });
      TX(g, 604, 402, "+ sampling 100/T1.5:  0.896", { "font-size": 10.5, fill: C.orange, "font-weight": 700 });
      strip(g, 452, "fine-tuning the visual model adds +0.04 (CaffeNet) / +0.07 (VGGNet) CIDEr-D; CaffeNet -> VGG adds +0.13", C.orange);
    });

  /* ================= Scene 6 — headline results ================= */
  step("Step 6: Headline results. In the 2015 COCO caption challenge, LRCN with the sampling decoder placed 4th in CIDEr-D (0.934, behind NIC's 0.946) and 3rd in METEOR (0.335) - above the human baseline's 0.910 CIDEr-D, and 0.043 above LRCN's own greedy competition entry (0.891) with identical weights and architecture. Across the three tasks: UCF101 activity recognition at 82.34% versus 78.94% for the single-frame baseline, Flickr30k image-to-caption R@1 of 23.6 versus 18.4 for m-RNN, and COCO captions competitive with the best systems of 2015.",
    "4th in CIDEr-D at the 2015 COCO challenge - above the human baseline (0.934 vs 0.910)",
    function (g) {
      TX(g, 60, 118, "2015 COCO caption challenge - CIDEr-D, test server (Table 7)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var rows = [
        { n: "NIC [38]", v: 0.946, c: C.grey },
        { n: "LRCN (sample)", v: 0.934, c: C.orange },
        { n: "Human [33]", v: 0.910, c: C.blue },
        { n: "m-RNN (2014)", v: 0.896, c: C.grey },
        { n: "LRCN (greedy)", v: 0.891, c: C.teal }
      ];
      for (var r = 0; r < rows.length; r++) {
        var ry = 150 + r * 34;
        var mine = r === 1 || r === 4;
        TX(g, 210, ry + 15, rows[r].n, { "font-size": 10.5, fill: mine ? rows[r].c : C.sub, "text-anchor": "end", "font-weight": mine ? 700 : 400 });
        S("rect", { x: 218, y: ry, width: 330, height: 20, fill: "#161d26", rx: 3 }, g);
        S("rect", { x: 218, y: ry, width: Math.round(330 * (rows[r].v - 0.85) / 0.10), height: 20, fill: rows[r].c, rx: 3, "fill-opacity": 0.9 }, g);
        TX(g, 218 + Math.round(330 * (rows[r].v - 0.85) / 0.10) + 8, ry + 15, rows[r].v.toFixed(3), { "font-size": 10.5, fill: C.ink, "font-weight": 700 });
      }
      TX(g, 218, 336, "CIDEr-D (higher is better); scale starts at 0.85", { "font-size": 9.5, fill: C.sub });
      S("rect", { x: 40, y: 356, width: 520, height: 34, fill: "#1a222c", rx: 5, stroke: C.orange, "stroke-opacity": 0.55 }, g);
      TX(g, 300, 378, "one model, three tasks - CNN+LSTM becomes the standard recipe", { "font-size": 12, "font-weight": 600, fill: C.orange, "text-anchor": "middle" });
      /* card 1 */
      S("rect", { x: 580, y: 140, width: 340, height: 100, rx: 7, fill: "#12241f", stroke: C.teal, "stroke-opacity": 0.7 }, g);
      TX(g, 594, 160, "COCO CHALLENGE (TABLE 7)", { "font-size": 10, "font-weight": 700, fill: C.teal });
      TX(g, 594, 180, "4th in CIDEr-D: 0.934 (NIC 0.946)", { "font-size": 10, fill: C.ink });
      TX(g, 594, 196, "3rd in METEOR: 0.335 (NIC 0.346)", { "font-size": 10, fill: C.ink });
      TX(g, 594, 212, "beats Human CIDEr-D: 0.934 vs 0.910", { "font-size": 10, fill: C.teal, "font-weight": 700 });
      /* card 2 */
      S("rect", { x: 580, y: 252, width: 340, height: 100, rx: 7, fill: "#221d16", stroke: C.orange, "stroke-opacity": 0.7 }, g);
      TX(g, 594, 272, "SAME WEIGHTS, NEW DECODER", { "font-size": 10, "font-weight": 700, fill: C.orange });
      TX(g, 594, 292, "greedy competition entry:  0.891", { "font-size": 10, fill: C.ink });
      TX(g, 594, 308, "sampling N=100, T=1.5:     0.934", { "font-size": 10, fill: C.orange, "font-weight": 700 });
      TX(g, 594, 324, "architectures identical (+0.043)", { "font-size": 10, fill: C.sub });
      /* card 3 */
      S("rect", { x: 580, y: 364, width: 340, height: 100, rx: 7, fill: "#171d26", stroke: C.blue, "stroke-opacity": 0.7 }, g);
      TX(g, 594, 384, "ACROSS ALL THREE TASKS", { "font-size": 10, "font-weight": 700, fill: C.blue });
      TX(g, 594, 404, "UCF101: 82.34% vs 78.94% (Table 1)", { "font-size": 10, fill: C.ink });
      TX(g, 594, 420, "Flickr30k i->c R@1: 23.6 vs 18.4 (Tab. 4)", { "font-size": 10, fill: C.ink });
      TX(g, 594, 436, "COCO captions: 4th of the 2015 challenge", { "font-size": 10, fill: C.ink });
    });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Long-term Recurrent Convolutional Networks (LRCN)", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Donahue et al. — CVPR 2015 — CNN + LSTM, one end-to-end model for recognition, captioning, description", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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