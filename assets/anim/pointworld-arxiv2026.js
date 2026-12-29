(function () {
"use strict";
var SVGNS = "http://www.w3.org/2000/svg";
function S(tag, attrs, parent) {
  var e = document.createElementNS(SVGNS, tag);
  if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function TX(parent, x, y, str, attrs) {
  var a = { x: x, y: y };
  if (attrs) for (var k in attrs) a[k] = attrs[k];
  var t = S("text", a, parent);
  t.textContent = str;
  return t;
}
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function ramp(t, off, sp) { return ease((t - off) * sp); }
var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
  line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
  blue: "#5aa7f0", violet: "#c084fc" };
var DUR = 2600, HOLD = 500;
var STEPS = [];
function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
function mkArrow(g, x0, y0, x1, y1, col) {
  return S("line", { x1: x0, y1: y0, x2: x1, y2: y1, stroke: col || C.teal,
    "stroke-width": 2.4, "marker-end": "url(#" + (col === C.orange ? "tfArrowO" : "tfArrow") + ")" }, g);
}

/* Scene 1: the point-flow idea */
step("Point flow: forecast every 3D point", "Each point gets a 3D displacement forecast; one forward pass covers a full second.", function (g) {
  TX(g, 40, 54, "PointWorld forecasts scene motion as 3D point flow", { "font-size": 27, "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Input: calibrated point cloud from one RGB-D image + robot action commands", { "font-size": 17, fill: C.sub });
  var inBox = S("g", { opacity: 0 }, g);
  S("rect", { x: 45, y: 130, width: 200, height: 130, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, inBox);
  TX(inBox, 145, 158, "RGB-D frame", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  for (var i = 0; i < 5; i++) S("line", { x1: 60, y1: 175 + i * 16, x2: 230, y2: 175 + i * 16, stroke: C.line, "stroke-width": 1 }, inBox);
  var pts0 = S("g", { opacity: 0 }, g);
  TX(pts0, 435, 128, "scene points  P(t)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
  var grid = [];
  for (var r = 0; r < 7; r++) for (var c = 0; c < 8; c++) {
    var x = 320 + c * 32, y = 150 + r * 32;
    var mover = (r === 3 || r === 4) && c >= 3 && c <= 5;
    grid.push(S("circle", { cx: x, cy: y, r: mover ? 5 : 3.5,
      fill: mover ? C.orange : C.dim, opacity: 0 }, pts0));
  }
  var ar1 = S("g", { opacity: 0 }, g);
  mkArrow(ar1, 250, 195, 315, 195, C.blue);
  var ar2 = S("g", { opacity: 0 }, g);
  TX(ar2, 610, 128, "predicted  P(t+1s)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
  var movers = S("g", { opacity: 0 }, g);
  var flowArrows = [];
  var spots = [[416, 246], [448, 246], [480, 246], [416, 278], [448, 278], [480, 278]];
  for (var k = 0; k < spots.length; k++) {
    var a = S("g", {}, movers);
    mkArrow(a, spots[k][0], spots[k][1], spots[k][0] + 70, spots[k][1] - 40, C.orange);
    flowArrows.push(a);
  }
  var note = S("g", { opacity: 0 }, g);
  S("rect", { x: 45, y: 390, width: 870, height: 74, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, note);
  TX(note, 65, 420, "F = P(t+1s) − P(t)  per point · one shared MLP head predicts a whole 10-step chunk at once", { "font-size": 16, fill: C.ink });
  TX(note, 65, 448, "Pure geometry → the same model trains on Franka (DROID) and humanoids (BEHAVIOR-1K) data", { "font-size": 14, fill: C.sub });
  var dots = grid.filter(function (_, idx) { return idx % 7 === 3; });
  return { update: function (t) {
    inBox.setAttribute("opacity", ramp(t, 0.0, 2.2));
    pts0.setAttribute("opacity", ramp(t, 0.15, 2.0));
    for (var j = 0; j < grid.length; j++) grid[j].setAttribute("opacity", ramp(t, 0.15 + (j % 9) * 0.02, 2.4));
    ar1.setAttribute("opacity", ramp(t, 0.35, 2.0));
    ar2.setAttribute("opacity", ramp(t, 0.5, 2.0));
    movers.setAttribute("opacity", ramp(t, 0.6, 1.8));
    note.setAttribute("opacity", ramp(t, 0.75, 2.0));
  } };
});

/* Scene 2: embodiment-agnostic pipeline */
step("One coordinate frame for scene and actions", "URDF turns joint commands into gripper point flows; scene pixels lift to 3D via camera rays.", function (g) {
  TX(g, 40, 54, "Scene points + robot flows share one frame", { "font-size": 27, "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Joint-space actions become 3D flows on the robot's own surface points (URDF + forward kinematics)", { "font-size": 17, fill: C.sub });
  var sceneG = S("g", { opacity: 0 }, g);
  S("rect", { x: 45, y: 120, width: 250, height: 100, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, sceneG);
  TX(sceneG, 170, 148, "scene points", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
  TX(sceneG, 170, 172, "camera rays lift pixels → 3D", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
  TX(sceneG, 170, 196, "frozen DINOv3 image features", { "font-size": 12.5, fill: C.blue, "text-anchor": "middle" });
  var robG = S("g", { opacity: 0 }, g);
  S("rect", { x: 45, y: 250, width: 250, height: 118, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, robG);
  TX(robG, 170, 278, "robot points", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
  TX(robG, 170, 302, "URDF + forward kinematics", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
  TX(robG, 170, 322, "action = point flow on gripper", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
  TX(robG, 170, 346, "only ~100s of gripper points", { "font-size": 12.5, fill: C.orange, "text-anchor": "middle" });
  var catG = S("g", { opacity: 0 }, g);
  S("rect", { x: 380, y: 185, width: 180, height: 90, rx: 8, fill: "none", stroke: C.violet, "stroke-width": 1.5 }, catG);
  TX(catG, 470, 216, "concatenate", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
  TX(catG, 470, 240, "one point cloud", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
  TX(catG, 470, 260, "+ temporal embeddings", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
  var bbG = S("g", { opacity: 0 }, g);
  S("rect", { x: 640, y: 120, width: 200, height: 100, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, bbG);
  TX(bbG, 740, 152, "PTv3 backbone", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
  TX(bbG, 740, 178, "PointTransformerV3", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
  TX(bbG, 740, 200, "50M → 1B parameters", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
  var headG = S("g", { opacity: 0 }, g);
  S("rect", { x: 640, y: 260, width: 200, height: 108, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, headG);
  TX(headG, 740, 292, "shared MLP head", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
  TX(headG, 740, 316, "displacement per point", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
  TX(headG, 740, 336, "× 10 steps in ONE pass", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
  TX(headG, 740, 356, "no autoregressive rollout", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
  var ag = S("g", { opacity: 0 }, g);
  mkArrow(ag, 300, 170, 375, 215, C.blue);
  mkArrow(ag, 300, 309, 375, 245, C.orange);
  mkArrow(ag, 565, 225, 635, 175, C.violet);
  mkArrow(ag, 740, 225, 740, 255, C.teal);
  var note = S("g", { opacity: 0 }, g);
  TX(note, 45, 420, "DROID: 60%+ of ~200 h teleop recovered via FoundationStereo + VGGT-refined poses + CoTracker3", { "font-size": 14, fill: C.sub });
  TX(note, 45, 448, "BEHAVIOR-1K: ~1100 h simulated bimanual / whole-body / mobile manipulation with ground-truth flows", { "font-size": 14, fill: C.sub });
  return { update: function (t) {
    sceneG.setAttribute("opacity", ramp(t, 0.0, 2.2));
    robG.setAttribute("opacity", ramp(t, 0.15, 2.2));
    ag.setAttribute("opacity", ramp(t, 0.3, 2.0));
    catG.setAttribute("opacity", ramp(t, 0.45, 2.0));
    bbG.setAttribute("opacity", ramp(t, 0.6, 2.0));
    headG.setAttribute("opacity", ramp(t, 0.72, 2.0));
    note.setAttribute("opacity", ramp(t, 0.82, 2.2));
  } };
});
/* Scene 3: movement weighting + uncertainty */
step("Loss focused on the 1–5% that move", "Sigmoid gate weights movers; aleatoric log-variance softens unreliable stereo/tracking labels.", function (g) {
  TX(g, 40, 54, "Reweighting a sea of static background", { "font-size": 27, "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Plain regression is dominated by near-zero displacements; weights must point at real motion", { "font-size": 17, fill: C.sub });
  var ax = S("g", { opacity: 0 }, g);
  S("rect", { x: 45, y: 120, width: 420, height: 240, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, ax);
  TX(ax, 55, 148, "one timestep · weight per point", { "font-size": 13.5, fill: C.sub });
  var bars = [];
  for (var i = 0; i < 40; i++) {
    var mover = (i === 12 || i === 13 || i === 27);
    var noisy = (i === 8);
    var w = mover ? 0.55 + (i % 3) * 0.1 : (noisy ? 0.05 : 0.03);
    bars.push({ el: S("rect", { x: 60 + i * 10, y: 340, width: 7, height: 0,
      fill: mover ? C.orange : (noisy ? C.red : C.dim), opacity: 0 }, ax), w: w, noisy: noisy, mover: mover });
  }
  var gate = S("g", { opacity: 0 }, g);
  S("rect", { x: 500, y: 120, width: 415, height: 110, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, gate);
  TX(gate, 515, 148, "movement gate", { "font-size": 14, fill: C.teal, "font-weight": 700 });
  TX(gate, 515, 176, "m = σ( κ (δ − τ) )   from ground-truth displacement δ", { "font-size": 15, fill: C.ink });
  TX(gate, 515, 202, "κ = sharpness, τ = threshold;  w = m / Σ m  (sum to 1 per step)", { "font-size": 13.5, fill: C.sub });
  TX(gate, 515, 222, "gradients concentrate on movers, scale stays comparable", { "font-size": 12.5, fill: C.dim });
  var unc = S("g", { opacity: 0 }, g);
  S("rect", { x: 500, y: 250, width: 415, height: 110, rx: 8, fill: "none", stroke: C.violet, "stroke-width": 1.5 }, unc);
  TX(unc, 515, 278, "aleatoric uncertainty", { "font-size": 14, fill: C.violet, "font-weight": 700 });
  TX(unc, 515, 306, "L = ½ Σ w ( ρ(residual) · e^(−s) + s )", { "font-size": 15, fill: C.ink });
  TX(unc, 515, 332, "model also predicts log-variance s per point & step", { "font-size": 13.5, fill: C.sub });
  TX(unc, 515, 352, "noisy labels (red) are softly down-weighted, not memorized", { "font-size": 12.5, fill: C.dim });
  var note = S("g", { opacity: 0 }, g);
  TX(note, 45, 415, "Huber ρ on the 3D residual keeps outliers bounded; occluded points are excluded upstream.", { "font-size": 14.5, fill: C.sub });
  TX(note, 45, 443, "The same objective on a held-out split later filters evaluation flows by confidence.", { "font-size": 14.5, fill: C.sub });
  return { update: function (t) {
    ax.setAttribute("opacity", ramp(t, 0.0, 2.2));
    for (var j = 0; j < bars.length; j++) {
      var b = bars[j];
      b.el.setAttribute("opacity", ramp(t, 0.05 + j * 0.008, 2.4));
      b.el.setAttribute("height", 200 * b.w * ramp(t, 0.05 + j * 0.008, 2.4));
      b.el.setAttribute("y", 340 - 200 * b.w * ramp(t, 0.05 + j * 0.008, 2.4));
    }
    gate.setAttribute("opacity", ramp(t, 0.45, 2.0));
    unc.setAttribute("opacity", ramp(t, 0.62, 2.0));
    note.setAttribute("opacity", ramp(t, 0.78, 2.2));
  } };
});

/* Scene 4: backbone scaling (Table 1) */
step("Backbone scaling pays log-linearly", "PTv3-1B: 957× GBND parameters cuts mover error 0.0390 → 0.0312 m at 124 ms latency.", function (g) {
  TX(g, 40, 54, "Table 1 · swapping the backbone, one axis at a time", { "font-size": 27, "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "l2 error over 1-second horizons, ~40k trajectories × 10k points; lower is better", { "font-size": 17, fill: C.sub });
  var rows = [
    ["GBND", 1.0, 0.0390, "13.5 ms"],
    ["PointNet++", 1.07, 0.0368, "327 ms"],
    ["Transformer", 41.1, 0.0339, "30.4 ms"],
    ["PTv3-50M", 49.1, 0.0331, "59.6 ms"],
    ["PTv3-132M", 127.2, 0.0324, "69.6 ms"],
    ["PTv3-411M", 398.7, 0.0315, "102 ms"],
    ["PTv3-1B", 957.7, 0.0312, "124 ms"]
  ];
  var bars = [];
  for (var i = 0; i < rows.length; i++) {
    var y = 130 + i * 42;
    var lab = S("g", { opacity: 0 }, g);
    TX(lab, 45, y + 15, rows[i][0], { "font-size": 15, fill: i >= 3 ? C.teal : C.sub, "font-weight": i === 6 ? 800 : 400 });
    var wpx = 40 + 300 * Math.log(rows[i][1]) / Math.log(957.7);
    var el = S("rect", { x: 200, y: y, width: 0, height: 22, rx: 4,
      fill: i === 6 ? C.teal : (i >= 3 ? "#1d7a63" : C.line) }, g);
    var val = TX(g, 0, y + 15, "", { "font-size": 13.5, fill: C.sub });
    bars.push({ el: el, lab: lab, val: val, w: wpx, row: rows[i], y: y });
  }
  var note = S("g", { opacity: 0 }, g);
  TX(note, 585, 145, "mover l2 ↓", { "font-size": 14, fill: C.orange, "font-weight": 700 });
  TX(note, 585, 445, "static l2 falls too: 0.0066 → 0.0056 m", { "font-size": 13, fill: C.dim });
  return { update: function (t) {
    for (var j = 0; j < bars.length; j++) {
      var b = bars[j], p = ramp(t, 0.05 + j * 0.09, 2.2);
      b.lab.setAttribute("opacity", p);
      b.el.setAttribute("width", b.w * p);
      if (p > 0.5) {
        b.val.setAttribute("x", 205 + b.w);
        b.val.textContent = b.row[1].toFixed(1).replace(/\.0$/, "") + "×  ·  l2 " + b.row[2].toFixed(4) + "  ·  " + b.row[3];
        b.val.setAttribute("opacity", 1);
      } else b.val.setAttribute("opacity", 0);
    }
    note.setAttribute("opacity", ramp(t, 0.75, 2.2));
  } };
});

/* Scene 5: zero-shot MPC in the wild (headline) */
step("Zero-shot MPC: 20–90% success, no policy net", "Franka + RealSense, one RGB-D image; sample actions, roll the world model 30 steps, pick the best.", function (g) {
  TX(g, 40, 54, "One checkpoint, eight unseen real tasks", { "font-size": 27, "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Success rate with zero finetuning · MPC loop at 0.1 s per forward pass", { "font-size": 17, fill: C.sub });
  var tasks = [["Drawer", 90], ["Scarf", 80], ["Tissue box", 70], ["Duster", 60],
               ["Broom", 60], ["Pillow", 40], ["Microwave", 30], ["Book", 20]];
  var bars = [];
  for (var i = 0; i < tasks.length; i++) {
    var x = 70 + i * 108;
    var h = 280 * tasks[i][1] / 100;
    var el = S("rect", { x: x, y: 430, width: 64, height: 0, rx: 5,
      fill: tasks[i][1] >= 60 ? C.teal : (tasks[i][1] >= 40 ? C.blue : C.orange) }, g);
    var val = TX(g, x + 32, 0, tasks[i][1] + "%", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    var lab = TX(g, x + 32, 452, tasks[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    bars.push({ el: el, val: val, lab: lab, h: h, x: x });
  }
  S("line", { x1: 50, y1: 430, x2: 920, y2: 430, stroke: C.line, "stroke-width": 1.5 }, g);
  var note = S("g", { opacity: 0 }, g);
  TX(note, 585, 130, "rigid push · deformable", { "font-size": 13.5, fill: C.dim });
  TX(note, 585, 152, "cloth · articulated drawer", { "font-size": 13.5, fill: C.dim });
  TX(note, 585, 174, "tool use · whole scenes", { "font-size": 13.5, fill: C.dim });
  return { update: function (t) {
    for (var j = 0; j < bars.length; j++) {
      var b = bars[j], p = ramp(t, 0.05 + j * 0.08, 2.2);
      b.el.setAttribute("height", b.h * p);
      b.el.setAttribute("y", 430 - b.h * p);
      b.val.setAttribute("y", 424 - b.h * p);
      b.val.setAttribute("opacity", p);
      b.lab.setAttribute("opacity", ramp(t, 0.1 + j * 0.08, 2.2));
    }
    note.setAttribute("opacity", ramp(t, 0.7, 2.2));
  } };
});

function mount(el) {
  if (el._pwaDestroy) el._pwaDestroy();
  el.innerHTML = "";
  var svg = document.createElementNS(SVGNS, "svg");
  svg.setAttribute("viewBox", "0 0 960 540");
  svg.setAttribute("width", "100%");
  svg.style.display = "block";
  el.appendChild(svg);
  S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
  var defs = S("defs", {}, svg);
  function mkMarker(id, col) {
    var mk = S("marker", { id: id, viewBox: "0 0 10 10", refX: 9, refY: 5,
      markerWidth: 6.5, markerHeight: 6.5, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0,0 L10,5 L0,10 z", fill: col }, mk);
  }
  mkMarker("tfArrow", C.teal);
  mkMarker("tfArrowO", C.orange);
  S("line", { x1: 0, y1: 496, x2: 960, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
  var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
  var scenes = STEPS.map(function (st) {
    var sc = S("g", { display: "none" }, svg);
    var api = st.build(sc);
    return { g: sc, st: st, api: api };
  });
  var idx = 0, t = 1, playing = false, raf = 0, holdUntil = 0, lastTs = 0;
  var mStep = /[?&]step=(\d+)/.exec(location.search);
  if (mStep) idx = clamp(parseInt(mStep[1], 10) || 0, 0, STEPS.length - 1);
  var reduce = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  if (mStep || reduce) { t = 1; playing = false; } else { t = 0; playing = true; }
  var ctrl = document.createElement("div");
  ctrl.style.cssText = "display:flex;align-items:center;gap:8px;margin-top:8px;font:14px system-ui,sans-serif;color:#9aa8b6;";
  el.appendChild(ctrl);
  function btn(label, fn) {
    var b = document.createElement("button");
    b.textContent = label;
    b.style.cssText = "background:#1b2430;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:4px 12px;cursor:pointer;font:13px system-ui,sans-serif;";
    b.onclick = fn;
    ctrl.appendChild(b);
    return b;
  }
  var playTx = btn("Play", function () {
    playing = !playing;
    playTx.textContent = playing ? "Pause" : "Play";
    if (playing && t >= 1) { t = 0; scenes[idx].api.update(0); }
    lastTs = 0;
  });
  btn("Prev", function () { show((idx + STEPS.length - 1) % STEPS.length); });
  btn("Next", function () { show((idx + 1) % STEPS.length); });
  var capTx = document.createElement("span");
  capTx.style.cssText = "margin-left:8px;flex:1;";
  ctrl.appendChild(capTx);
  var indTx = document.createElement("span");
  indTx.style.cssText = "color:#66737f;";
  ctrl.appendChild(indTx);
  function show(i) {
    idx = i; t = 1;
    scenes.forEach(function (sc, k) { sc.g.setAttribute("display", k === i ? "" : "none"); });
    footerTx.textContent = scenes[i].st.footer;
    capTx.textContent = scenes[i].st.caption;
    indTx.textContent = "Scene " + (i + 1) + " / " + STEPS.length;
    scenes[i].api.update(1);
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    var dt = lastTs ? ts - lastTs : 0;
    lastTs = ts;
    if (!playing) return;
    if (t < 1) {
      t = clamp(t + dt / DUR, 0, 1);
      scenes[idx].api.update(t);
    } else if (ts >= holdUntil) {
      holdUntil = ts + HOLD;
      show((idx + 1) % STEPS.length);
      t = 0;
      scenes[idx].api.update(0);
    }
  }
  show(idx);
  if (playing) { t = 0; scenes[idx].api.update(0); }
  raf = requestAnimationFrame(frame);
  el._pwaDestroy = function () { cancelAnimationFrame(raf); };
}

window.PaperAnim = { mount: mount };
})();
