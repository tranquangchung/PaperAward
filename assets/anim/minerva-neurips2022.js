/* minerva-neurips2022 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/minerva-neurips2022.js"></script>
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

  /* ============ scene 1 - the problem: fluent LMs fail at math ============ */
  step("General web text rarely shows formal mathematics written correctly, so pretrained language models were nearly useless at quantitative reasoning: PaLM 540B scored 8.8% on MATH and 7.1% on undergraduate OCW problems.",
    "Lewkowycz et al., NeurIPS 2022 · quantitative reasoning", function (g) {
      var a = [];
      TX(g, 480, 128, "Fluent at language — nearly useless at mathematics", { "font-size": 15.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      /* problem card (Fig 1 question) */
      a.push(S("rect", { x: 70, y: 150, width: 430, height: 190, rx: 12, fill: C.line, "fill-opacity": 0.4, stroke: C.line, opacity: 0 }, g));
      TX(g, 92, 180, "MATH dataset · Algebra 4", { "font-size": 13, fill: C.dim, opacity: 0 });
      TX(g, 92, 212, "A line parallel to y = 4x + 6 passes", { "font-size": 14.5, fill: C.ink, opacity: 0 });
      TX(g, 92, 234, "through (5, 10). What is the y-coordinate", { "font-size": 14.5, fill: C.ink, opacity: 0 });
      TX(g, 92, 256, "of the point where this line crosses the y-axis?", { "font-size": 14.5, fill: C.ink, opacity: 0 });
      TX(g, 92, 290, "Multi-step, symbolic, LaTeX-typed, gold solution", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      TX(g, 92, 310, "— exactly the format web text almost never has.", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      /* PaLM card */
      a.push(S("rect", { x: 550, y: 150, width: 340, height: 190, rx: 12, fill: C.line, "fill-opacity": 0.4, stroke: C.line, opacity: 0 }, g));
      TX(g, 720, 180, "PaLM 540B, few-shot", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 720, 246, "8.8%", { "font-size": 46, "font-weight": 800, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 720, 276, "accuracy on MATH", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 720, 306, "7.1% on OCWCourses · 4.1% on GSM8k (8B)", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      /* banner */
      a.push(S("rect", { x: 120, y: 380, width: 720, height: 34, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 402, "The question: can you build a math reasoner WITHOUT task fine-tuning, tools, or verifiers?", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 442, "Hypothesis: the gap is data — feed the model correctly typeset mathematics and it learns the language of equations.", { "font-size": 12.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 2 - the recipe: 38.5B tokens of technical corpus ============ */
  step("Minerva is PaLM continued-pretrained on a 38.5B-token technical corpus: 47.5% MathJax-filtered math web pages (17.5B tokens) and 47.5% arXiv papers (21.0B tokens), plus 5% general text. Same next-token objective, no problem labels (Table 1).",
    "Table 1 · continued pretraining corpus", function (g) {
      var a = [], i;
      TX(g, 480, 128, "The whole recipe: 38.5B tokens of technical text", { "font-size": 15.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      /* stacked bar: x 120..840 = 720 wide; 47.5% = 342, 5% = 36 */
      a.push(S("rect", { x: 120, y: 170, width: 342, height: 56, fill: C.teal, "fill-opacity": 0.85, opacity: 0 }, g));
      a.push(S("rect", { x: 462, y: 170, width: 342, height: 56, fill: C.blue, "fill-opacity": 0.85, opacity: 0 }, g));
      a.push(S("rect", { x: 804, y: 170, width: 36, height: 56, fill: C.grey, opacity: 0 }, g));
      TX(g, 291, 196, "Math web pages", { "font-size": 14, "text-anchor": "middle", fill: C.bg, "font-weight": 700, opacity: 0 });
      TX(g, 291, 216, "47.5% · 17.5B tokens", { "font-size": 12.5, "text-anchor": "middle", fill: C.bg, opacity: 0 });
      TX(g, 633, 196, "arXiv papers", { "font-size": 14, "text-anchor": "middle", fill: C.bg, "font-weight": 700, opacity: 0 });
      TX(g, 633, 216, "47.5% · 21.0B tokens", { "font-size": 12.5, "text-anchor": "middle", fill: C.bg, opacity: 0 });
      TX(g, 822, 252, "5% general NL", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      /* three cards */
      var cards = [
        ["MathJax filtering", "collect web pages by math markup,", "keep the LaTeX notation intact"],
        ["No task supervision", "same autoregressive objective,", "no problem-level annotations at all"],
        ["PaLM checkpoints", "8B / 62B / 540B continued —", "never retrained from scratch"]
      ];
      for (i = 0; i < 3; i++) {
        a.push(S("rect", { x: 85 + i * 275, y: 290, width: 250, height: 104, rx: 12, fill: C.line, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g));
        TX(g, 210 + i * 275, 320, cards[i][0], { "font-size": 14, "text-anchor": "middle", fill: C.teal, "font-weight": 700, opacity: 0 });
        TX(g, 210 + i * 275, 346, cards[i][1], { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        TX(g, 210 + i * 275, 366, cards[i][2], { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      a.push(S("rect", { x: 150, y: 424, width: 660, height: 30, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 444, "Continued pretraining on distribution shift alone — that is the entire training method.", { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 3 - inference: 4-shot prompt, sample 256, vote ============ */
  step("At inference a fixed 4-shot prompt elicits chain-of-thought solutions. Sample k = 256 solutions: wrong ones scatter across answers, the correct derivation is the mode — majority voting lifts Minerva 62B on MATH from 27.6% to 43.4%.",
    "Tables 3 & 8 · sampling + majority vote beats reranking", function (g) {
      var a = [], i, j, x, y;
      var arrow = function (x1, y1, x2, y2, col) {
        var ang = Math.atan2(y2 - y1, x2 - x1);
        a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2, opacity: 0 }, g));
        a.push(S("path", { d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) + " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z", fill: col, opacity: 0 }, g));
      };
      TX(g, 480, 128, "Prompt 4 worked examples → sample 256 solutions → vote on the final answer", { "font-size": 15.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      /* prompt card */
      a.push(S("rect", { x: 70, y: 156, width: 220, height: 140, rx: 12, fill: C.line, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g));
      TX(g, 180, 184, "Fixed 4-shot prompt", { "font-size": 13.5, "text-anchor": "middle", fill: C.orange, "font-weight": 700, opacity: 0 });
      TX(g, 180, 210, "4 full worked solutions", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 180, 230, "+ the new problem", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 180, 256, "answers end after \"Answer:\"", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      arrow(290, 226, 350, 226, C.teal);
      /* sampling cloud */
      a.push(S("rect", { x: 352, y: 156, width: 250, height: 140, rx: 12, fill: C.line, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g));
      TX(g, 477, 184, "Sample k = 256 solutions", { "font-size": 13.5, "text-anchor": "middle", fill: C.blue, "font-weight": 700, opacity: 0 });
      TX(g, 477, 204, "nucleus T = 0.6, p = 0.95", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      for (i = 0; i < 9; i++) for (j = 0; j < 2; j++) {
        x = 380 + i * 24 + (j % 2) * 8; y = 232 + j * 26;
        var correct = (i === 4 && j === 0);
        a.push(S("circle", { cx: x, cy: y, r: 5, fill: correct ? C.teal : C.grey, "fill-opacity": correct ? 0.95 : 0.6, opacity: 0 }, g));
      }
      TX(g, 477, 288, "teal = correct mode · grey = scattered errors", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      arrow(602, 226, 662, 226, C.teal);
      TX(g, 632, 212, "maj1@k", { "font-size": 12, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      /* vote bars */
      a.push(S("rect", { x: 664, y: 156, width: 230, height: 140, rx: 12, fill: C.line, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g));
      TX(g, 779, 184, "Majority vote (62B, MATH)", { "font-size": 13, "text-anchor": "middle", fill: C.ink, "font-weight": 700, opacity: 0 });
      a.push(S("rect", { x: 706, y: 236, width: 52, height: 44, rx: 4, fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 800, y: 211, width: 52, height: 69, rx: 4, fill: C.teal, "fill-opacity": 0.9, opacity: 0 }, g));
      TX(g, 732, 264, "27.6%", { "font-size": 13, "text-anchor": "middle", fill: C.ink, "font-weight": 700, opacity: 0 });
      TX(g, 826, 250, "43.4%", { "font-size": 13, "text-anchor": "middle", fill: C.bg, "font-weight": 800, opacity: 0 });
      TX(g, 732, 290, "single", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 826, 290, "maj1@k", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      /* bottom notes */
      TX(g, 480, 340, "Voting beats log-likelihood reranking of samples (Table 8) — and saturates fast: k = 64 already gives 97% of large-k accuracy.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      a.push(S("rect", { x: 150, y: 380, width: 660, height: 34, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 402, "Wrong solutions scatter across derivations; the correct one concentrates — the mode is right.", { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 444, "SymPy equivalence scoring of the final answer is worth ~1 more point at every scale (Table 6).", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 4 - honesty: not memorization ============ */
  step("Is this just memorization? No: reworded and re-numbered MATH problems stay near the accuracy diagonal (Fig 5), BLEU search over the corpus finds no matching questions, and manually inspected false positives average 8% (30% only at MATH level 5).",
    "Figure 5 · Table 5 · memorization probes", function (g) {
      var a = [], i;
      TX(g, 480, 128, "Three probes say the skill is real", { "font-size": 15.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      /* scatter panel */
      a.push(S("rect", { x: 70, y: 150, width: 300, height: 250, rx: 12, fill: C.line, "fill-opacity": 0.35, stroke: C.line, opacity: 0 }, g));
      TX(g, 220, 176, "Original vs modified problems", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      a.push(S("line", { x1: 100, y1: 350, x2: 340, y2: 350, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(S("line", { x1: 100, y1: 350, x2: 100, y2: 196, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(S("line", { x1: 100, y1: 350, x2: 340, y2: 196, stroke: C.grey, "stroke-width": 1, "stroke-dasharray": "4 4", opacity: 0 }, g));
      for (i = 0; i < 14; i++) {
        var t = 0.06 + i * 0.068;
        a.push(S("circle", { cx: 100 + t * 240, cy: 350 - t * 154 + ((i * 37) % 11) - 5, r: 4, fill: C.blue, "fill-opacity": 0.8, opacity: 0 }, g));
      }
      TX(g, 220, 374, "accuracy on modified (y) vs original (x)", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 220, 392, "points hug the diagonal → same skill", { "font-size": 11.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      /* right column probes */
      var rows = [
        ["Corpus search", ["BLEU over 500-char chunks of the corpus finds no", "training question matching the 100 most-voted solved ones"]],
        ["Rewritten problems", ["rephrasing the story or changing the numbers keeps", "accuracy near the diagonal (Fig 5, center)"]],
        ["False positives", ["right answer, flawed reasoning: <5%, 10%, <5%, 15%, 30%", "by MATH level 1-5 — an 8% average (Table 5)"]]
      ];
      for (i = 0; i < 3; i++) {
        a.push(S("rect", { x: 396, y: 150 + i * 86, width: 494, height: 74, rx: 10, fill: C.line, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g));
        TX(g, 416, 174 + i * 86, rows[i][0], { "font-size": 13, fill: C.orange, "font-weight": 700, opacity: 0 });
        TX(g, 416, 196 + i * 86, rows[i][1][0], { "font-size": 11.5, fill: C.sub, opacity: 0 });
        TX(g, 416, 214 + i * 86, rows[i][1][1], { "font-size": 11.5, fill: C.sub, opacity: 0 });
      }
      a.push(S("rect", { x: 150, y: 424, width: 660, height: 30, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 444, "Verdict: gains come from the corpus, not from memorized answers.", { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 5 - benchmarks: PaLM vs Minerva 540B ============ */
  step("On every benchmark Minerva 540B with majority voting dominates the same-size PaLM: MATH 8.8% → 50.3%, GSM8k 56.5% → 78.5%, OCWCourses 7.1% → 30.8%, MMLU-STEM 58.7% → 75.0% (Table 3).",
    "Table 3 · maj1@k vs PaLM 540B", function (g) {
      var a = [], i, j;
      var groups = ["MATH", "GSM8k", "OCWCourses", "MMLU-STEM"];
      var palm = [8.8, 56.5, 7.1, 58.7], min = [50.3, 78.5, 30.8, 75.0];
      TX(g, 480, 128, "PaLM 540B vs Minerva 540B (maj1@k), accuracy %", { "font-size": 15.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      a.push(S("line", { x1: 100, y1: 420, x2: 900, y2: 420, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      for (i = 0; i < 4; i++) {
        var gx = 165 + i * 190;
        for (j = 0; j < 2; j++) {
          var v = j === 0 ? palm[i] : min[i];
          var h = Math.max(v * 2.2, 4), bx = gx - 34 + j * 44;
          a.push(S("rect", { x: bx, y: 420 - h, width: 36, height: h, rx: 3, fill: j === 0 ? C.grey : C.teal, "fill-opacity": j === 0 ? 0.9 : 0.95, opacity: 0 }, g));
          TX(g, bx + 18, 412 - h, (j === 0 ? "" : "") + v + "%", { "font-size": 12.5, "text-anchor": "middle", fill: j === 0 ? C.sub : C.teal, "font-weight": 700, opacity: 0 });
        }
        TX(g, gx, 442, groups[i], { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      }
      TX(g, 120, 168, "grey = PaLM 540B · teal = Minerva 540B maj1@k", { "font-size": 12, fill: C.dim, opacity: 0 });
      TX(g, 120, 190, "For reference: davinci-002 scores 19.1% on MATH; published SOTA was 6.9% MATH / 74.4% GSM8k.", { "font-size": 12, fill: C.dim, opacity: 0 });
      TX(g, 120, 212, "Smaller models gain just as much: Minerva 8B beats PaLM 8B 14.1% vs 1.5% on MATH.", { "font-size": 12, fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 6 - headline numbers ============ */
  step("Headline: Minerva 540B reaches 50.3% MATH, 78.5% GSM8k and 30.8% on undergraduate OCW problems — nearly a third — all from 38.5B tokens of continued pretraining plus sampling and voting.",
    "Tables 3 & 7 · the headline result", function (g) {
      var a = [], i;
      var defs = [
        ["50.3%", "MATH (maj1@k, k=64)", C.teal],
        ["78.5%", "GSM8k (maj1@k)", C.teal],
        ["30.8%", "OCWCourses — nearly 1/3", C.blue],
        ["38.5B", "tokens of technical text", C.orange]
      ];
      for (i = 0; i < 4; i++) {
        var x = 60 + i * 220;
        a.push(S("rect", { x: x, y: 140, width: 200, height: 118, rx: 12, fill: C.line, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g));
        TX(g, x + 100, 192, defs[i][0], { "font-size": 34, "font-weight": 800, "text-anchor": "middle", fill: defs[i][2], opacity: 0 });
        TX(g, x + 100, 232, defs[i][1], { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      a.push(S("rect", { x: 130, y: 296, width: 700, height: 36, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g));
      TX(g, 480, 320, "No fine-tuning · no tools · no verifier — technical pretraining + majority voting.", { "font-size": 14, "text-anchor": "middle", fill: C.teal, "font-weight": 700, opacity: 0 });
      TX(g, 480, 366, "maj5@k goes further: 64.9% MATH and 89.0% GSM8k for 62B (Table 7) — an optimistic bound,", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 386, "since pass@256 = 84.5% on MATH contains ~30% false positives among single-correct samples.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 430, "This paper started the line of work behind today's reasoning models — data is the ceiling.", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Solving Quantitative Reasoning Problems with Language Models", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Aitor Lewkowycz, Anders Andreassen, David Dohan, Ethan Dyer, et al. · Google DeepMind · NeurIPS 2022", { "font-size": 17, fill: C.sub });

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