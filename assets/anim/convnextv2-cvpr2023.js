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
    cap: "Masking: delete 60% of the patches, no tokens",
    foot: "mask generated at the last stage and upsampled; holes hold no values at all",
    build: function (g, t) {
      var els = [];
      var gg = S("g", {}, g);
      TX(gg, 210, 128, "input patches, last-stage grid", {fill: C.sub, fs: 13, anchor: "middle"});
      var dead = [[0,1],[0,4],[1,2],[1,6],[2,0],[2,3],[2,5],[3,1],[3,4],[3,7],[4,2],[4,6],[5,0],[5,5],[6,3],[6,7],[7,1],[7,4],[0,7]];
      for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
        var gone = false;
        for (var o = 0; o < dead.length; o++) if (dead[o][0] === r && dead[o][1] === c) gone = true;
        var x = 90 + c * 30, y = 145 + r * 30;
        if (gone) S("rect", {x: x, y: y, width: 26, height: 26, rx: 4, fill: "none", stroke: C.line, "stroke-width": 0.8, "stroke-dasharray": "3 3"}, gg);
        else S("rect", {x: x, y: y, width: 26, height: 26, rx: 4, fill: C.blue, opacity: 0.55}, gg);
      }
      TX(gg, 210, 408, "60% dashed = masked away", {fill: C.dim, fs: 12, anchor: "middle"});
      els.push(gg);
      var mg = S("g", {}, g);
      panel(mg, 480, 140, 440, 120, "how the mask is made", C.blue);
      TX(mg, 496, 190, "1. drop 60% of cells on the 32x32 last-stage grid", {fill: C.ink, fs: 13});
      TX(mg, 496, 214, "2. upsample the mask recursively to every stage", {fill: C.sub, fs: 13});
      TX(mg, 496, 238, "3. no mask tokens anywhere", {fill: C.teal, fs: 13, w: 700});
      els.push(mg);
      var pg = S("g", {}, g);
      panel(pg, 480, 290, 440, 96, "why ViT-MAE does not transfer", C.orange);
      TX(pg, 496, 336, "a ViT deletes tokens from a list; a conv kernel", {fill: C.sub, fs: 13});
      TX(pg, 496, 356, "sliding over a hole smears what is not there", {fill: C.sub, fs: 13});
      els.push(pg);
      chip(g, 480, 406, "naive masking: 79.3 ft  ->  sparse: 83.7 ft", C.teal);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Sparse conv encoder, one-block decoder",
    foot: "the encoder fires only on visible cells; the decoder is a single plain ConvNeXt block, width 512",
    build: function (g, t) {
      var els = [];
      var eg = S("g", {}, g);
      TX(eg, 240, 128, "hierarchical sparse encoder", {fill: C.sub, fs: 13, anchor: "middle"});
      var stages = [[5, 5, 26], [3, 3, 22], [2, 2, 18]];
      for (var s = 0; s < 3; s++) {
        var n = stages[s][0], cs = stages[s][2];
        var x0 = 90 + s * 130, y0 = 160 + s * 30;
        for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
          if ((r + c + s) % 4 === 0) continue;
          S("rect", {x: x0 + c * (cs + 4), y: y0 + r * (cs + 4), width: cs, height: cs, rx: 4, fill: C.teal, opacity: 0.35 + 0.15 * s}, eg);
        }
        if (s < 2) arrow(eg, x0 + n * (cs + 4) + 6, y0 + 30, x0 + 130 - 8, y0 + 40, C.sub, "arrS");
      }
      TX(eg, 240, 330, "sparse conv: outputs only at occupied cells", {fill: C.dim, fs: 12, anchor: "middle"});
      els.push(eg);
      var dg = S("g", {}, g);
      S("rect", {x: 560, y: 170, width: 70, height: 70, rx: 8, fill: C.panel, stroke: C.purple, "stroke-width": 1.4}, dg);
      TX(dg, 595, 210, "+mask", {fill: C.purple, fs: 13, anchor: "middle"});
      TX(dg, 595, 228, "tokens", {fill: C.purple, fs: 12, anchor: "middle"});
      arrow(dg, 480, 205, 552, 205, C.teal, "arrT");
      S("rect", {x: 680, y: 170, width: 120, height: 70, rx: 8, fill: C.panel, stroke: C.teal, "stroke-width": 1.4}, dg);
      TX(dg, 740, 200, "1 ConvNeXt", {fill: C.teal, fs: 14, anchor: "middle", w: 700});
      TX(dg, 740, 220, "block, 512-d", {fill: C.teal, fs: 13, anchor: "middle"});
      arrow(dg, 638, 205, 672, 205, C.purple, "arrP");
      TX(dg, 740, 268, "UNet: 83.7 @ 12.9h", {fill: C.dim, fs: 12, anchor: "middle"});
      TX(dg, 740, 288, "Transformer: 83.4 @ 8.5h", {fill: C.dim, fs: 12, anchor: "middle"});
      TX(dg, 740, 308, "this block: 83.7 @ 7.7h", {fill: C.teal, fs: 12, anchor: "middle", w: 700});
      els.push(dg);
      var lg = S("g", {}, g);
      panel(lg, 90, 360, 710, 66, null, C.line);
      TX(lg, 110, 390, "loss = MSE on normalized patches,", {fill: C.ink, fs: 14, w: 700});
      TX(lg, 110, 412, "computed ONLY on the masked 40% that remains hidden", {fill: C.orange, fs: 14, w: 700});
      TX(lg, 620, 400, "800 epochs, batch 4096", {fill: C.dim, fs: 12});
      els.push(lg);
      fade(els, ease(t * 1.5));
    }
  },
  {
    cap: "Diagnosis: feature collapse in the MLP",
    foot: "FCMAE without GRN plateaus at 83.7 - channels went dead and redundant, not the architecture",
    build: function (g, t) {
      var els = [];
      function strip(y, label, color, mode) {
        var sg = S("g", {}, g);
        TX(sg, 70, y - 8, label, {fill: color, fs: 13, w: 700});
        for (var i = 0; i < 24; i++) {
          var v;
          if (mode === "collapse") v = (i % 3 === 0) ? 0.06 : 0.9;
          else v = 0.15 + 0.8 * ((i * 37) % 11) / 11;
          S("rect", {x: 70 + i * 17, y: y, width: 13, height: 46, rx: 2, fill: mode === "collapse" && v < 0.1 ? C.line : color, opacity: mode === "collapse" && v < 0.1 ? 0.8 : 0.25 + 0.7 * v}, sg);
        }
        return sg;
      }
      els.push(strip(150, "ConvNeXt V1 + FCMAE: dead + identical channels", C.red, "collapse"));
      els.push(strip(250, "ConvNeXt V2 (GRN): every channel distinct", C.teal, "diverse"));
      var cg = S("g", {}, g);
      panel(cg, 560, 330, 360, 96, "the measurement", C.orange);
      TX(cg, 576, 380, "mean pairwise cosine distance", {fill: C.ink, fs: 13});
      TX(cg, 576, 402, "between channel maps, 1000 images", {fill: C.sub, fs: 12});
      TX(cg, 576, 420, "V1 collapses; V2 stays high like MAE ViT", {fill: C.teal, fs: 12});
      els.push(cg);
      var ag = S("g", {}, g);
      panel(ag, 70, 330, 440, 96, "the plateau", C.line);
      TX(ag, 86, 380, "FCMAE alone: 83.7", {fill: C.sub, fs: 13});
      TX(ag, 250, 380, "supervised 300ep: 83.8", {fill: C.sub, fs: 13});
      TX(ag, 86, 404, "self-supervision cannot catch up -", {fill: C.red, fs: 13});
      TX(ag, 330, 404, "yet", {fill: C.red, fs: 13});
      els.push(ag);
      chip(g, 560, 300, "attention gives ViTs this competition for free", C.purple);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "GRN: three lines of channel competition",
    foot: "after the expansion MLP: L2 energy per channel, divide by the mean, rescale with zero-init gamma beta",
    build: function (g, t) {
      var els = [];
      var ag = S("g", {}, g);
      TX(ag, 150, 130, "1. aggregate: L2 norm", {fill: C.sub, fs: 13, anchor: "middle"});
      var gs = [0.9, 0.2, 0.75, 0.15, 0.5, 0.85];
      for (var i = 0; i < 6; i++) {
        S("rect", {x: 70 + i * 28, y: 240 - gs[i] * 90, width: 20, height: gs[i] * 90, rx: 3, fill: gs[i] > 0.7 ? C.red : C.blue, opacity: 0.8}, ag);
        TX(ag, 80 + i * 28, 258, "c" + i, {fill: C.dim, fs: 11, anchor: "middle"});
      }
      TX(ag, 150, 282, "g_i = ||X_i||_2", {fill: C.ink, fs: 13, anchor: "middle"});
      els.push(ag);
      var ng = S("g", {}, g);
      arrow(ng, 260, 190, 330, 190, C.sub, "arrS");
      TX(ng, 420, 130, "2. divide by the mean", {fill: C.sub, fs: 13, anchor: "middle"});
      var ns = [1.4, 0.3, 1.2, 0.25, 0.8, 1.35];
      for (var j = 0; j < 6; j++) {
        S("rect", {x: 350 + j * 28, y: 240 - ns[j] * 60, width: 20, height: ns[j] * 60, rx: 3, fill: ns[j] > 1 ? C.orange : C.teal, opacity: 0.85}, ng);
      }
      TX(ng, 420, 282, "n_i = C g_i / sum g_j", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(ng, 420, 306, "loud channels shrink, quiet ones rise", {fill: C.dim, fs: 12, anchor: "middle"});
      els.push(ng);
      var og = S("g", {}, g);
      arrow(og, 540, 190, 610, 190, C.sub, "arrS");
      TX(og, 720, 130, "3. calibrate + residual", {fill: C.sub, fs: 13, anchor: "middle"});
      panel(og, 620, 150, 260, 110, null, C.teal);
      TX(og, 636, 196, "X_i <-", {fill: C.ink, fs: 15, w: 700});
      TX(og, 700, 196, "gamma * X_i * n_i", {fill: C.orange, fs: 15, w: 700});
      TX(og, 636, 222, "+ beta + X_i", {fill: C.teal, fs: 15, w: 700});
      TX(og, 636, 246, "gamma, beta init 0: starts as identity", {fill: C.dim, fs: 11});
      els.push(og);
      var sg = S("g", {}, g);
      panel(sg, 90, 330, 440, 92, "the scoreboard, ConvNeXt-Base ft", C.line);
      TX(sg, 106, 372, "GRN 84.6   LN 83.8   LRN 83.2   BN 80.5", {fill: C.ink, fs: 13});
      TX(sg, 106, 396, "SE 84.4 / CBAM 84.5 need +20M params; GRN: 0", {fill: C.teal, fs: 12});
      els.push(sg);
      chip(g, 560, 330, "must live in pre-train AND fine-tune", C.orange);
      chip(g, 560, 368, "replaces LayerScale, dropped from the block", C.purple);
      fade(els, ease(t * 1.5));
    }
  },
  {
    cap: "Co-design scales: Atto to Huge, 88.9 record",
    foot: "every size gains ~1 point over supervised V1; IN-22K fine-tuning makes a ConvNet the public-data champion",
    build: function (g, t) {
      var els = [];
      var bg = S("g", {}, g);
      TX(bg, 300, 122, "ImageNet top-1, V2 FCMAE vs V1 supervised", {fill: C.sub, fs: 13, anchor: "middle"});
      var models = [["A", 3.7, 76.7, 75.7], ["F", 5.2, 78.5, 77.5], ["P", 9.1, 80.3, 79.5],
                    ["N", 15.6, 81.9, 80.8], ["T", 28.6, 83.0, 82.1], ["B", 89, 84.9, 83.8],
                    ["L", 198, 85.8, 84.3]];
      var yBase = 340, sc = function (v) { return (v - 74) * 11; };
      for (var i = 0; i < models.length; i++) {
        var x = 80 + i * 62, m = models[i];
        bar(bg, x, yBase - sc(m[3]), 22, yBase, C.dim, null, null);
        bar(bg, x + 26, yBase - sc(m[2]), 22, yBase, C.teal, "+" + (m[2] - m[3]).toFixed(1), null);
        TX(bg, x + 24, yBase + 16, m[0], {fill: C.sub, fs: 12, anchor: "middle"});
        TX(bg, x + 24, yBase + 32, m[1] + "M", {fill: C.dim, fs: 10, anchor: "middle"});
      }
      TX(bg, 80, 150, "teal = V2 FCMAE, grey = V1 supervised", {fill: C.dim, fs: 11});
      els.push(bg);
      var hg = S("g", {}, g);
      panel(hg, 580, 140, 340, 150, "the record", C.teal);
      TX(hg, 596, 196, "ConvNeXt V2-Huge", {fill: C.ink, fs: 14, w: 700});
      TX(hg, 596, 220, "FCMAE + IN-22K ft, 512 res", {fill: C.sub, fs: 12});
      TX(hg, 596, 252, "88.9% top-1", {fill: C.teal, fs: 22, w: 800});
      TX(hg, 596, 276, "best with public data only", {fill: C.dim, fs: 12});
      els.push(hg);
      var tg = S("g", {}, g);
      TX(tg, 580, 330, "transfer follows:", {fill: C.sub, fs: 13});
      TX(tg, 580, 354, "COCO box AP 50.3 -> 55.7", {fill: C.ink, fs: 13});
      TX(tg, 580, 376, "ADE20K mIoU 49.9 -> 55.0", {fill: C.ink, fs: 13});
      TX(tg, 580, 398, "(57.0 with IN-22K)", {fill: C.dim, fs: 12});
      els.push(tg);
      chip(g, 80, 400, "84.6 B vs ViT-B MAE 83.6 at half the params of ViT-L", C.purple);
      fade(els, ease(t * 1.4));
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
  subTx = TX(svg, 40, 84, "Woo, Debnath et al., CVPR 2023 - ConvNeXt V2", {fill: C.dim, fs: 15});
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