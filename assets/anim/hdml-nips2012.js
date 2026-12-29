/* Hamming Distance Metric Learning (NIPS 2012)
 * — Norouzi, Fleet & Salakhutdinov.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/hdml-nips2012.js"></script>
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
  /* ---------- scene 1: the problem ---------- */
  step("Billion-scale search cannot keep float vectors, but sign() has no gradient.",
    "§1 — exact sub-linear kNN in Hamming space needs codes learned from data.",
    function (gr) {
      var gL = S("g", {}, gr), gR = S("g", {}, gr), gA = S("g", {}, gr), gT = S("g", {}, gr);
      panel(gL, 50, 120, 380, 250, { title: "Billions of items" });
      for (var r = 0; r < 3; r++)
        for (var c = 0; c < 19; c++)
          S("rect", { x: 72 + c * 17, y: 175 + r * 24, width: 13, height: 13,
            fill: C.blue, opacity: 0.55 }, gL);
      TX(gL, 240, 290, "CIFAR-10: 6400-D BoW features", { "text-anchor": "middle" });
      TX(gL, 240, 318, "float ops on every stored item", { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      var a1 = arrow(gA, 445, 245, 70, C.orange);
      panel(gR, 530, 120, 380, 250, { title: "Binary codes" });
      var vals = [1, -1, 1, -1, -1, 1, -1, 1];
      for (var i = 0; i < 8; i++) {
        S("rect", { x: 556 + i * 41, y: 185, width: 35, height: 35, rx: 5,
          fill: vals[i] > 0 ? "#123b31" : "#1a2430",
          stroke: vals[i] > 0 ? C.teal : C.line, "stroke-width": 1.5 }, gR);
        TX(gR, 573 + i * 41, 209, vals[i] > 0 ? "+1" : "-1",
          { "text-anchor": "middle", fill: vals[i] > 0 ? C.teal : C.sub, "font-size": 15 });
      }
      TX(gR, 720, 258, "64-bit code", { "text-anchor": "middle" });
      TX(gR, 720, 286, "distance = count of differing bits", { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      TX(gR, 720, 312, "→ exact kNN, sub-linear", { "text-anchor": "middle", fill: C.teal, "font-size": 14 });
      TX(gT, 60, 414, "Floats: exact kNN must compare the query with every stored item.", { fill: C.sub });
      TX(gT, 60, 440, "Codes: Hamming kNN is exact and sub-linear.", { fill: C.sub });
      TX(gT, 60, 466, "But sign() is piecewise-constant — its loss has no gradient.", { fill: C.red });
      return { update: function (t) {
        gL.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        a1.grow(ease(clamp(t * 4 - 0.5, 0, 1)));
        gR.setAttribute("opacity", ease(clamp(t * 4 - 1, 0, 1)));
        gT.setAttribute("opacity", ease(clamp(t * 5 - 2, 0, 1)));
      } };
    });

  /* ---------- scene 2: hash families ---------- */
  step("Any differentiable f becomes a hash: quantize every output with sign().",
    "Eq. 1 — linear, cosine and two-layer families all fit one recipe.",
    function (gr) {
      var gE = S("g", {}, gr), gL = S("g", {}, gr), gR = S("g", {}, gr), gB = S("g", {}, gr);
      eqLine(gE, 480, 138, [
        { t: "b(" }, { t: "x", m: "sub" }, { t: "; w)  =  sign( f(" }, { t: "x", m: "sub" }, { t: "; w) )" }
      ], { "text-anchor": "middle", "font-size": 22, fill: C.ink });
      panel(gL, 70, 175, 380, 190, { title: "linear:   f(x) = Wx" });
      for (var i = 0; i < 3; i++)
        S("line", { x1: 95 + i * 90, y1: 340, x2: 235 + i * 90, y2: 225,
          stroke: C.blue, "stroke-width": 2 }, gL);
      S("rect", { x: 95, y: 225, width: 140, height: 115, fill: C.teal, opacity: 0.10 }, gL);
      S("rect", { x: 275, y: 225, width: 140, height: 115, fill: C.teal, opacity: 0.10 }, gL);
      TX(gL, 260, 355, "each bit flips on a learned hyperplane", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      panel(gR, 510, 175, 380, 190, { title: "two-layer:  tanh(W2 tanh(W1 x))" });
      S("path", { d: "M 535 320 Q585 210 635 300 T735 290 T835 250",
        fill: "none", stroke: C.orange, "stroke-width": 2.5 }, gR);
      S("path", { d: "M 535 265 Q600 330 665 250 T835 320",
        fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0.5 }, gR);
      TX(gR, 700, 355, "learned non-linear regions", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      TX(gB, 70, 412, "one image, three values:", { fill: C.sub });
      eqLine(gB, 285, 412, [
        { t: "f(x) = [ " + 0.9 + ", −" + 1.4 + ", " + 0.2 + ", … ]" }
      ], { "font-size": 16 });
      var a2 = sarr(gB, 520, 406, 565, 406, C.dim);
      eqLine(gB, 580, 412, [
        { t: "sign  →  b = [ 1, −1, 1, … ]" }
      ], { "font-size": 16, fill: C.teal });
      TX(gB, 70, 448, "Only requirement: f is differentiable in w, so its Jacobian exists.", { fill: C.dim, "font-size": 14 });
      return { update: function (t) {
        gE.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        gL.setAttribute("opacity", ease(clamp(t * 4 - 0.5, 0, 1)));
        gR.setAttribute("opacity", ease(clamp(t * 4 - 1.2, 0, 1)));
        gB.setAttribute("opacity", ease(clamp(t * 5 - 2, 0, 1)));
        a2.grow(ease(clamp(t * 6 - 3, 0, 1)));
      } };
    });

  /* ---------- scene 3: triplet vs pairwise ---------- */
  step("A triplet only says which pair is closer — one bit of margin, no threshold.",
    "Eq. 3 — once the positive code is one bit closer, the loss is exactly zero.",
    function (gr) {
      var gP = S("g", {}, gr), gT = S("g", {}, gr), gD = S("g", {}, gr);
      panel(gP, 60, 118, 400, 210, { title: "pairwise hinge (prior work)", tcolor: C.sub });
      eqLine(gP, 260, 192, [
        { t: "[  ‖h − g‖" }, { t: "H", m: "sub" }, { t: " − ρ + 1 ]" }
      ], { "text-anchor": "middle", "font-size": 19 });
      TX(gP, 85, 238, "one absolute threshold for every pair");
      TX(gP, 85, 266, "ρ must be cross-validated — slow");
      TX(gP, 85, 294, "graded similarity gets flattened", { fill: C.dim });
      panel(gT, 500, 118, 400, 210, { title: "triplet loss (this paper)", tcolor: C.teal });
      eqLine(gT, 700, 192, [
        { t: "[  ‖h − h" }, { t: "+", m: "sup" }, { t: "‖" }, { t: "H", m: "sub" },
        { t: " − ‖h − h" }, { t: "−", m: "sup" }, { t: "‖" }, { t: "H", m: "sub" }, { t: " + 1 ]" }
      ], { "text-anchor": "middle", "font-size": 19 });
      TX(gT, 525, 238, "only relative order: which pair is closer");
      TX(gT, 525, 266, "no threshold — nothing to tune");
      TX(gT, 525, 294, "one-bit margin: loss = 0 once positive wins", { fill: C.dim });
      TX(gD, 60, 368, "triplet from MNIST labels:", { fill: C.sub });
      var base = [1, -1, 1, 1, -1, -1, 1, -1];
      function row(g, y, flip, col) {
        for (var i = 0; i < 8; i++) {
          var v = flip.indexOf(i) >= 0 ? -base[i] : base[i];
          S("rect", { x: 330 + i * 34, y: y, width: 28, height: 26, rx: 4,
            fill: "#1a2430", stroke: flip.indexOf(i) >= 0 ? col : C.line, "stroke-width": 1.5 }, g);
          TX(g, 344 + i * 34, y + 18, v > 0 ? "1" : "−",
            { "text-anchor": "middle", fill: flip.indexOf(i) >= 0 ? col : C.sub, "font-size": 13 });
        }
      }
      row(gD, 384, [], C.line);
      row(gD, 420, [1, 4, 7], C.red);
      row(gD, 456, [2, 6], C.orange);
      TX(gD, 620, 402, "anchor", { fill: C.dim, "font-size": 14 });
      TX(gD, 620, 438, "positive: 3 bits apart", { fill: C.red, "font-size": 14 });
      TX(gD, 620, 474, "negative: 2 bits apart → violated", { fill: C.orange, "font-size": 14 });
      return { update: function (t) {
        gP.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        gT.setAttribute("opacity", ease(clamp(t * 4 - 0.8, 0, 1)));
        gD.setAttribute("opacity", ease(clamp(t * 5 - 1.6, 0, 1)));
      } };
    });

  /* ---------- scene 4: upper bound + fast inference ---------- */
  step("Replace codes with adversarial stand-ins: a smooth bound, polynomial inference.",
    "Eqs. 5–10 — d takes 2q+1 integer values; a knapsack DP solves inference.",
    function (gr) {
      var gE = S("g", {}, gr), gM = S("g", {}, gr), gB = S("g", {}, gr);
      eqLine(gE, 480, 142, [
        { t: "sign( f )  =  argmax" }, { t: "h", m: "" }, { t: "T", m: "sup" },
        { t: " f      over  h ∈ {−1, +1}" }, { t: "q", m: "sup" }
      ], { "text-anchor": "middle", "font-size": 20 });
      TX(gE, 480, 174, "quantization is a linear maximization (Eq. 5) — swap codes for maximizers",
        { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      panel(gM, 60, 205, 400, 130, { title: "bound (Eq. 6)" });
      TX(gM, 85, 262, "true loss at hashed codes  ≤");
      TX(gM, 85, 290, "max over adversarial codes (g, g⁺, g⁻)");
      TX(gM, 85, 318, "of loss + score — smooth in w", { fill: C.dim });
      panel(gM, 500, 205, 400, 130, { title: "loss-augmented inference (Eq. 7)" });
      TX(gM, 525, 262, "find codes maximizing loss + score");
      eqLine(gM, 525, 292, [
        { t: "naive search: 2" }, { t: "3q", m: "sup" }, { t: " code triples" }
      ], { "font-size": 15, fill: C.red });
      TX(gM, 525, 318, "but only d matters — it is an integer", { fill: C.dim });
      TX(gB, 60, 372, "exact inference stays cheap:", { fill: C.sub });
      S("line", { x1: 60, y1: 455, x2: 900, y2: 455, stroke: C.line }, gB);
      var b1 = S("rect", { x: 150, y: 455, width: 90, height: 0, fill: C.red, opacity: 0.75 }, gB);
      var b2 = S("rect", { x: 620, y: 455, width: 90, height: 0, fill: C.teal, opacity: 0.85 }, gB);
      eqLine(gB, 105, 482, [
        { t: "2" }, { t: "3q", m: "sup" }, { t: " triples" }
      ], { "font-size": 15, fill: C.red });
      eqLine(gB, 520, 482, [
        { t: "2q+1 targets — DP over bits: O(q" }, { t: "2", m: "sup" }, { t: ")" }
      ], { "font-size": 15, fill: C.teal });
      return { update: function (t) {
        gE.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        gM.setAttribute("opacity", ease(clamp(t * 4 - 0.8, 0, 1)));
        var e = ease(clamp(t * 5 - 2, 0, 1));
        gB.setAttribute("opacity", e > 0 ? 1 : 0);
        b1.setAttribute("height", 66 * e);
        b1.setAttribute("y", 455 - 66 * e);
        b2.setAttribute("height", 14 * e);
        b2.setAttribute("y", 455 - 14 * e);
      } };
    });

  /* ---------- scene 5: the training loop ---------- */
  step("Perceptron-like: push pre-quantization values away from adversarial codes.",
    "Sec. 3.3 — batches of 100 triplets, hard negatives, bold-driver learning rate.",
    function (gr) {
      var gF = S("g", {}, gr), gL = S("g", {}, gr), gC = S("g", {}, gr);
      panel(gF, 40, 140, 180, 92, { title: "mini-batch" });
      TX(gF, 130, 205, "100 triplets", { "text-anchor": "middle" });
      var a1 = arrow(gF, 226, 186, 44, C.dim);
      panel(gF, 278, 140, 180, 92, { title: "hash" });
      TX(gF, 368, 205, "h = sign( f )", { "text-anchor": "middle" });
      var a2 = arrow(gF, 464, 186, 44, C.dim);
      panel(gF, 516, 140, 190, 92, { title: "inference (DP)" });
      TX(gF, 611, 205, "worst codes ĥ, ĝ", { "text-anchor": "middle" });
      var a3 = arrow(gF, 712, 186, 44, C.dim);
      panel(gF, 764, 140, 166, 92, { title: "update" });
      eqLine(gF, 847, 205, [
        { t: "w + η ∂f/∂w (ĥ − ĝ)" }
      ], { "text-anchor": "middle", "font-size": 14 });
      S("path", { d: "M" + 847 + " 240 L" + 847 + " 276 L" + 130 + " 276 L" + 130 + " 244",
        fill: "none", stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "5 4" }, gF);
      panel(gC, 50, 320, 270, 120, { title: "hard negatives" });
      TX(gC, 70, 378, "closest wrong-class item", { "font-size": 14 });
      TX(gC, 70, 404, "replaces an easy negative", { fill: C.dim, "font-size": 14 });
      panel(gC, 345, 320, 270, 120, { title: "mean-zero penalty" });
      TX(gC, 365, 378, "keeps every bit balanced so", { "font-size": 14 });
      TX(gC, 365, 404, "codes don't collapse to all +1", { fill: C.dim, "font-size": 14 });
      panel(gC, 640, 320, 270, 120, { title: "bold driver" });
      TX(gC, 660, 378, "+5% every 25 epochs, else halve;", { "font-size": 14 });
      TX(gC, 660, 404, "momentum 0.9", { fill: C.dim, "font-size": 14 });
      return { update: function (t) {
        gF.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        a1.grow(ease(clamp(t * 4 - 0.5, 0, 1)));
        a2.grow(ease(clamp(t * 4 - 1, 0, 1)));
        a3.grow(ease(clamp(t * 4 - 1.5, 0, 1)));
        gC.setAttribute("opacity", ease(clamp(t * 5 - 2, 0, 1)));
      } };
    });

  /* ---------- scene 6: headline ---------- */
  step("Headline: tiny binary codes + kNN beat SVMs — trained in hours on one GPU.",
    "Tables 1–2 — net + triplet + AH wins on both datasets.",
    function (gr) {
      var g1 = S("g", {}, gr), g2 = S("g", {}, gr), g3 = S("g", {}, gr), gT = S("g", {}, gr);
      panel(g1, 60, 125, 270, 205, { title: "MNIST kNN error" });
      TX(g1, 195, 215, "1.20%", { "text-anchor": "middle", "font-size": 40, "font-weight": 800, fill: C.teal });
      TX(g1, 195, 252, "net + triplet, 128-bit codes", { "text-anchor": "middle", fill: C.sub });
      TX(g1, 195, 282, "RBF-SVM 1.4% · plain nets 1.6%", { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      panel(g2, 345, 125, 270, 205, { title: "CIFAR-10 accuracy" });
      TX(g2, 480, 215, "78.0%", { "text-anchor": "middle", "font-size": 40, "font-weight": 800, fill: C.teal });
      TX(g2, 480, 252, "kNN on codes, BoW features", { "text-anchor": "middle", fill: C.sub });
      TX(g2, 480, 282, "Euclidean 3NN: 59.3%", { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      panel(g3, 630, 125, 270, 205, { title: "training cost" });
      TX(g3, 765, 215, "< 4 h", { "text-anchor": "middle", "font-size": 40, "font-weight": 800, fill: C.orange });
      TX(g3, 765, 252, "GPU time, most runs", { "text-anchor": "middle", fill: C.sub });
      TX(g3, 765, 282, "long codes: 8 and 16 h", { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      TX(gT, 480, 380, "a 30-NN vote on 64-bit codes beats a tuned SVM — the hash IS the classifier.",
        { "text-anchor": "middle", fill: C.ink, "font-size": 18 });
      TX(gT, 480, 416, "retrieval mistakes (Fig. 2) shrink too: Hamming vs Euclidean on the same features.",
        { "text-anchor": "middle", fill: C.dim, "font-size": 15 });
      return { update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        g2.setAttribute("opacity", ease(clamp(t * 4 - 0.8, 0, 1)));
        g3.setAttribute("opacity", ease(clamp(t * 4 - 1.6, 0, 1)));
        gT.setAttribute("opacity", ease(clamp(t * 5 - 2.4, 0, 1)));
      } };
    });  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "Hamming Distance Metric Learning", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Norouzi, Fleet & Salakhutdinov — NIPS 2012 — triplet rankings + a smooth bound train any differentiable hash", { "font-size": 14, fill: C.sub });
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
