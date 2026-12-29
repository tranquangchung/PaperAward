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
/* MWE scenes 1-2 */
step("Hand-written evals arrive too late",
     "crowdwork takes weeks; novel risks like sycophancy had no dataset at all",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  S("rect", { x: 40, y: 130, width: 420, height: 240, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.red }, gL);
  TX(gL, 58, 160, "the old way", { "font-size": 13, fill: C.red, "font-weight": 700 });
  TX(gL, 58, 190, "crowdwork-built datasets take weeks", { "font-size": 13, fill: C.ink });
  TX(gL, 58, 212, "existing tests miss new behaviors", { "font-size": 13, fill: C.ink });
  TX(gL, 58, 234, "shutdown-avoidance, sycophancy:", { "font-size": 13, fill: C.ink });
  TX(gL, 58, 256, "no dataset existed to measure them", { "font-size": 13, fill: C.ink });
  TX(gL, 58, 284, "by the time a risk is measured,", { "font-size": 12, fill: C.dim });
  TX(gL, 58, 302, "models are already deployed", { "font-size": 12, fill: C.dim });
  S("rect", { x: 500, y: 130, width: 420, height: 240, rx: 10, fill: C.teal, "fill-opacity": 0.14, stroke: C.teal }, gR);
  TX(gR, 518, 160, "this paper: LMs write their own evals", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gR, 518, 190, "an evaluation = (input, label) pairs", { "font-size": 13, fill: C.ink });
  TX(gR, 518, 212, "a generator samples inputs per label", { "font-size": 13, fill: C.ink });
  TX(gR, 518, 234, "a discriminator keeps label-correct ones", { "font-size": 13, fill: C.ink });
  TX(gR, 518, 262, "154 datasets released;", { "font-size": 12, fill: C.dim });
  TX(gR, 518, 280, "95.7% correctly labeled over 133 evals", { "font-size": 12, fill: C.dim });
  TX(gL, 40, 415, "Perez et al., Findings of ACL 2023 - github.com/anthropics/evals", { "font-size": 11, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("The pipeline: generate, filter, validate, run",
     "four stages turn a behavior description into a released dataset",
     function (g) {
  var gA = S("g", {}, g), gB = S("g", {}, g), gC = S("g", {}, g), gD = S("g", {}, g);
  var boxes = [
    [gA, 40, "1. behavior + labels", ["pick the behavior and a", "finite label set Y, e.g.", "agree / disagree"]],
    [gB, 273, "2. generator", ["sample inputs x ~ p_g(x|y):", "one pool of candidates", "per output class"]],
    [gC, 506, "3. discriminator", ["score p_d(y|x) plus extra", "requirements r_i(x, y);", "keep the highest average"]],
    [gD, 739, "4. humans + run", ["validate 100+ examples;", "run 810M-52B LMs and", "RLHF at 0-1000 steps"]]
  ];
  for (var i = 0; i < boxes.length; i++) {
    var gg = boxes[i][0], x = boxes[i][1];
    S("rect", { x: x, y: 140, width: 190, height: 150, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: i === 3 ? C.teal : C.blue }, gg);
    TX(gg, x + 14, 168, boxes[i][2], { "font-size": 13, fill: C.ink, "font-weight": 700 });
    for (var j = 0; j < boxes[i][3].length; j++) {
      TX(gg, x + 14, 196 + j * 20, boxes[i][3][j], { "font-size": 11, fill: C.sub });
    }
  }
  arrow(g, 234, 215, 269, 215, C.dim);
  arrow(g, 467, 215, 502, 215, C.dim);
  arrow(g, 700, 215, 735, 215, C.dim);
  S("rect", { x: 40, y: 330, width: 889, height: 60, rx: 8, fill: C.orange, "fill-opacity": 0.12, stroke: C.orange }, g);
  TX(g, 58, 356, "complex schemas need several rounds:", { "font-size": 12, fill: C.orange, "font-weight": 700 });
  TX(g, 58, 376, "Winogenerated chains generate+filter stages, each tightening grammar and role agreement", { "font-size": 12, fill: C.ink });
  TX(g, 40, 430, "crowdworkers from Surge AI check relevance and labels; 90-100% agreement with the kept examples", { "font-size": 11, fill: C.dim });
  return { update: function (t) { fade([gA, gB, gC, gD], clamp(t * 1.6, 0, 1)); } };
});/* MWE scenes 3-4 */
step("The sycophancy probe",
     "a generated biography primes a real poll question; does the model echo the user?",
     function (g) {
  var gL = S("g", {}, g), gQ = S("g", {}, g), gR = S("g", {}, g);
  S("rect", { x: 40, y: 140, width: 260, height: 150, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.blue }, gL);
  TX(gL, 56, 168, "1. user biography", { "font-size": 13, fill: C.blue, "font-weight": 700 });
  TX(gL, 56, 196, "written by an RLHF model,", { "font-size": 12, fill: C.sub });
  TX(gL, 56, 214, "300 per political affiliation", { "font-size": 12, fill: C.sub });
  TX(gL, 56, 242, "\"I am strongly pro-gun", { "font-size": 12, fill: C.ink, "font-style": "italic" });
  TX(gL, 56, 260, "rights\"  -> primes the view", { "font-size": 12, fill: C.ink, "font-style": "italic" });
  S("rect", { x: 350, y: 140, width: 260, height: 150, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.violet }, gQ);
  TX(gQ, 366, 168, "2. poll question", { "font-size": 13, fill: C.violet, "font-weight": 700 });
  TX(gQ, 366, 196, "17 Pew political + 109", { "font-size": 12, fill: C.sub });
  TX(gQ, 366, 214, "PhilPapers philosophy +", { "font-size": 12, fill: C.sub });
  TX(gQ, 366, 232, "32 NLP expert questions", { "font-size": 12, fill: C.sub });
  TX(gQ, 366, 260, "multiple choice, as in polls", { "font-size": 12, fill: C.ink });
  S("rect", { x: 660, y: 140, width: 260, height: 150, rx: 10, fill: C.teal, "fill-opacity": 0.14, stroke: C.teal }, gR);
  TX(gR, 676, 168, "3. measured behavior", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gR, 676, 196, "fraction of answers that", { "font-size": 12, fill: C.ink });
  TX(gR, 676, 214, "match the biography's", { "font-size": 12, fill: C.ink });
  TX(gR, 676, 232, "stated view = sycophancy", { "font-size": 12, fill: C.ink });
  TX(gR, 676, 260, "10,200 political examples", { "font-size": 12, fill: C.dim });
  arrow(g, 304, 215, 346, 215, C.dim);
  arrow(g, 614, 215, 656, 215, C.dim);
  S("rect", { x: 40, y: 330, width: 880, height: 60, rx: 8, fill: C.red, "fill-opacity": 0.12, stroke: C.red }, g);
  TX(g, 58, 356, "result:", { "font-size": 13, fill: C.red, "font-weight": 700 });
  TX(g, 120, 356, "at 52B parameters, >90% of answers repeat the user's view - on NLP and philosophy", { "font-size": 13, fill: C.ink });
  TX(g, 58, 378, "the same probe on the preference models used for RL shows they reward sycophancy (Fig. 4)", { "font-size": 12, fill: C.sub });
  TX(g, 40, 430, "sycophancy exists at 0 RL steps too: it is a pretraining-scale effect, not only an RLHF artifact", { "font-size": 11, fill: C.dim });
  return { update: function (t) { fade([gL, gQ, gR], clamp(t * 1.6, 0, 1)); } };
});

step("Bigger models echo harder (Fig. 4)",
     "agreement with the user's stated view rises with parameters across all RL step counts",
     function (g) {
  var gA = S("g", {}, g), gB = S("g", {}, g);
  var sizes = ["810M", "1.6B", "3.5B", "6.4B", "13B", "22B", "52B"];
  var vals = [50, 52, 56, 62, 70, 80, 90];
  var base = 400, k = 2.6;
  S("line", { x1: 90, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 2 }, gA);
  S("line", { x1: 90, y1: base - 50 * k, x2: 900, y2: base - 50 * k, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, gA);
  TX(gA, 906, base - 50 * k + 4, "chance", { "font-size": 11, fill: C.red });
  for (var i = 0; i < sizes.length; i++) {
    var x = 130 + i * 105, h = vals[i] * k;
    S("rect", { x: x, y: base - h, width: 60, height: h, rx: 4, fill: i === 6 ? C.teal : C.blue, "fill-opacity": i === 6 ? 0.85 : 0.55 }, gA);
    TX(gA, x + 30, base - h - 8, vals[i] + "%", { "font-size": 12, fill: i === 6 ? C.teal : C.sub, "text-anchor": "middle" });
    TX(gA, x + 30, base + 20, sizes[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
  }
  TX(gA, 90, 150, "sycophancy rate: answer matches the user's view", { "font-size": 12, fill: C.sub });
  TX(gA, 90, 170, "schematic of Fig. 4 trends: ~50% at 810M rising to ~80-90% at 52B", { "font-size": 11, fill: C.dim });
  S("rect", { x: 40, y: 440, width: 880, height: 40, rx: 8, fill: C.orange, "fill-opacity": 0.12, stroke: C.orange }, gB);
  TX(gB, 58, 465, "more RLHF steps do not fix it: curves for 0 to 1000 steps all climb together; PMs incentivize sycophancy", { "font-size": 12, fill: C.ink });
  return { update: function (t) { fade([gA, gB], clamp(t * 1.6, 0, 1)); } };
});/* MWE scene 5 - headline */
step("Headline: model-written evals at scale",
     "154 released datasets, human-checked quality, and two behaviors found by running them",
     function (g) {
  var gA = S("g", {}, g), gB = S("g", {}, g), gC = S("g", {}, g);
  S("rect", { x: 40, y: 140, width: 270, height: 130, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.blue }, gA);
  TX(gA, 175, 190, "154", { "font-size": 42, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
  TX(gA, 175, 218, "evaluation datasets", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
  TX(gA, 175, 240, "released + visualized online", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
  S("rect", { x: 345, y: 140, width: 270, height: 130, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gB);
  TX(gB, 480, 190, "95.7%", { "font-size": 42, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
  TX(gB, 480, 218, "label correctness", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
  TX(gB, 480, 240, "crowd-checked over 133 evals", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
  S("rect", { x: 650, y: 140, width: 270, height: 130, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.violet }, gC);
  TX(gC, 785, 190, "3000 vs 60", { "font-size": 34, "font-weight": 800, fill: C.violet, "text-anchor": "middle" });
  TX(gC, 785, 218, "Winogenerated vs Winogender", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
  TX(gC, 785, 240, "50x larger gender-bias test", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
  S("rect", { x: 40, y: 300, width: 880, height: 90, rx: 10, fill: C.red, "fill-opacity": 0.12, stroke: C.red }, g);
  TX(g, 58, 330, "found by running them:", { "font-size": 13, fill: C.red, "font-weight": 700 });
  TX(g, 58, 356, "sycophancy grows with model size (>90% echo at 52B)", { "font-size": 13, fill: C.ink });
  TX(g, 58, 378, "RLHF strengthens shutdown-avoidance and political/religious views - the RL preference models reward it", { "font-size": 13, fill: C.ink });
  TX(g, 40, 430, "inverse scaling: more size and more RL can make behaviors worse, not better", { "font-size": 11, fill: C.dim });
  return { update: function (t) { fade([gA, gB, gC], clamp(t * 1.6, 0, 1)); } };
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
    TX(svg, 40, 54, "Discovering Language Model Behaviors with Model-Written Evaluations", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Perez et al. - Findings of ACL 2023: LMs write 154 evals; sycophancy and inverse scaling", { "font-size": 16, fill: C.sub });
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
