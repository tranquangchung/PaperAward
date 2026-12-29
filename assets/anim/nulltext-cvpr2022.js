/* Null-text inversion (CVPR 2022) - 6-scene explainer animation. */
(function () {
  'use strict';
  var STEPS = [];
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", gray: "#8b98a5"};

  function S(tag, attrs, parent) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    var el = S('text', a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function A(el, a, b) { el._fa = a; el._fb = b; return el; }
  function fadeAll(list, t) {
    for (var i = 0; i < list.length; i++) {
      var o = ease(seg(t, list[i]._fa, list[i]._fb));
      list[i].setAttribute('opacity', o);
    }
  }
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function chrome(g, title, subtitle) {
    TX(g, 40, 54, title, { fill: C.ink, 'font-size': 28, 'font-weight': 800 });
    TX(g, 40, 84, subtitle, { fill: C.sub, 'font-size': 17 });
    S('line', { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, 'stroke-width': 1 }, g);
  }
  function box(g, x, y, w, h, fill, stroke) {
    return S('rect', { x: x, y: y, width: w, height: h, rx: 8, fill: fill || '#1b2530', stroke: stroke || C.line }, g);
  }
  function arrow(g, x1, y1, x2, y2, color) {
    return S('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.gray, 'stroke-width': 2, 'marker-end': 'url(#pwaArrow)' }, g);
  }
  function defs(g) {
    var mk = S('marker', { id: 'pwaArrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, g);
    S('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: C.gray }, mk);
  }

  /* ---------- Scene 1: DDIM inversion breaks under CFG ---------- */
  step(
    "Editing a real image needs inversion to a latent z*_T. Under CFG at w = 7.5 every DDIM step's error is amplified - after T = 50 steps z*_T leaves the Gaussian.",
    "DDIM inversion at w = 7.5: per-step error compounds; z*_T is off-distribution (T = 50).",
    function (g) {
      defs(g);
      chrome(g, "Why Inversion Breaks", "Real images must be inverted before Prompt-to-Prompt edits work");
      var fades = [];
      TX(g, 60, 128, "DDIM inversion, T = 50 steps, w = 7.5", { fill: C.sub, 'font-size': 15 });
      var base = S('line', { x1: 60, y1: 210, x2: 330, y2: 210, stroke: C.line, 'stroke-width': 1, 'stroke-dasharray': '4 4' }, g);
      A(base, 0.05, 0.15); fades.push(base);
      var blab = TX(g, 60, 296, "clean trajectory (what the model expects)", { fill: C.dim, 'font-size': 12 });
      A(blab, 0.08, 0.18); fades.push(blab);
      var dots = [];
      for (var i = 0; i < 24; i++) {
        var x = 62 + i * 11;
        var y = 210 + Math.sin(i * 1.7) * i * i * 0.13;
        var d = S('circle', { cx: x, cy: y, r: 3.4, fill: i < 13 ? C.teal : C.red }, g);
        dots.push([d, i]);
        A(d, 0.05 + i * 0.012, 0.1 + i * 0.012); fades.push(d);
      }
      var zt = TX(g, 62, 170, "error amplifies each step", { fill: C.red, 'font-size': 13, 'font-weight': 700 });
      A(zt, 0.35, 0.48); fades.push(zt);
      var warn = box(g, 60, 300, 400, 96, '#231219', C.red);
      A(warn, 0.5, 0.62); fades.push(warn);
      var w1 = TX(g, 78, 328, "z*_T is no longer Gaussian-like:", { fill: C.red, 'font-size': 15, 'font-weight': 700 });
      var w2 = TX(g, 78, 352, "degenerate reconstruction + collapsed editability", { fill: C.ink, 'font-size': 14 });
      var w3 = TX(g, 78, 374, "(text edits simply stop changing the image)", { fill: C.sub, 'font-size': 14 });
      A(w1, 0.55, 0.66); A(w2, 0.58, 0.69); A(w3, 0.61, 0.72); fades.push(w1, w2, w3);

      TX(g, 520, 128, "the latent must live under this bell", { fill: C.sub, 'font-size': 15 });
      var pts = [];
      for (var px = 0; px <= 340; px += 8) {
        var gx = 530 + px;
        var gy = 400 - 150 * Math.exp(-Math.pow((px - 170) / 70, 2));
        pts.push(gx + "," + gy.toFixed(1));
      }
      var bell = S('polyline', { points: pts.join(' '), fill: 'none', stroke: C.teal, 'stroke-width': 2.5 }, g);
      A(bell, 0.2, 0.35); fades.push(bell);
      var axl = S('line', { x1: 520, y1: 400, x2: 890, y2: 400, stroke: C.line, 'stroke-width': 1 }, g);
      A(axl, 0.2, 0.32); fades.push(axl);
      var alab = TX(g, 530, 424, "z_T ~ N(0, I) - the distribution diffusion expects", { fill: C.dim, 'font-size': 13 });
      A(alab, 0.28, 0.4); fades.push(alab);
      var bad = S('circle', { cx: 850, cy: 250, r: 7, fill: C.red }, g);
      A(bad, 0.6, 0.72); fades.push(bad);
      var blab2 = TX(g, 700, 226, "z*_T at w = 7.5 lands out here", { fill: C.red, 'font-size': 14, 'font-weight': 700 });
      A(blab2, 0.65, 0.78); fades.push(blab2);
      var fix = TX(g, 430, 466, "Fix: drop the guidance scale during inversion (w = 1).", { fill: C.orange, 'font-size': 14, 'font-weight': 700 });
      A(fix, 0.75, 0.88); fades.push(fix);

      return { update: function (t) { fadeAll(fades, t); } };
    });

  /* ---------- Scene 2: the w = 1 pivot ---------- */
  step(
    "Fig. 9 sweeps w: editability peaks at w = 1. A w = 1 inversion never looks final, but it tracks the image - so keep it only as per-timestep targets.",
    "Pivotal inversion: DDIM invert at w = 1 and reuse the whole trajectory as targets.",
    function (g) {
      defs(g);
      chrome(g, "Keep Only the Pivot", "Inversion at w = 1 is inaccurate but perfectly editable");
      var fades = [];
      var ax = S('line', { x1: 90, y1: 420, x2: 480, y2: 420, stroke: C.line, 'stroke-width': 1 }, g);
      var ay = S('line', { x1: 90, y1: 420, x2: 90, y2: 150, stroke: C.line, 'stroke-width': 1 }, g);
      A(ax, 0.05, 0.15); A(ay, 0.05, 0.15); fades.push(ax, ay);
      var ylab = TX(g, 56, 290, "score", { fill: C.dim, 'font-size': 12 });
      A(ylab, 0.08, 0.18); fades.push(ylab);
      var ed = [1, 0.72, 0.48, 0.3, 0.18, 0.1, 0.06, 0.04];
      var ps = [0.22, 0.42, 0.58, 0.7, 0.8, 0.88, 0.93, 0.96];
      var ePts = [], pPts = [];
      for (var i = 0; i < 8; i++) {
        var x = 100 + i * 50;
        ePts.push(x + "," + (415 - ed[i] * 250));
        pPts.push(x + "," + (415 - ps[i] * 250));
        var wl = TX(g, x, 440, String(i + 1), { 'text-anchor': 'middle', fill: C.dim, 'font-size': 12 });
        A(wl, 0.1 + i * 0.02, 0.16 + i * 0.02); fades.push(wl);
      }
      var eLine = S('polyline', { points: ePts.join(' '), fill: 'none', stroke: C.teal, 'stroke-width': 3 }, g);
      var pLine = S('polyline', { points: pPts.join(' '), fill: 'none', stroke: C.orange, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, g);
      A(eLine, 0.2, 0.36); A(pLine, 0.28, 0.44); fades.push(eLine, pLine);
      var el1 = TX(g, 112, 172, "editability", { fill: C.teal, 'font-size': 14, 'font-weight': 700 });
      var el2 = TX(g, 380, 200, "PSNR", { fill: C.orange, 'font-size': 14, 'font-weight': 700 });
      A(el1, 0.3, 0.42); A(el2, 0.34, 0.46); fades.push(el1, el2);
      var dot = S('circle', { cx: 100, cy: 165, r: 6, fill: C.teal }, g);
      A(dot, 0.4, 0.5); fades.push(dot);
      var dlab = TX(g, 114, 146, "w = 1: best editability", { fill: C.teal, 'font-size': 13, 'font-weight': 700 });
      A(dlab, 0.44, 0.56); fades.push(dlab);
      var vx = S('line', { x1: 465, y1: 420, x2: 465, y2: 160, stroke: C.red, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, g);
      A(vx, 0.46, 0.56); fades.push(vx);
      var vlab = TX(g, 380, 128, "w = 7.5", { fill: C.red, 'font-size': 13, 'font-weight': 700 });
      A(vlab, 0.5, 0.6); fades.push(vlab);
      var xlab = TX(g, 240, 462, "guidance scale w (Fig. 9)", { fill: C.dim, 'font-size': 13 });
      A(xlab, 0.15, 0.25); fades.push(xlab);

      var pb = box(g, 530, 150, 390, 150, '#101a16', C.teal);
      A(pb, 0.5, 0.62); fades.push(pb);
      var p1 = TX(g, 548, 180, "Pivotal inversion", { fill: C.teal, 'font-size': 16, 'font-weight': 800 });
      var p2 = TX(g, 548, 208, "Run plain DDIM inversion at w = 1 and keep", { fill: C.ink, 'font-size': 14 });
      var p3 = TX(g, 548, 230, "the entire trajectory z*_t for every t.", { fill: C.ink, 'font-size': 14 });
      var p4 = TX(g, 548, 258, "Its final latent is not the answer - the per-step", { fill: C.sub, 'font-size': 13 });
      var p5 = TX(g, 548, 278, "targets are what restore editability.", { fill: C.sub, 'font-size': 13 });
      A(p1, 0.55, 0.66); A(p2, 0.58, 0.69); A(p3, 0.6, 0.71); A(p4, 0.64, 0.75); A(p5, 0.66, 0.77);
      fades.push(p1, p2, p3, p4, p5);
      var nb = TX(g, 530, 340, "No pivot (DDIM at w = 7.5): worse than the", { fill: C.sub, 'font-size': 14 });
      var nb2 = TX(g, 530, 362, "baseline - Fig. 4 ablation, 100 COCO pairs.", { fill: C.sub, 'font-size': 14 });
      A(nb, 0.7, 0.82); A(nb2, 0.73, 0.85); fades.push(nb, nb2);

      return { update: function (t) { fadeAll(fades, t); } };
    });

  /* ---------- Scene 3: Algorithm 1, per-timestep null-text ---------- */
  step(
    "Algorithm 1: for each timestamp t = T..1, take N = 10 Adam steps (lr 0.01, stop at 1e-5) on the null-text embedding only, so the w = 7.5 guided step lands on the pivot.",
    "Per t: 10 Adam steps on ∅ alone; θ and caption frozen; ∅ warm-started from the next t.",
    function (g) {
      defs(g);
      chrome(g, "Optimize One Invisible Word", "Null-text optimization - the only trained quantity");
      var fades = [];
      TX(g, 60, 128, "sweep t = T, T-1, ..., 1  (T = 50)", { fill: C.sub, 'font-size': 15 });
      var tl = S('line', { x1: 840, y1: 160, x2: 90, y2: 160, stroke: C.blue, 'stroke-width': 2 }, g);
      A(tl, 0.05, 0.15); fades.push(tl);
      var tA = arrow(g, 100, 160, 70, 160, C.blue); A(tA, 0.05, 0.15); fades.push(tA);
      var t1 = TX(g, 120, 188, "t = 1", { fill: C.blue, 'font-size': 13, 'font-weight': 700 });
      var t2 = TX(g, 820, 188, "t = T", { fill: C.blue, 'font-size': 13, 'font-weight': 700 });
      A(t1, 0.1, 0.2); A(t2, 0.1, 0.2); fades.push(t1, t2);

      var eqb = box(g, 60, 210, 560, 108, '#141c25');
      A(eqb, 0.18, 0.3); fades.push(eqb);
      var e1 = TX(g, 78, 240, "at each t, optimize ∅_t to minimize:", { fill: C.ink, 'font-size': 15 });
      var e2 = TX(g, 78, 270, "| ε_guided(z_t, w=7.5, C, ∅) − ε_pivot(z_t) |^2", { fill: C.teal, 'font-size': 18, 'font-weight': 800 });
      var e3 = TX(g, 78, 298, "guided step must land exactly on the w = 1 pivot", { fill: C.sub, 'font-size': 13 });
      A(e1, 0.22, 0.33); A(e2, 0.26, 0.37); A(e3, 0.3, 0.4); fades.push(e1, e2, e3);

      var hb = box(g, 640, 210, 280, 108, '#141c25');
      A(hb, 0.24, 0.36); fades.push(hb);
      var h1 = TX(g, 658, 234, "N = 10 iterations", { fill: C.ink, 'font-size': 15, 'font-weight': 700 });
      var h2 = TX(g, 658, 256, "Adam, lr = 0.01", { fill: C.ink, 'font-size': 15, 'font-weight': 700 });
      var h3 = TX(g, 658, 278, "early stop at 1e-5", { fill: C.ink, 'font-size': 15, 'font-weight': 700 });
      var h4 = TX(g, 658, 302, "warm start: ∅_t-1 <- ∅_t", { fill: C.orange, 'font-size': 14, 'font-weight': 700 });
      A(h1, 0.28, 0.39); A(h2, 0.31, 0.42); A(h3, 0.34, 0.45); A(h4, 0.4, 0.5);
      fades.push(h1, h2, h3, h4);
      var wa = arrow(g, 640, 160, 640, 206, C.orange); A(wa, 0.42, 0.52); fades.push(wa);

      var fb = box(g, 60, 344, 860, 92, '#101a16', C.teal);
      A(fb, 0.52, 0.64); fades.push(fb);
      var f1 = TX(g, 80, 374, "Frozen throughout:", { fill: C.teal, 'font-size': 15, 'font-weight': 800 });
      var f2 = TX(g, 80, 400, "U-Net weights θ  +  conditional caption embedding C (ψ of the text prompt)", { fill: C.ink, 'font-size': 15 });
      var f3 = TX(g, 80, 424, "Only ∅ moves: the 77-token null embedding (start + 75 padding + end tokens).", { fill: C.sub, 'font-size': 14 });
      A(f1, 0.56, 0.67); A(f2, 0.6, 0.71); A(f3, 0.64, 0.75); fades.push(f1, f2, f3);

      var sum = TX(g, 60, 470, "Early stopping cuts the worst case: ~250 iterations total, ~1 minute on an A100.", { fill: C.dim, 'font-size': 14 });
      A(sum, 0.75, 0.88); fades.push(sum);

      return { update: function (t) { fadeAll(fades, t); } };
    });

  /* ---------- Scene 4: per-timestep vs global null-text ---------- */
  step(
    "Fig. 4 ablation on 100 COCO pairs: per-timestep ∅ converges in ~250 iterations (~1 min on an A100); one global ∅ needs ~7500 steps (~30 min) - and no pivot is worse still.",
    "Fig. 4: per-t ~250 iters (~1 min) vs global ~7500 steps (~30 min) vs no-pivot below baseline.",
    function (g) {
      defs(g);
      chrome(g, "Per-Timestep Beats Global", "Where the optimization budget goes");
      var fades = [];
      TX(g, 80, 130, "iterations to converge (log-ish view, Fig. 4)", { fill: C.sub, 'font-size': 15 });
      var rows = [
        ["per-timestep ∅ (ours)", 250, C.teal, "~250 iters ~1 min"],
        ["global ∅ (all t share one)", 7500, C.orange, "~7500 steps ~30 min"],
        ["no pivot (DDIM baseline ref)", 0, C.red, "worse than plain DDIM"]
      ];
      for (var i = 0; i < 3; i++) {
        var y = 160 + i * 76;
        var lab = TX(g, 80, y + 24, rows[i][0], { fill: C.ink, 'font-size': 15, 'font-weight': 700 });
        A(lab, 0.08 + i * 0.08, 0.18 + i * 0.08); fades.push(lab);
        var track = box(g, 80, y + 36, 420, 26, '#16202b');
        A(track, 0.1 + i * 0.08, 0.2 + i * 0.08); fades.push(track);
        var w = rows[i][1] === 0 ? 0 : Math.max(20, 420 * Math.pow(rows[i][1] / 7500, 0.45));
        var bar = S('rect', { x: 80, y: y + 36, width: w, height: 26, rx: 6, fill: rows[i][2] }, g);
        A(bar, 0.14 + i * 0.08, 0.3 + i * 0.08); fades.push(bar);
        var val = TX(g, 516, y + 55, rows[i][3], { fill: rows[i][2], 'font-size': 14, 'font-weight': 700 });
        A(val, 0.2 + i * 0.08, 0.32 + i * 0.08); fades.push(val);
      }
      var nb = box(g, 80, 400, 560, 66, '#231219', C.red);
      A(nb, 0.45, 0.58); fades.push(nb);
      var n1 = TX(g, 98, 426, "No pivot: the guided trajectory drifts off the", { fill: C.red, 'font-size': 14, 'font-weight': 700 });
      var n2 = TX(g, 98, 448, "image and ends below the DDIM inversion baseline.", { fill: C.red, 'font-size': 14, 'font-weight': 700 });
      A(n1, 0.5, 0.6); A(n2, 0.53, 0.63); fades.push(n1, n2);

      var side = box(g, 680, 150, 240, 200, '#141c25');
      A(side, 0.55, 0.66); fades.push(side);
      var s1 = TX(g, 698, 180, "Why per-t wins:", { fill: C.blue, 'font-size': 15, 'font-weight': 800 });
      var s2 = TX(g, 698, 208, "each ∅_t faces a much", { fill: C.sub, 'font-size': 13 });
      var s3 = TX(g, 698, 228, "simpler local job;", { fill: C.sub, 'font-size': 13 });
      var s4 = TX(g, 698, 254, "warm start makes the", { fill: C.sub, 'font-size': 13 });
      var s5 = TX(g, 698, 274, "next t nearly ready.", { fill: C.sub, 'font-size': 13 });
      var s6 = TX(g, 698, 306, "Textual inversion, by", { fill: C.dim, 'font-size': 13 });
      var s7 = TX(g, 698, 326, "contrast: slow + worse maps.", { fill: C.dim, 'font-size': 13 });
      A(s1, 0.6, 0.7); A(s2, 0.63, 0.73); A(s3, 0.65, 0.75); A(s4, 0.67, 0.77); A(s5, 0.69, 0.79); A(s6, 0.72, 0.82); A(s7, 0.74, 0.84);
      fades.push(s1, s2, s3, s4, s5, s6, s7);

      var note = TX(g, 80, 486, "A100 timings from the paper; 100 COCO val pairs per curve.", { fill: C.dim, 'font-size': 13 });
      A(note, 0.8, 0.9); fades.push(note);

      return { update: function (t) { fadeAll(fades, t); } };
    });

  /* ---------- Scene 5: one inversion, many edits ---------- */
  step(
    "The ~1-minute inversion is reusable: every Prompt-to-Prompt edit costs ~10 s from the same z*_T, while Imagic re-optimizes for ~5 min per edit.",
    "Table 2: Ours ~1 min invert + ~10 s per edit, multi-edit yes; Imagic ~5 min per edit.",
    function (g) {
      defs(g);
      chrome(g, "One Inversion, Many Edits", "Cost model from Table 2 - the latent is edit-ready");
      var fades = [];
      var inv = box(g, 60, 150, 280, 70, '#101a16', C.teal);
      A(inv, 0.05, 0.16); fades.push(inv);
      var i1 = TX(g, 80, 178, "Invert the real image once", { fill: C.teal, 'font-size': 15, 'font-weight': 800 });
      var i2 = TX(g, 80, 202, "~1 min on an A100 (T = 50)", { fill: C.sub, 'font-size': 13 });
      A(i1, 0.09, 0.19); A(i2, 0.12, 0.22); fades.push(i1, i2);
      var ar1 = arrow(g, 200, 220, 200, 250, C.teal);
      A(ar1, 0.18, 0.28); fades.push(ar1);
      var zt = box(g, 95, 250, 210, 62, '#141c25');
      A(zt, 0.24, 0.34); fades.push(zt);
      var z1 = TX(g, 200, 276, "z*_T  (64x64x4)", { fill: C.blue, 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle' });
      var z2 = TX(g, 200, 298, "saved once", { fill: C.dim, 'font-size': 12, 'text-anchor': 'middle' });
      A(z1, 0.28, 0.38); A(z2, 0.31, 0.41); fades.push(z1, z2);

      var prompts = ["'a dog with sunglasses'", "'at the beach at sunset'", "'in an oil painting style'"];
      for (var i = 0; i < 3; i++) {
        var y = 160 + i * 78;
        var fa = arrow(g, 305, 270, 386, y + 24, C.dim);
        A(fa, 0.34 + i * 0.06, 0.42 + i * 0.06); fades.push(fa);
        var e = box(g, 390, y, 280, 48, '#141c25');
        A(e, 0.36 + i * 0.06, 0.44 + i * 0.06); fades.push(e);
        var e1 = TX(g, 406, y + 21, prompts[i], { fill: C.ink, 'font-size': 13, 'font-weight': 700 });
        var e2 = TX(g, 406, y + 39, "Prompt-to-Prompt edit", { fill: C.dim, 'font-size': 11 });
        var e3 = TX(g, 600, y + 30, "~10 s", { fill: C.teal, 'font-size': 14, 'font-weight': 700 });
        A(e1, 0.39 + i * 0.06, 0.47 + i * 0.06); A(e2, 0.41 + i * 0.06, 0.49 + i * 0.06); A(e3, 0.42 + i * 0.06, 0.5 + i * 0.06);
        fades.push(e1, e2, e3);
      }

      var tb = box(g, 695, 150, 215, 250, '#101a16');
      A(tb, 0.5, 0.6); fades.push(tb);
      var t0 = TX(g, 711, 178, "Table 2, time per edit", { fill: C.blue, 'font-size': 14, 'font-weight': 800 });
      A(t0, 0.53, 0.63); fades.push(t0);
      var cmp = [
        ["Ours", "~10 s", C.teal],
        ["SDEdit", "10 s*", C.sub],
        ["Imagic", "~5 min", C.red],
        ["Text2LIVE", "~9 min", C.red]
      ];
      for (var j = 0; j < 4; j++) {
        var cy = 210 + j * 44;
        var r1 = TX(g, 711, cy, cmp[j][0], { fill: cmp[j][2], 'font-size': 14, 'font-weight': 700 });
        var r2 = TX(g, 828, cy, cmp[j][1], { fill: cmp[j][2], 'font-size': 14, 'font-weight': 700 });
        A(r1, 0.57 + j * 0.05, 0.65 + j * 0.05); A(r2, 0.6 + j * 0.05, 0.68 + j * 0.05);
        fades.push(r1, r2);
      }
      var note = TX(g, 711, 386, "* re-noising loses identity", { fill: C.dim, 'font-size': 11 });
      A(note, 0.75, 0.85); fades.push(note);

      var multi = TX(g, 60, 470, "One inversion unlocks many edits - no per-prompt re-optimization.", { fill: C.sub, 'font-size': 15, 'font-weight': 700 });
      A(multi, 0.82, 0.92); fades.push(multi);

      return { update: function (t) { fadeAll(fades, t); } };
    });

  /* ---------- Scene 6: headline ---------- */
  step(
    "In a 50-participant study on 48 images, 65.1% of best-edit votes went to null-text inversion - over three times the runner-up.",
    "CVPR 2022 - Mokady, Hertz, Aberman, Pritch, Cohen-Or - arXiv 2211.09794",
    function (g) {
      defs(g);
      chrome(g, "Real-Image Editing, Solved", "Null-text inversion: the first text-guided edits of real images");
      var fades = [];
      TX(g, 80, 136, "Best-edit votes (Table 1, 50 participants, 48 images)", { fill: C.sub, 'font-size': 15 });
      var rows = [
        ["Ours (null-text inv.)", 65.1, C.teal],
        ["Text2LIVE", 16.6, C.gray],
        ["SDEdit", 14.5, C.gray],
        ["VQGAN+CLIP", 3.8, C.gray]
      ];
      for (var i = 0; i < 4; i++) {
        var y = 170 + i * 62;
        var lab = TX(g, 80, y + 22, rows[i][0], { fill: rows[i][2], 'font-size': 15, 'font-weight': 700 });
        A(lab, 0.08 + i * 0.1, 0.18 + i * 0.1); fades.push(lab);
        var track = box(g, 320, y, 480, 30, '#16202b');
        A(track, 0.1 + i * 0.1, 0.2 + i * 0.1); fades.push(track);
        var bar = S('rect', { x: 320, y: y, width: 480 * rows[i][1] / 70, height: 30, rx: 6, fill: rows[i][2] }, g);
        A(bar, 0.14 + i * 0.1, 0.28 + i * 0.1); fades.push(bar);
        var val = TX(g, 336 + 480 * rows[i][1] / 70, y + 22, rows[i][1] + "%", { fill: rows[i][2], 'font-size': 15, 'font-weight': 800 });
        A(val, 0.2 + i * 0.1, 0.32 + i * 0.1); fades.push(val);
      }
      var tag = box(g, 80, 432, 800, 58, '#101a16', C.teal);
      A(tag, 0.55, 0.68); fades.push(tag);
      var t1 = TX(g, 480, 458, "~1 min inversion   |   ~10 s per edit   |   one z*_T, many edits", { fill: C.teal, 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle' });
      var t2 = TX(g, 480, 480, "real images + free-form prompts + preserved identity", { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle' });
      A(t1, 0.6, 0.72); A(t2, 0.66, 0.78); fades.push(t1, t2);

      return { update: function (t) { fadeAll(fades, t); } };
    });

  function mount(el) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    svg.style.background = C.bg;
    svg.style.display = "block";
    var cap = document.createElement("div");
    cap.style.cssText = "font-size:16px;color:" + C.ink + ";margin-top:10px;min-height:44px;";
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:10px;margin-top:10px;";
    var btnCss = "min-width:44px;min-height:44px;border:none;border-radius:8px;font-size:15px;font-weight:700;cursor:pointer;";
    var prev = document.createElement("button");
    prev.textContent = "Prev";
    prev.style.cssText = btnCss + "background:#3b82f6;color:#ffffff;";
    var play = document.createElement("button");
    play.textContent = "Play";
    play.style.cssText = btnCss + "background:#2dd4bf;color:#04231c;";
    var next = document.createElement("button");
    next.textContent = "Next";
    next.style.cssText = btnCss + "background:#3b82f6;color:#ffffff;";
    ctl.appendChild(prev); ctl.appendChild(play); ctl.appendChild(next);
    el.appendChild(svg); el.appendChild(cap); el.appendChild(ctl);

    var DUR = 2600, HOLD = 500;
    var idx = 0, t = 0, playing = false, raf = 0, last = 0, holdUntil = 0;
    var params = new URLSearchParams(window.location.search);
    var sp = parseInt(params.get("step"), 10);
    if (!isNaN(sp) && sp >= 0 && sp < STEPS.length) { idx = sp; t = 1; }
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) t = 1;

    var cur = null;
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      cur = STEPS[idx].build(svg);
      var ft = S('text', { x: 40, y: 522, fill: C.dim, 'font-size': 16 }, svg);
      ft.textContent = STEPS[idx].footer;
      cap.textContent = STEPS[idx].caption;
      if (cur && cur.update) cur.update(t);
      play.textContent = playing ? "Pause" : "Play";
    }
    function tick(now) {
      if (!last) last = now;
      var dt = now - last; last = now;
      if (playing) {
        if (holdUntil) {
          if (now >= holdUntil) {
            holdUntil = 0;
            if (idx < STEPS.length - 1) { idx++; t = 0; playing = true; draw(); }
            else { playing = false; draw(); }
          }
        } else {
          t += dt / DUR;
          if (t >= 1) { t = 1; holdUntil = now + HOLD; }
          if (cur && cur.update) cur.update(t);
          if (t >= 1 && !holdUntil) play.textContent = "Play";
        }
      }
      raf = requestAnimationFrame(tick);
    }
    function go(i) {
      idx = (i + STEPS.length) % STEPS.length;
      t = reduced ? 1 : 0;
      holdUntil = 0;
      draw();
    }
    function onPrev() { go(idx - 1); }
    function onNext() { go(idx + 1); }
    function onPlay() {
      if (playing) { playing = false; holdUntil = 0; play.textContent = "Play"; return; }
      if (t >= 1) t = 0;
      playing = true; last = 0;
      play.textContent = "Pause";
    }
    prev.addEventListener("click", onPrev);
    next.addEventListener("click", onNext);
    play.addEventListener("click", onPlay);
    draw();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      prev.removeEventListener("click", onPrev);
      next.removeEventListener("click", onNext);
      play.removeEventListener("click", onPlay);
    };
  }
  window.PaperAnim = { mount: mount };
})();