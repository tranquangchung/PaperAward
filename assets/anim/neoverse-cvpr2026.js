/* NeoVerse (CVPR 2026) - 6-scene explainer animation. */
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

  /* ---------- Scene 1: pipeline overview ---------- */
  step(
    "NeoVerse turns one monocular video into a camera-controllable 4D world model: feed-forward 4DGS reconstruction, degraded novel-view renders as conditions, a frozen video generator as the painter.",
    "Pipeline: monocular video -> pose-free 4DGS -> degraded renders -> frozen Wan-T2V -> new camera trajectory.",
    function (g) {
      defs(g);
      chrome(g, "From One Video to Any Camera", "No multi-view capture, no offline depth or reconstruction preprocessing");
      var fades = [];
      var items = [
        [40, "81-frame", "monocular", "video", C.blue],
        [220, "Feed-forward", "4DGS recon", "on VGGT (pose-free)", C.teal],
        [400, "Novel-view", "renders +", "degradation sim", C.orange],
        [580, "Frozen Wan-T2V", "14B + trained", "control branch", C.red],
        [760, "New video", "along any", "camera path", C.teal]
      ];
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var b = box(g, it[0], 150, 160, 110, '#1b2530', it[4]);
        var t1 = TX(g, it[0] + 80, 190, it[1], { 'text-anchor': 'middle', fill: C.ink, 'font-size': 15, 'font-weight': 700 });
        var t2 = TX(g, it[0] + 80, 212, it[2], { 'text-anchor': 'middle', fill: C.sub, 'font-size': 14 });
        var t3 = TX(g, it[0] + 80, 232, it[3], { 'text-anchor': 'middle', fill: C.sub, 'font-size': 14 });
        var fa = 0.05 + i * 0.12;
        A(b, fa, fa + 0.08); A(t1, fa + 0.02, fa + 0.1); A(t2, fa + 0.02, fa + 0.1); A(t3, fa + 0.02, fa + 0.1);
        fades.push(b, t1, t2, t3);
        if (i < 4) {
          var ar = arrow(g, it[0] + 160, 205, it[0] + 180, 205, C.gray);
          A(ar, fa + 0.06, fa + 0.12); fades.push(ar);
        }
      }
      var loop = TX(g, 480, 300, "original video frames = free ground-truth target", { 'text-anchor': 'middle', fill: C.orange, 'font-size': 15, 'font-weight': 700 });
      A(loop, 0.6, 0.72); fades.push(loop);
      var d1 = arrow(g, 640, 260, 480, 288, C.orange);
      A(d1, 0.62, 0.74); fades.push(d1);
      var n1 = box(g, 120, 340, 320, 100, '#131a22', C.line);
      var n1a = TX(g, 280, 368, "Before", { 'text-anchor': 'middle', fill: C.dim, 'font-size': 14, 'font-weight': 700 });
      var n1b = TX(g, 280, 392, "multi-view or static-scene capture,", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var n1c = TX(g, 280, 412, "offline depth / 3D reconstruction", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var n2 = box(g, 520, 340, 320, 100, '#131a22', C.teal);
      var n2a = TX(g, 680, 368, "With NeoVerse", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 14, 'font-weight': 700 });
      var n2b = TX(g, 680, 392, "any in-the-wild monocular clip", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 13 });
      var n2c = TX(g, 680, 412, "works; training is on-the-fly", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 13 });
      A(n1, 0.7, 0.8); A(n1a, 0.72, 0.82); A(n1b, 0.72, 0.82); A(n1c, 0.72, 0.82);
      A(n2, 0.76, 0.86); A(n2a, 0.78, 0.88); A(n2b, 0.78, 0.88); A(n2c, 0.78, 0.88);
      fades.push(n1, n1a, n1b, n1c, n2, n2a, n2b, n2c);

      return { update: function (t) { fadeAll(fades, t); } };
    });

  /* ---------- Scene 2: bidirectional motion (Eq. 1) ---------- */
  step(
    "Eq. (1) slices frame features into t = 1..T-1 and t = 2..T, runs CrossAttn forward and backward. Different orderings let the net tell motion t -> t+1 apart from t -> t-1: two velocity fields v+/v-.",
    "Bidirectional motion modeling: forward CrossAttn gives v+, reversed pass gives v-.",
    function (g) {
      defs(g);
      chrome(g, "Why Motion Needs Two Directions", "Eq. (1): one CrossAttn cannot separate moving right from moving back");
      var fades = [];
      var fr = ["t-1", "t", "t+1"];
      for (var i = 0; i < 3; i++) {
        var x = 80 + i * 110;
        var fb = box(g, x, 120, 84, 64, '#1b2530', C.blue);
        var ft = TX(g, x + 42, 158, fr[i], { 'text-anchor': 'middle', fill: C.ink, 'font-size': 16, 'font-weight': 700 });
        A(fb, 0.04 + i * 0.03, 0.1 + i * 0.03); A(ft, 0.06 + i * 0.03, 0.12 + i * 0.03);
        fades.push(fb, ft);
      }
      var dot = S('circle', { cx: 122, cy: 210, r: 8, fill: C.orange }, g);
      var dtr = TX(g, 150, 216, "a moving object", { fill: C.orange, 'font-size': 13, 'font-weight': 700 });
      A(dot, 0.12, 0.2); A(dtr, 0.14, 0.22); fades.push(dot, dtr);
      var fw = box(g, 70, 250, 330, 74, '#131a22', C.teal);
      var fw1 = TX(g, 235, 276, "forward: q = F[t = 1..T-1]", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 14, 'font-weight': 700 });
      var fw2 = TX(g, 235, 298, "k = v = F[t = 2..T]", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var bw = box(g, 70, 336, 330, 74, '#131a22', C.red);
      var bw1 = TX(g, 235, 362, "backward: reversed order", { 'text-anchor': 'middle', fill: C.red, 'font-size': 14, 'font-weight': 700 });
      var bw2 = TX(g, 235, 384, "q = F[t = 2..T], k = v = F[t = 1..T-1]", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      A(fw, 0.2, 0.3); A(fw1, 0.22, 0.32); A(fw2, 0.22, 0.32);
      A(bw, 0.3, 0.4); A(bw1, 0.32, 0.42); A(bw2, 0.32, 0.42);
      fades.push(fw, fw1, fw2, bw, bw1, bw2);
      var v1 = arrow(g, 400, 287, 470, 287, C.teal);
      var v2 = arrow(g, 400, 373, 470, 373, C.red);
      A(v1, 0.38, 0.46); A(v2, 0.44, 0.52); fades.push(v1, v2);
      var o1 = box(g, 470, 250, 210, 74, '#131a22', C.teal);
      var o1a = TX(g, 575, 280, "v+, omega+ : motion", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 14, 'font-weight': 700 });
      var o1b = TX(g, 575, 302, "from t to t+1", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 13 });
      var o2 = box(g, 470, 336, 210, 74, '#131a22', C.red);
      var o2a = TX(g, 575, 366, "v-, omega- : motion", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 14, 'font-weight': 700 });
      var o2b = TX(g, 575, 388, "from t to t-1", { 'text-anchor': 'middle', fill: C.red, 'font-size': 13 });
      A(o1, 0.42, 0.52); A(o1a, 0.44, 0.54); A(o1b, 0.44, 0.54);
      A(o2, 0.48, 0.58); A(o2a, 0.5, 0.6); A(o2b, 0.5, 0.6);
      fades.push(o1, o1a, o1b, o2, o2a, o2b);
      var warn = box(g, 470, 130, 410, 96, '#231219', C.red);
      var w1 = TX(g, 675, 160, "Unidirectional attention conflates", { 'text-anchor': 'middle', fill: C.red, 'font-size': 15, 'font-weight': 700 });
      var w2 = TX(g, 675, 184, "forward and backward motion;", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 14 });
      var w3 = TX(g, 675, 206, "ablation: DyCheck PSNR 11.56 -> 11.27 without it", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      A(warn, 0.56, 0.66); A(w1, 0.58, 0.68); A(w2, 0.6, 0.7); A(w3, 0.62, 0.72);
      fades.push(warn, w1, w2, w3);
      var note = TX(g, 40, 460, "Eq. (2): every Gaussian carries both fields - position, opacity, rotation, scale, SH color, lifespan tau, v+/- and omega+/-.", { fill: C.dim, 'font-size': 14 });
      A(note, 0.74, 0.86); fades.push(note);

      return { update: function (t) { fadeAll(fades, t); } };
    });

  step("Reconstruct Few, Render Many", "Scene 3 / 6 - sparse key frames plus interpolation cover every frame", function (g) {
    var fades = [];
    chrome(g, "Reconstruct Few, Render Many", "the network is expensive, the renderer is nearly free");

    var intro = TX(g, 40, 128, "One 81-frame clip: the reconstruction network runs on only K = 11 key frames; the other 70 are interpolated.", { fill: C.ink, 'font-size': 15 });
    A(intro, 0.0, 0.1); fades.push(intro);

    var i, x, tk, keys = {};
    for (i = 0; i <= 80; i += 8) keys[i] = 1;
    for (i = 0; i <= 80; i++) {
      x = 60 + i * 10;
      if (keys[i]) tk = S('rect', { x: x, y: 168, width: 6, height: 32, fill: C.teal, rx: 2 }, g);
      else tk = S('rect', { x: x, y: 178, width: 4, height: 14, fill: C.line, rx: 1 }, g);
      A(tk, 0.08 + i * 0.0022, 0.14 + i * 0.0022); fades.push(tk);
    }
    var l1 = TX(g, 60, 224, "frame 0", { fill: C.dim, 'font-size': 12 });
    var l2 = TX(g, 800, 224, "frame 80", { fill: C.dim, 'font-size': 12 });
    A(l1, 0.3, 0.38); A(l2, 0.3, 0.38); fades.push(l1, l2);

    var lg1 = S('rect', { x: 60, y: 244, width: 10, height: 10, fill: C.teal, rx: 2 }, g);
    var lg1t = TX(g, 78, 254, "key frames reconstructed (2-8 in training, up to 21 at inference)", { fill: C.sub, 'font-size': 13 });
    var lg2 = S('rect', { x: 60, y: 266, width: 8, height: 8, fill: C.line, rx: 1 }, g);
    var lg2t = TX(g, 78, 274, "frames filled by interpolation - Eq. (3) and Eq. (5)", { fill: C.sub, 'font-size': 13 });
    A(lg1, 0.34, 0.42); A(lg1t, 0.34, 0.42); A(lg2, 0.38, 0.46); A(lg2t, 0.38, 0.46);
    fades.push(lg1, lg1t, lg2, lg2t);

    var zb = box(g, 40, 296, 880, 150, '#111823', C.line);
    A(zb, 0.44, 0.52); fades.push(zb);

    var kf = S('circle', { cx: 120, cy: 366, r: 9, fill: C.teal }, g);
    var qq = S('circle', { cx: 250, cy: 366, r: 9, fill: C.orange }, g);
    var ar = arrow(g, 138, 366, 232, 366, C.sub);
    var k1 = TX(g, 120, 396, "key frame t", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
    var k2 = TX(g, 250, 396, "query t_q", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
    var k3 = TX(g, 185, 348, "distance d", { 'text-anchor': 'middle', fill: C.dim, 'font-size': 12 });
    A(kf, 0.5, 0.58); A(qq, 0.54, 0.62); A(ar, 0.56, 0.64); A(k1, 0.56, 0.64); A(k2, 0.58, 0.66); A(k3, 0.6, 0.68);
    fades.push(kf, qq, ar, k1, k2, k3);

    var e1 = TX(g, 330, 340, "Eq. (3):  mu(t_q) = mu + v+ * |t_q - t|   if t_q >= t", { fill: C.ink, 'font-size': 14, 'font-family': 'monospace' });
    var e1b = TX(g, 330, 360, "                    else mu + v- * |t_q - t|", { fill: C.ink, 'font-size': 14, 'font-family': 'monospace' });
    var e2 = TX(g, 330, 390, "Eq. (5):  alpha(t_q) = alpha * exp(-gamma*d/(1-tau)),  d <= 1", { fill: C.ink, 'font-size': 14, 'font-family': 'monospace' });
    var e3 = TX(g, 330, 416, "positions coast along the bidirectional velocity; opacity decays", { fill: C.sub, 'font-size': 13 });
    var e4 = TX(g, 330, 434, "with distance, so far-away queries fade out instead of smearing.", { fill: C.sub, 'font-size': 13 });
    A(e1, 0.6, 0.7); A(e1b, 0.63, 0.73); A(e2, 0.66, 0.76); A(e3, 0.74, 0.82); A(e4, 0.76, 0.84);
    fades.push(e1, e1b, e2, e3, e4);

    return { update: function (t) { fadeAll(fades, t); } };
  });

  step("Three Smears, One Free Pair", "Scene 4 / 6 - degradation simulation for free training pairs", function (g) {
    var fades = [];
    chrome(g, "Three Smears, One Free Pair", "each rendering artifact mimics a real novel-view failure mode (Fig. 3)");

    var intro = TX(g, 40, 126, "Corrupt the render on purpose: the smear becomes the condition, the original video stays the free target.", { fill: C.ink, 'font-size': 14 });
    A(intro, 0.0, 0.08); fades.push(intro);

    var px = [40, 340, 640], k, r, cx, cy;
    for (k = 0; k < 3; k++) {
      var pb = box(g, px[k], 148, 280, 170, '#111823', C.line);
      A(pb, 0.08 + k * 0.06, 0.16 + k * 0.06); fades.push(pb);
    }
    var h1 = TX(g, 180, 172, "(a) occlusion", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 14, 'font-weight': 700 });
    var h2 = TX(g, 480, 172, "(b) flying pixels", { 'text-anchor': 'middle', fill: C.orange, 'font-size': 14, 'font-weight': 700 });
    var h3 = TX(g, 780, 172, "(c) distortion", { 'text-anchor': 'middle', fill: C.red, 'font-size': 14, 'font-weight': 700 });
    A(h1, 0.14, 0.22); A(h2, 0.2, 0.28); A(h3, 0.26, 0.34); fades.push(h1, h2, h3);

    var holes = [1, 4, 9, 12, 16, 19];
    for (var gy = 0; gy < 4; gy++) {
      for (var gx = 0; gx < 7; gx++) {
        cx = 60 + gx * 34; cy = 190 + gy * 30;
        var idx = gy * 7 + gx;
        var skip = holes.indexOf(idx) >= 0;
        var cell = S('rect', { x: cx, y: cy, width: 26, height: 22, fill: skip ? '#1a0f14' : '#22405c', rx: 2 }, g);
        A(cell, 0.16 + idx * 0.004, 0.22 + idx * 0.004); fades.push(cell);
        if (skip) {
          var xx = S('path', { d: 'M' + cx + ' ' + cy + ' L' + (cx + 26) + ' ' + (cy + 22) + ' M' + (cx + 26) + ' ' + cy + ' L' + cx + ' ' + (cy + 22), stroke: C.red, 'stroke-width': 1.5, fill: 'none' }, g);
          A(xx, 0.3, 0.38); fades.push(xx);
        }
      }
    }
    var c1 = TX(g, 180, 336, "cull Gaussians hidden from the", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
    var c1b = TX(g, 180, 352, "new view -> holes appear", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
    A(c1, 0.34, 0.42); A(c1b, 0.36, 0.44); fades.push(c1, c1b);

    var sq = S('path', { d: 'M400 200 L470 196 L478 210 L468 222 L482 232 L470 244 L480 256 L466 264 L472 278 L400 282 Z', fill: '#22405c', stroke: C.orange, 'stroke-width': 1.5 }, g);
    var sq2 = S('path', { d: 'M520 214 L544 210 L538 228 Z M530 246 L556 244 L546 262 Z M512 268 L534 272 L518 284 Z', fill: C.orange, opacity: 0.8 }, g);
    A(sq, 0.22, 0.3); A(sq2, 0.3, 0.38); fades.push(sq, sq2);
    var c2 = TX(g, 480, 320, "average the geometry filter over", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
    var c2b = TX(g, 480, 336, "rendered depth, then shift centers:", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
    var c2c = TX(g, 480, 352, "edge pixels detach and fly", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
    A(c2, 0.36, 0.44); A(c2b, 0.38, 0.46); A(c2c, 0.4, 0.48); fades.push(c2, c2b, c2c);

    for (var b = 0; b < 4; b++) {
      var blob = S('rect', { x: 700 + b * 6, y: 196 + b * 4, width: 130, height: 80, fill: C.red, opacity: 0.12 + b * 0.05, rx: 6 }, g);
      A(blob, 0.28 + b * 0.03, 0.34 + b * 0.03); fades.push(blob);
    }
    var c3 = TX(g, 780, 320, "grow the averaging kernel:", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
    var c3b = TX(g, 780, 336, "the smear spreads and gets", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
    var c3c = TX(g, 780, 352, "broader and stronger", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
    A(c3, 0.38, 0.46); A(c3b, 0.4, 0.48); A(c3c, 0.42, 0.5); fades.push(c3, c3b, c3c);

    var chips = [
      ["degraded RGB", "+ depth", C.ink],
      ["binary masks", "", C.ink],
      ["Plucker embedding", "of ORIGINAL trajectory", C.blue],
      ["target = ORIGINAL video", "(free!)", C.teal]
    ];
    for (k = 0; k < 4; k++) {
      var cb = box(g, 40 + k * 220, 384, 205, 46, '#111823', chips[k][2]);
      if (chips[k][1]) {
        var ct1 = TX(g, 142 + k * 220, 404, chips[k][0], { 'text-anchor': 'middle', fill: chips[k][2], 'font-size': 12, 'font-weight': 700 });
        var ct2 = TX(g, 142 + k * 220, 420, chips[k][1], { 'text-anchor': 'middle', fill: chips[k][2], 'font-size': 12, 'font-weight': 700 });
        A(cb, 0.52 + k * 0.05, 0.6 + k * 0.05); A(ct1, 0.54 + k * 0.05, 0.62 + k * 0.05); A(ct2, 0.54 + k * 0.05, 0.62 + k * 0.05);
        fades.push(cb, ct1, ct2);
      } else {
        var ct = TX(g, 142 + k * 220, 412, chips[k][0], { 'text-anchor': 'middle', fill: chips[k][2], 'font-size': 12, 'font-weight': 700 });
        A(cb, 0.52 + k * 0.05, 0.6 + k * 0.05); A(ct, 0.54 + k * 0.05, 0.62 + k * 0.05);
        fades.push(cb, ct);
      }
    }
    var fin = TX(g, 40, 462, "The Plucker map describes the ORIGINAL trajectory, not the degraded one - the generator must repair the view it is shown.", { fill: C.dim, 'font-size': 13 });
    A(fin, 0.74, 0.84); fades.push(fin);

    return { update: function (t) { fadeAll(fades, t); } };
  });

  step("Frozen Backbone, Trained Handle", "Scene 5 / 6 - only a small control branch is trained", function (g) {
    var fades = [];
    chrome(g, "Frozen Backbone, Trained Handle", "the 14B video generator never changes - a small control branch learns to steer it");

    var fb = box(g, 300, 128, 400, 120, '#141a24', C.gray);
    var f1 = TX(g, 500, 158, "Wan-T2V 14B  (FROZEN)", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 16, 'font-weight': 700 });
    var f2 = TX(g, 500, 184, "DiT video generator + VAE encoder + umT5 text encoder", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
    var f3 = TX(g, 500, 206, "frozen weights - zero gradient, zero storage cost", { 'text-anchor': 'middle', fill: C.dim, 'font-size': 12 });
    A(fb, 0.0, 0.1); A(f1, 0.06, 0.14); A(f2, 0.1, 0.18); A(f3, 0.14, 0.22);
    fades.push(fb, f1, f2, f3);

    var cb = box(g, 60, 292, 280, 92, '#0f2019', C.teal);
    var c1 = TX(g, 200, 320, "Control branch (TRAINABLE)", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 15, 'font-weight': 700 });
    var c2 = TX(g, 200, 344, "encodes degraded render + depth + mask +", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
    var c3 = TX(g, 200, 360, "Plucker maps", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
    var c4 = TX(g, 200, 376, "(8x spatial, 4x temporal compression)", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
    A(cb, 0.2, 0.3); A(c1, 0.24, 0.32); A(c2, 0.28, 0.36); A(c3, 0.3, 0.38); A(c4, 0.31, 0.39);
    fades.push(cb, c1, c2, c3, c4);

    var xt = box(g, 60, 140, 180, 60, '#141a24', C.line);
    var x1 = TX(g, 150, 166, "noisy latent x_t", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 14 });
    var x2 = TX(g, 150, 186, "rectified-flow noise", { 'text-anchor': 'middle', fill: C.dim, 'font-size': 11 });
    A(xt, 0.16, 0.26); A(x1, 0.2, 0.3); A(x2, 0.22, 0.32);
    fades.push(xt, x1, x2);

    var a1 = arrow(g, 240, 170, 296, 178, C.sub);
    var a2 = arrow(g, 200, 288, 380, 252, C.teal);
    var a3 = arrow(g, 704, 188, 760, 188, C.sub);
    A(a1, 0.32, 0.4); A(a2, 0.36, 0.44); A(a3, 0.5, 0.58);
    fades.push(a1, a2, a3);

    var ob = box(g, 764, 152, 156, 72, '#101b2c', C.blue);
    var o1 = TX(g, 842, 182, "predicted", { 'text-anchor': 'middle', fill: C.blue, 'font-size': 14, 'font-weight': 700 });
    var o2 = TX(g, 842, 202, "velocity v", { 'text-anchor': 'middle', fill: C.blue, 'font-size': 14, 'font-weight': 700 });
    A(ob, 0.52, 0.6); A(o1, 0.54, 0.62); A(o2, 0.56, 0.64);
    fades.push(ob, o1, o2);

    var eq = box(g, 60, 412, 840, 56, '#111823', C.line);
    var e1 = TX(g, 480, 436, "Eq. (7):   L_gen = || f_theta(x_t, t, c_render, c_text) - v_t ||^2 ,      v_t = x_1 - x_0", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 15, 'font-family': 'monospace' });
    var e2 = TX(g, 480, 456, "stage 2: 50K iters, LR 1e-5, 32 A800s; mask-drop p = 0.2; temporal-reversal aug p = 0.5", { 'text-anchor': 'middle', fill: C.dim, 'font-size': 12 });
    A(eq, 0.6, 0.7); A(e1, 0.64, 0.74); A(e2, 0.7, 0.8);
    fades.push(eq, e1, e2);

    return { update: function (t) { fadeAll(fades, t); } };
  });

  step("Headline Numbers", "Scene 6 / 6 - Tables 1-3: comparable quality, ~6x faster", function (g) {
    var fades = [];
    chrome(g, "Headline Numbers", "comparable or better quality at 20-28 s per 81-frame video on a single A800");

    var top = TX(g, 40, 124, "PSNR up (Tables 1-3), runtime down (Table 3). Ours = NeoVerse; bars scale within each group.", { fill: C.sub, 'font-size': 13 });
    A(top, 0.0, 0.08); fades.push(top);

    var groups = [
      { x: 40, title: "VRNeRF PSNR (static)", vals: [18.02, 20.73], names: ["AnySplat", "Ours"], cols: [C.gray, C.teal], labs: ["18.02", "20.73"] },
      { x: 260, title: "ADT PSNR (dynamic)", vals: [17.42, 30.09, 32.56], names: ["MonST3R", "4DGT(pose)", "Ours"], cols: [C.gray, C.blue, C.teal], labs: ["17.42", "30.09", "32.56"] },
      { x: 480, title: "VBench imaging qual.", vals: [54.59, 58.87, 61.51], names: ["TrajCraf", "ReCamM", "Ours"], cols: [C.gray, C.blue, C.teal], labs: ["54.59", "58.87", "61.51"] },
      { x: 700, title: "Runtime s / video", vals: [146, 168, 24], names: ["TrajCraf", "ReCamM", "Ours"], cols: [C.gray, C.blue, C.teal], labs: ["146", "168", "20-28"] }
    ];
    var base = 408, hmax = 150;
    var bars = [];
    var k, i;
    for (k = 0; k < groups.length; k++) {
      var gr = groups[k];
      var hd = TX(g, gr.x + 100, 170, gr.title, { 'text-anchor': 'middle', fill: C.ink, 'font-size': 14, 'font-weight': 700 });
      A(hd, 0.06 + k * 0.04, 0.14 + k * 0.04); fades.push(hd);
      var max = 0;
      for (i = 0; i < gr.vals.length; i++) if (gr.vals[i] > max) max = gr.vals[i];
      for (i = 0; i < gr.vals.length; i++) {
        var bw = 48, bx = gr.x + 8 + i * (bw + 14);
        var bar = S('rect', { x: bx, y: base, width: bw, height: 0, fill: gr.cols[i], rx: 3 }, g);
        var vt = TX(g, bx + bw / 2, base - 8, gr.labs[i], { 'text-anchor': 'middle', fill: gr.cols[i], 'font-size': 13, 'font-weight': 700 });
        var nt = TX(g, bx + bw / 2, base + 20, gr.names[i], { 'text-anchor': 'middle', fill: C.dim, 'font-size': 11 });
        A(vt, 0.2, 0.3); A(nt, 0.16 + k * 0.04, 0.24 + k * 0.04);
        fades.push(bar, vt, nt);
        bars.push({ bar: bar, vt: vt, fh: hmax * gr.vals[i] / max, cx: bx + bw / 2, t0: 0.14 + k * 0.05 + i * 0.04 });
      }
    }
    var bl = S('line', { x1: 40, y1: base, x2: 916, y2: base, stroke: C.line, 'stroke-width': 1.5 }, g);
    A(bl, 0.1, 0.18); fades.push(bl);

    var note = TX(g, 40, 462, "TrajCraf = TrajectoryCrafter, ReCamM = ReCamMaster (81-frame videos, one A800); runtime group: lower is better.", { fill: C.dim, 'font-size': 12 });
    A(note, 0.66, 0.76); fades.push(note);

    return {
      update: function (t) {
        fadeAll(fades, t);
        var j, p, h;
        for (j = 0; j < bars.length; j++) {
          p = ease(seg(t, bars[j].t0, bars[j].t0 + 0.3));
          h = bars[j].fh * p;
          bars[j].bar.setAttribute("y", String(base - h));
          bars[j].bar.setAttribute("height", String(h));
          bars[j].vt.setAttribute("y", String(base - h - 8));
        }
      }
    };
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