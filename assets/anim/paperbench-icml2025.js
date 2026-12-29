/* paperbench-icml2025 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/fedrep-icml2021.js.
 * Usage: <script src="assets/anim/paperbench-icml2025.js"></script>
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

  /* ============ scene 1 - the pipeline (Figure 1) ============ */
  step("Step 1 - The pipeline (Figure 1). An agent gets one of 20 ICML 2024 Spotlight/Oral papers plus an author addendum, and must replicate it from scratch inside a sandboxed VM with one A10 GPU for up to 12 hours. It ships a git repo with reproduce.sh. The submission is then copied to a fresh VM, reproduce.sh is executed, and an LLM judge grades the executed submission against an author-approved rubric, producing one number: the Replication Score (34.7% in the paper's example).",
    "1/6 paper in, one score out: attempt \u2192 reproduce \u2192 grade",
    function (g) {
      var a = [], arrow = arrowFn(a);
      var boxes = [
        { x: 40, w: 170, t: ["Paper PDF", "+ author", "addendum"], c: C.sub },
        { x: 270, w: 190, t: ["Agent VM", "Ubuntu \u00b7 A10 GPU", "12h time cap"], c: C.blue },
        { x: 520, w: 190, t: ["Fresh VM", "run reproduce.sh", "\u2192 reproduce.log"], c: C.purple },
        { x: 770, w: 150, t: ["Rubric", "grading", "SimpleJudge"], c: C.orange }
      ];
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        a.push(S("rect", { x: b.x, y: 150, width: b.w, height: 110, rx: 10, fill: "rgba(61,73,86,0.22)", stroke: b.c, "stroke-width": 1.4, opacity: 0 }, g));
        for (var j = 0; j < b.t.length; j++) {
          a.push(TX(g, b.x + b.w / 2, 180 + j * 24, b.t[j], { "font-size": j === 0 ? 14.5 : 12, "font-weight": j === 0 ? 700 : 400, fill: j === 0 ? C.ink : C.sub, "text-anchor": "middle", opacity: 0 }));
        }
        if (i < 3) arrow(b.x + b.w + 4, 205, b.x + b.w + 44, 205, C.teal, g);
      }
      a.push(TX(g, 480, 130, "git repo + reproduce.sh", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* score */
      a.push(S("rect", { x: 280, y: 300, width: 360, height: 74, rx: 10, fill: "rgba(45,212,167,0.06)", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 460, 332, "Replication Score = 34.7%", { "font-size": 20, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 460, 358, "weighted fraction of satisfied rubric requirements", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("line", { x1: 845, y1: 264, x2: 845, y2: 337, stroke: C.orange, "stroke-width": 2, opacity: 0 }, g));
      arrow(845, 337, 652, 337, C.orange, g);
      /* takeaway */
      a.push(S("rect", { x: 90, y: 408, width: 780, height: 60, rx: 10, fill: "rgba(245,166,35,0.06)", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 480, 434, "20 fresh top-tier papers \u00b7 8,316 rubric leaf nodes \u00b7 rubrics co-written with the original authors", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 456, "reproduction on a clean VM separates 'agent produced it' from 'it actually runs'", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 2 - rubric tree (Figure 2) ============ */
  step("Step 2 - How scoring works (Figure 2). The rubric is a tree: coarse contribution nodes decompose into granular checks, stopping when an expert could grade a leaf in under 15 minutes. Every edge carries a manual importance weight. Leaves are binary pass/fail; each parent is the weighted average of its children. In this worked example the children of the root score 1.0, 0.5 and 0.4 with weights 1, 3, 2, giving a final Replication Score of (1\u00b71 + 3\u00b70.5 + 2\u00b70.4)/6 = 55%.",
    "2/6 leaves are binary; parents are weighted averages; root = Replication Score",
    function (g) {
      var a = [], i;
      function node(x, y, w, label, sub, col, big) {
        a.push(S("rect", { x: x - w / 2, y: y, width: w, height: sub ? 52 : 40, rx: 8, fill: "rgba(61,73,86,0.25)", stroke: col, "stroke-width": 1.4, opacity: 0 }, g));
        a.push(TX(g, x, y + 18, label, { "font-size": big ? 14 : 12.5, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 }));
        if (sub) a.push(TX(g, x, y + 38, sub, { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      function edge(x1, y1, x2, y2, wl) {
        a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: C.line, "stroke-width": 1.6, opacity: 0 }, g));
        if (wl) a.push(TX(g, (x1 + x2) / 2 + 12, (y1 + y2) / 2 + 4, "w=" + wl, { "font-size": 11, fill: C.dim, opacity: 0 }));
      }
      /* root */
      node(480, 120, 300, "Root: replicate the paper", "Replication Score = 55%", C.teal, true);
      /* children (y=220) */
      var kids = [
        { x: 200, w: 200, l: "contribution 1", s: "score 1.00", wl: "1", col: C.teal },
        { x: 480, w: 200, l: "contribution 2", s: "score 0.50", wl: "3", col: C.orange },
        { x: 760, w: 200, l: "contribution 3", s: "score 0.40", wl: "2", col: C.red }
      ];
      for (i = 0; i < kids.length; i++) {
        var k = kids[i];
        edge(480, 172, k.x, 220, k.wl);
        node(k.x, 220, k.w, k.l, k.s, k.col);
      }
      /* leaves (y=320) */
      var leaves = [
        { x: 200, ok: true },
        { x: 420, ok: true }, { x: 540, ok: false },
        { x: 700, ok: true }, { x: 830, ok: false }
      ];
      var leafWl = ["1", "1", "1", "2", "3"];
      for (i = 0; i < leaves.length; i++) {
        var lf = leaves[i], parentX = lf.x < 350 ? 200 : lf.x < 620 ? 480 : 760;
        edge(parentX, 272, lf.x, 320, leafWl[i]);
        var col = lf.ok ? C.teal : C.red;
        a.push(S("rect", { x: lf.x - 42, y: 320, width: 84, height: 34, rx: 8, fill: lf.ok ? "rgba(45,212,167,0.12)" : "rgba(244,88,122,0.10)", stroke: col, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, lf.x, 342, lf.ok ? "\u2713 pass" : "\u2717 fail", { "font-size": 12.5, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 480, 384, "leaves: binary pass/fail, judged by an LLM", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* formula */
      a.push(S("rect", { x: 170, y: 396, width: 620, height: 62, rx: 10, fill: "rgba(45,212,167,0.06)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 480, 422, "S(root) = (1\u00b71.00 + 3\u00b70.50 + 2\u00b70.40) / (1+3+2) = 3.3 / 6 = 55%", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 446, "weights = importance relative to siblings, not difficulty", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 3 - reproduction + judge ============ */
  step("Step 3 - Reproduction and grading. The submission is copied to a fresh Ubuntu 24.04 VM with an A10 GPU and reproduce.sh is executed from a clean start, producing results and a reproduce.log; anything the agent hard-coded at task time fails here. Leaves come in three types, Code Development, Execution and Result Match, deciding which files the judge sees. SimpleJudge is o3-mini with high reasoning: F1 0.83 on JudgeEval at about $66 per paper, versus tens of expert-hours manually.",
    "3/6 fresh-VM reproduction + o3-mini judge ($66/paper, F1 0.83)",
    function (g) {
      var a = [], arrow = arrowFn(a), i;
      /* left: agent VM */
      a.push(S("rect", { x: 50, y: 130, width: 260, height: 150, rx: 10, fill: "rgba(90,167,240,0.05)", stroke: C.blue, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 180, 158, "agent's VM", { "font-size": 14.5, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 180, 186, "writes code \u00b7 runs experiments", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 180, 208, "12h \u00b7 one A10 GPU", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 180, 240, "git repo + reproduce.sh", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      arrow(314, 205, 372, 205, C.teal, g);
      /* middle: fresh VM */
      a.push(S("rect", { x: 376, y: 130, width: 260, height: 150, rx: 10, fill: "rgba(192,132,252,0.05)", stroke: C.purple, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 506, 158, "fresh VM", { "font-size": 14.5, "font-weight": 700, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 506, 186, "Ubuntu 24.04 \u00b7 clean start", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 506, 208, "executes reproduce.sh", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 506, 240, "results + reproduce.log", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      arrow(640, 205, 698, 205, C.teal, g);
      /* right: judge */
      a.push(S("rect", { x: 702, y: 130, width: 210, height: 150, rx: 10, fill: "rgba(245,166,35,0.06)", stroke: C.orange, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 807, 158, "SimpleJudge", { "font-size": 14.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 807, 186, "o3-mini \u00b7 reasoning=high", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 807, 208, "F1 0.83 on JudgeEval", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 807, 240, "~$66 per paper", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      /* leaf types */
      a.push(TX(g, 90, 330, "three leaf types \u2192 which files the judge sees:", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var types = ["Code Development", "Execution", "Result Match"];
      for (i = 0; i < 3; i++) {
        a.push(S("rect", { x: 90 + i * 265, y: 344, width: 245, height: 34, rx: 17, fill: "rgba(61,73,86,0.25)", stroke: C.sub, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 212 + i * 265, 366, types[i], { "font-size": 13, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      /* red note */
      a.push(S("rect", { x: 90, y: 408, width: 780, height: 58, rx: 10, fill: "rgba(244,88,122,0.07)", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 480, 432, "no working reproduce.sh \u2192 automatic 0 on every Execution & Result Match leaf", { "font-size": 14.5, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 454, "agent-written reproduce.sh scripts take 5.5 minutes on average to execute", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });
  /* ============ scene 4 - leaderboard (Tables 4-6) ============ */
  step("Step 4 - The leaderboard (Table 4, BasicAgent, 12h cap). Average Replication Score across the 20 papers: Claude 3.5 Sonnet 21.0 \u00b1 0.8, o1 13.2 \u00b1 0.3, DeepSeek-R1 6.0 \u00b1 0.3, GPT-4o 4.1 \u00b1 0.1, Gemini 2.0 Flash 3.2 \u00b1 0.2, o3-mini 2.6 \u00b1 0.2. Forbidding early termination (IterativeAgent, Table 5) reshuffles everything: o1 rises to 24.4, or 26.0 with 36h, while Claude drops to 16.1. Code-Dev-only grading (Table 6) lifts o1 to 43.4.",
    "4/6 best agent: 21.0% \u2014 no model comes close to a full paper",
    function (g) {
      var a = [], i;
      var rows = [
        { l: "Claude 3.5 Sonnet", v: 21.0, c: C.teal },
        { l: "o1 (high)", v: 13.2, c: C.blue },
        { l: "DeepSeek-R1", v: 6.0, c: C.grey },
        { l: "GPT-4o", v: 4.1, c: C.grey },
        { l: "Gemini 2.0 Flash", v: 3.2, c: C.grey },
        { l: "o3-mini (high)", v: 2.6, c: C.grey }
      ];
      a.push(TX(g, 60, 122, "BasicAgent \u00b7 mean Replication Score (%) \u00b7 12h per paper", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      for (i = 0; i < rows.length; i++) {
        var r = rows[i], y = 140 + i * 38;
        a.push(TX(g, 250, y + 17, r.l, { "font-size": 13.5, fill: C.sub, "text-anchor": "end", opacity: 0 }));
        a.push(S("rect", { x: 262, y: y, width: 560, height: 24, rx: 5, fill: "rgba(61,73,86,0.18)", opacity: 0 }, g));
        a.push(S("rect", { x: 262, y: y, width: Math.max(4, r.v / 25 * 560), height: 24, rx: 5, fill: r.c, opacity: 0 }, g));
        a.push(TX(g, 262 + Math.max(4, r.v / 25 * 560) + 10, y + 17, r.v.toFixed(1), { "font-size": 13.5, "font-weight": 700, fill: r.c, opacity: 0 }));
      }
      a.push(S("rect", { x: 90, y: 386, width: 780, height: 62, rx: 10, fill: "rgba(90,167,240,0.06)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 480, 410, "scaffolding matters: IterativeAgent lifts o1 to 24.4 (26.0 at 36h) but drops Claude to 16.1", { "font-size": 13.5, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 434, "Code-Dev-only grading (Table 6): o1 reaches 43.4 \u2014 writing the code is easier than running it", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 5 - humans vs o1 (Figure 3) ============ */
  step("Step 5 - Humans still win (Figure 3). On a 3-paper subset, o1 ran a single 36-hour IterativeAgent rollout; 8 ML PhDs worked part-time over four weeks with three attempts per paper. o1 jumps to about 27% within the first hour, then plateaus at 26.6%. Humans start slow and overtake o1 after roughly 24 hours, finishing best-of-three at 41.4%.",
    "5/6 o1 plateaus after 1h; humans overtake after 24h and finish at 41.4%",
    function (g) {
      var a = [], i;
      var X0 = 110, X1 = 860, Y0 = 420, Y1 = 130, H = 48, SM = 50;
      function px(h) { return X0 + h / H * (X1 - X0); }
      function py(s) { return Y0 - s / SM * (Y0 - Y1); }
      /* axes */
      a.push(S("line", { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.line, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(S("line", { x1: X0, y1: Y0, x2: X0, y2: Y1, stroke: C.line, "stroke-width": 1.6, opacity: 0 }, g));
      var ticks = [0, 12, 24, 36, 48];
      for (i = 0; i < ticks.length; i++) {
        a.push(TX(g, px(ticks[i]), Y0 + 22, ticks[i] + "h", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      var st = [0, 10, 20, 30, 40, 50];
      for (i = 0; i < st.length; i++) {
        a.push(TX(g, X0 - 12, py(st[i]) + 4, st[i] + "", { "font-size": 12, fill: C.dim, "text-anchor": "end", opacity: 0 }));
        a.push(S("line", { x1: X0, y1: py(st[i]), x2: X1, y2: py(st[i]), stroke: C.line, "stroke-width": 0.6, opacity: 0 }, g));
      }
      /* o1 curve */
      var o1 = [[0, 0], [1, 27], [6, 26.8], [36, 26.6]];
      var hum = [[0, 0], [4, 12], [12, 24], [24, 33], [48, 41.4]];
      function curve(pts, col, dash) {
        var d = "";
        for (var j = 0; j < pts.length; j++) d += (j ? " L " : "M ") + px(pts[j][0]) + " " + py(pts[j][1]);
        var at = { d: d, fill: "none", stroke: col, "stroke-width": 2.4, opacity: 0 };
        if (dash) at["stroke-dasharray"] = dash;
        a.push(S("path", at, g));
        for (var k = 0; k < pts.length; k++) {
          a.push(S("circle", { cx: px(pts[k][0]), cy: py(pts[k][1]), r: 3.5, fill: col, opacity: 0 }, g));
        }
      }
      curve(o1, C.blue);
      curve(hum, C.teal);
      a.push(TX(g, px(36) + 8, py(26.6) - 12, "o1: 26.6% (plateaus after ~1h)", { "font-size": 13, "font-weight": 700, fill: C.blue, opacity: 0 }));
      a.push(TX(g, px(24) - 130, py(41.4) - 16, "humans best-of-3: 41.4%", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 }));
      /* overtake marker */
      a.push(S("line", { x1: px(24), y1: Y0, x2: px(24), y2: py(33), stroke: C.red, "stroke-width": 1.4, "stroke-dasharray": "5 4", opacity: 0 }, g));
      a.push(TX(g, px(24) + 8, py(33) + 22, "humans overtake", { "font-size": 12.5, fill: C.red, opacity: 0 }));
      a.push(TX(g, 480, 470, "8 ML PhDs (Berkeley, Cambridge, CMU, Columbia, Cornell, Purdue, TU Wien, UMass) \u00b7 3 attempts/paper \u00b7 one A10 each", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 6 - headline numbers ============ */
  step("Step 6 - The takeaway. Frontier agents replicate about a fifth of a paper end to end (21.0% best, Claude 3.5 Sonnet), while human PhDs reach 41.4% on the subset. The rubric recipe — 8,316 author-validated leaves, fresh-VM reproduction, a judge checked against human labels — is reusable for any complex task. Failure analysis: models quit early claiming completion and never strategize their time budget; long-horizon coordination, not missing knowledge, is the bottleneck. Cost: ~$400 per o1 12h rollout, ~$8,000 per full eval run.",
    "6/6 agents: 1/5 of a paper \u2014 coordination, not knowledge, is the bottleneck",
    function (g) {
      var a = [], i;
      var cards = [
        { x: 70, v: "21.0%", l: "best agent: Claude 3.5 Sonnet", s: "Table 4, 20 papers, 12h", c: C.teal },
        { x: 370, v: "41.4%", l: "human PhDs, best-of-3 @ 48h", s: "vs o1 26.6% \u00b7 Figure 3", c: C.purple },
        { x: 670, v: "8,316", l: "rubric leaves \u00b7 20 papers", s: "author-co-written rubrics", c: C.orange }
      ];
      for (i = 0; i < cards.length; i++) {
        var cd = cards[i];
        a.push(S("rect", { x: cd.x, y: 122, width: 240, height: 140, rx: 12, fill: "rgba(61,73,86,0.2)", stroke: cd.c, "stroke-width": 1.5, opacity: 0 }, g));
        a.push(TX(g, cd.x + 120, 192, cd.v, { "font-size": 42, "font-weight": 800, fill: cd.c, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, cd.x + 120, 224, cd.l, { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, cd.x + 120, 246, cd.s, { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(S("rect", { x: 90, y: 296, width: 780, height: 62, rx: 10, fill: "rgba(90,167,240,0.06)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 480, 320, "why agents lag: they quit early claiming completion; none strategizes time allocation across 12h", { "font-size": 13.5, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 344, "o3-mini tool-use struggles \u2192 long-horizon weakness (paper's failure analysis)", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 90, y: 382, width: 780, height: 58, rx: 10, fill: "rgba(244,88,122,0.07)", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 480, 406, "cost of measuring: ~$400 per o1 12h rollout \u00b7 ~$8,000 per 20-paper eval run", { "font-size": 14.5, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 428, "grading itself: ~$66/paper with SimpleJudge \u00b7 manual expert grading: tens of hours/paper", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "PaperBench: Evaluating AI's Ability to Replicate AI Research", { "font-size": 21, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Starace*, Jaffe*, Sherburn*, et al. (OpenAI) · ICML 2025", { "font-size": 17, fill: C.sub });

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