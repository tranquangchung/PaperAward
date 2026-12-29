// Image Denoising and Inpainting with Deep Neural Networks (Xie, Xu, Chen — NeurIPS 2012).
// Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
// Usage: PaperAnim.mount(document.getElementById("stage"))
// Optional: append ?step=N to the page URL to jump to scene N (1-indexed).
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) { var n = document.createElementNS(NS, tag); if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function TX(parent, x, y, str, attrs) { var a = { x: x, y: y, fill: C.sub, "font-size": 16 }; if (attrs) for (var k in attrs) a[k] = attrs[k]; var n = S("text", a, parent); n.textContent = str; return n; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa" };
  var TITLE = "Denoise & inpaint with deep neural networks";
  var SUBTITLE = "Xie, Xu, Chen (NeurIPS 2012): a stack of sparse denoising autoencoders learns noisy patch → clean patch.";
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  // deterministic pseudo-random for pixel noise
  function pr(i) { var s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function gray(v) { var q = clamp(Math.round(v), 0, 255); return "rgb(" + q + "," + q + "," + q + ")"; }

  // draw an n×n patch of cells; cellFn(i, j) → fill color (null = skip)
  function patchGrid(g, x, y, n, cell, cellFn) {
    var out = [];
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
      var col = cellFn(i, j);
      if (col === null) continue;
      out.push(S("rect", { x: x + j * cell, y: y + i * cell, width: cell - 0.5, height: cell - 0.5, fill: col }, g));
    }
    return out;
  }
  // clean "image": smooth diagonal gradient
  function cleanCell(i, j, n) { return gray(60 + 150 * ((i + j) / (2 * n))); }
  // noisy: gradient + heavy noise
  function noisyCell(i, j, n, seed) { return gray(60 + 150 * ((i + j) / (2 * n)) + (pr(i * 31 + j * 7 + seed) - 0.5) * 210); }
  // stamped text: some rows whitish regardless of gradient
  function textCell(i, j, n) { return (i === 2 || i === 3 || (i === 4 && j % 3 !== 2)) ? "#f5f5f5" : null; }

  // ── Scene 1 — One recipe for any damage ────────────────────────────────────
  step("Any damage is a corruption η(x): Gaussian noise or superimposed text. The network must invert it — blind, no mask.",
    "Unified objective: f* = argmin_f E_y ‖f(η(y)) − y‖²₂  (Section 2).",
    function (g) {
      var n = 9, cell = 20, py = 190;
      TX(g, 480, 128, "y  (clean image / patch)", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var cellsA = patchGrid(g, 150, py, n, cell, function (i, j) { return cleanCell(i, j, n); });
      var eta = TX(g, 360, py + 92, "η = σ-25 Gaussian  ·  text stamp 18–36 px", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var arr = S("path", { d: "M240," + (py + 90) + " L 480," + (py + 90), stroke: C.orange, "stroke-width": 2.5, fill: "none", "marker-end": "none" }, g);
      TX(g, 620, 128, "x = η(y)  (what the model sees)", { "font-size": 17, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      var cellsB = patchGrid(g, 530, py, n, cell, function (i, j) { var t = textCell(i, j, n); return t ? t : noisyCell(i, j, n, 11); });
      var f = S("rect", { x: 300, y: 420, width: 360, height: 52, rx: 10, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, g);
      var ft = TX(g, 480, 452, "f : noisy patch → clean patch   (learned, blind)", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var noMask = TX(g, 480, 500, "no mask is given — even inpainting is done by the same net", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        var pA = ease(clamp(t / 0.18, 0, 1));
        cellsA.forEach(function (r, i) { r.setAttribute("opacity", ease(clamp((t - (i % 9) * 0.008) / 0.15, 0, 1))); });
        arr.setAttribute("opacity", ease(clamp((t - 0.18) / 0.15, 0, 1)));
        eta.setAttribute("opacity", ease(clamp((t - 0.2) / 0.15, 0, 1)));
        cellsB.forEach(function (r, i) { r.setAttribute("opacity", ease(clamp((t - 0.3 - (i % 9) * 0.008) / 0.15, 0, 1))); });
        var pF = ease(clamp((t - 0.62) / 0.18, 0, 1));
        f.setAttribute("opacity", pF); ft.setAttribute("opacity", pF);
        noMask.setAttribute("opacity", ease(clamp((t - 0.78) / 0.15, 0, 1)));
      } };
    });

  // ── Scene 2 — One sparse denoising autoencoder ─────────────────────────────
  step("One DA: encoder compresses the noisy patch, decoder rebuilds the clean one, sparsity keeps codes quiet.",
    "Pretraining loss L1 = mean ½‖y − ŷ(x)‖²₂ + β·KL(ρ̂‖ρ) + (λ/2)(‖W‖²F + ‖W′‖²F), trained with L-BFGS.",
    function (g) {
      var by = 250, bh = 96;
      var boxes = [
        { x: 60, w: 150, t: "x", s: "noisy patch", col: C.red },
        { x: 270, w: 150, t: "h(x) = σ(Wx+b)", s: "hidden code", col: C.blue },
        { x: 480, w: 150, t: "ŷ(x) = σ(W′h+b′)", s: "reconstruction", col: C.teal },
        { x: 690, w: 150, t: "y", s: "clean patch", col: C.teal }
      ];
      var bs = boxes.map(function (b) {
        var r = S("rect", { x: b.x, y: by, width: b.w, height: bh, rx: 10, fill: "#131a22", stroke: b.col, "stroke-width": 2 }, g);
        var t1 = TX(g, b.x + b.w / 2, by + 38, b.t, { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
        var t2 = TX(g, b.x + b.w / 2, by + 66, b.s, { "font-size": 13.5, fill: b.col, "text-anchor": "middle" });
        return { r: r, t1: t1, t2: t2 };
      });
      var arrows = [];
      for (var i = 0; i < 3; i++) arrows.push(S("path", { d: "M" + (212 + i * 210) + "," + (by + bh / 2) + " L " + (268 + i * 210) + "," + (by + bh / 2), stroke: C.line, "stroke-width": 2.5 }, g));
      var err = S("path", { d: "M765," + (by + bh + 8) + " C 765,398 345,398 345," + (by + bh + 8), stroke: C.red, "stroke-width": 2, fill: "none", "stroke-dasharray": "6 5" }, g);
      var errT = TX(g, 555, 391, "loss L1 pushes ŷ(x) back toward y", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle", stroke: C.bg, "stroke-width": 4, "paint-order": "stroke" });
      var lp = S("rect", { x: 180, y: 414, width: 600, height: 46, rx: 10, fill: "#131a22", stroke: C.line }, g);
      var lt = TX(g, 480, 444, "½‖y−ŷ‖²₂  +  β·KL(ρ̂‖ρ)  +  (λ/2)(‖W‖²F+‖W′‖²F)", { "font-size": 16.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var lh = TX(g, 480, 484, "β = 10⁻²   ·   λ = 10⁻⁴   ·   target activity ρ = 0.05   ·   hidden = 5× input dim", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        bs.forEach(function (o, i) { var p = ease(clamp((t - 0.04 - i * 0.1) / 0.16, 0, 1)); o.r.setAttribute("opacity", p); o.t1.setAttribute("opacity", p); o.t2.setAttribute("opacity", p); });
        arrows.forEach(function (a, i) { a.setAttribute("opacity", ease(clamp((t - 0.16 - i * 0.1) / 0.12, 0, 1))); });
        var pE = ease(clamp((t - 0.55) / 0.15, 0, 1));
        err.setAttribute("opacity", pE); errT.setAttribute("opacity", pE);
        var pL = ease(clamp((t - 0.72) / 0.16, 0, 1));
        lp.setAttribute("opacity", pL); lt.setAttribute("opacity", pL); lh.setAttribute("opacity", ease(clamp((t - 0.82) / 0.14, 0, 1)));
      } };
    });

  // ── Scene 3 — The layer-carrying trick ─────────────────────────────────────
  step("The new trick: after training layer 1, feed BOTH h(x) and h(y) into layer 2 — the real noisy activations, not resynthesized noise.",
    "η(h(y)) is ill-defined — h(y) lives in a different space. Carrying h(x) keeps the true noise fingerprint.",
    function (g) {
      var l1 = S("rect", { x: 80, y: 250, width: 220, height: 120, rx: 12, fill: "#131a22", stroke: C.blue, "stroke-width": 2 }, g);
      var l1t = TX(g, 190, 296, "Sparse DA #1", { "font-size": 18, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var l1s = TX(g, 190, 326, "trained on (x, y)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var l2 = S("rect", { x: 640, y: 250, width: 220, height: 120, rx: 12, fill: "#131a22", stroke: C.purple, "stroke-width": 2 }, g);
      var l2t = TX(g, 750, 296, "Sparse DA #2", { "font-size": 18, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var l2s = TX(g, 750, 326, "trained on carried pairs", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var aN = S("path", { d: "M300,282 C 420,240 540,240 640,282", stroke: C.red, "stroke-width": 2.5, fill: "none" }, g);
      var aC = S("path", { d: "M300,338 C 420,380 540,380 640,338", stroke: C.teal, "stroke-width": 2.5, fill: "none" }, g);
      var tN = TX(g, 470, 238, "h(x)  noisy activations", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      var tC = TX(g, 470, 396, "h(y)  clean activations", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var old = S("path", { d: "M300,310 L 640,310", stroke: C.dim, "stroke-width": 2, fill: "none", "stroke-dasharray": "5 6" }, g);
      var oldT = TX(g, 470, 300, "old: re-corrupt η(h(y))  ✗ different space", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", stroke: C.bg, "stroke-width": 4, "paint-order": "stroke" });
      var kT = TX(g, 470, 470, "repeat K = 2 layers  →  features adapt to the ACTUAL noise", { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      return { update: function (t) {
        var p1 = ease(clamp(t / 0.16, 0, 1));
        l1.setAttribute("opacity", p1); l1t.setAttribute("opacity", p1); l1s.setAttribute("opacity", p1);
        var pN = ease(clamp((t - 0.16) / 0.16, 0, 1)); aN.setAttribute("opacity", pN); tN.setAttribute("opacity", pN);
        var pC = ease(clamp((t - 0.26) / 0.16, 0, 1)); aC.setAttribute("opacity", pC); tC.setAttribute("opacity", pC);
        var p2 = ease(clamp((t - 0.36) / 0.16, 0, 1));
        l2.setAttribute("opacity", p2); l2t.setAttribute("opacity", p2); l2s.setAttribute("opacity", p2);
        var pO = ease(clamp((t - 0.55) / 0.16, 0, 1));
        old.setAttribute("opacity", 0.8 * pO); oldT.setAttribute("opacity", pO);
        oldT.setAttribute("text-decoration", pO > 0.9 ? "line-through" : "none");
        var pK = ease(clamp((t - 0.78) / 0.16, 0, 1)); kT.setAttribute("opacity", pK);
      } };
    });
  // ── Scene 4 — Assemble & fine-tune ─────────────────────────────────────────
  step("Stack the pretrained pieces: 1 input, 2K−1 = 3 hidden layers, 1 output. Then one backprop fine-tune on plain L2.",
    "Sparsity term is dropped for fine-tuning; weights already regularized by pretraining. L-BFGS in both stages (Section 2.2).",
    function (g) {
      var midY = 260;
      var layers = [
        { x: 70, t: "noisy patch", s: "input", col: C.red },
        { x: 250, t: "hidden 1", s: "DA#1 encoder", col: C.blue },
        { x: 430, t: "hidden 2", s: "DA#1 decoder = DA#2 encoder", col: C.purple },
        { x: 610, t: "hidden 3", s: "DA#2 decoder", col: C.blue },
        { x: 790, t: "clean patch", s: "output", col: C.teal }
      ];
      var bs = layers.map(function (b) {
        var r = S("rect", { x: b.x, y: midY, width: 130, height: 84, rx: 10, fill: "#131a22", stroke: b.col, "stroke-width": 2 }, g);
        var t1 = TX(g, b.x + 65, midY + 34, b.t, { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
        var t2 = TX(g, b.x + 65, midY + 60, b.s, { "font-size": 11.5, fill: b.col, "text-anchor": "middle" });
        return { r: r, t1: t1, t2: t2 };
      });
      var fpath = [];
      for (var i = 0; i < 4; i++) fpath.push(S("path", { d: "M" + (200 + i * 180) + "," + (midY + 42) + " L " + (248 + i * 180) + "," + (midY + 42), stroke: C.line, "stroke-width": 2.5 }, g));
      var br = S("path", { d: "M855," + (midY + 104) + " C 640,430 320,430 105," + (midY + 104), stroke: C.orange, "stroke-width": 2.5, fill: "none" }, g);
      var brT = TX(g, 480, 424, "backprop through the WHOLE stack — plain L2 (reconstruction + weight decay)", { "font-size": 14.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var note = TX(g, 480, 478, "pretraining = good initialization; fine-tune = joint correction (no KL term here)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        bs.forEach(function (o, i) { var p = ease(clamp((t - 0.03 - i * 0.09) / 0.14, 0, 1)); o.r.setAttribute("opacity", p); o.t1.setAttribute("opacity", p); o.t2.setAttribute("opacity", p); });
        fpath.forEach(function (a, i) { a.setAttribute("opacity", ease(clamp((t - 0.12 - i * 0.09) / 0.1, 0, 1))); });
        var pB = ease(clamp((t - 0.58) / 0.16, 0, 1));
        br.setAttribute("opacity", pB); brT.setAttribute("opacity", pB);
        note.setAttribute("opacity", ease(clamp((t - 0.78) / 0.15, 0, 1)));
      } };
    });

  // ── Scene 5 — Headline: matching sparse coding, blind text removal ─────────
  step("Gaussian denoising at σ=25: SSDA reaches 30.52 dB — a tie with KSVD (30.96) and BLS-GSM (30.49), with sharper edges.",
    "Table 1: differences statistically insignificant. Same net erases 18–36 px text stamps without a mask (Figure 3).",
    function (g) {
      TX(g, 480, 126, "Denoising PSNR (dB) — σ = 25, noisy input = 20.17 dB  (Table 1)", { "font-size": 19, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var items = [
        { label: ["noisy", "input"], v: 20.17, col: "#4a5661" },
        { label: ["BLS-", "GSM"], v: 30.49, col: C.blue },
        { label: ["SSDA", "(proposed)"], v: 30.52, col: C.teal },
        { label: ["KSVD"], v: 30.96, col: C.orange }
      ];
      var base = 420, hmax = 240, x0 = 150, bw = 110, gap = 62;
      S("line", { x1: x0 - 24, y1: base, x2: x0 + 4 * (bw + gap) + 10, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var out = items.map(function (it, i) {
        var x = x0 + i * (bw + gap);
        var r = S("rect", { x: x, y: base, width: bw, height: 0, rx: 4, fill: it.col }, g);
        var vt = TX(g, x + bw / 2, base - 10, "", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
        it.label.forEach(function (ln, j) { TX(g, x + bw / 2, base + 24 + j * 18, ln, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" }); });
        return { r: r, vt: vt, v: it.v, i: i };
      });
      var hl = TX(g, 480, 484, "PSNR ties the sparse-coding state of the art — and it also inpaints, blind.", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      return { update: function (t) {
        out.forEach(function (o) {
          var p = ease(clamp((t - 0.1 - o.i * 0.1) / 0.3, 0, 1));
          var h = (o.v - 10) / 25 * hmax * p;
          o.r.setAttribute("y", base - h);
          o.r.setAttribute("height", Math.max(h, 0));
          o.vt.textContent = (10 + (o.v - 10) * p).toFixed(2);
          o.vt.setAttribute("y", base - h - 10);
          o.vt.setAttribute("opacity", p);
        });
        hl.setAttribute("opacity", ease(clamp((t - 0.68) / 0.14, 0, 1)));
      } };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, TITLE, { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, SUBTITLE, { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });
    var style = document.createElement("style");
    style.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) { var b = document.createElement("button"); b.textContent = label; b.title = title; b.className = cls; bar.appendChild(b); return b; }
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
      var dt = ts - last;
      last = ts;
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
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }
  var DUR = 2600, HOLD = 500;
  window.PaperAnim = { mount: mount };
})();
