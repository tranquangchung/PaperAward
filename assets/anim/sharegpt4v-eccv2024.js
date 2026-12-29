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
  step("Hypothesis test: swapping in 3.5% detailed captions lifts mature LMMs (+222.8 MME-P).", "Quality is causal, not cosmetic.", (g) => {
    head(g, "Hypothesis: captions, not models, starve alignment");
    S("rect", { x: 40, y: 170, width: 380, height: 140, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 60, 200, "COCO-style caption", { "font-size": 14, "font-weight": 700, fill: C.sub });
    TX(g, 60, 232, "A tall iron tower in a city,", { "font-size": 15, fill: C.sub });
    TX(g, 60, 256, "tourists around.", { "font-size": 15, fill: C.sub });
    TX(g, 60, 286, "(objects only, no knowledge)", { "font-size": 13, fill: C.dim });
    S("rect", { x: 470, y: 170, width: 380, height: 140, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 490, 200, "ShareGPT4V caption (GPT-4V)", { "font-size": 14, "font-weight": 700, fill: C.teal });
    TX(g, 490, 232, "The Eiffel Tower in Paris: an iron", { "font-size": 15, fill: C.ink });
    TX(g, 490, 256, "lattice landmark on the Champ de", { "font-size": 15, fill: C.ink });
    TX(g, 490, 280, "Mars, tourists at its base.", { "font-size": 15, fill: C.ink });
    arrow(g, 425, 240, 463, 240, C.sub);
    var hc = chip(g, 110, 350, 740, 44, "CAUSAL TEST: SWAP 3.5% OF SFT CAPTIONS -> +222.8 MME-P, +2.7 MMB", C.teal);
    TX(g, 110, 432, "If these were low-quality filler captions, mature LMMs would not improve.", { "font-size": 14, fill: C.sub });
    return { update: function (tt) { hc.setAttribute("opacity", ease(clamp(tt * 2 - 0.9, 0, 1))); } };
  });
  step("Phase 1: prompt GPT-4V with source-specific hints over ~100K diverse images.", "Source-specific prompts force world knowledge into captions.", (g) => {
    head(g, "Phase 1: 100K seed captions from prompted GPT-4V");
    var tiles = [["Detection sets", 40], ["Segmentation", 248], ["Text-rich images", 456], ["Web: art, landmarks", 664]];
    for (var i = 0; i < tiles.length; i++) {
      S("rect", { x: tiles[i][1], y: 170, width: 200, height: 36, rx: 6, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, tiles[i][1] + 100, 194, tiles[i][0], { "font-size": 13, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      arrow(g, tiles[i][1] + 100, 210, tiles[i][1] + 100, 246, C.dim);
    }
    S("rect", { x: 140, y: 250, width: 680, height: 108, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 160, 282, "GPT4-Vision", { "font-size": 16, "font-weight": 700, fill: C.ink });
    TX(g, 160, 312, "base prompt + source-specific prompt + aesthetic prompt", { "font-size": 14, fill: C.sub });
    TX(g, 160, 338, "hints force names, places, and world knowledge into text", { "font-size": 13, fill: C.dim });
    arrow(g, 480, 362, 480, 392, C.sub);
    chip(g, 310, 396, 340, 42, "100K SEED CAPTIONS", C.teal);
    TX(g, 140, 460, "Sources: detection, segmentation, OCR images, web photos of art, landmarks, celebrities, nature.", { "font-size": 13, fill: C.dim });
    return { update: function (tt) { } };
  });
  step("Phase 2: fine-tune Share-Captioner on the seeds; one unified prompt scales it to 1.2M.", "44 A100-days instead of a private API per image.", (g) => {
    head(g, "Phase 2: distill the teacher, scale to 1.2M");
    S("rect", { x: 40, y: 190, width: 220, height: 110, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 60, 222, "100K seeds", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 60, 250, "GPT-4V captions", { "font-size": 13, fill: C.sub });
    TX(g, 60, 274, "(teacher)", { "font-size": 13, fill: C.dim });
    arrow(g, 265, 245, 313, 245, C.sub);
    S("rect", { x: 318, y: 190, width: 250, height: 110, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 338, 222, "Share-Captioner", { "font-size": 15, "font-weight": 700, fill: C.teal });
    TX(g, 338, 250, "fine-tuned on seeds", { "font-size": 13, fill: C.sub });
    TX(g, 338, 274, "one unified prompt", { "font-size": 13, fill: C.sub });
    arrow(g, 573, 245, 621, 245, C.sub);
    S("rect", { x: 626, y: 190, width: 234, height: 110, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 646, 222, "1.2M captions", { "font-size": 15, "font-weight": 700, fill: C.orange });
    TX(g, 646, 250, "ShareGPT4V-PT", { "font-size": 13, fill: C.sub });
    TX(g, 646, 274, "public images", { "font-size": 13, fill: C.dim });
    var hc = chip(g, 180, 350, 600, 44, "44 A100-DAYS: NO PRIVATE API CALLS AT SCALE", C.orange);
    TX(g, 140, 432, "Human study: rated above GPT-4V's own zero-shot captions.", { "font-size": 14, fill: C.sub });
    return { update: function (tt) { hc.setAttribute("opacity", ease(clamp(tt * 2 - 0.9, 0, 1))); } };
  });
  step("Phase 3: pre-train a LLaVA-1.5-style 7B, unfreezing the ViT's latter half.", "Rich captions pay for encoder updates; block 12 is the sweet spot.", (g) => {
    head(g, "Phase 3: pre-train with the encoder unfrozen");
    TX(g, 40, 240, "image", { "font-size": 15, fill: C.sub });
    arrow(g, 95, 235, 225, 235, C.sub);
    S("rect", { x: 230, y: 190, width: 210, height: 90, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 250, 222, "ViT CLIP-Large", { "font-size": 14, "font-weight": 700, fill: C.purple });
    TX(g, 250, 248, "latter half unfrozen", { "font-size": 13, fill: C.sub });
    TX(g, 250, 270, "sweet spot: block 12", { "font-size": 12, fill: C.dim });
    arrow(g, 445, 235, 475, 235, C.sub);
    S("rect", { x: 480, y: 190, width: 140, height: 90, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 498, 228, "2-layer MLP", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 498, 252, "projector", { "font-size": 13, fill: C.sub });
    arrow(g, 625, 235, 655, 235, C.sub);
    S("rect", { x: 660, y: 190, width: 200, height: 90, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 678, 222, "Vicuna-v1.5-7B", { "font-size": 14, "font-weight": 700, fill: C.teal });
    TX(g, 678, 248, "LLM", { "font-size": 13, fill: C.sub });
    arrow(g, 760, 326, 760, 288, C.orange);
    S("rect", { x: 230, y: 330, width: 630, height: 70, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 250, 358, "SFT: LLaVA-1.5 665K instruction mixture", { "font-size": 14, "font-weight": 700, fill: C.orange });
    TX(g, 250, 384, "part of it replaced by ShareGPT4V captions", { "font-size": 13, fill: C.sub });
    TX(g, 40, 440, "Joint pre-training: lr 2e-5, batch 256, ~4700 steps.", { "font-size": 14, fill: C.sub });
    return { update: function (tt) { } };
  });
  step("Ablations: pre-training and SFT substitution each help, together best.", "Same images, better captions: +18.2 MME-P.", (g) => {
    head(g, "Ablation: pre-train + SFT both help");
    var bars = [["baseline", 1510.7, C.blue], ["SFT only", 1542.1, C.blue], ["PT only", 1557.2, C.blue], ["both", 1567.4, C.teal]];
    S("line", { x1: 70, y1: 380, x2: 630, y2: 380, stroke: C.line, "stroke-width": 2 }, g);
    for (var i = 0; i < bars.length; i++) {
      var h = (bars[i][1] - 1495) * 1.6;
      var x = 90 + i * 150;
      S("rect", { x: x, y: 380 - h, width: 70, height: h, fill: bars[i][2], opacity: 0.85 }, g);
      TX(g, x + 35, 380 - h - 8, String(bars[i][1]), { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      TX(g, x + 35, 402, bars[i][0], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    }
    TX(g, 660, 200, "Fixed 558K images (Table 5):", { "font-size": 13, fill: C.sub });
    TX(g, 660, 226, "BLIP 1521.6 MME-P", { "font-size": 13, fill: C.dim });
    TX(g, 660, 250, "SG4V-PT 1539.8 MME-P", { "font-size": 13, fill: C.teal });
    TX(g, 660, 274, "+18.2 from quality alone", { "font-size": 13, fill: C.ink });
    TX(g, 660, 320, "ViT tune-from block 12:", { "font-size": 13, fill: C.sub });
    TX(g, 660, 344, "best score, 56.7 GB", { "font-size": 13, fill: C.dim });
    chip(g, 140, 430, 680, 40, "MME-P: BOTH STAGES TOGETHER WIN (1567.4)", C.teal);
    return { update: function (tt) { } };
  });
  step("ShareGPT4V-7B tops 9 of 11 benchmarks at 7B scale.", "Quality data beats quantity data and bigger models.", (g) => {
    head(g, "Results: 7B wins 9 of 11 benchmarks");
    TX(g, 40, 168, "MME Perception (higher better); teal = ShareGPT4V-7B.", { "font-size": 13, fill: C.sub });
    var bars = [["BLIP-2", 1293.8, C.dim], ["InstrBLIP", 1212.8, C.dim], ["Qwen-VL", 1487.5, C.blue], ["LLaVA-7B", 1510.7, C.blue], ["LLaVA-13B", 1531.3, C.blue], ["SG4V-7B", 1567.4, C.teal]];
    S("line", { x1: 55, y1: 400, x2: 720, y2: 400, stroke: C.line, "stroke-width": 2 }, g);
    for (var i = 0; i < bars.length; i++) {
      var h = (bars[i][1] - 1150) * 0.52;
      var x = 70 + i * 115;
      S("rect", { x: x, y: 400 - h, width: 60, height: h, fill: bars[i][2], opacity: 0.85 }, g);
      TX(g, x + 30, 400 - h - 8, String(bars[i][1]), { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      TX(g, x + 30, 422, bars[i][0], { "font-size": 12, fill: i === 5 ? C.teal : C.sub, "font-weight": i === 5 ? 700 : 400, "text-anchor": "middle" });
    }
    TX(g, 745, 200, "Also wins:", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 745, 228, "LLaVAW 72.6", { "font-size": 12, fill: C.sub });
    TX(g, 745, 252, "MMEC 376.4", { "font-size": 12, fill: C.sub });
    TX(g, 745, 276, "SEED 69.7", { "font-size": 12, fill: C.sub });
    TX(g, 745, 300, "VizWiz 57.2", { "font-size": 12, fill: C.sub });
    return { update: function (tt) { } };
  });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "ShareGPT4V: Improving Large Multi-Modal Models with Better Captions", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "GPT-4V captions distilled into a 1.2M set; quality beats quantity for multi-modal alignment.", { "font-size": 16, fill: C.sub });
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

