/* PaperAward animation — ToolLLM (ICLR 2024 spotlight), id: toolllm-iclr2024
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    attrs = attrs || {};
    var t = S("text", { x: x, y: y, fill: attrs.fill || "#9aa8b6", "font-size": attrs["font-size"] || 16, "font-weight": attrs["font-weight"] || 400, "text-anchor": attrs["text-anchor"] || "start" }, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t * t * (3 - 2 * t); }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa" };

  var scenes = [];

  function arrow(g, x1, y1, x2, y2, col) {
    col = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var bx = x2 - 10 * dx / len, by = y2 - 10 * dy / len;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col, "stroke-width": 2 }, g);
    var px = -dy / len, py = dx / len;
    S("polygon", { points: x2 + "," + y2 + " " + (bx + 5 * px) + "," + (by + 5 * py) + " " + (bx - 5 * px) + "," + (by - 5 * py), fill: col }, g);
  }

  function box(g, x, y, w, h, label, col, fs, items, a, b) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: col || C.blue, "stroke-width": 1.6 }, g);
    if (label) {
      var t = TX(g, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label, { "text-anchor": "middle", fill: col || C.blue, "font-size": fs || 15, "font-weight": 700 });
      if (items) items.push(staged(t, a, b));
    }
    return r;
  }

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.setAttribute("style", "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;");
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    root.appendChild(svg);
    el.appendChild(root); /* attach BEFORE building scenes: getTotalLength needs a rendered element */

    TX(svg, 40, 54, "ToolLLM — teaching LLMs to master 16,000+ real APIs", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Qin et al., ICLR 2024 spotlight — arXiv 2307.16789 · ToolBench + ToolLLaMA", { "font-size": 17, fill: C.sub });

    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    scenes = [
      toolScene1(svg), toolScene2(svg), toolScene3(svg), toolScene4(svg), toolScene5(svg), toolScene6(svg)
    ];

    var stl = document.createElement("style");
    stl.textContent = ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;}" +
      ".pwa-ctl button:hover{filter:brightness(1.15);}.pwa-ctl button:active{transform:translateY(1px);}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px;}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff;}.pwa-play{background:#2dd4bf;color:#04231c;}";
    document.head.appendChild(stl);

    var ctl = document.createElement("div");
    ctl.setAttribute("class", "pwa-ctl");
    ctl.setAttribute("style", "display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;");
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;");
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext); ctl.appendChild(capTx); ctl.appendChild(indTx);
    el.appendChild(ctl);

    var n = scenes.length;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, n - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < n; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].footer;
      capTx.textContent = scenes[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + n;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / 2600;
        if (t >= 1 + 500 / 2600) { t = 0; idx = (idx + 1) % n; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + n) % n; t = 0; playing = false; render(); };
    bNext.onclick = function () { idx = (idx + 1) % n; t = 0; playing = false; render(); };
    bPlay.onclick = function () { playing = !playing; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
  }

  function ramp(it, t) {
    var d = it.b - it.a;
    return ease(clamp(d > 0 ? (t - it.a) / d : 1, 0, 1));
  }

  function makeUpdater(items) {
    return function (t) {
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var e = ramp(it, t);
        it.el.setAttribute("opacity", e);
        if (it.draw) it.el.setAttribute("stroke-dashoffset", (1 - e) * it.len);
      }
    };
  }
  function staged(el, a, b) { el.setAttribute("opacity", 0); return { el: el, a: a, b: b }; }
  function hgrow(el, a, b, wMax) {
    return { el: el, a: a, b: b, hgrow: true, wMax: wMax };
  }
  function makeGrower(items) {
    return function (t) {
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var e = ramp(it, t);
        it.el.setAttribute("opacity", e);
        if (it.hgrow) {
          it.el.setAttribute("width", Math.max(0.01, it.wMax * e));
        } else if (it.draw) {
          it.el.setAttribute("stroke-dashoffset", (1 - e) * it.len);
        }
      }
    };
  }
  function drawLine(el, a, b) {
    var len = el.getTotalLength ? el.getTotalLength() : 600;
    el.setAttribute("stroke-dasharray", len);
    el.setAttribute("stroke-dashoffset", len);
    return { el: el, a: a, b: b, draw: true, len: len };
  }

  /* ---------------- Scene 1: the problem ---------------- */
  function toolScene1(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    items.push(staged(TX(g, 480, 138, "LLMs write fluent text — but acting in the world is harder", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink }), 0.0, 0.15));

    var lp = S("rect", { x: 70, y: 170, width: 400, height: 250, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    items.push(staged(lp, 0.05, 0.2));
    items.push(staged(TX(g, 270, 200, "Earlier benchmarks were toy-scale", { "text-anchor": "middle", "font-size": 15, fill: C.sub }), 0.1, 0.25));
    items.push(staged(TX(g, 95, 240, "API-Bank", { "font-size": 15, "font-weight": 700, fill: C.ink }), 0.2, 0.32));
    items.push(staged(TX(g, 95, 262, "53 tools, simulated responses", { "font-size": 13.5, fill: C.dim }), 0.2, 0.32));
    items.push(staged(TX(g, 95, 300, "APIBench", { "font-size": 15, "font-weight": 700, fill: C.ink }), 0.32, 0.45));
    items.push(staged(TX(g, 95, 322, "33 tools, single-step calls", { "font-size": 13.5, fill: C.dim }), 0.32, 0.45));
    items.push(staged(TX(g, 95, 360, "ToolAlpaca", { "font-size": 15, "font-weight": 700, fill: C.ink }), 0.45, 0.58));
    items.push(staged(TX(g, 95, 382, "400 tools, simulated APIs", { "font-size": 13.5, fill: C.dim }), 0.45, 0.58));

    var rp = S("rect", { x: 510, y: 170, width: 390, height: 250, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    items.push(staged(rp, 0.05, 0.2));
    items.push(staged(TX(g, 705, 200, "What real tool use needs", { "text-anchor": "middle", "font-size": 15, fill: C.sub }), 0.1, 0.25));
    items.push(staged(TX(g, 535, 242, "•  live APIs: auth, rate limits, messy params", { "font-size": 14.5, fill: C.orange }), 0.3, 0.45));
    items.push(staged(TX(g, 535, 286, "•  multi-step chains (4.0 steps avg)", { "font-size": 14.5, fill: C.orange }), 0.45, 0.6));
    items.push(staged(TX(g, 535, 330, "•  generalization to unseen instructions,", { "font-size": 14.5, fill: C.orange }), 0.6, 0.75));
    items.push(staged(TX(g, 535, 352, "    tools, and categories", { "font-size": 14.5, fill: C.orange }), 0.6, 0.75));

    items.push(staged(TX(g, 480, 462, "Small, simulated, single-step data could not train or test real tool use — ToolBench fixes all three.", { "text-anchor": "middle", "font-size": 15.5, fill: C.sub }), 0.88, 1.0));

    return { g: g, api: { update: makeUpdater(items) },
      caption: "Earlier benchmarks used few tools with simulated responses, so models never faced real APIs or long multi-tool chains.",
      footer: "Tool counts and simulation status of prior benchmarks (Table 1)." };
  }

  /* ---------------- Scene 2: ToolBench pipeline ---------------- */
  function toolScene2(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    items.push(staged(TX(g, 480, 138, "ToolBench: three phases from raw hub to training data", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink }), 0.0, 0.15));

    var cols = [
      { x: 60, col: C.blue, head: "1 · Crawl RapidAPI", lines: ["10,853 tools harvested", "53,190 APIs harvested", "filter → 3,451 tools", "→ 16,464 APIs", "49 categories, 500+ collections"], a: 0.1 },
      { x: 380, col: C.purple, head: "2 · Generate instructions", lines: ["I1: 87,413 single-tool", "I2: 84,815 multi-tool", "I3: 25,251 collection", "≈200k (instr., API) pairs", "seeds + ChatGPT"], a: 0.35 },
      { x: 700, col: C.teal, head: "3 · Annotate solutions", lines: ["DFSDT decision trees", "126,486 solution pairs", "469,585 real API calls", "4.0 steps per solution", "vs BFS: far fewer LLM calls"], a: 0.6 }
    ];
    for (var i = 0; i < cols.length; i++) {
      var c = cols[i];
      var p = S("rect", { x: c.x, y: 175, width: 260, height: 245, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
      items.push(staged(p, c.a, c.a + 0.12));
      items.push(staged(TX(g, c.x + 130, 205, c.head, { "text-anchor": "middle", "font-size": 15.5, "font-weight": 700, fill: c.col }), c.a + 0.04, c.a + 0.16));
      for (var j = 0; j < c.lines.length; j++) {
        items.push(staged(TX(g, c.x + 20, 242 + j * 34, c.lines[j], { "font-size": 14, fill: j === 2 || j === 3 ? C.ink : C.sub, "font-weight": j === 2 || j === 3 ? 700 : 400 }), c.a + 0.08 + j * 0.03, c.a + 0.18 + j * 0.03));
      }
    }
    var a1 = S("path", { d: "M 325 290 L 372 290", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
    items.push(drawLine(a1, 0.3, 0.42));
    var a2 = S("path", { d: "M 645 290 L 692 290", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
    items.push(drawLine(a2, 0.55, 0.67));
    items.push(staged(TX(g, 480, 462, "Real endpoints, real calls: 16,464 APIs across 49 categories, fully annotated.", { "text-anchor": "middle", "font-size": 15.5, fill: C.sub }), 0.88, 1.0));

    return { g: g, api: { update: makeUpdater(items) },
      caption: "Phase 1 crawls and filters RapidAPI; phase 2 generates ~200k instructions; phase 3 annotates 126,486 solution paths with DFSDT.",
      footer: "Construction phases and dataset scale (Table 1, Figure 1)." };
  }

  /* ---------------- Scene 3: DFSDT vs ReACT ---------------- */
  function toolScene3(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    items.push(staged(TX(g, 480, 138, "DFSDT: give up, backtrack, try another branch", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink }), 0.0, 0.15));

    var lp = S("rect", { x: 70, y: 170, width: 390, height: 250, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    items.push(staged(lp, 0.05, 0.2));
    items.push(staged(TX(g, 265, 200, "ReACT: one linear chain", { "text-anchor": "middle", "font-size": 15, fill: C.sub }), 0.1, 0.25));
    var seq = [["Thought", C.blue], ["Action", C.sub], ["Observation", C.sub], ["Action", C.sub], ["Observation", C.sub]];
    for (var i = 0; i < seq.length; i++) {
      var bx = 84 + i * 68;
      items.push(staged(box(g, bx, 235, 62, 40, seq[i][0], seq[i][1], 10, items, 0.15 + i * 0.05, 0.25 + i * 0.05), 0.15 + i * 0.05, 0.25 + i * 0.05));
    }
    var dead = S("path", { d: "M 430 246 L 448 262 M 448 246 L 430 262", stroke: C.red, "stroke-width": 2.4, fill: "none" }, g);
    items.push(drawLine(dead, 0.45, 0.55));
    items.push(staged(TX(g, 265, 310, "A dead API or bad parameters end the run.", { "text-anchor": "middle", "font-size": 13.5, fill: C.red }), 0.5, 0.62));
    items.push(staged(TX(g, 265, 345, "ChatGPT avg pass rate: 35.3", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink }), 0.6, 0.72));
    items.push(staged(TX(g, 265, 368, "(ReACT@N with retries: 44.5)", { "text-anchor": "middle", "font-size": 12.5, fill: C.dim }), 0.6, 0.72));

    var rp = S("rect", { x: 500, y: 170, width: 400, height: 250, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    items.push(staged(rp, 0.05, 0.2));
    items.push(staged(TX(g, 700, 200, "DFSDT: a depth-first decision tree", { "text-anchor": "middle", "font-size": 15, fill: C.sub }), 0.1, 0.25));
    items.push(staged(box(g, 668, 222, 64, 32, "root", C.teal, 12, items, 0.3, 0.4), 0.3, 0.4));
    items.push(staged(box(g, 530, 300, 92, 32, "path A ✓", C.teal, 12, items, 0.4, 0.5), 0.4, 0.5));
    items.push(staged(box(g, 654, 300, 92, 32, "give up ✗", C.red, 12, items, 0.48, 0.58), 0.48, 0.58));
    items.push(staged(box(g, 778, 300, 92, 32, "path B ✓", C.teal, 12, items, 0.56, 0.66), 0.56, 0.66));
    var e1 = S("path", { d: "M 680 258 L 588 296", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
    var e2 = S("path", { d: "M 700 258 L 700 296", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
    var e3 = S("path", { d: "M 720 258 L 812 296", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
    items.push(drawLine(e1, 0.4, 0.5)); items.push(drawLine(e2, 0.48, 0.58)); items.push(drawLine(e3, 0.56, 0.66));
    var bt = S("path", { d: "M 700 300 C 700 360 760 360 800 336", stroke: C.orange, "stroke-width": 2, fill: "none", "stroke-dasharray": "5 5" }, g);
    items.push(drawLine(bt, 0.66, 0.78));
    items.push(staged(TX(g, 700, 378, "dead branch → give up → backtrack", { "text-anchor": "middle", "font-size": 13, fill: C.orange }), 0.72, 0.82));
    items.push(staged(TX(g, 700, 405, "ChatGPT avg pass rate: 63.8", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.teal }), 0.78, 0.88));
    items.push(staged(TX(g, 480, 462, "Searching the tree instead of one chain lifts the pass rate from 35.3 to 63.8 (Table 3).", { "text-anchor": "middle", "font-size": 15.5, fill: C.sub }), 0.88, 1.0));

    return { g: g, api: { update: makeUpdater(items) },
      caption: "DFSDT explores a decision tree: it tries a path, gives up on dead branches, backtracks, and finds a working solution — far above ReACT (Table 3).",
      footer: "Reasoning-strategy ablation with ChatGPT, average pass rate (Table 3)." };
  }

  /* ---------------- Scene 4: inference pipeline ---------------- */
  function toolScene4(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    items.push(staged(TX(g, 480, 138, "Inference: retrieve APIs, then reason with DFSDT", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink }), 0.0, 0.15));

    items.push(staged(box(g, 55, 200, 130, 66, "", C.sub, 14), 0.1, 0.22));
    items.push(staged(TX(g, 120, 226, "Instruction", { "text-anchor": "middle", "font-size": 14.5, "font-weight": 700, fill: C.ink }), 0.1, 0.22));
    items.push(staged(TX(g, 120, 248, "user request", { "text-anchor": "middle", "font-size": 12, fill: C.dim }), 0.1, 0.22));
    items.push(staged(box(g, 240, 200, 210, 66, "", C.blue, 14), 0.25, 0.37));
    items.push(staged(TX(g, 345, 224, "API retriever", { "text-anchor": "middle", "font-size": 14.5, "font-weight": 700, fill: C.blue }), 0.25, 0.37));
    items.push(staged(TX(g, 345, 246, "fine-tuned Sentence-BERT", { "text-anchor": "middle", "font-size": 12, fill: C.sub }), 0.25, 0.37));
    items.push(staged(TX(g, 345, 285, "top-5 APIs · NDCG@1 78.0", { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: C.ink }), 0.35, 0.47));
    items.push(staged(box(g, 505, 200, 215, 66, "", C.teal, 14), 0.45, 0.57));
    items.push(staged(TX(g, 612, 224, "ToolLLaMA (7B)", { "text-anchor": "middle", "font-size": 14.5, "font-weight": 700, fill: C.teal }), 0.45, 0.57));
    items.push(staged(TX(g, 612, 246, "multi-round DFSDT", { "text-anchor": "middle", "font-size": 12, fill: C.sub }), 0.45, 0.57));
    items.push(staged(box(g, 775, 200, 130, 66, "", C.orange, 14), 0.6, 0.72));
    items.push(staged(TX(g, 840, 226, "RapidAPI", { "text-anchor": "middle", "font-size": 14.5, "font-weight": 700, fill: C.orange }), 0.6, 0.72));
    items.push(staged(TX(g, 840, 248, "live calls", { "text-anchor": "middle", "font-size": 12, fill: C.dim }), 0.6, 0.72));
    var f1 = S("path", { d: "M 185 233 L 232 233", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
    var f2 = S("path", { d: "M 450 233 L 497 233", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
    var f3 = S("path", { d: "M 720 233 L 767 233", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
    items.push(drawLine(f1, 0.2, 0.32)); items.push(drawLine(f2, 0.4, 0.52)); items.push(drawLine(f3, 0.55, 0.67));
    var loop = S("path", { d: "M 612 266 C 612 330 840 330 840 272", stroke: C.teal, "stroke-width": 2, fill: "none", "stroke-dasharray": "5 5" }, g);
    items.push(drawLine(loop, 0.67, 0.8));
    items.push(staged(TX(g, 726, 330, "observations feed the next round", { "text-anchor": "middle", "font-size": 12.5, fill: C.teal }), 0.75, 0.85));
    items.push(staged(box(g, 330, 370, 300, 60, "", C.purple, 14), 0.8, 0.9));
    items.push(staged(TX(g, 480, 396, "ToolEval scores every trace", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.purple }), 0.8, 0.9));
    items.push(staged(TX(g, 480, 418, "87.1% pass / 80.3% win agreement with humans", { "text-anchor": "middle", "font-size": 12, fill: C.sub }), 0.8, 0.9));
    items.push(staged(TX(g, 480, 470, "Retriever proposes the APIs; ToolLLaMA chains them until the instruction is solved.", { "text-anchor": "middle", "font-size": 15.5, fill: C.sub }), 0.9, 1.0));

    return { g: g, api: { update: makeUpdater(items) },
      caption: "The fine-tuned retriever proposes the top-5 APIs; ToolLLaMA calls them over multiple DFSDT rounds; ToolEval grades the whole trace.",
      footer: "Inference-time pipeline (Figure 1)." };
  }

  /* ---------------- Scene 5: main results (horizontal bars) ---------------- */
  function toolScene5(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    items.push(staged(TX(g, 480, 138, "Main result: a 7B open model closes in on GPT-4", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink }), 0.0, 0.15));
    var panel = S("rect", { x: 60, y: 162, width: 840, height: 286, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    items.push(staged(panel, 0.05, 0.18));
    items.push(staged(TX(g, 480, 190, "average pass rate on ToolEval — higher is better", { "text-anchor": "middle", "font-size": 13.5, fill: C.dim }), 0.1, 0.22));

    var rows = [
      { label: "GPT-4 + DFSDT", val: 71.1, col: C.blue, a: 0.25 },
      { label: "ToolLLaMA + Retriever", val: 67.3, col: C.teal, a: 0.4 },
      { label: "ToolLLaMA", val: 66.7, col: C.teal, a: 0.55 },
      { label: "ChatGPT + DFSDT", val: 64.3, col: C.purple, a: 0.7 },
      { label: "ChatGPT + ReACT", val: 40.2, col: C.dim, a: 0.85 }
    ];
    var barX = 280, wMax = 480;
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], y = 210 + i * 46;
      items.push(staged(TX(g, 262, y + 19, r.label, { "text-anchor": "end", "font-size": 15, fill: C.ink }), r.a, r.a + 0.1));
      var bar = S("rect", { x: barX, y: y, width: 0.01, height: 26, rx: 5, fill: r.col }, g);
      items.push(hgrow(bar, r.a, r.a + 0.12, r.val / 71.1 * wMax));
      items.push(staged(TX(g, barX + r.val / 71.1 * wMax + 12, y + 19, r.val.toFixed(1), { "font-size": 15, "font-weight": 700, fill: r.col }), r.a + 0.1, r.a + 0.2));
    }
    items.push(staged(TX(g, 480, 470, "ToolLLaMA (66.7) beats ChatGPT+DFSDT (64.3); only GPT-4+DFSDT (71.1) is higher.", { "text-anchor": "middle", "font-size": 15.5, fill: C.sub }), 0.9, 1.0));

    return { g: g, api: { update: makeGrower(items) },
      caption: "Average pass rate across ToolEval (Table 4): ToolLLaMA reaches 66.7 — above ChatGPT+DFSDT's 64.3, below GPT-4+DFSDT's 71.1.",
      footer: "Main ToolEval results, average pass rate (Table 4)." };
  }

  /* ---------------- Scene 6: OOD + headline ---------------- */
  function toolScene6(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    items.push(staged(TX(g, 480, 138, "It generalizes — and matches ChatGPT", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink }), 0.0, 0.15));

    var lp = S("rect", { x: 60, y: 170, width: 470, height: 250, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    items.push(staged(lp, 0.05, 0.2));
    items.push(staged(TX(g, 295, 200, "Out-of-domain: APIBench AST ↑", { "text-anchor": "middle", "font-size": 15, fill: C.sub }), 0.1, 0.25));
    items.push(staged(TX(g, 90, 240, "", { "font-size": 12.5 }), 0, 0.01));
    var colx = [300, 380, 460];
    var heads = ["HF", "Torch", "Tensor"];
    for (var h = 0; h < 3; h++) {
      items.push(staged(TX(g, colx[h], 242, heads[h], { "text-anchor": "middle", "font-size": 12.5, "font-weight": 700, fill: C.dim }), 0.25, 0.37));
    }
    var orows = [
      { label: "ToolLLaMA + ours", vals: ["16.77", "51.16", "40.59"], col: C.teal, bold: true, a: 0.35 },
      { label: "Gorilla-ZS + BM25", vals: ["10.51", "44.62", "34.31"], col: C.dim, bold: false, a: 0.5 },
      { label: "ToolLLaMA + oracle", vals: ["88.80", "85.88", "88.62"], col: C.sub, bold: false, a: 0.65 }
    ];
    for (var i = 0; i < orows.length; i++) {
      var r = orows[i], y = 278 + i * 44;
      items.push(staged(TX(g, 90, y, r.label, { "font-size": 13.5, "font-weight": r.bold ? 700 : 400, fill: r.bold ? C.ink : C.sub }), r.a, r.a + 0.1));
      for (var v = 0; v < 3; v++) {
        items.push(staged(TX(g, colx[v], y, r.vals[v], { "text-anchor": "middle", "font-size": 13.5, "font-weight": r.bold ? 700 : 400, fill: r.col }), r.a, r.a + 0.1));
      }
    }
    items.push(staged(TX(g, 295, 400, "retrieved APIs, no oracle (Table 5)", { "text-anchor": "middle", "font-size": 12, fill: C.dim }), 0.75, 0.85));

    var rp = S("rect", { x: 560, y: 170, width: 340, height: 250, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.8 }, g);
    items.push(staged(rp, 0.05, 0.2));
    items.push(staged(TX(g, 730, 235, "ToolLLaMA", { "text-anchor": "middle", "font-size": 22, "font-weight": 800, fill: C.teal }), 0.3, 0.45));
    items.push(staged(TX(g, 730, 272, "≈  ChatGPT", { "text-anchor": "middle", "font-size": 22, "font-weight": 800, fill: C.ink }), 0.45, 0.6));
    items.push(staged(TX(g, 730, 315, "66.7 vs 64.3 avg pass", { "text-anchor": "middle", "font-size": 15, fill: C.sub }), 0.6, 0.72));
    items.push(staged(TX(g, 730, 342, "from a 7B open model", { "text-anchor": "middle", "font-size": 15, fill: C.sub }), 0.6, 0.72));
    items.push(staged(TX(g, 730, 385, "beats Claude-2 and Text-Davinci-003", { "text-anchor": "middle", "font-size": 12.5, fill: C.dim }), 0.75, 0.85));
    items.push(staged(TX(g, 480, 470, "Trained on ToolBench, ToolLLaMA uses 16,464 real APIs about as well as ChatGPT.", { "text-anchor": "middle", "font-size": 15.5, fill: C.sub }), 0.9, 1.0));

    return { g: g, api: { update: makeUpdater(items) },
      caption: "On unseen toolsets (APIBench), ToolLLaMA's retrieved-API scores far beat BM25, and its headline result nearly matches ChatGPT (Table 5, Table 4).",
      footer: "Out-of-domain evaluation (Table 5) and headline comparison (Table 4)." };
  }

  window.PaperAnim = { mount: mount };
})();