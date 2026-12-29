/* Snoek et al. (NeurIPS 2012): BO loop -> EI -> marginalization -> cost-aware -> parallel fantasies -> CIFAR-10 headline */
(function () {
"use strict";
var NS = "http://www.w3.org/2000/svg";
function S(tag, attrs, parent) {
  var el = document.createElementNS(NS, tag);
  for (var k in attrs) el.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(el);
  return el;
}
function TX(parent, x, y, str, attrs) {
  var a = { x: x, y: y, fill: (attrs && attrs.fill) || "#eef3f8" };
  for (var k in (attrs || {})) a[k] = attrs[k];
  a.fill = (attrs && attrs.fill) || "#eef3f8";
  var t = S("text", a, parent);
  t.textContent = str;
  return t;
}
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", violet: "#c084fc" };

function makeCounters(parent, defs) {
  var texts = [], labels = [];
  defs.forEach(function (d) {
    var t = TX(parent, d.x, 442, d.init || "0", { "text-anchor": "middle", "font-size": 40, "font-weight": 800, fill: C.ink });
    var l = TX(parent, d.x, 468, d.label, { "text-anchor": "middle", "font-size": 15, fill: C.dim });
    texts.push(t); labels.push(l);
  });
  return {
    set: function (vals) { texts.forEach(function (t, i) { t.textContent = vals[i]; }); },
    show: function (on) { var o = on ? 1 : 0; texts.forEach(function (t) { t.setAttribute("opacity", o); }); labels.forEach(function (l) { l.setAttribute("opacity", on ? 0.9 : 0); }); }
  };
}
function mkArrow(g, x0, y0, x1, y1, col) {
  var a = S("path", { d: "M" + x0 + " " + y0 + " L" + x1 + " " + y1, stroke: col || C.teal, "stroke-width": 2, fill: "none", "marker-end": "url(#tfArrow)" }, g);
  return a;
}
function fa(el, a, b, t) { el.setAttribute("opacity", ease(clamp((t - a) / (b - a), 0, 1))); }

var STEPS = [];
function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

/* shared 1-D objective + GP helpers */
var X0 = 70, X1 = 890, YC = 250, YAMP = 78;
function fx(u) { return 0.55 * Math.sin(u * 5.2) + 0.3 * Math.sin(u * 13.7 + 1.2) + 0.12 * Math.sin(u * 29 + 0.5); }
var OBS = [0.12, 0.31, 0.5, 0.68, 0.86];
function gpx(u) { return X0 + u * (X1 - X0); }
function gpy(v) { return YC - v * YAMP; }
function gpMean(u, w) {
  var num = 0, den = 0;
  OBS.forEach(function (oi) { var k = Math.exp(-Math.pow(u - oi, 2) / (2 * w * w)); num += k * fx(oi); den += k; });
  return num / den;
}
function gpSd(u) {
  var d = 9;
  OBS.forEach(function (oi) { d = Math.min(d, Math.abs(u - oi)); });
  return 0.18 + 0.82 * Math.exp(-d / 0.20);
}
function curve(u0, u1, n, fn) {
  var pts = [];
  for (var i = 0; i <= n; i++) { var u = u0 + (u1 - u0) * i / n; pts.push(gpx(u).toFixed(1) + "," + gpy(fn(u)).toFixed(1)); }
  return pts.join(" ");
}
function bandPoly(w) {
  var up = [], lo = [];
  for (var i = 0; i <= 90; i++) {
    var u = i / 90, m = gpMean(u, w), s = gpSd(u) * 0.55;
    up.push(gpx(u).toFixed(1) + "," + gpy(m + s).toFixed(1));
    lo.push(gpx(u).toFixed(1) + "," + gpy(m - s).toFixed(1));
  }
  return up.concat(lo.reverse()).join(" ");
}
function obsDots(g, col) {
  return OBS.map(function (u) {
    return S("circle", { cx: gpx(u), cy: gpy(fx(u)), r: 5, fill: col || C.teal }, g);
  });
}

/* ---------- Scene 1: the BO loop ---------- */
step("The full loop: fit a GP, maximize EI, train once more", "Bayesian optimization trades expensive evaluations for a smart surrogate model", function (g) {
  var band = S("polygon", { points: bandPoly(0.09), fill: C.blue, "fill-opacity": 0.16, stroke: "none" }, g);
  var mean = S("polyline", { points: curve(0, 1, 90, function (u) { return gpMean(u, 0.09); }), stroke: C.blue, "stroke-width": 2.5, fill: "none" }, g);
  var dots = obsDots(g);
  TX(g, X0, 140, "5 evaluations so far (each = one full model training)", { "font-size": 15, fill: C.sub });
  TX(g, X0, 170, "GP posterior mean ± std", { "font-size": 15, fill: C.blue });
  var uN = 0.21, mN = gpMean(uN, 0.09), sN = gpSd(uN) * 0.55;
  var star = S("path", { d: "M" + gpx(uN) + " " + (gpy(mN + sN) - 10) + " l4 8 9 1 -6.5 6 1.5 9 -8 -4.5 -8 4.5 1.5 -9 -6.5 -6 9 -1 z", fill: C.orange }, g);
  var dash = S("line", { x1: gpx(uN), y1: gpy(mN + sN), x2: gpx(uN), y2: 360, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
  var lbl = TX(g, gpx(uN) + 14, gpy(mN + sN) - 14, "argmax EI → next configuration", { "font-size": 15, fill: C.orange });
  var axis = S("line", { x1: X0, y1: 360, x2: X1, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g);
  var axl = TX(g, 480, 388, "hyperparameter space  x  (e.g. learning rate, regularization, batch size)", { "text-anchor": "middle", "font-size": 15, fill: C.dim });
  var eq = TX(g, 480, 428, "evaluate x  →  append (x, y)  →  refit GP  →  propose next x", { "text-anchor": "middle", "font-size": 18, fill: C.ink, "font-weight": 700 });
  return { update: function (t) {
    fa(axis, 0, 0.1, t); fa(axl, 0.05, 0.15, t);
    dots.forEach(function (d, i) { fa(d, 0.1 + i * 0.06, 0.22 + i * 0.06, t); });
    fa(mean, 0.42, 0.6, t); fa(band, 0.45, 0.65, t);
    fa(dash, 0.68, 0.78, t); fa(star, 0.74, 0.84, t); fa(lbl, 0.78, 0.88, t);
    fa(eq, 0.88, 1, t);
    return {};
  } };
});

/* ---------- Scene 2: expected improvement ---------- */
step("Expected improvement: expected gain past the best point so far", "EI rewards points that could beat the best result so far — it balances explore and exploit", function (g) {
  var best = Math.max.apply(null, OBS.map(function (u) { return fx(u); }));
  var mean = S("polyline", { points: curve(0, 1, 90, function (u) { return gpMean(u, 0.09); }), stroke: C.blue, "stroke-width": 2.5, fill: "none" }, g);
  var band = S("polygon", { points: bandPoly(0.09), fill: C.blue, "fill-opacity": 0.14, stroke: "none" }, g);
  var obs = obsDots(g);
  var gl = S("line", { x1: X0, y1: gpy(best), x2: X1, y2: gpy(best), stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "6 5" }, g);
  var glbl = TX(g, X1 - 6, gpy(best) - 10, "γ = best value so far", { "text-anchor": "end", "font-size": 15, fill: C.red });
  var eiPts = [];
  var eiMax = 0;
  for (var i = 0; i <= 120; i++) {
    var u = i / 120, e = Math.max(gpMean(u, 0.09) + 1.28 * gpSd(u) * 0.55 - best, 0);
    eiMax = Math.max(eiMax, e);
    eiPts.push([u, e]);
  }
  var eiPoly = S("polyline", { points: eiPts.map(function (p) { return gpx(p[0]).toFixed(1) + "," + (350 - p[1] / (eiMax || 1) * 70).toFixed(1); }).join(" "), stroke: C.teal, "stroke-width": 2.5, fill: "none" }, g);
  var base = S("line", { x1: X0, y1: 350, x2: X1, y2: 350, stroke: C.line, "stroke-width": 1.5 }, g);
  var eilbl = TX(g, X0, 330, "EI(x) = expected distance above γ", { "font-size": 15, fill: C.teal });
  var dots = obsDots(g);
  var eq = TX(g, 480, 428, "EI(x)  =  E[ max( f(x) − γ , 0 ) ]        maximize the acquisition, train at its argmax", { "text-anchor": "middle", "font-size": 17, fill: C.ink, "font-weight": 700 });
  var peak = eiPts.reduce(function (a, b) { return b[1] > a[1] ? b : a; }, eiPts[0]);
  var pk = S("circle", { cx: gpx(peak[0]), cy: 350 - peak[1] / (eiMax || 1) * 70, r: 5, fill: C.orange }, g);
  var pkl = TX(g, gpx(peak[0]) + 12, 350 - peak[1] / (eiMax || 1) * 70 - 8, "next candidate", { "font-size": 14, fill: C.orange });
  return { update: function (t) {
    dots.forEach(function (d, i) { fa(d, i * 0.04, 0.12 + i * 0.04, t); });
    fa(mean, 0.15, 0.3, t); fa(band, 0.18, 0.34, t);
    fa(gl, 0.35, 0.45, t); fa(glbl, 0.38, 0.48, t);
    fa(base, 0.5, 0.6, t); fa(eilbl, 0.52, 0.62, t); fa(eiPoly, 0.55, 0.72, t);
    fa(pk, 0.76, 0.84, t); fa(pkl, 0.79, 0.87, t);
    fa(eq, 0.87, 1, t);
    return {};
  } };
});

/* ---------- Scene 3: marginalize hyperparameters ---------- */
step("Integrate EI over GP hyperparameters instead of fixing them", "Integrating over GP hyperparameters beat a point estimate on Branin-Hoo and online LDA (Sec 4.1-4.2)", function (g) {
  TX(g, 245, 140, "same 5 points, 3 length-scales", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
  var cols = [C.blue, C.violet, C.teal];
  var widths = [0.045, 0.11, 0.3];
  var curves = widths.map(function (w, i) {
    return S("polyline", { points: curve(0, 1, 80, function (u) { return gpMean(u, w); }), stroke: cols[i], "stroke-width": 2, fill: "none", "stroke-opacity": 0.85 }, g);
  });
  var dots = obsDots(g, C.ink);
  var ar = mkArrow(g, 430, 250, 520, 250, C.orange);
  ar.setAttribute("marker-end", "url(#tfArrowO)");
  var arl = TX(g, 475, 232, "average", { "text-anchor": "middle", "font-size": 15, fill: C.orange });
  var band2 = S("polygon", { points: bandPoly(0.12), fill: C.teal, "fill-opacity": 0.14, stroke: "none", transform: "translate(490,0) scale(0.42,1)" }, g);
  var avg = S("polyline", { points: curve(0, 1, 80, function (u) { return gpMean(u, 0.12); }), stroke: C.teal, "stroke-width": 3.5, fill: "none", transform: "translate(490,0) scale(0.42,1)" }, g);
  var avgLbl = TX(g, 700, 170, "integrated acquisition", { "text-anchor": "middle", "font-size": 15, fill: C.teal });
  var eq = TX(g, 480, 428, "α_int(x)  =  ∫ p(θ | D) · α_θ(x) dθ   ≈  average over sampled hyperparameters θ", { "text-anchor": "middle", "font-size": 17, fill: C.ink, "font-weight": 700 });
  var note = TX(g, 480, 395, "no fragile point estimate of the kernel — Fig 1", { "text-anchor": "middle", "font-size": 15, fill: C.dim });
  return { update: function (t) {
    curves.forEach(function (c, i) { fa(c, 0.05 + i * 0.1, 0.18 + i * 0.1, t); });
    dots.forEach(function (d, i) { fa(d, i * 0.04, 0.12 + i * 0.04, t); });
    fa(ar, 0.42, 0.52, t); fa(arl, 0.45, 0.55, t);
    fa(avg, 0.55, 0.7, t); fa(band2, 0.58, 0.72, t); fa(avgLbl, 0.62, 0.72, t);
    fa(note, 0.78, 0.88, t); fa(eq, 0.87, 1, t);
    return {};
  } };
});

/* ---------- Scene 4: cost-aware EI per second ---------- */
step("Divide EI by predicted run time when evaluations cost different amounts", "When runs cost different times, optimize EI per second — not per evaluation", function (g) {
  TX(g, 90, 145, "two candidate configurations, predicted by the GPs on f and on ln c(x)", { "font-size": 15, fill: C.sub });
  var rows = [
    { name: "A: small net — cheap (1×)", ei: 0.55, cost: 1, col: C.blue },
    { name: "B: big net — expensive (12×)", ei: 0.9, cost: 12, col: C.violet }
  ];
  var bars = [];
  rows.forEach(function (r, i) {
    var y = 175 + i * 110;
    TX(g, 90, y + 20, r.name, { "font-size": 15, fill: r.col });
    bars.push(S("rect", { x: 90, y: y + 30, width: 0, height: 26, rx: 4, fill: C.blue, "fill-opacity": 0.7 }, g));
    bars.push(S("rect", { x: 90, y: y + 62, width: 0, height: 26, rx: 4, fill: C.teal, "fill-opacity": 0.7 }, g));
    TX(g, 500, y + 49, "EI", { "font-size": 13, fill: C.dim });
    TX(g, 500, y + 81, "EI / sec", { "font-size": 13, fill: C.dim });
  });
  var scale = 420;
  var verdict = TX(g, 90, 415, "by EI alone: pick B   ·   per second: A finishes ~7x more often — A wins", { "font-size": 16, fill: C.ink, "font-weight": 700 });
  var note = TX(g, 90, 445, "Motif finding: 3x GP EI per Second reached better parameters faster than all others (Sec 4.3)", { "font-size": 15, fill: C.dim });
  return { update: function (t) {
    rows.forEach(function (r, i) {
      var tt = ease(clamp((t - 0.1 - i * 0.15) * 1.6, 0, 1));
      bars[i * 2].setAttribute("width", (r.ei * scale * tt).toFixed(1));
      bars[i * 2 + 1].setAttribute("width", (r.ei / r.cost * scale * tt).toFixed(1));
    });
    fa(verdict, 0.6, 0.75, t); fa(note, 0.78, 0.92, t);
    return {};
  } };
});

/* ---------- Scene 5: parallel fantasies ---------- */
step("Pending evaluations: integrate EI over fantasy outcomes", "Fantasy outcomes let N workers propose a batch without serial waiting", function (g) {
  TX(g, 90, 140, "5 observed + 3 pending (N = 3 workers)", { "font-size": 15, fill: C.sub });
  var dots = obsDots(g);
  var pend = [0.30, 0.58, 0.94].map(function (u) {
    var c = S("circle", { cx: gpx(u), cy: 360 - 40, r: 6, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "3 3" }, g);
    return c;
  });
  TX(g, gpx(0.58), 340, "pending x₁ x₂ x₃", { "text-anchor": "middle", "font-size": 14, fill: C.orange });
  var fans = [], fcols = [C.blue, C.violet, C.red];
  for (var k = 0; k < 3; k++) {
    var pts = [];
    for (var i = 0; i <= 60; i++) {
      var u = i / 60;
      var v = gpMean(u, 0.1) + 0.35 * Math.sin(u * 9 + k * 2.1) * (0.4 + u * 0.6);
      pts.push(gpx(u).toFixed(1) + "," + gpy(v).toFixed(1));
    }
    fans.push(S("polyline", { points: pts.join(" "), stroke: fcols[k], "stroke-width": 1.5, fill: "none", "stroke-dasharray": "5 4", "stroke-opacity": 0.8 }, g));
  }
  var fanlbl = TX(g, 920, 170, "fantasy outcomes of the 3 pending runs (Fig 2b)", { "text-anchor": "end", "font-size": 14, fill: C.sub });
  var ar = mkArrow(g, 240, 395, 330, 395, C.orange);
  ar.setAttribute("marker-end", "url(#tfArrowO)");
  var eql = TX(g, 450, 447, "one EI averaged over all joint fantasy outcomes (Fig 2c)", { "text-anchor": "middle", "font-size": 15, fill: C.teal });
  var humps = S("path", { d: "M330 420 q40 -34 80 0 q40 -34 80 0 q40 -34 80 0", stroke: C.teal, "stroke-width": 2.5, fill: "none" }, g);
  var eq = TX(g, 480, 473, "no re-training of old points; the batch is chosen jointly, not one at a time", { "text-anchor": "middle", "font-size": 15, fill: C.dim });
  return { update: function (t) {
    dots.forEach(function (d, i) { fa(d, i * 0.04, 0.12 + i * 0.04, t); });
    pend.forEach(function (c, i) { fa(c, 0.2 + i * 0.08, 0.32 + i * 0.08, t); });
    fans.forEach(function (f, i) { fa(f, 0.42 + i * 0.08, 0.55 + i * 0.08, t); });
    fa(fanlbl, 0.5, 0.6, t);
    fa(ar, 0.66, 0.76, t); fa(humps, 0.7, 0.82, t); fa(eql, 0.74, 0.84, t);
    fa(eq, 0.86, 1, t);
    return {};
  } };
});

/* ---------- Scene 6: headline CIFAR-10 ---------- */
step("Headline: BO beats a human expert on CIFAR-10", "CIFAR-10: 14.98% test error vs 18% expert-tuned — over 3% better (Sec 4.4)", function (g) {
  TX(g, 90, 150, "CIFAR-10 test error, % (lower is better)", { "font-size": 17, fill: C.sub });
  var bars = [
    { name: "GP EI MCMC (mean of 5 runs)", v: 14.98, col: C.teal },
    { name: "Human expert (Coates & Ng 2011)", v: 18.0, col: C.red }
  ];
  var rects = [], vals = [];
  bars.forEach(function (b, i) {
    var y = 185 + i * 66;
    TX(g, 90, y + 22, b.name, { "font-size": 15, fill: b.col });
    rects.push(S("rect", { x: 90, y: y + 32, width: 0, height: 36, rx: 5, fill: b.col, "fill-opacity": 0.75 }, g));
    vals.push(TX(g, 0, y + 57, "", { "font-size": 17, fill: C.ink, "font-weight": 700 }));
  });
  var scale = 430 / 20;
  var counters = makeCounters(g, [
    { x: 170, label: "BO best test error (%)" },
    { x: 480, label: "hyperparameters tuned" },
    { x: 790, label: "Branin-Hoo evals vs TPA" }
  ]);
  var note = TX(g, 90, 400, "also: Online LDA beat a 288-point grid search; Branin-Hoo needed < ½ the evaluations of TPA", { "font-size": 15, fill: C.dim });
  return { update: function (t) {
    bars.forEach(function (b, i) {
      var tt = ease(clamp((t - 0.08 - i * 0.16) * 1.5, 0, 1));
      var w = b.v * scale * tt;
      rects[i].setAttribute("width", w.toFixed(1));
      vals[i].textContent = tt > 0.5 ? b.v.toFixed(2) + "%" : "";
      vals[i].setAttribute("x", (90 + w + 10).toFixed(1));
    });
    fa(note, 0.55, 0.7, t);
    counters.show(t > 0.62);
    if (t > 0.62) {
      var u = ease(clamp((t - 0.62) / 0.38, 0, 1));
      counters.set([(14.98 * u).toFixed(2) + "%", String(Math.round(9 * u)), u > 0.5 ? "< ½" : "…"]);
    }
    return {};
  } };
});

/* ---------- mount ---------- */
var DUR = 2600, HOLD = 500;
function mount(el) {
  if (el._pwaDestroy) el._pwaDestroy();
  var root = document.createElement("div");
  root.style.fontFamily = "system-ui, -apple-system, sans-serif";
  el.appendChild(root);
  var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img", "aria-label": "Snoek Bayesian optimization explainer" }, root);
  var defs = S("defs", {}, svg);
  var mk = S("marker", { id: "tfArrow", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
  S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.teal }, mk);
  var mkO = S("marker", { id: "tfArrowO", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
  S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.orange }, mkO);
  S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
  TX(svg, 40, 54, "Bayesian Optimization of ML Algorithms", { "font-size": 33, "font-weight": 800, fill: C.ink });
  TX(svg, 40, 84, "GP surrogate + expected improvement — NeurIPS 2012 (Snoek, Larochelle, Adams)", { "font-size": 17, fill: C.sub });
  S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
  var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

  var scenes = STEPS.map(function (s) {
    var g = S("g", { display: "none" }, svg);
    var built = s.build(g);
    return { g: g, built: built, caption: s.caption, footer: s.footer };
  });

  var ctl = document.createElement("div");
  ctl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:8px;font-size:14px;color:#9aa8b6";
  var btnPrev = document.createElement("button"); btnPrev.textContent = "Prev";
  var btnPlay = document.createElement("button"); btnPlay.textContent = "Pause";
  var btnNext = document.createElement("button"); btnNext.textContent = "Next";
  [btnPrev, btnPlay, btnNext].forEach(function (b) {
    b.style.cssText = "background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:4px 12px;cursor:pointer";
  });
  var cap = document.createElement("span"); cap.style.cssText = "flex:1;text-align:center";
  var ind = document.createElement("span"); ind.style.cssText = "color:#66737f";
  ctl.appendChild(btnPrev); ctl.appendChild(btnPlay); ctl.appendChild(btnNext); ctl.appendChild(cap); ctl.appendChild(ind);
  root.appendChild(ctl);

  var idx = 0, t = 0, playing = true, raf = 0, last = 0;
  var m = /[?&]step=(\d+)/.exec(location.search);
  if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

  function render() {
    scenes.forEach(function (s, i) { s.g.setAttribute("display", i === idx ? "inline" : "none"); });
    var s = scenes[idx];
    s.built.update(clamp(t, 0, 1));
    cap.textContent = s.caption;
    footerTx.textContent = s.footer;
    ind.textContent = (idx + 1) + " / " + scenes.length;
    btnPlay.textContent = playing ? "Pause" : "Play";
  }
  function tick(ts) {
    if (!last) last = ts;
    var dt = ts - last; last = ts;
    if (playing) {
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
    }
    render();
    raf = requestAnimationFrame(tick);
  }
  btnPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); };
  btnNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); };
  btnPlay.onclick = function () { playing = !playing; last = 0; render(); };
  render();
  raf = requestAnimationFrame(tick);
  el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
  return { destroy: el._pwaDestroy };
}
window.PaperAnim = { mount: mount };
})();