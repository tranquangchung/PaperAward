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
  // ---- Scene 1: problem - per-task training vs pre-train once ----
  function scene1(root) {
    const g = el("g", { opacity: 0 }, root);
    // left panel: 2019 practice
    const p1 = el("g", { opacity: 0 }, g);
    el("rect", { x: 48, y: 130, width: 380, height: 250, rx: 10, fill: C.panel, stroke: C.line }, p1);
    TX(238, 162, "2019 practice: per-task training", { fill: C.ink, "font-size": 17, "font-weight": 700, "text-anchor": "middle" }, p1);
    const tasks = ["Task A", "Task B", "Task C"];
    for (let i = 0; i < 3; i++) {
      const y = 190 + i * 52;
      el("rect", { x: 72, y: y, width: 96, height: 36, rx: 6, fill: C.panel2, stroke: C.line }, p1);
      TX(120, y + 23, tasks[i], { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, p1);
      arrow(172, y + 18, 218, y + 18, C.dim, p1);
      el("rect", { x: 222, y: y, width: 182, height: 36, rx: 6, fill: C.panel2, stroke: C.line }, p1);
      TX(313, y + 23, "full training + HP search", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, p1);
    }
    // right panel: BiT
    const p2 = el("g", { opacity: 0 }, g);
    el("rect", { x: 532, y: 130, width: 380, height: 250, rx: 10, fill: C.panel, stroke: C.line }, p2);
    TX(722, 162, "BiT: pre-train once, adapt cheaply", { fill: C.ink, "font-size": 17, "font-weight": 700, "text-anchor": "middle" }, p2);
    el("rect", { x: 556, y: 190, width: 150, height: 44, rx: 6, fill: C.panel2, stroke: C.line }, p2);
    TX(631, 208, "JFT-300M", { fill: C.teal, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, p2);
    TX(631, 226, "300M images", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, p2);
    arrow(710, 212, 748, 212, C.teal, p2);
    el("rect", { x: 752, y: 190, width: 130, height: 44, rx: 6, fill: C.panel2, stroke: C.teal }, p2);
    TX(817, 208, "BiT-L", { fill: C.blue, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, p2);
    TX(817, 226, "one checkpoint", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, p2);
    for (let i = 0; i < 3; i++) {
      const y = 268 + i * 34;
      el("rect", { x: 556, y: y, width: 104, height: 26, rx: 5, fill: C.panel2, stroke: C.line }, p2);
      TX(608, y + 17, ["ImageNet", "CIFAR-10", "VTAB-1k"][i], { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, p2);
      arrow(752, 212, 664, y + 13, C.line, p2);
    }
    TX(790, 285, "+ 20 more tasks:", { fill: C.dim, "font-size": 12 }, p2);
    TX(790, 305, "same fine-tuning rule", { fill: C.green, "font-size": 12 }, p2);
    TX(790, 325, "for every one", { fill: C.green, "font-size": 12 }, p2);
    const ban = banner(root, "One model, 20+ tasks", "no per-task training runs, no per-task hyperparameter search", C.teal, 420);
    return { update: function (t) {
      fade(g, t, 0.02, 0.14);
      fade(p1, t, 0.1, 0.28);
      fade(p2, t, 0.3, 0.5);
      fade(ban, t, 0.66, 0.84);
    } };
  }

  // ---- Scene 2: three dataset scales ----
  function scene2(root) {
    const g = el("g", { opacity: 0 }, root);
    TX(480, 146, "Scale is the first lever: same ResNet152x4, three corpora", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const rows = [
      { name: "BiT-S", data: "ILSVRC-2012", n: "1.3M images", w: 26, col: C.blue },
      { name: "BiT-M", data: "ImageNet-21k", n: "14M images", w: 96, col: C.violet },
      { name: "BiT-L", data: "JFT-300M", n: "300M images, ~20% noisy labels", w: 380, col: C.teal }
    ];
    const bars = [];
    for (let i = 0; i < 3; i++) {
      const r = rows[i];
      const y = 180 + i * 74;
      const bg = el("g", { opacity: 0 }, g);
      TX(60, y + 18, r.name, { fill: r.col, "font-size": 16, "font-weight": 700 }, bg);
      TX(60, y + 38, r.data, { fill: C.dim, "font-size": 12 }, bg);
      el("rect", { x: 220, y: y, width: r.w, height: 40, rx: 5, fill: r.col, opacity: 0.85 }, bg);
      TX(220 + r.w + 12, y + 25, r.n, { fill: C.ink, "font-size": 13 }, bg);
      bars.push(bg);
    }
    const note = el("g", { opacity: 0 }, g);
    el("rect", { x: 120, y: 384, width: 720, height: 34, rx: 6, fill: C.panel2, stroke: C.line }, note);
    TX(480, 406, "The -S/-M/-L suffix names the upstream dataset, not the architecture - data scale is the variable", { fill: C.amber, "font-size": 13, "text-anchor": "middle" }, note);
    const ban = banner(root, "More data, wider models, more compute", "all three must grow in tandem - one alone can hurt (Fig. 5)", C.teal, 428);
    return { update: function (t) {
      fade(g, t, 0.02, 0.14);
      fade(bars[0], t, 0.1, 0.26);
      fade(bars[1], t, 0.26, 0.42);
      fade(bars[2], t, 0.42, 0.58);
      fade(note, t, 0.5, 0.64);
      fade(ban, t, 0.66, 0.84);
    } };
  }

  // ---- Scene 3: GN+WS vs BN ablation ----
  function scene3(root) {
    const g = el("g", { opacity: 0 }, root);
    TX(480, 146, "Replace BatchNorm with GroupNorm + Weight Standardization", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const mk = (x0, title, data, lo, hi, hiCol) => {
      const pg = el("g", { opacity: 0 }, g);
      el("rect", { x: x0, y: 166, width: 400, height: 240, rx: 10, fill: C.panel, stroke: C.line }, pg);
      TX(x0 + 200, 192, title, { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, pg);
      const bw = 56, gap = 34, x0b = x0 + 60, ybase = 372, scale = 190 / (hi - lo);
      for (let i = 0; i < data.length; i++) {
        const h = Math.max(4, (data[i].v - lo) * scale);
        el("rect", { x: x0b + i * (bw + gap), y: ybase - h, width: bw, height: h, rx: 3, fill: data[i].win ? C.green : C.line }, pg);
        TX(x0b + i * (bw + gap) + bw / 2, ybase - h - 8, data[i].v.toFixed(data[i].v < 80 && title.indexOf("VTAB") === 0 ? 2 : 1), { fill: data[i].win ? C.green : C.dim, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, pg);
        TX(x0b + i * (bw + gap) + bw / 2, ybase + 18, data[i].k, { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, pg);
      }
      return pg;
    };
    const up = mk(48, "Upstream top-1 (batch 4096)", [
      { k: "BN", v: 75.6 }, { k: "BN+WS", v: 75.8 }, { k: "GN", v: 70.2 }, { k: "GN+WS", v: 76.0, win: true }], 65, 78);
    const vt = mk(512, "VTAB-1k transfer top-1", [
      { k: "BN", v: 67.72 }, { k: "BN+WS", v: 66.78 }, { k: "GN", v: 68.77 }, { k: "GN+WS", v: 70.39, win: true }], 62, 72);
    const note = el("g", { opacity: 0 }, g);
    TX(480, 424, "GN alone loses 5.4 pts at large batch; WS makes it beat BN upstream AND transfer best", { fill: C.amber, "font-size": 13, "text-anchor": "middle" }, note);
    const ban = banner(root, "Tables 4-5: the normalization switch", "GroupNorm + Weight Standardization is the single biggest architectural change", C.teal, 436);
    return { update: function (t) {
      fade(g, t, 0.02, 0.14);
      fade(up, t, 0.1, 0.3);
      fade(vt, t, 0.3, 0.5);
      fade(note, t, 0.5, 0.64);
      fade(ban, t, 0.66, 0.84);
    } };
  }

  // ---- Scene 4: BiT-HyperRule ----
  function scene4(root) {
    const g = el("g", { opacity: 0 }, root);
    TX(480, 140, "BiT-HyperRule: one fixed fine-tuning setting per task", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const task = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 168, width: 130, height: 56, rx: 8, fill: C.panel2, stroke: C.blue }, task);
    TX(125, 192, "Any task", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, task);
    TX(125, 212, "images + count", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, task);
    arrow(190, 186, 236, 186, C.dim, task);
    arrow(190, 206, 236, 262, C.dim, task);
    // resolution branch
    const res = el("g", { opacity: 0 }, g);
    el("rect", { x: 240, y: 158, width: 240, height: 56, rx: 8, fill: C.panel, stroke: C.line }, res);
    TX(360, 180, "small images (< 96x96 area)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, res);
    TX(360, 200, "resize 160 -> crop 128", { fill: C.blue, "font-size": 13, "text-anchor": "middle" }, res);
    el("rect", { x: 240, y: 234, width: 240, height: 56, rx: 8, fill: C.panel, stroke: C.line }, res);
    TX(360, 256, "larger images", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, res);
    TX(360, 276, "resize 448 -> crop 384", { fill: C.blue, "font-size": 13, "text-anchor": "middle" }, res);
    arrow(480, 186, 526, 186, C.dim, res);
    arrow(480, 262, 526, 262, C.dim, res);
    // schedule branch
    const sch = el("g", { opacity: 0 }, g);
    const schRows = [
      { c: "< 20k examples", s: "500 steps" },
      { c: "< 500k examples", s: "10k steps + MixUp" },
      { c: ">= 500k examples", s: "20k steps + MixUp" }
    ];
    for (let i = 0; i < 3; i++) {
      const y = 158 + i * 52;
      el("rect", { x: 530, y: y, width: 180, height: 42, rx: 8, fill: C.panel, stroke: C.line }, sch);
      TX(620, y + 17, schRows[i].c, { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, sch);
      TX(620, y + 34, schRows[i].s, { fill: C.green, "font-size": 12, "text-anchor": "middle" }, sch);
    }
    // fixed settings box
    const fix = el("g", { opacity: 0 }, g);
    el("rect", { x: 740, y: 158, width: 172, height: 146, rx: 8, fill: C.panel2, stroke: C.teal }, fix);
    TX(826, 182, "Always fixed", { fill: C.teal, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, fix);
    TX(826, 206, "lr 0.003, batch 512", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, fix);
    TX(826, 228, "decay 10x at", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, fix);
    TX(826, 246, "30/60/90%", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, fix);
    TX(826, 272, "no weight decay", { fill: C.amber, "font-size": 12, "text-anchor": "middle" }, fix);
    TX(826, 290, "no dropout", { fill: C.amber, "font-size": 12, "text-anchor": "middle" }, fix);
    arrow(710, 230, 736, 230, C.dim, sch);
    const note = el("g", { opacity: 0 }, g);
    TX(480, 400, "Schedule length IS the regularization - the 928M-parameter net needs no wd, no dropout", { fill: C.amber, "font-size": 13, "text-anchor": "middle" }, note);
    const ban = banner(root, "Zero hyperparameter search", "resolution and schedule come from two numbers about the task", C.teal, 430);
    return { update: function (t) {
      fade(g, t, 0.02, 0.14);
      fade(task, t, 0.08, 0.24);
      fade(res, t, 0.22, 0.4);
      fade(sch, t, 0.38, 0.56);
      fade(fix, t, 0.5, 0.64);
      fade(note, t, 0.55, 0.7);
      fade(ban, t, 0.66, 0.84);
    } };
  }

  // ---- Scene 5: few-shot transfer ----
  function scene5(root) {
    const g = el("g", { opacity: 0 }, root);
    TX(480, 146, "Few-shot comes for free: BiT-L with 1-100 examples per class", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const pts = [
      { x: 170, y: 388, lab: "5/class", v: "72.0" },
      { x: 330, y: 320, lab: "10/class", v: "76.8" },
      { x: 490, y: 262, lab: "100/class", v: "84.1" },
      { x: 650, y: 208, lab: "full", v: "87.5" }
    ];
    const grid = el("g", { opacity: 0 }, g);
    el("rect", { x: 120, y: 170, width: 590, height: 240, rx: 10, fill: C.panel, stroke: C.line }, grid);
    TX(415, 196, "ILSVRC-2012 top-1 accuracy [%]", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, grid);
    let path = "";
    for (let i = 0; i < pts.length; i++) path += (i ? " L " : "M ") + pts[i].x + " " + pts[i].y;
    const curve = el("path", { d: path, fill: "none", stroke: C.blue, "stroke-width": 3, opacity: 0 }, grid);
    for (const p of pts) {
      el("circle", { cx: p.x, cy: p.y, r: 6, fill: C.blue }, grid);
      TX(p.x, p.y + 44, p.lab, { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, grid);
      TX(p.x, p.y - 14, p.v, { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, grid);
    }
    const side = el("g", { opacity: 0 }, g);
    el("rect", { x: 730, y: 170, width: 182, height: 240, rx: 10, fill: C.panel, stroke: C.line }, side);
    TX(821, 198, "Other datasets", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, side);
    TX(821, 228, "CIFAR-10", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, side);
    TX(821, 248, "97.0% @ 10/class", { fill: C.green, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, side);
    TX(821, 284, "CIFAR-100", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, side);
    TX(821, 304, "82.6% @ 10/class", { fill: C.green, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, side);
    TX(821, 344, "VTAB-1k:", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, side);
    TX(821, 364, "76.3% avg,", { fill: C.green, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, side);
    TX(821, 382, "1000 ex/task", { fill: C.green, "font-size": 12, "text-anchor": "middle" }, side);
    const note = el("g", { opacity: 0 }, g);
    TX(415, 424, "No protocol change: small tasks get the 500-step schedule", { fill: C.amber, "font-size": 13, "text-anchor": "middle" }, note);
    const ban = banner(root, "From 5 shots to full data", "72.0% -> 87.5% on ImageNet with the identical fine-tuning rule", C.teal, 436);
    return { update: function (t) {
      fade(g, t, 0.02, 0.14);
      fade(grid, t, 0.1, 0.26);
      fade(curve, t, 0.26, 0.5);
      fade(side, t, 0.4, 0.58);
      fade(note, t, 0.5, 0.64);
      fade(ban, t, 0.66, 0.84);
    } };
  }

  // ---- Scene 6: headline results (Table 1) ----
  function scene6(root) {
    const g = el("g", { opacity: 0 }, root);
    TX(480, 140, "BiT-L: one model vs generalist state of the art (Table 1)", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const rows = [
      { d: "ILSVRC-2012", v: 87.54, s: 86.4 },
      { d: "CIFAR-10", v: 99.37, s: 99.0 },
      { d: "CIFAR-100", v: 93.51, s: 91.7 },
      { d: "Pets", v: 96.62, s: 95.9 },
      { d: "Flowers", v: 99.63, s: 98.8 },
      { d: "VTAB (19 tasks)", v: 76.29, s: 70.5 }
    ];
    const x0 = 300, scale = 5.4, lo = 60;
    const bars = [];
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const bg = el("g", { opacity: 0 }, g);
      const y = 168 + i * 44;
      TX(x0 - 14, y + 14, r.d, { fill: C.ink, "font-size": 13, "text-anchor": "end" }, bg);
      const w1 = (r.v - lo) * scale, w2 = (r.s - lo) * scale;
      el("rect", { x: x0, y: y, width: w1, height: 13, rx: 3, fill: C.blue }, bg);
      TX(x0 + w1 + 8, y + 11, r.v.toFixed(2), { fill: C.blue, "font-size": 12, "font-weight": 700 }, bg);
      el("rect", { x: x0, y: y + 17, width: w2, height: 9, rx: 2, fill: C.line }, bg);
      TX(x0 + w2 + 8, y + 26, "SOTA " + r.s, { fill: C.dim, "font-size": 11 }, bg);
      bars.push(bg);
    }
    const ban = banner(root, "87.5% ImageNet  -  99.4% CIFAR-10  -  76.3% VTAB", "state of the art on 20+ benchmarks from a single pre-trained checkpoint", C.green, 434);
    for (let i = 0; i < bars.length; i++) {
    }
    return { update: function (t) {
      fade(g, t, 0.02, 0.14);
      for (let i = 0; i < bars.length; i++) {
        fade(bars[i], t, 0.08 + i * 0.07, 0.2 + i * 0.07);
      }
      fade(ban, t, 0.66, 0.84);
    } };
  }

  const STEPS = [
    { build: scene1, title: "Transfer, the 2019 way", subtitle: "Per-task training and hyperparameter search - expensive, and weak on small datasets", footer: "Big Transfer (BiT) - Kolesnikov, Beyer, Zhai et al., ECCV 2019", caption: "Generalist representations are pre-trained without any knowledge of the downstream task." },
    { build: scene2, title: "Scale: three corpora, one architecture", subtitle: "BiT-S on ILSVRC-2012, BiT-M on ImageNet-21k, BiT-L on JFT-300M", footer: "Data, model width and compute must grow in tandem", caption: "The -S/-M/-L suffix names the pre-training dataset scale, not the model size." },
    { build: scene3, title: "GroupNorm + Weight Standardization", subtitle: "BatchNorm breaks at batch 4096 and hurts transfer; GN+WS fixes both", footer: "ResNet-50 ablation at batch size 4096 (Tables 4-5)", caption: "GN alone loses 5.4 points upstream; adding WS makes it beat BN." },
    { build: scene4, title: "BiT-HyperRule", subtitle: "Resolution and schedule chosen from the task's image size and example count", footer: "One fixed setting per task across 20+ datasets", caption: "No weight decay, no dropout - schedule length regularizes the 928M-parameter model." },
    { build: scene5, title: "Few-shot transfer", subtitle: "ILSVRC-2012 top-1 from 5 to 100 examples per class, then full data", footer: "Section 3.5 - the small-task schedule applies automatically", caption: "72.0% from just 5 labeled examples per class; 87.5% with the full dataset." },
    { build: scene6, title: "Headline results", subtitle: "BiT-L vs generalist state of the art on six benchmark suites", footer: "Table 1 - median over 3 fine-tuning runs, one hyperparameter setting each", caption: "One pre-trained model beats the generalist SOTA on every benchmark." }
  ];  function mount(host) {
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
