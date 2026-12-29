/* PSPNet: Pyramid Scene Parsing Network
 * (Zhao, Shi, Qi, Wang, Jia - CVPR 2017).
 * Pools features at four bin sizes {1x1, 2x2, 3x3, 6x6}, fuses multi-scale
 * context, and adds an auxiliary loss - one architecture won the 2016 ADE20K,
 * VOC 2012, and Cityscapes challenges.
 * Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/psp-cvpr2017.js"></script>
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — local pixels vs the whole scene ============ */
  step("Fully convolutional nets classify each pixel from a local window. But scene meaning often lives at scale: a patch of tan texture is only 'carpet' once you see the room around it. PSPNet pools features at four bin sizes so every pixel gets global context.",
    "Local windows miss the scene; pyramid pooling gives every pixel whole-map context.",
    function (g) {
      var els = [], k;
      function sceneMock(x0, y0, w, h, framed) {
        S("rect", { x: x0, y: y0, width: w, height: h * 0.45, fill: "#1d3a5c" }, g);
        S("rect", { x: x0, y: y0 + h * 0.45, width: w, height: h * 0.55, fill: "#232b34" }, g);
        S("rect", { x: x0 + w * 0.3, y: y0 + h * 0.4, width: w * 0.4, height: h * 0.35, fill: "#8a6a4a" }, g);
        S("rect", { x: x0 - 1, y: y0 - 1, width: w + 2, height: h + 2, fill: "none", stroke: C.line }, g);
        if (framed) S("rect", { x: x0 + w * 0.3 - 6, y: y0 + h * 0.4 - 6, width: w * 0.4 + 12, height: h * 0.35 + 12, fill: "none", stroke: C.red, "stroke-dasharray": "5 4" }, g);
      }
      els.push(TX(g, 80, 122, "LOCAL VIEW - one small window:", { "font-size": 15, "font-weight": 700, fill: C.red }));
      els.push(S("rect", { x: 80, y: 136, width: 330, height: 168, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      sceneMock(110, 152, 270, 130, true);
      els.push(TX(g, 110, 318, "tan texture alone -> 'carpet'?", { "font-size": 14, fill: C.red }));
      els.push(TX(g, 550, 122, "GLOBAL VIEW - the whole scene:", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push(S("rect", { x: 550, y: 136, width: 330, height: 168, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      sceneMock(580, 152, 270, 130, false);
      els.push(TX(g, 580, 318, "sky + walls + floor -> 'pool table'", { "font-size": 14, fill: C.teal }));
      els.push(TX(g, 80, 358, "A pixel's label can depend on everything around it; FCN receptive fields are too small to know.", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 390, "PSPNet's fix: average features over the ENTIRE map at bin sizes 1, 2, 3, and 6 - context at every scale.", { "font-size": 14, fill: C.ink }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.red, label: "bins in a purely local view" },
        { x: 660, c: C.teal, label: "bin sizes pooled (context scales)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["1", "1, 2, 3, 6"]);
        }
      };
    });

  /* ============ scene 2 — the architecture ============ */
  step("ResNet-50 (with a dilated conv5_3 at stride 8) extracts features; the pyramid pooling module averages them over 1x1, 2x2, 3x3 and 6x6 bins, bilinear-upsamples each back, concatenates, and fuses with a 1x1 convolution. A final bilinear x8 restores full resolution.",
    "Backbone -> four-scale pooling -> upsample+concat -> 1x1 fusion -> x8 upsampling -> mask.",
    function (g) {
      var els = [], k;
      /* input */
      els.push(S("rect", { x: 60, y: 160, width: 86, height: 66, fill: "#1d3a5c", stroke: C.line }, g));
      els.push(S("rect", { x: 60, y: 192, width: 86, height: 34, fill: "#232b34" }, g));
      els.push(TX(g, 103, 250, "input", { "font-size": 13, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 150, 193, 186, 193, C.teal, false));
      /* backbone */
      els.push(S("rect", { x: 190, y: 150, width: 128, height: 88, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 254, 178, "ResNet-50", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
      els.push(TX(g, 254, 198, "dilated conv5_3", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      els.push(TX(g, 254, 216, "stride 8 features", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 322, 193, 372, 193, C.teal, false));
      /* pyramid pooling: four bin grids */
      var bins = [1, 2, 3, 6], by = [128, 164, 206, 252];
      for (k = 0; k < 4; k++) {
        var n = bins[k], cw = 44 / n, i2, j2;
        S("rect", { x: 376, y: by[k] - 2, width: 44, height: n * cw + 4, fill: "#141b23", stroke: C.line }, g);
        for (i2 = 0; i2 < n; i2++) for (j2 = 0; j2 < n; j2++) {
          S("rect", {
            x: 378 + j2 * cw, y: by[k] + i2 * cw, width: cw - 1, height: cw - 1,
            fill: k === 0 ? C.teal : k === 3 ? C.blue : C.sub, opacity: 0.55
          }, g);
        }
        els.push(TX(g, 432, by[k] + (n * cw) / 2 + 4, n + "x" + n + " bin", { "font-size": 12, fill: C.sub }));
      }
      els.push(TX(g, 376, 316, "pyramid pooling module", { "font-size": 13, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 376, 334, "average pool each bin -> upsample", { "font-size": 12, fill: C.dim }));
      els.push.apply(els, ARW(g, 500, 193, 556, 193, C.teal, false));
      /* fusion */
      els.push(S("rect", { x: 560, y: 150, width: 130, height: 88, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 625, 178, "concat + 1x1", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
      els.push(TX(g, 625, 198, "fuse the four scales", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      els.push(TX(g, 625, 216, "with backbone features", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 694, 193, 744, 193, C.teal, false));
      /* output */
      els.push(S("rect", { x: 748, y: 158, width: 110, height: 72, rx: 6, fill: "#12352c", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 803, 186, "bilinear x8", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
      els.push(TX(g, 803, 206, "segmentation", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      els.push(TX(g, 803, 222, "mask", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      /* aux branch */
      els.push.apply(els, ARW(g, 254, 242, 254, 330, C.orange, true));
      els.push(S("rect", { x: 170, y: 334, width: 168, height: 40, rx: 6, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 254, 352, "aux classifier (deep sup.)", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.orange }));
      els.push(TX(g, 254, 368, "weighted 0.4 at train time", { "font-size": 11, "text-anchor": "middle", fill: C.dim }));
      els.push(TX(g, 80, 404, "Every scale contributes one global summary per channel; the 1x1 convolution decides how much each adds to each pixel.", { "font-size": 14, fill: C.ink }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.blue, label: "context scales fused (bins)" },
        { x: 660, c: C.teal, label: "resolution restored by bilinear up" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["4", "8x"]);
        }
      };
    });
  /* ============ scene 3 — deep supervision ============ */
  step("A very deep ResNet is hard to optimize. An auxiliary classifier tapped after res4b22 adds a second loss, L = L_main + 0.4 * L_aux. Sweeping alpha (Table 2), 0.4 wins: 37.23 vs 35.82 mIoU on ADE20K with no aux at all.",
    "Deep supervision: alpha = 0.4 on the auxiliary loss is the sweet spot (Table 2).",
    function (g) {
      var els = [], k;
      var blocks = ["res2", "res3", "res4 (tap: res4b22)", "res5"], bx = 100;
      for (k = 0; k < 4; k++) {
        var hot = (k === 2);
        els.push(S("rect", { x: bx + k * 170, y: 150, width: 140, height: 54, rx: 6, fill: hot ? "#3a2c14" : "#141b23", stroke: hot ? C.orange : C.line, opacity: 0 }, g));
        els.push(TX(g, bx + k * 170 + 70, 182, blocks[k], { "font-size": 13, "font-weight": hot ? 700 : 500, "text-anchor": "middle", fill: hot ? C.orange : C.sub }));
        if (k < 3) els.push.apply(els, ARW(g, bx + k * 170 + 142, 177, bx + k * 170 + 166, 177, C.teal, false));
      }
      els.push.apply(els, ARW(g, 440, 208, 440, 268, C.orange, true));
      els.push(S("rect", { x: 356, y: 272, width: 168, height: 42, rx: 6, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 440, 298, "aux classifier + loss", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.orange }));
      els.push(TX(g, 80, 352, "L = L_main + alpha * L_aux ,   alpha = 0.4", { "font-size": 16, "font-family": "ui-monospace,monospace", fill: C.ink }));
      els.push(TX(g, 80, 386, "Table 2: alpha 0.3 -> 37.01, 0.4 -> 37.23, 0.6 -> 37.09, 0.9 -> 36.99; no aux -> 35.82 (mIoU).", { "font-size": 14, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.orange, label: "aux weight alpha (best)" },
        { x: 660, c: C.teal, label: "mIoU gained by auxiliary loss" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["0.4", "+1.41"]);
        }
      };
    });

  /* ============ scene 4 — ADE20K build-up (Table 4) ============ */
  step("On ADE20K validation, every piece stacks up (Table 4): ResNet-50 baseline 34.28, data augmentation 35.82, auxiliary loss 37.23, and the pyramid module alone adds +4.45 to reach 41.68. A 269-layer multi-scale run tops out at 44.94.",
    "ADE20K val mIoU: 34.28 baseline -> 41.68 with PSP -> 44.94 (269 layers + multi-scale).",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "ADE20K validation mIoU (Table 4):", { "font-size": 15, fill: C.sub }));
      var rows = [
        ["ResNet-50 baseline", 34.28, C.red, "plain FCN-style pipeline"],
        ["+ data augmentation", 35.82, C.orange, "scales, flips, blur"],
        ["+ deep supervision", 37.23, C.orange, "alpha = 0.4 aux branch"],
        ["+ pyramid pooling", 41.68, C.teal, "PSPNet-50: +4.45 from PPM"],
        ["ResNet-269 + multi-scale", 44.94, C.blue, "depth + test-time averaging"]
      ];
      for (k = 0; k < 5; k++) {
        var y = 140 + k * 56, val = rows[k][1], hot = (k === 3);
        els.push(TX(g, 80, y, rows[k][0], { "font-size": 14, "font-weight": hot ? 800 : 600, fill: hot ? C.ink : C.sub }));
        els.push(S("rect", { x: 80, y: y + 8, width: (val - 32) * 17, height: 22, rx: 4, fill: rows[k][2], opacity: 0 }, g));
        els.push(TX(g, 92 + (val - 32) * 17, y + 25, val.toFixed(2), { "font-size": 14, "font-weight": 800, fill: rows[k][2] }));
        els.push(TX(g, 560, y + 25, rows[k][3], { "font-size": 12, fill: C.dim }));
      }
      els.push(TX(g, 80, 416, "The pyramid module is the single biggest jump: +7.40 over the baseline, +4.45 over its own ablated stack.", { "font-size": 14, fill: C.ink }));
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
        }
      };
    });

  /* ============ scene 5 — headline: three challenges won ============ */
  step("One architecture won the 2016 ADE20K, VOC 2012, and Cityscapes challenges: 57.21 on the ADE20K challenge test (1st, Table 5), 85.4 mIoU on VOC 2012 test (Table 6), 80.2 on Cityscapes (Table 7).",
    "PSPNet: 1st on ADE20K 2016, best on VOC 2012 and Cityscapes - context aggregation wins.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "2016 challenge results:", { "font-size": 15, fill: C.sub }));
      var rows = [
        ["ADE20K challenge test: ensemble 57.21 - 1st place (Table 5)", C.teal],
        ["VOC 2012 test: 85.4 mIoU vs DeepLab 79.7, FCN 77.2 (Table 6)", C.blue],
        ["Cityscapes test: 80.2 mIoU vs LRR 69.7, DeepLab 70.4 (Table 7)", C.teal]
      ];
      for (k = 0; k < 3; k++) {
        var y = 156 + k * 62;
        els.push(S("rect", { x: 80, y: y - 22, width: 700, height: 40, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, 100, y + 4, rows[k][0], { "font-size": 15, "font-weight": 600, fill: C.ink }));
        els.push(DOT(g, 88, y - 2, 5, rows[k][1], false));
      }
      els.push(TX(g, 80, 350, "FCN (2015) and SegNet (2015) trail badly on ADE20K test: 44.80 and 40.79 (Table 5).", { "font-size": 14, fill: C.dim }));
      els.push(TX(g, 80, 382, "Same pyramid pooling module, same training recipe - reported on three benchmarks.", { "font-size": 14, fill: C.ink }));
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "ADE20K challenge: 1st place" },
        { x: 480, c: C.blue, label: "VOC 2012 test mIoU" },
        { x: 760, c: C.teal, label: "Cityscapes test mIoU" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["57.21", "85.4", "80.2"]);
        }
      };
    });

  /* ============ engine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "PSPNet: pool the whole scene, parse every pixel", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhao, Shi, Qi, Wang & Jia (CVPR 2017): pool features at four scales, parse every pixel", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      return { g: g, build: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0b0e12;border-top:1px solid " + C.line + ";";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var prevB = document.createElement("button"); prevB.textContent = "Prev"; prevB.style.cssText = btnCss;
    var playB = document.createElement("button"); playB.textContent = "Pause"; playB.style.cssText = btnCss;
    var nextB = document.createElement("button"); nextB.textContent = "Next"; nextB.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);

    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = {
      idx: isFinite(qStep) ? clamp(qStep - 1, 0, scenes.length - 1) : 0,
      t: 1,
      playing: false,
      last: 0,
      raf: 0
    };
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq && mq.matches && !isFinite(qStep)) { state.t = 1; state.playing = false; }
    else if (!isFinite(qStep)) state.playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.style.display = (i === state.idx) ? "" : "none";
      scenes[state.idx].build.update(clamp(state.t, 0, 1));
      footerTx.textContent = STEPS[state.idx].footer;
      capTx.textContent = STEPS[state.idx].caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      playB.textContent = state.playing ? "Pause" : "Play";
    }

    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last;
      state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }

    prevB.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    nextB.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    playB.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };

    state.raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(state.raf);
      root.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();
