/* eva-cvpr2023.js — animation for "EVA: Exploring the Limits of Masked Visual
   Representation Learning at Scale" — Fang, Wang, Xie, et al. — CVPR 2023.
   5 scenes: pilot ablation -> MIM loop -> scale recipe -> EVA-CLIP pivot ->
   headline results. */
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

  /* ============ Scene 1: pilot ablation ============ */
  step("The pilot said: drop the tokenizer, drop distillation", "Table 2 — ViT-B pilots, ImageNet-1K top-1 / ADE20K mIoUss", function (g) {
    card(g, 40, 106, 300, 150, C.orange);
    TX(g, 190, 136, "WHAT EARLIER MIM ADDED", { "font-size": 13, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
    TX(g, 190, 168, "Semantic tokenizer (BEiT-v2)", { "font-size": 13.5, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
    TX(g, 190, 192, "vector-quantized visual targets", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 190, 220, "Feature distillation", { "font-size": 13.5, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
    TX(g, 190, 244, "online teacher features", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });

    var rows = [
      ["CLIP encoder fine-tuned directly", "—", "85.0 / 52.6", C.dim],
      ["+ tokenize, 300 ep", "yes", "85.0 / 52.7", C.sub],
      ["+ tokenize + distill, 800 ep", "yes", "85.1 / 52.7", C.sub],
      ["EVA: regress CLIP features, 800 ep", "no", "85.5 / 53.3", C.teal]
    ];
    var y = 116;
    for (var i = 0; i < rows.length; i++) {
      S("rect", { x: 370, y: y, width: 550, height: 30, fill: "#1a222c", rx: 5, stroke: rows[i][3], "stroke-opacity": 0.5 }, g);
      TX(g, 382, y + 20, rows[i][0], { "font-size": 13, "font-weight": i === 3 ? 800 : 600, fill: rows[i][3] === C.dim ? C.sub : C.ink });
      TX(g, 780, y + 20, rows[i][2], { "font-size": 13.5, "font-weight": 800, fill: rows[i][3], "text-anchor": "end" });
      y += 38;
    }
    strip(g, 286, "Neither addition gives a consistent gain — the plain objective wins", C.teal);
    strip(g, 336, "EVA default: regress masked-out CLIP features, nothing else", C.purple);
    TX(g, 40, 402, "grey = fine-tuning the CLIP vision encoder itself (Table 2 caption)", { "font-size": 11.5, fill: C.dim });
    return { update: function () {} };
  });

  /* ============ Scene 2: the MIM loop ============ */
  step("Masked feature regression: one frozen teacher, one linear head", "Sec. 2.2 — 40% block-wise mask, vanilla ViT-G, negative cosine similarity", function (g) {
    card(g, 40, 110, 210, 120, C.blue);
    TX(g, 145, 140, "IMAGE 224\u00d7224", { "font-size": 13, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
    TX(g, 145, 168, "public data", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 145, 190, "no text used", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });

    arrowHead(258, 170, "r", C.line, g);
    card(g, 270, 110, 210, 120, C.purple);
    TX(g, 375, 138, "BLOCK-WISE MASK", { "font-size": 12.5, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
    vgrid(g, 305, 150, 140, 64, 8, 4, ["0-0", "0-1", "1-0", "1-1", "1-3", "2-1", "3-0", "3-2", "5-2", "5-3", "6-0", "6-2", "7-1"]);
    TX(g, 375, 226, "40% of patches \u2192 [MASK]", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });

    arrowHead(488, 170, "r", C.line, g);
    card(g, 500, 110, 200, 120, C.teal);
    TX(g, 600, 138, "VANILLA ViT-G", { "font-size": 12.5, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(g, 600, 164, "1011M params", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 600, 188, "40 L \u00b7 1408 d \u00b7 16 h", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 600, 212, "no rel-pos, no layer-scale", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });

    card(g, 720, 110, 200, 120, C.orange);
    TX(g, 820, 138, "FROZEN CLIP-L/14", { "font-size": 12.5, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
    TX(g, 820, 164, "430M teacher", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 820, 188, "saw 400M img-text pairs", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    TX(g, 820, 212, "targets only, no gradients", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });

    arrowHead(600, 236, "d", C.line, g);
    arrowHead(820, 236, "d", C.line, g);
    card(g, 500, 260, 420, 92, C.line);
    TX(g, 710, 288, "\u1e91 = W\u209a \u00b7 h / \u2016h\u2016\u2082      at every [MASK] position", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 710, 318, "L = \u2212(1/N) \u03a3 cos(\u1e91\u1d62 , CLIP-feature\u1d62)", { "font-size": 15, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(g, 710, 340, "one normalize + one linear layer + cosine loss", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    strip(g, 376, "Everything else in MIM literature stays out: no tokenizer, no captions, no distillation", C.orange);
    return { update: function () {} };
  });

  /* ============ Scene 3: scale-up recipe ============ */
  step("Then simply scale: 29.6M images, 150 epochs, 1.0B parameters", "Table 3 — the whole pre-training recipe on one screen", function (g) {
    var facts = [
      ["DATA", "29.6M public images", "IN-21K + CC12M + CC3M + O365 + COCO + ADE20K", C.blue],
      ["OPTIMIZER", "AdamW, lr 1e-3 cosine", "batch 4096 \u00b7 weight decay 0.05 \u00b7 150 epochs", C.teal],
      ["PRECISION", "fp16 + dynamic loss scaling", "stable all 150 epochs; bfloat16 unnecessary", C.orange],
      ["CLUSTER", "128\u00d7 A100-40GB, ~14.5 days", "~3150 samples/s \u00b7 ~26.5GB peak \u00b7 ZeRO stage-1", C.purple]
    ];
    var pos = [[40, 106], [490, 106], [40, 216], [490, 216]];
    for (var i = 0; i < facts.length; i++) {
      card(g, pos[i][0], pos[i][1], 430, 96, facts[i][3]);
      TX(g, pos[i][0] + 20, pos[i][1] + 30, facts[i][0], { "font-size": 12, "font-weight": 800, fill: facts[i][3] });
      TX(g, pos[i][0] + 20, pos[i][1] + 58, facts[i][1], { "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(g, pos[i][0] + 20, pos[i][1] + 82, facts[i][2], { "font-size": 11.5, fill: C.sub });
    }
    strip(g, 336, "Supervised stage later costs only ~1/5 of MIM pre-training (IN-21K 60 ep + IN-1K 10 ep)", C.teal);
    strip(g, 386, "Same encoder then bootstraps a 1.1B CLIP: vision tower from EVA, batch 41k, 256\u00d7A100", C.purple);
    return { update: function () {} };
  });

  /* ============ Scene 4: EVA-CLIP pivot ============ */
  step("The pivot: MIM initialization stabilizes billion-scale CLIP", "Sec. 2.3.5 + Table 10a — fp16 works where Open CLIP-H/g needed bfloat16", function (g) {
    card(g, 40, 110, 420, 150, C.line);
    TX(g, 250, 140, "OPEN CLIP-H / -g (from scratch)", { "font-size": 13, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
    TX(g, 250, 170, "bfloat16 required \u2014 severe instability", { "font-size": 13, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
    TX(g, 250, 196, "~2.9\u00d7 / ~1.1\u00d7 more image-text pairs", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 250, 220, "~5\u00d7 larger pool, ~3\u00d7 more GPUs", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 250, 246, "Open CLIP-g under-trained: worse than -H", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });

    arrowHead(468, 185, "r", C.teal, g);

    card(g, 490, 110, 430, 150, C.teal);
    TX(g, 705, 140, "EVA-CLIP-g (MIM-initialized)", { "font-size": 13, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(g, 705, 170, "fp16 stable, batch 41k on 256\u00d7A100", { "font-size": 13, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
    TX(g, 705, 196, "vision tower \u2190 EVA \u00b7 language \u2190 CLIP-L", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 705, 220, "progressive scale-up: CLIP-L 430M \u2192 1.1B", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 705, 246, "LAION-400M \u00b7 ~1/3 the GPUs of Open CLIP-g", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });

    strip(g, 290, "Zero-shot IN-1K: 78.5 top-1 \u2014 best of 10 of 12 benchmarks (Table 10b)", C.teal);
    strip(g, 340, "SSL SOTA on IN-1K: zero-shot 78.5 / linear 86.5 / finetune 89.4 (Table 11)", C.purple);
    TX(g, 40, 400, "Caveat (paper's own): the CLIP teacher saw 400M image-text pairs, so EVA implicitly borrows from that corpus.", { "font-size": 11.5, fill: C.dim });
    return { update: function () {} };
  });

  /* ============ Scene 5: headline results ============ */
  step("Headline: public-data records across every benchmark", "Tables 4, 6, 8a, 10b — EVA 1.0B vs previous best", function (g) {
    var bars = [
      ["IN-1K top-1", 89.7, 89.6, "EVA 89.7, prev. 89.6 (Table 4)", C.teal],
      ["Kinetics-400 top-1", 89.7, 88.9, "EVA 89.7, prev. 88.9 (Table 6)", C.blue],
      ["LVIS APbox", 62.2, 53.4, "EVA 62.2, prev. 53.4 (Table 8a)", C.purple],
      ["EVA-CLIP-g zero-shot avg (12 bench.)", 75.7, 73.1, "EVA 75.7, prev. 73.1 (Table 10b)", C.orange]
    ];
    var y = 124;
    for (var i = 0; i < bars.length; i++) {
      TX(g, 40, y + 13, bars[i][0], { "font-size": 13.5, "font-weight": 700, fill: C.ink });
      S("rect", { x: 40, y: y + 22, width: 560, height: 14, fill: "#1b2430", rx: 3 }, g);
      S("rect", { x: 40, y: y + 22, width: Math.round(560 * bars[i][2] / 95), height: 14, fill: C.grey, rx: 3 }, g);
      S("rect", { x: 40, y: y + 22, width: Math.round(560 * bars[i][1] / 95), height: 6, fill: bars[i][4], rx: 3 }, g);
      TX(g, 608, y + 34, bars[i][1].toFixed(1), { "font-size": 15, "font-weight": 800, fill: bars[i][4] });
      TX(g, 655, y + 33, bars[i][3], { "font-size": 10.5, fill: C.dim });
      y += 58;
    }
    TX(g, 40, y + 8, "thin bar = EVA, grey = previous best (scales share one axis; LVIS/CLIP rows not to IN-1K scale)", { "font-size": 11, fill: C.dim });
    strip(g, y + 26, "Robustness too: IN-variant gap \u0394 = 5.6 vs 10.1 BEiT / 12.6 MAE (Table 5)", C.teal);
    return { update: function () {} };
  });
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "EVA: Exploring the Limits of Masked Visual Representation Learning at Scale", { "font-size": 17, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Fang, Wang, Xie, et al. — CVPR 2023 — regress CLIP features and MIM scales to 1.0B", { "font-size": 17, fill: C.sub });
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