/* txt2img-icml2016 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/rcnn-icml2014.js.
 * Usage: <script src="assets/anim/txt2img-icml2016.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  function gridG(g, x, y, cell, n, fill, hl, hlc, a) {
    var r, c, at = {};
    for (r = 0; r < n; r++) for (c = 0; c < n; c++) {
      var f = fill;
      if (hl && hl[0] === r && hl[1] === c) f = hlc || C.blue;
      at = { x: x + c * cell, y: y + r * cell, width: cell, height: cell, fill: f, stroke: C.line, "stroke-width": 1, opacity: 0 };
      var el = S("rect", at, g);
      if (a) a.push(el);
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 - the problem: many images, unseen categories ============ */
  step("Step 1 - One caption matches many real images, so the model must be stochastic: a noise vector z picks WHICH bird to draw. The hard setting is zero-shot - generate categories absent from training. CUB holds 11,788 bird images in 200 categories, split class-disjoint into 150 train+val and 50 test classes. A naive conditional GAN shows the discriminator only real images with matching text and fakes with arbitrary text, so it must untangle 'not real' from 'wrong class' by itself.",
    "one sentence, many valid images — and test categories never seen",
    function (g) {
      var a = [], arrow = arrowFn(a), i;
      /* left panel: multimodality */
      a.push(S("rect", { x: 60, y: 108, width: 400, height: 260, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 80, 136, "one caption, many valid images", { "font-size": 13.5, "font-weight": 800, fill: C.blue, opacity: 0 }));
      a.push(S("rect", { x: 80, y: 152, width: 150, height: 56, rx: 8, fill: "rgba(255,255,255,0.03)", stroke: C.line, opacity: 0 }, g));
      a.push(TX(g, 92, 174, "\"a bird with a blue", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 92, 192, "crown, white belly\"", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      var fills = ["#2c4a63", "#3d5a4c", "#5a4a3d"];
      for (i = 0; i < 3; i++) {
        a.push(S("rect", { x: 280 + i * 58, y: 156, width: 48, height: 48, rx: 6, fill: fills[i], stroke: C.blue, "stroke-width": 1, opacity: 0 }, g));
        a.push(S("circle", { cx: 304 + i * 58, cy: 176, r: 8, fill: C.blue, "fill-opacity": 0.7, opacity: 0 }, g));
      }
      arrow(232, 180, 272, 180, C.sub, g);
      a.push(TX(g, 252, 168, "+ z", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 280, 224, "different birds, same caption", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 80, 268, "z ~ N(0,1), 100-dim: the stochastic knob", { "font-size": 14, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 80, 296, "without z, one caption can only map to", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 80, 314, "one averaged, blurry image", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 80, 348, "G: noise + text  ->  image", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 }));
      /* right panel: zero-shot */
      a.push(S("rect", { x: 500, y: 108, width: 400, height: 260, rx: 10, fill: "rgba(244,88,122,0.04)", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 520, 136, "zero-shot: unseen categories", { "font-size": 13.5, "font-weight": 800, fill: C.red, opacity: 0 }));
      a.push(S("rect", { x: 520, y: 152, width: 160, height: 44, rx: 8, fill: "rgba(45,212,167,0.06)", stroke: C.teal, opacity: 0 }, g));
      a.push(TX(g, 600, 178, "150 train+val cats", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 710, y: 152, width: 160, height: 44, rx: 8, fill: "rgba(244,88,122,0.08)", stroke: C.red, opacity: 0 }, g));
      a.push(TX(g, 790, 178, "50 test cats (held out)", { "font-size": 13.5, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 520, 232, "naive D sees only:", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 520, 256, "(real image, matching text)", { "font-size": 13.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 520, 278, "(fake image, arbitrary text)", { "font-size": 13.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 520, 312, "so it must mix two errors: unrealistic", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 520, 330, "images AND right-class-but-wrong-text", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 480, 400, "Can the training signal separate realism from matching - and reach unseen categories?", { "font-size": 15.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 2 - architecture (Figure 2) ============ */
  step("Step 2 - The architecture (Figure 2): a char-CNN-RNN encoder phi maps the caption to a 1,024-dim embedding, projected to 128 dims. In the generator the projection is concatenated with the noise z and fed through a deconvolutional network to a 64 x 64 x 3 image. In the discriminator, stride-2 convolutions with spatial batch normalization shrink the image; at a 4 x 4 spatial size the text embedding is replicated and depth-concatenated with the feature maps, then 1 x 1 and 4 x 4 convolutions emit the score.",
    "text embedding feeds BOTH networks — depth-concatenated at 4 x 4 in D",
    function (g) {
      var a = [], arrow = arrowFn(a);
      /* noise + G row */
      a.push(S("rect", { x: 60, y: 112, width: 200, height: 46, rx: 8, fill: "rgba(255,255,255,0.02)", stroke: C.line, opacity: 0 }, g));
      a.push(TX(g, 160, 140, "z ~ N(0,1), 100-dim", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 330, y: 112, width: 140, height: 46, rx: 8, fill: "rgba(255,255,255,0.02)", stroke: C.line, opacity: 0 }, g));
      a.push(TX(g, 400, 140, "concat(z, phi(t))", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 520, y: 106, width: 150, height: 58, rx: 8, fill: "rgba(45,212,167,0.06)", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 595, 130, "G: deconv net", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 595, 150, "leaky-ReLU", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      arrow(264, 135, 326, 135, C.sub, g);
      arrow(474, 135, 516, 135, C.sub, g);
      /* generated image */
      gridG(g, 720, 100, 20, 4, "#1a222c", null, null, a);
      a.push(S("rect", { x: 720, y: 100, width: 80, height: 80, fill: "none", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 760, 200, "x_hat: 64 x 64 x 3", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      arrow(674, 135, 716, 135, C.teal, g);
      /* encoder */
      a.push(TX(g, 60, 186, "caption t", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 60, y: 196, width: 200, height: 58, rx: 8, fill: "rgba(192,132,252,0.07)", stroke: C.purple, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 160, 220, "phi(t): char-CNN-RNN", { "font-size": 14, "font-weight": 700, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 160, 240, "1,024-dim -> project 128", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      arrow(264, 205, 352, 162, C.purple, g);
      /* x_hat down to D */
      arrow(760, 186, 760, 250, C.sub, g);
      a.push(TX(g, 772, 226, "x_hat to D", { "font-size": 12, fill: C.dim, opacity: 0 }));
      /* D row */
      a.push(S("rect", { x: 620, y: 256, width: 190, height: 56, rx: 8, fill: "rgba(90,167,240,0.06)", stroke: C.blue, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 715, 280, "D: stride-2 convs", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 715, 300, "spatial batchnorm", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      /* 4x4 feature map with depth-concat */
      gridG(g, 480, 258, 14, 4, "#1a222c", null, null, a);
      a.push(S("rect", { x: 464, y: 258, width: 12, height: 56, fill: "rgba(192,132,252,0.45)", stroke: C.purple, "stroke-width": 1, opacity: 0 }, g));
      arrow(616, 284, 540, 284, C.sub, g);
      a.push(TX(g, 546, 250, "4 x 4 maps", { "font-size": 12, fill: C.dim, opacity: 0 }));
      arrow(240, 258, 458, 284, C.purple, g);
      a.push(TX(g, 330, 312, "depth-concat phi(t), replicated", { "font-size": 12.5, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      /* score */
      a.push(S("rect", { x: 350, y: 336, width: 250, height: 52, rx: 8, fill: "rgba(245,166,35,0.07)", stroke: C.orange, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 475, 358, "1 x 1 + 4 x 4 conv", { "font-size": 13.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 475, 378, "score D(x, h)", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      arrow(505, 318, 490, 332, C.sub, g);
      a.push(TX(g, 640, 352, "same phi(t), two separate", { "font-size": 14, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 640, 372, "projections: one into G, one into D", { "font-size": 14, fill: C.ink, opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 3 - GAN-CLS: three scores, Algorithm 1 ============ */
  step("Step 3 - GAN-CLS grades three pairs each step (Algorithm 1): s_r scores a REAL image with its RIGHT text; s_w scores the same real image with a WRONG text from another caption; s_f scores the GENERATED image with its right text. D maximizes L_D = log(s_r) + (log(1 - s_w) + log(1 - s_f)) / 2 and G maximizes L_G = log(s_f) - the generator only ever chases the fake-but-matching score. Wrong-text pairs teach D to judge image-text matching, not just realism.",
    "realism and matching get separate gradients — G only chases s_f",
    function (g) {
      var a = [], arrow = arrowFn(a), i;
      var rows = [
        { y: 140, c: C.teal, l: "real image x  +  right text h", s: "s_r", tag: "keep high" },
        { y: 210, c: C.red, l: "real image x  +  WRONG text h_hat", s: "s_w", tag: "push down" },
        { y: 280, c: C.orange, l: "fake image x_hat  +  right text h", s: "s_f", tag: "push down" }
      ];
      for (i = 0; i < rows.length; i++) {
        a.push(S("rect", { x: 70, y: rows[i].y, width: 330, height: 52, rx: 8, fill: "rgba(255,255,255,0.02)", stroke: rows[i].c, "stroke-width": 1.3, opacity: 0 }, g));
        a.push(TX(g, 86, rows[i].y + 22, rows[i].l, { "font-size": 13.5, fill: C.ink, opacity: 0 }));
        a.push(TX(g, 86, rows[i].y + 42, "D scores it  ->  " + rows[i].s, { "font-size": 12.5, fill: C.sub, opacity: 0 }));
        a.push(TX(g, 418, rows[i].y + 31, rows[i].tag, { "font-size": 13, "font-weight": 700, fill: rows[i].c, opacity: 0 }));
      }
      arrow(480, 166, 530, 200, C.teal, g);
      arrow(480, 236, 530, 226, C.red, g);
      arrow(480, 306, 530, 252, C.orange, g);
      /* losses */
      a.push(S("rect", { x: 534, y: 176, width: 356, height: 96, rx: 10, fill: "rgba(90,167,240,0.05)", stroke: C.blue, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 712, 208, "D maximizes", { "font-size": 13.5, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 712, 240, "L_D = log(s_r) + (log(1-s_w) + log(1-s_f)) / 2", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 712, 262, "gradient step of size alpha", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 534, y: 296, width: 356, height: 72, rx: 10, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 712, 324, "G maximizes", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 712, 352, "L_G = log(s_f)", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 70, 392, "the wrong-text input s_w is the paper's core fix: matching is graded on its own", { "font-size": 15, fill: C.sub, opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 4 - GAN-INT: caption interpolation ============ */
  step("Step 4 - GAN-INT attacks zero-shot with synthetic training data (Eq. 5): mix two real captions into one, phi(t_int) = beta * phi(t1) + (1 - beta) * phi(t2) with beta = 0.5, and generate an image from the interpolated text plus any real image's noise. These interpolated captions describe plausible birds no one ever labelled, filling the visual manifold between real categories - the paper notes this works cleanly because fine-grained CUB / Oxford-102 categories are close together, so midpoints stay valid.",
    "interpolated captions = free, valid training points between known classes",
    function (g) {
      var a = [], arrow = arrowFn(a), i;
      /* two caption cards */
      a.push(S("rect", { x: 90, y: 128, width: 250, height: 56, rx: 8, fill: "rgba(90,167,240,0.06)", stroke: C.blue, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 106, 150, "t1: \"blue crown, white belly\"", { "font-size": 13, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 106, 170, "phi(t1)  real class", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      a.push(S("rect", { x: 90, y: 244, width: 250, height: 56, rx: 8, fill: "rgba(90,167,240,0.06)", stroke: C.blue, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 106, 266, "t2: \"yellow crown, grey belly\"", { "font-size": 13, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 106, 286, "phi(t2)  real class", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      /* merge arrows */
      arrow(344, 160, 420, 206, C.sub, g);
      arrow(344, 268, 420, 226, C.sub, g);
      /* interpolation card */
      a.push(S("rect", { x: 424, y: 176, width: 260, height: 76, rx: 8, fill: "rgba(192,132,252,0.07)", stroke: C.purple, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 554, 202, "Eq. 5:  phi(t_int) =", { "font-size": 14, "font-weight": 700, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 554, 226, "0.5 * phi(t1) + 0.5 * phi(t2)", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 554, 244, "beta = 0.5 fixed", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      arrow(688, 214, 740, 214, C.teal, g);
      /* output */
      a.push(S("rect", { x: 744, y: 184, width: 130, height: 60, rx: 8, fill: "rgba(45,212,167,0.06)", stroke: C.teal, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 809, 208, "G(z, phi(t_int))", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 809, 230, "plausible bird", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      /* bottom: manifold line */
      a.push(S("line", { x1: 120, y1: 356, x2: 840, y2: 356, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      for (i = 0; i < 3; i++) {
        a.push(S("circle", { cx: 200 + i * 60, cy: 356, r: 6, fill: C.blue, opacity: 0 }, g));
        a.push(S("circle", { cx: 640 + i * 60, cy: 356, r: 6, fill: C.blue, opacity: 0 }, g));
      }
      a.push(S("circle", { cx: 480, cy: 356, r: 7, fill: C.purple, opacity: 0 }, g));
      a.push(S("circle", { cx: 420, cy: 356, r: 5, fill: C.purple, "fill-opacity": 0.6, opacity: 0 }, g));
      a.push(S("circle", { cx: 540, cy: 356, r: 5, fill: C.purple, "fill-opacity": 0.6, opacity: 0 }, g));
      a.push(TX(g, 140, 336, "real classes", { "font-size": 12.5, fill: C.blue, opacity: 0 }));
      a.push(TX(g, 700, 336, "real classes", { "font-size": 12.5, fill: C.blue, opacity: 0 }));
      a.push(TX(g, 480, 336, "synthetic midpoints", { "font-size": 12.5, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 396, "fine-grained categories make midpoints safe: a 50/50 bird is still a bird", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 5 - style transfer: inverting G (Eq. 6) ============ */
  step("Step 5 - The style encoder S inverts the generator (Eq. 6): find the latent s that minimizes L_style = E || z - S(G(z, phi(t)))||^2 - i.e. S undoes G's noise. Transfer is then s <- S(x) on any real photo, and x_hat <- G(s, phi(t)) re-renders it under a NEW caption: same pose and layout, the written bird's colors. A ROC probe (K-means with 100 clusters over pose and color features) rates it: GAN-INT and GAN-INT-CLS win, and text features carry no style information.",
    "S(x) recovers the noise; re-render under new text = pose preserved, colors changed",
    function (g) {
      var a = [], arrow = arrowFn(a);
      /* row 1: training S */
      a.push(TX(g, 70, 136, "train S to invert G", { "font-size": 13.5, "font-weight": 800, fill: C.purple, opacity: 0 }));
      a.push(S("rect", { x: 70, y: 150, width: 130, height: 48, rx: 8, fill: "rgba(255,255,255,0.02)", stroke: C.line, opacity: 0 }, g));
      a.push(TX(g, 135, 178, "z, phi(t)", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 250, y: 150, width: 90, height: 48, rx: 8, fill: "rgba(45,212,167,0.06)", stroke: C.teal, opacity: 0 }, g));
      a.push(TX(g, 295, 178, "G", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 390, y: 150, width: 120, height: 48, rx: 8, fill: "rgba(255,255,255,0.02)", stroke: C.line, opacity: 0 }, g));
      a.push(TX(g, 450, 178, "G(z, phi(t))", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 560, y: 150, width: 90, height: 48, rx: 8, fill: "rgba(192,132,252,0.07)", stroke: C.purple, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 605, 178, "S", { "font-size": 14, "font-weight": 700, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      arrow(204, 174, 246, 174, C.sub, g);
      arrow(344, 174, 386, 174, C.sub, g);
      arrow(514, 174, 556, 174, C.sub, g);
      /* loss feedback */
      a.push(S("path", { d: "M 605 202 Q 370 260 135 202", fill: "none", stroke: C.orange, "stroke-width": 1.3, "stroke-dasharray": "5 4", opacity: 0 }, g));
      a.push(TX(g, 370, 250, "minimize  || z - S(G(z, phi(t))) ||^2", { "font-size": 13.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 680, 178, "Eq. 6", { "font-size": 13, fill: C.dim, opacity: 0 }));
      /* row 2: transfer */
      a.push(TX(g, 70, 300, "transfer", { "font-size": 13.5, "font-weight": 800, fill: C.blue, opacity: 0 }));
      a.push(S("rect", { x: 70, y: 312, width: 150, height: 48, rx: 8, fill: "rgba(245,166,35,0.06)", stroke: C.orange, opacity: 0 }, g));
      a.push(TX(g, 145, 340, "real photo x", { "font-size": 13, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 270, y: 312, width: 110, height: 48, rx: 8, fill: "rgba(192,132,252,0.07)", stroke: C.purple, opacity: 0 }, g));
      a.push(TX(g, 325, 334, "s <- S(x)", { "font-size": 12.5, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 325, 352, "recovers noise", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 430, y: 312, width: 190, height: 48, rx: 8, fill: "rgba(45,212,167,0.06)", stroke: C.teal, opacity: 0 }, g));
      a.push(TX(g, 525, 334, "x_hat <- G(s, phi(t))", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 525, 352, "NEW caption t", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      arrow(224, 336, 266, 336, C.sub, g);
      arrow(384, 336, 426, 336, C.sub, g);
      a.push(TX(g, 650, 342, "pose from x,", { "font-size": 13.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 650, 362, "colors from text", { "font-size": 13.5, fill: C.ink, opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 6 - headline results ============ */
  step("Step 6 - The headline (Figures 3-4): on CUB and Oxford-102, plain GAN and GAN-CLS keep the requested colors but the images stay unrealistic; GAN-INT and especially GAN-INT-CLS - interpolation PLUS wrong-text pairs - produce the only plausible zero-shot birds and flowers. Everything ran 600 epochs, batch 64, ADAM at lr 0.0002 on 150 + 82 training categories; this 2016 recipe seeded the whole text-to-image line that led to modern diffusion models.",
    "GAN-INT-CLS: the only variant giving plausible images for unseen categories",
    function (g) {
      var a = [], i, r;
      var cols = [
        { x: 80, name: "GAN", verdict: "colors ok, not real", ok: false, hue: "#4a4a52" },
        { x: 265, name: "GAN-CLS", verdict: "colors ok, not real", ok: false, hue: "#524a4a" },
        { x: 450, name: "GAN-INT", verdict: "plausible", ok: true, hue: "#2c4a63" },
        { x: 635, name: "GAN-INT-CLS", verdict: "plausible", ok: true, hue: "#2c4a63" }
      ];
      for (r = 0; r < 2; r++) {
        for (i = 0; i < cols.length; i++) {
          var x0 = cols[i].x + r * 6, y0 = 128 + r * 62;
          a.push(S("rect", { x: x0, y: y0, width: 46, height: 46, rx: 5, fill: r ? "#3d3226" : cols[i].hue, stroke: cols[i].ok ? C.teal : C.grey, "stroke-width": cols[i].ok ? 1.6 : 1, opacity: 0 }, g));
          a.push(S("circle", { cx: x0 + 23, cy: y0 + 20, r: 7, fill: r ? "#7a6a3d" : "#5aa7f0", "fill-opacity": 0.8, opacity: 0 }, g));
        }
        a.push(TX(g, 70, 128 + r * 62 + 32, r ? "flowers" : "birds", { "font-size": 13, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      }
      for (i = 0; i < cols.length; i++) {
        var cx = cols[i].x + 23;
        a.push(TX(g, cx, 258, cols[i].ok ? "✓" : "✗", { "font-size": 17, "font-weight": 800, fill: cols[i].ok ? C.teal : C.red, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, cx, 280, cols[i].name, { "font-size": 12.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, cx, 298, cols[i].verdict, { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      /* right: recipe card */
      a.push(S("rect", { x: 790, y: 122, width: 130, height: 186, rx: 8, fill: "rgba(90,167,240,0.04)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 855, 146, "recipe", { "font-size": 13, "font-weight": 800, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 800, 172, "600 epochs", { "font-size": 12.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 800, 194, "batch 64", { "font-size": 12.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 800, 216, "ADAM 0.0002", { "font-size": 12.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 800, 238, "CUB 150 cats", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 800, 260, "Oxf-102 82", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 800, 282, "dcgan.torch", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 480, 360, "wrong text (s_w) is what makes the difference:", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 388, "GAN-CLS fixes color, GAN-INT adds realism - together: GAN-INT-CLS", { "font-size": 15.5, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Generative Adversarial Text to Image Synthesis", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Reed, Akata, Yan, Logeswaran, Schiele, Lee · ICML 2016", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();