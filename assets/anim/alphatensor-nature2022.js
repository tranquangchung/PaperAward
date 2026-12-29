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

// ---- Scene 1: TensorGame ----
step("Watch the game: each move subtracts one rank-one piece from the target until it hits zero. AlphaTensor's agent learns to finish in as few moves as possible.",
  "AlphaTensor - Nature 2022 - TensorGame (board values illustrative)", function (g) {
    TX(g, 480, 52, "TensorGame: reach zero in fewest moves", { "font-size": "24px", fill: C.ink, "text-anchor": "middle", "font-weight": "bold" });
    var cells = [], vals = [[1, 0, 1, 2], [0, -1, 0, 1], [2, 0, -1, 0], [1, 1, 0, -2]];
    var moves = [[[1, 0, 1, 2], [0, -1, 0, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
                 [[-1, 0, -1, -2], [1, 0, 0, 0], [0, 0, 1, 0], [0, 0, 0, 0]],
                 [[0, 0, 0, 0], [0, 1, 0, -1], [0, 0, -1, 0], [-1, -1, 0, 2]]];
    var rem = [], rects = [];
    for (var i = 0; i < 4; i++) { rem.push(vals[i].slice()); }
    for (i = 0; i < 4; i++) for (var j = 0; j < 4; j++) {
      var r = S("rect", { x: 120 + j * 66, y: 120 + i * 66, width: 60, height: 60, rx: 6, fill: "#1b2430", stroke: C.line }, g);
      var tx = TX(g, 120 + j * 66 + 30, 120 + i * 66 + 38, "", { "font-size": "22px", fill: C.ink, "text-anchor": "middle" });
      rects.push(r); cells.push({ r: r, tx: tx, i: i, j: j });
    }
    TX(g, 120 + 132, 420, "target tensor T (4x4, entries in F = {-2..2})", { "font-size": "15px", fill: C.sub });
    TX(g, 460, 150, "Move", { "font-size": "18px", fill: C.sub });
    var mvTx = TX(g, 460, 230, "0", { "font-size": "64px", fill: C.teal, "font-weight": "bold" });
    TX(g, 460, 262, "moves used", { "font-size": "15px", fill: C.dim });
    var subTx = TX(g, 460, 320, "", { "font-size": "18px", fill: C.orange });
    var stTx = TX(g, 460, 360, "", { "font-size": "20px", fill: C.ink, "font-weight": "bold" });
    return { update: function (t) {
      var m1 = ramp(t, 0.10, 3), m2 = ramp(t, 0.30, 3), m3 = ramp(t, 0.50, 3);
      for (var k = 0; k < cells.length; k++) {
        var c = cells[k], mv = moves;
        var v = rem[c.i][c.j] - Math.round(mv[0][c.i][c.j] * m1) - Math.round(mv[1][c.i][c.j] * m2) - Math.round(mv[2][c.i][c.j] * m3);
        c.tx.textContent = String(v);
        var done = v === 0 && t > 0.55;
        c.r.setAttribute("fill", done ? "#12352c" : "#1b2430");
        c.r.setAttribute("stroke", done ? C.teal : C.line);
      }
      var cnt = Math.round(47 * ramp(t, 0.55, 2.3));
      mvTx.textContent = String(cnt);
      subTx.textContent = t > 0.12 && t < 0.72 ? "subtract u (x) v (x) w" : "";
      stTx.textContent = t > 0.85 ? "Agent: fewer moves = higher reward" : "";
    } };
  });

// ---- Scene 2: rank-one piece ----
step("Every legal move is a rank-one piece u (x) v (x) w with entries from a small finite field, e.g. {-2, -1, 0, 1, 2}. The agent picks one per move.",
  "AlphaTensor - Nature 2022 - the move space", function (g) {
    TX(g, 480, 52, "A move = one rank-one piece", { "font-size": "24px", fill: C.ink, "text-anchor": "middle", "font-weight": "bold" });
    var u = [1, -2, 1], v = [1, 2, -1], w = [-1, 1, 2];
    for (var i = 0; i < 3; i++) {
      S("rect", { x: 96, y: 170 + i * 62, width: 54, height: 54, rx: 6, fill: "#1b2430", stroke: C.blue }, g);
      TX(g, 123, 170 + i * 62 + 36, String(u[i]), { "font-size": "22px", fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 300 + i * 62, y: 108, width: 54, height: 54, rx: 6, fill: "#1b2430", stroke: C.orange }, g);
      TX(g, 327 + i * 62, 108 + 36, String(v[i]), { "font-size": "22px", fill: C.ink, "text-anchor": "middle" });
    }
    TX(g, 123, 150, "u", { "font-size": "20px", fill: C.blue, "text-anchor": "middle" });
    TX(g, 389, 96, "v", { "font-size": "20px", fill: C.orange, "text-anchor": "middle" });
    var grid = [];
    for (i = 0; i < 3; i++) for (var j = 0; j < 3; j++) {
      var r = S("rect", { x: 300 + j * 62, y: 170 + i * 62, width: 54, height: 54, rx: 6, fill: "#1b2430", stroke: C.line }, g);
      var tx = TX(g, 327 + j * 62, 170 + i * 62 + 36, "", { "font-size": "20px", fill: C.ink, "text-anchor": "middle" });
      grid.push({ r: r, tx: tx, i: i, j: j });
    }
    TX(g, 389, 400, "u (x) v  (one tensor slice)", { "font-size": "15px", fill: C.sub, "text-anchor": "middle" });
    TX(g, 640, 150, "w", { "font-size": "20px", fill: C.violet });
    for (i = 0; i < 3; i++) {
      S("rect", { x: 630, y: 170 + i * 62, width: 54, height: 54, rx: 6, fill: "#1b2430", stroke: C.violet }, g);
      TX(g, 657, 170 + i * 62 + 36, String(w[i]), { "font-size": "22px", fill: C.ink, "text-anchor": "middle" });
    }
    var eqTx = TX(g, 740, 260, "T - u (x) v (x) w", { "font-size": "20px", fill: C.teal });
    TX(g, 740, 292, "= new residual board", { "font-size": "15px", fill: C.dim });
    mkArrow(g, 610, 250, 720, 250, C.dim);
    return { update: function (t) {
      for (var k = 0; k < grid.length; k++) {
        var c = grid[k], on = ramp(t, 0.15 + (c.i + c.j) * 0.08, 3);
        c.tx.textContent = on > 0.5 ? String(c.i === 0 || c.j === 0 ? (c.i === 0 && c.j === 0 ? u[0] * v[0] : c.i === 0 ? u[0] * v[c.j] : u[c.i] * v[0]) : u[c.i] * v[c.j]) : "";
        c.r.setAttribute("stroke", on > 0.5 ? C.teal : C.line);
      }
    } };
  });

// ---- Scene 3: 47 vs 49 ----
step("On 4x4 modular multiplication the agent finds a 47-multiplication algorithm where the best known was Strassen-square's 49. It also rediscovers 7 for 2x2 and 23 for 3x3.",
  "AlphaTensor - Nature 2022 - extensions of F_2^4x4", function (g) {
    TX(g, 480, 52, "Fewer multiplications = faster", { "font-size": "24px", fill: C.ink, "text-anchor": "middle", "font-weight": "bold" });
    var base = 400, sc = 5.6;
    var bars = [];
    var defs = [[240, 49, "Strassen-square", C.red], [520, 47, "AlphaTensor", C.teal]];
    for (var b = 0; b < defs.length; b++) {
      var x = defs[b][0];
      var r = S("rect", { x: x, y: base, width: 130, height: 0, rx: 4, fill: defs[b][3] }, g);
      var vt = TX(g, x + 65, base - 12, "", { "font-size": "34px", fill: defs[b][3], "text-anchor": "middle", "font-weight": "bold" });
      TX(g, x + 65, base + 28, defs[b][2], { "font-size": "17px", fill: C.sub, "text-anchor": "middle" });
      bars.push({ r: r, vt: vt, val: defs[b][1], h: defs[b][1] * sc });
    }
    mkArrow(g, 402, 250, 460, 250, C.orange);
    TX(g, 400, 230, "2 fewer", { "font-size": "18px", fill: C.orange, "text-anchor": "middle" });
    var chipT = TX(g, 480, 96, "", { "font-size": "16px", fill: C.sub, "text-anchor": "middle" });
    return { update: function (t) {
      for (var b = 0; b < bars.length; b++) {
        var gr = ramp(t, 0.15 + b * 0.2, 2.4);
        bars[b].r.setAttribute("height", String(bars[b].h * gr));
        bars[b].r.setAttribute("y", String(base - bars[b].h * gr));
        bars[b].vt.textContent = gr > 0.9 ? String(bars[b].val) : "";
        bars[b].vt.setAttribute("y", String(base - bars[b].h * gr - 12));
      }
      chipT.textContent = t > 0.7 ? "also: 2x2 -> 7 (Strassen), 3x3 -> 23 (Laderman), (4,5,5) 80 -> 76" : "";
    } };
  });

// ---- Scene 4: complexity ----
step("The 47-multiplication algorithm gives O(N^2.778) for square matrix multiplication, improving on the Strassen-family exponent O(N^log2 7) of about O(N^2.81).",
  "AlphaTensor - Nature 2022 - asymptotic complexity", function (g) {
    TX(g, 480, 52, "A smaller exponent beats Strassen forever", { "font-size": "24px", fill: C.ink, "text-anchor": "middle", "font-weight": "bold" });
    S("line", { x1: 130, y1: 430, x2: 900, y2: 430, stroke: C.line }, g);
    S("line", { x1: 130, y1: 430, x2: 130, y2: 90, stroke: C.line }, g);
    TX(g, 900, 456, "matrix size N", { "font-size": "15px", fill: C.dim, "text-anchor": "end" });
    TX(g, 118, 100, "mults", { "font-size": "15px", fill: C.dim, "text-anchor": "end" });
    var yT = function (u) { return 430 - 300 * Math.pow(u, 1.5); };
    var yR = function (u) { return 430 - 340 * Math.pow(u, 1.5); };
    var lnA = S("polyline", { points: "0,0", fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
    var lnB = S("polyline", { points: "0,0", fill: "none", stroke: C.red, "stroke-width": 3, "stroke-dasharray": "7 5" }, g);
    S("line", { x1: 150, y1: 128, x2: 185, y2: 128, stroke: C.red, "stroke-width": 3, "stroke-dasharray": "7 5" }, g);
    S("line", { x1: 150, y1: 163, x2: 185, y2: 163, stroke: C.teal, "stroke-width": 3 }, g);
    var tB = TX(g, 195, 134, "O(N^log2 7) ~ O(N^2.81)  Strassen-family", { "font-size": "17px", fill: C.red });
    var tA = TX(g, 195, 169, "O(N^2.778)  AlphaTensor", { "font-size": "17px", fill: C.teal });
    var gapT = TX(g, 840, 142, "", { "font-size": "16px", fill: C.orange, "text-anchor": "end" });
    var gapA = S("line", { x1: 862, y1: 120, x2: 862, y2: 148, stroke: C.orange, "stroke-width": 2 }, g);
    return { update: function (t) {
      var gr = ramp(t, 0.15, 1.8);
      var n = Math.max(2, Math.round(80 * gr));
      var a = "", b = "";
      for (var i = 0; i < n; i++) {
        var u = i / 80, x = 130 + u * 770;
        a += x + "," + yT(u) + " ";
        b += x + "," + yR(u) + " ";
      }
      lnA.setAttribute("points", a); lnB.setAttribute("points", b);
      tA.setAttribute("opacity", String(gr)); tB.setAttribute("opacity", String(gr));
      gapA.setAttribute("opacity", gr > 0.9 ? "1" : "0");
      gapT.textContent = gr > 0.9 ? "gap grows" : "";
    } };
  });

// ---- Scene 5: headline ----
step("Headline result: 47 multiplications for 4x4 modular products (O(N^2.778)), 70+ known tensor decompositions improved, and 14,000+ new rank-49 algorithms.",
  "AlphaTensor - Nature 2022 - results at a glance", function (g) {
    TX(g, 480, 60, "What AlphaTensor found", { "font-size": "26px", fill: C.ink, "text-anchor": "middle", "font-weight": "bold" });
    var tiles = [["47 < 49", "4x4 modular mult. (beats Strassen-square)", C.teal],
                 ["O(N^2.778)", "fastest known exponent for NxN products", C.blue],
                 ["70+", "known tensor decompositions improved", C.orange],
                 ["14,000+", "new rank-49 factorizations over F_2", C.violet]];
    for (var i = 0; i < 4; i++) {
      var x = 70 + (i % 2) * 420, y = 110 + Math.floor(i / 2) * 140;
      S("rect", { x: x, y: y, width: 390, height: 116, rx: 10, fill: "#1b2430", stroke: C.line }, g);
      TX(g, x + 24, y + 52, tiles[i][0], { "font-size": "32px", fill: tiles[i][2], "font-weight": "bold" });
      TX(g, x + 24, y + 88, tiles[i][1], { "font-size": "15px", fill: C.sub });
    }
    var bn = TX(g, 480, 452, "and faster real GEMM on V100 / TPU v2 hardware (size 8,192, blocks 2,048)", { "font-size": "17px", fill: C.teal, "text-anchor": "middle", "font-weight": "bold" });
    return { update: function (t) {
      bn.setAttribute("opacity", String(ramp(t, 0.4, 2.2)));
    } };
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
