/* TimesFM (ICML 2024): patching -> causal attention -> 32-to-128 head -> masking trick -> AR decode -> zero-shot result */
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

/* ---------- Scene 1: patching ---------- */
step("Patching: every 32 points become one token", "32 points in, 1 token out — the whole GPT recipe now applies to numbers", function (g) {
  var N = 128, x0 = 60, x1 = 900, yBase = 250, amp = 70;
  var pts = [];
  for (var i = 0; i <= N; i += 2) {
    var x = x0 + (x1 - x0) * i / N;
    var y = yBase - amp * (0.6 * Math.sin(i / 9) + 0.3 * Math.sin(i / 3.1) + 0.15 * Math.sin(i / 23));
    pts.push(x.toFixed(1) + "," + y.toFixed(1));
  }
  var wave = S("polyline", { points: pts.join(" "), stroke: C.blue, "stroke-width": 2.5, fill: "none" }, g);
  TX(g, x0, 140, "raw time series (any length, any unit)", { "font-size": 16, fill: C.sub });
  var cols = [C.teal, C.blue, C.violet, C.orange];
  var divs = [], toks = [];
  for (var p = 1; p < 4; p++) {
    divs.push(S("line", { x1: x0 + (x1 - x0) * p / 4, y1: 160, x2: x0 + (x1 - x0) * p / 4, y2: 340, stroke: C.line, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, g));
  }
  for (var k = 0; k < 4; k++) {
    var bx = x0 + (x1 - x0) * k / 4 + 8, bw = (x1 - x0) / 4 - 16;
    toks.push(S("rect", { x: bx, y: 352, width: bw, height: 44, rx: 6, fill: "none", stroke: cols[k], "stroke-width": 2 }, g));
    TX(g, bx + bw / 2, 380, "token " + (k + 1) + "  (32 pts)", { "text-anchor": "middle", "font-size": 14, fill: cols[k] });
  }
  var eq = TX(g, 480, 440, "token_j  =  ResidualBlock(patch_j)  +  positional encoding", { "text-anchor": "middle", "font-size": 18, fill: C.ink, "font-weight": 700 });
  var upd = function (t) {
    fa(wave, 0, 0.25, t);
    divs.forEach(function (d, i) { fa(d, 0.3 + i * 0.1, 0.5 + i * 0.1, t); });
    toks.forEach(function (r, i) { fa(r, 0.55 + i * 0.08, 0.75 + i * 0.08, t); });
    fa(eq, 0.85, 1, t);
    return {};
  };
  return { update: upd };
});

/* ---------- Scene 2: causal attention ---------- */
step("Causal self-attention: tokens see only the past", "Multi-head causal attention over patch tokens — the last state summarizes everything so far", function (g) {
  var n = 6, bw = 90, gap = 26, x0 = 80, y = 200;
  var toks = [];
  for (var i = 0; i < n; i++) {
    var x = x0 + i * (bw + gap);
    var col = i === n - 1 ? C.teal : C.blue;
    toks.push(S("rect", { x: x, y: y, width: bw, height: 54, rx: 8, fill: "none", stroke: col, "stroke-width": 2 }, g));
    TX(g, x + bw / 2, y + 33, "t" + (i + 1), { "text-anchor": "middle", "font-size": 18, fill: col, "font-weight": 700 });
  }
  var lastX = x0 + (n - 1) * (bw + gap) + bw / 2;
  var arrows = [];
  for (var j = 0; j < n - 1; j++) {
    var ay = y + 64 + j * 9;
    var ar = mkArrow(g, lastX - 24, ay, x0 + j * (bw + gap) + bw / 2 + 6, ay, C.orange);
    ar.setAttribute("marker-end", "url(#tfArrowO)");
    arrows.push(ar);
  }
  var stack = S("rect", { x: 300, y: 320, width: 360, height: 56, rx: 8, fill: "none", stroke: C.violet, "stroke-width": 2 }, g);
  TX(g, 480, 354, "20 causal transformer layers (SA + FFN)", { "text-anchor": "middle", "font-size": 15, fill: C.violet });
  mkArrow(g, lastX, y + 58, 560, 316, C.teal);
  var eq = TX(g, 480, 430, "o_j  =  Transformer( t_1 … t_j ),   attention masked to the left", { "text-anchor": "middle", "font-size": 17, fill: C.ink, "font-weight": 700 });
  var note = TX(g, 480, 150, "each token attends to earlier tokens only — no peeking at the future", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
  return { update: function (t) {
    toks.forEach(function (r, i) { fa(r, i * 0.06, 0.15 + i * 0.06, t); });
    fa(note, 0.3, 0.5, t);
    arrows.forEach(function (a, i) { fa(a, 0.45 + i * 0.07, 0.6 + i * 0.07, t); });
    fa(stack, 0.8, 0.95, t); fa(eq, 0.85, 1, t);
    return {};
  } };
});

/* ---------- Scene 3: 32 -> 128 output head ---------- */
step("Output head: one state predicts 128 future points", "Output patch = 4x the input patch — a long horizon per forward pass", function (g) {
  TX(g, 150, 190, "state o", { "text-anchor": "middle", "font-size": 17, fill: C.teal, "font-weight": 700 });
  var st = S("rect", { x: 110, y: 205, width: 80, height: 80, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
  mkArrow(g, 200, 245, 290, 245, C.orange);
  TX(g, 245, 225, "head", { "text-anchor": "middle", "font-size": 14, fill: C.orange });
  var out = [];
  for (var k = 0; k < 4; k++) {
    out.push(S("rect", { x: 310 + k * 130, y: 205, width: 118, height: 80, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, g));
    TX(g, 369 + k * 130, 252, "32 pts", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
  }
  var brace = S("path", { d: "M310 310 L828 310", stroke: C.violet, "stroke-width": 2, fill: "none" }, g);
  var lbl = TX(g, 569, 345, "output patch = 128 points ahead", { "text-anchor": "middle", "font-size": 17, fill: C.violet, "font-weight": 700 });
  var eq = TX(g, 480, 420, "y_hat  =  OutputResidualBlock( o_N )   →   next  h = 128  points", { "text-anchor": "middle", "font-size": 18, fill: C.ink, "font-weight": 700 });
  return { update: function (t) {
    fa(st, 0, 0.2, t);
    out.forEach(function (r, i) { fa(r, 0.25 + i * 0.12, 0.45 + i * 0.12, t); });
    fa(brace, 0.7, 0.85, t); fa(lbl, 0.75, 0.9, t); fa(eq, 0.85, 1, t);
    return {};
  } };
});

/* ---------- Scene 4: masking trick ---------- */
step("Masking trick: train on every context length", "Sample r in 0..31, hide the first r points of patch 1 — 28 = 32 - 4 shown here", function (g) {
  TX(g, 90, 150, "first input patch (p = 32)", { "font-size": 16, fill: C.sub });
  var cells = [], r = 4;
  for (var i = 0; i < 32; i++) {
    var x = 90 + i * 24;
    var masked = i < r;
    cells.push(S("rect", { x: x, y: 170, width: 20, height: 60, rx: 3, fill: masked ? "none" : C.teal, "fill-opacity": 0.75, stroke: masked ? C.red : "none", "stroke-width": 1.5, "stroke-dasharray": masked ? "3 3" : "0" }, g));
    if (masked) TX(g, x + 10, 208, "x", { "text-anchor": "middle", "font-size": 15, fill: C.red, "font-weight": 700 });
  }
  var brace = S("path", { d: "M90 250 L186 250", stroke: C.red, "stroke-width": 2 }, g);
  var brLbl = TX(g, 138, 278, "r = 4 hidden", { "text-anchor": "middle", "font-size": 15, fill: C.red });
  var rest = S("rect", { x: 186, y: 250, width: 600, height: 0, fill: "none" }, g);
  var restLbl = TX(g, 490, 278, "28 visible points", { "text-anchor": "middle", "font-size": 15, fill: C.teal });
  var q = TX(g, 480, 350, "why?  users ask for ANY context length — not just 32, 64, 96 …", { "text-anchor": "middle", "font-size": 17, fill: C.ink, "font-weight": 700 });
  var a = TX(g, 480, 395, "masking a random prefix exposes every alignment during training", { "text-anchor": "middle", "font-size": 16, fill: C.sub });
  return { update: function (t) {
    cells.forEach(function (c, i) { fa(c, i * 0.012, 0.1 + i * 0.012, t); });
    fa(brace, 0.45, 0.6, t); fa(brLbl, 0.5, 0.65, t); fa(restLbl, 0.55, 0.7, t);
    fa(q, 0.65, 0.8, t); fa(a, 0.75, 0.9, t);
    return {};
  } };
});

/* ---------- Scene 5: autoregressive decoding ---------- */
step("Autoregressive decoding: append and predict again", "Same frozen weights, any horizon — context grows by one predicted patch each pass", function (g) {
  var x0 = 70, y = 210, wFull = 820;
  var hist = S("rect", { x: x0, y: y, width: wFull * 0.35, height: 56, rx: 6, fill: C.blue, "fill-opacity": 0.35, stroke: C.blue, "stroke-width": 2 }, g);
  TX(g, x0 + wFull * 0.175, y + 35, "context (history)", { "text-anchor": "middle", "font-size": 15, fill: C.ink });
  var preds = [], plabels = [];
  for (var k = 0; k < 3; k++) {
    var px = x0 + wFull * (0.35 + 0.2167 * k);
    preds.push(S("rect", { x: px, y: y, width: wFull * 0.2, height: 56, rx: 6, fill: C.teal, "fill-opacity": 0.3, stroke: C.teal, "stroke-width": 2 }, g));
    plabels.push(TX(g, px + wFull * 0.1, y + 35, "pass " + (k + 1) + ": +128", { "text-anchor": "middle", "font-size": 14, fill: C.ink }));
  }
  var loop = S("path", { d: "M" + (x0 + wFull * 0.55) + " " + (y + 75) + " C " + (x0 + wFull * 0.55) + " " + (y + 140) + ", " + (x0 + 60) + " " + (y + 140) + ", " + (x0 + 60) + " " + (y + 75), stroke: C.orange, "stroke-width": 2, fill: "none", "stroke-dasharray": "6 5" }, g);
  var loopLbl = TX(g, x0 + wFull * 0.3, y + 165, "append prediction to context, repeat", { "text-anchor": "middle", "font-size": 15, fill: C.orange });
  var cnt = TX(g, 700, 330, "points forecast: 0", { "text-anchor": "middle", "font-size": 20, fill: C.ink, "font-weight": 700 });
  var note = TX(g, 480, 390, "one frozen model, no per-dataset fitting", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
  return { update: function (t) {
    fa(hist, 0, 0.15, t);
    preds.forEach(function (r, i) { fa(r, 0.2 + i * 0.22, 0.35 + i * 0.22, t); });
    plabels.forEach(function (l, i) { fa(l, 0.3 + i * 0.22, 0.45 + i * 0.22, t); });
    fa(loop, 0.75, 0.9, t); fa(loopLbl, 0.8, 0.95, t); fa(note, 0.85, 1, t);
    var done = Math.min(3, Math.max(0, Math.floor((t - 0.3) / 0.22)));
    cnt.textContent = "points forecast: " + (done * 128);
    cnt.setAttribute("opacity", t > 0.2 ? 1 : 0);
    return {};
  } };
});

/* ---------- Scene 6: headline zero-shot result ---------- */
step("Headline: zero-shot beats supervised models", "Table 4, ETTh1 horizon 96: TimesFM 0.37 vs PatchTST 0.41 (supervised) vs Informer 0.76 — MAE, lower is better", function (g) {
  TX(g, 90, 150, "ETTh1, horizon 96 — MAE (lower is better)", { "font-size": 17, fill: C.sub });
  var bars = [
    { name: "TimesFM (zero-shot)", v: 0.37, col: C.teal },
    { name: "PatchTST (trained)", v: 0.41, col: C.blue },
    { name: "Informer (trained)", v: 0.76, col: C.dim }
  ];
  var rects = [], vals = [];
  bars.forEach(function (b, i) {
    var y = 185 + i * 62;
    TX(g, 90, y + 22, b.name, { "font-size": 15, fill: b.col });
    rects.push(S("rect", { x: 300, y: y, width: 0, height: 34, rx: 5, fill: b.col, "fill-opacity": 0.75 }, g));
    vals.push(TX(g, 306, y + 23, "", { "font-size": 16, fill: C.ink, "font-weight": 700 }));
  });
  var counters = makeCounters(g, [
    { x: 170, label: "ETT h96 MAE, zero-shot" },
    { x: 480, label: "top-3 on Monash, zero-shot" },
    { x: 790, label: "time points pre-trained" }
  ]);
  var scale = 520;
  return { update: function (t) {
    bars.forEach(function (b, i) {
      var tt = ease(clamp((t - i * 0.15) / 0.5, 0, 1));
      rects[i].setAttribute("width", (b.v / 0.8 * scale * tt).toFixed(1));
      vals[i].textContent = tt > 0.5 ? String(b.v.toFixed(2)) : "";
    });
    counters.show(t > 0.6);
    if (t > 0.6) {
      var u = ease(clamp((t - 0.6) / 0.4, 0, 1));
      counters.set([(0.37 * u).toFixed(2), Math.round(3 * u) === 3 ? "Top-3" : "…", Math.round(100 * u) + "B"]);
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
  var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img", "aria-label": "TimesFM explainer" }, root);
  var defs = S("defs", {}, svg);
  var mk = S("marker", { id: "tfArrow", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
  S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.teal }, mk);
  var mkO = S("marker", { id: "tfArrowO", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
  S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.orange }, mkO);
  S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
  TX(svg, 40, 54, "TimesFM: a GPT for time series", { "font-size": 33, "font-weight": 800, fill: C.ink });
  TX(svg, 40, 84, "32-point patches in, 128 points out — zero-shot forecasting (ICML 2024)", { "font-size": 17, fill: C.sub });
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