/* assets/anim/unet-miccai2015.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/unet-miccai2015.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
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
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }  /* ============ scene 1 — 30 annotated images of touching cells ============ */
  step("Segment touching cells in 512×512 images — trained on only 30 annotated ones.",
    "one pixel-wise label per image · 30 training images (EM neuron track)",
    function (g) {
      var r = mulberry32(7);
      /* cell image tile */
      S("rect", { x: 50, y: 130, width: 250, height: 250, rx: 6, fill: "#151b22", stroke: C.line }, g);
      TX(g, 50, 116, "one 512×512 image (toy picture)", { "font-size": 15, fill: C.dim });
      var blobs = [], i, bx, by, br;
      for (i = 0; i < 9; i++) {
        bx = 90 + r() * 170; by = 170 + r() * 170; br = 18 + r() * 22;
        blobs.push(S("circle", {
          cx: bx, cy: by, r: 0, fill: i % 3 === 0 ? C.orange : C.teal,
          opacity: 0.55 + 0.3 * r()
        }, g));
        blobs.push(S("circle", { cx: bx, cy: by, r: 0, fill: "none", stroke: C.bg, "stroke-width": 2 }, g));
      }
      TX(g, 50, 402, "cells touch — the label must say where one ends", { "font-size": 15, fill: C.dim });
      /* annotated stack */
      S("path", { d: "M320 255 L368 255 M360 249 L370 255 L360 261", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      TX(g, 396, 116, "…only 30 of them are annotated (toy)", { "font-size": 15, fill: C.dim });
      var thumbs = [], k;
      for (k = 0; k < 30; k++) {
        var tx = 400 + (k % 6) * 88, ty = 140 + Math.floor(k / 6) * 52;
        thumbs.push(S("rect", { x: tx, y: ty, width: 72, height: 40, rx: 4, fill: "#151b22", stroke: C.line, opacity: 0 }, g));
        thumbs.push(S("circle", {
          cx: tx + 18 + (k * 37) % 40, cy: ty + 20, r: 0,
          fill: k % 3 === 0 ? C.orange : C.teal, opacity: 0.8
        }, g));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "annotated training images" },
        { x: 480, c: C.teal, label: "image side (px)" },
        { x: 780, c: C.blue, label: "labels per pixel" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < blobs.length; i2 += 2) {
            var on = clamp(e * 5 - i2 / 2, 0, 1);
            blobs[i2].setAttribute("r", 26 * on);
            blobs[i2 + 1].setAttribute("r", 26 * on);
          }
          var n = Math.floor(e * 31);
          for (i2 = 0; i2 < thumbs.length; i2 += 2) {
            var on2 = clamp(n - i2 / 2, 0, 1);
            thumbs[i2].setAttribute("opacity", on2);
            thumbs[i2 + 1].setAttribute("r", 9 * on2);
          }
          ctr.set([String(Math.min(30, n)), "512", "1 class each"]);
        }
      };
    });

  /* ============ scene 2 — contracting path ============ */
  step("Contract: unpadded 3×3 convs shrink the map; 2×2 pooling halves it and doubles channels.",
    "toy sizes (real design: valid convs + 2×2 max-pool per level)",
    function (g) {
      /* three grids shrinking, colours deepening */
      var maps = [
        { x: 70, y: 150, n: 12, s: 12, c: "#2dd4a7", lab: "62×62 × 64ch  (toy)" },
        { x: 380, y: 175, n: 8, s: 16, c: "#3fb7d8", lab: "31×31 × 128ch" },
        { x: 660, y: 205, n: 5, s: 20, c: "#5aa7f0", lab: "coarser, more context" }
      ];
      var r = mulberry32(21), i, j, m, rects = [], all = [];
      for (i = 0; i < maps.length; i++) {
        m = maps[i]; all[i] = [];
        for (j = 0; j < m.n * m.n; j++) {
          var v = r();
          var col = v < 0.22 ? "#151b22" : m.c;
          all[i].push(S("rect", {
            x: m.x + (j % m.n) * m.s, y: m.y + Math.floor(j / m.n) * m.s,
            width: m.s - 1, height: m.s - 1, fill: col, opacity: 0
          }, g));
        }
        rects.push(TX(g, m.x, m.y + m.n * m.s + 26, m.lab, { "font-size": 15, fill: C.dim, opacity: 0 }));
      }
      /* arrows + captions between maps */
      var arrows = [
        { d: "M250 210 L350 210 M342 204 L352 210 L342 216", lab: "2×2 max-pool: ÷2 res, ×2 ch" },
        { d: "M545 230 L628 230 M620 224 L630 230 L620 236", lab: "pool again" }
      ];
      for (i = 0; i < arrows.length; i++) {
        S("path", { d: arrows[i].d, stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
        TX(g, (arrows[i].d[1] === "M" ? 300 : 588), 190, arrows[i].lab, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 70, 116, "contracting path — each level: two 3×3 valid convs + ReLU, then pool", { "font-size": 16, fill: C.sub });
      TX(g, 70, 402, "valid convs lose 2 px per pass: 64→62→60… so skips must be cropped later", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "px lost per valid conv" },
        { x: 480, c: C.blue, label: "channels after pool" },
        { x: 780, c: C.orange, label: "resolution after pool" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2, k = 0;
          for (i2 = 0; i2 < all.length; i2++) {
            for (var j2 = 0; j2 < all[i2].length; j2++, k++) {
              all[i2][j2].setAttribute("opacity", clamp(e * (all.length + 1) - i2 - 0.5, 0, 1));
            }
            rects[i2].setAttribute("opacity", clamp(e * (all.length + 1) - i2 - 0.5, 0, 1));
          }
          ctr.set(["2 px", "×2", "÷2"]);
        }
      };
    });

  /* ============ scene 3 — bottleneck, expand, skip connections ============ */
  step("Expand: up-convolution grows the map back; cropped encoder maps are concatenated along the way.",
    "skip = concat(crop(encoder map), up-conv feature) → two 3×3 convs fuse “what” with “where exactly”",
    function (g) {
      /* bottom: bottleneck grid */
      TX(g, 400, 392, "bottleneck (toy: 32×32)", { "font-size": 15, fill: C.dim });
      var r = mulberry32(33), i;
      var bn = [];
      for (i = 0; i < 25; i++)
        bn.push(S("rect", { x: 410 + (i % 5) * 10, y: 310 + Math.floor(i / 5) * 10, width: 9, height: 9, fill: r() < 0.3 ? "#151b22" : C.blue, opacity: 0 }, g));
      /* up arrow */
      S("path", { d: "M435 300 L435 262 M429 270 L435 260 L441 270", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      TX(g, 452, 285, "up-conv: ×2, channels ÷2", { "font-size": 15, fill: C.sub });
      /* expanded grid */
      var up = [];
      for (i = 0; i < 64; i++)
        up.push(S("rect", { x: 405 + (i % 8) * 8, y: 178 + Math.floor(i / 8) * 8, width: 7, height: 7, fill: r() < 0.3 ? "#151b22" : C.blue, opacity: 0 }, g));
      /* skip grids on the left */
      var sk1 = [], sk2 = [];
      for (i = 0; i < 36; i++)
        sk1.push(S("rect", { x: 120 + (i % 6) * 9, y: 150 + Math.floor(i / 6) * 9, width: 8, height: 8, fill: r() < 0.3 ? "#151b22" : C.teal, opacity: 0 }, g));
      for (i = 0; i < 100; i++)
        sk2.push(S("rect", { x: 82 + (i % 10) * 7, y: 268 + Math.floor(i / 10) * 7, width: 6, height: 6, fill: r() < 0.3 ? "#151b22" : "#2dd4a7", opacity: 0 }, g));
      TX(g, 100, 136, "saved crop from contract", { "font-size": 15, fill: C.dim });
      TX(g, 82, 254, "saved crop (bigger)", { "font-size": 15, fill: C.dim });
      /* concat arrows */
      S("path", { d: "M175 190 L395 200 M387 195 L397 200 L387 205", stroke: C.orange, fill: "none", "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      S("path", { d: "M155 300 L400 230 M390 228 L402 229 L392 236", stroke: C.orange, fill: "none", "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      TX(g, 82, 366, "concat + crop, then 2× 3×3 conv", { "font-size": 15, fill: C.orange });
      /* fused output on the right */
      var out = [];
      for (i = 0; i < 64; i++)
        out.push(S("rect", { x: 590 + (i % 8) * 10, y: 180 + Math.floor(i / 8) * 10, width: 9, height: 9, fill: "#151b22", opacity: 0 }, g));
      TX(g, 588, 162, "fused: “what” (deep) + “where exactly” (skip)", { "font-size": 15, fill: C.sub });
      S("path", { d: "M475 210 L575 210 M567 204 L577 210 L567 216", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "channels after up-conv" },
        { x: 480, c: C.orange, label: "skip maps re-used" },
        { x: 780, c: C.blue, label: "convs to fuse" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < bn.length; i2++) bn[i2].setAttribute("opacity", clamp(e * 8 - 6, 0, 1));
          for (i2 = 0; i2 < up.length; i2++) up[i2].setAttribute("opacity", clamp(e * 6 - 3, 0, 1));
          for (i2 = 0; i2 < sk1.length; i2++) sk1[i2].setAttribute("opacity", clamp(e * 6 - 2, 0, 1));
          for (i2 = 0; i2 < sk2.length; i2++) sk2[i2].setAttribute("opacity", clamp(e * 6 - 1.5, 0, 1));
          for (i2 = 0; i2 < out.length; i2++)
            out[i2].setAttribute("opacity", clamp(e * 4 - 3, 0, 1)),
            out[i2].setAttribute("fill", i2 % 8 < 5 ? C.teal : C.blue);
          ctr.set(["÷2", "2 crops", "2× 3×3"]);
        }
      };
    });

  /* ============ scene 4 — 1×1 conv classifies every pixel, borders weigh 10× ============ */
  step("A 1×1 conv turns each 64-vector into class scores; border pixels get ≈10× loss weight.",
    "weighted cross-entropy: w₀ = 10 on borders (σ = 5) — toy pixel map",
    function (g) {
      /* a pixel map: background, cell body, border ring */
      var N = 16, sz = 15, x0 = 120, y0 = 130, cells = [], i;
      function kind(px, py) {
        var dx = px - 6.5, dy = py - 7.5, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 4.2) return 1;                       /* cell 1 body */
        if (d < 5.6) return 3;                       /* its border ring */
        if (px >= 12 && px <= 13 && py >= 4 && py <= 11) return 2; /* touching neighbour */
        if (px === 11 && py >= 3 && py <= 12) return 3;            /* border between cells */
        return 0;
      }
      var cols = ["#1a222c", C.teal, C.orange, C.red];
      for (i = 0; i < N * N; i++) {
        var px = i % N, py = Math.floor(i / N), k = kind(px, py);
        cells.push({
          el: S("rect", { x: x0 + px * sz, y: y0 + py * sz, width: sz - 1, height: sz - 1, fill: cols[0], opacity: 0 }, g),
          k: k
        });
      }
      TX(g, x0, y0 - 14, "toy pixel map", { "font-size": 15, fill: C.dim });
      legend(g, [{ c: C.teal, label: "cell" }, { c: C.orange, label: "cell (2nd)" }, { c: C.red, label: "border — weight 10×" }], 396);
      /* scanning conv bar */
      var scan = S("rect", { x: x0, y: y0 - 6, width: 3, height: N * sz + 10, fill: C.blue, opacity: 0 }, g);
      TX(g, 500, 150, "1×1 conv sweeps every pixel:", { "font-size": 16, fill: C.sub });
      TX(g, 500, 180, "64 features → K class scores", { "font-size": 16, fill: C.sub });
      TX(g, 500, 210, "softmax → argmax → segmentation", { "font-size": 16, fill: C.sub });
      TX(g, 500, 252, "loss = Σ w(p)·CE(p):", { "font-size": 16, fill: C.ink });
      TX(g, 500, 280, "border pixels count ≈10× normal", { "font-size": 16, fill: C.red });
      TX(g, 500, 308, "so touching cells actually separate", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "border weight w₀ (toy)" },
        { x: 480, c: C.teal, label: "features per pixel" },
        { x: 780, c: C.blue, label: "pixels classified" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          scan.setAttribute("opacity", e < 1 ? 1 : 0);
          scan.setAttribute("x", x0 + e * N * sz);
          for (var i2 = 0; i2 < cells.length; i2++) {
            var cx = i2 % N;
            cells[i2].el.setAttribute("opacity", clamp(e * N - cx + 1, 0, 1));
            if (e * N - cx + 1 > 0.5) cells[i2].el.setAttribute("fill", cols[cells[i2].k]);
          }
          ctr.set(["10×", "64", fmt(N * N) + " (toy)"]);
        }
      };
    });

  /* ============ scene 5 — overlap-tile strategy ============ */
  step("Arbitrarily large images: sliding 512×512 tiles, keep the valid centre, stitch.",
    "overlap-tile with mirrored borders → 512×512 image in < 1 s (paper)",
    function (g) {
      /* big image */
      var X = 80, Y = 120, W = 300, H = 260;
      S("rect", { x: X, y: Y, width: W, height: H, rx: 6, fill: "#151b22", stroke: C.line }, g);
      var r = mulberry32(51), i;
      for (i = 0; i < 14; i++)
        S("circle", { cx: X + 20 + r() * (W - 40), cy: Y + 20 + r() * (H - 40), r: 8 + r() * 14, fill: i % 3 ? C.teal : C.orange, opacity: 0.5 }, g);
      TX(g, X, Y - 12, "one huge (toy) image", { "font-size": 15, fill: C.dim });
      /* sliding tile window */
      var win = S("rect", { x: X, y: Y, width: 190, height: 170, fill: "none", stroke: C.blue, "stroke-width": 2.5, rx: 4 }, g);
      /* done regions */
      var done = S("rect", { x: X, y: Y, width: 0, height: 0, fill: C.teal, opacity: 0.18 }, g);
      /* stitched result on the right */
      var res = S("rect", { x: 560, y: 140, width: 300, height: 220, rx: 6, fill: "#101720", stroke: C.line }, g);
      TX(g, 560, 128, "stitched prediction", { "font-size": 15, fill: C.dim });
      var segs = [], j;
      for (j = 0; j < 26; j++)
        segs.push(S("circle", {
          cx: 580 + ((j * 97) % 260), cy: 165 + ((j * 61) % 170), r: 0,
          fill: j % 3 ? C.teal : C.orange, opacity: 0.75
        }, g));
      S("path", { d: "M400 250 L540 250 M532 244 L542 250 L532 256", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      TX(g, 420, 238, "keep valid centre, stitch", { "font-size": 15, fill: C.sub });
      TX(g, 80, 402, "mirrored borders stop the valid convs from losing edge information", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "tile side (px, paper)" },
        { x: 480, c: C.teal, label: "overlap margins" },
        { x: 780, c: C.orange, label: "seconds per 512² (paper)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          /* tile visits 2×2 positions */
          var pos = Math.min(3, Math.floor(e * 4)), f = e * 4 - pos;
          var xs = [X, X + W - 190, X, X + W - 190], ys = [Y, Y, Y + H - 170, Y + H - 170];
          win.setAttribute("x", lerp(xs[pos], xs[(pos + 1) % 4], f * 0.3));
          win.setAttribute("y", lerp(ys[pos], ys[(pos + 1) % 4], f * 0.3));
          win.setAttribute("opacity", e < 1 ? 1 : 0);
          done.setAttribute("width", W * clamp(e * 1.2 - 0.2, 0, 1));
          done.setAttribute("height", H * clamp(e * 1.2 - 0.6, 0, 1));
          for (var j2 = 0; j2 < segs.length; j2++)
            segs[j2].setAttribute("r", 16 * clamp(e * 30 - j2, 0, 1));
          ctr.set(["512", "68 px each", "< 1 s"]);
        }
      };
    });

  /* ============ scene 6 — results ============ */
  step("30 images beat the field: warping error 0.000353 (rank 1); cell IoU 92.0% and 77.6%.",
    "Tables 1–2: EM neuron warping error (↓) · PhC-U373 IoU 92.0 vs 83 · DIC-HeLa 77.6 vs 46",
    function (g) {
      TX(g, 60, 130, "EM neuron challenge — warping error, lower is better", { "font-size": 17, fill: C.sub });
      var rows = [
        { lab: "u-net (7 rotations)", v: 0.000353, c: C.teal, tag: "rank 1" },
        { lab: "IDSIA (Ciresan et al.)", v: 0.000420, c: "#3d4956", tag: "" },
        { lab: "human values", v: 0.000005, c: C.orange, tag: "≈0" }
      ];
      var maxV = 0.00042, i, bars = [];
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, 168 + i * 44, rows[i].lab, { "font-size": 15, fill: C.ink });
        bars.push(S("rect", { x: 300, y: 154 + i * 44, width: 0, height: 20, rx: 3, fill: rows[i].c }, g));
        TX(g, 300 + Math.max(30, rows[i].v / maxV * 520) + 12, 170 + i * 44,
          rows[i].v.toFixed(6).replace(/^0\./, ".") + (rows[i].tag ? "  · " + rows[i].tag : ""),
          { "font-size": 15, fill: rows[i].c === "#3d4956" ? C.sub : rows[i].c });
      }
      TX(g, 60, 320, "Cell segmentation — IoU, higher is better (few training images)", { "font-size": 17, fill: C.sub });
      var ious = [
        { lab: "PhC-U373 (35 train)", u: 92.0, r: 83 },
        { lab: "DIC-HeLa (20 train)", u: 77.6, r: 46 }
      ];
      var bars2 = [];
      for (i = 0; i < ious.length; i++) {
        TX(g, 60, 356 + i * 40, ious[i].lab, { "font-size": 15, fill: C.ink });
        bars2.push(S("rect", { x: 250, y: 344 + i * 40, width: 0, height: 12, rx: 3, fill: C.teal }, g));
        bars2.push(S("rect", { x: 250, y: 358 + i * 40, width: 0, height: 8, rx: 3, fill: "#3d4956" }, g));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "IoU · PhC-U373" },
        { x: 480, c: C.blue, label: "IoU · DIC-HeLa" },
        { x: 780, c: C.orange, label: "EM warping error" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < bars.length; i2++)
            bars[i2].setAttribute("width", Math.max(3, rows[i2].v / maxV * 520) * e);
          for (i2 = 0; i2 < bars2.length; i2 += 2) {
            bars2[i2].setAttribute("width", ious[i2 / 2].u / 100 * 600 * e);
            bars2[i2 + 1].setAttribute("width", ious[i2 / 2].r / 100 * 600 * e);
          }
          ctr.set([e > 0.9 ? "92.0%" : "—", e > 0.9 ? "77.6%" : "—", e > 0.9 ? "0.000353" : "—"]);
        }
      };
    });  /* ============ mount ============ */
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
    TX(svg, 40, 54, "How U-Net segments with 30 labels", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A symmetric U: contract for context, expand with skips for exact borders — pixel-wise, all the way up.", { "font-size": 17, fill: C.sub });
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