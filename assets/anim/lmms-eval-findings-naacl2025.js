/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
/* lmms-eval-findings-naacl2025 scenes */
step("The evaluation trilemma", "Coverage, cost and zero contamination fight each other", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var top = [480, 165], left = [225, 385], right = [735, 385];
  S("line", { x1: top[0], y1: top[1], x2: left[0], y2: left[1], stroke: C.line, "stroke-width": 2 }, g0);
  S("line", { x1: top[0], y1: top[1], x2: right[0], y2: right[1], stroke: C.line, "stroke-width": 2 }, g0);
  S("line", { x1: left[0], y1: left[1], x2: right[0], y2: right[1], stroke: C.line, "stroke-width": 2 }, g0);
  S("circle", { cx: top[0], cy: top[1], r: 11, fill: C.teal }, g1);
  S("circle", { cx: left[0], cy: left[1], r: 11, fill: C.blue }, g1);
  S("circle", { cx: right[0], cy: right[1], r: 11, fill: C.orange }, g1);
  TX(g1, 480, 132, "Wide coverage", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
  TX(g1, 225, 352, "Low cost", { "font-size": 18, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
  TX(g1, 735, 352, "Zero contamination", { "font-size": 18, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
  TX(g2, 480, 205, "LMMs-Eval: 50+ tasks, one pipeline", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  TX(g2, 225, 420, "LITE: k-center coresets", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  TX(g2, 735, 420, "LiveBench: monthly live news", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  TX(g2, 480, 300, "pick two corners, not three", { "font-size": 16, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("One standardized pipeline", "Every model runs the same way on every dataset", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  TX(g1, 480, 128, "custom per-paper scripts made scores incomparable", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
  var xs = [50, 280, 510, 740], titles = ["10+ models", "Unified pipeline", "50+ datasets", "Comparable scores"];
  var lines = [["~30 variants", "one interface", "chat templates"], ["prompts + metrics", "auto logging", "reproducible runs"], ["5 task groups", "VQA to captioning", "math and docs"], ["score breakdowns", "generations logged", "auditable runs"]];
  for (var i = 0; i < 4; i++) {
    S("rect", { x: xs[i], y: 170, width: 170, height: 130, rx: 10, fill: C.bg, stroke: i === 1 ? C.teal : C.line, "stroke-width": i === 1 ? 2.5 : 1.5 }, g1);
    TX(g1, xs[i] + 85, 200, titles[i], { "font-size": 15, "font-weight": 800, fill: i === 1 ? C.teal : C.ink, "text-anchor": "middle" });
    for (var j = 0; j < 3; j++) {
      TX(g1, xs[i] + 85, 230 + j * 24, lines[i][j], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    }
  }
  arrow(g2, 224, 235, 274, 235, C.orange);
  arrow(g2, 454, 235, 504, 235, C.orange);
  arrow(g2, 684, 235, 734, 235, C.orange);
  TX(g2, 480, 370, "one run logs setup, generations and metrics automatically", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("LITE: prune with k-center coresets", "Keep instances that represent the whole set", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg), g3 = S("g", {}, svg);
  TX(g1, 480, 122, "CLIP image + BGE-M3 text embeddings", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
  var centers = [[255, 210], [560, 300], [705, 180]];
  var offs = [[-45, -20], [-20, 25], [10, -35], [35, 15], [55, -25], [-60, 30], [25, 45], [-30, -50]];
  for (var c = 0; c < 3; c++) {
    for (var k = 0; k < 8; k++) {
      var x = centers[c][0] + offs[k][0], y = centers[c][1] + offs[k][1];
      S("circle", { cx: x, cy: y, r: 4.5, fill: C.dim }, g1);
    }
    S("circle", { cx: centers[c][0], cy: centers[c][1], r: 9, fill: C.teal, stroke: C.bg, "stroke-width": 2 }, g2);
  }
  for (var s = 0; s < 10; s++) {
    var sx = 130 + (s * 173 % 680), sy = 150 + (s * 97 % 220);
    var near = true;
    for (var q = 0; q < 3; q++) {
      if (Math.abs(sx - centers[q][0]) < 70 && Math.abs(sy - centers[q][1]) < 60) near = false;
    }
    if (near) S("circle", { cx: sx, cy: sy, r: 4.5, fill: C.slate, stroke: C.line }, g1);
  }
  TX(g3, 480, 398, "minimize | full-set mean score - subset mean score |", { "font-size": 15, "font-style": "italic", fill: C.ink, "text-anchor": "middle" });
  TX(g3, 480, 432, "Flickr30k: 31,784 instances pruned to 400, correlation 0.91", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2, g3], clamp(t * 1.6, 0, 1)); } };
});

step("Contamination audit", "Image overlap with LLaVA-NeXT training data", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg), g3 = S("g", {}, svg);
  S("line", { x1: 340, y1: 135, x2: 340, y2: 408, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "6 5" }, g1);
  TX(g1, 340, 126, "20%", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
  var rows = [["ChartQA", 68.64], ["VQAv2", 46.21], ["COCO2014", 46.05], ["GQA", 13.91], ["NoCaps", 2.53]];
  for (var i = 0; i < 5; i++) {
    var y = 150 + i * 52;
    TX(g2, 200, y + 19, rows[i][0], { "font-size": 14.5, "font-weight": 600, fill: C.ink, "text-anchor": "end" });
    S("rect", { x: 210, y: y, width: rows[i][1] * 6.4, height: 26, rx: 5, fill: rows[i][1] > 20 ? C.red : C.teal, opacity: 0.85 }, g2);
    TX(g2, 218 + rows[i][1] * 6.4, y + 19, rows[i][1].toFixed(2) + "%", { "font-size": 13.5, "font-weight": 700, fill: C.ink });
  }
  TX(g3, 480, 440, "images tokenized into 32 tokens; 8-gram overlap counts as one quarter repeated", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2, g3], clamp(t * 1.6, 0, 1)); } };
});

step("LiveBench: questions from this month's news", "Fresh data cannot be contaminated", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg), g3 = S("g", {}, svg);
  var r1 = [["Scrape", "60+ news sites + Reddit", "lively updated homepages"], ["Extract", "Claude-3.5-Sonnet", "OCR, images, newsworthy"], ["Generate QA", "quiz + examiner models", "4 Bloom-taxonomy categories"]];
  var r2 = [["Judge", "GPT-4o vs ground truth", "authenticity, clarity"], ["Select", "~500 candidates monthly", "keep 100-300 problems"], ["Refine", "checker + finalizer", "scorer rates 1-10"]];
  for (var i = 0; i < 3; i++) {
    S("rect", { x: 50 + i * 300, y: 140, width: 260, height: 96, rx: 10, fill: C.bg, stroke: C.blue, "stroke-width": 1.5 }, g1);
    TX(g1, 180 + i * 300, 168, r1[i][0], { "font-size": 15, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
    TX(g1, 180 + i * 300, 194, r1[i][1], { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
    TX(g1, 180 + i * 300, 218, r1[i][2], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
  }
  for (var j = 0; j < 3; j++) {
    S("rect", { x: 650 - j * 300, y: 300, width: 260, height: 96, rx: 10, fill: C.bg, stroke: C.orange, "stroke-width": 1.5 }, g2);
    TX(g2, 780 - j * 300, 328, r2[j][0], { "font-size": 15, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
    TX(g2, 780 - j * 300, 354, r2[j][1], { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
    TX(g2, 780 - j * 300, 378, r2[j][2], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
  }
  arrow(g3, 314, 188, 344, 188, C.orange);
  arrow(g3, 614, 188, 644, 188, C.orange);
  arrow(g3, 780, 240, 780, 294, C.orange);
  arrow(g3, 646, 348, 616, 348, C.orange);
  arrow(g3, 346, 348, 316, 348, C.orange);
  TX(g3, 480, 440, "every problem postdates model training cutoffs", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2, g3], clamp(t * 1.6, 0, 1)); } };
});

step("Headline results", "One suite, one cheap proxy, one live benchmark", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var tiles = [["50+", "standardized tasks", "one pipeline"], ["0.99", "max Lite-full", "correlation"], ["68.64%", "ChartQA image", "overlap"], ["92.0", "GPT-4o LiveBench", "overall score"]];
  for (var i = 0; i < 4; i++) {
    S("rect", { x: 50 + i * 225, y: 160, width: 205, height: 150, rx: 12, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g1);
    TX(g1, 152 + i * 225, 225, tiles[i][0], { "font-size": 36, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(g1, 152 + i * 225, 258, tiles[i][1], { "font-size": 14, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
    TX(g1, 152 + i * 225, 282, tiles[i][2], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  }
  TX(g2, 480, 380, "LITE tracks full rankings; contamination is measured, not assumed", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
  TX(g2, 480, 412, "github.com/EvolvingLMMs-Lab/lmms-eval", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "LMMs-Eval: Reality Check on LMM Evaluation", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhang et al. - Findings of NAACL 2025: standardized suite, LITE coresets, LiveBench news QA", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
