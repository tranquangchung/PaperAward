/* Phenaki: variable-length video from open textual timelines (Google, arXiv 2210.02399)
   6 scenes: C-ViViT tokenizer, five-loss objective, MaskGIT decoding, data mix, results, story mode.
   All numbers from the paper: Sec 2-3, Tables 1-3, Appendix B. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- tiny DOM/SVG helpers ---------- */
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var n = S("text", a, parent);
    n.textContent = str;
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  /* S1 — C-ViViT tokenizer */
  step("C-ViViT tokenizes video: frame 1 gets 8x8 spatial patches; later frames get 2x8x8 spatio-temporal patches with causal attention.",
    "Source: Sec 2.1. 4 spatial + 4 temporal transformer layers, 512 hidden units, 8 heads, 2048 MLP, embedding dim 32.",
    function (g) {
      heading(g, "One encoder for images, clips, and any length");
      var frames = [];
      for (var i = 0; i < 5; i++) {
        var col = i === 0 ? C.blue : C.teal;
        frames.push(S("rect", { x: 60 + i * 96, y: 150, width: 84, height: 56, rx: 4, fill: col, opacity: 0.8 }, g));
        TX(g, 60 + i * 96 + 42, 224, i === 0 ? "frame 1" : "frame " + (i + 1), { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 102, 142, "spatial 8x8 patches", { "font-size": 12, fill: C.blue, "text-anchor": "middle", "font-weight": 600 });
      TX(g, 390, 142, "2x8x8 spatio-temporal patches, causal attention", { "font-size": 12, fill: C.teal, "text-anchor": "middle", "font-weight": 600 });
      arrow(g, 420, 250, 420, 290, C.orange);
      var toks = [];
      for (var r = 0; r < 3; r++) {
        for (var c = 0; c < 14; c++) {
          toks.push(S("rect", { x: 60 + c * 24, y: 300 + r * 24, width: 18, height: 18, rx: 2, fill: C.ink, opacity: 0.15 + 0.7 * ((r * 14 + c) % 7) / 6 }, g));
        }
      }
      TX(g, 60, 400, "tokens: (t_z+1) x w_z x h_z  —  codebook of 8192 entries, commitment beta = 0.25", { "font-size": 12, fill: C.sub });
      card(g, 560, 260, 340, 100, C.orange, "Causal in time", [
        "each token sees only earlier frames",
        "images = videos of length 1"
      ]);
      return {
        update: function (tt) {
          for (var i = 0; i < 5; i++) frames[i].setAttribute("opacity", tt > i * 0.12 ? 0.8 : 0.08);
          var n = Math.floor(toks.length * Math.max(0, (tt - 0.4) / 0.6));
          for (var j = 0; j < toks.length; j++) toks[j].setAttribute("opacity", j < n ? 0.15 + 0.7 * ((j % 42) % 7) / 6 : 0.05);
        }
      };
    });

  /* S2 — tokenizer objective */
  step("The tokenizer trains with five losses: VQ plus adversarial 0.1, image-perceptual 0.1, video-perceptual (I3D) 1.0, L2 1.0.",
    "Source: Sec 2.1. Codes are factorized and L2-normalized, following ViT-VQGAN; discriminator is StyleGAN-style.",
    function (g) {
      heading(g, "L = L_VQ + 0.1 L_Adv + 0.1 L_IP + 1.0 L_VP + 1.0 L2");
      var rows = [card(g, 60, 150, 460, 177, C.ink, "Five losses, one objective", [
        "L_VQ  - pull z to code, code to z; beta = 0.25",
        "L_Adv - StyleGAN discriminator; weight 0.1",
        "L_IP  - image perceptual loss; weight 0.1",
        "L_VP  - video perceptual on I3D; weight 1.0",
        "L2    - pixel reconstruction; weight 1.0"
      ])];
      card(g, 560, 150, 340, 122, C.teal, "Why it matters (Table 3, MiT)", [
        "C-ViViT: FVD 65.78, 1536 tokens",
        "ViT VQ-GAN: FVD 166.6, 2560 tokens",
        "Conv VQ-GAN: FVD 306.1, 2560 tokens"
      ]);
      card(g, 560, 292, 340, 100, C.orange, "Factorized codes", [
        "L2-normalized, 8192 entries",
        "stable VQ training at this size"
      ]);
      return {
        update: function (tt) {
          rows[0].setAttribute("opacity", tt > 0.2 ? 1 : 0.25);
        }
      };
    });

  /* S3 — MaskGIT parallel decoding */
  step("MaskGIT decoding: start all tokens masked, predict every masked token in parallel, keep the confident fraction, re-mask the rest.",
    "Source: Sec 2.2. Training: gamma ~ U(0,1), loss on masked tokens only; text dropped 10% of the time (classifier-free guidance).",
    function (g) {
      heading(g, "12-48 steps, no matter how long the video");
      function grid(x0, y0, state) {
        var cells = [];
        for (var i = 0; i < 28; i++) {
          var on = state === "all" ? true : (state === "part" ? i % 2 === 0 : false);
          var col = on ? C.teal : C.dim;
          cells.push(S("rect", { x: x0 + (i % 14) * 20, y: y0 + Math.floor(i / 14) * 20, width: 15, height: 15, rx: 2, fill: col, opacity: on ? 0.85 : 0.35 }, g));
        }
        return cells;
      }
      var g1 = grid(60, 170, "mask"), g2 = grid(360, 170, "part"), g3 = grid(660, 170, "all");
      TX(g, 200, 150, "step 0: all [MASK]", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 500, 150, "step k: predict all, keep b_i", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 800, 150, "done (12-48 steps)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 338, 195, 356, 195, C.orange);
      arrow(g, 638, 195, 656, 195, C.orange);
      card(g, 60, 270, 400, 122, C.blue, "The generator", [
        "1.8B params: 24 layers, 2048 hidden,",
        "32 heads, 8192 MLP",
        "T5X text via cross-attention"
      ]);
      card(g, 500, 270, 400, 122, C.teal, "Sampling settings (paper)", [
        "vs NUWA: lambda 0.1, 12 iters, temp 4",
        "ablation: lambda 6, 24 iters, temp 4",
        "showcase: lambda 12, 48 iters, temp 8"
      ]);
      return {
        update: function (tt) {
          for (var i = 0; i < 28; i++) {
            var dec = i % 2 === 0 || i > 14;
            g2[i].setAttribute("opacity", dec && tt > 0.4 ? 0.85 : 0.35);
            g2[i].setAttribute("fill", dec && tt > 0.4 ? C.teal : C.dim);
            g3[i].setAttribute("opacity", tt > 0.7 ? 0.85 : 0.35);
          }
        }
      };
    });

  /* S4 — training data mix */
  step("Training mixes 15M text-video pairs (8 FPS, ~1.4-second clips), 50M text-image pairs and 400M LAION-400M pairs: 80% video, 10%+10% images.",
    "Source: Sec 3.2. 1M steps at batch 512, under 5 days. Images mask only first-frame tokens.",
    function (g) {
      heading(g, "Images teach concepts; videos teach motion");
      var b1 = hbar(g, 60, 160, 320, 34, C.teal, "text-video pairs, 8 FPS clips", "15M");
      var b2 = hbar(g, 60, 230, 320, 34, C.blue, "text-image pairs", "50M");
      var b3 = hbar(g, 60, 300, 320, 34, C.orange, "LAION-400M pairs", "400M");
      card(g, 540, 140, 360, 100, C.teal, "Mixture", [
        "80% video / 10% + 10% images",
        "1M steps, batch 512, < 5 days"
      ]);
      card(g, 540, 260, 360, 138, C.orange, "Trade-off (Table 2)", [
        "100/0 video: FVD 168.9, T2I FID 53.9",
        "80/20: FVD 198.4, FID 29.4",
        "50/50: FVD 239.7, FID 30.5",
        "more images: better concepts, worse motion"
      ]);
      return {
        update: function (tt) {
          b1.set(Math.max(ease(tt) * 0.04, 0.02), tt > 0.1);
          b2.set(Math.max(ease(tt) * 0.13, 0.02), tt > 0.3);
          b3.set(ease(tt), tt > 0.5);
        }
      };
    });

  /* S5 — results */
  step("Zero-shot Kinetics-400 video FID: Phenaki 3.84 beats NUWA's 7.05 — and NUWA was fine-tuned on K400 while Phenaki never saw it.",
    "Source: Table 1 (0.9B model, 50/50 data mix). Lower is better. FID computed per-frame (image) or over clips (video).",
    function (g) {
      heading(g, "K400 video FID (zero-shot)  ·  MiT reconstruction FVD");
      var rows = [["T2V", 14.65], ["SC", 7.34], ["TFGAN", 7.19], ["NUWA (ft)", 7.05], ["Phenaki [0-shot]", 3.84]];
      var bars = [];
      for (var i = 0; i < 5; i++) {
        bars.push(hbar(g, 60, 150 + i * 44, 300, 26, i === 4 ? C.teal : C.dim, rows[i][0], String(rows[i][1])));
      }
      var rows2 = [["Conv VQ-GAN", 306.1], ["ViT VQ-GAN", 166.6], ["C-ViViT (ours)", 65.78]];
      var bars2 = [];
      for (var j = 0; j < 3; j++) {
        bars2.push(hbar(g, 560, 170 + j * 52, 280, 26, j === 2 ? C.teal : C.dim, rows2[j][0], String(rows2[j][1])));
      }
      TX(g, 560, 145, "MiT FVD, 10 frames at 128x128 (Table 3)", { "font-size": 13, fill: C.sub });
      TX(g, 60, 130, "K400 FID-video (Table 1)", { "font-size": 13, fill: C.sub });
      return {
        update: function (tt) {
          for (var i = 0; i < 5; i++) bars[i].set(Math.max(ease(tt) * rows[i][1] / 14.65, 0.02), tt > 0.05 + i * 0.1);
          for (var j = 0; j < 3; j++) bars2[j].set(Math.max(ease(tt) * rows2[j][1] / 306.1, 0.02), tt > 0.1 + j * 0.15);
        }
      };
    });

  /* S6 — story mode, headline */
  step("Story mode: to extend, encode the last K frames (typically 5) and generate the next segment — with a new prompt each time.",
    "Source: Sec 3.1. Causal time makes this possible; the paper calls it the first demonstration of open-domain visual storytelling.",
    function (g) {
      heading(g, "1.4-second clips become minute-long stories");
      var segs = [];
      var prompts = ["prompt A", "prompt B", "prompt C", "prompt D"];
      for (var i = 0; i < 4; i++) {
        segs.push(S("rect", { x: 60 + i * 215, y: 160, width: 200, height: 64, rx: 6, fill: i % 2 ? C.blue : C.teal, opacity: 0.8 }, g));
        TX(g, 60 + i * 215 + 100, 198, prompts[i], { "font-size": 13, fill: "#fff", "text-anchor": "middle", "font-weight": 600 });
        if (i < 3) arrow(g, 60 + i * 215 + 202, 192, 60 + (i + 1) * 215 - 6, 192, C.orange);
      }
      TX(g, 60, 250, "each segment: condition on last K = 5 generated frames; prompt may change at the boundary", { "font-size": 12, fill: C.sub });
      card(g, 60, 262, 840, 89, C.ink, "The loop", ["encode last K frames with C-ViViT  ->  initialize MaskGIT state  ->  generate next segment  ->  repeat"]);
      card(g, 60, 364, 840, 110, C.teal, "Headline results", [
        "zero-shot K400 video FID 3.84 vs NUWA 7.05 (Table 1)",
        "MiT FVD 65.78 vs 166.6 for ViT VQ-GAN (Table 3)",
        "1.8B model, 1M steps, batch 512, under 5 days"
      ]);
      return {
        update: function (tt) {
          for (var i = 0; i < 4; i++) segs[i].setAttribute("opacity", tt > i * 0.2 ? 0.8 : 0.08);
        }
      };
    }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Phenaki: Video from Open Textual Timelines", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Villegas et al., CVPR 2023 — MaskGIT over causal video tokens; 1.4s clips become minute-long stories.",
      { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
    root.appendChild(st);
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

    /* state */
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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