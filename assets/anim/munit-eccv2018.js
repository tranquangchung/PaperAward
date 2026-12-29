/* munit-eccv2018.js - step-by-step animation.
 * Paper: "Multimodal Unsupervised Image-to-Image Translation"
 * (Huang, Liu, Belongie, Kautz) arXiv:1804.04732. ECCV 2018.
 * Factor an image into a shared content code and a domain-specific style
 * code; translate by recombining content with a style sampled from N(0,I)
 * and decoded through AdaIN -> one input, many valid outputs.
 * Usage: PaperAnim.mount(document.getElementById('anim'))
 * Snapshots: ?step=N (1-based) on the anim-test harness.
 * Engine (S/TX/CARD/BAR/ARR/ph/step) shared with the paper animations.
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
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }
  function op(el, v) { el.setAttribute("opacity", v.toFixed(3)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* arrow with a proper head */
  function ARR(parent, x1, y1, x2, y2, color, w) {
    var g = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 3, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 11, sp = 0.42;
    var p = [[x2, y2]];
    p.push([x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)]);
    p.push([x2 - L * Math.cos(ang + sp), y2 + L * Math.sin(ang + sp) * -1]);
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }

  /* rounded card */
  function CARD(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: color || C.line, "stroke-width": 1.5 }, g);
  }

  /* horizontal bar growing left to right */
  function BAR(g, x, y, wMax, h, color) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: color }, g);
    return {
      set: function (frac) { r.setAttribute("width", Math.max(0, wMax * frac).toFixed(1)); },
      el: r
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: factor an image into content + style ---- */
  step(
    "Step 1: The core idea. Every image x = (x1, x2) from domain pair (X1, X2) is factored into two codes: a content code c encoding what is in the image - shared across both domains - and a style code s encoding the appearance of one domain. Unlike CycleGAN/UNIT, which share the whole latent space, MUNIT shares only the content code.",
    "Step 1 of 6 - the assumption: content code shared, style code domain-specific",
    function (g) {
      var img = S("g", {}, g);
      CARD(img, 60, 130, 170, 110, C.blue);
      TX(img, 145, 178, "x", { "font-size": 30, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      TX(img, 145, 208, "an image", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ar = ARR(g, 240, 185, 310, 185, C.sub);
      TX(g, 275, 165, "E", { "font-size": 18, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      var cg = S("g", {}, g);
      CARD(cg, 320, 120, 270, 60, C.teal);
      TX(cg, 455, 148, "content code  c", { "font-size": 18, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(cg, 455, 169, "shared across domains 1 and 2", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var sg = S("g", {}, g);
      CARD(sg, 320, 196, 270, 60, C.orange);
      TX(sg, 455, 224, "style code  s", { "font-size": 18, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(sg, 455, 245, "specific to one domain", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var d1 = TX(g, 620, 148, "domain 1: X1", { "font-size": 15, fill: C.sub });
      var d2 = TX(g, 620, 224, "domain 2: X2", { "font-size": 15, fill: C.sub });
      var n1 = TX(g, 60, 320, "c  ~  shared latent space of UNIT;   s1 belongs to domain 1, s2 to domain 2.", { "font-size": 16, fill: C.ink });
      var n2 = TX(g, 60, 352, "Only unpaired images are needed: x1 from X1, x2 from X2, never paired.", { "font-size": 15, fill: C.sub });
      var n3 = TX(g, 60, 384, "This partially shared latent space is what unlocks many styles per content.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          op(img, ph(t, 0.02, 0.12));
          op(ar, ph(t, 0.14, 0.24));
          op(cg, ph(t, 0.26, 0.38));
          op(sg, ph(t, 0.42, 0.54));
          op(d1, ph(t, 0.56, 0.64));
          op(d2, ph(t, 0.6, 0.68));
          op(n1, ph(t, 0.72, 0.82));
          op(n2, ph(t, 0.84, 0.92));
          op(n3, ph(t, 0.92, 0.99));
        }
      };
    }
  );

  /* ---- Scene 2: sample a new style and translate ---- */
  step(
    "Step 2: Translation is a recombination. To map x1 into domain 2: take its content code c1, pair it with a fresh style s2 sampled from N(0, I) - the style code is only 8 dimensions - and decode: x_{1->2} = G2(c1, s2). Sample s2 again and you get a different valid translation of the same input.",
    "Step 2 of 6 - x_{1->2} = G2(c1, s2),   s2 ~ N(0, I),  style dim = 8",
    function (g) {
      TX(g, 60, 128, "x", { "font-size": 26, "font-weight": 800, fill: C.blue });
      TX(g, 100, 128, "1", { "font-size": 15, fill: C.blue });
      var ar1 = ARR(g, 118, 120, 190, 120, C.sub);
      var cg = S("g", {}, g);
      CARD(cg, 200, 96, 220, 50, C.teal);
      TX(cg, 310, 127, "c1  (from x1)", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var sg = S("g", {}, g);
      CARD(sg, 200, 162, 220, 50, C.orange);
      TX(sg, 310, 193, "s2 ~ N(0, I)", { "font-size": 17, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var ar2 = ARR(g, 430, 150, 500, 150, C.purple);
      TX(g, 465, 130, "G2", { "font-size": 18, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      var outs = [
        { y: 96, s: "s2 (sample 1)", col: C.orange },
        { y: 156, s: "s2' (sample 2)", col: C.blue },
        { y: 216, s: "s2'' (sample 3)", col: C.purple }
      ];
      var og = [];
      outs.forEach(function (o) {
        var gg = S("g", {}, g);
        CARD(gg, 510, o.y, 250, 48, C.grey);
        TX(gg, 635, o.y + 30, "x_{1->2}  in domain 2", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        og.push(gg);
      });
      var note = TX(g, 200, 254, "one content code + a fresh style", { "font-size": 14, fill: C.dim });
      var f1 = TX(g, 60, 320, "x_{1->2} = G2( c1, s2 ),    s2 ~ N(0, I)", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var f2 = TX(g, 60, 356, "Style dim is only 8. Same c1, different s2 -> different but equally valid output.", { "font-size": 16, fill: C.sub });
      var f3 = TX(g, 60, 388, "CycleGAN and UNIT are forced toward one output per input; MUNIT keeps the modes.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          op(cg, ph(t, 0.04, 0.14));
          op(sg, ph(t, 0.16, 0.26));
          for (var i = 0; i < 3; i++) op(og[i], ph(t, 0.3 + i * 0.09, 0.3 + i * 0.09 + 0.12));
          op(note, ph(t, 0.56, 0.64));
          op(f1, ph(t, 0.66, 0.78));
          op(f2, ph(t, 0.78, 0.88));
          op(f3, ph(t, 0.88, 0.97));
        }
      };
    }
  );

  /* ---- Scene 3: AdaIN - how style enters the decoder ---- */
  step(
    "Step 3: Style is injected by AdaIN (adaptive instance normalization). Each decoder layer normalizes its feature map z - subtract the mean, divide by the std - then rescales with gamma and beta produced by an MLP from the style code: AdaIN(z, gamma, beta) = gamma * (z - mu(z)) / sigma(z) + beta. Changing (gamma, beta) restyles the whole image.",
    "Step 3 of 6 - AdaIN: z -> gamma * (z - mu(z)) / sigma(z) + beta,  from the style code",
    function (g) {
      TX(g, 60, 122, "AdaIN(z, gamma, beta)  =  gamma * (z - mu(z)) / sigma(z)  +  beta", { "font-size": 21, "font-weight": 800, fill: C.ink });
      var boxes = [
        { x: 60, lab: "feature map z", sub: "a decoder layer", col: C.blue },
        { x: 300, lab: "normalize", sub: "z - mu(z),  / sigma(z)", col: C.grey },
        { x: 540, lab: "scale + shift", sub: "* gamma + beta", col: C.orange },
        { x: 780, lab: "restyled z'", sub: "same content, new style", col: C.teal }
      ];
      var bg = [];
      boxes.forEach(function (b) {
        var gg = S("g", {}, g);
        CARD(gg, b.x, 170, 200, 80, b.col);
        TX(gg, b.x + 100, 202, b.lab, { "font-size": 17, "font-weight": 700, fill: b.col, "text-anchor": "middle" });
        TX(gg, b.x + 100, 228, b.sub, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        bg.push(gg);
      });
      var ar = [];
      ar.push(ARR(g, 265, 210, 295, 210, C.sub));
      ar.push(ARR(g, 505, 210, 535, 210, C.sub));
      ar.push(ARR(g, 745, 210, 775, 210, C.sub));
      var sg = S("g", {}, g);
      CARD(sg, 540, 286, 200, 54, C.orange);
      TX(sg, 640, 310, "MLP(s2)", { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(sg, 640, 330, "-> gamma, beta", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var ar2 = ARR(g, 640, 282, 640, 254, C.orange);
      var n1 = TX(g, 60, 392, "gamma, beta come from the style code only - one 8-d vector restyles every decoder layer.", { "font-size": 16, fill: C.sub });
      var n2 = TX(g, 60, 424, "Style-guided translation also works: x_{1->2} = G2( E1_c(x1), E2_s(x2) ) - beats Gatys, Chen, AdaIN and WCT.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) op(bg[i], ph(t, i * 0.09, i * 0.09 + 0.14));
          for (var j = 0; j < 3; j++) op(ar[j], ph(t, 0.1 + j * 0.09, 0.1 + j * 0.09 + 0.12));
          op(sg, ph(t, 0.5, 0.62));
          op(ar2, ph(t, 0.6, 0.68));
          op(n1, ph(t, 0.72, 0.82));
          op(n2, ph(t, 0.86, 0.95));
        }
      };
    }
  );
  /* ---- Scene 4: the training objective ---- */
  step(
    "Step 4: Training (Eq. 5) is one min-max game over two generators and two discriminators, with three reconstruction terms. Adversarial: least-squares GANs plus multi-scale discriminators. Reconstruct: the original image (lambda_x = 10), the content code (lambda_c = 1), and the style code (lambda_s = 1) - all L1 losses. Adam, lr 1e-4 halved every 100k steps, batch size 1.",
    "Step 4 of 6 - min max L_GAN + 10*L_recon^x + 1*L_recon^c + 1*L_recon^s   (all L1)",
    function (g) {
      TX(g, 60, 126, "min max   L_GAN(x1) + L_GAN(x2)  +  λx Σ L_recon^x  +  λc Σ L_recon^c  +  λs Σ L_recon^s   (all L1)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var rows = [
        { y: 170, lab: "L_GAN   (LSGAN + multi-scale D)", v: null, col: C.red, note: "adversarial: real vs translated" },
        { y: 226, lab: "L_recon^x   lambda_x = 10", v: 10, col: C.teal, note: "G1(G2(x1->2)) ~= x1  - keeps content" },
        { y: 282, lab: "L_recon^c   lambda_c = 1", v: 1, col: C.blue, note: "recycle the content code" },
        { y: 338, lab: "L_recon^s   lambda_s = 1", v: 1, col: C.orange, note: "recycle the style code" }
      ];
      var bars = [];
      rows.forEach(function (r) {
        TX(g, 60, r.y + 20, r.lab, { "font-size": 16, fill: r.col, "font-weight": 700 });
        var bar = BAR(g, 460, r.y, 300, 22, r.col);
        var vt = TX(g, 0, r.y + 17, r.v ? String(r.v) : "GAN", { "font-size": 15, "font-weight": 700, fill: r.col });
        var nt = TX(g, 60, r.y + 42, r.note, { "font-size": 13, fill: C.dim });
        bars.push({ bar: bar, vt: vt, nt: nt, w: 300 * (r.v || 1) / 10 });
      });
      var n1 = TX(g, 60, 424, "Ablation (edges -> shoes, human quality %): full 50.0;  w/o L_recon^x 6.0;  w/o L_recon^c 20.7;  w/o L_recon^s 28.6.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          for (var j = 0; j < bars.length; j++) {
            var b = bars[j];
            var f = ph(t, 0.12 + j * 0.14, 0.12 + j * 0.14 + 0.22);
            b.bar.set(f * b.w / 300);
            b.vt.setAttribute("x", (460 + f * b.w + 10).toFixed(1));
            op(b.vt, f);
            op(b.nt, ph(t, 0.2 + j * 0.14, 0.2 + j * 0.14 + 0.2));
          }
          op(n1, ph(t, 0.76, 0.88));
        }
      };
    }
  );

  /* ---- Scene 5: diversity - why random styles matter ---- */
  step(
    "Step 5: Diversity is the point. Measured by LPIPS distance between outputs sampled for the same input (AlexNet features, 100 inputs x 19 pairs): MUNIT 0.109 and BicycleGAN 0.104 on edges->shoes versus 0.010 for CycleGAN - deterministic models collapse to one output. Human preference (AMT, 500 questions x 5 workers) still favors MUNIT 50.0% and BicycleGAN 56.7% over CycleGAN 36.0% and UNIT 37.4%.",
    "Step 5 of 6 - LPIPS edges->shoes: MUNIT 0.109 vs CycleGAN 0.010; human pref 50.0% vs 36.0%",
    function (g) {
      TX(g, 60, 124, "Output diversity on edges -> shoes  (LPIPS between sampled outputs, higher = more diverse)", { "font-size": 16, fill: C.ink });
      var rows = [
        { lab: "MUNIT", v: 0.109, col: C.teal },
        { lab: "BicycleGAN", v: 0.104, col: C.blue },
        { lab: "UNIT", v: 0.011, col: C.grey },
        { lab: "CycleGAN", v: 0.010, col: C.grey },
        { lab: "CycleGAN*", v: 0.016, col: C.grey }
      ];
      var bars = [];
      rows.forEach(function (r, i) {
        var y = 150 + i * 46;
        TX(g, 60, y + 20, r.lab, { "font-size": 15, fill: C.sub });
        var bar = BAR(g, 240, y, 480, 24, r.col);
        var vt = TX(g, 0, y + 18, r.v.toFixed(3), { "font-size": 15, "font-weight": 700, fill: r.col });
        bars.push({ bar: bar, vt: vt, w: 480 * r.v / 0.12 });
      });
      var n1 = TX(g, 60, 412, "Human preference, edges->shoes:  BicycleGAN 56.7%  ·  MUNIT 50.0%  ·  UNIT 37.4%  ·  CycleGAN 36.0%  ·  Real 0.3%", { "font-size": 15, fill: C.sub });
      var n2 = TX(g, 60, 444, "Small LPIPS for CycleGAN is not quality - it is the absence of variation: one output, always the same.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          for (var j = 0; j < bars.length; j++) {
            var b = bars[j];
            var f = ph(t, 0.08 + j * 0.1, 0.08 + j * 0.1 + 0.16);
            b.bar.set(f * b.w / 480);
            b.vt.setAttribute("x", (240 + f * b.w + 10).toFixed(1));
            op(b.vt, f);
          }
          op(n1, ph(t, 0.66, 0.78));
          op(n2, ph(t, 0.82, 0.93));
        }
      };
    }
  );

  /* ---- Scene 6: headline - CIS on animals ---- */
  step(
    "Step 6: The headline (Table 2, average over 66 animal translation tasks). The paper's conditional Inception Score rewards per-input sharpness and spread of styles: MUNIT 1.039 CIS - nine times UNIT's 0.115 - with Inception Score 1.050 versus 0.826. One input, many sharp outputs: that is multimodal unsupervised translation.",
    "Step 6 of 6 - CIS on animals: MUNIT 1.039 | UNIT 0.115 | CycleGAN 0.076 | CycleGAN* 0.068",
    function (g) {
      TX(g, 60, 124, "Conditional Inception Score, animals (33 domains x 2 directions = 66 tasks, higher = better)", { "font-size": 16, fill: C.ink });
      var rows = [
        { lab: "MUNIT", v: 1.039, col: C.teal },
        { lab: "UNIT", v: 0.115, col: C.grey },
        { lab: "CycleGAN", v: 0.076, col: C.grey },
        { lab: "CycleGAN*", v: 0.068, col: C.grey }
      ];
      var bars = [];
      rows.forEach(function (r, i) {
        var y = 154 + i * 50;
        TX(g, 60, y + 21, r.lab, { "font-size": 16, fill: C.sub });
        var bar = BAR(g, 240, y, 500, 26, r.col);
        var vt = TX(g, 0, y + 19, r.v.toFixed(3), { "font-size": 16, "font-weight": 700, fill: r.col });
        bars.push({ bar: bar, vt: vt, w: 500 * r.v / 1.1 });
      });
      var head = TX(g, 60, 404, "CIS 1.039 vs 0.115 for UNIT  -  one image, many translations", { "font-size": 21, "font-weight": 800, fill: C.teal });
      var sub = TX(g, 60, 438, "CIS = E[ KL( p(y2|x1->2) || p(y2|x1) ) ] with a domain-label classifier: sharp per sample, spread across styles.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          for (var j = 0; j < bars.length; j++) {
            var b = bars[j];
            var f = ph(t, 0.08 + j * 0.12, 0.08 + j * 0.12 + 0.2);
            b.bar.set(f * b.w / 500);
            b.vt.setAttribute("x", (240 + f * b.w + 10).toFixed(1));
            op(b.vt, f);
          }
          op(head, ph(t, 0.64, 0.78));
          op(sub, ph(t, 0.8, 0.92));
        }
      };
    }
  );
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
    TX(svg, 40, 54, "MUNIT: one image, many translations", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Unpaired image-to-image translation via a shared content code and a domain-specific style code.", { "font-size": 17, fill: C.sub });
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