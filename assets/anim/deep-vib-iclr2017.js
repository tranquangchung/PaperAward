/* Deep Variational Information Bottleneck (ICLR 2017) — Alemi, Fischer, Dillon, Murphy.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/discrete-resynthesis-interspeech2021.js.
 * Usage: <script src="assets/anim/deep-vib-iclr2017.js"></script>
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
  /* mini "image": rounded rect with a simple scene drawn inside by fn(g,x,y,w,h) */
  function miniImg(g, x, y, w, h, fill, stroke, fn) {
    var grp = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: fill, stroke: stroke || C.line, "stroke-width": 2 }, grp);
    if (fn) fn(grp, x, y, w, h);
    return grp;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    /* explicit dy relative to running offset — Chrome ignores dy on empty tspans */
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
  /* deterministic pseudo-random in [0,1) */
  function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* ---------- scene 1: point features vs a stochastic bottleneck ---------- */
  step("Point features vs a stochastic bottleneck",
    "Same MLP backbone; VIB replaces the point feature with a noisy code z and taxes its entropy.",
    function (g) {
      function box(x, y, w, h, title, sub, color) {
        var b = S("g", {}, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "#141b23",
          stroke: color || C.line, "stroke-width": 2 }, b);
        TX(b, x + w / 2, y + 27, title, { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        if (sub) TX(b, x + w / 2, y + 49, sub, { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        return b;
      }
      /* row 1: deterministic */
      var r1 = S("g", {}, g);
      TX(r1, 80, 138, "DETERMINISTIC NET", { "font-size": 14, "font-weight": 700, fill: C.dim });
      box(80, 150, 150, 62, "input x", "784-d MNIST");
      var a1 = arrow(r1, 232, 181, 56, C.dim);
      box(290, 150, 190, 62, "MLP feature", "one point, no noise");
      var a2 = arrow(r1, 482, 181, 56, C.dim);
      box(540, 150, 170, 62, "classifier", "softmax head");
      var a3 = arrow(r1, 712, 181, 56, C.dim);
      box(770, 150, 110, 62, "prediction", null);
      /* row 2: VIB */
      var r2 = S("g", {}, g);
      TX(r2, 80, 268, "VIB — ONE TERM ADDED", { "font-size": 14, "font-weight": 700, fill: C.teal });
      box(80, 280, 150, 62, "input x", "same data");
      var b1 = arrow(r2, 232, 311, 56, C.teal);
      box(290, 280, 190, 62, "encoder MLP", "emits mu(x), sigma(x)");
      var b2 = arrow(r2, 482, 311, 56, C.teal);
      box(540, 280, 170, 62, "sampler", "z = mu + sigma*eps");
      var b3 = arrow(r2, 712, 311, 56, C.teal);
      box(770, 280, 110, 62, "q(y | z)", null);
      /* loss annotation */
      var r3 = S("g", {}, g);
      eqLine(r3, 290, 402, [
        { t: "J" }, { t: "IB", m: "sub" },
        { t: "  =  cross-entropy of q(y|z)  +  " },
        { t: "β" },
        { t: " · KL[ p(z|x) ‖ N(0,I) ]  — the tax" }
      ], { "font-size": 17 });
      TX(r3, 290, 440, "the KL term is a computable upper bound on the bits stored about the input (Eq. 14)",
        { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          r1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
          r2.setAttribute("opacity", ease(clamp((t - 0.35) / 0.3, 0, 1)));
          r3.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
          a1.grow(ease(clamp(t / 0.3, 0, 1)));
          a2.grow(ease(clamp((t - 0.15) / 0.3, 0, 1)));
          a3.grow(ease(clamp((t - 0.3) / 0.3, 0, 1)));
          b1.grow(ease(clamp((t - 0.35) / 0.3, 0, 1)));
          b2.grow(ease(clamp((t - 0.5) / 0.3, 0, 1)));
          b3.grow(ease(clamp((t - 0.65) / 0.3, 0, 1)));
        }
      };
    });

  /* ---------- scene 2: the one equation ---------- */
  step("One equation: cross-entropy plus a KL tax",
    "Eq. 17: the accuracy term keeps labels; the rate term (beta-KL) compresses the input out of the code.",
    function (g) {
      var p = panel(g, 60, 108, 840, 366, { title: "The whole method is one equation (Eq. 17)" });
      var e1 = S("g", {}, p);
      eqLine(e1, 92, 176, [
        { t: "J" }, { t: "IB", m: "sub" },
        { t: " = (1/N) Σ" }, { t: "n", m: "sub" },
        { t: " E" }, { t: "ε~p(ε)", m: "sub" },
        { t: " [ −log q(y" }, { t: "n", m: "sub" },
        { t: " | f(x" }, { t: "n", m: "sub" },
        { t: ", ε)) ]  +  β KL[ p(Z|x" }, { t: "n", m: "sub" },
        { t: "), r(Z) ]" }
      ], { "font-size": 17 });
      /* two callouts */
      var b1 = S("g", {}, p);
      S("rect", { x: 92, y: 202, width: 372, height: 112, rx: 9, fill: "#101d1a", stroke: C.teal, "stroke-width": 1.5 }, b1);
      TX(b1, 278, 228, "ACCURACY TERM", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(b1, 110, 256, "cross-entropy −log q(y|z) of the logistic", { "font-size": 14, fill: C.sub });
      TX(b1, 110, 278, "readout, averaged over 12 posterior samples", { "font-size": 14, fill: C.sub });
      TX(b1, 110, 300, "per example: keeps label info in the code.", { "font-size": 14, fill: C.sub });
      var b2 = S("g", {}, p);
      S("rect", { x: 496, y: 202, width: 372, height: 112, rx: 9, fill: "#20180d", stroke: C.orange, "stroke-width": 1.5 }, b2);
      TX(b2, 682, 228, "RATE TERM — THE BOTTLENECK", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      TX(b2, 514, 256, "β · KL[ p(z|x) ‖ N(0,I) ], closed-form for", { "font-size": 14, fill: C.sub });
      TX(b2, 514, 278, "Gaussians; upper-bounds I(Z,X): the bits the", { "font-size": 14, fill: C.sub });
      TX(b2, 514, 300, "code stores about the input (Eq. 14).", { "font-size": 14, fill: C.sub });
      var b3 = S("g", {}, p);
      eqLine(b3, 92, 366, [
        { t: "z = μ(x) + σ(x) ⊙ ε,     ε ~ N(0,I)" },
        { t: "     — reparameterization keeps gradients flowing" }
      ], { "font-size": 16 });
      TX(b3, 92, 412, "β is the only hyperparameter: it sets the price of stored input detail.",
        { "font-size": 15, fill: C.ink });
      var b4 = S("g", {}, p);
      TX(b4, 92, 448, "No adversarial training, no new architecture — one term added to any MLP.",
        { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          e1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
          b1.setAttribute("opacity", ease(clamp((t - 0.3) / 0.25, 0, 1)));
          b2.setAttribute("opacity", ease(clamp((t - 0.5) / 0.25, 0, 1)));
          b3.setAttribute("opacity", ease(clamp((t - 0.72) / 0.25, 0, 1)));
          b4.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });/* ---------- scene 3: the beta knob — three regimes ---------- */
  step("The beta knob: three regimes of compression",
    "Too little noise overfits; too much drops the rate below log2(10) bits. Sweet spot: 10^-3 to 10^-2.",
    function (g) {
      /* log-beta axis: 10^-9 .. 10^0 mapped to x = 100 .. 860 */
      function bx(logb) { return 100 + (logb + 9) * (760 / 9); }
      var zones = S("g", {}, g);
      /* overfit zone */
      S("rect", { x: 100, y: 150, width: bx(-3) - 100, height: 110, rx: 6, fill: C.orange, opacity: 0.12 }, zones);
      TX(zones, (100 + bx(-3)) / 2, 178, "OVERFIT", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      TX(zones, (100 + bx(-3)) / 2, 200, "sigma shrinks; net memorizes the input", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      /* good band */
      S("rect", { x: bx(-3), y: 150, width: bx(-2) - bx(-3), height: 110, rx: 4, fill: C.teal, opacity: 0.18 }, zones);
      TX(zones, (bx(-3) + bx(-2)) / 2, 178, "SWEET SPOT", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(zones, (bx(-3) + bx(-2)) / 2, 200, "~10 bits, min error", { "font-size": 11, "text-anchor": "middle", fill: C.sub });
      /* over-compressed */
      S("rect", { x: bx(-2), y: 150, width: 860 - bx(-2), height: 110, rx: 6, fill: C.red, opacity: 0.12 }, zones);
      TX(zones, (bx(-2) + 860) / 2, 178, "OVER-COMPRESSED", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.red });
      TX(zones, (bx(-2) + 860) / 2, 200, "rate < log₂(10) bits,", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      TX(zones, (bx(-2) + 860) / 2, 218, "error spikes", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      /* axis */
      S("line", { x1: 100, y1: 330, x2: 860, y2: 330, stroke: C.line, "stroke-width": 2 }, g);
      var ticks = [-9, -6, -3, -2, -1, 0];
      for (var i = 0; i < ticks.length; i++) {
        var tx = bx(ticks[i]);
        S("line", { x1: tx, y1: 330, x2: tx, y2: 338, stroke: C.dim, "stroke-width": 2 }, g);
        eqLine(g, tx - 12, 358, [{ t: "10" }, { t: String(ticks[i]), m: "sup" }],
          { "font-size": 14, fill: C.sub });
      }
      TX(g, 470, 388, "beta", { "font-size": 15, fill: C.sub, "font-style": "italic" });
      /* baseline + error curve */
      var base = S("g", {}, g);
      S("line", { x1: 100, y1: 300, x2: 860, y2: 300, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "6 6" }, base);
      TX(base, 108, 292, "baseline error 1.38%", { "font-size": 13, fill: C.dim });
      var curve = S("path", {
        d: "M100 300 L 480 300 L 560 296 L " + bx(-3) + " 283 L " + (bx(-3) + 30) + " 283 L " + bx(-2) + " 297 L " +
           bx(-1.5) + " 300 L " + bx(-1) + " 220 L 860 165",
        stroke: C.blue, "stroke-width": 3, fill: "none", "stroke-linejoin": "round"
      }, g);
      var dot = S("circle", { cx: bx(-3) + 12, cy: 283, r: 6, fill: C.teal, stroke: C.bg, "stroke-width": 2 }, g);
      var dlab = S("g", {}, g);
      TX(dlab, bx(-3) - 60, 258, "VIB: 1.13% at β = 10⁻³", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var take = S("g", {}, g);
      TX(take, 100, 450, "Error stays flat, dips inside the band, then spikes once stored bits < log₂(10) ≈ 3.3.",
        { "font-size": 15, fill: C.ink });
      var L = 900;
      curve.setAttribute("stroke-dasharray", L);
      return {
        update: function (t) {
          zones.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
          base.setAttribute("opacity", ease(clamp((t - 0.25) / 0.25, 0, 1)));
          var ce = ease(clamp((t - 0.4) / 0.35, 0, 1));
          curve.setAttribute("stroke-dashoffset", L * (1 - ce));
          dot.setAttribute("opacity", ce > 0.55 ? 1 : 0);
          dlab.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
          take.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });

  /* ---------- scene 4: the IB curve and its ~10-bit sweet spot ---------- */
  step("The IB curve, and its 10-bit sweet spot",
    "Sweeping beta traces I(Z,Y) vs I(Z,X); good beta keeps ~10 bits of a 784-pixel input.",
    function (g) {
      var pL = panel(g, 70, 118, 420, 322, { title: "Information-plane curves (Fig. 1c)" });
      /* axes */
      S("line", { x1: 118, y1: 170, x2: 118, y2: 400, stroke: C.dim, "stroke-width": 2 }, pL);
      S("line", { x1: 118, y1: 400, x2: 462, y2: 400, stroke: C.dim, "stroke-width": 2 }, pL);
      TX(pL, 100, 162, "I(Z,Y)", { "font-size": 13, fill: C.sub });
      TX(pL, 350, 424, "I(Z,X)  (bits)", { "font-size": 13, fill: C.sub });
      /* test curve: rises, plateaus near I(Z,X) ~ 300-1000, then declines */
      function cx(bits) { return 118 + (Math.log(bits) / Math.log(10) - 1) * (344 / 3); }
      function cy(acc) { return 400 - (acc - 2.7) * (210 / 0.55); }
      var pts = [[10, 2.8], [30, 3.0], [100, 3.16], [300, 3.22], [1000, 3.22], [3000, 3.17], [7000, 3.14]];
      var d = "M";
      for (var i = 0; i < pts.length; i++) d += (i ? " L" : "") + cx(pts[i][0]).toFixed(1) + " " + cy(pts[i][1]).toFixed(1);
      var c1 = S("path", { d: d, stroke: C.teal, "stroke-width": 3, fill: "none" }, pL);
      var knee = S("circle", { cx: cx(300), cy: cy(3.22), r: 5.5, fill: C.teal, stroke: C.bg, "stroke-width": 2 }, pL);
      var klab = S("g", {}, pL);
      TX(klab, cx(300) + 16, cy(3.22) - 12, "knee: best test error", { "font-size": 13, fill: C.ink });
      TX(pL, 128, 190, "accuracy", { "font-size": 13, fill: C.dim });
      /* right panel: what 10 bits buys */
      var pR = panel(g, 520, 118, 370, 322, { title: "What 10 bits buys" });
      TX(pR, 705, 216, "~10 bits", { "font-size": 42, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(pR, 705, 252, "I(Z,X) stored at a good beta (Fig. 1d)", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(pR, 705, 292, "10 classes need ≥ log₂(10) ≈ 3.3 bits;", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(pR, 705, 314, "below the knee, error spikes (Fig. 1d).", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(pR, 705, 362, "784 pixels in → 10 bits out,", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      TX(pR, 705, 386, "and the network still beats every baseline.", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      var take = S("g", {}, g);
      TX(take, 70, 470, "More stored input bits helps training fit but overfits — the sweep finds the knee.",
        { "font-size": 15, fill: C.ink });
      var Lc = 500;
      c1.setAttribute("stroke-dasharray", Lc);
      return {
        update: function (t) {
          var ce = ease(clamp(t / 0.45, 0, 1));
          c1.setAttribute("stroke-dashoffset", Lc * (1 - ce));
          knee.setAttribute("opacity", ce > 0.75 ? 1 : 0);
          klab.setAttribute("opacity", ease(clamp((t - 0.45) / 0.2, 0, 1)));
          pR.setAttribute("opacity", ease(clamp((t - 0.3) / 0.3, 0, 1)));
          take.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
        }
      };
    });/* ---------- scene 5: attacking zeros 0→1 ---------- */
  step("Attacking zeros 0→1: noise turns red to green",
    "Deterministic and dropout: 0% accuracy under the L2 attack. VIB holds up over a broad beta range.",
    function (g) {
      /* left: attack grid (8 columns) */
      var cols = ["orig", "Det", "Drop", "β=0", "10⁻¹⁰", "10⁻⁸", "10⁻⁶", "10⁻⁴"];
      var fills = ["#3a4450", C.red, C.red, C.red, C.red, C.orange, C.orange, C.teal];
      var grid = S("g", {}, g);
      var rowsY = [160, 250, 340];
      for (var r = 0; r < 3; r++) {
        for (var c = 0; c < 8; c++) {
          var jitter = (pr(r * 8 + c) - 0.5) * 6;
          S("rect", { x: 80 + c * 62, y: rowsY[r] + jitter, width: 54, height: 54, rx: 5,
            fill: fills[c], opacity: 0.85 }, grid);
        }
      }
      for (var c2 = 0; c2 < 8; c2++) {
        TX(grid, 80 + c2 * 62 + 27, 148, cols[c2], { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      }
      var leg = S("g", {}, g);
      TX(leg, 80, 424, "red = attack succeeds · green = attack fails", { "font-size": 13, fill: C.dim });
      TX(leg, 80, 446, "30 ImageNet images, targeted attack (Fig. 3)", { "font-size": 13, fill: C.dim });
      /* right: accuracy vs beta sketch */
      var pR = panel(g, 610, 118, 290, 322, { title: "Accuracy under attack" });
      S("line", { x1: 650, y1: 170, x2: 650, y2: 400, stroke: C.dim, "stroke-width": 2 }, pR);
      S("line", { x1: 650, y1: 400, x2: 880, y2: 400, stroke: C.dim, "stroke-width": 2 }, pR);
      TX(pR, 658, 164, "acc.", { "font-size": 12, fill: C.dim });
      S("line", { x1: 650, y1: 400, x2: 880, y2: 400, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 5" }, pR);
      var cu = S("path", { d: "M655 398 C 700 396, 720 250, 760 232 C 800 216, 840 300, 875 380",
        stroke: C.blue, "stroke-width": 3, fill: "none" }, pR);
      var ct = S("path", { d: "M655 399 C 700 398, 730 300, 770 280 C 810 262, 845 330, 875 388",
        stroke: C.teal, "stroke-width": 3, fill: "none" }, pR);
      TX(pR, 762, 220, "untargeted", { "font-size": 12, fill: C.blue });
      TX(pR, 772, 300, "targeted", { "font-size": 12, fill: C.teal });
      TX(pR, 765, 426, "β (log): Det & Drop stuck at 0%", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var take = S("g", {}, g);
      TX(take, 80, 474, "A Gaussian bottleneck makes gradient-based attacks miss the target.",
        { "font-size": 15, fill: C.ink });
      var Lu = 420, Lt = 400;
      cu.setAttribute("stroke-dasharray", Lu);
      ct.setAttribute("stroke-dasharray", Lt);
      return {
        update: function (t) {
          grid.setAttribute("opacity", ease(clamp(t / 0.35, 0, 1)));
          leg.setAttribute("opacity", ease(clamp((t - 0.3) / 0.25, 0, 1)));
          pR.setAttribute("opacity", ease(clamp((t - 0.35) / 0.3, 0, 1)));
          var e1 = ease(clamp((t - 0.45) / 0.3, 0, 1));
          cu.setAttribute("stroke-dashoffset", Lu * (1 - e1));
          var e2 = ease(clamp((t - 0.6) / 0.3, 0, 1));
          ct.setAttribute("stroke-dashoffset", Lt * (1 - e2));
          take.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });

  /* ---------- scene 6: headline — ImageNet adversarial results ---------- */
  step("ImageNet: 45 bits of code block 13 of 30 attacks",
    "Targeted attack toward 'soccer ball': VIB misses 13 of 30 attacks, at mean L2 43.27 vs 6.45.",
    function (g) {
      function barPanel2(x, title, vals, maxv, labels) {
        var p = panel(g, x, 118, 260, 322, { title: title });
        var rects = [], tops = [], hs = [];
        for (var i = 0; i < 3; i++) {
          var cx = x + 52 + i * 78;
          hs.push(195 * vals[i] / maxv);
          rects.push(S("rect", { x: cx - 22, y: 390, width: 44, height: 0, rx: 3,
            fill: i === 2 ? C.teal : (i === 1 ? C.blue : C.red), opacity: 0.9 }, p));
          tops.push(TX(p, cx, 382, (vals[i] % 1 === 0 ? vals[i].toFixed(1) : String(vals[i])),
            { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
          TX(p, cx, 414, labels[i], { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        }
        return { rects: rects, tops: tops, hs: hs };
      }
      var lab = ["Det", "IRv2", "VIB"];
      var b1 = barPanel2(70, "Targeted success", [1.0, 1.0, 0.567], 1.0, lab);
      var b2 = barPanel2(350, "Mean L2 cost", [6.45, 14.43, 43.27], 43.27, lab);
      var b3 = barPanel2(630, "Mean L∞ cost", [0.18, 0.44, 0.92], 0.92, lab);
      var take = S("g", {}, g);
      TX(take, 70, 472, "β = 0.01 keeps 80.12% accuracy while storing ~45 bits (deterministic: 78.75%).",
        { "font-size": 15, fill: C.ink });
      function grow(bar, t0, t) {
        var e = ease(clamp((t - t0) / 0.3, 0, 1));
        for (var i = 0; i < 3; i++) {
          var h = bar.hs[i] * e;
          bar.rects[i].setAttribute("height", Math.max(0, h));
          bar.rects[i].setAttribute("y", 390 - h);
          bar.tops[i].setAttribute("y", 382 - h);
          bar.tops[i].setAttribute("opacity", e > 0.95 ? 1 : 0);
        }
      }
      return {
        update: function (t) {
          grow(b1, 0.05, t);
          grow(b2, 0.3, t);
          grow(b3, 0.55, t);
          take.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
        }
      };
    });

  /* ---------- mount / controls ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Deep Variational Information Bottleneck", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Alemi et al. (ICLR 2017): a Gaussian bottleneck with a KL tax between encoder and classifier", { "font-size": 16, fill: C.sub });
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
      b.textContent = label;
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