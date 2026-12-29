/* DEEPRESEARCHER: RL ON THE REAL WEB - animation.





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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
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


  function F(t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); }
  function O(el, v) { el.setAttribute("opacity", v); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }

  /* ---------- scene 1: two worlds of search agents, and the real web ---------- */
  step("Two existing recipes for search agents - and neither faces the real web.",
    "Prompt pipelines are brittle; RAG-based RL trains inside a frozen corpus.", function (g) {
    var b1 = box(g, 40, 104, 280, 220, C.red);
    txt(g, 58, 132, "PROMPT PIPELINES", { "font-size": 15, fill: C.red, "font-weight": 700 });
    txt(g, 58, 158, "Search-o1-style loops", { "font-size": 13, fill: C.sub });
    txt(g, 58, 186, "- behavior fixed by hand-written", { "font-size": 13.5, fill: C.ink });
    txt(g, 58, 206, "  prompts and scaffolding", { "font-size": 13.5, fill: C.ink });
    txt(g, 58, 234, "- brittle: any format or site", { "font-size": 13.5, fill: C.ink });
    txt(g, 58, 254, "  change breaks the chain", { "font-size": 13.5, fill: C.ink });
    txt(g, 58, 288, "works... until it doesn't", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
    var b2 = box(g, 340, 104, 280, 220, C.orange);
    txt(g, 358, 132, "RAG-BASED RL", { "font-size": 15, fill: C.orange, "font-weight": 700 });
    txt(g, 358, 158, "Search-r1, R1-Searcher", { "font-size": 13, fill: C.sub });
    txt(g, 358, 186, "- RL over a FIXED corpus", { "font-size": 13.5, fill: C.ink });
    txt(g, 358, 206, "  (usually Wikipedia)", { "font-size": 13.5, fill: C.ink });
    txt(g, 358, 234, "- the needed document is", { "font-size": 13.5, fill: C.ink });
    txt(g, 358, 254, "  guaranteed to exist", { "font-size": 13.5, fill: C.ink });
    txt(g, 358, 288, "a fantasy world, not the web", { "font-size": 13.5, fill: C.red, "font-weight": 700 });
    var b3 = box(g, 640, 104, 280, 220, C.teal);
    txt(g, 658, 132, "THE REAL WEB", { "font-size": 15, fill: C.teal, "font-weight": 700 });
    var rl = ["- pages long and half-irrelevant", "- rate limits and anti-crawl",
              "- documents gone, answers missing"];
    for (var i = 0; i < 3; i++)
      txt(g, 658, 172 + i * 34, rl[i], { "font-size": 13.5, fill: C.ink });
    txt(g, 658, 288, "nobody trains RL here", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
    var q = txt(g, 40, 366, "multi-hop question: \"Which position did the director of X hold...?\" - plan, search, browse, synthesize.",
      { "font-size": 14.5, fill: C.sub });
    var v = txt(g, 40, 404, "DeepResearcher: train a 7B policy with GRPO directly against the live web,",
      { "font-size": 15.5, fill: C.teal, "font-weight": 700 });
    var v2 = txt(g, 40, 430, "scored only on the final answer - no process rewards, no corpus guarantees.",
      { "font-size": 15.5, fill: C.teal, "font-weight": 700 });
    return { update: function (t) {
      O(b1, F(t, 0, 0.15)); O(b2, F(t, 0.18, 0.33)); O(b3, F(t, 0.36, 0.51));
      O(q, F(t, 0.58, 0.72)); O(v, F(t, 0.76, 0.86)); O(v2, F(t, 0.84, 0.94));
    } };
  });

  /* ---------- scene 2: one training trajectory, think-tool-think-answer ---------- */
  step("Each rollout interleaves reasoning with tool calls - tool text is excluded from the loss.",
    "Only the model's own tokens (teal) are trained on; observations (gray) are masked.", function (g) {
    var nodes = [
      [40, 120, 150, 54, C.teal, "THINK", "formulate query"],
      [230, 120, 170, 54, C.dim, "web_search", "top-10 snippets"],
      [440, 120, 150, 54, C.teal, "THINK", "plan next move"],
      [630, 120, 170, 54, C.dim, "web_browse", "agent skims page"],
      [40, 220, 150, 54, C.teal, "THINK", "extract + check"],
      [230, 220, 170, 54, C.dim, "web_search", "cross-validate"],
      [440, 220, 150, 54, C.teal, "THINK", "reflect, rewrite"],
      [630, 220, 190, 54, C.purple, "ANSWER", "boxed final answer"]
    ];
    var els = [];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      var b = box(g, n[0], n[1], n[2], n[3], n[4]);
      txt(g, n[0] + 12, n[1] + 22, n[5], { "font-size": 13.5, fill: n[4] === C.dim ? C.sub : n[4], "font-weight": 700 });
      txt(g, n[0] + 12, n[1] + 42, n[6], { "font-size": 12, fill: C.sub });
      els.push(b);
      if (i < 7) {
        var x1 = n[0] + n[2], y1 = n[1] + 27;
        if (i === 3) arrow(g, x1, y1 + 10, 700, 218, C.dim);
        else arrow(g, x1, y1, nodes[i + 1][0] - 2, y1, C.dim);
      }
    }
    var l1 = txt(g, 40, 320, "up to 10 tool calls per rollout; each question gets 16 independent rollouts", { "font-size": 14, fill: C.ink });
    var l2 = box(g, 40, 344, 420, 78, C.line);
    txt(g, 58, 370, "training signal:", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
    var l3 = txt(g, 58, 396, "THINK + ANSWER tokens: loss ON   (teal)", { "font-size": 13, fill: C.teal });
    var l4 = txt(g, 58, 414, "search snippets / page text: loss OFF (masked)", { "font-size": 13, fill: C.dim });
    var v = txt(g, 490, 386, "the model learns decisions, not the web's text", { "font-size": 14.5, fill: C.orange, "font-weight": 700 });
    return { update: function (t) {
      for (var i = 0; i < 8; i++) O(els[i], F(t, i * 0.07, i * 0.07 + 0.1));
      O(l1, F(t, 0.55, 0.66)); O(l2, F(t, 0.62, 0.72)); O(l3, F(t, 0.68, 0.78)); O(l4, F(t, 0.72, 0.82));
      O(v, F(t, 0.84, 0.95));
    } };
  });

  /* ---------- scene 3: curating a question pool the model cannot memorize ---------- */
  step("RL needs questions the base model has NOT memorized - so memorizable ones are filtered out.",
    "80,000 examples, mixed 1:1:3:3, 75% multi-hop, pass@10 contamination filter.", function (g) {
    txt(g, 40, 122, "two-stage quality filter", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    var f1 = box(g, 40, 138, 420, 92, C.blue);
    txt(g, 58, 164, "1. DeepSeek-R1 screening", { "font-size": 13.5, fill: C.blue, "font-weight": 700 });
    txt(g, 58, 188, "drop time-sensitive, subjective, harmful questions", { "font-size": 13, fill: C.ink });
    txt(g, 58, 210, "from NQ / TriviaQA / HotpotQA / 2WikiMultiHopQA", { "font-size": 13, fill: C.sub });
    var f2 = box(g, 40, 244, 420, 92, C.orange);
    txt(g, 58, 270, "2. pass@10 contamination filter", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
    txt(g, 58, 294, "sample 10 answers from the base model; drop the", { "font-size": 13, fill: C.ink });
    txt(g, 58, 314, "question if ANY of them already contains the truth", { "font-size": 13, fill: C.ink });
    var mix = [["NQ", 1, C.blue], ["TQ", 1, C.teal], ["HotpotQA", 3, C.orange], ["2Wiki", 3, C.purple]];
    txt(g, 520, 122, "the final 80,000-question pool", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    var bars = [];
    for (var i = 0; i < 4; i++) {
      var w = mix[i][1] * 92;
      var y = 148 + i * 44;
      txt(g, 520, y + 16, mix[i][0], { "font-size": 13.5, fill: C.sub });
      var b = S("rect", { x: 620, y: y, width: w, height: 22, rx: 4, fill: mix[i][2] }, g);
      bars.push(b);
      txt(g, 620 + w + 10, y + 16, "x" + mix[i][1], { "font-size": 13, fill: mix[i][2], "font-weight": 700 });
    }
    var hop = txt(g, 520, 350, "ratio 1:1:3:3  ->  75% multi-hop questions", { "font-size": 14.5, fill: C.teal, "font-weight": 700 });
    var v = txt(g, 40, 386, "if the model could answer from memory, RL would reward memorization",
      { "font-size": 14.5, fill: C.orange });
    var v2 = txt(g, 40, 410, "instead of search - so those questions never enter training.",
      { "font-size": 14.5, fill: C.orange });
    return { update: function (t) {
      O(f1, F(t, 0, 0.15)); O(f2, F(t, 0.18, 0.33));
      for (var i = 0; i < 4; i++) {
        var gr = ease(Math.min(1, F(t, 0.4 + i * 0.07, 0.62 + i * 0.07)));
        bars[i].setAttribute("width", mix[i][1] * 92 * gr);
      }
      O(hop, F(t, 0.7, 0.8)); O(v, F(t, 0.8, 0.88)); O(v2, F(t, 0.86, 0.94));
    } };
  });

  /* ---------- scene 4: reward and the GRPO group ---------- */
  step("Reward is deliberately simple: a format check, then word-level F1 - nothing else.",
    "16 rollouts per question form the group; GRPO normalizes rewards inside it.", function (g) {
    txt(g, 40, 122, "reward(answer, gold)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    var r1 = box(g, 40, 140, 400, 64, C.red);
    txt(g, 58, 166, "format wrong (no boxed answer):  reward = -1", { "font-size": 14, fill: C.red, "font-weight": 700 });
    txt(g, 58, 190, "a hard floor - sloppy output is always penalized", { "font-size": 12.5, fill: C.sub });
    var r2 = box(g, 40, 218, 400, 64, C.teal);
    txt(g, 58, 244, "format ok:  reward = word-level F1(y, gold)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    txt(g, 58, 268, "normalized: lowercase, punctuation stripped", { "font-size": 12.5, fill: C.sub });
    txt(g, 520, 122, "one question, 16 rollouts", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    var rw = [0.32, 0.61, 0.55, -1, 0.72, 0.48, -1, 0.66, 0.39, 0.58, 0.75, -1, 0.51, 0.63, 0.44, 0.69];
    var dots = [];
    for (var i = 0; i < 16; i++) {
      var x = 528 + (i % 8) * 48, y = 150 + Math.floor(i / 8) * 110;
      var h = rw[i] < 0 ? 8 : rw[i] * 84;
      var col = rw[i] < 0 ? C.red : C.teal;
      var b = S("rect", { x: x, y: y + (90 - h), width: 30, height: h, rx: 3, fill: col }, g);
      dots.push(b);
      txt(g, x + 4, y + 104, rw[i] < 0 ? "-1" : rw[i].toFixed(2), { "font-size": 10.5, fill: C.sub });
    }
    var v = txt(g, 40, 400, "advantage of a rollout = its reward vs the group's spread - no critic, no process rewards.",
      { "font-size": 14.5, fill: C.orange, "font-weight": 700 });
    var v2 = txt(g, 40, 428, "GRPO objective: clipped probability ratio + KL penalty to the reference policy.",
      { "font-size": 14, fill: C.sub });
    var v3 = txt(g, 40, 456, "16 trajectories per question: the group IS the baseline.",
      { "font-size": 14.5, fill: C.teal });
    return { update: function (t) {
      O(r1, F(t, 0, 0.14)); O(r2, F(t, 0.16, 0.3));
      for (var i = 0; i < 16; i++) O(dots[i], F(t, 0.3 + i * 0.025, 0.38 + i * 0.025));
      O(v, F(t, 0.74, 0.84)); O(v2, F(t, 0.82, 0.9)); O(v3, F(t, 0.88, 0.96));
    } };
  });

  /* ---------- scene 5: the infrastructure behind it ---------- */
  step("The unglamorous part: a distributed cluster whose only job is serving tool traffic.",
    "50 CPU nodes, 4,096 concurrent tool requests, a 7-day search cache.", function (g) {
    var api = box(g, 40, 150, 200, 130, C.blue);
    txt(g, 58, 178, "SEARCH / CRAWL APIs", { "font-size": 13.5, fill: C.blue, "font-weight": 700 });
    txt(g, 58, 204, "rate-limited, anti-crawl", { "font-size": 12.5, fill: C.sub });
    txt(g, 58, 226, "example cap: 200 calls/s", { "font-size": 12.5, fill: C.sub });
    txt(g, 58, 252, "retry layer absorbs failures", { "font-size": 12.5, fill: C.sub });
    var cache = box(g, 40, 306, 200, 84, C.orange);
    txt(g, 58, 332, "7-DAY SEARCH CACHE", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
    txt(g, 58, 356, "same query -> reuse results", { "font-size": 12.5, fill: C.ink });
    txt(g, 58, 376, "no re-paying API costs", { "font-size": 12.5, fill: C.ink });
    var cluster = [];
    for (var r = 0; r < 5; r++) {
      for (var c = 0; c < 10; c++) {
        cluster.push(S("rect", { x: 330 + c * 34, y: 150 + r * 34, width: 26, height: 26, rx: 4,
          fill: "#141b23", stroke: C.teal, "stroke-width": 1.2 }, g));
      }
    }
    txt(g, 330, 122, "50-NODE DISTRIBUTED CPU CLUSTER", { "font-size": 14.5, fill: C.teal, "font-weight": 700 });
    var a1 = arrow(g, 244, 200, 322, 200, C.blue);
    var a2 = arrow(g, 244, 348, 322, 300, C.orange);
    var gpu = txt(g, 330, 350, "4,096 concurrent tool requests per training step", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
    var note = txt(g, 330, 380, "256 prompts x 16 rollouts, each firing up to 10 tool calls against the live web", { "font-size": 13.5, fill: C.sub });
    var v = txt(g, 40, 434, "tool serving, not GPUs, is the bottleneck of web-grounded RL - so the authors built a CPU farm for it.",
      { "font-size": 14.5, fill: C.orange, "font-weight": 700 });
    return { update: function (t) {
      O(api, F(t, 0, 0.12)); O(cache, F(t, 0.1, 0.22)); O(a1, F(t, 0.2, 0.3)); O(a2, F(t, 0.24, 0.34));
      for (var i = 0; i < 50; i++) O(cluster[i], F(t, 0.26 + i * 0.006, 0.32 + i * 0.006));
      O(gpu, F(t, 0.6, 0.72)); O(note, F(t, 0.66, 0.78)); O(v, F(t, 0.8, 0.93));
    } };
  });

  /* ---------- scene 6: headline - best on all seven benchmarks ---------- */
  step("The result: a 7B outcome-RL agent tops prompt pipelines and RAG-RL baselines on all 7 datasets.",
    "TriviaQA MBE 85.0 vs 79.1 / 76.2; F1 climbs 0.375 -> ~0.55 during RL.", function (g) {
    txt(g, 60, 118, "TriviaQA, model-based evaluation (accuracy)", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
    var rows = [["CoT", 48.2, C.dim], ["Search-r1-base", 76.2, C.blue], ["R1-Searcher", 79.1, C.purple], ["DeepResearcher", 85.0, C.teal]];
    var bars = [], vals = [];
    for (var i = 0; i < 4; i++) {
      var y = 148 + i * 62;
      txt(g, 60, y + 18, rows[i][0], { "font-size": 13, fill: C.sub });
      var h = (rows[i][1] - 30) * 4.6;
      var b = S("rect", { x: 220, y: y, width: h, height: 26, rx: 4, fill: rows[i][2] }, g);
      bars.push(b);
      var v2 = txt(g, 228 + h, y + 19, rows[i][1].toFixed(1), { "font-size": 13.5, fill: rows[i][2], "font-weight": 700 });
      vals.push(v2);
    }
    txt(g, 560, 118, "F1 during training", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
    var grid = S("path", { d: "M 560 380 L 900 380 M 560 380 L 560 140", stroke: C.line, "stroke-width": 1.5, fill: "none" }, g);
    var curve = S("path", { d: "M 565 372 C 640 366 700 330 760 280 C 810 240 860 205 895 185",
      stroke: C.teal, "stroke-width": 3, fill: "none" }, g);
    var p1 = txt(g, 560, 402, "0.375", { "font-size": 13, fill: C.dim });
    var p2 = txt(g, 830, 168, "~0.55", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
    var tool = txt(g, 640, 250, "tool calls grow with", { "font-size": 12.5, fill: C.orange });
    var tool2 = txt(g, 640, 268, "question difficulty", { "font-size": 12.5, fill: C.orange });
    var b1 = txt(g, 60, 424, "+28.9 over prompt-engineering baselines", { "font-size": 15.5, fill: C.teal, "font-weight": 700 });
    var b2 = txt(g, 60, 452, "+7.2 over RAG-based RL agents  -  best on all 7 datasets", { "font-size": 15.5, fill: C.orange, "font-weight": 700 });
    return { update: function (t) {
      for (var i = 0; i < 4; i++) {
        var gr = ease(Math.min(1, F(t, i * 0.06, 0.28 + i * 0.06)));
        bars[i].setAttribute("width", (rows[i][1] - 30) * 4.6 * gr);
        vals[i].setAttribute("x", 228 + (rows[i][1] - 30) * 4.6 * gr);
        vals[i].textContent = (rows[i][1] * gr).toFixed(1);
        O(vals[i], gr);
      }
      var cg = F(t, 0.3, 0.72);
      curve.setAttribute("stroke-dasharray", "900");
      curve.setAttribute("stroke-dashoffset", 900 * (1 - cg));
      O(curve, cg > 0 ? 1 : 0);
      O(p1, F(t, 0.32, 0.42)); O(p2, F(t, 0.66, 0.78));
      O(tool, F(t, 0.5, 0.6)); O(tool2, F(t, 0.54, 0.64));
      O(b1, F(t, 0.78, 0.87)); O(b2, F(t, 0.85, 0.95));
    } };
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
    TX(svg, 40, 54, "DEEPRESEARCHER: RL ON THE REAL WEB", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zheng et al. (EMNLP 2025): GRPO trains a 7B agent on live search and browsing - best on all 7 QA benchmarks", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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