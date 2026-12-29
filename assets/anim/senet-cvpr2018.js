/* PaperAward animation — SENet (CVPR 2018), id: senet-cvpr2018
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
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
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2 - 10, y2: y2, stroke: col || C.sub, "stroke-width": 2 }, ag);
    S("path", { d: "M " + (x2 - 12) + " " + (y2 - 6) + " L " + x2 + " " + y2 + " L " + (x2 - 12) + " " + (y2 + 6) + " Z", fill: col || C.sub }, ag);
    return ag;
  }

  /* Scene 1 — Squeeze: global average pooling */
  step("Squeeze: each H x W feature map is collapsed to ONE number by global average pooling.",
    "Eqn 1: z_c = (1 / (H x W)) * sum over all positions of u_c(i, j) — a global descriptor of channel c.",
    function (g) {
      TX(g, 60, 150, "Conv block output: 3 toy channels", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var maps = [];
      var avgs = ["2.0", "2.0", "0.5"];
      var cols = [C.teal, C.blue, C.orange];
      for (var c = 0; c < 3; c++) {
        var mg = S("g", { opacity: 0 }, g);
        var y0 = 180 + c * 88;
        for (var r = 0; r < 3; r++) for (var q = 0; q < 5; q++) {
          var sh = 0.25 + 0.55 * ((r * 5 + q + c) % 7) / 7;
          S("rect", { x: 70 + q * 26, y: y0 + r * 22, width: 24, height: 20, fill: cols[c], opacity: sh }, mg);
        }
        S("rect", { x: 70, y: y0, width: 130, height: 66, fill: "none", stroke: C.line, "stroke-width": 1.5 }, mg);
        TX(mg, 216, y0 + 28, "channel c" + (c + 1), { "font-size": 15, fill: C.sub });
        TX(mg, 216, y0 + 52, "avg = " + avgs[c], { "font-size": 15, "font-weight": 700, fill: cols[c] });
        maps.push(mg);
      }
      var ar = S("g", { opacity: 0 }, g);
      arrow(ar, 320, 300, 470, 300, C.purple);
      TX(ar, 330, 280, "average every position", { "font-size": 15, "font-weight": 700, fill: C.purple });
      TX(ar, 330, 330, "H x W  ->  1 number", { "font-size": 14, fill: C.dim });
      TX(g, 560, 150, "Squeezed descriptor z", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var bars = [];
      var hts = [140, 140, 35];
      for (var b = 0; b < 3; b++) {
        bars.push(S("rect", { x: 590 + b * 100, y: 380, width: 56, height: 0, rx: 4, fill: cols[b] }, g));
      }
      S("line", { x1: 570, y1: 380, x2: 910, y2: 380, stroke: C.line, "stroke-width": 2 }, g);
      var vals = [];
      for (var v = 0; v < 3; v++) {
        vals.push(TX(g, 600 + v * 100, 370 - hts[v], "z" + (v + 1) + "=" + avgs[v], { "font-size": 15, "font-weight": 700, fill: cols[v], opacity: 0 }));
      }
      TX(g, 590, 410, "z = [2.0, 2.0, 0.5]", { "font-size": 15, fill: C.sub, opacity: 0 }).setAttribute("class", "zv");
      var zv = g.lastChild;
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.3, 0, 1));
          for (var i = 0; i < 3; i++) maps[i].setAttribute("opacity", clamp(e1 * 3 - i, 0, 1));
          ar.setAttribute("opacity", ease(clamp((t - 0.3) / 0.2, 0, 1)));
          for (var j = 0; j < 3; j++) {
            var eb = ease(clamp((t - 0.5 - j * 0.08) / 0.2, 0, 1));
            bars[j].setAttribute("height", hts[j] * eb);
            bars[j].setAttribute("y", 380 - hts[j] * eb);
            vals[j].setAttribute("opacity", eb);
          }
          zv.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
        }
      };
    });

  /* Scene 2 — Excitation: bottleneck MLP learns gates */
  step("Excitation: a tiny bottleneck network (ratio r = 16) reads z and emits one gate per channel.",
    "Eqn 2: s = sigmoid( W2 * ReLU( W1 * z ) ) — for 3 toy channels the gates come out 0.9, 0.6, 0.2.",
    function (g) {
      TX(g, 60, 150, "z enters a two-layer MLP with a squeeze ratio r = 16", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var zin = S("g", { opacity: 0 }, g);
      var hts = [110, 110, 28];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 80 + i * 34, y: 330 - hts[i], width: 24, height: hts[i], rx: 3, fill: C.sub, opacity: 0.8 }, zin);
      }
      TX(zin, 80, 360, "z", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var a1 = S("g", { opacity: 0 }, g);
      arrow(a1, 190, 280, 280, 280, C.sub);
      S("rect", { x: 285, y: 240, width: 190, height: 80, rx: 10, fill: "#131c26", stroke: C.blue, "stroke-width": 2 }, a1);
      TX(a1, 302, 272, "FC  C -> C/r", { "font-size": 15, "font-weight": 700, fill: C.blue });
      TX(a1, 302, 296, "ReLU  (C/r = 128)", { "font-size": 14, fill: C.sub });
      var a2 = S("g", { opacity: 0 }, g);
      arrow(a2, 480, 280, 570, 280, C.sub);
      S("rect", { x: 575, y: 240, width: 210, height: 80, rx: 10, fill: "#131c26", stroke: C.purple, "stroke-width": 2 }, a2);
      TX(a2, 592, 272, "FC  C/r -> C", { "font-size": 15, "font-weight": 700, fill: C.purple });
      TX(a2, 592, 296, "sigmoid  ->  gates s", { "font-size": 14, fill: C.sub });
      TX(g, 285, 210, "only ~2.5M extra params for a whole ResNet-50 (+10%)", { "font-size": 14, fill: C.dim });
      var gates = [];
      var gv = ["0.9", "0.6", "0.2"];
      var gcol = [C.teal, C.blue, C.orange];
      for (var k = 0; k < 3; k++) {
        var gg = S("g", { opacity: 0 }, g);
        S("circle", { cx: 640 + k * 90, cy: 420, r: 30, fill: "#131c26", stroke: gcol[k], "stroke-width": 2.5 }, gg);
        TX(gg, 626 + k * 90, 427, gv[k], { "font-size": 17, "font-weight": 800, fill: gcol[k] });
        gates.push(gg);
      }
      var arrowG = S("g", { opacity: 0 }, g);
      arrow(arrowG, 680, 325, 655, 385, C.purple);
      var note = TX(g, 60, 430, "Gate = how much channel k should speak.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          zin.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
          a1.setAttribute("opacity", ease(clamp((t - 0.2) / 0.2, 0, 1)));
          a2.setAttribute("opacity", ease(clamp((t - 0.4) / 0.2, 0, 1)));
          arrowG.setAttribute("opacity", ease(clamp((t - 0.6) / 0.15, 0, 1)));
          for (var i = 0; i < 3; i++) {
            gates[i].setAttribute("opacity", ease(clamp((t - 0.65 - i * 0.08) / 0.15, 0, 1)));
          }
        }
      };
    });

  /* Scene 3 — Scale: multiply gates back onto channels */
  step("Scale: every channel is multiplied by its gate — weak channels are silenced, useful ones stay loud.",
    "Eqn 3-4: u_c_scaled = s_c * u_c.  Toy peaks 3.0 / 4.0 / 2.0 become 2.7 / 2.4 / 0.4 under gates 0.9 / 0.6 / 0.2.",
    function (g) {
      TX(g, 60, 150, "Channel response peaks before and after gating", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var before = [3.0, 4.0, 2.0];
      var after = [2.7, 2.4, 0.4];
      var gates = ["x 0.9", "x 0.6", "x 0.2"];
      var gcol = [C.teal, C.blue, C.orange];
      var scale = 55;
      var bBars = [], aBars = [], gl = [];
      for (var i = 0; i < 3; i++) {
        var x = 130 + i * 260;
        bBars.push(S("rect", { x: x, y: 380, width: 52, height: 0, rx: 4, fill: C.dim }, g));
        aBars.push(S("rect", { x: x + 64, y: 380, width: 52, height: 0, rx: 4, fill: gcol[i] }, g));
        gl.push(TX(g, x - 6, 366 - before[i] * scale, "", { "font-size": 14, fill: C.dim, opacity: 0 }));
      }
      S("line", { x1: 90, y1: 380, x2: 920, y2: 380, stroke: C.line, "stroke-width": 2 }, g);
      var bl = [], al = [], gt = [];
      for (var j = 0; j < 3; j++) {
        var xj = 130 + j * 260;
        bl.push(TX(g, xj + 4, 402, "before", { "font-size": 14, fill: C.dim }));
        al.push(TX(g, xj + 68, 402, "after", { "font-size": 14, fill: C.dim }));
        gt.push(TX(g, xj + 20, 360 - before[j] * scale, gates[j], { "font-size": 15, "font-weight": 700, fill: gcol[j], opacity: 0 }));
      }
      var peak = [];
      for (var p = 0; p < 3; p++) {
        peak.push(TX(g, 130 + p * 260 + 62, 372 - after[p] * scale, "", { "font-size": 14, "font-weight": 700, fill: gcol[p], opacity: 0 }));
      }
      var note = TX(g, 60, 450, "The gate is learned per image — Figure 7 shows goldfish maps kept bright, plane maps dimmed.", { "font-size": 15, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var e1 = ease(clamp(t / 0.3, 0, 1));
            bBars[i].setAttribute("height", before[i] * scale * e1);
            bBars[i].setAttribute("y", 380 - before[i] * scale * e1);
            var e2 = ease(clamp((t - 0.35 - i * 0.1) / 0.2, 0, 1));
            aBars[i].setAttribute("height", after[i] * scale * e2);
            aBars[i].setAttribute("y", 380 - after[i] * scale * e2);
            gt[i].setAttribute("opacity", e2);
            gt[i].textContent = gates[i];
            peak[i].setAttribute("opacity", e2);
            peak[i].textContent = before[i].toFixed(1) + " -> " + after[i].toFixed(1);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
        }
      };
    });

  /* Scene 4 — plug into a ResNet block */
  step("SE is plug-and-play: the SE module sits after the conv stack, gating before the residual add.",
    "SE-ResNet-50: top-1 23.29% / top-5 6.62% at 3.87 GFLOPs — close to ResNet-101's 23.17% / 6.52% at 7.60 GFLOPs.",
    function (g) {
      TX(g, 60, 150, "One SE-ResNet block (SE-ResNet style)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var box = function (x, w, label, col) {
        var bg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 240, width: w, height: 64, rx: 8, fill: "#131c26", stroke: col || C.line, "stroke-width": 2 }, bg);
        TX(bg, x + 12, 268, label[0], { "font-size": 14, "font-weight": 700, fill: col || C.sub });
        if (label[1]) TX(bg, x + 12, 290, label[1], { "font-size": 13, fill: C.dim });
        return bg;
      };
      var b1 = box(70, 130, ["3x3 conv", "then BN"], C.sub);
      var b2 = box(230, 130, ["3x3 conv", "then BN"], C.sub);
      var bse = box(390, 120, ["Squeeze", "Excite, Scale"], C.teal);
      var addG = S("g", { opacity: 0 }, g);
      S("circle", { cx: 585, cy: 272, r: 22, fill: "#131c26", stroke: C.orange, "stroke-width": 2.5 }, addG);
      TX(addG, 577, 280, "+", { "font-size": 22, "font-weight": 800, fill: C.orange });
      var brelu = box(650, 100, ["ReLU"], C.sub);
      var outG = S("g", { opacity: 0 }, g);
      TX(outG, 790, 278, "output", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var wires = S("g", { opacity: 0 }, g);
      arrow(wires, 205, 272, 226, 272, C.sub);
      arrow(wires, 365, 272, 386, 272, C.sub);
      arrow(wires, 515, 272, 558, 272, C.sub);
      arrow(wires, 610, 272, 646, 272, C.sub);
      arrow(wires, 755, 272, 782, 272, C.sub);
      var skip = S("g", { opacity: 0 }, g);
      S("path", { d: "M 70 272 L 40 272 L 40 350 L 585 350 L 585 298", fill: "none", stroke: C.purple, "stroke-width": 2 }, skip);
      arrow(skip, 585, 320, 585, 298, C.purple);
      TX(skip, 240, 342, "identity shortcut", { "font-size": 14, fill: C.purple });
      var xin = S("g", { opacity: 0 }, g);
      TX(xin, 40, 250, "x", { "font-size": 17, "font-weight": 700, fill: C.ink });
      arrow(xin, 30, 272, 62, 272, C.sub);
      var note = TX(g, 60, 430, "Same block family as ResNet / Inception — only ~10% more parameters, no extra supervision.", { "font-size": 15, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var seq = [xin, b1, b2, bse, addG, brelu, outG];
          for (var i = 0; i < seq.length; i++) {
            seq[i].setAttribute("opacity", ease(clamp((t - i * 0.09) / 0.12, 0, 1)));
          }
          wires.setAttribute("opacity", ease(clamp((t - 0.3) / 0.2, 0, 1)));
          skip.setAttribute("opacity", ease(clamp((t - 0.65) / 0.2, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
        }
      };
    });

  /* Scene 5 — ablations: what actually mattered */
  step("Ablations: average pooling is slightly better than max; sigmoid beats tanh (slightly) and ReLU (much worse).",
    "Table 10: reduction ratio r = 16 gives 22.28% top-1 at 28.1M params vs 23.30% at 25.6M without SE.",
    function (g) {
      TX(g, 60, 150, "Top-1 error vs reduction ratio r (lower is better, ResNet-50 on ImageNet)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var rs = ["r=2", "r=4", "r=8", "r=16", "r=32"];
      var errs = [22.29, 22.25, 22.26, 22.28, 22.72];
      var base = 22.0, scale = 290;
      var bars = [];
      for (var i = 0; i < 5; i++) {
        var h = (errs[i] - base) * scale;
        bars.push(S("rect", { x: 110 + i * 130, y: 400, width: 64, height: 0, rx: 4, fill: i === 3 ? C.teal : C.dim }, g));
        TX(g, 118 + i * 130, 428, rs[i], { "font-size": 14, fill: i === 3 ? C.teal : C.sub });
      }
      S("line", { x1: 80, y1: 400, x2: 780, y2: 400, stroke: C.line, "stroke-width": 2 }, g);
      var vls = [];
      for (var v = 0; v < 5; v++) {
        vls.push(TX(g, 116 + v * 130, 392 - (errs[v] - base) * scale, errs[v].toFixed(2), { "font-size": 14, "font-weight": 700, fill: v === 3 ? C.teal : C.sub, opacity: 0 }));
      }
      var right = S("g", { opacity: 0 }, g);
      S("rect", { x: 800, y: 180, width: 130, height: 230, rx: 10, fill: "#131c26", stroke: C.line }, right);
      TX(right, 815, 210, "no SE", { "font-size": 15, "font-weight": 700, fill: C.red });
      TX(right, 815, 234, "23.30% top-1", { "font-size": 14, fill: C.sub });
      TX(right, 815, 258, "25.6M params", { "font-size": 14, fill: C.sub });
      TX(right, 815, 300, "SE r=16", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(right, 815, 324, "22.28% top-1", { "font-size": 14, fill: C.sub });
      TX(right, 815, 348, "30.7M params", { "font-size": 14, fill: C.sub });
      var notes = [
        TX(g, 110, 456, "avg pooling > max pooling", { "font-size": 15, fill: C.sub, opacity: 0 }),
        TX(g, 110, 480, "ReLU > tanh > sigmoid gates", { "font-size": 15, fill: C.sub, opacity: 0 }),
        TX(g, 470, 456, "SE-All > SE-PRE / SE-POST / SE-Identity", { "font-size": 15, fill: C.sub, opacity: 0 }),
        TX(g, 470, 480, "r = 16 balances accuracy and params", { "font-size": 15, fill: C.sub, opacity: 0 })
      ];
      return {
        update: function (t) {
          for (var i = 0; i < 5; i++) {
            var e = ease(clamp((t - i * 0.08) / 0.2, 0, 1));
            var h = (errs[i] - base) * scale * e;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", 400 - h);
            vls[i].setAttribute("opacity", e);
          }
          right.setAttribute("opacity", ease(clamp((t - 0.5) / 0.2, 0, 1)));
          for (var n = 0; n < 4; n++) notes[n].setAttribute("opacity", ease(clamp((t - 0.6 - n * 0.08) / 0.15, 0, 1)));
        }
      };
    });

  /* Scene 6 — headline result */
  step("The payoff: SE-ResNet-50 nearly matches ResNet-101 at about half the compute, and SE-based entries won ILSVRC 2017.",
    "Table 2: SE-ResNet-50 top-5 6.62% at 3.87 GFLOPs; ILSVRC 2017 winner top-5 2.251% vs 2.991% for the 2016 winner.",
    function (g) {
      TX(g, 60, 150, "ImageNet top-5 error (lower is better)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var names = ["ResNet-50", "SE-ResNet-50", "ResNet-101", "SE-ResNet-101"];
      var errs = [7.48, 6.62, 6.52, 5.73];
      var gfs = ["", "3.87 GFLOPs", "7.60 GFLOPs", ""];
      var cols = [C.dim, C.teal, C.dim, C.teal];
      var scale = 20;
      var bars = [], vls = [], gls = [];
      for (var i = 0; i < 4; i++) {
        var x = 120 + i * 200;
        var h = errs[i] * scale;
        bars.push(S("rect", { x: x, y: 430, width: 80, height: 0, rx: 4, fill: cols[i] }, g));
        vls.push(TX(g, x + 10, 422 - h, errs[i].toFixed(2), { "font-size": 16, "font-weight": 800, fill: cols[i], opacity: 0 }));
        TX(g, x + 4, 458, names[i], { "font-size": 14, fill: C.sub });
        if (gfs[i]) gls.push(TX(g, x - 6, 480, gfs[i], { "font-size": 13, fill: C.dim, opacity: 0 }));
      }
      S("line", { x1: 90, y1: 430, x2: 920, y2: 430, stroke: C.line, "stroke-width": 2 }, g);
      var banner = S("g", { opacity: 0 }, g);
      S("rect", { x: 120, y: 170, width: 720, height: 64, rx: 10, fill: "#12251f", stroke: C.teal, "stroke-width": 2 }, banner);
      TX(banner, 145, 198, "ILSVRC 2017 classification winner:", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(banner, 145, 222, "top-5 error 2.251%  (~25% relative over 2.991%)", { "font-size": 16, "font-weight": 800, fill: C.teal });
      return {
        update: function (t) {
          banner.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
          for (var i = 0; i < 4; i++) {
            var e = ease(clamp((t - 0.25 - i * 0.1) / 0.18, 0, 1));
            var h = errs[i] * scale * e;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", 430 - h);
            vls[i].setAttribute("opacity", e);
          }
          for (var q = 0; q < gls.length; q++) gls[q].setAttribute("opacity", ease(clamp((t - 0.65) / 0.15, 0, 1)));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SENet: squeeze, excite, scale", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A tiny gating network rescales every channel of a conv block — ILSVRC 2017 winner for ~10% more params.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();