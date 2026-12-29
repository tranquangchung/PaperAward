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
    cap: "One photo, infinite backs",
    foot: "a monocular view is under-constrained: every hidden side that fits the photo is a valid answer",
    build: function (g, t) {
      var els = [];
      var pg = S("g", {}, g);
      panel(pg, 50, 100, 210, 220, "input: one view", C.teal);
      S("ellipse", {cx: 155, cy: 195, rx: 52, ry: 44, fill: C.red, opacity: 0.8}, pg);
      S("path", {d: "M 205 180 q 30 14 0 34", fill: "none", stroke: C.red, "stroke-width": 7}, pg);
      S("rect", {x: 120, y: 240, width: 70, height: 8, rx: 3, fill: C.dim}, pg);
      TX(pg, 155, 290, "red mug, front view", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(pg);
      var qg = S("g", {}, g);
      S("path", {d: "M 275 200 h 45", stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "5 5"}, qg);
      TX(qg, 297, 180, "?", {fill: C.orange, fs: 30, anchor: "middle", w: 700});
      TX(qg, 312, 235, "back side:", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(qg, 312, 253, "never seen", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(qg);
      var pats = [["stripes", C.blue], ["dots", C.purple], ["blank", C.dim]];
      for (var i = 0; i < 3; i++) {
        var cg = S("g", {}, g);
        var cx = 355 + i * 140;
        S("rect", {x: cx, y: 130, width: 110, height: 140, rx: 8, fill: "none", stroke: C.dim, "stroke-width": 1.4, "stroke-dasharray": "6 5"}, cg);
        if (i === 0) {
          for (var k = 0; k < 4; k++) S("line", {x1: cx + 12, y1: 155 + k * 28, x2: cx + 98, y2: 155 + k * 28, stroke: C.blue, "stroke-width": 3, opacity: 0.6}, cg);
        } else if (i === 1) {
          for (var r2 = 0; r2 < 3; r2++) for (var c2 = 0; c2 < 3; c2++) S("circle", {cx: cx + 28 + c2 * 27, cy: 160 + r2 * 34, r: 5, fill: C.purple, opacity: 0.7}, cg);
        }
        TX(cg, cx + 55, 300, "sample " + "ABC".charAt(i) + ": " + pats[i][0], {fill: C.sub, fs: 12, anchor: "middle"});
        els.push(cg);
      }
      var tg = S("g", {}, g);
      panel(tg, 50, 350, 860, 120, null, C.dim);
      TX(tg, 480, 384, "the task:   x_hat(R, T)  =  f( x, R, T )", {fill: C.ink, fs: 20, anchor: "middle", w: 700});
      TX(tg, 480, 416, "one photo x, a relative camera transform (R, T), and the image f would see from there", {fill: C.sub, fs: 14, anchor: "middle"});
      TX(tg, 480, 444, "occluded regions must be imagined - a probabilistic model can sample plausible continuations", {fill: C.sub, fs: 13, anchor: "middle"});
      els.push(tg);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Bolt on the camera dial",
    foot: "SD knows every chair angle - it just lacks a viewpoint handle; one new FC layer supplies it",
    build: function (g, t) {
      var els = [];
      var bg = S("g", {}, g);
      panel(bg, 50, 100, 860, 110, "pretrained Stable Diffusion", C.dim);
      for (var i = 0; i < 5; i++) {
        var cx = 90 + i * 118;
        S("rect", {x: cx, y: 138, width: 56, height: 40, rx: 6, fill: C.blue, opacity: 0.45}, bg);
        S("rect", {x: cx + 8, y: 128, width: 40, height: 12, rx: 4, fill: C.blue, opacity: 0.45}, bg);
        TX(bg, cx + 28, 196, "front", {fill: C.sub, fs: 10, anchor: "middle"});
      }
      TX(bg, 815, 152, "canonical-pose bias:", {fill: C.orange, fs: 13, anchor: "middle"});
      TX(bg, 815, 172, "every chair faces you", {fill: C.orange, fs: 13, anchor: "middle"});
      els.push(bg);
      var ag = S("g", {}, g);
      panel(ag, 60, 230, 150, 80, "CLIP_img(x)", C.teal);
      TX(ag, 135, 285, "768-D semantics", {fill: C.sub, fs: 12, anchor: "middle"});
      panel(ag, 60, 330, 150, 60, "pose (R, T)", C.purple);
      TX(ag, 135, 372, "4-D vector", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(ag);
      var cg = S("g", {}, g);
      S("rect", {x: 250, y: 280, width: 120, height: 60, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 1.4}, cg);
      TX(cg, 310, 305, "concat", {fill: C.ink, fs: 14, anchor: "middle", w: 700});
      TX(cg, 310, 327, "772-D", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(cg);
      var fg = S("g", {}, g);
      S("rect", {x: 420, y: 272, width: 170, height: 76, rx: 8, fill: C.orange, opacity: 0.18, stroke: C.orange, "stroke-width": 1.6}, fg);
      TX(fg, 505, 300, "NEW FC layer", {fill: C.orange, fs: 14, anchor: "middle", w: 700});
      TX(fg, 505, 322, "772 -> 768", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(fg, 505, 340, "learning rate 10x", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(fg);
      var ug = S("g", {}, g);
      panel(ug, 650, 240, 200, 140, "U-Net", C.blue);
      TX(ug, 750, 300, "cross-attention", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(ug, 750, 322, "slot that used to", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(ug, 750, 340, "hold the text prompt", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(ug, 750, 366, "posed CLIP embedding", {fill: C.teal, fs: 13, anchor: "middle", w: 700});
      els.push(ug);
      arrow(ag, 214, 300, 246, 305, C.teal, "arrT");
      arrow(ag, 214, 355, 246, 325, C.purple, "arrP");
      arrow(cg, 374, 310, 416, 310, C.teal, "arrT");
      arrow(fg, 594, 310, 646, 310, C.orange, "arrO");
      var ng = S("g", {}, g);
      panel(ng, 60, 392, 840, 58, null, C.dim);
      TX(ng, 480, 416, "trained on ~10M rendered Objaverse pairs - the rest of Stable Diffusion stays frozen", {fill: C.ink, fs: 14, anchor: "middle"});
      TX(ng, 480, 442, "pairs differ only in pose, so the gradient teaches the mapping between viewpoints, not object classes", {fill: C.sub, fs: 13, anchor: "middle"});
      els.push(ng);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Two streams into one U-Net",
    foot: "semantics via attention, identity via pixels - both null-able for classifier-free guidance",
    build: function (g, t) {
      var els = [];
      var xg = S("g", {}, g);
      panel(xg, 50, 120, 150, 160, "input image x", C.red);
      S("ellipse", {cx: 125, cy: 195, rx: 34, ry: 28, fill: C.red, opacity: 0.8}, xg);
      S("path", {d: "M 155 185 q 20 10 0 24", fill: "none", stroke: C.red, "stroke-width": 5}, xg);
      TX(xg, 125, 255, "the one photo", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(xg);
      var sg = S("g", {}, g);
      panel(sg, 260, 90, 220, 90, "semantic stream", C.teal);
      TX(sg, 370, 135, "CLIP_img -> +pose -> FC", {fill: C.ink, fs: 12, anchor: "middle"});
      TX(sg, 370, 158, "what the object IS", {fill: C.teal, fs: 13, anchor: "middle", w: 700});
      panel(sg, 260, 210, 220, 90, "identity stream", C.blue);
      TX(sg, 370, 255, "channel-concatenate", {fill: C.ink, fs: 12, anchor: "middle"});
      TX(sg, 370, 278, "how it LOOKS: raw pixels", {fill: C.blue, fs: 13, anchor: "middle", w: 700});
      els.push(sg);
      var ng = S("g", {}, g);
      panel(ng, 260, 330, 220, 70, null, C.dim);
      TX(ng, 370, 358, "CFG dropout: randomly null", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(ng, 370, 380, "BOTH streams during training", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(ng);
      var ug = S("g", {}, g);
      panel(ug, 560, 120, 190, 180, "denoising U-Net", C.purple);
      TX(ug, 655, 170, "cross-attention", {fill: C.teal, fs: 13, anchor: "middle"});
      TX(ug, 655, 200, "input channels", {fill: C.blue, fs: 13, anchor: "middle"});
      TX(ug, 655, 240, "predict noise eps", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(ug, 655, 268, "at timestep t", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(ug);
      var og = S("g", {}, g);
      panel(og, 800, 120, 120, 180, "output", C.orange);
      TX(og, 860, 180, "guided", {fill: C.ink, fs: 13, anchor: "middle", w: 700});
      TX(og, 860, 202, "denoising", {fill: C.ink, fs: 13, anchor: "middle", w: 700});
      TX(og, 860, 236, "scale s", {fill: C.orange, fs: 13, anchor: "middle"});
      TX(og, 860, 264, "2 passes / step:", {fill: C.sub, fs: 11, anchor: "middle"});
      TX(og, 860, 282, "cond vs uncond", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(og);
      arrow(xg, 204, 160, 256, 135, C.red, "arrR");
      arrow(xg, 204, 200, 256, 250, C.red, "arrR");
      arrow(sg, 484, 135, 556, 165, C.teal, "arrT");
      arrow(sg, 484, 255, 556, 210, C.blue, "arrB");
      arrow(ug, 754, 210, 796, 210, C.purple, "arrP");
      var fg = S("g", {}, g);
      panel(fg, 50, 406, 870, 44, null, C.dim);
      TX(fg, 480, 434, "high s for crisp viewpoints; SJC reconstruction pushes s far above usual - fidelity over diversity", {fill: C.sub, fs: 13, anchor: "middle"});
      els.push(fg);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "One model, two jobs",
    foot: "the same view-conditioned model that renders new angles can also score a neural field into full 3D",
    build: function (g, t) {
      var els = [];
      var fg = S("g", {}, g);
      panel(fg, 50, 100, 200, 170, "VoxelRF field", C.purple);
      for (var r = 0; r < 4; r++) {
        for (var c = 0; c < 4; c++) {
          S("rect", {x: 75 + c * 38, y: 135 + r * 30, width: 32, height: 24, rx: 3, fill: C.purple, opacity: 0.15 + 0.1 * ((r + c) % 3)}, fg);
        }
      }
      TX(fg, 150, 258, "density + color, 200^3", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(fg);
      var rg = S("g", {}, g);
      panel(rg, 310, 100, 170, 110, "render view i", C.blue);
      S("ellipse", {cx: 395, cy: 155, rx: 30, ry: 24, fill: C.red, opacity: 0.7}, rg);
      TX(rg, 395, 196, "volumetric rendering", {fill: C.sub, fs: 11, anchor: "middle"});
      panel(rg, 310, 230, 170, 70, null, C.dim);
      TX(rg, 395, 258, "+ Gaussian noise", {fill: C.ink, fs: 12, anchor: "middle"});
      TX(rg, 395, 280, "sampled pose (R_i, T_i)", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(rg);
      var dg = S("g", {}, g);
      panel(dg, 540, 100, 200, 200, "Zero-1-to-3", C.teal);
      TX(dg, 640, 140, "denoise the noisy render", {fill: C.ink, fs: 12, anchor: "middle"});
      TX(dg, 640, 164, "on the ORIGINAL photo", {fill: C.sub, fs: 11, anchor: "middle"});
      TX(dg, 640, 184, "+ sampled pose, at high s", {fill: C.sub, fs: 11, anchor: "middle"});
      TX(dg, 640, 216, "grad log p(x_pi)", {fill: C.teal, fs: 15, anchor: "middle", w: 700});
      TX(dg, 640, 244, "score toward the input view", {fill: C.teal, fs: 12, anchor: "middle"});
      TX(dg, 640, 272, "PAAS-style objective (Eq. 3)", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(dg);
      arrow(fg, 254, 155, 306, 150, C.purple, "arrP");
      arrow(rg, 484, 150, 536, 160, C.blue, "arrB");
      var sg = S("g", {}, g);
      arrow(sg, 536, 260, 260, 230, C.orange, "arrO");
      TX(sg, 400, 330, "score gradient reshapes the field", {fill: C.orange, fs: 12, anchor: "middle"});
      els.push(sg);
      var lg = S("g", {}, g);
      panel(lg, 50, 352, 690, 96, null, C.dim);
      TX(lg, 395, 382, "MSE on the input view  +  depth-smoothness loss  +  near-view consistency loss", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(lg, 395, 408, "~30 min per object on one GPU; hidden sides get sampled, not hallucinated deterministically", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(lg, 395, 432, "the field is the only thing optimized - the diffusion model is a frozen critic", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(lg);
      var mg = S("g", {}, g);
      panel(mg, 770, 100, 150, 200, "mesh out", C.orange);
      TX(mg, 845, 140, "smooth 7^3", {fill: C.ink, fs: 12, anchor: "middle"});
      TX(mg, 845, 164, "erode 5^3", {fill: C.ink, fs: 12, anchor: "middle"});
      TX(mg, 845, 188, "marching cubes", {fill: C.ink, fs: 12, anchor: "middle"});
      S("path", {d: "M 810 240 l 35 -22 l 35 22 l -35 22 z", fill: "none", stroke: C.orange, "stroke-width": 1.6}, mg);
      S("path", {d: "M 810 240 l 0 18 l 35 22 l 0 -18", fill: "none", stroke: C.orange, "stroke-width": 1.6}, mg);
      S("path", {d: "M 845 262 l 35 -22 l 0 18 l -35 22", fill: "none", stroke: C.orange, "stroke-width": 1.6}, mg);
      TX(mg, 845, 292, "watertight mesh", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(mg);
      arrow(dg, 744, 200, 766, 200, C.teal, "arrT");
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "The scoreboard",
    foot: "PSNR and IoU on Google Scanned Objects - beats baselines trained with 3D data, using none",
    build: function (g, t) {
      var els = [];
      var bars = [[95, "DietNeRF", 8.933, 20, C.dim], [185, "ImgVar", 5.914, 20, C.dim], [275, "SJC-I", 6.573, 20, C.dim], [365, "Ours", 18.378, 20, C.teal]];
      var ag = S("g", {}, g);
      panel(ag, 50, 100, 430, 264, "GSO novel views: PSNR", C.sub);
      for (var i = 0; i < bars.length; i++) {
        var bx = bars[i][0], v = bars[i][2];
        var h = v / 20 * 190;
        S("rect", {x: bx, y: 300 - h, width: 70, height: h, fill: bars[i][4], opacity: 0.75}, ag);
        TX(ag, bx + 35, 292 - h, v.toFixed(2), {fill: C.ink, fs: 12, anchor: "middle", w: 700});
        TX(ag, bx + 35, 322, bars[i][1], {fill: C.sub, fs: 11, anchor: "middle"});
      }
      S("line", {x1: 70, y1: 300, x2: 460, y2: 300, stroke: C.ink, "stroke-width": 1}, ag);
      TX(ag, 265, 348, "LPIPS 0.088 vs 0.412 - same story on out-of-distribution RTMV", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(ag);
      var bars2 = [[545, "MCC", 0.2343, C.dim], [635, "SJC-I", 0.1332, C.dim], [725, "Point-E", 0.2944, C.dim], [815, "Ours", 0.5052, C.teal]];
      var bg = S("g", {}, g);
      panel(bg, 510, 100, 410, 264, "GSO 3D: volumetric IoU", C.sub);
      for (var j = 0; j < bars2.length; j++) {
        var b2x = bars2[j][0], v2 = bars2[j][2];
        var h2 = v2 / 0.55 * 190;
        S("rect", {x: b2x, y: 300 - h2, width: 70, height: h2, fill: bars2[j][3], opacity: 0.75}, bg);
        TX(bg, b2x + 35, 292 - h2, v2.toFixed(3), {fill: C.ink, fs: 11, anchor: "middle", w: 700});
        TX(bg, b2x + 35, 322, bars2[j][1], {fill: C.sub, fs: 11, anchor: "middle"});
      }
      S("line", {x1: 530, y1: 300, x2: 900, y2: 300, stroke: C.ink, "stroke-width": 1}, bg);
      TX(bg, 715, 348, "also best Chamfer distance: 0.0717", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(bg);
      var fg = S("g", {}, g);
      panel(fg, 50, 386, 870, 64, null, C.dim);
      TX(fg, 480, 404, "trained ONLY on synthetic Objaverse renders - zero-shot on scans, clutter, iPhone photos, paintings", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(fg, 480, 424, "novel view: ~2 s on one GPU    |    full 3D reconstruction: ~30 min    |    no 3D supervision anywhere", {fill: C.sub, fs: 13, anchor: "middle"});
      TX(fg, 480, 442, "IoU 0.505 vs 0.294: view-conditioned priors beat dedicated 3D networks at reconstructing volume", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(fg);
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
  subTx = TX(svg, 40, 84, "Liu, Wu et al., ICCV 2023 - Zero-1-to-3", {fill: C.dim, fs: 15});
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