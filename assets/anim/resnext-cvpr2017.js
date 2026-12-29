/* resnext-cvpr2017 — animated explainer: Aggregated Residual Transformations (ResNeXt)
 * (Saining Xie, Ross Girshick, Piotr Dollar, Zhuowen Tu, Kaiming He — CVPR 2017). PaperAward site.
 * Vanilla JS + inline SVG, no libraries. Same engine/style as assets/anim/ddim-iclr2021.js.
 * Usage: <script src="assets/anim/resnext-cvpr2017.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function sub(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* card helper: rounded rect outline */
  function card(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "none", stroke: color, "stroke-width": 1.5, opacity: 0.9 }, g);
  }

  /* animate a path drawing itself via stroke-dash */
  function drawPath(p, t) {
    var len = p.getTotalLength ? p.getTotalLength() : 600;
    p.setAttribute("stroke-dasharray", len);
    p.setAttribute("stroke-dashoffset", len * (1 - clamp(t, 0, 1)));
  }

  /* ================= Scene 1 — split one path into C paths ================= */
  step("Step 1: a ResNet block has one path of width 64. A ResNeXt block keeps the SAME input, output, #filters and FLOPs, but splits the transformation into C parallel paths of width d - the template C x d. With C=32, d=4 the block below has 32 skinny bottleneck paths instead of one fat one.",
    "Fig. 1: ResNet block (left) vs ResNeXt block (right) - C x d = 32 x 4-d paths, same complexity",
    function (g) {
      TX(g, 40, 124, "Cardinality: split the transformation into C parallel paths", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* left: plain ResNet block */
      TX(g, 60, 152, "ResNet block (1 x 64d)", { "font-size": 16, "font-weight": 700, fill: C.grey });
      var labels = ["256, 1x1, 64", "64, 3x3, 64", "64, 1x1, 256"];
      var ly = [];
      for (var i = 0; i < 3; i++) {
        var y = 190 + i * 62;
        ly.push(y);
        S("rect", { x: 110, y: y, width: 168, height: 42, rx: 7, fill: "none", stroke: C.grey, "stroke-width": 1.5 }, g);
        TX(g, 122, y + 26, labels[i], { "font-size": 14, fill: C.sub });
        if (i < 2) S("line", { x1: 194, y1: y + 42, x2: 194, y2: y + 62, stroke: C.dim, "stroke-width": 1.5 }, g);
      }
      S("circle", { cx: 194, cy: ly[2] + 62, r: 16, fill: "none", stroke: C.grey, "stroke-width": 1.5 }, g);
      TX(g, 188, ly[2] + 68, "+", { "font-size": 17, "font-weight": 800, fill: C.ink });
      S("line", { x1: 194, y1: 162, x2: 194, y2: 190, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("path", { d: "M 194 164 C 296 164, 296 " + (ly[2] + 62) + ", 212 " + (ly[2] + 62), fill: "none", stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, 204, 184, "256-d in", { "font-size": 13, fill: C.dim });
      TX(g, 218, ly[2] + 80, "256-d out", { "font-size": 13, fill: C.dim });
      /* right: ResNeXt block, 3 solid columns + dashed x32 column */
      TX(g, 450, 152, "ResNeXt block (32 x 4d)", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var cols = [450, 570, 690], cw = 104;
      var colEls = [];
      for (var c = 0; c < 3; c++) {
        var cg = S("g", { opacity: c === 0 ? 1 : 0 }, g);
        var cl = ["256,1x1,4", "4,3x3,4", "4,1x1,256"];
        for (var j = 0; j < 3; j++) {
          var yy = 190 + j * 62;
          S("rect", { x: cols[c], y: yy, width: cw, height: 42, rx: 7, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, cg);
          TX(cg, cols[c] + 10, yy + 26, cl[j], { "font-size": 14, fill: C.ink });
          if (j < 2) S("line", { x1: cols[c] + cw / 2, y1: yy + 42, x2: cols[c] + cw / 2, y2: yy + 62, stroke: C.teal, "stroke-width": 1.3 }, cg);
        }
        colEls.push(cg);
      }
      var dx = S("g", {}, g);
      S("rect", { x: 810, y: 190, width: 80, height: 164, rx: 7, fill: "none", stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "6 5" }, dx);
      TX(dx, 838, 258, "...", { "font-size": 24, "font-weight": 800, fill: C.dim });
      TX(dx, 818, 290, "x32", { "font-size": 15, "font-weight": 700, fill: C.dim });
      var sum1 = S("circle", { cx: 670, cy: 396, r: 14, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 665, 401, "+", { "font-size": 15, "font-weight": 800, fill: C.ink });
      var sum2 = S("circle", { cx: 670, cy: 434, r: 14, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 665, 439, "+", { "font-size": 15, "font-weight": 800, fill: C.ink });
      S("line", { x1: 670, y1: 354, x2: 670, y2: 382, stroke: C.teal, "stroke-width": 1.3 }, g);
      var centers = [502, 622, 742, 850];
      for (var c2 = 0; c2 < 4; c2++) {
        S("line", { x1: centers[c2], y1: 354, x2: centers[c2], y2: 366, stroke: c2 < 3 ? C.teal : C.dim, "stroke-width": 1.3 }, g);
        S("line", { x1: centers[c2], y1: 366, x2: 666, y2: 390, stroke: c2 < 3 ? C.teal : C.dim, "stroke-width": 1.3 }, g);
      }
      TX(g, 694, 438, "256-d out", { "font-size": 13, fill: C.dim });
      var note = S("g", { opacity: 0 }, g);
      card(note, 60, 448, 800, 40, C.line);
      TX(note, 80, 474, "C = cardinality (# paths), d = width per path - same FLOPs, only the split changes.", { "font-size": 15, "font-weight": 700, fill: C.ink });
      return { update: function (t) {
        colEls[1].setAttribute("opacity", sub(t, 0.25, 0.4));
        colEls[2].setAttribute("opacity", sub(t, 0.35, 0.5));
        note.setAttribute("opacity", sub(t, 0.6, 0.8));
      } };
    });

  /* ================= Scene 2 — the grouped-conv trick ================= */
  step("Step 2: the 32 skinny bottlenecks are not expensive to implement. Each path's last 1x1 conv outputs 4 dims, and concatenating them gives 128 dims - exactly what ONE 128-d 3x3 convolution with groups=32 computes. A grouped convolution IS the multi-path block, in one fast kernel.",
    "Fig. 3: (a) 32 bottlenecks + concat, (b) explicit concat, (c) the equivalent single grouped 3x3 conv",
    function (g) {
      TX(g, 40, 124, "One grouped convolution computes all 32 paths", { "font-size": 20, "font-weight": 800, fill: C.ink });
      function stack(x, w, title, color, rows, tcol) {
        TX(g, x, 164, title, { "font-size": 15, "font-weight": 700, fill: color });
        var y = 178;
        for (var i = 0; i < rows.length; i++) {
          S("rect", { x: x, y: y, width: w, height: rows[i].h || 40, rx: 7, fill: "none", stroke: color, "stroke-width": 1.5 }, g);
          var lines = rows[i].t.split("\n");
          for (var l = 0; l < lines.length; l++) {
            TX(g, x + 12, y + 24 + l * 18, lines[l], { "font-size": 13, fill: tcol || C.sub });
          }
          y += (rows[i].h || 40) + 20;
        }
        return y;
      }
      stack(70, 230, "(a) 32 bottleneck paths", C.teal, [
        { t: "256, 1x1, 4  (x32)" },
        { t: "4, 3x3, 4    (x32)" },
        { t: "4, 1x1, 256  (x32)" },
        { t: "sum + add", h: 34 }
      ]);
      stack(380, 230, "(b) concat = one 128-d", C.orange, [
        { t: "256, 1x1, 4  (x32)" },
        { t: "4, 3x3, 4    (x32)" },
        { t: "concat: 32 x 4 = 128", h: 34 },
        { t: "128, 1x1, 256" }
      ]);
      stack(690, 220, "(c) equivalent single conv", C.blue, [
        { t: "256, 1x1, 128" },
        { t: "128, 3x3, 128\ngroup = 32", h: 58 },
        { t: "128, 1x1, 256" }
      ], C.ink);
      var eq1 = TX(g, 316, 260, "=\n", { "font-size": 26, "font-weight": 800, fill: C.dim, opacity: 0 });
      eq1.textContent = "=";
      var eq2 = TX(g, 626, 260, "=", { "font-size": 26, "font-weight": 800, fill: C.dim });
      eq2.setAttribute("opacity", 0);
      var note = TX(g, 70, 448, "32 paths x 4 dims = 128 groups x 4 dims - identical math, identical cost.", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var note2 = TX(g, 70, 474, "This is why grouped convolutions made ResNeXt practical: no extra hyperparameter beyond C.", { "font-size": 15, fill: C.sub });
      note.setAttribute("opacity", 0);
      note2.setAttribute("opacity", 0);
      return { update: function (t) {
        eq1.setAttribute("opacity", sub(t, 0.3, 0.45));
        eq2.setAttribute("opacity", sub(t, 0.45, 0.6));
        note.setAttribute("opacity", sub(t, 0.65, 0.85));
        note2.setAttribute("opacity", sub(t, 0.75, 0.95));
      } };
    });

  /* ================= Scene 3 — cardinality sweep (Table 3) ================= */
  step("Step 3: at preserved complexity, more cardinality is consistently better. On ImageNet, ResNet-50 improves from 23.9% (1x64d) to 22.2% (32x4d) - a 1.7-point gain - with about 25M parameters and 4.1-4.2e9 FLOPs (Table 1). ResNet-101 gets the same treatment: 22.0% down to 21.2%.",
    "Table 3: ImageNet-1K single-crop top-1 error (%), template C x d, complexity preserved",
    function (g) {
      TX(g, 40, 124, "Same parameters, same FLOPs - only the template changes", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var base = 412, scale = 185 / 24;
      var data = [
        { v: 23.9, l1: "1 x 64d", l2: "ResNet-50", c: C.grey },
        { v: 23.0, l1: "2 x 40d", l2: "ResNeXt-50", c: C.teal },
        { v: 22.6, l1: "4 x 24d", l2: "ResNeXt-50", c: C.teal },
        { v: 22.3, l1: "8 x 14d", l2: "ResNeXt-50", c: C.teal },
        { v: 22.2, l1: "32 x 4d", l2: "ResNeXt-50", c: C.teal }
      ];
      S("line", { x1: 110, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var bw = 84, cw = 150, x0 = 140;
      var bars = [];
      for (var i = 0; i < data.length; i++) {
        var bx = x0 + i * cw;
        var r = S("rect", { x: bx, y: base, width: bw, height: 0, rx: 5, fill: data[i].c, opacity: 0.95 }, g);
        var vt = TX(g, bx + 8, base - 8, "", { "font-size": 16, "font-weight": 800, fill: C.ink });
        TX(g, bx, base + 24, data[i].l1, { "font-size": 14, fill: C.sub });
        TX(g, bx, base + 44, data[i].l2, { "font-size": 13, fill: C.dim });
        bars.push({ r: r, vt: vt, d: data[i], bx: bx });
      }
      var same = TX(g, 140, 158, "", { "font-size": 16, "font-weight": 700, fill: C.orange });
      var gain = TX(g, 140, 184, "", { "font-size": 15, fill: C.sub });
      var n101 = TX(g, 140, 486, "", { "font-size": 15, fill: C.sub });
      return { update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var p = sub(t, 0.05 + i * 0.09, 0.28 + i * 0.09);
          var h = bars[i].d.v * scale * p;
          bars[i].r.setAttribute("height", h);
          bars[i].r.setAttribute("y", base - h);
          bars[i].vt.setAttribute("y", base - h + 20);
          bars[i].vt.textContent = p > 0.5 ? bars[i].d.v.toFixed(1) : "";
        }
        same.textContent = sub(t, 0.55, 0.7) > 0 ? "~25M params, ~4.1-4.2e9 FLOPs - about the same for every bar" : "";
        gain.textContent = sub(t, 0.65, 0.8) > 0 ? "23.9% -> 22.2%: the gain comes only from C, the split" : "";
        n101.textContent = sub(t, 0.8, 0.95) > 0 ? "ResNet-101 behaves the same way: 22.0% (1x64d) -> 21.2% (32x4d)" : "";
      } };
    });

  /* ================= Scene 4 — 2x FLOPs: deeper vs wider vs more cardinal ================= */
  step("Step 4: spend 2x the FLOPs and the three classic scaling directions compete. Deeper: ResNet-200 reaches 21.7%. Wider: 1x100d reaches 21.3%. Higher cardinality wins: ResNeXt-101 2x64d hits 20.7%, and 64x4d reaches 20.4% - better than both deeper and wider.",
    "Table 4: ImageNet-1K single-crop top-1 / top-5 error (%) at 1x and 2x FLOPs (ResNet-101 1x64d: 22.0 / 6.0)",
    function (g) {
      TX(g, 40, 124, "At 2x cost, cardinality beats depth and width", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var base = 420, scale = 220 / 22.5;
      /* dashed 1x baseline at 22.0 */
      var yb = base - 22.0 * scale;
      S("line", { x1: 120, y1: yb, x2: 880, y2: yb, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "7 6" }, g);
      var bl = TX(g, 128, yb - 8, "ResNet-101 (1x, 22.0%)", { "font-size": 13, fill: C.dim });
      var data = [
        { v: 21.7, l1: "deeper", l2: "ResNet-200", c: C.grey },
        { v: 21.3, l1: "wider", l2: "1 x 100d", c: C.grey },
        { v: 20.7, l1: "2 x 64d", l2: "ResNeXt-101", c: C.teal },
        { v: 20.4, l1: "64 x 4d", l2: "ResNeXt-101", c: C.teal }
      ];
      S("line", { x1: 120, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var bw = 92, cw = 190, x0 = 150;
      var bars = [];
      for (var i = 0; i < data.length; i++) {
        var bx = x0 + i * cw;
        var r = S("rect", { x: bx, y: base, width: bw, height: 0, rx: 5, fill: data[i].c, opacity: 0.95 }, g);
        var vt = TX(g, bx + 10, base - 8, "", { "font-size": 16, "font-weight": 800, fill: C.ink });
        TX(g, bx, base + 24, data[i].l1, { "font-size": 14, fill: C.sub });
        TX(g, bx, base + 44, data[i].l2, { "font-size": 13, fill: C.dim });
        bars.push({ r: r, vt: vt, d: data[i], bx: bx });
      }
      var t5 = TX(g, 150, 488, "", { "font-size": 15, fill: C.sub });
      return { update: function (t) {
        bl.setAttribute("opacity", sub(t, 0.05, 0.2));
        for (var i = 0; i < bars.length; i++) {
          var p = sub(t, 0.1 + i * 0.1, 0.32 + i * 0.1);
          var h = bars[i].d.v * scale * p;
          bars[i].r.setAttribute("height", h);
          bars[i].r.setAttribute("y", base - h);
          bars[i].vt.setAttribute("y", base - h + 20);
          bars[i].vt.textContent = p > 0.5 ? bars[i].d.v.toFixed(1) : "";
        }
        t5.textContent = sub(t, 0.75, 0.95) > 0 ? "64 x 4d also wins top-5: 5.3% vs 6.0% at 1x - every bar under the dashed 1x line" : "";
      } };
    });

  /* ================= Scene 5 — CIFAR: better with FEWER parameters ================= */
  step("Step 5: the same story holds off ImageNet. On CIFAR-10, ResNeXt-29 with 8x64d gets 3.65% test error with 34.4M parameters - beating Wide ResNet's 4.17% while using 2M FEWER parameters (36.5M). Pushing to 16x64d reaches 3.58%, and CIFAR-100 improves from 20.50% to 17.31%.",
    "Table 7: CIFAR test error (%), average of 10 runs; params in millions",
    function (g) {
      TX(g, 40, 124, "Cardinality helps transfer tasks - with fewer parameters", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var base = 388, scale = 170 / 4.5;
      var data = [
        { v: 4.17, l1: "Wide ResNet", l2: "36.5M params", c: C.grey },
        { v: 3.65, l1: "ResNeXt-29", l2: "8 x 64d, 34.4M", c: C.teal },
        { v: 3.58, l1: "ResNeXt-29", l2: "16 x 64d, 68.1M", c: C.teal }
      ];
      S("line", { x1: 140, y1: base, x2: 840, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var bw = 100, cw = 240, x0 = 180;
      var bars = [];
      for (var i = 0; i < data.length; i++) {
        var bx = x0 + i * cw;
        var r = S("rect", { x: bx, y: base, width: bw, height: 0, rx: 5, fill: data[i].c, opacity: 0.95 }, g);
        var vt = TX(g, bx + 14, base - 8, "", { "font-size": 16, "font-weight": 800, fill: C.ink });
        TX(g, bx, base + 24, data[i].l1, { "font-size": 14, fill: C.sub });
        TX(g, bx, base + 44, data[i].l2, { "font-size": 13, fill: C.dim });
        bars.push({ r: r, vt: vt, d: data[i], bx: bx });
      }
      var punch = TX(g, 180, 462, "", { "font-size": 17, "font-weight": 800, fill: C.ink });
      var punch2 = TX(g, 180, 486, "", { "font-size": 15, fill: C.sub });
      return { update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var p = sub(t, 0.08 + i * 0.14, 0.32 + i * 0.14);
          var h = bars[i].d.v * scale * p;
          bars[i].r.setAttribute("height", h);
          bars[i].r.setAttribute("y", base - h);
          bars[i].vt.setAttribute("y", base - h + 20);
          bars[i].vt.textContent = p > 0.5 ? bars[i].d.v.toFixed(2) : "";
        }
        punch.textContent = sub(t, 0.7, 0.88) > 0 ? "3.65% vs 4.17% - with 34.4M params vs 36.5M" : "";
        punch2.textContent = sub(t, 0.8, 1) > 0 ? "Cardinality is a cheaper axis than width" : "";
      } };
    });

  /* ================= Scene 6 — headline: ImageNet SOTA ================= */
  step("Step 6: the aggregated transformation wins on the big stage. ResNeXt-101 (64x4d) reaches 19.1% top-1 and 4.4% top-5 on ImageNet validation with single-scale, single-crop testing - second place in the ILSVRC 2016 classification competition - beating Inception-ResNet-v2's 19.9% while being simpler.",
    "Table 5: ImageNet-1K validation error (%), single model; ILSVRC 2016 result from the paper",
    function (g) {
      TX(g, 40, 124, "State of the art: 19.1% top-1, single model, single crop", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var big = TX(g, 70, 240, "", { "font-size": 52, "font-weight": 800, fill: C.teal });
      var big2 = TX(g, 70, 278, "", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var big3 = TX(g, 70, 306, "", { "font-size": 15, fill: C.sub });
      var big4 = TX(g, 70, 332, "", { "font-size": 15, fill: C.sub });
      /* right: 320/299 comparison bars */
      var base = 430, scale = 200 / 21;
      var data = [
        { v: 20.0, l: "Inception-v4", c: C.grey },
        { v: 19.9, l: "Incep.-ResNet-v2", c: C.grey },
        { v: 19.1, l: "ResNeXt-101 64x4d", c: C.teal }
      ];
      S("line", { x1: 520, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [];
      for (var i = 0; i < data.length; i++) {
        var bx = 540 + i * 130;
        var r = S("rect", { x: bx, y: base, width: 84, height: 0, rx: 5, fill: data[i].c, opacity: 0.95 }, g);
        var vt = TX(g, bx + 12, base - 8, "", { "font-size": 15, "font-weight": 800, fill: C.ink });
        TX(g, bx, base + 24, data[i].l, { "font-size": 13, fill: C.sub });
        bars.push({ r: r, vt: vt, d: data[i], bx: bx });
      }
      TX(g, 520, 160, "top-1 error at 320/299 inputs (%)", { "font-size": 14, fill: C.dim });
      var note = TX(g, 70, 470, "", { "font-size": 15, fill: C.sub });
      return { update: function (t) {
        big.textContent = sub(t, 0.1, 0.3) > 0 ? "19.1%" : "";
        big2.textContent = sub(t, 0.2, 0.4) > 0 ? "top-1, ImageNet validation" : "";
        big3.textContent = sub(t, 0.3, 0.5) > 0 ? "top-5: 4.4% - ResNeXt-101, 64 x 4d" : "";
        big4.textContent = sub(t, 0.4, 0.6) > 0 ? "single model, single scale, single crop" : "";
        for (var i = 0; i < bars.length; i++) {
          var p = sub(t, 0.3 + i * 0.12, 0.52 + i * 0.12);
          var h = bars[i].d.v * scale * p;
          bars[i].r.setAttribute("height", h);
          bars[i].r.setAttribute("y", base - h);
          bars[i].vt.setAttribute("y", base - h + 20);
          bars[i].vt.textContent = p > 0.5 ? bars[i].d.v.toFixed(1) : "";
        }
        note.textContent = sub(t, 0.75, 0.95) > 0 ? "At 224x224 with 2x FLOPs: 20.4% top-1 / 5.3% top-5 - 2nd place, ILSVRC 2016" : "";
      } };
    });

  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Aggregated Residual Transformations (ResNeXt)", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Xie, Girshick, Dollar, Tu, He - CVPR 2017 - a third dimension: cardinality, beside depth and width", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

    /* state */
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.title = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();