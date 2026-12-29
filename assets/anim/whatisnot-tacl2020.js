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

  // Scene 1: diagnostics, not benchmarks
  step("Benchmarks ask 'can it do the task?' - diagnostics ask 'which information did it use?'.",
    "The suite reuses items hand-designed by cognitive scientists to study human word prediction.",
    function (g) {
      panel(g, 40, 110, 430, 210, "Benchmarks", C.blue);
      bullets(g, 60, 180, ["Thousands of items, mixed skills.", "One score: right or wrong.", "A miss says WHERE the model", "fails - never WHY."], C.sub, 15, 26);
      panel(g, 500, 110, 420, 210, "Psycholinguistic diagnostics", C.teal);
      bullets(g, 520, 180, ["Dozens of controlled items.", "Each set isolates ONE cue:", "commonsense, roles, negation.", "Gold = what HUMANS predict", "(cloze) or what is TRUE."], C.sub, 15, 26);
      S("rect", { x: 40, y: 350, width: 880, height: 96, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      bullets(g, 60, 388, ["If a drill humans pass effortlessly defeats the model,", "the failure pinpoints the missing piece of knowledge."], C.ink, 16, 28);
    });

  // Scene 2: three human experiments
  step("Three sets, each imported from a classic human experiment - filtered to BERT's single-word vocabulary.",
    "CPRAG 102 items from 34 contexts, ROLE 88, NEG 72 + 64 naturalness items.",
    function (g) {
      var sets = [
        ["CPRAG-102", "Federmeier & Kutas 1999", ["commonsense + pragmatic", "inference over 2 sentences", "gold cloze avg .74", "distractors share category"]],
        ["ROLE-88", "Chow et al. 2016", ["role reversal: subject <-> object", "same verb, good in one", "order, bad in the other", "human cloze gap .233"]],
        ["NEG-136-SIMP", "Fischler et al. 1983", ["'A robin is (not) a ___'", "match: bird  vs  tree", "gold = truth, not cloze", "+64 naturalness items"]]
      ];
      for (var i = 0; i < 3; i++) {
        var x = 40 + i * 300;
        panel(g, x, 120, 280, 250, sets[i][0], C.blue);
        TX(g, x + 20, 178, sets[i][1], { fill: C.dim, "font-size": 13 });
        bullets(g, x + 20, 214, sets[i][2], C.sub, 14, 27);
      }
      S("rect", { x: 40, y: 400, width: 880, height: 62, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 4" }, g);
      TX(g, 60, 428, "Each set targets the distinction where the human N400 brain response was", { fill: C.orange, "font-size": 15 });
      TX(g, 60, 450, "known to under-react - so models can be checked for the same blind spots.", { fill: C.orange, "font-size": 15 });
    });

  // Scene 3: the testing protocol
  step("Every context becomes [CLS] ... [MASK] . [SEP]; softmax at the mask yields probabilities.",
    "Target word sits in final position, so the test works for any LM direction.",
    function (g) {
      var boxes = ["[CLS] context\n[MASK] . [SEP]", "BERT_BASE 110M\nBERT_LARGE 340M", "softmax logits\n-> P(word)"];
      for (var i = 0; i < 3; i++) {
        var x = 40 + i * 310;
        S("rect", { x: x, y: 120, width: 260, height: 84, rx: 10, fill: C.panel, stroke: C.line, "stroke-width": 1.5 }, g);
        var lines = boxes[i].split("\n");
        for (var j = 0; j < lines.length; j++) TX(g, x + 130, 156 + j * 26, lines[j], { fill: C.ink, "font-size": 15, "text-anchor": "middle", "font-weight": "bold" });
        if (i < 2) arrow(g, x + 262, 162, x + 306, 162, C.teal);
      }
      panel(g, 40, 240, 880, 190, "Three readings of the same probabilities", C.teal);
      bullets(g, 70, 310, [
        "ACCURACY: is the human gold word in top-1 / top-5?",
        "SENSITIVITY: does P(good) beat P(bad) - by more than 0.01?",
        "QUALITATIVE: what ARE the top-5 words? ('A daisy is a daisy')"
      ], C.sub, 16, 34);
      TX(g, 60, 452, "Perturbations (shuffle, truncate, swap nouns) reveal which cues predictions really ride on.", { fill: C.dim, "font-size": 14 });
    });

  // Scene 4: categories pass
  step("Hypernyms: 'A robin is a ___' - BERT retrieves the category, 100% of affirmative items at top-5.",
    "Table 11 accuracy on NEG-136-SIMP affirmative sentences.",
    function (g) {
      hbar(g, 300, 150, 420, 38.9, 100, C.blue, "BASE k=1");
      hbar(g, 300, 202, 420, 44.4, 100, C.blue, "LARGE k=1");
      hbar(g, 300, 254, 420, 100, 100, C.teal, "BASE k=5");
      hbar(g, 300, 306, 420, 100, 100, C.teal, "LARGE k=5");
      S("rect", { x: 40, y: 360, width: 880, height: 100, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 60, 392, "LARGE top-5:  bird, robin, person, hunter, pigeon", { fill: C.ink, "font-size": 16, "font-weight": "bold" });
      bullets(g, 60, 422, ["k=1 misses are all subject repetitions - 'A daisy is a daisy'.", "True, but neither likely nor informative."], C.sub, 14, 24);
    });

  // Scene 5: negation blind spot
  step("Add one word - 'not' - and the preference flips to 0.0. Every item, both models. (Table 12)",
    "Natural frames recover (Table 14): likely a training-frequency effect, not meaning.",
    function (g) {
      TX(g, 300, 158, "Affirmative: prefer TRUE", { fill: C.teal, "font-size": 17, "font-weight": "bold" });
      hbar(g, 300, 172, 380, 100, 100, C.teal, "");
      TX(g, 300, 258, "Negative: prefer TRUE", { fill: C.red, "font-size": 17, "font-weight": "bold" });
      S("rect", { x: 300, y: 272, width: 380, height: 24, rx: 3, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 692, 290, "0.0", { fill: C.red, "font-size": 16, "font-weight": "bold" });
      S("rect", { x: 40, y: 330, width: 430, height: 130, rx: 10, fill: C.panel, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 60, 362, "'A robin is not a ___'", { fill: C.ink, "font-size": 16, "font-weight": "bold" });
      bullets(g, 60, 392, ["LARGE top-5: robin, bird, penguin, man, fly", "Bird is FALSE here - yet it wins every item."], C.sub, 14, 24);
      S("rect", { x: 490, y: 330, width: 430, height: 130, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 4" }, g);
      TX(g, 510, 362, "Natural frames (NEG-136-NAT)", { fill: C.orange, "font-size": 15, "font-weight": "bold" });
      bullets(g, 510, 392, ["Neg. natural: BASE 87.5 / LARGE 100 prefer true.", "Neg. less natural: 0.0 - same blind spot."], C.sub, 14, 24);
    });

  // Scene 6: headline
  step("Three numbers: hypernyms 100, role knowledge 13.6, negation sensitivity 0.0.",
    "Prediction models chase reliable cues - category match - not truth.",
    function (g) {
      var cards = [
        ["100", C.teal, "hypernyms, top-5", "NEG affirmative accuracy"],
        ["13.6", C.orange, "role reversal, top-1", "BERT_LARGE, ROLE-88"],
        ["0.0", C.red, "negation sensitivity", "simple negatives, both models"]
      ];
      for (var i = 0; i < 3; i++) {
        var x = 40 + i * 310;
        S("rect", { x: x, y: 120, width: 280, height: 170, rx: 12, fill: C.panel, stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, x + 20, 152, cards[i][2], { fill: C.sub, "font-size": 14 });
        TX(g, x + 20, 224, cards[i][0], { fill: cards[i][1], "font-size": 52, "font-weight": "bold" });
        TX(g, x + 20, 264, cards[i][3], { fill: C.dim, "font-size": 13 });
      }
      S("rect", { x: 40, y: 330, width: 880, height: 130, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      bullets(g, 60, 372, [
        "BERT tracks categories and role order - weakly - but ignores negation's truth flip.",
        "Humans compute meaning; LMs exploit the most reliable predictive cue.",
        "Diagnostics like these became a standard tool: what LMs 'know' is a measurement, not a vibe."
      ], C.sub, 15, 28);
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
      headTx.textContent = ["Diagnostics, not benchmarks", "Three human experiments, reused", "One masked word, three tests", "Categories: BERT passes", "Negation: the blind spot", "What BERT is not"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  What BERT is not (Ettinger; TACL 2020)";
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