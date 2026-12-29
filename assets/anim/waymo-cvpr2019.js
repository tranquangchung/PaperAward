/* Waymo Open Dataset (Sun et al., CVPR 2019):
 * 1,150 driving scenes, five LiDARs + five cameras, 3D detection & tracking baselines,
 * and the measured cross-domain gap between city and suburban driving - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/waymo-cvpr2019.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  function cl01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  step("One car carries five LiDARs and five cameras - the sensor suite every scene is recorded with.",
    "Waymo Open Dataset - scene 1 of 6: the sensor suite", function (g) {
    var car = S("g", { opacity: 0 }, g);
    S("rect", { x: 270, y: 240, width: 180, height: 100, rx: 18, fill: "#1a222c", stroke: C.ink, "stroke-width": 2 }, car);
    S("rect", { x: 302, y: 262, width: 116, height: 56, rx: 10, fill: "none", stroke: C.dim, "stroke-width": 1 }, car);
    TX(car, 360, 318, "ego car", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    var sens = S("g", { opacity: 0 }, g);
    var P = [[360, 240], [450, 290], [270, 290], [360, 340], [360, 290]];
    var i;
    for (i = 0; i < P.length; i++) {
      S("circle", { cx: P[i][0], cy: P[i][1], r: 9, fill: C.teal, stroke: C.bg, "stroke-width": 2 }, sens);
    }
    TX(sens, 360, 226, "SIDE_LEFT", { "font-size": 12, "text-anchor": "middle", fill: C.teal });
    TX(sens, 450, 272, "FRONT", { "font-size": 12, "text-anchor": "middle", fill: C.teal });
    TX(sens, 270, 272, "REAR", { "font-size": 12, "text-anchor": "middle", fill: C.teal });
    TX(sens, 360, 364, "SIDE_RIGHT", { "font-size": 12, "text-anchor": "middle", fill: C.teal });
    TX(sens, 376, 294, "TOP", { "font-size": 12, fill: C.teal });
    var fr = S("g", { opacity: 0 }, g);
    S("path", { d: "M 459 290 L 545 250 L 545 330 Z", fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1 }, fr);
    TX(fr, 502, 356, "camera FOV", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
    var bul = S("g", { opacity: 0 }, g);
    var lines = ["5 LiDARs: TOP / FRONT / REAR / SIDES",
      "5 cameras in the same positions",
      "LiDAR labels out to 75 m; cameras ~20 m",
      "1,150 scenes x 20 s = 6.4 hours of driving"];
    for (i = 0; i < lines.length; i++) {
      TX(bul, 600, 170 + i * 32, lines[i], { "font-size": 14, fill: i === 3 ? C.ink : C.sub });
    }
    var ch = S("g", { opacity: 0 }, g);
    var chips = [["1,150", "scenes"], ["6.4 h", "of driving"], ["177K", "LiDAR pts / frame"]];
    for (i = 0; i < 3; i++) {
      var cx = 180 + i * 250;
      S("rect", { x: cx - 100, y: 408, width: 200, height: 62, rx: 10, fill: "#141b23", stroke: C.line }, ch);
      TX(ch, cx, 438, chips[i][0], { "font-size": 24, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(ch, cx, 458, chips[i][1], { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    }
    return {
      update: function (tt) {
        car.setAttribute("opacity", cl01(tt * 3 - 0.0));
        sens.setAttribute("opacity", cl01(tt * 3 - 0.4));
        fr.setAttribute("opacity", cl01(tt * 3 - 0.8));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.2));
        ch.setAttribute("opacity", cl01(tt * 3 - 1.6));
      }
    };
  });

  step("Scale: more scenes, more hours, 12M 3D boxes and 15.2x the geographic coverage of any prior set.",
    "Waymo Open Dataset - scene 2 of 6: scale vs KITTI / nuScenes / Argo (Table 1)", function (g) {
    var sets = ["KITTI", "nuScenes", "Argo", "Ours"];
    var cols = [C.dim, C.blue, C.orange, C.teal];
    var rows = [
      { y: 120, t: "scenes", v: [22, 1000, 113, 1150], s: ["22", "1000", "113", "1150"], m: 1150 },
      { y: 216, t: "3D boxes", v: [0.08, 1.4, 0.993, 12], s: ["80K", "1.4M", "993K", "12M"], m: 12 },
      { y: 312, t: "visited area (km2)", v: [0, 5, 1.6, 76], s: ["-", "5", "1.6", "76"], m: 76 }
    ];
    var groups = [];
    var i, j;
    for (i = 0; i < rows.length; i++) {
      var gr = S("g", { opacity: 0 }, g);
      TX(gr, 60, rows[i].y, rows[i].t, { "font-size": 16, "font-weight": 700, fill: C.ink });
      for (j = 0; j < 4; j++) {
        var by = rows[i].y + 12 + j * 22;
        var w = Math.max(3, rows[i].v[j] / rows[i].m * 430);
        S("rect", { x: 250, y: by, width: w, height: 15, rx: 4, fill: cols[j] }, gr);
        TX(gr, 250 + w + 8, by + 12, rows[i].s[j], { "font-size": 13, fill: cols[j] });
        if (j === 0) TX(gr, 168, by + 12, sets[j], { "font-size": 13, "text-anchor": "end", fill: C.dim });
      }
      groups.push(gr);
    }
    var lg = S("g", { opacity: 0 }, g);
    for (j = 0; j < 4; j++) {
      S("rect", { x: 672 + j * 74, y: 106, width: 12, height: 12, rx: 3, fill: cols[j] }, lg);
      TX(lg, 688 + j * 74, 117, sets[j], { "font-size": 11, fill: C.sub });
    }
    var ch = S("g", { opacity: 0 }, g);
    var chips = [["15.2x", "effective geographic coverage"], ["12M", "3D boxes (80K-1.4M before)"], ["76 km2", "visited area vs 1.6-5 km2"]];
    for (i = 0; i < 3; i++) {
      var cx = 190 + i * 290;
      S("rect", { x: cx - 130, y: 424, width: 260, height: 54, rx: 10, fill: "#141b23", stroke: C.line }, ch);
      TX(ch, cx, 448, chips[i][0], { "font-size": 22, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(ch, cx, 468, chips[i][1], { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    }
    return {
      update: function (tt) {
        groups[0].setAttribute("opacity", cl01(tt * 3 - 0.0));
        groups[1].setAttribute("opacity", cl01(tt * 3 - 0.4));
        groups[2].setAttribute("opacity", cl01(tt * 3 - 0.8));
        lg.setAttribute("opacity", cl01(tt * 3 - 0.6));
        ch.setAttribute("opacity", cl01(tt * 3 - 1.4));
      }
    };
  });

  step("Labels: 7-DOF boxes with track IDs, kept at two confidence tiers - LEVEL 2 is the strict one.",
    "Waymo Open Dataset - scene 3 of 6: annotation tiers and counts (Table 5)", function (g) {
    var cloud = S("g", { opacity: 0 }, g);
    var rnd = mulberry32(7);
    var i;
    for (i = 0; i < 260; i++) {
      S("circle", { cx: 70 + rnd() * 340, cy: 140 + rnd() * 280, r: 1.6, fill: C.dim }, cloud);
    }
    var boxes = S("g", { opacity: 0 }, g);
    S("rect", { x: 140, y: 300, width: 130, height: 46, fill: "none", stroke: "#f5d90a", "stroke-width": 2 }, boxes);
    TX(boxes, 140, 292, "vehicle  track 42", { "font-size": 13, fill: "#f5d90a" });
    S("rect", { x: 330, y: 210, width: 28, height: 44, fill: "none", stroke: C.red, "stroke-width": 2 }, boxes);
    TX(boxes, 322, 200, "ped  track 7", { "font-size": 13, fill: C.red });
    S("rect", { x: 388, y: 160, width: 20, height: 24, fill: "none", stroke: C.blue, "stroke-width": 2 }, boxes);
    TX(boxes, 380, 152, "sign  track 3", { "font-size": 13, fill: C.blue });
    TX(boxes, 70, 124, "upright 7-DOF boxes: center, length, width, height, yaw", { "font-size": 13, fill: C.sub });
    var cards = S("g", { opacity: 0 }, g);
    S("rect", { x: 500, y: 140, width: 410, height: 108, rx: 10, fill: "#141b23", stroke: C.teal }, cards);
    TX(cards, 520, 170, "LEVEL 2 (strict)", { "font-size": 17, "font-weight": 800, fill: C.teal });
    TX(cards, 520, 196, "human hard label, OR at least 5", { "font-size": 14, fill: C.sub });
    TX(cards, 520, 216, "LiDAR points inside the box", { "font-size": 14, fill: C.sub });
    TX(cards, 520, 238, "benchmarks report LEVEL 2 ground truth", { "font-size": 12, fill: C.dim });
    S("rect", { x: 500, y: 264, width: 410, height: 84, rx: 10, fill: "#141b23", stroke: C.line }, cards);
    TX(cards, 520, 294, "LEVEL 1 (permissive)", { "font-size": 17, "font-weight": 800, fill: C.ink });
    TX(cards, 520, 320, "every plausible box, including unconfirmed ones", { "font-size": 14, fill: C.sub });
    var chips = S("g", { opacity: 0 }, g);
    var t5 = [["6.1M", "vehicle 3D boxes / 60k tracks"], ["2.8M", "pedestrian / 23k tracks"],
      ["3.2M", "sign / 23k tracks"], ["67k", "cyclist / 620 tracks"]];
    for (i = 0; i < 4; i++) {
      var cx = 145 + i * 225;
      S("rect", { x: cx - 100, y: 420, width: 200, height: 58, rx: 10, fill: "#141b23", stroke: C.line }, chips);
      TX(chips, cx, 446, t5[i][0], { "font-size": 21, "font-weight": 800, "text-anchor": "middle", fill: C.orange });
      TX(chips, cx, 466, t5[i][1], { "font-size": 11, "text-anchor": "middle", fill: C.dim });
    }
    return {
      update: function (tt) {
        cloud.setAttribute("opacity", cl01(tt * 3 - 0.0));
        boxes.setAttribute("opacity", cl01(tt * 3 - 0.5));
        cards.setAttribute("opacity", cl01(tt * 3 - 1.0));
        chips.setAttribute("opacity", cl01(tt * 3 - 1.5));
      }
    };
  });
  step("Geometry: every LiDAR point becomes spherical coordinates r, azimuth, elevation - the raw material of range images.",
    "Waymo Open Dataset - scene 4 of 6: spherical geometry and range images (Eqs 1-3)", function (g) {
    var sch = S("g", { opacity: 0 }, g);
    S("line", { x1: 120, y1: 380, x2: 430, y2: 380, stroke: C.dim, "stroke-width": 1 }, sch);
    S("line", { x1: 120, y1: 380, x2: 120, y2: 140, stroke: C.dim, "stroke-width": 1 }, sch);
    S("line", { x1: 120, y1: 380, x2: 340, y2: 210, stroke: C.teal, "stroke-width": 2 }, sch);
    S("circle", { cx: 120, cy: 380, r: 6, fill: C.ink }, sch);
    TX(sch, 100, 402, "LiDAR origin", { "font-size": 13, fill: C.sub });
    S("circle", { cx: 340, cy: 210, r: 5, fill: C.orange }, sch);
    TX(sch, 352, 206, "point (x, y, z)", { "font-size": 13, fill: C.orange });
    TX(sch, 258, 284, "r = range", { "font-size": 14, fill: C.teal });
    S("path", { d: "M 200 380 A 80 80 0 0 0 182 332", fill: "none", stroke: C.blue, "stroke-width": 2 }, sch);
    TX(sch, 208, 348, "azimuth", { "font-size": 14, fill: C.blue });
    S("path", { d: "M 120 320 A 60 60 0 0 1 162 338", fill: "none", stroke: C.red, "stroke-width": 2 }, sch);
    TX(sch, 132, 316, "elev", { "font-size": 14, fill: C.red });
    var eqs = S("g", { opacity: 0 }, g);
    var e3 = [["r = sqrt(x^2 + y^2 + z^2)", "how far the point is (Eq 1)"],
      ["az = atan2(y, x)", "which way it sits around the car (Eq 2)"],
      ["el = atan2(z, sqrt(x^2 + y^2))", "how high above the horizon (Eq 3)"]];
    for (var i = 0; i < 3; i++) {
      var ey = 140 + i * 62;
      S("rect", { x: 480, y: ey, width: 430, height: 54, rx: 10, fill: "#141b23", stroke: C.line }, eqs);
      TX(eqs, 500, ey + 24, e3[i][0], { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(eqs, 500, ey + 44, e3[i][1], { "font-size": 13, fill: C.sub });
    }
    var grid = S("g", { opacity: 0 }, g);
    var gx = 480, gy = 344, cw = 14, chh = 10;
    var rnd = mulberry32(11);
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 26; c++) {
        var dx = c - 13, dy = r - 4;
        var hit = (dx * dx) / 90 + (dy * dy) / 10 < 1 ? 1 : 0;
        S("rect", { x: gx + c * (cw + 1), y: gy + r * (chh + 1), width: cw, height: chh, rx: 2,
          fill: hit ? C.teal : (rnd() > 0.85 ? "#1c2530" : "#10161d") }, grid);
      }
    }
    TX(grid, gx, gy - 12, "range image: azimuth x elevation, shaded by range", { "font-size": 13, fill: C.sub });
    TX(grid, gx, gy + 108, "this image is what the 3D detector actually consumes", { "font-size": 13, fill: C.dim });
    return {
      update: function (tt) {
        sch.setAttribute("opacity", cl01(tt * 3 - 0.0));
        eqs.setAttribute("opacity", cl01(tt * 3 - 0.6));
        grid.setAttribute("opacity", cl01(tt * 3 - 1.2));
      }
    };
  });

  step("Baselines: BEV features beat pure 3D features on this data - vehicle APH 79.1 vs 62.8 at LEVEL 1.",
    "Waymo Open Dataset - scene 5 of 6: baseline detection results (Tables 6-7)", function (g) {
    var bars = [
      { t: "Vehicle APH - BEV L1", v: 79.1, col: C.teal },
      { t: "Vehicle APH - BEV L2", v: 71.0, col: C.blue },
      { t: "Vehicle APH - 3D L1", v: 62.8, col: C.teal },
      { t: "Vehicle APH - 3D L2", v: 55.1, col: C.blue },
      { t: "Ped APH - BEV L1", v: 56.1, col: C.teal },
      { t: "Ped APH - BEV L2", v: 51.1, col: C.blue },
      { t: "Ped APH - 3D L1", v: 50.2, col: C.teal },
      { t: "Ped APH - 3D L2", v: 45.1, col: C.blue }
    ];
    var grp = S("g", { opacity: 0 }, g);
    for (var i = 0; i < bars.length; i++) {
      var by = 132 + i * 32;
      TX(grp, 250, by + 14, bars[i].t, { "font-size": 13, "text-anchor": "end", fill: C.sub });
      S("rect", { x: 260, y: by, width: bars[i].v / 100 * 460, height: 18, rx: 4, fill: bars[i].col }, grp);
      TX(grp, 260 + bars[i].v / 100 * 460 + 8, by + 14, bars[i].v.toFixed(1), { "font-size": 13, fill: C.ink });
    }
    var note = S("g", { opacity: 0 }, g);
    TX(note, 60, 420, "BEV = bird's-eye-view features; 3D = full 3D features; L1 / L2 = label tiers", { "font-size": 13, fill: C.dim });
    var chips = S("g", { opacity: 0 }, g);
    var t7 = [["63.7", "2D Faster R-CNN veh AP (L1)"], ["42.5", "3D tracker MOTA (vehicle)"], ["34.8", "Tracktor 2D MOTA (vehicle)"]];
    for (var j = 0; j < 3; j++) {
      var cx = 190 + j * 290;
      S("rect", { x: cx - 130, y: 430, width: 260, height: 50, rx: 10, fill: "#141b23", stroke: C.line }, chips);
      TX(chips, cx - 100, 462, t7[j][0], { "font-size": 21, "font-weight": 800, fill: C.orange });
      TX(chips, cx - 36, 460, t7[j][1], { "font-size": 11, fill: C.sub });
    }
    return {
      update: function (tt) {
        grp.setAttribute("opacity", cl01(tt * 3 - 0.0));
        note.setAttribute("opacity", cl01(tt * 3 - 0.8));
        chips.setAttribute("opacity", cl01(tt * 3 - 1.4));
      }
    };
  });

  step("Headline: train on San Francisco, test in the suburbs and vehicle APH drops 8.0 - the domain gap this dataset exists to measure.",
    "Waymo Open Dataset - scene 6 of 6: cross-domain transfer (Table 9)", function (g) {
    var bars = [
      { t: "vehicle: SUB trained, SUB tested", v: 44.0, col: C.dim },
      { t: "vehicle: SF trained, SUB tested", v: 36.7, col: C.red },
      { t: "vehicle: SF trained, SF tested", v: 49.2, col: C.dim },
      { t: "vehicle: SUB trained, SF tested", v: 42.5, col: C.red },
      { t: "pedestrian: SF trained, SF tested", v: 47.6, col: C.dim },
      { t: "pedestrian: SUB trained, SF tested", v: 29.7, col: C.red }
    ];
    var grp = S("g", { opacity: 0 }, g);
    for (var i = 0; i < bars.length; i++) {
      var by = 132 + i * 36;
      TX(grp, 285, by + 15, bars[i].t, { "font-size": 13, "text-anchor": "end", fill: C.sub });
      S("rect", { x: 295, y: by, width: bars[i].v / 100 * 430, height: 20, rx: 4, fill: bars[i].col }, grp);
      TX(grp, 295 + bars[i].v / 100 * 430 + 8, by + 15, bars[i].v.toFixed(1), { "font-size": 13, fill: C.ink });
    }
    var dl = S("g", { opacity: 0 }, g);
    TX(dl, 60, 380, "vehicle: -8.0 APH when SF-trained models move to SUB (and -7.6 the other way)", { "font-size": 14, fill: C.red });
    TX(dl, 60, 402, "pedestrian SUB-to-SF: 29.7 vs 47.6 APH - small, diverse data hurts most", { "font-size": 14, fill: C.red });
    var hd = S("g", { opacity: 0 }, g);
    var chips = [["1,150", "scenes x 20 s"], ["12M", "3D boxes + track IDs"], ["76 km2", "coverage = 15.2x prior"], ["L1 / L2", "two label tiers"]];
    for (var j = 0; j < 4; j++) {
      var cx = 130 + j * 230;
      S("rect", { x: cx - 100, y: 424, width: 200, height: 62, rx: 10, fill: "#141b23", stroke: C.teal }, hd);
      TX(hd, cx, 452, chips[j][0], { "font-size": 22, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(hd, cx, 474, chips[j][1], { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    }
    return {
      update: function (tt) {
        grp.setAttribute("opacity", cl01(tt * 3 - 0.0));
        dl.setAttribute("opacity", cl01(tt * 3 - 0.8));
        hd.setAttribute("opacity", cl01(tt * 3 - 1.4));
      }
    };
  });

  /* ============ mount ============ */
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
TX(svg, 40, 54, "Waymo Open Dataset", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Sun et al. - CVPR 2019 - 1,150 scenes, five LiDARs + five cameras, 15.2x the coverage of prior sets", { "font-size": 15, fill: C.sub });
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
