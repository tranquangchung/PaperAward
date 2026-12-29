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
/* SAG scenes 1-2 */
step("Two families of optimizers, one 60-year trade-off between cost and speed",
     "FG: linear rate but n gradients per step. SG: one gradient per step but stuck at O(1/k)",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g), gN = S("g", {}, g);
  /* left: FG */
  TX(gL, 70, 140, "Full gradient (FG)", { "font-size": 17, fill: C.red, "font-weight": 700 });
  S("rect", { x: 60, y: 155, width: 390, height: 200, fill: C.slate, "fill-opacity": 0.22, rx: 10, stroke: C.line }, gL);
  S("line", { x1: 100, y1: 320, x2: 420, y2: 320, stroke: C.line, "stroke-width": 1.2 }, gL);
  S("line", { x1: 100, y1: 180, x2: 100, y2: 320, stroke: C.line, "stroke-width": 1.2 }, gL);
  S("path", { d: "M100 195 L420 300", stroke: C.red, "stroke-width": 3, fill: "none" }, gL);
  TX(gL, 112, 195, "log error", { "font-size": 12, fill: C.dim });
  TX(gL, 300, 210, "linear:", { "font-size": 14, fill: C.red });
  TX(gL, 300, 228, "cut by fixed fraction", { "font-size": 12, fill: C.dim });
  TX(gL, 70, 385, "cost: n gradients per step", { "font-size": 14, fill: C.sub });
  TX(gL, 70, 407, "(one pass over the data)", { "font-size": 12, fill: C.dim });
  /* right: SG */
  TX(gR, 530, 140, "Stochastic gradient (SG)", { "font-size": 17, fill: C.blue, "font-weight": 700 });
  S("rect", { x: 520, y: 155, width: 390, height: 200, fill: C.slate, "fill-opacity": 0.22, rx: 10, stroke: C.line }, gR);
  S("line", { x1: 560, y1: 320, x2: 880, y2: 320, stroke: C.line, "stroke-width": 1.2 }, gR);
  S("line", { x1: 560, y1: 180, x2: 560, y2: 320, stroke: C.line, "stroke-width": 1.2 }, gR);
  S("path", { d: "M560 190 C620 230, 700 275, 880 300", stroke: C.blue, "stroke-width": 3, fill: "none" }, gR);
  TX(gR, 700, 210, "O(1/k):", { "font-size": 14, fill: C.blue });
  TX(gR, 700, 228, "fast at first, then stalls", { "font-size": 12, fill: C.dim });
  TX(gR, 530, 385, "cost: 1 gradient per step", { "font-size": 14, fill: C.sub });
  TX(gR, 530, 407, "(noise never goes away)", { "font-size": 12, fill: C.dim });
  /* question */
  TX(gN, 60, 452, "SAG's question: can a 1-gradient iteration converge linearly on a finite sum?", { "font-size": 16, fill: C.teal, "font-weight": 700 });
  return { update: function (t) { fade([gL, gR, gN], clamp(t * 1.6, 0, 1)); } };
});

step("The fix is memory: store the last gradient of every example, refresh one per step",
     "Sample i_k, overwrite row y_i_k, average all n rows: the step costs one gradient evaluation",
     function (g) {
  var gT = S("g", {}, g), gF = S("g", {}, g), gN = S("g", {}, g);
  /* memory table */
  TX(gT, 70, 135, "gradient memory  y[1..n]", { "font-size": 16, fill: C.ink, "font-weight": 700 });
  var rows = ["y1  (stored)", "y2  (stored)", "y3  = f'3(x_k)  fresh", "y4  (stored)", "y5  (stored)", "..."];
  for (var i = 0; i < rows.length; i++) {
    var y = 150 + i * 40;
    var hot = i === 2;
    S("rect", { x: 70, y: y, width: 330, height: 32, fill: hot ? C.teal : C.slate, "fill-opacity": hot ? 0.4 : 0.25, rx: 6, stroke: hot ? C.teal : C.line }, gT);
    TX(gT, 85, y + 21, rows[i], { "font-size": 14, fill: hot ? C.teal : C.sub, "font-weight": hot ? 700 : 400 });
  }
  /* flow */
  TX(gF, 480, 150, "1. sample i_k uniformly", { "font-size": 15, fill: C.ink });
  arrow(gF, 480, 162, 480, 186, C.line);
  TX(gF, 480, 208, "2. compute f'_i_k(x_k)", { "font-size": 15, fill: C.ink });
  arrow(gF, 480, 220, 480, 244, C.line);
  TX(gF, 480, 266, "3. overwrite row y_i_k only", { "font-size": 15, fill: C.teal });
  arrow(gF, 480, 278, 480, 302, C.line);
  TX(gF, 480, 324, "4. step on mean of all rows", { "font-size": 15, fill: C.ink });
  S("rect", { x: 470, y: 336, width: 420, height: 44, fill: C.slate, "fill-opacity": 0.25, rx: 8, stroke: C.line }, gF);
  TX(gF, 485, 363, "x_new = x_old - alpha_k * (1/n) * sum y_i", { "font-size": 15, fill: C.sub });
  TX(gN, 70, 440, "staleness <= one refresh per example; iteration cost stays O(1), independent of n", { "font-size": 15, fill: C.sub });
  TX(gN, 70, 466, "vs Blatt et al.'s IAG: same iteration, cyclic index - provable only for quadratics", { "font-size": 13, fill: C.dim });
  return { update: function (t) { fade([gT, gF, gN], clamp(t * 1.6, 0, 1)); } };
});/* SAG scenes 3-4 */
step("Why averaging stored gradients escapes the O(1/k) wall",
     "The finite-sum structure lets SAG reuse information the unbiased-oracle lower bound forbids",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g), gN = S("g", {}, g);
  /* left: SG noisy step */
  TX(gL, 70, 140, "SG step: one raw gradient", { "font-size": 16, fill: C.blue, "font-weight": 700 });
  S("rect", { x: 60, y: 155, width: 390, height: 190, fill: C.slate, "fill-opacity": 0.22, rx: 10, stroke: C.line }, gL);
  S("line", { x1: 255, y1: 180, x2: 255, y2: 320, stroke: C.line, "stroke-width": 1.2 }, gL);
  TX(gL, 262, 190, "true gradient g'(x)", { "font-size": 12, fill: C.dim });
  var dots = [[120, 210], [330, 240], [150, 290], [350, 300], [180, 250]];
  for (var i = 0; i < dots.length; i++) S("circle", { cx: dots[i][0], cy: dots[i][1], r: 4, fill: C.blue, "fill-opacity": 0.7 }, gL);
  arrow(gL, 255, 260, 140, 215, C.blue);
  TX(gL, 90, 200, "noisy estimate", { "font-size": 13, fill: C.blue });
  TX(gL, 70, 372, "lower bound: any unbiased-oracle method is O(1/k)", { "font-size": 13, fill: C.dim });
  /* right: SAG averaged step */
  TX(gR, 530, 140, "SAG step: average of stored rows", { "font-size": 16, fill: C.teal, "font-weight": 700 });
  S("rect", { x: 520, y: 155, width: 390, height: 190, fill: C.slate, "fill-opacity": 0.22, rx: 10, stroke: C.line }, gR);
  S("line", { x1: 715, y1: 180, x2: 715, y2: 320, stroke: C.line, "stroke-width": 1.2 }, gR);
  TX(gR, 722, 190, "true gradient g'(x)", { "font-size": 12, fill: C.dim });
  var dots2 = [[690, 250], [700, 262], [680, 258], [705, 245], [695, 270]];
  for (i = 0; i < dots2.length; i++) S("circle", { cx: dots2[i][0], cy: dots2[i][1], r: 4, fill: C.teal, "fill-opacity": 0.8 }, gR);
  arrow(gR, 715, 260, 700, 255, C.teal);
  TX(gR, 738, 230, "mean sits on the truth:", { "font-size": 13, fill: C.teal });
  TX(gR, 738, 248, "stale rows cancel noise", { "font-size": 13, fill: C.teal });
  TX(gR, 530, 372, "SAG sees the same finite set again and again:", { "font-size": 13, fill: C.dim });
  TX(gR, 530, 390, "stored gradients are extra information, not noise", { "font-size": 13, fill: C.dim });
  TX(gN, 60, 448, "Proposition 1: E||x_k - x*||^2 <= (1 - mu/(8Ln))^k [3||x_0 - x*||^2 + 9 sigma^2/(4L^2)]", { "font-size": 14, fill: C.ink });
  TX(gN, 60, 472, "constant step alpha = 1/(2nL): linear convergence at SG iteration cost", { "font-size": 13, fill: C.dim });
  return { update: function (t) { fade([gL, gR, gN], clamp(t * 1.6, 0, 1)); } };
});

step("With enough examples the rate forgets the condition number",
     "Proposition 2: for n >= 8L/mu the contraction per pass is exp(-1/8), independent of L and mu",
     function (g) {
  var gB = S("g", {}, g), gN = S("g", {}, g);
  TX(gB, 70, 135, "contraction factor per pass  (n = 100000, L = 100, mu = 0.01)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
  var rows = [
    ["Full gradient FG", 0.9996, C.red],
    ["Accelerated FG", 0.99, C.orange],
    ["black-box 1st-order bound", 0.9608, C.dim],
    ["SAG (n iterations = 1 pass)", 0.8825, C.teal]
  ];
  for (var i = 0; i < rows.length; i++) {
    var y = 165 + i * 62;
    TX(gB, 70, y, rows[i][0], { "font-size": 14, fill: rows[i][2] });
    S("rect", { x: 380, y: y - 14, width: Math.max(6, (1 - rows[i][1]) * 800), height: 20, fill: rows[i][2], "fill-opacity": 0.75, rx: 4 }, gB);
    TX(gB, 380 + Math.max(6, (1 - rows[i][1]) * 800) + 12, y + 2, String(rows[i][1]), { "font-size": 15, fill: C.ink, "font-weight": 700 });
  }
  TX(gB, 70, 425, "shorter bar = more contraction per pass; SAG beats every first-order benchmark", { "font-size": 14, fill: C.sub });
  TX(gN, 70, 455, "and (1 - 1/(8n))^n <= exp(-1/8) for any n: every pass multiplies excess cost by ~0.88", { "font-size": 14, fill: C.teal });
  TX(gN, 70, 478, "larger step 1/(2n*mu) allowed; IAG with the same step would diverge", { "font-size": 13, fill: C.dim });
  return { update: function (t) { fade([gB, gN], clamp(t * 1.6, 0, 1)); } };
});/* SAG scenes 5-6 */
step("On protein, SAG is a straight log-scale line while everyone else bends",
     "Figure 1 (left): training excess cost vs effective passes, l2-regularized logistic regression",
     function (g) {
  var gAx = S("g", {}, g), gC = S("g", {}, g), gN = S("g", {}, g);
  var ox = 120, oy = 120, w = 430, h = 280; /* log y: 1e0 top .. 1e-5 bottom */
  S("line", { x1: ox, y1: oy + h, x2: ox + w, y2: oy + h, stroke: C.line, "stroke-width": 1.5 }, gAx);
  S("line", { x1: ox, y1: oy, x2: ox, y2: oy + h, stroke: C.line, "stroke-width": 1.5 }, gAx);
  for (var e = 0; e <= 4; e++) {
    var yy = oy + (e / 4) * h;
    TX(gAx, ox - 46, yy + 4, "1e-" + e, { "font-size": 11, fill: C.dim });
    S("line", { x1: ox, y1: yy, x2: ox + w, y2: yy, stroke: C.line, "stroke-opacity": 0.3 }, gAx);
  }
  for (var p = 0; p <= 25; p += 5) TX(gAx, ox + (p / 25) * w - 6, oy + h + 18, String(p), { "font-size": 11, fill: C.dim });
  TX(gAx, ox + w - 90, oy + h + 36, "effective passes", { "font-size": 12, fill: C.dim });
  /* curves: y = 10^(-e) mapped */
  function pathFor(pts, col, dash) {
    var d = "";
    for (var i = 0; i < pts.length; i++) {
      var X = ox + (pts[i][0] / 25) * w, Y = Math.min(oy + (pts[i][1] / 4) * h, oy + h);
      d += (i ? " L" : "M") + X + " " + Y;
    }
    S("path", { d: d, stroke: col, "stroke-width": 3, fill: "none", "stroke-dasharray": dash || "none" }, gC);
  }
  pathFor([[0, 0], [2.5, 1], [5, 2], [7.5, 3], [10, 4]], C.teal);
  pathFor([[0, 0], [5, 1.3], [10, 2.6], [15, 3.6], [20, 3.85], [25, 4]], C.violet, "7 5");
  pathFor([[0, 0], [6, 0.5], [12, 0.9], [18, 1.2], [25, 1.5]], C.red);
  pathFor([[0, 0], [3, 1.0], [6, 1.6], [10, 1.9], [16, 2.0], [25, 2.1]], C.blue, "4 4");
  /* legend */
  var lg = [["SAG-LS", C.teal, ""], ["SAG-C", C.violet, "7 5"], ["Steepest (FG)", C.red, ""], ["pegasos (SG)", C.blue, "4 4"]];
  for (var i = 0; i < lg.length; i++) {
    var ly = oy + 8 + i * 22;
    S("line", { x1: ox + w - 150, y1: ly, x2: ox + w - 120, y2: ly, stroke: lg[i][1], "stroke-width": 3, "stroke-dasharray": lg[i][2] || "none" }, gN);
    TX(gN, ox + w - 112, ly + 4, lg[i][0], { "font-size": 12, fill: C.sub });
  }
  TX(gN, 620, 150, "reading the plot:", { "font-size": 15, fill: C.ink, "font-weight": 700 });
  TX(gN, 620, 176, "SAG lines are straight =", { "font-size": 14, fill: C.teal });
  TX(gN, 620, 196, "linear convergence", { "font-size": 14, fill: C.teal });
  TX(gN, 620, 226, "SAG hits 1e-4 in ~10", { "font-size": 14, fill: C.sub });
  TX(gN, 620, 246, "passes; Steepest is", { "font-size": 14, fill: C.sub });
  TX(gN, 620, 266, "still >1e-2 at 25", { "font-size": 14, fill: C.sub });
  TX(gN, 620, 296, "SG methods dip early", { "font-size": 14, fill: C.blue });
  TX(gN, 620, 316, "then stall (covertype", { "font-size": 14, fill: C.blue });
  TX(gN, 620, 336, "shows the failure mode)", { "font-size": 14, fill: C.blue });
  TX(gN, 60, 462, "same picture on rcv1 and covertype; SAG also reaches the optimal test cost first on protein and covertype", { "font-size": 14, fill: C.sub });
  return { update: function (t) { fade([gAx, gC, gN], clamp(t * 1.6, 0, 1)); } };
});

step("Headline: the cheap iteration got the fast rate",
     "Le Roux, Schmidt & Bach - NeurIPS 2012: SAG, the seed of modern variance reduction",
     function (g) {
  var gC = S("g", {}, g), gN = S("g", {}, g);
  var cards = [["1", "gradient per iteration", C.teal], ["O(rho^k)", "linear rate, constant step", C.blue], ["x0.88", "excess cost per pass", C.violet]];
  for (var i = 0; i < 3; i++) {
    var x = 70 + i * 290;
    S("rect", { x: x, y: 140, width: 260, height: 110, fill: cards[i][2], "fill-opacity": 0.16, rx: 12, stroke: cards[i][2] }, gC);
    var big = ["1", "O(rho^k)", "x0.88"], sub = ["gradient per iteration", "linear rate, constant step", "excess cost per pass"];
    var bw = [19, 136, 85], sw = [143, 169, 130];
    TX(gC, x + 130 - bw[i] / 2, 195, big[i], { "font-size": 34, fill: cards[i][2], "font-weight": 700 });
    TX(gC, x + 130 - sw[i] / 2, 228, sub[i], { "font-size": 13, fill: C.sub });
  }
  var bullets = [
    "beats FG speed at SG cost on finite sums (Figure 1)",
    "random sampling beats cycling: SAG >> deterministic IAG",
    "test loss reaches its optimum first on protein & covertype",
    "storage O(n) via scalar tricks; mini-batches divide it again",
    "seed of SVRG / SAGA variance reduction for finite sums"
  ];
  for (i = 0; i < bullets.length; i++) TX(gN, 80, 300 + i * 32, bullets[i], { "font-size": 15, fill: C.ink });
  TX(gN, 80, 470, "the trade-off was never real: finite-sum structure buys linearity at unit cost", { "font-size": 15, fill: C.teal, "font-weight": 700 });
  return { update: function (t) { fade([gC, gN], clamp(t * 1.6, 0, 1)); } };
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
    TX(svg, 40, 54, "SAG: Linear Convergence at Stochastic-Gradient Cost", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Le Roux, Schmidt & Bach - NeurIPS 2012: stored per-example gradients average to a linear rate at SG cost", { "font-size": 16, fill: C.sub });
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
