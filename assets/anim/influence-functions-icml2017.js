// Influence Functions - Koh & Liang, ICML 2017
// assets/anim/influence-functions-icml2017.js
// engine: edm-neurips2022.js (PaperAnim scene contract)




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


/* scenes for assets/anim/influence-functions-icml2017.js - 6 scenes */

function ifCard(g, x, y, w, h, col) {
  return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a21",
    stroke: col || C.line, "stroke-width": 1.5 }, g);
}
function ifLcg(seed) {
  var s = seed;
  return function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}

/* ============ scene 1 - the question ============ */
step(
  "The model is frozen and the prediction is wrong, but the question is where it came from. The exact counterfactual - remove one training point and retrain - costs n full retrains: 55,000 of them for MNIST logistic regression. Influence functions replace that with a single derivative.",
  "Retraining n times is the problem; the derivative is the fix",
  function (g) {
    ifCard(g, 40, 120, 380, 250);
    TX(g, 60, 148, "Training set: n = 55,000", { "font-size": 14, "font-weight": 800, fill: C.teal });
    var rnd = ifLcg(7), pts = [];
    for (var i = 0; i < 110; i++) {
      pts.push(dot(g, 70 + rnd() * 240, 170 + rnd() * 170, 3, C.teal));
    }
    dot(g, 330, 200, 9, C.red);
    TX(g, 300, 232, "z_test", { "font-size": 12, "font-weight": 700, fill: C.red });
    TX(g, 60, 356, "one misclassified test image (star)", { "font-size": 12, fill: C.sub });

    arrow(g, 428, 245, 468, 245, C.gray);

    ifCard(g, 470, 120, 450, 250, C.orange);
    TX(g, 490, 148, "Exact answer: remove z, retrain", { "font-size": 14, "font-weight": 800, fill: C.orange });
    TX(g, 490, 176, "theta_hat(-z) from scratch, 30k steps,", { "font-size": 13, fill: C.sub });
    TX(g, 490, 196, "for every one of the 55,000 points.", { "font-size": 13, fill: C.sub });
    var bad = TX(g, 490, 232, "Prohibitive: n full retrains.", { "font-size": 14, "font-weight": 800, fill: C.red });
    TX(g, 490, 262, "Influence functions instead compute", { "font-size": 13, fill: C.sub });
    TX(g, 490, 282, "the derivative of theta_hat with", { "font-size": 13, fill: C.sub });
    TX(g, 490, 302, "respect to the weight of z.", { "font-size": 13, fill: C.sub });
    var note = TX(g, 490, 340, "Robust statistics knew this in 1982.", { "font-size": 13, "font-weight": 700, fill: C.purple });
    return {
      update: function (t) {
        bad.setAttribute("opacity", clamp(ease(t) * 3 - 0.8, 0, 1));
        note.setAttribute("opacity", clamp(ease(t) * 3 - 1.6, 0, 1));
        for (var m = 0; m < pts.length; m++) {
          pts[m].setAttribute("opacity", 0.35 + 0.65 * clamp(ease(t) * 2 - (m % 10) * 0.06, 0, 1));
        }
      }
    };
  });

/* ============ scene 2 - upweighting = one Newton step ============ */
step(
  "Upweighting one training point by an infinitesimal epsilon moves the parameters along -H^-1 grad L(z, theta_hat): one Newton step on the quadratic model of the empirical risk. Removing the point is the same as upweighting it by epsilon = -1/n, so retraining is never needed.",
  "Remove z = upweight by -1/n",
  function (g) {
    ifCard(g, 40, 120, 500, 250);
    TX(g, 60, 148, "Quadratic model of the risk around theta_hat", { "font-size": 14, "font-weight": 800, fill: C.ink });
    var bowl = S("path", { d: "M 80 180 Q 290 400 500 180", fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    dot(g, 290, 292, 6, C.purple);
    TX(g, 300, 288, "theta_hat (ERM)", { "font-size": 12, "font-weight": 700, fill: C.purple });
    var gRaw = arrow(g, 290, 292, 290, 200, C.orange);
    var gDmp = arrow(g, 290, 292, 230, 250, C.teal);
    TX(g, 300, 200, "grad L(z, theta_hat)", { "font-size": 12, fill: C.orange });
    TX(g, 120, 240, "-H^-1 grad L(z)", { "font-size": 12, fill: C.teal });

    ifCard(g, 570, 120, 350, 250, C.teal);
    TX(g, 590, 148, "I_up,params(z) =", { "font-size": 14, "font-weight": 800, fill: C.teal });
    TX(g, 600, 176, "- H_theta_hat^-1  grad_theta L(z, theta_hat)", { "font-size": 13, fill: C.ink });
    TX(g, 590, 210, "The inverse Hessian damps the gradient", { "font-size": 13, fill: C.sub });
    TX(g, 590, 230, "by how stubborn the other n-1", { "font-size": 13, fill: C.sub });
    TX(g, 590, 250, "points are to being moved.", { "font-size": 13, fill: C.sub });
    var rem = TX(g, 590, 292, "remove z  =  upweight by -1/n", { "font-size": 14, "font-weight": 800, fill: C.red });
    TX(g, 590, 320, "one formula, zero retrains", { "font-size": 13, fill: C.dim });
    var note = TX(g, 480, 396, "A point moves the model most where the rest of the data is indifferent", { "font-size": 14, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    return {
      update: function (t) {
        gRaw[0].setAttribute("opacity", clamp(ease(t) * 3, 0, 1));
        gDmp[0].setAttribute("opacity", clamp(ease(t) * 3 - 1.0, 0, 1));
        rem.setAttribute("opacity", clamp(ease(t) * 3 - 1.6, 0, 1));
        note.setAttribute("opacity", clamp(ease(t) * 3 - 2.0, 0, 1));
      }
    };
  });

/* ============ scene 3 - never form the Hessian ============ */
step(
  "The Hessian is p-by-p - 7,840-squared for MNIST logistic regression - and is never formed. Conjugate gradients and the stochastic LiSSA recursion both consume only Hessian-vector products, O(np) each. LiSSA samples one training point per iteration and stays unbiased.",
  "Gradients and HVPs only - it drops into autodiff",
  function (g) {
    ifCard(g, 40, 120, 430, 250);
    TX(g, 60, 148, "Conjugate gradients", { "font-size": 14, "font-weight": 800, fill: C.blue });
    TX(g, 60, 176, "solve min_t 1/2 t^T H t - v^T t", { "font-size": 13, fill: C.ink });
    TX(g, 60, 200, "only Hessian-vector products, O(np) each;", { "font-size": 13, fill: C.sub });
    TX(g, 60, 220, "exact in p iterations, few suffice.", { "font-size": 13, fill: C.sub });
    TX(g, 60, 252, "Stochastic LiSSA (unbiased):", { "font-size": 13, "font-weight": 700, fill: C.teal });
    TX(g, 60, 276, "H_j^-1 v = v + (I - H) H_(j-1)^-1 v", { "font-size": 13, fill: C.ink });
    TX(g, 60, 300, "one sampled point per step; repeat r times.", { "font-size": 13, fill: C.sub });
    var cst = TX(g, 60, 336, "r = 10, t = 5,000  ->  O(np + rtp)", { "font-size": 14, "font-weight": 800, fill: C.teal });

    ifCard(g, 500, 120, 420, 250);
    TX(g, 520, 148, "LiSSA converges by Newton corrections", { "font-size": 14, "font-weight": 800, fill: C.ink });
    var seq = [], tgt = dot(g, 860, 250, 7, C.red);
    for (var i = 0; i < 6; i++) {
      seq.push(dot(g, 540 + i * 52, 250 - i * 4, 5, C.teal));
    }
    arrow(g, 540, 282, 840, 282, C.gray);
    TX(g, 520, 320, "each step applies one unbiased HVP;", { "font-size": 13, fill: C.sub });
    TX(g, 520, 340, "the corrections shrink until H^-1 v lands.", { "font-size": 13, fill: C.sub });
    var note = TX(g, 480, 396, "Even r = 1 found the most influential points of 55,000", { "font-size": 14, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    return {
      update: function (t) {
        cst.setAttribute("opacity", clamp(ease(t) * 3 - 0.8, 0, 1));
        for (var m = 0; m < seq.length; m++) {
          seq[m].setAttribute("opacity", clamp(ease(t) * 6 - m, 0.15, 1));
        }
        note.setAttribute("opacity", clamp(ease(t) * 3 - 1.8, 0, 1));
      }
    };
  });

/* ============ scene 4 - score everything by a dot product ============ */
step(
  "One inverse-Hessian solve per test point; then every training point is scored by a dot product, O(np) total. The 500 largest scores on logistic regression - or 100 on the CNN - become the inspection list: mislabels, outliers, domain shift.",
  "Rank the dataset by |I_up,loss|",
  function (g) {
    ifCard(g, 40, 120, 300, 250, C.purple);
    TX(g, 60, 148, "s_test (solved once)", { "font-size": 14, "font-weight": 800, fill: C.purple });
    TX(g, 60, 176, "= H_theta_hat^-1 grad L(z_test)", { "font-size": 13, fill: C.ink });
    TX(g, 60, 208, "I_up,loss(z_i, z_test) =", { "font-size": 13, fill: C.sub });
    TX(g, 70, 232, "- s_test . grad L(z_i)", { "font-size": 14, "font-weight": 800, fill: C.ink });
    TX(g, 60, 268, "No retraining. No Hessian.", { "font-size": 13, fill: C.sub });
    TX(g, 60, 288, "Pure dot products, O(np).", { "font-size": 13, fill: C.sub });

    ifCard(g, 370, 120, 550, 250);
    TX(g, 390, 148, "Influence scores of 24 sampled points", { "font-size": 14, "font-weight": 800, fill: C.ink });
    var rnd = ifLcg(21), bars = [];
    for (var i = 0; i < 24; i++) {
      var hgt = 12 + rnd() * 150;
      var top = hgt > 120;
      bars.push(S("rect", { x: 392 + i * 21, y: 340, width: 14, height: 0.1, rx: 2,
        fill: top ? C.red : C.blue }, g));
      bars[i].setAttribute("data-h", hgt);
    }
    TX(g, 392, 362, "top |I| -> inspect (500 logistic / 100 CNN)", { "font-size": 12, fill: C.dim });
    var note = TX(g, 480, 396, "High loss plus low resistance from the rest of the data = high influence", { "font-size": 14, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    return {
      update: function (t) {
        for (var m = 0; m < bars.length; m++) {
          var hgt = parseFloat(bars[m].getAttribute("data-h"));
          var hh = hgt * clamp(ease(t) * 1.6 - m * 0.03, 0, 1);
          bars[m].setAttribute("height", hh);
          bars[m].setAttribute("y", 340 - hh);
        }
        note.setAttribute("opacity", clamp(ease(t) * 3 - 1.6, 0, 1));
      }
    };
  });

/* ============ scene 5 - validation against retraining ============ */
step(
  "Ground truth: remove each top point, retrain 30,000 steps from theta-tilde, and compare. Predicted and actual loss changes hug the diagonal - Pearson R = 0.86 on a non-converged CNN with the damped surrogate, and SmoothHinge t = 0.001 lifts the hinge SVM to R = 0.95.",
  "The approximation survives non-convex, non-differentiable reality",
  function (g) {
    var titles = ["Linear (exact CG)", "Linear (LiSSA approx)", "CNN (damped, R=0.86)"];
    for (var p = 0; p < 3; p++) {
      var x0 = 60 + p * 300;
      ifCard(g, x0, 120, 260, 220);
      TX(g, x0 + 130, 146, titles[p], { "font-size": 13, "font-weight": 800, fill: p === 2 ? C.orange : C.blue, "text-anchor": "middle" });
      S("line", { x1: x0 + 30, y1: 310, x2: x0 + 230, y2: 170, stroke: C.dim, "stroke-width": 1.5 }, g);
    }
    var rnd = ifLcg(5), fly = [];
    for (var i = 0; i < 27; i++) {
      var p = i % 3, k = (i / 3) | 0;
      var x0 = 60 + p * 300;
      var u = 0.15 + (k % 9) * 0.09;
      var dx = x0 + 30 + u * 200, dy = 310 - u * 140;
      var off = (rnd() - 0.5) * 70;
      fly.push({ el: dot(g, dx + off, dy + off * 0.6, 3.5, C.blue), dx: dx, dy: dy, off: off });
    }
    TX(g, 60, 366, "predicted diff in loss vs actual diff in loss", { "font-size": 13, fill: C.sub });
    var note = TX(g, 480, 396, "Raw hinge overestimates; SmoothHinge(t=0.001) recovers R = 0.95", { "font-size": 14, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    return {
      update: function (t) {
        var e = ease(t);
        for (var m = 0; m < fly.length; m++) {
          fly[m].el.setAttribute("cx", fly[m].dx + fly[m].off * (1 - e));
          fly[m].el.setAttribute("cy", fly[m].dy + fly[m].off * 0.6 * (1 - e));
        }
        note.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
      }
    };
  });

/* ============ scene 6 - headline: one image flips 57% ============ */
step(
  "The same derivative arms an adversary. Stepping training inputs along I_pert,loss with alpha = 0.02 for 100 iterations, one perturbed image flips 335 of 591 originally-correct test predictions (57%); two images flip 77%, ten flip all but one. Pixel changes stay under 1% of the mean class-centroid distance.",
  "One training image, 57% of test predictions",
  function (g) {
    ifCard(g, 40, 120, 220, 250, C.red);
    TX(g, 60, 148, "One training image", { "font-size": 14, "font-weight": 800, fill: C.red });
    S("rect", { x: 80, y: 170, width: 120, height: 120, rx: 6, fill: "#1b232d", stroke: C.red, "stroke-width": 2 }, g);
    TX(g, 140, 236, "delta", { "font-size": 16, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
    TX(g, 60, 316, "alpha = 0.02, 100 iters", { "font-size": 12, fill: C.sub });
    TX(g, 60, 336, "change < 1% of centroid dist.", { "font-size": 12, fill: C.dim });

    TX(g, 300, 140, "591 originally-correct test predictions", { "font-size": 13, "font-weight": 700, fill: C.ink });
    var dots = [], red = [], rank = [];
    for (var i = 0; i < 591; i++) {
      var x = 300 + (i % 40) * 15, y = 156 + ((i / 40) | 0) * 15;
      dots.push(dot(g, x, y, 4.5, C.teal));
      rank.push((i * 7919) % 591);
      red.push(rank[i] < 335);
    }
    var ctr = makeCounters(g, [
      { x: 480, c: C.red, label: "test predictions flipped" }
    ]);
    var note = TX(g, 300, 388, "2 images: 77%", { "font-size": 14, "font-weight": 800, fill: C.orange });
    var note2 = TX(g, 460, 388, "10 images: all but 1", { "font-size": 14, "font-weight": 800, fill: C.red });
    return {
      update: function (t) {
        var e = ease(t);
        var n = Math.floor(e * 335);
        for (var m = 0; m < dots.length; m++) {
          if (red[m] && rank[m] < e * 335) dots[m].setAttribute("fill", C.red);
        }
        ctr.set([String(n)]);
        note.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
        note2.setAttribute("opacity", clamp(e * 3 - 2.0, 0, 1));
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
    TX(svg, 40, 54, "INFLUENCE FUNCTIONS: DEBUGGING MODELS", { fill: C.ink, "font-size": 23, "font-weight": 800 });
    TX(svg, 40, 84, "Understanding Black-box Predictions via Influence Functions (ICML 2017, Koh & Liang)", { fill: C.sub, "font-size": 16 });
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