/* Conservative Q-Learning for Offline RL (NeurIPS 2020) — animated explainer.
   Derived from the mean-teacher engine; test with:
   <script src="assets/anim/conservative-q-learning-neurips2020.js"></script> */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", { x: x, y: y }, parent);
    t.textContent = str;
    var a = { fill: C.sub, "font-size": 16 };
    for (var k in (attrs || {})) a[k] = attrs[k];
    for (var k2 in a) t.setAttribute(k2, a[k2]);
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var lines = String(label).split("\n");
    var lh = (fs || 12.5) + 4;
    var y0 = y + h / 2 + 5 - (lines.length - 1) * lh / 2;
    var ts = [];
    for (var i = 0; i < lines.length; i++) {
      ts.push(TX(g, x + w / 2, y0 + i * lh, lines[i], { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 }));
    }
    return [r, ts];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }
  /* one bar in a bar chart; grows from baseline */
  function bar(g, x, baseY, w, col, val, maxV, maxH, txt) {
    var r = S("rect", { x: x, y: baseY, width: w, height: 0, fill: col, rx: 2, opacity: 0 }, g);
    var vt = TX(g, x + w / 2, baseY - 6, txt != null ? txt : String(val), { "font-size": 12, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    var h = val / maxV * maxH;
    function set(e) {
      var hh = h * ease(e);
      r.setAttribute("height", hh);
      r.setAttribute("y", baseY - hh);
      vt.setAttribute("y", baseY - hh - 6);
    }
    return { rect: r, val: vt, set: set };
  }  /* ============ scene 1 — why offline Q-learning lies ============ */
  step("Step 1 — the failure mode. Offline Q-learning never sees the environment again, so Q̂ is trained only on a fixed dataset. For an action missing from the dataset, the Bellman backup takes a max over Q̂ values that are pure neural-network extrapolation — usually wildly optimistic. The policy chases that fantasy action, and the error compounds through bootstrapping.",
    "Offline Q-learning: max over extrapolated Q̂ → overestimation compounds",
    function (g) {
      var sb = box(g, 60, 240, 120, 70, "state s\n(dataset only)", C.dim, 12.5);
      var a1 = box(g, 300, 140, 190, 56, "a₁ ∈ dataset\nQ̂ ≈ true value", C.teal, 12.5);
      var a2 = box(g, 300, 220, 190, 56, "a₂ ∈ dataset\nQ̂ ≈ true value", C.teal, 12.5);
      var a3 = box(g, 300, 330, 190, 56, "a₊ NOT in dataset\npure extrapolation", C.red, 12.5);
      var r1 = S("rect", { x: 540, y: 140, width: 26, height: 56, rx: 2, fill: C.teal, opacity: 0 }, g);
      var r2 = S("rect", { x: 540, y: 220, width: 26, height: 56, rx: 2, fill: C.teal, opacity: 0 }, g);
      var r3 = S("rect", { x: 540, y: 118, width: 26, height: 268, rx: 2, fill: C.red, opacity: 0 }, g);
      var qLab = TX(g, 585, 132, "Q̂(s, a₊) = fantasy", { fill: C.red, "font-size": 13, opacity: 0 });
      var ax = S("line", { x1: 520, y1: 440, x2: 760, y2: 440, stroke: C.line, "stroke-width": 1 }, g);
      var axT = TX(g, 520, 462, "estimated value →", { fill: C.dim, "font-size": 12, opacity: 0 });
      var b1 = arrow(g, 180, 258, 296, 172, C.dim);
      var b2 = arrow(g, 180, 272, 296, 246, C.dim);
      var b3 = arrow(g, 180, 292, 296, 352, C.dim);
      var mLab = TX(g, 300, 430, "maxₐ Q̂(s, a)  ←  Bellman target uses the max", { fill: C.orange, "font-size": 13.5, "font-weight": 700, opacity: 0 });
      var loop = arrow(g, 700, 210, 700, 300, C.red);
      var loopTx = [TX(g, 720, 240, "inflated Q̂ feeds the", { fill: C.red, "font-size": 12.5, opacity: 0 }), TX(g, 720, 258, "next backup iteration —", { fill: C.red, "font-size": 12.5, opacity: 0 }), TX(g, 720, 276, "error compounds", { fill: C.red, "font-size": 12.5, opacity: 0 })];
      var diag = TX(g, 60, 120, "Distribution shift: the dataset's behavior policy π̂β covers only part of action space", { fill: C.sub, "font-size": 14, opacity: 0 });
      var all = [sb, a1, a2, a3, r1, r2, r3, qLab, ax, axT, b1, b2, b3, mLab, loop, loopTx, diag];
      return { update: function (e) {
        show([diag], ease(e * 7));
        show([sb, b1, b2, b3], ease(e * 7 - 1));
        show([a1, r1], ease(e * 7 - 2));
        show([a2, r2], ease(e * 7 - 2.5));
        show([a3, r3, qLab], ease(e * 7 - 3.2));
        show([ax, axT, mLab], ease(e * 7 - 4));
        show([loop, loopTx], ease(e * 7 - 5));
      } };
    });

  /* ============ scene 2 — the CQL penalty ============ */
  step("Step 2 — the fix. CQL adds a penalty to the soft Bellman error: minimize over Q the expected policy return minus α times the gap between logsumexp of Q̂ over all actions and its mean over the dataset. The log-sum-exp term pushes down the Q of every action, hardest on out-of-distribution ones; the dataset term pulls back up the observed actions. Net effect: Q̂ becomes a lower bound on the true Q^π.",
    "CQL objective: penalize logsumexp(Q̂), anchor to dataset Q̂",
    function (g) {
      var eqTop = TX(g, 480, 108, "Bellman error  −  α · ( logsumexpₐ Q̂  −  dataset-mean Q̂ )", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
      var axL = S("line", { x1: 140, y1: 400, x2: 820, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      var axT = TX(g, 140, 424, "Q̂(s, a) across actions at one state →", { fill: C.dim, "font-size": 12, opacity: 0 });
      var bars = [];
      var xs = [170, 250, 330, 410, 560, 640, 720];
      var hs = [70, 55, 80, 60, 240, 180, 210];
      var cols = [C.teal, C.teal, C.teal, C.teal, C.red, C.red, C.red];
      for (var i = 0; i < xs.length; i++) bars.push(bar(g, xs[i], 400, 34, cols[i], hs[i], 300, 240, null));
      var dLab = [TX(g, 297, 448, "dataset actions", { fill: C.teal, "font-size": 12.5, "text-anchor": "middle", opacity: 0 })];
      var oLab = [TX(g, 640, 448, "out-of-distribution actions", { fill: C.red, "font-size": 12.5, "text-anchor": "middle", opacity: 0 })];
      var dnA = arrow(g, 577, 128, 577, 150, C.red);
      var dnB = arrow(g, 657, 128, 657, 150, C.red);
      var dnT = [TX(g, 545, 130, "logsumexp pushes", { fill: C.red, "font-size": 12.5, "text-anchor": "end", opacity: 0 }), TX(g, 545, 148, "OOD Q̂ down", { fill: C.red, "font-size": 12.5, "text-anchor": "end", opacity: 0 })];
      var upA = arrow(g, 187, 350, 187, 315, C.teal);
      var upT = [TX(g, 95, 300, "dataset term", { fill: C.teal, "font-size": 12.5, opacity: 0 }), TX(g, 95, 318, "pulls Q̂ up", { fill: C.teal, "font-size": 12.5, opacity: 0 })];
      var res = TX(g, 828, 130, "⇒ Q̂ ≤ Q^π", { fill: C.orange, "font-size": 16, "font-weight": 800, "text-anchor": "middle", opacity: 0 });
      var resT = [TX(g, 828, 155, "a lower bound,", { fill: C.orange, "font-size": 12.5, "text-anchor": "middle", opacity: 0 }), TX(g, 828, 173, "not an overestimate", { fill: C.orange, "font-size": 12.5, "text-anchor": "middle", opacity: 0 })];
      var all = [eqTop, axL, axT, dLab, oLab, dnA, dnB, dnT, upA, upT, res, resT];
      return { update: function (e) {
        show([eqTop], ease(e * 6));
        show([axL, axT], ease(e * 6 - 1));
        for (var i = 0; i < bars.length; i++) { bars[i].rect.setAttribute("opacity", 1); bars[i].set(ease(e * 6 - 1.5 - i * 0.25)); }
        show([dLab, oLab], ease(e * 6 - 3));
        show([dnA, dnB, dnT], ease(e * 6 - 3.8));
        show([upA, upT], ease(e * 6 - 4.4));
        show([res, resT], ease(e * 6 - 5));
      } };
    });

  /* ============ scene 3 — the lower-bound guarantee ============ */
  step("Step 3 — the guarantee. Theorems 3.3 and 3.6: if Q̂ is trained enough and the data coverage is good, the learned policy is ζ-safe — J(π*, M) ≥ J(π̂β, M) − ζ: at worst it ties the behavior policy that made the dataset. Measured on hopper-medium (Table 4), CQL's predicted policy value is below the true value (−7.48), the only method that lower-bounds it: BEAR is +4.32 and ensemble-minima overestimate by up to 26.03e12.",
    "Table 4 (hopper-medium): only CQL has a negative policy-value gap",
    function (g) {
      var ttl = TX(g, 480, 120, "Gap between predicted and true policy value — hopper-medium", { fill: C.ink, "font-size": 16, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
      var zeroY = 330;
      var zl = S("line", { x1: 100, y1: zeroY, x2: 860, y2: zeroY, stroke: C.sub, "stroke-width": 1.5 }, g);
      var zT = TX(g, 88, zeroY + 5, "0 (true value)", { fill: C.sub, "font-size": 12, "text-anchor": "end", opacity: 0 });
      function gapBar(x, col, val, maxV, hgt, txt, below) {
        var r, vt;
        if (below) {
          r = S("rect", { x: x, y: zeroY, width: 90, height: 0, fill: col, rx: 2, opacity: 0 }, g);
          vt = TX(g, x + 45, zeroY + 24, txt, { "font-size": 12.5, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
          function setB(e) { var hh = hgt * ease(e); r.setAttribute("opacity", 1); vt.setAttribute("opacity", 1); r.setAttribute("height", hh); vt.setAttribute("y", zeroY + hh + 20); }
          return { set: setB };
        }
        r = S("rect", { x: x, y: zeroY, width: 90, height: 0, fill: col, rx: 2, opacity: 0 }, g);
        vt = TX(g, x + 45, zeroY - hgt - 8, txt, { "font-size": 12.5, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
        function setU(e) { var hh = hgt * ease(e); r.setAttribute("opacity", 1); vt.setAttribute("opacity", 1); r.setAttribute("height", hh); r.setAttribute("y", zeroY - hh); vt.setAttribute("y", zeroY - hh - 8); }
        return { set: setU };
      }
      var bCql = gapBar(120, C.teal, -1, 1, 46, "CQL  −7.48", true);
      var bEq1 = gapBar(260, C.orange, -1, 1, 80, "CQL Eq-1  −156.70", true);
      var bBear = gapBar(400, C.red, 1, 1, 30, "BEAR  +4.32", false);
      var bE20 = gapBar(540, C.red, 1, 1, 110, "Ens(20)  +885e3", false);
      var bE2 = gapBar(680, C.red, 1, 1, 170, "Ens(2)  +26.03e12", false);
      var note = [TX(g, 480, 462, "negative gap = Q̂ underestimates ⇒ safe to be optimistic about; overestimation ⇒ policy exploitation", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle", opacity: 0 })];
      var safe = TX(g, 120, 150, "ζ-safe:  J(π*, M)  ≥  J(π̂β, M) − ζ", { fill: C.teal, "font-size": 15, "font-weight": 700, opacity: 0 });
      var all = [ttl, zl, zT, safe, note];
      return { update: function (e) {
        show([ttl, zl, zT], ease(e * 6));
        show([safe], ease(e * 6 - 1));
        bCql.set(ease(e * 6 - 2));
        bEq1.set(ease(e * 6 - 2.6));
        bBear.set(ease(e * 6 - 3.2));
        bE20.set(ease(e * 6 - 3.8));
        bE2.set(ease(e * 6 - 4.4));
        show([note], ease(e * 6 - 5));
      } };
    });

  /* ============ scene 4 — Algorithm 1 ============ */
  step("Step 4 — Algorithm 1. CQL is a one-loop algorithm: alternate a conservative evaluation step (soft Bellman backup plus the log-sum-exp penalty, with the dataset term estimated in-sample) and a policy improvement step (SAC-style, with temperature α either a fixed hyperparameter ≈ 20 lines of tuning, or learned by Lagrange with target margin τ = 10). About 10 lines are added on top of SAC.",
    "Algorithm 1: conservative eval step ⇄ SAC policy step",
    function (g) {
      var dBox = box(g, 70, 230, 150, 90, "fixed dataset D\n(s, a, r, s′)", C.dim, 13);
      var qBox = box(g, 330, 150, 220, 100, "Conservative eval\nsoft Bellman + α·penalty\nlogsumexp − dataset-mean Q̂", C.blue, 12.5);
      var pBox = box(g, 330, 360, 220, 90, "Policy improvement\nSAC: max  E[Q̂] − α log π", C.teal, 12.5);
      var aQLab = TX(g, 590, 190, "Q̂ (lower bound)", { fill: C.blue, "font-size": 13, opacity: 0 });
      var qOut = arrow(g, 554, 180, 580, 180, C.blue);
      var a1 = arrow(g, 224, 260, 326, 210, C.dim);
      var a2 = arrow(g, 440, 254, 440, 356, C.orange);
      var a3 = arrow(g, 330, 420, 200, 470, C.dim);
      var a4 = arrow(g, 330, 400, 240, 324, C.dim);
      var lag = box(g, 640, 340, 250, 90, "α auto-tuned by Lagrange\nmargin τ = 10\n(fixed α ≈ 20 lines also works)", C.orange, 12.5);
      var a5 = arrow(g, 554, 405, 636, 390, C.orange);
      var a6 = arrow(g, 765, 336, 700, 254, C.orange);
      var lagTx = TX(g, 720, 230, "α feedback", { fill: C.orange, "font-size": 12.5, opacity: 0 });
      var note = [TX(g, 70, 120, "≈ 10 lines added to SAC", { fill: C.teal, "font-size": 14.5, "font-weight": 700, opacity: 0 }), TX(g, 70, 145, "no environment interaction, no rollout buffer", { fill: C.dim, "font-size": 12.5, opacity: 0 })];
      var all = [dBox, qBox, pBox, aQLab, qOut, a1, a2, a3, a4, lag, a5, a6, lagTx, note];
      return { update: function (e) {
        show([note], ease(e * 7));
        show([dBox, a1], ease(e * 7 - 1));
        show([qBox, qOut, aQLab], ease(e * 7 - 2));
        show([a2], ease(e * 7 - 3));
        show([pBox], ease(e * 7 - 3.5));
        show([a3, a4], ease(e * 7 - 4));
        show([a5, lag], ease(e * 7 - 4.8));
        show([a6, lagTx], ease(e * 7 - 5.5));
      } };
    });

  /* ============ scene 5 — headline results ============ */
  step("Step 5 — the payoff. On AntMaze-medium-play every prior method scores 0.0 — mazes need stitching that overestimating Q cannot do. CQL(H) reaches 61.2 (Table 2). On Atari with only 1% of the data, CQL scores 14,012 on Q*bert versus 383.6 for QR-DQN — 36× better (Table 3). Conservatism, not network capacity, was the binding constraint.",
    "Headline: AntMaze-medium-play 61.2 vs 0.0 · Q*bert 1% data 14,012 vs 383.6",
    function (g) {
      var ttl = TX(g, 480, 110, "Normalized / raw return — CQL vs prior offline methods", { fill: C.ink, "font-size": 16, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
      var ttl1 = TX(g, 240, 140, "AntMaze-medium-play (Table 2)", { fill: C.sub, "font-size": 13.5, "text-anchor": "middle", opacity: 0 });
      var baseY = 400;
      var axL = S("line", { x1: 70, y1: baseY, x2: 470, y2: baseY, stroke: C.line, "stroke-width": 1 }, g);
      var names = ["BC", "SAC", "BEAR", "BRAC-p", "BRAC-v", "CQL(H)"];
      var vals = [0, 0, 0, 0, 0, 61.2];
      var bars = [];
      var nmL = [];
      for (var i = 0; i < 6; i++) {
        var x = 90 + i * 62;
        var b = bar(g, x, baseY, 38, i === 5 ? C.teal : C.dim, Math.max(vals[i], 0.6), 61.2, 190, vals[i].toFixed(1));
        bars.push(b);
        nmL.push(TX(g, x + 19, baseY + 20, names[i], { "font-size": 11.5, fill: i === 5 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      bars[5].val.setAttribute("font-size", 13);
      var ttl2 = TX(g, 710, 140, "Q*bert, 1% of data (Table 3)", { fill: C.sub, "font-size": 13.5, "text-anchor": "middle", opacity: 0 });
      var axR = S("line", { x1: 540, y1: baseY, x2: 900, y2: baseY, stroke: C.line, "stroke-width": 1 }, g);
      var m2 = [["QR-DQN", 383.6, C.dim], ["REM", 343.4, C.dim], ["CQL(H)", 14012.0, C.teal]];
      var bars2 = [];
      var nmR = [];
      for (var j = 0; j < 3; j++) {
        var x2 = 580 + j * 110;
        var b2 = bar(g, x2, baseY, 54, m2[j][2], m2[j][1], 14012.0, 190, j === 2 ? "14,012" : m2[j][1].toFixed(1));
        bars2.push(b2);
        nmR.push(TX(g, x2 + 27, baseY + 20, m2[j][0], { "font-size": 12, fill: j === 2 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      bars2[2].val.setAttribute("font-size", 13);
      var big = TX(g, 480, 470, "36× on Q*bert · the only method that solves AntMaze-medium", { fill: C.orange, "font-size": 14.5, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
      var all = [ttl, ttl1, axL, ttl2, axR, big];
      return { update: function (e) {
        show([ttl, ttl1, axL, ttl2, axR], ease(e * 5));
        for (var i = 0; i < 6; i++) { bars[i].rect.setAttribute("opacity", 1); bars[i].set(ease(e * 5 - 1 - i * 0.3)); bars[i].val.setAttribute("opacity", ease(e * 5 - 1 - i * 0.3)); }
        for (var j = 0; j < 3; j++) { bars2[j].rect.setAttribute("opacity", 1); bars2[j].set(ease(e * 5 - 2.5 - j * 0.4)); bars2[j].val.setAttribute("opacity", ease(e * 5 - 2.5 - j * 0.4)); }
        show([nmL], ease(e * 5 - 0.5));
        show([nmR], ease(e * 5 - 2));
        show([big], ease(e * 5 - 4.2));
      } };
    });  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Conservative Q-Learning for Offline RL", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "CQL makes Q̂ a lower bound — plain offline Q-learning overvalues unseen actions", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "\u25c0 Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next \u25b6";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();