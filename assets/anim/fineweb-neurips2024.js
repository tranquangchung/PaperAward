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
/* Fineweb scenes 1-2 */
step("Open models, secret data",
     "the best LLM recipes are trade secrets; FineWeb opens the whole recipe and proves it with 70+ ablation models",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  S("rect", { x: 60, y: 130, width: 400, height: 270, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.red }, gL);
  TX(gL, 76, 160, "the problem", { "font-size": 13, fill: C.red, "font-weight": 700 });
  TX(gL, 76, 190, "LLM quality depends on the pretraining", { "font-size": 12, fill: C.ink });
  TX(gL, 76, 208, "data - yet Llama 3 and Mixtral keep", { "font-size": 12, fill: C.ink });
  TX(gL, 76, 226, "their datasets unpublished", { "font-size": 12, fill: C.ink });
  TX(gL, 76, 254, "open datasets disagreed on everything:", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 272, "fuzzy vs exact dedup, global vs local,", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 290, "filters of every aggressiveness -", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 308, "and almost none of it was ablated", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 340, "risk: a growing gap between the", { "font-size": 12, fill: C.dim });
  TX(gL, 76, 358, "models anyone can study", { "font-size": 12, fill: C.dim });
  S("rect", { x: 500, y: 130, width: 400, height: 270, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gR);
  TX(gR, 516, 160, "the FineWeb answer", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gR, 516, 190, "document and ablate EVERY design choice", { "font-size": 12, fill: C.ink });
  TX(gR, 516, 208, "with identical small models", { "font-size": 12, fill: C.ink });
  TX(gR, 516, 236, "15T tokens from 96 Common Crawl", { "font-size": 12, fill: C.teal, "font-weight": 700 });
  TX(gR, 516, 254, "snapshots - enough for a 500B+", { "font-size": 12, fill: C.teal });
  TX(gR, 516, 272, "parameter Chinchilla-optimal model", { "font-size": 12, fill: C.teal });
  TX(gR, 516, 300, "released: dataset, datatrove code,", { "font-size": 12, fill: C.sub });
  TX(gR, 516, 318, "and all 70+ ablation models", { "font-size": 12, fill: C.sub });
  TX(gR, 516, 340, "80,000 H100 GPU hours of evidence", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("The recipe: five steps, each ablated",
     "extraction, base filtering, per-snapshot dedup, C4 filters, custom filters - then an educational classifier",
     function (g) {
  var gA = S("g", {}, g), gB = S("g", {}, g);
  var boxes = [
    ["WARC -> trafilatura text", "WET boilerplate loses to raw HTML", C.blue],
    ["base filtering", "blocklist + fastText >= 0.65 + MassiveText rules", C.blue],
    ["MinHash dedup PER SNAPSHOT", "112 hashes, 14 buckets, 75% similar docs", C.violet],
    ["C4 filters (no terminal punct)", "cheap rules; punct filter alone eats 30%", C.blue],
    ["3 custom filters", "thresholds tuned from 50+ statistics", C.blue]
  ];
  for (var i = 0; i < 5; i++) {
    var y = 122 + i * 46;
    S("rect", { x: 60, y: y, width: 430, height: 38, rx: 8, fill: C.slate, "fill-opacity": 0.3, stroke: boxes[i][2] }, gA);
    TX(gA, 76, y + 16, boxes[i][0], { "font-size": 12, fill: C.ink, "font-weight": 700 });
    TX(gA, 76, y + 32, boxes[i][1], { "font-size": 11, fill: C.sub });
    if (i < 4) arrow(gA, 275, y + 38, 275, y + 46, C.sub);
  }
  S("rect", { x: 530, y: 150, width: 370, height: 90, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gB);
  TX(gB, 546, 178, "FineWeb: 15T tokens", { "font-size": 14, fill: C.teal, "font-weight": 800 });
  TX(gB, 546, 202, "PII anonymized; beats every open", { "font-size": 12, fill: C.ink });
  TX(gB, 546, 220, "dataset at equal token budgets", { "font-size": 12, fill: C.ink });
  arrow(gB, 715, 244, 715, 268, C.sub);
  S("rect", { x: 530, y: 272, width: 370, height: 96, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.orange }, gB);
  TX(gB, 546, 298, "FineWeb-Edu: 1.3T tokens", { "font-size": 14, fill: C.orange, "font-weight": 800 });
  TX(gB, 546, 320, "educational-quality classifier from", { "font-size": 12, fill: C.ink });
  TX(gB, 546, 338, "Llama-3-70B labels, scores >= 3 kept", { "font-size": 12, fill: C.ink });
  TX(gB, 546, 356, "tops all open datasets on aggregate", { "font-size": 11, fill: C.dim });
  return { update: function (t) { fade([gA, gB], clamp(t * 1.6, 0, 1)); } };
});/* Fineweb scenes 3-4 */
step("First ablations: extraction beats WET, filtering pays",
     "1.71B Llama models, 28B tokens each; aggregate accuracy over the 8 ablation benchmarks",
     function (g) {
  var gA = S("g", {}, g), gB = S("g", {}, g);
  S("rect", { x: 60, y: 130, width: 400, height: 180, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.blue }, gA);
  TX(gA, 76, 158, "WARC + trafilatura vs WET", { "font-size": 13, fill: C.blue, "font-weight": 700 });
  TX(gA, 76, 186, "WET files keep boilerplate and", { "font-size": 12, fill: C.ink });
  TX(gA, 76, 204, "menu text; trafilatura extracts", { "font-size": 12, fill: C.ink });
  TX(gA, 76, 222, "the clean main text from HTML", { "font-size": 12, fill: C.ink });
  TX(gA, 76, 252, "the WARC-trained model is clearly", { "font-size": 12, fill: C.teal, "font-weight": 700 });
  TX(gA, 76, 270, "better at every point of training", { "font-size": 12, fill: C.teal, "font-weight": 700 });
  TX(gA, 76, 294, "-> all later steps use WARC", { "font-size": 11, fill: C.dim });
  S("rect", { x: 500, y: 130, width: 400, height: 180, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.blue }, gB);
  TX(gB, 516, 158, "base filtering", { "font-size": 13, fill: C.blue, "font-weight": 700 });
  TX(gB, 516, 186, "URL blocklist (adult content),", { "font-size": 12, fill: C.ink });
  TX(gB, 516, 204, "fastText English >= 0.65,", { "font-size": 12, fill: C.ink });
  TX(gB, 516, 222, "MassiveText quality + repetition rules", { "font-size": 12, fill: C.ink });
  TX(gB, 516, 252, "another clear uplift; 36T tokens", { "font-size": 12, fill: C.teal, "font-weight": 700 });
  TX(gB, 516, 270, "remain from the 96 snapshots", { "font-size": 12, fill: C.teal, "font-weight": 700 });
  TX(gB, 516, 294, "cheap rules, felt on every curve", { "font-size": 11, fill: C.dim });
  TX(gA, 76, 352, "protocol: two seeds per config, benchmarks truncated to 1000 samples, lighteval", { "font-size": 12, fill: C.dim });
  TX(gA, 76, 372, "benchmarks: CSQA, HellaSwag, OpenBookQA, PIQA, SIQA, WinoGrande, ARC, MMLU", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gA, gB], clamp(t * 1.6, 0, 1)); } };
});

step("The surprise: global dedup made things worse",
     "MinHash everywhere looked obvious - until the forensic experiment on the 2013-48 crawl",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  TX(gL, 78, 150, "two ways to dedup", { "font-size": 12, fill: C.sub, "font-weight": 700 });
  var rows = [
    ["global (newest -> oldest)", "4T tokens", C.red],
    ["  removed from 2013-48", "90% of crawl", C.dim],
    ["  kept on 2013-48", "31B tokens", C.orange],
    ["  removed from 2013-48", "171B tokens", C.teal],
    ["per snapshot", "20T tokens", C.teal]
  ];
  for (var i = 0; i < 5; i++) {
    var y = 162 + i * 42;
    S("rect", { x: 60, y: y, width: 430, height: 36, rx: 7, fill: C.slate, "fill-opacity": i % 2 ? 0.2 : 0.32 }, gL);
    TX(gL, 78, y + 23, rows[i][0], { "font-size": 12, fill: rows[i][2] === C.dim ? C.dim : C.ink });
    TX(gL, 470, y + 23, rows[i][1], { "font-size": 12, fill: rows[i][2], "font-weight": 700, "text-anchor": "end" });
  }
  S("rect", { x: 540, y: 150, width: 360, height: 230, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.red }, gR);
  TX(gR, 556, 178, "why it backfired", { "font-size": 13, fill: C.red, "font-weight": 700 });
  TX(gR, 556, 206, "train on the KEPT 31B vs the", { "font-size": 12, fill: C.ink });
  TX(gR, 556, 224, "REMOVED 171B from the same crawl:", { "font-size": 12, fill: C.ink });
  TX(gR, 556, 242, "the removed data trained better.", { "font-size": 12, fill: C.ink });
  TX(gR, 556, 270, "global dedup keeps whatever arrived", { "font-size": 12, fill: C.sub });
  TX(gR, 556, 288, "last - so old junk that survives", { "font-size": 12, fill: C.sub });
  TX(gR, 556, 306, "gets upsampled. The kept remainder", { "font-size": 12, fill: C.sub });
  TX(gR, 556, 324, "was ads, keyword lists, bad text.", { "font-size": 12, fill: C.sub });
  TX(gR, 556, 352, "real win: removing huge duplicate", { "font-size": 12, fill: C.teal, "font-weight": 700 });
  TX(gR, 556, 370, "clusters WITHIN each crawl", { "font-size": 12, fill: C.teal, "font-weight": 700 });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});/* Fineweb scenes 5-6 */
step("Filters chosen by experiment, not by eye",
     "50+ document statistics compared between a good and a bad crawl slice; 16 candidates, 3 survived",
     function (g) {
  var gT = S("g", {}, g), gC = S("g", {}, g);
  TX(gT, 78, 150, "the three surviving custom filters", { "font-size": 12, fill: C.sub, "font-weight": 700 });
  var rows = [
    ["lines ending w/ punctuation <= 0.12", "10.14%", C.violet],
    ["chars in duplicated lines >= 0.1", "12.47%", C.violet],
    ["lines < 30 chars >= 0.67", "3.73%", C.violet],
    ["all three combined", "~22%", C.orange]
  ];
  for (var i = 0; i < 4; i++) {
    var y = 162 + i * 42;
    S("rect", { x: 60, y: y, width: 430, height: 36, rx: 7, fill: C.slate, "fill-opacity": i % 2 ? 0.2 : 0.32 }, gT);
    TX(gT, 78, y + 23, rows[i][0], { "font-size": 12, fill: C.ink });
    TX(gT, 470, y + 23, rows[i][1], { "font-size": 13, fill: rows[i][2], "font-weight": 700, "text-anchor": "end" });
  }
  TX(gT, 78, 366, "vs C4 terminal punct: biggest boost,", { "font-size": 12, fill: C.dim });
  TX(gT, 78, 384, "but it deletes ~30% of all tokens", { "font-size": 12, fill: C.dim });
  S("rect", { x: 540, y: 150, width: 360, height: 240, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gC);
  TX(gC, 556, 178, "the tuning procedure", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gC, 556, 206, "1. compute 50+ stats (line lengths,", { "font-size": 12, fill: C.ink });
  TX(gC, 556, 224, "repetition, punctuation...) on a", { "font-size": 12, fill: C.ink });
  TX(gC, 556, 242, "high- vs low-quality crawl slice", { "font-size": 12, fill: C.ink });
  TX(gC, 556, 270, "2. keep stats whose histograms", { "font-size": 12, fill: C.sub });
  TX(gC, 556, 288, "separate; set thresholds where", { "font-size": 12, fill: C.sub });
  TX(gC, 556, 306, "low-quality mass concentrates", { "font-size": 12, fill: C.sub });
  TX(gC, 556, 334, "3. keep only what 28B-token runs", { "font-size": 12, fill: C.teal, "font-weight": 700 });
  TX(gC, 556, 352, "reward: +~1% aggregate accuracy", { "font-size": 12, fill: C.teal, "font-weight": 700 });
  return { update: function (t) { fade([gT, gC], clamp(t * 1.6, 0, 1)); } };
});

step("Headline: the educational subset tops them all",
     "350B-token runs, 1.71B models, equal budgets; LLM-labeled quality distills into a cheap classifier",
     function (g) {
  var gT = S("g", {}, g), gC = S("g", {}, g);
  TX(gT, 78, 150, "FineWeb -> FineWeb-Edu", { "font-size": 12, fill: C.sub, "font-weight": 700 });
  var rows = [
    ["MMLU accuracy", "33 -> 37", C.teal],
    ["ARC accuracy", "46 -> 57", C.teal],
    ["MMLU at 38B tokens", "33.6% (!)", C.orange],
    ["vs Matrix (runner-up)", "~10x fewer tokens", C.orange]
  ];
  for (var i = 0; i < 4; i++) {
    var y = 162 + i * 42;
    S("rect", { x: 60, y: y, width: 430, height: 36, rx: 7, fill: C.slate, "fill-opacity": i % 2 ? 0.2 : 0.32 }, gT);
    TX(gT, 78, y + 23, rows[i][0], { "font-size": 12, fill: C.ink });
    TX(gT, 470, y + 23, rows[i][1], { "font-size": 13, fill: rows[i][2], "font-weight": 700, "text-anchor": "end" });
  }
  TX(gT, 78, 366, "beats 10 open datasets on aggregate:", { "font-size": 12, fill: C.dim });
  TX(gT, 78, 384, "Matrix, Dolma, C4, RefinedWeb, SlimPajama...", { "font-size": 12, fill: C.dim });
  S("rect", { x: 540, y: 150, width: 360, height: 240, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.orange }, gC);
  TX(gC, 556, 178, "how the classifier works", { "font-size": 13, fill: C.orange, "font-weight": 700 });
  TX(gC, 556, 206, "Llama-3-70B-Instruct scores 460k", { "font-size": 12, fill: C.ink });
  TX(gC, 556, 224, "pages 0-5 for educational value", { "font-size": 12, fill: C.ink });
  TX(gC, 556, 242, "(grade/middle-school focus)", { "font-size": 12, fill: C.ink });
  TX(gC, 556, 270, "a linear regressor on frozen", { "font-size": 12, fill: C.sub });
  TX(gC, 556, 288, "Snowflake-arctic-embed-m learns", { "font-size": 12, fill: C.sub });
  TX(gC, 556, 306, "the labels; F1 = 82% at threshold 3", { "font-size": 12, fill: C.sub });
  TX(gC, 556, 334, "scoring 15T tokens: 6,000 H100 hours", { "font-size": 12, fill: C.teal, "font-weight": 700 });
  TX(gC, 556, 352, "-> 1.3T tokens of 'textbook-like' web", { "font-size": 12, fill: C.teal, "font-weight": 700 });
  return { update: function (t) { fade([gT, gC], clamp(t * 1.6, 0, 1)); } };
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
    TX(svg, 40, 54, "The FineWeb Datasets", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Penedo et al. - NeurIPS 2024: the data-curation recipe behind the best open LLM corpus", { "font-size": 16, fill: C.sub });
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
