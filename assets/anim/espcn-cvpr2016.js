/* ESPCN (CVPR 2016) - 5-scene explainer animation. */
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

  /* ---------- Scene 1: bicubic-first is wasteful ---------- */
  step(
    "SRCNN upscales with bicubic before it thinks: every convolution then runs on a grid r x r times larger, paying r^2 x cost for pixels interpolation invented.",
    "1080p, x3: SRCNN needs 0.435 s per frame - all convs run on the big HR grid.",
    function (g) {
      defs(g);
      chrome(g, "Bicubic-First Is Wasteful", "The SRCNN pipeline, upscaling x3");
      var fades = [];
      // LR grid 4x4
      var lr = [];
      for (var y = 0; y < 4; y++) for (var x = 0; x < 4; x++) {
        var cell = S('rect', { x: 60 + x * 24, y: 170 + y * 24, width: 22, height: 22, rx: 2, fill: '#24405a', stroke: C.line }, g);
        lr.push(A(cell, 0.02, 0.14));
      }
      fades.push(TX(g, 60, 296, "LR image, 4x4", { fill: C.sub, 'font-size': 14 }));
      fades.push(A(TX(g, 150, 198, "bicubic x3", { fill: C.orange, 'font-size': 14 }), 0.14, 0.26));
      fades.push(A(arrow(g, 160, 220, 218, 220, C.orange), 0.14, 0.26));
      // HR grid 12x12
      var hr = [];
      for (var hy = 0; hy < 12; hy++) for (var hx = 0; hx < 12; hx++) {
        var hc = S('rect', { x: 224 + hx * 14, y: 132 + hy * 14, width: 12, height: 12, rx: 1, fill: (hx % 3 === 0 && hy % 3 === 0) ? '#35608a' : '#22374c', stroke: C.line }, g);
        hr.push(A(hc, 0.2, 0.38));
      }
      fades.push(A(TX(g, 224, 328, "HR grid: 12x12 = 9x the pixels", { fill: C.sub, 'font-size': 14 }), 0.34, 0.46));
      // conv stack on HR
      var layers = [["conv 9x9x64", 24], ["conv 5x5x32", 20], ["conv 5x5x1", 16]];
      for (var i = 0; i < 3; i++) {
        var ly = 140 + i * 46;
        fades.push(A(box(g, 460, ly, 170, layers[i][1] + 14, '#1b2530', C.line), 0.4 + i * 0.06, 0.5 + i * 0.06));
        fades.push(A(TX(g, 472, ly + (layers[i][1] + 14) / 2 + 5, layers[i][0] + "  (SRCNN 9-5-5)", { fill: C.ink, 'font-size': 13 }), 0.42 + i * 0.06, 0.52 + i * 0.06));
        if (i < 2) fades.push(A(arrow(g, 545, ly + layers[i][1] + 14, 545, ly + 46, C.gray), 0.44 + i * 0.06, 0.52 + i * 0.06));
      }
      fades.push(A(arrow(g, 396, 220, 452, 172, C.gray), 0.4, 0.5));
      // cost badge
      var badge = box(g, 680, 150, 220, 120, '#2a1b22', C.red);
      fades.push(A(badge, 0.56, 0.66));
      fades.push(A(TX(g, 700, 184, "every conv costs", { fill: C.sub, 'font-size': 14 }), 0.6, 0.7));
      fades.push(A(TX(g, 700, 220, "r^2 x more work", { fill: C.red, 'font-size': 22, 'font-weight': 800 }), 0.62, 0.72));
      fades.push(A(TX(g, 700, 250, "x3 grid -> 9x conv cost", { fill: C.dim, 'font-size': 13 }), 0.66, 0.76));
      fades.push(A(TX(g, 60, 380, "Interpolation adds no information - yet all the compute happens after it.", { fill: C.ink, 'font-size': 16 }), 0.72, 0.84));
      fades.push(A(TX(g, 60, 412, "ESPCN's question: why not convolve in LR space and expand only at the end?", { fill: C.teal, 'font-size': 16, 'font-weight': 700 }), 0.8, 0.92));
      return { update: function (t) { fadeAll(fades, t); } };
    });

  /* ---------- Scene 2: ESPCN architecture ---------- */
  step(
    "ESPCN keeps every convolution in low resolution: 5x64 then 3x32 tanh layers, then one 3x3 linear layer that emits r^2 x 32 = 288 channels.",
    "2.5x fewer parameters than SRCNN; total complexity 2.5 x r^2 lower.",
    function (g) {
      defs(g);
      chrome(g, "ESPCN: Convs Stay in LR Space", "Shi et al., CVPR 2016 - architecture at r = 3");
      var fades = [];
      // LR input grid
      var lr = [];
      for (var y = 0; y < 4; y++) for (var x = 0; x < 4; x++) {
        lr.push(A(S('rect', { x: 56 + x * 22, y: 190 + y * 22, width: 20, height: 20, rx: 2, fill: '#24405a', stroke: C.line }, g), 0.02, 0.12));
      }
      fades.push(A(TX(g, 56, 310, "LR image (Y only)", { fill: C.sub, 'font-size': 13 }), 0.08, 0.18));
      fades.push(A(arrow(g, 148, 234, 196, 234, C.gray), 0.12, 0.22));
      // layer stack
      var spec = [
        ["conv 1  -  5x64, tanh", 190],
        ["conv 2  -  3x32, tanh", 140],
        ["final  -  3x3, linear", 96]
      ];
      for (var i = 0; i < 3; i++) {
        var ly = 300 - i * 74;
        fades.push(A(box(g, 200, ly - 30, spec[i][1], 44, '#1b2530', i === 2 ? C.teal : C.line), 0.16 + i * 0.08, 0.28 + i * 0.08));
        var lx = i === 2 ? 200 + spec[2][1] + 16 : 212;
        fades.push(A(TX(g, lx, ly - 3, spec[i][0], { fill: i === 2 ? C.teal : C.ink, 'font-size': 14 }), 0.2 + i * 0.08, 0.32 + i * 0.08));
        if (i < 2) fades.push(A(arrow(g, 200 + spec[i][1] / 2, ly - 30, 200 + spec[i][1] / 2, ly - 44, C.gray), 0.26 + i * 0.08, 0.34 + i * 0.08));
      }
      // LR-space bracket
      fades.push(A(S('line', { x1: 192, y1: 130, x2: 192, y2: 320, stroke: C.blue, 'stroke-width': 2 }, g), 0.36, 0.46));
      fades.push(A(TX(g, 150, 348, "all convs in LR space", { fill: C.blue, 'font-size': 13 }), 0.4, 0.5));
      // output channels note
      fades.push(A(TX(g, 200, 392, "288 = 9 x 32 output channels", { fill: C.teal, 'font-size': 15, 'font-weight': 700 }), 0.44, 0.54));
      fades.push(A(TX(g, 200, 414, "3x3 sub-pixel block per LR pixel", { fill: C.dim, 'font-size': 13 }), 0.48, 0.58));
      // comparison card
      var card = box(g, 480, 130, 420, 210, '#141d26', C.line);
      fades.push(A(card, 0.5, 0.6));
      fades.push(A(TX(g, 500, 162, "vs SRCNN 9-5-5 on the HR grid", { fill: C.sub, 'font-size': 15 }), 0.54, 0.64));
      var rows = [
        ["parameters", "2.5x smaller"],
        ["convolutions per image", "r x r fewer"],
        ["total complexity", "2.5 x r^2 lower"]
      ];
      for (var j = 0; j < 3; j++) {
        fades.push(A(TX(g, 500, 200 + j * 40, rows[j][0], { fill: C.ink, 'font-size': 15 }), 0.58 + j * 0.06, 0.68 + j * 0.06));
        fades.push(A(TX(g, 720, 200 + j * 40, rows[j][1], { fill: C.teal, 'font-size': 15, 'font-weight': 700 }), 0.6 + j * 0.06, 0.7 + j * 0.06));
      }
      fades.push(A(TX(g, 480, 386, "Last layer is linear: it regresses pixel values, not activations.", { fill: C.dim, 'font-size': 14 }), 0.78, 0.88));
      fades.push(A(TX(g, 480, 412, "tanh beats relu for this task (Table 1).", { fill: C.dim, 'font-size': 14 }), 0.84, 0.94));
      return { update: function (t) { fadeAll(fades, t); } };
    });
  /* ---------- Scene 3: periodic shuffle ---------- */
  var GC = ["#f4587a", "#f5a623", "#2dd4a7", "#5aa7f0", "#b18cf0", "#e8e04a", "#f07ab1", "#4ae0c8", "#9aa8b6"];
  step(
    "The final layer writes 288 channels per LR pixel; PS re-indexes them so every HR pixel takes the channel its own (x mod 3, y mod 3) position needs.",
    "Eq. (4): channel = 96*mod(y,3) + 32*mod(x,3) + c - a pure index permutation.",
    function (g) {
      defs(g);
      chrome(g, "Periodic Shuffle: Expand Once", "Sub-pixel convolution + PS at r = 3");
      var fades = [];
      // LR grid 4x4
      for (var y = 0; y < 4; y++) for (var x = 0; x < 4; x++) {
        fades.push(A(S('rect', { x: 60 + x * 26, y: 150 + y * 26, width: 24, height: 24, rx: 2, fill: '#24405a', stroke: C.line }, g), 0.02, 0.1));
      }
      fades.push(A(TX(g, 60, 290, "LR 4x4", { fill: C.sub, 'font-size': 14 }), 0.06, 0.16));
      fades.push(A(arrow(g, 176, 202, 226, 202, C.gray), 0.1, 0.2));
      // zoom: one LR pixel -> 3x3 channel groups
      fades.push(A(box(g, 232, 176, 52, 52, '#24405a', C.blue), 0.14, 0.24));
      fades.push(A(TX(g, 232, 254, "1 LR pixel:", { fill: C.sub, 'font-size': 13 }), 0.18, 0.28));
      fades.push(A(TX(g, 232, 272, "288 channels", { fill: C.sub, 'font-size': 13 }), 0.2, 0.3));
      fades.push(A(arrow(g, 292, 202, 330, 202, C.gray), 0.22, 0.32));
      var zoom = [];
      for (var jy = 0; jy < 3; jy++) for (var jx = 0; jx < 3; jx++) {
        var gg = 3 * jy + jx;
        var zc = S('rect', { x: 336 + jx * 38, y: 152 + jy * 38, width: 34, height: 34, rx: 4, fill: GC[gg], stroke: C.line }, g);
        zoom.push({ el: zc, gg: gg });
      }
      fades.push(A(TX(g, 336, 296, "sub-pixel (i, j)", { fill: C.sub, 'font-size': 13 }), 0.3, 0.4));
      fades.push(A(TX(g, 336, 314, "= channel group 3*j + i", { fill: C.teal, 'font-size': 13, 'font-weight': 700 }), 0.34, 0.44));
      fades.push(A(arrow(g, 462, 202, 560, 202, C.gray), 0.4, 0.5));
      fades.push(A(TX(g, 470, 186, "PS", { fill: C.teal, 'font-size': 16, 'font-weight': 800 }), 0.42, 0.52));
      // HR grid 12x12
      var hrz = [];
      for (var hy = 0; hy < 12; hy++) for (var hx = 0; hx < 12; hx++) {
        var hgg = 3 * (hy % 3) + (hx % 3);
        var hc2 = S('rect', { x: 568 + hx * 15, y: 142 + hy * 15, width: 13, height: 13, rx: 1, fill: GC[hgg], stroke: C.line }, g);
        hrz.push({ el: hc2, gg: hgg });
      }
      fades.push(A(TX(g, 568, 348, "HR 12x12", { fill: C.sub, 'font-size': 14 }), 0.46, 0.56));
      fades.push(A(TX(g, 568, 370, "same 9 colors in every 3x3 block", { fill: C.dim, 'font-size': 12 }), 0.5, 0.6));
      // formula + notes
      fades.push(A(TX(g, 60, 400, "PS(T)(x,y,c) = T( floor(x/3), floor(y/3),  96*mod(y,3) + 32*mod(x,3) + c )", { fill: C.ink, 'font-size': 15, 'font-family': 'monospace' }), 0.58, 0.68));
      fades.push(A(TX(g, 60, 430, "No interpolation network, no extra convolution - one gather by index arithmetic.", { fill: C.dim, 'font-size': 14 }), 0.64, 0.74));
      var done = A(TX(g, 60, 462, "Free at inference: the shuffle is a fixed permutation of memory, not learned compute.", { fill: C.teal, 'font-size': 14, 'font-weight': 700 }), 0.86, 0.96);
      fades.push(done);
      return {
        update: function (t) {
          fadeAll(fades, t);
          var p = seg(t, 0.1, 0.82);
          var gA = clamp(Math.floor(p * 9), 0, 8);
          var i;
          for (i = 0; i < zoom.length; i++) zoom[i].el.setAttribute('opacity', zoom[i].gg <= gA ? 1 : 0.12);
          for (i = 0; i < hrz.length; i++) hrz[i].el.setAttribute('opacity', hrz[i].gg <= gA ? 0.95 : 0.12);
        }
      };
    });

  /* ---------- Scene 4: speed ---------- */
  step(
    "On 1080p frames ESPCN needs 0.038 s at x3 and 0.029 s at x4, against 0.435 s and 0.434 s for SRCNN 9-5-5 - the r^2 tax is gone.",
    "Set14, x3: 4.7 ms per image on a K2 GPU. One forward pass, no interpolation stage.",
    function (g) {
      defs(g);
      chrome(g, "Speed on 1080p Frames", "Seconds per frame, single GPU");
      var fades = [];
      var bars = [];
      function barRow(label, val, yy, color, t0) {
        fades.push(A(TX(g, 60, yy + 19, label, { fill: C.ink, 'font-size': 15 }), t0 - 0.04, t0 + 0.06));
        var wFull = val / 0.45 * 560;
        var rect = S('rect', { x: 300, y: yy, width: 0, height: 27, rx: 4, fill: color }, g);
        var vt = TX(g, 300 + wFull + 10, yy + 19, val.toFixed(3) + " s", { fill: color, 'font-size': 15, 'font-weight': 700 });
        bars.push({ rect: rect, vt: vt, w: wFull, t0: t0 });
      }
      barRow("x3  SRCNN 9-5-5", 0.435, 130, C.red, 0.1);
      barRow("x3  ESPCN", 0.038, 170, C.teal, 0.24);
      barRow("x4  SRCNN 9-5-5", 0.434, 226, C.red, 0.42);
      barRow("x4  ESPCN", 0.029, 266, C.teal, 0.56);
      var card = box(g, 60, 330, 420, 120, '#141d26', C.line);
      fades.push(A(card, 0.7, 0.8));
      fades.push(A(TX(g, 80, 362, "Set14, x3: 4.7 ms per image (K2 GPU)", { fill: C.ink, 'font-size': 15 }), 0.74, 0.84));
      fades.push(A(TX(g, 80, 390, "One forward pass - no bicubic stage,", { fill: C.dim, 'font-size': 14 }), 0.78, 0.88));
      fades.push(A(TX(g, 80, 412, "no refinement network, no post-processing.", { fill: C.dim, 'font-size': 14 }), 0.8, 0.9));
      var card2 = box(g, 520, 330, 380, 120, '#12241f', C.teal);
      fades.push(A(card2, 0.76, 0.86));
      fades.push(A(TX(g, 540, 368, "complexity vs SRCNN:", { fill: C.sub, 'font-size': 14 }), 0.8, 0.9));
      fades.push(A(TX(g, 540, 402, "2.5 x r^2 lower", { fill: C.teal, 'font-size': 24, 'font-weight': 800 }), 0.82, 0.92));
      return {
        update: function (t) {
          fadeAll(fades, t);
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            b.rect.setAttribute('width', b.w * ease(seg(t, b.t0, b.t0 + 0.2)));
            b.vt.setAttribute('opacity', ease(seg(t, b.t0 + 0.16, b.t0 + 0.26)));
          }
        }
      };
    });
  /* ---------- Scene 5: headline ---------- */
  step(
    "ESPCN keeps the quality - benchmark average 28.11 dB at x3 vs SRCNN's 27.98 - while being the first CNN super-resolver fast enough for real-time 1080p.",
    "Convolve in LR, expand once at the end: that is the whole trick.",
    function (g) {
      defs(g);
      chrome(g, "First Real-Time CNN Super-Resolution", "PSNR held, cost collapsed - Table 2 benchmark averages");
      var fades = [];
      // x3 average bars (dB)
      TX(g, 60, 128, "Benchmark average PSNR, x3 (dB)", { fill: C.sub, 'font-size': 15 });
      var bars5 = [];
      var rows = [
        ["bicubic", 26.74, C.gray],
        ["SRCNN", 27.98, C.red],
        ["TNRD", 28.07, C.orange],
        ["ESPCN", 28.11, C.teal]
      ];
      for (var i = 0; i < 4; i++) {
        var yy = 144 + i * 44;
        fades.push(A(TX(g, 60, yy + 19, rows[i][0], { fill: C.ink, 'font-size': 15 }), 0.06 + i * 0.07, 0.14 + i * 0.07));
        var wFull = (rows[i][1] - 26.5) / 1.8 * 260;
        var rect = S('rect', { x: 200, y: yy, width: 0, height: 26, rx: 4, fill: rows[i][2] }, g);
        var vt = TX(g, 200 + wFull + 10, yy + 19, rows[i][1].toFixed(2), { fill: rows[i][2], 'font-size': 15, 'font-weight': 700 });
        fades.push(A(vt, 0.12 + i * 0.07, 0.2 + i * 0.07));
        bars5.push({ rect: rect, w: wFull, t0: 0.08 + i * 0.07 });
      }
      fades.push(A(TX(g, 60, 340, "x4 benchmark avg: ESPCN 26.53 vs SRCNN 26.38, bicubic 25.40", { fill: C.dim, 'font-size': 14 }), 0.42, 0.52));
      // headline card
      var card = box(g, 560, 128, 340, 240, '#12241f', C.teal);
      fades.push(A(card, 0.5, 0.6));
      fades.push(A(TX(g, 584, 166, "0.038 s", { fill: C.teal, 'font-size': 34, 'font-weight': 800 }), 0.54, 0.64));
      fades.push(A(TX(g, 584, 192, "per 1080p frame, x3", { fill: C.sub, 'font-size': 14 }), 0.58, 0.68));
      fades.push(A(TX(g, 584, 236, "28.11 dB", { fill: C.ink, 'font-size': 26, 'font-weight': 800 }), 0.62, 0.72));
      fades.push(A(TX(g, 584, 260, "benchmark average, x3", { fill: C.sub, 'font-size': 14 }), 0.66, 0.76));
      fades.push(A(TX(g, 584, 304, "2.5 x r^2 lower complexity", { fill: C.orange, 'font-size': 16, 'font-weight': 700 }), 0.7, 0.8));
      fades.push(A(TX(g, 584, 330, "than SRCNN 9-5-5", { fill: C.dim, 'font-size': 13 }), 0.72, 0.82));
      // takeaway
      fades.push(A(TX(g, 60, 400, "Convolve in LR, expand once at the end:", { fill: C.ink, 'font-size': 18, 'font-weight': 800 }), 0.78, 0.88));
      fades.push(A(TX(g, 60, 428, "real-time CNN super-resolution at SRCNN-level quality.", { fill: C.teal, 'font-size': 18, 'font-weight': 800 }), 0.84, 0.94));
      return {
        update: function (t) {
          fadeAll(fades, t);
          for (var i = 0; i < bars5.length; i++) {
            bars5[i].rect.setAttribute('width', bars5[i].w * ease(seg(t, bars5[i].t0, bars5[i].t0 + 0.18)));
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