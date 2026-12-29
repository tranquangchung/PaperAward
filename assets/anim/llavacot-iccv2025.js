/* LLAVA-COT: STRUCTURED REASONING WITH STAGE-WISE RETRACING - animation.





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


  C.green = "#39d98a";
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function note(g, l1, l2) {
    box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, l1, { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, l2, { "font-size": 12.5, fill: C.sub });
  }
  function bar(g, x, base, w, h, col) {
    return S("rect", { x: x, y: base - h, width: w, height: h, rx: 4, fill: col }, g);
  }

  /* ---------- scene 1: answer first, justify later ---------- */
  step("Asked a multi-step question, a base VLM writes the answer immediately, then spends its generation back-filling justification - token-by-token generation makes early errors committed.",
    "An early wrong token becomes a path; the rest of the text is rationalization, not reasoning.", function (g) {
    box(g, 40, 118, 420, 190, C.red);
    txt(g, 58, 142, "base VLM: answer first, justify later", { "font-size": 13, fill: C.red, "font-weight": 700 });
    txt(g, 58, 172, "Q:  a bus holds 20; 7 leave, 5 board. How many now?", { "font-size": 11, fill: C.sub });
    S("rect", { x: 58, y: 186, width: 220, height: 26, rx: 5, fill: "#241a1a", stroke: C.red }, g);
    txt(g, 66, 204, "The answer is 15.", { "font-size": 12, fill: C.red, "font-weight": 700 });
    txt(g, 58, 236, "then the stream rationalizes: '20 - 7 = 13, 13 + 5 = 18...'", { "font-size": 10.5, fill: C.sub });
    txt(g, 58, 252, "...oops - but the committed answer stays 15.'", { "font-size": 10.5, fill: C.dim });
    txt(g, 58, 278, "prompted CoT does not fix it: steps and the answer", { "font-size": 10.5, fill: C.orange });
    txt(g, 58, 294, "still mix into one free-running stream.", { "font-size": 10.5, fill: C.orange });
    box(g, 500, 118, 420, 190, C.blue);
    txt(g, 518, 142, "what reasoning is missing", { "font-size": 13, fill: C.blue, "font-weight": 700 });
    txt(g, 518, 172, "1  SYSTEMATIC - the process needs distinct phases,", { "font-size": 11, fill: C.sub });
    txt(g, 530, 188, "not one free-associating chain of steps.", { "font-size": 11, fill: C.sub });
    txt(g, 518, 212, "2  STRUCTURED - the model must know which phase", { "font-size": 11, fill: C.sub });
    txt(g, 530, 228, "it is in, and what that phase is for.", { "font-size": 11, fill: C.sub });
    txt(g, 518, 258, "vanilla CoT has neither - so errors compound", { "font-size": 10.5, fill: C.dim });
    txt(g, 518, 274, "and hallucinations enter mid-reasoning.", { "font-size": 10.5, fill: C.dim });
    box(g, 40, 328, 880, 108, C.line);
    txt(g, 60, 354, "the fix has two halves", { "font-size": 12.5, fill: C.text, "font-weight": 700 });
    txt(g, 60, 380, "half 1:  train the model to reason in tagged stages  (LLaVA-CoT-100k, distilled from GPT-4o)", { "font-size": 11, fill: C.sub });
    txt(g, 60, 402, "half 2:  search at test time across stages, and retrace a stage when its candidates all fail", { "font-size": 11, fill: C.sub });
    txt(g, 60, 424, "both are cheap ideas on an 11B model - and together they beat far larger systems.", { "font-size": 10.5, fill: C.green });
    note(g, "Autoregressive generation makes mistakes irreversible: an early wrong token becomes a committed path.",
      "LLaVA-CoT answer: structure the reasoning itself - four stages the model always knows it is in.");
    return { update: function () {} };
  });

  /* ---------- scene 2: four tagged stages, learned from 100k ---------- */
  step("LLaVA-CoT-100k wraps GPT-4o reasoning in four tags - SUMMARY plans, CAPTION looks, REASONING works, CONCLUSION answers - and full-parameter SFT installs the discipline.",
    "Only CONCLUSION is user-facing; the first three stages are hidden work, chosen by the model itself.", function (g) {
    var stages = [
      [40, C.green, "SUMMARY", "task outline + plan"],
      [270, C.blue, "CAPTION", "relevant image only"],
      [500, C.orange, "REASONING", "step-by-step analysis"],
      [730, C.green, "CONCLUSION", "final answer (visible)"]
    ];
    for (var i = 0; i < 4; i++) {
      box(g, stages[i][0], 126, 190, 84, stages[i][1]);
      txt(g, stages[i][0] + 16, 152, "<" + stages[i][2] + ">", { "font-size": 12.5, fill: stages[i][1], "font-weight": 700 });
      txt(g, stages[i][0] + 16, 174, stages[i][3], { "font-size": 10.5, fill: C.sub });
      if (i < 3) arrow(g, stages[i][0] + 192, 168, stages[i + 1][0] - 4, 168, C.line);
    }
    box(g, 40, 236, 420, 152, C.line);
    txt(g, 58, 262, "LLaVA-CoT-100k: 99k image-QA pairs", { "font-size": 12, fill: C.sub, "font-weight": 700 });
    txt(g, 58, 286, "10 VQA sources: ShareGPT4V 31.3k, ChartQA 17.2k, A-OKVQA", { "font-size": 10.5, fill: C.sub });
    txt(g, 58, 302, "16.1k, AI2D 11.4k, GeoQA+ 11.4k, ScienceQA 5.6k, DocVQA 4k...", { "font-size": 10.5, fill: C.sub });
    txt(g, 58, 326, "GPT-4o prompted PER STAGE (one-shot annotation was worse),", { "font-size": 10.5, fill: C.sub });
    txt(g, 58, 342, "then outputs filtered and wrapped in the four tags.", { "font-size": 10.5, fill: C.sub });
    txt(g, 58, 368, "stage-wise prompting is why the data teaches structure.", { "font-size": 10.5, fill: C.orange });
    box(g, 500, 236, 420, 152, C.green);
    txt(g, 518, 262, "full-parameter SFT on 8xH100", { "font-size": 12, fill: C.green, "font-weight": 700 });
    txt(g, 518, 286, "base: Llama-3.2-11B-Vision-Instruct (avg 56.6,", { "font-size": 10.5, fill: C.sub });
    txt(g, 518, 302, "the weakest model in the comparison table).", { "font-size": 10.5, fill: C.sub });
    txt(g, 518, 326, "avg 56.6 -> 62.4    raw Q&A data only: 59.0", { "font-size": 11.5, fill: C.green, "font-weight": 700 });
    txt(g, 518, 348, "tags removed: 60.9  (-1.5)   |   never breaks tag format.", { "font-size": 10.5, fill: C.sub });
    txt(g, 518, 370, "gains live in reasoning skills, not perception.", { "font-size": 10.5, fill: C.green });
    note(g, "The tags give the model an explicit sense of which sub-task it is in - the structure vanilla CoT lacks.",
      "Structured training is worth ~3.4 over plain Q&A fine-tuning; the tags themselves another ~1.5.");
    return { update: function () {} };
  });

  /* ---------- scene 3: SWIRES - beam search that can retrace ---------- */
  step("At each stage SWIRES generates M candidates and scores them with a reward model; if the whole stage fails a threshold, it backtracks and regenerates the previous stage instead of proceeding.",
    "Beam search prunes by rank; SWIRES gates on quality - and repairs the stage that caused the failure.", function (g) {
    var sx = [40, 270, 500, 730];
    var names = ["SUMMARY", "CAPTION", "REASONING", "CONCLUSION"];
    var cols = [C.green, C.red, C.orange, C.green];
    var cand = [
      [["0.91 keep", 1], ["0.84 keep", 1], ["0.77 drop", 0], ["0.62 drop", 0]],
      [["0.41 fail", 0], ["0.52 fail", 0], ["0.38 fail", 0], ["0.44 fail", 0]],
      [["0.88 keep", 1], ["0.79 keep", 1], ["0.71 drop", 0], ["0.66 drop", 0]],
      [["0.93 ANSWER", 1], ["0.81", 0], ["0.74", 0], ["0.69", 0]]
    ];
    for (var s = 0; s < 4; s++) {
      box(g, sx[s], 126, 190, 168, cols[s]);
      txt(g, sx[s] + 14, 150, "<" + names[s] + ">", { "font-size": 11.5, fill: cols[s], "font-weight": 700 });
      for (var r = 0; r < 4; r++) {
        txt(g, sx[s] + 16, 172 + r * 19, "c" + (r + 1) + "  " + cand[s][r][0],
          { "font-size": 10.5, fill: cand[s][r][1] ? C.sub : C.dim });
      }
      if (s < 3) arrow(g, sx[s] + 192, 210, sx[s + 1] - 4, 210, C.line);
    }
    txt(g, 58, 286, "top N = 2 pass; each spawns M/N", { "font-size": 9.5, fill: C.green });
    txt(g, 284, 286, "max < tau: nothing passes", { "font-size": 9.5, fill: C.red });
    S("path", { d: "M 365 294 L 365 312 L 135 312 L 135 298", fill: "none", stroke: C.red,
      "stroke-width": 1.6, "stroke-dasharray": "5 4" }, g);
    txt(g, 150, 330, "retrace: regenerate CAPTION, feed back, retry (up to C)", { "font-size": 10.5, fill: C.red });
    box(g, 40, 344, 880, 96, C.line);
    txt(g, 60, 370, "the rule at every stage:  generate M  ->  score with reward R(q, I, s)  ->  if max R >= tau: keep top N, each spawns M/N children", { "font-size": 11, fill: C.sub });
    txt(g, 60, 392, "else: keep the pool, retrace to the previous stage (retracing starts at CAPTION - SUMMARY is almost always good).", { "font-size": 11, fill: C.sub });
    txt(g, 60, 414, "final answer = max-reward candidate overall;  R = InternLM-XComposer2.5-Reward, test time only.", { "font-size": 11, fill: C.sub });
    txt(g, 60, 434, "candidate scores here are illustrative (toy); tau and C are set empirically per stage.", { "font-size": 10, fill: C.dim });
    note(g, "Beam search prunes by rank - the best of four bad captions still survives. SWIRES gates on absolute quality.",
      "When a whole stage fails, the fault usually lies upstream: retrace repairs the root cause, not the symptom.");
    return { update: function () {} };
  });

  /* ---------- scene 4: test-time scaling (Figure 5 story) ---------- */
  step("On MMStar all three searches beat the 57.6 no-scaling base - but best-of-N and stage-wise beam plateau near 10,000 seconds while SWIRES keeps converting compute into accuracy.",
    "Curves are schematic; endpoints and the plateau behavior are what Figure 5 shows.", function (g) {
    txt(g, 90, 124, "MMStar accuracy vs test-time compute (log scale, one A800 node)", { "font-size": 12, fill: C.text, "font-weight": 700 });
    S("line", { x1: 90, y1: 140, x2: 90, y2: 410, stroke: C.dim, "stroke-width": 1.2 }, g);
    S("line", { x1: 90, y1: 410, x2: 860, y2: 410, stroke: C.dim, "stroke-width": 1.2 }, g);
    var yt = [[56, 400], [58, 335], [60, 270], [62, 205], [64, 140]];
    for (var i = 0; i < yt.length; i++) {
      S("line", { x1: 84, y1: yt[i][1], x2: 90, y2: yt[i][1], stroke: C.dim }, g);
      txt(g, 56, yt[i][1] + 4, "" + yt[i][0], { "font-size": 10, fill: C.dim });
    }
    var xt = [[150, "1k s"], [400, "3k"], [620, "10k"], [840, "15k"]];
    for (var j = 0; j < xt.length; j++) {
      txt(g, xt[j][0] - 12, 428, xt[j][1], { "font-size": 10, fill: C.dim });
    }
    S("line", { x1: 90, y1: 348, x2: 860, y2: 348, stroke: C.dim, "stroke-dasharray": "3 5", "stroke-width": 1 }, g);
    txt(g, 96, 342, "base 57.6", { "font-size": 9.5, fill: C.dim });
    S("path", { d: "M 150 348 L 300 279 L 450 246 L 600 262 L 720 279 L 840 295", fill: "none", stroke: C.dim, "stroke-width": 1.8 }, g);
    S("path", { d: "M 150 348 L 300 316 L 450 279 L 600 240 L 720 231 L 840 231", fill: "none", stroke: C.blue, "stroke-width": 1.8 }, g);
    S("path", { d: "M 150 348 L 300 316 L 450 279 L 600 240 L 720 205 L 840 175", fill: "none", stroke: C.green, "stroke-width": 2.4 }, g);
    txt(g, 690, 330, "best-of-N declines past ~10k s", { "font-size": 10, fill: C.dim });
    txt(g, 700, 252, "stage-wise beam: plateau", { "font-size": 10, fill: C.blue });
    txt(g, 736, 166, "SWIRES -> 62.5", { "font-size": 11, fill: C.green, "font-weight": 700 });
    txt(g, 96, 444, "schematic curves; from Figure 5: base 57.6, SWIRES reaches 62.5, beam/best-of-N plateau around 10,000 s.", { "font-size": 10, fill: C.dim });
    note(g, "From the same 57.6 base: best-of-N and stage-wise beam plateau near 10,000 s - best-of-N even declines past it.",
      "SWIRES is the only search still converting seconds into accuracy: retracing adds depth, not just breadth.");
    return { update: function () {} };
  });

  /* ---------- scene 5: what the structure buys ---------- */
  step("Structured training lifts the 11B average from 56.6 to 62.4; SWIRES scaling adds 3.1 more, and the gains concentrate in reasoning skills - enough to pass GPT-4o-mini and Gemini-1.5-Pro.",
    "8x fewer parameters than Llama-3.2-90B and still ahead of it - structure plus search beat scale.", function (g) {
    box(g, 40, 118, 380, 306, C.line);
    txt(g, 60, 144, "avg over 6 benchmarks", { "font-size": 12, fill: C.text, "font-weight": 700 });
    var base = 380;
    var vals = [[90, "56.6", 92, C.dim, "base"], [190, "62.4", 174, C.blue, "trained"], [290, "65.5", 217, C.green, "+SWIRES"]];
    for (var i = 0; i < 3; i++) {
      var v = vals[i];
      bar(g, v[0], base, 56, v[2], v[3]);
      txt(g, v[0] + 8, base - v[2] - 8, v[1], { "font-size": 11.5, fill: C.text, "font-weight": 700 });
      txt(g, v[0] + 2, base + 18, v[4], { "font-size": 10, fill: C.sub });
    }
    txt(g, 60, 412, "+5.8 from structure, +3.1 from search", { "font-size": 10.5, fill: C.green });
    box(g, 450, 118, 470, 140, C.green);
    txt(g, 468, 144, "beats closed-source flagships at reasoning", { "font-size": 12, fill: C.green, "font-weight": 700 });
    txt(g, 468, 170, "LLaVA-CoT w/ scaling 66.3  vs  GPT-4o-mini 63.8,", { "font-size": 11, fill: C.sub });
    txt(g, 468, 188, "Gemini-1.5-Pro 63.6,  Llama-3.2-90B 62.3.", { "font-size": 11, fill: C.sub });
    txt(g, 468, 212, "still trails GPT-4o-0806 (71.8) and GLM-4v-Plus (72.5).", { "font-size": 10.5, fill: C.dim });
    txt(g, 468, 236, "(Table 5: -R reasoning suite, avg over 6 benchmarks)", { "font-size": 9.5, fill: C.dim });
    box(g, 450, 274, 470, 150, C.line);
    txt(g, 468, 300, "gains are in reasoning, not perception", { "font-size": 12, fill: C.text, "font-weight": 700 });
    txt(g, 468, 324, "MMStar skills (Table 3):   math 45.2 -> 64.0", { "font-size": 10.5, fill: C.sub });
    txt(g, 468, 342, "logical reasoning 50.8 -> 58.0   science & tech 32.8 -> 44.8", { "font-size": 10.5, fill: C.sub });
    txt(g, 468, 360, "coarse perception 66.0 -> 68.8   (small)", { "font-size": 10.5, fill: C.sub });
    txt(g, 468, 388, "the tags teach process - the model was never bad at seeing.", { "font-size": 10.5, fill: C.green });
    note(g, "One open 11B model, one tagged dataset, one test-time search: 66.3 vs GPT-4o-mini 63.8 and Gemini-1.5-Pro 63.6.",
      "The recipe - distill stages, train them in, spend compute where reasoning is hard - outlived this paper.");
    return { update: function () {} };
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
    TX(svg, 40, 54, "LLAVA-COT: STRUCTURED REASONING WITH STAGE-WISE RETRACING", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ICCV 2025: an 11B VLM trained in four tagged stages, scaled at test time by retracing search - beats GPT-4o-mini", { "font-size": 16, fill: C.sub });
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