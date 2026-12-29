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
  function barRows(g, x0, y0, rowH, rows, sw, colOf, valFmt) {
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
  step("Every input becomes one sequence: text tokens stay discrete, images enter as EVA-CLIP embeddings wrapped in [IMG] and [/IMG].", "A video of T frames becomes T x N embeddings; pretraining uses 8 frames per video at 224 x 224.", function (g) {
    head(g, "One Sequence For Everything");
    S("rect", { x: 60, y: 160, width: 120, height: 90, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 120, 200, "image /", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(g, 120, 220, "video frame", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 185, 205, 235, 205, C.sub);
    S("rect", { x: 240, y: 175, width: 190, height: 62, rx: 10, fill: "#241d3a", stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 335, 200, "EVA-CLIP 1B", { "font-size": 15, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    TX(g, 335, 222, "frozen, 40-layer ViT", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    var sq = [];
    for (var i = 0; i < 6; i++) sq.push(S("rect", { x: 250 + i * 30, y: 262, width: 22, height: 22, rx: 4, fill: C.blue, opacity: 0 }, g));
    TX(g, 445, 279, "N embeddings per image", { "font-size": 14, fill: C.dim });
    var toks = ["<s>", "a", "photo", "of", "[IMG]", "z1", "z2", "...", "[/IMG]", "on", "the", "grass", "</s>"];
    var x = 60;
    for (var j = 0; j < toks.length; j++) {
      var w = toks[j].length > 3 ? 52 : 34;
      var col = toks[j] === "[IMG]" || toks[j] === "[/IMG]" ? C.orange : (toks[j][0] === "z" ? C.blue : C.line);
      S("rect", { x: x, y: 330, width: w, height: 34, rx: 6, fill: C.bg, stroke: col, "stroke-width": 2 }, g);
      TX(g, x + w / 2, 352, toks[j], { "font-size": 13, fill: col === C.line ? C.sub : col, "text-anchor": "middle", "font-weight": 700 });
      x += w + 6;
    }
    TX(g, 60, 396, "In-context tasks just place more image-text blocks in this strip; the format never changes.", { "font-size": 14, fill: C.dim });
    chip(g, 40, 430, 880, 44, "IMAGES ENTER AS REGRESSED EMBEDDINGS BETWEEN [IMG] MARKERS, NOT DISCRETE TOKENS", C.teal);
    return { update: function (tt) { for (var i = 0; i < sq.length; i++) sq[i].setAttribute("opacity", tt > 0.15 + i * 0.12 ? 1 : 0); } };
  });
  step("One causal transformer, two supervision signals: a softmax head classifies the next text token, a regression head predicts the next clean image embedding.", "Training maximizes Eq. (1): the autoregressive likelihood over the whole interleaved sequence.", function (g) {
    head(g, "Two Heads, One Transformer");
    S("rect", { x: 330, y: 160, width: 300, height: 70, rx: 10, fill: "#12301f", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 480, 190, "Causal Transformer", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(g, 480, 214, "12 blocks, random init", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 300, 195, 328, 195, C.sub);
    S("rect", { x: 150, y: 172, width: 148, height: 46, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 224, 200, "text tokens", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 120, y: 260, width: 200, height: 100, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 220, 286, "LM head: classify", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    var pb = [16, 38, 11, 6];
    for (var i = 0; i < 4; i++) S("rect", { x: 140 + i * 42, y: 340 - pb[i], width: 26, height: pb[i], rx: 3, fill: i === 1 ? C.teal : C.dim }, g);
    TX(g, 220, 352, "cross-entropy", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 400, 232, 260, 258, C.sub);
    S("rect", { x: 640, y: 260, width: 210, height: 100, rx: 10, fill: C.bg, stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 745, 286, "reg head: regress", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    S("rect", { x: 668, y: 300, width: 40, height: 40, rx: 6, fill: "none", stroke: C.sub, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
    TX(g, 688, 325, "z", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    var pred = S("rect", { x: 780, y: 300, width: 40, height: 40, rx: 6, fill: C.blue, opacity: 0.85 }, g);
    TX(g, 745, 352, "L2 to clean embedding", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 560, 232, 700, 258, C.sub);
    chip(g, 40, 430, 880, 44, "CROSS-ENTROPY ON TEXT + L2 REGRESSION ON VISION, SUMMED IN ONE LOSS", C.teal);
    return { update: function (tt) { var k = ease(clamp(tt / 0.9, 0, 1)); pred.setAttribute("x", 780 - 72 * k); } };
  });
  step("Three stages change only what is allowed to train: the sequence model, then the diffusion decoder, then a thin LoRA assistant.", "Stage 1: 128 A100-80G, ~2 days. Stage 2: 15k steps. Stage 3: 16 A100-80G, ~16 hours.", function (g) {
    head(g, "Three Stages, Three Contracts");
    var st = [
      ["1  Pretrain", "12 blocks from random init", "128 A100-80G, ~2 days", "82M samples, 150B tokens", "batch 128/128/64/16/16"],
      ["2  Decoder finetune", "SD v1.5 U-Net only, VAE frozen", "15k steps on LAION-COCO", "+ LAION-Aesthetics subset", "[IMG] drives decoding"],
      ["3  LoRA tuning", "rank/alpha 16 on LLM self-attn", "16 A100-80G, ~16 h, 10k steps", "LLaVA 130K, ShareGPT, Alpaca", "+ 60K video samples"]
    ];
    var boxes = [];
    for (var i = 0; i < 3; i++) {
      var x = 60 + i * 290;
      boxes.push(S("rect", { x: x, y: 160, width: 260, height: 210, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 2 }, g));
      TX(g, x + 18, 192, st[i][0], { "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(g, x + 18, 222, st[i][1], { "font-size": 14, fill: C.sub });
      TX(g, x + 18, 248, st[i][2], { "font-size": 14, fill: C.sub });
      TX(g, x + 18, 272, st[i][3], { "font-size": 13, fill: C.dim });
      chip(g, x + 18, 300, 224, 40, st[i][4], i === 1 ? C.blue : C.orange);
      if (i < 2) arrow(g, x + 262, 265, x + 288, 265, C.sub);
    }
    TX(g, 60, 402, "Total 14B params. Stage 2 swaps the U-Net cross-attn projections; stage 3 trains only LoRA on the LLM.", { "font-size": 14, fill: C.dim });
    chip(g, 40, 430, 880, 44, "STAGE 1 SHAPES THE SEQUENCE, STAGE 2 TEACHES THE DECODER, STAGE 3 TEACHES THE ASSISTANT", C.teal);
    return { update: function (tt) { for (var i = 0; i < 3; i++) boxes[i].setAttribute("stroke", tt > 0.2 + i * 0.3 ? C.teal : C.line); } };
  });
  step("At inference the prompt flows through the LLM; each emitted [IMG] expands into N regressed embeddings that the finetuned U-Net decodes.", "PNDM scheduler, 50 sampling steps, classifier-free guidance 5.0; the VAE stays frozen inside the decoder.", function (g) {
    head(g, "Inference: Regress, Then Decode");
    S("rect", { x: 50, y: 220, width: 150, height: 64, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 125, 246, "prompt +", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(g, 125, 266, "in-context examples", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 202, 252, 238, 252, C.sub);
    S("rect", { x: 240, y: 220, width: 150, height: 64, rx: 10, fill: "#12301f", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 315, 246, "LLaMA 13B", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 315, 266, "emits [IMG] + z", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    var dots = [];
    for (var i = 0; i < 5; i++) dots.push(S("circle", { cx: 410 + i * 14, cy: 252, r: 5, fill: C.blue }, g));
    arrow(g, 400, 252, 470, 252, C.blue);
    S("rect", { x: 475, y: 220, width: 170, height: 64, rx: 10, fill: "#173242", stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 560, 246, "SD U-Net", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    TX(g, 560, 266, "finetuned in stage 2", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 647, 252, 690, 252, C.sub);
    S("rect", { x: 692, y: 232, width: 90, height: 40, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 737, 257, "VAE frozen", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 784, 252, 810, 252, C.sub);
    var img = S("rect", { x: 812, y: 200, width: 100, height: 100, rx: 8, fill: C.dim, opacity: 0 }, g);
    TX(g, 862, 322, "generated image", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    TX(g, 50, 360, "Same weights also caption, answer questions, blend images and continue in-context - generation is one more completion.", { "font-size": 14, fill: C.dim });
    chip(g, 40, 430, 880, 44, "GENERATION = REGRESSED EMBEDDINGS + A DIFFUSION DECODER, END TO END", C.teal);
    return { update: function (tt) {
      var k = ease(clamp(tt / 1.0, 0, 1));
      for (var i = 0; i < dots.length; i++) dots[i].setAttribute("cx", 400 + i * 14 + 60 * k);
      img.setAttribute("opacity", clamp((tt - 0.5) / 0.5, 0, 1));
      img.setAttribute("fill", tt > 0.75 ? C.teal : C.dim);
    } };
  });
  step("Zero-shot scores: on VQAv2 the 14B Emu-I passes Flamingo-80B, and captioning CIDEr jumps once storyboard data joins pretraining.", "Table 1 (understanding) and Table 6 (data ablation); FID 11.66 on COCO-30k still trails SD v1.5's 9.93.", function (g) {
    head(g, "Where The Scores Land");
    TX(g, 250, 165, "VQAv2 accuracy (zero-shot)", { "font-size": 15, "font-weight": 700, fill: C.ink });
    var a = barRows(g, 250, 180, 44, [["Flamingo-9B", 51.8], ["Flamingo-80B", 56.3], ["Emu-I", 57.2], ["Emu-I*", 62.0]],
      function (v) { return v * 3.4; }, function (v) { return v >= 57 ? C.teal : C.blue; }, function (v) { return v.toFixed(1); });
    TX(g, 640, 165, "COCO captioning CIDEr", { "font-size": 15, "font-weight": 700, fill: C.ink });
    var b = barRows(g, 640, 180, 44, [["Flamingo-9B", 79.4], ["Emu", 112.4], ["Emu-I", 120.4]],
      function (v) { return (v - 60) * 2.6; }, function (v, i) { return i === 0 ? C.blue : C.teal; }, function (v) { return v.toFixed(1); });
    grow(a, 9); grow(b, 9);
    TX(g, 60, 396, "YT-Storyboard-1B ablation (Table 6): Emu-7B COCO 110.8 without the interleaved video-text data, 112.9 with it.", { "font-size": 14, fill: C.dim });
    chip(g, 40, 430, 880, 44, "A 14B MODEL PASSES FLAMINGO-80B ON VQAV2; STORYBOARD DATA BUYS +2.1 CIDEr", C.teal);
    return { update: function (tt) { grow(a, tt); grow(b, tt); } };
  });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Emu: Generative Pretraining in Multimodality", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One autoregressive sequence: classify text tokens, regress image embeddings, decode with a finetuned U-Net.", { "font-size": 15, fill: C.sub });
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

