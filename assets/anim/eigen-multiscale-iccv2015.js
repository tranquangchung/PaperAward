(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }
  step("Dense prediction asks for a label at EVERY pixel - how far is it, which way does the surface face, what class is it.", "One input image, three dense tasks, one architecture.", function (g) {
    head(g, "One image, three dense predictions");
    S("rect", { x: 90, y: 190, width: 230, height: 172, fill: C.line, rx: 6 }, g);
    S("rect", { x: 104, y: 204, width: 90, height: 66, fill: "#1c2530", stroke: C.dim, rx: 3 }, g);
    S("rect", { x: 204, y: 204, width: 102, height: 66, fill: "#222d3a", stroke: C.dim, rx: 3 }, g);
    S("path", { d: "M 104 270 L 150 240 L 194 270 Z", fill: "#2a3644" }, g);
    S("circle", { cx: 270, cy: 232, r: 14, fill: "#33414f" }, g);
    S("rect", { x: 104, y: 300, width: 202, height: 48, fill: "#1c2530", stroke: C.dim, rx: 3 }, g);
    TX(g, 205, 392, "RGB input, 320 x 240", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    var tasks = [
      ["Depth", "1 channel per pixel (log depth)", C.teal],
      ["Surface normals", "3 channels (unit x, y, z)", C.blue],
      ["Semantic class", "C channels + pixelwise softmax", C.purple]
    ];
    for (var i = 0; i < 3; i++) {
      var y = 178 + i * 74;
      arrow(g, 330, 276, 420, y + 28, C.dim);
      chip(g, 430, y, 420, 56, tasks[i][0] + " - " + tasks[i][1], tasks[i][2]);
    }
    var frame = S("rect", { x: 90, y: 190, width: 230, height: 172, fill: "none", stroke: C.orange, "stroke-width": 2, rx: 6 }, g);
    chip(g, 90, 428, 760, 40, "SAME TRUNK FOR ALL THREE - ONLY OUTPUT CHANNELS AND LOSSES DIFFER.", C.orange);
    return {
      update: function (tt) {
        frame.setAttribute("stroke-opacity", String(0.35 + 0.65 * Math.abs(Math.sin(tt * 2))));
      }
    };
  });
  step("Scale 1 sees the WHOLE image: an ImageNet CNN plus two FC layers, reshaped to a coarse map - every unit has full context.", "Scale 1: AlexNet or VGG variant, initialized on ImageNet.", function (g) {
    head(g, "Scale 1: the full-image view");
    S("rect", { x: 70, y: 200, width: 150, height: 112, fill: C.line, rx: 6 }, g);
    TX(g, 145, 250, "image", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    TX(g, 145, 272, "320 x 240", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 228, 256, 290, 256, C.teal);
    S("rect", { x: 300, y: 200, width: 238, height: 112, fill: "none", stroke: C.teal, "stroke-width": 2, rx: 8 }, g);
    TX(g, 419, 244, "ImageNet CNN", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 419, 268, "+ 2 FC layers", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 419, 294, "(whole image)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 546, 256, 602, 256, C.blue);
    S("rect", { x: 610, y: 214, width: 90, height: 70, fill: "#141b23", stroke: C.blue, rx: 4 }, g);
    for (var r = 0; r < 4; r++) for (var c = 0; c < 5; c++) {
      S("rect", { x: 616 + c * 16, y: 220 + r * 15, width: 13, height: 12, fill: c % 2 ? C.blue : "#1f4a74", "fill-opacity": 0.55 }, g);
    }
    TX(g, 655, 306, "1/16 map, 64 ch", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 708, 250, 770, 250, C.purple);
    chip(g, 780, 224, 130, 56, "upsample x4", C.purple);
    TX(g, 70, 170, "coarse but GLOBAL - each output unit sees the entire scene", { "font-size": 14, fill: C.sub });
    chip(g, 70, 380, 840, 40, "PROBE: SCALE 1 ALONE GIVES THE BIGGEST GEOMETRY GAIN (RMS LOG DEPTH 0.218 VS 0.198 FULL).", C.teal);
    return { update: function () { } };
  });
  step("Scale 2 concatenates the coarse map with a conv/pool layer on the original image at finer stride - global context meets local detail.", "Scale 2: prediction at mid resolution, 55 x 74.", function (g) {
    head(g, "Scale 2: context plus detail");
    chip(g, 70, 180, 200, 64, "coarse map, scale 1", C.teal);
    chip(g, 70, 290, 200, 64, "conv/pool, finer stride", C.blue);
    arrow(g, 280, 212, 380, 250, C.dim);
    arrow(g, 280, 322, 380, 284, C.dim);
    TX(g, 330, 236, "concat", { "font-size": 13, fill: C.sub });
    chip(g, 390, 224, 220, 86, "convolutional stack", C.purple);
    arrow(g, 620, 266, 690, 266, C.orange);
    S("rect", { x: 700, y: 224, width: 130, height: 86, fill: "#141b23", stroke: C.orange, rx: 4 }, g);
    for (var r = 0; r < 6; r++) for (var c = 0; c < 9; c++) {
      S("rect", { x: 706 + c * 13, y: 230 + r * 13, width: 10, height: 10, fill: (r + c) % 3 === 0 ? C.orange : "#3a2c14", "fill-opacity": 0.6 }, g);
    }
    TX(g, 765, 332, "55 x 74 prediction", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 70, 150, "each output location now mixes the global layout with a detailed local crop", { "font-size": 14, fill: C.sub });
    chip(g, 70, 400, 840, 40, "SCALES 1 + 2 TRAIN JOINTLY FROM THE START - SIMPLER THAN TWO-STAGE, AND BETTER.", C.teal);
    return { update: function () { } };
  });
  step("Scale 3 refines once more at finer stride to half-input resolution; trained on random 74x55 crops for a 3x speedup.", "Scale 3: the densest scale, trained on crops.", function (g) {
    head(g, "Scale 3: finer still, then done");
    chip(g, 70, 180, 210, 60, "scale-2 output 55 x 74", C.orange);
    chip(g, 70, 280, 210, 60, "conv/pool, finest stride", C.blue);
    arrow(g, 290, 210, 380, 246, C.dim);
    arrow(g, 290, 310, 380, 276, C.dim);
    TX(g, 330, 234, "concat", { "font-size": 13, fill: C.sub });
    chip(g, 390, 220, 190, 80, "small conv stack", C.purple);
    arrow(g, 590, 260, 650, 260, C.teal);
    S("rect", { x: 660, y: 220, width: 150, height: 80, fill: "#141b23", stroke: C.teal, rx: 4 }, g);
    TX(g, 735, 255, "half-resolution", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
    TX(g, 735, 277, "dense prediction", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
    S("rect", { x: 655, y: 336, width: 66, height: 42, fill: C.line, rx: 3 }, g);
    var crop = S("rect", { x: 658, y: 340, width: 22, height: 15, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 732, 350, "phase 2: scale 3 on random crops", { "font-size": 13, fill: C.sub });
    TX(g, 732, 370, "(74 x 55, 3x faster training)", { "font-size": 12, fill: C.dim });
    TX(g, 70, 150, "scales 1 + 2 are frozen while scale 3 learns; two-phase SGD keeps the fine scale stable", { "font-size": 14, fill: C.sub });
    chip(g, 70, 400, 840, 40, "OUTPUT AT 147 x 109 ON NYU: 1 CHANNEL (DEPTH), 3 (NORMALS) OR C (CLASSES).", C.orange);
    return {
      update: function (tt) {
        var x = 658 + 41 * (0.5 + 0.5 * Math.sin(tt * 1.3));
        var y = 340 + 24 * (0.5 + 0.5 * Math.sin(tt * 0.9 + 1));
        crop.setAttribute("x", String(x));
        crop.setAttribute("y", String(y));
      }
    };
  });
  step("Shared trunk, three losses: depth gets a scale-invariant term plus gradient matching; normals a dot product; classes a softmax cross-entropy.", "Only the head and loss change per task.", function (g) {
    head(g, "Three heads, three losses");
    var cols = [
      ["DEPTH", C.teal, ["1 channel: log depth", "L = var(d) + grad matching", "ignores global offset;", "gradients sharpen edges"]],
      ["NORMALS", C.blue, ["3 channels, L2-normalized", "L = -mean N . N*", "unit vectors: dot = cos(angle)", "penalizes direction only"]],
      ["CLASSES", C.purple, ["C channels", "pixelwise softmax -> L = -log p(true)", "class reweighting on", "imbalanced data (Sift Flow)"]]
    ];
    for (var i = 0; i < 3; i++) {
      var x = 70 + i * 290;
      chip(g, x, 170, 260, 44, cols[i][0], cols[i][1]);
      for (var j = 0; j < 4; j++) {
        TX(g, x + 14, 252 + j * 26, cols[i][2][j], { "font-size": 13, fill: j ? C.sub : C.ink });
      }
    }
    TX(g, 70, 150, "depth and normals outputs of the shared model can even be swapped as extra INPUT channels (NYU 13-class: 53.1 -> 65.1)", { "font-size": 14, fill: C.sub });
    chip(g, 70, 400, 840, 40, "HYPERPARAMETERS TRANSFER NEARLY UNCHANGED ACROSS THE THREE TASKS.", C.orange);
    return { update: function () { } };
  });
  step("Records on NYUDepth at publication: depth, normals and segmentation all improved together with one model family.", "Results, NYUDepth v2 and NYU 13-class.", function (g) {
    head(g, "One cascade, three records");
    var rows = [
      ["depth RMS(log)  (lower)", "0.283", "0.214", C.teal],
      ["depth thresh acc 1.25  (higher)", "0.614", "0.769", C.teal],
      ["normals mean angle  (deg)", "26.9", "20.9", C.blue],
      ["13-class pixel acc  (%)", "54.2", "75.4", C.purple]
    ];
    TX(g, 120, 182, "metric", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 520, 182, "before", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    TX(g, 660, 182, "this paper", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    for (var i = 0; i < 4; i++) {
      var y = 216 + i * 40;
      TX(g, 120, y, rows[i][0], { "font-size": 14, fill: C.sub });
      TX(g, 520, y, rows[i][1], { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 660, y, rows[i][2], { "font-size": 15, "font-weight": 700, fill: rows[i][3], "text-anchor": "middle" });
    }
    TX(g, 120, 396, "before = 2014 two-stage model / Hermans et al.; this paper = multi-scale VGG", { "font-size": 12, fill: C.dim });
    chip(g, 70, 424, 840, 40, "GLOBAL CONTEXT FIRST, LOCAL DETAIL SECOND - A RECIPE THAT OUTLIVED THE PAPER.", C.orange);
    return { update: function () { } };
  });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Depth, Normals and Labels with a Common Multi-Scale CNN", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Coarse-to-fine: a full-image view first, then finer scales refine into one dense prediction.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();

