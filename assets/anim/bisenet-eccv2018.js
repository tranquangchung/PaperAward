/* bisenet-eccv2018.js — animation for "BiSeNet: Bilateral Segmentation Network for
   Real-time Semantic Segmentation" — Yu et al. — ECCV 2018. 6 scenes: dilemma ->
   two paths -> spatial path -> context path -> ablation -> headline. */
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

  /* ============ Scene 1: the speed-vs-detail dilemma ============ */
  step("Real-time segmenters pay with spatial detail",
    "Every classic speed trick removes resolution — exactly what small objects need.", function (g) {
    card(g, 45, 126, 420, 310, C.orange);
    TX(g, 60, 152, "SPEED TRICKS THAT HURT DETAIL", { "font-size": 13, "font-weight": 700, fill: C.orange });
    var tricks = ["resize the input (SegNet-style)", "prune channels / drop stages", "downsample by 32 with a light trunk"];
    for (var i = 0; i < tricks.length; i++) {
      TX(g, 60, 188 + 30 * i, tricks[i], { "font-size": 12.5, fill: C.ink });
    }
    S("line", { x1: 60, y1: 272, x2: 450, y2: 272, stroke: C.line }, g);
    TX(g, 60, 298, "Cost: fine structure evaporates —", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 318, "traffic signs, poles, pedestrians", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 338, "become one pixel or less.", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 376, "ENet: 58.3 mIoU on Cityscapes test", { "font-size": 12, fill: C.dim });
    card(g, 535, 126, 380, 310, C.blue);
    TX(g, 550, 152, "ACCURATE BUT SLOW", { "font-size": 13, "font-weight": 700, fill: C.blue });
    var acc = ["DeepLab / PSPNet: 32x downsample", "pyramid pooling to recover context", "heavy decoders + CRFs to recover detail"];
    for (var j = 0; j < acc.length; j++) {
      TX(g, 550, 188 + 30 * j, acc[j], { "font-size": 12.5, fill: C.ink });
    }
    S("line", { x1: 550, y1: 272, x2: 900, y2: 272, stroke: C.line }, g);
    TX(g, 550, 298, "PSPNet: 78.4 mIoU — but far", { "font-size": 12.5, fill: C.sub });
    TX(g, 550, 318, "from a 30 FPS driving loop.", { "font-size": 12.5, fill: C.sub });
    TX(g, 550, 356, "ICNet: 69.5 mIoU at 30.3 FPS", { "font-size": 12, fill: C.dim });
    TX(g, 550, 376, "Two-column Net: 72.9 at 14.7 FPS", { "font-size": 12, fill: C.dim });
    strip(g, 462, "One backbone cannot do both jobs — so stop using one", C.orange);
  });

  /* ============ Scene 2: the bilateral architecture ============ */
  step("Two paths run in parallel, then fuse once",
    "Detail stays at 1/8 resolution; context comes from a fast trunk; FFM merges them.", function (g) {
    S("rect", { x: 45, y: 226, width: 105, height: 88, fill: "#151c25", rx: 6, stroke: C.blue }, g);
    TX(g, 97, 262, "INPUT", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    TX(g, 97, 284, "street scene", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    S("rect", { x: 235, y: 140, width: 220, height: 74, fill: "#151c25", rx: 6, stroke: C.teal }, g);
    TX(g, 345, 166, "SPATIAL PATH", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 345, 188, "3 convs, stride 2 → 1/8 res", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 235, y: 326, width: 220, height: 74, fill: "#151c25", rx: 6, stroke: C.orange }, g);
    TX(g, 345, 352, "CONTEXT PATH", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(g, 345, 374, "Xception39 + GAP, 32x down", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 150, y1: 250, x2: 190, y2: 177, stroke: C.dim, "stroke-width": 1.5 }, g);
    arrowHead(190, 177, "r", C.dim, g);
    S("line", { x1: 150, y1: 290, x2: 190, y2: 363, stroke: C.dim, "stroke-width": 1.5 }, g);
    arrowHead(190, 363, "r", C.dim, g);
    S("rect", { x: 520, y: 226, width: 150, height: 88, fill: "#151c25", rx: 6, stroke: C.purple }, g);
    TX(g, 595, 258, "FFM", { "font-size": 13, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    TX(g, 595, 280, "concat + channel", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    TX(g, 595, 296, "weights, add back", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 455, y1: 177, x2: 560, y2: 240, stroke: C.teal, "stroke-width": 1.5 }, g);
    arrowHead(560, 240, "r", C.teal, g);
    S("line", { x1: 455, y1: 363, x2: 560, y2: 300, stroke: C.orange, "stroke-width": 1.5 }, g);
    arrowHead(560, 300, "r", C.orange, g);
    S("rect", { x: 740, y: 226, width: 130, height: 88, fill: "#151c25", rx: 6, stroke: C.blue }, g);
    TX(g, 805, 262, "PREDICT", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    TX(g, 805, 284, "upsample 8x", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    S("line", { x1: 670, y1: 270, x2: 732, y2: 270, stroke: C.dim, "stroke-width": 1.5 }, g);
    arrowHead(732, 270, "r", C.dim, g);
    TX(g, 480, 436, "concurrent paths: wall-clock ≈ slower branch, not the sum", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    strip(g, 462, "One image, two jobs, one fused prediction", C.teal);
  });
  /* ============ Scene 3: the Spatial Path ============ */
  step("Spatial Path: three convs, detail kept at 1/8",
    "Stride 2 three times is the whole design — cheap, and detail survives.", function (g) {
    card(g, 45, 126, 420, 310, C.teal);
    TX(g, 60, 152, "THREE STRIDE-2 CONVS (each +BN +ReLU)", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    var maps = [[60, 172, 150, 96, "input — full res"], [80, 192, 105, 66, "1/2"], [98, 206, 70, 44, "1/4"], [112, 216, 42, 26, "1/8"]];
    var labelY = [184, 210, 236, 262];
    for (var i = 0; i < maps.length; i++) {
      var m = maps[i];
      S("rect", { x: m[0], y: m[1], width: m[2], height: m[3], fill: "none", stroke: i === 0 ? C.dim : C.teal, "stroke-width": 1.5, rx: 3 }, g);
      S("line", { x1: m[0] + m[2], y1: m[1] + m[3] / 2, x2: 236, y2: labelY[i] - 4, stroke: C.dim, "stroke-width": 1 }, g);
      TX(g, 240, labelY[i], m[4], { "font-size": 11.5, fill: i === 0 ? C.dim : C.sub });
    }
    S("rect", { x: 118, y: 220, width: 14, height: 14, fill: C.red, rx: 2 }, g);
    TX(g, 235, 296, "a traffic sign stays an 8x8 patch,", { "font-size": 12, fill: C.sub });
    TX(g, 235, 314, "not a vanished pixel", { "font-size": 12, fill: C.sub });
    TX(g, 60, 362, "Only three layers: compute is negligible", { "font-size": 12, fill: C.dim });
    TX(g, 60, 382, "even though the maps are large", { "font-size": 12, fill: C.dim });
    TX(g, 60, 404, "Fig. 3: BiSeNet recovers signs, poles,", { "font-size": 12, fill: C.dim });
    TX(g, 60, 422, "pedestrians the U-shape blurs away", { "font-size": 12, fill: C.dim });
    card(g, 535, 126, 380, 310, C.line);
    TX(g, 550, 152, "WHAT IT BUYS ON CITYSCAPES", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 550, 186, "Context Path alone:", { "font-size": 12.5, fill: C.sub });
    TX(g, 550, 208, "66.01 mIoU", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 550, 244, "+ Spatial Path fused with FFM:", { "font-size": 12.5, fill: C.sub });
    TX(g, 550, 266, "67.42 mIoU", { "font-size": 15, "font-weight": 700, fill: C.teal });
    S("line", { x1: 550, y1: 290, x2: 900, y2: 290, stroke: C.line }, g);
    TX(g, 550, 316, "Plain sum of the two paths:", { "font-size": 12, fill: C.dim });
    TX(g, 550, 336, "66.82 — only +0.81. The paths", { "font-size": 12, fill: C.dim });
    TX(g, 550, 356, "speak different languages;", { "font-size": 12, fill: C.dim });
    TX(g, 550, 376, "fusion must translate (next: FFM).", { "font-size": 12, fill: C.dim });
    strip(g, 462, "Detail is preserved by doing almost nothing: 3 layers", C.teal);
  });

  /* ============ Scene 4: the Context Path ============ */
  step("Context Path: big receptive field, cheap",
    "Fast downsampling + global pooling + ARM; 60.79 baseline becomes 68.72 mIoU.", function (g) {
    card(g, 45, 126, 420, 310, C.orange);
    TX(g, 60, 152, "XCEPTION39 TRUNK, THREE UPGRADES", { "font-size": 12.5, "font-weight": 700, fill: C.orange });
    var ups = ["U-shape-8s: fuse last two stages,", "output at 1/8 — 60.79 → 66.01 mIoU", "GAP at the tail, upsampled + added:", "guaranteed max receptive field,", "67.42 → 68.42 mIoU", "ARM on every stage: channel", "attention from pooled context —", "no upsampling of context needed"];
    for (var i = 0; i < ups.length; i++) {
      TX(g, 60, 186 + 28 * i, ups[i], { "font-size": 12, fill: i % 4 === 1 || i % 4 === 4 ? C.ink : C.sub });
    }
    card(g, 535, 126, 380, 310, C.line);
    TX(g, 550, 152, "ARM — ONE STAGE", { "font-size": 13, "font-weight": 700, fill: C.purple });
    var chain = ["GAP → 1x1 conv → BN → ReLU", "→ sigmoid → multiply feature"];
    TX(g, 550, 186, chain[0], { "font-size": 12.5, fill: C.ink });
    TX(g, 550, 208, chain[1], { "font-size": 12.5, fill: C.ink });
    S("line", { x1: 550, y1: 232, x2: 900, y2: 232, stroke: C.line }, g);
    TX(g, 550, 260, "It is SENet logic moved into the", { "font-size": 12, fill: C.sub });
    TX(g, 550, 280, "trunk: global context re-weights", { "font-size": 12, fill: C.sub });
    TX(g, 550, 300, "each stage, at negligible cost.", { "font-size": 12, fill: C.sub });
    TX(g, 550, 336, "Full stack (CP+SP+FFM+GP+ARM):", { "font-size": 12.5, fill: C.sub });
    TX(g, 550, 360, "71.40 mIoU on Cityscapes val", { "font-size": 15, "font-weight": 700, fill: C.teal });
    TX(g, 550, 396, "Auxiliary softmax losses supervise", { "font-size": 12, fill: C.dim });
    TX(g, 550, 414, "trunk stages during training only.", { "font-size": 12, fill: C.dim });
    strip(g, 462, "Receptive field is bought, not borrowed: GAP + fast strides", C.orange);
  });
  /* ============ Scene 5: component ablation ============ */
  step("Every piece pays for itself",
    "Table 3: from 66.01 to 71.40 mIoU on Cityscapes val, one component at a time.", function (g) {
    card(g, 45, 126, 870, 310, C.line);
    TX(g, 60, 154, "CITYSCAPES VAL — MEAN IOU (%) BY CONFIGURATION", { "font-size": 13, "font-weight": 700, fill: C.ink });
    var rows = [
      ["CP only", 66.01, C.grey],
      ["CP+SP (plain sum)", 66.82, C.grey],
      ["CP+SP (FFM)", 67.42, C.blue],
      ["+ global average pooling", 68.42, C.orange],
      ["+ ARM", 68.72, C.orange],
      ["CP+SP+FFM+GP+ARM", 71.40, C.teal]
    ];
    for (var i = 0; i < rows.length; i++) {
      var y = 186 + 38 * i;
      TX(g, 60, y + 13, rows[i][0], { "font-size": 12, fill: rows[i][2] === C.grey ? C.sub : C.ink, "font-weight": i === 5 ? 700 : 400 });
      hbar(g, 300, y, 430, (rows[i][1] - 60) / 12, rows[i][2], rows[i][1].toFixed(2));
    }
    TX(g, 60, 416, "Sum-fusion barely helps (+0.81); FFM, GP and ARM each add real accuracy on top.", { "font-size": 12, fill: C.dim });
    strip(g, 462, "5.4 mIoU of upgrades for a few MB of extra compute", C.purple);
  });

  /* ============ Scene 6: headline result ============ */
  step("68.4 mIoU at 105.8 FPS on Cityscapes test",
    "Table 6: faster than every rival at its accuracy; Res18 beats all of them.", function (g) {
    card(g, 45, 126, 870, 310, C.line);
    TX(g, 60, 154, "CITYSCAPES TEST — MEAN IOU (%)  [FPS]", { "font-size": 13, "font-weight": 700, fill: C.ink });
    var rows = [
      ["SegNet (VGG16)", 56.1, "–", C.grey],
      ["ENet", 58.3, "–", C.grey],
      ["ICNet (PSPNet50)", 69.5, "30.3", C.blue],
      ["Two-column Net (Res50)", 72.9, "14.7", C.blue],
      ["BiSeNet Xception39", 68.4, "105.8", C.teal],
      ["BiSeNet Res18", 74.7, "65.5", C.teal],
      ["PSPNet (Res101)", 78.4, "–", C.orange]
    ];
    for (var i = 0; i < rows.length; i++) {
      var y = 182 + 32 * i;
      TX(g, 60, y + 13, rows[i][0], { "font-size": 12, fill: rows[i][3] === C.grey ? C.sub : C.ink, "font-weight": (i === 4 || i === 5) ? 700 : 400 });
      hbar(g, 300, y, 380, rows[i][1] / 85, rows[i][3], rows[i][1].toFixed(1) + (rows[i][2] === "–" ? "" : "  [" + rows[i][2] + " fps]"));
    }
    TX(g, 60, 416, "Xception39 variant: same accuracy class as ICNet at 3.5x its speed; Res18 passes everything real-time.", { "font-size": 12, fill: C.dim });
    strip(g, 462, "68.4% mIoU at 105 FPS — the trade-off was never forced", C.teal);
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
    TX(svg, 40, 54, "BiSeNet: Bilateral Segmentation Network in Real Time", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Yu et al. — ECCV 2018 — a detail path and a context path fused for 68.4 mIoU at 105 FPS", { "font-size": 17, fill: C.sub });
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