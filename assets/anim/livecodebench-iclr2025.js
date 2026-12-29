/* livecodebench-iclr2025 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/livecodebench-iclr2025.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — static benchmarks went stale ============ */
  step("Static code benchmarks like HumanEval date from 2021 — by 2024 every model has likely seen their problems during training.",
    "the leak: benchmark problems (2021) ⊂ training corpora of models released after 2021",
    function (g) {
      var i, a = [];
      /* timeline 2021 → 2024 */
      a.push(S("line", { x1: 70, y1: 250, x2: 890, y2: 250, stroke: C.line, "stroke-width": 2 }, g));
      var years = ["2021", "2022", "2023", "2024"];
      for (i = 0; i < 4; i++) {
        a.push(S("circle", { cx: 90 + i * 260, cy: 250, r: 6, fill: C.dim }, g));
        a.push(TX(g, 90 + i * 260, 282, years[i], { "font-size": 15, "text-anchor": "middle", fill: C.dim }));
      }
      /* HumanEval card on 2021 */
      a.push(S("rect", { x: 60, y: 110, width: 190, height: 62, rx: 10, fill: "rgba(244,88,122,0.10)", stroke: C.red, "stroke-width": 2 }, g));
      a.push(TX(g, 155, 136, "HumanEval / MBPP", { "font-size": 15, fill: C.red, "text-anchor": "middle" }));
      a.push(TX(g, 155, 158, "published 2021", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      a.push(S("path", { d: "M155 172 C155 200 90 210 90 242", fill: "none", stroke: C.red, "stroke-width": 1.6, "stroke-dasharray": "4 4" }, g));
      /* models ingesting */
      var models = ["GPT-4", "Claude-3", "DeepSeek", "CodeLlama", "Llama-3"];
      for (i = 0; i < 5; i++) {
        a.push(S("rect", { x: 320 + (i % 3) * 190, y: 110 + Math.floor(i / 3) * 62, width: 170, height: 46, rx: 9, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.5 }, g));
        a.push(TX(g, 405 + (i % 3) * 190, 139 + Math.floor(i / 3) * 62, models[i] + " (2023-24)", { "font-size": 14, fill: C.blue, "text-anchor": "middle" }));
      }
      a.push(S("path", { d: "M250 141 C290 141 290 141 320 133", fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 5" }, g));
      a.push(S("path", { d: "M250 141 C295 141 290 200 320 195", fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 5" }, g));
      var leak = TX(g, 60, 330, "a score can then measure memorization, not coding skill", { "font-size": 16, fill: C.orange });
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "HumanEval year" },
        { x: 480, c: C.blue, label: "models trained after 2021" },
        { x: 760, c: C.orange, label: "honest measurements" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.025) / 0.12, 0, 1));
          leak.setAttribute("opacity", clamp((t - 0.6) / 0.15, 0, 1));
          cnt.set(t > 0.8 ? ["2021", "many", "unclear"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — harvest fresh problems continuously ============ */
  step("LiveCodeBench instead harvests contest problems — LeetCode, AtCoder, CodeForces — released from May 2023 onward, and refreshes the benchmark monthly.",
    "3 platforms, problems dated May 2023+, evaluation window starts Sep 2023 — after most models' training cutoffs",
    function (g) {
      var i, a = [];
      var plats = [
        { y: 120, name: "LeetCode", det: "weekly + biweekly contests, after Apr 2023" },
        { y: 190, name: "AtCoder", det: "Beginner Contests, rating ≤ 500, after Apr 2023" },
        { y: 260, name: "CodeForces", det: "Div. 3 + 4 rounds, rated 800-1300" }
      ];
      for (i = 0; i < 3; i++) {
        a.push(S("rect", { x: 60, y: plats[i].y, width: 400, height: 54, rx: 10, fill: "rgba(45,212,167,0.07)", stroke: C.teal, "stroke-width": 1.6 }, g));
        a.push(TX(g, 80, plats[i].y + 24, plats[i].name, { "font-size": 16, fill: C.teal, "font-weight": 700 }));
        a.push(TX(g, 80, plats[i].y + 44, plats[i].det, { "font-size": 13, fill: C.sub }));
      }
      a.push(S("path", { d: "M460 147 C510 147 510 197 556 197 M460 217 C510 217 510 197 556 197 M460 287 C510 287 510 197 556 197", fill: "none", stroke: C.sub, "stroke-width": 1.6 }, g));
      /* problem pool box */
      a.push(S("rect", { x: 560, y: 150, width: 190, height: 94, rx: 12, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 2 }, g));
      a.push(TX(g, 655, 186, "511 problems", { "font-size": 19, fill: C.blue, "text-anchor": "middle", "font-weight": 800 }));
      a.push(TX(g, 655, 212, "May 2023 → present", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      a.push(TX(g, 655, 232, "easy / medium / hard", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      /* monthly refresh arrow */
      a.push(S("path", { d: "M760 197 C810 197 830 160 830 130 C830 105 800 96 780 105", fill: "none", stroke: C.orange, "stroke-width": 2 }, g));
      a.push(S("path", { d: "M780 105 l12 -3 l-4 12 z", fill: C.orange }, g));
      a.push(TX(g, 845, 110, "new problems", { "font-size": 13, fill: C.orange }));
      a.push(TX(g, 845, 128, "every month", { "font-size": 13, fill: C.orange }));
      var note = TX(g, 60, 350, "models can be re-scored on any window of release months — e.g. only problems since Sep 2023", { "font-size": 14, fill: C.dim });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "platforms" },
        { x: 480, c: C.blue, label: "starting pool" },
        { x: 760, c: C.orange, label: "refresh cadence" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.13, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.7) / 0.15, 0, 1));
          cnt.set(t > 0.8 ? ["3", "511", "1 month"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — four scenarios ============ */
  step("One benchmark, four scenarios: generate a solution, repair a wrong one with failing-test feedback, predict a program's execution, predict its output.",
    "holistic eval: generation + self-repair + execution + test-output; scenario scores correlate r > 0.88 within LiveCodeBench",
    function (g) {
      var i, cards = [
        { x: 60, name: "Code Generation", n: "511", det: ["write a full solution", "to the problem", "statement"], col: C.teal },
        { x: 290, name: "Self-Repair", n: "511", det: ["wrong program +", "failing tests in,", "fixed program out"], col: C.orange },
        { x: 520, name: "Execution", n: "479", det: ["predict runtime", "behavior (state", "traces) of code"], col: C.blue },
        { x: 750, name: "Test Output", n: "442", det: ["read program,", "predict exactly", "what it prints"], col: C.purple }
      ];
      var a = [];
      for (i = 0; i < 4; i++) {
        var cd = cards[i];
        a.push(S("rect", { x: cd.x, y: 120, width: 200, height: 220, rx: 12, fill: "rgba(255,255,255,0.02)", stroke: cd.col, "stroke-width": 2 }, g));
        a.push(TX(g, cd.x + 100, 152, cd.name, { "font-size": 16, fill: cd.col, "text-anchor": "middle", "font-weight": 800 }));
        a.push(TX(g, cd.x + 100, 210, cd.n, { "font-size": 34, fill: C.ink, "text-anchor": "middle", "font-weight": 800 }));
        a.push(TX(g, cd.x + 100, 236, "instances", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
        for (var j = 0; j < 3; j++) a.push(TX(g, cd.x + 100, 272 + j * 20, cd.det[j], { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      }
      var note = TX(g, 60, 380, "all scored by running hidden tests in a sandbox — automatic, identical for every model", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.035) / 0.14, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.8) / 0.15, 0, 1));
        }
      };
    });

  /* ============ scene 4 — protocol: 10 samples, Pass@1 ============ */
  step("Protocol: for each problem the model samples 10 programs (nucleus sampling, temp 0.2, top-p 0.95, vLLM); Pass@1 is the share of problems with a passing program.",
    "52 models (34 instruction-tuned, 18 base, 1.3B-70B) evaluated under one protocol; bootstrap noise only 1-1.5%",
    function (g) {
      var i, a = [], j;
      /* problem -> 10 candidates -> tests */
      a.push(S("rect", { x: 60, y: 150, width: 150, height: 60, rx: 10, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.8 }, g));
      a.push(TX(g, 135, 176, "problem", { "font-size": 15, fill: C.teal, "text-anchor": "middle" }));
      a.push(TX(g, 135, 196, "(fresh, unseen)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }));
      var cands = [];
      for (j = 0; j < 10; j++) {
        var pass = j < 3; /* toy: 3 of 10 pass */
        var cx = 270 + (j % 5) * 66, cy = 130 + Math.floor(j / 5) * 62;
        cands.push(S("rect", { x: cx, y: cy, width: 52, height: 42, rx: 8, fill: pass ? "rgba(45,212,167,0.16)" : "rgba(244,88,122,0.12)", stroke: pass ? C.teal : C.red, "stroke-width": 1.6 }, g));
        cands.push(TX(g, cx + 26, cy + 26, pass ? "✓" : "✗", { "font-size": 16, fill: pass ? C.teal : C.red, "text-anchor": "middle" }));
        a.push(S("path", { d: "M210 180 C240 180 240 " + (cy + 21) + " " + cx + " " + (cy + 21), fill: "none", stroke: C.dim, "stroke-width": 1.2 }, g));
      }
      a.push(TX(g, 440, 246, "10 samples · temp 0.2 · top-p 0.95", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
      /* hidden tests box */
      a.push(S("rect", { x: 630, y: 140, width: 170, height: 80, rx: 10, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.8 }, g));
      a.push(TX(g, 715, 172, "hidden tests", { "font-size": 15, fill: C.blue, "text-anchor": "middle" }));
      a.push(TX(g, 715, 196, "sandboxed runner", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }));
      a.push(S("path", { d: "M600 160 C615 160 615 170 630 170 M600 200 C615 200 615 190 630 190", fill: "none", stroke: C.sub, "stroke-width": 1.4 }, g));
      var eq = TX(g, 60, 310, "Pass@1 = fraction of problems solved", { "font-size": 18, fill: C.ink });
      var note = TX(g, 60, 345, "a problem counts as solved if any of its samples passes every hidden test", { "font-size": 14, fill: C.dim });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "samples / problem" },
        { x: 480, c: C.blue, label: "models" },
        { x: 760, c: C.orange, label: "noise (bootstrap)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.12, 0, 1));
          eq.setAttribute("opacity", clamp((t - 0.55) / 0.15, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.7) / 0.15, 0, 1));
          cnt.set(t > 0.8 ? ["10", "52", "±1-1.5%"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — contamination probe: the cliff ============ */
  step("Plot Pass@1 against problem release month and memorization shows up as a cliff: DeepSeek-Coder's score collapses on LeetCode problems from its release date onward, while AtCoder curves stay flat.",
    "contamination probe (Fig 10-12): DS-Ins-33B drops after Aug 2023, GPT-4o after Nov 2023 - the drop is LeetCode-only",
    function (g) {
      var i, a = [];
      var x0 = 110, x1 = 880, y0 = 360, y1 = 120; /* plot box */
      a.push(S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.line, "stroke-width": 1.6 }, g));
      a.push(S("line", { x1: x0, y1: y0, x2: x0, y2: y1, stroke: C.line, "stroke-width": 1.6 }, g));
      var months = ["May'23", "Sep'23", "Jan'24", "May'24", "Sep'24"];
      for (i = 0; i < 5; i++) a.push(TX(g, x0 + i * (x1 - x0) / 4, y0 + 24, months[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      a.push(TX(g, 40, y1 + 20, "Pass@1", { "font-size": 13, fill: C.dim, "text-anchor": "middle", transform: "rotate(-90 40 " + (y1 + 20) + ")" }));
      /* DS-Ins-33B LeetCode: high ~30 until Aug'23 (t=0.25), then cliff to ~5 */
      var dsLC = [[0, 0.78], [0.25, 0.72], [0.28, 0.20], [0.6, 0.15], [1, 0.13]];
      var dsAC = [[0, 0.16], [0.25, 0.20], [0.6, 0.22], [1, 0.24]];
      function pts(arr) { var s = "", k; for (k = 0; k < arr.length; k++) s += (x0 + arr[k][0] * (x1 - x0)) + "," + (y0 - arr[k][1] * (y0 - y1)) + " "; return s; }
      a.push(S("polyline", { points: pts(dsLC), fill: "none", stroke: C.red, "stroke-width": 3 }, g));
      a.push(S("polyline", { points: pts(dsAC), fill: "none", stroke: C.teal, "stroke-width": 3 }, g));
      /* cutoff marker at Aug'23 (t=0.25) */
      a.push(S("line", { x1: x0 + 0.25 * (x1 - x0), y1: y0, x2: x0 + 0.25 * (x1 - x0), y2: y1, stroke: C.orange, "stroke-width": 1.4, "stroke-dasharray": "5 5" }, g));
      var mk = TX(g, x0 + 0.25 * (x1 - x0) + 8, y1 + 4, "DS-Ins-33B release (Sep 2023)", { "font-size": 13, fill: C.orange });
      var base = TX(g, 620, 150, "DS-Base-33B: ~60 on May problems", { "font-size": 13, fill: C.sub });
      var base2 = TX(g, 620, 170, "vs ~0 on Sep+ LeetCode problems", { "font-size": 13, fill: C.sub });
      /* legend */
      a.push(S("line", { x1: 620, y1: 200, x2: 650, y2: 200, stroke: C.red, "stroke-width": 3 }, g));
      a.push(TX(g, 658, 205, "DS-Ins-33B, LeetCode", { "font-size": 13, fill: C.sub }));
      a.push(S("line", { x1: 620, y1: 226, x2: 650, y2: 226, stroke: C.teal, "stroke-width": 3 }, g));
      a.push(TX(g, 658, 231, "DS-Ins-33B, AtCoder (flat)", { "font-size": 13, fill: C.sub }));
      var note = TX(g, 60, 400, "cliff = the model had seen these problems in training; flat curves = it had not", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.12, 0, 1));
          mk.setAttribute("opacity", clamp((t - 0.5) / 0.15, 0, 1));
          base.setAttribute("opacity", clamp((t - 0.6) / 0.15, 0, 1));
          base2.setAttribute("opacity", clamp((t - 0.65) / 0.15, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.8) / 0.15, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline: overfitting exposed ============ */
  step("Headline: the overfitting cluster is real. DS-Ins-1.3B posts 59.8% on HumanEval+ but 26.3% on fresh LiveCodeBench-Easy; the closed-vs-open gap widens from 4.3 to 16.2 points on LiveCodeBench.",
    "headline result: HumanEval+ vs LCB-Easy correlate only 0.72 - fresh problems expose benchmark overfitting (Fig 5, Tab 3)",
    function (g) {
      var i, a = [];
      /* paired bars: HE+ vs LCB-Easy for 4 models */
      var rows = [
        { name: "DS-Ins-1.3B", he: 59.8, lcb: 26.3 },
        { name: "DS-Ins-6.7B", he: 47.0, lcb: 18.9 },
        { name: "GPT-4-Turbo", he: 77.4, lcb: 43.6 },
        { name: "GPT-4o", he: 90.2, lcb: 49.1 }
      ];
      var maxW = 300, bw = 20;
      for (i = 0; i < 4; i++) {
        var y = 130 + i * 62, r = rows[i];
        a.push(TX(g, 60, y + 26, r.name, { "font-size": 15, fill: C.ink }));
        a.push(S("rect", { x: 220, y: y, width: r.he / 100 * maxW, height: bw, rx: 4, fill: C.blue }, g));
        a.push(TX(g, 220 + r.he / 100 * maxW + 8, y + 15, r.he.toFixed(1), { "font-size": 14, fill: C.blue }));
        a.push(S("rect", { x: 220, y: y + bw + 6, width: r.lcb / 100 * maxW, height: bw, rx: 4, fill: C.teal }, g));
        a.push(TX(g, 220 + r.lcb / 100 * maxW + 8, y + bw + 21, r.lcb.toFixed(1), { "font-size": 14, fill: C.teal }));
      }
      a.push(S("rect", { x: 220, y: 96, width: 13, height: 13, rx: 3, fill: C.blue }, g));
      a.push(TX(g, 239, 107, "HumanEval+ (2021, leaked?)", { "font-size": 13, fill: C.sub }));
      a.push(S("rect", { x: 500, y: 96, width: 13, height: 13, rx: 3, fill: C.teal }, g));
      a.push(TX(g, 519, 107, "LiveCodeBench-Easy (fresh)", { "font-size": 13, fill: C.sub }));
      var gap = TX(g, 620, 160, "gap: closed vs open models", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var g1 = TX(g, 620, 190, "HumanEval+: 4.3 pts", { "font-size": 15, fill: C.sub });
      var g2 = TX(g, 620, 216, "LiveCodeBench: 16.2 pts (+69%)", { "font-size": 15, fill: C.orange, "font-weight": 700 });
      var note = TX(g, 60, 410, "GPT-4o tops the clean leaderboard: 49.1% total Pass@1 on generation+repair, but just 8.2% on hard problems", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.025) / 0.13, 0, 1));
          gap.setAttribute("opacity", clamp((t - 0.6) / 0.15, 0, 1));
          g1.setAttribute("opacity", clamp((t - 0.7) / 0.15, 0, 1));
          g2.setAttribute("opacity", clamp((t - 0.78) / 0.15, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.88) / 0.12, 0, 1));
        }
      };
    });

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "LiveCodeBench: judge code models on problems they never saw", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Continuous contest-problem harvest + monthly refresh + a contamination probe that catches memorization", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

    /* state */
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.title = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();