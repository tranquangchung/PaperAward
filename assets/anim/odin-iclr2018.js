/* ODIN: Enhancing the Reliability of Out-of-distribution Image Detection (ICLR 2018) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/odin-iclr2018.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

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
  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, str, color, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
  }
  /* schematic gaussian bump, not a measured curve */
  function gaussD(cx, sd, base, amp, x0, x1) {
    var d = "", x;
    for (x = x0; x <= x1; x += 4) {
      var y = base - amp * Math.exp(-((x - cx) * (x - cx)) / (2 * sd * sd));
      d += (d ? " L " : "M ") + x + " " + y.toFixed(1);
    }
    return d;
  }

  /* ---------- scene 1: overconfident on unknown images ---------- */
  step("A pre-trained classifier is not built to say 'I never saw this'. The MSP baseline (Hendrycks & Gimpel, 2017) thresholds the maximum softmax probability - but TinyImageNet crops still score high enough that, at 95% true positive rate on CIFAR-10, 34.7% of out-of-distribution images slip through. Retraining on OOD data is intractable (there can be infinitely many kinds), so ODIN reshapes the score itself instead.",
    "The problem: MSP alone leaks",
    function (g) {
      panel(g, 60, 104, 840, 360, "MSP baseline: score distributions overlap (schematic)", C.ink);
      var base = 400, x0 = 110, x1 = 850;
      S("line", { x1: x0, y1: base, x2: x1, y2: base, stroke: C.line }, g);
      var inP = S("path", { d: gaussD(300, 90, base, 210, x0, x1), fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var oodP = S("path", { d: gaussD(450, 110, base, 190, x0, x1), fill: "none", stroke: C.red, "stroke-width": 3 }, g);
      var th = S("line", { x1: 380, y1: 160, x2: 380, y2: base, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      var leak = S("g", { opacity: 0 }, g);
      S("rect", { x: 380, y: 170, width: 460, height: 230, fill: C.red, opacity: 0.08 }, leak);
      TX(leak, 505, 196, "34.7% of OOD images pass the threshold", { "font-size": 14.5, "font-weight": 700, fill: C.red });
      TX(leak, 505, 218, "at TPR = 95% (DenseNet, CIFAR-10 vs TinyImageNet crop)", { "font-size": 12.5, fill: C.sub });
      var lab = S("g", { opacity: 0 }, g);
      TX(lab, 205, 190, "in-distribution (CIFAR-10)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(lab, 430, 165, "out-of-distribution (TinyImageNet crop)", { "font-size": 14, fill: C.red, "font-weight": 700 });
      TX(lab, 388, 152, "threshold", { "font-size": 13, fill: C.orange });
      TX(g, 110, 436, "score = max softmax probability · network frozen · no retraining, no extra data", { "font-size": 13.5, fill: C.dim });
      return function (t) {
        var w = ease(t / 0.55);
        inP.setAttribute("opacity", w);
        oodP.setAttribute("opacity", ease((t - 0.25) / 0.4));
        th.setAttribute("opacity", ease((t - 0.45) / 0.3));
        leak.setAttribute("opacity", ease((t - 0.6) / 0.3));
        lab.setAttribute("opacity", ease((t - 0.5) / 0.35));
      };
    });

  /* ---------- scene 2: knob 1, temperature scaling ---------- */
  step("Knob 1 is temperature scaling: divide the logits by T before the softmax. Taylor expansion at large T shows the score behaves like (U1 - U2/2T)/T, so a high T suppresses the misleading runner-up-spread term and lets the top-class margin U1 dominate - which separates the populations. Performance improves as T grows and then saturates past T ~ 100; the paper tunes T over {1, 2, 5, ..., 1000} on a validation OOD set (iSUN) and uses T = 1000 everywhere.",
    "Knob 1: hot softmax",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 104, 430, 330, "Temperature-scaled softmax (Eq. 1)", C.blue);
      TX(g1, 84, 172, "S_i(x;T) = exp(f_i / T)", { "font-size": 20, "font-weight": 700, fill: C.blue });
      TX(g1, 84, 198, "  / sum_j exp(f_j / T)", { "font-size": 20, "font-weight": 700, fill: C.blue });
      TX(g1, 84, 240, "f_i = raw logits (training: T = 1)", { "font-size": 13.5, fill: C.sub });
      TX(g1, 84, 262, "detection: T = 1000 for all results", { "font-size": 13.5, fill: C.ink });
      TX(g1, 84, 302, "large T  ->  S is U1-dominated:", { "font-size": 13.5, fill: C.sub });
      TX(g1, 84, 328, "S  ~  (U1 - U2/2T) / T", { "font-size": 19, "font-weight": 700, fill: C.teal });
      TX(g1, 84, 368, "U2's harmful pull decays like 1/T,", { "font-size": 13, fill: C.dim });
      TX(g1, 84, 388, "U1's helpful pull survives.", { "font-size": 13, fill: C.dim });
      TX(g1, 84, 414, "FPR drops as T rises to ~100, then saturates (Fig 3a-b).", { "font-size": 12.5, fill: C.dim });
      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 530, 104, 370, 330, "Separation grows with T", C.ink);
      var base = 360, x0 = 560, x1 = 870;
      S("line", { x1: x0, y1: base, x2: x1, y2: base, stroke: C.line }, g2);
      var t1 = S("path", { d: gaussD(700, 55, base, 150, x0, x1), fill: "none", stroke: C.dim, "stroke-width": 2.5, "stroke-dasharray": "5 4" }, g2);
      var t2i = S("path", { d: gaussD(640, 30, base, 170, x0, x1), fill: "none", stroke: C.teal, "stroke-width": 3 }, g2);
      var t2o = S("path", { d: gaussD(790, 30, base, 150, x0, x1), fill: "none", stroke: C.red, "stroke-width": 3 }, g2);
      TX(g2, 566, 186, "T = 1 (dashed)  vs  T = 1000", { "font-size": 13, fill: C.sub });
      TX(g2, 580, 392, "in", { "font-size": 13, fill: C.teal });
      TX(g2, 800, 392, "OOD", { "font-size": 13, fill: C.red });
      TX(g2, 560, 418, "hotter softmax separates the peaks", { "font-size": 12.5, fill: C.dim });
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.4));
        g2.setAttribute("opacity", ease((t - 0.3) / 0.4));
        var w = ease((t - 0.35) / 0.5);
        t1.setAttribute("opacity", w);
        t2i.setAttribute("opacity", ease((t - 0.55) / 0.35));
        t2o.setAttribute("opacity", ease((t - 0.55) / 0.35));
      };
    });

  /* ---------- scene 3: knob 2, uphill perturbation ---------- */
  step("Knob 2 is input preprocessing, adversarial examples run in reverse: move the image along the direction that INCREASES the network's current confidence, x-tilde = x - epsilon * sign(-grad). No class label is needed - one backward pass suffices. A first-order expansion says the score gain equals epsilon times the gradient 1-norm, and in-distribution images have systematically larger gradient norms (Fig 5c-d, illustrated in Fig 6) - so the same nudge lifts them further. epsilon = 0.0014 for CIFAR-10, 0.002 for CIFAR-100; too large epsilon backfires.",
    "Knob 2: uphill perturbation",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 104, 840, 140, "The perturbation (Eq. 2)", C.orange);
      TX(g1, 84, 176, "x-tilde  =  x  -  epsilon * sign( - grad_x log S(x;T) )", { "font-size": 23, "font-weight": 700, fill: C.orange });
      TX(g1, 84, 214, "one backward pass · no labels · epsilon = 0.0014 (C-10) / 0.002 (C-100)", { "font-size": 13.5, fill: C.sub });
      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 60, 268, 840, 196, "Same nudge, bigger lift in-distribution (schematic)", C.ink);
      var base = 430;
      S("line", { x1: 110, y1: base, x2: 500, y2: base, stroke: C.line }, g2);
      var a1 = arrow(g2, 180, base, 180, base - 120, C.teal);
      var a2 = arrow(g2, 330, base, 330, base - 60, C.red);
      TX(g2, 180, base + 22, "in-distribution", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle" });
      TX(g2, 330, base + 22, "OOD", { "font-size": 13.5, fill: C.red, "text-anchor": "middle" });
      TX(g2, 196, base - 90, "larger ||grad||_1", { "font-size": 13.5, fill: C.teal });
      TX(g2, 346, base - 78, "smaller ||grad||_1", { "font-size": 13.5, fill: C.red });
      TX(g2, 540, 330, "Fig 5c: ||grad||_1 is larger for IN", { "font-size": 13.5, fill: C.sub });
      TX(g2, 540, 354, "Fig 5d: gap persists at equal scores", { "font-size": 13.5, fill: C.sub });
      TX(g2, 540, 378, "large epsilon backfires (Fig 6)", { "font-size": 13, fill: C.dim });
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.4));
        g2.setAttribute("opacity", ease((t - 0.3) / 0.4));
        var w = ease((t - 0.4) / 0.5);
        a1.setAttribute("opacity", w);
        a2.setAttribute("opacity", ease((t - 0.55) / 0.35));
      };
    });

  /* ---------- scene 4: why - U1 helps, U2 hurts ---------- */
  step("The theory in one line: at large T the score is proportional to (U1 - U2/2T)/T. U1, the average margin of the top logit over the rest, is larger for in-distribution images and helps. U2, the squared spread among runner-up logits, is also larger for in-distribution images and hurts - a dog image scores high on both 'dog' and 'cat'. Large temperature shrinks U2's term until only the separable U1 remains. Figure 5 confirms both densities and the gradient-norm story, on DenseNet and (Appendix A) on WideResNet variants.",
    "Why: U1 helps, U2 hurts",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 104, 430, 340, "Two logit statistics (Eq. 4)", C.purple);
      TX(g1, 84, 172, "U1 = mean top-logit margin", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(g1, 84, 196, "bigger for IN  ->  helps detection", { "font-size": 13, fill: C.sub });
      TX(g1, 84, 236, "U2 = mean squared runner-up spread", { "font-size": 17, "font-weight": 700, fill: C.red });
      TX(g1, 84, 260, "bigger for IN  ->  hurts at low T", { "font-size": 13, fill: C.sub });
      TX(g1, 84, 304, "S ~ (U1 - U2/2T) / T", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g1, 84, 344, "T -> large: U2 term vanishes,", { "font-size": 13, fill: C.dim });
      TX(g1, 84, 364, "score ~ U1-driven; error converges", { "font-size": 13, fill: C.dim });
      TX(g1, 84, 384, "as T -> infinity (Appendix C).", { "font-size": 13, fill: C.dim });
      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 530, 104, 370, 340, "Worked example (Fig 5f-g)", C.ink);
      TX(g2, 554, 164, "CIFAR-10 dog image:", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(g2, 554, 184, "TinyImageNet crop:", { "font-size": 14, fill: C.red, "font-weight": 700 });
      var rows = [
        { n: "U1 dog", v: 8.3, c: C.teal, sc: 22 },
        { n: "U1 crop", v: 7.8, c: C.red, sc: 22 },
        { n: "U2 dog", v: 84.8, c: C.teal, sc: 2.4 },
        { n: "U2 crop", v: 62.9, c: C.red, sc: 2.4 }
      ];
      var bars = [], vals = [];
      rows.forEach(function (r, i) {
        var y = 216 + i * 46;
        TX(g2, 554, y + 14, r.n, { "font-size": 12.5, fill: C.sub });
        bars.push({ el: S("rect", { x: 554, y: y + 20, width: 0, height: 13, rx: 4, fill: r.c }, g2), w: r.v * r.sc });
        vals.push({ el: TX(g2, 560, y + 31, "", { "font-size": 12, "font-weight": 700, fill: C.ink }), v: String(r.v) });
      });
      TX(g2, 554, 424, "dog: cat close, car/truck far; crop:", { "font-size": 12, fill: C.dim });
      TX(g2, 554, 440, "one big output, runner-ups clustered.", { "font-size": 12, fill: C.dim });
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.4));
        g2.setAttribute("opacity", ease((t - 0.3) / 0.4));
        var w = ease((t - 0.4) / 0.5);
        for (var i = 0; i < bars.length; i++) {
          var full = bars[i].w * w;
          bars[i].el.setAttribute("width", full.toFixed(1));
          vals[i].el.setAttribute("x", (554 + full + 8).toFixed(1));
          vals[i].el.textContent = w > 0.8 ? vals[i].v : "";
        }
      };
    });

  /* ---------- scene 5: main result ---------- */
  step("The payoff, DenseNet on CIFAR-10 (Table 2, T = 1000): FPR at 95% TPR falls from 34.7 to 4.3 on TinyImageNet crop, 40.8 to 7.5 on TinyImageNet resize, 39.3 to 11.4 on LSUN crop, 33.6 to 3.8 on LSUN resize - and synthetic noise becomes perfectly detectable, 23.5 to 0.0 (Uniform) and 12.3 to 0.0 (Gaussian). AUROC rises to 99.1 / 98.5 on the TinyImageNet sets. Detection error drops from 10.0 to 4.7 on TinyImageNet crop.",
    "FPR: 34.7% to 4.3%",
    function (g) {
      panel(g, 60, 104, 840, 356, "FPR at 95% TPR - DenseNet, CIFAR-10 (Table 2)", C.ink);
      TX(g, 640, 134, "red = MSP baseline / teal = ODIN", { "font-size": 13, fill: C.sub });
      var rows = [
        { n: "TinyImageNet crop", b: 34.7, o: 4.3 },
        { n: "TinyImageNet resize", b: 40.8, o: 7.5 },
        { n: "LSUN crop", b: 39.3, o: 11.4 },
        { n: "LSUN resize", b: 33.6, o: 3.8 },
        { n: "Uniform noise", b: 23.5, o: 0.0 },
        { n: "Gaussian noise", b: 12.3, o: 0.0 }
      ];
      var x0 = 250, sc = 14.0, bars = [], vals = [];
      rows.forEach(function (r, i) {
        var y = 168 + i * 46;
        TX(g, 80, y + 14, r.n, { "font-size": 13, fill: C.sub });
        bars.push({ el: S("rect", { x: x0, y: y, width: 0, height: 11, rx: 4, fill: C.red }, g), w: r.b * sc, v: r.b.toFixed(1), light: false });
        bars.push({ el: S("rect", { x: x0, y: y + 14, width: 0, height: 11, rx: 4, fill: C.teal }, g), w: r.o * sc, v: r.o.toFixed(1), light: r.o * sc < 70 });
      });
      bars.forEach(function (b) {
        vals.push({ el: TX(g, x0 + 8, 0, "", { "font-size": 11.5, "font-weight": 700 }), b: b });
      });
      TX(g, 80, 448, "ODIN cuts false positives 3-9x; noise sets hit 0.0%. (AUROC 95.3 -> 99.1 on TinyImageNet crop.)", { "font-size": 13, fill: C.dim });
      return function (t) {
        var w = ease(t / 0.6);
        for (var i = 0; i < bars.length; i++) {
          var full = bars[i].w * w;
          bars[i].el.setAttribute("width", Math.max(full, bars[i].w > 0 ? 2 : 0).toFixed(1));
        }
        for (var j = 0; j < vals.length; j++) {
          var b = vals[j].b;
          if (w <= 0.85) { vals[j].el.textContent = ""; continue; }
          if (b.w === 0) {
            vals[j].el.setAttribute("x", x0 + 8);
            vals[j].el.setAttribute("y", (parseFloat(b.el.getAttribute("y")) + 10).toFixed(1));
            vals[j].el.setAttribute("text-anchor", "start");
            vals[j].el.setAttribute("fill", C.ink);
            vals[j].el.textContent = "0.0";
            continue;
          }
          vals[j].el.setAttribute("x", b.light ? (x0 + b.w + 8).toFixed(1) : (x0 + b.w - 8).toFixed(1));
          vals[j].el.setAttribute("y", (parseFloat(b.el.getAttribute("y")) + 10).toFixed(1));
          vals[j].el.setAttribute("text-anchor", b.light ? "start" : "end");
          vals[j].el.setAttribute("fill", b.light ? C.ink : "#0e1217");
          vals[j].el.textContent = b.v;
        }
      };
    });

  /* ---------- scene 6: the detector ---------- */
  step("The full detector is frozen-network plus two extra passes: perturb, forward-pass with hot softmax, threshold the maximum probability. Delta is calibrated on the iSUN validation set so 95% of in-distribution images pass; survivors are classified with the ORIGINAL image, so predictions never change for in-distribution data. Table 3 shows the tuned parameters transfer across validation sets - the method is insensitive to the tuning choice.",
    "One threshold decides",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 104, 500, 300, "Inference pipeline", C.teal);
      box(g1, 90, 146, 180, 40, "test image x", C.sub, 14);
      arrow(g1, 180, 186, 180, 206, C.dim);
      box(g1, 90, 206, 180, 40, "perturb -> x-tilde", C.orange, 13.5);
      arrow(g1, 270, 226, 310, 226, C.dim);
      box(g1, 310, 206, 220, 40, "hot softmax, T=1000", C.blue, 13.5);
      arrow(g1, 420, 246, 420, 270, C.dim);
      box(g1, 310, 270, 220, 40, "score = max prob", C.ink, 14);
      var g2 = S("g", { opacity: 0 }, g);
      arrow(g2, 310, 290, 272, 290, C.dim);
      box(g2, 90, 270, 180, 40, "score > delta?", C.orange, 13.5);
      arrow(g2, 160, 310, 160, 338, C.teal);
      arrow(g2, 240, 308, 318, 344, C.red);
      box(g2, 90, 338, 180, 40, "in-dist: classify with x", C.teal, 12.5);
      box(g2, 310, 344, 220, 40, "flag out-of-distribution", C.red, 12.5);
      TX(g2, 166, 330, "yes", { "font-size": 12, fill: C.teal });
      TX(g2, 282, 318, "no", { "font-size": 12, fill: C.red });
      var g3 = S("g", { opacity: 0 }, g);
      panel(g3, 600, 104, 300, 300, "Cost & scope", C.ink);
      TX(g3, 624, 168, "no retraining, no new model", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(g3, 624, 192, "2 extra passes per image", { "font-size": 14, fill: C.sub });
      TX(g3, 624, 230, "works on DenseNet-BC-100", { "font-size": 13.5, fill: C.sub });
      TX(g3, 624, 252, "and WideResNet-28-10 / 40-4", { "font-size": 13.5, fill: C.sub });
      TX(g3, 624, 290, "params transfer across", { "font-size": 13.5, fill: C.dim });
      TX(g3, 624, 310, "validation sets (Table 3)", { "font-size": 13.5, fill: C.dim });
      TX(g3, 624, 348, "state of the art in 2018 -", { "font-size": 13, fill: C.teal });
      TX(g3, 624, 368, "still the classic OOD baseline", { "font-size": 13, fill: C.teal });
      var cnt = makeCounters(g, [
        { x: 170, label: "temperature T", c: C.blue },
        { x: 400, label: "perturbation epsilon", c: C.orange },
        { x: 630, label: "ODIN FPR @95% TPR", c: C.teal },
        { x: 850, label: "baseline FPR", c: C.red }
      ]);
      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.4));
        g2.setAttribute("opacity", ease((t - 0.3) / 0.4));
        g3.setAttribute("opacity", ease((t - 0.45) / 0.4));
        cnt.set(["1000", "0.0014", "4.3%", "34.7%"]);
        cnt.hide(ease((t - 0.6) / 0.3));
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["Overconfident on unknown images", "Knob 1: hot softmax (T=1000)", "Knob 2: uphill perturbation", "Why: U1 helps, U2 hurts", "FPR: 34.7% to 4.3%", "One threshold decides"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  ODIN: Enhancing the Reliability of Out-of-distribution Image Detection (Liang, Li, Srikant, ICLR 2018)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();