/* PaperAward animation — CAM++: A Fast and Efficient Network for Speaker Verification (Interspeech 2023), id: campp-interspeech2023
   Engine: vanilla JS + inline SVG, no libraries. 5 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    attrs = attrs || {};
    var t = S("text", { x: x, y: y, fill: attrs.fill || "#9aa8b6", "font-size": attrs["font-size"] || 16, "font-weight": attrs["font-weight"] || 400, "text-anchor": attrs["text-anchor"] || "start" }, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t * t * (3 - 2 * t); }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa" };

  var scenes = [];

  function arrow(g, x1, y1, x2, y2, col) {
    col = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var bx = x2 - 10 * dx / len, by = y2 - 10 * dy / len;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col, "stroke-width": 2 }, g);
    var px = -dy / len, py = dx / len;
    S("polygon", { points: x2 + "," + y2 + " " + (bx + 5 * px) + "," + (by + 5 * py) + " " + (bx - 5 * px) + "," + (by - 5 * py), fill: col }, g);
  }

  function box(g, x, y, w, h, label, col, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: col || C.blue, "stroke-width": 1.6 }, g);
    TX(g, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label, { "text-anchor": "middle", fill: col || C.blue, "font-size": fs || 15, "font-weight": 700 });
  }

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.setAttribute("style", "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;");
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    root.appendChild(svg);
    el.appendChild(root); /* attach BEFORE building scenes: getTotalLength needs a rendered element */

    TX(svg, 40, 54, "CAM++ — cheap, deep, context-aware speaker verification", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wang et al., Interspeech 2023 — arXiv 2303.00332", { "font-size": 17, fill: C.sub });

    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    scenes = [
      stScene1(svg), stScene2(svg), stScene3(svg), stScene4(svg), stScene5(svg)
    ];

    var stl = document.createElement("style");
    stl.textContent = ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;}" +
      ".pwa-ctl button:hover{filter:brightness(1.15);}.pwa-ctl button:active{transform:translateY(1px);}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px;}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff;}.pwa-play{background:#2dd4bf;color:#04231c;}";
    document.head.appendChild(stl);

    var ctl = document.createElement("div");
    ctl.setAttribute("class", "pwa-ctl");
    ctl.setAttribute("style", "display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;");
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;");
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext); ctl.appendChild(capTx); ctl.appendChild(indTx);
    el.appendChild(ctl);

    var n = scenes.length;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, n - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < n; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].footer;
      capTx.textContent = scenes[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + n;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / 2600;
        if (t >= 1 + 500 / 2600) { t = 0; idx = (idx + 1) % n; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + n) % n; t = 0; playing = false; render(); };
    bNext.onclick = function () { idx = (idx + 1) % n; t = 0; playing = false; render(); };
    bPlay.onclick = function () { playing = !playing; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
  }

  function ramp(it, t) {
    var d = it.b - it.a;
    return ease(clamp(d > 0 ? (t - it.a) / d : 1, 0, 1));
  }

  function makeUpdater(items) {
    return function (t) {
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var e = ramp(it, t);
        it.el.setAttribute("opacity", e);
        if (it.draw) it.el.setAttribute("stroke-dashoffset", (1 - e) * it.len);
      }
    };
  }
  function staged(el, a, b) { el.setAttribute("opacity", 0); return { el: el, a: a, b: b }; }
  function grow(el, a, b, hMax, y0) {
    return { el: el, a: a, b: b, grow: true, hMax: hMax, y0: y0 };
  }
  function makeGrower(items) {
    return function (t) {
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var e = ramp(it, t);
        it.el.setAttribute("opacity", e);
        if (it.grow) {
          var h = it.hMax * e;
          it.el.setAttribute("height", Math.max(0.01, h));
          it.el.setAttribute("y", it.y0 - h);
        } else if (it.draw) {
          it.el.setAttribute("stroke-dashoffset", (1 - e) * it.len);
        }
      }
    };
  }
  function drawLine(el, a, b) {
    var len = el.getTotalLength ? el.getTotalLength() : 600;
    el.setAttribute("stroke-dasharray", len);
    el.setAttribute("stroke-dashoffset", len);
    return { el: el, a: a, b: b, draw: true, len: len };
  }

  /* ---- Scene 1: light but accurate ---- */
  function stScene1(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    TX(g, 480, 140, "Accurate speaker models are heavy; light models are weak", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink });
    items.push(staged(g.lastChild, 0.0, 0.15));

    var eL = S("g", {}, g);
    box(eL, 90, 180, 340, 150, "", C.orange, 15);
    TX(eL, 260, 214, "ECAPA-TDNN / ResNet34", { "text-anchor": "middle", "font-size": 18, "font-weight": 800, fill: C.orange });
    TX(eL, 110, 252, "14.66M / 6.70M params", { "font-size": 16, fill: C.sub });
    TX(eL, 110, 280, "3.96G / 6.84G FLOPs, RTF 0.033", { "font-size": 16, fill: C.sub });
    TX(eL, 110, 308, "EER 0.89% / 0.97% (Vox1-O)", { "font-size": 16, fill: C.sub });
    items.push(staged(eL, 0.1, 0.3));

    var arrow1 = S("path", { d: "M440 255 L520 255", stroke: C.teal, "stroke-width": 3, fill: "none" }, g);
    items.push(drawLine(arrow1, 0.35, 0.5));
    var aTx = TX(g, 480, 232, "CAM++", { "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: C.teal });
    items.push(staged(aTx, 0.35, 0.5));

    var eR = S("g", {}, g);
    box(eR, 530, 180, 340, 150, "", C.teal, 15);
    TX(eR, 700, 214, "CAM++ (this paper)", { "text-anchor": "middle", "font-size": 18, "font-weight": 800, fill: C.teal });
    TX(eR, 550, 252, "7.18M params (−51% vs ECAPA)", { "font-size": 16, fill: C.sub });
    TX(eR, 550, 280, "1.72G FLOPs, RTF 0.013 (2× faster)", { "font-size": 16, fill: C.sub });
    TX(eR, 550, 308, "EER 0.73% (VoxCeleb1-O)", { "font-size": 16, fill: C.sub });
    items.push(staged(eR, 0.45, 0.65));

    var bTx = TX(g, 480, 390, "Better EER, half the parameters, more than twice the speed", { "text-anchor": "middle", "font-size": 19, "font-weight": 700, fill: C.ink });
    items.push(staged(bTx, 0.7, 0.9));
    return {
      g: g, api: { update: makeUpdater(items) },
      caption: "The goal: ECAPA-level accuracy at TDNN-level cost — on a CPU.",
      footer: "Table 3: parameters, FLOPs and single-thread CPU RTF; Table 1: EER on VoxCeleb1-O."
    };
  }

  /* ---- Scene 2: FCM front-end ---- */
  function stScene2(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    TX(g, 480, 135, "Front-end: recover frequency-local detail with 2-D convs", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink });
    items.push(staged(g.lastChild, 0.0, 0.15));

    var inp = S("g", {}, g);
    S("rect", { x: 60, y: 200, width: 130, height: 140, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 1.6 }, inp);
    for (var r = 0; r < 6; r++) {
      for (var cIdx = 0; cIdx < 5; cIdx++) {
        S("rect", { x: 72 + cIdx * 22, y: 212 + r * 20, width: 18, height: 15, rx: 2, fill: (r + cIdx) % 3 === 0 ? C.blue : C.line }, inp);
      }
    }
    TX(inp, 125, 368, "80-dim Fbank", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
    TX(inp, 125, 390, "[1, F, T]", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
    items.push(staged(inp, 0.05, 0.2));

    var blocks = S("g", {}, g);
    var cols = [C.teal, C.teal, C.teal, C.teal];
    for (var bI = 0; bI < 4; bI++) {
      var bx = 240 + bI * 118;
      box(blocks, bx, 210, 96, 120, "ResBlock " + (bI + 1), cols[bI], 14);
      TX(blocks, bx + 48, 352, bI === 0 ? "stride 1" : "stride 2 (freq)", { "text-anchor": "middle", "font-size": 12.5, fill: C.dim });
    }
    TX(blocks, 476, 178, "32 channels each, 8× frequency downsample", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
    items.push(staged(blocks, 0.2, 0.45));

    var ar = S("g", {}, g);
    arrow(ar, 196, 270, 234, 270); arrow(ar, 342, 270, 352, 270); arrow(ar, 460, 270, 470, 270); arrow(ar, 578, 270, 588, 270);
    items.push(staged(ar, 0.4, 0.55));

    var out = S("g", {}, g);
    S("rect", { x: 600, y: 232, width: 90, height: 76, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 1.6 }, out);
    arrow(out, 700, 270, 760, 270, C.purple);
    TX(out, 645, 252, "[D, 1, T]", { "text-anchor": "middle", "font-size": 14, fill: C.purple, "font-weight": 700 });
    TX(out, 850, 250, "flatten channels +", { "text-anchor": "middle", "font-size": 14.5, fill: C.sub });
    TX(out, 850, 272, "frequency into one", { "text-anchor": "middle", "font-size": 14.5, fill: C.sub });
    TX(out, 850, 294, "long TDNN sequence", { "text-anchor": "middle", "font-size": 14.5, fill: C.sub });
    items.push(staged(out, 0.55, 0.8));

    var note = TX(g, 480, 440, "Narrow TDNN channels lose frequency detail — the conv front-end puts it back.", { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: C.ink });
    items.push(staged(note, 0.8, 0.95));
    return {
      g: g, api: { update: makeUpdater(items) },
      caption: "4 residual conv blocks replace ECAPA's wide 1-D front-end: cheap, and robust to time-frequency shifts.",
      footer: "Ablation: removing the FCM lifts VoxCeleb1-O EER from 0.73% to 0.98% (Table 1)."
    };
  }

  /* ---- Scene 3: deep, narrow dense backbone ---- */
  function stScene3(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    TX(g, 480, 132, "Backbone: deeper + narrower, densely connected", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink });
    items.push(staged(g.lastChild, 0.0, 0.15));

    var oldG = S("g", {}, g);
    box(oldG, 70, 165, 300, 96, "", C.dim, 14);
    TX(oldG, 220, 196, "D-TDNN (vanilla)", { "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: C.sub });
    TX(oldG, 220, 222, "2 blocks: 6 + 12 layers, growth k = 64", { "text-anchor": "middle", "font-size": 14.5, fill: C.sub });
    TX(oldG, 220, 246, "EER 1.55% Vox1-O, 2.85M params", { "text-anchor": "middle", "font-size": 14.5, fill: C.dim });
    items.push(staged(oldG, 0.05, 0.2));

    var arrowD = S("path", { d: "M382 213 L436 213", stroke: C.teal, "stroke-width": 3, fill: "none" }, g);
    items.push(drawLine(arrowD, 0.25, 0.38));

    var blocks = [
      { x: 450, h: 150, lab: "Dense block 1", d: "12 layers" },
      { x: 622, h: 200, lab: "Dense block 2", d: "24 layers" },
      { x: 794, h: 130, lab: "Dense block 3", d: "16 layers" }
    ];
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      var bg = S("g", {}, g);
      var y0 = 400 - b.h;
      S("rect", { x: b.x, y: y0, width: 116, height: b.h, rx: 9, fill: "none", stroke: C.teal, "stroke-width": 1.7 }, bg);
      TX(bg, b.x + 58, y0 + 24, b.lab, { "text-anchor": "middle", "font-size": 14.5, "font-weight": 800, fill: C.teal });
      TX(bg, b.x + 58, y0 + 44, b.d, { "text-anchor": "middle", "font-size": 13.5, fill: C.sub });
      /* dense skip arcs: bottom output feeds every later layer */
      for (var s = 0; s < 3; s++) {
        S("path", {
          d: "M" + (b.x + 20 + s * 38) + " " + (400 - 8) + " Q" + (b.x + 58) + " " + (y0 + 58 + s * 6) + " " + (b.x + 96) + " " + (400 - 8),
          stroke: C.line, "stroke-width": 1.3, fill: "none"
        }, bg);
      }
      items.push(staged(bg, 0.3 + i * 0.13, 0.42 + i * 0.13));
      if (i < 2) {
        var aw = S("path", { d: "M" + (b.x + 120) + " 320 L" + (blocks[i + 1].x - 6) + " 320", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
        items.push(drawLine(aw, 0.44 + i * 0.13, 0.52 + i * 0.13));
      }
    }
    var kTx = TX(g, 480, 428, "growth rate k = 32 (halved) · every layer sees all earlier layers", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.ink });
    items.push(staged(kTx, 0.7, 0.85));
    var eTx = TX(g, 480, 458, "CAM++: 0.73% EER on VoxCeleb1-O with 7.18M params", { "text-anchor": "middle", "font-size": 16, fill: C.teal });
    items.push(staged(eTx, 0.85, 0.97));
    return {
      g: g, api: { update: makeUpdater(items) },
      caption: "Depth beats width: 3 blocks of 12/24/16 layers at half the growth rate, kept cheap by dense connections.",
      footer: "Dense connection: every layer's input is the concatenation of all earlier layers — Eq. 1."
    };
  }

  /* ---- Scene 4: CAM inside every layer ---- */
  function stScene4(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    TX(g, 480, 130, "Context-aware masking (CAM) — in EVERY layer", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink });
    items.push(staged(g.lastChild, 0.0, 0.15));

    var layer = S("g", {}, g);
    S("rect", { x: 60, y: 160, width: 840, height: 300, rx: 12, fill: "none", stroke: C.line, "stroke-width": 1.4 }, layer);
    TX(layer, 880, 188, "one D-TDNN layer", { "text-anchor": "end", "font-size": 15, fill: C.dim, "font-weight": 700 });
    items.push(staged(layer, 0.05, 0.2));

    var main = S("g", {}, g);
    box(main, 90, 280, 150, 64, "TDNN  →  F", C.blue, 16);
    var circ = S("g", {}, main);
    S("circle", { cx: 560, cy: 312, r: 30, fill: "none", stroke: C.purple, "stroke-width": 2 }, circ);
    TX(circ, 560, 319, "×", { "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: C.purple });
    box(main, 620, 280, 160, 64, "F ⊙ M", C.teal, 17);
    box(main, 810, 280, 70, 64, "next", C.sub, 13);
    items.push(staged(main, 0.15, 0.32));
    var aMain = S("g", {}, g);
    arrow(aMain, 246, 312, 522, 312); arrow(aMain, 596, 312, 612, 312); arrow(aMain, 786, 312, 802, 312);
    items.push(staged(aMain, 0.28, 0.4));

    var glob = S("g", {}, g);
    box(glob, 120, 180, 200, 52, "global mean  →  e_g", C.orange, 15);
    items.push(staged(glob, 0.35, 0.48));
    var seg = S("g", {}, g);
    box(seg, 350, 180, 250, 52, "segment mean (100 fr)  →  e_s", C.orange, 15);
    items.push(staged(seg, 0.42, 0.55));
    var plus = S("g", {}, g);
    S("circle", { cx: 645, cy: 206, r: 17, fill: "none", stroke: C.orange, "stroke-width": 2 }, plus);
    TX(plus, 645, 213, "+", { "text-anchor": "middle", "font-size": 20, "font-weight": 800, fill: C.orange });
    items.push(staged(plus, 0.5, 0.6));
    var fnn = S("g", {}, g);
    box(fnn, 470, 372, 180, 52, "small FNN → σ → M", C.purple, 15);
    items.push(staged(fnn, 0.58, 0.7));

    var wires = S("g", {}, g);
    S("path", { d: "M220 232 L220 256 L645 256 L645 233", stroke: C.orange, "stroke-width": 1.6, fill: "none" }, wires);
    S("polygon", { points: "645,224 640,233 650,233", fill: C.orange }, wires);
    arrow(wires, 604, 206, 624, 206, C.orange);
    arrow(wires, 640, 224, 566, 368, C.orange); arrow(wires, 560, 370, 560, 346, C.purple);
    items.push(staged(wires, 0.5, 0.68));

    var note = TX(g, 90, 398, "M = σ(W₂ δ(W₁(e_g + e_s) + b₁) + b₂)", { "font-size": 16.5, "font-weight": 700, fill: C.ink });
    items.push(staged(note, 0.72, 0.86));
    var note2 = TX(g, 90, 424, "Pooling adds zero parameters — context only", { "font-size": 14.5, fill: C.dim });
    items.push(staged(note2, 0.8, 0.92));
    return {
      g: g, api: { update: makeUpdater(items) },
      caption: "Global + 100-frame segment pooling feed a tiny FNN that predicts a per-frame mask multiplying the TDNN output.",
      footer: "Table 2: global-only CAM 7.78% → + segment pooling 7.59% CN-Celeb EER, with zero added parameters."
    };
  }

  /* ---- Scene 5: headline results ---- */
  function stScene5(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    TX(g, 480, 132, "Headline: best EER at about half the cost", { "text-anchor": "middle", "font-size": 21, "font-weight": 800, fill: C.ink });
    items.push(staged(g.lastChild, 0.0, 0.12));

    var base = 430;
    S("line", { x1: 70, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.4 }, g);
    var groups = [
      { cx: 200, lab: "EER VoxCeleb1-O (%)", bars: [{ h: 73, v: "0.89", c: C.orange, l: "ECAPA" }, { h: 60, v: "0.73", c: C.teal, l: "CAM++" }], max: 100 },
      { cx: 480, lab: "Params (M)", bars: [{ h: 146.6, v: "14.66", c: C.orange, l: "ECAPA" }, { h: 71.8, v: "7.18", c: C.teal, l: "CAM++" }], max: 150 },
      { cx: 760, max: 50, lab: "CPU RTF × 1000", bars: [{ h: 33, v: "33", c: C.orange, l: "ECAPA" }, { h: 32, v: "32", c: C.dim, l: "ResNet34" }, { h: 13, v: "13", c: C.teal, l: "CAM++" }] }
    ];
    var scale = 190 / 150;
    var bars = [];
    for (var gi = 0; gi < groups.length; gi++) {
      var gr = groups[gi];
      var bw = gr.bars.length === 3 ? 52 : 64, gap = 12;
      var x0 = gr.cx - (gr.bars.length * bw + (gr.bars.length - 1) * gap) / 2;
      for (var bi = 0; bi < gr.bars.length; bi++) {
        var bar = gr.bars[bi];
        var hPx = (bar.h / gr.max) * 190;
        var rect = S("rect", { x: x0 + bi * (bw + gap), y: base, width: bw, height: 0.01, rx: 4, fill: bar.c }, g);
        bars.push(grow(rect, 0.12 + gi * 0.12 + bi * 0.05, 0.34 + gi * 0.12 + bi * 0.05, hPx, base));
        var vt = TX(g, x0 + bi * (bw + gap) + bw / 2, base - hPx - 10, bar.v, { "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: bar.c });
        items.push(staged(vt, 0.3 + gi * 0.12 + bi * 0.05, 0.44 + gi * 0.12 + bi * 0.05));
        var lt = TX(g, x0 + bi * (bw + gap) + bw / 2, base + 24, bar.l, { "text-anchor": "middle", "font-size": 13.5, fill: C.sub });
        items.push(staged(lt, 0.25 + gi * 0.12 + bi * 0.05, 0.4 + gi * 0.12 + bi * 0.05));
      }
      var gt = TX(g, gr.cx, base + 50, gr.lab, { "text-anchor": "middle", "font-size": 15.5, fill: C.ink, "font-weight": 700 });
      items.push(staged(gt, 0.2 + gi * 0.12, 0.35 + gi * 0.12));
    }
    var win = TX(g, 480, 168, "CAM++ wins VoxCeleb1-O/E/H and CN-Celeb — and runs more than 2× faster on one CPU thread", { "text-anchor": "middle", "font-size": 16.5, "font-weight": 700, fill: C.teal });
    items.push(staged(win, 0.8, 0.95));
    return {
      g: g, api: { update: makeGrower(bars.concat(items)) },
      caption: "0.73% EER, 7.18M params, RTF 0.013 — CAM++ beats ECAPA-TDNN on every benchmark while costing less than half.",
      footer: "Tables 1–3. Code: github.com/alibaba-damo-academy/3D-Speaker"
    };
  }

  window.PaperAnim = { mount: mount };
})();