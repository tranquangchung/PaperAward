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
  // ---- Scene 1: center bias ----
  step("Padding breaks translation invariance, so zero-shift training learns a center prior.", "The loss never mentions position - the bias comes from the architecture.", function (g) {
    head(g, "Why deep nets fail: the center bias");
    function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
    var cells = [];
    function grid(ox, label, mode) {
      S("rect", { x: ox, y: 172, width: 13 * 14, height: 9 * 14, fill: "none", stroke: C.line, "stroke-width": 1 }, g);
      TX(g, ox + 91, 160, label, { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 700 });
      for (var r = 0; r < 9; r++) for (var c = 0; c < 13; c++) {
        var d2 = (c - 6) * (c - 6) + (r - 4) * (r - 4);
        var v = mode === 0 ? Math.exp(-d2 / 7) : 0.45 + 0.45 * pr(r * 13 + c);
        cells.push({ el: S("rect", { x: ox + c * 14 + 1, y: 172 + r * 14 + 1, width: 12, height: 12, fill: C.teal }, g), base: 0.06 + 0.9 * v });
      }
    }
    grid(60, "shift 0: prior collapses", 0);
    grid(430, "shift +/-32: prior spreads", 1);
    TX(g, 60, 330, "padding makes a feature depend on", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 348, "asymmetric context -> non-rigid shifts", { fill: C.sub, "font-size": 14 });
    TX(g, 430, 330, "random translations equalize the prior;", { fill: C.sub, "font-size": 14 });
    TX(g, 430, 348, "beyond ~64px it is effectively uniform", { fill: C.sub, "font-size": 14 });
    chip(g, 40, 382, 400, 34, "zero-shift training: VOT2018 EAO 0.14", C.red);
    chip(g, 40, 434, 880, 42, "the model answers 'the target is at the center', not 'where is the target?'", C.orange);
    return {
      update: function (t) {
        cells.forEach(function (cc, i) {
          cc.el.setAttribute("opacity", String(cc.base * clamp((t - (i % 117) * 0.003) * 3, 0, 1)));
        });
      }
    };
  });

  // ---- Scene 2: spatial-aware sampling ----
  step("Every forward pass crops the search region with a random translation.", "Template stays fixed; the offset is drawn from a uniform distribution.", function (g) {
    head(g, "Fix #1: spatial-aware sampling");
    S("rect", { x: 60, y: 185, width: 110, height: 110, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 115, 318, "template 127px (fixed)", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    S("rect", { x: 82, y: 218, width: 44, height: 44, rx: 4, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
    S("rect", { x: 250, y: 165, width: 190, height: 190, rx: 6, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 345, 378, "search 255px, random shift", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
    var tb = S("rect", { x: 320, y: 235, width: 50, height: 50, rx: 4, fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
    var passes = [[-62, -25], [40, -48], [12, 52], [-38, 30], [55, 8]];
    arrow(g, 176, 240, 244, 240, C.dim);
    var bars = [];
    for (var i = 0; i < 7; i++) {
      bars.push(S("rect", { x: 520 + i * 46, y: 300, width: 34, height: 0, fill: C.teal, opacity: 0.85 }, g));
    }
    S("line", { x1: 510, y1: 302, x2: 850, y2: 302, stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 680, 190, "positive prior over shifts", { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 700 });
    TX(g, 520, 330, "uniform after random translations - every offset", { fill: C.sub, "font-size": 13 });
    TX(g, 520, 352, "is a real training signal", { fill: C.sub, "font-size": 13 });
    TX(g, 520, 374, "this unlocks any ImageNet backbone (ResNet-50)", { fill: C.sub, "font-size": 13 });
    chip(g, 40, 434, 880, 42, "maximum shift s = 64 px; the learned heatmap stays position-agnostic", C.teal);
    return {
      update: function (t) {
        var k = Math.min(t * 5, passes.length - 1.001);
        var i0 = Math.floor(k), f = ease(k - i0);
        var ox = lerp(passes[i0][0], passes[(i0 + 1) % passes.length][0], f);
        var oy = lerp(passes[i0][1], passes[(i0 + 1) % passes.length][1], f);
        tb.setAttribute("x", String(320 + ox));
        tb.setAttribute("y", String(235 + oy));
        bars.forEach(function (b, j) {
          var gr = clamp((t - 0.3 - j * 0.03) * 6, 0, 1);
          b.setAttribute("height", String(72 * gr));
          b.setAttribute("y", String(300 - 72 * gr));
        });
      }
    };
  });

  // ---- Scene 3: architecture ----
  step("Two shared ResNet-50 branches feed three SiamRPN blocks on conv3, conv4, conv5.", "Each block correlates depth-wise, then scores and regression maps fuse.", function (g) {
    head(g, "Architecture: three layers, one shared backbone");
    var flow = [];
    function bx(x, y, w, h, l1, l2, col) {
      var b = S("g", {}, g);
      S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, b);
      TX(b, x + w / 2, y + (l2 ? 22 : h / 2 + 5), l1, { "text-anchor": "middle", fill: C.ink, "font-size": 14, "font-weight": 700 });
      if (l2) TX(b, x + w / 2, y + 41, l2, { "text-anchor": "middle", fill: C.sub, "font-size": 12 });
      flow.push(b);
      return b;
    }
    bx(40, 173, 130, 48, "template 127", null, C.teal);
    bx(40, 263, 130, 48, "search 255", "random shift", C.blue);
    bx(225, 216, 140, 56, "ResNet-50", "weight-shared", C.line);
    var ys = [166, 234, 302];
    for (var i = 0; i < 3; i++) bx(420, ys[i], 120, 48, "conv" + (i + 3), "1x1 -> 256ch", C.line);
    for (i = 0; i < 3; i++) bx(590, ys[i], 150, 48, "SiamRPN blk", "DW-XCorr", C.purple);
    bx(790, 216, 130, 56, "S_all, B_all", "Eq. 2 fusion", C.teal);
    arrow(g, 172, 197, 222, 228, C.dim);
    arrow(g, 172, 287, 222, 256, C.dim);
    for (i = 0; i < 3; i++) arrow(g, 367, 244, 416, ys[i] + 24, C.dim);
    for (i = 0; i < 3; i++) arrow(g, 542, ys[i] + 24, 586, ys[i] + 24, C.dim);
    for (i = 0; i < 3; i++) arrow(g, 742, ys[i] + 24, 786, 244, C.dim);
    TX(g, 420, 382, "per-channel correlation keeps channel semantics apart (cars vs faces)", { fill: C.sub, "font-size": 13 });
    chip(g, 40, 434, 880, 42, "anchors on the fused map: classification scores + box regression, decoded by NMS", C.teal);
    return {
      update: function (t) {
        flow.forEach(function (b, i) { b.setAttribute("opacity", clamp((t - i * 0.07) * 6, 0, 1)); });
      }
    };
  });

  // ---- Scene 4: parameter balance ----
  step("SiamRPN's up-channel head held 20M params vs 4M in the extractor.", "Depth-wise correlation rebalances the two halves.", function (g) {
    head(g, "Fix #3: UP-XCorr vs DW-XCorr");
    function row(y, label, val, col, wmax, t0) {
      TX(g, 60, y + 17, label, { fill: C.sub, "font-size": 14 });
      var b = S("rect", { x: 210, y: y, width: 0, height: 24, fill: col }, g);
      var vt = TX(g, 216, y + 17, val, { fill: C.ink, "font-size": 13, "font-weight": 700 });
      return { b: b, vt: vt, w: wmax, t0: t0 };
    }
    TX(g, 60, 178, "SiamRPN  (UP-XCorr)", { fill: C.red, "font-size": 15, "font-weight": 700 });
    var r1 = row(196, "extractor", "4M", C.teal, 60, 0);
    var r2 = row(230, "corr head", "20M", C.red, 300, 0.12);
    TX(g, 60, 300, "SiamRPN++  (DW-XCorr)", { fill: C.teal, "font-size": 15, "font-weight": 700 });
    var r3 = row(318, "extractor", "4M", C.teal, 60, 0.5);
    var r4 = row(352, "corr head", "~2M", C.teal, 30, 0.62);
    r4.b.setAttribute("opacity", 0.6);
    TX(g, 560, 200, "UP-XCorr: heavy shared conv + per-channel XCorr", { fill: C.sub, "font-size": 13 });
    TX(g, 560, 222, "-> head dominates, unstable training", { fill: C.sub, "font-size": 13 });
    TX(g, 560, 268, "DW-XCorr: z_c correlated with x_c, channel by channel,", { fill: C.sub, "font-size": 13 });
    TX(g, 560, 290, "then conv-bn-relu fusion; sibling unshared convs", { fill: C.sub, "font-size": 13 });
    TX(g, 560, 312, "-> stable: +2.3% EAO on VOT2018", { fill: C.sub, "font-size": 13 });
    chip(g, 40, 434, 880, 42, "~10x fewer head parameters; per-channel maps keep car/person/face semantics apart", C.teal);
    var all = [r1, r2, r3, r4];
    return {
      update: function (t) {
        all.forEach(function (r) {
          var gr = clamp((t - r.t0 - 0.02) * 3, 0, 1);
          r.b.setAttribute("width", String(r.w * gr));
          r.vt.setAttribute("x", String(210 + r.w * gr + 6));
          r.vt.setAttribute("opacity", String(gr));
        });
      }
    };
  });

  // ---- Scene 5: layer aggregation ----
  step("Score and regression maps from the three layers sum with learned weights.", "Separate alpha weights for scores, separate beta weights for boxes.", function (g) {
    head(g, "Layer-wise aggregation (Eq. 2)");
    var rows = [["conv3", "sharp edges", "a3"], ["conv4", "parts", "a4"], ["conv5", "whole object", "a5"]];
    var els = [];
    for (var i = 0; i < 3; i++) {
      var y = 175 + i * 66;
      els.push(chip(g, 70, y, 210, 40, rows[i][0] + " - " + rows[i][1], C.line));
      els.push(chip(g, 330, y, 80, 40, "x " + rows[i][2], C.purple));
    }
    var out = S("g", {}, g);
    S("rect", { x: 520, y: 200, width: 250, height: 96, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, out);
    TX(out, 645, 232, "S_all = sum_l a_l * S_l", { "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700 });
    TX(out, 645, 260, "B_all = sum_l b_l * B_l", { "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700 });
    TX(out, 645, 284, "weights learned end-to-end", { "text-anchor": "middle", fill: C.sub, "font-size": 12 });
    for (i = 0; i < 3; i++) {
      var yy = 175 + i * 66 + 20;
      arrow(g, 282, yy, 326, yy, C.dim);
      arrow(g, 412, yy, 516, 248, C.dim);
    }
    TX(g, 70, 390, "conv4-only 0.374 EAO -> three layers 0.383 -> full model 0.414 (Table 1)", { fill: C.sub, "font-size": 14 });
    chip(g, 40, 434, 880, 42, "fuse score maps, not features: each layer keeps its geometry, training re-balances them", C.teal);
    return {
      update: function (t) {
        els.forEach(function (e, i) { e.setAttribute("opacity", clamp((t - i * 0.08) * 5, 0, 1)); });
        out.setAttribute("opacity", String(clamp((t - 0.5) * 4, 0, 1)));
      }
    };
  });

  // ---- Scene 6: results ----
  step("SiamRPN++ tops VOT2018 and TrackingNet while running at 35 FPS.", "Numbers from Tables 2 and 3 of the paper.", function (g) {
    head(g, "Results: state-of-the-art at real-time speed");
    var anim = [];
    function bars(ox, title, scale, data) {
      var base = 380;
      TX(g, ox + 130, 172, title, { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 700 });
      for (var i = 0; i < data.length; i++) {
        var h = data[i][1] * scale;
        var b = S("rect", { x: ox + i * 66, y: base - h, width: 50, height: h, fill: data[i][2] ? C.teal : C.line, opacity: data[i][2] ? 1 : 0.75 }, g);
        anim.push({ b: b, h: h, i: anim.length });
        var vt = TX(g, ox + i * 66 + 25, base - h - 8, String(data[i][1]), { "text-anchor": "middle", fill: C.sub, "font-size": 12 });
        anim.push({ b: vt, h: 0, txt: true, i: anim.length, y: base - h - 8 });
        TX(g, ox + i * 66 + 25, base + 16, data[i][0], { "text-anchor": "middle", fill: data[i][2] ? C.teal : C.sub, "font-size": 11 });
      }
      S("line", { x1: ox - 8, y1: base, x2: ox + 280, y2: base, stroke: C.dim, "stroke-width": 1 }, g);
    }
    bars(60, "VOT2018 EAO", 480, [["DaSiamRPN", 0.326, 0], ["SiamRPN", 0.383, 0], ["LADCF", 0.389, 0], ["Ours", 0.414, 1]]);
    bars(560, "TrackingNet AUC (%)", 2.2, [["MDNet", 60.6, 0], ["DaSiamRPN", 63.8, 0], ["Ours", 73.3, 1]]);
    chip(g, 560, 404, 330, 26, "35 FPS (ResNet-50) | 70+ FPS variants", C.orange);
    chip(g, 40, 434, 880, 42, "0.414 EAO - 0.696 AUC OTB2015 - 73.3 TrackingNet - first Siamese tracker at the top", C.teal);
    return {
      update: function (t) {
        anim.forEach(function (a) {
          var gr = clamp((t - a.i * 0.04) * 3, 0, 1);
          if (a.txt) {
            a.b.setAttribute("opacity", String(gr));
          } else {
            a.b.setAttribute("height", String(a.h * gr));
            a.b.setAttribute("y", String(380 - a.h * gr));
          }
        });
      }
    };
  });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SiamRPN++: Evolution of Siamese Visual Tracking With Very Deep Networks", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Random shifts unlock a deep backbone: layer fusion + depth-wise correlation track at 35 FPS.", { "font-size": 16, fill: C.sub });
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

