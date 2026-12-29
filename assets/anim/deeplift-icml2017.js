/* DeepLIFT: Learning Important Features Through Propagating Activation
 * Differences (ICML 2017) — Shrikumar, Greenside & Kundaje.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/fixedpoint16-icml2015.js.
 * Usage: <script src="assets/anim/deeplift-icml2017.js"></script>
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
  /* ---------- S1: when gradients betray us ---------- */
  step("When gradients betray us",
    "A gradient is one point's slope: it goes blind in saturation and jumps across a biased threshold.",
    function (gr) {
      /* left: saturated sigmoid (Fig. 1 story) */
      var pL = panel(gr, 40, 110, 420, 280, { title: "Saturation: signal, zero slope", tcolor: C.red });
      S("line", { x1: 80, y1: 330, x2: 430, y2: 330, stroke: C.dim, "stroke-width": 1.5 }, pL);
      S("line", { x1: 80, y1: 330, x2: 80, y2: 170, stroke: C.dim, "stroke-width": 1.5 }, pL);
      S("path", { d: "M 90 322 C 160 318 195 308 225 285 C 248 267 248 243 272 224 C 305 197 360 190 425 188",
        fill: "none", stroke: C.blue, "stroke-width": 3 }, pL);
      var dotL = S("circle", { cx: 372, cy: 190, r: 6, fill: C.red, opacity: 0 }, pL);
      var labL = TX(pL, 268, 170, "flat here: ∂y/∂h = 0", { "font-size": 14, fill: C.red, opacity: 0 });
      var noteL = TX(pL, 92, 362, "…but the unit still carries signal —", { "font-size": 14, fill: C.sub, opacity: 0 });
      var noteL2 = TX(pL, 92, 382, "gradient-based scores see nothing", { "font-size": 14, fill: C.sub, opacity: 0 });
      /* right: ReLU with bias −10 (Fig. 2 story) */
      var pR = panel(gr, 500, 110, 420, 280, { title: "Threshold jump: bias −10", tcolor: C.orange });
      S("line", { x1: 540, y1: 330, x2: 890, y2: 330, stroke: C.dim, "stroke-width": 1.5 }, pR);
      S("line", { x1: 540, y1: 330, x2: 540, y2: 170, stroke: C.dim, "stroke-width": 1.5 }, pR);
      S("path", { d: "M 550 330 L 680 330 L 870 180", fill: "none", stroke: C.blue, "stroke-width": 3 }, pR);
      S("line", { x1: 680, y1: 330, x2: 680, y2: 338, stroke: C.red, "stroke-width": 2 }, pR);
      var kink = TX(pR, 680, 356, "x = 10", { "font-size": 13, "text-anchor": "middle", fill: C.red, opacity: 0 });
      var jL1 = TX(pR, 556, 205, "at x = 10+ε:", { "font-size": 14, fill: C.red, opacity: 0 });
      var jL2 = TX(pR, 556, 225, "score jumps — 10+ε to x,", { "font-size": 14, fill: C.red, opacity: 0 });
      var jL3 = TX(pR, 556, 245, "−10 to the bias term", { "font-size": 14, fill: C.red, opacity: 0 });
      var jL4 = TX(pR, 556, 275, "DeepLIFT rises smoothly instead", { "font-size": 14, fill: C.teal, opacity: 0 });
      /* bottom strip */
      var pQ = panel(gr, 40, 410, 880, 62, { stroke: C.teal });
      var qT = TX(pQ, 480, 448, "A slope is a point property; a difference sees the whole rise — continuous through both traps.",
        { "font-size": 16, "text-anchor": "middle", fill: C.ink });
      return {
        update: function (t) {
          pL.setAttribute("opacity", ease(t / 0.15));
          dotL.setAttribute("opacity", ease((t - 0.1) / 0.08));
          labL.setAttribute("opacity", ease((t - 0.14) / 0.08));
          noteL.setAttribute("opacity", ease((t - 0.2) / 0.08));
          noteL2.setAttribute("opacity", ease((t - 0.23) / 0.08));
          pR.setAttribute("opacity", ease((t - 0.3) / 0.15));
          kink.setAttribute("opacity", ease((t - 0.4) / 0.08));
          jL1.setAttribute("opacity", ease((t - 0.44) / 0.08));
          jL2.setAttribute("opacity", ease((t - 0.47) / 0.08));
          jL3.setAttribute("opacity", ease((t - 0.5) / 0.08));
          jL4.setAttribute("opacity", ease((t - 0.56) / 0.08));
          pQ.setAttribute("opacity", ease((t - 0.68) / 0.15));
          qT.setAttribute("opacity", ease((t - 0.72) / 0.15));
        }
      };
    });

  /* ---------- S2: differences from a reference ---------- */
  step("Score the difference, not the slope",
    "Pick a reference input, propagate it, and split the output's change Δy among the inputs.",
    function (gr) {
      function node(g, cx, cy, lab, color, sub) {
        var n = S("g", { opacity: 0 }, g);
        S("circle", { cx: cx, cy: cy, r: 26, fill: "#141b23", stroke: color, "stroke-width": 2 }, n);
        TX(n, cx, cy + 6, lab, { "font-size": 18, "text-anchor": "middle", fill: C.ink, "font-style": "italic" });
        if (sub) TX(n, cx, cy + 46, sub, { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        return n;
      }
      /* reference row (gray) */
      var rLab = TX(gr, 100, 140, "reference pass", { "font-size": 15, fill: C.sub, opacity: 0 });
      var n0 = node(gr, 160, 185, "x₀", C.dim);
      var n1 = node(gr, 400, 185, "h₀", C.dim);
      var n2 = node(gr, 640, 185, "y₀", C.dim);
      var a0 = sarr(gr, 188, 185, 370, 185, C.dim, 2.5);
      var a1 = sarr(gr, 428, 185, 610, 185, C.dim, 2.5);
      var eq4 = eqLine(gr, 700, 192, [{ t: "y₀ = f(x₀)" }], { fill: C.sub });
      eq4.setAttribute("opacity", 0);
      /* actual row (teal) */
      var aLab = TX(gr, 100, 300, "actual pass", { "font-size": 15, fill: C.teal, opacity: 0 });
      var m0 = node(gr, 160, 345, "x", C.teal);
      var m1 = node(gr, 400, 345, "h", C.teal);
      var m2 = node(gr, 640, 345, "y", C.teal);
      var b0 = sarr(gr, 188, 345, 370, 345, C.teal, 2.5);
      var b1 = sarr(gr, 428, 345, 610, 345, C.teal, 2.5);
      var d0 = TX(gr, 279, 385, "Δx", { "font-size": 15, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      var d1 = TX(gr, 519, 385, "Δh", { "font-size": 15, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      var d2 = TX(gr, 700, 330, "Δy", { "font-size": 15, fill: C.orange, opacity: 0 });
      var eqd = eqLine(gr, 700, 362, [{ t: "Δy = y − y₀" }], { fill: C.teal });
      eqd.setAttribute("opacity", 0);
      var eqs = eqLine(gr, 700, 396, [{ t: "Σ C" }, { t: "ΔxΔy", m: "sub" }, { t: " = Δy" }], { fill: C.ink });
      eqs.setAttribute("opacity", 0);
      /* bottom strip */
      var pQ = panel(gr, 40, 425, 880, 62, { stroke: C.orange });
      var q1 = TX(pQ, 480, 450, "Summation-to-delta: every input's piece is computed as if it alone changed — the pieces sum exactly to Δy.",
        { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      var q2 = TX(pQ, 480, 474, "Reference matters: MNIST → all zeros (the background); DNA → expected ACGT frequencies.",
        { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      return {
        update: function (t) {
          rLab.setAttribute("opacity", ease((t - 0.02) / 0.08));
          n0.setAttribute("opacity", ease((t - 0.05) / 0.08));
          n1.setAttribute("opacity", ease((t - 0.1) / 0.08));
          n2.setAttribute("opacity", ease((t - 0.15) / 0.08));
          a0.grow(ease((t - 0.12) / 0.1));
          a1.grow(ease((t - 0.16) / 0.1));
          eq4.setAttribute("opacity", ease((t - 0.24) / 0.08));
          aLab.setAttribute("opacity", ease((t - 0.32) / 0.08));
          m0.setAttribute("opacity", ease((t - 0.35) / 0.08));
          m1.setAttribute("opacity", ease((t - 0.4) / 0.08));
          m2.setAttribute("opacity", ease((t - 0.45) / 0.08));
          b0.grow(ease((t - 0.42) / 0.1));
          b1.grow(ease((t - 0.46) / 0.1));
          d0.setAttribute("opacity", ease((t - 0.52) / 0.08));
          d1.setAttribute("opacity", ease((t - 0.55) / 0.08));
          d2.setAttribute("opacity", ease((t - 0.58) / 0.08));
          eqd.setAttribute("opacity", ease((t - 0.62) / 0.08));
          eqs.setAttribute("opacity", ease((t - 0.68) / 0.08));
          pQ.setAttribute("opacity", ease((t - 0.78) / 0.14));
          q1.setAttribute("opacity", ease((t - 0.82) / 0.1));
          q2.setAttribute("opacity", ease((t - 0.86) / 0.1));
        }
      };
    });

  /* ---------- S3: multipliers — rise over run ---------- */
  step("Multipliers: rise over run",
    "Each edge gets a multiplier — contribution per unit of input change — and they compose by a chain rule.",
    function (gr) {
      function node(cx, cy, lab, color) {
        var n = S("g", { opacity: 0 }, gr);
        S("circle", { cx: cx, cy: cy, r: 26, fill: "#141b23", stroke: color, "stroke-width": 2 }, n);
        TX(n, cx, cy + 6, lab, { "font-size": 18, "text-anchor": "middle", fill: C.ink, "font-style": "italic" });
        return n;
      }
      var nx = node(200, 180, "x", C.sub);
      var nh = node(480, 180, "h", C.sub);
      var ny = node(760, 180, "y", C.sub);
      var e1 = sarr(gr, 228, 180, 450, 180, C.teal, 2.5);
      var e2 = sarr(gr, 508, 180, 730, 180, C.teal, 2.5);
      var m1t = eqLine(gr, 290, 152, [{ t: "m" }, { t: "ΔxΔh", m: "sub" }], { fill: C.orange });
      m1t.setAttribute("opacity", 0);
      var m2t = eqLine(gr, 570, 152, [{ t: "m" }, { t: "ΔhΔy", m: "sub" }], { fill: C.orange });
      m2t.setAttribute("opacity", 0);
      var eq2 = eqLine(gr, 190, 262,
        [{ t: "m" }, { t: "ΔxΔt", m: "sub" }, { t: " = C" }, { t: "ΔxΔt", m: "sub" }, { t: " / Δx" }],
        { "font-size": 21 });
      eq2.setAttribute("opacity", 0);
      var note2 = TX(gr, 470, 262, "— the chain rule for multipliers, computed by backprop", { "font-size": 14, fill: C.sub });
      note2.setAttribute("opacity", 0);
      /* example panel */
      var pE = panel(gr, 40, 300, 880, 168, { title: "Rescale rescues a dead gradient", tcolor: C.teal });
      var ex1 = eqLine(pE, 80, 372,
        [{ t: "saturated layer, i" }, { t: "1", m: "sub" }, { t: " + i" }, { t: "2", m: "sub" },
         { t: " > 1:   Δh = −1,   Δy = 1" }], { "font-size": 19 });
      ex1.setAttribute("opacity", 0);
      var ex2 = eqLine(pE, 80, 416, [{ t: "m = Δy / Δh = −1" }], { "font-size": 19, fill: C.teal });
      ex2.setAttribute("opacity", 0);
      var ex3 = TX(pE, 400, 416, "while ∂y/∂h = 0 — information flows anyway", { "font-size": 16, fill: C.red });
      ex3.setAttribute("opacity", 0);
      var ex4 = TX(pE, 80, 448, "Finite differences carry importance through zero-gradient regions.", { "font-size": 14, fill: C.sub });
      ex4.setAttribute("opacity", 0);
      return {
        update: function (t) {
          nx.setAttribute("opacity", ease((t - 0.04) / 0.08));
          nh.setAttribute("opacity", ease((t - 0.1) / 0.08));
          ny.setAttribute("opacity", ease((t - 0.16) / 0.08));
          e1.grow(ease((t - 0.12) / 0.1));
          e2.grow(ease((t - 0.18) / 0.1));
          m1t.setAttribute("opacity", ease((t - 0.22) / 0.08));
          m2t.setAttribute("opacity", ease((t - 0.26) / 0.08));
          eq2.setAttribute("opacity", ease((t - 0.34) / 0.1));
          note2.setAttribute("opacity", ease((t - 0.4) / 0.08));
          pE.setAttribute("opacity", ease((t - 0.5) / 0.12));
          ex1.setAttribute("opacity", ease((t - 0.56) / 0.08));
          ex2.setAttribute("opacity", ease((t - 0.64) / 0.08));
          ex3.setAttribute("opacity", ease((t - 0.72) / 0.08));
          ex4.setAttribute("opacity", ease((t - 0.8) / 0.08));
        }
      };
    });

  /* ---------- S4: the three rules ---------- */
  step("Three rules to fit any layer",
    "Linear for linear units, Rescale for single-input nonlinearity, RevealCancel when ± terms cancel.",
    function (gr) {
      /* panel 1: Linear */
      var pA = panel(gr, 40, 110, 280, 300, { title: "Linear", tcolor: C.blue });
      var lA1 = eqLine(pA, 64, 180, [{ t: "y = b + Σ w" }, { t: "i", m: "sub" }, { t: "x" }, { t: "i", m: "sub" }], { "font-size": 18 });
      var lA2 = TX(pA, 64, 225, "multiplier = wᵢ", { "font-size": 15, fill: C.ink });
      var lA3 = TX(pA, 64, 270, "Δxᵢ = 0 but ± parts", { "font-size": 14, fill: C.sub });
      var lA4 = TX(pA, 64, 292, "nonzero? → split 0.5·wᵢ", { "font-size": 14, fill: C.sub });
      var lA5 = TX(pA, 64, 340, "handles ReLU, tanh…", { "font-size": 14, fill: C.dim });
      /* panel 2: Rescale */
      var pB = panel(gr, 340, 110, 280, 300, { title: "Rescale", tcolor: C.teal });
      var lB1 = eqLine(pB, 364, 180, [{ t: "m = Δy / Δx" }], { "font-size": 18 });
      var lB2 = TX(pB, 364, 225, "single-input nonlinearity", { "font-size": 14, fill: C.sub });
      var lB3 = TX(pB, 364, 270, "fixes saturation", { "font-size": 14, fill: C.sub });
      var lB4 = TX(pB, 364, 292, "fixes threshold jumps", { "font-size": 14, fill: C.sub });
      var lB5 = TX(pB, 364, 340, "→ ∂y/∂x as Δ→0", { "font-size": 14, fill: C.dim });
      /* panel 3: RevealCancel with min network */
      var pC = panel(gr, 640, 110, 280, 300, { title: "RevealCancel", tcolor: C.orange });
      var iA = S("g", { opacity: 0 }, pC);
      S("circle", { cx: 700, cy: 185, r: 20, fill: "#141b23", stroke: C.sub, "stroke-width": 2 }, iA);
      TX(iA, 700, 191, "i₁", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      S("circle", { cx: 700, cy: 255, r: 20, fill: "#141b23", stroke: C.sub, "stroke-width": 2 }, iA);
      TX(iA, 700, 261, "i₂", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      var iB = S("g", { opacity: 0 }, pC);
      S("circle", { cx: 830, cy: 220, r: 22, fill: "#141b23", stroke: C.orange, "stroke-width": 2 }, iB);
      TX(iB, 830, 226, "min", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
      var wA = sarr(pC, 722, 192, 808, 214, C.orange, 2.5);
      var wB = sarr(pC, 722, 248, 808, 226, C.orange, 2.5);
      var lC1 = TX(pC, 664, 300, "both references 0;", { "font-size": 14, fill: C.sub });
      var lC2 = TX(pC, 664, 322, "Rescale favours only the", { "font-size": 14, fill: C.sub });
      var lC3 = TX(pC, 664, 344, "smaller input — RevealCancel", { "font-size": 14, fill: C.sub });
      var lC4 = eqLine(pC, 664, 380, [{ t: "0.5·min(i₁, i₂) each" }], { "font-size": 15, fill: C.teal });
      lC4.setAttribute("opacity", 0);
      /* bottom strip */
      var pQ = panel(gr, 40, 430, 880, 52, { stroke: C.line });
      var qT = TX(pQ, 480, 462, "Rules mix per layer — the paper's best MNIST scores pair RevealCancel with Rescale.",
        { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      return {
        update: function (t) {
          pA.setAttribute("opacity", ease(t / 0.14));
          pB.setAttribute("opacity", ease((t - 0.24) / 0.14));
          pC.setAttribute("opacity", ease((t - 0.48) / 0.14));
          iA.setAttribute("opacity", ease((t - 0.56) / 0.08));
          iB.setAttribute("opacity", ease((t - 0.6) / 0.08));
          wA.grow(ease((t - 0.64) / 0.08));
          wB.grow(ease((t - 0.68) / 0.08));
          lC4.setAttribute("opacity", ease((t - 0.74) / 0.08));
          pQ.setAttribute("opacity", ease((t - 0.84) / 0.12));
        }
      };
    });

  /* ---------- S5: two benchmarks ---------- */
  step("Verdict: MNIST pixels & DNA motifs",
    "Erasure on MNIST and TAL1 motif discovery on DNA — DeepLIFT-RevealCancel comes out ahead on both.",
    function (gr) {
      /* left: MNIST */
      var pL = panel(gr, 40, 110, 420, 310, { title: "MNIST — pixel erasure", tcolor: C.blue });
      var t1 = TX(pL, 62, 170, "CNN hits 99.2% test accuracy", { "font-size": 15, fill: C.ink });
      var t2 = TX(pL, 62, 200, "erase pixels in score order;", { "font-size": 14, fill: C.sub });
      var t3 = TX(pL, 62, 220, "watch the class log-odds fall", { "font-size": 14, fill: C.sub });
      var t4 = TX(pL, 62, 250, "top 157 pixels (20%) carry the score", { "font-size": 14, fill: C.orange });
      /* mini chart */
      S("line", { x1: 80, y1: 400, x2: 430, y2: 400, stroke: C.dim, "stroke-width": 1.5 }, pL);
      S("line", { x1: 80, y1: 400, x2: 80, y2: 285, stroke: C.dim, "stroke-width": 1.5 }, pL);
      TX(pL, 80, 418, "pixels erased", { "font-size": 12, fill: C.dim });
      TX(pL, 88, 280, "log-odds", { "font-size": 12, fill: C.dim });
      var cR = S("path", { d: "M 85 295 C 160 300 220 340 300 385 C 340 395 390 398 425 398",
        fill: "none", stroke: C.teal, "stroke-width": 2.5 }, pL);
      var cG = S("path", { d: "M 85 295 C 200 310 320 370 425 392",
        fill: "none", stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "6 5" }, pL);
      var cRnd = S("path", { d: "M 85 297 C 200 308 320 340 425 368",
        fill: "none", stroke: C.dim, "stroke-width": 2 }, pL);
      var lg1 = TX(pL, 295, 296, "RevealCancel", { "font-size": 12, fill: C.teal });
      var lg2 = TX(pL, 295, 312, "Rescale", { "font-size": 12, fill: C.red });
      var lg3 = TX(pL, 295, 328, "random", { "font-size": 12, fill: C.dim });
      /* right: genomics */
      var pR = panel(gr, 500, 110, 420, 310, { title: "Genomics — TAL1 motifs", tcolor: C.orange });
      var g1 = TX(pR, 522, 170, "length-200 DNA sequences, binary tasks", { "font-size": 15, fill: C.ink });
      var g2 = TX(pR, 522, 200, "reference = expected ACGT", { "font-size": 14, fill: C.sub });
      var g3 = TX(pR, 522, 220, "frequencies 0.3 / 0.2 / 0.2 / 0.3", { "font-size": 14, fill: C.sub });
      var g4 = TX(pR, 522, 250, "strong matches: log-odds > 7", { "font-size": 14, fill: C.orange });
      var g5 = TX(pR, 522, 290, "gradient×input & integrated", { "font-size": 14, fill: C.sub });
      var g6 = TX(pR, 522, 310, "gradients miss some strong", { "font-size": 14, fill: C.sub });
      var g7 = TX(pR, 522, 330, "TAL1 matches — DeepLIFT-RC", { "font-size": 14, fill: C.sub });
      var g8 = TX(pR, 522, 350, "scores them all (no false negatives)", { "font-size": 14, fill: C.teal });
      var g9 = TX(pR, 522, 395, "importance spikes exactly where", { "font-size": 13, fill: C.dim });
      var g10 = TX(pR, 522, 413, "motif log-odds crosses 7", { "font-size": 13, fill: C.dim });
      /* bottom strip */
      var pQ = panel(gr, 40, 440, 880, 46, { stroke: C.teal });
      var qT = TX(pQ, 480, 470, "Scores track the pixels and the biology that actually drive the prediction.",
        { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      return {
        update: function (t) {
          pL.setAttribute("opacity", ease(t / 0.14));
          t4.setAttribute("opacity", ease((t - 0.1) / 0.08));
          cR.setAttribute("opacity", ease((t - 0.14) / 0.1));
          cG.setAttribute("opacity", ease((t - 0.18) / 0.1));
          cRnd.setAttribute("opacity", ease((t - 0.22) / 0.1));
          lg1.setAttribute("opacity", ease((t - 0.26) / 0.08));
          lg2.setAttribute("opacity", ease((t - 0.29) / 0.08));
          lg3.setAttribute("opacity", ease((t - 0.32) / 0.08));
          pR.setAttribute("opacity", ease((t - 0.4) / 0.14));
          g4.setAttribute("opacity", ease((t - 0.5) / 0.08));
          g8.setAttribute("opacity", ease((t - 0.56) / 0.08));
          g9.setAttribute("opacity", ease((t - 0.62) / 0.08));
          g10.setAttribute("opacity", ease((t - 0.65) / 0.08));
          pQ.setAttribute("opacity", ease((t - 0.78) / 0.14));
        }
      };
    });

  /* ---------- S6: headline ---------- */
  step("Importance that survives dead gradients",
    "DeepLIFT turns any network into an attribution machine by scoring differences from a reference.",
    function (gr) {
      var pE = panel(gr, 240, 130, 480, 96, { stroke: C.teal });
      var eqm = eqLine(pE, 480, 192, [{ t: "m = Δy / Δx" }], { "font-size": 40, "text-anchor": "middle", fill: C.teal });
      var h1 = TX(gr, 480, 290, "Importance that survives dead gradients.",
        { "font-size": 27, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      var chips = ["Linear · Rescale · RevealCancel", "Summation-to-delta", "Fast Shapley-value cousin"];
      var chipEls = chips.map(function (s, i) {
        var w = 20 + s.length * 8.2;
        var x = 480 - w / 2;
        var g = S("g", { opacity: 0 }, gr);
        S("rect", { x: x, y: 330 + i * 48, width: w, height: 36, rx: 18, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, 480, 354 + i * 48, s, { "font-size": 16, "text-anchor": "middle", fill: C.sub });
        return g;
      });
      var foot = TX(gr, 480, 486, "Shrikumar, Greenside & Kundaje — Stanford — ICML 2017", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      return {
        update: function (t) {
          pE.setAttribute("opacity", ease(t / 0.16));
          eqm.setAttribute("opacity", ease((t - 0.08) / 0.12));
          h1.setAttribute("opacity", ease((t - 0.22) / 0.14));
          chipEls[0].setAttribute("opacity", ease((t - 0.38) / 0.1));
          chipEls[1].setAttribute("opacity", ease((t - 0.46) / 0.1));
          chipEls[2].setAttribute("opacity", ease((t - 0.54) / 0.1));
          foot.setAttribute("opacity", ease((t - 0.7) / 0.12));
        }
      };
    });

  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "DeepLIFT: Importance from Differences", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Shrikumar, Greenside & Kundaje — ICML 2017 — score the rise from a reference, not the local slope", { "font-size": 16, fill: C.sub });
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
