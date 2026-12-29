/* SSIM (IEEE TIP 2004) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ssim-tip2004.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same frames */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- a deterministic 12x12 "photo" with real structure ---------- */
  function baseImg() {
    var g = [], i, j, v;
    for (i = 0; i < 12; i++) {
      g.push([]);
      for (j = 0; j < 12; j++) {
        v = 130 + 70 * Math.sin((i + j) * 0.55) + 45 * Math.sin(i * 0.85 + 0.7) + 30 * Math.cos(j * 0.7);
        g[i].push(clamp(v, 15, 240));
      }
    }
    return g;
  }
  var BASE = baseImg();

  function gray(v) {
    var n = Math.round(clamp(v, 0, 255));
    return "rgb(" + n + "," + n + "," + n + ")";
  }

  /* the five Fig. 2 distortions, all at (say) the same MSE */
  function distort(kind) {
    var g = [], r = mulberry32(977 + kind.length * 131), i, j, v, s, a, b;
    for (i = 0; i < 12; i++) {
      g.push([]);
      for (j = 0; j < 12; j++) {
        v = BASE[i][j];
        if (kind === "mean") v = v + 32;
        else if (kind === "contrast") v = 128 + (v - 128) * 1.9;
        else if (kind === "spice") { if (r() < 0.15) v = r() < 0.5 ? 10 : 245; }
        else if (kind === "blur") {
          a = BASE[clamp(i - 1, 0, 11)][j] + BASE[clamp(i + 1, 0, 11)][j] +
              BASE[i][clamp(j - 1, 0, 11)] + BASE[i][clamp(j + 1, 0, 11)] + 2 * v;
          v = a / 6;
        } else if (kind === "jpeg") {
          s = 0;
          for (a = 0; a < 4; a++) for (b = 0; b < 4; b++) s += BASE[(i >> 2) * 4 + a][(j >> 2) * 4 + b];
          v = Math.round((s / 16) / 42) * 42;
        }
        g[i].push(clamp(v, 5, 250));
      }
    }
    return g;
  }
  var DIST = [
    { kind: "mean", grid: null, label: "mean shift", mssim: "0.9900", c: C.teal },
    { kind: "contrast", grid: null, label: "contrast", mssim: "0.9168", c: C.orange },
    { kind: "spice", grid: null, label: "salt-pepper", mssim: "0.7748", c: C.orange },
    { kind: "blur", grid: null, label: "blur", mssim: "0.7052", c: C.red },
    { kind: "jpeg", grid: null, label: "JPEG", mssim: "0.6949", c: C.red }
  ];
  (function () { for (var i = 0; i < DIST.length; i++) DIST[i].grid = distort(DIST[i].kind); })();

  function drawThumb(parent, x, y, grid, cell) {
    var g = S("g", {}, parent), i, j;
    S("rect", { x: x - 2, y: y - 2, width: 12 * cell + 4, height: 12 * cell + 4,
      fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    for (i = 0; i < 12; i++) for (j = 0; j < 12; j++)
      S("rect", { x: x + j * cell, y: y + i * cell, width: cell, height: cell, fill: gray(grid[i][j]) }, g);
    return g;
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

  /* ============ scene 1 — same MSE, five very different images ============ */
  step("Five 'Boat' distortions at identical MSE = 210 look nothing alike.",
    "Fig. 2 - same MSE = 210: mean shift scores 0.9900, JPEG only 0.6949",
    function (g) {
      var cell = 9, pitch = 145, x0 = 45, groups = [], i;
      var ref = drawThumb(g, x0, 150, BASE, cell);
      TX(g, x0 + 54, 288, "original", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      for (i = 0; i < DIST.length; i++) {
        (function (idx) {
          var d = DIST[idx], gx = x0 + (idx + 1) * pitch;
          var grp = S("g", { opacity: 0 }, g);
          drawThumb(grp, gx, 150, d.grid, cell);
          TX(grp, gx + 54, 288, d.label, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
          TX(grp, gx + 54, 314, "MSSIM " + d.mssim, { "font-size": 17, "font-weight": 700, fill: d.c, "text-anchor": "middle" });
          groups.push(grp);
        })(i);
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "MSE shared by all five" },
        { x: 500, c: C.teal, label: "best: mean shift" },
        { x: 800, c: C.red, label: "worst: JPEG" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < groups.length; i++)
            groups[i].setAttribute("opacity", clamp(e * 6 - i, 0, 1));
          ctr.set(["210", "0.9900", "0.6949"]);
        }
      };
    });

  /* ============ scene 2 — the old error-sensitivity pipeline ============ */
  step("The classic pipeline models the eye, then pools the visible errors.",
    "Error-sensitivity chain (Fig. 1): HVS, EVC, error pooling, quality score",
    function (g) {
      var parts = [], i;
      drawThumb(g, 60, 150, BASE, 4);
      drawThumb(g, 60, 250, DIST[4].grid, 4);
      TX(g, 130, 175, "reference", { "font-size": 15, fill: C.dim });
      TX(g, 130, 275, "distorted", { "font-size": 15, fill: C.dim });
      var boxes = [
        { x: 260, t: "HVS", s: "visual system model" },
        { x: 450, t: "EVC", s: "error visibility" },
        { x: 640, t: "pooling", s: "errors summed" },
        { x: 810, t: "quality", s: "one score" }
      ];
      for (i = 0; i < boxes.length; i++) {
        (function (b, k) {
          var grp = S("g", { opacity: 0 }, g);
          S("rect", { x: b.x, y: 190, width: 140, height: 66, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, grp);
          TX(grp, b.x + 70, 218, b.t, { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
          TX(grp, b.x + 70, 242, b.s, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
          if (k > 0)
            S("path", { d: "M" + (b.x - 28) + " 223 h20 m-8 -6 l8 6 l-8 6", stroke: C.sub, fill: "none", "stroke-width": 2 }, grp);
          parts.push(grp);
        })(boxes[i], i);
      }
      S("path", { d: "M160 180 C 200 190, 220 200, 252 214 M160 280 C 200 268, 220 250, 252 232",
        stroke: C.dim, fill: "none", "stroke-width": 1.5, opacity: 0.7 }, g);
      TX(g, 60, 340, "MSE / PSNR skip every stage above - they just count raw pixel errors.",
        { "font-size": 16, fill: C.sub });
      TX(g, 60, 366, "SSIM replaces the whole chain: compare structure directly, inside a window.",
        { "font-size": 16, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 200, c: C.sub, label: "stages the eye model adds" },
        { x: 500, c: C.orange, label: "stages MSE / PSNR use" },
        { x: 800, c: C.teal, label: "SSIM reduces to" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < parts.length; i++)
            parts[i].setAttribute("opacity", clamp(e * 5 - i, 0, 1));
          ctr.set(["3", "0", "3 terms"]);
        }
      };
    });

  /* ============ scene 3 — one window, three comparisons ============ */
  var G11 = (function () { /* 11x11 Gaussian weights, sigma = 1.5 */
    var g = [], i, j, v, s = 0;
    for (i = 0; i < 11; i++) {
      g.push([]);
      for (j = 0; j < 11; j++) {
        v = Math.exp(-((i - 5) * (i - 5) + (j - 5) * (j - 5)) / (2 * 1.5 * 1.5));
        g[i].push(v); s += v;
      }
    }
    return g;
  })();

  step("SSIM compares three things inside one 11x11 Gaussian window.",
    "Local stats per window: means (Eq. 2), variances (Eq. 4), covariance (Eq. 11)",
    function (g) {
      var cell = 13, gx0 = 70, gy0 = 140, i, j;
      /* underlying 11x11 image: smooth structure + fine texture */
      var img = S("g", {}, g);
      for (i = 0; i < 11; i++) for (j = 0; j < 11; j++) {
        var v = 128 + 80 * Math.sin((i + j) * 0.5) + 35 * Math.sin(i * 1.3 + j * 0.4);
        S("rect", { x: gx0 + j * cell, y: gy0 + i * cell, width: cell, height: cell, fill: gray(v) }, img);
      }
      S("rect", { x: gx0 - 2, y: gy0 - 2, width: 11 * cell + 4, height: 11 * cell + 4,
        fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      /* the Gaussian window sliding across it */
      var win = S("g", {}, g), wmax = G11[5][5];
      for (i = 0; i < 11; i++) for (j = 0; j < 11; j++)
        S("rect", { x: j * cell, y: i * cell, width: cell, height: cell,
          fill: C.teal, opacity: (G11[i][j] / wmax) * 0.55 }, win);
      var frame = S("rect", { x: gx0, y: gy0, width: 11 * cell, height: 11 * cell,
        fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, gx0, gy0 + 11 * cell + 30, "weights w(i,j) sum to 1, sigma = 1.5",
        { "font-size": 14, fill: C.dim });

      var cards = [
        { t: "l - luminance", s: "compare local means mu-x and mu-y", v: "shift +10:  l = 0.997", c: C.teal },
        { t: "c - contrast", s: "compare local spreads sigma-x, sigma-y", v: "equal spread:  c = 1.000", c: C.orange },
        { t: "s - structure", s: "normalized covariance, a cosine in [-1, 1]", v: "alternating noise:  s = 0.842", c: C.blue }
      ];
      var cgrps = [];
      for (i = 0; i < 3; i++) {
        (function (cd, k) {
          var grp = S("g", { opacity: 0 }, g), cy = 150 + k * 82;
          S("rect", { x: 330, y: cy, width: 570, height: 68, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, grp);
          TX(grp, 352, cy + 27, cd.t, { "font-size": 17, "font-weight": 700, fill: cd.c });
          TX(grp, 352, cy + 52, cd.s, { "font-size": 14, fill: C.sub });
          TX(grp, 640, cy + 27, cd.v, { "font-size": 14, fill: C.dim });
          /* small meter showing value on a -1..1 scale */
          S("rect", { x: 640, y: cy + 40, width: 240, height: 8, rx: 4, fill: C.line }, grp);
          S("rect", { x: 760, y: cy + 40, width: 2, height: 8, fill: C.dim }, grp);
          cgrps.push(grp);
        })(cards[i], i);
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.sub, label: "window size" },
        { x: 500, c: C.sub, label: "Gaussian sigma" },
        { x: 800, c: C.teal, label: "index range" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var dx = Math.round(e * 3) * cell;   /* slide the window 3 cells right */
          win.setAttribute("transform", "translate(" + (gx0 + dx) + "," + gy0 + ")");
          frame.setAttribute("x", gx0 + dx);
          for (var i = 0; i < cgrps.length; i++)
            cgrps[i].setAttribute("opacity", clamp(e * 4 - i, 0, 1));
          ctr.set(["11 x 11", "1.5", "-1 to 1"]);
        }
      };
    });

  /* ============ scene 4 — three terms multiply into the index ============ */
  step("The three comparisons multiply into one number in [-1, 1].",
    "SSIM closed form (Eq. 13) with K1 = 0.01, K2 = 0.03, L = 255",
    function (g) {
      var terms = [
        { x: 300, t: "l", c: C.teal },
        { x: 450, t: "c", c: C.orange },
        { x: 600, t: "s", c: C.blue }
      ];
      var tgrps = [], i;
      for (i = 0; i < 3; i++) {
        (function (tm, k) {
          var grp = S("g", { opacity: 0 }, g);
          S("rect", { x: tm.x, y: 120, width: 70, height: 52, rx: 10, fill: "#141b23", stroke: tm.c, "stroke-width": 2 }, grp);
          TX(grp, tm.x + 35, 155, tm.t, { "font-size": 26, "font-weight": 800, fill: tm.c, "text-anchor": "middle" });
          tgrps.push(grp);
        })(terms[i], i);
      }
      TX(g, 410, 155, "x", { "font-size": 24, fill: C.dim, "text-anchor": "middle" });
      TX(g, 560, 155, "x", { "font-size": 24, fill: C.dim, "text-anchor": "middle" });
      S("path", { d: "M480 180 v26 m-7 -9 l7 9 l7 -9", stroke: C.sub, fill: "none", "stroke-width": 2 }, g);
      var eq = S("g", { opacity: 0 }, g);
      TX(eq, 480, 246, "(2 ux uy + C1)(2 uxy + C2)", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      S("line", { x1: 190, y1: 260, x2: 770, y2: 260, stroke: C.sub, "stroke-width": 2 }, eq);
      TX(eq, 480, 288, "(ux^2 + uy^2 + C1)(sx^2 + sy^2 + C2)", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(eq, 480, 316, "= SSIM(x, y)", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
      var consts = S("g", { opacity: 0 }, g);
      TX(consts, 480, 356, "C1 = (K1 x L)^2 = 6.5025      C2 = (K2 x L)^2 = 58.5225",
        { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(consts, 480, 382, "With C1 = C2 = 0 the index collapses to UQI - unstable in flat regions.",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.sub, label: "K1" },
        { x: 500, c: C.sub, label: "K2" },
        { x: 800, c: C.sub, label: "dynamic range L" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < tgrps.length; i++)
            tgrps[i].setAttribute("opacity", clamp(e * 5 - i, 0, 1));
          eq.setAttribute("opacity", clamp((t - 0.35) * 3, 0, 1));
          consts.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
          ctr.set(["0.01", "0.03", "255"]);
        }
      };
    });

  /* ============ scene 5 — same MSE, best vs worst image ============ */
  step("Same MSE = 2500: gradient search finds the best and worst images.",
    "Fig. 5 - ascent reaches 0.9337, descent -0.5411; error energy is fixed",
    function (g) {
      var cell = 9, r = mulberry32(4242), i, j;
      var init = [], best = [], worst = [];
      for (i = 0; i < 12; i++) {
        init.push([]); best.push([]); worst.push([]);
        for (j = 0; j < 12; j++) {
          init[i][j] = clamp(BASE[i][j] + (r() * 170 - 85), 5, 250);
          best[i][j] = BASE[i][j];
          worst[i][j] = clamp(128 - (BASE[i][j] - 128) * 0.85 + (r() * 40 - 20), 5, 250);
        }
      }
      var gi = S("g", { opacity: 0 }, g);
      drawThumb(gi, 120, 150, init, cell);
      TX(gi, 174, 292, "initial: random noise", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(gi, 174, 316, "MSSIM = 0.3021", { "font-size": 17, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var ar1 = S("path", { d: "M240 175 C 380 130, 480 120, 596 132 m-10 -8 l10 8 l-12 5",
        stroke: C.teal, fill: "none", "stroke-width": 2.5, opacity: 0 }, g);
      var ar2 = S("path", { d: "M240 225 C 380 300, 480 330, 596 322 m-10 -5 l10 5 l-12 8",
        stroke: C.red, fill: "none", "stroke-width": 2.5, opacity: 0 }, g);
      TX(g, 420, 128, "gradient ascent on SSIM", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      TX(g, 420, 345, "gradient descent on SSIM", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
      var gb = S("g", { opacity: 0 }, g);
      drawThumb(gb, 610, 110, best, cell);
      TX(gb, 745, 145, "ascent", { "font-size": 15, fill: C.teal });
      TX(gb, 745, 172, "MSSIM = 0.9337", { "font-size": 17, "font-weight": 700, fill: C.teal });
      var gw = S("g", { opacity: 0 }, g);
      drawThumb(gw, 610, 300, worst, cell);
      TX(gw, 745, 335, "descent", { "font-size": 15, fill: C.red });
      TX(gw, 745, 362, "MSSIM = -0.5411", { "font-size": 17, "font-weight": 700, fill: C.red });
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "MSE held fixed" },
        { x: 520, c: C.teal, label: "best MSSIM" },
        { x: 800, c: C.red, label: "worst MSSIM" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          gi.setAttribute("opacity", clamp(e * 4, 0, 1));
          ar1.setAttribute("opacity", clamp((t - 0.3) * 4, 0, 1));
          gb.setAttribute("opacity", clamp((t - 0.45) * 4, 0, 1));
          ar2.setAttribute("opacity", clamp((t - 0.55) * 4, 0, 1));
          gw.setAttribute("opacity", clamp((t - 0.7) * 4, 0, 1));
          ctr.set(["2500", "0.9337", "-0.5411"]);
        }
      };
    });

  /* ============ scene 6 — headline: Table I SROCC ============ */
  step("MSSIM wins every VQEG criterion - the headline of Table I.",
    "SROCC over 344 compressed images: 0.963 vs 0.901 / 0.947 / 0.863",
    function (g) {
      var rows = [
        { t: "PSNR", v: 0.901, c: C.sub },
        { t: "Sarnoff", v: 0.947, c: C.sub },
        { t: "UQI", v: 0.863, c: C.sub },
        { t: "MSSIM", v: 0.963, c: C.teal }
      ];
      var bx = 220, scale = function (v) { return (v - 0.8) / 0.2 * 540; }, i;
      var bars = [], vals = [];
      for (i = 0; i < rows.length; i++) {
        (function (rw, k) {
          var y = 140 + k * 56;
          TX(g, 60, y + 22, rw.t, { "font-size": 17, "font-weight": 700, fill: rw.c });
          bars.push(S("rect", { x: bx, y: y, width: 0, height: 28, rx: 6, fill: rw.c }, g));
          vals.push(TX(g, bx + 12, y + 22, rw.v.toFixed(3), { "font-size": 17, "font-weight": 700, fill: rw.c }));
        })(rows[i], i);
      }
      S("line", { x1: bx, y1: 368, x2: bx + 540, y2: 368, stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 0; i <= 4; i++) {
        var tx = bx + i * 135;
        S("line", { x1: tx, y1: 368, x2: tx, y2: 374, stroke: C.dim, "stroke-width": 1.5 }, g);
        TX(g, tx, 392, (0.8 + i * 0.05).toFixed(2), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 60, 392, "axis starts at 0.80", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.sub, label: "test images" },
        { x: 520, c: C.sub, label: "VQEG criteria won" },
        { x: 810, c: C.teal, label: "MSSIM SROCC" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < bars.length; i++) {
            var w = scale(rows[i].v) * clamp(e * 1.6 - i * 0.15, 0, 1);
            bars[i].setAttribute("width", w);
            vals[i].setAttribute("x", bx + w + 12);
          }
          ctr.set(["344", "9 / 9", "0.963"]);
        }
      };
    });

  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SSIM: image quality the way the eye sees it", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Slide an 11x11 Gaussian window over both images; compare luminance, contrast and structure.",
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