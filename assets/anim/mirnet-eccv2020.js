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
/* Scene 1 - one net, many degradations */
step(
  "MIRNet takes a degraded photo and returns a restored one: real sensor noise gone, resolution lifted, darkness brightened - with the same recursive architecture.",
  "One design, trained end to end per degradation.",
  function (gr) {
    var lp = panel(gr, 40, 112, 580, 360, { title: "One input, one network", tcolor: C.blue });
    S("rect", { x: 70, y: 220, width: 120, height: 90, rx: 8, fill: "#141b23", stroke: C.red, "stroke-width": 2 }, lp);
    var dots = [];
    for (var i = 0; i < 26; i++) {
      dots.push(S("circle", { cx: 80 + (i * 43) % 104, cy: 230 + (i * 29) % 70, r: 2.2, fill: C.red, opacity: 0 }, lp));
    }
    TX(lp, 130, 336, "noisy / low-res / dark", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var a1 = sarr(gr, 200, 265, 258, 265, C.sub, 2.5);
    S("rect", { x: 266, y: 220, width: 120, height: 90, rx: 8, fill: "#12241f", stroke: C.teal, "stroke-width": 2.5 }, lp);
    TX(lp, 326, 258, "MIRNet", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(lp, 326, 280, "recursive", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var a2 = sarr(gr, 396, 265, 454, 265, C.sub, 2.5);
    S("rect", { x: 462, y: 220, width: 120, height: 90, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 2 }, lp);
    S("path", { d: "M" + 478 + " 288 l22 -26 l16 14 l14 -20 l20 32 z", fill: C.teal, opacity: 0.55 }, lp);
    S("circle", { cx: 560, cy: 244, r: 8, fill: C.orange, opacity: 0.8 }, lp);
    TX(lp, 522, 336, "restored image", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var rp = panel(gr, 640, 112, 280, 360, { title: "Same architecture for", tcolor: C.teal });
    var rows = [
      "denoising, real sensors",
      "super-resolution x2 / x3 / x4",
      "low-light enhancement",
      "expert retouching"
    ];
    var rowsTx = [];
    for (var L = 0; L < rows.length; L++) {
      rowsTx.push(TX(rp, 664, 190 + L * 46, rows[L], { "font-size": 14.5, fill: C.ink, opacity: 0 }));
    }
    var note = TX(rp, 780, 420, "", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    return {
      update: function (e) {
        var k = ease(clamp(e / 0.4, 0, 1));
        for (var c = 0; c < dots.length; c++) dots[c].setAttribute("opacity", 0.85 * k);
        a1.grow(ease(clamp((e - 0.25) / 0.2, 0, 1)));
        a2.grow(ease(clamp((e - 0.4) / 0.2, 0, 1)));
        for (var r2 = 0; r2 < rowsTx.length; r2++) {
          rowsTx[r2].setAttribute("opacity", clamp((e - 0.3 - r2 * 0.14) * 5, 0, 1));
        }
        note.textContent = clamp((e - 0.75) * 4, 0, 1) > 0 ? "no pretraining, no post-processing" : "";
      }
    };
  }
);

/* Scene 2 - the multi-resolution residual block */
step(
  "Inside every block, three parallel streams run at full, half and quarter resolution: the main branch keeps all pixels, the side branches read the scene globally.",
  "Anti-aliased residual resizing carries information between scales.",
  function (gr) {
    var pl = panel(gr, 40, 112, 600, 360, { title: "Multi-resolution residual block", tcolor: C.blue });
    var lanes = [
      { y: 175, lab: "full res", ch: "64 ch" },
      { y: 265, lab: "1/2 res", ch: "128 ch" },
      { y: 355, lab: "1/4 res", ch: "256 ch" }
    ];
    var laneGs = [];
    for (var L = 0; L < 3; L++) {
      var ly = lanes[L].y;
      var g = S("g", { opacity: 0 }, pl);
      TX(g, 62, ly + 22, lanes[L].lab, { "font-size": 13, fill: C.sub });
      S("rect", { x: 130, y: ly, width: 86, height: 34, rx: 7, fill: "#12241f", stroke: C.teal, "stroke-width": 1.6 }, g);
      TX(g, 173, ly + 22, "DAU", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      S("rect", { x: 260, y: ly, width: 86, height: 34, rx: 7, fill: "#12241f", stroke: C.teal, "stroke-width": 1.6 }, g);
      TX(g, 303, ly + 22, "DAU", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      S("line", { x1: 216, y1: ly + 17, x2: 260, y2: ly + 17, stroke: C.dim, "stroke-width": 2 }, g);
      S("path", { d: "M" + 254 + " " + (ly + 12) + " l6 5 l-6 5 z", fill: C.dim }, g);
      S("rect", { x: 390, y: ly, width: 86, height: 34, rx: 7, fill: "#1a2334", stroke: C.blue, "stroke-width": 1.6 }, g);
      TX(g, 433, ly + 22, "SKFF", { "font-size": 12.5, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 520, ly + 22, lanes[L].ch, { "font-size": 13, fill: C.sub });
      laneGs.push(g);
    }
    var dn1 = sarr(gr, 118, 213, 118, 258, C.dim, 2);
    var dn2 = sarr(gr, 118, 303, 118, 348, C.dim, 2);
    var up1 = sarr(gr, 500, 258, 500, 213, C.orange, 2);
    var up2 = sarr(gr, 500, 348, 500, 303, C.orange, 2);
    var rp = panel(gr, 660, 112, 260, 360, { title: "Why three streams?", tcolor: C.teal });
    var rows = [
      "main stream keeps every pixel",
      "side streams add context",
      "anti-aliased downsampling",
      "residual resizes keep alignment"
    ];
    var rowsTx = [];
    for (var R = 0; R < rows.length; R++) {
      rowsTx.push(TX(rp, 682, 190 + R * 46, rows[R], { "font-size": 14, fill: C.ink, opacity: 0 }));
    }
    return {
      update: function (e) {
        for (var c = 0; c < 3; c++) {
          laneGs[c].setAttribute("opacity", ease(clamp((e - c * 0.16) / 0.22, 0, 1)));
        }
        dn1.grow(ease(clamp((e - 0.45) / 0.15, 0, 1)));
        dn2.grow(ease(clamp((e - 0.52) / 0.15, 0, 1)));
        up1.grow(ease(clamp((e - 0.6) / 0.15, 0, 1)));
        up2.grow(ease(clamp((e - 0.67) / 0.15, 0, 1)));
        for (var r2 = 0; r2 < rowsTx.length; r2++) {
          rowsTx[r2].setAttribute("opacity", clamp((e - 0.2 - r2 * 0.15) * 5, 0, 1));
        }
      }
    };
  }
);

/* Scene 3 - SKFF: fuse then select */
step(
  "Selective kernel feature fusion first sums the streams into one context descriptor, then lets a softmax decide, per channel, how much each stream contributes to the fused output.",
  "Attention fusion: 2,049 parameters, better than sum or concatenation.",
  function (gr) {
    var pl = panel(gr, 40, 112, 520, 360, { title: "SKFF: fuse, then select", tcolor: C.orange });
    var chips = [];
    var ys = [175, 255, 335];
    for (var i = 0; i < 3; i++) {
      var cg = S("g", { opacity: 0 }, pl);
      S("rect", { x: 66, y: ys[i], width: 46, height: 30, rx: 6, fill: "#1a2334", stroke: C.blue, "stroke-width": 1.6 }, cg);
      TX(cg, 89, ys[i] + 20, "L" + (i + 1), { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      chips.push(cg);
    }
    var sg = S("g", { opacity: 0 }, pl);
    S("circle", { cx: 160, cy: 265, r: 14, fill: "none", stroke: C.ink, "stroke-width": 2 }, sg);
    TX(sg, 160, 271, "+", { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    var gg = S("g", { opacity: 0 }, pl);
    S("rect", { x: 196, y: 250, width: 46, height: 30, rx: 6, fill: "#141b23", stroke: C.sub, "stroke-width": 1.6 }, gg);
    TX(gg, 219, 270, "GAP", { "font-size": 12, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    var convb = S("g", { opacity: 0 }, pl);
    S("rect", { x: 252, y: 252, width: 24, height: 26, rx: 4, fill: "#141b23", stroke: C.dim, "stroke-width": 1.6 }, convb);
    var vchips = [];
    for (var v = 0; v < 3; v++) {
      var vg = S("g", { opacity: 0 }, pl);
      S("rect", { x: 292, y: ys[v], width: 40, height: 28, rx: 6, fill: "#241a20", stroke: C.orange, "stroke-width": 1.6 }, vg);
      TX(vg, 312, ys[v] + 19, "v" + (v + 1), { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
      vchips.push(vg);
    }
    var smg = S("g", { opacity: 0 }, pl);
    S("rect", { x: 340, y: 248, width: 64, height: 34, rx: 8, fill: "#12241f", stroke: C.teal, "stroke-width": 1.8 }, smg);
    TX(smg, 372, 269, "softmax", { "font-size": 10, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    var schips = [];
    for (var s2 = 0; s2 < 3; s2++) {
      var sg3 = S("g", { opacity: 0 }, pl);
      S("rect", { x: 412, y: ys[s2] + 2, width: 36, height: 26, rx: 6, fill: "#12241f", stroke: C.teal, "stroke-width": 1.6 }, sg3);
      TX(sg3, 430, ys[s2] + 20, "s" + (s2 + 1), { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      schips.push(sg3);
    }
    var ug = S("g", { opacity: 0 }, pl);
    S("rect", { x: 466, y: 250, width: 44, height: 30, rx: 6, fill: "#12241f", stroke: C.ink, "stroke-width": 2 }, ug);
    TX(ug, 488, 270, "U", { "font-size": 14, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    var w1 = sarr(gr, 112, 190, 146, 254, C.dim, 1.8);
    var w2 = sarr(gr, 112, 270, 146, 265, C.dim, 1.8);
    var w3 = sarr(gr, 112, 350, 146, 276, C.dim, 1.8);
    var w4 = sarr(gr, 174, 265, 196, 265, C.dim, 1.8);
    var w5 = sarr(gr, 242, 265, 252, 265, C.dim, 1.8);
    var w6 = sarr(gr, 276, 262, 292, 192, C.dim, 1.6);
    var w7 = sarr(gr, 276, 265, 292, 269, C.dim, 1.6);
    var w8 = sarr(gr, 276, 268, 292, 346, C.dim, 1.6);
    var w9 = sarr(gr, 332, 192, 344, 254, C.dim, 1.6);
    var w10 = sarr(gr, 332, 268, 344, 266, C.dim, 1.6);
    var w11 = sarr(gr, 332, 346, 344, 278, C.dim, 1.6);
    var w12 = sarr(gr, 400, 264, 412, 192, C.teal, 1.6);
    var w13 = sarr(gr, 400, 266, 412, 268, C.teal, 1.6);
    var w14 = sarr(gr, 400, 268, 412, 348, C.teal, 1.6);
    var rp = panel(gr, 580, 112, 340, 360, { title: "The two operators", tcolor: C.orange });
    var rows = [
      "fuse: sum streams, pool, squeeze channels",
      "select: softmax over per-stream scores",
      "output: weighted sum of the streams",
      "each region trusts fine or coarse evidence"
    ];
    var rowsTx = [];
    for (var R = 0; R < rows.length; R++) {
      rowsTx.push(TX(rp, 602, 190 + R * 44, rows[R], { "font-size": 13.5, fill: C.ink, opacity: 0 }));
    }
    var eq1 = eqLine(rp, 602, 380, [{ t: "L = L" }, { t: "1", m: "sub" }, { t: " + L" }, { t: "2", m: "sub" }, { t: " + L" }, { t: "3", m: "sub" }], { "font-size": 15, fill: C.blue });
    var eq2 = eqLine(rp, 602, 416, [{ t: "U = s" }, { t: "1", m: "sub" }, { t: "·L" }, { t: "1", m: "sub" }, { t: " + s" }, { t: "2", m: "sub" }, { t: "·L" }, { t: "2", m: "sub" }, { t: " + s" }, { t: "3", m: "sub" }, { t: "·L" }, { t: "3", m: "sub" }], { "font-size": 15, fill: C.teal });
    return {
      update: function (e) {
        for (var c = 0; c < 3; c++) {
          chips[c].setAttribute("opacity", clamp((e - c * 0.06) * 5, 0, 1));
        }
        var k1 = ease(clamp((e - 0.15) / 0.15, 0, 1));
        sg.setAttribute("opacity", k1);
        w1.grow(k1); w2.grow(k1); w3.grow(k1);
        gg.setAttribute("opacity", clamp((e - 0.28) * 6, 0, 1));
        w4.grow(ease(clamp((e - 0.3) / 0.12, 0, 1)));
        convb.setAttribute("opacity", clamp((e - 0.36) * 6, 0, 1));
        w5.grow(ease(clamp((e - 0.38) / 0.1, 0, 1)));
        for (var v = 0; v < 3; v++) vchips[v].setAttribute("opacity", clamp((e - 0.42 - v * 0.05) * 6, 0, 1));
        w6.grow(ease(clamp((e - 0.42) / 0.12, 0, 1)));
        w7.grow(ease(clamp((e - 0.46) / 0.12, 0, 1)));
        w8.grow(ease(clamp((e - 0.5) / 0.12, 0, 1)));
        smg.setAttribute("opacity", clamp((e - 0.55) * 6, 0, 1));
        w9.grow(ease(clamp((e - 0.56) / 0.1, 0, 1)));
        w10.grow(ease(clamp((e - 0.59) / 0.1, 0, 1)));
        w11.grow(ease(clamp((e - 0.62) / 0.1, 0, 1)));
        for (var s3 = 0; s3 < 3; s3++) schips[s3].setAttribute("opacity", clamp((e - 0.66 - s3 * 0.04) * 6, 0, 1));
        w12.grow(ease(clamp((e - 0.7) / 0.1, 0, 1)));
        w13.grow(ease(clamp((e - 0.73) / 0.1, 0, 1)));
        w14.grow(ease(clamp((e - 0.76) / 0.1, 0, 1)));
        ug.setAttribute("opacity", clamp((e - 0.82) * 6, 0, 1));
        for (var r2 = 0; r2 < rowsTx.length; r2++) {
          rowsTx[r2].setAttribute("opacity", clamp((e - 0.25 - r2 * 0.14) * 5, 0, 1));
        }
      }
    };
  }
);/* Scene 4 - dual attention unit */
step(
  "Each stream refines itself twice with a dual attention unit: a spatial gate decides where to look, a channel gate decides which filters matter - both multiply features, never delete them.",
  "Where and what, asked of every feature map.",
  function (gr) {
    var sp = panel(gr, 40, 112, 440, 360, { title: "Spatial attention: where", tcolor: C.teal });
    TX(sp, 62, 175, "M", { "font-size": 15, "font-weight": 800, fill: C.ink });
    var g1 = S("g", { opacity: 0 }, sp);
    S("rect", { x: 92, y: 152, width: 52, height: 26, rx: 6, fill: "#12241f", stroke: C.teal, "stroke-width": 1.5 }, g1);
    TX(g1, 118, 169, "GAP", { "font-size": 11, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    var g2 = S("g", { opacity: 0 }, sp);
    S("rect", { x: 92, y: 184, width: 52, height: 26, rx: 6, fill: "#12241f", stroke: C.teal, "stroke-width": 1.5 }, g2);
    TX(g2, 118, 201, "GMP", { "font-size": 11, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    var g3 = S("g", { opacity: 0 }, sp);
    S("circle", { cx: 172, cy: 181, r: 12, fill: "none", stroke: C.ink, "stroke-width": 1.8 }, g3);
    TX(g3, 172, 186, "C", { "font-size": 12, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    var g4 = S("g", { opacity: 0 }, sp);
    S("rect", { x: 200, y: 168, width: 30, height: 26, rx: 4, fill: "#1a2334", stroke: C.blue, "stroke-width": 1.5 }, g4);
    TX(g4, 215, 186, "f", { "font-size": 12, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    var g5 = S("g", { opacity: 0 }, sp);
    S("rect", { x: 244, y: 168, width: 34, height: 26, rx: 4, fill: "#141b23", stroke: C.sub, "stroke-width": 1.5 }, g5);
    TX(g5, 261, 186, "conv", { "font-size": 10.5, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    var g6 = S("g", { opacity: 0 }, sp);
    S("circle", { cx: 302, cy: 181, r: 12, fill: "none", stroke: C.orange, "stroke-width": 1.8 }, g6);
    TX(g6, 302, 187, "s", { "font-size": 13, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
    var grid = [], gridOp = [];
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 6; c++) {
        var op = [0.15, 0.3, 0.7, 0.9, 0.5, 0.2][(r * 6 + c) % 6] + (c === 3 || c === 4 ? 0.1 : 0);
        grid.push(S("rect", { x: 330 + c * 16, y: 152 + r * 15, width: 14, height: 13, fill: C.teal, opacity: 0 }, sp));
        gridOp.push(Math.min(op, 0.95));
      }
    }
    var gate = TX(sp, 378, 236, "f-hat rescales M", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var note1 = TX(sp, 260, 420, "a learned gate per pixel: boost texture and edges", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ch = panel(gr, 500, 112, 420, 360, { title: "Channel attention: what", tcolor: C.blue });
    TX(ch, 522, 175, "M", { "font-size": 15, "font-weight": 800, fill: C.ink });
    var h1 = S("g", { opacity: 0 }, ch);
    S("rect", { x: 550, y: 160, width: 46, height: 26, rx: 6, fill: "#12241f", stroke: C.teal, "stroke-width": 1.5 }, h1);
    TX(h1, 573, 177, "GAP", { "font-size": 11, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    var bars1 = [];
    for (var b = 0; b < 6; b++) {
      bars1.push(S("rect", { x: 612 + b * 12, y: 186 - b * 4, width: 9, height: 20 + b * 8, fill: C.blue, opacity: 0 }, ch));
    }
    var h2 = S("g", { opacity: 0 }, ch);
    S("rect", { x: 696, y: 152, width: 26, height: 30, rx: 4, fill: "#1a2334", stroke: C.blue, "stroke-width": 1.5 }, h2);
    S("rect", { x: 730, y: 160, width: 34, height: 26, rx: 4, fill: "#141b23", stroke: C.sub, "stroke-width": 1.5 }, h2);
    TX(h2, 747, 177, "conv", { "font-size": 10.5, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    var h3 = S("g", { opacity: 0 }, ch);
    S("circle", { cx: 790, cy: 173, r: 12, fill: "none", stroke: C.orange, "stroke-width": 1.8 }, h3);
    TX(h3, 790, 179, "s", { "font-size": 13, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
    var bars2 = [];
    for (var b2 = 0; b2 < 6; b2++) {
      bars2.push(S("rect", { x: 612 + b2 * 12, y: 250, width: 9, height: [10, 26, 14, 30, 8, 20][b2], fill: C.teal, opacity: 0 }, ch));
    }
    var dhat = TX(ch, 660, 306, "d-hat: per-channel emphasis", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var note2 = TX(ch, 710, 420, "which filters matter for this patch of the image", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (e) {
        g1.setAttribute("opacity", clamp(e * 8, 0, 1));
        g2.setAttribute("opacity", clamp((e - 0.06) * 8, 0, 1));
        g3.setAttribute("opacity", clamp((e - 0.14) * 8, 0, 1));
        g4.setAttribute("opacity", clamp((e - 0.22) * 8, 0, 1));
        g5.setAttribute("opacity", clamp((e - 0.3) * 8, 0, 1));
        g6.setAttribute("opacity", clamp((e - 0.38) * 8, 0, 1));
        for (var q = 0; q < grid.length; q++) {
          grid[q].setAttribute("opacity", clamp((e - 0.44 - (q % 6) * 0.02) * 4, 0, 1) * gridOp[q]);
        }
        gate.setAttribute("opacity", clamp((e - 0.6) * 5, 0, 1));
        note1.setAttribute("opacity", clamp((e - 0.7) * 5, 0, 1));
        h1.setAttribute("opacity", clamp((e - 0.1) * 8, 0, 1));
        for (var p = 0; p < bars1.length; p++) bars1[p].setAttribute("opacity", clamp((e - 0.16 - p * 0.02) * 5, 0, 1) * 0.9);
        h2.setAttribute("opacity", clamp((e - 0.32) * 8, 0, 1));
        h3.setAttribute("opacity", clamp((e - 0.4) * 8, 0, 1));
        for (var p2 = 0; p2 < bars2.length; p2++) bars2[p2].setAttribute("opacity", clamp((e - 0.46 - p2 * 0.02) * 5, 0, 1) * 0.9);
        dhat.setAttribute("opacity", clamp((e - 0.62) * 5, 0, 1));
        note2.setAttribute("opacity", clamp((e - 0.72) * 5, 0, 1));
      }
    };
  }
);

/* Scene 5 - results: first on every benchmark */
step(
  "On all four headline benchmarks MIRNet tops the field: real-noise denoising on SIDD and DND, and enhancement on LoL and FiveK.",
  "PSNR in dB - higher is better.",
  function (gr) {
    var pl = panel(gr, 40, 112, 880, 360, { title: "PSNR (dB) against prior best", tcolor: C.teal });
    var groups = [
      { lab: "SIDD denoise", prior: ["VDN", 39.28], mir: ["MIRNet", 39.72] },
      { lab: "DND denoise", prior: ["VDN", 39.38], mir: ["MIRNet", 39.88] },
      { lab: "LoL low-light", prior: ["KinD", 20.87], mir: ["MIRNet", 24.14] },
      { lab: "FiveK retouch", prior: ["DeepUPE", 23.04], mir: ["MIRNet", 23.73] }
    ];
    var x0 = 250, scale = 590 / 42;
    var rects = [], vals = [], labs = [];
    for (var g = 0; g < groups.length; g++) {
      var gy = 160 + g * 78;
      labs.push(TX(pl, 62, gy + 16, groups[g].lab, { "font-size": 14, fill: C.ink, opacity: 0 }));
      var rows = [
        { name: groups[g].prior[0], val: groups[g].prior[1], col: C.dim, dy: 0 },
        { name: groups[g].mir[0], val: groups[g].mir[1], col: C.teal, dy: 30 }
      ];
      for (var r = 0; r < rows.length; r++) {
        var w = rows[r].val * scale;
        rects.push(S("rect", { x: x0, y: gy + r * 30, width: 0, height: 22, rx: 4, fill: rows[r].col, opacity: r === 1 ? 0.95 : 0.75 }, pl));
        var vt = TX(pl, x0 + w + 8, gy + r * 30 + 16, rows[r].name + " " + rows[r].val.toFixed(2), { "font-size": 12.5, fill: r === 1 ? C.teal : C.sub, opacity: 0 });
        vals.push({ w: w, t: vt });
      }
    }
    S("line", { x1: x0, y1: 140, x2: x0, y2: 452, stroke: C.line, "stroke-width": 1.5 }, pl);
    var note = TX(pl, 480, 467, "", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
    return {
      update: function (e) {
        for (var i = 0; i < labs.length; i++) labs[i].setAttribute("opacity", clamp((e - i * 0.08) * 5, 0, 1));
        for (var r2 = 0; r2 < rects.length; r2++) {
          var k = ease(clamp((e - 0.1 - Math.floor(r2 / 2) * 0.12 - (r2 % 2) * 0.05) / 0.25, 0, 1));
          rects[r2].setAttribute("width", vals[r2].w * k);
          vals[r2].t.setAttribute("opacity", clamp((e - 0.25 - Math.floor(r2 / 2) * 0.12) * 4, 0, 1));
        }
        note.textContent = clamp((e - 0.8) * 5, 0, 1) > 0 ? "MIRNet first on all four benchmarks" : "";
      }
    };
  }
);

/* Scene 6 - headline */
step(
  "The payoff: enriched multi-resolution features let one recursive network lead denoising, real-world super-resolution and enhancement benchmarks at once.",
  "Zamir et al., ECCV 2020 - code at github.com/swz30/MIRNet.",
  function (gr) {
    var p1 = panel(gr, 40, 112, 280, 230, { title: "Denoising", tcolor: C.teal });
    var t1 = TX(p1, 64, 176, "SIDD   39.72", { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 });
    var t2 = TX(p1, 64, 212, "DND    39.88", { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 });
    var t3 = TX(p1, 64, 252, "vs VDN 39.28 / 39.38", { "font-size": 12.5, fill: C.sub, opacity: 0 });
    var t4 = TX(p1, 64, 292, "real sensor noise", { "font-size": 12.5, fill: C.dim, opacity: 0 });
    var p2 = panel(gr, 340, 112, 280, 230, { title: "Super-resolution", tcolor: C.blue });
    var t5 = TX(p2, 364, 176, "RealSR x4  29.14", { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 });
    var t6 = TX(p2, 364, 212, "x2 34.35 / x3 31.16", { "font-size": 14, fill: C.ink, opacity: 0 });
    var t7 = TX(p2, 364, 252, "real captures, both cameras", { "font-size": 12.5, fill: C.sub, opacity: 0 });
    var t8 = TX(p2, 364, 292, "ahead of LP-KPN", { "font-size": 12.5, fill: C.dim, opacity: 0 });
    var p3 = panel(gr, 640, 112, 280, 230, { title: "Enhancement", tcolor: C.orange });
    var t9 = TX(p3, 664, 176, "LoL     24.14", { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 });
    var t10 = TX(p3, 664, 212, "FiveK   23.73", { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 });
    var t11 = TX(p3, 664, 252, "best prior 20.87 / 23.04", { "font-size": 12.5, fill: C.sub, opacity: 0 });
    var t12 = TX(p3, 664, 292, "low light and retouching", { "font-size": 12.5, fill: C.dim, opacity: 0 });
    var head = TX(gr, 480, 404, "detail and context, fused by attention", { "font-size": 30, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var sub = TX(gr, 480, 440, "one recursive net restores noise, resolution and brightness", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var all = [t1, t2, t3, t4, t5, t6, t7, t8, t9, t10, t11, t12];
    return {
      update: function (e) {
        for (var t = 0; t < all.length; t++) {
          all[t].setAttribute("opacity", clamp((e - (t % 4) * 0.08 - Math.floor(t / 4) * 0.05) * 4, 0, 1) * (t % 4 >= 2 ? 0.9 : 1));
        }
        var k = ease(clamp((e - 0.5) / 0.3, 0, 1));
        head.setAttribute("opacity", k);
        sub.setAttribute("opacity", clamp((e - 0.7) * 4, 0, 1));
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
    TX(svg, 40, 52, "MIRNet: Learning Enriched Features for Image Restoration", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Zamir et al. - ECCV 2020 - three streams, dual attention, one recursive network", { "font-size": 14, fill: C.sub });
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
