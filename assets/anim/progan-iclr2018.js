/* Progressive Growing of GANs for Improved Quality, Stability, and Variation (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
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

/* ---- Scene 1: the growing stack 4x4 -> 1024^2 ---- */
step("Scene 1 - Progressive growing: G and D start at 4x4 and each stage doubles resolution up to 1024x1024, keeping early training cheap.",
  "Karras et al. (ICLR 2018): grow the network, not the pain",
  function (g) {
    var i, sides = [10, 15, 22, 32, 46, 66, 94, 132, 176];
    var labs = ["4", "8", "16", "32", "64", "128", "256", "512", "1024"];
    var xs = [], x = 60;
    for (i = 0; i < 9; i++) { xs.push(x); x += sides[i] + 14; }
    /* recentre: total width */
    var tot = x - 14 - 60;
    var off = (960 - tot) / 2 - 60;
    var boxes = [];
    for (i = 0; i < 9; i++) {
      var bg = S("g", {}, g);
      var bx = xs[i] + off, base = 360, s = sides[i];
      S("rect", { x: bx, y: base - s, width: s, height: s, rx: 4,
        fill: i === 8 ? "#123a2e" : "#141b23", stroke: i === 8 ? C.teal : C.line,
        "stroke-width": i === 8 ? 2.5 : 1.5 }, bg);
      TX(bg, bx + s / 2, base + 22, labs[i], { "font-size": 13, "text-anchor": "middle",
        fill: i === 8 ? C.teal : C.sub, "font-weight": i === 8 ? 800 : 400 });
      boxes.push(bg);
    }
    TX(g, 480, 130, "resolution doublings:  4 -> 8 -> 16 -> ... -> 1024", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    var note = TX(g, 480, 424, "Only the top layers are new at each stage; everything below keeps its trained weights.",
      { "font-size": 15, "text-anchor": "middle", fill: C.sub });
    var n2 = TX(g, 480, 156, "x  (square size ~ current resolution)", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        var i, a;
        for (i = 0; i < 9; i++) {
          a = ease(clamp((t - i * 0.09) / 0.18, 0, 1));
          boxes[i].setAttribute("opacity", a);
        }
        note.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
        n2.setAttribute("opacity", ease(clamp(t / 0.2, 0, 1)));
      }
    };
  });

/* ---- Scene 2: alpha fade-in of a new layer pair ---- */
step("Scene 2 - The fade-in alpha: new 2x layers blend in linearly, y = (1 - alpha) y_old + alpha y_new, so the switch is never abrupt.",
  "Fade-in: the trick that makes growth painless",
  function (g) {
    /* old branch box (top-left) */
    var ob = S("g", {}, g);
    S("rect", { x: 70, y: 160, width: 210, height: 56, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 2 }, ob);
    TX(ob, 175, 185, "old branch (128", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
    TX(ob, 175, 203, "trained layers)", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
    /* new branch chain (bottom row) */
    var nb = S("g", {}, g);
    var steps = ["toRGB", "conv 3x3", "2x up", "conv 3x3", "toRGB"];
    for (var i = 0; i < steps.length; i++) {
      var bx = 60 + i * 148;
      S("rect", { x: bx, y: 330, width: 128, height: 44, rx: 7, fill: "#1a2230", stroke: C.violet, "stroke-width": 1.8 }, nb);
      TX(nb, bx + 64, 357, steps[i], { "font-size": 13, "text-anchor": "middle", fill: C.ink });
      if (i < steps.length - 1) arrow(nb, bx + 128, 352, bx + 146, 352, C.violet);
    }
    TX(nb, 430, 318, "new pair @ 256", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    /* arrows into mix node */
    var ag = S("g", {}, g);
    arrow(ag, 280, 188, 420, 240, C.blue);
    arrow(ag, 716, 330, 478, 288, C.violet);
    /* mix node */
    var mx = S("g", {}, g);
    S("circle", { cx: 450, cy: 260, r: 34, fill: "#141b23", stroke: C.teal, "stroke-width": 2.5 }, mx);
    TX(mx, 450, 266, "mix", { "font-size": 14, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
    arrow(ag, 484, 260, 620, 260, C.teal);
    TX(mx, 636, 266, "output @ 256", { "font-size": 14, fill: C.sub });
    /* alpha ramp meter */
    var am = S("g", {}, g);
    S("rect", { x: 70, y: 412, width: 560, height: 10, rx: 5, fill: "#1a2230" }, am);
    var fill = S("rect", { x: 70, y: 412, width: 0, height: 10, rx: 5, fill: C.teal }, am);
    var aTx = TX(am, 645, 423, "", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    TX(am, 70, 404, "alpha", { "font-size": 13, fill: C.dim });
    var eq = TX(g, 480, 128, "y = (1 - alpha) * y_old  +  alpha * y_new        (alpha: 0 -> 1, linear)",
      { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    return {
      update: function (t) {
        fadeN([ob, nb, eq], ease(clamp(t / 0.3, 0, 1)));
        ag.setAttribute("opacity", ease(clamp((t - 0.3) / 0.2, 0, 1)));
        mx.setAttribute("opacity", ease(clamp((t - 0.4) / 0.2, 0, 1)));
        var a = ease(clamp((t - 0.5) / 0.5, 0, 1));
        am.setAttribute("opacity", ease(clamp((t - 0.45) / 0.2, 0, 1)));
        fill.setAttribute("width", 560 * a);
        aTx.textContent = "alpha = " + a.toFixed(2);
      }
    };
  });/* ---- Scene 3: minibatch stddev collapse detector ---- */
step("Scene 3 - Minibatch stddev: a parameter-free feature whose value collapses when the generator mode-collapses, so training can react.",
  "The built-in collapse alarm",
  function (g) {
    var i, pts, x0 = 100, y0 = 160, w = 720, h = 210;
    var ax = S("g", {}, g);
    S("rect", { x: x0, y: y0, width: w, height: h, rx: 8, fill: "#141b23", stroke: C.line }, ax);
    S("line", { x1: x0, y1: y0 + h, x2: x0 + w, y2: y0 + h, stroke: C.dim, "stroke-width": 1.5 }, ax);
    S("line", { x1: x0, y1: y0 + h, x2: x0, y2: y0 + 14, stroke: C.dim, "stroke-width": 1.5 }, ax);
    TX(ax, 56, y0 + 30, "high", { "font-size": 13, fill: C.dim });
    TX(ax, 56, y0 + h - 4, "0", { "font-size": 13, fill: C.dim });
    TX(ax, x0 + w / 2, y0 + h + 24, "training time", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    /* curve: stable, dip (collapse), recovery, stable */
    var curve = [[0, 0.72], [0.3, 0.7], [0.42, 0.66], [0.52, 0.12], [0.6, 0.3], [0.72, 0.68], [1, 0.74]];
    pts = "";
    for (i = 0; i < curve.length; i++) {
      pts += (x0 + curve[i][0] * w) + "," + (y0 + h - 20 - curve[i][1] * (h - 40)) + " ";
    }
    var ln = S("polyline", { points: pts, fill: "none", stroke: C.teal, "stroke-width": 3 }, ax);
    /* red collapse zone */
    var zg = S("g", {}, ax);
    var zx = x0 + 0.44 * w, zw = 0.16 * w;
    S("rect", { x: zx, y: y0 + 8, width: zw, height: h - 24, fill: C.red, opacity: 0.12 }, zg);
    S("line", { x1: zx, y1: y0 + h, x2: zx, y2: y0 + 10, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, zg);
    TX(zg, zx + zw / 2, y0 - 8, "mode collapse", { "font-size": 13, "text-anchor": "middle", fill: C.red, "font-weight": 700 });
    /* batch dots: spread vs collapsed */
    var dg = S("g", {}, g);
    var k, cx1 = 190, cx2 = 430;
    TX(dg, cx1, 414, "healthy batch:", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    TX(dg, cx2, 414, "collapsed batch:", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    for (k = 0; k < 10; k++) {
      S("circle", { cx: cx1 - 55 + (k % 5) * 26 + (k > 4 ? 12 : 0), cy: 434 + Math.floor(k / 5) * 22 + (k % 3) * 3, r: 4, fill: C.teal }, dg);
      S("circle", { cx: cx2 - 6 + (k % 3) * 5, cy: 438 + Math.floor(k / 3) * 5, r: 4, fill: C.red }, dg);
    }
    var note = TX(g, 700, 424, "stddev -> D sees", { "font-size": 13, fill: C.dim });
    var note2 = TX(g, 700, 442, "\"you collapsed\"", { "font-size": 13, fill: C.dim });
    return {
      update: function (t) {
        ax.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
        ln.setAttribute("stroke-dasharray", "2400");
        ln.setAttribute("stroke-dashoffset", 2400 * (1 - ease(clamp((t - 0.1) / 0.6, 0, 1))));
        zg.setAttribute("opacity", ease(clamp((t - 0.45) / 0.15, 0, 1)));
        dg.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1)));
        note.setAttribute("opacity", ease(clamp((t - 0.7) / 0.2, 0, 1)));
        note2.setAttribute("opacity", ease(clamp((t - 0.7) / 0.2, 0, 1)));
      }
    };
  });

/* ---- Scene 4: Table 1 SWD ablation ladder ---- */
step("Scene 4 - Table 1 ablation (SWD avg x10^3, lower is better): contributions stack up one by one; only minibatch-stddev and equalized lr really pay off.",
  "Table 1: each contribution, measured",
  function (g) {
    var rows = [
      ["(a) baseline WGAN-GP", 9.28, C.slate],
      ["(b) + progressive growing", 4.28, C.teal],
      ["(c) + minibatch 64->16", 46.23, C.red],
      ["(d) + revised training parameters", 8.07, C.slate],
      ["(e*) + minibatch discr.", 9.84, C.orange],
      ["(e) + minibatch stddev", 7.04, C.teal],
      ["(f) + equalized lr", 4.39, C.teal],
      ["(g) + pixelwise norm", 3.56, C.teal],
      ["(h) converged", 2.96, C.violet]
    ];
    var i, y = 118, rh = 33, bw;
    var bars = [];
    for (i = 0; i < rows.length; i++) {
      var rg = S("g", {}, g);
      TX(rg, 60, y + 17, rows[i][0], { "font-size": 14, fill: C.ink });
      S("rect", { x: 330, y: y, width: 540, height: 22, rx: 4, fill: "#141b23" }, rg);
      bw = Math.max(6, rows[i][1] / 46.23 * 540);
      var bar = S("rect", { x: 330, y: y, width: 0, height: 22, rx: 4, fill: rows[i][2] }, rg);
      var vt = TX(rg, 330 + bw + 8, y + 17, rows[i][1].toFixed(2), { "font-size": 14, "font-weight": 700, fill: rows[i][2] });
      bars.push({ bar: bar, vt: vt, bw: bw });
      y += rh;
    }
    TX(g, 600, y + 16, "SWD avg (x10^3)  -  lower is better", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    var note = TX(g, 480, y + 44, "(c) shows why: small batches destabilize; (e*) shows minibatch discrimination alone is not enough.",
      { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    return {
      update: function (t) {
        var i, a;
        for (i = 0; i < bars.length; i++) {
          a = ease(clamp((t - i * 0.07) / 0.2, 0, 1));
          bars[i].bar.setAttribute("width", bars[i].bw * a);
          bars[i].vt.setAttribute("opacity", a);
        }
        note.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
      }
    };
  });/* ---- Scene 5: Figure 4 speed race at 1024^2 ---- */
step("Scene 5 - Figure 4: at 1024x1024 progressive growing generates 6.4M images in 96 h where the fixed architecture needs ~520 h extrapolated - about 5.4x faster.",
  "Figure 4: raw speed at 1024x1024 (8 Tesla V100)",
  function (g) {
    var x0 = 110, y0 = 140, w = 740, h = 230;
    var HMAX = 560, VMAX = 6.4; /* hours, millions of images */
    var ax = S("g", {}, g);
    S("rect", { x: x0, y: y0, width: w, height: h, rx: 8, fill: "#141b23", stroke: C.line }, ax);
    S("line", { x1: x0, y1: y0 + h, x2: x0 + w, y2: y0 + h, stroke: C.dim, "stroke-width": 1.5 }, ax);
    S("line", { x1: x0, y1: y0 + h, x2: x0, y2: y0 + 14, stroke: C.dim, "stroke-width": 1.5 }, ax);
    function px(hh) { return x0 + hh / HMAX * w; }
    function py(v) { return y0 + h - 14 - (v / VMAX) * (h - 34); }
    TX(ax, x0 + w / 2, y0 + h + 26, "training time (h)", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    TX(ax, 60, y0 + 24, "6.4M", { "font-size": 13, fill: C.dim });
    TX(ax, 66, y0 + h - 8, "0", { "font-size": 13, fill: C.dim });
    TX(ax, px(520) - 6, y0 + h + 26, "520", { "font-size": 12, "text-anchor": "end", fill: C.dim });
    TX(ax, px(96), y0 + h + 26, "96", { "font-size": 12, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
    /* progressive: reaches 6.4M at 96h, keeps that slope; clipped to chart */
    var p1 = S("line", { x1: px(0), y1: py(0), x2: px(HMAX), y2: py(6.4 * HMAX / 96), stroke: C.teal, "stroke-width": 3 }, ax);
    var cp = S("clipPath", { id: "pgClip" }, ax);
    S("rect", { x: x0, y: y0, width: w, height: h - 24 }, cp);
    p1.setAttribute("clip-path", "url(#pgClip)");
    /* fixed: reaches 6.4M at ~520h */
    var f1 = S("line", { x1: px(0), y1: py(0), x2: px(520), y2: py(6.4), stroke: C.red, "stroke-width": 3, "stroke-dasharray": "7 5" }, ax);
    /* markers */
    var mg = S("g", {}, ax);
    S("circle", { cx: px(96), cy: py(6.4), r: 6, fill: C.teal }, mg);
    S("line", { x1: px(96), y1: py(6.4), x2: px(520), y2: py(6.4), stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "3 4" }, mg);
    S("circle", { cx: px(520), cy: py(6.4), r: 6, fill: C.red }, mg);
    var mg2 = S("g", {}, ax);
    TX(mg2, px(96) + 14, py(6.4) - 12, "6.4M images @ 96 h", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    TX(mg2, px(520) - 12, py(6.4) - 12, "~520 h extrapolated", { "font-size": 14, "text-anchor": "end", fill: C.red, "font-weight": 700 });
    var leg = S("g", {}, g);
    S("line", { x1: 130, y1: 416, x2: 168, y2: 416, stroke: C.teal, "stroke-width": 3 }, leg);
    TX(leg, 176, 421, "progressive growing", { "font-size": 14, fill: C.ink });
    S("line", { x1: 380, y1: 416, x2: 418, y2: 416, stroke: C.red, "stroke-width": 3, "stroke-dasharray": "7 5" }, leg);
    TX(leg, 426, 421, "fixed resolution", { "font-size": 14, fill: C.ink });
    var big = TX(g, 700, 424, "x5.4 faster", { "font-size": 20, "font-weight": 800, fill: C.violet });
    return {
      update: function (t) {
        ax.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
        p1.setAttribute("x2", px(0) + (px(HMAX) - px(0)) * ease(clamp((t - 0.15) / 0.35, 0, 1)));
        p1.setAttribute("y2", py(0) + (py(6.4 * HMAX / 96) - py(0)) * ease(clamp((t - 0.15) / 0.35, 0, 1)));
        var a2 = ease(clamp((t - 0.4) / 0.3, 0, 1));
        f1.setAttribute("x2", px(0) + (px(520) - px(0)) * a2);
        f1.setAttribute("y2", py(0) + (py(6.4) - py(0)) * a2);
        mg.setAttribute("opacity", ease(clamp((t - 0.55) / 0.15, 0, 1)));
        mg2.setAttribute("opacity", ease(clamp((t - 0.65) / 0.2, 0, 1)));
        leg.setAttribute("opacity", ease(clamp((t - 0.7) / 0.2, 0, 1)));
        big.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
      }
    };
  });

/* ---- Scene 6: headline counters ---- */
step("Scene 6 - Headline results: 1024x1024 faces on CELEBA-HQ, Inception 8.80 on CIFAR10 (previous record 7.90), and ~5.4x training speed at megapixel scale.",
  "ICLR 2018: quality, stability and variation - all at once",
  function (g) {
    var i, ctr = makeCounters(g, [
      { x: 200, c: C.teal, label: "CELEBA-HQ faces, 1024x1024" },
      { x: 480, c: C.violet, label: "Inception score (CIFAR10)" },
      { x: 760, c: C.orange, label: "training speed at 1024" + String.fromCharCode(178) }
    ]);
    /* row of simple faces */
    var faces = [];
    for (i = 0; i < 6; i++) {
      var fg = S("g", {}, g);
      var fx = 200 + i * 112, fy = 230;
      S("circle", { cx: fx, cy: fy, r: 38, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, fg);
      S("circle", { cx: fx - 13, cy: fy - 8, r: 4, fill: C.ink }, fg);
      S("circle", { cx: fx + 13, cy: fy - 8, r: 4, fill: C.ink }, fg);
      S("path", { d: "M " + (fx - 14) + " " + (fy + 12) + " Q " + fx + " " + (fy + 24) + " " + (fx + 14) + " " + (fy + 12), fill: "none", stroke: C.ink, "stroke-width": 2.5 }, fg);
      faces.push(fg);
    }
    TX(g, 480, 130, "one training run, three headlines", { "font-size": 17, "text-anchor": "middle", fill: C.ink, "font-weight": 800 });
    var note = TX(g, 480, 330, "Prior CIFAR10 record: 7.90 - progressive growing set 8.80 +/- 0.05 on the best run.",
      { "font-size": 15, "text-anchor": "middle", fill: C.sub });
    return {
      update: function (t) {
        fadeN(faces, ease(clamp(t / 0.5, 0, 1)));
        var a = ease(clamp((t - 0.35) / 0.45, 0, 1));
        ctr.set(["1024" + String.fromCharCode(178), (8.80 * a).toFixed(2), (5.4 * a).toFixed(1) + "x"]);
        note.setAttribute("opacity", ease(clamp((t - 0.7) / 0.2, 0, 1)));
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
    TX(svg, 40, 54, "Progressive Growing of GANs for Improved Quality, Stability, and Variation", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Karras et al. (ICLR 2018): grow G and D from 4x4 to 1024x1024 with alpha fade-in - megapixel faces", { "font-size": 16, fill: C.sub });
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
