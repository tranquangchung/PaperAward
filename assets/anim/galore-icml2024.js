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
  function panel(g, x, y, w, h, stroke) {
    return el("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: C.panel, stroke: stroke || C.line, "stroke-width": 1.5 }, g);
  }
  function box(g, x, y, w, h, txt, col, fs) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel2, stroke: col, "stroke-width": 1.3 }, g);
    TX(x + w / 2, y + h / 2 + (fs || 13) * 0.35, txt, { fill: col, "font-size": fs || 13, "font-weight": 700, "text-anchor": "middle" }, g);
  }
  function picGlyph(g, x, y, w, h) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel2, stroke: C.line }, g);
    el("circle", { cx: x + w * 0.3, cy: y + h * 0.32, r: Math.min(w, h) * 0.13, fill: C.amber, opacity: 0.85 }, g);
    el("path", { d: "M" + (x + 6) + " " + (y + h - 6) + " L" + (x + w * 0.42) + " " + (y + h * 0.5) + " L" + (x + w * 0.66) + " " + (y + h * 0.78) + " L" + (x + w * 0.8) + " " + (y + h * 0.62) + " L" + (x + w - 6) + " " + (y + h - 6) + " Z", fill: C.teal, opacity: 0.7 }, g);
  }
  function vbar(g, cx, baseY, h, col, vtxt) {
    const bg = el("g", { opacity: 0 }, g);
    const r = el("rect", { x: cx - 34, y: baseY, width: 68, height: 0, rx: 4, fill: col, opacity: 0.92 }, bg);
    const vt = TX(cx, baseY - 8, vtxt, { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, bg);
    return {
      g: bg, h: h, baseY: baseY,
      set: function (s) {
        r.setAttribute("y", baseY - h * s);
        r.setAttribute("height", Math.max(0.01, h * s));
        vt.setAttribute("y", baseY - h * s - 8);
        vt.setAttribute("opacity", s);
      }
    };
  }
  function grow(bar, t, a, b) {
    bar.g.setAttribute("opacity", 1);
    bar.set(seg(t, a, b));
  }

  // ---- Scene 1: the memory problem ----
  function build1(root) {
    var g = el("g", {}, root);
    var baseY = 430, h = 250;
    el("line", { x1: 120, y1: baseY, x2: 840, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, g);
    var bar = vbar(g, 480, baseY, h, C.red, "\u224858GB");
    TX(480, baseY + 26, "BF16 AdamW \u00b7 LLaMA 7B \u00b7 token batch 256", { fill: C.dim, "font-size": 14, "text-anchor": "middle" }, g);
    var y24 = baseY - h * 24 / 58;
    var gl = el("g", { opacity: 0 }, g);
    el("line", { x1: 170, y1: y24, x2: 790, y2: y24, stroke: C.red, "stroke-width": 1.6, "stroke-dasharray": "7 6" }, gl);
    TX(640, y24 - 10, "RTX 4090 VRAM: 24GB", { fill: C.red, "font-size": 13, "font-weight": 700 }, gl);
    var bn = banner(root, "One 4090 has 24GB \u2014 plain AdamW needs \u224858GB", "Pre-training LLaMA 7B from scratch on a single device (Fig. 1 estimate)", C.red, 108);
    return {
      update: function (t) {
        grow(bar, t, 0.05, 0.4);
        fade(gl, t, 0.5, 0.7);
        fade(bn, t, 0.6, 0.85);
      }
    };
  }

  // ---- Scene 2: where the memory goes ----
  function build2(root) {
    var g = el("g", {}, root);
    var x0 = 160, y0 = 230, hh = 76, tot = 640;
    var wP = tot * 14 / 58, wO = tot * 42 / 58, wA = tot * 2 / 58;
    var rP = el("rect", { x: x0, y: y0, width: 0, height: hh, fill: C.blue, opacity: 0.9 }, g);
    var rO = el("rect", { x: x0 + wP, y: y0, width: 0, height: hh, fill: C.red, opacity: 0.9 }, g);
    var rA = el("rect", { x: x0 + wP + wO, y: y0, width: 0, height: hh, fill: C.green, opacity: 0.9 }, g);
    var lb = el("g", { opacity: 0 }, g);
    TX(x0 + wP / 2, y0 + hh + 28, "weights 14GB", { fill: C.blue, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, lb);
    TX(x0 + wP + wO / 2, y0 + hh + 28, "Adam states + weight gradients: 42GB", { fill: C.red, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, lb);
    TX(x0 + wP + wO + wA + 12, y0 + hh + 28, "activations 2GB", { fill: C.green, "font-size": 13, "font-weight": 700 }, lb);
    var hi = el("g", { opacity: 0 }, g);
    el("rect", { x: x0 + wP - 3, y: y0 - 8, width: wO + 6, height: hh + 16, rx: 6, fill: "none", stroke: C.amber, "stroke-width": 2, "stroke-dasharray": "6 5" }, hi);
    TX(x0 + wP + wO / 2, y0 - 24, "this is what GaLore compresses", { fill: C.amber, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, hi);
    var bn = banner(root, "The weights are the cheap part", "42GB of the 58GB is Adam's moments plus full-size weight gradients", C.amber, 118);
    return {
      update: function (t) {
        rP.setAttribute("width", wP * seg(t, 0.05, 0.25));
        rO.setAttribute("width", wO * seg(t, 0.2, 0.5));
        rA.setAttribute("width", wA * seg(t, 0.45, 0.6));
        fade(lb, t, 0.5, 0.7);
        fade(hi, t, 0.65, 0.85);
        fade(bn, t, 0.6, 0.85);
      }
    };
  }

  // ---- Scene 3: one GaLore step ----
  function build3(root) {
    var g = el("g", {}, root);
    var g1 = el("g", { opacity: 0 }, g), g2 = el("g", { opacity: 0 }, g), g3 = el("g", { opacity: 0 }, g), g4 = el("g", { opacity: 0 }, g);
    box(g1, 90, 185, 220, 88, "G\u209c  full gradient (m\u00d7n)", C.dim, 14);
    arrow(312, 229, 358, 229, C.blue, g2);
    box(g2, 360, 185, 200, 88, "R = P\u1d40G\u209c  (r\u00d7n)", C.blue, 14);
    arrow(562, 229, 608, 229, C.green, g3);
    box(g3, 610, 185, 240, 88, "Adam M, V \u2014 rank r only", C.green, 14);
    arrow(730, 275, 580, 348, C.amber, g4);
    box(g4, 250, 350, 460, 78, "W \u2190 W \u2212 \u03b7\u00b7\u03b1\u00b7P\u00b7N   merged into full-rank W", C.amber, 14);
    var note = el("g", { opacity: 0 }, g);
    TX(480, 462, "The weight is never frozen and never factorized \u2014 only the optimizer state is small.", { fill: C.dim, "font-size": 14, "text-anchor": "middle" }, note);
    var bn = banner(root, "One GaLore step", "Project into a rank-r subspace, run Adam there, project back", C.blue, 104);
    return {
      update: function (t) {
        fade(g1, t, 0.05, 0.2);
        fade(g2, t, 0.25, 0.4);
        fade(g3, t, 0.45, 0.6);
        fade(g4, t, 0.62, 0.78);
        fade(note, t, 0.78, 0.9);
        fade(bn, t, 0.1, 0.3);
      }
    };
  }  // ---- Scene 4: subspace switching ----
  function build4(root) {
    var g = el("g", {}, root);
    var tl = el("g", { opacity: 0 }, g);
    arrow(120, 150, 840, 150, C.dim, tl);
    el("line", { x1: 480, y1: 140, x2: 480, y2: 160, stroke: C.ink, "stroke-width": 2 }, tl);
    TX(480, 132, "T steps", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, tl);
    var p1 = el("g", { opacity: 0 }, g);
    panel(p1, 140, 190, 300, 130, C.blue);
    TX(290, 222, "Phase 1", { fill: C.blue, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, p1);
    TX(290, 250, "fixed P\u2081 \u2192 updates \u0394W\u2081", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, p1);
    TX(290, 274, "stay inside subspace 1", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, p1);
    var p2 = el("g", { opacity: 0 }, g);
    panel(p2, 520, 190, 300, 130, C.violet);
    TX(670, 222, "Phase 2", { fill: C.violet, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, p2);
    TX(670, 250, "fresh SVD \u2192 new P\u2082 \u2192 \u0394W\u2082", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, p2);
    TX(670, 274, "process repeats until convergence", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, p2);
    var sw = el("g", { opacity: 0 }, g);
    arrow(448, 255, 512, 255, C.amber, sw);
    TX(480, 240, "SVD", { fill: C.amber, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, sw);
    var acc = el("g", { opacity: 0 }, g);
    TX(480, 372, "W = W\u2080 + \u0394W\u2081 + \u0394W\u2082 + \u2026   full-rank result from rank-r phases", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, acc);
    var bn = banner(root, "Too fast disturbs Adam; too slow gets stuck", "Ablation (Fig. 5): T anywhere in ~50\u20131000 works comparably; 200 used for Table 2", C.violet, 412);
    return {
      update: function (t) {
        fade(tl, t, 0.03, 0.15);
        fade(p1, t, 0.12, 0.3);
        fade(sw, t, 0.35, 0.45);
        fade(p2, t, 0.42, 0.6);
        fade(acc, t, 0.62, 0.78);
        fade(bn, t, 0.72, 0.9);
      }
    };
  }

  // ---- Scene 5: quality preserved ----
  function build5(root) {
    var g = el("g", {}, root);
    function row(y, setting, vals, col) {
      var rg = el("g", { opacity: 0 }, g);
      panel(rg, 120, y, 720, 74, col);
      TX(144, y + 28, setting, { fill: C.ink, "font-size": 14, "font-weight": 700 }, rg);
      TX(144, y + 54, vals, { fill: C.dim, "font-size": 14 }, rg);
      return rg;
    }
    var r1 = row(150, "C4 pre-training, LLaMA 1B (13.1B tokens) \u2014 val. perplexity", "Full-rank 15.56  \u00b7  GaLore 15.64 (r=512)  \u00b7  memory 7.80G \u2192 4.38G (Table 2)", C.blue);
    var r2 = row(240, "C4 pre-training, LLaMA 7B (150K steps, 19.7B tokens) \u2014 val. perplexity", "8-bit Adam 14.61 @ 26G  \u00b7  8-bit GaLore 14.65 @ 18G (Table 3)", C.violet);
    var r3 = row(330, "GLUE fine-tuning, RoBERTa-Base \u2014 average score", "Full fine-tuning 86.28  \u00b7  GaLore r=8: 85.94  \u00b7  LoRA r=8: 85.93 (Table 4)", C.teal);
    var bn = banner(root, "Low-rank projection \u2260 low quality", "GaLore tracks its baseline in every setting the paper tests", C.green, 424);
    return {
      update: function (t) {
        fade(r1, t, 0.05, 0.22);
        fade(r2, t, 0.3, 0.47);
        fade(r3, t, 0.55, 0.72);
        fade(bn, t, 0.75, 0.92);
      }
    };
  }

  // ---- Scene 6: headline result ----
  function build6(root) {
    var g = el("g", {}, root);
    var baseY = 430, h = 250;
    el("line", { x1: 120, y1: baseY, x2: 840, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, g);
    var b1 = vbar(g, 360, baseY, h, C.red, "\u224858GB");
    var b2 = vbar(g, 620, baseY, h * 22 / 58, C.green, "22.0GB");
    TX(360, baseY + 26, "BF16 AdamW (est., Fig. 1)", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    TX(620, baseY + 26, "8-bit GaLore (measured, \u00a75.5)", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    var y24 = baseY - h * 24 / 58;
    var gl = el("g", { opacity: 0 }, g);
    el("line", { x1: 170, y1: y24, x2: 810, y2: y24, stroke: C.red, "stroke-width": 1.6, "stroke-dasharray": "7 6" }, gl);
    TX(672, y24 - 10, "RTX 4090: 24GB", { fill: C.red, "font-size": 13, "font-weight": 700 }, gl);
    var ok = el("g", { opacity: 0 }, g);
    TX(700, y24 + 34, "fits \u2713", { fill: C.green, "font-size": 15, "font-weight": 800 }, ok);
    var bn = banner(root, "7B pre-training on one consumer GPU", "22.0GB on an RTX 4090 \u00b7 19.7B tokens \u00b7 ppl 14.65 vs 14.61 (8-bit Adam) \u00b7 no tuning", C.green, 104);
    return {
      update: function (t) {
        grow(b1, t, 0.05, 0.3);
        grow(b2, t, 0.3, 0.55);
        fade(gl, t, 0.45, 0.6);
        fade(ok, t, 0.6, 0.72);
        fade(bn, t, 0.65, 0.88);
      }
    };
  }

  var STEPS = [
    {
      build: build1,
      title: "The Memory Problem",
      subtitle: "Pre-training LLaMA 7B with plain AdamW needs about 58GB on a single device",
      footer: "GaLore \u2014 Memory-Efficient LLM Training by Gradient Low-Rank Projection (ICML 2024, Oral)",
      caption: "A single RTX 4090 offers 24GB of VRAM, but BF16 AdamW pre-training of LLaMA 7B (token batch 256, no checkpointing) is estimated at ~58GB \u2014 datacenter hardware only."
    },
    {
      build: build2,
      title: "Where the Memory Goes",
      subtitle: "14GB of weights vs 42GB of Adam states and weight gradients",
      footer: "Source: Sec. 1 of the paper (memory breakdown of LLaMA 7B pre-training)",
      caption: "Only 14GB of the ~58GB is the parameters themselves. Adam's moment estimates plus full-size weight gradients eat 42GB \u2014 exactly what GaLore compresses."
    },
    {
      build: build3,
      title: "One GaLore Step",
      subtitle: "Project the gradient, run Adam inside the rank-r subspace, merge back",
      footer: "Algorithm 2 of the paper: Adam with GaLore",
      caption: "The gradient G is projected to R = P\u1d40G, Adam's moments live only at rank r, and the scaled update \u03b1PN is projected back and merged straight into the full-rank weight \u2014 no adapters, no frozen base."
    },
    {
      build: build4,
      title: "Fresh Subspaces Every T Steps",
      subtitle: "Truncated SVD picks a new projector at each phase boundary",
      footer: "Source: Fig. 2 and Fig. 5 (ablation) of the paper",
      caption: "Each phase trains inside one fixed subspace; at the boundary the SVD of the current gradient yields a new P. Too-frequent switching disturbs Adam's state, too-slow switching gets stuck \u2014 T between ~50 and 1000 works comparably."
    },
    {
      build: build5,
      title: "Quality Is Preserved",
      subtitle: "Near-baseline perplexity on pre-training and fine-tuning",
      footer: "Numbers from Tables 2\u20134 of the paper",
      caption: "At every scale tested, GaLore lands within a fraction of a point of its full-memory baseline: 15.64 vs 15.56 (1B), 14.65 vs 14.61 (7B), 85.94 vs 86.28 (GLUE)."
    },
    {
      build: build6,
      title: "Headline: 7B on One Consumer GPU",
      subtitle: "8-bit GaLore fits LLaMA 7B pre-training inside a 24GB RTX 4090",
      footer: "Source: Table 3 and Sec. 5.5 of the paper",
      caption: "Measured 22.0GB for 19.7B tokens on one RTX 4090 \u2014 37.92GB (63.3%) less than the BF16 Adam baseline \u2014 at perplexity 14.65 vs 14.61 for 8-bit Adam, with no hyperparameter tuning."
    }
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
