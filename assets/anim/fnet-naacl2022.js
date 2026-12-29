(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(x, y, txt, attrs, parent) {
    const t = el("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = txt;
    return t;
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { t = clamp01(t); return t * t * (3 - 2 * t); }
  function seg(t, a, b) { return ease((t - a) / (b - a)); }
  const C = {
    bg: "#0e1420", panel: "#182234", panel2: "#1f2c44",
    ink: "#e8eefc", dim: "#93a3c0", line: "#33415e",
    blue: "#5aa2ff", green: "#4ade80", amber: "#fbbf24",
    red: "#f87171", violet: "#c084fc", teal: "#2dd4bf"
  };

  function fade(g, t, a, b) { g.setAttribute("opacity", seg(t, a, b)); }

  function arrow(x1, y1, x2, y2, col, parent) {
    el("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.line, "stroke-width": 1.5 }, parent);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const a1 = ang + 2.6, a2 = ang - 2.6;
    el("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: col || C.line, "stroke-width": 1.5 }, parent);
    el("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: col || C.line, "stroke-width": 1.5 }, parent);
  }

  function banner(root, txt1, txt2, col, y) {
    y = y || 400;
    const g = el("g", { opacity: 0 }, root);
    el("rect", { x: 60, y: y, width: 840, height: 56, rx: 8, fill: C.panel, stroke: col, "stroke-width": 1.5 }, g);
    TX(480, y + 24, txt1, { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, g);
    if (txt2) TX(480, y + 44, txt2, { fill: col, "font-size": 13, "text-anchor": "middle" }, g);
    return g;
  }

  // scene 1: attention is powerful, quadratic, and costly
  function scene1(root) {
    const g = el("g", {}, root);
    const blk = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 112, width: 280, height: 260, rx: 10, fill: C.panel2, stroke: C.line }, blk);
    TX(200, 138, "BERT encoder layer", { fill: C.dim, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, blk);
    el("rect", { x: 90, y: 152, width: 220, height: 44, rx: 6, fill: C.red }, blk);
    TX(200, 179, "Self-Attention", { fill: "#0b1220", "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, blk);
    el("rect", { x: 90, y: 208, width: 220, height: 34, rx: 6, fill: C.panel }, blk);
    TX(200, 230, "add & normalize", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, blk);
    el("rect", { x: 90, y: 254, width: 220, height: 44, rx: 6, fill: C.panel }, blk);
    TX(200, 281, "Feed Forward", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, blk);
    el("rect", { x: 90, y: 310, width: 220, height: 34, rx: 6, fill: C.panel }, blk);
    TX(200, 332, "add & normalize", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, blk);
    TX(200, 394, "mixing cost per layer:  2·n²·dh + 4·n·dh²", { fill: C.red, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, blk);

    const web = el("g", { opacity: 0 }, g);
    TX(660, 128, "every token pair gets a score", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, web);
    const toks = ["the", "cat", "sat", "on", "the", "mat"];
    const px = toks.map(function (_, i) { return 430 + i * 92; });
    const linesG = el("g", {}, web);
    for (let i = 0; i < toks.length; i++) {
      for (let j = i + 1; j < toks.length; j++) {
        const x1 = px[i] + 30, x2 = px[j] + 30;
        const sag = 18 + (j - i) * 6;
        el("path", {
          d: "M " + x1 + " 178 Q " + ((x1 + x2) / 2) + " " + (178 + sag * 2) + " " + x2 + " 178",
          fill: "none", stroke: C.blue, "stroke-width": 1, opacity: 0.35
        }, linesG);
      }
    }
    const tgs = toks.map(function (w, i) {
      const tg = el("g", {}, web);
      el("rect", { x: px[i], y: 140, width: 60, height: 36, rx: 6, fill: C.panel2, stroke: C.blue }, tg);
      TX(px[i] + 30, 163, w, { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, tg);
      return tg;
    });
    TX(660, 258, "15 scores for 6 tokens - 28 for 8, 300k+ for 512", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, web);
    TX(660, 286, "quadratic in sequence length: n² entries per head", { fill: C.amber, "font-size": 13, "text-anchor": "middle" }, web);
    TX(660, 320, "BERT-Base: 112M params, BERT-Large: 339M", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, web);
    TX(660, 348, "attention matrices also eat peak memory", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, web);

    const b = banner(g, "Attention dominates encoder cost - in time and memory", "modern accelerators are often memory-bound, not compute-bound.", C.amber);
    return {
      update: function (t) {
        fade(blk, t, 0.03, 0.2);
        fade(web, t, 0.2, 0.4);
        fade(b, t, 0.6, 0.78);
      }
    };
  }

  // scene 2: naive mixers - what happens if attention is removed?
  function scene2(root) {
    const g = el("g", {}, root);
    TX(480, 122, "Swap the attention box for a simpler mixer. How much GLUE accuracy survives?", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, g);
    const rows = [
      { nm: "BERT", desc: "self-attention (reference)", score: 83.3, col: C.blue },
      { nm: "Linear", desc: "two learnable dense matrices", score: 77.0, col: C.teal },
      { nm: "Random", desc: "two fixed random matrices", score: 56.6, col: C.violet },
      { nm: "FF-only", desc: "no mixing at all", score: 49.3, col: C.red }
    ];
    const rgs = rows.map(function (r, i) {
      const y = 146 + i * 58;
      const rg = el("g", { opacity: 0 }, g);
      TX(76, y + 24, r.nm, { fill: C.ink, "font-size": 15, "font-weight": 800 }, rg);
      TX(76, y + 44, r.desc, { fill: C.dim, "font-size": 11 }, rg);
      el("rect", { x: 260, y: y + 14, width: 440, height: 24, rx: 5, fill: C.panel }, rg);
      el("rect", { x: 260, y: y + 14, width: Math.round(440 * r.score / 90), height: 24, rx: 5, fill: r.col }, rg);
      TX(720, y + 31, r.score.toFixed(1), { fill: r.col, "font-size": 14, "font-weight": 800 }, rg);
      return rg;
    });
    const b = banner(g, "Learned linear mixing nearly works - random or no mixing collapses", "STS-B: FF-only FAILs entirely. Whatever replaces attention must be structured.", C.amber);
    return {
      update: function (t) {
        rgs.forEach(function (rg, i) { fade(rg, t, 0.05 + i * 0.1, 0.2 + i * 0.1); });
        fade(b, t, 0.55, 0.75);
      }
    };
  }

  // scene 3: the Fourier mixing sublayer
  function scene3(root) {
    const g = el("g", {}, root);
    const mat = el("g", { opacity: 0 }, g);
    el("rect", { x: 390, y: 150, width: 200, height: 130, rx: 8, fill: C.panel2, stroke: C.line }, mat);
    TX(490, 178, "x", { fill: C.ink, "font-size": 18, "font-weight": 800, "text-anchor": "middle" }, mat);
    TX(490, 200, "sequence x hidden", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, mat);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 7; c++) {
        el("rect", { x: 425 + c * 20, y: 214 + r * 14, width: 14, height: 8, rx: 2, fill: r === 1 ? C.amber : C.line, opacity: r === 1 ? 0.9 : 0.6 }, mat);
      }
    }
    TX(490, 296, "one row lit = one token's 768 features", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, mat);

    const fh = el("g", { opacity: 0 }, g);
    arrow(612, 190, 668, 190, C.violet, fh);
    TX(815, 180, "Fh: 1D DFT across features", { fill: C.violet, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, fh);
    TX(815, 202, "each token's vector -> frequencies", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, fh);
    const fs = el("g", { opacity: 0 }, g);
    arrow(370, 215, 290, 215, C.teal, fs);
    TX(180, 200, "Fseq: 1D DFT across tokens", { fill: C.teal, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, fs);
    TX(180, 222, "all tokens -> all positions", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, fs);
    TX(180, 244, "fixed twiddle-factor weights", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, fs);

    const eq = el("g", { opacity: 0 }, g);
    el("rect", { x: 330, y: 320, width: 300, height: 50, rx: 8, fill: C.panel, stroke: C.green, "stroke-width": 1.5 }, eq);
    TX(480, 351, "y = Re( Fseq( Fh(x) ) )", { fill: C.green, "font-size": 18, "font-weight": 800, "text-anchor": "middle" }, eq);
    TX(480, 388, "keep only the real part - no downstream layer sees complex numbers", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, eq);

    const chips = el("g", { opacity: 0 }, g);
    ["0 learnable parameters", "FFT: O(n log n)", "TPU: cached DFT matrix, n <= 4096"].forEach(function (s, i) {
      const x = 90 + i * 270;
      el("rect", { x: x, y: 408, width: 250, height: 34, rx: 17, fill: C.panel2, stroke: C.line }, chips);
      TX(x + 125, 430, s, { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, chips);
    });
    return {
      update: function (t) {
        fade(mat, t, 0.03, 0.2);
        fade(fh, t, 0.2, 0.38);
        fade(fs, t, 0.35, 0.53);
        fade(eq, t, 0.55, 0.72);
        fade(chips, t, 0.7, 0.86);
      }
    };
  }

  // scene 4: the FNet block - BERT minus attention
  function scene4(root) {
    const g = el("g", {}, root);
    const stack = el("g", { opacity: 0 }, g);
    const cx = 250;
    function box(y, h, fill, txt, tcol) {
      el("rect", { x: cx - 130, y: y, width: 260, height: h, rx: 7, fill: fill }, stack);
      TX(cx, y + h / 2 + 5, txt, { fill: tcol || C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, stack);
      return y + h;
    }
    let y = 108;
    y = box(y, 30, C.panel, "Input tokens", C.dim) + 8;
    y = box(y, 40, "#f2b8b8", "Embeddings: word+pos+type", "#0b1220") + 8;
    y = box(y, 40, "#f5c26b", "Fourier  (2D DFT - no attention!)", "#0b1220") + 8;
    y = box(y, 30, "#f7e08a", "add & normalize", "#0b1220") + 8;
    y = box(y, 40, "#a8c8f0", "Feed Forward", "#0b1220") + 8;
    y = box(y, 30, "#f7e08a", "add & normalize", "#0b1220") + 8;
    TX(cx, y + 20, "... repeated N times ...", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, stack);
    arrow(cx + 134, 168, cx + 170, 168, C.line, stack);
    arrow(cx + 170, 168, cx + 170, 340, C.line, stack);
    arrow(cx + 170, 340, cx + 134, 340, C.line, stack);
    TX(cx + 182, 258, "residual", { fill: C.dim, "font-size": 11 }, stack);

    const notes = el("g", { opacity: 0 }, g);
    const items = [
      ["No attention anywhere", "the Fourier sublayer does all token mixing", C.violet],
      ["Position embeddings optional", "the DFT's n,k indices already encode position", C.teal],
      ["Feed-forwards unchanged", "in frequency domain they act like convolutions", C.blue],
      ["Hybrid option", "turn the last 2 blocks back into attention", C.green]
    ];
    items.forEach(function (it, i) {
      const yy = 120 + i * 66;
      el("rect", { x: 520, y: yy, width: 380, height: 54, rx: 8, fill: C.panel2, stroke: it[2], "stroke-width": 1.2 }, notes);
      TX(540, yy + 22, it[0], { fill: it[2], "font-size": 13, "font-weight": 800 }, notes);
      TX(540, yy + 42, it[1], { fill: C.dim, "font-size": 12 }, notes);
    });
    const b = banner(g, "FNet = the BERT encoder with the attention sublayer deleted", "same embeddings, same feed-forwards - mixing is now one fixed transform.", C.green);
    return {
      update: function (t) {
        fade(stack, t, 0.03, 0.25);
        fade(notes, t, 0.25, 0.5);
        fade(b, t, 0.62, 0.8);
      }
    };
  }

  // scene 5: speed dividends (Table 3)
  function scene5(root) {
    const g = el("g", {}, root);
    const groups = [
      { name: "pre-train GPU", unit: "8 V100s", a: 305, b: 169, bl: "1.8x" },
      { name: "pre-train TPU", unit: "4x4 v3", a: 213, b: 128, bl: "1.7x" },
      { name: "inference GPU", unit: "ms / batch", a: 82, b: 46, bl: "1.8x" }
    ];
    const y0 = 372, sc = 0.62;
    const bars = el("g", { opacity: 0 }, g);
    el("line", { x1: 100, y1: y0, x2: 860, y2: y0, stroke: C.line, "stroke-width": 1 }, bars);
    TX(110, 128, "milliseconds per batch (smaller = better)", { fill: C.dim, "font-size": 13 }, bars);
    groups.forEach(function (gr, i) {
      const gx = 150 + i * 270;
      const hA = gr.a * sc, hB = gr.b * sc;
      el("rect", { x: gx, y: y0 - hA, width: 66, height: hA, rx: 4, fill: C.blue }, bars);
      TX(gx + 33, y0 - hA - 10, String(gr.a), { fill: C.blue, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, bars);
      el("rect", { x: gx + 84, y: y0 - hB, width: 66, height: hB, rx: 4, fill: C.green }, bars);
      TX(gx + 117, y0 - hB - 10, gr.b, { fill: C.green, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, bars);
      TX(gx + 33, y0 - hA - 28, "BERT", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, bars);
      TX(gx + 117, y0 - hB - 28, "FNet", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, bars);
      TX(gx + 75, y0 + 24, gr.name, { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, bars);
      TX(gx + 75, y0 + 42, gr.unit + " - " + gr.bl + " faster", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, bars);
    });
    const b = banner(g, "80% faster pre-training on GPUs, 70% faster on TPUs", "FNet-Base runs at just 63% of BERT's GFLOPS per example.", C.green);
    return {
      update: function (t) {
        fade(bars, t, 0.05, 0.5);
        fade(b, t, 0.6, 0.78);
      }
    };
  }

  // scene 6: headline results
  function scene6(root) {
    const g = el("g", {}, root);
    const tiles = [
      { big: "92-97%", small: "of BERT's GLUE accuracy", det: "76.7 vs 83.3 (Base)", det2: "81.9 vs 84.7 (Large)", col: C.blue },
      { big: "1.8x", small: "faster GPU pre-training", det: "169 vs 305 ms/batch", det2: "63% of BERT's FLOPS", col: C.green },
      { big: "16K", small: "token sequences on GPU", det: "83 ms/batch inference", det2: "Transformer: out of memory", col: C.violet }
    ];
    const tgs = tiles.map(function (tl, i) {
      const x = 70 + i * 290;
      const tg = el("g", { opacity: 0 }, g);
      el("rect", { x: x, y: 116, width: 270, height: 150, rx: 10, fill: C.panel2, stroke: tl.col, "stroke-width": 1.5 }, tg);
      TX(x + 135, 168, tl.big, { fill: tl.col, "font-size": 34, "font-weight": 800, "text-anchor": "middle" }, tg);
      TX(x + 135, 196, tl.small, { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, tg);
      TX(x + 135, 222, tl.det, { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, tg);
      TX(x + 135, 244, tl.det2, { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, tg);
      return tg;
    });
    const hyb = el("g", { opacity: 0 }, g);
    el("rect", { x: 70, y: 290, width: 820, height: 56, rx: 8, fill: C.panel, stroke: C.teal, "stroke-width": 1.2 }, hyb);
    TX(480, 313, "FNet-Hybrid: add back just 2 attention layers", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, hyb);
    TX(480, 334, "97-99% of BERT accuracy, still 40-70% faster training", { fill: C.teal, "font-size": 13, "text-anchor": "middle" }, hyb);
    const b = banner(g, "Attention helps - but it was never irreplaceable", "a parameter-free Fourier transform recovers most of the model at a fraction of the cost.", C.green);
    return {
      update: function (t) {
        tgs.forEach(function (tg, i) { fade(tg, t, 0.05 + i * 0.12, 0.2 + i * 0.12); });
        fade(hyb, t, 0.45, 0.62);
        fade(b, t, 0.65, 0.82);
      }
    };
  }

  const STEPS = [
    {
      build: scene1,
      title: "Attention: Powerful, Quadratic, Costly",
      subtitle: "Every layer scores every token pair - time and memory both grow with the square of the sequence length",
      footer: "Section 1 & Table 1: BERT's mixing layer costs 2·n²·dh + 4·n·dh² operations per layer.",
      caption: "The problem: self-attention's quadratic attention matrices dominate encoder time and memory."
    },
    {
      build: scene2,
      title: "Could Anything Else Mix Tokens?",
      subtitle: "Learned linear matrices nearly work, but random mixing or no mixing at all collapses accuracy",
      footer: "Table 2: GLUE averages - BERT 83.3, Linear 77.0, Random 56.6, FF-only 49.3.",
      caption: "The baselines: only structured mixing survives - the replacement for attention must have structure."
    },
    {
      build: scene3,
      title: "The Answer: A Fixed Fourier Transform",
      subtitle: "A 2D DFT - across features, then across tokens - mixes every token into every output position",
      footer: "Equation 3: y = real part of Fseq(Fh(x)), with zero learnable parameters.",
      caption: "The mechanism: one fixed 2D DFT replaces self-attention entirely."
    },
    {
      build: scene4,
      title: "FNet: BERT Minus Attention",
      subtitle: "Fourier sublayer in place of self-attention; embeddings and feed-forwards stay exactly as in BERT",
      footer: "Section 3.2: alternating Fourier and feed-forward blocks; position embeddings become optional.",
      caption: "The architecture: a standard encoder block whose attention box is now a fixed Fourier mix."
    },
    {
      build: scene5,
      title: "The Speed Dividend",
      subtitle: "Milliseconds per batch on 8 V100 GPUs and 4x4 TPU v3 chips - FNet wins everywhere",
      footer: "Table 3: FNet-Base pre-trains at 169 ms (GPU) / 128 ms (TPU) vs BERT's 305 / 213.",
      caption: "The payoff: 1.7-1.8x faster pre-training and inference at 63% of BERT's FLOPS."
    },
    {
      build: scene6,
      title: "Headline: 92-97% of BERT, Far Less Cost",
      subtitle: "Accuracy nearly intact, training much faster, and sequences up to 16K tokens on GPUs",
      footer: "Tables 2-4: GLUE, speed, and Long-Range Arena results from the paper.",
      caption: "The result: near-BERT accuracy at a fraction of the cost - and hybrids prove attention is optional."
    }
  ];

  function mount(host) {
    if (host._pwaDestroy) host._pwaDestroy();
    const W = 960, H = 540;
    const svg = el("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", preserveAspectRatio: "xMidYMid meet" });
    svg.style.display = "block";
    svg.style.background = C.bg;
    svg.style.borderRadius = "12px";
    host.appendChild(svg);
    el("rect", { x: 0, y: 0, width: W, height: H, fill: C.bg }, svg);
    const titleTx = TX(40, 54, "", { fill: C.ink, "font-size": 24, "font-weight": 800 }, svg);
    const subTx = TX(40, 84, "", { fill: C.dim, "font-size": 15 }, svg);
    const sceneRoot = el("g", {}, svg);
    el("line", { x1: 40, y1: 496, x2: W - 40, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    const footTx = TX(40, 522, "", { fill: C.dim, "font-size": 15 }, svg);
    const scenes = STEPS.map(function (s) {
      const g = el("g", { display: "none" }, sceneRoot);
      const api = s.build(g);
      return { g: g, api: api, step: s };
    });
    let cur = -1, playing = true, t0 = null, raf = null;
    const DUR = 2600, HOLD = 500;
    function show(i) {
      if (i === cur) return;
      if (cur >= 0) scenes[cur].g.setAttribute("display", "none");
      cur = i;
      scenes[cur].g.setAttribute("display", null);
      scenes[cur].api.update(0);
      titleTx.textContent = scenes[cur].step.title;
      subTx.textContent = scenes[cur].step.subtitle;
      footTx.textContent = scenes[cur].step.footer;
      t0 = null;
    }
    function frame(ts) {
      if (t0 === null) t0 = ts;
      const el0 = ts - t0;
      const total = DUR + HOLD;
      const t = playing ? Math.min(el0 / DUR, 1) : 1;
      scenes[cur].api.update(t);
      if (el0 >= total && playing) { show((cur + 1) % STEPS.length); }
      raf = requestAnimationFrame(frame);
    }
    function startLoop() { if (raf === null) raf = requestAnimationFrame(frame); }
    function stopLoop() { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } }
    const ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;";
    const prevB = document.createElement("button");
    prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    const playB = document.createElement("button");
    playB.className = "pwa-play"; playB.textContent = "Pause";
    const nextB = document.createElement("button");
    nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
    const ind = document.createElement("span");
    ind.className = "pwa-ind";
    ind.style.cssText = "color:#93a3c0;font-size:13px;margin-left:4px;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(ind);
    host.appendChild(ctl);
    const cap = document.createElement("div");
    cap.className = "pwa-cap";
    cap.style.cssText = "color:#93a3c0;font-size:14px;margin-top:8px;line-height:1.5;";
    host.appendChild(cap);
    function setCaption() {
      cap.textContent = scenes[cur].step.caption;
      ind.textContent = "step " + (cur + 1) + " / " + STEPS.length;
    }
    prevB.addEventListener("click", function () { show((cur - 1 + STEPS.length) % STEPS.length); setCaption(); });
    nextB.addEventListener("click", function () { show((cur + 1) % STEPS.length); setCaption(); });
    playB.addEventListener("click", function () {
      playing = !playing;
      playB.textContent = playing ? "Pause" : "Play";
      t0 = null;
    });
    show(0);
    setCaption();
    const q = new URLSearchParams(location.search);
    const stepParam = parseInt(q.get("step"), 10);
    if (!isNaN(stepParam) && stepParam >= 1 && stepParam <= STEPS.length) {
      playing = false;
      playB.textContent = "Play";
      show(stepParam - 1);
      scenes[cur].api.update(1);
      setCaption();
    } else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      playing = false;
      playB.textContent = "Play";
      scenes[cur].api.update(1);
    }
    startLoop();
    host._pwaDestroy = function () {
      stopLoop();
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (cap.parentNode) cap.parentNode.removeChild(cap);
      host._pwaDestroy = null;
    };
  }
  window.PaperAnim = { mount: mount };
})();