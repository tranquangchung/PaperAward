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
    cap: "The scene IS the data: voxels with harmonics",
    foot: "each occupied corner stores 1 opacity + 27 SH coefficients; nothing pretrained",
    build: function (g, t) {
      var els = [];
      var gg = S("g", {}, g);
      TX(gg, 200, 128, "sparse voxel grid (256^3)", {fill: C.sub, fs: 13, anchor: "middle"});
      var occ = [[1,2],[2,1],[2,3],[3,2],[3,3],[4,2],[2,4],[3,4],[5,3],[4,4],[5,4],[6,3]];
      for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
        var hot = false;
        for (var o = 0; o < occ.length; o++) if (occ[o][0] === r && occ[o][1] === c) hot = true;
        if (hot) S("rect", {x: 80 + c * 30, y: 145 + r * 30, width: 26, height: 26, rx: 4, fill: C.teal, opacity: 0.5}, gg);
        else S("rect", {x: 80 + c * 30, y: 145 + r * 30, width: 26, height: 26, rx: 4, fill: "none", stroke: C.line, "stroke-width": 0.8}, gg);
      }
      TX(gg, 200, 408, "empty corners cost nothing", {fill: C.dim, fs: 12, anchor: "middle"});
      els.push(gg);
      var vg = S("g", {}, g);
      panel(vg, 420, 130, 250, 150, "one occupied voxel", C.teal);
      TX(vg, 436, 180, "sigma = 0.72", {fill: C.ink, fs: 14, w: 700});
      TX(vg, 436, 206, "SH coeffs (deg 2):", {fill: C.sub, fs: 13});
      for (var i = 0; i < 9; i++) {
        S("circle", {cx: 452 + (i % 3) * 26, cy: 228 + Math.floor(i / 3) * 22, r: 6, fill: C.purple, opacity: 0.4 + 0.15 * i}, vg);
      }
      TX(vg, 540, 240, "x3 channels", {fill: C.dim, fs: 12});
      TX(vg, 540, 258, "= 27 per voxel", {fill: C.purple, fs: 12});
      els.push(vg);
      var sg = S("g", {}, g);
      panel(sg, 700, 130, 220, 150, "free parameters", C.orange);
      TX(sg, 716, 180, "~8M numbers for", {fill: C.ink, fs: 13});
      TX(sg, 716, 200, "a 512^3 scene", {fill: C.ink, fs: 13});
      TX(sg, 716, 226, "no MLP, no encoder,", {fill: C.sub, fs: 12});
      TX(sg, 716, 244, "no pretraining", {fill: C.sub, fs: 12});
      els.push(sg);
      chip(g, 420, 320, "spherical harmonics = view-dependent color", C.purple);
      chip(g, 420, 354, "opacity = how much light the voxel blocks", C.blue);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Trilinear interpolation: 8 corners make it continuous",
    foot: "the sample point blends its 8 voxel corners; this continuity is worth more than resolution",
    build: function (g, t) {
      var els = [];
      var x0 = 90, y0 = 150, cs = 90;
      var gg = S("g", {}, g);
      TX(gg, x0 + cs, y0 - 18, "one voxel cell, zoomed", {fill: C.sub, fs: 13, anchor: "middle"});
      for (var d = 0; d < 2; d++) for (var r = 0; r < 2; r++) for (var c = 0; c < 2; c++) {
        var ox = d * 34, oy = -d * 26;
        S("rect", {x: x0 + c * cs + ox, y: y0 + r * cs + oy, width: cs, height: cs, rx: 3,
          fill: "none", stroke: C.line, "stroke-width": 1, opacity: d ? 0.5 : 1}, gg);
      }
      var corners = [[0,0,0,C.teal],[1,0,0,C.blue],[0,1,0,C.orange],[1,1,0,C.purple],[0,0,1,C.pink],[1,0,1,C.red],[0,1,1,C.blue],[1,1,1,C.teal]];
      for (var k = 0; k < corners.length; k++) {
        var cc = corners[k], px = x0 + cc[0] * cs + cc[2] * 34, py = y0 + cc[1] * cs - cc[2] * 26;
        S("circle", {cx: px, cy: py, r: 7, fill: cc[3]}, gg);
      }
      var sx = x0 + 0.62 * cs + 17, sy = y0 + 0.4 * cs - 10;
      S("circle", {cx: sx, cy: sy, r: 9, fill: C.ink}, gg);
      TX(gg, sx + 14, sy + 4, "sample p", {fill: C.ink, fs: 12});
      els.push(gg);
      var ag = S("g", {}, g);
      for (var j = 0; j < corners.length; j++) {
        var cj = corners[j], qx = x0 + cj[0] * cs + cj[2] * 34, qy = y0 + cj[1] * cs - cj[2] * 26;
        arrow(ag, qx, qy, sx, sy, cj[3], "arrS", "3 3");
      }
      TX(ag, sx + 60, sy + 60, "weights = position", {fill: C.dim, fs: 11});
      TX(ag, sx + 60, sy + 76, "inside the cell", {fill: C.dim, fs: 11});
      els.push(ag);
      var rg = S("g", {}, g);
      panel(rg, 480, 140, 440, 130, "why it matters (Table 1)", C.teal);
      TX(rg, 496, 190, "trilinear 128^3:  28.46 PSNR", {fill: C.teal, fs: 14, w: 700});
      TX(rg, 496, 214, "nearest-nbr 256^3: 27.17 PSNR", {fill: C.dim, fs: 14});
      TX(rg, 496, 240, "continuous objective beats raw resolution", {fill: C.sub, fs: 12});
      panel(rg, 480, 290, 440, 96, "and it is stable", C.orange);
      TX(rg, 496, 336, "piecewise-constant voxels optimize a", {fill: C.sub, fs: 13});
      TX(rg, 496, 356, "discontinuous model: LR-sensitive, blurry", {fill: C.sub, fs: 13});
      els.push(rg);
      fade(els, ease(t * 1.7));
    }
  },
  {
    cap: "Volume rendering: the part NeRF actually contributed",
    foot: "front-to-back compositing of interpolated samples; the renderer is the network-free core",
    build: function (g, t) {
      var els = [];
      var rg = S("g", {}, g);
      TX(rg, 60, 130, "ray through the grid", {fill: C.sub, fs: 13});
      arrow(rg, 60, 170, 560, 170, C.sub, "arrS");
      var sig = [0.9, 0.5, 0.15, 0.05, 0.3, 0.8], cols = [C.orange, C.teal, C.purple, C.dim, C.blue, C.pink];
      var T = 1.0, acc = 0;
      for (var i = 0; i < 6; i++) {
        var x = 100 + i * 80, a = 1 - Math.exp(-sig[i]);
        S("circle", {cx: x, cy: 170, r: 12, fill: cols[i], opacity: 0.25 + 0.6 * sig[i]}, rg);
        TX(rg, x, 148, "sigma " + sig[i].toFixed(2), {fill: C.sub, fs: 10, anchor: "middle"});
        TX(rg, x, 202, "T=" + T.toFixed(2), {fill: C.dim, fs: 10, anchor: "middle"});
        acc += T * a;
        T *= (1 - a);
      }
      S("rect", {x: 590, y: 150, width: 44, height: 44, rx: 6, fill: C.panel, stroke: C.teal, "stroke-width": 1.4}, rg);
      TX(rg, 612, 214, "pixel", {fill: C.sub, fs: 11, anchor: "middle"});
      arrow(rg, 562, 170, 586, 172, C.teal, "arrT");
      els.push(rg);
      var cg = S("g", {}, g);
      panel(cg, 60, 240, 500, 110, "compositing, one line of math", C.teal);
      TX(cg, 76, 292, "C_hat = SUM  T_i * (1 - exp(-sigma_i*delta_i)) * c_i", {fill: C.ink, fs: 14, w: 700});
      TX(cg, 76, 320, "T_i = exp(-SUM_{j<i} sigma_j * delta_j)", {fill: C.sub, fs: 13});
      TX(cg, 76, 340, "c_i from harmonics at the view direction", {fill: C.dim, fs: 12});
      els.push(cg);
      var sg = S("g", {}, g);
      panel(sg, 620, 240, 300, 110, "what changed vs NeRF", C.orange);
      TX(sg, 636, 290, "NeRF: MLP at every sample", {fill: C.dim, fs: 13});
      TX(sg, 636, 312, "Plenoxels: table lookup + blend", {fill: C.teal, fs: 13});
      TX(sg, 636, 336, "hundreds of samples, zero FLOPs of net", {fill: C.sub, fs: 11});
      els.push(sg);
      chip(g, 620, 380, "differentiable: pixel error flows to sigma", C.blue);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Loss: MSE on pixels plus TV on the grid",
    foot: "RMSProp touches every coefficient; gradients hit as few as 1% of voxels per batch",
    build: function (g, t) {
      var els = [];
      var mg = S("g", {}, g);
      panel(mg, 70, 130, 240, 130, "reconstruction", C.teal);
      S("rect", {x: 90, y: 165, width: 80, height: 70, rx: 4, fill: C.panel, stroke: C.teal, "stroke-width": 1.2}, mg);
      S("rect", {x: 200, y: 165, width: 80, height: 70, rx: 4, fill: C.panel, stroke: C.red, "stroke-width": 1.2}, mg);
      TX(mg, 130, 252, "rendered", {fill: C.teal, fs: 11, anchor: "middle"});
      TX(mg, 240, 252, "photo", {fill: C.red, fs: 11, anchor: "middle"});
      TX(mg, 178, 205, "MSE", {fill: C.ink, fs: 14, anchor: "middle", w: 700});
      els.push(mg);
      var tg = S("g", {}, g);
      panel(tg, 350, 130, 260, 130, "total variation", C.orange);
      S("rect", {x: 380, y: 180, width: 40, height: 40, rx: 4, fill: C.blue, opacity: 0.6}, tg);
      S("rect", {x: 420, y: 180, width: 40, height: 40, rx: 4, fill: C.blue, opacity: 0.25}, tg);
      arrow(tg, 420, 200, 460, 200, C.orange, "arrO");
      TX(tg, 480, 190, "penalize", {fill: C.orange, fs: 12});
      TX(tg, 480, 208, "neighbor diff", {fill: C.orange, fs: 12});
      TX(tg, 380, 244, "floaters pay more than smooth surfaces", {fill: C.sub, fs: 11});
      els.push(tg);
      var og = S("g", {}, g);
      panel(og, 650, 130, 270, 130, "optimizer", C.blue);
      TX(og, 666, 180, "RMSProp, batch 5000 rays", {fill: C.ink, fs: 13});
      TX(og, 666, 202, "sigma: delayed exp decay", {fill: C.sub, fs: 12});
      TX(og, 666, 222, "SH: exp 0.01 -> 5e-6", {fill: C.sub, fs: 12});
      TX(og, 666, 244, "TV on 1% of voxels / step", {fill: C.dim, fs: 12});
      els.push(og);
      var ug = S("g", {}, g);
      var xs = [140, 260, 380, 500, 620, 740];
      for (var i = 0; i < xs.length; i++) {
        var hot = i === 1 || i === 3;
        S("rect", {x: xs[i], y: 320, width: 60, height: 40, rx: 5, fill: hot ? C.teal : C.line, opacity: hot ? 0.8 : 0.5}, ug);
        if (hot) arrow(ug, xs[i] + 30, 316, xs[i] + 30, 296, C.teal, "arrT");
      }
      TX(ug, 440, 392, "sparse updates: ~1% of voxels get gradients", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(ug);
      chip(g, 140, 420, "no Hessian: RMSProp eases ill-conditioning", C.purple);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Coarse-to-fine, then the 100x",
    foot: "optimize, prune, subdivide in half, repeat: 512^3 detail in 11 minutes on one GPU",
    build: function (g, t) {
      var els = [];
      var lg = S("g", {}, g);
      function mini(x, n, pruned, label, color) {
        var mg = S("g", {}, lg);
        var cs = 96 / n;
        for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
          var keep = !pruned || ((r * 7 + c * 13) % 5) !== 0;
          if (!keep) continue;
          S("rect", {x: x + c * cs, y: 150 + r * cs, width: cs - 1, height: cs - 1, rx: 1, fill: color, opacity: 0.35 + 0.4 * (r / n)}, mg);
        }
        TX(mg, x + 48, 268, label, {fill: C.sub, fs: 11, anchor: "middle"});
        return mg;
      }
      els.push(mini(70, 4, true, "256^3, pruned", C.blue));
      arrow(lg, 185, 200, 235, 200, C.orange, "arrO");
      TX(lg, 210, 190, "prune", {fill: C.orange, fs: 11, anchor: "middle"});
      els.push(mini(240, 8, false, "subdivide x8", C.teal));
      arrow(lg, 355, 200, 405, 200, C.teal, "arrT");
      TX(lg, 380, 190, "512^3", {fill: C.teal, fs: 11, anchor: "middle"});
      els.push(mini(410, 16, false, "11 min total", C.teal));
      TX(lg, 300, 300, "children re-init by trilinear copies of the parent", {fill: C.dim, fs: 11, anchor: "middle"});
      els.push(lg);
      var bg = S("g", {}, g);
      TX(bg, 690, 140, "train time, one scene", {fill: C.sub, fs: 13, anchor: "middle"});
      var yBase = 300, lx = function (m) { return 60 * Math.log10(m + 1); };
      bar(bg, 560, yBase - lx(11), 60, yBase, C.teal, "11 min", "Plenoxels");
      bar(bg, 650, yBase - lx(1440), 60, yBase, C.red, "1.45 d", "JAXNeRF");
      bar(bg, 740, yBase - lx(1440), 60, yBase, C.dim, "~1 d", "NeRF");
      TX(bg, 560, 340, "log scale", {fill: C.dim, fs: 10});
      TX(bg, 560, 366, "same PSNR: 31.71 vs 31.85", {fill: C.ink, fs: 13, w: 700});
      chip(bg, 560, 386, "100x faster convergence", C.teal);
      els.push(bg);
      fade(els, ease(t * 1.5));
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
  titleTx = TX(svg, 40, 54, "", {fs: 26, w: 800});
  subTx = TX(svg, 40, 84, "Yu, Fridovich-Keil et al., CVPR 2022 - Plenoxels", {fill: C.dim, fs: 15});
  S("line", {x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1}, svg);
  footerTx = TX(svg, 40, 522, "", {fill: C.sub, fs: 14});
  stage = S("g", {}, svg);
  var loc = window.location || (typeof location !== "undefined" ? location : {search: ""});
  var qs = new URLSearchParams(loc.search);
  var st = parseInt(qs.get("step"), 10);
  idx = isNaN(st) ? 0 : Math.max(0, Math.min(STEPS.length - 1, st - 1));
  btn(svg, 740, "prev", function () { go(idx - 1); });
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