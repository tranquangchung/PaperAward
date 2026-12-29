/* Semantic Parsing on Freebase from Question-Answer Pairs (Berant et al., EMNLP 2013) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/freebase-qa-emnlp2013.js"></script>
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

  /* ---------- Scene 1: the task - question to Freebase program ---------- */
  step("Semantic parsing: read a question, search for a Freebase query program, run it, get the answer.", "", function (g) {
    panel(g, 40, 110, 430, 300, "The task");
    S("rect", { x: 66, y: 152, width: 378, height: 40, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 82, 177, "Q:  Where was Barack Obama born?", { "font-size": 14, "font-weight": 700, fill: C.ink });
    arrow(g, 255, 192, 255, 218, C.dim);
    S("rect", { x: 66, y: 218, width: 378, height: 40, rx: 8, fill: C.bg, stroke: C.teal }, g);
    TX(g, 82, 243, "PeopleBornHere.BarackObama", { "font-size": 14, "font-weight": 700, fill: C.teal });
    TX(g, 330, 243, "(logical form)", { "font-size": 11, fill: C.dim });
    arrow(g, 255, 258, 255, 284, C.dim);
    S("rect", { x: 66, y: 284, width: 378, height: 40, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 82, 309, "A:  Honolulu", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 66, 356, "words -> predicates:  \"where\" = Type.Location,", { "font-size": 13, fill: C.sub });
    TX(g, 66, 376, "\"born\" = PeopleBornHere;  type-check rejects", { "font-size": 13, fill: C.sub });
    TX(g, 66, 396, "ill-typed combinations like Profession.Politician ⊓ Type.City", { "font-size": 13, fill: C.sub });

    panel(g, 500, 110, 420, 300, "Why the search is hard", C.orange);
    bullets(g, 522, 176, [
      "one question admits MANY programs:",
      "~197 candidate derivations per question",
      "",
      "FREE917 alone: 635 relations,",
      "a 1,100-entry phrase lexicon,",
      "and every relation could matter",
      "",
      "at test time the program is never shown -",
      "only the ANSWER is known"
    ], C.sub, 14, 27);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "The fix: train on cheap (question, answer) pairs only - never on annotated programs.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 2: weak supervision by denotation ---------- */
  step("Every derivation whose denotation matches the gold answer gets credit - the objective is denotation-based.", "", function (g) {
    panel(g, 40, 110, 300, 300, "One QA pair");
    S("rect", { x: 62, y: 152, width: 256, height: 56, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 76, 175, "Q: Where was Barack", { "font-size": 13, fill: C.ink });
    TX(g, 76, 193, "Obama born?", { "font-size": 13, fill: C.ink });
    TX(g, 62, 240, "gold denotation:", { "font-size": 13, fill: C.dim });
    S("rect", { x: 62, y: 250, width: 256, height: 34, rx: 8, fill: C.bg, stroke: C.teal }, g);
    TX(g, 76, 272, "{ Honolulu }", { "font-size": 14, "font-weight": 700, fill: C.teal });
    bullets(g, 62, 316, [
      "no parse tree, no program",
      "label - just an answer",
      "FREE917: 917 pairs;",
      "WebQ: 5,810 pairs"
    ], C.sub, 13, 26);

    panel(g, 370, 110, 550, 300, "Derivations D(x) and the denotation objective", C.teal);
    TX(g, 392, 168, "d1: PeopleBornHere.BarackObama", { "font-size": 14, fill: C.ink });
    TX(g, 720, 168, "-> Honolulu", { "font-size": 14, "font-weight": 700, fill: C.teal });
    TX(g, 828, 168, "match", { "font-size": 13, "font-weight": 700, fill: C.teal });
    TX(g, 392, 208, "d2: People.Person.nationality...", { "font-size": 14, fill: C.sub });
    TX(g, 720, 208, "-> United States", { "font-size": 14, fill: C.sub });
    xmark(g, 856, 203, 7);
    TX(g, 392, 248, "d3: PeopleBornHere.MichelleObama", { "font-size": 14, fill: C.sub });
    TX(g, 720, 248, "-> Chicago", { "font-size": 14, fill: C.sub });
    xmark(g, 828, 243, 7);
    S("rect", { x: 392, y: 272, width: 506, height: 44, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 408, 299, "p(d|x) = exp(θ·φ(d,x)) / Σ d' exp(θ·φ(d',x))", { "font-size": 15, "font-weight": 700, fill: C.orange });
    TX(g, 392, 344, "probability mass flows ONLY to derivations denoting the gold answer;", { "font-size": 13, fill: C.sub });
    TX(g, 392, 364, "matching derivations split the credit - wrong ones are pushed down.", { "font-size": 13, fill: C.sub });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.orange }, g);
    TX(g, 62, 459, "Equation (1): a log-linear model trained so that P(correct denotation) is high.",
      { "font-size": 15, "font-weight": 700, fill: C.orange });
  });

  /* ---------- Scene 3: alignment lexicon from entity overlap ---------- */
  step("Alignment: a phrase and a relation that mention the same entities in text are linked - the lexicon is noisy but rich.", "", function (g) {
    panel(g, 40, 110, 400, 300, "Building the lexicon", C.blue);
    bullets(g, 62, 172, [
      "15M ReVerb triples over ClueWeb09",
      "",
      "phrases aligned to relations:",
      "  55,081 typed binary  (e.g. \"president of\")",
      "   9,456 untyped binary",
      "   6,299 unary  (e.g. \"born in\")",
      "",
      "bipartite graph: 109K binary edges,",
      "294K unary edges phrase<->relation"
    ], C.sub, 14, 27);

    panel(g, 470, 110, 450, 300, "One link, and one ambiguity", C.blue);
    S("rect", { x: 492, y: 156, width: 180, height: 36, rx: 8, fill: C.bg, stroke: C.teal }, g);
    TX(g, 506, 179, "\"born in\"", { "font-size": 14, "font-weight": 700, fill: C.teal });
    S("rect", { x: 720, y: 156, width: 180, height: 36, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 730, 179, "PeopleBornHere", { "font-size": 13, "font-weight": 700, fill: C.ink });
    arrow(g, 672, 174, 720, 174, C.teal);
    S("rect", { x: 492, y: 216, width: 180, height: 36, rx: 8, fill: C.bg, stroke: C.orange }, g);
    TX(g, 506, 239, "\"born in\"", { "font-size": 14, "font-weight": 700, fill: C.orange });
    S("rect", { x: 720, y: 216, width: 180, height: 36, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 730, 239, "Marriage.EndDate", { "font-size": 13, "font-weight": 700, fill: C.ink });
    arrow(g, 672, 234, 720, 234, C.orange);
    TX(g, 492, 286, "the same phrase co-occurs with BOTH relations", { "font-size": 13, fill: C.sub });
    TX(g, 492, 306, "(\"born in\" x Marriage.EndDate: 4 co-occurrences)", { "font-size": 13, fill: C.sub });
    TX(g, 492, 344, "so the lexicon is a SOFT prior, not a rule book:", { "font-size": 13, "font-weight": 700, fill: C.blue });
    TX(g, 492, 364, "features let the model weigh each link per derivation.", { "font-size": 13, fill: C.sub });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.blue }, g);
    TX(g, 62, 459, "Overlap of entity mentions in a text corpus turns raw triples into a phrase-relation lexicon.",
      { "font-size": 15, "font-weight": 700, fill: C.blue });
  });

  /* ---------- Scene 4: bridging the unsaid ---------- */
  step("Bridging generates a predicate between two neighboring predicates when the question never says it.", "", function (g) {
    panel(g, 40, 110, 420, 300, "The gap", C.purple);
    S("rect", { x: 62, y: 152, width: 376, height: 40, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 76, 177, "Q: What is the form of government of Chile?", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 62, 226, "unary 1:  Type.FormOfGovernment", { "font-size": 14, fill: C.purple });
    TX(g, 62, 252, "unary 2:  Chile", { "font-size": 14, fill: C.purple });
    TX(g, 62, 292, "no binary in the lexicon connects them -", { "font-size": 13, fill: C.sub });
    TX(g, 62, 312, "the relation is implied, never stated.", { "font-size": 13, fill: C.sub });
    TX(g, 62, 352, "same trick works from ONE unary:", { "font-size": 13, "font-weight": 700, fill: C.sub });
    TX(g, 62, 372, "\"cover price of X-Men\" -> Comic-", { "font-size": 13, fill: C.sub });
    TX(g, 62, 392, "BookCoverPriceOf.X-Men", { "font-size": 13, fill: C.sub });

    panel(g, 490, 110, 430, 300, "Bridging fills it in", C.purple);
    bullets(g, 512, 172, [
      "given unaries z1, z2 with types t1, t2:",
      "",
      "generate  z1 ⊓ b.z2  for EVERY binary b",
      "whose type signature is (t1, t2)",
      "",
      "Type.FormOfGovernment ⊓",
      "   GovernmentTypeOf.Chile",
      "",
      "type-checking b keeps the search small"
    ], C.sub, 14, 26);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.purple }, g);
    TX(g, 62, 459, "Bridging creates predicates from neighboring predicates - like bridging anaphora, for relations.",
      { "font-size": 15, "font-weight": 700, fill: C.purple });
  });

  /* ---------- Scene 5: features + learned scoring ---------- */
  step("Hand-designed hints become features; a log-linear model learns their weights with AdaGrad over denotation queries.", "", function (g) {
    panel(g, 40, 110, 430, 300, "Features φ(d, x)", C.orange);
    bullets(g, 62, 172, [
      "lexicon alignment: which phrase-relation",
      "   links fire in this derivation",
      "denotation size: 0, 1, 2, or >=3 entities",
      "counts of bridging / join / intersect ops",
      "POS tags at join/bridging points",
      "17 wh-type rules constrain the search",
      "",
      "search keeps ~197 derivations per question"
    ], C.sub, 14, 27);

    panel(g, 500, 110, 420, 300, "Training loop", C.orange);
    bullets(g, 522, 172, [
      "score each derivation:  θ·φ(d,x),",
      "softmaxed over D(x)",
      "",
      "run the query on Freebase (SPARQL +",
      "Virtuoso): ~600K queries per pass",
      "beam k = 500 (FREE917), 200 (WebQ)",
      "AdaGrad, 6 passes over the data",
      "",
      "every hint = a feature, weight learned"
    ], C.sub, 14, 27);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.orange }, g);
    TX(g, 62, 459, "Features + denotation feedback = a parser that improves without a single annotated program.",
      { "font-size": 15, "font-weight": 700, fill: C.orange });
  });

  /* ---------- Scene 6: headline results ---------- */
  step("Trained only on QA pairs, the parser beats systems trained on annotated logical forms.", "", function (g) {
    panel(g, 40, 110, 880, 300, "Test accuracy (%)", C.teal);
    hbar(g, 420, 164, 340, 62, 70, C.teal, "FREE917  ours");
    hbar(g, 420, 214, 340, 59, 70, C.blue, "FREE917  Cai&Yates");
    hbar(g, 420, 274, 340, 31.4, 70, C.teal, "WebQ  ours");
    hbar(g, 420, 324, 340, 26.9, 70, C.blue, "WebQ  baseline");
    TX(g, 62, 380, "FREE917 test: 30% of 917 questions;  WebQ test: 35% of 5,810.", { "font-size": 13, fill: C.dim });
    TX(g, 62, 400, "Ablations (Tables 4-5): denotation-size features and predicate generation each add several points.", { "font-size": 13, fill: C.dim });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "62 vs 59 on FREE917, 31.4 vs 26.9 on WebQ - QA pairs alone beat annotated derivations.",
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
      headTx.textContent = ["From question to program", "Supervision without parse trees", "A lexicon from entity overlap", "Bridging the unsaid", "Soft rules from features", "QA-only training wins"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Semantic Parsing on Freebase from Question-Answer Pairs (Berant et al., EMNLP 2013)";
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