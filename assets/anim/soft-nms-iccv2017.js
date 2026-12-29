/* PaperAward animation: soft-nms-iccv2017 — Soft-NMS: Improving Object Detection With One Line of Code (ICCV 2017) */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"};
  var DUR = 2600, HOLD = 500;
  var TITLE = "Soft-NMS (ICCV 2017)";
  var SUBTITLE = "stop deleting overlapping detections — decay their scores instead, with one Gaussian";

  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, o) {
    o = o || {};
    var el = S("text", {x: x, y: y, "font-size": o.fs || 16, "font-weight": o.w || 400, "text-anchor": o.anchor || "start", fill: o.fill || C.ink, "font-family": "ui-sans-serif, system-ui, sans-serif"}, parent);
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

  var STEPS = [];
  var g, svg, capTx, indTx, footerTx, t0 = 0, stepIx = 0, current = null, playing = false, playBtn, style, raf;

  /* ---------- scene 1 — the failure mode: hard NMS deletes true positives ---------- */
  function boxSet(parent, x, y, col) {
    /* returns {m, b1, b2}: top detection M plus two overlapping detections */
    var m = S("rect", {x: x, y: y, width: 108, height: 76, rx: 4, fill: "none", stroke: col || C.teal, "stroke-width": 2.5}, parent);
    var b1 = S("rect", {x: x + 42, y: y + 26, width: 104, height: 72, rx: 4, fill: "none", stroke: C.orange, "stroke-width": 2}, parent);
    var b2 = S("rect", {x: x - 26, y: y + 52, width: 96, height: 66, rx: 4, fill: "none", stroke: C.blue, "stroke-width": 2}, parent);
    return {m: m, b1: b1, b2: b2};
  }
  function buildProblem(parent) {
    heading(parent, "Two true detections overlap (a herd) — hard NMS deletes the second one");
    var pl = panel(parent, 60, 148, 400, 330, "NMS:  s = 0  if  IoU ≥ N_t", C.red);
    var bs = boxSet(pl, 190, 200);
    TX(pl, 190, 186, "M  (s = 0.90)", {fs: 13, fill: C.teal});
    TX(pl, 320, 320, "IoU 0.60", {fs: 12, fill: C.orange});
    TX(pl, 120, 350, "IoU 0.55", {fs: 12, fill: C.blue});
    var xk = S("g", {}, pl);
    S("line", {x1: 226, y1: 224, x2: 300, y2: 296, stroke: C.red, "stroke-width": 4}, xk);
    S("line", {x1: 300, y1: 224, x2: 226, y2: 296, stroke: C.red, "stroke-width": 4}, xk);
    var cl = chip(pl, 90, 410, 340, 30, "true positive deleted — recall drops", C.red);
    var pr = panel(parent, 500, 148, 400, 330, "Soft-NMS:  s decays, box survives", C.teal);
    var bs2 = boxSet(pr, 630, 200);
    TX(pr, 630, 186, "M  (s = 0.90)", {fs: 13, fill: C.teal});
    var sr = chip(pr, 530, 410, 340, 30, "still detected, score gently reduced", C.teal);
    var cap = TX(parent, 480, 478, "both boxes see the same animal — deleting one is never correct", {fs: 14, anchor: "middle", fill: C.dim});
    return { update: function (t) {
      var k = ease(seg(t, 0.25, 0.55));
      bs.b1.setAttribute("opacity", lerp(1, 0.12, k));
      bs.b2.setAttribute("opacity", lerp(1, 0.12, k));
      fade(xk, t, 0.45, 0.6);
      fade(cl, t, 0.55, 0.7);
      bs2.b1.setAttribute("opacity", lerp(1, 0.55, k));
      bs2.b2.setAttribute("opacity", lerp(1, 0.55, k));
      fade(sr, t, 0.6, 0.75);
      fade(cap, t, 0.75, 0.9);
    } };
  }

  /* ---------- scene 2 — NMS is just one rescore function ---------- */
  function buildCurves(parent) {
    heading(parent, "NMS, linear and Gaussian are three rescore curves of the same greedy loop");
    var p = panel(parent, 60, 148, 840, 320, "rescore function: score kept vs overlap with the best box");
    var X0 = 150, X1 = 830, Y0 = 420, Y1 = 200;
    function px(u) { return X0 + u * (X1 - X0); }
    function py(s) { return Y0 - s * (Y0 - Y1); }
    S("line", {x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.line, "stroke-width": 1.5}, p);
    S("line", {x1: X0, y1: Y0, x2: X0, y2: Y1, stroke: C.line, "stroke-width": 1.5}, p);
    TX(p, X1, Y0 + 22, "IoU with top box", {fs: 12, anchor: "end", fill: C.dim});
    TX(p, X0 - 10, Y1 + 4, "1.0", {fs: 11, anchor: "end", fill: C.dim});
    TX(p, X0 - 10, Y0 + 4, "0", {fs: 11, anchor: "end", fill: C.dim});
    var nt = S("line", {x1: px(0.3), y1: Y0, x2: px(0.3), y2: Y1, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4"}, p);
    TX(p, px(0.3), Y0 + 22, "N_t = 0.3", {fs: 12, anchor: "middle", fill: C.dim});
    function polyline(pts, col) {
      var d = pts.map(function (q) { return px(q[0]) + "," + py(q[1]); }).join(" ");
      var pl2 = S("polyline", {points: d, fill: "none", stroke: col, "stroke-width": 3, "stroke-linecap": "round"}, p);
      var L = pl2.getTotalLength ? pl2.getTotalLength() : 900;
      pl2.setAttribute("stroke-dasharray", L);
      return {el: pl2, L: L};
    }
    var cHard = polyline([[0, 1], [0.3, 1], [0.3, 0], [1, 0]], C.red);
    var cLin = polyline([[0, 1], [0.3, 1], [1, 0]], C.orange);
    var cG = [];
    for (var i = 0; i <= 30; i++) { var u = i / 30; cG.push([u, Math.exp(-u * u / 0.5)]); }
    var cGauss = polyline(cG, C.teal);
    var lg = S("g", {}, p);
    TX(lg, 560, 216, "NMS  (step at N_t)", {fs: 13, fill: C.red});
    TX(lg, 560, 238, "linear  s·(1 − IoU)", {fs: 13, fill: C.orange});
    TX(lg, 560, 260, "Gaussian  s·exp(−IoU²/σ), σ = 0.5", {fs: 13, fill: C.teal});
    var cap = chip(parent, 180, 470, 600, 0 + 30, "linear still has a jump at N_t — Gaussian is smooth everywhere, and needs no threshold", C.sub);
    return { update: function (t) {
      var k1 = ease(seg(t, 0.05, 0.3)), k2 = ease(seg(t, 0.3, 0.55)), k3 = ease(seg(t, 0.55, 0.85));
      cHard.el.setAttribute("stroke-dashoffset", cHard.L * (1 - k1));
      cLin.el.setAttribute("stroke-dashoffset", cLin.L * (1 - k2));
      cGauss.el.setAttribute("stroke-dashoffset", cGauss.L * (1 - k3));
      fade(lg, t, 0.5, 0.65);
      fade(cap, t, 0.8, 0.95);
    } };
  }

  /* ---------- scene 3 — toy example with numbers ---------- */
  function buildToy(parent) {
    heading(parent, "Toy example: top box M = 0.90, one overlapping box b₁ (IoU 0.6), one clear box b₂ (IoU 0.2)");
    var pl = panel(parent, 60, 148, 300, 330, "detections");
    var m = S("rect", {x: 130, y: 190, width: 100, height: 70, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 2.5}, pl);
    var b1 = S("rect", {x: 168, y: 216, width: 96, height: 66, rx: 4, fill: "none", stroke: C.orange, "stroke-width": 2}, pl);
    var b2 = S("rect", {x: 96, y: 268, width: 88, height: 62, rx: 4, fill: "none", stroke: C.blue, "stroke-width": 2}, pl);
    TX(pl, 130, 178, "M: s = 0.90", {fs: 12, fill: C.teal});
    TX(pl, 268, 250, "b₁: 0.70", {fs: 12, fill: C.orange});
    TX(pl, 70, 348, "b₂: 0.80", {fs: 12, fill: C.blue});
    var pr = panel(parent, 390, 148, 510, 330, "rescored scores");
    var BX = 560, BW = 280;
    var rows = [
      {lbl: "NMS", pairs: [["b₁", 0, C.red], ["b₂", 0.8, C.blue]]},
      {lbl: "linear", pairs: [["b₁", 0.28, C.orange], ["b₂", 0.8, C.blue]]},
      {lbl: "Gaussian", pairs: [["b₁", 0.34, C.teal], ["b₂", 0.8, C.blue]]}
    ];
    var bars = [];
    rows.forEach(function (row, ri) {
      var y = 200 + ri * 92;
      TX(pr, 414, y + 14, row.lbl, {fs: 14, w: 700, fill: ri === 0 ? C.red : (ri === 1 ? C.orange : C.teal)});
      row.pairs.forEach(function (pair, pi) {
        var yy = y + pi * 30;
        TX(pr, 414, yy + 16, pair[0] + "  (" + pair[1].toFixed(2) + ")", {fs: 11, fill: C.sub});
        var b = hbar(pr, BX, yy, BW, 18, pair[2]);
        b._v = pair[1];
        bars.push(b);
      });
    });
    var cap = TX(parent, 480, 478, "b₁ keeps 34% of its score instead of vanishing; b₂ is below N_t and untouched", {fs: 14, anchor: "middle", fill: C.dim});
    return { update: function (t) {
      bars.forEach(function (b, i) {
        var k = ease(seg(t, 0.1 + i * 0.06, 0.45 + i * 0.06));
        b.setAttribute("width", Math.max(0.01, b._w * (b._v) * k));
      });
      fade(cap, t, 0.75, 0.9);
    } };
  }

  /* ---------- scene 4 — results on COCO and VOC ---------- */
  function buildResults(parent) {
    heading(parent, "Every two-stage detector gains on COCO — the best becomes new SOTA");
    var p = panel(parent, 60, 148, 840, 300, "mAP@[.5:.95], COCO test-dev 2017");
    var BX = 300, BW = 470, MAX = 45;
    var dets = [
      {n: "F-RCNN", a: 24.4, b: 25.5},
      {n: "R-FCN", a: 31.1, b: 32.4},
      {n: "D-RFCN + MST", a: 39.8, b: 40.9}
    ];
    var bars = [], labs = [];
    dets.forEach(function (d, i) {
      var y = 200 + i * 74;
      TX(p, 84, y + 14, d.n, {fs: 14, w: 700});
      TX(p, 84, y + 34, i === 2 ? "SOTA at publication" : "COCO", {fs: 11, fill: i === 2 ? C.teal : C.dim});
      var ba = hbar(p, BX, y, BW, 16, C.grey); ba._v = d.a;
      var bb = hbar(p, BX, y + 22, BW, 16, C.teal); bb._v = d.b;
      bars.push([ba, bb]);
      var la = TX(p, BX + 8, y + 13, d.a.toFixed(1), {fs: 12, fill: C.sub});
      var lb = TX(p, BX + 8, y + 35, d.b.toFixed(1) + "  (+" + (d.b - d.a).toFixed(1) + ")", {fs: 12, w: 700, fill: C.bg});
      labs.push([la, lb]);
    });
    var lg = S("g", {}, p);
    S("rect", {x: 800, y: 170, width: 14, height: 10, rx: 2, fill: C.grey}, lg);
    TX(lg, 820, 179, "NMS", {fs: 11, fill: C.sub});
    S("rect", {x: 800, y: 186, width: 14, height: 10, rx: 2, fill: C.teal}, lg);
    TX(lg, 820, 195, "Soft-NMS", {fs: 11, fill: C.sub});
    var c1 = chip(parent, 120, 458, 380, 30, "VOC2007: R-FCN 49.8 → 51.4, F-RCNN 37.7 → 39.4", C.sub);
    var c2 = chip(parent, 520, 458, 380, 30, "one-stage SSD / YOLOv2: only +0.5 — control passed", C.orange);
    return { update: function (t) {
      bars.forEach(function (pair, i) {
        var k = ease(seg(t, 0.08 + i * 0.1, 0.42 + i * 0.1));
        pair[0].setAttribute("width", Math.max(0.01, pair[0]._w * (pair[0]._v / MAX) * k));
        pair[1].setAttribute("width", Math.max(0.01, pair[1]._w * (pair[1]._v / MAX) * k));
        fade(labs[i][0], t, 0.4 + i * 0.1, 0.5 + i * 0.1);
        fade(labs[i][1], t, 0.42 + i * 0.1, 0.52 + i * 0.1);
      });
      fade(c1, t, 0.55, 0.7);
      fade(c2, t, 0.7, 0.85);
    } };
  }

  /* ---------- scene 5 — where the gain comes from: herds ---------- */
  function buildHerd(parent) {
    heading(parent, "The gain concentrates on herding animals — where detections legitimately overlap");
    var pl = panel(parent, 60, 148, 400, 300, "herding: horse, sheep, cow — AP +3 to +6", C.teal);
    var herd = S("g", {}, pl);
    var hs = [[110, 210], [160, 195], [210, 215], [260, 200], [140, 260], [195, 265], [250, 255], [300, 260], [170, 320], [230, 320], [290, 315]];
    hs.forEach(function (h) {
      S("rect", {x: h[0], y: h[1], width: 62, height: 44, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 1.6, opacity: 0.75}, herd);
    });
    TX(pl, 130, 408, "11 overlapping boxes, all real animals", {fs: 12, fill: C.sub});
    var pr = panel(parent, 500, 148, 400, 300, "isolated: plane, train, bottle — AP ≈ 0", C.blue);
    S("rect", {x: 640, y: 230, width: 120, height: 84, rx: 4, fill: "none", stroke: C.blue, "stroke-width": 2.5}, pr);
    TX(pr, 618, 350, "one box, no overlap to fix", {fs: 12, fill: C.sub});
    var cap1 = chip(parent, 130, 462, 340, 30, "overlap here = occlusion, not clutter", C.teal);
    var cap2 = chip(parent, 510, 462, 340, 30, "NMS was already correct on these", C.blue);
    return { update: function (t) {
      fade(herd, t, 0.05, 0.35);
      fade(cap1, t, 0.4, 0.55);
      fade(cap2, t, 0.6, 0.75);
    } };
  }

  /* ---------- scene 6 — headline ---------- */
  function buildHeadline(parent) {
    TX(parent, 480, 200, "One line of code.", {fs: 44, w: 800, anchor: "middle"});
    TX(parent, 480, 248, "s ← s · exp( −IoU² / σ )      with σ = 0.5 — no threshold, no retraining", {fs: 19, anchor: "middle", fill: C.teal, w: 600});
    var items = [
      "Same greedy O(N²) loop — only the rescore line changes",
      "Drop-in for any two-stage detector — no retraining, no extra cost",
      "COCO test-dev 40.9 mAP — state of the art at ICCV 2017",
      "Soft-NMS keeps occluded true positives alive (herds +3–6 AP)"
    ];
    var chips = [];
    items.forEach(function (s, i) {
      var gg = S("g", {}, parent);
      S("circle", {cx: 250, cy: 306 + i * 34, r: 4, fill: i < 2 ? C.sub : C.teal}, gg);
      TX(gg, 268, 311 + i * 34, s, {fs: 16, fill: i < 2 ? C.ink : C.teal});
      chips.push(gg);
    });
    var cite = TX(parent, 480, 430, "Bodla, Singh, Chellappa, Davis — 2,200+ citations; the decay idea lives on in NMS-free and set-prediction detectors", {fs: 13, anchor: "middle", fill: C.dim});
    return { update: function (t) {
      chips.forEach(function (c, i) { fade(c, t, 0.15 + i * 0.1, 0.3 + i * 0.1); });
      fade(cite, t, 0.65, 0.85);
    } };
  }

  step("Hard NMS zeroes every box overlapping the top detection — but in a herd, the overlapping boxes are other real animals.", "NMS rule: keep box if IoU with top < N_t (0.3 here); else s ← 0 — one line, and it deletes true positives", buildProblem);
  step("Reframing: NMS is just one rescore function. Linear decay still jumps at N_t; a Gaussian is smooth everywhere.", "s ← s·(1−IoU) if IoU ≥ N_t  (linear)   vs   s ← s·exp(−IoU²/σ), σ = 0.5  (Gaussian, no N_t)", buildCurves);
  step("Numbers on a toy case: the overlapping box keeps 0.34 instead of 0; the clear box is untouched by all three rules.", "b₁ (IoU 0.6): NMS → 0, linear → 0.28, Gaussian → 0.34;  b₂ (IoU 0.2 < N_t): unchanged at 0.80", buildToy);
  step("On real benchmarks every two-stage detector gains: up to +1.3 mAP on COCO, and D-RFCN+MST hits new SOTA.", "COCO test-dev: F-RCNN 24.4→25.5, R-FCN 31.1→32.4, D-RFCN+MST 39.8→40.9; VOC2007 up to +1.7", buildResults);
  step("The per-class breakdown explains everything: gains of +3–6 AP on herding animals, ≈0 on isolated objects.", "Table/Fig. 6 — horse, sheep, cow gain most; plane, train, bottle unchanged: overlap = occlusion, not background", buildHerd);
  step("One line of code, no retraining, same cost — and a decade of detectors that never delete an occluded true positive.", "Soft-NMS, ICCV 2017: σ = 0.5 Gaussian decay, drop-in for any two-stage detector; 2,200+ citations", buildHeadline);

  function show(ix) {
    stepIx = clamp(ix, 0, STEPS.length - 1);
    while (g.firstChild) g.removeChild(g.firstChild);
    S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, g);
    S("line", {x1: 0, y1: 496, x2: 960, y2: 496, stroke: C.line, "stroke-width": 1}, g);
    TX(g, 40, 54, TITLE, {fs: 25, w: 800});
    TX(g, 40, 84, SUBTITLE, {fs: 14, fill: C.sub});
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
    ctlEl.appendChild(prevBtn); ctlEl.appendChild(playBtn); ctlEl.appendChild(nextBtn);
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