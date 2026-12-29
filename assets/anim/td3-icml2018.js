/* ICML 2018 "Addressing Function Approximation Error in Actor-Critic Methods"
 * (Fujimoto, van Hoof, Meger). Actor-critic methods like DDPG overestimate
 * their value estimates - the policy gradient is a hidden max operator - and
 * the bias compounds through bootstrapping. TD3 = DDPG + three fixes:
 * Clipped Double Q-learning (min over twin critics), delayed policy updates
 * (actor every d=2 steps), target policy smoothing (clipped noise on the
 * target action). Results: wins 6 of 7 MuJoCo tasks (Table 1): HalfCheetah
 * 9636.95 vs DDPG 3305.60, Ant 4372.44 vs 1005.30, beating PPO/TRPO/ACKTR/SAC.
 * Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/td3-icml2018.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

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

  function stagger(els, t) {
    var e = ease(t), kk, st = 1.15 / els.length;
    for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
  }

  /* horizontal bar row helper: label left, bar, value at end. returns {set(t)} */
  function barRow(parent, x, y, wMax, row, scale, col) {
    TX(parent, x, y + 4, row.lab, { "font-size": 14, fill: C.sub, "text-anchor": "end" });
    var bar = S("rect", { x: x + 12, y: y - 11, width: 0, height: 18, rx: 3, fill: col || C.blue, opacity: 0.9 }, parent);
    var val = TX(parent, x + 20, y + 4, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
    return {
      set: function (t) {
        var w = row.v * scale * ease(t);
        bar.setAttribute("width", w.toFixed(1));
        val.setAttribute("x", (x + 12 + w + 8).toFixed(1));
        val.textContent = row.dis || row.v;
      }
    };
  }

  /* ============ scene 1 — the disease: overestimation feedback loop ============ */
  step("Deterministic actor-critic algorithms like DDPG have a hidden pathology. The actor climbs the critic's action-gradient - that greedy climb is a max operator in disguise. So when the approximate critic carries any error, the policy is pushed toward actions whose estimates happened to be inflated: E[Q(s, pi_approx)] >= E[Q^pi(s, pi_approx)] (Equations 5-7). The critic's next bootstrap target inherits that bias, the loop compounds, and Figure 1 shows it raw: while DDPG trains on Hopper-v1 and Walker2d-v1, its value estimates climb 50-100% above the true discounted returns over a million steps - while the clipped variant (blue) stays glued to the truth. This is the same max-operator bias Q-learning always had; the policy gradient just hides it.",
    "The policy gradient is a hidden max operator - bias compounds through the loop.",
    function (g) {
      var els = [];
      els.push(TX(g, 60, 130, "the actor-critic feedback loop (DDPG)", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(S("rect", { x: 60, y: 148, width: 150, height: 46, rx: 8, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 135, 177, "actor  pi(s)", { "font-size": 15, "text-anchor": "middle", "font-weight": 700, fill: C.blue }));
      els.push(S("rect", { x: 330, y: 148, width: 150, height: 46, rx: 8, fill: "#141b23", stroke: C.sub, opacity: 0 }, g));
      els.push(TX(g, 405, 177, "environment", { "font-size": 15, "text-anchor": "middle", fill: C.sub }));
      els.push(S("rect", { x: 195, y: 262, width: 150, height: 46, rx: 8, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 270, 291, "critic  Q(s,a)", { "font-size": 15, "text-anchor": "middle", "font-weight": 700, fill: C.orange }));
      els.push.apply(els, ARW(g, 214, 171, 326, 171, C.dim));
      els.push(TX(g, 245, 162, "action a", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 380, 198, 320, 258, C.dim));
      els.push(TX(g, 380, 235, "r, s'", { "font-size": 12, fill: C.dim }));
      els.push.apply(els, ARW(g, 191, 258, 140, 200, C.red));
      els.push(TX(g, 96, 240, "gradient: climb Q", { "font-size": 12, fill: C.red }));
      els.push(TX(g, 60, 340, "greedy climb on an approximate critic:", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 60, 362, "overrated actions get reinforced ->", { "font-size": 14, fill: C.red }));
      els.push(TX(g, 60, 380, "next target inherits the bias -> repeat", { "font-size": 14, fill: C.red }));
      /* right: value vs true value schematic (Figure 1) */
      els.push(S("rect", { x: 520, y: 112, width: 400, height: 260, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 540, 140, "Figure 1 (schematic): value vs true value", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(S("line", { x1: 560, y1: 340, x2: 900, y2: 340, stroke: C.line }, g));
      els.push(S("line", { x1: 560, y1: 160, x2: 560, y2: 340, stroke: C.line }, g));
      els.push(TX(g, 548, 350, "0", { "font-size": 11, fill: C.dim, "text-anchor": "end" }));
      els.push(TX(g, 900, 358, "time steps (1e6)", { "font-size": 11, fill: C.dim, "text-anchor": "end" }));
      var est = S("path", { d: "", stroke: C.orange, "stroke-width": 2.5, fill: "none" }, g);
      var tru = S("path", { d: "", stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 4", fill: "none" }, g);
      var est2 = S("path", { d: "", stroke: C.teal, "stroke-width": 2.5, fill: "none" }, g);
      els.push(est); els.push(tru); els.push(est2);
      els.push(TX(g, 700, 258, "DDPG estimate", { "font-size": 13, fill: C.orange }));
      els.push(TX(g, 700, 276, "- -  true value", { "font-size": 13, fill: C.orange }));
      els.push(TX(g, 700, 294, "Clipped Double Q", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 575, 195, "inflation:", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 575, 213, "≈50-100% (figure read)", { "font-size": 15, "font-weight": 800, fill: C.red }));
      var cnt = makeCounters(g, [
        { x: 240, c: C.red, label: "value inflation, DDPG (Fig 1)" },
        { x: 560, c: C.orange, label: "mechanism: hidden max operator" },
        { x: 830, c: C.teal, label: "cured by: TD3" }
      ]);
      function curve(fn, y0, y1) {
        var d = "";
        for (var i = 0; i <= 40; i++) {
          var x = 560 + i * 8.5, y = y0 + (y1 - y0) * fn(i / 40);
          d += (i ? " L" : "M") + x.toFixed(1) + "," + y.toFixed(1);
        }
        return d;
      }
      return {
        update: function (t) {
          stagger(els, t);
          var e = ease(t);
          est.setAttribute("d", curve(function (u) { return 0.15 + 0.85 * (1 - Math.exp(-3.2 * u)) * 1.18; }, 340, 170));
          tru.setAttribute("d", curve(function (u) { return 0.15 + 0.85 * (1 - Math.exp(-3.2 * u)); }, 340, 170));
          est2.setAttribute("d", curve(function (u) { return 0.15 + 0.85 * (1 - Math.exp(-3.2 * u)) * 1.04 * (1 - 0.1 * e); }, 340, 170));
          cnt.set(["+≈50-100%", "Eq 5-7", "TD3"]);
        }
      };
    });

  /* ============ scene 2 — fix 1: Clipped Double Q-learning ============ */
  step("Fix 1 (Section 4.2): Clipped Double Q-learning. Train two critics, Q1 and Q2, and build the regression target from the MINIMUM of the two: y = r + gamma * min(Q1(s',a-tilde), Q2(s',a-tilde)) (Equation 15). The min can never add overestimation beyond standard Q-learning; it may underestimate - and underestimation is benign, because an action rated too low is simply never reinforced, so the error cannot propagate through the policy. Double-Q actor-critics do not do this: Figure 2 shows their estimates still drift above truth, because the two networks share the replay buffer and each other's targets. One actor suffices - it is optimized against Q1, and both critics share the clipped target, so the whole fix costs exactly one extra network. Bonus: the expected minimum drops as the estimates' variance grows, so the min also prefers low-variance, safer states.",
    "Clipped Double Q-learning: keep the pessimistic twin - bias cannot compound.",
    function (g) {
      var els = [];
      els.push(TX(g, 60, 130, "one target, two opinions - keep the min (Equation 15)", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      /* target action node */
      els.push(S("rect", { x: 60, y: 160, width: 190, height: 60, rx: 8, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 155, 185, "a-tilde = pi(s') + eps", { "font-size": 14, "text-anchor": "middle", fill: C.blue }));
      els.push(TX(g, 155, 205, "smoothed target action", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      /* critic 1 - optimistic */
      els.push(S("rect", { x: 330, y: 150, width: 200, height: 66, rx: 8, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 430, 176, "Q1:  11.0", { "font-size": 17, "text-anchor": "middle", "font-weight": 800, fill: C.orange }));
      els.push(TX(g, 430, 200, "overestimates - chases noise", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      /* critic 2 */
      els.push(S("rect", { x: 330, y: 250, width: 200, height: 66, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 430, 276, "Q2:  8.1", { "font-size": 17, "text-anchor": "middle", "font-weight": 800, fill: C.teal }));
      els.push(TX(g, 430, 300, "less fooled by noise", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 254, 178, 326, 180, C.dim));
      els.push.apply(els, ARW(g, 254, 200, 326, 278, C.dim));
      /* min node */
      els.push(S("circle", { cx: 615, cy: 250, r: 30, fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(TX(g, 615, 257, "min", { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.teal }));
      els.push.apply(els, ARW(g, 534, 190, 590, 236, C.dim));
      els.push.apply(els, ARW(g, 534, 276, 590, 262, C.dim));
      /* target output */
      els.push(S("rect", { x: 690, y: 222, width: 230, height: 66, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 805, 248, "y = r + gamma * 8.1", { "font-size": 15, "text-anchor": "middle", "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 805, 272, "the pessimist sets the target", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 647, 252, 686, 254, C.teal));
      els.push(TX(g, 60, 348, "why min beats Double-Q (Fig 2): shared replay buffer + shared targets make the twins correlated,", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 60, 368, "so DQ-AC and DDQN-AC still overestimate. The min needs no independence - it just upper-bounds Q2 by Q1.", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 60, 392, "one actor, optimized against Q1; both critics share y  ->  the fix costs one extra network", { "font-size": 13.5, fill: C.teal }));
      var cnt = makeCounters(g, [
        { x: 240, c: C.teal, label: "the operator that caps bias" },
        { x: 540, c: C.blue, label: "twin critics = 1 extra net" },
        { x: 830, c: C.orange, label: "target can only err low" }
      ]);
      return {
        update: function (t) { stagger(els, t); cnt.set(["min", "2", "<="]); }
      };
    });
  /* ============ scene 3 — fix 2: delayed policy updates ============ */
  step("Fix 2 (Section 4.3): delayed policy updates. The actor is updated only once every d steps - d = 2 in every experiment - while both critics update every step: the two-timescale scheme. Rationale (Equations 12-14): for an approximate Q, the Bellman backup does not contract toward a fixed point, so Q converges to the true return MINUS a discounted sum of past TD errors (Equation 12). Those errors are large early. If the actor chased the critic at full speed, it would climb a moving, miscalibrated surface and the two chase each other; slowing the actor by a factor d lets the critics settle while the policy moves on a two-timescale, giving the critic time to become accurate before the policy exploits it. Target networks get the same treatment the hard way: soft update theta' <- tau*theta + (1-tau)*theta' with tau = 0.005 - a slow creep instead of jumps. Ablation: TD3 without delay (TD3-DP) still learns but degrades on 2 of 4 tasks (Table 2: Hopper 2407 vs 3305).",
    "Two-timescale: critics race, the actor strolls - delay d = 2.",
    function (g) {
      var els = [];
      els.push(TX(g, 60, 130, "one training step timeline (update = filled cell)", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      var i, cols = [];
      /* rows: critics (every step), actor (every 2nd), targets (slow) */
      var rows = [
        { y: 160, lab: "critics Q1, Q2", col: C.orange, every: 1, txt: "every step" },
        { y: 232, lab: "actor pi (d = 2)", col: C.blue, every: 2, txt: "every 2nd step" },
        { y: 304, lab: "targets (tau)", col: C.teal, every: 0, txt: "tiny nudge each step: tau = 0.005" }
      ];
      for (var r = 0; r < rows.length; r++) {
        var row = rows[r];
        els.push(TX(g, 240, row.y + 4, row.lab, { "font-size": 14, fill: C.sub, "text-anchor": "end" }));
        for (i = 0; i < 10; i++) {
          var on = row.every === 0 ? i >= 0 : i % row.every === 0;
          var cell = S("rect", {
            x: 260 + i * 34, y: row.y - 14, width: 28, height: 24, rx: 4,
            fill: on ? row.col : "none", stroke: on ? row.col : C.line,
            opacity: on ? 0.85 : 1
          }, g);
          els.push(cell); cols.push({ el: cell, r: r, i: i, on: on });
          els.push(TX(g, 260 + i * 34 + 14, row.y + 2, on ? "" : "·", { "font-size": 13, "text-anchor": "middle", fill: C.dim }));
        }
        els.push(TX(g, 618, row.y + 4, row.txt, { "font-size": 13, fill: C.dim }));
      }
      els.push(TX(g, 60, 360, "Q converges to: true return  -  discounted sum of past TD errors (Eq 12).", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 60, 382, "The actor waits for those errors to shrink; the critics race ahead. Slowing the actor = less chasing.", { "font-size": 14, fill: C.teal }));
      var cnt = makeCounters(g, [
        { x: 240, c: C.blue, label: "d: actor delay (steps)" },
        { x: 540, c: C.teal, label: "tau: target soft-update rate" },
        { x: 830, c: C.orange, label: "actor updates per critic" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), shown = Math.floor(e * 11);
          for (var kk = 0; kk < cols.length; kk++) {
            var c = cols[kk];
            c.el.setAttribute("opacity", (c.i <= shown) ? (c.on ? 0.85 : 1) : 0);
          }
          stagger(els, clamp(t * 1.6, 0, 1));
          cnt.set(["d = 2", "tau = 0.005", "1/2"]);
        }
      };
    });

  /* ============ scene 4 — fix 3: target policy smoothing ============ */
  step("Fix 3 (Section 4.4): target policy smoothing. Deterministic policies are deterministic maximizers - they can sit exactly on a spike of the approximated Q surface, and the target then amplifies that error. So TD3 adds noise to the TARGET action before evaluating it: y = r + gamma * Q(s', pi(s-tilde) + epsilon), with epsilon ~ clip(N(0, sigma-tilde), -c, c), sigma-tilde = 0.2 and c = 0.5 (Eqs 10, 15). Effect: the critic is asked its value at a small neighborhood of actions, and the clipped minimum averages the peak away - the local shape gets smoothed, exactly like the expectation over SARSA's exploration policy (Eq 13). A sharp spurious spike in Q can no longer be a single action the actor can exploit; it must be a broad region, and broad regions are much harder for a deterministic policy to hit. The noise is clipped so one wild sample cannot poison the target, and it is applied only to targets - the executed policy stays deterministic.",
    "Target policy smoothing: average Q over a neighborhood - spikes can't be exploited.",
    function (g) {
      var els = [];
      els.push(TX(g, 60, 130, "Q(action) near the greedy action (schematic)", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      /* left panel: unsmoothed */
      els.push(S("rect", { x: 55, y: 150, width: 400, height: 200, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 255, 178, "before: actor sits on the spike", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub }));
      els.push(S("line", { x1: 85, y1: 320, x2: 430, y2: 320, stroke: C.line }, g));
      var spike = S("path", { d: "", stroke: C.red, "stroke-width": 2.5, fill: "none" }, g);
      els.push(spike);
      var mark1 = S("circle", { cx: 275, cy: 196, r: 6, fill: C.red, opacity: 0 }, g);
      els.push(mark1);
      els.push(TX(g, 290, 200, "pi(s') lands HERE", { "font-size": 12.5, fill: C.red }));
      els.push(TX(g, 85, 338, "action ->", { "font-size": 11.5, fill: C.dim }));
      /* right panel: smoothed */
      els.push(S("rect", { x: 505, y: 150, width: 400, height: 200, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 705, 178, "after: target = min over pi+eps", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub }));
      els.push(S("line", { x1: 535, y1: 320, x2: 880, y2: 320, stroke: C.line }, g));
      var smooth = S("path", { d: "", stroke: C.teal, "stroke-width": 2.5, fill: "none" }, g);
      els.push(smooth);
      var dots = [];
      for (var i = 0; i < 5; i++) {
        var uD = 0.42 + i * 0.065;
        var yD = 320 - (0.3 + 0.45 * Math.exp(-60 * (uD - 0.55) * (uD - 0.55))) * 130 - 14;
        dots.push(S("circle", { cx: (535 + uD * 345).toFixed(1), cy: yD.toFixed(1), r: 4, fill: C.blue, opacity: 0 }, g));
        els.push(dots[i]);
      }
      els.push(TX(g, 705, 338, "pi(s') + eps,  eps ~ clip(N(0, 0.2), +/-0.5)", { "font-size": 12.5, "text-anchor": "middle", fill: C.blue }));
      els.push(TX(g, 535, 355, "eps samples -> target = min(Q1,Q2): peak averaged away", { "font-size": 13, fill: C.dim }));
      var cnt = makeCounters(g, [
        { x: 240, c: C.red, label: "exploitable spike, raw target" },
        { x: 540, c: C.blue, label: "smoothing noise sigma-tilde" },
        { x: 830, c: C.teal, label: "clip range +/- c (safety)" }
      ]);
      function sp(u) { return 0.3 + 0.55 * Math.exp(-300 * (u - 0.55) * (u - 0.55)); }
      function sm(u) { return 0.3 + 0.45 * Math.exp(-60 * (u - 0.55) * (u - 0.55)); }
      return {
        update: function (t) {
          stagger(els, t);
          var e = ease(t), d1 = "", d2 = "", i;
          for (i = 0; i <= 60; i++) {
            var u = i / 60;
            d1 += (i ? " L" : "M") + (85 + u * 345).toFixed(1) + "," + (320 - sp(u) * 130).toFixed(1);
            var v = sp(u) + (sm(u) - sp(u)) * e;
            d2 += (i ? " L" : "M") + (535 + u * 345).toFixed(1) + "," + (320 - v * 130).toFixed(1);
          }
          spike.setAttribute("d", d1);
          smooth.setAttribute("d", d2);
          mark1.setAttribute("opacity", clamp(e * 2.2 - 0.3, 0, 1));
          for (i = 0; i < dots.length; i++) {
            dots[i].setAttribute("opacity", clamp(e * 2.2 - 0.4 - i * 0.06, 0, 1));
          }
          cnt.set(["min", "0.2", "c = 0.5"]);
        }
      };
    });

  /* ============ scene 5 — target networks (Figure 3) ============ */
  step("The unglamorous fix that makes all three work: a SLOWLY updated target network. Figure 3 runs DDPG on a fixed random policy and a learned policy, sweeping tau. With a fixed policy, all taus converge (a band around truth) - the TD target is just a stable regression. With a learned policy, tau = 1 (hard copies) and tau = 0.1 diverge: the policy chases an ever-moving target, errors amplify - the same runaway as scene 1, faster. tau = 0.005 and 0.01 stay bounded. TD3 takes tau = 0.005 everywhere. This is why the paper's three fixes are a PACKAGE: the min caps how far a bad target can overestimate, the delay keeps the actor off a miscalibrated critic, and the tiny tau keeps the targets themselves from chasing the policy. Drop any one and the remaining two get overwhelmed (Table 2: AHE-style partial fixes score 907-1821 on Hopper vs TD3's 3305).",
    "Slow targets (tau = 0.005): the quiet precondition for all three fixes.",
    function (g) {
      var els = [];
      els.push(TX(g, 60, 130, "Figure 3: value estimates over training, two regimes", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      /* left panel: fixed policy */
      els.push(S("rect", { x: 55, y: 150, width: 400, height: 210, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 255, 178, "fixed random policy", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub }));
      els.push(S("line", { x1: 85, y1: 330, x2: 430, y2: 330, stroke: C.line }, g));
      var band = S("rect", { x: 85, y: 188, width: 345, height: 14, fill: C.teal, opacity: 0 }, g);
      els.push(band);
      els.push(S("line", { x1: 85, y1: 195, x2: 430, y2: 195, stroke: C.dim, "stroke-dasharray": "3 5", opacity: 0.8 }, g));
      els.push(TX(g, 430, 182, "true value", { "font-size": 11, "text-anchor": "end", fill: C.dim }));
      els.push(TX(g, 85, 348, "all tau converge - regression only", { "font-size": 12, fill: C.teal }));
      /* right panel: learned policy */
      els.push(S("rect", { x: 505, y: 150, width: 400, height: 210, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 705, 178, "learned policy", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub }));
      els.push(S("line", { x1: 535, y1: 330, x2: 880, y2: 330, stroke: C.line }, g));
      var d1 = S("path", { d: "", stroke: C.red, "stroke-width": 2.2, fill: "none" }, g);
      var d2 = S("path", { d: "", stroke: C.orange, "stroke-width": 2.2, fill: "none" }, g);
      var ok = S("path", { d: "", stroke: C.teal, "stroke-width": 2.4, fill: "none" }, g);
      els.push(d1); els.push(d2); els.push(ok);
      els.push(TX(g, 535, 348, "fast tau diverge - the policy chases its own target", { "font-size": 12, fill: C.red }));
      els.push(TX(g, 535, 372, "red: tau=1 | orange: tau=0.1 | teal: tau=0.005 stays bounded", { "font-size": 12.5, fill: C.dim }));
      els.push(TX(g, 60, 386, "TD3 uses tau = 0.005 for both target critics and target actor - the slow end of every timescale.", { "font-size": 13.5, fill: C.ink }));
      var cnt = makeCounters(g, [
        { x: 240, c: C.teal, label: "tau = 0.005 (TD3's choice)" },
        { x: 540, c: C.red, label: "tau = 1: hard copy" },
        { x: 830, c: C.orange, label: "tau = 0.1: still too fast" }
      ]);
      function div(u) { return 0.2 + 0.85 * Math.exp(2.2 * u); }
      function pathFor(fn, x0, yTop, yBot, n) {
        var d = "";
        for (var i = 0; i <= n; i++) {
          var u = i / n;
          d += (i ? " L" : "M") + (x0 + u * 345).toFixed(1) + "," + (yBot - (yBot - yTop) * clamp(fn(u), 0, 1)).toFixed(1);
        }
        return d;
      }
      return {
        update: function (t) {
          stagger(els, t);
          var e = ease(t);
          band.setAttribute("opacity", (0.22 * e).toFixed(2));
          d1.setAttribute("d", pathFor(div, 535, 200, 330, 40));
          d2.setAttribute("d", pathFor(function (u) { return 0.25 + 0.4 * u + 0.35 * Math.exp(1.4 * u); }, 535, 200, 330, 40));
          ok.setAttribute("d", pathFor(function (u) { return 0.25 + 0.4 * (1 - Math.exp(-3 * u)) + 0.04 * Math.sin(u * 12); }, 535, 200, 330, 40));
          cnt.set(["0.005", "1", "0.1"]);
        }
      };
    });

  /* ============ scene 6 — headline: Table 1 ============ */
  step("Headline (Table 1): max average return over 10 trials on MuJoCo, after 1M steps. TD3 wins 6 of 7 tasks outright. HalfCheetah: 9636.95 (+/-859.06) vs DDPG's 3305.60 and 'our DDPG' reimplementation's 8577.29 - the paper's own careful baseline, which more than doubles vanilla DDPG. Ant: 4372.44 vs 1005.30, beating ACKTR (1821.94), PPO (1083.20), SAC (655.35). Walker2d: 4682.82 vs 3317.69 (PPO). The one loss: InvertedDoublePendulum, where DDPG's 9355.52 edges TD3's 9337.47 - a task where nearly every method converges near 9000+, so there is little headroom to win. Table 2's ablations then peel the fixes back one by one: drop the delay (TD3-DP) and Hopper falls 3305 -> 2407; drop the min or the smoothing and Ant/Hopper collapse. All three, all the time.",
    "TD3: 6 of 7 MuJoCo tasks won - HalfCheetah ~3x DDPG.",
    function (g) {
      var els = [];
      els.push(TX(g, 60, 126, "HalfCheetah - max avg return (Table 1)", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      var L = [
        { lab: "TD3", v: 9636.95, dis: "9636.95" },
        { lab: "Our DDPG", v: 8577.29, dis: "8577.29" },
        { lab: "DDPG", v: 3305.60, dis: "3305.60" },
        { lab: "ACKTR", v: 1450.46, dis: "1450.46" },
        { lab: "SAC", v: 2347.19, dis: "2347.19" },
        { lab: "PPO", v: 1795.43, dis: "1795.43" },
        { lab: "TRPO", v: 0, dis: "-15.57" }
      ];
      var Lr = [];
      for (var i = 0; i < L.length; i++) {
        var y = 152 + i * 30;
        var col = L[i].lab === "TD3" ? C.teal : (L[i].lab === "Our DDPG" ? C.blue : C.dim);
        Lr.push(barRow(g, 165, y, 300, L[i], 0.038, col));
      }
      els.push(TX(g, 560, 126, "Ant - max avg return (Table 1)", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      var R = [
        { lab: "TD3", v: 4372.44, dis: "4372.44" },
        { lab: "ACKTR", v: 1821.94, dis: "1821.94" },
        { lab: "PPO", v: 1083.20, dis: "1083.20" },
        { lab: "DDPG", v: 1005.30, dis: "1005.30" },
        { lab: "SAC", v: 655.35, dis: "655.35" }
      ];
      var Rr = [];
      for (var j = 0; j < R.length; j++) {
        var y2 = 152 + j * 30;
        var col2 = R[j].lab === "TD3" ? C.teal : C.dim;
        Rr.push(barRow(g, 665, y2, 300, R[j], 0.038, col2));
      }
      els.push(TX(g, 560, 315, "Walker2d: 4682.82 vs best baseline 3317.69 (PPO)", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 560, 335, "Hopper: 3564.07 vs 2996.66 (SAC)", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 560, 355, "Reacher: -3.60 vs -4.01 (Our DDPG)", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 560, 375, "InvPendulum: 1000.00 (tied, both perfect)", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 60, 375, "Only loss: InvDoublePendulum", { "font-size": 13, fill: C.red }));
      els.push(TX(g, 60, 395, "DDPG 9355.52 > TD3 9337.47 (near-saturation task)", { "font-size": 13, fill: C.red }));
      var cnt = makeCounters(g, [
        { x: 240, c: C.teal, label: "HalfCheetah TD3 (DDPG: 3305.60)" },
        { x: 540, c: C.teal, label: "Ant TD3 (DDPG: 1005.30)" },
        { x: 830, c: C.orange, label: "tasks won outright of 7" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < Lr.length; k++) Lr[k].set(clamp(e * 1.3 - k * 0.05, 0, 1));
          for (var m = 0; m < Rr.length; m++) Rr[m].set(clamp(e * 1.3 - m * 0.05, 0, 1));
          stagger(els, clamp(t * 1.6, 0, 1));
          cnt.set(["9636.95", "4372.44", "6 / 7"]);
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "12px";
    root.style.padding = "10px 10px 8px";
    root.style.boxShadow = "0 2px 18px rgba(0,0,0,0.45)";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 24, 54, "TD3: Actor-Critic Without Overestimation", {
      "font-size": 30, "font-weight": 800, fill: C.ink
    });
    TX(svg, 24, 84, "Fujimoto, van Hoof & Meger (ICML 2018) - DDPG + 3 fixes: clipped double Q, delayed updates, target smoothing", {
      "font-size": 15, fill: C.sub
    });
    S("line", { x1: 24, y1: 496, x2: 936, y2: 496, stroke: C.line }, svg);
    var capTx = null, indTx = null, btnPrev, btnPause, btnNext;
    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      var ft = TX(g, 24, 522, st.footer, { "font-size": 14.5, fill: C.dim });
      var scene = st.build(g);
      return { g: g, scene: scene, st: st, ft: ft };
    });
    var DUR = 2600, HOLD = 500;
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:8px;";
    function mkBtn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      return b;
    }
    btnPrev = mkBtn("Prev"); btnPause = mkBtn("Pause"); btnNext = mkBtn("Next");
    capTx = document.createElement("span");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:13.5px;line-height:1.4;";
    indTx = document.createElement("span");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    bar.appendChild(btnPrev); bar.appendChild(btnPause); bar.appendChild(btnNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);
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
      scenes[state.idx].scene.update(clamp(state.t, 0, 1));
      scenes[state.idx].ft.setAttribute("opacity", 1);
      capTx.textContent = scenes[state.idx].st.caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      btnPause.textContent = state.playing ? "Pause" : "Play";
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
    btnPrev.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnNext.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnPause.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };
    state.raf = requestAnimationFrame(tick);
    render();
    el._pwaDestroy = function () {
      if (state.raf) cancelAnimationFrame(state.raf);
      el.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();