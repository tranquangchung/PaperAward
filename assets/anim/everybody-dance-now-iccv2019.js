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
/* Scene 1 - why per-frame synthesis flickers */
step(
  "Synthesizing each frame from its own stick figure leaves nothing tying frames together: clothing, face and lighting flicker.",
  "Frame-by-frame synthesis has no memory - motion turns into flicker.",
  function (gr) {
    var lp = panel(gr, 40, 112, 460, 360, { title: "Frame-by-frame (FBF)", tcolor: C.red });
    function limb(g, x, y, dx, dy, col) {
      return S("line", { x1: x, y1: y, x2: x + dx, y2: y + dy, stroke: col, "stroke-width": 2, "stroke-linecap": "round" }, g);
    }
    function figure(g, x, y, col, aL, aR, lL, lR) {
      S("circle", { cx: x, cy: y, r: 6, fill: "none", stroke: col, "stroke-width": 2 }, g);
      limb(g, x, y + 6, 0, 26, col);
      limb(g, x, y + 12, aL[0], aL[1], col);
      limb(g, x, y + 12, aR[0], aR[1], col);
      limb(g, x, y + 32, lL[0], lL[1], col);
      limb(g, x, y + 32, lR[0], lR[1], col);
    }
    var xs = [110, 250, 390];
    TX(lp, 64, 150, "Source pose sweeps smoothly:", { "font-size": 12.5, fill: C.sub });
    var src = [
      { aL: [-20, -8], aR: [20, -8], lL: [-8, 20], lR: [8, 20] },
      { aL: [-24, 2], aR: [24, 2], lL: [-9, 20], lR: [9, 19] },
      { aL: [-18, 10], aR: [18, 10], lL: [-10, 19], lR: [6, 21] }
    ];
    var gs = [];
    for (var i = 0; i < 3; i++) {
      var g = S("g", { opacity: 0 }, lp);
      figure(g, xs[i], 170, C.blue, src[i].aL, src[i].aR, src[i].lL, src[i].lR);
      TX(g, xs[i], 232, "t" + (i - 1), { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      gs.push(g);
    }
    TX(lp, 64, 262, "GAN paints each one alone:", { "font-size": 12.5, fill: C.sub });
    var jit = [
      { aL: [-20, -8], aR: [26, -14], lL: [-8, 20], lR: [10, 18] },
      { aL: [-18, 6], aR: [24, 0], lL: [-11, 18], lR: [8, 21] },
      { aL: [-24, 4], aR: [16, 14], lL: [-7, 21], lR: [9, 19] }
    ];
    var go = [];
    for (var j = 0; j < 3; j++) {
      var g2 = S("g", { opacity: 0 }, lp);
      figure(g2, xs[j], 282, C.ink, jit[j].aL, jit[j].aR, jit[j].lL, jit[j].lR);
      go.push(g2);
    }
    S("path", { d: "M 150 330 l 8 -10 l 8 10 l 8 -10 l 8 10", fill: "none", stroke: C.red, "stroke-width": 2 }, lp);
    S("path", { d: "M 290 330 l 8 -10 l 8 10 l 8 -10 l 8 10", fill: "none", stroke: C.red, "stroke-width": 2 }, lp);
    TX(lp, 64, 366, "Same dance, same person - yet hands,", { "font-size": 13, fill: C.red });
    TX(lp, 64, 386, "face and fabric shift frame to frame.", { "font-size": 13, fill: C.red });
    TX(lp, 64, 424, "Discriminators judge single frames,", { "font-size": 13, fill: C.sub });
    TX(lp, 64, 444, "so no loss ever punishes the flicker.", { "font-size": 13, fill: C.sub });
    var rp = panel(gr, 520, 112, 400, 360, { title: "The fix: give G memory", tcolor: C.teal });
    var qs = [
      "G maps one stick figure",
      "to one frame - it has never",
      "seen the previous output.",
      "",
      "Everybody Dance Now feeds",
      "the frame just generated",
      "back in as input, so the",
      "next frame grows out of",
      "the last one: temporal",
      "smoothing (Section 3.2).",
      "",
      "Result: motion stays smooth",
      "while identity stays put."
    ];
    var qTx = [];
    for (var L = 0; L < qs.length; L++) {
      qTx.push(TX(rp, 546, 168 + L * 23, qs[L], { "font-size": 13, fill: L >= 4 && L <= 9 ? C.teal : C.ink, opacity: 0 }));
    }
    return {
      update: function (e) {
        for (var i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", clamp((e - i * 0.07) * 4, 0, 1));
        for (var j = 0; j < go.length; j++) go[j].setAttribute("opacity", clamp((e - 0.25 - j * 0.07) * 4, 0, 1));
        for (var m = 0; m < qTx.length; m++) qTx[m].setAttribute("opacity", clamp((e - 0.35 - m * 0.04) * 5, 0, 1));
      }
    };
  }
);

/* Scene 2 - pose extraction and normalization */
step(
  "A pretrained pose detector turns frames into stick figures; normalization rescales them to the target's height and ankle span before painting.",
  "Pose is the only bridge between two different people.",
  function (gr) {
    var lp = panel(gr, 40, 112, 880, 360, { title: "From pixels to a congruent skeleton", tcolor: C.blue });
    function limb(g, x, y, dx, dy, col) {
      return S("line", { x1: x, y1: y, x2: x + dx, y2: y + dy, stroke: col, "stroke-width": 2, "stroke-linecap": "round" }, g);
    }
    var gA = S("g", { opacity: 0 }, lp);
    S("rect", { x: 70, y: 150, width: 100, height: 130, rx: 6, fill: "#1a2330", stroke: C.line, "stroke-width": 1.5 }, gA);
    S("circle", { cx: 120, cy: 180, r: 9, fill: "none", stroke: C.sub, "stroke-width": 2 }, gA);
    limb(gA, 120, 189, 0, 34, C.sub);
    limb(gA, 120, 197, -22, -10, C.sub);
    limb(gA, 120, 197, 24, 4, C.sub);
    limb(gA, 120, 223, -12, 30, C.sub);
    limb(gA, 120, 223, 14, 28, C.sub);
    TX(gA, 120, 300, "source frame", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(gA, 120, 318, "tall, long arms", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    var arA = arrow(lp, 186, 214, 44, C.dim, 2.5);
    var gB = S("g", { opacity: 0 }, lp);
    S("rect", { x: 244, y: 150, width: 100, height: 130, rx: 6, fill: "#1a2330", stroke: C.teal, "stroke-width": 1.5 }, gB);
    S("circle", { cx: 294, cy: 180, r: 9, fill: "none", stroke: C.teal, "stroke-width": 2 }, gB);
    limb(gB, 294, 189, 0, 34, C.teal);
    limb(gB, 294, 197, -22, -10, C.teal);
    limb(gB, 294, 197, 24, 4, C.teal);
    limb(gB, 294, 223, -12, 30, C.teal);
    limb(gB, 294, 223, 14, 28, C.teal);
    var jnts = [[294, 180], [294, 197], [272, 187], [318, 201], [294, 223], [282, 253], [308, 251]];
    for (var k = 0; k < jnts.length; k++) S("circle", { cx: jnts[k][0], cy: jnts[k][1], r: 3, fill: C.orange }, gB);
    TX(gB, 294, 300, "OpenPose stick figure", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
    TX(gB, 294, 318, "detector P", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    var arB = arrow(lp, 360, 214, 44, C.dim, 2.5);
    var gC = S("g", { opacity: 0 }, lp);
    S("rect", { x: 418, y: 150, width: 100, height: 130, rx: 6, fill: "#1a2330", stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, gC);
    S("circle", { cx: 468, cy: 192, r: 7, fill: "none", stroke: C.orange, "stroke-width": 2 }, gC);
    limb(gC, 468, 199, 0, 26, C.orange);
    limb(gC, 468, 206, -17, -8, C.orange);
    limb(gC, 468, 206, 19, 3, C.orange);
    limb(gC, 468, 225, -9, 24, C.orange);
    limb(gC, 468, 225, 11, 22, C.orange);
    S("rect", { x: 440, y: 244, width: 56, height: 4, fill: C.dim }, gC);
    TX(gC, 468, 262, "ankle span", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    TX(gC, 468, 300, "scaled + shifted", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
    TX(gC, 468, 318, "to fit the target", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    var rp = panel(gr, 560, 150, 340, 250, { title: "Normalization", tcolor: C.orange });
    TX(rp, 584, 196, "Heights and ankle positions give", { "font-size": 13, fill: C.ink });
    TX(rp, 584, 218, "a per-frame linear map:", { "font-size": 13, fill: C.ink });
    eqLine(rp, 584, 262, [
      { t: "x̃ = s · x + b" }
    ], { "font-size": 18, fill: C.teal });
    TX(rp, 584, 300, "s, b chosen so the skeleton lands", { "font-size": 13, fill: C.sub });
    TX(rp, 584, 322, "congruent with the target's scene.", { "font-size": 13, fill: C.sub });
    TX(lp, 64, 380, "Only the skeleton crosses the bridge -", { "font-size": 14, "font-weight": 700, fill: C.teal });
    TX(lp, 64, 402, "identity, clothing and background never do.", { "font-size": 14, "font-weight": 700, fill: C.teal });
    TX(lp, 64, 440, "At transfer time the same detector + Norm pipeline runs on any source video.", { "font-size": 13, fill: C.sub });
    return {
      update: function (e) {
        gA.setAttribute("opacity", clamp(e * 4, 0, 1));
        arA.grow(clamp((e - 0.15) * 4, 0, 1));
        gB.setAttribute("opacity", clamp((e - 0.25) * 4, 0, 1));
        arB.grow(clamp((e - 0.45) * 4, 0, 1));
        gC.setAttribute("opacity", clamp((e - 0.55) * 4, 0, 1));
        rp.setAttribute("opacity", clamp((e - 0.35) * 3, 0, 1));
      }
    };
  }
);

/* Scene 3 - two-frame temporal smoothing */
step(
  "The generator paints two consecutive frames in one pass: the second is conditioned on the first output, which is what smooths motion.",
  "Temporal smoothing: the second frame grows out of the first.",
  function (gr) {
    var lp = panel(gr, 40, 112, 560, 360, { title: "One pass, two frames", tcolor: C.blue });
    function box(x, y, w, t1, t2, col) {
      var g = S("g", {}, lp);
      S("rect", { x: x, y: y, width: w, height: 48, rx: 8, fill: "#1a2330", stroke: col, "stroke-width": col === C.teal ? 2 : 1.5 }, g);
      TX(g, x + w / 2, y + 21, t1, { "font-size": 12.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      if (t2) TX(g, x + w / 2, y + 38, t2, { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
      return g;
    }
    var r1 = [];
    r1.push(box(64, 160, 118, "pose x(t-1)", "stick figure", C.line));
    r1.push(box(206, 160, 118, "zero image z", "no earlier frame", C.line));
    r1.push(box(340, 160, 64, "G", "generator", C.blue));
    r1.push(box(428, 160, 148, "frame G(x(t-1))", "first of the pair", C.teal));
    var r2 = [];
    r2.push(box(64, 300, 118, "pose x(t)", "stick figure", C.line));
    r2.push(box(206, 300, 118, "prev frame", "G(x(t-1)) again", C.orange));
    r2.push(box(340, 300, 64, "G", "same weights", C.blue));
    r2.push(box(428, 300, 148, "frame G(x(t))", "smooth next step", C.teal));
    var ar = [];
    ar.push(arrow(lp, 186, 184, 16, C.dim, 2));
    ar.push(arrow(lp, 326, 184, 12, C.dim, 2));
    ar.push(arrow(lp, 406, 184, 18, C.dim, 2));
    ar.push(arrow(lp, 186, 324, 16, C.dim, 2));
    ar.push(arrow(lp, 326, 324, 12, C.dim, 2));
    ar.push(arrow(lp, 406, 324, 18, C.dim, 2));
    var fb = S("path", { d: "M 502 212 C 528 244 430 264 330 296", fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, lp);
    TX(lp, 368, 248, "fed back as input", { "font-size": 11.5, fill: C.orange });
    TX(lp, 64, 396, "Both frames are judged together against the real pair", { "font-size": 13, fill: C.sub });
    TX(lp, 64, 418, "(y(t-1), y(t)) by the temporal-smoothing loss.", { "font-size": 13, fill: C.sub });
    var rp = panel(gr, 620, 112, 300, 360, { title: "Why it works", tcolor: C.teal });
    var qs = [
      "Frame t-1 tells G what",
      "the body already looks",
      "like, so frame t changes",
      "pixels instead of repainting",
      "the person from scratch.",
      "",
      "Training pairs it with the",
      "smoothness loss, feature",
      "matching and VGG terms -",
      "then the Face GAN polishes",
      "the head on top."
    ];
    var qTx = [];
    for (var L = 0; L < qs.length; L++) {
      qTx.push(TX(rp, 644, 168 + L * 24, qs[L], { "font-size": 12.5, fill: L < 5 ? C.ink : C.sub, opacity: 0 }));
    }
    return {
      update: function (e) {
        for (var i = 0; i < r1.length; i++) r1[i].setAttribute("opacity", clamp((e - i * 0.06) * 4, 0, 1));
        for (var k = 0; k < 3; k++) ar[k].grow(clamp((e - 0.1 - k * 0.05) * 4, 0, 1));
        fb.setAttribute("opacity", clamp((e - 0.35) * 3, 0, 1));
        for (var j = 0; j < r2.length; j++) r2[j].setAttribute("opacity", clamp((e - 0.4 - j * 0.06) * 4, 0, 1));
        for (var m = 0; m < 3; m++) ar[3 + m].grow(clamp((e - 0.5 - m * 0.05) * 4, 0, 1));
        for (var n = 0; n < qTx.length; n++) qTx[n].setAttribute("opacity", clamp((e - 0.45 - n * 0.04) * 5, 0, 1));
      }
    };
  }
);/* Scene 4 - Face GAN residual */
step(
  "A second, small generator adds only the residual correction to the main generator's face patch, while its own discriminator judges the refinement.",
  "The Face GAN fixes faces without repainting identity.",
  function (gr) {
    var lp = panel(gr, 40, 112, 880, 360, { title: "Residual face expert (stage 2)", tcolor: C.orange });
    var gA = S("g", { opacity: 0 }, lp);
    S("rect", { x: 80, y: 160, width: 110, height: 110, rx: 6, fill: "#1a2330", stroke: C.line, "stroke-width": 1.5 }, gA);
    S("circle", { cx: 135, cy: 208, r: 4, fill: C.teal }, gA);
    S("line", { x1: 135, y1: 160, x2: 135, y2: 256, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4" }, gA);
    S("line", { x1: 80, y1: 208, x2: 190, y2: 208, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4" }, gA);
    TX(gA, 135, 292, "128x128 crop,", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(gA, 135, 310, "nose-centered", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var arA = arrow(lp, 200, 190, 40, C.dim, 2.5);
    var arA2 = arrow(lp, 200, 240, 40, C.dim, 2.5);
    TX(lp, 204, 176, "stick fig.", { "font-size": 10.5, fill: C.dim });
    TX(lp, 204, 262, "G(x) patch", { "font-size": 10.5, fill: C.dim });
    var gB = S("g", { opacity: 0 }, lp);
    S("rect", { x: 256, y: 186, width: 108, height: 62, rx: 8, fill: "#1a2330", stroke: C.blue, "stroke-width": 2 }, gB);
    TX(gB, 310, 212, "Gf", { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    TX(gB, 310, 232, "residual net", { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
    var arB = arrow(lp, 374, 217, 40, C.dim, 2.5);
    var gC = S("g", { opacity: 0 }, lp);
    S("circle", { cx: 448, cy: 217, r: 16, fill: "#1a2330", stroke: C.teal, "stroke-width": 2 }, gC);
    TX(gC, 448, 223, "+", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    var arC = arrow(lp, 470, 217, 40, C.teal, 2.5);
    var gAdd = S("g", { opacity: 0 }, lp);
    S("line", { x1: 448, y1: 272, x2: 448, y2: 240, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "4 4" }, gAdd);
    TX(gAdd, 448, 292, "+ G(x)F", { "font-size": 11.5, fill: C.teal, "text-anchor": "middle" });
    var gD = S("g", { opacity: 0 }, lp);
    S("rect", { x: 524, y: 186, width: 130, height: 62, rx: 8, fill: "#1a2330", stroke: C.teal, "stroke-width": 2 }, gD);
    TX(gD, 589, 212, "refined face", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(gD, 589, 232, "G(x)F + r", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
    var gE = S("g", { opacity: 0 }, lp);
    S("rect", { x: 690, y: 186, width: 190, height: 62, rx: 8, fill: "#1a2330", stroke: C.red, "stroke-width": 1.5 }, gE);
    TX(gE, 785, 212, "Df: 70x70 PatchGAN", { "font-size": 12.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(gE, 785, 232, "real (xF, yF) vs fake", { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
    var arD = arrow(lp, 660, 217, 24, C.dim, 2);
    eqLine(lp, 80, 346, [
      { t: "r = G" }, { t: "f", m: "sub" }, { t: "(x" }, { t: "F", m: "sub" },
      { t: ", G(x)" }, { t: "F", m: "sub" }, { t: ")        face = G(x)" },
      { t: "F", m: "sub" }, { t: " + r" }
    ], { "font-size": 16, fill: C.ink });
    TX(lp, 80, 386, "Stage 2 freezes G and the body discriminators - only the", { "font-size": 13, fill: C.sub });
    TX(lp, 80, 408, "face expert trains, for 5 epochs, on the perceptual + GAN loss.", { "font-size": 13, fill: C.sub });
    TX(lp, 80, 444, "A small residual is easier to learn than a full face.", { "font-size": 13.5, "font-weight": 700, fill: C.teal });
    return {
      update: function (e) {
        gA.setAttribute("opacity", clamp(e * 4, 0, 1));
        arA.grow(clamp((e - 0.1) * 4, 0, 1));
        arA2.grow(clamp((e - 0.14) * 4, 0, 1));
        gB.setAttribute("opacity", clamp((e - 0.22) * 4, 0, 1));
        arB.grow(clamp((e - 0.34) * 4, 0, 1));
        gC.setAttribute("opacity", clamp((e - 0.42) * 4, 0, 1));
        gAdd.setAttribute("opacity", clamp((e - 0.46) * 4, 0, 1));
        arC.grow(clamp((e - 0.5) * 4, 0, 1));
        gD.setAttribute("opacity", clamp((e - 0.56) * 4, 0, 1));
        arD.grow(clamp((e - 0.64) * 4, 0, 1));
        gE.setAttribute("opacity", clamp((e - 0.7) * 4, 0, 1));
      }
    };
  }
);

/* Scene 5 - headline results */
step(
  "Headline numbers: participants picked the transfer over baselines 95.1% of the time, face SSIM reaches 0.816, and the forensics detector hits 97.00%.",
  "Quality high enough that the fake detector needs the same trick to catch it.",
  function (gr) {
    function bars(px, pw, title, col, rows) {
      var p = panel(gr, px, 112, pw, 360, { title: title, tcolor: col });
      var fills = [], vals = [], labs = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 176 + i * 84;
        TX(p, px + 20, y - 8, rows[i][0], { "font-size": 12.5, fill: C.ink });
        S("rect", { x: px + 20, y: y, width: pw - 90, height: 16, rx: 4, fill: "#1a2330" }, p);
        fills.push(S("rect", { x: px + 20, y: y, width: 0, height: 16, rx: 4, fill: col }, p));
        var v = TX(p, px + pw - 24, y + 13, rows[i][1], { "font-size": 12.5, "font-weight": 700, fill: col, "text-anchor": "end" });
        vals.push(v);
        if (rows[i][2]) labs.push(TX(p, px + 20, y + 34, rows[i][2], { "font-size": 10.5, fill: C.dim }));
      }
      return { p: p, fills: fills, vals: vals, labs: labs, fracs: rows.map(function (r) { return r[3]; }) };
    }
    var b1 = bars(40, 280, "Perceptual win rate", C.teal, [
      ["vs nearest neighbor", "95.1%", "Table 1: chose ours more often", 0.951],
      ["vs PoseWarp", "83.3%", "single-frame synthesis", 0.833]
    ]);
    var b2 = bars(340, 280, "Held-out quality", C.blue, [
      ["Face SSIM", "0.816", "FBF + TS + FG (Table 3a)", 0.816],
      ["Body SSIM", "0.838", "FBF + TS + FG", 0.838]
    ]);
    TX(b2.p, 360, 396, "Face LPIPS 0.036, Body LPIPS 0.050", { "font-size": 12, fill: C.sub });
    TX(b2.p, 360, 416, "(lower is better, full model)", { "font-size": 10.5, fill: C.dim });
    var b3 = bars(640, 280, "Fake detection", C.orange, [
      ["same subject", "95.68%", "Table 5 accuracy", 0.9568],
      ["Mars source", "96.70%", "held-out targets", 0.967],
      ["Copeland source", "97.00%", "held-out targets", 0.97]
    ]);
    var fr = TX(gr, 40, 490, "Generation and forensics share one architecture - the detector is the discriminator with a final layer.", { "font-size": 12.5, fill: C.sub });
    function grow(b, e, base) {
      for (var i = 0; i < b.fills.length; i++) {
        var f = clamp((e - base - i * 0.08) * 3, 0, 1);
        b.fills[i].setAttribute("width", (280 - 90) * b.fracs[i] * f);
        b.vals[i].setAttribute("opacity", clamp((e - base - i * 0.08) * 3, 0, 1));
        b.labs[i].setAttribute("opacity", clamp((e - base - 0.1 - i * 0.08) * 3, 0, 1));
      }
    }
    return {
      update: function (e) {
        grow(b1, e, 0);
        grow(b2, e, 0.15);
        grow(b3, e, 0.3);
        fr.setAttribute("opacity", clamp((e - 0.6) * 3, 0, 1));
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
    TX(svg, 40, 52, "Everybody Dance Now", { "font-size": 21, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Chan, Ginosar, Zhou, Efros - ICCV 2019 - pose stick figures let one dancer drive another person's video", { "font-size": 14, fill: C.sub });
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
