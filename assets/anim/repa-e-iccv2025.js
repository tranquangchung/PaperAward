/* repa-e-iccv2025 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/sit-eccv2024.js.
 * Usage: <script src="assets/anim/repa-e-iccv2025.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  /* ramp: opacity/progress of an element starting at `a` with speed `sp`.
     AUDIT RULE: every ramp/fade below must satisfy (1 - start) * sp >= 1 so that
     at t = 1 (the ?step=N reduced-motion end state) opacity is exactly 1. */
  function ramp(t, a, sp) { return ease((t - a) * (sp || 4)); }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function card(parent, x, y, w, h, title, accent) {
    var grp = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "rgba(255,255,255,0.03)", stroke: C.line, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 20, y + 30, title, { "font-size": 15, "font-weight": 800, fill: accent || C.ink, "letter-spacing": "0.5" });
    return grp;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    var grp = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var ax = x2 - ux * 10, ay = y2 - uy * 10;
    S("polygon", {
      points: x2 + "," + y2 + " " + (ax + px * 5) + "," + (ay + py * 5) + " " + (ax - px * 5) + "," + (ay - py * 5),
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function hbar(parent, x, y, w, label, value, max, color) {
    var grp = S("g", {}, parent);
    TX(grp, x, y - 8, label, { "font-size": 14 });
    S("rect", { x: x, y: y, width: w, height: 18, rx: 6, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: 18, rx: 6, fill: color }, grp);
    var vt = TX(grp, x + w + 12, y + 14, value.toFixed(2), { "font-size": 14, "font-weight": 700, fill: color });
    return {
      g: grp,
      __set: function (t) {
        var v = value * clamp(t, 0, 1);
        fill.setAttribute("width", Math.max(0, w * v / max));
        vt.textContent = v.toFixed(2);
      }
    };
  }
  /* latent grid: rows x cols cells; cset(t) returns [r,g,b] per cell */
  function latentGrid(parent, x, y, cw, ch, gap, rows, cols, seed) {
    var rnd = mulberry32(seed);
    var base = [], cells = [];
    for (var i = 0; i < rows * cols; i++) {
      base.push([80 + rnd() * 150, 80 + rnd() * 150, 120 + rnd() * 135]);
      cells.push(S("rect", { x: x + (i % cols) * (cw + gap), y: y + Math.floor(i / cols) * (ch + gap), width: cw, height: ch, rx: 3, fill: "rgb(100,100,120)" }, parent));
    }
    return {
      cells: cells, base: base,
      set: function (mix) { /* mix 0 = colorful, 1 = collapsed grey */
        for (var i = 0; i < cells.length; i++) {
          var b = base[i], m = clamp(mix, 0, 1);
          var r = lerp(b[0], 62, m), g = lerp(b[1], 68, m), bl = lerp(b[2], 76, m);
          cells[i].setAttribute("fill", "rgb(" + Math.round(r) + "," + Math.round(g) + "," + Math.round(bl) + ")");
        }
      }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  var FOOT = "REPA-E — Leng*, Singh* et al., ICCV 2025 · arXiv 2504.10483";

  /* ---- step 1: the frozen two-stage status quo ---- */
  step("Latent diffusion trains in two stages: the VAE is trained alone, then FROZEN. The SiT denoiser must learn around thin, semantically weak latents.",
    FOOT,
    function (g) {
      var o = [];
      /* top row: image -> frozen VAE -> latents -> SiT */
      var cImg = card(g, 50, 140, 150, 130, "IMAGE 256²", C.ink); o.push(cImg);
      S("rect", { x: 74, y: 180, width: 100, height: 70, rx: 6, fill: "rgba(90,167,240,0.18)", stroke: C.blue }, cImg);
      TX(cImg, 124, 220, "x", { "font-size": 24, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });

      var cVae = card(g, 260, 140, 190, 130, "VAE ENCODER  φ", C.dim); o.push(cVae);
      S("rect", { x: 284, y: 180, width: 142, height: 52, rx: 8, fill: "rgba(61,73,86,0.4)", stroke: C.grey }, cVae);
      TX(cVae, 355, 203, "🔒 FROZEN", { "font-size": 16, "font-weight": 800, fill: C.sub, "text-anchor": "middle" });
      TX(cVae, 355, 222, "never trained on FID", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

      var cLat = card(g, 510, 140, 130, 130, "LATENTS", C.orange); o.push(cLat);
      var lg = latentGrid(cLat, 530, 178, 22, 18, 5, 3, 4, 7);
      lg.set(0);

      var cSit = card(g, 700, 140, 210, 130, "SIT DENOSER  θ", C.teal); o.push(cSit);
      S("rect", { x: 724, y: 180, width: 162, height: 52, rx: 8, fill: "rgba(45,212,167,0.12)", stroke: C.teal }, cSit);
      TX(cSit, 805, 203, "675M params", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(cSit, 805, 222, "carries the whole burden", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

      o.push(arrow(g, 205, 205, 255, 205, C.dim));
      o.push(arrow(g, 455, 205, 505, 205, C.dim));
      o.push(arrow(g, 645, 205, 695, 205, C.dim));

      /* bottom: the ceiling */
      var cPb = card(g, 50, 310, 860, 150, "THE COST OF FREEZING", C.red); o.push(cPb);
      TX(cPb, 70, 356, "Latent–DINOv2 alignment (CKNNA) saturates at ≈ 0.42:", { "font-size": 15, fill: C.sub });
      var b1 = hbar(cPb, 70, 386, 420, "REPA (frozen VAE)", 0.42, 0.55, C.grey); o.push(b1.g);
      TX(cPb, 560, 366, "Slow crawl:", { "font-size": 15, fill: C.sub });
      var cFid = TX(cPb, 560, 402, "", { "font-size": 30, "font-weight": 800, fill: C.red });
      TX(cPb, 560, 428, "FID 5.9 only after 4M steps of SiT training", { "font-size": 14, fill: C.dim });
      TX(cPb, 70, 432, "R²(CKNNA, gFID) = 0.97 — better latents predict better FID", { "font-size": 14, fill: C.dim });

      return {
        update: function (t) {
          cImg.setAttribute("opacity", ramp(t, 0.0, 4));
          cVae.setAttribute("opacity", ramp(t, 0.15, 4));
          cLat.setAttribute("opacity", ramp(t, 0.3, 4));
          cSit.setAttribute("opacity", ramp(t, 0.45, 4));
          cPb.setAttribute("opacity", ramp(t, 0.55, 4));
          b1.__set(ramp(t, 0.6, 4));
          cFid.textContent = "4M steps";
        }
      };
    });

  /* ---- step 2: naive end-to-end tuning collapses ---- */
  step("Unfreeze the VAE and let the diffusion loss flow into it? Training collapses: the encoder outputs nearly constant latents and generation quality explodes.",
    FOOT,
    function (g) {
      var o = [];
      var cA = card(g, 50, 140, 400, 210, "START: FROZEN-VAE LATENTS", C.teal); o.push(cA);
      var gA = latentGrid(cA, 90, 180, 52, 30, 8, 3, 4, 21);
      var cB = card(g, 510, 140, 400, 210, "AFTER END-TO-END (DENOISE LOSS)", C.red); o.push(cB);
      var gB = latentGrid(cB, 550, 180, 52, 30, 8, 3, 4, 21);
      var cAr = card(g, 452, 200, 56, 84, "", C.red); o.push(cAr);
      arrow(g, 452, 242, 508, 242, C.red);
      TX(cAr, 480, 232, "∂L/∂φ", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(cAr, 480, 266, "flows in!", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

      var cP = card(g, 50, 370, 860, 100, "LATENT STRUCTURE DESTROYED (Table 1)", C.orange); o.push(cP);
      TX(cP, 70, 428, "Spatial variance:", { "font-size": 14, fill: C.sub });
      var vT = TX(cP, 210, 428, "17.06", { "font-size": 22, "font-weight": 800, fill: C.ink });
      TX(cP, 290, 428, "→", { "font-size": 20, fill: C.dim });
      var vN = TX(cP, 320, 428, "0.02", { "font-size": 22, "font-weight": 800, fill: C.red });
      TX(cP, 430, 428, "TV distance:", { "font-size": 14, fill: C.sub });
      var tT = TX(cP, 545, 428, "6627", { "font-size": 22, "font-weight": 800, fill: C.ink });
      TX(cP, 625, 428, "→", { "font-size": 20, fill: C.dim });
      var tN = TX(cP, 655, 428, "89.8", { "font-size": 22, "font-weight": 800, fill: C.red });
      TX(cP, 760, 428, "gFID ↑↑", { "font-size": 20, "font-weight": 800, fill: C.red });

      return {
        update: function (t) {
          cA.setAttribute("opacity", ramp(t, 0.0, 4));
          cB.setAttribute("opacity", ramp(t, 0.35, 4));
          cP.setAttribute("opacity", ramp(t, 0.45, 4));
          var m = ramp(t, 0.35, 2.2); /* collapse animates a bit later, ends by t≈0.8 */
          gA.set(0);
          gB.set(m);
          vN.setAttribute("opacity", ramp(t, 0.55, 4));
          tN.setAttribute("opacity", ramp(t, 0.6, 4));
        }
      };
    });

  /* ---- step 3: the REPA-E recipe ---- */
  step("REPA-E unfreezes the VAE but reroutes the signal: an alignment loss to frozen DINOv2 features trains the encoder, a stop-gradient blocks the diffusion loss from corrupting it.",
    FOOT,
    function (g) {
      var o = [];
      /* main pipeline y=170 */
      var cImg = card(g, 40, 140, 120, 110, "IMAGE", C.ink); o.push(cImg);
      var cEnc = card(g, 220, 140, 150, 110, "ENCODER  φ", C.teal); o.push(cEnc);
      TX(cEnc, 295, 214, "TRAINABLE", { "font-size": 13, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var cBN = card(g, 420, 140, 130, 110, "BATCHNORM", C.blue); o.push(cBN);
      TX(cBN, 485, 214, "EMA, no affine", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var cSiT = card(g, 600, 140, 150, 110, "SIT  θ", C.teal); o.push(cSiT);
      TX(cSiT, 675, 214, "denoiser", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

      o.push(arrow(g, 165, 195, 215, 195, C.dim));
      o.push(arrow(g, 375, 195, 415, 195, C.dim));
      o.push(arrow(g, 555, 195, 595, 195, C.dim));

      /* diffusion loss + stop-grad */
      var cDiff = card(g, 600, 300, 150, 80, "L_DIFF", C.orange); o.push(cDiff);
      o.push(arrow(g, 675, 255, 675, 295, C.orange));
      var cSG = card(g, 380, 300, 180, 80, "STOP-GRAD ✋", C.red); o.push(cSG);
      TX(cSG, 470, 362, "no ∂L_diff/∂φ", { "font-size": 13, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      o.push(arrow(g, 595, 340, 565, 340, C.red));
      o.push(arrow(g, 375, 340, 300, 340, C.red));
      var sgV = S("path", { d: "M 295 340 L 295 258", stroke: C.red, "stroke-width": 2, fill: "none", "stroke-dasharray": "5 4" }, g);
      var sgH = S("polygon", { points: "295,250 290,260 300,260", fill: C.red }, g); o.push(sgV); o.push(sgH);

      /* DINOv2 alignment branch */
      var cD = card(g, 100, 300, 170, 80, "DINOV2 (frozen)", C.purple); o.push(cD);
      TX(cD, 185, 362, "patch features y", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var cHead = card(g, 100, 410, 170, 52, "", C.purple); o.push(cHead);
      TX(cHead, 185, 442, "align head → L_REPA", { "font-size": 13, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      var alV = S("path", { d: "M 250 195 C 210 230, 190 250, 185 295", stroke: C.purple, "stroke-width": 2, fill: "none" }, g);
      var alH = S("polygon", { points: "185,300 180,290 190,290", fill: C.purple }, g); o.push(alV); o.push(alH);
      o.push(arrow(g, 185, 383, 185, 405, C.purple));
      TX(g, 300, 278, "L_REPA: −sim(y, h(h_t))", { "font-size": 14, "font-weight": 700, fill: C.purple });
      TX(g, 300, 392, "applied at SiT layer 8 · λ = 0.5", { "font-size": 13, fill: C.dim });
      TX(g, 300, 424, "L_REG: KL + MSE + LPIPS + GAN", { "font-size": 14, "font-weight": 700, fill: C.blue });
      TX(g, 300, 450, "keeps the VAE reconstructing", { "font-size": 13, fill: C.dim });

      /* counter panel */
      var cK = card(g, 620, 410, 290, 60, "", C.teal); o.push(cK);
      TX(cK, 640, 446, "encoder now earns its keep", { "font-size": 14, "font-weight": 700, fill: C.teal });

      return {
        update: function (t) {
          cImg.setAttribute("opacity", ramp(t, 0.0, 4));
          cEnc.setAttribute("opacity", ramp(t, 0.1, 4));
          cBN.setAttribute("opacity", ramp(t, 0.2, 4));
          cSiT.setAttribute("opacity", ramp(t, 0.3, 4));
          cDiff.setAttribute("opacity", ramp(t, 0.4, 4));
          cSG.setAttribute("opacity", ramp(t, 0.5, 4));
          cD.setAttribute("opacity", ramp(t, 0.55, 4));
          cHead.setAttribute("opacity", ramp(t, 0.62, 4));
          cK.setAttribute("opacity", ramp(t, 0.68, 4));
          sgV.setAttribute("opacity", ramp(t, 0.52, 4));
          sgH.setAttribute("opacity", ramp(t, 0.52, 4));
          alV.setAttribute("opacity", ramp(t, 0.58, 4));
          alH.setAttribute("opacity", ramp(t, 0.58, 4));
        }
      };
    });

  /* ---- step 4: why it works — alignment predicts FID ---- */
  step("The VAE's latent–DINOv2 alignment (CKNNA) predicts final FID with R² = 0.97. REPA-E lifts CKNNA past the frozen ceiling — and gFID follows.",
    FOOT,
    function (g) {
      var o = [];
      var cA = card(g, 50, 140, 410, 200, "CKNNA: LATENT–DINOV2 ALIGNMENT", C.purple); o.push(cA);
      var b1 = hbar(cA, 80, 210, 260, "REPA · frozen VAE", 0.42, 0.55, C.grey); o.push(b1.g);
      var b2 = hbar(cA, 80, 290, 260, "REPA-E · trained VAE", 0.51, 0.55, C.purple); o.push(b2.g);

      var cB = card(g, 500, 140, 410, 200, "gFID-50K (80 ep, no CFG)", C.teal); o.push(cB);
      var b3 = hbar(cB, 530, 210, 260, "REPA", 5.69, 20, C.grey); o.push(b3.g);
      var b4 = hbar(cB, 530, 290, 260, "REPA-E", 4.07, 20, C.teal); o.push(b4.g);

      var cC = card(g, 50, 360, 860, 110, "ONE RULE ACROSS THE BOARD", C.orange); o.push(cC);
      TX(cC, 70, 404, "R²(CKNNA, gFID) = 0.97 — holds across VAEs (SD, IN-1k, VA-VAE) and SiT sizes (B → L → XL).", { "font-size": 15, fill: C.sub });
      TX(cC, 70, 434, "Scale the VAE with FID, not pixels: 49.5 → 34.8 (B) · 24.1 → 16.3 (L) · 19.4 → 12.8 (XL).", { "font-size": 15, "font-weight": 700, fill: C.ink });

      return {
        update: function (t) {
          cA.setAttribute("opacity", ramp(t, 0.0, 4));
          cB.setAttribute("opacity", ramp(t, 0.15, 4));
          cC.setAttribute("opacity", ramp(t, 0.4, 4));
          b1.__set(ramp(t, 0.15, 4));
          b2.__set(ramp(t, 0.3, 4));
          b3.__set(ramp(t, 0.3, 4));
          b4.__set(ramp(t, 0.45, 4));
        }
      };
    });

  /* ---- step 5: 17× faster to the same FID ---- */
  step("Same SiT, same compute: REPA-E hits FID 4.07 in 400K steps while REPA needs 4M steps to reach 5.9 — a 17× speedup, 45× over vanilla SiT.",
    FOOT,
    function (g) {
      var o = [];
      var c = card(g, 50, 140, 620, 300, "gFID-50K · NO CFG · SIT-XL (TABLE 2)", C.teal); o.push(c);
      var base = 390, H = 190, MAX = 20;
      var eps = [20, 40, 80];
      var repa = [19.40, 11.10, 7.90], repae = [12.83, 7.17, 4.07];
      S("line", { x1: 110, y1: base, x2: 630, y2: base, stroke: C.line, "stroke-width": 1.5 }, c);
      var bars = [], labs = [];
      for (var i = 0; i < 3; i++) {
        var x0 = 140 + i * 165;
        var bA = S("rect", { x: x0, y: base, width: 52, height: 0, rx: 4, fill: C.grey }, c);
        var bB = S("rect", { x: x0 + 60, y: base, width: 52, height: 0, rx: 4, fill: C.teal }, c);
        var lA = TX(c, x0 + 26, base - 8, repa[i].toFixed(2), { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
        var lB = TX(c, x0 + 86, base - 8, repae[i].toFixed(2), { "font-size": 14, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
        TX(c, x0 + 56, base + 26, eps[i] + " ep", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        bars.push([bA, bB]); labs.push([lA, lB]);
      }
      /* legend */
      S("rect", { x: 430, y: 180, width: 16, height: 12, rx: 3, fill: C.grey }, c);
      TX(c, 454, 191, "REPA", { "font-size": 14, fill: C.sub });
      S("rect", { x: 540, y: 180, width: 16, height: 12, rx: 3, fill: C.teal }, c);
      TX(c, 564, 191, "REPA-E", { "font-size": 14, fill: C.sub });

      var cR = card(g, 700, 140, 210, 300, "TO MATCH REPA", C.orange); o.push(cR);
      TX(cR, 720, 210, "400K", { "font-size": 34, "font-weight": 800, fill: C.teal });
      TX(cR, 720, 236, "steps → FID 4.07", { "font-size": 14, fill: C.sub });
      TX(cR, 720, 286, "4M", { "font-size": 34, "font-weight": 800, fill: C.grey });
      TX(cR, 720, 312, "steps → FID 5.9 (REPA)", { "font-size": 14, fill: C.sub });
      var c17 = TX(cR, 720, 372, "17× faster", { "font-size": 26, "font-weight": 800, fill: C.orange });
      TX(cR, 720, 400, "45× vs vanilla SiT", { "font-size": 14, fill: C.dim });

      return {
        update: function (t) {
          c.setAttribute("opacity", ramp(t, 0.0, 4));
          cR.setAttribute("opacity", ramp(t, 0.45, 4));
          for (var i = 0; i < 3; i++) {
            var pA = ramp(t, 0.12 + i * 0.1, 3.4), pB = ramp(t, 0.2 + i * 0.1, 3.4);
            var hA = H * repa[i] / MAX * pA, hB = H * repae[i] / MAX * pB;
            bars[i][0].setAttribute("height", hA); bars[i][0].setAttribute("y", base - hA);
            bars[i][1].setAttribute("height", hB); bars[i][1].setAttribute("y", base - hB);
            labs[i][0].setAttribute("opacity", pA);
            labs[i][0].setAttribute("y", base - hA - 8);
            labs[i][1].setAttribute("opacity", pB);
            labs[i][1].setAttribute("y", base - hB - 8);
          }
          c17.setAttribute("opacity", ramp(t, 0.6, 4));
        }
      };
    });

  /* ---- step 6: headline — new SOTA, drop-in VAE ---- */
  step("The end-to-end VAE drops into any LDM: new state-of-the-art FID 1.26 for generation and 0.28 for reconstruction on ImageNet 256².",
    FOOT,
    function (g) {
      var o = [];
      var tiles = [
        ["1.26", "SOTA FID", "SiT-XL · 800 ep · +CFG", C.teal],
        ["1.83", "FID no CFG", "800 ep · IS 217.3", C.blue],
        ["4.07", "FID · 80 ep", "vs 7.90 with REPA VAE", C.purple],
        ["0.28", "rFID SOTA", "VAE reconstruction", C.orange]
      ];
      for (var i = 0; i < 4; i++) {
        var x = 50 + (i % 2) * 440, y = 150 + Math.floor(i / 2) * 130;
        var tc = card(g, x, y, 420, 110, "", tiles[i][3]); o.push(tc);
        S("rect", { x: x, y: y, width: 6, height: 110, rx: 3, fill: tiles[i][3] }, tc);
        TX(tc, x + 30, y + 52, tiles[i][0], { "font-size": 40, "font-weight": 800, fill: tiles[i][3] });
        TX(tc, x + 190, y + 44, tiles[i][1], { "font-size": 17, "font-weight": 800, fill: C.ink });
        TX(tc, x + 190, y + 72, tiles[i][2], { "font-size": 14, fill: C.sub });
      }
      var cB = card(g, 50, 410, 860, 60, "", C.teal); o.push(cB);
      var take = TX(cB, 70, 447, "One loss reroutes gradient flow — every latent diffusion model gets a better VAE for free.", { "font-size": 16, "font-weight": 700, fill: C.ink });

      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            o[i].setAttribute("opacity", ramp(t, 0.05 + i * 0.12, 4));
          }
          cB.setAttribute("opacity", ramp(t, 0.6, 4));
          take.setAttribute("opacity", ramp(t, 0.65, 4));
        }
      };
    });

  /* ---------- mount ---------- */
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
    TX(svg, 40, 54, "REPA-E: unfreeze the VAE, align it", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One alignment loss trains the encoder end-to-end — 17× faster than REPA · ICCV 2025", { "font-size": 17, fill: C.sub });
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