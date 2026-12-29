(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(x, y, txt, attrs, parent) {
    const n = el("text", Object.assign({ x: x, y: y }, attrs), parent);
    n.textContent = txt;
    return n;
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return ease(clamp01((t - a) / (b - a))); }
  const C = {
    bg: "#0e1420", panel: "#182234", panel2: "#1f2c44", ink: "#e8eefc", dim: "#93a3c0",
    line: "#33415e", blue: "#5aa2ff", green: "#4ade80", amber: "#fbbf24",
    red: "#f87171", violet: "#c084fc", teal: "#2dd4bf"
  };
  function fade(g, t, a, b) {
    const o = seg(t, a, b);
    g.setAttribute("opacity", o);
    return o;
  }
  function arrow(x1, y1, x2, y2, col, parent) {
    el("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, parent);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang - 0.45), y2: y2 - 8 * Math.sin(ang - 0.45), stroke: col, "stroke-width": 2 }, parent);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang + 0.45), y2: y2 - 8 * Math.sin(ang + 0.45), stroke: col, "stroke-width": 2 }, parent);
  }
  function banner(root, txt1, txt2, col, y) {
    const yy = y === undefined ? 400 : y;
    const g = el("g", { opacity: 0 }, root);
    el("rect", { x: 60, y: yy, width: 840, height: 56, rx: 8, fill: C.panel, stroke: col, "stroke-width": 1.5 }, g);
    TX(480, yy + 24, txt1, { fill: col, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, g);
    TX(480, yy + 44, txt2, { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    return g;
  }

  // scene 1: the problem - hand-crafted era vs learned features
  function scene1(root) {
    const g = el("g", {}, root);
    const gL = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 110, width: 400, height: 250, rx: 10, fill: C.panel, stroke: C.line }, gL);
    TX(260, 140, "CRF era (2009-2015)", { fill: C.red, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, gL);
    const left = ["Hand-built word features per dataset", "Gazetteers + suffix/case rules", "CRF scores tag sequences", "New domain = new feature list"];
    left.forEach(function (s, i) { TX(85, 178 + i * 42, s, { fill: C.ink, "font-size": 13.5 }, gL); });
    const gR = el("g", { opacity: 0 }, g);
    el("rect", { x: 500, y: 110, width: 400, height: 250, rx: 10, fill: C.panel, stroke: C.green, "stroke-width": 1.5 }, gR);
    TX(700, 140, "This paper: one neural recipe", { fill: C.green, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, gR);
    const right = ["Char CNN learns shape features", "Word embeddings carry meaning", "BLSTM reads context both ways", "Lexicons plug in as learned flags"];
    right.forEach(function (s, i) { TX(525, 178 + i * 42, s, { fill: C.ink, "font-size": 13.5 }, gR); });
    const ban = banner(g, "NER = tag every token with BIOES labels", "\"United Nations\" becomes B-ORG, I-ORG, then O for every other word", C.amber, 384);
    return {
      update: function (t) {
        fade(gL, t, 0.0, 0.2);
        fade(gR, t, 0.3, 0.5);
        fade(ban, t, 0.62, 0.78);
      }
    };
  }

  // scene 2: character CNN
  function scene2(root) {
    const g = el("g", {}, root);
    const gTop = el("g", { opacity: 0 }, g);
    TX(165, 122, "token:  University", { fill: C.dim, "font-size": 13 }, gTop);
    const chars = "University".split("");
    const boxes = [];
    chars.forEach(function (ch, i) {
      const bx = 165 + i * 63;
      el("rect", { x: bx, y: 132, width: 54, height: 44, rx: 6, fill: C.panel2, stroke: C.line }, gTop);
      TX(bx + 27, 160, ch, { fill: C.ink, "font-size": 17, "font-weight": 700, "text-anchor": "middle" }, gTop);
      boxes.push(bx);
    });
    const gWin = el("g", { opacity: 0 }, g);
    el("rect", { x: boxes[0] - 3, y: 129, width: 63 * 3 - 2, height: 50, rx: 6, fill: "none", stroke: C.blue, "stroke-width": 2.5 }, gWin);
    arrow(480, 184, 480, 206, C.dim, g);
    const gEmb = el("g", { opacity: 0 }, g);
    el("rect", { x: 230, y: 210, width: 500, height: 40, rx: 8, fill: C.panel, stroke: C.line }, gEmb);
    TX(480, 235, "char embedding 25-d  +  char-type 4-d (upper/lower/punct)", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, gEmb);
    arrow(480, 252, 480, 272, C.dim, g);
    const gConv = el("g", { opacity: 0 }, g);
    el("rect", { x: 230, y: 276, width: 500, height: 40, rx: 8, fill: C.panel, stroke: C.blue }, gConv);
    TX(480, 301, "convolution, window 3, slides over the character vector", { fill: C.blue, "font-size": 14, "text-anchor": "middle" }, gConv);
    arrow(480, 318, 480, 338, C.dim, g);
    const gPool = el("g", { opacity: 0 }, g);
    el("rect", { x: 230, y: 342, width: 500, height: 40, rx: 8, fill: C.panel, stroke: C.green }, gPool);
    TX(480, 367, "max-pool  ->  one fixed-size vector (53-d on CoNLL)", { fill: C.green, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, gPool);
    const ban = banner(g, "Shape signals are learned, not engineered", "No hand-coded \"starts with a capital\" rule - the CNN finds it in the characters", C.amber, 410);
    return {
      update: function (t) {
        fade(gTop, t, 0.0, 0.14);
        fade(gWin, t, 0.16, 0.3);
        fade(gEmb, t, 0.3, 0.44);
        fade(gConv, t, 0.46, 0.6);
        fade(gPool, t, 0.62, 0.76);
        fade(ban, t, 0.78, 0.92);
      }
    };
  }

  // scene 3: four feature vectors per word
  function scene3(root) {
    const g = el("g", {}, root);
    const feats = [
      ["word embedding, 50-d (SENNA)", C.blue],
      ["capitalization pattern (5 types)", C.amber],
      ["char-CNN output, 53-d", C.teal],
      ["lexicon BIOES flags", C.violet]
    ];
    const fgs = feats.map(function (f, i) {
      const gg = el("g", { opacity: 0 }, g);
      const yy = 116 + i * 56;
      el("rect", { x: 90, y: yy, width: 320, height: 44, rx: 8, fill: C.panel, stroke: f[1], "stroke-width": 1.5 }, gg);
      TX(250, yy + 27, f[0], { fill: C.ink, "font-size": 13.5, "text-anchor": "middle" }, gg);
      arrow(412, yy + 22, 540, 210, C.dim, gg);
      return gg;
    });
    const gCat = el("g", { opacity: 0 }, g);
    el("rect", { x: 545, y: 160, width: 260, height: 100, rx: 10, fill: C.panel2, stroke: C.ink }, gCat);
    TX(675, 200, "concatenate", { fill: C.ink, "font-size": 17, "font-weight": 800, "text-anchor": "middle" }, gCat);
    TX(675, 224, "all four vectors", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, gCat);
    TX(675, 244, "per word", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, gCat);
    arrow(807, 210, 880, 210, C.green, gCat);
    TX(884, 205, "to", { fill: C.dim, "font-size": 12 }, gCat);
    TX(884, 222, "BLSTM", { fill: C.green, "font-size": 13, "font-weight": 700 }, gCat);
    const gLex = el("g", { opacity: 0 }, g);
    el("rect", { x: 90, y: 340, width: 780, height: 58, rx: 8, fill: C.panel, stroke: C.violet }, gLex);
    TX(480, 363, "Lexicons: SENNA 171,142 entries + DBpedia 2,344,578", { fill: C.violet, "font-size": 13.5, "font-weight": 700, "text-anchor": "middle" }, gLex);
    TX(480, 384, "an n-gram matching a prefix or suffix (>= half the entry) gets B/I/O/E/S position flags", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, gLex);
    return {
      update: function (t) {
        fgs.forEach(function (gg, i) { fade(gg, t, 0.02 + i * 0.1, 0.14 + i * 0.1); });
        fade(gCat, t, 0.46, 0.6);
        fade(gLex, t, 0.66, 0.82);
      }
    };
  }

  // scene 4: bidirectional LSTM + added output layers
  function scene4(root) {
    const g = el("g", {}, root);
    const tokens = ["The", "UN", "vetoed", "the", "resolution"];
    const tags = ["O", "B-ORG", "O", "O", "O"];
    const gTok = el("g", { opacity: 0 }, g);
    const tboxes = [];
    tokens.forEach(function (w, i) {
      const bx = 78 + i * 164;
      el("rect", { x: bx, y: 350, width: 150, height: 40, rx: 7, fill: C.panel2, stroke: C.line }, gTok);
      TX(bx + 75, 375, w, { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, gTok);
      tboxes.push(bx);
    });
    const gFwd = el("g", { opacity: 0 }, g);
    el("rect", { x: 120, y: 270, width: 720, height: 36, rx: 8, fill: C.panel, stroke: C.blue }, gFwd);
    TX(480, 293, "forward LSTM (reads left to right)", { fill: C.blue, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, gFwd);
    tokens.forEach(function (w, i) { arrow(tboxes[i] + 75, 348, tboxes[i] + 75, 308, C.blue, gFwd); });
    const gBwd = el("g", { opacity: 0 }, g);
    el("rect", { x: 120, y: 214, width: 720, height: 36, rx: 8, fill: C.panel, stroke: C.violet }, gBwd);
    TX(480, 237, "backward LSTM (reads right to left)", { fill: C.violet, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, gBwd);
    tokens.forEach(function (w, i) { arrow(tboxes[i] + 75, 252, tboxes[i] + 75, 272, C.violet, gBwd); });
    const gOut = el("g", { opacity: 0 }, g);
    el("rect", { x: 170, y: 130, width: 280, height: 44, rx: 8, fill: C.panel, stroke: C.blue }, gOut);
    TX(310, 157, "linear + log-softmax (forward)", { fill: C.blue, "font-size": 13, "text-anchor": "middle" }, gOut);
    el("rect", { x: 510, y: 130, width: 280, height: 44, rx: 8, fill: C.panel, stroke: C.violet }, gOut);
    TX(650, 157, "linear + log-softmax (backward)", { fill: C.violet, "font-size": 13, "text-anchor": "middle" }, gOut);
    TX(472, 158, "+", { fill: C.ink, "font-size": 22, "font-weight": 800, "text-anchor": "middle" }, gOut);
    arrow(480, 178, 480, 210, C.dim, gOut);
    const gTags = el("g", { opacity: 0 }, g);
    tags.forEach(function (tg, i) {
      const bx = tboxes[i];
      const col = tg === "B-ORG" ? C.green : C.dim;
      TX(bx + 75, 424, tg, { fill: col, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, gTags);
    });
    TX(480, 458, "added per token  ->  decoded tag sequence", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, gTags);
    return {
      update: function (t) {
        fade(gTok, t, 0.0, 0.14);
        fade(gFwd, t, 0.16, 0.3);
        fade(gBwd, t, 0.32, 0.46);
        fade(gOut, t, 0.5, 0.64);
        fade(gTags, t, 0.68, 0.82);
      }
    };
  }

  // scene 5: semi-Markov training + Viterbi
  function scene5(root) {
    const g = el("g", {}, root);
    const gA = el("g", { opacity: 0 }, g);
    el("rect", { x: 70, y: 116, width: 390, height: 240, rx: 10, fill: C.panel, stroke: C.line }, gA);
    TX(265, 146, "learned transition matrix A", { fill: C.amber, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, gA);
    const labels = ["S", "B", "I", "O"];
    for (let r = 0; r < 4; r++) {
      TX(108, 200 + r * 40, labels[r], { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, gA);
      for (let c2 = 0; c2 < 4; c2++) {
        const hot = (r === c2) || (r === 1 && c2 === 2) || (r === 2 && c2 === 3);
        el("rect", { x: 130 + c2 * 62, y: 172 + r * 40, width: 56, height: 32, rx: 4, fill: hot ? C.panel2 : C.bg, stroke: hot ? C.amber : C.line }, gA);
      }
    }
    TX(410, 200, "from", { fill: C.dim, "font-size": 12 }, gA);
    TX(410, 300, "to", { fill: C.dim, "font-size": 12 }, gA);
    TX(265, 344, "A[i][j] = score of jumping tag i -> j", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, gA);
    const gV = el("g", { opacity: 0 }, g);
    el("rect", { x: 500, y: 116, width: 390, height: 240, rx: 10, fill: C.panel, stroke: C.line }, gV);
    TX(695, 146, "Viterbi: best full tag path", { fill: C.teal, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, gV);
    const paths = [
      ["O", "I-ORG", "O", "O", "O"],
      ["O", "B-ORG", "O", "O", "O"],
      ["B-ORG", "O", "O", "O", "O"]
    ];
    paths.forEach(function (p, ri) {
      const best = ri === 1;
      const col = best ? C.green : C.dim;
      TX(520, 186 + ri * 52, best ? "best" : "rival", { fill: col, "font-size": 12, "font-weight": best ? 800 : 400 }, gV);
      p.forEach(function (tg, ci) {
        el("rect", { x: 580 + ci * 58, y: 168 + ri * 52, width: 52, height: 30, rx: 4, fill: best ? C.panel2 : C.bg, stroke: best ? C.green : C.line }, gV);
        TX(606 + ci * 58, 188 + ri * 52, tg, { fill: col, "font-size": 11, "text-anchor": "middle" }, gV);
      });
    });
    TX(695, 344, "gold path scored against every rival sequence", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, gV);
    const ban = banner(g, "Training maximizes the sentence-level log-likelihood", "score(whole sentence) = sum of transition scores A + per-token emission scores f", C.amber, 380);
    return {
      update: function (t) {
        fade(gA, t, 0.0, 0.22);
        fade(gV, t, 0.3, 0.52);
        fade(ban, t, 0.62, 0.8);
      }
    };
  }

  // scene 6: ablation bar chart (Table 5)
  function scene6(root) {
    const g = el("g", {}, root);
    const bars = [
      ["BLSTM only", 76.29, C.dim],
      ["+ char CNN", 83.38, C.teal],
      ["+ word emb", 90.91, C.blue],
      ["+ emb + lexicon", 91.62, C.green]
    ];
    const gAx = el("g", { opacity: 0 }, g);
    el("line", { x1: 130, y1: 430, x2: 910, y2: 430, stroke: C.line, "stroke-width": 1.5 }, gAx);
    TX(100, 130, "F1", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, gAx);
    TX(100, 430, "70", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, gAx);
    TX(100, 285, "90", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, gAx);
    el("line", { x1: 130, y1: 280, x2: 910, y2: 280, stroke: C.line, "stroke-width": 0.5, "stroke-dasharray": "4 6" }, gAx);
    const bg2 = bars.map(function (b, i) {
      const gg = el("g", { opacity: 0 }, g);
      const bx = 190 + i * 185;
      const h = (b[1] - 70) * 7.25;
      el("rect", { x: bx, y: 430 - h, width: 110, height: h, rx: 4, fill: b[2] }, gg);
      TX(bx + 55, 424 - h, b[1].toFixed(2), { fill: b[2], "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, gg);
      TX(bx + 55, 452, b[0], { fill: C.ink, "font-size": 12.5, "text-anchor": "middle" }, gg);
      return gg;
    });
    const gD = el("g", { opacity: 0 }, g);
    const deltas = [["+7.1 F1", 320], ["+7.5 F1", 505], ["+0.7 F1", 690]];
    deltas.forEach(function (d) {
      TX(d[1], 260, d[0], { fill: C.amber, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, gD);
    });
    TX(480, 480, "CoNLL-2003 test F1, average of 10 runs (Table 5)", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, gD);
    return {
      update: function (t) {
        fade(gAx, t, 0.0, 0.12);
        bg2.forEach(function (gg, i) { fade(gg, t, 0.14 + i * 0.12, 0.28 + i * 0.12); });
        fade(gD, t, 0.7, 0.85);
      }
    };
  }

  // scene 7: headline tiles
  function scene7(root) {
    const g = el("g", {}, root);
    const tiles = [
      ["91.62", "CoNLL-2003 F1 - new record", C.green],
      ["86.28", "OntoNotes 5.0 F1 - new record", C.blue],
      ["+2.13", "F1 over the best published system", C.amber],
      ["12 s", "to tag the whole CoNLL test set", C.teal]
    ];
    const tgs = tiles.map(function (tl, i) {
      const gg = el("g", { opacity: 0 }, g);
      const tx = 80 + (i % 2) * 420;
      const ty = 116 + Math.floor(i / 2) * 126;
      el("rect", { x: tx, y: ty, width: 380, height: 106, rx: 10, fill: C.panel, stroke: tl[2], "stroke-width": 1.5 }, gg);
      TX(tx + 30, ty + 52, tl[0], { fill: tl[2], "font-size": 34, "font-weight": 800 }, gg);
      TX(tx + 30, ty + 82, tl[1], { fill: C.ink, "font-size": 14 }, gg);
      return gg;
    });
    const ban = banner(g, "The NER recipe copied for the next five years", "BLSTM + char-CNN + embeddings + lexicons became the default architecture", C.green, 386);
    return {
      update: function (t) {
        tgs.forEach(function (gg, i) { fade(gg, t, 0.04 + i * 0.12, 0.18 + i * 0.12); });
        fade(ban, t, 0.66, 0.84);
      }
    };
  }

  const STEPS = [
    {
      build: scene1,
      title: "NER before deep learning: hand-craft everything",
      subtitle: "CRF taggers only won on datasets loaded with manual features - brittle, domain by domain",
      footer: "Goal: one architecture that learns its own features and beats the hand-built systems",
      caption: "Before 2016, state-of-the-art NER meant CRFs fed dozens of hand-engineered features. This paper asks: can one neural architecture learn all of it from raw text plus embeddings?"
    },
    {
      build: scene2,
      title: "Piece 1: a CNN reads the characters",
      subtitle: "Characters are embedded, convolved in width-3 windows, then max-pooled into one fixed vector",
      footer: "Shape signals - like a leading capital - are learned from raw characters, not coded by hand",
      caption: "Each word is split into characters drawn from a learned embedding plus a 4-d type vector. A width-3 convolution slides over the sequence and max-pooling compresses it, so morphology is discovered rather than engineered."
    },
    {
      build: scene3,
      title: "Piece 2: four feature vectors per word",
      subtitle: "Word embedding, capitalization, char-CNN, and a 2.5-million-entry gazetteer with BIOES flags",
      footer: "The DBpedia lexicon uses partial prefix/suffix matching - a paper-original trick worth 2+ F1",
      caption: "All four representations are concatenated per word. The new DBpedia lexicon (2,344,578 entries) matches n-grams against entry prefixes and suffixes covering at least half the entry, tagging each token B/I/O/E/S."
    },
    {
      build: scene4,
      title: "The BLSTM reads the sentence both ways",
      subtitle: "Forward and backward LSTMs each emit per-tag log-probabilities; the two vectors are added",
      footer: "Context from both directions decides each token's tag - simplest fusion that worked",
      caption: "The concatenated word vectors feed a stacked BLSTM. Each direction passes through a linear layer and log-softmax, and the two are added - the simplest fusion that worked in the paper's preliminary tests."
    },
    {
      build: scene5,
      title: "Train on whole sentences, decode with Viterbi",
      subtitle: "A learned transition matrix adds jump penalties; training maximizes the gold sentence's likelihood",
      footer: "Semi-Markov score: per-token emission scores f plus tag-transition scores A",
      caption: "Scoring is semi-Markov: transitions between tags add to per-token emissions. Training normalizes the gold path against all rival paths via dynamic programming; inference runs Viterbi."
    },
    {
      build: scene6,
      title: "Ablation: every piece earns its place",
      subtitle: "CoNLL-2003 F1 climbs 76.29 -> 83.38 -> 90.91 -> 91.62 as the pieces stack up",
      footer: "Char CNN adds +7.1 F1; pretrained word embeddings add +7.5 more (Table 5)",
      caption: "Without embeddings the BLSTM-CNN scores 83.38. Adding SENNA word embeddings jumps to 90.91; the lexicon adds a final 0.7 to reach 91.62 - averaging ten successful runs with failed runs excluded."
    },
    {
      build: scene7,
      title: "State of the art on both benchmarks",
      subtitle: "New records on CoNLL-2003 and OntoNotes 5.0, and a recipe copied across NLP for five years",
      footer: "BLSTM-CNN-lexicon became the default NER architecture until Transformers arrived",
      caption: "Final numbers: 91.62 F1 on CoNLL-2003 and 86.28 on OntoNotes, beating the best published systems by 2.13 F1 - while tagging a full test set in 12 seconds on one CPU."
    }
  ];

  function mount(host) {
    if (host._pwaDestroy) host._pwaDestroy();
    const W = 960, H = 540;
    const svg = el("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", preserveAspectRatio: "xMidYMid meet" });
    svg.style.display = "block";
    svg.style.background = C.bg;
    svg.style.borderRadius = "12px";
    host.appendChild(svg);
    el("rect", { x: 0, y: 0, width: W, height: H, fill: C.bg }, svg);
    const titleTx = TX(40, 54, "", { fill: C.ink, "font-size": 24, "font-weight": 800 }, svg);
    const subTx = TX(40, 84, "", { fill: C.dim, "font-size": 15 }, svg);
    const sceneRoot = el("g", {}, svg);
    el("line", { x1: 40, y1: 496, x2: W - 40, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    const footTx = TX(40, 522, "", { fill: C.dim, "font-size": 15 }, svg);
    const scenes = STEPS.map(function (s) {
      const g = el("g", { display: "none" }, sceneRoot);
      const api = s.build(g);
      return { g: g, api: api, step: s };
    });
    let cur = -1, playing = true, t0 = null, raf = null;
    const DUR = 2600, HOLD = 500;
    function show(i) {
      if (i === cur) return;
      if (cur >= 0) scenes[cur].g.setAttribute("display", "none");
      cur = i;
      scenes[cur].g.setAttribute("display", null);
      scenes[cur].api.update(0);
      titleTx.textContent = scenes[cur].step.title;
      subTx.textContent = scenes[cur].step.subtitle;
      footTx.textContent = scenes[cur].step.footer;
      t0 = null;
    }
    function frame(ts) {
      if (t0 === null) t0 = ts;
      const el0 = ts - t0;
      const total = DUR + HOLD;
      const t = playing ? Math.min(el0 / DUR, 1) : 1;
      scenes[cur].api.update(t);
      if (el0 >= total && playing) { show((cur + 1) % STEPS.length); }
      raf = requestAnimationFrame(frame);
    }
    function startLoop() { if (raf === null) raf = requestAnimationFrame(frame); }
    function stopLoop() { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } }
    const ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;";
    const prevB = document.createElement("button");
    prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    const playB = document.createElement("button");
    playB.className = "pwa-play"; playB.textContent = "Pause";
    const nextB = document.createElement("button");
    nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
    const ind = document.createElement("span");
    ind.className = "pwa-ind";
    ind.style.cssText = "color:#93a3c0;font-size:13px;margin-left:4px;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(ind);
    host.appendChild(ctl);
    const cap = document.createElement("div");
    cap.className = "pwa-cap";
    cap.style.cssText = "color:#93a3c0;font-size:14px;margin-top:8px;line-height:1.5;";
    host.appendChild(cap);
    function setCaption() {
      cap.textContent = scenes[cur].step.caption;
      ind.textContent = "step " + (cur + 1) + " / " + STEPS.length;
    }
    prevB.addEventListener("click", function () { show((cur - 1 + STEPS.length) % STEPS.length); setCaption(); });
    nextB.addEventListener("click", function () { show((cur + 1) % STEPS.length); setCaption(); });
    playB.addEventListener("click", function () {
      playing = !playing;
      playB.textContent = playing ? "Pause" : "Play";
      t0 = null;
    });
    show(0);
    setCaption();
    const q = new URLSearchParams(location.search);
    const stepParam = parseInt(q.get("step"), 10);
    if (!isNaN(stepParam) && stepParam >= 1 && stepParam <= STEPS.length) {
      playing = false;
      playB.textContent = "Play";
      show(stepParam - 1);
      scenes[cur].api.update(1);
      setCaption();
    } else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      playing = false;
      playB.textContent = "Play";
      scenes[cur].api.update(1);
    }
    startLoop();
    host._pwaDestroy = function () {
      stopLoop();
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (cap.parentNode) cap.parentNode.removeChild(cap);
      host._pwaDestroy = null;
    };
  }
  window.PaperAnim = { mount: mount };
})();
