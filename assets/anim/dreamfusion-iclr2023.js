(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8"
  };
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, size, fill, weight, anchor) {
    var t = S("text", {
      x: x, y: y, "font-size": size, fill: fill || C.ink,
      "font-weight": weight || 400, "text-anchor": anchor || "start",
      "font-family": "inherit"
    }, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }
  function box(g, x, y, w, h, stroke, fill, r) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: r == null ? 8 : r,
      fill: fill || "#141b23", stroke: stroke || C.line, "stroke-width": 1.5
    }, g);
  }
  function arrowLine(g, x1, y1, x2, y2, color) {
    var ln = S("line", {
      x1: x1, y1: y1, x2: x2, y2: y2,
      stroke: color || C.dim, "stroke-width": 2
    }, g);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    ln.setAttribute("stroke-dasharray", ln.__len);
    ln.setAttribute("stroke-dashoffset", ln.__len);
    return ln;
  }
  function reveal(ln, e) { ln.setAttribute("stroke-dashoffset", ln.__len * (1 - e)); }
  function fade(e, o) { e.setAttribute("opacity", o); }

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }
  var DUR = 2800, HOLD = 500;

  function stagger(els, t) {
    var n = els.length || 1;
    els.forEach(function (e, i) {
      var a = i * 0.55 / n;
      fade(e, seg(t, a, a + 0.3));
      if (e.__len != null) reveal(e, seg(t, a, a + 0.3));
    });
  }

  // ---- Scene 1: the 3D data wall ----
  step("Text-to-image is solved; text-to-3D is blocked by a wall of missing data.",
       "Source: paper \u00a71, Introduction", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 124, "The 2D wall of plenty sits next to the 3D wall of nothing.", 13, C.sub, 600, "middle"));
    var grp = [box(g, 60, 150, 410, 200, C.teal)];
    grp.push(TX(g, 80, 180, "2D: diffusion models rule", 15, C.teal, 700));
    grp.push(TX(g, 80, 210, "Huge text-to-image models (Imagen) produce", 12, C.ink));
    grp.push(TX(g, 80, 232, "photoreal pictures from open vocabulary text.", 12, C.ink));
    grp.push(TX(g, 80, 262, "Trained on massive image-text corpora -", 12, C.sub));
    grp.push(TX(g, 80, 284, "the supervision is cheap and plentiful.", 12, C.sub));
    grp.push(TX(g, 80, 314, "But they only ever answer with flat pixels.", 12, C.dim));
    flat = flat.concat(grp);
    grp = [box(g, 490, 150, 410, 200, C.red)];
    grp.push(TX(g, 510, 180, "3D: the data wall", 15, C.red, 700));
    grp.push(TX(g, 510, 210, "No comparable text-to-3D model exists", 12, C.ink));
    grp.push(TX(g, 510, 232, "because labeled 3D data barely exists:", 12, C.ink));
    grp.push(TX(g, 510, 262, "3D assets are scarce, unstandardized,", 12, C.sub));
    grp.push(TX(g, 510, 284, "and far fewer than image-text pairs.", 12, C.sub));
    grp.push(TX(g, 510, 314, "Prior attempt: Dream Fields (CLIP + NeRF)", 12, C.dim));
    grp.push(TX(g, 510, 334, "\u2192 flat, unrealistic blobs.", 12, C.dim));
    flat = flat.concat(grp);
    grp = [box(g, 60, 375, 840, 95, C.gold)];
    grp.push(TX(g, 80, 405, "DreamFusion\u2019s answer: distill the 2D model into 3D", 14, C.gold, 700));
    grp.push(TX(g, 80, 432, "Score Distillation Sampling (SDS) turns the frozen diffusion model into a differentiable 3D critic - zero 3D training data.", 12, C.sub));
    flat = flat.concat(grp);
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 2: the gradient trick ----
  step("The whole paper is one deleted factor in a gradient.",
       "Source: paper \u00a72, \u00a73.1, Eqs. (1)-(4)", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 124, "Start from the diffusion training loss, minimized over NeRF weights - then drop the U-Net Jacobian.", 13, C.sub, 600, "middle"));
    var grp = [box(g, 60, 150, 840, 78, C.line)];
    grp.push(TX(g, 480, 180, "True gradient of L_Diff w.r.t. x (chain rule through the noise prediction):", 12, C.sub, 500, "middle"));
    grp.push(TX(g, 480, 208, "\u2207 = w(t) \u00b7 (\u03b5\u0302\u2212\u03b5) \u00b7 \u2202\u03b5\u0302\u2091/\u2202z\u209c \u00b7 \u2202x/\u2202\u03b8", 16, C.ink, 700, "middle"));
    flat = flat.concat(grp);
    grp = [box(g, 60, 250, 260, 110, C.teal)];
    grp.push(TX(g, 190, 278, "KEEP: \u03b5\u0302\u2212\u03b5", 14, C.teal, 700, "middle"));
    grp.push(TX(g, 190, 302, "noise residual, wrapped in", 11, C.sub, 400, "middle"));
    grp.push(TX(g, 190, 320, "stopgrad: low-variance,", 11, C.sub, 400, "middle"));
    grp.push(TX(g, 190, 338, "structure-rich direction", 11, C.sub, 400, "middle"));
    flat = flat.concat(grp);
    grp = [box(g, 350, 250, 260, 110, C.red)];
    grp.push(TX(g, 480, 278, "DROP: \u2202\u03b5\u0302\u2091/\u2202z\u209c", 14, C.red, 700, "middle"));
    grp.push(TX(g, 480, 302, "the U-Net\u2019s own Jacobian:", 11, C.sub, 400, "middle"));
    grp.push(TX(g, 480, 320, "expensive backprop through", 11, C.sub, 400, "middle"));
    grp.push(TX(g, 480, 338, "the net; ill-conditioned", 11, C.sub, 400, "middle"));
    flat = flat.concat(grp);
    grp = [box(g, 640, 250, 260, 110, C.teal)];
    grp.push(TX(g, 770, 278, "KEEP: \u2202x/\u2202\u03b8", 14, C.teal, 700, "middle"));
    grp.push(TX(g, 770, 302, "renderer Jacobian: free -", 11, C.sub, 400, "middle"));
    grp.push(TX(g, 770, 320, "NeRF backprop you already", 11, C.sub, 400, "middle"));
    grp.push(TX(g, 770, 338, "do every training step", 11, C.sub, 400, "middle"));
    flat = flat.concat(grp);
    grp = [box(g, 60, 385, 840, 90, C.gold)];
    grp.push(TX(g, 480, 413, "\u2207\u03b8 L_SDS = E[ w(t) (\u03b5\u0302\u2091(z\u209c; y, t) \u2212 \u03b5) \u00b7 \u2202x/\u2202\u03b8 ]", 15, C.gold, 700, "middle"));
    grp.push(TX(g, 480, 440, "Not ad hoc: this is exactly \u2207 of a weighted KL between the noised-render distribution and the model density (Eq. 4).", 12, C.sub, 500, "middle"));
    grp.push(TX(g, 480, 460, "Reverse KL is mode-seeking \u2192 high quality, low seed diversity.", 11, C.dim, 500, "middle"));
    flat = flat.concat(grp);
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 3: the optimization loop ----
  step("One 3D object = one loop: render, diffuse, subtract, backprop - 15,000 times.",
       "Source: paper \u00a73.2, Figure 3, Appendix A.2", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 124, "Every step: a random camera looks at the same NeRF; the frozen critic scores each view into the same weights.", 13, C.sub, 600, "middle"));
    var grp = [box(g, 60, 160, 200, 76, C.blue)];
    grp.push(TX(g, 160, 188, "1. render", 13, C.blue, 700, "middle"));
    grp.push(TX(g, 160, 208, "Mip-NeRF 360 \u2192 64\u00d764", 11, C.sub, 400, "middle"));
    grp.push(TX(g, 160, 226, "random camera + light", 11, C.sub, 400, "middle"));
    flat = flat.concat(grp);
    var ln = arrowLine(g, 260, 198, 305, 198, C.dim); flat.push(ln);
    grp = [box(g, 310, 160, 200, 76, C.purple)];
    grp.push(TX(g, 410, 188, "2. diffuse + denoise", 13, C.purple, 700, "middle"));
    grp.push(TX(g, 410, 208, "z\u209c = \u03b1\u209cx + \u03c3\u209c\u03b5, t ~ U(0.02, 0.98)", 11, C.sub, 400, "middle"));
    grp.push(TX(g, 410, 226, "frozen Imagen, \u03c9 = 100", 11, C.sub, 400, "middle"));
    flat = flat.concat(grp);
    ln = arrowLine(g, 510, 198, 555, 198, C.dim); flat.push(ln);
    grp = [box(g, 560, 160, 180, 76, C.teal)];
    grp.push(TX(g, 650, 188, "3. residual", 13, C.teal, 700, "middle"));
    grp.push(TX(g, 650, 208, "stopgrad[\u03b5\u0302 \u2212 \u03b5]", 12, C.ink, 600, "middle"));
    grp.push(TX(g, 650, 226, "the edit the model wants", 11, C.sub, 400, "middle"));
    flat = flat.concat(grp);
    ln = arrowLine(g, 740, 198, 785, 198, C.dim); flat.push(ln);
    grp = [box(g, 790, 160, 110, 76, C.gold)];
    grp.push(TX(g, 845, 188, "4. update", 13, C.gold, 700, "middle"));
    grp.push(TX(g, 845, 208, "backprop \u2202x/\u2202\u03b8", 11, C.ink, 600, "middle"));
    grp.push(TX(g, 845, 226, "Shampoo", 11, C.sub, 400, "middle"));
    flat = flat.concat(grp);
    ln = arrowLine(g, 845, 240, 845, 300, C.gold); flat.push(ln);
    grp = [box(g, 200, 305, 700, 60, C.line)];
    grp.push(TX(g, 550, 330, "same NeRF weights updated by every viewpoint - consistency is enforced by sharing \u03b8", 12, C.ink, 600, "middle"));
    grp.push(TX(g, 550, 350, "the U-Net is never trained; all gradients stay inside the renderer", 11, C.dim, 400, "middle"));
    flat = flat.concat(grp);
    ln = arrowLine(g, 200, 335, 160, 335, C.gold); flat.push(ln);
    ln = arrowLine(g, 160, 335, 160, 240, C.gold); flat.push(ln);
    grp = [box(g, 60, 390, 410, 85, C.line)];
    grp.push(TX(g, 80, 418, "Prompt is view-dependent", 13, C.ink, 700));
    grp.push(TX(g, 80, 440, "'a red sponge, front view / back view / ...'", 11, C.sub));
    grp.push(TX(g, 80, 460, "stops Janus (multi-face) artifacts", 11, C.dim));
    flat = flat.concat(grp);
    grp = [box(g, 490, 390, 410, 85, C.line)];
    grp.push(TX(g, 510, 418, "Cost: 15,000 iterations", 13, C.ink, 700));
    grp.push(TX(g, 510, 440, "4 TPUv4 chips, ~1.5 hours per object", 11, C.sub));
    grp.push(TX(g, 510, 460, "Distributed Shampoo, lr 1e-9 \u2192 1e-4 warmup, cosine to 1e-6", 11, C.dim));
    flat = flat.concat(grp);
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });
  // ---- Scene 4: generative NeRF ----
  step("A NeRF built for a critic that only knows real photographs.",
       "Source: paper \u00a73.2, Eqs. (5)-(7), Appendix A.2", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 124, "Imagen knows baked-in lighting - so DreamFusion's NeRF predicts clay color, and lighting must depend on geometry.", 13, C.sub, 600, "middle"));
    var grp = [box(g, 60, 150, 270, 170, C.blue)];
    grp.push(TX(g, 80, 178, "MLP(\u03bc; \u03b8)", 14, C.blue, 700));
    grp.push(TX(g, 80, 204, "input: 3D point \u03bc", 12, C.ink));
    grp.push(TX(g, 80, 226, "outputs:", 12, C.sub));
    grp.push(TX(g, 80, 248, "\u03c4  density \u2192 opacity", 12, C.ink));
    grp.push(TX(g, 80, 268, "\u03c1  albedo (clay color)", 12, C.ink));
    grp.push(TX(g, 80, 292, "8 hierarchical samples/ray", 11, C.dim));
    grp.push(TX(g, 80, 308, "(Mip-NeRF 360 variant)", 11, C.dim));
    flat = flat.concat(grp);
    grp = [box(g, 350, 150, 270, 170, C.purple)];
    grp.push(TX(g, 370, 178, "Normals for free", 14, C.purple, 700));
    grp.push(TX(g, 370, 206, "n = \u2212\u2207\u03c4 / \u2016\u2207\u03c4\u2016", 13, C.ink, 600));
    grp.push(TX(g, 370, 230, "surface normal = normalized", 11, C.sub));
    grp.push(TX(g, 370, 248, "negative density gradient -", 11, C.sub));
    grp.push(TX(g, 370, 266, "geometry falls out of the", 11, C.sub));
    grp.push(TX(g, 370, 284, "same field the renderer uses.", 11, C.sub));
    flat = flat.concat(grp);
    grp = [box(g, 640, 150, 260, 170, C.orange)];
    grp.push(TX(g, 660, 178, "Lambertian shading", 14, C.orange, 700));
    grp.push(TX(g, 660, 204, "c = \u03c1 \u2218 (light facing n", 12, C.ink));
    grp.push(TX(g, 660, 224, "+ ambient) ", 12, C.ink));
    grp.push(TX(g, 660, 248, "random point light \u2113 each step;", 11, C.sub));
    grp.push(TX(g, 660, 266, "lighting reveals geometry", 11, C.sub));
    grp.push(TX(g, 660, 284, "that flat color hides.", 11, C.sub));
    flat = flat.concat(grp);
    grp = [box(g, 60, 340, 840, 70, C.teal)];
    grp.push(TX(g, 80, 368, "The textureless trick: 50% of renders replace albedo with white", 13, C.teal, 700));
    grp.push(TX(g, 80, 392, "so the critic can only judge shape. Shading runs on 75% of steps (off for the first 1,000). Removing this: \u221212.5 pts geometry.", 11, C.sub));
    flat = flat.concat(grp);
    grp = [box(g, 60, 425, 840, 55, C.line)];
    grp.push(TX(g, 480, 450, "Volume rendering is the differentiable g(\u03b8): C = \u03a3 w\u1d62c\u1d62, w\u1d62 = \u03b1\u1d62 \u220f(1\u2212\u03b1\u2c7c) - every pixel edit flows back into \u03b8.", 12, C.ink, 600, "middle"));
    flat = flat.concat(grp);
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 5: why it converges ----
  step("SDS alone over-smooths - three design choices make it work.",
       "Source: paper \u00a73.2, \u00a74, Fig. 6, Fig. 9, App. A.5", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 124, "Each choice patches one failure mode of na\u00efve score distillation.", 13, C.sub, 600, "middle"));
    var grp = [box(g, 60, 150, 270, 210, C.blue)];
    grp.push(TX(g, 80, 178, "View-dependent prompts", 14, C.blue, 700));
    grp.push(TX(g, 80, 204, "Prompt gains the camera", 12, C.ink));
    grp.push(TX(g, 80, 224, "direction: front / back /", 12, C.ink));
    grp.push(TX(g, 80, 244, "left / right / up / down.", 12, C.ink));
    grp.push(TX(g, 80, 274, "Fixes the Janus problem:", 12, C.sub));
    grp.push(TX(g, 80, 294, "without them the bulldog", 12, C.sub));
    grp.push(TX(g, 80, 314, "grows multiple faces (Fig. 6i).", 12, C.sub));
    grp.push(TX(g, 80, 340, "Elevation sampled in [\u221210\u00b0, 60\u00b0].", 11, C.dim));
    flat = flat.concat(grp);
    grp = [box(g, 350, 150, 260, 210, C.gold)];
    grp.push(TX(g, 370, 178, "Guidance \u03c9 = 100", 14, C.gold, 700));
    grp.push(TX(g, 370, 204, "Image sampling is happy", 12, C.ink));
    grp.push(TX(g, 370, 224, "at \u03c9 \u2208 [5, 30]. SDS runs", 12, C.ink));
    grp.push(TX(g, 370, 244, "\u03c9 = 100: reverse KL over-", 12, C.ink));
    grp.push(TX(g, 370, 264, "smooths at small weights.", 12, C.ink));
    grp.push(TX(g, 370, 294, "Sweep \u03c9 \u2208 {25, 50, 75,", 12, C.sub));
    grp.push(TX(g, 370, 314, "100, 250} \u00b7 3 seeds (Fig. 9):", 12, C.sub));
    grp.push(TX(g, 370, 334, "100 best; 250 burns texture.", 12, C.sub));
    flat = flat.concat(grp);
    grp = [box(g, 630, 150, 270, 210, C.teal)];
    grp.push(TX(g, 650, 178, "Regularizers", 14, C.teal, 700));
    grp.push(TX(g, 650, 204, "Orientation loss: visible", 12, C.ink));
    grp.push(TX(g, 650, 224, "normals must face camera,", 12, C.ink));
    grp.push(TX(g, 650, 244, "weight 1e-2, annealed from", 12, C.ink));
    grp.push(TX(g, 650, 264, "1e-4 over first 5k steps.", 12, C.ink));
    grp.push(TX(g, 650, 294, "stopgrad on weights blocks", 12, C.sub));
    grp.push(TX(g, 650, 314, "the 'shrink the object away'", 12, C.sub));
    grp.push(TX(g, 650, 334, "degenerate minimum.", 12, C.sub));
    flat = flat.concat(grp);
    grp = [box(g, 60, 385, 840, 90, C.line)];
    grp.push(TX(g, 480, 413, "Plus: covariance annealing 5e-2 \u2192 2e-3 over 5k of 15k steps, opacity loss in [1e-3, 5e-3],", 12, C.sub, 600, "middle"));
    grp.push(TX(g, 480, 435, "bounding sphere radius 1.4, random light position, t-weight w(t) = \u03c3\u209c\u00b2 (uniform works similarly).", 12, C.sub, 600, "middle"));
    grp.push(TX(g, 480, 458, "Result: watertight, relightable meshes instead of over-smoothed blobs.", 12, C.teal, 700, "middle"));
    flat = flat.concat(grp);
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 6: headline ----
  step("Headline: zero 3D datasets, one optimizer - near-photo color, 30\u00d7 better geometry.",
       "Source: paper Table 1, Fig. 6, \u00a74, App. A.2", function (g) {
    var flat = [];
    var stats = [["0", "3D training datasets"], ["64\u00d764", "critic render size"], ["1.5 h", "per object, 4 TPUv4"], ["42.5", "geo R-Precision (%)"]];
    stats.forEach(function (s, i) {
      var x = 60 + i * 218;
      flat.push(box(g, x, 140, 196, 78, i === 3 ? C.teal : C.line));
      flat.push(TX(g, x + 98, 174, s[0], 22, i === 3 ? C.teal : C.ink, 800, "middle"));
      flat.push(TX(g, x + 98, 200, s[1], 12, C.sub, 500, "middle"));
    });
    flat.push(TX(g, 60, 254, "Geometry R-Precision, CLIP B/32 (higher is better)", 13, C.sub, 700));
    var bars = [
      { lab: "Dream Fields (reimpl.)", val: 1.3, col: C.red, w: 1.3 / 42.5 * 420 },
      { lab: "DreamFusion", val: 42.5, col: C.teal, w: 420 }
    ];
    bars.forEach(function (b, i) {
      var y = 272 + i * 40;
      flat.push(TX(g, 60, y + 17, b.lab, 12, C.ink));
      flat.push(S("rect", { x: 220, y: y, width: b.w, height: 24, rx: 4, fill: b.col, opacity: 0.85 }, g));
      flat.push(TX(g, 220 + b.w + 10, y + 17, b.val.toFixed(1), 12, b.col, 700));
    });
    flat.push(TX(g, 60, 362, "Color R-Precision vs reality (CLIP B/32)", 13, C.sub, 700));
    var bars2 = [
      { lab: "Real images (GT)", val: 77.1, col: C.slate, w: 77.1 / 77.1 * 420 },
      { lab: "DreamFusion", val: 75.1, col: C.blue, w: 75.1 / 77.1 * 420 }
    ];
    bars2.forEach(function (b, i) {
      var y = 380 + i * 40;
      flat.push(TX(g, 60, y + 17, b.lab, 12, C.ink));
      flat.push(S("rect", { x: 220, y: y, width: b.w, height: 24, rx: 4, fill: b.col, opacity: 0.85 }, g));
      flat.push(TX(g, 220 + b.w + 10, y + 17, b.val.toFixed(1), 12, b.col, 700));
    });
    var grp = [box(g, 60, 460, 840, 30, C.gold)];
    flat.push(grp[0]);
    flat.push(TX(g, 480, 481, "Color within ~2 points of photographs - geometry 30\u00d7 the prior state of the art.", 12, C.gold, 700, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var qs = new URLSearchParams(location.search);
    var forced = qs.get("step");
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var idx = forced ? clamp(parseInt(forced, 10) - 1, 0, STEPS.length - 1) : 0;
    var autoplay = forced == null && !reduced;

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img",
      "aria-label": "Animated explainer: DreamFusion: Text-to-3D using 2D Diffusion" });
    svg.setAttribute("style", "display:block;font-family:inherit;");
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "DreamFusion: Text-to-3D", 22, C.ink, 800);
    TX(svg, 40, 84, "Poole et al. \u00b7 ICLR 2023: a frozen 2D diffusion model becomes a differentiable 3D critic via Score Distillation Sampling", 13, C.sub, 500);
    var stage = S("g", null, svg);
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", 13, C.dim, 500);

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML = '<div class="pwa-btns"><button class="pwa-btn" data-a="prev">Prev</button>' +
      '<button class="pwa-btn" data-a="play">Play</button>' +
      '<button class="pwa-btn" data-a="next">Next</button></div>';
    el.appendChild(ctl);
    if (!document.getElementById("pwa-anim-css")) {
      var st = document.createElement("style");
      st.id = "pwa-anim-css";
      st.textContent = ".pwa-ctl{display:flex;justify-content:flex-end;padding:8px 12px}" +
        ".pwa-btns{display:flex;gap:8px}.pwa-btn{background:#141b23;color:#9aa8b6;border:1px solid #27313d;" +
        "border-radius:6px;padding:5px 14px;font-size:13px;cursor:pointer}.pwa-btn:hover{color:#eef3f8;border-color:#3a4653}";
      document.head.appendChild(st);
    }

    var raf = null, t0 = 0, up = null;
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } }
    function show(i, animate) {
      idx = (i + STEPS.length) % STEPS.length;
      stop();
      while (stage.firstChild) stage.removeChild(stage.firstChild);
      footerTx.textContent = STEPS[idx].footer;
      up = STEPS[idx].build(stage);
      if (animate && autoplay) {
        t0 = performance.now();
        var loop = function (now) {
          var t = clamp((now - t0) / DUR, 0, 1);
          if (up) up(t);
          if (t < 1) raf = requestAnimationFrame(loop);
          else raf = setTimeout(function () { raf = null; show(idx + 1, true); }, HOLD);
        };
        raf = requestAnimationFrame(loop);
      } else if (up) up(1);
    }
    ctl.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (!a) return;
      if (a === "prev") show(idx - 1, false);
      else if (a === "next") show(idx + 1, false);
      else { autoplay = !autoplay; if (autoplay) show(idx, true); else stop(); }
    });
    show(idx, autoplay);
    el._pwaDestroy = function () {
      stop();
      if (raf && typeof raf === "number") clearTimeout(raf);
      while (svg.parentNode) svg.parentNode.removeChild(svg);
      while (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      el._pwaDestroy = null;
    };
  }
  window.PaperAnim = { mount: mount };
})();