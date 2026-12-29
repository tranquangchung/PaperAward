/* PointPillars (CVPR 2019) - LiDAR detection via vertical pillars + pseudo-image */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    if (!a.fill) a.fill = C.sub;
    if (!a["font-size"]) a["font-size"] = 16;
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#c084fc", grey: "#3d4956" };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: the problem - voxels are ~97% empty ---- */
  step("LiDAR point clouds are ~97% sparse, so dense 3D convolutions waste compute on empty voxels.",
    "PointPillars keeps only the occupied vertical columns - the 'pillars'.",
    function (g) {
      var panels = [];
      var titles = ["Raw LiDAR (bird's-eye view)", "Dense 3D voxel grid", "Pillars: occupied columns only"];
      var subs = ["points hug a few objects", "~97% of voxels empty", "encode only what is there"];
      for (var i = 0; i < 3; i++) {
        var x = 55 + i * 295;
        var pg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 120, width: 270, height: 230, rx: 12, fill: "#131a22", stroke: C.line }, pg);
        TX(pg, x + 135, 148, titles[i], { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(pg, x + 135, 170, subs[i], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        panels.push(pg);
      }
      /* panel A: sparse scatter in 3 clusters */
      var pA = panels[0];
      var clusters = [[130, 250], [215, 225], [185, 305]];
      for (var c = 0; c < 3; c++) {
        for (var k = 0; k < 16; k++) {
          var a = k * 2.39996 + c;
          var rr = 6 + 16 * Math.abs(Math.sin(k * 1.7 + c));
          S("circle", { cx: clusters[c][0] + rr * Math.cos(a), cy: clusters[c][1] + rr * Math.sin(a) * 0.7, r: 2.2, fill: c === 0 ? C.teal : (c === 1 ? C.blue : C.orange) }, pA);
        }
      }
      /* panel B: voxel grid mostly empty */
      var pB = panels[1];
      for (var r = 0; r < 6; r++) {
        for (var cc = 0; cc < 9; cc++) {
          var occ = (r === 3 && (cc === 2 || cc === 3)) || (r === 5 && cc === 6);
          S("rect", { x: 380 + cc * 24, y: 195 + r * 20, width: 21, height: 17, rx: 2, fill: occ ? C.teal : "none", stroke: occ ? C.teal : C.line, "stroke-width": 1, opacity: occ ? 1 : 0.55 }, pB);
        }
      }
      TX(pB, 486, 338, "empty voxels: ~97%", { "font-size": 16, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      /* panel C: pillars standing on ground grid */
      var pC = panels[1 + 1];
      var base = 310;
      for (var q = 0; q < 8; q++) {
        S("line", { x1: 690 + q * 30, y1: base, x2: 690 + q * 30, y2: base + 14, stroke: C.line, "stroke-width": 1 }, pC);
      }
      S("line", { x1: 682, y1: base, x2: 928, y2: base, stroke: C.line, "stroke-width": 1 }, pC);
      var heights = [0, 0, 52, 78, 0, 0, 34, 0];
      var pxs = [700, 730, 760, 790, 820, 850, 880, 910];
      for (var h = 0; h < 8; h++) {
        if (heights[h] === 0) continue;
        S("rect", { x: pxs[h] - 8, y: base - heights[h], width: 16, height: heights[h], rx: 3, fill: h === 3 ? C.teal : C.blue, opacity: 0.9 }, pC);
        for (var d = 0; d < heights[h] / 12; d++) {
          S("circle", { cx: pxs[h], cy: base - 8 - d * 12, r: 2, fill: C.bg }, pC);
        }
      }
      TX(pC, 805, 342, "vertical pillars, 0.16 m apart", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var t0 = TX(g, 480, 400, "", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i2 = 0; i2 < 3; i2++) panels[i2].setAttribute("opacity", clamp(e * 3 - i2, 0, 1));
          t0.textContent = e > 0.75 ? "Skip empty space: only non-empty pillars get encoded." : "";
        }
      };
    });

  /* ---- Scene 2: points -> pillars on a 0.16 m grid ---- */
  step("Discretize the ground plane into 0.16 m cells; points falling in a cell form one pillar.",
    "Limits keep it fast: at most 12,000 pillars and 100 points per pillar.",
    function (g) {
      var gx = 80, gy = 150, cell = 26, cols = 15, rows = 8;
      var grid = S("g", {}, g);
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          S("rect", { x: gx + c * cell, y: gy + r * cell, width: cell - 2, height: cell - 2, rx: 2, fill: "none", stroke: C.line, "stroke-width": 1 }, grid);
        }
      }
      TX(grid, gx + cols * cell / 2, gy + rows * cell + 30, "bird's-eye view grid, 0.16 m per cell", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* occupied cells with point blobs */
      var occ = [[3, 2, 4], [4, 2, 6], [4, 3, 3], [10, 5, 5], [11, 5, 7], [7, 6, 2]];
      var fills = [];
      for (var o = 0; o < occ.length; o++) {
        var ox = gx + occ[o][0] * cell, oy = gy + occ[o][1] * cell, n = occ[o][2];
        var fg = S("g", { opacity: 0 }, grid);
        S("rect", { x: ox, y: oy, width: cell - 2, height: cell - 2, rx: 2, fill: C.teal, opacity: 0.22 }, fg);
        for (var p = 0; p < n; p++) {
          S("circle", { cx: ox + 6 + (p * 7) % (cell - 8), cy: oy + 6 + ((p * 11) % (cell - 8)), r: 2.4, fill: C.teal }, fg);
        }
        fills.push(fg);
      }
      /* zoom of one pillar */
      var zg = S("g", { opacity: 0 }, g);
      var zx = 560, zy = 380;
      S("rect", { x: zx - 20, y: 130, width: 330, height: 290, rx: 12, fill: "#131a22", stroke: C.line }, zg);
      TX(zg, zx + 145, 160, "one pillar", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: zx - 5, y1: zy, x2: zx + 295, y2: zy, stroke: C.line, "stroke-width": 1 }, zg);
      var ph = [60, 95, 45, 120];
      for (var h2 = 0; h2 < 4; h2++) {
        var hx = zx + 30 + h2 * 62;
        S("rect", { x: hx - 13, y: zy - ph[h2], width: 26, height: ph[h2], rx: 4, fill: h2 === 3 ? C.teal : C.blue, opacity: 0.85 }, zg);
        for (var d2 = 0; d2 < ph[h2] / 14; d2++) {
          S("circle", { cx: hx - 4 + (d2 % 3) * 4, cy: zy - 10 - d2 * 14, r: 2, fill: C.bg }, zg);
        }
      }
      TX(zg, zx + 145, zy + 26, "points stacked by height (z)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var badges = ["<= 12,000 pillars / scan", "<= 100 points / pillar"];
      var bg2 = [];
      for (var b = 0; b < 2; b++) {
        var bgy = S("g", { opacity: 0 }, g);
        S("rect", { x: 90 + b * 210, y: 430, width: 195, height: 40, rx: 10, fill: "#131a22", stroke: C.teal }, bgy);
        TX(bgy, 187 + b * 210, 455, badges[b], { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
        bg2.push(bgy);
      }
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < fills.length; i++) fills[i].setAttribute("opacity", clamp(e * fills.length - i, 0, 1));
          zg.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          for (var b2 = 0; b2 < 2; b2++) bg2[b2].setAttribute("opacity", clamp(e * 3 - 2.2 - b2 * 0.2, 0, 1));
        }
      };
    });

  /* ---- Scene 3: decorate points, tiny PointNet encodes each pillar ---- */
  step("Each point gets 9 features; one shared MLP + max-pool turns a pillar into a 64-d vector.",
    "Pillar encoding takes 1.3 ms - vs 190 ms for VoxelNet's 3D convolutions.",
    function (g) {
      /* left: 9-d feature chips */
      var lg = S("g", { opacity: 0 }, g);
      S("rect", { x: 55, y: 120, width: 250, height: 250, rx: 12, fill: "#131a22", stroke: C.line }, lg);
      TX(lg, 180, 148, "point features (9-d)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var chips = [
        { l: "x, y, z", c: C.teal, d: "position" },
        { l: "r", c: C.blue, d: "reflectance" },
        { l: "dx, dy, dz", c: C.orange, d: "offset to centroid" },
        { l: "px, py", c: C.purple, d: "offset to center" }
      ];
      for (var i = 0; i < chips.length; i++) {
        var cy = 168 + i * 47;
        S("rect", { x: 72, y: cy, width: 216, height: 38, rx: 8, fill: "#0e1217", stroke: chips[i].c }, lg);
        TX(lg, 84, cy + 24, chips[i].l, { "font-size": 15, "font-weight": 700, fill: chips[i].c });
        TX(lg, 172, cy + 24, chips[i].d, { "font-size": 12.5, fill: C.dim });
      }
      /* middle: shared MLP + maxpool */
      var mg = S("g", { opacity: 0 }, g);
      S("rect", { x: 350, y: 150, width: 180, height: 90, rx: 12, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, mg);
      TX(mg, 440, 185, "shared MLP", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(mg, 440, 210, "same for every point", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 315, y1: 195, x2: 344, y2: 195, stroke: C.sub, "stroke-width": 2 }, mg);
      S("path", { d: "M 344 195 l -8 -5 v 10 z", fill: C.sub }, mg);
      S("rect", { x: 350, y: 275, width: 180, height: 70, rx: 12, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5 }, mg);
      TX(mg, 440, 305, "max-pool", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(mg, 440, 328, "over <= 100 points", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 440, y1: 244, x2: 440, y2: 269, stroke: C.sub, "stroke-width": 2 }, mg);
      S("path", { d: "M 440 275 l -5 -8 h 10 z", fill: C.sub }, mg);
      var vec = S("g", { opacity: 0 }, mg);
      S("rect", { x: 350, y: 380, width: 180, height: 34, rx: 8, fill: C.teal, opacity: 0.25, stroke: C.teal }, vec);
      TX(vec, 440, 402, "64-d pillar vector", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      S("line", { x1: 440, y1: 349, x2: 440, y2: 374, stroke: C.sub, "stroke-width": 2 }, vec);
      /* right: encoding time comparison */
      var rg = S("g", { opacity: 0 }, g);
      TX(rg, 760, 148, "encoder time per frame", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var times = [
        { l: "VoxelNet 3D conv", ms: 190, c: C.red },
        { l: "SECOND (open encoder)", ms: 48, c: C.orange },
        { l: "PointPillars MLP", ms: 1.3, c: C.teal }
      ];
      var bars = [];
      for (var t2 = 0; t2 < 3; t2++) {
        var by = 175 + t2 * 72;
        TX(rg, 620, by + 14, times[t2].l, { "font-size": 14, fill: C.sub });
        var w = Math.max(6, times[t2].ms / 190 * 260);
        var bar = S("rect", { x: 620, y: by + 22, width: w, height: 22, rx: 4, fill: times[t2].c, opacity: 0.9 }, rg);
        TX(rg, 620 + w + 10, by + 39, times[t2].ms + " ms", { "font-size": 15, "font-weight": 700, fill: times[t2].c });
        bars.push(bar);
      }
      TX(rg, 760, 415, "146x faster than VoxelNet's encoder", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          lg.setAttribute("opacity", clamp(e * 4, 0, 1));
          mg.setAttribute("opacity", clamp(e * 4 - 1, 0, 1));
          vec.setAttribute("opacity", clamp(e * 4 - 2.6, 0, 1));
          rg.setAttribute("opacity", clamp(e * 4 - 1.6, 0, 1));
          for (var i = 0; i < bars.length; i++) bars[i].setAttribute("width", clamp(e * 3 - 1.8 - i * 0.25, 0, 1) * Math.max(6, times[i].ms / 190 * 260));
        }
      };
    });

  /* ---- Scene 4: scatter to pseudo-image, detect with a 2D CNN ---- */
  step("Pillar vectors are scattered onto a BEV grid, then an off-the-shelf 2D CNN detects objects.",
    "Same 2D backbone and SSD head as image detection - no 3D convolutions.",
    function (g) {
      /* left: pillar grid */
      var gx = 70, gy = 160, cell = 20, cols = 12, rows = 8;
      var pg = S("g", {}, g);
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          S("rect", { x: gx + c * cell, y: gy + r * cell, width: cell - 2, height: cell - 2, rx: 2, fill: "none", stroke: C.line, "stroke-width": 1 }, pg);
        }
      }
      var occ = [[2, 2, 0.9], [3, 2, 0.6], [3, 3, 0.45], [8, 5, 0.8], [9, 5, 0.55], [6, 1, 0.35]];
      var cells = [];
      for (var o = 0; o < occ.length; o++) {
        var fg = S("rect", { x: gx + occ[o][0] * cell, y: gy + occ[o][1] * cell, width: cell - 2, height: cell - 2, rx: 2, fill: C.teal, opacity: 0 }, pg);
        cells.push({ el: fg, a: occ[o][2] });
      }
      TX(pg, gx + cols * cell / 2, gy + rows * cell + 28, "pillars (sparse)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* arrow */
      var ar = S("g", { opacity: 0 }, g);
      S("line", { x1: 335, y1: 240, x2: 395, y2: 240, stroke: C.sub, "stroke-width": 2.5 }, ar);
      S("path", { d: "M 401 240 l -10 -6 v 12 z", fill: C.sub }, ar);
      TX(ar, 368, 218, "scatter", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      /* middle: dense pseudo-image */
      var ig = S("g", { opacity: 0 }, g);
      var ix = 415;
      for (var r2 = 0; r2 < rows; r2++) {
        for (var c2 = 0; c2 < cols; c2++) {
          var near = 0;
          for (var o2 = 0; o2 < occ.length; o2++) {
            if (Math.abs(occ[o2][0] - c2) <= 1 && Math.abs(occ[o2][1] - r2) <= 1) near = Math.max(near, occ[o2][2]);
          }
          S("rect", { x: ix + c2 * cell, y: gy + r2 * cell, width: cell - 2, height: cell - 2, rx: 2, fill: near > 0 ? C.teal : "#161d26", opacity: near > 0 ? 0.15 + near * 0.5 : 1 }, ig);
        }
      }
      TX(ig, ix + cols * cell / 2, gy + rows * cell + 28, "pseudo-image (dense)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* right: 2D CNN + boxes */
      var dg = S("g", { opacity: 0 }, g);
      S("rect", { x: 690, y: 150, width: 215, height: 180, rx: 12, fill: "#131a22", stroke: C.line }, dg);
      TX(dg, 797, 178, "2D CNN + SSD head", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(dg, 797, 202, "3D box = x, y, z, l, w, h,", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(dg, 797, 222, "yaw + velocity", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      var boxg = S("g", { opacity: 0 }, dg);
      S("rect", { x: 715, y: 245, width: 70, height: 40, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 2 }, boxg);
      TX(boxg, 750, 268, "Car", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      S("rect", { x: 805, y: 250, width: 34, height: 30, rx: 3, fill: "none", stroke: C.orange, "stroke-width": 2 }, boxg);
      TX(boxg, 822, 268, "Ped", { "font-size": 12, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      S("line", { x1: 655, y1: 240, x2: 683, y2: 240, stroke: C.sub, "stroke-width": 2.5 }, dg);
      S("path", { d: "M 689 240 l -10 -6 v 12 z", fill: C.sub }, dg);
      var note = TX(g, 480, 430, "", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < cells.length; i++) cells[i].el.setAttribute("opacity", clamp(e * 4 - i * 0.4, 0, 1) * cells[i].a);
          ar.setAttribute("opacity", clamp(e * 4 - 1.4, 0, 1));
          ig.setAttribute("opacity", clamp(e * 4 - 1.6, 0, 1));
          dg.setAttribute("opacity", clamp(e * 4 - 2.2, 0, 1));
          boxg.setAttribute("opacity", clamp(e * 4 - 3.2, 0, 1));
          note.textContent = e > 0.85 ? "A plain 2D convolutional network now sees the scene." : "";
        }
      };
    });

  /* ---- Scene 5: where the 16.2 ms goes ---- */
  step("Full pipeline: 16.2 ms per frame - filter, organize, encode, backbone, head, NMS.",
    "16.2 ms total on an i7 + GTX 1080 Ti, including GPU upload.",
    function (g) {
      var parts = [
        { l: "filter", ms: 1.4, c: C.grey },
        { l: "organize + decorate", ms: 2.7, c: C.blue },
        { l: "upload", ms: 2.9, c: C.purple },
        { l: "encode", ms: 1.3, c: C.teal },
        { l: "scatter", ms: 0.1, c: C.dim },
        { l: "backbone + head", ms: 7.7, c: C.orange },
        { l: "NMS", ms: 0.1, c: C.dim }
      ];
      var total = 16.2, x0 = 70, W = 820, y = 200, h = 46;
      var bg5 = S("g", { opacity: 0 }, g);
      TX(bg5, 480, 140, "runtime per frame (KITTI car + ped/cyc)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var segs = [], xx = x0;
      for (var i = 0; i < parts.length; i++) {
        var w = parts[i].ms / total * W;
        var sg = S("rect", { x: xx, y: y, width: 0, height: h, fill: parts[i].c, opacity: 0.92 }, bg5);
        segs.push({ el: sg, w: w });
        xx += w;
      }
      S("rect", { x: x0, y: y, width: W, height: h, rx: 6, fill: "none", stroke: C.line }, bg5);
      TX(bg5, x0 + W / 2, y + h + 34, "16.2 ms  =  62 frames per second", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      /* legend, 2 rows */
      var lgd = [];
      for (var j = 0; j < parts.length; j++) {
        var lx = 70 + (j % 4) * 215, ly = 320 + Math.floor(j / 4) * 42;
        var row = S("g", { opacity: 0 }, bg5);
        S("rect", { x: lx, y: ly, width: 16, height: 16, rx: 3, fill: parts[j].c }, row);
        TX(row, lx + 24, ly + 13, parts[j].l + "  " + parts[j].ms + " ms", { "font-size": 14.5, fill: C.sub });
        lgd.push(row);
      }
      var hl = S("g", { opacity: 0 }, g);
      S("rect", { x: 165, y: 420, width: 630, height: 46, rx: 10, fill: "#131a22", stroke: C.teal }, hl);
      TX(hl, 480, 449, "encoder is only 1.3 ms - the 2D CNN dominates (7.7 ms)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          bg5.setAttribute("opacity", clamp(e * 3, 0, 1));
          for (var i = 0; i < segs.length; i++) segs[i].el.setAttribute("width", clamp(e * 2.2 - i * 0.12, 0, 1) * segs[i].w);
          for (var j = 0; j < lgd.length; j++) lgd[j].setAttribute("opacity", clamp(e * 2.5 - 0.9 - j * 0.08, 0, 1));
          hl.setAttribute("opacity", clamp(e * 2.5 - 1.8, 0, 1));
        }
      };
    });

  /* ---- Scene 6: headline result - KITTI BEV ---- */
  step("KITTI bird's-eye-view: PointPillars wins on accuracy AND speed - 66.19 mAP at 62 Hz.",
    "With coarser 0.28 m2 bins it reaches 105 Hz, still ahead of every baseline.",
    function (g) {
      var px = 110, py = 130, pw = 480, ph = 300; /* plot: x = Hz 0..70, y = mAP 55..68 */
      var pg = S("g", {}, g);
      S("rect", { x: px, y: py, width: pw, height: ph, rx: 8, fill: "#131a22", stroke: C.line }, pg);
      function X(hz) { return px + hz / 70 * pw; }
      function Y(m) { return py + ph - (m - 55) / 13 * ph; }
      for (var m = 55; m <= 68; m += 3) {
        S("line", { x1: px, y1: Y(m), x2: px + pw, y2: Y(m), stroke: C.line, "stroke-width": 1, opacity: 0.6 }, pg);
        TX(pg, px - 10, Y(m) + 5, String(m), { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      }
      for (var hz = 0; hz <= 70; hz += 10) {
        TX(pg, X(hz), py + ph + 24, String(hz), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      TX(pg, px + pw / 2, py + ph + 50, "inference speed (Hz)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(pg, 40, py + ph / 2, "BEV mAP", { "font-size": 15, fill: C.sub, "text-anchor": "middle", transform: "rotate(-90 40 " + (py + ph / 2) + ")" });
      var pts = [
        { l: "VoxelNet", hz: 4.4, m: 58.25, c: C.red },
        { l: "AVOD-FPN", hz: 10, m: 64.11, c: C.blue },
        { l: "SECOND", hz: 20, m: 60.56, c: C.orange },
        { l: "PointPillars", hz: 62, m: 66.19, c: C.teal }
      ];
      var dots = [];
      for (var i = 0; i < pts.length; i++) {
        var big = i === 3;
        var dg = S("g", { opacity: 0 }, pg);
        S("circle", { cx: X(pts[i].hz), cy: Y(pts[i].m), r: big ? 9 : 6, fill: pts[i].c }, dg);
        var tx2 = X(pts[i].hz) + (big ? -16 : 12), anch = big ? "end" : "start";
        TX(dg, tx2, Y(pts[i].m) - 8, pts[i].l + "  " + pts[i].m + " @ " + pts[i].hz + " Hz", { "font-size": big ? 16 : 14, "font-weight": big ? 800 : 600, fill: pts[i].c, "text-anchor": anch });
        dots.push(dg);
      }
      /* right: takeaway cards */
      var rg = S("g", { opacity: 0 }, g);
      var cards = [
        { t: "66.19 mAP @ 62 Hz", d: "best BEV accuracy among", d2: "LiDAR detectors on KITTI test", c: C.teal },
        { t: "105 Hz @ 0.28 m2 bins", d: "coarser grid, still beats", d2: "SECOND (20 Hz) and AVOD", c: C.blue },
        { t: "3D AP 59.20", d: "also ahead on 3D detection", d2: "(vs SECOND 56.69)", c: C.orange }
      ];
      for (var k = 0; k < 3; k++) {
        var cy = 140 + k * 105;
        S("rect", { x: 640, y: cy, width: 270, height: 90, rx: 12, fill: "#131a22", stroke: cards[k].c }, rg);
        TX(rg, 660, cy + 30, cards[k].t, { "font-size": 17, "font-weight": 800, fill: cards[k].c });
        TX(rg, 660, cy + 54, cards[k].d, { "font-size": 13.5, fill: C.sub });
        TX(rg, 660, cy + 74, cards[k].d2, { "font-size": 13.5, fill: C.sub });
      }
      return {
        update: function (t) {
          var e = ease(t);
          pg.setAttribute("opacity", clamp(e * 3, 0, 1));
          for (var i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", clamp(e * 3 - 0.8 - i * 0.45, 0, 1));
          rg.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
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
    TX(svg, 40, 54, "PointPillars: LiDAR detection as a pseudo-image", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Vertical pillars + a tiny PointNet replace 3D convolutions - 66.19 mAP on KITTI at 62 Hz.", { "font-size": 17, fill: C.sub });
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