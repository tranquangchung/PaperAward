/* Going Deeper with Image Transformers (CaiT, Touvron et al., ICCV 2021, arXiv 2103.17239)
   6 scenes: depth collapse, LayerScale, stochastic depth, class-attention, model ladder, headline. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  /* S1 — depth collapses DeiT */
  step("Deept transformers collapse: DeiT-S tops out at 18 layers (80.1 top-1); at 24 and 36 blocks training fails (†) at 78.9.",
    "Source: Table 1 and Table 8 of the paper (ImageNet-1k top-1, DeiT-S, 300 epochs).",
    function (g) {
      heading(g, "Depth is where vision transformers break");
      TX(g, 140, 152, "DeiT-S top-1 (%) by depth — bar length scaled from 74", { "font-size": 13, fill: C.dim });
      var fr = function (a) { return (a - 74) / 16; };
      var b1 = hbar(g, 140, 170, 560, 24, C.teal, "12 blocks", "79.9");
      var b2 = hbar(g, 140, 224, 560, 24, C.teal, "18 blocks", "80.1");
      var b3 = hbar(g, 140, 278, 560, 24, C.red, "24 blocks", "78.9 †");
      var b4 = hbar(g, 140, 332, 560, 24, C.red, "36 blocks", "78.9 †");
      card(g, 140, 380, 640, 88, C.red, "† = training failed to converge", [
        "the same recipe that works at 12 layers diverges or plateaus beyond 18",
        "Fixup / T-Fixup / ReZero off the shelf do not converge at all here"
      ]);
      return {
        update: function (tt) {
          b1.set(fr(79.9) * Math.min(1, tt / 0.2), tt > 0.22);
          b2.set(fr(80.1) * Math.min(1, (tt - 0.22) / 0.2), tt > 0.44);
          b3.set(fr(78.9) * Math.min(1, (tt - 0.46) / 0.2), tt > 0.68);
          b4.set(fr(78.9) * Math.min(1, (tt - 0.7) / 0.2), tt > 0.9);
        }
      };
    });

  /* S2 — LayerScale */
  step("LayerScale multiplies every residual branch by a learnable diagonal, initialized to a small epsilon: the net starts near the identity and depth becomes trainable.",
    "Source: Eq. 4, Fig 1(d), Table 1. Epsilon schedule: 0.1 until depth 18, 1e-5 at 24, 1e-6 deeper.",
    function (g) {
      heading(g, "LayerScale: a quiet start for every block");
      /* left: residual block diagram */
      var mx = 90, my = 400;
      S("line", { x1: mx, y1: my, x2: mx, y2: 170, stroke: C.dim, "stroke-width": 2 }, g);
      arrow(g, mx, 170, mx, 152, C.dim);
      S("rect", { x: mx - 26, y: 330, width: 52, height: 34, rx: 6, fill: "#141a22", stroke: C.sub }, g);
      TX(g, mx, 352, "η", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: mx - 40, y: 262, width: 80, height: 34, rx: 6, fill: "#141a22", stroke: C.blue }, g);
      TX(g, mx, 284, "SA / FFN", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      var mul = S("g", null, g);
      S("circle", { cx: mx, cy: 214, r: 16, fill: "#141a22", stroke: C.teal, "stroke-width": 2 }, mul);
      TX(g, mx, 219, "×", { "font-size": 18, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, mx + 26, 210, "diag(λ)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(g, mx + 26, 228, "λ init = ε", { "font-size": 12.5, fill: C.sub });
      S("line", { x1: mx, y1: 330, x2: mx, y2: 296, stroke: C.dim, "stroke-width": 2 }, g);
      S("line", { x1: mx, y1: 262, x2: mx, y2: 230, stroke: C.dim, "stroke-width": 2 }, g);
      S("line", { x1: mx, y1: 384, x2: mx, y2: 347, stroke: C.dim, "stroke-width": 0 }, g);
      S("circle", { cx: mx, cy: 388, r: 14, fill: "#141a22", stroke: C.dim, "stroke-width": 2 }, g);
      TX(g, mx, 393, "+", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: mx, y1: 388, x2: 210, y2: 388, stroke: C.dim, "stroke-width": 2 }, g);
      S("line", { x1: 210, y1: 388, x2: 210, y2: 214, stroke: C.dim, "stroke-width": 2 }, g);
      S("line", { x1: 210, y1: 214, x2: mx + 16, y2: 214, stroke: C.dim, "stroke-width": 2 }, g);
      TX(g, 60, 420, "x' = x + diag(λ)·SA(η(x))", { "font-size": 13.5, fill: C.sub });
      /* right: epsilon schedule + LayerScale top-1 */
      card(g, 330, 150, 250, 108, C.teal, "ε by depth", [
        "≤ 18 layers: ε = 0.1",
        "24 layers: ε = 1e-5",
        "≥ 36 layers: ε = 1e-6"
      ]);
      var fr2 = function (a) { return (a - 74) / 16; };
      var c1 = hbar(g, 330, 292, 210, 20, C.teal, "12 bl", "80.5");
      var c2 = hbar(g, 330, 340, 210, 20, C.teal, "24 bl", "82.4");
      var c3 = hbar(g, 330, 388, 210, 20, C.teal, "36 bl", "82.9");
      card(g, 620, 150, 290, 108, C.blue, "Why it works", [
        "near-identity start keeps gradients clean",
        "residual norm ends at ~20% of main branch,",
        "uniform across layers (Fig 4)"
      ]);
      card(g, 620, 292, 290, 116, C.ink, "Same budget, more depth", [
        "36 blocks: 82.9 vs 78.9 † baseline",
        "diagonal folds into next linear layer —",
        "no extra expressive power, ~no params"
      ]);
      return {
        update: function (tt) {
          mul.setAttribute("opacity", tt > 0.15 ? 1 : 0.15);
          c1.set(fr2(80.5) * Math.min(1, tt / 0.3), tt > 0.32);
          c2.set(fr2(82.4) * Math.min(1, (tt - 0.32) / 0.3), tt > 0.64);
          c3.set(fr2(82.9) * Math.min(1, (tt - 0.64) / 0.3), tt > 0.9);
        }
      };
    });

  /* S3 — stochastic depth + ablation ladder */
  step("Depth needs its own regularization: the optimal stochastic-depth rate grows with depth (0.05 at 12 blocks to 0.4 at M-48). Retuned, the ablation climbs 69.9 → 83.2.",
    "Source: Tables 4 and 8. dr per model: XXS-24 0.05, S-36 0.2, S-48 0.3, M-36 0.3, M-48 0.4.",
    function (g) {
      heading(g, "Retune the drop rate, then the ladder climbs");
      TX(g, 90, 148, "stochastic-depth rate dr (Table 4)", { "font-size": 13, fill: C.dim });
      var d1 = hbar(g, 90, 176, 300, 20, C.blue, "S-36", "0.2");
      var d2 = hbar(g, 90, 224, 300, 20, C.blue, "S-48", "0.3");
      var d3 = hbar(g, 90, 272, 300, 20, C.blue, "M-36", "0.3");
      var d4 = hbar(g, 90, 320, 300, 20, C.blue, "M-48", "0.4");
      TX(g, 90, 354, "ablation, DeiT-S → CaiT-S36 (Table 8)", { "font-size": 13, fill: C.dim });
      var fr = function (a) { return (a - 66) / 20; };
      var a1 = hbar(g, 90, 376, 300, 20, C.red, "+depth, no fix", "69.9 †");
      var a2 = hbar(g, 90, 414, 300, 20, C.orange, "+LayerScale ε=1e-6", "80.5");
      var a3 = hbar(g, 90, 452, 300, 20, C.teal, "+dr=0.2, +CaiT arch", "83.2");
      card(g, 470, 160, 440, 120, C.orange, "One fixed rate cannot serve all depths", [
        "12 blocks peak near dr = 0.05; 48 blocks near 0.3 (Fig 3)",
        "naive depth: 79.9 → 69.9 top-1 (a 10-point collapse)",
        "LayerScale alone recovers to 80.5; retuned dr to 83.0"
      ]);
      card(g, 470, 300, 440, 120, C.teal, "Talking-heads and heads first", [
        "6 → 8 heads: 79.9 → 80.0; talking-heads: → 80.5",
        "these come before any depth change in Table 8"
      ]);
      card(g, 470, 440, 440, 60, C.ink, "CaiT-S36 = 68M params, 13.9B FLOPs", ["vs DeiT-S 22M / 4.6B — depth is not free, but it is affordable"]);
      return {
        update: function (tt) {
          d1.set(0.2 / 0.4 * Math.min(1, tt / 0.15), tt > 0.16);
          d2.set(0.3 / 0.4 * Math.min(1, (tt - 0.14) / 0.12), tt > 0.27);
          d3.set(0.3 / 0.4 * Math.min(1, (tt - 0.24) / 0.12), tt > 0.37);
          d4.set(1.0 * Math.min(1, (tt - 0.34) / 0.12), tt > 0.47);
          a1.set(fr(69.9) * Math.min(1, (tt - 0.5) / 0.15), tt > 0.66);
          a2.set(fr(80.5) * Math.min(1, (tt - 0.62) / 0.15), tt > 0.78);
          a3.set(fr(83.2) * Math.min(1, (tt - 0.76) / 0.15), tt > 0.92);
        }
      };
    });

  /* S4 — class-attention stage */
  step("CaiT splits the model: a self-attention stage with no CLS, then frozen patches that only the CLS query reads through class-attention — linear cost, not quadratic.",
    "Source: Fig 2, Eqs 5-9, Table 2. QK^T is h×1×p in CA vs h×p×p in SA.",
    function (g) {
      heading(g, "Two stages, two jobs");
      /* left: SA stage stack */
      TX(g, 150, 156, "self-attention stage (no CLS)", { "font-size": 13.5, fill: C.blue, "text-anchor": "middle" });
      for (var i = 0; i < 4; i++) {
        S("rect", { x: 90, y: 170 + i * 44, width: 120, height: 32, rx: 6, fill: "#141a22", stroke: C.blue }, g);
        TX(g, 150, 191 + i * 44, "SA+FFN", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      }
      TX(g, 150, 366, "196 patch tokens move", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      /* freeze barrier */
      S("line", { x1: 60, y1: 386, x2: 240, y2: 386, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 4" }, g);
      TX(g, 150, 408, "patches FROZEN", { "font-size": 13, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      /* right: CA stage */
      TX(g, 430, 156, "class-attention stage (2 blocks)", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle" });
      S("rect", { x: 370, y: 170, width: 120, height: 32, rx: 6, fill: "#141a22", stroke: C.teal }, g);
      TX(g, 430, 191, "CA", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 370, y: 214, width: 120, height: 32, rx: 6, fill: "#141a22", stroke: C.teal }, g);
      TX(g, 430, 235, "FFN", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 370, y: 258, width: 120, height: 32, rx: 6, fill: "#141a22", stroke: C.teal }, g);
      TX(g, 430, 279, "CA", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 370, y: 302, width: 120, height: 32, rx: 6, fill: "#141a22", stroke: C.teal }, g);
      TX(g, 430, 323, "FFN", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      var cls = S("g", null, g);
      S("circle", { cx: 300, cy: 250, r: 16, fill: "#141a22", stroke: C.orange, "stroke-width": 2 }, cls);
      TX(g, 300, 255, "CLS", { "font-size": 10.5, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      arrow(g, 318, 250, 366, 200, C.orange);
      arrow(g, 318, 258, 366, 290, C.orange);
      S("rect", { x: 540, y: 200, width: 150, height: 60, rx: 6, fill: "#141a22", stroke: C.dim }, g);
      TX(g, 615, 224, "frozen patches", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 615, 244, "= keys, values", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 536, 230, 494, 210, C.dim);
      TX(g, 430, 372, "QKᵀ: h×1×p  (SA: h×p×p)", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 430, 396, "one query row per head → linear in patches", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      /* right column: evidence */
      var fr = function (a) { return (a - 74) / 16; };
      var e1 = hbar(g, 730, 180, 180, 20, C.dim, "CLS from layer 1", "79.9");
      var e2 = hbar(g, 730, 230, 180, 20, C.blue, "avg pooling", "80.3");
      var e3 = hbar(g, 730, 280, 180, 20, C.blue, "CLS late (12+1)", "80.8");
      var e4 = hbar(g, 730, 330, 180, 20, C.teal, "+CaiT arch (36+2)", "83.2");
      TX(g, 730, 380, "DeiT-S variants (Tables 2, 8)", { "font-size": 12, fill: C.dim });
      return {
        update: function (tt) {
          cls.setAttribute("opacity", tt > 0.1 ? 1 : 0.15);
          e1.set(fr(79.9) * Math.min(1, tt / 0.25), tt > 0.27);
          e2.set(fr(80.3) * Math.min(1, (tt - 0.25) / 0.2), tt > 0.47);
          e3.set(fr(80.8) * Math.min(1, (tt - 0.47) / 0.2), tt > 0.69);
          e4.set(fr(83.2) * Math.min(1, (tt - 0.69) / 0.25), tt > 0.94);
        }
      };
    });

  /* S5 — the model ladder */
  step("One recipe, eight sizes: from XXS-24 (12.0M params, 77.6 top-1) to M-36 (270.9M, 83.8), and 86.1 with distillation and 384 fine-tuning.",
    "Source: Table 3. All trained on ImageNet-1k only; Υ = hard distillation from RegNetY-16GF.",
    function (g) {
      heading(g, "The CaiT ladder on ImageNet-1k");
      var fr = function (a) { return (a - 74) / 16; };
      var rows = [
        ["XXS-24 · 12.0M · 2.5B", 77.6, C.blue],
        ["XS-36 · 38.6M · 8.1B", 82.6, C.blue],
        ["S-36 · 68.2M · 13.9B", 83.3, C.blue],
        ["S-48 · 89.5M · 18.6B", 83.5, C.blue],
        ["M-36 · 270.9M · 53.7B", 83.8, C.blue],
        ["M-36 ↑384Υ · distilled", 86.1, C.teal]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        bars.push(hbar(g, 250, 158 + i * 52, 480, 26, rows[i][2], rows[i][0], rows[i][1].toFixed(1)));
      }
      TX(g, 250, 474, "Depth pays at every size: S-24 → S-36 82.7 → 83.3; M-24 → M-36 83.4 → 83.8 (224-resolution, Table 3)",
        { "font-size": 14, fill: C.sub });
      return {
        update: function (tt) {
          for (var i = 0; i < bars.length; i++) {
            var t0 = 0.08 * i;
            bars[i].set(fr(rows[i][1]) * clamp((tt - t0) / 0.18, 0, 1), tt > t0 + 0.2);
          }
        }
      };
    });

  /* S6 — headline result */
  step("Headline: CaiT-M48↑448Υ scores 86.5 top-1 on ImageNet-1k, 90.2 on ReaL and 76.9 on V2 — tied with the convnet SOTA at 356M params and 329.6B FLOPs, both lower.",
    "Source: Table 5. NFNet-F6+SAM: 438M params, 377.3B FLOPs, 86.5 / 89.9 / 75.8. No external training data.",
    function (g) {
      heading(g, "86.5% top-1 — state of the art, at lower cost");
      var fr = function (a) { return (a - 74) / 18; };
      TX(g, 90, 150, "ImageNet-1k top-1", { "font-size": 13.5, fill: C.sub });
      var h1 = hbar(g, 90, 170, 330, 24, C.teal, "CaiT-M48↑448Υ", "86.5");
      var h2 = hbar(g, 90, 210, 330, 24, C.dim, "NFNet-F6+SAM", "86.5");
      TX(g, 90, 252, "ImageNet-ReaL top-1", { "font-size": 13.5, fill: C.sub });
      var r1 = hbar(g, 90, 272, 330, 24, C.teal, "CaiT", "90.2");
      var r2 = hbar(g, 90, 312, 330, 24, C.dim, "NFNet-F6+SAM", "89.9");
      TX(g, 90, 354, "ImageNet-V2 matched-freq top-1", { "font-size": 13.5, fill: C.sub });
      var v1 = hbar(g, 90, 374, 330, 24, C.teal, "CaiT", "76.9");
      var v2 = hbar(g, 90, 414, 330, 24, C.dim, "NFNet-F6+SAM", "75.8");
      card(g, 520, 160, 390, 100, C.teal, "Cheaper than the tie", [
        "356M params vs 438M",
        "329.6B FLOPs vs 377.3B",
        "CaiT-M48↑448Υ, no external data"
      ]);
      card(g, 520, 280, 390, 100, C.blue, "S36 punches below its weight", [
        "CaiT-S36↑384Υ: 85.4 / 89.8 / 76.2",
        "68M params, 48.0B FLOPs"
      ]);
      card(g, 520, 400, 390, 88, C.orange, "Transfer holds too (Table 7)", [
        "CaiT-S36 beats DeiT-B on all 7 datasets",
        "CIFAR-100 92.2 vs 90.8 · iNat18 77.1 vs 73.2"
      ]);
      return {
        update: function (tt) {
          h1.set(fr(86.5) * Math.min(1, tt / 0.2), tt > 0.22);
          h2.set(fr(86.5) * Math.min(1, (tt - 0.2) / 0.15), tt > 0.37);
          r1.set(fr(90.2) * Math.min(1, (tt - 0.4) / 0.15), tt > 0.57);
          r2.set(fr(89.9) * Math.min(1, (tt - 0.55) / 0.15), tt > 0.72);
          v1.set(fr(76.9) * Math.min(1, (tt - 0.72) / 0.12), tt > 0.86);
          v2.set(fr(75.8) * Math.min(1, (tt - 0.84) / 0.12), tt > 0.96);
        }
      };
    }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Going Deeper with Image Transformers", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Touvron et al., ICCV 2021 — LayerScale + class-attention: deep CaiT reaches 86.5% ImageNet top-1.",
      { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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