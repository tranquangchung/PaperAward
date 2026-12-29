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
/* strategyqa-tacl2021 scenes */
step("Hidden reasoning: the puzzle", "Same facts, two questions - one hides the strategy", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 130, width: 290, height: 64, rx: 10, fill: C.bg, stroke: C.red, "stroke-width": 2 }, g0);
  TX(g0, 205, 153, "Q1 (implicit): Did Aristotle use a laptop?", { "font-size": 12, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 205, 178, "the model must infer the strategy", { "font-size": 11, fill: C.red, "text-anchor": "middle" });
  S("rect", { x: 60, y: 214, width: 290, height: 74, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g0);
  TX(g0, 205, 238, "Q2 (explicit): Was Aristotle alive when the", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 205, 256, "laptop was invented?", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 205, 278, "steps spelled out in the wording", { "font-size": 11, fill: C.teal, "text-anchor": "middle" });
  S("rect", { x: 430, y: 130, width: 340, height: 118, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g1);
  TX(g1, 600, 155, "annotated decomposition", { "font-size": 13, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 450, 180, "1. When did Aristotle live?", { "font-size": 12, fill: C.sub });
  TX(g1, 450, 200, "2. When was the laptop invented?", { "font-size": 12, fill: C.sub });
  TX(g1, 450, 220, "3. Is #2 before #1?   →  A: No", { "font-size": 12, "font-weight": 700, fill: C.teal });
  S("rect", { x: 430, y: 268, width: 340, height: 82, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g1);
  TX(g1, 600, 292, "Wikipedia evidence", { "font-size": 13, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 450, 315, "\"Aristotle (384-322 BC) was a philosopher...\"", { "font-size": 11, fill: C.dim });
  TX(g1, 450, 335, "\"The first laptop was... in 1980\"", { "font-size": 11, fill: C.dim });
  arrow(g2, 356, 162, 424, 175, C.orange);
  TX(g2, 480, 400, "little word overlap between question and evidence - retrieval cannot cheat", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("The collection pipeline", "Term priming, solver filtering, decomposition, evidence", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 130, width: 250, height: 104, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g0);
  TX(g0, 185, 155, "CQW: write question", { "font-size": 13, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 75, 180, "term: silk, answer: Yes", { "font-size": 11, fill: C.sub });
  TX(g0, 75, 200, "Q: Is silk denatured by heat?", { "font-size": 11, fill: C.sub });
  TX(g0, 75, 220, "facts: F1, F2 (protein fiber)", { "font-size": 11, fill: C.dim });
  S("rect", { x: 360, y: 130, width: 220, height: 104, rx: 10, fill: C.bg, stroke: C.red, "stroke-width": 2 }, g0);
  TX(g0, 470, 155, "FILTER: live solvers", { "font-size": 13, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
  TX(g0, 375, 180, "PTD: >=4 of 5 correct → drop", { "font-size": 11, fill: C.sub });
  TX(g0, 375, 200, "FNTD: 3 of 3 correct → drop", { "font-size": 11, fill: C.sub });
  TX(g0, 375, 220, "refreshed every 1K questions", { "font-size": 11, fill: C.dim });
  S("rect", { x: 630, y: 130, width: 270, height: 104, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g1);
  TX(g1, 765, 155, "SQD: decompose", { "font-size": 13, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 645, 180, "S1: What kind of fiber is silk?", { "font-size": 11, fill: C.sub });
  TX(g1, 645, 200, "S2: Is #1 denatured by heat?", { "font-size": 11, fill: C.sub });
  TX(g1, 645, 220, "pages: Silk, Denaturation", { "font-size": 11, fill: C.dim });
  S("rect", { x: 240, y: 290, width: 480, height: 84, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g1);
  TX(g1, 480, 315, "EVM: 3 workers match evidence paragraphs", { "font-size": 13, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
  TX(g1, 480, 338, "E1: 'Silk' is a natural protein fiber · E2: 'Denaturation'...", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 358, "agreement checked with Jaccard: 0.43 paragraphs, 0.69 pages", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
  arrow(g2, 316, 182, 354, 182, C.orange);
  arrow(g2, 586, 182, 624, 182, C.orange);
  arrow(g2, 765, 240, 600, 286, C.orange);
  TX(g2, 480, 428, "USD 4 per example · 1,799 terms · 29 writers, 19 decomposers, 54 matchers", { "font-size": 13, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Adversarial filtering keeps questions hard", "More than half of all drafts are rejected", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var rows = [["drafts rejected by solvers", 3305, C.orange], ["verified questions kept", 2780, C.teal]];
  for (var i = 0; i < 2; i++) {
    var y = 150 + i * 64;
    TX(g1, 60, y + 22, rows[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink });
    S("rect", { x: 330, y: y, width: rows[i][1] * 0.16, height: 34, rx: 6, fill: rows[i][2], opacity: 0.85 }, g1);
    TX(g1, 342 + rows[i][1] * 0.16, y + 23, rows[i][1].toLocaleString(), { "font-size": 16, "font-weight": 800, fill: rows[i][2] });
  }
  S("rect", { x: 60, y: 300, width: 840, height: 96, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 1.2 }, g2);
  TX(g2, 80, 328, "avg question length: 9.6 words  (HotpotQA 13.7, CwQ 15.8)", { "font-size": 13, fill: C.sub });
  TX(g2, 80, 352, "top trigram: ~1% of examples  (HotpotQA 9.2%, CwQ 4.8%)", { "font-size": 13, fill: C.sub });
  TX(g2, 80, 376, "81% of sampled questions multi-step, 82% implicit (kappa 0.73 / 0.65)", { "font-size": 13, fill: C.sub });
  TX(g2, 480, 452, "yes/no balanced by design: 46.8% yes in train, 46.1% in test", { "font-size": 13, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Retrieval is the bottleneck", "Recall@10 against gold evidence paragraphs", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var rows = [["question-based", 0.174, C.slate], ["pred. decomp.", 0.195, C.blue], ["gold decomp.", 0.282, C.violet], ["human experts", 0.586, C.teal]];
  for (var i = 0; i < 4; i++) {
    var y = 140 + i * 66;
    TX(g1, 60, y + 24, rows[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink });
    S("rect", { x: 240, y: y, width: rows[i][1] * 560, height: 32, rx: 6, fill: rows[i][2], opacity: 0.85 }, g1);
    TX(g1, 254 + rows[i][1] * 560, y + 23, String(rows[i][1]), { "font-size": 15, "font-weight": 800, fill: rows[i][2] });
  }
  TX(g2, 480, 452, "BM25 misses synonyms and referred entities; decompositions help retrieval but not yet accuracy", { "font-size": 13, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Only gold evidence moves accuracy", "Test accuracy across nine configurations", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var rows = [["MAJORITY", 53.9, C.slate], ["ROBERTA* (no ctx)", 63.6, C.blue], ["+ question IR", 63.6, C.blue], ["gold paragraphs", 70.7, C.teal], ["+ last-step oracle", 72.0, C.teal]];
  for (var i = 0; i < 5; i++) {
    var y = 135 + i * 56;
    TX(g1, 60, y + 22, rows[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink });
    S("rect", { x: 280, y: y, width: (rows[i][1] - 40) * 8, height: 30, rx: 6, fill: rows[i][2], opacity: 0.85 }, g1);
    TX(g1, 294 + (rows[i][1] - 40) * 8, y + 21, rows[i][1].toFixed(1), { "font-size": 15, "font-weight": 800, fill: rows[i][2] });
  }
  TX(g2, 480, 452, "retrieved context cannot beat no context: 61.7-62.0 vs 63.6; gold inputs reach 70.7-72.0", { "font-size": 13, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("The gap that defined a benchmark", "StrategyQA test accuracy, 2021", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var tiles = [["87%", "human experts", C.teal], ["63.6%", "best baseline", C.orange], ["23.4", "points of gap", C.red]];
  for (var i = 0; i < 3; i++) {
    var x = 70 + i * 290;
    S("rect", { x: x, y: 140, width: 250, height: 120, rx: 12, fill: C.bg, stroke: tiles[i][2], "stroke-width": 2 }, g1);
    TX(g1, x + 125, 195, tiles[i][0], { "font-size": 40, "font-weight": 900, fill: tiles[i][2], "text-anchor": "middle" });
    TX(g1, x + 125, 232, tiles[i][1], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  }
  TX(g2, 480, 310, "gold paragraphs lift the model to 70.7, last-step oracle to 72.0", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 480, 340, "humans answer with only 1.25 searches - strategy comes from background knowledge", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  TX(g2, 480, 420, "StrategyQA: 2,780 questions · hidden steps · filtered by live solvers · retrieval is the wall", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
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
    TX(svg, 40, 54, "StrategyQA: Did Aristotle Use a Laptop?", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Geva et al. - TACL 2021: 2,780 yes/no questions with hidden reasoning steps; humans 87%, best baseline 63.6%", { "font-size": 16, fill: C.sub });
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
