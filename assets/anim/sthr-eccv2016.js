/* Stacked Hourglass (Newell, Yang, Deng - ECCV 2016):
 * Stacked Hourglass Networks for Human Pose Estimation - hourglass module, stacking,
 * intermediate supervision, occlusion/absence analysis - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/sthr-eccv2016.js"></script>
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
  step("Pose estimation reads every joint as a heatmap over pixels, not a coordinate.",
    "Stacked Hourglass - scene 1 of 6: the heatmap view of pose", function (g) {
    var img = S("g", { opacity: 0 }, g);
    S("rect", { x: 70, y: 130, width: 150, height: 200, rx: 8, fill: "#0f151c", stroke: C.line }, img);
    S("circle", { cx: 145, cy: 185, r: 16, fill: "none", stroke: C.dim, "stroke-width": 3 }, img);
    S("line", { x1: 145, y1: 201, x2: 145, y2: 265, stroke: C.dim, "stroke-width": 3 }, img);
    S("line", { x1: 145, y1: 215, x2: 105, y2: 250, stroke: C.dim, "stroke-width": 3 }, img);
    S("line", { x1: 145, y1: 215, x2: 185, y2: 250, stroke: C.dim, "stroke-width": 3 }, img);
    S("line", { x1: 145, y1: 265, x2: 115, y2: 315, stroke: C.dim, "stroke-width": 3 }, img);
    S("line", { x1: 145, y1: 265, x2: 175, y2: 315, stroke: C.dim, "stroke-width": 3 }, img);
    TX(img, 70, 356, "one RGB crop, 256 x 256", { "font-size": 12, fill: C.sub });
    var ar = S("g", { opacity: 0 }, g);
    S("line", { x1: 235, y1: 230, x2: 295, y2: 230, stroke: C.ink, "stroke-width": 2 }, ar);
    S("line", { x1: 287, y1: 224, x2: 297, y2: 230, stroke: C.ink, "stroke-width": 2 }, ar);
    var hm = S("g", { opacity: 0 }, g);
    var hcols = ["elbow", "wrist", "knee"];
    for (var i = 0; i < 3; i++) {
      S("rect", { x: 310 + i * 46, y: 160, width: 36, height: 120, rx: 6, fill: "#0f151c", stroke: C.line }, hm);
      var cx = 328 + i * 46, cy = 195 + i * 25;
      S("circle", { cx: cx, cy: cy, r: 12, fill: "rgba(45,212,167,0.25)" }, hm);
      S("circle", { cx: cx, cy: cy, r: 6, fill: "rgba(45,212,167,0.6)" }, hm);
      S("circle", { cx: cx, cy: cy, r: 2.5, fill: C.teal }, hm);
      TX(hm, 310 + i * 46, 300, hcols[i], { "font-size": 11, fill: C.dim });
    }
    TX(hm, 310, 330, "one heatmap per joint:", { "font-size": 12, fill: C.sub });
    TX(hm, 310, 348, "bright = where the joint is", { "font-size": 12, fill: C.dim });
    var sk = S("g", { opacity: 0 }, g);
    S("line", { x1: 560, y1: 230, x2: 620, y2: 230, stroke: C.ink, "stroke-width": 2 }, sk);
    S("line", { x1: 612, y1: 224, x2: 622, y2: 230, stroke: C.ink, "stroke-width": 2 }, sk);
    S("circle", { cx: 680, cy: 160, r: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, sk);
    S("line", { x1: 680, y1: 170, x2: 680, y2: 215, stroke: C.teal, "stroke-width": 2 }, sk);
    S("line", { x1: 680, y1: 182, x2: 645, y2: 208, stroke: C.teal, "stroke-width": 2 }, sk);
    S("line", { x1: 680, y1: 182, x2: 715, y2: 208, stroke: C.teal, "stroke-width": 2 }, sk);
    S("line", { x1: 680, y1: 215, x2: 652, y2: 258, stroke: C.teal, "stroke-width": 2 }, sk);
    S("line", { x1: 680, y1: 215, x2: 708, y2: 258, stroke: C.teal, "stroke-width": 2 }, sk);
    S("circle", { cx: 645, cy: 208, r: 3, fill: C.orange }, sk);
    S("circle", { cx: 652, cy: 258, r: 3, fill: C.orange }, sk);
    TX(sk, 640, 290, "argmax of each heatmap", { "font-size": 12, fill: C.dim });
    TX(sk, 640, 308, "= skeleton, quarter-pixel refined", { "font-size": 12, fill: C.dim });
    var bul = S("g", { opacity: 0 }, g);
    var lines = ["16 joints, one dense map each (Gaussian target, 1 px std)",
      "no graphical model - context must come from the network",
      "supervision is pixel-wise MSE against the ground-truth map"];
    for (var i = 0; i < lines.length; i++) {
      TX(bul, 70, 408 + i * 26, lines[i], { "font-size": 13, fill: i === 2 ? C.teal : C.sub });
    }
    return {
      update: function (tt) {
        img.setAttribute("opacity", cl01(tt * 3));
        ar.setAttribute("opacity", cl01(tt * 3 - 0.4));
        hm.setAttribute("opacity", cl01(tt * 3 - 0.8));
        sk.setAttribute("opacity", cl01(tt * 3 - 1.2));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.8));
      }
    };
  });
  step("One hourglass pools to 4x4 and back up, fusing skips at every resolution.",
    "Stacked Hourglass - scene 2 of 6: inside a single module (Figure 3)", function (g) {
    var down = S("g", { opacity: 0 }, g);
    var wD = [190, 160, 130, 100, 70], hD = [180, 154, 128, 102, 76];
    var lab = ["64x64", "32x32", "16x16", "8x8", "4x4"];
    for (var i = 0; i < 5; i++) {
      var x = 80 + i * 55, y = 250 - hD[i] / 2;
      S("rect", { x: x, y: y, width: 40, height: hD[i], rx: 5, fill: "#141b23", stroke: C.line }, down);
      TX(down, x + 20, 250 + hD[i] / 2 + 16, lab[i], { "font-size": 11, "text-anchor": "middle", fill: C.dim });
      if (i < 4) S("line", { x1: x + 42, y1: 250, x2: x + 53, y2: 250, stroke: C.sub, "stroke-width": 2 }, down);
    }
    var up = S("g", { opacity: 0 }, g);
    var wU = [100, 130, 160, 190], hU = [102, 128, 154, 180];
    for (i = 0; i < 4; i++) {
      var x2 = 380 + i * 55, y2 = 250 - hU[i] / 2;
      S("rect", { x: x2, y: y2, width: 40, height: hU[i], rx: 5, fill: "#141b23", stroke: C.line }, up);
      if (i < 3) S("line", { x1: x2 + 42, y1: 250, x2: x2 + 53, y2: 250, stroke: C.sub, "stroke-width": 2 }, up);
    }
    S("line", { x1: 345, y1: 250, x2: 378, y2: 250, stroke: C.teal, "stroke-width": 2 }, up);
    var add = S("g", { opacity: 0 }, g);
    var ax = [100, 155, 210, 265];
    for (i = 0; i < 4; i++) {
      S("path", { d: "M " + (ax[i] + 20) + " " + (250 - hD[i] / 2) + " C " + (ax[i] + 20) + " 122, " + (400 + i * 55) + " 122, " + (400 + i * 55) + " " + (250 - hU[i] / 2), fill: "none", stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4 3" }, add);
      S("circle", { cx: 400 + i * 55, cy: 250, r: 8, fill: "#0f151c", stroke: C.orange, "stroke-width": 1.5 }, add);
      S("line", { x1: 396, y1: 250, x2: 404, y2: 250, stroke: C.orange, "stroke-width": 1.5 }, add);
      S("line", { x1: 400, y1: 246, x2: 400, y2: 254, stroke: C.orange, "stroke-width": 1.5 }, add);
    }
    TX(down, 80, 400, "down: conv + max-pool; each branch keeps pre-pool features", { "font-size": 12, fill: C.sub });
    TX(up, 80, 422, "up: nearest-neighbor upsample + elementwise add (orange +)", { "font-size": 12, fill: C.teal });
    TX(add, 80, 444, "dashed arcs: skip lines carry fine detail from the way down", { "font-size": 12, fill: C.orange });
    var out = S("g", { opacity: 0 }, g);
    S("rect", { x: 620, y: 175, width: 55, height: 150, rx: 6, fill: "#0f151c", stroke: C.teal, "stroke-width": 1.5 }, out);
    S("circle", { cx: 647, cy: 230, r: 10, fill: "rgba(45,212,167,0.5)" }, out);
    S("circle", { cx: 647, cy: 272, r: 7, fill: "rgba(45,212,167,0.35)" }, out);
    TX(out, 620, 350, "two 1x1 convs -> heatmaps", { "font-size": 12, fill: C.dim });
    var note = S("g", { opacity: 0 }, g);
    TX(note, 720, 160, "256 features at every box", { "font-size": 13, fill: C.ink });
    TX(note, 720, 184, "every box = a residual module", { "font-size": 12, fill: C.dim });
    TX(note, 720, 208, "(1x1 - 3x3 - 1x1 with shortcut)", { "font-size": 12, fill: C.dim });
    TX(note, 720, 244, "at 4x4, a 3x3 filter sees", { "font-size": 12, fill: C.dim });
    TX(note, 720, 262, "the whole image - global context", { "font-size": 12, fill: C.dim });
    return {
      update: function (tt) {
        down.setAttribute("opacity", cl01(tt * 3));
        up.setAttribute("opacity", cl01(tt * 3 - 0.5));
        add.setAttribute("opacity", cl01(tt * 3 - 1.0));
        out.setAttribute("opacity", cl01(tt * 3 - 1.5));
        note.setAttribute("opacity", cl01(tt * 3 - 1.9));
      }
    };
  });
  step("Stacking re-runs bottom-up, top-down inference, grading every intermediate guess.",
    "Stacked Hourglass - scene 3 of 6: stacking + intermediate supervision (Figure 4)", function (g) {
    var row = S("g", { opacity: 0 }, g);
    for (var i = 0; i < 4; i++) {
      var x = 90 + i * 170;
      S("path", { d: "M " + x + " 200 L " + (x + 55) + " 165 L " + (x + 110) + " 200 L " + (x + 55) + " 235 Z", fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, row);
      TX(row, x + 55, 205, "HG" + (i + 1), { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      S("line", { x1: x + 55, y1: 237, x2: x + 55, y2: 258, stroke: C.orange, "stroke-width": 1.5 }, row);
      S("circle", { cx: x + 55, cy: 270, r: 12, fill: "none", stroke: C.orange, "stroke-width": 2 }, row);
      TX(row, x + 55, 275, "L", { "font-size": 12, "text-anchor": "middle", fill: C.orange });
      if (i < 3) S("line", { x1: x + 112, y1: 200, x2: x + 168, y2: 200, stroke: C.ink, "stroke-width": 2 }, row);
    }
    var dots = S("g", { opacity: 0 }, row);
    TX(dots, 770, 205, "... HG4-7 ...", { "font-size": 13, fill: C.dim });
    var x8 = 830;
    S("path", { d: "M " + x8 + " 200 L " + (x8 + 45) + " 168 L " + (x8 + 90) + " 200 L " + (x8 + 45) + " 232 Z", fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, dots);
    TX(dots, x8 + 45, 205, "HG8", { "font-size": 12, "text-anchor": "middle", fill: C.teal });
    S("line", { x1: x8 + 45, y1: 234, x2: x8 + 45, y2: 258, stroke: C.orange, "stroke-width": 1.5 }, dots);
    S("circle", { cx: x8 + 45, cy: 270, r: 12, fill: "none", stroke: C.orange, "stroke-width": 2 }, dots);
    TX(dots, x8 + 45, 275, "L", { "font-size": 12, "text-anchor": "middle", fill: C.orange });
    var fb = S("g", { opacity: 0 }, g);
    S("path", { d: "M 145 284 C 150 338, 255 338, 312 240", fill: "none", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "4 3" }, fb);
    TX(fb, 430, 305, "loss circle at every output = intermediate supervision", { "font-size": 12, fill: C.dim });
    S("rect", { x: 430, y: 326, width: 470, height: 104, rx: 10, fill: "#141b23", stroke: C.line }, fb);
    TX(fb, 450, 356, "heatmaps --1x1 conv--> added to current + previous features", { "font-size": 13, fill: C.teal });
    TX(fb, 450, 382, "the next stage sees evidence, objection and previous guess", { "font-size": 12, fill: C.dim });
    TX(fb, 450, 408, "mid-network accuracy: 84.6 / 86.5 / 87.1 % (2 / 4 / 8 stacks)", { "font-size": 12, fill: C.ink });
    var nt = S("g", { opacity: 0 }, g);
    var nl = ["weights NOT shared across hourglasses",
      "same GT heatmaps and MSE at all 8 stages"];
    for (var i = 0; i < nl.length; i++) {
      TX(nt, 90, 360 + i * 26, nl[i], { "font-size": 13, fill: C.sub });
    }
    return {
      update: function (tt) {
        row.setAttribute("opacity", cl01(tt * 3));
        dots.setAttribute("opacity", cl01(tt * 3 - 0.6));
        fb.setAttribute("opacity", cl01(tt * 3 - 1.2));
        nt.setAttribute("opacity", cl01(tt * 3 - 1.8));
      }
    };
  });
  step("At the same parameter count, more stacks keep improving: inference, not capacity.",
    "Stacked Hourglass - scene 4 of 6: the stacking ablation (Figure 9)", function (g) {
    var fin = S("g", { opacity: 0 }, g);
    TX(fin, 90, 120, "final-stage validation accuracy (%)", { "font-size": 13, fill: C.sub });
    var rows = [["2 stacks", 87.4], ["4 stacks", 87.8], ["8 stacks", 88.1]];
    for (var i = 0; i < 3; i++) {
      var y = 140 + i * 46;
      TX(fin, 90, y + 16, rows[i][0], { "font-size": 13, fill: C.sub });
      S("rect", { x: 200, y: y, width: (rows[i][1] - 84) * 40, height: 22, rx: 4, fill: C.teal }, fin);
      TX(fin, 208 + (rows[i][1] - 84) * 40, y + 16, rows[i][1].toFixed(1), { "font-size": 13, fill: C.ink });
    }
    var mid = S("g", { opacity: 0 }, g);
    TX(mid, 90, 300, "mid-network accuracy (%) - the gap is the point", { "font-size": 13, fill: C.sub });
    rows = [["2 stacks", 84.6], ["4 stacks", 86.5], ["8 stacks", 87.1]];
    for (i = 0; i < 3; i++) {
      y = 320 + i * 46;
      TX(mid, 90, y + 16, rows[i][0], { "font-size": 13, fill: C.sub });
      S("rect", { x: 200, y: y, width: (rows[i][1] - 84) * 40, height: 22, rx: 4, fill: C.orange }, mid);
      TX(mid, 208 + (rows[i][1] - 84) * 40, y + 16, rows[i][1].toFixed(1), { "font-size": 13, fill: C.ink });
    }
    var side = S("g", { opacity: 0 }, g);
    S("rect", { x: 520, y: 120, width: 380, height: 240, rx: 10, fill: "#141b23", stroke: C.line }, side);
    var sl = ["same total layers, same parameters:",
      "8 x 1 HG  >  4 x 2 HG  >  2 x 4 HG  >  1 x 8 HG",
      "",
      "supervising a single long hourglass",
      "at the end helps far less (Fig. 8, magenta)",
      "early predictions can never be re-evaluated",
      "in global context if they are not graded"];
    for (i = 0; i < sl.length; i++) {
      TX(side, 540, 158 + i * 28, sl[i], { "font-size": 13, fill: i === 1 ? C.teal : C.dim });
    }
    var foot = S("g", { opacity: 0 }, g);
    TX(foot, 90, 480, "87.4 -> 88.1 final and 84.6 -> 87.1 mid: stacked inference does the work", { "font-size": 14, fill: C.ink });
    return {
      update: function (tt) {
        fin.setAttribute("opacity", cl01(tt * 3));
        mid.setAttribute("opacity", cl01(tt * 3 - 0.6));
        side.setAttribute("opacity", cl01(tt * 3 - 1.2));
        foot.setAttribute("opacity", cl01(tt * 3 - 1.8));
      }
    };
  });
  step("State of the art in 2016: MPII 90.9 PCKh@0.5 total, FLIC 99.0 / 97.0 PCK@0.2.",
    "Stacked Hourglass - scene 5 of 6: benchmark results (Tables 1-2)", function (g) {
    var mp = S("g", { opacity: 0 }, g);
    TX(mp, 90, 118, "MPII PCKh@0.5 total (%) - higher better", { "font-size": 13, fill: C.sub });
    var rows = [["Tompson 14", 82.0, "#5b6472"], ["Carreira 15", 81.3, "#5b6472"], ["Pishchulin 15", 82.4, "#5b6472"], ["Hu 15", 82.4, "#5b6472"], ["Wei 16", 88.5, C.blue], ["Ours", 90.9, C.teal]];
    for (var i = 0; i < 6; i++) {
      var y = 138 + i * 46;
      TX(mp, 90, y + 16, rows[i][0], { "font-size": 13, fill: rows[i][2] === C.teal ? C.teal : C.sub });
      S("rect", { x: 210, y: y, width: (rows[i][1] - 75) * 14, height: 22, rx: 4, fill: rows[i][2] }, mp);
      TX(mp, 218 + (rows[i][1] - 75) * 14, y + 16, rows[i][1].toFixed(1), { "font-size": 13, fill: C.ink });
    }
    var ch = S("g", { opacity: 0 }, g);
    var chips = [["99.0", "FLIC elbow PCK@0.2"], ["97.0", "FLIC wrist PCK@0.2"], ["+2.4", "MPII total over Wei et al."], ["75 ms", "one forward pass"]];
    for (i = 0; i < 4; i++) {
      var cx = 145 + i * 225;
      S("rect", { x: cx - 100, y: 428, width: 200, height: 64, rx: 10, fill: "#141b23", stroke: C.line }, ch);
      TX(ch, cx, 456, chips[i][0], { "font-size": 19, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(ch, cx, 478, chips[i][1], { "font-size": 11, "text-anchor": "middle", fill: C.dim });
    }
    return {
      update: function (tt) {
        mp.setAttribute("opacity", cl01(tt * 3));
        ch.setAttribute("opacity", cl01(tt * 3 - 1.2));
      }
    };
  });
  step("Occlusion is the error: the heatmap's own activation flags missing joints.",
    "Stacked Hourglass - scene 6 of 6: visibility and absence (Section 5.2)", function (g) {
    var wr = S("g", { opacity: 0 }, g);
    TX(wr, 90, 120, "wrist, PCKh@0.5 (%) on validation", { "font-size": 13, fill: C.sub });
    var rows = [["visible", 93.6, C.teal], ["all", 85.5, "#5b6472"], ["occluded", 61.1, C.red]];
    for (var i = 0; i < 3; i++) {
      var y = 140 + i * 40;
      TX(wr, 90, y + 15, rows[i][0], { "font-size": 13, fill: C.sub });
      S("rect", { x: 185, y: y, width: (rows[i][1] - 50) * 6.5, height: 20, rx: 4, fill: rows[i][2] }, wr);
      TX(wr, 193 + (rows[i][1] - 50) * 6.5, y + 15, rows[i][1].toFixed(1), { "font-size": 12, fill: C.ink });
    }
    var el = S("g", { opacity: 0 }, g);
    TX(el, 90, 280, "elbow, PCKh@0.5 (%) on validation", { "font-size": 13, fill: C.sub });
    rows = [["visible", 95.1, C.teal], ["all", 90.5, "#5b6472"], ["occluded", 74.0, C.red]];
    for (i = 0; i < 3; i++) {
      y = 300 + i * 40;
      TX(el, 90, y + 15, rows[i][0], { "font-size": 13, fill: C.sub });
      S("rect", { x: 185, y: y, width: (rows[i][1] - 50) * 6.5, height: 20, rx: 4, fill: rows[i][2] }, el);
      TX(el, 193 + (rows[i][1] - 50) * 6.5, y + 15, rows[i][1].toFixed(1), { "font-size": 12, fill: C.ink });
    }
    var au = S("g", { opacity: 0 }, g);
    S("rect", { x: 520, y: 120, width: 380, height: 200, rx: 10, fill: "#141b23", stroke: C.line }, au);
    TX(au, 540, 156, "annotation-presence AUC (PR curves)", { "font-size": 14, fill: C.ink });
    TX(au, 540, 188, "threshold mean heatmap activation:", { "font-size": 12, fill: C.dim });
    TX(au, 540, 222, "knee  92.1", { "font-size": 17, "font-weight": 700, fill: C.teal });
    TX(au, 540, 250, "ankle  96.0", { "font-size": 17, "font-weight": 700, fill: C.teal });
    TX(au, 540, 284, "16.1% of knees, 28.4% of ankles lack GT", { "font-size": 12, fill: C.dim });
    TX(au, 540, 304, "all-zero GT teaches the net that absence is learnable", { "font-size": 12, fill: C.dim });
    var foot = S("g", { opacity: 0 }, g);
    TX(foot, 90, 460, "a pose net that knows when a joint is not there - free occlusion detection", { "font-size": 14, fill: C.teal });
    return {
      update: function (tt) {
        wr.setAttribute("opacity", cl01(tt * 3));
        el.setAttribute("opacity", cl01(tt * 3 - 0.5));
        au.setAttribute("opacity", cl01(tt * 3 - 1.1));
        foot.setAttribute("opacity", cl01(tt * 3 - 1.7));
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
TX(svg, 40, 54, "Stacked Hourglass Networks for Human Pose Estimation", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Newell et al. - ECCV 2016 - repeated bottom-up, top-down inference with intermediate supervision", { "font-size": 15, fill: C.sub });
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
