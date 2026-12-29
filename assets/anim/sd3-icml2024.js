/* Scaling Rectified Flow Transformers for High-Resolution Image Synthesis (SD3, ICML 2024)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/sd3-icml2024.js"></script>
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

  /* ---------- palette (same dark card as the other animations) ---------- */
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — straight paths vs curved paths ============ */
  step("Rectified flow moves noise to image along straight lines — a short path that needs few steps.",
    "Rectified flow: z(t) = (1-t)*x0 + t*eps, a straight line with constant velocity; diffusion paths curve",
    function (g) {
      TX(g, 40, 126, "Sampling = travelling from pure noise to a photo. Which route?",
        { "font-size": 16, fill: C.sub });
      /* endpoints */
      S("rect", { x: 90, y: 200, width: 120, height: 120, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 150, 266, "noise", { "font-size": 15, "font-weight": 700, fill: C.dim, "text-anchor": "middle" });
      TX(g, 150, 186, "eps  (t = 0)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 750, y: 200, width: 120, height: 120, rx: 8, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 810, 266, "image", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 810, 186, "x0  (t = 1)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* paths: straight teal lines vs wavy red beziers */
      var i, paths = [], straight = [], curved = [];
      for (i = 0; i < 5; i++) {
        var y0 = 220 + i * 20, y1 = 220 + i * 20;
        straight.push(S("path", {
          d: "M 210 " + y0 + " L 750 " + y1,
          stroke: C.teal, "stroke-width": 2, fill: "none", opacity: 0
        }, g));
      }
      for (i = 0; i < 4; i++) {
        var a = 228 + i * 26;
        curved.push(S("path", {
          d: "M 210 " + a + " C 330 " + (a - 70 + i * 18) + ", 600 " + (a + 80 - i * 14) + ", 750 " + a,
          stroke: C.red, "stroke-width": 2, fill: "none", opacity: 0
        }, g));
      }
      var lgT = TX(g, 480, 150, "rectified flow — straight, constant velocity",
        { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var lgR = TX(g, 480, 380, "diffusion / EDM — curved, direction keeps changing",
        { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      /* travelling dots */
      var dotS = S("circle", { cx: 210, cy: 260, r: 7, fill: C.teal, opacity: 0 }, g);
      var dotR = S("circle", { cx: 210, cy: 267, r: 7, fill: C.red, opacity: 0 }, g);
      function bez(t) { /* sample the middle red bezier */
        var a = 254, p0 = [210, a], p1 = [330, a - 70 + 26], p2 = [600, a + 80 - 14], p3 = [750, a], u = 1 - t;
        return [
          u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
          u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]
        ];
      }
      var note = TX(g, 480, 414, "Short straight paths → bigger steps, fewer function evaluations.",
        { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var j;
          for (j = 0; j < straight.length; j++)
            straight[j].setAttribute("opacity", ease(clamp(t * 3 - j * 0.12, 0, 1)) * 0.8);
          for (j = 0; j < curved.length; j++)
            curved[j].setAttribute("opacity", ease(clamp(t * 3 - 0.3 - j * 0.12, 0, 1)) * 0.8);
          lgT.setAttribute("opacity", ease(clamp((t - 0.35) * 4, 0, 1)));
          lgR.setAttribute("opacity", ease(clamp((t - 0.45) * 4, 0, 1)));
          var p = ease(clamp((t - 0.5) / 0.4, 0, 1));
          dotS.setAttribute("opacity", t > 0.45 ? 1 : 0);
          dotR.setAttribute("opacity", t > 0.45 ? 1 : 0);
          dotS.setAttribute("cx", lerp(210, 750, p));
          dotS.setAttribute("cy", 260);
          var bp = bez(p);
          dotR.setAttribute("cx", bp[0]);
          dotR.setAttribute("cy", bp[1]);
          note.setAttribute("opacity", ease(clamp((t - 0.8) * 5, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — logit-normal timesteps ============ */
  step("Training samples timesteps t ~ logit-normal: practice mostly at mid noise levels.",
    "rf/lognorm(0,1) wins Table 1: rank 1.54 overall, 1.25 at 5 steps — vs 15.58 for the worst EDM variant",
    function (g) {
      TX(g, 40, 126, "Which noise level gets the training signal? Density of sampled t:",
        { "font-size": 16, fill: C.sub });
      /* histogram: 20 bins of logit-normal(0,1)-ish density, peak at t=0.5 */
      var bars = [], i, N = 20, bw = 30, x0 = 180;
      for (i = 0; i < N; i++) {
        var u = (i + 0.5) / N;
        var h = Math.exp(-Math.pow(u - 0.5, 2) / (2 * 0.19 * 0.19));
        bars.push(S("rect", {
          x: x0 + i * bw, y: 330, width: bw - 4, height: 0, rx: 2, fill: C.teal
        }, g));
        bars[i].__h = 150 * h;
      }
      S("line", { x1: x0 - 8, y1: 332, x2: x0 + N * bw + 4, y2: 332, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, x0 + 2 * bw, 356, "t = 0  (clean)", { "font-size": 13.5, fill: C.dim });
      TX(g, x0 + N * bw / 2, 356, "t = 0.5", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, x0 + N * bw - 30, 356, "t = 1  (noise)", { "font-size": 13.5, fill: C.dim });
      var l1 = TX(g, 40, 158, "t = sigmoid(u),  u ~ N(0.0, 1.0)",
        { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 });
      var l5 = TX(g, 40, 184, "→ mid noise levels get the most training signal",
        { "font-size": 15, fill: C.sub, opacity: 0 });
      var l2 = TX(g, 620, 158, "Table 1 ranking:", { "font-size": 16, fill: C.sub, opacity: 0 });
      var l3 = TX(g, 620, 184, "rf/lognorm(0,1): 1.54 avg",
        { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      var l3b = TX(g, 620, 206, "1.25 avg rank @5 steps",
        { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      var l4 = TX(g, 620, 228, "worst EDM variant: 15.58",
        { "font-size": 15, fill: C.red, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "best formulation rank" },
        { x: 480, c: C.ink, label: "rank at 5 sampling steps" },
        { x: 760, c: C.blue, label: "FID ImageNet (rf/lognorm)" }
      ]);
      return {
        update: function (t) {
          var j, e = ease(clamp(t / 0.5, 0, 1));
          for (j = 0; j < N; j++) {
            var h = bars[j].__h * clamp(e * 24 - j, 0, 1);
            bars[j].setAttribute("height", h);
            bars[j].setAttribute("y", 330 - h);
          }
          l1.setAttribute("opacity", ease(clamp((t - 0.3) * 4, 0, 1)));
          l5.setAttribute("opacity", ease(clamp((t - 0.38) * 4, 0, 1)));
          l2.setAttribute("opacity", ease(clamp((t - 0.45) * 4, 0, 1)));
          l3.setAttribute("opacity", ease(clamp((t - 0.55) * 4, 0, 1)));
          l3b.setAttribute("opacity", ease(clamp((t - 0.63) * 4, 0, 1)));
          l4.setAttribute("opacity", ease(clamp((t - 0.72) * 4, 0, 1)));
          ctr.set(["1.54", "1.25", "45.78"]);
        }
      };
    });

  /* ============ scene 3 — MM-DiT joint attention ============ */
  step("MM-DiT: image tokens and text tokens get separate weights, but attend jointly.",
    "MM-DiT: two weight streams, one joint attention over 4096 image + 77+77 text tokens — depth 38 ≈ 8B params",
    function (g) {
      TX(g, 40, 126, "Inside one MM-DiT block at 1024×1024", { "font-size": 16, fill: C.sub });
      /* image stream */
      var imgBox = S("rect", { x: 90, y: 170, width: 170, height: 150, rx: 8, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g);
      var imgT1 = TX(g, 175, 210, "image tokens", { "font-size": 16, "font-weight": 800, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var imgT2 = TX(g, 175, 234, "4096 (2×2 patches)", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var imgT3 = TX(g, 175, 262, "own weights", { "font-size": 13.5, "font-weight": 700, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      /* text stream */
      var txtBox = S("rect", { x: 700, y: 170, width: 170, height: 150, rx: 8, fill: "#131a22", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g);
      var txtT1 = TX(g, 785, 210, "text tokens", { "font-size": 16, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var txtT2 = TX(g, 785, 234, "77 + 77 tokens", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var txtT3 = TX(g, 785, 262, "own weights", { "font-size": 13.5, "font-weight": 700, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      /* joint attention */
      var attBox = S("rect", { x: 340, y: 340, width: 280, height: 66, rx: 10, fill: "#131a22", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var attT = TX(g, 480, 368, "joint self-attention", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var attT2 = TX(g, 480, 392, "one softmax over both streams", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      /* arrows both directions */
      var ar1 = S("path", { d: "M 265 245 L 345 345", stroke: C.blue, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      var ar2 = S("path", { d: "M 695 245 L 615 345", stroke: C.orange, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      var ar3 = S("path", { d: "M 400 340 L 300 250", stroke: C.teal, "stroke-width": 2, fill: "none", opacity: 0, "stroke-dasharray": "4 4" }, g);
      var ar4 = S("path", { d: "M 560 340 L 660 250", stroke: C.teal, "stroke-width": 2, fill: "none", opacity: 0, "stroke-dasharray": "4 4" }, g);
      var bidir = TX(g, 480, 250, "bidirectional flow", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var mod = TX(g, 480, 170, "shared: timestep + pooled caption modulation",
        { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var l1 = TX(g, 40, 440, "MM-DiT > CrossDiT > UViT > vanilla DiT (Fig 4); 3 weight sets only help a little over 2.",
        { "font-size": 15, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.3, 0, 1));
          imgBox.setAttribute("opacity", e1); imgT1.setAttribute("opacity", e1);
          imgT2.setAttribute("opacity", e1); imgT3.setAttribute("opacity", e1);
          var e2 = ease(clamp((t - 0.12) / 0.3, 0, 1));
          txtBox.setAttribute("opacity", e2); txtT1.setAttribute("opacity", e2);
          txtT2.setAttribute("opacity", e2); txtT3.setAttribute("opacity", e2);
          var e3 = ease(clamp((t - 0.35) / 0.25, 0, 1));
          attBox.setAttribute("opacity", e3); attT.setAttribute("opacity", e3); attT2.setAttribute("opacity", e3);
          var e4 = ease(clamp((t - 0.55) / 0.25, 0, 1));
          ar1.setAttribute("opacity", e4); ar2.setAttribute("opacity", e4);
          ar3.setAttribute("opacity", e4 * 0.8); ar4.setAttribute("opacity", e4 * 0.8);
          bidir.setAttribute("opacity", e4);
          mod.setAttribute("opacity", ease(clamp((t - 0.7) / 0.2, 0, 1)));
          l1.setAttribute("opacity", ease(clamp((t - 0.82) / 0.18, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — resolution shift ============ */
  step("Resolution shift: higher resolution needs more noise — shift timesteps by α = 3.0 at 1024².",
    "Resolution shift keeps noise difficulty constant as pixels grow ×16 (256² → 1024²): α = 3.0 at 1024²",
    function (g) {
      TX(g, 40, 126, "Same model, 16× more pixels → same noise is now too weak. Shift the schedule:",
        { "font-size": 16, fill: C.sub });
      /* axes */
      var px = 120, py = 400, pw = 360, ph = 240;
      S("line", { x1: px, y1: py, x2: px + pw, y2: py, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: px, y1: py, x2: px, y2: py - ph, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, px + pw, py + 24, "t (original noise level)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, px - 40, py - ph / 2, "t′ (shifted)", { "font-size": 14, fill: C.dim, "text-anchor": "middle", transform: "rotate(-90 " + (px - 40) + " " + (py - ph / 2) + ")" });
      TX(g, px, py + 22, "0", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, px + pw, py + 22, "1", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* identity dashed line */
      S("line", { x1: px, y1: py, x2: px + pw, y2: py - ph, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, g);
      var idL = TX(g, px + pw - 30, py - 40, "identity", { "font-size": 13.5, fill: C.dim, opacity: 0 });
      /* shifted curve t' = a t / (1 + (a-1) t), a = 3 */
      var d = "", i, a = 3.0;
      for (i = 0; i <= 40; i++) {
        var u = i / 40;
        var tp = a * u / (1 + (a - 1) * u);
        d += (i === 0 ? "M" : "L") + " " + (px + u * pw) + " " + (py - tp * ph) + " ";
      }
      var curve = S("path", { d: d, stroke: C.teal, "stroke-width": 3, fill: "none", opacity: 0 }, g);
      var dot = S("circle", { cx: px, cy: py, r: 6, fill: C.teal, opacity: 0 }, g);
      var lbl = TX(g, px, py - ph - 10, "t′ = αt / (1 + (α−1)t),  α = 3.0",
        { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
      /* right column explanation */
      var r1 = TX(g, 540, 170, "More pixels = cleaner-looking noise at fixed t",
        { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 });
      var r2 = TX(g, 540, 196, "The model would be under-trained on real noise.",
        { "font-size": 15, fill: C.sub, opacity: 0 });
      var r3 = TX(g, 540, 238, "α = 3.0 at 1024²: every pixel gets its fair share",
        { "font-size": 16, "font-weight": 700, fill: C.blue, opacity: 0 });
      var r4 = TX(g, 540, 264, "of high-noise practice, so few-step sampling works.",
        { "font-size": 15, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 640, c: C.teal, label: "α at 1024² (resolution shift)" },
        { x: 860, c: C.blue, label: "more pixels vs 256²" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.5, 0, 1));
          curve.setAttribute("opacity", e);
          curve.setAttribute("stroke-dasharray", (e * 700) + " 700");
          idL.setAttribute("opacity", ease(clamp((t - 0.2) * 3, 0, 1)));
          lbl.setAttribute("opacity", ease(clamp((t - 0.35) * 3, 0, 1)));
          var p = ease(clamp((t - 0.5) / 0.35, 0, 1));
          dot.setAttribute("opacity", t > 0.45 ? 1 : 0);
          var u = p, tp = a * u / (1 + (a - 1) * u);
          dot.setAttribute("cx", px + u * pw);
          dot.setAttribute("cy", py - tp * ph);
          r1.setAttribute("opacity", ease(clamp((t - 0.15) * 3, 0, 1)));
          r2.setAttribute("opacity", ease(clamp((t - 0.3) * 3, 0, 1)));
          r3.setAttribute("opacity", ease(clamp((t - 0.55) * 3, 0, 1)));
          r4.setAttribute("opacity", ease(clamp((t - 0.7) * 3, 0, 1)));
          ctr.set(["3.0", "×16"]);
        }
      };
    });

  /* ============ scene 5 — scaling and few-step sampling ============ */
  step("Bigger MM-DiT models also become faster samplers: deeper nets lose less at 5 steps.",
    "Table 6: 5-step CLIP drop falls 4.30% → 3.59% → 2.71% as depth 15 → 30 → 38 (path length 191.13 → 185.96)",
    function (g) {
      TX(g, 40, 126, "Scaling to 8B and 5×10²² training FLOPs (Table 6, ImageNet, 256²):",
        { "font-size": 16, fill: C.sub });
      /* grouped bars: per depth, CLIP drop at 5 steps and 50 steps */
      var depths = [15, 30, 38];
      var d5 = [4.30, 3.59, 2.71], d50 = [0.86, 0.70, 0.24];
      var bx = 140, gap = 260, base = 380, hMax = 170, rects = [], labels = [], i;
      S("line", { x1: 100, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 0; i < 3; i++) {
        var x = bx + i * gap;
        var h5 = d5[i] / 4.3 * hMax, h50 = d50[i] / 4.3 * hMax;
        rects.push(S("rect", { x: x, y: base, width: 64, height: 0, rx: 3, fill: C.orange }, g));
        rects.push(S("rect", { x: x + 74, y: base, width: 64, height: 0, rx: 3, fill: C.blue }, g));
        rects[i * 2].__h = h5; rects[i * 2].__b = base;
        rects[i * 2 + 1].__h = h50; rects[i * 2 + 1].__b = base;
        TX(g, x + 69, base + 26, "depth " + depths[i], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        var v5 = TX(g, x + 32, base - h5 - 10, d5[i].toFixed(2) + "%", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
        var v50 = TX(g, x + 106, base - h50 - 10, d50[i].toFixed(2) + "%", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
        labels.push(v5); labels.push(v50);
      }
      var lg1 = TX(g, 140, 156, "■ CLIP score drop at 5 sampling steps (%)", { "font-size": 15, "font-weight": 700, fill: C.orange, opacity: 0 });
      var lg2 = TX(g, 500, 156, "■ CLIP score drop at 50 steps (%)", { "font-size": 15, "font-weight": 700, fill: C.blue, opacity: 0 });
      var note = TX(g, 812, 200, "deeper = more", { "font-size": 14, fill: C.dim, opacity: 0 });
      var note2 = TX(g, 812, 220, "straight", { "font-size": 14, fill: C.dim, opacity: 0 });
      var note3 = TX(g, 812, 240, "a path", { "font-size": 14, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "largest model (params)" },
        { x: 480, c: C.violet, label: "training FLOPs" },
        { x: 760, c: C.orange, label: "5-step CLIP drop, depth 38" }
      ]);
      return {
        update: function (t) {
          lg1.setAttribute("opacity", ease(clamp((t - 0.1) * 4, 0, 1)));
          lg2.setAttribute("opacity", ease(clamp((t - 0.2) * 4, 0, 1)));
          var j;
          for (j = 0; j < 6; j++) {
            var e = ease(clamp(t * 2 - j * 0.12, 0, 1));
            var h = rects[j].__h * e;
            rects[j].setAttribute("height", h);
            rects[j].setAttribute("y", rects[j].__b - h);
          }
          for (j = 0; j < 6; j += 2) {
            labels[j].setAttribute("opacity", ease(clamp(t * 2 - 0.8, 0, 1)));
            labels[j + 1].setAttribute("opacity", ease(clamp(t * 2 - 0.9, 0, 1)));
          }
          note.setAttribute("opacity", ease(clamp((t - 0.7) * 4, 0, 1)));
          note2.setAttribute("opacity", ease(clamp((t - 0.75) * 4, 0, 1)));
          note3.setAttribute("opacity", ease(clamp((t - 0.8) * 4, 0, 1)));
          ctr.set(["8B", "5×10²²", "2.71%"]);
        }
      };
    });

  /* ============ scene 6 — headline: GenEval ============ */
  step("Headline: SD3 with DPO scores 0.74 GenEval overall — ahead of DALL-E 3 (0.67) and SDXL (0.55).",
    "Table 5: SD3 depth 38, 1024², w/ DPO — Overall 0.74, Two objects 0.94 vs DALL-E 3 Overall 0.67",
    function (g) {
      TX(g, 40, 126, "GenEval overall score (Table 5) — higher is better:", { "font-size": 16, fill: C.sub });
      var rows = [
        { name: "SDXL", v: 0.55, c: C.dim },
        { name: "DALL-E 3", v: 0.67, c: C.red },
        { name: "SD3 8B, 1024², +DPO", v: 0.74, c: C.teal }
      ];
      var bx = 320, bwMax = 480, base = 170, bh = 52, gap = 20, bars = [], labels = [], vals = [], i;
      for (i = 0; i < 3; i++) {
        var y = base + i * (bh + gap);
        TX(g, bx - 14, y + bh / 2 + 5, rows[i].name, { "font-size": 15, "font-weight": 700, fill: rows[i].c, "text-anchor": "end" });
        bars.push(S("rect", { x: bx, y: y, width: 0, height: bh, rx: 6, fill: rows[i].c, opacity: rows[i].c === C.dim ? 0.5 : 0.9 }, g));
        vals.push(TX(g, bx + 12, y + bh / 2 + 7, "", { "font-size": 20, "font-weight": 800, fill: C.ink, opacity: 0 }));
        bars[i].__v = rows[i].v; bars[i].__w = rows[i].v / 0.74 * bwMax;
        labels.push(rows[i].name);
      }
      var sub = TX(g, 240, 400, "Under the hood: Two objects 0.94 · Color attribution 0.60 · Counting 0.63",
        { "font-size": 15, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 640, c: C.teal, label: "GenEval overall (w/ DPO)" },
        { x: 860, c: C.blue, label: "two objects" }
      ]);
      return {
        update: function (t) {
          var j;
          for (j = 0; j < 3; j++) {
            var e = ease(clamp(t * 2 - j * 0.25, 0, 1));
            bars[j].setAttribute("width", bars[j].__w * e);
            vals[j].textContent = (bars[j].__v * e).toFixed(2);
            vals[j].setAttribute("x", bx + bars[j].__w * e + 14);
            vals[j].setAttribute("opacity", ease(clamp(e * 2, 0, 1)));
          }
          sub.setAttribute("opacity", ease(clamp((t - 0.75) * 4, 0, 1)));
          ctr.set(["0.74", "0.94"]);
        }
      };
    });

  /* ---------- mount ---------- */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    root.style.color = C.ink;
    root.style.fontFamily = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    TX(svg, 40, 54, "How SD3 turns text into images",
      { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Rectified flow + better latents + curated captions: an 8B model that beats DALL-E 3 on GenEval.",
      { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { st: st, g: g, api: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML =
      "<style>" +
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-play{background:#2dd4bf;color:#04231c}" +
      "</style>" +
      "<button class='pwa-nav' data-a='prev' aria-label='Previous step'>◀ Prev</button>" +
      "<button class='pwa-play' data-a='play' aria-label='Pause'>Pause</button>" +
      "<button class='pwa-nav' data-a='next' aria-label='Next step'>Next ▶</button>" +
      "<span data-r='cap' style='flex:1 1 240px;font-size:15px;color:#c6d0da'></span>" +
      "<span data-r='ind' style='font-size:14px;color:#66737f;font-variant-numeric:tabular-nums;white-space:nowrap'></span>";
    root.appendChild(ctl);
    var capTx = ctl.querySelector("[data-r='cap']");
    var indTx = ctl.querySelector("[data-r='ind']");
    var bPlay = ctl.querySelector("[data-a='play']");

    ctl.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (!a) return;
      if (a === "prev") { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; }
      else if (a === "next") { idx = (idx + 1) % scenes.length; t = 0; }
      else { playing = !playing; }
      render();
    });

    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var m = /[?&]step=(\d+)/.exec(location.search);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1; playing = false;
    }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.setAttribute("aria-label", playing ? "Pause" : "Play");
    }

    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();