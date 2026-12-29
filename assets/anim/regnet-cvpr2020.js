(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function rnd(i, phase) { return ((i * 37 + phase * 91 + 13) * 2654435761 % 997) / 997; }

  /* Scene 1 — a design space is a population of networks */
  step(
    "Instead of engineering one network, define a design space: AnyNetX leaves 16 parameters free (per-stage depth, width, bottleneck ratio, group count) — about 10^18 possible networks. Sample 500 of them, train each cheaply (400 MFLOPs, 10 epochs, ImageNet), and read the error distribution: best 39.0, mean 49.0.",
    "Design a space of networks, not one network. AnyNetX: 16 free parameters.",
    function (g) {
      var left = S("g", { opacity: 0 }, g);
      S("rect", { x: 48, y: 118, width: 396, height: 320, rx: 12, fill: "#060a10", stroke: C.line }, left);
      TX(left, 246, 150, "AnyNetX \u2014 free-form space", { "text-anchor": "middle", fill: C.teal, "font-size": 18, "font-weight": 700 });
      S("ellipse", { cx: 246, cy: 288, rx: 168, ry: 108, fill: C.teal, "fill-opacity": 0.05, stroke: C.teal, "stroke-opacity": 0.5, "stroke-dasharray": "6 5" }, left);
      for (var i = 0; i < 46; i++) {
        var a = rnd(i, 1) * Math.PI * 2, r = Math.sqrt(rnd(i, 2));
        S("circle", { cx: 246 + Math.cos(a) * r * 150, cy: 288 + Math.sin(a) * r * 94, r: 2.6, fill: C.blue, "fill-opacity": 0.75 }, left);
      }
      TX(left, 246, 210, "16 free parameters", { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 700 });
      TX(left, 246, 232, "\u2248 10^18 configurations", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      TX(left, 246, 388, "d_i \u2264 16  \u00B7  w_i \u2264 1024", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      TX(left, 246, 408, "b_i \u2208 {1,2,4}  \u00B7  g_i \u2208 {1\u202632}", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });

      var mid = S("g", { opacity: 0 }, g);
      S("line", { x1: 452, y1: 278, x2: 496, y2: 278, stroke: C.orange, "stroke-width": 2.5 }, mid);
      S("path", { d: "M496,278 l-9,-5 v10 z", fill: C.orange }, mid);
      TX(mid, 474, 258, "sample", { "text-anchor": "middle", fill: C.orange, "font-size": 13, "font-weight": 700 });
      TX(mid, 474, 302, "500 nets", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });

      var right = S("g", { opacity: 0 }, g);
      var widths = [[32, 64, 160, 384], [96, 96, 192, 384], [48, 128, 256, 256], [64, 160, 320, 320]];
      for (var n = 0; n < 4; n++) {
        var x = 528 + n * 98;
        TX(right, x + 26, 140, "net #" + (n + 1), { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
        var yc = 396;
        S("rect", { x: x + 18, y: yc, width: 16, height: 12, fill: C.grey, stroke: C.line }, right);
        for (var s = 0; s < 4; s++) {
          var h = 10 + widths[n][s] * 0.13;
          yc -= h + 3;
          S("rect", { x: x, y: yc, width: 52, height: h, rx: 3, fill: C.blue, "fill-opacity": 0.22, stroke: C.blue, "stroke-opacity": 0.55 }, right);
        }
        S("rect", { x: x + 14, y: yc - 16, width: 24, height: 10, fill: C.grey, stroke: C.line }, right);
        TX(right, x + 26, 428, "w = " + widths[n].join(","), { "text-anchor": "middle", fill: C.dim, "font-size": 10.5 });
      }
      TX(right, 716, 460, "every sample: 400 MFLOPs \u00B7 10 epochs \u00B7 1 GPU", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });

      var bot = S("g", { opacity: 0 }, g);
      TX(bot, 480, 108, "", {});
      TX(bot, 246, 456, "", {});
      TX(g, 480, 484, "", {});
      return function (t) {
        left.setAttribute("opacity", ease(clamp(t * 3 - 0.0, 0, 1)));
        mid.setAttribute("opacity", ease(clamp(t * 3 - 0.4, 0, 1)));
        right.setAttribute("opacity", ease(clamp(t * 3 - 0.8, 0, 1)));
      };
    }
  );

  /* Scene 2 — the X block and the network skeleton */
  step(
    "Every network in the space has the same skeleton: a stride-2 stem conv, 4 stages, average-pool head. Each stage repeats an X block: 1\u00D71 \u2192 3\u00D73 grouped conv \u2192 1\u00D71 with a residual link. Four knobs per stage: width w_i, depth d_i, bottleneck ratio b_i, group width g_i.",
    "Skeleton: stem \u2192 4 stages of X blocks \u2192 head. X block: grouped residual bottleneck.",
    function (g) {
      var chain = S("g", { opacity: 0 }, g);
      S("line", { x1: 66, y1: 300, x2: 122, y2: 300, stroke: C.sub, "stroke-width": 2 }, chain);
      S("path", { d: "M130,300 l-10,-5 v10 z", fill: C.sub }, chain);
      S("rect", { x: 132, y: 272, width: 64, height: 56, rx: 6, fill: C.blue, "fill-opacity": 0.16, stroke: C.blue }, chain);
      TX(chain, 164, 260, "1\u00D71 conv", { "text-anchor": "middle", fill: C.ink, "font-size": 15 });
      S("rect", { x: 236, y: 258, width: 104, height: 84, rx: 6, fill: C.teal, "fill-opacity": 0.14, stroke: C.teal }, chain);
      for (var k = 1; k < 4; k++) S("line", { x1: 236 + k * 26, y1: 258, x2: 236 + k * 26, y2: 342, stroke: C.teal, "stroke-opacity": 0.5 }, chain);
      TX(chain, 288, 246, "3\u00D73 grouped conv", { "text-anchor": "middle", fill: C.ink, "font-size": 15 });
      S("rect", { x: 380, y: 272, width: 64, height: 56, rx: 6, fill: C.blue, "fill-opacity": 0.16, stroke: C.blue }, chain);
      TX(chain, 412, 260, "1\u00D71 conv", { "text-anchor": "middle", fill: C.ink, "font-size": 15 });
      S("line", { x1: 340, y1: 300, x2: 372, y2: 300, stroke: C.sub, "stroke-width": 2 }, chain);
      S("line", { x1: 444, y1: 300, x2: 476, y2: 300, stroke: C.sub, "stroke-width": 2 }, chain);
      S("circle", { cx: 492, cy: 300, r: 15, fill: "#060a10", stroke: C.orange, "stroke-width": 2 }, chain);
      TX(chain, 492, 306, "+", { "text-anchor": "middle", fill: C.orange, "font-size": 18, "font-weight": 700 });
      S("line", { x1: 507, y1: 300, x2: 556, y2: 300, stroke: C.sub, "stroke-width": 2 }, chain);
      S("path", { d: "M564,300 l-10,-5 v10 z", fill: C.sub }, chain);
      TX(chain, 584, 305, "out", { fill: C.sub, "font-size": 14 });
      S("path", { d: "M110,300 L110,196 L492,196 L492,281", fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 4" }, chain);
      S("path", { d: "M492,285 l-5,-9 h10 z", fill: C.orange }, chain);
      TX(chain, 300, 186, "residual", { "text-anchor": "middle", fill: C.orange, "font-size": 14 });
      TX(chain, 288, 366, "g groups of width g_i  (g = 16 at 400MF)", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });

      var panel = S("g", { opacity: 0 }, g);
      S("rect", { x: 636, y: 148, width: 280, height: 240, rx: 12, fill: "#060a10", stroke: C.line }, panel);
      TX(panel, 776, 182, "4 knobs per stage", { "text-anchor": "middle", fill: C.teal, "font-size": 17, "font-weight": 700 });
      var rows = [["w_i", "stage width (channels)"], ["d_i", "blocks per stage"], ["b_i", "bottleneck ratio"], ["g_i", "group width"]];
      for (var r = 0; r < 4; r++) {
        var ry = 212 + r * 42;
        S("rect", { x: 656, y: ry, width: 52, height: 30, rx: 6, fill: C.grey, "fill-opacity": 0.4, stroke: C.line }, panel);
        TX(panel, 682, ry + 21, rows[r][0], { "text-anchor": "middle", fill: C.ink, "font-size": 14, "font-weight": 700 });
        TX(panel, 720, ry + 21, rows[r][1], { fill: C.sub, "font-size": 14 });
      }

      var bot2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 404, width: 520, height: 56, rx: 10, fill: "#060a10", stroke: C.line }, bot2);
      var bx = 80;
      var parts = [["stem", C.grey, 40], ["st.1", C.blue, 30], ["st.2", C.blue, 36], ["st.3", C.blue, 44], ["st.4", C.blue, 52], ["head", C.grey, 34]];
      for (var p = 0; p < parts.length; p++) {
        S("rect", { x: bx, y: 420, width: parts[p][2], height: 24, rx: 4, fill: parts[p][1], "fill-opacity": 0.3, stroke: parts[p][1] }, bot2);
        TX(bot2, bx + parts[p][2] / 2, 436, parts[p][0], { "text-anchor": "middle", fill: C.ink, "font-size": 10.5 });
        bx += parts[p][2] + 10;
      }
      TX(bot2, 700, 436, "variants: R = no groups \u00B7 V = single 3\u00D73 \u00B7 Y = + SE", { fill: C.dim, "font-size": 13 });
      return function (t) {
        chain.setAttribute("opacity", ease(clamp(t * 3 - 0.0, 0, 1)));
        panel.setAttribute("opacity", ease(clamp(t * 3 - 0.5, 0, 1)));
        bot2.setAttribute("opacity", ease(clamp(t * 3 - 1.0, 0, 1)));
      };
    }
  );

  /* Scene 3 — refining the space: EDF curves + shrinking funnel */
  step(
    "Constrain the space and the error distribution improves. AnyNetXA: best 39.0 / mean 49.0. Forcing monotone widths and depths (XE): 38.7 / 42.7. The 6-parameter quantized-linear RegNetX: 38.2 / 41.0 \u2014 better than spaces with 10^7\u00D7 more freedom.",
    "Regularizing the space, not the model: fewer degrees of freedom \u2192 lower error.",
    function (g) {
      var ax = S("g", { opacity: 0 }, g);
      function X(e) { return 70 + (e - 35) * 26.5; }
      function Y(p) { return 430 - 300 * p; }
      S("line", { x1: 70, y1: 430, x2: 610, y2: 430, stroke: C.line, "stroke-width": 1.5 }, ax);
      S("line", { x1: 70, y1: 130, x2: 70, y2: 430, stroke: C.line, "stroke-width": 1.5 }, ax);
      var ticks = [35, 40, 45, 50, 55];
      for (var i = 0; i < ticks.length; i++) {
        S("line", { x1: X(ticks[i]), y1: 430, x2: X(ticks[i]), y2: 436, stroke: C.dim }, ax);
        TX(ax, X(ticks[i]), 452, String(ticks[i]), { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
      }
      TX(ax, 340, 474, "top-1 error (%)", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      var pt = [0, 0.5, 1];
      for (var j = 0; j < pt.length; j++) {
        S("line", { x1: 64, y1: Y(pt[j]), x2: 70, y2: Y(pt[j]), stroke: C.dim }, ax);
        TX(ax, 58, Y(pt[j]) + 4, pt[j].toFixed(1), { "text-anchor": "end", fill: C.dim, "font-size": 12 });
      }
      TX(ax, 28, 156, "F(e)", { fill: C.dim, "font-size": 13 });

      var curves = S("g", { opacity: 0 }, g);
      var defs = [
        { pts: [[39, 0], [41, 0.25], [44, 0.5], [48, 0.75], [52, 0.92], [55, 1]], col: C.red },
        { pts: [[38.7, 0], [40, 0.3], [42, 0.55], [45, 0.8], [47, 0.93], [50, 1]], col: C.orange },
        { pts: [[38.2, 0], [39.5, 0.35], [41, 0.6], [43, 0.82], [45, 0.95], [47, 1]], col: C.teal }
      ];
      for (var c = 0; c < defs.length; c++) {
        var d = "M" + X(defs[c].pts[0][0]) + "," + Y(0);
        for (var q = 1; q < defs[c].pts.length; q++) d += " L" + X(defs[c].pts[q][0]) + "," + Y(defs[c].pts[q][1]);
        S("path", { d: d, fill: "none", stroke: defs[c].col, "stroke-width": 3 }, curves);
      }
      var leg = [["AnyNetXA  [39.0 | 49.0]", C.red], ["AnyNetXE  [38.7 | 42.7]", C.orange], ["RegNetX  [38.2 | 41.0]", C.teal]];
      for (var l = 0; l < 3; l++) {
        S("line", { x1: 100, y1: 160 + l * 26, x2: 128, y2: 160 + l * 26, stroke: leg[l][1], "stroke-width": 3 }, curves);
        TX(curves, 136, 165 + l * 26, leg[l][0], { fill: C.ink, "font-size": 13 });
      }
      TX(curves, 340, 116, "min error | mean error, 400MF / 10 epochs", { "text-anchor": "middle", fill: C.dim, "font-size": 12.5 });

      var fun = S("g", { opacity: 0 }, g);
      var boxes = [
        ["AnyNetXA \u00B7 16 dof", "1.8\u00B710^18 configs", 250, C.red],
        ["AnyNetXE \u00B7 10 dof", "5.5\u00B710^11 configs", 200, C.orange],
        ["RegNetX \u00B7 6 dof", "3.0\u00B710^8 configs", 150, C.teal]
      ];
      for (var b = 0; b < 3; b++) {
        var by = 150 + b * 104, bw = boxes[b][2];
        S("rect", { x: 790 - bw / 2, y: by, width: bw, height: 58, rx: 9, fill: boxes[b][3], "fill-opacity": 0.12, stroke: boxes[b][3] }, fun);
        TX(fun, 790, by + 24, boxes[b][0], { "text-anchor": "middle", fill: C.ink, "font-size": 13.5, "font-weight": 700 });
        TX(fun, 790, by + 44, boxes[b][1], { "text-anchor": "middle", fill: C.sub, "font-size": 12.5 });
        if (b < 2) {
          S("line", { x1: 790, y1: by + 60, x2: 790, y2: by + 92, stroke: C.dim, "stroke-width": 2 }, fun);
          S("path", { d: "M790," + (by + 98) + " l-5,-9 h10 z", fill: C.dim }, fun);
        }
      }
      TX(fun, 790, 130, "refine the space", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });

      var bot3 = S("g", { opacity: 0 }, g);
      TX(bot3, 480, 484, "", {});
      return function (t) {
        ax.setAttribute("opacity", ease(clamp(t * 3 - 0.0, 0, 1)));
        curves.setAttribute("opacity", ease(clamp(t * 3 - 0.6, 0, 1)));
        fun.setAttribute("opacity", ease(clamp(t * 3 - 1.2, 0, 1)));
      };
    }
  );

  /* Scene 4 — quantized-linear widths: RegNetX-400MF */
  step(
    "RegNetX builds all stage widths from 3 numbers: an arithmetic seed u_j = w0 + wa\u00B7j, re-expressed as powers of a ratio wm, then rounded to integers. RegNetX-400MF: w0 = 24, wa = 24, wm = 2.5, g = 16 \u2192 widths [32, 64, 160, 384] with depths [1, 2, 7, 12].",
    "One formula, six parameters: w_i = w0 \u00B7 wm^\u230As_i\u230B generates every stage width.",
    function (g) {
      var bars = S("g", { opacity: 0 }, g);
      var ws = [32, 64, 160, 384], ds = [1, 2, 7, 12];
      var base = 436, tops = [];
      for (var i = 0; i < 4; i++) {
        var x = 130 + i * 150, h = ws[i] * 0.7;
        S("rect", { x: x, y: base - h, width: 100, height: h, rx: 5, fill: C.blue, "fill-opacity": 0.22, stroke: C.blue }, bars);
        TX(bars, x + 50, base - h - 12, String(ws[i]), { "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700 });
        TX(bars, x + 50, base + 22, "stage " + (i + 1), { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
        TX(bars, x + 50, base + 40, "d = " + ds[i] + " blocks", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
        tops.push([x + 50, base - h]);
      }
      S("line", { x1: 100, y1: base, x2: 720, y2: base, stroke: C.line, "stroke-width": 1.5 }, bars);

      var fit = S("g", { opacity: 0 }, g);
      var d = "M" + (tops[0][0] - 46) + "," + (tops[0][1] + 30);
      for (var q = 0; q < tops.length; q++) d += " Q" + (tops[q][0] - 20) + "," + tops[q][1] + " " + tops[q][0] + "," + tops[q][1];
      d += " Q" + (tops[3][0] + 30) + "," + (tops[3][1] - 8) + " " + (tops[3][0] + 60) + "," + (tops[3][1] - 22);
      S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 2.5, "stroke-dasharray": "7 5" }, fit);
      TX(fit, 330, 148, "w_i = w0 \u00B7 wm^\u230As_i\u230B", { "text-anchor": "middle", fill: C.teal, "font-size": 17, "font-weight": 700 });
      TX(fit, 330, 172, "widths quantize to powers of wm \u2248 2.5", { "text-anchor": "middle", fill: C.sub, "font-size": 13.5 });

      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 748, y: 190, width: 168, height: 210, rx: 10, fill: "#060a10", stroke: C.line }, note);
      TX(note, 832, 220, "RegNetX-400MF", { "text-anchor": "middle", fill: C.teal, "font-size": 14, "font-weight": 700 });
      var kv = [["w0 = 24", ""], ["wa = 24", ""], ["wm = 2.5", ""], ["g = 16", ""], ["error 27.2", "10 ep"]];
      for (var r = 0; r < kv.length; r++) {
        TX(note, 764, 252 + r * 30, kv[r][0], { fill: C.ink, "font-size": 14 });
        if (kv[r][1]) TX(note, 900, 252 + r * 30, kv[r][1], { "text-anchor": "end", fill: C.dim, "font-size": 11.5 });
      }
      TX(note, 832, 388, "grid search on", { "text-anchor": "middle", fill: C.dim, "font-size": 11.5 });
      TX(note, 832, 404, "(w0, wa, wm)", { "text-anchor": "middle", fill: C.dim, "font-size": 11.5 });

      var bot4 = S("g", { opacity: 0 }, g);
      TX(bot4, 410, 484, "same recipe at 600MF\u201332GF: widths [48,96,240,528] \u2026 [336,672,1344,2520]", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      return function (t) {
        bars.setAttribute("opacity", ease(clamp(t * 3 - 0.0, 0, 1)));
        fit.setAttribute("opacity", ease(clamp(t * 3 - 0.6, 0, 1)));
        note.setAttribute("opacity", ease(clamp(t * 3 - 1.2, 0, 1)));
      };
    }
  );

  /* Scene 5 — complexity: activations beat flops at predicting speed */
  step(
    "Flops are a poor proxy for real speed. Across RegNet models, activations correlate with V100 inference time much better than flops (r = 0.897 vs 0.643). And the best models grow activations like the square root of flops \u2014 while params stay linear \u2014 so RegNets stay cheap to serve.",
    "Measure complexity by activations: r = 0.897 with runtime vs 0.643 for flops.",
    function (g) {
      function scatter(gx, col, title, rlab, spread, seed) {
        var p = S("g", { opacity: 0 }, g);
        S("rect", { x: gx, y: 132, width: 350, height: 300, rx: 12, fill: "#060a10", stroke: C.line }, p);
        TX(p, gx + 175, 162, title, { "text-anchor": "middle", fill: col, "font-size": 15, "font-weight": 700 });
        var ox = gx + 46, oy = 396, w = 270, h = 200;
        S("line", { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.line, "stroke-width": 1.5 }, p);
        S("line", { x1: ox, y1: oy, x2: ox, y2: oy - h, stroke: C.line, "stroke-width": 1.5 }, p);
        S("line", { x1: ox + 8, y1: oy - 10, x2: ox + w - 6, y2: oy - h + 26, stroke: col, "stroke-width": 2, "stroke-dasharray": "6 5", "stroke-opacity": 0.8 }, p);
        for (var i = 0; i < 14; i++) {
          var fx = ox + 14 + rnd(i, seed) * (w - 28);
          var fy = oy - 14 - (fx - ox) / w * (h - 44) - (rnd(i, seed + 1) - 0.5) * spread;
          S("circle", { cx: fx, cy: fy, r: 3.4, fill: col, "fill-opacity": 0.8 }, p);
        }
        TX(p, ox + w / 2, oy + 24, "complexity metric", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
        TX(p, gx + 330, 190, rlab, { "text-anchor": "end", fill: C.ink, "font-size": 14, "font-weight": 700 });
        return p;
      }
      var s1 = scatter(70, C.red, "flops vs V100 time", "r = 0.643", 52, 3);
      var s2 = scatter(480, C.teal, "activations vs V100 time", "r = 0.897", 20, 7);
      var bot5 = S("g", { opacity: 0 }, g);
      TX(bot5, 480, 466, "best models: activations \u221D \u221Aflops \u00B7 params \u221D flops \u2014 fewer activations \u21D2 faster GPU inference", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      return function (t) {
        s1.setAttribute("opacity", ease(clamp(t * 3 - 0.0, 0, 1)));
        s2.setAttribute("opacity", ease(clamp(t * 3 - 0.6, 0, 1)));
        bot5.setAttribute("opacity", ease(clamp(t * 3 - 1.2, 0, 1)));
      };
    }
  );

  /* Scene 6 — headline: RegNetY vs EfficientNet at scale */
  step(
    "The payoff at scale: RegNetY-8.0GF reaches 20.1% top-1 error with 8.0 GFLOPs, 113 ms on a V100 and 28.1 h of training \u2014 beating EfficientNet-B5 (21.5%, 9.9 GFLOPs, 504 h) with less compute. One 6-parameter recipe spans 200 MF to 32 GF, error 31.1 \u2192 19.5.",
    "RegNetY-8.0GF: 20.1 error, 113 ms \u2014 better than EfficientNet-B5 at lower cost.",
    function (g) {
      var left = S("g", { opacity: 0 }, g);
      S("rect", { x: 90, y: 140, width: 330, height: 230, rx: 14, fill: C.teal, "fill-opacity": 0.06, stroke: C.teal, "stroke-width": 2 }, left);
      TX(left, 255, 176, "RegNetY-8.0GF", { "text-anchor": "middle", fill: C.teal, "font-size": 19, "font-weight": 800 });
      TX(left, 255, 252, "20.1", { "text-anchor": "middle", fill: C.ink, "font-size": 56, "font-weight": 800 });
      TX(left, 255, 280, "top-1 error, ImageNet", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      TX(left, 255, 316, "8.0 GFLOPs \u00B7 39.2 M params", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      TX(left, 255, 342, "113 ms V100 \u00B7 28.1 h training", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });

      var mid6 = S("g", { opacity: 0 }, g);
      S("line", { x1: 432, y1: 250, x2: 520, y2: 250, stroke: C.orange, "stroke-width": 3 }, mid6);
      S("path", { d: "M530,250 l-11,-6 v12 z", fill: C.orange }, mid6);
      TX(mid6, 481, 292, "\u22121.4 error", { "text-anchor": "middle", fill: C.orange, "font-size": 13, "font-weight": 700 });
      TX(mid6, 481, 312, "\u22121.9 GFLOPs", { "text-anchor": "middle", fill: C.orange, "font-size": 13, "font-weight": 700 });

      var right = S("g", { opacity: 0 }, g);
      S("rect", { x: 540, y: 140, width: 330, height: 230, rx: 14, fill: C.red, "fill-opacity": 0.05, stroke: C.red }, right);
      TX(right, 705, 176, "EfficientNet-B5", { "text-anchor": "middle", fill: C.red, "font-size": 19, "font-weight": 800 });
      TX(right, 705, 252, "21.5", { "text-anchor": "middle", fill: C.ink, "font-size": 56, "font-weight": 800 });
      TX(right, 705, 280, "top-1 error, ImageNet", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      TX(right, 705, 316, "9.9 GFLOPs", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      TX(right, 705, 342, "504 h training \u00B7 activations \u221D flops", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });

      var bot6 = S("g", { opacity: 0 }, g);
      TX(bot6, 480, 416, "one 6-parameter recipe, 200 MF \u2192 32 GF: error 31.1 \u2192 19.5 (RegNetX)", { "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(bot6, 480, 446, "and activations grow like \u221Aflops \u2014 cheaper to serve at every scale", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      return function (t) {
        left.setAttribute("opacity", ease(clamp(t * 3 - 0.0, 0, 1)));
        mid6.setAttribute("opacity", ease(clamp(t * 3 - 0.5, 0, 1)));
        right.setAttribute("opacity", ease(clamp(t * 3 - 0.8, 0, 1)));
        bot6.setAttribute("opacity", ease(clamp(t * 3 - 1.4, 0, 1)));
      };
    }
  );

  var TITLE = "RegNet: design network design spaces";
  var SUB = "Radosavovic et al. \u2014 CVPR 2020 \u2014 Facebook AI Research";

  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, TITLE, { fill: C.ink, "font-size": 33, "font-weight": 800 });
    TX(svg, 40, 84, SUB, { fill: C.sub, "font-size": 17 });
    var g = S("g", {}, svg);
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.dim, "font-size": 16 });
    root.appendChild(svg);
    var scenes = STEPS.map(function (st) {
      var sg = S("g", { display: "none" }, g);
      return { root: sg, api: st.build(sg) };
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var style = document.createElement("style");
    style.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(style);
    var bPrev = document.createElement("button");
    bPrev.textContent = "\u25C0 Prev";
    bPrev.className = "pwa-nav";
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play";
    var bNext = document.createElement("button");
    bNext.textContent = "Next \u25B6";
    bNext.className = "pwa-nav";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:#66737f";
    ctl.appendChild(bPrev);
    ctl.appendChild(bPlay);
    ctl.appendChild(bNext);
    ctl.appendChild(capTx);
    ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    try {
      var qs = new URLSearchParams(window.location.search);
      var qStep = parseInt(qs.get("step"), 10);
      if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) {
        if (i === idx) scenes[i].root.removeAttribute("display");
        else scenes[i].root.setAttribute("display", "none");
      }
      var st = STEPS[idx];
      scenes[idx].api(clamp(t, 0, 1));
      footerTx.textContent = st.footer;
      capTx.textContent = st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); });
    bPlay.addEventListener("click", function () {
      playing = !playing;
      if (playing && t >= 1) t = 0;
      last = null;
      render();
    });
    el.appendChild(root);
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();