/* config-icml2023 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/sparse-rcnn-cvpr2021.js.
 * Usage: <script src="assets/anim/config-icml2023.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* deterministic PRNG so every visitor sees the same frames */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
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

  /* ============ scene 1 — the problem: expensive black box + constraints ============ */
  step("Step 1 — minimize an expensive black box, but every probe must respect g(x) ≤ 0.",
    "one evaluation can be days of simulation — a wrong step into the red zone is wasted or worse",
    function (g) {
      var i, a = [];
      TX(g, 60, 132, "true objective f  (unobserved)", { "font-size": 15, fill: C.blue });
      S("rect", { x: 60, y: 148, width: 400, height: 210, rx: 8, fill: "rgba(90,167,240,0.04)", stroke: C.grey, "stroke-width": 1.5 }, g);
      /* feasible zone tint + infeasible zone tint */
      a.push(S("rect", { x: 310, y: 149, width: 149, height: 208, fill: "rgba(244,88,122,0.08)" }, g));
      /* f(x) parabola with min at x=430 (inside the infeasible zone) */
      var d = "M";
      for (i = 0; i <= 60; i++) {
        var px = 66 + i * 6.3;
        var v = Math.pow((px - 430) / 360, 2);
        var py = 175 + v * 165;
        d += (i ? " L" : "") + px.toFixed(1) + " " + py.toFixed(1);
      }
      a.push(S("path", { d: d, fill: "none", stroke: C.blue, "stroke-width": 2.5, "stroke-dasharray": "7 5" }, g));
      a.push(S("path", { d: "M310 149 L310 357", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "4 4" }, g));
      a.push(TX(g, 316, 168, "g(x) = 0", { "font-size": 14, fill: C.orange }));
      a.push(TX(g, 120, 344, "feasible", { "font-size": 14, fill: C.teal }));
      a.push(TX(g, 370, 344, "infeasible", { "font-size": 14, fill: C.red }));
      /* best feasible point vs true (forbidden) minimum */
      a.push(S("path", { d: "M310 300 l-9 -16 h18 z", fill: C.teal }, g));
      a.push(TX(g, 176, 300, "best FEASIBLE x — what CONFIG targets", { "font-size": 14, fill: C.teal }));
      a.push(S("circle", { cx: 430, cy: 175, r: 6, fill: "none", stroke: C.red, "stroke-width": 2 }, g));
      a.push(TX(g, 336, 196, "true min — unreachable", { "font-size": 13, fill: C.red }));
      TX(g, 520, 132, "why this is hard", { "font-size": 15, fill: C.sub });
      a.push(TX(g, 520, 168, "• f and each g are black boxes, σ-sub-Gaussian noise", { "font-size": 14, fill: C.sub }));
      a.push(TX(g, 520, 196, "• one probe = one expensive simulation", { "font-size": 14, fill: C.sub }));
      a.push(TX(g, 520, 224, "• building P-controller: 1 eval = 11-day closed loop", { "font-size": 14, fill: C.sub }));
      a.push(TX(g, 520, 252, "• baselines waste probes on infeasible regions", { "font-size": 14, fill: C.sub }));
      a.push(TX(g, 520, 296, "CONFIG: never probe an infeasible point, detect true", { "font-size": 14, fill: C.teal }));
      a.push(TX(g, 520, 316, "infeasibility, and pay no regret for the constraints.", { "font-size": 14, fill: C.teal }));
      var cnt = makeCounters(g, [
        { x: 220, c: C.orange, label: "objective + constraint evaluations" },
        { x: 620, c: C.red, label: "evaluations that may not be feasible" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.14, 0, 1));
          cnt.set([t > 0.6 ? "T probes total" : "", t > 0.6 ? "none — ever" : ""]);
        }
      };
    });

  /* ============ scene 2 — GP surrogates with confidence bounds ============ */
  step("Step 2 — a Gaussian process per function: mean ± βσ confidence bounds.",
    "β grows with the max information gain γ, so bands shrink as data accumulates",
    function (g) {
      var i, a = [], obs = [[110, 280], [190, 236], [268, 210], [350, 236], [430, 240], [500, 242]];
      TX(g, 60, 132, "GP posterior for f (or any g):  μ(x) ± β·σ(x)", { "font-size": 15, fill: C.blue });
      S("rect", { x: 60, y: 148, width: 560, height: 220, rx: 8, fill: "rgba(90,167,240,0.04)", stroke: C.grey, "stroke-width": 1.5 }, g);
      /* band path */
      var up = "M", lo = "M";
      for (i = 0; i <= 56; i++) {
        var x = 66 + i * 10;
        var m = 265 - 60 * Math.exp(-Math.pow((x - 250) / 130, 2)) + 22 * Math.sin((x - 66) / 90);
        var s = 26 + 18 * Math.exp(-Math.pow((x - 620) / 260, 2)) * 0 + 30 * Math.pow(Math.abs(x - 620) / 560, 2) + 6;
        up += (i ? " L" : "") + x + " " + (m - s).toFixed(1);
        lo += (i ? " L" : "") + x + " " + (m + s).toFixed(1);
      }
      a.push(S("path", { d: (function () { var p = "M"; for (i = 0; i <= 56; i++) { var x = 66 + i * 10; var m = 265 - 60 * Math.exp(-Math.pow((x - 250) / 130, 2)) + 22 * Math.sin((x - 66) / 90); var s = 26 + 30 * Math.pow(Math.abs(x - 620) / 560, 2) + 6; p += (i ? " L" : "") + x + " " + (m - s).toFixed(1); } for (i = 56; i >= 0; i--) { x = 66 + i * 10; m = 265 - 60 * Math.exp(-Math.pow((x - 250) / 130, 2)) + 22 * Math.sin((x - 66) / 90); s = 26 + 30 * Math.pow(Math.abs(x - 620) / 560, 2) + 6; p += " L" + x + " " + (m + s).toFixed(1); } return p + " Z"; })(), fill: "rgba(90,167,240,0.14)", stroke: "none" }, g));
      var dm = "M";
      for (i = 0; i <= 56; i++) {
        var x2 = 66 + i * 10;
        var m2 = 265 - 60 * Math.exp(-Math.pow((x2 - 250) / 130, 2)) + 22 * Math.sin((x2 - 66) / 90);
        dm += (i ? " L" : "") + x2 + " " + m2.toFixed(1);
      }
      a.push(S("path", { d: dm, fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g));
      a.push(TX(g, 70, 170, "μ(x)  mean", { "font-size": 13, fill: C.blue }));
      a.push(TX(g, 480, 176, "u = μ + βσ (optimism)", { "font-size": 13, fill: C.purple }));
      a.push(TX(g, 480, 350, "l = μ − βσ (pessimism)", { "font-size": 13, fill: C.teal }));
      for (i = 0; i < obs.length; i++) {
        a.push(S("circle", { cx: obs[i][0], cy: obs[i][1], r: 5, fill: C.teal, opacity: 0.9 }, g));
      }
      a.push(TX(g, 70, 386, "● observed probes — bands pass through them, tightest near data", { "font-size": 13, fill: C.dim }));
      TX(g, 660, 148, "β schedule (Thm 4.3)", { "font-size": 15, fill: C.orange });
      a.push(TX(g, 660, 180, "β = B + σ√(2(γ+1", { "font-size": 15, fill: C.orange }));
      a.push(TX(g, 660, 202, "   + ln((N+1)/δ)))", { "font-size": 15, fill: C.orange }));
      a.push(TX(g, 660, 240, "γ = max information gain", { "font-size": 13, fill: C.dim }));
      a.push(TX(g, 660, 262, "of the GP after t−1 rounds", { "font-size": 13, fill: C.dim }));
      a.push(TX(g, 660, 300, "β grows slowly (√γ),", { "font-size": 13, fill: C.dim }));
      a.push(TX(g, 660, 320, "σ shrinks with data →", { "font-size": 13, fill: C.dim }));
      a.push(TX(g, 660, 340, "bands collapse to the truth.", { "font-size": 13, fill: C.dim }));
      var cnt = makeCounters(g, [{ x: 240, c: C.teal, label: "GP models: one for f, one per constraint" }]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.14, 0, 1));
          cnt.set([t > 0.6 ? "1 + m" : ""]);
        }
      };
    });

  /* ============ scene 3 — infeasibility screen ============ */
  step("Step 3 — screen first: if min LCB of some g is > 0, the problem is infeasible.",
    "Thm 5.1: wrong declared infeasible within T̄ ∝ 1/ε² steps — 50/50 detected, 16.3 on average",
    function (g) {
      var i, a = [];
      TX(g, 60, 132, "constraint surrogate g̅: even its pessimistic bound stays above 0", { "font-size": 15, fill: C.orange });
      S("rect", { x: 60, y: 148, width: 480, height: 200, rx: 8, fill: "rgba(245,166,35,0.04)", stroke: C.grey, "stroke-width": 1.5 }, g);
      S("path", { d: "M60 292 L540 292", stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, 64, 308, "0 — constraint boundary", { "font-size": 13, fill: C.sub });
      var d = "M", du = "M", dl = "M";
      for (i = 0; i <= 48; i++) {
        var x = 66 + i * 10;
        var m = 240 - 34 * Math.exp(-Math.pow((x - 300) / 160, 2)) + 14 * Math.sin((x - 66) / 70);
        var s = 20;
        d += (i ? " L" : "") + x + " " + m.toFixed(1);
        du += (i ? " L" : "") + x + " " + (m + s).toFixed(1);
        dl += (i ? " L" : "") + x + " " + (m - s).toFixed(1);
      }
      a.push(S("path", { d: du + dl.replace("M", " L") + " Z", fill: "rgba(245,166,35,0.13)" }, g));
      a.push(S("path", { d: d, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g));
      a.push(TX(g, 330, 166, "l(x) = μ − βσ  >  0 everywhere", { "font-size": 14, fill: C.orange }));
      /* stamp */
      a.push(S("rect", { x: 150, y: 306, width: 260, height: 40, rx: 8, fill: "rgba(244,88,122,0.12)", stroke: C.red, "stroke-width": 2 }, g));
      a.push(TX(g, 168, 333, "STOP → declare INFEASIBLE", { "font-size": 17, "font-weight": 800, fill: C.red }));
      TX(g, 590, 148, "why the screen is sound", { "font-size": 15, fill: C.teal });
      a.push(TX(g, 590, 182, "with prob ≥ 1−δ, the truth μ(x) lies in", { "font-size": 13, fill: C.dim }));
      a.push(TX(g, 590, 202, "[l(x), u(x)]  ∀x — the LCB is a floor.", { "font-size": 13, fill: C.dim }));
      a.push(TX(g, 590, 230, "So if l(x) > 0 ∀x, then g(x) > 0 ∀x:", { "font-size": 13, fill: C.dim }));
      a.push(TX(g, 590, 250, "no feasible point can exist.", { "font-size": 13, fill: C.dim }));
      a.push(TX(g, 590, 286, "Empirically (Table 3):", { "font-size": 13, fill: C.dim }));
      a.push(TX(g, 590, 306, "50 shifted instances → all declared", { "font-size": 13, fill: C.teal }));
      a.push(TX(g, 590, 326, "infeasible after 16.3 steps avg.", { "font-size": 13, fill: C.teal }));
      var cnt = makeCounters(g, [
        { x: 240, c: C.teal, label: "infeasible instances detected (of 50)" },
        { x: 640, c: C.orange, label: "avg steps until declaration" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.025) / 0.15, 0, 1));
          cnt.set([t > 0.6 ? "50 / 50" : "", t > 0.6 ? "16.3" : ""]);
        }
      };
    });

  /* ============ scene 4 — the auxiliary problem (lower bounds, not upper) ============ */
  step("Step 4 — auxiliary problem: min LCB of f subject to LCB of every g ≤ 0.",
    "using the LOWER bounds keeps the auxiliary problem feasible exactly when the truth is feasible",
    function (g) {
      var i, a = [];
      TX(g, 60, 132, "pick the next probe where the safe region is cheapest under pessimism", { "font-size": 15, fill: C.blue });
      S("rect", { x: 60, y: 148, width: 560, height: 230, rx: 8, fill: "rgba(90,167,240,0.04)", stroke: C.grey, "stroke-width": 1.5 }, g);
      S("path", { d: "M60 288 L620 288", stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, 64, 306, "0", { "font-size": 13, fill: C.sub });
      /* l_g: g increases with x, crosses 0 at x=351. SVG y is inverted, so the
         drawn line DESCENDS left-to-right (box x 60..620, y 148..378, 0-line at 288). */
      var dg = "M", dgl = [];
      for (i = 0; i <= 56; i++) {
        var x = 66 + i * 10;
        var mg = 288 - (x - 351) * 0.28;
        dg += (i ? " L" : "") + x + " " + mg.toFixed(1);
        dgl.push([x, mg + 14]);
      }
      var band = dg;
      for (i = dgl.length - 1; i >= 0; i--) band += " L" + dgl[i][0] + " " + dgl[i][1].toFixed(1);
      a.push(S("path", { d: band + " Z", fill: "rgba(245,166,35,0.10)" }, g));
      a.push(S("path", { d: dg, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g));
      /* l_f parabola, min at x=480, kept below the zero line (negative values) */
      var df = "M";
      for (i = 0; i <= 56; i++) {
        var xf = 66 + i * 10;
        var mf = 268 - 45 * Math.exp(-Math.pow((xf - 480) / 160, 2));
        df += (i ? " L" : "") + xf + " " + mf.toFixed(1);
      }
      a.push(S("path", { d: df, fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g));
      /* safe region: l_g <= 0 -> left of the crossing */
      a.push(S("rect", { x: 61, y: 149, width: 290, height: 228, fill: "rgba(45,212,167,0.07)" }, g));
      a.push(TX(g, 72, 172, "SAFE set:  l_g(x) ≤ 0", { "font-size": 14, fill: C.teal }));
      /* chosen probe: constrained argmin at the boundary x=351 */
      a.push(S("path", { d: "M351 245 L351 160", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g));
      a.push(S("circle", { cx: 351, cy: 245, r: 6, fill: C.teal }, g));
      a.push(TX(g, 72, 250, "xₜ = argmin l_f  s.t.  l_g ≤ 0", { "font-size": 14, fill: C.teal }));
      a.push(TX(g, 366, 324, "true g crosses 0 here", { "font-size": 12, fill: C.dim }));
      a.push(TX(g, 430, 212, "l_f (pessimistic f)", { "font-size": 13, fill: C.blue }));
      a.push(TX(g, 452, 188, "l_g (pessimistic g)", { "font-size": 13, fill: C.orange }));
      TX(g, 660, 148, "why lower bounds?", { "font-size": 15, fill: C.teal });
      a.push(TX(g, 660, 180, "truth x* satisfies", { "font-size": 13, fill: C.dim }));
      a.push(TX(g, 660, 200, "l(x*) ≤ g(x*) ≤ 0,", { "font-size": 13, fill: C.dim }));
      a.push(TX(g, 660, 220, "so the safe set is never", { "font-size": 13, fill: C.dim }));
      a.push(TX(g, 660, 240, "empty when truth is feasible.", { "font-size": 13, fill: C.dim }));
      a.push(TX(g, 660, 276, "Any probe chosen there has", { "font-size": 13, fill: C.dim }));
      a.push(TX(g, 660, 296, "violation  [g(xₜ)]⁺ ≤ u−l", { "font-size": 13, fill: C.teal }));
      a.push(TX(g, 660, 316, "                 = 2βσ ≤ o(1).", { "font-size": 13, fill: C.teal }));
      var cnt = makeCounters(g, [{ x: 300, c: C.teal, label: "probes that may violate a constraint" }]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.14, 0, 1));
          cnt.set([t > 0.6 ? "at most 2βσ" : ""]);
        }
      };
    });

  /* ============ scene 5 — one round of Algorithm 1, looped ============ */
  step("Step 5 — Algorithm 1 per round: screen → solve aux problem → probe → update GPs.",
    "the only knobs are B (default β = 3 style) and the GP hyperparameters — no penalty tuning",
    function (g) {
      var i, a = [];
      var nodes = [
        [170, 200, "1 · update GPs", "on all data so far", C.blue],
        [420, 200, "2 · infeasibility screen", "min l > 0 anywhere?", C.orange],
        [670, 200, "3 · solve aux problem", "min l_f  s.t.  l_g ≤ 0", C.teal],
        [420, 330, "4 · probe xₜ", "one noisy evaluation", C.purple]
      ];
      for (i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        a.push(S("rect", { x: n[0] - 110, y: n[1] - 34, width: 220, height: 68, rx: 10, fill: "rgba(255,255,255,0.03)", stroke: n[4], "stroke-width": 1.8 }, g));
        a.push(TX(g, n[0] - 96, n[1] - 8, n[2], { "font-size": 15, "font-weight": 700, fill: n[4] }));
        a.push(TX(g, n[0] - 96, n[1] + 16, n[3], { "font-size": 13, fill: C.dim }));
      }
      a.push(S("path", { d: "M285 200 L300 200", stroke: C.line, "stroke-width": 2 }, g));
      a.push(S("path", { d: "M300 194 L310 200 L300 206 z", fill: C.grey }, g));
      a.push(S("path", { d: "M535 200 L550 200", stroke: C.line, "stroke-width": 2 }, g));
      a.push(S("path", { d: "M550 194 L560 200 L550 206 z", fill: C.grey }, g));
      a.push(S("path", { d: "M670 238 L670 330 L540 330", stroke: C.line, "stroke-width": 2, fill: "none" }, g));
      a.push(S("path", { d: "M540 324 L530 330 L540 336 z", fill: C.grey }, g));
      a.push(S("path", { d: "M310 330 L170 330 L170 242", stroke: C.line, "stroke-width": 2, fill: "none" }, g));
      a.push(S("path", { d: "M164 242 L170 232 L176 242 z", fill: C.grey }, g));
      a.push(TX(g, 186, 296, "repeat for t = 1…T", { "font-size": 13, fill: C.dim }));
      a.push(S("path", { d: "M420 162 L420 128 L60 128 L60 200 L52 200", stroke: C.red, "stroke-width": 2, fill: "none", "stroke-dasharray": "5 4" }, g));
      a.push(S("path", { d: "M46 200 L52 190 L58 200 z", fill: C.red, transform: "rotate(90 52 196)" }, g));
      a.push(TX(g, 130, 148, "infeasible → stop", { "font-size": 13, fill: C.red }));
      var pulse = S("circle", { cx: 170, cy: 200, r: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      var cnt = makeCounters(g, [
        { x: 220, c: C.purple, label: "expensive evaluations per round" },
        { x: 520, c: C.teal, label: "penalty coefficients to tune" },
        { x: 800, c: C.orange, label: "regret paid for constraints" }
      ]);
      return {
        update: function (t) {
          var ph = (t * 4) % 1;
          var on = Math.floor(t * 4) % 4;
          pulse.setAttribute("cx", nodes[on][0]);
          pulse.setAttribute("cy", nodes[on][1]);
          pulse.setAttribute("r", 8 + 6 * ease(clamp(ph * 2, 0, 1)));
          pulse.setAttribute("opacity", 1 - ph * 0.6);
          cnt.set([t > 0.2 ? "1" : "", t > 0.2 ? "0" : "", t > 0.2 ? "0" : ""]);
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Step 6 — the payoff: constraints cost no regret; infeasibility is caught fast.",
    "GP-UCB-style rates preserved; beats SafeOpt's caution; SLSQP-style baselines can get stuck",
    function (g) {
      var i, a = [];
      TX(g, 60, 136, "regret bound (Thm 4.3)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      a.push(TX(g, 60, 170, "R_T ≤ 4·β_T·√((T+2)·γ_T)", { "font-size": 22, "font-weight": 800, fill: C.teal }));
      a.push(TX(g, 60, 200, "identical to the UNCONSTRAINED GP-UCB bound", { "font-size": 14, fill: C.dim }));
      a.push(TX(g, 60, 220, "(Chowdhury & Gopalan 2017) — no constraint penalty", { "font-size": 14, fill: C.dim }));
      TX(g, 60, 266, "violation (Thm 4.4)   V_T = O(Σ γ/√T) → 0", { "font-size": 15, fill: C.blue });
      TX(g, 60, 296, "infeasibility (Thm 5.1)  T̄ ∝ 1/ε²", { "font-size": 15, fill: C.orange });
      TX(g, 60, 348, "experiments (Figs. 3–5, Tables 2–3)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      a.push(TX(g, 60, 374, "• 48 synthetic + 6 controller problems: matches or beats", { "font-size": 14, fill: C.sub }));
      a.push(TX(g, 60, 394, "  CEI, SafeOpt, primal–dual, EPBO on cumulative regret", { "font-size": 14, fill: C.sub }));
      TX(g, 560, 266, "SafeOpt: over-cautious —", { "font-size": 14, fill: C.dim });
      a.push(TX(g, 560, 286, "explores the whole safe set before", { "font-size": 14, fill: C.dim }));
      a.push(TX(g, 560, 306, "descending; CONFIG descends early", { "font-size": 14, fill: C.dim }));
      var cnt = makeCounters(g, [
        { x: 180, c: C.teal, label: "regret rate vs unconstrained" },
        { x: 460, c: C.orange, label: "avg steps to declare infeasible" },
        { x: 760, c: C.blue, label: "steps to best controller" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.16, 0, 1));
          cnt.set([t > 0.6 ? "identical" : "", t > 0.6 ? "16.3" : "", t > 0.6 ? "< 15" : ""]);
        }
      };
    });

  /* ==================== mount ==================== */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "CONFIG: constrained Bayesian optimization", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "lower confidence bounds keep every probe feasible — and cost no regret", { "font-size": 17, fill: C.sub });
    var stage = S("g", {}, svg);
    S("path", { d: "M40 496 L920 496", stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, stage);
      TX(g, 40, 106, st.caption, { "font-size": 19, "font-weight": 700, fill: C.teal });
      return { g: g, api: st.build(g), footer: st.footer, caption: st.caption };
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    var bPlay = document.createElement("button");
    var bNext = document.createElement("button");
    [bPrev, bPlay, bNext].forEach(function (b, bi) {
      b.textContent = ["◀ Prev", "Pause", "Next ▶"][bi];
      b.style.cssText = "border:1px solid #2a3542;background:#161d26;color:#eef3f8;font-size:14px;padding:6px 14px;border-radius:8px;cursor:pointer";
      if (bi === 0) b.style.cssText += ";border-color:#3b82f6";
      if (bi === 1) b.style.cssText += ";border-color:#2dd4bf";
      ctl.appendChild(b);
    });
    var capTx = document.createElement("span");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da";
    ctl.appendChild(capTx);
    var indTx = document.createElement("span");
    indTx.style.cssText = "font-size:14px;color:#9aa8b6;font-variant-numeric:tabular-nums";
    ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step") || "", 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    bPlay.textContent = playing ? "Pause" : "Play";
    function render() {
      scenes.forEach(function (s, i) { s.g.setAttribute("display", i === idx ? "" : "none"); });
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].footer;
      capTx.textContent = scenes[idx].caption || "";
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
    }
    function tick(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 1; render(); };
    bPlay.onclick = function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); root.remove(); };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();