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

const SCENES = [];

// Scene 1: the problem - bicubic upscale vs sharp target
SCENES.push(function (root) {
  const g = el('g', {}, root);
  TX(480, 146, 'Single-image super-resolution', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 20, 'font-weight': 'bold' }, g);
  // LR patch
  const lr = el('g', { opacity: 0 }, g);
  el('rect', { x: 110, y: 170, width: 90, height: 90, rx: 4, fill: C.panel2, stroke: C.line }, lr);
  for (let i = 0; i < 6; i++) el('line', { x1: 110, y1: 178 + i * 15, x2: 200, y2: 178 + i * 15, stroke: C.dim, 'stroke-width': 5, opacity: 0.75 }, lr);
  TX(155, 285, 'LR input', { 'text-anchor': 'middle', fill: C.dim, 'font-size': 13 }, lr);
  // bicubic
  const bc = el('g', { opacity: 0 }, g);
  arrow(215, 215, 275, 215, C.dim, bc);
  el('rect', { x: 285, y: 170, width: 180, height: 90, rx: 4, fill: C.panel2, stroke: C.red, 'stroke-dasharray': '4 3' }, bc);
  for (let i = 0; i < 4; i++) el('line', { x1: 285, y1: 186 + i * 24, x2: 465, y2: 186 + i * 24, stroke: C.dim, 'stroke-width': 9, opacity: 0.45 }, bc);
  TX(375, 285, 'Bicubic x2: soft, blurry lines', { 'text-anchor': 'middle', fill: C.red, 'font-size': 13 }, bc);
  // target
  const hr = el('g', { opacity: 0 }, g);
  arrow(480, 215, 540, 215, C.dim, hr);
  el('rect', { x: 550, y: 170, width: 180, height: 90, rx: 4, fill: C.panel2, stroke: C.green }, hr);
  for (let i = 0; i < 8; i++) el('line', { x1: 550, y1: 178 + i * 11, x2: 730, y2: 178 + i * 11, stroke: C.teal, 'stroke-width': 3 }, hr);
  TX(640, 285, 'HR target: crisp edges + texture', { 'text-anchor': 'middle', fill: C.green, 'font-size': 13 }, hr);
  // why box
  const wb = el('g', { opacity: 0 }, g);
  el('rect', { x: 110, y: 308, width: 740, height: 74, rx: 8, fill: C.panel2, stroke: C.amber }, wb);
  TX(480, 334, 'Stacking deeper residual blocks used to be the answer - but in SR it stalls:', { 'text-anchor': 'middle', fill: C.amber, 'font-size': 14 }, wb);
  TX(480, 358, '400 flat-stacked layers train poorly, and every channel is treated as equally important.', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 13.5 }, wb);
  const ban = banner(root, 'Two fixes:', 'skip skips at two levels + channel attention', C.teal, 420);
  return { update: function (t) {
    fade(lr, t, 0.02, 0.14); fade(bc, t, 0.1, 0.24); fade(hr, t, 0.24, 0.44); fade(wb, t, 0.34, 0.52); fade(ban, t, 0.66, 0.84);
  } };
});

// Scene 2: ablation - why RIR is needed
SCENES.push(function (root) {
  const g = el('g', {}, root);
  TX(480, 146, 'Ablation: skips make deep trainable (Set5 x2, 200 blocks)', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 20, 'font-weight': 'bold' }, g);
  const rows = [
    ['no LSC, no SSC, no CA', 37.45, C.red],
    ['no LSC, no SSC, + CA', 37.52, C.amber],
    ['+ RIR (LSC + SSC), no CA', 37.87, C.blue],
    ['+ RIR and CA', 37.90, C.green]
  ];
  const zeroX = 330, scale = 210, y0 = 180, rh = 38;
  rows.forEach(function (r, i) {
    const y = y0 + i * rh;
    TX(315, y + 16, r[0], { 'text-anchor': 'end', fill: C.dim, 'font-size': 13.5 }, g);
    el('rect', { x: zeroX, y: y, width: 4, height: 24, rx: 2, fill: r[2] }, g);
    el('rect', { x: zeroX + 6, y: y + 4, width: (r[1] - 37.0) * scale, height: 16, rx: 3, fill: r[2], opacity: 0.85 }, g);
    TX(zeroX + 14 + (r[1] - 37.0) * scale, y + 17, r[1].toFixed(2) + ' dB', { fill: C.ink, 'font-size': 13 }, g);
  });
  const wb = el('g', { opacity: 0 }, g);
  el('rect', { x: 110, y: 344, width: 740, height: 46, rx: 8, fill: C.panel2, stroke: C.line }, wb);
  TX(480, 364, 'Table 1: without RIR, CA gains almost nothing; with RIR every component pays off.', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 13.5 }, wb);
  TX(480, 382, 'Bar length starts at 37.0 dB for visibility.', { 'text-anchor': 'middle', fill: C.dim, 'font-size': 11.5 }, wb);
  const ban = banner(root, 'Residual in residual', 'groups of attention blocks, skipped at both levels', C.green, 420);
  return { update: function (t) {
    fade(wb, t, 0.34, 0.52); fade(ban, t, 0.66, 0.84);
  } };
});

// Scene 3: RIR pipeline
SCENES.push(function (root) {
  const g = el('g', {}, root);
  TX(480, 146, 'Residual in residual: one shallow feature, 400+ layers, two skip levels', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 19, 'font-weight': 'bold' }, g);
  // pipeline boxes
  const boxes = [
    ['F0', 'shallow', 120, C.dim],
    ['RG-1', '20 RCABs', 245, C.blue],
    ['RG-2', '20 RCABs', 370, C.blue],
    ['...', '', 470, C.dim],
    ['RG-10', '20 RCABs', 545, C.blue],
    ['up', 'ESPCNN', 690, C.violet],
    ['out', 'I_SR', 800, C.green]
  ];
  boxes.forEach(function (b) {
    el('rect', { x: b[2], y: 190, width: b[2] === 470 ? 30 : 88, height: 62, rx: 6, fill: C.panel2, stroke: b[3] }, g);
    TX(b[2] + (b[2] === 470 ? 15 : 44), 216, b[0], { 'text-anchor': 'middle', fill: C.ink, 'font-size': 15, 'font-weight': 'bold' }, g);
    if (b[1]) TX(b[2] + (b[2] === 470 ? 15 : 44), 238, b[1], { 'text-anchor': 'middle', fill: C.dim, 'font-size': 11.5 }, g);
  });
  const flow = el('g', { opacity: 0 }, g);
  [208, 333, 400, 428, 488, 633, 663, 778].forEach(function (x) { arrow(x, 221, x + 30, 221, C.dim, flow); });
  // LSC arc over the top
  const lsc = el('g', { opacity: 0 }, g);
  el('path', { d: 'M 130 190 C 130 160, 620 160, 620 190', fill: 'none', stroke: C.teal, 'stroke-width': 2 }, lsc);
  arrow(620, 188, 620, 190, C.teal, lsc);
  TX(375, 185, 'long skip (LSC):  F_DF = F0 + W_LSC F_G   (Eq. 7)', { 'text-anchor': 'middle', fill: C.teal, 'font-size': 13.5 }, lsc);
  // SSC under RG
  const ssc = el('g', { opacity: 0 }, g);
  el('path', { d: 'M 255 252 C 255 278, 325 278, 325 252', fill: 'none', stroke: C.amber, 'stroke-width': 2 }, ssc);
  TX(290, 296, 'short skip (SSC) inside each group (Eq. 9)', { 'text-anchor': 'middle', fill: C.amber, 'font-size': 13 }, ssc);
  const wb = el('g', { opacity: 0 }, g);
  el('rect', { x: 110, y: 316, width: 740, height: 72, rx: 8, fill: C.panel2, stroke: C.line }, wb);
  TX(480, 342, 'LSC bypasses low-frequency content around the whole stack;', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 13.5 }, wb);
  TX(480, 362, 'SSC re-anchors each group to its own input. Together they stabilize', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 13.5 }, wb);
  TX(480, 380, 'training of G=10 groups x B=20 blocks = 400+ Conv layers at C=64 channels.', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 13.5 }, wb);
  const ban = banner(root, 'Residual in residual', 'skip skips at group level and block level', C.blue, 420);
  return { update: function (t) {
    fade(flow, t, 0.02, 0.14); fade(lsc, t, 0.1, 0.26); fade(ssc, t, 0.24, 0.4); fade(wb, t, 0.34, 0.52); fade(ban, t, 0.66, 0.84);
  } };
});

// Scene 4: channel attention
SCENES.push(function (root) {
  const g = el('g', {}, root);
  TX(480, 146, 'Channel attention: squeeze, excite, rescale (inside every RCAB)', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 20, 'font-weight': 'bold' }, g);
  // squeeze
  const sq = el('g', { opacity: 0 }, g);
  el('rect', { x: 105, y: 180, width: 130, height: 96, rx: 6, fill: C.panel2, stroke: C.blue }, sq);
  for (let i = 0; i < 6; i++) el('rect', { x: 112 + i * 5, y: 188 + i * 5, width: 100, height: 60, rx: 3, fill: C.blue, opacity: 0.25 + i * 0.1 }, sq);
  TX(170, 300, 'X: C=64 maps', { 'text-anchor': 'middle', fill: C.dim, 'font-size': 12.5 }, sq);
  TX(170, 318, 'H x W each', { 'text-anchor': 'middle', fill: C.dim, 'font-size': 12.5 }, sq);
  // pooled vector
  const pl = el('g', { opacity: 0 }, g);
  arrow(240, 228, 290, 228, C.dim, pl);
  TX(265, 216, 'GAP', { 'text-anchor': 'middle', fill: C.teal, 'font-size': 12 }, pl);
  for (let i = 0; i < 8; i++) el('rect', { x: 296, y: 190 + i * 10, width: 46, height: 8, rx: 2, fill: C.teal, opacity: 0.5 + 0.06 * i }, pl);
  TX(319, 300, 'z: 64 stats', { 'text-anchor': 'middle', fill: C.dim, 'font-size': 12.5 }, pl);
  TX(319, 318, '(Eq. 10)', { 'text-anchor': 'middle', fill: C.dim, 'font-size': 12.5 }, pl);
  // bottleneck
  const bn = el('g', { opacity: 0 }, g);
  arrow(352, 228, 396, 228, C.dim, bn);
  el('rect', { x: 400, y: 200, width: 40, height: 56, rx: 4, fill: C.panel2, stroke: C.amber }, bn);
  for (let i = 0; i < 4; i++) el('rect', { x: 408, y: 210 + i * 11, width: 24, height: 8, rx: 2, fill: C.amber, opacity: 0.8 }, bn);
  TX(420, 190, 'W_D: /r=16', { 'text-anchor': 'middle', fill: C.amber, 'font-size': 12 }, bn);
  TX(420, 280, '1x1 conv +', { 'text-anchor': 'middle', fill: C.dim, 'font-size': 12 }, bn);
  TX(420, 296, 'ReLU', { 'text-anchor': 'middle', fill: C.dim, 'font-size': 12 }, bn);
  // expand + sigmoid
  const ex = el('g', { opacity: 0 }, g);
  arrow(448, 228, 492, 228, C.dim, ex);
  el('rect', { x: 496, y: 186, width: 40, height: 84, rx: 4, fill: C.panel2, stroke: C.violet }, ex);
  for (let i = 0; i < 8; i++) el('rect', { x: 503, y: 194 + i * 9, width: 26, height: 7, rx: 2, fill: C.violet, opacity: 0.55 + 0.05 * i }, ex);
  TX(516, 296, 'W_U + sigmoid', { 'text-anchor': 'middle', fill: C.dim, 'font-size': 12 }, ex);
  TX(516, 312, 'gates s (Eq. 11)', { 'text-anchor': 'middle', fill: C.violet, 'font-size': 12 }, ex);
  // rescale
  const rs = el('g', { opacity: 0 }, g);
  arrow(544, 228, 588, 228, C.dim, rs);
  TX(640, 200, 'x_c_hat = s_c * x_c', { fill: C.ink, 'font-size': 16, 'font-weight': 'bold' }, rs);
  TX(640, 226, 'informative channels pass,', { fill: C.green, 'font-size': 13 }, rs);
  TX(640, 244, 'flat channels are squashed', { fill: C.red, 'font-size': 13 }, rs);
  TX(640, 272, 'gates learned per image;', { fill: C.dim, 'font-size': 12.5 }, rs);
  TX(640, 290, 'bottleneck keeps it cheap', { fill: C.dim, 'font-size': 12.5 }, rs);
  const wb = el('g', { opacity: 0 }, g);
  el('rect', { x: 110, y: 330, width: 740, height: 52, rx: 8, fill: C.panel2, stroke: C.line }, wb);
  TX(480, 352, 'Pooling gives the global context a local 3x3 kernel never sees - texture-rich channels', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 13.5 }, wb);
  TX(480, 370, 'stand out from complanate ones, and the gate turns that into per-channel emphasis.', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 13.5 }, wb);
  const ban = banner(root, 'Channel attention', 'a tiny gate network re-weights every residual channel', C.violet, 420);
  return { update: function (t) {
    fade(sq, t, 0.02, 0.14); fade(pl, t, 0.1, 0.24); fade(bn, t, 0.22, 0.38); fade(ex, t, 0.32, 0.48); fade(rs, t, 0.42, 0.56); fade(wb, t, 0.5, 0.62); fade(ban, t, 0.66, 0.84);
  } };
});

// Scene 5: RCAB block
SCENES.push(function (root) {
  const g = el('g', {}, root);
  TX(480, 146, 'RCAB: an EDSR residual block with a learned per-channel gate', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 20, 'font-weight': 'bold' }, g);
  // input node
  const inp = el('g', { opacity: 0 }, g);
  el('rect', { x: 105, y: 208, width: 96, height: 44, rx: 6, fill: C.panel2, stroke: C.dim }, inp);
  TX(153, 235, 'F(g,b-1)', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 15 }, inp);
  // conv path
  const cv = el('g', { opacity: 0 }, g);
  arrow(205, 230, 260, 230, C.dim, cv);
  el('rect', { x: 264, y: 200, width: 150, height: 60, rx: 6, fill: C.panel2, stroke: C.blue }, cv);
  TX(339, 224, 'Conv 3x3, ReLU,', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 13.5 }, cv);
  TX(339, 244, 'Conv 3x3 -> X', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 13.5 }, cv);
  TX(339, 282, 'raw residual (Eq. 14)', { 'text-anchor': 'middle', fill: C.dim, 'font-size': 12 }, cv);
  // gate path above
  const gt = el('g', { opacity: 0 }, g);
  el('path', { d: 'M 230 208 L 230 180 L 448 180', fill: 'none', stroke: C.violet, 'stroke-width': 2 }, gt);
  el('rect', { x: 452, y: 160, width: 118, height: 40, rx: 6, fill: C.panel2, stroke: C.violet }, gt);
  TX(511, 178, 'CA: squeeze +', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 12.5 }, gt);
  TX(511, 194, 'excite gate', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 12.5 }, gt);
  // product
  const pr = el('g', { opacity: 0 }, g);
  arrow(418, 230, 470, 230, C.dim, pr);
  arrow(511, 204, 511, 244, C.violet, pr);
  el('circle', { cx: 511, cy: 262, r: 15, fill: C.panel2, stroke: C.violet }, pr);
  TX(511, 268, 'x', { 'text-anchor': 'middle', fill: C.violet, 'font-size': 16 }, pr);
  
  // sum
  const sm = el('g', { opacity: 0 }, g);
  arrow(530, 262, 620, 262, C.dim, sm);
  el('path', { d: 'M 153 252 L 153 300 L 640 300 L 640 277', fill: 'none', stroke: C.dim, 'stroke-width': 2 }, sm);
  el('circle', { cx: 640, cy: 262, r: 15, fill: C.panel2, stroke: C.green }, sm);
  TX(640, 268, '+', { 'text-anchor': 'middle', fill: C.green, 'font-size': 17 }, sm);
  arrow(658, 262, 710, 262, C.dim, sm);
  el('rect', { x: 714, y: 240, width: 96, height: 44, rx: 6, fill: C.panel2, stroke: C.green }, sm);
  TX(762, 267, 'F(g,b)', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 15 }, sm);
  // equations
  const eq = el('g', { opacity: 0 }, g);
  TX(480, 340, 'F(g,b) = F(g,b-1) + R(X) * X        (Eq. 13)', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 15 }, eq);
  TX(480, 364, 'EDSR blocks are the special cases R = 1 (no rescale) and R = 0.1 (fixed scale);', { 'text-anchor': 'middle', fill: C.dim, 'font-size': 12.5 }, eq);
  TX(480, 382, 'RCAB replaces the constant with gates learned from the image itself.', { 'text-anchor': 'middle', fill: C.dim, 'font-size': 12.5 }, eq);
  const ban = banner(root, 'RCAB', 'residual shape unchanged, gate learned', C.green, 420);
  return { update: function (t) {
    fade(inp, t, 0.02, 0.14); fade(cv, t, 0.1, 0.24); fade(gt, t, 0.22, 0.38); fade(pr, t, 0.32, 0.48); fade(sm, t, 0.42, 0.58); fade(eq, t, 0.5, 0.62); fade(ban, t, 0.66, 0.84);
  } };
});

// Scene 6: headline results
SCENES.push(function (root) {
  const g = el('g', {}, root);
  TX(480, 146, 'Results: best on every benchmark, at every scale (BI x4, PSNR dB)', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 20, 'font-weight': 'bold' }, g);
  const rows = [
    ['VDSR (2016)', 25.18, C.dim],
    ['RDN', 26.61, C.dim],
    ['EDSR (43M)', 26.64, C.dim],
    ['RCAN (16M)', 26.82, C.blue],
    ['RCAN+ self-ensemble', 27.10, C.green]
  ];
  const zeroX = 330, scale = 130, y0 = 172, rh = 34;
  rows.forEach(function (r, i) {
    const y = y0 + i * rh;
    TX(315, y + 16, r[0], { 'text-anchor': 'end', fill: C.dim, 'font-size': 13.5 }, g);
    el('rect', { x: zeroX + 6, y: y + 4, width: (r[1] - 24.0) * scale, height: 16, rx: 3, fill: r[2], opacity: 0.9 }, g);
    TX(zeroX + 14 + (r[1] - 24.0) * scale, y + 17, r[1].toFixed(2), { fill: C.ink, 'font-size': 13 }, g);
  });
  TX(480, 356, 'Urban100 x4; bars start at 24.0 dB. At x8: +0.49 dB over EDSR on Urban100, +0.55 dB on Manga109.', { 'text-anchor': 'middle', fill: C.dim, 'font-size': 12.5 }, g);
  TX(480, 376, 'ResNet-50 top-1 error on SR-preprocessed crops: 0.393 for RCAN vs 0.449 best prior (Table 4).', { 'text-anchor': 'middle', fill: C.dim, 'font-size': 12.5 }, g);
  const ban = banner(root, 'Deeper + attention beats wider', '400+ layers, 16M params, new records at 2x-8x', C.green, 430);
  return { update: function (t) {
    fade(ban, t, 0.66, 0.84);
  } };
});

const STEPS = [
  { build: SCENES[0], title: 'The problem', subtitle: 'Blurry bicubic upscales vs the sharp target', footer: 'Deep residual nets had a depth problem in SR', caption: 'A low-resolution patch is upscaled; bicubic leaves lines soft, and naively deeper residual stacks stop helping.' },
  { build: SCENES[1], title: 'Why flat stacking stalls', subtitle: 'Ablation on Set5 x2 with 200 residual blocks', footer: 'Table 1: skips + attention each contribute', caption: 'Without RIR, channel attention gains almost nothing; with both skip levels the deep network finally improves.' },
  { build: SCENES[2], title: 'Residual in residual', subtitle: 'Two levels of skips over 10 groups of 20 blocks', footer: 'LSC bypasses low frequencies; SSC re-anchors each group', caption: 'A long skip wraps all residual groups; short skips wrap the blocks inside each group, making 400+ layers trainable.' },
  { build: SCENES[3], title: 'Channel attention', subtitle: 'Squeeze, excite, rescale inside every block', footer: 'Eqs. 10-12: pooled statistics drive sigmoid gates', caption: 'Global average pooling summarizes each channel; a bottleneck MLP turns the summary into per-channel gates.' },
  { build: SCENES[4], title: 'The RCAB block', subtitle: 'EDSR residual shape plus a learned gate', footer: 'Eqs. 13-14: residual rescaled before the skip sum', caption: 'Two convolutions compute the raw residual; sigmoid gates from the attention path rescale it channel by channel.' },
  { build: SCENES[5], title: 'Headline results', subtitle: 'Bicubic degradation, x4, Urban100 PSNR', footer: 'Tables 2-4: wins at every scale and downstream too', caption: 'RCAN beats VDSR, RDN and EDSR with 16M parameters, and its super-resolved images even improve object recognition.' }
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
