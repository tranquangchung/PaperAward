/* LLaDA 1.5: Variance-Reduced DPO — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/llada15-acl2025.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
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

function box(g, x, y, w, h, fill, stroke) {
  return S("rect", {x: x, y: y, width: w, height: h, rx: 8, fill: fill || "none",
    stroke: stroke || C.line, "stroke-width": 1.5}, g);
}
function dot(g, x, y, r, c) {
  return S("circle", {cx: x, cy: y, r: r, fill: c}, g);
}
function ramp(t, t0, d) { return clamp((t - t0) / d, 0, 1); }
function chip(g, x, y, w, h, label, color, fs) {
  box(g, x, y, w, h, "#1a222c", color);
  return TX(g, x + w / 2, y + h / 2 + 5, label, {"text-anchor": "middle", fill: color,
    "font-size": fs || 14});
}
function arrow(g, x1, y1, x2, y2, color) {
  const col = color || C.sub;
  const grp = S("g", {}, g);
  S("line", {x1: x1, y1: y1, x2: x2 - 6, y2: y2, stroke: col, "stroke-width": 2}, grp);
  S("polygon", {points: (x2 - 8) + "," + (y2 - 4) + " " + x2 + "," + y2 + " " + (x2 - 8) + "," + (y2 + 4),
    fill: col}, grp);
  return grp;
}
function flatify(els) {
  const flat = [];
  els.forEach(e => { if (Array.isArray(e[0])) e[0].forEach(el => flat.push([el, e[1]])); else flat.push(e); });
  return flat;
}

step("DPO needs a number diffusion LMs cannot give", "Autoregressive models expose log p(y|x); masked diffusion models hide it", function (g) {
  const els = [];
  els.push([box(g, 60, 120, 400, 150, "#141b23", C.blue), 0.06]);
  els.push([TX(g, 78, 150, "Autoregressive LM", {fill: C.blue, "font-size": 16, "font-weight": 700}), 0.06]);
  els.push([TX(g, 78, 180, "y = y1 y2 y3 ... left to right", {fill: C.sub, "font-size": 13}), 0.14]);
  els.push([TX(g, 78, 204, "one forward pass ->", {fill: C.ink, "font-size": 14}), 0.22]);
  els.push([TX(g, 78, 228, "exact log p(y|x)", {fill: C.teal, "font-size": 15, "font-weight": 700}), 0.28]);
  els.push([box(g, 500, 120, 400, 150, "#141b23", C.red), 0.34]);
  els.push([TX(g, 518, 150, "Masked diffusion LM (MDM)", {fill: C.red, "font-size": 16, "font-weight": 700}), 0.34]);
  els.push([TX(g, 518, 180, "generate = unmask tokens in any order", {fill: C.sub, "font-size": 13}), 0.42]);
  els.push([TX(g, 518, 204, "log p(y|x) = log sum over ALL", {fill: C.ink, "font-size": 14}), 0.5]);
  els.push([TX(g, 518, 228, "denoising orders  ->  intractable", {fill: C.red, "font-size": 14, "font-weight": 700}), 0.56]);
  els.push([chip(g, 60, 300, 840, 46, "DPO:  beta * [log pi_theta(y_w|x) - log pi_ref(y_w|x)]  -  beta * [log pi_theta(y_l|x) - log pi_ref(y_l|x)]", C.orange, 14), 0.66]);
  els.push([TX(g, 60, 380, "Every term needs the exact likelihood the MDM cannot produce.", {fill: C.ink, "font-size": 15}), 0.76]);
  els.push([TX(g, 60, 404, "Substitute the ELBO ... and the estimate becomes a noisy Monte Carlo average.", {fill: C.sub, "font-size": 14}), 0.84]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("The ELBO substitute is a doubly-stochastic estimate", "Two nested expectations, both sampled: timestep t and masked content y_t", function (g) {
  const els = [];
  els.push([TX(g, 60, 128, "sequence y:", {fill: C.sub, "font-size": 14}), 0.05]);
  const toks = ["The", "[M]", "cat", "[M]", "sat", "[M]"];
  toks.forEach((tk, i) => {
    const m = tk === "[M]";
    els.push([box(g, 160 + i * 78, 108, 68, 34, m ? "#1a222c" : "#141b23", m ? C.orange : C.line), 0.08 + i * 0.03]);
    els.push([TX(g, 194 + i * 78, 130, tk, {fill: m ? C.orange : C.ink, "text-anchor": "middle", "font-size": 14}), 0.08 + i * 0.03]);
  });
  els.push([TX(g, 60, 172, "mask at random time t ~ U[0,1], then average the per-token denoising loss:", {fill: C.sub, "font-size": 14}), 0.24]);
  els.push([chip(g, 60, 190, 500, 44, "B(y|x) = E_t [ E_y_t [ ell(y_t, t, y | x) ] ]   <=  log p(y|x)", C.teal, 15), 0.3]);
  els.push([TX(g, 60, 268, "estimate it with n = n_t * n_yt samples  ->  B_hat is a random variable", {fill: C.ink, "font-size": 14}), 0.4]);
  els.push([box(g, 60, 288, 400, 96, "#141b23", C.red), 0.48]);
  els.push([TX(g, 78, 316, "Jensen gap:  log sigma(E[X])", {fill: C.ink, "font-size": 14}), 0.54]);
  els.push([TX(g, 78, 340, "is NOT  E[log sigma(X)]", {fill: C.red, "font-size": 14, "font-weight": 700}), 0.6]);
  els.push([TX(g, 78, 364, "noise inside the sigmoid becomes bias", {fill: C.sub, "font-size": 13}), 0.66]);
  els.push([box(g, 500, 288, 400, 96, "#12271f", C.teal), 0.72]);
  els.push([TX(g, 518, 316, "Theorem 1:  bias and variance of the", {fill: C.ink, "font-size": 14}), 0.78]);
  els.push([TX(g, 518, 340, "estimated loss AND its gradient are", {fill: C.ink, "font-size": 14}), 0.82]);
  els.push([TX(g, 518, 364, "bounded by  V[s_hat(y_w, y_l)]", {fill: C.teal, "font-size": 15, "font-weight": 700}), 0.86]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Technique 1+2: spend the budget on distinct timesteps", "Same budget n = 8: cover many timesteps once each, never repeat masks at one t", function (g) {
  const els = [];
  els.push([TX(g, 60, 122, "wasteful: 2 timesteps x 4 masks", {fill: C.red, "font-size": 15, "font-weight": 700}), 0.06]);
  for (let c = 0; c < 2; c++) {
    const cx = 90 + c * 170;
    els.push([TX(g, cx + 24, 158, "t=" + (c === 0 ? "0.2" : "0.7"), {fill: C.sub, "font-size": 13, "text-anchor": "middle"}), 0.1 + c * 0.06]);
    for (let r = 0; r < 4; r++) {
      els.push([box(g, cx, 170 + r * 34, 48, 26, "#1a222c", C.red), 0.14 + c * 0.06 + r * 0.03]);
      els.push([TX(g, cx + 24, 188 + r * 34, "[M]", {fill: C.orange, "text-anchor": "middle", "font-size": 12}), 0.14 + c * 0.06 + r * 0.03]);
    }
  }
  els.push([TX(g, 60, 330, "outer expectation over t dominates the variance", {fill: C.sub, "font-size": 13}), 0.42]);
  els.push([arrow(g, 430, 240, 500, 240, C.teal), 0.46]);
  els.push([TX(g, 520, 122, "VRPO: 8 timesteps x 1 mask", {fill: C.teal, "font-size": 15, "font-weight": 700}), 0.5]);
  for (let c = 0; c < 8; c++) {
    const cx = 520 + c * 52;
    els.push([TX(g, cx + 20, 158, "t" + (c + 1), {fill: C.sub, "font-size": 12, "text-anchor": "middle"}), 0.54 + c * 0.03]);
    els.push([box(g, cx, 170, 40, 26, "#12271f", C.teal), 0.56 + c * 0.03]);
    els.push([TX(g, cx + 20, 188, "[M]", {fill: C.teal, "text-anchor": "middle", "font-size": 12}), 0.56 + c * 0.03]);
  }
  els.push([TX(g, 520, 230, "one mask per timestep = optimal allocation", {fill: C.teal, "font-size": 13}), 0.82]);
  els.push([TX(g, 520, 254, "(Proposition 1: minimizes V[B_hat] at fixed n)", {fill: C.sub, "font-size": 13}), 0.86]);
  els.push([chip(g, 60, 380, 840, 44, "score-estimator variance:  44.0  ->  1.0     (GSM8K 80.1 -> 83.3, Table 2)", C.orange, 15), 0.9]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Technique 3: antithetic sharing between policy and reference", "The same Monte Carlo samples score BOTH models, so their errors correlate and cancel", function (g) {
  const els = [];
  els.push([box(g, 80, 120, 240, 60, "#141b23", C.blue), 0.06]);
  els.push([TX(g, 200, 148, "pi_theta  (policy)", {fill: C.blue, "text-anchor": "middle", "font-size": 15, "font-weight": 700}), 0.06]);
  els.push([TX(g, 200, 168, "ELBO estimate B_hat_theta", {fill: C.sub, "text-anchor": "middle", "font-size": 12}), 0.1]);
  els.push([box(g, 640, 120, 240, 60, "#141b23", C.teal), 0.14]);
  els.push([TX(g, 760, 148, "pi_ref  (frozen)", {fill: C.teal, "text-anchor": "middle", "font-size": 15, "font-weight": 700}), 0.14]);
  els.push([TX(g, 760, 168, "ELBO estimate B_hat_ref", {fill: C.sub, "text-anchor": "middle", "font-size": 12}), 0.18]);
  for (let i = 0; i < 4; i++) {
    const cy = 220 + i * 42;
    els.push([chip(g, 400, cy - 16, 160, 34, "sample t(" + (i + 1) + ")", C.orange, 13), 0.24 + i * 0.08]);
    els.push([arrow(g, 396, cy, 330, cy, C.orange), 0.28 + i * 0.08]);
    els.push([arrow(g, 564, cy, 630, cy, C.orange), 0.28 + i * 0.08]);
  }
  els.push([TX(g, 480, 120, "shared", {fill: C.orange, "text-anchor": "middle", "font-size": 13, "font-weight": 700}), 0.2]);
  els.push([chip(g, 60, 400, 840, 46, "V[s_hat] = beta^2 * sum_y [ V(B_hat_theta) + V(B_hat_ref) - 2 * Corr * sqrt(V * V) ]   (Eq. 9)", C.teal, 14), 0.66]);
  els.push([TX(g, 60, 470, "Corr > 0 for free: no extra samples, no bias (Propositions 2 and 4).", {fill: C.sub, "font-size": 13}), 0.78]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Ablation: every lever cuts every variance channel", "Table 2, log scale: score-estimator variance per sampling configuration", function (g) {
  const cfg = [["1/1", "44.0", 44.0, "80.1"], ["1/4", "7.3", 7.3, "81.4"], ["2/2", "4.7", 4.7, "82.3"],
    ["4/1", "2.2", 2.2, "82.8"], ["8/1 VRPO", "1.0", 1.0, "83.3"], ["4/1 no-anti", "2183.7", 2183.7, "82.0"]];
  const base = 380, maxH = 230, lg = Math.log10(2183.7);
  const els = [];
  els.push([TX(g, 60, 118, "V[s_hat]  (lower is better; bar height ~ log10)", {fill: C.sub, "font-size": 14}), 0.05]);
  cfg.forEach((cf, i) => {
    const x = 90 + i * 145;
    const h = 36 + maxH * Math.log10(cf[2]) / lg;
    const col = i === 5 ? C.red : (i === 4 ? C.teal : C.blue);
    els.push([box(g, x, base - h, 64, h, col === C.red ? "#2a1420" : "#141b23", col), 0.1 + i * 0.1]);
    els.push([TX(g, x + 32, base - h - 10, cf[1], {fill: col, "text-anchor": "middle", "font-size": 14, "font-weight": 700}), 0.14 + i * 0.1]);
    els.push([TX(g, x + 32, base + 22, cf[0], {fill: C.sub, "text-anchor": "middle", "font-size": 12}), 0.16 + i * 0.1]);
    els.push([TX(g, x + 32, base + 42, "GSM8K " + cf[3], {fill: C.dim, "text-anchor": "middle", "font-size": 12}), 0.18 + i * 0.1]);
  });
  els.push([TX(g, 60, 452, "Killing antithetic sharing at fixed allocation explodes loss variance 3.1e-3 -> 62.0 and the loss curve into 10-70 spikes.", {fill: C.ink, "font-size": 14}), 0.72]);
  els.push([TX(g, 60, 476, "Variance cuts buy stable optimization; benchmark gains follow on seven of nine tasks (Figure 5).", {fill: C.sub, "font-size": 13}), 0.8]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Headline: LLaDA 1.5 beats SFT and naive DPO on all nine", "Table 1, LLaDA 8B: gains of +4.7 GSM8K, +4.2 IFEval, +4.3 Arena-Hard over naive DPO", function (g) {
  legend(g, [{c: C.dim, label: "LLaDA SFT"}, {c: C.orange, label: "naive DPO"}, {c: C.teal, label: "LLaDA 1.5 (VRPO)"}], 112);
  const groups = [["GSM8K", 78.6, 80.7, 83.3], ["HumanEval", 49.4, 48.2, 52.4],
    ["IFEval", 62.2, 62.0, 66.2], ["MATH", 42.2, 41.6, 42.6]];
  const base = 372, maxH = 190, cols = [C.dim, C.orange, C.teal];
  const els = [];
  groups.forEach((gp, gi) => {
    const gx = 130 + gi * 200;
    for (let b = 0; b < 3; b++) {
      const h = gp[b + 1] / 83.3 * maxH;
      const x = gx + b * 50;
      els.push([box(g, x, base - h, 42, h, "#141b23", cols[b]), 0.1 + gi * 0.08 + b * 0.04]);
      els.push([TX(g, x + 21, base - h - 8, String(gp[b + 1]), {fill: cols[b], "text-anchor": "middle", "font-size": 12, "font-weight": 700}), 0.16 + gi * 0.08 + b * 0.04]);
    }
    els.push([TX(g, gx + 71, base + 24, gp[0], {fill: C.ink, "text-anchor": "middle", "font-size": 14, "font-weight": 700}), 0.2 + gi * 0.08]);
  });
  const cnt = makeCounters(g, [{x: 200, label: "GSM8K (VRPO)", c: C.teal}, {x: 420, label: "HumanEval", c: C.teal},
    {x: 640, label: "IFEval", c: C.teal}, {x: 850, label: "benchmarks won", c: C.orange}]);
  return {update: function (t) {
    for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
    cnt.hide(t < 0.6 ? 0 : 1);
    const r = ramp(t, 0.62, 0.25);
    cnt.set([(83.3 * r).toFixed(1), (52.4 * r).toFixed(1), (66.2 * r).toFixed(1), String(Math.round(9 * r)) + " / 9"]);
  }};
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
    TX(svg, 40, 54, "LLaDA 1.5: Variance-Reduced DPO", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Making DPO work for diffusion language models — Zhu, Wang, Nie et al., ACL 2025", { "font-size": 17, fill: C.sub });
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