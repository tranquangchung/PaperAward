/* structured-forests-iccv2013.js — animation for "Structured Forests for Fast
   Edge Detection" — Dollár & Zitnick — ICCV 2013. 6 scenes: teaser tradeoff ->
   lookup features -> masks as pair vectors + medoid -> training -> dense
   inference -> BSDS500 headline. */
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

  /* edge-mask patterns on a 16x16 grid */
  var PAT_A = [], PAT_B = [], PAT_C = [], _i, _j;
  for (_i = 0; _i < 16; _i++) PAT_A.push(_i + "-" + _i);
  for (_i = 0; _i < 16; _i++) { PAT_B.push(_i + "-" + _i); PAT_B.push(_i + "-11"); }
  for (_j = 0; _j < 16; _j++) PAT_C.push("3-" + _j);
  PAT_B = PAT_B.concat(PAT_C);

  /* ============ Scene 1: why a VLA ============ */
  step("Robots need internet-scale generalization", "Sec. 1: why vision-language-action models, and why open", function (g) {
    card(g, 60, 108, 400, 150, C.red);
    TX(g, 80, 134, "Manipulation policies fail to generalize", { "font-size": 13, fill: C.red });
    TX(g, 80, 160, "distractor objects, novel objects,", { "font-size": 12, fill: C.sub });
    TX(g, 80, 178, "unseen instructions break them.", { "font-size": 12, fill: C.sub });
    TX(g, 80, 204, "Even the largest robot datasets:", { "font-size": 12, fill: C.sub });
    TX(g, 80, 222, "100K-1M examples, not trillions.", { "font-size": 12, fill: C.ink });

    card(g, 500, 108, 400, 150, C.teal);
    TX(g, 520, 134, "Foundation models already generalize", { "font-size": 13, fill: C.teal });
    TX(g, 520, 160, "CLIP / SigLIP / Llama 2 handle new", { "font-size": 12, fill: C.sub });
    TX(g, 520, 178, "objects and scenes via internet pretraining.", { "font-size": 12, fill: C.sub });
    TX(g, 520, 204, "VLA recipe: fine-tune a pretrained VLM", { "font-size": 12, fill: C.ink });
    TX(g, 520, 222, "to emit robot actions as tokens.", { "font-size": 12, fill: C.ink });

    card(g, 60, 278, 840, 116, C.orange);
    TX(g, 82, 306, "But the best VLA, RT-2-X (55B), is closed:", { "font-size": 13, fill: C.ink });
    TX(g, 82, 330, "no architecture, data mixture, or training details; no recipe for adapting to a new robot.", { "font-size": 12, fill: C.sub });
    TX(g, 82, 356, "OpenVLA's answer: an open 7B model + open training code + LoRA/quantization recipes", { "font-size": 12.5, fill: C.orange });
    TX(g, 82, 378, "so any lab can adapt it on commodity GPUs.", { "font-size": 12.5, fill: C.orange });

    strip(g, 462, "Robotics needs open-source VLAs, the way NLP needed open-source LLMs.", C.blue);
  });

  /* ============ Scene 2: actions become tokens ============ */
  step("Actions become Llama tokens", "Sec. 3: fused vision, 256 action bins, next-token training", function (g) {
    card(g, 60, 108, 200, 190, C.blue);
    TX(g, 76, 132, "input", { "font-size": 12.5, fill: C.blue });
    S("rect", { x: 78, y: 145, width: 80, height: 55, fill: C.grey, opacity: 0.5 }, g);
    S("rect", { x: 168, y: 145, width: 76, height: 55, fill: C.grey, opacity: 0.35 }, g);
    TX(g, 76, 222, "2 camera views,", { "font-size": 11.5, fill: C.sub });
    TX(g, 76, 238, "224x224 each", { "font-size": 11.5, fill: C.sub });
    TX(g, 76, 262, "+ instruction", { "font-size": 11.5, fill: C.teal });
    TX(g, 76, 278, '"pick up the carrot"', { "font-size": 11, fill: C.teal });

    S("line", { x1: 262, y1: 200, x2: 296, y2: 200, stroke: C.dim, "stroke-width": 2 }, g);
    arrowHead(296, 200, "r", C.dim, g);
    card(g, 300, 108, 250, 190, C.purple);
    TX(g, 318, 132, "fused vision encoder", { "font-size": 12.5, fill: C.purple });
    S("rect", { x: 318, y: 145, width: 96, height: 42, fill: C.blue, opacity: 0.35 }, g);
    TX(g, 366, 170, "SigLIP", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
    S("rect", { x: 318, y: 195, width: 96, height: 42, fill: C.teal, opacity: 0.35 }, g);
    TX(g, 366, 220, "DINOv2", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
    TX(g, 428, 160, "concat", { "font-size": 11.5, fill: C.sub });
    TX(g, 428, 176, "channels", { "font-size": 11.5, fill: C.sub });
    TX(g, 318, 262, "600M params total;", { "font-size": 11.5, fill: C.sub });
    TX(g, 318, 278, "semantics + spatial detail", { "font-size": 11.5, fill: C.sub });

    S("line", { x1: 552, y1: 200, x2: 586, y2: 200, stroke: C.dim, "stroke-width": 2 }, g);
    arrowHead(586, 200, "r", C.dim, g);
    card(g, 590, 108, 310, 190, C.teal);
    TX(g, 608, 132, "Llama 2 7B backbone", { "font-size": 12.5, fill: C.teal });
    TX(g, 608, 158, "2-layer MLP projector maps", { "font-size": 11.5, fill: C.sub });
    TX(g, 608, 174, "vision tokens into embedding space", { "font-size": 11.5, fill: C.sub });
    TX(g, 608, 200, "action vocab: 256 bins per dim,", { "font-size": 12, fill: C.ink });
    TX(g, 608, 218, "1st-99th percentile edges;", { "font-size": 12, fill: C.ink });
    TX(g, 608, 236, "codes overwrite the last 256", { "font-size": 12, fill: C.ink });
    TX(g, 608, 254, "Llama tokens (only 100 specials", { "font-size": 11.5, fill: C.sub });
    TX(g, 608, 270, "reserved; 256 needed)", { "font-size": 11.5, fill: C.sub });
    TX(g, 608, 290, "loss: cross-entropy on action tokens", { "font-size": 11.5, fill: C.teal });

    card(g, 60, 320, 840, 100, C.orange);
    TX(g, 82, 348, "Training: fine-tune the whole stack on 970k Open X-Embodiment trajectories.", { "font-size": 13, fill: C.ink });
    TX(g, 82, 372, "Batch 2048, 64 A100s, 14 days (21,500 A100-hours). 224px chosen: 384px gave no eval gain", { "font-size": 12, fill: C.sub });
    TX(g, 82, 390, "and took 3x longer to train. Generic VLM architecture = every LLM training tool applies.", { "font-size": 12, fill: C.sub });

    strip(g, 462, "No custom robot head: actions are just the least-used 256 words of the dictionary.", C.purple);
  });

  /* ============ Scene 3: the data recipe ============ */
  step("The recipe is the contribution", "Sec. 3.2-3.3: boring components, careful data", function (g) {
    card(g, 60, 108, 400, 170, C.teal);
    TX(g, 80, 134, "970k curated trajectories", { "font-size": 13, fill: C.teal });
    TX(g, 80, 160, "from Open X-Embodiment (Octo mixture", { "font-size": 12, fill: C.sub });
    TX(g, 80, 178, "+ additions), spanning many embodiments.", { "font-size": 12, fill: C.sub });
    TX(g, 80, 204, "Careful cleaning matters: e.g., all-zero", { "font-size": 12, fill: C.ink });
    TX(g, 80, 222, "actions filtered from the Bridge sink env.", { "font-size": 12, fill: C.ink });
    TX(g, 80, 248, "RT-2-X trained on only 350k trajectories", { "font-size": 12, fill: C.sub });
    TX(g, 80, 266, "(and is closed, so unreplicable).", { "font-size": 12, fill: C.sub });

    card(g, 500, 108, 400, 170, C.blue);
    TX(g, 520, 134, "Scale, no novelty", { "font-size": 13, fill: C.blue });
    TX(g, 520, 160, "batch 2048 / 64 A100s / 14 days", { "font-size": 12, fill: C.ink });
    TX(g, 520, 186, "every component pretrained elsewhere:", { "font-size": 12, fill: C.sub });
    TX(g, 520, 208, "SigLIP + DINOv2 (Prismatic-7B VLM,", { "font-size": 12, fill: C.sub });
    TX(g, 520, 226, "itself LLaVA-1.5-mixture fine-tuned)", { "font-size": 12, fill: C.sub });
    TX(g, 520, 252, "robot learning = LLM training loop", { "font-size": 12.5, fill: C.teal });
    TX(g, 520, 270, "with actions swapped into the vocab", { "font-size": 12.5, fill: C.teal });

    card(g, 60, 300, 840, 126, C.line);
    TX(g, 82, 324, "Design decisions the paper highlights:", { "font-size": 12.5, fill: C.ink });
    TX(g, 82, 348, "1. percentile bin edges, not min-max  ->  outliers can't coarsen the 256 bins", { "font-size": 12, fill: C.sub });
    TX(g, 82, 368, "2. fused SigLIP+DINOv2  ->  spatial reasoning for control, semantics for language", { "font-size": 12, fill: C.sub });
    TX(g, 82, 388, "3. overwrite vocab, no new head  ->  reuse all VLM infrastructure unchanged", { "font-size": 12, fill: C.sub });
    TX(g, 82, 408, "4. 224px input  ->  384px showed no evaluation gain at 3x training cost", { "font-size": 12, fill: C.sub });

    strip(g, 462, "Nothing here is robot-specific - that is exactly why it scales.", C.orange);
  });  /* ============ Scene 4: generalist results ============ */
  step("7B open beats 55B closed", "Tables 4-5: mean success rate, % over 29 tasks", function (g) {
    card(g, 60, 108, 420, 266, C.teal);
    TX(g, 80, 134, "BridgeData V2 WidowX (17 tasks)", { "font-size": 13, fill: C.teal });
    TX(g, 80, 162, "OpenVLA (7B)", { "font-size": 12, fill: C.ink });
    hbar(g, 80, 170, 150, 70.6 / 100, C.teal, "70.6");
    TX(g, 80, 210, "RT-2-X (55B)", { "font-size": 12, fill: C.ink });
    hbar(g, 80, 218, 150, 50.6 / 100, C.grey, "50.6");
    TX(g, 80, 258, "Octo (93M)", { "font-size": 12, fill: C.ink });
    hbar(g, 80, 266, 150, 20.0 / 100, C.grey, "20.0");
    TX(g, 80, 306, "RT-1-X (35M)", { "font-size": 12, fill: C.ink });
    hbar(g, 80, 314, 150, 18.5 / 100, C.grey, "18.5");
    TX(g, 80, 348, "170 rollouts per approach;", { "font-size": 11.5, fill: C.dim });
    TX(g, 80, 364, "wins every category but semantic gen.", { "font-size": 11.5, fill: C.dim });

    card(g, 500, 108, 400, 266, C.blue);
    TX(g, 520, 134, "Google robot (12 tasks)", { "font-size": 13, fill: C.blue });
    TX(g, 520, 162, "OpenVLA (7B)", { "font-size": 12, fill: C.ink });
    hbar(g, 520, 170, 130, 85.0 / 100, C.blue, "85.0");
    TX(g, 520, 210, "RT-2-X (55B)", { "font-size": 12, fill: C.ink });
    hbar(g, 520, 218, 130, 78.3 / 100, C.grey, "78.3");
    TX(g, 520, 258, "RT-1-X (35M)", { "font-size": 12, fill: C.ink });
    hbar(g, 520, 266, 130, 33.3 / 100, C.grey, "33.3");
    TX(g, 520, 306, "Octo (93M)", { "font-size": 12, fill: C.ink });
    hbar(g, 520, 314, 130, 26.7 / 100, C.grey, "26.7");
    TX(g, 520, 348, "60 rollouts per approach;", { "font-size": 11.5, fill: C.dim });
    TX(g, 520, 364, "OpenVLA and RT-2-X tie within error.", { "font-size": 11.5, fill: C.dim });

    card(g, 60, 378, 840, 64, C.orange);
    TX(g, 82, 402, "Headline: +16.5% absolute over RT-2-X across all 29 tasks, at 1/8 the parameters.", { "font-size": 13, fill: C.ink });
    TX(g, 82, 424, "Paper credits: 970k vs 350k training trajectories, cleaner labels, fused vision encoder.", { "font-size": 12, fill: C.sub });

    strip(g, 462, "Internet-pretrained 7B + bigger robot mixture outperforms the 55B closed state of the art.", C.teal);
  });

  /* ============ Scene 5: adapt on one GPU ============ */
  step("Adapt to a new robot on one GPU", "Tables 1 and 6: LoRA and the fine-tuning recipe", function (g) {
    card(g, 60, 108, 440, 252, C.purple);
    TX(g, 80, 134, "Fine-tuning strategies (success %)", { "font-size": 13, fill: C.purple });
    var rows = [
      { l: "Full FT (7,188M)", v: 69.7 },
      { l: "LoRA r=32 (97.6M)", v: 68.2 },
      { l: "Sandwich (914M)", v: 62.1 },
      { l: "Frozen vision", v: 47.0 },
      { l: "Last layer only", v: 30.3 }
    ];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      TX(g, 80, 162 + i * 40, r.l, { "font-size": 12, fill: C.ink });
      hbar(g, 260, 154 + i * 40, 110, r.v / 100, i === 1 ? C.purple : C.grey, r.v.toFixed(1));
    }
    TX(g, 80, 350, "VRAM @ batch16: LoRA 59.7GB vs full FT 163.3GB.", { "font-size": 11.5, fill: C.sub });

    card(g, 520, 108, 380, 252, C.teal);
    TX(g, 540, 134, "Adapting to new setups (Fig. 5)", { "font-size": 13, fill: C.teal });
    TX(g, 540, 162, "7 Franka tasks, 10-150 demos each", { "font-size": 12, fill: C.sub });
    TX(g, 540, 190, "OpenVLA fine-tuned", { "font-size": 12, fill: C.ink });
    hbar(g, 540, 198, 120, 67.2 / 100, C.teal, "67.2");
    TX(g, 540, 238, "Diffusion Policy", { "font-size": 12, fill: C.ink });
    hbar(g, 540, 246, 120, 48.5 / 100, C.grey, "48.5");
    TX(g, 540, 286, "OpenVLA (scratch)", { "font-size": 12, fill: C.ink });
    hbar(g, 540, 294, 120, 43.4 / 100, C.grey, "43.4");
    TX(g, 540, 334, "Franka-Tabletop averages; DROID:", { "font-size": 11.5, fill: C.dim });
    TX(g, 540, 350, "58.3 vs 35.0 DP. Only method >=50%", { "font-size": 11.5, fill: C.dim });

    card(g, 60, 378, 840, 64, C.orange);
    TX(g, 82, 402, "LoRA: 1.4% of parameters, 10-15 hours on a single A100 - an 8x compute cut vs full fine-tuning.", { "font-size": 13, fill: C.ink });
    TX(g, 82, 424, "Rank 32 vs 64 makes no difference. Frozen-vision and last-layer-only fail: vision must adapt.", { "font-size": 12, fill: C.sub });

    strip(g, 462, "Consumer-GPU adaptation of a 7B policy: the part prior closed VLAs never offered.", C.purple);
  });

  /* ============ Scene 6: serve anywhere ============ */
  step("Serve it anywhere", "Table 2 and Fig. 6: quantization, memory, latency", function (g) {
    card(g, 60, 108, 440, 252, C.blue);
    TX(g, 80, 134, "Inference precision (8 Bridge tasks)", { "font-size": 13, fill: C.blue });
    TX(g, 80, 162, "bfloat16", { "font-size": 12, fill: C.ink });
    hbar(g, 80, 170, 140, 71.3 / 100, C.blue, "71.3%");
    TX(g, 240, 183, "16.8 GB", { "font-size": 11.5, fill: C.sub });
    TX(g, 80, 210, "int4", { "font-size": 12, fill: C.ink });
    hbar(g, 80, 218, 140, 71.9 / 100, C.teal, "71.9%");
    TX(g, 240, 231, "7.0 GB", { "font-size": 11.5, fill: C.sub });
    TX(g, 80, 258, "int8", { "font-size": 12, fill: C.ink });
    hbar(g, 80, 266, 140, 58.1 / 100, C.red, "58.1%");
    TX(g, 240, 279, "10.2 GB", { "font-size": 11.5, fill: C.sub });
    TX(g, 80, 316, "int4: less memory traffic beats the", { "font-size": 11.5, fill: C.sub });
    TX(g, 80, 332, "quantization overhead -> free lunch.", { "font-size": 11.5, fill: C.teal });

    card(g, 520, 108, 380, 252, C.orange);
    TX(g, 540, 134, "The latency trap", { "font-size": 13, fill: C.orange });
    TX(g, 540, 162, "int8 slowed the A5000 to 1.2Hz,", { "font-size": 12, fill: C.ink });
    TX(g, 540, 180, "far below the 5Hz controller used", { "font-size": 12, fill: C.ink });
    TX(g, 540, 198, "when the training data was collected", { "font-size": 12, fill: C.ink });
    TX(g, 540, 216, "-> dynamics shifted, -13 points.", { "font-size": 12, fill: C.red });
    TX(g, 540, 248, "int4 runs at 3Hz on A5000, ~6Hz on", { "font-size": 12, fill: C.sub });
    TX(g, 540, 266, "an RTX 4090; high-frequency robots", { "font-size": 12, fill: C.sub });
    TX(g, 540, 284, "(ALOHA: 50Hz) remain out of reach.", { "font-size": 12, fill: C.sub });
    TX(g, 540, 316, "Memory and speed gate deployment", { "font-size": 12, fill: C.orange });
    TX(g, 540, 334, "as much as accuracy does.", { "font-size": 12, fill: C.orange });

    card(g, 60, 378, 840, 64, C.line);
    TX(g, 82, 402, "Open artifacts: checkpoints, PyTorch pipeline, fine-tuning notebooks, quantized serving.", { "font-size": 12.5, fill: C.ink });
    TX(g, 82, 424, "The open recipe, not just the weights, is what made OpenVLA the community default.", { "font-size": 12.5, fill: C.ink });

    strip(g, 462, "Open model + open data recipe + LoRA + int4 = a manipulation policy any lab can run.", C.blue);
  });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "OpenVLA: An Open-Source Vision-Language-Action Model", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Kim et al. — Stanford, Berkeley, Google — CoRL 2024 — 7B open VLA beats 55B RT-2-X", { "font-size": 17, fill: C.sub });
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