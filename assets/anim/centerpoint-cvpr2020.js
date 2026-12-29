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
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function rnd(i, phase) { return ((i * 37 + phase * 91 + 13) * 2654435761 % 997) / 997; }

  /* Scene 1 — LiDAR points to BEV feature map */
  step(
    "Raw LiDAR scans (e.g. 32 lanes on nuScenes) are voxelized by a VoxelNet or PointPillars backbone into a top-down feature map \u2013 a grid of learned cells, not 3D anchors.",
    "One bird\u2019s-eye grid feeds everything that follows \u2013 detection and tracking.",
    function (g) {
      var cloud = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 130, width: 280, height: 300, rx: 10, fill: "#060a10", stroke: C.line }, cloud);
      var i, n = 0;
      function dots(cx, cy, w, h, cnt) {
        for (var k = 0; k < cnt; k++) {
          S("circle", { cx: cx + rnd(n, 5) * w, cy: cy + rnd(n, 11) * h, r: 2.2, fill: C.teal, "fill-opacity": 0.85 }, cloud);
          n++;
        }
      }
      for (var k2 = 0; k2 < 46; k2++) { S("circle", { cx: 62 + rnd(n, 3) * 256, cy: 142 + rnd(n, 7) * 276, r: 1.8, fill: C.dim }, cloud); n++; }
      dots(120, 200, 70, 34, 40); dots(200, 320, 70, 34, 40); dots(90, 380, 55, 26, 24);
      TX(cloud, 190, 458, "LiDAR points (top-down)", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      var ar1 = S("g", { opacity: 0 }, g);
      S("line", { x1: 340, y1: 280, x2: 396, y2: 280, stroke: C.orange, "stroke-width": 4 }, ar1);
      S("path", { d: "M400,280 l-15,-8 v16 z", fill: C.orange }, ar1);
      TX(ar1, 370, 258, "voxelize", { "text-anchor": "middle", fill: C.orange, "font-size": 14 });
      var bb = S("g", { opacity: 0 }, g);
      S("rect", { x: 404, y: 210, width: 130, height: 140, rx: 10, fill: C.blue, "fill-opacity": 0.14, stroke: C.blue, "stroke-width": 2 }, bb);
      TX(bb, 469, 262, "3D backbone", { "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(bb, 469, 288, "VoxelNet or", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      TX(bb, 469, 308, "PointPillars", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var ar2 = S("g", { opacity: 0 }, g);
      S("line", { x1: 544, y1: 280, x2: 598, y2: 280, stroke: C.teal, "stroke-width": 4 }, ar2);
      S("path", { d: "M602,280 l-15,-8 v16 z", fill: C.teal }, ar2);
      var bev = S("g", { opacity: 0 }, g);
      var cs = 14, gx = 612, gy = 140;
      for (var yy = 0; yy < 20; yy++) for (var xx = 0; xx < 20; xx++) {
        var v = rnd(xx * 31 + yy, 4);
        var near = (xx > 4 && xx < 10 && yy > 3 && yy < 6) || (xx > 9 && xx < 16 && yy > 11 && yy < 14);
        S("rect", { x: gx + xx * cs, y: gy + yy * cs, width: cs - 2, height: cs - 2, rx: 2,
          fill: near ? C.teal : C.grey, "fill-opacity": near ? 0.25 + v * 0.65 : 0.10 + v * 0.2 }, bev);
      }
      TX(bev, 612 + 140, 458, "BEV feature map  M \u2208 \u211D", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      (function () {
        var sup = S("text", { x: 612 + 140 + 92, y: 452, fill: C.sub, "font-size": 11 }, bev);
        sup.textContent = "W\u00D7L\u00D7F";
      })();
      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 470, width: 860, height: 0.001, fill: "none" }, note);
      TX(note, 480, 118, "no anchor boxes \u2013 just points in, grid out", { "text-anchor": "middle", fill: C.orange, "font-size": 16, "font-weight": 700 });
      return function (t) {
        cloud.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        var e1 = ease(clamp(t * 2.6 - 0.3, 0, 1));
        ar1.setAttribute("opacity", e1); bb.setAttribute("opacity", e1);
        var e2 = ease(clamp(t * 2.4 - 0.7, 0, 1));
        ar2.setAttribute("opacity", e2); bev.setAttribute("opacity", e2);
        note.setAttribute("opacity", ease(clamp(t * 2 - 1.2, 0, 1)));
      };
    }
  );

  /* Scene 2 — Gaussian heatmaps at centers */
  step(
    "Every object becomes a Gaussian blob on its center cell: cells within \u03c3 = max(f(w,l), 2) are positive, and scores are rescaled by IoU: I = min(1, max(0, 2\u00B7IoU\u209C \u2212 0.5)).",
    "CenterNet-style heatmaps + focal loss (\u03B3=2) \u2014 \u201cwhere are the objects?\u201d, not \u201cwhich anchor fits?\u201d.",
    function (g) {
      var grid = S("g", { opacity: 0 }, g);
      var cs = 17, gx = 60, gy = 140, cols = 26, rows = 18;
      for (var yy = 0; yy < rows; yy++) for (var xx = 0; xx < cols; xx++) {
        S("rect", { x: gx + xx * cs, y: gy + yy * cs, width: cs - 1.5, height: cs - 1.5, rx: 2, fill: C.grey, "fill-opacity": 0.12 }, grid);
      }
      TX(grid, gx + cols * cs / 2, 476, "heatmap channel (per class: veh / ped / cyclist)", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      var blobs = [];
      var centers = [[4, 3, C.teal, "vehicle"], [13, 7, C.teal, "vehicle"], [19, 13, C.orange, "pedestrian"]];
      for (var b = 0; b < centers.length; b++) {
        var cxx = gx + centers[b][0] * cs + cs / 2, cyy = gy + centers[b][1] * cs + cs / 2;
        var bg = S("g", { opacity: 0 }, g);
        var radii = [3.1, 2.2, 1.3];
        for (var r = 0; r < radii.length; r++) {
          S("circle", { cx: cxx, cy: cyy, r: radii[r] * cs, fill: centers[b][2], "fill-opacity": 0.10 + r * 0.16 }, bg);
        }
        S("path", { d: "M" + (cxx - 7) + "," + (cyy - 7) + " l14,14 M" + (cxx + 7) + "," + (cyy - 7) + " l-14,14", stroke: C.ink, "stroke-width": 2.5 }, bg);
        blobs.push(bg);
      }
      var eq = S("g", { opacity: 0 }, g);
      S("rect", { x: 540, y: 140, width: 380, height: 88, rx: 10, fill: C.line, "fill-opacity": 0.5 }, eq);
      TX(eq, 730, 172, "I = min(1, max(0, 2\u00B7IoU\u209C \u2212 0.5))", { "text-anchor": "middle", fill: C.teal, "font-size": 19, "font-weight": 700 });
      TX(eq, 730, 202, "IoU-aware targets: bad boxes push centers down", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var pts = S("g", { opacity: 0 }, g);
      var items = [
        ["\u03C3 = max(f(w,l), \u03C4),  \u03C4 = 2 cells", "big objects \u2192 wide blobs"],
        ["focal loss, \u03B3 = 2", "hard empty cells still learn"],
        ["one channel per class", "vehicle / pedestrian / cyclist"]
      ];
      for (var p = 0; p < items.length; p++) {
        var py = 262 + p * 62;
        S("rect", { x: 540, y: py, width: 380, height: 50, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, pts);
        TX(pts, 556, py + 22, items[p][0], { fill: C.ink, "font-size": 15, "font-weight": 700 });
        TX(pts, 556, py + 42, items[p][1], { fill: C.dim, "font-size": 13.5 });
      }
      return function (t) {
        grid.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        for (var i = 0; i < blobs.length; i++) {
          blobs[i].setAttribute("opacity", ease(clamp(t * 2.6 - 0.25 - i * 0.35, 0, 1)));
        }
        var e = ease(clamp(t * 2.2 - 0.8, 0, 1));
        eq.setAttribute("opacity", e); pts.setAttribute("opacity", e);
      };
    }
  );

  /* Scene 3 — decode heatmap peaks into 3D boxes */
  step(
    "From each heatmap peak the regress heads decode a full 3D box: sub-cell offset (dx, dy), height z, log sizes (l, w, h), yaw \u03B8 \u2013 plus velocity (vx, vy).",
    "1:1 assignment at IoU 0.55 (128 boxes), then top 500 after NMS \u2014 anchors never enter the loss.",
    function (g) {
      var hm = S("g", { opacity: 0 }, g);
      var cs = 15, gx = 55, gy = 150;
      for (var yy = 0; yy < 16; yy++) for (var xx = 0; xx < 22; xx++) {
        S("rect", { x: gx + xx * cs, y: gy + yy * cs, width: cs - 1.5, height: cs - 1.5, rx: 2, fill: C.grey, "fill-opacity": 0.12 }, hm);
      }
      S("circle", { cx: gx + 6 * cs, cy: gy + 5 * cs, r: 26, fill: C.teal, "fill-opacity": 0.45 }, hm);
      S("circle", { cx: gx + 16 * cs, cy: gy + 11 * cs, r: 20, fill: C.orange, "fill-opacity": 0.45 }, hm);
      TX(hm, gx + 165, 420, "heatmap peaks", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      var ar = S("g", { opacity: 0 }, g);
      S("line", { x1: 410, y1: 265, x2: 462, y2: 265, stroke: C.purple, "stroke-width": 4 }, ar);
      S("path", { d: "M466,265 l-15,-8 v16 z", fill: C.purple }, ar);
      var heads = S("g", { opacity: 0 }, g);
      var rows = [["dx, dy", "sub-cell center offset"], ["z", "box height"],
        ["log(l, w, h)", "sizes, regression head"], ["yaw \u03B8", "heading angle"], ["vx, vy", "velocity channels"]];
      for (var i = 0; i < rows.length; i++) {
        var py = 140 + i * 44;
        TX(heads, 470, py + 16, rows[i][0], { fill: C.purple, "font-size": 16, "font-weight": 700 });
        TX(heads, 470, py + 36, rows[i][1], { fill: C.dim, "font-size": 13.5 });
      }
      var out = S("g", { opacity: 0 }, g);
      var cs2 = 15, ox = 690, oy = 150;
      for (var y2 = 0; y2 < 16; y2++) for (var x2 = 0; x2 < 16; x2++) {
        S("rect", { x: ox + x2 * cs2, y: oy + y2 * cs2, width: cs2 - 1.5, height: cs2 - 1.5, rx: 2, fill: C.grey, "fill-opacity": 0.08 }, out);
      }
      function car(cx, cy, w, h, yaw, col) {
        var b = S("g", {}, out);
        var r = S("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: 4, fill: col, "fill-opacity": 0.20, stroke: col, "stroke-width": 2.5 }, b);
        r.setAttribute("transform", "rotate(" + yaw + " " + cx + " " + cy + ")");
        var hx = cx + Math.cos(yaw * Math.PI / 180) * (w / 2 + 14), hy = cy + Math.sin(yaw * Math.PI / 180) * (w / 2 + 14);
        S("line", { x1: cx, y1: cy, x2: hx, y2: hy, stroke: col, "stroke-width": 2 }, b);
        S("path", { d: "M" + hx + "," + hy + " l-9,-4 l2,8 z", fill: col }, b);
        return b;
      }
      var car1 = car(ox + 90, oy + 75, 64, 30, -18, C.teal);
      var car2 = car(ox + 150, oy + 175, 56, 28, 32, C.orange);
      TX(out, ox + 120, 420, "decoded 3D boxes (bird\u2019s-eye)", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      return function (t) {
        hm.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        var e1 = ease(clamp(t * 2.6 - 0.3, 0, 1));
        ar.setAttribute("opacity", e1); heads.setAttribute("opacity", e1);
        var e2 = ease(clamp(t * 2.2 - 0.8, 0, 1));
        out.setAttribute("opacity", e2);
        car1.setAttribute("opacity", ease(clamp(t * 2.4 - 1.0, 0, 1)));
        car2.setAttribute("opacity", ease(clamp(t * 2.4 - 1.3, 0, 1)));
      };
    }
  );

  /* Scene 4 — two-stage refinement */
  step(
    "Stage 2: resample each detection\u2019s center on a 5\u00D75 sub-grid, score candidates with Q = \u221A(\u0176\u00B7\u00CE) from the rescaled heatmap and box IoU \u00CE.",
    "Waymo: +2 mAPH for <10% extra runtime (Waymo); no gain on nuScenes (~30k points per frame, ~1/6 of Waymo).",
    function (g) {
      var box = S("g", { opacity: 0 }, g);
      var bx = 70, by = 150, bw = 180, bh = 90;
      S("rect", { x: bx, y: by, width: bw, height: bh, rx: 6, fill: "none", stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "8 6" }, box);
      TX(box, bx + bw / 2, by - 14, "stage-1 box (coarse)", { "text-anchor": "middle", fill: C.red, "font-size": 15, "font-weight": 700 });
      var pts = S("g", { opacity: 0 }, g);
      for (var i = 0; i <= 4; i++) for (var j = 0; j <= 4; j++) {
        var px = bx + 30 + i * 30, py = by + 15 + j * 15;
        var keep = (i === 2 && j === 2) || (i === 3 && j === 1) || (i === 1 && j === 3);
        S("circle", { cx: px, cy: py, r: keep ? 6 : 4, fill: keep ? C.teal : C.grey }, pts);
      }
      TX(pts, bx + bw / 2, by + bh + 34, "5\u00D75 resampled centers", { "text-anchor": "middle", fill: C.sub, "font-size": 14.5 });
      var ref = S("g", { opacity: 0 }, g);
      S("rect", { x: bx + 22, y: by + 18, width: 172, height: 84, rx: 6, fill: C.teal, "fill-opacity": 0.16, stroke: C.teal, "stroke-width": 2.5 }, ref);
      TX(ref, bx + bw / 2 + 10, by + bh + 74, "refined box (best Q)", { "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": 700 });
      var score = S("g", { opacity: 0 }, g);
      S("rect", { x: 330, y: 160, width: 260, height: 110, rx: 10, fill: C.line, "fill-opacity": 0.5 }, score);
      TX(score, 460, 196, "Q = \u221A(\u0176 \u00B7 \u00CE)", { "text-anchor": "middle", fill: C.purple, "font-size": 21, "font-weight": 700 });
      TX(score, 460, 226, "\u0176 = rescaled heatmap score", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      TX(score, 460, 250, "\u00CE = IoU with stage-1 box", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var stat = S("g", { opacity: 0 }, g);
      S("rect", { x: 640, y: 150, width: 280, height: 160, rx: 12, fill: C.teal, "fill-opacity": 0.10, stroke: C.teal, "stroke-width": 2 }, stat);
      TX(stat, 780, 196, "+2 mAPH", { "text-anchor": "middle", fill: C.teal, "font-size": 34, "font-weight": 800 });
      TX(stat, 780, 228, "Waymo L2, <10% runtime", { "text-anchor": "middle", fill: C.ink, "font-size": 15 });
      TX(stat, 780, 258, "nuScenes: no gain", { "text-anchor": "middle", fill: C.dim, "font-size": 15 });
      TX(stat, 780, 284, "(nuScenes ~30k pts per frame)", { "text-anchor": "middle", fill: C.dim, "font-size": 13.5 });
      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 70, y: 380, width: 850, height: 60, rx: 10, fill: C.line, "fill-opacity": 0.4 }, note);
      TX(note, 495, 406, "keep top 100 per frame before refining; keep top 500 by Q after NMS", { "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(note, 495, 430, "IoU rescaling Eq. (1) keeps heatmap honest for the resampled candidates", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      return function (t) {
        box.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        pts.setAttribute("opacity", ease(clamp(t * 2.6 - 0.3, 0, 1)));
        var e = ease(clamp(t * 2.4 - 0.7, 0, 1));
        ref.setAttribute("opacity", e); score.setAttribute("opacity", e); stat.setAttribute("opacity", e);
        note.setAttribute("opacity", ease(clamp(t * 2.2 - 1.1, 0, 1)));
      };
    }
  );

  /* Scene 5 — velocity tracking, no Kalman */
  step(
    "Tracking without a Kalman filter: detections in frame t carry velocity; project each backward (c \u2212 v) onto frame t\u22121 and greedily match by nearest distance.",
    "1 ms per frame vs 73 ms for Kalman \u2014 and +3.7 AMOTA on nuScenes.",
    function (g) {
      function panel(x, label) {
        var p = S("g", {}, g);
        S("rect", { x: x, y: 150, width: 360, height: 220, rx: 10, fill: "#060a10", stroke: C.line }, p);
        TX(p, x + 180, 138, label, { "text-anchor": "middle", fill: C.sub, "font-size": 15, "font-weight": 700 });
        return p;
      }
      var p1 = panel(55, "frame t \u2212 1");
      var p2 = panel(545, "frame t");
      var tracks = [[150, 220], [280, 300]];
      var dets = [[755, 240, 60, 20], [820, 285, 55, -15], [620, 330, 0, 0]];
      var i;
      for (i = 0; i < tracks.length; i++) {
        S("circle", { cx: tracks[i][0], cy: tracks[i][1], r: 7, fill: C.blue }, p1);
        TX(p1, tracks[i][0] + 13, tracks[i][1] + 5, "tr" + (i + 1), { fill: C.blue, "font-size": 13, "font-weight": 700 });
      }
      var dGroup = S("g", {}, p2);
      for (i = 0; i < dets.length; i++) {
        S("circle", { cx: dets[i][0], cy: dets[i][1], r: 7, fill: C.teal }, dGroup);
        if (dets[i][2] !== 0) {
          S("line", { x1: dets[i][0], y1: dets[i][1], x2: dets[i][0] + dets[i][2], y2: dets[i][1] + dets[i][3], stroke: C.orange, "stroke-width": 2.5 }, dGroup);
          S("path", { d: "M" + (dets[i][0] + dets[i][2]) + "," + (dets[i][1] + dets[i][3]) + " l-8,-3 l2,6 z", fill: C.orange }, dGroup);
        }
        var ly = i === 1 ? dets[i][1] + 26 : dets[i][1] - 10;
        TX(dGroup, dets[i][0] + 12, ly, i === 2 ? "new" : "d" + (i + 1) + " + v", { fill: i === 2 ? C.red : C.teal, "font-size": 13, "font-weight": 700 });
      }
      var proj = S("g", { opacity: 0 }, g);
      for (i = 0; i < 2; i++) {
        var px = dets[i][0] - dets[i][2], py = dets[i][1] - dets[i][3];
        S("path", { d: "M" + dets[i][0] + "," + dets[i][1] + " L" + px + "," + py, stroke: C.purple, "stroke-width": 2.5, "stroke-dasharray": "7 6" }, proj);
        S("circle", { cx: px, cy: py, r: 12, fill: "none", stroke: C.purple, "stroke-width": 2 }, proj);
        S("path", { d: "M" + px + "," + py + " L" + (tracks[i][0] + 10) + "," + tracks[i][1], stroke: C.purple, "stroke-width": 1.6, "stroke-dasharray": "3 6" }, proj);
      }
      TX(proj, 480, 415, "project c \u2212 v  \u2192  nearest track", { "text-anchor": "middle", fill: C.purple, "font-size": 15, "font-weight": 700 });
      var stat = S("g", { opacity: 0 }, g);
      var chips = [["T = 3 frames", "tracks survive short gaps"], ["1 ms / frame", "vs 73 ms Kalman"], ["+3.7 AMOTA", "nuScenes test tracking"]];
      for (i = 0; i < chips.length; i++) {
        var cx2 = 60 + i * 300;
        S("rect", { x: cx2, y: 442, width: 280, height: 52, rx: 10, fill: C.line, "fill-opacity": 0.5 }, stat);
        TX(stat, cx2 + 140, 465, chips[i][0], { "text-anchor": "middle", fill: C.teal, "font-size": 17, "font-weight": 800 });
        TX(stat, cx2 + 140, 486, chips[i][1], { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      }
      return function (t) {
        p1.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        dGroup.setAttribute("opacity", ease(clamp(t * 2.6 - 0.3, 0, 1)));
        var e = ease(clamp(t * 2.2 - 0.7, 0, 1));
        proj.setAttribute("opacity", e); stat.setAttribute("opacity", e);
      };
    }
  );

  /* Scene 6 — headline results */
  step(
    "Waymo Open test, Level 2, vehicle mAPH: CenterPoint 71.8 \u2014 more than 7 points ahead of RCD (64.7) and 16.7 ahead of PointPillars.",
    "Also state of the art on nuScenes: test NDS 65.5, mAP 58.0, tracking AMOTA 63.8 \u2014 at 11\u201316 FPS.",
    function (g) {
      TX(g, 60, 128, "Waymo Open test set \u2014 Level 2, vehicle mAPH", { fill: C.ink, "font-size": 19, "font-weight": 700 });
      var rows = [
        ["CenterPoint", 71.8, C.teal],
        ["RCD", 64.7, C.grey],
        ["PPBA", 59.1, C.grey],
        ["PointPillars", 55.1, C.grey],
        ["StarNet", 54.5, C.grey]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 165 + i * 52;
        TX(g, 60, y + 22, rows[i][0], { fill: i === 0 ? C.ink : C.sub, "font-size": 16, "font-weight": i === 0 ? 800 : 500 });
        var bar = S("rect", { x: 240, y: y, width: 0, height: 30, rx: 6, fill: rows[i][2], "fill-opacity": i === 0 ? 0.9 : 0.45 }, g);
        var vt = TX(g, 250, y + 22, "", { fill: i === 0 ? C.teal : C.sub, "font-size": 16, "font-weight": 700 });
        bars.push({ rect: bar, tx: vt, v: rows[i][1] });
      }
      var chips = S("g", { opacity: 0 }, g);
      var st = [["65.5 NDS", "nuScenes test"], ["58.0 mAP", "nuScenes test"], ["63.8 AMOTA", "tracking test"]];
      for (var k = 0; k < st.length; k++) {
        var cx = 60 + k * 290;
        S("rect", { x: cx, y: 438, width: 270, height: 54, rx: 12, fill: C.teal, "fill-opacity": 0.10, stroke: C.teal, "stroke-width": 2 }, chips);
        TX(chips, cx + 135, 462, st[k][0], { "text-anchor": "middle", fill: C.teal, "font-size": 19, "font-weight": 800 });
        TX(chips, cx + 135, 484, st[k][1], { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      }
      return function (t) {
        for (var i = 0; i < bars.length; i++) {
          var e = ease(clamp(t * 2.4 - i * 0.12, 0, 1));
          bars[i].rect.setAttribute("width", bars[i].v * 8 * e);
          bars[i].tx.setAttribute("x", 250 + bars[i].v * 8 * e);
          bars[i].tx.textContent = (bars[i].v * e).toFixed(1);
        }
        chips.setAttribute("opacity", ease(clamp(t * 2 - 1.1, 0, 1)));
      };
    }
  );

  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var title = TX(svg, 40, 54, "CenterPoint: detect and track by center point", { fill: C.ink, "font-size": 33, "font-weight": 800 });
    var subtitle = TX(svg, 40, 84, "Yin, Zhou, Kr\u00E4henb\u00FChl \u2014 CVPR 2020 \u2014 anchor-free LiDAR 3D detection & tracking", { fill: C.sub, "font-size": 17 });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.dim, "font-size": 16 });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, st: st };
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var css = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    var stEl = document.createElement("style");
    stEl.textContent = css;
    root.appendChild(stEl);
    var bPrev = document.createElement("button"); bPrev.className = "pwa-nav"; bPrev.textContent = "\u25C0 Prev";
    var bPlay = document.createElement("button"); bPlay.className = "pwa-play"; bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.className = "pwa-nav"; bNext.textContent = "Next \u25B6";
    var capTx = document.createElement("div"); capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da";
    var indTx = document.createElement("div"); indTx.style.cssText = "font-size:14px;color:#66737f";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    try {
      var qs = new URLSearchParams(window.location.search);
      var qStep = parseInt(qs.get("step"), 10);
      if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) {}
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      if (typeof sc.api === "function") sc.api(clamp(t, 0, 1));
      else if (sc.api && sc.api.update) sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); });
    bPlay.addEventListener("click", function () {
      playing = !playing;
      if (playing && t >= 1) t = 0;
      last = null;
      render();
    });
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();