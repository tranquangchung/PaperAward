/* PaperAward animation — End-to-end Sequence Labeling via Bi-directional LSTM-CNNs-CRF,
   id: lstm-cnn-crf-acl2016. Engine: vanilla JS + inline SVG, 5 scenes. */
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
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }

  step("Four learned layers stack bottom-up: embeddings, char CNN, BLSTM, CRF.",
    "Word + char views concatenate per token; BLSTM adds context; CRF decodes the chain jointly.",
    function (g) {
      head(g, "One pipeline, four learned layers");
      var gs = [];
      function stage() { var gg = S("g", {}, g); gs.push(gg); return gg; }
      var s0 = stage();
      chip(s0, 50, 180, 150, 44, "GloVe 100-d", C.dim);
      arrow(s0, 125, 224, 125, 296, C.dim);
      chip(s0, 50, 300, 150, 64, "word 'playing'", C.blue);
      var s1 = stage();
      chip(s1, 230, 180, 120, 44, "char emb 30-d", C.dim);
      arrow(s1, 290, 224, 290, 296, C.dim);
      chip(s1, 230, 300, 120, 64, "char CNN", C.orange);
      var s2 = stage();
      arrow(s2, 350, 332, 386, 332, C.sub);
      chip(s2, 390, 300, 110, 64, "concat", C.sub);
      var s3 = stage();
      arrow(s3, 500, 332, 536, 332, C.sub);
      chip(s3, 540, 300, 130, 64, "BLSTM 2x200", C.teal);
      var s4 = stage();
      arrow(s4, 670, 332, 706, 332, C.sub);
      chip(s4, 710, 300, 100, 64, "CRF", C.purple);
      var s5 = stage();
      arrow(s5, 810, 332, 846, 332, C.sub);
      chip(s5, 850, 300, 70, 64, "VBG", C.teal);
      var note = TX(g, 50, 420, "no features, no preprocessing - only tokens and embeddings", { "font-size": 15, fill: C.dim });
      return {
        update: function (e) {
          for (var i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", clamp(e * 6 - i, 0, 1));
          note.setAttribute("opacity", clamp(e * 6 - 5, 0, 1));
        }
      };
    });

  step("The character CNN turns spelling into a fixed-size vector.",
    "Window-3 filters read letters; max pooling keeps the strongest activation per filter.",
    function (g) {
      head(g, "Character CNN: morphology from letters");
      var word = "playing";
      for (var i = 0; i < 9; i++) {
        var pad = (i === 0 || i === 8);
        chip(g, 100 + i * 80, 170, 60, 44, pad ? "pad" : word[i - 1], pad ? C.dim : C.blue);
      }
      var wr = S("rect", { x: 172, y: 162, width: 236, height: 60, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      var cells = [];
      for (var k = 0; k < 5; k++) cells.push(chip(g, 140 + k * 150, 280, 70, 44, "f" + (k + 1), C.orange));
      var arrs = [];
      for (var m = 0; m < 5; m++) arrs.push(arrow(g, 175 + m * 150, 324, 470, 376, C.dim));
      var pool = chip(g, 400, 380, 160, 50, "char rep 30-d", C.teal);
      var pf = S("rect", { x: 404, y: 384, width: 0, height: 42, rx: 6, fill: C.teal, opacity: 0.25 }, g);
      var note = TX(g, 100, 470, "max pooling keeps the strongest activation per filter", { "font-size": 15, fill: C.dim });
      return {
        update: function (e) {
          var u1 = clamp(e / 0.6, 0, 1);
          wr.setAttribute("x", 100 + (1 + u1 * 4) * 80 - 8);
          for (var k = 0; k < 5; k++) cells[k].setAttribute("opacity", 0.25 + 0.75 * clamp(u1 * 5 - k, 0, 1));
          var u2 = clamp((e - 0.6) / 0.4, 0, 1);
          for (var m = 0; m < 5; m++) arrs[m].setAttribute("opacity", u2);
          pool.setAttribute("opacity", u2);
          pf.setAttribute("width", 152 * u2);
          note.setAttribute("opacity", u2);
        }
      };
    });

  step("Two LSTM passes cover left and right context at every position.",
    "Forward and backward LSTMs each see half the sentence; concat gives every token both.",
    function (g) {
      head(g, "Bidirectional LSTM: two directions");
      var words = ["We", "are", "playing", "soccer"];
      var fwdEls = [], backEls = [], ctxEls = [];
      for (var i = 0; i < 4; i++) chip(g, 80 + i * 200, 160, 150, 44, words[i], C.blue);
      TX(g, 40, 266, "fwd", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(g, 40, 346, "bwd", { "font-size": 14, fill: C.purple, "font-weight": 700 });
      for (var a = 0; a < 4; a++) {
        var cx = 155 + a * 200;
        fwdEls.push(arrow(g, cx, 204, cx, 232, C.dim));
        var c1 = S("circle", { cx: cx, cy: 260, r: 26, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
        fwdEls.push(c1); TX(g, cx, 265, "LSTM", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
        var c2 = S("circle", { cx: cx, cy: 340, r: 26, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
        backEls.push(c2); TX(g, cx, 345, "LSTM", { "font-size": 12, fill: C.purple, "text-anchor": "middle" });
      }
      for (var b = 0; b < 3; b++) fwdEls.push(arrow(g, 181 + b * 200, 260, 329 + b * 200, 260, C.teal));
      for (var d = 0; d < 3; d++) backEls.push(arrow(g, 729 - d * 200, 340, 581 - d * 200, 340, C.purple));
      for (var c = 0; c < 4; c++) {
        var ccx = 155 + c * 200;
        ctxEls.push(arrow(g, ccx, 366, ccx, 416, C.dim));
        ctxEls.push(chip(g, 80 + c * 200, 420, 150, 40, "context", C.sub));
      }
      return {
        update: function (e) {
          var f = clamp(e / 0.4, 0, 1), bb = clamp((e - 0.4) / 0.4, 0, 1), cc = clamp((e - 0.8) / 0.2, 0, 1);
          for (var i = 0; i < fwdEls.length; i++) fwdEls[i].setAttribute("opacity", clamp(f * 8 - i, 0, 1));
          for (var j = 0; j < backEls.length; j++) backEls[j].setAttribute("opacity", clamp(bb * 8 - j, 0, 1));
          for (var k = 0; k < ctxEls.length; k++) ctxEls[k].setAttribute("opacity", clamp(cc * 8 - k, 0, 1));
        }
      };
    });

  step("The CRF scores whole chains; Viterbi picks the best one.",
    "Adjacent-tag transition scores make illegal chains lose probability before Viterbi compares.",
    function (g) {
      head(g, "CRF: decoding the chain jointly");
      var gA = S("g", {}, g), gB = S("g", {}, g);
      var tagsA = ["DT", "JJ", "NN"], scA = ["+0.8", "+1.1"];
      var tagsB = ["DT", "JJ", "VBP"], scB = ["+0.8", "-0.6"];
      for (var i = 0; i < 3; i++) {
        chip(gA, 120 + i * 200, 190, 120, 48, tagsA[i], C.teal);
        chip(gB, 120 + i * 200, 320, 120, 48, tagsB[i], C.red);
      }
      for (var j = 0; j < 2; j++) {
        arrow(gA, 240 + j * 200, 214, 316 + j * 200, 214, C.teal);
        TX(gA, 278 + j * 200, 182, scA[j], { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
        arrow(gB, 240 + j * 200, 344, 316 + j * 200, 344, C.red);
        TX(gB, 278 + j * 200, 312, scB[j], { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      }
      chip(gA, 760, 190, 120, 48, "p = 0.72", C.teal);
      arrow(gA, 640, 214, 756, 214, C.teal);
      chip(gB, 760, 320, 120, 48, "p = 0.05", C.red);
      arrow(gB, 640, 344, 756, 344, C.red);
      var verdict = TX(g, 320, 440, "Viterbi returns chain A: transitions are part of the score", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      return {
        update: function (e) {
          gA.setAttribute("opacity", clamp(e * 4, 0, 1));
          gB.setAttribute("opacity", clamp(e * 4 - 1, 0, 1) * (1 - 0.55 * clamp((e - 0.7) / 0.3, 0, 1)));
          verdict.setAttribute("opacity", clamp((e - 0.75) / 0.25, 0, 1));
        }
      };
    });

  step("Ablation (Table 3): each component contributes, CRF most of all.",
    "POS test acc and NER test F1 climb with each added layer; the CRF adds the most.",
    function (g) {
      head(g, "Ablation: every layer earns its place");
      var posV = [96.76, 96.93, 97.33, 97.55], nerV = [85.44, 87.0, 89.36, 91.21];
      var names = ["BRNN", "BLSTM", "BLSTM-CNNs", "+CRF"];
      S("line", { x1: 100, y1: 430, x2: 900, y2: 430, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 240, 250, "POS test acc", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 680, 250, "NER test F1", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var bars = [], vals = [];
      for (var i = 0; i < 4; i++) {
        var col = i === 3 ? C.teal : C.blue;
        var hp = (posV[i] - 96) * 100;
        bars.push({ r: S("rect", { x: 120 + i * 80, y: 430, width: 50, height: 0, rx: 4, fill: col }, g), full: hp });
        vals.push(TX(g, 145 + i * 80, 422, posV[i].toFixed(2), { "font-size": 13, fill: col, "text-anchor": "middle" }));
        TX(g, 145 + i * 80, 452, names[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        var hn = (nerV[i] - 84) * 20;
        bars.push({ r: S("rect", { x: 560 + i * 80, y: 430, width: 50, height: 0, rx: 4, fill: col }, g), full: hn });
        vals.push(TX(g, 585 + i * 80, 422, nerV[i].toFixed(2), { "font-size": 13, fill: col, "text-anchor": "middle" }));
        if (i < 4) TX(g, 585 + i * 80, 452, names[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      return {
        update: function (e) {
          for (var i = 0; i < bars.length; i++) {
            var h = bars[i].full * e;
            bars[i].r.setAttribute("height", h);
            bars[i].r.setAttribute("y", 430 - h);
            vals[i].setAttribute("y", 430 - h - 8);
            vals[i].setAttribute("opacity", clamp(e * 2 - 0.5, 0, 1));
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
    TX(svg, 40, 54, "End-to-end Sequence Labeling", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Char-CNN + word embeddings feed a bidirectional LSTM decoded by a CRF - no feature engineering.", { "font-size": 16, fill: C.sub });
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