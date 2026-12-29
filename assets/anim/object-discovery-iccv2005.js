/* object-discovery-iccv2005 — animated explainer: Discovering Objects and their Location in Images
 * (Sivic, Russell, Efros, Zisserman, Freeman — ICCV 2005, ICCV 2017 Helmholtz Prize).
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/brief-eccv2010.js.
 * Usage: <script src="assets/anim/object-discovery-iccv2005.js"></script>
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
  function sub(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* chip helper: rounded rect + label */
  function chip(g, x, y, w, txt, color, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: 36, rx: 8, fill: "none", stroke: color, "stroke-width": 1.5 }, g);
    var t = TX(g, x + 11, y + 24, txt, { "font-size": fs || 14, fill: C.ink });
    return [r, t];
  }

  /* ================= Scene 1 — images become bags of visual words ================= */
  step("Step 1–2: affine-covariant regions (shape adaptation + MSER) become descriptors; k-means turns them into a 2,237-word visual vocabulary.",
    "§2 Regions & vocabulary · regions at 2× size, rescaled to circles · ~1K words per category",
    function (g) {
      TX(g, 40, 124, "From pixels to a bag of words", { "font-size": 20, "font-weight": 800, fill: C.ink });

      /* left: image with elliptical regions */
      var im = S("g", {}, g);
      S("rect", { x: 40, y: 160, width: 230, height: 190, rx: 8, fill: C.grey, opacity: 0.45 }, im);
      var ell = [
        { cx: 105, cy: 215, rx: 42, ry: 26, c: C.teal },
        { cx: 185, cy: 205, rx: 30, ry: 34, c: C.orange },
        { cx: 145, cy: 290, rx: 52, ry: 24, c: C.blue },
        { cx: 225, cy: 300, rx: 26, ry: 20, c: C.purple }
      ];
      var ellEls = ell.map(function (e) {
        return S("ellipse", { cx: e.cx, cy: e.cy, rx: e.rx, ry: e.ry, fill: "none", stroke: e.c, "stroke-width": 2.5, opacity: 0 }, im);
      });
      TX(im, 40, 378, "one image", { "font-size": 14, fill: C.dim });
      TX(im, 40, 400, "ellipses follow object shape —", { "font-size": 14, fill: C.dim });
      TX(im, 40, 420, "same part, same descriptor", { "font-size": 14, fill: C.dim });

      /* middle: arrow into words */
      var mid = S("g", {}, g);
      TX(mid, 300, 250, "→", { "font-size": 34, fill: C.dim });
      var words = ["wheel", "eye", "wing", "nose", "tail", "hub", "bump", "…"];
      var wEls = words.map(function (wd, i) {
        return chip(mid, 350, 150 + i * 38, 96, wd, i % 2 ? C.teal : C.blue, 15);
      });
      TX(mid, 350, 470, "visual words (k-means centroids)", { "font-size": 14, fill: C.dim });

      /* right: bag for an image */
      var bag = S("g", {}, g);
      S("rect", { x: 500, y: 150, width: 420, height: 200, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, bag);
      TX(bag, 520, 182, "image d = a bag:  counts n(wᵢ, d)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var hist = [
        { l: "wheel", v: 24, c: C.teal }, { l: "eye", v: 18, c: C.teal },
        { l: "wing", v: 3, c: C.blue }, { l: "handle", v: 11, c: C.orange },
        { l: "grass", v: 7, c: C.grey }
      ];
      var hEls = hist.map(function (h, i) {
        var y = 200 + i * 28;
        var r = S("rect", { x: 556, y: y, width: h.v * 5.5, height: 16, rx: 3, fill: h.c, opacity: 0.9 }, bag);
        var t = TX(bag, 548, y + 13, h.l, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
        return [r, t];
      });
      TX(bag, 712, 220, "≈300K regions pooled", { "font-size": 14, fill: C.dim });
      TX(bag, 712, 244, "from ⅓ of each category", { "font-size": 14, fill: C.dim });
      TX(bag, 712, 268, "→ ~1K per region type,", { "font-size": 14, fill: C.dim });
      TX(bag, 712, 292, "vocab = 2,237 words", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(bag, 520, 384, "Same input as text-LSA: documents of word counts.", { "font-size": 15, fill: C.sub });

      return { update: function (t) {
        for (var i = 0; i < ellEls.length; i++) ellEls[i].setAttribute("opacity", sub(t, 0.05 + 0.07 * i, 0.16 + 0.07 * i));
        for (var j = 0; j < wEls.length; j++) {
          var o = sub(t, 0.3 + 0.05 * j, 0.4 + 0.05 * j);
          wEls[j][0].setAttribute("opacity", o); wEls[j][1].setAttribute("opacity", o);
        }
        for (var k = 0; k < hEls.length; k++) {
          var o2 = sub(t, 0.62 + 0.06 * k, 0.74 + 0.06 * k);
          hEls[k][0].setAttribute("opacity", o2); hEls[k][1].setAttribute("opacity", o2);
        }
      } };
    });

  /* ================= Scene 2 — pLSA + EM ================= */
  step("Step 3: pLSA treats each image as a mixture of K topics; EM alternates posteriors (Eq. 3) and re-estimates both tables until the likelihood stops rising.",
    "Eqs. 1–3 · EM converges in 40–100 iterations · ~2.3 s per iteration (4K images, 7 topics, 2 GHz PC)",
    function (g) {
      TX(g, 40, 124, "One generative model for word co-occurrence", { "font-size": 20, "font-weight": 800, fill: C.ink });

      /* equations */
      TX(g, 40, 168, "P(wᵢ|dⱼ)  =  Σₖ P(zₖ|dⱼ) · P(wᵢ|zₖ)        (Eq. 1)", { "font-size": 17, fill: C.ink });
      TX(g, 40, 200, "L  =  Πᵢ Πⱼ P(wᵢ|dⱼ)^n(wᵢ,dⱼ)               (Eq. 2, maximize)", { "font-size": 17, fill: C.ink });
      TX(g, 40, 232, "P(zₖ|wᵢ,dⱼ) = P(wᵢ|zₖ)P(zₖ|dⱼ) / Σₗ P(wᵢ|zₗ)P(zₗ|dⱼ)   (Eq. 3, E-step)", { "font-size": 17, fill: C.ink });
      TX(g, 40, 264, "max-L  ⇔  min KL divergence to the empirical counts (Hofmann)", { "font-size": 15, fill: C.dim });

      /* plate diagram: d -> z -> w */
      var pl = S("g", {}, g);
      S("rect", { x: 620, y: 140, width: 290, height: 150, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, pl);
      TX(pl, 640, 168, "× J documents", { "font-size": 13, fill: C.dim });
      S("circle", { cx: 668, cy: 220, r: 16, fill: "none", stroke: C.ink, "stroke-width": 2 }, pl);
      TX(pl, 668, 226, "d", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      S("circle", { cx: 768, cy: 220, r: 16, fill: C.grey }, pl);
      TX(pl, 768, 226, "z", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      S("circle", { cx: 862, cy: 220, r: 16, fill: C.grey }, pl);
      TX(pl, 862, 226, "w", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 684, y1: 220, x2: 750, y2: 220, stroke: C.sub, "stroke-width": 2 }, pl);
      S("line", { x1: 784, y1: 220, x2: 844, y2: 220, stroke: C.sub, "stroke-width": 2 }, pl);
      TX(pl, 640, 268, "filled = observed · open = latent", { "font-size": 13, fill: C.dim });

      /* EM iteration counter */
      var em = S("g", {}, g);
      TX(em, 40, 330, "EM", { "font-size": 17, "font-weight": 800, fill: C.teal });
      S("line", { x1: 90, y1: 380, x2: 560, y2: 380, stroke: C.line, "stroke-width": 1.5 }, em);
      var lpath = S("path", { d: "M 90 372 C 160 300, 200 292, 300 290 L 560 290", fill: "none", stroke: C.teal, "stroke-width": 3, "stroke-dasharray": 600, "stroke-dashoffset": 600 }, em);
      var dot = S("circle", { cx: 90, cy: 372, r: 5, fill: C.teal }, em);
      var itTx = TX(em, 90, 410, "iteration 0", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(em, 380, 300, "log L rises, then plateaus", { "font-size": 14, fill: C.dim });
      TX(em, 90, 440, "random init · typically 40–100 iterations · one iteration ≈ 2.3 s", { "font-size": 15, fill: C.sub });

      return { update: function (t) {
        var p = sub(t, 0.2, 0.85);
        lpath.setAttribute("stroke-dashoffset", 600 * (1 - p));
        var x = lerp(90, 560, p), y = p < 0.5 ? lerp(372, 292, p * 2) : 290;
        dot.setAttribute("cx", x); dot.setAttribute("cy", y);
        itTx.textContent = "iteration " + Math.round(p * 62);
      } };
    });

  /* ================= Scene 3 — topics turn out to be objects ================= */
  step("Step 4: no one told the model any category — yet each topic's top words are object parts, and arg-max over P(z|d) recovers the class: 98% correct at K=4.",
    "Table 1, Fig. 3 · 4 Caltech categories (faces 435, moto 800, planes 800, cars 1155) · k-means baseline 72%",
    function (g) {
      TX(g, 40, 124, "Topics become categories — unsupervised", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var rows = [
        { topic: "topic 1", words: "eye patches", obj: "Faces", c: C.teal },
        { topic: "topic 2", words: "wheel patches", obj: "Motorbikes", c: C.orange },
        { topic: "topic 3", words: "airplane nose patches", obj: "Airplanes", c: C.blue },
        { topic: "topic 4", words: "car rear · licence plate", obj: "Cars rear", c: C.purple }
      ];
      var rowEls = rows.map(function (r, i) {
        var y = 160 + i * 62;
        var els = [];
        els.push(S("rect", { x: 40, y: y, width: 560, height: 48, rx: 8, fill: "none", stroke: r.c, "stroke-width": 1.5 }, g));
        els.push(TX(g, 56, y + 30, r.topic, { "font-size": 15, "font-weight": 700, fill: r.c }));
        els.push(TX(g, 150, y + 30, r.words, { "font-size": 15, fill: C.ink }));
        els.push(TX(g, 470, y + 30, "→  " + r.obj, { "font-size": 15, "font-weight": 700, fill: C.ink }));
        return els;
      });

      /* right: discovery score */
      var sc = S("g", {}, g);
      TX(sc, 640, 150, "K = 4 topics, 4 categories", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var base = 380, scale = 1.9;
      var bars = [
        { l: "k-means baseline", v: 72, c: C.grey },
        { l: "pLSA", v: 98, c: C.teal }
      ];
      var bEls = [];
      for (var i = 0; i < bars.length; i++) {
        var x = 660 + i * 130, h = bars[i].v * scale;
        bEls.push(S("rect", { x: x, y: base - h, width: 96, height: h, rx: 4, fill: bars[i].c, opacity: 0 }, sc));
        bEls.push(TX(sc, x + 48, base - h - 10, bars[i].v + "%", { "font-size": 17, "font-weight": 800, fill: bars[i].c, "text-anchor": "middle", opacity: 0 }));
        TX(sc, x + 48, base + 24, bars[i].l, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 640, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1.5 }, sc);
      var errTx = TX(sc, 640, 432, "misclassifications:  908 → 70  (Table 1)", { "font-size": 14, fill: C.sub, opacity: 0 });
      TX(sc, 640, 460, "only choice made by hand: K", { "font-size": 13, fill: C.dim });

      return { update: function (t) {
        for (var i = 0; i < rowEls.length; i++) {
          var o = sub(t, 0.08 + 0.1 * i, 0.2 + 0.1 * i);
          for (var j = 0; j < rowEls[i].length; j++) rowEls[i][j].setAttribute("opacity", o);
        }
        for (var k = 0; k < 4; k++) bEls[k].setAttribute("opacity", sub(t, 0.5 + 0.1 * k, 0.62 + 0.1 * k));
        errTx.setAttribute("opacity", sub(t, 0.85, 1));
      } };
    });
  /* ================= Scene 4 — the background confounder and its fix ================= */
  step("Step 5: shared backgrounds leak into object topics — pre-learn 3 topics on 400 disjoint background images, freeze them, and discovery jumps from 83% to 93%.",
    "Table 1–2 · fixed-bg diagonals: faces 94.02 · moto 83.62 · planes 95.25 · cars 98.10 · mean 92.8% (4 object topics), 238 errors",
    function (g) {
      TX(g, 40, 124, "Fix one failure mode: background words", { "font-size": 20, "font-weight": 800, fill: C.ink });

      /* left: the problem */
      var L = S("g", {}, g);
      TX(L, 40, 168, "Problem", { "font-size": 16, "font-weight": 700, fill: C.red });
      TX(L, 40, 196, "Face photos share an office background, so the", { "font-size": 14, fill: C.sub });
      TX(L, 40, 216, "face topic absorbs background words — and some", { "font-size": 14, fill: C.sub });
      TX(L, 40, 236, "background images get classified as faces.", { "font-size": 14, fill: C.sub });
      var leak = [
        { l: "K=5", v: 78 }, { l: "K=6", v: 76 }, { l: "K=7", v: 83 }
      ];
      for (var i = 0; i < leak.length; i++) {
        chip(L, 40 + i * 120, 260, 104, leak[i].l + ":  " + leak[i].v + "%", C.red, 15);
      }

      /* right: the fix */
      var R = S("g", {}, g);
      TX(R, 40, 340, "Fix", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(R, 40, 368, "Learn 3 topics on 400 disjoint background images,", { "font-size": 14, fill: C.sub });
      TX(R, 40, 388, "freeze them; re-run pLSA with 7 topics (4 learned +", { "font-size": 14, fill: C.sub });
      TX(R, 40, 408, "3 fixed) — foreground words must now explain objects.", { "font-size": 14, fill: C.sub });
      var fixChip = chip(R, 40, 428, 150, "K=7 fixed-bg:  93%", C.teal, 15);
      var errChip = chip(R, 210, 428, 150, "238 errors total", C.blue, 15);

      /* right column: diagonals */
      var D = S("g", {}, g);
      TX(D, 560, 168, "Fixed-bg confusion diagonal (Table 2)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var diag = [
        { l: "faces", v: 94.02, c: C.teal }, { l: "motorbikes", v: 83.62, c: C.orange },
        { l: "airplanes", v: 95.25, c: C.blue }, { l: "cars rear", v: 98.10, c: C.purple },
        { l: "bg I–III", v: 41.75, c: C.grey }
      ];
      var dEls = diag.map(function (dd, i) {
        var y = 190 + i * 46;
        var els = [];
        els.push(TX(D, 560, y + 20, dd.l, { "font-size": 14, fill: C.sub }));
        els.push(S("rect", { x: 680, y: y, width: (dd.v / 100) * 190, height: 24, rx: 4, fill: dd.c, opacity: 0.9 }, D));
        els.push(TX(D, 680 + (dd.v / 100) * 190 + 8, y + 18, dd.v.toFixed(2) + "%", { "font-size": 14, "font-weight": 700, fill: dd.c }));
        return els;
      });
      TX(D, 560, 430, "bg topics stay weak (41.75 / 23.00 / 28.75) —", { "font-size": 13, fill: C.dim });
      TX(D, 560, 450, "background images spread across them.", { "font-size": 13, fill: C.dim });

      return { update: function (t) {
        var o1 = sub(t, 0.05, 0.2); L.setAttribute("opacity", o1);
        for (var i = 0; i < dEls.length; i++) {
          var o = sub(t, 0.25 + 0.08 * i, 0.37 + 0.08 * i);
          for (var j = 0; j < dEls[i].length; j++) dEls[i][j].setAttribute("opacity", o);
        }
        var o2 = sub(t, 0.68, 0.82); R.setAttribute("opacity", o2);
        fixChip[0].setAttribute("opacity", sub(t, 0.8, 0.9)); fixChip[1].setAttribute("opacity", sub(t, 0.8, 0.9));
        errChip[0].setAttribute("opacity", sub(t, 0.86, 0.96)); errChip[1].setAttribute("opacity", sub(t, 0.86, 0.96));
      } };
    });

  /* ================= Scene 5 — fold-in: classify and segment a new image ================= */
  step("Step 6–7: for a test image, EM re-estimates only P(z|d_test); regions with posterior > 0.8 get painted — and doublets (co-occurring pairs) sharpen it from 0.49 to 0.61.",
    "§3 fold-in · §4 Expt. 5 · 218 MIT faces + 217 backgrounds · 165 of 693 regions pass 0.8 · score ρ = |GT∩R|/|GT∪R|",
    function (g) {
      TX(g, 40, 124, "One model, two jobs: classify and segment", { "font-size": 20, "font-weight": 800, fill: C.ink });

      /* left: fold-in */
      var L = S("g", {}, g);
      TX(L, 40, 164, "Fold-in (new image)", { "font-size": 16, "font-weight": 700, fill: C.blue });
      TX(L, 40, 190, "P(w|z) frozen — estimate only P(zₖ|d_test)", { "font-size": 14, fill: C.sub });
      TX(L, 40, 212, "P(zₖ|w,d) = Eq. 3 per region; paint if > 0.8", { "font-size": 14, fill: C.sub });
      var mix = [
        { l: "faces", v: 0.72, c: C.teal }, { l: "bg I", v: 0.14, c: C.blue }, { l: "bg II", v: 0.09, c: C.purple }, { l: "moto", v: 0.05, c: C.grey }
      ];
      var mEls = mix.map(function (m, i) {
        var y = 236 + i * 40;
        var els = [];
        els.push(TX(L, 40, y + 16, m.l, { "font-size": 14, fill: C.sub }));
        els.push(S("rect", { x: 110, y: y, width: m.v * 260, height: 20, rx: 4, fill: m.c, opacity: 0.9 }, L));
        els.push(TX(L, 118 + m.v * 260, y + 15, m.v.toFixed(2), { "font-size": 13, "font-weight": 700, fill: m.c }));
        return els;
      });

      /* middle: face image with painted regions */
      var M = S("g", {}, g);
      S("rect", { x: 400, y: 160, width: 220, height: 180, rx: 8, fill: C.grey, opacity: 0.45 }, M);
      var regs = [
        { cx: 470, cy: 210, rx: 34, ry: 22 }, { cx: 545, cy: 205, rx: 30, ry: 24 },
        { cx: 505, cy: 265, rx: 46, ry: 26 }, { cx: 445, cy: 290, rx: 26, ry: 18 },
        { cx: 580, cy: 290, rx: 24, ry: 20 }
      ];
      var bgr = [
        { cx: 420, cy: 175, rx: 20, ry: 14 }, { cx: 600, cy: 180, rx: 18, ry: 12 },
        { cx: 415, cy: 320, rx: 16, ry: 12 }, { cx: 555, cy: 330, rx: 18, ry: 10 }
      ];
      var rEls = regs.map(function (r) {
        return S("ellipse", { cx: r.cx, cy: r.cy, rx: r.rx, ry: r.ry, fill: C.teal, opacity: 0, stroke: C.teal, "stroke-width": 1.5 }, M);
      });
      var bEls = bgr.map(function (r) {
        return S("ellipse", { cx: r.cx, cy: r.cy, rx: r.rx, ry: r.ry, fill: C.blue, opacity: 0, stroke: C.blue, "stroke-width": 1.5 }, M);
      });
      TX(M, 400, 366, "teal: face topic · blue: background", { "font-size": 13, fill: C.dim });
      TX(M, 400, 388, "165 / 693 regions pass 0.8 (Fig. 6)", { "font-size": 13, fill: C.dim });

      /* right: doublets */
      var R = S("g", {}, g);
      TX(R, 680, 164, "Doublets", { "font-size": 16, "font-weight": 700, fill: C.orange });
      S("ellipse", { cx: 730, cy: 220, rx: 40, ry: 26, fill: "none", stroke: C.ink, "stroke-width": 2.5 }, R);
      S("ellipse", { cx: 820, cy: 235, rx: 34, ry: 22, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, R);
      S("ellipse", { cx: 700, cy: 300, rx: 30, ry: 20, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, R);
      S("line", { x1: 762, y1: 232, x2: 790, y2: 236, stroke: C.orange, "stroke-width": 2 }, R);
      S("line", { x1: 736, y1: 244, x2: 712, y2: 284, stroke: C.orange, "stroke-width": 2 }, R);
      TX(R, 680, 348, "5-NN pairs; drop overlaps and", { "font-size": 13, fill: C.sub });
      TX(R, 680, 368, "size mismatches (Fig. 2); relearn", { "font-size": 13, fill: C.sub });
      TX(R, 680, 388, "from top face words (Expt. 5)", { "font-size": 13, fill: C.sub });
      var rho1 = TX(R, 680, 434, "ρ  0.49  →  0.61", { "font-size": 20, "font-weight": 800, fill: C.orange });
      TX(R, 680, 460, "single regions → doublets", { "font-size": 13, fill: C.dim });

      return { update: function (t) {
        for (var i = 0; i < mEls.length; i++) {
          var o = sub(t, 0.08 + 0.07 * i, 0.2 + 0.07 * i);
          for (var j = 0; j < mEls[i].length; j++) mEls[i][j].setAttribute("opacity", o);
        }
        for (var k = 0; k < rEls.length; k++) rEls[k].setAttribute("opacity", 0.35 * sub(t, 0.35 + 0.06 * k, 0.47 + 0.06 * k));
        for (var m = 0; m < bEls.length; m++) bEls[m].setAttribute("opacity", 0.35 * sub(t, 0.5 + 0.06 * m, 0.62 + 0.06 * m));
        R.setAttribute("opacity", sub(t, 0.62, 0.78));
        rho1.setAttribute("opacity", sub(t, 0.82, 0.95));
      } };
    });

  /* ================= Scene 6 — headline results ================= */
  step("Headline: discovery that rivals supervision — 98% at K=4, airplanes EER 3.4 vs 7.0 supervised — and topics that read like object names on the MIT grid.",
    "Tables 1 & 4 · Fig. 8: buildings 17/20, trees 17/20, computers 15/20 · Helmholtz Prize 2017",
    function (g) {
      TX(g, 40, 124, "Unsupervised, and it works", { "font-size": 20, "font-weight": 800, fill: C.ink });

      /* left: discovery bars (Table 1) */
      var base = 400, scale = 2.6;
      var bars = [
        { l: "k-means", v: 72, c: C.grey },
        { l: "K=5", v: 78, c: C.grey },
        { l: "K=7", v: 83, c: C.grey },
        { l: "K=7 fx-bg", v: 93, c: C.blue },
        { l: "K=4", v: 98, c: C.teal }
      ];
      S("line", { x1: 60, y1: base, x2: 560, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 60, 150, "Discovery accuracy — Table 1", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var bEls = [];
      for (var i = 0; i < bars.length; i++) {
        var x = 76 + i * 98, bw = 66, h = bars[i].v * scale;
        var inside = (i === bars.length - 1);
        bEls.push([
          S("rect", { x: x, y: base - h, width: bw, height: h, rx: 4, fill: bars[i].c, opacity: 0.9 }, g),
          TX(g, x + bw / 2, inside ? base - h + 30 : base - h - 10, bars[i].v + "%",
            { "font-size": 16, "font-weight": 800, fill: inside ? "#04231c" : bars[i].c, "text-anchor": "middle" })
        ]);
        TX(g, x + bw / 2, base + 24, bars[i].l, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 60, 462, "fx-bg = 3 frozen background topics · 93% mean diagonal", { "font-size": 13, fill: C.dim });

      /* right: EER + grid facts */
      var R = S("g", {}, g);
      TX(R, 620, 176, "EER vs Fergus et al. (Table 4)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var eer = [
        { l: "faces", a: "5.3 / 3.3", b: "3.6" },
        { l: "motorbikes", a: "15.4 / 8.0", b: "6.7" },
        { l: "airplanes", a: "3.4 / 1.6", b: "7.0" }
      ];
      TX(R, 620, 204, "category      pLSA (a)/(b)     Fergus", { "font-size": 13, fill: C.dim });
      var eEls = eer.map(function (e, i) {
        var y = 226 + i * 30;
        return TX(R, 620, y, e.l.padEnd(12) + e.a.padEnd(15) + e.b, { "font-size": 14, fill: i === 2 ? C.teal : C.ink });
      });
      TX(R, 620, 330, "airplanes: better than the fully supervised model —", { "font-size": 14, fill: C.sub });
      TX(R, 620, 350, "with no image labels, not ~2000 images.", { "font-size": 14, fill: C.sub });
      TX(R, 620, 392, "MIT grid (Fig. 8, 2,873 images): topics read like", { "font-size": 14, fill: C.sub });
      TX(R, 620, 412, "object names — buildings 17/20, trees 17/20,", { "font-size": 14, fill: C.ink });
      TX(R, 620, 432, "computers 15/20, bookshelves 17/20 of top-20.", { "font-size": 14, fill: C.ink });

      return { update: function (t) {
        for (var i = 0; i < bEls.length; i++) {
          var o = sub(t, 0.08 + 0.09 * i, 0.2 + 0.09 * i);
          bEls[i][0].setAttribute("opacity", o); bEls[i][1].setAttribute("opacity", o);
        }
        R.setAttribute("opacity", sub(t, 0.55, 0.75));
        for (var k = 0; k < eEls.length; k++) eEls[k].setAttribute("opacity", sub(t, 0.62 + 0.07 * k, 0.74 + 0.07 * k));
      } };
    });

  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Discovering objects in images — pLSA", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Sivic et al. — ICCV 2005 · Helmholtz Prize 2017 · topics become object classes and segment them too", { "font-size": 17, fill: C.sub });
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
