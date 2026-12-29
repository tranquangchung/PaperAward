/* structured-forests-iccv2013.js — animation for "Structured Forests for Fast
   Edge Detection" — Dollár & Zitnick — ICCV 2013. 6 scenes: teaser tradeoff ->
   lookup features -> masks as pair vectors + medoid -> training -> dense
   inference -> BSDS500 headline. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }
  function strip(g, y, txt, color) {
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color || C.line, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, fill: "#151c25", rx: 6, stroke: color || C.line }, g);
  }
  function dot(g, x, y, r, color, label, lx, ly) {
    S("circle", { cx: x, cy: y, r: r, fill: color, stroke: C.bg, "stroke-width": 1.5 }, g);
    TX(g, lx, ly, label, { "font-size": 14, "font-weight": 700, fill: color, "text-anchor": "middle" });
  }
  function hbar(g, x, y, wmax, frac, color, valTxt) {
    S("rect", { x: x, y: y, width: Math.round(wmax * frac), height: 16, fill: color, rx: 3 }, g);
    TX(g, x + Math.round(wmax * frac) + 8, y + 13, valTxt, { "font-size": 13, "font-weight": 700, fill: color });
  }
  function numDot(g, x, y, r, color, label) {
    S("circle", { cx: x, cy: y, r: r, fill: color }, g);
    TX(g, x, y + 4.5, label, { "font-size": 13, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" });
  }
  function blob(g, x, y, rx, ry, rot, color) {
    S("ellipse", { cx: x, cy: y, rx: rx, ry: ry, fill: color, opacity: 0.85, transform: "rotate(" + rot + " " + x + " " + y + ")" }, g);
  }
  function vgrid(g, x, y, w, h, cols, rows, on) {
    var cw = w / cols, ch = h / rows, i, j;
    for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) {
      var lit = on && on.indexOf(i + "-" + j) >= 0;
      S("rect", { x: x + i * cw, y: y + j * ch, width: cw - 1.5, height: ch - 1.5,
        fill: lit ? C.teal : "#1b2430", stroke: C.line, "stroke-opacity": 0.8 }, g);
    }
  }

  /* edge-mask patterns on a 16x16 grid */
  var PAT_A = [], PAT_B = [], PAT_C = [], _i, _j;
  for (_i = 0; _i < 16; _i++) PAT_A.push(_i + "-" + _i);
  for (_i = 0; _i < 16; _i++) { PAT_B.push(_i + "-" + _i); PAT_B.push(_i + "-11"); }
  for (_j = 0; _j < 16; _j++) PAT_C.push("3-" + _j);
  PAT_B = PAT_B.concat(PAT_C);

  /* ============ Scene 1: multimodality ============ */
  step("One state, two valid pushes", "Fig. 3: short-horizon multimodality in Push-T", function (g) {
    // top-down table sketch (left)
    card(g, 60, 120, 380, 300, C.line);
    TX(g, 250, 145, "Push-T, top view (toy)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
    // goal zone
    S("rect", { x: 350, y: 235, width: 70, height: 80, fill: C.teal, opacity: 0.12 }, g);
    S("rect", { x: 350, y: 235, width: 70, height: 80, fill: "none", stroke: C.teal, "stroke-dasharray": "5 4" }, g);
    TX(g, 385, 335, "goal zone", { "font-size": 11.5, fill: C.teal, "text-anchor": "middle" });
    // T block in the middle
    S("rect", { x: 215, y: 240, width: 64, height: 16, fill: C.grey }, g);
    S("rect", { x: 239, y: 256, width: 16, height: 40, fill: C.grey }, g);
    // end-effector start
    dot(g, 95, 275, 9, C.blue);
    TX(g, 95, 300, "start", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    // two demo modes
    S("path", { d: "M 105 270 C 150 175, 290 165, 348 240", stroke: C.teal, "stroke-width": 2.5, fill: "none" }, g);
    arrowHead(348, 240, "r", C.teal, g);
    S("path", { d: "M 105 282 C 150 375, 290 385, 348 308", stroke: C.teal, "stroke-width": 2.5, fill: "none" }, g);
    arrowHead(348, 308, "r", C.teal, g);
    TX(g, 200, 185, "demo: go left", { "font-size": 12, fill: C.teal });
    TX(g, 200, 378, "demo: go right", { "font-size": 12, fill: C.teal });
    // averaged path through the block
    S("path", { d: "M 105 276 L 345 276", stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "7 5", fill: "none" }, g);
    S("path", { d: "M 238 266 L 258 286 M 258 266 L 238 286", stroke: C.red, "stroke-width": 3 }, g);
    TX(g, 130, 258, "MSE mean", { "font-size": 12, fill: C.red });

    // right: verdict card
    card(g, 480, 120, 420, 300, C.orange);
    TX(g, 505, 152, "WHY AVERAGING FAILS", { "font-size": 13.5, fill: C.orange });
    TX(g, 505, 186, "MSE regressor lands between the", { "font-size": 13.5, fill: C.ink });
    TX(g, 505, 206, "two modes: it clips the block edge", { "font-size": 13.5, fill: C.ink });
    TX(g, 505, 226, "and the push fails.", { "font-size": 13.5, fill: C.ink });
    TX(g, 505, 262, "LSTM-GMM and IBC: biased toward", { "font-size": 13, fill: C.sub });
    TX(g, 505, 282, "one mode; BET never commits.", { "font-size": 13, fill: C.sub });
    TX(g, 505, 318, "Diffusion policy learns BOTH modes", { "font-size": 13, fill: C.teal });
    TX(g, 505, 338, "and commits to exactly one per", { "font-size": 13, fill: C.teal });
    TX(g, 505, 358, "rollout - no averaging, no hedging.", { "font-size": 13, fill: C.teal });
    TX(g, 505, 396, "Eval: max / avg-last-10 checkpoints, 3 seeds x 50 inits.", { "font-size": 11.5, fill: C.dim });

    strip(g, 462, "A single state admits several valid action sequences - regression averages them away.", C.orange);
  });

  /* ============ Scene 2: denoising loop ============ */
  step("Policy as denoising, not regression", "Sec. 3.2: noise to action chunk in K steps", function (g) {
    // four panels: noisy -> clean action trajectory (toy polylines)
    var panels = [
      { x: 70, lbl: "A^K = Gaussian noise", jag: 26 },
      { x: 285, lbl: "A^(K-1)", jag: 16 },
      { x: 500, lbl: "midway", jag: 7 },
      { x: 715, lbl: "A^0 = action chunk", jag: 0 }
    ];
    for (var p = 0; p < panels.length; p++) {
      var pn = panels[p];
      card(g, pn.x, 115, 185, 130, p === panels.length - 1 ? C.teal : C.line);
      var pts = [];
      for (var i = 0; i <= 12; i++) {
        var xx = pn.x + 15 + i * 13;
        var yy = 205 - i * 5 + (((i * 53 + p * 17) % 21) - 10) * (pn.jag / 13);
        pts.push(xx + "," + yy);
      }
      S("polyline", { points: pts.join(" "), fill: "none", stroke: p === panels.length - 1 ? C.teal : C.sub, "stroke-width": 2.5 }, g);
      TX(g, pn.x + 92, 232, pn.lbl, { "font-size": 11.5, fill: p === panels.length - 1 ? C.teal : C.dim, "text-anchor": "middle" });
      if (p < panels.length - 1) {
        S("line", { x1: pn.x + 187, y1: 180, x2: pn.x + 212, y2: 180, stroke: C.dim, "stroke-width": 2 }, g);
        arrowHead(pn.x + 212, 180, "r", C.dim, g);
      }
    }
    // reverse-step formula band
    card(g, 70, 270, 830, 60, C.line);
    TX(g, 485, 296, "A(k-1) = α ( A(k) − γ εθ(O_t, A(k), k) + noise )", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    TX(g, 485, 318, "one reverse step, repeated K times; α and γ come from the noise schedule", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    // conditioning
    card(g, 70, 355, 380, 70, C.blue);
    TX(g, 90, 382, "Conditioned on observations O_t", { "font-size": 13, fill: C.blue });
    TX(g, 90, 404, "the latest To frames - same noise, different scene,", { "font-size": 12, fill: C.sub });
    TX(g, 90, 420, "different action mode.", { "font-size": 12, fill: C.sub });
    card(g, 480, 355, 420, 70, C.teal);
    TX(g, 500, 382, "Then execute the chunk", { "font-size": 13, fill: C.teal });
    TX(g, 500, 404, "the robot runs the first Ta actions and", { "font-size": 12, fill: C.sub });
    TX(g, 500, 420, "re-plans from the next observation.", { "font-size": 12, fill: C.sub });

    strip(g, 462, "Sample an action sequence by iteratively denoising noise, guided by what the robot sees.", C.teal);
  });

  /* ============ Scene 3: training loss + stability ============ */
  step("Training: predict the noise, nothing else", "Sec. 3.2, 4.4 and Fig. 6: why this trains stably", function (g) {
    // pipeline (left)
    card(g, 60, 120, 170, 56, C.line);
    TX(g, 145, 143, "demo chunk A^0", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
    TX(g, 145, 162, "from teleoperation", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    card(g, 60, 190, 170, 52, C.line);
    TX(g, 145, 211, "noise ε^k, step k", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
    TX(g, 145, 230, "random step k per sample", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    S("line", { x1: 230, y1: 148, x2: 275, y2: 178, stroke: C.dim, "stroke-width": 2 }, g);
    arrowHead(275, 178, "r", C.dim, g);
    S("line", { x1: 230, y1: 214, x2: 275, y2: 198, stroke: C.dim, "stroke-width": 2 }, g);
    arrowHead(275, 198, "r", C.dim, g);
    card(g, 280, 155, 150, 66, C.blue);
    TX(g, 355, 182, "noisy chunk", { "font-size": 12.5, fill: C.blue, "text-anchor": "middle" });
    TX(g, 355, 202, "A^0 + ε^k", { "font-size": 12.5, fill: C.blue, "text-anchor": "middle" });
    S("line", { x1: 430, y1: 188, x2: 470, y2: 188, stroke: C.dim, "stroke-width": 2 }, g);
    arrowHead(470, 188, "r", C.dim, g);
    card(g, 475, 155, 160, 66, C.teal);
    TX(g, 555, 176, "denoiser εθ", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle" });
    TX(g, 555, 194, "predicts ε̂ from", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    TX(g, 555, 210, "(A^0+ε^k, k, O_t)", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    // loss band
    card(g, 60, 250, 575, 64, C.line);
    TX(g, 347, 276, "L = MSE( ε^k ,  εθ(O_t, A^0 + ε^k, k) )", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    TX(g, 347, 300, "the known noise is the label - plain supervised regression", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    // score identity note
    TX(g, 60, 350, "Score identity:  grad log p(a | o)  ≈  −εθ(a, o)", { "font-size": 13.5, fill: C.teal });
    TX(g, 60, 372, "the partition function Z cancels in the gradient,", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 390, "so no negatives and no intractable normalizer are needed.", { "font-size": 12.5, fill: C.sub });

    // right: IBC contrast
    card(g, 670, 120, 230, 290, C.red);
    TX(g, 690, 150, "IBC (energy-based)", { "font-size": 13, fill: C.red });
    TX(g, 690, 178, "InfoNCE with negative", { "font-size": 12, fill: C.sub });
    TX(g, 690, 196, "samples estimates Z.", { "font-size": 12, fill: C.sub });
    TX(g, 690, 224, "Training loss falls", { "font-size": 12, fill: C.sub });
    TX(g, 690, 242, "smoothly - but eval", { "font-size": 12, fill: C.sub });
    TX(g, 690, 260, "success oscillates", { "font-size": 12, fill: C.sub });
    TX(g, 690, 278, "(Fig. 6), checkpoint", { "font-size": 12, fill: C.sub });
    TX(g, 690, 296, "selection breaks.", { "font-size": 12, fill: C.sub });
    TX(g, 690, 330, "Diffusion: optimal", { "font-size": 12, fill: C.teal });
    TX(g, 690, 348, "hyperparameters mostly", { "font-size": 12, fill: C.teal });
    TX(g, 690, 366, "consistent across tasks.", { "font-size": 12, fill: C.teal });
    TX(g, 690, 394, "IBC: 0.00 on 6 of 10 state tasks.", { "font-size": 11.5, fill: C.dim });

    strip(g, 462, "Noise prediction is stable supervised learning; energy models with negatives oscillate.", C.teal);
  });  /* ============ Scene 4: receding horizons ============ */
  step("Three horizons: observe, plan, execute", "Sec. 4.1, Fig. 5: To=2, Tp=16, Ta=8 ticks", function (g) {
    // timeline of control ticks
    var x0 = 90, tw = 30, y0 = 150;
    card(g, 60, 110, 840, 200, C.line);
    TX(g, 80, 135, "action horizon Tp = 16 control ticks (robomimic tasks)", { "font-size": 13, fill: C.ink });
    for (var i = 0; i < 16; i++) {
      var xx = x0 + i * 48;
      var executed = i < 8;
      S("rect", { x: xx, y: y0, width: 42, height: 34, rx: 4, fill: executed ? C.teal : C.grey, opacity: executed ? 0.85 : 0.55 }, g);
      TX(g, xx + 21, y0 + 22, String(i + 1), { "font-size": 12, fill: executed ? "#0e1217" : C.sub, "text-anchor": "middle" });
    }
    // execute band
    S("rect", { x: x0 - 6, y: y0 + 46, width: 8 * 48 + 6, height: 24, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, x0 + 8 * 48 / 2 - 3, y0 + 63, "execute Ta = 8, then re-plan", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle" });
    // warm-start note
    TX(g, 90, 262, "re-plan loop:", { "font-size": 12.5, fill: C.orange });
    TX(g, 90, 282, "warm-start the next chunk from the old noise", { "font-size": 12, fill: C.sub });
    TX(g, 90, 300, "+ fresh noise (DDPM) - fewer denoising steps.", { "font-size": 12, fill: C.sub });
    // To band
    card(g, 60, 330, 400, 90, C.blue);
    TX(g, 80, 358, "observation To = 2 frames", { "font-size": 13, fill: C.blue });
    TX(g, 80, 382, "image obs stacked before each", { "font-size": 12, fill: C.sub });
    TX(g, 80, 400, "denoising pass - gives the policy", { "font-size": 12, fill: C.sub });
    TX(g, 80, 418, "a sense of velocity, not just pose.", { "font-size": 12, fill: C.sub });
    card(g, 500, 330, 400, 90, C.teal);
    TX(g, 520, 358, "speed", { "font-size": 13, fill: C.teal });
    TX(g, 520, 382, "sim: iDDPM, 100 steps for train and", { "font-size": 12, fill: C.sub });
    TX(g, 520, 400, "inference; real: DDIM speeds sampling -", { "font-size": 12, fill: C.sub });
    TX(g, 520, 418, "0.1 s inference latency on an RTX 3080.", { "font-size": 12, fill: C.teal });

    strip(g, 462, "Predict 16 ticks, run 8, re-plan - action chunking meets receding-horizon control.", C.teal);
  });

  /* ============ Scene 5: architectures ============ */
  step("Two instantiations: CNN-FiLM and Transformer", "Sec. 4.2 and Fig. 7: one loss, two denoisers", function (g) {
    // left: CNN + FiLM
    card(g, 60, 110, 400, 250, C.blue);
    TX(g, 80, 138, "CNN + FiLM  (DP-C)", { "font-size": 14, fill: C.blue });
    TX(g, 80, 168, "ResNet-18 encodes observation;", { "font-size": 12.5, fill: C.sub });
    TX(g, 80, 186, "spatial softmax + GroupNorm", { "font-size": 12.5, fill: C.sub });
    TX(g, 80, 204, "instead of batch norm.", { "font-size": 12.5, fill: C.sub });
    TX(g, 80, 232, "Each U-Net block gets FiLM:", { "font-size": 12.5, fill: C.sub });
    TX(g, 80, 250, "scale and shift from the", { "font-size": 12.5, fill: C.sub });
    TX(g, 80, 268, "diffusion-step embedding.", { "font-size": 12.5, fill: C.sub });
    TX(g, 80, 300, "Wins 9 of 10 state tasks over", { "font-size": 12, fill: C.teal });
    TX(g, 80, 318, "all baselines (Table 1).", { "font-size": 12, fill: C.teal });
    TX(g, 80, 340, "Finetuned CLIP ViT: 98% on square (Tab 5).", { "font-size": 11.5, fill: C.dim });
    // right: transformer
    card(g, 500, 110, 400, 250, C.purple);
    TX(g, 520, 138, "Transformer decoder  (DP-T)", { "font-size": 14, fill: C.purple });
    TX(g, 520, 168, "Action chunk = 16 tokens;", { "font-size": 12.5, fill: C.sub });
    TX(g, 520, 186, "causal self-attention with a", { "font-size": 12.5, fill: C.sub });
    TX(g, 520, 204, "diffusion-step embedding.", { "font-size": 12.5, fill: C.sub });
    TX(g, 520, 232, "Observation tokens cross-attend", { "font-size": 12.5, fill: C.sub });
    TX(g, 520, 250, "into every decoder layer -", { "font-size": 12.5, fill: C.sub });
    TX(g, 520, 268, "conditioning by attention.", { "font-size": 12.5, fill: C.sub });
    TX(g, 520, 300, "Most best state-based policies:", { "font-size": 12, fill: C.teal });
    TX(g, 520, 318, "high complexity, high action rate.", { "font-size": 12, fill: C.teal });
    TX(g, 520, 336, "But more sensitive to hyperparameters.", { "font-size": 12, fill: C.teal });
    // bottom: shared trunk note
    card(g, 60, 385, 840, 50, C.line);
    TX(g, 480, 407, "Both share the training objective: predict ε. Architecture changes only how εθ sees (obs, chunk, k).", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
    TX(g, 480, 426, "Frozen pretrained encoders hurt; finetuning at 10x lower LR helps most (Tab 5).", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });

    strip(g, 462, "CNN+FiLM and Transformer decoder are interchangeable denoisers over the same noise-prediction loss.", C.purple);
  });

  /* ============ Scene 6: headline results ============ */
  step("Headline: +46.9% average improvement across 15 tasks", "Tables 1-2, 6: Diffusion Policy vs baselines", function (g) {
    // big number
    TX(g, 90, 165, "+46.9%", { "font-size": 44, fill: C.teal, "font-weight": 700 });
    TX(g, 90, 195, "average improvement over baselines,", { "font-size": 13, fill: C.sub });
    TX(g, 90, 213, "15 tasks from 4 benchmark suites.", { "font-size": 13, fill: C.sub });
    TX(g, 90, 255, "On all real tasks, the CNN backbone with", { "font-size": 12.5, fill: C.sub });
    TX(g, 90, 273, "end-to-end-trained encoders was best.", { "font-size": 12.5, fill: C.sub });
    TX(g, 90, 305, "Baselines: LSTM-GMM, IBC, BET (sim);", { "font-size": 12, fill: C.dim });
    TX(g, 90, 323, "LSTM-GMM and IBC on real Push-T.", { "font-size": 12, fill: C.dim });
    // sim bars: Push-T vision avg-last-10
    card(g, 420, 110, 240, 240, C.line);
    TX(g, 440, 136, "Push-T (vision), avg", { "font-size": 12.5, fill: C.ink });
    hbar(g, 440, 158, 130, 0.84, C.teal, "DP-C 0.84");
    hbar(g, 440, 190, 130, 0.64, C.blue, "IBC 0.64");
    hbar(g, 440, 222, 130, 0.54, C.grey, "LSTM-GMM 0.54");
    TX(g, 440, 258, "Block Push: +32% on p2;", { "font-size": 11.5, fill: C.sub });
    TX(g, 440, 274, "Kitchen: +213% on p4.", { "font-size": 11.5, fill: C.sub });
    TX(g, 440, 300, "DP-C Push-T max:", { "font-size": 11.5, fill: C.dim });
    TX(g, 440, 316, "0.91 (Table 2).", { "font-size": 11.5, fill: C.dim });
    // real bars: Push-T successes
    card(g, 690, 110, 210, 240, C.line);
    TX(g, 710, 136, "Real Push-T, Succ%", { "font-size": 12.5, fill: C.ink });
    hbar(g, 710, 158, 88, 0.95, C.teal, "DP-E2E 0.95");
    hbar(g, 710, 190, 88, 0.20, C.grey, "LSTM-GMM 0.20");
    hbar(g, 710, 222, 88, 0.00, C.grey, "IBC 0.00");
    TX(g, 710, 258, "Mug flip (Fig 9):", { "font-size": 11.5, fill: C.sub });
    TX(g, 710, 274, "DP 0.9, LSTM-GMM 0.0.", { "font-size": 11.5, fill: C.sub });
    TX(g, 710, 300, "Success = end-state IoU", { "font-size": 11.5, fill: C.dim });
    TX(g, 710, 316, "above min demo IoU (Tab 6).", { "font-size": 11.5, fill: C.dim });
    // bottom note
    card(g, 60, 370, 840, 72, C.orange);
    TX(g, 80, 393, "Robustness (Fig 8):", { "font-size": 12.5, fill: C.orange });
    TX(g, 230, 393, "move the block en route to the end-zone and the policy aborts, pushes it back,", { "font-size": 12.5, fill: C.sub });
    TX(g, 80, 411, "then continues - a behavior the paper says was never demonstrated.", { "font-size": 12.5, fill: C.sub });
    TX(g, 80, 432, "Latency: peak performance held up to 4 steps of delay (Fig 5). Action horizon 8 best for most tasks.", { "font-size": 11.5, fill: C.dim });

    strip(g, 462, "Denoising action chunks wins every suite - and generalizes where baselines fail outright.", C.teal);
  });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Diffusion Policy: Visuomotor Policy via Action Diffusion", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chi et al. — Columbia, TRI — RSS 2023 — denoise noise into robot action chunks", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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