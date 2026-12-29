/* StyleGAN (CVPR 2019) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/stylegan-cvpr2019.js"></script>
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

  /* ---------- scene 1: the style-based architecture ---------- */
  step("StyleGAN removes the input layer. A latent z is mapped by an 8-layer MLP into an intermediate space W; affine transforms turn w into styles that drive AdaIN after every convolution of an 18-layer synthesis network starting from a learned 4x4x512 constant. Fresh per-channel-scaled noise is injected into every layer before the nonlinearity.",
    "z goes in, but styles and noise steer every layer",
    function (g) {
      var i;
      /* mapping path */
      var gs = S("g", { opacity: 0 }, g);
      box(gs, 46, 224, 96, 44, "z ~ N(0, I)", C.blue, 14);
      arrow(gs, 146, 246, 176, 246, C.sub);
      S("rect", { x: 180, y: 208, width: 128, height: 76, rx: 10, fill: C.panel, stroke: C.purple, "stroke-width": 1.8 }, gs);
      TX(gs, 244, 238, "mapping f", { "text-anchor": "middle", "font-size": 15, fill: C.purple, "font-weight": 700 });
      TX(gs, 244, 260, "8-layer MLP", { "text-anchor": "middle", "font-size": 12, fill: C.sub });
      arrow(gs, 312, 246, 342, 246, C.sub);
      box(gs, 346, 224, 92, 44, "w in W", C.purple, 15);
      TX(gs, 190, 320, "Z and W: 512-dim.", { "font-size": 12, fill: C.dim });
      TX(gs, 190, 338, "W has no sampling-", { "font-size": 12, fill: C.dim });
      TX(gs, 190, 356, "density constraint", { "font-size": 12, fill: C.dim });

      /* synthesis stack */
      var gy = S("g", { opacity: 0 }, g);
      box(gy, 560, 128, 170, 36, "const 4x4x512", C.orange, 13);
      var blocks = [["Conv -> AdaIN", "4x4 to 8x8"], ["Conv -> AdaIN", "16x16 to 32x32"], ["Conv -> AdaIN", "64x64 to 1024x1024"]];
      for (i = 0; i < 3; i++) {
        var by = 196 + i * 84;
        S("rect", { x: 560, y: by, width: 170, height: 40, rx: 9, fill: C.panel, stroke: C.teal, "stroke-width": 1.8 }, gy);
        TX(gy, 645, by + 25, blocks[i][0], { "text-anchor": "middle", "font-size": 14, fill: C.teal });
        TX(gy, 558, by + 56, blocks[i][1], { "font-size": 10.5, fill: C.dim });
        arrow(gy, 645, by - 28, 645, by - 4, C.sub);
      }
      arrow(gy, 645, 428, 645, 452, C.sub);
      box(gy, 560, 456, 170, 36, "1x1 conv -> RGB", C.ink, 13);

      /* style + noise wires */
      var gw = S("g", { opacity: 0 }, g);
      S("path", { d: "M 442 232 C 500 200, 520 172, 556 160", fill: "none", stroke: C.purple, "stroke-width": 1.6, "stroke-dasharray": "5 4" }, gw);
      for (i = 0; i < 3; i++) {
        var wy = 196 + i * 84;
        S("line", { x1: 442, y1: 252, x2: 556, y2: wy + 20, stroke: C.purple, "stroke-width": 1.4, "stroke-dasharray": "5 4" }, gw);
      }
      TX(gw, 452, 190, "style y = (ys, yb)", { "font-size": 12, fill: C.purple });
      for (i = 0; i < 3; i++) {
        var ny = 216 + i * 84;
        S("circle", { cx: 784, cy: ny, r: 5, fill: C.red }, gw);
        S("line", { x1: 778, y1: ny, x2: 736, y2: ny, stroke: C.red, "stroke-width": 1.4 }, gw);
      }
      TX(gw, 762, 192, "noise", { "font-size": 12, fill: C.red });
      TX(gw, 800, 296, "per-channel scaling,", { "font-size": 11, fill: C.dim });
      TX(gw, 800, 312, "added before ReLU", { "font-size": 11, fill: C.dim });
      TX(gy, 60, 424, "18 conv layers: two per resolution, 4^2 to 1024^2", { "font-size": 12, fill: C.sub });
      TX(gy, 60, 442, "26.2M params vs 23.1M traditional", { "font-size": 12, fill: C.dim });

      return function (t) {
        gs.setAttribute("opacity", ease(t / 0.25));
        gy.setAttribute("opacity", ease((t - 0.2) / 0.25));
        gw.setAttribute("opacity", ease((t - 0.5) / 0.3));
      };
    });

  /* ---------- scene 2: AdaIN, the one equation that matters ---------- */
  step("AdaIN normalizes each feature map to zero mean and unit variance, then applies the style as a per-channel scale and bias. Because normalization comes first, a style changes only the next convolution - each of the 18 styles controls exactly one layer, which is why effects stay localized by resolution.",
    "AdaIN: normalize, then let the style set the statistics",
    function (g) {
      var i;
      panel(g, 40, 120, 270, 250, "raw x_i", C.sub);
      panel(g, 345, 120, 270, 250, "(x_i - mu) / sigma", C.blue);
      panel(g, 650, 120, 270, 250, "* y_s + y_b", C.teal);
      var raw = [34, 52, 28, 60, 44, 70, 38, 56, 30, 62, 48, 40];
      var norm = [22, 30, 18, 34, 26, 38, 20, 32, 16, 36, 28, 24];
      var styled = [30, 46, 14, 52, 20, 30, 36, 24, 44, 26, 40, 18];
      var cols = [
        [raw, C.dim], [norm, C.blue], [styled, C.teal]
      ];
      for (var c = 0; c < 3; c++) {
        for (i = 0; i < 12; i++) {
          var h = cols[c][0][i] * 2.2;
          S("rect", { x: 80 + c * 305 + i * 18, y: 330 - h, width: 12, height: h, rx: 3, fill: cols[c][1] }, g);
        }
        S("line", { x1: 70 + c * 305, y1: 330, x2: 300 + c * 305, y2: 330, stroke: C.line, "stroke-width": 1.5 }, g);
      }
      arrow(g, 315, 245, 340, 245, C.sub);
      arrow(g, 620, 245, 645, 245, C.sub);
      TX(g, 175, 352, "any offsets, any scale", { "text-anchor": "middle", "font-size": 12, fill: C.dim });
      TX(g, 480, 352, "statistics removed", { "text-anchor": "middle", "font-size": 12, fill: C.dim });
      TX(g, 785, 352, "style sets new statistics", { "text-anchor": "middle", "font-size": 12, fill: C.dim });

      panel(g, 130, 384, 700, 92, "", C.line);
      TX(g, 480, 428, "AdaIN(x_i, y) = y_s,i * (x_i - mu(x_i)) / sigma(x_i) + y_b,i", { "text-anchor": "middle", "font-size": 20, fill: C.ink, "font-weight": 700 });
      TX(g, 480, 456, "y_s,i, y_b,i: scalar scale and bias from the style, one pair per feature map", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      var note = TX(g, 480, 372, "Normalize first => each style controls exactly ONE convolution", { "text-anchor": "middle", "font-size": 14, fill: C.orange, opacity: 0 });
      return function (t) {
        note.setAttribute("opacity", ease((t - 0.55) / 0.3));
      };
    });
  /* ---------- scene 3: scale-specific style mixing ---------- */
  step("Mixing regularization trains the network with two latents: w1 drives styles above a random crossover layer, w2 below it. The result (Figure 3) is scale-specific control - copy coarse styles and you inherit pose, hair, and glasses; copy middle styles and you inherit facial features; copy fine styles and only colors and microstructure switch.",
    "One crossover point, three scales of control",
    function (g) {
      var i;
      /* layer stack, bottom = coarse? top = fine (like Fig 3 order: fine at bottom). Use top=coarse. */
      var x0 = 200, bw = 260;
      var bands = [
        ["coarse 4^2 - 8^2", C.teal],
        ["middle 16^2 - 32^2", C.blue],
        ["fine 64^2 - 1024^2", C.purple]
      ];
      var bys = [];
      for (i = 0; i < 3; i++) {
        var by = 150 + i * 80;
        bys.push(by);
        S("rect", { x: x0, y: by, width: bw, height: 64, rx: 10, fill: C.panel, stroke: bands[i][1], "stroke-width": 1.8 }, g);
        TX(g, x0 + bw / 2, by + 38, bands[i][0], { "text-anchor": "middle", "font-size": 15, fill: bands[i][1] });
      }
      TX(g, x0 + bw / 2, 138, "synthesis network", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      /* crossovers at 1/3 and 2/3 */
      var cy1 = bys[0] + 64, cy2 = bys[1] + 64;
      /* highlight rect that jumps between bands */
      var hl = S("rect", { x: x0 - 8, y: bys[0], width: bw + 16, height: 64, rx: 12, fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g);
      /* latent chips */
      var g1 = S("g", { opacity: 0 }, g);
      box(g1, 46, 170, 120, 40, "w1 (A)", C.blue, 14);
      box(g1, 46, 350, 120, 40, "w2 (B)", C.red, 14);
      S("line", { x1: 106, y1: 210, x2: 106, y2: 350, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g1);
      TX(g1, 60, 288, "switch", { "font-size": 12, fill: C.dim });
      TX(g1, 60, 304, "styles", { "font-size": 12, fill: C.dim });

      /* outcome rows */
      var outs = [
        ["pose, hair style, face shape,", "eyeglasses come from B"],
        ["smaller facial features, hair,", "eyes open/closed from B"],
        ["color scheme and micro-", "structure from B"]
      ];
      var gt = S("g", { opacity: 0 }, g);
      for (i = 0; i < 3; i++) {
        TX(gt, 520, 180 + i * 80, outs[i][0], { "font-size": 13, fill: bands[i][1] });
        TX(gt, 520, 198 + i * 80, outs[i][1], { "font-size": 13, fill: bands[i][1] });
      }
      TX(gt, 520, 430, "everything else stays with source A", { "font-size": 12, fill: C.dim });
      var note = TX(g, 200, 470, "trained with mixing -> adjacent styles decorrelate -> clean scale mixing", { "font-size": 13, fill: C.sub, opacity: 0 });

      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.2));
        gt.setAttribute("opacity", ease((t - 0.15) / 0.25));
        note.setAttribute("opacity", ease((t - 0.8) / 0.2));
        /* highlight cycles: coarse (0-0.33), middle (0.33-0.66), fine (0.66-1) */
        var seg = Math.min(2, Math.floor(t * 3.0001));
        hl.setAttribute("y", bys[seg]);
        hl.setAttribute("opacity", ease((t - 0.1) / 0.15));
      };
    });

  /* ---------- scene 4: the truncation trick ---------- */
  step("The truncation trick, moved into W: shrink each latent toward the center of mass by a factor psi. psi = 1 keeps full diversity, psi = 0.7 (used for Figure 2) removes artifacts while faces stay varied, psi = 0 gives the same mean face for every trained network, and negative psi flips viewpoint, glasses, age, and often gender.",
    "w' = w-bar + psi (w - w-bar)",
    function (g) {
      var i;
      var y = 300;
      S("line", { x1: 120, y1: y, x2: 840, y2: y, stroke: C.line, "stroke-width": 2 }, g);
      var marks = [
        [120, "psi = 1", "full diversity", C.sub],
        [290, "psi = 0.7", "no artifacts (Fig 2)", C.teal],
        [480, "psi = 0", "mean face - same", C.orange],
        [670, "psi = -0.5", "anti-faces", C.red],
        [840, "psi = -1", "attribute flips", C.red]
      ];
      for (i = 0; i < marks.length; i++) {
        S("circle", { cx: marks[i][0], cy: y, r: 6, fill: marks[i][3] }, g);
        TX(g, marks[i][0], y - 20, marks[i][1], { "text-anchor": "middle", "font-size": 14, fill: marks[i][3], "font-weight": 700 });
        TX(g, marks[i][0], y + 30, marks[i][2], { "text-anchor": "middle", "font-size": 12, fill: C.dim });
      }
      /* center of mass marker */
      S("circle", { cx: 480, cy: y, r: 14, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 480, y - 44, "w-bar: center of mass of W", { "text-anchor": "middle", "font-size": 13, fill: C.orange });
      /* travelling sample */
      var dot = S("circle", { cx: 120, cy: y, r: 9, fill: C.blue }, g);
      var trail = S("line", { x1: 120, y1: y, x2: 120, y2: y, stroke: C.blue, "stroke-width": 3, opacity: 0.5 }, g);
      panel(g, 120, 380, 720, 84, "", C.line);
      TX(g, 480, 414, "w' = w-bar + psi (w - w-bar)   -   shrink away from low-density regions", { "text-anchor": "middle", "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 480, 442, "unlike truncation in Z, this works reliably without changing the loss function", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      var title = TX(g, 480, 160, "", { "text-anchor": "middle", "font-size": 22, fill: C.ink, "font-weight": 700 });
      var sub2 = TX(g, 480, 196, "", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      return function (t) {
        /* phase 1: 1 -> 0.7 (0-0.3), hold; phase 2: 0.7 -> 0 (0.4-0.7); phase 3: 0 -> -1 (0.75-1) */
        var psi, px;
        if (t < 0.35) { psi = lerp(1, 0.7, ease(t / 0.35)); }
        else if (t < 0.45) { psi = 0.7; }
        else if (t < 0.72) { psi = lerp(0.7, 0, ease((t - 0.45) / 0.27)); }
        else { psi = lerp(0, -1, ease((t - 0.72) / 0.28)); }
        px = 480 + psi * 360;
        dot.setAttribute("cx", px);
        trail.setAttribute("x2", px);
        if (psi > 0.65) { title.textContent = "psi near 1: full diversity"; sub2.textContent = "rare low-density regions can produce artifacts"; }
        else if (psi > 0.05) { title.textContent = "psi = 0.7: the sweet spot"; sub2.textContent = "quality of Figure 2 - varied faces, no artifacts"; }
        else if (psi > -0.05) { title.textContent = "psi = 0: the mean face"; sub2.textContent = "similar across all trained networks; interpolation toward it never breaks"; }
        else { title.textContent = "negative psi: anti-faces"; sub2.textContent = "viewpoint, glasses, age, hair length - often gender - flip"; }
      };
    });
  /* ---------- scene 5: the numbers (Tables 1, 3, 4) ---------- */
  step("Three measurements, one story. On FFHQ the style-based generator (config E) reaches FID 4.42 against 5.25 for the tuned traditional baseline, perceptual path length 200.5 against 412.0, and separability 3.54 against 10.78. Deeper mapping networks keep helping: FID 5.06 (depth 0) to 4.43 (depth 2) to 4.40 (depth 8).",
    "Better images, flatter latent space, cleaner directions",
    function (g) {
      var i, j;
      var groups = [
        { title: "FID (lower)", x: 120, trad: 5.25, sty: 4.42, max: 8, tl: "5.25", sl: "4.42" },
        { title: "path length (lower)", x: 400, trad: 412.0, sty: 200.5, max: 450, tl: "412.0", sl: "200.5" },
        { title: "separability (lower)", x: 680, trad: 10.78, sty: 3.54, max: 12, tl: "10.78", sl: "3.54" }
      ];
      var base = 400, maxH = 200, bw = 64;
      var bars = [];
      for (i = 0; i < 3; i++) {
        var gr = groups[i];
        TX(g, gr.x + bw + 8, 150, gr.title, { "text-anchor": "middle", "font-size": 15, fill: C.ink, "font-weight": 700 });
        for (j = 0; j < 2; j++) {
          var val = j === 0 ? gr.trad : gr.sty;
          var bx = gr.x + j * (bw + 16);
          var r = S("rect", { x: bx, y: base, width: bw, height: 0, rx: 6, fill: j === 0 ? C.dim : C.teal }, g);
          var lab = TX(g, bx + bw / 2, base, gr[j === 0 ? "tl" : "sl"], { "text-anchor": "middle", "font-size": 15, fill: j === 0 ? C.sub : C.teal, "font-weight": 700 });
          bars.push({ r: r, lab: lab, bx: bx, val: val, max: gr.max, j: j, g: i });
        }
        S("line", { x1: gr.x - 10, y1: base, x2: gr.x + 2 * bw + 26, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      }
      TX(g, 184, 428, "traditional (B)", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      TX(g, 264, 428, "style (E)", { "text-anchor": "middle", "font-size": 13, fill: C.teal });
      var note = TX(g, 480, 466, "mapping depth 0 -> 2 -> 8:  FID 5.06 -> 4.43 -> 4.40   (Table 4)", { "text-anchor": "middle", "font-size": 14, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 480, 176, "", { "text-anchor": "middle", "font-size": 13, fill: C.dim, opacity: 0 });
      note2.textContent = "FFHQ, 50k images, lower is better for all three";
      return function (t) {
        for (var i2 = 0; i2 < bars.length; i2++) {
          var b = bars[i2];
          var local = clamp((t - b.g * 0.12 - b.j * 0.05) / 0.5, 0, 1);
          var e = ease(local);
          var h = b.val / b.max * maxH * e;
          b.r.setAttribute("height", h);
          b.r.setAttribute("y", base - h);
          b.lab.setAttribute("y", base - h - 10);
          b.lab.setAttribute("opacity", e);
        }
        note.setAttribute("opacity", ease((t - 0.75) / 0.25));
        note2.setAttribute("opacity", ease(t / 0.2));
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("The paper rewires only the generator - discriminator and loss untouched - and the style-based design improves FID and the disentanglement measures reported in Tables 1-4. The paper introduces FFHQ (70,000 faces at 1024x1024).",
    "The style-based generator: FFHQ results and the W-space measures",
    function (g) {
      var i;
      panel(g, 60, 120, 840, 268, "", C.line);
      var lines = [
        ["FFHQ FID 4.42 vs 5.25 - almost 20% better than a tuned", C.ink],
        ["traditional GAN; 4.40 with mixing regularization (Tables 1-2)", C.ink],
        ["W self-disentangles: path length 200.5 vs 412.0, separability", C.teal],
        ["3.54 vs 10.78 - measured without any encoder (Tables 3-4)", C.teal],
        ["Truncation w' = w-bar + psi(w - w-bar): quality up, diversity down", C.purple],
        ["Styles control pose and identity; noise controls hairs and pores", C.sub]
      ];
      var txs = [];
      for (i = 0; i < lines.length; i++) {
        txs.push(TX(g, 90, 172 + i * 36, lines[i][0], { "font-size": 17, fill: lines[i][1], opacity: 0 }));
      }
      var counters = makeCounters(g, [
        { x: 240, label: "FFHQ FID (config E)", c: C.teal },
        { x: 480, label: "trainable parameters", c: C.blue },
        { x: 720, label: "FFHQ faces at 1024^2", c: C.orange }
      ]);
      return function (t) {
        for (i = 0; i < txs.length; i++) txs[i].setAttribute("opacity", ease((t - i * 0.1) / 0.2));
        counters.hide(ease((t - 0.45) / 0.2));
        counters.set([
          lerp(8.04, 4.42, ease(clamp((t - 0.45) / 0.45, 0, 1))).toFixed(2),
          (26.2 * ease(clamp((t - 0.45) / 0.45, 0, 1))).toFixed(1) + "M",
          String(Math.round(70000 * ease(clamp((t - 0.45) / 0.45, 0, 1))))
        ]);
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var header = TX(svg, 40, 54, "StyleGAN: styles from W, noise for detail", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subtitle = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var controls = document.createElement("div");
    controls.setAttribute("style", "display:flex;gap:10px;align-items:center;margin-top:10px;font-family:inherit;");
    function btn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:#141b23;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font-size:14px;");
      controls.appendChild(b);
      return b;
    }
    var bPrev = btn("Prev"), bPlay = btn("Pause"), bNext = btn("Next");
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;color:#9aa8b6;font-size:14px;");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "color:#66737f;font-size:13px;min-width:90px;text-align:right;");
    controls.appendChild(capTx); controls.appendChild(indTx);
    el.appendChild(controls);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function render(ts) {
      var st = STEPS[cur];
      header.textContent = headerText;
      subtitle.textContent = st.footer;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  StyleGAN (Karras, Laine & Aila, CVPR 2019)";
      capTx.textContent = st.caption;
      indTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      if (cleanup) { cleanup(); cleanup = null; }
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      var r = st.build(sceneG) || null;
      cleanup = r;
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (r) r(t);
      if (!reduced && !urlStep) {
        if (t >= 1 && playing) {
          if (ts - t0 > DUR + HOLD) { go((cur + 1) % STEPS.length); return; }
        }
        requestAnimationFrame(render);
      }
    }
    var headerText = header.textContent;
    function go(i) { cur = i; t0 = null; requestAnimationFrame(render); }
    bPrev.onclick = function () { go((cur + STEPS.length - 1) % STEPS.length); };
    bNext.onclick = function () { go((cur + 1) % STEPS.length); };
    bPlay.onclick = function () {
      playing = !playing;
      urlStep = false;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) { t0 = null; requestAnimationFrame(render); }
    };
    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; }
    requestAnimationFrame(render);
    if (reduced || urlStep) bPlay.textContent = "Play";
  }

  window.PaperAnim = { mount: mount };
})();