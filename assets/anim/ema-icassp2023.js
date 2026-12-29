/* Efficient Multi-Scale Attention Module with Cross-Spatial Learning
 * (Ouyang et al. - ICASSP 2023, arXiv:2305.13563). Groups channels, runs a
 * shared 1x1 path and a 3x3 conv in parallel, and fuses the pooled
 * descriptors into 2D cross-spatial maps - attention with no channel squeeze.
 * All numbers from the paper: Tables 1-4 and Sections 2-3.
 * Animated explainer for the PaperAward site.
 * Usage: <script src="assets/anim/ema-icassp2023.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the squeeze problem ============ */
  step("Channel attention like SE squeezes C channels through a small bottleneck (reduction r) and global pooling flattens space - cheap, but detection and segmentation live on fine spatial detail. EMA refuses to reduce anything: every channel is re-weighted, never compressed.",
    "Squeeze = cheap attention with a detail tax. EMA pays no tax.",
    function (g) {
      var els = [], i;
      els.push(S("rect", { x: 60, y: 118, width: 390, height: 196, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 80, 148, "the squeeze problem", { "font-size": 15, "font-weight": 700, fill: C.red }));
      for (i = 0; i < 8; i++) els.push(S("rect", { x: 80 + i * 14, y: 168, width: 9, height: 34, fill: "#1a2530", stroke: C.red, opacity: 0 }, g));
      els.push.apply(els, ARW(g, 206, 185, 240, 185, C.orange, false));
      for (i = 0; i < 3; i++) els.push(S("rect", { x: 248 + i * 14, y: 180, width: 9, height: 22, fill: "#1a2530", stroke: C.dim, opacity: 0 }, g));
      els.push(TX(g, 80, 222, "C channels", { "font-size": 11.5, fill: C.dim }));
      els.push(TX(g, 248, 222, "C/r", { "font-size": 11.5, fill: C.dim }));
      els.push(TX(g, 80, 250, "- SE/CA shrink channels by a reduction factor", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 80, 274, "- pooling also crushes 2D structure to 1D", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 80, 298, "- fine detail (detection, seg) suffers", { "font-size": 13.5, fill: C.sub }));
      els.push(S("rect", { x: 510, y: 118, width: 390, height: 196, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 530, 148, "EMA: keep every channel", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 530, 180, "- no reduction: attention over all C", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 530, 204, "- groups preserve inter-channel links", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 530, 228, "- plus a 3x3 branch for spatial detail", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 530, 252, "- cross-spatial fusion ties x and y", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 530, 296, "same params as the plain baseline", { "font-size": 13, fill: C.dim }));
      els.push.apply(els, ARW(g, 456, 216, 506, 216, C.orange, false));
      els.push(TX(g, 60, 348, "Dense-prediction tasks (detection, segmentation) need every channel and every pixel,", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 60, 372, "so EMA never squeezes: it re-weights instead of compressing.", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 280, c: C.dim, label: "channels squeezed away" },
        { x: 680, c: C.teal, label: "channels kept by EMA" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["C -> C/r", "C -> C"]);
        }
      };
    });

  /* ============ scene 2 — the grouping trick ============ */
  step("Splitting channels into G groups (32 in the paper) turns a plain feature map into a batch of C/32-channel subsets. A single shared 1x1 conv then sees cross-channel context across the whole batch - interaction without dimension reduction.",
    "Groups + reshape: richer context at zero extra parameters.",
    function (g) {
      var els = [], k;
      els.push(S("rect", { x: 70, y: 150, width: 170, height: 170, rx: 6, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      for (k = 1; k < 4; k++) els.push(S("line", { x1: 70 + k * 42.5, y1: 150, x2: 70 + k * 42.5, y2: 320, stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 155, 344, "X : C x H x W", { "font-size": 13, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 255, 235, 330, 235, C.orange, false));
      els.push(TX(g, 292, 222, "reshape", { "font-size": 12.5, "text-anchor": "middle", fill: C.orange }));
      els.push(S("rect", { x: 336, y: 150, width: 220, height: 170, rx: 6, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      for (k = 1; k < 8; k++) els.push(S("line", { x1: 336, y1: 150 + k * 21.25, x2: 556, y2: 150 + k * 21.25, stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 446, 230, "(B x 32) x (C/32)", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
      els.push(TX(g, 446, 252, "x H x W", { "font-size": 12, "text-anchor": "middle", fill: C.sub }));
      els.push(TX(g, 446, 344, "batch now carries 32 subsets", { "font-size": 13, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 570, 235, 645, 235, C.orange, false));
      els.push(S("rect", { x: 650, y: 175, width: 220, height: 120, rx: 8, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 760, 213, "shared 1x1 conv", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.blue }));
      els.push(TX(g, 760, 240, "one small kernel,", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub }));
      els.push(TX(g, 760, 260, "weights for all groups", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub }));
      els.push(TX(g, 60, 390, "Each 1x1 conv now sees 32x richer context: cross-channel interaction without any reduction.", { "font-size": 13.5, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "channel groups per map (G)" },
        { x: 660, c: C.blue, label: "channels per group" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["32", "C/32"]);
        }
      };
    });

  /* ============ scene 3 — two parallel branches ============ */
  step("Every block runs two branches in parallel: the 1x1 path pools width and height into z-h and z-w, concatenates them, applies one shared 1x1 conv, splits, and sigmoids the halves; the 3x3 branch keeps full local spatial convolution.",
    "One pooled path, one conv path - both feed the same output.",
    function (g) {
      var els = [];
      els.push(TX(g, 60, 106, "1x1 branch - pooled cross-spatial attention", { "font-size": 13.5, "font-weight": 700, fill: C.orange }));
      els.push(S("rect", { x: 60, y: 150, width: 64, height: 54, rx: 6, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 92, 183, "X", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.ink }));
      els.push(S("rect", { x: 170, y: 118, width: 200, height: 44, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 182, 145, "avg-pool width -> z-h", { "font-size": 13, fill: C.sub }));
      els.push(S("rect", { x: 170, y: 250, width: 200, height: 44, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 182, 277, "avg-pool height -> z-w", { "font-size": 13, fill: C.sub }));
      els.push.apply(els, ARW(g, 126, 165, 166, 142, C.sub, false));
      els.push.apply(els, ARW(g, 126, 189, 166, 270, C.sub, false));
      els.push(S("rect", { x: 420, y: 180, width: 190, height: 54, rx: 6, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 515, 203, "shared 1x1 conv", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.blue }));
      els.push(TX(g, 515, 223, "on concat[z-h, z-w]", { "font-size": 12, "text-anchor": "middle", fill: C.sub }));
      els.push.apply(els, ARW(g, 372, 142, 416, 194, C.sub, false));
      els.push.apply(els, ARW(g, 372, 270, 416, 218, C.sub, false));
      els.push(S("rect", { x: 655, y: 180, width: 130, height: 54, rx: 6, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 720, 203, "split + 2", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal }));
      els.push(TX(g, 720, 223, "sigmoids", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub }));
      els.push.apply(els, ARW(g, 612, 207, 651, 207, C.sub, false));
      els.push(TX(g, 852, 214, "Zh x Zw", { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.teal }));
      els.push(TX(g, 852, 238, "weighted pair", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 789, 207, 806, 207, C.sub, false));
      els.push(TX(g, 195, 325, "3x3 branch - full spatial context", { "font-size": 13.5, "font-weight": 700, fill: C.orange }));
      els.push(S("rect", { x: 170, y: 336, width: 260, height: 44, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 182, 363, "single 3x3 conv, full local map", { "font-size": 13, fill: C.sub }));
      els.push.apply(els, ARW(g, 100, 208, 166, 344, C.sub, false));
      els.push(TX(g, 60, 412, "Both branches run in parallel on every block, then re-weight the block output.", { "font-size": 13.5, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.orange, label: "parallel branches per block" },
        { x: 660, c: C.teal, label: "params on YOLOv5s (7.23 -> 7.24M)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["2", "+0.01M"]);
        }
      };
    });

  /* ============ scene 4 — cross-spatial fusion ============ */
  step("Cross-spatial learning: the two pooled descriptors pass through softmax and are multiplied together, growing two 2D maps (one per spatial direction) that sigmoid-weight the feature map. The result is added back residually, so the plain path always survives.",
    "1D descriptors grow 2D maps - channel and spatial cues trade information.",
    function (g) {
      var els = [], r, c;
      els.push(S("rect", { x: 70, y: 140, width: 150, height: 56, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 82, 165, "z-h  (width-pooled)", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 82, 185, "1 x C, from branch 1", { "font-size": 11.5, fill: C.dim }));
      els.push(S("rect", { x: 70, y: 264, width: 150, height: 56, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 82, 289, "z-w  (height-pooled)", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 82, 309, "1 x C, from branch 1", { "font-size": 11.5, fill: C.dim }));
      els.push.apply(els, ARW(g, 224, 168, 320, 196, C.sub, false));
      els.push.apply(els, ARW(g, 224, 292, 320, 226, C.sub, false));
      els.push(TX(g, 250, 210, "softmax", { "font-size": 12, fill: C.orange }));
      els.push(S("rect", { x: 326, y: 178, width: 180, height: 66, rx: 8, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 416, 205, "cross matmul", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.blue }));
      els.push(TX(g, 416, 228, "descriptors talk", { "font-size": 12, "text-anchor": "middle", fill: C.sub }));
      els.push.apply(els, ARW(g, 510, 196, 570, 176, C.sub, false));
      els.push.apply(els, ARW(g, 510, 226, 570, 288, C.sub, false));
      for (r = 0; r < 4; r++) for (c = 0; c < 4; c++) {
        els.push(S("rect", { x: 578 + c * 20, y: 130 + r * 20, width: 20, height: 20, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(S("rect", { x: 578 + c * 20, y: 262 + r * 20, width: 20, height: 20, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      }
      els.push(TX(g, 618, 118, "H x W map", { "font-size": 12.5, "text-anchor": "middle", fill: C.teal }));
      els.push(TX(g, 618, 362, "W x H map", { "font-size": 12.5, "text-anchor": "middle", fill: C.teal }));
      els.push.apply(els, ARW(g, 662, 170, 726, 200, C.sub, false));
      els.push.apply(els, ARW(g, 662, 302, 726, 244, C.sub, false));
      els.push(S("rect", { x: 730, y: 186, width: 170, height: 66, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 815, 213, "sigmoid + re-weight", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.teal }));
      els.push(TX(g, 815, 236, "output = EMA(X) + X", { "font-size": 12, "text-anchor": "middle", fill: C.sub }));
      els.push(TX(g, 60, 402, "Fusion lets the x-descriptor modulate the y-map and vice versa - spatial and channel cues inform each other.", { "font-size": 13.5, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.blue, label: "2D maps grown from 1D descriptors" },
        { x: 660, c: C.teal, label: "residual keeps the plain path" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["2", "+X"]);
        }
      };
    });

  /* ============ scene 5 — CIFAR bar chart ============ */
  step("CIFAR-100 with ResNet50: EMA lifts Top-1 from 77.26 to 80.69 (+3.43), ahead of CBAM (80.62, but 26.24M params) and CA (80.56) at exactly the baseline's 23.71M. Gains hold on ResNet101 and MobileNetV2 too.",
    "+3.43 Top-1 at unchanged parameter count.",
    function (g) {
      var els = [], k;
      var rows = [
        ["Baseline", 0, C.dim], ["ECA", 2.42, C.sub], ["NAM", 2.66, C.sub],
        ["SA", 2.91, C.sub], ["CA", 3.30, C.sub], ["CBAM", 3.36, C.sub], ["EMA", 3.43, C.teal]
      ];
      els.push(TX(g, 60, 122, "CIFAR-100 / ResNet50 - Top-1 gain over baseline (Table 1)", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      for (k = 0; k < rows.length; k++) {
        var y = 146 + k * 36, w = rows[k][1] * 80, teal = rows[k][2] === C.teal;
        els.push(TX(g, 240, y + 16, rows[k][0], { "font-size": 13.5, "text-anchor": "end", fill: teal ? C.ink : C.sub, "font-weight": teal ? 700 : 400 }));
        els.push(S("rect", { x: 255, y: y, width: Math.max(w, 3), height: 22, rx: 3, fill: teal ? C.teal : "#1a2530", stroke: teal ? C.teal : C.line, opacity: 0 }, g));
        els.push(TX(g, 268 + w, y + 16, "+" + rows[k][1].toFixed(2), { "font-size": 13, fill: teal ? C.ink : C.sub, "font-weight": teal ? 800 : 400 }));
      }
      els.push(TX(g, 640, 170, "baseline: 77.26 %", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 640, 206, "CBAM: 26.24M params", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 640, 242, "EMA: 23.71M, same as base", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 640, 278, "also wins on ResNet101 and MobileNetV2", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 60, 404, "Every row is a real number from Table 1 - EMA wins with zero added parameters.", { "font-size": 13, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "% Top-1 with EMA (baseline 77.26)" },
        { x: 700, c: C.orange, label: "pts over every attention variant" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["80.69", "+3.43"]);
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("Detection follows: YOLOv5s on COCO goes 56.0 -> 57.8 mAP for +0.01M params, beating CBAM, SA, CA and ECA. MobileNetV2 gains +2 points of Top-1. One module, every backbone, essentially free.",
    "Drop-in attention: bigger models and detectors alike.",
    function (g) {
      var els = [];
      els.push(S("rect", { x: 60, y: 118, width: 400, height: 152, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 80, 148, "detection - COCO, YOLOv5s", { "font-size": 14.5, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 80, 178, "- mAP 56.0 -> 57.8 (+1.8)", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 80, 202, "- params 7.23M -> 7.24M (+0.01M)", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 80, 226, "- beats CBAM 57.1, SA 56.8, CA 57.5", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 80, 252, "Table 2", { "font-size": 12.5, fill: C.dim }));
      els.push(S("rect", { x: 500, y: 118, width: 400, height: 152, rx: 8, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 520, 148, "classification - MobileNetV2", { "font-size": 14.5, "font-weight": 700, fill: C.blue }));
      els.push(TX(g, 520, 178, "- CIFAR Top-1 72.30 -> 74.32", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 520, 202, "- params 3.50M -> 3.55M", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 520, 226, "- beats SE 73.5, CBAM 73.6, CA 74.3", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 520, 252, "Table 3", { "font-size": 12.5, fill: C.dim }));
      els.push(TX(g, 60, 320, "The takeaway:", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 60, 348, "one attention module, four benchmarks, essentially free: it drops into", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 60, 372, "classifiers and detectors alike and wins at every scale.", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "% CIFAR-100 Top-1" },
        { x: 480, c: C.blue, label: "mAP on COCO (YOLOv5s)" },
        { x: 760, c: C.orange, label: "params for all of it" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["80.69", "57.8", "+0.01M"]);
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
    TX(svg, 40, 54, "Attention that refuses to squeeze channels", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Ouyang et al. (ICASSP 2023): Efficient Multi-Scale Attention with Cross-Spatial Learning (EMA)", { "font-size": 16, fill: C.sub });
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