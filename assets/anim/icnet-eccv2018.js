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
  // Scene 1: the speed-accuracy problem
  step("Speed vs accuracy on Cityscapes: fast nets lose accuracy, accurate nets run ~1 s per HD image.",
    "Fig. 1: layer time tracks feature-map size; naive input downsampling costs up to 12 mIoU.",
    (g) => {
      S("rect", { x: 60, y: 170, width: 380, height: 270, fill: "none", stroke: C.line, "stroke-width": 1 }, g);
      S("rect", { x: 355, y: 170, width: 85, height: 270, fill: C.teal, opacity: 0.06 }, g);
      S("line", { x1: 355, y1: 170, x2: 355, y2: 440, stroke: C.teal, "stroke-width": 1, "stroke-dasharray": "5 5" }, g);
      TX(g, 362, 186, "real-time", { "font-size": 12, fill: C.teal });
      TX(g, 60, 462, "fps (log)", { "font-size": 12, fill: C.dim });
      TX(g, 40, 165, "mIoU", { "font-size": 12, fill: C.dim });
      var pts = [
        ["PSPNet22 81.2 / 0.78fps", 160, 212, C.sub], ["FRRN 71.8 / 2.1fps", 216, 277, C.sub],
        ["DeepLab 63.1 / 0.25fps", 80, 335, C.sub], ["SegNet 57.0 / 16.7fps", 322, 377, C.sub],
        ["ENet 58.3 / 76.9fps", 392, 368, C.sub], ["ICNet 69.5 / 30.3fps", 355, 293, C.teal]
      ];
      var dots = pts.map(function (p) {
        var d = S("circle", { cx: p[1], cy: p[2], r: p[3] === C.teal ? 9 : 5, fill: p[3] }, g);
        var left = p[0].indexOf("SegNet") === 0;
        TX(g, left ? p[1] - 12 : p[1] + 12, p[2] + 4, p[0], { "font-size": 12, fill: p[3] === C.teal ? C.teal : C.dim, "text-anchor": left ? "end" : "start" });
        return d;
      });
      TX(g, 520, 170, "time per layer (Eq. 1)", { "font-size": 14, fill: C.sub });
      var hs = [200, 150, 105, 65, 40], lb = ["1/2 map", "1/4", "1/8", "1/16", "1/32"], bars = [];
      hs.forEach(function (h, i) {
        var b = S("rect", { x: 540 + i * 70, y: 430, width: 44, height: 0, fill: i === 0 ? C.red : C.blue }, g);
        TX(g, 540 + i * 70 + 22, 452, lb[i], { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
        bars.push(b);
      });
      TX(g, 540, 210, "big maps cost most", { "font-size": 13, fill: C.orange });
      return { update: function (tt) {
        dots.forEach(function (d, i) { d.setAttribute("opacity", clamp(tt * 6 - i, 0, 1)); });
        bars.forEach(function (b, i) { var e = ease(clamp(tt * 5 - i * 0.6, 0, 1)); b.setAttribute("height", hs[i] * e); b.setAttribute("y", 430 - hs[i] * e); });
      } };
    });

  // Scene 2: the cascade
  step("One network, three resolutions: the heavy backbone only ever sees a 1/4 image.",
    "Fig. 2: cascade branches at 1/4, 1/2 and full resolution; CFF carries coarse semantics down.",
    (g) => {
      var lanes = [
        [170, "1/4 image", "Heavy CNN (DR8)", "1/32 feats", C.red],
        [265, "1/2 image", "Light CNN", "1/8 feats", C.blue],
        [360, "full image", "Light CNN", "1/4 feats", C.blue]
      ];
      var gs = [];
      lanes.forEach(function (L, i) {
        var gg = S("g", {}, g);
        chip(gg, 60, L[0], 105, 32, L[1], C.sub);
        arrow(gg, 165, L[0] + 16, 225, L[0] + 16);
        chip(gg, 225, L[0], 165, 32, L[2], L[4]);
        arrow(gg, 390, L[0] + 16, 450, L[0] + 16);
        chip(gg, 450, L[0], 105, 32, L[3], C.sub);
        if (i < 2) {
          chip(gg, 600, L[0] + 34, 150, 34, "CFF: x2 up + dil3x3", C.orange);
          arrow(gg, 555, L[0] + 16, 640, L[0] + 34, C.orange);
          arrow(gg, 640, L[0] + 68, 307, lanes[i + 1][0] - 2, C.orange);
        }
        gs.push(gg);
      });
      S("line", { x1: 300, y1: 202, x2: 300, y2: 265, stroke: C.purple, "stroke-width": 2, "stroke-dasharray": "4 4" }, g);
      TX(g, 310, 240, "share weights: 17 layers", { "font-size": 12, fill: C.purple });
      chip(g, 770, 360, 130, 32, "x4 up: test only", C.purple);
      arrow(g, 555, 376, 770, 376, C.purple);
      TX(g, 60, 440, "33 ms total on 1024 x 2048 (30.3 fps), 1.6 GB", { "font-size": 14, fill: C.ink });
      return { update: function (tt) {
        gs.forEach(function (gg, i) { gg.setAttribute("opacity", clamp(tt * 4 - i, 0, 1)); });
      } };
    });

  // Scene 3: CFF unit
  step("Cascade feature fusion: a dilated 3x3 conv buys a 7x7 receptive field for 9 taps.",
    "Fig. 3: bilinear x2 upsample + dilated conv + 1x1 projection, each with BN, then sum and ReLU.",
    (g) => {
      chip(g, 70, 190, 100, 34, "F1 (1/32)", C.sub);
      arrow(g, 170, 207, 240, 207, C.orange);
      TX(g, 178, 196, "bilinear x2", { "font-size": 12, fill: C.orange });
      chip(g, 240, 190, 170, 34, "DILATED 3x3, d=2", C.orange);
      chip(g, 240, 232, 170, 30, "BATCH NORM", C.dim);
      chip(g, 70, 300, 100, 34, "F2 (branch)", C.blue);
      arrow(g, 170, 317, 240, 317, C.blue);
      chip(g, 240, 300, 170, 34, "PROJECTION 1x1", C.blue);
      chip(g, 240, 342, 170, 30, "BATCH NORM", C.dim);
      arrow(g, 410, 247, 480, 262, C.sub);
      arrow(g, 410, 357, 480, 282, C.sub);
      chip(g, 480, 252, 90, 40, "SUM", C.ink);
      arrow(g, 570, 272, 630, 272);
      chip(g, 630, 252, 90, 40, "ReLU", C.ink);
      arrow(g, 720, 272, 780, 272);
      chip(g, 780, 255, 90, 34, "F2'", C.teal);
      chip(g, 480, 150, 90, 30, "LABEL", C.sub);
      arrow(g, 570, 165, 640, 165, C.red);
      chip(g, 640, 150, 130, 30, "classifier 1x1", C.red);
      arrow(g, 770, 165, 793, 165, C.red);
      chip(g, 793, 150, 77, 30, "loss", C.red);
      TX(g, 640, 205, "train only, weight lambda", { "font-size": 12, fill: C.red });
      var note = TX(g, 70, 420, "7x7 deconv would pay 49 taps; this pays 9.", { "font-size": 14, fill: C.ink });
      return { update: function (tt) { note.setAttribute("opacity", ease(tt)); } };
    });

  // Scene 4: CLG
  step("Cascade label guidance teaches each light branch to speak classes at its own scale.",
    "Sec. 3.4, Eq. 2: cross-entropy on 1/16, 1/8 and 1/4 maps with weights 0.4, 0.4, 1; dropped at test.",
    (g) => {
      var rows = [["top fused map (1/16)", 180, "0.4"], ["medium map (1/8)", 255, "0.4"], ["fine map (1/4)", 330, "1"]];
      var losses = [];
      rows.forEach(function (r, i) {
        chip(g, 80, r[1], 200, 32, r[0], C.sub);
        arrow(g, 280, r[1] + 16, 420, r[1] + 16, C.red);
        var lc = chip(g, 420, r[1], 130, 32, "loss lambda=" + r[2], C.red);
        losses.push(lc);
      });
      arrow(g, 550, 196, 640, 250, C.red);
      arrow(g, 550, 271, 640, 262, C.red);
      arrow(g, 550, 346, 640, 275, C.red);
      chip(g, 640, 240, 150, 40, "L (Eq. 2)", C.orange);
      chip(g, 80, 400, 560, 40, "guidance abandoned at test time", C.purple);
      return { update: function (tt) {
        losses.forEach(function (l, i) { l.setAttribute("opacity", 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tt * 6 + i * 2))); });
      } };
    });

  // Scene 5: ablation
  step("Every added branch buys accuracy for a few milliseconds; CLG makes CFF competitive.",
    "Tables 2-3: sub4 -> sub24 -> sub124 add 8.1 mIoU for 15 ms; CFF+CLG ties DC7 at 5 ms less.",
    (g) => {
      TX(g, 70, 175, "branches: mIoU (bar) and ms", { "font-size": 14, fill: C.sub });
      var bl = [["sub4", 59.6, 18], ["sub24", 66.5, 25], ["sub124", 67.7, 33], ["baseline", 67.9, 170]];
      var bs = [];
      bl.forEach(function (b, i) {
        TX(g, 70, 212 + i * 52, b[0], { "font-size": 13, fill: b[0] === "sub124" ? C.teal : C.sub });
        var r = S("rect", { x: 170, y: 196 + i * 52, width: 0, height: 22, fill: b[0] === "sub124" ? C.teal : C.blue }, g);
        TX(g, 330, 212 + i * 52, b[1] + " / " + b[2] + " ms", { "font-size": 12, fill: C.dim });
        bs.push(r);
      });
      TX(g, 560, 175, "fusion time (ms)", { "font-size": 14, fill: C.sub });
      var br = [["CFF no CLG", 66.8, 33], ["CFF+CLG", 67.7, 33], ["DC7 deconv", 68.0, 38]];
      var rs = [];
      br.forEach(function (b, i) {
        TX(g, 560, 212 + i * 52, b[0], { "font-size": 13, fill: b[0] === "CFF+CLG" ? C.teal : C.sub });
        var r = S("rect", { x: 680, y: 196 + i * 52, width: 0, height: 22, fill: b[0] === "CFF+CLG" ? C.teal : C.purple }, g);
        TX(g, 820, 212 + i * 52, b[1], { "font-size": 12, fill: C.dim });
        rs.push(r);
      });
      chip(g, 240, 400, 480, 42, "CLG adds +0.9 mIoU for free at 33 ms", C.orange);
      return { update: function (tt) {
        bs.forEach(function (r, i) { r.setAttribute("width", ease(clamp(tt * 4 - i * 0.5, 0, 1)) * (bl[i][1] - 50) * 8); });
        rs.forEach(function (r, i) { r.setAttribute("width", ease(clamp(tt * 4 - i * 0.5, 0, 1)) * br[i][2] * 3.5); });
      } };
    });

  // Scene 6: takeaway
  step("The Pareto point: high accuracy that still runs at 30 fps on HD input.",
    "Table 4: ICNet 69.5 mIoU at 30.3 fps; gains concentrate on traffic lights and poles.",
    (g) => {
      var rows = [["PSPNet22", "81.2", "0.78 fps", C.sub], ["FRRN", "71.8", "2.1 fps", C.sub], ["ICNet", "69.5", "30.3 fps", C.teal], ["ENet", "58.3", "76.9 fps", C.sub]];
      rows.forEach(function (r, i) {
        TX(g, 80, 200 + i * 44, r[0], { "font-size": 15, fill: r[3], "font-weight": r[3] === C.teal ? 800 : 400 });
        TX(g, 220, 200 + i * 44, r[1] + " mIoU", { "font-size": 14, fill: r[3] });
        TX(g, 340, 200 + i * 44, r[2], { "font-size": 14, fill: r[3] });
      });
      TX(g, 560, 180, "small objects sharpen", { "font-size": 14, fill: C.sub });
      ["sub4", "sub24", "sub124"].forEach(function (n, i) {
        chip(g, 545 + i * 115, 200, 100, 34, n, i === 2 ? C.teal : C.sub);
        S("circle", { cx: 595 + i * 115, cy: 262, r: 3 + i * 2, fill: C.orange }, g);
        if (i < 2) arrow(g, 645 + i * 115, 217, 660 + i * 115, 217);
      });
      var hc = chip(g, 150, 380, 660, 46, "Heavy CNN on few pixels + light CNNs on many = real-time", C.teal);
      return { update: function (tt) { hc.setAttribute("opacity", ease(clamp(tt * 2 - 0.8, 0, 1))); } };
    });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "ICNet for Real-Time Semantic Segmentation on High-Resolution Images", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Heavy CNN on a 1/4 image, light CNNs at half and full; CFF fuses, CLG supervises.", { "font-size": 16, fill: C.sub });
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

