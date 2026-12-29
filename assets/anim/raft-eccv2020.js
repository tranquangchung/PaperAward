/* RAFT: Recurrent All-Pairs Field Transforms for Optical Flow (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
/* staggered fade for many elements (head's fade() only handles <=6 groups) */
function fadeN(gs, t) {
  var n = gs.length, i, st;
  for (i = 0; i < n; i++) {
    st = n > 1 ? (i / (n - 1)) * 0.7 : 0;
    gs[i].setAttribute("opacity", ease(clamp((t - st) / 0.3, 0, 1)));
  }
}

/* ---- Scene 1: the task ---- */
step("Scene 1 - Optical flow: for every pixel in frame 1, a 2D vector to where it moved in frame 2.",
  "Task: dense correspondence between two frames (Teed & Deng, ECCV 2020)",
  function (g) {
    var gA = [], gB = [];
    TX(g, 40, 118, "Optical flow: one 2D displacement vector per pixel", { fill: C.ink, "font-weight": 700, "font-size": 19 });
    TX(g, 40, 142, "Where did each pixel move between the two frames?", { fill: C.sub, "font-size": 15 });

    var f1 = S("rect", { x: 60, y: 168, width: 240, height: 160, rx: 8, fill: "#141b23", stroke: C.line }, g);
    var f2 = S("rect", { x: 660, y: 168, width: 240, height: 160, rx: 8, fill: "#141b23", stroke: C.line }, g);
    TX(g, 60, 352, "Frame 1", { "font-size": 15, fill: C.sub });
    TX(g, 660, 352, "Frame 2", { "font-size": 15, fill: C.sub });
    gA.push(f1, f2);

    var i, j, dx = 0, dy = 0;
    for (i = 0; i < 5; i++) {
      for (j = 0; j < 3; j++) {
        dx = 60 + 40 + i * 40;
        dy = 168 + 40 + j * 40;
        var d1 = S("circle", { cx: dx, cy: dy, r: 3, fill: C.dim }, g); gA.push(d1);
        var d2 = S("circle", { cx: dx + 600 + (i === 2 ? 26 : i * 6), cy: dy + (i === 2 ? 14 : j * 3), r: 3, fill: C.dim }, g); gA.push(d2);
      }
    }
    var rock1 = S("circle", { cx: 180, cy: 232, r: 16, fill: C.orange }, g);
    var rock2 = S("circle", { cx: 806, cy: 246, r: 16, fill: C.orange }, g);
    gA.push(rock1, rock2);

    var arG = S("g", {}, g);
    arrow(arG, 300, 168, 660, 168, C.teal);
    TX(arG, 480, 160, "one vector per pixel", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
    gB.push(arG);

    var note = TX(g, 40, 392, "Hard cases: fast motion, occlusions, blur, textureless regions.", { fill: C.sub, "font-size": 15 });
    return {
      update: function (t) {
        fadeN(gA, ease(clamp(t / 0.55, 0, 1)));
        fadeN(gB, ease(clamp((t - 0.55) / 0.25, 0, 1)));
        note.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
      }
    };
  });

/* ---- Scene 2: all-pairs correlation + pyramid ---- */
step("Scene 2 - Stage 1: encode both frames once, then one matrix multiply gives a 4D all-pairs correlation volume; pooling makes the pyramid.",
  "Figure 1-2: correlation volume and pooled pyramid, kernels {1, 2, 4, 8}",
  function (g) {
    var gA = [], gB = [];
    TX(g, 40, 118, "Correlation: compare every pixel of frame 1 with every pixel of frame 2", { fill: C.ink, "font-weight": 700, "font-size": 18 });

    var e1 = S("rect", { x: 60, y: 150, width: 130, height: 90, rx: 6, fill: "#141b23", stroke: C.blue }, g);
    var e2 = S("rect", { x: 60, y: 260, width: 130, height: 90, rx: 6, fill: "#141b23", stroke: C.blue }, g);
    TX(g, 60, 256, "features g(I1)", { fill: C.blue, "font-size": 14 });
    TX(g, 60, 366, "features g(I2)", { fill: C.blue, "font-size": 14 });
    gA.push(e1, e2);

    var aG = S("g", {}, g);
    arrow(aG, 200, 235, 280, 235, C.sub);
    arrow(aG, 200, 275, 280, 275, C.sub);
    gA.push(aG);

    var vol = S("rect", { x: 300, y: 165, width: 190, height: 190, rx: 4, fill: "none", stroke: C.line }, g);
    gB.push(vol);
    var i, j, cell;
    for (i = 0; i <= 6; i++) {
      gB.push(S("line", { x1: 300 + i * 31.7, y1: 165, x2: 300 + i * 31.7, y2: 355, stroke: C.line, "stroke-width": 1 }, g));
      gB.push(S("line", { x1: 300, y1: 165 + i * 31.7, x2: 490, y2: 165 + i * 31.7, stroke: C.line, "stroke-width": 1 }, g));
    }
    var hot = [[1, 1], [2, 2], [3, 2], [4, 4]];
    for (i = 0; i < hot.length; i++) {
      cell = S("rect", { x: 300 + hot[i][0] * 31.7 + 2, y: 165 + hot[i][1] * 31.7 + 2, width: 27, height: 27, fill: C.teal, opacity: 0.75 }, g);
      gB.push(cell);
    }
    TX(g, 300, 380, "4D volume: one matrix multiply (Eq 1)", { fill: C.sub, "font-size": 14 });

    var a3 = S("g", {}, g);
    arrow(a3, 510, 255, 570, 255, C.sub);
    gB.push(a3);
    TX(g, 585, 140, "pooling pyramid", { fill: C.violet, "font-size": 15 });
    var sizes = [90, 70, 54, 40], k, px, py, s;
    for (k = 0; k < 4; k++) {
      s = sizes[k];
      px = 585 + k * 96;
      py = 256 - s;
      var vol2 = S("rect", { x: px, y: py, width: s, height: s, rx: 3, fill: "none", stroke: k === 3 ? C.teal : C.line }, g);
      gB.push(vol2);
      var n, m;
      for (n = 1; n < 4; n++) {
        for (m = 1; m < 4; m++) {
          gB.push(S("line", { x1: px + n * s / 4, y1: py, x2: px + n * s / 4, y2: py + s, stroke: C.line, "stroke-width": 0.5 }, g));
          gB.push(S("line", { x1: px, y1: py + n * s / 4, x2: px + s, y2: py + n * s / 4, stroke: C.line, "stroke-width": 0.5 }, g));
        }
      }
      TX(g, px, py + s + 20, "C" + (k + 1) + " pool " + [1, 2, 4, 8][k], { fill: C.sub, "font-size": 13 });
    }
    TX(g, 585, 310, "C1: H x W x H x W", { fill: C.sub, "font-size": 14 });
    TX(g, 585, 332, "C2: H x W x H/2 x W/2", { fill: C.sub, "font-size": 14 });
    TX(g, 585, 354, "C3: H x W x H/4 x W/4", { fill: C.sub, "font-size": 14 });
    TX(g, 585, 376, "C4: H x W x H/8 x W/8", { fill: C.sub, "font-size": 14 });

    var note = TX(g, 40, 420, "Pooling shrinks only frame-2 dims - small fast objects keep their pixels (Fig 2).", { fill: C.sub, "font-size": 15 });
    note.setAttribute("opacity", 0);
    return {
      update: function (t) {
        fadeN(gA, ease(clamp(t / 0.5, 0, 1)));
        fadeN(gB, ease(clamp((t - 0.4) / 0.5, 0, 1)));
        note.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
      }
    };
  });/* ---- Scene 3: lookup grid ---- */
step("Scene 3 - Stage 2: the current flow guess maps each pixel to a correspondence; sample a small grid around it at every pyramid level.",
  "Equation 2: lookup grid N(x')_r, bilinear, all pyramid levels",
  function (g) {
    var gA = [], gB = [];
    TX(g, 40, 118, "Correspondence lookup: a diamond of samples around the current guess", { fill: C.ink, "font-weight": 700, "font-size": 18 });

    var panel = S("rect", { x: 70, y: 150, width: 300, height: 240, rx: 6, fill: "#141b23", stroke: C.line }, g);
    gA.push(panel);
    var i, j;
    for (i = 1; i < 6; i++) {
      gA.push(S("line", { x1: 70 + i * 50, y1: 150, x2: 70 + i * 50, y2: 390, stroke: C.line, "stroke-width": 0.5 }, g));
      gA.push(S("line", { x1: 70, y1: 150 + i * 40, x2: 370, y2: 150 + i * 40, stroke: C.line, "stroke-width": 0.5 }, g));
    }
    TX(g, 82, 176, "correlation volume (one level)", { fill: C.sub, "font-size": 13 });

    var cx = 220, cy = 270, r = 4, sc = 15;
    var cross = [];
    cross.push(S("line", { x1: cx - 26, y1: cy, x2: cx + 26, y2: cy, stroke: C.teal, "stroke-width": 2 }, g));
    cross.push(S("line", { x1: cx, y1: cy - 26, x2: cx, y2: cy + 26, stroke: C.teal, "stroke-width": 2 }, g));
    cross.push(S("circle", { cx: cx, cy: cy, r: 4, fill: C.teal }, g));
    gA.push(cross[0], cross[1], cross[2]);

    var dots = [], dxo, dyo;
    for (dxo = -r; dxo <= r; dxo++) {
      for (dyo = -r; dyo <= r; dyo++) {
        if (Math.abs(dxo) + Math.abs(dyo) <= r) {
          dots.push(S("circle", { cx: cx + dxo * sc, cy: cy + dyo * sc, r: 3, fill: C.orange }, g));
        }
      }
    }
    TX(g, 70, 420, "x' = (u + f1, v + f2): current flow maps pixel (u,v) to a correspondence", { fill: C.sub, "font-size": 14 });

    var curG = S("g", {}, g);
    TX(curG, 430, 176, "current estimate f", { fill: C.orange, "font-size": 15 });
    arrow(curG, 500, 186, 400, 240, C.orange, "5,4");
    gB.push(curG);

    var levels = [["C1", 5], ["C2", 4], ["C3", 3], ["C4", 2]], k, ly, s;
    for (k = 0; k < 4; k++) {
      ly = 150 + k * 46;
      s = levels[k][1];
      gB.push(S("rect", { x: 620, y: ly, width: 34, height: 34, rx: 4, fill: "none", stroke: C.line }, g));
      gB.push(S("circle", { cx: 637, cy: ly + 17, r: 2.5 + k * 0.6, fill: C.violet }, g));
      TX(g, 668, ly + 22, levels[k][0] + ":  N(x'/2^" + k + ")_r   (same r, coarser cells)", { fill: C.sub, "font-size": 13 });
    }
    var note1 = TX(g, 430, 360, "One radius-4 grid, sampled at every level, concatenated.", { fill: C.sub, "font-size": 14 });
    var note2 = TX(g, 430, 382, "Same radius reaches further at coarse levels:", { fill: C.sub, "font-size": 14 });
    var note3 = TX(g, 430, 404, "r = 4 at k = 4 spans 256 px at original resolution.", { fill: C.teal, "font-size": 14 });
    note1.setAttribute("opacity", 0);
    note2.setAttribute("opacity", 0);
    note3.setAttribute("opacity", 0);

    return {
      update: function (t) {
        fadeN(gA, ease(clamp(t / 0.4, 0, 1)));
        var k2, n = dots.length;
        for (k2 = 0; k2 < n; k2++) {
          dots[k2].setAttribute("opacity", ease(clamp((t - 0.35 - 0.35 * k2 / n) / 0.1, 0, 1)));
        }
        fadeN(gB, ease(clamp((t - 0.7) / 0.25, 0, 1)));
        note1.setAttribute("opacity", ease(clamp((t - 0.82) / 0.12, 0, 1)));
        note2.setAttribute("opacity", ease(clamp((t - 0.87) / 0.12, 0, 1)));
        note3.setAttribute("opacity", ease(clamp((t - 0.92) / 0.12, 0, 1)));
      }
    };
  });

/* ---- Scene 4: recurrent refinement + convergence ---- */
step("Scene 4 - Stage 3: a tied ConvGRU reads the lookups and adds a correction; repeat until the flow stops changing.",
  "Table 2: Sintel (final) EPE vs number of updates - converges by ~32",
  function (g) {
    var gA = [], gB = [];
    TX(g, 40, 118, "One recurrent update: lookup, ConvGRU, add", { fill: C.ink, "font-weight": 700, "font-size": 18 });

    var b1 = S("rect", { x: 60, y: 150, width: 300, height: 52, rx: 6, fill: "#141b23", stroke: C.line }, g);
    var b2 = S("rect", { x: 60, y: 240, width: 300, height: 52, rx: 6, fill: "#141b23", stroke: C.line }, g);
    var b3 = S("rect", { x: 60, y: 330, width: 300, height: 52, rx: 6, fill: "#141b23", stroke: C.line }, g);
    gA.push(b1, b2, b3);
    TX(g, 76, 181, "start from f = 0 (zero flow)", { fill: C.sub, "font-size": 15 });
    TX(g, 76, 271, "look up N(x')_r at all pyramid levels", { fill: C.sub, "font-size": 15 });
    TX(g, 76, 353, "ConvGRU -> hidden h, correction df", { fill: C.sub, "font-size": 15 });
    TX(g, 76, 373, "f <- f + df   (Eqs 3-6)", { fill: C.teal, "font-size": 14 });
    gA.push(S("line", { x1: 210, y1: 202, x2: 210, y2: 240, stroke: C.line, "stroke-width": 2 }, g));
    gA.push(S("line", { x1: 210, y1: 292, x2: 210, y2: 330, stroke: C.line, "stroke-width": 2 }, g));
    var lpG = S("g", {}, g);
    var lp1 = S("line", { x1: 60, y1: 356, x2: 30, y2: 356, stroke: C.violet, "stroke-width": 2 }, lpG);
    var lp2 = S("line", { x1: 30, y1: 356, x2: 30, y2: 266, stroke: C.violet, "stroke-width": 2 }, lpG);
    var lp3 = S("line", { x1: 30, y1: 266, x2: 60, y2: 266, stroke: C.violet, "stroke-width": 2 }, lpG);
    S("polygon", { points: "60,266 49,261 49,271", fill: C.violet }, lpG);
    gA.push(lpG);
    TX(lpG, 44, 316, "repeat", { fill: C.violet, "font-size": 13, transform: "rotate(-90 44 316)" });
    var ctxG = S("g", {}, g);
    arrow(ctxG, 412, 356, 360, 356, C.orange);
    gB.push(ctxG);
    TX(g, 424, 344, "context from I1", { fill: C.orange, "font-size": 13 });
    TX(g, 424, 362, "tied weights", { fill: C.dim, "font-size": 13 });

    TX(g, 560, 118, "Sintel (final) EPE (px), Table 2", { fill: C.ink, "font-weight": 700, "font-size": 16 });
    var upd = [1, 3, 8, 32], val = [5.45, 3.52, 2.88, 2.71], k, bx, bh;
    var base = 390;
    gB.push(S("line", { x1: 550, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1 }, g));
    for (k = 0; k < 4; k++) {
      bx = 570 + k * 80;
      bh = val[k] * 42;
      var bar = S("rect", { x: bx, y: base - bh, width: 46, height: bh, fill: k === 3 ? C.teal : C.blue, rx: 3 }, g);
      var vt = TX(g, bx + 23, base - bh - 8, val[k].toFixed(2), { fill: k === 3 ? C.teal : C.sub, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
      var ut = TX(g, bx + 23, base + 22, upd[k] === 1 ? "1 update" : "" + upd[k], { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
      gB.push(bar, vt, ut);
    }
    var note = TX(g, 40, 440, "Same weights every update; the error stops improving after ~32.", { fill: C.sub, "font-size": 14 });
    note.setAttribute("opacity", 0);

    return {
      update: function (t) {
        fadeN(gA, ease(clamp(t / 0.45, 0, 1)));
        fadeN(gB, ease(clamp((t - 0.3) / 0.55, 0, 1)));
        var phase = Math.floor(t * 4) % 2;
        b2.setAttribute("stroke", phase === 0 ? C.teal : C.line);
        b3.setAttribute("stroke", phase === 1 ? C.teal : C.line);
        note.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
      }
    };
  });/* ---- Scene 5: ablation prices ---- */
step("Scene 5 - Every ingredient is load-bearing: removing one costs accuracy (Table 2).",
  "Table 2: ablations - Sintel (final) EPE, lower is better",
  function (g) {
    var gA = [];
    TX(g, 40, 118, "What happens if you remove one ingredient?", { fill: C.ink, "font-weight": 700, "font-size": 18 });
    var rows = [
      ["full model: all-pairs, radius 4, ConvGRU, context", 2.83, C.teal],
      ["lookup radius 0 (no context around the guess)", 4.53, C.red],
      ["correlation range 32 px instead of all-pairs", 4.48, C.red],
      ["warping features instead of correlation", 3.73, C.orange],
      ["plain Conv instead of ConvGRU", 3.21, C.orange],
      ["no context network", 3.06, C.orange]
    ];
    var x0 = 430, sc = 96, k, by;
    var bars = [], labs = [], vals = [];
    for (k = 0; k < rows.length; k++) {
      by = 150 + k * 42;
      labs.push(TX(g, 40, by + 17, rows[k][0], { fill: C.sub, "font-size": 14 }));
      bars.push(S("rect", { x: x0, y: by, width: 0, height: 24, rx: 3, fill: rows[k][2] }, g));
      vals.push(TX(g, x0 + rows[k][1] * sc + 8, by + 17, rows[k][1].toFixed(2), { fill: rows[k][2], "font-size": 14, "font-weight": 700 }));
      vals[k].setAttribute("opacity", 0);
    }
    var note = TX(g, 40, 428, "Sintel (final) EPE in px: the full model pays 2.83; every shortcut costs 0.2 - 1.7 px.", { fill: C.sub, "font-size": 15 });
    note.setAttribute("opacity", 0);

    return {
      update: function (t) {
        var k2, n = rows.length;
        for (k2 = 0; k2 < n; k2++) {
          var e = ease(clamp((t - k2 * 0.09) / 0.45, 0, 1));
          bars[k2].setAttribute("width", rows[k2][1] * sc * e);
          vals[k2].setAttribute("opacity", ease(clamp((t - k2 * 0.09 - 0.4) / 0.15, 0, 1)));
        }
        note.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
      }
    };
  });

/* ---- Scene 6: headline ---- */
step("Scene 6 - Headline: records on Sintel and KITTI, trained almost entirely on synthetic data.",
  "Table 1 + abstract: KITTI F1-all 5.10 vs 6.10; Sintel final 2.855 vs 4.098",
  function (g) {
    var gA = [];
    TX(g, 40, 118, "RAFT: new records on both benchmarks at 10 FPS", { fill: C.ink, "font-weight": 700, "font-size": 19 });

    var rows = [
      ["KITTI test F1-all (%)", "6.10", "5.10", "-16%"],
      ["Sintel final EPE (px)", "4.098", "2.855", "-30%"],
      ["KITTI F1-epe, synthetic-only (px)", "8.36", "5.04", ""]
    ];
    var k, ry;
    for (k = 0; k < rows.length; k++) {
      ry = 165 + k * 44;
      TX(g, 60, ry, rows[k][0], { fill: C.sub, "font-size": 15 });
      TX(g, 380, ry, rows[k][1], { fill: C.slate, "font-size": 17, "font-weight": 700 });
      var rG = S("g", {}, g);
      arrow(rG, 440, ry - 5, 490, ry - 5, C.dim);
      gA.push(rG);
      TX(g, 510, ry, rows[k][2], { fill: C.teal, "font-size": 20, "font-weight": 800 });
      if (rows[k][3]) TX(g, 590, ry, rows[k][3], { fill: C.teal, "font-size": 15 });
    }
    var prev = TX(g, 380, 140, "previous best", { fill: C.dim, "font-size": 13 });
    var now = TX(g, 510, 140, "RAFT", { fill: C.teal, "font-size": 13 });
    gA.push(prev, now);

    var note = TX(g, 60, 320, "Trained on synthetic data (Chairs -> Things -> Sintel), fine-tuned on real frames.", { fill: C.sub, "font-size": 15 });
    note.setAttribute("opacity", 0);

    var counters = makeCounters(g, [
      { x: 200, c: C.teal, label: "KITTI F1-all (%)" },
      { x: 520, c: C.teal, label: "Sintel final EPE (px)" },
      { x: 800, c: C.teal, label: "frames/s at 1088x436" }
    ]);
    counters.hide(0);

    return {
      update: function (t) {
        fade(gA, ease(clamp(t / 0.4, 0, 1)));
        note.setAttribute("opacity", ease(clamp((t - 0.35) / 0.2, 0, 1)));
        var e = ease(clamp((t - 0.4) / 0.5, 0, 1));
        counters.hide(t > 0.35 ? 1 : 0);
        counters.set([
          (6.10 - 1.00 * e).toFixed(2),
          (4.098 - 1.243 * e).toFixed(3),
          "" + Math.round(10 * e)
        ]);
      }
    };
  });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "RAFT: Recurrent All-Pairs Field Transforms for Optical Flow", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Teed & Deng (ECCV 2020): correlate all pairs once, then refine flow by recurrent lookup", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
