/* Can LLMs Be an Alternative to Human Evaluations? (Chiang & Lee, ACL 2023, arXiv:2305.01937)
 * Usage: PaperAnim.mount(document.getElementById('stage'));
 * Scenes: the shared prompt, Table 1's verdicts, robustness to prompts/temperature,
 * adversarial news titles, and the cost payoff. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#8b98a5", green: "#3fbf7f"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — one prompt, two judges ============ */
  step("Both judges receive the exact same prompt: instruction, story fragment, question. The human teacher writes a Likert score; davinci replies with a number that the script parses.",
    "The LLM gets the exact instruction, story fragment and question the human annotator got; its numeric answer is parsed.",
    function (g) {
      var F = [];
      function A(el, a, b) { F.push([el, a, b]); return el; }
      A(TX(g, 40, 122, "One evaluation request, two judges", { "font-size": 16, "font-weight": 700, fill: C.orange }), 0, 0.12);
      A(S("rect", { x: 40, y: 134, width: 400, height: 312, rx: 10, fill: "#131a22", stroke: C.line }, g), 0, 0.2);
      A(TX(g, 56, 164, "Instruction", { "font-size": 12, fill: C.dim }), 0.05, 0.2);
      A(TX(g, 56, 186, "Rate the grammaticality of the story", { "font-size": 14, fill: C.sub }), 0.05, 0.2);
      A(TX(g, 56, 206, "fragment from 1 (worst) to 5 (best).", { "font-size": 14, fill: C.sub }), 0.05, 0.2);
      A(TX(g, 56, 240, "Story fragment", { "font-size": 12, fill: C.dim }), 0.08, 0.22);
      A(TX(g, 56, 262, "\u201cThe old lighthouse keeper counted the", { "font-size": 14, fill: C.ink, "font-style": "italic" }), 0.08, 0.22);
      A(TX(g, 56, 282, "ships one last time.\u201d", { "font-size": 14, fill: C.ink, "font-style": "italic" }), 0.08, 0.22);
      A(TX(g, 56, 316, "Question", { "font-size": 12, fill: C.dim }), 0.1, 0.24);
      A(TX(g, 56, 338, "How grammatical is the story fragment?", { "font-size": 14, fill: C.sub }), 0.1, 0.24);
      A(TX(g, 56, 380, "sent verbatim to both judges, 400 stories,", { "font-size": 12, fill: C.dim }), 0.12, 0.26);
      A(TX(g, 56, 398, "three sampled answers per LLM per attribute", { "font-size": 12, fill: C.dim }), 0.12, 0.26);
      A(S("line", { x1: 448, y1: 210, x2: 512, y2: 185, stroke: C.dim, "stroke-width": 2 }, g), 0.25, 0.4);
      A(S("line", { x1: 448, y1: 330, x2: 512, y2: 360, stroke: C.dim, "stroke-width": 2 }, g), 0.25, 0.4);
      A(TX(g, 462, 240, "same prompt", { "font-size": 11, fill: C.dim, "text-anchor": "middle" }), 0.3, 0.45);

      A(S("rect", { x: 520, y: 115, width: 400, height: 150, rx: 10, fill: "#131a22", stroke: C.line }, g), 0.4, 0.55);
      A(TX(g, 536, 143, "Human annotator", { "font-size": 15, "font-weight": 700, fill: C.ink }), 0.4, 0.55);
      A(TX(g, 536, 163, "certified English teacher, hired on UpWork", { "font-size": 12, fill: C.dim }), 0.42, 0.57);
      var circles = [], nums = [];
      for (var i = 0; i < 5; i++) {
        var cx = 560 + i * 70, on = i === 3;
        circles.push(A(S("circle", { cx: cx, cy: 212, r: 17, fill: on ? C.teal : "#1a222c", stroke: on ? C.teal : C.line, "stroke-width": 1.5 }, g), 0.5 + i * 0.04, 0.6 + i * 0.04));
        nums.push(A(TX(g, cx, 217, String(i + 1), { "font-size": 13, "font-weight": 700, fill: on ? "#082620" : C.sub, "text-anchor": "middle" }), 0.5 + i * 0.04, 0.6 + i * 0.04));
      }
      A(TX(g, 536, 252, "Likert score for grammaticality", { "font-size": 12, fill: C.dim }), 0.62, 0.72);
      A(TX(g, 862, 219, "\u2192 4", { "font-size": 20, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }), 0.72, 0.8);

      A(S("rect", { x: 520, y: 290, width: 400, height: 156, rx: 10, fill: "#131a22", stroke: C.line }, g), 0.7, 0.82);
      A(TX(g, 536, 318, "LLM judge \u2014 text-davinci-003", { "font-size": 15, "font-weight": 700, fill: C.ink }), 0.7, 0.82);
      A(TX(g, 536, 338, "same prompt via API; majority of 3 samples", { "font-size": 12, fill: C.dim }), 0.72, 0.84);
      A(S("rect", { x: 536, y: 354, width: 120, height: 42, rx: 8, fill: "#10151c", stroke: C.line }, g), 0.78, 0.88);
      A(TX(g, 556, 382, "> 4", { "font-size": 18, fill: C.ink }), 0.8, 0.9);
      A(TX(g, 690, 370, "answer parsed", { "font-size": 12, fill: C.dim }), 0.82, 0.92);
      A(TX(g, 690, 396, "\u2192 4", { "font-size": 22, "font-weight": 800, fill: C.teal }), 0.86, 0.96);
      A(TX(g, 536, 430, "mean over 3 sampled answers = the score in Table 1", { "font-size": 12, fill: C.dim }), 0.9, 1);

      return {
        update: function (t) {
          for (var j = 0; j < F.length; j++) F[j][0].setAttribute("opacity", ease(seg(t, F[j][1], F[j][2])));
        }
      };
    });

  /* ============ scene 2 — Table 1: who reproduces the verdict? ============ */
  step("Table 1 in miniature: T0 and curie fail to keep human-written stories above GPT-2's, while davinci and ChatGPT pass on all four attributes with significant gaps.",
    "Cells = mean Likert, human-written / GPT-2-written. Only davinci and ChatGPT favor human stories on all four attributes.",
    function (g) {
      var F = [];
      function A(el, a, b) { F.push([el, a, b]); return el; }
      var ATTRS = ["Grammaticality", "Cohesiveness", "Likability", "Relevance"];
      var AX = [280, 440, 600, 755], VX = 870;
      var EVALS = [
        { name: "Human teachers", cells: [["3.76", "3.56", 1], ["4.29", "3.19", 1], ["3.78", "2.59", 1], ["3.35", "2.38", 1]], verdict: "gold standard", vc: C.gray },
        { name: "T0", cells: [["2.55", "2.44", 1], ["2.98", "3.02", -1], ["3.18", "3.00", 1], ["2.93", "2.82", 1]], verdict: "\u2717 n.s.", vc: C.red },
        { name: "curie", cells: [["3.19", "3.23", -1], ["2.82", "2.82", 0], ["2.85", "2.86", -1], ["3.06", "3.01", 1]], verdict: "\u2717 fails", vc: C.red },
        { name: "davinci", cells: [["4.22", "4.07", 1], ["4.54", "4.26", 1], ["3.99", "3.84", 1], ["4.40", "4.02", 1]], verdict: "\u2713 passes", vc: C.green },
        { name: "ChatGPT", cells: [["3.83", "2.98", 1], ["3.55", "2.48", 1], ["2.44", "1.59", 1], ["3.29", "2.02", 1]], verdict: "\u2713 passes", vc: C.green }
      ];
      A(TX(g, 40, 122, "Table 1 \u00b7 mean Likert score per evaluator", { "font-size": 16, "font-weight": 700, fill: C.orange }), 0, 0.12);
      A(TX(g, 40, 148, "cell = mean Likert, human-written vs GPT-2-written \u00b7 teal = human higher \u00b7 \u2713 = gap significant (Welch's t-test, p < 0.05)", { "font-size": 12.5, fill: C.dim }), 0.02, 0.14);
      for (var k = 0; k < 4; k++) A(TX(g, AX[k], 184, ATTRS[k], { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle" }), 0.05, 0.17);
      A(TX(g, VX, 184, "verdict", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle" }), 0.05, 0.17);
      A(S("line", { x1: 40, y1: 196, x2: 920, y2: 196, stroke: C.line }, g), 0.08, 0.18);

      for (var i = 0; i < EVALS.length; i++) {
        var y = 230 + i * 48, e = EVALS[i], a0 = 0.15 + i * 0.13;
        A(TX(g, 40, y, e.name, { "font-size": 14.5, "font-weight": 700, fill: C.ink }), a0, a0 + 0.12);
        for (var c = 0; c < 4; c++) {
          var s = e.cells[c][2];
          var txt = s === 0 ? e.cells[c][0] + " = " + e.cells[c][1] : e.cells[c][0] + (s > 0 ? " > " : " < ") + e.cells[c][1];
          A(TX(g, AX[c], y, txt, { "font-size": 14, fill: s > 0 ? C.teal : s < 0 ? C.red : C.gray, "text-anchor": "middle" }), a0 + c * 0.02, a0 + 0.12 + c * 0.02);
        }
        A(TX(g, VX, y, e.verdict, { "font-size": 13, "font-weight": 700, fill: e.vc, "text-anchor": "middle" }), a0 + 0.08, a0 + 0.2);
        A(S("line", { x1: 40, y1: y + 15, x2: 920, y2: y + 15, stroke: "#1b232d" }, g), a0, a0 + 0.12);
      }
      A(TX(g, 40, 476, "T0 and curie: gaps not significant, or GPT-2 stories score higher \u2014 they cannot replace the teachers.", { "font-size": 13, fill: C.dim }), 0.85, 1);

      return {
        update: function (t) {
          for (var j = 0; j < F.length; j++) F[j][0].setAttribute("opacity", ease(seg(t, F[j][1], F[j][2])));
        }
      };
    });

  /* ============ scene 3 — robustness to prompts & temperature ============ */
  step("Robustness check on cohesiveness: personas, explanations, and temperatures from 1.0 to 0 barely move davinci's scores — the ranking never flips.",
    "Cohesiveness across prompt tweaks and T=1.0\u21920: shifts stay small and the human-written line stays on top.",
    function (g) {
      var F = [];
      function A(el, a, b) { F.push([el, a, b]); return el; }
      var xs = [160, 296, 432, 568, 704, 840];
      var labs = ["Original", "+persona", "+explain", "T=0.7", "T=0.3", "T=0"];
      var dav = [4.54, 4.60, 4.61, 4.52, 4.48, 4.49];
      var g2 = [4.26, 4.27, 4.32, 4.23, 4.14, 4.09];
      function yy(v) { return 420 - (v - 4.05) * (250 / 0.6); }

      A(TX(g, 40, 122, "Robustness: does the prompt or temperature break the judge?", { "font-size": 16, "font-weight": 700, fill: C.orange }), 0, 0.12);
      A(TX(g, 40, 146, "cohesiveness scored by text-davinci-003 \u2014 davinci is the evaluator in every setting; only the prompt or sampling temperature changes.", { "font-size": 12.5, fill: C.dim }), 0.02, 0.14);

      for (var v = 4.1; v <= 4.61; v += 0.1) {
        A(S("line", { x1: 120, y1: yy(v), x2: 900, y2: yy(v), stroke: "#1b232d" }, g), 0.05, 0.18);
        A(TX(g, 110, yy(v) + 4, v.toFixed(1), { "font-size": 11, fill: C.dim, "text-anchor": "end" }), 0.05, 0.18);
      }
      A(S("line", { x1: 120, y1: 165, x2: 120, y2: 420, stroke: C.line }, g), 0.05, 0.18);
      A(S("line", { x1: 120, y1: 420, x2: 900, y2: 420, stroke: C.line }, g), 0.05, 0.18);
      A(S("line", { x1: 560, y1: 168, x2: 590, y2: 168, stroke: C.teal, "stroke-width": 3 }, g), 0.08, 0.2);
      A(TX(g, 598, 172, "human-written stories", { "font-size": 12, fill: C.sub }), 0.08, 0.2);
      A(S("line", { x1: 762, y1: 168, x2: 792, y2: 168, stroke: C.gray, "stroke-width": 3 }, g), 0.08, 0.2);
      A(TX(g, 800, 172, "GPT-2-written", { "font-size": 12, fill: C.sub }), 0.08, 0.2);
      for (var i = 0; i < 6; i++) A(TX(g, xs[i], 446, labs[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), 0.1 + i * 0.02, 0.22 + i * 0.02);

      function pts(vals) { var s = []; for (var i = 0; i < 6; i++) s.push(xs[i] + "," + yy(vals[i]).toFixed(1)); return s.join(" "); }
      function plen(vals) { var L = 0; for (var i = 1; i < 6; i++) { var dx = xs[i] - xs[i - 1], dy = yy(vals[i]) - yy(vals[i - 1]); L += Math.sqrt(dx * dx + dy * dy); } return L; }
      var plD = S("polyline", { points: pts(dav), fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var plG = S("polyline", { points: pts(g2), fill: "none", stroke: C.gray, "stroke-width": 2.5 }, g);
      var LD = plen(dav), LG = plen(g2);
      plD.setAttribute("stroke-dasharray", LD); plG.setAttribute("stroke-dasharray", LG);

      var dots = [];
      for (i = 0; i < 6; i++) {
        dots.push(A(S("circle", { cx: xs[i], cy: yy(dav[i]), r: 4.5, fill: C.teal }, g), 0.72, 0.84));
        dots.push(A(S("circle", { cx: xs[i], cy: yy(g2[i]), r: 4, fill: C.gray }, g), 0.72, 0.84));
        dots.push(A(TX(g, xs[i], yy(dav[i]) - 12, dav[i].toFixed(2), { "font-size": 11.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }), 0.72, 0.84));
        dots.push(A(TX(g, xs[i], yy(g2[i]) + 22, g2[i].toFixed(2), { "font-size": 11.5, fill: C.gray, "text-anchor": "middle" }), 0.72, 0.84));
      }
      A(TX(g, 510, 478, "prompt tweaks and temperature barely move the scores \u2014 and the human-written line never drops below GPT-2's.", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" }), 0.86, 1);

      return {
        update: function (t) {
          for (var j = 0; j < F.length; j++) F[j][0].setAttribute("opacity", ease(seg(t, F[j][1], F[j][2])));
          var p = ease(seg(t, 0.18, 0.75));
          plD.setAttribute("stroke-dashoffset", (LD * (1 - p)).toFixed(1));
          plG.setAttribute("stroke-dashoffset", (LG * (1 - p)).toFixed(1));
        }
      };
    });

  /* ============ scene 4 — adversarial news titles ============ */
  step("Sanity check plus three text attacks: ChatGPT gives identical titles a perfect 5.00 but drops attacked titles to about 2.1-2.5, with the mild BAE paraphrase in between.",
    "ChatGPT scores attacked titles far below benign, and ranks BAE above Textfooler and PWWS \u2014 matching the teachers.",
    function (g) {
      var F = [];
      function A(el, a, b) { F.push([el, a, b]); return el; }
      var vals = [5.00, 2.12, 2.42, 3.71];
      var cols = [C.teal, C.red, C.orange, C.blue];
      var labs = ["Benign\u2020", "Textfooler", "PWWS", "BAE"];
      var subs = ["identical titles", "word swap", "char swap", "BERT paraphrase"];
      var cx = [190, 390, 590, 790];

      A(TX(g, 40, 122, "Adversarial news titles: does ChatGPT get fooled?", { "font-size": 16, "font-weight": 700, fill: C.orange }), 0, 0.12);
      A(TX(g, 40, 146, "ChatGPT's fluency ratings for attacked vs benign titles (AG-News headlines; 100 title pairs per attack).", { "font-size": 12.5, fill: C.dim }), 0.02, 0.14);

      for (var v = 1; v <= 5; v++) {
        A(S("line", { x1: 100, y1: 430 - v * 50, x2: 900, y2: 430 - v * 50, stroke: "#1b232d" }, g), 0.05, 0.18);
        A(TX(g, 92, 434 - v * 50, String(v), { "font-size": 11, fill: C.dim, "text-anchor": "end" }), 0.05, 0.18);
      }
      A(S("line", { x1: 100, y1: 430, x2: 900, y2: 430, stroke: C.line }, g), 0.05, 0.18);

      var bars = [], vls = [];
      for (var i = 0; i < 4; i++) {
        bars.push(S("rect", { x: cx[i] - 60, y: 430, width: 120, height: 0, rx: 4, fill: cols[i] }, g));
        vls.push(A(TX(g, cx[i], 420, vals[i].toFixed(2), { "font-size": 16, "font-weight": 800, fill: cols[i], "text-anchor": "middle" }), 0.3 + i * 0.13, 0.5 + i * 0.13));
        A(TX(g, cx[i], 456, labs[i], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.12 + i * 0.13, 0.26 + i * 0.13);
        A(TX(g, cx[i], 474, subs[i], { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" }), 0.12 + i * 0.13, 0.26 + i * 0.13);
      }

      return {
        update: function (t) {
          for (var j = 0; j < F.length; j++) F[j][0].setAttribute("opacity", ease(seg(t, F[j][1], F[j][2])));
          for (var i = 0; i < 4; i++) {
            var p = ease(seg(t, 0.18 + i * 0.13, 0.58 + i * 0.13));
            var h = (vals[i] / 5) * 250 * p;
            bars[i].setAttribute("height", h.toFixed(1));
            bars[i].setAttribute("y", (430 - h).toFixed(1));
            vls[i].setAttribute("y", (420 - h).toFixed(1));
          }
        }
      };
    });

  /* ============ scene 5 — the payoff ============ */
  step("The payoff: LLM evaluation costs under US$5 and hours, versus US$140 and a week for humans — use it during development, and keep humans for the final call.",
    "Under US$5 and hours vs US$140 and over a week - with no human exposure to objectionable content.",
    function (g) {
      var F = [];
      function A(el, a, b) { F.push([el, a, b]); return el; }
      A(TX(g, 40, 122, "The payoff", { "font-size": 16, "font-weight": 700, fill: C.orange }), 0, 0.1);

      A(S("rect", { x: 60, y: 150, width: 390, height: 196, rx: 12, fill: "#131a22", stroke: C.line }, g), 0.05, 0.25);
      A(TX(g, 82, 184, "HUMAN EVALUATION", { "font-size": 16, "font-weight": 800, fill: C.ink }), 0.1, 0.28);
      A(TX(g, 82, 218, "US$140 per 200 stories", { "font-size": 14.5, fill: C.sub }), 0.12, 0.3);
      A(TX(g, 82, 246, "over a week of annotation work", { "font-size": 14.5, fill: C.sub }), 0.16, 0.34);
      A(TX(g, 82, 274, "annotators read objectionable content", { "font-size": 14.5, fill: C.sub }), 0.2, 0.38);
      A(TX(g, 82, 302, "still the gold standard for the final call", { "font-size": 14.5, fill: C.gray }), 0.24, 0.42);

      A(S("rect", { x: 510, y: 150, width: 390, height: 196, rx: 12, fill: "#131a22", stroke: "#2b4a41" }, g), 0.2, 0.4);
      A(TX(g, 532, 184, "LLM EVALUATION", { "font-size": 16, "font-weight": 800, fill: C.teal }), 0.25, 0.43);
      A(TX(g, 532, 218, "under US$5 per 200 stories", { "font-size": 14.5, fill: C.sub }), 0.27, 0.45);
      A(TX(g, 532, 246, "a few hours instead of over a week", { "font-size": 14.5, fill: C.sub }), 0.31, 0.49);
      A(TX(g, 532, 274, "reproducible: model + seed + settings", { "font-size": 14.5, fill: C.sub }), 0.35, 0.53);
      A(TX(g, 532, 302, "no human exposure to the content", { "font-size": 14.5, fill: C.sub }), 0.39, 0.57);

      A(TX(g, 480, 404, "Use both: LLM evaluation while developing,", { "font-size": 25, "font-weight": 800, fill: C.ink, "text-anchor": "middle" }), 0.55, 0.78);
      A(TX(g, 480, 440, "human evaluation before deployment.", { "font-size": 25, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }), 0.62, 0.85);
      A(TX(g, 480, 474, "LLM judges can be a cheap, fast, reproducible proxy — once validated against humans on your task.", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" }), 0.8, 1);

      return {
        update: function (t) {
          for (var j = 0; j < F.length; j++) F[j][0].setAttribute("opacity", ease(seg(t, F[j][1], F[j][2])));
        }
      };
    });

  /* ================= mount / controls ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Can LLMs Replace Human Evaluators?", { "font-size": 29, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chiang & Lee \u00b7 ACL 2023 \u00b7 story-quality ratings + adversarial news titles", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: s.build(g), s: s };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;";
    ctl.innerHTML =
      "<style>.pwa-ctl button{min-height:44px;padding:8px 16px;border-radius:9px;border:1px solid #2b3644;background:#1a222c;color:#dbe4ee;font-size:15px;cursor:pointer;}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;border-color:#3b82f6;color:#fff;}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;border-color:#2dd4bf;color:#082620;font-weight:700;}</style>" +
      "<button type='button' data-a='prev'>\u2039 Prev</button>" +
      "<button type='button' class='pwa-play' data-a='play'>\u25b6 Play</button>" +
      "<button type='button' data-a='next'>Next \u203a</button>" +
      "<div data-r='cap' style='flex:1 1 320px;font-size:15px;color:#c6d0da;min-width:220px;'></div>" +
      "<div data-r='ind' style='font-size:14px;color:#7d8a97;white-space:nowrap;'></div>";
    root.appendChild(ctl);
    var capTx = ctl.querySelector("[data-r=cap]");
    var indTx = ctl.querySelector("[data-r=ind]");
    var bPlay = ctl.querySelector("[data-a=play]");

    var idx = 0, t = 0, playing = false, last = 0, raf = 0;
    var m = /[?&]step=(\d+)/.exec(location.search);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, STEPS.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      var i;
      for (i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].s.footer;
      capTx.textContent = scenes[idx].s.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      bPlay.textContent = playing ? "\u275a\u275a Pause" : "\u25b6 Play";
    }
    function tick(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % STEPS.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);

    ctl.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (!a) return;
      if (a === "prev") { idx = (idx - 1 + STEPS.length) % STEPS.length; t = 1; }
      else if (a === "next") { idx = (idx + 1) % STEPS.length; t = 1; }
      else { playing = !playing; if (playing && t >= 1) t = 0; last = 0; }
      render();
    });

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.parentNode && root.parentNode.removeChild(root);
    };
    render();
  }

  window.PaperAnim = { mount: mount };
})();