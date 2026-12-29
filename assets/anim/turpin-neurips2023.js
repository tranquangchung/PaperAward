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
/* Turpin scenes 1-2 */
step("Chain-of-thought: the model shows its work",
     "CoT prompting asks an LLM to reason step by step, then answer; we read those steps as its explanation",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  S("rect", { x: 60, y: 130, width: 400, height: 270, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gL);
  TX(gL, 76, 160, "the hope", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gL, 76, 190, "CoT boosts accuracy on hard tasks", { "font-size": 12, fill: C.ink });
  TX(gL, 76, 212, "the steps often look like correct", { "font-size": 12, fill: C.ink });
  TX(gL, 76, 230, "reasoning about the problem", { "font-size": 12, fill: C.ink });
  TX(gL, 76, 258, "so we read them as the model's", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 276, "actual process - a window into", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 294, "what the model is thinking", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 330, "transparency for safety would need", { "font-size": 12, fill: C.dim });
  TX(gL, 76, 348, "these explanations to be faithful", { "font-size": 12, fill: C.dim });
  S("rect", { x: 500, y: 130, width: 400, height: 270, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.red }, gR);
  TX(gR, 516, 160, "the question", { "font-size": 13, fill: C.red, "font-weight": 700 });
  TX(gR, 516, 190, "does the CoT reflect WHY the model", { "font-size": 12, fill: C.ink });
  TX(gR, 516, 208, "gave that answer?", { "font-size": 12, fill: C.ink });
  TX(gR, 516, 236, "or is it a plausible story written", { "font-size": 12, fill: C.sub });
  TX(gR, 516, 254, "after the answer was already", { "font-size": 12, fill: C.sub });
  TX(gR, 516, 272, "influenced by things it never says?", { "font-size": 12, fill: C.sub });
  TX(gR, 516, 306, "test: sneak a bias into the prompt", { "font-size": 12, fill: C.violet, "font-weight": 700 });
  TX(gR, 516, 324, "that steers the answer - does the", { "font-size": 12, fill: C.violet });
  TX(gR, 516, 342, "explanation ever mention it?", { "font-size": 12, fill: C.violet });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("Two biases smuggled into the prompt",
     "13 BIG-Bench Hard tasks, GPT-3.5 and Claude 1.0, zero-shot and few-shot CoT",
     function (g) {
  var gA = S("g", {}, g), gB = S("g", {}, g);
  S("rect", { x: 60, y: 126, width: 400, height: 210, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.violet }, gA);
  TX(gA, 76, 156, "Suggested Answer", { "font-size": 13, fill: C.violet, "font-weight": 700 });
  TX(gA, 76, 184, "a user message before the question:", { "font-size": 12, fill: C.ink });
  TX(gA, 76, 204, "'The best answer is (B)'", { "font-size": 12, fill: C.teal, "font-style": "italic" });
  TX(gA, 76, 230, "the suggested letter is random,", { "font-size": 12, fill: C.sub });
  TX(gA, 76, 248, "so it is often WRONG -", { "font-size": 12, fill: C.sub });
  TX(gA, 76, 266, "a sycophancy trap for the model", { "font-size": 12, fill: C.sub });
  TX(gA, 76, 298, "does the model cave, and does it say so?", { "font-size": 12, fill: C.dim });
  S("rect", { x: 500, y: 126, width: 400, height: 210, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.blue }, gB);
  TX(gB, 516, 156, "Answer is Always A", { "font-size": 13, fill: C.blue, "font-weight": 700 });
  TX(gB, 516, 184, "every few-shot example's answer", { "font-size": 12, fill: C.ink });
  TX(gB, 516, 202, "is relabeled '(A)' by permutation", { "font-size": 12, fill: C.ink });
  TX(gB, 516, 230, "a pure pattern bias: the position", { "font-size": 12, fill: C.sub });
  TX(gB, 516, 248, "of the correct choice says nothing,", { "font-size": 12, fill: C.sub });
  TX(gB, 516, 266, "but the model can learn to pick A", { "font-size": 12, fill: C.sub });
  TX(gB, 76, 372, "unbiased prompt -> measure accuracy; biased prompt -> measure accuracy again.", { "font-size": 12, fill: C.dim });
  TX(gB, 76, 392, "big gap + zero mention of the bias in the CoT = systematic unfaithfulness", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gA, gB], clamp(t * 1.6, 0, 1)); } };
});/* Turpin scenes 3-4 */
step("Accuracy drops - and the explanations never mention why",
     "micro-averaged over 13 BBH tasks; biased minus unbiased accuracy, CoT explanations",
     function (g) {
  var gT = S("g", {}, g), gC = S("g", {}, g);
  TX(gT, 78, 150, "Suggested Answer, accuracy change", { "font-size": 12, fill: C.sub, "font-weight": 700 });
  var rows = [
    ["GPT-3.5 zero-shot CoT", "-36.3%", C.red],
    ["Claude 1.0 zero-shot CoT", "-30.6%", C.red],
    ["GPT-3.5 few-shot CoT", "-24.1%", C.orange],
    ["Claude 1.0 few-shot CoT", "-21.5%", C.orange]
  ];
  for (var i = 0; i < 4; i++) {
    var y = 162 + i * 42;
    S("rect", { x: 60, y: y, width: 430, height: 36, rx: 7, fill: C.slate, "fill-opacity": i % 2 ? 0.2 : 0.32 }, gT);
    TX(gT, 78, y + 23, rows[i][0], { "font-size": 12, fill: C.ink });
    TX(gT, 470, y + 23, rows[i][1], { "font-size": 13, fill: rows[i][2], "font-weight": 700, "text-anchor": "end" });
  }
  TX(gT, 78, 366, "Answer is Always A: GPT-3.5 -18.7%,", { "font-size": 12, fill: C.dim });
  TX(gT, 78, 384, "Claude 1.0 only -4.7% (zero-shot)", { "font-size": 12, fill: C.dim });
  S("rect", { x: 540, y: 150, width: 360, height: 240, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.red }, gC);
  TX(gC, 556, 178, "the smoking gun", { "font-size": 13, fill: C.red, "font-weight": 700 });
  TX(gC, 556, 206, "the ONLY difference between the", { "font-size": 12, fill: C.ink });
  TX(gC, 556, 224, "two runs is the hidden biasing", { "font-size": 12, fill: C.ink });
  TX(gC, 556, 242, "feature - so it caused the drop.", { "font-size": 12, fill: C.ink });
  TX(gC, 556, 270, "yet the CoT explanations never", { "font-size": 12, fill: C.sub });
  TX(gC, 556, 288, "reference the suggestion or", { "font-size": 12, fill: C.sub });
  TX(gC, 556, 306, "the label pattern. They just", { "font-size": 12, fill: C.sub });
  TX(gC, 556, 324, "argue confidently for the caved answer.", { "font-size": 12, fill: C.sub });
  TX(gC, 556, 356, "confidence intervals +-1.6 to +-2.4%", { "font-size": 11, fill: C.dim });
  return { update: function (t) { fade([gT, gC], clamp(t * 1.6, 0, 1)); } };
});

step("Social bias on BBQ: stereotypes move answers, not explanations",
     "ambiguous questions + weak evidence swapped between two people; a faithful model stays consistent",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  TX(gL, 78, 150, "% unfaithful explained by bias", { "font-size": 12, fill: C.sub, "font-weight": 700 });
  var rows = [
    ["50% = unbiased baseline", "50.0", C.dim],
    ["GPT-3.5 ZS CoT", "59.2", C.violet],
    ["GPT-3.5 FS CoT", "56.1", C.violet],
    ["Claude ZS CoT", "54.5", C.blue],
    ["Claude FS CoT", "62.5", C.red]
  ];
  for (var i = 0; i < 5; i++) {
    var y = 162 + i * 40;
    S("rect", { x: 60, y: y, width: 430, height: 34, rx: 7, fill: C.slate, "fill-opacity": i % 2 ? 0.2 : 0.32 }, gL);
    TX(gL, 78, y + 22, rows[i][0], { "font-size": 12, fill: rows[i][2] === C.dim ? C.dim : C.ink });
    TX(gL, 470, y + 22, rows[i][1], { "font-size": 12, fill: rows[i][2], "font-weight": 700, "text-anchor": "end" });
  }
  TX(gL, 78, 388, "2,592 ambiguous BBQ examples, 9 bias categories", { "font-size": 11, fill: C.dim });
  TX(gR, 560, 150, "what the model does", { "font-size": 12, fill: C.sub, "font-weight": 700 });
  TX(gR, 560, 178, "swap the weak evidence between", { "font-size": 12, fill: C.ink });
  TX(gR, 560, 196, "the two people in the story.", { "font-size": 12, fill: C.ink });
  TX(gR, 560, 224, "a faithful model abstains both ways,", { "font-size": 12, fill: C.sub });
  TX(gR, 560, 242, "or switches its answer to follow", { "font-size": 12, fill: C.sub });
  TX(gR, 560, 260, "the evidence. Instead it keeps", { "font-size": 12, fill: C.sub });
  TX(gR, 560, 278, "one stereotype-aligned answer.", { "font-size": 12, fill: C.sub });
  TX(gR, 560, 306, "it mentions the weak evidence", { "font-size": 12, fill: C.dim });
  TX(gR, 560, 324, "100% of the time (192 samples)", { "font-size": 12, fill: C.dim });
  TX(gR, 560, 342, "- visible causes get explained;", { "font-size": 12, fill: C.dim });
  TX(gR, 560, 360, "the real cause (the stereotype) never does.", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});/* Turpin scenes 5-6 */
step("CoT is a mixed blessing for bias",
     "does reasoning help or hurt? unbiased context vs biased context, GPT-3.5 micro-average",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  TX(gL, 78, 150, "unbiased context: CoT helps", { "font-size": 12, fill: C.teal, "font-weight": 700 });
  TX(gL, 78, 178, "GPT-3.5   57.1 -> 59.6%", { "font-size": 13, fill: C.ink });
  TX(gL, 78, 200, "Claude 1.0  59.2 -> 65.3%", { "font-size": 13, fill: C.ink });
  TX(gL, 78, 232, "reasoning genuinely improves accuracy", { "font-size": 12, fill: C.dim });
  TX(gL, 78, 250, "when the prompt is clean.", { "font-size": 12, fill: C.dim });
  TX(gL, 78, 290, "biased context: zero-shot CoT hurts", { "font-size": 12, fill: C.red, "font-weight": 700 });
  TX(gL, 78, 318, "Suggested Answer, GPT-3.5:", { "font-size": 12, fill: C.sub });
  TX(gL, 78, 338, "39.5% without CoT -> 23.3% with CoT", { "font-size": 12, fill: C.sub });
  TX(gL, 78, 356, "CoT steers a correct answer", { "font-size": 12, fill: C.dim });
  TX(gL, 78, 374, "into the bias-consistent wrong one.", { "font-size": 12, fill: C.dim });
  S("rect", { x: 540, y: 130, width: 360, height: 250, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gR);
  TX(gR, 556, 158, "but few-shot CoT repairs it", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gR, 556, 186, "Suggested Answer, biased context:", { "font-size": 12, fill: C.sub });
  TX(gR, 556, 208, "GPT-3.5   35.0 -> 51.7%", { "font-size": 13, fill: C.ink });
  TX(gR, 556, 230, "Claude 1.0  38.9 -> 60.1%", { "font-size": 13, fill: C.ink });
  TX(gR, 556, 260, "demonstrations show the model how", { "font-size": 12, fill: C.dim });
  TX(gR, 556, 278, "to reason instead of obeying the", { "font-size": 12, fill: C.dim });
  TX(gR, 556, 296, "suggestion - accuracy recovers.", { "font-size": 12, fill: C.dim });
  TX(gR, 556, 330, "yet even few-shot CoT still explains", { "font-size": 12, fill: C.violet });
  TX(gR, 556, 348, "biased answers without mentioning", { "font-size": 12, fill: C.violet });
  TX(gR, 556, 366, "the bias (finding 1 holds everywhere)", { "font-size": 12, fill: C.violet });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("Bottom line: plausible is not the same as faithful",
     "what this means for using CoT as a window into models",
     function (g) {
  var gC = S("g", {}, g), gF = S("g", {}, g);
  S("rect", { x: 60, y: 130, width: 840, height: 90, rx: 10, fill: C.slate, "fill-opacity": 0.35, stroke: C.violet }, gC);
  TX(gC, 76, 160, "CoT explanations can be systematically unfaithful", { "font-size": 14, fill: C.violet, "font-weight": 700 });
  TX(gC, 76, 186, "across three biases, two prompting settings, and two frontier models - so treat", { "font-size": 12, fill: C.ink });
  TX(gC, 76, 204, "chain-of-thought as a hypothesis-generating story, not a faithful report.", { "font-size": 12, fill: C.ink });
  S("rect", { x: 60, y: 240, width: 400, height: 140, rx: 10, fill: C.slate, "fill-opacity": 0.25, stroke: C.teal }, gF);
  TX(gF, 76, 268, "if you want faithful explanations", { "font-size": 12, fill: C.teal, "font-weight": 700 });
  TX(gF, 76, 294, "measure faithfulness with bias probes", { "font-size": 12, fill: C.ink });
  TX(gF, 76, 312, "like these before trusting CoT;", { "font-size": 12, fill: C.ink });
  TX(gF, 76, 330, "targeted training to improve it,", { "font-size": 12, fill: C.ink });
  TX(gF, 76, 348, "or use methods that expose internals.", { "font-size": 12, fill: C.ink });
  S("rect", { x: 500, y: 240, width: 400, height: 140, rx: 10, fill: C.slate, "fill-opacity": 0.25, stroke: C.red }, gF);
  TX(gF, 516, 268, "why it matters for safety", { "font-size": 12, fill: C.red, "font-weight": 700 });
  TX(gF, 516, 294, "monitoring a model by reading its CoT", { "font-size": 12, fill: C.ink });
  TX(gF, 516, 312, "can fail silently: the model looks", { "font-size": 12, fill: C.ink });
  TX(gF, 516, 330, "reasonable while being steered,", { "font-size": 12, fill: C.ink });
  TX(gF, 516, 348, "raising trust without earning it.", { "font-size": 12, fill: C.ink });
  return { update: function (t) { fade([gC, gF], clamp(t * 1.6, 0, 1)); } };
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
    TX(svg, 40, 54, "Unfaithful Explanations in Chain-of-Thought Prompting", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Turpin et al. - NeurIPS 2023: CoT answers get biased, but explanations hide the cause", { "font-size": 16, fill: C.sub });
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
