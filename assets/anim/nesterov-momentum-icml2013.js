/* ICML 2013 "On the importance of initialization and momentum in deep learning"
 * (Sutskever, Martens, Dahl, Hinton). 2013 belief: deep nets from random init
 * need second-order methods (Hessian-free). This paper: careful initialization
 * + Nesterov momentum with a rising schedule closes the gap.
 * Key facts animated: NAG = CM reading the gradient at the lookahead point
 * theta + mu*v; on quadratics NAG = CM with effective momentum mu(1-eps*lambda);
 * schedule Eq 5: mu_t = min(1 - 2^(-1-log2(floor(t/250)+1)), mu_max) starts at
 * 0.5, doubles the time constant every 250 updates, caps at mu_max, drops to
 * 0.9 for the last 1000 updates. Results: Faces autoencoder 36.4 (SGD) -> 7.7
 * (NAG) vs 7.5 Hessian-free; curves 0.48 -> 0.074, MNIST 2.1 -> 0.73; 20-step
 * bit memorization 5.37 (no momentum) -> 0.00005 (NAG mu0=0.995) vs CM's 0.053.
 * All numbers from the paper. Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/nesterov-momentum-icml2013.js"></script>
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

  /* ============ scene 1 — the 2013 belief ============ */
  step("In 2013 the common belief was that deep networks trained from random initialization need second-order methods: Hessian-free optimization (truncated Newton) trained the 11-layer autoencoders and long-range RNNs that plain SGD could not. Challengers appeared - Glorot & Bengio 2010 and Krizhevsky 2012 trained nets up to ~8 layers from random init, and Chapelle & Erhan 2011 beat pre-training with SGD - but the gap to Hessian-free remained. This paper attacks that gap with initialization plus momentum.",
    "2013: deep nets from random init = second-order territory, or so it seemed.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 118, width: 400, height: 148, rx: 8, fill: "#141b23", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      els.push(TX(g, 76, 146, "common belief (2013)", { "font-size": 15, "font-weight": 700, fill: C.red }));
      els.push(TX(g, 76, 174, "deep nets from random init seem to need", { "font-size": 13 }));
      els.push(TX(g, 76, 194, "second-order methods: Hessian-free,", { "font-size": 13 }));
      els.push(TX(g, 76, 214, "truncated Newton. HF trained 11-layer", { "font-size": 13 }));
      els.push(TX(g, 76, 234, "autoencoders + long-range RNNs; SGD", { "font-size": 13 }));
      els.push(TX(g, 76, 254, "left them far behind", { "font-size": 13 }));
      els.push(S("rect", { x: 500, y: 118, width: 400, height: 148, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      els.push(TX(g, 516, 146, "the challenge emerging", { "font-size": 15, "font-weight": 700, fill: C.blue }));
      els.push(TX(g, 516, 174, "Glorot & Bengio 2010, Krizhevsky 2012:", { "font-size": 13 }));
      els.push(TX(g, 516, 194, "first-order nets up to ~8 layers train", { "font-size": 13 }));
      els.push(TX(g, 516, 214, "from random init - not nearly as hard", { "font-size": 13 }));
      els.push(TX(g, 516, 234, "as believed. Chapelle & Erhan 2011:", { "font-size": 13 }));
      els.push(TX(g, 516, 254, "SGD beat pre-training, still short of HF", { "font-size": 13 }));
      els.push.apply(els, ARW(g, 460, 192, 496, 192, C.dim, true));
      els.push(S("rect", { x: 60, y: 288, width: 840, height: 88, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      els.push(TX(g, 80, 316, "This paper: close the gap to HF with initialization + momentum.", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 80, 342, "accelerated theory:  O(L/T\u00b2 + \u03c3/\u221aT)  beats SGD's  O(L/T + \u03c3/\u221aT)", { "font-size": 14, "font-family": "ui-monospace,monospace", fill: C.teal }));
      els.push(TX(g, 80, 364, "the L/T term dominates early - deep learning lives in that transient phase", { "font-size": 13, fill: C.sub }));
      var cnt = makeCounters(g, [
        { x: 300, c: C.teal, label: "accelerated rate (theory only)" },
        { x: 680, c: C.orange, label: "plain SGD vs Hessian-free: to close" }
      ]);
      var vals = ["O(1/T\u00b2)", "gap"];
      return {
        update: function (t) {
          stagger(els, t);
          cnt.set(vals);
        }
      };
    });

  /* ============ scene 2 — one-line difference ============ */
  step("Classical momentum (CM) keeps a velocity: v = mu*v - eps*grad(theta), then theta += v. Nesterov's accelerated gradient (NAG) changes exactly one line: the gradient is evaluated at the lookahead point theta + mu*v, where momentum would land next step. On quadratic objectives the paper proves (Theorem 2.1) that NAG acts like CM independently along each eigendirection, but with effective momentum mu(1 - eps*lambda) - steep directions get a smaller effective momentum, so oscillations are damped and mu near 1 becomes safe.",
    "NAG reads the gradient one step ahead - the only difference.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 112, width: 380, height: 128, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 76, 140, "classical momentum (CM)", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 76, 170, "v \u2190 \u03bcv \u2212 \u03b5\u2207f(\u03b8)", { "font-size": 16, "font-family": "ui-monospace,monospace", fill: C.sub }));
      els.push(TX(g, 76, 194, "\u03b8 \u2190 \u03b8 + v", { "font-size": 16, "font-family": "ui-monospace,monospace", fill: C.sub }));
      els.push(TX(g, 76, 222, "gradient read at the current point", { "font-size": 13, fill: C.dim }));
      els.push(S("rect", { x: 520, y: 112, width: 380, height: 128, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g));
      els.push(TX(g, 536, 140, "Nesterov momentum (NAG)", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 536, 170, "v \u2190 \u03bcv \u2212 \u03b5\u2207f(\u03b8 + \u03bcv)", { "font-size": 16, "font-family": "ui-monospace,monospace", fill: C.ink }));
      els.push(TX(g, 536, 194, "\u03b8 \u2190 \u03b8 + v", { "font-size": 16, "font-family": "ui-monospace,monospace", fill: C.ink }));
      els.push(TX(g, 536, 222, "gradient read one step ahead", { "font-size": 13, fill: C.teal }));
      els.push.apply(els, ARW(g, 444, 176, 516, 176, C.dim));
      els.push(TX(g, 452, 162, "one line", { "font-size": 12, fill: C.dim }));
      /* lookahead mini-diagram on a valley */
      els.push(S("path", { d: "M110,300 Q480,436 850,300", fill: "none", stroke: C.line, "stroke-width": 2, opacity: 0 }, g));
      els.push(TX(g, 110, 292, "loss", { "font-size": 12, fill: C.dim }));
      els.push(S("circle", { cx: 300, cy: 336, r: 5, fill: C.orange, opacity: 0 }, g));
      els.push(TX(g, 268, 328, "\u03b8", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(S("circle", { cx: 372, cy: 352, r: 5, fill: C.teal, opacity: 0 }, g));
      els.push(TX(g, 384, 348, "\u03b8 + \u03bcv  (lookahead)", { "font-size": 13, fill: C.teal }));
      els.push.apply(els, ARW(g, 306, 338, 364, 350, C.orange, true));
      els.push.apply(els, ARW(g, 366, 356, 310, 344, C.teal));
      els.push(TX(g, 420, 382, "if the lookahead is bad, its gradient points back harder -", { "font-size": 13 }));
      els.push(TX(g, 420, 400, "velocity gets corrected sooner", { "font-size": 13 }));
      var cnt = makeCounters(g, [
        { x: 300, c: C.teal, label: "effective momentum on quadratics" },
        { x: 700, c: C.orange, label: "steep directions get damped" }
      ]);
      var vals = ["\u03bc(1\u2212\u03b5\u03bb)", "high \u03bb"];
      return {
        update: function (t) {
          stagger(els, t);
          cnt.set(vals);
        }
      };
    });

  /* ============ scene 3 — why CM zigzags, NAG doesn't ============ */
  step("Theorem 2.1 makes the mechanism concrete on quadratics: along each eigendirection, CM with momentum mu behaves like NAG with effective momentum mu(1 - eps*lambda). In a steep valley (large lambda) that product shrinks, so NAG stops bouncing off the walls; in flat directions it stays near mu, keeping the speedup. That is why NAG tolerates mu = 0.999 while CM oscillates or diverges there - the lookahead preview of the sharp curvature damps the oscillation before it builds up.",
    "Lookahead previews sharp curvature - the bounce dies early.",
    function (g) {
      var els = [], i, j;
      function panel(x, title, col, path, note) {
        els.push(S("rect", { x: x, y: 112, width: 400, height: 208, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, x + 16, 140, title, { "font-size": 14, "font-weight": 700, fill: col }));
        els.push(S("path", { d: "M" + (x + 40) + ",170 Q" + (x + 200) + ",330 " + (x + 360) + ",170", fill: "none", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
        els.push(S("line", { x1: x + 200, y1: 160, x2: x + 200, y2: 300, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "3 4", opacity: 0 }, g));
        els.push(S("path", { d: path, fill: "none", stroke: col, "stroke-width": 2, opacity: 0 }, g));
        els.push(TX(g, x + 16, 308, note, { "font-size": 13, fill: C.sub }));
      }
      panel(60, "CM, momentum \u03bc = 0.9 in a steep valley", C.orange,
        "M70,180 L250,240 L160,262 L244,278 L172,290 L238,296 L182,300", "bounces wall to wall, crawls downhill");
      panel(500, "NAG, same \u03bc = 0.9, same valley", C.teal,
        "M510,180 Q600,240 660,268 T780,298", "effective \u03bc(1\u2212\u03b5\u03bb) is small here \u2192 smooth, fast");
      els.push(S("rect", { x: 60, y: 340, width: 840, height: 66, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      els.push(TX(g, 80, 366, "per eigendirection of the Hessian:  \u03bc_eff = \u03bc(1 \u2212 \u03b5\u03bb)", { "font-size": 16, "font-family": "ui-monospace,monospace", "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 80, 392, "steep \u2192 less effective momentum \u2192 damped \u00b7 flat \u2192 full momentum \u2192 speed kept", { "font-size": 13, fill: C.sub }));
      var cnt = makeCounters(g, [
        { x: 300, c: C.teal, label: "NAG's per-direction momentum" },
        { x: 700, c: C.orange, label: "mu near 1: safe only with NAG" }
      ]);
      var vals = ["\u03bc(1\u2212\u03b5\u03bb)", "stable"];
      return {
        update: function (t) {
          stagger(els, t);
          cnt.set(vals);
        }
      };
    });
  /* ============ scene 4 — the schedule ============ */
  step("Momentum should not start high. Equation 5 sets mu_t = min(1 - 2^(-1-log2(floor(t/250)+1)), mu_max), which equals 1 - 0.5/(floor(t/250)+1): it starts at 0.5, the gap 1-mu halves every 250 updates (the time constant doubles), and saturates at mu_max - up to 0.999 in the paper. The schedule is motivated by Nesterov's own 1 - 3/(t+5) prescription and his condition-number constant. At the very end, dropping mu to 0.9 for the last 1000 updates lets the net converge finely: on MNIST this alone took training error from 1.20 to 0.73 (Table 2).",
    "Start at 0.5, double the time constant every 250 updates, cap, then cool down.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 112, width: 560, height: 270, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      /* axes */
      els.push(S("line", { x1: 110, y1: 350, x2: 110, y2: 130, stroke: C.dim, "stroke-width": 1, opacity: 0 }, g));
      els.push(S("line", { x1: 110, y1: 350, x2: 600, y2: 350, stroke: C.dim, "stroke-width": 1, opacity: 0 }, g));
      els.push(TX(g, 100, 136, "1", { "font-size": 12, fill: C.dim, "text-anchor": "end" }));
      els.push(TX(g, 100, 246, "0.5", { "font-size": 12, fill: C.dim, "text-anchor": "end" }));
      els.push(TX(g, 100, 356, "0", { "font-size": 12, fill: C.dim, "text-anchor": "end" }));
      els.push(TX(g, 552, 370, "updates \u2192", { "font-size": 12, fill: C.dim }));
      /* cap line at mu = 0.999 (y = 130.2) */
      els.push(S("line", { x1: 110, y1: 130.2, x2: 600, y2: 130.2, stroke: C.teal, "stroke-width": 1, "stroke-dasharray": "3 5", opacity: 0 }, g));
      els.push(TX(g, 436, 124, "\u03bcmax = 0.999", { "font-size": 11, fill: C.teal }));
      /* staircase: 0.5 -> 0.75 -> 0.833 -> 0.875 -> 0.9 -> 0.917 ... then flat at cap, cool-down to 0.9 */
      els.push(S("path", {
        d: "M120,240 H170 V185 H220 V166.7 H270 V157.5 H320 V152 H370 V148.3 H410",
        fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0
      }, g));
      els.push(S("path", { d: "M410,148.3 H470", fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "2 5", opacity: 0 }, g));
      els.push(S("path", { d: "M470,130.2 H555 V152 H595", fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g));
      els.push(S("circle", { cx: 120, cy: 240, r: 4, fill: C.teal, opacity: 0 }, g));
      els.push(TX(g, 130, 266, "starts at 0.5", { "font-size": 12, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 150, 306, "gap 1\u2212\u03bc halves every 250 updates", { "font-size": 12, fill: C.sub }));
      els.push(TX(g, 462, 180, "cool-down:", { "font-size": 12, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 462, 196, "\u03bc \u2192 0.9", { "font-size": 12, "font-weight": 700, fill: C.orange }));
      /* right facts box */
      els.push(S("rect", { x: 650, y: 112, width: 250, height: 270, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 666, 140, "Eq. 5, equivalently:", { "font-size": 13, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 666, 168, "\u03bct = 1 \u2212 0.5/(\u230at/250\u230b+1)", { "font-size": 13, "font-family": "ui-monospace,monospace", fill: C.teal }));
      els.push(TX(g, 666, 190, "capped at \u03bcmax", { "font-size": 12, fill: C.sub }));
      els.push(TX(g, 666, 220, "starts at 0.5 (t = 0)", { "font-size": 12, fill: C.sub }));
      els.push(TX(g, 666, 242, "time constant \u00d72 / 250 upd.", { "font-size": 12, fill: C.sub }));
      els.push(TX(g, 666, 264, "\u03bcmax \u2208 {0.999, \u2026, 0.9, 0}", { "font-size": 12, fill: C.sub }));
      els.push(TX(g, 666, 286, "from Nesterov 1983 / 2003", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 666, 316, "Table 2 - cool-down pays:", { "font-size": 12, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 666, 338, "MNIST  1.20 \u2192 0.73", { "font-size": 12, "font-family": "ui-monospace,monospace", fill: C.orange }));
      var cnt = makeCounters(g, [
        { x: 280, c: C.teal, label: "start \u2192 saturation cap" },
        { x: 700, c: C.orange, label: "last updates at \u03bc = 0.9" }
      ]);
      var vals = ["0.5 \u2192 0.999", "1000"];
      return {
        update: function (t) {
          stagger(els, t);
          cnt.set(vals);
        }
      };
    });

  /* ============ scene 5 — autoencoder results ============ */
  step("On the Hinton & Salakhutdinov autoencoder benchmarks - 7 to 11 layer sigmoid nets, 750,000 updates, no regularization, no pre-training - Nesterov momentum with the schedule closes the gap to Hessian-free. On Faces the training error falls from 36.4 (plain SGD) to 7.7 with NAG at mu_max = 0.999, against 7.5 for the paper's improved Hessian-free and 9.3 for classical momentum at the same mu. Curves drops from 0.48 to 0.074 and MNIST from 2.1 to 0.73 - the 0.074 beats Martens 2010's 0.11. The initialization matters as much: scaling sparse init by 0.25 sends the curves error to 16.",
    "First-order + schedule \u2248 Hessian-free - no pre-training, no curvature matrices.",
    function (g) {
      var els = [], i;
      els.push(TX(g, 60, 140, "Faces autoencoder - training error (lower is better)", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      var rows = [
        { lab: "SGD", v: "36.4", w: 380, c: C.red },
        { lab: "CM  \u03bc=0.999", v: "9.3", w: 97, c: C.orange },
        { lab: "NAG  \u03bc=0.999", v: "7.7", w: 80, c: C.teal },
        { lab: "Hessian-free\u2020", v: "7.5", w: 78, c: C.blue }
      ];
      for (i = 0; i < rows.length; i++) {
        var r = rows[i], y = 160 + i * 42;
        els.push(TX(g, 190, y + 20, r.lab, { "font-size": 13, fill: C.sub, "text-anchor": "end" }));
        els.push(S("rect", { x: 200, y: y, width: r.w, height: 30, rx: 4, fill: r.c, opacity: 0 }, g));
        els.push(TX(g, 208 + r.w, y + 20, r.v, { "font-size": 13, "font-weight": 700, fill: r.c }));
      }
      els.push(TX(g, 60, 340, "\u2020 HF with weight decay removed late in training (the paper's improved variant)", { "font-size": 11, fill: C.dim }));
      /* right box: SGD -> NAG + init sensitivity */
      els.push(S("rect", { x: 650, y: 150, width: 250, height: 180, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 666, 176, "SGD \u2192 NAG (\u03bcmax=0.999):", { "font-size": 13, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 666, 202, "Curves   0.48 \u2192 0.074", { "font-size": 13, "font-family": "ui-monospace,monospace", fill: C.sub }));
      els.push(TX(g, 666, 224, "MNIST    2.1 \u2192 0.73", { "font-size": 13, "font-family": "ui-monospace,monospace", fill: C.sub }));
      els.push(TX(g, 666, 246, "Faces   36.4 \u2192 7.7", { "font-size": 13, "font-family": "ui-monospace,monospace", fill: C.sub }));
      els.push(TX(g, 666, 276, "init \u00d70.25 breaks training:", { "font-size": 12, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 666, 298, "curves error 16 vs 0.074", { "font-size": 12, "font-family": "ui-monospace,monospace", fill: C.red }));
      els.push(TX(g, 666, 320, "(Table 3, curves benchmark)", { "font-size": 11, fill: C.dim }));
      els.push(S("rect", { x: 60, y: 368, width: 840, height: 46, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      els.push(TX(g, 80, 397, "750,000 updates, minibatch 200, no regularization, no pre-training - first-order methods catch HF", { "font-size": 14, fill: C.ink }));
      var cnt = makeCounters(g, [
        { x: 300, c: C.teal, label: "Faces: NAG vs their improved HF" },
        { x: 720, c: C.teal, label: "curves vs 0.11 for HF (Martens 2010)" }
      ]);
      var vals = ["7.7 vs 7.5", "0.074"];
      return {
        update: function (t) {
          stagger(els, t);
          cnt.set(vals);
        }
      };
    });
  /* ============ scene 6 — headline: long-range RNNs ============ */
  step("The headline result: RNNs with 100 tanh units on tasks with 80-step dependencies, previously thought untrainable with first-order methods. On 20-step bit memorization the error drops from 5.37 with no momentum to 0.00005 with Nesterov momentum at mu0 = 0.995 - essentially solved, while the biases-only baseline sits at 8.0. Classical momentum, by contrast, degrades as mu grows: 1.75 at 0.9, 0.0017 at 0.98, but 0.053 at 0.995. NAG improves monotonically: 2.77, 0.0144, 0.00005. The lookahead correction is what makes mu near 1 usable.",
    "20-step memory: 5.37 \u2192 0.00005. First-order methods can do deep.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 108, width: 840, height: 58, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      els.push(TX(g, 480, 134, "20-step bit memorization:  5.37 \u2192 0.00005", { "font-size": 21, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 480, 156, "Table 5 \u00b7 RNN with 80-step dependencies \u00b7 zero-one error, average over 4 seeds", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }));
      els.push(TX(g, 90, 196, "zero-one error (log-scale bars)", { "font-size": 13, "font-weight": 700, fill: C.ink }));
      els.push(S("line", { x1: 90, y1: 390, x2: 870, y2: 390, stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
      var bars = [
        { c: 155, h: 150.0, v: "8.0", vc: C.dim, l1: "biases", l2: "only", lc: C.dim },
        { c: 285, h: 145.1, v: "5.37", vc: C.dim, l1: "no", l2: "momentum", lc: C.dim },
        { c: 415, h: 133.5, v: "1.75", vc: C.orange, l1: "CM", l2: "\u03bc = 0.9", lc: C.orange },
        { c: 545, h: 94.6, v: "0.053", vc: C.orange, l1: "CM", l2: "\u03bc = 0.995", lc: C.orange },
        { c: 675, h: 80.0, v: "0.0017", vc: C.blue, l1: "NAG", l2: "\u03bc = 0.98", lc: C.blue },
        { c: 805, h: 17.8, v: "0.00005", vc: C.teal, l1: "NAG", l2: "\u03bc = 0.995", lc: C.teal }
      ];
      for (i = 0; i < bars.length; i++) {
        var b = bars[i], top = 390 - b.h;
        els.push(S("rect", { x: b.c - 45, y: top, width: 90, height: b.h, rx: 3, fill: b.vc, opacity: 0 }, g));
        els.push(TX(g, b.c, top - 7, b.v, { "font-size": 13, "font-weight": 700, fill: b.vc, "text-anchor": "middle" }));
        els.push(TX(g, b.c, 408, b.l1, { "font-size": 12, fill: b.lc, "text-anchor": "middle" }));
        els.push(TX(g, b.c, 423, b.l2, { "font-size": 12, fill: b.lc, "text-anchor": "middle" }));
      }
      els.push(TX(g, 480, 456, "NAG keeps improving as \u03bc \u2192 0.995; CM degrades there (0.053) - lookahead tames sharp directions", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      return {
        update: function (t) { stagger(els, t); }
      };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Momentum, Done Right", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Sutskever, Martens, Dahl & Hinton (ICML 2013): Nesterov momentum + a rising schedule rivals Hessian-free", { "font-size": 16, fill: C.sub });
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