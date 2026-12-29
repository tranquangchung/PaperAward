/* assets/anim/hyperopt-modelsearch-icml2013.js - animated explainer for
   Making a Science of Model Search (ICML 2013, Bergstra, Yamins & Cox)
   Shared engine lineage.
 * Usage: <script src="assets/anim/hyperopt-modelsearch-icml2013.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

/* scenes for assets/anim/hyperopt-modelsearch-icml2013.js - 6 scenes */

function hyCard(g, x, y, w, h, col) {
  return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a21",
    stroke: col || C.line, "stroke-width": 1.5 }, g);
}
function hyChip(g, x, y, w, txt, col, size) {
  S("rect", { x: x, y: y, width: w, height: 26, rx: 13, fill: col, opacity: 0.16 }, g);
  return TX(g, x + w / 2, y + 18, txt, { "font-size": size || 13, "font-weight": 700,
    fill: col, "text-anchor": "middle" });
}

/* ============ scene 1 - the space is a program ============ */
step(
  "The search space is written as one expression G: random nodes - normal, uniform, log-uniform, choice - composed into a DAG. The paper's example has three hyperparameters in four lines. choice nodes make parameters conditional: if the choice picks a, the uniform's value cannot affect any score, so it never needs credit.",
  "null expression = random-search prior + legal bounds for any optimizer - 238 hyperparameters in the full space",
  function (g) {
    hyCard(g, 40, 120, 400, 216);
    TX(g, 60, 150, "G = {", { "font-size": 16, "font-weight": 700, fill: C.teal });
    TX(g, 76, 178, "a = normal(0, 1),", { "font-size": 15, fill: C.ink });
    TX(g, 76, 204, "b = choice(0,", { "font-size": 15, fill: C.orange });
    TX(g, 92, 230, "log(uniform(2, 10)), a)}", { "font-size": 15, fill: C.ink });
    TX(g, 60, 268, "b takes: 0,  or a,  or uniform(2, 10)", { "font-size": 13, fill: C.dim });
    TX(g, 60, 292, "3 hyperparameters in 4 lines", { "font-size": 13, fill: C.dim });
    /* DAG on the right */
    S("circle", { cx: 600, cy: 220, r: 44, fill: "#141a21", stroke: C.orange, "stroke-width": 1.5 }, g);
    TX(g, 600, 216, "choice", { "font-size": 14, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
    TX(g, 600, 234, "arm 0 / a / unif", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    S("circle", { cx: 790, cy: 160, r: 40, fill: "#141a21", stroke: C.blue, "stroke-width": 1.5 }, g);
    TX(g, 790, 156, "uniform", { "font-size": 13, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
    TX(g, 790, 172, "(2, 10)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    S("circle", { cx: 790, cy: 288, r: 40, fill: "#141a21", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 790, 284, "a ~ N(0,1)", { "font-size": 13, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(g, 790, 300, "normal", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 640, 196, 752, 170, C.gray);
    arrow(g, 640, 246, 752, 276, C.gray);
    var note = TX(g, 480, 366, "unused branches get no credit - conditional parameters for optional components", { "font-size": 14, fill: C.sub });
    return {
      update: function (t) {
        var e = ease(t) * 3.2;
        note.setAttribute("opacity", clamp(e - 1.4, 0, 1));
      }
    };
  });

/* ============ scene 2 - two densities, one ratio ============ */
step(
  "TPE models one hyperparameter at a time. It fits Gaussian mixture l(x) to the values seen in the best trials and g(x) to the values seen everywhere else, then proposes the x maximizing the ratio l/g: values the winners used and the crowd avoided. A suggestion costs one to two seconds.",
  "l fit to the top sqrt(T)/4 of T trials; the last 25 weighted fully, older trials ramped 0 -> 1",
  function (g) {
    hyCard(g, 40, 116, 880, 276);
    /* axis */
    arrow(g, 90, 340, 560, 340, C.dim);
    TX(g, 545, 362, "one hyperparameter's values", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
    /* scatter: gray = all trials, teal = good trials */
    var xs = [130, 150, 175, 200, 230, 255, 285, 310, 340, 365, 395, 420, 450, 480, 505, 530];
    var good = { 420: 1, 450: 1, 480: 1, 505: 1, 530: 1 };
    var dots = [];
    for (var i = 0; i < xs.length; i++) {
      var jy = 320 - ((i * 37) % 5) * 8;
      var isGood = !!good[xs[i]];
      dots.push(dot(g, xs[i], isGood ? 330 : jy, 4, isGood ? C.teal : C.gray));
    }
    /* g curve (gray, wide) and l curve (teal, narrow) */
    var gPath = "M 100 338 Q 260 250 420 338";
    var lPath = "M 380 338 Q 470 210 555 338";
    var pg = S("path", { d: gPath, fill: "none", stroke: C.sub, "stroke-width": 2 }, g);
    var pl = S("path", { d: lPath, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    /* ratio curve (orange), peaking at x* */
    var pr = S("path", { d: "M 100 336 Q 300 330 420 260 Q 470 180 545 300", fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
    var star = TX(g, 470, 158, "x* = argmax l(x)/g(x)", { "font-size": 14, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
    arrow(g, 470, 166, 470, 196, C.orange);
    /* legend */
    TX(g, 620, 150, "teal: good-trial values (top sqrt(T)/4)", { "font-size": 13, fill: C.teal });
    TX(g, 620, 176, "gray: values of all other trials", { "font-size": 13, fill: C.sub });
    TX(g, 620, 202, "l(x), g(x): Gaussian mixtures per hypers", { "font-size": 13, fill: C.dim });
    var note = TX(g, 620, 250, "1-2 s per suggestion:", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 620, 272, "negligible vs 30-min pipeline trainings", { "font-size": 13, fill: C.dim });
    return {
      update: function (t) {
        var e = ease(t) * 3.6;
        pg.setAttribute("opacity", clamp(e - 0.6, 0, 1));
        pl.setAttribute("opacity", clamp(e - 1.0, 0, 1));
        pr.setAttribute("opacity", clamp(e - 1.8, 0, 1));
        star.setAttribute("opacity", clamp(e - 2.2, 0, 1));
        for (var i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", clamp(e * 2 - (i % 8) * 0.12, 0, 1));
        note.setAttribute("opacity", clamp(e - 2.8, 0, 1));
      }
    };
  });

/* ============ scene 3 - the proposal loop ============ */
step(
  "The loop: sample 50 null configurations and record (config, loss) pairs in history H; fit l and g per hyperparameter from H; propose each value by the ratio; train the proposed pipeline and append to H. Recent trials count most - the last 25 get full weight, older ones a linear ramp - because temporal distance substitutes for distance in the space.",
  "hyper-hypers fixed once on LFW view 1: 50 init trials, top sqrt(T)/4 good, last 25 full weight",
  function (g) {
    var nodes = [
      { x: 60, y: 140, w: 300, t: "1 - init: 50 null trials", d: "sample G, train, record (cfg, loss) in H", c: C.sub },
      { x: 60, y: 280, w: 300, t: "3 - train pipeline", d: "loss eval takes 0 - 30 min each", c: C.sub },
      { x: 480, y: 280, w: 300, t: "2 - fit l(x) and g(x)", d: "GMM per hyperparameter, from H", c: C.teal },
      { x: 480, y: 140, w: 300, t: "4 - propose x* = argmax l/g", d: "1-2 seconds per suggestion", c: C.orange }
    ];
    var cards = [];
    for (var i = 0; i < 4; i++) {
      var n = nodes[i];
      cards.push(hyCard(g, n.x, n.y, n.w, 90, C.line));
      TX(g, n.x + 14, n.y + 28, n.t, { "font-size": 14, "font-weight": 800, fill: n.c });
      TX(g, n.x + 14, n.y + 54, n.d, { "font-size": 12.5, fill: C.dim });
    }
    arrow(g, 360, 185, 476, 185, C.gray);
    arrow(g, 630, 230, 630, 276, C.gray);
    arrow(g, 480, 325, 364, 325, C.gray);
    arrow(g, 210, 280, 210, 234, C.gray);
    hyCard(g, 60, 96, 720, 32, C.line);
    var loop = TX(g, 420, 117, "repeat until budget spent:  H grows, l and g track it", { "font-size": 13, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    var note = TX(g, 60, 392, "aging: last 25 trials full weight, older ramped 0 -> 1  (temporal distance = surrogate for space distance)", { "font-size": 13, fill: C.sub });
    return {
      update: function (t) {
        var e = t * 5.4;
        for (var i = 0; i < 4; i++) {
          var on = clamp(e - i, 0, 1);
          cards[i].setAttribute("stroke", on >= 1 ? nodes[i].c : C.line);
          cards[i].setAttribute("opacity", 0.45 + 0.55 * on);
        }
        loop.setAttribute("opacity", clamp(e - 0.5, 0, 1));
        note.setAttribute("opacity", clamp(e - 3.6, 0, 1));
      }
    };
  });

/* ============ scene 4 - LFW: the race ============ */
step(
  "On LFW face verification the race is visible trial by trial. Grey is the running best of random search; green is the running best of TPE. TPE passes the best random view-1 performance within 200 trials and converges by 1000 trials to 16.2% error - while random search's best configuration tops out at 21.9%.",
  "view 2 test data: TPE's configuration scores 84.5% accurate vs 79.2% for this paper's random search",
  function (g) {
    hyCard(g, 40, 116, 560, 276);
    var x0 = 100, y0 = 340, w = 440, h = 190;
    arrow(g, x0, y0, x0 + w + 16, y0, C.dim);
    arrow(g, x0, y0, x0, y0 - h - 10, C.dim);
    TX(g, x0 + w, y0 + 22, "n. trials", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
    TX(g, x0 + 10, 138, "validation error (%)", { "font-size": 12, fill: C.dim });
    function xp(n) { return x0 + (n / 2000) * w; }
    function yp(v) { return y0 - ((32 - v) / 18) * h; }
    /* random best: 30.5 -> 21.9 */
    var rr = [];
    var rn = [40, 90, 150, 220, 300, 400, 520, 650, 800, 1000, 1200, 1450, 1700, 2000];
    var rv = [30.5, 27.2, 25.9, 25.1, 24.6, 24.0, 23.6, 23.1, 22.8, 22.4, 22.2, 22.0, 21.9, 21.9];
    for (var i = 0; i < rn.length; i++) rr.push(dot(g, xp(rn[i]), yp(rv[i]), 4, C.gray));
    /* TPE best: -> 16.2 by 1000 */
    var tg = [];
    var tn = [50, 120, 200, 300, 420, 550, 700, 850, 1000];
    var tv = [24.3, 21.8, 20.3, 19.4, 18.4, 17.6, 17.0, 16.5, 16.2];
    for (var j = 0; j < tn.length; j++) tg.push(dot(g, xp(tn[j]), yp(tv[j]), 4, C.teal));
    /* best-random line 21.9 */
    S("line", { x1: x0, y1: yp(21.9), x2: x0 + w, y2: yp(21.9), stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "6 5" }, g);
    var lab = TX(g, x0 + w - 6, yp(21.9) - 8, "best random: 21.9%", { "font-size": 12, "font-weight": 700, fill: C.red, "text-anchor": "end" });
    var cross = TX(g, x0, y0 + 22, "TPE passes best-random by trial 200", { "font-size": 12, fill: C.sub });
    var endL = TX(g, xp(1000) + 6, yp(16.2) + 4, "16.2%", { "font-size": 13, "font-weight": 800, fill: C.teal });
    /* right panel: verdict */
    hyCard(g, 640, 116, 280, 276);
    TX(g, 662, 148, "LFW, 1000 trials", { "font-size": 14, "font-weight": 800, fill: C.ink });
    TX(g, 662, 186, "TPE:", { "font-size": 14, fill: C.sub });
    TX(g, 716, 186, "16.2% err", { "font-size": 14, "font-weight": 800, fill: C.teal });
    TX(g, 662, 214, "best random:", { "font-size": 14, fill: C.sub });
    TX(g, 762, 214, "21.9%", { "font-size": 14, "font-weight": 800, fill: C.gray });
    TX(g, 662, 242, "chance:", { "font-size": 14, fill: C.sub });
    TX(g, 728, 242, "50.0%", { "font-size": 14, fill: C.dim });
    var note = TX(g, 662, 292, "view 2: TPE 84.5%, random 79.2%", { "font-size": 12.5, fill: C.dim });
    TX(g, 662, 314, "Pinto & Cox's config: 84.1%", { "font-size": 12.5, fill: C.dim });
    return {
      update: function (t) {
        var e = t * 6.2;
        for (var i = 0; i < rr.length; i++) rr[i].setAttribute("opacity", clamp(e - i * 0.28, 0, 1));
        for (var j = 0; j < tg.length; j++) tg[j].setAttribute("opacity", clamp(e - j * 0.42 - 0.6, 0, 1));
        lab.setAttribute("opacity", clamp(e - 3.2, 0, 1));
        cross.setAttribute("opacity", clamp(e - 2.0, 0, 1));
        endL.setAttribute("opacity", clamp(e - 4.6, 0, 1));
        note.setAttribute("opacity", clamp(e - 4.8, 0, 1));
      }
    };
  });

/* ============ scene 5 - test data: best known configs ============ */
step(
  "Re-trained on held-out data, TPE's searched configurations are the best known in the space. LFW view-2 test error: 15.5% for the 750-configuration TPE winner, beating the 15,000-trial high-throughput random search (15.9%) and this paper's own 2000-trial random search (20.8%). PubFig83 identification: 86.5% accurate, above the prior state of the art's 85.2%.",
  "PubFig83 random baseline: 81.0% accurate; chance: 50.0% on LFW, 98.8% on PubFig83",
  function (g) {
    /* left: LFW error bars (lower better) */
    hyCard(g, 40, 116, 430, 276);
    TX(g, 60, 144, "LFW view-2 test error (%) - lower is better", { "font-size": 14, "font-weight": 800, fill: C.ink });
    var base = 340, bw = 74;
    var lBars = [
      { x: 90, v: 15.5, c: C.teal, l: "TPE (750)" },
      { x: 205, v: 15.9, c: C.orange, l: "HT random (15K)" },
      { x: 320, v: 20.8, c: C.gray, l: "random (2K)" }
    ];
    for (var i = 0; i < 3; i++) {
      var b = lBars[i], hh = (b.v - 12) * 11;
      S("rect", { x: b.x, y: base - hh, width: bw, height: hh, rx: 4, fill: b.c, opacity: 0.85 }, g);
      TX(g, b.x + bw / 2, base - hh - 10, b.v.toFixed(1), { "font-size": 15, "font-weight": 800, fill: b.c, "text-anchor": "middle" });
      TX(g, b.x + bw / 2, base + 20, b.l, { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    }
    S("line", { x1: 70, y1: base, x2: 440, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
    /* right: PubFig83 accuracy bars (higher better) */
    hyCard(g, 500, 116, 420, 276);
    TX(g, 520, 144, "PubFig83 accuracy (%) - higher is better", { "font-size": 14, "font-weight": 800, fill: C.ink });
    var pBars = [
      { x: 550, v: 86.5, c: C.teal, l: "TPE best" },
      { x: 665, v: 85.2, c: C.orange, l: "prior SOTA" },
      { x: 780, v: 81.0, c: C.gray, l: "random best" }
    ];
    for (var j = 0; j < 3; j++) {
      var p = pBars[j], hp = (p.v - 75) * 11;
      S("rect", { x: p.x, y: base - hp, width: bw, height: hp, rx: 4, fill: p.c, opacity: 0.85 }, g);
      TX(g, p.x + bw / 2, base - hp - 10, p.v.toFixed(1), { "font-size": 15, "font-weight": 800, fill: p.c, "text-anchor": "middle" });
      TX(g, p.x + bw / 2, base + 20, p.l, { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    }
    S("line", { x1: 530, y1: base, x2: 890, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
    var note = TX(g, 480, 424, "95% confidence intervals, Bernoulli errors - TPE's LFW error bar: 15.5 +/- 0.7 vs random's 20.8 +/- 0.8", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    return {
      update: function (t) {
        var e = ease(t) * 2.4;
        note.setAttribute("opacity", clamp(e - 1.6, 0, 1));
      }
    };
  });

/* ============ scene 6 - CIFAR-10: matching the expert ============ */
step(
  "The headline experiment: 32x32 CIFAR-10, selection on a 10,000-example subset, each loss evaluation up to 30 minutes on GPUs. Within roughly 24 hours on 6 GPUs, 800 TPE trials find a configuration statistically level with Coates and Ng's hand-tuned model - 21.2% vs 20.9% test error. Random search, given 2000 trials, does not get close.",
  "TPE (800) 21.2 +/- 0.8 vs hand-tuned 20.9 +/- 0.8; random (2K) 23.4 +/- 0.8",
  function (g) {
    hyCard(g, 40, 128, 880, 236);
    var rows = [
      { y: 170, v: 20.9, c: C.blue, l: "Hand-tuned (Coates & Ng)" },
      { y: 218, v: 21.2, c: C.teal, l: "TPE (800 trials)" },
      { y: 266, v: 23.4, c: C.gray, l: "Random (2K trials)" },
      { y: 314, v: 90.0, c: C.dim, l: "Chance" }
    ];
    var x0 = 300, scale = 6.6, bars = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], ww = r.v * scale;
      bars.push(S("rect", { x: x0, y: r.y - 15, width: ww, height: 30, rx: 5, fill: r.c, opacity: 0.85 }, g));
      TX(g, x0 - 14, r.y + 5, r.l, { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "end" });
      if (i === 3) {
        TX(g, x0 + ww - 10, r.y + 5, r.v.toFixed(1) + "%", { "font-size": 14, "font-weight": 800, fill: C.ink, "text-anchor": "end" });
      } else {
        TX(g, x0 + ww + 10, r.y + 5, r.v.toFixed(1) + "%", { "font-size": 14, "font-weight": 800, fill: r.c });
      }
    }
    var eq = TX(g, 610, 352, "TPE and hand-tuned: 21.2 vs 20.9 - the expert, automated", { "font-size": 14, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    return {
      update: function (t) {
        var e = ease(t);
        for (var i = 0; i < bars.length; i++) {
          bars[i].setAttribute("width", Math.max(0, rows[i].v * scale * clamp(e * 1.6 - i * 0.18, 0, 1)));
        }
        eq.setAttribute("opacity", clamp(e * 1.6 - 0.9, 0, 1));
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
    TX(svg, 40, 54, "HYPEROPT: TPE SEARCHES 238 HYPERS", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "The null-distribution trick behind model-based hyperparameter search", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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