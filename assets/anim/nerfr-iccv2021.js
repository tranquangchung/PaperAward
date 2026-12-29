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

// NR-NeRF scenes 1-3
function frameChip(g, x, y, label, dotx, col) {
  picGlyph(g, x, y, 92, 62);
  el("circle", { cx: x + dotx, cy: y + 38, r: 7, fill: col, opacity: 0.95 }, g);
  TX(x + 46, y + 78, label, { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g);
}

function s1(g) {
  const frames = el("g", { opacity: 0 }, g);
  const dotxs = [26, 40, 54, 62, 68];
  const cols = [C.teal, C.teal, C.green, C.green, C.green];
  for (let i = 0; i < 5; i++) frameChip(frames, 120 + i * 150, 118, "frame t" + (i + 1), dotxs[i], cols[i]);

  const traj = el("g", { opacity: 0 }, g);
  el("path", { d: "M 140 258 Q 330 218 520 244 T 860 268", fill: "none", stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "5 5" }, traj);
  for (let i = 0; i < 4; i++) el("circle", { cx: 180 + i * 200, cy: 246 - (i % 2) * 10, r: 6, fill: C.blue }, traj);
  TX(500, 292, "handheld input camera trajectory (5 fps)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, traj);

  const bad = el("g", { opacity: 0 }, g);
  panel(bad, 90, 316, 370, 72, C.red);
  TX(275, 342, "Naive fix: condition volume on time t", { fill: C.red, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, bad);
  TX(275, 366, "memorizes the trajectory; novel views blur", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, bad);
  const good = el("g", { opacity: 0 }, g);
  panel(good, 500, 316, 370, 72, C.green);
  TX(685, 342, "NR-NeRF: one canonical volume + bent rays", { fill: C.green, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, good);
  TX(685, 366, "deformation lives in an offset field b(x, l_i)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, good);

  const bn = banner(g, "Dynamic scenes break vanilla NeRF", "monocular video only; 18 handheld scenes, 41-453 frames each", C.amber, 412);
  return { update: function (tt) {
    fade(frames, tt, 0.0, 0.15); fade(traj, tt, 0.12, 0.28); fade(bad, tt, 0.3, 0.45);
    fade(good, tt, 0.45, 0.62); fade(bn, tt, 0.66, 0.8);
  } };
}

function s2(g) {
  const src = el("g", { opacity: 0 }, g);
  for (let i = 0; i < 4; i++) {
    const y = 118 + i * 66;
    box(src, 80, y, 150, 48, "frame l" + (i + 1), C.blue, 13);
    TX(155, y + 60, "latent 32-d, zero-init", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, src);
  }

  const bend = el("g", { opacity: 0 }, g);
  box(bend, 330, 180, 190, 64, "bending MLP b'(x, l)", C.violet, 13);
  TX(425, 262, "raw offsets, per point", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, bend);
  box(bend, 330, 300, 190, 52, "rigidity net w(x)", C.amber, 13);
  TX(425, 370, "time-independent mask", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, bend);
  for (let i = 0; i < 4; i++) arrow(232, 142 + i * 66, 326, 205 + i * 4, C.line, bend);
  arrow(425, 246, 425, 296, C.line, bend);

  const vol = el("g", { opacity: 0 }, g);
  panel(vol, 610, 150, 260, 190, C.green);
  TX(740, 178, "Canonical NeRF v", { fill: C.green, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, vol);
  TX(740, 200, "static, view-independent", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, vol);
  for (let i = 0; i < 3; i++) {
    el("ellipse", { cx: 700 + i * 40, cy: 250 + (i % 2) * 30, rx: 26 - i * 5, ry: 14 - i * 2, fill: "none", stroke: C.green, opacity: 0.5 }, vol);
  }
  TX(740, 322, "one volume for all frames", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, vol);
  arrow(524, 212, 604, 230, C.green, vol);

  const bn = banner(g, "Geometry lives in one static volume", "time enters only through per-frame latent codes l_i", C.blue, 412);
  return { update: function (tt) {
    fade(src, tt, 0.0, 0.18); fade(bend, tt, 0.18, 0.38); fade(vol, tt, 0.38, 0.58); fade(bn, tt, 0.62, 0.78);
  } };
}

function s3(g) {
  const cam = el("g", { opacity: 0 }, g);
  el("circle", { cx: 96, cy: 250, r: 16, fill: C.panel2, stroke: C.blue, "stroke-width": 2 }, cam);
  TX(96, 256, "cam", { fill: C.blue, "font-size": 10, "text-anchor": "middle" }, cam);

  const regions = el("g", { opacity: 0 }, g);
  el("rect", { x: 150, y: 150, width: 250, height: 200, rx: 8, fill: C.panel, stroke: C.line, opacity: 0.8 }, regions);
  TX(275, 172, "rigid: w = 0", { fill: C.dim, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, regions);
  el("ellipse", { cx: 640, cy: 250, rx: 110, ry: 95, fill: "none", stroke: C.green, "stroke-width": 2, "stroke-dasharray": "6 4", opacity: 0.9 }, regions);
  TX(640, 368, "moving: w > 0", { fill: C.green, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, regions);

  const rays = el("g", { opacity: 0 }, g);
  const straight = el("g", {}, rays);
  for (let k = -1; k <= 1; k++) {
    el("line", { x1: 112, y1: 250 + k * 26, x2: 880, y2: 250 + k * 60, stroke: C.line, "stroke-width": 1.4 }, straight);
  }
  const bent = el("g", { opacity: 0 }, rays);
  el("path", { d: "M 112 224 Q 480 196 880 148", fill: "none", stroke: C.blue, "stroke-width": 2 }, bent);
  el("path", { d: "M 112 250 Q 500 250 880 250", fill: "none", stroke: C.blue, "stroke-width": 2 }, bent);
  el("path", { d: "M 112 276 Q 480 300 880 348", fill: "none", stroke: C.blue, "stroke-width": 2 }, bent);

  const offs = el("g", { opacity: 0 }, g);
  for (let k = 0; k < 4; k++) {
    const x = 560 + k * 60;
    arrow(x, 250 - (k - 1.5) * 8, x + 8, 250 - (k - 1.5) * 30 - 40, C.green, offs);
  }
  TX(480, 402, "b(x, l) = w(x) . b'(x, l): offsets bend rays only inside the green blob", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, offs);

  const bn = banner(g, "Rays bend, the volume does not", "rigid background keeps w = 0, so it never warps", C.violet, 412);
  return { update: function (tt) {
    fade(cam, tt, 0.0, 0.12); fade(regions, tt, 0.1, 0.26); fade(rays, tt, 0.24, 0.4);
    fade(straight, tt, 0.24, 0.4); fade(bent, tt, 0.4, 0.6); fade(offs, tt, 0.6, 0.78); fade(bn, tt, 0.8, 0.94);
  } };
}// NR-NeRF scenes 4-6 + STEPS
function s4(g) {
  const names = ["L_data", "L_offsets", "L_divergence"];
  const cols = [C.blue, C.amber, C.violet];
  const lines = [
    ["match pixels on bent rays", "coarse + fine samples", "the only pixel supervision"],
    ["shrink raw offsets b'", "weight alpha = V . o (detached)", "exponent 2 - w: l2 rigid, l1 moving", "fixes rays drifting in empty air"],
    ["penalize |div b|^2", "Hutchinson trace, 1 backward pass", "weight: detached opacity", "fixes ghost geometry in hidden space"],
  ];
  const panels = [];
  for (let k = 0; k < 3; k++) {
    const x = 50 + k * 300;
    const pg = el("g", { opacity: 0 }, g);
    panel(pg, x, 120, 270, 250, cols[k]);
    TX(x + 135, 150, names[k], { fill: cols[k], "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, pg);
    for (let i = 0; i < lines[k].length; i++) {
      const last = i === lines[k].length - 1 && k > 0;
      TX(x + 135, 186 + i * 34, lines[k][i], { fill: last ? C.green : C.dim, "font-size": 12, "font-weight": last ? 700 : 400, "text-anchor": "middle" }, pg);
    }
    panels.push(pg);
  }
  const bn = banner(g, "One loss to fit, two priors to shape motion", "all three are needed; each removes one specific failure mode", C.green, 412);
  return { update: function (tt) {
    for (let k = 0; k < 3; k++) fade(panels[k], tt, 0.05 + k * 0.18, 0.2 + k * 0.18);
    fade(bn, tt, 0.66, 0.82);
  } };
}

function s5(g) {
  const charts = [
    { title: "PSNR (higher better)", scale: function (v) { return (v - 20) / 6; }, fmt: function (v) { return v.toFixed(2); }, vals: [24.70, 25.83, 22.24] },
    { title: "SSIM (higher better)", scale: function (v) { return v; }, fmt: function (v) { return v.toFixed(3); }, vals: [0.758, 0.738, 0.662] },
    { title: "LPIPS (lower better)", scale: function (v) { return (0.4 - v) / 0.3; }, fmt: function (v) { return v.toFixed(3); }, vals: [0.197, 0.226, 0.309] },
  ];
  const who = ["NR-NeRF", "Naive", "Rigid"];
  const whoCol = [C.blue, C.amber, C.red];
  const bars = [];
  const pgs = [];
  for (let k = 0; k < 3; k++) {
    const ch = charts[k];
    const x = 40 + k * 300;
    const pg = el("g", { opacity: 0 }, g);
    panel(pg, x, 112, 280, 300, C.line);
    TX(x + 140, 140, ch.title, { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, pg);
    for (let i = 0; i < 3; i++) {
      const cx = x + 55 + i * 85;
      const h = Math.max(8, ch.scale(ch.vals[i]) * 170);
      const bar = vbar(pg, cx, 370, h, whoCol[i], ch.fmt(ch.vals[i]));
      bars.push(bar);
      TX(cx, 392, who[i], { fill: whoCol[i], "font-size": 11, "font-weight": 700, "text-anchor": "middle" }, pg);
    }
    pgs.push(pg);
  }
  const note = el("g", { opacity: 0 }, g);
  TX(480, 442, "Averaged over 18 scenes; Neural Volumes collapses (PSNR 14.13, LPIPS 0.580), omitted here", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, note);
  return { update: function (tt) {
    for (let k = 0; k < 3; k++) {
      fade(pgs[k], tt, 0.05 + k * 0.1, 0.17 + k * 0.1);
      grow(bars[k * 3], tt, 0.1 + k * 0.1, 0.35 + k * 0.1);
      grow(bars[k * 3 + 1], tt, 0.15 + k * 0.1, 0.4 + k * 0.1);
      grow(bars[k * 3 + 2], tt, 0.2 + k * 0.1, 0.45 + k * 0.1);
    }
    fade(note, tt, 0.6, 0.78);
  } };
}

function s6(g) {
  const scene = el("g", { opacity: 0 }, g);
  panel(scene, 60, 120, 360, 260, C.line);
  TX(240, 148, "canonical scene + rigidity score w", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, scene);
  el("ellipse", { cx: 300, cy: 260, rx: 90, ry: 80, fill: C.green, opacity: 0.25 }, scene);
  el("ellipse", { cx: 300, cy: 260, rx: 90, ry: 80, fill: "none", stroke: C.green, "stroke-width": 2, "stroke-dasharray": "6 4" }, scene);
  el("circle", { cx: 150, cy: 300, r: 34, fill: C.dim, opacity: 0.3 }, scene);
  TX(300, 264, "foreground", { fill: C.green, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, scene);
  TX(150, 305, "rigid", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, scene);
  TX(240, 366, "threshold w -> foreground map, learned with no labels", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, scene);

  const edits = [
    ["Remove the foreground", "background stays perfectly rigid"],
    ["Temporal super-sampling", "render between captured frames"],
    ["Exaggerate or dampen motion", "rescale offsets by a factor"],
  ];
  const cards = [];
  for (let i = 0; i < 3; i++) {
    const cg = el("g", { opacity: 0 }, g);
    const y = 120 + i * 90;
    panel(cg, 470, y, 430, 74, C.teal);
    TX(490, y + 30, edits[i][0], { fill: C.teal, "font-size": 14, "font-weight": 700 }, cg);
    TX(490, y + 54, edits[i][1], { fill: C.dim, "font-size": 12 }, cg);
    cards.push(cg);
  }
  const bn = banner(g, "Best structural quality on 18 scenes", "SSIM 0.758 and LPIPS 0.197; trained in 6-7 hours on one GPU", C.green, 412);
  return { update: function (tt) {
    fade(scene, tt, 0.0, 0.18);
    for (let i = 0; i < 3; i++) fade(cards[i], tt, 0.2 + i * 0.14, 0.34 + i * 0.14);
    fade(bn, tt, 0.66, 0.82);
  } };
}

const STEPS = [
  {
    build: s1,
    title: "One video, one moving world",
    subtitle: "Vanilla NeRF assumes a static scene - handheld video breaks it",
    footer: "Scene 1: the problem",
    caption: "Input is only a monocular video, e.g. 146 frames on average. Conditioning the volume on time just memorizes the input trajectory, so NR-NeRF instead keeps one static volume and bends the rays toward canonical space.",
  },
  {
    build: s2,
    title: "Canonical volume, per-frame codes",
    subtitle: "Geometry is shared; time enters through 32-dim latent codes",
    footer: "Scene 2: the architecture",
    caption: "Every frame contributes a latent code l_i (zero-initialized, auto-decoded) that conditions the bending MLP. The rigidity network w(x) is time-independent, so rigid knowledge is shared across the whole sequence.",
  },
  {
    build: s3,
    title: "Bend the rays, not the scene",
    subtitle: "b(x, l) = w(x) b'(x, l) displaces sampled points into canonical space",
    footer: "Scene 3: ray bending with a rigidity mask",
    caption: "Points on straight rays are displaced by the bending field, then queried in the static volume. The rigidity score multiplies the offsets, so rigid background regions get exactly zero displacement.",
  },
  {
    build: s4,
    title: "Three losses, three failure modes",
    subtitle: "Data fit alone blurs novel views; the priors fix it",
    footer: "Scene 4: the objective",
    caption: "L_data matches pixels on bent rays. L_offsets shrinks raw offsets where geometry is occupied, with a 2-w exponent blending l2 and l1 behavior. L_divergence penalizes volume change via the Hutchinson trace, keeping hidden space from growing ghost geometry.",
  },
  {
    build: s5,
    title: "Table 1: regularization wins",
    subtitle: "18 scenes, averaged PSNR / SSIM / LPIPS",
    footer: "Scene 5: quantitative results",
    caption: "Naive NR-NeRF scores higher PSNR (25.83 vs 24.70) but blurs off-trajectory views; NR-NeRF wins SSIM (0.758) and LPIPS (0.197). Rigid NeRF and Neural Volumes collapse on dynamic scenes.",
  },
  {
    build: s6,
    title: "The rigidity mask is an editor",
    subtitle: "No labels, no extra training: threshold w to segment the scene",
    footer: "Scene 6: editing and headline result",
    caption: "Thresholding the learned rigidity score removes the foreground, enables temporal super-sampling and motion exaggeration, and the full method achieves the best SSIM and LPIPS across all 18 scenes.",
  },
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
