/* mixed-precision-training-iclr2018.js — animation for "Mixed Precision Training" —
   Narang, Diamos, Elsen, Micikevicius, Alben, Garcia, Ginsburg, Houston, Kuchaiev,
   Venkatesh, Wu — ICLR 2018
   5 scenes: FP16 minefield -> Fig.1 iteration -> loss scaling histogram -> results
   -> headline. Engine from perceptual-losses-eccv2016.js */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }

  /* ================= Scene 1 — the FP16 minefield ================= */
  step("Step 1: Why FP16? Weights, activations and gradients stored in FP32 eat GPU memory and bandwidth. FP16 halves storage and recent GPUs compute it 2x-8x faster — but its 5-bit exponent spans only [-14, 15]: values below 2^-24 flush to zero and anything above 65,504 overflows.",
    "FP16: half the memory, 2-8x the speed — but a tiny exponent range",
    function (g) {
      TX(g, 40, 124, "Why FP16? Memory and speed — if you can survive the exponent range", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* left: FP32 vs FP16 storage bars */
      S("rect", { x: 46, y: 150, width: 380, height: 300, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 62, 180, "Storage per value", { "font-size": 14.5, "font-weight": 700, fill: C.sub });
      var rows = [["weights", 4], ["activations", 4], ["gradients", 4]];
      var bars32 = [], bars16 = [];
      for (var i = 0; i < 3; i++) {
        var by = 205 + i * 52;
        TX(g, 62, by + 15, rows[i][0], { "font-size": 13, fill: C.sub });
        bars32.push(S("rect", { x: 170, y: by, width: 168, height: 20, rx: 4, fill: C.blue, opacity: 0.75 }, g));
        bars16.push(S("rect", { x: 170, y: by + 22, width: 84, height: 20, rx: 4, fill: C.teal, opacity: 0.85 }, g));
      }
      TX(g, 346, 222, "4 B", { "font-size": 12.5, fill: C.blue });
      var t16 = TX(g, 262, 378, "2 B  FP16", { "font-size": 12.5, fill: C.teal });
      TX(g, 62, 428, "memory roughly halves · FP16 math 2x-8x faster", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      /* right: the minefield */
      S("rect", { x: 452, y: 150, width: 462, height: 300, rx: 10, fill: "none", stroke: C.red, "stroke-width": 1.5 }, g);
      TX(g, 468, 180, "The FP16 number line (5 exponent bits, 10 mantissa)", { "font-size": 14.5, "font-weight": 700, fill: C.red });
      /* number line */
      S("line", { x1: 480, y1: 300, x2: 890, y2: 300, stroke: C.dim, "stroke-width": 2 }, g);
      arrowHead(894, 300, "r", C.dim, g);
      var mine = [
        [560, "0 below 2^-24", C.red],
        [700, "representable", C.teal],
        [852, "overflow > 65,504", C.red]
      ];
      for (var m = 0; m < mine.length; m++) {
        S("line", { x1: mine[m][0], y1: 288, x2: mine[m][0], y2: 312, stroke: mine[m][2], "stroke-width": 2 }, g);
        var anch = m === 0 ? "middle" : m === 2 ? "end" : "middle";
        TX(g, mine[m][0], m === 1 ? 334 : 276, mine[m][1], { "font-size": 13, fill: mine[m][2], "text-anchor": anch });
      }
      TX(g, 700, 262, "exponent range [-14, 15]", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 700, 240, "2^-24 = smallest positive", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var warn = TX(g, 468, 372, "Fig. 2b: ~5% of weight gradients sit below 2^-24", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
      TX(g, 468, 398, "Fig. 3: SSD activation gradients reach down to 2^-34", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
      TX(g, 468, 428, "naive FP16 training diverges — three fixes needed", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      return {
        update: function (t) {
          var p = 0.55 + 0.45 * ease(clamp(t * 1.6, 0, 1));
          for (var i = 0; i < 3; i++) bars16[i].setAttribute("width", String(84 * p));
          warn.setAttribute("opacity", String(0.5 + 0.5 * Math.sin(t * 14)));
        }
      };
    });

  /* ================= Scene 2 — Fig. 1 iteration ================= */
  step("Step 2: One iteration (Fig. 1). Master weights (FP32) convert to FP16; forward and backward run in FP16 with the loss scaled by s; gradients are unscaled, checked for overflow, and the FP32 weight update writes back to the master copy — which is why an 80%-accuracy collapse disappears.",
    "Fig. 1: FP16 computes, FP32 masters and updates",
    function (g) {
      TX(g, 40, 124, "One mixed-precision iteration (Figure 1 of the paper)", { "font-size": 19, "font-weight": 800, fill: C.ink });
      var boxes = [
        ["Master weights", "FP32", C.teal],
        ["float2half", "convert", C.orange],
        ["FWD", "FP16 acts", C.blue],
        ["BWD-Actv", "grads x s", C.blue],
        ["BWD-Weight", "FP32 accum", C.blue],
        ["Weight update", "FP32", C.teal]
      ];
      var bw = 128, gap = 22, x0 = 42, yb = 210, hb = 74;
      var rects = [];
      for (var i = 0; i < boxes.length; i++) {
        var bx = x0 + i * (bw + gap);
        var rc = S("rect", { x: bx, y: yb, width: bw, height: hb, rx: 9, fill: "none", stroke: boxes[i][2], "stroke-width": 1.5 }, g);
        TX(g, bx + bw / 2, yb + 30, boxes[i][0], { "font-size": 13.5, "font-weight": 700, fill: boxes[i][2], "text-anchor": "middle" });
        TX(g, bx + bw / 2, yb + 52, boxes[i][1], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        rects.push(rc);
        if (i < boxes.length - 1) {
          S("line", { x1: bx + bw, y1: yb + hb / 2, x2: bx + bw + gap - 4, y2: yb + hb / 2, stroke: C.dim, "stroke-width": 2 }, g);
          arrowHead(bx + bw + gap - 2, yb + hb / 2, "r", C.dim, g);
        }
      }
      /* loop back */
      var lx = x0 + bw / 2, rx2 = x0 + 5 * (bw + gap) + bw / 2;
      S("path", { d: "M " + rx2 + " " + (yb + hb) + " L " + rx2 + " 340 L " + lx + " 340 L " + lx + " " + (yb + hb + 4), fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      arrowHead(lx, yb + hb + 2, "u", C.teal, g);
      TX(g, (lx + rx2) / 2, 362, "updated master weights feed the next iteration", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      /* loss scale chips */
      var chipS = S("rect", { x: 300, y: 130, width: 190, height: 40, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 1.5 }, g);
      TX(g, 395, 155, "loss scaled by s (x2^k)", { "font-size": 13, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      S("line", { x1: 395, y1: 170, x2: 395, y2: yb - 4, stroke: C.purple, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
      var chipU = S("rect", { x: 560, y: 130, width: 230, height: 40, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 675, 155, "unscale / s + overflow check", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      S("line", { x1: 675, y1: 170, x2: 675, y2: yb - 4, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
      /* why master weights */
      S("rect", { x: 46, y: 386, width: 868, height: 76, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 62, 414, "Why the FP32 master copy?  weight/update ratio > 2^11 rounds the update away in FP16", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(g, 62, 440, "Mandarin speech without master weights: 80% relative accuracy loss (Fig. 2a)", { "font-size": 13.5, fill: C.orange });
      return {
        update: function (t) {
          var act = Math.min(5, Math.floor(ease(clamp(t, 0, 1)) * 6));
          for (var i = 0; i < 6; i++) {
            var on = i === act;
            rects[i].setAttribute("stroke-width", on ? 3 : 1.5);
            rects[i].setAttribute("fill", on ? boxes[i][2] : "none");
            rects[i].setAttribute("fill-opacity", on ? 0.14 : 0);
          }
          chipS.setAttribute("opacity", act >= 3 ? 1 : 0.35);
          chipU.setAttribute("opacity", act >= 4 ? 1 : 0.35);
        }
      };
    });
  /* ================= Scene 3 — loss scaling (Fig. 3) ================= */
  step("Step 3: Loss scaling. SSD activation-gradient magnitudes span 34 orders of magnitude (Fig. 3); unscaled, most values left of the 2^-24 line flush to zero and training diverges. Multiplying the loss by 8 raises every exponent by 3, lifting the whole histogram into the FP16 range — SSD recovers to 77.1 mAP.",
    "Fig. 3: scale the loss by 8, the gradient histogram moves into FP16 range",
    function (g) {
      TX(g, 40, 124, "Loss scaling: shift the gradient histogram past the underflow cliff (Fig. 3)", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* axes */
      S("line", { x1: 100, y1: 420, x2: 680, y2: 420, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 100, y1: 420, x2: 100, y2: 160, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 100, 150, "fraction of activation gradients", { "font-size": 12.5, fill: C.dim });
      var bins = [-36, -34, -32, -30, -28, -26, -24, -22, -20, -18];
      var hts = [1, 26, 34, 60, 110, 150, 96, 70, 52, 40];
      var bwid = 42, bx0 = 116;
      var hist = S("g", {}, g);
      var bars = [];
      for (var i = 0; i < bins.length; i++) {
        bars.push(S("rect", { x: bx0 + i * bwid, y: 420 - hts[i], width: bwid - 6, height: hts[i], rx: 3, fill: C.blue, opacity: 0.8 }, hist));
        if (i % 2 === 0) TX(g, bx0 + i * bwid + (bwid - 6) / 2, 440, "2^{" + bins[i] + "}", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 530, 440, "+ 67% exact zeros", { "font-size": 12, fill: C.dim });
      /* threshold lines */
      var tx24 = bx0 + 6 * bwid;
      S("line", { x1: tx24, y1: 168, x2: tx24, y2: 420, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      TX(g, tx24 - 8, 186, "2^-24: below → 0", { "font-size": 12.5, fill: C.red, "text-anchor": "end" });
      var tx14 = bx0 + 11 * bwid;
      S("line", { x1: tx14, y1: 200, x2: tx14, y2: 420, stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
      TX(g, tx14 + 6, 216, "2^-14", { "font-size": 12, fill: C.teal });
      TX(g, tx14 + 6, 234, "min normal", { "font-size": 11, fill: C.dim });
      /* side notes */
      TX(g, 710, 190, "unscaled:", { "font-size": 13.5, "font-weight": 700, fill: C.sub });
      TX(g, 710, 212, "2% in [2^-34, 2^-32)", { "font-size": 12.5, fill: C.sub });
      TX(g, 710, 232, "2% in [2^-24, 2^-23)", { "font-size": 12.5, fill: C.sub });
      var dvg = TX(g, 710, 272, "SSD diverges", { "font-size": 15, "font-weight": 800, fill: C.red });
      TX(g, 710, 320, "scale loss ×8:", { "font-size": 13.5, "font-weight": 700, fill: C.sub });
      TX(g, 710, 342, "all exponents +3", { "font-size": 12.5, fill: C.sub });
      var ok = TX(g, 710, 382, "77.1 mAP  (76.9 FP32)", { "font-size": 15, "font-weight": 800, fill: C.teal });
      return {
        update: function (t) {
          var p = ease(clamp((t - 0.35) * 2.2, 0, 1));
          hist.setAttribute("transform", "translate(" + (3 * bwid * p) + ",0)");
          for (var i = 0; i < bars.length; i++) {
            bars[i].setAttribute("fill", p > 0.5 ? C.teal : C.blue);
          }
          dvg.setAttribute("opacity", String(1 - p));
          ok.setAttribute("opacity", String(p));
        }
      };
    });

  /* ================= Scene 4 — results ================= */
  step("Step 4: Results. Table 1: every classification model matches FP32 (ResNet50 75.92 → 76.04). Table 2: SSD diverges without loss scaling, Faster R-CNN 69.1 → 69.7 with it. Table 3: speech even improves — DeepSpeech 2 CER 2.20 → 1.99 (English) and 15.82 → 15.01 (Mandarin).",
    "Tables 1-3: accuracy matched everywhere; speech CER improves",
    function (g) {
      TX(g, 40, 124, "Accuracy holds on six workloads — detection needs scaling, speech improves", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* left chart: Table 2 */
      TX(g, 60, 158, "Table 2 · detection mAP (VOC)", { "font-size": 13.5, "font-weight": 700, fill: C.sub });
      S("line", { x1: 70, y1: 400, x2: 440, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);
      var groups = [
        ["Faster R-CNN", [69.1, 68.6, 69.7], null],
        ["Multibox SSD", [76.9, 0, 77.1], 1]
      ];
      var gcols = [C.grey, C.red, C.teal];
      var bars4 = [];
      for (var gi = 0; gi < 2; gi++) {
        var gx = 84 + gi * 185;
        for (var b = 0; b < 3; b++) {
          var v = groups[gi][1][b];
          var bh = groups[gi][3] === b ? 22 : v * 2.4;
          var rc = S("rect", { x: gx + b * 52, y: 400 - bh, width: 40, height: bh, rx: 3, fill: gcols[b], opacity: 0.85 }, g);
          bars4.push([rc, bh, gi, b]);
          if (v > 0) {
            TX(g, gx + b * 52 + 20, 400 - bh - 8, String(v), { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
          }
        }
        TX(g, gx + 52, 424, groups[gi][0], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      }
      var dvgTx = TX(g, 84 + 185 + 62, 366, "diverges", { "font-size": 12.5, "font-weight": 700, fill: C.red, opacity: 0 });
      var leg4 = [[C.grey, "FP32"], [C.red, "MP no scale"], [C.teal, "MP + scale"]];
      for (var li = 0; li < 3; li++) {
        S("rect", { x: 70 + li * 128, y: 446, width: 14, height: 14, rx: 3, fill: leg4[li][0] }, g);
        TX(g, 90 + li * 128, 458, leg4[li][1], { "font-size": 12, fill: C.dim });
      }
      /* right chart: Table 3 CER */
      TX(g, 520, 158, "Table 3 · speech CER (lower better)", { "font-size": 13.5, "font-weight": 700, fill: C.sub });
      var cer = [["English WSJ '92", 2.20, 1.99], ["Mandarin internal", 15.82, 15.01]];
      for (var ci = 0; ci < 2; ci++) {
        var cy = 196 + ci * 118;
        TX(g, 520, cy, cer[ci][0], { "font-size": 13, fill: C.sub });
        var w1 = cer[ci][1] * 21, w2 = cer[ci][2] * 21;
        S("rect", { x: 520, y: cy + 12, width: w1, height: 22, rx: 4, fill: C.grey, opacity: 0.85 }, g);
        S("rect", { x: 520, y: cy + 40, width: w2, height: 22, rx: 4, fill: C.teal, opacity: 0.85 }, g);
        TX(g, 520 + w1 + 8, cy + 28, String(cer[ci][1]), { "font-size": 12.5, fill: C.sub });
        TX(g, 520 + w2 + 8, cy + 56, String(cer[ci][2]), { "font-size": 12.5, "font-weight": 700, fill: C.teal });
      }
      TX(g, 520, 434, "FP16 storage beat baseline by 5-10% —", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      TX(g, 520, 456, "rounding acting as a regularizer?", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.8, 0, 1));
          for (var i = 0; i < bars4.length; i++) {
            var it = bars4[i], hh = it[1] * (0.65 + 0.35 * clamp(p * 1.4 - it[3] * 0.12, 0, 1));
            it[0].setAttribute("height", String(hh));
            it[0].setAttribute("y", String(400 - hh));
          }
          dvgTx.setAttribute("opacity", String(0.4 + 0.6 * clamp(p * 1.4 - 0.6, 0, 1)));
        }
      };
    });

  /* ================= Scene 5 — headline ================= */
  step("Step 5: The headline. Three small techniques — FP32 master weights, loss scaling, FP32 accumulation — let every model match FP32 accuracy while training memory roughly halves and Volta runs FP16 math 2-8x faster. Every large model trained since is mixed precision.",
    "Half the memory, 2-8x the speed, zero accuracy lost",
    function (g) {
      TX(g, 40, 124, "The recipe: three techniques, half the memory, same accuracy", { "font-size": 19, "font-weight": 800, fill: C.ink });
      var tiles = [
        [46, "Memory ≈ halved", ["activations + gradients FP16", "master copy: +50% weight mem"], C.teal],
        [352, "2-8x faster math", ["Volta FP16 vs FP32 throughput", "DeepBench: 2-6x on V100"], C.blue],
        [658, "Accuracy matched", ["ResNet50: 75.92 → 76.04", "6 / 6 workloads within noise"], C.purple]
      ];
      var tRects = [];
      for (var i = 0; i < 3; i++) {
        var tx0 = tiles[i][0];
        var rc = S("rect", { x: tx0, y: 156, width: 256, height: 150, rx: 12, fill: "none", stroke: tiles[i][3], "stroke-width": 1.5 }, g);
        TX(g, tx0 + 18, 190, tiles[i][1], { "font-size": 17, "font-weight": 800, fill: tiles[i][3] });
        TX(g, tx0 + 18, 222, tiles[i][2][0], { "font-size": 12.5, fill: C.sub });
        TX(g, tx0 + 18, 246, tiles[i][2][1], { "font-size": 12.5, fill: C.sub });
        tRects.push(rc);
      }
      /* technique checklist */
      var tech = ["FP32 master weights", "loss scaling (+ overflow skip)", "FP32 accumulation in dot products"];
      var checks = [];
      for (var k = 0; k < 3; k++) {
        var cy = 344 + k * 42;
        S("rect", { x: 220, y: cy - 22, width: 520, height: 34, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
        var ck = TX(g, 240, cy + 2, "✓", { "font-size": 17, "font-weight": 800, fill: C.teal, opacity: 0 });
        TX(g, 268, cy + 2, tech[k], { "font-size": 14.5, fill: C.ink });
        checks.push(ck);
      }
      TX(g, 480, 484, "NVIDIA shipped all three in cuDNN/NCCL the same year — mixed precision became the default", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var on = t > 0.12 * (i + 1);
            tRects[i].setAttribute("opacity", on ? 1 : 0.55);
          }
          for (var k = 0; k < 3; k++) {
            checks[k].setAttribute("opacity", t > 0.4 + k * 0.18 ? 1 : 0.3);
          }
        }
      };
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
    TX(svg, 40, 54, "Mixed Precision Training", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ICLR 2018 — FP32 master weights + loss scaling + FP32 accumulation", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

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