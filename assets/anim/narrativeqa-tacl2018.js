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

  step("SQuAD-era datasets let models win by pattern matching. NarrativeQA moves the evidence out of lexical reach.", "", function (g) {
    panel(g, 40, 108, 430, 330, "Old reading comprehension", C.sub);
    bullets(g, 60, 172, [
      "Questions answerable from ~1 sentence",
      "(SQuAD, CNN/Daily Mail, SearchQA).",
      "",
      "Answer = a short span in the context:",
      "find it by local similarity and copy it.",
      "",
      "No story understanding required -",
      "term frequency alone scores well."
    ], C.sub, 14.5, 26);
    panel(g, 500, 108, 420, 330, "NarrativeQA (this paper)", C.teal);
    bullets(g, 520, 172, [
      "1,572 whole books & movie scripts",
      "(avg 62.5k tokens, max 430k).",
      "",
      "46,765 human questions - written from",
      "summaries the model NEVER sees.",
      "",
      "Answers live in the narrative:",
      "integrate events, entities, relations."
    ], C.ink, 14.5, 26);
    S("rect", { x: 40, y: 452, width: 880, height: 34, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 60, 474, "Design goal: humans ace it - shallow pattern matching provably fails.", { "font-size": 15.5, "font-weight": 700, fill: C.teal });
  });

  step("Annotators write questions from summaries; the model only ever sees the full story.", "", function (g) {
    var boxes = [
      ["STORIES", ["1,572 books + scripts", "Gutenberg, IMSDB"]],
      ["SUMMARIES", ["human-written,", "avg 659 tokens"]],
      ["ANNOTATE Q&A", ["summary only, ~30 pairs", "each; no copying allowed"]],
      ["FILTER", ["2nd reference answer;", "97.7% answerable"]]
    ];
    for (var i = 0; i < 4; i++) {
      var x = 40 + i * 230;
      S("rect", { x: x, y: 130, width: 200, height: 110, rx: 10, fill: C.panel, stroke: C.line }, g);
      TX(g, x + 16, 160, boxes[i][0], { "font-size": 15, "font-weight": 800, fill: C.blue });
      TX(g, x + 16, 186, boxes[i][1][0], { "font-size": 13, fill: C.sub });
      TX(g, x + 16, 206, boxes[i][1][1], { "font-size": 13, fill: C.sub });
      if (i < 3) arrow(g, x + 202, 185, x + 228, 185, C.dim);
    }
    S("rect", { x: 40, y: 96, width: 330, height: 26, rx: 6, fill: "none", stroke: C.red, "stroke-dasharray": "5 4" }, g);
    TX(g, 52, 114, "model context = STORY only, never summaries", { "font-size": 12.5, fill: C.red });
    arrow(g, 140, 242, 140, 300, C.red);
    S("rect", { x: 40, y: 302, width: 880, height: 60, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 60, 328, "SPLIT BY STORY (never by question): train 1,102  |  valid 115  |  test 355", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 60, 350, "Multiple questions share one story - question-level splits would leak the narrative.", { "font-size": 13, fill: C.sub });
    bullets(g, 60, 402, [
      "Questions avg 9.8 tokens - mostly WH: What 38.04%, Who 23.37%; answers avg 4.7 tokens.",
      "Two tasks: answer GENERATION or SELECTION among the ~30 answers to one story.",
      "Two settings: context = summary (familiar) or full story (the headline challenge)."
    ], C.sub, 14, 26);
  });

  step("The Armageddon example: the summary states the year; the story hides it inside a timeline.", "", function (g) {
    TX(g, 40, 132, "How often is the answer just... a span?", { "font-size": 17, "font-weight": 700, fill: C.ink });
    S("rect", { x: 40, y: 150, width: 430, height: 21, rx: 4, fill: C.blue, opacity: 0.85 }, g);
    TX(g, 484, 166, "44.05% of answers are spans of the SUMMARY", { "font-size": 13.5, fill: C.sub });
    S("rect", { x: 40, y: 186, width: 288, height: 21, rx: 4, fill: C.red, opacity: 0.85 }, g);
    TX(g, 336, 202, "29.57% of answers are spans of the STORY", { "font-size": 13.5, fill: C.sub });
    TX(g, 40, 236, "(copying works when the summary is the context - so it stops working on stories)", { "font-size": 13, fill: C.dim });
    S("rect", { x: 40, y: 262, width: 880, height: 200, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, 62, 294, "Armageddon 2419 A.D.  -  Q: In what year did Rogers awaken from his deep slumber?", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 62, 326, "Summary snippet:", { "font-size": 14, "font-weight": 700, fill: C.sub });
    TX(g, 62, 350, "\"...Rogers remained in sleep for 492 years. He awakes in 2419 and,...\"   (answer handed over)", { "font-size": 13.5, fill: C.sub });
    TX(g, 62, 384, "Story snippet (all the model gets):", { "font-size": 14, "font-weight": 700, fill: C.sub });
    TX(g, 62, 408, "\"...I lived the first twenty-nine years of my life between 1898 and 1927; the other fifty-two", { "font-size": 13.5, fill: C.sub });
    TX(g, 62, 430, "since 2419...\"   -  the year must be reconstructed from a scattered timeline.", { "font-size": 13.5, fill: C.sub });
    TX(g, 700, 326, "Answer: 2419", { "font-size": 15, "font-weight": 800, fill: C.teal });
  });

  step("Test ROUGE-L, summaries setting. Span prediction is the best neural baseline - still 20+ points below humans.", "Table 5", function (g) {
    TX(g, 250, 128, "test ROUGE-L", { "font-size": 13.5, fill: C.dim });
    var rows = [
      ["Seq2Seq (no ctx)", 13.15, C.dim],
      ["IR: Bleu-1 span", 14.90, C.dim],
      ["Attention Sum Reader", 22.26, C.blue],
      ["Span Prediction", 36.30, C.teal],
      ["Human", 57.02, C.orange],
      ["Oracle IR (bound)", 59.92, C.purple]
    ];
    for (var i = 0; i < rows.length; i++) {
      hbar(g, 470, 148 + i * 52, 380, rows[i][1], 65, rows[i][2], rows[i][0]);
    }
    bullets(g, 60, 458, [
      "Span prediction wins among models but leaves a ~21-point gap to the human baseline.",
      "MRR tells the same story: random 0.133, best neural 0.259, oracle 1.000."
    ], C.sub, 13.5, 24);
  });

  step("Test ROUGE-L, full stories. Every model collapses; more retrieved chunks barely help.", "Table 6", function (g) {
    TX(g, 250, 128, "test ROUGE-L  (context: retrieved 200-token chunks)", { "font-size": 13.5, fill: C.dim });
    var rows = [
      ["Span Prediction", 6.22, C.dim],
      ["IR: Bleu-1 span", 6.45, C.dim],
      ["ASR + 1 chunk", 11.94, C.blue],
      ["ASR + 20 chunks", 14.02, C.blue],
      ["Oracle IR (bound)", 49.94, C.purple],
      ["Human", 57.02, C.orange]
    ];
    for (var i = 0; i < rows.length; i++) {
      hbar(g, 470, 148 + i * 52, 380, rows[i][1], 65, rows[i][2], rows[i][0]);
    }
    bullets(g, 60, 458, [
      "1 to 20 chunks buys only +2.1 ROUGE-L: retrieval quality gates every reader.",
      "Even the oracle drops 59.92 to 49.94 - the evidence really did move out of reach."
    ], C.sub, 13.5, 24);
  });

  step("Three numbers tell the whole story: 36.30, 14.02, 57.02.", "", function (g) {
    var cards = [
      ["Best model, summaries", "36.30", C.blue, "span prediction (best neural)"],
      ["Best model, full story", "14.02", C.red, "chunked retrieval + ASR: a collapse"],
      ["Human baseline", "57.02", C.orange, "reads summaries; answers easily"]
    ];
    for (var i = 0; i < 3; i++) {
      var x = 40 + i * 310;
      S("rect", { x: x, y: 120, width: 280, height: 190, rx: 12, fill: C.panel, stroke: C.line }, g);
      TX(g, x + 20, 154, cards[i][0], { "font-size": 15, "font-weight": 700, fill: C.sub });
      TX(g, x + 20, 226, cards[i][1], { "font-size": 52, "font-weight": 800, fill: cards[i][2] });
      TX(g, x + 20, 262, "test ROUGE-L", { "font-size": 12.5, fill: C.dim });
      TX(g, x + 20, 286, cards[i][3], { "font-size": 12.5, fill: C.dim });
    }
    S("rect", { x: 40, y: 340, width: 880, height: 120, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
    bullets(g, 62, 374, [
      "The gap IS the benchmark: moving evidence from summaries to stories costs models ~21 ROUGE-L.",
      "It legitimized retrieve-then-read pipelines (RAG's ancestor), memory models, and today's",
      "long-context LLM evaluations - NarrativeQA is still on the eval sheets."
    ], C.ink, 14.5, 26);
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
      headTx.textContent = ["The cheat-proof reading exam", "Questions from summaries, answers in stories", "Why copying spans stops working", "Table 5: the summary ladder", "Table 6: full stories collapse", "The gap is the benchmark"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  The NarrativeQA Reading Comprehension Challenge (Kocisky, Schwarz, Blunsom, et al.; TACL 2018)";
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