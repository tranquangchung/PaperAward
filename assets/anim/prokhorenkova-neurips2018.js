/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
/* CatBoost scenes 1-2 */
step("A hidden bias in every gradient boosting library: target leakage",
     "Gradients are estimated on the same data the current model was trained on - the residuals are shifted",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g), gB = S("g", {}, g);
  /* left: standard boosting */
  S("rect", { x: 60, y: 140, width: 250, height: 120, rx: 10, fill: C.slate, "fill-opacity": 0.35, stroke: C.blue }, gL);
  TX(gL, 78, 172, "standard GBDT", { "font-size": 15, fill: C.blue, "font-weight": 700 });
  TX(gL, 78, 198, "F^t = F^(t-1) + h_t (greedy)", { "font-size": 13, fill: C.ink });
  TX(gL, 78, 222, "gradient g_t(x_k, y_k) on the", { "font-size": 12, fill: C.sub });
  TX(gL, 78, 240, "same dataset D as always", { "font-size": 12, fill: C.red });
  arrow(gL, 318, 200, 368, 200, C.red);
  TX(gL, 318, 186, "target", { "font-size": 11, fill: C.red });
  TX(gL, 318, 222, "leakage", { "font-size": 11, fill: C.red });
  /* right: prediction shift */
  S("rect", { x: 376, y: 140, width: 250, height: 120, rx: 10, fill: C.slate, "fill-opacity": 0.35, stroke: C.red }, gR);
  TX(gR, 394, 172, "prediction shift", { "font-size": 15, fill: C.red, "font-weight": 700 });
  TX(gR, 394, 198, "F(x_k) | x_k for train examples", { "font-size": 12, fill: C.ink });
  TX(gR, 394, 218, "drifts away from", { "font-size": 12, fill: C.sub });
  TX(gR, 394, 238, "F(x) | x for test examples", { "font-size": 12, fill: C.ink });
  /* bottom: theorem */
  S("rect", { x: 60, y: 310, width: 840, height: 120, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gB);
  TX(gB, 80, 342, "Theorem 1 (quadratic loss, two stumps, y = c1*x1 + c2*x2):", { "font-size": 14, fill: C.teal, "font-weight": 700 });
  TX(gB, 80, 372, "independent samples per step:  E[F^2(x)] = f*(x) + O(1/2^n)   - unbiased", { "font-size": 13, fill: C.ink });
  TX(gB, 80, 398, "same dataset for both steps:  bias  -c2/(n-1) * (x2 - 1/2)  - shrinks only as n grows", { "font-size": 13, fill: C.ink });
  TX(gB, 80, 420, "the bias is proportional to |c2|: the model leans on the feature it saw least independently.", { "font-size": 12, fill: C.dim });
  TX(g, 60, 465, "", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gL, gR, gB], clamp(t * 1.6, 0, 1)); } };
});

step("Categorical features: the greedy target statistic leaks as well",
     "TS(x_k) is itself a statistical model of y - and it is computed using y_k",
     function (g) {
  var gT = S("g", {}, g), gX = S("g", {}, g), gP = S("g", {}, g);
  /* TS formula */
  TX(gT, 60, 140, "greedy target statistics", { "font-size": 15, fill: C.blue, "font-weight": 700 });
  TX(gT, 60, 170, "TS(x_k) = ( sum_j 1{x_j = x_k} * y_j + a*p )", { "font-size": 13, fill: C.ink });
  TX(gT, 60, 192, "            / ( sum_j 1{x_j = x_k} + a )", { "font-size": 13, fill: C.ink });
  TX(gT, 60, 220, "p = average target of the dataset, a > 0 smoothing", { "font-size": 12, fill: C.sub });
  /* extreme example */
  TX(gX, 520, 140, "extreme case: all categories unique", { "font-size": 14, fill: C.red, "font-weight": 700 });
  TX(gX, 520, 168, "P(y = 1 | x = A) = 0.5 for every category", { "font-size": 12, fill: C.sub });
  TX(gX, 520, 194, "train:  TS = (y_k + a*p) / (1 + a)", { "font-size": 13, fill: C.ink });
  TX(gX, 520, 216, "-> one split at t = (0.5 + a*p)/(1 + a)", { "font-size": 12, fill: C.ink });
  TX(gX, 520, 238, "-> perfect training accuracy, 0.5 on test", { "font-size": 12, fill: C.red });
  /* properties row */
  var props = [
    ["holdout TS", "split data in two halves", "P1 ok, P2 broken: data wasted", C.orange],
    ["leave-one-out TS", "drop x_k from its own TS", "still leaks on constant features", C.red],
    ["want: P1 + P2", "no conditional shift,", "all training data still used", C.teal]
  ];
  for (var i = 0; i < 3; i++) {
    var x = 60 + i * 300;
    S("rect", { x: x, y: 280, width: 280, height: 90, rx: 8, fill: C.slate, "fill-opacity": 0.3, stroke: props[i][3] }, gP);
    TX(gP, x + 16, 308, props[i][0], { "font-size": 13, fill: props[i][3], "font-weight": 700 });
    TX(gP, x + 16, 330, props[i][1], { "font-size": 11, fill: C.sub });
    TX(gP, x + 16, 352, props[i][2], { "font-size": 11, fill: C.ink });
  }
  TX(g, 60, 430, "P1: E[TS | y = v] is the same for train and test.   P2: effective use of all training data.", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gT, gX, gP], clamp(t * 1.6, 0, 1)); } };
});/* CatBoost scenes 3-4 */
step("Ordered TS: each value is computed from history only",
     "a random permutation gives an artificial time - TS(x_k) sees only examples before k",
     function (g) {
  /* row of examples like the paper's Figure 1 */
  for (var i = 0; i < 9; i++) {
    S("circle", { cx: 105 + i * 52, cy: 210, r: 16, fill: C.orange, "fill-opacity": 0.85 }, g);
    TX(g, 99 + i * 52, 216, String(i + 1), { "font-size": 13, fill: C.bg, "font-weight": 700 });
  }
  S("rect", { x: 74, y: 178, width: 322, height: 64, rx: 8, fill: "none", stroke: C.teal }, g);
  TX(g, 74, 160, "M_6 trained on examples 1-6 only", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  arrow(g, 235, 168, 235, 176, C.teal);
  TX(g, 470, 160, "TS and residual for x_7 use", { "font-size": 12, fill: C.sub });
  TX(g, 470, 180, "only the prefix sigma(j) < sigma(7)", { "font-size": 12, fill: C.sub });
  TX(g, 60, 280, "D_k = { x_j : sigma(j) < sigma(k) }   ->   satisfies P1 and P2 at once", { "font-size": 14, fill: C.teal });
  TX(g, 60, 315, "one permutation makes early examples high-variance, so CatBoost draws s+1 of them,", { "font-size": 12, fill: C.sub });
  TX(g, 60, 335, "one per boosting step - the value of a category is always backed by fresh history.", { "font-size": 12, fill: C.sub });
  return { update: function (t) { fade([g], clamp(t * 1.6, 0, 1)); } };
});

step("Ordered boosting: residuals from a model that never saw the point",
     "maintain M_1..M_n (each trained on a longer prefix) and score r_i = y_i - M_{sigma(i)-1}(x_i)",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  /* left: model ladder */
  TX(gL, 60, 145, "the ordering principle, applied to boosting", { "font-size": 14, fill: C.blue, "font-weight": 700 });
  var models = ["M_1: trained on {1}", "M_2: trained on {1,2}", "...", "M_n: trained on {1..n}"];
  for (var i = 0; i < 4; i++) {
    S("rect", { x: 60, y: 162 + i * 36, width: 220, height: 28, rx: 6, fill: C.slate, "fill-opacity": 0.35, stroke: C.blue }, gL);
    TX(gL, 74, 181 + i * 36, models[i], { "font-size": 12, fill: C.ink });
  }
  TX(gL, 300, 240, "residual for example i:", { "font-size": 12, fill: C.sub });
  TX(gL, 300, 264, "r_i = y_i - M_{sigma(i)-1}(x_i)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
  TX(gL, 60, 330, "Algorithm 1 needs n models: not feasible in practice.", { "font-size": 12, fill: C.red });
  /* right: practical version */
  TX(gR, 540, 145, "the practical GBDT version", { "font-size": 14, fill: C.teal, "font-weight": 700 });
  var rows = [
    "s + 1 permutations shared by TS and gradients",
    "gradients taken in permutation order per step",
    "sigma_cat = sigma_boost kills both leaks at once",
    "Ordered mode is only ~1.7x slower than Plain"
  ];
  for (var j = 0; j < 4; j++) {
    S("rect", { x: 540, y: 162 + j * 44, width: 360, height: 34, rx: 8, fill: C.slate, "fill-opacity": 0.3, stroke: C.line }, gR);
    TX(gR, 556, 184 + j * 44, rows[j], { "font-size": 12, fill: C.ink });
  }
  TX(g, 60, 400, "Same trick, two places: ordered TS for categories, ordered gradients for the trees.", { "font-size": 13, fill: C.sub });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});/* CatBoost scenes 5-6 */
step("Benchmark: 9 real datasets vs XGBoost and LightGBM",
     "all learners get the same ordered TS preprocessing; 4/5 of data to tune+train, 1/5 to test",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  var sets = ["Adult", "Amazon", "Click", "Epsilon", "KDD Appetency", "KDD Churn", "KDD Internet", "KDD Upselling", "Kick"];
  for (var i = 0; i < 9; i++) {
    var cx = 60 + (i % 2) * 175, cy = 150 + Math.floor(i / 2) * 52;
    S("rect", { x: cx, y: cy, width: 160, height: 38, rx: 19, fill: "none", stroke: i < 4 ? C.blue : C.teal }, gL);
    TX(gL, cx + 20, cy + 25, sets[i], { "font-size": 13, fill: i < 4 ? C.blue : C.teal });
  }
  TX(gL, 60, 405, "blue: classification   teal: KDD cups / regression", { "font-size": 11, fill: C.dim });
  var proto = [
    "baselines: XGBoost, LightGBM (same ordered TS)",
    "metrics: logloss and zero-one loss",
    "paired one-tailed t-test for significance",
    "Epsilon: untuned defaults, trees only",
    "plain CatBoost ~ XGBoost before ordering tricks"
  ];
  for (var j = 0; j < proto.length; j++) {
    S("circle", { cx: 486, cy: 160 + j * 40, r: 4, fill: C.teal }, gR);
    TX(gR, 502, 165 + j * 40, proto[j], { "font-size": 13, fill: C.sub });
  }
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("Headline: CatBoost beats both baselines on all 9 datasets",
     "Table 2: relative logloss / zero-one loss increase of the baselines vs CatBoost (Ordered mode)",
     function (g) {
  /* mini table: dataset, CatBoost logloss, LightGBM, XGBoost */
  var rows = [
    ["Adult", "0.270", "+2.4% / +1.9%", "+2.2% / +1.0%"],
    ["Amazon", "0.139", "+17% / +21%", "+17% / +21%"],
    ["Epsilon", "0.265", "+1.5% / +4.1%", "+11% / +12%"],
    ["Internet", "0.209", "+6.8% / +8.6%", "+7.9% / +8.0%"],
    ["Kick", "0.286", "+3.5% / +4.4%", "+3.2% / +4.1%"]
  ];
  var x0 = 60, y0 = 150, wCol = [130, 150, 180, 180];
  var heads = ["dataset", "CatBoost", "LightGBM", "XGBoost"];
  var xs = [x0];
  for (var c = 1; c < 4; c++) xs.push(xs[c - 1] + wCol[c - 1]);
  TX(g, xs[0], y0, heads[0], { "font-size": 12, fill: C.dim, "font-weight": 700 });
  TX(g, xs[1], y0, heads[1], { "font-size": 12, fill: C.dim, "font-weight": 700 });
  TX(g, xs[2], y0, heads[2], { "font-size": 12, fill: C.dim, "font-weight": 700 });
  TX(g, xs[3], y0, heads[3], { "font-size": 12, fill: C.dim, "font-weight": 700 });
  S("line", { x1: x0, y1: y0 + 10, x2: 890, y2: y0 + 10, stroke: C.line }, g);
  for (var r = 0; r < rows.length; r++) {
    var y = y0 + 38 + r * 34;
    for (var cc = 0; cc < 4; cc++) {
      TX(g, xs[cc], y, rows[r][cc], { "font-size": 13, fill: cc === 1 ? C.teal : (cc > 1 ? C.red : C.ink) });
    }
  }
  TX(g, x0, y0 + 230, "5 of 9 shown; full Table 2 in the paper. Significance: p << 0.01 on 6 of 9 datasets.", { "font-size": 12, fill: C.dim });
  /* right cards */
  var cards = [
    ["Small data, biggest win", "Ordered mode shines on Adult", "and Internet (< 40K rows)", C.teal],
    ["Greedy TS can be terrible", "up to +57% logloss on", "Upselling (Table 4)", C.red],
    ["Combinations pay off", "cmax 1 -> 2: avg logloss", "improves by 1.86%", C.blue]
  ];
  for (var i = 0; i < 3; i++) {
    var cy = 140 + i * 92;
    S("rect", { x: 660, y: cy, width: 240, height: 78, rx: 8, fill: C.slate, "fill-opacity": 0.3, stroke: cards[i][3] }, g);
    TX(g, 676, cy + 24, cards[i][0], { "font-size": 12, fill: cards[i][3], "font-weight": 700 });
    TX(g, 676, cy + 46, cards[i][1], { "font-size": 11, fill: C.sub });
    TX(g, 676, cy + 62, cards[i][2], { "font-size": 11, fill: C.sub });
  }
  return { update: function (t) { fade([g], clamp(t * 1.6, 0, 1)); } };
});  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "CatBoost: unbiased boosting with categorical features", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Prokhorenkova et al. - NeurIPS 2018: ordered boosting + ordered TS kill target leakage", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
