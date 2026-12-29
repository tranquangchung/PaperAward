/* Distant Supervision for Relation Extraction via Piecewise CNNs (Zeng et al., EMNLP 2015) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/pcnn-emnlp2015.js"></script>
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
    TX(g, x + w + 10, y + 17, val % 1 ? val.toFixed(1) : String(val), { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 17, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }

  /* ---------- Scene 1: distant supervision and the wrong-label problem ---------- */
  step("Freebase knows the pair; the text may not express it - every mentioning sentence inherits the label.", "", function (g) {
    panel(g, 40, 110, 300, 300, "Distant supervision");
    S("rect", { x: 62, y: 150, width: 256, height: 58, rx: 8, fill: C.bg, stroke: C.teal }, g);
    TX(g, 78, 174, "(Kojo Annan)", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 78, 196, "— parent of → (Kofi Annan)", { "font-size": 13, fill: C.teal });
    bullets(g, 62, 244, [
      "Rule (Mintz et al., 2009):",
      "label EVERY NYT 2005-2006",
      "sentence that mentions BOTH",
      "entities with their Freebase",
      "relation - no annotation needed."
    ], C.sub, 14, 24);

    panel(g, 370, 110, 550, 300, "One bag = one entity pair", C.orange);
    S("rect", { x: 392, y: 158, width: 460, height: 42, rx: 8, fill: C.bg, stroke: C.teal }, g);
    TX(g, 406, 184, "\"... hired Kojo Annan, the son of Kofi Annan, ...\"", { "font-size": 13, fill: C.ink });
    TX(g, 840, 184, "true", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
    S("rect", { x: 392, y: 212, width: 460, height: 42, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 406, 238, "\"... Kojo Annan and Kofi Annan met at the summit ...\"", { "font-size": 13, fill: C.sub });
    TX(g, 840, 238, "wrong", { "font-size": 13, "font-weight": 700, fill: C.red, "text-anchor": "end" });
    S("rect", { x: 392, y: 266, width: 460, height: 42, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 406, 292, "\"... Kofi Annan's son Kojo Annan joined the board ...\"", { "font-size": 13, fill: C.ink });
    TX(g, 840, 292, "true", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
    TX(g, 392, 344, "most sentences that merely MENTION the pair do not express", { "font-size": 13, fill: C.sub });
    TX(g, 392, 364, "the relation: the wrong-label problem. About half of the Riedel", { "font-size": 13, fill: C.sub });
    TX(g, 392, 384, "dataset sentences run past 40 words, breaking feature pipelines.", { "font-size": 13, fill: C.sub });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.orange }, g);
    TX(g, 62, 459, "Fix: treat the pair's sentences as a BAG and score the bag, so wrong sentences stop adding noise.",
      { "font-size": 15, "font-weight": 700, fill: C.orange });
  });

  /* ---------- Scene 2: position features ---------- */
  step("Each word also carries its signed distance to the two entities - the network learns WHERE cues sit.", "", function (g) {
    panel(g, 40, 110, 430, 300, "Position features (PF1, PF2)", C.teal);
    S("rect", { x: 62, y: 160, width: 118, height: 36, rx: 8, fill: C.bg, stroke: C.teal }, g);
    TX(g, 74, 183, "Kojo Annan", { "font-size": 13, "font-weight": 700, fill: C.teal });
    TX(g, 62, 216, "e1", { "font-size": 12, fill: C.teal });
    S("rect", { x: 196, y: 160, width: 42, height: 36, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 206, 183, "the", { "font-size": 13, fill: C.sub });
    S("rect", { x: 244, y: 160, width: 42, height: 36, rx: 8, fill: C.bg, stroke: C.orange }, g);
    TX(g, 254, 183, "son", { "font-size": 13, "font-weight": 700, fill: C.orange });
    S("rect", { x: 292, y: 160, width: 34, height: 36, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 300, 183, "of", { "font-size": 13, fill: C.sub });
    S("rect", { x: 348, y: 160, width: 100, height: 36, rx: 8, fill: C.bg, stroke: C.blue }, g);
    TX(g, 358, 183, "Kofi Annan", { "font-size": 13, "font-weight": 700, fill: C.blue });
    TX(g, 452, 216, "e2", { "font-size": 12, fill: C.blue });
    arrow(g, 180, 210, 265, 210, C.orange);
    TX(g, 190, 232, "d(e1) = +3", { "font-size": 13, "font-weight": 700, fill: C.orange });
    arrow(g, 398, 210, 265, 210, C.blue);
    TX(g, 300, 232, "d(e2) = -2", { "font-size": 13, "font-weight": 700, fill: C.blue });
    bullets(g, 62, 272, [
      "\"son\" sits 3 tokens right of e1 and 2 left of e2;",
      "its position feature is the pair (+3, -2),",
      "embedded by two learned matrices PF1, PF2",
      "(dp = 5 each) and concatenated with the word."
    ], C.sub, 13, 24);

    panel(g, 500, 110, 420, 300, "Input matrix S", C.blue);
    S("rect", { x: 522, y: 158, width: 170, height: 34, rx: 6, fill: C.bg, stroke: C.line }, g);
    TX(g, 534, 180, "word vec (dw = 50)", { "font-size": 12, fill: C.ink });
    S("rect", { x: 698, y: 158, width: 96, height: 34, rx: 6, fill: C.bg, stroke: C.orange }, g);
    TX(g, 710, 180, "PF1 (5)", { "font-size": 12, fill: C.orange });
    S("rect", { x: 800, y: 158, width: 96, height: 34, rx: 6, fill: C.bg, stroke: C.blue }, g);
    TX(g, 812, 180, "PF2 (5)", { "font-size": 12, fill: C.blue });
    TX(g, 522, 224, "one row per token  ->  S in R^{s x 60}", { "font-size": 14, "font-weight": 700, fill: C.ink });
    bullets(g, 522, 264, [
      "word vectors: 50-d Skip-gram (word2vec)",
      "trained on the NYT corpus;",
      "PF matrices randomly initialized,",
      "learned jointly with everything else.",
      "",
      "d = dw + 2*dp = 50 + 10 = 60.",
      "No parse tree, no hand-crafted feature."
    ], C.sub, 14, 22);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "Distances let the net tell which cue lives left of e1, between the entities, or right of e2.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 3: piecewise max pooling ---------- */
  step("One global max per feature map forgets WHERE the peak was; three segment maxima remember.", "", function (g) {
    var vals = [20, 45, 30, 60, 35, 80, 50, 40, 70, 25, 55, 35];
    function bars(x0, panelX) {
      for (var i = 0; i < vals.length; i++) {
        S("rect", { x: x0 + i * 33, y: 350 - vals[i], width: 22, height: vals[i], rx: 3, fill: C.line }, g);
      }
      S("line", { x1: panelX + 152, y1: 200, x2: panelX + 152, y2: 356, stroke: C.teal, "stroke-dasharray": "4 4" }, g);
      S("line", { x1: panelX + 318, y1: 200, x2: panelX + 318, y2: 356, stroke: C.blue, "stroke-dasharray": "4 4" }, g);
      TX(g, panelX + 145, 194, "e1", { "font-size": 12, fill: C.teal });
      TX(g, panelX + 311, 194, "e2", { "font-size": 12, fill: C.blue });
    }
    panel(g, 40, 110, 430, 300, "Single max (CNN)");
    bars(66, 40);
    arrow(g, 300, 230, 246, 266, C.red);
    TX(g, 258, 224, "only the global peak", { "font-size": 13, "font-weight": 700, fill: C.red });
    TX(g, 66, 384, "one number per map: the segment identity", { "font-size": 13, fill: C.sub });
    TX(g, 66, 402, "of the evidence is lost.", { "font-size": 13, fill: C.sub });

    panel(g, 500, 110, 420, 300, "Piecewise max (PCNN)", C.orange);
    bars(526, 500);
    arrow(g, 560, 240, 632, 286, C.orange);
    arrow(g, 700, 224, 702, 266, C.blue);
    arrow(g, 840, 240, 866, 291, C.purple);
    TX(g, 526, 384, "three maxima per map: 3n = 690 values", { "font-size": 13, fill: C.sub });
    TX(g, 526, 402, "concatenated, then tanh -> fixed size g.", { "font-size": 13, fill: C.sub });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.orange }, g);
    TX(g, 62, 459, "Conv first: 230 filters of width 3 slide over S; the entities cut every map into three segments.",
      { "font-size": 15, "font-weight": 700, fill: C.orange });
  });

  /* ---------- Scene 4: bag-level multi-instance objective ---------- */
  step("The bag's loss comes only from its most confident sentence - wrong labels never contribute gradients.", "", function (g) {
    panel(g, 40, 110, 430, 300, "Bag-level objective (Eqs 8-9)");
    S("rect", { x: 62, y: 158, width: 386, height: 40, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 78, 184, "j* = argmax_j  p(y_i | m_i^j)", { "font-size": 15, "font-weight": 700, fill: C.orange });
    S("rect", { x: 62, y: 210, width: 386, height: 40, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 78, 236, "J(θ) = Σ_i log p(y_i | m_i^{j*})", { "font-size": 15, "font-weight": 700, fill: C.orange });
    bullets(g, 62, 284, [
      "gradients flow ONLY through the best",
      "instance of each bag; contradictory",
      "siblings are ignored, not memorized.",
      "",
      "Updates: Adadelta (ρ = 0.95,",
      "ε = 1e-6), mini-batches of bs = 50."
    ], C.sub, 14, 23);

    panel(g, 500, 110, 420, 300, "One bag, three sentences", C.teal);
    S("rect", { x: 522, y: 158, width: 376, height: 44, rx: 8, fill: C.bg, stroke: C.teal }, g);
    TX(g, 538, 186, "s1:  p(bag label | sentence) = 0.71", { "font-size": 14, "font-weight": 700, fill: C.teal });
    S("rect", { x: 522, y: 214, width: 376, height: 44, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 538, 242, "s2:  p(bag label | sentence) = 0.12", { "font-size": 14, fill: C.sub });
    S("rect", { x: 522, y: 270, width: 376, height: 44, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 538, 298, "s3:  p(bag label | sentence) = 0.34", { "font-size": 14, fill: C.sub });
    TX(g, 522, 350, "the argmax sentence carries the bag's loss;", { "font-size": 13, fill: C.sub });
    TX(g, 522, 370, "a wrongly labeled sibling adds no noise.", { "font-size": 13, fill: C.sub });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "At test time a bag is positive iff at least one of its sentences is labeled positive.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 5: the whole network ---------- */
  step("Embeddings in, relation probabilities out - seven settings, grid-searched by cross-validation.", "", function (g) {
    panel(g, 40, 110, 880, 130, "The network");
    var boxes = ["S ∈ R^{s×60}", "conv 230×3", "piecewise max", "tanh (690)", "dropout 0.5", "W1 + bias", "softmax p(r|m)"];
    for (var i = 0; i < boxes.length; i++) {
      var x = 60 + i * 123;
      S("rect", { x: x, y: 160, width: 100, height: 48, rx: 8, fill: C.bg, stroke: i === 2 ? C.orange : C.line }, g);
      TX(g, x + 50, 189, boxes[i], { "font-size": 11, "font-weight": 700, fill: i === 2 ? C.orange : C.ink, "text-anchor": "middle" });
      if (i < boxes.length - 1) arrow(g, x + 100, 184, x + 121, 184, C.dim);
    }
    TX(g, 60, 230, "only preprocessing: tokenization + embedding lookup - no parse trees, no hand-crafted features.",
      { "font-size": 13, fill: C.sub });

    panel(g, 40, 260, 430, 150, "Table 1 settings", C.blue);
    bullets(g, 62, 316, [
      "w = 3     n = 230",
      "dw = 50     dp = 5",
      "batch = 50 bags",
      "Adadelta: ρ = 0.95, ε = 1e-6",
      "dropout p = 0.5"
    ], C.sub, 14, 19);

    panel(g, 500, 260, 420, 150, "How they were chosen", C.orange);
    bullets(g, 522, 316, [
      "grid search: w ∈ {1..7},",
      "n ∈ {50..300 step 10};",
      "3-fold CV on the training set;",
      "dp = 5 heuristic (barely mattered)."
    ], C.sub, 14, 19);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.orange }, g);
    TX(g, 62, 459, "Piecewise max pooling is the only architectural change - the rest is a standard CNN plus softmax.",
      { "font-size": 15, "font-weight": 700, fill: C.orange });
  });

  /* ---------- Scene 6: results ---------- */
  step("On newly discovered facts the piecewise CNN is the most precise model at every cut-off.", "", function (g) {
    panel(g, 40, 110, 560, 300, "Manual precision, Top-100 (%)");
    hbar(g, 250, 170, 280, 86, 100, C.teal, "PCNNs+MIL");
    hbar(g, 250, 210, 280, 85, 100, C.blue, "MIML");
    hbar(g, 250, 250, 280, 83, 100, C.orange, "MultiR");
    hbar(g, 250, 290, 280, 77, 100, C.purple, "Mintz");
    TX(g, 62, 356, "Table 2: precision of newly discovered", { "font-size": 13, fill: C.sub });
    TX(g, 62, 376, "entity pairs, judged by humans;", { "font-size": 13, fill: C.sub });
    TX(g, 62, 396, "PCNNs+MIL wins at Top-100/200/500.", { "font-size": 13, fill: C.sub });

    panel(g, 620, 110, 300, 300, "Beyond Top-100", C.teal);
    bullets(g, 642, 172, [
      "Average precision:",
      "  0.783 vs 0.737 (MIML)",
      "Top-500: 0.69 vs 0.61",
      "Held-out curves: recall",
      "  +34% at equal precision",
      "  (Fig 4)",
      "PCNNs > CNNs; MIL helps",
      "  both (Fig 5)"
    ], C.sub, 14, 24);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "No parse trees, no hand-crafted features: architecture + bag-level training beat feature pipelines.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- mount ---------- */
  function mount(el) {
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
      headTx.textContent = ["Mislabeled supervision", "Where the entities sit", "Pool piecewise, keep the where", "Train on bags, not sentences", "Inside the network", "Cleaner facts, higher precision"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Distant Supervision for Relation Extraction via Piecewise CNNs (Zeng et al., EMNLP 2015)";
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