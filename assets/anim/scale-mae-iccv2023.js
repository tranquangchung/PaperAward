/* Scale-MAE (ICCV 2023) - 5-scene explainer animation. */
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
  function wavePath(cy, cycles, amp) {
    var d = "M 60 " + cy;
    for (var x = 66; x <= 900; x += 6) {
      var y = cy + amp * Math.sin(2 * Math.PI * cycles * (x - 60) / 840);
      d += " L " + x + " " + y.toFixed(1);
    }
    return d;
  }

  /* ---------- Scene 1: the scale problem ---------- */
  step(
    "One ground region, two resolutions. The left image has 0.3 m pixels; the right shows the same region at 2.4 m. A plain vision transformer sees the same patch count either way - it cannot tell the scales apart.",
    "Satellite GSD ranges from 0.3 m to 1 km - one model must read very different scales.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "The scale problem", "Same ground region at 0.3 m and 2.4 m per pixel - the model sees no scale cue");
      var list = [];
      var fine = A(box(g, 90, 150, 160, 160), 0.03, 0.13); list.push(fine);
      var cols = ["#2f6f5e", "#6b5b3a", "#3d5a80"];
      for (var i = 0; i < 3; i++) {
        for (var j = 0; j < 3; j++) {
          var f = A(S('rect', { x: 98 + i * 50, y: 158 + j * 50, width: 42, height: 42, fill: cols[(i + j) % 3], opacity: 0.85 }, g), 0.12 + (i * 3 + j) * 0.012, 0.24 + (i * 3 + j) * 0.012);
          list.push(f);
        }
      }
      var rd = A(S('line', { x1: 90, y1: 230, x2: 250, y2: 230, stroke: "#0e1217", 'stroke-width': 5 }, g), 0.2, 0.3); list.push(rd);
      var l1 = A(TX(g, 170, 340, "0.3 m / pixel", { fill: C.ink, 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle' }), 0.25, 0.35); list.push(l1);
      var coarse = A(box(g, 560, 150, 160, 160), 0.33, 0.43); list.push(coarse);
      var b1 = A(S('ellipse', { cx: 610, cy: 200, rx: 42, ry: 30, fill: "#33424f", opacity: 0.9 }, g), 0.42, 0.52); list.push(b1);
      var b2 = A(S('ellipse', { cx: 675, cy: 250, rx: 38, ry: 44, fill: "#4a3b2f", opacity: 0.9 }, g), 0.45, 0.55); list.push(b2);
      var b3 = A(S('ellipse', { cx: 615, cy: 275, rx: 30, ry: 22, fill: "#2f6f5e", opacity: 0.55 }, g), 0.48, 0.58); list.push(b3);
      var l2 = A(TX(g, 640, 340, "2.4 m / pixel", { fill: C.ink, 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle' }), 0.5, 0.6); list.push(l2);
      var ar = A(arrow(g, 545, 230, 265, 230, C.sub), 0.6, 0.7); list.push(ar);
      var at = A(TX(g, 405, 212, "same ground region", { fill: C.sub, 'font-size': 15, 'text-anchor': 'middle' }), 0.62, 0.72); list.push(at);
      var note = A(TX(g, 480, 420, "Vanilla positional encodings are identical at both scales - nothing tells the model how much ground one pixel covers.", { fill: C.sub, 'font-size': 16, 'text-anchor': 'middle' }), 0.74, 0.9); list.push(note);
      return { update: function (t) { fadeAll(list, t); } };
    }
  );

  /* ---------- Scene 2: GSDPE ---------- */
  step(
    "GSDPE: the same sine-wave positional encodings, multiplied by each image's GSD over a 1 m reference. Finer pixels compress the waves; coarser pixels stretch them - so the encoder knows its own scale.",
    "GSDPE rescales the standard sine-wave encodings by g/G - waves stretch on coarse images.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "GSDPE: scale-aware positions", "Positional encodings scaled by (g / G), with G = 1 m reference");
      var list = [];
      var rows = [
        { y: 180, lab: "Vanilla PE (every image)", cycles: 4, amp: 26, col: C.gray, a: 0.05 },
        { y: 290, lab: "GSDPE, g = 0.3 m", cycles: 4 / 0.3, amp: 26, col: C.blue, a: 0.3 },
        { y: 400, lab: "GSDPE, g = 2.4 m", cycles: 4 / 2.4, amp: 30, col: C.teal, a: 0.55 }
      ];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var lab = A(TX(g, 60, r.y - 42, r.lab, { fill: C.ink, 'font-size': 16, 'font-weight': 700 }), r.a, r.a + 0.1); list.push(lab);
        var wl = A(S('line', { x1: 60, y1: r.y, x2: 900, y2: r.y, stroke: C.line, 'stroke-width': 1, 'stroke-dasharray': '4 6' }, g), r.a, r.a + 0.1); list.push(wl);
        var wv = A(S('path', { d: wavePath(r.y, r.cycles, r.amp), fill: 'none', stroke: r.col, 'stroke-width': 2.5 }, g), r.a + 0.05, r.a + 0.2); list.push(wv);
      }
      var note = A(TX(g, 480, 468, "PE is multiplied by (g / G): 0.3 m pixels -> dense waves, 2.4 m pixels -> stretched waves.", { fill: C.sub, 'font-size': 16, 'text-anchor': 'middle' }), 0.78, 0.92); list.push(note);
      return { update: function (t) { fadeAll(list, t); } };
    }
  );

  /* ---------- Scene 3: frequency-separated targets ---------- */
  step(
    "Two targets, two losses. The high-resolution image is split by frequency: a blurred low-frequency version trained with L2, and the residual edge map trained with L1.",
    "The target is split by frequency: L2 on the blurry low part, L1 on the high-frequency edges.",
    function (svg) {
      defs(svg);
      var flt = S('filter', { id: 'softB', x: '-30%', y: '-30%', width: '160%', height: '160%' }, svg);
      S('feGaussianBlur', { stdDeviation: 7 }, flt);
      var g = S('g', {}, svg);
      chrome(g, "Frequency-separated targets", "Blurry low frequencies with L2 - residual edges with L1");
      var list = [];
      var src = A(box(g, 390, 150, 180, 180), 0.03, 0.13); list.push(src);
      var s1 = A(S('rect', { x: 398, y: 158, width: 78, height: 78, fill: "#2f6f5e", opacity: 0.9 }, g), 0.1, 0.2); list.push(s1);
      var s2 = A(S('rect', { x: 484, y: 158, width: 78, height: 78, fill: "#6b5b3a", opacity: 0.9 }, g), 0.12, 0.22); list.push(s2);
      var s3 = A(S('rect', { x: 398, y: 244, width: 78, height: 78, fill: "#3d5a80", opacity: 0.9 }, g), 0.14, 0.24); list.push(s3);
      var s4 = A(S('rect', { x: 484, y: 244, width: 78, height: 78, fill: "#2f6f5e", opacity: 0.7 }, g), 0.16, 0.26); list.push(s4);
      var sl = A(TX(g, 480, 360, "High-resolution image", { fill: C.ink, 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle' }), 0.2, 0.3); list.push(sl);
      var lo = A(box(g, 90, 150, 220, 180), 0.3, 0.4); list.push(lo);
      var lg = A(S('g', { filter: 'url(#softB)' }, g), 0.38, 0.5); list.push(lg);
      S('ellipse', { cx: 160, cy: 210, rx: 55, ry: 40, fill: "#2f6f5e" }, lg);
      S('ellipse', { cx: 245, cy: 255, rx: 50, ry: 55, fill: "#6b5b3a" }, lg);
      S('ellipse', { cx: 165, cy: 285, rx: 40, ry: 28, fill: "#3d5a80" }, lg);
      var ll = A(TX(g, 200, 360, "Low frequency (blurry)", { fill: C.blue, 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle' }), 0.5, 0.6); list.push(ll);
      var ll2 = A(TX(g, 200, 384, "trained with L2", { fill: C.sub, 'font-size': 14, 'text-anchor': 'middle' }), 0.52, 0.62); list.push(ll2);
      var hi = A(box(g, 650, 150, 220, 180), 0.55, 0.65); list.push(hi);
      var eg = A(S('g', {}, g), 0.62, 0.72); list.push(eg);
      S('path', { d: 'M 670 290 L 720 220 L 770 290', fill: 'none', stroke: C.red, 'stroke-width': 2.5 }, eg);
      S('path', { d: 'M 700 290 L 700 250 L 745 250 L 745 290', fill: 'none', stroke: C.teal, 'stroke-width': 2.5 }, eg);
      S('path', { d: 'M 790 280 L 840 280 M 815 255 L 815 305', fill: 'none', stroke: C.orange, 'stroke-width': 2.5 }, eg);
      var hl = A(TX(g, 760, 360, "High frequency (edges)", { fill: C.red, 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle' }), 0.7, 0.8); list.push(hl);
      var hl2 = A(TX(g, 760, 384, "trained with L1", { fill: C.sub, 'font-size': 14, 'text-anchor': 'middle' }), 0.72, 0.82); list.push(hl2);
      var a1 = A(arrow(g, 385, 220, 318, 220), 0.32, 0.42); list.push(a1);
      var a2 = A(arrow(g, 575, 220, 642, 220), 0.57, 0.67); list.push(a2);
      var note = A(TX(g, 480, 440, "High target = original minus its blurred version - an edge map at full resolution.", { fill: C.sub, 'font-size': 16, 'text-anchor': 'middle' }), 0.82, 0.94); list.push(note);
      return { update: function (t) { fadeAll(list, t); } };
    }
  );

  /* ---------- Scene 4: pipeline ---------- */
  step(
    "Scale-MAE pipeline: a 448 px native crop is downsampled to 224 px and 75% of patches are masked; the ViT-Large encoder receives GSD-aware positions; a thin 3-layer decoder upsamples through two 2x2 stride-2 deconv layers back to full resolution.",
    "Masked patches + GSDPE into the encoder; a thin decoder reconstructs the full-resolution image.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "Pipeline", "Mask, encode with scale-aware positions, decode to full resolution");
      var list = [];
      var steps = [
        { x: 40, l1: "448 px crop", l2: "224 px, 75% masked" },
        { x: 220, l1: "ViT-Large encoder", l2: "+ GSDPE" },
        { x: 400, l1: "3-layer decoder", l2: "(thin, few layers)" },
        { x: 580, l1: "two 2x2 stride-2", l2: "deconv layers" },
        { x: 760, l1: "full-resolution", l2: "reconstruction" }
      ];
      for (var i = 0; i < steps.length; i++) {
        var s = steps[i];
        var a0 = 0.04 + i * 0.1;
        var b = A(box(g, s.x, 180, 156, 100), a0, a0 + 0.1); list.push(b);
        var t1 = A(TX(g, s.x + 78, 222, s.l1, { fill: C.ink, 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle' }), a0 + 0.03, a0 + 0.13); list.push(t1);
        var t2 = A(TX(g, s.x + 78, 248, s.l2, { fill: C.sub, 'font-size': 14, 'text-anchor': 'middle' }), a0 + 0.05, a0 + 0.15); list.push(t2);
        if (i < steps.length - 1) {
          var ar = A(arrow(g, s.x + 160, 230, s.x + 216, 230), a0 + 0.08, a0 + 0.16); list.push(ar);
        }
      }
      var o1 = A(box(g, 620, 370, 150, 64), 0.6, 0.7); list.push(o1);
      var o1t = A(TX(g, 695, 398, "L2 loss", { fill: C.blue, 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle' }), 0.63, 0.73); list.push(o1t);
      var o1s = A(TX(g, 695, 420, "vs blurry target", { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle' }), 0.65, 0.75); list.push(o1s);
      var o2 = A(box(g, 790, 370, 130, 64), 0.68, 0.78); list.push(o2);
      var o2t = A(TX(g, 855, 398, "L1 loss", { fill: C.red, 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle' }), 0.71, 0.81); list.push(o2t);
      var o2s = A(TX(g, 855, 420, "vs edge target", { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle' }), 0.73, 0.83); list.push(o2s);
      var a3 = A(arrow(g, 820, 285, 710, 362), 0.62, 0.72); list.push(a3);
      var a4 = A(arrow(g, 856, 285, 855, 362), 0.7, 0.8); list.push(a4);
      var note = A(TX(g, 300, 420, "Decoder stays thin; GPU memory goes to", { fill: C.sub, 'font-size': 15 }), 0.8, 0.9); list.push(note);
      var note2 = A(TX(g, 300, 444, "full-resolution feature maps during training.", { fill: C.sub, 'font-size': 15 }), 0.82, 0.92); list.push(note2);
      return { update: function (t) { fadeAll(list, t); } };
    }
  );

  /* ---------- Scene 5: headline results ---------- */
  step(
    "Headline: on SpaceNet v1 building segmentation, Scale-MAE reaches 78.9 mIoU - ahead of SatMAE (78.0), MAE (77.9) and ConvMAE (77.6). Frozen kNN across 8 datasets averages +5.6% over SatMAE and +2.4% over ConvMAE.",
    "SpaceNet v1 mIoU: Scale-MAE 78.9 tops SatMAE 78.0, MAE 77.9 and ConvMAE 77.6.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "Scale-aware pretraining wins", "SpaceNet v1 building mIoU (finetuned) and frozen kNN across 8 datasets");
      var list = [];
      var bars = [
        { n: "Scale-MAE", v: 78.9, c: C.teal },
        { n: "SatMAE", v: 78.0, c: C.blue },
        { n: "MAE", v: 77.9, c: C.gray },
        { n: "ConvMAE", v: 77.6, c: C.orange }
      ];
      var base = 440, maxH = 260, lo = 74, hi = 80;
      var bl = A(S('line', { x1: 60, y1: base, x2: 680, y2: base, stroke: C.line, 'stroke-width': 1 }, g), 0.02, 0.1); list.push(bl);
      var grow = [];
      for (var i = 0; i < bars.length; i++) {
        var b = bars[i];
        var x = 80 + i * 160;
        var h = (b.v - lo) / (hi - lo) * maxH;
        var r = S('rect', { x: x, y: base, width: 110, height: 0, rx: 4, fill: b.c, opacity: 0.9 }, g);
        var vt = TX(g, x + 55, base - h - 10, b.v.toFixed(1), { fill: C.ink, 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle', opacity: 0 });
        var nm = A(TX(g, x + 55, base + 26, b.n, { fill: C.sub, 'font-size': 15, 'font-weight': 700, 'text-anchor': 'middle' }), 0.05 + i * 0.08, 0.2 + i * 0.08);
        list.push(nm);
        grow.push({ r: r, vt: vt, h: h, a: 0.06 + i * 0.1, b: 0.4 + i * 0.1 });
      }
      var pb = A(box(g, 700, 160, 220, 170), 0.5, 0.62); list.push(pb);
      var p1 = A(TX(g, 810, 196, "Frozen kNN avg", { fill: C.ink, 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle' }), 0.54, 0.64); list.push(p1);
      var p2 = A(TX(g, 810, 240, "+5.6% vs SatMAE", { fill: C.teal, 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle' }), 0.6, 0.7); list.push(p2);
      var p3 = A(TX(g, 810, 274, "+2.4% vs ConvMAE", { fill: C.orange, 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle' }), 0.66, 0.76); list.push(p3);
      var p4 = A(TX(g, 810, 308, "margin grows as imagery", { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle' }), 0.72, 0.82); list.push(p4);
      var p5 = A(TX(g, 810, 326, "gets coarser", { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle' }), 0.74, 0.84); list.push(p5);
      return {
        update: function (t) {
          fadeAll(list, t);
          for (var i = 0; i < grow.length; i++) {
            var e = ease(seg(t, grow[i].a, grow[i].b));
            grow[i].r.setAttribute('height', (grow[i].h * e).toFixed(1));
            grow[i].r.setAttribute('y', (base - grow[i].h * e).toFixed(1));
            grow[i].vt.setAttribute('y', (base - grow[i].h * e - 10).toFixed(1));
            grow[i].vt.setAttribute('opacity', e.toFixed(2));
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