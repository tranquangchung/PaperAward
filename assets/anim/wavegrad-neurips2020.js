(function () {
"use strict";
var NS = "http://www.w3.org/2000/svg";
function S(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function TX(parent, x, y, str, attrs) { var a = attrs || {}; a.x = x; a.y = y; var e = S("text", a, parent); e.textContent = str; return e; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function ramp(t, a, sp) { return ease((t - a) * sp); }
var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", violet: "#c084fc" };
function mkArrow(g, x0, y0, x1, y1, col) {
  return S("line", { x1: x0, y1: y0, x2: x1, y2: y1, stroke: col || C.teal, "stroke-width": 2.5, "marker-end": "url(#" + (col === C.orange ? "tfArrowO" : "tfArrow") + ")" }, g);
}
var DUR = 2600, HOLD = 500;
var STEPS = [];
function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

// ---------- WaveGrad helpers ----------
function rng(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function wavePath(x0, y0, w, amp, seed, n) {
  var r = rng(seed), pts = [], i;
  n = n || 240;
  for (i = 0; i <= n; i++) {
    var u = i / n;
    var v = (r() - 0.5) * 2;
    if (seed % 3 === 0) v = v * 0.6 + Math.sin(u * 40 + seed) * 0.4;
    pts.push((x0 + u * w).toFixed(1) + ',' + (y0 - v * amp).toFixed(1));
  }
  return pts.join(' ');
}
function panel(g, x, y, w, h, label) {
  S('rect', { x: x, y: y, width: w, height: h, rx: 8, fill: '#131a22', stroke: C.line }, g);
  if (label) TX(g, x + 10, y + 20, label, { fill: C.sub, 'font-size': 13 });
}
function melBox(g, x, y, w, h, t) {
  var rows = 8, cols = 24, r, c;
  for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) {
    var rr = rng(r * 97 + c * 13 + 7);
    var v = 0.25 + 0.75 * Math.abs(Math.sin(c * 0.7 + r * 0.9 + t * 0.5));
    S('rect', { x: x + c * (w / cols), y: y + r * (h / rows), width: w / cols - 1, height: h / rows - 1,
      fill: 'rgb(' + Math.round(30 + 120 * v) + ',' + Math.round(60 + 140 * v) + ',' + Math.round(90 + 120 * v) + ')' }, g);
  }
}

// Scene 1: start from Gaussian noise
step('Inference starts from pure Gaussian noise, guided by the Tacotron 2 mel-spectrogram x.',
  'y_N ~ N(0, I)', function (g) {
    panel(g, 60, 70, 840, 150, 'y_N : Gaussian noise (n = N)');
    var p1 = S('polyline', { points: wavePath(80, 145, 800, 55, 11), fill: 'none', stroke: C.red, 'stroke-width': 1.4 }, g);
    panel(g, 60, 260, 840, 130, 'mel-spectrogram x  (predicted by Tacotron 2)');
    var mb = S('g', {}, g); melBox(mb, 70, 285, 820, 95, 0);
    TX(g, 480, 440, 'The network never sees clean audio at inference — only noise, the mel, and the noise level.', { fill: C.sub, 'font-size': 15, 'text-anchor': 'middle' });
    return { update: function (t) { p1.setAttribute('opacity', 0.5 + 0.5 * ramp(t, 0.1, 2)); mb.setAttribute('opacity', ramp(t, 0.4, 2.2)); } };
  });

// Scene 2: forward diffusion + noise schedule
step('Training corrupts waveforms at a random continuous level: √ᾱ drops from 1 (clean) to 0 (pure noise).',
  'y_n = √ᾱ_n · y₀ + √(1 − ᾱ_n) · ε', function (g) {
    panel(g, 60, 60, 420, 180, 'training data: y₀ (24 kHz speech)');
    S('polyline', { points: wavePath(75, 150, 390, 55, 5), fill: 'none', stroke: C.teal, 'stroke-width': 1.4 }, g);
    panel(g, 540, 60, 360, 180, 'y_n = √ᾱ · y₀ + √(1−ᾱ) · ε');
    var noisy = S('polyline', { points: '', fill: 'none', stroke: C.orange, 'stroke-width': 1.4 }, g);
    TX(g, 60, 290, 'Noise level √ᾱ:', { fill: C.ink, 'font-size': 15 });
    panel(g, 200, 270, 700, 190, null);
    var sched = S('polyline', { points: '', fill: 'none', stroke: C.blue, 'stroke-width': 2.5 }, g);
    var dot = S('circle', { r: 6, fill: C.orange }, g);
    TX(g, 208, 448, 'n = 0', { fill: C.dim, 'font-size': 12 });
    TX(g, 855, 445, 'n = N', { fill: C.dim, 'font-size': 12, 'text-anchor': 'end' });
    TX(g, 214, 292, '√ᾱ = 1', { fill: C.dim, 'font-size': 12 });
    TX(g, 212, 414, '√ᾱ = 0', { fill: C.dim, 'font-size': 12 });
    var ticks = '';
    var s, i, u;
    for (i = 1; i < 1000; i += 100) { ticks += 'M' + (205 + i * 0.695) + ' 420 v6 '; }
    S('path', { d: ticks, stroke: C.dim, 'stroke-width': 1 }, g);
    TX(g, 545, 480, 'hierarchical sampling: S = 1000 equal-probability segments', { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle' });
    return { update: function (t) {
      var lv = 1 - ease(t); // √ᾱ sweeps 1 -> 0
      var pts = [], n2 = 200, r = rng(5), rn = rng(991), k;
      for (k = 0; k <= n2; k++) {
        var uu = k / n2, base = Math.sin(uu * 40 + 5) * 0.6 + (r() - 0.5) * 0.5;
        var v = lv * base + Math.sqrt(1 - lv * lv) * (rn() - 0.5) * 2.2;
        pts.push((555 + uu * 330) + ',' + (150 - v * 55));
      }
      noisy.setAttribute('points', pts.join(' '));
      var sp = '';
      for (k = 0; k <= 100; k++) { var u2 = k / 100; sp += (205 + u2 * 690) + ',' + (420 - Math.pow(1 - u2, 2.2) * 130) + ' '; }
      sched.setAttribute('points', sp);
      dot.setAttribute('cx', 205 + t * 690); dot.setAttribute('cy', 420 - Math.pow(1 - t, 2.2) * 130);
    } };
  });

// Scene 3: one denoising step
step('One denoising step: subtract the predicted noise, rescale, and re-noise slightly.',
  'y_{n−1} = (y_n − c_n·ε̂) / √α_n  +  σ_n·z', function (g) {
    panel(g, 40, 80, 260, 160, 'y_n  (noisy)');
    S('polyline', { points: wavePath(52, 160, 236, 55, 21), fill: 'none', stroke: C.red, 'stroke-width': 1.3 }, g);
    panel(g, 350, 80, 260, 160, 'ε̂ = εθ(y_n, x, √ᾱ_n)');
    S('polyline', { points: wavePath(362, 160, 236, 55, 33), fill: 'none', stroke: C.orange, 'stroke-width': 1.3 }, g);
    panel(g, 660, 80, 260, 160, 'y_{n−1}  (cleaner)');
    var clean = S('polyline', { points: wavePath(672, 160, 236, 55, 5), fill: 'none', stroke: C.teal, 'stroke-width': 1.5 }, g);
    mkArrow(g, 305, 160, 344, 160, C.sub);
    mkArrow(g, 615, 160, 654, 160, C.sub);
    TX(g, 480, 300, 'εθ is trained to predict the added Gaussian noise ε —', { fill: C.ink, 'font-size': 16, 'text-anchor': 'middle' });
    TX(g, 480, 328, 'because the diffusion score is exactly  ∇ log q(yₙ|y₀) = −ε / √(1−ᾱₙ).', { fill: C.ink, 'font-size': 16, 'text-anchor': 'middle' });
    TX(g, 480, 385, 'Loss: L1 between ε̂ and ε  (level weights Cₙ dropped, L1 for stability).', { fill: C.sub, 'font-size': 14, 'text-anchor': 'middle' });
    return { update: function (t) { clean.setAttribute('opacity', 0.15 + 0.85 * ramp(t, 0.35, 2)); } };
  });

// Scene 4: FiLM conditioning
step('Conditioning: mel enters DBlocks, the noise level √ᾱ enters every UBlock through FiLM.',
  'γ(D, √ᾱ) ⊙ U + ξ(D, √ᾱ)', function (g) {
    panel(g, 40, 70, 200, 150, 'mel x');
    melBox(g, 50, 95, 180, 110, 0);
    panel(g, 40, 250, 200, 90, 'yₙ → 5×1 Conv (32)');
    S('polyline', { points: wavePath(52, 295, 176, 30, 21), fill: 'none', stroke: C.red, 'stroke-width': 1.2 }, g);
    panel(g, 300, 70, 170, 150, 'DBlock ×4');
    TX(g, 385, 135, 'strides', { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle' });
    TX(g, 385, 158, '/5  /3  /2  /2', { fill: C.ink, 'font-size': 15, 'text-anchor': 'middle' });
    mkArrow(g, 245, 145, 294, 145, C.sub);
    mkArrow(g, 245, 295, 294, 200, C.sub);
    panel(g, 560, 70, 360, 270, 'UBlock ×5   (128, 128, 256, 512, 512)');
    var i, yb = 120;
    for (i = 0; i < 5; i++) {
      S('rect', { x: 585, y: yb, width: 310, height: 34, rx: 6, fill: '#182230', stroke: C.line }, g);
      TX(g, 600, yb + 22, 'UBlock — FiLM:  γ ⊙ U + ξ', { fill: C.ink, 'font-size': 14 });
      yb += 42;
    }
    mkArrow(g, 475, 145, 554, 145, C.sub);
    panel(g, 300, 380, 430, 80, 'noise level √ᾱ  →  ×5000 + sinusoidal PE  →  γ, ξ');
    mkArrow(g, 515, 375, 640, 345, C.orange);
    TX(g, 790, 430, 'No BatchNorm:', { fill: C.ink, 'font-size': 14 });
    TX(g, 790, 452, 'ablation → low-quality audio', { fill: C.sub, 'font-size': 13 });
    return { update: function (t) { S; } };
  });

// Scene 5: six iterations to speech
step('Six denoising iterations turn noise into speech — the Base model at 0.3 s per pass.',
  'n = 0 → 6', function (g) {
    var strips = [], i, y0 = 70, h = 56;
    for (i = 0; i < 7; i++) {
      panel(g, 150, y0 + i * (h + 4), 620, h, null);
      TX(g, 130, y0 + i * (h + 4) + 32, 'n = ' + i, { fill: C.sub, 'font-size': 13, 'text-anchor': 'end' });
      strips.push(S('polyline', { points: '', fill: 'none', stroke: i === 6 ? C.teal : C.red, 'stroke-width': 1.2 }, g));
    }
    TX(g, 800, 100, 'noise level', { fill: C.sub, 'font-size': 13 });
    var bar = S('rect', { x: 800, y: 112, width: 24, height: 380, rx: 6, fill: '#182230', stroke: C.line }, g);
    var fill = S('rect', { x: 803, y: 489, width: 18, height: 0, rx: 4, fill: C.orange }, g);
    TX(g, 460, 505, 'each step: predict ε̂, subtract, rescale, re-noise (except last)', { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle' });
    return { update: function (t) {
      var prog = t * 7, k;
      for (k = 0; k < 7; k++) {
        var frac = clamp((prog - k), 0, 1);
        if (frac <= 0) { strips[k].setAttribute('opacity', 0); continue; }
        strips[k].setAttribute('opacity', 1);
        var clean = k / 6, r = rng(100 + k), pts = [], m = 180, j;
        for (j = 0; j <= m; j++) {
          var u = j / m;
          var sig = Math.sin(u * 42 + k) * 0.6 + Math.sin(u * 13 + k * 2) * 0.4;
          var v = clean * sig + (1 - clean) * (r() - 0.5) * 2.4;
          pts.push((160 + u * 600) + ',' + (y0 + k * (h + 4) + h / 2 - v * (h / 2 - 6)));
        }
        strips[k].setAttribute('points', pts.join(' '));
      }
      fill.setAttribute('height', clamp(prog / 7, 0, 1) * 374);
      fill.setAttribute('y', 489 - clamp(prog / 7, 0, 1) * 374);
    } };
  });

// Scene 6: headline result
step('Result: 6 iterations reach 4.41 MOS (WaveRNN 4.49) at RTF 0.2 on a V100 — ~100× faster than WaveRNN.',
  'NeurIPS 2020 · Table 1', function (g) {
    var data = [['WaveRNN (AR)', 4.49, C.sub], ['WaveGrad Base · 6 iter', 4.41, C.teal],
      ['WaveGrad Base · 1000 iter', 4.47, C.blue], ['WaveGrad Large · 1000 iter', 4.51, C.violet], ['Ground truth', 4.58, C.dim]];
    var x0 = 340, bw = 460, i, yb = 90;
    TX(g, 80, 60, 'MOS (↑) — internal 385 h dataset', { fill: C.ink, 'font-size': 16 });
    for (i = 0; i < data.length; i++) {
      var w = (data[i][1] - 3.8) / (4.6 - 3.8) * bw;
      TX(g, x0 - 12, yb + 20, data[i][0], { fill: C.sub, 'font-size': 13, 'text-anchor': 'end' });
      S('rect', { x: x0, y: yb, width: bw, height: 26, rx: 4, fill: '#131a22', stroke: C.line }, g);
      var bar = S('rect', { x: x0, y: yb, width: 0, height: 26, rx: 4, fill: data[i][2] }, g);
      var lb = TX(g, x0 + 8, yb + 19, '', { fill: C.ink, 'font-size': 13 });
      (function (bar, lb, w, v) { bar.__w = w; lb.__v = v; })(bar, lb, w, data[i][1]);
      bars.push({ bar: bar, lb: lb, w: w, v: data[i][1] });
      yb += 42;
    }
    panel(g, 80, 320, 800, 150, 'speed — real-time factor (↓), NVIDIA V100');
    S('rect', { x: 110, y: 355, width: 700, height: 22, rx: 4, fill: C.red }, g);
    TX(g, 820, 372, 'WaveRNN  20.1', { fill: C.ink, 'font-size': 13 });
    S('rect', { x: 110, y: 395, width: 8, height: 22, rx: 3, fill: C.teal }, g);
    TX(g, 130, 412, 'WaveGrad Base (6 iter)  0.2', { fill: C.ink, 'font-size': 13 });
    TX(g, 80, 500, '', { fill: C.sub, 'font-size': 12 });
    return { update: function (t) {
      var i2;
      for (i2 = 0; i2 < bars.length; i2++) {
        var f = ramp(t, 0.08 * i2, 2.2);
        bars[i2].bar.setAttribute('width', bars[i2].w * f);
        bars[i2].lb.textContent = f > 0.6 ? bars[i2].v.toFixed(2) : '';
      }
    } };
  });
var bars = [];

function mount(el) {
  if (el._pwaDestroy) el._pwaDestroy();
  el.innerHTML = "";
  var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, el);
  S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
  var defs = S("defs", {}, svg);
  [["tfArrow", C.teal], ["tfArrowO", C.orange]].forEach(function (m) {
    var mk = S("marker", { id: m[0], viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: m[1] }, mk);
  });
  S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
  var footerTx = TX(svg, 40, 522, "", { "font-size": "16px", fill: C.dim });
  var scenes = STEPS.map(function (s) { var g = S("g", { display: "none" }, svg); return { g: g, api: s.build(g) }; });
  var idx = 0, t = 0, playing = true, last = 0, raf = 0, holdT = 0;
  var m = /[?&]step=(\d+)/.exec(location.search);
  if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
  var ctl = document.createElement("div");
  ctl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;font:14px system-ui;color:#9aa8b6";
  function btn(txt, fn) { var b = document.createElement("button"); b.textContent = txt; b.style.cssText = "background:#1b2430;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:4px 14px;cursor:pointer"; b.onclick = fn; ctl.appendChild(b); return b; }
  btn("Prev", function () { t = 0; holdT = 0; show(idx - 1); });
  var playBtn = btn("Play", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
  btn("Next", function () { t = 0; holdT = 0; show(idx + 1); });
  var capTx = document.createElement("span"); capTx.style.cssText = "margin-left:8px;flex:1";
  var indTx = document.createElement("span"); indTx.style.cssText = "color:#66737f";
  ctl.appendChild(capTx); ctl.appendChild(indTx);
  function show(i) {
    idx = clamp(i, 0, scenes.length - 1);
    scenes.forEach(function (sc, j) { sc.g.setAttribute("display", j === idx ? "inline" : "none"); });
    footerTx.textContent = STEPS[idx].footer;
    capTx.textContent = STEPS[idx].caption;
    indTx.textContent = "Scene " + (idx + 1) + " / " + scenes.length;
    scenes[idx].api.update(t);
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    var dt = last ? Math.min(ts - last, 100) : 16;
    last = ts;
    if (playing) {
      if (t < 1) t = Math.min(1, t + dt / DUR);
      else { holdT += dt; if (holdT > HOLD) { holdT = 0; t = 0; show(idx + 1 > scenes.length - 1 ? 0 : idx + 1); } }
      scenes[idx].api.update(t);
    }
  }
  show(idx);
  el.appendChild(ctl);
  raf = requestAnimationFrame(frame);
  el._pwaDestroy = function () { cancelAnimationFrame(raf); };
}
window.PaperAnim = { mount: mount };
})();