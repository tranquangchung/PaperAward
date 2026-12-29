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

// ---- Scene 1: the unfair comparison ----
function s1(g) {
  const pA = el("g", {}, g), pB = el("g", {}, g), bars = el("g", {}, g);
  panel(pA, 90, 118, 360, 148, C.line);
  TX(110, 146, "A: ImageNet pre-train + fine-tune", { fill: C.ink, "font-size": 15, "font-weight": "bold" }, pA);
  box(pA, 110, 162, 130, 44, "ImageNet", C.dim, 14);
  TX(175, 226, "1.28M images", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, pA);
  arrow(246, 184, 294, 184, C.amber, pA);
  box(pA, 300, 162, 130, 44, "fine-tune", C.green, 14);
  TX(365, 226, "2x / 180k iters", { fill: C.green, "font-size": 12, "text-anchor": "middle" }, pA);
  panel(pB, 510, 118, 360, 148, C.line);
  TX(530, 146, "B: from random initialization", { fill: C.ink, "font-size": 15, "font-weight": "bold" }, pB);
  box(pB, 530, 162, 130, 44, "random", C.violet, 14);
  TX(595, 226, "random weights", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, pB);
  arrow(666, 184, 714, 184, C.amber, pB);
  box(pB, 720, 162, 130, 44, "train", C.violet, 14);
  TX(785, 226, "same 2x / 180k", { fill: C.violet, "font-size": 12, "text-anchor": "middle" }, pB);
  TX(480, 306, "APbbox on val2017, R50-FPN + GN (Table 1, 2x schedule)", { fill: C.dim, "font-size": 14, "text-anchor": "middle" }, g);
  const b1 = vbar(bars, 400, 412, (40.3 - 34) * 12, C.green, "40.3");
  const b2 = vbar(bars, 560, 412, (36.8 - 34) * 12, C.violet, "36.8");
  TX(400, 430, "w/ pre-train", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, bars);
  TX(560, 430, "random init", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, bars);
  const bn1 = banner(g, "Same budget, same code - but B looks 3.5 AP worse.", "Is that the ImageNet weights' magic?", C.amber, 440);
  return {
    update(t) {
      fade(pA, t, 0, 0.15);
      fade(pB, t, 0.1, 0.25);
      fade(bars, t, 0.3, 0.45);
      grow(b1, t, 0.35, 0.6);
      grow(b2, t, 0.45, 0.7);
      fade(bn1, t, 0.72, 0.88);
    },
  };
}

// ---- Scene 2: the two fixes ----
function s2(g) {
  const L = el("g", {}, g), R = el("g", {}, g);
  panel(L, 90, 118, 380, 240, C.line);
  TX(110, 148, "Fix 1: normalization", { fill: C.ink, "font-size": 16, "font-weight": "bold" }, L);
  box(L, 115, 164, 150, 50, "frozen BN", C.red, 14);
  TX(190, 232, "ImageNet stats", { fill: C.red, "font-size": 12, "text-anchor": "middle" }, L);
  arrow(272, 189, 314, 189, C.green, L);
  box(L, 320, 164, 130, 50, "GroupNorm", C.green, 14);
  TX(385, 232, "batch-free stats", { fill: C.green, "font-size": 12, "text-anchor": "middle" }, L);
  TX(110, 262, "or SyncBN across GPUs; VGG-16 with", { fill: C.dim, "font-size": 13 }, L);
  TX(110, 282, "MSRA init needs no norm change at all.", { fill: C.dim, "font-size": 13 }, L);
  TX(110, 322, "Frozen BN leaked the wrong statistics", { fill: C.amber, "font-size": 13 }, L);
  TX(110, 340, "into every from-scratch comparison.", { fill: C.amber, "font-size": 13 }, L);
  panel(R, 510, 118, 380, 240, C.line);
  TX(530, 148, "Fix 2: longer schedule", { fill: C.ink, "font-size": 16, "font-weight": "bold" }, R);
  const bar2 = el("rect", { x: 535, y: 180, width: 110, height: 30, fill: C.dim, rx: 4 }, R);
  TX(535, 172, "2x fine-tune: 180k iters", { fill: C.dim, "font-size": 13 }, R);
  const bar6 = el("rect", { x: 535, y: 240, width: 310, height: 30, fill: C.violet, rx: 4 }, R);
  TX(535, 232, "6x from scratch: 540k iters", { fill: C.violet, "font-size": 13 }, R);
  TX(838, 288, "LR /10", { fill: C.amber, "font-size": 12, "text-anchor": "end" }, R);
  TX(530, 310, "1x = 90k iters; LR 0.02 warmup, wd 1e-4,", { fill: C.dim, "font-size": 13 }, R);
  TX(530, 328, "momentum 0.9, 8 GPUs, flip-only aug.", { fill: C.dim, "font-size": 13 }, R);
  const bn2 = banner(g, "Fair comparison = GroupNorm + 3x the iterations.", "Nothing else about the recipe changes.", C.green, 440);
  return {
    update(t) {
      fade(L, t, 0, 0.2);
      fade(R, t, 0.15, 0.35);
      const f6 = ease(seg(t, 0.35, 0.75));
      bar6.setAttribute("width", String(310 * f6));
      fade(bn2, t, 0.78, 0.92);
    },
  };
}

// ---- Scene 3: learning curves ----
function mkPoly(g, pts, col, w) {
  const p = el("polyline", { fill: "none", stroke: col, "stroke-width": w || 2.5,
    "stroke-linejoin": "round", "stroke-linecap": "round", points: "" }, g);
  const lens = [0];
  let L = 0;
  for (let i = 1; i < pts.length; i++) {
    L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    lens.push(L);
  }
  return {
    set(f) {
      const target = Math.max(0.001, Math.min(1, f)) * L;
      let out = pts[0][0] + "," + pts[0][1];
      for (let i = 1; i < pts.length; i++) {
        if (lens[i] <= target) { out += " " + pts[i][0] + "," + pts[i][1]; }
        else {
          const u = (target - lens[i - 1]) / (lens[i] - lens[i - 1]);
          const x = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u;
          const y = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u;
          out += " " + x + "," + y;
          break;
        }
      }
      p.setAttribute("points", out);
    },
  };
}

function s3(g) {
  const grid = el("g", {}, g), curves = el("g", {}, g);
  const X = (x) => 140 + (x / 5.4) * 740;
  const Y = (v) => 410 - v * 6.2;
  for (let v = 0; v <= 40; v += 10) {
    el("line", { x1: 140, y1: Y(v), x2: 880, y2: Y(v), stroke: C.line, "stroke-width": 1 }, grid);
    TX(128, Y(v) + 4, String(v), { fill: C.dim, "font-size": 12, "text-anchor": "end" }, grid);
  }
  for (let x = 0; x <= 5; x++) {
    TX(X(x), 428, String(x), { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, grid);
  }
  TX(510, 116, "bbox AP: R50-FPN, GN", { fill: C.ink, "font-size": 14, "text-anchor": "middle", "font-weight": "bold" }, grid);
  TX(840, 428, "iterations (x10^5)", { fill: C.dim, "font-size": 12 }, grid);
  el("line", { x1: X(1.8), y1: Y(0), x2: X(1.8), y2: Y(43), stroke: C.amber,
    "stroke-width": 1.5, "stroke-dasharray": "5 5" }, grid);
  TX(X(1.8) + 8, Y(30), "typical 2x", { fill: C.amber, "font-size": 12 }, grid);
  TX(X(1.8) + 8, Y(30) + 16, "fine-tune ends", { fill: C.amber, "font-size": 12 }, grid);
  const greyPts = [[0,17],[0.2,26],[0.45,31.5],[0.8,34.5],[1.1,38.5],[1.35,40],[1.6,40.2],[1.8,40.3]]
    .map((p) => [X(p[0]), Y(p[1])]);
  const purPts = [[0,4],[0.3,14],[0.6,22],[0.9,28],[1.2,31.5],[1.5,33.5],[1.8,34.8],[2.4,36.5],
    [3.0,38],[3.6,39.3],[4.2,40.2],[4.6,40.6],[4.8,40.6],[4.95,41.3],[5.4,41.3]]
    .map((p) => [X(p[0]), Y(p[1])]);
  const pg = mkPoly(curves, greyPts, C.dim, 3);
  const pp = mkPoly(curves, purPts, C.violet, 3);
  const leg = el("g", {}, curves);
  el("line", { x1: 620, y1: 150, x2: 650, y2: 150, stroke: C.violet, "stroke-width": 3 }, leg);
  TX(658, 154, "random init (6x)", { fill: C.violet, "font-size": 13 }, leg);
  el("line", { x1: 620, y1: 172, x2: 650, y2: 172, stroke: C.dim, "stroke-width": 3 }, leg);
  TX(658, 176, "w/ pre-train (2x)", { fill: C.dim, "font-size": 13 }, leg);
  const endT = el("g", {}, curves);
  TX(X(5.4) - 6, Y(41.3) - 10, "41.3", { fill: C.violet, "font-size": 14, "text-anchor": "end", "font-weight": "bold" }, endT);
  TX(X(1.8) + 6, Y(40.3) - 10, "40.3", { fill: C.dim, "font-size": 14, "font-weight": "bold" }, endT);
  const bn3 = banner(g, "Pre-training wins the early race; scratch wins the finish.", "41.3 vs 40.3 AP - and the gap never stops shrinking.", C.green, 440);
  return {
    update(t) {
      fade(grid, t, 0, 0.12);
      fade(curves, t, 0.08, 0.18);
      pg.set(seg(t, 0.12, 0.5));
      pp.set(seg(t, 0.2, 0.92));
      fade(leg, t, 0.15, 0.3);
      fade(endT, t, 0.9, 1);
      fade(bn3, t, 0.92, 1);
    },
  };
}// ---- Scene 4: parity on every baseline ----
function s4(g) {
  const head = el("g", {}, g), bars = el("g", {}, g);
  TX(480, 130, "APbbox: random init vs pre-trained, best schedules", { fill: C.ink, "font-size": 16, "text-anchor": "middle", "font-weight": "bold" }, head);
  el("rect", { x: 300, y: 148, width: 14, height: 14, fill: C.violet, rx: 3 }, head);
  TX(322, 160, "random init", { fill: C.violet, "font-size": 13 }, head);
  el("rect", { x: 440, y: 148, width: 14, height: 14, fill: C.blue, rx: 3 }, head);
  TX(462, 160, "w/ pre-train", { fill: C.blue, "font-size": 13 }, head);
  const groups = [
    { cx: 150, lbl: "R50\nbaseline", a: 41.3, b: 41.1, col: C.violet },
    { cx: 380, lbl: "R50 +\ntest aug", a: 48.6, b: 48.3, col: C.violet },
    { cx: 610, lbl: "R101 +\ntest aug", a: 49.8, b: 49.5, col: C.violet },
    { cx: 830, lbl: "X152\nscratch", a: 50.9, b: null, col: C.green },
  ];
  const made = [];
  for (const gr of groups) {
    const hA = (gr.a - 38) * 13;
    const va = vbar(bars, gr.cx - (gr.b ? 40 : 0), 368, hA, gr.col, String(gr.a));
    made.push(va);
    if (gr.b !== null) {
      const vb = vbar(bars, gr.cx + 40, 368, (gr.b - 38) * 13, C.blue, String(gr.b));
      made.push(vb);
    }
    const lines = gr.lbl.split("\n");
    lines.forEach((ln, i) => TX(gr.cx, 388 + i * 15, ln, { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, bars));
  }
  const bn4 = banner(g, "Baseline, augmentation, cascade, test-time aug, and a 4x wider X152:", "the paired bars never separate. Parity everywhere.", C.green, 440);
  return {
    update(t) {
      fade(head, t, 0, 0.12);
      fade(bars, t, 0.08, 0.2);
      made.forEach((bar, i) => grow(bar, t, 0.15 + i * 0.05, 0.5 + i * 0.05));
      fade(bn4, t, 0.8, 0.94);
    },
  };
}

// ---- Scene 5: the small-data boundary ----
function s5(g) {
  const head = el("g", {}, g), bars = el("g", {}, g);
  TX(480, 130, "Shrinking COCO: bbox AP, scratch vs pre-trained", { fill: C.ink, "font-size": 16, "text-anchor": "middle", "font-weight": "bold" }, head);
  el("rect", { x: 330, y: 148, width: 14, height: 14, fill: C.violet, rx: 3 }, head);
  TX(352, 160, "scratch", { fill: C.violet, "font-size": 13 }, head);
  el("rect", { x: 450, y: 148, width: 14, height: 14, fill: C.blue, rx: 3 }, head);
  TX(472, 160, "pre-trained", { fill: C.blue, "font-size": 13 }, head);
  const groups = [
    { cx: 200, lbl: "35k images", a: 36.3, b: 36.3, tag: "TIE", tagCol: C.green },
    { cx: 480, lbl: "10k images", a: 25.9, b: 26.0, tag: "TIE", tagCol: C.green },
    { cx: 760, lbl: "1k images", a: 3.4, b: 9.9, tag: "BREAKDOWN", tagCol: C.red },
  ];
  const made = [], tags = [];
  for (const gr of groups) {
    const va = vbar(bars, gr.cx - 40, 396, gr.a * 5, C.violet, String(gr.a));
    const vb = vbar(bars, gr.cx + 40, 396, gr.b * 5, C.blue, String(gr.b));
    made.push(va, vb);
    TX(gr.cx, 416, gr.lbl, { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, bars);
    const tg = TX(gr.cx, 396 - Math.max(gr.a, gr.b) * 5 - 26, gr.tag,
      { fill: gr.tagCol, "font-size": 14, "text-anchor": "middle", "font-weight": "bold" }, bars);
    tags.push(tg);
  }
  TX(480, 434, "at 3.5k images: 9.3 vs 16.0 - the breakdown sits between 3.5k and 10k", { fill: C.amber, "font-size": 13, "text-anchor": "middle" }, bars);
  const bn5 = banner(g, "Down to 10k images, scratch still ties - it just trains longer.", "Below that, ImageNet priors genuinely pay off.", C.amber, 440);
  return {
    update(t) {
      fade(head, t, 0, 0.12);
      fade(bars, t, 0.08, 0.2);
      made.forEach((bar, i) => grow(bar, t, 0.15 + i * 0.06, 0.5 + i * 0.06));
      tags.forEach((tg, i) => fade(tg, t, 0.6 + i * 0.08, 0.72 + i * 0.08));
      fade(bn5, t, 0.82, 0.96);
    },
  };
}

// ---- Scene 6: headline ----
function s6(g) {
  const big = el("g", {}, g), stats = el("g", {}, g), fin = el("g", {}, g);
  TX(480, 180, "From scratch = pre-trained", { fill: C.ink, "font-size": 34, "text-anchor": "middle", "font-weight": "bold" }, big);
  TX(480, 216, "when normalization and schedule are fixed (COCO, 118k images)", { fill: C.dim, "font-size": 16, "text-anchor": "middle" }, big);
  panel(stats, 150, 250, 300, 120, C.line);
  TX(300, 282, "images seen", { fill: C.dim, "font-size": 14, "text-anchor": "middle" }, stats);
  TX(300, 316, "131.0M  vs  8.6M", { fill: C.ink, "font-size": 20, "text-anchor": "middle", "font-weight": "bold" }, stats);
  TX(300, 348, "pre-train+finetune / scratch", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, stats);
  panel(stats, 510, 250, 300, 120, C.line);
  TX(660, 282, "pixels seen", { fill: C.dim, "font-size": 14, "text-anchor": "middle" }, stats);
  TX(660, 316, "9.5T  vs  9.2T", { fill: C.ink, "font-size": 20, "text-anchor": "middle", "font-weight": "bold" }, stats);
  TX(660, 348, "nearly equal budgets (Fig. 2)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, stats);
  TX(480, 408, "Pre-training is a convergence accelerator and a research shortcut -", { fill: C.green, "font-size": 16, "text-anchor": "middle", "font-weight": "bold" }, fin);
  TX(480, 430, "not an accuracy bonus. Collect target-domain data instead.", { fill: C.green, "font-size": 16, "text-anchor": "middle", "font-weight": "bold" }, fin);
  const bn6 = banner(g, "The recipe that made scratch fair is now standard practice.", "He, Girshick, Dollar - ICCV 2019.", C.blue, 440);
  return {
    update(t) {
      fade(big, t, 0, 0.2);
      fade(stats, t, 0.2, 0.45);
      fade(fin, t, 0.55, 0.8);
      fade(bn6, t, 0.82, 0.96);
    },
  };
}

const STEPS = [
  {
    build: s1,
    title: "An unfair head start",
    subtitle: "Fine-tuned baselines beat from-scratch ones - or do they?",
    footer: "Scene 1: the standard comparison, COCO val2017",
    caption: "Fine-tuning from ImageNet weights finishes 2x training at 40.3 AP; random init at the same budget only reaches 36.8. Everyone read this as proof that pre-training is essential.",
  },
  {
    build: s2,
    title: "Two confounds",
    subtitle: "Frozen BatchNorm and a 2x schedule were never tuned for scratch",
    footer: "Scene 2: the two fixes",
    caption: "GroupNorm (or SyncBN) removes ImageNet's frozen BN statistics; a 6x schedule (540k iterations) gives the scratch model time to converge. VGG-16 with MSRA init shows normalization, not weights, was the issue.",
  },
  {
    build: s3,
    title: "Curves, not endpoints",
    subtitle: "R50-FPN + GN, bbox AP on val2017",
    footer: "Scene 3: the paper's central figure",
    caption: "The pre-trained curve leads early - pre-training really does speed convergence - but the scratch curve climbs after every learning-rate drop and passes 40.3 AP before 540k iterations, ending at 41.3.",
  },
  {
    build: s4,
    title: "Parity everywhere",
    subtitle: "Augmentation, cascades, test-time aug, and 4x-wide ResNeXt-152",
    footer: "Scene 4: enhanced baselines (Figure 5, Table 3)",
    caption: "R50 41.3 vs 41.1, R50 with test aug 48.6 vs 48.3, R101 49.8 vs 49.5, and a from-scratch X152 at 50.9 AP - beating the 2017 COCO winners without any pre-training.",
  },
  {
    build: s5,
    title: "Where it breaks",
    subtitle: "The boundary of the claim",
    footer: "Scene 5: dataset-size sweep (Figures 7-8)",
    caption: "With tuned hyper-parameters, scratch ties pre-training at 35k and 10k images (needing ~4x more iterations), but collapses at 3.5k (9.3 vs 16.0) and 1k (3.4 vs 9.9). PASCAL VOC never catches up either.",
  },
  {
    build: s6,
    title: "The takeaway",
    subtitle: "Rethinking the paradigm",
    footer: "Scene 6: conclusion",
    caption: "Total training pixels are nearly equal (9.5T vs 9.2T): the longer schedule spends the same budget on target-domain data instead of ImageNet. Pre-training remains useful for speed and tiny-data regimes, not for accuracy.",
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
