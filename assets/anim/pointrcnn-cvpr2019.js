(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(x, y, txt, attrs, parent) {
    const n = el("text", Object.assign({ x: x, y: y }, attrs), parent);
    n.textContent = txt;
    return n;
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return ease(clamp01((t - a) / (b - a))); }
  const C = {
    bg: "#0e1420", panel: "#182234", panel2: "#1f2c44", ink: "#e8eefc", dim: "#93a3c0",
    line: "#33415e", blue: "#5aa2ff", green: "#4ade80", amber: "#fbbf24",
    red: "#f87171", violet: "#c084fc", teal: "#2dd4bf"
  };
  function fade(g, t, a, b) {
    const o = seg(t, a, b);
    g.setAttribute("opacity", o);
    return o;
  }
  function arrow(x1, y1, x2, y2, col, parent) {
    el("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, parent);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang - 0.45), y2: y2 - 8 * Math.sin(ang - 0.45), stroke: col, "stroke-width": 2 }, parent);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang + 0.45), y2: y2 - 8 * Math.sin(ang + 0.45), stroke: col, "stroke-width": 2 }, parent);
  }
  function banner(root, txt1, txt2, col, y) {
    const yy = y === undefined ? 400 : y;
    const g = el("g", { opacity: 0 }, root);
    el("rect", { x: 60, y: yy, width: 840, height: 56, rx: 8, fill: C.panel, stroke: col, "stroke-width": 1.5 }, g);
    TX(480, yy + 24, txt1, { fill: col, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, g);
    TX(480, yy + 44, txt2, { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    return g;
  }

  // scene 1: the problem - projections and 2D-first pipelines lose information
  function scene1(root) {
    const g = el("g", {}, root);
    const pts = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 130, width: 180, height: 150, rx: 8, fill: C.panel, stroke: C.line }, pts);
    TX(150, 165, "raw point cloud", { fill: C.ink, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, pts);
    const dots = [[100, 200], [130, 230], [160, 195], [190, 240], [120, 255], [170, 220], [145, 205], [185, 200], [110, 220], [155, 250], [175, 260], [135, 185]];
    dots.forEach(function (d) { el("circle", { cx: d[0], cy: d[1], r: 3, fill: C.teal }, pts); });
    TX(150, 295, "LiDAR sweep, 16,384 pts", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, pts);
    const routes = [
      ["BEV / front view projection", "flatten to a grid, run 2D CNNs", "quantization loses geometry"],
      ["voxelization + 3D CNN", "cube the space, quantize points", "memory hungry, still lossy"],
      ["2D image first (F-PointNet)", "crop points inside 2D boxes", "misses objects only obvious in 3D"]
    ];
    const routeGs = routes.map(function (r, i) {
      const rg = el("g", { opacity: 0 }, g);
      const y = 130 + i * 52;
      el("rect", { x: 300, y: y, width: 600, height: 44, rx: 8, fill: C.panel2, stroke: C.line }, rg);
      TX(315, y + 19, r[0], { fill: C.ink, "font-size": 13, "font-weight": 700 }, rg);
      TX(315, y + 36, r[1] + "  -  " + r[2], { fill: C.dim, "font-size": 11 }, rg);
      return rg;
    });
    const insight = el("g", { opacity: 0 }, g);
    el("rect", { x: 300, y: 296, width: 600, height: 84, rx: 8, fill: C.panel, stroke: C.green, "stroke-width": 1.5 }, insight);
    TX(600, 322, "Key observation: 3D box labels are exact masks", { fill: C.green, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, insight);
    TX(600, 344, "every point inside a 3D box is foreground -", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, insight);
    TX(600, 362, "free segmentation supervision for point clouds", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, insight);
    const b = banner(g, "PointRCNN: Faster R-CNN, but in point space", "no projections, no voxels, no images - proposals grow from points bottom-up", C.teal, 420);
    return {
      update: function (t) {
        fade(pts, t, 0.05, 0.18);
        routeGs.forEach(function (rg, i) { fade(rg, t, 0.18 + i * 0.1, 0.3 + i * 0.1); });
        fade(insight, t, 0.52, 0.68);
        fade(b, t, 0.74, 0.9);
      }
    };
  }

  // scene 2: stage-1 backbone + heads
  function scene2(root) {
    const g = el("g", {}, root);
    const inp = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 230, width: 130, height: 60, rx: 8, fill: C.panel2, stroke: C.line }, inp);
    TX(125, 255, "point cloud", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, inp);
    TX(125, 273, "16,384 pts / scene", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, inp);
    const enc = el("g", { opacity: 0 }, g);
    el("rect", { x: 240, y: 230, width: 150, height: 60, rx: 8, fill: C.panel, stroke: C.dim, "stroke-width": 1.5 }, enc);
    TX(315, 250, "PointNet++", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, enc);
    TX(315, 268, "4 SA layers (MSG)", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, enc);
    TX(315, 282, "4096>1024>256>64", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, enc);
    arrow(194, 260, 236, 260, C.dim, enc);
    const feat = el("g", { opacity: 0 }, g);
    el("rect", { x: 440, y: 230, width: 150, height: 60, rx: 8, fill: C.panel, stroke: C.green, "stroke-width": 1.5 }, feat);
    TX(515, 250, "per-point", { fill: C.green, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, feat);
    TX(515, 268, "feature vectors", { fill: C.green, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, feat);
    arrow(394, 260, 436, 260, C.dim, feat);
    const seg = el("g", { opacity: 0 }, g);
    el("rect", { x: 660, y: 190, width: 240, height: 64, rx: 8, fill: C.panel, stroke: C.blue, "stroke-width": 1.5 }, seg);
    TX(780, 216, "Segmentation head", { fill: C.blue, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, seg);
    TX(780, 238, "focal loss; GT = points inside box +0.2m", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, seg);
    const box = el("g", { opacity: 0 }, g);
    el("rect", { x: 660, y: 306, width: 240, height: 64, rx: 8, fill: C.panel, stroke: C.amber, "stroke-width": 1.5 }, box);
    TX(780, 332, "Bin-based box head", { fill: C.amber, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, box);
    TX(780, 354, "one box proposal per fg. point", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, box);
    arrow(594, 245, 656, 222, C.blue, seg);
    arrow(594, 275, 656, 330, C.amber, box);
    const why = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 396, width: 840, height: 60, rx: 8, fill: C.panel2, stroke: C.line }, why);
    TX(480, 420, "No 3D anchors: AVOD needs 80-100k of them; segmentation shrinks the search space", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, why);
    TX(480, 440, "to foreground clusters before any box is proposed", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, why);
    const b = banner(g, "Stage 1: segment first, propose bottom-up", "background points still help through the network's receptive field", C.blue, 120);
    return {
      update: function (t) {
        fade(inp, t, 0.05, 0.16);
        fade(enc, t, 0.14, 0.26);
        fade(feat, t, 0.24, 0.36);
        fade(seg, t, 0.36, 0.5);
        fade(box, t, 0.48, 0.62);
        fade(why, t, 0.62, 0.76);
        fade(b, t, 0.78, 0.92);
      }
    };
  }

  // scene 3: bin-based localization
  function scene3(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 120, width: 560, height: 300, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(340, 150, "One foreground point locates its object", { fill: C.ink, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, panel);
    // bin axes from the point
    const axes = el("g", { opacity: 0 }, panel);
    const px = 300, py = 350;
    for (let i = 0; i <= 6; i++) {
      el("line", { x1: px + i * 40, y1: py - 8, x2: px + i * 40, y2: py + 8, stroke: C.violet, "stroke-width": 1.5 }, axes);
      el("line", { x1: px - 8, y1: py - i * 30, x2: px + 8, y2: py - i * 30, stroke: C.violet, "stroke-width": 1.5 }, axes);
    }
    el("line", { x1: px, y1: py, x2: px + 250, y2: py, stroke: C.violet, "stroke-width": 2 }, axes);
    el("line", { x1: px, y1: py, x2: px, y2: py - 170, stroke: C.violet, "stroke-width": 2 }, axes);
    TX(px + 235, py + 28, "bins along X", { fill: C.violet, "font-size": 11 }, axes);
    TX(px + 14, py - 180, "bins along Z", { fill: C.violet, "font-size": 11 }, axes);
    // winning bin highlight
    const win = el("g", { opacity: 0 }, axes);
    el("rect", { x: px + 80, y: py - 10, width: 40, height: 20, rx: 3, fill: "none", stroke: C.green, "stroke-width": 2.5 }, win);
    el("rect", { x: px - 10, y: py - 120, width: 20, height: 30, rx: 3, fill: "none", stroke: C.green, "stroke-width": 2.5 }, win);
    // point and object center
    el("circle", { cx: px, cy: py, r: 7, fill: C.teal }, panel);
    TX(px - 14, py + 4, "", {}, panel);
    TX(px + 12, py + 22, "foreground point", { fill: C.teal, "font-size": 11 }, panel);
    el("polygon", { points: (px + 100) + "," + (py - 105) + " " + (px + 92) + "," + (py - 90) + " " + (px + 108) + "," + (py - 90), fill: C.amber }, panel);
    TX(px + 116, py - 95, "object center", { fill: C.amber, "font-size": 11 }, panel);
    // right column: recipe
    const steps = [
      ["1. Classify a bin", "X and Z offsets go into 0.5 m bins of a 3 m range; cross-entropy picks the cell"],
      ["2. Add a residual", "a small within-bin regression polishes the estimate"],
      ["3. Orientation bins", "2 pi split into 12 bins, classified the same way"],
      ["4. Direct for y, h, w, l", "height and size vary little - smooth L1 suffices"]
    ];
    const stepGs = steps.map(function (s, i) {
      const rg = el("g", { opacity: 0 }, g);
      const y = 120 + i * 74;
      el("rect", { x: 650, y: y, width: 250, height: 66, rx: 8, fill: C.panel2, stroke: C.line }, rg);
      TX(665, y + 20, s[0], { fill: C.ink, "font-size": 12, "font-weight": 700 }, rg);
      const words = s[1].split(" ");
      let line = "", ly = 0;
      const lines = [];
      words.forEach(function (w) {
        if ((line + " " + w).trim().length > 34) { lines.push(line.trim()); line = w; } else { line += " " + w; }
      });
      lines.push(line.trim());
      lines.slice(0, 2).forEach(function (ln, j) {
        TX(665, y + 38 + j * 14, ln, { fill: C.dim, "font-size": 10 }, rg);
      });
      return rg;
    });
    const b = banner(g, "Classify then refine beats raw regression", "the ablation: much higher recall at IoU 0.7, far faster convergence", C.green, 436);
    return {
      update: function (t) {
        fade(panel, t, 0.05, 0.2);
        fade(axes, t, 0.2, 0.34);
        fade(win, t, 0.34, 0.48);
        stepGs.forEach(function (rg, i) { fade(rg, t, 0.44 + i * 0.1, 0.56 + i * 0.1); });
        fade(b, t, 0.82, 0.94);
      }
    };
  }

  function scene4(root) {
    const g = el("g", {}, root);
    const left = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 120, width: 400, height: 296, rx: 10, fill: C.panel, stroke: C.line }, left);
    TX(260, 148, "NMS over bottom-up proposals", { fill: C.ink, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, left);
    // scattered proposal boxes
    const boxes = [[100, 180, 70, 40], [120, 186, 70, 40], [95, 176, 70, 40], [250, 200, 70, 40], [330, 260, 70, 40], [336, 264, 70, 40], [200, 320, 70, 40], [260, 330, 70, 40]];
    boxes.forEach(function (b, i) {
      el("rect", { x: b[0], y: b[1], width: b[2], height: b[3], rx: 4, fill: "none", stroke: C.dim, "stroke-width": 1.4, opacity: 0.55 }, left);
    });
    // surviving winners drawn later in ink/green
    const wins = el("g", { opacity: 0 }, left);
    el("rect", { x: 100, y: 180, width: 70, height: 40, rx: 4, fill: "none", stroke: C.green, "stroke-width": 2.4 }, wins);
    el("rect", { x: 250, y: 200, width: 70, height: 40, rx: 4, fill: "none", stroke: C.green, "stroke-width": 2.4 }, wins);
    el("rect", { x: 330, y: 260, width: 70, height: 40, rx: 4, fill: "none", stroke: C.green, "stroke-width": 2.4 }, wins);
    el("rect", { x: 200, y: 320, width: 70, height: 40, rx: 4, fill: "none", stroke: C.green, "stroke-width": 2.4 }, wins);
    TX(260, 396, "oriented NMS, IoU 0.8, keep top 100", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, left);
    // right column: context pooling
    const right = el("g", { opacity: 0 }, g);
    el("rect", { x: 500, y: 120, width: 400, height: 296, rx: 10, fill: C.panel, stroke: C.line }, right);
    TX(700, 148, "Region pooling around each proposal", { fill: C.ink, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, right);
    const rows = [
      ["xyz coordinates", "where the points sit around the box"],
      ["intensity", "radar-like reflectance of each point"],
      ["foreground mask", "the stage-1 segmentation scores"],
      ["distance to box center", "a shape prior learned per point"],
      ["stage-1 point features", "the shared per-point embeddings"]
    ];
    const rowGs = [];
    rows.forEach(function (r, i) {
      const rg = el("g", { opacity: 0 }, right);
      const y = 170 + i * 44;
      el("rect", { x: 520, y: y, width: 360, height: 38, rx: 6, fill: C.panel2, stroke: C.line }, rg);
      TX(532, y + 16, r[0], { fill: C.teal, "font-size": 12, "font-weight": 700 }, rg);
      TX(532, y + 31, r[1], { fill: C.dim, "font-size": 11 }, rg);
      rowGs.push(rg);
    });
    const arrG = el("g", { opacity: 0 }, g);
    arrow(460, 268, 500, 268, C.blue, arrG);
    const b = banner(g, "From boxes to rich per-box context", "each proposal pools 5 views of the points inside its enlarged region", C.blue, 436);
    return {
      update: function (t) {
        fade(left, t, 0.05, 0.18);
        fade(wins, t, 0.3, 0.45);
        fade(right, t, 0.2, 0.34);
        fade(arrG, t, 0.45, 0.6);
        rowGs.forEach(function (rg, i) { fade(rg, t, 0.5 + i * 0.07, 0.62 + i * 0.07); });
        fade(b, t, 0.86, 0.96);
      }
    };
  }

  function scene5(root) {
    const g = el("g", {}, root);
    // left: world frame box, tilted
    const w = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 120, width: 380, height: 300, rx: 10, fill: C.panel, stroke: C.line }, w);
    TX(250, 148, "World frame: arbitrary pose", { fill: C.ink, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, w);
    el("rect", { x: 160, y: 230, width: 180, height: 100, rx: 6, fill: "none", stroke: C.amber, "stroke-width": 2.4, transform: "rotate(23 250 280)" }, w);
    TX(250, 380, "regressing (x, y, z, l, w, h, yaw) from scratch is hard:", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, w);
    TX(250, 398, "errors scale with distance and orientation", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, w);
    // middle: canonical frame
    const cfr = el("g", { opacity: 0 }, g);
    el("rect", { x: 480, y: 120, width: 220, height: 300, rx: 10, fill: C.panel, stroke: C.line }, cfr);
    TX(590, 148, "Canonical frame", { fill: C.ink, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, cfr);
    el("rect", { x: 520, y: 230, width: 140, height: 100, rx: 6, fill: "none", stroke: C.green, "stroke-width": 2.4 }, cfr);
    arrow(590, 300, 590, 250, C.green, cfr);
    arrow(590, 300, 640, 300, C.green, cfr);
    TX(590, 370, "re-center + rotate every", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, cfr);
    TX(590, 388, "point into the box frame", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, cfr);
    // right: merge MLP
    const m = el("g", { opacity: 0 }, g);
    el("rect", { x: 740, y: 120, width: 160, height: 300, rx: 10, fill: C.panel, stroke: C.line }, m);
    TX(820, 148, "Merge & predict", { fill: C.ink, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, m);
    el("rect", { x: 756, y: 170, width: 128, height: 40, rx: 6, fill: C.panel2, stroke: C.line }, m);
    TX(820, 194, "local MLP", { fill: C.violet, "font-size": 12, "text-anchor": "middle" }, m);
    el("rect", { x: 756, y: 224, width: 128, height: 40, rx: 6, fill: C.panel2, stroke: C.line }, m);
    TX(820, 248, "stage-1 feats", { fill: C.teal, "font-size": 12, "text-anchor": "middle" }, m);
    arrow(820, 264, 820, 290, C.dim, m);
    el("rect", { x: 756, y: 290, width: 128, height: 40, rx: 6, fill: C.panel2, stroke: C.line }, m);
    TX(820, 308, "score + bin refine", { fill: C.green, "font-size": 11, "text-anchor": "middle" }, m);
    TX(820, 322, "S=1.5m, 10 deg", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, m);
    TX(820, 370, "same bin trick, finer grid,", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, m);
    TX(820, 388, "then a tiny yaw regression", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, m);
    arrow(440, 270, 480, 270, C.blue, g);
    arrow(700, 270, 740, 270, C.blue, g);
    const b = banner(g, "Stage 2 refines in the box's own frame", "ablation: without the canonical transform, hard AP collapses to 13.94", C.violet, 436);
    return {
      update: function (t) {
        fade(w, t, 0.05, 0.2);
        fade(cfr, t, 0.28, 0.44);
        fade(m, t, 0.5, 0.66);
        fade(b, t, 0.8, 0.92);
      }
    };
  }

  function scene6(root) {
    const g = el("g", {}, root);
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 110, width: 840, height: 310, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(480, 140, "KITTI 3D car AP, Hard (val split)", { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, panel);
    const rows = [
      ["MV3D (LiDAR+cam)", 56.56, C.dim],
      ["VoxelNet (LiDAR)", 62.85, C.dim],
      ["F-PointNet (LiDAR+cam)", 63.65, C.dim],
      ["AVOD-FPN (LiDAR+cam)", 68.65, C.dim],
      ["SECOND (LiDAR)", 69.1, C.dim],
      ["PointRCNN (LiDAR)", 77.38, C.green]
    ];
    const zeroX = 300, scale = 7.2;
    const barGs = [];
    rows.forEach(function (r, i) {
      const bg = el("g", { opacity: 0 }, panel);
      const y = 164 + i * 38;
      TX(zeroX - 12, y + 16, r[0], { fill: r[2], "font-size": 13, "text-anchor": "end", "font-weight": r[2] === C.green ? 800 : 400 }, bg);
      el("rect", { x: zeroX, y: y, width: r[1] * scale, height: 22, rx: 4, fill: r[2] === C.green ? C.green : C.blue, opacity: r[2] === C.green ? 0.95 : 0.6 }, bg);
      TX(zeroX + r[1] * scale + 8, y + 16, r[1].toFixed(2), { fill: C.ink, "font-size": 13, "font-weight": 700 }, bg);
      barGs.push(bg);
    });
    const b = banner(g, "+8.28 AP on hard cars over the previous best", "a pure-LiDAR bottom-up detector that beats every multi-sensor pipeline", C.green, 436);
    return {
      update: function (t) {
        fade(panel, t, 0.04, 0.16);
        barGs.forEach(function (bg, i) { fade(bg, t, 0.18 + i * 0.09, 0.3 + i * 0.09); });
        fade(b, t, 0.78, 0.9);
      }
    };
  }

  const STEPS = [
    {
      build: scene1,
      title: "Why point-space detection?",
      subtitle: "projecting, voxelizing or bird's-eye views all throw information away",
      footer: "PointRCNN detects 3D boxes directly in raw point clouds"
    },
    {
      build: scene2,
      title: "Stage 1: segment, then propose",
      subtitle: "PointNet++ backbone with MSG, two heads on shared point features",
      footer: "segmentation labels every point; foreground points vote out box proposals"
    },
    {
      build: scene3,
      title: "Bin-based box localization",
      subtitle: "classification over offset/dimension bins beats raw regression",
      footer: "offset and dimension bins with angular bins give coarse 3D boxes"
    },
    {
      build: scene4,
      title: "NMS and context pooling",
      subtitle: "oriented NMS prunes proposals; region pooling builds a rich box descriptor",
      footer: "each kept proposal pools coordinates, intensity, mask, distance and features"
    },
    {
      build: scene5,
      title: "Stage 2: canonical refinement",
      subtitle: "points re-centered and rotated into each proposal's own frame",
      footer: "local + global features feed a finer bin head with tiny yaw regression"
    },
    {
      build: scene6,
      title: "Headline: KITTI test board",
      subtitle: "LiDAR-only PointRCNN tops multi-sensor pipelines at car IoU 0.7",
      footer: "85.94 / 75.76 / 68.32 AP (easy/mod/hard) — best on the KITTI test set"
    }
  ];
  function mount(host) {
    if (host._pwaDestroy) host._pwaDestroy();
    const W = 960, H = 540;
    const svg = el("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", preserveAspectRatio: "xMidYMid meet" });
    svg.style.display = "block";
    svg.style.background = C.bg;
    svg.style.borderRadius = "12px";
    host.appendChild(svg);
    el("rect", { x: 0, y: 0, width: W, height: H, fill: C.bg }, svg);
    const titleTx = TX(40, 54, "", { fill: C.ink, "font-size": 24, "font-weight": 800 }, svg);
    const subTx = TX(40, 84, "", { fill: C.dim, "font-size": 15 }, svg);
    const sceneRoot = el("g", {}, svg);
    el("line", { x1: 40, y1: 496, x2: W - 40, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    const footTx = TX(40, 522, "", { fill: C.dim, "font-size": 15 }, svg);
    const scenes = STEPS.map(function (s) {
      const g = el("g", { display: "none" }, sceneRoot);
      const api = s.build(g);
      return { g: g, api: api, step: s };
    });
    let cur = -1, playing = true, t0 = null, raf = null;
    const DUR = 2600, HOLD = 500;
    function show(i) {
      if (i === cur) return;
      if (cur >= 0) scenes[cur].g.setAttribute("display", "none");
      cur = i;
      scenes[cur].g.setAttribute("display", null);
      scenes[cur].api.update(0);
      titleTx.textContent = scenes[cur].step.title;
      subTx.textContent = scenes[cur].step.subtitle;
      footTx.textContent = scenes[cur].step.footer;
      t0 = null;
    }
    function frame(ts) {
      if (t0 === null) t0 = ts;
      const el0 = ts - t0;
      const total = DUR + HOLD;
      const t = playing ? Math.min(el0 / DUR, 1) : 1;
      scenes[cur].api.update(t);
      if (el0 >= total && playing) { show((cur + 1) % STEPS.length); }
      raf = requestAnimationFrame(frame);
    }
    function startLoop() { if (raf === null) raf = requestAnimationFrame(frame); }
    function stopLoop() { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } }
    const ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;";
    const prevB = document.createElement("button");
    prevB.className = "pwa-nav"; prevB.textContent = "\u25C0 Prev";
    const playB = document.createElement("button");
    playB.className = "pwa-play"; playB.textContent = "Pause";
    const nextB = document.createElement("button");
    nextB.className = "pwa-nav"; nextB.textContent = "Next \u25B6";
    const ind = document.createElement("span");
    ind.className = "pwa-ind";
    ind.style.cssText = "color:#93a3c0;font-size:13px;margin-left:4px;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(ind);
    host.appendChild(ctl);
    const cap = document.createElement("div");
    cap.className = "pwa-cap";
    cap.style.cssText = "color:#93a3c0;font-size:14px;margin-top:8px;line-height:1.5;";
    host.appendChild(cap);
    function setCaption() {
      cap.textContent = scenes[cur].step.caption;
      ind.textContent = "step " + (cur + 1) + " / " + STEPS.length;
    }
    prevB.addEventListener("click", function () { show((cur - 1 + STEPS.length) % STEPS.length); setCaption(); });
    nextB.addEventListener("click", function () { show((cur + 1) % STEPS.length); setCaption(); });
    playB.addEventListener("click", function () {
      playing = !playing;
      playB.textContent = playing ? "Pause" : "Play";
      t0 = null;
    });
    show(0);
    setCaption();
    const q = new URLSearchParams(location.search);
    const stepParam = parseInt(q.get("step"), 10);
    if (!isNaN(stepParam) && stepParam >= 1 && stepParam <= STEPS.length) {
      playing = false;
      playB.textContent = "Play";
      show(stepParam - 1);
      scenes[cur].api.update(1);
      setCaption();
    } else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      playing = false;
      playB.textContent = "Play";
      scenes[cur].api.update(1);
    }
    startLoop();
    host._pwaDestroy = function () {
      stopLoop();
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (cap.parentNode) cap.parentNode.removeChild(cap);
      host._pwaDestroy = null;
    };
  }
  window.PaperAnim = { mount: mount };
})();
