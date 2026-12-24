/* assets/anim/vae-iclr2014.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/vae-iclr2014.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }  /* ---------- local helpers ---------- */
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var ln = S("line", {
      x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2
    }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }

  /* ============ scene 1 — the sampling problem ============ */
  step("Step 1: the problem. The true posterior p(z|x) is intractable, and MCMC per datapoint is far too slow.",
    "variational inference: fit an easy q(z|x) and make inference itself differentiable",
    function (g) {
      S("rect", { x: 70, y: 170, width: 130, height: 130, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 135, 258, "7", { "font-size": 64, fill: C.sub, "text-anchor": "middle", "font-family": "monospace", "font-weight": 700 }, g);
      TX(g, 135, 330, "x — one datapoint", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 206, 235, 268, 235, C.ink);
      S("path", {
        d: "M310 235 C310 190 340 175 370 185 C400 195 425 180 430 215 C435 250 415 285 380 285 C345 285 310 280 310 235",
        fill: "#1b2530", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5"
      }, g);
      TX(g, 370, 240, "p(z|x) ?", { "font-size": 20, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 370, 322, "true posterior — intractable", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 448, 235, 500, 235, C.ink);
      S("ellipse", { cx: 600, cy: 235, rx: 72, ry: 46, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0.45 }, g);
      S("ellipse", { cx: 600, cy: 235, rx: 42, ry: 27, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0.8 }, g);
      TX(g, 600, 242, "q(z|x)", { "font-size": 19, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 600, 322, "one Gaussian — amortized", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 700, y: 160, width: 200, height: 150, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 800, 192, "MCMC", { "font-size": 18, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 800, 222, "thousands of steps", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 800, 244, "per datapoint —", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 800, 266, "too slow at scale", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 60, 380, "the fix: infer q with ONE pass of a network, and make that pass differentiable", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "true posterior" },
        { x: 480, c: C.orange, label: "MCMC cost per datapoint" },
        { x: 780, c: C.teal, label: "amortized inference" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.2 ? "intractable" : "—", e > 0.4 ? "slow" : "—", e > 0.7 ? "1 pass" : "—"]);
        }
      };
    });

  /* ============ scene 2 — reparameterization trick ============ */
  step("Step 2: the trick. Sample z = μ + σ⊙ε with ε ~ N(0, I) — the randomness now lives OUTSIDE the network.",
    "z is a differentiable function of μ and σ, so gradients flow through the sampling step",
    function (g) {
      S("rect", { x: 60, y: 130, width: 300, height: 240, rx: 10, fill: "#16202b", stroke: C.line }, g);
      S("path", { d: "M100 330 L100 160 M100 330 L330 330", fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      var e1 = S("ellipse", { cx: 210, cy: 240, rx: 62, ry: 42, fill: "none", stroke: C.blue, "stroke-width": 1.5, opacity: 0.4 }, g);
      var e2 = S("ellipse", { cx: 210, cy: 240, rx: 34, ry: 23, fill: "none", stroke: C.blue, "stroke-width": 1.5, opacity: 0.75 }, g);
      S("circle", { cx: 210, cy: 240, r: 5, fill: C.teal }, g);
      TX(g, 196, 232, "μ", { "font-size": 17, fill: C.teal, "font-weight": 700 });
      var zd = S("circle", { cx: 210, cy: 240, r: 5, fill: C.orange }, g);
      var zl = S("line", { x1: 210, y1: 240, x2: 210, y2: 240, stroke: C.orange, "stroke-width": 2 }, g);
      var zt = TX(g, 272, 318, "z = μ + σ⊙ε", { "font-size": 15, fill: C.orange, "font-weight": 700, "text-anchor": "end" });
      S("rect", { x: 400, y: 140, width: 500, height: 88, rx: 10, fill: "#1b2530", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 650, 196, "z  =  μ + σ ⊙ ε", { "font-size": 30, fill: C.teal, "text-anchor": "middle", "font-weight": 800, "font-family": "monospace" });
      S("rect", { x: 400, y: 258, width: 150, height: 60, rx: 10, fill: "#16202b", stroke: C.blue }, g);
      TX(g, 475, 284, "ε ~ N(0, I)", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 475, 306, "free noise", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 556, 288, 596, 288, C.ink);
      S("rect", { x: 602, y: 258, width: 180, height: 60, rx: 10, fill: "#16202b", stroke: C.teal }, g);
      TX(g, 692, 284, "μ, σ", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 692, 306, "from encoder(x)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 788, 288, 828, 288, C.ink);
      TX(g, 872, 294, "z", { "font-size": 22, fill: C.orange, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 400, 358, "dz/dμ = 1 and dz/dσ = ε — both differentiable.", { "font-size": 15, fill: C.sub });
      TX(g, 400, 382, "The noise ε is drawn independently of the encoder's parameters.", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "ε — noise, parameter-free" },
        { x: 480, c: C.teal, label: "μ, σ — encoder outputs" },
        { x: 780, c: C.orange, label: "z — differentiable sample" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), f = clamp((e - 0.25) * 1.6, 0, 1);
          var zx = 210 + 70 * f, zy = 240 + 60 * f;
          zd.setAttribute("cx", zx); zd.setAttribute("cy", zy);
          zl.setAttribute("x2", zx); zl.setAttribute("y2", zy);
          e1.setAttribute("opacity", 0.4 * clamp(e * 3, 0, 1));
          e2.setAttribute("opacity", 0.75 * clamp(e * 3 - 0.5, 0, 1));
          zt.setAttribute("opacity", f > 0.9 ? 1 : 0);
          ctr.set([e > 0.2 ? "ε" : "—", e > 0.45 ? "μ, σ" : "—", f > 0.9 ? "z" : "—"]);
        }
      };
    });

  /* ============ scene 3 — the full pipeline and the ELBO ============ */
  step("Step 3: the machine. x → encoder → (μ, σ) → z → decoder → x̂; loss = reconstruction − KL(q ‖ N(0, I)).",
    "the KL is closed form — computed from μ and σ directly, no sampling needed",
    function (g) {
      S("rect", { x: 60, y: 180, width: 80, height: 64, rx: 8, fill: "#16202b", stroke: C.line }, g);
      TX(g, 100, 220, "x", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      arrow(g, 146, 212, 176, 212, C.ink);
      S("rect", { x: 180, y: 172, width: 150, height: 80, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 255, 206, "encoder", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 255, 232, "MLP, 500 units", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 336, 212, 366, 212, C.ink);
      S("rect", { x: 370, y: 172, width: 80, height: 80, rx: 10, fill: "#16202b", stroke: C.teal }, g);
      TX(g, 410, 205, "μ, σ", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 410, 230, "q(z|x)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 456, 212, 486, 212, C.ink);
      TX(g, 551, 148, "ε ~ N(0, I)", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      S("path", { d: "M551 156 L551 170", fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      S("rect", { x: 490, y: 172, width: 122, height: 80, rx: 10, fill: "#1b2530", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 551, 202, "z = μ+σ⊙ε", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 551, 230, "1 draw (L=1)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 618, 212, 648, 212, C.ink);
      S("rect", { x: 652, y: 172, width: 150, height: 80, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 727, 206, "decoder", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 727, 232, "log p(x|z)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 808, 212, 838, 212, C.ink);
      S("rect", { x: 842, y: 180, width: 58, height: 64, rx: 8, fill: "#16202b", stroke: C.line }, g);
      TX(g, 871, 220, "x̂", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      S("path", { d: "M410 252 L410 288", fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "4 5" }, g);
      S("rect", { x: 310, y: 292, width: 200, height: 56, rx: 10, fill: "#173a30", stroke: C.teal }, g);
      TX(g, 410, 316, "KL(q ‖ N(0, I))", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 410, 338, "closed form — no sampling", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 871, 244, 871, 296, C.line);
      arrow(g, 516, 320, 554, 320, C.teal);
      S("rect", { x: 560, y: 300, width: 340, height: 56, rx: 10, fill: "#1b2530", stroke: C.ink, opacity: 0.9 }, g);
      TX(g, 730, 324, "maximize  recon − KL  =  ELBO", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 730, 346, "averaged over minibatch M = 100", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "hidden units (MNIST)" },
        { x: 480, c: C.orange, label: "noise draws per x (L)" },
        { x: 780, c: C.blue, label: "minibatch size (M)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.25 ? "500" : "—", e > 0.5 ? "1" : "—", e > 0.75 ? "100" : "—"]);
        }
      };
    });

  /* ============ scene 4 — toy ELBO arithmetic ============ */
  step("Step 4 (toy numbers): one 2-D datapoint. Encoder gives μ, σ; draw ε; form z; score reconstruction and KL.",
    "ELBO = reconstruction − KL — one scalar whose gradient backprops through μ and σ",
    function (g) {
      var r1 = TX(g, 60, 140, "μ = (0.5, −0.2)    σ = (0.3, 0.1)    ε = (1.0, −0.5)", { "font-size": 16, fill: C.sub, "font-family": "monospace" });
      var r2 = TX(g, 60, 172, "z = μ + σ⊙ε = (0.8, −0.25)", { "font-size": 16, fill: C.orange, "font-family": "monospace", "font-weight": 700 });
      S("rect", { x: 60, y: 196, width: 360, height: 116, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 240, 226, "reconstruction", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var rec = TX(g, 240, 268, "log p(x | z) ≈ −1.2", { "font-size": 24, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 240, 296, "(toy)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 450, y: 196, width: 450, height: 156, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 675, 224, "KL = ½ Σ (μ² + σ² − 1 − log σ²)", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-family": "monospace" });
      var k1 = TX(g, 675, 254, "dim1: 0.25 + 0.09 − 1 + 2.41 = 1.75", { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" });
      var k2 = TX(g, 675, 280, "dim2: 0.04 + 0.01 − 1 + 4.61 = 3.66", { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" });
      var k3 = TX(g, 675, 316, "½ × 5.41 = 2.70", { "font-size": 19, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      var el = TX(g, 350, 386, "ELBO = −1.2 − 2.70 = −3.90", { "font-size": 25, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      var nt = TX(g, 648, 392, "toy values; L=1, M=100, 500 units are real", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "reconstruction (toy)" },
        { x: 480, c: C.teal, label: "KL to prior (toy)" },
        { x: 780, c: C.orange, label: "ELBO (toy)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          r1.setAttribute("opacity", clamp(e * 4, 0, 1));
          r2.setAttribute("opacity", clamp(e * 4 - 0.6, 0, 1));
          rec.setAttribute("opacity", e > 0.25 ? 1 : 0.15);
          k1.setAttribute("opacity", e > 0.4 ? 1 : 0.15);
          k2.setAttribute("opacity", e > 0.5 ? 1 : 0.15);
          k3.setAttribute("opacity", e > 0.65 ? 1 : 0.15);
          el.setAttribute("opacity", e > 0.8 ? 1 : 0.1);
          nt.setAttribute("opacity", e > 0.8 ? 1 : 0);
          ctr.set([e > 0.25 ? "−1.2" : "—", e > 0.65 ? "2.70" : "—", e > 0.8 ? "−3.90" : "—"]);
        }
      };
    });

  /* ============ scene 5 — trains like an autoencoder ============ */
  step("Step 5: training. Backprop the minibatch ELBO (M = 100, L = 1) with SGD or Adagrad — autoencoder speed.",
    "amortized inference: the same encoder network produces an approximate posterior for EVERY datapoint",
    function (g) {
      S("rect", { x: 60, y: 185, width: 70, height: 60, rx: 8, fill: "#16202b", stroke: C.line }, g);
      TX(g, 95, 222, "x", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      arrow(g, 136, 215, 166, 215, C.ink);
      S("rect", { x: 170, y: 175, width: 160, height: 80, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 250, 209, "encoder", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 250, 235, "μ, σ", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      arrow(g, 336, 215, 366, 215, C.ink);
      TX(g, 440, 152, "ε (drawn, not learned)", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      S("path", { d: "M440 160 L440 173", fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      S("rect", { x: 370, y: 175, width: 150, height: 80, rx: 10, fill: "#1b2530", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 445, 209, "z = μ+σ⊙ε", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 445, 235, "randomness outside", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 526, 215, 556, 215, C.ink);
      S("rect", { x: 560, y: 175, width: 160, height: 80, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 640, 209, "decoder", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 640, 235, "log p(x|z)", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 726, 215, 756, 215, C.ink);
      S("rect", { x: 760, y: 175, width: 140, height: 80, rx: 10, fill: "#1b2530", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 830, 209, "−ELBO", { "font-size": 18, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 830, 235, "recon − KL", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ga = S("path", { d: "M760 300 L180 300", fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 6" }, g);
      arrow(g, 200, 300, 178, 300, C.red);
      TX(g, 470, 288, "backprop through μ, σ", { "font-size": 15, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 470, 326, "ε gets no gradient — it has no parameters", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 60, 372, "SGD or Adagrad on minibatches of M = 100 datapoints, L = 1 noise draw each", { "font-size": 15, fill: C.sub });
      TX(g, 60, 396, "the whole model trains exactly like an autoencoder — at autoencoder speed", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "noise draws per x (L)" },
        { x: 480, c: C.blue, label: "minibatch size (M)" },
        { x: 780, c: C.teal, label: "optimizer" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var off = -(t * 60) % 24;
          ga.setAttribute("stroke-dashoffset", off);
          ctr.set([e > 0.3 ? "1" : "—", e > 0.55 ? "100" : "—", e > 0.8 ? "SGD" : "—"]);
        }
      };
    });

  /* ============ scene 6 — headline setup (the paper's evidence table) ============ */
  step("Step 6: the setup table (Section 5). One config runs both datasets — and one noise draw per datapoint suffices.",
    "the paper's evidence is graphical (Figs 2–3): draw z from N(0, I) and the decoder yields plausible images",
    function (g) {
      TX(g, 60, 140, "setting", { "font-size": 15, fill: C.dim });
      TX(g, 480, 140, "MNIST", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 720, 140, "Frey Face", { "font-size": 17, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      var rows = [
        ["hidden units (enc & dec)", "500", "200"],
        ["data type", "binary pixels", "real-valued pixels"],
        ["decoder likelihood", "Bernoulli", "Gaussian"],
        ["prior p(z)", "N(0, I)", "N(0, I)"],
        ["noise draws per x (L)", "1", "1"],
        ["minibatch size (M)", "100", "100"]
      ];
      var i, cells = [];
      for (i = 0; i < 6; i++) {
        var y = 176 + i * 34;
        TX(g, 60, y, rows[i][0], { "font-size": 14, fill: C.sub });
        cells.push(TX(g, 480, y, rows[i][1], { "font-size": 15, fill: i === 4 ? C.teal : C.ink, "text-anchor": "middle", "font-weight": i === 4 ? 800 : 400 }));
        cells.push(TX(g, 720, y, rows[i][2], { "font-size": 15, fill: i === 4 ? C.teal : C.sub, "text-anchor": "middle", "font-weight": i === 4 ? 800 : 400 }));
        if (i < 5) S("path", { d: "M60 " + (y + 12) + " L840 " + (y + 12), stroke: C.line, "stroke-width": 1, opacity: 0.5 }, g);
      }
      TX(g, 480, 398, "z ~ N(0, I)  →  decoder  →  samples: smooth digit families, no labels needed", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "MNIST hidden units" },
        { x: 480, c: C.blue, label: "Frey Face hidden units" },
        { x: 780, c: C.ink, label: "L — draws suffice" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 6; i++) {
            var on = e > 0.12 + i * 0.11 ? 1 : 0.12;
            cells[i * 2].setAttribute("opacity", on);
            cells[i * 2 + 1].setAttribute("opacity", on);
          }
          ctr.set([e > 0.3 ? "500" : "—", e > 0.55 ? "200" : "—", e > 0.8 ? "1" : "—"]);
        }
      };
    });  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "VAE: GRADIENTS THROUGH NOISE", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Write z as μ + σ·ε and randomness leaves the network — variational inference becomes plain SGD", { "font-size": 17, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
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