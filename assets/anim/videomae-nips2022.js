/* PaperAward animation — VideoMAE: Masked Autoencoders for video pre-training,
   id: videomae-nips2022. Engine: vanilla JS + inline SVG, 5 scenes. */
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
  function field(n, x0, x1, y0, y1, seed) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = Math.sin((i + 1) * seed) * 43758.5453;
      var b = Math.sin((i + 1) * seed * 1.7 + 3.1) * 24634.6345;
      pts.push([x0 + (a - Math.floor(a)) * (x1 - x0), y0 + (b - Math.floor(b)) * (y1 - y0)]);
    }
    return pts;
  }
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function cellGrid(g, x, y, masked, col) {
    for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
      var hit = masked.indexOf(r * 4 + c) >= 0;
      S("rect", { x: x + c * 26, y: y + r * 26, width: 24, height: 24, rx: 4,
        fill: hit ? col : "none", stroke: hit ? col : C.line, "stroke-width": hit ? 0 : 1.5,
        opacity: hit ? 0.85 : 1 }, g);
    }
    return { cx: function (i) { return x + (i % 4) * 26 + 12; }, cy: function (i) { return y + Math.floor(i / 4) * 26 + 12; } };
  }

  step("Naive masking on video leaks: with temporal correlation, a masked cell can be copied from the same location in an adjacent frame.",
    "Redundancy + correlation let a model copy masked patches from a neighbor - the task stays easy.", function (g) {
    TX(g, 40, 128, "Naive video masking leaks", { "font-size": 22, "font-weight": 800, fill: C.ink });
    var xs = [70, 250, 430], labs = ["frame t-1", "frame t", "frame t+1"], grids = [];
    for (var i = 0; i < 3; i++) {
      grids.push(cellGrid(g, xs[i], 170, i === 1 || i === 2 ? [6] : [], i === 1 ? C.red : C.teal));
      TX(g, xs[i] + 50, 296, labs[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    }
    TX(g, 250 + 62, 162, "masked", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
    var src = grids[2], dst = grids[1];
    var ag = arrow(g, src.cx(6) - 14, src.cy(6), dst.cx(6) + 16, dst.cy(6), C.red);
    var lab = TX(g, (src.cx(6) + dst.cx(6)) / 2, 156, "copy!", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 580, 190, "temporal redundancy", { "font-size": 17, "font-weight": 700, fill: C.ink });
    TX(g, 580, 216, "consecutive frames nearly identical,", { "font-size": 15, fill: C.sub });
    TX(g, 580, 238, "so moderate masking stays easy", { "font-size": 15, fill: C.sub });
    TX(g, 580, 292, "temporal correlation", { "font-size": 17, "font-weight": 700, fill: C.ink });
    TX(g, 580, 318, "neighbors hold the same content,", { "font-size": 15, fill: C.sub });
    TX(g, 580, 340, "so masked cells get copied, not inferred", { "font-size": 15, fill: C.sub });
    return {
      update: function (t) {
        var o = ease(clamp(t * 1.6 - 0.3, 0, 1));
        ag.setAttribute("opacity", o); lab.setAttribute("opacity", o);
      }
    };
  });

  step("The tube mask draws one Bernoulli map per spatial cell and reuses it for every frame, so nothing to copy and semantics must be inferred.",
    "Tube masking shares one map across frames: neighbors of a masked cube are masked too.", function (g) {
    TX(g, 40, 128, "Tube masking: one map, all frames", { "font-size": 22, "font-weight": 800, fill: C.ink });
    var xs = [70, 250, 430], masked = [1, 6, 9, 14], grids = [];
    for (var i = 0; i < 3; i++) {
      grids.push(cellGrid(g, xs[i], 170, masked, C.red));
      TX(g, xs[i] + 50, 296, ["frame t-1", "frame t", "frame t+1"][i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    }
    var tubes = [];
    for (var m = 0; m < masked.length; m++) {
      var i0 = masked[m];
      for (var k = 0; k < 2; k++) {
        var a = grids[k], b = grids[k + 1];
        tubes.push(S("line", { x1: a.cx(i0), y1: a.cy(i0), x2: b.cx(i0), y2: b.cy(i0),
          stroke: C.purple, "stroke-width": 2, "stroke-dasharray": "4 4" }, g));
      }
    }
    TX(g, 580, 190, "one mask map,", { "font-size": 17, "font-weight": 700, fill: C.ink });
    TX(g, 580, 214, "every frame", { "font-size": 17, "font-weight": 700, fill: C.ink });
    TX(g, 580, 248, "temporal neighbors of a masked", { "font-size": 15, fill: C.sub });
    TX(g, 580, 270, "cube are masked as well, so the", { "font-size": 15, fill: C.sub });
    TX(g, 580, 292, "copy shortcut is gone", { "font-size": 15, fill: C.sub });
    TX(g, 580, 336, "90-95% of cubes stay hidden", { "font-size": 15, fill: C.purple });
    return {
      update: function (t) {
        for (var i = 0; i < tubes.length; i++) {
          tubes[i].setAttribute("opacity", ease(clamp(t * 2 - (i % 4) * 0.22, 0, 1)));
        }
      }
    };
  });

  step("Pre-training pipeline: temporal stride, cube embedding, 90% tube masking, encoder on visible tokens, shallow decoder, pixel MSE.",
    "Downsample, cube-embed, tube-mask 90%, encode the visible sliver, decode, MSE on masked pixels.", function (g) {
    TX(g, 40, 128, "Pre-training pipeline", { "font-size": 22, "font-weight": 800, fill: C.ink });
    var chips = [], subs = [];
    var row1 = [["t frames", 40, 100, C.blue], ["T frames", 190, 100, C.blue], ["cube 2x16x16", 340, 140, C.orange],
      ["tube mask 90%", 530, 140, C.red], ["encoder 10%", 720, 140, C.teal]];
    for (var i = 0; i < row1.length; i++) {
      chips.push(chip(g, row1[i][1], 170, row1[i][2], 44, row1[i][0], row1[i][3]));
      if (i > 0) chips.push(arrow(g, row1[i - 1][1] + row1[i - 1][2] + 4, 192, row1[i][1] - 4, 192, C.sub));
    }
    chips.push(arrow(g, 790, 218, 640, 300, C.sub));
    chips.push(chip(g, 450, 300, 190, 44, "decoder + masks", C.purple));
    chips.push(arrow(g, 644, 322, 700, 322, C.sub));
    chips.push(chip(g, 704, 300, 190, 44, "MSE masked px", C.teal));
    var sub1 = [["temporal stride", 165, 240], ["cube embed", 410, 240], ["shared map", 600, 240],
      ["joint attention", 830, 240], ["reconstruct", 545, 366], ["loss", 799, 366]];
    for (var j = 0; j < sub1.length; j++) subs.push(TX(g, sub1[j][1], sub1[j][2], sub1[j][0], { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
    TX(g, 40, 420, "only ~10% of tokens reach the encoder; the decoder carries the invention burden", { "font-size": 15, fill: C.sub });
    return {
      update: function (t) {
        for (var i = 0; i < chips.length; i++) {
          chips[i].setAttribute("opacity", clamp(t * 16 - i * 0.9, 0, 1));
        }
      }
    };
  });
  step("Extreme masking is also an efficiency trick: joint space-time attention sees (0.1N)^2 token pairs instead of N^2.",
    "Only 10% of tokens enter the encoder, so quadratic joint attention costs 1% of the pairs.", function (g) {
    TX(g, 40, 128, "Masking also saves compute", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(g, 60, 180, "tokens into encoder", { "font-size": 15, fill: C.sub });
    S("rect", { x: 60, y: 196, width: 320, height: 30, rx: 6, fill: C.red, opacity: 0.85 }, g);
    TX(g, 392, 217, "100% (N)", { "font-size": 14, fill: C.red });
    var vis = S("rect", { x: 60, y: 246, width: 32, height: 30, rx: 6, fill: C.teal, opacity: 0.9 }, g);
    TX(g, 104, 267, "10% (0.1N)", { "font-size": 14, fill: C.teal });
    TX(g, 60, 310, "attention pairs", { "font-size": 15, fill: C.sub });
    var b1 = S("rect", { x: 60, y: 346, width: 90, height: 0, rx: 4, fill: C.red, opacity: 0.85 }, g);
    var b2 = S("rect", { x: 200, y: 346, width: 90, height: 0, rx: 4, fill: C.teal, opacity: 0.9 }, g);
    var l1 = TX(g, 105, 336, "", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
    var l2 = TX(g, 245, 336, "", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
    TX(g, 480, 200, "rho_mask = 0.9", { "font-size": 18, "font-weight": 700, fill: C.purple });
    TX(g, 480, 232, "quadratic cost shrinks by 100x", { "font-size": 15, fill: C.sub });
    TX(g, 480, 254, "before any architectural trick", { "font-size": 15, fill: C.sub });
    return {
      update: function (t) {
        var e = ease(t);
        var h = 120 * e;
        b1.setAttribute("height", h); b1.setAttribute("y", 466 - h);
        var h2 = Math.max(1.2, 1.2 * e);
        b2.setAttribute("height", h2); b2.setAttribute("y", 466 - h2);
        l1.textContent = e > 0.85 ? "N^2" : "";
        l2.textContent = e > 0.85 ? "(0.1N)^2 = 1%" : "";
        l1.setAttribute("y", 466 - h - 8); l2.setAttribute("y", 466 - h2 - 8);
        vis.setAttribute("width", 32 * clamp(t * 2, 0, 1));
      }
    };
  });

  step("Self-supervised gains are largest where data is scarce: UCF101 and HMDB51, trained on ~9.5k and ~3.5k videos.",
    "Fine-tuned top-1 (%): VideoMAE leads on 3.5k-169k video datasets, no extra data.", function (g) {
    TX(g, 40, 128, "Accuracy on small datasets (%)", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(g, 430, 162, "gray: from scratch   blue: MoCo v3   teal: VideoMAE", { "font-size": 14, fill: C.sub });
    var games = [["UCF101", 51.4, 81.7, 91.3], ["HMDB51", 18.0, 39.2, 62.6], ["SSV2", 32.6, 54.2, 69.6]];
    var cols = [C.dim, C.blue, C.teal], base = 440, maxH = 250, scale = 100;
    var bars = [], vals = [];
    for (var i = 0; i < 3; i++) {
      var gx = 150 + i * 270;
      for (var j = 0; j < 3; j++) {
        bars.push(S("rect", { x: gx + j * 38, y: base, width: 30, height: 0, rx: 4, fill: cols[j], opacity: 0.9 }, g));
        var v = TX(g, gx + j * 38 + 15, base - 8, "", { "font-size": 13, fill: cols[j], "text-anchor": "middle" });
        vals.push([v, games[i][j + 1]]);
      }
      TX(g, gx + 53, 466, games[i][0], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    }
    return {
      update: function (t) {
        var e = ease(t);
        for (var i = 0; i < bars.length; i++) {
          var h = vals[i][1] / scale * maxH * e;
          bars[i].setAttribute("height", h); bars[i].setAttribute("y", base - h);
          vals[i][0].textContent = e > 0.9 ? String(vals[i][1]) : "";
          vals[i][0].setAttribute("y", base - h - 8);
        }
      }
    };
  });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "VideoMAE: Masked Autoencoders for Video Pre-Training", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Tube-mask 90-95% of a video, reconstruct with a vanilla ViT - self-supervision from redundancy.", { "font-size": 16, fill: C.sub });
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