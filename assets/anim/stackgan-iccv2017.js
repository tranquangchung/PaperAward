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
/* Scene 1 - why one-shot collapses */
step(
  "The motivating failure: a single conditional GAN cannot draw a photo-realistic 256x256 image from a sentence.",
  "One-shot text-to-image collapses at 256x256; splitting into sketch + refine fixes it.",
  function (gr) {
    var lp = panel(gr, 40, 112, 560, 360, { title: "One network vs two", tcolor: C.blue });
    TX(lp, 64, 150, "One-shot (GAN-INT-CLS scaled up):", { "font-size": 13, "font-weight": 700, fill: C.red });
    var row1 = [
      { x: 56, w: 140, t1: "sentence + z", t2: "text, noise", col: C.line },
      { x: 256, w: 140, t1: "one-shot GAN", t2: "256x256, from noise", col: C.red },
      { x: 456, w: 124, t1: "collapse", t2: "blurry, no detail", col: C.line }
    ];
    var g1 = [];
    for (var b = 0; b < row1.length; b++) {
      var bx = row1[b];
      var g = S("g", { opacity: 0 }, lp);
      S("rect", { x: bx.x, y: 164, width: bx.w, height: 52, rx: 8, fill: "#1a2330", stroke: bx.col, "stroke-width": bx.col === C.red ? 2 : 1.5 }, g);
      TX(g, bx.x + bx.w / 2, 186, bx.t1, { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, bx.x + bx.w / 2, 204, bx.t2, { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      g1.push(g);
    }
    var arA = arrow(lp, 200, 190, 52, C.dim, 2.5);
    var arB = arrow(lp, 400, 190, 52, C.red, 2.5);
    TX(lp, 64, 262, "StackGAN:", { "font-size": 13, "font-weight": 700, fill: C.teal });
    var row2 = [
      { x: 56, w: 84, t1: "text + z", t2: "", col: C.line },
      { x: 166, w: 84, t1: "Stage-I G0", t2: "sketches", col: C.line },
      { x: 276, w: 84, t1: "sketch", t2: "64x64", col: C.teal },
      { x: 386, w: 84, t1: "Stage-II G", t2: "refines", col: C.line },
      { x: 496, w: 84, t1: "photo", t2: "256x256", col: C.teal }
    ];
    var g2 = [];
    for (var c = 0; c < row2.length; c++) {
      var cx = row2[c];
      var g = S("g", { opacity: 0 }, lp);
      S("rect", { x: cx.x, y: 278, width: cx.w, height: 52, rx: 8, fill: "#1a2330", stroke: cx.col, "stroke-width": cx.col === C.teal ? 2 : 1.5 }, g);
      TX(g, cx.x + cx.w / 2, 300, cx.t1, { "font-size": 12.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      if (cx.t2) TX(g, cx.x + cx.w / 2, 318, cx.t2, { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      g2.push(g);
    }
    var ars = [];
    for (var a = 0; a < 4; a++) ars.push(arrow(lp, 142 + a * 110, 304, 22, C.dim, 2));
    TX(lp, 64, 380, "Stage-I answers layout and palette at 64x64;", { "font-size": 13, fill: C.sub });
    TX(lp, 64, 402, "Stage-II answers detail at 256x256.", { "font-size": 13, fill: C.sub });
    TX(lp, 64, 440, "Each sub-problem stays easy for its GAN.", { "font-size": 13, "font-weight": 700, fill: C.teal });
    var rp = panel(gr, 620, 112, 300, 360, { title: "What breaks", tcolor: C.orange });
    var qs = [
      "Pushing GAN-INT-CLS to 256x256:",
      "unable to generate plausible",
      "images at all (Figure 1c).",
      "",
      "One-shot 256x256 Stage-I GAN:",
      "IS 2.48 without CA - worse than",
      "its own 64x64 version (2.66).",
      "",
      "Stacked: CA lifts Stage-I to",
      "3.02, full stack reaches 3.70."
    ];
    var qTx = [];
    for (var L = 0; L < qs.length; L++) {
      qTx.push(TX(rp, 646, 172 + L * 25, qs[L], { "font-size": 13.5, fill: L >= 8 ? C.teal : C.ink, opacity: 0 }));
    }
    return {
      update: function (e) {
        for (var i = 0; i < g1.length; i++) g1[i].setAttribute("opacity", clamp((e - i * 0.08) * 4, 0, 1));
        arA.grow(clamp((e - 0.1) * 4, 0, 1));
        arB.grow(clamp((e - 0.18) * 4, 0, 1));
        for (var j = 0; j < g2.length; j++) g2[j].setAttribute("opacity", clamp((e - 0.35 - j * 0.07) * 4, 0, 1));
        for (var k = 0; k < ars.length; k++) ars[k].grow(clamp((e - 0.4 - k * 0.06) * 4, 0, 1));
        for (var m = 0; m < qTx.length; m++) qTx[m].setAttribute("opacity", clamp((e - 0.4 - m * 0.045) * 5, 0, 1));
      }
    };
  }
);

/* Scene 2 - Conditioning Augmentation */
step(
  "Conditioning Augmentation: each batch re-samples the text condition via the reparameterization trick, with a KL term toward N(0, I).",
  "Conditioning Augmentation: sample the text embedding around a predicted Gaussian.",
  function (gr) {
    var lp = panel(gr, 40, 112, 460, 360, { title: "A Gaussian per sentence", tcolor: C.blue });
    var cloud = S("g", { opacity: 0 }, lp);
    S("ellipse", { cx: 250, cy: 240, rx: 115, ry: 58, fill: "none", stroke: C.blue, "stroke-width": 1.5, "stroke-dasharray": "6 5" }, cloud);
    S("ellipse", { cx: 250, cy: 240, rx: 62, ry: 31, fill: "none", stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4", opacity: 0.7 }, cloud);
    S("circle", { cx: 250, cy: 240, r: 5, fill: C.teal }, cloud);
    TX(cloud, 262, 234, "φt", { "font-size": 14, "font-weight": 700, fill: C.teal });
    var pts = [[178, 218], [302, 228], [206, 272], [318, 262], [258, 202], [162, 258], [288, 285]];
    for (var p = 0; p < pts.length; p++) {
      S("circle", { cx: pts[p][0], cy: pts[p][1], r: 4, fill: C.blue, opacity: 0.9 }, cloud);
    }
    TX(cloud, 330, 300, "ĉ0", { "font-size": 14, "font-weight": 700, fill: C.blue });
    TX(lp, 250, 160, "N(μ0, Σ0) predicted per sentence", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    TX(lp, 250, 330, "samples ĉ0 drawn fresh each batch", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    eqLine(lp, 64, 382, [
      { t: "ĉ" }, { t: "0", m: "sub" }, { t: " = μ" }, { t: "0", m: "sub" },
      { t: " + σ" }, { t: "0", m: "sub" }, { t: " ⊙ ε,   ε ~ N(0, I)" }
    ], { "font-size": 16, fill: C.ink });
    eqLine(lp, 64, 424, [
      { t: "L" }, { t: "KL", m: "sub" }, { t: " = D" }, { t: "KL", m: "sub" },
      { t: "(N(μ" }, { t: "0", m: "sub" }, { t: ", Σ" }, { t: "0", m: "sub" },
      { t: ") ‖ N(0, I)),   λ = 1" }
    ], { "font-size": 15, fill: C.sub });
    var rp = panel(gr, 520, 112, 400, 360, { title: "Why jitter helps", tcolor: C.teal });
    var qs = [
      "The encoder predicts a Gaussian",
      "around each sentence's embedding,",
      "not one fixed vector.",
      "",
      "Every batch samples a fresh ĉ0 -",
      "the generator cannot memorize",
      "the exact text vector.",
      "",
      "D0 still sees the true φt, so the",
      "generator must satisfy the real",
      "sentence while trained on jitter.",
      "",
      "No CA at 256x256: collapse (2.48).",
      "With CA: 3.02, diverse poses",
      "even with the noise z fixed."
    ];
    var qTx = [];
    for (var L = 0; L < qs.length; L++) {
      var col = L === 12 ? C.red : (L >= 13 ? C.teal : C.ink);
      qTx.push(TX(rp, 546, 168 + L * 21, qs[L], { "font-size": 13, fill: col, opacity: 0 }));
    }
    return {
      update: function (e) {
        cloud.setAttribute("opacity", clamp(e * 3, 0, 1));
        for (var m = 0; m < qTx.length; m++) qTx[m].setAttribute("opacity", clamp((e - 0.25 - m * 0.04) * 5, 0, 1));
      }
    };
  }
);

/* Scene 3 - Stage-I sketches */
step(
  "Stage-I draws the sketch: a conditional GAN renders rough shape and basic colors at 64x64.",
  "Stage-I: noise plus augmented text become a 64x64 sketch - shape and palette only.",
  function (gr) {
    var lp = panel(gr, 40, 112, 560, 360, { title: "Stage-I: draw the sketch", tcolor: C.teal });
    var boxes = [
      { x: 56, t1: "z", t2: "noise Nz = 100", col: C.line },
      { x: 184, t1: "ĉ0", t2: "augmented text", col: C.line },
      { x: 312, t1: "G0", t2: "generator", col: C.teal },
      { x: 440, t1: "", t2: "", col: C.teal }
    ];
    var bg = [];
    for (var b = 0; b < 3; b++) {
      var bx = boxes[b];
      var g = S("g", { opacity: 0 }, lp);
      S("rect", { x: bx.x, y: 160, width: 100, height: 56, rx: 8, fill: "#1a2330", stroke: bx.col, "stroke-width": bx.col === C.teal ? 2 : 1.5 }, g);
      TX(g, bx.x + 50, 184, bx.t1, { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, bx.x + 50, 202, bx.t2, { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
      bg.push(g);
    }
    var sg = S("g", { opacity: 0 }, lp);
    S("rect", { x: 440, y: 160, width: 100, height: 56, rx: 8, fill: "#141b24", stroke: C.teal, "stroke-width": 2 }, sg);
    /* rough bird sketch: gray strokes only */
    S("ellipse", { cx: 482, cy: 192, rx: 20, ry: 11, fill: "none", stroke: C.sub, "stroke-width": 1.5 }, sg);
    S("circle", { cx: 504, cy: 183, r: 5.5, fill: "none", stroke: C.sub, "stroke-width": 1.5 }, sg);
    S("path", { d: "M509 182 l8 3 l-8 3", fill: "none", stroke: C.sub, "stroke-width": 1.5 }, sg);
    S("path", { d: "M462 190 l-11 -6", fill: "none", stroke: C.sub, "stroke-width": 1.5 }, sg);
    S("path", { d: "M476 190 q8 -8 16 0", fill: "none", stroke: C.sub, "stroke-width": 1.2 }, sg);
    TX(sg, 490, 234, "64x64 sketch", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    bg.push(sg);
    var ar1 = arrow(lp, 158, 188, 24, C.dim, 2.5);
    var ar2 = arrow(lp, 286, 188, 24, C.dim, 2.5);
    var ar3 = arrow(lp, 414, 188, 24, C.teal, 2.5);
    TX(lp, 64, 268, "Stage-I generator loss:", { "font-size": 13, "font-weight": 700, fill: C.sub });
    eqLine(lp, 64, 300, [
      { t: "L" }, { t: "G0", m: "sub" }, { t: " = E log(1 − D" }, { t: "0", m: "sub" },
      { t: "(G" }, { t: "0", m: "sub" }, { t: "(z, ĉ" }, { t: "0", m: "sub" },
      { t: "), φ" }, { t: "t", m: "sub" }, { t: ")) + λ L" }, { t: "KL", m: "sub" }
    ], { "font-size": 16, fill: C.ink });
    TX(lp, 64, 348, "D0 is conditioned on the true φt;", { "font-size": 13, fill: C.sub });
    TX(lp, 64, 370, "G0 only ever sees the jittered ĉ0.", { "font-size": 13, fill: C.sub });
    TX(lp, 64, 412, "600 epochs, then G0 freezes", { "font-size": 13.5, "font-weight": 700, fill: C.teal });
    TX(lp, 64, 434, "for the rest of training.", { "font-size": 13.5, "font-weight": 700, fill: C.teal });
    var rp = panel(gr, 620, 112, 300, 360, { title: "Sketch, not photo", tcolor: C.orange });
    var qs = [
      "64x64 output: rough shape,",
      "basic colors, background",
      "hue - no feathers, no detail.",
      "",
      "Division of labor: stage one",
      "only answers layout and palette,",
      "a problem 64x64 keeps easy.",
      "",
      "ADAM, batch 64, lr 0.0002,",
      "halved every 100 epochs.",
      "",
      "Stage-II then trains on",
      "whatever G0 draws."
    ];
    var qTx = [];
    for (var L = 0; L < qs.length; L++) {
      qTx.push(TX(rp, 646, 170 + L * 24, qs[L], { "font-size": 13.5, fill: L >= 11 ? C.teal : C.ink, opacity: 0 }));
    }
    return {
      update: function (e) {
        for (var i = 0; i < bg.length; i++) bg[i].setAttribute("opacity", clamp((e - i * 0.09) * 4, 0, 1));
        ar1.grow(clamp((e - 0.12) * 4, 0, 1));
        ar2.grow(clamp((e - 0.2) * 4, 0, 1));
        ar3.grow(clamp((e - 0.28) * 4, 0, 1));
        for (var m = 0; m < qTx.length; m++) qTx[m].setAttribute("opacity", clamp((e - 0.35 - m * 0.04) * 5, 0, 1));
      }
    };
  }
);/* Scene 4 - Stage-II refinement */
step(
  "Stage-II: an encoder-decoder with residual blocks refines the 64x64 sketch into a photo-realistic 256x256 image.",
  "Stage-II corrects defects and adds detail: sketch in, photo-realistic 256x256 out.",
  function (gr) {
    var lp = panel(gr, 40, 112, 560, 360, { title: "Stage-II: refine the sketch", tcolor: C.blue });
    var boxes = [
      { x: 56, t1: "sketch", t2: "64x64 from G0", col: C.teal },
      { x: 166, t1: "encoder", t2: "down blocks", col: C.line },
      { x: 276, t1: "features", t2: "16x16 + text", col: C.line },
      { x: 386, t1: "residuals", t2: "2 @128, 4 @256", col: C.line },
      { x: 496, t1: "photo", t2: "256x256 out", col: C.teal }
    ];
    var bg = [];
    for (var b = 0; b < boxes.length; b++) {
      var bx = boxes[b];
      var g = S("g", { opacity: 0 }, lp);
      S("rect", { x: bx.x, y: 150, width: 84, height: 52, rx: 8, fill: "#1a2330", stroke: bx.col, "stroke-width": bx.col === C.teal ? 2 : 1.5 }, g);
      TX(g, bx.x + 42, 172, bx.t1, { "font-size": 12.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, bx.x + 42, 190, bx.t2, { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
      bg.push(g);
    }
    var ars = [];
    for (var a = 0; a < 4; a++) ars.push(arrow(lp, 142 + a * 110, 176, 22, C.dim, 2));
    /* sketch bird vs photo bird */
    var sk = S("g", { opacity: 0 }, lp);
    S("ellipse", { cx: 150, cy: 290, rx: 30, ry: 16, fill: "none", stroke: C.sub, "stroke-width": 1.5 }, sk);
    S("circle", { cx: 184, cy: 275, r: 8, fill: "none", stroke: C.sub, "stroke-width": 1.5 }, sk);
    S("path", { d: "M192 274 l10 4 l-10 4", fill: "none", stroke: C.sub, "stroke-width": 1.5 }, sk);
    S("path", { d: "M120 287 l-14 -8", fill: "none", stroke: C.sub, "stroke-width": 1.5 }, sk);
    S("path", { d: "M138 286 q12 -10 24 0", fill: "none", stroke: C.sub, "stroke-width": 1.2 }, sk);
    TX(sk, 150, 330, "sketch 64x64", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var ph = S("g", { opacity: 0 }, lp);
    S("ellipse", { cx: 430, cy: 288, rx: 30, ry: 17, fill: "#f5a623", opacity: 0.85 }, ph);
    S("circle", { cx: 464, cy: 272, r: 9, fill: "#f5a623", opacity: 0.85 }, ph);
    S("circle", { cx: 467, cy: 270, r: 1.8, fill: "#0e1217" }, ph);
    S("path", { d: "M473 271 l12 4 l-12 4 z", fill: "#f4587a" }, ph);
    S("path", { d: "M400 285 l-16 -9", fill: "none", stroke: "#f5a623", "stroke-width": 2.5 }, ph);
    S("path", { d: "M414 284 q16 -12 32 0", fill: "none", stroke: "#2dd4a7", "stroke-width": 2.5 }, ph);
    S("path", { d: "M416 296 q14 8 28 2", fill: "none", stroke: "#e8930c", "stroke-width": 1.4 }, ph);
    TX(ph, 430, 330, "refined 256x256", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var arB = arrow(lp, 200, 288, 150, C.teal, 2.5);
    TX(lp, 64, 372, "Text is replicated to a 16x16x100 tensor and", { "font-size": 12.5, fill: C.sub });
    TX(lp, 64, 392, "concatenated with the features at 16x16.", { "font-size": 12.5, fill: C.sub });
    TX(lp, 64, 424, "No noise input in Stage-II: variation comes from", { "font-size": 12.5, fill: C.sub });
    TX(lp, 64, 444, "the sampled sketch (z) and the sampled ĉ.", { "font-size": 12.5, fill: C.sub });
    var rp = panel(gr, 620, 112, 300, 360, { title: "What makes it work", tcolor: C.teal });
    var qs = [
      "Matching-aware discriminator",
      "(Reed et al., both stages):",
      "negatives = real images with",
      "mismatched text, or synthetic",
      "images paired with their own",
      "text at the wrong stage.",
      "",
      "So D scores image-text align-",
      "ment, not just real-vs-fake -",
      "that recovers species cues",
      "(wing pattern, beak, crest).",
      "",
      "600 epochs; Stage-I frozen."
    ];
    var qTx = [];
    for (var L = 0; L < qs.length; L++) {
      qTx.push(TX(rp, 646, 168 + L * 23, qs[L], { "font-size": 13, fill: L >= 11 ? C.teal : C.ink, opacity: 0 }));
    }
    return {
      update: function (e) {
        for (var i = 0; i < bg.length; i++) bg[i].setAttribute("opacity", clamp((e - i * 0.06) * 4, 0, 1));
        for (var k = 0; k < ars.length; k++) ars[k].grow(clamp((e - 0.1 - k * 0.05) * 4, 0, 1));
        sk.setAttribute("opacity", clamp((e - 0.3) * 4, 0, 1));
        arB.grow(clamp((e - 0.4) * 4, 0, 1));
        ph.setAttribute("opacity", clamp((e - 0.5) * 4, 0, 1));
        for (var m = 0; m < qTx.length; m++) qTx[m].setAttribute("opacity", clamp((e - 0.35 - m * 0.04) * 5, 0, 1));
      }
    };
  }
);

/* Scene 5 - headline numbers */
step(
  "Headline numbers: stacked generation with Conditioning Augmentation tops inception score and human rank on CUB, Oxford-102 and COCO.",
  "Stacking + CA + text twice: 3.70 IS and 1.37 human rank on CUB - best on all three datasets.",
  function (gr) {
    var lp = panel(gr, 40, 112, 440, 360, { title: "CUB inception score (Table 1)", tcolor: C.teal });
    TX(lp, 64, 166, "IS on 30k samples, scaled to 299x299", { "font-size": 11.5, fill: C.sub });
    var bars = [
      { x: 90, h: 173, col: "#66737f", v: "2.88", n: "GAN-INT-CLS" },
      { x: 200, h: 217, col: C.orange, v: "3.62", n: "GAWWN" },
      { x: 310, h: 222, col: C.teal, v: "3.70", n: "StackGAN" }
    ];
    var base = 420;
    var rectL = [];
    for (var b = 0; b < bars.length; b++) {
      var br = bars[b];
      var r = S("rect", { x: br.x, y: base, width: 70, height: 0, fill: br.col, rx: 3 }, lp);
      rectL.push({ r: r, h: br.h });
      var vt = TX(lp, br.x + 35, base - br.h - 8, br.v, { "font-size": 14, "font-weight": 700, fill: br.col, "text-anchor": "middle", opacity: 0 });
      var nt = TX(lp, br.x + 35, 440, br.n, { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      rectL[b].vt = vt; rectL[b].nt = nt;
    }
    var plus = TX(lp, 64, 464, "+28.47% vs GAN-INT-CLS", { "font-size": 12.5, "font-weight": 700, fill: C.teal, opacity: 0 });
    var rp = panel(gr, 500, 112, 420, 360, { title: "Ablation (Table 2) & human rank", tcolor: C.orange });
    var rows = [
      { l: "Full StackGAN (CA + text twice)", v: "3.70", col: C.teal, w: 700 },
      { l: "− Conditioning Augmentation", v: "3.31", col: C.orange, w: 400 },
      { l: "− text at Stage-II", v: "3.45", col: C.orange, w: 400 },
      { l: "One-shot 256x256 Stage-I + CA", v: "3.02", col: C.red, w: 400 },
      { l: "One-shot 256x256 Stage-I", v: "2.48", col: C.red, w: 400 }
    ];
    var rowL = [];
    for (var i = 0; i < rows.length; i++) {
      var g = S("g", { opacity: 0 }, rp);
      TX(g, 524, 176 + i * 30, rows[i].l, { "font-size": 13, fill: C.ink });
      TX(g, 896, 176 + i * 30, rows[i].v, { "font-size": 14, "font-weight": 700, fill: rows[i].col, "text-anchor": "end" });
      rowL.push(g);
    }
    var sep = S("line", { x1: 524, y1: 336, x2: 896, y2: 336, stroke: C.line, "stroke-width": 1, opacity: 0 }, rp);
    var hr = S("g", { opacity: 0 }, rp);
    TX(hr, 524, 364, "CUB average human rank (lower better):", { "font-size": 12.5, "font-weight": 700, fill: C.sub });
    TX(hr, 524, 392, "2.81  GAN-INT-CLS", { "font-size": 13, fill: C.dim });
    TX(hr, 672, 392, "1.99  GAWWN", { "font-size": 13, fill: C.orange });
    TX(hr, 800, 392, "1.37  StackGAN", { "font-size": 13.5, "font-weight": 700, fill: C.teal });
    var chip = S("g", { opacity: 0 }, rp);
    S("rect", { x: 524, y: 416, width: 290, height: 28, rx: 14, fill: "#1a2330", stroke: C.teal, "stroke-width": 1.5 }, chip);
    TX(chip, 669, 435, "Best IS + rank on CUB, Oxford, COCO", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    return {
      update: function (e) {
        for (var i = 0; i < rectL.length; i++) {
          var p = clamp((e - i * 0.1) * 3, 0, 1);
          var it = rectL[i];
          it.r.setAttribute("height", it.h * p);
          it.r.setAttribute("y", 420 - it.h * p);
          it.vt.setAttribute("opacity", clamp((e - 0.15 - i * 0.1) * 4, 0, 1));
          it.nt.setAttribute("opacity", clamp((e - 0.1 - i * 0.1) * 4, 0, 1));
        }
        plus.setAttribute("opacity", clamp((e - 0.4) * 4, 0, 1));
        for (var j = 0; j < rowL.length; j++) rowL[j].setAttribute("opacity", clamp((e - 0.3 - j * 0.08) * 4, 0, 1));
        sep.setAttribute("opacity", clamp((e - 0.7) * 4, 0, 1));
        hr.setAttribute("opacity", clamp((e - 0.75) * 4, 0, 1));
        chip.setAttribute("opacity", clamp((e - 0.85) * 4, 0, 1));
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
    TX(svg, 40, 52, "StackGAN: Text to Photo-realistic Image Synthesis with Stacked Generative Adversarial Networks", { "font-size": 16, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Han Zhang et al. - ICCV 2017 - Stage-I sketches 64x64 from text, Stage-II refines to a photo-realistic 256x256", { "font-size": 14, fill: C.sub });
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
