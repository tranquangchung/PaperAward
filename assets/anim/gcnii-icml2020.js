/* gcnii-icml2020 — animated explainer for Chen, Wei, Huang, Ding & Li,
 * ICML 2020, "Simple and Deep Graph Convolutional Networks" (arXiv 2007.02133).
 * Scenes: 1 over-smoothing; 2 the GCNII layer; 3 the beta schedule;
 * 4 depth ablation (Table 3, Cora); 5 accuracy vs degree (Figure 1);
 * 6 headline — new SOTA with a 64-layer GCN.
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
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc", gold: "#eab308"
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
  function curve(g, pts, col, wdt) {
    var d = "M" + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L");
    return S("path", { d: d, fill: "none", stroke: col, "stroke-width": wdt || 3, "stroke-linecap": "round" }, g);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- scene 1: over-smoothing ---- */
  step("Stack too many averaging layers and every node drifts toward the same vector — the input signal is erased",
    "Over-smoothing: a 64-layer GCN scores 28.7% on Cora vs 81.1% at 2 layers.",
    function (g) {
      var NODES = [[120, 200], [210, 170], [300, 200], [150, 290], [250, 260], [350, 280], [180, 380], [300, 370]];
      var EDGES = [[0, 1], [1, 2], [0, 3], [1, 4], [2, 5], [3, 4], [4, 5], [3, 6], [4, 7], [5, 7], [6, 7]];
      var CLASS = [0, 0, 1, 1, 0, 1, 0, 1];
      function drawGraph(parent, ox, title, col) {
        var g = S("g", { opacity: 0 }, parent);
        TX(g, ox + 205, 128, title, { fill: C.ink, "font-size": 17, "font-weight": 700, "text-anchor": "middle" });
        EDGES.forEach(function (e) {
          S("line", { x1: NODES[e[0]][0] + ox, y1: NODES[e[0]][1], x2: NODES[e[1]][0] + ox, y2: NODES[e[1]][1], stroke: C.line, "stroke-width": 2 }, g);
        });
        var cs = [];
        NODES.forEach(function (n, i) {
          S("circle", { cx: n[0] + ox, cy: n[1], r: 13, fill: CLASS[i] ? C.red : C.teal }, g);
          cs.push(S("circle", { cx: n[0] + ox, cy: n[1], r: 13, fill: "#8b98a5", opacity: 0 }, g));
        });
        return { g: g, cs: cs };
      }
      var A = drawGraph(g, 0, "2 layers — classes still visible");
      var B = drawGraph(g, 470, "64 layers — everyone looks alike");
      var gN = S("g", { opacity: 0 }, g);
      TX(gN, 715, 430, "h(K) converges to a degree-only vector π — input x is forgotten",
        { fill: C.orange, "font-size": 14, "text-anchor": "middle" });
      var gEq = S("g", { opacity: 0 }, g);
      box(gEq, 230, 452, 500, 34, ["Cora: 81.1% (2 layers)  →  60.3% (32)  →  28.7% (64)"], C.line);

      return {
        update: function (t) {
          A.g.setAttribute("opacity", fade(t, 0.02, 0.16));
          B.g.setAttribute("opacity", fade(t, 0.2, 0.36));
          B.cs.forEach(function (c, i) { c.setAttribute("opacity", fade(t, 0.4 + i * 0.03, 0.62 + i * 0.03)); });
          gN.setAttribute("opacity", fade(t, 0.72, 0.85));
          gEq.setAttribute("opacity", fade(t, 0.82, 0.97));
        }
      };
    });

  /* ---- scene 2: the GCNII layer ---- */
  step("One GCNII layer: propagate, re-inject the frozen input, apply a weight shrunk toward the identity, then ReLU",
    "Eqn (5): initial residual αℓ + identity mapping βℓ — both are needed (Figure 2).",
    function (g) {
      var stg = [];
      function stage() { var s = S("g", { opacity: 0 }, g); stg.push(s); return s; }
      box(stage(), 40, 170, 110, 60, ["H(ℓ)"], C.line);
      box(stage(), 205, 170, 150, 60, ["P̃ H(ℓ)", "neighbor average"], C.line);
      box(stage(), 410, 170, 180, 60, ["(1−αℓ)·P̃H(ℓ)", "+ αℓ·H(0)"], C.teal);
      box(stage(), 645, 170, 185, 60, ["× ((1−βℓ)Iₙ + βℓW(ℓ))", "identity mapping"], C.blue);
      box(stage(), 885, 170, 55, 60, ["σ"], C.line);
      var arrows = [];
      arrows.push(arrow(g, 155, 200, 200, 200, C.dim));
      arrows.push(arrow(g, 360, 200, 405, 200, C.dim));
      arrows.push(arrow(g, 595, 200, 640, 200, C.dim));
      arrows.push(arrow(g, 835, 200, 880, 200, C.dim));
      var gH0 = S("g", { opacity: 0 }, g);
      box(gH0, 410, 330, 180, 50, ["H(0) — frozen input"], C.orange);
      TX(gH0, 505, 290, "× αℓ", { fill: C.orange, "font-size": 14 });
      var aH0 = arrow(gH0, 500, 325, 500, 240, C.orange);
      var gOut = S("g", { opacity: 0 }, g);
      arrow(gOut, 912, 235, 912, 290, C.teal);
      box(gOut, 838, 295, 105, 44, ["H(ℓ+1)"], C.teal);
      var gEq = S("g", { opacity: 0 }, g);
      box(gEq, 150, 440, 660, 36, ["H(ℓ+1) = σ( ((1−αℓ)P̃H(ℓ) + αℓH(0)) · ((1−βℓ)Iₙ + βℓW(ℓ)) )"], C.line);

      return {
        update: function (t) {
          for (var i = 0; i < stg.length; i++) {
            stg[i].setAttribute("opacity", fade(t, 0.04 + i * 0.11, 0.16 + i * 0.11));
          }
          arrows.forEach(function (a, i) { a.setAttribute("opacity", fade(t, 0.08 + i * 0.11, 0.2 + i * 0.11)); });
          gH0.setAttribute("opacity", fade(t, 0.5, 0.64));
          aH0.setAttribute("opacity", fade(t, 0.58, 0.7));
          gOut.setAttribute("opacity", fade(t, 0.6, 0.72));
          gEq.setAttribute("opacity", fade(t, 0.74, 0.9));
        }
      };
    });

  /* ---- scene 3: the beta schedule ---- */
  step("βℓ = log(λ/(ℓ+1)) ≈ λ/ℓ shrinks with depth — early layers move freely, deep layers hug the identity",
    "Identity mapping: the layer transform is (1−βℓ)Iₙ + βℓW(ℓ); smaller βℓ = gentler step.",
    function (g) {
      var gAx = S("g", { opacity: 0 }, g);
      var X0 = 130, X1 = 880, Y0 = 150, Y1 = 420;
      S("line", { x1: X0, y1: Y1, x2: X1, y2: Y1, stroke: C.line, "stroke-width": 2 }, gAx);
      S("line", { x1: X0, y1: Y0 - 10, x2: X0, y2: Y1, stroke: C.line, "stroke-width": 2 }, gAx);
      TX(gAx, 505, Y1 + 56, "layer index ℓ (evenly spaced: 1, 2, 4, 8, 16, 32, 64)", { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      TX(gAx, 60, 120, "βℓ  (λ = 1)", { fill: C.dim, "font-size": 14 });
      /* identity reference line at beta = 0 */
      S("line", { x1: X0, y1: Y1, x2: X1, y2: Y1, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4" }, gAx);
      var LAY = [1, 2, 4, 8, 16, 32, 64];
      var pts = [];
      var labels = [];
      LAY.forEach(function (l, i) {
        var x = X0 + (i / (LAY.length - 1)) * (X1 - X0);
        var b = 1 / (l + 1); /* log(l/(l+1)) ~ 1/(l+1) shape, scaled */
        var y = Y1 - (b / 0.55) * (Y1 - Y0);
        pts.push([x, y]);
        S("circle", { cx: x, cy: y, r: 5, fill: C.blue }, gAx);
        TX(gAx, x, Y1 + 26, String(l), { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
        labels.push(TX(gAx, x, y - 12, b.toFixed(2), { fill: C.blue, "font-size": 13, "text-anchor": "middle" }));
      });
      var gC = S("g", { opacity: 0 }, g);
      var crv = curve(gC, pts, C.blue, 3);
      var len = 1200;
      crv.setAttribute("stroke-dasharray", len);
      crv.setAttribute("stroke-dashoffset", len);
      var gN = S("g", { opacity: 0 }, g);
      box(gN, 200, 450, 560, 36, ["βℓ → 0 as ℓ → ∞: deep layers barely leave the identity"], C.line);

      return {
        update: function (t) {
          gAx.setAttribute("opacity", fade(t, 0.02, 0.14));
          var f = fade(t, 0.15, 0.7);
          gC.setAttribute("opacity", 1);
          crv.setAttribute("stroke-dashoffset", len * (1 - f));
          labels.forEach(function (lb, i) {
            lb.setAttribute("opacity", fade(t, 0.2 + i * 0.07, 0.3 + i * 0.07));
          });
          gN.setAttribute("opacity", fade(t, 0.75, 0.9));
        }
      };
    });

  /* ---- scene 4: depth ablation, Table 3 (Cora) ---- */
  step("Cora accuracy vs depth (Table 3): vanilla GCN collapses past 8 layers; GCNII improves all the way to 64",
    "2 → 64 layers: GCN 81.1 → 28.7, GCN + DropEdge 82.8 → 49.5, GCNII 82.2 → 85.5.",
    function (g) {
      var gAx = S("g", { opacity: 0 }, g);
      var X0 = 130, X1 = 880, Y0 = 140, Y1 = 420;
      S("line", { x1: X0, y1: Y1, x2: X1, y2: Y1, stroke: C.line, "stroke-width": 2 }, gAx);
      S("line", { x1: X0, y1: Y0 - 10, x2: X0, y2: Y1, stroke: C.line, "stroke-width": 2 }, gAx);
      var LAY = [2, 4, 8, 16, 32, 64];
      function X(i) { return X0 + (i / (LAY.length - 1)) * (X1 - X0); }
      function Y(v) { return Y1 - ((v - 20) / 70) * (Y1 - Y0); }
      [30, 45, 60, 75, 90].forEach(function (v) {
        var y = Y(v);
        S("line", { x1: X0, y1: y, x2: X1, y2: y, stroke: C.line, "stroke-width": 1 }, gAx);
        TX(gAx, X0 - 12, y + 5, String(v), { fill: C.dim, "font-size": 13, "text-anchor": "end" });
      });
      LAY.forEach(function (l, i) {
        TX(gAx, X(i), Y1 + 26, String(l), { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
      });
      TX(gAx, 505, Y1 + 56, "number of layers", { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      var GCN = [81.1, 80.4, 69.5, 64.9, 60.3, 28.7];
      var GCND = [82.8, 82.0, 75.8, 75.7, 62.5, 49.5];
      var GCNII = [82.2, 82.6, 84.2, 84.6, 85.4, 85.5];
      var series = [
        { v: GCND, col: C.grey, wd: 2 },
        { v: GCN, col: C.red, wd: 3 },
        { v: GCNII, col: C.teal, wd: 3 }
      ];
      var drawn = [];
      series.forEach(function (s) {
        var pts = s.v.map(function (v, i) { return [X(i), Y(v)]; });
        var crv = curve(g, pts, s.col, s.wd);
        crv.setAttribute("stroke-dasharray", 1400);
        crv.setAttribute("stroke-dashoffset", 1400);
        drawn.push(crv);
      });
      var lab = [];
      GCN.forEach(function (v, i) {
        lab.push({ e: TX(g, X(i), Y(v) + 22, v.toFixed(1), { fill: C.red, "font-size": 12, "text-anchor": "middle" }) });
      });
      GCNII.forEach(function (v, i) {
        lab.push({ e: TX(g, X(i), Y(v) - 12, v.toFixed(1), { fill: C.teal, "font-size": 12, "text-anchor": "middle" }) });
      });
      var gL = S("g", { opacity: 0 }, g);
      S("line", { x1: 620, y1: 118, x2: 652, y2: 118, stroke: C.red, "stroke-width": 3 }, gL);
      TX(gL, 660, 123, "GCN", { fill: C.red, "font-size": 13 });
      S("line", { x1: 710, y1: 118, x2: 742, y2: 118, stroke: C.grey, "stroke-width": 2 }, gL);
      TX(gL, 750, 123, "GCN+DropEdge", { fill: C.sub, "font-size": 13 });
      S("line", { x1: 620, y1: 140, x2: 652, y2: 140, stroke: C.teal, "stroke-width": 3 }, gL);
      TX(gL, 660, 145, "GCNII", { fill: C.teal, "font-size": 13 });

      return {
        update: function (t) {
          gAx.setAttribute("opacity", fade(t, 0.02, 0.12));
          drawn.forEach(function (crv, i) {
            crv.setAttribute("stroke-dashoffset", 1400 * (1 - fade(t, 0.1 + i * 0.18, 0.5 + i * 0.18)));
          });
          gL.setAttribute("opacity", fade(t, 0.12, 0.24));
          lab.forEach(function (L, i) {
            L.e.setAttribute("opacity", fade(t, 0.2 + (i % 6) * 0.1, 0.34 + (i % 6) * 0.1));
          });
        }
      };
    });

  /* ---- scene 5: accuracy vs degree (Figure 1) ---- */
  step("Figure 1: over-smoothing hits hubs first — deep GCN accuracy collapses for high-degree nodes",
    "64-layer GCN cannot classify nodes with degree above 100, while GCNII-64 stays flat.",
    function (g) {
      var gAx = S("g", { opacity: 0 }, g);
      var X0 = 130, X1 = 880, Y0 = 150, Y1 = 420;
      S("line", { x1: X0, y1: Y1, x2: X1, y2: Y1, stroke: C.line, "stroke-width": 2 }, gAx);
      S("line", { x1: X0, y1: Y0 - 10, x2: X0, y2: Y1, stroke: C.line, "stroke-width": 2 }, gAx);
      [0.25, 0.5, 0.75, 1.0].forEach(function (v) {
        var y = Y1 - v * (Y1 - Y0);
        S("line", { x1: X0, y1: y, x2: X1, y2: y, stroke: C.line, "stroke-width": 1 }, gAx);
        TX(gAx, X0 - 12, y + 5, v.toFixed(1), { fill: C.dim, "font-size": 13, "text-anchor": "end" });
      });
      var BUCK = ["1", "3", "10", "30", "100", "300", "1000"];
      function X(i) { return X0 + (i / (BUCK.length - 1)) * (X1 - X0); }
      function Y(v) { return Y1 - v * (Y1 - Y0); }
      BUCK.forEach(function (b, i) {
        TX(gAx, X(i), Y1 + 26, b, { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
      });
      TX(gAx, 505, Y1 + 56, "node degree (bucket [2^i, 2^i+1))", { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      var G2 = [0.78, 0.87, 0.9, 0.87, 0.75, 1.0, 1.0];       /* shallow GCN: rises with degree */
      var G64 = [0.13, 0.14, 0.11, 0.05, 0.0, 0.0, 0.0];      /* deep GCN: hubs fail */
      var GII = [0.8, 0.87, 0.93, 1.0, 1.0, 1.0, 1.0];        /* GCNII-64: flat */
      var drawn = [];
      [{ v: G64, col: C.red, wd: 3 }, { v: G2, col: C.orange, wd: 2 }, { v: GII, col: C.teal, wd: 3 }]
        .forEach(function (s) {
          var crv = curve(g, s.v.map(function (v, i) { return [X(i), Y(v)]; }), s.col, s.wd);
          crv.setAttribute("stroke-dasharray", 1400);
          crv.setAttribute("stroke-dashoffset", 1400);
          drawn.push(crv);
        });
      var gL = S("g", { opacity: 0 }, g);
      S("line", { x1: 600, y1: 118, x2: 632, y2: 118, stroke: C.teal, "stroke-width": 3 }, gL);
      TX(gL, 640, 123, "GCNII-64", { fill: C.teal, "font-size": 13 });
      S("line", { x1: 730, y1: 118, x2: 762, y2: 118, stroke: C.red, "stroke-width": 3 }, gL);
      TX(gL, 770, 123, "GCN-64", { fill: C.red, "font-size": 13 });
      S("line", { x1: 600, y1: 140, x2: 632, y2: 140, stroke: C.orange, "stroke-width": 2 }, gL);
      TX(gL, 640, 145, "GCN-2", { fill: C.orange, "font-size": 13 });
      var gNote = S("g", { opacity: 0 }, g);
      TX(gNote, 640, 300, "degree > 100 → GCN-64 accuracy = 0", { fill: C.red, "font-size": 14, "text-anchor": "middle" });

      return {
        update: function (t) {
          gAx.setAttribute("opacity", fade(t, 0.02, 0.12));
          gL.setAttribute("opacity", fade(t, 0.12, 0.24));
          drawn.forEach(function (crv, i) {
            crv.setAttribute("stroke-dashoffset", 1400 * (1 - fade(t, 0.12 + i * 0.16, 0.5 + i * 0.16)));
          });
          gNote.setAttribute("opacity", fade(t, 0.7, 0.85));
        }
      };
    });

  /* ---- scene 6: headline — new SOTA with 64 layers ---- */
  step("Cora semi-supervised accuracy (Table 2): the 64-layer GCNII tops every shallow and deep baseline",
    "Also SOTA on Citeseer 73.4, Pubmed 80.2, and PPI micro-F1 99.53 with a 9-layer model.",
    function (g) {
      var BASE = 430, HH = 250;
      var names = ["GCN", "GAT", "APPNP", "Incep(Drop)", "GCNII"];
      var vals = [81.5, 83.1, 83.3, 83.5, 85.5];
      var w = 88, gap = 44, x0 = 150;
      var bars = [];
      vals.forEach(function (v, i) {
        var gx = x0 + i * (w + gap);
        var grp = S("g", { opacity: 0 }, g);
        var r = S("rect", { x: gx, y: BASE, width: w, height: 0, rx: 4, fill: i === 4 ? C.gold : C.grey }, grp);
        var vt = TX(grp, gx + w / 2, BASE - 8, "", { fill: i === 4 ? C.gold : C.sub, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
        bars.push({ grp: grp, r: r, v: v, vt: vt });
        TX(g, gx + w / 2, BASE + 24, names[i], { fill: i === 4 ? C.gold : C.dim, "font-size": 13, "text-anchor": "middle", "font-weight": i === 4 ? 800 : 400 });
      });
      var gL = S("g", { opacity: 0 }, g);
      TX(gL, 60, 130, "Cora accuracy (%)", { fill: C.dim, "font-size": 14 });
      var gN = S("g", { opacity: 0 }, g);
      box(gN, 200, 466, 560, 28, ["New SOTA on Cora · Citeseer · Pubmed · PPI — 64 layers deep"], C.line);
      TX(gL, 60, 155, "GCNII uses 64 layers; all baselines ≤ 64 too — depth itself is the point", { fill: C.dim, "font-size": 13 });

      return {
        update: function (t) {
          gL.setAttribute("opacity", fade(t, 0.02, 0.12));
          bars.forEach(function (b, i) {
            var f = fade(t, 0.08 + i * 0.1, 0.3 + i * 0.1);
            var h = ((b.v - 75) / 15) * HH * f;
            b.r.setAttribute("height", Math.max(0, h)); b.r.setAttribute("y", BASE - Math.max(0, h));
            b.vt.setAttribute("y", BASE - Math.max(0, h) - 8);
            b.vt.textContent = f > 0.85 ? b.v.toFixed(1) : "";
            b.grp.setAttribute("opacity", Math.min(1, f * 2));
          });
          gN.setAttribute("opacity", fade(t, 0.75, 0.9));
        }
      };
    });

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
    TX(svg, 40, 54, "GCNII — Making Graph Convolutional Networks Truly Deep", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chen, Wei, Huang, Ding & Li — ICML 2020 (arXiv 2007.02133)",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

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