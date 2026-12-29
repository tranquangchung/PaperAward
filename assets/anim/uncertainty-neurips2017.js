/* Kendall & Gal (NeurIPS 2017, arXiv 1703.04977) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/uncertainty-neurips2017.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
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
  step("Aleatoric vs epistemic: two different kinds of 'I might be wrong'", "Kendall & Gal, NeurIPS 2017 - Section 1, Figure 1", function (g) {
    box(g, 60, 120, 390, 180, C.teal);
    TX(g, 80, 152, "ALEATORIC", { fill: C.teal, "font-size": 20, "font-weight": 800 });
    TX(g, 80, 186, "noise inherent in the observations", { fill: C.sub, "font-size": 16 });
    TX(g, 80, 214, "blur, occlusion, mislabeled pixels", { fill: C.dim, "font-size": 15 });
    TX(g, 80, 242, "constant - more data never fixes it", { fill: C.ink, "font-size": 15 });
    box(g, 510, 120, 390, 180, C.violet);
    TX(g, 530, 152, "EPISTEMIC", { fill: C.violet, "font-size": 20, "font-weight": 800 });
    TX(g, 530, 186, "ignorance about the data-generating model", { fill: C.sub, "font-size": 16 });
    TX(g, 530, 214, "shrinks as data covers the space", { fill: C.ink, "font-size": 15 });
    TX(g, 530, 242, "spikes on inputs never seen before", { fill: C.dim, "font-size": 15 });
    S("line", { x1: 80, y1: 430, x2: 880, y2: 430, stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 80, 462, "training data grows  ->", { fill: C.dim, "font-size": 14 });
    S("polyline", { points: "80,384 300,381 520,379 700,378 880,377", fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
    TX(g, 640, 410, "aleatoric stays flat", { fill: C.teal, "font-size": 14 });
    S("polyline", { points: "80,320 300,344 520,354 700,358 880,360", fill: "none", stroke: C.violet, "stroke-width": 3 }, g);
    TX(g, 92, 310, "epistemic shrinks", { fill: C.violet, "font-size": 14 });
    return { update: function () {} };
  });

  step("One network, two heads: predict the mean and the noise", "Equation (6): [y-hat, sigma^2] = f_W(x)", function (g) {
    box(g, 60, 200, 140, 80, C.blue, "image x");
    arrow(g, 200, 240, 258, 240, C.sub);
    box(g, 260, 180, 190, 120, C.sub, "DenseNet backbone");
    arrow(g, 450, 220, 518, 178, C.teal);
    arrow(g, 450, 262, 518, 302, C.orange);
    box(g, 520, 140, 190, 70, C.teal);
    TX(g, 540, 170, "y-hat  prediction", { fill: C.teal, "font-size": 17, "font-weight": 700 });
    TX(g, 540, 196, "depth / class scores", { fill: C.dim, "font-size": 13 });
    box(g, 520, 270, 190, 70, C.orange);
    TX(g, 540, 300, "s = log sigma^2", { fill: C.orange, "font-size": 17, "font-weight": 700 });
    TX(g, 540, 326, "per-pixel log-variance", { fill: C.dim, "font-size": 13 });
    box(g, 740, 180, 180, 120, C.line);
    TX(g, 760, 216, "[y-hat, sigma^2]", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    TX(g, 760, 244, "=  f_W(x)", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    TX(g, 760, 276, "one pass: mean + noise", { fill: C.dim, "font-size": 13 });
    TX(g, 60, 420, "The model is asked to estimate its own error level, pixel by pixel.", { fill: C.sub, "font-size": 16 });
    return { update: function () {} };
  });

  step("Learned attenuation: noisy pixels shrink their own gradient", "Equation (8): 1/2 exp(-s) ||y - y-hat||^2 + 1/2 s", function (g) {
    TX(g, 60, 150, "clean pixel", { fill: C.sub, "font-size": 16 });
    TX(g, 60, 250, "noisy pixel", { fill: C.sub, "font-size": 16 });
    TX(g, 60, 186, "residual 1.0, weight 1.00", { fill: C.dim, "font-size": 13 });
    TX(g, 60, 286, "residual 3.0, weight 0.14", { fill: C.dim, "font-size": 13 });
    S("rect", { x: 300, y: 132, width: 60, height: 26, rx: 4, fill: C.teal }, g);
    S("rect", { x: 300, y: 232, width: 180, height: 26, rx: 4, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
    var eff = S("rect", { x: 300, y: 264, width: 25, height: 26, rx: 4, fill: C.teal }, g);
    TX(g, 492, 250, "raw residual (red)", { fill: C.red, "font-size": 13 });
    TX(g, 336, 282, "after exp(-s)", { fill: C.teal, "font-size": 13 });
    box(g, 620, 140, 280, 160, C.line);
    TX(g, 640, 176, "loss per pixel:", { fill: C.sub, "font-size": 15 });
    TX(g, 640, 208, "1/2 e^(-s) * residual^2", { fill: C.ink, "font-size": 17, "font-weight": 700 });
    TX(g, 640, 236, "+ 1/2 s", { fill: C.ink, "font-size": 17, "font-weight": 700 });
    TX(g, 640, 272, "+s/2 stops 'ignore all data'", { fill: C.dim, "font-size": 13 });
    TX(g, 60, 400, "Mislabels and blur get down-weighted automatically: accuracy rises with the head on.", { fill: C.sub, "font-size": 16 });
    return {
      update: function (t) {
        var e = ease(t);
        eff.setAttribute("width", String(180 - 155 * e));
      }
    };
  });
  step("MC dropout: 50 stochastic passes split variance into two numbers", "Equation (9): Var = epistemic spread + aleatoric mean", function (g) {
    box(g, 60, 200, 160, 80, C.blue, "x, dropout ON");
    arrow(g, 220, 240, 298, 240, C.sub);
    TX(g, 300, 140, "T = 50 stochastic passes", { fill: C.sub, "font-size": 16 });
    var fx = [340, 420, 500, 580, 660];
    var means = [], alev = [];
    for (var i = 0; i < 5; i++) {
      means.push(S("circle", { cx: 300, cy: 240, r: 7, fill: C.violet }, g));
      alev.push(S("circle", { cx: 300, cy: 240, r: 5, fill: C.orange }, g));
    }
    TX(g, 700, 205, "spread of means", { fill: C.violet, "font-size": 14 });
    TX(g, 700, 225, "= EPISTEMIC", { fill: C.violet, "font-size": 14, "font-weight": 700 });
    TX(g, 700, 300, "mean sigma^2", { fill: C.orange, "font-size": 14 });
    TX(g, 700, 320, "= ALEATORIC", { fill: C.orange, "font-size": 14, "font-weight": 700 });
    box(g, 60, 350, 600, 80, C.line);
    TX(g, 80, 384, "Var(y) = spread(samples) + mean(sigma^2)", { fill: C.ink, "font-size": 17, "font-weight": 700 });
    TX(g, 80, 412, "one decomposition, two signals with different meanings", { fill: C.dim, "font-size": 14 });
    TX(g, 700, 420, "cost: ~50x one pass", { fill: C.dim, "font-size": 14 });
    return {
      update: function (t) {
        var e = ease(t);
        var ar = [5, 8, 6, 9, 7];
        for (var i = 0; i < 5; i++) {
          means[i].setAttribute("cx", String(300 + (fx[i] - 300) * e));
          means[i].setAttribute("cy", String(240 - 40 * e));
          alev[i].setAttribute("cx", String(300 + (fx[i] - 300) * e));
          alev[i].setAttribute("cy", String(240 + 60 * e));
          alev[i].setAttribute("r", String(ar[i] * (0.4 + 0.6 * e)));
        }
      }
    };
  });

  step("Both uncertainties pay off: accuracy and calibration", "Tables 1-2 and Figure 3", function (g) {
    var cnt = makeCounters(g, [
      { x: 120, c: C.teal, label: "CamVid mIoU (+both)" },
      { x: 340, c: C.blue, label: "NYUv2 40-class IoU" },
      { x: 560, c: C.orange, label: "NYUv2 depth rel" },
      { x: 780, c: C.violet, label: "Make3D rel" }
    ]);
    cnt.set(["67.5", "37.3", "0.110", "0.149"]);
    TX(g, 60, 124, "Calibration MSE on CamVid (lower is better)", { fill: C.sub, "font-size": 16 });
    var bars = [
      { y: 140, w: 300, fill: C.red, lab: "non-Bayesian  0.00501" },
      { y: 190, w: 163, fill: C.orange, lab: "aleatoric  0.00272" },
      { y: 240, w: 128, fill: C.teal, lab: "both  0.00214" }
    ];
    var rects = [];
    for (var i = 0; i < 3; i++) {
      TX(g, 60, bars[i].y + 19, bars[i].lab, { fill: C.dim, "font-size": 13 });
      rects.push(S("rect", { x: 300, y: bars[i].y, width: 0, height: 24, rx: 4, fill: bars[i].fill }, g));
    }
    TX(g, 60, 330, "Aleatoric and both-together lower CamVid calibration MSE; epistemic alone is higher (0.007).", { fill: C.sub, "font-size": 16 });
    return {
      update: function (t) {
        var e = ease(t);
        for (var i = 0; i < 3; i++) {
          rects[i].setAttribute("width", String(bars[i].w * e));
        }
      }
    };
  });

  step("Headline: epistemic uncertainty flags the out-of-distribution", "Table 3: mean uncertainty over test pixels", function (g) {
    TX(g, 60, 130, "Epistemic: shrinks with data, explodes off-distribution", { fill: C.ink, "font-size": 20, "font-weight": 800 });
    var hs = [39, 33, 27, 236];
    var xs = [120, 280, 440, 640];
    var labs = ["1/4 data", "1/2 data", "full data", "CamVid -> NYUv2"];
    var vals = ["1.96", "1.66", "1.36", "11.8"];
    var ale = ["0.106", "0.111", "-", "0.264"];
    var rects = [], vts = [], dots = [], alt = [];
    for (var i = 0; i < 4; i++) {
      rects.push(S("rect", { x: xs[i], y: 420, width: 90, height: 0, rx: 4, fill: C.violet, stroke: i === 3 ? C.red : "none", "stroke-width": 2 }, g));
      vts.push(TX(g, xs[i] + 45, 400, vals[i] + " (x10^-3)", { fill: C.violet, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }));
      TX(g, xs[i] + 45, 444, labs[i], { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      dots.push(S("circle", { cx: xs[i] + 45, cy: 340, r: 5, fill: C.teal }, g));
      alt.push(TX(g, i === 3 ? xs[i] + 100 : xs[i] + 45, 322, ale[i], { fill: C.teal, "font-size": 13, "text-anchor": i === 3 ? "start" : "middle" }));
    }
    TX(g, 60, 176, "teal dots: aleatoric entropy stays flat", { fill: C.teal, "font-size": 14 });
    TX(g, 60, 200, "red outline: model never saw NYUv2", { fill: C.red, "font-size": 15, "font-weight": 700 });
    return {
      update: function (t) {
        var e = ease(t);
        var e4 = Math.max(0, Math.min(1, e * 1.6 - 0.6));
        var hh = [39 * e, 33 * e, 27 * e, 236 * e4];
        for (var i = 0; i < 4; i++) {
          rects[i].setAttribute("height", String(hh[i]));
          rects[i].setAttribute("y", String(420 - hh[i]));
          vts[i].setAttribute("y", String(412 - hh[i]));
        }
      }
    };
  });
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
    TX(svg, 40, 54, "Two uncertainties: data noise vs model ignorance", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One network with a variance head plus MC dropout estimates aleatoric and epistemic uncertainty.",
      { "font-size": 17, fill: C.sub });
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