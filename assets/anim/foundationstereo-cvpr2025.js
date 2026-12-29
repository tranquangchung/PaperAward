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
  function scene1(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 116, width: 840, height: 284, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(480, 146, "The zero-shot barrier", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, panel);
    const pair = el("g", { opacity: 0 }, panel);
    el("rect", { x: 90, y: 166, width: 170, height: 110, rx: 8, fill: C.panel2, stroke: C.line }, pair);
    el("rect", { x: 104, y: 210, width: 60, height: 50, fill: C.blue, opacity: 0.75 }, pair);
    el("rect", { x: 176, y: 194, width: 66, height: 66, fill: C.violet, opacity: 0.6 }, pair);
    TX(175, 186, "left / right stereo pair", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, pair);
    arrow(275, 222, 320, 222, C.dim, pair);
    el("rect", { x: 325, y: 190, width: 150, height: 64, rx: 8, fill: C.panel2, stroke: C.blue }, pair);
    TX(400, 216, "stereo network", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, pair);
    TX(400, 236, "fine-tuned per domain", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, pair);
    const doms = el("g", { opacity: 0 }, panel);
    const dl = [["indoor rooms", C.violet], ["grayscale LiDAR", C.teal], ["in-the-wild photos", C.amber], ["reflective surfaces", C.red]];
    TX(690, 172, "new domain arrives:", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, doms);
    dl.forEach(function (d, i) {
      const x = 600, y = 178 + i * 32;
      el("rect", { x: x, y: y, width: 180, height: 26, rx: 6, fill: C.panel2, stroke: C.line }, doms);
      TX(x + 12, y + 18, d[0], { fill: d[1], "font-size": 12, "font-weight": 700 }, doms);
      TX(x + 168, y + 18, "x", { fill: C.red, "font-size": 13, "font-weight": 800, "text-anchor": "end" }, doms);
    });
    arrow(480, 216, 595, 198, C.red, doms);
    const why = el("g", { opacity: 0 }, panel);
    el("rect", { x: 90, y: 306, width: 780, height: 78, rx: 8, fill: C.panel2, stroke: C.red, "stroke-width": 1.2 }, why);
    TX(106, 326, "New domain means new labels + retraining; the sim-to-real gap corrupts learned", { fill: C.ink, "font-size": 13 }, why);
    TX(106, 348, "correspondences. Zero-shot generalization - the hallmark of foundation models", { fill: C.dim, "font-size": 12 }, why);
    TX(106, 368, "elsewhere - stayed out of reach for dense stereo. FoundationStereo changes that.", { fill: C.ink, "font-size": 12, "font-weight": 700 }, why);
    const b = banner(g, "Stereo had no foundation model", "until one fixed checkpoint was made to work anywhere", C.amber, 420);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.16);
        fade(pair, t, 0.14, 0.3);
        fade(doms, t, 0.3, 0.46);
        fade(why, t, 0.46, 0.62);
        fade(b, t, 0.62, 0.76);
      }
    };
  }
  function scene2(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 116, width: 840, height: 284, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(480, 146, "One pipeline, fixed weights", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, panel);
    const cards = el("g", { opacity: 0 }, g);
    const info = [
      ["STA", "frozen DepthAny-", "V2-L + EdgeNeXt-S", "CNN side adapter"],
      ["Cost volume", "corr (G=8) +", "concat features", "at 1/4 resolution"],
      ["AHCF", "APC hourglass +", "disparity transformer", "filter the 4D volume"],
      ["d0", "soft-argmin of", "filtered volume,", "max disparity 416"],
      ["Refine x32", "ConvGRU steps with", "volume lookups +", "context from left img"]
    ];
    for (let i = 0; i < 5; i++) {
      const c = el("g", {}, cards);
      const x = 76 + i * 168;
      el("rect", { x: x, y: 170, width: 152, height: 106, rx: 8, fill: C.panel2, stroke: i === 2 ? C.teal : C.line, "stroke-width": 1.2 }, c);
      TX(x + 76, 194, info[i][0], { fill: i === 2 ? C.teal : C.ink, "font-size": 13, "font-weight": 800, "text-anchor": "middle" }, c);
      TX(x + 76, 218, info[i][1], { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, c);
      TX(x + 76, 234, info[i][2], { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, c);
      TX(x + 76, 250, info[i][3], { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, c);
      if (i < 4) arrow(x + 152, 223, x + 168, 223, C.dim, c);
    }
    const loop = el("g", { opacity: 0 }, g);
    el("path", { d: "M 850 276 Q 850 316 470 316 Q 424 316 424 282", fill: "none", stroke: C.green, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, loop);
    TX(637, 332, "each step re-looks-up features at the current disparity", { fill: C.green, "font-size": 11, "text-anchor": "middle" }, loop);
    const notes = el("g", { opacity: 0 }, g);
    TX(90, 360, "Trained once: 1M synthetic FSD pairs + 6 public datasets - 200K steps, 32 A100s.", { fill: C.dim, "font-size": 12 }, notes);
    TX(90, 378, "Frozen ViT keeps priors across domains; the light CNN restores high-frequency detail.", { fill: C.dim, "font-size": 12 }, notes);
    const b = banner(g, "Everything runs on one checkpoint", "no per-domain labels, no per-domain training", C.blue, 420);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.14);
        fade(cards, t, 0.12, 0.34);
        fade(loop, t, 0.34, 0.5);
        fade(notes, t, 0.5, 0.64);
        fade(b, t, 0.64, 0.78);
      }
    };
  }
  function scene3(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 116, width: 840, height: 284, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(480, 146, "Side-tuning: borrow a monocular giant", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, panel);
    const dia = el("g", { opacity: 0 }, panel);
    el("rect", { x: 90, y: 166, width: 190, height: 50, rx: 8, fill: C.panel2, stroke: C.blue, "stroke-width": 1.2 }, dia);
    TX(185, 187, "DepthAnythingV2-L", { fill: C.blue, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, dia);
    TX(185, 205, "FROZEN", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, dia);
    el("rect", { x: 90, y: 236, width: 190, height: 50, rx: 8, fill: C.panel2, stroke: C.amber, "stroke-width": 1.2 }, dia);
    TX(185, 257, "EdgeNeXt-S CNN", { fill: C.amber, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, dia);
    TX(185, 275, "trainable side adapter", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, dia);
    el("rect", { x: 135, y: 306, width: 100, height: 28, rx: 6, fill: C.panel, stroke: C.line }, dia);
    TX(185, 324, "4x4 stride-4", { fill: C.ink, "font-size": 10, "text-anchor": "middle" }, dia);
    arrow(185, 216, 185, 236, C.dim, dia);
    arrow(185, 286, 185, 306, C.dim, dia);
    arrow(235, 320, 310, 320, C.dim, dia);
    el("rect", { x: 315, y: 300, width: 170, height: 42, rx: 8, fill: C.panel2, stroke: C.green }, dia);
    TX(400, 317, "concat at 1/4 scale", { fill: C.green, "font-size": 11, "font-weight": 700, "text-anchor": "middle" }, dia);
    TX(400, 333, "hybrid unary features", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, dia);
    const bars = el("g", { opacity: 0 }, panel);
    const rows = [["STA (a): DPT-head feats", 6.48, C.red], ["STA (b): ViT-Adapter style", 2.22, C.dim],
      ["STA (c): chosen design", 1.97, C.green], ["unfreeze the ViT", 3.94, C.red]];
    TX(545, 172, "Middlebury BP-2 (lower = better)", { fill: C.ink, "font-size": 12, "font-weight": 700 }, bars);
    const ox = 545, oy = 184, scale = 40, rh = 42;
    rows.forEach(function (r, i) {
      const y = oy + i * rh;
      TX(ox, y + 10, r[0], { fill: C.dim, "font-size": 11 }, bars);
      el("rect", { x: ox, y: y + 16, width: r[1] * scale, height: 15, rx: 3, fill: r[2], opacity: 0.85 }, bars);
      TX(ox + r[1] * scale + 8, y + 28, String(r[1]), { fill: C.ink, "font-size": 11, "font-weight": 700 }, bars);
    });
    TX(545, 362, "DepthAny-V2-L beats DINOv2-L (1.97 vs 2.46):", { fill: C.dim, "font-size": 11 }, bars);
    TX(545, 378, "depth priors > generic self-supervised features", { fill: C.dim, "font-size": 11 }, bars);
    const b = banner(g, "Freeze the giant, tune the adapter", "unfreezing corrupts the priors: 1.97 becomes 3.94", C.blue, 420);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.14);
        fade(dia, t, 0.12, 0.32);
        fade(bars, t, 0.34, 0.56);
        fade(b, t, 0.6, 0.76);
      }
    };
  }
  function scene4(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 116, width: 840, height: 284, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(480, 146, "AHCF: filter the 4D cost volume", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, panel);
    const apc = el("g", { opacity: 0 }, panel);
    el("rect", { x: 85, y: 162, width: 380, height: 128, rx: 8, fill: C.panel2, stroke: C.line }, apc);
    TX(100, 186, "APC: factor one 3x3x3 conv", { fill: C.teal, "font-size": 12, "font-weight": 700 }, apc);
    el("rect", { x: 100, y: 198, width: 100, height: 40, rx: 6, fill: C.panel, stroke: C.violet }, apc);
    TX(150, 214, "dense 3D", { fill: C.ink, "font-size": 10, "text-anchor": "middle" }, apc);
    TX(150, 228, "3x3x3", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, apc);
    arrow(203, 218, 226, 218, C.dim, apc);
    el("rect", { x: 230, y: 198, width: 96, height: 40, rx: 6, fill: C.panel, stroke: C.blue }, apc);
    TX(278, 214, "spatial pass", { fill: C.ink, "font-size": 10, "text-anchor": "middle" }, apc);
    TX(278, 228, "Ks x Ks x 1", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, apc);
    el("rect", { x: 340, y: 198, width: 110, height: 40, rx: 6, fill: C.panel, stroke: C.green }, apc);
    TX(395, 214, "disparity pass", { fill: C.ink, "font-size": 10, "text-anchor": "middle" }, apc);
    TX(395, 228, "1 x 1 x Kd, Kd ~ 17", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, apc);
    TX(100, 260, "a dense kernel this wide would exhaust", { fill: C.dim, "font-size": 11 }, apc);
    TX(100, 276, "80 GB of GPU memory", { fill: C.red, "font-size": 11, "font-weight": 700 }, apc);
    const dt = el("g", { opacity: 0 }, panel);
    el("rect", { x: 495, y: 162, width: 380, height: 128, rx: 8, fill: C.panel2, stroke: C.line }, dt);
    TX(510, 186, "DT: attention along disparity", { fill: C.blue, "font-size": 12, "font-weight": 700 }, dt);
    for (let i = 0; i < 12; i++) {
      el("rect", { x: 512 + i * 29, y: 198, width: 25, height: 24, rx: 4, fill: C.panel, stroke: i === 8 ? C.green : C.line }, dt);
    }
    TX(510, 242, "one token per candidate disparity; 4 encoder blocks,", { fill: C.dim, "font-size": 11 }, dt);
    TX(510, 258, "FlashAttention, 4 heads, cosine PE; added to hourglass", { fill: C.dim, "font-size": 11 }, dt);
    TX(510, 276, "output upsampled back to full volume size", { fill: C.dim, "font-size": 11 }, dt);
    const cmp = el("g", { opacity: 0 }, panel);
    el("rect", { x: 85, y: 306, width: 790, height: 74, rx: 8, fill: C.panel2, stroke: C.line }, cmp);
    TX(100, 330, "Ablations (Middlebury BP-2): disparity-axis attention 1.97 beats full-volume attention 2.25;", { fill: C.ink, "font-size": 12 }, cmp);
    TX(100, 352, "cosine PE beats RoPE (1.97 vs 2.19) - a constant disparity size favors absolute positions.", { fill: C.ink, "font-size": 12 }, cmp);
    TX(100, 370, "", { fill: C.dim, "font-size": 12 }, cmp);
    const b = banner(g, "Separate the axes, attend the line", "wide context becomes affordable in space and disparity", C.teal, 420);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.14);
        fade(apc, t, 0.12, 0.3);
        fade(dt, t, 0.3, 0.48);
        fade(cmp, t, 0.5, 0.66);
        fade(b, t, 0.66, 0.8);
      }
    };
  }
  function scene5(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 116, width: 840, height: 284, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(480, 146, "Data engine: simulate, then self-curate", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, panel);
    const left = el("g", { opacity: 0 }, panel);
    el("rect", { x: 85, y: 162, width: 370, height: 222, rx: 8, fill: C.panel2, stroke: C.line }, left);
    TX(100, 186, "FoundationStereo Dataset (FSD)", { fill: C.violet, "font-size": 13, "font-weight": 700 }, left);
    const facts = ["1M synthetic stereo pairs, path-traced assets",
      "randomized: baseline, focal length, camera pose,", "lighting, object layouts",
      "structured indoor / outdoor + flying objects", "final mix adds Scene Flow, Sintel, FallingThings,", "InStereo2K, Virtual KITTI 2"];
    facts.forEach(function (f, i) { TX(100, 212 + i * 22, f, { fill: C.dim, "font-size": 11 }, left); });
    TX(100, 352, "but randomization also creates ambiguous pairs...", { fill: C.amber, "font-size": 11, "font-weight": 700 }, left);
    TX(100, 370, "repetition, reflections, flat colors in bad light", { fill: C.dim, "font-size": 11 }, left);
    const right = el("g", { opacity: 0 }, panel);
    el("rect", { x: 480, y: 162, width: 395, height: 222, rx: 8, fill: C.panel2, stroke: C.line }, right);
    TX(495, 186, "Iterative self-curation (2 rounds)", { fill: C.green, "font-size": 13, "font-weight": 700 }, right);
    const steps = [["1", "train a model on FSD", C.blue],
      ["2", "evaluate that model back on FSD", C.blue],
      ["3", "BP-2 > 60%? the pair is ambiguous", C.red],
      ["4", "regenerate replacements", C.amber],
      ["5", "alternate train + curate, twice", C.green]];
    steps.forEach(function (s, i) {
      const y = 200 + i * 34;
      el("circle", { cx: 508, cy: y + 8, r: 11, fill: C.panel, stroke: s[2] }, right);
      TX(508, y + 13, s[0], { fill: s[2], "font-size": 11, "font-weight": 800, "text-anchor": "middle" }, right);
      TX(530, y + 13, s[1], { fill: C.ink, "font-size": 12 }, right);
      if (i < 4) arrow(508, y + 20, 508, y + 29, C.dim, right);
    });
    const b = banner(g, "The model audits its own training data", "no human labeling anywhere in the loop", C.green, 420);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.14);
        fade(left, t, 0.12, 0.32);
        fade(right, t, 0.32, 0.56);
        fade(b, t, 0.6, 0.76);
      }
    };
  }
  function scene6(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 116, width: 840, height: 284, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(480, 142, "Headline: zero-shot wins, fine-tuning tops boards", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, panel);
    TX(480, 162, "Middlebury BP-2, all-but-target training (lower = better)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, panel);
    const bars = el("g", { opacity: 0 }, panel);
    const rows = [["IGEV++", 7.8, C.dim], ["NMRF", 7.5, C.dim], ["Selective-IGEV*", 7.5, C.dim], ["FoundationStereo", 1.1, C.green]];
    const zeroX = 250, scale = 44, y0 = 176, rh = 44;
    rows.forEach(function (r, i) {
      const y = y0 + i * rh;
      TX(zeroX - 12, y + 20, r[0], { fill: r[2], "font-size": 12, "font-weight": 700, "text-anchor": "end" }, bars);
      el("rect", { x: zeroX, y: y + 6, width: r[1] * scale, height: 18, rx: 4, fill: r[2], opacity: 0.85 }, bars);
      TX(zeroX + r[1] * scale + 8, y + 20, String(r[1]), { fill: C.ink, "font-size": 12, "font-weight": 800 }, bars);
    });
    TX(zeroX, y0 + 4 * rh + 16, "KITTI-15 D1: 2.8 vs 4.5 - ETH3D BP-1: 0.5 vs 3.4", { fill: C.dim, "font-size": 12 }, bars);
    const stat = el("g", { opacity: 0 }, panel);
    el("rect", { x: 660, y: 172, width: 220, height: 190, rx: 10, fill: C.panel2, stroke: C.green, "stroke-width": 1.5 }, stat);
    TX(770, 204, "1st + 1st", { fill: C.green, "font-size": 22, "font-weight": 800, "text-anchor": "middle" }, stat);
    TX(770, 226, "ETH3D & Middlebury boards", { fill: C.ink, "font-size": 11, "font-weight": 700, "text-anchor": "middle" }, stat);
    TX(770, 244, "after 50K fine-tune steps", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, stat);
    TX(770, 272, "0.26 / 1.84", { fill: C.green, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, stat);
    TX(770, 290, "avg bad-2.0% on each board", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, stat);
    TX(770, 316, "Scene Flow EPE: 0.41 -> 0.34", { fill: C.ink, "font-size": 11, "text-anchor": "middle" }, stat);
    TX(770, 334, "untouched model still beats", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, stat);
    TX(770, 350, "most fine-tuned rivals", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, stat);
    const b = banner(g, "Zero-shot stereo is no longer a research wish", "one checkpoint, any domain, leaderboard-top accuracy", C.green, 420);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.14);
        fade(bars, t, 0.12, 0.4);
        fade(stat, t, 0.4, 0.6);
        fade(b, t, 0.62, 0.78);
      }
    };
  }

  const STEPS = [
    { build: scene1, title: "The zero-shot barrier", subtitle: "Fine-tuned stereo specialists fail off their home domain", footer: "Every new domain meant new labels and retraining", caption: "Prior stereo work was per-domain: the network learned to live on one dataset, and any new camera or room broke it." },
    { build: scene2, title: "One pipeline, fixed weights", subtitle: "STA features, hybrid cost volume, AHCF filtering, GRU refinement", footer: "Five stages, one checkpoint, no domain-specific training", caption: "FoundationStereo chains a side-tuned backbone, a hybrid cost volume, axial-planar + transformer filtering, and 32 GRU refinement steps." },
    { build: scene3, title: "Side-tuning adapter", subtitle: "Frozen DepthAnythingV2-L priors + trainable EdgeNeXt-S CNN", footer: "Freeze the giant, tune the small adapter beside it", caption: "Concatenating the ViT's late feature with CNN features at 1/4 scale triples the accuracy of naive wiring; unfreezing hurts." },
    { build: scene4, title: "AHCF cost filtering", subtitle: "Axial-planar convolutions + disparity-axis attention", footer: "Factored kernels and line attention make wide context cheap", caption: "APC factors 3D convolutions into spatial and disparity passes; the transformer pools evidence along each epipolar line." },
    { build: scene5, title: "Self-curating data engine", subtitle: "1M Omniverse pairs pruned by the model's own errors", footer: "Ambiguous pairs (BP-2 > 60%) are regenerated automatically", caption: "Training and curation alternate twice: the model finds its own ambiguous synthetic pairs and they get replaced." },
    { build: scene6, title: "Headline results", subtitle: "Zero-shot wins everywhere; fine-tuning tops ETH3D and Middlebury", footer: "Middlebury BP-2 1.1 vs 7.5 for the best alternative", caption: "The fixed model beats every prior method on four real datasets and ranks first on two leaderboards after light fine-tuning." }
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
