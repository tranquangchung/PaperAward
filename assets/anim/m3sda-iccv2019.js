/* M3SDA (ICCV 2019) - 6-scene explainer animation. */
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
  function cloud(g, cx, cy, color) {
    var grp = S('g', {}, g);
    for (var i = 0; i < 22; i++) {
      var dx = ((i * 37) % 11 - 5) * 7;
      var dy = ((i * 53) % 11 - 5) * 7;
      S('circle', { cx: dx, cy: dy, r: 4, fill: color, opacity: 0.85 }, grp);
    }
    grp.setAttribute('transform', 'translate(' + cx + ',' + cy + ')');
    return grp;
  }

  /* ---------- Scene 1: N sources, one target ---------- */
  step(
    "Multi-source domain adaptation: N labeled source domains, one unlabeled target - each shifted differently. Naively pooling the sources can score WORSE than a single source (negative transfer).",
    "The multi-source setting: N labeled sources, one unlabeled target - and negative transfer is real.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "N sources, one target", "Each source is shifted differently - naive pooling can backfire");
      var list = [];
      var names = ["Source 1", "Source 2", "Source " + "N"];
      var cols = [C.blue, C.orange, C.teal];
      for (var i = 0; i < 3; i++) {
        var y = 140 + i * 110;
        var b = A(box(g, 50, y, 160, 80), 0.02 + i * 0.05, 0.12 + i * 0.05); list.push(b);
        var t1 = A(TX(g, 65, y + 28, names[i], { fill: C.ink, 'font-size': 15, 'font-weight': 700 }), 0.02 + i * 0.05, 0.12 + i * 0.05); list.push(t1);
        for (var j = 0; j < 4; j++) {
          var d = A(S('circle', { cx: 75 + j * 22, cy: y + 55, r: 5, fill: cols[i], opacity: 0.85 }), 0.02 + i * 0.05, 0.12 + i * 0.05); list.push(d);
        }
        var ar = A(arrow(g, 215, y + 40, 345, 265 + i * 15), 0.2 + i * 0.05, 0.32 + i * 0.05); list.push(ar);
      }
      var pool = A(box(g, 350, 235, 180, 100), 0.3, 0.42); list.push(pool);
      var pt = A(TX(g, 375, 275, "Pooled model", { fill: C.ink, 'font-size': 16, 'font-weight': 700 }), 0.3, 0.42); list.push(pt);
      var pt2 = A(TX(g, 370, 300, "train on D1 U ... U DN", { fill: C.sub, 'font-size': 13 }), 0.3, 0.42); list.push(pt2);
      var tgt = A(box(g, 350, 405, 180, 60, '#131b24', C.dim), 0.4, 0.5); list.push(tgt);
      tgt.setAttribute('stroke-dasharray', '6 5');
      var tt = A(TX(g, 372, 442, "Target - unlabeled", { fill: C.sub, 'font-size': 15 }), 0.4, 0.5); list.push(tt);
      var tar = A(arrow(g, 440, 400, 440, 342), 0.45, 0.55); list.push(tar);
      var res = A(box(g, 640, 240, 260, 110, '#241318', C.red), 0.55, 0.68); list.push(res);
      var r1 = A(TX(g, 662, 275, "Worse than one", { fill: C.red, 'font-size': 16, 'font-weight': 700 }), 0.55, 0.68); list.push(r1);
      var r2 = A(TX(g, 662, 300, "source alone", { fill: C.red, 'font-size': 16, 'font-weight': 700 }), 0.55, 0.68); list.push(r2);
      var r3 = A(TX(g, 662, 328, "negative transfer", { fill: C.sub, 'font-size': 14 }), 0.55, 0.68); list.push(r3);
      var rar = A(arrow(g, 535, 285, 632, 285, C.red), 0.5, 0.62); list.push(rar);
      var note = A(TX(g, 920, 390, "e.g. source-combine < source-only on DomainNet", { fill: C.dim, 'font-size': 13, 'text-anchor': 'end' }), 0.7, 0.85); list.push(note);
      return { update: function (t) { fadeAll(list, t); } };
    }
  );

  /* ---------- Scene 2: DomainNet ---------- */
  step(
    "The authors release DomainNet for this problem: 6 visual domains, 345 object categories, about 0.6M images, organized into 24 divisions so any domain can play the target role.",
    "Largest UDA dataset at publication: 6 domains, 345 categories, ~0.6M images, 24 divisions.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "DomainNet", "The benchmark built for multi-source domain adaptation");
      var list = [];
      var tiles = [
        { n: "6", l: "domains", c: C.blue },
        { n: "345", l: "categories", c: C.orange },
        { n: "0.6M", l: "images", c: C.teal },
        { n: "24", l: "divisions", c: C.red }
      ];
      for (var i = 0; i < 4; i++) {
        var x = 40 + i * 216;
        var b = A(box(g, x, 130, 200, 110), 0.03 + i * 0.06, 0.15 + i * 0.06); list.push(b);
        var nn = A(TX(g, x + 22, 185, tiles[i].n, { fill: tiles[i].c, 'font-size': 32, 'font-weight': 800 }), 0.03 + i * 0.06, 0.15 + i * 0.06); list.push(nn);
        var ll = A(TX(g, x + 22, 215, tiles[i].l, { fill: C.sub, 'font-size': 15 }), 0.03 + i * 0.06, 0.15 + i * 0.06); list.push(ll);
      }
      var doms = ["clipart", "infograph", "painting", "quickdraw", "real", "sketch"];
      for (var k = 0; k < 6; k++) {
        var cx = 40 + k * 144;
        var cb = A(box(g, cx, 290, 130, 44, '#131b24'), 0.4 + k * 0.04, 0.5 + k * 0.04); list.push(cb);
        var ct = A(TX(g, cx + 14, 318, doms[k], { fill: C.ink, 'font-size': 14 }), 0.4 + k * 0.04, 0.5 + k * 0.04); list.push(ct);
      }
      var note = A(TX(g, 40, 390, "Any of the six can be the target; the other five become the sources.", { fill: C.sub, 'font-size': 16 }), 0.72, 0.88); list.push(note);
      return { update: function (t) { fadeAll(list, t); } };
    }
  );

  /* ---------- Scene 3: the M3SDA model ---------- */
  step(
    "The model has three parts (Figure 3): a shared feature extractor G, a moment matching component aligning feature clouds, and one classifier per source. Test predictions are a weighted vote, weights from source-only accuracy on the target.",
    "M3SDA: one shared G maps every domain to a common space; the moment loss aligns them all.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "The M3SDA model", "Shared encoder G, moment matching, N classifiers");
      var list = [];
      var srcY = [130, 200, 270, 340];
      var srcL = ["Source 1", "Source 2", "...", "Source N"];
      for (var i = 0; i < 4; i++) {
        var isTxt = (i === 2);
        var b;
        if (isTxt) {
          b = A(TX(g, 85, srcY[i] + 32, srcL[i], { fill: C.dim, 'font-size': 16 }), 0.03, 0.12); list.push(b);
        } else {
          b = A(box(g, 40, srcY[i], 130, 50), 0.03 + i * 0.04, 0.13 + i * 0.04); list.push(b);
          var t1 = A(TX(g, 56, srcY[i] + 31, srcL[i], { fill: C.ink, 'font-size': 15 }), 0.03 + i * 0.04, 0.13 + i * 0.04); list.push(t1);
        }
        var ar = A(arrow(g, 175, srcY[i] + 25, 295, 250 + i * 12), 0.15 + i * 0.04, 0.27 + i * 0.04); list.push(ar);
      }
      var tb = A(box(g, 40, 415, 130, 50, '#131b24', C.dim), 0.25, 0.35); list.push(tb);
      tb.setAttribute('stroke-dasharray', '6 5');
      var tt = A(TX(g, 62, 446, "Target", { fill: C.sub, 'font-size': 15 }), 0.25, 0.35); list.push(tt);
      var tar = A(arrow(g, 175, 440, 295, 300), 0.3, 0.4); list.push(tar);
      var Gb = A(box(g, 300, 200, 150, 140, '#16202b', C.teal), 0.35, 0.47); list.push(Gb);
      var g1 = A(TX(g, 316, 258, "Feature", { fill: C.ink, 'font-size': 16, 'font-weight': 700 }), 0.35, 0.47); list.push(g1);
      var g2 = A(TX(g, 316, 282, "extractor", { fill: C.ink, 'font-size': 16, 'font-weight': 700 }), 0.35, 0.47); list.push(g2);
      var g3 = A(TX(g, 362, 314, "G", { fill: C.teal, 'font-size': 20, 'font-weight': 800 }), 0.35, 0.47); list.push(g3);
      var a1 = A(arrow(g, 455, 235, 555, 175), 0.5, 0.6); list.push(a1);
      var mm = A(box(g, 560, 110, 230, 80, '#16202b', C.orange), 0.55, 0.67); list.push(mm);
      var m1 = A(TX(g, 578, 142, "Moment matching", { fill: C.ink, 'font-size': 16, 'font-weight': 700 }), 0.55, 0.67); list.push(m1);
      var m2 = A(TX(g, 578, 168, "align every source-target and", { fill: C.sub, 'font-size': 12 }), 0.55, 0.67); list.push(m2);
      var m3 = A(TX(g, 578, 184, "source-source feature pair", { fill: C.sub, 'font-size': 12 }), 0.55, 0.67); list.push(m3);
      var a2 = A(arrow(g, 555, 165, 460, 225, C.orange), 0.6, 0.7); list.push(a2);
      var a3 = A(arrow(g, 455, 300, 555, 345), 0.62, 0.72); list.push(a3);
      var cb2 = A(box(g, 560, 310, 230, 80, '#16202b', C.blue), 0.68, 0.78); list.push(cb2);
      var c1 = A(TX(g, 578, 342, "Classifiers", { fill: C.ink, 'font-size': 16, 'font-weight': 700 }), 0.68, 0.78); list.push(c1);
      var c2 = A(TX(g, 578, 368, "C1, C2, ..., CN  (one per source)", { fill: C.sub, 'font-size': 13 }), 0.68, 0.78); list.push(c2);
      var a4 = A(arrow(g, 795, 350, 800, 350), 0.74, 0.82); list.push(a4);
      var eb = A(box(g, 805, 310, 110, 80, '#16202b'), 0.78, 0.88); list.push(eb);
      var e1 = A(TX(g, 818, 342, "Weighted", { fill: C.ink, 'font-size': 14, 'font-weight': 700 }), 0.78, 0.88); list.push(e1);
      var e2 = A(TX(g, 818, 362, "vote", { fill: C.ink, 'font-size': 14, 'font-weight': 700 }), 0.78, 0.88); list.push(e2);
      var note = A(TX(g, 40, 489, "Loss = cross-entropy on the sources  +  lambda . MD^2   (lambda = 0.5)", { fill: C.sub, 'font-size': 15 }), 0.85, 0.95); list.push(note);
      return { update: function (t) { fadeAll(list, t); } };
    }
  );

  /* ---------- Scene 4: moment discrepancy ---------- */
  step(
    "The moment discrepancy MD^2 measures squared distances between feature means (k=1) and covariances (k=2), for every source-target pair AND every source-source pair. Theorem 1 shows minimizing it bounds the worst-case target error.",
    "Squared feature-moment distances - statistical and cheap, no adversarial game.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "Moment discrepancy", "Match means and covariances of every feature pair");
      var list = [];
      var hd = A(TX(g, 40, 135, "Feature space after G", { fill: C.ink, 'font-size': 16, 'font-weight': 700 }), 0.05, 0.15); list.push(hd);
      var sc = cloud(g, 150, 265, C.orange); A(sc, 0.1, 0.22); list.push(sc);
      var tc = cloud(g, 380, 265, C.blue); A(tc, 0.1, 0.22); list.push(tc);
      var sl = A(TX(g, 150, 335, "Source i features", { fill: C.orange, 'font-size': 14, 'text-anchor': 'middle' }), 0.2, 0.3); list.push(sl);
      var tl = A(TX(g, 380, 335, "Target features", { fill: C.blue, 'font-size': 14, 'text-anchor': 'middle' }), 0.2, 0.3); list.push(tl);
      var mv = A(TX(g, 60, 400, "Training pulls each source cloud toward the target cloud", { fill: C.sub, 'font-size': 13 }), 0.3, 0.4); list.push(mv);
      var r1 = A(TX(g, 540, 140, "What gets matched (k = 1, 2):", { fill: C.ink, 'font-size': 16, 'font-weight': 700 }), 0.25, 0.35); list.push(r1);
      var r2 = A(TX(g, 540, 172, "k = 1   means of the features", { fill: C.sub, 'font-size': 14 }), 0.3, 0.4); list.push(r2);
      var r3 = A(TX(g, 540, 198, "k = 2   covariances of the features", { fill: C.sub, 'font-size': 14 }), 0.35, 0.45); list.push(r3);
      var r4 = A(TX(g, 540, 238, "every source-target pair is matched", { fill: C.teal, 'font-size': 14 }), 0.4, 0.5); list.push(r4);
      var r5 = A(TX(g, 540, 264, "every source-source pair is matched too", { fill: C.teal, 'font-size': 14 }), 0.45, 0.55); list.push(r5);
      var r6 = A(TX(g, 540, 304, "Theorem 1: minimizing MD^2 bounds", { fill: C.ink, 'font-size': 14 }), 0.5, 0.6); list.push(r6);
      var r7 = A(TX(g, 540, 326, "the worst-case error on the target", { fill: C.ink, 'font-size': 14 }), 0.55, 0.65); list.push(r7);
      var f1 = A(TX(g, 60, 440, "Moment discrepancy (Eq. 1):", { fill: C.ink, 'font-size': 14, 'font-weight': 700 }), 0.6, 0.7); list.push(f1);
      var f2 = A(TX(g, 60, 464, "MD^2 = SUM_k [ (1/N) SUM_i ||E(X_i^k) - E(X_T^k)||^2  +  N/(N-1) SUM_{i<j} ||E(X_i^k) - E(X_j^k)||^2 ]", { fill: C.sub, 'font-size': 13 }), 0.65, 0.8); list.push(f2);
      return {
        update: function (t) {
          fadeAll(list, t);
          var cx = lerp(150, 300, ease(seg(t, 0.15, 0.7)));
          sc.setAttribute('transform', 'translate(' + cx + ',265)');
        }
      };
    }
  );

  /* ---------- Scene 5: M3SDA-beta ---------- */
  step(
    "M3SDA-beta alternates three steps: align moments with cross-entropy; freeze the encoder and train extra heads to maximize disagreement on the target; then train the encoder to minimize that L1 disagreement. Repeat.",
    "Disagreement between classifiers on unlabeled target data drives alignment - M3SDA-beta.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "M3SDA-beta", "Discrepancy-based training - the paper's best model");
      var list = [];
      var c1b = A(box(g, 40, 130, 260, 170, '#16202b', C.orange), 0.05, 0.15); list.push(c1b);
      var t1 = A(TX(g, 58, 165, "1 . Align moments", { fill: C.orange, 'font-size': 16, 'font-weight': 700 }), 0.1, 0.2); list.push(t1);
      var l1 = A(TX(g, 58, 197, "Train G + classifiers C_i", { fill: C.sub, 'font-size': 13 }), 0.15, 0.25); list.push(l1);
      var l2 = A(TX(g, 58, 217, "with cross-entropy loss", { fill: C.sub, 'font-size': 13 }), 0.15, 0.25); list.push(l2);
      var l3 = A(TX(g, 58, 237, "+ lambda * MD^2  (lambda = 0.5)", { fill: C.sub, 'font-size': 13 }), 0.15, 0.25); list.push(l3);
      var a1 = A(arrow(g, 305, 215, 345, 215), 0.25, 0.35); list.push(a1);
      var c2b = A(box(g, 350, 130, 260, 170, '#16202b', C.red), 0.3, 0.4); list.push(c2b);
      var t2 = A(TX(g, 368, 165, "2 . Disagree", { fill: C.red, 'font-size': 16, 'font-weight': 700 }), 0.35, 0.45); list.push(t2);
      var m1 = A(TX(g, 368, 197, "Freeze G.", { fill: C.sub, 'font-size': 13 }), 0.4, 0.5); list.push(m1);
      var m2 = A(TX(g, 368, 217, "Train new heads C_i' on the target", { fill: C.sub, 'font-size': 13 }), 0.4, 0.5); list.push(m2);
      var m3 = A(TX(g, 368, 237, "to MAXIMIZE |P(C_i) - P(C_i')|", { fill: C.sub, 'font-size': 13 }), 0.4, 0.5); list.push(m3);
      var a2 = A(arrow(g, 615, 215, 655, 215), 0.5, 0.6); list.push(a2);
      var c3b = A(box(g, 660, 130, 260, 170, '#16202b', C.teal), 0.55, 0.65); list.push(c3b);
      var t3 = A(TX(g, 678, 165, "3 . Agree", { fill: C.teal, 'font-size': 16, 'font-weight': 700 }), 0.6, 0.7); list.push(t3);
      var n1 = A(TX(g, 678, 197, "Freeze C_i'.", { fill: C.sub, 'font-size': 13 }), 0.65, 0.75); list.push(n1);
      var n2 = A(TX(g, 678, 217, "Train G to MINIMIZE that", { fill: C.sub, 'font-size': 13 }), 0.65, 0.75); list.push(n2);
      var n3 = A(TX(g, 678, 237, "L1 disagreement on the target", { fill: C.sub, 'font-size': 13 }), 0.65, 0.75); list.push(n3);
      var al = A(arrow(g, 790, 330, 170, 330, C.gray), 0.7, 0.8); list.push(al);
      var lp = A(TX(g, 320, 356, "repeat periodically until stable", { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle' }), 0.75, 0.85); list.push(lp);
      var nt = A(TX(g, 40, 430, "Only unlabeled target data is needed - the heads disagree, and G learns to fix it.", { fill: C.sub, 'font-size': 14 }), 0.8, 0.9); list.push(nt);
      return { update: function (t) { fadeAll(list, t); } };
    }
  );

  /* ---------- Scene 6: headline results (LAST) ---------- */
  step(
    "Headline results. Left: digits multi-source average over the five transfers - source-only 77.71%, MCD 86.10%, M3SDA 86.13%, M3SDA-beta 87.65%. Right: DomainNet average - M3SDA* 40.8%, M3SDA 41.5%, M3SDA-beta 42.6%.",
    "M3SDA-beta tops digits at 87.65% and DomainNet at 42.6% - source-only digits: 77.71%.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "Headline results", "M3SDA-beta is the best model on both benchmarks");
      var list = [];
      var tL = A(TX(g, 70, 140, "Digits . multi-source Avg (Table 2)", { fill: C.ink, 'font-size': 16, 'font-weight': 700 }), 0.05, 0.15); list.push(tL);
      var div = A(S('line', { x1: 500, y1: 120, x2: 500, y2: 470, stroke: C.line, 'stroke-width': 1 }, g), 0.05, 0.15); list.push(div);
      var tR = A(TX(g, 560, 140, "DomainNet . multi-source Avg (Table 5)", { fill: C.ink, 'font-size': 16, 'font-weight': 700 }), 0.05, 0.15); list.push(tR);
      var baseL = A(S('line', { x1: 50, y1: 430, x2: 430, y2: 430, stroke: C.gray, 'stroke-width': 1.5 }, g), 0.1, 0.2); list.push(baseL);
      var baseR = A(S('line', { x1: 540, y1: 430, x2: 880, y2: 430, stroke: C.gray, 'stroke-width': 1.5 }, g), 0.1, 0.2); list.push(baseR);
      var L = [
        { name: "Source-only", v: 77.71, col: C.gray, x: 70, dp: 2 },
        { name: "MCD", v: 86.10, col: C.blue, x: 160, dp: 2 },
        { name: "M3SDA", v: 86.13, col: C.blue, x: 250, dp: 2 },
        { name: "M3SDA-\u03b2", v: 87.65, col: C.teal, x: 340, dp: 2 }
      ];
      var R = [
        { name: "M3SDA*", v: 40.8, col: C.blue, x: 580, dp: 1 },
        { name: "M3SDA", v: 41.5, col: C.blue, x: 680, dp: 1 },
        { name: "M3SDA-\u03b2", v: 42.6, col: C.teal, x: 780, dp: 1 }
      ];
      var bars = [];
      var i, it;
      for (i = 0; i < L.length; i++) {
        it = L[i];
        var hL = (it.v - 70) * 4.5;
        var rL = A(S('rect', { x: it.x, y: 430, width: 64, height: 0, rx: 3, fill: it.col }, g), 0.1 + 0.12 * i, 0.2 + 0.12 * i); list.push(rL);
        var vL = A(TX(g, it.x + 32, 430 - hL - 8, it.v.toFixed(it.dp), { fill: C.ink, 'font-size': 13, 'text-anchor': 'middle', 'font-weight': 700 }), 0.4 + 0.12 * i, 0.55 + 0.12 * i); list.push(vL);
        var nL = A(TX(g, it.x + 32, 452, it.name, { fill: C.sub, 'font-size': 12, 'text-anchor': 'middle' }), 0.35 + 0.1 * i, 0.5 + 0.1 * i); list.push(nL);
        bars.push({ el: rL, h: hL, i: bars.length });
      }
      for (i = 0; i < R.length; i++) {
        it = R[i];
        var hR = (it.v - 38) * 12;
        var rR = A(S('rect', { x: it.x, y: 430, width: 64, height: 0, rx: 3, fill: it.col }, g), 0.1 + 0.12 * i, 0.2 + 0.12 * i); list.push(rR);
        var vR = A(TX(g, it.x + 32, 430 - hR - 8, it.v.toFixed(it.dp), { fill: C.ink, 'font-size': 13, 'text-anchor': 'middle', 'font-weight': 700 }), 0.4 + 0.12 * i, 0.55 + 0.12 * i); list.push(vR);
        var nR = A(TX(g, it.x + 32, 452, it.name, { fill: C.sub, 'font-size': 12, 'text-anchor': 'middle' }), 0.35 + 0.1 * i, 0.5 + 0.1 * i); list.push(nR);
        bars.push({ el: rR, h: hR, i: bars.length });
      }
      var zL = A(TX(g, 50, 478, "axis from 70%", { fill: C.dim, 'font-size': 12 }), 0.3, 0.4); list.push(zL);
      var zR = A(TX(g, 540, 478, "axis from 38%", { fill: C.dim, 'font-size': 12 }), 0.3, 0.4); list.push(zR);
      return {
        update: function (t) {
          fadeAll(list, t);
          for (var j = 0; j < bars.length; j++) {
            var b = bars[j];
            var e = ease(seg(t, 0.1 + 0.06 * b.i, 0.45 + 0.06 * b.i));
            b.el.setAttribute('height', b.h * e);
            b.el.setAttribute('y', 430 - b.h * e);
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