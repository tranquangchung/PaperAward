/* Semi-Supervised Learning with Deep Generative Models (NIPS 2014)
 * — Kingma, Rezende, Mohamed & Welling.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/vae-semisup-nips2014.js"></script>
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
  /* ---------- shared scene helper ---------- */
  function box(g, x, y, w, h, label, color, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: color, opacity: 0.14,
      stroke: color, "stroke-width": 1.5 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, label, { "text-anchor": "middle", fill: color, "font-size": fs || 14 });
  }

  /* ================= Scene 1 — the problem ================= */
  step("MNIST has 50,000 training images but as few as 100 labels — can the unlabelled images do the teaching?",
    "50,000 images, 100 labels — the unlabelled majority still has structure to teach",
    function (gr) {
      var gG = S("g", {}, gr), gR = S("g", {}, gr), gB = S("g", {}, gr);
      panel(gG, 60, 110, 400, 260, { title: "MNIST training set" });
      var labs = [5, 14, 27, 33];
      for (var r = 0; r < 5; r++)
        for (var c = 0; c < 8; c++) {
          var i = r * 8 + c, lab = labs.indexOf(i) >= 0;
          S("rect", { x: 90 + c * 44, y: 152 + r * 36, width: 34, height: 28, rx: 3,
            fill: lab ? C.teal : C.line, opacity: lab ? 0.9 : 0.6 }, gG);
        }
      S("rect", { x: 95, y: 340, width: 14, height: 12, rx: 2, fill: C.teal, opacity: 0.9 }, gG);
      TX(gG, 116, 351, "labelled", { fill: C.dim, "font-size": 13 });
      S("rect", { x: 205, y: 340, width: 14, height: 12, rx: 2, fill: C.line, opacity: 0.6 }, gG);
      TX(gG, 226, 351, "unlabelled", { fill: C.dim, "font-size": 13 });
      panel(gR, 500, 110, 400, 120, { title: "the gap" });
      TX(gR, 700, 160, "50,000 unlabelled images", { "text-anchor": "middle", fill: C.ink, "font-size": 19 });
      TX(gR, 700, 182, "versus", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      TX(gR, 700, 210, "as few as 100 labels", { "text-anchor": "middle", fill: C.orange, "font-size": 19 });
      panel(gR, 500, 250, 400, 120, { title: "why it hurts" });
      TX(gR, 522, 288, "•  deep nets need many labels to fit", { fill: C.sub, "font-size": 14 });
      TX(gR, 522, 314, "•  labelling is slow and expensive", { fill: C.sub, "font-size": 14 });
      TX(gR, 522, 340, "•  unlabelled images are abundant", { fill: C.sub, "font-size": 14 });
      panel(gB, 60, 395, 840, 85, {});
      TX(gB, 480, 428, "This paper: treat the label y as just another latent variable", { "text-anchor": "middle", fill: C.ink, "font-size": 17, "font-weight": 700 });
      TX(gB, 480, 456, "of a deep generative model — unlabelled images train it too.", { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      return { update: function (t) {
        gG.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        gR.setAttribute("opacity", ease(clamp(t * 4 - 0.5, 0, 1)));
        gB.setAttribute("opacity", ease(clamp(t * 5 - 2, 0, 1)));
      } };
    });

  /* ================= Scene 2 — reparameterization ================= */
  step("Sampling z blocks gradients. Sample ε from N(0, I) instead and the whole path stays differentiable.",
    "move the noise outside the network:  z = μ(x) + σ(x) ⊙ ε",
    function (gr) {
      var gE = S("g", {}, gr), gL = S("g", {}, gr), gR = S("g", {}, gr), gB = S("g", {}, gr);
      eqLine(gE, 480, 148, [
        { t: "z  =  μ" }, { t: "φ", m: "sub" }, { t: "(x)  +  σ" }, { t: "φ", m: "sub" },
        { t: "(x)  ⊙  ε ,        ε  ∼  N(0, I)" }
      ], { "text-anchor": "middle", "font-size": 24, fill: C.ink });
      panel(gL, 60, 185, 390, 215, { title: "sample z directly — broken", tcolor: C.red });
      box(gL, 85, 250, 70, 40, "x", C.sub);
      var aL = sarr(gL, 160, 270, 205, 270, C.dim);
      box(gL, 210, 250, 110, 40, "q(z|x)", C.red);
      var aL2 = sarr(gL, 325, 270, 368, 270, C.red);
      box(gL, 372, 250, 55, 40, "z", C.red);
      TX(gL, 285, 235, "✗", { "text-anchor": "middle", fill: C.red, "font-size": 20, "font-weight": 700 });
      TX(gL, 255, 330, "the sampler holds no θ or φ —", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      TX(gL, 255, 352, "gradients stop at the draw.", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      panel(gR, 500, 185, 400, 215, { title: "sample ε instead — differentiable", tcolor: C.teal });
      box(gR, 518, 290, 52, 38, "x", C.sub);
      var a1 = sarr(gR, 572, 309, 606, 309, C.teal);
      box(gR, 610, 290, 92, 38, "encoder", C.teal);
      var a2 = sarr(gR, 704, 300, 748, 272, C.teal);
      var a3 = sarr(gR, 704, 318, 748, 344, C.teal);
      box(gR, 752, 252, 52, 34, "μ", C.blue);
      box(gR, 752, 330, 52, 34, "σ", C.blue);
      TX(gR, 668, 240, "ε ∼ N(0, I)", { "text-anchor": "middle", fill: C.orange, "font-size": 14 });
      var a4 = sarr(gR, 668, 252, 668, 284, C.orange);
      box(gR, 822, 290, 58, 38, "z", C.teal);
      var a5 = sarr(gR, 808, 270, 845, 290, C.teal);
      var a6 = sarr(gR, 808, 346, 845, 328, C.teal);
      TX(gR, 700, 385, "z = μ + σ ⊙ ε :  noise enters as plain arithmetic", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      panel(gB, 60, 420, 840, 60, {});
      TX(gB, 480, 448, "All randomness lives in ε, independent of the parameters — so ∂z/∂φ and ∂z/∂θ exist.", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      TX(gB, 480, 470, "One draw of ε per minibatch item keeps the ELBO estimator low-variance and trainable.", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      return { update: function (t) {
        gE.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        gL.setAttribute("opacity", ease(clamp(t * 4 - 0.5, 0, 1)));
        gR.setAttribute("opacity", ease(clamp(t * 5 - 1, 0, 1)));
        gB.setAttribute("opacity", ease(clamp(t * 6 - 3, 0, 1)));
        aL.grow(ease(clamp(t * 5 - 0.5, 0, 1)));
        aL2.grow(ease(clamp(t * 5 - 0.8, 0, 1)));
        a1.grow(ease(clamp(t * 6 - 1.5, 0, 1)));
        a2.grow(ease(clamp(t * 6 - 2, 0, 1)));
        a3.grow(ease(clamp(t * 6 - 2, 0, 1)));
        a4.grow(ease(clamp(t * 6 - 2.5, 0, 1)));
        a5.grow(ease(clamp(t * 6 - 3, 0, 1)));
        a6.grow(ease(clamp(t * 6 - 3, 0, 1)));
      } };
    });

  /* ================= Scene 3 — label as latent (M2) ================= */
  step("M2 makes the label a latent variable: q(y|x) is the classifier, and unlabelled images train it through the bound.",
    "the classifier q(y|x) is trained by the same bound that trains the decoder",
    function (gr) {
      var gL = S("g", {}, gr), gR = S("g", {}, gr), gE = S("g", {}, gr), gB = S("g", {}, gr);
      panel(gL, 60, 115, 400, 235, { title: "labelled image  (x, y)" });
      S("rect", { x: 90, y: 160, width: 64, height: 64, rx: 4, fill: C.line, opacity: 0.7 }, gL);
      TX(gL, 122, 202, "x", { "text-anchor": "middle", fill: C.ink, "font-size": 22, "font-weight": 700 });
      S("circle", { cx: 200, cy: 192, r: 22, fill: C.orange, opacity: 0.2, stroke: C.orange, "stroke-width": 1.5 }, gL);
      TX(gL, 200, 199, "y", { "text-anchor": "middle", fill: C.orange, "font-size": 20, "font-weight": 700 });
      var al = sarr(gL, 232, 192, 288, 192, C.orange);
      box(gL, 292, 170, 140, 44, "reconstruction  L(x, y)", C.orange, 13);
      TX(gL, 260, 262, "the known label feeds the decoder and", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      TX(gL, 260, 284, "the classifier — a supervised term.", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      panel(gR, 500, 115, 400, 235, { title: "unlabelled image  x" });
      var hs = [36, 62, 92, 48, 76, 42], xs = [532, 584, 636, 688, 740, 792];
      for (var i = 0; i < 6; i++) {
        S("rect", { x: xs[i], y: 300 - hs[i], width: 36, height: hs[i], rx: 3,
          fill: i === 2 ? C.teal : C.line, opacity: i === 2 ? 0.9 : 0.6 }, gR);
      }
      S("line", { x1: 522, y1: 300, x2: 842, y2: 300, stroke: C.dim, "stroke-width": 1.5 }, gR);
      TX(gR, 682, 180, "q(y | x) — the classifier itself", { "text-anchor": "middle", fill: C.teal, "font-size": 14 });
      TX(gR, 682, 344, "H(q) rewards honest uncertainty", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      eqLine(gE, 480, 400, [
        { t: "U(x)  =  Σ" }, { t: "y", m: "sub" }, { t: " q" }, { t: "φ", m: "sub" },
        { t: "(y|x) ( −L(x, y) )  +  H( q" }, { t: "φ", m: "sub" }, { t: "(y|x) )" }
      ], { "text-anchor": "middle", "font-size": 21, fill: C.ink });
      panel(gB, 60, 425, 840, 55, {});
      TX(gB, 480, 449, "Eq. 7 — a bound on the unlabelled marginal: every image contributes, labelled or not.", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      TX(gB, 480, 470, "The entropy term keeps q from collapsing onto a single class everywhere.", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      return { update: function (t) {
        gL.setAttribute("opacity", ease(clamp(t * 4 - 0.5, 0, 1)));
        gR.setAttribute("opacity", ease(clamp(t * 5 - 1, 0, 1)));
        gE.setAttribute("opacity", ease(clamp(t * 5 - 1.5, 0, 1)));
        gB.setAttribute("opacity", ease(clamp(t * 6 - 3, 0, 1)));
        al.grow(ease(clamp(t * 6 - 2, 0, 1)));
      } };
    });

  /* ================= Scene 4 — unified objective ================= */
  step("A single objective J with the classifier term added unifies generation and classification; α = 0.1·N in all experiments.",
    "one loss, two goals: generative modelling plus a supervised classification term",
    function (gr) {
      var gE = S("g", {}, gr), gP = S("g", {}, gr), gB = S("g", {}, gr);
      eqLine(gE, 480, 150, [
        { t: "J" }, { t: "α", m: "sub" }, { t: "  =  J  +  α · E" }, { t: "q(x,y)", m: "sub" },
        { t: "[ −log q" }, { t: "φ", m: "sub" }, { t: "(y|x) ] ,          α = 0.1 · N" }
      ], { "text-anchor": "middle", "font-size": 23, fill: C.ink });
      panel(gP, 150, 185, 660, 215, { title: "Algorithm 1 — inside one training loop" });
      TX(gP, 180, 232, "repeat for every minibatch:", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      TX(gP, 180, 262, "1.  Gibbs sweeps sample new  (x, y, z)  from the current joint model", { fill: C.sub, "font-size": 15 });
      TX(gP, 180, 290, "2.  stochastic-gradient step on the ELBO  J      (generative part)", { fill: C.sub, "font-size": 15 });
      TX(gP, 180, 318, "3.  stochastic-gradient step on  α · E[−log q(y|x)]   (classifier part)", { fill: C.sub, "font-size": 15 });
      S("line", { x1: 180, y1: 338, x2: 780, y2: 338, stroke: C.line }, gP);
      TX(gP, 180, 366, "RMSprop-variant:  learning rate 0.0003,  momentum 0.1", { fill: C.dim, "font-size": 14 });
      panel(gB, 60, 425, 840, 55, {});
      TX(gB, 480, 449, "Eq. 9 — α balances generative versus purely discriminative learning.", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      TX(gB, 480, 470, "Every parameter now learns from every data point, labelled or not.", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      return { update: function (t) {
        gE.setAttribute("opacity", ease(clamp(t * 4 - 0.5, 0, 1)));
        gP.setAttribute("opacity", ease(clamp(t * 5 - 1, 0, 1)));
        gB.setAttribute("opacity", ease(clamp(t * 6 - 3, 0, 1)));
      } };
    });

  /* ================= Scene 5 — stacking M1 + M2 ================= */
  step("Stacking M1 and M2 gives 50-dim embeddings where z2 captures style and z1 captures content.",
    "stack M1 on M2:  50-dim embeddings, style separated from content",
    function (gr) {
      var gE = S("g", {}, gr), gL = S("g", {}, gr), gR = S("g", {}, gr), gB = S("g", {}, gr);
      eqLine(gE, 480, 145, [
        { t: "p" }, { t: "θ", m: "sub" }, { t: "(x, y, z" }, { t: "1", m: "sub" }, { t: ", z" }, { t: "2", m: "sub" },
        { t: ")  =  p(y) · p(z" }, { t: "2", m: "sub" }, { t: ") · p" }, { t: "θ", m: "sub" },
        { t: "(z" }, { t: "1", m: "sub" }, { t: " | y, z" }, { t: "2", m: "sub" },
        { t: ") · p" }, { t: "θ", m: "sub" }, { t: "(x | z" }, { t: "1", m: "sub" }, { t: ")" }
      ], { "text-anchor": "middle", "font-size": 20, fill: C.ink });
      panel(gL, 60, 170, 420, 230, { title: "the stack as a DAG" });
      S("circle", { cx: 140, cy: 240, r: 26, fill: C.orange, opacity: 0.18, stroke: C.orange, "stroke-width": 1.5 }, gL);
      TX(gL, 140, 247, "y", { "text-anchor": "middle", fill: C.orange, "font-size": 18, "font-weight": 700 });
      S("circle", { cx: 140, cy: 340, r: 26, fill: C.blue, opacity: 0.18, stroke: C.blue, "stroke-width": 1.5 }, gL);
      TX(gL, 140, 347, "z2", { "text-anchor": "middle", fill: C.blue, "font-size": 16, "font-weight": 700 });
      TX(gL, 140, 385, "style", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      box(gL, 250, 270, 90, 44, "z1", C.teal, 17);
      TX(gL, 295, 335, "content · 50-dim", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      box(gL, 380, 270, 62, 44, "x", C.sub, 17);
      var d1 = sarr(gL, 166, 252, 262, 272, C.orange);
      var d2 = sarr(gL, 166, 328, 262, 308, C.blue);
      var d3 = sarr(gL, 342, 292, 376, 292, C.teal);
      panel(gR, 520, 170, 380, 230, { title: "what the embeddings learn" });
      var cl = [[590, 250, C.teal], [660, 300, C.orange], [730, 240, C.blue]];
      for (var k = 0; k < 3; k++) {
        for (var j = 0; j < 5; j++)
          S("circle", { cx: cl[k][0] + (j % 3) * 14 - 14 + (j > 2 ? 7 : 0), cy: cl[k][1] + Math.floor(j / 3) * 13 - 6 + ((j * 7) % 5) - 2,
            r: 4, fill: cl[k][2], opacity: 0.85 }, gR);
      }
      TX(gR, 655, 340, "z1: classes sit apart", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      S("line", { x1: 800, y1: 215, x2: 800, y2: 330, stroke: C.line }, gR);
      for (var m = 0; m < 7; m++)
        S("circle", { cx: 830 + m * 8, cy: 272 - m * 4 + ((m * 5) % 7) - 3, r: 4, fill: C.blue, opacity: 0.85 }, gR);
      TX(gR, 858, 348, "z2: one class,", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
      TX(gR, 858, 364, "many styles", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
      panel(gB, 60, 425, 840, 55, {});
      TX(gB, 480, 449, "M1: two hidden layers of 600 units · M2: one layer of 500 · latent z: 50 dimensions.", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      TX(gB, 480, 470, "Fix y and vary z2 and the same digit changes handwriting style — see Figure 1.", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      return { update: function (t) {
        gE.setAttribute("opacity", ease(clamp(t * 4 - 0.5, 0, 1)));
        gL.setAttribute("opacity", ease(clamp(t * 5 - 1, 0, 1)));
        gR.setAttribute("opacity", ease(clamp(t * 5 - 1.5, 0, 1)));
        gB.setAttribute("opacity", ease(clamp(t * 6 - 3, 0, 1)));
        d1.grow(ease(clamp(t * 6 - 2, 0, 1)));
        d2.grow(ease(clamp(t * 6 - 2.3, 0, 1)));
        d3.grow(ease(clamp(t * 6 - 2.6, 0, 1)));
      } };
    });

  /* ================= Scene 6 — headline results ================= */
  step("M1+M2 cuts MNIST error to 3.33% with 100 labels and beats TSVM by a wide margin on SVHN and NORB.",
    "M1+M2 wins everywhere: 3.33 / 2.40 / 0.96 on MNIST, 36.02 on SVHN",
    function (gr) {
      var gA = S("g", {}, gr), gB2 = S("g", {}, gr), gC = S("g", {}, gr), gD = S("g", {}, gr);
      function bars(g, x0, title, pairs, scale) {
        panel(g, x0, 115, 260, 285, { title: title });
        var base = 350;
        for (var i = 0; i < 2; i++) {
          var h = pairs[i][1] * scale;
          S("rect", { x: x0 + 42 + i * 106, y: base - h, width: 64, height: h, rx: 4,
            fill: i === 0 ? C.red : C.teal, opacity: i === 0 ? 0.55 : 0.9 }, g);
          TX(g, x0 + 74 + i * 106, base - h - 8, pairs[i][1], { "text-anchor": "middle", fill: i === 0 ? C.sub : C.teal, "font-size": 15, "font-weight": 700 });
          TX(g, x0 + 74 + i * 106, base + 22, pairs[i][0], { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
        }
        S("line", { x1: x0 + 20, y1: base, x2: x0 + 240, y2: base, stroke: C.dim, "stroke-width": 1.5 }, g);
      }
      bars(gA, 60, "MNIST error @ 100 labels", [["AtlasRBF", "8.10"], ["M1+M2", "3.33"]], 21);
      bars(gB2, 350, "MNIST error @ 1000 labels", [["AtlasRBF", "3.68"], ["M1+M2", "2.40"]], 21);
      bars(gC, 640, "SVHN error @ 1000 labels", [["TSVM", "66.55"], ["M1+M2", "36.02"]], 2.6);
      var chips = [["0.96% test error with all labels", 60], ["NORB: 18.79 vs TSVM 26.00", 350], ["z2 = style,  z1 = content", 640]];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: chips[i][1], y: 425, width: 260, height: 46, rx: 10, fill: C.teal, opacity: 0.10 }, gD);
        S("rect", { x: chips[i][1], y: 425, width: 260, height: 46, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.2 }, gD);
        TX(gD, chips[i][1] + 130, 453, chips[i][0], { "text-anchor": "middle", fill: C.teal, "font-size": 14, "font-weight": 700 });
      }
      return { update: function (t) {
        gA.setAttribute("opacity", ease(clamp(t * 4 - 0.5, 0, 1)));
        gB2.setAttribute("opacity", ease(clamp(t * 5 - 1, 0, 1)));
        gC.setAttribute("opacity", ease(clamp(t * 6 - 1.5, 0, 1)));
        gD.setAttribute("opacity", ease(clamp(t * 6 - 3, 0, 1)));
      } };
    });  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "Semi-Supervised Learning with Deep Generative Models", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Kingma, Rezende, Mohamed & Welling — NIPS 2014 — the label is just another latent variable of a generative model", { "font-size": 14, fill: C.sub });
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
