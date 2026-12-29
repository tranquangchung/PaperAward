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

  /* ---------- Scene 1: cost of API-based synthesis ---------- */
  step("Deep-research training data is usually bought from search APIs - and it cannot be reproduced.", "", function (g) {
    panel(g, 40, 110, 540, 290, "Cost of 5.76M search requests (paper: Table 3)");
    var rows = [
      ["Serper API ($1 / 1K)", 5760, C.red, "$5,760"],
      ["SerpAPI ($5 / 1K)", 28800, C.red, "$28,800"],
      ["Offline retriever", 0, C.teal, "$0"]
    ];
    var y = 175;
    rows.forEach(function (r) {
      TX(g, 70, y + 4, r[0], { fill: C.sub, "font-size": 15 });
      var w = Math.max(3, 430 * r[1] / 28800);
      S("rect", { x: 70, y: y + 14, width: w, height: 16, rx: 4, fill: r[2], opacity: 0.85 }, g);
      TX(g, 70 + w + 10, y + 27, r[3], { fill: r[2], "font-size": 15, "font-weight": "bold" }, g);
      y += 72;
    });
    panel(g, 620, 110, 300, 290, "Why APIs hurt");
    bullets(g, 645, 175, [
      "Rate limits throttle synthesis",
      "Rankings drift between runs",
      "Pages disappear or change",
      "Nobody can regenerate the data"
    ], C.sub, 14, 40);
    S("rect", { x: 40, y: 448, width: 880, height: 36, rx: 8, fill: C.panel, stroke: C.line }, g);
    TX(g, 60, 471, "OpenResearcher's answer: move the whole browsing environment offline - fixed corpus, fixed index, $0 per search.", { fill: C.teal, "font-size": 14 });
  });

  /* ---------- Scene 2: one-time bootstrap ---------- */
  step("Phase one runs online exactly once, then never again: gold documents are collected into a fixed offline corpus.", "The only paid step in the whole pipeline.", function (g) {
    var boxes = [
      [60, 130, 200, 56, "6K QA pairs", "sampled from MiroVerse", C.blue],
      [60, 240, 200, 56, "query = question", "+ reference answer", C.purple],
      [60, 350, 200, 56, "Serper API", "called ONE time", C.orange],
      [330, 240, 190, 56, "10K gold docs", "answer evidence, cleaned", C.teal],
      [330, 350, 190, 56, "15M FineWeb", "distractor documents", C.sub],
      [600, 290, 300, 80, "Offline corpus 15M docs", "Qwen3-Embedding-8B + FAISS index", C.teal]
    ];
    boxes.forEach(function (b) {
      S("rect", { x: b[0], y: b[1], width: b[2], height: b[3], rx: 10, fill: C.panel, stroke: b[6], "stroke-width": 1.5 }, g);
      TX(g, b[0] + b[2] / 2, b[1] + 24, b[4], { fill: C.ink, "font-size": 15, "text-anchor": "middle", "font-weight": "bold" });
      var t = S("text", { x: b[0] + b[2] / 2, y: b[1] + 44, fill: C.sub, "font-size": 12, "text-anchor": "middle" }, g);
      t.textContent = b[5];
    });
    arrow(g, 160, 186, 160, 236, C.line);
    arrow(g, 160, 296, 160, 346, C.line);
    arrow(g, 260, 378, 326, 290, C.line);
    arrow(g, 260, 378, 326, 378, C.line);
    arrow(g, 520, 268, 596, 310, C.teal);
    arrow(g, 520, 378, 596, 350, C.teal);
    S("rect", { x: 40, y: 448, width: 880, height: 36, rx: 8, fill: C.panel, stroke: C.line }, g);
    TX(g, 60, 471, "Gold docs guarantee answer evidence; distractors keep retrieval hard. Everything after is offline.", { fill: C.teal, "font-size": 14 });
  });

  /* ---------- Scene 3: three browser primitives ---------- */
  step("The teacher browses with three minimal tools - search, open, find - instead of one snippet API.", "GPT-OSS-120B as teacher; it never sees the reference answer.", function (g) {
    var tools = [
      [60, 120, "search", "top-K results: title, URL, snippet", C.blue],
      [60, 210, "open", "fetch the full content of a page", C.purple],
      [60, 300, "find", "exact string match inside an opened page", C.orange]
    ];
    tools.forEach(function (t) {
      S("rect", { x: t[0], y: t[1], width: 360, height: 66, rx: 10, fill: C.panel, stroke: t[4], "stroke-width": 1.5 }, g);
      TX(g, t[0] + 18, t[1] + 27, t[2], { fill: t[4], "font-size": 17, "font-weight": "bold" });
      TX(g, t[0] + 18, t[1] + 50, t[3], { fill: C.sub, "font-size": 13 });
    });
    panel(g, 470, 120, 450, 246, "One episode");
    bullets(g, 495, 180, [
      "1. reason: what query would find this?",
      "2. search -> snippets point to two pages",
      "3. open the promising page in full",
      "4. find \"MIT\" inside the page text",
      "5. reason -> answer, no answer leak"
    ], C.sub, 14, 36);
    S("rect", { x: 40, y: 448, width: 880, height: 36, rx: 8, fill: C.panel, stroke: C.line }, g);
    TX(g, 60, 471, "Snippet -> full page -> exact fact: the same zoom levels a human researcher uses, all over the fixed offline index.", { fill: C.teal, "font-size": 14 });
  });

  /* ---------- Scene 4: trajectory statistics ---------- */
  step("Filtering leaves 97K+ complete trajectories; successes are short and focused, failures wander.", "", function (g) {
    panel(g, 40, 110, 430, 300, "Tool calls per trajectory (Table 2)");
    var rows = [
      ["Success share", 56.7, 100, C.teal, "56.7%"],
      ["Avg calls: success", 38.4, 100, C.teal, "38.4"],
      ["Avg calls: failure", 71.7, 100, C.red, "71.7"],
      ["Median: success", 24.0, 100, C.blue, "24.0"],
      ["Median: failure", 79.0, 100, C.red, "79.0"]
    ];
    var y = 165;
    rows.forEach(function (r) {
      TX(g, 65, y + 4, r[0], { fill: C.sub, "font-size": 14 });
      hbar(g, 65, y + 12, 330, r[1], r[2], r[3], "");
      y += 48;
    });
    panel(g, 510, 110, 410, 300, "The long tail");
    bullets(g, 535, 175, [
      "Many trajectories exceed 100 tool calls",
      "Max observed: 185 calls, 119 searches",
      "Filtering drops: over context length,",
      "  malformed calls, no final answer",
      "Rejection sampling keeps ~55K correct",
      "Sequences packed to 256K tokens for SFT"
    ], C.sub, 14, 34);
    S("rect", { x: 40, y: 448, width: 880, height: 36, rx: 8, fill: C.panel, stroke: C.line }, g);
    TX(g, 60, 471, "Failures spend ~2x the tool calls of successes - wandering, not lack of knowledge, is the dominant failure mode.", { fill: C.orange, "font-size": 14 });
  });

  /* ---------- Scene 5: ablations ---------- */
  step("Five controlled ablations turn the environment into a design manual.", "", function (g) {
    var items = [
      ["RQ1  Correctness filter barely matters", "54.81 vs 55.06 vs 54.46 (Table 4)", C.blue],
      ["RQ2  Gold docs are ESSENTIAL", "54.81 -> 6.35 without them (Table 4)", C.red],
      ["RQ3  Turn budget plateaus ~100 turns", "beyond that, accuracy and hits stall (Fig 6)", C.purple],
      ["RQ4  search+open+find beats any subset", "43.86 -> 56.39 -> 62.17 (Table 5)", C.orange],
      ["RQ5  Opening beats retrieving", "P(correct|open-hit) 86.72 vs 61.84", C.teal]
    ];
    var y = 140;
    items.forEach(function (it) {
      S("rect", { x: 60, y: y, width: 840, height: 52, rx: 9, fill: C.panel, stroke: C.line }, g);
      S("rect", { x: 60, y: y, width: 6, height: 52, rx: 3, fill: it[2] }, g);
      TX(g, 84, y + 22, it[0], { fill: C.ink, "font-size": 15, "font-weight": "bold" });
      TX(g, 84, y + 42, it[1], { fill: C.sub, "font-size": 13 });
      y += 62;
    });
    S("rect", { x: 40, y: 460, width: 880, height: 26, rx: 8, fill: C.panel, stroke: C.line }, g);
    TX(g, 60, 478, "The environment's gold-doc labels make instrumentation that live web search could never provide.", { fill: C.teal, "font-size": 13 });
  });

  /* ---------- Scene 6: headline ---------- */
  step("SFT on ~55K correct trajectories: a 30B-A3B base jumps +34.0 points on BrowseComp-Plus.", "", function (g) {
    panel(g, 40, 110, 470, 300, "BrowseComp-Plus (Table 1)");
    var rows = [
      ["DeepSeek-R1", 16.4, C.dim],
      ["Nemotron-3-Nano (base)", 20.8, C.dim],
      ["GPT-4.1", 36.4, C.sub],
      ["Claude-4-Opus", 36.8, C.sub],
      ["Tongyi DeepResearch", 44.5, C.blue],
      ["OpenResearcher", 54.8, C.teal]
    ];
    var y = 162;
    rows.forEach(function (r) {
      hbar(g, 240, y, 250, r[1], 60, r[2], r[0]);
      y += 42;
    });
    panel(g, 550, 110, 370, 300, "Open-web transfer (Serper)");
    bullets(g, 575, 175, [
      "BrowseComp: 26.3 (base 10.6)",
      "GAIA: 64.1 (base 50.5)",
      "xbench-DeepSearch: 65.0",
      "Search API cost during training: $0",
      "Pass@1 0.567 -> Pass@16 0.792"
    ], C.sub, 14, 36);
    S("rect", { x: 40, y: 448, width: 880, height: 36, rx: 8, fill: C.panel, stroke: C.teal }, g);
    TX(g, 60, 471, "Trained fully offline, it still beats dedicated open-web agents - the recipe transfers.", { fill: C.teal, "font-size": 14, "font-weight": "bold" });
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
      headTx.textContent = ["Training research agents costs real money", "The one-time online bootstrap", "Three browser primitives, zero API fees", "What 97K trajectories look like", "Five ablations, one lesson each", "54.8% on BrowseComp-Plus at $0"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  OpenResearcher: A Fully Open Pipeline for Long-Horizon Deep Research Trajectory Synthesis (Li et al., EMNLP 2026)";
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