/* PaperAward animation — Spectral Normalization for GANs (ICLR 2018), id: spectralnorm-gan-iclr2018
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    attrs = attrs || {};
    var t = S("text", { x: x, y: y, fill: attrs.fill || "#9aa8b6", "font-size": attrs["font-size"] || 16, "font-weight": attrs["font-weight"] || 400, "text-anchor": attrs["text-anchor"] || "start" }, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t * t * (3 - 2 * t); }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa" };

  var scenes = [];

  function arrow(g, x1, y1, x2, y2, col) {
    col = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var bx = x2 - 10 * dx / len, by = y2 - 10 * dy / len;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col, "stroke-width": 2 }, g);
    var px = -dy / len, py = dx / len;
    S("polygon", { points: x2 + "," + y2 + " " + (bx + 5 * px) + "," + (by + 5 * py) + " " + (bx - 5 * px) + "," + (by - 5 * py), fill: col }, g);
  }

  function box(g, x, y, w, h, label, col, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: col || C.blue, "stroke-width": 1.6 }, g);
    TX(g, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label, { "text-anchor": "middle", fill: col || C.blue, "font-size": fs || 15, "font-weight": 700 });
  }

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.setAttribute("style", "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;");
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    root.appendChild(svg);
    el.appendChild(root); /* attach BEFORE building scenes: getTotalLength needs a rendered element */

    TX(svg, 40, 54, "Spectral Normalization — divide layers by their largest stretch", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Miyato et al., ICLR 2018 — arXiv 1802.05957", { "font-size": 17, fill: C.sub });

    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    scenes = [
      stScene1(svg), stScene2(svg), stScene3(svg), stScene4(svg), stScene5(svg), stScene6(svg)
    ];

    var stl = document.createElement("style");
    stl.textContent = ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;}" +
      ".pwa-ctl button:hover{filter:brightness(1.15);}.pwa-ctl button:active{transform:translateY(1px);}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px;}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff;}.pwa-play{background:#2dd4bf;color:#04231c;}";
    document.head.appendChild(stl);

    var ctl = document.createElement("div");
    ctl.setAttribute("class", "pwa-ctl");
    ctl.setAttribute("style", "display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;");
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;");
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext); ctl.appendChild(capTx); ctl.appendChild(indTx);
    el.appendChild(ctl);

    var n = scenes.length;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, n - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < n; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].footer;
      capTx.textContent = scenes[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + n;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / 2600;
        if (t >= 1 + 500 / 2600) { t = 0; idx = (idx + 1) % n; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + n) % n; t = 0; playing = false; render(); };
    bNext.onclick = function () { idx = (idx + 1) % n; t = 0; playing = false; render(); };
    bPlay.onclick = function () { playing = !playing; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
  }

  function ramp(it, t) {
    var d = it.b - it.a;
    return ease(clamp(d > 0 ? (t - it.a) / d : 1, 0, 1));
  }

  function makeUpdater(items) {
    return function (t) {
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var e = ramp(it, t);
        it.el.setAttribute("opacity", e);
        if (it.draw) it.el.setAttribute("stroke-dashoffset", (1 - e) * it.len);
      }
    };
  }
  function staged(el, a, b) { el.setAttribute("opacity", 0); return { el: el, a: a, b: b }; }
  function grow(el, a, b, hMax, y0) {
    return { el: el, a: a, b: b, grow: true, hMax: hMax, y0: y0 };
  }
  function makeGrower(items) {
    return function (t) {
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var e = ramp(it, t);
        it.el.setAttribute("opacity", e);
        if (it.grow) {
          var h = it.hMax * e;
          it.el.setAttribute("height", Math.max(0.01, h));
          it.el.setAttribute("y", it.y0 - h);
        } else if (it.draw) {
          it.el.setAttribute("stroke-dashoffset", (1 - e) * it.len);
        }
      }
    };
  }
  function drawLine(el, a, b) {
    var len = el.getTotalLength ? el.getTotalLength() : 600;
    el.setAttribute("stroke-dasharray", len);
    el.setAttribute("stroke-dashoffset", len);
    return { el: el, a: a, b: b, draw: true, len: len };
  }

  /* ---- Scene 1: the problem — unstable GAN training ---- */
  function stScene1(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    TX(g, 480, 138, "The problem: a hypersensitive discriminator breaks the game", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink });
    items.push(staged(g.lastChild, 0.0, 0.15));

    var lp = S("g", {}, g);
    S("rect", { x: 70, y: 175, width: 380, height: 230, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, lp);
    TX(lp, 260, 205, "GAN training, unconstrained D", { "text-anchor": "middle", "font-size": 15.5, "font-weight": 700, fill: C.sub });
    var zig = S("path", {
      d: "M95 370 L125 330 L145 355 L170 315 L190 345 L215 300 L235 340 L260 310 L280 350 L305 320 L325 360 L350 385 L380 395 L425 397",
      stroke: C.red, "stroke-width": 2.4, fill: "none"
    }, lp);
    items.push(drawLine(zig, 0.12, 0.42));
    TX(lp, 260, 385, "", { "font-size": 1 });
    var colTx = TX(lp, 355, 372, "oscillates, then collapses", { "font-size": 13.5, fill: C.red });
    items.push(staged(colTx, 0.35, 0.5));
    TX(lp, 100, 392, "iterations", { "font-size": 12.5, fill: C.dim });
    var yTx = TX(lp, 78, 250, "sample quality", { "font-size": 12.5, fill: C.dim });
    yTx.setAttribute("transform", "rotate(-90 78 250)");
    items.push(staged(lp, 0.06, 0.22));

    var rp = S("g", {}, g);
    S("rect", { x: 500, y: 175, width: 400, height: 230, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, rp);
    TX(rp, 700, 205, "why: D amplifies its input", { "text-anchor": "middle", "font-size": 15.5, "font-weight": 700, fill: C.sub });
    S("circle", { cx: 575, cy: 295, r: 26, fill: "none", stroke: C.blue, "stroke-width": 1.8, "stroke-dasharray": "4 4" }, rp);
    S("ellipse", { cx: 760, cy: 295, rx: 105, ry: 62, fill: "none", stroke: C.red, "stroke-width": 2.2 }, rp);
    arrow(rp, 615, 295, 645, 295, C.sub);
    TX(rp, 630, 275, "×3.26", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.red });
    TX(rp, 575, 345, "unit input", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    TX(rp, 760, 375, "stretched output — gradients explode", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    items.push(staged(rp, 0.25, 0.5));

    var bot = TX(g, 480, 448, "Clipping, weight-norm and orthonormal-regularization each fight this badly — or not at all.", { "text-anchor": "middle", "font-size": 16.5, "font-weight": 700, fill: C.ink });
    items.push(staged(bot, 0.6, 0.85));
    return {
      g: g, api: { update: makeUpdater(items) },
      caption: "If one discriminator layer stretches inputs a lot, D's gradient explodes and GAN training oscillates or collapses.",
      footer: "Gradient of a layer scales with its spectral norm σ(W) — Eq. 12: the bigger σ, the bigger the update."
    };
  }

  /* ---- Scene 2: spectral norm = largest stretch ---- */
  function stScene2(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    TX(g, 480, 138, "Spectral norm: the single largest stretch a matrix applies", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink });
    items.push(staged(g.lastChild, 0.0, 0.15));

    var mG = S("g", {}, g);
    TX(mG, 150, 210, "W", { "font-size": 22, "font-weight": 800, fill: C.ink });
    S("rect", { x: 100, y: 225, width: 16, height: 90, fill: "none", stroke: C.sub, "stroke-width": 2 });
    S("rect", { x: 244, y: 225, width: 16, height: 90, fill: "none", stroke: C.sub, "stroke-width": 2 });
    TX(mG, 158, 268, "3", { "font-size": 22, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(mG, 212, 268, "1", { "font-size": 22, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    TX(mG, 158, 308, "0", { "font-size": 22, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    TX(mG, 212, 308, "2", { "font-size": 22, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    TX(mG, 180, 360, "a 2×2 discriminator layer", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
    items.push(staged(mG, 0.06, 0.22));

    var ar = S("path", { d: "M290 270 L380 270", stroke: C.teal, "stroke-width": 3, fill: "none" }, g);
    items.push(drawLine(ar, 0.25, 0.38));
    TX(g, 335, 248, "apply to all unit inputs h", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
    items.push(staged(g.lastChild, 0.3, 0.42));

    var eG = S("g", {}, g);
    S("circle", { cx: 640, cy: 285, r: 42, fill: "none", stroke: C.blue, "stroke-width": 1.6, "stroke-dasharray": "5 5" }, eG);
    S("ellipse", { cx: 640, cy: 285, rx: 137, ry: 77, fill: C.teal, "fill-opacity": 0.14, stroke: C.teal, "stroke-width": 2.2 }, eG);
    TX(eG, 640, 400, "unit circle becomes an ellipse", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
    TX(eG, 800, 250, "major axis 3.257", { "font-size": 15, "font-weight": 700, fill: C.teal });
    TX(eG, 800, 274, "minor axis 1.842", { "font-size": 15, fill: C.sub });
    items.push(staged(eG, 0.4, 0.6));

    var f = TX(g, 480, 448, "σ(W) = max ‖Wh‖₂ / ‖h‖₂  =  3.257   (the largest singular value, Eq. 6)", { "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: C.ink });
    items.push(staged(f, 0.68, 0.9));
    return {
      g: g, api: { update: makeUpdater(items) },
      caption: "σ(W) is the biggest factor by which W can stretch any input — for W = [[3,1],[0,2]] it is 3.257.",
      footer: "Eq. 6: σ(W) = max ‖Wh‖₂ / ‖h‖₂. A layer is 1-Lipschitz exactly when σ(W) ≤ 1."
    };
  }
  /* ---- Scene 3: power iteration ---- */
  function stScene3(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    TX(g, 480, 138, "Computing σ without SVD: power iteration (Eqs. 18–21)", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink });
    items.push(staged(g.lastChild, 0.0, 0.12));

    var alg = S("g", {}, g);
    TX(alg, 110, 195, "v ← Wu / ‖Wu‖₂        u ← Wᵀv / ‖Wᵀv‖₂", { "font-size": 17, "font-weight": 700, fill: C.teal });
    TX(alg, 110, 222, "σ̂ starts at ‖Wu‖₂ and converges to σ — 4 lines of code", { "font-size": 14.5, fill: C.sub });
    items.push(staged(alg, 0.06, 0.2));

    var rounds = [
      ["start, u = (1, 0)", 3.0],
      ["after round 1", 3.2249],
      ["after round 2", 3.2533],
      ["after round 3", 3.2563]
    ];
    var x0 = 120, y0 = 430, hMax = 150, scale = hMax / 3.4;
    var bw = 86, gap = 46;
    var bars = [];
    var baseLine = S("line", { x1: 95, y1: y0, x2: 620, y2: y0, stroke: C.line, "stroke-width": 1.4 }, g);
    items.push(staged(baseLine, 0.14, 0.24));
    var tgt = S("line", { x1: 95, y1: y0 - 3.2566 * scale, x2: 620, y2: y0 - 3.2566 * scale, stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "6 5" }, g);
    items.push(drawLine(tgt, 0.2, 0.34));
    var tgtTx = TX(g, 628, y0 - 3.2566 * scale + 5, "true σ = 3.257", { "font-size": 14, "font-weight": 700, fill: C.orange });
    items.push(staged(tgtTx, 0.24, 0.36));
    for (var i = 0; i < rounds.length; i++) {
      (function (i) {
        var bx = x0 + i * (bw + gap);
        var bh = rounds[i][1] * scale;
        var r = S("rect", { x: bx, y: y0, width: bw, height: 0.01, fill: i === 3 ? C.teal : C.blue, rx: 4 }, g);
        bars.push(grow(r, 0.26 + i * 0.09, 0.44 + i * 0.09, bh, y0));
        var vt = TX(g, bx + bw / 2, y0 - bh - 10, rounds[i][1].toFixed(3), { "text-anchor": "middle", "font-size": 15.5, "font-weight": 700, fill: i === 3 ? C.teal : C.ink, stroke: C.bg, "stroke-width": 4, "paint-order": "stroke" });
        items.push(staged(vt, 0.4 + i * 0.09, 0.52 + i * 0.09));
        var rt = TX(g, bx + bw / 2, y0 + 26, rounds[i][0], { "text-anchor": "middle", "font-size": 13.5, fill: C.dim });
        items.push(staged(rt, 0.4 + i * 0.09, 0.52 + i * 0.09));
      })(i);
    }

    var note = S("g", {}, g);
    TX(note, 660, 178, "In training: recycle the", { "font-size": 15, fill: C.sub });
    TX(note, 660, 200, "previous ũ at every GAN step", { "font-size": 15, fill: C.sub });
    TX(note, 660, 230, "→ one round per update,", { "font-size": 15, "font-weight": 700, fill: C.teal });
    TX(note, 660, 252, "≈110–120% of plain cost", { "font-size": 15, "font-weight": 700, fill: C.teal });
    items.push(staged(note, 0.62, 0.8));
    return {
      g: g, api: { update: makeGrower(bars.concat(items)) },
      caption: "From u = (1, 0): estimates 3.000 → 3.225 → 3.253 → 3.256, already accurate at round 3.",
      footer: "Appendix A: recycle u across GAN updates — cost is 110–120% of a weight-norm baseline."
    };
  }

  /* ---- Scene 4: divide by σ ---- */
  function stScene4(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    TX(g, 480, 138, "The fix: divide every layer by its own σ  (Eq. 8)", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink });
    items.push(staged(g.lastChild, 0.0, 0.12));

    var mG = S("g", {}, g);
    TX(mG, 90, 200, "W̄ = W / 3.257", { "font-size": 18, "font-weight": 700, fill: C.teal });
    TX(mG, 90, 235, "[[0.921, 0.307],", { "font-size": 16, "font-weight": 700, fill: C.ink });
    TX(mG, 90, 260, " [0,      0.614]]", { "font-size": 16, "font-weight": 700, fill: C.ink });
    S("circle", { cx: 205, cy: 350, r: 46, fill: C.teal, "fill-opacity": 0.12, stroke: C.teal, "stroke-width": 2 }, mG);
    TX(mG, 205, 425, "max stretch now exactly 1.0", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
    items.push(staged(mG, 0.1, 0.3));

    var mid = S("path", { d: "M330 300 L390 300", stroke: C.sub, "stroke-width": 2.4, fill: "none" }, g);
    items.push(drawLine(mid, 0.2, 0.32));

    var sp = S("g", {}, g);
    TX(sp, 640, 200, "spectrum after normalizing (cf. Fig. 3)", { "text-anchor": "middle", "font-size": 14.5, fill: C.sub });
    var base = 380;
    S("line", { x1: 430, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1.4 }, sp);
    var heights = [30, 52, 41, 63, 36, 57, 47, 40, 54, 34];
    var specBars = [];
    for (var i = 0; i < heights.length; i++) {
      var bx = 452 + i * 42;
      var r = S("rect", { x: bx, y: base, width: 26, height: 0.01, fill: C.teal, rx: 3 }, sp);
      specBars.push(grow(r, 0.3 + i * 0.03, 0.5 + i * 0.03, heights[i], base));
    }
    TX(sp, 655, 408, "no single direction dominates — shape preserved", { "text-anchor": "middle", "font-size": 13.5, fill: C.dim });
    items.push(staged(sp, 0.28, 0.4));

    var cmp = S("g", {}, g);
    S("line", { x1: 430, y1: 292, x2: 560, y2: 292, stroke: C.red, "stroke-width": 2.4 }, cmp);
    TX(cmp, 572, 297, "weight-norm: Σσₜ² = d_o pushes one σ₁ = √d_o, rest collapse (Eq. 13)", { "font-size": 13.5, fill: C.red });
    items.push(staged(cmp, 0.55, 0.72));

    var f = TX(g, 480, 460, "‖f‖_Lip ≤ σ(Wᴸ) · … · σ(W¹) ≤ 1  (Eq. 7) — every layer 1-Lipschitz, composition too", { "text-anchor": "middle", "font-size": 16.5, "font-weight": 700, fill: C.ink });
    items.push(staged(f, 0.78, 0.95));
    return {
      g: g, api: { update: makeGrower(specBars.concat(items)) },
      caption: "W̄ = W/σ makes the layer 1-Lipschitz while leaving smaller directions free — unlike weight-norm's rank collapse.",
      footer: "Eq. 8: W_SN = W/σ(W). Gradient Eq. 12 subtracts λu₁v₁ᵀ — a gentle correction, not a norm penalty."
    };
  }
  /* ---- Scene 5: stability on ImageNet ---- */
  function stScene5(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    TX(g, 480, 138, "Stable D ⇒ training that keeps improving (ImageNet, Fig. 5 & 7)", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink });
    items.push(staged(g.lastChild, 0.0, 0.12));

    var x1 = 120, x2 = 880, base = 420, top = 180;
    S("line", { x1: x1, y1: base, x2: x2, y2: base, stroke: C.line, "stroke-width": 1.6 }, g);
    S("line", { x1: x1, y1: base, x2: x1, y2: top, stroke: C.line, "stroke-width": 1.6 }, g);
    TX(g, 500, 448, "training iterations", { "text-anchor": "middle", "font-size": 13.5, fill: C.dim });
    var yTx = TX(g, 92, 300, "IS score", { "font-size": 13.5, fill: C.dim });
    yTx.setAttribute("transform", "rotate(-90 92 300)");
    items.push(staged(g.lastChild, 0.06, 0.16));

    var cRed = S("path", { d: "M120 350 C 190 320 250 305 310 315 C 360 325 380 370 400 400 L 430 412 L 880 414", stroke: C.red, "stroke-width": 2.6, fill: "none" }, g);
    items.push(drawLine(cRed, 0.14, 0.4));
    var tRed = TX(g, 560, 398, "no norm + layer-norm: collapses", { "font-size": 14, "font-weight": 700, fill: C.red });
    items.push(staged(tRed, 0.34, 0.48));

    var cOrg = S("path", { d: "M120 360 C 200 320 280 285 360 262 C 420 246 520 242 880 240", stroke: C.orange, "stroke-width": 2.6, fill: "none" }, g);
    items.push(drawLine(cOrg, 0.3, 0.56));
    var tOrg = TX(g, 330, 230, "orthonormal reg.: plateaus ≈ 20K iters", { "font-size": 14, "font-weight": 700, fill: C.orange });
    items.push(staged(tOrg, 0.5, 0.62));

    var cTeal = S("path", { d: "M120 380 C 240 330 420 275 600 232 C 700 210 790 198 880 192", stroke: C.teal, "stroke-width": 2.8, fill: "none" }, g);
    items.push(drawLine(cTeal, 0.46, 0.74));
    var tTeal = TX(g, 640, 176, "SN-GAN: keeps rising — IS 21.1 ± 0.35", { "font-size": 14.5, "font-weight": 700, fill: C.teal });
    items.push(staged(tTeal, 0.68, 0.82));

    var f = TX(g, 480, 478, "Same architecture, same budget — SN is the only curve that never stalls.", { "text-anchor": "middle", "font-size": 15.5, fill: C.sub });
    items.push(staged(f, 0.84, 0.97));
    return {
      g: g, api: { update: makeUpdater(items) },
      caption: "On ImageNet the unconstrained GAN collapses, the orthonormal regularizer plateaus, SN-GAN keeps improving.",
      footer: "Figs. 5–7: orthonormal reg. stalls after ~20K updates; SN-GAN reaches IS 21.1 ± 0.35 with best intra MS-SSIM 0.101."
    };
  }

  /* ---- Scene 6: headline — Table 2 ---- */
  function stScene6(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    TX(g, 480, 138, "Headline: best GAN samples on CIFAR-10 and STL-10 (Table 2)", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink });
    items.push(staged(g.lastChild, 0.0, 0.12));

    var data = [
      ["Weight clip", 6.41, C.red],
      ["WGAN-GP", 6.68, C.blue],
      ["Layer norm", 7.19, C.blue],
      ["Ortho. reg.", 7.40, C.blue],
      ["SN-GAN", 7.42, C.teal],
      ["Real data", 11.24, C.dim]
    ];
    var base = 420, hMax = 220, scale = hMax / 12.0;
    var x0 = 118, bw = 74, gap = 28;
    var bars = [];
    S("line", { x1: 100, y1: base, x2: 712, y2: base, stroke: C.line, "stroke-width": 1.6 }, g);
    for (var i = 0; i < data.length; i++) {
      (function (i) {
        var bx = x0 + i * (bw + gap);
        var bh = data[i][1] * scale;
        var r = S("rect", { x: bx, y: base, width: bw, height: 0.01, fill: data[i][2], rx: 4 }, g);
        bars.push(grow(r, 0.1 + i * 0.08, 0.34 + i * 0.08, bh, base));
        var vt = TX(g, bx + bw / 2, base - bh - 10, data[i][1].toFixed(2), { "text-anchor": "middle", "font-size": 15.5, "font-weight": 700, fill: data[i][2] === C.dim ? C.sub : C.ink });
        items.push(staged(vt, 0.26 + i * 0.08, 0.42 + i * 0.08));
        var rt = TX(g, bx + bw / 2, base + 26, data[i][0], { "text-anchor": "middle", "font-size": 13.5, fill: data[i][2] === C.teal ? C.teal : C.dim });
        if (data[i][2] === C.teal) rt.setAttribute("font-weight", 700);
        items.push(staged(rt, 0.26 + i * 0.08, 0.42 + i * 0.08));
      })(i);
    }
    var side = S("g", {}, g);
    S("rect", { x: 726, y: 190, width: 192, height: 210, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.6 }, side);
    TX(side, 825, 222, "with ResNet-55", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(side, 825, 250, "+ hinge loss", { "text-anchor": "middle", "font-size": 13.5, fill: C.sub });
    TX(side, 825, 288, "CIFAR-10  8.22", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.teal });
    TX(side, 825, 310, "± 0.05", { "text-anchor": "middle", "font-size": 12.5, fill: C.dim });
    TX(side, 825, 344, "STL-10  9.10", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.teal });
    TX(side, 825, 366, "± 0.04", { "text-anchor": "middle", "font-size": 12.5, fill: C.dim });
    items.push(staged(side, 0.6, 0.8));

    var f = TX(g, 480, 480, "Inception Score (CIFAR-10) — SN-GAN beats every 2018 GAN; one line of code, ~10–20% overhead.", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink });
    items.push(staged(f, 0.84, 0.97));
    return {
      g: g, api: { update: makeGrower(bars.concat(items)) },
      caption: "IS 7.42 on CIFAR-10 and 9.10 on STL-10 (ResNet-55) — the best scores of any GAN at the time.",
      footer: "Table 2: SN-GAN vs clipping / WGAN-GP / layer-norm / orthonormal-reg on CIFAR-10 and STL-10."
    };
  }

  window.PaperAnim = { mount: mount };
})();