/* Soft Actor-Critic (ICML 2018) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/sac-icml2018.js"></script>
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
    blue: "#5aa7f0", purple: "#c084fc"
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

  /* ============ scene 1 — the problem: off-policy actors collapse on hard tasks ============ */
  step("The problem: deterministic off-policy actors (DDPG) collapse on the hardest MuJoCo tasks.",
    "DDPG fails on Ant-v1 and on both Humanoid variants (17- and 21 action dims); on-policy PPO learns but slowly.",
    function (g) {
      var tasks = [
        { lab: "Hopper", dim: 3, ok: true },
        { lab: "Walker2d", dim: 6, ok: true },
        { lab: "HalfCheetah", dim: 6, ok: true },
        { lab: "Ant-v1", dim: 8, ok: false },
        { lab: "Humanoid-v1", dim: 17, ok: false },
        { lab: "Humanoid-rllab", dim: 21, ok: false }
      ];
      var base = 330, maxH = 170, vMin = 0, vMax = 24;
      TX(g, 60, 140, "Action dimensions across the six MuJoCo benchmarks (Table 2 of the paper)", { "font-size": 18, fill: C.sub });
      var rects = [], marks = [], i;
      S("line", { x1: 70, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var failLine = S("line", { x1: 70, y1: base - (12 / vMax) * maxH, x2: 900, y2: base - (12 / vMax) * maxH, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "6 6", opacity: 0 }, g);
      var failTxt = TX(g, 890, base - (12 / vMax) * maxH - 8, "deterministic off-policy actors diverge", { "font-size": 15, fill: C.red, "text-anchor": "end", opacity: 0 });
      for (i = 0; i < tasks.length; i++) {
        var bx = 105 + i * 132, bw = 62;
        var h = (tasks[i].dim / vMax) * maxH;
        rects.push(S("rect", { x: bx, y: base, width: bw, height: 0, rx: 4, fill: C.blue, opacity: 0.85 }, g));
        TX(g, bx + bw / 2, base + 24, tasks[i].lab, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        marks.push(TX(g, bx + bw / 2, base - h - 12, String(tasks[i].dim), { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        var fl = TX(g, bx + bw / 2, base + 48, tasks[i].ok ? "DDPG ok" : "DDPG fails", { "font-size": 13, "text-anchor": "middle", fill: tasks[i].ok ? C.teal : C.red, opacity: 0 });
        marks.push(fl);
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "max action dim (Humanoid-rllab)" },
        { x: 500, c: C.red, label: "tasks DDPG cannot solve" },
        { x: 790, c: C.teal, label: "what SAC needed" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          failLine.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1));
          failTxt.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1));
          for (var j = 0; j < tasks.length; j++) {
            var on = clamp(e * tasks.length * 1.2 - j, 0, 1);
            var h = (tasks[j].dim / vMax) * maxH * on;
            rects[j].setAttribute("height", h);
            rects[j].setAttribute("y", base - h);
            marks[j * 2].setAttribute("opacity", on > 0.7 ? 1 : 0);
            marks[j * 2 + 1].setAttribute("opacity", clamp(on * 2 - 1, 0, 1));
          }
          ctr.set(["21", tasks.some(function (x) { return !x.ok; }) && e > 0.75 ? "3 of 6" : "…", "one α"]);
        }
      };
    });

  /* ============ scene 2 — the maximum-entropy objective ============ */
  step("SAC's fix: maximize reward AND stay stochastic — J(π) = Σ E[ rₜ + α H(π(·|sₜ)) ].",
    "α is an inverse temperature: α → 0 recovers conventional RL; large α forces exploration. Reward scaling subsumes α.",
    function (g) {
      TX(g, 40, 132, "J(π) = Σₜ  E[ r(sₜ,aₜ) + α · H( π(·|sₜ) ) ]     (Eq. 1)", { "font-size": 21, fill: C.ink });
      TX(g, 40, 162, "every policy gets paid a bonus proportional to its own entropy — randomness is now part of the objective", { "font-size": 15, fill: C.sub });
      /* policy width vs alpha: draw a Gaussian that narrows/widens */
      var x0 = 80, x1 = 560, y0 = 360, y1 = 210;
      S("line", { x1: x0 - 16, y1: y0, x2: x1 + 30, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
      var curve = S("path", { d: "", fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      function curveFor(sig) {
        var dd = "", k;
        for (k = 0; k <= 100; k++) {
          var u = -3 + k * 0.06;
          var val = Math.exp(-0.5 * u * u / (sig * sig)) / (sig * Math.sqrt(2 * Math.PI));
          var px = x0 + (k / 100) * (x1 - x0);
          var py = y0 - (val / 1.35) * (y0 - y1);
          dd += (k === 0 ? "M" : "L") + px.toFixed(1) + " " + py.toFixed(1);
        }
        return dd;
      }
      TX(g, 620, 220, "α small  →  narrow spike:", { "font-size": 17, fill: C.sub });
      TX(g, 620, 246, "policy collapses to deterministic", { "font-size": 15, fill: C.dim });
      TX(g, 620, 296, "α large  →  wide blob:", { "font-size": 17, fill: C.sub });
      TX(g, 620, 322, "maximum exploration, pure noise", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "α (inverse temperature) now" },
        { x: 500, c: C.teal, label: "policy entropy bonus" },
        { x: 790, c: C.blue, label: "α → 0 means" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var alpha = lerpN(0.05, 1.2, e);
          var sig = 0.22 + 0.85 * e;
          curve.setAttribute("d", curveFor(sig));
          ctr.set([alpha.toFixed(2), e < 0.5 ? "on" : "on", "conventional RL"]);
        }
      };
      function lerpN(a, b, t) { return a + (b - a) * t; }
    });

  /* ============ scene 3 — soft Bellman target with twin critics ============ */
  step("The critic target is soft: y = r + γ( min(Q̂₁, Q̂₂) − log π(a'|s') ).  Toy: two critics say 10.6 and 11.2.",
    "The minimum of two critics (Fujimoto 2018) is deliberately pessimistic — it damps overestimation. γ = 0.99.",
    function (g) {
      TX(g, 40, 132, "y = r + γ · ( min( Q̂₁(s',a'), Q̂₂(s',a') ) − log π(a'|s') )    (Eqs. 7–8)", { "font-size": 20, fill: C.ink });
      /* two critic value bars */
      var base = 350, maxH = 150, vMin = 9, vMax = 12;
      function yFor(v) { return base - ((v - vMin) / (vMax - vMin)) * maxH; }
      S("line", { x1: 90, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var b1 = S("rect", { x: 170, y: base, width: 80, height: 0, rx: 4, fill: C.blue }, g);
      var b2 = S("rect", { x: 330, y: base, width: 80, height: 0, rx: 4, fill: C.blue }, g);
      var t1 = TX(g, 210, 0, "Q̂₁ = 10.6", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var t2 = TX(g, 370, 0, "Q̂₂ = 11.2", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      TX(g, 210, base + 26, "critic 1", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 370, base + 26, "critic 2", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      /* min arrow down to the pessimistic pick */
      var pick = S("circle", { cx: 210, cy: yFor(10.6), r: 9, fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      var pickTxt = TX(g, 158, yFor(10.6) + 6, "min = 10.6", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "end", opacity: 0 });
      /* target regression */
      TX(g, 520, 216, "toy target with r = 1.0, γ = 0.99, V ≈ 10.0:", { "font-size": 17, fill: C.sub });
      var l1 = TX(g, 520, 252, "y = 1.0 + 0.99 × 10.0 = 10.9", { "font-size": 20, fill: C.orange, opacity: 0 });
      var l2 = TX(g, 520, 288, "min(10.6, 11.2) = 10.6 — the lower critic wins", { "font-size": 17, fill: C.teal, opacity: 0 });
      var l3 = TX(g, 520, 324, "Q is regressed toward y; −log π keeps it soft", { "font-size": 16, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "two critics per state" },
        { x: 500, c: C.teal, label: "pessimistic pick" },
        { x: 790, c: C.orange, label: "γ (discount)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var h1 = (10.6 - vMin) / (vMax - vMin) * maxH * e;
          var h2 = (11.2 - vMin) / (vMax - vMin) * maxH * e;
          b1.setAttribute("height", h1); b1.setAttribute("y", base - h1);
          b2.setAttribute("height", h2); b2.setAttribute("y", base - h2);
          t1.setAttribute("y", base - h1 - 28); t1.setAttribute("opacity", e);
          t2.setAttribute("y", base - h2 - 10); t2.setAttribute("opacity", e);
          pick.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          pickTxt.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          l1.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          l2.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          l3.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
          ctr.set(["2", "10.6", "0.99"]);
        }
      };
    });

  /* ============ scene 4 — the squashed Gaussian actor ============ */
  step("The actor is a Gaussian pushed through tanh: a = tanh( f_φ(ε; s) ), ε ~ N(0, I).",
    "Reparameterization gives the pathwise gradient (Eq. 13); the log-prob pays a tanh correction (Appendix C).",
    function (g) {
      TX(g, 40, 132, "u ~ N(μ_φ(s), σ_φ(s)),    a = tanh(u)    ⇒    log π(a|s) = log μ(u|s) − Σᵢ log(1 − tanh²(uᵢ))", { "font-size": 19, fill: C.ink });
      TX(g, 40, 162, "tanh squashes actions into [−1, 1]; the correction term keeps the entropy honest.", { "font-size": 15, fill: C.sub });
      /* u-space density and squashed a-space */
      var x0 = 90, x1 = 470, y0 = 350, y1 = 210;
      S("line", { x1: x0 - 14, y1: y0, x2: x1 + 24, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
      var dd = "", k;
      for (k = 0; k <= 100; k++) {
        var u = -3 + k * 0.06;
        var val = Math.exp(-0.5 * u * u / (0.62 * 0.62)) / (0.62 * Math.sqrt(2 * Math.PI));
        dd += (k === 0 ? "M" : "L") + (x0 + (k / 100) * (x1 - x0)).toFixed(1) + " " + (y0 - (val / 0.7) * (y0 - y1)).toFixed(1);
      }
      S("path", { d: dd, fill: "none", stroke: C.blue, "stroke-width": 3 }, g);
      TX(g, x0, y0 + 24, "u (pre-squash)", { "font-size": 14, fill: C.dim });
      var x2 = 560, x3 = 900;
      S("line", { x1: x2 - 14, y1: y0, x2: x3 + 10, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
      /* squashed: pile-up near ±1 — histogram of tanh(N(0, 0.62)) from fixed samples */
      var bars = [], NB = 20;
      function tanh(v) { return (Math.exp(2 * v) - 1) / (Math.exp(2 * v) + 1); }
      var hist = [], bi;
      for (bi = 0; bi < NB; bi++) hist.push(0);
      var seed = 12345;
      function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
      var N = 20000, i2;
      for (i2 = 0; i2 < N; i2++) {
        var z = Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
        var a = tanh(0.62 * z);
        var bin = clamp(Math.floor((a + 1) / 2 * NB), 0, NB - 1);
        hist[bin]++;
      }
      var hMax = Math.max.apply(null, hist);
      for (bi = 0; bi < NB; bi++) {
        var bw = (x3 - x2) / NB;
        var h = (hist[bi] / hMax) * (y0 - y1) * 0.92;
        var col = (bi === 0 || bi === NB - 1) ? C.red : C.orange;
        bars.push(S("rect", { x: x2 + bi * bw + 1, y: y0, width: bw - 2, height: 0, rx: 2, fill: col, opacity: 0.9 }, g));
      }
      TX(g, x2, y0 + 24, "a = tanh(u) — mass piles up at ±1", { "font-size": 14, fill: C.dim });
      TX(g, x2, y0 + 48, "a ∈ [−1, 1] on every action dim", { "font-size": 13, fill: C.dim });
      /* toy point */
      var toyU = TX(g, 600, 402, "toy: u = 0.5 → tanh(0.5) = 0.46   ·   u = −1.2 → tanh(−1.2) = −0.83", { "font-size": 16, fill: C.teal, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "Gaussian in u-space" },
        { x: 500, c: C.orange, label: "squashed into a-space" },
        { x: 790, c: C.teal, label: "gradient via ε (pathwise)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var j = 0; j < bars.length; j++) {
            var h = (hist[j] / hMax) * (y0 - y1) * 0.92 * e;
            bars[j].setAttribute("height", h);
            bars[j].setAttribute("y", y0 - h);
          }
          toyU.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          ctr.set(["1", "tanh", "ε"]);
        }
      };
    });

  /* ============ scene 5 — one gradient step per env step, slow-moving targets ============ */
  step("Algorithm 1: one gradient step per environment step. Replay buffer 10⁶, minibatch 256.",
    "Target networks move by EMA with τ = 0.005: toy 0.005·10.2 + 0.995·10.0 = 10.001 — the regression chases a near-stationary target.",
    function (g) {
      TX(g, 40, 132, "ψ̄  ←  τ·ψ̄  +  (1 − τ)·ψ,      τ = 0.005        (target EMA)", { "font-size": 20, fill: C.ink });
      /* online vs target traces */
      var x0 = 70, x1 = 560, y0 = 350, y1 = 190;
      S("line", { x1: x0, y1: y0, x2: x1 + 20, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y1 - 16, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, x0 - 6, y0 + 22, "0", { "font-size": 13, fill: C.dim });
      TX(g, x1 - 20, y0 + 22, "steps", { "font-size": 13, fill: C.dim });
      var dOn = "", dTg = "", i;
      for (i = 0; i <= 120; i++) {
        var xx = x0 + (i / 120) * (x1 - x0);
        var onV = 10 + 0.2 * Math.sin(i * 0.55) + 0.06 * Math.sin(i * 2.1);
        var tgV = 10 + 0.2 * Math.sin((i - 22) * 0.55) * 0.94; /* lagging, smoothed */
        dOn += (i === 0 ? "M" : "L") + xx.toFixed(1) + " " + (y0 - (onV - 9.6) / 0.9 * (y0 - y1)).toFixed(1);
        dTg += (i === 0 ? "M" : "L") + xx.toFixed(1) + " " + (y0 - (tgV - 9.6) / 0.9 * (y0 - y1)).toFixed(1);
      }
      var cOn = S("path", { d: dOn, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      var cTg = S("path", { d: dTg, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      TX(g, 600, 210, "orange: online ψ (jumpy)", { "font-size": 16, fill: C.orange });
      TX(g, 600, 238, "teal: target ψ̄ (lags by design)", { "font-size": 16, fill: C.teal });
      TX(g, 600, 282, "toy: ψ̄ = 0.005 × 10.2 + 0.995 × 10.0", { "font-size": 17, fill: C.sub });
      TX(g, 600, 310, "= 10.001  — barely moves per step", { "font-size": 18, "font-weight": 700, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "replay buffer" },
        { x: 500, c: C.orange, label: "minibatch" },
        { x: 790, c: C.teal, label: "τ (EMA rate)" }
      ]);
      var len = 0;
      return {
        update: function (t) {
          var e = ease(t);
          if (!len) { len = cOn.getTotalLength(); cOn.setAttribute("stroke-dasharray", len); cTg.setAttribute("stroke-dasharray", len); }
          cOn.setAttribute("stroke-dashoffset", len * (1 - e));
          cTg.setAttribute("stroke-dashoffset", len * (1 - e));
          ctr.set(["1,000,000", "256", "0.005"]);
        }
      };
    });

  /* ============ scene 6 — headline: one algorithm solves all six tasks ============ */
  step("Headline result: SAC performs consistently across all six benchmarks — including 21-dim Humanoid.",
    "DDPG fails Ant-v1 and both Humanoids; PPO/SQL/TD3 trail on the hard tasks. Adam 3e-4, γ 0.99, two 256-unit ReLU critics.",
    function (g) {
      var tasks = ["Hopper", "Walker2d", "HalfCheetah", "Ant-v1", "Humanoid-v1", "Humanoid-rllab"];
      var cols = [
        { lab: "SAC", marks: [1, 1, 1, 1, 1, 1], c: C.teal },
        { lab: "DDPG", marks: [1, 1, 1, 0, 0, 0], c: C.red }
      ];
      TX(g, 60, 140, "who solves each task (qualitative, per the paper's comparisons)", { "font-size": 17, fill: C.sub });
      var cells = [], i, j;
      for (i = 0; i < cols.length; i++) {
        TX(g, 250 + i * 165, 186, cols[i].lab, { "font-size": 18, "font-weight": 700, fill: cols[i].c, "text-anchor": "middle" });
      }
      for (j = 0; j < tasks.length; j++) {
        TX(g, 70, 216 + j * 38, tasks[j], { "font-size": 15, fill: C.sub });
        for (i = 0; i < cols.length; i++) {
          var m = cols[i].marks[j];
          var cx = 250 + i * 165;
          var col = m === 1 ? C.teal : m >= 0.5 ? C.orange : C.red;
          var sym = m === 1 ? "solves" : m >= 0.5 ? "struggles" : "fails";
          cells.push(TX(g, cx, 216 + j * 38, sym, { "font-size": 15, fill: col, "text-anchor": "middle", opacity: 0 }));
        }
      }
      TX(g, 40, 500, "SAC also beats PPO and SQL on the hard tasks; the deterministic-SAC variant is seed-unstable on Humanoid-rllab.",
        { "font-size": 12, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "tasks SAC solves" },
        { x: 500, c: C.red, label: "tasks DDPG fails" },
        { x: 790, c: C.blue, label: "tuned hyperparameter" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < cells.length; k++)
            cells[k].setAttribute("opacity", clamp(e * 26 - k * 0.35, 0, 1));
          ctr.set([e > 0.8 ? "6 of 6" : "…", "3", "reward scale"]);
        }
      };
    });

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Soft Actor-Critic: reward + entropy, one temperature for all tasks", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Maximum-entropy off-policy actor-critic: twin pessimistic critics, a squashed Gaussian actor, slow target networks.",
      { "font-size": 15, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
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