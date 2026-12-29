(function () {
"use strict";
var NS = "http://www.w3.org/2000/svg";
function S(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function TX(parent, x, y, str, attrs) { var a = attrs || {}; a.x = x; a.y = y; var e = S("text", a, parent); e.textContent = str; return e; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function ramp(t, a, sp) { return ease((t - a) * sp); }
var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", violet: "#c084fc" };
function mkArrow(g, x0, y0, x1, y1, col) {
  return S("line", { x1: x0, y1: y0, x2: x1, y2: y1, stroke: col || C.teal, "stroke-width": 2.5, "marker-end": "url(#" + (col === C.orange ? "tfArrowO" : "tfArrow") + ")" }, g);
}
var DUR = 2600, HOLD = 500;
var STEPS = [];
function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }


// ---------- Scene 1: the ill-posed problem ----------
step("One video, noisy priors", "Shape of Motion (ICCV 2025): 4D reconstruction from a single video", function (g) {
  var rnd = function (i) { var x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
  TX(g, 480, 80, "Where is every point in 3D, over time?", { "font-size": 19, fill: C.ink });
  var frames = [];
  for (var i = 0; i < 4; i++) {
    var fg = S("g", {}, g);
    S("rect", { x: 60 + i * 82, y: 150, width: 70, height: 44, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, fg);
    S("circle", { cx: 82 + i * 82, cy: 166, r: 4, fill: C.teal, opacity: 0.7 }, fg);
    frames.push(fg);
  }
  TX(g, 60, 222, "RGB frames", { "font-size": 15, fill: C.sub });
  var cam = S("g", {}, g);
  S("rect", { x: 70, y: 280, width: 34, height: 24, rx: 3, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, cam);
  S("circle", { cx: 112, cy: 292, r: 8, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, cam);
  TX(g, 132, 297, "poses + intrinsics (MegaSaM)", { "font-size": 13, fill: C.dim });
  mkArrow(g, 390, 190, 480, 240, C.dim);
  var dots = [];
  for (var k = 0; k < 130; k++) {
    var bx = 510 + rnd(k) * 370, by = 130 + rnd(k + 500) * 270;
    var col = [C.teal, C.red, C.orange][k % 3];
    var c = S("circle", { cx: bx, cy: by, r: 2.4, fill: col, opacity: 0.75 }, g);
    dots.push({ c: c, bx: bx, by: by, ph: rnd(k + 900) * 6.283 });
  }
  TX(g, 500, 442, "Depth Anything: relative depth, unknown scale", { "font-size": 14, fill: C.sub });
  TX(g, 500, 466, "TAPIR 2D tracks: long-range but drifting", { "font-size": 14, fill: C.sub });
  return {
    update: function (t) {
      for (var i = 0; i < frames.length; i++) {
        frames[i].setAttribute("opacity", ramp(t, 0.04 + i * 0.09, 4));
      }
      for (var k = 0; k < dots.length; k++) {
        var d = dots[k];
        d.c.setAttribute("cx", d.bx + 3.5 * Math.sin(t * 9 + d.ph));
        d.c.setAttribute("cy", d.by + 3.5 * Math.cos(t * 8 + d.ph));
        d.c.setAttribute("opacity", 0.75 * ramp(t, 0.15, 3));
      }
    }
  };
});

// ---------- Scene 2: shared SE(3) motion bases ----------
step("Ten shared motion bases", "B = 10 SE(3) bases; each Gaussian's path blends them with weights w", function (g) {
  var hub = { x: 150, y: 190 };
  var blades = S("g", {}, g);
  for (var b = 0; b < 4; b++) {
    S("rect", { x: hub.x - 3, y: hub.y - 58, width: 6, height: 54, fill: C.teal, transform: "rotate(" + b * 90 + " " + hub.x + " " + hub.y + ")" }, blades);
  }
  S("circle", { cx: hub.x, cy: hub.y, r: 7, fill: C.teal }, g);
  var ball = S("circle", { cx: 285, cy: 150, r: 9, fill: C.orange }, g);
  S("path", { d: "M285 150 L285 345", stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "3 5", fill: "none" }, g);
  TX(g, 100, 300, "rotating part", { "font-size": 14, fill: C.sub });
  TX(g, 250, 372, "falling part", { "font-size": 14, fill: C.sub });
  TX(g, 430, 100, "Each Gaussian = blend of the 10 bases", { "font-size": 17, fill: C.ink });
  for (var i = 0; i < 10; i++) {
    var cx = 430 + (i % 5) * 50, cy = 130 + Math.floor(i / 5) * 50;
    var hi = i < 2;
    S("rect", { x: cx, y: cy, width: 42, height: 42, rx: 6, fill: "#141b23", stroke: hi ? C.teal : C.line, "stroke-width": 1.4 }, g);
    TX(g, cx + 21, cy + 26, "B" + (i + 1), { "font-size": 13, fill: hi ? C.teal : C.dim, "text-anchor": "middle" });
  }
  mkArrow(g, 205, 230, 420, 310, C.dim);
  mkArrow(g, 300, 330, 420, 380, C.dim);
  var w1a = S("rect", { x: 430, y: 320, width: 0, height: 16, fill: C.teal }, g);
  var w1b = S("rect", { x: 646, y: 320, width: 0, height: 16, fill: C.orange }, g);
  var w2a = S("rect", { x: 430, y: 390, width: 0, height: 16, fill: C.orange }, g);
  var w2b = S("rect", { x: 646, y: 390, width: 0, height: 16, fill: C.teal }, g);
  TX(g, 430, 310, "windmill: w = (0.9, 0.1, ...)", { "font-size": 14, fill: C.sub });
  TX(g, 430, 380, "ball: w = (0.1, 0.9, ...)", { "font-size": 14, fill: C.sub });
  TX(g, 430, 448, "similar motion -> similar weights: a soft rigid-group split", { "font-size": 14, fill: C.dim });
  return {
    update: function (t) {
      blades.setAttribute("transform", "rotate(" + 540 * ease(t) + " " + hub.x + " " + hub.y + ")");
      ball.setAttribute("cy", 150 + 195 * ease(clamp(t * 1.15, 0, 1)));
      var p = ease(clamp((t - 0.35) * 2, 0, 1));
      w1a.setAttribute("width", 216 * p); w1b.setAttribute("width", 24 * p);
      w2a.setAttribute("width", 216 * p); w2b.setAttribute("width", 24 * p);
    }
  };
});

// ---------- Scene 3: trajectory rasterization ----------
step("Tracking is just rendering", "Alpha-composite world positions at time t': one 3D track per pixel (Eqs. 5-6)", function (g) {
  for (var i = 0; i < 4; i++) {
    var cx = 150 + i * 220;
    S("rect", { x: cx - 26, y: 70, width: 52, height: 34, rx: 4, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g);
    TX(g, cx, 126, "t" + (i + 1), { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  }
  function mkPts(kind) {
    var pts = [];
    for (var x = 120; x <= 840; x += 12) {
      var u = (x - 120) / 720, y;
      if (kind === 0) y = 300 - 95 * Math.abs(Math.sin(u * 3.2));
      else if (kind === 1) y = 210 + u * 190;
      else y = 448;
      pts.push(x + "," + y);
    }
    return pts;
  }
  var cols = [C.teal, C.orange, C.blue];
  var polys = [], names = ["rotor tip: circular path", "ball: falling path", "static point: flat path"];
  for (var k = 0; k < 3; k++) {
    var pl = S("polyline", { points: mkPts(k).slice(0, 2).join(" "), fill: "none", stroke: cols[k], "stroke-width": 2.5, opacity: 0.9 }, g);
    polys.push({ el: pl, pts: mkPts(k), i: k });
  }
  TX(g, 120, 474, "each colored curve is one Gaussian's world-frame 3D track", { "font-size": 14, fill: C.sub });
  return {
    update: function (t) {
      for (var k = 0; k < polys.length; k++) {
        var o = polys[k];
        var n = Math.max(2, Math.floor(o.pts.length * ease(clamp((t - 0.1 - o.i * 0.12) * 1.6, 0, 1))));
        o.el.setAttribute("points", o.pts.slice(0, n).join(" "));
      }
    }
  };
});

// ---------- Scene 4: fusing noisy priors ----------
step("Fusing noisy priors", "Four losses jointly average depth, 2D tracks and poses into one scene", function (g) {
  TX(g, 90, 100, "noisy priors", { "font-size": 16, fill: C.sub });
  TX(g, 590, 100, "one consistent scene", { "font-size": 16, fill: C.ink });
  var noise = [];
  var cols = [C.red, C.orange, C.blue];
  for (var k = 0; k < 3; k++) {
    var pl = S("polyline", { points: "", fill: "none", stroke: cols[k], "stroke-width": 1.8, opacity: 0.8 }, g);
    noise.push({ el: pl, k: k });
  }
  mkArrow(g, 450, 230, 540, 230, C.dim);
  var smoothPts = [];
  for (var x = 570; x <= 880; x += 10) {
    smoothPts.push(x + "," + (230 - 70 * Math.sin((x - 570) / 310 * Math.PI)));
  }
  var smooth = S("polyline", { points: "", fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
  var chips = ["L_recon", "L_2d tracks", "L_track-depth", "L_rigidity"];
  var chipEls = [];
  for (var i = 0; i < 4; i++) {
    var x0 = 60 + i * 225;
    var rect = S("rect", { x: x0, y: 400, width: 200, height: 40, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, g);
    TX(g, x0 + 100, 425, chips[i], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    chipEls.push({ r: rect, i: i });
  }
  TX(g, 60, 480, "Eq. 7 + Eq. 8 + Eq. 9 + Eq. 10", { "font-size": 14, fill: C.dim });
  return {
    update: function (t) {
      var amp = 16 * (1 - ease(clamp(t * 1.3, 0, 1))) + 1.5;
      for (var k = 0; k < noise.length; k++) {
        var pts = [];
        for (var x = 80; x <= 420; x += 10) {
          var y = 230 - 70 * Math.sin((x - 570) / 310 * Math.PI) + amp * Math.sin(x * 0.55 + k * 2.1 + t * 10);
          pts.push(x + "," + y);
        }
        noise[k].el.setAttribute("points", pts.join(" "));
        noise[k].el.setAttribute("opacity", 0.8 * (1 - 0.55 * ease(clamp(t * 1.2, 0, 1))));
      }
      var n = Math.max(2, Math.floor(smoothPts.length * ease(clamp((t - 0.15) * 1.5, 0, 1))));
      smooth.setAttribute("points", smoothPts.slice(0, n).join(" "));
      for (var i = 0; i < chipEls.length; i++) {
        var on = ramp(t, 0.2 + i * 0.14, 5);
        chipEls[i].r.setAttribute("stroke", on > 0.5 ? C.teal : C.line);
      }
    }
  };
});

// ---------- Scene 5: headline result ----------
step("Headline: best of both worlds", "iPhone dataset (Table 1): 3D tracking EPE in meters, lower is better", function (g) {
  TX(g, 80, 90, "3D tracking error (EPE, meters)", { "font-size": 18, fill: C.ink });
  var rows = [
    { n: "HyperNeRF", v: 0.182 },
    { n: "Deformable-3D-GS", v: 0.151 },
    { n: "TAPIR+DA", v: 0.114 },
    { n: "Ours", v: 0.082 }
  ];
  var bars = [];
  for (var i = 0; i < rows.length; i++) {
    var y = 140 + i * 62;
    TX(g, 330, y + 26, rows[i].n, { "font-size": 15, fill: C.sub, "text-anchor": "end" });
    var ours = i === 3;
    var r = S("rect", { x: 350, y: y, width: 0, height: 34, rx: 4, fill: ours ? C.teal : C.blue, opacity: ours ? 1 : 0.55 }, g);
    var lab = TX(g, 356, y + 24, "", { "font-size": 15, fill: ours ? C.teal : C.sub });
    bars.push({ r: r, lab: lab, v: rows[i].v, i: i, ours: ours });
  }
  TX(g, 80, 430, "Also wins 2D tracking: AJ 34.4 vs 27.8 (TAPIR+DA)", { "font-size": 15, fill: C.sub });
  TX(g, 80, 458, "and novel views: PSNR 16.72, best of all methods that track", { "font-size": 15, fill: C.sub });
  return {
    update: function (t) {
      for (var k = 0; k < bars.length; k++) {
        var b = bars[k];
        var p = ease(clamp((t - 0.08 - b.i * 0.13) * 1.8, 0, 1));
        b.r.setAttribute("width", (b.v / 0.2) * 500 * p);
        b.lab.setAttribute("x", 360 + (b.v / 0.2) * 500 * p);
        b.lab.textContent = b.v.toFixed(3);
        b.lab.setAttribute("opacity", p);
      }
    }
  };
});

function mount(el) {
  if (el._pwaDestroy) el._pwaDestroy();
  el.innerHTML = "";
  var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, el);
  S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
  var defs = S("defs", {}, svg);
  [["tfArrow", C.teal], ["tfArrowO", C.orange]].forEach(function (m) {
    var mk = S("marker", { id: m[0], viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: m[1] }, mk);
  });
  S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
  var footerTx = TX(svg, 40, 522, "", { "font-size": "16px", fill: C.dim });
  var scenes = STEPS.map(function (s) { var g = S("g", { display: "none" }, svg); return { g: g, api: s.build(g) }; });
  var idx = 0, t = 0, playing = true, last = 0, raf = 0, holdT = 0;
  var m = /[?&]step=(\d+)/.exec(location.search);
  if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
  var ctl = document.createElement("div");
  ctl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;font:14px system-ui;color:#9aa8b6";
  function btn(txt, fn) { var b = document.createElement("button"); b.textContent = txt; b.style.cssText = "background:#1b2430;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:4px 14px;cursor:pointer"; b.onclick = fn; ctl.appendChild(b); return b; }
  btn("Prev", function () { t = 0; holdT = 0; show(idx - 1); });
  var playBtn = btn("Play", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
  btn("Next", function () { t = 0; holdT = 0; show(idx + 1); });
  var capTx = document.createElement("span"); capTx.style.cssText = "margin-left:8px;flex:1";
  var indTx = document.createElement("span"); indTx.style.cssText = "color:#66737f";
  ctl.appendChild(capTx); ctl.appendChild(indTx);
  function show(i) {
    idx = clamp(i, 0, scenes.length - 1);
    scenes.forEach(function (sc, j) { sc.g.setAttribute("display", j === idx ? "inline" : "none"); });
    footerTx.textContent = STEPS[idx].footer;
    capTx.textContent = STEPS[idx].caption;
    indTx.textContent = "Scene " + (idx + 1) + " / " + scenes.length;
    scenes[idx].api.update(t);
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    var dt = last ? Math.min(ts - last, 100) : 16;
    last = ts;
    if (playing) {
      if (t < 1) t = Math.min(1, t + dt / DUR);
      else { holdT += dt; if (holdT > HOLD) { holdT = 0; t = 0; show(idx + 1 > scenes.length - 1 ? 0 : idx + 1); } }
      scenes[idx].api.update(t);
    }
  }
  show(idx);
  el.appendChild(ctl);
  raf = requestAnimationFrame(frame);
  el._pwaDestroy = function () { cancelAnimationFrame(raf); };
}
window.PaperAnim = { mount: mount };
})();