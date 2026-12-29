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
  /* ---------- Scene 1: storks - prediction vs intervention ---------- */
  step(
    "Storks and birth rates correlate - a good i.i.d. predictor - yet doubling the storks causes no births. Prediction exploits association; policy needs the causal arrow.",
    "Scene 1 - Prediction is association; intervention is causality",
    function (g) {
      var gL = S("g", {}, g), gR = S("g", {}, g);
      var gA = S("g", {}, g), gB = S("g", {}, g);
      S("rect", { x: 60, y: 140, width: 380, height: 220, rx: 12, fill: "#131a22", stroke: C.line }, gL);
      TX(gL, 84, 180, "A good predictor", { "font-size": 19, "font-weight": 800, fill: C.ink });
      TX(gL, 84, 212, "P(birth rate | storks, wealth, ...)", { fill: C.sub });
      TX(gL, 84, 240, "fits new i.i.d. data very well", { fill: C.teal, "font-size": 15 });
      S("circle", { cx: 160, cy: 305, r: 30, fill: "#0e1217", stroke: C.slate, "stroke-width": 2 }, gL);
      S("circle", { cx: 340, cy: 305, r: 30, fill: "#0e1217", stroke: C.slate, "stroke-width": 2 }, gL);
      TX(gL, 160, 310, "storks", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(gL, 340, 302, "birth", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(gL, 340, 318, "rate", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      arrow(gL, 194, 305, 302, 305, C.dim);
      S("rect", { x: 520, y: 140, width: 380, height: 220, rx: 12, fill: "#131a22", stroke: C.line }, gR);
      TX(gR, 544, 180, "But intervene:", { "font-size": 19, "font-weight": 800, fill: C.ink });
      TX(gR, 544, 214, "“Double the storks -", { fill: C.sub, "font-style": "italic" });
      TX(gR, 544, 236, "more births?”", { fill: C.sub, "font-style": "italic" });
      TX(gR, 544, 278, "NO. The fit learned association,", { fill: C.red, "font-size": 16 });
      TX(gR, 544, 302, "not the mechanism.", { fill: C.red, "font-size": 16 });
      arrow(gA, 448, 250, 512, 250, C.orange, "6 5");
      TX(gB, 480, 425, "Association is cheap. Intervention is causal.", { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      var gs = [gL, gR, gA, gB];
      return { update: function (t) { fade(gs, t); } };
    }
  );

  /* ---------- Scene 2: functional causal model ---------- */
  step(
    "The functional causal model: E = φ(C) + N_E with independent noises. Causal sufficiency, mechanism independence, and the additive noise structure are the three assumptions.",
    "Scene 2 - Functional causal model: E = φ(C) + N_E, C ⊥ N_E",
    function (g) {
      var gC = S("g", {}, g), gE = S("g", {}, g);
      var gA = S("g", {}, g), gN = S("g", {}, g), gK = S("g", {}, g);
      S("circle", { cx: 300, cy: 255, r: 36, fill: "#131a22", stroke: C.teal, "stroke-width": 2.5 }, gC);
      TX(gC, 300, 264, "C", { "font-size": 24, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      TX(gC, 300, 318, "cause", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      S("circle", { cx: 620, cy: 255, r: 36, fill: "#131a22", stroke: C.orange, "stroke-width": 2.5 }, gE);
      TX(gE, 620, 264, "E", { "font-size": 24, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      TX(gE, 620, 318, "effect", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      arrow(gA, 340, 255, 578, 255, C.red);
      TX(gA, 460, 238, "φ", { "font-size": 24, "font-weight": 800, "text-anchor": "middle", fill: C.red });
      TX(gN, 300, 145, "N_C", { "font-size": 18, "font-weight": 700, "text-anchor": "middle", fill: C.blue });
      arrow(gN, 300, 158, 300, 212, C.blue, "5 5");
      TX(gN, 620, 145, "N_E", { "font-size": 18, "font-weight": 700, "text-anchor": "middle", fill: C.blue });
      arrow(gN, 620, 158, 620, 212, C.blue, "5 5");
      TX(gN, 460, 185, "C ⊥ N_E", { "font-size": 16, "text-anchor": "middle", fill: C.blue });
      function chip(x, title, l1, l2) {
        S("rect", { x: x, y: 375, width: 280, height: 90, rx: 10, fill: "#131a22", stroke: C.line }, gK);
        TX(gK, x + 16, 403, title, { "font-size": 15, "font-weight": 700, fill: C.teal });
        TX(gK, x + 16, 428, l1, { "font-size": 13.5, fill: C.sub });
        TX(gK, x + 16, 448, l2, { "font-size": 13.5, fill: C.sub });
      }
      chip(40, "Causal sufficiency", "no hidden common cause;", "the model explains everything");
      chip(340, "Mechanism independence", "P(E | C) says nothing", "about the input P(C)");
      chip(640, "Additive noise model", "E = φ(C) + N_E", "noise independent of C");
      var gs = [gC, gE, gA, gN, gK];
      return { update: function (t) { fade(gs, t); } };
    }
  );  /* ---------- Scene 3: causal vs anticausal - what helps ---------- */
  step(
    "If X causes Y, covariate shift is harmless and SSL is pointless. If Y causes X, unlabeled inputs still teach the posterior - and extra labeled data helps by deconvolution.",
    "Scene 3 - Which tasks are easy depends on the arrow",
    function (g) {
      var gH = S("g", {}, g);
      TX(gH, 255, 148, "Causal: X → Y", { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(gH, 705, 148, "Anticausal: Y → X", { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: C.red });
      S("line", { x1: 60, y1: 164, x2: 450, y2: 164, stroke: C.teal, "stroke-width": 1.5 }, gH);
      S("line", { x1: 510, y1: 164, x2: 900, y2: 164, stroke: C.red, "stroke-width": 1.5 }, gH);
      S("line", { x1: 480, y1: 120, x2: 480, y2: 450, stroke: C.line, "stroke-width": 1 }, gH);
      function row(g, x, y, bold, sub, mark, col) {
        TX(g, x, y, bold, { "font-size": 15.5, "font-weight": 700, fill: C.ink });
        TX(g, x, y + 24, sub, { "font-size": 14, fill: C.sub });
        TX(g, x + 385, y, mark, { "font-size": 18, "font-weight": 800, "text-anchor": "end", fill: col });
      }
      var gL1 = S("g", {}, g), gL2 = S("g", {}, g), gL3 = S("g", {}, g);
      row(gL1, 70, 210, "Input shift P′(X) ≠ P(X)", "conditional P(Y | X) unchanged - safe", "✓", C.teal);
      row(gL2, 70, 290, "Unlabeled inputs X ~ P(X)", "P(X) carries nothing about P(Y | X)", "✗", C.red);
      row(gL3, 70, 370, "Extra outputs y ~ P(Y)", "convolution can be inverted - more data", "✓", C.teal);
      var gR1 = S("g", {}, g), gR2 = S("g", {}, g), gR3 = S("g", {}, g);
      row(gR1, 520, 210, "Prior shift P′(Y) ≠ P(Y)", "P(X | Y) unchanged - Bayes still valid", "✓", C.teal);
      row(gR2, 520, 290, "Unlabeled inputs X", "posterior P(Y | X) depends on P(Y)", "✓", C.teal);
      row(gR3, 520, 370, "Confounding by a third variable", "breaks both directions - detectable", "?", C.violet);
      var gs = [gH, gL1, gL2, gL3, gR1, gR2, gR3];
      return { update: function (t) { fade(gs, t * 2.2); } };
    }
  );

  /* ---------- Scene 4: anticausal digits + Bayes ---------- */
  step(
    "Digits: the class Y causes the digit X. The conditional E(X | Y) is linear; the inverted E(Y | X) is S-shaped and depends on the class prior P(Y) - Bayes recovers it.",
    "Scene 4 - Anticausal regression: invert with Bayes",
    function (g) {
      var gL = S("g", {}, g), gR = S("g", {}, g);
      var gA = S("g", {}, g), gB = S("g", {}, g);
      TX(gL, 200, 132, "E(X | Y) - straight line", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      S("line", { x1: 100, y1: 320, x2: 310, y2: 320, stroke: C.dim, "stroke-width": 1.5 }, gL);
      S("line", { x1: 100, y1: 320, x2: 100, y2: 160, stroke: C.dim, "stroke-width": 1.5 }, gL);
      TX(gL, 300, 344, "Y", { "font-size": 14, fill: C.sub });
      TX(gL, 76, 172, "X", { "font-size": 14, fill: C.sub });
      S("line", { x1: 112, y1: 308, x2: 292, y2: 178, stroke: C.teal, "stroke-width": 3 }, gL);
      var dots = [[140, 268], [165, 275], [190, 232], [215, 240], [240, 210], [262, 196], [150, 250], [230, 250]];
      for (var i = 0; i < dots.length; i++) {
        S("circle", { cx: dots[i][0], cy: dots[i][1], r: 3.5, fill: C.slate }, gL);
      }
      TX(gR, 700, 132, "E(Y | X) - S-shaped", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      S("line", { x1: 600, y1: 320, x2: 810, y2: 320, stroke: C.dim, "stroke-width": 1.5 }, gR);
      S("line", { x1: 600, y1: 320, x2: 600, y2: 160, stroke: C.dim, "stroke-width": 1.5 }, gR);
      TX(gR, 800, 344, "X", { "font-size": 14, fill: C.sub });
      TX(gR, 576, 172, "Y", { "font-size": 14, fill: C.sub });
      S("polyline", { points: "612,306 650,300 676,272 698,228 718,198 748,184 796,178", fill: "none", stroke: C.orange, "stroke-width": 3 }, gR);
      TX(gR, 700, 368, "shape depends on the prior P(Y)", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      arrow(gA, 340, 240, 560, 240, C.blue, "6 5");
      TX(gA, 450, 222, "Bayes", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.blue });
      S("rect", { x: 230, y: 400, width: 500, height: 72, rx: 12, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, gB);
      TX(gB, 480, 432, "P(Y | X) = P(X | Y) · P(Y) / P(X)", { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      TX(gB, 480, 458, "the anticausal conditional can be inverted", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var gs = [gL, gR, gA, gB];
      return { update: function (t) { fade(gs, t); } };
    }
  );  /* ---------- Scene 5: four repair modules ---------- */
  step(
    "Four repair modules: invert injective conditionals, localize distribution change via Fourier zeros, estimate causal conditionals by deconvolution, and conditional ANM across datasets.",
    "Scene 5 - Four ways to exploit the causal arrow",
    function (g) {
      function box(g, x, y, title, l1, l2) {
        S("rect", { x: x, y: y, width: 420, height: 108, rx: 12, fill: "#131a22", stroke: C.line }, g);
        TX(g, x + 20, y + 34, title, { "font-size": 16, "font-weight": 700, fill: C.teal });
        TX(g, x + 20, y + 62, l1, { "font-size": 14, fill: C.sub });
        TX(g, x + 20, y + 84, l2, { "font-size": 14, fill: C.sub });
      }
      var g1 = S("g", {}, g), g2 = S("g", {}, g), g3 = S("g", {}, g), g4 = S("g", {}, g);
      box(g1, 50, 130, "1 · Invert the conditional",
        "if P(Y | X) is injective, the anticausal", "predictor can be inverted back");
      box(g2, 490, 130, "2 · Localize the shift",
        "Fourier zeros tell which components of", "the distributions changed");
      box(g3, 50, 262, "3 · Estimate causal conditionals",
        "deconvolve shifted data to recover P(N_E),", "then rebuild P(E | C)");
      box(g4, 490, 262, "4 · Conditional ANM",
        "share φ across datasets; the noise stays", "independent within each dataset");
      var gB = S("g", {}, g);
      TX(gB, 480, 435, "Only anticausal tasks can be repaired - the arrow decides which.", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      var gs = [g1, g2, g3, g4, gB];
      return { update: function (t) { fade(gs, clamp(t * 1.1, 0, 1)); } };
    }
  );

  /* ---------- Scene 6: headline - SSL follows the arrow ---------- */
  step(
    "Headline: semi-supervised regression improves RMSE on all 7 anticausal tasks (Wilcoxon p = 0.0156) but not on 9 causal ones (p = 0.6523).",
    "Scene 6 - Meta-analysis: SSL helps only when Y → X",
    function (g) {
      var gL = S("g", {}, g), gR = S("g", {}, g), gA = S("g", {}, g), gC = S("g", {}, g);
      TX(gL, 250, 150, "Anticausal - 7 datasets", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      for (var i = 0; i < 7; i++) {
        S("circle", { cx: 115 + i * 45, cy: 182, r: 9, fill: C.teal }, gL);
        TX(gL, 115 + i * 45, 210, "↓", { "font-size": 15, "text-anchor": "middle", fill: C.teal });
      }
      TX(gR, 710, 150, "Causal - 9 datasets", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      for (var j = 0; j < 9; j++) {
        S("circle", { cx: 560 + j * 38, cy: 182, r: 9, fill: C.slate }, gR);
        TX(gR, 560 + j * 38, 210, "=", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      }
      S("rect", { x: 60, y: 238, width: 380, height: 118, rx: 12, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, gC);
      TX(gC, 250, 272, "SSL reduces RMSE", { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(gC, 250, 302, "Wilcoxon rejects the null", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(gC, 250, 326, "(one-sided, 5% level)", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      S("rect", { x: 520, y: 238, width: 380, height: 118, rx: 12, fill: "#131a22", stroke: C.slate, "stroke-width": 1.5 }, gC);
      TX(gC, 710, 272, "no significant change", { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.sub });
      TX(gC, 710, 302, "Wilcoxon does not reject", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(gC, 710, 326, "(SSL is pointless causally)", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      arrow(gA, 448, 297, 512, 297, C.orange, "6 5");
      var counters = makeCounters(g, [
        { x: 250, c: C.teal, label: "Wilcoxon p - anticausal (SSR)" },
        { x: 710, c: C.orange, label: "Wilcoxon p - causal (SSR)" }
      ]);
      var gs = [gL, gR, gC, gA];
      return {
        update: function (t) {
          fade(gs, clamp(t * 1.15, 0, 1));
          var e = ease(clamp((t - 0.55) / 0.35, 0, 1));
          counters.set([(0.0156 * e).toFixed(4), (0.6523 * e).toFixed(4)]);
        }
      };
    }
  );  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "On Causal and Anticausal Learning", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Schölkopf et al., ICML 2012 - the causal arrow decides which learning tasks are easy", { "font-size": 16, fill: C.sub });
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
