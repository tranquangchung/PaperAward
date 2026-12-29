/* OpenResearcher: A Fully Open Pipeline for Long-Horizon Deep Research Trajectory Synthesis (Li et al., EMNLP 2026) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/openresearcher-emnlp2026.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function bullets(g, x, y, lines, color, fs, dy) {
    for (var i = 0; i < lines.length; i++) {
      TX(g, x, y + i * (dy || 30), lines[i], { "font-size": fs || 15, fill: color || C.sub });
    }
  }
  function xmark(g, x, y, r) {
    S("line", { x1: x - r, y1: y - r, x2: x + r, y2: y + r, stroke: C.red, "stroke-width": 3 }, g);
    S("line", { x1: x - r, y1: y + r, x2: x + r, y2: y - r, stroke: C.red, "stroke-width": 3 }, g);
  }
  function hbar(g, x, y, wMax, val, vmax, color, label) {
    var w = Math.max(4, wMax * val / vmax);
    S("rect", { x: x, y: y, width: w, height: 24, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 10, y + 17, val.toFixed(1), { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 17, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }

  /* ---------- Scene 1: the problem ---------- */
  step("Probes usually train a flexible classifier - success proves info is available, not how it is stored.", "The fix: one structural hypothesis, tested by the simplest model possible.", function (g) {
    panel(g, 40, 110, 880, 74, "q: Do ELMo and BERT store entire parse trees in their word-vector geometry?", C.orange);
    panel(g, 40, 205, 420, 175, "Flexible probes (parser-style)");
    TX(g, 60, 275, "A powerful classifier on frozen vectors can", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 297, "'learn to parse' almost anything informative.", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 329, "High accuracy says nothing about", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 351, "how the model stores the structure.", { fill: C.sub, "font-size": 14 });
    xmark(g, 430, 235, 10);
    panel(g, 500, 205, 420, 175, "Structural hypothesis");
    TX(g, 520, 275, "Syntax is embedded iff ONE linear map B makes", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 297, "squared vector distances equal tree distances", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 329, "for every word pair - a global, falsifiable", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 351, "property of the space, like analogy offsets.", { fill: C.sub, "font-size": 14 });
    TX(g, 40, 428, "Probe = the matrix B itself. No parser, no hidden capacity:", { fill: C.ink, "font-size": 16 });
    TX(g, 40, 456, "if a single shared ruler fits every sentence's tree, the tree is in the geometry.", { fill: C.teal, "font-size": 16, "font-weight": 700 });
  });

  /* ---------- Scene 2: syntax as a ruler ---------- */
  step("Two numbers per word fix the whole tree: distance = edges between words, depth = edges to the root.", "Distance recovers the tree (MST); the deeper endpoint of each edge is the child.", function (g) {
    panel(g, 40, 110, 400, 330, "Gold dependency tree");
    function node(x, y, str, color) {
      TX(g, x, y, str, { fill: color, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
    }
    S("line", { x1: 240, y1: 190, x2: 130, y2: 250, stroke: C.dim, "stroke-width": 2 }, g);
    S("line", { x1: 240, y1: 190, x2: 350, y2: 250, stroke: C.dim, "stroke-width": 2 }, g);
    S("line", { x1: 130, y1: 250, x2: 105, y2: 320, stroke: C.dim, "stroke-width": 2 }, g);
    S("line", { x1: 350, y1: 250, x2: 300, y2: 320, stroke: C.dim, "stroke-width": 2 }, g);
    S("line", { x1: 350, y1: 250, x2: 378, y2: 320, stroke: C.dim, "stroke-width": 2 }, g);
    node(240, 185, "includes  (d=1)", C.teal);
    node(130, 250, "plan  (d=2)", C.blue);
    node(350, 250, "raising  (d=2)", C.blue);
    node(105, 320, "financing (d=3)", C.purple);
    node(280, 320, "$  (d=3)", C.purple);
    node(378, 320, "billion (d=3)", C.purple);
    TX(g, 60, 375, "d(includes, financing) = 3 edges", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 397, "d(includes, plan) = 2,  depth(plan) = 2", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 425, "All pairs' distances + all depths = the tree.", { fill: C.ink, "font-size": 14, "font-weight": 700 });
    panel(g, 480, 110, 440, 330, "Vector-space geometry");
    S("circle", { cx: 580, cy: 220, r: 6, fill: C.blue }, g);
    S("circle", { cx: 800, cy: 300, r: 6, fill: C.blue }, g);
    S("line", { x1: 580, y1: 220, x2: 800, y2: 300, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 4" }, g);
    TX(g, 690, 245, "d_B^2 = 3", { fill: C.teal, "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 560, 205, "financing", { fill: C.sub, "font-size": 13 });
    TX(g, 815, 315, "includes", { fill: C.sub, "font-size": 13 });
    TX(g, 500, 360, "Squared norms must order words by depth:", { fill: C.sub, "font-size": 14 });
    TX(g, 500, 382, "smallest norm = root, largest = deepest child.", { fill: C.sub, "font-size": 14 });
    TX(g, 500, 414, "Why trees matter: the verb sits closer to its", { fill: C.sub, "font-size": 14 });
    TX(g, 500, 432, "subject than to attractors - agreement explained.", { fill: C.sub, "font-size": 14 });
  });

  /* ---------- Scene 3: the probe ---------- */
  step("Train B by gradient descent so squared distances (or norms) match the tree. Nothing else is trainable.", "Adam, lr 0.001, batch 20 sentences, up to 40 epochs; dev stall resets momentum, lr x 0.1.", function (g) {
    panel(g, 40, 110, 880, 88, "Distance probe", C.teal);
    TX(g, 60, 190, "d_B(h_i, h_j)^2 = (B(h_i - h_j))^T (B(h_i - h_j))        min over B:  mean_pairs | d_T(u,v) - d_B^2 |", { fill: C.ink, "font-size": 15, "font-weight": 600 });
    panel(g, 40, 218, 420, 130, "Depth probe");
    TX(g, 60, 288, "||B h_i||^2  ~=  depth of word i", { fill: C.ink, "font-size": 15, "font-weight": 600 });
    TX(g, 60, 316, "Depth is a total order, so the root", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 336, "is automatically the shortest norm.", { fill: C.sub, "font-size": 14 });
    panel(g, 500, 218, 420, 130, "Frozen representations");
    TX(g, 520, 288, "ELMo (1024-d), BERT-base (768-d),", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 310, "BERT-large (1024-d); every layer probed", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 332, "separately; BERT subwords averaged to tokens", { fill: C.sub, "font-size": 14 });
    TX(g, 40, 390, "Data: Penn Treebank WSJ splits, target = Stanford Dependencies. Baselines: LINEAR, ELMO0,", { fill: C.sub, "font-size": 15 });
    TX(g, 40, 414, "DECAY0 (weights 1/2^d), PROJ0 (random BiLSTM over ELMO0) - useful, but never parsers.", { fill: C.sub, "font-size": 15 });
    TX(g, 40, 452, "Squared distance fits trees better than raw distance; both encode the same trees.", { fill: C.teal, "font-size": 15, "font-weight": 700 });
  });

  /* ---------- Scene 4: distances become trees ---------- */
  step("Scoring: turn predicted distances back into a tree, then into numbers. Strict, but every pair is tested.", "UUAS on the minimum spanning tree; Spearman correlations averaged over sentence lengths 5-50.", function (g) {
    function box(x, str, sub) {
      S("rect", { x: x, y: 130, width: 175, height: 86, rx: 10, fill: C.panel, stroke: C.line }, g);
      TX(g, x + 87, 165, str, { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
      TX(g, x + 87, 192, sub, { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
    }
    box(40, "All pairs d^2", "one sentence");
    arrow(g, 220, 173, 260, 173, C.dim);
    box(265, "Complete graph", "words = nodes");
    arrow(g, 445, 173, 485, 173, C.dim);
    box(490, "Min. spanning tree", "cheapest edges");
    arrow(g, 670, 173, 710, 173, C.dim);
    box(715, "UUAS", "% edges correct");
    panel(g, 40, 250, 880, 110, "Four scores");
    TX(g, 60, 316, "UUAS: attachment accuracy of the recovered tree     DSpr: Spearman(true distance, predicted distance)", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 340, "Root%: is the root the smallest norm?     NSpr: Spearman over depth orderings      (punctuation ignored)", { fill: C.sub, "font-size": 14 });
    TX(g, 40, 400, "On the Figure-2 sentence, BERT-large and ELMo MSTs trace the gold parse; PROJ0 draws only", { fill: C.sub, "font-size": 15 });
    TX(g, 40, 424, "the linear chain with small deviations. BERT's predicted distances even reproduce the", { fill: C.sub, "font-size": 15 });
    TX(g, 40, 448, "block structure of the true distance matrix (darker = closer words).", { fill: C.sub, "font-size": 15 });
  });

  /* ---------- Scene 5: results ---------- */
  step("Table 1: contextual models embed the tree; every baseline fails. BERT-large > BERT-base > ELMo.", "UUAS on PTB WSJ test - the ELMO0-to-ELMO1 jump (26.8 -> 77.0) pins structure on contextualization.", function (g) {
    var rows = [
      ["ELMo0 (static)", 26.8, C.dim],
      ["LINEAR oracle", 48.9, C.dim],
      ["DECAY0", 51.7, C.dim],
      ["PROJ0 (random BiLSTM)", 59.8, C.orange],
      ["ELMo layer 1", 77.0, C.teal],
      ["BERT-base L7", 79.8, C.teal],
      ["BERT-large L15", 82.5, C.teal]
    ];
    var y = 150;
    for (var i = 0; i < rows.length; i++) {
      hbar(g, 280, y, 400, rows[i][1], 100, rows[i][2], rows[i][0]);
      y += 40;
    }
    TX(g, 40, 452, "Distance Spearman runs 0.83-0.87 for the top three vs 0.73 PROJ0; depth probes add Root% up to 90.1.", { fill: C.sub, "font-size": 15 });
    TX(g, 40, 478, "One matrix, one ruler: the tree was in the space all along - the models were never given trees.", { fill: C.teal, "font-size": 15, "font-weight": 700 });
  });

  /* ---------- Scene 6: low-rank, mid-layer ---------- */
  step("Where is the tree stored? In a small subspace, in the middle layers - not at the output.", "Rank sweep (Fig 5) and layer sweep (Fig 1) locate syntax precisely.", function (g) {
    panel(g, 40, 110, 420, 210, "Rank sweep (Figure 5)");
    TX(g, 60, 180, "UUAS rises steeply up to probe rank", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 202, "k = 32-64, then plateaus: extra dimensions", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 224, "buy nothing past k = 64-128 - in all", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 246, "three models alike.", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 286, "Syntax occupies a low-rank subspace:", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    TX(g, 60, 306, "the net needs its space for much more.", { fill: C.sub, "font-size": 14 });
    panel(g, 500, 110, 420, 210, "Layer sweep (Figure 1)");
    TX(g, 520, 180, "UUAS peaks mid-network - BERT-base", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 202, "around layers 7-9, BERT-large around", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 224, "15-18 - then declines toward the top,", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 246, "where representations chase prediction.", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 286, "ELMo's single spike: layer 1, 77.0 UUAS.", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    panel(g, 40, 350, 880, 110, "Headline", C.teal);
    TX(g, 60, 415, "Entire syntax trees are embedded in ELMo and BERT: squared distances = tree distances,", { fill: C.ink, "font-size": 15, "font-weight": 600 });
    TX(g, 60, 439, "squared norms = depth, in ~64-128 dimensions - discovered without ever feeding a tree.", { fill: C.ink, "font-size": 15, "font-weight": 600 });
  });  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["Do word vectors secretly hold parse trees?", "Syntax as a ruler: distance = edges, norm = depth", "One matrix B, trained as the only ruler", "Distances become trees: minimum spanning trick", "Contextual models pass - baselines fail", "Syntax is low-rank and mid-layer"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  A Structural Probe for Finding Syntax in Word Representations (Hewitt, Manning; NAACL 2019)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
      return s;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (cleanup) cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();