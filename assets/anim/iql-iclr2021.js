/* iql-iclr2021.js — animation for "Offline Reinforcement Learning with Implicit Q-Learning"
   Kostrikov, Nair, Levine — ICLR 2021 (arXiv 2110.06169)
   6 scenes: the max dilemma -> expectile loss -> fitting V -> value stitching on the umaze
   -> AWR policy extraction -> headline results. Engine from perceptual-losses. */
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

  /* ================= Scene 1 — the dilemma ================= */
  step("Step 1: Offline Q-learning bootstraps toward r + γ·max Q̂(s′,a′) — but the max explores actions the behavior policy never took. Their Q-values are unconstrained extrapolations, biased upward, and bootstrapping compounds the bias. SARSA-style evaluation uses only dataset actions: safe, but it evaluates a one-step policy — value dies geometrically away from rewards and cannot stitch (Fig. 2c).",
    "The dilemma: the max lies; one-step evaluation dies",
    function (g) {
      TX(g, 40, 124, "The offline-RL dilemma, in two targets", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* left card: Q-learning max */
      S("rect", { x: 46, y: 148, width: 400, height: 250, rx: 10, fill: "none", stroke: C.red, "stroke-width": 1.5 }, g);
      TX(g, 62, 178, "Q-LEARNING · TARGET  r + γ·max Q̂(s′,a′)", { "font-size": 13.5, "font-weight": 800, fill: C.red });
      S("circle", { cx: 120, cy: 260, r: 20, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 108, 265, "s′", { "font-size": 15, "font-weight": 700, fill: C.blue });
      S("line", { x1: 140, y1: 252, x2: 226, y2: 222, stroke: C.grey, "stroke-width": 1.5 }, g);
      S("line", { x1: 140, y1: 260, x2: 226, y2: 260, stroke: C.grey, "stroke-width": 1.5 }, g);
      S("line", { x1: 140, y1: 272, x2: 226, y2: 316, stroke: C.red, "stroke-width": 2.5 }, g);
      arrowHead(226, 316, "r", C.red, g);
      TX(g, 236, 226, "a₁  in data", { "font-size": 12.5, fill: C.sub });
      TX(g, 236, 264, "a₂  in data", { "font-size": 12.5, fill: C.sub });
      TX(g, 236, 312, "a★  never taken", { "font-size": 12.5, fill: C.red, "font-weight": 700 });
      TX(g, 236, 330, "→ extrapolated optimistically", { "font-size": 11.5, fill: C.red });
      TX(g, 62, 366, "max picks a★: fabricated value → bootstrapping", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
      TX(g, 62, 384, "compounds the overestimation every iteration (Eq. 1).", { "font-size": 12.5, fill: C.sub });
      /* right card: SARSA-style */
      S("rect", { x: 470, y: 148, width: 444, height: 250, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 486, 178, "SARSA-STYLE · TARGET  r + γ·Q̂(s′,a′)  (Eq. 2)", { "font-size": 13.5, "font-weight": 800, fill: C.blue });
      var vals = [10, 2.3, 0.5, 0.1, 0.02], xs0 = 500, gap = 78;
      for (var i = 0; i < 5; i++) {
        S("circle", { cx: xs0 + i * gap, cy: 240, r: 13, fill: i === 0 ? C.teal : "none", stroke: i === 0 ? C.teal : C.grey, "stroke-width": 2 }, g);
        TX(g, xs0 + i * gap - 8, 245, "s" + i, { "font-size": 11, "font-weight": 700, fill: i === 0 ? "#04231c" : C.sub });
        if (i < 4) { S("line", { x1: xs0 + i * gap + 13, y1: 240, x2: xs0 + (i + 1) * gap - 13, y2: 240, stroke: C.dim, "stroke-width": 1.5 }, g); arrowHead(xs0 + (i + 1) * gap - 13, 240, "r", C.dim, g); }
        TX(g, xs0 + i * gap - 14, 272, "V ≈ " + vals[i], { "font-size": 11.5, fill: i === 0 ? C.teal : C.red, "font-weight": 700 });
      }
      TX(g, 486, 208, "goal reward 10 at s₀; dataset actions only — safe,", { "font-size": 12.5, fill: C.sub });
      TX(g, 486, 306, "but value collapses ×10 per step back from the goal.", { "font-size": 12.5, fill: C.red, "font-weight": 700 });
      TX(g, 486, 330, "One-step evaluation cannot propagate past sparse data:", { "font-size": 12.5, fill: C.sub });
      TX(g, 486, 348, "no stitching (Fig. 2c). The fix must stay in the data", { "font-size": 12.5, fill: C.sub });
      TX(g, 486, 366, "yet propagate MANY steps → expectile regression.", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      TX(g, 40, 448, "Both classical targets fail offline: one extrapolates, the other cannot propagate.", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
      TX(g, 40, 472, "IQL: replace the max with an expectile of the in-support Q-values (Eq. 5).", { "font-size": 14.5, fill: C.teal, "font-weight": 700 });
    });

  /* ================= Scene 2 — the expectile loss ================= */
  step("Step 2: The expectile loss L²_τ(u) = |τ − 1(u<0)|·u² is an asymmetric squared loss. At τ = 0.5 it is ordinary least squares — the fit lands at the conditional MEAN. With τ = 0.9, residuals on one side cost 9× the other, dragging the fit toward the TOP of the data; as τ → 1 it approaches the maximum over in-support values (Fig. 1 left).",
    "Asymmetric squared loss: τ = 0.5 mean · τ → 1 in-support max",
    function (g) {
      TX(g, 40, 124, "Expectile regression (Fig. 1, left): one loss, two fits", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* axes */
      var x0 = 90, y0 = 330, w = 340, h = 150;
      S("line", { x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: x0 + w / 2, y1: y0, x2: x0 + w / 2, y2: y0 - h, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, x0 + w / 2 - 10, y0 + 22, "u = 0", { "font-size": 11.5, fill: C.dim });
      TX(g, x0 + w + 6, y0 + 22, "u", { "font-size": 12.5, fill: C.dim });
      TX(g, x0 + w / 2 + 6, y0 - h - 6, "L²τ(u)", { "font-size": 12.5, fill: C.dim });
      /* tau=0.5 curve */
      var pM = "", pA = "";
      for (var i = 0; i <= 60; i++) {
        var u = -1 + i * (2 / 60);
        var x = x0 + w / 2 + u * (w / 2 - 14);
        var wgt = u < 0 ? 0.5 : 0.5;
        pM += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + (y0 - h * wgt * u * u * 1.05).toFixed(1);
        var wgt2 = u < 0 ? 0.9 : 0.1;
        pA += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + (y0 - h * wgt2 * u * u * 1.05).toFixed(1);
      }
      S("path", { d: pM, fill: "none", stroke: C.grey, "stroke-width": 2.5, "stroke-dasharray": "6 4" }, g);
      S("path", { d: pA, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      TX(g, x0 + 20, y0 - h * 0.72, "τ = 0.5  ·  symmetric", { "font-size": 12.5, fill: C.sub, "font-weight": 700 });
      TX(g, x0 + w - 130, y0 - h * 0.28, "τ = 0.9: 9:1 skew", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      /* right: data + two fits */
      var rx = 520, ry = 150, rw = 380, rh = 190;
      S("rect", { x: rx, y: ry, width: rw, height: rh, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, rx + 16, ry + 26, "fit a value to Q̂(s,·) at one state", { "font-size": 13, "font-weight": 700, fill: C.ink });
      var pts = [0.18, 0.34, 0.42, 0.62, 0.86];
      for (var j = 0; j < pts.length; j++) {
        S("circle", { cx: rx + 40 + j * 66, cy: ry + rh - 30 - pts[j] * (rh - 80), r: 5.5, fill: C.blue }, g);
      }
      var ym = ry + rh - 30 - 0.484 * (rh - 80), yt = ry + rh - 30 - 0.82 * (rh - 80);
      S("line", { x1: rx + 20, y1: ym, x2: rx + rw - 20, y2: ym, stroke: C.grey, "stroke-width": 2.5, "stroke-dasharray": "6 4" }, g);
      S("line", { x1: rx + 20, y1: yt, x2: rx + rw - 20, y2: yt, stroke: C.teal, "stroke-width": 3 }, g);
      TX(g, rx + 16, ym - 8, "τ = 0.5 → mean", { "font-size": 12, fill: C.sub, "font-weight": 700 });
      TX(g, rx + 16, yt - 8, "τ = 0.9 → near top", { "font-size": 12, fill: C.teal, "font-weight": 700 });
      TX(g, rx + 40, ry + rh - 12, "dataset actions only (Fig. 1 right)", { "font-size": 11.5, fill: C.dim });
      TX(g, 40, 448, "L²τ(u) = |τ − 1(u<0)|·u²   ·   τ = 0.5 is plain MSE; τ → 1 approaches the in-support MAXIMUM (Lemma 1, Thm 3).", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
      TX(g, 40, 472, "Same data, same loss family — τ is the only knob that decides how optimistic the fit is.", { "font-size": 14.5, fill: C.teal, "font-weight": 700 });
    });

  /* ================= Scene 3 — fitting V ================= */
  step("Step 3: IQL fits the state value V by expectile-regressing the target Q-values of the DATASET actions only (Eq. 5). Corollary 2.1: for every τ < 1 the estimate stays at or below the best in-support optimal value; Theorem 3: as τ → 1 it converges to exactly that. No action outside the data is ever evaluated — conservatism is structural, not a penalty term.",
    "V = expectile of in-support Q · Thm 3: τ → 1 gives the in-support max",
    function (g) {
      TX(g, 40, 124, "One V update: regress onto in-support Q, weighted to the top", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* left: scatter with three fits */
      var x0 = 80, y0 = 380, w = 380, h = 200;
      S("line", { x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y0 - h, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, x0 + w - 120, y0 + 24, "action a at s", { "font-size": 12, fill: C.dim });
      TX(g, x0 - 8, y0 - h - 8, "Q̂(s,a)", { "font-size": 12.5, fill: C.dim });
      var qv = [0.15, 0.30, 0.42, 0.55, 0.78, 0.90];
      for (var i = 0; i < qv.length; i++) {
        S("circle", { cx: x0 + 34 + i * 58, cy: y0 - qv[i] * (h - 20), r: 6, fill: C.blue }, g);
      }
      /* OOD action */
      var oox = x0 + 34 + 6.1 * 58, ooy = y0 - 1.08 * (h - 20);
      S("path", { d: "M 0 -9 L 2.6 -2.8 L 9 -2.8 L 3.9 1.4 L 6.2 8 L 0 4 L -6.2 8 L -3.9 1.4 L -9 -2.8 L -2.6 -2.8 Z", fill: "none", stroke: C.red, "stroke-width": 1.8, transform: "translate(" + oox + "," + ooy + ")" }, g);
      TX(g, oox - 118, ooy - 6, "a★ OOD", { "font-size": 12, fill: C.red, "font-weight": 700 });
      S("line", { x1: oox - 12, y1: ooy + 12, x2: oox + 12, y2: ooy - 12, stroke: C.red, "stroke-width": 2 }, g);
      S("line", { x1: oox - 12, y1: ooy - 12, x2: oox + 12, y2: ooy + 12, stroke: C.red, "stroke-width": 2 }, g);
      var ym = y0 - 0.52 * (h - 20), yt = y0 - 0.84 * (h - 20), y99 = y0 - 0.97 * (h - 20);
      S("line", { x1: x0 + 10, y1: ym, x2: x0 + w - 10, y2: ym, stroke: C.grey, "stroke-width": 2.5, "stroke-dasharray": "6 4" }, g);
      S("line", { x1: x0 + 10, y1: yt, x2: x0 + w - 10, y2: yt, stroke: C.teal, "stroke-width": 3 }, g);
      S("line", { x1: x0 + 10, y1: y99, x2: x0 + w - 10, y2: y99, stroke: C.purple, "stroke-width": 2.5 }, g);
      TX(g, x0 + 16, ym - 8, "V(τ=0.5) = mean", { "font-size": 12, fill: C.sub, "font-weight": 700 });
      TX(g, x0 + 16, yt - 8, "V(τ=0.9)", { "font-size": 12, fill: C.teal, "font-weight": 700 });
      TX(g, x0 + w - 14, y99 - 8, "τ → 1: in-support max (Thm 3)", { "font-size": 12, fill: C.purple, "font-weight": 700, "text-anchor": "end" });
      /* right: equation + guarantee */
      S("rect", { x: 520, y: 150, width: 394, height: 230, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 540, 182, "Eq. 5 — the max-substitute", { "font-size": 14, "font-weight": 800, fill: C.ink });
      TX(g, 540, 212, "L_V(ψ) = E[ L²τ( Q̂(s,a) − Vψ(s) ) ]", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(g, 540, 236, "over (s,a) ~ D  —  dataset pairs only", { "font-size": 12.5, fill: C.sub });
      TX(g, 540, 268, "Guarantee (no OOD queries needed):", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
      TX(g, 540, 290, "· Vτ(s) ≤ max over in-support a of Q*(s,a)", { "font-size": 12.5, fill: C.sub });
      TX(g, 540, 310, "   for every τ < 1  (Corollary 2.1, Lemma 2)", { "font-size": 12, fill: C.dim });
      TX(g, 540, 332, "· τ → 1: Vτ(s) → that same maximum (Thm 3)", { "font-size": 12.5, fill: C.sub });
      TX(g, 540, 360, "Conservatism is structural — not a tuned penalty.", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      TX(g, 40, 448, "Eq. 6: learn Q against  r + γ·Vψ(s′)  — plain TD, but the target is the expectile value.", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
      TX(g, 40, 472, "Vψ(s′) already encodes the best in-support continuation → value propagates many steps back.", { "font-size": 14.5, fill: C.teal, "font-weight": 700 });
    });

  /* ================= Scene 4 — umaze stitching ================= */
  step("Step 4: The paper's toy umaze (Fig. 2): reward 10 at the goal, one optimal trajectory among 99 uniform-random ones, 0.25 chance of a random transition. One-step evaluation decays to zero right where value must persist (c). IQL with τ = 0.95 propagates the beacon backward through the data cell by cell (d) — stitching from a single good trajectory.",
    "Implicit policy evaluation = multi-step propagation over the data",
    function (g) {
      TX(g, 40, 124, "Toy umaze (Fig. 2): one good trajectory must teach the whole maze", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* maze cells: U shape. cols 0..8 rows 0..5; path: start(0,5) up left arm, across top, down right arm to goal(8,0) */
      var path = [[0,5],[0,4],[0,3],[0,2],[0,1],[1,1],[2,1],[3,1],[4,1],[5,1],[6,1],[7,1],[8,1],[8,0]];
      var cx = function (c) { return 120 + c * 44; };
      var cy = function (r) { return 160 + r * 40; };
      var cellEls = [];
      for (var i = 0; i < path.length; i++) {
        var e = S("rect", { x: cx(path[i][0]) - 16, y: cy(path[i][1]) - 16, width: 32, height: 32, rx: 5, fill: C.grey, opacity: 0.55 }, g);
        cellEls.push(e);
      }
      /* goal */
      TX(g, cx(8) - 26, cy(0) - 24, "goal · r = 10", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      TX(g, cx(0) - 34, cy(5) + 34, "start", { "font-size": 12, fill: C.sub });
      /* optimal trajectory line (teal) */
      var dOpt = "M" + cx(0) + " " + cy(5);
      for (var k = 1; k < path.length; k++) dOpt += " L" + cx(path[k][0]) + " " + cy(path[k][1]);
      S("path", { d: dOpt, fill: "none", stroke: C.teal, "stroke-width": 3, opacity: 0.9 }, g);
      /* random trajectories (dim squiggles around left arm base) */
      S("path", { d: "M" + cx(0) + " " + cy(5) + " q 30 -14 44 6 q 18 22 -6 30", fill: "none", stroke: C.dim, "stroke-width": 1.5, opacity: 0.7 }, g);
      S("path", { d: "M" + cx(1) + " " + cy(3) + " q -26 10 -18 34 q 8 20 34 12", fill: "none", stroke: C.dim, "stroke-width": 1.5, opacity: 0.7 }, g);
      S("path", { d: "M" + cx(2) + " " + cy(4) + " q 24 -20 40 -2", fill: "none", stroke: C.dim, "stroke-width": 1.5, opacity: 0.7 }, g);
      TX(g, 150, 330, "99 random trajectories", { "font-size": 12, fill: C.dim });
      TX(g, 150, 348, "+ 1 optimal (teal)", { "font-size": 12, fill: C.teal, "font-weight": 700 });
      /* value propagation animation */
      var valTx = TX(g, 700, 190, "", { "font-size": 13, "font-weight": 700, fill: C.teal });
      TX(g, 640, 160, "V propagates backward from the goal", { "font-size": 13.5, "font-weight": 800, fill: C.ink });
      TX(g, 640, 214, "τ = 0.95, γ = 0.9 — each lit cell inherits the", { "font-size": 12, fill: C.sub });
      TX(g, 640, 232, "best in-support continuation via the Eq. 6 target.", { "font-size": 12, fill: C.sub });
      S("rect", { x: 640, y: 250, width: 274, height: 76, rx: 8, fill: "none", stroke: C.red, "stroke-width": 1.2 }, g);
      TX(g, 654, 274, "one-step eval (Fig. 2c): V ≈ 0 three", { "font-size": 11.5, fill: C.red, "font-weight": 700 });
      TX(g, 654, 292, "cells from the goal — dies before it can", { "font-size": 11.5, fill: C.red });
      TX(g, 654, 310, "cross the gap. No stitching.", { "font-size": 11.5, fill: C.red });
      TX(g, 640, 352, "IQL (Fig. 2d): near-optimal landscape from ONE", { "font-size": 12, fill: C.teal, "font-weight": 700 });
      TX(g, 640, 370, "good trajectory among a hundred random ones.", { "font-size": 12, fill: C.teal, "font-weight": 700 });
      var lit0 = 0;
      return {
        update: function (t) {
          var n = Math.round(ease(t) * path.length);
          for (var i = 0; i < path.length; i++) {
            var lit = i >= path.length - n;
            cellEls[i].setAttribute("fill", lit ? C.teal : C.grey);
            cellEls[i].setAttribute("opacity", lit ? 0.85 : 0.4);
          }
          valTx.textContent = n > 0 ? "lit: " + n + " / " + path.length + " cells" : "";
        }
      };
    });

  /* ================= Scene 5 — AWR policy extraction ================= */
  step("Step 5: The policy is extracted LAST, by advantage-weighted regression (Eq. 7): weighted maximum likelihood on the dataset, weight = exp(β·advantage). Above-average actions get exponentially more weight; below-average ones vanish. Because the policy never enters the V or Q regressions, there is no feedback loop in which OOD preferences corrupt the values.",
    "Policy extracted last from frozen values — no feedback loop",
    function (g) {
      TX(g, 40, 124, "Advantage-weighted regression: dataset actions, exponentially weighted", { "font-size": 19, "font-weight": 800, fill: C.ink });
      var advs = [1.5, 0.8, 0.2, -0.3, -1.0], beta = 3.0;
      var x0 = 110, y0 = 380, maxw = Math.exp(beta * 1.5);
      var bars = [];
      for (var i = 0; i < 5; i++) {
        var x = x0 + i * 120;
        var hgt = Math.max(4, Math.exp(beta * advs[i]) / maxw * 190);
        var col = advs[i] > 0 ? C.teal : C.red;
        bars.push(S("rect", { x: x, y: y0, width: 64, height: 0, rx: 4, fill: col, opacity: 0.9 }, g));
        TX(g, x + 4, y0 + 24, "a" + (i + 1), { "font-size": 13, "font-weight": 700, fill: C.ink });
        TX(g, x - 4, y0 + 44, "adv " + (advs[i] > 0 ? "+" : "") + advs[i].toFixed(1), { "font-size": 11.5, fill: C.sub });
      }
      S("line", { x1: x0 - 20, y1: y0, x2: x0 + 4 * 120 + 90, y2: y0, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, x0 + 4 * 120 + 60, y0 - 8, "", { "font-size": 1 });
      var wtTx = TX(g, 110, y0 - 210, "", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
      TX(g, 700, 170, "Eq. 7", { "font-size": 14, "font-weight": 800, fill: C.ink });
      TX(g, 700, 196, "Lπ(φ) = E[ w · log πφ(a|s) ]", { "font-size": 14, "font-weight": 700, fill: C.purple });
      TX(g, 700, 216, "w = exp( β ( Q̂(s,a) − Vψ(s)) )", { "font-size": 14, "font-weight": 700, fill: C.purple });
      TX(g, 700, 248, "β = 3.0 MuJoCo · 10.0 AntMaze", { "font-size": 12, fill: C.sub });
      TX(g, 700, 266, "β → 0: behavior cloning", { "font-size": 12, fill: C.sub });
      TX(g, 700, 284, "β → ∞: greedy in-support pick", { "font-size": 12, fill: C.sub });
      S("rect", { x: 700, y: 302, width: 214, height: 74, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 1.2 }, g);
      TX(g, 712, 326, "values FROZEN while π trains;", { "font-size": 11.5, fill: C.teal, "font-weight": 700 });
      TX(g, 712, 344, "π never touches V or Q losses", { "font-size": 11.5, fill: C.teal });
      TX(g, 712, 362, "→ no OOD corruption loop", { "font-size": 11.5, fill: C.teal });
      TX(g, 40, 448, "Weights shown: exp(3·adv) — the best action gets ~90× the weight of a middling one.", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
      TX(g, 40, 472, "This extraction style is also why IQL fine-tunes online better than CQL-style policies (Table 2).", { "font-size": 14.5, fill: C.teal, "font-weight": 700 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 5; i++) {
            var hgt = Math.max(4, Math.exp(beta * advs[i]) / maxw * 190) * e;
            bars[i].setAttribute("height", hgt.toFixed(1));
            bars[i].setAttribute("y", (y0 - hgt).toFixed(1));
          }
          wtTx.textContent = e > 0.85 ? "exp(3·adv): 90 · 11 · 1.8 · 0.4 · 0.05" : "";
        }
      };
    });

  /* ================= Scene 6 — headline results ================= */
  step("Step 6: Headline: IQL wins the D4RL totals — 1070.4 vs CQL 1002.1, one-step RL 809.9, DT 784.8, BC 566.9 (Table 1) — and the margin is concentrated exactly where stitching matters: AntMaze 378.0 vs CQL's 303.6, with per-task sweeps like large-diverse 47.5 vs 14.9. It also fine-tunes best online: 408.2 → 597.7 after 1M online steps (Table 2). All in ~20 minutes on one GPU.",
    "D4RL total 1070.4 · AntMaze 378.0 · fine-tune 408.2 → 597.7",
    function (g) {
      TX(g, 40, 124, "D4RL AntMaze total (normalized score, Table 1)", { "font-size": 19, "font-weight": 800, fill: C.ink });
      var rows = [["IQL (Ours)", 378.0, C.teal], ["CQL", 303.6, C.blue], ["One-step RL", 125.3, C.purple], ["DT", 112.2, C.orange], ["BC", 100.2, C.grey]];
      var y = 170, bw = function (v) { return v * 0.95; };
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        TX(g, 46, y + 20, rows[i][0], { "font-size": 14, "font-weight": 700, fill: rows[i][2] === C.grey ? C.sub : rows[i][2] });
        bars.push(S("rect", { x: 210, y: y, width: 0, height: 28, rx: 5, fill: rows[i][2], opacity: 0.9 }, g));
        var lab = TX(g, 216, y + 20, "", { "font-size": 13.5, "font-weight": 800, fill: C.ink });
        y += 44;
        rows[i].push(lab);
      }
      TX(g, 46, y + 16, "locomotion-v2 total: IQL 692.4 vs CQL 698.5 — ties where data is dense;", { "font-size": 13.5, fill: C.sub });
      TX(g, 46, y + 38, "AntMaze needs stitching: IQL 378.0 vs 303.6, and on large-diverse 47.5 vs 14.9.", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 640, y: 160, width: 274, height: 150, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 656, 188, "Online fine-tuning (Table 2)", { "font-size": 13.5, "font-weight": 800, fill: C.ink });
      TX(g, 656, 214, "IQL   408.2 → 597.7", { "font-size": 13.5, "font-weight": 700, fill: C.teal });
      TX(g, 656, 236, "CQL   182.8 → 241.0", { "font-size": 13, fill: C.sub });
      TX(g, 656, 256, "AWAC  154.4 → 211.4", { "font-size": 13, fill: C.sub });
      TX(g, 656, 284, "hand-v0: 38.1 → 124.0", { "font-size": 12.5, fill: C.sub });
      S("rect", { x: 640, y: 330, width: 274, height: 76, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 656, 358, "τ = 0.9 beats 0.7 and 0.5 on every", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      TX(g, 656, 378, "AntMaze dataset (Fig. 3) — the one", { "font-size": 12.5, fill: C.teal });
      TX(g, 656, 396, "knob that buys multi-step gains.", { "font-size": 12.5, fill: C.teal });
      TX(g, 40, 448, "Total across 15 datasets: IQL 1070.4 · CQL 1002.1 · one-step RL 809.9 · DT 784.8 · BC 566.9.", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
      TX(g, 40, 472, "Runtime 20 min / 1 GPU (CQL 80m, DT 960m) — offline RL got simple AND fast.", { "font-size": 14.5, fill: C.teal, "font-weight": 700 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < rows.length; i++) {
            var wpx = bw(rows[i][1]) * e;
            bars[i].setAttribute("width", wpx.toFixed(1));
            rows[i][3].setAttribute("x", (210 + wpx + 8).toFixed(1));
            rows[i][3].textContent = e > 0.5 ? rows[i][1].toFixed(1) : "";
          }
        }
      };
    });
  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Offline Reinforcement Learning with Implicit Q-Learning", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Kostrikov, Nair, Levine — ICLR 2021 — expectile regression replaces the max; no OOD action queries", { "font-size": 17, fill: C.sub });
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