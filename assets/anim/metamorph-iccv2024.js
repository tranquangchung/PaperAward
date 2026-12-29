(function () {
  'use strict';
  var C = { bg: '#0e1217', panel: '#16202b', ink: '#eef3f8', sub: '#9aa8b6', dim: '#66737f', line: '#27313d', teal: '#2dd4a7', red: '#f4587a', orange: '#f5a623', blue: '#5aa7f0', purple: '#c084fc', grey: '#3d4956' };
  var DUR = 2600, HOLD = 500;
  var NS = 'http://www.w3.org/2000/svg';
  function S(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function TX(parent, x, y, str, attrs) { var a = attrs || {}; a.x = x; a.y = y; var e = S('text', a, parent); e.textContent = str; return e; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function ease(t) { return t * t * (3 - 2 * t); }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function box(g, x, y, w, h, fill, stroke, rx) {
    return S('rect', { x: x, y: y, width: w, height: h, rx: rx == null ? 8 : rx, fill: fill || C.panel, stroke: stroke || C.line, 'stroke-width': 1.4 }, g);
  }
  function arr(g, x1, y1, x2, y2, color) {
    return S('path', { d: 'M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2, stroke: color || C.dim, 'stroke-width': 1.6, fill: 'none', 'marker-end': 'url(#arr)' }, g);
  }
  // sequential reveal helper: parts = [{g: <g element>, a: startT, b: endT}]
  function reveal(parts, t) {
    for (var i = 0; i < parts.length; i++) parts[i].g.setAttribute('opacity', ease(seg(t, parts[i].a, parts[i].b)).toFixed(3));
  }

  // ---------------- Scene 1: VPiT architecture ----------------
  step('One trunk, two heads', 'VPiT: frozen SigLIP -> 64 interpolated tokens -> LLaMA-3.1 8B -> text head or vision head', function (g) {
    var parts = [];
    function N(x, y, w, h, l1, l2, fill, stroke, a, b, fs) {
      var n = S('g', {}, g);
      box(n, x, y, w, h, fill, stroke);
      TX(n, x + w / 2, y + (l2 ? h / 2 - 4 : h / 2 + 4), l1, { 'text-anchor': 'middle', fill: C.ink, 'font-size': fs || 12, 'font-weight': 600 });
      if (l2) TX(n, x + w / 2, y + h / 2 + 14, l2, { 'text-anchor': 'middle', fill: C.sub, 'font-size': 10 });
      parts.push({ g: n, a: a, b: b });
      return n;
    }
    // image with glyph
    var img = S('g', {}, g);
    box(img, 50, 200, 100, 76, C.panel, C.line);
    S('circle', { cx: 74, cy: 224, r: 7, fill: C.orange }, img);
    S('path', { d: 'M58,266 L92,232 L112,252 L128,238 L142,266 Z', fill: C.blue, opacity: 0.85 }, img);
    TX(img, 100, 292, 'Image', { 'text-anchor': 'middle', fill: C.sub, 'font-size': 11 });
    parts.push({ g: img, a: 0, b: 0.08 });
    var e1 = S('g', {}, g); arr(e1, 154, 238, 196, 238); parts.push({ g: e1, a: 0.06, b: 0.14 });
    N(200, 206, 160, 64, 'SigLIP ViT-SO400M-14', '@384px - frozen vision encoder', C.panel, C.line, 0.08, 0.18, 11.5);
    var e2 = S('g', {}, g); arr(e2, 364, 238, 404, 238); parts.push({ g: e2, a: 0.16, b: 0.24 });
    N(408, 206, 130, 64, 'Interpolate', 'to m = 64 tokens', C.panel, C.teal, 0.2, 0.3);
    var e3 = S('g', {}, g); arr(e3, 542, 238, 580, 238); parts.push({ g: e3, a: 0.28, b: 0.36 });
    N(584, 206, 110, 64, 'Adapter', 'MLP', C.panel, C.line, 0.32, 0.42);
    var e4 = S('g', {}, g); arr(e4, 698, 238, 736, 238); parts.push({ g: e4, a: 0.4, b: 0.48 });
    N(740, 196, 170, 84, 'LLaMA-3.1 8B', 'decoder trunk', '#12233a', C.blue, 0.44, 0.56, 13);
    N(740, 118, 170, 40, 'User question + instruction', null, C.panel, C.line, 0.5, 0.6, 11);
    var e5 = S('g', {}, g); arr(e5, 825, 160, 825, 192); parts.push({ g: e5, a: 0.56, b: 0.62 });
    var e6 = S('g', {}, g);
    S('path', { d: 'M785,282 C 720,320 660,330 610,354', stroke: C.dim, 'stroke-width': 1.6, fill: 'none', 'marker-end': 'url(#arr)' }, e6);
    S('path', { d: 'M855,282 C 840,315 820,330 806,354', stroke: C.dim, 'stroke-width': 1.6, fill: 'none', 'marker-end': 'url(#arr)' }, e6);
    parts.push({ g: e6, a: 0.58, b: 0.68 });
    N(430, 358, 230, 62, 'Text head', 'cross-entropy on response tokens', C.panel, C.teal, 0.62, 0.72, 13);
    N(700, 358, 200, 62, 'Vision head', 'cosine on 64 visual tokens', C.panel, C.purple, 0.66, 0.76, 13);
    N(170, 362, 190, 52, 'Answer (words)', null, C.panel, C.line, 0.7, 0.8, 12);
    var e7 = S('g', {}, g); arr(e7, 428, 388, 364, 388); parts.push({ g: e7, a: 0.74, b: 0.8 });
    N(700, 442, 200, 44, 'SD1.5 diffusion decoder', 'renders image (CFG 0.7)', C.panel, C.orange, 0.78, 0.88, 11);
    var e8 = S('g', {}, g); arr(e8, 800, 422, 800, 438); parts.push({ g: e8, a: 0.84, b: 0.9 });
    // traveling token dot along the vision path
    var dot = S('circle', { cx: 0, cy: 0, r: 5, fill: C.teal, opacity: 0 }, g);
    var pts = [[100, 238], [280, 238], [473, 238], [639, 238], [825, 238], [806, 358], [800, 442]];
    function along(u) {
      var f = u * (pts.length - 1), i = Math.min(Math.floor(f), pts.length - 2), k = f - i;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
    }
    return {
      update: function (t) {
        reveal(parts, t);
        var u = seg(t, 0.9, 1);
        if (u > 0 && u < 1) { var p = along(ease(u)); dot.setAttribute('cx', p[0]); dot.setAttribute('cy', p[1]); dot.setAttribute('opacity', 0.95); }
        else dot.setAttribute('opacity', 0);
      }
    };
  });

  // ---------------- Scene 2: generation is cheap to unlock ----------------
  step('Generation is cheap to unlock', 'About 5k image-caption pairs unlock generation; ~200k stabilize it; generation-only training (3M) plateaus near FID 40', function (g) {
    var parts = [];
    // left: loss diagram on a token strip
    var lg = S('g', {}, g);
    TX(lg, 250, 140, 'Training signal on one sequence', { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
    var cells = [['Q', C.grey, 0], ['img', C.purple, 1], ['R', C.teal, 2]];
    for (var i = 0; i < 3; i++) {
      var x = 90 + i * 110;
      box(lg, x, 160, 100, 46, C.panel, cells[i][1]);
      TX(lg, x + 50, 188, i === 1 ? '64 visual tokens' : (i === 0 ? 'question tokens' : 'response tokens'), { 'text-anchor': 'middle', fill: C.ink, 'font-size': 10.5 });
    }
    TX(lg, 250, 236, 'vision head predicts the img cells', { 'text-anchor': 'middle', fill: C.dim, 'font-size': 10.5 });
    parts.push({ g: lg, a: 0, b: 0.2 });
    var l1 = S('g', {}, g);
    box(l1, 90, 268, 320, 56, C.panel, C.teal);
    TX(l1, 250, 292, 'L_text: cross-entropy', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 12, 'font-weight': 600 });
    TX(l1, 250, 312, 'on response tokens only', { 'text-anchor': 'middle', fill: C.sub, 'font-size': 10.5 });
    parts.push({ g: l1, a: 0.16, b: 0.34 });
    var l2 = S('g', {}, g);
    box(l2, 90, 344, 320, 56, C.panel, C.purple);
    TX(l2, 250, 368, 'L_vis: 1 - cosine similarity', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 12, 'font-weight': 600 });
    TX(l2, 250, 388, 'predicted vs target visual tokens', { 'text-anchor': 'middle', fill: C.sub, 'font-size': 10.5 });
    parts.push({ g: l2, a: 0.3, b: 0.48 });
    // right: three stat cards
    var cards = [
      ['~5k', 'generation pairs', 'generation is unlocked', C.teal],
      ['~200k', 'generation pairs', 'generation stabilizes', C.blue],
      ['3M', 'generation-only training', 'FID plateaus near 40', C.red]
    ];
    for (var j = 0; j < 3; j++) {
      var cy = 150 + j * 100, cg = S('g', {}, g);
      box(cg, 500, cy, 400, 82, C.panel, C.line);
      TX(cg, 530, cy + 42, cards[j][0], { fill: cards[j][3], 'font-size': 26, 'font-weight': 700 });
      TX(cg, 640, cy + 34, cards[j][1], { fill: C.ink, 'font-size': 12.5 });
      TX(cg, 640, cy + 56, cards[j][2], { fill: C.sub, 'font-size': 11.5 });
      parts.push({ g: cg, a: 0.4 + j * 0.16, b: 0.54 + j * 0.16 });
    }
    var note = S('g', {}, g);
    TX(note, 700, 462, 'Generation data is the smallest slice of the whole mixture - the LLM prior does the rest.', { 'text-anchor': 'middle', fill: C.dim, 'font-size': 11 });
    parts.push({ g: note, a: 0.88, b: 1 });
    return { update: function (t) { reveal(parts, t); } };
  });

  // ---------------- Scene 3: data mixture ----------------
  step('The instruction-tuning mixture', 'An understanding-heavy mix - Cambrian-7M, MetaCLIP, video, thinking, editing - plus a tiny generation slice', function (g) {
    var chips = [
      ['Cambrian-7M', 'multimodal instruction data'],
      ['MetaCLIP', 'up to 5M image-text pairs, QA-formatted'],
      ['VideoStar + ShareVideo', 'video QA, frames at 1 FPS'],
      ['SSv2 + HowTo100M', 'video prediction'],
      ['VStar + Visualization-of-Thought', 'visual thinking'],
      ['InstructPix2Pix + Aurora', 'image editing'],
      ['Generation pairs', 'as few as ~5k unlock generation']
    ];
    var parts = [];
    TX(g, 480, 132, 'Training data (paper Section 2.2)', { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
    for (var i = 0; i < chips.length; i++) {
      var col = i % 2, row = Math.floor(i / 2);
      var x = 60 + col * 430, y = 156 + row * 76;
      var last = i === chips.length - 1;
      var cg = S('g', {}, g);
      box(cg, x, y, 410, 60, last ? '#122b24' : C.panel, last ? C.teal : C.line);
      TX(cg, x + 20, y + 26, chips[i][0], { fill: last ? C.teal : C.ink, 'font-size': 13, 'font-weight': 600 });
      TX(cg, x + 20, y + 46, chips[i][1], { fill: C.sub, 'font-size': 11 });
      parts.push({ g: cg, a: 0.05 + i * 0.1, b: 0.17 + i * 0.1 });
    }
    var note = S('g', {}, g);
    TX(note, 480, 452, 'Frozen SigLIP + trained adapter/LLM; instruction tuning runs one epoch on H100s with DeepSpeed Zero-3.', { 'text-anchor': 'middle', fill: C.dim, 'font-size': 11 });
    parts.push({ g: note, a: 0.82, b: 0.95 });
    return { update: function (t) { reveal(parts, t); } };
  });

  // ---------------- Scene 4: backbone table (Table 7) ----------------
  step('Same recipe, three backbones', 'Paper Table 7: one data recipe (7M VQA + 1M generation pairs), three LLM backbones', function (g) {
    var rows = [
      ['LLaMA-3 8B', 55.8, 14.5, C.blue, 0.05, ''],
      ['LLaMA-3.1 8B', 56.7, 13.2, C.teal, 0.22, 'the paper default'],
      ['LLaMA-3 70B', 60.7, 13.8, C.blue, 0.39, '']
    ];
    TX(g, 480, 132, 'Understanding average (nine ImageQA benchmarks) and COCO FID', { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
    var parts = [], items = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], y = 158 + i * 92;
      var rg = S('g', {}, g);
      box(rg, 60, y, 840, 76, C.panel, r[3] === C.teal ? C.teal : C.line);
      TX(rg, 84, y + 32, r[0], { fill: r[3] === C.teal ? C.teal : C.ink, 'font-size': 14, 'font-weight': 600 });
      TX(rg, 84, y + 54, r[5], { fill: C.dim, 'font-size': 10.5 });
      TX(rg, 318, y + 32, 'AVG', { 'text-anchor': 'end', fill: C.dim, 'font-size': 10 });
      TX(rg, 318, y + 56, 'FID', { 'text-anchor': 'end', fill: C.dim, 'font-size': 10 });
      var avgBar = S('rect', { x: 330, y: y + 20, height: 14, rx: 3, fill: r[3], width: 0 }, rg);
      var avgTx = TX(rg, 338, y + 32, String(r[1]), { fill: C.ink, 'font-size': 12, opacity: 0 });
      var fidBar = S('rect', { x: 330, y: y + 46, height: 12, rx: 3, fill: C.red, width: 0 }, rg);
      var fidTx = TX(rg, 338, y + 56, String(r[2]), { fill: C.ink, 'font-size': 11, opacity: 0 });
      parts.push({ g: rg, a: r[4], b: r[4] + 0.14 });
      items.push({
        avgBar: avgBar, avgTx: avgTx, avgMax: r[1] / 70 * 380,
        fidBar: fidBar, fidTx: fidTx, fidMax: r[2] / 20 * 250, a: r[4] + 0.06
      });
    }
    var note = S('g', {}, g);
    TX(note, 480, 452, 'The newer 8B (LLaMA-3.1) beats the older 8B on both axes; 70B pushes the average to 60.7.', { 'text-anchor': 'middle', fill: C.dim, 'font-size': 11 });
    parts.push({ g: note, a: 0.72, b: 0.85 });
    return {
      update: function (t) {
        reveal(parts, t);
        for (var k = 0; k < items.length; k++) {
          var it = items[k], u = ease(seg(t, it.a, it.a + 0.16));
          it.avgBar.setAttribute('width', (it.avgMax * u).toFixed(1));
          it.fidBar.setAttribute('width', (it.fidMax * u).toFixed(1));
          it.avgTx.setAttribute('x', (338 + it.avgMax * u).toFixed(1));
          it.fidTx.setAttribute('x', (338 + it.fidMax * u).toFixed(1));
          it.avgTx.setAttribute('opacity', u.toFixed(2));
          it.fidTx.setAttribute('opacity', u.toFixed(2));
        }
      }
    };
  });

  // ---------------- Scene 5: Finding 4 correlations ----------------
  step('Finding 4: what transfers to generation', 'Pearson correlation between each understanding group and generation quality, across mixtures and model sizes', function (g) {
    var rows = [
      ['General VQA', 'Seed-Bench', 0.94, '0.94', C.teal],
      ['Vision-centric', 'MMBench', 0.86, '0.86', C.teal],
      ['Text & chart VQA', 'ChartQA, TextVQA', 0.85, 'above 0.85', C.blue],
      ['High-resolution', 'VStar, MMVP', 0.70, 'around 0.7', C.orange],
      ['Knowledge VQA', 'MMMU', 0.12, 'weak', C.grey]
    ];
    TX(g, 480, 132, 'Understanding group  ->  Pearson rho with generation quality', { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
    var parts = [], items = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], y = 158 + i * 54;
      var rg = S('g', {}, g);
      TX(rg, 70, y + 16, r[0], { fill: C.ink, 'font-size': 12.5, 'font-weight': 600 });
      TX(rg, 70, y + 36, r[1], { fill: C.dim, 'font-size': 10.5 });
      var bar = S('rect', { x: 330, y: y + 8, height: 22, rx: 4, fill: r[4], width: 0 }, rg);
      var tx = TX(rg, 340, y + 25, r[3], { fill: C.ink, 'font-size': 11.5, opacity: 0 });
      parts.push({ g: rg, a: 0.05 + i * 0.13, b: 0.16 + i * 0.13 });
      items.push({ bar: bar, tx: tx, max: r[2] * 420, a: 0.1 + i * 0.13 });
    }
    var note = S('g', {}, g);
    TX(note, 480, 452, 'Stronger general understanding predicts better generation; knowledge-VQA strength barely does.', { 'text-anchor': 'middle', fill: C.dim, 'font-size': 11 });
    parts.push({ g: note, a: 0.78, b: 0.9 });
    return {
      update: function (t) {
        reveal(parts, t);
        for (var k = 0; k < items.length; k++) {
          var it = items[k], u = ease(seg(t, it.a, it.a + 0.16));
          it.bar.setAttribute('width', (it.max * u).toFixed(1));
          it.tx.setAttribute('x', (340 + it.max * u).toFixed(1));
          it.tx.setAttribute('opacity', u.toFixed(2));
        }
      }
    };
  });

  // ---------------- Scene 6: headline result ----------------
  step('One 8B model, both jobs', 'MetaMorph (LLaMA-3.1 8B): MMBench-EN 75.2 - SEED 71.8 - MV-Bench 48.8 - COCO FID 11.8', function (g) {
    var fid = [
      ['Transfusion', 6.7, C.blue, 'unified'],
      ['Janus', 8.5, C.blue, 'unified'],
      ['Stable Diffusion 1.5', 9.6, C.grey, 'generation-only'],
      ['MetaMorph', 11.8, C.orange, 'unified, 8B']
    ];
    TX(g, 235, 138, 'COCO-30K FID (lower is better)', { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
    var parts = [], items = [];
    for (var i = 0; i < fid.length; i++) {
      var r = fid[i], y = 162 + i * 62;
      var rg = S('g', {}, g);
      TX(rg, 60, y + 18, r[0], { fill: r[3].indexOf('MetaMorph') >= 0 ? C.orange : C.ink, 'font-size': 12.5, 'font-weight': 600 });
      TX(rg, 60, y + 36, r[3], { fill: C.dim, 'font-size': 10 });
      var bar = S('rect', { x: 240, y: y + 8, height: 20, rx: 4, fill: r[2], width: 0 }, rg);
      var tx = TX(rg, 250, y + 24, String(r[1]), { fill: C.ink, 'font-size': 12, opacity: 0 });
      parts.push({ g: rg, a: 0.04 + i * 0.1, b: 0.14 + i * 0.1 });
      items.push({ bar: bar, tx: tx, max: r[1] / 15 * 210, a: 0.08 + i * 0.1 });
    }
    var rg2 = S('g', {}, g);
    box(rg2, 560, 150, 340, 262, C.panel, C.teal);
    TX(rg2, 730, 180, 'MetaMorph understanding (Table 1)', { 'text-anchor': 'middle', fill: C.teal, 'font-size': 12.5, 'font-weight': 600 });
    var stats = [['MMBench-EN', '75.2'], ['SEED', '71.8'], ['MMMU', '41.8'], ['MV-Bench', '48.8']];
    for (var j = 0; j < stats.length; j++) {
      var sy = 216 + j * 44;
      TX(rg2, 592, sy, stats[j][0], { fill: C.sub, 'font-size': 12 });
      TX(rg2, 868, sy, stats[j][1], { 'text-anchor': 'end', fill: C.ink, 'font-size': 14, 'font-weight': 700 });
      S('line', { x1: 592, y1: sy + 12, x2: 868, y2: sy + 12, stroke: C.line, 'stroke-width': 1 }, rg2);
    }
    parts.push({ g: rg2, a: 0.5, b: 0.66 });
    var cmp = S('g', {}, g);
    TX(cmp, 730, 440, 'GPT-4V (understanding-only): MMBench-EN 75.8 - SEED 69.1', { 'text-anchor': 'middle', fill: C.dim, 'font-size': 10.5 });
    parts.push({ g: cmp, a: 0.66, b: 0.78 });
    var banner = S('g', {}, g);
    TX(banner, 480, 470, 'One LLaMA-3.1 8B model answers questions and draws images.', { 'text-anchor': 'middle', fill: C.teal, 'font-size': 14, 'font-weight': 700 });
    parts.push({ g: banner, a: 0.8, b: 0.92 });
    return {
      update: function (t) {
        reveal(parts, t);
        for (var k = 0; k < items.length; k++) {
          var it = items[k], u = ease(seg(t, it.a, it.a + 0.16));
          it.bar.setAttribute('width', (it.max * u).toFixed(1));
          it.tx.setAttribute('x', (250 + it.max * u).toFixed(1));
          it.tx.setAttribute('opacity', u.toFixed(2));
        }
      }
    };
  });

  // ---------------- mount ----------------
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = '';
    var svg = S('svg', { viewBox: '0 0 960 540', style: 'width:100%;height:auto;display:block' }, el);
    var defs = S('defs', {}, svg);
    var mk = S('marker', { id: 'arr', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
    S('path', { d: 'M0,0 L10,5 L0,10 Z', fill: C.sub }, mk);
    S('rect', { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 480, 50, 'MetaMorph: Multimodal Understanding and Generation via Instruction Tuning', { 'text-anchor': 'middle', fill: C.ink, 'font-size': 19, 'font-weight': 700 });
    TX(svg, 480, 78, 'ICCV 2024 - one instruction-tuned LLM that both sees and draws', { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
    var content = S('g', {}, svg);
    S('line', { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, 'stroke-width': 1 }, svg);
    var footTx = TX(svg, 480, 522, '', { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
    var ctl = document.createElement('div');
    ctl.className = 'pwa-ctl';
    var bPrev = document.createElement('button'); bPrev.textContent = '‹';
    var lbl = document.createElement('span');
    var bNext = document.createElement('button'); bNext.textContent = '›';
    ctl.appendChild(bPrev); ctl.appendChild(lbl); ctl.appendChild(bNext);
    el.appendChild(ctl);
    var params = new URLSearchParams(window.location.search);
    var wantStep = parseInt(params.get('step') || '0', 10);
    var staticMode = params.get('t') === '1';
    var cur = 0, raf = 0, state = null, startTs = 0;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function render(i) {
      cur = ((i % STEPS.length) + STEPS.length) % STEPS.length;
      if (wantStep >= 1 && wantStep <= STEPS.length) cur = wantStep - 1;
      while (content.firstChild) content.removeChild(content.firstChild);
      var s = STEPS[cur];
      footTx.textContent = s.footer;
      lbl.textContent = (cur + 1) + '/' + STEPS.length + '  ' + s.caption;
      state = s.build(content);
      startTs = 0;
      if (staticMode || reduced) { state.update(1); }
      else if (!raf) { raf = requestAnimationFrame(tick); }
    }
    function tick(now) {
      raf = requestAnimationFrame(tick);
      if (!startTs) startTs = now;
      var e = now - startTs;
      if (e <= DUR) state.update(clamp(e / DUR, 0, 1));
      else if (e <= DUR + HOLD) state.update(1);
      else render(cur + 1);
    }
    bPrev.onclick = function () { render(cur - 1); };
    bNext.onclick = function () { render(cur + 1); };
    el._pwaDestroy = function () { if (raf) cancelAnimationFrame(raf); raf = 0; el.innerHTML = ''; };
    render(0);
  }
  window.PaperAnim = { mount: mount };
})();