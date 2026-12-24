/* gan-neurips2014 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/gan-neurips2014.js.js"></script>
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — draw noise and fakes ============ */
  step("Step 1 — draw m noise vectors and m real examples: fresh i.i.d. minibatches every step.",
    "no Markov chains, no memory of past samples: both players see new draws each step",
    function (g) {
      var i, a = [];
      for (i = 0; i < 6; i++) a.push(S("circle", { cx: 70 + i * 26, cy: 150, r: 5, fill: C.purple, opacity: 0 }, g));
      a.push(TX(g, 60, 124, "z ~ uniform(m)", { "font-size": 14, fill: C.purple, opacity: 0 }));
      a.push(S("path", { d: "M230 150 L280 150", stroke: C.grey, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M280 144 L290 150 L280 156 z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 300, y: 124, width: 120, height: 52, rx: 8, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.8, opacity: 0 }, g));
      a.push(TX(g, 360, 156, "G (MLP)", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M420 150 L470 150", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M470 144 L480 150 L470 156 z", fill: C.teal, opacity: 0 }, g));
      for (i = 0; i < 6; i++) {
        a.push(S("rect", { x: 500 + (i % 3) * 60, y: 126 + Math.floor(i / 3) * 52, width: 48, height: 40, rx: 5, fill: "rgba(245,166,35,0.10)", stroke: C.orange, "stroke-width": 1.4, opacity: 0 }, g));
        a.push(TX(g, 524 + (i % 3) * 60, 152 + Math.floor(i / 3) * 52, "x~", { "font-size": 15, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 500, 246, "fake minibatch G(z)", { "font-size": 14, fill: C.orange, opacity: 0 }));
      for (i = 0; i < 6; i++) {
        a.push(S("rect", { x: 100 + i * 60, y: 286, width: 48, height: 40, rx: 5, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.4, opacity: 0 }, g));
        a.push(TX(g, 124 + i * 60, 312, "x", { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 480, 312, "real minibatch from data", { "font-size": 14, fill: C.blue, opacity: 0 }));
      a.push(TX(g, 60, 366, "one forward pass turns noise into a sample: sampling is cheap by construction", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "samples per minibatch m" },
        { x: 480, c: C.teal, label: "Markov chains" },
        { x: 760, c: C.blue, label: "networks G + D" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.018) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["6", "0", "2"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — train the discriminator ============ */
  step("Step 2 — ascend D: push its output toward 1 on real data and toward 0 on fakes.",
    "a sharp D is a precise distance meter: its confidence tells G exactly how far it is from p_data",
    function (g) {
      var i, a = [];
      a.push(TX(g, 60, 124, "max_D   sum 1/2 log D(x) + 1/2 log(1 - D(G(z)))", { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 60, 172, "D(x) on real:", { "font-size": 15, fill: C.teal, opacity: 0 }));
      a.push(S("rect", { x: 250, y: 156, width: 400, height: 26, rx: 5, fill: "rgba(238,243,248,0.05)", stroke: C.grey, "stroke-width": 1.2, opacity: 0 }, g));
      var fr = S("rect", { x: 250, y: 156, width: 0.001, height: 26, rx: 5, fill: C.teal, "fill-opacity": "0.8", opacity: 0 }, g);
      a.push(fr);
      a.push(TX(g, 662, 174, "1", { "font-size": 15, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 60, 218, "D(G(z)) on fake:", { "font-size": 15, fill: C.orange, opacity: 0 }));
      a.push(S("rect", { x: 250, y: 202, width: 400, height: 26, rx: 5, fill: "rgba(238,243,248,0.05)", stroke: C.grey, "stroke-width": 1.2, opacity: 0 }, g));
      var ff = S("rect", { x: 250, y: 202, width: 0.001, height: 26, rx: 5, fill: C.orange, "fill-opacity": "0.8", opacity: 0 }, g);
      a.push(ff);
      a.push(TX(g, 236, 220, "0", { "font-size": 15, fill: C.orange, "text-anchor": "end", opacity: 0 }));
      a.push(TX(g, 60, 272, "toy pixel:  p_data = 0.8,  p_g = 0.2   ->   D* = 0.8 / (0.8 + 0.2) = 0.8 (toy)", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(S("rect", { x: 60, y: 292, width: 240, height: 18, rx: 4, fill: C.teal, "fill-opacity": "0.7", opacity: 0 }, g));
      a.push(TX(g, 312, 306, "p_data 0.8 (toy)", { "font-size": 14, fill: C.teal, opacity: 0 }));
      a.push(S("rect", { x: 60, y: 320, width: 60, height: 18, rx: 4, fill: C.orange, "fill-opacity": "0.7", opacity: 0 }, g));
      a.push(TX(g, 132, 334, "p_g 0.2 (toy)", { "font-size": 14, fill: C.orange, opacity: 0 }));
      a.push(TX(g, 60, 372, "k = 1 discriminator ascent per generator step: the cheapest option in Algorithm 1", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "D* on toy pixel (toy)" },
        { x: 480, c: C.teal, label: "D(x) pushed toward" },
        { x: 760, c: C.orange, label: "D(G(z)) pushed toward" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.04) / 0.1, 0, 1));
          var e = ease(clamp((t - 0.2) / 0.5, 0, 1));
          fr.setAttribute("width", Math.max(400 * lerp(0.3, 0.9, e), 0.001));
          ff.setAttribute("width", Math.max(400 * lerp(0.8, 0.1, e), 0.001));
          cnt.set(t > 0.9 ? ["0.8", "1", "0"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — train the generator ============ */
  step("Step 3 — one generator step: D's judgments become G's training signal.",
    "experiments maximize log D(G(z)) (the non-saturating variant) on a fresh noise minibatch",
    function (g) {
      var i, a = [];
      a.push(S("rect", { x: 100, y: 150, width: 160, height: 60, rx: 8, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.8, opacity: 0 }, g));
      a.push(TX(g, 180, 186, "G", { "font-size": 20, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 620, y: 150, width: 160, height: 60, rx: 8, fill: "rgba(244,88,122,0.10)", stroke: C.red, "stroke-width": 1.8, opacity: 0 }, g));
      a.push(TX(g, 700, 186, "D", { "font-size": 20, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M260 170 L600 170", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M600 164 L612 170 L600 176 z", fill: C.orange, opacity: 0 }, g));
      a.push(TX(g, 430, 156, "fake samples G(z)", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M620 224 L268 224", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M268 218 L256 224 L268 230 z", fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, 440, 248, "gradient back: maximize log D(G(z))", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 620, y: 268, width: 160, height: 44, rx: 6, fill: "rgba(238,243,248,0.05)", stroke: C.grey, "stroke-width": 1.2, opacity: 0 }, g));
      var v1 = TX(g, 700, 296, "D(G(z)) = 0.2", { "font-size": 15, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var v2 = TX(g, 700, 296, "D(G(z)) = 0.8", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      a.push(v1); a.push(v2);
      a.push(TX(g, 100, 272, "D's confidence is G's loss surface", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 100, 296, "log 0.2 = -1.61  ->  log 0.8 = -0.22 (toy)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 100, 320, "SGD with momentum on both networks", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 366, "the generator improves by gradient, not by guessing", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "D(G(z)) toy before" },
        { x: 480, c: C.teal, label: "after G step (toy)" },
        { x: 760, c: C.blue, label: "G step (non-saturating)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) {
            if (a[i] === v1) { a[i].setAttribute("opacity", clamp((t - 0.25) / 0.1, 0, 1) * clamp((0.65 - t) / 0.1, 0, 1)); continue; }
            if (a[i] === v2) { a[i].setAttribute("opacity", clamp((t - 0.6) / 0.1, 0, 1)); continue; }
            a[i].setAttribute("opacity", clamp((t - i * 0.05) / 0.1, 0, 1));
          }
          cnt.set(t > 0.9 ? ["0.2", "0.8", "1"] : ["", "", ""]);
        }
      };
    });
  /* ============ scene 4 — the equilibrium ============ */
  step("Step 4 — repeat until D outputs 1/2 everywhere: G has matched p_data and D has no information left.",
    "the 1/2 output is the paper's proof target: a built-in stopping signal that needs no external metric",
    function (g) {
      var i, a = [];
      a.push(S("path", { d: "M260 320 C 340 160, 420 160, 500 320", fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g));
      a.push(S("path", { d: "M260 320 C 340 160, 420 160, 500 320", fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g));
      a.push(TX(g, 300, 350, "p_g and p_data overlap exactly (toy match)", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 620, 150, "V = -log 4 = -1.39", { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 620, 200, "1/2", { "font-size": 44, "font-weight": 800, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 700, 200, "D stuck at a coin flip", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(S("rect", { x: 620, y: 226, width: 240, height: 18, rx: 5, fill: "rgba(238,243,248,0.05)", stroke: C.grey, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(S("line", { x1: 740, y1: 222, x2: 740, y2: 248, stroke: C.teal, "stroke-width": 3, opacity: 0 }, g));
      a.push(TX(g, 620, 238, "0", { "font-size": 14, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      a.push(TX(g, 872, 238, "1", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 620, 292, "mean D over samples = 0.5  ->  stop()", { "font-size": 15, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 620, 318, "no external metric needed to know when training is done", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 372, "when G matches p_data the game's optimum is reached: V hits -log 4", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "D output everywhere" },
        { x: 480, c: C.purple, label: "V = -log 4" },
        { x: 760, c: C.blue, label: "information left in D" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.05) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["0.5", "-1.39", "0"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — sample and score ============ */
  step("Step 5 — sample with one forward pass per draw, then score via a Gaussian Parzen window.",
    "no tractable density exists: likelihood must be estimated from uncorrelated, non cherry-picked samples",
    function (g) {
      var i, a = [];
      for (i = 0; i < 4; i++) a.push(S("circle", { cx: 70, cy: 140 + i * 44, r: 5, fill: C.purple, opacity: 0 }, g));
      a.push(TX(g, 60, 116, "z draws", { "font-size": 14, fill: C.purple, opacity: 0 }));
      a.push(S("path", { d: "M90 200 L130 200", stroke: C.grey, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("rect", { x: 140, y: 176, width: 90, height: 48, rx: 8, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(TX(g, 185, 206, "G", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      for (i = 0; i < 4; i++) {
        a.push(S("path", { d: "M230 " + (140 + i * 44) + " L280 " + (140 + i * 44), stroke: C.teal, "stroke-width": 1.8, opacity: 0 }, g));
        a.push(S("rect", { x: 290, y: 122 + i * 44, width: 110, height: 36, rx: 5, fill: "rgba(245,166,35,0.10)", stroke: C.orange, "stroke-width": 1.3, opacity: 0 }, g));
        a.push(TX(g, 345, 146 + i * 44, "sample " + (i + 1), { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, 416, 146 + i * 44, "1 forward pass", { "font-size": 14, fill: C.dim, opacity: 0 }));
      }
      var dots = mulberry32(11);
      for (i = 0; i < 14; i++) a.push(S("circle", { cx: 180 + dots() * 340, cy: 316 + dots() * 30, r: 3.5, fill: C.grey, opacity: 0 }, g));
      a.push(S("path", { d: "M180 352 C 260 352, 280 300, 340 300 C 400 300, 420 352, 520 352", fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(TX(g, 560, 300, "Parzen window: fit Gaussians on samples,", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 560, 322, "score the held-out test set", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 60, 372, "uncorrelated draws, not cherry-picked: the score reflects the true generator", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "forward passes per sample" },
        { x: 480, c: C.red, label: "cherry-picked samples" },
        { x: 760, c: C.purple, label: "draws" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["1", "0", "i.i.d."] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 6 — headline: Parzen log-likelihood on MNIST ============ */
  step("Step 6 — MNIST Parzen-window log-likelihood: adversarial nets lead the table.",
    "Table 1: higher is better; stacked CAE leads on TFD, the adversarial game leads on MNIST",
    function (g) {
      var i, a = [], bars = [];
      var models = ["Deep Boltzmann machine", "Stacked CAE", "Deep GSN", "Adversarial nets"];
      var vals = [138, 121, 214, 225], txts = ["138 ± 2", "121 ± 1.6", "214 ± 1.1", "225 ± 2"];
      var cols = [C.grey, C.grey, C.blue, C.teal];
      TX(g, 60, 124, "Parzen-window log-likelihood, MNIST (higher better)", { "font-size": 15, fill: C.sub, opacity: 0 });
      for (i = 0; i < 4; i++) {
        var y = 164 + i * 52;
        a.push(TX(g, 250, y + 6, models[i], { "font-size": 15, fill: cols[i], "text-anchor": "end", "font-weight": i === 3 ? 700 : 400, opacity: 0 }));
        var w = vals[i] / 230 * 400;
        var br = S("rect", { x: 260, y: y - 16, width: 0.001, height: 22, rx: 4, fill: cols[i], "fill-opacity": "0.8", opacity: 0 }, g);
        bars.push({ r: br, w: w });
        a.push(br);
        a.push(TX(g, 260 + w + 10, y + 2, txts[i], { "font-size": 14, fill: C.sub, opacity: 0 }));
      }
      a.push(TX(g, 60, 372, "adversarial nets 225 ± 2 lead MNIST; stacked CAE leads TFD with 2110 ± 50", { "font-size": 14, fill: C.teal, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "MNIST Parzen ± 2" },
        { x: 480, c: C.blue, label: "MNIST Deep GSN ± 1.1" },
        { x: 760, c: C.grey, label: "TFD stacked CAE ± 50" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.1, 0, 1));
          for (i = 0; i < bars.length; i++) {
            bars[i].r.setAttribute("width", Math.max(bars[i].w * ease(clamp((t - 0.15 - i * 0.08) / 0.4, 0, 1)), 0.001));
          }
          cnt.set(t > 0.9 ? ["225", "214", "2110"] : ["", "", ""]);
        }
      };
    });


  /* ============ mount ============ */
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
    TX(svg, 40, 54, "GANs: two networks in a minimax game", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Generator forges samples, discriminator judges; at equilibrium D outputs 1/2 and V = -log 4", { "font-size": 17, fill: C.sub });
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