/* Adversarial Discriminative Domain Adaptation (CVPR 2017)
 * — Tzeng, Hoffman, Saenko, Darrell. UC Berkeley / TTIC.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/adda-cvpr2017.js"></script>
 *        PaperAnim.mount(document.getElementById("stage"));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */(function () {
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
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
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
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
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
/* Scene 1 - the slow iterative baseline */
step(
  "Example-based SR in 2013: accurate, but every test patch ran an iterative sparse-coding solver - 96.82 seconds per image on Set14 at x3.",
  "Can we keep the quality and delete the iteration?",
  function (gr) {
    var lp = panel(gr, 40, 112, 560, 360, { title: "Per-patch sparse coding", tcolor: C.red });
    /* pipeline boxes */
    var boxes = [
      { x: 64, w: 108, t1: "LR patch", t2: "feature y" },
      { x: 200, w: 108, t1: "dictionary", t2: "Dl atoms" },
      { x: 336, w: 128, t1: "iterative", t2: "solver (loop)" },
      { x: 492, w: 84, t1: "HR patch", t2: "output x" }
    ];
    var boxGs = [];
    for (var b = 0; b < boxes.length; b++) {
      var bx = boxes[b];
      var g = S("g", { opacity: 0 }, lp);
      var col = b === 2 ? C.red : C.line;
      S("rect", { x: bx.x, y: 156, width: bx.w, height: 56, rx: 8, fill: "#1a2330", stroke: col, "stroke-width": b === 2 ? 2 : 1.5 }, g);
      TX(g, bx.x + bx.w / 2, 180, bx.t1, { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, bx.x + bx.w / 2, 200, bx.t2, { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      boxGs.push(g);
    }
    var ar1 = arrow(lp, 174, 184, 24, C.dim, 2.5);
    var ar2 = arrow(lp, 310, 184, 24, C.red, 2.5);
    var ar3 = arrow(lp, 466, 184, 24, C.dim, 2.5);
    /* loop glyph on the solver */
    var loop = S("path", { d: "M" + 388 + " " + 226 + " a" + 12 + " " + 12 + " 0 1 1 " + 12 + " " + 12, fill: "none", stroke: C.red, "stroke-width": 2, opacity: 0 }, lp);
    /* time bars: Set14 x3 total seconds per image */
    var rows = [
      { name: "Yang SC", val: 96.82, col: C.red },
      { name: "NE+NNLS", val: 36.09, col: C.orange },
      { name: "Zeyde", val: 4.14, col: C.orange },
      { name: "ANR", val: 0.9, col: C.teal },
      { name: "Bicubic", val: 0.02, col: C.dim }
    ];
    TX(lp, 64, 262, "Total time per image, Set14 x3 (s)", { "font-size": 13, "font-weight": 700, fill: C.sub });
    var barGs = [];
    for (var r = 0; r < rows.length; r++) {
      var rw = rows[r];
      var g2 = S("g", { opacity: 0 }, lp);
      var y = 280 + r * 36;
      TX(g2, 176, y + 15, rw.name, { "font-size": 12.5, fill: C.ink, "text-anchor": "end" });
      var wpx = Math.max(3, rw.val / 96.82 * 300);
      S("rect", { x: 190, y: y, width: wpx, height: 20, rx: 4, fill: rw.col, opacity: 0.85 }, g2);
      TX(g2, 190 + wpx + 8, y + 15, rw.val.toFixed(2) + " s", { "font-size": 12, fill: C.sub });
      barGs.push(g2);
    }
    var rp = panel(gr, 620, 112, 300, 360, { title: "Why it hurts", tcolor: C.orange });
    var qs = [
      "Every patch solves an l0",
      "(relaxed to l1) minimization",
      "with an iterative solver.",
      "",
      "Quality: state of the art.",
      "Speed: minutes to hours",
      "per image.",
      "",
      "But the solver only ever",
      "outputs one thing:",
      "the HR patch itself."
    ];
    var qTx = [];
    for (var L = 0; L < qs.length; L++) {
      qTx.push(TX(rp, 646, 176 + L * 27, qs[L], { "font-size": 14, fill: L >= 8 ? C.teal : C.ink, opacity: 0 }));
    }
    return {
      update: function (e) {
        for (var i = 0; i < boxGs.length; i++) {
          boxGs[i].setAttribute("opacity", clamp((e - i * 0.1) * 4, 0, 1));
        }
        ar1.grow(clamp((e - 0.12) * 4, 0, 1));
        ar2.grow(clamp((e - 0.22) * 4, 0, 1));
        ar3.grow(clamp((e - 0.32) * 4, 0, 1));
        loop.setAttribute("opacity", clamp((e - 0.3) * 4, 0, 1) * (0.5 + 0.5 * Math.sin(e * 20)));
        for (var j = 0; j < barGs.length; j++) {
          barGs[j].setAttribute("opacity", clamp((e - 0.4 - j * 0.09) * 4, 0, 1));
        }
        for (var k = 0; k < qTx.length; k++) {
          qTx[k].setAttribute("opacity", clamp((e - 0.35 - k * 0.05) * 5, 0, 1));
        }
      }
    };
  }
);

/* Scene 2 - ridge regression replaces the solver */
step(
  "Swap the l0/l1 sparsity penalty for an l2 ridge penalty: the least-squares problem gains a closed-form solution, and the iterative solver disappears.",
  "Ridge regression turns the per-patch solve into algebra.",
  function (gr) {
    var lp = panel(gr, 40, 112, 460, 360, { title: "From sparsity to ridge", tcolor: C.blue });
    TX(lp, 64, 172, "Sparse coding (slow):", { "font-size": 13, "font-weight": 700, fill: C.red });
    eqLine(lp, 64, 204, [
      { t: "min" }, { t: "α", m: "sub" }, { t: " ‖F D" }, { t: "l", m: "sub" }, { t: "α − F y‖" },
      { t: "2", m: "sup" }, { t: " + λ‖α‖" }, { t: "0", m: "sub" }
    ], { "font-size": 17, fill: C.sub });
    TX(lp, 64, 248, "Anchored ridge (fast):", { "font-size": 13, "font-weight": 700, fill: C.teal });
    var eq1 = eqLine(lp, 64, 280, [
      { t: "min" }, { t: "β", m: "sub" }, { t: " ‖y" }, { t: "F", m: "sub" }, { t: " − N" },
      { t: "l", m: "sub" }, { t: "β‖" }, { t: "2", m: "sup" }, { t: " + λ‖β‖" }, { t: "2", m: "sup" }
    ], { "font-size": 17 });
    var eq2 = eqLine(lp, 64, 316, [
      { t: "β = (N" }, { t: "l", m: "sub" }, { t: "T" }, { t: "N" }, { t: "l", m: "sub" }, { t: "T" },
      { t: " + λI)" }, { t: "−1", m: "sup" }, { t: "N" }, { t: "l", m: "sub" }, { t: "T" },
      { t: " y" }, { t: "F", m: "sub" }
    ], { "font-size": 17 });
    var eq3 = eqLine(lp, 64, 352, [
      { t: "x = N" }, { t: "h", m: "sub" }, { t: " β" }
    ], { "font-size": 17 });
    var note = TX(lp, 64, 408, "l2 penalty: well-posed, exact, closed-form", { "font-size": 13.5, fill: C.teal, opacity: 0 });
    var rp = panel(gr, 520, 112, 400, 360, { title: "What changes", tcolor: C.teal });
    var bl = [
      { t: "Sparsity (l0/l1): iterative solve", c: C.sub },
      { t: "per test patch.", c: C.sub },
      { t: "", c: C.sub },
      { t: "Ridge (l2): exact algebraic solution.", c: C.ink },
      { t: "λ stabilizes the ill-posed", c: C.sub },
      { t: "normal equations (set to 0.01).", c: C.sub },
      { t: "", c: C.sub },
      { t: "Everything except yF depends only", c: C.ink },
      { t: "on the dictionary - so precompute", c: C.ink },
      { t: "it offline, once.", c: C.ink }
    ];
    var blTx = [];
    for (var i = 0; i < bl.length; i++) {
      blTx.push(TX(rp, 546, 176 + i * 27, bl[i].t, { "font-size": 14, fill: bl[i].c, opacity: 0 }));
    }
    var big = TX(rp, 546, 452, "iteration  →  one formula", { "font-size": 16, "font-weight": 800, fill: C.orange, opacity: 0 });
    return {
      update: function (e) {
        eq1.setAttribute("opacity", clamp((e - 0.15) * 4, 0, 1));
        eq2.setAttribute("opacity", clamp((e - 0.3) * 4, 0, 1));
        eq3.setAttribute("opacity", clamp((e - 0.45) * 4, 0, 1));
        note.setAttribute("opacity", clamp((e - 0.6) * 4, 0, 1));
        for (var j = 0; j < blTx.length; j++) {
          blTx[j].setAttribute("opacity", clamp((e - 0.2 - j * 0.06) * 5, 0, 1));
        }
        big.setAttribute("opacity", clamp((e - 0.75) * 4, 0, 1));
      }
    };
  }
);

/* Scene 3 - anchored neighborhoods */
step(
  "ANR groups the dictionary into neighborhoods anchored to atoms: correlation for learned K-SVD atoms, Euclidean for raw patches - each anchor owns one precomputed projection.",
  "Anchor each regression to one dictionary atom.",
  function (gr) {
    var lp = panel(gr, 40, 112, 460, 360, { title: "Neighborhoods anchored to atoms", tcolor: C.teal });
    /* 5x4 grid of atoms */
    var pts = [];
    for (var r = 0; r < 4; r++) {
      for (var q = 0; q < 5; q++) {
        pts.push({ x: 110 + q * 84 + (r % 2) * 18, y: 190 + r * 68, anchor: r === 1 && q === 2 });
      }
    }
    var dotGs = [];
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      var g = S("g", { opacity: 0 }, lp);
      var isNb = !p.anchor && Math.abs(p.x - 278) < 70 && Math.abs(p.y - 258) < 70;
      if (p.anchor) {
        S("circle", { cx: p.x, cy: p.y, r: 9, fill: C.red }, g);
        TX(g, p.x + 14, p.y - 8, "dj", { "font-size": 14, "font-weight": 700, fill: C.red });
      } else if (isNb) {
        S("circle", { cx: p.x, cy: p.y, r: 6.5, fill: "#1a2330", stroke: C.teal, "stroke-width": 2.5 }, g);
      } else {
        S("circle", { cx: p.x, cy: p.y, r: 4.5, fill: C.dim }, g);
      }
      dotGs.push(g);
    }
    var ring = S("circle", { cx: 278, cy: 258, r: 74, fill: "none", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "6 6", opacity: 0 }, lp);
    var ringTx = TX(lp, 278, 366, "K nearest neighbors (40 in practice)", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var distTx = TX(lp, 64, 440, "learned atoms: correlation   ·   raw patches: Euclidean", { "font-size": 12.5, fill: C.sub, opacity: 0 });
    var rp = panel(gr, 520, 112, 400, 360, { title: "GR vs ANR", tcolor: C.orange });
    /* GR: one big circle over all dots */
    var gG = S("g", { opacity: 0 }, rp);
    TX(gG, 546, 172, "GR - global regression", { "font-size": 13.5, "font-weight": 700, fill: C.blue });
    for (var m = 0; m < 12; m++) {
      S("circle", { cx: 566 + (m % 6) * 26, cy: 200 + Math.floor(m / 6) * 26, r: 4, fill: C.dim }, gG);
    }
    S("ellipse", { cx: 621, cy: 213, rx: 96, ry: 34, fill: "none", stroke: C.blue, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, gG);
    TX(gG, 736, 208, "one PG for the", { "font-size": 12.5, fill: C.sub });
    TX(gG, 736, 226, "whole dictionary", { "font-size": 12.5, fill: C.sub });
    /* ANR: three small circles */
    var aG = S("g", { opacity: 0 }, rp);
    TX(aG, 546, 292, "ANR - anchored per atom", { "font-size": 13.5, "font-weight": 700, fill: C.teal });
    var anchors = [
      { x: 590, y: 340 }, { x: 680, y: 330 }, { x: 770, y: 345 }
    ];
    for (var n = 0; n < anchors.length; n++) {
      var an = anchors[n];
      S("circle", { cx: an.x, cy: an.y, r: 34, fill: "none", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, aG);
      S("circle", { cx: an.x, cy: an.y, r: 6, fill: C.red }, aG);
      for (var d = 0; d < 5; d++) {
        var ang = d * 1.256 + n;
        S("circle", { cx: an.x + 20 * Math.cos(ang), cy: an.y + 18 * Math.sin(ang), r: 3.5, fill: C.dim }, aG);
      }
    }
    TX(aG, 546, 412, "one Pj per atom: local fits,", { "font-size": 12.5, fill: C.sub });
    TX(aG, 546, 430, "still one lookup + one product", { "font-size": 12.5, fill: C.sub });
    var trade = TX(rp, 546, 456, "GR fastest; ANR best trade-off", { "font-size": 12.5, "font-weight": 700, fill: C.orange, opacity: 0 });
    return {
      update: function (e) {
        for (var i = 0; i < dotGs.length; i++) {
          dotGs[i].setAttribute("opacity", clamp((e - i * 0.02) * 4, 0, 1));
        }
        ring.setAttribute("opacity", clamp((e - 0.45) * 4, 0, 1));
        ringTx.setAttribute("opacity", clamp((e - 0.55) * 4, 0, 1));
        distTx.setAttribute("opacity", clamp((e - 0.65) * 4, 0, 1));
        gG.setAttribute("opacity", clamp((e - 0.3) * 4, 0, 1));
        aG.setAttribute("opacity", clamp((e - 0.5) * 4, 0, 1));
        trade.setAttribute("opacity", clamp((e - 0.8) * 4, 0, 1));
      }
    };
  }
);/* Scene 4 - offline to online split */
step(
  "Everything dictionary-dependent is precomputed into per-atom projections. Test time is lookup, multiply and average - 0.27 s of encoding on Set14 x3.",
  "All solving moves offline; test time is lookup plus multiply.",
  function (gr) {
    var lp = panel(gr, 40, 112, 410, 300, { title: "Offline - once", tcolor: C.blue });
    var off = [
      "train Dl and Dh (K-SVD + pseudo-inverse)",
      "PCA-reduce each atom into features",
      "K nearest neighbors per atom",
      "ridge regression per neighborhood",
      "store the projections Pj"
    ];
    var offGs = [];
    for (var i = 0; i < off.length; i++) {
      var g = S("g", { opacity: 0 }, lp);
      var y = 160 + i * 48;
      S("rect", { x: 70, y: y, width: 350, height: 36, rx: 7, fill: "#1a2330", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 245, y + 23, off[i], { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      if (i < 4) {
        sarr(g, 245, y + 38, 245, y + 46, C.dim, 2);
      }
      offGs.push(g);
    }
    var rp = panel(gr, 510, 112, 410, 300, { title: "Per test image", tcolor: C.teal });
    var on = [
      "extract LR patch, get features yF",
      "find the nearest atom dj",
      "x = Pj · yF   (one product)",
      "overlap-average the patches",
      "high-resolution image"
    ];
    var onGs = [];
    for (var j = 0; j < on.length; j++) {
      var g2 = S("g", { opacity: 0 }, rp);
      var y2 = 160 + j * 48;
      S("rect", { x: 540, y: y2, width: 350, height: 36, rx: 7, fill: "#1a2330", stroke: C.teal, "stroke-width": 1.5 }, g2);
      TX(g2, 715, y2 + 23, on[j], { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      if (j < 4) {
        sarr(g2, 715, y2 + 38, 715, y2 + 46, C.dim, 2);
      }
      onGs.push(g2);
    }
    var mid = sarr(gr, 456, 262, 504, 262, C.orange, 3);
    /* speedup chips */
    var chips = [
      "0.27 s / image",
      "330× faster than SC",
      "13× vs Zeyde",
      "21× vs NE+LLE",
      "131× vs NE+NNLS"
    ];
    var chipGs = [];
    for (var c = 0; c < chips.length; c++) {
      var g3 = S("g", { opacity: 0 }, gr);
      var cx = 50 + c * 174;
      S("rect", { x: cx, y: 430, width: 164, height: 34, rx: 17, fill: "#12241c", stroke: C.teal, "stroke-width": 1.5 }, g3);
      TX(g3, cx + 82, 452, chips[c], { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      chipGs.push(g3);
    }
    return {
      update: function (e) {
        for (var i = 0; i < offGs.length; i++) {
          offGs[i].setAttribute("opacity", clamp((e - i * 0.09) * 4, 0, 1));
        }
        mid.grow(clamp((e - 0.4) * 4, 0, 1));
        for (var j = 0; j < onGs.length; j++) {
          onGs[j].setAttribute("opacity", clamp((e - 0.45 - j * 0.08) * 4, 0, 1));
        }
        for (var c = 0; c < chipGs.length; c++) {
          chipGs[c].setAttribute("opacity", clamp((e - 0.75 - c * 0.05) * 4, 0, 1));
        }
      }
    };
  }
);

/* Scene 5 - headline numbers */
step(
  "Headlines: Set14 x3 - 28.65 dB in 0.90 s, within 0.02 dB of the best method; Set5 - best average at x2 and x3, sub-second everywhere.",
  "Near-best quality at a fraction of the time.",
  function (gr) {
    var lp = panel(gr, 40, 112, 480, 360, { title: "Set14 x3 - PSNR (dB) vs time (s)", tcolor: C.blue });
    /* dashed bicubic baseline */
    S("line", { x1: 70, y1: 430, x2: 490, y2: 430, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "6 6" }, lp);
    TX(lp, 70, 160, "dashed line: Bicubic 27.54 dB", { "font-size": 11.5, fill: C.dim });
    var bars = [
      { name: "SC", val: 28.31, t: "96.82", col: C.red },
      { name: "Zeyde", val: 28.67, t: "4.14", col: C.orange },
      { name: "GR", val: 28.31, t: "0.64", col: C.blue },
      { name: "ANR", val: 28.65, t: "0.90", col: C.teal }
    ];
    var barGs = [];
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i];
      var g = S("g", { opacity: 0 }, lp);
      var cx = 130 + i * 96;
      var h = (b.val - 27.54) * 170;
      S("rect", { x: cx - 30, y: 430 - h, width: 60, height: h, rx: 4, fill: b.col, opacity: 0.85 }, g);
      TX(g, cx, 430 - h - 10, b.val.toFixed(2), { "font-size": 13.5, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, cx, 450, b.name, { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(g, cx, 466, b.t + " s", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      barGs.push(g);
    }
    var rp = panel(gr, 540, 112, 380, 360, { title: "Set5 averages (dB)", tcolor: C.teal });
    var s5 = [
      { sc: "x2", val: "35.83", note: "best" },
      { sc: "x3", val: "31.92", note: "best" },
      { sc: "x4", val: "29.69", note: "tied with Zeyde" }
    ];
    var s5Gs = [];
    for (var k = 0; k < s5.length; k++) {
      var g2 = S("g", { opacity: 0 }, rp);
      var y = 180 + k * 52;
      TX(g2, 570, y, s5[k].sc, { "font-size": 16, "font-weight": 700, fill: C.sub });
      TX(g2, 640, y, s5[k].val, { "font-size": 20, "font-weight": 800, fill: C.teal });
      TX(g2, 730, y, s5[k].note, { "font-size": 13, fill: C.sub });
      s5Gs.push(g2);
    }
    var ch1 = TX(rp, 570, 360, "within 0.02 dB of the best method", { "font-size": 14, "font-weight": 700, fill: C.orange, opacity: 0 });
    var ch2 = TX(rp, 570, 392, "sub-second encoding per image", { "font-size": 14, "font-weight": 700, fill: C.orange, opacity: 0 });
    return {
      update: function (e) {
        for (var i = 0; i < barGs.length; i++) {
          barGs[i].setAttribute("opacity", clamp((e - i * 0.12) * 4, 0, 1));
        }
        for (var k = 0; k < s5Gs.length; k++) {
          s5Gs[k].setAttribute("opacity", clamp((e - 0.3 - k * 0.1) * 4, 0, 1));
        }
        ch1.setAttribute("opacity", clamp((e - 0.65) * 4, 0, 1));
        ch2.setAttribute("opacity", clamp((e - 0.75) * 4, 0, 1));
      }
    };
  }
);function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "Anchored Neighborhood Regression for Fast Example-Based Super-Resolution", { "font-size": 21, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Timofte, De Smet, Van Gool - ICCV 2013 - one precomputed ridge regression per dictionary atom replaces the iterative solver", { "font-size": 14, fill: C.sub });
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
