/* DCGAN (arXiv 1511.06434, ICLR 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dcgan-iclr2016.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- tiny DOM/SVG helpers ---------- */
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var n = S("text", a, parent);
    n.textContent = str;
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  // ---- Scene 1: argmax vs integral readout ----
  step('Peak-pixel decoding snaps joints to a grid; integrating the heat map recovers sub-pixel positions (Eq. 1 vs Eq. 2).', 'THE PROBLEM', function (g) {
    var st = [];
    var gA = S('g', {}, g); st.push(gA);
    TX(gA, 60, 128, 'Peak decoding (Eq. 1): take the argmax pixel', { fill: C.red, 'font-size': 16, 'font-weight': 700 });
    for (var j = 0; j < 6; j++) {
      for (var i = 0; i < 6; i++) {
        var dx = i - 2.5, dy = j - 2.5;
        var w = Math.exp(-(dx * dx + dy * dy) / 2.88);
        S('circle', { cx: 90 + i * 34, cy: 170 + j * 34, r: 3 + 10 * w, fill: C.dim, opacity: 0.25 + 0.75 * w }, gA);
      }
    }
    S('line', { x1: 163, y1: 255, x2: 187, y2: 255, stroke: C.ink, 'stroke-width': 2 }, gA);
    S('line', { x1: 175, y1: 243, x2: 175, y2: 267, stroke: C.ink, 'stroke-width': 2 }, gA);
    S('rect', { x: 147, y: 227, width: 22, height: 22, fill: 'none', stroke: C.red, 'stroke-width': 2.5 }, gA);
    TX(gA, 60, 372, 'argmax snaps to one cell; the true joint sits between cells.', { fill: C.sub, 'font-size': 13 });
    TX(gA, 60, 392, 'Half-a-cell quantization error caps PCKh@0.1 scores.', { fill: C.dim, 'font-size': 13 });
    var gB = S('g', {}, g); st.push(gB);
    TX(gB, 540, 128, 'Integral decoding (Eq. 2): weighted average', { fill: C.teal, 'font-size': 16, 'font-weight': 700 });
    for (var j2 = 0; j2 < 6; j2++) {
      for (var i2 = 0; i2 < 6; i2++) {
        var dx2 = i2 - 2.5, dy2 = j2 - 2.5;
        var w2 = Math.exp(-(dx2 * dx2 + dy2 * dy2) / 2.88);
        S('circle', { cx: 570 + i2 * 34, cy: 170 + j2 * 34, r: 3 + 10 * w2, fill: C.teal, opacity: 0.2 + 0.8 * w2 }, gB);
      }
    }
    S('line', { x1: 643, y1: 255, x2: 667, y2: 255, stroke: C.ink, 'stroke-width': 2 }, gB);
    S('line', { x1: 655, y1: 243, x2: 655, y2: 267, stroke: C.ink, 'stroke-width': 2 }, gB);
    TX(gB, 540, 372, 'softmax weights every pixel; the mean lands sub-pixel.', { fill: C.sub, 'font-size': 13 });
    TX(gB, 540, 392, 'Differentiable: gradients reach every heat-map pixel.', { fill: C.dim, 'font-size': 13 });
    var gF = S('g', {}, g); st.push(gF);
    TX(gF, 60, 436, 'Eq. 1:  J_k = argmax_p H_k(p)          Eq. 2:  J_k = sum_p  p * softmax(H_k)(p)', { fill: C.ink, 'font-size': 15 });
    return {
      update: function (t) {
        for (var i = 0; i < st.length; i++) st[i].setAttribute('opacity', ease(clamp(t * 2.6 - i * 0.45, 0, 1)));
      }
    };
  });

  // ---- Scene 2: softmax + integrate, numeric example ----
  step('Softmax turns raw responses into weights that sum to 1; the coordinate average is the joint (Eqs. 2-4).', 'READOUT', function (g) {
    var st = [];
    var s0 = S('g', {}, g); st.push(s0);
    var boxes = [
      { x: 60, w: 150, t1: 'heat map H_k', t2: 'raw responses', c: C.sub },
      { x: 270, w: 150, t1: 'softmax', t2: 'Eq. 3: normalize', c: C.blue },
      { x: 480, w: 170, t1: 'integrate p * H', t2: 'Eq. 2 and Eq. 4', c: C.teal },
      { x: 710, w: 180, t1: 'joint J_k', t2: 'continuous coords', c: C.orange }
    ];
    for (var i = 0; i < 4; i++) {
      var b = boxes[i];
      S('rect', { x: b.x, y: 140, width: b.w, height: 62, fill: 'none', stroke: b.c, 'stroke-width': 2, rx: 6 }, s0);
      TX(s0, b.x + b.w / 2, 166, b.t1, { fill: b.c, 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle' });
      TX(s0, b.x + b.w / 2, 188, b.t2, { fill: C.sub, 'font-size': 12, 'text-anchor': 'middle' });
      if (i < 3) arrow(s0, b.x + b.w + 6, 171, boxes[i + 1].x - 6, 171, C.sub);
    }
    var s1 = S('g', {}, g); st.push(s1);
    var wts = [0.1, 0.6, 0.2, 0.1];
    S('line', { x1: 100, y1: 360, x2: 520, y2: 360, stroke: C.line, 'stroke-width': 2 }, s1);
    for (var k = 0; k < 4; k++) {
      var x = 120 + k * 100, h = wts[k] * 180;
      S('rect', { x: x, y: 360 - h, width: 56, height: h, fill: C.blue, rx: 3 }, s1);
      TX(s1, x + 28, 360 - h - 8, wts[k].toFixed(1), { fill: C.ink, 'font-size': 13, 'text-anchor': 'middle' });
      TX(s1, x + 28, 378, 'px ' + k, { fill: C.dim, 'font-size': 11, 'text-anchor': 'middle' });
    }
    S('circle', { cx: 188, cy: 330, r: 6, fill: C.teal }, s1);
    TX(s1, 188, 312, 'J = 1.4', { fill: C.teal, 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle' });
    TX(s1, 560, 300, 'weights:  0.1 / 0.6 / 0.2 / 0.1', { fill: C.sub, 'font-size': 13 });
    TX(s1, 560, 324, 'positions:  0 / 1 / 2 / 3', { fill: C.dim, 'font-size': 13 });
    var s2 = S('g', {}, g); st.push(s2);
    TX(s2, 60, 424, 'J = 0(0.1) + 1(0.6) + 2(0.2) + 3(0.1) = 1.4 - between pixels, not on one.', { fill: C.ink, 'font-size': 15 });
    TX(s2, 60, 452, 'One cell covers 4x4 image pixels at 1/4 resolution; the integral still lands between cells.', { fill: C.dim, 'font-size': 13 });
    return {
      update: function (t) {
        s0.setAttribute('opacity', ease(clamp(t * 3.2, 0, 1)));
        s1.setAttribute('opacity', ease(clamp(t * 3.2 - 1, 0, 1)));
        s2.setAttribute('opacity', ease(clamp(t * 3.2 - 2, 0, 1)));
      }
    };
  });

  // ---- Scene 3: mixed 2D/3D decomposition ----
  step('For 3D maps IHR sums softmax over z and y first, then integrates x - one decoder for 2D and 3D (Eqs. 5-6).', 'MIXED 2D/3D', function (g) {
    var st = [];
    var s0 = S('g', {}, g); st.push(s0);
    S('rect', { x: 90, y: 210, width: 90, height: 90, fill: 'none', stroke: C.violet, 'stroke-dasharray': '5 4', rx: 4 }, s0);
    S('rect', { x: 110, y: 190, width: 90, height: 90, fill: 'none', stroke: C.violet, 'stroke-dasharray': '5 4', rx: 4 }, s0);
    S('rect', { x: 130, y: 170, width: 90, height: 90, fill: 'none', stroke: C.violet, 'stroke-width': 2, rx: 4 }, s0);
    TX(s0, 175, 330, '3D heat map', { fill: C.violet, 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle' });
    TX(s0, 175, 350, 'D x H x W', { fill: C.dim, 'font-size': 12, 'text-anchor': 'middle' });
    var s1 = S('g', {}, g); st.push(s1);
    arrow(s0, 240, 230, 350, 250, C.sub);
    var prof = [12, 34, 66, 44, 22, 10];
    S('line', { x1: 370, y1: 300, x2: 590, y2: 300, stroke: C.line, 'stroke-width': 2 }, s1);
    for (var i = 0; i < 6; i++) {
      var h = prof[i] * 1.6;
      S('rect', { x: 380 + i * 36, y: 300 - h, width: 26, height: h, fill: C.blue, rx: 3 }, s1);
    }
    TX(s1, 480, 160, 'Eq. 5:  V_k^x = sum over z and y', { fill: C.blue, 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle' });
    TX(s1, 480, 330, 'marginalized profile over x', { fill: C.sub, 'font-size': 12, 'text-anchor': 'middle' });
    var s2 = S('g', {}, g); st.push(s2);
    arrow(s1, 596, 260, 640, 260, C.sub);
    S('line', { x1: 640, y1: 300, x2: 900, y2: 300, stroke: C.line, 'stroke-width': 2 }, s2);
    S('circle', { cx: 783, cy: 300, r: 7, fill: C.teal }, s2);
    TX(s2, 783, 278, 'J_k^x', { fill: C.teal, 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle' });
    TX(s2, 770, 330, 'Eq. 6: integrate the profile', { fill: C.teal, 'font-size': 13, 'text-anchor': 'middle' });
    TX(g, 60, 400, 'Eq. 4:  J_k = sum_z sum_y sum_x  p * softmax(H_k)(p)     (for 2D maps, D = 1)', { fill: C.ink, 'font-size': 15 });
    TX(g, 60, 428, 'y and z integrate the same way, so one network trains on 2D (MPII, COCO) and 3D (Human3.6M) data.', { fill: C.sub, 'font-size': 13 });
    return {
      update: function (t) {
        for (var i = 0; i < st.length; i++) st[i].setAttribute('opacity', ease(clamp(t * 2.6 - i * 0.45, 0, 1)));
      }
    };
  });

  // ---- Scene 4: training losses ----
  step('Train with a heat-map loss (H1/H2/H3) plus an L1 loss on the integrated joints; I* drops the map loss.', 'TRAINING', function (g) {
    var st = [];
    var cards = [
      { x: 60, w: 280, t: 'Heat-map loss', c: C.orange, lines: ['H1: L2 to a Gaussian, sigma = 1', 'H2: one-hot cross-entropy', 'H3: binary CE within 15 px'] },
      { x: 370, w: 250, t: 'Coordinate loss', c: C.teal, lines: ['L1 on integrated joints J_k', 'beats L2 at every resolution'] },
      { x: 650, w: 250, t: 'I* variant', c: C.violet, lines: ['coordinate loss only,', 'no heat-map supervision', 'still beats R1 and H1'] }
    ];
    for (var i = 0; i < 3; i++) {
      var cg = S('g', {}, g); st.push(cg);
      var cd = cards[i];
      S('rect', { x: cd.x, y: 140, width: cd.w, height: 150, fill: 'none', stroke: cd.c, 'stroke-width': 2, rx: 8 }, cg);
      TX(cg, cd.x + cd.w / 2, 172, cd.t, { fill: cd.c, 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle' });
      for (var l = 0; l < cd.lines.length; l++) {
        TX(cg, cd.x + 18, 204 + l * 24, cd.lines[l], { fill: C.sub, 'font-size': 13 });
      }
    }
    var s3 = S('g', {}, g); st.push(s3);
    TX(s3, 60, 350, 'total loss = map loss (H1, H2 or H3) + L1(J_k, J_k_gt)', { fill: C.ink, 'font-size': 15 });
    TX(s3, 60, 378, 'The integral is differentiable, so coordinate-error gradients flow back into every heat-map pixel.', { fill: C.sub, 'font-size': 13 });
    TX(s3, 60, 406, 'Heat maps live at 1/4 resolution; IHR decodes them with the integral instead of peak picking.', { fill: C.dim, 'font-size': 13 });
    return {
      update: function (t) {
        for (var i = 0; i < st.length; i++) st[i].setAttribute('opacity', ease(clamp(t * 2.6 - i * 0.45, 0, 1)));
      }
    };
  });

  // ---- Scene 5: backbone ablation, paired bars ----
  step('Paired ablation on MPII val: the integral readout wins at every backbone depth (Table 3).', 'ABLATION', function (g) {
    TX(g, 60, 124, 'MPII val AUC: detection baseline vs integral regression', { fill: C.sub, 'font-size': 15, 'font-weight': 700 });
    S('rect', { x: 60, y: 146, width: 14, height: 14, fill: C.line, stroke: C.sub, rx: 2 }, g);
    TX(g, 82, 158, 'H1 (detection)', { fill: C.sub, 'font-size': 12 });
    S('rect', { x: 220, y: 146, width: 14, height: 14, fill: C.teal, rx: 2 }, g);
    TX(g, 242, 158, 'I1 (integral)', { fill: C.teal, 'font-size': 12 });
    var data = [
      { n: 'ResNet-18', f: '2.8G', v: [50.8, 55.6] },
      { n: 'ResNet-50', f: '6.2G', v: [52.9, 58.3] },
      { n: 'ResNet-101', f: '11.0G', v: [53.3, 59.0] }
    ];
    var bars = [], labs = [], rects = [];
    for (var p = 0; p < 3; p++) {
      var x0 = 150 + p * 260;
      S('line', { x1: x0 - 14, y1: 380, x2: x0 + 124, y2: 380, stroke: C.line, 'stroke-width': 2 }, g);
      for (var i = 0; i < 2; i++) {
        var v = data[p].v[i];
        var h = (v - 40) * 9;
        var x = x0 + i * 60;
        var bg = S('g', {}, g); bars.push(bg);
        var rc = S('rect', { x: x, y: 380 - h, width: 50, height: h, fill: i ? C.teal : C.line, stroke: i ? C.teal : C.sub, rx: 4 }, bg);
        rects.push({ r: rc, h: h, i: bars.length - 1 });
        var lg = S('g', {}, g); labs.push(lg);
        TX(lg, x + 25, 380 - h - 8, v.toFixed(1), { fill: i ? C.teal : C.ink, 'font-size': 13, 'font-weight': i ? 800 : 400, 'text-anchor': 'middle' });
      }
      TX(g, x0 + 55, 398, data[p].n, { fill: C.dim, 'font-size': 12, 'text-anchor': 'middle' });
      TX(g, x0 + 55, 416, data[p].f + ' FLOPs', { fill: C.dim, 'font-size': 11, 'text-anchor': 'middle' });
    }
    TX(g, 60, 452, 'The readout also wins on cheap maps: 80.9 vs 75.4 PCKh@0.5 at 1.5G FLOPs (Table 2, row d).', { fill: C.dim, 'font-size': 13 });
    return {
      update: function (t) {
        for (var i = 0; i < rects.length; i++) {
          var u = ease(clamp(t * 2.2 - rects[i].i * 0.1, 0, 1));
          rects[i].r.setAttribute('y', 380 - rects[i].h * u);
          rects[i].r.setAttribute('height', rects[i].h * u);
          bars[i].setAttribute('opacity', ease(clamp(t * 2.4 - i * 0.12, 0, 1)));
        }
        for (var j = 0; j < labs.length; j++) labs[j].setAttribute('opacity', ease(clamp(t * 2.6 - j * 0.15 - 0.5, 0, 1)));
      }
    };
  });

  // ---- Scene 6: headline results ----
  step('Headline: +12.1 PCKh@0.1 on MPII, 67.8 COCO AP, and 49.6 mm MPJPE on Human3.6M.', 'RESULTS', function (g) {
    TX(g, 60, 112, 'Same ResNet-50 backbone; only the readout changes.', { fill: C.sub, 'font-size': 14 });
    var panels = [
      { x0: 70, t: 'MPII val PCKh@0.1', d: [{ v: 17.2, n: 'H1' }, { v: 29.3, n: 'I1' }], s: 7, b: 0 },
      { x0: 370, t: 'COCO test-dev AP', d: [{ v: 66.3, n: 'H1' }, { v: 67.8, n: 'I1' }], s: 9, b: 60 },
      { x0: 670, t: 'Human3.6M MPJPE (mm, lower)', d: [{ v: 59.1, n: 'Sun' }, { v: 49.6, n: 'IHR' }], s: 2.6, b: 0 }
    ];
    var bars = [], labs = [], rects = [];
    for (var p = 0; p < 3; p++) {
      var P = panels[p];
      TX(g, P.x0, 140, P.t, { fill: C.sub, 'font-size': 14, 'font-weight': 700 });
      S('line', { x1: P.x0 + 10, y1: 368, x2: P.x0 + 230, y2: 368, stroke: C.line, 'stroke-width': 2 }, g);
      for (var i = 0; i < 2; i++) {
        var last = i === 1;
        var x = P.x0 + 30 + i * 90;
        var h = (P.d[i].v - P.b) * P.s;
        var bg = S('g', {}, g); bars.push(bg);
        var rc = S('rect', { x: x, y: 368 - h, width: 56, height: h, fill: last ? C.teal : C.line, stroke: last ? C.teal : C.sub, rx: 4 }, bg);
        rects.push({ r: rc, h: h, i: bars.length - 1 });
        var lg = S('g', {}, g); labs.push(lg);
        TX(lg, x + 28, 368 - h - 8, P.d[i].v.toFixed(1), { fill: last ? C.teal : C.ink, 'font-size': 13, 'font-weight': last ? 800 : 400, 'text-anchor': 'middle' });
        TX(bg, x + 28, 386, P.d[i].n, { fill: last ? C.teal : C.dim, 'font-size': 11, 'text-anchor': 'middle' });
      }
    }
    var counters = makeCounters(g, [
      { x: 180, c: C.teal, label: 'PCKh@0.1 gain' },
      { x: 480, c: C.teal, label: 'COCO AP gain' },
      { x: 780, c: C.teal, label: 'MPJPE cut' }
    ]);
    return {
      update: function (t) {
        for (var i = 0; i < rects.length; i++) {
          var u = ease(clamp(t * 2.2 - rects[i].i * 0.1, 0, 1));
          rects[i].r.setAttribute('y', 368 - rects[i].h * u);
          rects[i].r.setAttribute('height', rects[i].h * u);
          bars[i].setAttribute('opacity', ease(clamp(t * 2.4 - i * 0.12, 0, 1)));
        }
        for (var j = 0; j < labs.length; j++) labs[j].setAttribute('opacity', ease(clamp(t * 2.6 - j * 0.15 - 0.5, 0, 1)));
        var u2 = ease(clamp(t * 1.6, 0, 1));
        counters.set(['+' + (12.1 * u2).toFixed(1), '+' + (1.5 * u2).toFixed(1), (9.5 * u2).toFixed(1) + ' mm']);
      }
    };
  });
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "IHR: joints as expected heat-map positions", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Decode joints as the softmax-weighted average of every heat-map pixel.",
      { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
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

    /* state */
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