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
/* GAIL scenes 1-2 */
step("The problem: imitate an expert with no reward and no expert queries",
     "Given expert trajectories only: BC compounds errors; IRL is slow because RL runs in its inner loop",
     function (g) {
  var gL = S("g", {}, g), gM = S("g", {}, g), gR = S("g", {}, g);
  /* left: expert + data */
  S("rect", { x: 60, y: 150, width: 190, height: 90, rx: 10, fill: C.slate, "fill-opacity": 0.35, stroke: C.teal }, gL);
  TX(gL, 78, 185, "expert policy", { "font-size": 15, fill: C.teal, "font-weight": 700 });
  TX(gL, 78, 210, "pi_E", { "font-size": 15, fill: C.ink });
  for (var i = 0; i < 5; i++) S("circle", { cx: 100 + i * 28, cy: 270, r: 5, fill: C.teal }, gL);
  arrow(gL, 155, 232, 155, 258, C.teal);
  TX(gL, 60, 305, "trajectory samples only", { "font-size": 12, fill: C.sub });
  /* middle: two existing routes, both flawed */
  S("rect", { x: 320, y: 140, width: 280, height: 62, rx: 8, fill: C.slate, "fill-opacity": 0.3, stroke: C.red }, gM);
  TX(gM, 336, 165, "Behavioral cloning: supervised fit", { "font-size": 13, fill: C.ink, "font-weight": 700 });
  TX(gM, 336, 187, "compounding error from covariate shift", { "font-size": 12, fill: C.red });
  S("rect", { x: 320, y: 230, width: 280, height: 62, rx: 8, fill: C.slate, "fill-opacity": 0.3, stroke: C.orange }, gM);
  TX(gM, 336, 255, "Inverse RL: fit cost, then RL", { "font-size": 13, fill: C.ink, "font-weight": 700 });
  TX(gM, 336, 277, "RL in the inner loop: expensive, indirect", { "font-size": 12, fill: C.orange });
  arrow(gL, 258, 195, 312, 171, C.dim);
  arrow(gL, 258, 210, 312, 261, C.dim);
  /* right: what we want */
  S("rect", { x: 660, y: 150, width: 250, height: 130, rx: 10, fill: C.slate, "fill-opacity": 0.35, stroke: C.teal }, gR);
  TX(gR, 680, 185, "want: policy from data directly", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gR, 680, 212, "as if we had run", { "font-size": 12, fill: C.sub });
  TX(gR, 680, 232, "IRL, then RL - in one shot", { "font-size": 12, fill: C.sub });
  TX(gR, 680, 262, "no reward, no expert queries", { "font-size": 12, fill: C.dim });
  arrow(gM, 608, 171, 652, 190, C.dim);
  arrow(gM, 608, 261, 652, 240, C.dim);
  TX(g, 60, 390, "Setting: imitation learning - learn to act from demonstrations alone.", { "font-size": 14, fill: C.ink });
  TX(g, 60, 425, "Both classic routes have a catch: BC drifts off-distribution; IRL pays for an inner RL loop.", { "font-size": 13, fill: C.sub });
  return { update: function (t) { fade([gL, gM, gR], clamp(t * 1.6, 0, 1)); } };
});

step("Key object: the occupancy measure - where a policy actually goes",
     "rho_pi(s,a) = pi(a|s) * sum_t gamma^t P(s_t = s): the discounted visit distribution of state-action pairs",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  /* left: definition + grid of mass */
  TX(gL, 60, 150, "occupancy measure", { "font-size": 16, fill: C.teal, "font-weight": 700 });
  TX(gL, 60, 180, "rho_pi(s, a) = pi(a|s) * SUM_t gamma^t P(s_t = s | pi)", { "font-size": 14, fill: C.ink });
  /* 6x4 heat grid */
  var w = [0.2, 0.9, 0.5, 0.1, 0.8, 0.6],
      h = [0.4, 0.3, 0.7, 0.9, 0.2, 0.5],
      k = [0.7, 0.8, 0.3, 0.4, 0.6, 0.9],
      m = [0.9, 0.2, 0.6, 0.3, 0.5, 0.7];
  var rows = [w, h, k, m];
  for (var r = 0; r < 4; r++) for (var c = 0; c < 6; c++) {
    var v = rows[r][c];
    S("rect", { x: 60 + c * 42, y: 205 + r * 34, width: 38, height: 30, fill: C.teal, "fill-opacity": 0.15 + 0.75 * v, rx: 3 }, gL);
  }
  TX(gL, 60, 375, "one number per (state, action): how often policy pi visits it", { "font-size": 12, fill: C.sub });
  /* right: the reframing */
  TX(gR, 520, 150, "Prop 3.2: RL after IRL with cost regularizer psi", { "font-size": 14, fill: C.ink, "font-weight": 700 });
  S("rect", { x: 520, y: 170, width: 380, height: 46, rx: 8, fill: C.slate, "fill-opacity": 0.4, stroke: C.teal }, gR);
  TX(gR, 538, 199, "argmin_pi -H(pi) + psi*(rho_pi - rho_E)", { "font-size": 14, fill: C.teal });
  TX(gR, 520, 250, "psi constant  ->  rho matches the expert exactly (Cor 3.2.1)", { "font-size": 12, fill: C.blue });
  TX(gR, 520, 275, "psi = indicator of cost class  ->  FEM / GTAL apprenticeship learning", { "font-size": 12, fill: C.blue });
  TX(gR, 520, 300, "so imitation = a distance between occupancy measures", { "font-size": 12, fill: C.sub });
  TX(g, 60, 415, "Costs become dual variables: IRL is the dual of an occupancy-matching problem.", { "font-size": 13, fill: C.sub });
  TX(g, 60, 445, "Unregularized matching is intractable at scale - so pick a smart regularizer.", { "font-size": 13, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});/* GAIL scenes 3-4 */
step("The GAN analogy: the policy generates, a discriminator judges",
     "Maximize E_pi[log D(s,a)] + E_piE[log(1 - D(s,a))] - lambda * H(pi): the saddle point of Eq. (16)",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  /* two streams */
  TX(gL, 60, 145, "expert pairs (real)", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gL, 60, 225, "policy pairs (fake)", { "font-size": 13, fill: C.blue, "font-weight": 700 });
  for (var i = 0; i < 6; i++) {
    S("circle", { cx: 80 + i * 34, cy: 165, r: 7, fill: C.teal }, gL);
    S("circle", { cx: 80 + i * 34, cy: 245, r: 7, fill: C.blue }, gL);
  }
  arrow(gL, 290, 165, 360, 185, C.teal);
  arrow(gL, 290, 245, 360, 205, C.blue);
  /* discriminator */
  S("rect", { x: 368, y: 150, width: 130, height: 80, rx: 10, fill: C.slate, "fill-opacity": 0.4, stroke: C.orange }, gL);
  TX(gL, 388, 185, "D(s, a)", { "font-size": 16, fill: C.orange, "font-weight": 700 });
  TX(gL, 385, 210, "neural net", { "font-size": 11, fill: C.sub });
  TX(gL, 385, 255, "P(expert | s, a)", { "font-size": 12, fill: C.sub });
  /* right: objective + psi_GA */
  TX(gR, 560, 145, "psi_GA: g(x) = -x - log(1 - e^x)  (Eq. 13)", { "font-size": 13, fill: C.ink });
  S("rect", { x: 560, y: 165, width: 340, height: 44, rx: 8, fill: C.slate, "fill-opacity": 0.4, stroke: C.teal }, gR);
  TX(gR, 576, 193, "min_pi  D_JS(rho_pi, rho_E) - lambda H(pi)", { "font-size": 14, fill: C.teal });
  TX(gR, 560, 240, "Eq. (14): psi_GA* is exactly the optimal binary-classifier loss,", { "font-size": 12, fill: C.sub });
  TX(gR, 560, 262, "i.e. Jensen-Shannon divergence between occupancy measures.", { "font-size": 12, fill: C.sub });
  TX(gR, 560, 292, "Unlimited cost class: any c < 0 works - not a fixed linear span.", { "font-size": 12, fill: C.blue });
  TX(g, 60, 390, "When D cannot tell policy samples from expert samples, rho_pi = rho_E.", { "font-size": 14, fill: C.ink });
  TX(g, 60, 422, "D doubles as a local cost: log D(s, a) says how expert-like an action is.", { "font-size": 13, fill: C.sub });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("Algorithm 1: alternate discriminator ascent and a TRPO policy step",
     "Adam on w for Eq. (17); TRPO on theta with cost log D(w) and causal-entropy term - lambda grad H(pi)",
     function (g) {
  var gA = S("g", {}, g);
  /* cycle of three boxes */
  var bx = [[80, "1. sample trajectories", "tau_i ~ pi_theta in env"],
            [400, "2. discriminator up", "Adam step on w, Eq. (17)"],
            [710, "3. policy step", "TRPO w/ cost log D, Eq. (18)"]];
  for (var i = 0; i < 3; i++) {
    S("rect", { x: bx[i][0], y: 160, width: 250, height: 78, rx: 10, fill: C.slate, "fill-opacity": 0.35, stroke: C.teal }, gA);
    TX(gA, bx[i][0] + 18, 190, bx[i][1], { "font-size": 14, fill: C.ink, "font-weight": 700 });
    TX(gA, bx[i][0] + 18, 216, bx[i][2], { "font-size": 12, fill: C.sub });
  }
  arrow(gA, 338, 199, 392, 199, C.teal);
  arrow(gA, 658, 199, 702, 199, C.teal);
  arrow(gA, 835, 246, 835, 300, C.teal);
  arrow(gA, 835, 300, 205, 300, C.teal);
  arrow(gA, 205, 300, 205, 246, C.teal);
  TX(gA, 430, 292, "repeat until the discriminator is fooled", { "font-size": 12, fill: C.dim });
  /* notes */
  var chips = [["value fn + GAE cuts gradient noise", C.blue],
               ["TRPO keeps the policy from straying on noisy gradients", C.blue],
               ["policy step decreases expected cost under c = log D", C.teal],
               ["same interaction budget as FEM / GTAL for fairness", C.sub]];
  for (var c = 0; c < chips.length; c++) {
    S("rect", { x: 70 + (c % 2) * 430, y: 335 + Math.floor(c / 2) * 44, width: 410, height: 36, rx: 18, fill: "none", stroke: chips[c][1] }, gA);
    TX(gA, 92 + (c % 2) * 430, 358 + Math.floor(c / 2) * 44, chips[c][0], { "font-size": 12, fill: chips[c][1] });
  }
  TX(g, 60, 448, "Model-free: no dynamics model, no inner IRL loop - just two networks in a loop.", { "font-size": 13, fill: C.sub });
  return { update: function (t) { fade([gA], clamp(t * 1.6, 0, 1)); } };
});/* GAIL scenes 5-6 */
step("Benchmark: 9 control tasks, experts trained by TRPO, tiny datasets",
     "Datasets of 4-25 trajectories x ~50 steps (Humanoid: 80-240); policies: two hidden layers of 100 tanh units",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  TX(gL, 60, 150, "9 tasks (OpenAI Gym, MuJoCo)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
  var tasks = ["Cartpole", "Acrobot", "Mountain Car", "Reacher", "HalfCheetah", "Hopper", "Walker", "Ant", "Humanoid"];
  for (var i = 0; i < tasks.length; i++) {
    var col = i < 4 ? C.blue : C.teal;
    S("rect", { x: 60 + (i % 2) * 215, y: 170 + Math.floor(i / 2) * 44, width: 200, height: 36, rx: 18, fill: "none", stroke: col }, gL);
    TX(gL, 84 + (i % 2) * 215, 193 + Math.floor(i / 2) * 44, tasks[i], { "font-size": 13, fill: col });
  }
  TX(gL, 60, 462, "blue: classic control   teal: MuJoCo", { "font-size": 12, fill: C.dim });
  TX(gR, 540, 150, "protocol", { "font-size": 15, fill: C.ink, "font-weight": 700 });
  var rows = ["expert = TRPO on the true cost (Gym)",
              "trajectories: ~50 state-action pairs each",
              "baselines: BC (70/30 split, Adam, batch 128), FEM, GTAL",
              "same env-interaction budget for all learners",
              "stats over 50 trajectories (7 policies for classic)"];
  for (var r = 0; r < rows.length; r++) {
    S("circle", { cx: 552, cy: 180 + r * 40, r: 3.5, fill: C.teal }, gR);
    TX(gR, 568, 185 + r * 40, rows[r], { "font-size": 13, fill: C.sub });
  }
  TX(gR, 540, 400, "Humanoid: 376-dim observations, 17-dim actions -", { "font-size": 12, fill: C.dim });
  TX(gR, 540, 422, "the hardest model-free task of its era.", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("Headline: GAIL matches the expert where every baseline fails",
     "Humanoid: GAIL 10200 vs expert 9575; BC capped near 60%; FEM/GTAL stuck at ~5100",
     function (g) {
  var gB = S("g", {}, g), gC = S("g", {}, g);
  /* bar chart: Humanoid, scale 0.025 px per unit, baseline y=430 */
  TX(gB, 100, 130, "Humanoid performance (80 trajectories, higher is better)", { "font-size": 13, fill: C.sub });
  var ticks = [0, 2500, 5000, 7500, 10000];
  for (var k = 0; k < ticks.length; k++) {
    var ty = 430 - ticks[k] * 0.025;
    S("line", { x1: 95, y1: ty, x2: 700, y2: ty, stroke: C.line, "stroke-width": 1 }, gB);
    TX(gB, 40, ty + 4, String(ticks[k] / 1000) + "k", { "font-size": 12, fill: C.dim });
  }
  var bars = [[115, 1397, "BC", C.slate], [235, 5093, "FEM", C.slate], [355, 5096, "GTAL", C.slate], [475, 9575, "expert", C.blue], [595, 10200, "GAIL", C.teal]];
  for (var i = 0; i < bars.length; i++) {
    var h = bars[i][1] * 0.025;
    S("rect", { x: bars[i][0], y: 430 - h, width: 80, height: h, fill: bars[i][3], "fill-opacity": 0.8, rx: 4, stroke: bars[i][3] }, gB);
    TX(gB, bars[i][0] + 6, 422 - h, String(bars[i][1]), { "font-size": 15, fill: bars[i][3], "font-weight": 700 });
    TX(gB, bars[i][0] + 12, 452, bars[i][2], { "font-size": 13, fill: C.sub });
  }
  TX(gB, 95, 480, "BC stays under 60% of expert on Humanoid (5661 even at 240 trajectories).", { "font-size": 13, fill: C.dim });
  /* right cards */
  var cards = [["Expert matched", "GAIL ~10200 vs 9575", C.teal],
               ["Ant: FEM/GTAL worse", "than uniform random", C.red],
               ["Reacher: BC wins", "unless lambda helps GAIL", C.blue],
               ["Seed of AIRL, GCL...", "adversarial RL imitators", C.violet]];
  for (var c = 0; c < cards.length; c++) {
    var cy = 160 + c * 62;
    S("rect", { x: 730, y: cy, width: 200, height: 50, rx: 8, fill: C.slate, "fill-opacity": 0.3, stroke: cards[c][2] }, gC);
    TX(gC, 742, cy + 21, cards[c][0], { "font-size": 12, fill: cards[c][2], "font-weight": 700 });
    TX(gC, 742, cy + 39, cards[c][1], { "font-size": 12, fill: C.sub });
  }
  return { update: function (t) { fade([gB, gC], clamp(t * 1.6, 0, 1)); } };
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
    TX(svg, 40, 54, "Generative Adversarial Imitation Learning", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Ho & Ermon - NeurIPS 2016: imitation learning as a GAN between policy and discriminator", { "font-size": 16, fill: C.sub });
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
