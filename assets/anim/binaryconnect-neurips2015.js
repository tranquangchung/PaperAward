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

step("Binarized weights replace every multiply in propagation.", "±1 weights turn each multiply into a conditional negation — about 2/3 of training multiplications disappear.", function (g) {
  TX(g, 40, 54, "Propagation: ±1 instead of floats", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Real weights cost a float multiply on every connection.", { "font-size": "17px", fill: C.sub });
  var ws = ["0.31", "-2.0", "1.5", "0.07"], bs = ["+1", "-1", "+1", "-1"];
  function panel(x0, bin) {
    var p = S("g", { opacity: 0 }, g), lab = [];
    TX(p, x0 + 150, 128, bin ? "BINARY WEIGHTS  w_b" : "FLOAT WEIGHTS  w", { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
    for (var i = 0; i < 4; i++) {
      var y = 170 + i * 55;
      S("circle", { cx: x0, cy: y, r: 12, fill: "none", stroke: C.sub, "stroke-width": 2 }, p);
      TX(p, x0, y + 5, "x", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: x0 + 14, y1: y, x2: x0 + 170, y2: 252, stroke: C.line, "stroke-width": 2 }, p);
      lab.push(TX(p, x0 + 96, y + (252 - y) / 2 - 8, bin ? bs[i] : "× " + ws[i], { "font-size": "14px", fill: bin ? C.teal : C.orange, "text-anchor": "middle" }));
    }
    S("circle", { cx: x0 + 195, cy: 252, r: 24, fill: "none", stroke: C.sub, "stroke-width": 2 }, p);
    TX(p, x0 + 195, 259, "Σ", { "font-size": "20px", fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: x0 + 219, y1: 252, x2: x0 + 300, y2: 252, stroke: C.line, "stroke-width": 2 }, p);
    return { p: p, lab: lab };
  }
  var L = panel(80, false), R = panel(540, true);
  var arrow = mkArrow(g, 425, 252, 515, 252, C.teal);
  arrow.setAttribute("opacity", 0);
  var cap = TX(g, 470, 234, "sign", { "font-size": "14px", fill: C.teal, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    var pL = ramp(t, 0.05, 1.6), pR = ramp(t, 0.45, 1.9), pA = ramp(t, 0.62, 2.7);
    L.p.setAttribute("opacity", pL);
    R.p.setAttribute("opacity", pR);
    arrow.setAttribute("opacity", pA); cap.setAttribute("opacity", pA);
    var pulse = (pL > 0.99 && pA < 0.5) ? 0.55 + 0.45 * Math.sin(t * 55) : 1;
    L.lab.forEach(function (e) { e.setAttribute("opacity", pulse); });
  } };
});

step("Deterministic keeps the sign; stochastic samples ±1 with probability σ(w).", "Both are unbiased corruptions of w: the expected value keeps the information SGD needs.", function (g) {
  TX(g, 40, 54, "Two ways to binarize", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Same real weights, two rules for the binary weight used in propagation.", { "font-size": "17px", fill: C.sub });
  var w = ["0.3", "-2.0", "0.0", "1.5"], p = [0.8, 0.0, 0.5, 1.0], cx = [170, 390, 610, 830];
  function box(x, y, txt, col, wdt) {
    var b = S("g", { opacity: 0 }, g);
    S("rect", { x: x - wdt / 2, y: y - 22, width: wdt, height: 44, rx: 8, fill: "#1b2430", stroke: col, "stroke-width": 2 }, b);
    TX(b, x, y + 6, txt, { "font-size": "17px", "font-weight": 700, fill: col, "text-anchor": "middle" });
    return b;
  }
  var rw = w.map(function (v, i) { return box(cx[i], 130, "w = " + v, C.sub, 130); });
  var h1 = TX(g, 105, 212, "Deterministic: sign of w (w ≥ 0 → +1)", { "font-size": "14px", fill: C.dim, opacity: 0 });
  var det = ["+1", "-1", "+1", "+1"].map(function (v, i) { return box(cx[i], 248, v, C.blue, 100); });
  var h2 = TX(g, 105, 318, "Stochastic: sample +1 with p = σ(w), else −1", { "font-size": "14px", fill: C.dim, opacity: 0 });
  var pl = p.map(function (v, i) { return TX(g, cx[i], 346, "p = " + v.toFixed(1), { "font-size": "15px", fill: C.teal, "text-anchor": "middle", opacity: 0 }); });
  var samp = [];
  for (var i = 0; i < 4; i++) {
    var plus = TX(g, cx[i], 386, "+1", { "font-size": "17px", "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var minus = TX(g, cx[i], 386, "-1", { "font-size": "17px", "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
    samp.push([plus, minus]);
  }
  return { update: function (t) {
    rw.forEach(function (b, i) { b.setAttribute("opacity", ramp(t, 0.04 + i * 0.04, 4)); });
    var d0 = ramp(t, 0.3, 3.4);
    h1.setAttribute("opacity", d0);
    det.forEach(function (b, i) { b.setAttribute("opacity", ramp(t, 0.36 + i * 0.05, 4)); });
    var s0 = ramp(t, 0.62, 2.7);
    h2.setAttribute("opacity", s0);
    pl.forEach(function (e, i) { e.setAttribute("opacity", ramp(t, 0.68 + i * 0.04, 4)); });
    if (s0 > 0.9) {
      samp.forEach(function (pair, i) {
        var ph = (t * 2.2 + i * 0.37) % 1;
        var onPlus = ph < p[i];
        pair[0].setAttribute("opacity", onPlus ? 1 : 0.12);
        pair[1].setAttribute("opacity", onPlus ? 0.12 : 1);
      });
    }
  } };
});

step("The hard sigmoid turns a real weight into the probability of +1.", "σ(x) = max(0, min(1, x + 1/2)) — cheap piecewise-linear ramp; extreme weights always sample one sign.", function (g) {
  TX(g, 40, 54, "The hard sigmoid sets the coin bias", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Probability of sampling +1 as a function of the real weight w.", { "font-size": "17px", fill: C.sub });
  var ox = 180, oy = 360, sx = 150, sy = 200;
  function px(w) { return ox + sx * (w + 2); }
  function py(p) { return oy - sy * p; }
  S("line", { x1: ox - 20, y1: oy, x2: 800, y2: oy, stroke: C.line, "stroke-width": 2 }, g);
  S("line", { x1: ox, y1: oy + 15, x2: ox, y2: 130, stroke: C.line, "stroke-width": 2 }, g);
  TX(g, 805, oy + 5, "w", { "font-size": "15px", fill: C.dim });
  TX(g, ox - 14, 150, "p", { "font-size": "15px", fill: C.dim, "text-anchor": "end" });
  [["0", 0], ["1", 1]].forEach(function (tk) { TX(g, ox - 10, py(tk[1]) + 5, tk[0], { "font-size": "13px", fill: C.dim, "text-anchor": "end" }); });
  ["-2", "0", "2"].forEach(function (tk, i) { TX(g, px(-2 + 2 * i), oy + 22, tk, { "font-size": "13px", fill: C.dim, "text-anchor": "middle" }); });
  var rampLine = S("polyline", { points: px(-2) + "," + py(0) + " " + px(-0.5) + "," + py(0) + " " + px(0.5) + "," + py(1) + " " + px(2) + "," + py(1), fill: "none", stroke: C.teal, "stroke-width": 3, "stroke-linecap": "round", "stroke-dasharray": 700, "stroke-dashoffset": 700 }, g);
  var dots = [];
  [[-2, 0], [0, 0.5], [0.3, 0.8], [1.5, 1]].forEach(function (d) {
    dots.push(S("circle", { cx: px(d[0]), cy: py(d[1]), r: 6, fill: C.orange, opacity: 0 }, g));
  });
  var mk = S("circle", { cx: px(-2), cy: py(0), r: 8, fill: C.violet, opacity: 0 }, g);
  var rd1 = TX(g, 600, 260, "", { "font-size": "16px", fill: C.violet, opacity: 0 });
  var rd2 = TX(g, 600, 286, "", { "font-size": "16px", fill: C.violet, opacity: 0 });
  return { update: function (t) {
    rampLine.setAttribute("stroke-dashoffset", 700 * (1 - ramp(t, 0.08, 1.3)));
    mk.setAttribute("opacity", ramp(t, 0.5, 2.1));
    rd1.setAttribute("opacity", ramp(t, 0.5, 2.1));
    rd2.setAttribute("opacity", ramp(t, 0.5, 2.1));
    dots.forEach(function (d, i) { d.setAttribute("opacity", ramp(t, 0.6 + i * 0.06, 3)); });
    if (t > 0.48) {
      var w = lerp(-2, 1.5, ease((t - 0.5) * 2));
      var pr = clamp(w + 0.5, 0, 1);
      mk.setAttribute("cx", px(w)); mk.setAttribute("cy", py(pr));
      rd1.textContent = "w = " + w.toFixed(2);
      rd2.textContent = "p = σ(w) = " + pr.toFixed(2);
    }
  } };
});

step("Binarize for propagation only; SGD accumulates into full-precision weights.", "Algorithm 1: w_b feeds forward and backward passes; updates, gradients of w and clipping keep precision.", function (g) {
  TX(g, 40, 54, "Propagate binary, update precise", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "The asymmetric loop of BinaryConnect (Algorithm 1).", { "font-size": "17px", fill: C.sub });
  function node(cx, cy, l1, l2, col) {
    var b = S("g", { opacity: 0 }, g);
    S("rect", { x: cx - 100, y: cy - 30, width: 200, height: 60, rx: 10, fill: "#1b2430", stroke: col, "stroke-width": 2 }, b);
    TX(b, cx, cy - 4, l1, { "font-size": "15px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(b, cx, cy + 18, l2, { "font-size": "13px", fill: col, "text-anchor": "middle" });
    return b;
  }
  var A = node(165, 150, "real w", "full precision", C.blue);
  var B = node(480, 150, "binarize", "w_b = ±1", C.teal);
  var Cn = node(795, 150, "forward + backward", "propagate with w_b", C.violet);
  var D = node(795, 300, "SGD update", "into real w", C.orange);
  var E = node(480, 300, "clip w to [-1, 1]", "right after update", C.red);
  mkArrow(g, 265, 150, 375, 150, C.blue).setAttribute("opacity", 0);
  mkArrow(g, 580, 150, 690, 150, C.teal).setAttribute("opacity", 0);
  mkArrow(g, 795, 180, 795, 265, C.violet).setAttribute("opacity", 0);
  mkArrow(g, 695, 300, 585, 300, C.orange).setAttribute("opacity", 0);
  var back = S("polyline", { points: "380,300 165,300 165,185", fill: "none", stroke: C.red, "stroke-width": 2.5, "marker-end": "url(#tfArrow)", opacity: 0 }, g);
  var note = TX(g, 165, 345, "only steps 1-2 see ±1", { "font-size": "13px", fill: C.dim, "text-anchor": "middle", opacity: 0 });
  var paths = [[265, 150, 690, 150], [795, 180, 795, 300], [695, 300, 165, 300], [165, 300, 165, 185]];
  var seg = [425, 120, 530, 115], tot = 1190;
  var dot = S("circle", { cx: 265, cy: 150, r: 7, fill: C.teal, opacity: 0 }, g);
  return { update: function (t) {
    [A, B, Cn, D, E].forEach(function (b, i) { b.setAttribute("opacity", ramp(t, 0.03 + i * 0.07, 4.5)); });
    var ar = ramp(t, 0.4, 1.8);
    g.querySelectorAll("line, polyline").forEach(function (e) { if (e.getAttribute("marker-end")) e.setAttribute("opacity", ar); });
    note.setAttribute("opacity", ramp(t, 0.55, 2.3));
    if (ar > 0.9) {
      dot.setAttribute("opacity", 1);
      var s = ((t * 1.4) % 1) * tot, k = 0;
      while (k < 3 && s > seg[k]) { s -= seg[k]; k++; }
      var f = s / seg[k];
      dot.setAttribute("cx", lerp(paths[k][0], paths[k][2], f));
      dot.setAttribute("cy", lerp(paths[k][1], paths[k][3], f));
    } else { dot.setAttribute("opacity", 0); }
  } };
});

step("Training with binary noise reaches lower validation error than full precision.", "CIFAR-10, VGG-style CNN: stochastic BinaryConnect ends at 8.27% vs 10.64% without a regularizer.", function (g) {
  TX(g, 40, 54, "Binarization noise regularizes", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Validation error on CIFAR-10 (schematic curves, exact final errors).", { "font-size": "17px", fill: C.sub });
  function px(tt) { return 120 + 720 * tt; }
  function py(err) { return 400 - (16 - err) * 35; }
  [8, 10, 12, 14, 16].forEach(function (v) {
    S("line", { x1: 115, y1: py(v), x2: 845, y2: py(v), stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 108, py(v) + 5, v + "%", { "font-size": "13px", fill: C.dim, "text-anchor": "end" });
  });
  TX(g, 480, 428, "training epochs", { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
  var curves = [
    { end: 10.64, start: 16.2, col: C.red, name: "No regularizer" },
    { end: 9.90, start: 15.4, col: C.orange, name: "BinaryConnect (det.)" },
    { end: 8.27, start: 16.0, col: C.teal, name: "BinaryConnect (stoch.)" },
  ];
  var pts = [];
  curves.forEach(function (cv, ci) {
    cv.pl = S("polyline", { points: "", fill: "none", stroke: cv.col, "stroke-width": 3 }, g);
    cv.dot = S("circle", { cx: px(1), cy: py(cv.end), r: 6, fill: cv.col, opacity: 0 }, g);
    cv.lb = TX(g, 838, py(cv.end) - 12 + ci * 0, "", { "font-size": "15px", "font-weight": 700, fill: cv.col, "text-anchor": "end", opacity: 0 });
    cv.lb.textContent = cv.end.toFixed(2) + "%";
    cv.lb.setAttribute("y", py(cv.end) + (ci === 0 ? 24 : ci === 1 ? -10 : -10));
  });
  var lg = [];
  curves.forEach(function (cv, i) {
    var e = S("g", { opacity: 0 }, g);
    S("rect", { x: 600, y: 330 + i * 26, width: 16, height: 6, rx: 3, fill: cv.col }, e);
    TX(e, 624, 338 + i * 26, cv.name, { "font-size": "14px", fill: C.sub });
    lg.push(e);
  });
  return { update: function (t) {
    var prog = ramp(t, 0.1, 1.25);
    curves.forEach(function (cv) {
      var str = "";
      for (var i = 0; i <= 40; i++) {
        var tt = i / 40;
        if (tt > prog) break;
        var err = cv.end + (cv.start - cv.end) * Math.pow(1 - tt, 2);
        str += px(tt).toFixed(1) + "," + py(err).toFixed(1) + " ";
      }
      cv.pl.setAttribute("points", str);
      cv.dot.setAttribute("opacity", prog > 0.98 ? 1 : 0);
      cv.lb.setAttribute("opacity", prog > 0.98 ? 1 : 0);
    });
    lg.forEach(function (e, i) { e.setAttribute("opacity", ramp(t, 0.15 + i * 0.08, 3)); });
  } };
});

step("One bit per weight: better accuracy, 16× less memory, 2/3 fewer multiplications.", "Test error, full precision vs stochastic BinaryConnect — the headline results of the paper (Table 2).", function (g) {
  TX(g, 40, 54, "One bit beats full precision", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Test error: full precision (grey) vs stochastic BinaryConnect (teal).", { "font-size": "17px", fill: C.sub });
  var groups = [
    { x: 200, name: "MNIST", a: 1.30, b: 1.18 },
    { x: 480, name: "CIFAR-10", a: 10.64, b: 8.27 },
    { x: 760, name: "SVHN", a: 2.44, b: 2.15 },
  ];
  var base = 380, scale = 22;
  var bars = [], vals = [], gl = [];
  groups.forEach(function (gr) {
    gl.push(TX(g, gr.x, 406, gr.name, { "font-size": "15px", fill: C.sub, "text-anchor": "middle" }));
    [[gr.a, gr.x - 64, "#46566b"], [gr.b, gr.x + 8, C.teal]].forEach(function (bd) {
      var h = bd[0] * scale;
      var r = S("rect", { x: bd[1], y: base, width: 56, height: 0, rx: 4, fill: bd[2] }, g);
      bars.push({ r: r, h: h });
      var v = TX(g, bd[1] + 28, base - h - 8, bd[0].toFixed(2) + "%", { "font-size": "14px", "font-weight": 700, fill: bd[2] === C.teal ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 });
      vals.push({ e: v, h: h });
    });
  });
  var ctr = [];
  [["8.27%", "CIFAR-10 error (stochastic)", 200], ["1 bit", "per weight in propagation", 480], ["16×", "less memory vs 16-bit float", 760]].forEach(function (d) {
    var v = TX(g, d[2], 446, d[0], { "font-size": "40px", "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var l = TX(g, d[2], 472, d[1], { "font-size": "15px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
    ctr.push([v, l]);
  });
  return { update: function (t) {
    var p = ramp(t, 0.05, 1.7);
    bars.forEach(function (b, i) {
      var h = b.h * clamp((p - i * 0.05) / (1 - 0.1), 0, 1);
      b.r.setAttribute("y", base - h);
      b.r.setAttribute("height", Math.max(0, h));
    });
    vals.forEach(function (v, i) { v.e.setAttribute("opacity", ramp(t, 0.5 + i * 0.06, 3.4)); });
    ctr.forEach(function (c, i) {
      var o = ramp(t, 0.68 + i * 0.08, 3.2);
      c[0].setAttribute("opacity", o); c[1].setAttribute("opacity", o);
    });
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
    var dt = last ? Math.min(ts - last, 100) : 16; last = ts;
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