(function () {
"use strict";
var NS = "http://www.w3.org/2000/svg";
function S(tag, attrs, parent) {
  var e = document.createElementNS(NS, tag);
  if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function TX(parent, x, y, str, opts) {
  opts = opts || {};
  var t = S("text", { x: x, y: y, "font-size": opts.fs || 16,
    "font-weight": opts.w || 400, fill: opts.fill || "#eef3f8",
    "text-anchor": opts.anchor || "start", "font-family": "system-ui, sans-serif" }, parent);
  t.textContent = str;
  return t;
}
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
  line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
  blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23" };

var STEPS = [];
var root, svg, titleTx, subTx, footerTx, stepTx, playState = { playing: true, idx: 0 };
var DUR = 2600, HOLD = 500;

function fade(items, t) {
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    var p = clamp((t - it.at) / 0.18, 0, 1);
    for (var j = 0; j < it.els.length; j++) {
      var e = it.els[j];
      if (it.on) { it.on(e, p); }
      else { e.setAttribute("opacity", p); }
    }
  }
}
function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
function panel(g, x, y, w, h, label) {
  var r = S("rect", { x: x, y: y, width: w, height: h, rx: 10,
    fill: C.panel, stroke: C.line, "stroke-width": 1.5 }, g);
  if (label) TX(g, x + 12, y + 22, label, { fs: 13, w: 700, fill: C.sub });
  return r;
}
function box(g, x, y, w, h, stroke, dash) {
  var a = { x: x, y: y, width: w, height: h, rx: 4, fill: "none", stroke: stroke, "stroke-width": 2.5 };
  if (dash) a["stroke-dasharray"] = dash;
  return S("rect", a, g);
}
var defsRef = null;
function arrow(g, x1, y1, x2, y2, color) {
  var id = "arr" + Math.random().toString(36).slice(2, 7);
  var m = S("marker", { id: id, viewBox: "0 0 10 10", refX: 9, refY: 5,
    markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defsRef);
  S("path", { d: "M0,0 L10,5 L0,10 z", fill: color }, m);
  return S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color,
    "stroke-width": 2.5, "marker-end": "url(#" + id + ")" }, g);
}
// ---- Scene 1: occlusion kills low-score detections (Fig 2 story) ----
step("Scene 1 — Why thresholds hurt", "A person steps behind a pillar: detector scores slide 0.9 → 0.4 → 0.1. A hard 0.5 cut deletes the tracklet exactly when it is needed most.", function (g, t) {
  var frames = [0, 1, 2].map(function (i) {
    var x = 40 + i * 300;
    return { x: x, g: S("g", {}, g) };
  });
  frames.forEach(function (f, i) {
    S("rect", { x: f.x, y: 110, width: 280, height: 200, rx: 10, fill: C.panel, stroke: C.line, "stroke-width": 1.5 }, f.g);
    TX(f.g, f.x + 140, 100, "frame t" + (i + 1), { fs: 15, w: 700, fill: C.sub, anchor: "middle" });
  });
  // person box slides right across the three frames
  var px = [90, 190, 300];
  var person = [0, 1, 2].map(function (i) {
    var b = box(frames[i].g, px[i], 180, 70, 100, C.teal);
    return b;
  });
  // occluder pillar appears in frames 2 and 3, overlapping the person
  var pillars = [null,
    S("rect", { x: 220, y: 150, width: 40, height: 160, fill: "#3a4654", stroke: C.dim, rx: 4 }, frames[1].g),
    S("rect", { x: 320, y: 150, width: 40, height: 160, fill: "#3a4654", stroke: C.dim, rx: 4 }, frames[2].g)];
  var scores = ["score 0.9", "score 0.4", "score 0.1"];
  var scols = [C.teal, C.orange, C.red];
  var sTxs = scores.map(function (s, i) {
    return TX(frames[i].g, px[i] + 35, 330, s, { fs: 15, w: 700, fill: scols[i], anchor: "middle" });
  });
  var cut = TX(g, 60, 372, "Sort-style threshold 0.5:", { fs: 16, fill: C.sub });
  var keep = TX(g, 320, 372, "0.9 ✓ kept", { fs: 16, w: 700, fill: C.teal });
  var del1 = TX(g, 460, 372, "0.4 ✗ deleted", { fs: 16, w: 700, fill: C.red });
  var del2 = TX(g, 630, 372, "0.1 ✗ deleted", { fs: 16, w: 700, fill: C.red });
  var track = S("path", { d: "M125,230 L255,230", stroke: C.teal, "stroke-width": 3, fill: "none" }, g);
  var trackDead = S("path", { d: "M255,230 L365,230", stroke: C.red, "stroke-width": 3, fill: "none", "stroke-dasharray": "6 6" }, g);
  var trackLab = TX(g, 240, 268, "tracklet id #1", { fs: 14, fill: C.dim });
  var byte = TX(g, 760, 372, "BYTE keeps 0.4 & 0.1 → track lives", { fs: 16, w: 700, fill: C.orange });
  track.setAttribute("d", "M125,230 L255,230");
  fade([
    { at: 0.0, els: [frames[0].g] },
    { at: 0.12, els: [frames[1].g, pillars[1]] },
    { at: 0.24, els: [frames[2].g, pillars[2]] },
    { at: 0.36, els: sTxs },
    { at: 0.5, els: [cut, keep, del1, del2], on: function (e, p) { e.setAttribute("opacity", p); } },
    { at: 0.58, els: [track, trackLab], on: function (e, p) {
      if (e === track) e.setAttribute("d", "M125,230 L" + (125 + 130 * p) + ",230");
      else e.setAttribute("opacity", p);
    } },
    { at: 0.72, els: [trackDead], on: function (e, p) {
      e.setAttribute("d", "M255,230 L" + (255 + 110 * p) + ",230"); e.setAttribute("opacity", p);
    } },
    { at: 0.85, els: [byte] }
  ], t);
});

// ---- Scene 2: BYTE pipeline overview ----
step("Scene 2 — The BYTE pipeline", "One detector pass per frame; detections split into high (teal) and low (orange) score sets, each matched to tracks in its own association round.", function (g, t) {
  var det = S("g", {}, g);
  panel(det, 40, 180, 150, 90, null);
  TX(det, 115, 218, "Detector", { fs: 17, w: 700, anchor: "middle" });
  TX(det, 115, 242, "(YOLOX, one pass)", { fs: 12, fill: C.dim, anchor: "middle" });
  var split = S("g", {}, g);
  panel(split, 250, 130, 150, 80, null);
  TX(split, 325, 162, "High score", { fs: 15, w: 700, fill: C.teal, anchor: "middle" });
  TX(split, 325, 186, "detections ≥ 0.6", { fs: 12, fill: C.dim, anchor: "middle" });
  panel(split, 250, 240, 150, 80, null);
  TX(split, 385 - 60, 272, "Low score", { fs: 15, w: 700, fill: C.orange, anchor: "middle" });
  TX(split, 325, 296, "0.1 – 0.6", { fs: 12, fill: C.dim, anchor: "middle" });
  var a1 = S("g", {}, g);
  panel(a1, 460, 130, 170, 80, null);
  TX(a1, 545, 162, "1st association", { fs: 15, w: 700, anchor: "middle" });
  TX(a1, 545, 186, "IoU or Re-ID, gate 0.2", { fs: 12, fill: C.dim, anchor: "middle" });
  var a2 = S("g", {}, g);
  panel(a2, 460, 240, 170, 80, null);
  TX(a2, 545, 272, "2nd association", { fs: 15, w: 700, anchor: "middle" });
  TX(a2, 545, 296, "IoU only, leftovers", { fs: 12, fill: C.dim, anchor: "middle" });
  var kal = S("g", {}, g);
  panel(kal, 460, 350, 170, 60, null);
  TX(kal, 545, 376, "Kalman filter", { fs: 14, w: 700, anchor: "middle" });
  TX(kal, 545, 396, "predicts track boxes", { fs: 12, fill: C.dim, anchor: "middle" });
  var out = S("g", {}, g);
  panel(out, 700, 180, 180, 90, null);
  TX(out, 790, 216, "Tracks out", { fs: 16, w: 700, anchor: "middle" });
  TX(out, 790, 240, "~4 ms per frame", { fs: 12, fill: C.teal, anchor: "middle" });
  var e1 = arrow(g, 190, 205, 250, 175, C.teal);
  var e2 = arrow(g, 190, 245, 250, 275, C.orange);
  var e3 = arrow(g, 400, 170, 460, 170, C.teal);
  var e4 = arrow(g, 400, 280, 460, 280, C.orange);
  var e5 = arrow(g, 545, 210, 545, 240, C.dim);
  var e6 = arrow(g, 630, 220, 700, 215, C.ink);
  var e7 = arrow(g, 630, 290, 700, 235, C.ink);
  var e8 = arrow(g, 545, 350, 545, 320, C.purple);
  fade([
    { at: 0.0, els: [det] },
    { at: 0.15, els: [e1, e2] },
    { at: 0.3, els: [split] },
    { at: 0.45, els: [e3, e4, a1, a2] },
    { at: 0.6, els: [kal, e5, e8] },
    { at: 0.75, els: [e6, e7, out] }
  ], t);
});
// ---- Scene 3: first association (high score, IoU/Re-ID) ----
step("Scene 3 — First association", "High-score detections meet Kalman-predicted tracks; Hungarian matching on IoU (or Re-ID) with a 0.2 gate. Unmatched tracks wait.", function (g, t) {
  var tracks = [
    { x: 200, y: 160, w: 90, h: 130, id: "T1", matched: true },
    { x: 210, y: 340, w: 90, h: 130, id: "T2", matched: false }
  ];
  var dets = [
    { x: 215, y: 150, w: 90, h: 130, s: "0.92" },
    { x: 500, y: 330, w: 90, h: 130, s: "0.85" }
  ];
  var tg = tracks.map(function (tr) {
    var el = S("g", {}, g);
    box(el, tr.x, tr.y, tr.w, tr.h, C.purple, "7 5");
    TX(el, tr.x + tr.w / 2, tr.y - 8, tr.id, { fs: 15, w: 700, fill: C.purple, anchor: "middle" });
    TX(el, tr.x + tr.w / 2, tr.y + tr.h + 20, "Kalman prediction", { fs: 12, fill: C.dim, anchor: "middle" });
    return el;
  });
  var dg = dets.map(function (d) {
    var el = S("g", {}, g);
    box(el, d.x, d.y, d.w, d.h, C.teal);
    TX(el, d.x + d.w / 2, d.y - 8, "det " + d.s, { fs: 14, w: 700, fill: C.teal, anchor: "middle" });
    return el;
  });
  var link = S("line", { x1: 290, y1: 225, x2: 305, y2: 215, stroke: C.teal, "stroke-width": 3 }, g);
  var iou = TX(g, 470, 200, "IoU 0.71 ≥ 0.2 ✓", { fs: 16, w: 700, fill: C.teal });
  var iou2 = TX(g, 470, 226, "Hungarian: one-to-one", { fs: 13, fill: C.sub });
  var wait = TX(g, 160, 520, "T2 stays unmatched — kept for the 2nd round", { fs: 15, fill: C.orange });
  var newdet = TX(g, 620, 520, "Second detection unmatched → new track candidate", { fs: 14, fill: C.dim });
  fade([
    { at: 0.0, els: tg.concat([dg[0], dg[1]]) },
    { at: 0.3, els: [link, iou, iou2], on: function (e, p) {
      if (e === link) { e.setAttribute("x2", 290 + 15 * p); e.setAttribute("opacity", 1); }
      else e.setAttribute("opacity", p);
    } },
    { at: 0.55, els: [wait] },
    { at: 0.75, els: [newdet] }
  ], t);
});

// ---- Scene 4: second association (low score, IoU only) ----
step("Scene 4 — Second association", "Leftover tracks grab low-score boxes by IoU alone. Anything still unmatched is deleted as background — free recall, zero cost.", function (g, t) {
  var trk = S("g", {}, g);
  panel(trk, 40, 150, 220, 240, null);
  TX(trk, 150, 176, "Unmatched tracks", { fs: 15, w: 700, fill: C.purple, anchor: "middle" });
  box(trk, 80, 200, 140, 70, C.purple, "7 5");
  TX(trk, 150, 240, "T2 (occluded)", { fs: 13, fill: C.purple, anchor: "middle" });
  TX(trk, 150, 300, "T3, T4 …", { fs: 14, fill: C.dim, anchor: "middle" });
  var low = S("g", {}, g);
  panel(low, 330, 150, 220, 240, null);
  TX(low, 440, 176, "Low-score detections", { fs: 15, w: 700, fill: C.orange, anchor: "middle" });
  box(low, 370, 200, 140, 70, C.orange);
  TX(low, 440, 240, "score 0.4", { fs: 13, fill: C.orange, anchor: "middle" });
  box(low, 370, 290, 140, 70, C.red);
  TX(low, 440, 330, "score 0.05 (bg)", { fs: 12, fill: C.red, anchor: "middle" });
  var match = arrow(g, 285, 235, 330, 235, C.teal);
  var mlab = TX(g, 250, 200, "IoU ✓", { fs: 15, w: 700, fill: C.teal });
  var kill = S("g", {}, g);
  S("line", { x1: 640, y1: 290, x2: 740, y2: 380, stroke: C.red, "stroke-width": 4 }, kill);
  S("line", { x1: 740, y1: 290, x2: 640, y2: 380, stroke: C.red, "stroke-width": 4 }, kill);
  TX(kill, 690, 410, "deleted: background", { fs: 14, w: 700, fill: C.red, anchor: "middle" });
  var res = S("g", {}, g);
  panel(res, 620, 140, 260, 100, null);
  TX(res, 750, 172, "Track T2 recovered", { fs: 15, w: 700, fill: C.teal, anchor: "middle" });
  TX(res, 750, 198, "+0.5–1.0 MOTA vs cutting", { fs: 13, fill: C.sub, anchor: "middle" });
  TX(res, 750, 222, "no extra detector pass", { fs: 13, fill: C.dim, anchor: "middle" });
  fade([
    { at: 0.0, els: [trk, low] },
    { at: 0.3, els: [match, mlab], on: function (e, p) { e.setAttribute(e.tagName === "line" ? "x2" : "opacity", e.tagName === "line" ? 285 + 45 * p : p); } },
    { at: 0.55, els: [kill] },
    { at: 0.75, els: [res] }
  ], t);
});
// ---- Scene 5: similarity ablation ----
step("Scene 5 — Which similarity? It depends on the data", "MOT17 prefers IoU/IoU; BDD100K's crowded frames flip the ranking and reward Re-ID/IoU. BYTE picks per-dataset after the ablation.", function (g, t) {
  var ax = TX(g, 60, 130, "MOT17 val (HOTA)", { fs: 16, w: 700, fill: C.sub });
  var rows = [
    { lab: "IoU / IoU  (BYTE default)", v: [76.6, 79.3], c: C.teal },
    { lab: "Re-ID / Re-ID", v: [75.2, 78.7], c: C.dim },
    { lab: "Re-ID / IoU", v: [76.3, 80.5], c: C.blue }
  ];
  var bars = [];
  rows.forEach(function (r, i) {
    var y = 160 + i * 64;
    TX(g, 60, y + 14, r.lab, { fs: 14, fill: C.ink });
    var b1 = S("rect", { x: 320, y: y, width: 0, height: 18, rx: 3, fill: r.c }, g);
    var b2 = S("rect", { x: 320, y: y + 22, width: 0, height: 18, rx: 3, fill: r.c, opacity: 0.6 }, g);
    var v1 = TX(g, 0, y + 14, "", { fs: 13, w: 700, fill: r.c });
    var v2 = TX(g, 0, y + 36, "", { fs: 13, fill: C.sub });
    bars.push({ r: r, y: y, b1: b1, b2: b2, v1: v1, v2: v2 });
  });
  TX(g, 320, 372, "MOTA / IDF1", { fs: 12, fill: C.dim });
  var ax2 = TX(g, 600, 130, "BDD100K test (mMOTA)", { fs: 16, w: 700, fill: C.sub });
  var rows2 = [
    { lab: "Re-ID / IoU", v: 45.5, c: C.teal },
    { lab: "IoU / IoU", v: 39.4, c: C.dim }
  ];
  var bars2 = rows2.map(function (r, i) {
    var y = 160 + i * 64;
    TX(g, 600, y + 14, r.lab, { fs: 14, fill: C.ink });
    var b = S("rect", { x: 600, y: y + 24, width: 0, height: 18, rx: 3, fill: r.c }, g);
    var v = TX(g, 0, y + 38, "", { fs: 13, w: 700, fill: r.c });
    return { r: r, b: b, v: v };
  });
  var flip = TX(g, 600, 320, "Ranking flips — no free lunch", { fs: 14, w: 700, fill: C.orange });
  fade([
    { at: 0.0, els: [ax] },
    { at: 0.1, els: [ax2], on: function () {} },
    { at: 0.2, els: bars, on: function (e, p) {
      if (e.b1) {
        var w1 = (e.r.v[0] - 70) * 12 * ease(p), w2 = (e.r.v[1] - 70) * 12 * ease(p);
        e.b1.setAttribute("width", w1); e.b2.setAttribute("width", w2);
        e.v1.setAttribute("x", 325 + w1); e.v1.textContent = e.r.v[0].toFixed(1);
        e.v2.setAttribute("x", 325 + w2); e.v2.textContent = e.r.v[1].toFixed(1);
        e.v1.setAttribute("opacity", p); e.v2.setAttribute("opacity", p);
      }
    } },
    { at: 0.55, els: bars2, on: function (e, p) {
      var w = (e.r.v - 30) * 8 * ease(p);
      e.b.setAttribute("width", w);
      e.v.setAttribute("x", 605 + w); e.v.textContent = e.r.v.toFixed(1);
      e.v.setAttribute("opacity", p);
    } },
    { at: 0.8, els: [flip] }
  ], t);
});
// ---- Scene 6: BYTE is a drop-in booster for 9 trackers ----
step("Scene 6 — A drop-in booster", "Swap BYTE in as the data-association layer of nine published trackers: every one gains IDF1 and most slash their ID switches.", function (g, t) {
  var rows = [
    { lab: "CenterTrack", a: 64.2, b: 74.0, ids: "528 → 144" },
    { lab: "Chained-Tracker", a: 60.9, b: 66.7, ids: "755 → 346" },
    { lab: "TransTrack", a: 68.3, b: 72.4, ids: "254 → 181" },
    { lab: "QDTrack", a: 67.8, b: 70.9, ids: "377 → 258" },
    { lab: "JDE", a: 63.6, b: 66.0, ids: "473 → 360" }
  ];
  TX(g, 60, 130, "MOT17 val IDF1 (dark = before, bright = +BYTE)", { fs: 15, w: 700, fill: C.sub });
  var items = rows.map(function (r, i) {
    var y = 156 + i * 62;
    var lab = TX(g, 60, y + 26, r.lab, { fs: 14, fill: C.ink });
    var bA = S("rect", { x: 260, y: y + 8, width: (r.a - 55) * 7, height: 16, rx: 3, fill: C.dim }, g);
    var bB = S("rect", { x: 260, y: y + 28, width: (r.a - 55) * 7, height: 16, rx: 3, fill: C.teal }, g);
    var vB = TX(g, 0, y + 41, "", { fs: 13, w: 700, fill: C.teal });
    var idTx = TX(g, 700, y + 26, "IDs " + r.ids, { fs: 13, fill: C.orange });
    return { r: r, y: y, lab: lab, bA: bA, bB: bB, vB: vB, idTx: idTx };
  });
  var note = TX(g, 60, 490, "Same detector, same weights — only the association strategy changes. +2.4 to +9.8 IDF1.", { fs: 14, fill: C.sub });
  fade([
    { at: 0.0, els: items.slice(0, 2), on: function () {} },
    { at: 0.15, els: items, on: function (e, p) {
      if (e.bB) {
        var wA = (e.r.a - 55) * 7 * ease(p), wB = (e.r.b - 55) * 7 * ease(p);
        e.bB.setAttribute("width", wB);
        e.vB.setAttribute("x", 265 + wB); e.vB.textContent = e.r.b.toFixed(1);
        e.vB.setAttribute("opacity", p);
        e.idTx.setAttribute("opacity", p);
      }
    } },
    { at: 0.8, els: [note] }
  ], t);
});

// ---- Scene 7: leaderboard bubble ----
step("Scene 7 — State of the art at 30 FPS", "MOT17 test leaderboard: MOTA vs speed. ByteTrack owns the top-right corner — best accuracy AND ~16× faster than ReMOT.", function (g, t) {
  var x0 = 120, y0 = 440, w = 720, h = 260;
  S("line", { x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.line, "stroke-width": 2 }, g);
  S("line", { x1: x0, y1: y0, x2: x0, y2: y0 - h, stroke: C.line, "stroke-width": 2 }, g);
  TX(g, x0 + w / 2, y0 + 40, "FPS (log-ish, faster → right)", { fs: 14, fill: C.sub, anchor: "middle" });
  var yl = TX(g, x0 - 60, y0 - h / 2, "MOTA", { fs: 14, fill: C.sub });
  yl.setAttribute("transform", "rotate(-90 " + (x0 - 60) + " " + (y0 - h / 2) + ")");
  function fx(fps) { return x0 + 40 + (w - 80) * Math.log(fps) / Math.log(60); }
  function fy(m) { return y0 - 20 - (m - 65) * (h - 60) / 20; }
  var pts = [
    { name: "ByteTrack", fps: 29.6, mota: 80.3, r: 26, c: C.teal, lab: true },
    { name: "ReMOT", fps: 1.8, mota: 77.0, r: 20, c: C.dim },
    { name: "FairMOT", fps: 25.9, mota: 73.7, r: 18, c: C.dim },
    { name: "TransMOT", fps: 9.6, mota: 76.7, r: 18, c: C.dim },
    { name: "CenterTrack*", fps: 17.5, mota: 67.8, r: 14, c: C.dim }
  ];
  var els = pts.map(function (p) {
    var gg = S("g", {}, g);
    var c = S("circle", { cx: fx(p.fps), cy: fy(p.mota), r: p.r, fill: p.c, opacity: 0.25, stroke: p.c, "stroke-width": 2 }, gg);
    var tx1 = TX(gg, fx(p.fps), fy(p.mota) - p.r - 22, p.name, { fs: 15, w: 700, fill: p.c, anchor: "middle" });
    var tx2 = TX(gg, fx(p.fps), fy(p.mota) - p.r - 6, p.mota.toFixed(1) + " MOTA · " + p.fps + " FPS", { fs: 11, fill: C.sub, anchor: "middle" });
    return gg;
  });
  var chip = S("g", {}, g);
  S("rect", { x: 640, y: 120, width: 260, height: 34, rx: 17, fill: C.panel, stroke: C.teal, "stroke-width": 1.5 }, chip);
  TX(chip, 770, 143, "MOT20: 77.8 MOTA @ 17.5 FPS", { fs: 14, w: 700, fill: C.teal, anchor: "middle" });
  fade([
    { at: 0.0, els: els.slice(0, 2) },
    { at: 0.15, els: [els[2]] },
    { at: 0.28, els: [els[3]] },
    { at: 0.4, els: [els[4]] },
    { at: 0.6, els: [els[0]], on: function () {} },
    { at: 0.75, els: [chip] }
  ], t);
});
// ---- mount ----
function mount(root) {
  root.innerHTML = "";
  var wrap = document.createElement("div");
  wrap.style.cssText = "position:relative;width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;";
  root.appendChild(wrap);
  svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS });
  svg.style.cssText = "display:block;";
  wrap.appendChild(svg);
  defsRef = S("defs", {}, svg);
  S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
  titleTx = TX(svg, 40, 54, "ByteTrack: associating low-score detections", { fs: 33, w: 800 });
  subTx = TX(svg, 40, 84, "BYTE — Tracking with Detection Boxes of Every Score (ECCV 2022, arXiv 2110.06864)", { fs: 17, fill: C.sub });
  var sep = S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1.5 }, svg);
  footerTx = TX(svg, 40, 522, "", { fs: 15, fill: C.sub });
  var stage = S("g", {}, svg);

  var params = new URLSearchParams(location.search);
  var startStep = clamp(parseInt(params.get("step") || "1", 10) - 1, 0, STEPS.length - 1);
  playState.idx = startStep;
  playState.playing = !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  var raf = null, t0 = 0;
  function draw(idx, t) {
    while (stage.lastChild) stage.removeChild(stage.lastChild);
    var st = STEPS[idx];
    st.build(stage, clamp(t, 0, 1));
    subTx.textContent = "Scene " + (idx + 1) + " / " + STEPS.length + " — " + st.caption;
    footerTx.textContent = st.footer;
  }
  function tick(ts) {
    if (!playState.playing) return;
    if (!t0) t0 = ts;
    var el = ts - t0;
    var total = DUR + HOLD;
    if (el >= total) {
      playState.idx = (playState.idx + 1) % STEPS.length;
      t0 = ts;
    }
    draw(playState.idx, Math.min(el / DUR, 1));
    raf = requestAnimationFrame(tick);
  }
  function start() {
    if (raf) cancelAnimationFrame(raf);
    t0 = 0;
    draw(playState.idx, playState.playing ? 0 : 1);
    if (playState.playing) raf = requestAnimationFrame(tick);
  }
  function btn(label, color, x, fn) {
    var g2 = S("g", { cursor: "pointer" }, svg);
    S("rect", { x: x, y: 452, width: 110, height: 32, rx: 8, fill: color, opacity: 0.18, stroke: color, "stroke-width": 1.5 }, g2);
    TX(g2, x + 55, 473, label, { fs: 15, w: 700, fill: color, anchor: "middle" });
    g2.onclick = fn;
    return g2;
  }
  btn("◀ Prev", "#3b82f6", 600, function () {
    playState.idx = (playState.idx + STEPS.length - 1) % STEPS.length; start();
  });
  btn("Pause", "#2dd4bf", 720, function () {
    playState.playing = !playState.playing;
    if (playState.playing) start(); else { if (raf) cancelAnimationFrame(raf); raf = null; draw(playState.idx, 1); }
  });
  btn("Next ▶", "#3b82f6", 840, function () {
    playState.idx = (playState.idx + 1) % STEPS.length; start();
  });
  start();
  root._pwaDestroy = function () {
    playState.playing = false;
    if (raf) cancelAnimationFrame(raf);
    raf = null;
  };
}
window.PaperAnim = { mount: mount };
})();