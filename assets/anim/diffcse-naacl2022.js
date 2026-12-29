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

  /* ---------- Scene 1: SimCSE blind spot ---------- */
  step("SimCSE pulls two dropout views of each sentence together - the vector learns to ignore surface change.", "Nothing in the loss says which changes matter, so one-word meaning swaps blur.", function (g) {
    panel(g, 40, 110, 420, 330, "The invariance-only recipe (SimCSE)");
    bullets(g, 70, 190, [
      "Sentence x -> encoder f twice,", "each run with different dropout.", "",
      "The two views mean the same", "thing  ->  pull h_i, h_i+ together,", "push in-batch negatives apart.", "",
      "Every augmentation must vanish:", "the loss only rewards sameness."
    ], C.sub, 15, 24);
    panel(g, 500, 110, 420, 330, "What the embedding space looks like");
    S("circle", { cx: 620, cy: 210, r: 11, fill: C.teal }, g);
    S("circle", { cx: 648, cy: 224, r: 11, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 672, 214, '"you can do it, too."', { fill: C.ink, "font-size": 13 }, g);
    TX(g, 672, 232, '"you can use it, too."  ~same vector', { fill: C.sub, "font-size": 13 }, g);
    S("circle", { cx: 620, cy: 320, r: 11, fill: C.purple }, g);
    S("circle", { cx: 646, cy: 334, r: 11, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 670, 324, '"this is not a problem."', { fill: C.ink, "font-size": 13 }, g);
    TX(g, 670, 342, '"this is a big problem."  ~same vector', { fill: C.sub, "font-size": 13 }, g);
    TX(g, 530, 400, "A swapped word barely moves h -", { fill: C.red, "font-size": 14 }, g);
    TX(g, 530, 420, "retrieval returns the opposite meaning.", { fill: C.red, "font-size": 14 }, g);
  });

  /* ---------- Scene 2: equivariance idea ---------- */
  step("Equivariant contrastive learning: an augmentation may map to a predictable change T' in embedding space.", "Invariance is just the trivial case where T' does nothing. DiffCSE keeps dropout for invariance, adds MLM edits for sensitivity.", function (g) {
    panel(g, 40, 110, 420, 330, "Invariance:  f(T(x)) = f(x)");
    S("circle", { cx: 150, cy: 280, r: 11, fill: C.teal }, g);
    S("circle", { cx: 150, cy: 280, r: 20, fill: "none", stroke: C.teal, "stroke-dasharray": "4 4" }, g);
    TX(g, 190, 275, "dropout view lands on the", { fill: C.sub, "font-size": 14 }, g);
    TX(g, 190, 295, "same point: T' = do nothing.", { fill: C.sub, "font-size": 14 }, g);
    bullets(g, 70, 350, ["SimCSE: every augmentation is", "an invariance to absorb. The vector", "learns what to throw away."], C.dim, 14, 22);
    panel(g, 500, 110, 420, 330, "Equivariance:  f(T(x)) = T'(f(x))");
    S("circle", { cx: 590, cy: 280, r: 11, fill: C.teal }, g);
    arrow(g, 605, 272, 665, 244, C.orange);
    S("circle", { cx: 680, cy: 236, r: 11, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 700, 240, "the edit moves h by a", { fill: C.sub, "font-size": 14 }, g);
    TX(g, 700, 260, "small, detectable nudge.", { fill: C.sub, "font-size": 14 }, g);
    bullets(g, 530, 350, ["DiffCSE: dropout stays invariant;", "a frozen MLM edit becomes a", "difference the vector must expose."], C.sub, 14, 22);
    TX(g, 40, 468, "f(T(x)) = T'(f(x))   -   one framework, both behaviours.", { fill: C.ink, "font-size": 15 }, g);
  });

  /* ---------- Scene 3: edit pipeline ---------- */
  step("The harmful augmentation: mask ~30% of the tokens, let a frozen MLM fill them with plausible words.", "G never trains - it is a fixed adversary whose fluent swaps are exactly what h must learn to reveal.", function (g) {
    S("rect", { x: 40, y: 150, width: 400, height: 64, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 60, 178, "x", { fill: C.ink, "font-size": 18, "font-weight": 700 }, g);
    TX(g, 86, 178, '"you can do it, too."', { fill: C.ink, "font-size": 16 }, g);
    TX(g, 60, 200, "original sentence", { fill: C.dim, "font-size": 13 }, g);
    arrow(g, 445, 182, 505, 182, C.sub);
    TX(g, 424, 140, "mask ~30%", { fill: C.sub, "font-size": 12 }, g);
    S("rect", { x: 510, y: 150, width: 410, height: 64, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 530, 178, "x'", { fill: C.ink, "font-size": 18, "font-weight": 700 }, g);
    TX(g, 556, 178, '"you can ', { fill: C.ink, "font-size": 16 }, g);
    TX(g, 640, 178, "[MASK]", { fill: C.orange, "font-size": 16, "font-weight": 700 }, g);
    TX(g, 714, 178, 'it, too."', { fill: C.ink, "font-size": 16 }, g);
    TX(g, 530, 200, "randomly masked", { fill: C.dim, "font-size": 13 }, g);
    arrow(g, 715, 218, 715, 288, C.purple);
    TX(g, 730, 258, "frozen generator G", { fill: C.purple, "font-size": 14 }, g);
    TX(g, 730, 276, "(DistilBERT / DistilRoBERTa)", { fill: C.dim, "font-size": 12 }, g);
    S("rect", { x: 510, y: 292, width: 410, height: 64, rx: 10, fill: C.panel, stroke: C.orange }, g);
    TX(g, 530, 320, "x''", { fill: C.ink, "font-size": 18, "font-weight": 700 }, g);
    TX(g, 566, 320, '"you can ', { fill: C.ink, "font-size": 16 }, g);
    TX(g, 640, 320, "use", { fill: C.red, "font-size": 16, "font-weight": 700 }, g);
    TX(g, 682, 320, 'it, too."', { fill: C.ink, "font-size": 16 }, g);
    TX(g, 530, 342, "edited sentence - one word silently swapped", { fill: C.dim, "font-size": 13 }, g);
    bullets(g, 60, 400, ["Plausible, fluent, locally sensible - but the meaning shifted.", "These swaps are the adversarial edits the sentence vector must expose."], C.sub, 14, 22);
  });

  /* ---------- Scene 4: conditional detector ---------- */
  step("The discriminator sees the edited sentence and the ORIGINAL vector h - and must flag which tokens G swapped.", "It never sees x. The only way to win is to read meaning off h, so gradients force f to keep every detail.", function (g) {
    panel(g, 40, 110, 880, 200, "ELECTRA-style replaced-token detection, conditioned on h");
    var toks = ["you", "can", "use", "it", "too"];
    var flags = ["0", "0", "1", "0", "0"];
    for (var i = 0; i < 5; i++) {
      var tx = 90 + i * 120;
      var swapped = flags[i] === "1";
      S("rect", { x: tx, y: 210, width: 84, height: 40, rx: 8, fill: C.panel, stroke: swapped ? C.red : C.line }, g);
      TX(g, tx + 18, 236, toks[i], { fill: swapped ? C.red : C.ink, "font-size": 16, "font-weight": swapped ? 700 : 400 }, g);
      TX(g, tx + 36, 200, flags[i], { fill: swapped ? C.red : C.dim, "font-size": 15, "font-weight": 700 }, g);
    }
    TX(g, 700, 176, "1 = replaced by G", { fill: C.red, "font-size": 13 }, g);
    TX(g, 700, 196, "0 = original token", { fill: C.dim, "font-size": 13 }, g);
    S("rect", { x: 90, y: 262, width: 130, height: 38, rx: 8, fill: C.panel, stroke: C.teal }, g);
    TX(g, 108, 286, "h = f(x)", { fill: C.teal, "font-size": 15, "font-weight": 700 }, g);
    arrow(g, 222, 281, 320, 281, C.teal);
    TX(g, 232, 270, "only input about x", { fill: C.dim, "font-size": 12 }, g);
    panel(g, 40, 340, 880, 120, "Why this shapes the vector");
    TX(g, 70, 402, "L_RTD  =  binary cross-entropy on every token:  is x''_t original, or did G replace it?  -  summed over the batch.", { fill: C.sub, "font-size": 14 }, g);
    TX(g, 70, 430, "Gradient flows  L_RTD -> D -> h -> f:  a vector that hides the do/use difference loses the game.", { fill: C.ink, "font-size": 14 }, g);
  });

  /* ---------- Scene 5: combined loss ---------- */
  step("One objective trains it all: invariance from dropout, sensitivity from difference detection.", "lambda is tiny because the contrastive loss runs 100-1000x smaller in scale than the per-token detection loss.", function (g) {
    panel(g, 40, 110, 880, 110, "Total loss");
    TX(g, 80, 178, "L = L_contrast + lambda * L_RTD      (lambda = 0.005)", { fill: C.ink, "font-size": 20, "font-weight": 700 }, g);
    TX(g, 80, 204, "lambda = 0 recovers SimCSE exactly (STS-B dev 81.47);  lambda = 0.005 is the balance point (84.56).", { fill: C.dim, "font-size": 13 }, g);
    panel(g, 40, 240, 280, 210, "Trains");
    bullets(g, 66, 310, ["f  - sentence encoder", "D  - discriminator", "(2 epochs, batch 64,", "one 2080Ti, 3-6 h)"], C.teal, 14, 24);
    panel(g, 340, 240, 280, 210, "Frozen / discarded");
    bullets(g, 366, 310, ["G  - generator, never trained", "D  - thrown away after", "training;  1M Wikipedia", "sentences, 115 MB total"], C.orange, 14, 24);
    panel(g, 640, 240, 280, 210, "At test time");
    bullets(g, 666, 310, ["Only f remains.", "Sentence -> one vector,", "exactly like SimCSE.", "Zero extra inference cost."], C.sub, 14, 24);
  });

  /* ---------- Scene 6: headline results ---------- */
  step("Table 1 (STS average, Spearman): the difference-aware vector wins 6 of 7 tasks - with 115 MB of data, no labels.", "CMLM is close on transfer but drank 1 TB of Common Crawl; RoBERTa variant: 76.57 -> 78.21.", function (g) {
    TX(g, 40, 130, "STS average over 7 tasks (unsupervised embeddings)", { fill: C.sub, "font-size": 15 }, g);
    hbar(g, 330, 170, 400, 67.22, 80, C.dim, "CMLM (1TB data)");
    hbar(g, 330, 210, 400, 72.05, 80, C.dim, "CT-BERT");
    hbar(g, 330, 250, 400, 74.62, 80, C.dim, "SG-OPT");
    hbar(g, 330, 290, 400, 76.16, 80, C.orange, "SimCSE-BERT (repro)");
    hbar(g, 330, 330, 400, 78.49, 80, C.teal, "DiffCSE-BERT");
    panel(g, 40, 380, 880, 90, "Also");
    TX(g, 70, 442, "Transfer avg:  85.81 -> 86.86 (BERT),  84.84 -> 87.04 (RoBERTa).     Retrieval recall@5 on STS-B:  92.78 -> 95.36.", { fill: C.sub, "font-size": 14 }, g);
    TX(g, 70, 464, "Drop the contrastive loss and STS-B collapses 84.56 -> 54.48: both signals are load-bearing.", { fill: C.dim, "font-size": 13 }, g);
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
      headTx.textContent = ["SimCSE learned invariance - blind to edits", "Equivariance: some changes should show up", "A frozen MLM swaps in plausible wrong words", "The detector sees only h - it must find the swap", "One loss trains both: invariance + difference", "Table 1: STS average, unsupervised"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  DiffCSE: Difference-based Contrastive Learning for Sentence Embeddings (Chuang et al.; NAACL 2022)";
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