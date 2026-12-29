/* show-tell-cvpr2014.js — animation for "Show and Tell: A Neural Image
   Caption Generator" — Vinyals, Toshev, Bengio, Erhan — CVPR 2014.
   6 scenes: pipeline problem -> NIC architecture -> LSTM cell ->
   training -> Table 1 COCO bars -> headline Table 2 transfer bars. */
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
  function poly(g, pts, color, w) {
    S("polyline", { points: pts.map(function (p) { return p[0] + "," + p[1]; }).join(" "), fill: "none", stroke: color, "stroke-width": w || 2.2 }, g);
  }

  /* ================= Scene 1 — captioning before NIC ================= */
  step("Step 1: Before 2014, describing an image meant chaining hand-built modules: object detectors propose tags, a retrieval system finds a similar stored caption, and a grammar fills in the blanks. Every stage compounds its errors, and output stays generic and short. Show and Tell throws the pipeline away: one network, a CNN that reads the image and an LSTM that writes the sentence, trained end-to-end by maximum likelihood on paired image-caption data.",
    "Pipelines compound errors - NIC is one trainable network instead",
    function (g) {
      TX(g, 60, 122, "Why was captioning hard before 2014?", { "font-size": 16, "font-weight": 700, fill: C.ink });
      /* left card: pipeline */
      S("rect", { x: 40, y: 138, width: 430, height: 176, fill: "#1a1418", stroke: C.red, rx: 8 }, g);
      TX(g, 56, 162, "HAND-BUILT PIPELINE", { "font-size": 12, "font-weight": 700, fill: C.red });
      var stages = ["Object detector", "Retrieve caption", "Fill template"];
      for (var i = 0; i < stages.length; i++) {
        var sx = 56 + i * 138;
        S("rect", { x: sx, y: 176, width: 122, height: 34, rx: 5, fill: "#241d22", stroke: C.red, "stroke-opacity": 0.5 }, g);
        TX(g, sx + 61, 197, stages[i], { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
        if (i < 2) arrowHead(sx + 130, 193, "r", C.sub, g);
      }
      TX(g, 56, 236, "errors compound across stages", { "font-size": 11.5, fill: C.ink });
      TX(g, 56, 256, "output: short, generic, safe sentences", { "font-size": 11.5, fill: C.ink });
      TX(g, 56, 276, "\"some people are doing something outdoors\"", { "font-size": 11.5, fill: C.sub, "font-style": "italic" });
      TX(g, 56, 300, "each module tuned and retrained separately", { "font-size": 11.5, fill: C.sub });
      /* right card: NIC */
      S("rect", { x: 490, y: 138, width: 430, height: 176, fill: "#12241f", stroke: C.teal, rx: 8 }, g);
      TX(g, 506, 162, "SHOW AND TELL (NIC)", { "font-size": 12, "font-weight": 700, fill: C.teal });
      S("rect", { x: 506, y: 176, width: 96, height: 34, rx: 5, fill: "#12312a", stroke: C.teal, "stroke-opacity": 0.6 }, g);
      TX(g, 554, 197, "Image I", { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
      arrowHead(610, 193, "r", C.teal, g);
      S("rect", { x: 616, y: 176, width: 130, height: 34, rx: 5, fill: "#12312a", stroke: C.teal, "stroke-opacity": 0.6 }, g);
      TX(g, 681, 197, "CNN + LSTM", { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
      arrowHead(754, 193, "r", C.teal, g);
      S("rect", { x: 760, y: 176, width: 144, height: 34, rx: 5, fill: "#12312a", stroke: C.teal, "stroke-opacity": 0.6 }, g);
      TX(g, 832, 197, "full sentence", { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
      TX(g, 506, 236, "one network, trained end-to-end", { "font-size": 11.5, fill: C.ink });
      TX(g, 506, 256, "objective: max likelihood of human captions", { "font-size": 11.5, fill: C.ink });
      TX(g, 506, 276, "\"A group of people shopping at an outdoor market\"", { "font-size": 11.5, fill: C.teal, "font-style": "italic" });
      TX(g, 506, 300, "same recipe that just worked for machine translation", { "font-size": 11.5, fill: C.sub });
      strip(g, 344, "Captioning = translating pixels to words: encoder-decoder, but the source language is an image", C.orange);
      strip(g, 388, "Data: image-caption pairs - MSCOCO 82,783 train images, five human descriptions each", C.teal);
    });

  /* ================= Scene 2 — NIC architecture ================= */
  step("Step 2: The architecture (paper Figures 1 and 3). A CNN pretrained on ImageNet compresses the image into one fixed-length vector x_-1, fed to the LSTM once, at time step -1; feeding it every step was tested and overfits. Words enter through a learned 512-dim embedding table W_e, so image and words share one space. A special start word seeds decoding and a stop word ends it. Unrolled, every time step is a copy of the same LSTM with shared parameters, passing memory m_t forward.",
    "Image in once at t=-1, then word by word until the stop token",
    function (g) {
      TX(g, 60, 118, "NIC: CNN encoder, LSTM decoder (Figures 1, 3)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* image box */
      S("rect", { x: 46, y: 140, width: 108, height: 84, rx: 6, fill: "#171d26", stroke: C.blue, "stroke-width": 1.6 }, g);
      for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) {
        S("rect", { x: 54 + c * 24, y: 148 + r * 24, width: 20, height: 20, fill: r === 1 && c === 2 ? C.orange : "#22303e", rx: 2 }, g);
      }
      TX(g, 100, 240, "image I", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      /* CNN */
      S("rect", { x: 186, y: 152, width: 118, height: 60, rx: 7, fill: "#171d26", stroke: C.blue, "stroke-width": 1.6 }, g);
      TX(g, 245, 176, "CNN", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 245, 196, "ImageNet-pretrained", { "font-size": 9.5, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 156, y1: 182, x2: 182, y2: 182, stroke: C.sub, "stroke-width": 1.8 }, g);
      arrowHead(182, 182, "r", C.sub, g);
      /* x_-1 arrow down into chain */
      S("line", { x1: 306, y1: 182, x2: 348, y2: 182, stroke: C.teal, "stroke-width": 1.8 }, g);
      arrowHead(348, 182, "r", C.teal, g);
      TX(g, 326, 172, "x_-1", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      /* unrolled LSTM chain */
      var labs = ["<SOS>", "A group", "of people", "shopping", "<EOS>"];
      for (var i = 0; i < 5; i++) {
        var lx = 352 + i * 116;
        S("rect", { x: lx, y: 158, width: 92, height: 48, rx: 7, fill: "#171d26", stroke: C.purple, "stroke-width": 1.6 }, g);
        TX(g, lx + 46, 187, "LSTM", { "font-size": 13, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
        /* word embedding input from below */
        S("rect", { x: lx + 8, y: 250, width: 76, height: 28, rx: 5, fill: "#1a222c", stroke: C.orange, "stroke-opacity": 0.6 }, g);
        TX(g, lx + 46, 269, labs[i], { "font-size": 10.5, fill: C.ink, "text-anchor": "middle" });
        S("line", { x1: lx + 46, y1: 250, x2: lx + 46, y2: 210, stroke: C.orange, "stroke-width": 1.5 }, g);
        arrowHead(lx + 46, 208, "u", C.orange, g);
        /* memory forward */
        if (i < 4) { S("line", { x1: lx + 92, y1: 182, x2: lx + 112, y2: 182, stroke: C.sub, "stroke-width": 1.8 }, g); arrowHead(lx + 112, 182, "r", C.sub, g); }
      }
      TX(g, 600, 148, "m_t  (shared parameters, one copy per step)", { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
      /* softmax + output */
      S("rect", { x: 352, y: 300, width: 560, height: 40, rx: 6, fill: "#12241f", stroke: C.teal, "stroke-opacity": 0.7 }, g);
      TX(g, 632, 325, "softmax over the dictionary at each step  ->  next word (Eq. 9)", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
      strip(g, 366, "x_-1 = CNN(I) enters ONCE - feeding the image every step overfits (authors verified)", C.orange);
      strip(g, 410, "x_t = W_e S_t : 512-dim word embeddings; start word S_0 seeds, stop word S_N ends", C.teal);
    });

  /* ================= Scene 3 — LSTM cell ================= */
  step("Step 3: Inside each LSTM copy (Figure 2). A cell state c carries knowledge forward; three multiplicative gates control it. The forget gate f_t decides what to erase from c_{t-1}, the input gate i_t decides what new content to write, and the output gate o_t decides how much of the new cell to expose as memory m_t. Each gate is a sigmoid over a linear function of the current input x_t and the previous memory m_{t-1}. The multiplicative gates are why LSTMs resist vanishing gradients - the reason a plain RNN update h_{t+1}=f(h_t,x_t) fails on long sentences.",
    "Three sigmoid gates protect the cell state from vanishing gradients",
    function (g) {
      TX(g, 60, 118, "The LSTM memory block (Figure 2)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* cell state line */
      S("line", { x1: 120, y1: 170, x2: 800, y2: 170, stroke: C.blue, "stroke-width": 2.4 }, g);
      arrowHead(800, 170, "r", C.blue, g);
      TX(g, 96, 175, "c_{t-1}", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "end" });
      TX(g, 812, 175, "c_t", { "font-size": 13, "font-weight": 700, fill: C.blue });
      /* forget gate node */
      S("circle", { cx: 260, cy: 170, r: 13, fill: "#171d26", stroke: C.red, "stroke-width": 1.8 }, g);
      TX(g, 260, 175, "x", { "font-size": 13, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      S("rect", { x: 214, y: 210, width: 92, height: 30, rx: 6, fill: "#1a222c", stroke: C.red, "stroke-opacity": 0.7 }, g);
      TX(g, 260, 230, "f_t = sigma(...)", { "font-size": 10.5, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 260, y1: 210, x2: 260, y2: 185, stroke: C.red, "stroke-width": 1.5 }, g);
      TX(g, 260, 258, "FORGET gate", { "font-size": 10, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      /* input gate node */
      S("circle", { cx: 430, cy: 170, r: 13, fill: "#171d26", stroke: C.teal, "stroke-width": 1.8 }, g);
      TX(g, 430, 176, "+", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      S("rect", { x: 366, y: 210, width: 128, height: 30, rx: 6, fill: "#1a222c", stroke: C.teal, "stroke-opacity": 0.7 }, g);
      TX(g, 430, 230, "i_t . h(W_c x + W_m m)", { "font-size": 10, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 430, y1: 210, x2: 430, y2: 185, stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 430, 258, "INPUT gate (Eq. 7)", { "font-size": 10, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      /* output gate node */
      S("circle", { cx: 640, cy: 170, r: 13, fill: "#171d26", stroke: C.orange, "stroke-width": 1.8 }, g);
      TX(g, 640, 175, "x", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      S("rect", { x: 596, y: 110, width: 88, height: 30, rx: 6, fill: "#1a222c", stroke: C.orange, "stroke-opacity": 0.7 }, g);
      TX(g, 640, 130, "o_t = sigma(...)", { "font-size": 10.5, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 640, y1: 140, x2: 640, y2: 155, stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 640, 100, "OUTPUT gate", { "font-size": 10, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      /* memory output down to softmax */
      S("line", { x1: 800, y1: 170, x2: 800, y2: 300, stroke: C.purple, "stroke-width": 1.8 }, g);
      arrowHead(800, 300, "d", C.purple, g);
      TX(g, 812, 240, "m_t = o_t . c_t", { "font-size": 12, "font-weight": 700, fill: C.purple });
      TX(g, 812, 258, "(Eq. 8)", { "font-size": 10.5, fill: C.sub });
      S("rect", { x: 620, y: 304, width: 300, height: 38, rx: 6, fill: "#12241f", stroke: C.teal, "stroke-opacity": 0.7 }, g);
      TX(g, 770, 328, "Softmax(m_t) -> word distribution (Eq. 9)", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
      /* inputs */
      TX(g, 120, 300, "inputs to every gate:", { "font-size": 11.5, fill: C.sub });
      TX(g, 120, 322, "x_t  = current word embedding (W_e S_t)", { "font-size": 11.5, fill: C.ink });
      TX(g, 120, 342, "m_{t-1} = previous memory, fed back in blue", { "font-size": 11.5, fill: C.ink });
      strip(g, 380, "gates multiply in [0,1]: keep 1, erase 0 - multiplicative paths stop gradients from vanishing", C.orange);
      strip(g, 424, "plain RNN h_{t+1} = f(h_t, x_t) (Eq. 3) forgets too fast; the cell c is the fix", C.teal);
    });
  /* ================= Scene 4 — training ================= */
  step("Step 4: Training is teacher forcing plus cross-entropy. The true caption is fed in word by word - at step t the decoder always sees the real previous word, not its own prediction - and each step's softmax is scored against the true next word. The loss (Eq. 13) is the summed negative log-likelihood, minimized by SGD with a fixed learning rate and no momentum. The CNN keeps its ImageNet weights because changing them hurt; word embeddings are randomly initialized; dropout and ensembling add a few BLEU points.",
    "Teacher forcing: feed true words, score against them, backprop",
    function (g) {
      TX(g, 60, 118, "Training: maximize likelihood of human captions", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* three time steps */
      var words = ["<SOS>", "A", "group"];
      var probs = ["cat 0.6", "of 0.5", "people 0.7"];
      for (var i = 0; i < 3; i++) {
        var cx = 90 + i * 250;
        S("rect", { x: cx, y: 150, width: 90, height: 30, rx: 5, fill: "#1a222c", stroke: C.orange, "stroke-opacity": 0.7 }, g);
        TX(g, cx + 45, 170, words[i], { "font-size": 11, fill: C.ink, "text-anchor": "middle" });
        TX(g, cx + 100, 170, "true word", { "font-size": 10, fill: C.sub });
        S("line", { x1: cx + 45, y1: 182, x2: cx + 45, y2: 208, stroke: C.orange, "stroke-width": 1.6 }, g);
        arrowHead(cx + 45, 208, "d", C.orange, g);
        S("rect", { x: cx, y: 212, width: 90, height: 44, rx: 7, fill: "#171d26", stroke: C.purple, "stroke-width": 1.6 }, g);
        TX(g, cx + 45, 239, "LSTM", { "font-size": 13, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
        S("line", { x1: cx + 90, y1: 234, x2: cx + 130, y2: 234, stroke: C.sub, "stroke-width": 1.6 }, g);
        if (i < 2) arrowHead(cx + 245, 234, "r", C.sub, g);
        S("line", { x1: cx + 45, y1: 256, x2: cx + 45, y2: 286, stroke: C.teal, "stroke-width": 1.6 }, g);
        arrowHead(cx + 45, 286, "d", C.teal, g);
        S("rect", { x: cx - 12, y: 290, width: 114, height: 32, rx: 6, fill: "#12241f", stroke: C.teal, "stroke-opacity": 0.7 }, g);
        TX(g, cx + 45, 311, "p: " + probs[i], { "font-size": 11, fill: C.teal, "text-anchor": "middle" });
        TX(g, cx + 118, 311, "vs true", { "font-size": 10, fill: C.sub });
      }
      /* loss card */
      S("rect", { x: 40, y: 344, width: 560, height: 60, rx: 8, fill: "#1a1418", stroke: C.red, "stroke-opacity": 0.8 }, g);
      TX(g, 60, 368, "Loss (Eq. 13):  L(I,S) = - sum_t  log p_t(S_t)", { "font-size": 13.5, "font-weight": 700, fill: C.red });
      TX(g, 60, 392, "negative log-likelihood of the true next word, every step", { "font-size": 11.5, fill: C.ink });
      /* facts card */
      S("rect", { x: 620, y: 344, width: 300, height: 60, rx: 8, fill: "#171d26", stroke: C.blue, "stroke-opacity": 0.8 }, g);
      TX(g, 636, 366, "SGD, fixed lr, no momentum", { "font-size": 11.5, fill: C.ink });
      TX(g, 636, 384, "CNN weights: unchanged (changing hurt)", { "font-size": 11, fill: C.sub });
      TX(g, 636, 400, "embeddings random init; vocab >= 5 occurrences", { "font-size": 10, fill: C.sub });
      strip(g, 424, "backprop through time updates LSTM + embeddings; dropout and ensembling add a few BLEU points", C.orange);
    });

  /* ================= Scene 5 — Table 1: COCO dev ================= */
  step("Step 5: Main generation results on the MSCOCO 4k dev split (Table 1), scored with BLEU-4, METEOR and CIDEr. NIC reaches CIDEr 85.5 against 85.4 for human captions, and BLEU-4 27.7 against 21.7 for humans - the engineered Nearest Neighbor baseline scores 36.5 CIDEr and random 5.1. On this metric NIC is at human level. The caveat comes later: human raters still prefer ground truth, so n-gram overlap is not the whole story.",
    "Table 1: NIC CIDEr 85.5 vs human 85.4 - human level on COCO",
    function (g) {
      TX(g, 60, 112, "MSCOCO dev (Table 1): higher is better for all three", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var systems = ["Random", "NearestNb", "NIC", "Human"];
      var vals = [[4.6, 9.0, 5.1], [9.9, 15.7, 36.5], [27.7, 23.7, 85.5], [21.7, 25.2, 85.4]];
      var cols = [C.blue, C.orange, C.teal];
      var mnames = ["BLEU-4", "METEOR", "CIDEr"];
      var base = 400, scale = 240 / 90, bw = 34;
      for (var s = 0; s < 4; s++) {
        var gx = 150 + s * 190;
        if (s === 2) S("rect", { x: gx - 14, y: 130, width: 128, height: 300, rx: 8, fill: "#12241f", "fill-opacity": 0.5, stroke: C.teal, "stroke-opacity": 0.5 }, g);
        for (var m = 0; m < 3; m++) {
          var v = vals[s][m], h = v * scale;
          var bx = gx + m * (bw + 6);
          S("rect", { x: bx, y: base - h, width: bw, height: h, rx: 3, fill: cols[m], "fill-opacity": s === 2 ? 1 : 0.75 }, g);
          TX(g, bx + bw / 2, base - h - 6, String(v), { "font-size": 10, fill: C.ink, "text-anchor": "middle" });
        }
        TX(g, gx + 51, base + 20, systems[s], { "font-size": 12, "font-weight": s === 2 ? 700 : 400, fill: s === 2 ? C.teal : C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 100, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      for (var l = 0; l < 3; l++) {
        S("rect", { x: 620 + l * 100, y: 128, width: 12, height: 12, rx: 2, fill: cols[l] }, g);
        TX(g, 638 + l * 100, 138, mnames[l], { "font-size": 11, fill: C.sub });
      }
      strip(g, 440, "NIC beats every baseline; on CIDEr it matches human captions (85.5 vs 85.4)", C.teal);
    });

  /* ================= Scene 6 — Table 2: transfer (headline) ================= */
  step("Step 6: The headline result (Table 2, BLEU-1). NIC is trained on MSCOCO only, then evaluated unchanged on three other datasets plus PASCAL, which has no training set at all. It beats the per-dataset state of the art everywhere: PASCAL 59 vs 25, Flickr30k 66 vs 56, Flickr8k 63 vs 58, SBU 28 vs 19 - and approaches human scores (69 / 68 / 70) computed by comparing one human caption against the others. One captioner, zero retraining: deep features alone explain most of the gain.",
    "Headline: train on COCO once, beat SOTA on every other dataset",
    function (g) {
      TX(g, 60, 112, "BLEU-1 transfer from MSCOCO (Table 2): no retraining", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var sets = ["PASCAL (xfer)", "Flickr30k", "Flickr8k", "SBU"];
      var sota = [25, 56, 58, 19], nic = [59, 66, 63, 28], hum = [69, 68, 70, null];
      var base = 400, scale = 240 / 75, bw = 34;
      for (var s = 0; s < 4; s++) {
        var gx = 140 + s * 195;
        var trio = [[sota[s], C.grey, "SOTA"], [nic[s], C.teal, "NIC"], [hum[s], C.purple, "Human"]];
        for (var m = 0; m < 3; m++) {
          var v = trio[m][0];
          if (v === null) { TX(g, gx + m * (bw + 6) + bw / 2, base - 8, "-", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }); continue; }
          var h = v * scale;
          var bx = gx + m * (bw + 6);
          S("rect", { x: bx, y: base - h, width: bw, height: h, rx: 3, fill: trio[m][1], "fill-opacity": m === 1 ? 1 : 0.8 }, g);
          TX(g, bx + bw / 2, base - h - 6, String(v), { "font-size": 10.5, "font-weight": m === 1 ? 700 : 400, fill: m === 1 ? C.teal : C.ink, "text-anchor": "middle" });
        }
        TX(g, gx + 51, base + 20, sets[s], { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 100, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var names = [["SOTA", C.grey], ["NIC", C.teal], ["Human", C.purple]];
      for (var l = 0; l < 3; l++) {
        S("rect", { x: 640 + l * 92, y: 128, width: 12, height: 12, rx: 2, fill: names[l][1] }, g);
        TX(g, 658 + l * 92, 138, names[l][0], { "font-size": 11, fill: C.sub });
      }
      strip(g, 440, "PASCAL: 25 -> 59 BLEU-1 with the same model - deep image features were the missing piece", C.teal);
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
    TX(svg, 40, 54, "Show and Tell: A Neural Image Caption Generator", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Vinyals, Toshev, Bengio, Erhan — CVPR 2014 — CNN encoder plus LSTM decoder", { "font-size": 17, fill: C.sub });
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