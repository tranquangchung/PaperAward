/* fedformer-icml2022 — animated explainer for Zhou, Ma, Wen, Wang, Sun & Jin,
 * ICML 2022, "FEDformer: Frequency Enhanced Decomposed Transformer for
 * Long-term Series Forecasting" (arXiv 2201.12740).
 * Scenes: 1 the drift problem; 2 random Fourier modes + Theorem 1;
 * 3 the FEB-f block; 4 FEA-f: N×N vs M×M attention; 5 MOEDecomp trends;
 * 6 headline — 14.8%/22.6% MSE reduction at O(L) cost.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc", gold: "#eab308",
    green: "#4ade80"
  };
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 16 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function fade(t, a, b) { return ease((t - a) / (b - a)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function arrow(g, x1, y1, x2, y2, col) {
    var grp = S("g", { opacity: 0 }, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a - 0.5)) + " " + (y2 - 8 * Math.sin(a - 0.5)) +
         " L" + (x2 - 8 * Math.cos(a + 0.5)) + " " + (y2 - 8 * Math.sin(a + 0.5)) + " Z",
      fill: col || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, lines, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: col || C.line, "stroke-width": 2 }, g);
    var out = [];
    lines.forEach(function (ln, i) {
      out.push(TX(g, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * 20 + 5, ln,
        { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
    });
    return out;
  }
  function curve(g, pts, col, wdt) {
    var d = "M" + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L");
    return S("path", { d: d, fill: "none", stroke: col, "stroke-width": wdt || 3, "stroke-linecap": "round" }, g);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* deterministic pseudo-noise */
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* ---- scene 1: the drift problem ---- */
  step("Vanilla Transformer attention is point-wise: on ETTm1 its forecast loses the dominant frequency mode and drifts in trend",
    "Figure 1: ground truth (green) vs vanilla Transformer output (orange) on a real-world ETTm1 series.",
    function (g) {
      var X0 = 60, X1 = 900, Y0 = 150, Y1 = 400, N = 160;
      var truePts = [], predPts = [];
      for (var i = 0; i < N; i++) {
        var x = X0 + (X1 - X0) * i / (N - 1);
        var tt = i / N;
        // ground truth: strong oscillation + clear downward trend (screen y grows down)
        var yT = 255 + tt * 75 + Math.sin(tt * 22) * 50 + Math.sin(tt * 5.3) * 22 + (rnd(i) - 0.5) * 10;
        // prediction: dominant mode flattened, trend drifts far less
        var yP = 300 + tt * 10 + Math.sin(tt * 22 + 1.9) * 14 + (rnd(i + 999) - 0.5) * 8;
        truePts.push([x, yT]);
        predPts.push([x, yP]);
      }
      var gT = S("g", { opacity: 0 }, g);
      var gP = S("g", { opacity: 0 }, g);
      curve(gT, truePts, C.green, 2.5);
      curve(gP, predPts, C.orange, 2.5);
      var lg = S("g", { opacity: 0 }, g);
      S("line", { x1: 640, y1: 445, x2: 675, y2: 445, stroke: C.green, "stroke-width": 3 }, lg);
      TX(lg, 683, 450, "ground truth", { "font-size": 14, fill: C.ink });
      S("line", { x1: 800, y1: 445, x2: 835, y2: 445, stroke: C.orange, "stroke-width": 3 }, lg);
      TX(lg, 843, 450, "prediction", { "font-size": 14, fill: C.ink });
      var gN = S("g", { opacity: 0 }, g);
      var b1 = box(gN, 120, 118, 340, 34, ["Lost frequency mode (left of Fig. 1)"], C.red);
      var b2 = box(gN, 500, 118, 340, 34, ["Lost trend (right of Fig. 1)"], C.red);
      var gQ = S("g", { opacity: 0 }, g);
      box(gQ, 200, 452, 560, 30, ["Each token sees only its neighbors — global structure never enters attention"], C.line);

      return {
        update: function (t) {
          gT.setAttribute("opacity", fade(t, 0.02, 0.2));
          gP.setAttribute("opacity", fade(t, 0.25, 0.45));
          lg.setAttribute("opacity", fade(t, 0.4, 0.52));
          gN.setAttribute("opacity", fade(t, 0.55, 0.72));
          gQ.setAttribute("opacity", fade(t, 0.78, 0.92));
        }
      };
    });

  /* ---- scene 2: random Fourier modes + Theorem 1 ---- */
  step("One FFT turns the series into N frequency modes; FEDformer keeps M = 64 of them at random — low and high alike",
    "Theorem 1: with s = O(k²/ε²) random modes, the error stays within (1+ε) of the best rank-k approximation.",
    function (g) {
      var X0 = 70, YB = 330, NB = 36, BW = 20, GAP = 5;
      TX(g, 480, 128, "Fourier spectrum of the series — amplitude per mode", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      var bars = [], picked = [];
      var keepIdx = [];
      for (var j = 0; j < 7; j++) keepIdx.push(Math.floor(rnd(j * 3 + 1) * NB));
      for (var i = 0; i < NB; i++) {
        var h = 20 + 190 * Math.exp(-i / 9) * (0.55 + 0.45 * rnd(i)) + 30 * rnd(i + 50);
        var x = X0 + i * (BW + GAP);
        var isKeep = keepIdx.indexOf(i) >= 0;
        var b = S("rect", { x: x, y: YB, width: BW, height: 0, rx: 3, fill: isKeep ? C.teal : C.grey }, g);
        bars.push({ r: b, h: h, keep: isKeep });
        if (isKeep) picked.push(b);
      }
      S("line", { x1: X0 - 10, y1: YB, x2: X0 + NB * (BW + GAP) + 6, y2: YB, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, X0 - 14, YB + 6, "0", { "font-size": 13, "text-anchor": "end", fill: C.dim });
      TX(g, X0 + NB * (BW + GAP), YB + 24, "frequency →", { "font-size": 13, fill: C.dim });
      var gS = S("g", { opacity: 0 }, g);
      box(gS, 90, 372, 380, 58, ["Select: keep M = 64 modes at random", "teal bars = kept · grey = discarded"], C.teal);
      var gT = S("g", { opacity: 0 }, g);
      box(gT, 510, 372, 360, 58, ["Theorem 1: random ⊂ spectrum preserves", "the best rank-k structure (μ = Ω(k/n))"], C.gold);
      var gW = S("g", { opacity: 0 }, g);
      box(gW, 250, 452, 460, 30, ["Fix policy (lowest frequencies only) misses trend & spikes — Figure 6"], C.line);

      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var f = fade(t, 0.03 + i * 0.008, 0.16 + i * 0.008);
            b.r.setAttribute("height", b.h * f);
            b.r.setAttribute("y", YB - b.h * f);
          });
          gS.setAttribute("opacity", fade(t, 0.45, 0.6));
          picked.forEach(function (p, i) {
            p.setAttribute("opacity", 0.35 + 0.65 * fade(t, 0.5 + i * 0.03, 0.62 + i * 0.03));
          });
          gT.setAttribute("opacity", fade(t, 0.7, 0.84));
          gW.setAttribute("opacity", fade(t, 0.85, 0.97));
        }
      };
    });

  /* ---- scene 3: the FEB-f block ---- */
  step("FEB-f: project to queries, transform with FFT, keep M modes, scale by a learned kernel R, pad back, inverse FFT",
    "Eqn (4): FEB-f(q) = ℱ⁻¹(Padding(Q̃ ⊙ R)) — a global sequence mixer at O(L) cost.",
    function (g) {
      var st = [];
      function stage(t0) { var s = S("g", { opacity: 0 }, g); st.push({ s: s, t0: t0 }); return s; }
      box(stage(0.02), 40, 180, 120, 64, ["q", "from MLP"], C.line);
      box(stage(0.12), 200, 180, 110, 64, ["ℱ", "FFT"], C.blue);
      box(stage(0.24), 350, 180, 150, 64, ["Select M modes", "Q̃ ∈ ℂ^(M×D)"], C.teal);
      box(stage(0.36), 545, 180, 150, 64, ["⊙ R", "trainable kernel"], C.purple);
      box(stage(0.48), 740, 180, 110, 64, ["Padding", "back to N"], C.line);
      box(stage(0.6), 880, 180, 60, 64, ["ℱ⁻¹"], C.blue);
      var ar = [];
      ar.push(arrow(g, 162, 212, 196, 212, C.dim));
      ar.push(arrow(g, 312, 212, 346, 212, C.dim));
      ar.push(arrow(g, 502, 212, 541, 212, C.dim));
      ar.push(arrow(g, 697, 212, 736, 212, C.dim));
      ar.push(arrow(g, 852, 212, 876, 212, C.dim));
      var gOut = S("g", { opacity: 0 }, g);
      box(gOut, 700, 300, 220, 44, ["output: mixed series", "global receptive field"], C.teal);
      ar.push(arrow(g, 910, 246, 910, 296, C.teal));
      ar.push(arrow(g, 898, 300, 812, 300, C.teal));
      var gN = S("g", { opacity: 0 }, g);
      box(gN, 120, 380, 720, 56, ["R is random-init and learned; only M ≪ N modes ever carry signal", "the whole layer mixes every time step in one shot"], C.line);

      return {
        update: function (t) {
          st.forEach(function (o) { o.s.setAttribute("opacity", fade(t, o.t0, o.t0 + 0.1)); });
          ar.forEach(function (a, i) { a.setAttribute("opacity", fade(t, 0.08 + i * 0.1, 0.16 + i * 0.1)); });
          gOut.setAttribute("opacity", fade(t, 0.68, 0.8));
          gN.setAttribute("opacity", fade(t, 0.8, 0.94));
        }
      };
    });
  /* ---- scene 4: FEA-f, N×N vs M×M attention ---- */
  step("FEA-f replaces the N×N point-wise attention matrix with an M×M one between selected modes — attention becomes linear",
    "Eqn (7): FEA-f = ℱ⁻¹(Padding(σ(Q̃K̃ᵀ)·Ṽ)) with M = 64 modes regardless of series length.",
    function (g) {
      function grid(ox, n, cell, col, title, sub) {
        var gG = S("g", { opacity: 0 }, g);
        TX(gG, ox + n * cell / 2, 128, title, { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        var dots = [];
        for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
          dots.push(S("rect", { x: ox + j * cell + 1, y: 145 + i * cell + 1, width: cell - 2, height: cell - 2, rx: 2, fill: col, opacity: 0 }, gG));
        }
        TX(gG, ox + n * cell / 2, 145 + n * cell + 28, sub, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        return { gG: gG, dots: dots };
      }
      var A = grid(90, 24, 9, C.red, "Point-wise attention: N×N", "cost O(L²) — every pair of time steps");
      var B = grid(560, 8, 26, C.teal, "FEDformer: M×M modes", "cost O(L) — 64 modes, any length");
      var gN = S("g", { opacity: 0 }, g);
      box(gN, 170, 430, 620, 40, ["24² = 576 cells shrink to 8² = 64 — and M never grows with L"], C.line);

      return {
        update: function (t) {
          A.gG.setAttribute("opacity", fade(t, 0.02, 0.14));
          A.dots.forEach(function (d, i) { d.setAttribute("opacity", 0.25 + 0.6 * fade(t, 0.05 + (i % 24) * 0.004, 0.2 + (i % 24) * 0.004)); });
          B.gG.setAttribute("opacity", fade(t, 0.3, 0.44));
          B.dots.forEach(function (d, i) { d.setAttribute("opacity", 0.3 + 0.7 * fade(t, 0.35 + (i % 8) * 0.012, 0.5 + (i % 8) * 0.012)); });
          gN.setAttribute("opacity", fade(t, 0.68, 0.84));
        }
      };
    });

  /* ---- scene 5: MOEDecomp and trend accumulation ---- */
  step("MOEDecomp: several moving-average experts propose trends; softmax weights mix them — the decoder then accumulates trends layer by layer",
    "Eqn (10): X_trend = Softmax(L(x)) * (F(x)); decoder adds T = T + Σ Wᵢ·Tᵢ each layer (+2.96% avg vs single filter).",
    function (g) {
      var X0 = 70, X1 = 890, N = 120;
      function series(fn) {
        var pts = [];
        for (var i = 0; i < N; i++) pts.push([X0 + (X1 - X0) * i / (N - 1), fn(i / (N - 1))]);
        return pts;
      }
      var base = series(function (u) { return 300 - u * 60 + Math.sin(u * 26) * 34 + (rnd(i0(u)) - 0.5) * 8; });
      function i0(u) { return Math.round(u * N); }
      var ma8 = series(function (u) { return 300 - u * 60; });
      var ma3 = series(function (u) { return 300 - u * 55 + Math.sin(u * 9) * 16; });
      var ma1 = series(function (u) { return 300 - u * 68 + Math.sin(u * 40) * 22; });
      var gB = S("g", { opacity: 0 }, g);
      curve(gB, base, C.sub, 2);
      var gE = [];
      gE.push(curve(g, ma8, C.blue, 2.5));
      gE.push(curve(g, ma3, C.purple, 2.5));
      gE.push(curve(g, ma1, C.orange, 2.5));
      var lg = S("g", { opacity: 0 }, g);
      TX(lg, 90, 130, "raw series", { "font-size": 14, fill: C.sub });
      TX(lg, 240, 130, "expert: wide window", { "font-size": 14, fill: C.blue });
      TX(lg, 470, 130, "expert: medium", { "font-size": 14, fill: C.purple });
      TX(lg, 660, 130, "expert: narrow", { "font-size": 14, fill: C.orange });
      var gW = S("g", { opacity: 0 }, g);
      var w1 = box(gW, 130, 380, 200, 44, ["w₁ = 0.62", "wide"], C.blue);
      var w2 = box(gW, 380, 380, 200, 44, ["w₂ = 0.26", "medium"], C.purple);
      var w3 = box(gW, 630, 380, 200, 44, ["w₃ = 0.12", "narrow"], C.orange);
      var gT = S("g", { opacity: 0 }, g);
      box(gT, 170, 444, 620, 34, ["Softmax(L(x)) picks the mix per input → decoder accumulates T across layers"], C.teal);

      return {
        update: function (t) {
          gB.setAttribute("opacity", fade(t, 0.02, 0.16));
          gE.forEach(function (c, i) { c.setAttribute("opacity", fade(t, 0.18 + i * 0.08, 0.3 + i * 0.08)); });
          lg.setAttribute("opacity", fade(t, 0.18, 0.34));
          gW.setAttribute("opacity", fade(t, 0.5, 0.66));
          gT.setAttribute("opacity", fade(t, 0.72, 0.88));
        }
      };
    });

  /* ---- scene 6: headline results ---- */
  step("Headline: FEDformer cuts MSE 14.8% (multivariate) and 22.6% (univariate) versus Autoformer — at linear cost",
    "Tables 2–3: best on all reported cells; e.g. ETTm2-96 0.203 vs 0.255, Exchange-720 1.195 vs 1.447, ILI-24 3.228 vs 3.483.",
    function (g) {
      var DATA = [
        { name: "ETTm2 (96)", vals: [0.203, 0.204, 0.255] },
        { name: "Exchange (720)", vals: [1.195, 1.090, 1.447] },
        { name: "ILI (24)", vals: [3.228, 2.203, 3.483] }
      ];
      var COLS = [C.teal, C.blue, C.grey];
      var NAMES = ["FEDformer-f", "FEDformer-w", "Autoformer"];
      var G0 = 130, GW = 240, BASE = 380, MAXH = 190;
      var maxV = 3.483;
      TX(g, 480, 122, "MSE — lower is better (square-root height scale; ILI dominates the range)", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 70, y1: BASE, x2: 900, y2: BASE, stroke: C.line, "stroke-width": 2 }, g);
      var bars = [];
      DATA.forEach(function (d, gi) {
        var ox = G0 + gi * GW;
        TX(g, ox, BASE + 26, d.name, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        d.vals.forEach(function (v, bi) {
          var hh = Math.max(8, Math.sqrt(v / maxV) * MAXH);
          var x = ox - 78 + bi * 56;
          var r = S("rect", { x: x, y: BASE, width: 44, height: 0, rx: 4, fill: COLS[bi] }, g);
          var vt = TX(g, x + 22, BASE - 8, "", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
          bars.push({ r: r, vt: vt, h: hh, v: v, gi: gi, bi: bi });
        });
      });
      var lgd = S("g", { opacity: 0 }, g);
      NAMES.forEach(function (n, i) {
        S("rect", { x: 260 + i * 180, y: 424, width: 16, height: 16, rx: 3, fill: COLS[i] }, lgd);
        TX(lgd, 284 + i * 180, 437, n, { "font-size": 15, fill: C.ink });
      });
      var gB = S("g", { opacity: 0 }, g);
      box(gB, 200, 460, 560, 28, ["−14.8% multivariate · −22.6% univariate vs Autoformer · O(L) time & memory"], C.line);

      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var f = fade(t, 0.05 + i * 0.035, 0.25 + i * 0.035);
            b.r.setAttribute("height", b.h * f);
            b.r.setAttribute("y", BASE - b.h * f);
            b.vt.setAttribute("y", BASE - b.h * f - 8);
            b.vt.textContent = b.v.toFixed(3);
            b.vt.setAttribute("opacity", f > 0.85 ? 1 : 0);
          });
          lgd.setAttribute("opacity", fade(t, 0.5, 0.64));
          gB.setAttribute("opacity", fade(t, 0.7, 0.86));
        }
      };
    });

  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "FEDformer — Forecasting in the Frequency Domain", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhou, Ma, Wen, Wang, Sun & Jin — ICML 2022 (arXiv 2201.12740)",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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
