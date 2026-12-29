/* vdsr-cvpr2016.js — animation for "Accurate Image Super-Resolution Using
   Very Deep Convolutional Networks" — Kim, Lee, Lee — CVPR 2016.
   5 scenes: SRCNN's limits -> residual learning -> convergence ->
   1/gamma gradient clipping -> headline result. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }
  function strip(g, y, txt, color) {
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, fill: "#151c25", rx: 6, stroke: color || C.line }, g);
  }
  function dot(g, x, y, r, color, label, lx, ly) {
    S("circle", { cx: x, cy: y, r: r, fill: color, stroke: C.bg, "stroke-width": 1.5 }, g);
    TX(g, lx, ly, label, { "font-size": 14, "font-weight": 700, fill: color, "text-anchor": "middle" });
  }

  /* ============ Scene 1: SRCNN's three limits, VDSR's three fixes ============ */
  step("Three limits, three fixes", "SRCNN could only go so far: small context, tiny learning rate, one model per scale. VDSR attacked all three.", function (g) {
    var cols = [
      { x: 45,  lim: "Small context",      lim2: "SRCNN sees 13×13 pixels", fix: "20 layers of 3×3 convs", fix2: "receptive field 41×41" },
      { x: 345, lim: "Glacial training",   lim2: "learning rate stuck at 10⁻⁵", fix: "residual + 1/γ clipping", fix2: "learning rate 0.1 = 10⁴× higher" },
      { x: 645, lim: "One model per scale", lim2: "×2, ×3, ×4 need 3 nets", fix: "multi-scale training", fix2: "one net: 37.06 / 33.27 / 30.95 dB" }
    ];
    for (var i = 0; i < cols.length; i++) {
      var c = cols[i];
      card(g, c.x, 126, 270, 130, C.red);
      TX(g, c.x + 135, 152, "LIMIT", { "font-size": 11, "font-weight": 700, fill: C.red, "text-anchor": "middle", "letter-spacing": 2 });
      TX(g, c.x + 135, 178, c.lim, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, c.x + 135, 204, c.lim2, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, c.x + 135, 232, "→", { "font-size": 20, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      card(g, c.x, 286, 270, 130, C.teal);
      TX(g, c.x + 135, 312, "VDSR FIX", { "font-size": 11, "font-weight": 700, fill: C.teal, "text-anchor": "middle", "letter-spacing": 2 });
      TX(g, c.x + 135, 338, c.fix, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, c.x + 135, 364, c.fix2, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    }
    TX(g, 480, 273, "▼", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
    strip(g, 462, "Deep + residual + stable gradients: the same architecture idea finally trains end-to-end", C.line);
  });
  /* ============ Scene 2: residual learning ============ */
  step("Predict the residual, not the image", "Bilinear upscaling already gets close. The 20-layer net only predicts the leftover difference.", function (g) {
    /* pipeline */
    card(g, 55, 140, 120, 58, C.blue);
    TX(g, 115, 165, "ILR", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    TX(g, 115, 184, "bilinear ×2", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 175, y1: 169, x2: 212, y2: 169, stroke: C.sub, "stroke-width": 2 }, g);
    arrowHead(216, 169, "r", C.sub, g);
    card(g, 224, 128, 268, 82, C.orange);
    TX(g, 358, 155, "Conv 3×3 · 64 filters", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(g, 358, 178, "× 20 layers + ReLU", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 358, 198, "loss layer: r = y − x", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    S("line", { x1: 492, y1: 169, x2: 545, y2: 169, stroke: C.teal, "stroke-width": 2 }, g);
    arrowHead(549, 169, "r", C.teal, g);
    card(g, 557, 140, 96, 58, C.teal);
    TX(g, 605, 165, "r", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 605, 184, "residual", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 653, y1: 169, x2: 690, y2: 169, stroke: C.sub, "stroke-width": 2 }, g);
    arrowHead(694, 169, "r", C.sub, g);
    S("circle", { cx: 726, cy: 169, r: 17, fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
    TX(g, 726, 176, "+", { "font-size": 20, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    S("line", { x1: 743, y1: 169, x2: 780, y2: 169, stroke: C.sub, "stroke-width": 2 }, g);
    arrowHead(784, 169, "r", C.sub, g);
    card(g, 792, 140, 112, 58, C.ink);
    TX(g, 848, 165, "HR", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 848, 184, "reconstructed", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    /* skip path: ILR under, into ⊕ */
    S("path", { d: "M 115 198 L 115 232 L 726 232 L 726 190", fill: "none", stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
    TX(g, 420, 226, "skip: add the bilinear estimate back", { "font-size": 11.5, fill: C.blue, "text-anchor": "middle" });

    /* numeric demo */
    card(g, 150, 262, 660, 96, C.line);
    TX(g, 480, 286, "one pixel, one tile (toy numbers)", { "font-size": 11, "font-weight": 700, fill: C.dim, "text-anchor": "middle", "letter-spacing": 1 });
    S("rect", { x: 185, y: 298, width: 54, height: 44, fill: C.blue, "fill-opacity": 0.25, stroke: C.blue }, g);
    TX(g, 212, 326, "120", { "font-size": 16, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    TX(g, 275, 326, "+", { "font-size": 22, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 310, y: 298, width: 54, height: 44, fill: C.teal, "fill-opacity": 0.25, stroke: C.teal }, g);
    TX(g, 337, 320, "+70", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 337, 337, "r", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    TX(g, 400, 326, "=", { "font-size": 22, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 435, y: 298, width: 54, height: 44, fill: C.ink, "fill-opacity": 0.12, stroke: C.ink }, g);
    TX(g, 462, 326, "190", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 640, 314, "the net predicts only", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 640, 334, "what bilinear got wrong", { "font-size": 12, "font-weight": 600, fill: C.teal, "text-anchor": "middle" });

    /* loss card */
    card(g, 150, 374, 660, 70, C.orange);
    TX(g, 480, 402, "loss is computed on the residual only:   ½ ‖ r − f(x; Θ) ‖²", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 480, 428, "same MSE target, but starting near zero instead of near the whole image", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    strip(g, 462, "Residual = y − x  ·  the network learns the correction, then the bilinear image is added back", C.teal);
  });

  /* ============ Scene 3: convergence, Table 1(a) ============ */
  step("Ten epochs beat a hundred", "With residual learning at learning rate 0.1, VDSR hits 36.90 dB after 10 epochs; the non-residual net is stuck at 27.42.", function (g) {
    var X0 = 118, X1 = 830, Y0 = 412, Y1 = 152;
    function px(ep) { return X0 + (ep / 80) * (X1 - X0); }
    function py(p) { return Y0 - ((p - 18) / 20) * (Y0 - Y1); }
    /* axes + grid */
    for (var p = 20; p <= 35; p += 5) {
      S("line", { x1: X0, y1: py(p), x2: X1, y2: py(p), stroke: C.line, "stroke-width": 1 }, g);
      TX(g, X0 - 10, py(p) + 4, String(p), { "font-size": 11.5, fill: C.dim, "text-anchor": "end" });
    }
    TX(g, 66, 280, "PSNR (dB)", { "font-size": 12, fill: C.sub, "text-anchor": "middle", transform: "rotate(-90 66 280)" });
    for (var e = 0; e <= 80; e += 20) {
      TX(g, px(e), Y0 + 20, String(e), { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    }
    TX(g, 474, Y0 + 40, "training epochs (learning rate 0.1, Set5 ×2)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: X0, y1: Y1 - 6, x2: X0, y2: Y0, stroke: C.sub, "stroke-width": 1.5 }, g);
    S("line", { x1: X0, y1: Y0, x2: X1 + 6, y2: Y0, stroke: C.sub, "stroke-width": 1.5 }, g);

    var res = [[10, 36.90], [20, 36.64], [40, 37.12], [80, 37.05]];
    var nres = [[10, 27.42], [20, 19.59], [40, 31.38], [80, 35.66]];
    function line(pts, color) {
      var d = "";
      for (var i = 0; i < pts.length; i++) d += (i ? " L " : "M ") + px(pts[i][0]) + " " + py(pts[i][1]);
      S("path", { d: d, fill: "none", stroke: color, "stroke-width": 2.5 }, g);
      for (var j = 0; j < pts.length; j++) S("circle", { cx: px(pts[j][0]), cy: py(pts[j][1]), r: 4, fill: color }, g);
    }
    line(res, C.teal);
    line(nres, C.red);
    /* legend */
    S("line", { x1: 150, y1: 215, x2: 178, y2: 215, stroke: C.teal, "stroke-width": 2.5 }, g);
    TX(g, 184, 219, "residual (VDSR)", { "font-size": 12.5, fill: C.teal });
    S("line", { x1: 150, y1: 239, x2: 178, y2: 239, stroke: C.red, "stroke-width": 2.5 }, g);
    TX(g, 184, 243, "non-residual", { "font-size": 12.5, fill: C.red });
    /* callout at epoch 10 */
    S("line", { x1: px(10), y1: py(27.42), x2: px(10), y2: py(36.90), stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
    TX(g, px(10) + 8, py(36.90) - 8, "36.90", { "font-size": 13, "font-weight": 700, fill: C.teal });
    TX(g, px(10) - 10, py(27.42) + 18, "27.42", { "font-size": 13, "font-weight": 700, fill: C.red, "text-anchor": "end" });
    TX(g, px(10) - 6, Y0 + 34, "10", { "font-size": 11, fill: C.orange, "text-anchor": "middle" });
    TX(g, 560, 260, "non-residual even DROPS to 19.59 dB at epoch 20 —", { "font-size": 12.5, fill: C.sub });
    TX(g, 560, 280, "gradients explode when the target is the whole image", { "font-size": 12.5, fill: C.dim });
    strip(g, 462, "Table 1(a): residual reaches 36.90 dB in 10 epochs; non-residual needs 27.42 and still wobbles", C.line);
  });
  /* ============ Scene 4: 1/gamma gradient clipping ============ */
  step("Clip gradients by 1/γ", "A fixed clip strangles deep nets as the learning rate decays. Clipping to ±θ/γ keeps the effective step at θ forever.", function (g) {
    /* left: the clip window */
    card(g, 45, 126, 420, 190, C.line);
    TX(g, 255, 152, "clip every gradient to the window", { "font-size": 13, "font-weight": 600, fill: C.sub, "text-anchor": "middle" });
    var cy = 235, cx = 255, half = 85;
    S("line", { x1: 85, y1: cy, x2: 425, y2: cy, stroke: C.sub, "stroke-width": 1.5 }, g);
    S("rect", { x: cx - half, y: cy - 26, width: half * 2, height: 52, fill: C.teal, "fill-opacity": 0.14, stroke: C.teal, "stroke-width": 1.5 }, g);
    /* clipped raw gradients (red arrows overshoot, get cut) */
    S("line", { x1: cx, y1: cy, x2: cx + 150, y2: cy, stroke: C.red, "stroke-width": 2 }, g);
    S("line", { x1: cx + half, y1: cy - 30, x2: cx + half, y2: cy + 30, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "3 3" }, g);
    TX(g, cx + half, cy - 40, "cut here", { "font-size": 11.5, fill: C.red, "text-anchor": "middle" });
    S("line", { x1: cx, y1: cy - 14, x2: cx - 130, y2: cy - 14, stroke: C.red, "stroke-width": 2 }, g);
    S("line", { x1: cx - half, y1: cy - 40, x2: cx - half, y2: cy + 12, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "3 3" }, g);
    TX(g, cx - half, cy - 50, "cut here", { "font-size": 11.5, fill: C.red, "text-anchor": "middle" });
    arrowHead(cx + half, cy, "r", C.teal, g);
    arrowHead(cx - half, cy - 14, "l", C.teal, g);
    TX(g, cx - half, cy + 46, "−θ/γ", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, cx, cy + 46, "0", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, cx + half, cy + 46, "θ/γ", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 255, 300, "raw gradient (red) is allowed out — then snapped back (teal)", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });

    /* right: window widens as gamma decays */
    card(g, 495, 126, 420, 190, C.line);
    TX(g, 705, 152, "as γ decays ÷10, the window WIDENS", { "font-size": 13, "font-weight": 600, fill: C.sub, "text-anchor": "middle" });
    var sched = [["γ = 0.1", 34], ["γ = 0.01", 62], ["γ = 0.001", 96], ["γ = 0.0001", 136]];
    for (var i = 0; i < sched.length; i++) {
      var yy = 174 + i * 31;
      TX(g, 520, yy + 5, sched[i][0], { "font-size": 12.5, fill: C.sub });
      S("rect", { x: 640, y: yy - 8, width: sched[i][1], height: 16, fill: C.teal, "fill-opacity": 0.25, stroke: C.teal }, g);
      TX(g, 648 + sched[i][1], yy + 5, "bound θ/γ", { "font-size": 11.5, fill: C.dim });
    }
    TX(g, 705, 300, "looser clip ⇒ the net can still chase fine detail late in training", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });

    /* bottom: the point */
    card(g, 130, 340, 700, 100, C.orange);
    TX(g, 480, 372, "g ← clip(g; −θ/γ, θ/γ)      update = γ · g      ⇒      |update| ≤ θ", { "font-size": 15.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 480, 402, "the effective step is capped at θ no matter how big the raw gradient gets —", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 480, 424, "so VDSR trains at learning rate 0.1, which is 10⁴× SRCNN's 10⁻⁵", { "font-size": 12.5, "font-weight": 600, fill: C.orange, "text-anchor": "middle" });
    strip(g, 462, "1/γ clipping = constant effective step: fast early, still precise as γ decays every 20 epochs", C.orange);
  });

  /* ============ Scene 5: headline result ============ */
  step("Very deep, very fast, very accurate", "On Set5 ×2 VDSR reaches 37.53 dB — 0.87 dB above SRCNN — in 0.13 s per image, with one network for all scales.", function (g) {
    /* bars */
    var Y0 = 418, H = 246;
    function bar(cx, p, color, name) {
      var h = (p / 40) * H;
      S("rect", { x: cx - 40, y: Y0 - h, width: 80, height: h, fill: color, "fill-opacity": 0.3, stroke: color, "stroke-width": 1.5 }, g);
      TX(g, cx, Y0 - h - 10, p.toFixed(2), { "font-size": 15, "font-weight": 700, fill: color, "text-anchor": "middle" });
      TX(g, cx, Y0 + 22, name, { "font-size": 13, "font-weight": 600, fill: C.sub, "text-anchor": "middle" });
    }
    S("line", { x1: 90, y1: Y0, x2: 500, y2: Y0, stroke: C.sub, "stroke-width": 1.5 }, g);
    bar(160, 33.66, C.grey, "Bicubic");
    bar(290, 36.66, C.blue, "SRCNN");
    bar(420, 37.53, C.teal, "VDSR");
    TX(g, 295, 140, "Set5, ×2 super-resolution — PSNR (dB)", { "font-size": 13.5, "font-weight": 600, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 250, y1: Y0 - (36.66 / 40) * H, x2: 380, y2: Y0 - (37.53 / 40) * H, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
    TX(g, 336, Y0 - (37.53 / 40) * H - 26, "+0.87 dB", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });

    /* stat cards */
    var stats = [
      ["0.13 s / image", "fastest of all compared SR methods (Table 3)"],
      ["one net, all scales", "×2 / ×3 / ×4 → 37.06 / 33.27 / 30.95 dB (Table 2)"],
      ["Urban100 ×2: 30.76 dB", "vs 29.50 for SRCNN — textures, not just smoothness"]
    ];
    for (var i = 0; i < stats.length; i++) {
      var yy = 152 + i * 92;
      card(g, 545, yy, 365, 76, C.teal);
      TX(g, 565, yy + 30, stats[i][0], { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 565, yy + 56, stats[i][1], { "font-size": 12, fill: C.sub });
    }
    strip(g, 462, "20 layers + residual + 1/γ clipping → 37.53 dB on Set5: state of the art at CVPR 2016", C.teal);
  });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Accurate Image Super-Resolution Using Very Deep Convolutional Networks", { "font-size": 20, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Kim, Lee, Lee — CVPR 2016 — residual + 1/γ clipping: 20 layers finally train, 37.53 dB on Set5", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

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