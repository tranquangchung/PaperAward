/* PixelRNN (arXiv 1601.06759, ICML 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/pixelrnn-icml2016.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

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
  /* ============ scene 1 — an image is a chain of pixels ============ */
  step("An image is a chain: each pixel is predicted from all pixels before it, so the joint density is exact.",
    "Eq. 1: p(x) = product of p(x_i | x_1..x_{i-1}); sampling replays the chain.",
    function (g) {
      TX(g, 60, 122, "An image is one long chain of pixels", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      var cells = [], r, c, i;
      for (r = 0; r < 8; r++) for (c = 0; c < 8; c++) {
        cells.push(S("rect", {
          x: 80 + c * 17, y: 160 + r * 17, width: 15, height: 15, rx: 2,
          fill: "#141b23", stroke: C.line, "stroke-width": 1
        }, g));
      }
      TX(g, 148, 320, "scan: left to right, top to bottom", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      box(g, 280, 150, 610, 160, C.blue);
      TX(g, 300, 182, "Exact factorization (Eq. 1):", { "font-size": 16, fill: C.sub });
      TX(g, 300, 218, "p(x) = p(x_1) p(x_2|x_1) ... p(x_N|x_1..x_{N-1})", { "font-size": 19, fill: C.ink, "font-weight": 700 });
      TX(g, 300, 250, "sampling = replay the chain; likelihood = the training signal", { "font-size": 15, fill: C.dim });
      TX(g, 300, 278, "each pixel: 3 integers (R, G, B), each in [0, 255]", { "font-size": 15, fill: C.sub });

      TX(g, 60, 372, "No latent variables, no approximation - the density is exact.", { "font-size": 15, fill: C.sub });
      TX(g, 60, 398, "A 32x32 RGB image = 3072 scalars, predicted one at a time.", { "font-size": 15, fill: C.sub });

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "pixels per 32x32 image" },
        { x: 480, c: C.blue, label: "color channels" },
        { x: 720, c: C.orange, label: "intensity levels per channel" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var idx = Math.min(64, Math.floor(e * 68));
          for (i = 0; i < 64; i++) {
            if (i < idx - 1) { cells[i].setAttribute("fill", "#1c5a49"); cells[i].setAttribute("stroke", C.teal); }
            else if (i === idx - 1) { cells[i].setAttribute("fill", C.orange); cells[i].setAttribute("stroke", C.orange); }
            else { cells[i].setAttribute("fill", "#141b23"); cells[i].setAttribute("stroke", C.line); }
          }
          ctr.set(["1024", "3", "256"]);
        }
      };
    });

  /* ============ scene 2 — PixelCNN masked convolutions ============ */
  step("PixelCNN masks the convolution kernel: a position can only see pixels to its left and above.",
    "Masked k x k convs; stacking them grows a triangular receptive field (Figure 2).",
    function (g) {
      TX(g, 60, 122, "PixelCNN: masked convolutions stay causal", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      var rr, cc, dr, dc, ok, kx = 100, ky = 180, cs = 26;
      for (rr = 0; rr < 5; rr++) for (cc = 0; cc < 5; cc++) {
        dr = rr - 2; dc = cc - 2;
        ok = (dr < 0) || (dr === 0 && dc < 0);
        if (dr === 0 && dc === 0) {
          S("rect", { x: kx + cc * cs, y: ky + rr * cs, width: cs - 2, height: cs - 2, rx: 3, fill: "#141b23", stroke: C.orange, "stroke-width": 2 }, g);
          TX(g, kx + cc * cs + 12, ky + rr * cs + 18, "x_i", { "font-size": 12, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
        } else if (ok) {
          S("rect", { x: kx + cc * cs, y: ky + rr * cs, width: cs - 2, height: cs - 2, rx: 3, fill: "#1c5a49", stroke: C.teal, "stroke-width": 1 }, g);
        } else {
          S("rect", { x: kx + cc * cs, y: ky + rr * cs, width: cs - 2, height: cs - 2, rx: 3, fill: "#141b23", stroke: C.red, "stroke-width": 1, "stroke-dasharray": "3 3" }, g);
        }
      }
      TX(g, 165, 336, "5 x 5 kernel: 12 of 25 cells allowed", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 165, 356, "teal = visible context, red = masked out", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      arrow(g, 250, 245, 392, 245, C.dim);
      box(g, 400, 160, 490, 160, C.violet);
      TX(g, 420, 192, "Masked convolutions (Figure 2):", { "font-size": 16, fill: C.sub });
      TX(g, 420, 222, "each position sees only left + above", { "font-size": 15, fill: C.ink });
      TX(g, 420, 248, "RGB channels connect to previous channels", { "font-size": 15, fill: C.ink });
      TX(g, 420, 274, "and context - never to themselves", { "font-size": 15, fill: C.ink });
      TX(g, 420, 302, "stacking layers grows the field triangle by triangle", { "font-size": 14, fill: C.dim });

      TX(g, 60, 384, "Top-right pixels stay invisible: the context is partially occluded.", { "font-size": 15, fill: C.sub });
      TX(g, 60, 410, "Likelihood stays exact - causality is built into the mask.", { "font-size": 15, fill: C.sub });

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "allowed cells of a 5 x 5 kernel" },
        { x: 480, c: C.violet, label: "receptive field shape" },
        { x: 720, c: C.red, label: "future pixels seen" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set(["12", "triangular", "0"]);
          ctr.hide(clamp((e - 0.4) / 0.3, 0, 1));
        }
      };
    });

  /* ============ scene 3 — Row LSTM ============ */
  step("Row LSTM: one recurrent LSTM step per row; a k x 1 input-to-state kernel is precomputed once.",
    "Eq. 3 gates walk the rows; within a row the field is triangular - the view is partially occluded.",
    function (g) {
      TX(g, 60, 122, "Row LSTM: scan the image row by row", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      var cells = [], r, c, i;
      for (r = 0; r < 8; r++) for (c = 0; c < 8; c++) {
        cells.push(S("rect", {
          x: 80 + c * 17, y: 160 + r * 17, width: 15, height: 15, rx: 2,
          fill: "#141b23", stroke: C.line, "stroke-width": 1
        }, g));
      }
      TX(g, 148, 320, "one row per recurrent step", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 236, 190, 236, 280, C.blue);
      TX(g, 248, 240, "h_{i-1},", { "font-size": 13, fill: C.blue });
      TX(g, 248, 258, "c_{i-1}", { "font-size": 13, fill: C.blue });

      box(g, 320, 150, 570, 190, C.blue);
      TX(g, 340, 180, "One row step (Eq. 3):", { "font-size": 16, fill: C.sub });
      TX(g, 340, 210, "i, f, o = sigmoid(K_is * x_i + K_ss * h_{i-1} + b)", { "font-size": 16, fill: C.ink });
      TX(g, 340, 236, "g = tanh(K_is * x_i + K_ss * h_{i-1} + b)", { "font-size": 16, fill: C.ink });
      TX(g, 340, 262, "c_i = f (.) c_{i-1} + i (.) g", { "font-size": 16, fill: C.ink });
      TX(g, 340, 288, "h_i = o (.) tanh(c_i)", { "font-size": 16, fill: C.ink });
      TX(g, 340, 320, "K_is: k x 1 input-to-state, precomputed once -> 4h x n x n", { "font-size": 13, fill: C.dim });

      TX(g, 60, 380, "Within a row: triangular field. Rows below the current one: occluded.", { "font-size": 15, fill: C.sub });
      TX(g, 60, 406, "State carries left-to-right; each step emits a whole row of h and c.", { "font-size": 15, fill: C.sub });

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "sequential row steps (CIFAR n = 32)" },
        { x: 480, c: C.blue, label: "gate channels per step" },
        { x: 720, c: C.orange, label: "state carried between steps" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var row = Math.min(7, Math.floor(e * 8.2));
          for (i = 0; i < 64; i++) {
            r = Math.floor(i / 8);
            if (r < row) { cells[i].setAttribute("fill", "#1c5a49"); cells[i].setAttribute("stroke", C.teal); }
            else if (r === row) { cells[i].setAttribute("fill", C.orange); cells[i].setAttribute("stroke", C.orange); }
            else { cells[i].setAttribute("fill", "#141b23"); cells[i].setAttribute("stroke", C.line); }
          }
          ctr.set(["32", "4h", "h + c"]);
        }
      };
    });

  /* ============ scene 4 — Diagonal BiLSTM: skew ============ */
  step("Diagonal BiLSTM: skew the grid so diagonals become columns, then sweep both directions.",
    "1 x 1 input-to-state, 2 x 1 state-to-state; adding the shifted reverse sweep gives a global field.",
    function (g) {
      TX(g, 60, 122, "Diagonal BiLSTM: skew, then two diagonal sweeps", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      var tones = ["#1c5a49", "#1e3a5f", "#3b2a52", "#5f4318"];
      var edges = [C.teal, C.blue, C.violet, C.orange];
      var r, c, k;
      for (r = 0; r < 8; r++) for (c = 0; c < 8; c++) {
        k = (r + c) % 4;
        S("rect", { x: 70 + c * 15, y: 170 + r * 15, width: 13, height: 13, rx: 2, fill: tones[k], stroke: edges[k], "stroke-width": 0.8 }, g);
      }
      TX(g, 130, 320, "original grid", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 130, 340, "diagonals share a context", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

      arrow(g, 208, 230, 258, 230, C.violet);
      TX(g, 233, 214, "skew", { "font-size": 14, fill: C.violet, "text-anchor": "middle", "font-weight": 700 });

      for (r = 0; r < 8; r++) for (c = 0; c < 8; c++) {
        k = ((c - r) % 8 + 8) % 8 % 4;
        S("rect", { x: 280 + ((c - r + 8) % 8) * 15, y: 170 + r * 15, width: 13, height: 13, rx: 2, fill: tones[k], stroke: edges[k], "stroke-width": 0.8 }, g);
      }
      TX(g, 340, 320, "after skew: diagonals = columns", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 280 + 3 * 15 - 2, y: 170 + 2 * 15 - 2, width: 17, height: 31, rx: 3, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 340, 340, "red box: the 2 x 1 kernel", { "font-size": 12, fill: C.red, "text-anchor": "middle" });

      box(g, 500, 150, 390, 190, C.teal);
      TX(g, 520, 180, "Why skew?", { "font-size": 16, fill: C.sub });
      TX(g, 520, 208, "axis-aligned kernels cannot read a diagonal", { "font-size": 15, fill: C.ink });
      TX(g, 520, 232, "skew maps diagonals onto columns", { "font-size": 15, fill: C.ink });
      TX(g, 520, 256, "1 x 1 input-to-state, 2 x 1 state-to-state", { "font-size": 15, fill: C.ink });
      TX(g, 520, 280, "sweep forward, then the reverse sweep", { "font-size": 15, fill: C.ink });
      TX(g, 520, 306, "add outputs after shifting one row down-right", { "font-size": 14, fill: C.dim });

      TX(g, 60, 384, "Result: every pixel sees the whole image - a global receptive field.", { "font-size": 15, fill: C.sub });
      TX(g, 60, 410, "Two cheap sweeps beat one expensive full 2D convolution.", { "font-size": 15, fill: C.sub });

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "state-to-state kernel" },
        { x: 480, c: C.violet, label: "sweep directions" },
        { x: 720, c: C.orange, label: "receptive field" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set(["2 x 1", "2", "global"]);
          ctr.hide(clamp((e - 0.4) / 0.3, 0, 1));
        }
      };
    });
  /* ============ scene 5 — discrete 256-way softmax head ============ */
  step("Pixel values are discrete: a 256-way softmax head beats a continuous mixture-density head.",
    "CIFAR-10 val, Row LSTM: 3.06 bits/dim with softmax vs 3.22 with MCGSM.",
    function (g) {
      TX(g, 60, 122, "Discrete head: softmax over 256 intensity levels", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      TX(g, 80, 152, "Modelled distribution of one pixel's red channel (cf. Figure 6)", { "font-size": 14, fill: C.dim });

      var hs = [140, 150, 145, 130, 110, 85, 55, 40, 30, 25, 22, 20,
        30, 45, 65, 80, 70, 50, 35, 25, 18, 14, 10, 8, 6, 5];
      var bars = [], vals = [], i;
      S("line", { x1: 70, y1: 380, x2: 510, y2: 380, stroke: C.line, "stroke-width": 1.4 }, g);
      for (i = 0; i < 26; i++) {
        bars.push(S("rect", { x: 80 + i * 16, y: 380, width: 13, height: 0, fill: C.blue, opacity: 0.85 }, g));
        vals.push(TX(g, 80 + i * 16 + 6, 372, String(hs[i]), { "font-size": 10, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      TX(g, 290, 404, "intensity 0 -> 255 (dark background mode, mid-tone dip, bright bump)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      box(g, 540, 150, 350, 180, C.violet);
      TX(g, 560, 180, "The head (one per color channel):", { "font-size": 16, fill: C.sub });
      TX(g, 560, 208, "h_i -> 256 logits -> softmax", { "font-size": 15, fill: C.ink });
      TX(g, 560, 234, "p(v | h_i) = exp(w_v . h_i + b_v)", { "font-size": 14, fill: C.ink });
      TX(g, 560, 256, "              / sum_u exp(w_u . h_i + b_u)", { "font-size": 14, fill: C.ink });
      TX(g, 560, 284, "all mass stays inside [0, 255]", { "font-size": 14, fill: C.dim });
      TX(g, 560, 306, "peaks and skew fit without tail modeling", { "font-size": 14, fill: C.dim });

      TX(g, 540, 364, "CIFAR-10 validation, same Row LSTM:", { "font-size": 15, fill: C.sub });
      TX(g, 540, 388, "3.06 bits/dim (softmax) vs 3.22 (MCGSM)", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(g, 540, 412, "dequantization: uniform noise in [0,1] at train time", { "font-size": 13, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "softmax classes per channel" },
        { x: 480, c: C.blue, label: "bits/dim, softmax head" },
        { x: 720, c: C.red, label: "bits/dim, MCGSM head" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 26; i++) {
            var frac = clamp(e * 1.5 - i * 0.02, 0, 1);
            var h = hs[i] * frac;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", 380 - h);
            vals[i].setAttribute("opacity", clamp(frac * 1.5 - 0.5, 0, 1));
            vals[i].setAttribute("y", 380 - h - 5);
          }
          ctr.set(["256", "3.06", "3.22"]);
        }
      };
    });

  /* ============ scene 6 — depth + residual blocks ============ */
  step("Depth keeps paying - 12 layers reach 3.06 bits/dim - but residual blocks are what make it trainable.",
    "Table 3 (Row LSTM, CIFAR-10 val): 1 layer 3.30 -> 12 layers 3.06 bits/dim.",
    function (g) {
      TX(g, 60, 122, "Depth pays off - if residuals make it trainable", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      TX(g, 90, 152, "Row LSTM on CIFAR-10 val (Table 3): bits/dim vs layers", { "font-size": 14, fill: C.dim });

      var layers = [1, 2, 3, 6, 9, 12], nll = [3.30, 3.20, 3.17, 3.09, 3.08, 3.06];
      var hs = [], bars = [], labs = [], i;
      S("line", { x1: 80, y1: 390, x2: 370, y2: 390, stroke: C.line, "stroke-width": 1.4 }, g);
      for (i = 0; i < 6; i++) {
        hs.push((3.35 - nll[i]) / 0.35 * 180);
        bars.push(S("rect", { x: 90 + i * 46, y: 390, width: 34, height: 0, fill: C.teal, opacity: 0.85 }, g));
        labs.push(TX(g, 90 + i * 46 + 17, 384, nll[i].toFixed(2), { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
        TX(g, 90 + i * 46 + 17, 410, String(layers[i]), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 500, 152, "Residual block (Figure 5): PixelCNN left, PixelRNN right", { "font-size": 14, fill: C.dim });
      box(g, 560, 176, 150, 36, C.blue, "input: h, c (2h)", 13);
      arrow(g, 635, 212, 635, 240, C.dim);
      box(g, 560, 244, 150, 36, C.teal, "conv -> h + gates", 13);
      arrow(g, 635, 280, 635, 308, C.dim);
      box(g, 560, 312, 150, 36, C.violet, "1x1 upsample -> 2h", 12);
      arrow(g, 635, 348, 635, 376, C.dim);
      box(g, 560, 380, 150, 36, C.orange, "add (residual)", 13);
      arrow(g, 714, 194, 760, 194, C.orange);
      arrow(g, 760, 194, 760, 398, C.orange);
      arrow(g, 760, 398, 718, 398, C.orange);
      TX(g, 778, 260, "identity path", { "font-size": 13, fill: C.orange });
      TX(g, 778, 280, "per layer keeps", { "font-size": 13, fill: C.dim });
      TX(g, 778, 300, "gradients flowing", { "font-size": 13, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "layers tried (Row LSTM)" },
        { x: 480, c: C.blue, label: "bits/dim at 12 layers" },
        { x: 800, c: C.orange, label: "bits/dim at 1 layer" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 6; i++) {
            var frac = clamp(e * 1.5 - i * 0.08, 0, 1);
            var h = hs[i] * frac;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", 390 - h);
            labs[i].setAttribute("opacity", clamp(frac * 1.6 - 0.6, 0, 1));
            labs[i].setAttribute("y", 390 - h - 7);
          }
          ctr.set(["12", "3.06", "3.30"]);
        }
      };
    });

  /* ============ scene 7 — headline results ============ */
  step("Headline: best reported MNIST result of 2016, plus state-of-the-art CIFAR-10 and ImageNet likelihoods.",
    "Tables 4-6: MNIST 79.20 nats; CIFAR-10 3.00 bits/dim; ImageNet 64x64 3.63 bits/dim.",
    function (g) {
      TX(g, 60, 122, "State of the art in log-likelihood (2016)", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      TX(g, 280, 150, "MNIST test NLL in nats - lower is better (Table 4)", { "font-size": 14, fill: C.dim });

      var names = ["NADE", "MADE", "PixelCNN", "Diag BiLSTM (1 layer)", "Row LSTM", "Diag BiLSTM (7 layers)"];
      var nlls = [88.33, 86.64, 81.30, 80.75, 80.54, 79.20];
      var bars = [], vals = [], i;
      for (i = 0; i < 6; i++) {
        var y = 164 + i * 34;
        TX(g, 270, y + 15, names[i], { "font-size": 13, fill: C.sub, "text-anchor": "end" });
        bars.push(S("rect", { x: 280, y: y, width: 0, height: 20, rx: 3, fill: (i === 5) ? C.teal : C.blue, opacity: 0.9 }, g));
        vals.push(TX(g, 290, y + 15, nlls[i].toFixed(2), { "font-size": 13, fill: C.ink, "font-weight": 700, opacity: 0 }));
      }

      TX(g, 60, 376, "CIFAR-10 test: 3.00 bits/dim (Diagonal BiLSTM) - best of every model compared (Table 5).", { "font-size": 15, fill: C.sub });
      TX(g, 60, 398, "ImageNet val: 3.86 bits/dim at 32x32, 3.63 at 64x64 - first published ImageNet numbers (Table 6).", { "font-size": 15, fill: C.sub });

      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "MNIST test nats" },
        { x: 480, c: C.blue, label: "CIFAR-10 test bits/dim" },
        { x: 760, c: C.orange, label: "ImageNet 64x64 val bits/dim" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 6; i++) {
            var frac = clamp(e * 1.5 - i * 0.07, 0, 1);
            var w = (nlls[i] - 75) / 15 * 420 * frac;
            bars[i].setAttribute("width", w);
            vals[i].setAttribute("opacity", clamp(frac * 1.6 - 0.6, 0, 1));
            vals[i].setAttribute("x", 288 + w);
          }
          ctr.set(["79.20", "3.00", "3.63"]);
        }
      };
    });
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
    TX(svg, 40, 54, "PixelRNN: images, pixel by pixel", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Masked convs and diagonal LSTMs: 3.00 bits/dim on CIFAR-10, 79.20 nats on MNIST.",
      { "font-size": 17, fill: C.sub });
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
