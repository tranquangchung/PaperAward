/*
 * PaperAward animation - Generative Modeling by Estimating Gradients
 * of the Data Distribution (Song & Ermon, NeurIPS 2019)
 * Host contract: window.PaperAnim.mount(containerEl)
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < defs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function stagger(els, t) {
    var e = ease(t), kk, st = 1.15 / els.length;
    for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
  }

  /* horizontal bar row helper */
  function barRow(parent, x, y, row, scale, col) {
    TX(parent, x, y + 4, row.lab, { "font-size": 14, fill: row.lc || C.sub, "text-anchor": "end" });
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

  /* ============ scene 1 - why not fit the score of raw data? ============ */
  step("Real images concentrate on low-dimensional manifolds. Off the manifold the data density is zero, so the score grad-log-p is undefined and score matching has no evidence to learn from - the sliced score matching loss wanders and never settles (left). Perturbing data with even tiny noise N(0, 0.0001) makes the loss converge (right).",
    "Sec 3.1: manifold hypothesis - raw-data score matching diverges; noise fixes it",
    function (g) {
      var els = [];
      els.push(TX(g, 24, 120, "Fitting the score of raw images fails", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      /* left plot: SSM loss without noise - red jagged wandering */
      S("rect", { x: 24, y: 134, width: 250, height: 150, rx: 6, fill: "#10161d", stroke: C.line }, g);
      ARW(g, 44, 268, 254, 268, C.dim);
      ARW(g, 44, 268, 44, 148, C.dim);
      TX(g, 40, 146, "SSM loss", { "font-size": 11, fill: C.dim });
      TX(g, 196, 282, "# iterations ->", { "font-size": 11, fill: C.dim });
      var ptsL = [], i;
      for (i = 0; i <= 20; i++) {
        var px = 54 + i * 10;
        var py = 200 + Math.sin(i * 2.7) * 42 + Math.sin(i * 5.1) * 14;
        ptsL.push(px + "," + clamp(py, 150, 262).toFixed(1));
      }
      els.push(S("polyline", { points: ptsL.join(" "), fill: "none", stroke: C.red, "stroke-width": 2 }, g));
      els.push(TX(g, 60, 310, "no noise: loss wanders,", { "font-size": 13, fill: C.red }));
      els.push(TX(g, 60, 328, "never converges", { "font-size": 13, fill: C.red }));
      /* right plot: with tiny noise - blue smooth descent */
      S("rect", { x: 304, y: 134, width: 250, height: 150, rx: 6, fill: "#10161d", stroke: C.line }, g);
      ARW(g, 324, 268, 534, 268, C.dim);
      ARW(g, 324, 268, 324, 148, C.dim);
      var ptsR = "334,150 ";
      for (i = 1; i <= 20; i++) ptsR += (334 + i * 10) + "," + (152 + 100 * (1 - Math.exp(-i / 4.5)) + Math.sin(i * 3.1) * 2).toFixed(1) + " ";
      els.push(S("polyline", { points: ptsR, fill: "none", stroke: C.blue, "stroke-width": 2 }, g));
      els.push(TX(g, 340, 310, "+ N(0, 0.0001) noise:", { "font-size": 13, fill: C.blue }));
      els.push(TX(g, 340, 328, "loss converges", { "font-size": 13, fill: C.blue }));
      /* right column: manifold hypothesis */
      els.push(TX(g, 604, 150, "The manifold hypothesis", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 604, 178, "images live on a low-dim", { "font-size": 14 }));
      els.push(TX(g, 604, 198, "manifold in pixel space", { "font-size": 14 }));
      els.push(TX(g, 604, 226, "off-manifold: density = 0,", { "font-size": 14, fill: C.red }));
      els.push(TX(g, 604, 246, "score undefined - no evidence", { "font-size": 14, fill: C.red }));
      els.push(TX(g, 604, 274, "fix: blur the data with noise", { "font-size": 14, fill: C.teal }));
      els.push(TX(g, 604, 294, "-> smooth scores everywhere", { "font-size": 14, fill: C.teal }));
      return { update: function (t) { stagger(els, t); } };
    });

  /* ============ scene 2 - noisy score matching ============ */
  step("NCSN learns a family of scores: one network s_theta(x, sigma) approximates grad-log-q_sigma, the score of data blurred by Gaussian noise of scale sigma. Training is pure regression: corrupt a data point, predict the displacement back divided by sigma^2 (the exact kernel score). Losses over the ladder are averaged with weights lambda(sigma) = sigma^2.",
    "Eq 5-6: denoising score matching per level + sigma^2-weighted average over the ladder",
    function (g) {
      var els = [];
      els.push(TX(g, 24, 120, "A ladder of noise levels, one shared network", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      /* noise ladder: 5 blobs with decreasing blur */
      var lx = [70, 210, 350, 490, 630], li;
      for (li = 0; li < 5; li++) {
        var r = 34 - li * 5;
        S("circle", { cx: lx[li], cy: 175, r: r, fill: C.blue, opacity: 0.16 + li * 0.14 }, g);
        S("circle", { cx: lx[li], cy: 175, r: Math.max(4, r - 10 - li * 2), fill: C.blue, opacity: 0.25 + li * 0.15 }, g);
        els.push(TX(g, lx[li], 232, li === 0 ? "sigma_1 = 1" : li === 4 ? "sigma_10 = 0.01" : "sigma_" + (li * 2 + 1), { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
        if (li < 4) els.push(ARW(g, lx[li] + 44, 175, lx[li + 1] - 44, 175, C.dim, true));
      }
      els.push(TX(g, 760, 168, "geometric ladder,", { "font-size": 13 }));
      els.push(TX(g, 760, 186, "constant ratio > 1", { "font-size": 13 }));
      /* training flow */
      var fy = 292;
      var boxes = [[24, "data x", C.teal], [204, "+ noise sigma", C.blue], [384, "s_theta(x, sigma)", C.orange], [584, "target -(x-xt)/sigma^2", C.red]];
      for (li = 0; li < boxes.length; li++) {
        S("rect", { x: boxes[li][0], y: fy, width: 164, height: 40, rx: 8, fill: "#141b23", stroke: boxes[li][2] }, g);
        els.push(TX(g, boxes[li][0] + 82, fy + 25, boxes[li][1], { "font-size": 13, "text-anchor": "middle", fill: C.ink }));
        if (li < 3) els.push(ARW(g, boxes[li][0] + 166, fy + 20, boxes[li + 1][0] - 4, fy + 20, C.dim));
      }
      els.push(TX(g, 24, 366, "MSE regression - no adversary, no sampler inside the loop", { "font-size": 13, fill: C.sub }));
      /* equations */
      S("rect", { x: 24, y: 384, width: 912, height: 92, rx: 8, fill: "#10161d", stroke: C.line }, g);
      els.push(TX(g, 44, 414, "loss level i:   l(theta; sigma_i) = 1/2 E || s_theta(x, sigma) + (x - xt)/sigma^2 ||^2", { "font-size": 15, fill: C.ink }));
      els.push(TX(g, 44, 444, "total:   L(theta) = (1/L) sum_i lambda(sigma_i) l(theta; sigma_i),   lambda(sigma) = sigma^2", { "font-size": 15, fill: C.teal }));
      els.push(TX(g, 44, 466, "sigma^2 weights balance the 1/sigma score scale across levels", { "font-size": 12.5, fill: C.dim }));
      return { update: function (t) { stagger(els, t); } };
    });
  /* ============ scene 3 - annealed Langevin dynamics ============ */
  step("Sampling walks down the ladder. Start from uniform noise; at level i run T = 100 Langevin steps x_t = x_{t-1} + (alpha_i/2) s_theta + sqrt(alpha_i) z with step size alpha_i = epsilon sigma_i^2 / sigma_L^2 (epsilon = 2e-5), then hand the samples to the next, sharper level. Consecutive distributions differ only slightly, so each level starts already close - noise becomes structure becomes images.",
    "Algorithm 1: annealed Langevin dynamics - 10 levels x 100 steps, score net is the only model evaluated",
    function (g) {
      var els = [];
      els.push(TX(g, 24, 120, "Annealed Langevin dynamics (Algorithm 1)", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      /* staircase down the noise ladder (5 of 10 levels shown) */
      var sx = 40, sy = 148, sw = 70, sh = 28, dx = 80, dy = 48, si;
      /* walker dot drawn first so it slides behind the step boxes */
      var dot = S("circle", { cx: sx + sw / 2, cy: sy + 14, r: 5, fill: C.teal }, g);
      for (si = 0; si < 5; si++) {
        S("rect", { x: sx + si * dx, y: sy + si * dy, width: sw, height: sh, rx: 5, fill: "#141b23", stroke: si === 4 ? C.teal : C.line }, g);
        els.push(TX(g, sx + si * dx + sw / 2, sy + si * dy + 19, si === 0 ? "sigma_1 = 1" : si === 4 ? "sigma_10" : "...", { "font-size": 12, "text-anchor": "middle", fill: si === 4 ? C.teal : C.sub }));
        if (si < 4) els.push(ARW(g, sx + si * dx + sw / 2 + 6, sy + si * dy + sh + 2, sx + (si + 1) * dx + sw / 2 - 14, sy + (si + 1) * dy - 3, C.dim, true));
      }
      /* update rule below the staircase */
      els.push(TX(g, 40, 400, "T = 100 steps per level:   x_t  <-  x_{t-1} + (alpha_i / 2) s_theta(x_{t-1}, sigma_i) + sqrt(alpha_i) z_t", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 40, 426, "step size  alpha_i = epsilon * sigma_i^2 / sigma_L^2      epsilon = 2e-5      init: uniform noise", { "font-size": 14, fill: C.sub }));
      /* right: noise -> image tiles */
      var tx0 = 560, ty0 = 150, tw = 64, ti;
      for (ti = 0; ti < 5; ti++) {
        S("rect", { x: tx0 + ti * 74, y: ty0, width: tw, height: tw, rx: 6, fill: "#10161d", stroke: C.line }, g);
        var seed = ti * 7 + 3, k;
        var nDots = Math.round(26 - ti * 5);
        for (k = 0; k < nDots; k++) {
          seed = (seed * 1103515245 + 12345) & 0x7fffffff;
          var rx = tx0 + ti * 74 + 6 + (seed % (tw - 12));
          seed = (seed * 1103515245 + 12345) & 0x7fffffff;
          var ry = ty0 + 6 + (seed % (tw - 12));
          S("circle", { cx: rx, cy: ry, r: 1 + (4 - ti) * 0.7, fill: ti === 4 ? C.teal : "#5a6a7a", opacity: 0.5 + ti * 0.1 }, g);
        }
        if (ti === 4) {
          S("circle", { cx: tx0 + 4 * 74 + tw / 2, cy: ty0 + tw / 2 - 4, r: 14, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
          S("circle", { cx: tx0 + 4 * 74 + tw / 2 - 5, cy: ty0 + tw / 2 - 8, r: 2, fill: C.teal }, g);
          S("circle", { cx: tx0 + 4 * 74 + tw / 2 + 5, cy: ty0 + tw / 2 - 8, r: 2, fill: C.teal }, g);
          S("path", { d: "M" + (tx0 + 4 * 74 + tw / 2 - 6) + "," + (ty0 + tw / 2 + 3) + " Q" + (tx0 + 4 * 74 + tw / 2) + "," + (ty0 + tw / 2 + 8) + " " + (tx0 + 4 * 74 + tw / 2 + 6) + "," + (ty0 + tw / 2 + 3), fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
        }
        els.push(TX(g, tx0 + ti * 74 + tw / 2, ty0 + tw + 20, ti === 0 ? "uniform" : ti === 4 ? "images" : "level " + (ti + 1), { "font-size": 11, "text-anchor": "middle", fill: C.dim }));
      }
      els.push(TX(g, 560, 250, "blur sharpens level by level;", { "font-size": 13 }));
      els.push(TX(g, 560, 268, "mode weights stay faithful", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 560, 292, "vanilla single-sigma Langevin", { "font-size": 13, fill: C.red }));
      els.push(TX(g, 560, 310, "fails: samples look like noise", { "font-size": 13, fill: C.red }));
      return {
        update: function (t) {
          stagger(els, t);
          var e = ease(clamp(t * 1.4 - 0.15, 0, 1));
          var pos = e * 4;
          var seg = Math.min(3, Math.floor(pos)), frac = pos - seg;
          var cx = sx + seg * dx + sw / 2 + frac * dx;
          var cy = sy + 14 + seg * dy + frac * dy;
          dot.setAttribute("cx", cx.toFixed(1));
          dot.setAttribute("cy", cy.toFixed(1));
          dot.setAttribute("opacity", clamp(t * 3, 0, 1));
        }
      };
    });

  /* ============ scene 4 - results on CIFAR-10 ============ */
  step("On CIFAR-10, NCSN's Inception Score of 8.87 is the best among all unconditional models - above SNGAN (8.22), ProgressiveGAN (8.80), WGAN-GP (7.86), EBM (6.02) and far above PixelCNN (4.60). It even beats conditional EBM (8.30) and conditional SNGAN (8.60). FID is 25.32, behind MoLM (18.9) and SNGAN (21.7) but far ahead of most baselines.",
    "Table 1: Inception Score (higher better) on CIFAR-10, unconditional",
    function (g) {
      var els = [];
      els.push(TX(g, 24, 120, "CIFAR-10, unconditional: Inception Score", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      var rows = [
        { lab: "PixelCNN", v: 4.60, dis: "4.60" },
        { lab: "PixelIQN", v: 5.29 },
        { lab: "EBM", v: 6.02 },
        { lab: "WGAN-GP", v: 7.86 },
        { lab: "MoLM", v: 7.90, dis: "7.90" },
        { lab: "SNGAN", v: 8.22 },
        { lab: "ProgressiveGAN", v: 8.80, dis: "8.80" },
        { lab: "NCSN (ours)", v: 8.87, lc: C.teal }
      ];
      var bars = [], i;
      for (i = 0; i < rows.length; i++) {
        bars.push(barRow(g, 150, 152 + i * 36, rows[i], 62, rows[i].lc || "#3a5a8a"));
      }
      els.push(TX(g, 620, 140, "FID (lower better): NCSN 25.32 vs SNGAN 21.7,", { "font-size": 13 }));
      els.push(TX(g, 620, 158, "MoLM 18.9 - quality metric IS favors NCSN", { "font-size": 13 }));
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) bars[i].set(clamp(t * 1.6 - i * 0.07, 0, 1));
          stagger(els, t);
        }
      };
    });

  /* ============ scene 5 - headline ============ */
  step("One network, one regression objective, no adversary: score-based generation reaches state-of-the-art unconditional sample quality on images - and the annealing trick generalizes far beyond, seeding the diffusion models that followed.",
    "Song & Ermon, NeurIPS 2019 - arxiv 1907.05600",
    function (g) {
      var els = [];
      els.push(TX(g, 24, 140, "Best unconditional Inception Score on CIFAR-10", { "font-size": 17, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 24, 172, "beats conditional EBM (8.30) and conditional SNGAN (8.60)", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 24, 210, "shared U-Net over all noise levels - no discriminator,", { "font-size": 14 }));
      els.push(TX(g, 24, 230, "no surrogate bound, no sampling during training", { "font-size": 14 }));
      els.push(TX(g, 24, 268, "inpainting: same model fills arbitrary occlusions", { "font-size": 14, fill: C.teal }));
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "Inception Score (uncond.)" },
        { x: 480, c: C.blue, label: "FID" },
        { x: 760, c: C.orange, label: "network evals / sample" }
      ]);
      ctr.set(["0", "0", "0"]);
      ctr.hide(ease(clamp(0.4 * 2 - 1, 0, 1)) * 0);
      return {
        update: function (t) {
          stagger(els, t);
          var v = ease(clamp(t * 2 - 1, 0, 1));
          ctr.hide(v);
          ctr.set([(8.87 * v).toFixed(2), (25.32 * v).toFixed(2), String(Math.round(1000 * v))]);
        }
      };
    });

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
    TX(svg, 24, 54, "Generative Modeling by Estimating Gradients of the Data Distribution", {
      "font-size": 23, "font-weight": 800, fill: C.ink
    });
    TX(svg, 24, 84, "Song & Ermon (NeurIPS 2019) - score matching on noised data + annealed Langevin sampling", {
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
