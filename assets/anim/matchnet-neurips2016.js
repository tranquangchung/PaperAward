/* matchnet-neurips2016 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/social-circles-neurips2012.js.
 * Usage: <script src="assets/anim/matchnet-neurips2016.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 - the problem: test-time cost of a deep CNN ============ */
  step("A standard classifier has one fixed output slot per class it learned — a brand-new class has no slot and one example is not enough to retrain. Matching Networks take a different route.",
    "Vinyals et al., NeurIPS 2016 · one-shot learning", function (g) {
      var a = [], arrow = arrowFn(a);
      /* left panel: standard classifier */
      a.push(S("rect", { x: 55, y: 115, width: 390, height: 300, rx: 12, fill: C.line, "fill-opacity": 0.35, stroke: C.line, opacity: 0 }, g));
      TX(g, 250, 145, "standard classifier", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      a.push(S("rect", { x: 90, y: 165, width: 320, height: 44, rx: 8, fill: C.grey, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g));
      TX(g, 250, 192, "CNN features  →  softmax over 1000 classes", { "font-size": 12.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var i;
      for (i = 0; i < 8; i++) {
        a.push(S("rect", { x: 92 + i * 40, y: 222, width: 34, height: 20, rx: 4, fill: C.blue, "fill-opacity": 0.25, stroke: C.line, opacity: 0 }, g));
      }
      a.push(S("rect", { x: 92 + 8 * 40 - 2, y: 220, width: 40, height: 24, rx: 4, fill: "none", stroke: C.red, "stroke-dasharray": "4 3", opacity: 0 }, g));
      TX(g, 250, 268, "class slots are baked in at training time", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      a.push(S("rect", { x: 90, y: 290, width: 320, height: 90, rx: 8, fill: C.red, "fill-opacity": 0.12, stroke: C.red, "stroke-opacity": 0.5, opacity: 0 }, g));
      TX(g, 250, 318, "new class 'poodle' arrives with 1 photo", { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 250, 342, "no slot exists — retraining on one image fails", { "font-size": 12.5, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 250, 364, "fine-tuning on 1 example overfits", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      /* right panel: matching networks */
      a.push(S("rect", { x: 515, y: 115, width: 390, height: 300, rx: 12, fill: C.line, "fill-opacity": 0.35, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g));
      TX(g, 710, 145, "Matching Networks", { "font-size": 15, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var sLbl = ["(x₁,y₁)", "(x₂,y₂)", "(x₃,y₃)", "(x₄,y₄)"];
      for (i = 0; i < 4; i++) {
        a.push(S("rect", { x: 545 + i * 88, y: 168, width: 62, height: 46, rx: 6, fill: C.blue, "fill-opacity": 0.3, stroke: C.line, opacity: 0 }, g));
        TX(g, 576 + i * 88, 232, sLbl[i], { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      TX(g, 719, 258, "support set S — labelled examples of NEW classes", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      arrow(710, 268, 710, 292, C.teal, g);
      a.push(S("rect", { x: 545, y: 296, width: 330, height: 40, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.6, opacity: 0 }, g));
      TX(g, 710, 321, "P(ŷ | x̂, S) = Σᵢ a(x̂,xᵢ)·yᵢ", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 710, 362, "the classifier IS the support set:", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 710, 384, "swap S and the class vocabulary changes instantly", { "font-size": 12.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      /* banner */
      a.push(S("rect", { x: 150, y: 440, width: 660, height: 30, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 460, "Goal: classify classes never seen in training, from a single example", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 2 - architecture (Figure 1) ============ */
  step("The architecture: every support example is embedded by gθ, the query by fθ, and a similarity node compares them. Softmax turns the similarities into attention weights, which multiply the one-hot labels.",
    "Figure 1 · set-to-set classifier, no new weights per class", function (g) {
      var a = [], arrow = arrowFn(a);
      var i;
      /* support images */
      var scol = [C.blue, C.orange, C.purple, C.teal];
      for (i = 0; i < 4; i++) {
        a.push(S("rect", { x: 60, y: 140 + i * 62, width: 74, height: 50, rx: 6, fill: scol[i], "fill-opacity": 0.3, stroke: C.line, opacity: 0 }, g));
        TX(g, 97, 170 + i * 62, "x" + (i + 1), { "font-size": 12, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      }
      TX(g, 97, 128, "support set S", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      for (i = 0; i < 4; i++) arrow(140, 165 + i * 62, 195, 210 + i * 12, C.dim, g);
      /* g box */
      a.push(S("rect", { x: 200, y: 165, width: 110, height: 130, rx: 10, fill: C.line, "fill-opacity": 0.6, stroke: C.teal, opacity: 0 }, g));
      TX(g, 255, 220, "gθ", { "font-size": 18, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 255, 244, "embedding net", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      /* g outputs */
      for (i = 0; i < 4; i++) {
        a.push(S("rect", { x: 350, y: 150 + i * 42, width: 130, height: 22, rx: 5, fill: scol[i], "fill-opacity": 0.35, stroke: C.line, opacity: 0 }, g));
        arrow(312, 200 + i * 20, 346, 161 + i * 42, C.dim, g);
      }
      TX(g, 415, 318, "g(x₁..x₄)", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      /* query path */
      a.push(S("rect", { x: 350, y: 385, width: 130, height: 54, rx: 6, fill: C.red, "fill-opacity": 0.25, stroke: C.line, opacity: 0 }, g));
      TX(g, 415, 417, "query x̂", { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      arrow(484, 412, 545, 412, C.dim, g);
      a.push(S("rect", { x: 548, y: 385, width: 100, height: 54, rx: 10, fill: C.line, "fill-opacity": 0.6, stroke: C.teal, opacity: 0 }, g));
      TX(g, 598, 417, "fθ", { "font-size": 18, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      /* dashed f <- S */
      a.push(S("line", { x1: 255, y1: 298, x2: 560, y2: 380, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "5 4", opacity: 0 }, g));
      TX(g, 320, 362, "f can read S too", { "font-size": 11.5, "font-style": "italic", fill: C.dim, opacity: 0 });
      /* similarity node */
      a.push(S("circle", { cx: 620, cy: 235, r: 26, fill: C.line, stroke: C.orange, opacity: 0 }, g));
      TX(g, 620, 242, "cos", { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      arrow(484, 175, 592, 222, C.dim, g);
      arrow(484, 217, 592, 231, C.dim, g);
      arrow(484, 259, 592, 242, C.dim, g);
      arrow(484, 301, 596, 254, C.dim, g);
      arrow(600, 383, 618, 264, C.dim, g);
      /* softmax bar */
      a.push(S("rect", { x: 690, y: 215, width: 96, height: 40, rx: 6, fill: C.orange, "fill-opacity": 0.2, stroke: C.orange, "stroke-opacity": 0.6, opacity: 0 }, g));
      TX(g, 738, 240, "softmax", { "font-size": 12.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      arrow(648, 235, 686, 235, C.dim, g);
      /* attention weights */
      var w = ["0.41", "0.39", "0.20", "0.00"];
      TX(g, 756, 306, "attention weights", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      for (i = 0; i < 4; i++) {
        TX(g, 756, 330 + i * 21, "a" + (i + 1) + " = " + w[i], { "font-size": 12.5, fill: C.teal, opacity: 0 });
      }
      arrow(752, 258, 774, 290, C.dim, g);
      /* sum node */
      a.push(S("circle", { cx: 872, cy: 235, r: 22, fill: C.line, stroke: C.teal, opacity: 0 }, g));
      TX(g, 872, 242, "Σ", { "font-size": 16, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      arrow(790, 235, 848, 235, C.dim, g);
      TX(g, 872, 190, "P(ŷ|x̂,S)", { "font-size": 12.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      /* banner */
      a.push(S("rect", { x: 120, y: 456, width: 720, height: 30, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 476, "Labels come from S — the network only learns how to embed and compare", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 3 - a worked attention example ============ */
  step("One prediction end to end: the poodle query scores cosine similarity with each support example, softmax turns similarities into votes, and the labels of S add up.",
    "P(ŷ|x̂,S) = Σᵢ a(x̂,xᵢ)·yᵢ · worked example", function (g) {
      var a = [], arrow = arrowFn(a);
      /* query */
      a.push(S("rect", { x: 350, y: 100, width: 260, height: 42, rx: 8, fill: C.teal, "fill-opacity": 0.12, stroke: C.teal, opacity: 0 }, g));
      TX(g, 480, 126, "query x̂ — one photo of a poodle", { "font-size": 14.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      /* support rows */
      var rows = [
        ["x₁ · dog photo", "cos 0.90", 0.41, "a₁ = 0.41", "dog  +0.41", C.teal],
        ["x₂ · dog photo", "cos 0.85", 0.39, "a₂ = 0.39", "dog  +0.39", C.blue],
        ["x₃ · cat photo", "cos 0.20", 0.20, "a₃ = 0.20", "cat  +0.20", C.red]
      ];
      var i, y, w;
      for (i = 0; i < 3; i++) {
        y = 185 + i * 64; w = rows[i][2] * 380;
        a.push(S("rect", { x: 80, y: y - 24, width: 190, height: 48, rx: 8, fill: C.grey, "fill-opacity": 0.35, stroke: C.line, opacity: 0 }, g));
        TX(g, 175, y + 5, rows[i][0], { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, 330, y + 5, rows[i][1], { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        a.push(S("rect", { x: 400, y: y - 13, width: Math.max(w, 4), height: 26, rx: 4, fill: rows[i][5], "fill-opacity": 0.75, opacity: 0 }, g));
        TX(g, 400 + w + 10, y + 5, rows[i][3], { "font-size": 14, fill: rows[i][5], opacity: 0 });
        TX(g, 900, y + 5, rows[i][4], { "font-size": 14, "text-anchor": "end", fill: C.ink, opacity: 0 });
      }
      arrow(480, 340, 480, 386, C.sub, g);
      /* result */
      a.push(S("rect", { x: 240, y: 386, width: 480, height: 54, rx: 10, fill: C.line, "fill-opacity": 0.6, opacity: 0 }, g));
      TX(g, 480, 420, "P(dog) = 0.41 + 0.39 = 0.80   ·   P(cat) = 0.20", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 474, "the network stores no labels — the vote comes from S, rebuilt at test time", { "font-size": 13.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 4 - full context embeddings (FCE) ============ */
  step("Full Context Embeddings: g embeds each support example after reading all of S, and the query makes K attention reads of S — each read shaped by what the query already knows.",
    "FCE · the piece that adds ~2 points on miniImageNet", function (g) {
      var a = [], arrow = arrowFn(a);
      /* left: g */
      a.push(S("rect", { x: 70, y: 115, width: 390, height: 252, rx: 12, fill: C.bg, stroke: C.line, opacity: 0 }, g));
      TX(g, 265, 143, "g — context-aware support encoder", { "font-size": 14.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 265, 182, "g(xᵢ, S) = BiLSTM(S) |ᵢ", { "font-size": 17, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 265, 220, "a bidirectional LSTM sweeps the whole", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 265, 240, "support set, so every embedding g(xᵢ)", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 265, 260, "has seen the other examples first", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 265, 296, "plain MatchNet: g(xᵢ) ignores its peers —", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 265, 316, "FCE lets each example know", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 265, 336, "what else is in the set", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      /* right: f */
      a.push(S("rect", { x: 500, y: 115, width: 390, height: 252, rx: 12, fill: C.bg, stroke: C.line, opacity: 0 }, g));
      TX(g, 695, 143, "f — K attention reads by the query", { "font-size": 14.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 695, 180, "a = softmaxᵢ( hᵏᵀ g(xᵢ) )", { "font-size": 15.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 695, 210, "rᵏ⁻¹ = Σᵢ a(hᵏ⁻¹, g(xᵢ)) · g(xᵢ)", { "font-size": 15.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 695, 240, "ĥᵏ, cᵏ = LSTM( f′(x̂), [hᵏ⁻¹, rᵏ⁻¹], cᵏ⁻¹ )", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 695, 270, "hᵏ = ĥᵏ + f′(x̂)", { "font-size": 15.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 695, 304, "attend to S, remember, attend again —", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 695, 324, "K reads; final embedding f(x̂, S) = hᴷ", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      /* banner */
      a.push(S("rect", { x: 110, y: 396, width: 740, height: 62, rx: 10, fill: C.line, "fill-opacity": 0.6, opacity: 0 }, g));
      TX(g, 480, 420, "miniImageNet 1-shot: MatchNet 42.4 → FCE 44.2 (+1.8) → FCE + fine-tune 46.6 (Table 2)", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 444, "Omniglot already saturates: 98.1% with plain cosine attention", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 5 - episodic training ============ */
  step("Training runs episodes that mimic the test: sample a task, split it into support S and query batch B, maximize the log-likelihood of B's labels given S — exactly the one-shot problem.",
    "Eq. 6 — train on episodes, predict with support sets", function (g) {
      var a = [], arrow = arrowFn(a);
      /* chain */
      function box(x, y, w, h, l1, l2, col) {
        a.push(S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: C.bg, stroke: col, opacity: 0 }, g));
        TX(g, x + w / 2, y + (l2 ? 27 : h / 2 + 5), l1, { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        if (l2) TX(g, x + w / 2, y + 49, l2, { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      box(70, 128, 260, 62, "1 · sample task L from 𝒟", "≤ 5 classes, ≤ 5 examples each", C.blue);
      arrow(200, 190, 200, 224, C.sub, g);
      box(70, 224, 260, 62, "2 · split: support S + queries B", "labels y live only in S and B", C.blue);
      arrow(200, 286, 200, 320, C.sub, g);
      box(70, 320, 320, 62, "3 · loss = Σ_{(x,y)∈B} log P_θ(y|x,S)", "Eq. 6 · one gradient step", C.teal);
      arrow(390, 351, 452, 351, C.sub, g);
      box(452, 320, 190, 62, "4 · update θ", "Adam, next episode", C.teal);
      /* loop back */
      arrow(547, 320, 335, 165, C.orange, g);
      TX(g, 468, 232, "repeat", { "font-size": 13, fill: C.orange, opacity: 0 });
      /* right panel */
      a.push(S("rect", { x: 680, y: 128, width: 210, height: 254, rx: 12, fill: C.bg, stroke: C.line, opacity: 0 }, g));
      TX(g, 785, 156, "why it works", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 700, 192, "train looks exactly", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 700, 210, "like the test", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 700, 244, "classes change every", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 700, 262, "episode — θ learns to", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 700, 280, "adapt, not memorize", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 700, 314, "no fine-tuning at", { "font-size": 12.5, fill: C.teal, opacity: 0 });
      TX(g, 700, 332, "test time", { "font-size": 12.5, fill: C.teal, opacity: 0 });
      /* banner */
      a.push(S("rect", { x: 110, y: 420, width: 740, height: 56, rx: 8, fill: C.line, "fill-opacity": 0.6, opacity: 0 }, g));
      TX(g, 480, 444, "Omniglot: 1200 of 1623 classes train (±90° rotation augmentation) · test classes", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 464, "are never seen during training and never fine-tuned — the few-shot gap closes at train time.", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 6 - headline results ============ */
  step("The takeaway: one set-to-set architecture, trained on episodes, classifies classes it has never seen — from a single example — across hand characters, natural images and digits.",
    "Headline numbers · Vinyals et al., NeurIPS 2016", function (g) {
      var a = [], arrow = arrowFn(a);
      function card(x, y, w, big, bigCol, l1, l2) {
        a.push(S("rect", { x: x, y: y, width: w, height: 118, rx: 12, fill: C.line, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g));
        TX(g, x + w / 2, y + 52, big, { "font-size": 34, "font-weight": 800, "text-anchor": "middle", fill: bigCol, opacity: 0 });
        TX(g, x + w / 2, y + 80, l1, { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, x + w / 2, y + 100, l2, { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      card(90, 130, 370, "98.1%", C.teal, "Omniglot 5-way 1-shot", "Table 1 · 1200-class alphabets, ±90° rotations");
      card(500, 130, 370, "93.2%", C.blue, "ImageNet one-shot, unseen classes", "vs 87.6% Inception — error falls from 12.4% to 6.8%");
      card(90, 268, 370, "46.6%", C.orange, "miniImageNet 1-shot, FCE + fine-tune", "baseline classifier: 36.6% · new benchmark");
      card(500, 268, 370, "72%", C.purple, "MNIST 10-way 1-shot, zero-shot transfer", "Siamese 70% · trained only on Omniglot");
      /* banner */
      a.push(S("rect", { x: 110, y: 418, width: 740, height: 56, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 442, "Attention over a support set, trained on episodes: the seed of modern meta-learning —", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 462, "Episodic training on sampled tasks is the paper's central idea (Section 2).", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Matching Networks for One Shot Learning", { "font-size": 21, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Vinyals, Blundell, Lillicrap, Kavukcuoglu, Wierstra · DeepMind · NeurIPS 2016", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();