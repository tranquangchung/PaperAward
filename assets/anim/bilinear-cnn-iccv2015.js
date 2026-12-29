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
  step("The whole model", "one image -> two CNN views -> outer products -> linear classifier", function (g) {
    head(g, "B-CNN: no parts, no boxes, no deep fine-tuning of heads");
    var img = S("rect", { x: 50, y: 200, width: 130, height: 130, rx: 8, fill: "#16324a", stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 115, 355, "image 448x448", { "font-size": 13, "text-anchor": "middle" });
    var mA = S("rect", { x: 260, y: 165, width: 190, height: 56, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 355, 189, "M-Net", { "font-size": 15, "text-anchor": "middle", fill: C.blue, "font-weight": 700 });
    TX(g, 355, 209, "AlexNet conv5 + relu", { "font-size": 12, "text-anchor": "middle" });
    var mB = S("rect", { x: 260, y: 285, width: 190, height: 56, rx: 8, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
    TX(g, 355, 309, "D-Net", { "font-size": 15, "text-anchor": "middle", fill: C.red, "font-weight": 700 });
    TX(g, 355, 329, "VGG conv5_4 + relu", { "font-size": 12, "text-anchor": "middle" });
    var pool = S("rect", { x: 520, y: 222, width: 170, height: 62, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 605, 247, "bilinear pooling", { "font-size": 14, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
    TX(g, 605, 268, "x = A^T B  (512x512)", { "font-size": 12, "text-anchor": "middle" });
    var clf = S("rect", { x: 760, y: 230, width: 150, height: 46, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 835, 258, "linear SVM", { "font-size": 14, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
    arrow(g, 185, 240, 255, 200, C.blue); arrow(g, 185, 290, 255, 306, C.red);
    arrow(g, 455, 200, 515, 240, C.teal); arrow(g, 455, 306, 515, 268, C.teal);
    arrow(g, 695, 253, 755, 253, C.orange);
    var dot = S("circle", { cx: 0, cy: 0, r: 5, fill: C.orange }, g);
    TX(g, 700, 320, "only image labels at train time", { "font-size": 13, fill: C.dim });
    chip(g, 40, 420, 880, 44, "TWO SHALLOW CNN VIEWS + OUTER PRODUCTS REPLACE PART DETECTORS.", C.orange);
    return { update: function (tt) {
      var p = (tt * 0.35) % 1;
      var seg = p * 3;
      if (seg < 1) { dot.setAttribute("cx", lerp(190, 255, seg)); dot.setAttribute("cy", lerp(238, 200, seg)); }
      else if (seg < 2) { var q = seg - 1; dot.setAttribute("cx", lerp(455, 515, q)); dot.setAttribute("cy", lerp(205, 240, q)); }
      else { var r = seg - 2; dot.setAttribute("cx", lerp(695, 755, r)); dot.setAttribute("cy", 253); }
      var pl = 0.5 + 0.5 * Math.sin(tt * 2);
      mA.setAttribute("stroke-width", 2 + pl); pool.setAttribute("stroke-width", 2 + pl);
    } };
  });
  step("Feature extraction", "truncate pretrained CNNs at their last conv layer", function (g) {
    head(g, "Both streams stop early: under 10% of the parameters");
    TX(g, 60, 175, "448x448 image", { "font-size": 14, fill: C.ink });
    S("rect", { x: 60, y: 190, width: 120, height: 120, rx: 8, fill: "#16324a", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 250, 195, "M-Net grid", { "font-size": 14, fill: C.blue, "font-weight": 700 });
    var ga = S("g", {}, g), gb = S("g", {}, g), i, j;
    for (i = 0; i < 9; i++) for (j = 0; j < 5; j++) {
      S("rect", { x: 250 + i * 14, y: 210 + j * 14, width: 11, height: 11, fill: C.blue, opacity: 0.35 + 0.5 * ((i * 5 + j) % 7) / 7 }, ga);
      S("rect", { x: 250 + i * 14, y: 300 + j * 14, width: 11, height: 11, fill: C.red, opacity: 0.35 + 0.5 * ((i * 3 + j * 5) % 7) / 7 }, gb);
    }
    TX(g, 250, 292, "27x27 locations", { "font-size": 12, fill: C.sub });
    TX(g, 250, 382, "28x28 grid, drop a row + column", { "font-size": 12, fill: C.sub });
    arrow(g, 185, 230, 245, 230, C.blue); arrow(g, 185, 280, 245, 320, C.red);
    var cell = S("rect", { x: 250, y: 210, width: 13, height: 13, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    var cell2 = S("rect", { x: 250, y: 300, width: 13, height: 13, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 420, 230, "each cell = one", { "font-size": 13, fill: C.sub });
    TX(g, 420, 250, "512-d feature vector", { "font-size": 13, fill: C.sub });
    TX(g, 420, 320, "matching locations pair", { "font-size": 13, fill: C.orange });
    TX(g, 420, 340, "across the two streams", { "font-size": 13, fill: C.orange });
    chip(g, 40, 420, 880, 44, "512 FEATURES PER LOCATION FROM SHALLOW TRUNKS - MOST CNN CAPACITY KEPT.", C.teal);
    return { update: function (tt) {
      var k = Math.floor((tt * 1.2)) % 45;
      var cx = 250 + (k % 9) * 14, cy = 210 + Math.floor(k / 9) * 14;
      cell.setAttribute("x", cx); cell.setAttribute("y", cy);
      cell2.setAttribute("x", cx); cell2.setAttribute("y", cy + 90);
    } };
  });
  step("The key operation", "outer product: every channel pair gets a coordinate", function (g) {
    head(g, "One location: f_A^T f_B writes down all interactions");
    var i;
    TX(g, 240, 175, "stream A (512-d)", { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 430, 175, "stream B (512-d)", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
    for (i = 0; i < 8; i++) {
      S("rect", { x: 200, y: 195 + i * 22, width: 80, height: 16, fill: C.blue, opacity: 0.3 + 0.6 * (0.5 + 0.5 * Math.sin(i * 1.7)) }, g);
      S("rect", { x: 390, y: 195 + i * 22, width: 80, height: 16, fill: C.red, opacity: 0.3 + 0.6 * (0.5 + 0.5 * Math.sin(i * 2.3 + 1)) }, g);
    }
    var cells = [], r, c;
    for (r = 0; r < 8; r++) { cells[r] = []; for (c = 0; c < 8; c++) {
      cells[r][c] = S("rect", { x: 545 + c * 26, y: 195 + r * 22, width: 22, height: 18, fill: C.teal, opacity: 0.06 }, g);
    } }
    TX(g, 649, 390, "pooled matrix cell (i, j)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var l1 = S("line", { x1: 0, y1: 0, x2: 0, y2: 0, stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
    TX(g, 760, 210, "(head, yellow)", { "font-size": 13, fill: C.ink });
    TX(g, 760, 232, "(wing, dark)", { "font-size": 13, fill: C.ink });
    TX(g, 760, 254, "each pairing gets", { "font-size": 13, fill: C.sub });
    TX(g, 760, 276, "its own vote", { "font-size": 13, fill: C.sub });
    TX(g, 240, 415, "sum-pooling only knows 'yellow present'", { "font-size": 13, fill: C.dim });
    chip(g, 40, 440, 880, 28, "SUM-POOLING LOSES INTERACTIONS; THE OUTER PRODUCT KEEPS EVERY PAIRING.", C.orange);
    return { update: function (tt) {
      var k = Math.floor(tt * 2.2) % 64;
      var r = Math.floor(k / 8), c = k % 8;
      for (var rr = 0; rr < 8; rr++) for (var cc = 0; cc < 8; cc++) {
        cells[rr][cc].setAttribute("opacity", (rr === r && cc === c) ? 0.95 : 0.06 + 0.25 * Math.abs(Math.sin(rr * 1.3 + cc)));
      }
      l1.setAttribute("opacity", 0.7);
      l1.setAttribute("x1", 285); l1.setAttribute("y1", 203 + r * 22);
      l1.setAttribute("x2", 545 + c * 26 + 11); l1.setAttribute("y2", 204 + r * 22);
    } };
  });
  step("Pool and normalize", "sum over locations, tame the tails", function (g) {
    head(g, "Sum, signed square-root, L2: from 262,144 raw numbers to a vector");
    var tiles = [], i;
    for (i = 0; i < 6; i++) tiles.push(S("rect", { x: 60 + i * 56, y: 190, width: 44, height: 44, rx: 6, fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0.25 }, g));
    TX(g, 200, 270, "729 locations summed", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g, 200, 290, "x = A^T B", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    arrow(g, 394, 212, 432, 212, C.teal);
    var bars = [], bx;
    for (i = 0; i < 14; i++) bars.push(S("rect", { x: 440 + i * 15, y: 240, width: 11, height: 4, fill: C.orange }, g));
    TX(g, 543, 275, "signed sqrt compresses tails", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    arrow(g, 660, 212, 720, 212, C.teal);
    var ball = S("circle", { cx: 790, cy: 215, r: 40, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 790, 275, "L2 norm: unit sphere", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g, 440, 330, "mAP with both: 76.3", { "font-size": 15, fill: C.teal, "font-weight": 700 });
    TX(g, 440, 355, "no normalization: 63.8", { "font-size": 15, fill: C.red });
    TX(g, 440, 380, "sqrt alone: 72.4  L2 alone: 72.6", { "font-size": 13, fill: C.sub });
    chip(g, 40, 430, 880, 40, "THE DESCRIPTOR IS HEAVY-TAILED; NORMALIZATION MAKES MARGINS MEANINGFUL.", C.orange);
    return { update: function (tt) {
      var k = Math.floor(tt * 2) % 6;
      for (var t = 0; t < 6; t++) tiles[t].setAttribute("opacity", t === k ? 0.95 : 0.25);
      var sq = 0.5 + 0.5 * Math.sin(tt * 1.5);
      for (var b = 0; b < 14; b++) {
        var h = 4 + 60 * Math.abs(Math.sin(b * 1.9 + 0.4)) * (0.4 + 0.6 * sq);
        bars[b].setAttribute("height", h); bars[b].setAttribute("y", 244 - h);
      }
      ball.setAttribute("r", 40 + 3 * Math.sin(tt * 2));
    } };
  });
  step("Learning", "gradients split with two matrix multiplications", function (g) {
    head(g, "Because pooling is a product, training is cheap");
    TX(g, 120, 200, "dL/dA = B (dL/dx)^T", { "font-size": 18, fill: C.blue, "font-weight": 700 });
    TX(g, 120, 240, "dL/dB = A (dL/dx)", { "font-size": 18, fill: C.red, "font-weight": 700 });
    var mA = S("rect", { x: 620, y: 165, width: 170, height: 50, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 705, 195, "M-Net trunk", { "font-size": 14, "text-anchor": "middle", fill: C.blue });
    var mB = S("rect", { x: 620, y: 260, width: 170, height: 50, rx: 8, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
    TX(g, 705, 290, "D-Net trunk", { "font-size": 14, "text-anchor": "middle", fill: C.red });
    var pool = S("rect", { x: 460, y: 212, width: 110, height: 50, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 515, 242, "x = A^T B", { "font-size": 13, "text-anchor": "middle", fill: C.teal });
    var f1 = arrow(g, 615, 190, 575, 225, C.blue), f2 = arrow(g, 615, 285, 575, 250, C.red);
    var fb = arrow(g, 455, 237, 330, 225, C.orange);
    TX(g, 150, 300, "backprop through the bilinear layer", { "font-size": 14, fill: C.sub });
    TX(g, 150, 325, "= two matrix products, like any layer", { "font-size": 14, fill: C.sub });
    TX(g, 620, 350, "fine-tune: lr 0.001, 45-100 epochs", { "font-size": 14, fill: C.orange });
    TX(g, 620, 375, "logistic regression initializes first", { "font-size": 13, fill: C.dim });
    chip(g, 40, 430, 880, 40, "JOINT FINE-TUNING OF BOTH TRUNKS + HEAD, END TO END.", C.teal);
    return { update: function (tt) {
      var pl = 0.5 + 0.5 * Math.sin(tt * 2.4);
      mA.setAttribute("stroke-width", 2 + pl); mB.setAttribute("stroke-width", 2 + pl);
      fb.setAttribute("opacity", 0.4 + 0.6 * pl);
    } };
  });
  step("Results", "birds (CUB-200-2011), mean per-class accuracy, w/ fine-tuning", function (g) {
    head(g, "Bilinear beats part-based state of the art with image labels only");
    var rows = [
      ["B-CNN (D,M)", 80.9, C.teal], ["B-CNN (M,M)", 72.5, C.teal],
      ["SOTA (prior)", 75.7, C.dim], ["FV-CNN (D)", 68.7, C.sub],
      ["FC-CNN (M)", 55.6, C.sub], ["FV-SIFT", 12.8, C.dim]
    ];
    var bars = [], i;
    for (i = 0; i < rows.length; i++) {
      TX(g, 70, 198 + i * 42, rows[i][0], { "font-size": 15, fill: rows[i][2] });
      bars.push(S("rect", { x: 260, y: 184 + i * 42, width: 4, height: 20, rx: 3, fill: rows[i][2] }, g));
    }
    var valTx = TX(g, 280, 198, "", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    TX(g, 70, 163, "8 fps on a Tesla K40 - barely slower than one D-Net", { "font-size": 13, fill: C.dim });
    chip(g, 40, 424, 880, 40, "SECOND-ORDER POOLING OF GENERIC FEATURES BEATS PARTS + FIRST ORDER.", C.orange);
    return { update: function (tt) {
      var p = tt * 6;
      var k = clamp(Math.floor(p), 0, rows.length - 1);
      var w = 3 + 560 * (rows[k][1] / 100) * ease(clamp(p - k, 0, 1));
      for (var b = 0; b < rows.length; b++) {
        var target = b < k ? 3 + 560 * rows[b][1] / 100 : (b === k ? w : 4);
        bars[b].setAttribute("width", target);
      }
      valTx.textContent = rows[k][1].toFixed(1);
      valTx.setAttribute("x", 270 + 560 * rows[k][1] / 100 + 8);
      valTx.setAttribute("y", 198 + k * 42);
    } };
  });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Bilinear CNN Models for Fine-Grained Visual Recognition", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Two CNN streams, per-location outer products, one normalized bilinear vector, a linear head.", { "font-size": 16, fill: C.sub });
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

