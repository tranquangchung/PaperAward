/* Convergence analysis of ADMM for a family of nonconvex problems
 * (Hong, Luo, Razaviyayn - ICASSP 2015, journal version SIOPT 2016).
 * First global convergence proof for nonconvex ADMM with NO assumptions on
 * the iterates: O(1/eps) rate, any number of blocks, computable penalty bounds.
 * Theory paper - curves are schematics of the theorems, labeled as such.
 * Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/admm-nonconvex-icassp2015.js"></script>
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
    blue: "#5aa7f0"
  };

  /* arrow: line from (x1,y1) to (x2,y2) with a small head at the end */
  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
  }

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

  /* ============ scene 1 — the problem and the mystery ============ */
  step("ADMM minimizes separable objectives under linear constraints by alternating block minimizations and dual updates. Practitioners ran it on nonconvex problems - phase retrieval, tensor decomposition, matrix completion - but every 'convergence proof' quietly assumed the iterates behaved.",
    "Nonconvex objective + linear coupling constraint: a 40-year-old mystery.",
    function (g) {
      var els = [], k;
      /* problem panel */
      els.push(S("rect", { x: 60, y: 125, width: 400, height: 230, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 80, 158, "the problem (1.1)", { "font-size": 14, "font-weight": 700, fill: C.dim }));
      els.push(TX(g, 80, 190, "min  Σ gₖ(xₖ) + ℓ(x₁, …, x_K)", { "font-size": 18, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 80, 218, "s.t.  Σ Aₖxₖ = q,   xₖ ∈ Xₖ", { "font-size": 16, fill: C.sub }));
      els.push(TX(g, 80, 248, "gₖ smooth but maybe NONCONVEX:", { "font-size": 13, fill: C.red }));
      els.push(S("path", { d: "M80,320 C120,275 150,330 190,295 S270,335 310,290 S390,330 440,300", stroke: C.red, "stroke-width": 2.5, fill: "none", opacity: 0 }, g));
      /* ADMM loop */
      els.push(TX(g, 560, 148, "classical ADMM", { "font-size": 14, "font-weight": 700, fill: C.dim }));
      els.push(S("rect", { x: 560, y: 165, width: 330, height: 48, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 725, 195, "minimize L over each block xₖ", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
      els.push(S("rect", { x: 560, y: 255, width: 330, height: 48, rx: 8, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 725, 285, "dual step:  y ← y + ρ(q − Ax)", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 620, 217, 620, 251, C.dim, false));
      els.push.apply(els, ARW(g, 830, 251, 830, 217, C.dim, true));
      els.push(TX(g, 560, 335, "repeat sweeps t = 1, 2, 3, …", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 560, 358, "fast in practice - slow on theory.", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.red, label: "variable blocks, objective maybe nonconvex" },
        { x: 660, c: C.teal, label: "iterate-free convergence proofs before 2015" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["K", "0"]);
        }
      };
    });

  /* ============ scene 2 — the augmented Lagrangian ============ */
  step("The augmented Lagrangian adds a multiplier term and a quadratic penalty rho/2 on constraint violation. The penalty is the hero: when rho is large enough, every block subproblem becomes strongly convex - even though g_k is not. The bounds rho_k gamma_k > 2 L_k^2 and rho_k >= L_k are computable from the problem data.",
    "One quadratic spring: large penalty = strongly convex subproblems.",
    function (g) {
      var els = [], k;
      els.push(S("rect", { x: 60, y: 122, width: 840, height: 86, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 80, 155, "L(x; y)  =  Σ gₖ(xₖ) + ℓ(x)  +  ⟨y, q − Ax⟩  +  (ρ/2) ‖q − Ax‖²", { "font-size": 19, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 80, 186, "objective  +  multiplier term  +  quadratic penalty on constraint violation", { "font-size": 13, fill: C.dim }));
      els.push(S("rect", { x: 60, y: 235, width: 410, height: 96, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 80, 265, "primal: exact min over each xₖ", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 80, 290, "strongly convex when ρ large -", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 80, 310, "unique minimizer, well-defined step", { "font-size": 13, fill: C.sub }));
      els.push(S("rect", { x: 490, y: 235, width: 410, height: 96, rx: 8, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 510, 265, "dual: one ascent step", { "font-size": 15, "font-weight": 700, fill: C.blue }));
      els.push(TX(g, 510, 290, "consensus form:  yₖ ← yₖ + ρₖ(xₖ − x₀)", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 510, 310, "updated only when its block moves", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 80, 372, "Assumption A2 (checkable!):  ρₖ γₖ(ρₖ) > 2Lₖ²  and  ρₖ ≥ Lₖ,  with γₖ = strong-convexity modulus of the subproblem.", { "font-size": 14, fill: C.orange }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.orange, label: "penalty must be large (computable bound)" },
        { x: 660, c: C.teal, label: "effect: every subproblem strongly convex" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["ρ ↑", "γₖ > 0"]);
        }
      };
    });

  /* ============ scene 3 — the key identity (Lemma 2.1) ============ */
  step("Lemma 2.1: because the x_k-update and the y_k-update happen in the same iteration, optimality gives grad g_k(x_k to the t+1) = -y_k to the t+1. The multiplier is a shadow of the primal step, so Lipschitz gradients bound dual change by primal change. The 'differences go to zero' that earlier papers assumed is now derived.",
    "The dual variable is the negative gradient of the local term.",
    function (g) {
      var els = [], k;
      els.push(S("rect", { x: 90, y: 140, width: 170, height: 56, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 175, 174, "xₖ,  yₖ  (iter. t)", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle" }));
      els.push(S("rect", { x: 360, y: 140, width: 190, height: 56, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 455, 166, "xₖᵗ⁺¹", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 455, 186, "exact minimization", { "font-size": 11, fill: C.dim, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 264, 168, 356, 168, C.teal, false));
      els.push(TX(g, 312, 156, "primal step", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push(S("rect", { x: 360, y: 290, width: 190, height: 56, rx: 8, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 455, 316, "yₖᵗ⁺¹", { "font-size": 16, "font-weight": 800, fill: C.blue, "text-anchor": "middle" }));
      els.push(TX(g, 455, 336, "dual step", { "font-size": 11, fill: C.dim, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 175, 200, 400, 286, C.blue, false));
      els.push(TX(g, 210, 258, "same iteration!", { "font-size": 12, fill: C.dim }));
      els.push(S("rect", { x: 90, y: 372, width: 780, height: 0, rx: 0, fill: "none", stroke: "none", opacity: 0 }, g));
      els.push(S("rect", { x: 600, y: 130, width: 310, height: 216, rx: 8, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 755, 165, "∇gₖ(xₖᵗ⁺¹) = −yₖᵗ⁺¹", { "font-size": 21, "font-weight": 800, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 755, 195, "the identity (eq. 2.17)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 755, 235, "‖yₖᵗ⁺¹ − yₖᵗ‖  ≤  Lₖ ‖xₖᵗ⁺¹ − xₖᵗ‖", { "font-size": 17, "font-weight": 700, fill: C.orange, "text-anchor": "middle" }));
      els.push(TX(g, 755, 265, "Lipschitz gradient bound (Lemma 2.1)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 755, 300, "primal stops moving", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      els.push(TX(g, 755, 320, "⇒ dual cannot run away", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "grad gₖ at the new iterate = −multiplier" },
        { x: 660, c: C.orange, label: "dual change ≤ Lₖ × primal change" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["identity", "bound"]);
        }
      };
    });
  /* ============ scene 4 — the Lyapunov descent ============ */
  step("With the penalty condition, a Lyapunov function - objective plus multiplier and consensus terms - drops every sweep: the drop is bounded by (gamma_k/2 - L_k^2/rho_k) times the squared step. It is also bounded below by min f, so it converges, and the telescoping drops force the primal-dual differences to vanish. Nothing was assumed about the iterates.",
    "A potential that can only fall, and never crosses its floor.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 70, 148, "ℒ falls every sweep:", { "font-size": 16, "font-weight": 800, fill: C.ink }));
      els.push(TX(g, 70, 178, "Δℒ ≤ Σ (γₖ/2 − Lₖ²/ρₖ) ‖Δxₖ‖²", { "font-size": 16, fill: C.orange }));
      els.push(TX(g, 70, 202, "< 0  when  ρₖ γₖ(ρₖ) > 2Lₖ²", { "font-size": 15, fill: C.sub }));
      els.push(TX(g, 70, 232, "ℒ ≥ min f  ⇒  ℒ converges", { "font-size": 15, fill: C.sub }));
      els.push(TX(g, 70, 256, "telescoping ⇒ steps go to 0", { "font-size": 15, fill: C.sub }));
      els.push(TX(g, 70, 286, "(Lemmas 2.2 and 2.3)", { "font-size": 12, fill: C.dim }));
      /* axes */
      els.push.apply(els, ARW(g, 560, 380, 560, 130, C.dim, false));
      els.push.apply(els, ARW(g, 560, 380, 895, 380, C.dim, false));
      els.push(TX(g, 540, 140, "ℒ", { "font-size": 15, "font-weight": 700, fill: C.dim }));
      els.push(TX(g, 880, 400, "t", { "font-size": 15, "font-weight": 700, fill: C.dim }));
      /* asymptote */
      els.push(S("line", { x1: 560, y1: 368, x2: 890, y2: 368, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 4", opacity: 0 }, g));
      els.push(TX(g, 700, 362, "min f  (lower bound)", { "font-size": 12, fill: C.orange }));
      /* schematic decreasing curve */
      els.push(S("path", { d: "M570,152 C610,210 640,260 690,296 C740,330 800,350 880,358", stroke: C.teal, "stroke-width": 3, fill: "none", opacity: 0 }, g));
      for (k = 0; k < 6; k++) {
        var pts = [[570, 152], [622, 232], [668, 282], [722, 315], [786, 340], [860, 355]];
        els.push(S("circle", { cx: pts[k][0], cy: pts[k][1], r: 3.5, fill: C.teal, opacity: 0 }, g));
      }
      els.push(TX(g, 610, 112, "schematic — a theorem, not data", { "font-size": 12, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "ℒ strictly decreases each sweep" },
        { x: 660, c: C.blue, label: "primal-dual differences → 0 (derived)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["ℒ ↓", "Δ → 0"]);
        }
      };
    });

  /* ============ scene 5 — Theorem 2.4 and the O(1/eps) rate ============ */
  step("Theorem 2.4: the feasibility gap goes to zero and every limit point is stationary - the multi-block version of first-order optimality. If the sets are compact, the whole sequence converges. Theorem 2.5 upgrades this to a rate: the stationarity-plus-feasibility measure P(t) falls like C/t, so reaching tolerance epsilon takes O(1/epsilon) iterations - the optimal worst-case rate.",
    "Not just convergence - an optimal worst-case rate.",
    function (g) {
      var els = [], k;
      els.push(S("rect", { x: 60, y: 122, width: 440, height: 160, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 80, 152, "Theorem 2.4  (convergence)", { "font-size": 15, "font-weight": 800, fill: C.teal }));
      els.push(TX(g, 80, 182, "feasibility gap  ‖xₖ − x₀‖ → 0", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 206, "every limit point is stationary:", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 230, "0 = ∇gₖ(xₖ*) + yₖ*   for each block k", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 80, 256, "compact Xₖ ⇒ the whole sequence converges", { "font-size": 13, fill: C.dim }));
      els.push(S("rect", { x: 60, y: 300, width: 440, height: 96, rx: 8, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 80, 330, "Theorem 2.5  (rate)", { "font-size": 15, "font-weight": 800, fill: C.blue }));
      els.push(TX(g, 80, 358, "T(ε)  ≤  C · (L(x¹) − f̲) / ε", { "font-size": 17, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 80, 382, "P(t) = ‖∇L̃‖² + Σ‖xₖ − x₀‖²  ≤  C/t", { "font-size": 13, fill: C.sub }));
      /* right: schematic 1/t curve */
      els.push(TX(g, 630, 118, "P(t) ≤ C/t — schematic", { "font-size": 12, fill: C.dim }));
      els.push.apply(els, ARW(g, 620, 375, 620, 132, C.dim, false));
      els.push.apply(els, ARW(g, 620, 375, 900, 375, C.dim, false));
      els.push(S("path", { d: "M640,160 C660,255 690,300 740,325 C800,350 850,355 895,358", stroke: C.blue, "stroke-width": 3, fill: "none", opacity: 0 }, g));
      els.push(S("line", { x1: 620, y1: 340, x2: 900, y2: 340, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 4", opacity: 0 }, g));
      els.push(TX(g, 906, 344, "ε", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(S("line", { x1: 795, y1: 340, x2: 795, y2: 375, stroke: C.orange, "stroke-width": 1.2, "stroke-dasharray": "3 3", opacity: 0 }, g));
      els.push(TX(g, 762, 398, "T(ε)", { "font-size": 13, "font-weight": 700, fill: C.orange }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "stationary limit points, iterate-free" },
        { x: 660, c: C.blue, label: "O(1/ε) iterations — optimal rate" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["∇L̃ → 0", "O(1/ε)"]);
        }
      };
    });

  /* ============ scene 6 — headline: any K blocks ============ */
  step("The same machinery handles the sharing reformulation - many blocks talking through ONE shared variable x_0. Corollary 3.5 (all convex, g_k and l convex): penalty rho > sqrt(2) L suffices, and the paper's result covers the multi-block case.",
    "Any number of blocks. Convex case: rho > sqrt(2) L is enough.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 132, "sharing form (3.2):  min Σ gₖ(xₖ) + ℓ(Σ Aₖxₖ)  — one shared variable", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      var names = ["x₀", "x₁", "x₂", "x_K"];
      for (k = 0; k < 4; k++) {
        var y = 160 + k * 46;
        els.push(S("rect", { x: 90, y: y, width: 96, height: 34, rx: 6, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
        els.push(TX(g, 138, y + 23, names[k], { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
        els.push.apply(els, ARW(g, 190, y + 17, 336, 244, C.dim, true));
      }
      els.push(S("rect", { x: 344, y: 222, width: 190, height: 44, rx: 8, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 439, 250, "Σ Aₖxₖ = x₀", { "font-size": 16, "font-weight": 800, fill: C.blue, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 538, 244, 606, 244, C.blue, false));
      els.push(S("rect", { x: 614, y: 222, width: 96, height: 44, rx: 8, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 662, 251, "x₀", { "font-size": 17, "font-weight": 800, fill: C.orange, "text-anchor": "middle" }));
      els.push(TX(g, 80, 390, "was open even for convex multi-block ADMM - the single shared constraint (Algorithm 4) is the trick.", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 760, 160, "Theorem 3.4", { "font-size": 15, "font-weight": 800, fill: C.teal }));
      els.push(TX(g, 760, 185, "any K blocks,", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 760, 205, "nonsmooth gₖ OK,", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 760, 225, "ρ large enough", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 760, 262, "Corollary 3.5", { "font-size": 15, "font-weight": 800, fill: C.blue }));
      els.push(TX(g, 760, 287, "fully convex case:", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 760, 311, "ρ > √2 · L", { "font-size": 18, "font-weight": 800, fill: C.ink }));
      els.push(TX(g, 760, 334, "suffices — no dual step", { "font-size": 12, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "blocks in the sharing reformulation" },
        { x: 660, c: C.orange, label: "penalty in the convex case" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["any K", "ρ > √2 L"]);
        }
      };
    });

  /* ============ engine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Why nonconvex ADMM works", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hong, Luo & Razaviyayn (ICASSP 2015): convergence proof for nonconvex ADMM without assuming the iterates", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      return { g: g, build: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0b0e12;border-top:1px solid " + C.line + ";";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var prevB = document.createElement("button"); prevB.textContent = "Prev"; prevB.style.cssText = btnCss;
    var playB = document.createElement("button"); playB.textContent = "Pause"; playB.style.cssText = btnCss;
    var nextB = document.createElement("button"); nextB.textContent = "Next"; nextB.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);

    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = {
      idx: isFinite(qStep) ? clamp(qStep - 1, 0, scenes.length - 1) : 0,
      t: 1,
      playing: false,
      last: 0,
      raf: 0
    };
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq && mq.matches && !isFinite(qStep)) { state.t = 1; state.playing = false; }
    else if (!isFinite(qStep)) state.playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.style.display = (i === state.idx) ? "" : "none";
      scenes[state.idx].build.update(clamp(state.t, 0, 1));
      footerTx.textContent = STEPS[state.idx].footer;
      capTx.textContent = STEPS[state.idx].caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      playB.textContent = state.playing ? "Pause" : "Play";
    }

    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last;
      state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }

    prevB.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    nextB.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    playB.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };

    state.raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(state.raf);
      root.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();