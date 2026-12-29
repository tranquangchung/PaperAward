/* DiffWave (Kong et al., ICLR 2021): speech waveform generation as iterative denoising — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared across PaperAward anims (see best-rq-icml2022.js).
 * Usage: <script src="assets/anim/diffwave-iclr2021.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- local helper: a speech-like wave polyline ---------- */
  function wavePath(x0, y0, w, amp, seed) {
    var rnd = mulberry32(seed), pts = [], x, y, ph = rnd() * 6;
    for (x = 0; x <= w; x += 4) {
      y = y0 - amp * (0.6 * Math.sin(x / 11 + ph) + 0.3 * Math.sin(x / 4.7 + ph * 2) + 0.15 * Math.sin(x / 2.3));
      pts.push(x0 + x + "," + y.toFixed(1));
    }
    return pts.join(" ");
  }

  /* ---- Scene 1: the forward process — noise, step by step (Eqs 1-3) ---- */
  step("Forward process (fixed, never learned): each step shrinks the waveform by sqrt(1-beta_t) and adds Gaussian noise. After T steps the speech is pure static — and every intermediate x_t has a closed form.",
    "beta_t: linear schedule, 1e-4 to 0.05 (T<=50) or 0.02 (T=200) · q(x_t|x_{t-1}) = N(sqrt(1-beta_t) x_{t-1}, beta_t I)",
    function (g) {
      var panels = [], arrows = [], i, px, py = 165, pw = 150, ph = 96;
      var labels = ["x₀ clean", "x₁", "x₂", "x₃", "xₜ = static"];
      for (i = 0; i < 5; i++) {
        px = 55 + i * 180;
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: px, y: py, width: pw, height: ph, rx: 8, fill: "#10161d", stroke: C.line }, grp);
        var cy = py + ph / 2;
        S("polyline", { points: wavePath(px + 8, cy, pw - 16, 30 - i * 4, 100 + i), fill: "none", stroke: i === 4 ? C.dim : C.teal, "stroke-width": 2 }, grp);
        var rnd = mulberry32(500 + i), dots = [], d;
        for (d = 0; d < i * 30; d++) {
          dots.push(S("circle", { cx: px + 6 + rnd() * (pw - 12), cy: py + 6 + rnd() * (ph - 12), r: 1.6, fill: C.sub, opacity: 0.25 + 0.55 * rnd() }, grp));
        }
        TX(grp, px + pw / 2, py + ph + 24, labels[i], { "text-anchor": "middle", "font-size": 14, fill: i === 4 ? C.sub : C.ink });
        panels.push(grp);
        if (i < 4) {
          arrows.push(arrow(g, px + pw + 4, cy, 18, C.blue, 2.5));
        }
      }
      TX(g, 480, 130, "forward process — t = 0 … T, fixed schedule", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      var note = TX(g, 480, 340, "Closed form:  xₜ = √ᾱₜ · x₀ + √(1−ᾱₜ) · ε,   ε ~ N(0, I)", { "text-anchor": "middle", "font-size": 19, "font-weight": 700, fill: C.ink, opacity: 0 });
      var note2 = TX(g, 480, 372, "So training never simulates the chain — it noises one random step and calls it a day.", { "text-anchor": "middle", "font-size": 14.5, fill: C.sub, opacity: 0 });
      var chip = S("g", { opacity: 0 }, g);
      S("rect", { x: 300, y: 404, width: 360, height: 44, rx: 10, fill: "#12271f", stroke: C.teal, "stroke-width": 1.5 }, chip);
      TX(chip, 480, 431, "ᾱₜ = ∏ₛ αₛ  keeps the signal until step T", { "text-anchor": "middle", "font-size": 14.5, fill: C.teal });
      return {
        update: function (e) {
          var i2;
          for (i2 = 0; i2 < 5; i2++) {
            panels[i2].setAttribute("opacity", clamp((e - i2 * 0.14) / 0.1, 0, 1));
          }
          for (i2 = 0; i2 < 4; i2++) {
            arrows[i2].grow(clamp((e - 0.24 - i2 * 0.14) / 0.08, 0, 1));
          }
          note.setAttribute("opacity", clamp((e - 0.6) / 0.12, 0, 1));
          note2.setAttribute("opacity", clamp((e - 0.7) / 0.12, 0, 1));
          chip.setAttribute("opacity", clamp((e - 0.82) / 0.12, 0, 1));
        }
      };
    });

  /* ---- Scene 2: training with the simple loss (Algorithms 1, Eqs 6-7) ---- */
  step("Training: pick a random step t, noise the waveform in closed form, and regress the network's noise prediction onto the truth — plain unweighted L2, uniform t, no discriminator.",
    "L = E‖ε − ε_θ(√ᾱₜx₀ + √(1−ᾱₜ)ε, t)‖² · the ELBO's kappa_t weights are dropped — it trained better",
    function (g) {
      /* top pipeline */
      var boxes = [];
      function panel(x, w, title, sub, seed, noisy) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 140, width: w, height: 92, rx: 8, fill: "#10161d", stroke: C.line }, grp);
        var cy = 140 + 46;
        S("polyline", { points: wavePath(x + 8, cy, w - 16, 26, seed), fill: "none", stroke: C.teal, "stroke-width": 2 }, grp);
        if (noisy) {
          var rnd = mulberry32(seed + 7), d;
          for (d = 0; d < 46; d++) S("circle", { cx: x + 6 + rnd() * (w - 12), cy: 146 + rnd() * 80, r: 1.5, fill: C.sub, opacity: 0.3 + 0.5 * rnd() }, grp);
        }
        TX(grp, x + w / 2, 128, title, { "text-anchor": "middle", "font-size": 14.5, "font-weight": 700, fill: C.ink });
        TX(grp, x + w / 2, 252, sub, { "text-anchor": "middle", "font-size": 12.5, fill: C.dim });
        boxes.push(grp);
        return grp;
      }
      panel(50, 170, "x₀  clean waveform", "L = 16,000 samples (1 s @16 kHz)", 21, false);
      var b1 = arrow(g, 226, 186, 30, C.blue, 2.5);
      var nb = S("g", { opacity: 0 }, g);
      S("rect", { x: 262, y: 152, width: 150, height: 68, rx: 10, fill: "#131f2e", stroke: C.blue, "stroke-width": 1.5 }, nb);
      TX(nb, 337, 180, "noise at step t", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.blue });
      TX(nb, 337, 202, "t ~ U{1..T},  ε ~ N(0,I)", { "text-anchor": "middle", "font-size": 12 });
      boxes.push(nb);
      var b2 = arrow(g, 418, 186, 30, C.blue, 2.5);
      panel(454, 190, "xₜ  noised waveform", "√ᾱₜ·x₀ + √(1−ᾱₜ)·ε", 33, true);
      var b3 = arrow(g, 650, 186, 30, C.teal, 2.5);
      var net = S("g", { opacity: 0 }, g);
      S("rect", { x: 686, y: 152, width: 130, height: 68, rx: 10, fill: "#12271f", stroke: C.teal, "stroke-width": 1.5 }, net);
      TX(net, 751, 180, "εθ(xₜ, t)", { "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: C.teal });
      TX(net, 751, 202, "denoiser network", { "text-anchor": "middle", "font-size": 12 });
      boxes.push(net);
      var b4 = arrow(g, 822, 186, 26, C.teal, 2.5);
      var pred = TX(g, 880, 192, "ε̂", { "text-anchor": "middle", "font-size": 24, "font-weight": 800, fill: C.teal, opacity: 0 });
      /* loss gauge */
      var lg = S("g", { opacity: 0 }, g);
      TX(lg, 120, 316, "loss  ‖ε − ε̂‖²", { "font-size": 16, "font-weight": 700, fill: C.ink });
      S("rect", { x: 120, y: 330, width: 420, height: 26, rx: 6, fill: "#10161d", stroke: C.line }, lg);
      var bar = S("rect", { x: 122, y: 332, width: 416, height: 22, rx: 5, fill: C.red }, lg);
      var lossTx = TX(lg, 560, 350, "", { "font-size": 16, "font-weight": 700, fill: C.orange });
      TX(lg, 120, 386, "uniform over t — no κₜ weighting, no adversarial game", { "font-size": 13.5, fill: C.sub });
      var chip = S("g", { opacity: 0 }, g);
      S("rect", { x: 640, y: 300, width: 280, height: 96, rx: 12, fill: "#12271f", stroke: C.teal, "stroke-width": 1.5 }, chip);
      TX(chip, 780, 332, "one gradient step", { "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: C.teal });
      TX(chip, 780, 358, "per (x₀, ε, t) triple —", { "text-anchor": "middle", "font-size": 13 });
      TX(chip, 780, 378, "regression, nothing else", { "text-anchor": "middle", "font-size": 13 });
      var note = TX(g, 480, 452, "The 'simple loss': drop the ELBO's weights, spread capacity evenly across noise levels — and it trained better.", { "text-anchor": "middle", "font-size": 14.5, fill: C.sub, opacity: 0 });
      return {
        update: function (e) {
          var e1 = ease(e);
          boxes[0].setAttribute("opacity", clamp(e1 / 0.1, 0, 1));
          boxes[1].setAttribute("opacity", clamp((e1 - 0.12) / 0.1, 0, 1));
          boxes[2].setAttribute("opacity", clamp((e1 - 0.24) / 0.1, 0, 1));
          boxes[3].setAttribute("opacity", clamp((e1 - 0.38) / 0.1, 0, 1));
          b1.grow(clamp((e1 - 0.1) / 0.08, 0, 1));
          b2.grow(clamp((e1 - 0.22) / 0.08, 0, 1));
          b3.grow(clamp((e1 - 0.36) / 0.08, 0, 1));
          b4.grow(clamp((e1 - 0.46) / 0.08, 0, 1));
          pred.setAttribute("opacity", clamp((e1 - 0.5) / 0.08, 0, 1));
          lg.setAttribute("opacity", clamp((e1 - 0.55) / 0.1, 0, 1));
          var lv = lerp(0.92, 0.11, ease(clamp((e - 0.58) / 0.34, 0, 1)));
          bar.setAttribute("width", Math.max(6, 416 * lv));
          bar.setAttribute("fill", lv > 0.5 ? C.red : lv > 0.25 ? C.orange : C.teal);
          lossTx.textContent = lv.toFixed(2);
          chip.setAttribute("opacity", clamp((e - 0.86) / 0.1, 0, 1));
          note.setAttribute("opacity", clamp((e - 0.88) / 0.1, 0, 1));
        }
      };
    });

  /* ---- Scene 3: the denoiser network (Figure 2) ---- */
  step("The denoiser ε_θ(xₜ, t): a bidirectional dilated-conv residual stack (WaveNet's backbone, minus causality). The step t enters every layer via an FC embedding; mel or label conditioning is added as bias.",
    "30 residual layers · kernel 3 · dilation cycle [1,2,…,512] in blocks · skips summed · gated-tanh after the biased conv",
    function (g) {
      var layers = [], i, ly, TOP = 128, LH = 36, GAP = 12;
      for (i = 0; i < 6; i++) {
        ly = TOP + i * (LH + GAP);
        var lr = S("rect", { x: 340, y: ly, width: 280, height: LH, rx: 8, fill: "#131f2e", stroke: C.line, "stroke-width": 1.2 }, g);
        TX(g, 480, ly + 23, i === 5 ? "res. layer 30 · dilations …512" : "res. layer " + (i + 1) + " · dilated conv (bidir.)",
          { "text-anchor": "middle", "font-size": 13.5, fill: C.ink });
        layers.push(lr);
      }
      /* skip line on the right */
      var skip = S("path", { d: "M628 " + (TOP + LH / 2) + " H664 V" + (TOP + 5 * (LH + GAP) + LH / 2) + " H632", fill: "none", stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0 }, g);
      TX(g, 664, 112, "skips", { "text-anchor": "middle", "font-size": 12.5, fill: C.blue });
      TX(g, 664, 126, "summed", { "text-anchor": "middle", "font-size": 12.5, fill: C.blue });
      /* left: t embedding */
      var temb = S("g", { opacity: 0 }, g);
      S("rect", { x: 70, y: 150, width: 190, height: 56, rx: 10, fill: "#131f2e", stroke: C.orange, "stroke-width": 1.5 }, temb);
      TX(temb, 165, 174, "t → sinusoidal", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(temb, 165, 194, "128-d embedding", { "text-anchor": "middle", "font-size": 12 });
      var fcb = S("g", { opacity: 0 }, g);
      S("rect", { x: 70, y: 232, width: 190, height: 48, rx: 10, fill: "#131f2e", stroke: C.orange, "stroke-width": 1.2 }, fcb);
      TX(fcb, 165, 252, "FC ×3", { "text-anchor": "middle", "font-size": 13.5, "font-weight": 700, fill: C.orange });
      TX(fcb, 165, 270, "2 shared + per-layer", { "text-anchor": "middle", "font-size": 11.5 });
      S("line", { x1: 165, y1: 206, x2: 165, y2: 230, stroke: C.orange, "stroke-width": 2 }, g);
      var tembLines = [], li;
      for (li = 0; li < 6; li++) {
        tembLines.push(S("line", { x1: 260, y1: 256, x2: 336, y2: TOP + li * (LH + GAP) + LH / 2, stroke: C.orange, "stroke-width": 1.4, opacity: 0 }, g));
      }
      /* right: conditioners */
      var mel = S("g", { opacity: 0 }, g);
      S("rect", { x: 700, y: 140, width: 200, height: 52, rx: 10, fill: "#131f2e", stroke: C.teal, "stroke-width": 1.5 }, mel);
      TX(mel, 800, 162, "mel → upsample ×256", { "text-anchor": "middle", "font-size": 13.5, "font-weight": 700, fill: C.teal });
      TX(mel, 800, 182, "2 transposed convs, ×16 stride", { "text-anchor": "middle", "font-size": 11 });
      var lab = S("g", { opacity: 0 }, g);
      S("rect", { x: 700, y: 206, width: 200, height: 44, rx: 10, fill: "#131f2e", stroke: C.teal, "stroke-width": 1.2 }, lab);
      TX(lab, 800, 233, "label embedding (128-d)", { "text-anchor": "middle", "font-size": 13, fill: C.teal });
      var cb = S("g", { opacity: 0 }, g);
      S("rect", { x: 700, y: 264, width: 200, height: 44, rx: 10, fill: "#12271f", stroke: C.teal, "stroke-width": 1.5 }, cb);
      TX(cb, 800, 284, "1×1 conv → 2C bias", { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: C.teal });
      TX(cb, 800, 300, "added before gated-tanh", { "text-anchor": "middle", "font-size": 11 });
      S("line", { x1: 800, y1: 192, x2: 800, y2: 206, stroke: C.teal, "stroke-width": 1.6 }, g);
      S("line", { x1: 800, y1: 250, x2: 800, y2: 264, stroke: C.teal, "stroke-width": 1.6 }, g);
      var cLines = [], ci;
      for (ci = 0; ci < 6; ci++) {
        cLines.push(S("line", { x1: 696, y1: 286, x2: 624, y2: TOP + ci * (LH + GAP) + LH / 2, stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      }
      var note1 = TX(g, 480, 424, "one stack, two plug-in conditioners — vocoder (mel), conditional (label), or neither (unconditional)", { "text-anchor": "middle", "font-size": 14.5, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 480, 452, "causal masking was tried and lost: diffusion needs no causality", { "text-anchor": "middle", "font-size": 13.5, fill: C.dim, opacity: 0 });
      return {
        update: function (e) {
          var e1 = ease(e), li2;
          temb.setAttribute("opacity", clamp(e1 / 0.12, 0, 1));
          fcb.setAttribute("opacity", clamp((e1 - 0.1) / 0.12, 0, 1));
          mel.setAttribute("opacity", clamp((e1 - 0.16) / 0.12, 0, 1));
          lab.setAttribute("opacity", clamp((e1 - 0.22) / 0.1, 0, 1));
          cb.setAttribute("opacity", clamp((e1 - 0.28) / 0.1, 0, 1));
          for (li2 = 0; li2 < 6; li2++) {
            var on = clamp((e1 - 0.34 - li2 * 0.05) / 0.06, 0, 1);
            layers[li2].setAttribute("stroke", on > 0.5 ? C.orange : C.line);
            layers[li2].setAttribute("fill", on > 0.5 ? "#1a2433" : "#131f2e");
            tembLines[li2].setAttribute("opacity", on * 0.8);
            cLines[li2].setAttribute("opacity", on * 0.8);
          }
          skip.setAttribute("opacity", clamp((e1 - 0.66) / 0.1, 0, 1));
          note1.setAttribute("opacity", clamp((e1 - 0.74) / 0.1, 0, 1));
          note2.setAttribute("opacity", clamp((e1 - 0.82) / 0.1, 0, 1));
        }
      };
    });  /* ---- Scene 4: receptive field — why the chain sees the whole utterance ---- */
  step("Why diffusion hears the whole second: one dilated pass covers only r = 6,139 samples (0.38 s of 1 s), but a consistent utterance needs r >= 2L — and the reverse process composes T passes, up to T x r.",
    "r = (k−1)·Σdᵢ+1 · k=3 · 30 layers · dilation cycle [1,2,…,512]",
    function (g) {
      TX(g, 480, 118, "one pass sees 0.38 s — the chain sees the whole second", { "text-anchor": "middle", "font-size": 15.5, "font-weight": 700, fill: C.ink });
      /* utterance bar */
      var bar = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 150, width: 800, height: 56, rx: 6, fill: "#10161d", stroke: C.line }, bar);
      S("polyline", { points: wavePath(88, 178, 784, 20, 77), fill: "none", stroke: C.sub, "stroke-width": 1.8 }, bar);
      TX(bar, 480, 230, "xₜ · L = 16,000 samples · 1 s @16 kHz", { "text-anchor": "middle", "font-size": 13.5, fill: C.sub });
      /* sliding receptive-field window: 6139/16000 * 800 = 307 px */
      var win = S("rect", { x: 80, y: 150, width: 307, height: 56, rx: 6, fill: C.teal, "fill-opacity": 0.16, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var winTx = TX(g, 233, 140, "r = 6,139 · 0.38 s", { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 });
      /* accumulation rows */
      TX(g, 100, 292, "reverse process — every step composes one more pass:", { "font-size": 14, fill: C.sub });
      var rows = [], fills = [], rowTx = [], ry, ri;
      var rlab = ["1 pass · 6,139 (0.38 s)", "2 passes · 12,278 (0.77 s)", "T = 200 passes · 1.2M ≫ 2L = 32,000"];
      for (ri = 0; ri < 3; ri++) {
        ry = 306 + ri * 34;
        rows.push(S("rect", { x: 100, y: ry, width: 760, height: 24, rx: 5, fill: "#10161d", stroke: C.line }, g));
        fills.push(S("rect", { x: 100, y: ry, width: 0, height: 24, rx: 5, fill: C.teal, "fill-opacity": 0.55 }, g));
        rowTx.push(TX(g, 110, ry + 16, rlab[ri], { "font-size": 12.5, fill: C.ink, opacity: 0 }));
      }
      var note = TX(g, 480, 442, "need r ≥ 2L for a consistent utterance — one pass gives 38%; the T-step chain multiplies the field", { "text-anchor": "middle", "font-size": 14.5, fill: C.sub, opacity: 0 });
      return {
        update: function (e) {
          bar.setAttribute("opacity", clamp(e / 0.1, 0, 1));
          var p = ease(clamp((e - 0.14) / 0.4, 0, 1));
          var wx = 80 + p * (573 - 80);
          win.setAttribute("x", wx);
          win.setAttribute("opacity", clamp((e - 0.12) / 0.08, 0, 1));
          winTx.setAttribute("x", wx + 153);
          winTx.setAttribute("opacity", clamp((e - 0.12) / 0.08, 0, 1));
          var f = [clamp((e - 0.56) / 0.12, 0, 1), clamp((e - 0.68) / 0.12, 0, 1), clamp((e - 0.8) / 0.14, 0, 1)];
          fills[0].setAttribute("width", 760 * 0.38 * ease(f[0]));
          fills[1].setAttribute("width", 760 * 0.76 * ease(f[1]));
          fills[2].setAttribute("width", 760 * ease(f[2]));
          for (var i = 0; i < 3; i++) rowTx[i].setAttribute("opacity", clamp((f[i] - 0.4) / 0.3, 0, 1));
          note.setAttribute("opacity", clamp((e - 0.9) / 0.08, 0, 1));
        }
      };
    });

  /* ---- Scene 5: fast sampling — 200 steps collapse to 6 ---- */
  step("Fast sampling: the same network runs the reverse chain in 6 steps instead of 200 — near-identical MOS, and generation flips from ~500× slower than real-time (WaveNet) to 3.5× faster than real-time.",
    "BASE 50→6 · MOS 4.37±0.07 vs 4.38±0.08 · 5.6× real-time — LARGE 200→6 · 4.42±0.09 vs 4.44±0.07 · 3.5× real-time (V100)",
    function (g) {
      TX(g, 480, 120, "the same reverse chain — but 6 steps instead of 200", { "text-anchor": "middle", "font-size": 15.5, "font-weight": 700, fill: C.ink });
      /* 200-tick timeline */
      var ticks = S("g", { opacity: 0 }, g), i, x;
      for (i = 0; i < 200; i++) {
        x = 80 + i * 4;
        S("line", { x1: x, y1: 148, x2: x, y2: 164, stroke: C.dim, "stroke-width": 1 }, ticks);
      }
      S("line", { x1: 80, y1: 156, x2: 880, y2: 156, stroke: C.line, "stroke-width": 1 }, ticks);
      TX(ticks, 80, 138, "t = 200 · static", { "font-size": 12.5, fill: C.sub });
      TX(ticks, 880, 138, "t = 0 · speech", { "text-anchor": "end", "font-size": 12.5, fill: C.sub });
      var mk = S("line", { x1: 80, y1: 142, x2: 80, y2: 172, stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);
      var mkTx = TX(g, 80, 190, "step 1 / 6", { "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: C.teal, opacity: 0 });
      /* 6 boxes: noise -> speech */
      var boxes = [], arrows = [], bx, bi;
      var amp = [2, 7, 13, 19, 24, 29], dots = [70, 46, 28, 14, 6, 0];
      for (bi = 0; bi < 6; bi++) {
        bx = 75 + bi * 140;
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: bx, y: 268, width: 110, height: 96, rx: 8, fill: "#10161d", stroke: bi === 5 ? C.teal : C.line, "stroke-width": bi === 5 ? 2 : 1.2 }, grp);
        TX(grp, bx + 55, 258, String(bi + 1), { "text-anchor": "middle", "font-size": 12, fill: C.dim });
        if (amp[bi] > 3) S("polyline", { points: wavePath(bx + 8, 316, 94, amp[bi], 300 + bi), fill: "none", stroke: bi >= 4 ? C.teal : C.sub, "stroke-width": 1.8 }, grp);
        var rnd = mulberry32(900 + bi), d;
        for (d = 0; d < dots[bi]; d++) S("circle", { cx: bx + 6 + rnd() * 98, cy: 274 + rnd() * 84, r: 1.5, fill: C.sub, opacity: 0.25 + 0.5 * rnd() }, grp);
        boxes.push(grp);
        if (bi < 5) arrows.push(arrow(g, bx + 114, 316, 22, C.blue, 2));
      }
      TX(g, 130, 388, "x₂₀₀ · static", { "text-anchor": "middle", "font-size": 12.5, fill: C.sub });
      TX(g, 830, 388, "x₀ · speech", { "text-anchor": "middle", "font-size": 12.5, fill: C.teal });
      var chip = S("g", { opacity: 0 }, g);
      S("rect", { x: 230, y: 410, width: 500, height: 58, rx: 10, fill: "#12271f", stroke: C.teal, "stroke-width": 1.5 }, chip);
      TX(chip, 480, 434, "LARGE: 200 → 6 steps · MOS 4.42 vs 4.44 · 3.5× real-time", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(chip, 480, 456, "BASE: 50 → 6 · MOS 4.37 vs 4.38 · 5.6× real-time (V100)", { "text-anchor": "middle", "font-size": 12.5, fill: C.sub });
      return {
        update: function (e) {
          ticks.setAttribute("opacity", clamp(e / 0.08, 0, 1));
          var p = ease(clamp((e - 0.12) / 0.4, 0, 1));
          mk.setAttribute("x1", 80 + p * 800);
          mk.setAttribute("x2", 80 + p * 800);
          mk.setAttribute("opacity", clamp((e - 0.1) / 0.06, 0, 1));
          mkTx.setAttribute("x", 80 + p * 800);
          mkTx.setAttribute("opacity", clamp((e - 0.1) / 0.06, 0, 1));
          mkTx.textContent = "step " + Math.min(6, 1 + Math.floor(p * 6)) + " / 6";
          for (var bi2 = 0; bi2 < 6; bi2++) {
            var on = clamp((e - 0.54 - bi2 * 0.05) / 0.06, 0, 1);
            boxes[bi2].setAttribute("opacity", on);
            if (bi2 < 5) arrows[bi2].grow(clamp((e - 0.56 - bi2 * 0.05) / 0.05, 0, 1));
          }
          chip.setAttribute("opacity", clamp((e - 0.88) / 0.1, 0, 1));
        }
      };
    });

  /* ---- Scene 6: headline results (Tables 1 & 2) ---- */
  step("The headline: on vocoding, DiffWave matches WaveNet's MOS (4.44 vs 4.43) at 2.6M parameters; on unconditional generation it beats WaveGAN and WaveNet by a mile — and the 6-step sampler is 3.5× faster than real-time.",
    "Table 1 (LJSpeech, 16 kHz vocoding MOS) · Table 2 (Speech Commands unconditional MOS) · speed on V100, no engineered kernels",
    function (g) {
      var BASE = 380, TOP = 160, H = BASE - TOP;
      function vbar(x, v, lo, hi, color, name, vlab, nameFill) {
        var h = (v - lo) / (hi - lo) * H;
        var r = S("rect", { x: x, y: BASE, width: 44, height: 0, rx: 3, fill: color }, g);
        var vt = TX(g, x + 22, BASE - h - 6, vlab, { "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: color, opacity: 0 });
        TX(g, x + 22, 400, name, { "text-anchor": "middle", "font-size": 10.5, fill: nameFill || C.sub });
        return { r: r, vt: vt, h: h };
      }
      /* left panel: vocoding MOS, axis 4.0-4.6 (truncated) */
      TX(g, 240, 140, "Vocoding MOS · LJSpeech (Table 1) — axis starts at 4.0", { "text-anchor": "middle", "font-size": 14.5, "font-weight": 700, fill: C.ink });
      var gv, gy;
      for (gv = 4.0; gv <= 4.61; gv += 0.2) {
        gy = BASE - (gv - 4.0) / 0.6 * H;
        S("line", { x1: 60, y1: gy, x2: 424, y2: gy, stroke: "#1a222c", "stroke-width": 1 }, g);
        TX(g, 52, gy + 4, gv.toFixed(1), { "text-anchor": "end", "font-size": 11, fill: C.dim });
      }
      S("line", { x1: 60, y1: TOP, x2: 60, y2: BASE, stroke: C.line, "stroke-width": 1.5 }, g);
      var L = [];
      L.push(vbar(70, 4.43, 4.0, 4.6, C.blue, "WaveNet", "4.43"));
      L.push(vbar(130, 4.40, 4.0, 4.6, C.blue, "WaveFlow", "4.40"));
      L.push(vbar(190, 4.33, 4.0, 4.6, C.blue, "WaveGlow", "4.33"));
      L.push(vbar(250, 4.42, 4.0, 4.6, C.teal, "DW 6-step", "4.42", C.teal));
      L.push(vbar(310, 4.44, 4.0, 4.6, C.teal, "DW LARGE", "4.44", C.teal));
      L.push(vbar(370, 4.52, 4.0, 4.6, C.orange, "GT", "4.52", C.orange));
      /* right panel: unconditional MOS, axis 0-4 */
      TX(g, 714, 140, "Unconditional MOS · Speech Commands (Table 2)", { "text-anchor": "middle", "font-size": 14.5, "font-weight": 700, fill: C.ink });
      for (gv = 0; gv <= 4.01; gv += 1) {
        gy = BASE - gv / 4 * H;
        S("line", { x1: 552, y1: gy, x2: 884, y2: gy, stroke: "#1a222c", "stroke-width": 1 }, g);
        TX(g, 546, gy + 4, String(gv), { "text-anchor": "end", "font-size": 11, fill: C.dim });
      }
      S("line", { x1: 552, y1: TOP, x2: 552, y2: BASE, stroke: C.line, "stroke-width": 1.5 }, g);
      var R = [];
      function rbar(x, v, color, name, vlab, nameFill) {
        var h = v / 4 * H;
        var r = S("rect", { x: x, y: BASE, width: 56, height: 0, rx: 3, fill: color }, g);
        var vt = TX(g, x + 28, BASE - h - 6, vlab, { "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: color, opacity: 0 });
        TX(g, x + 28, 400, name, { "text-anchor": "middle", "font-size": 10.5, fill: nameFill || C.sub });
        return { r: r, vt: vt, h: h };
      }
      R.push(rbar(560, 1.43, C.blue, "WaveNet-256", "1.43"));
      R.push(rbar(644, 2.03, C.blue, "WaveGAN", "2.03"));
      R.push(rbar(728, 3.39, C.teal, "DiffWave", "3.39", C.teal));
      R.push(rbar(812, 3.72, C.orange, "real speech", "3.72", C.orange));
      /* speed chip */
      var chip = S("g", { opacity: 0 }, g);
      S("rect", { x: 210, y: 420, width: 540, height: 52, rx: 10, fill: "#12271f", stroke: C.teal, "stroke-width": 1.5 }, chip);
      TX(chip, 480, 442, "DiffWave 6-step ≈ full chain: MOS 4.42 vs 4.44 · 2.6M params", { "text-anchor": "middle", "font-size": 13.5, "font-weight": 700, fill: C.teal });
      TX(chip, 480, 462, "3.5× real-time (LARGE) · WaveNet ≈ 500× slower than real-time", { "text-anchor": "middle", "font-size": 12.5, fill: C.sub });
      return {
        update: function (e) {
          var i, on;
          for (i = 0; i < 6; i++) {
            on = ease(clamp((e - 0.06 - i * 0.055) / 0.09, 0, 1));
            L[i].r.setAttribute("height", L[i].h * on);
            L[i].r.setAttribute("y", BASE - L[i].h * on);
            L[i].vt.setAttribute("opacity", on);
          }
          for (i = 0; i < 4; i++) {
            on = ease(clamp((e - 0.44 - i * 0.06) / 0.09, 0, 1));
            R[i].r.setAttribute("height", R[i].h * on);
            R[i].r.setAttribute("y", BASE - R[i].h * on);
            R[i].vt.setAttribute("opacity", on);
          }
          chip.setAttribute("opacity", clamp((e - 0.82) / 0.1, 0, 1));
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
    TX(svg, 40, 54, "DiffWave 2021: speech synthesis by denoising", { "font-size": 28, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One network denoises static into speech — one recipe for vocoding, unconditional, and class-conditional audio.", { "font-size": 14.5, fill: C.sub });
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