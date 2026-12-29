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
/* newssum-tacl2024 scenes */
step("The benchmark that measured the wrong thing", "XSUM coherence ratings, 1 to 5 Likert scale", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var rows = [["Instruct GPT-3 Davinci", 4.35, C.teal], ["Freelance Writers", 4.26, C.teal], ["BRIO (finetuned)", 3.89, C.slate], ["GPT-3 Davinci", 3.52, C.blue], ["XSUM references", 3.00, C.red]];
  for (var i = 0; i < 5; i++) {
    var y = 128 + i * 54;
    TX(g1, 60, y + 20, rows[i][0], { "font-size": 13, "font-weight": 700, fill: C.ink });
    S("rect", { x: 300, y: y, width: (rows[i][1] - 2.5) * 60, height: 30, rx: 6, fill: rows[i][2], opacity: 0.85 }, g1);
    TX(g1, 312 + (rows[i][1] - 2.5) * 60, y + 21, rows[i][1].toFixed(2), { "font-size": 14, "font-weight": 800, fill: rows[i][2] });
  }
  TX(g2, 480, 430, "models beat the dataset's own references - the yardstick was broken", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("One protocol, ten models", "Human ratings are the benchmark, not Rouge-L", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 125, width: 330, height: 150, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g0);
  TX(g0, 225, 150, "the ten LLMs", { "font-size": 13, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 75, 175, "GPT-3 plain: 350M · 6.7B · 175B", { "font-size": 11, fill: C.sub });
  TX(g0, 75, 195, "InstructGPT: Ada · Curie · Davinci", { "font-size": 11, fill: C.teal });
  TX(g0, 75, 215, "OPT 175B · GLM 130B · Cohere 52.4B", { "font-size": 11, fill: C.sub });
  TX(g0, 75, 235, "Anthropic-LM 52B  (+ Pegasus, BRIO)", { "font-size": 11, fill: C.dim });
  S("rect", { x: 470, y: 125, width: 430, height: 150, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g1);
  TX(g1, 685, 150, "fixed protocol", { "font-size": 13, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
  TX(g1, 485, 175, "prompt: 3 sentences (CNN/DM) or 1 (XSUM)", { "font-size": 11, fill: C.sub });
  TX(g1, 485, 195, "temperature 0.3 · zero-shot and five-shot", { "font-size": 11, fill: C.sub });
  TX(g1, 485, 215, "100 articles per validation set", { "font-size": 11, fill: C.sub });
  TX(g1, 485, 235, "3 MTurk annotators per summary", { "font-size": 11, fill: C.sub });
  S("rect", { x: 210, y: 310, width: 540, height: 88, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g2);
  TX(g2, 480, 335, "ratings per summary", { "font-size": 13, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 225, 360, "faithfulness: binary", { "font-size": 12, fill: C.sub });
  TX(g2, 405, 360, "coherence: 1-5", { "font-size": 12, fill: C.sub });
  TX(g2, 555, 360, "relevance: 1-5", { "font-size": 12, fill: C.sub });
  TX(g2, 480, 384, "paid at California minimum wage, USD 15/hr", { "font-size": 11, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  arrow(g2, 396, 200, 464, 200, C.orange);
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Instruction tuning beats scale", "CNN/DM coherence, zero-shot", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var rows = [["Instruct Davinci 175B", 4.15, C.teal], ["Instruct Ada 350M", 4.02, C.blue], ["GPT-3 plain 175B", 2.65, C.slate]];
  for (var i = 0; i < 3; i++) {
    var y = 140 + i * 62;
    TX(g1, 60, y + 21, rows[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink });
    S("rect", { x: 320, y: y, width: (rows[i][1] - 2.0) * 90, height: 32, rx: 6, fill: rows[i][2], opacity: 0.85 }, g1);
    TX(g1, 332 + (rows[i][1] - 2.0) * 90, y + 22, rows[i][1].toFixed(2), { "font-size": 15, "font-weight": 800, fill: rows[i][2] });
  }
  S("rect", { x: 320, y: 336, width: 420, height: 58, rx: 10, fill: C.bg, stroke: C.red, "stroke-width": 1.5 }, g2);
  TX(g2, 530, 358, "a 350M Instruct Ada beats the 175B plain GPT-3", { "font-size": 12, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
  TX(g2, 530, 380, "big models often ignore the instruction entirely", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 480, 434, "five-shot with dataset references hurts: XSUM faithfulness drops 0.97 to 0.77", { "font-size": 13, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Bad references poison the metrics", "Kendall's tau of Rouge-L with human ratings", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var mid = 480, scale = 220;
  S("line", { x1: mid, y1: 130, x2: mid, y2: 300, stroke: C.line, "stroke-width": 1.5 }, g1);
  TX(g1, mid, 120, "0", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
  var rows = [["CNN/DM relevance", 0.72, C.teal], ["XSUM faithfulness", -0.27, C.red]];
  for (var i = 0; i < 2; i++) {
    var y = 165 + i * 70, v = rows[i][1], w = Math.abs(v) * scale;
    TX(g1, 60, y + 20, rows[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink });
    var x0 = v >= 0 ? mid : mid - w;
    S("rect", { x: x0, y: y, width: w, height: 30, rx: 6, fill: rows[i][2], opacity: 0.85 }, g1);
    TX(g1, v >= 0 ? mid + w + 12 : mid - w - 12, y + 21, v.toFixed(2), { "font-size": 15, "font-weight": 800, fill: rows[i][2], "text-anchor": v >= 0 ? "start" : "end" });
  }
  S("rect", { x: 230, y: 330, width: 500, height: 76, rx: 10, fill: C.bg, stroke: C.red, "stroke-width": 1.5 }, g2);
  TX(g2, 480, 354, "XSUM references score only 0.37 faithfulness themselves", { "font-size": 12, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
  TX(g2, 480, 378, "so Rouge-L rewards similarity to a bad reference: -0.27", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 480, 438, "metrics inherit the quality of whatever they compare against", { "font-size": 13, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Hire better references", "Six Upwork writers, USD 4 per article, ~50 words each", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 125, width: 380, height: 168, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g0);
  TX(g0, 250, 150, "quality control (faith / coh / rel)", { "font-size": 13, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
  TX(g0, 75, 178, "Freelance writers", { "font-size": 12, fill: C.sub });
  TX(g0, 330, 178, "0.93 · 4.39 · 4.26", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
  TX(g0, 75, 202, "Instruct Davinci (zero-shot)", { "font-size": 12, fill: C.sub });
  TX(g0, 330, 202, "0.98 · 4.26 · 4.40", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "end" });
  TX(g0, 75, 226, "old references", { "font-size": 12, fill: C.sub });
  TX(g0, 330, 226, "0.64 · 3.59 · 3.45", { "font-size": 12, "font-weight": 700, fill: C.red, "text-anchor": "end" });
  TX(g0, 250, 268, "length-matched: 52.0 vs 53.2 words", { "font-size": 11, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  S("rect", { x: 500, y: 125, width: 400, height: 168, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g1);
  TX(g1, 700, 150, "two writing styles", { "font-size": 13, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 515, 178, "coverage: Davinci 0.92 vs writers 0.81", { "font-size": 11, fill: C.sub });
  TX(g1, 515, 200, "density: Davinci 12.1 vs writers 2.07", { "font-size": 11, fill: C.sub });
  TX(g1, 515, 226, "model copies whole sentences 32% of the time", { "font-size": 11, fill: C.dim });
  TX(g1, 515, 248, "writers paraphrase 62%, never copy a sentence", { "font-size": 11, fill: C.dim });
  S("rect", { x: 250, y: 330, width: 460, height: 62, rx: 10, fill: C.bg, stroke: C.orange, "stroke-width": 1.5 }, g2);
  TX(g2, 480, 354, "blinded pairs: writers 50.4% vs Davinci 49.6%", { "font-size": 13, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
  TX(g2, 480, 378, "alpha 0.07 - judges split by taste, not by system", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
  arrow(g2, 446, 210, 494, 210, C.orange);
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("The verdict", "Single-document news summarization near its ceiling", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var tiles = [["49.6% vs 50.4%", "LLM vs writers", C.orange], ["-0.27 → +", "Rouge-L with good refs", C.teal], ["350M > 175B", "instruct beats scale", C.blue]];
  for (var i = 0; i < 3; i++) {
    var x = 80 + i * 280;
    S("rect", { x: x, y: 140, width: 240, height: 110, rx: 12, fill: C.bg, stroke: tiles[i][2], "stroke-width": 2 }, g1);
    TX(g1, x + 120, 185, tiles[i][0], { "font-size": 24, "font-weight": 800, fill: tiles[i][2], "text-anchor": "middle" });
    TX(g1, x + 120, 220, tiles[i][1], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  }
  TX(g2, 480, 320, "instruction tuning is the key · references decide the metrics", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 480, 352, "and a general-purpose LLM already writes at paid-writer level", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  TX(g2, 480, 420, "Zhang et al., TACL 2024: evaluation was the real benchmark", { "font-size": 13, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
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
    TX(svg, 40, 54, "Benchmarking LLMs for News Summarization", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhang et al. - TACL 2024: 10 LLMs, human evaluation; instruction tuning beats scale, Instruct Davinci ties writers", { "font-size": 16, fill: C.sub });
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
