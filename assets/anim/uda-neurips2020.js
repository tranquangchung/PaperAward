/* uda-neurips2020 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/uda-neurips2020.js"></script>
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

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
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

  /* ============ scene 1 - the problem: tiny labeled set, huge unlabeled pool ============ */
  step("Labels are expensive; unlabeled data is abundant. Classic consistency methods (Π-model, VAT, mean teacher) inject weak noise, so their targets are unreliable and their gains modest.",
    "Xie et al., NeurIPS 2020 · semi-supervised learning", function (g) {
      var a = [], arrow = arrowFn(a), i, j, x, y;
      TX(g, 480, 130, "A tiny labeled set vs an ocean of unlabeled data", { "font-size": 15.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      /* labeled pool */
      a.push(S("rect", { x: 70, y: 150, width: 230, height: 130, rx: 12, fill: C.line, "fill-opacity": 0.35, stroke: C.line, opacity: 0 }, g));
      TX(g, 185, 180, "Labeled pool", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 185, 234, "20", { "font-size": 42, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 185, 262, "IMDb reviews", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      /* unlabeled pool */
      a.push(S("rect", { x: 360, y: 150, width: 530, height: 130, rx: 12, fill: C.line, "fill-opacity": 0.35, stroke: C.line, opacity: 0 }, g));
      TX(g, 625, 180, "Unlabeled pool", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      for (i = 0; i < 12; i++) for (j = 0; j < 3; j++) {
        a.push(S("circle", { cx: 415 + i * 38, cy: 202 + j * 21, r: 4.5, fill: C.blue, "fill-opacity": 0.45, opacity: 0 }, g));
      }
      TX(g, 625, 268, "6,000,000 unlabeled reviews (Yelp) · 500k images (CIFAR/SVHN)", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      /* consistency row */
      a.push(S("rect", { x: 230, y: 316, width: 120, height: 54, rx: 10, fill: C.line, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g));
      TX(g, 290, 348, "unlabeled x", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      arrow(350, 343, 428, 343, C.teal, g);
      TX(g, 389, 330, "q", { "font-size": 14, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      a.push(S("rect", { x: 430, y: 316, width: 120, height: 54, rx: 10, fill: C.line, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g));
      TX(g, 490, 348, "augmented x̂", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      arrow(550, 343, 628, 343, C.teal, g);
      a.push(S("rect", { x: 630, y: 316, width: 160, height: 54, rx: 10, fill: C.line, "fill-opacity": 0.5, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g));
      TX(g, 710, 340, "M(θ): predict", { "font-size": 12.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 710, 358, "the SAME class", { "font-size": 12.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 404, "Consistency training: an augmentation must not change the label — so it becomes free supervision.", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 426, "Π-model / VAT / mean teacher: weak noise ⇒ noisy targets, modest gains", { "font-size": 12.5, "text-anchor": "middle", fill: C.red, opacity: 0 });
      a.push(S("rect", { x: 150, y: 444, width: 660, height: 30, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 464, "UDA: keep consistency — but fix what the teacher says and which augmentations count", { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 2 - method: the two-term objective (Fig 1) ============ */
  step("UDA's objective (Eq. 1): supervised cross-entropy on labeled data plus a consistency term — the EMA teacher's sharpened prediction on the original unlabeled example becomes the target for the augmented copy. One weight, λ = 1.",
    "Eq. 1 · supervised CE + masked consistency CE", function (g) {
      var a = [], arrow = arrowFn(a);
      /* final loss */
      a.push(S("rect", { x: 390, y: 108, width: 180, height: 42, rx: 10, fill: C.line, "fill-opacity": 0.6, stroke: C.line, opacity: 0 }, g));
      TX(g, 480, 134, "J(θ)  final loss", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      /* two branches */
      a.push(S("rect", { x: 140, y: 210, width: 220, height: 56, rx: 10, fill: C.orange, "fill-opacity": 0.08, stroke: C.orange, "stroke-opacity": 0.5, opacity: 0 }, g));
      TX(g, 250, 233, "Supervised CE", { "font-size": 14, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 250, 253, "−log pθ(f*(x₁)|x₁)", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      a.push(S("rect", { x: 560, y: 210, width: 240, height: 56, rx: 10, fill: C.teal, "fill-opacity": 0.08, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g));
      TX(g, 680, 233, "Unsupervised consistency CE", { "font-size": 13.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 680, 253, "CE( p̃θ(y|x₂) ‖ pθ(y|x̂) )", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      arrow(250, 210, 420, 152, C.dim, g);
      arrow(680, 210, 540, 152, C.dim, g);
      TX(g, 622, 178, "× λ = 1", { "font-size": 12.5, "fill": C.teal, opacity: 0 });
      /* labeled side */
      a.push(S("rect", { x: 110, y: 420, width: 150, height: 46, rx: 10, fill: C.line, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g));
      TX(g, 185, 448, "x₁  labeled", { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      a.push(S("rect", { x: 290, y: 420, width: 70, height: 46, rx: 10, fill: C.line, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g));
      TX(g, 325, 448, "y*", { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      arrow(185, 420, 225, 268, C.dim, g);
      arrow(325, 420, 285, 268, C.dim, g);
      /* unlabeled side */
      a.push(S("rect", { x: 545, y: 420, width: 150, height: 46, rx: 10, fill: C.line, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g));
      TX(g, 620, 448, "x₂  unlabeled", { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      a.push(S("rect", { x: 800, y: 420, width: 100, height: 46, rx: 10, fill: C.line, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g));
      TX(g, 850, 448, "x̂ ~ q", { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      /* teacher + student boxes */
      a.push(S("rect", { x: 520, y: 306, width: 200, height: 56, rx: 10, fill: C.purple, "fill-opacity": 0.08, stroke: C.purple, "stroke-opacity": 0.5, opacity: 0 }, g));
      TX(g, 620, 328, "M with θ̃  (EMA)", { "font-size": 13, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      TX(g, 620, 348, "sharpen τ = 0.4 · no grad", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      a.push(S("rect", { x: 780, y: 306, width: 140, height: 56, rx: 10, fill: C.blue, "fill-opacity": 0.08, stroke: C.blue, "stroke-opacity": 0.5, opacity: 0 }, g));
      TX(g, 850, 328, "M with θ", { "font-size": 13, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 850, 348, "(student)", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      arrow(620, 420, 615, 364, C.dim, g);
      arrow(850, 420, 850, 364, C.dim, g);
      arrow(600, 306, 645, 268, C.dim, g);
      arrow(820, 306, 745, 268, C.dim, g);
      TX(g, 900, 178, "q: RandAugment (vision) ·", { "font-size": 12, "text-anchor": "end", fill: C.sub, opacity: 0 });
      TX(g, 900, 196, "back-translation / TF-IDF (text)", { "font-size": 12, "text-anchor": "end", fill: C.sub, opacity: 0 });
      TX(g, 130, 178, "θ̃ refreshed from θ every step (decay 0.9999)", { "font-size": 12, "fill": C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 3 - augmentations (Fig 2) ============ */
  step("The augmentation is the supervision, so it must be strong AND label-preserving. Back-translation paraphrases text; RandAugment samples image ops uniformly from a large pool — no search needed.",
    "Fig. 2 · back-translation and RandAugment", function (g) {
      var a = [], arrow = arrowFn(a), i;
      TX(g, 70, 130, "Back-translation (text)", { "font-size": 14, fill: C.ink, opacity: 0 });
      a.push(S("rect", { x: 60, y: 142, width: 320, height: 64, rx: 10, fill: C.line, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g));
      TX(g, 220, 168, "\"Given the low budget and production", { "font-size": 12.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 220, 188, "limitations, this movie is very good.\"", { "font-size": 12.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      arrow(382, 174, 428, 158, C.teal, g);
      arrow(382, 174, 428, 208, C.teal, g);
      TX(g, 404, 120, "En→Fr→En", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      a.push(S("rect", { x: 430, y: 132, width: 470, height: 44, rx: 10, fill: C.line, "fill-opacity": 0.5, stroke: C.teal, "stroke-opacity": 0.4, opacity: 0 }, g));
      TX(g, 665, 152, "\"Due to the small dollar amount and production limitations", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 665, 169, "the ouest film is very beautiful.\"", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      a.push(S("rect", { x: 430, y: 186, width: 470, height: 44, rx: 10, fill: C.line, "fill-opacity": 0.5, stroke: C.teal, "stroke-opacity": 0.4, opacity: 0 }, g));
      TX(g, 665, 206, "\"There are few budget items and production limitations", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 665, 223, "to make this film a really good one.\"", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      /* RandAugment row */
      TX(g, 70, 272, "RandAugment (images): sample ops uniformly from a large pool — no search", { "font-size": 14, fill: C.ink, opacity: 0 });
      var names = ["x", "x̂₁  rotate", "x̂₂  solarize", "x̂₃  shear + crop"];
      for (i = 0; i < 4; i++) {
        a.push(S("rect", { x: 70 + i * 130, y: 290, width: 100, height: 92, rx: 10, fill: C.line, "fill-opacity": 0.45, stroke: i ? C.teal : C.line, "stroke-opacity": i ? 0.4 : 1, opacity: 0 }, g));
        TX(g, 120 + i * 130, 342, names[i], { "font-size": 12, "text-anchor": "middle", fill: i ? C.sub : C.ink, opacity: 0 });
      }
      arrow(596, 336, 640, 336, C.teal, g);
      TX(g, 660, 320, "label-preserving:", { "font-size": 13, fill: C.sub, opacity: 0 });
      TX(g, 660, 342, "a good augmentation never", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      TX(g, 660, 360, "changes the correct answer", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      a.push(S("rect", { x: 60, y: 420, width: 840, height: 34, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 442, "CIFAR-10 · 4k labels: crop&flip 10.94 → RandAugment 4.32   ·   Yelp-5 · 2.5k: none 50.80 → back-transl. 41.35", { "font-size": 12.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 4 - the three trust tricks: sharpening, masking, TSA+EMA ============ */
  step("Three ingredients make the unsupervised signal trustworthy: sharpen the teacher's softmax (τ = 0.4), mask examples where it is unsure (β), and anneal the supervised signal (TSA) while an EMA teacher stays stable.",
    "τ = 0.4 · β = 0.8 / 0.5 · TSA ηₜ · EMA 0.9999", function (g) {
      var a = [], i, x, h;
      /* panel 1: sharpening */
      a.push(S("rect", { x: 55, y: 115, width: 270, height: 290, rx: 12, fill: C.line, "fill-opacity": 0.3, stroke: C.line, opacity: 0 }, g));
      TX(g, 190, 142, "1 · Sharpening (τ = 0.4)", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      a.push(S("line", { x1: 85, y1: 340, x2: 295, y2: 340, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      var bars = [[100, 0.51, C.sub], [140, 0.49, C.grey], [200, 0.93, C.teal], [240, 0.07, C.grey]];
      for (i = 0; i < bars.length; i++) {
        x = bars[i][0]; h = bars[i][1] * 150;
        a.push(S("rect", { x: x, y: 340 - h, width: 30, height: h, rx: 3, fill: bars[i][2], opacity: 0 }, g));
      }
      TX(g, 135, 362, "τ = 1", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 235, 362, "τ = 0.4", { "font-size": 12, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 190, 390, "51 / 49 → 93 / 7: the teacher commits", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      /* panel 2: masking */
      a.push(S("rect", { x: 345, y: 115, width: 270, height: 290, rx: 12, fill: C.line, "fill-opacity": 0.3, stroke: C.line, opacity: 0 }, g));
      TX(g, 480, 142, "2 · Confidence masking", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      a.push(S("line", { x1: 375, y1: 300, x2: 585, y2: 300, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      TX(g, 375, 320, "0", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 480, 320, "0.5", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 585, 320, "1", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      a.push(S("line", { x1: 543, y1: 180, x2: 543, y2: 300, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0 }, g));
      TX(g, 543, 172, "β = 0.8", { "font-size": 12, "text-anchor": "middle", fill: C.red, opacity: 0 });
      a.push(S("circle", { cx: 570, cy: 272, r: 7, fill: C.teal, opacity: 0 }, g));
      TX(g, 566, 230, "0.93 ✓ kept", { "font-size": 11.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      a.push(S("circle", { cx: 483, cy: 272, r: 7, fill: C.red, opacity: 0 }, g));
      TX(g, 466, 254, "0.55 ✗ dropped", { "font-size": 11.5, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 480, 352, "teacher's max class probability", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 480, 390, "the student never imitates unsure targets", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      /* panel 3: TSA + EMA */
      a.push(S("rect", { x: 635, y: 115, width: 270, height: 290, rx: 12, fill: C.line, "fill-opacity": 0.3, stroke: C.line, opacity: 0 }, g));
      TX(g, 770, 142, "3 · TSA + EMA teacher", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      a.push(S("line", { x1: 665, y1: 330, x2: 875, y2: 330, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(S("line", { x1: 665, y1: 330, x2: 665, y2: 170, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      TX(g, 655, 178, "ηₜ", { "font-size": 11, "text-anchor": "end", fill: C.dim, opacity: 0 });
      TX(g, 770, 348, "t / T", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      a.push(S("polyline", { points: "665,328 717,320 770,300 822,262 875,175", fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g));
      a.push(S("polyline", { points: "665,328 770,249 875,175", fill: "none", stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0 }, g));
      TX(g, 800, 200, "exp (best)", { "font-size": 11.5, fill: C.teal, opacity: 0 });
      TX(g, 700, 226, "linear", { "font-size": 11.5, fill: C.blue, opacity: 0 });
      TX(g, 770, 372, "drop labeled x with p(y*|x) > ηₜ", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 770, 392, "Yelp-5: 50.81 → 41.35 with exp TSA", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      /* banner */
      a.push(S("rect", { x: 55, y: 428, width: 850, height: 32, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 449, "Stable teacher (EMA) + committed targets (τ) + filtered examples (β, ηₜ) = trustworthy pseudo-labels", { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 5 - theory: augmentation graph components (Fig 3) ============ */
  step("Why augmentation quality is everything: build a graph with an edge whenever q(x̂|x) > 0. Labels only spread within a connected component, so a weak augmentation strands data. Theorem 1: m = O(k/ε) labels guarantee error O(ε).",
    "Fig. 3 · Theorem 1 · components k govern label needs", function (g) {
      var a = [], i, c, r, x, y;
      var POS = [];
      for (r = 0; r < 3; r++) for (c = 0; c < 5; c++) POS.push([90 + c * 50, 175 + r * 50]);
      /* panel A: supervised only */
      a.push(S("rect", { x: 55, y: 115, width: 300, height: 250, rx: 12, fill: C.line, "fill-opacity": 0.3, stroke: C.line, opacity: 0 }, g));
      TX(g, 205, 142, "(a) Supervised learning", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      for (i = 0; i < 15; i++) {
        x = POS[i][0]; y = POS[i][1];
        var lit = (i === 0 || i === 1 || i === 12 || i === 14);
        a.push(S("circle", { cx: x, cy: y, r: 8, fill: i < 2 ? C.teal : (i > 11 ? C.red : "none"), "fill-opacity": lit ? 0.9 : 0, stroke: i < 2 ? C.teal : (i > 11 ? C.red : C.dim), "stroke-opacity": lit ? 1 : 0.55, opacity: 0 }, g));
      }
      TX(g, 205, 318, "4 of 15 nodes learnable", { "font-size": 12.5, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 205, 338, "(4/15 in Fig. 3a)", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      /* panel B: UDA + RandAugment */
      a.push(S("rect", { x: 385, y: 115, width: 300, height: 250, rx: 12, fill: C.line, "fill-opacity": 0.3, stroke: C.line, opacity: 0 }, g));
      TX(g, 535, 142, "(c) UDA + advanced augmentation", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var EDGES = [[0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [2, 3], [4, 5], [5, 6], [12, 9], [14, 11], [9, 10], [10, 11], [7, 8], [8, 10], [11, 13]];
      for (i = 0; i < EDGES.length; i++) {
        var p = POS[EDGES[i][0]], q2 = POS[EDGES[i][1]];
        var isRed = EDGES[i][0] > 6 || EDGES[i][1] > 6;
        a.push(S("line", { x1: p[0] + 330, y1: p[1], x2: q2[0] + 330, y2: q2[1], stroke: isRed ? C.red : C.teal, "stroke-width": 1.5, "stroke-opacity": 0.5, opacity: 0 }, g));
      }
      for (i = 0; i < 15; i++) {
        x = POS[i][0] + 330; y = POS[i][1];
        var prim = (i === 0 || i === 1 || i === 12 || i === 14);
        a.push(S("circle", { cx: x, cy: y, r: 8, fill: i < 7 ? C.teal : C.red, "fill-opacity": prim ? 0.9 : 0.28, stroke: i < 7 ? C.teal : C.red, opacity: 0 }, g));
      }
      TX(g, 535, 318, "labels propagate to all 15 nodes", { "font-size": 12.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 535, 338, "(15/15 in Fig. 3c)", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      /* theorem panel */
      a.push(S("rect", { x: 715, y: 115, width: 190, height: 250, rx: 12, fill: C.line, "fill-opacity": 0.3, stroke: C.line, opacity: 0 }, g));
      TX(g, 810, 145, "Theorem 1", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 810, 190, "Pr(A) = Σᵢ Pᵢ(1−Pᵢ)^m", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 810, 216, "m = O(k/ε)", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 810, 242, "⇒  Pr(A) = O(ε)", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 810, 286, "k = components of the", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 810, 304, "augmentation graph —", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 810, 322, "set by q's quality", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      /* banner */
      a.push(S("rect", { x: 55, y: 400, width: 850, height: 32, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 421, "Fewer components ⇒ fewer labels needed: stronger, more diverse augmentations merge the graph", { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 6 - headline results ============ */
  step("With a fraction of the labels, UDA matches or beats fully supervised baselines — on images, on text, and on ImageNet itself.",
    "Tables 3–5 · google-research/uda", function (g) {
      var a = [], i;
      var cards = [
        ["4.20%", C.teal, "IMDb error · 20 labels", "SOTA w/ 25k labels: 4.32%"],
        ["4.32%", C.blue, "CIFAR-10 error · 4k labels", "fully supervised 50k: 5.40%"],
        ["68.78%", C.orange, "ImageNet top-1 · 10% labels", "supervised baseline: 55.09%"],
        ["λ = 1", C.purple, "one weight everywhere", "τ 0.4 · β 0.8/0.5 · EMA 0.9999"]
      ];
      for (i = 0; i < 4; i++) {
        var x = 60 + i * 220;
        a.push(S("rect", { x: x, y: 140, width: 195, height: 118, rx: 12, fill: C.line, "fill-opacity": 0.5, opacity: 0 }, g));
        TX(g, x + 97, 192, cards[i][0], { "font-size": 32, "font-weight": 800, "text-anchor": "middle", fill: cards[i][1], opacity: 0 });
        TX(g, x + 97, 220, cards[i][2], { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, x + 97, 240, cards[i][3], { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      TX(g, 480, 306, "The unlabeled pool does the teaching — once the teacher can be trusted.", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      a.push(S("rect", { x: 150, y: 336, width: 660, height: 34, rx: 8, fill: C.teal, "fill-opacity": 0.12, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g));
      TX(g, 480, 358, "State-of-the-art semi-supervised learning on vision + text + ImageNet", { "font-size": 13.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 420, "Tables 1–5 · 10% ImageNet labels: 55.09 → 68.78 top-1 · Yelp-5 2.5k: 50.80 → 41.35", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Unsupervised Data Augmentation for Consistency Training", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Qizhe Xie, Zihang Dai, Eduard Hovy, Thang Luong, Quoc V. Le · Google Brain + CMU · NeurIPS 2020", { "font-size": 17, fill: C.sub });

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