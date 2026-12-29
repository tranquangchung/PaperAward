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

  function chip(g, x, y, w, kind) {
    const cols = { text: C.dim, seg: C.blue, depth: C.teal, edge: C.amber, dino: C.violet, off: "#4a5570" };
    el("rect", { x: x, y: y, width: w || 34, height: 20, rx: 5, fill: C.panel2, stroke: cols[kind] || C.dim, "stroke-width": 1.4, "stroke-dasharray": kind === "off" ? "4 3" : null }, g);
  }
  function chipRow(g, x, y, kinds, w) {
    kinds.forEach(function (k, i) { chip(g, x + i * ((w || 34) + 8), y, w || 34, k); });
  }
  function scene1(g) {
    const p1 = el("g", { opacity: 0 }, g), p2 = el("g", { opacity: 0 }, g), p3 = el("g", { opacity: 0 }, g);
    // Panel 1: text-only CoT
    panel(p1, 55, 105, 270, 275, C.red);
    TX(190, 130, "1 · Text-only CoT", { fill: C.red, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, p1);
    picGlyph(p1, 90, 145, 90, 62);
    chipRow(p1, 90, 240, ["text", "text", "text", "text"], 52);
    TX(190, 292, "discrete language space only", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, p1);
    TX(190, 312, "no measured evidence -", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, p1);
    TX(190, 328, "early errors compound", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, p1);
    // Panel 2: tool-use
    panel(p2, 345, 105, 270, 275, C.amber);
    TX(480, 130, "2 · Tool-use reasoning", { fill: C.amber, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, p2);
    picGlyph(p2, 380, 145, 90, 62);
    chipRow(p2, 380, 240, ["text", "tool", "text", "tool"], 52);
    box(p2, 500, 296, 100, 34, "image tools", C.amber, 12);
    TX(480, 352, "grounded, but every call", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, p2);
    TX(480, 368, "pays extra inference cost", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, p2);
    // Panel 3: COVT
    panel(p3, 635, 105, 270, 275, C.green);
    TX(770, 130, "3 · Chain-of-Visual-Thought", { fill: C.green, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, p3);
    picGlyph(p3, 670, 145, 90, 62);
    chipRow(p3, 670, 240, ["text", "seg", "depth", "edge"], 48);
    TX(770, 292, "continuous visual tokens", { fill: C.green, "font-size": 12, "text-anchor": "middle" }, p3);
    TX(770, 312, "inside the chain - one pass,", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, p3);
    TX(770, 328, "no tools, decodable if asked", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, p3);
    const bn = banner(g, "Same question, three reasoning spaces", "COVT reasons in continuous visual space: perceptual grounding at zero tool-call cost.", C.green, 402);
    return {
      update: function (t) {
        fade(p1, t, 0.0, 0.25); fade(p2, t, 0.3, 0.55); fade(p3, t, 0.6, 0.85);
        fade(bn, t, 0.75, 1.0);
      },
    };
  }
  function scene2(g) {
    const rows = [
      ["8 \u00D7 &lt;seg&gt;", C.blue, "SAM decoder \u2192 masks (dice + focal)"],
      ["4 \u00D7 &lt;depth&gt;", C.teal, "DepthAnything \u2192 depth maps (L1)"],
      ["4 \u00D7 &lt;edge&gt;", C.amber, "PiDiNet \u2192 edge maps (L1)"],
      ["4 \u00D7 &lt;dino&gt;", C.violet, "DINOv2 \u2192 patch features (MSE)"],
    ];
    const gRs = [];
    for (let i = 0; i < 4; i++) {
      const y = 122 + i * 70, rg = el("g", { opacity: 0 }, g);
      const lab = el("text", { x: 70, y: y + 24, fill: rows[i][1], "font-size": 15, "font-weight": 800 }, rg);
      lab.textContent = ["8 \u00D7 <seg>", "4 \u00D7 <depth>", "4 \u00D7 <edge>", "4 \u00D7 <dino>"][i];
      const n = [8, 4, 4, 4][i];
      for (let j = 0; j < n; j++) chip(rg, 230 + j * 34, y + 4, 26, ["seg", "depth", "edge", "dino"][i]);
      arrow(230 + n * 34 + 8, y + 14, 560, y + 14, rows[i][1], rg);
      box(rg, 575, y, 320, 34, rows[i][2], rows[i][1], 12.5);
      gRs.push(rg);
    }
    const bn = banner(g, "\u2248 20 tokens, four perceptual abilities", "One token type per expert: appearance, geometry, structure, semantics - all in the VLM vocabulary.", C.blue, 420);
    return {
      update: function (t) {
        for (let i = 0; i < 4; i++) fade(gRs[i], t, 0.05 + i * 0.18, 0.22 + i * 0.18);
        fade(bn, t, 0.8, 1.0);
      },
    };
  }
  function scene3(g) {
    const vg = el("g", {}, g);
    box(vg, 55, 230, 165, 84, "VLM + LoRA", C.blue, 15);
    TX(137, 335, "+ CE loss on text", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, vg);
    TX(137, 352, "projections trainable", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, vg);
    const rows = [
      ["SAM decoder \u2190 prompts", C.blue, "masks \u00B7 dice + focal", C.blue],
      ["BMM \u00D7 DepthAnything", C.teal, "depth maps \u00B7 L1", C.teal],
      ["1\u00D71 conv \u00D7 PiDiNet", C.amber, "edge maps \u00B7 L1", C.amber],
      ["project \u2192 DINOv2", C.violet, "patch features \u00B7 MSE", C.violet],
    ];
    const exps = [], tgts = [], arrs = [];
    for (let i = 0; i < 4; i++) {
      const y = 112 + i * 82;
      const eg = el("g", { opacity: 0 }, g), tgg = el("g", { opacity: 0 }, g);
      box(eg, 330, y, 250, 48, rows[i][0], rows[i][1], 13);
      box(tgg, 645, y, 260, 48, rows[i][2], rows[i][3], 13);
      const ar = el("g", { opacity: 0 }, g);
      arrow(228, 262, 322, y + 24, rows[i][1], ar);
      arrow(588, y + 24, 637, y + 24, rows[i][3], ar);
      exps.push(eg); tgts.push(tgg); arrs.push(ar);
    }
    const bn = banner(g, "Alignment matches the expert", "Task models get decoder prompts and BMM; representation models get feature MSE. All experts frozen.", C.green, 430);
    return {
      update: function (t) {
        for (let i = 0; i < 4; i++) {
          const a = 0.08 + i * 0.16;
          fade(exps[i], t, a, a + 0.15); fade(tgts[i], t, a + 0.07, a + 0.22); fade(arrs[i], t, a + 0.03, a + 0.18);
        }
        fade(bn, t, 0.82, 1.0);
      },
    };
  }  function scene4(g) {
    const stages = [
      ["1 \u00B7 Comprehend", ["text", "seg", "depth"], "tokens inserted after the image"],
      ["2 \u00B7 Generate", ["text", "seg", "seg"], "model asked to emit the tokens"],
      ["3 \u00B7 Reason", ["text", "seg", "text", "depth"], "tokens chained inside <think>"],
      ["4 \u00B7 Efficient", ["text", "seg", "off", "text", "depth", "off"], "random dropout of 0..k types"],
    ];
    const sgs = [];
    for (let i = 0; i < 4; i++) {
      const x = 50 + i * 230, sg = el("g", { opacity: 0 }, g);
      panel(sg, x, 130, 205, 150, i === 3 ? C.green : C.line);
      TX(x + 102, 156, stages[i][0], { fill: i === 3 ? C.green : C.ink, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, sg);
      const kinds = stages[i][1], n = kinds.length;
      const cw = Math.min(40, (185 - (n - 1) * 6) / n);
      for (let j = 0; j < n; j++) chip(sg, x + 12 + j * (cw + 6), 180, cw, kinds[j]);
      TX(x + 102, 236, stages[i][2], { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, sg);
      if (i === 3) TX(x + 102, 254, "(gray = dropped token)", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, sg);
      sgs.push(sg);
      if (i < 3) { const ag = el("g", { opacity: 0 }, g); arrow(x + 209, 205, x + 227, 205, C.dim, ag); sgs.push(ag); }
    }
    TX(480, 320, "Data: LLaVA-OneVision vision-centric subset + TallyQA + ADE20K-Depth", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    const bn = banner(g, "Learn the tokens, then chain them, then choose", "Stage 4's random dropout stops brittle fixed output patterns - the model picks what each question needs.", C.green, 352);
    return {
      update: function (t) {
        for (let i = 0; i < sgs.length; i++) {
          const a = (i % 2 === 0) ? (i / 2) * 0.2 : 0.12 + Math.floor(i / 2) * 0.2;
          fade(sgs[i], t, a, a + 0.16);
        }
        fade(bn, t, 0.8, 1.0);
      },
    };
  }
  function scene5(g) {
    const baseY = 400, sc = 2.8;
    const vals = [76.6, 75.7, 78.9, 80.0, 73.9], vl = ["76.6", "75.7", "78.9", "80.0", "73.9"];
    const names = ["0 tokens", "16 empty", "1 token", "8 tokens", "32 tokens"];
    const cols = [C.dim, C.red, C.amber, C.green, C.red];
    TX(480, 116, "CV-Bench score by number of segmentation tokens", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, g);
    const bars = [], lgs = [];
    for (let i = 0; i < 5; i++) {
      const cx = 140 + i * 170;
      const b = vbar(g, cx, baseY, vals[i] * sc, cols[i], vl[i]);
      bars.push(b);
      const lg = el("g", { opacity: 0 }, g);
      TX(cx, 424, names[i], { fill: cols[i], "font-size": 13, "font-weight": i === 3 ? 800 : 600, "text-anchor": "middle" }, lg);
      lgs.push(lg);
    }
    const note = el("g", { opacity: 0 }, g);
    TX(480, 462, "'16 empty' (75.7) scores below the no-token control (76.6) - latent tokens only work when aligned.", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, note);
    return {
      update: function (t) {
        for (let i = 0; i < 5; i++) { grow(bars[i], t, 0.05 + i * 0.12, 0.2 + i * 0.12); fade(lgs[i], t, 0.15 + i * 0.12, 0.3 + i * 0.12); }
        fade(note, t, 0.75, 0.95);
      },
    };
  }
  function scene6(g) {
    const baseY = 400, sc = 2.6;
    TX(250, 112, "\u25A0 baseline Qwen2.5-VL-7B", { fill: C.dim, "font-size": 13, "font-weight": 700 }, g);
    TX(520, 112, "\u25A0 COVT (Seg+Depth+DINO)", { fill: C.green, "font-size": 13, "font-weight": 700 }, g);
    const groups = [
      { cx: 190, name: "CV-Bench", vals: [74.5, 80.0], vls: ["74.5", "80.0"], d: "+5.5" },
      { cx: 390, name: "CV-Bench Depth", vals: [72.8, 86.8], vls: ["72.8", "86.8"], d: "+14.0" },
      { cx: 590, name: "CV-Bench Dist.", vals: [75.5, 82.5], vls: ["75.5", "82.5"], d: "+7.0" },
      { cx: 790, name: "HRBench-8K", vals: [64.9, 69.4], vls: ["64.9", "69.4"], d: "+4.5" },
    ];
    const bars = [], dls = [], nms = [];
    for (let i = 0; i < 4; i++) {
      const G = groups[i];
      const b0 = vbar(g, G.cx - 40, baseY, G.vals[0] * sc, C.dim, G.vls[0]);
      const b1 = vbar(g, G.cx + 40, baseY, G.vals[1] * sc, C.green, G.vls[1]);
      bars.push(b0, b1);
      const lg = el("g", { opacity: 0 }, g);
      TX(G.cx, 424, G.name, { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, lg);
      TX(G.cx, 444, "\u0394 " + G.d, { fill: C.green, "font-size": 13, "font-weight": 800, "text-anchor": "middle" }, lg);
      nms.push(lg);
    }
    const note = el("g", { opacity: 0 }, g);
    TX(480, 474, "Qwen2.5-VL-7B + 3 token types \u00B7 Table 2 \u00B7 gains on every one of 13 vision-centric columns", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, note);
    return {
      update: function (t) {
        for (let i = 0; i < 4; i++) {
          grow(bars[i * 2], t, 0.05 + i * 0.14, 0.18 + i * 0.14);
          grow(bars[i * 2 + 1], t, 0.12 + i * 0.14, 0.26 + i * 0.14);
          fade(nms[i], t, 0.2 + i * 0.14, 0.34 + i * 0.14);
        }
        fade(note, t, 0.8, 1.0);
      },
    };
  }
  const STEPS = [
    { build: scene1, title: "Three ways to reason over one image", subtitle: "COVT: think in continuous visual tokens - perception without tool calls", footer: "Text-only CoT grounds nothing; tool-use pays per call; COVT thinks in pictures.", caption: "Figure 1: for 'how many clouds?', text-only CoT stays in language space, tool-use calls external image tools at extra cost, and COVT interleaves segmentation / depth / edge tokens inside the chain." },
    { build: scene2, title: "\u2248 20 tokens, four frozen experts", subtitle: "The vocabulary grows by one token type per perceptual ability", footer: "Each type is trained against one lightweight expert model.", caption: "8 segmentation, 4 depth, 4 edge, 4 DINO tokens: SAM decodes masks, DepthAnything yields depth maps, PiDiNet features give edges, DINOv2 gives semantic patch features." },
    { build: scene3, title: "Alignment: match the mechanism to the expert", subtitle: "Frozen experts supervise; only LoRA + projections train", footer: "Decoders and BMM for task models, feature MSE for representation models.", caption: "Figure 3's pipeline: tokens are routed to SAM's decoder (dice+focal), DepthAnything via batched matrix multiplication (L1), PiDiNet via 1x1 kernels (L1), DINOv2 via MSE - all frozen except LoRA and projections." },
    { build: scene4, title: "A four-stage data curriculum", subtitle: "Comprehend \u2192 generate \u2192 reason with tokens \u2192 efficient reasoning", footer: "Random token dropout in stage 4 forces selective use.", caption: "Figure 4: tokens are first inserted, then generated, then woven into <think> chains, then randomly dropped (0..k types) so the model chooses only the tokens a question needs." },
    { build: scene5, title: "More tokens is not better", subtitle: "Table 4: CV-Bench vs segmentation-token count", footer: "8 aligned tokens is the sweet spot; 32 tokens hurt badly.", caption: "0 tokens: 76.6. '16 empty' unaligned tokens: 75.7 - below the control. 1 token: 78.9. 8: 80.0. 32: 73.9. Latent reasoning only helps when visually aligned." },
    { build: scene6, title: "Headline: gains on every vision-centric column", subtitle: "Table 2: Qwen2.5-VL-7B baseline vs COVT with 3 token types", footer: "CV-Bench +5.5, depth +14.0, distance +7.0 - with zero tool calls.", caption: "Depth jumps 72.8 \u2192 86.8 and distance 75.5 \u2192 82.5; Table 3 shows the same transfer on LLaVA-v1.5-13B, beating the tool-using Aurora model." }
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
