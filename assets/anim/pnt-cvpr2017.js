/* PointNet: Deep Learning on Point Sets for 3D Classification and Segmentation
 * (Qi, Su, Mo, Guibas - CVPR 2017).
 * Treats a 3D shape as an unordered set of points: one shared MLP per point,
 * learned T-Net alignment, and max pooling as the symmetric set function -
 * no voxels, no views, no canonical order.
 * Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/pnt-cvpr2017.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- tiny DOM/SVG helpers ---------- */
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var n = S("text", a, parent);
    n.textContent = str;
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* arrow: line from (x1,y1) to (x2,y2) with a small head at the end */
  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
  }

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < defs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  function DOT(parent, x, y, r, color, ring) {
    var c = S("circle", { cx: x, cy: y, r: r, fill: color }, parent);
    if (ring) S("circle", { cx: x, cy: y, r: r + 4, fill: "none", stroke: color, "stroke-width": 1.5 }, parent);
    return c;
  }

  /* deterministic PRNG so every render shows the same cloud */
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* a top-view airplane as a point set: {x, y, part} points around (cx, cy) */
  function planePts(cx, cy) {
    var r = rng(42), pts = [], i, s, k, x, y;
    for (i = 0; i < 18; i++) { /* fuselage */
      x = cx - 115 + i * 13 + (r() - 0.5) * 8;
      y = cy + (r() - 0.5) * 9;
      pts.push({ x: x, y: y, part: 0 });
    }
    for (s = -1; s <= 1; s += 2) { /* swept wings: leading edge starts mid-body, sweeps back and out */
      for (k = 0; k < 9; k++) {
        x = cx + 12 - k * 14 + (r() - 0.5) * 8;
        y = cy + s * (8 + k * 8) + (r() - 0.5) * 8;
        pts.push({ x: x, y: y, part: 1 });
      }
    }
    for (s = -1; s <= 1; s += 2) { /* tail fins */
      for (k = 0; k < 3; k++) {
        x = cx - 108 + (r() - 0.5) * 6;
        y = cy + s * (10 + k * 7) + (r() - 0.5) * 5;
        pts.push({ x: x, y: y, part: 2 });
      }
    }
    return pts;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — a cloud has no order ============ */
  step("A point cloud is a SET: the same airplane sampled differently gives points in any order, and grids or sequences impose a fake canonical order. Order-sensitive nets choke (MLP 24.2, LSTM 78.5); symmetric aggregation works - mean 83.8, max pooling 87.1 on ModelNet40 (Fig 5).",
    "Same cloud, shuffled points: only permutation-invariant functions survive.",
    function (g) {
      var els = [], k;
      var pts = planePts(245, 212);
      /* left panel - order 1 */
      els.push(TX(g, 80, 122, "ORDER 1:  p1, p2, p3, ..., pn", { "font-size": 14, "font-weight": 700, fill: C.blue }));
      els.push(S("rect", { x: 80, y: 136, width: 330, height: 152, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      for (k = 0; k < pts.length; k++) DOT(g, pts[k].x, pts[k].y, 2.4, C.blue, false);
      /* shuffle arrow */
      els.push(TX(g, 480, 196, "shuffle", { "font-size": 13, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 428, 212, 532, 212, C.sub, true));
      /* right panel - same points, different order */
      els.push(TX(g, 550, 122, "ORDER 2:  same points, different order", { "font-size": 14, "font-weight": 700, fill: C.blue }));
      els.push(S("rect", { x: 550, y: 136, width: 330, height: 152, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      var shuf = pts.slice(), r2 = rng(7), tmp, j;
      for (k = shuf.length - 1; k > 0; k--) { j = Math.floor(r2() * (k + 1)); tmp = shuf[k]; shuf[k] = shuf[j]; shuf[j] = tmp; }
      for (k = 0; k < shuf.length; k++) DOT(g, shuf[k].x + 470, shuf[k].y, 2.4, C.teal, false);
      els.push(TX(g, 80, 322, "No canonical order exists - any sequence or grid imposes one that the data never promised.", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 352, "Order-sensitive models break:   MLP on the sequence 24.2%,   LSTM 78.5%   (ModelNet40, Fig 5)", { "font-size": 14, fill: C.red }));
      els.push(TX(g, 80, 380, "Order-free functions win:   mean pooling 83.8%,   MAX POOLING 87.1%   (Fig 5)", { "font-size": 14, fill: C.teal }));
      els.push(TX(g, 80, 408, "PointNet: apply one shared MLP per point, then a symmetric function (max) over all points.", { "font-size": 14, fill: C.ink }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.red, label: "MLP on ordered points (ModelNet40)" },
        { x: 660, c: C.teal, label: "PointNet max pool (ModelNet40)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["24.2%", "87.1%"]);
        }
      };
    });

  /* ============ scene 2 — the classification architecture ============ */
  step("Input points go through a T-Net that regresses a 3x3 alignment matrix, then a shared MLP (64,64,64,128,1024) applied point-wise - the same weights everywhere. A second T-Net aligns features (64x64), and max pooling collapses the n points into one 1024-d global feature for the classifier.",
    "T-Net aligns, one shared MLP encodes each point, max pooling gives the global feature.",
    function (g) {
      var els = [], k;
      var boxes = [
        { x: 40, w: 95, t: "input", s: ["n x 3", "raw points"] },
        { x: 175, w: 115, t: "input T-Net", s: ["mini-PointNet", "-> 3x3 matrix"] },
        { x: 330, w: 150, t: "shared MLP", s: ["64,64,64,128,1024", "point-wise"] },
        { x: 520, w: 115, t: "feature T-Net", s: ["mini-PointNet", "-> 64x64 matrix"] },
        { x: 675, w: 95, t: "max pool", s: ["n x 1024", "-> 1024"] },
        { x: 810, w: 110, t: "mlp (512,256,k)", s: ["k class", "scores"] }
      ];
      for (k = 0; k < boxes.length; k++) {
        var b = boxes[k], hot = (k === 2 || k === 4);
        els.push(S("rect", { x: b.x, y: 150, width: b.w, height: 76, rx: 6, fill: hot ? "#12352c" : "#141b23", stroke: hot ? C.teal : C.line, opacity: 0 }, g));
        els.push(TX(g, b.x + b.w / 2, 174, b.t, { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: hot ? C.teal : C.ink }));
        els.push(TX(g, b.x + b.w / 2, 194, b.s[0], { "font-size": 11, "text-anchor": "middle", fill: C.sub }));
        els.push(TX(g, b.x + b.w / 2, 211, b.s[1], { "font-size": 11, "text-anchor": "middle", fill: C.dim }));
        if (k < 5) els.push.apply(els, ARW(g, b.x + b.w + 2, 188, boxes[k + 1].x - 4, 188, C.teal, false));
      }
      els.push(TX(g, 80, 278, "T-Nets are tiny PointNets that regress an alignment matrix; cloud and features get canonicalized.", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 308, "Shared MLP never sees position or index: same weights at every point, any permutation -> same output.", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 338, "Table 5: input T-Net alone 87.9, feature T-Net alone 86.9, both + regularization 89.2 (none: 87.1).", { "font-size": 14, fill: C.dim }));
      els.push(TX(g, 80, 368, "Max pooling is the symmetric set function: max over points of each channel = order-invariant global summary.", { "font-size": 14, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.blue, label: "copies of the MLP (shared per point)" },
        { x: 660, c: C.teal, label: "global feature dims after max pool" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["1", "1024"]);
        }
      };
    });
  /* ============ scene 3 — segmentation: local + global per point ============ */
  step("For segmentation, PointNet keeps the per-point 64-d features, broadcasts the 1024-d global feature back to every point, concatenates (64 + 1024 = n x 1088), and runs another shared MLP for per-point class scores. On the ShapeNet part benchmark this reaches 80.6% mean IoU (Table 2).",
    "Global feature broadcast + per-point feature -> n x 1088 -> per-point labels.",
    function (g) {
      var els = [], k;
      els.push(S("rect", { x: 60, y: 130, width: 210, height: 62, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 165, 154, "global branch", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.blue }));
      els.push(TX(g, 165, 176, "max pool -> 1024", { "font-size": 12, "text-anchor": "middle", fill: C.sub }));
      els.push(S("rect", { x: 330, y: 130, width: 210, height: 62, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 435, 154, "local branch", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal }));
      els.push(TX(g, 435, 176, "per-point features, 64", { "font-size": 12, "text-anchor": "middle", fill: C.sub }));
      els.push.apply(els, ARW(g, 165, 192, 165, 236, C.blue, false));
      els.push.apply(els, ARW(g, 435, 192, 435, 236, C.teal, false));
      els.push(S("rect", { x: 60, y: 240, width: 480, height: 56, rx: 6, fill: "#12352c", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 300, 262, "concat: global 1024 broadcast to every point", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
      els.push(TX(g, 300, 284, "64 + 1024  ->  n x 1088 per point", { "font-size": 12, "text-anchor": "middle", fill: C.sub }));
      els.push.apply(els, ARW(g, 300, 296, 300, 330, C.teal, false));
      els.push(S("rect", { x: 60, y: 334, width: 480, height: 44, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 300, 362, "shared MLP -> per-point scores (m classes)", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
      els.push(TX(g, 610, 122, "predicted part labels per point", { "font-size": 13, fill: C.dim }));
      var pts = planePts(770, 240), pc = [C.blue, C.teal, C.orange], names = ["fuselage", "wings", "tail"], ly = [170, 240, 310];
      for (k = 0; k < pts.length; k++) DOT(g, pts[k].x, pts[k].y, 2.6, pc[pts[k].part], false);
      for (k = 0; k < 3; k++) { DOT(g, 610, ly[k] - 4, 4, pc[k], false); els.push(TX(g, 622, ly[k], names[k], { "font-size": 13, fill: C.sub })); }
      els.push(TX(g, 60, 408, "Same design, no voxels: point-level labels on the raw cloud. Part seg mIoU 80.6 (Table 2), vs 85.1 for hand-crafted pipelines.", { "font-size": 14, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.blue, label: "dims per point after concat" },
        { x: 660, c: C.teal, label: "part-seg mean IoU (Table 2)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["1088", "80.6"]);
        }
      };
    });

  /* ============ scene 4 — Table 5: what each transform adds ============ */
  step("Ablation on ModelNet40 (Table 5): no transforms 87.1; input T-Net 87.9; feature T-Net 86.9; feature T-Net with the orthogonal regularizer 87.4; both T-Nets plus regularization 89.2. Alignment alone is a wash - the full combination is what wins.",
    "Table 5 ablation: neither T-Net helps alone much; both together + reg = 89.2.",
    function (g) {
      var els = [], k;
      var rows = [
        { t: "none (MLP + max pool)", v: 87.1, c: C.red, note: "baseline" },
        { t: "input T-Net (3x3)", v: 87.9, c: C.orange, note: "aligns raw cloud" },
        { t: "feature T-Net (64x64)", v: 86.9, c: C.orange, note: "aligns features only" },
        { t: "feature T-Net + reg.", v: 87.4, c: C.blue, note: "+ orthogonal regularizer" },
        { t: "both + reg. (full)", v: 89.2, c: C.teal, note: "+2.1 over none" }
      ];
      els.push(TX(g, 80, 122, "ModelNet40 test accuracy, transform blocks added one at a time (Table 5):", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      for (k = 0; k < rows.length; k++) {
        var r = rows[k], y = 148 + k * 54;
        els.push(TX(g, 80, y + 16, r.t, { "font-size": 14, fill: C.sub }));
        els.push(S("rect", { x: 340, y: y, width: (r.v - 84) * 38, height: 22, rx: 4, fill: r.c, opacity: 0 }, g));
        els.push(TX(g, 340 + (r.v - 84) * 38 + 10, y + 17, r.v.toFixed(1), { "font-size": 15, "font-weight": 700, fill: r.c }));
        els.push(TX(g, 620, y + 16, r.note, { "font-size": 13, fill: C.dim }));
      }
      els.push(TX(g, 80, 428, "Table 5: the input T-Net alone gives 87.9 (vs 87.1); the feature T-Net alone gives 86.9; both with regularization give 89.2.", { "font-size": 14, fill: C.dim }));
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
        }
      };
    });

  /* ============ scene 5 — headline results ============ */
  step("Headline: 89.2% on ModelNet40 from a single view of 1024 points - on par with 80-view multiview nets. Against MVCNN: 17x fewer parameters (3.5M vs 60.0M) and 141x fewer FLOPs (440M vs 62,057M). And it degrades gracefully: with 50% of points missing, PointNet loses 3.7% while VoxNet falls 86.3 -> 46.0 (Fig 8).",
    "One view, tiny model, robust to missing points: points beat voxels and views.",
    function (g) {
      var els = [], k;
      var rows = [
        { t: "ModelNet40 test: 89.2% overall accuracy - single view, 1024 points (Table 1)", c: C.teal },
        { t: "vs MVCNN: 3.5M vs 60.0M params, 440M vs 62,057M FLOPs - 17x and 141x less (Table 6)", c: C.blue },
        { t: "50% points missing: PointNet drops 3.7%, VoxNet falls 86.3 -> 46.0 (Fig 8)", c: C.orange }
      ];
      els.push(TX(g, 80, 122, "Headline results:", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      for (k = 0; k < rows.length; k++) {
        var y = 150 + k * 58;
        els.push(S("rect", { x: 80, y: y, width: 800, height: 42, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(DOT(g, 104, y + 21, 5, rows[k].c, false));
        els.push(TX(g, 124, y + 27, rows[k].t, { "font-size": 14, fill: C.ink }));
      }
      els.push(TX(g, 80, 352, "Also: 47.71 / 78.62 on the Stanford large 3D shape benchmark (Table 3); AP 24.24 for point-based 3D detection (Table 4).", { "font-size": 14, fill: C.dim }));
      els.push(TX(g, 80, 384, "One shared MLP + max pooling: a 3D network that reads points, not voxels or rendered views.", { "font-size": 15, fill: C.ink }));
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "ModelNet40 acc, 1 view (Table 1)" },
        { x: 480, c: C.blue, label: "fewer params vs MVCNN (Table 6)" },
        { x: 760, c: C.teal, label: "fewer FLOPs vs MVCNN (Table 6)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["89.2%", "17x", "141x"]);
        }
      };
    });

  /* ============ engine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" });
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "PointNet: deep nets that read raw 3D points", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Qi, Su, Mo & Guibas (CVPR 2017): shared MLPs + max pooling learn set functions on unordered points", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      var api = st.build(g);
      return { st: st, g: g, api: api };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var bPrev = document.createElement("button"); bPrev.textContent = "Prev"; bPrev.style.cssText = btnCss;
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause"; bPlay.style.cssText = btnCss;
    var bNext = document.createElement("button"); bNext.textContent = "Next"; bNext.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;line-height:1.4;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);

    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = { idx: 0, t: 1, playing: false, last: 0, raf: 0 };

    function show(i) {
      for (var k = 0; k < scenes.length; k++) scenes[k].g.style.display = k === i ? "" : "none";
      scenes[i].api.update(1);
      footerTx.textContent = scenes[i].st.footer;
      capTx.textContent = scenes[i].st.caption;
      indTx.textContent = "step " + (i + 1) + " / " + scenes.length;
    }
    function goto(i) {
      state.idx = clamp(i, 0, scenes.length - 1);
      state.t = 1; state.playing = false; bPlay.textContent = "Play";
      if (state.raf) { cancelAnimationFrame(state.raf); state.raf = 0; }
      show(state.idx);
    }
    function tick(ts) {
      state.raf = requestAnimationFrame(tick);
      if (!state.last) state.last = ts;
      var dt = Math.min(64, ts - state.last); state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) {
          if (state.idx < scenes.length - 1) { state.idx++; state.t = 0; show(state.idx); }
          else { state.playing = false; bPlay.textContent = "Replay"; state.t = 1; }
        }
        scenes[state.idx].api.update(clamp(state.t, 0, 1));
      }
    }
    function play() {
      state.playing = true; bPlay.textContent = "Pause";
      if (!state.raf) { state.last = 0; state.raf = requestAnimationFrame(tick); }
    }
    bPrev.addEventListener("click", function () { goto(state.idx - 1); });
    bNext.addEventListener("click", function () { goto(state.idx + 1); });
    bPlay.addEventListener("click", function () {
      if (state.playing) { state.playing = false; bPlay.textContent = "Play"; }
      else { if (state.t >= 1) state.t = 0; if (state.idx === scenes.length - 1 && state.t >= 1) state.idx = 0; play(); show(state.idx); }
    });

    if (qStep >= 1 && qStep <= scenes.length) { state.idx = qStep - 1; state.t = 1; }
    show(state.idx);
    var prm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prm && !(qStep >= 1)) { state.t = 0; play(); scenes[state.idx].api.update(0); }

    el._pwaDestroy = function () {
      if (state.raf) cancelAnimationFrame(state.raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();
