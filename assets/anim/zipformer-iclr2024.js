/* Zipformer (ICLR 2024 oral) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/zipformer-iclr2024.js"></script>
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

  /* ---------- palette (dark card, same family as wav2vec2 / DenseNet) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8"
  };

  function box(parent, x, y, w, h, fill, stroke, rx) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: rx == null ? 6 : rx,
      fill: fill, stroke: stroke, "stroke-width": 1.5
    }, parent);
  }
  function arrowLine(parent, x1, y1, x2, y2, color, wdt) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": wdt || 2 }, parent);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    return ln;
  }
  function reveal(ln, e) {
    var len = ln.__len || (ln.__len = ln.getTotalLength());
    ln.setAttribute("stroke-dasharray", len);
    ln.setAttribute("stroke-dashoffset", len * (1 - clamp(e, 0, 1)));
  }
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 34, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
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

  /* ============ scene 1 — U-Net-like stacks at many frame rates ============ */
  step("Zipformer runs six encoder stacks at 50 / 25 / 12.5 / 6.25 / 12.5 / 25 Hz. " +
       "Attention cost grows with the square of sequence length, so the deep middle stacks are cheap.",
    "Downsample ↓2 averages 2 frames · Upsample ↑2 repeats · Conv-Embed: 100 → 50 Hz",
    function (g) {
      var i, y0 = 150, hMax = 150;
      TX(g, 480, 128, "encoder — 30 s audio", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      /* input + conv-embed */
      box(g, 40, 230, 96, 56, "#1a2430", C.slate);
      TX(g, 88, 254, "fbank", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 88, 274, "100 Hz", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var a0 = arrowLine(g, 140, 258, 176, 258, C.slate);
      box(g, 180, 222, 128, 72, "#22202e", C.purple);
      TX(g, 244, 248, "Conv-Embed", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 244, 268, "3 convs + ConvNeXt", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 244, 284, "100 → 50 Hz", { "font-size": 12, fill: C.purple, "text-anchor": "middle" });
      var a1 = arrowLine(g, 312, 258, 348, 258, C.purple);
      /* six stacks: widths by frame rate, heights by depth (Zip-M layers 2,2,3,4,3,2) */
      var rates = [50, 25, 12.5, 6.25, 12.5, 25], depths = [2, 2, 3, 4, 3, 2];
      var widths = [96, 62, 40, 30, 40, 62], xs = [], cur = 352, arrows = [];
      for (i = 0; i < 6; i++) {
        xs.push(cur);
        cur += widths[i] + 26;
      }
      var cols = [C.teal, C.teal, C.blue, C.gold, C.blue, C.teal];
      var rects = [];
      for (i = 0; i < 6; i++) {
        var hgt = 44 + depths[i] * 26;
        var yy = y0 + hMax - hgt;
        rects.push(box(g, xs[i], yy, widths[i], hgt, "#16222c", cols[i]));
        TX(g, xs[i] + widths[i] / 2, yy - 22, rates[i] + " Hz",
          { "font-size": 13, fill: cols[i], "text-anchor": "middle" });
        TX(g, xs[i] + widths[i] / 2, yy - 6, "×" + depths[i],
          { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      /* links: downsample between 0-1, 1-2 ; upsample between 3-4, 4-5 */
      var linkY = y0 + hMax + 18;
      for (i = 0; i < 5; i++) {
        var x1 = xs[i] + widths[i] + 4, x2 = xs[i + 1] - 4;
        var down = i === 0 || i === 1, up = i === 3 || i === 4;
        var col = down ? C.blue : up ? C.teal : C.dim;
        var ln = arrowLine(g, x1, linkY, x2, linkY, col);
        arrows.push(ln);
        var mid = (x1 + x2) / 2;
        var lab = down ? "↓2" : up ? "↑2" : "";
        if (lab) TX(g, mid, linkY + 18, lab, { "font-size": 12, fill: col, "text-anchor": "middle" });
      }
      /* decoder */
      var aD = arrowLine(g, xs[5] + widths[5] + 4, y0 + hMax / 2 + 20, xs[5] + widths[5] + 36, y0 + hMax / 2 + 20, C.teal);
      TX(g, xs[5] + widths[5] + 42, y0 + hMax / 2 + 14, "25 Hz →", { "font-size": 12, fill: C.teal });
      TX(g, xs[5] + widths[5] + 42, y0 + hMax / 2 + 32, "decoder", { "font-size": 12, fill: C.dim });
      var cnt = makeCounters(g, [
        { x: 200, c: C.purple, label: "Conv-Embed halves the rate" },
        { x: 480, c: C.gold, label: "Hz at the deepest stack" },
        { x: 760, c: C.teal, label: "stacks, deepest in the middle" }
      ]);
      cnt.hide(0);
      return {
        update: function (t) {
          var e = ease(t);
          reveal(a0, clamp(e * 3, 0, 1));
          reveal(a1, clamp(e * 3 - 0.6, 0, 1));
          for (i = 0; i < arrows.length; i++) reveal(arrows[i], clamp(e * 2.4 - 0.5 - i * 0.15, 0, 1));
          reveal(aD, clamp(e * 3 - 2, 0, 1));
          cnt.set(["100→50", "6.25", "6"]);
          cnt.hide(clamp(e * 3 - 1.8, 0, 1));
        }
      };
    });

  /* ============ scene 2 — one attention computation, three uses ============ */
  step("Each Zipformer block computes attention weights ONCE (MHAW), then reuses them for a " +
       "Non-Linear Attention module and two Self-Attention modules — about twice the depth of a Conformer block for almost no extra attention cost.",
    "MHAW computes attention weights once → NLA + SA₁ + SA₂ reuse them · ≈ 2× Conformer depth",
    function (g) {
      var i;
      /* left: Conformer block */
      TX(g, 150, 128, "Conformer block", { "font-size": 17, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      var mods = ["feed-forward", "MHSA", "convolution", "feed-forward"];
      for (i = 0; i < 4; i++) {
        box(g, 80, 150 + i * 62, 140, 44, "#2a1c24", C.red);
        TX(g, 150, 177 + i * 62, mods[i], { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        if (i < 3) {
          var lc = arrowLine(g, 150, 194 + i * 62, 150, 212 + i * 62, C.red);
        }
      }
      TX(g, 150, 420, "4 modules, 1 frame rate", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* right: Zipformer block */
      TX(g, 640, 128, "Zipformer block", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      box(g, 430, 250, 70, 44, "#1a2430", C.slate);
      TX(g, 465, 277, "x", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      box(g, 540, 150, 200, 46, "#2e2a14", C.gold);
      TX(g, 640, 172, "MHAW", { "font-size": 15, "font-weight": 700, fill: C.gold, "text-anchor": "middle" });
      TX(g, 640, 190, "attention weights once", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var aX = arrowLine(g, 465, 250, 540, 186, C.slate);
      var three = [
        { x: 470, name: "NLA", col: C.teal, note: "gated, shared weights" },
        { x: 610, name: "SA₁", col: C.blue, note: "self-attention" },
        { x: 730, name: "SA₂", col: C.blue, note: "self-attention" }
      ];
      var share = [], tiles = [];
      for (i = 0; i < 3; i++) {
        var t3 = three[i];
        tiles.push(box(g, t3.x, 268, 120, 46, "#16222c", t3.col));
        TX(g, t3.x + 60, 296, t3.name, { "font-size": 15, "font-weight": 700, fill: t3.col, "text-anchor": "middle" });
        TX(g, t3.x + 60, 336, t3.note, { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
        share.push(arrowLine(g, 640, 196, t3.x + 60, 268, C.gold));
      }
      /* rest of block */
      box(g, 540, 360, 320, 40, "#1a2430", C.slate);
      TX(g, 700, 385, "module groups: SA + conv + feed-forward (×2)", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var aG = arrowLine(g, 700, 314, 700, 360, C.slate);
      /* bypass hint, top-left empty area */
      TX(g, 330, 140, "Bypass mixes input & output:", { "font-size": 12.5, fill: C.purple });
      TX(g, 330, 158, "(1−c)⊙x + c⊙y per channel", { "font-size": 12.5, fill: C.purple });
      TX(g, 640, 428, "≈ 2× Conformer depth, weights shared 3 ways", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          reveal(aX, clamp(e * 4, 0, 1));
          for (i = 0; i < share.length; i++) reveal(share[i], clamp(e * 3 - 1 - i * 0.3, 0, 1));
          reveal(aG, clamp(e * 3 - 2.2, 0, 1));
        }
      };
    });
  /* ============ scene 3 — NLA pipeline + Bypass mixing ============ */
  step("Inside the NLA module: three projections A, B, C (each 3/4 of the input dim). " +
       "B is squashed by tanh, multiplied with C, pooled by the SHARED attention weights, then gated by A.",
    "NLA(t) = linear(A ⊙ attention(tanh(B) ⊙ C)) · Bypass: (1−c)⊙x + c⊙y, c ∈ [0.9, 1.0] → floor 0.2",
    function (g) {
      var i;
      TX(g, 480, 126, "Non-Linear Attention — same weights, more information", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      /* input */
      box(g, 40, 220, 84, 48, "#1a2430", C.slate);
      TX(g, 82, 249, "t", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      /* projections */
      var names = ["A", "B", "C"], cols = [C.purple, C.orange, C.blue], pxs = [190, 190, 190];
      var pys = [160, 232, 304], nodes = [];
      for (i = 0; i < 3; i++) {
        nodes.push(box(g, pxs[i], pys[i], 130, 44, "#221c2e", cols[i]));
        TX(g, pxs[i] + 65, pys[i] + 27, "linear → " + names[i], { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" });
        var ap = arrowLine(g, 124, 244, pxs[i], pys[i] + 22, cols[i]);
        nodes.push(ap);
      }
      /* tanh(B) */
      box(g, 370, 232, 96, 44, "#2e2414", C.orange);
      TX(g, 418, 259, "tanh(B)", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      var aT = arrowLine(g, 320, 254, 370, 254, C.orange);
      /* ⊙ with C */
      var dot1 = S("circle", { cx: 512, cy: 254, r: 15, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 512, 260, "⊙", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
      var aB1 = arrowLine(g, 466, 254, 497, 254, C.orange);
      var aC1 = arrowLine(g, 320, 320, 500, 262, C.blue);
      /* attention (shared weights) */
      box(g, 570, 232, 150, 44, "#2e2a14", C.gold);
      TX(g, 645, 252, "attention(·)", { "font-size": 14, fill: C.gold, "text-anchor": "middle" });
      TX(g, 645, 269, "shared MHAW weights", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
      var aAt = arrowLine(g, 527, 254, 570, 254, C.teal);
      /* ⊙ A */
      var dot2 = S("circle", { cx: 772, cy: 254, r: 15, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, 772, 260, "⊙", { "font-size": 16, fill: C.purple, "text-anchor": "middle" });
      var aA = arrowLine(g, 720, 254, 757, 254, C.teal);
      var aAin = arrowLine(g, 255, 182, 762, 240, C.purple);
      /* linear out */
      box(g, 826, 232, 96, 44, "#16222c", C.teal);
      TX(g, 874, 259, "linear", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      var aL = arrowLine(g, 787, 254, 826, 254, C.purple);
      /* bypass strip */
      S("line", { x1: 40, y1: 380, x2: 920, y2: 380, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 40, 408, "Bypass:", { "font-size": 15, "font-weight": 700, fill: C.purple });
      TX(g, 118, 408, "(1 − c) ⊙ x  +  c ⊙ y        c per channel, starts in [0.9, 1.0]", { "font-size": 14, fill: C.sub });
      /* c slider animation */
      box(g, 620, 396, 260, 16, "#1a2430", C.line, 8);
      var knob = S("circle", { cx: 620 + 250, cy: 404, r: 9, fill: C.purple }, g);
      TX(g, 620, 432, "c: 0.95 → 0.2", { "font-size": 12.5, fill: C.dim });
      var cnt = makeCounters(g, [
        { x: 240, c: C.orange, label: "of input dim: A, B, C each" },
        { x: 520, c: C.gold, label: "attention computation per block" },
        { x: 800, c: C.purple, label: "bypass c floor after 20k steps" }
      ]);
      cnt.hide(0);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) reveal(nodes[2 * i + 1], clamp(e * 4 - i * 0.3, 0, 1));
          reveal(aT, clamp(e * 4 - 0.8, 0, 1));
          reveal(aB1, clamp(e * 4 - 1.1, 0, 1));
          reveal(aC1, clamp(e * 4 - 1.3, 0, 1));
          reveal(aAt, clamp(e * 4 - 1.6, 0, 1));
          reveal(aAin, clamp(e * 4 - 1.8, 0, 1));
          reveal(aA, clamp(e * 4 - 2.1, 0, 1));
          reveal(aL, clamp(e * 4 - 2.4, 0, 1));
          knob.setAttribute("cx", lerp(620 + 250, 620 + 52, clamp(e * 1.6 - 0.6, 0, 1)));
          cnt.set(["3/4", "1×", "0.2"]);
          cnt.hide(clamp(e * 3 - 1.8, 0, 1));
        }
      };
    });

  /* ============ scene 4 — BiasNorm and Swoosh curves ============ */
  step("Two small fixes with big ablation gains: BiasNorm keeps vector-length information (LayerNorm throws it away), " +
       "and SwooshR/L keep a non-vanishing slope for negative inputs (Swish goes flat and strands modules).",
    "BiasNorm: x / RMS[x − b] · exp(γ) · ablation WER (clean/other): LN 2.29/4.97 · Swish 2.27/5.37 · base 2.21/4.79",
    function (g) {
      var i, x, pts1 = "", pts2 = "", pts3 = "";
      /* left tile: BiasNorm */
      box(g, 40, 120, 400, 150, "#16222c", C.teal);
      TX(g, 60, 150, "BiasNorm", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 60, 178, "x / RMS[x − b] · exp(γ)", { "font-size": 16, fill: C.ink });
      TX(g, 60, 206, "no mean subtraction; b keeps the", { "font-size": 13.5, fill: C.sub });
      TX(g, 60, 226, "vector length alive. LayerNorm lets a", { "font-size": 13.5, fill: C.sub });
      TX(g, 60, 246, "channel stick at 50, or modules die at 1e−6.", { "font-size": 13.5, fill: C.red });
      /* right tile: curves */
      box(g, 480, 120, 440, 250, "#1a1a24", C.purple);
      TX(g, 500, 148, "activations on [−4, 4]", { "font-size": 14, fill: C.sub });
      var cx0 = 500, cw = 400, cy0 = 300, ch = 130;
      S("line", { x1: cx0, y1: cy0, x2: cx0 + cw, y2: cy0, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: cx0 + cw / 2, y1: cy0 - ch, x2: cx0 + cw / 2, y2: cy0 + 20, stroke: C.line, "stroke-width": 1 }, g);
      function swish(v) { return v / (1 + Math.exp(-v)); }
      function swooshR(v) { return Math.log(1 + Math.exp(v - 1)) - 0.08 * v - 0.313261687; }
      function swooshL(v) { return Math.log(1 + Math.exp(v - 4)) - 0.08 * v - 0.035; }
      function curve(f, scale) {
        var d = "";
        for (i = 0; i <= 80; i++) {
          x = -4 + i * 0.1;
          var px = cx0 + (x + 4) / 8 * cw;
          var py = cy0 - f(x) / scale * ch;
          d += (i === 0 ? "M" : "L") + px.toFixed(1) + " " + clamp(py, cy0 - ch, cy0 + 18).toFixed(1);
        }
        return d;
      }
      var pS = S("path", { d: curve(swish, 1.3), fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
      var pR = S("path", { d: curve(swooshR, 1.3), fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var pL = S("path", { d: curve(swooshL, 1.3), fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, cx0 + cw / 2, cy0 + 36, "x", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      /* legend */
      TX(g, 500, 350, "— — Swish (flat for x<0)", { "font-size": 12.5, fill: C.red });
      TX(g, 680, 350, "— SwooshR", { "font-size": 12.5, fill: C.teal });
      TX(g, 790, 350, "— SwooshL", { "font-size": 12.5, fill: C.purple });
      TX(g, 500, 172, "negative slope never vanishes →", { "font-size": 12.5, fill: C.sub });
      TX(g, 500, 190, "Adam denominators stay alive", { "font-size": 12.5, fill: C.sub });
      /* bottom: ablation bars */
      S("line", { x1: 40, y1: 384, x2: 920, y2: 384, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 40, 410, "Ablation (test-clean / test-other WER):", { "font-size": 14, fill: C.sub });
      var bars = [
        { lab: "LayerNorm", v: "2.29 / 4.97", w: 300, c: C.red },
        { lab: "Swish", v: "2.27 / 5.37", w: 300, c: C.red },
        { lab: "Zipformer-M", v: "2.21 / 4.79", w: 260, c: C.teal }
      ];
      /* three chips side by side */
      for (i = 0; i < 3; i++) {
        var bx = 40 + i * 300;
        TX(g, bx, 436, bars[i].lab + ":  " + bars[i].v, { "font-size": 14.5, fill: bars[i].c, "font-weight": 700 });
      }
      var paths = [pR, pL];
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < paths.length; i++) {
            var p = paths[i], len = p.__len || (p.__len = p.getTotalLength());
            p.setAttribute("stroke-dasharray", len);
            p.setAttribute("stroke-dashoffset", len * (1 - clamp(e * 2 - i * 0.35, 0, 1)));
          }
        }
      };
    });
  /* ============ scene 5 — ScaledAdam ============ */
  step("ScaledAdam multiplies every update by the tensor's RMS scale r, and learns r itself " +
       "(Adam on h = g·θ, η = 0.1). Relative learning speed becomes equal for small and large parameters.",
    "Adam ignores parameter scale → 2.38 / 5.51 WER · ScaledAdam (Eden, α_base = 0.045) → 2.21 / 4.79",
    function (g) {
      var i;
      /* left: Adam */
      TX(g, 240, 126, "Adam", { "font-size": 17, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(g, 240, 150, "same absolute step Δ for everyone", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* right: ScaledAdam */
      TX(g, 720, 126, "ScaledAdam", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 720, 150, "step ∝ r = RMS[θ]", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 480, y1: 110, x2: 480, y2: 370, stroke: C.line, "stroke-width": 1 }, g);
      /* two parameters: small (r=0.01) and large (r=10) */
      var params = [
        { lab: "small θ", r: "r = 0.01", frac: 0.12, col: C.blue },
        { lab: "large θ", r: "r = 10", frac: 1.0, col: C.orange }
      ];
      var arrowsL = [], arrowsR = [];
      for (i = 0; i < 2; i++) {
        var y = 200 + i * 90;
        /* left panel: tiny Δ relative to big param */
        TX(g, 80, y, params[i].lab, { "font-size": 14, fill: params[i].col });
        TX(g, 80, y + 20, params[i].r, { "font-size": 12.5, fill: C.dim });
        box(g, 190, y - 14, 180, 26, "#1a2430", C.line);
        arrowsL.push(arrowLine(g, 190, y + 26, 190 + 18 + params[i].frac * 60, y + 26, C.red));
        TX(g, 190 + 26 + params[i].frac * 60, y + 31, "Δ", { "font-size": 13, fill: C.red });
        /* right panel: Δ ∝ r */
        TX(g, 560, y, params[i].lab, { "font-size": 14, fill: params[i].col });
        TX(g, 560, y + 20, params[i].r, { "font-size": 12.5, fill: C.dim });
        box(g, 660, y - 14, 220, 26, "#1a2430", C.line);
        arrowsR.push(arrowLine(g, 660, y + 26, 660 + 20 + params[i].frac * 160, y + 26, C.teal));
        TX(g, 660 + 28 + params[i].frac * 160, y + 31, "r·Δ", { "font-size": 13, fill: C.teal });
      }
      TX(g, 240, 356, "small θ learns too fast, large θ too slow (relative to r)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      TX(g, 720, 356, "Δ/r equal → every tensor learns at the same relative speed", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      /* bottom: scale learning + WER */
      S("line", { x1: 40, y1: 380, x2: 920, y2: 380, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 40, 408, "Scale is learned too:  Adam on h = g ⊙ θ  →  tensors can shrink  (η = 0.1)", { "font-size": 14.5, fill: C.sub });
      TX(g, 40, 434, "LibriSpeech WER:", { "font-size": 14, fill: C.dim });
      TX(g, 200, 434, "Adam 2.38 / 5.51", { "font-size": 15, "font-weight": 700, fill: C.red });
      TX(g, 420, 434, "vs", { "font-size": 14, fill: C.dim });
      TX(g, 460, 434, "ScaledAdam 2.21 / 4.79", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var cnt = makeCounters(g, [
        { x: 240, c: C.teal, label: "update scaling factor r" },
        { x: 520, c: C.gold, label: "scale-learning rate η" },
        { x: 800, c: C.blue, label: "α_base (Eden schedule)" }
      ]);
      cnt.hide(0);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 2; i++) {
            reveal(arrowsL[i], clamp(e * 3 - i * 0.3, 0, 1));
            reveal(arrowsR[i], clamp(e * 3 - 0.6 - i * 0.3, 0, 1));
          }
          cnt.set(["× r", "0.1", "0.045"]);
          cnt.hide(clamp(e * 3 - 2, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline: faster AND better ============ */
  step("On LibriSpeech, Zipformer-L beats every comparison encoder with over 50% fewer FLOPs — " +
       "and with 8 A100s for 170 epochs it reaches 2.00 / 4.38% WER, the first model to match the original Conformer-L.",
    "Encoder GFLOPs + WER (clean/other), 30 s audio · Figure 3: same story in inference time & peak memory (V100)",
    function (g) {
      var i;
      TX(g, 40, 126, "encoder cost vs accuracy (LibriSpeech)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var rows = [
        { lab: "Squeezeformer-L", g: 333.7, wer: "2.47 / 5.97", c: C.slate },
        { lab: "Conformer-L pruned", g: 294.2, wer: "2.46 / 5.55", c: C.red },
        { lab: "E-Branchformer-L", g: 284.4, wer: "2.14 / 4.55", c: C.slate },
        { lab: "Zipformer-L", g: 107.7, wer: "2.06 / 4.63", c: C.teal },
        { lab: "Zipformer-M", g: 62.9, wer: "2.21 / 4.79", c: C.teal },
        { lab: "Zipformer-S", g: 40.8, wer: "2.42 / 5.73", c: C.teal }
      ];
      var bars = [], labels = [];
      for (i = 0; i < rows.length; i++) {
        var y = 150 + i * 42;
        TX(g, 40, y + 19, rows[i].lab, { "font-size": 13.5, fill: rows[i].c });
        bars.push(S("rect", { x: 230, y: y, width: 0, height: 26, rx: 4, fill: rows[i].c, opacity: 0.85 }, g));
        labels.push(TX(g, 0, y + 19, "", { "font-size": 13, fill: C.ink }));
      }
      var cnt = makeCounters(g, [
        { x: 180, c: C.teal, label: "fewer FLOPs than Conformer-L" },
        { x: 500, c: C.gold, label: "best WER, Zipformer-L* (8×A100, 170 ep)" },
        { x: 810, c: C.blue, label: "model to match Conformer's numbers" }
      ]);
      cnt.hide(0);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < rows.length; i++) {
            var w = rows[i].g * 1.42 * clamp(e * 2 - i * 0.12, 0, 1);
            bars[i].setAttribute("width", w);
            labels[i].setAttribute("x", 236 + w);
            labels[i].textContent = rows[i].g + " GFLOPs · " + rows[i].wer;
            labels[i].setAttribute("opacity", clamp(e * 2 - i * 0.12 - 0.5, 0, 1));
          }
          cnt.set(["> 50%", "2.00 / 4.38", "1st"]);
          cnt.hide(clamp(e * 2.4 - 1.4, 0, 1));
        }
      };
    });
  /* ============ mount ============ */
  var DUR = 2800, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Zipformer: downsample attention, not information", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A U-Net-like ASR encoder with shared attention weights, BiasNorm, Swoosh and ScaledAdam.",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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