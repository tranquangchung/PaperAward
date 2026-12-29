/* PaperAward animation — Trust Region Policy Optimization (ICML 2015), id: trpo-icml2015
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function poly(pts, col, w, parent) {
    return S("polyline", { points: pts.map(function (p) { return p[0] + "," + p[1]; }).join(" "), fill: "none", stroke: col, "stroke-width": w || 3, "stroke-linejoin": "round" }, parent);
  }
  function chip(g, x, y, w, str, col, op) {
    S("rect", { x: x, y: y, width: w, height: 36, rx: 9, fill: "#131c26", stroke: C.line, "stroke-width": 1 }, g);
    return TX(g, x + 14, y + 24, str, { "font-size": 14, "font-weight": 700, fill: col || C.ink, opacity: op === undefined ? 1 : op });
  }

  /* Scene 1 — the problem: gradients give a direction, not a step size */
  step("Policy gradients give a direction, not a step size: step too far and the return drops, while the theory's penalty only endorses tiny steps.",
    "§1, §3: the improvement bound pays C = 4εγ/(1−γ)² per unit of distance — a huge price that shrinks steps to crawling.",
    function (g) {
      TX(g, 40, 130, "The step-size dilemma: right direction, unknown distance", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 158, "θ_new = θ_old + α·∇η improves the return η(π) only while α stays small.", { "font-size": 15, fill: C.dim });
      var x0 = 130, yb = 415, W = 660, H = 225;
      function X(u) { return x0 + u * W; }
      function Y(v) { return yb - v * H; }
      S("line", { x1: x0 - 20, y1: yb, x2: x0 + W + 40, y2: yb, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: x0 - 20, y1: yb, x2: x0 - 20, y2: yb - H - 20, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, x0 + W - 190, yb + 30, "step size α along ∇η", { "font-size": 14, fill: C.dim });
      TX(g, 56, 200, "return η(π)", { "font-size": 14, fill: C.dim });
      function f(u) { var p = -Math.pow(u - 0.42, 2) + 0.42 * 0.42; return p / (0.42 * 0.42) * 0.92; }
      var curve = poly([], C.blue, 3.5, g);
      var gDot = S("circle", { cx: X(0.3), cy: Y(f(0.3)), r: 7, fill: C.teal, opacity: 0 }, g);
      var rDot = S("circle", { cx: X(0.82), cy: Y(f(0.82)), r: 7, fill: C.red, opacity: 0 }, g);
      var gTx = TX(g, X(0.3) - 165, Y(f(0.3)) - 16, "small step: safe, but crawls", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 });
      var rTx = TX(g, X(0.82) - 120, Y(f(0.82)) - 16, "naive big step: η drops", { "font-size": 14, "font-weight": 700, fill: C.red, opacity: 0 });
      var c1 = chip(g, 60, 452, 420, "Penalty bound: η ≥ L − C·D with C = 4εγ/(1−γ)²", C.ink, 0);
      var c2 = chip(g, 500, 452, 400, "CEM / CMA win on 364 params, fail on 8,206+", C.ink, 0);
      return {
        update: function (t) {
          var uw = ease(clamp(t / 0.55, 0, 1)) * 0.84, pts = [];
          for (var u = 0; u <= uw + 1e-9; u += 0.02) pts.push([X(u), Y(Math.max(f(u), 0))]);
          pts.push([X(uw), Y(Math.max(f(uw), 0))]);
          curve.setAttribute("points", pts.map(function (p) { return p[0] + "," + p[1]; }).join(" "));
          gDot.setAttribute("opacity", t > 0.5 ? 1 : 0);
          gTx.setAttribute("opacity", t > 0.5 ? 1 : 0);
          rDot.setAttribute("opacity", t > 0.68 ? 1 : 0);
          rTx.setAttribute("opacity", t > 0.68 ? 1 : 0);
          c1.setAttribute("opacity", t > 0.78 ? 1 : 0);
          c2.setAttribute("opacity", t > 0.86 ? 1 : 0);
        }
      };
    });

  /* Scene 2 — the surrogate: importance ratio × advantage on a toy policy */
  step("A first-order surrogate scores old-policy samples by the importance ratio times the advantage — the toy policy shifts mass toward the better action.",
    "Eq. 3: visitation frequencies ρ are frozen at the old policy, so L matches η in value and gradient at θ_old.",
    function (g) {
      TX(g, 40, 130, "The surrogate objective on a two-action toy policy", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 158, "L = Σₛ ρ_π(s) Σₐ π̃(a|s) A^π(s,a):  advantages +2 for a₁, −1 for a₂.", { "font-size": 15, fill: C.dim });
      function bars(x0, title, p1, p2, advTxt) {
        TX(g, x0, 205, title, { "font-size": 16, "font-weight": 700, fill: C.sub });
        var yb = 400, sc = 150;
        S("line", { x1: x0 - 10, y1: yb, x2: x0 + 230, y2: yb, stroke: C.line, "stroke-width": 1.5 }, g);
        var b1 = S("rect", { x: x0 + 20, y: yb - p1 * sc, width: 70, height: p1 * sc, rx: 6, fill: C.teal, opacity: 0.85 }, g);
        var b2 = S("rect", { x: x0 + 130, y: yb - p2 * sc, width: 70, height: p2 * sc, rx: 6, fill: C.red, opacity: 0.85 }, g);
        TX(g, x0 + 30, yb + 26, "π(a₁)", { "font-size": 15, fill: C.sub });
        TX(g, x0 + 140, yb + 26, "π(a₂)", { "font-size": 15, fill: C.sub });
        TX(g, x0 + 32, yb - p1 * sc - 10, advTxt[0], { "font-size": 14, "font-weight": 700, fill: C.ink });
        TX(g, x0 + 142, yb - p2 * sc - 10, advTxt[1], { "font-size": 14, "font-weight": 700, fill: C.ink });
        return { b1: b1, b2: b2, yb: yb, sc: sc };
      }
      bars(90, "Old policy  θ_old", 0.7, 0.3, ["0.70  (A = +2)", "0.30  (A = −1)"]);
      var nb = bars(560, "New policy  θ  (one update)", 0.75, 0.25, ["", ""]);
      var objTx = TX(g, 560, 230, "", { "font-size": 17, "font-weight": 700, fill: C.teal, opacity: 0 });
      var ratioTx = TX(g, 560, 254, "", { "font-size": 14, fill: C.sub, opacity: 0 });
      var val1 = TX(nb.b1.parentNode, 560 + 32, 400 - 0.7 * 150 - 10, "0.75", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 });
      var val2 = TX(g, 560 + 142, 400 - 0.3 * 150 - 10, "0.25", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 });
      arrow(g, 360, 300, 520, 300, C.purple);
      TX(g, 385, 285, "maximize L,  KL ≤ δ", { "font-size": 14, "font-weight": 700, fill: C.purple });
      return {
        update: function (t) {
          var e = ease(clamp((t - 0.25) / 0.5, 0, 1));
          var p1 = 0.7 + 0.05 * e, p2 = 0.3 - 0.05 * e;
          nb.b1.setAttribute("height", p1 * nb.sc); nb.b1.setAttribute("y", nb.yb - p1 * nb.sc);
          nb.b2.setAttribute("height", p2 * nb.sc); nb.b2.setAttribute("y", nb.yb - p2 * nb.sc);
          val1.setAttribute("y", nb.yb - p1 * nb.sc - 10);
          val1.setAttribute("opacity", e > 0.95 ? 1 : 0);
          val2.setAttribute("y", nb.yb - p2 * nb.sc - 10);
          val2.setAttribute("opacity", e > 0.95 ? 1 : 0);
          var obj = 0.7 * 2 + 0.3 * (-1) + e * (0.05 * 2 + 0.05 * 1);
          objTx.textContent = "objective  Σ π(a)A = " + obj.toFixed(2).replace(/0$/, "");
          objTx.setAttribute("opacity", t > 0.35 ? 1 : 0);
          ratioTx.textContent = "ratios:  a₁ ×" + (p1 / 0.7).toFixed(2) + "   a₂ ×" + (p2 / 0.3).toFixed(2);
          ratioTx.setAttribute("opacity", t > 0.45 ? 1 : 0);
        }
      };
    });

  /* Scene 3 — the trust region: biggest step inside the KL ball */
  step("The trust region clips the ascent arrow at the KL budget: the largest step that keeps the first-order model of the return valid.",
    "Eq. 12, §4: max L s.t. average KL ≤ δ = 0.01; analytic FIM + conjugate gradient + line search solve it.",
    function (g) {
      TX(g, 40, 130, "The trust region: as far as possible, never further", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 158, "Parameter space, average KL divergence from θ_old as the distance.", { "font-size": 15, fill: C.dim });
      var cx = 430, cy = 310, R = 120;
      var ring = S("circle", { cx: cx, cy: cy, r: R, fill: "none", stroke: C.teal, "stroke-width": 2.5, "stroke-dasharray": "7 6", opacity: 0 }, g);
      var dot = S("circle", { cx: cx, cy: cy, r: 7, fill: C.ink }, g);
      TX(g, cx - 105, cy + 6, "θ_old", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var ringTx = TX(g, cx + 30, cy - R - 14, "KL  ≤  δ = 0.01", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      var ang = -0.62, ux = Math.cos(ang), uy = Math.sin(ang);
      var farX = cx + ux * 330, farY = cy + uy * 330;
      var redArrow = arrow(g, cx, cy, farX, farY, C.red);
      redArrow.setAttribute("opacity", 0);
      redArrow.setAttribute("stroke-dasharray", "6 5");
      var stopX = cx + ux * R, stopY = cy + uy * R;
      var tealArrow = arrow(g, cx, cy, stopX, stopY, C.teal);
      tealArrow.setAttribute("opacity", 0);
      var crossTx = TX(g, farX + 8, farY - 6, "✕ bound breaks", { "font-size": 14, "font-weight": 700, fill: C.red, opacity: 0 });
      var okTx = TX(g, stopX + 12, stopY - 18, "accepted step", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 660, 340, "Inside the ball:", { "font-size": 15, "font-weight": 700, fill: C.sub });
      TX(g, 660, 364, "·  analytic FIM = KL Hessian", { "font-size": 14, fill: C.dim });
      TX(g, 660, 388, "·  conjugate gradient direction", { "font-size": 14, fill: C.dim });
      TX(g, 660, 412, "·  line search enforces KL ≤ δ", { "font-size": 14, fill: C.dim });
      var c1 = chip(g, 60, 452, 460, "Theorem 1: η ≥ L − C·D_KL — the ball prices the error", C.ink, 0);
      var c2 = chip(g, 540, 452, 360, "Natural gradient (soft) fails on hopper & walker", C.ink, 0);
      return {
        update: function (t) {
          ring.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
          ringTx.setAttribute("opacity", t > 0.2 ? 1 : 0);
          var e1 = ease(clamp((t - 0.3) / 0.3, 0, 1));
          redArrow.setAttribute("opacity", e1 > 0.5 ? 1 : 0);
          crossTx.setAttribute("opacity", t > 0.55 ? 1 : 0);
          var e2 = ease(clamp((t - 0.55) / 0.3, 0, 1));
          tealArrow.setAttribute("opacity", e2 > 0 ? 1 : 0);
          okTx.setAttribute("opacity", t > 0.8 ? 1 : 0);
          c1.setAttribute("opacity", t > 0.82 ? 1 : 0);
          c2.setAttribute("opacity", t > 0.9 ? 1 : 0);
        }
      };
    });

  /* Scene 4 — two samplers: single path vs vine */
  step("Two samplers feed the same objective: trajectories need no resets; the vine's common-random-number branches cut the variance.",
    "Eq. 14, 16; Table 2: vine 2/14/40 min per iteration vs single path 5/35/100 (swimmer → walker).",
    function (g) {
      TX(g, 40, 130, "Two samplers, one objective", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 158, "Both score the batch by  Σₙ [π_θ(aₙ|sₙ)/q(aₙ)] · Q̂(sₙ, aₙ).", { "font-size": 15, fill: C.dim });
      /* left: single path */
      TX(g, 70, 205, "Single path — every pair on the trajectory", { "font-size": 16, "font-weight": 700, fill: C.sub });
      var spPts = [[90, 330], [160, 280], [230, 320], [300, 260], [370, 300], [430, 250]];
      var spLine = poly([], C.blue, 3.5, g);
      var spDots = [], spLabs = [];
      spPts.forEach(function (p, i) {
        spDots.push(S("circle", { cx: p[0], cy: p[1], r: 6, fill: C.blue, opacity: 0 }, g));
        spLabs.push(TX(g, p[0] - 8, p[1] - 12, "s" + (i + 1), { "font-size": 12, fill: C.dim, opacity: 0 }));
      });
      TX(g, 70, 380, "q = π_θold:  ratio is exactly π_θ(aₜ|sₜ)/π_θold(aₜ|sₜ)", { "font-size": 13, fill: C.dim });
      TX(g, 70, 402, "works on physical robots (no resets) — higher variance", { "font-size": 13, fill: C.dim });
      /* right: vine */
      TX(g, 540, 205, "Vine — trunk + rollout set + K branches", { "font-size": 16, "font-weight": 700, fill: C.sub });
      var trunk = [[560, 330], [630, 290], [700, 310], [770, 270], [840, 300], [900, 260]];
      var trLine = poly([], C.blue, 3.5, g);
      var trDots = trunk.map(function (p, i) {
        var rs = (i === 1 || i === 3);
        return S("circle", { cx: p[0], cy: p[1], r: 6, fill: rs ? C.purple : C.blue, opacity: 0 }, g);
      });
      var branches = [];
      [[630, 290], [770, 270]].forEach(function (p, bi) {
        [[-24, -46, C.teal], [26, -40, C.orange]].forEach(function (b) {
          var ln = S("line", { x1: p[0], y1: p[1], x2: p[0], y2: p[1], stroke: b[2], "stroke-width": 2.5, opacity: 0 }, g);
          branches.push([ln, p, b]);
        });
      });
      TX(g, 540, 380, "K actions per rollout-set state (purple), same noise (CRN)", { "font-size": 13, fill: C.dim });
      TX(g, 540, 402, "self-normalized estimator — low variance, needs resets", { "font-size": 13, fill: C.dim });
      var c1 = chip(g, 60, 440, 400, "Atari: vine 400K vs single path 100K steps/iter", C.ink, 0);
      var c2 = chip(g, 500, 440, 400, "Locomotion: 16 sampling rollouts, len 1000, 4 / state", C.ink, 0);
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.45, 0, 1));
          var pts = [];
          for (var i = 0; i < spPts.length; i++) {
            var seg = clamp(e1 * (spPts.length - 1) - i + 1, 0, 1);
            if (seg > 0) pts.push([spPts[i][0], spPts[i][1]]);
          }
          spLine.setAttribute("points", pts.map(function (p) { return p[0] + "," + p[1]; }).join(" "));
          spDots.forEach(function (d, i) {
            var on = e1 * (spPts.length - 1) >= i - 1e-9 ? 1 : 0;
            d.setAttribute("opacity", on);
            spLabs[i].setAttribute("opacity", on);
          });
          var e2 = ease(clamp((t - 0.3) / 0.4, 0, 1));
          var tp = [];
          for (var j = 0; j < trunk.length; j++) {
            if (e2 * (trunk.length - 1) >= j - 1e-9) tp.push(trunk[j]);
          }
          trLine.setAttribute("points", tp.map(function (p) { return p[0] + "," + p[1]; }).join(" "));
          trDots.forEach(function (d, i) { d.setAttribute("opacity", e2 * (trunk.length - 1) >= i - 1e-9 ? 1 : 0); });
          branches.forEach(function (b, i) {
            var be = ease(clamp((t - 0.6 - i * 0.06) / 0.25, 0, 1));
            b[0].setAttribute("opacity", be > 0 ? 1 : 0);
            b[0].setAttribute("x2", b[1][0] + b[2][0] * be);
            b[0].setAttribute("y2", b[1][1] + b[2][1] * be);
          });
          c1.setAttribute("opacity", t > 0.8 ? 1 : 0);
          c2.setAttribute("opacity", t > 0.88 ? 1 : 0);
        }
      };
    });

  /* Scene 5 — one CNN for all seven Atari games */
  step("The same update solves a 33,500-parameter pixel policy: analytic Fisher information keeps the conjugate-gradient solve affordable.",
    "Table 3: 33,500 params, 500 iterations, 100K/400K steps per iteration, δ = 0.01, γ = 0.99, ≈30 h per game.",
    function (g) {
      TX(g, 40, 130, "Scaling up: one CNN plays every game", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 158, "Raw pixels in, action probabilities out — no per-game architecture or tuning.", { "font-size": 15, fill: C.dim });
      var boxes = [
        ["84×84", "screen frames", C.blue],
        ["conv 1", "16 filters, 4×4, str. 2", C.purple],
        ["conv 2", "16 filters, 4×4, str. 2", C.purple],
        ["FC", "20 hidden units", C.orange],
        ["π(a|s)", "softmax over 18 actions", C.teal]
      ];
      var bw = 148, gap = 32, x0 = 52, y0 = 240, bh = 96;
      var els = [];
      boxes.forEach(function (b, i) {
        var x = x0 + i * (bw + gap);
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: y0, width: bw, height: bh, rx: 12, fill: "#131c26", stroke: b[2], "stroke-width": 2 }, grp);
        TX(grp, x + 16, y0 + 36, b[0], { "font-size": 19, "font-weight": 800, fill: C.ink });
        TX(grp, x + 16, y0 + 64, b[1], { "font-size": 12.5, fill: C.sub });
        els.push(grp);
        if (i > 0) arrow(g, x - gap + 4, y0 + bh / 2, x - 6, y0 + bh / 2, C.dim);
      });
      var c1 = chip(g, 60, 392, 400, "Total: 33,500 parameters — same policy for 7 games", C.ink, 0);
      var c2 = chip(g, 500, 392, 400, "FIM by action-integration, not gradient covariance", C.ink, 0);
      var c3 = chip(g, 60, 440, 400, "500 policy iterations ≈ 30 h on a 16-core machine", C.ink, 0);
      var c4 = chip(g, 500, 440, 400, "≈4 rollouts per state; 100K steps/iter single path", C.ink, 0);
      return {
        update: function (t) {
          els.forEach(function (e, i) {
            e.setAttribute("opacity", ease(clamp((t - i * 0.12) / 0.2, 0, 1)));
          });
          c1.setAttribute("opacity", t > 0.62 ? 1 : 0);
          c2.setAttribute("opacity", t > 0.7 ? 1 : 0);
          c3.setAttribute("opacity", t > 0.78 ? 1 : 0);
          c4.setAttribute("opacity", t > 0.86 ? 1 : 0);
        }
      };
    });

  /* Scene 6 — headline: Atari scores from Table 1 */
  step("Atari scores (Table 1): one CNN and one setting play seven games; TRPO beats Deep Q on Pong (20.9 vs 20.0).",
    "Scores after training; bar heights relative within each game — labels are the true scores.",
    function (g) {
      TX(g, 40, 130, "Headline result: one CNN and one setting across seven games", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var legend = [["Deep Q-learning", C.blue], ["TRPO single path", C.teal], ["TRPO vine", C.orange]];
      legend.forEach(function (l, i) {
        var x = 60 + i * 240;
        S("rect", { x: x, y: 152, width: 16, height: 16, rx: 4, fill: l[1] }, g);
        TX(g, x + 24, 166, l[0], { "font-size": 14, fill: C.sub });
      });
      var games = [
        { name: "Breakout", vals: [168.0, 10.8, 34.2], labs: ["168.0", "10.8", "34.2"] },
        { name: "Enduro", vals: [470, 534.6, 430.8], labs: ["470", "534.6", "430.8"] },
        { name: "Pong", vals: [20.0, 20.9, 20.9], labs: ["20.0", "20.9", "20.9"] },
        { name: "Q*bert", vals: [1952, 1973.5, 7732.5], labs: ["1952", "1973.5", "7732.5"] }
      ];
      var cols = [C.blue, C.teal, C.orange];
      var yb = 408, maxH = 210, bars = [];
      games.forEach(function (gm, gi) {
        var gx = 70 + gi * 215, max = Math.max.apply(null, gm.vals);
        TX(g, gx + 30, yb + 28, gm.name, { "font-size": 15, "font-weight": 700, fill: C.ink });
        gm.vals.forEach(function (v, vi) {
          var h = v / max * maxH;
          var x = gx + vi * 52;
          var r = S("rect", { x: x, y: yb, width: 40, height: 0, rx: 5, fill: cols[vi], opacity: 0.9 }, g);
          var lab = TX(g, x - 4, yb - 8, gm.labs[vi], { "font-size": 11.5, "font-weight": 700, fill: C.sub, opacity: 0 });
          bars.push([r, lab, h, gi * 3 + vi]);
        });
      });
      var c1 = chip(g, 60, 452, 460, "TRPO beats Deep Q on Pong (20.9 vs 20.0)", C.ink, 0);
      var c2 = chip(g, 540, 452, 360, "Vine wins Q*bert vs single path: 7732.5 vs 1973.5", C.ink, 0);
      return {
        update: function (t) {
          bars.forEach(function (b) {
            var e = ease(clamp((t - b[3] * 0.045) / 0.35, 0, 1));
            b[0].setAttribute("height", b[2] * e);
            b[0].setAttribute("y", yb - b[2] * e);
            b[1].setAttribute("y", yb - b[2] * e - 6);
            b[1].setAttribute("opacity", e > 0.9 ? 1 : 0);
          });
          c1.setAttribute("opacity", t > 0.82 ? 1 : 0);
          c2.setAttribute("opacity", t > 0.9 ? 1 : 0);
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Trust Region Policy Optimization", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Maximize a first-order surrogate of the return, one KL trust region at a time — from robots to Atari.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();