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
    cap: "Six cameras, one top-down map",
    foot: "BEVFormer turns 6 perspective images + the previous BEV map into one 200x200 grid",
    build: function (g, t) {
      var els = [];
      var names = ["FL", "F", "FR", "R", "B", "L"];
      for (var i = 0; i < 6; i++) {
        var ang = (i / 6) * Math.PI * 2 - Math.PI / 2;
        var cx2 = 180 + 78 * Math.cos(ang), cy2 = 260 + 62 * Math.sin(ang);
        var wg = S("g", {}, g);
        S("rect", {x: cx2 - 34, y: cy2 - 22, width: 68, height: 44, rx: 4, fill: C.panel, stroke: C.blue, "stroke-width": 1.2}, wg);
        S("rect", {x: cx2 - 28, y: cy2 - 16, width: 56, height: 32, rx: 2, fill: C.blue, opacity: 0.18 + 0.3 * ((i * 7919) % 61) / 61}, wg);
        TX(wg, cx2, cy2 + 4, names[i], {fill: C.blue, fs: 12, anchor: "middle", w: 700});
        els.push(wg);
      }
      S("rect", {x: 168, y: 248, width: 24, height: 24, rx: 3, fill: C.teal}, g);
      TX(g, 180, 240, "ego", {fill: C.teal, fs: 11, anchor: "middle"});
      var mg = S("g", {}, g);
      panel(mg, 340, 140, 260, 240, "backbone + FPN", C.purple);
      TX(mg, 470, 230, "multi-scale features", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(mg, 470, 252, "F_t  (1/16, 1/32, 1/64)", {fill: C.purple, fs: 12, anchor: "middle"});
      els.push(mg);
      var hg = S("g", {}, g);
      panel(hg, 340, 400, 260, 52, "history BEV  B(t-1)", C.orange);
      TX(hg, 470, 432, "ego-motion aligned -> B'(t-1)", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(hg);
      var qg = S("g", {}, g);
      panel(qg, 660, 140, 250, 240, "BEV queries Q", C.teal);
      for (var r = 0; r < 10; r++) for (var c = 0; c < 10; c++) {
        S("rect", {x: 686 + c * 20, y: 176 + r * 16, width: 16, height: 12, rx: 1,
          fill: C.teal, opacity: 0.15 + 0.5 * (((r * 10 + c) * 7919) % 89) / 89}, qg);
      }
      TX(qg, 785, 360, "200x200 cells, 0.512 m each", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(qg);
      arrow(mg, 604, 230, 656, 230, C.purple, "arrP");
      arrow(hg, 604, 420, 700, 384, C.orange, "arrO");
      TX(g, 480, 120, "encoder x 6: temporal + spatial attention", {fill: C.ink, fs: 14, anchor: "middle", w: 700});
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Spatial cross-attention: look only where you can be seen",
    foot: "lift the cell to a pillar, project 4 reference points, keep only the hit views",
    build: function (g, t) {
      var els = [];
      var bg = S("g", {}, g);
      panel(bg, 50, 150, 300, 240, "BEV plane", C.teal);
      for (var r = 0; r < 6; r++) for (var c = 0; c < 6; c++) {
        S("rect", {x: 76 + c * 42, y: 186 + r * 30, width: 38, height: 26, rx: 2,
          fill: C.teal, opacity: 0.1 + 0.35 * (((r * 6 + c) * 7919) % 71) / 71}, bg);
      }
      S("rect", {x: 76 + 3 * 42, y: 186 + 2 * 30, width: 38, height: 26, rx: 2, fill: "none", stroke: C.orange, "stroke-width": 2}, bg);
      S("line", {x1: 76 + 3 * 42 + 19, y1: 186 + 2 * 30 + 13, x2: 76 + 3 * 42 + 19, y2: 120, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "4 3"}, bg);
      TX(bg, 76 + 3 * 42 + 19, 112, "cell Q_p", {fill: C.orange, fs: 12, anchor: "middle"});
      for (var h = 0; h < 4; h++) S("circle", {cx: 76 + 3 * 42 + 19, cy: 132 + h * 18, r: 3, fill: C.pink}, bg);
      TX(bg, 230, 148, "pillar:", {fill: C.pink, fs: 12});
      TX(bg, 230, 164, "4 heights", {fill: C.pink, fs: 12});
      els.push(bg);
      var cg = S("g", {}, g);
      panel(cg, 420, 130, 500, 280, "camera views after projection", C.blue);
      var hits = [true, false, true, false, false, false];
      var nm = ["FL", "F", "FR", "R", "B", "L"];
      for (var v = 0; v < 6; v++) {
        var vx = 448 + (v % 3) * 160, vy = 170 + Math.floor(v / 3) * 110;
        var hit = hits[v];
        S("rect", {x: vx, y: vy, width: 130, height: 84, rx: 4, fill: C.panel,
          stroke: hit ? C.teal : C.dim, "stroke-width": hit ? 1.8 : 1,
          "stroke-dasharray": hit ? "none" : "4 4"}, cg);
        TX(cg, vx + 8, vy + 16, nm[v], {fill: hit ? C.teal : C.dim, fs: 12, w: 700});
        if (hit) {
          S("circle", {cx: vx + 65, cy: vy + 50, r: 4, fill: C.pink}, cg);
          TX(cg, vx + 76, vy + 54, "hit", {fill: C.teal, fs: 11});
        } else {
          TX(cg, vx + 65, vy + 54, "not hit", {fill: C.dim, fs: 11, anchor: "middle"});
        }
      }
      els.push(cg);
      arrow(bg, 354, 230, 416, 250, C.orange, "arrO");
      var lg = S("g", {}, g);
      panel(lg, 50, 414, 870, 76, "SCA(Q_p, F_t)", C.purple);
      TX(lg, 70, 446, "mean over hit views of DeformAttn(Q_p, projected points)", {fill: C.purple, fs: 14, w: 700});
      TX(lg, 70, 472, "2 of 6 cameras contribute: local sampling at a third of global attention's memory", {fill: C.sub, fs: 12});
      els.push(lg);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Temporal self-attention: an RNN over BEV maps",
    foot: "align yesterday's map by ego-motion, then let offsets find where objects moved",
    build: function (g, t) {
      var els = [];
      var pg = S("g", {}, g);
      panel(pg, 50, 140, 280, 220, "BEV at t-1", C.orange);
      for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) {
        S("rect", {x: 76 + c * 46, y: 172 + r * 34, width: 42, height: 30, rx: 2,
          fill: C.orange, opacity: 0.1 + 0.35 * (((r * 5 + c) * 7919) % 67) / 67}, pg);
      }
      S("rect", {x: 76 + 1 * 46, y: 172 + 2 * 34, width: 42, height: 30, rx: 2, fill: "none", stroke: C.red, "stroke-width": 2}, pg);
      TX(pg, 190, 350, "car was 1 cell behind", {fill: C.red, fs: 12, anchor: "middle"});
      els.push(pg);
      var ag = S("g", {}, g);
      panel(ag, 370, 140, 200, 220, "ego-motion", C.purple);
      TX(ag, 470, 230, "warp B(t-1)", {fill: C.purple, fs: 13, anchor: "middle"});
      TX(ag, 470, 252, "into today's grid", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(ag, 470, 288, "-> B'(t-1)", {fill: C.purple, fs: 13, anchor: "middle"});
      els.push(ag);
      var qg = S("g", {}, g);
      panel(qg, 610, 140, 300, 220, "TSA per query", C.teal);
      TX(qg, 630, 190, "attend over", {fill: C.sub, fs: 13});
      TX(qg, 630, 216, "{ Q,  B'(t-1) }", {fill: C.teal, fs: 15, w: 700});
      TX(qg, 630, 252, "offsets predicted from", {fill: C.sub, fs: 12});
      TX(qg, 630, 274, "concat(Q, B'(t-1))", {fill: C.teal, fs: 13});
      TX(qg, 630, 310, "offset -> neighbor cell:", {fill: C.sub, fs: 12});
      TX(qg, 630, 332, "velocity falls out for free", {fill: C.teal, fs: 13, w: 700});
      els.push(qg);
      arrow(pg, 334, 250, 366, 250, C.orange, "arrO");
      arrow(ag, 574, 250, 606, 250, C.purple, "arrP");
      var sg = S("g", {}, g);
      panel(sg, 50, 384, 860, 106, "why it matters", C.teal);
      TX(sg, 70, 416, "first frame of a sequence: no history -> TSA degrades to self-attention over {Q, Q}", {fill: C.sub, fs: 13});
      TX(sg, 70, 442, "mAVE on nuScenes test:  1.434 (FCOS3D)  ->  0.845 (DETR3D)  ->  0.378 (BEVFormer)", {fill: C.teal, fs: 14, w: 700});
      TX(sg, 70, 468, "one aligned map carried forward = constant cost per frame, no truncated stack", {fill: C.sub, fs: 12});
      els.push(sg);
      fade(els, ease(t * 1.6));
    }
  },
{
    cap: "Who wins the attention?",
    foot: "local SCA beats dense lift and global attention on nuScenes val, at a third of the memory",
    build: function (g, t) {
      var els = [];
      var bg = S("g", {}, g);
      var rows = [
        ["local SCA (BEVFormer)", 0.517, C.teal],
        ["sparse points", 0.423, C.blue],
        ["global attention", 0.404, C.purple],
        ["Lift-Splat style", 0.397, C.orange],
        ["VPN (perspective)", 0.334, C.dim]
      ];
      var yb = 150;
      for (var i = 0; i < rows.length; i++) {
        var ry = yb + i * 46;
        TX(bg, 60, ry + 16, rows[i][0], {fill: C.ink, fs: 13});
        var w = (rows[i][1] - 0.30) * 900;
        S("rect", {x: 340, y: ry, width: Math.max(4, w), height: 24, rx: 3, fill: rows[i][2]}, bg);
        TX(bg, 340 + w + 8, ry + 16, rows[i][1].toFixed(3) + " NDS", {fill: rows[i][2], fs: 12, w: 700});
      }
      els.push(bg);
      var vg = S("g", {}, g);
      panel(vg, 60, 396, 840, 94, "occlusion edge (Fig 3)", C.pink);
      TX(vg, 80, 426, "on objects visible in 0-40% of views, BEVFormer recall is +6% over the perspective baseline", {fill: C.pink, fs: 13, w: 700});
      TX(vg, 80, 452, "a BEV cell that is half-occluded still sees the other half in an unoccluded camera", {fill: C.sub, fs: 12});
      TX(vg, 80, 476, "hit-views are computed by projection, so SCA never pays for views that cannot help", {fill: C.sub, fs: 12});
      els.push(vg);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Speed is a dial: layers vs latency",
    foot: "grid size, depth and multi-scale features trade accuracy for ms; full BEVFormer: 130 ms/frame",
    build: function (g, t) {
      var els = [];
      var cfgs = [
        ["D: 1 layer, 100x100", 0.478, 7, C.dim],
        ["C: 1 layer, 200x200", 0.501, 25, C.blue],
        ["B: 6 layers, 100x100", 0.504, 53, C.purple],
        ["A: 6 layers, single-scale", 0.511, 87, C.teal]
      ];
      panel(g, 60, 140, 840, 260, "nuScenes val: NDS vs latency (V100)", C.panel);
      for (var i = 0; i < cfgs.length; i++) {
        var cy = 190 + i * 50;
        TX(g, 80, cy + 6, cfgs[i][0], {fill: C.ink, fs: 13});
        var w = (cfgs[i][1] - 0.44) / 0.10 * 380;
        S("rect", {x: 320, y: cy - 10, width: Math.max(4, w), height: 22, rx: 3, fill: cfgs[i][3]}, g);
        TX(g, 320 + w + 8, cy + 6, cfgs[i][1].toFixed(3), {fill: cfgs[i][3], fs: 12, w: 700});
        S("rect", {x: 640, y: cy - 10, width: Math.max(4, cfgs[i][2]), height: 22, rx: 3, fill: C.orange}, g);
        TX(g, 640 + cfgs[i][2] + 8, cy + 6, cfgs[i][2] + " ms", {fill: C.orange, fs: 12, w: 700});
      }
      TX(g, 320, 168, "NDS bar", {fill: C.sub, fs: 11});
      TX(g, 640, 168, "latency bar", {fill: C.sub, fs: 11});
      els.push(g);
      var ng = S("g", {}, g);
      panel(ng, 60, 414, 840, 76, "temporal context is cheap", C.teal);
      TX(ng, 80, 444, "frames used per frame:  1 -> 0.448   2 -> 0.490   4 -> 0.517 NDS (val, R101)", {fill: C.teal, fs: 13, w: 700});
      TX(ng, 80, 470, "recurrent BEV: every extra frame costs one TSA, not one more image stack", {fill: C.sub, fs: 12});
      els.push(ng);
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
  subTx = TX(svg, 40, 84, "Chen, Fan et al., ICCV 2021 - CrossViT", {fill: C.dim, fs: 15});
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