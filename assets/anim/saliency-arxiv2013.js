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
/* ---- shared fade helper ---- */
function fadeN(gs, t) {
  for (var i = 0; i < gs.length; i++) {
    gs[i].setAttribute("opacity", ease(clamp((t - 0.12 * i) / 0.3, 0, 1)));
  }
}

/* ---- Scene 1: the two questions ---- */
step("Scene 1 - A trained classifier gives one score per class. Two questions follow: what does a class look like inside the net, and which pixels of this photo made the score high?",
  "Simonyan, Vedaldi, Zisserman 2013: gradients on the input open the black box",
  function (g) {
    var g1 = S("g", {}, g);
    S("rect", { x: 90, y: 150, width: 220, height: 170, rx: 6, fill: "#161d26", stroke: C.line }, g1);
    S("circle", { cx: 170, cy: 220, r: 26, fill: C.slate }, g1);
    S("rect", { x: 140, y: 245, width: 70, height: 50, rx: 8, fill: C.slate }, g1);
    TX(g1, 175, 340, "image I0", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    var a1 = S("g", {}, g1);
    S("line", { x1: 315, y1: 235, x2: 392, y2: 235, stroke: C.blue, "stroke-width": 2 }, a1);
    S("polygon", { points: "392,235 380,229 380,241", fill: C.blue }, a1);
    S("rect", { x: 400, y: 195, width: 190, height: 80, rx: 8, fill: "#1b2430", stroke: C.blue, "stroke-width": 2 }, g1);
    TX(g1, 495, 228, "ConvNet", { "font-size": 17, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g1, 495, 252, "ILSVRC-2013, labels only", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    var a2 = S("g", {}, g1);
    S("line", { x1: 595, y1: 235, x2: 672, y2: 235, stroke: C.teal, "stroke-width": 2 }, a2);
    S("polygon", { points: "672,235 660,229 660,241", fill: C.teal }, a2);
    S("rect", { x: 680, y: 200, width: 200, height: 70, rx: 8, fill: "#12271f", stroke: C.teal, "stroke-width": 2 }, g1);
    TX(g1, 780, 228, "score S_c(cat)", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g1, 780, 252, "high for the right class", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    var g2 = S("g", {}, g);
    S("rect", { x: 120, y: 380, width: 340, height: 76, rx: 8, fill: "#1b2430", stroke: C.line }, g2);
    TX(g2, 290, 410, "Q1  what does class c look like", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
    TX(g2, 290, 434, "inside the net?", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
    S("rect", { x: 500, y: 380, width: 340, height: 76, rx: 8, fill: "#1b2430", stroke: C.line }, g2);
    TX(g2, 670, 410, "Q2  which pixels of THIS photo", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
    TX(g2, 670, 434, "made the score high?", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.35, 0, 1)));
        fadeN([a1, a2], clamp((t - 0.2) / 0.4, 0, 1));
        g2.setAttribute("opacity", ease(clamp((t - 0.55) / 0.3, 0, 1)));
      }
    };
  });

/* ---- Scene 2: class model visualisation ---- */
step("Scene 2 - Answer to Q1: freeze the weights and optimise the pixels of an image until the class score is high; the maximiser is the class appearance model.",
  "Eq. 1: argmax over I of S_c(I) - lambda * ||I||^2",
  function (g) {
    var g1 = S("g", {}, g);
    TX(g1, 480, 140, "argmax_I  S_c(I) - lambda * ||I||_2^2      (Eq. 1)", { "font-size": 18, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    S("rect", { x: 100, y: 200, width: 120, height: 90, rx: 6, fill: "#0a0d12", stroke: C.line }, g1);
    TX(g1, 160, 250, "0", { "font-size": 22, "text-anchor": "middle", fill: C.dim });
    TX(g1, 160, 316, "zero image", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    var g2 = S("g", {}, g);
    S("rect", { x: 280, y: 205, width: 170, height: 80, rx: 8, fill: "#1b2430", stroke: C.violet, "stroke-width": 2 }, g2);
    TX(g2, 365, 238, "grad on pixels", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g2, 365, 262, "weights frozen", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    S("rect", { x: 500, y: 205, width: 150, height: 80, rx: 8, fill: "#1b2430", stroke: C.line }, g2);
    TX(g2, 575, 238, "+ mean image", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g2, 575, 262, "natural colours", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    var g3 = S("g", {}, g);
    var df = S("defs", {}, g3);
    var rg = S("radialGradient", { id: "salBlob2" }, df);
    S("stop", { offset: "0", "stop-color": C.teal }, rg);
    S("stop", { offset: "1", "stop-color": "#0a0d12", "stop-opacity": 0 }, rg);
    S("circle", { cx: 760, cy: 245, r: 62, fill: "url(#salBlob2)" }, g3);
    S("circle", { cx: 745, cy: 232, r: 16, fill: C.teal, opacity: 0.8 }, g3);
    S("circle", { cx: 782, cy: 262, r: 12, fill: C.teal, opacity: 0.7 }, g3);
    TX(g3, 760, 330, "class model (Fig. 1)", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    var g4 = S("g", {}, g);
    TX(g4, 480, 396, "optimise the raw score S_c, not the softmax posterior: the posterior could rise by hurting other classes", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    TX(g4, 480, 424, "12 classes in Fig. 1: dumbbell, cup, dalmatian, bell pepper, lemon, husky, washing machine, ...", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    var arrows = [];
    arrows.push(S("g", {}, g));
    S("line", { x1: 225, y1: 245, x2: 272, y2: 245, stroke: C.blue, "stroke-width": 2 }, arrows[0]);
    S("polygon", { points: "272,245 260,239 260,251", fill: C.blue }, arrows[0]);
    arrows.push(S("g", {}, g));
    S("line", { x1: 455, y1: 245, x2: 492, y2: 245, stroke: C.blue, "stroke-width": 2 }, arrows[1]);
    S("polygon", { points: "492,245 480,239 480,251", fill: C.blue }, arrows[1]);
    arrows.push(S("g", {}, g));
    S("line", { x1: 655, y1: 245, x2: 690, y2: 245, stroke: C.teal, "stroke-width": 2 }, arrows[2]);
    S("polygon", { points: "690,245 678,239 678,251", fill: C.teal }, arrows[2]);
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        fadeN(arrows, clamp((t - 0.2) / 0.4, 0, 1));
        g2.setAttribute("opacity", ease(clamp((t - 0.25) / 0.3, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.5) / 0.3, 0, 1)));
        g4.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
      }
    };
  });/* ---- Scene 3: image-specific saliency map ---- */
step("Scene 3 - Answer to Q2: linearise the score around the photo with a first-order Taylor expansion; the input gradient ranks pixels by influence on the class score.",
  "Eqs. 2-4: S_c(I) = w^T I + b near I0, with w = dS_c/dI at I0",
  function (g) {
    var g1 = S("g", {}, g);
    S("rect", { x: 80, y: 150, width: 190, height: 140, rx: 6, fill: "#161d26", stroke: C.line }, g1);
    S("circle", { cx: 150, cy: 205, r: 20, fill: C.slate }, g1);
    S("rect", { x: 126, y: 224, width: 56, height: 40, rx: 7, fill: C.slate }, g1);
    TX(g1, 175, 312, "photo I0", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    var g2 = S("g", {}, g);
    S("rect", { x: 300, y: 150, width: 300, height: 140, rx: 6, fill: "#0a0d12", stroke: C.line }, g2);
    var vals = [2, 3, 1, 4, 2, 1, 3, 5, 2, 1, 2, 4];
    for (var i = 0; i < 12; i++) {
      S("rect", { x: 316 + i * 23, y: 278 - vals[i] * 22, width: 16, height: vals[i] * 22, fill: C.violet, opacity: 0.35 + 0.1 * vals[i] }, g2);
    }
    TX(g2, 450, 312, "gradient w = dS_c/dI, one back-prop pass", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    var g3 = S("g", {}, g);
    var df = S("defs", {}, g3);
    var rg = S("radialGradient", { id: "salBlob3" }, df);
    S("stop", { offset: "0", "stop-color": C.red }, rg);
    S("stop", { offset: "0.5", "stop-color": C.orange }, rg);
    S("stop", { offset: "1", "stop-color": "#0a0d12", "stop-opacity": 0 }, rg);
    S("rect", { x: 660, y: 150, width: 190, height: 140, rx: 6, fill: "#161d26", stroke: C.line }, g3);
    S("circle", { cx: 755, cy: 225, r: 62, fill: "url(#salBlob3)" }, g3);
    TX(g3, 755, 312, "saliency M: max over channels", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    var g4 = S("g", {}, g);
    TX(g4, 480, 380, "M_ij = max_c |w_h(i,j,c)|   -   one value per pixel, RGB included", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g4, 480, 412, "pixels whose small change moves the class score most - the paper uses these to segment the object (GraphCut)", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    TX(g4, 480, 440, "no boxes, no masks, no retraining: the net saw image labels only", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    var arrows = [];
    arrows.push(S("g", {}, g));
    S("line", { x1: 275, y1: 220, x2: 292, y2: 220, stroke: C.red, "stroke-width": 2 }, arrows[0]);
    S("polygon", { points: "292,220 280,214 280,226", fill: C.red }, arrows[0]);
    arrows.push(S("g", {}, g));
    S("line", { x1: 605, y1: 220, x2: 652, y2: 220, stroke: C.teal, "stroke-width": 2 }, arrows[1]);
    S("polygon", { points: "652,220 640,214 640,226", fill: C.teal }, arrows[1]);
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        fadeN(arrows, clamp((t - 0.25) / 0.4, 0, 1));
        g2.setAttribute("opacity", ease(clamp((t - 0.3) / 0.3, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.55) / 0.3, 0, 1)));
        g4.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
      }
    };
  });

/* ---- Scene 4: from saliency to object mask ---- */
step("Scene 4 - The map alone may cover only the most discriminative part; quantile thresholds seed GMM colour models and GraphCut grows the whole object mask.",
  "Sect. 3.2: weakly supervised localisation for the ILSVRC-2013 challenge",
  function (g) {
    var g1 = S("g", {}, g);
    var df = S("defs", {}, g);
    var rg = S("radialGradient", { id: "salBlob4" }, df);
    S("stop", { offset: "0", "stop-color": C.red }, rg);
    S("stop", { offset: "1", "stop-color": "#0a0d12", "stop-opacity": 0 }, rg);
    S("rect", { x: 70, y: 170, width: 150, height: 120, rx: 6, fill: "#161d26", stroke: C.line }, g1);
    S("circle", { cx: 145, cy: 230, r: 44, fill: "url(#salBlob4)" }, g1);
    TX(g1, 145, 312, "saliency map", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    var g2 = S("g", {}, g);
    TX(g2, 330, 180, "95% quantile", { "font-size": 14, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
    TX(g2, 330, 202, "-> foreground seed", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g2, 330, 240, "30% quantile", { "font-size": 14, "text-anchor": "middle", fill: C.blue, "font-weight": 700 });
    TX(g2, 330, 262, "-> background", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g2, 330, 300, "GMM colour models", { "font-size": 14, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    var g3 = S("g", {}, g);
    S("rect", { x: 430, y: 195, width: 130, height: 70, rx: 8, fill: "#1b2430", stroke: C.violet, "stroke-width": 2 }, g3);
    TX(g3, 495, 226, "GraphCut", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g3, 495, 250, "colour continuity", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
    var g4 = S("g", {}, g);
    S("rect", { x: 640, y: 170, width: 160, height: 120, rx: 6, fill: "#000000", stroke: C.line }, g4);
    S("ellipse", { cx: 720, cy: 230, rx: 40, ry: 26, fill: C.teal, opacity: 0.85 }, g4);
    S("rect", { x: 668, y: 192, width: 104, height: 76, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 4" }, g4);
    TX(g4, 720, 312, "largest component + box", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    var g5 = S("g", {}, g);
    TX(g5, 480, 380, "repeated for each of the top-5 predicted classes; boxes are the mask bounding boxes", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    TX(g5, 480, 408, "weakly supervised: localisation was never part of training", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    var arrows = [];
    arrows.push(S("g", {}, g));
    S("line", { x1: 225, y1: 230, x2: 248, y2: 230, stroke: C.teal, "stroke-width": 2 }, arrows[0]);
    S("polygon", { points: "248,230 236,224 236,236", fill: C.teal }, arrows[0]);
    arrows.push(S("g", {}, g));
    S("line", { x1: 400, y1: 230, x2: 422, y2: 230, stroke: C.violet, "stroke-width": 2 }, arrows[1]);
    S("polygon", { points: "422,230 410,224 410,236", fill: C.violet }, arrows[1]);
    arrows.push(S("g", {}, g));
    S("line", { x1: 565, y1: 230, x2: 632, y2: 230, stroke: C.teal, "stroke-width": 2 }, arrows[2]);
    S("polygon", { points: "632,230 620,224 620,236", fill: C.teal }, arrows[2]);
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        g2.setAttribute("opacity", ease(clamp((t - 0.2) / 0.3, 0, 1)));
        fadeN(arrows, clamp((t - 0.35) / 0.4, 0, 1));
        g3.setAttribute("opacity", ease(clamp((t - 0.4) / 0.3, 0, 1)));
        g4.setAttribute("opacity", ease(clamp((t - 0.6) / 0.3, 0, 1)));
        g5.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
      }
    };
  });/* ---- Scene 5: localisation error bars ---- */
step("Scene 5 - On the ILSVRC-2013 localisation challenge the saliency pipeline reached 46.4% top-5 error using labels only, while the fully supervised winner got 29.9%.",
  "Sect. 3.2: top-5 error on the ILSVRC-2013 test set; localisation was never part of training",
  function (g) {
    var g1 = S("g", {}, g);
    TX(g1, 480, 120, "ILSVRC-2013 localisation: top-5 error % (test)", { "font-size": 17, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    var acc = [
      ["saliency + GraphCut (labels only)", 46.4, C.teal],
      ["winner (fully supervised)", 29.9, C.slate],
      ["authors' ILSVRC-2012 (fully supervised)", 50.0, C.red]
    ];
    var bars = [], labels = [], vals = [];
    for (var i = 0; i < 3; i++) {
      var y = 170 + i * 64;
      labels.push(S("text", { x: 112, y: y - 7, fill: C.ink, "font-size": 14, "text-anchor": "start", "font-weight": 700 }, g));
      labels[i].textContent = acc[i][0];
      bars.push(S("rect", { x: 300, y: y, width: 0, height: 30, rx: 4, fill: acc[i][2] }, g));
      vals.push(S("text", { x: 300, y: y + 21, fill: C.ink, "font-size": 15, "font-weight": 700 }, g));
    }
    var g2 = S("g", {}, g);
    TX(g2, 480, 420, "classification sanity check: 39.7 / 17.7 (authors' net) vs 40.7 / 18.2 (Krizhevsky et al., single ConvNet) top-1 / top-5", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    TX(g2, 480, 444, "the saliency recipe did not cost accuracy - the net still classified as before", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
        for (var i = 0; i < 3; i++) {
          var p = ease(clamp((t - 0.15 - 0.18 * i) / 0.35, 0, 1));
          bars[i].setAttribute("width", 8 * acc[i][1] * p);
          labels[i].setAttribute("opacity", p);
          vals[i].textContent = (acc[i][1] * p).toFixed(1);
          vals[i].setAttribute("x", 300 + 8 * acc[i][1] * p + 10);
          vals[i].setAttribute("opacity", p);
        }
        g2.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
      }
    };
  });

/* ---- Scene 6: headline result ---- */
step("Scene 6 - Headline: gradients on the input alone localise objects; DeconvNet reconstruction is back-propagation with ReLUs swapped for max-pooling-style upsampling.",
  "Sect. 4: visualising inside the network needs no extra supervision",
  function (g) {
    var g1 = S("g", {}, g);
    TX(g1, 480, 128, "One idea: differentiate the class score with respect to the input", { "font-size": 20, "text-anchor": "middle", fill: C.ink, "font-weight": 800 });
    TX(g1, 480, 166, "it yields class models, saliency maps, weakly supervised boxes, and inside-the-net reconstruction (DeconvNet)", { "font-size": 15, "text-anchor": "middle", fill: C.teal });
    var df = S("defs", {}, g);
    var rg = S("radialGradient", { id: "salBlob6" }, df);
    S("stop", { offset: "0", "stop-color": C.teal }, rg);
    S("stop", { offset: "1", "stop-color": "#0a0d12", "stop-opacity": 0 }, rg);
    var blobs = [
      [180, 240, 70], [480, 250, 80], [780, 240, 70]
    ];
    var bgs = [];
    for (var i = 0; i < blobs.length; i++) {
      bgs.push(S("circle", { cx: blobs[i][0], cy: blobs[i][1], r: blobs[i][2], fill: "url(#salBlob6)", opacity: 0 }, g));
    }
    var ctrs = makeCounters(g, [
      { x: 180, c: C.teal, label: "top-5 loc. error %, labels only" },
      { x: 480, c: C.blue, label: "winner top-5 error %, supervised" },
      { x: 780, c: C.violet, label: "authors' 2012 box, supervised %" }
    ]);
    ctrs.hide(0);
    var g2 = S("g", {}, g);
    TX(g2, 480, 492, "", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        for (var i = 0; i < blobs.length; i++) {
          bgs[i].setAttribute("opacity", ease(clamp((t - 0.2 - 0.12 * i) / 0.4, 0, 1)) * 0.5);
        }
        if (t > 0.35) {
          var p = ease(clamp((t - 0.35) / 0.5, 0, 1));
          ctrs.hide(1);
          ctrs.set([(46.4 * p).toFixed(1), (29.9 * p).toFixed(1), (50.0 * p).toFixed(1)]);
        } else {
          ctrs.hide(0);
        }
        g2.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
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
    TX(svg, 40, 54, "Deep Inside Convolutional Networks: Visualising Image Classification Models and Saliency Maps", { "font-size": 15, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Simonyan, Vedaldi, Zisserman (2013): gradients on the input reveal class models and object support", { "font-size": 16, fill: C.sub });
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
