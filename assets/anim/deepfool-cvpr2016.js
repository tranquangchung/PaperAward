/* deepfool-cvpr2016.js — animation for "DeepFool: a Simple and Accurate
   Method to Fool Deep Neural Networks" — Moosavi-Dezfooli, Fawzi, Frossard —
   CVPR 2016. 5 scenes: minimal perturbation -> linear projection ->
   iterative linearization -> multiclass facets -> Table 1 headline. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }
  function strip(g, y, txt, color) {
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, fill: "#151c25", rx: 6, stroke: color || C.line }, g);
  }
  function dot(g, x, y, r, color, label, lx, ly) {
    S("circle", { cx: x, cy: y, r: r, fill: color, stroke: C.bg, "stroke-width": 1.5 }, g);
    TX(g, lx, ly, label, { "font-size": 14, "font-weight": 700, fill: color, "text-anchor": "middle" });
  }

  /* ============ Scene 1: the minimal perturbation problem ============ */
  step("The shortest push that flips a label", "Adversarial examples are not magic - they are the closest point of another decision region.", function (g) {
    card(g, 45, 126, 500, 150, C.teal);
    TX(g, 60, 152, "THE MINIMAL PERTURBATION", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 2 });
    TX(g, 295, 195, "Δ(x; k̂)  =  min ‖r‖₂   s.t.  k̂(x + r) ≠ k̂(x)", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 295, 232, "the shortest step, in pixel space, that changes the label", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    card(g, 45, 296, 500, 140, C.line);
    TX(g, 60, 322, "FGM'S COMPROMISE", { "font-size": 11, "font-weight": 700, fill: C.red, "letter-spacing": 2 });
    TX(g, 295, 352, "one budget ε must fool every image", { "font-size": 14.5, fill: C.ink, "text-anchor": "middle" });
    TX(g, 295, 380, "→ wasteful on easy images, sometimes too big on hard ones", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 295, 410, "DeepFool adapts direction and size per image", { "font-size": 13, "font-weight": 600, fill: C.teal, "text-anchor": "middle" });
    var rows = [
      { y: 126, c: C.line,  t: "ORIGINAL",  m: "input x  →  “whale”", s: "clean image, correct label" },
      { y: 231, c: C.teal,  t: "DEEPFOOL",  m: "x + r̂  →  “turtle”",  s: "‖r̂‖ minimal · noise you can barely see" },
      { y: 336, c: C.red,   t: "FGM",       m: "x + ε·sign(∇J)  →  “turtle”", s: "fixed budget ε · visible striped noise" }
    ];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      card(g, 565, r.y, 350, 95, r.c);
      TX(g, 580, r.y + 24, r.t, { "font-size": 11, "font-weight": 700, fill: r.c === C.line ? C.sub : r.c, "letter-spacing": 2 });
      TX(g, 740, r.y + 52, r.m, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 740, r.y + 78, r.s, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    }
    strip(g, 462, "Same flip - whale to turtle - but only DeepFool's perturbation stays near the true boundary distance", C.line);
  });
  /* ============ Scene 2: linear binary - one exact projection ============ */
  step("Linear? One projection, exact", "For a linear classifier the minimal perturbation is a single perpendicular drop onto f = 0.", function (g) {
    card(g, 45, 126, 520, 310, C.line);
    S("text", { x: 80, y: 170, "font-size": 12, fill: C.dim }, g).textContent = "class  +1";
    S("text", { x: 80, y: 410, "font-size": 12, fill: C.dim }, g).textContent = "class  −1";
    S("line", { x1: 80, y1: 350, x2: 530, y2: 350, stroke: C.ink, "stroke-width": 2 }, g);
    TX(g, 535, 345, "F", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "end" });
    TX(g, 535, 368, "f(x) = 0", { "font-size": 12, fill: C.sub, "text-anchor": "end" });
    S("line", { x1: 300, y1: 212, x2: 300, y2: 340, stroke: C.teal, "stroke-width": 2.5 }, g);
    arrowHead(300, 344, "d", C.teal, g);
    TX(g, 312, 285, "r*", { "font-size": 15, "font-weight": 700, fill: C.teal });
    TX(g, 288, 285, "d(x₀; f)", { "font-size": 13, fill: C.sub, "text-anchor": "end" });
    dot(g, 300, 205, 6, C.teal, "x₀", 322, 196);
    S("line", { x1: 460, y1: 350, x2: 460, y2: 405, stroke: C.purple, "stroke-width": 2 }, g);
    arrowHead(460, 408, "d", C.purple, g);
    TX(g, 472, 385, "w (normal)", { "font-size": 12.5, fill: C.purple });
    card(g, 585, 126, 330, 310, C.teal);
    TX(g, 600, 152, "LINEAR BINARY — EXACT", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 2 });
    TX(g, 750, 200, "r*(x₀) = − f(x₀)/‖w‖₂² · w", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var rows2 = [
      "f(x) = w·x + b  is the score function",
      "F = {x : f(x) = 0} is the boundary",
      "f(x₀)/‖w‖₂ = distance from x₀ to F",
      "one step lands exactly on F — no iteration,",
      "no budget ε, no tuning"
    ];
    for (var i = 0; i < rows2.length; i++) {
      TX(g, 600, 246 + i * 34, rows2[i], { "font-size": 13.5, fill: i === rows2.length - 1 ? C.teal : C.sub });
    }
    strip(g, 462, "The closed form behind everything: project perpendicularly onto the local decision hyperplane", C.line);
  });

  /* ============ Scene 3: nonlinear - project, re-linearize, repeat ============ */
  step("Nonlinear? Project, re-linearize, repeat", "Newton on f(x) = 0: each step re-aims at the local boundary — fewer than 3 iterations.", function (g) {
    card(g, 45, 126, 520, 310, C.line);
    S("path", { d: "M 100 185 Q 300 260 520 390", fill: "none", stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "7 5" }, g);
    TX(g, 470, 420, "true boundary  f(x) = 0", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
    S("line", { x1: 100, y1: 143, x2: 185, y2: 181, stroke: C.teal, "stroke-width": 2 }, g);
    S("line", { x1: 195, y1: 213, x2: 280, y2: 251, stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 192, 172, "tangent at x₀", { "font-size": 11.5, fill: C.teal });
    dot(g, 142, 163, 6, C.teal, "x₀", 118, 181);
    dot(g, 238, 231, 6, C.orange, "x₁", 212, 252);
    dot(g, 362, 312, 6, C.red, "x₂ (flipped ✓)", 330, 340);
    S("line", { x1: 148, y1: 171, x2: 226, y2: 221, stroke: C.ink, "stroke-width": 2 }, g);
    arrowHead(230, 224, "r", C.ink, g);
    S("line", { x1: 244, y1: 239, x2: 352, y2: 302, stroke: C.ink, "stroke-width": 2 }, g);
    arrowHead(356, 305, "r", C.ink, g);
    TX(g, 175, 210, "r₀", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 318, 257, "r₁", { "font-size": 13, "font-weight": 700, fill: C.ink });
    card(g, 585, 126, 330, 310, C.line);
    TX(g, 600, 152, "ALGORITHM 1 — BINARY", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 2 });
    TX(g, 750, 196, "rᵢ = − f(xᵢ)/‖∇f(xᵢ)‖₂² · ∇f(xᵢ)", { "font-size": 15.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 750, 224, "xᵢ₊₁ = xᵢ + rᵢ", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    var rows3 = [
      "Newton view: solve f(x) = 0 locally",
      "equivalently: gradient descent, adaptive step",
      "or a sequential-quadratic-programming step",
      "converges in fewer than 3 iterations"
    ];
    for (var j = 0; j < rows3.length; j++) {
      TX(g, 600, 268 + j * 30, rows3[j], { "font-size": 13, fill: j === 3 ? C.teal : C.sub });
    }
    card(g, 600, 384, 300, 40, C.teal);
    TX(g, 750, 410, "final:  r̂ ← (1 + η) · r,   η = 0.02", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    strip(g, 462, "Re-read the gradient after every step: the path hugs the curved boundary instead of charging in one direction", C.line);
  });
  /* ============ Scene 4: multiclass - exit through the nearest facet ============ */
  step("Many classes: pick the nearest facet", "One-vs-all: the region is a polyhedron; exit through the supporting hyperplane that is closest.", function (g) {
    card(g, 45, 126, 520, 310, C.line);
    S("polygon", { points: "150,380 300,160 450,330", fill: C.teal, "fill-opacity": 0.07, stroke: "none" }, g);
    S("line", { x1: 120, y1: 424, x2: 180, y2: 336, stroke: C.ink, "stroke-width": 2 }, g);
    S("line", { x1: 150, y1: 380, x2: 300, y2: 160, stroke: C.ink, "stroke-width": 2 }, g);
    S("line", { x1: 286, y1: 140, x2: 330, y2: 204, stroke: C.ink, "stroke-width": 2 }, g);
    S("line", { x1: 300, y1: 160, x2: 450, y2: 330, stroke: C.ink, "stroke-width": 2 }, g);
    S("line", { x1: 420, y1: 286, x2: 480, y2: 374, stroke: C.ink, "stroke-width": 2 }, g);
    S("line", { x1: 108, y1: 396, x2: 492, y2: 316, stroke: C.ink, "stroke-width": 2 }, g);
    TX(g, 190, 250, "F₁", { "font-size": 13, "font-weight": 700, fill: C.sub });
    TX(g, 408, 232, "F₂", { "font-size": 13, "font-weight": 700, fill: C.sub });
    TX(g, 122, 356, "F₃", { "font-size": 13, "font-weight": 700, fill: C.sub });
    dot(g, 300, 290, 6, C.teal, "x₀", 280, 284);
    S("line", { x1: 303, y1: 298, x2: 308, y2: 344, stroke: C.orange, "stroke-width": 2.5 }, g);
    arrowHead(309, 349, "d", C.orange, g);
    TX(g, 320, 328, "r*", { "font-size": 14, "font-weight": 700, fill: C.orange });
    TX(g, 305, 418, "exit through nearest facet", { "font-size": 12, fill: C.sub });
    TX(g, 246, 262, "class k̂ region  P", { "font-size": 12, fill: C.teal });
    card(g, 585, 126, 330, 310, C.line);
    TX(g, 600, 152, "ONE-vs-ALL (ALGORITHM 2)", { "font-size": 11, "font-weight": 700, fill: C.purple, "letter-spacing": 2 });
    TX(g, 750, 196, "l̂ = argminₖ |fₖ − f_k̂| ⁄ ‖wₖ − w_k̂‖₂", { "font-size": 15.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var rows4 = [
      "predicted class k̂ owns the polyhedron P",
      "facets of P = pairwise boundaries Fₖ",
      "pick the rival with the closest hyperplane",
      "project onto it — Eq. (3) again",
      "deep nets: rebuild linearized P̃ each step"
    ];
    for (var i = 0; i < rows4.length; i++) {
      TX(g, 600, 240 + i * 32, rows4[i], { "font-size": 13, fill: i === 4 ? C.teal : C.sub });
    }
    strip(g, 462, "Multiclass DeepFool always flips to the nearest class in linearized distance - not a label you choose", C.line);
  });

  /* ============ Scene 5: headline - Table 1 and the defense result ============ */
  step("5–10× smaller, and it trains a better net", "Minimal perturbations beat FGM everywhere — and fine-tuning on them actually adds robustness.", function (g) {
    card(g, 45, 126, 520, 310, C.line);
    S("rect", { x: 62, y: 138, width: 12, height: 12, fill: C.teal }, g);
    TX(g, 80, 148, "DeepFool", { "font-size": 12, fill: C.sub });
    S("rect", { x: 170, y: 138, width: 12, height: 12, fill: C.red }, g);
    TX(g, 188, 148, "FGM (smallest successful ε)", { "font-size": 12, fill: C.sub });
    var groups = [
      { name: "LeNet · MNIST        (5× smaller)",  y: 172, df: 265.6, dfT: "2.0×10⁻¹", fg: 332.5, fgT: "1.0" },
      { name: "NIN · CIFAR-10       (5× smaller)",  y: 250, df: 177.4, dfT: "2.3×10⁻²", fg: 244.5, fgT: "1.2×10⁻¹" },
      { name: "GoogLeNet · ImageNet (25× smaller)", y: 328, df: 74.0,  dfT: "1.9×10⁻³", fg: 206.9, fgT: "4.7×10⁻²" }
    ];
    for (var i = 0; i < groups.length; i++) {
      var gr = groups[i];
      TX(g, 55, gr.y - 6, gr.name, { "font-size": 12, "font-weight": 600, fill: C.ink });
      S("rect", { x: 170, y: gr.y, width: gr.df, height: 13, fill: C.teal, rx: 2 }, g);
      TX(g, 170 + gr.df + 8, gr.y + 11, gr.dfT, { "font-size": 12, "font-weight": 700, fill: C.teal });
      S("rect", { x: 170, y: gr.y + 20, width: gr.fg, height: 13, fill: C.red, rx: 2 }, g);
      TX(g, 170 + gr.fg + 8, gr.y + 31, gr.fgT, { "font-size": 12, "font-weight": 700, fill: C.red });
    }
    TX(g, 305, 424, "ρ̂adv on a log scale — smaller = cheaper to fool (Table 1)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    card(g, 585, 126, 330, 118, C.teal);
    TX(g, 600, 152, "FINE-TUNE ON DEEPFOOL ✓", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 2 });
    TX(g, 750, 196, "+50% robustness", { "font-size": 24, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(g, 750, 226, "MNIST; NIN gains +40% after 5 extra epochs", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    card(g, 585, 258, 330, 118, C.red);
    TX(g, 600, 284, "FINE-TUNE ON FGM ✗", { "font-size": 11, "font-weight": 700, fill: C.red, "letter-spacing": 2 });
    TX(g, 750, 328, "robustness DROPS", { "font-size": 21, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
    TX(g, 750, 358, "the wrong attack exaggerates “progress”", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    card(g, 585, 390, 330, 46, C.line);
    TX(g, 750, 419, "no budget ε  ·  < 3 iterations  ·  10–220 ms CPU", { "font-size": 13, "font-weight": 600, fill: C.sub, "text-anchor": "middle" });
    strip(g, 462, "GoogLeNet on ImageNet needs only a 1.9×10⁻³ relative push - about one thousandth of the image", C.line);
  });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "DeepFool: a simple and accurate method to fool deep neural networks", { "font-size": 20, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Moosavi-Dezfooli et al. — CVPR 2016 — minimal perturbation to fool: 5-10x smaller than FGM", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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