/* VA-VAE / LIGHTNINGDIT - animation.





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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }


  function F(t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); }
  function O(el, v) { el.setAttribute("opacity", v); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }
  function bar(g, x, base, w, h, col) {
    return S("rect", { x: x, y: base - h, width: w, height: h, rx: 4, fill: col }, g);
  }
  function poly(g, pts, col, w) {
    return S("polyline", { points: pts, fill: "none", stroke: col, "stroke-width": w || 2.4 }, g);
  }
  function dash(g, x1, y1, x2, y2, col) {
    return S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 1.6,
      "stroke-dasharray": "5 4" }, g);
  }
  function cdot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

  /* ---------- scene 1: two-stage pipeline, one dilemma ---------- */
  step("Latent diffusion generates in a VAE's compressed space - and a plain fact creates the dilemma: fatter latents reconstruct better but train the generator much worse.",
    "Stage 1 trains the tokenizer on reconstruction; stage 2 trains a diffusion transformer on the latents. Fixed compute budget for stage 2.", function (g) {
    box(g, 60, 150, 150, 90, C.line);
    txt(g, 82, 185, "image", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    txt(g, 82, 205, "256 x 256", { "font-size": 11, fill: C.dim });
    arrow(g, 214, 195, 268, 195, C.sub);
    box(g, 272, 150, 150, 90, C.teal);
    txt(g, 292, 185, "VAE", { "font-size": 13, fill: C.teal, "font-weight": 700 });
    txt(g, 292, 205, "visual tokenizer", { "font-size": 11, fill: C.sub });
    arrow(g, 426, 195, 480, 195, C.sub);
    box(g, 484, 150, 150, 90, C.purple);
    txt(g, 502, 185, "latents Z", { "font-size": 13, fill: C.purple, "font-weight": 700 });
    txt(g, 502, 205, "f16: dim d", { "font-size": 11, fill: C.sub });
    arrow(g, 638, 195, 692, 195, C.sub);
    box(g, 696, 150, 190, 90, C.blue);
    txt(g, 716, 185, "DiT", { "font-size": 13, fill: C.blue, "font-weight": 700 });
    txt(g, 716, 205, "diffusion transformer", { "font-size": 11, fill: C.sub });
    txt(g, 272, 132, "stage 1: reconstruction", { "font-size": 11, fill: C.dim });
    txt(g, 484, 132, "stage 2: generation", { "font-size": 11, fill: C.dim });
    box(g, 120, 290, 320, 120, C.teal);
    txt(g, 140, 318, "bigger d -> better rFID", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
    txt(g, 140, 344, "f16d16  rFID 0.49", { "font-size": 11.5, fill: C.sub });
    txt(g, 140, 364, "f16d32  rFID 0.26", { "font-size": 11.5, fill: C.sub });
    txt(g, 140, 384, "f16d64  rFID 0.17", { "font-size": 11.5, fill: C.sub });
    box(g, 520, 290, 320, 120, C.red);
    txt(g, 540, 318, "...but worse FID", { "font-size": 12.5, fill: C.red, "font-weight": 700 });
    txt(g, 540, 344, "f16d16  FID  8.28", { "font-size": 11.5, fill: C.sub });
    txt(g, 540, 364, "f16d32  FID 10.92", { "font-size": 11.5, fill: C.sub });
    txt(g, 540, 384, "f16d64  FID 17.24", { "font-size": 11.5, fill: C.sub });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "The escape routes are bad: scale the generator (SD3 - enormous compute) or cap the tokenizer (Sana, W.A.L.T -", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "lost detail). This paper attacks the latent space itself.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 2: the dilemma in numbers + diagnosis ---------- */
  step("Plot the trade-off: as the latent dimension grows, reconstruction improves while generation collapses - at a fixed training budget.",
    "LightningDiT-B FIDs, ImageNet-256, FID-10K. Diagnosis from latent visualizations: high-dim latents learn concentrated, poorly-spread distributions.", function (g) {
    var ox = 90, oy = 370, pw = 400, ph = 210;
    poly(g, ox + "," + oy + " " + (ox + pw) + "," + oy, C.dim, 1.4);
    poly(g, ox + "," + oy + " " + ox + "," + (oy - ph), C.dim, 1.4);
    txt(g, ox + 130, oy + 34, "latent dimension d  (16 -> 32 -> 64)", { "font-size": 11.5, fill: C.dim });
    txt(g, 46, 170, "FID", { "font-size": 11.5, fill: C.dim });
    var xs = [ox + 60, ox + 200, ox + 340];
    poly(g, xs[0] + "," + (oy - 50) + " " + xs[1] + "," + (oy - 95) + " " + xs[2] + "," + (oy - 150), C.teal);
    cdot(g, xs[0], oy - 50, 4, C.teal); cdot(g, xs[1], oy - 95, 4, C.teal); cdot(g, xs[2], oy - 150, 4, C.teal);
    txt(g, xs[0] - 12, oy - 64, "0.49", { "font-size": 10.5, fill: C.teal });
    txt(g, xs[1] - 12, oy - 79, "0.26", { "font-size": 10.5, fill: C.teal });
    txt(g, xs[2] - 12, oy - 164, "0.17", { "font-size": 10.5, fill: C.teal });
    txt(g, ox + 20, oy - 22, "rFID (reconstruction)", { "font-size": 11, fill: C.teal, "font-weight": 700 });
    poly(g, xs[0] + "," + (oy - 100) + " " + xs[1] + "," + (oy - 131) + " " + xs[2] + "," + (oy - 205), C.red);
    cdot(g, xs[0], oy - 100, 4, C.red); cdot(g, xs[1], oy - 131, 4, C.red); cdot(g, xs[2], oy - 205, 4, C.red);
    txt(g, xs[0] + 8, oy - 106, "8.28", { "font-size": 10.5, fill: C.red });
    txt(g, xs[1] + 8, oy - 137, "10.92", { "font-size": 10.5, fill: C.red });
    txt(g, xs[2] + 8, oy - 211, "17.24", { "font-size": 10.5, fill: C.red });
    txt(g, ox + 20, oy - 44, "gFID (generation)", { "font-size": 11, fill: C.red, "font-weight": 700 });
    box(g, 560, 130, 330, 250, C.line);
    txt(g, 580, 158, "Why? Look inside the latent space", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    cdot(g, 640, 250, 26, "#2dd4a733"); cdot(g, 652, 242, 14, "#2dd4a766"); cdot(g, 646, 256, 8, C.teal);
    txt(g, 610, 300, "d16: spread out", { "font-size": 10.5, fill: C.sub });
    cdot(g, 810, 250, 30, "#f4587a22"); cdot(g, 812, 248, 16, "#f4587a55"); cdot(g, 808, 252, 10, C.red);
    txt(g, 776, 300, "d64: concentrated blob", { "font-size": 10.5, fill: C.sub });
    txt(g, 580, 336, "Unconstrained high-dim latents collapse - like", { "font-size": 10.5, fill: C.dim });
    txt(g, 580, 352, "codebook collapse, but for continuous VAEs.", { "font-size": 10.5, fill: C.dim });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "If the problem is a concentrated latent distribution, the fix is an external reference that spreads it out - a", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "frozen vision foundation model with well-behaved, semantic feature space.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 3: the VF loss ---------- */
  step("VA-VAE trains the tokenizer as usual, but every latent is also pulled toward frozen DINOv2 features through two margin losses.",
    "One discarded linear layer W maps latents into feature dimension; margins keep alignment soft so reconstruction never gets squeezed.", function (g) {
    box(g, 60, 120, 170, 70, C.line);
    txt(g, 78, 148, "image", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    txt(g, 78, 168, "same batch", { "font-size": 10.5, fill: C.dim });
    arrow(g, 234, 155, 288, 155, C.sub);
    box(g, 292, 120, 170, 70, C.teal);
    txt(g, 310, 148, "VAE encoder", { "font-size": 12, fill: C.teal, "font-weight": 700 });
    txt(g, 310, 168, "-> latents z", { "font-size": 10.5, fill: C.sub });
    box(g, 620, 120, 170, 70, C.purple);
    txt(g, 638, 148, "DINOv2 (frozen)", { "font-size": 12, fill: C.purple, "font-weight": 700 });
    txt(g, 638, 168, "-> features f", { "font-size": 10.5, fill: C.sub });
    txt(g, 492, 130, "same images, frozen", { "font-size": 10, fill: C.dim });
    arrow(g, 377, 194, 377, 236, C.sub);
    box(g, 240, 240, 274, 54, C.blue);
    txt(g, 258, 262, "projection  Z' = WZ", { "font-size": 12, fill: C.blue, "font-weight": 700 });
    txt(g, 258, 282, "W: d_z -> d_f, discarded after training", { "font-size": 10, fill: C.sub });
    arrow(g, 705, 194, 560, 240, C.dim);
    box(g, 90, 330, 380, 92, C.line);
    txt(g, 108, 356, "L_mcos:  ReLU(1 - 0.5 - cos(z', f))", { "font-size": 11.5, fill: C.ink, "font-weight": 700 });
    txt(g, 108, 378, "point-to-point at each grid cell;", { "font-size": 10.5, fill: C.sub });
    txt(g, 108, 394, "margins = local structure, softly", { "font-size": 10.5, fill: C.sub });
    box(g, 490, 330, 380, 92, C.line);
    txt(g, 508, 356, "L_mdms:  ReLU(|cos(zi,zj) - cos(fi,fj)| - 0.25)", { "font-size": 11.5, fill: C.ink, "font-weight": 700 });
    txt(g, 508, 378, "pairwise geometry of all tokens;", { "font-size": 10.5, fill: C.sub });
    txt(g, 508, 394, "fixes global relative structure", { "font-size": 10.5, fill: C.sub });
    arrow(g, 300, 294, 240, 326, C.dim); arrow(g, 450, 294, 600, 326, C.dim);
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "Total tokenizer loss: L_rec + L_GAN + L_KL + w_hyper * w_adaptive * (L_mcos + L_mdms),  w_hyper = 0.1.", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "Removing either loss term, or the margins, clearly degrades FID (Table 5).", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 4: adaptive weighting ---------- */
  step("The VF loss and the reconstruction losses live on very different scales - so the weight is computed on the fly from their gradients.",
    "Gradient norms measured at the encoder's last conv layer before backprop; one hyper-parameter then works across pipelines.", function (g) {
    box(g, 120, 140, 320, 100, C.teal);
    txt(g, 145, 172, "L_rec  (+ GAN + KL)", { "font-size": 13, fill: C.teal, "font-weight": 700 });
    txt(g, 145, 198, "sum losses, large scale", { "font-size": 11, fill: C.sub });
    box(g, 520, 140, 320, 100, C.purple);
    txt(g, 545, 172, "L_vf = L_mcos + L_mdms", { "font-size": 13, fill: C.purple, "font-weight": 700 });
    txt(g, 545, 198, "mean losses, small scale", { "font-size": 11, fill: C.sub });
    arrow(g, 280, 244, 430, 300, C.dim); arrow(g, 680, 244, 530, 300, C.dim);
    box(g, 250, 304, 460, 74, C.blue);
    txt(g, 275, 332, "w_adaptive = ||grad L_rec|| / ||grad L_vf||", { "font-size": 13, fill: C.blue, "font-weight": 700 });
    txt(g, 275, 356, "measured at the last encoder conv layer", { "font-size": 11, fill: C.sub });
    arrow(g, 480, 382, 480, 414, C.sub);
    box(g, 230, 418, 500, 26, C.line, "#141b23");
    txt(g, 250, 436, "weight = 0.1 * w_adaptive   ->   auto-balanced every step", { "font-size": 11.5, fill: C.ink });
    txt(g, 90, 330, "borrowed", { "font-size": 11, fill: C.dim });
    txt(g, 90, 348, "from GAN", { "font-size": 11, fill: C.dim });
    txt(g, 780, 330, "naive init with", { "font-size": 11, fill: C.red });
    txt(g, 780, 348, "VFM weights: fails", { "font-size": 11, fill: C.red });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "Latents drift back toward reconstruction the moment alignment stops pushing - initialization alone cannot help.", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "Continuous pressure + adaptive balance is what makes alignment stick.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 5: LightningDiT ladder + speedups ---------- */
  step("On the generator side, LightningDiT stacks known DiT tricks one by one - then VA-VAE latents take FID from 7.13 to 4.29.",
    "FID-50k, DiT-XL/2 on SD-VAE f8d4, 80 epochs, ImageNet-256 (Table 1).", function (g) {
    var rows = [["DiT-XL/2", 19.50], ["+ Rectified Flow", 17.20], ["+ batch x4, lr x2", 16.59],
                ["+ logit-normal sampling", 13.99], ["+ velocity loss", 12.52], ["+ SwiGLU FFN", 10.10],
                ["+ RMSNorm, + RoPE", 7.13], ["+ patch 1 & VA-VAE", 4.29]];
    var bx = 300, base = 118, bw = 420, bh = 25, gap = 8;
    for (var i = 0; i < rows.length; i++) {
      var w = rows[i][1] / 20.0 * bw;
      var col = i === rows.length - 1 ? C.teal : (i === 0 ? C.line : C.blue);
      bar(g, bx, base + i * (bh + gap) + bh, w, bh, col);
      txt(g, 60, base + i * (bh + gap) + 17, rows[i][0], { "font-size": 11.5, fill: i === 7 ? C.teal : C.sub, "font-weight": i === 7 ? 700 : 400 });
      txt(g, bx + w + 10, base + i * (bh + gap) + 17, rows[i][1].toFixed(2), { "font-size": 11.5, fill: i === 7 ? C.teal : C.ink, "font-weight": 700 });
    }
    txt(g, bx, 104, "FID-50k  (shorter bar = better)", { "font-size": 11.5, fill: C.dim });
    box(g, 60, 386, 400, 36, C.line);
    txt(g, 78, 409, "with VF loss: convergence 2.54x (d32) / 2.76x (d64)", { "font-size": 11.5, fill: C.sub, "font-weight": 700 });
    box(g, 480, 386, 420, 36, C.line);
    txt(g, 498, 409, "gradient clipping alone helps - but breaks with lognorm + velocity loss", { "font-size": 10.5, fill: C.dim });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "Tricks alone get FID 7.13 with the stock SD-VAE; the aligned f16d32 latents cut it nearly in half again.", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "The tokenizer, not the generator architecture, is the binding constraint.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 6: the system - SOTA and 21.8x ---------- */
  step("The integrated system (VA-VAE + LightningDiT-XL) reaches state-of-the-art FID 1.35 on ImageNet-256 - and FID 2.11 in just 64 epochs.",
    "800 epochs: FID 1.35 vs REPA 1.42, MDT 1.79, DiT 2.27. The 64-epoch point already beats every DiT/SiT final number.", function (g) {
    var ox = 100, oy = 360, pw = 440, ph = 200;
    poly(g, ox + "," + oy + " " + (ox + pw) + "," + oy, C.dim, 1.4);
    poly(g, ox + "," + oy + " " + ox + "," + (oy - ph), C.dim, 1.4);
    txt(g, ox + 150, oy + 34, "training epochs", { "font-size": 11.5, fill: C.dim });
    txt(g, 56, 160, "FID", { "font-size": 11.5, fill: C.dim });
    poly(g, (ox+40)+","+(oy-14) + " " + (ox+140)+","+(oy-140) + " " + (ox+260)+","+(oy-165) + " " + (ox+400)+","+(oy-178), C.teal);
    cdot(g, ox+40, oy-14, 5, C.teal); txt(g, ox+18, oy-24, "64ep: 2.11", { "font-size": 11, fill: C.teal, "font-weight": 700 });
    cdot(g, ox+400, oy-178, 5, C.teal); txt(g, ox+330, oy-160, "800ep: 1.35  SOTA", { "font-size": 11, fill: C.teal, "font-weight": 700 });
    poly(g, (ox+40)+","+(oy-2) + " " + (ox+400)+","+(oy-10), C.red, 1.8);
    txt(g, ox+120, oy-24, "DiT: 2.27 @ 1400 epochs", { "font-size": 10.5, fill: C.red });
    txt(g, ox+150, oy-60, "21.8x convergence speedup", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    box(g, 590, 130, 310, 220, C.line);
    txt(g, 610, 158, "Final recipe", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    txt(g, 610, 184, "VA-VAE f16d32, 125 ep progressive", { "font-size": 10.5, fill: C.sub });
    txt(g, 610, 202, "LightningDiT-XL, 800 ep", { "font-size": 10.5, fill: C.sub });
    txt(g, 610, 220, "lognorm off after epoch 480", { "font-size": 10.5, fill: C.sub });
    txt(g, 610, 238, "250-step Euler, cfg-interval +", { "font-size": 10.5, fill: C.sub });
    txt(g, 610, 254, "timestep shift (FLUX-like)", { "font-size": 10.5, fill: C.sub });
    txt(g, 610, 280, "rFID 0.28 | FID w/o CFG 2.17", { "font-size": 10.5, fill: C.dim });
    txt(g, 610, 298, "FID w/ CFG 1.35", { "font-size": 10.5, fill: C.teal, "font-weight": 700 });
    txt(g, 610, 324, "open source: hustvl/LightningDiT", { "font-size": 10.5, fill: C.blue });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "The bottleneck moved from generator to tokenizer: align latent spaces with foundation features during VAE training,", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "and high-dimensional tokenizers become generation-friendly instead of generation-poisonous.", { "font-size": 12.5, fill: C.sub });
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
    TX(svg, 40, 54, "VA-VAE / LIGHTNINGDIT", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "CVPR 2025: align VAE latents with frozen foundation features - FID 1.35 on ImageNet-256, FID 2.11 in 64 epochs", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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