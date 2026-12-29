/* Variational Inference with Normalizing Flows (ICML 2015) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/normalizing-flows-icml2015.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc"
  };

  /* ---------- the planar flow machinery (paper eqs. 10-12) ---------- */
  /* f(z) = z + u * tanh(w^T z + b);  log|det J| = ln|1 + u^T psi|, psi = h'(w^T z+b) w */
  function planar(z, m, amt) {
    var a = m.w[0] * z[0] + m.w[1] * z[1] + m.b;
    var h = Math.tanh(a);
    var hp = 1 - h * h;
    var psi = [hp * m.w[0], hp * m.w[1]];
    var ud = [m.u[0] * amt, m.u[1] * amt];
    return {
      z: [z[0] + ud[0] * h, z[1] + ud[1] * h],
      logdet: amt > 0 ? Math.log(Math.abs(1 + (ud[0] * psi[0] + ud[1] * psi[1]))) : 0
    };
  }
  /* four maps composing a K=4 flow (illustrative parameters, b = 0) */
  var MAPS = [
    { u: [1, -0.5], w: [1, 1], b: 0 },
    { u: [0.7, 0.7], w: [1, -1], b: 0 },
    { u: [-0.8, 1], w: [0.6, 1.4], b: 0 },
    { u: [0.5, -0.9], w: [1.3, 0.4], b: 0 }
  ];
  /* screen mapping for the 2-D planes: z in ~[-2,2]^2 -> pixels */
  var CX = 480, CY = 262, SC = 74;
  function px(z) { return [CX + SC * z[0], CY - SC * z[1]]; }

  function gridPoints() {
    var pts = [], i, j;
    for (i = -2; i <= 2; i++)
      for (j = -2; j <= 2; j++) pts.push([i * 0.8, j * 0.8]);
    return pts;
  }
  function drawGrid(g, pts, color, r) {
    var out = [], i;
    for (i = 0; i < pts.length; i++) {
      var p = px(pts[i]);
      out.push(S("circle", { cx: p[0], cy: p[1], r: r || 4, fill: color }, g));
    }
    return out;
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

  /* ============ scene 1 — a Gaussian cannot cover a multimodal posterior ============ */
  step("The true posterior p(z|x) can have several modes — one Gaussian blob q(z) cannot cover them.",
    "Variational inference fits q(z|x) to p(z|x); with a diagonal Gaussian the KL gap stays large when the truth is multimodal.",
    function (g) {
      S("line", { x1: 120, y1: 262, x2: 840, y2: 262, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: 480, y1: 120, x2: 480, y2: 404, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 848, 268, "z₁", { "font-size": 16, fill: C.dim });
      TX(g, 470, 112, "z₂", { "font-size": 16, fill: C.dim, "text-anchor": "end" });
      /* true posterior: two blobs */
      S("ellipse", { cx: 380, cy: 205, rx: 95, ry: 48, fill: C.teal, opacity: 0.22, transform: "rotate(-24 380 205)" }, g);
      S("ellipse", { cx: 585, cy: 320, rx: 95, ry: 48, fill: C.teal, opacity: 0.22, transform: "rotate(-24 585 320)" }, g);
      TX(g, 300, 158, "true posterior p(z|x) — two modes", { "font-size": 16, fill: C.teal });
      /* fitted Gaussian, dashed */
      var q = S("ellipse", { cx: 480, cy: 262, rx: 210, ry: 120, fill: "none", stroke: C.orange, "stroke-width": 2.5, "stroke-dasharray": "7 6", opacity: 0 }, g);
      var qt = TX(g, 480, 118, "fitted q(z) — one blob", { "font-size": 16, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var kl = TX(g, 480, 396, "KL(q ‖ p) stays large: q smears mass between the modes", { "font-size": 16, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "modes in the truth" },
        { x: 480, c: C.orange, label: "modes a Gaussian q can hold" },
        { x: 760, c: C.red, label: "fix" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          q.setAttribute("opacity", e);
          qt.setAttribute("opacity", e);
          kl.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          ctr.set(["2", "1", "a flow"]);
        }
      };
    });

  /* ============ scene 2 — one planar map bends the plane ============ */
  step("One planar map: f(z) = z + u·tanh(w·z + b). Toy numbers: w=(1,1), b=0, u=(1,−0.5).",
    "Each point slides along u by tanh(w·z+b) — invertible, smooth, and cheap.",
    function (g) {
      TX(g, 40, 130, "f(z) = z + u · h(w·z + b),   h = tanh", { "font-size": 19, fill: C.ink });
      TX(g, 40, 158, "the point z=(0.5, 0.5) goes to f(z) = (1.26, 0.12):  w·z+b = 1,  tanh(1) = 0.76", { "font-size": 16, fill: C.sub });
      var pts = gridPoints(), i;
      var orig = drawGrid(g, pts, C.dim, 3.5);
      var moved = drawGrid(g, pts.map(function (p) { return p.slice(); }), C.teal, 4.5);
      var toy0 = px([0.5, 0.5]);
      var toyR = S("circle", { cx: toy0[0], cy: toy0[1], r: 7, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
      var arrow = S("path", { d: "", stroke: C.red, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      var toyT = TX(g, 0, 0, "f(z) = (1.26, 0.12)", { "font-size": 16, fill: C.red, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "w·z + b at the toy point" },
        { x: 480, c: C.teal, label: "tanh(w·z + b)" },
        { x: 780, c: C.blue, label: "u = (1, −0.5)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < pts.length; i++) {
            var r = planar(pts[i], MAPS[0], e);
            var p = px(r.z);
            moved[i].setAttribute("cx", p[0]);
            moved[i].setAttribute("cy", p[1]);
          }
          var rz = planar([0.5, 0.5], MAPS[0], e).z;
          var p2 = px(rz);
          arrow.setAttribute("d", "M" + toy0[0] + " " + toy0[1] + " L" + p2[0].toFixed(1) + " " + p2[1].toFixed(1));
          arrow.setAttribute("opacity", e);
          toyT.setAttribute("x", p2[0] + 12);
          toyT.setAttribute("y", p2[1] + 22);
          toyT.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          toyR.setAttribute("opacity", 1 - 0.7 * e);
          ctr.set(["1", (Math.tanh(e)).toFixed(2), "(1, −0.5)"]);
        }
      };
    });

  /* ============ scene 3 — the log-det is O(D), not O(D³) ============ */
  step("Tracking volume costs one rank-one determinant: ln|det(I + u ⊗ ψ)| = ln|1 + u·ψ|.",
    "Matrix determinant lemma turns an O(D³) log-det into O(D) — with D = 40 latent vars in the paper.",
    function (g) {
      TX(g, 40, 130, "J = I + u ⊗ ψ   (rank one)   ⇒   ln|det J| = ln|1 + u·ψ|", { "font-size": 19, fill: C.ink });
      var lines = [
        { y: 180, s: "ψ = h′(w·z+b) · w = 0.42 · (1, 1) = (0.42, 0.42)", c: C.sub },
        { y: 216, s: "u·ψ = 1·0.42 + (−0.5)·0.42 = 0.21", c: C.sub },
        { y: 252, s: "ln|1 + u·ψ| = ln 1.21 ≈ 0.19   per map, per point", c: C.teal }
      ];
      var txs = [], i;
      for (i = 0; i < lines.length; i++)
        txs.push(TX(g, 60, lines[i].y, lines[i].s, { "font-size": 18, fill: lines[i].c, opacity: 0 }));
      S("line", { x1: 60, y1: 292, x2: 900, y2: 292, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 60, 330, "Sum over K maps:  ln q_K(z_K) = ln q_0(z_0) − Σ_k ln|det ∂f_k/∂z_{k−1}|", { "font-size": 18, fill: C.ink });
      TX(g, 60, 366, "Cost per training step: O(LN²) inference network + O(KD) flow bookkeeping.", { "font-size": 16, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "naive log-det per map" },
        { x: 500, c: C.teal, label: "planar-flow log-det" },
        { x: 790, c: C.orange, label: "latent dim D (MNIST runs)" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < txs.length; i++)
            txs[i].setAttribute("opacity", clamp(ease(t) * 3 - i, 0, 1));
          ctr.set(["O(D³)", "O(D)", "40"]);
        }
      };
    });
  /* ============ scene 4 — compose K maps ============ */
  step("Stack the maps: q_K is the Gaussian pushed through K invertible flows — complexity you choose at run time.",
    "Flow length K is a knob: MNIST results use K = 10, 20, 40, 80 maps.",
    function (g) {
      var pts = gridPoints(), i;
      drawGrid(g, pts, C.dim, 3);
      var moved = drawGrid(g, pts.map(function (p) { return p.slice(); }), C.teal, 4.5);
      var lab = TX(g, 40, 130, "", { "font-size": 19, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "maps applied" },
        { x: 500, c: C.orange, label: "flow length K (MNIST)" },
        { x: 790, c: C.blue, label: "posterior family" }
      ]);
      function applyAll(z, k, amt) {
        var cur = z.slice(), j, r;
        for (j = 0; j < k; j++) { r = planar(cur, MAPS[j], amt); cur = r.z; }
        return cur;
      }
      return {
        update: function (t) {
          var e = ease(t);
          var k = Math.min(4, Math.floor(e * 5));
          var frac = clamp(e * 5 - k, 0, 1);
          for (i = 0; i < pts.length; i++) {
            var p = px(applyAll(pts[i], k, frac));
            moved[i].setAttribute("cx", p[0]);
            moved[i].setAttribute("cy", p[1]);
          }
          lab.textContent = k === 0
            ? "Start: a diagonal Gaussian q₀(z) — one round blob"
            : "After map " + k + ": the blob is stretched, sheared, split — still invertible";
          ctr.set([String(k), "up to 80", k === 0 ? "Gaussian" : "flow"]);
        }
      };
    });

  /* ============ scene 5 — training: annealed one-sample free energy ============ */
  step("Training minimizes the annealed free energy with one Monte-Carlo sample per data point.",
    "β_t = min(1, 0.01 + t/10000): start likelihood-driven, ramp the KL term up — RMSprop, lr 1e-5, momentum 0.9.",
    function (g) {
      /* beta curve: t from 0 to 120k on x axis */
      var x0 = 60, x1 = 560, y0 = 340, y1 = 160;
      S("line", { x1: x0, y1: y0, x2: x1 + 20, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y1 - 20, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, x1 + 26, y0 + 5, "t", { "font-size": 16, fill: C.dim });
      TX(g, x0 - 34, y1 - 8, "β_t", { "font-size": 16, fill: C.dim });
      TX(g, x0, y0 + 24, "0", { "font-size": 14, fill: C.dim });
      TX(g, x0 + (99000 / 120000) * (x1 - x0) - 24, y0 + 24, "99k", { "font-size": 14, fill: C.dim });
      TX(g, x0 - 30, y1 + 6, "1", { "font-size": 14, fill: C.dim });
      var d = "", i2, tv, bv, X, Y;
      for (i2 = 0; i2 <= 120; i2++) {
        tv = i2 * 1000;
        bv = Math.min(1, 0.01 + tv / 10000);
        X = x0 + (tv / 120000) * (x1 - x0);
        Y = y0 - bv * (y0 - y1);
        d += (i2 === 0 ? "M" : "L") + X.toFixed(1) + " " + Y.toFixed(1);
      }
      var curve = S("path", { d: d, fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      var clen = curve.getTotalLength();
      curve.setAttribute("stroke-dasharray", clen);
      var dot = S("circle", { cx: x0, cy: y0 - 0.01 * (y0 - y1), r: 6, fill: C.orange }, g);
      TX(g, 600, 180, "β_t = min(1, 0.01 + t/10000)", { "font-size": 19, fill: C.ink });
      TX(g, 600, 214, "F(x) = E_q[ ln q(z|x) − log p(x,z) ]", { "font-size": 18, fill: C.sub });
      TX(g, 600, 244, "weighted by β_t on the KL part;", { "font-size": 16, fill: C.dim });
      TX(g, 600, 268, "one sample, stochastic backpropagation.", { "font-size": 16, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "β_t now" },
        { x: 500, c: C.teal, label: "KL samples per data point" },
        { x: 790, c: C.blue, label: "updates (MNIST)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          curve.setAttribute("stroke-dashoffset", clen * (1 - e));
          var tv = e * 120000;
          var bv = Math.min(1, 0.01 + tv / 10000);
          dot.setAttribute("cx", x0 + (tv / 120000) * (x1 - x0));
          dot.setAttribute("cy", y0 - bv * (y0 - y1));
          ctr.set([bv.toFixed(2), "1", fmtUpdates(Math.round(e * 500000))]);
        }
      };
      function fmtUpdates(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
    });

  /* ============ scene 6 — headline result: MNIST test −ln p(x) ============ */
  step("Headline result — binarized MNIST, −ln p(x) on test (nats, lower is better):",
    "Table 2: DLGM 89.9 → NF K=80 85.1. Longer flows keep improving; NICE (volume-preserving) plateaus.",
    function (g) {
      var bars = [
        { lab: "DLGM\n(Gaussian)", v: 89.9, c: C.dim },
        { lab: "NF\nK=10", v: 87.5, c: C.blue },
        { lab: "NF\nK=20", v: 86.5, c: C.blue },
        { lab: "NF\nK=40", v: 85.7, c: C.blue },
        { lab: "NF\nK=80", v: 85.1, c: C.teal },
        { lab: "NICE\nK=80", v: 87.2, c: C.purple }
      ];
      var base = 380, maxH = 220, vMin = 84, vMax = 90.5;
      var rectEls = [], valEls = [], i3;
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      for (i3 = 0; i3 < bars.length; i3++) {
        var bx = 100 + i3 * 135, bw = 78;
        rectEls.push(S("rect", { x: bx, y: base, width: bw, height: 0, rx: 4, fill: bars[i3].c }, g));
        valEls.push(TX(g, bx + bw / 2, base - 10, "", { "font-size": 20, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        var parts = bars[i3].lab.split("\n");
        TX(g, bx + bw / 2, base + 26, parts[0], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        TX(g, bx + bw / 2, base + 46, parts[1], { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 60, 140, "−ln p(x), test set — averaged over 100 seeds", { "font-size": 18, fill: C.sub });
      TX(g, 480, 462, "NF K=80 beats the Gaussian posterior by 4.8 nats; volume-preserving NICE plateaus.",
        { "font-size": 17, fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < bars.length; i++) {
            var on = clamp(e * bars.length * 1.15 - i, 0, 1);
            var h = ((bars[i].v - vMin) / (vMax - vMin)) * maxH * on;
            rectEls[i].setAttribute("height", h);
            rectEls[i].setAttribute("y", base - h);
            valEls[i].setAttribute("y", base - h - 10);
            valEls[i].setAttribute("opacity", on > 0.6 ? 1 : 0);
            valEls[i].textContent = bars[i].v.toFixed(1);
          }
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
    TX(svg, 40, 54, "Normalizing flows bend a Gaussian into any posterior", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Push a simple q₀ through K cheap invertible maps; track log-det-Jacobians; train with one annealed sample.",
      { "font-size": 15, fill: C.sub });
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