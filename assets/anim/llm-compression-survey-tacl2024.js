(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(x, y, txt, attrs, parent) {
    const n = el("text", Object.assign({ x: x, y: y }, attrs), parent);
    n.textContent = txt;
    return n;
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return ease(clamp01((t - a) / (b - a))); }
  const C = {
    bg: "#0e1420", panel: "#182234", panel2: "#1f2c44", ink: "#e8eefc", dim: "#93a3c0",
    line: "#33415e", blue: "#5aa2ff", green: "#4ade80", amber: "#fbbf24",
    red: "#f87171", violet: "#c084fc", teal: "#2dd4bf"
  };
  function fade(g, t, a, b) {
    const o = seg(t, a, b);
    g.setAttribute("opacity", o);
    return o;
  }
  function arrow(x1, y1, x2, y2, col, parent) {
    el("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, parent);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang - 0.45), y2: y2 - 8 * Math.sin(ang - 0.45), stroke: col, "stroke-width": 2 }, parent);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang + 0.45), y2: y2 - 8 * Math.sin(ang + 0.45), stroke: col, "stroke-width": 2 }, parent);
  }
  function banner(root, txt1, txt2, col, y) {
    const yy = y === undefined ? 400 : y;
    const g = el("g", { opacity: 0 }, root);
    el("rect", { x: 60, y: yy, width: 840, height: 56, rx: 8, fill: C.panel, stroke: col, "stroke-width": 1.5 }, g);
    TX(480, yy + 24, txt1, { fill: col, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, g);
    TX(480, yy + 44, txt2, { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    return g;
  }

  // scene 1: the problem - GPT-175B's footprint
  function scene1(root) {
    const g = el("g", {}, root);
    const big = el("g", { opacity: 0 }, g);
    el("rect", { x: 70, y: 150, width: 280, height: 180, rx: 10, fill: C.panel, stroke: C.red, "stroke-width": 2 }, big);
    TX(210, 200, "GPT-175B", { fill: C.ink, "font-size": 30, "font-weight": 800, "text-anchor": "middle" }, big);
    TX(210, 232, "175 billion parameters", { fill: C.dim, "font-size": 14, "text-anchor": "middle" }, big);
    TX(210, 258, "trained on massive text", { fill: C.dim, "font-size": 14, "text-anchor": "middle" }, big);
    TX(210, 296, "spectacular - and enormous", { fill: C.red, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, big);
    const stats = [
      ["350 GB", "memory minimum in FP16 - 2 bytes per parameter", C.amber],
      ["5x A100 80GB", "GPUs just to run inference", C.red],
      ["$$ and latency", "every extra GB and millisecond costs money", C.violet]
    ];
    const tileGs = stats.map(function (s, i) {
      const tg = el("g", { opacity: 0 }, g);
      const y = 140 + i * 95;
      el("rect", { x: 470, y: y, width: 420, height: 80, rx: 8, fill: C.panel, stroke: s[2], "stroke-width": 1.5 }, tg);
      TX(494, y + 32, s[0], { fill: s[2], "font-size": 19, "font-weight": 800 }, tg);
      TX(494, y + 58, s[1], { fill: C.dim, "font-size": 13 }, tg);
      return tg;
    });
    const ar = el("g", { opacity: 0 }, g);
    arrow(355, 240, 462, 240, C.amber, ar);
    TX(408, 226, "costs", { fill: C.amber, "font-size": 12.5, "text-anchor": "middle" }, ar);
    const b = banner(g, "Model compression: same behavior, smaller footprint", "quantization, pruning, distillation and factorization - surveyed in one map", C.green, 430);
    return {
      update: function (t) {
        fade(big, t, 0.05, 0.3);
        tileGs.forEach(function (tg, i) { fade(tg, t, 0.3 + i * 0.12, 0.45 + i * 0.12); });
        fade(ar, t, 0.25, 0.4);
        fade(b, t, 0.7, 0.85);
      }
    };
  }

  // scene 2: the taxonomy - four families
  function scene2(root) {
    const g = el("g", {}, root);
    const rootG = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 220, width: 200, height: 120, rx: 10, fill: C.panel, stroke: C.ink, "stroke-width": 1.5 }, rootG);
    TX(160, 272, "Compress", { fill: C.ink, "font-size": 20, "font-weight": 800, "text-anchor": "middle" }, rootG);
    TX(160, 300, "an LLM", { fill: C.ink, "font-size": 20, "font-weight": 800, "text-anchor": "middle" }, rootG);
    const fams = [
      ["Quantization (section 3)", "QAT or PTQ - weight-only, weight-activation, KV cache", C.blue],
      ["Pruning (section 4)", "unstructured, structured, semi-structured 2:4", C.green],
      ["Knowledge distillation (section 5)", "black-box CoT/ICL/instructions - white-box MINILLM, GKD", C.violet],
      ["Low-rank factorization (section 6)", "LPLR, ASVD, LASER - decompose W into UV", C.amber]
    ];
    const lines = el("g", { opacity: 0 }, g);
    fams.forEach(function (f, i) {
      arrow(262, 280, 316, 145 + i * 80, C.line, lines);
    });
    const barGs = fams.map(function (f, i) {
      const bg = el("g", { opacity: 0 }, g);
      const y = 110 + i * 80;
      el("rect", { x: 320, y: y, width: 580, height: 70, rx: 8, fill: C.panel, stroke: f[2], "stroke-width": 1.5 }, bg);
      TX(344, y + 28, f[0], { fill: f[2], "font-size": 16, "font-weight": 800 }, bg);
      TX(344, y + 52, f[1], { fill: C.dim, "font-size": 12.5 }, bg);
      return bg;
    });
    const b = banner(g, "Four families attack four different resources", "memory, latency, parameter count, training cost", C.teal, 436);
    return {
      update: function (t) {
        fade(rootG, t, 0.05, 0.25);
        fade(lines, t, 0.25, 0.4);
        barGs.forEach(function (bg, i) { fade(bg, t, 0.3 + i * 0.12, 0.45 + i * 0.12); });
        fade(b, t, 0.8, 0.92);
      }
    };
  }

  // scene 3: quantization - three sub-families
  function scene3(root) {
    const g = el("g", {}, root);
    const panels = [
      ["Weight-only", C.blue, ["GPTQ - AWQ - QuIP", "SqueezeLLM - OWQ - SpQR"], ["3/4-bit via inverse Hessians", "QuIP reaches 2-bit", "AWQ: top 1% in FP16"]],
      ["Weight-activation", C.green, ["ZeroQuant - LLM.int8()", "SmoothQuant - OmniQuant"], ["integer tensor-core matmuls", "real speedups: 3.67x", "activation outliers hurt"]],
      ["KV cache", C.teal, ["KVQuant - KIVI", "WKVQuant"], ["long-context memory", "keys and values in", "fewer bits"]]
    ];
    const panelGs = panels.map(function (p, i) {
      const pg = el("g", { opacity: 0 }, g);
      const x = 60 + i * 300;
      el("rect", { x: x, y: 116, width: 280, height: 290, rx: 10, fill: C.panel, stroke: p[1], "stroke-width": 1.5 }, pg);
      TX(x + 140, 148, p[0], { fill: p[1], "font-size": 17, "font-weight": 800, "text-anchor": "middle" }, pg);
      TX(x + 140, 180, p[2][0], { fill: C.ink, "font-size": 12.5, "text-anchor": "middle" }, pg);
      TX(x + 140, 200, p[2][1], { fill: C.ink, "font-size": 12.5, "text-anchor": "middle" }, pg);
      el("line", { x1: x + 30, y1: 218, x2: x + 250, y2: 218, stroke: C.line, "stroke-width": 1 }, pg);
      p[3].forEach(function (f, j) {
        TX(x + 140, 248 + j * 30, f, { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, pg);
      });
      return pg;
    });
    const b = banner(g, "Post-training quantization: calibrate, shrink, ship", "GPTQ 3.24x on OPT-175B - Olive 4.5x on BLOOM-7B - no retraining, just a calibration set", C.amber, 436);
    return {
      update: function (t) {
        panelGs.forEach(function (pg, i) { fade(pg, t, 0.08 + i * 0.16, 0.24 + i * 0.16); });
        fade(b, t, 0.65, 0.8);
      }
    };
  }

  // scene 4: pruning - three sparsity patterns on 6x6 grids
  function scene4(root) {
    const g = el("g", {}, root);
    function grid(px, py, pattern, col, parent) {
      const cell = 30;
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 6; c++) {
          const cut = pattern(r, c);
          el("rect", {
            x: px + c * cell, y: py + r * cell, width: cell - 3, height: cell - 3, rx: 3,
            fill: cut ? C.bg : C.panel2, stroke: cut ? col : C.line, "stroke-width": cut ? 1.5 : 0.75
          }, parent);
        }
      }
    }
    const panels = [
      [70, "Unstructured", "SparseGPT: -0.14 @ 50%", "irregular - needs kernels", C.red,
        function (r, c) { return ((r * 7 + c * 5 + r * c) % 3) === 0; }],
      [370, "Structured", "SliceGPT: 1.73 @ 30% - 1.87x", "whole neurons, heads, layers", C.blue,
        function (r, c) { return r === 1 || r === 4; }],
      [670, "Semi-structured 2:4", "E-Sparse: 2.13 - 1.53x", "GPU skips the zeros natively", C.violet,
        function (r, c) { return (c % 4) === (r % 2 === 0 ? 1 : 3); }]
    ];
    const panelGs = panels.map(function (p, i) {
      const pg = el("g", { opacity: 0 }, g);
      const inner = el("g", {}, pg);
      grid(p[0] + 12, 130, p[5], p[4], inner);
      TX(p[0] + 105, 118, p[1], { fill: p[4], "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, inner);
      TX(p[0] + 105, 348, p[2], { fill: C.ink, "font-size": 12.5, "text-anchor": "middle" }, inner);
      TX(p[0] + 105, 372, p[3], { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, inner);
      return pg;
    });
    const b = banner(g, "The sparsity pattern decides the speedup", "unstructured prunes hardest but runs slow; 2:4 is hardware-friendly by design", C.amber, 420);
    return {
      update: function (t) {
        panelGs.forEach(function (pg, i) { fade(pg, t, 0.08 + i * 0.18, 0.24 + i * 0.18); });
        fade(b, t, 0.7, 0.85);
      }
    };
  }

  // scene 5: knowledge distillation - access decides the mode
  function scene5(root) {
    const g = el("g", {}, root);
    const teach = el("g", { opacity: 0 }, g);
    el("rect", { x: 70, y: 150, width: 250, height: 190, rx: 10, fill: C.panel, stroke: C.blue, "stroke-width": 1.5 }, teach);
    TX(195, 178, "Teacher LLM", { fill: C.blue, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, teach);
    el("rect", { x: 88, y: 194, width: 214, height: 56, rx: 7, fill: C.panel2, stroke: C.line }, teach);
    TX(195, 216, "Closed APIs (GPT-4)", { fill: C.ink, "font-size": 12.5, "font-weight": 700, "text-anchor": "middle" }, teach);
    TX(195, 236, "only outputs are visible", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, teach);
    el("rect", { x: 88, y: 264, width: 214, height: 56, rx: 7, fill: C.panel2, stroke: C.line }, teach);
    TX(195, 286, "Open weights (Llama-2-70B)", { fill: C.ink, "font-size": 12.5, "font-weight": 700, "text-anchor": "middle" }, teach);
    TX(195, 306, "logits + hidden states visible", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, teach);
    const stud = el("g", { opacity: 0 }, g);
    el("rect", { x: 650, y: 190, width: 230, height: 110, rx: 10, fill: C.panel, stroke: C.green, "stroke-width": 1.5 }, stud);
    TX(765, 222, "Student LLM", { fill: C.green, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, stud);
    TX(765, 248, "smaller, cheaper", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, stud);
    TX(765, 272, "trained to imitate", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, stud);
    const bb = el("g", { opacity: 0 }, g);
    const dline = el("line", { x1: 325, y1: 205, x2: 640, y2: 215, stroke: C.amber, "stroke-width": 2, "stroke-dasharray": "7 5" }, bb);
    TX(480, 190, "black-box: text only", { fill: C.amber, "font-size": 12.5, "font-weight": 700, "text-anchor": "middle" }, bb);
    TX(480, 172, "CoT Prompting, Fine-tune-CoT, SELF-INSTRUCT", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, bb);
    const wb = el("g", { opacity: 0 }, g);
    const wline = el("line", { x1: 325, y1: 292, x2: 640, y2: 268, stroke: C.violet, "stroke-width": 2 }, wb);
    TX(480, 322, "white-box: internals", { fill: C.violet, "font-size": 12.5, "font-weight": 700, "text-anchor": "middle" }, wb);
    TX(480, 340, "MINILLM (reverse KL), GKD, TED", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, wb);
    const b = banner(g, "Access decides the mode", "closed teacher means distilling from text; open teacher means distilling from logits and features", C.teal, 436);
    return {
      update: function (t) {
        fade(teach, t, 0.05, 0.2);
        fade(stud, t, 0.15, 0.3);
        fade(bb, t, 0.3, 0.5);
        fade(wb, t, 0.45, 0.65);
        fade(b, t, 0.72, 0.88);
      }
    };
  }

  // scene 6: headline result - perplexity cost of pruning (Table 2)
  function scene6(root) {
    const g = el("g", {}, root);
    const zeroX = 180, scale = 42;
    const axis = el("g", { opacity: 0 }, g);
    el("line", { x1: zeroX, y1: 124, x2: zeroX, y2: 424, stroke: C.line, "stroke-width": 1.5 }, axis);
    TX(zeroX, 114, "0", { fill: C.dim, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, axis);
    TX(310, 424, "\u0394PPL from sparsification (lower is better)", { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, axis);
    const rows = [
      ["SparseGPT OPT-175B 50%", -0.14, C.green, "-0.14 \u2014 quality improves slightly"],
      ["SAMSP LLaMA2-13B 50%", 0.63, C.blue, ""],
      ["Wanda LLaMA-65B 50%", 1.01, C.blue, ""],
      ["SliceGPT LLaMA2-70B 30%", 1.73, C.violet, "1.87x faster"],
      ["E-Sparse 2:4", 2.13, C.violet, "1.53x faster"],
      ["Shortened LLaMA 35%", 10.5, C.red, "structured rows pay more"]
    ];
    const rowGs = rows.map(function (r, i) {
      const y = 134 + i * 48;
      const rg = el("g", { opacity: 0 }, g);
      TX(zeroX - 12, y + 17, r[0], { fill: C.ink, "font-size": 12.5, "text-anchor": "end" }, rg);
      const w = Math.abs(r[1]) * scale;
      const bx = r[1] >= 0 ? zeroX : zeroX - w;
      el("rect", { x: bx, y: y, width: Math.max(w, 3), height: 24, rx: 4, fill: r[2] }, rg);
      const num = (r[1] > 0 ? "+" : "") + r[1].toFixed(2);
      const lab = r[1] >= 0 ? num + (r[3] ? "  " + r[3] : "") : r[3];
      TX(r[1] >= 0 ? zeroX + w + 8 : zeroX + 10, y + 17, lab, { fill: r[2], "font-size": 12, "font-weight": 700, "text-anchor": "start" }, rg);
      return rg;
    });
    const b = banner(g, "50% sparsity is nearly free", "SparseGPT trims half of OPT-175B and perplexity actually drops 0.14 points", C.green, 436);
    return {
      update: function (t) {
        fade(axis, t, 0.02, 0.14);
        rowGs.forEach(function (rg, i) { fade(rg, t, 0.08 + i * 0.1, 0.24 + i * 0.1); });
        fade(b, t, 0.72, 0.88);
      }
    };
  }

  const STEPS = [
    {
      build: scene1,
      title: "The problem: models too big to run",
      subtitle: "GPT-3 at 175B parameters needs ~350 GB in FP16 - no single GPU, let alone a laptop, can serve it",
      footer: "Compression shrinks memory, latency and cost - the survey organizes how every major family does it",
      caption: "A 175-billion-parameter model needs roughly 350 GB of memory in FP16 and about five A100 80GB GPUs just to hold the weights, before any KV cache. The survey's job: shrink that footprint with as little quality loss as possible."
    },
    {
      build: scene2,
      title: "One taxonomy, four families",
      subtitle: "The survey sorts every method into quantization, pruning, knowledge distillation and low-rank factorization",
      footer: "QAT and KD are task-based (trained for a target task); the rest are task-agnostic post-hoc transforms",
      caption: "Figure 1's taxonomy: quantization lowers the numeric precision of weights and activations; pruning deletes parameters; distillation trains a small student to mimic a large teacher; low-rank factorization approximates each weight matrix as a product of thin matrices."
    },
    {
      build: scene3,
      title: "Quantization: fewer bits per number",
      subtitle: "Weight-only (GPTQ, AWQ), weight+activation (SmoothQuant, LLM.int8()) and KV-cache (KIVI, KVQuant) quantization",
      footer: "GPTQ reaches 3-4 bit weights in about 4 GPU-hours for OPT-175B; AWQ protects the top 1% salient weights",
      caption: "Weight-only quantization shrinks memory but still dequantizes for compute; weight-activation quantization unlocks real INT8/FP4 speedups by smoothing outliers; KV-cache quantization attacks the runtime memory that grows with context length."
    },
    {
      build: scene4,
      title: "Pruning: the pattern decides the payoff",
      subtitle: "Unstructured (SparseGPT, Wanda), structured (SliceGPT, FLAP) and semi-structured 2:4 (E-Sparse) sparsity",
      footer: "Unstructured prunes hardest but needs sparse kernels; 2:4 sparsity is natively accelerated on A100-class GPUs",
      caption: "Table 2 in one picture: SparseGPT removes 50% of OPT-175B weights for -0.14 perplexity, SliceGPT cuts Llama2-70B rows for 1.87x speedup, and 2:4 patterns trade a bit of accuracy for hardware-friendly speed."
    },
    {
      build: scene5,
      title: "Distillation: access decides the mode",
      subtitle: "Black-box distillation learns from a teacher's text (CoT, ICL); white-box distillation learns from its logits and features",
      footer: "MINILLM matches ChatGPT with 27M parameters on some tasks; GKD trains the student on its own self-generated data",
      caption: "With closed APIs you only see outputs, so methods distill chain-of-thought rationales or instruction-following behavior; with open weights you can match distributions directly - MINILLM's reverse KL, GKD's on-policy feedback, TED's layer-wise mimicry."
    },
    {
      build: scene6,
      title: "Headline: 50% pruning is nearly free",
      subtitle: "Perplexity cost of state-of-the-art pruning from Table 2 - the axis shows the change vs the dense model",
      footer: "SparseGPT: -0.14 PPL at 50% sparsity on OPT-175B; heavy 35% structured pruning still costs 10.5 PPL on LLaMA",
      caption: "The headline result: modern one-shot pruning is cheap at moderate sparsity. SparseGPT halves OPT-175B and perplexity actually improves slightly, while aggressive structured surgery on LLaMA still pays a visible accuracy tax."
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
    prevB.className = "pwa-nav"; prevB.textContent = "\u25C0 Prev";
    const playB = document.createElement("button");
    playB.className = "pwa-play"; playB.textContent = "Pause";
    const nextB = document.createElement("button");
    nextB.className = "pwa-nav"; nextB.textContent = "Next \u25B6";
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
