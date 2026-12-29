/* GATED CONVOLUTION FOR FREE-FORM IMAGE INPAINTING - animation.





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


  C.green = "#39d98a";
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function note(g, l1, l2) {
    box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, l1, { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, l2, { "font-size": 12.5, fill: C.sub });
  }
  function bar(g, x, base, w, h, col) {
    return S("rect", { x: x, y: base - h, width: w, height: h, rx: 4, fill: col }, g);
  }

  /* ---------- scene 1: the free-form masking problem ---------- */
  step("Vanilla convolutions cannot tell valid pixels from missing ones, so inpainted regions drift in color and blur; partial convolution masks by a fixed rule - and the rule is what fails.",
    "Vanilla convs eat missing pixels; PartialConv masks by a fixed rule shared across all channels.", function (g) {
    box(g, 40, 118, 420, 168, C.red);
    txt(g, 58, 142, "vanilla convolution", { "font-size": 13, fill: C.red, "font-weight": 700 });
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 8; c++) {
        var hole = (r === 1 && c >= 3 && c <= 5);
        S("rect", { x: 60 + c * 26, y: 160 + r * 24, width: 20, height: 18, rx: 2,
          fill: hole ? "#000000" : "#1d2b38", stroke: hole ? C.red : C.line, "stroke-width": 1 }, g);
      }
    }
    txt(g, 60, 248, "kernel windows straddle the hole boundary and", { "font-size": 11, fill: C.sub });
    txt(g, 60, 264, "average in zeros -> color discrepancy, blurry edges.", { "font-size": 11, fill: C.dim });
    box(g, 500, 118, 420, 168, C.blue);
    txt(g, 518, 142, "partial convolution (NVIDIA 2018)", { "font-size": 13, fill: C.blue, "font-weight": 700 });
    for (var r2 = 0; r2 < 3; r2++) {
      for (var c2 = 0; c2 < 8; c2++) {
        var val = (r2 === 1 && c2 >= 3 && c2 <= 5);
        S("rect", { x: 520 + c2 * 26, y: 160 + r2 * 24, width: 20, height: 18, rx: 2,
          fill: val ? "#3d2b1d" : "none", stroke: val ? C.orange : C.dim, "stroke-width": 1 }, g);
      }
    }
    txt(g, 518, 248, "valid-only average, renormalized by sum(M);", { "font-size": 11, fill: C.sub });
    txt(g, 518, 264, "mask update: m = 1 iff sum(M) > 0. Fixed rule.", { "font-size": 11, fill: C.dim });
    box(g, 40, 306, 880, 126, C.line);
    txt(g, 60, 332, "four limits of the rule-based mask", { "font-size": 12.5, fill: C.text, "font-weight": 700 });
    txt(g, 60, 356, "1  binary heuristic - 1 valid pixel and 9 get identical treatment", { "font-size": 11, fill: C.sub });
    txt(g, 470, 356, "2  mask derives from pixel counts - no room for user guidance", { "font-size": 11, fill: C.sub });
    txt(g, 60, 380, "3  invalid pixels vanish layer by layer; deep masks drift all-ones", { "font-size": 11, fill: C.sub });
    txt(g, 470, 380, "4  all channels share one non-learnable mask", { "font-size": 11, fill: C.sub });
    txt(g, 60, 410, "different channels plausibly need different criteria for valid context.", { "font-size": 10.5, fill: C.green });
    note(g, "Free-form holes break vanilla convs: missing pixels enter the average as zeros, so fills drift in color and blur at the boundary.",
      "Partial convolution fixes the pixels with a hand rule - this paper makes the masking decision itself learned.");
    return { update: function () {} };
  });

  /* ---------- scene 2: gated convolution ---------- */
  step("Every convolution splits into a feature branch and a gating branch; the sigmoid gate multiplies the activated features, per channel, per location, learned by gradients.",
    "O = phi(Feature) x sigma(Gating): a learned soft mask, per channel per location - no rule anywhere.", function (g) {
    S("rect", { x: 40, y: 146, width: 64, height: 64, rx: 3, fill: "#1d2b38", stroke: C.text }, g);
    txt(g, 40, 232, "input I:", { "font-size": 10.5, fill: C.sub });
    txt(g, 40, 246, "RGB + mask", { "font-size": 10.5, fill: C.sub });
    txt(g, 40, 260, "(+ sketch)", { "font-size": 10.5, fill: C.dim });
    S("rect", { x: 56, y: 162, width: 32, height: 32, rx: 3, fill: "#000000", stroke: C.red }, g);
    arrow(g, 108, 162, 164, 148, C.line);
    arrow(g, 108, 194, 164, 210, C.line);
    box(g, 170, 126, 150, 44, C.blue);
    txt(g, 186, 148, "Feature Conv", { "font-size": 12, fill: C.blue, "font-weight": 700 });
    txt(g, 186, 162, "sum  Wf . I", { "font-size": 10.5, fill: C.sub });
    box(g, 170, 192, 150, 44, C.green);
    txt(g, 186, 214, "Gating Conv", { "font-size": 12, fill: C.green, "font-weight": 700 });
    txt(g, 186, 228, "sum  Wg . I", { "font-size": 10.5, fill: C.sub });
    arrow(g, 324, 148, 374, 148, C.line);
    arrow(g, 324, 214, 374, 214, C.line);
    box(g, 380, 126, 70, 44, C.line);
    txt(g, 396, 152, "phi(.)", { "font-size": 13, fill: C.text, "font-weight": 700 });
    box(g, 380, 192, 70, 44, C.line);
    txt(g, 392, 218, "sigma(.)", { "font-size": 13, fill: C.green, "font-weight": 700 });
    arrow(g, 454, 148, 496, 168, C.line);
    arrow(g, 454, 214, 496, 192, C.line);
    box(g, 502, 158, 44, 44, C.orange);
    txt(g, 512, 186, "x", { "font-size": 16, fill: C.orange, "font-weight": 700 });
    arrow(g, 550, 180, 592, 180, C.line);
    S("rect", { x: 598, y: 148, width: 60, height: 60, rx: 3, fill: "#1d3327", stroke: C.green }, g);
    txt(g, 606, 226, "O = gated output", { "font-size": 10, fill: C.green });
    txt(g, 40, 316, "O(y,x) = phi( sum Wf . I )  x  sigma( sum Wg . I )", { "font-size": 14, fill: C.green, "font-weight": 700 });
    txt(g, 40, 340, "phi: any element-wise activation (ReLU, ELU); the gate is soft - any value in (0,1) - and trained by gradients.", { "font-size": 11, fill: C.sub });
    box(g, 40, 362, 880, 66, C.line);
    txt(g, 60, 390, "partial conv: one binary mask, one fixed rule for every channel   ->   gated conv: hundreds of learned criteria", { "font-size": 11.5, fill: C.text });
    txt(g, 60, 412, "no sum(M) > 0 rule anywhere; the sigmoid gate is just another output map, so it trains end-to-end.", { "font-size": 10.5, fill: C.dim });
    box(g, 700, 120, 260, 168, C.line);
    txt(g, 716, 142, "gates specialize by channel", { "font-size": 11.5, fill: C.text, "font-weight": 700 });
    var rows = [["ch 1: background", 0.9, 0.85, 0.2, 0.15, 0.9, 0.8], ["ch 2: mask edge", 0.3, 0.8, 0.95, 0.9, 0.4, 0.1], ["ch 3: sketch", 0.1, 0.2, 0.9, 0.95, 0.85, 0.2]];
    for (var r = 0; r < 3; r++) {
      txt(g, 716, 168 + r * 40, rows[r][0], { "font-size": 10, fill: C.sub });
      for (var c = 0; c < 6; c++) {
        var on = rows[r][c + 1];
        S("rect", { x: 830 + c * 20, y: 156 + r * 40, width: 16, height: 14, rx: 2,
          fill: on > 0.5 ? C.green : "#1c2530", "fill-opacity": on > 0.5 ? 0.25 + on * 0.6 : 1,
          stroke: on > 0.5 ? C.green : C.dim, "stroke-width": 1 }, g);
      }
    }
    txt(g, 716, 282, "bright cell = high gate (trusted context)", { "font-size": 9.5, fill: C.dim });
    note(g, "The gate map is produced by a convolution of its own - soft, per channel, per location, trained by gradients alone.",
      "Deep layers highlight masked regions and the user's sketch in separate channels: criteria a single mask cannot express.");
    return { update: function () {} };
  });

  /* ---------- scene 3: two-stage encoder-decoder ---------- */
  step("Gated convolutions drop into a two-stage net: a coarse encoder-decoder predicts global structure, then a two-branch refinement copies sharp texture back non-locally.",
    "No U-Net skips - decoder inputs over the hole are ~zero. 4.1M params, any resolution, 0.21s per image.", function (g) {
    box(g, 40, 130, 360, 148, C.blue);
    txt(g, 58, 156, "Coarse Network (Stage I)", { "font-size": 13, fill: C.blue, "font-weight": 700 });
    for (var i = 0; i < 5; i++) {
      S("rect", { x: 62 + i * 62, y: 186 - (i < 3 ? i * 6 : (4 - i) * 6), width: 44, height: 54 + (i < 3 ? i * 12 : (4 - i) * 12), rx: 3,
        fill: "#1d2b38", stroke: i === 2 ? C.orange : C.blue, "stroke-width": i === 2 ? 2 : 1.2 }, g);
    }
    txt(g, 58, 260, "gated convs; orange = dilated gated convs at the bottleneck", { "font-size": 10, fill: C.sub });
    arrow(g, 404, 200, 448, 200, C.line);
    S("rect", { x: 454, y: 168, width: 64, height: 64, rx: 3, fill: "#2a2418", stroke: C.orange }, g);
    txt(g, 452, 250, "coarse fill", { "font-size": 10, fill: C.orange });
    arrow(g, 522, 200, 566, 200, C.line);
    box(g, 572, 130, 388, 148, C.green);
    txt(g, 590, 156, "Two-Branch Refinement (Stage II)", { "font-size": 13, fill: C.green, "font-weight": 700 });
    txt(g, 590, 180, "contextual attention: copy features from similar", { "font-size": 11, fill: C.sub });
    txt(g, 590, 196, "distant regions, concat, decode again", { "font-size": 11, fill: C.sub });
    S("rect", { x: 590, y: 210, width: 30, height: 22, rx: 2, fill: "#1d3327", stroke: C.green }, g);
    txt(g, 630, 226, "+", { "font-size": 13, fill: C.sub });
    S("rect", { x: 648, y: 210, width: 30, height: 22, rx: 2, fill: "#1d2b38", stroke: C.blue }, g);
    txt(g, 688, 226, "-> sharp, semantically consistent texture", { "font-size": 10.5, fill: C.sub });
    box(g, 40, 300, 880, 130, C.line);
    var chips = [["4.1M", "params - width slimmed 25% to pay for gates"], ["any", "resolution, any hole size (fully conv)"], ["0.21 s", "per 512x512 on Tesla V100 (1.9 s CPU)"]];
    var cx = 80;
    for (var i2 = 0; i2 < chips.length; i2++) {
      txt(g, cx, 330, chips[i2][0], { "font-size": 18, fill: C.text, "font-weight": 700 });
      txt(g, cx, 352, chips[i2][1], { "font-size": 10.5, fill: C.sub });
      cx += 290;
    }
    txt(g, 60, 392, "why no skip connections: U-Net skips would feed the decoder features sitting over the hole - inputs there are essentially zero.", { "font-size": 11, fill: C.orange });
    txt(g, 60, 412, "texture comes back non-locally instead, by copying from look-alike regions of the same image.", { "font-size": 11, fill: C.sub });
    note(g, "Stage I gets structure right; Stage II fixes texture by copying from similar patches elsewhere - skipping the U-Net is deliberate, not lazy.",
      "Every vanilla convolution in both stages is a gated convolution; that swap is the whole paper, the net is conventional.");
    return { update: function () {} };
  });

  /* ---------- scene 4: SN-PatchGAN ---------- */
  step("A fully convolutional discriminator emits a real/fake score at every location and channel; hinge losses applied to every element make it behave like h x w x c GANs.",
    "One global score can't say WHERE the fill failed. Six strided convs keep receptive fields image-wide.", function (g) {
    txt(g, 40, 130, "image + mask + guidance", { "font-size": 11, fill: C.sub });
    S("rect", { x: 40, y: 142, width: 46, height: 46, rx: 3, fill: "#1d2b38", stroke: C.text }, g);
    arrow(g, 92, 165, 116, 165, C.line);
    var chans = [64, 128, 256, 256, 256, 256], hs = ["H", "H/2", "H/4", "H/8", "H/16", "H/32"];
    var x0 = 122, w0 = 56;
    for (var i = 0; i < 6; i++) {
      var hgt = 66 - i * 8;
      S("rect", { x: x0, y: 165 - hgt / 2, width: w0, height: hgt, rx: 3, fill: "#16273a", stroke: C.blue }, g);
      txt(g, x0 + 8, 140, String(chans[i]), { "font-size": 9.5, fill: C.blue });
      txt(g, x0 + 12, 216, hs[i], { "font-size": 9.5, fill: C.dim });
      x0 += w0 + 12;
      if (i < 5) arrow(g, x0 - 12, 165, x0, 165, C.line);
    }
    txt(g, 122, 244, "5x5 kernels, stride 2, spectral-normalized weights", { "font-size": 10, fill: C.dim });
    arrow(g, 476, 165, 520, 165, C.line);
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 4; c++) {
        S("rect", { x: 526 + c * 17, y: 128 + r * 17, width: 13, height: 13, rx: 2,
          fill: "#16273a", stroke: C.blue, "stroke-width": 0.8 }, g);
      }
    }
    txt(g, 526, 212, "score map h x w x c", { "font-size": 10.5, fill: C.blue });
    txt(g, 526, 228, "'real or fake' per cell", { "font-size": 9.5, fill: C.dim });
    box(g, 640, 116, 320, 132, C.green);
    txt(g, 658, 142, "hinge loss on EVERY element", { "font-size": 12, fill: C.green, "font-weight": 700 });
    txt(g, 658, 166, "L_D = E[ReLU(1 - D(x))]", { "font-size": 11, fill: C.sub });
    txt(g, 658, 184, "      + E[ReLU(1 + D(G(z)))]", { "font-size": 11, fill: C.sub });
    txt(g, 658, 206, "= h x w x c independent GANs watching", { "font-size": 10.5, fill: C.sub });
    txt(g, 658, 222, "different places and semantics", { "font-size": 10.5, fill: C.dim });
    box(g, 40, 268, 880, 156, C.line);
    txt(g, 60, 294, "the objective: two terms, 1:1", { "font-size": 12.5, fill: C.text, "font-weight": 700 });
    txt(g, 60, 318, "generator loss  =  l1 reconstruction  +  SN-PatchGAN adversarial", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 340, "partial convolution's system needed SIX loss terms to reach comparable quality; no perceptual loss here.", { "font-size": 11, fill: C.sub });
    txt(g, 60, 366, "ablation (Fig 8): one global GAN -> visibly softer, less consistent free-form fills.", { "font-size": 11, fill: C.orange });
    txt(g, 60, 388, "spectral normalization (SN-GAN's fast approximation) is what keeps adversarial training stable.", { "font-size": 11, fill: C.sub });
    txt(g, 60, 412, "receptive fields of the six layers cover the whole image - local scores, global view.", { "font-size": 10.5, fill: C.dim });
    note(g, "Free-form holes appear anywhere, so the discriminator must localize failure: a score map, scored element-wise, beats one global verdict.",
      "The receptive fields stay image-wide, so it is still a global discriminator - just with spatial resolution.");
    return { update: function () {} };
  });

  /* ---------- scene 5: results ---------- */
  step("On Places2 the free-form error drops to 9.1/1.6, users rate naturalness 7.72 vs 6.54 for partial convolution, and prefer gated fills 79.4% of the time.",
    "Two loss terms beat PartialConv's six: the learned gate did the work. 0.21s/image, 4.1M params.", function (g) {
    txt(g, 60, 130, "Places2 free-form l1 error (lower is better)", { "font-size": 12, fill: C.text, "font-weight": 700 });
    var data = [["G & L", 21.6, C.dim], ["CtxAttn", 17.2, C.dim], ["PatchMatch", 11.3, C.dim], ["PC* reimpl", 10.4, C.blue], ["ours", 9.1, C.green]];
    var base = 320;
    for (var i = 0; i < data.length; i++) {
      var bx = 70 + i * 96, h = data[i][1] * 6.4;
      bar(g, bx, base, 64, h, data[i][2]);
      txt(g, bx + 12, base - h - 8, String(data[i][1]), { "font-size": 11, fill: C.text, "font-weight": 700 });
      txt(g, bx - 2, base + 18, data[i][0], { "font-size": 10, fill: C.sub });
    }
    txt(g, 70, 366, "l2 free-form: ours 1.6 vs PC* 1.9, PatchMatch 2.4, CtxAttn 4.7, G&L 7.1", { "font-size": 10.5, fill: C.dim });
    box(g, 580, 116, 380, 116, C.line);
    txt(g, 598, 140, "user study: naturalness, 1-10 (104 users)", { "font-size": 11.5, fill: C.text, "font-weight": 700 });
    var u = [["ground truth", 9.89, C.dim], ["ours", 7.72, C.green], ["PC* reimpl", 7.07, C.blue], ["official PC", 6.54, C.dim]];
    for (var j = 0; j < u.length; j++) {
      var uy = 160 + j * 17;
      txt(g, 598, uy, u[j][0], { "font-size": 10, fill: C.sub });
      S("rect", { x: 700, y: uy - 10, width: u[j][1] * 22, height: 11, rx: 2, fill: u[j][2] }, g);
      txt(g, 926, uy, u[j][1].toFixed(2), { "font-size": 10, fill: C.text });
    }
    box(g, 580, 248, 380, 100, C.green);
    txt(g, 598, 274, "pairwise: ours vs official PartialConv", { "font-size": 11.5, fill: C.green, "font-weight": 700 });
    S("rect", { x: 598, y: 288, width: 253, height: 20, rx: 3, fill: C.green }, g);
    S("rect", { x: 851, y: 288, width: 65, height: 20, rx: 3, fill: "#1c2530", stroke: C.dim }, g);
    txt(g, 660, 302, "79.4%", { "font-size": 11.5, fill: "#0b1016", "font-weight": 700 });
    txt(g, 856, 302, "20.6%", { "font-size": 10, fill: C.sub });
    txt(g, 598, 332, "30 Places2 test images; nearly 4 in 10 users saw it as better.", { "font-size": 10, fill: C.sub });
    box(g, 40, 384, 520, 44, C.line);
    txt(g, 58, 412, "free-form: 9.1 / 1.6   |   0.21 s per image on V100   |   4.1M params", { "font-size": 11.5, fill: C.green });
    note(g, "Table 2 error bars understate the gap: on free-form masks the qualitative jump is structure and texture, not just pixels.",
      "Remember: learned soft gates replace the hand rule, and a per-element score map replaces the global verdict.");
    return { update: function () {} };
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
    TX(svg, 40, 54, "GATED CONVOLUTION FOR FREE-FORM IMAGE INPAINTING", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ICCV 2018: learned soft gates per channel + SN-PatchGAN - free-form holes at 79.4% user preference", { "font-size": 16, fill: C.sub });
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