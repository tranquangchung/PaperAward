/* DCGAN (arXiv 1511.06434, ICLR 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dcgan-iclr2016.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ============ scene 1 — the five rules ============ */
  step("Five architectural rules — the loss itself is untouched from Goodfellow et al. (2014).",
    "Strided convs, batchnorm (except the two ends), no FC hidden layers, ReLU/tanh, LeakyReLU",
    function (g) {
      TX(g, 60, 122, "Architecture guidelines for stable Deep Convolutional GANs", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var rules = [
        { r: "Replace pooling with strided convs (D) and fractionally-strided convs (G)", n: "each network learns its own spatial downsampling / upsampling" },
        { r: "Use batchnorm in both the generator and the discriminator", n: "except on G's output layer and D's input layer — applying it there causes sample oscillation" },
        { r: "Remove fully-connected hidden layers", n: "the highest conv features connect directly to G's input and D's output" },
        { r: "Generator: ReLU everywhere, tanh on the output", n: "the bounded activation covers the training color space faster" },
        { r: "Discriminator: LeakyReLU everywhere (leak slope 0.2)", n: "replaces the original GAN's maxout; works well at higher resolution" }
      ];
      var rows = [];
      rules.forEach(function (ru, i) {
        var y = 148 + i * 48;
        var rg = S("g", {}, g);
        rows.push(rg);
        S("circle", { cx: 74, cy: y - 5, r: 15, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6 }, rg);
        TX(rg, 74, y, String(i + 1), { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
        TX(rg, 102, y, ru.r, { "font-size": 16, fill: C.ink, "font-weight": 700 });
        TX(rg, 102, y + 20, ru.n, { "font-size": 13, fill: C.dim });
      });
      TX(g, 480, 398, "Same minimax game:   min(G) max(D)  E[log D(x)] + E[log(1 − D(G(z)))]", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "architecture rules" },
        { x: 480, c: C.blue, label: "max resolution" },
        { x: 720, c: C.orange, label: "LeakyReLU slope" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          rows.forEach(function (n, i) { n.setAttribute("opacity", clamp(e * 6 - i, 0, 1)); });
          ctr.set(["5", "64×64", "0.2"]);
        }
      };
    });

  /* ============ scene 2 — the generator pipeline ============ */
  step("Generator: 100-dim uniform noise grows into a 64×64 image through four fractionally-strided convs.",
    "No fully-connected hidden layers, no pooling — ReLU + batchnorm everywhere except the tanh output",
    function (g) {
      TX(g, 60, 122, "DCGAN generator (Figure 1)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var zc = S("g", {}, g);
      S("rect", { x: 66, y: 170, width: 22, height: 130, rx: 4, fill: "#141b23", stroke: C.violet, "stroke-width": 1.6 }, zc);
      TX(zc, 77, 322, "z ~ uniform", { "font-size": 13, fill: C.violet, "text-anchor": "middle" });
      TX(zc, 77, 340, "100-dim", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 96, 235, 118, 235, C.violet);
      box(g, 122, 206, 158, 58, C.violet, "project + reshape 4D", 12);
      arrow(g, 284, 235, 304, 235, C.blue);
      var sizes = [34, 52, 74, 100], sqs = [], i;
      for (i = 0; i < 4; i++) {
        var s = sizes[i], x = 308 + i * 124;
        sqs.push(S("rect", { x: x + (108 - s) / 2, y: 235 - s / 2, width: s, height: s, rx: 4, fill: "#141b23", stroke: C.blue, "stroke-width": 1.6 }, g));
        TX(g, x + 54, 336, "frac-strided conv " + (i + 1), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        if (i < 3) arrow(g, x + 110, 235, x + 122, 235, C.blue);
      }
      arrow(g, 308 + 3 * 124 + 104, 235, 796, 235, C.teal);
      var out = S("rect", { x: 800, y: 191, width: 88, height: 88, rx: 4, fill: "#10231d", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 844, 300, "tanh → 64×64 image", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 60, 372, "ReLU + batchnorm between every pair (batchnorm skipped on the output layer)", { "font-size": 14, fill: C.sub });
      TX(g, 60, 398, "Discriminator mirrors it: strided convs downsample, LeakyReLU(0.2), last conv flattened → single sigmoid", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.violet, label: "noise dimensions" },
        { x: 480, c: C.blue, label: "frac-strided convs" },
        { x: 720, c: C.teal, label: "output image" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          zc.setAttribute("opacity", clamp(e * 8, 0, 1));
          sqs.forEach(function (n, i) { n.setAttribute("opacity", clamp(e * 5 - i - 1, 0, 1)); });
          out.setAttribute("opacity", clamp(e * 5 - 4, 0, 1));
          ctr.set(["100", "4", "64×64"]);
        }
      };
    });

  /* ============ scene 3 — the game and the optimizer ============ */
  step("D tries to spot the fake; G tries to fool it. Adam at lr 0.0002 and β₁ = 0.5 keeps the tug-of-war stable.",
    "Batch 128, weights ~ N(0, 0.02²), images scaled to the tanh range [-1, 1], nothing else",
    function (g) {
      TX(g, 60, 122, "One adversarial step", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      box(g, 70, 150, 130, 44, C.teal, "real image x", 14);
      box(g, 70, 240, 130, 44, C.red, "G(z) — fake", 14);
      var dots = [], i;
      for (i = 0; i < 16; i++) {
        dots.push(S("circle", { cx: 84 + (i * 41) % 104, cy: 252 + (i * 29) % 24, r: 2, fill: C.red }, g));
      }
      arrow(g, 200, 172, 268, 202, C.teal);
      arrow(g, 200, 262, 268, 228, C.red);
      box(g, 270, 190, 120, 50, C.orange, "D (conv stack)", 13);
      arrow(g, 390, 215, 440, 215, C.orange);
      TX(g, 490, 152, "P(real | G(z))", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 472, y: 162, width: 36, height: 130, rx: 6, fill: "#141b23", stroke: C.line, "stroke-width": 1.6 }, g);
      var mfill = S("rect", { x: 476, y: 288, width: 28, height: 0, rx: 4, fill: C.teal }, g);
      var scoreTx = TX(g, 490, 318, "", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 490, 344, "fake gets harder to spot", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var hp = [
        ["optimizer", "Adam"],
        ["learning rate", "0.0002   (0.001 too high)"],
        ["beta1", "0.5   (0.9 oscillates)"],
        ["batch size", "128"],
        ["weight init", "Normal(0, 0.02²)"],
        ["image range", "[-1, 1] via tanh"]
      ];
      TX(g, 600, 152, "Training recipe (Section 4)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      S("line", { x1: 570, y1: 110, x2: 570, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      hp.forEach(function (row, i2) {
        var y = 186 + i2 * 34;
        TX(g, 596, y, row[0], { "font-size": 14, fill: C.dim });
        TX(g, 910, y, row[1], { "font-size": 14, fill: C.ink, "text-anchor": "end", "font-weight": 700 });
      });
      TX(g, 270, 396, "D maximizes  log D(x) + log(1 − D(G(z)))      G minimizes the same value", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 240, c: C.orange, label: "learning rate" },
        { x: 480, c: C.blue, label: "beta1" },
        { x: 720, c: C.teal, label: "batch size" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var p = lerp(0.08, 0.5, e);
          dots.forEach(function (n) { n.setAttribute("opacity", 1 - e); });
          mfill.setAttribute("height", p * 122);
          mfill.setAttribute("y", 288 - p * 122);
          scoreTx.textContent = p.toFixed(2);
          ctr.set(["0.0002", "0.5", "128"]);
        }
      };
    });

  /* ============ scene 4 — Z is linear (Figures 7-8) ============ */
  step("Average the latents of exemplars, then add and subtract the means: concepts become steerable directions.",
    "A 'turn' vector from four left-looking vs four right-looking faces reliably rotates generated pose (Figure 8)",
    function (g) {
      function face(parent, cx, cy, color) {
        var fg = S("g", {}, parent);
        S("circle", { cx: cx, cy: cy, r: 16, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, fg);
        var nose = S("line", { x1: cx, y1: cy, x2: cx, y2: cy, stroke: color, "stroke-width": 2.6 }, fg);
        return { nose: nose, cx: cx, cy: cy };
      }
      function setAngle(f, ang) {
        f.nose.setAttribute("x2", f.cx + 12 * Math.cos(ang));
        f.nose.setAttribute("y2", f.cy + 12 * Math.sin(ang));
      }
      var i, lf = [], rf = [];
      var leftG = S("g", {}, g), rightG = S("g", {}, g);
      for (i = 0; i < 4; i++) {
        lf.push(face(leftG, 92 + (i % 2) * 52, 152 + Math.floor(i / 2) * 52, C.blue));
        rf.push(face(rightG, 764 + (i % 2) * 52, 152 + Math.floor(i / 2) * 52, C.red));
      }
      lf.forEach(function (f) { setAngle(f, Math.PI); });
      rf.forEach(function (f) { setAngle(f, 0); });
      TX(leftG, 118, 242, "4 samples facing left", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(rightG, 790, 242, "4 samples facing right", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 118, 250, 118, 263, C.violet);
      arrow(g, 790, 250, 790, 263, C.violet);
      var mL = S("g", {}, g), mR = S("g", {}, g);
      S("circle", { cx: 118, cy: 292, r: 25, fill: "#141b23", stroke: C.violet, "stroke-width": 2 }, mL);
      S("circle", { cx: 790, cy: 292, r: 25, fill: "#141b23", stroke: C.violet, "stroke-width": 2 }, mR);
      TX(mL, 118, 297, "mean L", { "font-size": 11, fill: C.violet, "text-anchor": "middle", "font-weight": 700 });
      TX(mR, 790, 297, "mean R", { "font-size": 11, fill: C.violet, "text-anchor": "middle", "font-weight": 700 });
      var vecG = S("g", {}, g);
      arrow(vecG, 150, 292, 756, 292, C.orange);
      TX(vecG, 454, 278, "turn vector  =  mean R − mean L", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 454, 340, "Add α·(turn) to any face's latent — the pose rotates reliably", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var res = [];
      for (i = 0; i < 4; i++) res.push(face(g, 330 + i * 84, 376, C.teal));
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "exemplars averaged" },
        { x: 480, c: C.orange, label: "concept direction" },
        { x: 720, c: C.violet, label: "noise scale to interpolate" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          mL.setAttribute("opacity", clamp(e * 3 - 0.5, 0, 1));
          mR.setAttribute("opacity", clamp(e * 3 - 0.5, 0, 1));
          vecG.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1));
          res.forEach(function (f, i2) {
            var prog = clamp(e * 1.4 - i2 * 0.12, 0, 1);
            setAngle(f, Math.PI - prog * Math.PI);
          });
          ctr.set(["4 + 4", "1", "±0.25"]);
        }
      };
    });

  /* ============ scene 5 — headline results ============ */
  step("Frozen DCGAN features beat every K-means pipeline on CIFAR-10 — and set SVHN state of the art with 1000 labels.",
    "Tables 1-2: linear L2-SVM probes on 28672-dim discriminator features; the DCGAN was trained on ImageNet-1k, never on these datasets",
    function (g) {
      function panel(x, title, rows, x0, wMax, lo, hi, fmt) {
        TX(g, x, 122, title, { "font-size": 17, fill: C.ink, "font-weight": 800 });
        var bars = [], vals = [];
        rows.forEach(function (row, i) {
          TX(g, x, 152 + i * 44 + 16, row[0], { "font-size": 13, fill: row[2] || C.sub });
          bars.push(S("rect", { x: x0, y: 152 + i * 44, width: 0, height: 24, rx: 4, fill: row[2] || C.dim, opacity: 0.85 }, g));
          vals.push(TX(g, x0 + wMax + 10, 152 + i * 44 + 17, fmt(row[1]) + (row[3] || ""), { "font-size": 14, fill: C.ink, "font-weight": 700, opacity: 0 }));
        });
        return { bars: bars, vals: vals, rows: rows, x0: x0, wMax: wMax, lo: lo, hi: hi };
      }
      var cif = panel(60, "CIFAR-10 accuracy (%)", [
        ["1 Layer K-means", 80.6, C.dim],
        ["3 Layer K-means RF", 82.0, C.dim],
        ["View Invariant K-means", 81.9, C.dim],
        ["Exemplar CNN", 84.3, C.dim],
        ["★ DCGAN + L2-SVM", 82.8, C.teal]
      ], 252, 170, 78, 85, function (v) { return v.toFixed(1); });
      var svh = panel(508, "SVHN test error (%) — 1000 labels", [
        ["SWWAE w/o dropout", 27.83, C.dim],
        ["SWWAE w/ dropout", 23.56, C.dim],
        ["★ DCGAN + L2-SVM", 22.48, C.teal],
        ["Supervised CNN, same arch", 28.87, C.dim]
      ], 700, 190, 20, 30, function (v) { return v.toFixed(2); });
      TX(g, 60, 372, "L2-SVM on 28672-d features · trained on ImageNet-1k", { "font-size": 13, fill: C.dim });
      TX(g, 508, 330, "lower is better · KNN / TSVM (66.55+) omitted", { "font-size": 13, fill: C.dim });
      TX(g, 508, 356, "same architecture, supervised: the gap is adversarial training", { "font-size": 13, fill: C.dim });
      S("line", { x1: 488, y1: 110, x2: 488, y2: 372, stroke: C.line, "stroke-width": 1 }, g);
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "CIFAR-10 accuracy" },
        { x: 480, c: C.teal, label: "SVHN error · 1000 labels" },
        { x: 720, c: C.orange, label: "supervised CNN control" }
      ]);
      function grow(p, t) {
        p.bars.forEach(function (b, i) {
          var frac = clamp(ease(t) * 1.6 - i * 0.12, 0, 1);
          var w = p.wMax * (p.rows[i][1] - p.lo) / (p.hi - p.lo) * frac;
          b.setAttribute("width", w);
          p.vals[i].setAttribute("opacity", clamp(frac * 1.4 - 0.4, 0, 1));
          p.vals[i].setAttribute("x", p.x0 + w + 10);
        });
      }
      return {
        update: function (tt) {
          grow(cif, tt);
          grow(svh, tt);
          ctr.set(["82.8%", "22.48%", "28.87%"]);
        }
      };
    });  /* ============ mount ============ */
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
    TX(svg, 40, 54, "DCGAN: 5 rules that make GANs train", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Five architecture rules make deep convolutional GANs train stably on 64x64 images.",
      { "font-size": 17, fill: C.sub });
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