/* convonets-eccv2020.js - step-by-step animation.
 * Paper: "Convolutional Occupancy Networks"
 * (Peng, Niemeyer, Pollefeys, Geiger) arXiv:2003.04618. ECCV 2020.
 * Pool per-element features into convolutional feature planes (128^2) or
 * volumes (32^3), refine with U-Nets, and let a tiny FC decoder answer
 * "is this point inside?" - higher IoU at 1/3 the memory, whole scenes.
 * Usage: PaperAnim.mount(document.getElementById('anim'))
 * Snapshots: ?step=N (1-based) on the anim-test harness.
 * Engine (S/TX/CARD/BAR/ARR/ph/step) shared with the paper animations.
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }
  function op(el, v) { el.setAttribute("opacity", v.toFixed(3)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* arrow with a proper head */
  function ARR(parent, x1, y1, x2, y2, color, w) {
    var g = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 3, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 11, sp = 0.42;
    var p = [[x2, y2]];
    p.push([x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)]);
    p.push([x2 - L * Math.cos(ang + sp), y2 - L * Math.sin(ang + sp)]);
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }

  /* rounded card */
  function CARD(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: color || C.line, "stroke-width": 1.5 }, g);
  }

  /* horizontal bar growing left to right */
  function BAR(g, x, y, wMax, h, color) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: color }, g);
    return {
      set: function (frac) { r.setAttribute("width", Math.max(0, wMax * frac).toFixed(1)); },
      el: r
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  var DUR = 2600, HOLD = 500;

  /* deterministic pseudo-random scatter of points inside a box */
  function dots(g, x0, y0, w, h, n, color, r) {
    var els = [];
    for (var i = 0; i < n; i++) {
      var a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12543.123;
      var px = x0 + (a - Math.floor(a)) * w, py = y0 + (b - Math.floor(b)) * h;
      els.push(S("circle", { cx: px.toFixed(1), cy: py.toFixed(1), r: r || 2.4, fill: color }, g));
    }
    return els;
  }

  /* ---- Scene 1: the bottleneck - point-wise MLPs vs a feature grid ---- */
  step(
    "Step 1: The bottleneck. Occupancy networks decode each query point with a fully-connected MLP that sees only the point and a global latent - never the neighboring input evidence. Memory grows with the scene: ONet needs 7.7 GB per object at test time and cannot scale to apartments. ConvONet's fix: aggregate all evidence into a convolutional feature grid first, then decode with a tiny 32-dim network.",
    "Step 1 of 5 - the problem: point-wise decoders are blind and memory-hungry",
    function (g) {
      var left = S("g", {}, g);
      TX(left, 250, 128, "Occupancy Networks / ONet", { "font-size": 19, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      CARD(left, 90, 145, 320, 120, C.line);
      TX(left, 250, 172, "input: point cloud x", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      dots(left, 115, 185, 270, 60, 46, C.sub, 2.6);
      ARR(left, 250, 270, 250, 305, C.red);
      var big = CARD(left, 90, 310, 320, 90, C.red);
      TX(left, 250, 345, "point-wise MLP decoder", { "font-size": 18, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(left, 250, 372, "sees only (p, latent) - no neighborhood", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var m1 = TX(left, 250, 430, "7.7 GB GPU per object; explodes on scenes", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });

      var right = S("g", {}, g);
      TX(right, 710, 128, "ConvONet", { "font-size": 19, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      CARD(right, 550, 145, 320, 120, C.line);
      TX(right, 710, 172, "same input: point cloud x", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      dots(right, 575, 185, 270, 60, 46, C.sub, 2.6);
      ARR(right, 710, 270, 710, 305, C.teal);
      var grid = CARD(right, 550, 310, 320, 90, C.teal);
      TX(right, 710, 345, "convolutional feature grid", { "font-size": 18, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(right, 710, 372, "plane 128^2 or volume 32^3, refined by U-Nets", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var m2 = TX(right, 710, 430, "tiny decoder (dim 32) + 2.4 GB for 3 planes", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });

      var vs = TX(g, 480, 300, "vs", { "font-size": 22, "font-weight": 800, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          op(big, ph(t, 0.1, 0.4)); op(m1, ph(t, 0.3, 0.6));
          op(grid, ph(t, 0.1, 0.4)); op(m2, ph(t, 0.5, 0.8));
          op(vs, ph(t, 0, 0.3));
        }
      };
    }
  );

  /* ---- Scene 2: encode + pool into a feature plane / volume ---- */
  step(
    "Step 2: Encode, then pool. A task-specific extractor gives every input element a feature vector: a shallow PointNet with local pooling for point clouds, a one-layer 3D CNN for voxels. Orthographic projection onto canonical planes plus average pooling collapses thousands of features into grid cells: psi = (1/|Vi|) * sum of g_phi(q) over the elements q landing in cell Vi. Planes run at up to 128^2; volumes at 32^3.",
    "Step 2 of 5 - build the grid: per-element features, average-pooled into cells",
    function (g) {
      var src = S("g", {}, g);
      CARD(src, 50, 150, 220, 210, C.line);
      TX(src, 160, 178, "point cloud x", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var pt = dots(src, 75, 195, 170, 140, 60, C.blue, 2.6);
      ARR(src, 275, 255, 330, 255, C.sub);
      var enc = S("g", {}, g);
      CARD(enc, 335, 205, 150, 100, C.blue);
      TX(enc, 410, 243, "PointNet", { "font-size": 17, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(enc, 410, 268, "+ local pooling", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(enc, 410, 288, "or 1-layer 3D CNN", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      ARR(enc, 490, 255, 545, 255, C.sub);

      /* feature plane: 8x8 grid, pooled blobs appear */
      var plane = S("g", {}, g);
      CARD(plane, 550, 165, 180, 180, C.teal);
      TX(plane, 640, 190, "feature plane", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var cells = [];
      var hot = [[2, 2], [3, 2], [2, 3], [5, 4], [5, 5], [4, 5], [6, 2], [3, 6], [4, 6]];
      for (var r = 0; r < 8; r++) {
        for (var c = 0; c < 8; c++) {
          var isHot = hot.some(function (h) { return h[0] === c && h[1] === r; });
          cells.push({
            el: S("rect", {
              x: 558 + c * 21, y: 200 + r * 17, width: 18, height: 14, rx: 3,
              fill: isHot ? C.teal : "#1a232e", stroke: C.line, "stroke-width": 0.6
            }, plane),
            hot: isHot
          });
        }
      }
      TX(plane, 640, 360, "H x W x d  (up to 128 x 128)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      var eq = S("g", {}, g);
      TX(eq, 480, 440, "psi = (1/|Vi|) * SUM over q in Vi of g_phi(q)      [average pooling per cell]", {
        "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle"
      });
      var vol = TX(g, 830, 250, "or volume", { "font-size": 15, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      var vol2 = TX(g, 830, 274, "H x W x D x d", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var vol3 = TX(g, 830, 296, "(32^3 typical)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      return {
        update: function (t) {
          var e = ph(t, 0.05, 0.35);
          pt.forEach(function (d, i) { op(d, ph(t, i / 240, i / 240 + 0.25)); });
          op(enc, ph(t, 0.2, 0.5));
          cells.forEach(function (cell, i) {
            if (cell.hot) op(cell.el, ph(t, 0.45 + (i % 8) * 0.04, 0.75 + (i % 8) * 0.03));
          });
          op(eq, ph(t, 0.6, 0.9));
          [vol, vol2, vol3].forEach(function (v) { op(v, ph(t, 0.7, 0.95)); });
        }
      };
    }
  );

  /* ---- Scene 3: U-Net refinement fills the grid ---- */
  step(
    "Step 3: Refine with convolutional U-Nets. The pooled grid is sparse - most cells saw no evidence - and a conv-only decoder cannot reach across the gaps. A stack of convolutions with a large receptive field (2D U-Nets on planes, 3D on volumes) then inpaints and sharpens the features: every cell ends up seeing evidence from the whole grid, while the grid stays orders of magnitude smaller than the input.",
    "Step 3 of 5 - U-Net refinement: convolutions inpaint the sparse grid",
    function (g) {
      var N = 10, W = 26;
      var before = S("g", {}, g);
      TX(before, 200, 130, "pooled grid: sparse", { "font-size": 17, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      var cellsA = [];
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        var seed = Math.sin((r * N + c) * 31.7) * 1000;
        var filled = (seed - Math.floor(seed)) < 0.35;
        cellsA.push({
          el: S("rect", {
            x: 70 + c * W, y: 150 + r * W, width: W - 3, height: W - 3, rx: 4,
            fill: filled ? C.blue : "#161d26", stroke: C.line, "stroke-width": 0.8
          }, before)
        });
      }
      var sweep = S("rect", { x: 66, y: 146, width: 8, height: N * W + 6, fill: C.teal, opacity: 0 }, g);
      ARR(g, 470, 280, 530, 280, C.teal, 4);
      var unet = CARD(g, 320, 400, 320, 56, C.teal);
      TX(g, 480, 425, "2D / 3D U-Nets", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 480, 445, "residual blocks + receptive field = whole grid", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

      var after = S("g", {}, g);
      TX(after, 780, 130, "refined: dense & sharp", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var cellsB = [];
      for (var r2 = 0; r2 < N; r2++) for (var c2 = 0; c2 < N; c2++) {
        var cc = (c2 - 4.5) / 3.4, rr = (r2 - 4.5) / 3.4;
        var on = cc * cc + rr * rr < 1.6;
        cellsB.push({
          el: S("rect", {
            x: 650 + c2 * W, y: 150 + r2 * W, width: W - 3, height: W - 3, rx: 4,
            fill: on ? C.teal : "#161d26", stroke: C.line, "stroke-width": 0.8
          }, after),
          d: (r2 + c2) / (2 * N)
        });
      }
      var note = TX(g, 480, 484, "convolutional context replaces the giant point-wise MLP", {
        "font-size": 15, fill: C.sub, "text-anchor": "middle"
      });
      return {
        update: function (t) {
          var sw = ph(t, 0.05, 0.45);
          op(sweep, t > 0.05 && t < 0.5 ? 0.55 : 0);
          sweep.setAttribute("x", (66 + sw * (N * W - 8)).toFixed(1));
          cellsB.forEach(function (cell) { op(cell.el, ph(t, 0.35 + cell.d * 0.5, 0.55 + cell.d * 0.5)); });
          op(unet, ph(t, 0.1, 0.4)); op(note, ph(t, 0.7, 0.95));
        }
      };
    }
  );

  /* ---- Scene 4: query the grid, decode, train with BCE ---- */
  step(
    "Step 4: Query and train. For any point p, interpolate the grid at p and its location x to get psi(p, x) - a 32-dim context vector. A small fully-connected decoder maps (psi, x) to occupancy in [0, 1]; supervised with binary cross-entropy on sampled points, Adam, learning rate 1e-4. At inference, marching cubes on the queryable grid extracts the mesh - and a sliding window tiles the grid across an entire apartment.",
    "Step 4 of 5 - decode occupancy at any point; BCE training; marching cubes at test time",
    function (g) {
      var N = 8, W = 24;
      var grid = S("g", {}, g);
      TX(grid, 130, 135, "feature grid", { "font-size": 16, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        S("rect", {
          x: 60 + c * W, y: 150 + r * W, width: W - 3, height: W - 3, rx: 3,
          fill: ((r + 2 * c) % 3 === 0) ? "#1e4a40" : "#161d26", stroke: C.line, "stroke-width": 0.7
        }, grid);
      }
      var qp = S("circle", { cx: 60 + 5 * W + 10, cy: 150 + 3 * W + 10, r: 5, fill: C.orange }, grid);
      TX(grid, 60 + 5 * W + 20, 150 + 3 * W - 6, "query point p", { "font-size": 13, fill: C.orange });

      var psi = S("g", {}, g);
      CARD(psi, 330, 190, 180, 74, C.orange);
      TX(psi, 420, 220, "psi(p, x)", { "font-size": 19, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(psi, 420, 246, "interpolated, dim 32", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      ARR(psi, 330, 227, 285, 205, C.orange);
      ARR(g, 515, 227, 565, 227, C.sub);

      var dec = S("g", {}, g);
      CARD(dec, 570, 180, 170, 94, C.teal);
      TX(dec, 655, 212, "tiny FC decoder", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(dec, 655, 236, "psi(p, x), x", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(dec, 655, 258, "-> occupancy f in [0, 1]", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      ARR(g, 745, 227, 795, 227, C.teal);
      var outg = S("g", {}, g);
      var out = TX(outg, 845, 235, "0.97", { "font-size": 30, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(outg, 845, 262, "inside", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });

      var loss = S("g", {}, g);
      CARD(loss, 130, 380, 700, 74, C.purple);
      TX(loss, 480, 410, "L = -SUM over sampled points of  [ occ * log f + (1 - occ) * log(1 - f) ]", {
        "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle"
      });
      TX(loss, 480, 436, "binary cross-entropy   |   Adam, lr = 1e-4   |   sliding-window tiles for whole scenes", {
        "font-size": 14, fill: C.sub, "text-anchor": "middle"
      });
      return {
        update: function (t) {
          op(psi, ph(t, 0.1, 0.4));
          op(dec, ph(t, 0.3, 0.6));
          out.setAttribute("opacity", (ph(t, 0.55, 0.8)).toFixed(3));
          op(loss, ph(t, 0.65, 0.95));
          qp.setAttribute("r", (5 + 2 * Math.sin(t * 10)).toFixed(1));
        }
      };
    }
  );

  /* ---- Scene 5: headline results ---- */
  step(
    "Step 5: The payoff. On ShapeNet objects, three pooled 64^2 planes reach IoU 0.884 with 2.4 GB, beating the point-wise ONet (0.761 IoU, 7.7 GB) by a wide margin at a third of the memory. On ScanNet scenes, 3D 64^3 volumes hit Chamfer-L1 0.077 and F-score 0.886, and a sliding window of tiles reconstructs entire apartments - something no point-wise decoder can even load.",
    "Step 5 of 5 - headline: better geometry at a third of the memory, and whole scenes",
    function (g) {
      var t1 = TX(g, 60, 128, "ShapeNet objects: volumetric IoU (higher better)", { "font-size": 17, "font-weight": 700, fill: C.sub });
      var l1 = TX(g, 60, 172, "ConvONet 2D (3 x 64^2 planes)", { "font-size": 15, fill: C.ink });
      var b1 = BAR(g, 420, 158, 420, 20, C.teal);
      var v1 = TX(g, 420 + 420 + 10, 173, "0.884", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var l2 = TX(g, 60, 212, "Occupancy Networks (ONet)", { "font-size": 15, fill: C.ink });
      var b2 = BAR(g, 420, 198, 420, 20, C.grey);
      var v2 = TX(g, 420 + 420 * 0.761 + 10, 213, "0.761", { "font-size": 15, "font-weight": 700, fill: C.sub });

      var t2 = TX(g, 60, 268, "Test-time GPU memory (lower better)", { "font-size": 17, "font-weight": 700, fill: C.sub });
      var l3 = TX(g, 60, 312, "ConvONet 2D (3 x 64^2)", { "font-size": 15, fill: C.ink });
      var b3 = BAR(g, 420, 298, 420, 20, C.teal);
      var v3 = TX(g, 420 + 420 * (2.4 / 7.7) + 10, 313, "2.4 GB", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var l4 = TX(g, 60, 352, "ONet", { "font-size": 15, fill: C.ink });
      var b4 = BAR(g, 420, 338, 420, 20, C.grey);
      var v4 = TX(g, 850, 353, "7.7 GB", { "font-size": 15, "font-weight": 700, fill: C.sub });

      var t3 = TX(g, 60, 408, "ScanNet scenes, 3D 64^3 volumes", { "font-size": 17, "font-weight": 700, fill: C.sub });
      var s1 = TX(g, 60, 448, "Chamfer-L1  0.077", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var s2 = TX(g, 330, 448, "F-score  0.886", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var s3 = TX(g, 580, 448, "sliding window -> whole apartments", { "font-size": 16, "font-weight": 700, fill: C.orange });
      return {
        update: function (t) {
          b1.set(0.884 * ph(t, 0.05, 0.35)); op(v1, ph(t, 0.3, 0.45));
          b2.set(0.761 * ph(t, 0.15, 0.45)); op(v2, ph(t, 0.4, 0.55));
          b3.set((2.4 / 7.7) * ph(t, 0.4, 0.65)); op(v3, ph(t, 0.6, 0.72));
          b4.set(1.0 * ph(t, 0.45, 0.75)); op(v4, ph(t, 0.7, 0.8));
          [s1, s2, s3].forEach(function (s, i) { op(s, ph(t, 0.7 + i * 0.08, 0.85 + i * 0.08)); });
          op(t3, ph(t, 0.65, 0.8));
        }
      };
    }
  );

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "ConvONet: convolutional context for occupancy", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Pool input features into a grid, refine with U-Nets, decode occupancy with a tiny MLP.", { "font-size": 17, fill: C.sub });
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