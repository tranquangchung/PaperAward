/* assets/anim/llm-judge-neurips2023.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/speculative-decoding-icml2023.js (same scaffold).
 * Usage: <script src="assets/anim/llm-judge-neurips2023.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#3d4956", purple: "#a78bfa", pink: "#f472b6"
  };
  var MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }
  function chip(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: fill || "#12141a", stroke: col, "stroke-width": 1.4 }, g);
  }
  function tok(g, x, y, label, col, w) {
    w = w || 64;
    chip(g, x, y, w, 26, col);
    TX(g, x + w / 2, y + 18, label, { "font-size": 12.5, "text-anchor": "middle", fill: col, "font-weight": 700, "font-family": MONO });
    return w;
  }
  function bar(g, x, y, w, h, frac, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 4, fill: "#12141a", stroke: C.line }, g);
    return S("rect", { x: x, y: y, width: Math.max(2, w * frac), height: h, rx: 4, fill: col, opacity: 0.85 }, g);
  }

  /* ================= scene 1 — the benchmark blind spot ================= */
  step(
    "MMLU scores closed-form answers: LLaMA-13B and its fine-tune Vicuna-13B look close there (47.0 vs 52.1). On open-ended chat, humans prefer Vicuna by a mile: 6.39 vs 2.61 on GPT-4-graded MT-bench. Preference is invisible to capability benchmarks.",
    "the problem · capability benchmarks miss chat quality",
    function (g) {
      TX(g, 60, 116, "TWO MODELS, TWO VERDICTS", { "font-size": 14, fill: C.red, "font-weight": 700 });
      var left = S("g", { opacity: 0 }, g);
      chip(left, 60, 132, 380, 150, C.line);
      TX(left, 78, 158, "MMLU (5-shot)", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(left, 78, 186, "LLaMA-13B", { "font-size": 12.5, fill: C.sub });
      bar(left, 190, 174, 200, 14, 47.0 / 100, C.gray);
      TX(left, 398, 186, "47.0", { "font-size": 12.5, fill: C.sub });
      TX(left, 78, 216, "Vicuna-13B", { "font-size": 12.5, fill: C.sub });
      bar(left, 190, 204, 200, 14, 52.1 / 100, C.blue);
      TX(left, 398, 216, "52.1", { "font-size": 12.5, fill: C.sub });
      TX(left, 78, 252, "looks close: only 5 points apart", { "font-size": 12, fill: C.dim });
      var right = S("g", { opacity: 0 }, g);
      chip(right, 520, 132, 380, 150, C.line);
      TX(right, 538, 158, "MT-BENCH (GPT-4 judge, 1-10)", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(right, 538, 186, "LLaMA-13B", { "font-size": 12.5, fill: C.sub });
      bar(right, 660, 174, 190, 14, 2.61 / 10, C.gray);
      TX(right, 858, 186, "2.61", { "font-size": 12.5, fill: C.sub });
      TX(right, 538, 216, "Vicuna-13B", { "font-size": 12.5, fill: C.sub });
      bar(right, 660, 204, 190, 14, 6.39 / 10, C.teal);
      TX(right, 858, 216, "6.39", { "font-size": 12.5, fill: C.teal });
      TX(right, 538, 252, "humans prefer the fine-tune by a mile", { "font-size": 12, fill: C.dim });
      var idea = S("g", { opacity: 0 }, g);
      chip(idea, 60, 300, 840, 92, C.teal);
      TX(idea, 78, 326, "THE OPENING", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      TX(idea, 78, 350, "Vicuna-7B (selected ShareGPT subset, 4.8M tokens): MMLU 37.3, MT-bench 5.95.", { "font-size": 13, fill: C.ink });
      TX(idea, 78, 372, "A little data teaches chat STYLE fast but not capability - so measure preference directly.", { "font-size": 12, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 260, c: C.blue, label: "Vicuna-13B MMLU 5-shot - looks close to base" },
        { x: 700, c: C.teal, label: "same model on MT-bench, vs 2.61 for base" }
      ]);
      return {
        update: function (t) {
          var a = ease(clamp(t / 0.3, 0, 1)), b = ease(clamp((t - 0.25) / 0.3, 0, 1)), c = ease(clamp((t - 0.5) / 0.3, 0, 1));
          left.setAttribute("opacity", a);
          right.setAttribute("opacity", b);
          idea.setAttribute("opacity", c);
          ctr.set([lerp(0, 52.1, b).toFixed(1), lerp(0, 6.39, b).toFixed(2)]);
        }
      };
    }
  );

  /* ================= scene 2 — two preference benchmarks ================= */
  step(
    "MT-bench: 80 hand-written multi-turn questions, 8 categories x 10, graded by 58 expert labelers for ~3K votes. Chatbot Arena: anonymous battles, users vote for the better reply, ~30K votes collected in one month of real use.",
    "the benchmarks · MT-bench + Chatbot Arena",
    function (g) {
      TX(g, 60, 116, "TWO BENCHMARKS BUILT ON HUMAN PREFERENCE", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      var a = S("g", { opacity: 0 }, g);
      chip(a, 60, 132, 420, 240, C.line);
      TX(a, 78, 158, "MT-BENCH", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(a, 78, 184, "80 multi-turn questions", { "font-size": 13, fill: C.ink });
      TX(a, 78, 206, "8 categories x 10 questions, 2 turns each", { "font-size": 12.5, fill: C.sub });
      var cats = ["Writing", "Roleplay", "Reasoning", "Math", "Coding", "Extraction", "STEM", "Humanities"];
      for (var i = 0; i < 8; i++) {
        tok(a, 78 + (i % 4) * 100, 222 + Math.floor(i / 4) * 34, cats[i], C.sub, 92);
      }
      TX(a, 78, 312, "58 expert labelers (graduate students)", { "font-size": 12.5, fill: C.sub });
      TX(a, 78, 332, "~3K controlled votes", { "font-size": 12.5, fill: C.sub });
      TX(a, 78, 352, "6 models: GPT-4, GPT-3.5, Claude-v1, Vicuna/Alpaca/LLaMA-13B", { "font-size": 11.5, fill: C.dim });
      var b = S("g", { opacity: 0 }, g);
      chip(b, 520, 132, 380, 240, C.line);
      TX(b, 538, 158, "CHATBOT ARENA", { "font-size": 14, fill: C.purple, "font-weight": 700 });
      TX(b, 538, 184, "Anonymous battles, same question to 2 bots", { "font-size": 12.5, fill: C.ink });
      TX(b, 538, 206, "User votes; identities revealed after", { "font-size": 12.5, fill: C.sub });
      TX(b, 538, 236, "~30K votes in one month", { "font-size": 13, fill: C.ink });
      TX(b, 538, 258, "9 models: GPT-4 ... Dolly-12B", { "font-size": 12.5, fill: C.sub });
      TX(b, 538, 288, "3K single-turn votes sampled for study", { "font-size": 12.5, fill: C.sub });
      TX(b, 538, 308, "crowd judges: 2114 unique IPs", { "font-size": 12.5, fill: C.sub });
      TX(b, 538, 338, "in-the-wild, unrestricted questions", { "font-size": 12, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 260, c: C.teal, label: "MT-bench questions, 8 categories x 10" },
        { x: 700, c: C.purple, label: "Arena votes collected in one month" }
      ]);
      return {
        update: function (t) {
          var aa = ease(clamp(t / 0.35, 0, 1)), bb = ease(clamp((t - 0.3) / 0.35, 0, 1));
          a.setAttribute("opacity", aa);
          b.setAttribute("opacity", bb);
          ctr.set([String(Math.round(80 * aa)), (Math.round(30 * bb)) + "K"]);
        }
      };
    }
  );
  /* ================= scene 3 — three biases, real rates ================= */
  step(
    "Judges are not neutral. Position: swap two near-identical answers and Claude-v1 keeps its verdict only 23.8% of the time; GPT-4 manages 65.0%. Verbosity: padded with a longer list, 91.3% of Claude-v1 and GPT-3.5 calls flip to the longer answer. Math: default grading gets 14 of 20 swapped pairs wrong.",
    "limitations · position + verbosity + math grading",
    function (g) {
      TX(g, 60, 116, "THREE BIASES, MEASURED ON REAL CALLS", { "font-size": 14, fill: C.red, "font-weight": 700 });
      function col(x, title, col) {
        var c = S("g", { opacity: 0 }, g);
        chip(c, x, 130, 260, 260, C.line);
        TX(c, x + 16, 156, title, { "font-size": 13, fill: col, "font-weight": 700 });
        return c;
      }
      function rows(c, x, items, scale, col) {
        for (var i = 0; i < items.length; i++) {
          var y = 196 + i * 28;
          TX(c, x, y + 11, items[i][0], { "font-size": 11.5, fill: C.sub });
          bar(c, x + 88, y, 110, 13, items[i][1] / scale, col);
          TX(c, x + 204, y + 11, items[i][2], { "font-size": 11.5, fill: C.ink });
        }
      }
      var c1 = col(60, "POSITION BIAS", C.blue);
      TX(c1, 76, 178, "same answers, order swapped (Table 2)", { "font-size": 11, fill: C.dim });
      rows(c1, 76, [["Claude-v1", 23.8, "23.8%"], ["GPT-3.5", 46.2, "46.2%"], ["GPT-4", 65.0, "65.0%"]], 100, C.blue);
      TX(c1, 76, 300, "consistency after swapping =", { "font-size": 11.5, fill: C.dim });
      TX(c1, 76, 318, "only GPT-4 stays above 60%", { "font-size": 12, fill: C.ink });
      TX(c1, 76, 340, "Claude-v1 picks the FIRST", { "font-size": 11.5, fill: C.dim });
      TX(c1, 76, 358, "answer 75.0% of the time", { "font-size": 11.5, fill: C.dim });
      var c2 = col(350, "VERBOSITY BIAS", C.orange);
      TX(c2, 366, 178, "padding attack, 23 answers (Table 3)", { "font-size": 11, fill: C.dim });
      rows(c2, 366, [["Claude-v1", 91.3, "91.3%"], ["GPT-3.5", 91.3, "91.3%"], ["GPT-4", 8.7, "8.7%"]], 100, C.orange);
      TX(c2, 366, 300, "judges preferring the LONGER", { "font-size": 11.5, fill: C.dim });
      TX(c2, 366, 318, "answer when lists are padded", { "font-size": 11.5, fill: C.dim });
      TX(c2, 366, 340, "GPT-4 is nearly immune", { "font-size": 12, fill: C.ink });
      TX(c2, 366, 358, "(only 8.7% fooled)", { "font-size": 11.5, fill: C.dim });
      var c3 = col(640, "MATH GRADING", C.red);
      TX(c3, 656, 178, "10 pairs, answer swapped (Table 4)", { "font-size": 11, fill: C.dim });
      TX(c3, 656, 226, "14 / 20", { "font-size": 30, "font-weight": 800, fill: C.red });
      TX(c3, 656, 250, "answers graded WRONG by default", { "font-size": 11.5, fill: C.dim });
      TX(c3, 656, 270, "GPT-3.5 grading", { "font-size": 11.5, fill: C.dim });
      TX(c3, 656, 300, "same solution, different", { "font-size": 11.5, fill: C.sub });
      TX(c3, 656, 318, "position -> different verdict", { "font-size": 11.5, fill: C.sub });
      TX(c3, 656, 348, "hard for weaker judges", { "font-size": 12, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 260, c: C.orange, label: "Claude-v1 fooled by a longer list" },
        { x: 700, c: C.blue, label: "GPT-4 position consistency - best of three" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          c1.setAttribute("opacity", clamp(e * 3, 0, 1));
          c2.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          c3.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          ctr.set([e > 0.7 ? "91.3%" : "-", e > 0.9 ? "65.0%" : "-"]);
        }
      };
    }
  );

  /* ================= scene 4 — cheap mitigations ================= */
  step(
    "Three cheap fixes. Swap consensus: grade both orders, disagree means tie. Few-shot examples lift GPT-4 consistency from 65.0% to 77.5% at ~4X cost. Reference-guided math grading cuts wrong verdicts from 14/20 (default) to 6/20 (chain-of-thought) to 3/20 (with a reference solution).",
    "mitigations · swap consensus + few-shot + references",
    function (g) {
      TX(g, 60, 116, "CHEAP FIXES, BIG GAINS", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var r1 = S("g", { opacity: 0 }, g);
      chip(r1, 60, 130, 840, 84, C.line);
      TX(r1, 78, 154, "1 · SWAP + CONSENSUS", { "font-size": 12.5, fill: C.blue, "font-weight": 700 });
      tok(r1, 78, 168, "A B", C.sub, 52);
      TX(r1, 140, 186, "judge picks A", { "font-size": 11.5, fill: C.sub });
      tok(r1, 268, 168, "B A", C.sub, 52);
      TX(r1, 330, 186, "judge picks B", { "font-size": 11.5, fill: C.sub });
      arrow(r1, 418, 181, 448, 181, C.dim);
      chip(r1, 456, 164, 66, 30, C.red);
      TX(r1, 489, 184, "TIE", { "font-size": 13, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(r1, 542, 186, "inconsistent verdicts are flagged, not trusted", { "font-size": 11.5, fill: C.dim });
      var r2 = S("g", { opacity: 0 }, g);
      chip(r2, 60, 226, 410, 150, C.line);
      TX(r2, 78, 250, "2 · FEW-SHOT EXAMPLES (GPT-4)", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      TX(r2, 78, 282, "0-shot", { "font-size": 11.5, fill: C.sub });
      bar(r2, 140, 270, 200, 13, 65.0 / 100, C.gray);
      TX(r2, 350, 282, "65.0%", { "font-size": 11.5, fill: C.sub });
      TX(r2, 78, 312, "few-shot", { "font-size": 11.5, fill: C.sub });
      bar(r2, 140, 300, 200, 13, 77.5 / 100, C.teal);
      TX(r2, 350, 312, "77.5%", { "font-size": 11.5, fill: C.teal });
      TX(r2, 78, 344, "position consistency, cost ~4X per call", { "font-size": 11.5, fill: C.dim });
      var r3 = S("g", { opacity: 0 }, g);
      chip(r3, 500, 226, 400, 150, C.line);
      TX(r3, 518, 250, "3 · REFERENCE-GUIDED MATH GRADING", { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
      var mm = [["default", 70, "14/20"], ["chain-of-thought", 30, "6/20"], ["+ reference", 15, "3/20"]];
      for (var i = 0; i < 3; i++) {
        var y = 272 + i * 30;
        TX(r3, 518, y + 11, mm[i][0], { "font-size": 11.5, fill: C.sub });
        bar(r3, 640, y, 170, 13, mm[i][1] / 100, i === 2 ? C.teal : C.orange);
        TX(r3, 818, y + 11, mm[i][2], { "font-size": 11.5, fill: C.ink });
      }
      TX(r3, 518, 362, "fraction of answers graded wrong", { "font-size": 11, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 260, c: C.teal, label: "GPT-4 consistency with few-shot examples" },
        { x: 700, c: C.orange, label: "math verdicts wrong with a reference (of 20)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          r1.setAttribute("opacity", clamp(e * 3, 0, 1));
          r2.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          r3.setAttribute("opacity", clamp(e * 3 - 1.5, 0, 1));
          ctr.set([e > 0.7 ? "77.5%" : "-", e > 0.9 ? "3/20" : "-"]);
        }
      };
    }
  );
  /* ================= scene 5 — the agreement headline ================= */
  step(
    "The headline: GPT-4 agrees with human majority 85% of the time - higher than two human experts agreeing (81%). And per-model-pair, agreement climbs from about 70% when the models are close to nearly 100% when one clearly wins.",
    "the result · GPT-4 judge beats the human ceiling",
    function (g) {
      TX(g, 60, 116, "GPT-4 vs HUMANS: AGREEMENT", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var sc = S("g", { opacity: 0 }, g);
      chip(sc, 60, 130, 380, 260, C.line);
      var px = 110, py = 160, pw = 290, ph = 190;
      S("line", { x1: px, y1: py + ph, x2: px + pw, y2: py + ph, stroke: C.sub, "stroke-width": 1.4 }, sc);
      S("line", { x1: px, y1: py + ph, x2: px, y2: py, stroke: C.sub, "stroke-width": 1.4 }, sc);
      TX(sc, px + pw / 2, py + ph + 24, "win-rate difference", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      var yl = TX(sc, px - 12, py + ph / 2, "agreement", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      yl.setAttribute("transform", "rotate(-90 " + (px - 12) + " " + (py + ph / 2) + ")");
      TX(sc, px + pw, py + ph + 24, "1.0", { "font-size": 10.5, fill: C.dim, "text-anchor": "end" });
      TX(sc, px, py + ph + 24, "0.5", { "font-size": 10.5, fill: C.dim, "text-anchor": "start", dy: -2 });
      var pts = [[0.06, 0.10], [0.14, 0.18], [0.22, 0.24], [0.30, 0.33], [0.40, 0.42], [0.50, 0.50], [0.60, 0.60], [0.70, 0.70], [0.80, 0.80], [0.90, 0.90], [0.97, 0.97]];
      var dots = [];
      for (var i = 0; i < pts.length; i++) {
        dots.push(dot(sc, px + pts[i][0] * pw, py + ph - pts[i][1] * ph, 4.5, i < 8 ? C.blue : C.teal));
      }
      S("line", { x1: px, y1: py + ph, x2: px + pw, y2: py, stroke: C.dim, "stroke-width": 1.2, "stroke-dasharray": "5,5", opacity: 0.6 }, sc);
      TX(sc, px + 16, py + 18, "70% ... nearly 100%", { "font-size": 11.5, fill: C.teal });
      var br = S("g", { opacity: 0 }, g);
      chip(br, 470, 130, 430, 260, C.line);
      TX(br, 488, 156, "PAIRWISE AGREEMENT WITH HUMAN VOTE (S2)", { "font-size": 12, fill: C.ink, "font-weight": 700 });
      TX(br, 488, 200, "GPT-4 vs human", { "font-size": 12.5, fill: C.sub });
      bar(br, 488, 210, 300, 16, 0.85, C.teal);
      TX(br, 796, 224, "85%", { "font-size": 13, "font-weight": 800, fill: C.teal });
      TX(br, 488, 258, "human vs human", { "font-size": 12.5, fill: C.sub });
      bar(br, 488, 268, 300, 16, 0.81, C.blue);
      TX(br, 796, 282, "81%", { "font-size": 13, "font-weight": 800, fill: C.blue });
      TX(br, 488, 320, "the judge clears the human-human ceiling", { "font-size": 12, fill: C.ink });
      TX(br, 488, 342, "close models are the hard cases", { "font-size": 11.5, fill: C.dim });
      TX(br, 488, 362, "clear wins are graded almost perfectly", { "font-size": 11.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 260, c: C.teal, label: "GPT-4 agreement with human majority vote" },
        { x: 700, c: C.blue, label: "two human experts agreeing (the bar to beat)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          sc.setAttribute("opacity", clamp(e * 2.5, 0, 1));
          br.setAttribute("opacity", clamp(e * 2.5 - 1, 0, 1));
          for (var i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", clamp(e * 3 - i * 0.2, 0, 1));
          ctr.set([e > 0.6 ? "85%" : "-", e > 0.8 ? "81%" : "-"]);
        }
      };
    }
  );

  /* ================= scene 6 — punchline: hybrid evaluation ================= */
  step(
    "The recipe that stuck: humans validate a small sample, an LLM judge scales to tens of thousands of votes, and spot-checks keep it honest - scalable, interpretable, cheap. The judge's rankings track humans, and 14,765 citations later, LLM-as-a-judge is a standard tool.",
    "the punchline · hybrid human + LLM evaluation",
    function (g) {
      TX(g, 60, 116, "THE RECIPE THAT STUCK", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var rk = S("g", { opacity: 0 }, g);
      chip(rk, 60, 130, 400, 250, C.line);
      TX(rk, 78, 156, "RANKINGS TRACK HUMANS (TABLE 7)", { "font-size": 12, fill: C.ink, "font-weight": 700 });
      TX(rk, 100, 186, "HUMAN PICKS", { "font-size": 11, fill: C.dim });
      TX(rk, 300, 186, "GPT-4 JUDGE", { "font-size": 11, fill: C.dim });
      var models = ["GPT-4", "GPT-3.5", "Vicuna-13B", "LLaMA-13B"];
      for (var i = 0; i < 4; i++) {
        var y = 204 + i * 34;
        chip(rk, 90, y, 130, 26, C.teal);
        TX(rk, 155, y + 18, models[i], { "font-size": 11.5, "text-anchor": "middle", fill: C.ink, "font-family": MONO });
        chip(rk, 290, y, 130, 26, C.blue);
        TX(rk, 355, y + 18, models[i], { "font-size": 11.5, "text-anchor": "middle", fill: C.ink, "font-family": MONO });
      }
      TX(rk, 78, 362, "same order top to bottom: the judge sees what people see", { "font-size": 11.5, fill: C.dim });
      var hy = S("g", { opacity: 0 }, g);
      chip(hy, 490, 130, 410, 250, C.line);
      TX(hy, 508, 156, "HYBRID EVALUATION", { "font-size": 12, fill: C.ink, "font-weight": 700 });
      TX(hy, 508, 190, "1 · humans grade a small validated sample", { "font-size": 12.5, fill: C.sub });
      TX(hy, 508, 218, "2 · LLM judge scales it (Arena: 30K votes/month)", { "font-size": 12.5, fill: C.sub });
      TX(hy, 508, 246, "3 · humans spot-check for drift", { "font-size": 12.5, fill: C.sub });
      TX(hy, 508, 286, "scalable · interpretable · cheap", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      TX(hy, 508, 314, "MT-bench + Arena data and judge prompts", { "font-size": 11.5, fill: C.dim });
      TX(hy, 508, 332, "released with FastChat / mt-bench", { "font-size": 11.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 260, c: C.teal, label: "GPT-4-human agreement: above the human bar" },
        { x: 700, c: C.purple, label: "citations (Semantic Scholar, checked 2026-12)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          rk.setAttribute("opacity", clamp(e * 2.5, 0, 1));
          hy.setAttribute("opacity", clamp(e * 2.5 - 0.9, 0, 1));
          ctr.set([e > 0.6 ? "85% vs 81%" : "-", e > 0.85 ? "14,765" : "-"]);
        }
      };
    }
  );

  /* ================= engine (shared scaffold, see qwen-audio-arxiv2023.js) ================= */
  var DUR = 2600, HOLD = 500;
  function mount(el) {
    var qs = new URLSearchParams(window.location.search);
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    (el || document.body).appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "LLM-AS-A-JUDGE", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zheng et al., NeurIPS 2023 | MT-bench + Chatbot Arena | a GPT-4 judge agrees with humans 85% of the time", { "font-size": 15, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, st: st, api: st.build(g) };
    });
    var style = document.createElement("style");
    style.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:8px 18px;border-radius:10px;border:1px solid #232c37;background:#161c24;color:#eef3f8;font-size:15px;cursor:pointer}" +
      ".pwa-nav{background:#3b82f6!important;border-color:#3b82f6!important;color:#fff!important;font-weight:700}" +
      ".pwa-play{background:#2dd4bf!important;border-color:#2dd4bf!important;color:#04231c!important;font-weight:700}" +
      ".pwa-cap{flex:1 1 320px;font-size:14.5px;line-height:1.45;color:#c6d2dd;min-width:220px}" +
      ".pwa-ind{font-size:13px;color:#66737f;white-space:nowrap}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.setAttribute("class", "pwa-ctl");
    root.appendChild(ctl);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      if (cls) b.setAttribute("class", cls);
      if (title) b.setAttribute("title", title);
      ctl.appendChild(b);
      return b;
    }
    var bPrev = btn("‹ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ›", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.setAttribute("class", "pwa-cap");
    ctl.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.setAttribute("class", "pwa-ind");
    ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(qs.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "inline" : "none"); });
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (style.parentNode) style.parentNode.removeChild(style);
      root.innerHTML = "";
    };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();