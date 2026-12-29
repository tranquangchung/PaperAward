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
/* LD4 scenes 1-2 */
step("Is autoregression the only path?",
     "LLM capabilities were assumed to require left-to-right next-token prediction; LLaDA says no",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  S("rect", { x: 60, y: 130, width: 400, height: 270, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.red }, gL);
  TX(gL, 76, 160, "the ARM way", { "font-size": 13, fill: C.red, "font-weight": 700 });
  TX(gL, 76, 190, "predict the next token, strictly", { "font-size": 12, fill: C.ink });
  TX(gL, 76, 208, "left to right (Eq. 2)", { "font-size": 12, fill: C.ink });
  TX(gL, 76, 236, "token i sees only earlier tokens -", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 254, "the future is invisible", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 282, "cost: the reversal curse", { "font-size": 12, fill: C.red, "font-weight": 700 });
  TX(gL, 76, 300, "trained on 'A is B', cannot answer", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 318, "'B is A' - GPT-4o drops 48 pts", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 346, "every strong LLM today is an ARM", { "font-size": 12, fill: C.dim });
  S("rect", { x: 500, y: 130, width: 400, height: 270, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gR);
  TX(gR, 516, 160, "the LLaDA way", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gR, 516, 190, "masked diffusion: hide tokens,", { "font-size": 12, fill: C.ink });
  TX(gR, 516, 208, "fill every blank at once", { "font-size": 12, fill: C.ink });
  TX(gR, 516, 236, "bidirectional context - each", { "font-size": 12, fill: C.teal });
  TX(gR, 516, 254, "prediction sees BOTH sides", { "font-size": 12, fill: C.teal });
  TX(gR, 516, 282, "principled: the masked loss is a provable", { "font-size": 12, fill: C.sub });
  TX(gR, 516, 300, "upper bound on the", { "font-size": 12, fill: C.sub });
  TX(gR, 516, 318, "negative log-likelihood (Eq. 4)", { "font-size": 12, fill: C.sub });
  TX(gR, 516, 346, "8B parameters, trained from scratch", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("Masked diffusion in one picture",
     "forward: mask each token at random ratio t; reverse: predict all masks, remask the unsure ones, repeat",
     function (g) {
  var gA = S("g", {}, g), gB = S("g", {}, g);
  S("rect", { x: 60, y: 140, width: 400, height: 250, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.blue }, gA);
  TX(gA, 76, 170, "forward (training)", { "font-size": 13, fill: C.blue, "font-weight": 700 });
  TX(gA, 76, 198, "draw t ~ U[0,1]; each token masked", { "font-size": 12, fill: C.ink });
  TX(gA, 76, 216, "independently with prob t", { "font-size": 12, fill: C.ink });
  var masks = [0, 1, 0, 0, 1, 1, 0, 0];
  for (var i = 0; i < 8; i++) {
    var x = 80 + i * 44;
    S("rect", { x: x, y: 240, width: 34, height: 34, rx: 5, fill: masks[i] ? C.slate : C.teal, "fill-opacity": masks[i] ? 0.5 : 0.55, stroke: masks[i] ? C.red : C.teal }, gA);
    TX(gA, x + 17, 262, masks[i] ? "x" : "tok", { "font-size": 11, fill: masks[i] ? C.red : C.ink, "text-anchor": "middle" });
  }
  TX(gA, 76, 306, "t = 1 -> fully masked;  t -> 0 -> clean text", { "font-size": 11, fill: C.sub });
  TX(gA, 76, 330, "unlike BERT's fixed 15%, every ratio is a task", { "font-size": 11, fill: C.dim });
  S("rect", { x: 500, y: 140, width: 400, height: 250, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.violet }, gB);
  TX(gB, 516, 170, "reverse (generation)", { "font-size": 13, fill: C.violet, "font-weight": 700 });
  TX(gB, 516, 198, "start fully masked; pick N sampling steps", { "font-size": 12, fill: C.ink });
  TX(gB, 516, 216, "(a speed-quality dial, N is a hyperparameter)", { "font-size": 12, fill: C.ink });
  TX(gB, 516, 244, "1. predict ALL masked tokens at once", { "font-size": 12, fill: C.violet });
  TX(gB, 516, 266, "2. remask the lowest-confidence s/t", { "font-size": 12, fill: C.violet });
  TX(gB, 516, 288, "3. repeat until t = 0; drop after |EOS|", { "font-size": 12, fill: C.violet });
  TX(gB, 516, 320, "remask rate s/t keeps sampling consistent", { "font-size": 11, fill: C.sub });
  TX(gB, 516, 342, "with the forward process", { "font-size": 11, fill: C.sub });
  return { update: function (t) { fade([gA, gB], clamp(t * 1.6, 0, 1)); } };
});/* LD4 scenes 3-4 */
step("One loss, no new machinery",
     "the whole model trains with masked cross-entropy; SFT is the same loss with a clean prompt",
     function (g) {
  var gA = S("g", {}, g), gB = S("g", {}, g);
  var rows = [
    ["Eq. 3 - training loss", "CE on MASKED tokens only, weighted 1/t, at t ~ U[0,1]", C.blue],
    ["Eq. 4 - guarantee", "masked loss <= negative log-likelihood: principled", C.teal],
    ["Eq. 5 - SFT", "prompt kept clean; mask + score response only", C.violet],
    ["Eq. 6 - likelihood eval", "same idea, lower-variance form for scoring text", C.slate]
  ];
  for (var i = 0; i < 4; i++) {
    var y = 132 + i * 62;
    S("rect", { x: 60, y: y, width: 430, height: 52, rx: 8, fill: C.slate, "fill-opacity": 0.3, stroke: rows[i][2] }, gA);
    TX(gA, 76, y + 20, rows[i][0], { "font-size": 12, fill: C.ink, "font-weight": 700 });
    TX(gA, 76, y + 40, rows[i][1], { "font-size": 11, fill: C.sub });
  }
  S("rect", { x: 530, y: 150, width: 370, height: 220, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.orange }, gB);
  TX(gB, 546, 180, "vs BERT (the subtle bit)", { "font-size": 13, fill: C.orange, "font-weight": 700 });
  TX(gB, 546, 210, "BERT: fixed 15% mask ratio", { "font-size": 12, fill: C.ink });
  TX(gB, 546, 232, "LLaDA: uniform random t in [0,1]", { "font-size": 12, fill: C.ink });
  TX(gB, 546, 262, "random ratio => one model fills ANY", { "font-size": 12, fill: C.sub });
  TX(gB, 546, 280, "amount of missing text - which is what", { "font-size": 12, fill: C.sub });
  TX(gB, 546, 298, "makes flexible sampling and FIM work", { "font-size": 12, fill: C.sub });
  TX(gB, 546, 330, "1/t keeps every ratio equally weighted", { "font-size": 11, fill: C.dim });
  return { update: function (t) { fade([gA, gB], clamp(t * 1.6, 0, 1)); } };
});

step("Scaled like a real LLM",
     "2.3T tokens, 0.13M H800 GPU hours, standard WSD schedule - then plain SFT on 4.5M pairs",
     function (g) {
  var gA = S("g", {}, g), gB = S("g", {}, g);
  TX(gA, 78, 150, "PRE-TRAINING (LLaDA 8B)", { "font-size": 12, fill: C.sub, "font-weight": 700 });
  var rows = [
    ["tokens", "2.3T (web + code + math + multilingual)"],
    ["compute", "0.13M H800 GPU hours"],
    ["sequence length", "4096; 1% random length in [1, 4096]"],
    ["LR schedule", "WSD: 4e-4 -> 1e-4 (after 1.2T) -> 1e-5"],
    ["optimizer", "AdamW, wd 0.1, batch 1280, run once"]
  ];
  for (var i = 0; i < 5; i++) {
    var y = 162 + i * 42;
    S("rect", { x: 60, y: y, width: 430, height: 36, rx: 7, fill: C.slate, "fill-opacity": 0.3, stroke: C.line }, gA);
    TX(gA, 78, y + 23, rows[i][0], { "font-size": 12, fill: C.ink, "font-weight": 700 });
    TX(gA, 470, y + 23, rows[i][1], { "font-size": 11, fill: C.sub, "text-anchor": "end" });
  }
  S("rect", { x: 530, y: 150, width: 370, height: 110, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.violet }, gB);
  TX(gB, 546, 178, "SFT: nothing exotic", { "font-size": 13, fill: C.violet, "font-weight": 700 });
  TX(gB, 546, 204, "4.5M pairs, 3 epochs, lr 2.5e-5, batch 256", { "font-size": 12, fill: C.ink });
  TX(gB, 546, 224, "no RL, no preference tuning - plain SFT", { "font-size": 12, fill: C.ink });
  TX(gB, 546, 244, "|EOS| pads short pairs; dropped at sampling", { "font-size": 11, fill: C.dim });
  S("rect", { x: 530, y: 280, width: 370, height: 110, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gB);
  TX(gB, 546, 308, "Scaling checked, not assumed", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gB, 546, 334, "100M-8B ARMs on the SAME data from", { "font-size": 12, fill: C.ink });
  TX(gB, 546, 352, "10^20 to 10^23 FLOPs - LLaDA tracks them", { "font-size": 12, fill: C.ink });
  return { update: function (t) { fade([gA, gB], clamp(t * 1.6, 0, 1)); } };
});/* LD4 scenes 5-6 */
step("Benchmarks: parity, plus two wins",
     "LLaDA 8B Base vs same-scale ARMs on 15 tasks - beats LLaMA2 7B nearly everywhere",
     function (g) {
  var gA = S("g", {}, g), gB = S("g", {}, g);
  TX(gA, 78, 150, "BASE MODELS (5-SHOT / 4-SHOT / 0-SHOT)", { "font-size": 12, fill: C.sub, "font-weight": 700 });
  var rows = [
    ["MMLU", "65.9", "65.4", "45.9"],
    ["GSM8K", "70.3", "48.7", "13.1"],
    ["Math", "31.4", "16.0", "4.3"],
    ["CMMLU", "69.9", "50.7", "32.5"],
    ["HumanEval", "35.4", "34.8", "12.8"]
  ];
  TX(gA, 350, 172, "LLaDA", { "font-size": 10, fill: C.teal, "font-weight": 700 });
  TX(gA, 470, 172, "L3-8B", { "font-size": 10, fill: C.sub, "text-anchor": "end" });
  for (var i = 0; i < 5; i++) {
    var y = 182 + i * 42;
    S("rect", { x: 60, y: y, width: 430, height: 36, rx: 7, fill: C.slate, "fill-opacity": 0.3, stroke: C.line }, gA);
    TX(gA, 78, y + 23, rows[i][0], { "font-size": 12, fill: C.ink, "font-weight": 700 });
    TX(gA, 350, y + 23, rows[i][1], { "font-size": 12, fill: C.teal, "font-weight": 700 });
    TX(gA, 470, y + 23, rows[i][2], { "font-size": 12, fill: C.sub, "text-anchor": "end" });
  }
  S("rect", { x: 530, y: 150, width: 370, height: 130, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.orange }, gB);
  TX(gB, 546, 178, "Where diffusion helps", { "font-size": 13, fill: C.orange, "font-weight": 700 });
  TX(gB, 546, 204, "GSM8K 70.3 vs 48.7 - and leakage ruled out", { "font-size": 12, fill: C.ink });
  TX(gB, 546, 224, "CMMLU 69.9 vs 50.7; HumanEval-FIM 73.8", { "font-size": 12, fill: C.ink });
  TX(gB, 546, 244, "vs 73.3 - filling holes is its native job", { "font-size": 12, fill: C.ink });
  TX(gB, 546, 264, "PIQA gap narrows as scale grows", { "font-size": 11, fill: C.dim });
  S("rect", { x: 530, y: 300, width: 370, height: 90, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.violet }, gB);
  TX(gB, 546, 328, "After SFT (no RL alignment)", { "font-size": 13, fill: C.violet, "font-weight": 700 });
  TX(gB, 546, 352, "ARC-C 88.5 beats LLaMA3 8B's 82.4", { "font-size": 12, fill: C.ink });
  TX(gB, 546, 372, "while rivals got extra RL on top", { "font-size": 11, fill: C.dim });
  return { update: function (t) { fade([gA, gB], clamp(t * 1.6, 0, 1)); } };
});

step("Headline: the reversal curse is broken",
     "496 famous Chinese poem pairs: give one line, predict the next - or the one before it",
     function (g) {
  var gA = S("g", {}, g), gB = S("g", {}, g);
  TX(gA, 78, 150, "POEM COMPLETION (496 PAIRS, ZERO-SHOT)", { "font-size": 12, fill: C.sub, "font-weight": 700 });
  var rows = [
    ["GPT-4o", "82.7", "34.3", C.red],
    ["Qwen2.5-7B Instruct", "75.9", "38.0", C.sub],
    ["LLaDA-8B Instruct", "51.8", "45.6", C.teal]
  ];
  TX(gA, 400, 172, "forward", { "font-size": 10, fill: C.sub, "font-weight": 700 });
  TX(gA, 470, 172, "reversal", { "font-size": 10, fill: C.teal, "font-weight": 700 });
  for (var i = 0; i < 3; i++) {
    var y = 182 + i * 46;
    S("rect", { x: 60, y: y, width: 430, height: 40, rx: 7, fill: C.slate, "fill-opacity": 0.3, stroke: rows[i][3] }, gA);
    TX(gA, 78, y + 25, rows[i][0], { "font-size": 12, fill: C.ink, "font-weight": 700 });
    TX(gA, 400, y + 25, rows[i][1], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(gA, 470, y + 25, rows[i][2], { "font-size": 13, fill: C.teal, "font-weight": 700, "text-anchor": "middle" });
  }
  TX(gA, 78, 344, "ARMs fall ~45 pts forward -> reversal;", { "font-size": 11, fill: C.dim });
  TX(gA, 78, 362, "LLaDA falls only 6 - bidirectional by design", { "font-size": 11, fill: C.dim });
  S("rect", { x: 530, y: 150, width: 370, height: 230, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gB);
  TX(gB, 546, 180, "Why ARMs curse, LLaDA doesn't", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gB, 546, 210, "ARM: token i conditions only on the", { "font-size": 12, fill: C.ink });
  TX(gB, 546, 228, "past, so 'B is A' was never a", { "font-size": 12, fill: C.ink });
  TX(gB, 546, 246, "pattern it learned to produce", { "font-size": 12, fill: C.ink });
  TX(gB, 546, 276, "LLaDA: every token is predicted from", { "font-size": 12, fill: C.teal });
  TX(gB, 546, 294, "both sides at once - direction is", { "font-size": 12, fill: C.teal });
  TX(gB, 546, 312, "not baked into the model", { "font-size": 12, fill: C.teal });
  TX(gB, 546, 344, "no special training for reversal", { "font-size": 11, fill: C.dim });
  return { update: function (t) { fade([gA, gB], clamp(t * 1.6, 0, 1)); } };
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
    TX(svg, 40, 54, "Large Language Diffusion Models", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Nie et al. - NeurIPS 2025: an 8B diffusion LM trained from scratch rivals LLaMA3 8B", { "font-size": 16, fill: C.sub });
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
