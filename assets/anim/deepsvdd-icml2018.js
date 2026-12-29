/* deepsvdd-icml2018 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/rcnn-icml2014.js.
 * Usage: <script src="assets/anim/deepsvdd-icml2018.js"></script>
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

  /* ============ scene 1 - the problem: one class, unknown anomalies ============ */
  step("Step 1 - Anomaly detection is usually ONE-CLASS: you have many normal examples (legitimate transactions, healthy engines, genuine stop signs) but you cannot enumerate the anomalies - they are unseen and may be adversarial. The classical tools OC-SVM and SVDD enclose kernel-mapped data with a hyperplane or a minimum-volume hypersphere, but in high dimensions distances concentrate and Gaussian kernels saturate, so the boundary is fragile and the bandwidth needs per-dataset tuning. Going deep is not obvious either: a network trained naively on the SVDD objective can map every input onto a single point.",
    "only normal data is available — and the deep fix has a trap",
    function (g) {
      var a = [], i, r;
      /* left panel: one-class problem */
      a.push(S("rect", { x: 60, y: 108, width: 400, height: 262, rx: 10, fill: "rgba(45,212,167,0.04)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 80, 136, "one-class: normal data only", { "font-size": 13.5, "font-weight": 800, fill: C.teal, opacity: 0 }));
      for (i = 0; i < 14; i++) {
        a.push(S("circle", { cx: 100 + (i % 7) * 26 + (i > 6 ? 12 : 0), cy: 170 + Math.floor(i / 7) * 26, r: 7, fill: C.teal, "fill-opacity": 0.75, opacity: 0 }, g));
      }
      a.push(TX(g, 80, 246, "train: n normal examples (~6,000 MNIST '0's)", { "font-size": 13, fill: C.sub, opacity: 0 }));
      var qm = S("text", { x: 292, y: 186, "font-size": 30, "font-weight": 800, fill: C.red, opacity: 0 }, g);
      qm.textContent = "?";
      a.push(qm);
      a.push(TX(g, 312, 172, "anomalies: unknown", { "font-size": 13, fill: C.red, opacity: 0 }));
      a.push(TX(g, 312, 190, "maybe adversarial,", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 312, 206, "never seen in training", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 80, 280, "detector = score s(x):", { "font-size": 14, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 80, 302, "larger s(x)  ->  more anomalous", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 80, 336, "GTSRB stop signs: train n = 780 normals,", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 80, 354, "test 270 normal + 20 Boundary-Attack fakes", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      /* right panel: shallow methods */
      a.push(S("rect", { x: 500, y: 108, width: 400, height: 262, rx: 10, fill: "rgba(244,88,122,0.04)", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 520, 136, "shallow: OC-SVM / SVDD", { "font-size": 13.5, "font-weight": 800, fill: C.red, opacity: 0 }));
      a.push(TX(g, 520, 166, "kernel map phi_k + hyperplane / hypersphere", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 520, 190, "high dims: distances concentrate,", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 520, 208, "Gaussian kernels saturate", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 520, 232, "bandwidth tuned per dataset", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 520, 250, "(PCA to 95% variance first)", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 520, y: 272, width: 360, height: 76, rx: 8, fill: "rgba(245,166,35,0.06)", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 540, 298, "naive deep attempt: replace phi_k by a net", { "font-size": 13.5, "font-weight": 700, fill: C.orange, opacity: 0 }));
      a.push(TX(g, 540, 322, "-> it maps EVERY input to one point (collapse)", { "font-size": 13.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 480, 404, "Can a neural network enclose normal data in a small hypersphere WITHOUT cheating?", { "font-size": 15.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });
  /* ============ scene 2 - the idea (Figure 1): hypersphere in feature space ============ */
  step("Step 2 - The idea (Figure 1): learn a neural network transformation phi(x; W) from input space X to output space F that maps most normal data into a hypersphere of center c and radius R of MINIMUM VOLUME. Mappings of normal examples fall within the sphere; mappings of anomalies fall outside. The network is a bias-free LeNet-type CNN (conv + leaky ReLU + 2x2 max-pool), initialized from a pre-trained autoencoder (DCAE), trained with Adam + BatchNorm, weight decay 1e-6, batch 200.",
    "Figure 1: normal inside the sphere, anomalies outside",
    function (g) {
      var a = [], arrow = arrowFn(a), i;
      /* left: input space */
      a.push(S("rect", { x: 60, y: 120, width: 240, height: 240, rx: 10, fill: "rgba(255,255,255,0.02)", stroke: C.line, opacity: 0 }, g));
      a.push(TX(g, 180, 148, "input space  X", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      var norm = [[120, 200], [150, 230], [130, 260], [170, 210], [160, 280], [200, 240], [190, 300], [220, 270]];
      var anoms = [[90, 320], [250, 190], [100, 170], [270, 330]];
      for (i = 0; i < norm.length; i++) a.push(S("circle", { cx: norm[i][0], cy: norm[i][1], r: 5, fill: C.teal, "fill-opacity": 0.8, opacity: 0 }, g));
      for (i = 0; i < anoms.length; i++) a.push(S("circle", { cx: anoms[i][0], cy: anoms[i][1], r: 5, fill: C.red, "fill-opacity": 0.8, opacity: 0 }, g));
      a.push(TX(g, 180, 344, "digits / images  R^d", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* middle: the map */
      arrow(310, 240, 420, 240, C.blue, g);
      a.push(S("rect", { x: 320, y: 176, width: 100, height: 44, rx: 8, fill: "rgba(90,167,240,0.08)", stroke: C.blue, opacity: 0 }, g));
      a.push(TX(g, 370, 196, "phi(.; W)", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 370, 212, "bias-free CNN", { "font-size": 11, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 370, 276, "learned map,", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 370, 292, "not a kernel", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      /* right: feature space + hypersphere */
      a.push(S("rect", { x: 440, y: 120, width: 300, height: 240, rx: 10, fill: "rgba(255,255,255,0.02)", stroke: C.line, opacity: 0 }, g));
      a.push(TX(g, 590, 148, "feature space  F", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(S("circle", { cx: 590, cy: 244, r: 78, fill: "rgba(45,212,167,0.06)", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(S("circle", { cx: 590, cy: 244, r: 4, fill: C.ink, opacity: 0 }, g));
      a.push(TX(g, 604, 240, "c", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(S("line", { x1: 590, y1: 244, x2: 662, y2: 226, stroke: C.teal, "stroke-width": 1.2, "stroke-dasharray": "4 3", opacity: 0 }, g));
      a.push(TX(g, 648, 214, "R", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 }));
      var inS = [[560, 220], [610, 260], [575, 275], [620, 210], [555, 250], [600, 235]];
      var outS = [[480, 180], [700, 300], [690, 175], [470, 310]];
      for (i = 0; i < inS.length; i++) a.push(S("circle", { cx: inS[i][0], cy: inS[i][1], r: 5, fill: C.teal, "fill-opacity": 0.85, opacity: 0 }, g));
      for (i = 0; i < outS.length; i++) a.push(S("circle", { cx: outS[i][0], cy: outS[i][1], r: 5, fill: C.red, "fill-opacity": 0.85, opacity: 0 }, g));
      a.push(TX(g, 590, 344, "minimum-volume hypersphere (c, R)", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* right rail: legend */
      a.push(S("circle", { cx: 780, cy: 190, r: 6, fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, 796, 195, "normal -> inside", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(S("circle", { cx: 780, cy: 220, r: 6, fill: C.red, opacity: 0 }, g));
      a.push(TX(g, 796, 225, "anomaly -> outside", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 770, 268, "train: only normals,", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 770, 286, "so only they get", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 770, 304, "pulled toward c", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 480, 404, "min R^2 + (1/(nu n)) * sum of violations  --  shrink the sphere around normal data", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 3 - two objectives + the score ============ */
  step("Step 3 - Two training objectives. One-Class Deep SVDD (Eq. 4) minimizes the mean squared distance of every training point to the FIXED center c plus weight decay: no radius, no hinge, and it assumes the training data is anomaly-free. Soft-boundary Deep SVDD (Eq. 3) adds a radius R and a hinge that charges only points OUTSIDE the sphere, so R shrinks while at most a nu-fraction may sit outside; W is updated for k=5 epochs, then R by line search. Detection (Eq. 5) is one forward pass: s(x) = ||phi(x; W*) - c||^2, subtracting R^2 for the soft-boundary variant. No training data is stored at inference time.",
    "score = squared distance to the center — nothing else",
    function (g) {
      var a = [];
      /* left card: One-Class */
      a.push(S("rect", { x: 60, y: 112, width: 410, height: 208, rx: 10, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 80, 140, "One-Class Deep SVDD  (Eq. 4)", { "font-size": 14, "font-weight": 800, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 80, 172, "min_W  (1/n) sum_i ||phi(x_i; W) - c||^2", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 80, 194, "                    + (lambda/2) sum_l ||W^l||_F^2", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 80, 226, "no radius, no hinge: EVERY point pulled to c", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 80, 248, "assumes training data is anomaly-free", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 80, 278, "slightly BETTER than soft-boundary on both", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 80, 296, "datasets - the assumption actually held", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      /* right card: soft-boundary */
      a.push(S("rect", { x: 490, y: 112, width: 410, height: 208, rx: 10, fill: "rgba(90,167,240,0.05)", stroke: C.blue, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 510, 140, "Soft-boundary Deep SVDD  (Eq. 3)", { "font-size": 14, "font-weight": 800, fill: C.blue, opacity: 0 }));
      a.push(TX(g, 510, 172, "min_{R,W}  R^2 + (1/(nu n)) sum_i", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 510, 194, "  max{0, ||phi(x_i;W) - c||^2 - R^2} + wd", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 510, 226, "hinge charges only points OUTSIDE radius R", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 510, 248, "nu in {0.01, 0.1}: outlier-fraction handle", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 510, 278, "alternate: 5 epochs of W, then line-search R", { "font-size": 13, "font-weight": 700, fill: C.blue, opacity: 0 }));
      a.push(TX(g, 510, 296, "tolerates contaminated training data", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      /* score banner */
      a.push(S("rect", { x: 60, y: 340, width: 840, height: 56, rx: 10, fill: "rgba(245,166,35,0.06)", stroke: C.orange, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 480, 366, "score (Eq. 5):   s(x) = || phi(x; W*) - c ||^2      (soft-boundary: subtract R*^2)", { "font-size": 16, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 386, "one forward pass, no stored training data -> low memory, fast tests", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });
  /* ============ scene 4 - collapse traps (Propositions 1-3) + nu-property ============ */
  step("Step 4 - Why the naive version collapses: with a learnable center the constant map phi = c is optimal (Proposition 1), so c is FIXED to the mean of the mapped training data after one forward pass (and c != 0 for ReLU CNNs). Any bias term re-enables collapse through constant offsets (Proposition 2), so every bias is removed - and bounded activations like sigmoid can EMULATE a bias even without one (Proposition 3), so activations must be unbounded: leaky ReLU with alpha = 0.1. With these fixes there is no cheap constant solution. Proposition 4 (the nu-property): at the soft-boundary optimum J(R) = (1 - n_out/(nu n)) R^2, so nu upper-bounds the outlier fraction.",
    "three traps, three fixes — then no cheap constant solution remains",
    function (g) {
      var a = [], arrow = arrowFn(a), i;
      /* left: collapse schematic */
      a.push(S("rect", { x: 60, y: 112, width: 200, height: 200, rx: 10, fill: "rgba(244,88,122,0.05)", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 160, 138, "collapse", { "font-size": 13.5, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      var ring = [0, 60, 120, 180, 240, 300];
      for (i = 0; i < 3; i++) {
        a.push(S("circle", { cx: 160, cy: 198, r: 20 + i * 18, fill: "none", stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "3 4", opacity: 0 }, g));
      }
      for (i = 0; i < ring.length; i++) {
        var rad = ring[i] * Math.PI / 180;
        a.push(S("circle", { cx: 160 + 56 * Math.cos(rad), cy: 198 + 56 * Math.sin(rad), r: 5, fill: C.teal, "fill-opacity": 0.8, opacity: 0 }, g));
      }
      a.push(S("circle", { cx: 160, cy: 198, r: 7, fill: C.red, opacity: 0 }, g));
      a.push(TX(g, 160, 280, "phi = c,  R* = 0", { "font-size": 13, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 160, 299, "all points identical", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* three trap cards */
      var cards = [
        { x: 292, t: "Trap 1: learnable center", b1: "min over c makes the", b2: "constant map optimal (P1)", fx: "FIX c = mean of the", fx2: "initial forward pass" },
        { x: 516, t: "Trap 2: bias terms", b1: "b^l != 0 -> constant", b2: "offsets (Prop 2)", fx: "REMOVE every bias:", fx2: "z^l = sig(W^l z^(l-1))" },
        { x: 740, t: "Trap 3: bounded activations", b1: "sigmoid EMULATES a bias", b2: "even with b = 0 (Prop 3)", fx: "UNBOUNDED leaky ReLU,", fx2: "leakiness alpha = 0.1" }
      ];
      for (i = 0; i < cards.length; i++) {
        var cd = cards[i];
        a.push(S("rect", { x: cd.x, y: 112, width: 200, height: 200, rx: 10, fill: "rgba(255,255,255,0.02)", stroke: C.line, opacity: 0 }, g));
        a.push(TX(g, cd.x + 12, 140, cd.t, { "font-size": 11.5, "font-weight": 800, fill: C.orange, opacity: 0 }));
        a.push(TX(g, cd.x + 14, 170, cd.b1, { "font-size": 11.5, fill: C.sub, opacity: 0 }));
        if (cd.b2) a.push(TX(g, cd.x + 14, 188, cd.b2, { "font-size": 11.5, fill: C.sub, opacity: 0 }));
        a.push(TX(g, cd.x + 14, 226, "fix:", { "font-size": 11.5, "font-weight": 700, fill: C.teal, opacity: 0 }));
        a.push(TX(g, cd.x + 14, 248, cd.fx, { "font-size": 11.5, fill: C.ink, opacity: 0 }));
        a.push(TX(g, cd.x + 14, 266, cd.fx2, { "font-size": 11.5, fill: C.ink, opacity: 0 }));
      }
      /* nu-property banner */
      a.push(S("rect", { x: 60, y: 336, width: 900 - 60, height: 62, rx: 10, fill: "rgba(192,132,252,0.06)", stroke: C.purple, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 480, 362, "Prop 4 (nu-property):  J_soft(R) = (1 - n_out/(nu n)) R^2", { "font-size": 16, "font-weight": 800, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 384, "nu upper-bounds the outlier fraction and lower-bounds the boundary/outside fraction", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 5 - results: Table 1 bars + Table 2 GTSRB ============ */
  step("Step 5 - Results (AUC %, 10 seeds). MNIST hardest class (class 2, Table 1): One-Class Deep SVDD reaches 91.7 vs 88.6 for the best shallow method (IF), 85.4 DCAE, 85.0 AnoGAN, 82.5 OC-SVM/SVDD, 79.0 KDE - deep wins on MNIST overall. CIFAR-10 is mixed: shallow SVDD and KDE win on three of ten globally structured classes (DEER 66.2, FROG 74.9, TRUCK 76.0). GTSRB adversarial stop-sign detection (Table 2): One-Class Deep SVDD is best at 80.3, ahead of DCAE 79.1, soft-boundary 77.8, IF 73.8, OC-SVM/SVDD 67.5, KDE 60.5; AnoGAN did not converge on this small dataset.",
    "deep wins MNIST and adversarial detection; shallow keeps globally structured CIFAR classes",
    function (g) {
      var a = [], i;
      /* left: MNIST class 2 bars */
      a.push(TX(g, 250, 128, "MNIST class 2 - AUC % (Table 1)", { "font-size": 13.5, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      var bars = [
        { n: "OC", v: 82.5, c: C.grey }, { n: "KDE", v: 79.0, c: C.grey }, { n: "IF", v: 88.6, c: C.blue },
        { n: "DCAE", v: 85.4, c: C.grey }, { n: "AnoG", v: 85.0, c: C.grey }, { n: "Soft", v: 89.5, c: C.blue },
        { n: "OneC", v: 91.7, c: C.teal }
      ];
      var base = 372, maxH = 210;
      for (i = 0; i < bars.length; i++) {
        var bx = 74 + i * 52, h = (bars[i].v - 70) / 25 * maxH;
        a.push(S("rect", { x: bx, y: base - h, width: 38, height: h, rx: 3, fill: bars[i].c, "fill-opacity": 0.85, opacity: 0 }, g));
        a.push(TX(g, bx + 19, base - h - 8, bars[i].v.toFixed(1), { "font-size": 11.5, "font-weight": 700, fill: bars[i].c === C.teal ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, bx + 19, base + 18, bars[i].n, { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(S("line", { x1: 66, y1: base, x2: 448, y2: base, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 250, 412, "axis starts at 70% - One-Class (teal) is the tallest", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* right: GTSRB Table 2 */
      a.push(S("rect", { x: 490, y: 112, width: 410, height: 268, rx: 10, fill: "rgba(45,212,167,0.03)", stroke: C.line, opacity: 0 }, g));
      a.push(TX(g, 510, 140, "GTSRB stop signs vs Boundary Attack (Table 2)", { "font-size": 13.5, "font-weight": 800, fill: C.ink, opacity: 0 }));
      var rows = [
        { n: "One-Class Deep SVDD", v: "80.3 ± 2.8", best: true },
        { n: "DCAE", v: "79.1 ± 3.0" },
        { n: "Soft-bound. Deep SVDD", v: "77.8 ± 4.9" },
        { n: "Isolation Forest", v: "73.8 ± 0.9" },
        { n: "OC-SVM / SVDD", v: "67.5 ± 1.2" },
        { n: "KDE", v: "60.5 ± 1.7" },
        { n: "AnoGAN", v: "did not converge" }
      ];
      for (i = 0; i < rows.length; i++) {
        var ry = 172 + i * 28;
        a.push(TX(g, 510, ry, rows[i].n, { "font-size": 13, "font-weight": rows[i].best ? 800 : 400, fill: rows[i].best ? C.teal : C.sub, opacity: 0 }));
        a.push(TX(g, 880, ry, rows[i].v, { "font-size": 13, "font-weight": rows[i].best ? 800 : 400, fill: rows[i].best ? C.teal : C.sub, "text-anchor": "end", opacity: 0 }));
        if (i < rows.length - 1) a.push(S("line", { x1: 510, y1: ry + 8, x2: 880, y2: ry + 8, stroke: C.line, "stroke-width": 0.6, opacity: 0 }, g));
      }
      a.push(TX(g, 510, 372, "train n = 780 normals; test 270 normal + 20 adversarial", { "font-size": 11.5, fill: C.dim, opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 6 - headline ============ */
  step("Step 6 - Headline. With a fixed center, no biases and unbounded activations, Deep SVDD has no collapse solution and distance-to-center becomes a strong anomaly score: best AUC on adversarial GTSRB stop signs (80.3, One-Class) and the top MNIST result (91.7 on the hardest class), while needing no stored training data at test time. Caveats from the paper: shallow kernel methods still win on globally structured CIFAR-10 classes, One-Class assumes anomaly-free training data, and SGD makes deep methods noisier across seeds.",
    "bias-free + fixed center + unbounded ReLU = no collapse",
    function (g) {
      var a = [], i;
      var cnt = makeCounters(g, [
        { x: 200, fs: 30, c: C.teal, label: "AUC GTSRB - best of all" },
        { x: 480, fs: 30, c: C.teal, label: "AUC MNIST class 2 (hardest)" },
        { x: 760, fs: 30, c: C.blue, label: "training data stored at test" }
      ]);
      cnt.set(["80.3", "91.7", "0"]);
      /* left: what works */
      a.push(S("rect", { x: 60, y: 112, width: 410, height: 190, rx: 10, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 80, 140, "the recipe that works", { "font-size": 13.5, "font-weight": 800, fill: C.teal, opacity: 0 }));
      var works = ["fix c = mean of initial forward pass", "no bias terms anywhere", "unbounded leaky ReLU (alpha = 0.1)", "init from pre-trained DCAE encoder", "score = ||phi(x) - c||^2, threshold via nu"];
      for (i = 0; i < works.length; i++) {
        a.push(TX(g, 80, 170 + i * 26, "✓  " + works[i], { "font-size": 13, fill: C.ink, opacity: 0 }));
      }
      /* right: caveats */
      a.push(S("rect", { x: 490, y: 112, width: 410, height: 190, rx: 10, fill: "rgba(244,88,122,0.04)", stroke: C.red, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 510, 140, "caveats (from the paper)", { "font-size": 13.5, "font-weight": 800, fill: C.red, opacity: 0 }));
      var caveats = ["CIFAR-10: shallow SVDD/KDE win DEER,", "FROG, TRUCK (global structure)", "One-Class assumes clean training data", "SGD -> higher std devs across seeds", "add a bias later: silent collapse"];
      for (i = 0; i < caveats.length; i++) {
        a.push(TX(g, 510, 170 + i * 26, "✗  " + caveats[i], { "font-size": 13, fill: C.sub, opacity: 0 }));
      }
      a.push(TX(g, 480, 336, "3,100+ citations: the standard deep one-class baseline,", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 360, "and the diagnosis of collapse outlives any single objective", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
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
    TX(svg, 40, 54, "Deep One-Class Classification", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Ruff, Vandermeulen, Goernitz, Deecke, Siddiqui, Binder, Müller, Kloft · ICML 2018", { "font-size": 17, fill: C.sub });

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