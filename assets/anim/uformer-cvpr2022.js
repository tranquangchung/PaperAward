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
  for (var i = 0; i < els.length; i++) {
    var o = typeof t === "number" ? t : 1;
    els[i].setAttribute("opacity", o);
  }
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
function bar(g, x, yTop, w, yBase, color, valTx, label) {
  var p = S("g", {}, g);
  var h = Math.max(0, yBase - yTop);
  S("rect", {x: x, y: yTop, width: w, height: h, rx: 3, fill: color, opacity: 0.85}, p);
  if (valTx) TX(p, x + w / 2, yTop - 6, valTx, {fill: color, fs: 13, anchor: "middle", w: 700});
  if (label) TX(p, x + w / 2, yBase + 16, label, {fill: C.sub, fs: 12, anchor: "middle"});
  return p;
}

var STEPS = [
  {
    cap: "The UNet skeleton: degrade in, clean out, LeWin blocks in every stage",
    foot: "Uformer = U-Net shape + Transformer blocks + a learned modulator per decoder stage",
    build: function (g, t) {
      var src = panel(g, 40, 120, 130, 56, null, C.red);
      TX(src, 105, 146, "Degraded I", {fs: 14, w: 700, anchor: "middle"});
      TX(src, 105, 164, "noise / blur / rain", {fs: 11, fill: C.sub, anchor: "middle"});
      var xs = [210, 340, 470, 600];
      var enc = [], dec = [], i;
      for (i = 0; i < 4; i++) {
        var e = panel(g, xs[i], 120, 105, 44, null, C.blue);
        TX(e, xs[i] + 52, 147, "LeWin x N" + (i + 1), {fs: 12, anchor: "middle"});
        enc.push(e);
        var d = panel(g, xs[i], 320, 105, 44, null, C.teal);
        TX(d, xs[i] + 52, 347, "LeWin x N" + (4 - i), {fs: 12, anchor: "middle"});
        dec.push(d);
      }
      var bot = panel(g, 745, 120, 150, 44, null, C.purple);
      TX(bot, 820, 147, "bottleneck 16C", {fs: 12, w: 700, anchor: "middle"});
      var flow = [arrow(g, 170, 148, 208, 148, C.sub, "arrS")];
      for (i = 0; i < 3; i++) flow.push(arrow(g, xs[i] + 105, 142, xs[i + 1], 142, C.dim, "arrS"));
      flow.push(arrow(g, 705, 142, 743, 142, C.dim, "arrS"));
      flow.push(arrow(g, 820, 164, 820, 342, C.dim, "arrS"));
      flow.push(arrow(g, 745, 342, 707, 342, C.dim, "arrS"));
      for (i = 3; i >= 1; i--) flow.push(arrow(g, xs[i], 342, xs[i - 1] + 105, 342, C.dim, "arrS"));
      flow.push(arrow(g, 210, 342, 172, 342, C.teal, "arrT"));
      flow.push(arrow(g, 120, 176, 150, 328, C.sub, "arrS", "4 4"));
      var add = S("g", {}, g);
      S("circle", {cx: 156, cy: 342, r: 13, fill: C.bg, stroke: C.ink, "stroke-width": 1.6}, add);
      TX(add, 156, 348, "+", {fs: 16, w: 700, anchor: "middle"});
      var out = panel(g, 40, 320, 90, 44, null, C.teal);
      TX(out, 85, 340, "I + R", {fs: 13, w: 700, anchor: "middle"});
      TX(out, 85, 356, "restored", {fs: 10, fill: C.sub, anchor: "middle"});
      var skips = [];
      for (i = 0; i < 4; i++) skips.push(arrow(g, xs[i] + 52, 168, xs[i] + 52, 316, C.orange, "arrO", "3 4"));
      var lab = [
        TX(g, 235, 108, "encoder: 4x4 stride-2 conv between stages", {fs: 11, fill: C.dim}),
        TX(g, 350, 396, "decoder: 2x2 transposed conv up, concat skip, modulator bias", {fs: 11, fill: C.orange}),
        TX(g, 40, 430, "channels C -> 2C -> 4C -> 8C -> 16C while resolution halves each stage", {fs: 12, fill: C.sub})
      ];
      var groups = [[src], enc, [bot], dec, [out, add]];
      for (var gi = 0; gi < groups.length; gi++) {
        fade(groups[gi], ease((t - gi * 0.14) / 0.14));
      }
      fade(flow, ease((t - 0.3) / 0.4));
      fade(skips.concat(lab), ease((t - 0.72) / 0.28));
    }
  },
  {
    cap: "Inside one LeWin block: window attention, then a conv-enhanced FFN",
    foot: "pre-norm + residual around both sublayers; the 3x3 depthwise conv is where locality enters",
    build: function (g, t) {
      var sl1 = [], sl2 = [];
      var p = panel(g, 120, 110, 320, 300, "LeWin block", C.line);
      fade([p], 1);
      var ln1 = panel(g, 160, 150, 240, 36, null, C.teal);
      TX(ln1, 280, 173, "LayerNorm", {fs: 13, anchor: "middle"});
      var w = panel(g, 160, 200, 240, 48, null, C.blue);
      TX(w, 280, 222, "W-MSA", {fs: 14, w: 700, anchor: "middle"});
      TX(w, 280, 240, "8x8 windows + rel. bias", {fs: 11, fill: C.sub, anchor: "middle"});
      var r1 = TX(g, 420, 228, "+ X", {fs: 14, fill: C.sub, w: 700});
      sl1.push(ln1, w, r1);
      sl1.push(arrow(g, 280, 186, 280, 198, C.dim, "arrS"));
      sl1.push(arrow(g, 400, 224, 414, 224, C.dim, "arrS"));
      var ln2 = panel(g, 160, 268, 240, 36, null, C.teal);
      TX(ln2, 280, 291, "LayerNorm", {fs: 13, anchor: "middle"});
      var ff = panel(g, 160, 318, 240, 48, null, C.orange);
      TX(ff, 280, 340, "LeFF", {fs: 14, w: 700, anchor: "middle"});
      TX(ff, 280, 358, "locally-enhanced FFN", {fs: 11, fill: C.sub, anchor: "middle"});
      var r2 = TX(g, 420, 346, "+ X'", {fs: 14, fill: C.sub, w: 700});
      sl1.push(ln2, ff, r2);
      sl1.push(arrow(g, 280, 248, 280, 266, C.dim, "arrS"));
      sl1.push(arrow(g, 280, 304, 280, 316, C.dim, "arrS"));
      var steps = ["1x1 conv", "reshape 2D", "3x3 depthwise", "flatten", "1x1 conv"];
      var chips = [], fx = 500;
      for (var i = 0; i < steps.length; i++) {
        var cxx = fx + i * 88;
        var c = panel(g, cxx, 200, 76, 90, null, i === 2 ? C.red : C.line);
        var words = steps[i].split(" ");
        for (var wi = 0; wi < words.length; wi++) {
          TX(c, cxx + 38, 240 + wi * 16 - (words.length - 1) * 8, words[wi], {fs: 11, anchor: "middle", fill: i === 2 ? C.red : C.ink});
        }
        chips.push(c);
        if (i < 4) chips.push(arrow(g, cxx + 76, 245, cxx + 86, 245, C.dim, "arrS"));
      }
      var note = TX(g, 500, 330, "the depthwise conv (red) is the only step where", {fs: 12, fill: C.sub});
      var note2 = TX(g, 500, 348, "NEIGHBORING PIXELS TALK - everything else is per-token", {fs: 12, fill: C.ink, w: 700});
      var note3 = TX(g, 500, 372, "ablation: FFN-side locality +0.03-0.07 dB;", {fs: 12, fill: C.orange});
      var note4 = TX(g, 500, 390, "attention-side locality -0.02 dB  (Table 6)", {fs: 12, fill: C.orange});
      fade(sl1, ease(t / 0.4));
      var tt = ease((t - 0.4) / 0.5);
      fade(chips, tt);
      fade([note, note2, note3, note4], ease((t - 0.6) / 0.3));
    }
  },
  {
    cap: "Why windows: global attention is unaffordable, 8x8 windows are cheap",
    foot: "on a 128x128 map with M=8: about 268M scores per head globally vs about 1M with W-MSA",
    build: function (g, t) {
      var left = panel(g, 60, 110, 340, 250, "global self-attention", C.red);
      var gridL = S("g", {}, left);
      var gx = 110, gy = 140, cs = 6;
      var i, r;
      for (i = 0; i <= 16; i++) {
        S("line", {x1: gx, y1: gy + i * cs, x2: gx + 16 * cs, y2: gy + i * cs, stroke: C.line, "stroke-width": 0.6}, gridL);
        S("line", {x1: gx + i * cs, y1: gy, x2: gx + i * cs, y2: gy + 16 * cs, stroke: C.line, "stroke-width": 0.6}, gridL);
      }
      var arcs = [];
      var pairs = [[0, 0, 15, 15], [2, 12, 13, 3], [1, 8, 14, 9], [8, 1, 3, 14], [15, 2, 1, 13], [6, 6, 9, 10], [12, 5, 4, 11], [3, 3, 12, 12]];
      for (i = 0; i < pairs.length; i++) {
        var pr = pairs[i];
        var x1 = gx + pr[0] * cs + 3, y1 = gy + pr[1] * cs + 3;
        var x2 = gx + pr[2] * cs + 3, y2 = gy + pr[3] * cs + 3;
        var mx = (x1 + x2) / 2 + (pr[1] - pr[3]) * 2, my = (y1 + y2) / 2 + (pr[0] - pr[2]) * 2;
        arcs.push(S("path", {d: "M" + x1 + " " + y1 + " Q" + mx + " " + my + " " + x2 + " " + y2, stroke: C.red, "stroke-width": 1.2, fill: "none", opacity: 0.8}, gridL));
      }
      TX(left, 230, 268, "every token attends to all HxW", {fs: 12, fill: C.sub, anchor: "middle"});
      TX(left, 230, 288, "O(H^2 W^2 C)", {fs: 14, fill: C.red, anchor: "middle", w: 700});
      var right = panel(g, 440, 110, 340, 250, "W-MSA: non-overlapping 8x8", C.teal);
      var gridR = S("g", {}, right);
      var rx = 490, ry = 140;
      for (i = 0; i <= 16; i++) {
        S("line", {x1: rx, y1: ry + i * cs, x2: rx + 16 * cs, y2: ry + i * cs, stroke: C.line, "stroke-width": 0.6}, gridR);
        S("line", {x1: rx + i * cs, y1: ry, x2: rx + i * cs, y2: ry + 16 * cs, stroke: C.line, "stroke-width": 0.6}, gridR);
      }
      var wins = [];
      for (var wx = 0; wx < 2; wx++) for (var wy = 0; wy < 2; wy++) {
        wins.push(S("rect", {x: rx + wx * 8 * cs, y: ry + wy * 8 * cs, width: 8 * cs, height: 8 * cs, fill: C.teal, opacity: 0.16, stroke: C.teal, "stroke-width": 1.4}, gridR));
      }
      var arcs2 = [];
      var p2 = [[1, 1, 6, 5], [2, 5, 5, 2], [9, 10, 14, 13], [10, 14, 12, 11], [3, 9, 6, 12], [11, 3, 13, 6]];
      for (i = 0; i < p2.length; i++) {
        var q = p2[i];
        var ax1 = rx + q[0] * cs + 3, ay1 = ry + q[1] * cs + 3;
        var ax2 = rx + q[2] * cs + 3, ay2 = ry + q[3] * cs + 3;
        arcs2.push(S("path", {d: "M" + ax1 + " " + ay1 + " Q" + (ax1 + ax2) / 2 + 8 + " " + (ay1 + ay2) / 2 - 8 + " " + ax2 + " " + ay2, stroke: C.teal, "stroke-width": 1.2, fill: "none", opacity: 0.8}, gridR));
      }
      TX(right, 610, 268, "64 tokens per window, N = HW/M^2 windows", {fs: 12, fill: C.sub, anchor: "middle"});
      TX(right, 610, 288, "O(M^2 H W C)", {fs: 14, fill: C.teal, anchor: "middle", w: 700});
      var yBase = 440;
      var b1 = bar(g, 200, 392, 110, yBase, C.red, "268M scores", "global, per head");
      var b2 = bar(g, 360, 436, 110, yBase, C.teal, "1M scores", "W-MSA, M=8");
      var note = TX(g, 520, 420, "~250x fewer scores on 128x128 -", {fs: 13, fill: C.ink});
      var note2 = TX(g, 520, 440, "attention finally fits in a restoration budget", {fs: 13, fill: C.ink});
      fade([left, gridL], ease(t / 0.35));
      fade([right, gridR], ease((t - 0.3) / 0.35));
      fade([b1, b2], ease((t - 0.65) / 0.35));
      fade([note, note2], ease((t - 0.75) / 0.25));
    }
  },
  {
    cap: "The restoration modulator: one learned bias shared by every window",
    foot: "S_i <- S_i + M_l before attention in EVERY LeWin block of decoder stage l; worth +0.46 dB on GoPro",
    build: function (g, t) {
      var wins = [], maps = [];
      var pos = [[100, 130], [300, 130], [100, 300], [300, 300]];
      for (var i = 0; i < 4; i++) {
        var wp = panel(g, pos[i][0], pos[i][1], 150, 120, null, C.teal);
        TX(wp, pos[i][0] + 75, pos[i][1] + 108, "window " + (i + 1), {fs: 11, fill: C.sub, anchor: "middle"});
        wins.push(wp);
        var mp = S("g", {}, wp);
        var mx = pos[i][0] + 35, my = pos[i][1] + 25;
        for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) {
          var v = (r + c) % 3 === 0 ? 0.55 : 0.2;
          S("rect", {x: mx + c * 16, y: my + r * 13, width: 14, height: 11, fill: C.blue, opacity: v}, mp);
        }
        maps.push(mp);
      }
      var mod = panel(g, 560, 190, 180, 110, null, C.purple);
      TX(mod, 650, 230, "M_l", {fs: 22, w: 700, anchor: "middle", fill: C.purple});
      TX(mod, 650, 256, "M x M x C", {fs: 13, anchor: "middle"});
      TX(mod, 650, 276, "learned, per stage", {fs: 11, fill: C.sub, anchor: "middle"});
      var eq = TX(g, 540, 350, "S_i = softmax(QK^T / sqrt(d_k) + M_l + B) V", {fs: 14, fill: C.ink, w: 700});
      var eq2 = TX(g, 540, 375, "same M_l added to ALL windows at this scale", {fs: 12, fill: C.purple});
      var arrows = [];
      for (i = 0; i < 4; i++) {
        var tx0 = pos[i][0] + (i % 2 === 0 ? 150 : 150), ty0 = pos[i][1] + 60;
        arrows.push(arrow(g, 560, 235 + i * 8, tx0 + 8, ty0, C.purple, "arrP"));
      }
      var chips = [
        chip(g, 540, 400, "+0.46 dB GoPro", C.teal),
        chip(g, 700, 400, "+0.41 dB SPAD", C.teal),
        chip(g, 540, 436, "+0.03 dB SIDD", C.teal)
      ];
      var note = TX(g, 60, 460, "a static per-scale prior: not input-conditional, just 'where should attention live at this zoom'", {fs: 12, fill: C.sub});
      fade(wins.concat(maps), ease(t / 0.4));
      fade([mod, eq, eq2], ease((t - 0.35) / 0.3));
      fade(arrows, ease((t - 0.55) / 0.25));
      fade(chips.concat([note]), ease((t - 0.75) / 0.25));
    }
  },
  {
    cap: "State of the art on four restoration tasks",
    foot: "PSNR vs previous best: SIDD +0.14, GoPro +0.31, DPD +1.04, SPAD +3.74 dB - the biggest win is heavy real rain",
    build: function (g, t) {
      var yBase = 400;
      function yOf(v) { return yBase - (v - 20) * 7.5; }
      var tasks = [
        {name: "SIDD denoise", prev: 39.75, uv: 39.89, pl: "NBNet", d: "+0.14"},
        {name: "GoPro deblur", prev: 32.66, uv: 32.97, pl: "MPRNet", d: "+0.31"},
        {name: "DPD defocus", prev: 25.24, uv: 26.28, pl: "KPAC", d: "+1.04"},
        {name: "SPAD derain", prev: 44.10, uv: 47.84, pl: "SPAIR", d: "+3.74"}
      ];
      var all = [];
      for (var i = 0; i < tasks.length; i++) {
        var x = 90 + i * 210;
        var tk = tasks[i];
        var b0 = bar(g, x, yOf(tk.prev), 52, yBase, C.dim, tk.prev.toFixed(2), tk.pl);
        var b1 = bar(g, x + 62, yOf(tk.uv), 52, yBase, C.teal, tk.uv.toFixed(2), "Uformer-B");
        var d = TX(g, x + 57, Math.min(yOf(tk.prev), yOf(tk.uv)) - 26, tk.d, {fs: 15, fill: C.orange, w: 700, anchor: "middle"});
        all.push(b0, b1, d);
      }
      TX(g, 90, 460, "gray = previous state of the art, teal = Uformer-B (PSNR, dB)", {fs: 12, fill: C.sub});
      var note = TX(g, 560, 130, "SPAD: 47.84 dB,", {fs: 15, fill: C.ink, w: 700});
      var note2 = TX(g, 560, 152, "a 3.74 dB jump", {fs: 15, fill: C.teal, w: 700});
      for (var gi = 0; gi < 4; gi++) {
        var tt = ease((t - gi * 0.15) / 0.2);
        fade([all[gi * 3], all[gi * 3 + 1], all[gi * 3 + 2]], tt);
      }
      fade([note, note2], ease((t - 0.7) / 0.3));
    }
  },
  {
    cap: "Ablations: which pieces actually carry the gain",
    foot: "hierarchy beats a single-scale ViT by 1.26 dB; conv blocks need 2x params for less quality; modulator +0.03 to +0.46 dB",
    build: function (g, t) {
      var p1 = panel(g, 50, 110, 420, 200, "SIDD: architecture (Table 5)", C.line);
      var yBase = 270;
      var rows = [
        {n: "ViT single-scale", v: 38.51, c: C.red, p: "14.86M"},
        {n: "UNet-T (conv)", v: 39.62, c: C.dim, p: "9.50M"},
        {n: "Uformer-T", v: 39.66, c: C.teal, p: "5.23M"}
      ];
      var els1 = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 150 + i * 40;
        var w = (rows[i].v - 38) * 90;
        TX(p1, 66, y + 14, rows[i].n, {fs: 12, fill: C.sub});
        S("rect", {x: 210, y: y, width: w, height: 20, rx: 3, fill: rows[i].c, opacity: 0.85}, p1);
        TX(p1, 216 + w, y + 15, rows[i].v.toFixed(2) + " dB", {fs: 12, fill: rows[i].c, w: 700});
        TX(p1, 400, y + 15, rows[i].p, {fs: 11, fill: C.dim, anchor: "end"});
        els1.push(p1);
      }
      var p2 = panel(g, 500, 110, 410, 95, "GoPro: modulator on/off (Table 7)", C.line);
      var m1 = bar(g, 560, 160, 60, 195, C.dim, "29.11", "off");
      var m2 = bar(g, 650, 145, 60, 195, C.teal, "29.57", "on");
      var d1 = TX(p2, 740, 175, "+0.46 dB", {fs: 14, fill: C.orange, w: 700});
      var p3 = panel(g, 500, 215, 410, 95, "where to add locality? (Table 6)", C.line);
      var f1 = TX(p3, 520, 255, "in the FFN (LeFF):  +0.03 - 0.07 dB", {fs: 13, fill: C.teal, w: 700});
      var f2 = TX(p3, 520, 280, "in the attention scores:  -0.02 dB", {fs: 13, fill: C.red});
      var note = TX(g, 50, 350, "the U-structure is the load-bearing wall: at the same scale a plain", {fs: 13, fill: C.sub});
      var note2 = TX(g, 50, 370, "ViT loses 1.26 dB - window attention needs the hierarchy to see far.", {fs: 13, fill: C.ink});
      var note3 = TX(g, 50, 400, "Uformer-T: fewer params AND fewer GMACs than the conv UNet it beats.", {fs: 13, fill: C.orange});
      fade([p1].concat(els1.slice(0, 1)), ease(t / 0.35));
      fade([p2, m1, m2, d1], ease((t - 0.3) / 0.3));
      fade([p3, f1, f2], ease((t - 0.5) / 0.3));
      fade([note, note2, note3], ease((t - 0.7) / 0.3));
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
  titleTx = TX(svg, 40, 54, "", {fs: 28, w: 800});
  subTx = TX(svg, 40, 84, "Wang et al., CVPR 2022 - Uformer: A General U-Shaped Transformer for Image Restoration", {fill: C.dim, fs: 15});
  S("line", {x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1}, svg);
  footerTx = TX(svg, 40, 522, "", {fill: C.sub, fs: 15});
  stage = S("g", {}, svg);
  var loc = window.location || (typeof location !== "undefined" ? location : {search: ""});
  var qs = new URLSearchParams(loc.search);
  var st = parseInt(qs.get("step"), 10);
  idx = isNaN(st) ? 0 : Math.max(0, Math.min(STEPS.length - 1, st - 1));
  var prev = btn(svg, 740, "prev", function () { go(idx - 1); });
  btnTx = btn(svg, 824, "pause", function () { playing = !playing; if (playing) t0 = performance.now(); btnTx.textContent = playing ? "pause" : "play"; });
  btn(svg, 908, "next", function () { go(idx + 1); });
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