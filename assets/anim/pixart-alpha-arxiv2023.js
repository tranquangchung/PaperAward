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
  // ---- shared bar-row helper: returns animatable rects ----
  function barRows(g, x0, y0, rowH, bw, rows, sw, colOf, valFmt) {
    var out = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      TX(g, x0 - 12, y0 + i * rowH + 19, r[0], { "font-size": 15, fill: C.sub, "text-anchor": "end" });
      var w = Math.max(3, sw(r[1]));
      var rect = S("rect", { x: x0, y: y0 + i * rowH, width: w, height: 26, rx: 4, fill: colOf(r[1], i) }, g);
      var vt = TX(g, x0 + w + 10, y0 + i * rowH + 19, valFmt(r[1]), { "font-size": 15, "font-weight": 700, fill: colOf(r[1], i) });
      out.push({ rect: rect, vt: vt, w: w });
    }
    return out;
  }
  function grow(bars, tt) {
    var k = ease(clamp(tt / 0.8, 0, 1));
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i], w = b.w * k;
      b.rect.setAttribute("width", w);
      b.vt.setAttribute("x", parseFloat(b.rect.getAttribute("x")) + w + 10);
    }
  }
  step("Training cost in A100 GPU-days, sqrt-scaled bars: PixArt-alpha reaches 753 vs 41,667 for DALL-E 2 and 60,000 for RAPHAEL.", "Table 2: the paper calls this roughly 2% of the training resources of state-of-the-art T2I methods.", function (g) {
    head(g, "The Cost Problem");
    var rows = [["RAPHAEL", 60000], ["DALL-E 2", 41667], ["Imagen", 7132], ["SD v1.5", 6250], ["GigaGAN", 4783], ["PixArt-alpha", 753]];
    var bars = barRows(g, 300, 160, 40, 0, rows, function (v) { return Math.sqrt(v) * 2.3; },
      function (v) { return v === 753 ? C.teal : C.blue; }, function (v) { return v.toLocaleString("en-US"); });
    grow(bars, 9);
    chip(g, 40, 430, 880, 44, "753 A100 GPU-DAYS = $28,400 - TRAINING PHOTOREALISTIC T2I IS NOT THE BOTTLENECK", C.teal);
    return { update: function (tt) { grow(bars, tt); } };
  });
  step("Three-stage curriculum: warm-start on ImageNet, align on LLaVA-captioned SAM, then aesthetics at 256 to 1024 pixels.", "88 + 672 + 896 = 1,656 V100 GPU-days, about 26 days on 64 V100s.", function (g) {
    head(g, "A Three-Stage Curriculum");
    var st = [
      ["1  Pixel dependency", "1M ImageNet", "256px, 300K steps", "batch 128 x 8", "88 V100-days"],
      ["2  Text-image align", "10M SAM-LLaVA", "256px, 150K steps", "batch 178 x 64", "672 V100-days"],
      ["3  High aesthetics", "14M curated", "256->1024px, 206K steps", "40->12 x 64->32", "896 V100-days"]
    ];
    for (var i = 0; i < 3; i++) {
      var x = 60 + i * 290;
      S("rect", { x: x, y: 160, width: 260, height: 210, rx: 10, fill: C.bg, stroke: i === 2 ? C.teal : C.line, "stroke-width": 2 }, g);
      TX(g, x + 18, 192, st[i][0], { "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(g, x + 18, 222, st[i][1], { "font-size": 15, fill: C.sub });
      TX(g, x + 18, 248, st[i][2], { "font-size": 14, fill: C.sub });
      TX(g, x + 18, 272, st[i][3], { "font-size": 14, fill: C.dim });
      chip(g, x + 18, 300, 224, 40, st[i][4], i === 1 ? C.blue : C.orange);
      if (i < 2) arrow(g, x + 262, 265, x + 288, 265, C.sub);
    }
    TX(g, 60, 402, "Frozen VAE throughout; only the DiT trains. Resolution ramp avoids paying 1024px cost on weak data.", { "font-size": 14, fill: C.dim });
    chip(g, 40, 430, 880, 44, "DATA QUALITY + CURRICULUM REPLACE BRUTE FORCE: 1,656 V100-DAYS TOTAL", C.teal);
    return { update: function (tt) { } };
  });
  step("One DiT block: cross-attention inserted between self-attention and FFN, with zero-initialized output projection; adaLN-single feeds scale and shift.", "Text: Flan-T5-XXL, 120 tokens. The adaLN MLPs are 27% of DiT params - the part adaLN-single cuts.", function (g) {
    head(g, "Inside One DiT-XL/2 Block");
    var bl = [["Self-Attn", 250], ["Cross-Attn", 430], ["FFN", 610]];
    S("rect", { x: 60, y: 220, width: 130, height: 90, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 125, 258, "x (patches)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    TX(g, 125, 282, "frozen VAE", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    for (var i = 0; i < 3; i++) {
      S("rect", { x: bl[i][1], y: 200, width: 140, height: 60, rx: 10, fill: i === 1 ? "#123c33" : C.bg, stroke: i === 1 ? C.teal : C.line, "stroke-width": 2 }, g);
      TX(g, bl[i][1] + 70, 235, bl[i][0], { "font-size": 16, "font-weight": 700, fill: i === 1 ? C.teal : C.ink, "text-anchor": "middle" });
      if (i < 2) arrow(g, bl[i][1] + 140, 230, bl[i + 1][1], 230, C.sub);
    }
    arrow(g, 190, 265, 250, 250, C.sub);
    S("rect", { x: 370, y: 330, width: 260, height: 56, rx: 10, fill: C.bg, stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 500, 354, "Flan-T5-XXL text", { "font-size": 15, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    TX(g, 500, 375, "120 tokens -> K, V", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 500, 330, 500, 262, C.purple);
    S("rect", { x: 60, y: 330, width: 190, height: 56, rx: 10, fill: C.bg, stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 155, 354, "adaLN-single MLP(t)", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(g, 155, 375, "+ per-block E(i), scale/shift", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 250, 330, 300, 262, C.orange);
    TX(g, 780, 218, "zero-init", { "font-size": 13, fill: C.teal });
    TX(g, 780, 238, "output proj", { "font-size": 13, fill: C.teal });
    TX(g, 60, 402, "28 blocks; cross-attention sits between self-attention and FFN in every block.", { "font-size": 14, fill: C.dim });
    chip(g, 40, 430, 880, 44, "ONE SHARED t-MLP + PER-BLOCK EMBEDDING = adaLN-single: 611M INSTEAD OF 833M PARAMS", C.orange);
    return { update: function (tt) { } };
  });
  step("adaLN vs adaLN-single vs re-parameterization: memory drops 21%, parameters 26%, and re-param init recovers the ImageNet warm start.", "Fig. 6: FID-2K on SAM. w/o re-param 23.30, adaLN 18.20, adaLN-single 22.37, adaLN-single-L 22.30.", function (g) {
    head(g, "Shrinking the Conditioner");
    TX(g, 120, 170, "Params / GPU memory", { "font-size": 15, "font-weight": 700, fill: C.ink });
    var pb = barRows(g, 300, 190, 42, 0, [["adaLN 833M", 833], ["single 611M", 611]], function (v) { return v * 0.24; },
      function (v) { return v > 700 ? C.blue : C.teal; }, function (v) { return v + "M"; });
    var mb = barRows(g, 300, 280, 42, 0, [["adaLN 29GB", 29], ["single 23GB", 23]], function (v) { return v * 6.9; },
      function (v) { return v > 25 ? C.blue : C.teal; }, function (v) { return v + "GB"; });
    TX(g, 640, 170, "Ablation FID (lower better)", { "font-size": 15, "font-weight": 700, fill: C.ink });
    var ab = [["w/o re-param", 23.30], ["adaLN", 18.20], ["adaLN-single", 22.37], ["single-L (ours)", 22.30]];
    var abv = [];
    for (var i = 0; i < 4; i++) {
      TX(g, 640, 208 + i * 40, ab[i][0], { "font-size": 15, fill: C.sub });
      TX(g, 850, 208 + i * 40, ab[i][1].toFixed(2), { "font-size": 15, "font-weight": 700, fill: i === 3 ? C.teal : C.sub, "text-anchor": "end" });
      S("rect", { x: 640, y: 216 + i * 40, width: (ab[i][1] - 15) * 26, height: 8, rx: 3, fill: i === 3 ? C.teal : C.dim }, g);
    }
    TX(g, 120, 370, "Re-parameterization: init E(i) so S = S_bar + E matches class-free DiT at t = 500.", { "font-size": 14, fill: C.dim });
    TX(g, 120, 394, "Keeps the ImageNet warm start: w/o re-param 23.30 -> 22.37 with it; the L variant adds 22.30.", { "font-size": 14, fill: C.dim });
    chip(g, 40, 430, 880, 44, "-26% PARAMS, -21% MEMORY, FID 22.30 vs 18.20: A CHEAP CONDITIONER, NOT A FREE LUNCH", C.orange);
    return { update: function (tt) { grow(pb, tt); grow(mb, tt); } };
  });
  step("Concept density of captions: raw LAION nouns are sparse; LLaVA re-captioning raises concepts per image from 6.4 to 21-30.", "LAION: 6.4 nouns/image, 8.5% valid; LAION-LLaVA: 21 nouns, 13.3%; SAM-LLaVA: 30 nouns/image.", function (g) {
    head(g, "More Concepts Per Caption");
    var rows = [["LAION raw", 6.4], ["LAION-LLaVA", 21], ["SAM-LLaVA", 30]];
    var bars = barRows(g, 280, 190, 52, 0, rows, function (v) { return v * 16; },
      function (v, i) { return i === 0 ? C.dim : C.purple; }, function (v) { return v + " nouns"; });
    grow(bars, 9);
    S("rect", { x: 280, y: 360, width: 600, height: 44, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 300, 388, "Valid-noun share: 8.5% (LAION) -> 13.3% (LAION-LLaVA).", { "font-size": 14, fill: C.sub });
    chip(g, 40, 430, 880, 44, "LLAVA + SAM AUTO-CAPTIONING: 3-5X THE CONCEPTS PER IMAGE, NO HUMAN ANNOTATORS", C.purple);
    return { update: function (tt) { grow(bars, tt); } };
  });
  step("Payoff: FID-30K 7.32 on COCO with 25M images, near Imagen's 7.27, and 54-71% user-study wins over stronger models.", "Table 2 FID-30K: RAPHAEL 6.61, Imagen 7.27, PixArt-alpha 7.32. User study: 54.4-71.2% wins.", function (g) {
    head(g, "Quality vs Cost");
    var rows = [["RAPHAEL", 6.61], ["Imagen", 7.27], ["PixArt-alpha", 7.32], ["GigaGAN", 9.09], ["SD v1.5", 9.62], ["DALL-E 2", 10.39]];
    var bars = barRows(g, 250, 165, 38, 0, rows, function (v) { return (v - 5) * 60; },
      function (v) { return v === 7.32 ? C.teal : C.blue; }, function (v) { return v.toFixed(2); });
    grow(bars, 9);
    TX(g, 640, 165, "User study (300 prompts)", { "font-size": 15, "font-weight": 700, fill: C.ink });
    var us = [["vs DALL-E 2", "54.4 / 61.3"], ["vs SD v2", "53.6 / 71.2"], ["vs SDXL", "51.7 / 65.2"], ["vs DeepFloyd", "53.2 / 64.8"]];
    for (var i = 0; i < 4; i++) {
      TX(g, 640, 200 + i * 34, us[i][0], { "font-size": 14, fill: C.sub });
      TX(g, 900, 200 + i * 34, us[i][1], { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
    }
    TX(g, 640, 350, "quality % / alignment %", { "font-size": 13, fill: C.dim });
    TX(g, 250, 402, "FID-30K, COCO; wins 5 of 6 T2I-CompBench metrics.", { "font-size": 14, fill: C.dim });
    chip(g, 40, 430, 880, 44, "25M IMAGES + 753 GPU-DAYS: NEAR-SOTA FID, PREFERRED ALIGNMENT", C.teal);
    return { update: function (tt) { grow(bars, tt); } };
  });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "PixArt-\u03b1: Fast Training of Diffusion Transformer for Photorealistic Text-to-Image Synthesis", { "font-size": 16, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Staged curriculum, dense auto-captions, slim conditioner: T2I in 753 A100 GPU-days.", { "font-size": 16, fill: C.sub });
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

