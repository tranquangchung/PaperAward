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
  step("Complex questions need several facts. RC assumes the documents are given; KB parsers assume a curated KB.", "The thesis: use the web itself as the knowledge base.", function (g) {
    panel(g, 40, 110, 880, 78, "q: What city is the birthplace of the author of 'Without End', and hosted Euro 2012?", C.orange);
    panel(g, 40, 210, 420, 180, "Reading comprehension");
    TX(g, 60, 280, "Excels at matching a question", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 302, "to one local context.", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 334, "But it needs the right documents", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 356, "already in hand - here, none are.", { fill: C.sub, "font-size": 14 });
    xmark(g, 430, 240, 10);
    panel(g, 500, 210, 420, 180, "Semantic parsing over a KB");
    TX(g, 520, 280, "Handles compositionality with", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 302, "programs over Freebase triples.", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 334, "But a manually curated KB", { fill: C.sub, "font-size": 14 });
    TX(g, 520, 356, "limits coverage of the web.", { fill: C.sub, "font-size": 14 });
    xmark(g, 890, 240, 10);
    TX(g, 40, 432, "This paper: broad (no KB, no given documents) AND compositional -", { fill: C.ink, "font-size": 16 });
    TX(g, 40, 458, "decompose into simple questions, answer each on the web, compose symbolically.", { fill: C.teal, "font-size": 16, "font-weight": 700 });
  });

  /* ---------- Scene 2: computation tree ---------- */
  step("The answer is the root's denotation: functions (red) applied bottom-up over answer sets (blue) and sub-questions (green).", "Figure 2 of the paper - the computation tree for the running example.", function (g) {
    function node(x, y, str, color, fs) {
      TX(g, x, y, str, { fill: color, "font-size": fs || 16, "font-weight": 700, "text-anchor": "middle" });
    }
    S("line", { x1: 480, y1: 150, x2: 250, y2: 205, stroke: C.dim, "stroke-width": 2 }, g);
    S("line", { x1: 480, y1: 150, x2: 720, y2: 205, stroke: C.dim, "stroke-width": 2 }, g);
    node(480, 140, "Conj  {Lviv}", C.red, 18);
    TX(g, 480, 166, "= ({Cardiff} union {Lviv}) intersect {host cities}", { fill: C.blue, "font-size": 14, "text-anchor": "middle" });
    node(250, 228, "Comp  {Cardiff, Lviv}", C.red, 17);
    node(720, 228, "SimpQA  {Warsaw, Lviv, ...}", C.red, 17);
    S("line", { x1: 250, y1: 244, x2: 130, y2: 300, stroke: C.dim, "stroke-width": 2 }, g);
    S("line", { x1: 250, y1: 244, x2: 380, y2: 300, stroke: C.dim, "stroke-width": 2 }, g);
    node(130, 322, "birthplace of VAR", C.teal, 15);
    node(380, 322, "SimpQA  {KF, AZ}", C.red, 15);
    S("line", { x1: 380, y1: 338, x2: 380, y2: 385, stroke: C.dim, "stroke-width": 2 }, g);
    node(380, 408, "author of 'Without End'", C.teal, 15);
    S("line", { x1: 720, y1: 244, x2: 720, y2: 300, stroke: C.dim, "stroke-width": 2 }, g);
    node(720, 322, "what cities hosted Euro 2012", C.teal, 15);
    TX(g, 40, 460, "Leaves are strings; a leaf denotes itself. Sub-questions may be paraphrased ('city' becomes 'cities').", { fill: C.sub, "font-size": 14 });
  });

  /* ---------- Scene 3: inside SimpQA ---------- */
  step("SimpQA is a black box: one search query per sub-question, answers read off the snippets.", "Swapping the reader (DocQA) keeps the decomposition gain: +3.4 p@1.", function (g) {
    var xs = [40, 270, 500, 730], w = 190;
    var boxes = [
      ["Sub-question", "e.g. author of 'Without End'", C.line],
      ["Google search", "the whole web, no KB", C.line],
      ["Top-100 snippets", "candidate answer mentions", C.line],
      ["RC extraction", "features + RASOR logit", C.teal]
    ];
    for (var i = 0; i < 4; i++) {
      S("rect", { x: xs[i], y: 140, width: w, height: 84, rx: 10, fill: C.panel, stroke: boxes[i][2] }, g);
      TX(g, xs[i] + 16, 172, boxes[i][0], { fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(g, xs[i] + 16, 198, boxes[i][1], { fill: C.sub, "font-size": 13 });
      if (i < 3) arrow(g, xs[i] + w + 4, 182, xs[i + 1] - 6, 182, C.sub);
    }
    arrow(g, 480, 230, 480, 268, C.teal);
    S("rect", { x: 330, y: 274, width: 300, height: 50, rx: 10, fill: C.panel, stroke: C.teal }, g);
    TX(g, 350, 305, "Answer set: {Ken Follett, ...}", { fill: C.teal, "font-size": 16, "font-weight": 700 });
    panel(g, 40, 350, 880, 120, "Reader-agnostic by design");
    bullets(g, 60, 416, [
      "Retrained on the new data with one extra feature: RASOR reading-comprehension logit (F1 32.6 -> 38.6 on ComplexQuestions).",
      "RCQA replaces it with DocQA; decomposition still helps (18.6 -> 22.0 p@1), so retrieval - not reading - is the bottleneck."
    ], C.sub, 14, 26);
  });

  /* ---------- Scene 4: operators ---------- */
  step("COMP substitutes each answer into VAR and unions the results; CONJ intersects two conjuncts, copying one token.", "Set operations replace database joins: no KB triples involved.", function (g) {
    panel(g, 40, 110, 430, 240, "COMP(q, A): composition");
    TX(g, 60, 172, "q = 'birthplace of VAR'", { fill: C.teal, "font-size": 15 });
    TX(g, 60, 200, "A = {Ken Follett, Adam Zagajewski}", { fill: C.blue, "font-size": 15 });
    TX(g, 60, 236, "Run SimpQA on q with VAR := a,", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 258, "for every a in A; return the UNION:", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 292, "{Cardiff} union {Lviv} = {Cardiff, Lviv}", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    TX(g, 60, 324, "Same join as CCG composition / lambda-DCS.", { fill: C.dim, "font-size": 13 });
    panel(g, 490, 110, 430, 240, "CONJ(A, B): intersection");
    TX(g, 510, 172, "'What film featured Taylor Swift", { fill: C.teal, "font-size": 15 });
    TX(g, 510, 194, "and was directed by Deborah Aquila?'", { fill: C.teal, "font-size": 15 });
    TX(g, 510, 226, "Split at 'and'; copy token 'film' into", { fill: C.sub, "font-size": 14 });
    TX(g, 510, 248, "both parts; INTERSECT the answers:", { fill: C.sub, "font-size": 14 });
    TX(g, 510, 282, "{folk music films} n {directed films}", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    TX(g, 510, 314, "= {the correct film}", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    panel(g, 40, 370, 880, 100, "What is left out - on purpose");
    TX(g, 60, 424, "Superlatives, comparatives and negation get NO functions: over an open world you cannot enumerate", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 446, "the set to subtract from. SimpQA answers them directly, hoping the phrasing appears on some web page.", { fill: C.sub, "font-size": 14 });
  });

  /* ---------- Scene 5: dataset + free supervision ---------- */
  step("COMPLEXWEBQUESTIONS: 34,689 complex questions grown from 4,737 WebQuestionsSP queries; splits transfer for free.", "Noisy supervision from the SPARQL side - the model never sees a KB.", function (g) {
    var bx = [[40, 120], [490, 120], [40, 240], [490, 240]], bw = 430, bh = 92;
    var items = [
      ["1. WebQuestionsSP", "4,737 simple questions + SPARQL over Freebase"],
      ["2. Transform queries", "composition 45%, conjunction 45%, superl./compar. 5%"],
      ["3. Machine-generated text", "687 templates, 462 KB predicates"],
      ["4. AMT paraphrase", "200 workers, $0.11/question, edit-distance bonus"]
    ];
    for (var i = 0; i < 4; i++) {
      S("rect", { x: bx[i][0], y: bx[i][1], width: bw, height: bh, rx: 10, fill: C.panel, stroke: C.line }, g);
      TX(g, bx[i][0] + 18, bx[i][1] + 32, items[i][0], { fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(g, bx[i][0] + 18, bx[i][1] + 62, items[i][1], { fill: C.sub, "font-size": 13 });
    }
    arrow(g, 472, 166, 486, 166, C.sub);
    arrow(g, 255, 214, 255, 236, C.sub);
    arrow(g, 705, 214, 705, 236, C.sub);
    TX(g, 40, 226, "34,689 examples: question, answer, SPARQL (ignored), snippets", { fill: C.orange, "font-size": 14, "font-weight": 700 });
    panel(g, 40, 352, 880, 118, "Supervision without annotation");
    bullets(g, 60, 408, [
      "MG questions have known split points; an alignment matrix (lemma or GloVe cosine) moves them to the NL question.",
      "A pointer network decodes z = z1 z2 z3, pointing into the augmented question with COMP/CONJ appended.",
      "Decides by answer score: decomposes 61% of questions, picks the winning strategy 86% of the time."
    ], C.sub, 13, 24);
  });

  /* ---------- Scene 6: results ---------- */
  step("Decomposition lifts precision@1 from 20.8 to 27.5; the oracle says 33.7 is reachable; humans reach 63.0 in 4 minutes.", "Test-set precision@1 on COMPLEXWEBQUESTIONS (Table 4).", function (g) {
    var rows = [
      ["HUMAN (4-min budget)", 63.0, C.purple],
      ["SPLITQAORACLE", 33.7, C.dim],
      ["SPLITQA (ours)", 27.5, C.teal],
      ["SPLITRCQA (DocQA)", 22.0, C.teal],
      ["SIMPQA (no split)", 20.8, C.red],
      ["RCQA (DocQA)", 18.6, C.red],
      ["GOOGLEBOX", 2.5, C.dim]
    ];
    var y = 130;
    for (var i = 0; i < rows.length; i++) {
      hbar(g, 250, y, 420, rows[i][1], 65, rows[i][2], rows[i][0]);
      y += 42;
    }
    TX(g, 40, 458, "String-match p@1 is strict: 27% of human misses were correct-but-mismatched answers.", { fill: C.sub, "font-size": 14 });
    TX(g, 40, 482, "Google's answer box holds the right answer just 2.5% of the time.", { fill: C.sub, "font-size": 14 });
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
      headTx.textContent = ["One hard question, two dead ends", "Decompose into a computation tree", "Inside SimpQA: search, then read", "Two operators: union and intersection", "Free supervision from SPARQL", "Decomposition wins - humans still lead"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  The Web as a Knowledge-Base for Answering Complex Questions (Talmor, Berant; NAACL 2018)";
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