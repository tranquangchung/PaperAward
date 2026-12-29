/* structured-forests-iccv2013.js — animation for "Structured Forests for Fast
   Edge Detection" — Dollár & Zitnick — ICCV 2013. 6 scenes: teaser tradeoff ->
   lookup features -> masks as pair vectors + medoid -> training -> dense
   inference -> BSDS500 headline. */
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
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color || C.line, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, fill: "#151c25", rx: 6, stroke: color || C.line }, g);
  }
  function dot(g, x, y, r, color, label, lx, ly) {
    S("circle", { cx: x, cy: y, r: r, fill: color, stroke: C.bg, "stroke-width": 1.5 }, g);
    TX(g, lx, ly, label, { "font-size": 14, "font-weight": 700, fill: color, "text-anchor": "middle" });
  }
  function hbar(g, x, y, wmax, frac, color, valTxt) {
    S("rect", { x: x, y: y, width: Math.round(wmax * frac), height: 16, fill: color, rx: 3 }, g);
    TX(g, x + Math.round(wmax * frac) + 8, y + 13, valTxt, { "font-size": 13, "font-weight": 700, fill: color });
  }
  function numDot(g, x, y, r, color, label) {
    S("circle", { cx: x, cy: y, r: r, fill: color }, g);
    TX(g, x, y + 4.5, label, { "font-size": 13, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" });
  }
  function blob(g, x, y, rx, ry, rot, color) {
    S("ellipse", { cx: x, cy: y, rx: rx, ry: ry, fill: color, opacity: 0.85, transform: "rotate(" + rot + " " + x + " " + y + ")" }, g);
  }
  function vgrid(g, x, y, w, h, cols, rows, on) {
    var cw = w / cols, ch = h / rows, i, j;
    for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) {
      var lit = on && on.indexOf(i + "-" + j) >= 0;
      S("rect", { x: x + i * cw, y: y + j * ch, width: cw - 1.5, height: ch - 1.5,
        fill: lit ? C.teal : "#1b2430", stroke: C.line, "stroke-opacity": 0.8 }, g);
    }
  }

  /* edge-mask patterns on a 16x16 grid */
  var PAT_A = [], PAT_B = [], PAT_C = [], _i, _j;
  for (_i = 0; _i < 16; _i++) PAT_A.push(_i + "-" + _i);
  for (_i = 0; _i < 16; _i++) { PAT_B.push(_i + "-" + _i); PAT_B.push(_i + "-11"); }
  for (_j = 0; _j < 16; _j++) PAT_C.push("3-" + _j);
  PAT_B = PAT_B.concat(PAT_C);
  /* ============ Scene 1: rigid grid ============ */
  step("A rigid 3x3 grid", "Eq. 1: fixed relative positions R", function (g) {
    card(g, 45, 126, 430, 300, C.blue);
    TX(g, 60, 152, "FIXED GEOMETRY", { "font-size": 12, "font-weight": 700, fill: C.blue });
    var i, j, a, b;
    for (i = 0; i < 6; i++) for (j = 0; j < 5; j++) S("circle", { cx: 90 + i * 44, cy: 180 + j * 44, r: 3, fill: C.grey }, g);
    blob(g, 200, 268, 78, 40, -18, C.orange);
    TX(g, 200, 340, "tilted object", { "font-size": 11, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" });
    for (a = -1; a <= 1; a++) for (b = -1; b <= 1; b++) dot(g, 200 + a * 30, 280 + b * 30, 5, C.teal, "", 0, 0);
    TX(g, 200, 396, "same square grid for every object", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    card(g, 500, 126, 415, 300, C.teal);
    TX(g, 515, 152, "STANDARD CONV (EQ. 1)", { "font-size": 12, "font-weight": 700, fill: C.teal });
    TX(g, 515, 190, "y(p0) = sum over R of w(p_n) x(p0+p_n)", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
    TX(g, 515, 226, "p0      output position", { "font-size": 12.5, fill: C.sub });
    TX(g, 515, 246, "R     nine relative positions, -1..1", { "font-size": 12.5, fill: C.sub });
    TX(g, 515, 266, "w(p_n)  kernel weight, shared", { "font-size": 12.5, fill: C.sub });
    TX(g, 515, 286, "x       input feature map", { "font-size": 12.5, fill: C.sub });
    TX(g, 515, 322, "the grid never adapts: no scale, no", { "font-size": 12, fill: C.dim });
    TX(g, 515, 340, "rotation, no aspect ratio - atrous", { "font-size": 12, fill: C.dim });
    TX(g, 515, 358, "rates fix geometry by hand.", { "font-size": 12, fill: C.dim });
    strip(g, 462, "Standard conv: nine taps on a rigid square grid, whatever lies beneath", C.blue);
  });

  /* ============ Scene 2: offset branch ============ */
  step("Offsets deform the grid", "Eq. 2: positions p0 + p_n + delta_p_n", function (g) {
    card(g, 45, 126, 870, 300, C.purple);
    TX(g, 60, 152, "ONE EXTRA CONV LAYER MOVES EVERY TAP", { "font-size": 12, "font-weight": 700, fill: C.purple });
    var i, j, a, b, dx, dy, th = Math.PI / 8, s = 1.45, px, py, qx, qy;
    TX(g, 75, 196, "x", { "font-size": 16, "font-weight": 700, fill: C.ink });
    for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) S("circle", { cx: 100 + i * 33, cy: 250 + j * 33, r: 3, fill: C.grey }, g);
    blob(g, 150, 300, 55, 30, -15, C.orange);
    for (a = -1; a <= 1; a++) for (b = -1; b <= 1; b++) dot(g, 150 + a * 22, 300 + b * 22, 4, C.teal, "", 0, 0);
    TX(g, 75, 380, "rigid grid on x", { "font-size": 11.5, fill: C.sub });
    S("line", { x1: 235, y1: 300, x2: 285, y2: 300, stroke: C.purple, "stroke-width": 2 }, g);
    arrowHead(289, 300, "r", C.purple, g);
    TX(g, 305, 196, "offset conv: 2N ch, zero-init", { "font-size": 12.5, "font-weight": 700, fill: C.purple });
    for (a = -1; a <= 1; a++) for (b = -1; b <= 1; b++) {
      px = 380 + a * 22; py = 300 + b * 22;
      dot(g, px, py, 4, C.teal, "", 0, 0);
      dx = a * 22; dy = b * 22;
      qx = 380 + (dx * Math.cos(th) - dy * Math.sin(th)) * s;
      qy = 300 + (dx * Math.sin(th) + dy * Math.cos(th)) * s;
      S("line", { x1: px, y1: py, x2: qx, y2: qy, stroke: C.blue, "stroke-width": 1.5 }, g);
    }
    TX(g, 305, 380, "one (x,y) shift per tap, from context", { "font-size": 11.5, fill: C.sub });
    S("line", { x1: 470, y1: 300, x2: 520, y2: 300, stroke: C.purple, "stroke-width": 2 }, g);
    arrowHead(524, 300, "r", C.purple, g);
    for (a = -1; a <= 1; a++) for (b = -1; b <= 1; b++) {
      dx = a * 22; dy = b * 22;
      qx = 820 + (dx * Math.cos(th) - dy * Math.sin(th)) * 1.2;
      qy = 320 + (dx * Math.sin(th) + dy * Math.cos(th)) * 1.2;
      dot(g, qx, qy, 5, C.teal, "", 0, 0);
    }
    TX(g, 545, 200, "y(p0) = sum w(p_n)", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
    TX(g, 545, 222, "          x(p0 + p_n + delta_p_n)", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
    TX(g, 545, 258, "weights w unchanged;", { "font-size": 12.5, fill: C.sub });
    TX(g, 545, 276, "only geometry learns (Eq. 2).", { "font-size": 12.5, fill: C.sub });
    TX(g, 545, 310, "grid stretches with the object:", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    TX(g, 545, 328, "cf. Fig. 1(b), blue arrows", { "font-size": 12, fill: C.dim });
    strip(g, 462, "A parallel zero-init conv predicts 2D offsets; the grid warps onto the object", C.purple);
  });

  /* ============ Scene 3: bilinear sampling ============ */
  step("Bilinear reads fractional taps", "Eqs. 3-4; Eq. 7 trains the offsets", function (g) {
    card(g, 45, 126, 430, 300, C.blue);
    TX(g, 60, 152, "FOUR NEIGHBOURS BLEND ONE SAMPLE", { "font-size": 12, "font-weight": 700, fill: C.blue });
    var i, j;
    for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) {
      S("rect", { x: 90 + i * 60, y: 180 + j * 60, width: 56, height: 56, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 118 + i * 60, 212 + j * 60, "q(" + i + "," + j + ")", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    }
    var cx = [178, 238, 178, 238], cy = [268, 268, 328, 328], k;
    for (k = 0; k < 4; k++) {
      S("line", { x1: 208, y1: 298, x2: cx[k], y2: cy[k], stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, (208 + cx[k]) / 2 + 6, (298 + cy[k]) / 2, "0.25", { "font-size": 10.5, "font-weight": 700, fill: C.teal });
    }
    dot(g, 208, 298, 6, C.red, "", 0, 0);
    TX(g, 285, 302, "p (tap)", { "font-size": 12, "font-weight": 700, fill: C.red });
    TX(g, 200, 396, "x(p) = sum over q of G(q,p) x(q)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    card(g, 500, 126, 415, 300, C.teal);
    TX(g, 515, 152, "TRIANGULAR KERNEL, SEPARABLE", { "font-size": 12, "font-weight": 700, fill: C.teal });
    S("polyline", { points: "610,300 710,200 810,300", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
    S("line", { x1: 560, y1: 300, x2: 860, y2: 300, stroke: C.line, "stroke-width": 1.5 }, g);
    TX(g, 604, 320, "-1", { "font-size": 11, fill: C.dim });
    TX(g, 704, 320, "0", { "font-size": 11, fill: C.dim });
    TX(g, 804, 320, "1", { "font-size": 11, fill: C.dim });
    TX(g, 698, 204, "1", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
    TX(g, 515, 350, "g(a,b) = max(0, 1 - |a - b|)", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 515, 372, "G(q,p) = g(qx,px) x g(qy,py)", { "font-size": 13, fill: C.sub });
    TX(g, 515, 398, "4 non-zero neighbours, differentiable in delta_p", { "font-size": 12, "font-weight": 700, fill: C.teal });
    strip(g, 462, "Interpolation makes every offset differentiable: back-prop learns geometry (Eq. 7)", C.blue);
  });
  /* ============ Scene 4: deformable RoI pooling ============ */
  step("Deformable RoI pooling", "Sec. 3.2, Eqs. 5-6: gamma = 0.1", function (g) {
    card(g, 45, 126, 430, 300, C.grey);
    TX(g, 60, 152, "RIGID BINS MISS FOREGROUND", { "font-size": 12, "font-weight": 700, fill: C.sub });
    var i, j;
    S("rect", { x: 90, y: 175, width: 200, height: 170, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
    blob(g, 205, 265, 70, 34, -25, C.purple);
    for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) {
      S("rect", { x: 110 + i * 55, y: 195 + j * 45, width: 42, height: 38, fill: "none", stroke: C.dim, "stroke-width": 2 }, g);
    }
    TX(g, 190, 372, "RoI (yellow), 3x3 bins (grey)", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 190, 392, "bins cover empty background corners", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    card(g, 500, 126, 415, 300, C.red);
    TX(g, 515, 152, "BINS SLIDE ONTO THE OBJECT", { "font-size": 12, "font-weight": 700, fill: C.red });
    S("rect", { x: 545, y: 175, width: 200, height: 170, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
    blob(g, 660, 265, 70, 34, -25, C.purple);
    for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) {
      S("rect", { x: 596 + (i - 1) * 40 - (j - 1) * 6, y: 226 + (j - 1) * 42 + (i - 1) * 4, width: 42, height: 38, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
    }
    TX(g, 752, 200, "delta_p_ij =", { "font-size": 12, "font-weight": 700, fill: C.ink });
    TX(g, 752, 222, "gamma x delta_p_hat", { "font-size": 12, "font-weight": 700, fill: C.ink });
    TX(g, 752, 244, "x (w,h)", { "font-size": 12, "font-weight": 700, fill: C.ink });
    TX(g, 752, 270, "gamma = 0.1", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    TX(g, 752, 300, "7x7 bins in R-FCN;", { "font-size": 12, fill: C.sub });
    TX(g, 752, 318, "Eq. 6 pools foreground", { "font-size": 12, fill: C.sub });
    TX(g, 645, 372, "offset bins (red) cover the torso", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    strip(g, 462, "Per-bin offsets, gamma = 0.1 of the box, pool the true foreground (Fig. 6)", C.red);
  });

  /* ============ Scene 5: headline COCO ============ */
  step("Headline: COCO test-dev", "Table 5: mAP@[.5:.95], ResNet-101", function (g) {
    card(g, 45, 126, 870, 300, C.teal);
    TX(g, 60, 152, "DEFORMABLE VS PLAIN, SAME BACKBONE", { "font-size": 12, "font-weight": 700, fill: C.teal });
    TX(g, 60, 176, "grey: plain ConvNet    teal: deformable", { "font-size": 12, fill: C.dim });
    var rows = [["class-aware RPN", 23.2, 25.8, "+11%"], ["Faster R-CNN", 29.4, 33.1, "+13%"], ["R-FCN", 30.8, 34.5, "+12%"]];
    var y0 = 192, r;
    for (r = 0; r < 3; r++) {
      var y = y0 + r * 44;
      TX(g, 60, y + 14, rows[r][0], { "font-size": 14, "font-weight": 700, fill: C.ink });
      hbar(g, 260, y, 240, rows[r][1] / 40, C.grey, String(rows[r][1]));
      hbar(g, 260, y + 20, 240, rows[r][2] / 40, C.teal, String(rows[r][2]));
      TX(g, 700, y + 16, rows[r][3] + " rel", { "font-size": 15, "font-weight": 800, fill: C.teal });
    }
    TX(g, 60, 344, "AIR backbone gains hold; multi-scale + box averaging: 37.5 (R-FCN AIR + deform + M&B).", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 366, "VOC: DeepLab mIoU@V 69.7 -> 75.3, above the best atrous rate 73.6 (Table 2).", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 390, "cost: +0.1-2.4M params, +0.02-0.05 s per image (Table 4)", { "font-size": 12, fill: C.dim });
    strip(g, 462, "+11 / +13 / +12 % relative mAP for RPN / Faster R-CNN / R-FCN on COCO", C.teal);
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
    TX(svg, 40, 54, "Deformable Convolutional Networks", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Dai et al. — MSRA — ICCV 2017 — offsets learned end-to-end by back-prop", { "font-size": 17, fill: C.sub });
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