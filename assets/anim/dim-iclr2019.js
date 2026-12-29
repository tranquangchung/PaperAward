/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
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
/* ---- Scene 1: the infomax idea + base encoder ---- */
step("Scene 1 - The infomax idea: run an image through a convnet to get an M × M feature map, summarize it into one global vector Y, and ask a single question - does Y still carry useful information about the input? No labels, no pixels to reconstruct - just the input itself.",
  "base encoder (Figure 1): image → convnet → M × M patch features → summary Y; the goal is semantics in Y",
  function (g) {
    var g1 = S("g", {}, g);
    /* image */
    S("rect", { x: 50, y: 190, width: 96, height: 96, rx: 8, fill: "#233242", stroke: C.teal, "stroke-width": 2 }, g1);
    S("circle", { cx: 78, cy: 220, r: 10, fill: C.teal, opacity: 0.8 }, g1);
    S("path", { d: "M58 274 L92 240 L112 260 L128 246 L138 258 L138 278 Z", fill: C.teal, opacity: 0.55 }, g1);
    TX(g1, 98, 310, "image x", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    arrow(g1, 152, 238, 196, 238, C.sub);
    /* convnet */
    S("rect", { x: 200, y: 186, width: 118, height: 104, rx: 8, fill: "#1b2430", stroke: C.line }, g1);
    TX(g1, 259, 230, "shared", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g1, 259, 252, "convnet", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    arrow(g1, 324, 238, 366, 238, C.sub);
    /* M x M feature map */
    var cells = [], r, c;
    for (r = 0; r < 4; r++) {
      for (c = 0; c < 4; c++) {
        cells.push(S("rect", { x: 372 + c * 26, y: 178 + r * 26, width: 22, height: 22, rx: 3, fill: C.blue, opacity: 0.25 + 0.12 * ((r + c) % 3) }, g1));
      }
    }
    S("rect", { x: 368, y: 174, width: 112, height: 112, rx: 6, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g1);
    TX(g1, 424, 310, "M × M patch features", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    arrow(g1, 488, 238, 534, 238, C.sub);
    /* Y */
    S("rect", { x: 540, y: 200, width: 120, height: 76, rx: 8, fill: "#1b2430", stroke: C.orange, "stroke-width": 2 }, g1);
    TX(g1, 600, 236, "Y", { "font-size": 26, "text-anchor": "middle", fill: C.orange, "font-weight": 800 });
    TX(g1, 600, 258, "global vector", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    TX(g1, 600, 310, "summary", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    var g2 = S("g", {}, g);
    S("rect", { x: 700, y: 176, width: 210, height: 124, rx: 8, fill: "#1b2430", stroke: C.line }, g2);
    TX(g2, 805, 208, "the question", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g2, 805, 234, "does Y still know", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub });
    TX(g2, 805, 254, "what the input looked like?", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub });
    TX(g2, 805, 282, "no labels. no pixels. only x.", { "font-size": 13, "text-anchor": "middle", fill: C.teal });
    arrow(g1, 666, 238, 694, 238, C.orange, "5 4");
    var g3 = S("g", {}, g);
    S("rect", { x: 60, y: 380, width: 840, height: 66, rx: 8, fill: "#1b2430", stroke: C.line }, g3);
    TX(g3, 480, 406, "infomax: maximize the mutual information I(x; Y) - train the encoder so Y retains", { "font-size": 14.5, "text-anchor": "middle", fill: C.ink });
    TX(g3, 480, 428, "as much information about the input as possible, using no supervision at all", { "font-size": 14.5, "text-anchor": "middle", fill: C.ink });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
        var e = ease(clamp((t - 0.15) / 0.4, 0, 1));
        for (var i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", (0.25 + 0.12 * ((i % 4 + (i >> 2)) % 3)) * e);
        g2.setAttribute("opacity", ease(clamp((t - 0.55) / 0.25, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.72) / 0.25, 0, 1)));
      }
    };
  });

/* ---- Scene 2: global DIM - real vs fake pairs ---- */
step("Scene 2 - Global DIM (Figure 2): a discriminator is the mutual-information estimator. Real pairs - Y and the feature map from the same image - score high. Fake pairs - Y from one image paired with a map from another - score low. Pushing the real score up maximizes I(x; Y).",
  "fake = same Y combined with an M × M map from a different image (pair follows the product of marginals, not the joint)",
  function (g) {
    var g1 = S("g", {}, g);
    /* real branch */
    TX(g1, 60, 140, "real pair: Y and map from the SAME image", { "font-size": 14.5, fill: C.teal, "font-weight": 700 });
    S("rect", { x: 60, y: 156, width: 150, height: 54, rx: 8, fill: "#1b2430", stroke: C.orange, "stroke-width": 2 }, g1);
    TX(g1, 135, 189, "Y  (image A)", { "font-size": 15, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
    S("rect", { x: 60, y: 222, width: 150, height: 54, rx: 8, fill: "#1b2430", stroke: C.blue, "stroke-width": 2 }, g1);
    TX(g1, 135, 255, "map A", { "font-size": 15, "text-anchor": "middle", fill: C.blue, "font-weight": 700 });
    arrow(g1, 216, 230, 288, 230, C.sub);
    S("rect", { x: 292, y: 176, width: 130, height: 84, rx: 8, fill: "#232c38", stroke: C.violet, "stroke-width": 2 }, g1);
    TX(g1, 357, 212, "discriminator", { "font-size": 14.5, "text-anchor": "middle", fill: C.violet, "font-weight": 700 });
    TX(g1, 357, 234, "T(Y, map)", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    var sR = S("rect", { x: 452, y: 190, width: 0, height: 28, rx: 6, fill: C.teal }, g1);
    TX(g1, 452, 160, "REAL", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
    var vR = TX(g1, 512, 160, "", { "font-size": 14, "font-weight": 800, fill: C.teal });
    /* fake branch */
    var g2 = S("g", {}, g);
    TX(g2, 60, 330, "fake pair: Y from image A + map from image B", { "font-size": 14.5, fill: C.red, "font-weight": 700 });
    S("rect", { x: 60, y: 346, width: 150, height: 54, rx: 8, fill: "#1b2430", stroke: C.orange, "stroke-width": 2 }, g2);
    TX(g2, 135, 379, "Y  (image A)", { "font-size": 15, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
    S("rect", { x: 60, y: 412, width: 150, height: 54, rx: 8, fill: "#1b2430", stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "5 4" }, g2);
    TX(g2, 135, 445, "map B  (other image)", { "font-size": 13.5, "text-anchor": "middle", fill: C.blue, "font-weight": 700 });
    arrow(g2, 216, 410, 288, 300, C.sub);
    var sF = S("rect", { x: 452, y: 246, width: 0, height: 28, rx: 6, fill: C.red }, g2);
    TX(g2, 452, 300, "FAKE", { "font-size": 13.5, fill: C.red, "font-weight": 700 });
    var vF = TX(g2, 512, 300, "", { "font-size": 14, "font-weight": 800, fill: C.red });
    /* right takeaway */
    var g3 = S("g", {}, g);
    S("rect", { x: 640, y: 176, width: 270, height: 290, rx: 8, fill: "#1b2430", stroke: C.line }, g3);
    TX(g3, 775, 210, "why this estimates MI", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g3, 660, 242, "real pairs follow the joint p(x, Y)", { "font-size": 13.5, fill: C.sub });
    TX(g3, 660, 266, "fake pairs follow the product", { "font-size": 13.5, fill: C.sub });
    TX(g3, 660, 288, "p(x) · p(Y) = independence", { "font-size": 13.5, fill: C.sub });
    TX(g3, 660, 320, "if Y says nothing about the map,", { "font-size": 13.5, fill: C.sub });
    TX(g3, 660, 342, "the discriminator is stuck at chance", { "font-size": 13.5, fill: C.sub });
    S("line", { x1: 660, y1: 362, x2: 890, y2: 362, stroke: C.line }, g3);
    TX(g3, 660, 388, "train it to separate → I(x; Y) ↑", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    TX(g3, 660, 414, "the discriminator gap = an MI bound", { "font-size": 13, fill: C.dim });
    TX(g3, 660, 440, "(MINE: DV / JSD / infoNCE estimators)", { "font-size": 13, fill: C.dim });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
        var e1 = ease(clamp((t - 0.15) / 0.3, 0, 1));
        sR.setAttribute("width", 120 * e1);
        vR.textContent = "score " + (0.5 + 0.44 * e1).toFixed(2);
        g2.setAttribute("opacity", ease(clamp((t - 0.45) / 0.25, 0, 1)));
        var e2 = ease(clamp((t - 0.55) / 0.25, 0, 1));
        sF.setAttribute("width", 120 * e2);
        vF.textContent = "score " + (0.5 - 0.38 * e2).toFixed(2);
        g3.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
      }
    };
  });/* ---- Scene 3: local objective wins (Table 1) ---- */
step("Scene 3 - The paper's key move (Figure 3): score EVERY patch against the same Y. A capacity-limited summary cannot encode patch-specific noise without hurting its information about the other patches - so what survives is information shared across the image: semantics. CIFAR10 probe accuracy, Table 1.",
  "conv-feature probe accuracy % on CIFAR10; dashed line = fully supervised 75.39%; no labels used by DIM",
  function (g) {
    var g1 = S("g", {}, g);
    TX(g1, 60, 138, "why local beats global: one Y must inform all M × M patches", { "font-size": 14.5, fill: C.sub });
    /* diagram: Y with 4 patches */
    S("rect", { x: 70, y: 168, width: 104, height: 60, rx: 8, fill: "#1b2430", stroke: C.orange, "stroke-width": 2 }, g1);
    TX(g1, 122, 204, "Y", { "font-size": 22, "text-anchor": "middle", fill: C.orange, "font-weight": 800 });
    var pcs = [];
    var px = [196, 240, 284, 328];
    arrow(g1, 176, 198, 190, 198, C.dim);
    for (var i = 0; i < 4; i++) {
      pcs.push(S("rect", { x: px[i], y: 178, width: 34, height: 40, rx: 5, fill: C.blue, opacity: 0.5 }, g1));
    }
    TX(g1, 262, 248, "patch₁ ... patch₄: each pair scored", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g1, 262, 270, "shared info must serve them all", { "font-size": 13, "text-anchor": "middle", fill: C.teal });
    /* bars */
    var rows = [
      ["DIM(G)  global only", 52.2, C.red],
      ["DIM(L)  DV", 72.66, C.blue],
      ["DIM(L)  JSD", 73.25, C.blue],
      ["DIM(L)  infoNCE", 75.21, C.teal]
    ];
    var bars = [];
    for (var i = 0; i < rows.length; i++) {
      var y = 300 + i * 44;
      TX(g1, 430, y + 16, rows[i][0], { "font-size": 14, fill: C.ink });
      var b = S("rect", { x: 610, y: y, width: 0, height: 24, rx: 5, fill: rows[i][2] }, g1);
      var v = TX(g1, 620, y + 17, "", { "font-size": 14, "font-weight": 700, fill: rows[i][2] });
      bars.push({ b: b, v: v, w: rows[i][1] });
    }
    /* supervised reference line at 75.39 -> x = 610 + 75.39*3.1 = 843.7 */
    var g2 = S("g", {}, g);
    S("line", { x1: 843, y1: 288, x2: 843, y2: 470, stroke: C.ink, "stroke-width": 2, "stroke-dasharray": "6 5" }, g2);
    TX(g2, 843, 280, "supervised 75.39", { "font-size": 13, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    var g3 = S("g", {}, g);
    TX(g3, 60, 480, "52.2% → 75.21%: the local objective closes nearly the whole gap to supervised learning", { "font-size": 14.5, fill: C.teal, "font-weight": 700 });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
        var e = ease(clamp((t - 0.15) / 0.45, 0, 1));
        for (var i = 0; i < bars.length; i++) {
          var w = bars[i].w * 3.1 * e;
          bars[i].b.setAttribute("width", w);
          bars[i].v.setAttribute("x", 618 + w);
          bars[i].v.textContent = (bars[i].w * e).toFixed(2) + "%";
        }
        for (var j = 0; j < pcs.length; j++) pcs[j].setAttribute("opacity", 0.5 * ease(clamp((t - 0.2 + 0.06 * j) / 0.3, 0, 1)));
        g2.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
      }
    };
  });

/* ---- Scene 4: three MI estimators (Figure 9, Section 4.2) ---- */
step("Scene 4 - MI is hard to estimate, so DIM compares three estimators. Their behavior tracks the number of negative samples: infoNCE improves when negatives are plentiful; JSD barely notices how many negatives you sample; DV is a tight bound but destabilizes as data and scale grow.",
  "Figure 9 sweeps the number of negatives per positive; DV fine on CIFAR10 but degrades on the larger datasets",
  function (g) {
    var g1 = S("g", {}, g);
    var rows = [
      ["infoNCE", C.teal, "needs MANY negatives to work", "best CIFAR10 result: 75.21%", "weak when negatives are few"],
      ["JSD", C.blue, "insensitive to negative count", "73.25% with few negatives", "slightly lower ceiling"],
      ["DV", C.orange, "tight variational bound", "72.66% on CIFAR10", "destabilizes on bigger data"]
    ];
    for (var i = 0; i < rows.length; i++) {
      var y = 140 + i * 96;
      var gi = S("g", {}, g1);
      S("rect", { x: 60, y: y, width: 840, height: 82, rx: 8, fill: "#1b2430", stroke: C.line }, gi);
      TX(gi, 84, y + 34, rows[i][0], { "font-size": 17, "font-weight": 800, fill: rows[i][1] });
      TX(gi, 84, y + 60, "estimator", { "font-size": 12, fill: C.dim });
      TX(gi, 240, y + 30, rows[i][2], { "font-size": 14, fill: C.ink });
      TX(gi, 240, y + 56, rows[i][3], { "font-size": 13, fill: C.sub });
      TX(gi, 660, y + 30, "caveat:", { "font-size": 13, fill: C.dim });
      TX(gi, 660, y + 56, rows[i][4], { "font-size": 13, fill: C.red });
    }
    var g2 = S("g", {}, g);
    S("rect", { x: 60, y: 436, width: 840, height: 52, rx: 8, fill: "#1b2430", stroke: C.line }, g2);
    TX(g2, 480, 460, "DIM samples O(B × M²) negatives per positive for free - pairs Y with patches", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
    TX(g2, 480, 480, "of the other images in the batch", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
    return {
      update: function (t) {
        var kids = g1.childNodes;
        for (var i = 0; i < kids.length; i++) kids[i].setAttribute("opacity", ease(clamp((t - 0.05 - 0.15 * i) / 0.22, 0, 1)));
        g2.setAttribute("opacity", ease(clamp((t - 0.65) / 0.25, 0, 1)));
      }
    };
  });/* ---- Scene 5: prior matching ---- */
step("Scene 5 - A guardrail: prior matching. DIM forces the global vector Y to follow a fixed uniform distribution over the 64-dimensional unit cube, exactly like an autoencoder's prior term - but with no generator network at all. It keeps Y from drifting into degenerate regions of space.",
  "Eq. 7: a penalty between the true prior of Y and a uniform prior on [0,1]^64, weighted by γ (DIM(L) uses γ = 0.1)",
  function (g) {
    var g1 = S("g", {}, g);
    /* cube axes */
    var ox = 120, oy = 400, sc = 230;
    S("line", { x1: ox, y1: oy, x2: ox + sc, y2: oy, stroke: C.sub, "stroke-width": 2 }, g1);
    S("line", { x1: ox, y1: oy, x2: ox, y2: oy - sc, stroke: C.sub, "stroke-width": 2 }, g1);
    S("line", { x1: ox, y1: oy, x2: ox - 70, y2: oy + 44, stroke: C.sub, "stroke-width": 2 }, g1);
    TX(g1, ox + sc + 14, oy + 6, "y₁", { "font-size": 15, fill: C.sub });
    TX(g1, ox - 4, oy - sc - 12, "y₆₄", { "font-size": 15, fill: C.sub });
    TX(g1, ox - 92, oy + 60, "unit cube", { "font-size": 13, fill: C.dim });
    /* uniform target: evenly spaced dots */
    var dots = [], i;
    for (i = 0; i < 42; i++) {
      var u = ((i * 37) % 42) / 42 + 0.01;
      var v = ((i * 17) % 42) / 42 + 0.01;
      var w = ((i * 29) % 42) / 42;
      dots.push(S("circle", { cx: ox + u * sc * 0.8 + w * 20 - 70 * w + 14, cy: oy - v * sc * 0.8 - w * 44 + 20, r: 4, fill: C.teal, opacity: 0 }, g1));
    }
    /* degenerate cluster */
    var cl = [];
    for (i = 0; i < 26; i++) {
      var a = i * 2.39996, rr = 4 + (i % 9) * 2.4;
      cl.push(S("circle", { cx: 560 + rr * Math.cos(a), cy: 250 + rr * Math.sin(a), r: 3.4, fill: C.red, opacity: 0 }, g1));
    }
    TX(g1, 560, 156, "without the prior term", { "font-size": 14.5, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g1, 560, 330, "Y collapses into a tight cluster:", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub });
    TX(g1, 560, 352, "the decoder can't tell samples apart", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub });
    TX(g1, 300, 156, "with prior matching", { "font-size": 14.5, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g1, 300, 476, "Y spreads out over [0,1]^64 - uniform by design", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub });
    var g2 = S("g", {}, g);
    S("rect", { x: 660, y: 380, width: 250, height: 92, rx: 8, fill: "#1b2430", stroke: C.line }, g2);
    TX(g2, 785, 406, "same idea as AAE's prior term", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub });
    TX(g2, 785, 428, "but DIM has NO generator:", { "font-size": 13.5, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
    TX(g2, 785, 450, "the penalty acts on Y directly", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        var e1 = ease(clamp((t - 0.1) / 0.35, 0, 1));
        var e2 = ease(clamp((t - 0.45) / 0.3, 0, 1));
        for (var i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", 0.75 * ease(clamp((t - 0.15 - 0.005 * i) / 0.2, 0, 1)));
        for (var j = 0; j < cl.length; j++) cl[j].setAttribute("opacity", 0.8 * e2);
        g2.setAttribute("opacity", ease(clamp((t - 0.7) / 0.25, 0, 1)));
      }
    };
  });

/* ---- Scene 6: headline results ---- */
step("Scene 6 - Headline: on CIFAR10, DIM(L) with infoNCE probes at 75.21% — within 0.2 points of the 75.39% fully supervised convnet — using zero labels. On STL-10, semi-supervised fine-tuning reaches 76.96%, beating both BiGAN (74.77%) and full supervision (68.7%).",
  "Table 1 & 2: probe accuracy %; STL-10 SS = fine-tuned with 500 labels/class",
  function (g) {
    var g1 = S("g", {}, g);
    TX(g1, 60, 138, "CIFAR10 - frozen conv features, probe accuracy %", { "font-size": 14.5, fill: C.sub, "font-weight": 700 });
    var rows = [
      ["fully supervised", 75.39, C.dim],
      ["DIM(L) infoNCE", 75.21, C.teal],
      ["DIM(G) global", 52.2, C.red]
    ];
    var bars = [];
    for (var i = 0; i < rows.length; i++) {
      var y = 158 + i * 46;
      TX(g1, 60, y + 17, rows[i][0], { "font-size": 14.5, fill: rows[i][2] === C.dim ? C.sub : rows[i][2] });
      var b = S("rect", { x: 250, y: y, width: 0, height: 26, rx: 5, fill: rows[i][2] }, g1);
      var v = TX(g1, 260, y + 18, "", { "font-size": 15, "font-weight": 800, fill: rows[i][2] });
      bars.push({ b: b, v: v, w: rows[i][1] });
    }
    TX(g1, 60, 300, "0.18-point gap - unsupervised ≈ supervised", { "font-size": 14.5, fill: C.teal, "font-weight": 700 });
    /* STL-10 panel */
    var g2 = S("g", {}, g);
    TX(g2, 540, 138, "STL-10 - semi-supervised fine-tuning %", { "font-size": 14.5, fill: C.sub, "font-weight": 700 });
    var rows2 = [
      ["fully supervised", 68.7, C.dim],
      ["BiGAN", 74.77, C.violet],
      ["DIM(L) JSD", 76.96, C.teal]
    ];
    var bars2 = [];
    for (var i = 0; i < rows2.length; i++) {
      var y = 158 + i * 46;
      TX(g2, 540, y + 17, rows2[i][0], { "font-size": 14.5, fill: rows2[i][2] === C.dim ? C.sub : rows2[i][2] });
      var b = S("rect", { x: 720, y: y, width: 0, height: 26, rx: 5, fill: rows2[i][2] }, g2);
      var v = TX(g2, 730, y + 18, "", { "font-size": 15, "font-weight": 800, fill: rows2[i][2] });
      bars2.push({ b: b, v: v, w: rows2[i][1] });
    }
    TX(g2, 540, 300, "+8.3 points over full supervision, +2.2 over BiGAN", { "font-size": 14.5, fill: C.teal, "font-weight": 700 });
    var g3 = S("g", {}, g);
    S("rect", { x: 60, y: 356, width: 840, height: 60, rx: 8, fill: "#1b2430", stroke: C.line }, g3);
    TX(g3, 480, 380, "unsupervised feature learning nearly catches supervised learning", { "font-size": 15.5, "text-anchor": "middle", fill: C.ink, "font-weight": 800 });
    TX(g3, 480, 404, "and beats it once labels are added - with none used in pretraining (Tables 1-2)", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.22, 0, 1)));
        var e = ease(clamp((t - 0.08) / 0.4, 0, 1));
        for (var i = 0; i < bars.length; i++) {
          var w = bars[i].w * 2.2 * e;
          bars[i].b.setAttribute("width", w);
          bars[i].v.setAttribute("x", 258 + w);
          bars[i].v.textContent = (bars[i].w * e).toFixed(2) + "%";
        }
        g2.setAttribute("opacity", ease(clamp((t - 0.45) / 0.22, 0, 1)));
        var e2 = ease(clamp((t - 0.55) / 0.32, 0, 1));
        for (var j = 0; j < bars2.length; j++) {
          var w2 = bars2[j].w * 1.9 * e2;
          bars2[j].b.setAttribute("width", w2);
          bars2[j].v.setAttribute("x", 728 + w2);
          bars2[j].v.textContent = (bars2[j].w * e2).toFixed(2) + "%";
        }
        g3.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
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
    TX(svg, 40, 54, "Deep InfoMax: unsupervised features by mutual information", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hjelm et al., ICLR 2019 - make every patch inform the global summary Y", { "font-size": 16, fill: C.sub });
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
