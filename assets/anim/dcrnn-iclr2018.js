/* dcrnn-iclr2018 — animated explainer for Li, Yu, Shahabi, Liu, ICLR 2018,
 * "Diffusion Convolutional Recurrent Neural Network: Data-Driven Traffic
 * Forecasting" (arXiv 1707.01926).
 * Scenes: 1 network vs Euclidean correlation; 2 road graph + random walk with
 * restart; 3 bidirectional diffusion convolution; 4 the DCGRU cell;
 * 5 encoder-decoder + scheduled sampling; 6 headline METR-LA/PEMS-BAY MAE.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 16 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function fade(t, a, b) { return ease((t - a) / (b - a)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function arrow(g, x1, y1, x2, y2, col) {
    var grp = S("g", { opacity: 0 }, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a - 0.5)) + " " + (y2 - 8 * Math.sin(a - 0.5)) +
         " L" + (x2 - 8 * Math.cos(a + 0.5)) + " " + (y2 - 8 * Math.sin(a + 0.5)) + " Z",
      fill: col || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, lines, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: col || C.line, "stroke-width": 2 }, g);
    var out = [];
    lines.forEach(function (ln, i) {
      out.push(TX(g, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * 20 + 5, ln,
        { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
    });
    return out;
  }

  function makeCounters(parent, defs) {
    var g = S("g", {}, parent);
    var bigs = defs.map(function (d) {
      var t = TX(g, d.x, 442, "0", { "font-size": 38, "font-weight": 800, fill: d.c, "text-anchor": "middle" });
      TX(g, d.x, 468, d.label, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return t;
    });
    return {
      set: function (vals) { bigs.forEach(function (b, i) { b.textContent = vals[i]; }); },
      hide: function (v) { bigs[v].textContent = ""; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ SCENE 1: network vs the Euclidean ruler ============ */
  step("Road 1 and road 2 move together; road 3 diverges despite being meters away — correlation follows the network.",
    "Li, Yu, Shahabi, Liu — ICLR 2018",
    function (g) {
      S("line", { x1: 110, y1: 130, x2: 110, y2: 410, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: 110, y1: 410, x2: 870, y2: 410, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 60, 270, "speed", { "font-size": 14, fill: C.dim, transform: "rotate(-90 60 270)", "text-anchor": "middle" });
      TX(g, 862, 432, "time", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      function pts(base, f) {
        var p = [];
        for (var i = 0; i <= 84; i++) p.push((116 + i * 9) + "," + (base + 30 * Math.sin(i / 7) * f));
        return p.join(" ");
      }
      var g1 = S("g", { opacity: 0 }, g);
      S("polyline", { points: pts(200, 1), fill: "none", stroke: C.blue, "stroke-width": 3 }, g1);
      TX(g1, 128, 150, "road 1", { "font-size": 15, fill: C.blue });
      var g2 = S("g", { opacity: 0 }, g);
      S("polyline", { points: pts(290, 0.92), fill: "none", stroke: C.teal, "stroke-width": 3 }, g2);
      TX(g2, 128, 246, "road 2", { "font-size": 15, fill: C.teal });
      var p3 = [];
      for (var i = 0; i <= 84; i++) p3.push((116 + i * 9) + "," + (370 + 26 * Math.sin(i / 5 + 1.6) + 10 * Math.sin(i / 2.2)));
      var g3 = S("g", { opacity: 0 }, g);
      S("polyline", { points: p3.join(" "), fill: "none", stroke: C.orange, "stroke-width": 3 }, g3);
      TX(g3, 128, 336, "road 3", { "font-size": 15, fill: C.orange });
      var n1 = TX(g, 130, 152, "", { "font-size": 0 });
      n1.textContent = "road 1 & road 2: two carriageways of one highway — congestion travels together";
      n1.setAttribute("y", 122); n1.setAttribute("font-size", 15); n1.setAttribute("fill", C.sub);
      var n2 = TX(g, 480, 442, "", { "font-size": 15, "text-anchor": "middle" });
      n2.textContent = "road 3: the opposite carriageway, meters away on a ruler — almost no correlation";
      var n3 = TX(g, 480, 474, "", { "font-size": 16, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      n3.textContent = "Correlation follows the road network, not the Euclidean ruler.";
      return {
        update: function (t) {
          g1.setAttribute("opacity", fade(t, 0, 0.15));
          g2.setAttribute("opacity", fade(t, 0.14, 0.3));
          g3.setAttribute("opacity", fade(t, 0.28, 0.46));
          n1.setAttribute("opacity", fade(t, 0.2, 0.36));
          n2.setAttribute("opacity", fade(t, 0.46, 0.62));
          n3.setAttribute("opacity", fade(t, 0.66, 0.85));
        }
      };
    });

  /* ============ SCENE 2: road graph + random walk with restart ============ */
  step("Sensors are nodes, one-way roads are directed edges; a random walker with restart keeps mass near its origin.",
    "Li, Yu, Shahabi, Liu — ICLR 2018",
    function (g) {
      var nodes = {
        A: [150, 270], B: [310, 200], C: [470, 270], D: [630, 200], E: [470, 370]
      };
      var edges = [["A", "B"], ["B", "C"], ["C", "D"], ["B", "E"], ["E", "C"]];
      var eEls = [];
      edges.forEach(function (e) {
        var a = nodes[e[0]], b = nodes[e[1]];
        var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy);
        var x1 = a[0] + dx / L * 20, y1 = a[1] + dy / L * 20;
        var x2 = b[0] - dx / L * 22, y2 = b[1] - dy / L * 22;
        eEls.push(arrow(g, x1, y1, x2, y2, C.grey));
      });
      var nEls = [];
      Object.keys(nodes).forEach(function (k) {
        var p = nodes[k];
        var circ = S("circle", { cx: p[0], cy: p[1], r: 16, fill: "#141b23", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
        var lab = TX(g, p[0], p[1] + 5, k, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        nEls.push([circ, lab]);
      });
      TX(g, 150, 430, "one-way roads → directed edges", { "font-size": 15, fill: C.dim });
      /* right panel: stationary mass from A */
      TX(g, 800, 152, "mass from sensor A  (α = 0.5)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var bars = [], vals = [["A", 0.5], ["B", 0.25], ["C", 0.125]];
      vals.forEach(function (v, i) {
        var x = 700 + i * 72, h = v[1] * 260, y = 360 - h;
        bars.push(S("rect", { x: x, y: 360, width: 44, height: 0, rx: 4, fill: i === 0 ? C.teal : C.grey, opacity: 0 }, g));
        bars.push(TX(g, x + 22, y - 8, String(v[1]), { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        bars.push(TX(g, x + 22, 384, "at " + v[0], { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      });
      S("line", { x1: 690, y1: 360, x2: 918, y2: 360, stroke: C.line, "stroke-width": 1 }, g);
      var walker = S("circle", { cx: 150, cy: 270, r: 7, fill: C.orange, opacity: 0 }, g);
      var note = TX(g, 480, 462, "", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      note.textContent = "Restart α pins the walker home, so influence decays geometrically along the road: 0.5, 0.25, 0.125 …";
      return {
        update: function (t) {
          var fn = fade(t, 0, 0.14);
          nEls.forEach(function (e) { e.forEach(function (x) { x.setAttribute("opacity", fn); }); });
          var fe = fade(t, 0.1, 0.26);
          eEls.forEach(function (e) { e.setAttribute("opacity", fe); });
          var fb = fade(t, 0.5, 0.72);
          bars.forEach(function (e, i) {
            var k = Math.floor(i / 3);
            e.setAttribute("opacity", fb);
            if (i % 3 === 0) {
              var v = vals[k][1], h = v * 260 * fb;
              e.setAttribute("height", h);
              e.setAttribute("y", 360 - h);
            }
            if (i % 3 === 1) e.setAttribute("y", 360 - vals[k][1] * 260 * fb - 8);
          });
          var fw = fade(t, 0.26, 0.44);
          walker.setAttribute("opacity", fw);
          var wt = clamp((t - 0.26) / 0.24, 0, 1) * 2; /* A→B→near-C */
          if (wt <= 1) {
            walker.setAttribute("cx", lerp(150, 310, wt));
            walker.setAttribute("cy", lerp(270, 200, wt));
          } else {
            walker.setAttribute("cx", lerp(310, 441, wt - 1));
            walker.setAttribute("cy", lerp(200, 257, wt - 1));
          }
          note.setAttribute("opacity", fade(t, 0.74, 0.9));
        }
      };
    });

  /* ============ SCENE 3: bidirectional diffusion convolution ============ */
  step("Each node aggregates K-step random walks in both directions; θ makes the mixture learnable.",
    "Li, Yu, Shahabi, Liu — ICLR 2018",
    function (g) {
      var eq = TX(g, 480, 132, "X ⋆θ f  =  Σ (k=0…K−1)  [ θₖ¹ (Dₒ⁻¹W)ᵏ  +  θₖ² (Dᵢ⁻¹Wᵀ)ᵏ ]  X",
        { "font-size": 19, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var s = S("circle", { cx: 480, cy: 300, r: 26, fill: "#14202b", stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);
      var sl = TX(g, 480, 306, "s", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var f1 = S("circle", { cx: 660, cy: 240, r: 18, fill: "#141b23", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var f2 = S("circle", { cx: 810, cy: 185, r: 18, fill: "#141b23", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var b1 = S("circle", { cx: 300, cy: 360, r: 18, fill: "#141b23", stroke: C.purple, "stroke-width": 2, opacity: 0 }, g);
      var b2 = S("circle", { cx: 160, cy: 415, r: 18, fill: "#141b23", stroke: C.purple, "stroke-width": 2, opacity: 0 }, g);
      var aF1 = arrow(g, 503, 289, 643, 247, C.teal);
      var aF2 = arrow(g, 677, 232, 793, 191, C.teal);
      var aB1 = arrow(g, 322, 352, 460, 309, C.purple);
      var aB2 = arrow(g, 178, 408, 282, 368, C.purple);
      var lF = TX(g, 700, 300, "downstream walk  (Dₒ⁻¹W)ᵏ", { "font-size": 15, fill: C.teal, opacity: 0 });
      var lB = TX(g, 120, 300, "upstream walk  (Dᵢ⁻¹Wᵀ)ᵏ", { "font-size": 15, fill: C.purple, opacity: 0 });
      var note = TX(g, 480, 462, "", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      note.textContent = "Congestion flows one way: two directions need two transition matrices. K = 3, θ learned end-to-end, cost O(K|E|).";
      return {
        update: function (t) {
          eq.setAttribute("opacity", fade(t, 0, 0.16));
          var fs = fade(t, 0.12, 0.26);
          s.setAttribute("opacity", fs); sl.setAttribute("opacity", fs);
          var ft = fade(t, 0.24, 0.44);
          f1.setAttribute("opacity", ft); f2.setAttribute("opacity", ft);
          aF1.setAttribute("opacity", ft); aF2.setAttribute("opacity", ft);
          lF.setAttribute("opacity", fade(t, 0.38, 0.52));
          var pu = fade(t, 0.46, 0.66);
          b1.setAttribute("opacity", pu); b2.setAttribute("opacity", pu);
          aB1.setAttribute("opacity", pu); aB2.setAttribute("opacity", pu);
          lB.setAttribute("opacity", fade(t, 0.6, 0.74));
          note.setAttribute("opacity", fade(t, 0.76, 0.9));
        }
      };
    });
  /* ============ SCENE 4: the DCGRU cell ============ */
  step("Inside the cell, every matrix product of a GRU becomes a diffusion convolution over the graph.",
    "Li, Yu, Shahabi, Liu — ICLR 2018",
    function (g) {
      var bX = box(g, 50, 160, 170, 56, ["Xₜ  graph signal", "(speeds + flow)"]);
      var bH = box(g, 50, 330, 170, 56, ["Hₜ₋₁  past states", "from previous step"]);
      var cellRect = S("rect", { x: 300, y: 140, width: 400, height: 270, rx: 10, fill: "#101820", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var cellLab = TX(g, 500, 168, "DCGRU cell", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var rB = box(g, 320, 186, 360, 44, ["reset gate   rₜ = σ( DC([H, X]) )"]);
      var zB = box(g, 320, 244, 360, 44, ["update gate   zₜ = σ( DC([H, X]) )"]);
      var cB = box(g, 320, 302, 360, 44, ["candidate   c̃ₜ = tanh( DC([H, X]) )"]);
      var upd = TX(g, 500, 388, "hₜ = zₜ ⊙ hₜ₋₁ + (1 − zₜ) ⊙ c̃ₜ",
        { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var bO = box(g, 760, 240, 150, 56, ["hₜ", "→ next step"]);
      var aX = arrow(g, 224, 190, 296, 204, C.blue);
      var aH = arrow(g, 224, 356, 296, 342, C.blue);
      var aO = arrow(g, 704, 268, 756, 268, C.teal);
      var note = TX(g, 480, 462, "", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      note.textContent = "DC = diffusion convolution: instead of W·h, each gate reads a K-step two-direction walk over the road graph.";
      return {
        update: function (t) {
          var f1 = fade(t, 0, 0.14);
          bX.forEach(function (e) { e.setAttribute("opacity", f1); });
          bH.forEach(function (e) { e.setAttribute("opacity", f1); });
          aX.setAttribute("opacity", f1); aH.setAttribute("opacity", f1);
          var f2 = fade(t, 0.14, 0.3);
          cellRect.setAttribute("opacity", f2);
          cellLab.setAttribute("opacity", f2);
          var f3 = fade(t, 0.28, 0.44);
          rB.forEach(function (e) { e.setAttribute("opacity", f3); });
          var f4 = fade(t, 0.42, 0.56);
          zB.forEach(function (e) { e.setAttribute("opacity", f4); });
          var f5 = fade(t, 0.56, 0.7);
          cB.forEach(function (e) { e.setAttribute("opacity", f5); });
          upd.setAttribute("opacity", fade(t, 0.68, 0.8));
          var f6 = fade(t, 0.78, 0.9);
          aO.setAttribute("opacity", f6);
          bO.forEach(function (e) { e.setAttribute("opacity", f6); });
          note.setAttribute("opacity", fade(t, 0.84, 0.96));
        }
      };
    });

  /* ============ SCENE 5: encoder-decoder + scheduled sampling ============ */
  step("Encoder reads the past, decoder rolls forecasts forward; scheduled sampling feeds it its own predictions.",
    "Li, Yu, Shahabi, Liu — ICLR 2018",
    function (g) {
      var enc = box(g, 90, 180, 210, 86, ["Encoder", "DCGRU stack × L"]);
      var dec = box(g, 640, 180, 210, 86, ["Decoder", "DCGRU stack × L"]);
      var aED = arrow(g, 306, 223, 630, 223, C.teal);
      TX(g, 469, 210, "copy final state", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var cpLab = g.lastChild;
      TX(g, 195, 306, "past speeds (T steps)", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var encIn = g.lastChild;
      var aEncIn = arrow(g, 195, 292, 195, 270, C.blue);
      TX(g, 745, 306, "<GO> + own predictions", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var decIn = g.lastChild;
      var aDecIn = arrow(g, 745, 292, 745, 270, C.orange);
      S("path", { d: "M 850 214 C 902 218 902 262 856 258", fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      var loop = g.lastChild;
      S("path", { d: "M 856 258 L 866 252 L 866 264 Z", fill: C.orange, opacity: 0 }, g);
      var loopHead = g.lastChild;
      TX(g, 745, 152, "forecast Ŷ: 15 / 30 / 60 min ahead", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var outLab = g.lastChild;
      var aOut = arrow(g, 745, 178, 745, 162, C.teal);
      /* epsilon decay plot */
      S("line", { x1: 100, y1: 470, x2: 420, y2: 470, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: 100, y1: 470, x2: 100, y2: 330, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 92, 338, "ε", { "font-size": 16, fill: C.orange, "font-weight": 700, "text-anchor": "end", opacity: 0 });
      var epsLab = g.lastChild;
      TX(g, 414, 488, "training time", { "font-size": 13, fill: C.dim, "text-anchor": "end", opacity: 0 });
      var epsTx = g.lastChild;
      var pE = [];
      for (var i = 0; i <= 64; i++) pE.push((104 + i * 4.9) + "," + (466 - 130 * Math.exp(-3.2 * i / 64)));
      var epsCurve = S("polyline", { points: pE.join(" "), fill: "none", stroke: C.orange, "stroke-width": 3, opacity: 0 }, g);
      var n1 = TX(g, 470, 372, "Training: feed truth with prob ε, own prediction otherwise.", { "font-size": 14, fill: C.ink, opacity: 0 });
      var n2 = TX(g, 470, 396, "ε decays over training, so the decoder learns to recover from", { "font-size": 14, fill: C.ink, opacity: 0 });
      var n3 = TX(g, 470, 420, "its own mistakes instead of drifting on its errors.", { "font-size": 14, fill: C.ink, opacity: 0 });
      return {
        update: function (t) {
          var f1 = fade(t, 0, 0.14);
          enc.forEach(function (e) { e.setAttribute("opacity", f1); });
          encIn.setAttribute("opacity", f1); aEncIn.setAttribute("opacity", f1);
          var f2 = fade(t, 0.12, 0.26);
          dec.forEach(function (e) { e.setAttribute("opacity", f2); });
          aED.setAttribute("opacity", f2); cpLab.setAttribute("opacity", f2);
          var f3 = fade(t, 0.24, 0.38);
          decIn.setAttribute("opacity", f3); aDecIn.setAttribute("opacity", f3);
          loop.setAttribute("opacity", f3); loopHead.setAttribute("opacity", f3);
          outLab.setAttribute("opacity", fade(t, 0.36, 0.5));
          aOut.setAttribute("opacity", fade(t, 0.36, 0.5));
          var f4 = fade(t, 0.46, 0.68);
          epsCurve.setAttribute("opacity", f4);
          epsLab.setAttribute("opacity", f4); epsTx.setAttribute("opacity", f4);
          n1.setAttribute("opacity", fade(t, 0.6, 0.74));
          n2.setAttribute("opacity", fade(t, 0.7, 0.84));
          n3.setAttribute("opacity", fade(t, 0.8, 0.94));
        }
      };
    });

  /* ============ SCENE 6: headline result ============ */
  step("One-hour MAE on METR-LA and PEMS-BAY: DCRNN beats the best baseline by 12–15%.",
    "Li, Yu, Shahabi, Liu — ICLR 2018",
    function (g) {
      var lg1 = S("rect", { x: 330, y: 108, width: 16, height: 16, rx: 3, fill: C.red, opacity: 0 }, g);
      var lg1t = TX(g, 352, 121, "FC-LSTM", { "font-size": 15, fill: C.sub, opacity: 0 });
      var lg2 = S("rect", { x: 452, y: 108, width: 16, height: 16, rx: 3, fill: C.teal, opacity: 0 }, g);
      var lg2t = TX(g, 474, 121, "DCRNN", { "font-size": 15, fill: C.sub, opacity: 0 });
      var defs = [
        { x: 170, v: 4.37, c: C.red, lab: "4.37" },
        { x: 246, v: 3.60, c: C.teal, lab: "3.60" },
        { x: 420, v: 2.37, c: C.red, lab: "2.37" },
        { x: 496, v: 2.07, c: C.teal, lab: "2.07" }
      ];
      var bars = defs.map(function (d) {
        var h = d.v * 52;
        return {
          r: S("rect", { x: d.x, y: 400, width: 56, height: 0, rx: 4, fill: d.c, opacity: 0 }, g),
          t: TX(g, d.x + 28, 400 - h - 8, d.lab, { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 }),
          h: h
        };
      });
      S("line", { x1: 140, y1: 400, x2: 580, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      var gl1 = TX(g, 236, 426, "METR-LA (207 sensors)", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var gl2 = TX(g, 486, 426, "PEMS-BAY (325 sensors)", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var fn = TX(g, 40, 466, "MAE @ 60 min; DCRNN also wins at 15 and 30 min (Table 1).",
        { "font-size": 14, fill: C.dim, opacity: 0 });
      var counters = makeCounters(g, [
        { x: 660, c: C.teal, label: "MAE gain vs baseline" },
        { x: 850, c: C.ink, label: "METR-LA MAE @60 min" }
      ]);
      counters.hide(0); counters.hide(1);
      return {
        update: function (t) {
          var fl = fade(t, 0, 0.12);
          [lg1, lg1t, lg2, lg2t].forEach(function (e) { e.setAttribute("opacity", fl); });
          bars.forEach(function (b, i) {
            var fb = fade(t, 0.1 + i * 0.1, 0.24 + i * 0.1);
            b.r.setAttribute("opacity", fb);
            b.r.setAttribute("height", b.h * fb);
            b.r.setAttribute("y", 400 - b.h * fb);
            b.t.setAttribute("opacity", fade(t, 0.2 + i * 0.1, 0.32 + i * 0.1));
          });
          gl1.setAttribute("opacity", fade(t, 0.3, 0.42));
          gl2.setAttribute("opacity", fade(t, 0.42, 0.54));
          fn.setAttribute("opacity", fade(t, 0.6, 0.72));
          if (t >= 0.72) counters.set(["12–15%", "3.60"]);
          else { counters.hide(0); counters.hide(1); }
        }
      };
    });

  /* ============ engine (same as the other paper animations) ============ */
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "DCRNN", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Li, Yu, Shahabi, Liu, ICLR 2018 — forecasting traffic as diffusion on a road graph",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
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