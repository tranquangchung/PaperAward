/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
/* ---- Scene 1: the 2017 "robust" scoreboard ---- */
step("Scene 1 - The 2017 state of the art: adversarial training with the one-step Step-LL attack makes ImageNet models look very robust - white-box error drops from 69.6% to 26.6% on Inception v3.",
  "Step-LL, eps = 16/256, 10,000 test inputs (Table 2, top-1 error %): red = undefended, teal = adversarially trained",
  function (g) {
    var g1 = S("g", {}, g);
    TX(g1, 60, 140, "white-box Step-LL error % - the defense scoreboard of 2017", { "font-size": 14, fill: C.sub });
    var rows = [
      ["Inception v3 (undefended)", 69.6, C.red],
      ["v3adv (trained on Step-LL)", 26.6, C.teal],
      ["Inception ResNet v2 (undefended)", 50.7, C.red],
      ["IRv2adv (trained on Step-LL)", 21.4, C.teal]
    ];
    var bars = [];
    for (var i = 0; i < rows.length; i++) {
      var y = 160 + i * 62;
      TX(g1, 60, y + 18, rows[i][0], { "font-size": 14.5, fill: C.ink });
      var b = S("rect", { x: 330, y: y, width: 0, height: 26, rx: 5, fill: rows[i][2] }, g1);
      var v = TX(g1, 330, y + 19, "", { "font-size": 15, "font-weight": 700, fill: rows[i][2] });
      bars.push({ b: b, v: v, w: rows[i][1] });
    }
    var g2 = S("g", {}, g);
    TX(g2, 480, 448, "looks secure: the attack used in training is the only one measured", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
    TX(g2, 480, 474, "Kurakin et al. 2017b: single-step adversarial training, scaled to ImageNet", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        var e = ease(clamp((t - 0.1) / 0.45, 0, 1));
        for (var i = 0; i < bars.length; i++) {
          var w = bars[i].w * 7.2 * e;
          bars[i].b.setAttribute("width", w);
          bars[i].v.setAttribute("x", 330 + w + 10);
          bars[i].v.textContent = Math.round(bars[i].w * e * 10) / 10 + "%";
        }
        g2.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
      }
    };
  });

/* ---- Scene 2: the degenerate minimum ---- */
step("Scene 2 - Diagnosis: single-step adversarial training has a degenerate global minimum. The model does not become robust - it breaks the linear approximation of the attack, so the training attack finds weak perturbations. A reward-hacking failure.",
  "approximation ratio 19% -> 7% (v3 -> v3adv); cosine 0.13 -> 0.02; gradient norm 0.10 vs 0.17",
  function (g) {
    var g1 = S("g", {}, g);
    TX(g1, 60, 140, "the training attack keeps working?", { "font-size": 14, fill: C.sub });
    var pairs = [
      ["approximation ratio of Step-LL", 19, 7, "%"],
      ["cosine sim. x100 (single vs multi-step)", 13, 2, ""],
      ["gradient norm x10", 10, 17, ""]
    ];
    var bars = [];
    for (var i = 0; i < pairs.length; i++) {
      var y = 168 + i * 78;
      TX(g1, 60, y + 12, pairs[i][0], { "font-size": 14, fill: C.ink });
      var b1 = S("rect", { x: 420, y: y - 8, width: 0, height: 18, rx: 4, fill: C.blue }, g1);
      var v1 = TX(g1, 430, y + 6, "", { "font-size": 12.5, fill: C.blue });
      var b2 = S("rect", { x: 420, y: y + 16, width: 0, height: 18, rx: 4, fill: C.red }, g1);
      var v2 = TX(g1, 430, y + 30, "", { "font-size": 12.5, fill: C.red });
      bars.push({ b1: b1, v1: v1, b2: b2, v2: v2, w1: pairs[i][1] * 9, w2: pairs[i][2] * 9, s: pairs[i][3] });
    }
    var g2 = S("g", {}, g);
    S("rect", { x: 60, y: 410, width: 840, height: 62, rx: 8, fill: "#1b2430", stroke: C.line }, g2);
    TX(g2, 80, 436, "two global minima of the training objective: genuinely robust models, or models whose gradient lies", { "font-size": 14, fill: C.ink });
    TX(g2, 80, 458, "the second minimum is a degenerate one - and single-step training reliably finds it", { "font-size": 13, fill: C.dim });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
        var e = ease(clamp((t - 0.15) / 0.45, 0, 1));
        for (var i = 0; i < bars.length; i++) {
          var bb = bars[i];
          bb.b1.setAttribute("width", bb.w1 * e);
          bb.b2.setAttribute("width", bb.w2 * e);
          bb.v1.setAttribute("x", 420 + bb.w1 * e + 8);
          bb.v2.setAttribute("x", 420 + bb.w2 * e + 8);
          bb.v1.textContent = Math.round(bb.w1 / 9 * e) + bb.s;
          bb.v2.textContent = Math.round(bb.w2 / 9 * e) + bb.s;
        }
        g2.setAttribute("opacity", ease(clamp((t - 0.65) / 0.3, 0, 1)));
      }
    };
  });/* ---- Scene 3: the masked loss surface ---- */
step("Scene 3 - Why single-step attacks fail after adversarial training: the loss near the input is masked. Along the signed gradient g the loss barely changes, but along an orthogonal direction g_perp it climbs steeply, so the true worst-case perturbation hides out of the gradient's sight.",
  "Figure 1: loss of v3adv on x + e1*g + e2*g_perp; v3 has >50 orthogonal adversarial directions on 30% of points",
  function (g) {
    var g1 = S("g", {}, g);
    var ox = 120, oy = 150, cw = 30, chh = 26, nx = 16, ny = 10;
    var cells = [];
    for (var j = 0; j < ny; j++) {
      for (var i2 = 0; i2 < nx; i2++) {
        var e1 = -8 + i2;
        var e2 = (j - 4.5) * 1.1;
        var L = (1 - Math.exp(-(e1 * e1 / 26 + e2 * e2 / 1.6))) * Math.exp(-(e1 * e1) / 50);
        var lo = [22, 32, 43], hi = [244, 88, 122];
        var col = "rgb(" + Math.round(lo[0] + (hi[0] - lo[0]) * L) + "," + Math.round(lo[1] + (hi[1] - lo[1]) * L) + "," + Math.round(lo[2] + (hi[2] - lo[2]) * L) + ")";
        var r = S("rect", { x: ox + i2 * cw, y: oy + j * chh, width: cw - 1, height: chh - 1, fill: col, opacity: 0 }, g1);
        cells.push(r);
      }
    }
    var cx = ox + 8 * cw, cy = oy + 4.5 * chh;
    var g2 = S("g", {}, g);
    S("line", { x1: cx, y1: cy, x2: ox - 40, y2: cy, stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "6 4" }, g2);
    S("polygon", { points: (ox - 40) + "," + cy + " " + (ox - 28) + "," + (cy - 5) + " " + (ox - 28) + "," + (cy + 5), fill: C.blue }, g2);
    var g3 = S("g", {}, g);
    S("line", { x1: cx, y1: cy, x2: cx, y2: oy + 16, stroke: C.red, "stroke-width": 2 }, g3);
    S("polygon", { points: cx + "," + (oy + 16) + " " + (cx - 5) + "," + (oy + 28) + " " + (cx + 5) + "," + (oy + 28), fill: C.red }, g3);
    S("circle", { cx: cx, cy: cy, r: 6, fill: C.ink, stroke: C.bg, "stroke-width": 2 }, g3);
    var g4 = S("g", {}, g);
    TX(g4, 660, 170, "reading the plot", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g4, 660, 200, "bright red = high loss, dark = low loss", { "font-size": 13, fill: C.dim });
    S("circle", { cx: 666, cy: 236, r: 5, fill: C.blue }, g4);
    TX(g4, 680, 241, "g: one Step-LL step direction", { "font-size": 13, fill: C.blue });
    S("circle", { cx: 666, cy: 264, r: 5, fill: C.red }, g4);
    TX(g4, 680, 269, "g_perp: true worst-case direction", { "font-size": 13, fill: C.red });
    S("circle", { cx: 666, cy: 292, r: 5, fill: C.ink }, g4);
    TX(g4, 680, 297, "x: the data point (loss 0)", { "font-size": 13, fill: C.ink });
    TX(g4, 660, 336, "the gradient step stays in the flat", { "font-size": 13, fill: C.sub });
    TX(g4, 660, 358, "dark zone near x; the wall of curvature", { "font-size": 13, fill: C.sub });
    TX(g4, 660, 380, "a few units away hides the steepest", { "font-size": 13, fill: C.sub });
    TX(g4, 660, 402, "direction from the gradient's sight", { "font-size": 13, fill: C.sub });
    return {
      update: function (t) {
        var e = ease(clamp(t / 0.55, 0, 1));
        for (var k = 0; k < cells.length; k++) {
          cells[k].setAttribute("opacity", clamp(e * 1.4 - (k % nx) / nx * 0.4, 0, 1));
        }
        g1.setAttribute("opacity", ease(clamp(t / 0.2, 0, 1)));
        g2.setAttribute("opacity", ease(clamp((t - 0.45) / 0.25, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.6) / 0.25, 0, 1)));
        g4.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
      }
    };
  });

/* ---- Scene 4: R+FGSM breaks the defense ---- */
step("Scene 4 - The fix for the attack: R+FGSM. Add a random kick to the input first - that lands in the masked region - then take a single gradient step from there. On v3adv the white-box error jumps from 26.6% (Step-LL) to 64.8% (R+Step-LL).",
  "Table 2 top-1 error on v3adv: Step-LL 26.6 | Iter-LL(2) 58.3 | R+Step-LL 64.8",
  function (g) {
    var g1 = S("g", {}, g);
    S("rect", { x: 90, y: 150, width: 260, height: 220, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g1);
    TX(g1, 90, 140, "the eps-ball of radius epsilon", { "font-size": 13, fill: C.dim });
    var px = 220, py = 260;
    var g2 = S("g", {}, g);
    arrow(g2, px, py, px - 70, py - 60, C.orange, false);
    S("circle", { cx: px, cy: py, r: 7, fill: C.ink }, g2);
    TX(g2, px + 14, py + 24, "x (clean input)", { "font-size": 13, fill: C.ink });
    S("circle", { cx: px - 70, cy: py - 60, r: 6, fill: C.orange }, g2);
    TX(g2, px - 66, py - 72, "x' = x + random kick", { "font-size": 13, fill: C.orange });
    var g3 = S("g", {}, g);
    arrow(g3, px - 70, py - 60, px + 90, py - 10, C.red, false);
    S("circle", { cx: px + 90, cy: py - 10, r: 7, fill: C.red }, g3);
    TX(g3, 120, 320, "x_adv: one step on the", { "font-size": 13, fill: C.red });
    TX(g3, 120, 340, "now-informative gradient", { "font-size": 13, fill: C.red });
    var g4 = S("g", {}, g);
    TX(g4, 560, 160, "white-box top-1 error on v3adv", { "font-size": 14, fill: C.sub });
    var rows = [
      ["Step-LL (gradient masking at work)", 26.6, C.teal],
      ["Iter-LL, 2 steps", 58.3, C.blue],
      ["R+Step-LL (kick first)", 64.8, C.red]
    ];
    var bars = [];
    for (var i = 0; i < rows.length; i++) {
      var y = 185 + i * 74;
      TX(g4, 560, y + 18, rows[i][0], { "font-size": 14, fill: C.ink });
      var b = S("rect", { x: 560, y: y + 28, width: 0, height: 22, rx: 5, fill: rows[i][2] }, g4);
      var v = TX(g4, 570, y + 45, "", { "font-size": 15, "font-weight": 700, fill: rows[i][2] });
      bars.push({ b: b, v: v, w: rows[i][1] * 5.2, val: rows[i][1] });
    }
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
        g2.setAttribute("opacity", ease(clamp((t - 0.15) / 0.25, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.35) / 0.25, 0, 1)));
        g4.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
        var e = ease(clamp((t - 0.4) / 0.45, 0, 1));
        for (var i = 0; i < bars.length; i++) {
          bars[i].b.setAttribute("width", bars[i].w * e);
          bars[i].v.setAttribute("x", 560 + bars[i].w * e + 10);
          bars[i].v.textContent = Math.round(bars[i].val * e * 10) / 10 + "%";
        }
      }
    };
  });/* ---- Scene 5: the EAT training loop ---- */
step("Scene 5 - Ensemble adversarial training (EAT): each minibatch is perturbed using a different attack source - the model currently being trained, or one of 3-4 pre-trained models frozen at the start. Half of each minibatch becomes transferred Step-LL examples, so the model must be robust to the union of all sources.",
  "Theorem 1: robust to A_1..A_k implies bounded error against unseen attacks A*; sources rotate per batch",
  function (g) {
    var g1 = S("g", {}, g);
    var srcs = [
      ["model being trained (current)", C.teal, false],
      ["ResNet-50 / ResNet-101 (frozen)", C.violet, true],
      ["Inception-ResNet v2 (frozen)", C.violet, true],
      ["Inception v4 (frozen)", C.violet, true]
    ];
    var boxes = [];
    for (var i = 0; i < srcs.length; i++) {
      var y = 138 + i * 66;
      var b = S("rect", { x: 70, y: y, width: 250, height: 48, rx: 8, fill: "#1b2430", stroke: srcs[i][1], "stroke-width": 1.5 }, g1);
      TX(g1, 84, y + 22, srcs[i][0], { "font-size": 13, fill: C.ink });
      TX(g1, 84, y + 40, srcs[i][2] ? "Step-LL examples from frozen weights" : "Step-LL examples from current weights", { "font-size": 11.5, fill: C.dim });
      boxes.push({ y: y });
    }
    var g2 = S("g", {}, g);
    S("rect", { x: 430, y: 200, width: 190, height: 120, rx: 10, fill: "#20293a", stroke: C.line, "stroke-width": 1.5 }, g2);
    TX(g2, 525, 240, "minibatch", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
    TX(g2, 525, 264, "16 images", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g2, 525, 288, "8 clean + 8 x_adv", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
    var g3 = S("g", {}, g);
    TX(g3, 525, 170, "source rotates per batch", { "font-size": 13, "text-anchor": "middle", fill: C.orange });
    var g4 = S("g", {}, g);
    S("rect", { x: 700, y: 200, width: 200, height: 120, rx: 10, fill: "#1b2430", stroke: C.teal, "stroke-width": 1.5 }, g4);
    TX(g4, 800, 236, "train the model", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
    TX(g4, 800, 260, "on the mixed batch", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
    TX(g4, 800, 284, "R+FGSM style examples too", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    var g5 = S("g", {}, g);
    S("rect", { x: 70, y: 408, width: 830, height: 66, rx: 8, fill: "#1b2430", stroke: C.line }, g5);
    TX(g5, 90, 434, "why it generalizes: Theorem 1 - if a model is robust to attacks A_1 ... A_k, its error against an unseen attack", { "font-size": 13.5, fill: C.sub });
    TX(g5, 90, 456, "A* is bounded by the k worst-case errors. Transferred examples cover the space of possible attackers.", { "font-size": 13.5, fill: C.sub });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        for (var i = 0; i < boxes.length; i++) {
          g1.setAttribute("opacity", ease(clamp((t - i * 0.04) / 0.3, 0, 1)));
        }
        g2.setAttribute("opacity", ease(clamp((t - 0.3) / 0.25, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.45) / 0.25, 0, 1)));
        g4.setAttribute("opacity", ease(clamp((t - 0.55) / 0.25, 0, 1)));
        g5.setAttribute("opacity", ease(clamp((t - 0.72) / 0.28, 0, 1)));
      }
    };
  });

/* ---- Scene 6: headline result ---- */
step("Scene 6 - Result: freezing just 3-4 extra models cuts the worst-case black-box error far more than any single-model defense. Inception v3 family: 40.8% error becomes 34.0%; IncRes v2 family: 34.5% becomes 27.0% - and the ensemble model takes 1st place in the NIPS 2017 defense competition round 1 with 95.3% worst-case accuracy.",
  "Table 4: worst case over 20 transferred attacks (t=1); NIPS 2017 round 1: 1st of 70 submissions",
  function (g) {
    var g1 = S("g", {}, g);
    TX(g1, 230, 130, "Inception v3 family", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
    TX(g1, 640, 130, "IncRes v2 family", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
    var base = 410, scale = 6.0;
    var groups = [
      { x: 160, before: 40.8, after: 34.0 },
      { x: 570, before: 34.5, after: 27.0 }
    ];
    var bars = [];
    for (var i = 0; i < groups.length; i++) {
      var gr = groups[i];
      var b1 = S("rect", { x: gr.x, y: base, width: 66, height: 0, rx: 5, fill: C.red }, g1);
      var b2 = S("rect", { x: gr.x + 78, y: base, width: 66, height: 0, rx: 5, fill: C.teal }, g1);
      var v1 = TX(g1, gr.x + 33, base - 10, "", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.red });
      var v2 = TX(g1, gr.x + 111, base - 10, "", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      bars.push({ b1: b1, b2: b2, v1: v1, v2: v2, g: gr });
    }
    var lg = S("g", {}, g1);
    S("rect", { x: 762, y: 200, width: 14, height: 14, rx: 3, fill: C.red }, lg);
    TX(lg, 784, 212, "single model", { "font-size": 12.5, fill: C.sub });
    S("rect", { x: 762, y: 232, width: 14, height: 14, rx: 3, fill: C.teal }, lg);
    TX(lg, 784, 244, "+ 3-4 frozen models", { "font-size": 12.5, fill: C.sub });
    var g2 = S("g", {}, g);
    TX(g2, 480, 166, "worst-case black-box top-1 error (%) - lower is better", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub });
    var cnt = makeCounters(g2, [
      { x: 230, label: "v3adv-ens3 worst case (t1)", c: C.teal },
      { x: 480, label: "NIPS 2017 round 1 worst-case acc", c: C.ink },
      { x: 730, label: "IRv2adv-ens worst case (t1)", c: C.teal }
    ]);
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        var e = ease(clamp((t - 0.15) / 0.5, 0, 1));
        for (var i = 0; i < bars.length; i++) {
          var bb = bars[i];
          var h1 = bb.g.before * scale * e, h2 = bb.g.after * scale * e;
          bb.b1.setAttribute("y", base - h1); bb.b1.setAttribute("height", h1);
          bb.b2.setAttribute("y", base - h2); bb.b2.setAttribute("height", h2);
          bb.v1.setAttribute("y", base - h1 - 10);
          bb.v2.setAttribute("y", base - h2 - 10);
          bb.v1.textContent = Math.round(bb.g.before * e * 10) / 10 + "%";
          bb.v2.textContent = Math.round(bb.g.after * e * 10) / 10 + "%";
        }
        g2.setAttribute("opacity", ease(clamp((t - 0.6) / 0.3, 0, 1)));
        cnt.set([
          (34.0 * e).toFixed(1) + "%",
          e > 0.85 ? "95.3%" : "-",
          (27.0 * e).toFixed(1) + "%"
        ]);
      }
    };
  });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Ensemble Adversarial Training: Attacks and Defenses", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Tramèr et al. (ICLR 2018): random kicks break single-step AT; frozen-model transfer fixes it", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
