/* Simple Copy-Paste (CVPR 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/copy-paste-cvpr2021.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* deterministic PRNG so every visitor sees the same scene */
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
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* shared mini "image" panel: dark rect + faint border */
  function imagePanel(g, x, y, w, h, fill) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: fill || "#16202b", stroke: C.line, "stroke-width": 1 }, g);
  }
  /* stick-figure player */
  function player(g, x, y, col) {
    S("circle", { cx: x, cy: y - 13, r: 6, fill: col }, g);
    S("rect", { x: x - 6, y: y - 6, width: 12, height: 18, rx: 4, fill: col }, g);
  }
  /* minimal giraffe at local origin; returns the group (caller sets transform) */
  function giraffe(parent, col) {
    var grp = S("g", null, parent);
    S("rect", { x: -18, y: 6, width: 5, height: 16, fill: col }, grp);
    S("rect", { x: -8, y: 6, width: 5, height: 16, fill: col }, grp);
    S("rect", { x: 4, y: 6, width: 5, height: 16, fill: col }, grp);
    S("rect", { x: 13, y: 6, width: 5, height: 16, fill: col }, grp);
    S("ellipse", { cx: 0, cy: 0, rx: 24, ry: 12, fill: col }, grp);
    S("rect", { x: 15, y: -40, width: 9, height: 42, rx: 3, fill: col }, grp);
    S("ellipse", { cx: 23, cy: -44, rx: 9, ry: 6, fill: col }, grp);
    return grp;
  }

  /* ============ scene 1 — the paste itself ============ */
  step("Copy-Paste: cut objects out of one image and paste them into another.",
    "The pasted object's label moves with it — fully covered objects are dropped, partial ones clipped.",
    function (g) {
      /* destination: soccer field */
      imagePanel(g, 70, 140, 260, 200, "#13241b");
      S("line", { x1: 200, y1: 140, x2: 200, y2: 340, stroke: "#2c4a38", "stroke-width": 2 }, g);
      S("circle", { cx: 200, cy: 240, r: 34, fill: "none", stroke: "#2c4a38", "stroke-width": 2 }, g);
      TX(g, 200, 368, "I\u2081 — destination (labeled)", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      player(g, 120, 262, C.blue);
      player(g, 300, 205, C.blue);
      /* source panel with giraffe + ball */
      imagePanel(g, 620, 140, 260, 200, "#1a1626");
      var src = giraffe(g, C.orange);
      src.setAttribute("transform", "translate(700,250) scale(0.9)");
      S("circle", { cx: 830, cy: 300, r: 8, fill: "#cfd8e3" }, g);
      TX(g, 750, 368, "I\u2082 — source (object + mask)", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var mask = S("rect", { x: 668, y: 196, width: 70, height: 88, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      /* flight path */
      var path = S("line", { x1: 612, y1: 236, x2: 460, y2: 236, stroke: C.sub, "stroke-width": 2, "stroke-dasharray": "5 6", opacity: 0 }, g);
      var pathTx = TX(g, 486, 214, "random location", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      /* the flying copy */
      var mv = giraffe(g, C.orange);
      mv.setAttribute("opacity", 0);
      /* GT box that lands with the paste */
      var gtBox = S("rect", { x: 236, y: 168, width: 88, height: 106, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      var gtTx = TX(g, 280, 160, "giraffe", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      /* clipping note for the occluded player */
      var clipBox = S("rect", { x: 296, y: 186, width: 26, height: 34, rx: 4, fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "4 4", opacity: 0 }, g);
      var clipTx = TX(g, 480, 420, "pasted object overlaps a player → its ground truth is clipped to the visible part", { "font-size": 15, fill: C.red, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          mask.setAttribute("opacity", clamp(e * 4, 0, 1) * 0.9);
          path.setAttribute("opacity", clamp(e * 3 - 0.4, 0, 1) * 0.8);
          pathTx.setAttribute("opacity", clamp(e * 3 - 0.6, 0, 1));
          var k = ease(clamp((e - 0.3) / 0.35, 0, 1));
          mv.setAttribute("opacity", clamp(e * 5 - 0.6, 0, 1));
          mv.setAttribute("transform", "translate(" + lerp(700, 268, k) + "," + lerp(250, 232, k) + ") scale(" + lerp(0.9, 0.75, k) + ")");
          gtBox.setAttribute("opacity", clamp(e * 4 - 2.4, 0, 1));
          gtTx.setAttribute("opacity", clamp(e * 4 - 2.6, 0, 1));
          clipBox.setAttribute("opacity", clamp(e * 4 - 2.8, 0, 1));
          clipTx.setAttribute("opacity", clamp(e * 4 - 3, 0, 1));
        }
      };
    });

  /* ============ scene 2 — scale jitter is the key ============ */
  step("Long scale jitter on the main image is what makes the gain appear.",
    "Main/pasted jitter → box AP (Table 11): LSJ on the destination drives 50.0 vs 47.7.",
    function (g) {
      var x0 = 140, x1 = 720;
      function px(v) { return x0 + (v / 2.2) * (x1 - x0); }
      S("line", { x1: x0, y1: 214, x2: x1, y2: 214, stroke: C.line, "stroke-width": 2 }, g);
      var v, i;
      for (v = 0; v <= 2; v += 0.5) {
        S("line", { x1: px(v), y1: 208, x2: px(v), y2: 220, stroke: C.dim, "stroke-width": 1.5 }, g);
        TX(g, px(v), 240, v.toFixed(1), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 430, 168, "resize scale factor", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      /* SSJ band */
      var ssj = S("rect", { x: px(0.8), y: 262, width: px(1.25) - px(0.8), height: 26, rx: 6, fill: C.grey, opacity: 0 }, g);
      var ssjTx = TX(g, (px(0.8) + px(1.25)) / 2, 259, "SSJ  [0.8, 1.25]", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ssjNote = TX(g, (px(0.8) + px(1.25)) / 2, 308, "narrow: default jitter", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      /* LSJ band */
      var lsj = S("rect", { x: px(0.1), y: 352, width: px(2.0) - px(0.1), height: 26, rx: 6, fill: C.teal, opacity: 0 }, g);
      var lsjTx = TX(g, (px(0.1) + px(2.0)) / 2, 342, "LSJ  [0.1, 2.0]  — shrink → gray padding, enlarge → crop", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      /* result strip (Table 11) */
      var rows = [
        ["SSJ / SSJ", "48.1", C.sub],
        ["SSJ / LSJ", "47.7", C.sub],
        ["LSJ / SSJ", "49.7", C.sub],
        ["LSJ / LSJ", "50.0", C.teal]
      ];
      var rowEls = [], j;
      for (j = 0; j < rows.length; j++) {
        var ry = 412 + j * 21;
        var a = TX(g, 600, ry, rows[j][0] + "   box AP " + rows[j][1], { "font-size": 15, fill: rows[j][2], "text-anchor": "end", opacity: 0 });
        rowEls.push(a);
      }
      var note = TX(g, 620, 320, "Table 11", { "font-size": 13, fill: C.dim, "text-anchor": "end", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t), k1 = ease(clamp(e * 2.4, 0, 1)), k2 = ease(clamp(e * 2.4 - 0.7, 0, 1));
          ssj.setAttribute("opacity", k1 * 0.9);
          ssjTx.setAttribute("opacity", k1);
          ssjNote.setAttribute("opacity", k1 * 0.9);
          lsj.setAttribute("opacity", k2);
          lsjTx.setAttribute("opacity", k2);
          note.setAttribute("opacity", k2);
          for (i = 0; i < rowEls.length; i++) rowEls[i].setAttribute("opacity", clamp(e * 4 - 2.2 - i * 0.3, 0, 1));
        }
      };
    });

  /* ============ scene 3 — data efficiency ============ */
  step("75% of the data with Copy-Paste matches 100% without it.",
    "Box AP vs fraction of COCO training data: +6.9 over SSJ at 10% (Figure 1, §4.3).",
    function (g) {
      var x0 = 140, x1 = 800, yTop = 150, yBase = 420;
      function px(p) { return x0 + (p / 100) * (x1 - x0); }
      function py(ap) { return yBase - ((ap - 28) / 24) * (yBase - yTop); }
      S("line", { x1: x0, y1: yBase, x2: x1, y2: yBase, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: x0, y1: yTop, x2: x0, y2: yBase, stroke: C.line, "stroke-width": 2 }, g);
      var ticks = [0, 10, 25, 50, 75, 100], i;
      for (i = 0; i < ticks.length; i++) {
        S("line", { x1: px(ticks[i]), y1: yBase, x2: px(ticks[i]), y2: yBase + 6, stroke: C.dim, "stroke-width": 1.5 }, g);
        TX(g, px(ticks[i]), yBase + 24, ticks[i] + "%", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 470, yBase + 48, "fraction of COCO training data", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, x0 - 12, yTop + 4, "AP", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      var ssjPts = [[2.5, 30], [10, 34], [25, 38.5], [50, 43], [75, 45.8], [100, 48]];
      var cpPts = [[2.5, 32.5], [10, 40.9], [25, 44.8], [50, 47.3], [75, 48.2], [100, 49.6]];
      function mkLine(pts, col) {
        var s = pts.map(function (p) { return px(p[0]) + "," + py(p[1]); }).join(" ");
        var ln = S("polyline", { points: s, fill: "none", stroke: col, "stroke-width": 3, "stroke-linecap": "round" }, g);
        var len = 0, j;
        for (j = 1; j < pts.length; j++)
          len += Math.hypot(px(pts[j][0]) - px(pts[j - 1][0]), py(pts[j][1]) - py(pts[j - 1][1]));
        ln.setAttribute("stroke-dasharray", len);
        ln.setAttribute("stroke-dashoffset", len);
        return { ln: ln, len: len };
      }
      var lSSJ = mkLine(ssjPts, C.grey), lCP = mkLine(cpPts, C.teal);
      /* legend */
      S("line", { x1: 170, y1: 160, x2: 206, y2: 160, stroke: C.teal, "stroke-width": 3 }, g);
      TX(g, 214, 165, "Copy-Paste + LSJ", { "font-size": 14, fill: C.sub });
      S("line", { x1: 170, y1: 184, x2: 206, y2: 184, stroke: C.grey, "stroke-width": 3 }, g);
      TX(g, 214, 189, "SSJ baseline", { "font-size": 14, fill: C.sub });
      /* annotations */
      var vline = S("line", { x1: px(10), y1: py(40.9), x2: px(10), y2: py(34), stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4 4", opacity: 0 }, g);
      var gainTx = TX(g, px(10) + 14, py(37.5), "+6.9 box AP at 10% data", { "font-size": 15, "font-weight": 700, fill: C.orange, opacity: 0 });
      gainTx.setAttribute("opacity", 0);
      var hline = S("line", { x1: px(75), y1: py(48), x2: px(100), y2: py(48), stroke: C.purple, "stroke-width": 1.5, "stroke-dasharray": "4 4", opacity: 0 }, g);
      var vline2 = S("line", { x1: px(75), y1: py(48), x2: px(75), y2: yBase, stroke: C.purple, "stroke-width": 1.5, "stroke-dasharray": "4 4", opacity: 0 }, g);
      var eqTx = TX(g, px(75) - 8, py(48) - 12, "75% with CP ≈ 100% without", { "font-size": 15, "font-weight": 700, fill: C.purple, "text-anchor": "end", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          lSSJ.ln.setAttribute("stroke-dashoffset", lSSJ.len * (1 - ease(clamp(e * 1.8, 0, 1))));
          lCP.ln.setAttribute("stroke-dashoffset", lCP.len * (1 - ease(clamp(e * 1.8 - 0.5, 0, 1))));
          vline.setAttribute("opacity", clamp(e * 2 - 0.9, 0, 1));
          gainTx.setAttribute("opacity", clamp(e * 2 - 0.9, 0, 1));
          hline.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          vline2.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          eqTx.setAttribute("opacity", clamp(e * 2 - 1.1, 0, 1));
        }
      };
    });

  /* ============ scene 4 — self-training stacks ============ */
  step("Self-training and Copy-Paste are additive.",
    "COCO val2017 box AP, EfficientNet-B7 + FPN, 640 (Table 2).",
    function (g) {
      var bars = [
        ["baseline", 48.5, C.grey],
        ["+self-training", 50.0, C.blue],
        ["+Copy-Paste", 50.0, C.blue],
        ["+both", 51.4, C.teal]
      ];
      var base = 410, sc = 26, els = [], i;
      S("line", { x1: 150, y1: base, x2: 810, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      for (i = 0; i < bars.length; i++) {
        var bx = 190 + i * 165, h = (bars[i][1] - 45) * sc;
        var r = S("rect", { x: bx, y: base, width: 104, height: 0, rx: 4, fill: bars[i][2] }, g);
        var vt = TX(g, bx + 52, base - h - 12, bars[i][1].toFixed(1), { "font-size": 18, "font-weight": 800, fill: bars[i][2] === C.grey ? C.sub : bars[i][2], "text-anchor": "middle", opacity: 0 });
        TX(g, bx + 52, base + 26, bars[i][0], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        els.push({ r: r, vt: vt, h: h });
      }
      var callout = TX(g, 480, 170, "each trick alone: +1.5 · together: +2.9 — the gains stack", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < els.length; i++) {
            var k = ease(clamp(e * 2.4 - i * 0.35, 0, 1));
            els[i].r.setAttribute("height", els[i].h * k);
            els[i].r.setAttribute("y", base - els[i].h * k);
            els[i].vt.setAttribute("opacity", clamp(e * 3 - 0.8 - i * 0.35, 0, 1));
          }
          callout.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
        }
      };
    });

  /* ============ scene 5 — LVIS rare categories ============ */
  step("On LVIS the gain concentrates in rare categories.",
    "LVIS v1.0 val, two-stage EfficientNet-B7 + NAS-FPN (Table 7).",
    function (g) {
      var bars = [
        ["baseline", 26.0, C.grey],
        ["2020 winner \u2020", 28.5, C.orange],
        ["+ Copy-Paste", 32.1, C.teal]
      ];
      var base = 420, sc = 17, els = [], i;
      S("line", { x1: 190, y1: base, x2: 660, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      for (i = 0; i < bars.length; i++) {
        var bx = 220 + i * 140, h = (bars[i][1] - 22) * sc;
        var r = S("rect", { x: bx, y: base, width: 96, height: 0, rx: 4, fill: bars[i][2] }, g);
        var vt = TX(g, bx + 48, base - h - 12, bars[i][1].toFixed(1), { "font-size": 18, "font-weight": 800, fill: bars[i][2] === C.grey ? C.sub : bars[i][2], "text-anchor": "middle", opacity: 0 });
        TX(g, bx + 48, base + 26, bars[i][0], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        els.push({ r: r, vt: vt, h: h });
      }
      TX(g, 420, 480, "AP_r (rare)   ·   \u2020 LVIS Challenge 2020 winner", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var arrow = S("line", { x1: 364 + 48, y1: base - (28.5 - 22) * sc - 44, x2: 500 + 48, y2: base - (32.1 - 22) * sc - 38, stroke: C.teal, "stroke-width": 2, "marker-end": "url(#cpArrow)", opacity: 0 }, g);
      var badge = TX(g, 470, 170, "+3.6 AP_r over the 2020 winner", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var side = TX(g, 700, 260, "overall AP\ngoes 34.7 → 38.1", { "font-size": 15, fill: C.sub, opacity: 0 });
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "cpArrow", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
      S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.teal }, mk);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < els.length; i++) {
            var k = ease(clamp(e * 2.6 - i * 0.4, 0, 1));
            els[i].r.setAttribute("height", els[i].h * k);
            els[i].r.setAttribute("y", base - els[i].h * k);
            els[i].vt.setAttribute("opacity", clamp(e * 3 - 0.9 - i * 0.4, 0, 1));
          }
          arrow.setAttribute("opacity", clamp(e * 3 - 1.9, 0, 1));
          side.setAttribute("opacity", clamp(e * 3 - 1.9, 0, 1));
          badge.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline: COCO test-dev ============ */
  step("New state of the art: 57.3 box / 49.1 mask AP on COCO test-dev.",
    "Mask AP on test-dev, no test-time augmentation, no ensembling (Table 4).",
    function (g) {
      var bars = [
        ["SpineNet-190", 46.3, C.grey],
        ["DetectoRS \u2020", 48.5, C.blue],
        ["Ours +ST+CP", 49.1, C.teal]
      ];
      var base = 400, sc = 34, els = [], i;
      S("line", { x1: 100, y1: base, x2: 560, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      for (i = 0; i < bars.length; i++) {
        var bx = 130 + i * 150, h = (bars[i][1] - 44) * sc;
        var r = S("rect", { x: bx, y: base, width: 100, height: 0, rx: 4, fill: bars[i][2] }, g);
        var vt = TX(g, bx + 50, base - h - 12, bars[i][1].toFixed(1), { "font-size": 19, "font-weight": 800, fill: bars[i][2] === C.grey ? C.sub : bars[i][2], "text-anchor": "middle", opacity: 0 });
        TX(g, bx + 50, base + 26, bars[i][0], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        els.push({ r: r, vt: vt, h: h });
      }
      TX(g, 330, 452, "mask AP (COCO test-dev)   ·   \u2020 uses TTA", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* headline number */
      var big = TX(g, 760, 240, "57.3", { "font-size": 64, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var bigSub = TX(g, 760, 272, "box AP — state of the art", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var bigSub2 = TX(g, 760, 296, "no TTA · no ensembling", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      S("line", { x1: 590, y1: 330, x2: 930, y2: 330, stroke: C.line, "stroke-width": 1 }, g).setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < els.length; i++) {
            var k = ease(clamp(e * 2.6 - i * 0.4, 0, 1));
            els[i].r.setAttribute("height", els[i].h * k);
            els[i].r.setAttribute("y", base - els[i].h * k);
            els[i].vt.setAttribute("opacity", clamp(e * 3 - 0.9 - i * 0.4, 0, 1));
          }
          big.setAttribute("opacity", clamp(e * 3 - 1.8, 0, 1));
          bigSub.setAttribute("opacity", clamp(e * 3 - 2.1, 0, 1));
          bigSub2.setAttribute("opacity", clamp(e * 3 - 2.4, 0, 1));
        }
      };
    });

  /* ============ mount: scenes, controls, URL step ============ */
  function mount(el) {
    if (!el) return;
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Copy-Paste for instance segmentation", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Cut objects out of one image, paste them into another — labels move with the pixels.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = [], apis = [], i;
    for (i = 0; i < STEPS.length; i++) {
      var gs = S("g", { display: "none" }, svg);
      scenes.push(gs);
      apis.push(STEPS[i].build(gs));
    }

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    var st = document.createElement("style");
    st.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;color:#e8eef4;background:#1c2530;border:1px solid #2c3947;border-radius:10px;cursor:pointer;font-family:inherit}" +
      ".pwa-ctl button:hover{background:#243040}" +
      ".pwa-nav{background:#3b82f6 !important;color:#ffffff !important;border-color:#3b82f6 !important}" +
      ".pwa-play{background:#2dd4bf !important;color:#04231c !important;border-color:#2dd4bf !important}";
    root.appendChild(st);
    var prevB = document.createElement("button"); prevB.textContent = "◀ Prev";
    var playB = document.createElement("button"); playB.textContent = "Pause"; playB.className = "pwa-play";
    var nextB = document.createElement("button"); nextB.textContent = "Next ▶"; nextB.className = "pwa-nav";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);

    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var q = null;
    try { q = parseInt(new URLSearchParams(location.search).get("step"), 10); } catch (e) { q = null; }
    if (q && q >= 1 && q <= STEPS.length) { idx = q - 1; t = 1; playing = false; }
    var reduced = false;
    try { reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { }
    if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i2 = 0; i2 < scenes.length; i2++) scenes[i2].setAttribute("display", i2 === idx ? "inline" : "none");
      apis[idx].update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      playB.textContent = playing ? "Pause" : "Play";
    }
    function tick(now) {
      raf = requestAnimationFrame(tick);
      var dt = last ? now - last : 16; last = now;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % STEPS.length; }
      render();
    }
    prevB.addEventListener("click", function () { idx = (idx - 1 + STEPS.length) % STEPS.length; t = playing ? 0 : 1; render(); });
    nextB.addEventListener("click", function () { idx = (idx + 1) % STEPS.length; t = playing ? 0 : 1; render(); });
    playB.addEventListener("click", function () { playing = !playing; if (playing && t >= 1) t = 0; render(); });
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); root.remove(); };
  }

  window.PaperAnim = { mount: mount };
})();