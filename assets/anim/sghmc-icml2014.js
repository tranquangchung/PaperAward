/* Stochastic Gradient Hamiltonian Monte Carlo (ICML 2014) — animated explainer.
 *
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/sghmc-icml2014.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  step("HMC adds momentum: the puck glides between modes in long strides", "Extended target π(θ,r) ∝ exp(−U(θ) − ½ rᵀM⁻¹r); leapfrog + MH on exact gradients", function (g) { TX(g, 70, 120, "U(θ) = −2θ² + θ⁴  (double well)", { "font-size": 15, fill: C.ink }); var pts = [], i, th, u; for (i = 0; i <= 128; i++) { th = -1.6 + 3.2 * i / 128; u = -2 * th * th + th * th * th * th; pts.push((70 + (th + 1.6) / 3.2 * 400).toFixed(1) + "," + (250 - (u + 1) * 48).toFixed(1)); } S("polyline", { points: pts.join(" "), fill: "none", stroke: C.sub, "stroke-width": 2 }, g); S("line", { x1: 60, y1: 272, x2: 485, y2: 272, stroke: C.line, "stroke-width": 1.5 }, g); S("line", { x1: 145, y1: 268, x2: 145, y2: 276, stroke: C.dim }, g); S("line", { x1: 395, y1: 268, x2: 395, y2: 276, stroke: C.dim }, g); TX(g, 145, 293, "−1", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }); TX(g, 270, 293, "0", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }); TX(g, 395, 293, "+1", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }); TX(g, 494, 278, "θ", { "font-size": 14, fill: C.sub }); TX(g, 270, 176, "barrier", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }); S("ellipse", { cx: 700, cy: 250, rx: 120, ry: 85, fill: "none", stroke: C.line, "stroke-width": 2 }, g); S("ellipse", { cx: 700, cy: 250, rx: 55, ry: 38, fill: "none", stroke: C.line, "stroke-width": 1 }, g); TX(g, 700, 140, "phase space (θ, r)", { "font-size": 16, fill: C.ink, "text-anchor": "middle" }); TX(g, 700, 362, "H(θ, r) stays ≈ constant", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); S("line", { x1: 505, y1: 250, x2: 550, y2: 250, stroke: C.sub, "stroke-width": 2 }, g); S("polygon", { points: "560,250 546,243 546,257", fill: C.sub }, g); TX(g, 502, 236, "momentum", { "font-size": 13, fill: C.dim }); TX(g, 270, 345, "leapfrog with exact gradients:", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }); TX(g, 270, 368, "r ← r + ε/2·∇U(θ)    θ ← θ + εM⁻¹r    r ← r + ε/2·∇U(θ)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); TX(g, 700, 390, "Metropolis step fixes the integrator error", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }); var ball = S("circle", { r: 9, fill: C.teal }, g); var orb = S("circle", { r: 8, fill: C.teal }, g); return { update: function (t) { var tb = Math.cos(4 * Math.PI * t), ub = -2 * tb * tb + tb * tb * tb * tb; ball.setAttribute("cx", (70 + (tb + 1.6) / 3.2 * 400).toFixed(1)); ball.setAttribute("cy", (250 - (ub + 1) * 48 - 11).toFixed(1)); var a = -2 * Math.PI * 2.5 * t; orb.setAttribute("cx", (700 + 120 * Math.cos(a)).toFixed(1)); orb.setAttribute("cy", (250 + 85 * Math.sin(a)).toFixed(1)); } } });
  step("A minibatch gradient is unbiased — but noisy", "∇Ũ(θ) = ∇U(θ) + N(0, V(θ)) — minibatch noise enters every leapfrog step", function (g) { TX(g, 70, 128, "full dataset: 60,000 points (MNIST)", { "font-size": 15, fill: C.ink }); var mb = [7, 23, 31, 44, 52], i, r, c, mn = {}; for (i = 0; i < mb.length; i++) mn[mb[i]] = 1; for (r = 0; r < 6; r++) for (c = 0; c < 10; c++) { i = r * 10 + c; S("circle", { cx: 70 + c * 26, cy: 150 + r * 26, r: mn[i] ? 6.5 : 5, fill: mn[i] ? C.teal : C.dim, opacity: mn[i] ? 1 : 0.5 }, g); } TX(g, 187, 330, "teal dots: the minibatch", { "font-size": 13, fill: C.teal, "text-anchor": "middle" }); TX(g, 695, 392, "same direction on average", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }); S("line", { x1: 330, y1: 215, x2: 415, y2: 215, stroke: C.sub, "stroke-width": 2 }, g); S("polygon", { points: "425,215 411,208 411,222", fill: C.sub }, g); TX(g, 327, 198, "gradient estimate", { "font-size": 13, fill: C.dim }); TX(g, 695, 128, "unbiased — but scattered", { "font-size": 15, fill: C.ink, "text-anchor": "middle" }); S("line", { x1: 600, y1: 320, x2: 600, y2: 196, stroke: C.blue, "stroke-width": 3.5 }, g); S("polygon", { points: "600,182 591,200 609,200", fill: C.blue }, g); TX(g, 600, 348, "true gradient ∇U(θ)", { "font-size": 15, fill: C.blue, "text-anchor": "middle" }); var rg = S("g", {}, g); S("line", { x1: 790, y1: 320, x2: 790, y2: 196, stroke: C.red, "stroke-width": 3.5 }, rg); S("polygon", { points: "790,182 781,200 799,200", fill: C.red }, rg); S("circle", { cx: 790, cy: 320, r: 28, fill: "none", stroke: C.red, "stroke-width": 1.4, "stroke-dasharray": "4 4", opacity: 0.55 }, g); TX(g, 790, 348, "minibatch gradient ∇Ũ(θ)", { "font-size": 15, fill: C.red, "text-anchor": "middle" }); makeCounters(g, [{ x: 187, c: C.teal, label: "minibatch size (dataset: 60,000)" }]).set(["500"]); return { update: function (t) { var prng = mulberry32(300 + Math.floor(t * 8)), dx = (prng() - 0.5) * 36, dy = (prng() - 0.5) * 36; rg.setAttribute("transform", "translate(" + dx.toFixed(1) + "," + dy.toFixed(1) + ")"); } } });
  step("Noise pumps energy in: the naive trajectory spirals away", "Theorem 3.1: entropy grows forever — π is no longer invariant; MH needs full data", function (g) { var n = 420, dots = [], prng = mulberry32(301), i, rr, a, bar; for (i = 0; i < n; i++) { rr = 10 + (i / (n - 1)) * 130; a = i * 0.0898; dots.push(S("circle", { cx: (270 + rr * Math.cos(a) + (prng() - 0.5) * 6).toFixed(1), cy: (250 + rr * Math.sin(a) + (prng() - 0.5) * 6).toFixed(1), r: 1.8, fill: C.red, opacity: 0.8 }, g)); } S("circle", { cx: 270, cy: 250, r: 30, fill: "none", stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "5 4" }, g); TX(g, 270, 412, "trajectory spirals out to high energy", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); S("rect", { x: 640, y: 120, width: 70, height: 260, fill: "#141a21", stroke: C.line, "stroke-width": 1.2 }, g); bar = S("rect", { x: 642, width: 66, fill: C.red, opacity: 0.75 }, g); TX(g, 675, 108, "H(θ, r)", { "font-size": 15, fill: C.ink, "text-anchor": "middle" }); TX(g, 675, 404, "+2B(θ) dt per step", { "font-size": 13, fill: C.red, "text-anchor": "middle" }); legend(g, [{ c: C.red, label: "noisy trajectory" }, { c: C.blue, label: "invariant ring (target)" }], 450, 70); return { update: function (t) { var nvis = Math.floor(n * clamp(t * 1.25, 0, 1)), bh = 30 + 220 * ease(t), i; for (i = 0; i < n; i++) dots[i].setAttribute("display", i < nvis ? "inline" : "none"); bar.setAttribute("y", (380 - bh).toFixed(1)); bar.setAttribute("height", bh.toFixed(1)); } } });
  step("Friction + matched noise: the puck orbits the right ring", "Theorem 3.2: π is the unique stationary distribution — every trajectory accepted", function (g) { var prng = mulberry32(302), i, rr, a, bar; for (i = 0; i < 160; i++) { rr = 10 + (i / 159) * 130; a = i * 0.2356; S("circle", { cx: (270 + rr * Math.cos(a) + (prng() - 0.5) * 10).toFixed(1), cy: (250 + rr * Math.sin(a) + (prng() - 0.5) * 10).toFixed(1), r: 1.6, fill: C.dim, opacity: 0.22 }, g); } prng = mulberry32(303); for (i = 0; i < 380; i++) { rr = 100 + 9 * Math.sin(i * 1.3) + (prng() - 0.5) * 8; a = i * 2.39996; S("circle", { cx: (270 + rr * Math.cos(a)).toFixed(1), cy: (250 + rr * Math.sin(a)).toFixed(1), r: 1.9, fill: C.teal, opacity: 0.85 }, g); } TX(g, 270, 255, "target π", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }); var orb = S("circle", { r: 9, fill: C.teal }, g); TX(g, 468, 180, "friction: −CM⁻¹r dt", { "font-size": 14, fill: C.sub }); TX(g, 468, 200, "drains energy", { "font-size": 13, fill: C.red }); TX(g, 468, 232, "noise N(0, 2(C−B̂)dt)", { "font-size": 14, fill: C.sub }); TX(g, 468, 252, "refills it exactly", { "font-size": 13, fill: C.teal }); S("rect", { x: 640, y: 120, width: 70, height: 260, fill: "#141a21", stroke: C.line, "stroke-width": 1.2 }, g); bar = S("rect", { x: 642, width: 66, fill: C.teal, opacity: 0.75 }, g); TX(g, 675, 108, "H(θ, r)", { "font-size": 15, fill: C.ink, "text-anchor": "middle" }); TX(g, 675, 404, "steady on average", { "font-size": 13, fill: C.teal, "text-anchor": "middle" }); makeCounters(g, [{ x: 200, c: C.teal, label: "Metropolis-Hastings correction steps" }, { x: 480, c: C.blue, label: "extra full-data gradients" }]).set(["0", "0"]); return { update: function (t) { var a = 2 * Math.PI * 3 * t - Math.PI / 2, bh = 90 + 6 * Math.sin(20 * t); orb.setAttribute("cx", (270 + 100 * Math.cos(a)).toFixed(1)); orb.setAttribute("cy", (250 + 100 * Math.sin(a)).toFixed(1)); bar.setAttribute("y", (380 - bh).toFixed(1)); bar.setAttribute("height", bh.toFixed(1)); } } });
  step("Momentum pays on correlated Gaussians: SGHMC decorrelates faster", "Fig. 3: 10M samples, 5 step sizes — lower error at very low autocorrelation time", function (g) { TX(g, 205, 138, "autocorrelation time", { "font-size": 16, fill: C.ink, "text-anchor": "middle" }); TX(g, 205, 160, "shorter bar = faster mixing", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }); S("line", { x1: 100, y1: 380, x2: 310, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g); var b1 = S("rect", { x: 130, width: 50, fill: C.blue }, g), b2 = S("rect", { x: 230, width: 50, fill: C.teal }, g); TX(g, 155, 404, "SGLD", { "font-size": 15, fill: C.blue, "text-anchor": "middle" }); TX(g, 255, 404, "SGHMC", { "font-size": 15, fill: C.teal, "text-anchor": "middle" }); TX(g, 700, 120, "10M samples from the posterior", { "font-size": 15, fill: C.ink, "text-anchor": "middle" }); var ct = Math.cos(0.733), st = Math.sin(0.733), s, i, x0, y0, p, prng; for (s = 0; s < 3; s++) { var sc = [1, 0.66, 0.33][s]; S("ellipse", { cx: 700, cy: 265, rx: 170 * sc, ry: 55 * sc, fill: "none", stroke: C.line, "stroke-width": 1.2, transform: "rotate(42 700 265)" }, g); } prng = mulberry32(501); for (i = 0; i < 45; i++) S("circle", { cx: (700 + (prng() - 0.5) * 70).toFixed(1), cy: (265 + (prng() - 0.5) * 34).toFixed(1), r: 2.2, fill: C.blue, opacity: 0.8 }, g); prng = mulberry32(502); var pts5 = []; for (i = 0; i < 140; i++) { p = 2 * Math.PI * i / 140; x0 = 170 * Math.cos(p); y0 = 55 * Math.sin(p); pts5.push(S("circle", { cx: (700 + x0 * ct - y0 * st + (prng() - 0.5) * 10).toFixed(1), cy: (265 + x0 * st + y0 * ct + (prng() - 0.5) * 10).toFixed(1), r: 2.2, fill: C.teal, opacity: 0.85 }, g)); } legend(g, [{ c: C.teal, label: "SGHMC: fast mixing" }, { c: C.blue, label: "SGLD: slow mixing" }], 440, 500); return { update: function (t) { var h1 = 150 * ease(clamp(t * 1.4, 0, 1)), h2 = 16 * ease(clamp(t * 1.4 - 0.4, 0, 1)), nvis = Math.floor(140 * clamp(t * 1.3, 0, 1)), i; b1.setAttribute("y", (380 - h1).toFixed(1)); b1.setAttribute("height", h1.toFixed(1)); b2.setAttribute("y", (380 - h2).toFixed(1)); b2.setAttribute("height", Math.max(h2, 0.5).toFixed(1)); for (i = 0; i < 140; i++) pts5[i].setAttribute("display", i < nvis ? "inline" : "none"); } } });
  step("Sampling wins on real data: best RMSE on MovieLens, fastest MNIST", "Bayesian PMF 20 factors, 2M samples (Table 1); Bayesian NN on MNIST, 800 iters (Fig. 4)", function (g) { TX(g, 285, 128, "MovieLens RMSE (Table 1)", { "font-size": 16, fill: C.ink, "text-anchor": "middle" }); TX(g, 285, 152, "bars start at 0.838 (zoomed)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }); S("line", { x1: 80, y1: 380, x2: 490, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g); var xs = [100, 200, 300, 400], vs = [0.8538, 0.8539, 0.8412, 0.8411], cs = [C.red, C.orange, C.blue, C.teal], ms = ["SGD", "SGD+mom", "SGLD", "SGHMC"], bars = [], labs = [], i; for (i = 0; i < 4; i++) { bars.push(S("rect", { x: xs[i], width: 64, fill: cs[i] }, g)); labs.push(TX(g, xs[i] + 32, 372, vs[i].toFixed(4), { "font-size": 13, fill: cs[i], "text-anchor": "middle" })); TX(g, xs[i] + 32, 404, ms[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" }); } TX(g, 730, 120, "MNIST test error (Fig. 4)", { "font-size": 15, fill: C.ink, "text-anchor": "middle" }); S("line", { x1: 560, y1: 380, x2: 900, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g); var lnR = S("polyline", { fill: "none", stroke: C.red, "stroke-width": 2.4 }, g), lnT = S("polyline", { fill: "none", stroke: C.teal, "stroke-width": 2.4 }, g); TX(g, 868, 306, "SGD", { "font-size": 14, fill: C.red, "text-anchor": "middle" }); TX(g, 868, 360, "SGHMC", { "font-size": 14, fill: C.teal, "text-anchor": "middle" }); TX(g, 730, 404, "training iterations", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }); makeCounters(g, [{ x: 250, c: C.teal, label: "SGHMC RMSE — best on MovieLens" }, { x: 700, c: C.blue, label: "Metropolis-Hastings steps" }]).set(["0.8411", "0"]); return { update: function (t) { var hf = [(vs[0] - 0.838) * 7000, (vs[1] - 0.838) * 7000, (vs[2] - 0.838) * 7000, (vs[3] - 0.838) * 7000], pr = [], pt = [], n, i2; for (i = 0; i < 4; i++) { n = hf[i] * ease(clamp(t * 1.6 - i * 0.12, 0, 1)); bars[i].setAttribute("y", (380 - n).toFixed(1)); bars[i].setAttribute("height", Math.max(n, 0.5).toFixed(1)); labs[i].setAttribute("y", (380 - n - 8).toFixed(1)); } n = Math.max(2, Math.floor(31 * clamp(t * 1.2, 0, 1))); for (i2 = 0; i2 < n; i2++) { pr.push((560 + i2 * 340 / 30).toFixed(1) + "," + (150 + 185 * Math.pow(i2 / 30, 0.5)).toFixed(1)); pt.push((560 + i2 * 340 / 30).toFixed(1) + "," + (160 + 185 * Math.pow(i2 / 30, 0.42)).toFixed(1)); } lnR.setAttribute("points", pr.join(" ")); lnT.setAttribute("points", pt.join(" ")); } } });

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
TX(svg, 40, 54, "SGHMC: Taming Noisy Hamiltonian Monte Carlo", { "font-size": 33, fill: C.ink });
    TX(svg, 40, 84, "Chen, Fox & Guestrin · UW · ICML 2014 · friction + matched noise make minibatch HMC exact", { "font-size": 16, fill: C.sub });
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
