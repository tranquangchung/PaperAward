/* Search-o1: Agentic Search-Enhanced Large Reasoning Models (Li et al., EMNLP 2025) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/search-o1-emnlp2025.js"></script>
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

  /* ---------- Scene 1: hedging ---------- */
  step("Long-reasoning chains stall at knowledge gaps and hedge around them.", "", function (g) {
    panel(g, 40, 110, 470, 300, "QwQ-32B-Preview on GPQA diamond");
    var lines = [
      ["Wait, perhaps it's referring to", C.sub],
      ["dimethyl sulfone, but that doesn't seem right.", C.sub],
      ["Alternatively, perhaps there's a mistake", C.sub],
      ["in my understanding of epistasis...", C.sub],
      ["As I recall, Quinuclidine is likely not", C.sub],
      ["having the required symmetry.", C.sub]
    ];
    bullets(g, 70, 170, lines.map(function (l) { return l[0]; }), C.sub, 14, 34);
    panel(g, 540, 110, 380, 300, "Hedges per output (avg)");
    hbar(g, 700, 180, 180, 30.4, 35, C.red, "Direct");
    hbar(g, 700, 230, 180, 26.4, 35, C.blue, "Std RAG");
    hbar(g, 700, 280, 180, 15.8, 35, C.teal, "Search-o1");
    TX(g, 570, 350, "'perhaps' alone: 30.4 per solution", { "font-size": 13, fill: C.sub });
    S("rect", { x: 40, y: 430, width: 880, height: 48, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 480, 460, "The model knows how to reason for thousands of tokens - it just doesn't know the fact.", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    return null;
  });

  /* ---------- Scene 2: naive RAG backfires ---------- */
  step("Prepending documents or dumping raw pages both break the chain.", "", function (g) {
    function col(x, title, tc, boxes, note) {
      S("rect", { x: x, y: 120, width: 270, height: 270, rx: 10, fill: C.panel, stroke: C.line }, g);
      TX(g, x + 135, 148, title, { "font-size": 15, "font-weight": 700, fill: tc, "text-anchor": "middle" });
      var y = 166;
      for (var i = 0; i < boxes.length; i++) {
        S("rect", { x: x + 20, y: y, width: 230, height: 34, rx: 7, fill: C.bg, stroke: boxes[i][1] }, g);
        TX(g, x + 135, y + 22, boxes[i][0], { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
        y += 42;
      }
      TX(g, x + 135, 375, note, { "font-size": 12.5, fill: tc, "text-anchor": "middle" });
    }
    col(50, "(a) Direct reasoning", C.dim, [
      ["Reason from memory", C.line],
      ["Hit unknown fact: guess", C.red],
      ["Answer 14 carbons (x)", C.red]
    ], "knowledge gap -> wrong");
    col(345, "(b) Agentic RAG, raw pages", C.orange, [
      ["Query mid-chain", C.line],
      ["Long docs flood context", C.orange],
      ["Chain derailed, answer (x)", C.red]
    ], "retrieval disrupts reasoning");
    col(640, "(c) Search-o1", C.teal, [
      ["Query mid-chain", C.line],
      ["Refine docs to key line", C.teal],
      ["Resume, answer 11 (check)", C.teal]
    ], "knowledge enters cleanly");
    S("rect", { x: 40, y: 414, width: 880, height: 64, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 480, 440, "Standard RAG even crashes coding: LiveCodeBench 33.0 -> 24.1 for QwQ-32B.", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 480, 464, "Ten redundant documents before the chain starts is as harmful as no knowledge.", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    return null;
  });

  /* ---------- Scene 3: agentic loop ---------- */
  step("The model itself decides when to search - and generation pauses for it.", "", function (g) {
    var rowA = ["Reasoning chain in flight", "Emit query tokens", "Pause; extract query", "Search: Bing, top-10"];
    var rowB = ["Reason-in-Documents", "Refined knowledge", "Splice into chain", "Resume generation"];
    function boxRow(y, labels, tealIdx) {
      for (var i = 0; i < 4; i++) {
        var x = 45 + i * 230;
        S("rect", { x: x, y: y, width: 190, height: 44, rx: 9, fill: C.panel, stroke: i === tealIdx ? C.teal : C.line }, g);
        TX(g, x + 95, y + 27, labels[i], { "font-size": 13, "font-weight": i === tealIdx ? 700 : 400, fill: i === tealIdx ? C.teal : C.ink, "text-anchor": "middle" });
        if (i < 3) arrow(g, x + 193, y + 22, x + 226, y + 22, C.dim);
      }
    }
    boxRow(140, rowA, -1);
    boxRow(300, rowB, 0);
    arrow(g, 850, 187, 850, 240, C.dim);
    arrow(g, 850, 240, 143, 240, C.dim);
    arrow(g, 143, 240, 143, 297, C.dim);
    arrow(g, 850, 347, 940, 347, C.dim);
    arrow(g, 940, 347, 940, 112, C.dim);
    arrow(g, 940, 112, 143, 112, C.dim);
    arrow(g, 143, 112, 143, 137, C.dim);
    TX(g, 330, 133, "search_query tokens mark the pause", { "font-size": 12.5, fill: C.orange });
    TX(g, 70, 390, "reason-in-documents module (same base model, prompt only - nothing is trained)", { "font-size": 12.5, fill: C.teal });
    bullets(g, 70, 420, ["Queries are conditioned on the whole prior chain, so each search targets the exact unknown it just hit."], C.sub, 13, 20);
    S("rect", { x: 40, y: 448, width: 880, height: 36, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 480, 471, "Retrieval happens at the step the chain hits the gap - not before, not after.", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    return null;
  });  /* ---------- Scene 4: refine before you splice ---------- */
  step("One searched fact, refined to a line, spliced back into the chain - Figure 2's worked example.", "", function (g) {
    TX(g, 70, 120, "Question: carbon-atom count of Product 3 in a synthesis that starts from trans-cinnamaldehyde.", { "font-size": 14, "font-weight": 700, fill: C.ink });
    /* row A: direct reasoning */
    S("rect", { x: 40, y: 145, width: 880, height: 105, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 60, 172, "(a) Direct reasoning", { "font-size": 14, "font-weight": 700, fill: C.orange });
    bullets(g, 60, 198, ["Chain reaches \"structure of trans-cinnamaldehyde\"...", "hits unfamiliar knowledge, makes a guess, continues", "-> final answer: Product 3 contains 14 carbon atoms."], C.sub, 13.5, 19);
    xmark(g, 870, 197, 11);
    /* row B: Search-o1 */
    S("rect", { x: 40, y: 265, width: 880, height: 130, rx: 10, fill: C.panel, stroke: C.teal }, g);
    TX(g, 60, 292, "(c) Search-o1", { "font-size": 14, "font-weight": 700, fill: C.teal });
    bullets(g, 60, 318, ["Same chain stalls at the same step -> emits a search query instead of guessing.", "Refined knowledge spliced in: \"(E)-cinnamaldehyde is the (E) (trans) stereoisomer of ...\" - structure known.", "-> reasoning resumes and completes: Product 3 contains 11 carbon atoms."], C.sub, 13.5, 19);
    TX(g, 870, 348, "11", { "font-size": 15, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    S("line", { x1: 870, y1: 352, x2: 870, y2: 362, stroke: C.teal, "stroke-width": 3 }, g);
    S("line", { x1: 862, y1: 362, x2: 878, y2: 362, stroke: C.teal, "stroke-width": 3 }, g);
    S("rect", { x: 40, y: 420, width: 880, height: 42, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 480, 447, "One looked-up fact, refined to one line, fixes every reaction step downstream.", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    return null;
  });

  /* ---------- Scene 5: lifting every benchmark ---------- */
  step("GPQA Pass@1, QwQ-32B-Preview backbone. Search-o1 lifts every benchmark it is run on.", "", function (g) {
    panel(g, 40, 105, 500, 250, "GPQA Diamond (Pass@1)");
    hbar(g, 250, 140, 240, 58.1, 70, C.dim, "QwQ direct");
    hbar(g, 250, 180, 240, 58.6, 70, C.blue, "RAG-QwQ");
    hbar(g, 250, 220, 240, 61.6, 70, C.purple, "RAgent-QwQ");
    hbar(g, 250, 260, 240, 63.6, 70, C.teal, "Search-o1");
    TX(g, 250, 325, "Table 1: +5.5 over direct, +2.0 over RAgent.", { "font-size": 12.5, fill: C.dim });
    panel(g, 570, 105, 350, 250, "Other benchmarks");
    bullets(g, 600, 150, [
      "MATH500: 83.2 -> 86.4",
      "AMC23: 82.5 -> 85.0",
      "AIME24: 53.3 -> 56.7",
      "LiveCodeBench: 33.0 vs RAG's 24.1",
      "Average: +4.7% over RAgent-QwQ,",
      "+3.1% over QwQ direct."
    ], C.sub, 14, 28);
    S("rect", { x: 40, y: 380, width: 880, height: 46, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 480, 409, "Same loop on weaker bases: +44.7% avg over Qwen2.5-32B, +39.3% over Llama3.3-70B.", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    return null;
  });

  /* ---------- Scene 6: beyond the human experts ---------- */
  step("On GPQA's extended 546-question set, Search-o1 beats the domain experts who wrote it.", "", function (g) {
    panel(g, 40, 105, 500, 250, "GPQA Extended (avg)");
    hbar(g, 250, 140, 240, 57.9, 70, C.teal, "Search-o1");
    hbar(g, 250, 180, 240, 48.9, 70, C.blue, "chemists");
    hbar(g, 250, 220, 240, 39.9, 70, C.purple, "physicists");
    hbar(g, 250, 260, 240, 37.2, 70, C.dim, "biologists");
    TX(g, 250, 325, "Table 2: beats QwQ 51.8, RAG-QwQ 54.6.", { "font-size": 12.5, fill: C.dim });
    panel(g, 570, 105, 350, 250, "Per-subject wins");
    bullets(g, 600, 150, [
      "Physics: 68.7",
      "Biology: 69.5",
      "Chemistry: 40.7",
      "",
      "And the same recipe helps multi-hop",
      "QA: +5.3 EM avg over RAgent-QwQ.",
      "Hedging words per output halve:",
      "30.4 -> 15.8."
    ], C.sub, 14, 24);
    S("rect", { x: 40, y: 380, width: 880, height: 46, rx: 10, fill: C.panel, stroke: C.teal }, g);
    TX(g, 480, 400, "Search the gap, refine the hit, splice it in -", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    TX(g, 480, 419, "an untrained reasoner gains fresh knowledge without losing coherence.", { "font-size": 15, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    return null;
  });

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
      headTx.textContent = ["Reasoning stalls at knowledge gaps", "Why naive RAG backfires", "The agentic search loop", "Refine before you splice", "Lifting every benchmark", "Beyond the human experts"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Search-o1: Agentic Search-Enhanced Large Reasoning Models (Li et al., EMNLP 2025)";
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