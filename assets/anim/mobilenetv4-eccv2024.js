/* PaperAward animation: mobilenetv4-eccv2024 — MobileNetV4: Universal Models for the Mobile Ecosystem */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"};
  var DUR = 2600, HOLD = 500;
  var TITLE = "MobileNetV4 (ECCV 2024)";
  var SUBTITLE = "roofline-first design: UIB blocks + Mobile MQA, searched to be Pareto-optimal on every mobile chip";

  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, o) {
    o = o || {};
    var el = S("text", {x: x, y: y, "font-size": o.fs || 16, "font-weight": o.w || 40, "text-anchor": o.anchor || "start", fill: o.fill || C.ink, "font-family": "ui-sans-serif, system-ui, sans-serif"}, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

  function chip(parent, x, y, w, h, str, col) {
    var gg = S("g", {}, parent);
    S("rect", {x: x, y: y, width: w, height: h, rx: h / 2, fill: "#1a2330", stroke: col || C.line, "stroke-width": 1}, gg);
    TX(gg, x + w / 2, y + h / 2 + 4, str, {fs: 12, anchor: "middle", fill: col || C.sub});
    return gg;
  }
  function hbar(parent, x, y, w, h, col) {
    S("rect", {x: x, y: y, width: w, height: h, rx: 4, fill: "#1a2330"}, parent);
    var f = S("rect", {x: x, y: y, width: 0, height: h, rx: 4, fill: col || C.teal}, parent);
    f._w = w;
    return f;
  }
  function arrow(parent, x1, y1, x2, y2, col) {
    return S("line", {x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2, "marker-end": "url(#pwaArr)"}, parent);
  }
  function heading(parent, str) {
    TX(parent, 480, 118, str, {fs: 20, w: 700, fill: C.sub, anchor: "middle"});
  }
  function panel(parent, x, y, w, h, title, col) {
    var gg = S("g", {}, parent);
    S("rect", {x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1}, gg);
    if (title) TX(gg, x + 14, y + 24, title, {fs: 15, w: 700, fill: col || C.teal});
    return gg;
  }
  function fade(el, t, a, b) { el.setAttribute("opacity", ease(seg(t, a, b))); }

  function step(caption, footer, build) { STEPS.push({caption: caption, footer: footer, build: build}); }

  /* step 1 — roofline: what a layer is bound by */
  function buildRoofline(parent) {
    heading(parent, "Roofline: every layer is max(compute time, memory time)");
    var p = panel(parent, 60, 148, 430, 320, "per-layer latency (Eq. 1)");
    var x0 = 120, y0 = 420, w = 320, h = 215;
    var axes = S("g", {}, p);
    S("line", {x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.line, "stroke-width": 1}, axes);
    S("line", {x1: x0, y1: y0, x2: x0, y2: y0 - h, stroke: C.line, "stroke-width": 1}, axes);
    TX(axes, x0 + w / 2, y0 + 30, "operational intensity (MACs per byte)", {fs: 13, anchor: "middle", fill: C.sub});
    TX(axes, x0 - 8, y0 - h - 10, "perf", {fs: 12, anchor: "end", fill: C.sub});
    var memY = y0 - h * 0.42, ridgeX = x0 + 195;
    var mem = S("line", {x1: x0, y1: memY, x2: x0, y2: memY, stroke: C.red, "stroke-width": 3}, p);
    var comp = S("line", {x1: ridgeX, y1: memY, x2: ridgeX, y2: memY, stroke: C.teal, "stroke-width": 3}, p);
    var dot = S("circle", {cx: ridgeX, cy: memY, r: 5, fill: C.orange}, p);
    var memTx = TX(p, x0 + 8, memY - 10, "memory-bound: bytes / bandwidth", {fs: 13, fill: C.red});
    var compTx = S("g", {}, p);
    TX(compTx, ridgeX + 16, y0 - h + 42, "compute-bound", {fs: 13, fill: C.teal});
    TX(compTx, ridgeX + 16, y0 - h + 58, "MACs / peak", {fs: 13, fill: C.teal});
    var rpTx = TX(p, x0 + 8, memY + 24, "ridge point RP = PeakMACs / PeakMemBW", {fs: 13, fill: C.orange});
    var q = panel(parent, 520, 148, 380, 320, "each chip has its own ridge point");
    var rows = [["Pixel 6 CPU", 0.12, "RP low (small PeakMACs)"], ["S23 GPU", 0.42, "RP medium"], ["EdgeTPU", 0.92, "RP high (huge PeakMACs, modest BW)"]];
    var bars = [], lab = [];
    rows.forEach(function (r, i) {
      var y = 208 + i * 66;
      lab.push(TX(q, 544, y, r[0], {fs: 14, w: 700}));
      lab.push(TX(q, 544, y + 18, r[2], {fs: 12, fill: C.dim}));
      bars.push(hbar(q, 544, y + 26, 330, 10, i === 2 ? C.orange : C.blue));
    });
    var note = chip(q, 544, 420, 330, 28, "MNv4 stays near-optimal for RP from 0 to 500", C.teal);
    return { update: function (t) {
      fade(axes, t, 0, 0.15);
      fade(comp, t, 0.1, 0.12);
      var m = ease(seg(t, 0.15, 0.4));
      mem.setAttribute("x2", String(lerp(x0, ridgeX, m)));
      var c = ease(seg(t, 0.4, 0.6));
      comp.setAttribute("x2", String(lerp(ridgeX, x0 + w - 14, c)));
      comp.setAttribute("y2", String(lerp(memY, y0 - h, c)));
      fade(dot, t, 0.4, 0.5); fade(memTx, t, 0.3, 0.45); fade(compTx, t, 0.55, 0.7); fade(rpTx, t, 0.6, 0.75);
      bars.forEach(function (b, i) { b.setAttribute("width", String(b._w * ease(seg(t, 0.62 + i * 0.09, 0.78 + i * 0.09)))); });
      lab.forEach(function (l, i) { fade(l, t, 0.6 + (i >> 1) * 0.09, 0.72 + (i >> 1) * 0.09); });
      fade(note, t, 0.88, 1);
    } };
  }

  /* step 2 — UIB block and its four instantiations */
  function buildUIB(parent) {
    heading(parent, "UIB: one block, two optional depthwise slots, four known designs");
    var p = panel(parent, 60, 148, 840, 150, "Universal Inverted Bottleneck");
    var seq = [["x", 0], ["DW?", 1], ["1×1 expand", 0], ["ReLU6", 0], ["DW mix", 0], ["1×1 project", 0], ["DW?", 1]];
    var chipsG = [], xs = [], x = 92;
    seq.forEach(function (s) {
      xs.push(x);
      var w = s[0].length > 3 ? 92 : 46;
      chipsG.push(chip(p, x, 196, w, 30, s[0], s[1] ? C.orange : C.teal));
      x += w + 22;
    });
    for (var i = 0; i < seq.length - 1; i++) arrow(p, xs[i] + (seq[i][0].length > 3 ? 92 : 46) + 2, 211, xs[i + 1] - 4, 211);
    TX(p, 92, 262, "orange = the two optional depthwise layers the search turns on/off (+ 3×3 / 5×5 kernels)", {fs: 13, fill: C.orange});
    TX(p, 92, 282, "spatial mixing can sit after expansion (IB) or before it (ConvNext-like); both slots off = FFN", {fs: 13, fill: C.sub});
    var inst = [["IB", "capacity: mix after expand"], ["ConvNext-like", "cheap: mix before expand"], ["FFN", "no spatial mixing"], ["ExtraDW", "extra DW after project"]];
    var rows = [];
    inst.forEach(function (r, i2) {
      var gg = S("g", {}, parent);
      var y = 330 + i2 * 46;
      chip(gg, 92, y, 170, 30, r[0], C.blue);
      TX(gg, 282, y + 20, r[1], {fs: 14, fill: C.sub});
      rows.push(gg);
    });
    var sup = chip(parent, 500, 372, 396, 30, "TuNAS supernet: >95% of params shared (pointwise layers)", C.teal);
    return { update: function (t) {
      chipsG.forEach(function (c2, i3) { fade(c2, t, 0.04 + i3 * 0.06, 0.16 + i3 * 0.06); });
      fade(sup, t, 0.82, 0.95);
      rows.forEach(function (r2, i4) { fade(r2, t, 0.36 + i4 * 0.1, 0.5 + i4 * 0.1); });
    } };
  }

  /* step 3 — Mobile MQA: shared K/V head */
  function buildMQA(parent) {
    heading(parent, "Mobile MQA: many query heads, ONE shared key/value head");
    var l = panel(parent, 60, 148, 410, 250, "standard MHSA", C.red);
    var r = panel(parent, 500, 148, 400, 250, "Mobile MQA", C.teal);
    var heads = ["Q1", "Q2", "Q3"];
    var lg = [];
    heads.forEach(function (h2, i3) {
      lg.push(chip(l, 92, 196 + i3 * 40, 60, 28, h2, C.blue));
      lg.push(chip(l, 196, 196 + i3 * 40, 60, 28, "K" + (i3 + 1), C.blue));
      lg.push(chip(l, 292, 196 + i3 * 40, 60, 28, "V" + (i3 + 1), C.blue));
      lg.push(arrow(l, 156, 210 + i3 * 40, 192, 210 + i3 * 40));
      lg.push(arrow(l, 260, 210 + i3 * 40, 288, 210 + i3 * 40));
    });
    var lTx = TX(l, 92, 352, "K/V bytes = n × d  (n heads each read the full map)", {fs: 13, fill: C.red});
    var rg = [];
    heads.forEach(function (h2, i3) { rg.push(chip(r, 532, 196 + i3 * 40, 60, 28, h2, C.blue)); rg.push(arrow(r, 596, 210 + i3 * 40, 660, 244 + i3 * 6)); });
    var kv = chip(r, 664, 236, 76, 28, "K/V (1 head)", C.orange);
    var rTx = TX(r, 532, 352, "K/V bytes = 1 × d  — shared by all queries", {fs: 13, fill: C.teal});
    var b = panel(parent, 60, 412, 840, 66, null);
    TX(b, 78, 440, "Pixel 7 EdgeTPU latency, MNv4-Conv-L + 3 attention blocks:", {fs: 13, fill: C.sub});
    var b1 = hbar(b, 78, 450, 330, 12, C.red);
    var t1 = TX(b, 420, 461, "MHSA 9.69 ms", {fs: 13, fill: C.red});
    var b2 = hbar(b, 545, 450, 180, 12, C.teal);
    var t2 = TX(b, 737, 461, "MQA 5.16 ms (-47%)", {fs: 13, fill: C.teal});
    return { update: function (t) {
      lg.forEach(function (e2, i3) { fade(e2, t, 0.03 + (i3 % 8) * 0.04, 0.15 + (i3 % 8) * 0.04); });
      fade(lTx, t, 0.28, 0.4);
      rg.forEach(function (e2, i3) { fade(e2, t, 0.34 + (i3 % 7) * 0.05, 0.46 + (i3 % 7) * 0.05); });
      fade(kv, t, 0.52, 0.64); fade(rTx, t, 0.6, 0.72);
      b1.setAttribute("width", String(b1._w * ease(seg(t, 0.66, 0.82))));
      b2.setAttribute("width", String(b2._w * ease(seg(t, 0.78, 0.94))));
      fade(t1, t, 0.66, 0.8); fade(t2, t, 0.8, 0.94);
    } };
  }

  /* step 4 — SRA: how K/V get their reduced map */
  function buildSRA(parent) {
    heading(parent, "SRA: reduce the K/V map with a stride-2 depthwise conv, not AvgPool");
    var p = panel(parent, 60, 148, 400, 300, "AvgPool 2×2 (classic)");
    var q = panel(parent, 500, 148, 400, 300, "SRA: DW stride-2 3×3");
    function grid(gg, gx, gy, n, cell, col, blur) {
      var gs = S("g", {}, gg);
      for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
        S("circle", {cx: gx + j * cell + cell / 2, cy: gy + i * cell + cell / 2, r: blur ? cell * 0.34 : cell * 0.22, fill: col, opacity: blur ? 0.45 : 1}, gs);
      }
      return gs;
    }
    var in1 = grid(p, 96, 196, 5, 36, C.blue, false);
    var in2 = grid(q, 536, 196, 5, 36, C.blue, false);
    var out1 = grid(p, 330, 232, 3, 36, C.red, true);
    var out2 = grid(q, 770, 232, 3, 36, C.teal, false);
    arrow(p, 286, 262, 322, 262); arrow(q, 726, 262, 762, 262);
    TX(p, 96, 420, "averaging smears high-frequency detail", {fs: 13, fill: C.dim});
    TX(q, 536, 420, "learnable DW keeps structure", {fs: 13, fill: C.dim});
    var res = chip(parent, 500, 458, 396, 30, "Hybrid-M: -0.06% top-1 for +23% CPU / +25% GPU efficiency", C.teal);
    var res2 = chip(parent, 60, 458, 400, 30, "sequence ÷ 2 → attention over half the tokens", C.orange);
    return { update: function (t) {
      fade(in1, t, 0.02, 0.14); fade(in2, t, 0.06, 0.18);
      fade(out1, t, 0.28, 0.44); fade(out2, t, 0.34, 0.5);
      fade(res2, t, 0.56, 0.7); fade(res, t, 0.72, 0.88);
    } };
  }

  /* step 5 — two-stage search */
  function buildSearch(parent) {
    heading(parent, "Two-stage TuNAS: fix one thing, search the other");
    var s1 = panel(parent, 60, 158, 396, 210, "stage 1", C.blue);
    TX(s1, 78, 212, "FIX: filter sizes (3×3 IB config)", {fs: 14, fill: C.sub});
    TX(s1, 78, 240, "SEARCH: block type", {fs: 14, w: 700});
    ["IB", "ConvNext", "FFN", "ExtraDW"].forEach(function (nm, i) { chip(s1, 78 + i * 90, 262, 82, 30, nm, C.blue); });
    TX(s1, 78, 330, "why: sharing on → wide filters hoard shared params", {fs: 12, fill: C.dim});
    var s2 = panel(parent, 504, 158, 396, 210, "stage 2", C.orange);
    TX(s2, 522, 212, "FIX: which DW slots exist + kernels", {fs: 14, fill: C.sub});
    TX(s2, 522, 240, "SEARCH: spatial mixing placement", {fs: 14, w: 700});
    ["3×3", "5×5", "none"].forEach(function (nm, i) { chip(s2, 522 + i * 90, 262, 82, 30, nm, C.orange); });
    TX(s2, 522, 330, "searched per size — shape is what differs per chip", {fs: 12, fill: C.dim});
    var a = arrow(parent, 460, 262, 500, 262, C.teal);
    var b = panel(parent, 60, 398, 840, 80, null);
    TX(b, 78, 430, "result (Table 4):", {fs: 14, w: 700});
    var r1 = TX(b, 160, 430, "+3.60 train acc at equal latency", {fs: 14, fill: C.teal});
    var r2 = TX(b, 420, 430, "JFT-distilled search reward: +13.9% MAC/param efficiency (Table 5)", {fs: 14, fill: C.orange});
    var r3 = TX(b, 78, 458, "supernet shares >95% of parameters: pointwise layers shared, depthwise layers searchable", {fs: 13, fill: C.sub});
    return { update: function (t) {
      fade(s1, t, 0.04, 0.22); fade(a, t, 0.26, 0.36); fade(s2, t, 0.34, 0.52);
      fade(r1, t, 0.6, 0.74); fade(r2, t, 0.72, 0.86); fade(r3, t, 0.84, 0.96);
    } };
  }

  /* step 6 — the suite lands on the front */
  function buildSuite(parent) {
    heading(parent, "Result: one family, near-optimal on every chip");
    var p = panel(parent, 60, 148, 480, 320, "ImageNet-1K: accuracy vs Pixel 6 CPU latency");
    var x0 = 130, y0 = 420, w = 370, h = 210;
    S("line", {x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.line, "stroke-width": 1}, p);
    S("line", {x1: x0, y1: y0, x2: x0, y2: y0 - h, stroke: C.line, "stroke-width": 1}, p);
    TX(p, x0 + w / 2, y0 + 30, "CPU latency (ms, log-ish)", {fs: 12, anchor: "middle", fill: C.sub});
    TX(p, x0 - 10, y0 - h + 4, "top-1 %", {fs: 12, anchor: "end", fill: C.sub});
    var pts = [["Conv-S", 73.8, 0.10, C.teal, null], ["Conv-M", 79.9, 0.42, C.teal, null], ["Conv-L", 82.9, 0.78, C.teal, "end"], ["Hybrid-M", 80.7, 0.52, C.blue, null], ["Hybrid-L", 83.4, 0.94, C.blue, null]];
    var dots = [];
    pts.forEach(function (d) {
      var cx = x0 + 20 + d[2] * (w - 60), cy = y0 - ((d[1] - 70) / 16) * h;
      dots.push(S("circle", {cx: cx, cy: cy, r: 6, fill: d[3]}, p));
      var an = d[4] || "start";
      dots.push(TX(p, an === "end" ? cx - 10 : cx + 10, cy + 4, d[0] + "  " + d[1], {fs: 12, fill: d[3], anchor: an}));
    });
    var q = panel(parent, 570, 148, 330, 320, "headline numbers");
    var lines = [["MNv4-Conv-S", "73.8% @ 0.2G MACs, 2.4 ms"], ["MNv4-Conv-L", "85.9% distilled (15× fewer params)"], ["MNv4-Hybrid-L", "87% with JFT pretraining"], ["EdgeTPU", "Hybrid-L: 3.8 ms on Pixel 8"], ["vs MobileNets", "V1-V3 retrained: +3.4/+1.4/+0.3"]];
    var rows = [];
    lines.forEach(function (l, i) {
      var gg = S("g", {}, q);
      TX(gg, 590, 206 + i * 52, l[0], {fs: 14, w: 700, fill: C.ink});
      TX(gg, 590, 226 + i * 52, l[1], {fs: 13, fill: C.sub});
      rows.push(gg);
    });
    return { update: function (t) {
      dots.forEach(function (d, i) { fade(d, t, 0.08 + (i >> 1) * 0.1, 0.2 + (i >> 1) * 0.1); });
      rows.forEach(function (r, i) { fade(r, t, 0.5 + i * 0.09, 0.64 + i * 0.09); });
    } };
  }

  var svg, style, g, footerTx, indTx, capTx, playBtn, playing = false, raf = 0, t0 = 0, stepIx = 0;
  var current = null;
  var STEPS = [];

  step("Roofline first: latency = max(MACs/peak, bytes/bandwidth); each chip has a ridge point", "Eq. 1 — design target: Pareto-optimal for ridge points 0-500 MACs/byte", buildRoofline);
  step("UIB = inverted bottleneck + two optional depthwise slots → IB, ConvNext-like, FFN, ExtraDW", "Fig. 4 — one supernet, four instantiations, >95% params shared", buildUIB);
  step("Mobile MQA: all query heads share ONE K/V head — bandwidth, not FLOPs, dominates at batch 1", "Eq. 2 — first MQA attention for mobile vision; -47% Pixel 7 EdgeTPU latency vs MHSA", buildMQA);
  step("SRA computes K/V on a stride-2 depthwise-reduced map instead of AvgPool", "detail-preserving reduction: sequence ÷2 with +23% CPU efficiency on Hybrid-M", buildSRA);
  step("Two-stage TuNAS: fix filters → search blocks; fix DW slots → search placement", "Table 4 — +3.60 train acc; Table 5 — JFT-distilled reward +13.9% efficiency", buildSearch);
  step("Distillation + suite: Conv for DSPs, Hybrid for NPUs — all mostly Pareto-optimal", "Table 6, Fig. 1 — 73.8% @ 2.4 ms up to 87% @ 3.8 ms EdgeTPU", buildSuite);

  function show(ix) {
    stepIx = clamp(ix, 0, STEPS.length - 1);
    while (g.firstChild) g.removeChild(g.firstChild);
    S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, g);
    S("line", {x1: 0, y1: 496, x2: 960, y2: 496, stroke: C.line, "stroke-width": 1}, g);
    TX(g, 40, 54, TITLE, {fs: 27, w: 800});
    TX(g, 40, 84, SUBTITLE, {fs: 15, fill: C.sub});
    current = STEPS[stepIx].build(g);
    footerTx = TX(g, 40, 522, STEPS[stepIx].footer, {fs: 14, fill: C.dim});
    indTx.textContent = (stepIx + 1) + " / " + STEPS.length;
    capTx.textContent = STEPS[stepIx].caption;
    t0 = 0;
    if (!playing) current.update(1);
  }
  function frame(now) {
    if (!t0) t0 = now;
    var t = clamp((now - t0) / DUR, 0, 1);
    if (current) current.update(playing ? t : 1);
    if (playing && t >= 1) {
      if (now - t0 > DUR + HOLD) {
        if (stepIx < STEPS.length - 1) show(stepIx + 1);
        else { playing = false; playBtn.textContent = "Play"; }
      }
    }
    raf = requestAnimationFrame(frame);
  }
  var CSS = ".pwa-wrap{background:#0e1217;border-radius:12px;overflow:hidden}" +
    ".pwa-cap{padding:8px 40px;font-size:14px;color:#9aa8b6;min-height:20px}" +
    ".pwa-ctl{display:flex;gap:8px;padding:4px 40px 16px;align-items:center}" +
    ".pwa-ctl button{background:#1a2330;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:4px 14px;font-size:13px;cursor:pointer}" +
    ".pwa-ind{font-size:12px;color:#66737f;margin-left:auto}";
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    var wrap = document.createElement("div");
    wrap.className = "pwa-wrap";
    svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    var defs = S("defs", {}, svg);
    var mk = S("marker", {id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"}, defs);
    S("path", {d: "M 0 0 L 10 5 L 0 10 z", fill: C.dim}, mk);
    g = S("g", {}, svg);
    wrap.appendChild(svg);
    var capEl = document.createElement("div");
    capEl.className = "pwa-cap";
    capTx = capEl;
    wrap.appendChild(capEl);
    var ctlEl = document.createElement("div");
    ctlEl.className = "pwa-ctl";
    var prevBtn = document.createElement("button"); prevBtn.textContent = "Prev";
    playBtn = document.createElement("button"); playBtn.textContent = "Play";
    var nextBtn = document.createElement("button"); nextBtn.textContent = "Next";
    var ind = document.createElement("span"); ind.className = "pwa-ind"; indTx = ind;
    ctlEl.appendChild(prevBtn); ctlEl.appendChild(playBtn); ctlEl.appendChild(nextBtn); ctlEl.appendChild(ind);
    wrap.appendChild(ctlEl);
    el.appendChild(wrap);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var q = new URLSearchParams(location.search).get("step");
    playing = !reduced && !q;
    show(q ? parseInt(q, 10) - 1 : 0);
    prevBtn.onclick = function () { show(stepIx - 1); };
    nextBtn.onclick = function () { show(stepIx + 1); };
    playBtn.onclick = function () {
      playing = !playing;
      playBtn.textContent = playing ? "Pause" : "Play";
      if (playing) t0 = 0;
    };
    raf = requestAnimationFrame(frame);
    function destroy() {
      cancelAnimationFrame(raf);
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      if (style.parentNode) style.parentNode.removeChild(style);
      el._pwaDestroy = null;
    }
    el._pwaDestroy = destroy;
    return {destroy: destroy};
  }

  window.PaperAnim = {mount: mount};
})();