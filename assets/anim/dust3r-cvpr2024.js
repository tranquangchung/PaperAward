/* DUSt3R — CVPR 2024 (arXiv 2312.14132), Wang, Leroy, Cabon, Chidlovskii, Revaud.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/consistency-models-icml2023.js.
 * Usage: <script src="assets/anim/dust3r-cvpr2024.js"></script>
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
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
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
  /* vertical dashed arrow pointing down */
  function darr(g, x, y1, y2, color, w) {
    var ln = S("line", { x1: x, y1: y1, x2: x, y2: y2, stroke: color, "stroke-width": w || 2, "stroke-dasharray": "5 4", opacity: 0 }, g);
    var hd = S("path", { d: "M" + x + " " + y2 + " l-5 -9 h10 z", fill: color, opacity: 0 }, g);
    return {
      g: ln, hd: hd,
      grow: function (e) {
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function nfmt(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* small "image" pictogram: frame with sun + mountains */
  function picBox(g, x, y, w, h, label) {
    var box = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#16202b", stroke: C.line, "stroke-width": 1.5 }, box);
    S("circle", { cx: x + w * 0.28, cy: y + h * 0.3, r: h * 0.11, fill: C.orange, opacity: 0.8 }, box);
    S("path", { d: "M" + (x + 4) + " " + (y + h - 6) + " L" + (x + w * 0.42) + " " + (y + h * 0.55) + " L" + (x + w * 0.66) + " " + (y + h - 6) + " Z", fill: "#31465c" }, box);
    S("path", { d: "M" + (x + w * 0.5) + " " + (y + h - 6) + " L" + (x + w * 0.76) + " " + (y + h * 0.42) + " L" + (x + w - 4) + " " + (y + h - 6) + " Z", fill: "#3d5875" }, box);
    if (label) TX(box, x + w / 2, y + h + 20, label, { "font-size": 14, "text-anchor": "middle", fill: C.dim });
    return box;
  }
  /* point-cloud pictogram: speckled 3D-ish patch of dots */
  function cloudBox(g, x, y, w, h, seed, color) {
    var box = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, box);
    var rnd = mulberry32(seed || 3), i;
    for (i = 0; i < 90; i++) {
      var px = x + 5 + rnd() * (w - 10);
      var py = y + 5 + rnd() * (h - 10);
      S("circle", { cx: px, cy: py, r: 1.1 + rnd() * 1.2, fill: color || C.teal, opacity: 0.3 + rnd() * 0.6 }, box);
    }
    return box;
  }  /* ---------- scene 1: the problem — classical pipeline is a fragile chain ---------- */
  step("classical 3D vision: four fragile stages in a row",
       "Calibration, feature matching, triangulation, bundle adjustment — each hand-tuned; errors compound.",
       function (g) {
    var stages = ["Calibration", "Feature matching", "Triangulation", "Bundle adjustment"];
    var xs = [56, 271, 486, 701], i;
    var boxes = [], arrows = [];
    for (i = 0; i < 4; i++) {
      var bg = S("g", { opacity: 0 }, g);
      S("rect", { x: xs[i], y: 200, width: 170, height: 64, rx: 10, fill: "#1b2836", stroke: C.line, "stroke-width": 1.5 }, bg);
      TX(bg, xs[i] + 85, 238, stages[i], { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      boxes.push(bg);
      if (i < 3) arrows.push(arrow(g, xs[i] + 174, 232, 38, C.sub));
    }
    var warn = TX(g, 483, 310, "each stage needs its own assumptions and tuning", { "font-size": 15, "text-anchor": "middle", fill: C.red, opacity: 0 });
    /* compounding-error zigzag: amplitude grows left to right */
    var pts = [], j;
    for (j = 0; j <= 48; j++) {
      pts.push((70 + j * 17) + "," + (380 + Math.sin(j * 0.9) * (2 + j * 0.55)));
    }
    var zig = S("polyline", { points: pts.join(" "), fill: "none", stroke: C.red, "stroke-width": 2, opacity: 0 }, g);
    TX(g, 483, 430, "errors compound along the chain", { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 });
    return {
      update: function (t) {
        for (var i = 0; i < 4; i++) {
          boxes[i].setAttribute("opacity", ease((t - i * 0.13) / 0.14));
          if (i < 3) arrows[i].grow(ease((t - i * 0.13 - 0.1) / 0.14));
        }
        warn.setAttribute("opacity", ease((t - 0.5) / 0.2));
        zig.setAttribute("opacity", ease((t - 0.6) / 0.25));
      }
    };
  });

  /* ---------- scene 2: the idea — two images in, two pointmaps out ---------- */
  step("the idea: two images in, two pointmaps out",
       "Every pixel becomes a 3D point in camera 1's frame — both outputs live in one shared frame.",
       function (g) {
    picBox(g, 70, 160, 150, 110, "image 1");
    picBox(g, 70, 320, 150, 110, "image 2");
    TX(g, 145, 470, "any order · no calibration", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
    var blk = S("g", { opacity: 0 }, g);
    S("rect", { x: 345, y: 240, width: 180, height: 96, rx: 12, fill: "#1b2836", stroke: C.teal, "stroke-width": 2 }, blk);
    TX(blk, 435, 280, "DUSt3R", { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
    TX(blk, 435, 306, "one forward pass", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    var a1 = sarr(g, 226, 220, 340, 268, C.sub), a2 = sarr(g, 226, 372, 340, 308, C.sub);
    cloudBox(g, 640, 160, 240, 110, 21, C.teal);
    TX(g, 760, 292, "pointmap  X\u207D\u00B9\u207E  (frame 1)", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
    cloudBox(g, 640, 320, 240, 110, 33, C.blue);
    TX(g, 760, 452, "pointmap  X\u207D\u00B2\u207E  (same frame!)", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
    var b1 = sarr(g, 530, 268, 634, 220, C.teal), b2 = sarr(g, 530, 308, 634, 372, C.blue);
    var ban = TX(g, 483, 128, "dense 2D\u21923D regression — no triangulation, no bundle adjustment", { "font-size": 16, "text-anchor": "middle", fill: C.orange, opacity: 0 });
    return {
      update: function (t) {
        blk.setAttribute("opacity", ease(t / 0.2));
        a1.grow(ease((t - 0.1) / 0.2));
        a2.grow(ease((t - 0.15) / 0.2));
        b1.grow(ease((t - 0.35) / 0.2));
        b2.grow(ease((t - 0.4) / 0.2));
        ban.setAttribute("opacity", ease((t - 0.6) / 0.25));
      }
    };
  });  /* ---------- scene 3: architecture — Siamese encoder, cross-attn decoder, DPT heads ---------- */
  step("Siamese ViT encoder, cross-attn decoder, DPT heads",
       "ViT-L encoder + ViT-B decoder (CroCo init); the heads regress pointmaps directly in frame 1.",
       function (g) {
    picBox(g, 56, 165, 118, 88, "image 1");
    picBox(g, 56, 330, 118, 88, "image 2");
    var e1 = S("g", { opacity: 0 }, g), e2 = S("g", { opacity: 0 }, g);
    S("rect", { x: 246, y: 165, width: 128, height: 88, rx: 10, fill: "#1b2836", stroke: C.line, "stroke-width": 1.5 }, e1);
    TX(e1, 310, 205, "ViT-L", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
    TX(e1, 310, 228, "encoder", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    S("rect", { x: 246, y: 330, width: 128, height: 88, rx: 10, fill: "#1b2836", stroke: C.line, "stroke-width": 1.5 }, e2);
    TX(e2, 310, 370, "ViT-L", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
    TX(e2, 310, 393, "encoder", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    var dec = S("g", { opacity: 0 }, g);
    S("rect", { x: 436, y: 232, width: 160, height: 120, rx: 12, fill: "#1b2836", stroke: C.teal, "stroke-width": 2 }, dec);
    TX(dec, 516, 280, "ViT-B decoder", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
    TX(dec, 516, 304, "cross-attention", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    var h1 = S("g", { opacity: 0 }, g), h2 = S("g", { opacity: 0 }, g);
    S("rect", { x: 656, y: 165, width: 118, height: 66, rx: 10, fill: "#1b2836", stroke: C.line, "stroke-width": 1.5 }, h1);
    TX(h1, 715, 193, "DPT head", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
    TX(h1, 715, 214, "\u2192 X\u207D\u00B9\u207E", { "font-size": 14, "text-anchor": "middle", fill: C.teal });
    S("rect", { x: 656, y: 352, width: 118, height: 66, rx: 10, fill: "#1b2836", stroke: C.line, "stroke-width": 1.5 }, h2);
    TX(h2, 715, 380, "DPT head", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
    TX(h2, 715, 401, "\u2192 X\u207D\u00B2\u207E", { "font-size": 14, "text-anchor": "middle", fill: C.blue });
    var c1 = sarr(g, 178, 209, 240, 209, C.sub), c2 = sarr(g, 178, 374, 240, 374, C.sub);
    var x1 = sarr(g, 378, 214, 430, 268, C.teal), x2 = sarr(g, 378, 368, 430, 316, C.blue);
    var d1 = sarr(g, 600, 268, 650, 205, C.teal), d2 = sarr(g, 600, 316, 650, 380, C.blue);
    return {
      update: function (t) {
        e1.setAttribute("opacity", ease(t / 0.15));
        e2.setAttribute("opacity", ease((t - 0.05) / 0.15));
        c1.grow(ease((t - 0.05) / 0.15));
        c2.grow(ease((t - 0.1) / 0.15));
        dec.setAttribute("opacity", ease((t - 0.25) / 0.2));
        x1.grow(ease((t - 0.3) / 0.18));
        x2.grow(ease((t - 0.35) / 0.18));
        h1.setAttribute("opacity", ease((t - 0.55) / 0.15));
        h2.setAttribute("opacity", ease((t - 0.6) / 0.15));
        d1.grow(ease((t - 0.62) / 0.18));
        d2.grow(ease((t - 0.66) / 0.18));
      }
    };
  });

  /* ---------- scene 4: the loss — scale-free, confidence-weighted ---------- */
  step("scale-free, confidence-weighted regression",
       "Errors are divided by scene norms, then weighted by predicted confidence — occlusions matter less.",
       function (g) {
    /* panel A: raw error vector */
    var pA = S("g", { opacity: 0 }, g);
    S("rect", { x: 56, y: 150, width: 258, height: 250, rx: 12, fill: "#131a22", stroke: C.line }, pA);
    TX(pA, 185, 182, "1 · pixel error", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
    S("circle", { cx: 130, cy: 330, r: 6, fill: C.teal }, pA);
    S("circle", { cx: 240, cy: 250, r: 6, fill: C.orange }, pA);
    var ev = sarr(g, 136, 325, 234, 255, C.red, 3);
    TX(pA, 130, 358, "X (GT)", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    TX(pA, 246, 232, "X\u0302 (pred)", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    var errTx = TX(pA, 185, 220, "\u2016X\u0302 \u2212 X\u2016", { "font-size": 15, "text-anchor": "middle", fill: C.red, opacity: 0 });
    /* panel B: divide by scene norm */
    var pB = S("g", { opacity: 0 }, g);
    S("rect", { x: 351, y: 150, width: 258, height: 250, rx: 12, fill: "#131a22", stroke: C.line }, pB);
    TX(pB, 480, 182, "2 · scale-free", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
    TX(pB, 480, 232, "divide both pointmaps", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
    TX(pB, 480, 258, "by their scene norm \u2016X\u2016", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
    var bar1 = S("rect", { x: 386, y: 296, width: 188, height: 14, rx: 7, fill: C.blue, opacity: 0.85 }, pB);
    var bar2 = S("rect", { x: 386, y: 330, width: 188, height: 14, rx: 7, fill: C.teal, opacity: 0.85 }, pB);
    TX(pB, 480, 384, "same loss at any scene scale", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
    /* panel C: confidence weighting */
    var pC = S("g", { opacity: 0 }, g);
    S("rect", { x: 646, y: 150, width: 258, height: 250, rx: 12, fill: "#131a22", stroke: C.line }, pC);
    TX(pC, 775, 182, "3 · confidence", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
    var cells = [], rnd = mulberry32(9), r, c;
    for (r = 0; r < 6; r++) for (c = 0; c < 9; c++) {
      var v = 0.15 + rnd() * 0.8;
      if (r === 4 && c === 2) v = 0.08; /* the occluded spot */
      cells.push(S("rect", { x: 686 + c * 20, y: 210 + r * 20, width: 18, height: 18, rx: 3, fill: C.teal, opacity: 0 }, pC));
      cells[cells.length - 1].dataset.v = v;
    }
    var xmark = S("path", { d: "M726 290 l18 18 m0 -18 l-18 18", stroke: C.red, "stroke-width": 3, opacity: 0 }, pC);
    var occl = TX(pC, 775, 360, "occluded pixel \u2192 tiny weight", { "font-size": 14, "text-anchor": "middle", fill: C.red, opacity: 0 });
    var wgt = TX(pC, 775, 384, "weight = C = 1 + exp(C\u0303)", { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 });
    return {
      update: function (t) {
        pA.setAttribute("opacity", ease(t / 0.15));
        ev.grow(ease((t - 0.08) / 0.15));
        pB.setAttribute("opacity", ease((t - 0.28) / 0.18));
        bar1.setAttribute("width", 188 * ease((t - 0.3) / 0.2));
        bar2.setAttribute("width", 188 * ease((t - 0.34) / 0.2));
        pC.setAttribute("opacity", ease((t - 0.55) / 0.18));
        for (var i = 0; i < cells.length; i++) {
          cells[i].setAttribute("opacity", ease((t - 0.58 - i * 0.002) / 0.12) * parseFloat(cells[i].dataset.v));
        }
        occl.setAttribute("opacity", ease((t - 0.78) / 0.15));
        xmark.setAttribute("opacity", ease((t - 0.78) / 0.15));
        wgt.setAttribute("opacity", ease((t - 0.84) / 0.15));
        errTx.setAttribute("opacity", ease((t - 0.15) / 0.15));
      }
    };
  });  /* ---------- scene 5: one pointmap, five read-outs ---------- */
  step("one pointmap read-out: five classic tasks",
       "Matching, depth, focal and pose drop out by least squares; global alignment fuses all pairs in seconds.",
       function (g) {
    cloudBox(g, 66, 195, 230, 180, 55, C.teal);
    TX(g, 181, 400, "pointmaps (frame 1)", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
    var chips = [
      ["Mutual-NN matching", C.blue],
      ["Depth  =  z-coordinate", C.blue],
      ["Focal length  f\u2081  (least squares)", C.blue],
      ["Relative pose  (Procrustes)", C.blue],
      ["Global alignment  \u2192  full scene", C.teal]
    ];
    var ys = [140, 200, 260, 320, 380], i;
    var chipEls = [], chipArrows = [];
    for (i = 0; i < chips.length; i++) {
      var cg = S("g", { opacity: 0 }, g);
      S("rect", { x: 420, y: ys[i], width: 470, height: 46, rx: 10, fill: "#16202b", stroke: chips[i][1], "stroke-width": 1.5 }, cg);
      TX(cg, 444, ys[i] + 29, chips[i][0], { "font-size": 16, "font-weight": 600, fill: C.ink });
      chipEls.push(cg);
      chipArrows.push(sarr(g, 302, 285, 414, ys[i] + 23, chips[i][1]));
    }
    TX(g, 655, 462, "all of these are plain least-squares read-outs of the same regression", { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 });
    var tail = g.lastChild;
    return {
      update: function (t) {
        for (var i = 0; i < chips.length; i++) {
          chipEls[i].setAttribute("opacity", ease((t - 0.1 - i * 0.12) / 0.14));
          chipArrows[i].grow(ease((t - 0.14 - i * 0.12) / 0.14));
        }
        tail.setAttribute("opacity", ease((t - 0.75) / 0.2));
      }
    };
  });

  /* ---------- scene 6: headline results ---------- */
  step("unfinetuned, DUSt3R tops CO3Dv2 pose — in seconds",
       "mAA(30) 76.7 vs PoseDiffusion 66.5; zero-shot depth + 0.13 s alignment vs COLMAP ~3 min.",
       function (g) {
    /* bar chart: CO3Dv2 relative pose mAA(30) */
    var data = [
      ["DUSt3R\n(GA)", 76.7, C.teal],
      ["PoseDiffusion", 66.5, C.blue],
      ["PixSfM", 30.1, "#3d5875"],
      ["COLMAP\n+SPSG", 25.3, "#3d5875"]
    ];
    TX(g, 320, 130, "CO3Dv2 relative pose · mAA(30) · higher = better", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
    var base = 420, maxH = 250, i;
    S("line", { x1: 90, y1: base, x2: 560, y2: base, stroke: C.line, "stroke-width": 2 }, g);
    var bars = [], vals = [], labs = [];
    for (i = 0; i < data.length; i++) {
      var bx = 118 + i * 112, bh = data[i][1] / 100 * maxH;
      bars.push(S("rect", { x: bx, y: base, width: 74, height: 0, rx: 4, fill: data[i][2] }, g));
      vals.push(TX(g, bx + 37, base - bh - 10, String(data[i][1]), { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: data[i][2] === "#3d5875" ? C.sub : data[i][2], opacity: 0 }));
      var parts = data[i][0].split("\n");
      for (var k = 0; k < parts.length; k++) {
        labs.push(TX(g, bx + 37, base + 24 + k * 17, parts[k], { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      }
      if (i === 0) { bars[0].setAttribute("stroke", C.teal); bars[0].setAttribute("stroke-width", 1); }
    }
    /* right stat cards */
    var cards = [
      ["76.7", "mAA(30) CO3Dv2 pose, zero-shot", C.teal],
      ["10.74", "ARE ↓ KITTI depth, zero-shot", C.blue],
      ["0.13 s", "global alignment vs ~3 min COLMAP", C.orange]
    ];
    var cardEls = [];
    for (i = 0; i < cards.length; i++) {
      var cy = 145 + i * 100;
      var cg = S("g", { opacity: 0 }, g);
      S("rect", { x: 620, y: cy, width: 290, height: 82, rx: 12, fill: "#16202b", stroke: C.line }, cg);
      TX(cg, 644, cy + 42, cards[i][0], { "font-size": 30, "font-weight": 800, fill: cards[i][2] });
      TX(cg, 644, cy + 66, cards[i][1], { "font-size": 13.5, fill: C.sub });
      cardEls.push(cg);
    }
    return {
      update: function (t) {
        for (var i = 0; i < data.length; i++) {
          var e = ease((t - 0.05 - i * 0.1) / 0.25);
          var bh = data[i][1] / 100 * maxH * e;
          bars[i].setAttribute("height", bh);
          bars[i].setAttribute("y", base - bh);
          vals[i].setAttribute("opacity", e);
          vals[i].setAttribute("y", base - bh - 10);
          labs[i * 2].setAttribute("opacity", ease((t - 0.1 - i * 0.1) / 0.2));
          if (labs[i * 2 + 1]) labs[i * 2 + 1].setAttribute("opacity", ease((t - 0.1 - i * 0.1) / 0.2));
          cardEls[i].setAttribute("opacity", ease((t - 0.5 - i * 0.12) / 0.18));
        }
      }
    };
  });  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "DUSt3R (CVPR 2024)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Two uncalibrated images in, dense 3D pointmaps out — the whole 3D pipeline becomes one regression", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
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
