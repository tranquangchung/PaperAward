/* MVCNN (ICCV 2015) - 6-scene explainer animation. */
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

  /* small rendered-view thumbnail: dark card + chair silhouette */
  function viewThumb(g, list, x, y, w, h, shade, t0, t1) {
    var r = A(S('rect', { x: x, y: y, width: w, height: h, rx: 5, fill: '#131b24', stroke: C.line, opacity: 0 }, g), t0, t1);
    list.push(r);
    var cx = x + w / 2, by = y + h - 10;
    var pts = [
      [cx - 14, by], [cx - 14, by - 18], [cx + 10, by - 18], [cx + 10, by],
      [cx - 14, by - 18], [cx - 12, by - 30], [cx + 8, by - 30]
    ];
    for (var i = 0; i < pts.length - 1; i++) {
      var ln = A(S('line', { x1: pts[i][0], y1: pts[i][1], x2: pts[i + 1][0], y2: pts[i + 1][1], stroke: shade, 'stroke-width': 2, opacity: 0 }, g), t0, t1);
      list.push(ln);
    }
    var leg = A(S('line', { x1: cx - 11, y1: by, x2: cx - 11, y2: by + 6, stroke: shade, 'stroke-width': 2, opacity: 0 }, g), t0, t1);
    list.push(leg);
    return r;
  }

  /* ---------- Scene 1: virtual cameras render the views ---------- */
  step(
    "MVCNN starts by treating a 3D mesh like a photo album: 12 virtual cameras placed every 30 degrees around the object, elevated 30 degrees and aimed at its centroid, render 12 views (or 80, with in-plane rotations).",
    "12 virtual cameras around the mesh → 12 rendered views, no 3D sensor needed.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "Render the shape", "A 3D shape becomes a set of 2D views - the input any ordinary CNN can eat");
      var list = [];

      /* mesh: wireframe chair at left */
      var mx = 235, my = 300;
      var meshG = S('g', { opacity: 0 }, g);
      S('polygon', { points: (mx - 60) + "," + (my + 60) + " " + (mx + 20) + "," + (my + 78) + " " + (mx + 70) + "," + (my + 50) + " " + (mx - 5) + "," + (my + 34), fill: '#1b2530', stroke: C.blue, 'stroke-width': 1.5 }, meshG);
      S('polygon', { points: (mx - 60) + "," + (my + 60) + " " + (mx - 5) + "," + (my + 34) + " " + (mx - 5) + "," + (my - 40) + " " + (mx - 60) + "," + (my - 20), fill: '#20304a', stroke: C.blue, 'stroke-width': 1.5 }, meshG);
      S('polygon', { points: (mx - 5) + "," + (my + 34) + " " + (mx + 70) + "," + (my + 50) + " " + (mx + 70) + "," + (my - 25) + " " + (mx - 5) + "," + (my - 40), fill: '#182534', stroke: C.blue, 'stroke-width': 1.5 }, meshG);
      S('line', { x1: mx - 30, y1: my + 47, x2: mx - 30, y2: my + 95, stroke: C.blue, 'stroke-width': 1.5 }, meshG);
      S('line', { x1: mx + 40, y1: my + 62, x2: mx + 40, y2: my + 105, stroke: C.blue, 'stroke-width': 1.5 }, meshG);
      list.push(A(meshG, 0.02, 0.14));
      var mt = A(TX(g, mx, my + 135, "3D mesh (chair)", { fill: C.sub, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.06, 0.18); list.push(mt);

      /* cameras on an ellipse around the mesh */
      var angs = [0, 45, 90, 135, 180, 225, 270, 315];
      for (var i = 0; i < angs.length; i++) {
        var a = angs[i] * Math.PI / 180;
        var cx = mx + 180 * Math.cos(a); var cy = my + 8 + 105 * Math.sin(a);
        var cam = A(box(g, cx - 13, cy - 9, 26, 18, '#241d14', C.orange), 0.12 + 0.02 * i, 0.24 + 0.02 * i);
        list.push(cam);
        var ln = A(S('line', { x1: cx - 13 * Math.cos(a), y1: cy - 9 * Math.sin(a), x2: mx + 40 * Math.cos(a), y2: my + 20 * Math.sin(a), stroke: C.orange, 'stroke-width': 1, 'stroke-dasharray': '3 4', opacity: 0 }, g), 0.2, 0.34);
        list.push(ln);
      }
      var cl = A(TX(g, mx, my - 130, "virtual cameras", { fill: C.orange, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.14, 0.26); list.push(cl);

      /* right: 12 view thumbnails */
      var vx = 520, vy = 120;
      for (var r = 0; r < 4; r++) {
        for (var cI = 0; cI < 3; cI++) {
          var idx = r * 3 + cI;
          viewThumb(g, list, vx + cI * 130, vy + r * 88, 92, 72, idx % 3 === 0 ? C.teal : (idx % 3 === 1 ? C.gray : C.sub), 0.3 + idx * 0.035, 0.4 + idx * 0.035);
        }
      }
      var a12 = A(arrow(g, 425, 300, 500, 300), 0.28, 0.4); list.push(a12);
      var note = A(TX(g, 715, 480, "12 views, 30° apart (or 20 cameras × 4 rotations = 80)", { fill: C.dim, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.7, 0.82); list.push(note);

      return { update: function (t) { fadeAll(list, t); } };
    }
  );

  /* ---------- Scene 2: one shared CNN sees every view ---------- */
  step(
    "All K views go through the same CNN - one VGG-M-style network with shared weights, pretrained on ImageNet and fine-tuned on the rendered views. Fine-tuning is what makes the biggest difference.",
    "Same CNN, same weights for all 12 views: view i → feature map Vᵢ. Nothing 3D-specific yet.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "One CNN, shared weights", "A 2D backbone reused K times - the whole point: 3D data enters as ordinary images");
      var list = [];

      var views = [];
      for (var i = 0; i < 4; i++) views.push(A(viewThumb(g, list, 70, 140 + i * 82, 92, 72, C.gray, 0.02 + i * 0.03, 0.12 + i * 0.03), 0.02 + i * 0.03, 0.12 + i * 0.03));
      var dots = A(TX(g, 116, 480 - 12, "… view K", { fill: C.dim, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.14, 0.24); list.push(dots);
      for (var j = 0; j < 4; j++) {
        var ar = A(arrow(g, 168, 176 + j * 82, 296, 268 + (j - 1.5) * 22), 0.16 + j * 0.03, 0.28 + j * 0.03); list.push(ar);
      }

      var cnn = A(box(g, 300, 160, 300, 240, '#16202c', C.blue), 0.2, 0.34); list.push(cnn);
      var ct = A(TX(g, 450, 192, "Shared CNN (VGG-M)", { fill: C.ink, 'font-size': 18, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), 0.24, 0.38); list.push(ct);
      var layers = ["conv1", "conv2", "conv3", "conv4", "conv5"];
      for (var L = 0; L < 5; L++) {
        var lw = 180 - L * 22;
        var lb = A(box(g, 450 - lw / 2, 210 + L * 26, lw, 16, '#1b2530', C.line), 0.28 + L * 0.03, 0.4 + L * 0.03); list.push(lb);
        var lt = A(TX(g, 450, 222 + L * 26, layers[L], { fill: C.sub, 'font-size': 11, 'text-anchor': 'middle', opacity: 0 }), 0.28 + L * 0.03, 0.4 + L * 0.03); list.push(lt);
      }
      var sh = A(TX(g, 450, 430, "identical weights for every view", { fill: C.orange, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.46, 0.6); list.push(sh);
      var ft = A(TX(g, 450, 460, "ImageNet pretrain → fine-tune on views: big, significant gains", { fill: C.teal, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.54, 0.68); list.push(ft);

      /* right: per-view feature vectors */
      for (var v = 0; v < 4; v++) {
        var fb = A(box(g, 700, 160 + v * 78, 160, 34, '#131b24', C.line), 0.56 + v * 0.04, 0.68 + v * 0.04); list.push(fb);
        var fv = A(TX(g, 780, 182 + v * 78, "V" + (v + 1) + "  feature map", { fill: C.sub, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.58 + v * 0.04, 0.7 + v * 0.04); list.push(fv);
      }
      var arr = A(arrow(g, 604, 280, 694, 280), 0.52, 0.64); list.push(arr);
      var kd = A(TX(g, 780, 480 - 12, "… V_K", { fill: C.dim, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.72, 0.84); list.push(kd);

      return { update: function (t) { fadeAll(list, t); } };
    }
  );
  /* ---------- Scene 3: view pooling keeps the per-channel max ---------- */
  step(
    "The views must collapse into ONE descriptor. The view-pooling layer takes the element-wise maximum across all K feature maps at conv5, so every channel keeps the strongest evidence from whichever view saw it best - no parameters, no extra training.",
    "View pooling = element-wise max over K maps at conv5: K feature maps → one compact 3D descriptor.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "View pooling: max over views", "Collapse K view features into one: per-channel maximum - the aggregation MVCNN is named for");
      var list = [];
      var vals = [
        [2, 0, 1, 0, 2, 1, 0, 1, 2, 0, 1, 2],
        [1, 2, 0, 1, 0, 2, 1, 0, 1, 2, 2, 0],
        [0, 1, 2, 2, 1, 0, 2, 2, 0, 1, 0, 1]
      ];
      var shades = ['#243244', '#2c3e52', '#35506b'];
      var x0 = 130, cw = 42, ch = 26;
      var rowNames = ["V1", "V2", "V3"];
      for (var r = 0; r < 3; r++) {
        var rl = A(TX(g, 118, 152 + r * 40 + 18, rowNames[r], { fill: C.sub, 'font-size': 15, 'text-anchor': 'end', opacity: 0 }), 0.04, 0.16); list.push(rl);
        for (var c = 0; c < 12; c++) {
          var isMax = vals[r][c] === 2;
          var cell = A(S('rect', { x: x0 + c * cw, y: 152 + r * 40, width: cw - 6, height: ch - 4, rx: 3, fill: shades[vals[r][c]], stroke: isMax ? C.teal : 'none', 'stroke-width': isMax ? 2 : 0, opacity: 0 }, g), 0.06 + c * 0.02, 0.18 + c * 0.02);
          list.push(cell);
        }
      }
      var more = A(TX(g, x0 + 6 * cw, 288, "… up to V12", { fill: C.dim, 'font-size': 14, opacity: 0 }), 0.2, 0.3); list.push(more);
      for (var cc = 0; cc < 12; cc++) {
        var aw = A(arrow(g, x0 + cc * cw + 18, 296, x0 + cc * cw + 18, 330, C.teal), 0.3 + cc * 0.02, 0.42 + cc * 0.02); list.push(aw);
      }
      for (var pc = 0; pc < 12; pc++) {
        var pcell = A(S('rect', { x: x0 + pc * cw, y: 336, width: cw - 6, height: ch - 4, rx: 3, fill: C.teal, opacity: 0 }, g), 0.36 + pc * 0.025, 0.5 + pc * 0.025);
        list.push(pcell);
      }
      var pl = A(TX(g, 118, 358, "pooled", { fill: C.teal, 'font-size': 15, 'text-anchor': 'end', 'font-weight': 700, opacity: 0 }), 0.4, 0.52); list.push(pl);

      var n1 = A(TX(g, 700, 180, "per-channel max:", { fill: C.ink, 'font-size': 17, 'font-weight': 700, opacity: 0 }), 0.5, 0.62); list.push(n1);
      var n2 = A(TX(g, 700, 208, "keep the strongest activation", { fill: C.sub, 'font-size': 15, opacity: 0 }), 0.54, 0.66); list.push(n2);
      var n3 = A(TX(g, 700, 232, "across all views", { fill: C.sub, 'font-size': 15, opacity: 0 }), 0.58, 0.7); list.push(n3);
      var n4 = A(TX(g, 700, 288, "0 parameters to learn", { fill: C.orange, 'font-size': 15, opacity: 0 }), 0.64, 0.76); list.push(n4);
      var n5 = A(TX(g, 700, 314, "conv5 pools ≈1% better than", { fill: C.teal, 'font-size': 15, opacity: 0 }), 0.7, 0.82); list.push(n5);
      var n5b = A(TX(g, 700, 338, "later layers", { fill: C.teal, 'font-size': 15, opacity: 0 }), 0.72, 0.84); list.push(n5b);
      var n6 = A(TX(g, 700, 364, "(best of conv4 … fc7)", { fill: C.dim, 'font-size': 14, opacity: 0 }), 0.74, 0.86); list.push(n6);

      return { update: function (t) { fadeAll(list, t); } };
    }
  );

  /* ---------- Scene 4: one descriptor, two uses (+ learned metric) ---------- */
  step(
    "A second CNN turns the pooled map into a 4096-d fc7 descriptor. The same vector classifies (linear SVM) and retrieves (Eq. 1: nearest neighbor in descriptor space); a learned Mahalanobis projection to 128 dims lifts retrieval mAP from 62.8% to 80.2%.",
    "fc7 descriptor → SVM classification + Eq.1 retrieval; Mahalanobis 4096→128 sharpens the metric.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "One descriptor, two jobs", "The pooled map becomes a single 4096-d vector that both classifies and retrieves");
      var list = [];

      var p = A(box(g, 60, 210, 150, 120, '#131b24', C.teal), 0.02, 0.14); list.push(p);
      var pt = A(TX(g, 135, 262, "pooled", { fill: C.teal, 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), 0.04, 0.16); list.push(pt);
      var pt2 = A(TX(g, 135, 284, "view-pooled map", { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle', opacity: 0 }), 0.06, 0.18); list.push(pt2);
      var a1 = A(arrow(g, 214, 270, 286, 270), 0.1, 0.2); list.push(a1);

      var c2 = A(box(g, 290, 210, 140, 120, '#16202c', C.blue), 0.12, 0.24); list.push(c2);
      var c2t = A(TX(g, 360, 258, "CNN2", { fill: C.ink, 'font-size': 17, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), 0.14, 0.26); list.push(c2t);
      var c2t2 = A(TX(g, 360, 282, "conv+fc layers", { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle', opacity: 0 }), 0.16, 0.28); list.push(c2t2);
      var a2 = A(arrow(g, 434, 270, 506, 270), 0.2, 0.3); list.push(a2);

      var fc = A(box(g, 510, 210, 170, 120, '#241d14', C.orange), 0.24, 0.38); list.push(fc);
      var fct = A(TX(g, 595, 254, "fc7 descriptor", { fill: C.ink, 'font-size': 17, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), 0.26, 0.4); list.push(fct);
      var fct2 = A(TX(g, 595, 280, "4096 dims", { fill: C.orange, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.3, 0.44); list.push(fct2);

      /* classification branch */
      var svm = A(box(g, 750, 130, 160, 90, '#1b2530', C.line), 0.4, 0.52); list.push(svm);
      var svmT = A(TX(g, 830, 164, "linear SVM", { fill: C.ink, 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), 0.42, 0.54); list.push(svmT);
      var b1 = A(S('rect', { x: 772, y: 178, width: 60, height: 12, rx: 2, fill: C.teal, opacity: 0 }, g), 0.5, 0.6); list.push(b1);
      var b1t = A(TX(g, 840, 189, "airplane", { fill: C.sub, 'font-size': 12, opacity: 0 }), 0.5, 0.6); list.push(b1t);
      var b2 = A(S('rect', { x: 772, y: 196, width: 14, height: 12, rx: 2, fill: C.red, opacity: 0 }, g), 0.52, 0.62); list.push(b2);
      var b2t = A(TX(g, 840, 207, "dresser", { fill: C.sub, 'font-size': 12, opacity: 0 }), 0.52, 0.62); list.push(b2t);
      var a3 = A(arrow(g, 684, 240, 746, 185), 0.38, 0.48); list.push(a3);

      /* retrieval branch */
      var ret = A(box(g, 750, 330, 160, 110, '#1b2530', C.line), 0.5, 0.62); list.push(ret);
      var retT = A(TX(g, 830, 362, "Eq. 1: retrieval", { fill: C.ink, 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), 0.52, 0.64); list.push(retT);
      var retF = A(TX(g, 830, 392, "d(s,s′)=‖s−s′‖", { fill: C.sub, 'font-size': 16, 'text-anchor': 'middle', opacity: 0 }), 0.56, 0.68); list.push(retF);
      var retT2 = A(TX(g, 830, 418, "nearest neighbors", { fill: C.dim, 'font-size': 13, 'text-anchor': 'middle', opacity: 0 }), 0.6, 0.72); list.push(retT2);
      var a4 = A(arrow(g, 684, 300, 746, 370), 0.48, 0.58); list.push(a4);

      /* Mahalanobis strip */
      var mab = A(S('rect', { x: 60, y: 380, width: 620, height: 86, rx: 8, fill: 'none', stroke: C.orange, 'stroke-width': 1.5, 'stroke-dasharray': '6 5', opacity: 0 }, g), 0.62, 0.74); list.push(mab);
      var maT = A(TX(g, 80, 410, "learned metric W (Mahalanobis): 4096 → 128 dims", { fill: C.orange, 'font-size': 15, 'font-weight': 700, opacity: 0 }), 0.64, 0.76); list.push(maT);
      var maChips = [["62.8%", "per-view"], ["70.1%", "pooled"], ["80.2%", "+ metric"]];
      for (var m = 0; m < 3; m++) {
        var cxp = 90 + m * 200;
        var chip = A(box(g, cxp, 424, 170, 30, '#131b24', C.line), 0.68 + m * 0.05, 0.8 + m * 0.05); list.push(chip);
        var cnum = A(TX(g, cxp + 40, 445, maChips[m][0], { fill: C.teal, 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), 0.7 + m * 0.05, 0.82 + m * 0.05); list.push(cnum);
        var clab = A(TX(g, cxp + 110, 445, maChips[m][1], { fill: C.sub, 'font-size': 12, 'text-anchor': 'middle', opacity: 0 }), 0.72 + m * 0.05, 0.84 + m * 0.05); list.push(clab);
        if (m < 2) { var mar = A(arrow(g, cxp + 174, 439, cxp + 196, 439, C.orange), 0.72 + m * 0.05, 0.84 + m * 0.05); list.push(mar); }
      }
      var mnote = A(TX(g, 830, 470, "mAP on ModelNet40 retrieval", { fill: C.dim, 'font-size': 13, 'text-anchor': 'middle', opacity: 0 }), 0.8, 0.9); list.push(mnote);

      return { update: function (t) { fadeAll(list, t); } };
    }
  );
  /* ---------- Scene 5: saliency - what the net looked at ---------- */
  step(
    "Because everything is 2D, MVCNN can be inspected: the gradient of the score with respect to input pixels shows which views and which pixels drove the decision - on a dresser, the handles light up, and the top-3 scoring views are the ones where they are visible.",
    "Saliency maps: gradient of score vs input pixels - handles glow, top views boxed.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "What did it look at?", "Saliency maps over views: the model's evidence is visible, not a 3D black box");
      var list = [];

      var views = [
        { x: 90, glow: 0.15, box: false, lab: "view 4" },
        { x: 290, glow: 1.0, box: true, lab: "view 1 · top" },
        { x: 490, glow: 0.9, box: true, lab: "view 2 · top" },
        { x: 690, glow: 0.25, box: false, lab: "view 7" }
      ];
      for (var i = 0; i < views.length; i++) {
        var v = views[i];
        var th = viewThumb(g, list, v.x, 170, 160, 130, C.gray, 0.02 + i * 0.04, 0.14 + i * 0.04);
        /* dresser-like body with two handles */
        var body = A(S('rect', { x: v.x + 40, y: 220, width: 80, height: 66, rx: 4, fill: '#20304a', stroke: C.line, opacity: 0 }, g), 0.04 + i * 0.04, 0.16 + i * 0.04);
        list.push(body);
        var h1 = A(S('circle', { cx: v.x + 62, cy: 242, r: 5, fill: v.glow > 0.5 ? C.red : C.dim, opacity: 0 }, g), 0.1 + i * 0.05, 0.24 + i * 0.05);
        var h2 = A(S('circle', { cx: v.x + 98, cy: 242, r: 5, fill: v.glow > 0.5 ? C.red : C.dim, opacity: 0 }, g), 0.1 + i * 0.05, 0.24 + i * 0.05);
        list.push(h1); list.push(h2);
        if (v.glow > 0.5) {
          var gl1 = A(S('circle', { cx: v.x + 62, cy: 242, r: 13, fill: 'none', stroke: C.orange, 'stroke-width': 2, opacity: 0 }, g), 0.16 + i * 0.05, 0.3 + i * 0.05);
          var gl2 = A(S('circle', { cx: v.x + 98, cy: 242, r: 13, fill: 'none', stroke: C.orange, 'stroke-width': 2, opacity: 0 }, g), 0.16 + i * 0.05, 0.3 + i * 0.05);
          list.push(gl1); list.push(gl2);
        }
        var lb = A(TX(g, v.x + 80, 322, v.lab, { fill: v.box ? C.teal : C.dim, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.12 + i * 0.04, 0.26 + i * 0.04);
        list.push(lb);
        if (v.box) {
          var tb = A(S('rect', { x: v.x - 8, y: 162, width: 176, height: 146, rx: 8, fill: 'none', stroke: C.teal, 'stroke-width': 2.5, opacity: 0 }, g), 0.3 + i * 0.06, 0.44 + i * 0.06);
          list.push(tb);
        }
      }
      var n1 = A(TX(g, 480, 380, "gradient of the class score w.r.t. input pixels = per-pixel evidence", { fill: C.ink, 'font-size': 16, 'text-anchor': 'middle', opacity: 0 }), 0.5, 0.62); list.push(n1);
      var n2 = A(TX(g, 480, 412, "the dresser handles glow; the views where they are hidden score lower", { fill: C.sub, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.58, 0.7); list.push(n2);
      var n3 = A(TX(g, 480, 452, "same trick helps 2D sketch recognition: 86.3% vs 85.5% without pooling", { fill: C.teal, 'font-size': 15, 'text-anchor': 'middle', opacity: 0 }), 0.68, 0.8); list.push(n3);

      return { update: function (t) { fadeAll(list, t); } };
    }
  );
  /* ---------- Scene 6: headline - Table 1 numbers ---------- */
  step(
    "The headline from Table 1 on ModelNet40: rendered views plus view pooling lift classification from 77.3% (3D ShapeNets) to 90.1%, and retrieval mAP from 49.2% to 80.2% once the descriptor gets the learned metric.",
    "ModelNet40: classification 77.3% → 90.1%; retrieval mAP 49.2% → 80.2% with the learned metric.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "ModelNet40: views win", "Table 1 - every rendered-view method beats every native 3D representation of its day");
      var list = [];
      var base = 430, scale = 280 / 100;
      var groups = [
        { x0: 96, title: "Classification accuracy (%)", vals: [77.3, 88.6, 90.1], labs: ["3D ShapeNets", "CNN 12 views", "MVCNN 80 views"], cols: [C.gray, C.blue, C.teal] },
        { x0: 546, title: "Retrieval mAP (%)", vals: [49.2, 62.8, 80.2], labs: ["3D ShapeNets", "CNN 12 views", "MVCNN +m, 12v"], cols: [C.gray, C.blue, C.teal] }
      ];
      var bars = [];
      for (var gi = 0; gi < 2; gi++) {
        var gr = groups[gi];
        var gt = A(TX(g, gr.x0 + 114, 135, gr.title, { fill: C.ink, 'font-size': 17, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), 0.02, 0.12); list.push(gt);
        var ax = A(S('line', { x1: gr.x0 - 14, y1: base, x2: gr.x0 + 250, y2: base, stroke: C.line, 'stroke-width': 2, opacity: 0 }, g), 0.04, 0.14); list.push(ax);
        for (var b = 0; b < 3; b++) {
          var h = gr.vals[b] * scale;
          var bx = gr.x0 + b * 100;
          var t0 = 0.1 + gi * 0.06 + b * 0.1;
          var bar = S('rect', { x: bx, y: base, width: 76, height: 0, rx: 3, fill: gr.cols[b] }, g);
          bars.push({ el: bar, h: h, t0: t0, t1: t0 + 0.22 });
          var vt = A(TX(g, bx + 38, base - h - 10, gr.vals[b] + "%", { fill: gr.cols[b], 'font-size': 17, 'font-weight': 700, 'text-anchor': 'middle', opacity: 0 }), t0 + 0.2, t0 + 0.34); list.push(vt);
          var l1 = A(TX(g, bx + 38, base + 22, gr.labs[b], { fill: C.sub, 'font-size': 12, 'text-anchor': 'middle', opacity: 0 }), t0 + 0.1, t0 + 0.24); list.push(l1);
        }
      }
      var div = A(S('line', { x1: 480, y1: 120, x2: 480, y2: 470, stroke: C.line, 'stroke-width': 1, 'stroke-dasharray': '4 5', opacity: 0 }, g), 0.06, 0.16); list.push(div);
      var note = A(TX(g, 480, 478, "≈ +13 pts classification, ≈ +31 pts mAP over the best native 3D method", { fill: C.orange, 'font-size': 14, 'text-anchor': 'middle', opacity: 0 }), 0.72, 0.84); list.push(note);

      return {
        update: function (t) {
          fadeAll(list, t);
          for (var i = 0; i < bars.length; i++) {
            var p = ease(seg(t, bars[i].t0, bars[i].t1));
            bars[i].el.setAttribute('height', bars[i].h * p);
            bars[i].el.setAttribute('y', base - bars[i].h * p);
          }
        }
      };
    }
  );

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