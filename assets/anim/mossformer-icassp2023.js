(function () {
"use strict";
var NS = "http://www.w3.org/2000/svg";
var C = {bg:"#0e1217", ink:"#eef3f8", sub:"#9aa8b6", dim:"#66737f", line:"#27313d", teal:"#2dd4a7", red:"#f4587a", orange:"#f5a623", blue:"#5aa7f0", purple:"#c084fc", pink:"#f9a8d4", panel:"#141b23"};

function S(tag, attrs, parent) {
  var e = document.createElementNS(NS, tag);
  for (var k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function TX(parent, x, y, str, opts) {
  opts = opts || {};
  var e = S("text", {x: x, y: y, fill: opts.fill || C.ink, "font-size": opts.fs || 15,
    "font-weight": opts.w || 400, "text-anchor": opts.anchor || "start",
    "font-family": "ui-monospace, Menlo, Consolas, monospace"}, parent);
  e.textContent = str;
  return e;
}
function clamp(t) { return t < 0 ? 0 : (t > 1 ? 1 : t); }
function ease(t) { t = clamp(t); return t * t * (3 - 2 * t); }
function fade(els, t) {
  for (var i = 0; i < els.length; i++) els[i].setAttribute("opacity", typeof t === "number" ? t : 1);
}
function panel(g, x, y, w, h, label, color) {
  var p = S("g", {}, g);
  S("rect", {x: x, y: y, width: w, height: h, rx: 8, fill: C.panel, stroke: color || C.line, "stroke-width": 1.2}, p);
  if (label) TX(p, x + 12, y + 20, label, {fill: color || C.sub, fs: 13, w: 700});
  return p;
}
function chip(g, x, y, str, color, fs) {
  fs = fs || 13;
  var wch = str.length * fs * 0.62 + 18;
  var p = S("g", {}, g);
  S("rect", {x: x, y: y, width: wch, height: fs + 14, rx: (fs + 14) / 2, fill: "none", stroke: color, "stroke-width": 1.2}, p);
  TX(p, x + wch / 2, y + fs + 4, str, {fill: color, fs: fs, anchor: "middle"});
  return p;
}
function arrow(g, x1, y1, x2, y2, color, markerId, dash) {
  var a = {x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.6, fill: "none"};
  if (dash) a["stroke-dasharray"] = dash;
  if (markerId) a["marker-end"] = "url(#" + markerId + ")";
  return S("line", a, g);
}
function wave(g, x, y, w, color, amp, freq, ph) {
  var d = "M " + x + " " + y;
  for (var i = 0; i <= 60; i++) {
    var px = x + w * i / 60;
    var py = y + amp * Math.sin(i * freq + ph) * (0.55 + 0.45 * Math.sin(i * 0.53 + ph * 2));
    d += " L " + px.toFixed(1) + " " + py.toFixed(1);
  }
  return S("path", {d: d, fill: "none", stroke: color, "stroke-width": 1.6, opacity: 0.9}, g);
}

var STEPS = [
  {
    cap: "Two voices, one waveform",
    foot: "monaural separation: one 8 kHz, 4 s mixture holds two speakers - the network must rebuild each source",
    build: function (g, t) {
      var els = [];
      var p1 = panel(g, 50, 110, 250, 200, "input: the mixture", C.red);
      wave(p1, 70, 180, 210, C.red, 30, 0.9, 0.4);
      wave(p1, 70, 200, 210, C.blue, 24, 1.3, 2.1);
      TX(p1, 175, 262, "speaker A + speaker B", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p1, 175, 282, "overlapped in time", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(p1);
      arrow(g, 310, 210, 370, 210, C.dim, "arrS");
      var p2 = panel(g, 380, 110, 230, 200, "harder versions", C.orange);
      TX(p2, 495, 160, "WHAM!:  + room reverb", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(p2, 495, 186, "WHAMR!: + reverb + noise", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(p2, 495, 222, "clean pairs from WSJ0-2/3mix", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p2, 495, 242, "mixed on the fly (training)", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(p2);
      arrow(g, 620, 210, 680, 210, C.dim, "arrS");
      var p3 = panel(g, 690, 110, 230, 200, "goal: 2 clean sources", C.teal);
      wave(p3, 710, 175, 190, C.teal, 26, 1.1, 0.7);
      TX(p3, 805, 212, "speaker A alone", {fill: C.sub, fs: 12, anchor: "middle"});
      wave(p3, 710, 250, 190, C.purple, 22, 1.4, 2.4);
      TX(p3, 805, 286, "speaker B alone", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(p3);
      var pg = S("g", {}, g);
      panel(pg, 50, 348, 870, 90, null, C.dim);
      TX(pg, 485, 376, "strategy: time-domain masking - split the mixture into frames, score each frame per speaker,", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(pg, 485, 396, "multiply the frames by the scores, and resynthesize one waveform per speaker", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(pg, 485, 418, "no spectrogram, no phase reconstruction - the encoder decides the resolution", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(pg);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Encode, mask, resynthesize",
    foot: "Conv-TasNet-style pipeline: one 1D conv encodes, R gated blocks score frames, a transposed conv rebuilds each source",
    build: function (g, t) {
      var els = [];
      var bx = [50, 226, 402, 578, 754], bw = 156, by = 150, bh = 150;
      var b1 = panel(g, bx[0], by, bw, bh, "mixture", C.red);
      wave(b1, bx[0] + 14, by + 70, bw - 28, C.red, 22, 1.1, 0.5);
      TX(b1, bx[0] + bw / 2, by + 118, "T = 32,000 samples", {fill: C.sub, fs: 11, anchor: "middle"});
      TX(b1, bx[0] + bw / 2, by + 134, "8 kHz x 4 s", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(b1);
      var b2 = panel(g, bx[1], by, bw, bh, "encoder", C.blue);
      TX(b2, bx[1] + bw / 2, by + 62, "1D conv", {fill: C.ink, fs: 13, anchor: "middle", w: 700});
      TX(b2, bx[1] + bw / 2, by + 84, "kernel 8, stride 4", {fill: C.sub, fs: 11, anchor: "middle"});
      TX(b2, bx[1] + bw / 2, by + 106, "N = 256 channels", {fill: C.teal, fs: 12, anchor: "middle"});
      TX(b2, bx[1] + bw / 2, by + 126, "ReLU", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(b2);
      var b3 = panel(g, bx[2], by, bw, bh, "masking net", C.teal);
      TX(b3, bx[2] + bw / 2, by + 62, "R MossFormer", {fill: C.ink, fs: 13, anchor: "middle", w: 700});
      TX(b3, bx[2] + bw / 2, by + 82, "blocks (S: R = 22)", {fill: C.sub, fs: 11, anchor: "middle"});
      TX(b3, bx[2] + bw / 2, by + 106, "masks  C x N x S", {fill: C.teal, fs: 12, anchor: "middle"});
      TX(b3, bx[2] + bw / 2, by + 126, "S ~= 8,000 frames", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(b3);
      var b4 = panel(g, bx[3], by, bw, bh, "mask x latent", C.orange);
      TX(b4, bx[3] + bw / 2, by + 70, "each source gets", {fill: C.sub, fs: 11, anchor: "middle"});
      TX(b4, bx[3] + bw / 2, by + 92, "its own mask", {fill: C.ink, fs: 13, anchor: "middle", w: 700});
      TX(b4, bx[3] + bw / 2, by + 118, "keep A, suppress B", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(b4);
      var b5 = panel(g, bx[4], by, bw, bh, "decoder", C.purple);
      TX(b5, bx[4] + bw / 2, by + 62, "transposed conv", {fill: C.ink, fs: 13, anchor: "middle", w: 700});
      TX(b5, bx[4] + bw / 2, by + 84, "N channels back", {fill: C.sub, fs: 11, anchor: "middle"});
      TX(b5, bx[4] + bw / 2, by + 104, "to 1 waveform", {fill: C.sub, fs: 11, anchor: "middle"});
      wave(b5, bx[4] + 14, by + 124, bw - 28, C.teal, 12, 1.2, 0.9);
      els.push(b5);
      for (var i = 0; i < 4; i++) arrow(g, bx[i] + bw + 3, by + bh / 2, bx[i + 1] - 5, by + bh / 2, C.dim, "arrS");
      var pg = S("g", {}, g);
      panel(pg, 50, 340, 870, 84, null, C.dim);
      TX(pg, 485, 366, "S = 2(T - K) / stride + 1: a 4 s mixture becomes ~8,000 latent frames per channel", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(pg, 485, 388, "every frame carries a score per speaker - the mask says how much of each frame belongs to whom", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(pg, 485, 408, "all the modelling work happens between encoder and decoder; the masks are the interface", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(pg);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Inside one MossFormer block",
    foot: "three ConvM branches feed U, V and a gate stream; scale-offset + RoPE prepare V; a triple gate merges everything",
    build: function (g, t) {
      var els = [];
      var p1 = panel(g, 50, 110, 240, 210, "inputs from X\u2033", C.blue);
      TX(p1, 170, 156, "U = ConvM(X\u2033)", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(p1, 170, 182, "V = ConvM(X\u2033)", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(p1, 170, 208, "Z = ConvM(X\u2033)", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(p1, 170, 236, "Z kept small: D = 128", {fill: C.sub, fs: 11, anchor: "middle"});
      TX(p1, 170, 254, "vs N = 256 channels", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(p1);
      var p2 = panel(g, 330, 110, 240, 210, "prepare V", C.orange);
      TX(p2, 450, 156, "V\u2032 = Scale & Offset(V)", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(p2, 450, 182, "+ rotary position", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(p2, 450, 214, "RoPE: rotation by frame", {fill: C.sub, fs: 11, anchor: "middle"});
      TX(p2, 450, 232, "index encodes position -", {fill: C.sub, fs: 11, anchor: "middle"});
      TX(p2, 450, 250, "no learned position table", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(p2);
      var p3 = panel(g, 610, 110, 310, 210, "joint attention (next scene)", C.teal);
      TX(p3, 765, 156, "O\u2032 = \u03c6(U \u2297 V\u2032)", {fill: C.ink, fs: 14, anchor: "middle", w: 700});
      TX(p3, 765, 186, "local chunked attention", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p3, 765, 206, "+ linearised global attention", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p3, 765, 236, "O\u2033 = U\u2032 \u2297 V", {fill: C.ink, fs: 14, anchor: "middle", w: 700});
      TX(p3, 765, 262, "the second attention path", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(p3);
      arrow(g, 292, 190, 328, 190, C.dim, "arrS");
      arrow(g, 572, 190, 608, 190, C.dim, "arrS");
      var p4 = panel(g, 50, 344, 550, 92, "triple gate", C.red);
      TX(p4, 325, 378, "O = X\u2033 + ConvM(O\u2032 \u2297 O\u2033)", {fill: C.ink, fs: 15, anchor: "middle", w: 700});
      TX(p4, 325, 402, "one residual, two attention products, one conv gate", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(p4);
      var p5 = panel(g, 620, 344, 300, 92, "ConvM module", C.purple);
      TX(p5, 770, 386, "LayerNorm \u2192 Linear \u00d72 \u2192 SiLU", {fill: C.ink, fs: 11.5, anchor: "middle"});
      TX(p5, 770, 404, "\u2192 depthwise conv K\u2082 = 31", {fill: C.ink, fs: 11.5, anchor: "middle"});
      TX(p5, 770, 422, "\u2192 dropout + skip (local smoothing)", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(p5);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Joint attention: local + linear global",
    foot: "softmax inside 256-frame chunks catches fine structure; one linearised pass sees the whole 8,000-frame sequence",
    build: function (g, t) {
      var els = [];
      var p1 = panel(g, 50, 106, 420, 190, "LOCAL - within each chunk of P = 256 frames", C.blue);
      for (var c = 0; c < 4; c++) {
        for (var r = 0; r < 4; r++) {
          var on = (c + r) % 3 !== 1;
          S("rect", {x: 78 + c * 38 + r * 5, y: 148 + c * 26 - r * 4, width: 24, height: 24, rx: 4,
            fill: on ? C.blue : C.line, opacity: on ? 0.75 : 0.4}, p1);
        }
      }
      TX(p1, 335, 160, "softmax(QK\u1d40)V", {fill: C.ink, fs: 13, anchor: "middle", w: 700});
      TX(p1, 335, 184, "per chunk, quadratic", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p1, 335, 204, "sharp, local detail", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p1, 335, 238, "\u03b3 = 1/P scales scores;", {fill: C.sub, fs: 11, anchor: "middle"});
      TX(p1, 335, 256, "ReLU\u00b2 keeps them positive", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(p1);
      var p2 = panel(g, 490, 106, 430, 190, "GLOBAL - whole sequence, linearised", C.teal);
      TX(p2, 705, 156, "V\u2032 = Q\u2032(\u03b2 K\u1d40 V),   \u03b2 = 1/S", {fill: C.ink, fs: 14, anchor: "middle", w: 700});
      TX(p2, 705, 184, "\u03c6 = sigmoid on the queries", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p2, 705, 204, "cost O(S \u00b7 D),  D = 128 \u226a N", {fill: C.teal, fs: 12, anchor: "middle"});
      TX(p2, 705, 236, "scores computed once,", {fill: C.sub, fs: 11, anchor: "middle"});
      TX(p2, 705, 254, "shared by every query", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(p2);
      TX(g, 485, 200, "+", {fill: C.ink, fs: 26, anchor: "middle", w: 700});
      var p3 = panel(g, 50, 312, 420, 118, "ablation: S model, WSJ0-2mix (SI-SDRi dB)", C.orange);
      var ab = [["local only", 17.8, C.dim], ["global only", 19.6, C.dim], ["both", 20.9, C.teal]];
      for (var i = 0; i < 3; i++) {
        var x = 96 + i * 128, h = (ab[i][1] - 16) * 11;
        S("rect", {x: x, y: 412 - h, width: 56, height: h, rx: 3, fill: ab[i][2], opacity: 0.85}, p3);
        TX(p3, x + 28, 406 - h, ab[i][1].toFixed(1), {fill: ab[i][2], fs: 13, anchor: "middle", w: 700});
        TX(p3, x + 28, 428, ab[i][0], {fill: C.sub, fs: 10, anchor: "middle"});
      }
      els.push(p3);
      var p4 = panel(g, 490, 312, 430, 118, "why it works", C.purple);
      TX(p4, 705, 352, "local sees phoneme-level detail;", {fill: C.ink, fs: 12, anchor: "middle"});
      TX(p4, 705, 372, "global tracks who speaks where", {fill: C.ink, fs: 12, anchor: "middle"});
      TX(p4, 705, 392, "across the whole utterance.", {fill: C.ink, fs: 12, anchor: "middle"});
      TX(p4, 705, 418, "17.8 / 19.6 \u2192 20.9: neither path alone is enough", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(p4);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Three sizes, one training recipe",
    foot: "the same block scales cleanly; every variant trains on a single 16 GB V100 with the SI-SDR loss",
    build: function (g, t) {
      var els = [];
      var models = [
        ["S", "10.8M", "N = 256,  R = 22", "kernel 8 / stride 4,  K\u2082 = 31", C.blue],
        ["M", "25.3M", "N = 384,  R = 25", "kernel 16 / stride 8,  K\u2082 = 17", C.teal],
        ["L", "42.1M", "N = 512,  R = 24", "kernel 16 / stride 8,  K\u2082 = 17", C.purple]
      ];
      for (var i = 0; i < 3; i++) {
        var x = 50 + i * 300, m = models[i];
        var p = panel(g, x, 110, 270, 180, "MossFormer " + m[0], m[4]);
        TX(p, x + 135, 160, m[1] + " params", {fill: m[4], fs: 22, anchor: "middle", w: 800});
        TX(p, x + 135, 196, m[2], {fill: C.ink, fs: 13, anchor: "middle"});
        TX(p, x + 135, 220, m[3], {fill: C.sub, fs: 12, anchor: "middle"});
        TX(p, x + 135, 252, "chunk P = 256,  gate dim D = 128", {fill: C.sub, fs: 11, anchor: "middle"});
        els.push(p);
      }
      var pg = panel(g, 50, 320, 870, 108, "training", C.dim);
      TX(pg, 485, 352, "1\u00d7 V100 16 GB  \u2022  SpeechBrain  \u2022  SI-SDR loss, \u2264 200 epochs", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(pg, 485, 376, "Adam, lr 1.5e-4 halved every 85 epochs (patience 2)  \u2022  grad clip 5  \u2022  dropout 0.1", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(pg, 485, 400, "dynamic mixing + speed perturbation on WSJ0-2/3mix and WHAM!/WHAMR!  \u2022  batch size 1", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(pg, 485, 420, "code: github.com/alibabasglab/MossFormer", {fill: C.teal, fs: 12, anchor: "middle"});
      els.push(pg);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Headline: best reported, bound matched on 3mix",
    foot: "MossFormer(L)+DM tops all four sets - and on WSJ0-3mix it matches the oracle-separated bound exactly",
    build: function (g, t) {
      var els = [];
      var groups = [
        ["WSJ0-2mix", 130, [["SepFormer+DM", 22.3, C.dim], ["MossFormer(L)+DM", 22.8, C.teal], ["bound (SepIt)", 23.1, C.dim]]],
        ["WSJ0-3mix", 520, [["SepFormer+DM", 19.5, C.dim], ["MossFormer(L)+DM", 21.2, C.teal], ["bound (SepIt)", 21.2, C.dim]]]
      ];
      var yBase = 412;
      for (var gi = 0; gi < 2; gi++) {
        var gx = groups[gi][1];
        TX(g, gx + 130, 128, groups[gi][0] + "  (SI-SDRi, dB)", {fill: C.sub, fs: 13, anchor: "middle", w: 700});
        var bars = groups[gi][2];
        for (var i = 0; i < 3; i++) {
          var x = gx + i * 92, v = bars[i][1], h = (v - 18) * 50;
          S("rect", {x: x, y: yBase - h, width: 58, height: h, rx: 3, fill: bars[i][2], opacity: bars[i][2] === C.teal ? 0.9 : 0.45}, g);
          TX(g, x + 29, yBase - h - 7, v.toFixed(1), {fill: bars[i][2] === C.teal ? C.teal : C.sub, fs: 13, anchor: "middle", w: 700});
          var lines = bars[i][0].split("+");
          TX(g, x + 29, yBase + 16, lines[0], {fill: C.sub, fs: 10, anchor: "middle"});
          if (lines[1]) TX(g, x + 29, yBase + 29, "+" + lines[1], {fill: C.sub, fs: 10, anchor: "middle"});
        }
      }
      S("line", {x1: 100, y1: yBase, x2: 860, y2: yBase, stroke: C.line, "stroke-width": 1}, g);
      var pg = S("g", {}, g);
      panel(pg, 100, 444, 350, 42, null, C.dim);
      TX(pg, 275, 460, "noisy reverberant sets:", {fill: C.sub, fs: 11, anchor: "middle"});
      TX(pg, 275, 478, "WHAM! +0.9, WHAMR! +2.3 dB vs SepFormer+DM", {fill: C.ink, fs: 11, anchor: "middle"});
      els.push(pg);
      fade(els, ease(t * 1.6));
    }
  }
];

var DUR = 2600, HOLD = 500;
var root = null, svg = null, stage = null, titleTx = null, subTx = null, footerTx = null;
var idx = 0, t0 = 0, raf = 0, playing = true, btnG = null, btnTx = null;

function draw() {
  while (stage.lastChild) stage.removeChild(stage.lastChild);
  var s = STEPS[idx];
  titleTx.textContent = s.cap;
  footerTx.textContent = s.foot;
  footerTx.setAttribute("font-size", 14);
  var fl = 0; try { fl = footerTx.getComputedTextLength(); } catch (e) {}
  if (fl > 872) footerTx.setAttribute("font-size", (14 * 872 / fl).toFixed(1));
  else if (!fl) footerTx.setAttribute("font-size", Math.min(14, 872 / (s.foot.length * 0.63)).toFixed(1));
  btnTx.textContent = playing ? "pause" : "play";
  var g = S("g", {}, stage);
  s.build(g, playing ? clamp((performance.now() - t0) / DUR) : 1);
}
function frame() {
  if (playing) {
    var el = performance.now() - t0;
    if (el > DUR + HOLD) { idx = (idx + 1) % STEPS.length; t0 = performance.now(); draw(); }
  }
  raf = requestAnimationFrame(frame);
}
function go(i) { idx = ((i % STEPS.length) + STEPS.length) % STEPS.length; t0 = performance.now(); draw(); }
function btn(parent, x, label, fn) {
  var g = S("g", {cursor: "pointer"}, parent);
  S("rect", {x: x, y: 452, width: 74, height: 26, rx: 13, fill: C.panel, stroke: C.line, "stroke-width": 1.2}, g);
  var tx = S("text", {x: x + 37, y: 470, fill: C.sub, "font-size": 13, "text-anchor": "middle", "font-family": "ui-monospace, Menlo, monospace"}, g);
  tx.textContent = label;
  g.onclick = fn;
  return tx;
}

function mount(rootEl) {
  root = rootEl;
  root.innerHTML = "";
  var wrap = document.createElement("div");
  wrap.style.cssText = "background:" + C.bg + ";border-radius:10px;overflow:hidden;font-family:system-ui,sans-serif;";
  svg = S("svg", {viewBox: "0 0 960 540", width: "100%", style: "display:block"}, wrap);
  var defs = S("defs", {}, svg);
  var mk = function (id, color) {
    var m = S("marker", {id: id, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"}, defs);
    S("path", {d: "M0,0 L10,5 L0,10 z", fill: color}, m);
  };
  mk("arrS", C.sub); mk("arrT", C.teal); mk("arrR", C.red); mk("arrP", C.purple); mk("arrB", C.blue); mk("arrO", C.orange);
  S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, svg);
  titleTx = TX(svg, 40, 54, "", {fs: 26, w: 800});
  subTx = TX(svg, 40, 84, "Zhao & Ma, ICASSP 2023 - MossFormer", {fill: C.dim, fs: 15});
  S("line", {x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1}, svg);
  footerTx = TX(svg, 40, 522, "", {fill: C.sub, fs: 14});
  stage = S("g", {}, svg);
  var loc = window.location || (typeof location !== "undefined" ? location : {search: ""});
  var qs = new URLSearchParams(loc.search);
  var st = parseInt(qs.get("step"), 10);
  idx = isNaN(st) ? 0 : Math.max(0, Math.min(STEPS.length - 1, st - 1));
  btn(svg, 700, "prev", function () { go(idx - 1); });
  btnTx = btn(svg, 784, "pause", function () { playing = !playing; if (playing) t0 = performance.now(); btnTx.textContent = playing ? "pause" : "play"; });
  btn(svg, 868, "next", function () { go(idx + 1); });
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) playing = false;
  t0 = performance.now();
  draw();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(frame);
  root._pwaDestroy = function () { cancelAnimationFrame(raf); };
  root.appendChild(wrap);
}
window.PaperAnim = {mount: mount};
})();