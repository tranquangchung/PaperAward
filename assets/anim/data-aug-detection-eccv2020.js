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

/* scenes for data-aug-detection-eccv2020 */

step("One augmentation policy: five sub-policies applied in sequence, each op a (operation, probability, magnitude) triplet", "Fig. 2 example — every image re-samples p and m, so both act as stochastic knobs", function (g) {
  TX(g, 40, 54, "A policy = 5 sub-policies, in order", {"font-size":"33px","font-weight":800, fill:C.ink});
  TX(g, 40, 84, "Each op is a triplet: operation, probability p, magnitude m (real values)", {"font-size":"17px", fill:C.sub});
  var cols = [
    ["Sub-policy 1", [["Color","p = 0.2 · m = 8"],["Rotate","p = 0.8 · m = 10"]]],
    ["Sub-policy 2", [["BBox_Only_ShearY","p = 0.8 · m = 5"]]],
    ["Sub-policy 3", [["SolarizeAdd","p = 0.6 · m = 8"],["Brightness","p = 0.8 · m = 10"]]],
    ["Sub-policy 4", [["ShearY","p = 0.6 · m = 10"],["BBox_Only_Equalize","p = 0.6 · m = 8"]]],
    ["Sub-policy 5", [["Equalize","p = 0.6 · m = 10"],["TranslateX","p = 0.2 · m = 2"]]]
  ];
  var xs = [40, 223, 406, 589, 772], cw = 168;
  var colGs = [];
  for (var i = 0; i < 5; i++) {
    var cg = S("g", { opacity: 0 }, g); colGs.push(cg);
    var x = xs[i];
    TX(cg, x + cw / 2, 128, cols[i][0], {"font-size":"15px","font-weight":700, fill:C.ink, "text-anchor":"middle"});
    for (var j = 0; j < cols[i][1].length; j++) {
      var y = 144 + j * 54;
      S("rect", {x:x, y:y, width:cw, height:44, rx:8, fill:"#141b24", stroke:C.line}, cg);
      TX(cg, x + cw / 2, y + 19, cols[i][1][j][0], {"font-size":"13px","font-weight":600, fill:C.blue, "text-anchor":"middle"});
      TX(cg, x + cw / 2, y + 36, cols[i][1][j][1], {"font-size":"12px", fill:C.sub, "text-anchor":"middle"});
    }
  }
  var chainG = S("g", { opacity: 0 }, g);
  var labels = ["image","SP 1","SP 2","SP 3","SP 4","SP 5","detector"];
  var bxs = [40, 172, 304, 436, 568, 700, 832], bw = 112;
  for (var k = 0; k < 7; k++) {
    var first = (k === 0 || k === 6);
    S("rect", {x:bxs[k], y:318, width:bw, height:36, rx:8, fill:"#141b24", stroke: first ? C.line : C.teal}, chainG);
    TX(chainG, bxs[k] + bw / 2, 341, labels[k], {"font-size":"14px","font-weight":600, fill:C.ink, "text-anchor":"middle"});
    if (k < 6) mkArrow(chainG, bxs[k] + bw + 2, 336, bxs[k + 1] - 3, 336, C.dim);
  }
  TX(chainG, 480, 386, "boxes are adjusted after every geometric op to stay consistent", {"font-size":"13px", fill:C.dim, "text-anchor":"middle"});
  return { update: function (t) {
    for (var q = 0; q < 5; q++) colGs[q].setAttribute("opacity", ramp(t, 0.05 + q * 0.07, 3.4));
    chainG.setAttribute("opacity", ramp(t, 0.45, 3.0));
  } };
});

step("22 operations in three families; bbox-only operations are the new family", "BBox-only ops distort the image while the labeled box stays put — no relabeling cost", function (g) {
  TX(g, 40, 54, "22 ops, 3 families", {"font-size":"33px","font-weight":800, fill:C.ink});
  TX(g, 40, 84, "BBox-only ops: pixels change, the labeled box does not move", {"font-size":"17px", fill:C.sub});
  var cardXs = [40, 340, 640], cw = 280;
  var titles = ["Geometric", "Color", "BBox-only (new)"];
  var accents = [C.blue, C.violet, C.teal];
  var lines = [
    ["Rotate · Translate X/Y · Shear X/Y", "crop · ... (12 ops)"],
    ["Color · Brightness · SolarizeAdd", "Equalize · Posterize · ... (8 ops)"],
    ["BBox_Only_ShearY · Equalize · TranslateY", "box kept fixed while image warps"]
  ];
  var cardGs = [];
  for (var i = 0; i < 3; i++) {
    var cg = S("g", { opacity: 0 }, g); cardGs.push(cg);
    var x = cardXs[i], y = 112;
    S("rect", {x:x, y:y, width:cw, height:270, rx:12, fill:"#121820", stroke:C.line}, cg);
    TX(cg, x + cw / 2, y + 32, titles[i], {"font-size":"17px","font-weight":700, fill:accents[i], "text-anchor":"middle"});
    TX(cg, x + cw / 2, y + 58, lines[i][0], {"font-size":"12.5px", fill:C.sub, "text-anchor":"middle"});
    TX(cg, x + cw / 2, y + 76, lines[i][1], {"font-size":"12.5px", fill:C.dim, "text-anchor":"middle"});
    var dg = S("g", { transform: "translate(" + (x + cw / 2) + "," + (y + 170) + ")" }, cg);
    S("rect", {x:-95, y:-50, width:190, height:100, rx:4, fill:"#1b2733", stroke:C.line}, dg);
    if (i === 0) {
      var sk = S("g", { transform: "skewY(-10)" }, dg);
      S("rect", {x:-70, y:-32, width:140, height:64, fill:"none", stroke:C.teal, "stroke-width":2.5}, sk);
      TX(cg, x + cw / 2, y + 250, "box follows the shear", {"font-size":"12.5px", fill:C.dim, "text-anchor":"middle"});
    } else if (i === 1) {
      S("rect", {x:-70, y:-32, width:140, height:64, fill:C.violet, opacity:0.35}, dg);
      S("rect", {x:-70, y:-32, width:140, height:64, fill:"none", stroke:C.teal, "stroke-width":2.5}, dg);
      TX(cg, x + cw / 2, y + 250, "box untouched (no geometry)", {"font-size":"12.5px", fill:C.dim, "text-anchor":"middle"});
    } else {
      var sk2 = S("g", { transform: "skewY(-12)" }, dg);
      S("rect", {x:-80, y:-42, width:160, height:84, fill:"#26394c"}, sk2);
      S("rect", {x:-70, y:-32, width:140, height:64, fill:"none", stroke:C.teal, "stroke-width":2.5}, dg);
      TX(cg, x + cw / 2, y + 250, "image shears, box stays", {"font-size":"12.5px", fill:C.teal, "text-anchor":"middle"});
    }
  }
  TX(g, 480, 432, "the search mixes families freely — e.g. SolarizeAdd + Brightness in one sub-policy", {"font-size":"14px", fill:C.sub, "text-anchor":"middle"});
  var band = S("g", { opacity: 0 }, g);
  return { update: function (t) {
    for (var q = 0; q < 3; q++) cardGs[q].setAttribute("opacity", ramp(t, 0.06 + q * 0.12, 3.2));
  } };
});

step("Reinforcement learning searches the space: an RNN controller proposes policies, detection mAP rewards them", "PPO trains the controller over ~20K evaluated policies on 400 TPUs for 48 hours", function (g) {
  TX(g, 40, 54, "Searching 9.6 × 10^28 policies", {"font-size":"33px","font-weight":800, fill:C.ink});
  TX(g, 40, 84, "An RNN controller unrolled 30 steps proposes one policy; the reward is validation mAP", {"font-size":"17px", fill:C.sub});
  var loopG = S("g", { opacity: 0 }, g);
  var boxes = [
    [40, 190, "RNN controller", "unrolled 30 steps"],
    [290, 170, "candidate policy", "K × N triplets"],
    [520, 210, "train child model", "5K COCO images"],
    [790, 150, "reward: mAP", "7,392 val images"]
  ];
  for (var i = 0; i < 4; i++) {
    var b = boxes[i];
    S("rect", {x:b[0], y:126, width:b[1], height:70, rx:10, fill:"#141b24", stroke: i === 3 ? C.teal : C.line}, loopG);
    TX(loopG, b[0] + b[1] / 2, 156, b[2], {"font-size":"15px","font-weight":700, fill:C.ink, "text-anchor":"middle"});
    TX(loopG, b[0] + b[1] / 2, 180, b[3], {"font-size":"12px", fill:C.sub, "text-anchor":"middle"});
    if (i < 3) mkArrow(loopG, b[0] + b[1] + 3, 161, boxes[i + 1][0] - 3, 161, C.dim);
  }
  mkArrow(loopG, 862, 212, 138, 212, C.red);
  TX(loopG, 500, 236, "PPO: the reward reshapes the controller for the next round", {"font-size":"12.5px", fill:C.red, "text-anchor":"middle"});
  var eqG = S("g", { opacity: 0 }, g);
  TX(eqG, 40, 310, "|P| = (22 × L × M)^(K × N)     with  L = M = 6,  K = 5,  N = 2", {"font-size":"20px", fill:C.ink});
  TX(eqG, 40, 358, "= (792)^10  ≈  9.6 × 10^28 possible policies", {"font-size":"27px","font-weight":800, fill:C.teal});
  TX(eqG, 40, 404, "400 TPUs · 48 hours · ≈ 20K child policies actually trained and scored", {"font-size":"15px", fill:C.sub});
  return { update: function (t) {
    loopG.setAttribute("opacity", ramp(t, 0.05, 3.2));
    eqG.setAttribute("opacity", ramp(t, 0.35, 3.0));
  } };
});

step("The learned policy matters most when training data is scarce (Table 5)", "Table 5 — the policy adds +2.2 mAP on 5K images and +2.7 mAP on 23K images", function (g) {
  TX(g, 40, 54, "Biggest wins when data is scarce", {"font-size":"33px","font-weight":800, fill:C.ink});
  TX(g, 40, 84, "RetinaNet-R50 COCO mAP: standard vs. learned augmentation (Table 5)", {"font-size":"17px", fill:C.sub});
  var data4 = [["5K", 6.5, 8.7], ["9K", 11.8, 15.1], ["14K", 16.4, 19.9], ["23K", 22.6, 25.3]];
  var cxs = [170, 390, 610, 820], baseY = 430, sc = 11;
  S("line", {x1:60, y1:baseY, x2:920, y2:baseY, stroke:C.line, "stroke-width":2}, g);
  S("rect", {x:640, y:118, width:14, height:14, rx:3, fill:C.dim}, g);
  TX(g, 662, 130, "standard aug", {"font-size":"13px", fill:C.sub});
  S("rect", {x:790, y:118, width:14, height:14, rx:3, fill:C.teal}, g);
  TX(g, 812, 130, "learned policy", {"font-size":"13px", fill:C.sub});
  var bars = [];
  for (var i = 0; i < 4; i++) {
    var d = data4[i], c = cxs[i];
    TX(g, c, 458, d[0] + " images", {"font-size":"14px", fill:C.sub, "text-anchor":"middle"});
    var bl = S("rect", {x:c - 64, y:baseY, width:56, height:0, rx:4, fill:C.dim}, g);
    var br = S("rect", {x:c + 8, y:baseY, width:56, height:0, rx:4, fill:C.teal}, g);
    var tl = TX(g, c - 36, baseY, String(d[1]), {"font-size":"13px", fill:C.sub, "text-anchor":"middle", opacity:0});
    var tr = TX(g, c + 36, baseY, String(d[2]), {"font-size":"13px","font-weight":700, fill:C.teal, "text-anchor":"middle", opacity:0});
    bars.push([bl, br, tl, tr, d[1], d[2]]);
  }
  return { update: function (t) {
    for (var i = 0; i < 4; i++) {
      var p = ease(clamp((t - 0.08 - i * 0.09) * 2.0, 0, 1)), b = bars[i];
      var hl = b[4] * sc * p, hr = b[5] * sc * p;
      b[0].setAttribute("y", baseY - hl); b[0].setAttribute("height", hl);
      b[1].setAttribute("y", baseY - hr); b[1].setAttribute("height", hr);
      b[2].setAttribute("y", baseY - hl - 8); b[3].setAttribute("y", baseY - hr - 8);
      b[2].setAttribute("opacity", p); b[3].setAttribute("opacity", p);
    }
  } };
});

step("Every operation family earns its place, on every backbone (Tables 1 and 2)", "Table 2 stacks families (37.5 → 38.6 → 39.0); Table 1 holds for R50, R101, R200", function (g) {
  TX(g, 40, 54, "Every family earns its place", {"font-size":"33px","font-weight":800, fill:C.ink});
  TX(g, 40, 84, "COCO mAP, RetinaNet-R50 — families stacked left, backbones scaled right", {"font-size":"17px", fill:C.sub});
  TX(g, 40, 126, "Table 2 · add families one at a time", {"font-size":"15px","font-weight":700, fill:C.sub});
  var rows = [["baseline", 36.7, C.dim], ["+ DropBlock", 38.4, C.orange], ["color policy", 37.5, C.violet], ["+ geometric", 38.6, C.blue], ["+ bbox-only", 39.0, C.teal]];
  var rowGs = [];
  for (var i = 0; i < 5; i++) {
    var rg = S("g", { opacity: 0 }, g); rowGs.push(rg);
    var y = 148 + i * 46, w = rows[i][1] * 7.5;
    TX(rg, 250, y + 19, rows[i][0], {"font-size":"13px", fill:C.sub, "text-anchor":"end"});
    S("rect", {x:262, y:y, width:w, height:26, rx:4, fill:rows[i][2]}, rg);
    TX(rg, 270 + w, y + 19, rows[i][1].toFixed(1), {"font-size":"14px","font-weight":700, fill:C.ink});
  }
  S("line", {x1:600, y1:110, x2:600, y2:464, stroke:C.line}, g);
  TX(g, 640, 126, "Table 1 · backbone size", {"font-size":"15px","font-weight":700, fill:C.sub});
  var groups = [["R50", 36.7, 39.0], ["R101", 38.8, 40.4], ["R200", 39.9, 42.1]];
  var baseY = 430, sc = 6, cxs = [700, 790, 880];
  S("line", {x1:630, y1:baseY, x2:930, y2:baseY, stroke:C.line, "stroke-width":2}, g);
  var bars = [];
  for (var k = 0; k < 3; k++) {
    var c = cxs[k], gr = groups[k];
    TX(g, c, 452, gr[0], {"font-size":"13px", fill:C.sub, "text-anchor":"middle"});
    var bl = S("rect", {x:c - 29, y:baseY, width:26, height:0, rx:3, fill:C.dim}, g);
    var br = S("rect", {x:c + 3, y:baseY, width:26, height:0, rx:3, fill:C.teal}, g);
    var tl = TX(g, c - 16, baseY, gr[1].toFixed(1), {"font-size":"11px", fill:C.sub, "text-anchor":"middle", opacity:0});
    var tr = TX(g, c + 16, baseY, gr[2].toFixed(1), {"font-size":"11px","font-weight":700, fill:C.teal, "text-anchor":"middle", opacity:0});
    bars.push([bl, br, tl, tr, gr[1], gr[2]]);
  }
  TX(g, 780, 478, "dim = baseline · teal = + learned policy", {"font-size":"12px", fill:C.dim, "text-anchor":"middle"});
  return { update: function (t) {
    for (var i = 0; i < 5; i++) rowGs[i].setAttribute("opacity", ramp(t, 0.05 + i * 0.08, 3.4));
    for (var j = 0; j < 3; j++) {
      var p = ease(clamp((t - 0.35 - j * 0.08) * 2.2, 0, 1)), b = bars[j];
      var hl = b[4] * sc * p, hr = b[5] * sc * p;
      b[0].setAttribute("y", baseY - hl); b[0].setAttribute("height", hl);
      b[1].setAttribute("y", baseY - hr); b[1].setAttribute("height", hr);
      b[2].setAttribute("y", baseY - hl - 6); b[3].setAttribute("y", baseY - hr - 6);
      b[2].setAttribute("opacity", p); b[3].setAttribute("opacity", p);
    }
  } };
});

step("Headline: single-scale AmoebaNet-D + NAS-FPN reaches 50.7 mAP COCO validation (Table 3)", "Table 3 — single-scale 50.7 beats multi-scale 50.5; Table 4 — VOC rises 76.0 → 78.7", function (g) {
  TX(g, 40, 54, "50.7 mAP single-scale: new COCO SOTA", {"font-size":"33px","font-weight":800, fill:C.ink});
  TX(g, 40, 84, "AmoebaNet-D + NAS-FPN; one inference pass vs. MegDet's multi-scale testing", {"font-size":"17px", fill:C.sub});
  TX(g, 60, 126, "COCO val, single scale (Table 3)", {"font-size":"15px","font-weight":700, fill:C.sub});
  var baseY = 430, sc = 35, lo = 44;
  S("line", {x1:60, y1:baseY, x2:420, y2:baseY, stroke:C.line, "stroke-width":2}, g);
  var bars6 = [["47.0", 47.0, C.dim, 90], ["48.6", 48.6, C.teal, 200], ["50.7", 50.7, C.teal, 310]];
  var labels6 = [["standard aug", ""], ["+ learned policy", ""], ["+ size 1536,", "9×9 anchors"]];
  var bs = [];
  for (var i = 0; i < 3; i++) {
    var x = bars6[i][3], h = (bars6[i][1] - lo) * sc;
    var r = S("rect", {x:x, y:baseY, width:70, height:0, rx:4, fill:bars6[i][2]}, g);
    var tv = TX(g, x + 35, baseY, bars6[i][0], {"font-size":"16px","font-weight":800, fill: i ? C.teal : C.ink, "text-anchor":"middle", opacity:0});
    TX(g, x + 35, 452, labels6[i][0], {"font-size":"12px", fill:C.sub, "text-anchor":"middle"});
    if (labels6[i][1]) TX(g, x + 35, 468, labels6[i][1], {"font-size":"12px", fill:C.sub, "text-anchor":"middle"});
    bs.push([r, tv, h, x + 35]);
  }
  var megY = baseY - (50.5 - lo) * sc;
  S("line", {x1:64, y1:megY, x2:416, y2:megY, stroke:C.red, "stroke-dasharray":"6 5", "stroke-width":2}, g);
  TX(g, 64, megY - 8, "MegDet multi-scale: 50.5", {"font-size":"12.5px", fill:C.red});
  TX(g, 60, 484, "axis zoomed: starts at 44", {"font-size":"11px", fill:C.dim});
  S("line", {x1:440, y1:110, x2:440, y2:470, stroke:C.line}, g);
  TX(g, 460, 126, "Transfer to PASCAL VOC (Table 4)", {"font-size":"15px","font-weight":700, fill:C.sub});
  var sc4 = 280 / 6, lo4 = 74;
  S("line", {x1:460, y1:baseY, x2:900, y2:baseY, stroke:C.line, "stroke-width":2}, g);
  var vbars = [[560, 76.0, C.dim, "Faster R-CNN baseline"], [720, 78.7, C.teal, "learned policy (COCO)"]];
  var vs = [];
  for (var k = 0; k < 2; k++) {
    var vx = vbars[k][0], vh = (vbars[k][1] - lo4) * sc4;
    var vr = S("rect", {x:vx, y:baseY, width:80, height:0, rx:4, fill:vbars[k][2]}, g);
    var vt = TX(g, vx + 40, baseY, k ? "78.7" : "76.0", {"font-size":"16px","font-weight":800, fill: k ? C.teal : C.ink, "text-anchor":"middle", opacity:0});
    TX(g, vx + 40, 452, vbars[k][3], {"font-size":"12px", fill:C.sub, "text-anchor":"middle"});
    vs.push([vr, vt, vh, vx + 40]);
  }
  TX(g, 680, 484, "same COCO-searched policy, no VOC-specific search · axis starts at 74", {"font-size":"11px", fill:C.dim, "text-anchor":"middle"});
  return { update: function (t) {
    for (var i = 0; i < 3; i++) {
      var p = ease(clamp((t - 0.06 - i * 0.1) * 2.0, 0, 1)), b = bs[i];
      b[0].setAttribute("y", baseY - b[2] * p); b[0].setAttribute("height", b[2] * p);
      b[1].setAttribute("y", baseY - b[2] * p - 8); b[1].setAttribute("opacity", p);
    }
    for (var k = 0; k < 2; k++) {
      var q = ease(clamp((t - 0.35 - k * 0.12) * 2.0, 0, 1)), v = vs[k];
      v[0].setAttribute("y", baseY - v[2] * q); v[0].setAttribute("height", v[2] * q);
      v[1].setAttribute("y", baseY - v[2] * q - 8); v[1].setAttribute("opacity", q);
    }
  } };
});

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
