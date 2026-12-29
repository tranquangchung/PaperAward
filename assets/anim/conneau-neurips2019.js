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
/* XLM scenes 1-2 */
step("Every language had its own model - and transferring was ad hoc",
     "cross-lingual NLI: fine-tune on English data, predict entailment in 15 other languages",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  S("rect", { x: 60, y: 140, width: 390, height: 260, rx: 10, fill: C.slate, "fill-opacity": 0.35, stroke: C.red }, gL);
  TX(gL, 78, 172, "before: monolingual pretraining", { "font-size": 15, fill: C.red, "font-weight": 700 });
  TX(gL, 78, 200, "English BERT: strong, cheap (huge corpora)", { "font-size": 12, fill: C.ink });
  TX(gL, 78, 226, "other languages: train separate models,", { "font-size": 12, fill: C.ink });
  TX(gL, 78, 244, "one per language, each needing its own corpus", { "font-size": 12, fill: C.ink });
  TX(gL, 78, 272, "low-resource languages (Swahili, Urdu):", { "font-size": 12, fill: C.sub });
  TX(gL, 78, 290, "not enough data to pretrain anything", { "font-size": 12, fill: C.sub });
  TX(gL, 78, 318, "cross-lingual transfer meant machine", { "font-size": 12, fill: C.sub });
  TX(gL, 78, 336, "translation at test time - error-prone", { "font-size": 12, fill: C.sub });
  arrow(gL, 462, 260, 510, 260, C.teal);
  S("rect", { x: 520, y: 140, width: 380, height: 260, rx: 10, fill: C.slate, "fill-opacity": 0.35, stroke: C.teal }, gR);
  TX(gR, 538, 172, "XLM's goal: ONE model, N languages", { "font-size": 15, fill: C.teal, "font-weight": 700 });
  TX(gR, 538, 200, "1. shared embedding matrix for all languages", { "font-size": 12, fill: C.ink });
  TX(gR, 538, 224, "2. pretrain on raw monolingual text only", { "font-size": 12, fill: C.ink });
  TX(gR, 538, 248, "3. no parallel data needed for most uses", { "font-size": 12, fill: C.ink });
  TX(gR, 538, 280, "then: fine-tune on English NLI,", { "font-size": 12, fill: C.sub });
  TX(gR, 538, 298, "zero-shot prediction in 15 languages", { "font-size": 12, fill: C.sub });
  TX(gR, 538, 330, "key question: how does one model", { "font-size": 12, fill: C.dim });
  TX(gR, 538, 348, "align representations across languages?", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("Step 1: one shared BPE vocabulary, sampled fairly",
     "BPE codes learned on sentences sampled from ALL languages, not dominated by English",
     function (g) {
  var gF = S("g", {}, g), gW = S("g", {}, g);
  TX(gF, 60, 140, "language sampling (Eq. 1)", { "font-size": 15, fill: C.blue, "font-weight": 700 });
  S("rect", { x: 60, y: 158, width: 430, height: 64, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.blue }, gF);
  TX(gF, 80, 186, "q(i) = p(i)^alpha / sum_j p(j)^alpha", { "font-size": 14, fill: C.ink });
  TX(gF, 80, 210, "p(i) = n(i) / sum_k n(k)   (share of sentences in language i)", { "font-size": 12, fill: C.sub });
  TX(gF, 60, 254, "alpha = 0.5:  vocabulary learning - upweights", { "font-size": 12, fill: C.ink });
  TX(gF, 60, 272, "               small languages in the BPE corpus", { "font-size": 12, fill: C.ink });
  TX(gF, 60, 300, "alpha = 0.7:  batch language sampling", { "font-size": 12, fill: C.ink });
  TX(gF, 60, 318, "               while pretraining the LM", { "font-size": 12, fill: C.ink });
  TX(gF, 60, 352, "BPE codes: learned on the concatenation of", { "font-size": 12, fill: C.dim });
  TX(gF, 60, 370, "sampled sentences from all languages", { "font-size": 12, fill: C.dim });
  S("rect", { x: 530, y: 140, width: 370, height: 250, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gW);
  TX(gW, 548, 170, "why alpha < 1 matters", { "font-size": 14, fill: C.teal, "font-weight": 700 });
  TX(gW, 548, 198, "plain proportional sampling would", { "font-size": 12, fill: C.ink });
  TX(gW, 548, 216, "mostly show English (most sentences)", { "font-size": 12, fill: C.ink });
  TX(gW, 548, 244, "-> low-resource words would be split", { "font-size": 12, fill: C.sub });
  TX(gW, 548, 262, "   into single characters", { "font-size": 12, fill: C.sub });
  TX(gW, 548, 292, "alpha = 0.5 flattens the gap:", { "font-size": 12, fill: C.sub });
  TX(gW, 548, 310, "every language contributes real BPE", { "font-size": 12, fill: C.sub });
  TX(gW, 548, 328, "merges, so the token space aligns", { "font-size": 12, fill: C.sub });
  return { update: function (t) { fade([gF, gW], clamp(t * 1.6, 0, 1)); } };
});/* XLM scenes 3-4 */
step("Step 2: masked LM over text streams in N languages",
     "15% of BPE tokens masked; replaced 80% [MASK], 10% random word, 10% left as is",
     function (g) {
  var gT = S("g", {}, g), gC = S("g", {}, g);
  var toks = ["[/s]", "takes", "a", "seat", "[MASK]", "have", "a", "[MASK]"], masks = [4, 7];
  for (var i = 0; i < 8; i++) {
    var x = 60 + i * 108, m = masks.indexOf(i) >= 0;
    S("rect", { x: x, y: 150, width: 96, height: 36, rx: 6, fill: m ? C.red : C.slate, "fill-opacity": m ? 0.35 : 0.3, stroke: m ? C.red : C.line }, gT);
    TX(gT, x + 48, 173, toks[i], { "font-size": 13, fill: m ? C.red : C.ink, "font-weight": m ? 700 : 400, "text-anchor": "middle" });
    TX(gT, x + 48, 204, String(i), { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    TX(gT, x + 48, 222, i < 4 ? "en" : "en", { "font-size": 11, fill: C.blue, "text-anchor": "middle" });
  }
  S("rect", { x: 60, y: 240, width: 856, height: 30, rx: 6, fill: C.blue, "fill-opacity": 0.15 }, gT);
  TX(gT, 488, 260, "shared BPE embedding matrix + learned position + LANGUAGE embedding (here: en)", { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
  S("rect", { x: 60, y: 290, width: 420, height: 150, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.line }, gC);
  TX(gC, 78, 318, "streams, not sentence pairs", { "font-size": 13, fill: C.ink, "font-weight": 700 });
  TX(gC, 78, 342, "continuous sentences concatenated,", { "font-size": 12, fill: C.sub });
  TX(gC, 78, 360, "truncated at 256 tokens; 64 streams / batch", { "font-size": 12, fill: C.sub });
  TX(gC, 78, 386, "same recipe as BERT's MLM, applied", { "font-size": 12, fill: C.sub });
  TX(gC, 78, 404, "to monolingual text in every language", { "font-size": 12, fill: C.sub });
  S("rect", { x: 500, y: 290, width: 416, height: 150, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gC);
  TX(gC, 518, 318, "one model for everything", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gC, 518, 342, "frequent tokens subsampled ~ sqrt(freq)", { "font-size": 12, fill: C.sub });
  TX(gC, 518, 360, "Adam, linear warmup, LR 1e-4 -> 5e-4", { "font-size": 12, fill: C.sub });
  TX(gC, 518, 386, "1024 hidden, 8 heads, GELU, 12 layers -", { "font-size": 12, fill: C.sub });
  TX(gC, 518, 404, "a plain Transformer (foundation: transformer)", { "font-size": 12, fill: C.sub });
  return { update: function (t) { fade([gT, gC], clamp(t * 1.6, 0, 1)); } };
});

step("Step 3: TLM - mask the translation too",
     "parallel en/fr sentences concatenated; target positions RESET so the sides align",
     function (g) {
  var gT = S("g", {}, g), gN = S("g", {}, g);
  var en = ["[/s]", "the", "[MASK]", "[MASK]", "blue"], fr = ["[/s]", "[MASK]", "rideaux", "etaient", "[MASK]"];
  function row(y, arr, lab) {
    for (var i = 0; i < 5; i++) {
      var x = 60 + i * 100, m = arr[i] === "[MASK]";
      S("rect", { x: x, y: y, width: 88, height: 34, rx: 6, fill: m ? C.violet : C.slate, "fill-opacity": m ? 0.3 : 0.3, stroke: m ? C.violet : C.line }, gT);
      TX(gT, x + 44, y + 22, arr[i], { "font-size": 12, fill: m ? C.violet : C.ink, "font-weight": m ? 700 : 400, "text-anchor": "middle" });
      TX(gT, x + 44, y + 50, String(i), { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      TX(gT, x + 44, y + 68, lab, { "font-size": 11, fill: lab === "en" ? C.blue : C.orange, "text-anchor": "middle", "font-weight": 700 });
    }
  }
  row(140, en, "en"); row(230, fr, "fr");
  arrow(gT, 580, 157, 580, 247, C.teal);
  TX(gT, 596, 196, "EN masked word", { "font-size": 11, fill: C.teal });
  TX(gT, 596, 212, "attends to FR side", { "font-size": 11, fill: C.teal });
  S("rect", { x: 60, y: 330, width: 856, height: 110, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.violet }, gN);
  TX(gN, 78, 358, "to predict the masked English word, the model attends to BOTH the English", { "font-size": 12, fill: C.ink });
  TX(gN, 78, 376, "sentence and its French translation -> English and French representations", { "font-size": 12, fill: C.ink });
  TX(gN, 78, 394, "are pulled together; position embeddings of the target sentence are reset", { "font-size": 12, fill: C.ink });
  TX(gN, 78, 420, "(Fig. 1 bottom: 'the [MASK] [MASK] blue' + '[MASK] rideaux etaient [MASK]' -> curtains / were / bleus)", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gT, gN], clamp(t * 1.6, 0, 1)); } };
});/* XLM scenes 5-6 */
step("One pretraining, four uses",
     "all start from the same XLM checkpoint: 12-layer Transformer, 1024 hidden, 8 heads, shared BPE",
     function (g) {
  var gA = S("g", {}, g), gB = S("g", {}, g);
  function card(par, x, y, col, head, l1, l2, l3) {
    S("rect", { x: x, y: y, width: 420, height: 118, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: col }, par);
    TX(par, x + 16, y + 26, head, { "font-size": 13, fill: col, "font-weight": 700 });
    TX(par, x + 16, y + 50, l1, { "font-size": 12, fill: C.ink });
    TX(par, x + 16, y + 70, l2, { "font-size": 12, fill: C.ink });
    TX(par, x + 16, y + 96, l3, { "font-size": 11, fill: C.dim });
  }
  card(gA, 60, 140, C.teal, "1. XNLI: zero-shot NLI in 15 languages",
       "fine-tune on English data only",
       "avg gain over English: 75.1 (vs 65.6 prev)",
       "linear layer on first hidden state of last layer");
  card(gA, 500, 140, C.blue, "2. unsupervised machine translation",
       "initialize UNMT encoder + decoder",
       "then denoising + back-translation",
       "WMT'16 de-en BLEU 25.2 -> 34.3");
  card(gB, 60, 280, C.violet, "3. low-resource language models",
       "Nepali (tiny Wikipedia) + Hindi data",
       "perplexity 157.2 -> 109.3",
       ">80% of 100k BPE tokens shared with Hindi");
  card(gB, 500, 280, C.orange, "4. static word embeddings",
       "just the XLM lookup table, no fine-tuning",
       "SemEval'17 relatedness: 0.69 (MUSE 0.65)",
       "best cosine similarity / L2 distance too");
  return { update: function (t) { fade([gA, gB], clamp(t * 1.6, 0, 1)); } };
});

step("Headline: one checkpoint beats specialized systems",
     "previous best vs XLM; XNLI numbers = avg accuracy gain over English, zero-shot",
     function (g) {
  var gT = S("g", {}, g), gC = S("g", {}, g);
  TX(gT, 78, 162, "benchmark", { "font-size": 12, fill: C.sub, "font-weight": 700 });
  TX(gT, 480, 162, "before", { "font-size": 12, fill: C.sub, "font-weight": 700, "text-anchor": "middle" });
  TX(gT, 585, 162, "XLM", { "font-size": 12, fill: C.teal, "font-weight": 700, "text-anchor": "middle" });
  var rows = [
    ["WMT'16 de-en, unsupervised BLEU", "25.2", "34.3"],
    ["WMT'16 ro-en, supervised BLEU", "34.4", "38.5"],
    ["XNLI zero-shot, avg delta acc", "65.6", "75.1"],
    ["Nepali LM perplexity (lower)", "157.2", "109.3"]
  ];
  for (var i = 0; i < 4; i++) {
    var y = 176 + i * 46;
    S("rect", { x: 60, y: y, width: 570, height: 38, rx: 8, fill: C.slate, "fill-opacity": i % 2 ? 0.2 : 0.32 }, gT);
    TX(gT, 78, y + 24, rows[i][0], { "font-size": 12, fill: C.ink });
    TX(gT, 480, y + 24, rows[i][1], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(gT, 585, y + 24, rows[i][2], { "font-size": 13, fill: C.teal, "font-weight": 700, "text-anchor": "middle" });
  }
  TX(gT, 78, 392, "unsup MT: no parallel data; sup ro-en: back-translation + ensemble on top", { "font-size": 11, fill: C.dim });
  S("rect", { x: 660, y: 150, width: 280, height: 250, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.blue }, gC);
  TX(gC, 676, 178, "MLM beats CLM", { "font-size": 13, fill: C.blue, "font-weight": 700 });
  TX(gC, 676, 202, "unsup de-en BLEU:", { "font-size": 12, fill: C.ink });
  TX(gC, 676, 222, "CLM+CLM 30.5  vs", { "font-size": 12, fill: C.ink });
  TX(gC, 676, 240, "MLM+MLM 34.3", { "font-size": 12, fill: C.ink });
  TX(gC, 676, 270, "the encoder is the key", { "font-size": 12, fill: C.sub });
  TX(gC, 676, 288, "piece for MT: dropping", { "font-size": 12, fill: C.sub });
  TX(gC, 676, 306, "the encoder decoder costs", { "font-size": 12, fill: C.sub });
  TX(gC, 676, 324, "far more than dropping it", { "font-size": 12, fill: C.sub });
  TX(gC, 676, 354, "for the LM (CLM vs MLM)", { "font-size": 12, fill: C.dim });
  TX(gC, 676, 370, "does not hurt.", { "font-size": 12, fill: C.dim });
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
    TX(svg, 40, 54, "Cross-lingual Language Model Pretraining", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Conneau & Lample - NeurIPS 2019: XLM trains one Transformer across many languages", { "font-size": 16, fill: C.sub });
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
