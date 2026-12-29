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


step("Transformers pay a growing bill: the KV cache.", "Every decoded token adds keys and values that must stay in GPU memory, for the whole batch, for the whole context.", function (g) {
  TX(g, 40, 54, "The KV cache grows", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Attention inference stores K,V for every past token: memory grows linearly with sequence length.", { "font-size": "17px", fill: C.sub });
  var lens = ["512", "2k", "8k", "32k"];
  var heights = [40, 80, 150, 240];
  var xs = 120, bw = 90, gap = 70;
  var bars = [], labels = [], vals = [];
  var base = 380;
  for (var i = 0; i < 4; i++) {
    var bg = S("g", {}, g);
    var r = S("rect", { x: xs + i * (bw + gap), y: base, width: bw, height: 0, rx: 6, fill: "#3a1522", stroke: C.red, "stroke-width": 1.4 }, bg);
    var l = TX(g, xs + i * (bw + gap) + bw / 2, base + 26, lens[i], { "font-size": "15px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var v = TX(g, xs + i * (bw + gap) + bw / 2, base - heights[i] - 10, "cache " + lens[i], { "font-size": "14px", fill: C.red, "text-anchor": "middle", opacity: 0 });
    bars.push(r); labels.push(l); vals.push(v);
  }
  S("line", { x1: 90, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 2 }, g);
  var note = S("g", { opacity: 0 }, g);
  S("rect", { x: 120, y: 120, width: 300, height: 88, rx: 10, fill: "#0f2b24", stroke: C.teal, "stroke-width": 1.4 }, note);
  TX(note, 270, 152, "RetNet instead", { "font-size": "17px", "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
  TX(note, 270, 178, "one fixed state matrix", { "font-size": "15px", fill: C.ink, "text-anchor": "middle" });
  TX(note, 270, 198, "per head, forever", { "font-size": "15px", fill: C.ink, "text-anchor": "middle" });
  TX(g, 480, 430, "Axis: context length (tokens). Bar height: attention key-value memory.", { "font-size": "14px", fill: C.dim, "text-anchor": "middle" });
  return {
    update: function (t) {
      for (var i = 0; i < 4; i++) {
        var p = ease(clamp((t - 0.08 - i * 0.13) * 2.2, 0, 1));
        bars[i].setAttribute("height", heights[i] * p);
        bars[i].setAttribute("y", base - heights[i] * p);
        labels[i].setAttribute("opacity", ramp(t, 0.1 + i * 0.13, 3.5));
        vals[i].setAttribute("opacity", ramp(t, 0.22 + i * 0.13, 3.5));
      }
      note.setAttribute("opacity", ramp(t, 0.72, 3.2));
    }
  };
});

step("Retention: attention weights replaced by exponential decay.", "Drop softmax; weight token pairs by gamma^(n-m) and mask the future. One matrix D holds both.", function (g) {
  TX(g, 40, 54, "No softmax, just decay", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "o_n = sum over m of gamma^(n-m) (Q_n e^(i n t)) (K_m e^(i m t))^T v_m  -  Eq. 4", { "font-size": "16px", fill: C.sub });
  var n = 8, cell = 34, x0 = 120, y0 = 130, gamma = 0.72;
  var cells = [];
  for (var r2 = 0; r2 < n; r2++) {
    for (var c2 = 0; c2 < n; c2++) {
      var op = 0;
      if (c2 <= r2) op = Math.pow(gamma, r2 - c2);
      var rect = S("rect", { x: x0 + c2 * cell, y: y0 + r2 * cell, width: cell - 3, height: cell - 3, rx: 4, fill: C.teal, opacity: 0 }, g);
      cells.push({ el: rect, op: op, row: r2 });
    }
  }
  var tl = TX(g, x0 + n * cell / 2, y0 - 12, "keys (past -> future)", { "font-size": "14px", fill: C.dim, "text-anchor": "middle", opacity: 0 });
  var rl = TX(g, x0 - 12, y0 + n * cell / 2, "queries", { "font-size": "14px", fill: C.dim, "text-anchor": "middle", opacity: 0 });
  rl.setAttribute("transform", "rotate(-90 " + (x0 - 12) + " " + (y0 + n * cell / 2) + ")");
  var right = S("g", { opacity: 0 }, g);
  S("rect", { x: 480, y: 150, width: 420, height: 170, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, right);
  TX(right, 690, 182, "D matrix = causality x forgetting", { "font-size": "16px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(right, 690, 212, "bright cell (n, m): weight gamma^(n-m)", { "font-size": "15px", fill: C.sub, "text-anchor": "middle" });
  TX(right, 690, 236, "empty upper triangle: causal mask", { "font-size": "15px", fill: C.sub, "text-anchor": "middle" });
  TX(right, 690, 268, "Retention(X) = (Q K^T . D) V   - Eq. 5", { "font-size": "16px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(right, 690, 296, "gamma is a per-head scalar; here illustrative", { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
  var note = TX(g, 120, 452, "Decay: distance n-m in tokens, weight gamma^(n-m). Old tokens fade geometrically.", { "font-size": "15px", fill: C.sub, opacity: 0 });
  return {
    update: function (t) {
      cells.forEach(function (cc) {
        cc.el.setAttribute("opacity", cc.op * ramp(t, 0.06 + cc.row * 0.05, 4));
      });
      tl.setAttribute("opacity", ramp(t, 0.05, 4));
      rl.setAttribute("opacity", ramp(t, 0.05, 4));
      right.setAttribute("opacity", ramp(t, 0.55, 3.2));
      note.setAttribute("opacity", ramp(t, 0.8, 4));
    }
  };
});

step("Parallel form: train the whole sequence in one matmul.", "Same math as attention training - big matrix products, all positions at once. Long sequences split into chunks of 512.", function (g) {
  TX(g, 40, 54, "Training: one big matmul", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Q, K, K^T flow through the decay matrix and the values - no per-token loop anywhere.", { "font-size": "17px", fill: C.sub });
  function box(x, y, w, h, label, col, fillc) {
    var bg = S("g", { opacity: 0 }, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: fillc || "#141b23", stroke: col, "stroke-width": 1.4 }, bg);
    TX(bg, x + w / 2, y + h / 2 + 6, label, { "font-size": "16px", "font-weight": 700, fill: col, "text-anchor": "middle" });
    return bg;
  }
  var q = box(60, 160, 160, 52, "Q (rotated)", C.blue);
  var k = box(60, 260, 160, 52, "K^T (rotated)", C.violet);
  var sc = box(280, 205, 130, 60, "Q K^T", C.sub);
  var dmat = box(460, 205, 130, 60, "D decay", C.teal, "#0f2b24");
  var v = box(460, 330, 110, 52, "V", C.orange);
  var out = box(650, 205, 130, 60, "Retention", C.teal, "#0f2b24");
  var a1 = mkArrow(g, 220, 186, 278, 220); a1.setAttribute("opacity", 0);
  var a2 = mkArrow(g, 220, 286, 278, 250); a2.setAttribute("opacity", 0);
  var a3 = mkArrow(g, 410, 235, 458, 235); a3.setAttribute("opacity", 0);
  var a4 = mkArrow(g, 590, 235, 648, 235); a4.setAttribute("opacity", 0);
  var a5 = mkArrow(g, 540, 330, 690, 268); a5.setAttribute("opacity", 0);
  var chunk = S("g", { opacity: 0 }, g);
  S("rect", { x: 48, y: 120, width: 850, height: 300, rx: 12, fill: "none", stroke: C.line, "stroke-width": 1.4, "stroke-dasharray": "6 6" }, chunk);
  var cl = TX(g, 480, 448, "Long sequences: chunk length B = 512, inner-chunk parallel + cross-chunk state (Eq. 7).", { "font-size": "15px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
  var arrs = [a1, a2, a3, a4, a5];
  return {
    update: function (t) {
      q.setAttribute("opacity", ramp(t, 0.05, 3.4)); k.setAttribute("opacity", ramp(t, 0.1, 3.4));
      var ar = ramp(t, 0.2, 3.2); arrs.forEach(function (a) { a.setAttribute("opacity", ar); });
      sc.setAttribute("opacity", ramp(t, 0.32, 3.2));
      dmat.setAttribute("opacity", ramp(t, 0.45, 3.2));
      v.setAttribute("opacity", ramp(t, 0.55, 3.2));
      out.setAttribute("opacity", ramp(t, 0.68, 3.2));
      chunk.setAttribute("opacity", ramp(t, 0.8, 4));
      cl.setAttribute("opacity", ramp(t, 0.84, 4));
    }
  };
});

step("Recurrent form: decoding is a fixed-size state update.", "S_n = gamma S_(n-1) + K_n^T V_n, output = Q_n S_n. O(1) work per token - the KV cache never exists.", function (g) {
  TX(g, 40, 54, "Inference: one state matrix", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Each new token: decay the state, write its key-value evidence, read out with the query.", { "font-size": "17px", fill: C.sub });
  var toks = ["t1", "t2", "t3", "t4", "t5"];
  var st = S("g", { opacity: 0 }, g);
  S("rect", { x: 380, y: 150, width: 200, height: 120, rx: 12, fill: "#0f2b24", stroke: C.teal, "stroke-width": 2 }, st);
  TX(st, 480, 200, "state S", { "font-size": "22px", "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
  TX(st, 480, 232, "fixed size, per head", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  var loops = [];
  for (var i = 0; i < 5; i++) {
    var lg = S("g", { opacity: 0 }, g);
    var x = 90 + i * 160;
    S("rect", { x: x, y: 330, width: 100, height: 44, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, lg);
    TX(lg, x + 50, 358, toks[i], { "font-size": "16px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    S("line", { x1: x + 50, y1: 330, x2: x + 50, y2: 274, stroke: C.dim, "stroke-width": 1.6, "stroke-dasharray": "4 4" }, lg);
    loops.push(lg);
  }
  var eq = S("g", { opacity: 0 }, g);
  S("rect", { x: 640, y: 150, width: 270, height: 120, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, eq);
  TX(eq, 775, 186, "S <- gamma * S", { "font-size": "17px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(eq, 775, 214, "     + K^T V", { "font-size": "17px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(eq, 775, 248, "out = Q S   (Eq. 6)", { "font-size": "15px", fill: C.teal, "text-anchor": "middle" });
  var note = TX(g, 480, 452, "No cache to grow: memory and latency stay flat as the sequence lengthens (Fig. 6).", { "font-size": "15px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
  return {
    update: function (t) {
      st.setAttribute("opacity", ramp(t, 0.05, 3.4));
      loops.forEach(function (lg, i) { lg.setAttribute("opacity", ramp(t, 0.15 + i * 0.1, 3.4)); });
      eq.setAttribute("opacity", ramp(t, 0.55, 3.2));
      note.setAttribute("opacity", ramp(t, 0.8, 4));
    }
  };
});

step("Multi-scale retention: every head forgets at its own speed.", "Decay rates spread from fast to slow across heads; per-head GroupNorm plus a swish gate stabilize the mix (Eq. 8).", function (g) {
  TX(g, 40, 54, "A ladder of forgetting speeds", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Each head keeps gamma^(distance) at its own rate: some heads quote, others summarize.", { "font-size": "17px", fill: C.sub });
  var x0 = 110, y0 = 370, w = 620, h = 160, N = 40;
  S("line", { x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.line, "stroke-width": 2 }, g);
  S("line", { x1: x0, y1: y0, x2: x0, y2: y0 - h, stroke: C.line, "stroke-width": 2 }, g);
  var curves = [
    { gamma: 0.80, col: C.red, label: "gamma 0.80 - few tokens" },
    { gamma: 0.93, col: C.orange, label: "gamma 0.93" },
    { gamma: 0.98, col: C.teal, label: "gamma 0.98 - far" }
  ];
  var paths = [];
  curves.forEach(function (cv) {
    var pts = [];
    for (var d = 0; d <= N; d++) {
      var yv = Math.pow(cv.gamma, d);
      pts.push((x0 + w * d / N).toFixed(1) + "," + (y0 - h * yv).toFixed(1));
    }
    var p = S("polyline", { points: pts.join(" "), fill: "none", stroke: cv.col, "stroke-width": 3, opacity: 0 }, g);
    var lb = TX(g, x0 + w + 16, y0 - h + 20 + paths.length * 26, cv.label, { "font-size": "14px", fill: cv.col, opacity: 0 });
    paths.push({ p: p, lb: lb });
  });
  TX(g, x0 + w / 2, y0 + 30, "token distance", { "font-size": "14px", fill: C.dim, "text-anchor": "middle" });
  var yl = TX(g, x0 - 14, y0 - h / 2, "weight", { "font-size": "14px", fill: C.dim, "text-anchor": "middle" });
  yl.setAttribute("transform", "rotate(-90 " + (x0 - 14) + " " + (y0 - h / 2) + ")");
  var note = S("g", { opacity: 0 }, g);
  S("rect", { x: 110, y: 120, width: 400, height: 64, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, note);
  TX(note, 310, 146, "head i: MSR ladder + GroupNorm", { "font-size": "15px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(note, 310, 170, "output gated by swish(X W_G), then W_O", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  var disc = TX(g, 110, 448, "Curves are illustrative decay shapes; real per-head rates follow the paper's ladder.", { "font-size": "13px", fill: C.dim, opacity: 0 });
  return {
    update: function (t) {
      paths.forEach(function (pp, i) {
        pp.p.setAttribute("opacity", ramp(t, 0.08 + i * 0.16, 3.2));
        pp.lb.setAttribute("opacity", ramp(t, 0.2 + i * 0.16, 3.2));
      });
      note.setAttribute("opacity", ramp(t, 0.6, 3.4));
      disc.setAttribute("opacity", ramp(t, 0.82, 4));
    }
  };
});

step("Result: Transformer-level quality, cheaper serving.", "6.7B scale, zero-shot average over 7 tasks (Table 3); decoding at 7B/8k vs KV-cached Transformers (paper intro).", function (g) {
  TX(g, 40, 54, "Matches quality, cuts cost", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Zero-shot average accuracy, 7 tasks, 6.7B models (Table 3).", { "font-size": "17px", fill: C.sub });
  var base = 330, maxh = 150, scale = 20;
  var data = [
    { name: "Transformer", val: 66.07, col: C.red, x: 130 },
    { name: "RetNet", val: 69.51, col: C.teal, x: 330 }
  ];
  var bars = [], vals = [];
  data.forEach(function (dv) {
    var hh = (dv.val - 60) * scale;
    var r = S("rect", { x: dv.x, y: base, width: 130, height: 0, rx: 8, fill: "#141b23", stroke: dv.col, "stroke-width": 2 }, g);
    var v = TX(g, dv.x + 65, base - hh - 12, dv.val.toFixed(2), { "font-size": "26px", "font-weight": 800, fill: dv.col, "text-anchor": "middle", opacity: 0 });
    TX(g, dv.x + 65, base + 28, dv.name, { "font-size": "16px", fill: C.ink, "text-anchor": "middle" });
    bars.push({ r: r, hh: hh }); vals.push(v);
  });
  S("line", { x1: 100, y1: base, x2: 490, y2: base, stroke: C.line, "stroke-width": 2 }, g);
  TX(g, 100, 408, "Axis starts at 60 (zoomed for contrast).", { "font-size": "13px", fill: C.dim });
  var wins = [
    { big: "8.4x", small: "faster decoding", x: 560 },
    { big: "70%", small: "less memory saved", x: 700 },
    { big: "O(1)", small: "state per token", x: 840 }
  ];
  var wgs = [];
  wins.forEach(function (wv) {
    var wg = S("g", { opacity: 0 }, g);
    S("rect", { x: wv.x - 60, y: 150, width: 130, height: 120, rx: 10, fill: "#0f2b24", stroke: C.teal, "stroke-width": 1.4 }, wg);
    TX(wg, wv.x + 5, 205, wv.big, { "font-size": "26px", "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    var words = wv.small.split(" ");
    TX(wg, wv.x + 5, 235, words.slice(0, 2).join(" "), { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
    TX(wg, wv.x + 5, 253, words.slice(2).join(" "), { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
    wgs.push(wg);
  });
  var note = TX(g, 480, 452, "7B model, 8k context, vs Transformers with KV caches; 4-shot average: 69.76 vs 66.44.", { "font-size": "15px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
  return {
    update: function (t) {
      bars.forEach(function (b, i) {
        var p = ease(clamp((t - 0.08 - i * 0.18) * 2.2, 0, 1));
        b.r.setAttribute("height", b.hh * p);
        b.r.setAttribute("y", base - b.hh * p);
        vals[i].setAttribute("opacity", ramp(t, 0.3 + i * 0.18, 3.2));
      });
      wgs.forEach(function (wg, i) { wg.setAttribute("opacity", ramp(t, 0.55 + i * 0.1, 3.2)); });
      note.setAttribute("opacity", ramp(t, 0.85, 4));
    }
  };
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