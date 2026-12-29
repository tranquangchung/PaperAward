/* MVSNet (ECCV 2018) - 6-scene explainer animation. */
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

  /* ---------- Scene 1: the task and the pipeline ---------- */
  step(
    "MVSNet replaces hand-engineered dense matching with one network: calibrated photos go through a shared 2D CNN, homography warping builds a cost volume, a 3D CNN regularizes it, and soft argmin reads out a dense, metric-depth point cloud.",
    "Unstructured multi-view stereo: any number of views, end-to-end trainable, 0.462 mm overall error on DTU.",
    function (g) {
      defs(g);
      chrome(g, "Depth From Many Photos, End to End", "Multi-view stereo: recover 3D structure from N calibrated images");
      var fades = [];
      var items = [
        [40, "N calibrated", "images", "from SfM", C.blue],
        [220, "Shared 2D CNN", "8 layers,", "32 ch features", C.teal],
        [400, "Homography", "warp onto", "depth planes", C.orange],
        [580, "3D CNN +", "softmax:", "probability", "volume", C.red],
        [760, "Soft argmin", "+ refine", "-> point cloud", C.teal]
      ];
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var b = box(g, it[0], 140, 160, 110, '#1b2530', it[4]);
        var t1 = TX(g, it[0] + 80, 178, it[1], { 'text-anchor': 'middle', fill: C.ink, 'font-size': 15, 'font-weight': 700 });
        var t2 = TX(g, it[0] + 80, 200, it[2], { 'text-anchor': 'middle', fill: C.sub, 'font-size': 14 });
        var t3 = TX(g, it[0] + 80, 220, it[3] || "", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 14 });
        var fa = 0.05 + i * 0.12;
        A(b, fa, fa + 0.08); A(t1, fa + 0.02, fa + 0.1); A(t2, fa + 0.02, fa + 0.1); A(t3, fa + 0.02, fa + 0.1);
        fades.push(b, t1, t2, t3);
        if (i < 4) {
          var ar = arrow(g, it[0] + 160, 195, it[0] + 180, 195, C.gray);
          A(ar, fa + 0.06, fa + 0.12); fades.push(ar);
        }
      }
      var cam = box(g, 120, 310, 330, 120, '#131a22', C.line);
      var c1 = TX(g, 285, 338, "Before MVSNet", { 'text-anchor': 'middle', fill: C.dim, 'font-size': 14, 'font-weight': 700 });
      var c2 = TX(g, 285, 362, "hand-crafted matching costs,", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var c3 = TX(g, 285, 382, "multi-stage pipelines: Gipuma,", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var c4 = TX(g, 285, 402, "COLMAP, SurfaceNet", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var mvs = box(g, 510, 310, 330, 120, '#131a22', C.teal);
      var m1 = TX(g, 675, 338, "With MVSNet", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 14, 'font-weight': 700 });
      var m2 = TX(g, 675, 362, "one differentiable network,", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 13 });
      var m3 = TX(g, 675, 382, "any number of views (3 train,", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 13 });
      var m4 = TX(g, 675, 402, "5 test), ~230 s per scan", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 13 });
      A(cam, 0.68, 0.78); A(c1, 0.7, 0.8); A(c2, 0.7, 0.8); A(c3, 0.72, 0.82); A(c4, 0.72, 0.82);
      A(mvs, 0.76, 0.86); A(m1, 0.78, 0.88); A(m2, 0.78, 0.88); A(m3, 0.8, 0.9); A(m4, 0.8, 0.9);
      fades.push(cam, c1, c2, c3, c4, mvs, m1, m2, m3, m4);
      return { update: function (t) { fadeAll(fades, t); } };
    });

  /* ---------- Scene 2: homography warping (Eq. 1) ---------- */
  step(
    "For every depth hypothesis d, the homography H_i(d) (Eq. 1) maps source view i onto the reference camera's fronto-parallel plane at depth d. Bilinear sampling of the feature maps is differentiable, so gradients flow back through the geometry.",
    "Eq. 1: H_i(d) = K_i R_i (I - (t_1 - t_i) n_1^T / d) R_1^T K_1^T — one warp per view, per depth.",
    function (g) {
      defs(g);
      chrome(g, "Warp Every View Onto a Depth Plane", "Plane sweeping in the reference camera frustum: one fronto-parallel plane per depth hypothesis");
      var fades = [];
      var ref = box(g, 60, 130, 200, 130, '#1b2530', C.blue);
      var r1 = TX(g, 160, 165, "reference view", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 15, 'font-weight': 700 });
      var r2 = TX(g, 160, 188, "camera 1", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var r3 = TX(g, 160, 210, "(K_1, R_1, t_1)", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      A(ref, 0.03, 0.1); A(r1, 0.05, 0.12); A(r2, 0.05, 0.12); A(r3, 0.05, 0.12);
      fades.push(ref, r1, r2, r3);
      var srcs = [["view 2", C.teal], ["view 3", C.teal], ["view N", C.teal]];
      for (var i = 0; i < 3; i++) {
        var y = 290 + i * 55;
        var sb = box(g, 60, y, 200, 42, '#131a22', srcs[i][1]);
        var st = TX(g, 160, y + 27, srcs[i][0] + "  (K_i, R_i, t_i)", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
        var wa = arrow(g, 260, y + 21, 380, 210 + i * 8, srcs[i][1]);
        var fa = 0.12 + i * 0.06;
        A(sb, fa, fa + 0.07); A(st, fa, fa + 0.07); A(wa, fa + 0.03, fa + 0.1);
        fades.push(sb, st, wa);
      }
      var eqb = box(g, 400, 120, 500, 96, '#131a22', C.orange);
      var e1 = TX(g, 650, 150, "H_i(d) = K_i R_i ( I - (t_1 - t_i) n_1^T / d ) R_1^T K_1^T", { 'text-anchor': 'middle', fill: C.orange, 'font-size': 15, 'font-weight': 700 });
      var e2 = TX(g, 650, 176, "source i -> reference plane at depth hypothesis d", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var e3 = TX(g, 650, 196, "n_1 = reference principal axis; reference warp = identity", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      A(eqb, 0.06, 0.14); A(e1, 0.1, 0.18); A(e2, 0.12, 0.2); A(e3, 0.12, 0.2);
      fades.push(eqb, e1, e2, e3);
      var planes = [];
      for (var k = 0; k < 4; k++) {
        var px = 470 + k * 90, py = 260, ph = 180;
        var pl = S('polygon', { points: (px) + "," + py + " " + (px + 70) + "," + (py - 14) + " " + (px + 70) + "," + (py + ph - 14) + " " + (px) + "," + (py + ph), fill: '#16202b', stroke: k === 1 ? C.teal : C.line, 'stroke-width': k === 1 ? 2 : 1 }, g);
        var lb = TX(g, px + 35, py + ph + 24, "d = d_" + (k + 1), { 'text-anchor': 'middle', fill: k === 1 ? C.teal : C.dim, 'font-size': 13, 'font-weight': k === 1 ? 700 : 400 });
        var pa = 0.3 + k * 0.08;
        A(pl, pa, pa + 0.08); A(lb, pa, pa + 0.08);
        planes.push(pl, lb); fades.push(pl, lb);
      }
      var sweep = TX(g, 650, 486, "256 uniform hypotheses, DTU: 425-935 mm at 2 mm steps", { 'text-anchor': 'middle', fill: C.orange, 'font-size': 14, 'font-weight': 700 });
      A(sweep, 0.68, 0.78); fades.push(sweep);
      var note = TX(g, 650, 240, "differentiable bilinear sampling", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 13, 'font-weight': 700 });
      A(note, 0.55, 0.65); fades.push(note);
      return { update: function (t) { fadeAll(fades, t); } };
    });

  /* ---------- Scene 3: variance cost volume (Eq. 2) ---------- */
  step(
    "All warped feature volumes are averaged element-wise; the variance across views (Eq. 2) is the matching cost. Views agree on the true surface, so cost there is low. Because it treats all N views symmetrically, no reference view is privileged.",
    "Eq. 2: C = sum_i (V_i - mean V)^2 / N — variance cost; train on 3 views, test on 5.",
    function (g) {
      defs(g);
      chrome(g, "Agreeing Views Mean Low Cost", "Variance cost volume: one 2D slice per depth, one 3D volume per scene");
      var fades = [];
      var rows = [
        ["view 1 features", C.teal, [3, 2, 2, 3, 4]],
        ["view 2 features", C.blue, [3, 3, 2, 3, 3]],
        ["view 3 features", C.orange, [2, 3, 2, 2, 4]]
      ];
      for (var i = 0; i < 3; i++) {
        var y = 130 + i * 52;
        var lb = TX(g, 40, y + 22, rows[i][0], { fill: rows[i][2] ? C.sub : C.sub, 'font-size': 14 });
        A(lb, 0.04 + i * 0.04, 0.1 + i * 0.04); fades.push(lb);
        for (var j = 0; j < 5; j++) {
          var v = rows[i][2][j];
          var cell = box(g, 190 + j * 74, y, 62, 34, v === 3 ? '#123528' : '#1b2530', v === 3 ? C.teal : C.line);
          var vt = TX(g, 221 + j * 74, y + 22, String(v), { 'text-anchor': 'middle', fill: v === 3 ? C.teal : C.gray, 'font-size': 14, 'font-weight': 700 });
          var fa = 0.06 + i * 0.05 + j * 0.01;
          A(cell, fa, fa + 0.06); A(vt, fa, fa + 0.06); fades.push(cell, vt);
        }
      }
      var lb2 = TX(g, 40, 312, "variance", { fill: C.ink, 'font-size': 14, 'font-weight': 700 });
      A(lb2, 0.28, 0.34); fades.push(lb2);
      var varCells = [0.1, 0.3, 0.0, 0.1, 0.9];
      for (var k = 0; k < 5; k++) {
        var cv = varCells[k];
        var ok = cv < 0.2;
        var c2 = box(g, 190 + k * 74, 290, 62, 34, ok ? '#123528' : '#3a1622', ok ? C.teal : C.red);
        var c2t = TX(g, 221 + k * 74, 312, cv === 0 ? "0" : cv.toFixed(1), { 'text-anchor': 'middle', fill: ok ? C.teal : C.red, 'font-size': 14, 'font-weight': 700 });
        var fa2 = 0.3 + k * 0.04;
        A(c2, fa2, fa2 + 0.06); A(c2t, fa2, fa2 + 0.06); fades.push(c2, c2t);
      }
      var m1 = TX(g, 650, 170, "C = sum_i (V_i - V_mean)^2 / N", { fill: C.ink, 'font-size': 16, 'font-weight': 700 });
      var m2 = TX(g, 650, 200, "element-wise over feature channels;", { fill: C.sub, 'font-size': 13 });
      var m3 = TX(g, 650, 220, "small variance = views agree = surface", { fill: C.sub, 'font-size': 13 });
      var m4 = TX(g, 650, 250, "symmetric in N: any number of views", { fill: C.teal, 'font-size': 14, 'font-weight': 700 });
      A(m1, 0.1, 0.18); A(m2, 0.14, 0.22); A(m3, 0.14, 0.22); A(m4, 0.5, 0.58);
      fades.push(m1, m2, m3, m4);
      var vol = box(g, 560, 300, 320, 120, '#131a22', C.blue);
      var v1 = TX(g, 720, 330, "stack over 256 depth hypotheses", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 14, 'font-weight': 700 });
      var v2 = TX(g, 720, 354, "-> cost volume on the reference", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var v3 = TX(g, 720, 374, "camera frustum, 1/4 resolution", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var v4 = TX(g, 720, 400, "ablation: variance beats the mean cost", { 'text-anchor': 'middle', fill: C.orange, 'font-size': 13, 'font-weight': 700 });
      A(vol, 0.55, 0.64); A(v1, 0.58, 0.66); A(v2, 0.58, 0.66); A(v3, 0.6, 0.68); A(v4, 0.66, 0.74);
      fades.push(vol, v1, v2, v3, v4);
      var reg = box(g, 60, 360, 420, 100, '#131a22', C.line);
      var rg1 = TX(g, 270, 390, "raw costs are noisy -> 4-scale 3D CNN", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 14, 'font-weight': 700 });
      var rg2 = TX(g, 270, 414, "3D U-Net style, 32->8 channels after first conv,", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var rg3 = TX(g, 270, 434, "2 convs per scale; softmax along depth", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      A(reg, 0.74, 0.82); A(rg1, 0.76, 0.84); A(rg2, 0.78, 0.86); A(rg3, 0.78, 0.86);
      fades.push(reg, rg1, rg2, rg3);
      return { update: function (t) { fadeAll(fades, t); } };
    });

  /* ---------- Scene 4: soft argmin + probability map (Eq. 3, Fig. 2) ---------- */
  step(
    "The softmax over depth is read out by soft argmin: the expected depth D = sum d * P(d). On inlier pixels the distribution is a sharp peak; on outliers it is scattered. The probability map - the summed mass of the 4 nearest hypotheses - flags and drops unreliable pixels below 0.8.",
    "Eq. 3: D = sum_d d x P(d); probability map = 4 nearest hypotheses; drop pixels with prob < 0.8.",
    function (g) {
      defs(g);
      chrome(g, "Read Out Depth, and Know When to Doubt It", "Soft argmin over the depth softmax + probability-map filtering");
      var fades = [];
      /* left: inlier distribution - sharp peak */
      var g1 = box(g, 50, 120, 270, 190, '#131a22', C.line);
      var t1 = TX(g, 185, 148, "inlier pixel", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 14, 'font-weight': 700 });
      var ax1 = S('line', { x1: 80, y1: 280, x2: 295, y2: 280, stroke: C.dim, 'stroke-width': 1.5 }, g);
      var pk1 = S('polygon', { points: "80,280 105,272 130,240 155,180 180,165 205,178 230,225 255,262 295,280", fill: 'rgba(45,212,167,0.25)', stroke: C.teal, 'stroke-width': 2 }, g);
      var pl1 = TX(g, 185, 300, "sharp peak at the true depth", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      /* right: outlier - scattered */
      var g2 = box(g, 350, 120, 270, 190, '#131a22', C.line);
      var t2 = TX(g, 485, 148, "outlier pixel", { 'text-anchor': 'middle', fill: C.red, 'font-size': 14, 'font-weight': 700 });
      var ax2 = S('line', { x1: 380, y1: 280, x2: 595, y2: 280, stroke: C.dim, 'stroke-width': 1.5 }, g);
      var pk2 = S('polyline', { points: "380,280 400,265 415,278 430,240 445,272 460,255 480,279 500,230 515,270 535,278 555,250 570,275 595,280", fill: 'none', stroke: C.red, 'stroke-width': 2 }, g);
      var pl2 = TX(g, 485, 300, "scattered mass, no clear winner", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var f1 = 0.05;
      A(g1, f1, f1 + 0.08); A(t1, f1, f1 + 0.08); A(ax1, f1, f1 + 0.08); A(pk1, f1 + 0.06, f1 + 0.16); A(pl1, f1 + 0.1, f1 + 0.18);
      A(g2, f1, f1 + 0.08); A(t2, f1, f1 + 0.08); A(ax2, f1, f1 + 0.08); A(pk2, f1 + 0.06, f1 + 0.16); A(pl2, f1 + 0.1, f1 + 0.18);
      fades.push(g1, t1, ax1, pk1, pl1, g2, t2, ax2, pk2, pl2);
      /* Eq 3 box */
      var eq = box(g, 650, 140, 260, 110, '#1b2530', C.blue);
      var e1 = TX(g, 780, 172, "D = sum_d  d x P(d)", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 17, 'font-weight': 700 });
      var e2 = TX(g, 780, 200, "expected depth over 256 hypotheses", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var e3 = TX(g, 780, 224, "(soft argmin, differentiable)", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      A(eq, 0.22, 0.3); A(e1, 0.24, 0.32); A(e2, 0.28, 0.36); A(e3, 0.28, 0.36);
      fades.push(eq, e1, e2, e3);
      /* probability map strip */
      var pm = box(g, 50, 340, 570, 130, '#131a22', C.line);
      var pmT = TX(g, 66, 366, "probability map: mass of the 4 nearest depth hypotheses", { fill: C.ink, 'font-size': 14, 'font-weight': 700 });
      var mapVals = [0.99, 0.97, 0.42, 0.98, 0.95, 0.30, 0.99, 0.93];
      for (var i = 0; i < 8; i++) {
        var v = mapVals[i];
        var good = v > 0.8;
        var cell = box(g, 70 + i * 68, 384, 52, 40, good ? '#123528' : '#3a1622', good ? C.teal : C.red);
        var cv = TX(g, 96 + i * 68, 410, v.toFixed(2), { 'text-anchor': 'middle', fill: good ? C.teal : C.red, 'font-size': 13, 'font-weight': 700 });
        var fa = 0.4 + i * 0.03;
        A(cell, fa, fa + 0.06); A(cv, fa, fa + 0.06); fades.push(cell, cv);
        if (!good) {
          var x = S('line', { x1: 110 + i * 68, y1: 388, x2: 118 + i * 68, y2: 396, stroke: C.red, 'stroke-width': 2 }, g);
          var x2 = S('line', { x1: 118 + i * 68, y1: 388, x2: 110 + i * 68, y2: 396, stroke: C.red, 'stroke-width': 2 }, g);
          A(x, fa + 0.06, fa + 0.12); A(x2, fa + 0.06, fa + 0.12); fades.push(x, x2);
        }
      }
      var pmNote = TX(g, 66, 452, "threshold 0.8, then cross-view geometry check (1 px, 1% depth, >= 3 views)", { fill: C.sub, 'font-size': 13 });
      A(pm, 0.38, 0.46); A(pmT, 0.4, 0.48); A(pmNote, 0.66, 0.74);
      fades.push(pm, pmT, pmNote);
      /* right note: fusion */
      var fu = box(g, 650, 280, 260, 190, '#131a22', C.line);
      var f1t = TX(g, 780, 308, "visibility-based fusion", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 14, 'font-weight': 700 });
      var f2t = TX(g, 780, 336, "surviving depth maps from every", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var f3t = TX(g, 780, 356, "view are merged into one", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var f4t = TX(g, 780, 376, "dense point cloud (Fig. 3)", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      A(fu, 0.72, 0.8); A(f1t, 0.74, 0.82); A(f2t, 0.78, 0.86); A(f3t, 0.78, 0.86); A(f4t, 0.8, 0.88);
      fades.push(fu, f1t, f2t, f3t, f4t);
      return { update: function (t) { fadeAll(fades, t); } };
    });

  /* ---------- Scene 5: refinement + training loss (Eq. 4) ---------- */
  step(
    "A small 2D refinement network sharpens edges: it takes the reference image plus the initial depth map as 4 channels, predicts a residual, and adds it back. Training supervises the main net and the refiner against ground-truth depth with L1 loss (Eq. 4), weighted lambda = 1.0, on valid pixels only.",
    "Eq. 4: L1 loss, lambda = 1.0; DTU training on 27097 samples, ~100k iterations, one Tesla P100.",
    function (g) {
      defs(g);
      chrome(g, "Refine Edges, Then Train End-to-End", "2D refinement net + Eq. 4 supervision");
      var fades = [];
      /* inputs */
      var ib = box(g, 50, 130, 150, 60, '#1b2530', C.blue);
      var it = TX(g, 125, 156, "reference image", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 13, 'font-weight': 700 });
      var it2 = TX(g, 125, 176, "3 channels", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
      var db = box(g, 50, 210, 150, 60, '#1b2530', C.teal);
      var dt = TX(g, 125, 236, "initial depth map", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 13, 'font-weight': 700 });
      var dt2 = TX(g, 125, 256, "1 channel, resized", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
      A(ib, 0.05, 0.12); A(it, 0.05, 0.12); A(it2, 0.07, 0.14);
      A(db, 0.08, 0.15); A(dt, 0.08, 0.15); A(dt2, 0.1, 0.17);
      fades.push(ib, it, it2, db, dt, dt2);
      var a1 = arrow(g, 205, 160, 250, 200, C.dim);
      var a2 = arrow(g, 205, 240, 250, 215, C.dim);
      A(a1, 0.14, 0.2); A(a2, 0.16, 0.22); fades.push(a1, a2);
      /* net */
      var nb = box(g, 260, 150, 210, 110, '#131a22', C.orange);
      var n1 = TX(g, 365, 180, "4-channel 2D CNN", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 14, 'font-weight': 700 });
      var n2 = TX(g, 365, 204, "3 convs of 32 channels", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var n3 = TX(g, 365, 224, "+ 1-channel conv, no BN/ReLU", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      A(nb, 0.2, 0.28); A(n1, 0.22, 0.3); A(n2, 0.26, 0.34); A(n3, 0.26, 0.34);
      fades.push(nb, n1, n2, n3);
      var a3 = arrow(g, 475, 205, 530, 205, C.dim);
      A(a3, 0.32, 0.38); fades.push(a3);
      /* output: residual */
      var ob = box(g, 540, 150, 180, 110, '#131a22', C.teal);
      var o1 = TX(g, 630, 182, "depth residual", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 14, 'font-weight': 700 });
      var o2 = TX(g, 630, 206, "added back to the", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var o3 = TX(g, 630, 226, "initial depth map", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      A(ob, 0.36, 0.44); A(o1, 0.38, 0.46); A(o2, 0.42, 0.5); A(o3, 0.42, 0.5);
      fades.push(ob, o1, o2, o3);
      /* gain numbers */
      var gain = box(g, 760, 130, 150, 150, '#123528', C.teal);
      var g1 = TX(g, 835, 160, "refinement gain", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 13, 'font-weight': 700 });
      var g2 = TX(g, 835, 186, "<2 mm:", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
      var g3 = TX(g, 835, 208, "79.98 -> 80.25", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 14, 'font-weight': 700 });
      var g4 = TX(g, 835, 240, "<1 mm:", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
      var g5 = TX(g, 835, 262, "75.58 -> 75.69", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 14, 'font-weight': 700 });
      A(gain, 0.5, 0.58); A(g1, 0.52, 0.6); A(g2, 0.54, 0.62); A(g3, 0.56, 0.64); A(g4, 0.56, 0.64); A(g5, 0.58, 0.66);
      fades.push(gain, g1, g2, g3, g4, g5);
      /* loss box */
      var lb = box(g, 50, 320, 860, 140, '#1b2530', C.line);
      var l1 = TX(g, 70, 352, "Eq. 4 — training loss, valid ground-truth pixels only:", { fill: C.ink, 'font-size': 15, 'font-weight': 700 });
      var l2 = TX(g, 70, 384, "Loss = sum_p || d(p) - d_hat_i(p)||_1  +  lambda x sum_p || d(p) - d_hat_r(p)||_1", { fill: C.teal, 'font-size': 15, 'font-weight': 700 });
      var l3 = TX(g, 70, 414, "d = ground truth; d_hat_i = initial estimate; d_hat_r = refined estimate; lambda = 1.0; L1 loss", { fill: C.sub, 'font-size': 13 });
      var l4 = TX(g, 70, 438, "DTU training: 3 views per sample, 1600x1200 -> 640x512 crops, 256 depth hypotheses (425-935 mm, 2 mm)", { fill: C.sub, 'font-size': 13 });
      A(lb, 0.62, 0.7); A(l1, 0.64, 0.72); A(l2, 0.68, 0.76); A(l3, 0.72, 0.8); A(l4, 0.76, 0.84);
      fades.push(lb, l1, l2, l3, l4);
      return { update: function (t) { fadeAll(fades, t); } };
    });

  /* ---------- Scene 6: HEADLINE results ---------- */
  step(
    "MVSNet beat every traditional and learning-based method of its day: 0.462 mm overall error on DTU (vs 0.578 for Gipuma) and 80.25% of points within 2 mm. On Tanks and Temples it was the best-scoring submission of all, without any fine-tuning - and it ran about 5x faster than Gipuma.",
    "Headline: DTU 0.462 mm, F<2mm 80.25%; T&T best submission (rank 3.00, mean 43.48); ~230 s per scan.",
    function (g) {
      defs(g);
      chrome(g, "New State of the Art in 2018", "DTU + Tanks and Temples, no fine-tuning, trained once on DTU");
      var fades = [];
      /* DTU table */
      var tb = box(g, 50, 115, 430, 240, '#131a22', C.line);
      var h1 = TX(g, 66, 143, "method", { fill: C.sub, 'font-size': 13, 'font-weight': 700 });
      var h2 = TX(g, 260, 143, "overall (mm)", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13, 'font-weight': 700 });
      var h3 = TX(g, 360, 143, "F<2mm (%)", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13, 'font-weight': 700 });
      var rows = [
        ["Gipuma", "0.578", "74.16", false],
        ["SurfaceNet", "0.745", "74.40", false],
        ["MVSNet (ours)", "0.462", "80.25", true]
      ];
      A(h1, 0.04, 0.1); A(h2, 0.04, 0.1); A(h3, 0.04, 0.1);
      fades.push(h1, h2, h3);
      for (var i = 0; i < 3; i++) {
        var y = 155 + i * 30;
        var win = rows[i][3];
        var bg = win ? box(g, 58, y, 414, 26, '#123528', C.teal) : null;
        var c1 = TX(g, 66, y + 19, rows[i][0], { fill: win ? C.teal : C.ink, 'font-size': 14, 'font-weight': win ? 700 : 400 });
        var c2 = TX(g, 260, y + 19, rows[i][1], { 'text-anchor': 'middle', fill: win ? C.teal : C.ink, 'font-size': 14, 'font-weight': win ? 700 : 400 });
        var c3 = TX(g, 360, y + 19, rows[i][2], { 'text-anchor': 'middle', fill: win ? C.teal : C.ink, 'font-size': 14, 'font-weight': win ? 700 : 400 });
        var fa = 0.1 + i * 0.07;
        if (bg) A(bg, fa, fa + 0.07);
        A(c1, fa, fa + 0.07); A(c2, fa, fa + 0.07); A(c3, fa, fa + 0.07);
        if (bg) fades.push(bg); fades.push(c1, c2, c3);
      }
      var note = TX(g, 66, 260, "Table 1: DTU evaluation set; acc/comp in paper.", { fill: C.dim, 'font-size': 12 });
      A(note, 0.4, 0.48); fades.push(note);
      /* T&T panel */
      var pb = box(g, 510, 115, 400, 150, '#131a22', C.line);
      var p1 = TX(g, 530, 145, "Tanks and Temples (intermediate)", { fill: C.ink, 'font-size': 15, 'font-weight': 700 });
      var p2 = TX(g, 530, 175, "average rank 3.00, mean f-score 43.48", { fill: C.teal, 'font-size': 14, 'font-weight': 700 });
      var p3 = TX(g, 530, 200, "best f-score among ALL submissions", { fill: C.sub, 'font-size': 13 });
      var p4 = TX(g, 530, 220, "(without fine-tuning), before Apr 2018", { fill: C.sub, 'font-size': 13 });
      var p5 = TX(g, 530, 246, "trained only on DTU, OpenMVG poses", { fill: C.dim, 'font-size': 12 });
      A(pb, 0.12, 0.2); A(p1, 0.14, 0.22); A(p2, 0.2, 0.28); A(p3, 0.24, 0.32); A(p4, 0.24, 0.32); A(p5, 0.3, 0.38);
      fades.push(pb, p1, p2, p3, p4, p5);
      /* speed panel */
      var sb = box(g, 510, 285, 400, 70, '#131a22', C.line);
      var s1 = TX(g, 530, 312, "runtime ~230 s per scan (~4.7 s per view)", { fill: C.ink, 'font-size': 14, 'font-weight': 700 });
      var s2 = TX(g, 530, 336, "~5x faster than Gipuma, ~100x COLMAP", { fill: C.teal, 'font-size': 13, 'font-weight': 700 });
      A(sb, 0.34, 0.42); A(s1, 0.36, 0.44); A(s2, 0.4, 0.48);
      fades.push(sb, s1, s2);
      /* bottom banner */
      var bb = box(g, 50, 380, 860, 90, '#1b2530', C.teal);
      var b1 = TX(g, 480, 412, "End-to-end depth inference replaced hand-engineered MVS pipelines", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 16, 'font-weight': 700 });
      var b2 = TX(g, 480, 440, "cost volume + 3D CNN became the template for MVSNet, CasMVSNet, GeoNet and beyond", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      A(bb, 0.55, 0.63); A(b1, 0.6, 0.68); A(b2, 0.64, 0.72);
      fades.push(bb, b1, b2);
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