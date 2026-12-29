(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"};

  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = {x: x, y: y, fill: C.sub, "font-size": 16};
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var el = S("text", a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  function heading(g, str) {
    TX(g, 480, 118, str, {"font-size": 17, "font-weight": 600, "text-anchor": "middle", fill: C.ink});
  }
  function chip(g, cx, cy, w, h, label, col, fs) {
    var el = S("rect", {x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: h / 2, fill: "none", stroke: col, "stroke-width": 1.6}, g);
    var tx = TX(g, cx, cy + 1, label, {"font-size": fs || 14, fill: C.ink, "text-anchor": "middle", "dominant-baseline": "middle"});
    return {el: el, tx: tx};
  }
  function panel(g, x, y, w, h, title, col) {
    S("rect", {x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22", stroke: col, "stroke-width": 1.6}, g);
    TX(g, x + w / 2, y + 26, title, {"font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle"});
  }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var a = {x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.2, fill: "none", "marker-end": "url(#pwaArr)"};
    if (dash) a["stroke-dasharray"] = dash;
    return S("line", a, g);
  }
  function hbar(g, x, y, wFull, h, col) {
    S("rect", {x: x, y: y, width: wFull, height: h, rx: h / 2, fill: C.line}, g);
    var el = S("rect", {x: x, y: y, width: 0, height: h, rx: h / 2, fill: col}, g);
    return {el: el, set: function (frac) { el.setAttribute("width", Math.max(0, wFull * frac)); }};
  }
  function frame(g, x, y, w, h, stroke, col) {
    return S("rect", {x: x, y: y, width: w, height: h, rx: 6, fill: col || "#18212c", stroke: stroke || C.line, "stroke-width": 2}, g);
  }
  function wedge(g, cx, cy, r, a0, a1, fill, op) {
    var p = "M" + cx + " " + cy +
      " L" + (cx + r * Math.cos(a0)) + " " + (cy + r * Math.sin(a0)) +
      " A" + r + " " + r + " 0 0 1 " + (cx + r * Math.cos(a1)) + " " + (cy + r * Math.sin(a1)) + " Z";
    return S("path", {d: p, fill: fill, opacity: op}, g);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({caption: caption, footer: footer, build: build}); }

  // ---- Scene 1: the sensor rig ----
  step(
    "Scene 1 - The rig: 6 cameras ring the car for 360-degree views, a 32-beam lidar spins at 20 Hz (70 m), 5 radars reach 250 m, and an RTK-corrected GPS/IMU nails pose to 2 cm. One clock ties them together.",
    "The lidar is the master: a top lidar sweep triggers each camera exposure, so keyframes are defined by fusion, not file order.",
    function (g) {
      heading(g, "Five sensors, one clock");
      var cx = 400, cy = 300;
      // lidar circle
      var lc = S("circle", {cx: cx, cy: cy, r: 150, fill: "none", stroke: C.line, "stroke-width": 1.4, "stroke-dasharray": "4 6"}, g);
      var sweep = S("line", {x1: cx, y1: cy, x2: cx + 150, y2: cy, stroke: C.teal, "stroke-width": 2, opacity: 0.9}, g);
      var sweepDot = S("circle", {cx: cx + 150, cy: cy, r: 4, fill: C.teal}, g);
      // camera wedges: 6 around
      var cams = [];
      for (var i = 0; i < 6; i++) {
        var a = -Math.PI / 2 + i * Math.PI / 3;
        var w = wedge(g, cx, cy, 118, a - 0.42, a + 0.42, C.blue, 0.16);
        cams.push(w);
      }
      // radar: 4 corners + 1 front, short wide cones
      var rads = [];
      var ra = [-2.35, -0.79, 0.79, 2.35, -Math.PI / 2];
      for (var j = 0; j < 5; j++) {
        var rr = wedge(g, cx, cy, 185, ra[j] - 0.3, ra[j] + 0.3, C.orange, 0.13);
        rads.push(rr);
      }
      // car body
      S("rect", {x: cx - 26, y: cy - 46, width: 52, height: 92, rx: 14, fill: "#1d2733", stroke: C.ink, "stroke-width": 2}, g);
      S("rect", {x: cx - 18, y: cy - 30, width: 36, height: 22, rx: 6, fill: "#0e1217", stroke: C.dim, "stroke-width": 1.2}, g);
      // lidar pod
      S("circle", {cx: cx, cy: cy, r: 7, fill: C.teal}, g);
      TX(g, cx + 14, cy + 4, "lidar", {"font-size": 13, fill: C.teal});
      // labels right column
      var rows = [
        ["6 cameras", "1600x900 RGB, 12 Hz, 360 deg ring", C.blue],
        ["1 lidar", "32-beam, 20 Hz, 70 m, 1.4M pts/s", C.teal],
        ["5 radars", "77 GHz FMCW, 13 Hz, up to 250 m", C.orange],
        ["GPS/IMU/AHRS", "RTK: 2 cm pose, 0.2 deg heading", C.sub]
      ];
      for (var k = 0; k < rows.length; k++) {
        var yy = 170 + k * 62;
        S("circle", {cx: 660, cy: yy - 5, r: 5, fill: rows[k][2]}, g);
        TX(g, 676, yy, rows[k][0], {"font-size": 16, "font-weight": 700, fill: C.ink});
        TX(g, 676, yy + 20, rows[k][1], {"font-size": 13, fill: C.sub});
      }
      var note = TX(g, cx, 480 - 6, "one hardware clock -> every frame is multi-modal", {"font-size": 15, fill: C.dim, "text-anchor": "middle"});
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var a = -Math.PI / 2 + t * Math.PI * 2;
          sweep.setAttribute("x2", cx + 150 * Math.cos(a));
          sweep.setAttribute("y2", cy + 150 * Math.sin(a));
          sweepDot.setAttribute("cx", cx + 150 * Math.cos(a));
          sweepDot.setAttribute("cy", cy + 150 * Math.sin(a));
          for (var m = 0; m < 6; m++) cams[m].setAttribute("opacity", 0.10 + 0.14 * seg(t, 0.15 + m * 0.05, 0.35 + m * 0.05));
          for (var n = 0; n < 5; n++) rads[n].setAttribute("opacity", 0.10 * seg(t, 0.5 + n * 0.05, 0.7 + n * 0.05) + 0.04);
          note.setAttribute("opacity", seg(t, 0.75, 0.95));
        }
      };
    }
  );

  // ---- Scene 2: 1000 curated scenes ----
  step(
    "Scene 2 - Collection is curation, not crawling: 1000 hand-picked 20-second scenes (5.5 h) in Boston and Singapore. Intersections, occlusions, rain (19.4%) and night (11.6%) are on purpose.",
    "From each scene, keyframes at 2 Hz carry the labels: ~40,000 keyframes, 1.4M boxes, 23 classes (10 for detection).",
    function (g) {
      heading(g, "Curated, not crawled");
      panel(g, 70, 150, 820, 150, "One scene = 20 seconds", C.line);
      // timeline
      var x0 = 110, x1 = 850, ty = 235;
      S("line", {x1: x0, y1: ty, x2: x1, y2: ty, stroke: C.line, "stroke-width": 3}, g);
      var fill = S("line", {x1: x0, y1: ty, x2: x0, y2: ty, stroke: C.blue, "stroke-width": 3}, g);
      var dots = [];
      var KF = 21; // 2 Hz over 10 s visible
      for (var i = 0; i < KF; i++) {
        var dx = x0 + (x1 - x0) * i / (KF - 1);
        dots.push(S("circle", {cx: dx, cy: ty, r: 4, fill: C.teal, opacity: 0}, g));
      }
      TX(g, x0, ty + 34, "0 s", {"font-size": 13, fill: C.dim});
      TX(g, x1 - 24, ty + 34, "20 s", {"font-size": 13, fill: C.dim});
      var kfl = TX(g, (x0 + x1) / 2, ty - 22, "keyframes every 0.5 s (2 Hz)", {"font-size": 14, fill: C.teal, "text-anchor": "middle"});
      kfl.setAttribute("opacity", 0);
      // curated stats chips
      var chips = [
        chip(g, 190, 360, 200, 34, "1000 scenes x 20 s", C.blue, 14),
        chip(g, 420, 360, 150, 34, "rain 19.4%", C.orange, 14),
        chip(g, 600, 360, 150, 34, "night 11.6%", C.teal, 14),
        chip(g, 790, 360, 200, 34, "Boston + Singapore", C.sub, 14)
      ];
      TX(g, 480, 420, "Routes and moments chosen by hand: turns, occlusions, rare objects", {"font-size": 14, fill: C.dim, "text-anchor": "middle"});
      var desc = TX(g, 480, 448, "each scene also gets a human-written description", {"font-size": 14, fill: C.dim, "text-anchor": "middle"});
      desc.setAttribute("opacity", 0);
      return {
        update: function (t) {
          fill.setAttribute("x2", lerp(x0, x1, seg(t, 0.05, 0.75)));
          for (var i = 0; i < KF; i++) {
            var dt = i / (KF - 1) * 0.7 + 0.05;
            dots[i].setAttribute("opacity", seg(t, dt, dt + 0.08));
          }
          kfl.setAttribute("opacity", seg(t, 0.5, 0.7));
          for (var c2 = 0; c2 < 4; c2++) chips[c2].el.setAttribute("opacity", seg(t, 0.6 + c2 * 0.07, 0.72 + c2 * 0.07));
          desc.setAttribute("opacity", seg(t, 0.85, 1));
        }
      };
    }
  );

  // ---- Scene 3: detection task, evidence-bounded labels ----
  step(
    "Scene 3 - The task: 3D boxes in BEV for 10 classes, each with size, heading, velocity and attributes (parked / moving / stopped, visibility). An object is labeled only where a lidar or radar point actually covers it.",
    "Where no range sensor sees the object, no box is demanded - labels never exceed the evidence the sensors provide.",
    function (g) {
      heading(g, "Labels stay inside the evidence");
      // road strip
      S("rect", {x: 70, y: 170, width: 820, height: 278, rx: 10, fill: "#121a24", stroke: C.line, "stroke-width": 1.4}, g);
      S("line", {x1: 70, y1: 290, x2: 890, y2: 290, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "18 14"}, g);
      // ego car bottom center
      S("rect", {x: 455, y: 360, width: 50, height: 84, rx: 12, fill: "#1d2733", stroke: C.ink, "stroke-width": 2}, g);
      // lidar points region (sector upward)
      var pts = S("g", {}, g);
      var rng = mulberry(7);
      for (var i = 0; i < 130; i++) {
        var a = -Math.PI / 2 + (rng() - 0.5) * 1.5;
        var r = 40 + rng() * 190;
        S("circle", {cx: 480 + r * Math.cos(a), cy: 402 + r * Math.sin(a), r: 1.7, fill: C.teal, opacity: 0.75}, pts);
      }
      var ptTx = TX(g, 120, 200, "lidar returns", {"font-size": 13, fill: C.teal});
      // objects with boxes
      function obj(x, y, w, h, col, label, vel) {
        var og = S("g", {}, g);
        S("rect", {x: x, y: y, width: w, height: h, rx: 4, fill: "none", stroke: col, "stroke-width": 2.4}, og);
        S("line", {x1: x + w / 2, y1: y + h, x2: x + w / 2, y2: y + h + 14, stroke: col, "stroke-width": 2}, og);
        TX(og, x, y - 8, label, {"font-size": 12, fill: col});
        if (vel) arrow(og, x + w / 2, y + h / 2, x + w / 2 + vel, y + h / 2, col);
        return og;
      }
      var car1 = obj(200, 250, 64, 34, C.blue, "vehicle .moving", 46);
      var ped = obj(560, 236, 14, 12, C.orange, "pedestrian", 0);
      var car2 = obj(740, 300, 58, 32, C.blue, "vehicle .parked", 0);
      // occluded object: no lidar coverage -> no label
      var hid = S("rect", {x: 300, y: 320, width: 40, height: 24, rx: 4, fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4"}, g);
      var hidTx = TX(g, 300, 370, "no sensor point: not annotated", {"font-size": 13, fill: C.red});
      hidTx.setAttribute("opacity", 0);
      var rule = TX(g, 480, 468, "label an object only if >= 1 lidar/radar point covers it", {"font-size": 15, "font-weight": 600, fill: C.ink, "text-anchor": "middle"});
      rule.setAttribute("opacity", 0);
      return {
        update: function (t) {
          car1.setAttribute("opacity", seg(t, 0.1, 0.3));
          ped.setAttribute("opacity", seg(t, 0.3, 0.5));
          car2.setAttribute("opacity", seg(t, 0.5, 0.7));
          hid.setAttribute("opacity", seg(t, 0.7, 0.85));
          hidTx.setAttribute("opacity", seg(t, 0.75, 0.9));
          rule.setAttribute("opacity", seg(t, 0.85, 1));
        }
      };
    }
  );

  // ---- Scene 4: matching by center distance, not IOU ----
  step(
    "Scene 4 - A small-footprint pedestrian box shifted by a small translation error can have zero IOU with ground truth, so IOU matching would call it a miss (illustrative). nuScenes matches on 2D center distance; AP is computed at {0.5, 1, 2, 4} m.",
    "Matching decouples detection from box size and orientation: small objects stay scorable when localization is imperfect.",
    function (g) {
      heading(g, "Match by center, not by overlap");
      // ground-truth pedestrian box
      var gx = 300, gy = 210, gw = 40, gh = 34;
      S("rect", {x: gx, y: gy, width: gw, height: gh, rx: 4, fill: "none", stroke: C.ink, "stroke-width": 2.6}, g);
      TX(g, gx, gy - 12, "ground truth", {"font-size": 14, fill: C.ink});
      // predicted box slides from far to a small offset (illustrative)
      var pred = S("rect", {x: gx, y: gy, width: gw, height: gh, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 2.4, "stroke-dasharray": "6 4"}, g);
      var predTx = TX(g, gx + 60, gy + gh + 22, "prediction", {"font-size": 14, fill: C.teal});
      // distance readout
      var distTx = TX(g, 480, 180, "", {"font-size": 16, "font-weight": 700, fill: C.teal});
      // IOU panel
      panel(g, 620, 150, 280, 130, "IOU matching", C.red);
      TX(g, 760, 210, "overlap = 0 -> score 0", {"font-size": 14, fill: C.red, "text-anchor": "middle"});
      var iouX = S("g", {"stroke": C.red, "stroke-width": 3}, g);
      S("line", {x1: 700, y1: 230, x2: 820, y2: 260}, iouX);
      S("line", {x1: 820, y1: 230, x2: 700, y2: 260}, iouX);
      // center-distance panel
      panel(g, 620, 300, 280, 130, "center distance", C.teal);
      var cdTx = TX(g, 760, 366, "0.30 m < 0.5 m -> match", {"font-size": 14, fill: C.teal, "text-anchor": "middle"});
      var cdOk = TX(g, 760, 396, "scored, not zeroed", {"font-size": 14, fill: C.ink, "text-anchor": "middle"});
      cdOk.setAttribute("opacity", 0);
      // thresholds
      var th = TX(g, 480, 462, "thresholds: 0.5 / 1 / 2 / 4 m (mAP at each, averaged)", {"font-size": 15, fill: C.dim, "text-anchor": "middle"});
      th.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var s = seg(t, 0.05, 0.6);
          var off = lerp(150, 48, s); // px offset -> ends at a small illustrative offset, boxes just miss
          pred.setAttribute("x", gx + off);
          pred.setAttribute("y", gy + off * 0.3);
          var meters = (off / 48 * 0.3);
          distTx.textContent = "shift: " + meters.toFixed(2) + " m";
          iouX.setAttribute("opacity", 1 - s);
          cdTx.setAttribute("opacity", seg(t, 0.55, 0.75));
          cdOk.setAttribute("opacity", seg(t, 0.7, 0.85));
          th.setAttribute("opacity", seg(t, 0.85, 1));
        }
      };
    }
  );

  // ---- Scene 5: NDS splits the mAP tie ----
  step(
    "Scene 5 - The payoff: PointPillars and MonoDIS tie on mAP (30.5 vs 30.4) but split on NDS (45.3 vs 38.4). Half of NDS is five true-positive errors - MonoDIS pays on translation and velocity.",
    "NDS = 1/10 [ 5 mAP + sum over TP of (1 - min(1, mTP)) ] - one score, five extra error axes made visible.",
    function (g) {
      heading(g, "A tie that is not a tie");
      // mAP bars
      TX(g, 150, 138, "mAP (val)", {"font-size": 15, "font-weight": 700, fill: C.sub});
      var bP = hbar(g, 300, 154, 320, 20, C.blue);   // PointPillars
      var bM = hbar(g, 300, 186, 320, 20, C.orange); // MonoDIS
      TX(g, 150, 170 + 0, "PointPillars", {"font-size": 14, fill: C.ink});
      TX(g, 150, 202, "MonoDIS", {"font-size": 14, fill: C.ink});
      var vP = TX(g, 640, 170, "", {"font-size": 14, fill: C.blue, "font-weight": 700});
      var vM = TX(g, 640, 202, "", {"font-size": 14, fill: C.orange, "font-weight": 700});
      var tie = TX(g, 300, 236, "tie on detection quality", {"font-size": 14, fill: C.dim});
      tie.setAttribute("opacity", 0);
      // NDS bars
      TX(g, 150, 290, "NDS (val)", {"font-size": 15, "font-weight": 700, fill: C.sub});
      var nP = hbar(g, 300, 274, 320, 20, C.teal);
      var nM = hbar(g, 300, 306, 320, 20, C.red);
      var vPn = TX(g, 640, 290, "", {"font-size": 14, fill: C.teal, "font-weight": 700});
      var vMn = TX(g, 640, 322, "", {"font-size": 14, fill: C.red, "font-weight": 700});
      var gap = TX(g, 300, 356, "gap: 6.9 points, hidden by mAP", {"font-size": 14, fill: C.ink});
      gap.setAttribute("opacity", 0);
      // TP error rows
      var rows = [
        ["ATE (translation)", "52 cm", "74 cm"],
        ["AVE (velocity)", "0.32 m/s", "1.55 m/s"],
        ["ASE (scale)", "1.26 m", "1.73 m"]
      ];
      for (var i = 0; i < 3; i++) {
        var yy = 396 + i * 26;
        TX(g, 150, yy, rows[i][0], {"font-size": 13, fill: C.sub});
        TX(g, 380, yy, rows[i][1], {"font-size": 13, fill: C.teal});
        TX(g, 520, yy, rows[i][2], {"font-size": 13, fill: C.red});
      }
      TX(g, 380, 376, "lidar", {"font-size": 12, fill: C.teal});
      TX(g, 520, 376, "image", {"font-size": 12, fill: C.red});
      var formula = TX(g, 480, 478, "NDS = (5 mAP + sum(1-mTP)) / 10", {"font-size": 15, fill: C.dim, "text-anchor": "middle"});
      formula.setAttribute("opacity", 0);
      return {
        update: function (t) {
          bP.set(seg(t, 0.05, 0.25) * 30.5 / 50);
          bM.set(seg(t, 0.05, 0.25) * 30.4 / 50);
          vP.textContent = (30.5 * seg(t, 0.05, 0.25)).toFixed(1);
          vM.textContent = (30.4 * seg(t, 0.05, 0.25)).toFixed(1);
          tie.setAttribute("opacity", seg(t, 0.25, 0.4));
          nP.set(seg(t, 0.4, 0.65) * 45.3 / 50);
          nM.set(seg(t, 0.4, 0.65) * 38.4 / 50);
          vPn.textContent = (45.3 * seg(t, 0.4, 0.65)).toFixed(1);
          vMn.textContent = (38.4 * seg(t, 0.4, 0.65)).toFixed(1);
          gap.setAttribute("opacity", seg(t, 0.65, 0.8));
          formula.setAttribute("opacity", seg(t, 0.85, 1));
        }
      };
    }
  );

  // deterministic PRNG for scene 3 lidar points
  function mulberry(seed) {
    var s = seed >>> 0;
    return function () {
      s |= 0; s = (s + 0x6D2B79F5) | 0;
      var z = Math.imul(s ^ (s >>> 15), 1 | s);
      z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z;
      return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
    };
  }

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.style.cssText = "position:relative;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#eef3f8";
    var svg = S("svg", {viewBox: "0 0 960 540", width: "100%"}, el);
    S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, svg);
    var defs = S("defs", {}, svg);
    var mk = S("marker", {id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"}, defs);
    S("path", {d: "M0 0 L10 5 L0 10 z", fill: C.dim}, mk);

    TX(svg, 40, 54, "nuScenes: A Multimodal Dataset for AD", {"font-size": 30, "font-weight": 800, fill: C.ink});
    TX(svg, 40, 84, "Caesar et al. - CVPR 2019 - 1000 scenes, 6 cameras + lidar + radar, scored by NDS", {"font-size": 17, fill: C.sub});
    S("line", {x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1}, svg);
    var footerTx = TX(svg, 40, 522, "", {"font-size": 16, fill: C.dim});

    var scenes = STEPS.map(function (st) {
      var g = S("g", {display: "none"}, svg);
      st._api = st.build(g);
      st._g = g;
      return st;
    });

    var css = document.createElement("style");
    css.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px}.pwa-ctl button{background:#1a2330;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer}.pwa-ctl button:hover{background:#232f3f}.pwa-cap{font-size:13px;color:#9aa8b6;flex:1}.pwa-ind{font-size:13px;color:#66737f;font-variant-numeric:tabular-nums}";
    document.head.appendChild(css);

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    el.appendChild(ctl);
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.addEventListener("click", fn);
      ctl.appendChild(b);
      return b;
    }
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    btn("Prev", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 0; render(); });
    var bPlay = btn("Pause", function () { playing = !playing; last = null; render(); });
    btn("Next", function () { idx = (idx + 1) % scenes.length; t = 0; render(); });
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    ctl.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    ctl.appendChild(indTx);

    var qs = new URLSearchParams(location.search);
    var s = parseInt(qs.get("step"), 10);
    if (s >= 1 && s <= scenes.length) { idx = s - 1; t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      var st = scenes[idx];
      for (var i = 0; i < scenes.length; i++) scenes[i]._g.setAttribute("display", i === idx ? "inline" : "none");
      st._api.update(clamp(t));
      footerTx.textContent = st.footer;
      footerTx.setAttribute("font-size", st.footer.length > 100 ? 14 : 16);
      capTx.textContent = st.caption;
      indTx.textContent = (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(64, ts - last);
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { idx = (idx + 1) % scenes.length; t = 0; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    function destroy() {
      cancelAnimationFrame(raf);
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (css.parentNode) css.parentNode.removeChild(css);
      el._pwaDestroy = null;
    }
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = destroy;
    return {destroy: destroy};
  }

  window.PaperAnim = { mount: mount };
})();