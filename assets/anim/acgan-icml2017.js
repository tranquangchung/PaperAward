/* AC-GAN: Auxiliary Classifier GANs (ICML 2017)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/acgan-icml2017.js"></script>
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
  function fmt(v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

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

  /* arrow with a small head, returned as an opacity-0 group */
  function mkArrow(g, x0, y0, x1, y1, col) {
    var ag = S("g", { opacity: 0 }, g);
    S("line", { x1: x0, y1: y0, x2: x1, y2: y1, stroke: col, "stroke-width": 1.6 }, ag);
    var ang = Math.atan2(y1 - y0, x1 - x0);
    var bx = x1 - 9 * Math.cos(ang), by = y1 - 9 * Math.sin(ang);
    var px = -Math.sin(ang), py = Math.cos(ang);
    S("polygon", {
      points: x1 + "," + y1 + " " + (bx + 5.5 * px) + "," + (by + 5.5 * py) + " " + (bx - 5.5 * px) + "," + (by - 5.5 * py),
      fill: col
    }, ag);
    return ag;
  }

  /* ============ scene 1 — the vanilla GAN game ============ */
  step("The vanilla GAN pits a generator against a discriminator: paint from noise, get judged real or fake. On ImageNet this game collapsed — no useful gradients, no samples.",
    "vanilla GAN game (Eq. 1) · on ImageNet the paper could not train it to converge reliably, even for one class",
    function (g) {
      var z = S("g", { opacity: 0 }, g);
      S("circle", { cx: 150, cy: 180, r: 24, fill: "#131a22", stroke: C.blue, "stroke-width": 2 }, z);
      TX(z, 150, 187, "z", { "font-size": 21, "font-weight": 800, "text-anchor": "middle", fill: C.blue });
      TX(z, 150, 224, "noise", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var gb = S("g", { opacity: 0 }, g);
      S("rect", { x: 260, y: 140, width: 160, height: 80, rx: 12, fill: "#12231d", stroke: C.teal, "stroke-width": 2 }, gb);
      TX(gb, 340, 176, "G", { "font-size": 26, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(gb, 340, 200, "deconv generator", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var aZ = mkArrow(g, 176, 176, 256, 182, C.sub);
      var xf = S("g", { opacity: 0 }, g);
      S("rect", { x: 480, y: 140, width: 110, height: 64, rx: 8, fill: "#131a22", stroke: C.line }, xf);
      TX(xf, 535, 168, "X_fake", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      TX(xf, 535, 188, "painted image", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var aG = mkArrow(g, 422, 176, 476, 172, C.teal);
      var xr = S("g", { opacity: 0 }, g);
      S("rect", { x: 480, y: 250, width: 110, height: 64, rx: 8, fill: "#131a22", stroke: C.line }, xr);
      TX(xr, 535, 278, "X_real", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      TX(xr, 535, 298, "real photo", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var db = S("g", { opacity: 0 }, g);
      S("rect", { x: 660, y: 170, width: 120, height: 90, rx: 12, fill: "#231318", stroke: C.red, "stroke-width": 2 }, db);
      TX(db, 720, 210, "D", { "font-size": 26, "font-weight": 800, "text-anchor": "middle", fill: C.red });
      TX(db, 720, 234, "CNN judge", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var aF = mkArrow(g, 592, 170, 656, 192, C.sub);
      var aR = mkArrow(g, 592, 278, 656, 240, C.sub);
      var panel = S("g", { opacity: 0 }, g);
      S("rect", { x: 800, y: 140, width: 130, height: 170, rx: 10, fill: "#131a22", stroke: C.line }, panel);
      TX(panel, 865, 168, "P(S|X)", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      TX(panel, 815, 196, "real photo", { "font-size": 13, fill: C.teal });
      var bR = S("rect", { x: 815, y: 202, width: 0, height: 12, rx: 3, fill: C.teal }, panel);
      TX(panel, 815, 244, "generated", { "font-size": 13, fill: C.red });
      var bF = S("rect", { x: 815, y: 250, width: 0, height: 12, rx: 3, fill: C.red }, panel);
      TX(panel, 865, 292, "D names the source", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var aD = mkArrow(g, 782, 212, 796, 212, C.sub);
      var note = TX(g, 480, 400, "a minimax game — but on 1000-class ImageNet the paper could not train it to converge reliably, even for one class", { "font-size": 15, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var k, e;
          z.setAttribute("opacity", ease(clamp(t * 2.4, 0, 1)));
          e = ease(clamp((t - 0.12) * 2.2, 0, 1));
          gb.setAttribute("opacity", e);
          aZ.setAttribute("opacity", e);
          xf.setAttribute("opacity", ease(clamp((t - 0.28) * 2.4, 0, 1)));
          aG.setAttribute("opacity", ease(clamp((t - 0.28) * 2.4, 0, 1)));
          xr.setAttribute("opacity", ease(clamp((t - 0.42) * 2.4, 0, 1)));
          e = ease(clamp((t - 0.5) * 2.2, 0, 1));
          db.setAttribute("opacity", e);
          aF.setAttribute("opacity", e);
          aR.setAttribute("opacity", e);
          e = ease(clamp((t - 0.62) * 2.4, 0, 1));
          panel.setAttribute("opacity", e);
          aD.setAttribute("opacity", e);
          var be = ease(clamp((t - 0.72) * 3.6, 0, 1));
          bR.setAttribute("width", (be * 96).toFixed(1));
          bF.setAttribute("width", (be * 14).toFixed(1));
          note.setAttribute("opacity", ease(clamp((t - 0.85) * 7, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — two heads: P(S|X) and P(C|X) ============ */
  step("AC-GAN adds a class label c to the generator's input and a second head to the discriminator: the same network that judges real-or-fake must also name the class.",
    "generator gets (c, z) · discriminator outputs both P(S|X) and P(C|X)",
    function (g) {
      var cg = S("g", { opacity: 0 }, g);
      S("rect", { x: 70, y: 140, width: 140, height: 40, rx: 8, fill: "#12231d", stroke: C.teal }, cg);
      TX(cg, 140, 166, "c = zebra", { "font-size": 16, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      var z = S("g", { opacity: 0 }, g);
      S("circle", { cx: 120, cy: 250, r: 24, fill: "#131a22", stroke: C.blue, "stroke-width": 2 }, z);
      TX(z, 120, 257, "z", { "font-size": 21, "font-weight": 800, "text-anchor": "middle", fill: C.blue });
      TX(z, 120, 294, "noise", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var gb = S("g", { opacity: 0 }, g);
      S("rect", { x: 300, y: 160, width: 150, height: 80, rx: 12, fill: "#12231d", stroke: C.teal, "stroke-width": 2 }, gb);
      TX(gb, 375, 196, "G(c, z)", { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(gb, 375, 220, "generator", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var aC = mkArrow(g, 212, 162, 296, 180, C.teal);
      var aZ = mkArrow(g, 146, 240, 296, 216, C.blue);
      var xf = S("g", { opacity: 0 }, g);
      S("rect", { x: 510, y: 130, width: 100, height: 56, rx: 8, fill: "#131a22", stroke: C.line }, xf);
      TX(xf, 560, 154, "X_fake", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
      TX(xf, 560, 172, "zebra, drawn", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var aG = mkArrow(g, 452, 180, 506, 158, C.teal);
      var xr = S("g", { opacity: 0 }, g);
      S("rect", { x: 510, y: 240, width: 100, height: 56, rx: 8, fill: "#131a22", stroke: C.line }, xr);
      TX(xr, 560, 264, "X_real", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
      TX(xr, 560, 282, "zebra photo", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var db = S("g", { opacity: 0 }, g);
      S("rect", { x: 660, y: 160, width: 110, height: 100, rx: 12, fill: "#231318", stroke: C.red, "stroke-width": 2 }, db);
      TX(db, 715, 204, "D", { "font-size": 26, "font-weight": 800, "text-anchor": "middle", fill: C.red });
      TX(db, 715, 228, "CNN + Leaky ReLU", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      var aF = mkArrow(g, 612, 158, 656, 184, C.sub);
      var aR = mkArrow(g, 612, 266, 656, 240, C.sub);
      var h1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 810, y: 130, width: 120, height: 60, rx: 9, fill: "#131a22", stroke: C.line }, h1);
      TX(h1, 870, 152, "P(S|X)", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      var b1 = S("rect", { x: 822, y: 162, width: 0, height: 12, rx: 3, fill: C.orange }, h1);
      TX(h1, 870, 204, "real or fake?", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var h2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 810, y: 240, width: 120, height: 60, rx: 9, fill: "#131a22", stroke: C.line }, h2);
      TX(h2, 870, 262, "P(C|X)", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      var b2 = S("rect", { x: 822, y: 272, width: 0, height: 12, rx: 3, fill: C.teal }, h2);
      TX(h2, 870, 314, "which class?", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var a1 = mkArrow(g, 772, 186, 806, 160, C.sub);
      var a2 = mkArrow(g, 772, 238, 806, 266, C.sub);
      var note = TX(g, 480, 400, "the discriminator becomes an auxiliary classifier — it must understand the class it judges", { "font-size": 15, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e;
          cg.setAttribute("opacity", ease(clamp(t * 2.4, 0, 1)));
          z.setAttribute("opacity", ease(clamp(t * 2.4, 0, 1)));
          e = ease(clamp((t - 0.12) * 2.2, 0, 1));
          gb.setAttribute("opacity", e);
          aC.setAttribute("opacity", e);
          aZ.setAttribute("opacity", e);
          xf.setAttribute("opacity", ease(clamp((t - 0.26) * 2.4, 0, 1)));
          aG.setAttribute("opacity", ease(clamp((t - 0.26) * 2.4, 0, 1)));
          xr.setAttribute("opacity", ease(clamp((t - 0.4) * 2.4, 0, 1)));
          e = ease(clamp((t - 0.48) * 2.2, 0, 1));
          db.setAttribute("opacity", e);
          aF.setAttribute("opacity", e);
          aR.setAttribute("opacity", e);
          e = ease(clamp((t - 0.6) * 2.4, 0, 1));
          h1.setAttribute("opacity", e);
          a1.setAttribute("opacity", e);
          e = ease(clamp((t - 0.68) * 2.6, 0, 1));
          h2.setAttribute("opacity", e);
          a2.setAttribute("opacity", e);
          var be = ease(clamp((t - 0.76) * 4.2, 0, 1));
          b1.setAttribute("width", (be * 92).toFixed(1));
          b2.setAttribute("width", (be * 84).toFixed(1));
          note.setAttribute("opacity", ease(clamp((t - 0.85) * 7, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — two losses, one game ============ */
  step("The objective splits: the discriminator maximizes both losses, the generator maximizes class loss minus source loss — it only wins by painting class-faithful images that still fool it.",
    "D maximizes LS + LC · G maximizes LC − LS · z drifts free of class labels",
    function (g) {
      var lp = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 120, width: 400, height: 190, rx: 12, fill: "#131a22", stroke: C.red }, lp);
      TX(lp, 84, 158, "D maximizes LS + LC", { "font-size": 21, "font-weight": 800, fill: C.red });
      TX(lp, 84, 196, "· real image  → call it real", { "font-size": 15, fill: C.sub });
      TX(lp, 84, 226, "· fake image  → call it fake", { "font-size": 15, fill: C.sub });
      TX(lp, 84, 256, "· either image  → name its class", { "font-size": 15, fill: C.sub });
      TX(lp, 84, 292, "two correct answers per image, two rewards", { "font-size": 13, fill: C.dim });
      var rp = S("g", { opacity: 0 }, g);
      S("rect", { x: 500, y: 120, width: 400, height: 190, rx: 12, fill: "#131a22", stroke: C.orange }, rp);
      TX(rp, 524, 158, "G maximizes LC − LS", { "font-size": 21, "font-weight": 800, fill: C.orange });
      TX(rp, 524, 196, "· right class named  → +LC reward", { "font-size": 15, fill: C.sub });
      TX(rp, 524, 226, "· spotted as fake  → −LS penalty", { "font-size": 15, fill: C.sub });
      TX(rp, 524, 256, "· win = faithful AND convincing", { "font-size": 15, fill: C.sub });
      TX(rp, 524, 292, "the class head makes faking pay off", { "font-size": 13, fill: C.dim });
      var st = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 340, width: 840, height: 64, rx: 10, fill: "#1a1426", stroke: C.violet }, st);
      TX(st, 480, 366, "side effect: the classifier head absorbs the class signal,", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      TX(st, 480, 388, "so z stays independent of c — the disentangling that buys within-class diversity", { "font-size": 15, "text-anchor": "middle", fill: C.violet });
      return {
        update: function (t) {
          lp.setAttribute("opacity", ease(clamp(t * 2.4, 0, 1)));
          rp.setAttribute("opacity", ease(clamp((t - 0.4) * 2.2, 0, 1)));
          st.setAttribute("opacity", ease(clamp((t - 0.7) * 3.4, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — class-splitting ensemble ============ */
  step("ImageNet is too big for one game, so it is split: 1000 classes into 100 groups of 10, one small AC-GAN per group. Each model stays trainable — together they cover everything.",
    "100 AC-GANs × 10 classes · 50,000 mini-batches of 100 · 128x128 ImageNet samples",
    function (g) {
      var cells = [], k;
      for (k = 0; k < 100; k++) {
        var r = Math.floor(k / 10), c = k % 10;
        var cell = S("g", { opacity: 0 }, g);
        S("rect", { x: 70 + c * 24, y: 125 + r * 24, width: 18, height: 18, rx: 4, fill: "#122f26", stroke: C.teal, "stroke-opacity": 0.55 }, cell);
        cells.push(cell);
      }
      var gl = TX(g, 187, 386, "100 AC-GANs — one tile each", { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var pn = S("g", { opacity: 0 }, g);
      S("rect", { x: 360, y: 120, width: 560, height: 240, rx: 12, fill: "#131a22", stroke: C.line }, pn);
      TX(pn, 384, 158, "The class-splitting ensemble", { "font-size": 21, "font-weight": 800, fill: C.violet });
      TX(pn, 384, 196, "· 1000 ImageNet classes split into 100 groups of 10", { "font-size": 15, fill: C.sub });
      TX(pn, 384, 226, "· one AC-GAN per group — each trains on just 10 classes", { "font-size": 15, fill: C.sub });
      TX(pn, 384, 256, "· 50,000 mini-batches of size 100 per model", { "font-size": 15, fill: C.sub });
      TX(pn, 384, 300, "→ 128x128 ImageNet samples from small games", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var cnt = makeCounters(g, [
        { x: 470, c: C.blue, label: "ImageNet classes" },
        { x: 640, c: C.teal, label: "separate AC-GANs" },
        { x: 810, c: C.orange, label: "classes per model" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < cells.length; k++) {
            cells[k].setAttribute("opacity", ease(clamp(t * 1.6 - 0.006 * k, 0, 1)));
          }
          gl.setAttribute("opacity", ease(clamp((t - 0.3) * 2.4, 0, 1)));
          pn.setAttribute("opacity", ease(clamp((t - 0.2) * 2.2, 0, 1)));
          var ce = ease(clamp((t - 0.7) * 3.4, 0, 1));
          cnt.set([fmt(1000 * ce), fmt(100 * ce), fmt(10 * ce)]);
        }
      };
    });

  /* ============ scene 5 — resolution vs discriminability ============ */
  step("Small images are not a compromise: Inception-v3 scores generated samples at 10.1% at 128x128, and downscaling to 64x64 or 32x32 drops accuracy further. Real photos still hit 81%.",
    "Inception-v3 accuracy: 10.1% at 128x128 vs 81% for real data · −38% and −50% when downsized",
    function (g) {
      var note = TX(g, 480, 130, "Inception-v3 accuracy — what fraction of each sample looks like its class?", { "font-size": 16, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var data = [
        { v: 10.1, col: C.blue, lab: "samples 128x128" },
        { v: 7.0, col: C.orange, lab: "resized to 64x64" },
        { v: 5.0, col: C.red, lab: "resized to 32x32" },
        { v: 81, col: C.teal, lab: "real data" }
      ];
      S("line", { x1: 90, y1: 380, x2: 890, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      var parts = [], i;
      for (i = 0; i < data.length; i++) {
        var cx = 170 + i * 210;
        var bar = S("rect", { x: cx - 31, y: 380, width: 62, height: 0, rx: 5, fill: data[i].col }, g);
        var val = TX(g, cx, 380, data[i].v.toFixed(1) + "%", { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: data[i].col, opacity: 0 });
        var lab = TX(g, cx, 404, data[i].lab, { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        parts.push({ bar: bar, val: val, lab: lab, h: data[i].v * 2.4 });
      }
      return {
        update: function (t) {
          note.setAttribute("opacity", ease(clamp((t - 0.05) * 2.2, 0, 1)));
          for (var i = 0; i < parts.length; i++) {
            var p = ease(clamp(t * 1.7 - 0.09 * i, 0, 1));
            parts[i].bar.setAttribute("height", (p * parts[i].h).toFixed(1));
            parts[i].bar.setAttribute("y", (380 - p * parts[i].h).toFixed(1));
            parts[i].val.setAttribute("opacity", p);
            parts[i].val.setAttribute("y", (370 - p * parts[i].h).toFixed(1));
            parts[i].lab.setAttribute("opacity", p);
          }
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Headline: 84.7% of classes are diverse enough (below the real-data maximum MS-SSIM) with no quality–diversity trade-off (r² = −0.16), and on CIFAR-10 AC-GAN sets the state of the art at 8.25.",
    "MS-SSIM below the real-data maximum for 847 of 1000 classes · CIFAR-10 Inception score 8.25 vs 8.09",
    function (g) {
      var lp = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 120, width: 420, height: 240, rx: 12, fill: "#131a22", stroke: C.line }, lp);
      TX(lp, 270, 148, "quality vs diversity — Figure 6", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      S("line", { x1: 100, y1: 330, x2: 450, y2: 330, stroke: C.line }, lp);
      S("line", { x1: 100, y1: 165, x2: 100, y2: 330, stroke: C.line }, lp);
      TX(lp, 275, 350, "discriminability →", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var pts = [
        [130, 255], [160, 215], [190, 270], [220, 235], [250, 290], [280, 240], [310, 265], [340, 215],
        [370, 295], [400, 245], [430, 275], [145, 300], [205, 190], [265, 305], [330, 310], [395, 205]
      ];
      var dots = [];
      for (var i = 0; i < pts.length; i++) {
        dots.push(S("circle", { cx: pts[i][0], cy: pts[i][1], r: 5, fill: i % 2 ? C.teal : C.violet, opacity: 0 }, lp));
      }
      var trend = S("line", { x1: 110, y1: 248, x2: 110, y2: 248, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "7 5" }, lp);
      var r2 = TX(lp, 440, 180, "r² = −0.16", { "font-size": 16, "font-weight": 800, "text-anchor": "end", fill: C.orange, opacity: 0 });
      var rp = S("g", { opacity: 0 }, g);
      S("rect", { x: 510, y: 120, width: 410, height: 240, rx: 12, fill: "#131a22", stroke: C.line }, rp);
      TX(rp, 715, 148, "CIFAR-10 Inception score (higher)", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      S("line", { x1: 540, y1: 310, x2: 890, y2: 310, stroke: C.line, "stroke-width": 1.5 }, rp);
      var b1 = S("rect", { x: 585, y: 310, width: 70, height: 0, rx: 4, fill: C.teal }, rp);
      var b2 = S("rect", { x: 775, y: 310, width: 70, height: 0, rx: 4, fill: C.dim }, rp);
      TX(rp, 620, 334, "AC-GAN", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(rp, 810, 334, "Salimans et al. 2016", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var v1 = TX(rp, 620, 300, "8.25", { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      var v2 = TX(rp, 810, 300, "8.09", { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: C.sub });
      var cnt = makeCounters(g, [
        { x: 240, c: C.teal, label: "classes diverse (below real-data max)" },
        { x: 500, c: C.orange, label: "r² quality–diversity correlation" },
        { x: 760, c: C.blue, label: "CIFAR-10 Inception score (vs 8.09)" }
      ]);
      return {
        update: function (t) {
          lp.setAttribute("opacity", ease(clamp(t * 2.4, 0, 1)));
          for (var i = 0; i < dots.length; i++) {
            dots[i].setAttribute("opacity", ease(clamp(t * 1.9 - 0.04 * i, 0, 1)));
          }
          var te = ease(clamp((t - 0.5) * 2.2, 0, 1));
          trend.setAttribute("x2", (110 + te * 335).toFixed(1));
          trend.setAttribute("y2", (248 + te * 14).toFixed(1));
          r2.setAttribute("opacity", ease(clamp((t - 0.72) * 3.6, 0, 1)));
          rp.setAttribute("opacity", ease(clamp((t - 0.15) * 2.2, 0, 1)));
          var p = ease(clamp(t * 1.8, 0, 1));
          b1.setAttribute("height", (8.25 * 13.5 * p).toFixed(1));
          b1.setAttribute("y", (310 - 8.25 * 13.5 * p).toFixed(1));
          v1.setAttribute("y", (300 - 8.25 * 13.5 * p).toFixed(1));
          b2.setAttribute("height", (8.09 * 13.5 * p).toFixed(1));
          b2.setAttribute("y", (310 - 8.09 * 13.5 * p).toFixed(1));
          v2.setAttribute("y", (300 - 8.09 * 13.5 * p).toFixed(1));
          var ce = ease(clamp((t - 0.55) * 2.4, 0, 1));
          cnt.set([(84.7 * ce).toFixed(1) + "%", "−" + (0.16 * ce).toFixed(2), (8.25 * ce).toFixed(2)]);
        }
      };
    });

  /* ---------- mount ---------- */
  var DUR = 2600, HOLD = 500;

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
    TX(svg, 40, 54, "AC-GAN: Auxiliary Classifier GANs", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "The discriminator names the class — and 100 small ten-class games crack 128x128 ImageNet.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { st: st, g: g, api: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML = "<style>" +
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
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

    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var m = /[?&]step=(\d+)/.exec(location.search);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) {
        scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      }
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.setAttribute("aria-label", playing ? "Pause" : "Play");
    }

    ctl.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (!a) return;
      if (a === "prev") { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; }
      else if (a === "next") { idx = (idx + 1) % scenes.length; t = 0; }
      else { playing = !playing; }
      render();
    });

    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last;
      last = ts;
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