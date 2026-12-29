/* mixup-iclr2018.js — animation for "mixup: Beyond Empirical Risk Minimization"
   Zhang, Cisse, Dauphin, Lopez-Paz — ICLR 2018
   6 scenes: ERM vs mixup toy problem -> blend mechanics -> Beta(alpha) shapes
   -> CIFAR-100 bars -> ImageNet ResNeXt -> headline. Engine copied from resnext-cvpr2017.js */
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function sub(a, b) { return { x: a.x - b.x, y: a.y - b.y }; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  /* card: rounded rect with title + lines of body text */
  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "none", stroke: color, "stroke-width": 1.5 }, g);
    return {
      title: TX(g, x + 14, y + 26, "", { "font-size": 15, "font-weight": 700, fill: color }),
      line: function (i, str, attrs) {
        return TX(g, x + 14, y + 52 + i * 22, str, Object.assign({ "font-size": 14, fill: C.sub }, attrs || {}));
      }
    };
  }

  /* ================= Scene 1 — ERM vs mixup on a toy 2D problem ================= */
  step("Step 1: ERM trains only on the real data points (crosses), and the classifier is forced to distort itself to fit every single one. mixup also creates virtual points ON the lines between pairs, and then the same linear classifier can fit them all — no contortion needed. (Fig. 1b of the paper.)",
    "Fig. 1b: solid = ERM boundary (contorted), dashed = mixup boundary (linear), crosses = real data",
    function (g) {
      TX(g, 40, 124, "A toy 2D problem: ERM must contort, mixup stays linear", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var px = 70, py = 160, pw = 380, ph = 300;
      S("rect", { x: px, y: py, width: pw, height: ph, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      function X(u) { return px + 30 + u * (pw - 60); }
      function Y(v) { return py + ph - 30 - v * (ph - 60); }
      /* real data: two crossing clusters */
      var pts = [
        { x: 0.10, y: 0.80 }, { x: 0.16, y: 0.62 }, { x: 0.08, y: 0.55 }, { x: 0.20, y: 0.72 },
        { x: 0.90, y: 0.22 }, { x: 0.84, y: 0.38 }, { x: 0.94, y: 0.45 }, { x: 0.80, y: 0.28 }
      ];
      pts.forEach(function (p) {
        TX(g, X(p.x) - 7, Y(p.y) + 6, "+", { "font-size": 20, "font-weight": 800, fill: C.ink });
      });
      /* virtual points on the connecting line (they lie ON the linear boundary) */
      var vpts = [0.30, 0.42, 0.50, 0.58, 0.70];
      var vDots = [];
      vpts.forEach(function (u, i) {
        var v = 0.80 - u * 0.58;
        var d = S("circle", { cx: X(u), cy: Y(v), r: 6, fill: C.teal, opacity: 0 }, g);
        vDots.push({ d: d, u: u, v: v });
      });
      /* ERM contorted boundary (solid red): wiggles around every cross */
      var ermPath = S("path", {
        d: "M " + X(0.02) + " " + Y(0.40) +
           " C " + X(0.18) + " " + Y(0.98) + ", " + X(0.30) + " " + Y(0.10) +
           ", " + X(0.50) + " " + Y(0.52) +
           " C " + X(0.68) + " " + Y(0.92) + ", " + X(0.82) + " " + Y(0.02) +
           ", " + X(0.98) + " " + Y(0.60),
        fill: "none", stroke: C.red, "stroke-width": 3, "stroke-linecap": "round"
      }, g);
      /* mixup linear boundary (dashed teal): straight through the middle */
      var mixPath = S("path", {
        d: "M " + X(0.02) + " " + Y(0.66) + " L " + X(0.98) + " " + Y(0.16),
        fill: "none", stroke: C.teal, "stroke-width": 3, "stroke-dasharray": "10 7", "stroke-linecap": "round"
      }, g);
      TX(g, X(0.05), Y(0.93), "ERM: contorted (fits each point)", { "font-size": 13, "font-weight": 700, fill: C.red });
      TX(g, X(0.28), Y(0.08), "mixup: linear boundary", { "font-size": 13, "font-weight": 700, fill: C.teal });
      TX(g, px + 14, py + ph - 10, "+ real data     • virtual example λx+(1−λ)x′", { "font-size": 13, fill: C.dim });
      /* right card: why */
      var cd = card(g, 480, 160, 440, 300, C.blue);
      cd.title.textContent = "Why it works";
      cd.line(0, "ERM sees 8 points -> boundary bends around all of them.");
      cd.line(1, "mixup adds points between pairs -> a straight line fits all.");
      cd.line(2, "The classifier never needs to distort: linear stays enough.");
      var n3 = cd.line(3, "Fewer degrees of freedom used => less overfitting.", { fill: C.teal, "font-weight": 700 });
      var n4 = cd.line(4, "Same trick scales to images: interpolate pixels AND labels.", { fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          ermPath.setAttribute("opacity", 0.25 + 0.75 * e);
          var showV = clamp((e - 0.3) / 0.4, 0, 1);
          vDots.forEach(function (v, i) {
            var a = clamp((showV - i * 0.15) / 0.4, 0, 1);
            v.d.setAttribute("opacity", a);
          });
          mixPath.setAttribute("opacity", clamp((e - 0.55) / 0.45, 0, 1));
          n3.setAttribute("opacity", clamp((e - 0.6) / 0.4, 0, 1));
          n4.setAttribute("opacity", clamp((e - 0.8) / 0.2, 0, 1));
        }
      };
    });

  /* ================= Scene 2 — the mechanics: blend two pairs ================= */
  step("Step 2: mixup takes a pair of examples and a weight λ ~ Beta(α,α), then blends input AND label with the same λ: x̃ = λxᵢ+(1−λ)xⱼ, ỹ = λyᵢ+(1−λ)yⱼ. The paper's algorithm is a handful of lines of PyTorch (Fig. 1a).",
    "Fig. 1a: the whole method — sample λ, blend inputs, blend targets, train",
    function (g) {
      TX(g, 40, 124, "Two examples, one λ: blend inputs and labels together", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* left example */
      var lx = 60, rx = 560, ty = 140, tw = 340, th = 122;
      S("rect", { x: lx, y: ty, width: tw, height: th, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, lx + 14, ty + 26, "example i:  dog photo", { "font-size": 15, "font-weight": 700, fill: C.blue });
      TX(g, lx + 14, ty + 52, "xᵢ (pixels)", { "font-size": 14, fill: C.sub });
      TX(g, lx + 14, ty + 78, "yᵢ = one-hot [1, 0]  (dog)", { "font-size": 14, fill: C.sub });
      S("rect", { x: rx, y: ty, width: tw, height: th, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, rx + 14, ty + 26, "example j:  cat photo", { "font-size": 15, "font-weight": 700, fill: C.orange });
      TX(g, rx + 14, ty + 52, "xⱼ (pixels)", { "font-size": 14, fill: C.sub });
      TX(g, rx + 14, ty + 78, "yⱼ = one-hot [0, 1]  (cat)", { "font-size": 14, fill: C.sub });
      /* lambda pill (below the boxes, in the clear band) */
      var lam = S("g", { opacity: 0 }, g);
      S("rect", { x: 330, y: 288, width: 300, height: 44, rx: 22, fill: C.grey }, lam);
      var lamTx = TX(lam, 352, 316, "", { "font-size": 17, "font-weight": 800, fill: C.ink });
      /* arrows converging (start outside the pill's x-range) */
      var ar1 = S("line", { x1: 180, y1: 268, x2: 420, y2: 392, stroke: C.dim, "stroke-width": 2 }, g);
      var ar2 = S("line", { x1: 780, y1: 268, x2: 540, y2: 392, stroke: C.dim, "stroke-width": 2 }, g);
      S("path", { d: "M 420 392 l -14 -4 l 4 12 z", fill: C.dim }, g);
      S("path", { d: "M 540 392 l 14 -4 l -4 12 z", fill: C.dim }, g);
      /* blended box */
      var blend = S("g", { opacity: 0 }, g);
      S("rect", { x: 300, y: 396, width: 360, height: 82, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, blend);
      TX(blend, 320, 426, "x̃ = λxᵢ + (1−λ)xⱼ", { "font-size": 17, "font-weight": 800, fill: C.teal });
      var lbl = TX(blend, 320, 456, "ỹ = λ[1,0] + (1−λ)[0,1]", { "font-size": 15, fill: C.ink });
      /* pseudocode strip, bottom-left, short lines clear of arrows */
      TX(g, 60, 400, "PyTorch (paper, Fig. 1a):", { "font-size": 12, "font-weight": 700, fill: C.dim });
      TX(g, 60, 422, "λ ~ Beta(a,a);  idx = randperm(B);", { "font-size": 12, fill: C.dim });
      TX(g, 60, 444, "loss = criterion(model(x̃), ỹ)", { "font-size": 12, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          lam.setAttribute("opacity", clamp(e / 0.3, 0, 1));
          var lv = 0.2 + 0.6 * (0.5 + 0.5 * Math.sin(t * Math.PI * 2));
          lamTx.textContent = "λ ~ Beta(α,α)  →  λ = " + lv.toFixed(2);
          blend.setAttribute("opacity", clamp((e - 0.45) / 0.35, 0, 1));
          lbl.textContent = "ỹ = " + lv.toFixed(2) + "·[1,0] + " + (1 - lv).toFixed(2) + "·[0,1]";
          ar1.setAttribute("opacity", clamp((e - 0.3) / 0.3, 0, 1));
          ar2.setAttribute("opacity", clamp((e - 0.3) / 0.3, 0, 1));
        }
      };
    });

  /* ================= Scene 3 — Beta(α,α) shapes: α controls how far off the data manifold ================= */
  step("Step 3: α controls the mixup strength. λ ~ Beta(α,α): small α puts λ near 0 or 1 (mixups stay close to real data); α→∞ concentrates λ at 0.5 (heavy mixing). Table 1 uses α = 0.2 and 0.4 for ImageNet; Section 4 finds α in [0.1, 0.4] improves over ERM.",
    "Beta(α,α) density shapes: α=0.2 (U-shape), α=1 (uniform), α=4 (hump at 0.5)",
    function (g) {
      TX(g, 40, 124, "α shapes the distribution of λ — the knob from ERM to full mix", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var px = 70, py = 150, pw = 400, ph = 250;
      S("rect", { x: px, y: py, width: pw, height: ph, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      /* axes */
      S("line", { x1: px, y1: py + ph, x2: px + pw, y2: py + ph, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: px, y1: py + ph, x2: px, y2: py, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, px + 8, py + 22, "p(λ)", { "font-size": 13, fill: C.sub });
      TX(g, px + 6, py + ph - 10, "0", { "font-size": 12, fill: C.dim });
      TX(g, px + pw / 2 - 8, py + ph - 10, "0.5", { "font-size": 12, fill: C.dim });
      TX(g, px + pw - 16, py + ph - 10, "1", { "font-size": 12, fill: C.dim });
      TX(g, px + pw - 24, py + ph - 28, "λ", { "font-size": 13, fill: C.sub });
      /* schematic Beta(alpha,alpha) shapes (hand-drawn, shapes not exact values) */
      function shape(a, u) {
        var s = Math.sin(Math.PI * u);
        if (a < 1) return 1 - 0.72 * Math.pow(s, 0.55);      /* U-shape, clipped at top */
        if (a === 1) return 0.55;                             /* uniform */
        return 0.9 * Math.pow(s, 1.6);                        /* hump at 0.5 */
      }
      var curves = [
        { a: 0.2, col: C.teal, label: "α = 0.2 — λ mostly near 0 or 1" },
        { a: 1, col: C.blue, label: "α = 1 — uniform (plain uniform mixing)" },
        { a: 4, col: C.orange, label: "α = 4 — λ mostly near 0.5" }
      ];
      curves.forEach(function (cv) {
        var pts = [];
        for (var i = 0; i <= 60; i++) {
          var u = i / 60;
          pts.push((px + u * pw) + "," + (py + ph - 6 - shape(cv.a, u) * (ph - 40)));
        }
        cv.pl = S("polyline", { points: pts.join(" "), fill: "none", stroke: cv.col, "stroke-width": 3, opacity: 0 }, g);
      });
      /* legend below the plot */
      curves.forEach(function (cv, ci) {
        cv.lg = TX(g, px, py + ph + 32 + ci * 26, cv.label, { "font-size": 14, "font-weight": 700, fill: cv.col, opacity: 0 });
      });
      /* right card */
      var cd = card(g, 520, 150, 400, 300, C.purple);
      cd.title.textContent = "Reading the shapes";
      cd.line(0, "α = 0.2: λ near 0 or 1 — the mixup barely leaves");
      cd.line(1, "the data manifold; closest to plain ERM training.");
      cd.line(3, "α = 4: λ near 0.5 — half-cat half-dog examples.");
      cd.line(5, "α → ∞: λ = 0.5 always (pure vicinal risk).");
      cd.line(7, "The paper uses α = 0.2 - 4 (best ImageNet: α = 0.4).", { fill: C.teal, "font-weight": 700 });
      return {
        update: function (t) {
          var e = ease(t);
          curves.forEach(function (cv, i) {
            var a = clamp((e - i * 0.25) / 0.3, 0, 1);
            cv.pl.setAttribute("opacity", a);
            cv.lg.setAttribute("opacity", a);
          });
        }
      };
    });

  /* ================= Scene 4 — CIFAR-100: Wide ResNet with and without mixup ================= */
  step("Step 4: on CIFAR-100 (Fig. 3a) every architecture improves with mixup: WRN-28-10 error 19.4% → 17.5% and DenseNet-BC-190 19.0% → 16.8%.",
    "Fig. 3a: CIFAR-100 test error, % — lower is better; mixup helps every architecture",
    function (g) {
      TX(g, 40, 124, "CIFAR-100 test error: mixup helps every model", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var rows = [
        { name: "WRN-28-10", a: 17.49, b: 15.42 },
        { name: "WRN-16-8", a: 19.29, b: 18.71 },
        { name: "DenseNet-190", a: 22.83, b: 20.39 }
      ];
      var maxV = 25, base = 424, bw = 88, gap = 16, H = 198;
      /* axis */
      S("line", { x1: 80, y1: base, x2: 920, y2: base, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, 80, base + 24, "0%", { "font-size": 12, fill: C.dim });
      /* legend, top-left */
      S("rect", { x: 60, y: 152, width: 16, height: 16, rx: 3, fill: C.grey }, g);
      TX(g, 84, 165, "baseline", { "font-size": 14, fill: C.sub });
      S("rect", { x: 190, y: 152, width: 16, height: 16, rx: 3, fill: C.teal }, g);
      TX(g, 214, 165, "+ mixup (α=0.2)", { "font-size": 14, fill: C.sub });
      var bars = [];
      rows.forEach(function (r, i) {
        var gx = 150 + i * 262;
        var nm = TX(g, gx + bw + gap / 2 - r.name.length * 4.4, base + 26, r.name, { "font-size": 14, "font-weight": 700, fill: C.ink });
        var b1 = S("rect", { x: gx, y: base, width: bw, height: 0, rx: 4, fill: C.grey }, g);
        var b2 = S("rect", { x: gx + bw + gap, y: base, width: bw, height: 0, rx: 4, fill: C.teal }, g);
        var t1 = TX(g, gx + 10, base, "", { "font-size": 15, "font-weight": 800, fill: C.ink });
        var t2 = TX(g, gx + bw + gap + 10, base, "", { "font-size": 15, "font-weight": 800, fill: "#04231c" });
        bars.push({ r: r, b1: b1, b2: b2, t1: t1, t2: t2, gx: gx });
      });
      /* side facts, top-right */
      TX(g, 600, 158, "Also improves:", { "font-size": 14, "font-weight": 700, fill: C.sub });
      TX(g, 600, 184, "Dropout WRN-16-4-12:  23.29% → 21.08%", { "font-size": 14, fill: C.sub });
      TX(g, 600, 208, "ResNeXt-29:  22.03% → 20.05%", { "font-size": 14, fill: C.sub });
      TX(g, 600, 232, "PyramidNet-272:  21.65% → 20.02%", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b, i) {
            var a = clamp((e - i * 0.2) / 0.35, 0, 1);
            var h1 = (b.r.a / maxV) * H * a;
            b.b1.setAttribute("y", base - h1); b.b1.setAttribute("height", h1);
            var h2 = (b.r.b / maxV) * H * a;
            b.b2.setAttribute("y", base - h2); b.b2.setAttribute("height", h2);
            b.t1.setAttribute("x", b.gx + 10);
            b.t1.setAttribute("y", base - h1 + 21);
            b.t1.textContent = h1 > 28 ? b.r.a.toFixed(2) : "";
            b.t2.setAttribute("x", b.gx + bw + gap + 10);
            b.t2.setAttribute("y", base - h2 + 21);
            b.t2.textContent = h2 > 28 ? b.r.b.toFixed(2) : "";
          });
        }
      };
    });

  /* ================= Scene 5 — ImageNet: ResNeXt-101 (64×4d), Table 1 ================= */
  step("Step 5: on ImageNet (Table 1, 90 epochs) mixup lowers top-1 error for every pair: ResNeXt-101 (64×4d) 20.4% → 19.8%, ResNet-101 22.1% → 21.5%, ResNet-50 23.5% → 23.3%.",
    "Table 1: ImageNet validation top-1 error, % — lower is better",
    function (g) {
      TX(g, 40, 124, "ImageNet top-1 error: mixup on the strongest baselines", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var rows = [
        { name: "ResNet-152", a: 21.2, b: 20.4 },
        { name: "Inception-ResNet-v2", a: 19.9, b: 19.4 },
        { name: "ResNeXt-101 (64×4d)", a: 19.9, b: 18.6 }
      ];
      var maxV = 22, base = 424, bw = 88, gap = 16, H = 188;
      S("line", { x1: 80, y1: base, x2: 920, y2: base, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, 80, base + 24, "0%", { "font-size": 12, fill: C.dim });
      S("rect", { x: 60, y: 152, width: 16, height: 16, rx: 3, fill: C.grey }, g);
      TX(g, 84, 165, "baseline", { "font-size": 14, fill: C.sub });
      S("rect", { x: 190, y: 152, width: 16, height: 16, rx: 3, fill: C.teal }, g);
      TX(g, 214, 165, "+ mixup (α=0.2, ε=0.1)", { "font-size": 14, fill: C.sub });
      var bars = [];
      rows.forEach(function (r, i) {
        var gx = 150 + i * 262;
        TX(g, gx + bw + gap / 2 - r.name.length * 4.2, base + 26, r.name, { "font-size": 13, "font-weight": 700, fill: C.ink });
        var b1 = S("rect", { x: gx, y: base, width: bw, height: 0, rx: 4, fill: C.grey }, g);
        var b2 = S("rect", { x: gx + bw + gap, y: base, width: bw, height: 0, rx: 4, fill: C.teal }, g);
        var t1 = TX(g, gx + 10, base, "", { "font-size": 15, "font-weight": 800, fill: C.ink });
        var t2 = TX(g, gx + bw + gap + 10, base, "", { "font-size": 15, "font-weight": 800, fill: "#04231c" });
        bars.push({ r: r, b1: b1, b2: b2, t1: t1, t2: t2, gx: gx });
      });
      TX(g, 600, 175, "Also improves:", { "font-size": 14, "font-weight": 700, fill: C.sub });
      TX(g, 600, 199, "DenseNet-161:  21.6% → 20.55%", { "font-size": 14, fill: C.sub });
      TX(g, 600, 221, "SE-ResNeXt-50:  21.0% → 20.3%", { "font-size": 14, fill: C.sub });
      TX(g, 600, 243, "WRN-40-4:  22.11% → 21.35%", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b, i) {
            var a = clamp((e - i * 0.2) / 0.35, 0, 1);
            var h1 = ((b.r.a / maxV) * H) * a;
            b.b1.setAttribute("y", base - h1); b.b1.setAttribute("height", h1);
            var h2 = ((b.r.b / maxV) * H) * a;
            b.b2.setAttribute("y", base - h2); b.b2.setAttribute("height", h2);
            b.t1.setAttribute("x", b.gx + 10);
            b.t1.setAttribute("y", base - h1 + 21);
            b.t1.textContent = h1 > 28 ? b.r.a.toFixed(1) : "";
            b.t2.setAttribute("x", b.gx + bw + gap + 10);
            b.t2.setAttribute("y", base - h2 + 21);
            b.t2.textContent = h2 > 28 ? b.r.b.toFixed(1) : "";
          });
        }
      };
    });

  /* ================= Scene 6 — headline results ================= */
  step("Step 6: headline numbers — CIFAR-100: DenseNet-190 + mixup reaches 20.39% error; ImageNet: ResNeXt-101 (64×4d) drops to 18.6% top-1; and mixup GAN training (α=0.2) produces far more diverse samples than the ERM GAN. One augmentation, many wins.",
    "Headline: 20.39% CIFAR-100 (DenseNet-190) · 18.6% ImageNet (ResNeXt-101) · better GAN diversity",
    function (g) {
      TX(g, 40, 124, "One line of augmentation, many wins", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var tiles = [
        { x: 60, big: "20.39%", lab: "CIFAR-100 error", sub: "DenseNet-190 + mixup (α=0.2)", col: C.teal },
        { x: 370, big: "18.6%", lab: "ImageNet top-1 error", sub: "ResNeXt-101 (64×4d) + mixup", col: C.blue },
        { x: 680, big: "GAN", lab: "more diverse samples", sub: "mixup GAN vs ERM GAN (Fig. 5)", col: C.purple }
      ];
      var gs = [];
      tiles.forEach(function (tl) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: tl.x, y: 170, width: 260, height: 170, rx: 14, fill: "none", stroke: tl.col, "stroke-width": 2 }, grp);
        TX(grp, tl.x + 24, 240, tl.big, { "font-size": 44, "font-weight": 800, fill: tl.col });
        TX(grp, tl.x + 24, 276, tl.lab, { "font-size": 16, "font-weight": 700, fill: C.ink });
        TX(grp, tl.x + 24, 302, tl.sub, { "font-size": 13, fill: C.sub });
        gs.push(grp);
      });
      var note = TX(g, 60, 400, "Also: robust to random & adversarial label corruption, better calibration, better transfer to other datasets.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 60, 428, "Cost: none — it is pure data augmentation, no architecture or hyperparameter changes needed.", { "font-size": 15, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          gs.forEach(function (grp, i) {
            grp.setAttribute("opacity", clamp((e - i * 0.22) / 0.3, 0, 1));
          });
          note.setAttribute("opacity", clamp((e - 0.6) / 0.3, 0, 1));
          note2.setAttribute("opacity", clamp((e - 0.8) / 0.2, 0, 1));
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
    TX(svg, 40, 54, "mixup: Beyond Empirical Risk Minimization", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhang, Cisse, Dauphin, Lopez-Paz - ICLR 2018 - interpolate inputs and labels together", { "font-size": 17, fill: C.sub });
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