/* synint-icml2017 — animated explainer for Zenke, Poole & Ganguli, ICML 2017,
 * "Continual Learning Through Synaptic Intelligence" (arXiv 1703.04200).
 * Scenes: 1 forgetting in parameter space; 2 online importance omega;
 * 3 the quadratic surrogate; 4 SI vs EWC; 5 the Hessian limit;
 * 6 headline — permuted MNIST + split CIFAR.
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
  function curve(g, pts, col, wdt) {
    var d = "M" + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L");
    return S("path", { d: d, fill: "none", stroke: col, "stroke-width": wdt || 3, "stroke-linecap": "round" }, g);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- scene 1: forgetting in parameter space ---- */
  step("Plain descent on Task 2 leaves Task 1 behind — unless its key weights are pinned",
    "Catastrophic forgetting: the new optimum sits on the old task's slope.",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      S("ellipse", { cx: 300, cy: 240, rx: 160, ry: 95, fill: C.teal, opacity: 0.10 }, g1);
      S("ellipse", { cx: 300, cy: 240, rx: 160, ry: 95, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0.5, "stroke-dasharray": "6 5" }, g1);
      S("ellipse", { cx: 300, cy: 240, rx: 90, ry: 52, fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0.35 }, g1);
      TX(g1, 300, 128, "L₁ low here", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
      var s0 = S("circle", { cx: 185, cy: 160, r: 6, fill: C.ink }, g1);
      TX(g1, 150, 148, "θ(t₀)", { fill: C.ink, "font-size": 15 });
      var a1 = arrow(g1, 205, 178, 280, 240, C.orange);
      var s1 = S("circle", { cx: 290, cy: 250, r: 7, fill: C.orange }, g1);
      TX(g1, 185, 315, "θ(t₁) — Task 1 solved", { fill: C.orange, "font-size": 15 });

      var g2 = S("g", { opacity: 0 }, g);
      S("ellipse", { cx: 660, cy: 360, rx: 160, ry: 95, fill: C.blue, opacity: 0.10 }, g2);
      S("ellipse", { cx: 660, cy: 360, rx: 160, ry: 95, fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0.5, "stroke-dasharray": "6 5" }, g2);
      S("ellipse", { cx: 660, cy: 360, rx: 90, ry: 52, fill: "none", stroke: C.blue, "stroke-width": 1.5, opacity: 0.35 }, g2);
      TX(g2, 760, 295, "L₂ low here", { fill: C.blue, "font-size": 15, "text-anchor": "middle" });
      var a2 = arrow(g2, 310, 262, 620, 350, C.red);
      var s2 = S("circle", { cx: 630, cy: 360, r: 7, fill: C.red }, g2);
      TX(g2, 610, 400, "θ(t₂): L₂ low…", { fill: C.red, "font-size": 15 });
      TX(g2, 610, 422, "…L₁ explodes", { fill: C.red, "font-size": 15, "font-weight": 700 });

      var g3 = S("g", { opacity: 0 }, g);
      var s3 = S("circle", { cx: 465, cy: 305, r: 8, fill: C.orange, stroke: "#fff", "stroke-width": 2 }, g3);
      TX(g3, 420, 275, "SI's θ(t₂)", { fill: C.orange, "font-size": 16, "font-weight": 700 });
      TX(g3, 380, 470, "SI pins the weights that mattered for Task 1 → lands here instead ✓",
        { fill: C.ink, "font-size": 15 });
      var a3 = arrow(g3, 330, 275, 445, 300, C.orange);

      return {
        update: function (t) {
          g1.setAttribute("opacity", fade(t, 0, 0.25));
          a1.setAttribute("opacity", fade(t, 0.12, 0.3));
          g2.setAttribute("opacity", fade(t, 0.35, 0.6));
          a2.setAttribute("opacity", fade(t, 0.45, 0.65));
          g3.setAttribute("opacity", fade(t, 0.7, 0.9));
          a3.setAttribute("opacity", fade(t, 0.7, 0.9));
        }
      };
    });

  /* ---- scene 2: online importance ---- */
  step("Importance ωₖ is free: just sum gₖ·θ′ₖ while SGD already runs",
    "One line of bookkeeping per update — no stored data, no Fisher matrix.",
    function (g) {
      TX(g, 70, 140, "Task 1 training: credit accumulating", { fill: C.sub, "font-size": 16 });
      var rows = [
        { lab: "param a", col: C.teal, w: 300, v: "ωₖ = 3.0", note: "small motion, big effect" },
        { lab: "param b", col: C.blue, w: 90, v: "ωₖ = 0.5", note: "moved a lot for less" },
        { lab: "param c", col: C.grey, w: 22, v: "ωₖ = 0.1", note: "barely used" }
      ];
      var bars = [], vals = [], notes = [];
      rows.forEach(function (r, i) {
        var y = 175 + i * 78;
        TX(g, 70, y + 22, r.lab, { fill: C.ink, "font-size": 15 });
        S("line", { x1: 170, y1: y + 16, x2: 540, y2: y + 16, stroke: C.line, "stroke-width": 14, "stroke-linecap": "round" }, g);
        bars.push(S("rect", { x: 170, y: y + 6, width: 0, height: 20, rx: 8, fill: r.col }, g));
        vals.push(TX(g, 170, y - 12, r.v, { fill: r.col, "font-size": 14, opacity: 0 }));
        notes.push(TX(g, 170, y + 48, r.note, { fill: C.dim, "font-size": 13, opacity: 0 }));
      });
      var card = box(g, 600, 160, 300, 170, [
        "ωₖ = ∫ gₖ(t) θ′ₖ(t) dt",
        "",
        "running sum:  ωₖ += gₖ·θ′ₖ",
        "zeroed after each task"
      ], C.teal);
      var eq = TX(g, 600, 375, "both gradients and steps", { fill: C.dim, "font-size": 14 });
      var eq2 = TX(g, 600, 397, "are already computed —", { fill: C.dim, "font-size": 14 });
      var eq3 = TX(g, 600, 419, "this is pure bookkeeping", { fill: C.dim, "font-size": 14 });
      var note = TX(g, 70, 470, "ω alone is inflated by SGD noise — the (Δω)² + ξ fix comes next",
        { fill: C.orange, "font-size": 14, opacity: 0 });
      return {
        update: function (t) {
          rows.forEach(function (r, i) {
            var f = fade(t, 0.1 + i * 0.14, 0.32 + i * 0.14);
            bars[i].setAttribute("width", r.w * f);
            vals[i].setAttribute("x", 170 + r.w * f + 10);
            vals[i].setAttribute("opacity", f);
            notes[i].setAttribute("opacity", fade(t, 0.4 + i * 0.14, 0.6 + i * 0.14));
          });
          note.setAttribute("opacity", fade(t, 0.75, 0.95));
        }
      };
    });

  /* ---- scene 3: the quadratic surrogate ---- */
  step("The penalty quadratic is chosen to match what the descent actually did",
    "Three matching conditions fix the quadratic — it is not the Hessian at the minimum.",
    function (g) {
      var black = [[140, 170], [200, 218], [260, 254], [320, 300], [380, 344], [425, 372]];
      function para(k) {
        var pts = [];
        for (var x = 140; x <= 425; x += 6) {
          var y = 378 - k * (x - 425) * (x - 425);
          if (y < 128) continue;
          pts.push([x, y]);
        }
        return pts;
      }
      S("line", { x1: 110, y1: 420, x2: 470, y2: 420, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 110, y1: 420, x2: 110, y2: 140, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 96, 430, "L", { fill: C.dim, "font-size": 15, "text-anchor": "end" });
      TX(g, 470, 440, "θ", { fill: C.dim, "font-size": 15, "text-anchor": "end" });
      var cb = curve(g, black, C.ink, 3); cb.setAttribute("opacity", 0);
      var cg = curve(g, para(0.0026), C.teal, 3); cg.setAttribute("opacity", 0);
      var cp = curve(g, para(0.0075), C.purple, 2.5); cp.setAttribute("stroke-dasharray", "7 6"); cp.setAttribute("opacity", 0);
      var s0 = S("circle", { cx: 140, cy: 170, r: 5, fill: C.ink }, g);
      var se = S("circle", { cx: 425, cy: 375, r: 6, fill: C.teal }, g);
      TX(g, 95, 162, "θ(0)", { fill: C.ink, "font-size": 14, "text-anchor": "end" });
      TX(g, 400, 400, "θ(T)", { fill: C.teal, "font-size": 14 });
      var lg1 = TX(g, 140, 148, "— original descent", { fill: C.ink, "font-size": 13, opacity: 0 });
      var lg2 = TX(g, 290, 148, "— surrogate (SI)", { fill: C.teal, "font-size": 13, opacity: 0 });
      var lg3 = TX(g, 140, 462, "--- Hessian at minimum", { fill: C.purple, "font-size": 13, opacity: 0 });

      var gCards = S("g", { opacity: 0 }, g);
      box(gCards, 530, 140, 370, 66, ["1.  total loss drop  L(θ(0)) − L(θ(T))", "must match"], C.teal);
      box(gCards, 530, 222, 370, 66, ["2.  net motion  θ(0) − θ(T)", "must match"], C.teal);
      box(gCards, 530, 304, 370, 66, ["3.  minimum sits at the endpoint θ(T)", "must match"], C.teal);
      box(gCards, 530, 386, 370, 84, [
        "penalty:  c Σₖ Ωₖ (anchorₖ − θₖ)²",
        "3 conditions → unique quadratic"
      ], C.orange);
      return {
        update: function (t) {
          cb.setAttribute("opacity", fade(t, 0, 0.18));
          lg1.setAttribute("opacity", fade(t, 0.08, 0.2));
          cg.setAttribute("opacity", fade(t, 0.22, 0.4));
          lg2.setAttribute("opacity", fade(t, 0.3, 0.42));
          cp.setAttribute("opacity", fade(t, 0.44, 0.6));
          lg3.setAttribute("opacity", fade(t, 0.5, 0.62));
          gCards.setAttribute("opacity", fade(t, 0.62, 0.95));
        }
      };
    });

  /* ---- scene 4: SI vs EWC ---- */
  step("Same quadratic memory — different sources for 'importance'",
    "EWC looks at the minimum offline; SI listens to the whole walk, online.",
    function (g) {
      box(g, 70, 130, 390, 210, [
        "EWC  (Kirkpatrick et al., 2017)",
        "",
        "importance = diagonal Fisher",
        "computed offline at the minimum",
        "needs the old task's setup / data"
      ], C.grey);
      box(g, 500, 130, 390, 210, [
        "Synaptic Intelligence",
        "",
        "importance = ∫ gₖ θ′ₖ dt",
        "accumulated online during training",
        "only a boundary update per task"
      ], C.blue);
      var vs = TX(g, 480, 245, "vs", { fill: C.dim, "font-size": 22, "text-anchor": "middle", "font-weight": 800 });
      var tl = S("g", { opacity: 0 }, g);
      S("line", { x1: 90, y1: 415, x2: 870, y2: 415, stroke: C.dim, "stroke-width": 2 }, tl);
      S("line", { x1: 480, y1: 398, x2: 480, y2: 432, stroke: C.orange, "stroke-width": 3 }, tl);
      TX(tl, 285, 400, "training task μ", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      TX(tl, 675, 400, "training task μ+1", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      TX(tl, 480, 385, "boundary: ω ← 0,  anchor ← θ", { fill: C.orange, "font-size": 14, "text-anchor": "middle" });
      TX(tl, 480, 462, "Ω keeps summing over all past tasks", { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      return {
        update: function (t) {
          tl.setAttribute("opacity", fade(t, 0.4, 0.8));
        }
      };
    });

  /* ---- scene 5: the Hessian limit ---- */
  step("Why it works: online credit secretly measures curvature",
    "Averaged over random starts, the descent ledger Q equals the Hessian up to scale.",
    function (g) {
      var steps = [
        ["ωₖ = ∫ gₖ θ′ₖ dt   =   diagonal of Q", C.teal],
        ["Q = τ ∫ (dθ/dt)(dθ/dt)ᵀ dt,  t: 0 → ∞   (steady state)", C.blue],
        ["⟨Q⟩ = ½ σ² H    over random initializations", C.purple],
        ["divide by (Δω)² + ξ  →  scale cancels ⇒ curvature, online", C.orange]
      ];
      var gs = [];
      steps.forEach(function (s, i) {
        var y = 135 + i * 84;
        var grp = S("g", { opacity: 0 }, g);
        box(grp, 170, y, 620, 62, [s[0]], s[1]);
        if (i < 3) {
          var a = arrow(grp, 480, y + 62, 480, y + 82, C.dim);
          a.setAttribute("opacity", 1);
        }
        gs.push(grp);
      });
      return {
        update: function (t) {
          gs.forEach(function (grp, i) {
            grp.setAttribute("opacity", fade(t, 0.08 + i * 0.2, 0.26 + i * 0.2));
          });
        }
      };
    });

  /* ---- scene 6: headline results ---- */
  step("SI holds the line on permuted MNIST and matches from-scratch on CIFAR",
    "Permuted MNIST (Fig 4) and split CIFAR-10/100 (Fig 6): consolidation keeps old tasks alive.",
    function (g) {
      /* left: permuted MNIST curves (fraction correct 0.5 -> 1.0) */
      TX(g, 70, 130, "Permuted MNIST — avg accuracy", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      var X0 = 100, X1 = 450, Y0 = 160, Y1 = 400;
      S("line", { x1: X0, y1: Y1, x2: X1, y2: Y1, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: X0, y1: Y1, x2: X0, y2: Y0 - 15, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, X0 - 10, Y1 + 4, "0.5", { fill: C.dim, "font-size": 12, "text-anchor": "end" });
      TX(g, X0 - 10, Y0 + 4, "1.0", { fill: C.dim, "font-size": 12, "text-anchor": "end" });
      TX(g, X1, Y1 + 20, "tasks", { fill: C.dim, "font-size": 13, "text-anchor": "end" });
      function mx(i) { return X0 + (X1 - X0) * (i - 1) / 9; }
      function my(v) { return Y1 - (Y1 - Y0) * (v - 0.5) / 0.5; }
      var jt = S("line", { x1: X0, y1: my(0.985), x2: X1, y2: my(0.985), stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "2 5" }, g);
      jt.setAttribute("opacity", 0);
      var series = [
        { v: [0.99, 0.985, 0.988, 0.99, 0.988, 0.994, 0.99, 0.992, 0.99, 0.988], col: C.blue, w: 3 },
        { v: [0.985, 0.983, 0.985, 0.98, 0.975, 0.98, 0.972, 0.968, 0.97, 0.962], col: "#8b98a5", w: 2.5 },
        { v: [0.98, 0.965, 0.94, 0.88, 0.84, 0.80, 0.745, 0.68, 0.60, 0.55], col: C.teal, w: 3 },
        { v: [0.97, 0.968, 0.975, 0.95, 0.93, 0.91, 0.88, 0.85, 0.82, 0.80], col: C.red, w: 2.5 }
      ];
      var paths = series.map(function (s) {
        var pts = s.v.map(function (v, i) { return [mx(i + 1), my(v)]; });
        var p = curve(g, pts, s.col, s.w);
        p.setAttribute("opacity", 0);
        return p;
      });
      var leg = [
        ["SI (ours)", C.blue], ["EWC", "#8b98a5"], ["SGD", C.teal], ["SGD + dropout", C.red]
      ];
      var legEls = leg.map(function (l, i) {
        var x = 115 + (i % 2) * 165, y = 428 + Math.floor(i / 2) * 22;
        var grp = S("g", { opacity: 0 }, g);
        S("line", { x1: x, y1: y - 4, x2: x + 22, y2: y - 4, stroke: l[1], "stroke-width": 3 }, grp);
        TX(grp, x + 28, y, l[0], { fill: C.sub, "font-size": 12 });
        return grp;
      });

      /* right: split CIFAR-10/100 bars */
      TX(g, 520, 130, "Split CIFAR-10/100 — validation", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      var B0 = 545, BW = 355, BASE = 400, HH = 250;
      S("line", { x1: B0 - 15, y1: BASE, x2: B0 + BW, y2: BASE, stroke: C.line, "stroke-width": 2 }, g);
      var data = [
        [0.43, 0.74, 0.79], [0.55, 0.72, 0.70], [0.58, 0.71, 0.64],
        [0.66, 0.76, 0.73], [0.65, 0.70, 0.68], [0.80, 0.77, 0.73]
      ];
      var cols = [C.blue, C.teal, "#8b98a5"];
      var bars = [];
      data.forEach(function (grpVals, gi) {
        var gx = B0 + 8 + gi * (BW / 6);
        grpVals.forEach(function (v, ci) {
          var w = 14, x = gx + ci * (w + 3);
          bars.push({ r: S("rect", { x: x, y: BASE, width: w, height: 0, fill: cols[ci] }, g), v: v, base: BASE, hh: HH });
        });
        TX(g, gx + 24, BASE + 18, "T" + (gi + 1), { fill: C.dim, "font-size": 11, "text-anchor": "middle" });
      });
      TX(g, B0 + 8 + (BW / 12), BASE + 38, "CIFAR-10", { fill: C.sub, "font-size": 11, "text-anchor": "middle" });
      TX(g, B0 + 8 + BW * 3.5 / 6, BASE + 38, "CIFAR-100, 10 classes / task", { fill: C.sub, "font-size": 11, "text-anchor": "middle" });
      var leg2 = [
        ["fine-tuning", C.blue], ["consolidation", C.teal], ["from scratch", "#8b98a5"]
      ];
      var leg2Els = leg2.map(function (l, i) {
        var x = 560 + i * 125, y = 462;
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: y - 11, width: 14, height: 12, fill: l[1] }, grp);
        TX(grp, x + 20, y, l[0], { fill: C.sub, "font-size": 12 });
        return grp;
      });

      return {
        update: function (t) {
          jt.setAttribute("opacity", fade(t, 0.05, 0.2));
          paths.forEach(function (p, i) { p.setAttribute("opacity", fade(t, 0.1 + i * 0.1, 0.28 + i * 0.1)); });
          legEls.forEach(function (grp, i) { grp.setAttribute("opacity", fade(t, 0.5 + i * 0.04, 0.62 + i * 0.04)); });
          bars.forEach(function (b, i) {
            var f = fade(t, 0.15 + (i % 3) * 0.08 + Math.floor(i / 3) * 0.04, 0.4 + (i % 3) * 0.08 + Math.floor(i / 3) * 0.04);
            var h = b.v * b.hh * f;
            b.r.setAttribute("height", h);
            b.r.setAttribute("y", b.base - h);
          });
          leg2Els.forEach(function (grp, i) { grp.setAttribute("opacity", fade(t, 0.7 + i * 0.05, 0.85 + i * 0.05)); });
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
    TX(svg, 40, 54, "Continual Learning Through Synaptic Intelligence", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zenke, Poole & Ganguli — ICML 2017 (arXiv 1703.04200)",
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