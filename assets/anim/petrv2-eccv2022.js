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
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }

  step("PETR's trick", "3D coordinates baked into 2D features", function (g) {
    head(g, "Every pixel knows its 3D address");
    var ims = [], i;
    for (i = 0; i < 3; i++) ims.push(S("rect", { x: 60, y: 165 + i * 34, width: 52, height: 26, rx: 3, fill: C.blue, opacity: 0.55 }, g));
    TX(g, 58, 285, "6 surround images", { "font-size": 12, fill: C.sub });
    var cam = S("circle", { cx: 175, cy: 215, r: 5, fill: C.ink }, g);
    var box = S("g", {}, g);
    S("rect", { x: 470, y: 175, width: 90, height: 44, fill: "none", stroke: C.red, "stroke-width": 2 }, box);
    S("rect", { x: 495, y: 150, width: 90, height: 44, fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "4 3" }, box);
    S("line", { x1: 470, y1: 175, x2: 495, y2: 150, stroke: C.red, "stroke-width": 1 }, box);
    S("line", { x1: 560, y1: 175, x2: 585, y2: 150, stroke: C.red, "stroke-width": 1 }, box);
    S("line", { x1: 560, y1: 219, x2: 585, y2: 194, stroke: C.red, "stroke-width": 1 }, box);
    S("line", { x1: 470, y1: 219, x2: 495, y2: 194, stroke: C.red, "stroke-width": 1 }, box);
    TX(g, 468, 245, "3D object", { "font-size": 12, fill: C.red });
    var rays = [];
    for (i = 0; i < 3; i++) rays.push(S("line", { x1: 175, y1: 215, x2: 470 + i * 20, y2: 185 + i * 12, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 4" }, g));
    var dot = S("circle", { cx: 175, cy: 215, r: 4, fill: C.orange }, g);
    TX(g, 240, 165, "back-project pixel:", { "font-size": 12, fill: C.sub });
    TX(g, 240, 182, "P = T(cam to ego) K^-1 p", { "font-size": 13, fill: C.ink });
    var row = 320;
    var bF = S("rect", { x: 60, y: row, width: 170, height: 48, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 74, row + 22, "2D feature", { "font-size": 14, fill: C.blue, "font-weight": 700 });
    TX(g, 74, row + 40, "from backbone", { "font-size": 11, fill: C.sub });
    var bC = S("rect", { x: 280, y: row, width: 170, height: 48, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 294, row + 22, "MLP(3D coord)", { "font-size": 14, fill: C.purple, "font-weight": 700 });
    TX(g, 294, row + 40, "= 3D position embedding", { "font-size": 11, fill: C.sub });
    var plus = TX(g, 466, row + 32, "+", { "font-size": 26, fill: C.ink, "font-weight": 700 });
    var bO = S("rect", { x: 510, y: row, width: 210, height: 48, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 524, row + 22, "3D-aware feature", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    TX(g, 524, row + 40, "queries attend with 3D sense", { "font-size": 11, fill: C.sub });
    arrow(g, 230, row + 24, 276, row + 24, C.line);
    arrow(g, 452, row + 24, 462, row + 24, C.line);
    arrow(g, 496, row + 24, 506, row + 24, C.line);
    chip(g, 40, 424, 880, 40, "PETR: A PIXEL'S 3D COORDINATE BECOMES PART OF ITS FEATURE — NO DEPTH NET NEEDED.", C.teal);
    return { update: function (tt) {
      var p = (tt * 2) % 1;
      dot.setAttribute("cx", 175 + p * 300);
      dot.setAttribute("cy", 215 - p * 25);
      plus.setAttribute("opacity", 0.4 + 0.6 * Math.abs(Math.sin(tt * Math.PI * 2)));
      bO.setAttribute("stroke-width", p > 0.85 ? 4 : 2);
    } };
  });

  step("Temporal CA", "pose slides old 3D coordinates into the new frame", function (g) {
    head(g, "One rigid transform adds a second time step");
    S("rect", { x: 452, y: 150, width: 66, height: 34, rx: 6, fill: C.red, opacity: 0.75 }, g);
    TX(g, 458, 142, "object", { "font-size": 12, fill: C.sub });
    var egos = [
      { x: 180, y: 330, lab: "ego at t-1" },
      { x: 700, y: 330, lab: "ego at t" }
    ];
    for (var e = 0; e < 2; e++) {
      S("rect", { x: egos[e].x - 30, y: egos[e].y - 16, width: 60, height: 32, rx: 6, fill: C.orange, opacity: 0.8 }, g);
      TX(g, egos[e].x - 34, egos[e].y + 36, egos[e].lab, { "font-size": 12, fill: C.sub });
      S("line", { x1: egos[e].x, y1: egos[e].y - 16, x2: 485, y2: 172, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 4" }, g);
    }
    S("path", { d: "M 210 355 Q 440 420 670 355", fill: "none", stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
    TX(g, 380, 340, "driven path (pose)", { "font-size": 12, fill: C.blue });
    var pin = S("circle", { cx: 300, cy: 240, r: 7, fill: C.teal }, g);
    var ghost = S("circle", { cx: 300, cy: 240, r: 7, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
    var tLab = TX(g, 316, 234, "old coordinate in frame l(t-1)", { "font-size": 12, fill: C.teal });
    var nLab = TX(g, 316, 234, "aligned into frame l(t)", { "font-size": 12, fill: C.teal });
    nLab.setAttribute("opacity", 0);
    var eq = TX(g, 60, 200, "P(t) aligned = T(t from t-1) * P(t-1)", { "font-size": 14, fill: C.ink });
    var sub = TX(g, 60, 222, "features are never warped", { "font-size": 12, fill: C.sub });
    chip(g, 40, 424, 880, 40, "ALIGN THE PINS, NOT THE PICTURES: ODOMETRY PLACES BOTH FRAMES IN ONE COORDINATE SYSTEM.", C.blue);
    function Q(p, a, b, c) { var u = 1 - p; return [u * u * a[0] + 2 * u * p * b[0] + p * p * c[0], u * u * a[1] + 2 * u * p * b[1] + p * p * c[1]]; }
    return { update: function (tt) {
      var p = ease(clamp((tt - 0.15) / 0.55, 0, 1));
      var pos = Q(p, [300, 240], [440, 300], [560, 240]);
      pin.setAttribute("cx", pos[0]); pin.setAttribute("cy", pos[1]);
      ghost.setAttribute("cx", 300); ghost.setAttribute("cy", 240);
      ghost.setAttribute("opacity", 1 - p);
      tLab.setAttribute("opacity", 1 - p);
      nLab.setAttribute("opacity", p);
      eq.setAttribute("opacity", 0.5 + 0.5 * p);
    } };
  });

  step("FPE", "feature-guided position encoder", function (g) {
    head(g, "3D PE rescaled by weights from the image");
    var bF = S("rect", { x: 60, y: 160, width: 150, height: 44, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 74, 180, "2D features F", { "font-size": 14, fill: C.blue, "font-weight": 700 });
    TX(g, 74, 197, "shared backbone", { "font-size": 11, fill: C.sub });
    var bW = S("rect", { x: 280, y: 160, width: 130, height: 44, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 294, 180, "1x1, MLP", { "font-size": 13, fill: C.orange, "font-weight": 700 });
    TX(g, 294, 197, "+ sigmoid", { "font-size": 12, fill: C.orange });
    arrow(g, 210, 182, 276, 182, C.line);
    var cells = [], r, c;
    for (r = 0; r < 3; r++) for (c = 0; c < 6; c++) {
      cells.push({ el: S("rect", { x: 280 + c * 22, y: 220 + r * 22, width: 18, height: 18, fill: C.orange, opacity: 0.3 }, g), ph: (r * 6 + c) / 18 });
    }
    TX(g, 420, 245, "weights xi(F)", { "font-size": 12, fill: C.orange });
    var bC = S("rect", { x: 60, y: 300, width: 150, height: 44, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 74, 320, "3D coordinates", { "font-size": 14, fill: C.purple, "font-weight": 700 });
    TX(g, 74, 337, "-> MLP psi", { "font-size": 12, fill: C.purple });
    var mul = S("circle", { cx: 480, cy: 322, r: 16, fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
    TX(g, 473, 328, "x", { "font-size": 18, fill: C.ink, "font-weight": 700 });
    arrow(g, 210, 322, 460, 322, C.line);
    S("path", { d: "M 345 204 L 345 250 M 345 292 L 345 306", stroke: C.orange, "stroke-width": 1.5, fill: "none", "stroke-dasharray": "3 4" }, g);
    arrow(g, 345, 306, 462, 318, C.orange);
    var add = S("circle", { cx: 580, cy: 322, r: 16, fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
    TX(g, 572, 329, "+", { "font-size": 20, fill: C.ink, "font-weight": 700 });
    arrow(g, 496, 322, 560, 322, C.line);
    var bO = S("rect", { x: 640, y: 300, width: 130, height: 44, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 654, 320, "3D PE", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    TX(g, 654, 337, "-> decoder key", { "font-size": 11, fill: C.sub });
    arrow(g, 596, 322, 636, 322, C.line);
    var val = TX(g, 560, 190, "F also passes through as value", { "font-size": 12, fill: C.sub });
    chip(g, 40, 424, 880, 40, "DATA-DEPENDENT GEOMETRY: WHERE FEATURES CONFIRM STRUCTURE, THE 3D EMBEDDING LOUDENS.", C.orange);
    return { update: function (tt) {
      for (var k = 0; k < cells.length; k++) {
        var w = 0.5 + 0.5 * Math.sin((tt * 3 - cells[k].ph) * Math.PI * 2);
        cells[k].el.setAttribute("opacity", 0.15 + 0.7 * w);
      }
      mul.setAttribute("stroke-width", 2 + Math.abs(Math.sin(tt * Math.PI * 2)) * 2);
      bO.setAttribute("stroke-width", 2 + 2 * clamp((tt - 0.6) / 0.4, 0, 1));
    } };
  });
  step("Query spaces", "each task's queries start where its answer lives", function (g) {
    head(g, "Three query families, one shared decoder");
    var panels = [];
    var px = [40, 340, 640], names = ["(a) det: 3D space", "(b) seg: BEV grid", "(c) lane: anchor lines"];
    for (var p = 0; p < 3; p++) {
      panels.push(S("rect", { x: px[p], y: 155, width: 280, height: 240, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, g));
      TX(g, px[p] + 14, 180, names[p], { "font-size": 14, fill: C.ink, "font-weight": 700 });
    }
    var a = px[0];
    for (var i = 0; i < 5; i++) S("line", { x1: a + 30 + i * 50, y1: 360, x2: a + 90 + i * 40, y2: 210, stroke: C.line, "stroke-width": 0.7, opacity: 0.5 }, g);
    for (i = 0; i < 4; i++) S("line", { x1: a + 30, y1: 350 - i * 35, x2: a + 250, y2: 350 - i * 42, stroke: C.line, "stroke-width": 0.7, opacity: 0.5 }, g);
    var boxes = [];
    boxes.push(S("rect", { x: a + 70, y: 250, width: 44, height: 26, fill: "none", stroke: C.teal, "stroke-width": 2 }, g));
    boxes.push(S("rect", { x: a + 160, y: 215, width: 44, height: 26, fill: "none", stroke: C.teal, "stroke-width": 2 }, g));
    S("circle", { cx: a + 60, cy: 262, r: 4, fill: C.teal }, g);
    S("circle", { cx: a + 150, cy: 228, r: 4, fill: C.teal }, g);
    TX(g, a + 20, 385, "anchor points + 3D boxes", { "font-size": 11, fill: C.sub });
    var b = px[1];
    var segc = [];
    for (var r = 0; r < 4; r++) for (var c = 0; c < 6; c++) {
      segc.push({ el: S("rect", { x: b + 25 + c * 40, y: 210 + r * 38, width: 36, height: 34, fill: ((r === 1 && c > 1 && c < 5) || (c === 3)) ? C.orange : C.line, opacity: ((r === 1 && c > 1 && c < 5) || (c === 3)) ? 0.5 : 0.12 }, g), r: r, c: c });
    }
    TX(g, b + 20, 385, "25x25-px patches, 625 queries", { "font-size": 11, fill: C.sub });
    var d = px[2];
    var lanes = [];
    var lcol = [C.teal, C.blue, C.purple];
    for (i = 0; i < 3; i++) {
      var pts = "";
      for (var k = 0; k <= 6; k++) pts += (k === 0 ? "M" : "L") + (d + 30 + k * 36) + " " + (250 + i * 40 - (k % 2) * 3);
      lanes.push(S("path", { d: pts, fill: "none", stroke: lcol[i], "stroke-width": 2.5 }, g));
    }
    for (i = 0; i < 3; i++) for (k = 0; k <= 6; k += 2) S("circle", { cx: d + 30 + k * 36, cy: 250 + i * 40 - (k % 2) * 3, r: 2.5, fill: lcol[i] }, g);
    S("path", { d: "M" + (d + 30) + " 330 L" + (d + 250) + " 320", stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "5 4", fill: "none" }, g);
    TX(g, d + 20, 385, "100 anchor lanes x 10 points", { "font-size": 11, fill: C.sub });
    chip(g, 40, 424, 880, 40, "QUERIES LIVE WHERE THE TASK LIVES: 3D VOLUMES, BEV CELLS, POLYLINES — ONE DECODER READS ALL.", C.purple);
    return { update: function (tt) {
      var act = Math.floor(tt * 3) % 3;
      for (var q = 0; q < 3; q++) panels[q].setAttribute("stroke-width", q === act ? 3.5 : 2);
      var ph = Math.floor(tt * 8) % 4;
      for (var m = 0; m < segc.length; m++) {
        var on = (segc[m].r === 1 && segc[m].c > 1 && segc[m].c < 5) || segc[m].c === 3;
        if (on) segc[m].el.setAttribute("opacity", 0.3 + 0.3 * ((ph + m) % 3 === 0 ? 1 : 0.4));
      }
      for (var L = 0; L < 3; L++) lanes[L].setAttribute("stroke-width", (L === act) ? 4 : 2.5);
    } };
  });

  step("Robustness", "three simulated sensor errors", function (g) {
    head(g, "What breaks camera-only perception");
    var icons = [
      { lab: "extrinsics noise" }, { lab: "camera miss" }, { lab: "time delay" }
    ];
    var bx = [70, 250, 430];
    var camA = S("g", {}, g);
    S("rect", { x: bx[0], y: 185, width: 56, height: 30, rx: 6, fill: C.orange, opacity: 0.8 }, camA);
    S("rect", { x: bx[0] + 62, y: 192, width: 22, height: 16, rx: 3, fill: C.ink }, camA);
    var rot = S("path", { d: "M" + (bx[0] + 96) + " 186 A 18 18 0 0 1 " + (bx[0] + 96) + " 214", fill: "none", stroke: C.red, "stroke-width": 2 }, camA);
    TX(g, bx[0] + 104, 205, "theta", { "font-size": 13, fill: C.red });
    S("rect", { x: bx[1], y: 185, width: 56, height: 30, rx: 6, fill: C.orange, opacity: 0.8 }, g);
    var camB = S("rect", { x: bx[1] + 62, y: 192, width: 22, height: 16, rx: 3, fill: C.dim }, g);
    var cross = S("g", { stroke: C.red, "stroke-width": 3 }, g);
    S("line", { x1: bx[1] + 58, y1: 188, x2: bx[1] + 90, y2: 212 }, cross);
    S("line", { x1: bx[1] + 90, y1: 188, x2: bx[1] + 58, y2: 212 }, cross);
    S("rect", { x: bx[2], y: 185, width: 56, height: 30, rx: 6, fill: C.orange, opacity: 0.8 }, g);
    S("rect", { x: bx[2] + 62, y: 192, width: 22, height: 16, rx: 3, fill: C.ink }, g);
    S("rect", { x: bx[2] + 100, y: 185, width: 56, height: 30, rx: 6, fill: C.orange, opacity: 0.4 }, g);
    S("rect", { x: bx[2] + 162, y: 192, width: 22, height: 16, rx: 3, fill: C.dim }, g);
    TX(g, bx[2] + 100, 232, "t - dt", { "font-size": 12, fill: C.sub });
    TX(g, bx[2] + 162, 232, "t", { "font-size": 12, fill: C.sub });
    for (var i = 0; i < 3; i++) TX(g, bx[i], 265, icons[i].lab, { "font-size": 13, fill: C.ink, "font-weight": 700 });
    var vals = [["Base", 40], ["Front", 35], ["FR", 37], ["FL", 37], ["Back", 27], ["BL", 37], ["BR", 37.5]];
    var X0 = 640, BW = 34, GAP = 42;
    TX(g, 560, 175, "mAP with one camera lost", { "font-size": 12, fill: C.sub });
    S("line", { x1: X0 - 10, y1: 380, x2: X0 + 300, y2: 380, stroke: C.line, "stroke-width": 2 }, g);
    var bars = [];
    for (i = 0; i < vals.length; i++) {
      var h = (vals[i][1] - 20) * 9.5;
      bars.push({ el: S("rect", { x: X0 + i * GAP, y: 380 - h, width: BW, height: h, fill: vals[i][0] === "Back" ? C.red : C.teal, opacity: 0.75 }, g), h: h });
      TX(g, X0 + i * GAP - 2, 398, vals[i][0], { "font-size": 11, fill: C.sub });
    }
    var note = TX(g, 60, 310, "Back camera (120 deg FOV) lost: -13.19 mAP;", { "font-size": 14, fill: C.ink });
    var note2 = TX(g, 60, 332, "one 0.083 s exposure delay: -3.19 mAP.", { "font-size": 14, fill: C.ink });
    chip(g, 40, 424, 880, 40, "REDUNDANCY AND FRESH PIXELS MATTER MORE THAN PERFECT CALIBRATION.", C.red);
    return { update: function (tt) {
      var grow = ease(clamp(tt / 0.5, 0, 1));
      for (var b = 0; b < bars.length; b++) {
        bars[b].el.setAttribute("height", bars[b].h * grow);
        bars[b].el.setAttribute("y", 380 - bars[b].h * grow);
      }
      rot.setAttribute("opacity", 0.4 + 0.6 * Math.abs(Math.sin(tt * Math.PI * 2)));
      cross.setAttribute("opacity", Math.floor(tt * 4) % 2 === 0 ? 1 : 0.25);
    } };
  });

  step("Payoff", "one framework, three benchmarks", function (g) {
    head(g, "nuScenes val NDS: temporal alignment closes the gap");
    var X = function (v) { return 200 + (v - 40) * 44; };
    var rows = [
      ["DETR3D", 43.4, C.dim], ["PETR", 44.2, C.dim], ["BEVDet4D", 51.5, C.blue],
      ["BEVFormer", 51.7, C.blue], ["PETRv2 (R50)", 49.4, C.teal], ["PETRv2 (R101)", 52.4, C.teal]
    ];
    var bars = [];
    for (var i = 0; i < rows.length; i++) {
      var y = 170 + i * 34;
      TX(g, 60, y + 16, rows[i][0], { "font-size": 13, fill: C.ink });
      var w = (rows[i][1] - 40) * 44;
      bars.push({ el: S("rect", { x: 200, y: y, width: w, height: 22, rx: 4, fill: rows[i][2], opacity: 0.8 }, g), w: w });
      var lab = TX(g, 200 + w + 8, y + 16, rows[i][1].toFixed(1), { "font-size": 13, fill: rows[i][2], "font-weight": 700 });
      bars[i].lab = lab;
    }
    S("line", { x1: 200, y1: 160, x2: 200, y2: 380, stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 196, 398, "40", { "font-size": 11, fill: C.sub });
    TX(g, 838, 398, "55", { "font-size": 11, fill: C.sub });
    var ave = TX(g, 560, 205, "mAVE: PETR 0.865 -> 0.377 m/s", { "font-size": 14, fill: C.orange, "font-weight": 700 });
    var seg = TX(g, 560, 388, "BEV Drive IoU 0.833 (best)", { "font-size": 13, fill: C.sub });
    var lane = TX(g, 560, 408, "OpenLane F-score 57.8 (best)", { "font-size": 13, fill: C.sub });
    chip(g, 40, 424, 880, 40, "POSE-ALIGNED COORDINATES + FPE + TASK QUERIES = ONE STRONG BASELINE FOR 3D PERCEPTION.", C.teal);
    return { update: function (tt) {
      var grow = ease(clamp(tt / 0.6, 0, 1));
      for (var b = 0; b < bars.length; b++) {
        bars[b].el.setAttribute("width", bars[b].w * grow);
        bars[b].lab.setAttribute("opacity", grow);
      }
      var p2 = clamp((tt - 0.6) / 0.4, 0, 1);
      seg.setAttribute("opacity", p2);
      lane.setAttribute("opacity", p2);
      ave.setAttribute("opacity", 0.5 + 0.5 * Math.abs(Math.sin(tt * Math.PI * 2)));
    } };
  });

function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "PETRv2: A Unified Framework for 3D Perception from Multi-Camera Images", { "font-size": 16, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Pose-aligned 3D coordinates, future-prompted embedding, and task-specific queries.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();

