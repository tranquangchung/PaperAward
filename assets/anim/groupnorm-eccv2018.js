/* Group Normalization — ECCV 2018 (Wu & He, Facebook AI Research).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/dust3r-cvpr2024.js.
 * Usage: <script src="assets/anim/groupnorm-eccv2018.js"></script>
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
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z", fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }  /* ================= Scene 1 — the problem: BN needs a big batch ================= */
  step("BatchNorm pools statistics over the whole batch",
    "With 2 images/GPU, per-channel mean/variance are noisy estimates — ResNet-50 error jumps 23.6% to 34.7%.",
    function (g) {
      var pl = panel(g, 40, 118, 420, 348, { title: "BatchNorm: statistic from the whole batch" });
      /* tensor cube: 2 back slices + gridded front face, channel column highlighted */
      var px = 92, py = 190, cw = 30, chh = 26, cols = 5, rows = 4;
      var W = cols * cw, H = rows * chh;
      var slices = [];
      for (var k = 2; k >= 1; k--) {
        slices.push(S("rect", { x: px + k * 9, y: py - k * 9, width: W, height: H,
          fill: "#10161d", stroke: C.line, "stroke-width": 1.2 }, pl));
      }
      S("rect", { x: px, y: py, width: W, height: H, fill: "#131a22", stroke: "#33404e", "stroke-width": 1.5 }, pl);
      for (var c = 1; c < cols; c++)
        S("line", { x1: px + c * cw, y1: py, x2: px + c * cw, y2: py + H, stroke: C.line, "stroke-width": 1 }, pl);
      for (var r = 1; r < rows; r++)
        S("line", { x1: px, y1: py + r * chh, x2: px + W, y2: py + r * chh, stroke: C.line, "stroke-width": 1 }, pl);
      /* highlighted channel column on front face + top segments on each slice */
      var hlCol = 3;
      S("rect", { x: px + hlCol * cw, y: py, width: cw, height: H, fill: C.blue, opacity: 0.5 }, pl);
      for (var k2 = 1; k2 <= 2; k2++)
        S("rect", { x: px + k2 * 9 + hlCol * cw, y: py - k2 * 9 - 5, width: cw, height: 5,
          fill: C.blue, opacity: 0.65 }, pl);
      TX(pl, px + W + 26, py + 30, "channel", { fill: C.blue, "font-size": 15 });
      TX(pl, px + W + 26, py + 50, "i_C", { fill: C.blue, "font-size": 15 });
      TX(pl, px + W + 26, py + 78, "of every", { fill: C.sub, "font-size": 14 });
      TX(pl, px + W + 26, py + 96, "image", { fill: C.sub, "font-size": 14 });
      var big = TX(pl, 70, 345, "μ, σ pooled over (N, H, W): all N images", { fill: C.ink, "font-size": 15 });
      var small = S("g", { opacity: 0 }, pl);
      S("rect", { x: 70, y: 362, width: 26, height: 20, fill: "#131a22", stroke: "#33404e" }, small);
      S("rect", { x: 100, y: 362, width: 26, height: 20, fill: "#131a22", stroke: "#33404e" }, small);
      TX(small, 138, 378, "batch = 2 images/GPU  →  μ, σ are noisy", { fill: C.red, "font-size": 15 });
      TX(small, 70, 412, "detection / segmentation / video all run", { fill: C.sub, "font-size": 14 });
      TX(small, 70, 432, "here: 1–4 images per GPU", { fill: C.sub, "font-size": 14 });

      /* right: error-vs-batch curve (data from Table 2 / Figure 1) */
      var pr = panel(g, 490, 118, 430, 348, { title: "ResNet-50 ImageNet error vs batch size" });
      var xs = [545, 623, 701, 779, 857], labs = ["32", "16", "8", "4", "2"], errs = [23.6, 23.7, 24.8, 27.3, 34.7];
      S("line", { x1: 525, y1: 430, x2: 890, y2: 430, stroke: C.line, "stroke-width": 1.5 }, pr);
      S("line", { x1: 525, y1: 160, x2: 525, y2: 430, stroke: C.line, "stroke-width": 1.5 }, pr);
      TX(pr, 505, 175, "36", { "font-size": 13, "text-anchor": "end" });
      TX(pr, 505, 305, "28", { "font-size": 13, "text-anchor": "end" });
      TX(pr, 505, 435, "20", { "font-size": 13, "text-anchor": "end" });
      TX(pr, 545, 455, "32", { "font-size": 14, "text-anchor": "middle" });
      TX(pr, 857, 455, "2", { "font-size": 14, "text-anchor": "middle" });
      TX(pr, 700, 455, "images / GPU  →", { "font-size": 14, "text-anchor": "middle" });
      function yE(e) { return 430 - (e - 20) * (270 / 16); }
      var pts = errs.map(function (e, i) { return xs[i] + "," + yE(e); }).join(" ");
      var poly = S("polyline", { points: pts, fill: "none", stroke: C.red, "stroke-width": 3.5,
        "stroke-linecap": "round", "stroke-linejoin": "round" }, pr);
      var dots = errs.map(function (e, i) {
        return S("circle", { cx: xs[i], cy: yE(e), r: 5, fill: C.red, opacity: 0 }, pr);
      });
      var l1 = TX(pr, xs[0] - 4, yE(23.6) - 14, "23.6%", { fill: C.ink, "font-size": 15, opacity: 0 });
      var l2 = TX(pr, xs[4] - 8, yE(34.7) - 14, "34.7%", { fill: C.red, "font-size": 16, "font-weight": 700, opacity: 0 });
      var note = TX(pr, 700, 200, "the curve of Figure 1", { fill: C.dim, "font-size": 14, "text-anchor": "middle", opacity: 0 });
      var total = poly.getTotalLength ? 0 : 0;
      return {
        update: function (t) {
          var e1 = ease(t / 0.3);
          big.setAttribute("opacity", e1);
          small.setAttribute("opacity", ease((t - 0.25) / 0.25));
          /* draw polyline progressively via dash trick on a fixed length */
          var L = 700;
          poly.setAttribute("stroke-dasharray", L);
          poly.setAttribute("stroke-dashoffset", L * (1 - ease((t - 0.2) / 0.5)));
          var dv = ease((t - 0.55) / 0.3);
          for (var i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", dv);
          l1.setAttribute("opacity", ease((t - 0.6) / 0.2));
          l2.setAttribute("opacity", ease((t - 0.75) / 0.2));
          note.setAttribute("opacity", ease((t - 0.85) / 0.15));
        }
      };
    });

  /* ================= Scene 2 — one family, four pooling scopes ================= */
  /* draws a small (N,C,H,W)-style tensor; hl: {kind:'col'|'all'|'cell'|'band', c0,c1,r} */
  function tensorFig(g, px, py, hl, color) {
    var cols = 6, rows = 5, cw = 21, chh = 17;
    var W = cols * cw, H = rows * chh;
    for (var k = 2; k >= 1; k--)
      S("rect", { x: px + k * 7, y: py - k * 7, width: W, height: H,
        fill: "#10161d", stroke: C.line, "stroke-width": 1.1 }, g);
    S("rect", { x: px, y: py, width: W, height: H, fill: "#131a22", stroke: "#33404e", "stroke-width": 1.4 }, g);
    for (var c = 1; c < cols; c++)
      S("line", { x1: px + c * cw, y1: py, x2: px + c * cw, y2: py + H, stroke: C.line, "stroke-width": 0.8 }, g);
    for (var r = 1; r < rows; r++)
      S("line", { x1: px, y1: py + r * chh, x2: px + W, y2: py + r * chh, stroke: C.line, "stroke-width": 0.8 }, g);
    if (hl.kind === "all")
      S("rect", { x: px, y: py, width: W, height: H, fill: color, opacity: 0.4 }, g);
    if (hl.kind === "col" || hl.kind === "band")
      S("rect", { x: px + hl.c0 * cw, y: py, width: (hl.c1 - hl.c0 + 1) * cw, height: H,
        fill: color, opacity: 0.5 }, g);
    if (hl.kind === "cell")
      S("rect", { x: px + hl.c0 * cw, y: py + hl.r * chh, width: cw, height: chh,
        fill: color, opacity: 0.6 }, g);
    if (hl.kind === "col" || hl.kind === "band") {
      var wSeg = (hl.c1 - hl.c0 + 1) * cw;
      for (var k2 = 1; k2 <= 2; k2++)
        S("rect", { x: px + k2 * 7 + hl.c0 * cw, y: py - k2 * 7 - 4.5, width: wSeg, height: 4.5,
          fill: color, opacity: 0.7 }, g);
    }
  }
  step("BN, LN, IN, GN: same recipe, different pooling scope",
    "The set S each statistic pools over is the only difference; blue entries share one mean/variance (Fig. 2).",
    function (g) {
      TX(g, 480, 128, "Each method normalizes  x̂ = (x − μ)/σ , then rescales — they differ only in which entries enter μ, σ",
        { "font-size": 16, "text-anchor": "middle", fill: C.sub });
      var defs = [
        { name: "BatchNorm", hl: { kind: "col", c0: 3, c1: 3 }, s1: "pool over (N, H, W)", s2: "one channel, whole batch", color: C.blue },
        { name: "LayerNorm", hl: { kind: "all" }, s1: "pool over (C, H, W)", s2: "one image, all channels", color: C.orange },
        { name: "InstanceNorm", hl: { kind: "cell", c0: 2, r: 1 }, s1: "pool over (H, W)", s2: "one channel, one image", color: C.red },
        { name: "GroupNorm", hl: { kind: "band", c0: 2, c1: 3 }, s1: "pool (C/G, H, W) per group", s2: "per image — this paper", color: C.teal }
      ];
      var groups = [];
      for (var i = 0; i < 4; i++) {
        var px = 42 + i * 228;
        var pg = S("g", { opacity: 0 }, g);
        var rect = S("rect", { x: px, y: 150, width: 205, height: 270, rx: 10,
          fill: "#141b23", stroke: i === 3 ? C.teal : C.line, "stroke-width": i === 3 ? 2.5 : 1.5 }, pg);
        TX(pg, px + 102, 178, defs[i].name, { "font-size": 18, "font-weight": 800, "text-anchor": "middle",
          fill: i === 3 ? C.teal : C.ink });
        tensorFig(pg, px + 42, 240, defs[i].hl, defs[i].color);
        TX(pg, px + 102, 360, defs[i].s1, { "font-size": 14, "text-anchor": "middle", fill: C.sub });
        TX(pg, px + 102, 382, defs[i].s2, { "font-size": 14, "text-anchor": "middle",
          fill: i === 3 ? C.teal : C.dim });
        groups.push(pg);
      }
      var badge = TX(g, 620, 440, "GN keeps C/G channels together — batch-independent",
        { "font-size": 15, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 462, "N = batch  ·  C = channels  ·  (H, W) = spatial axes — blue entries share one mean and variance",
        { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++)
            groups[i].setAttribute("opacity", ease((t - i * 0.16) / 0.22));
          badge.setAttribute("opacity", ease((t - 0.72) / 0.25));
        }
      };
    });  /* ================= Scene 3 — the mechanism: groups, per image ================= */
  step("GroupNorm: per image, pool channels within groups",
    "Eq. (7): S = channels in the same group, same image; then normalize (Eq. 1) and rescale (Eq. 6).",
    function (g) {
      TX(g, 480, 120, "One image's C channels are cut into G contiguous groups",
        { "font-size": 17, "text-anchor": "middle", fill: C.ink });
      var gc = [C.teal, C.blue, C.orange, "#8896a5"];
      var names = ["g = 1", "g = 2", "g = 3", "g = 4"];
      var sw = 130, gap = 20, x0 = 100, y0 = 165, sh = 52;
      var cells = [];
      for (var gi = 0; gi < 4; gi++) {
        var gx = x0 + gi * (sw + gap);
        var grp = S("g", { opacity: 0 }, g);
        for (var c = 0; c < 4; c++) {
          S("rect", { x: gx + c * (sw / 4), y: y0, width: sw / 4 - 3, height: sh, rx: 4,
            fill: gc[gi], opacity: 0.28 + 0.14 * c, stroke: gc[gi], "stroke-width": 1.2 }, grp);
        }
        TX(grp, gx + sw / 2, y0 + sh + 26, names[gi], { "font-size": 15, "text-anchor": "middle", fill: gc[gi] });
        cells.push(grp);
      }
      /* highlight group 2 (channels 4-7) */
      var hx = x0 + 1 * (sw + gap);
      var hl = S("g", { opacity: 0 }, g);
      S("rect", { x: hx - 6, y: y0 - 6, width: sw + 12, height: sh + 12, rx: 8,
        fill: "none", stroke: C.ink, "stroke-width": 2, "stroke-dasharray": "6 4" }, hl);
      TX(hl, hx + sw / 2, y0 - 14, "image n:  μ, σ over (C/G) × H × W",
        { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      var st = TX(hl, hx + sw / 2, y0 + sh + 52, "no other image is ever consulted",
        { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      /* formula chips */
      var chips = S("g", { opacity: 0 }, g);
      var chipDefs = [
        { t: "S = same group, same image (Eq. 7)", w: 300 },
        { t: "x̂ = (x − μ) / σ (Eq. 1)", w: 240 },
        { t: "y = γ x̂ + β (Eq. 6)", w: 210 }
      ];
      var cx = 75;
      for (var i = 0; i < 3; i++) {
        S("rect", { x: cx, y: 330, width: chipDefs[i].w, height: 44, rx: 8,
          fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, chips);
        TX(chips, cx + chipDefs[i].w / 2, 358, chipDefs[i].t,
          { "font-size": 15, "text-anchor": "middle", fill: C.ink });
        cx += chipDefs[i].w + 20;
      }
      var note = TX(g, 480, 420, "default G = 32  ·  G = 1 → LayerNorm  ·  1 channel per group → InstanceNorm",
        { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var drop = TX(g, 480, 452, "Drop-in for BN inside any residual block — nothing else changes",
        { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++)
            cells[i].setAttribute("opacity", ease((t - i * 0.08) / 0.18));
          hl.setAttribute("opacity", ease((t - 0.38) / 0.2));
          chips.setAttribute("opacity", ease((t - 0.62) / 0.2));
          note.setAttribute("opacity", ease((t - 0.8) / 0.15));
          drop.setAttribute("opacity", ease((t - 0.88) / 0.12));
        }
      };
    });

  /* ================= Scene 4 — the ablation: where G sits ================= */
  step("Grouping is the point — both extremes lose",
    "Table 3: G = 1 is LayerNorm (25.3%), 1 channel/group is InstanceNorm (28.4%); G = 32 gives 24.1%.",
    function (g) {
      var pl = panel(g, 40, 118, 640, 348, { title: "ImageNet error vs number of groups G (Table 3, top)" });
      var Gs = [1, 2, 4, 8, 16, 32, 64], errs = [25.3, 24.7, 24.6, 24.4, 24.6, 24.1, 24.6];
      S("line", { x1: 100, y1: 410, x2: 640, y2: 410, stroke: C.line, "stroke-width": 1.5 }, pl);
      var bars = [], vals = [], sub = [];
      for (var i = 0; i < 7; i++) {
        var x = 128 + i * 72, hgt = (errs[i] - 23.5) * 110;
        var col = i === 0 ? C.red : i === 5 ? C.teal : C.blue;
        var b = S("rect", { x: x, y: 410, width: 46, height: 0, fill: col, opacity: i === 0 || i === 5 ? 0.9 : 0.45, rx: 3 }, pl);
        bars.push({ n: b, h: hgt });
        vals.push(TX(pl, x + 23, 410 - hgt - 10, errs[i].toFixed(1),
          { "font-size": 14, "text-anchor": "middle", fill: i === 5 ? C.teal : C.sub, opacity: 0 }));
        TX(pl, x + 23, 432, String(Gs[i]), { "font-size": 14, "text-anchor": "middle", fill: C.sub });
        if (i === 0) sub.push(TX(pl, x + 23, 452, "= LayerNorm", { "font-size": 12, "text-anchor": "middle", fill: C.red, opacity: 0 }));
        if (i === 5) sub.push(TX(pl, x + 23, 452, "best", { "font-size": 12, "text-anchor": "middle", fill: C.teal, opacity: 0 }));
      }
      TX(pl, 370, 168, "number of groups G  (channels fixed)", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      /* right: channels-per-group dial */
      var pr = panel(g, 700, 118, 220, 348, { title: "channels / group" });
      var rows = [
        { t: "64 ch/group", v: "24.4", c: C.sub },
        { t: "16 ch/group", v: "24.2", c: C.sub },
        { t: "2 ch/group", v: "25.6", c: C.orange },
        { t: "1 = IN", v: "28.4", c: C.red }
      ];
      var rowG = [];
      for (var j = 0; j < 4; j++) {
        var rg = S("g", { opacity: 0 }, pr);
        TX(rg, 720, 190 + j * 56, rows[j].t, { "font-size": 15, fill: rows[j].c });
        TX(rg, 900, 190 + j * 56, rows[j].v + "%", { "font-size": 15, "text-anchor": "end", fill: rows[j].c, "font-weight": 700 });
        S("line", { x1: 720, y1: 202 + j * 56, x2: 900, y2: 202 + j * 56, stroke: C.line }, rg);
        rowG.push(rg);
      }
      var concl = S("g", { opacity: 0 }, pr);
      TX(concl, 810, 424, "even 2 ch/group", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      TX(concl, 810, 442, "beats IN by 2.8%", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 7; i++) {
            var e = ease((t - i * 0.07) / 0.3);
            bars[i].n.setAttribute("height", bars[i].h * e);
            bars[i].n.setAttribute("y", 410 - bars[i].h * e);
            vals[i].setAttribute("opacity", e);
          }
          for (var s2 = 0; s2 < sub.length; s2++) sub[s2].setAttribute("opacity", ease((t - 0.6) / 0.2));
          for (var j = 0; j < 4; j++) rowG[j].setAttribute("opacity", ease((t - 0.35 - j * 0.1) / 0.18));
          concl.setAttribute("opacity", ease((t - 0.8) / 0.2));
        }
      };
    });  /* ================= Scene 5 — transfer: the small-batch tasks cash in ================= */
  step("Small-batch tasks: detection, segmentation, video",
    "Tables 6-8: fine-tuning Mask R-CNN, training from scratch on COCO, and I3D on Kinetics at 4 clips/GPU.",
    function (g) {
      function barPanel(px, title, bars, ymin, span, ybase, badge) {
        var pl = panel(g, px, 125, 280, 320, { title: title });
        var out = [];
        for (var i = 0; i < bars.length; i++) {
          var b = bars[i];
          var x = px + 45 + i * ((280 - 60) / bars.length) + 8;
          var hgt = (b.v - ymin) * span;
          var r = S("rect", { x: x, y: ybase, width: 46, height: 0, rx: 3,
            fill: b.c, opacity: b.op || 0.9 }, pl);
          var vt = TX(pl, x + 23, ybase - hgt - 8, b.v.toFixed(1),
            { "font-size": 14, "text-anchor": "middle", fill: b.c === C.dim ? C.sub : b.c,
              "font-weight": 700, opacity: 0 });
          var lt = TX(pl, x + 23, ybase + 22, b.t, { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
          out.push({ r: r, h: hgt, vt: vt, yb: ybase });
        }
        S("line", { x1: px + 20, y1: ybase, x2: px + 260, y2: ybase, stroke: C.line, "stroke-width": 1.5 }, pl);
        var bd = TX(pl, px + 140, 185, badge, { "font-size": 13.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
        return { out: out, bd: bd };
      }
      var p1 = barPanel(45, "COCO fine-tune (Table 6)", [
        { v: 38.6, t: "BN*", c: C.dim }, { v: 40.3, t: "GN", c: C.teal }, { v: 40.8, t: "GN long", c: C.teal, op: 0.65 }
      ], 36, 25, 410, "+1.7 box AP  (long +2.2)");
      var p2 = barPanel(345, "COCO from scratch (Table 7)", [
        { v: 34.5, t: "BN synced", c: C.dim }, { v: 41.0, t: "GN R101", c: C.teal }
      ], 30, 14, 410, "best from-scratch reported");
      var p3 = barPanel(645, "Kinetics I3D (Table 8)", [
        { v: 72.1, t: "BN top-1", c: C.dim }, { v: 72.8, t: "GN top-1", c: C.teal }
      ], 70, 30, 410, "+0.7 while BN loses");
      TX(g, 480, 478, "APbbox on COCO val2017 · top-1 accuracy on Kinetics — all at 1-4 images (clips) per GPU",
        { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      return {
        update: function (t) {
          var ps = [p1, p2, p3];
          for (var pi = 0; pi < 3; pi++) {
            for (var i = 0; i < ps[pi].out.length; i++) {
              var o = ps[pi].out[i];
              var e = ease((t - pi * 0.12 - i * 0.08) / 0.3);
              o.r.setAttribute("height", o.h * e);
              o.r.setAttribute("y", o.yb - o.h * e);
              o.vt.setAttribute("opacity", e);
            }
            ps[pi].bd.setAttribute("opacity", ease((t - 0.55 - pi * 0.1) / 0.2));
          }
        }
      };
    });

  /* ================= Scene 6 — headline: flat across batch sizes ================= */
  step("Headline: flat error from batch 32 down to 2",
    "Table 2: BN 23.6 to 34.7 as the batch shrinks; GN stays 24.1 — 10.6% better at 2 images/GPU.",
    function (g) {
      var stmt = TX(g, 480, 150, "GN holds 24.1% at every batch size — BN does not",
        { "font-size": 25, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var pl = panel(g, 60, 175, 840, 290);
      /* legend */
      S("rect", { x: 90, y: 192, width: 16, height: 16, rx: 3, fill: C.red }, pl);
      TX(pl, 114, 205, "BatchNorm", { "font-size": 14, fill: C.sub });
      S("rect", { x: 230, y: 192, width: 16, height: 16, rx: 3, fill: C.teal }, pl);
      TX(pl, 254, 205, "GroupNorm", { "font-size": 14, fill: C.sub });
      S("line", { x1: 100, y1: 420, x2: 880, y2: 420, stroke: C.line, "stroke-width": 1.5 }, pl);
      var batches = ["32", "16", "8", "4", "2"];
      var bn = [23.6, 23.7, 24.8, 27.3, 34.7], gn = [24.1, 24.2, 24.0, 24.2, 24.1];
      var dRow = ["+0.5", "+0.5", "-0.8", "-3.1", "-10.6"];
      var bars = [], vt = [], bt = [], dt = [];
      for (var i = 0; i < 5; i++) {
        var cx = 165 + i * 160;
        var hb = (bn[i] - 22) * 17, hg = (gn[i] - 22) * 17;
        bars.push(S("rect", { x: cx - 48, y: 420, width: 40, height: 0, rx: 3, fill: C.red, opacity: 0.85 }, pl));
        bars.push(S("rect", { x: cx + 8, y: 420, width: 40, height: 0, rx: 3, fill: C.teal, opacity: 0.9 }, pl));
        vt.push(TX(pl, cx - 28, 420 - hb - 8, bn[i].toFixed(1), { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
        vt.push(TX(pl, cx + 28, 420 - hg - 8, gn[i].toFixed(1), { "font-size": 13, "text-anchor": "middle",
          fill: i === 4 ? C.teal : C.sub, "font-weight": i === 4 ? 800 : 400, opacity: 0 }));
        bt.push(TX(pl, cx, 443, batches[i] + " img/GPU", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub }));
        dt.push(TX(pl, cx, 460, "Δ " + dRow[i], { "font-size": 13.5, "text-anchor": "middle",
          fill: i === 4 ? C.teal : C.dim, "font-weight": i === 4 ? 800 : 400, opacity: 0 }));
      }
      bars[9].setAttribute("stroke", C.teal); bars[9].setAttribute("stroke-width", 2);
      var foot = TX(pl, 490, 240, "Δ = GN − BN", { "font-size": 13, fill: C.dim, opacity: 0 });
      var hs = [bars[0].getAttribute("height")];
      var HB = bn.map(function (e) { return (e - 22) * 17; });
      var HG = gn.map(function (e) { return (e - 22) * 17; });
      return {
        update: function (t) {
          stmt.setAttribute("opacity", ease(t / 0.15));
          for (var i = 0; i < 5; i++) {
            var e1 = ease((t - 0.1 - i * 0.09) / 0.25);
            bars[i * 2].setAttribute("height", HB[i] * e1);
            bars[i * 2].setAttribute("y", 420 - HB[i] * e1);
            bars[i * 2 + 1].setAttribute("height", HG[i] * e1);
            bars[i * 2 + 1].setAttribute("y", 420 - HG[i] * e1);
            vt[i * 2].setAttribute("opacity", e1);
            vt[i * 2 + 1].setAttribute("opacity", e1);
            dt[i].setAttribute("opacity", ease((t - 0.62 - i * 0.05) / 0.18));
          }
          foot.setAttribute("opacity", ease((t - 0.5) / 0.2));
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Group Normalization (ECCV 2018)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Normalization that works at any batch size: pool channel statistics within groups, per image", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label;
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();