/* BigGAN (ICLR 2019) — animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ollda-nips2010.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- local helpers ---------- */
  function BX(g, x, y, w, h, label, color, sub) {
    var grp = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.bg, stroke: color, "stroke-width": 1.6 }, grp);
    TX(grp, x + w / 2, y + (sub ? 20 : h / 2 + 5), label, { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    if (sub) TX(grp, x + w / 2, y + 38, sub, { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    return grp;
  }
  function AR(g, x1, y1, x2, y2, color, dash) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.6, "stroke-dasharray": dash || "none" }, grp);
    var an = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", {
      points: (x2) + "," + (y2) + " " + (x2 - 8 * Math.cos(an - 0.4)) + "," + (y2 - 8 * Math.sin(an - 0.4)) + " " + (x2 - 8 * Math.cos(an + 0.4)) + "," + (y2 - 8 * Math.sin(an + 0.4)),
      fill: color || C.dim
    }, grp);
    return grp;
  }

  /* ================= scene 1: the scaling ladder (Table 1) ================= */
  step("More batch, more width, more tricks: IS climbs 52.5 to 99.3.",
    "Table 1: 128x128 ImageNet ablation, Inception Score (IS).",
    function (g) {
      var base = 384, sc = 2.55, i;
      var vals = [52.52, 76.85, 92.98, 94.94, 98.76, 99.31];
      var cols = [C.red, C.orange, C.orange, C.blue, C.blue, C.teal];
      var names = ["256 batch", "2048 batch", "+96ch width", "+shared emb", "+skip-z", "+ortho reg"];
      var bars = [], vlab = [];
      for (i = 0; i < 6; i++) {
        bars.push(S("rect", { x: 78 + i * 142, y: base, width: 104, height: 0, fill: cols[i], opacity: 0.9 }, g));
        vlab.push(TX(g, 130 + i * 142, base - 10, String(vals[i]), { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700, opacity: 0 }));
        TX(g, 130 + i * 142, base + 22, names[i], { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      }
      S("line", { x1: 60, y1: base, x2: 930, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var cnt = makeCounters(g, [{ x: 200, c: C.orange, label: "batch 8x -> IS" }, { x: 500, c: C.blue, label: "width 1.5x -> IS" }, { x: 800, c: C.teal, label: "final IS (128px)" }]);
      cnt.set(["+46%", "+21%", "99.3"]);
      return {
        update: function (t) {
          for (i = 0; i < 6; i++) {
            var h = vals[i] * sc * ease(clamp(t * 1.3 - i * 0.12, 0, 1));
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vlab[i].setAttribute("y", base - h - 8);
            vlab[i].setAttribute("opacity", clamp(t * 2 - 0.7 - i * 0.1, 0, 1));
          }
        }
      };
    });

  /* ================= scene 2: conditioning (shared emb + skip-z) ================= */
  step("Class + z chunks drive every layer's BatchNorm; skip-z feeds noise.",
    "Shared class embedding -> per-block BN gain/bias; z split into 20-dim chunks.",
    function (g) {
      /* z chunks on the left */
      var zg = S("g", { opacity: 0 }, g);
      TX(zg, 96, 118, "z (120-dim @128)", { "font-size": 14, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      var i;
      for (i = 0; i < 6; i++) {
        S("rect", { x: 74, y: 132 + i * 34, width: 44, height: 26, rx: 4, fill: C.bg, stroke: C.teal, "stroke-width": 1.4 }, zg);
        TX(zg, 96, 150 + i * 34, "z" + (i + 1), { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      }
      TX(zg, 96, 350, "20-dim chunks", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      /* class embedding */
      var emb = BX(g, 300, 118, 200, 52, "shared class embedding", C.blue, "c -> linear -> BN params");
      emb.setAttribute("opacity", 0);
      /* G stack */
      var res = ["4x4 x16ch", "8x8 x32ch", "16x16 x64ch", "32x32 x128ch"];
      var blocks = [];
      for (i = 0; i < 4; i++) {
        blocks.push(BX(g, 610, 118 + i * 66, 240, 48, "ResBlock up " + res[i], C.teal));
        blocks[i].setAttribute("opacity", 0);
      }
      TX(g, 730, 400, "G upsamples 4x4 -> 32x32", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      /* arrows: embedding -> each block (BN), z chunks -> blocks 2..4 (skip-z) */
      var bnArrows = [], skipArrows = [];
      for (i = 0; i < 4; i++) {
        bnArrows.push(AR(g, 504, 144, 606, 138 + i * 66, C.blue));
        bnArrows[i].setAttribute("opacity", 0);
        if (i >= 1) {
          skipArrows.push(AR(g, 122, 145 + i * 34, 606, 138 + i * 66, C.teal, "4 3"));
          skipArrows[i - 1].setAttribute("opacity", 0);
        }
      }
      var cnt = makeCounters(g, [{ x: 200, c: C.teal, label: "z chunk dim" }, { x: 500, c: C.blue, label: "class emb shared" }, { x: 800, c: C.orange, label: "skip-z resolutions" }]);
      cnt.set(["20", "1x", "3"]);
      return {
        update: function (t) {
          zg.setAttribute("opacity", clamp(t * 3, 0, 1));
          emb.setAttribute("opacity", clamp(t * 3 - 0.4, 0, 1));
          for (var j = 0; j < 4; j++) {
            blocks[j].setAttribute("opacity", clamp(t * 3 - 0.6 - j * 0.15, 0, 1));
            bnArrows[j].setAttribute("opacity", clamp(t * 3 - 1 - j * 0.15, 0, 1));
          }
          for (var k = 0; k < skipArrows.length; k++) skipArrows[k].setAttribute("opacity", clamp(t * 3 - 1.6 - k * 0.2, 0, 1));
        }
      };
    });

  /* ================= scene 3: the truncation trick ================= */
  step("Truncation resamples noise tails: sharper samples, less variety.",
    "Table 2: tau trades FID vs IS. tau=1 minimizes FID; large tau maximizes IS.",
    function (g) {
      /* Gaussian bell curve */
      var pts = [], x, yv;
      for (x = -3; x <= 3.001; x += 0.1) {
        yv = Math.exp(-x * x / 2);
        pts.push((250 + x * 52).toFixed(1) + "," + (300 - yv * 150).toFixed(1));
      }
      S("path", { d: "M" + pts.join(" L"), fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      S("line", { x1: 80, y1: 300, x2: 430, y2: 300, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 250, 322, "z (truncated normal)", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      /* clip lines at +/- tau (tau = 1) */
      var clip = S("g", { opacity: 0 }, g);
      S("line", { x1: 198, y1: 300, x2: 198, y2: 168, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4" }, clip);
      S("line", { x1: 302, y1: 300, x2: 302, y2: 168, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4" }, clip);
      TX(clip, 198, 158, "-tau", { "font-size": 14, "text-anchor": "middle", fill: C.red });
      TX(clip, 302, 158, "+tau", { "font-size": 14, "text-anchor": "middle", fill: C.red });
      /* shaded tails */
      S("rect", { x: 94, y: 250, width: 104, height: 50, fill: C.red, opacity: 0.12 }, clip);
      S("rect", { x: 302, y: 250, width: 104, height: 50, fill: C.red, opacity: 0.12 }, clip);
      TX(clip, 250, 352, "tails resampled inward", { "font-size": 13, "text-anchor": "middle", fill: C.red });
      /* right: sample dots, diverse vs sharp */
      var rnd = mulberry32(7);
      var divG = S("g", { opacity: 0 }, g), sharpG = S("g", { opacity: 0 }, g);
      TX(divG, 660, 140, "no truncation: diverse", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(sharpG, 660, 260, "tau = 1: sharp, fewer modes", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var d, sx;
      for (d = 0; d < 26; d++) {
        sx = 560 + rnd() * 200;
        S("circle", { cx: sx, cy: 165 + rnd() * 40, r: 5, fill: C.orange, opacity: 0.85 }, divG);
        sx = 620 + rnd() * 80;
        S("circle", { cx: sx, cy: 285 + rnd() * 30, r: 5, fill: C.teal, opacity: 0.9 }, sharpG);
      }
      var cnt = makeCounters(g, [{ x: 200, c: C.teal, label: "tau=1 -> FID" }, { x: 500, c: C.orange, label: "tau=25 -> IS" }, { x: 800, c: C.blue, label: "thresholds tried" }]);
      cnt.set(["7.7", "206", "4"]);
      return {
        update: function (t) {
          clip.setAttribute("opacity", clamp(t * 3 - 0.4, 0, 1));
          divG.setAttribute("opacity", clamp(t * 3 - 0.9, 0, 1));
          sharpG.setAttribute("opacity", clamp(t * 3 - 1.3, 0, 1));
        }
      };
    });
  /* ================= scene 4: spectral collapse + orthogonal reg ================= */
  step("Orthogonal reg keeps G's spectra bounded; truncation then works.",
    "Figure 3: sigma_0 per layer explodes without it; R1 penalty costs IS (gamma=10: -45%).",
    function (g) {
      function specPlot(ox, oy, color, label, spiky) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: ox, y: oy, width: 200, height: 120, rx: 6, fill: C.bg, stroke: C.line, "stroke-width": 1 }, grp);
        var pts = [], i, v;
        for (i = 0; i <= 16; i++) {
          v = 0.35 + 0.12 * Math.sin(i * 1.7) + 0.06 * Math.sin(i * 3.1);
          if (spiky && i === 13) v = 1.5;
          if (spiky && i === 14) v = 1.15;
          pts.push((ox + 12 + i * 11).toFixed(1) + "," + (oy + 108 - v * 62).toFixed(1));
        }
        S("polyline", { points: pts.join(" "), fill: "none", stroke: color, "stroke-width": 2.2 }, grp);
        TX(grp, ox + 100, oy + 138, label, { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        return grp;
      }
      var gSpiky = specPlot(70, 130, C.red, "G: sigma_0 explodes -> collapse", true);
      var gFlat = specPlot(340, 130, C.teal, "G + ortho reg: bounded", false);
      var dFlat = specPlot(610, 130, C.blue, "D: noisy but well-behaved", false);
      if (gSpiky) {
        TX(g, 182, 150, "collapse", { "font-size": 13, "text-anchor": "middle", fill: C.red, "font-weight": 700 });
      }
      TX(g, 480, 320, "without constraints a few G layers' top singular value sigma_0 grows until training collapses (~732k iters).",
        { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(g, 480, 344, "Orthogonal regularization keeps spectra bounded and makes the generator amenable to truncation (16% -> 60%).",
        { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var cnt = makeCounters(g, [{ x: 200, c: C.red, label: "collapse at (iters)" }, { x: 500, c: C.teal, label: "ortho: amenable" }, { x: 800, c: C.orange, label: "R1 gamma=10 -> IS" }]);
      cnt.set(["732k", "16->60%", "-45%"]);
      return {
        update: function (t) {
          gSpiky.setAttribute("opacity", clamp(t * 3, 0, 1));
          gFlat.setAttribute("opacity", clamp(t * 3 - 0.5, 0, 1));
          dFlat.setAttribute("opacity", clamp(t * 3 - 0.9, 0, 1));
        }
      };
    });

  /* ================= scene 5: BigGAN-deep architecture ================= */
  step("BigGAN-deep: bottleneck blocks, 4x deeper at fewer parameters.",
    "Deep: G 50.4M / D 34.6M params vs BigGAN G 70.4M / D 88.0M.",
    function (g) {
      /* bottleneck block diagram */
      var bn = S("g", { opacity: 0 }, g);
      TX(bn, 210, 118, "bottleneck ResBlock", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      BX(bn, 130, 132, 70, 40, "1x1", C.blue);
      BX(bn, 220, 132, 70, 40, "3x3", C.teal);
      BX(bn, 310, 132, 70, 40, "1x1", C.blue);
      AR(bn, 202, 152, 216, 152, C.dim);
      AR(bn, 292, 152, 306, 152, C.dim);
      AR(bn, 165, 180, 345, 196, C.teal, "4 3");
      TX(bn, 250, 214, "skip keeps gradient flow", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      /* two columns: BigGAN vs BigGAN-deep */
      var colA = S("g", { opacity: 0 }, g), colB = S("g", { opacity: 0 }, g);
      TX(colA, 620, 118, "BigGAN", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      TX(colA, 620, 146, "G 70.4M params", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(colA, 620, 170, "D 88.0M params", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(colA, 620, 194, "standard ResBlocks", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      TX(colB, 830, 118, "BigGAN-deep", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      TX(colB, 830, 146, "G 50.4M params", { "font-size": 14, "text-anchor": "middle", fill: C.teal });
      TX(colB, 830, 170, "D 34.6M params", { "font-size": 14, "text-anchor": "middle", fill: C.teal });
      TX(colB, 830, 194, "4x deeper, ch=128", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      /* depth bars */
      S("rect", { x: 560, y: 230, width: 120, height: 22, rx: 4, fill: C.dim, opacity: 0.7 }, colA);
      TX(colA, 620, 268, "depth", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      S("rect", { x: 740, y: 222, width: 180, height: 30, rx: 4, fill: C.teal, opacity: 0.85 }, colB);
      TX(colB, 830, 268, "4x depth", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var cnt = makeCounters(g, [{ x: 200, c: C.blue, label: "bottleneck 1x1-3x3-1x1" }, { x: 500, c: C.teal, label: "deep depth" }, { x: 800, c: C.orange, label: "deep G params" }]);
      cnt.set(["3", "4x", "50.4M"]);
      return {
        update: function (t) {
          bn.setAttribute("opacity", clamp(t * 3, 0, 1));
          colA.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
          colB.setAttribute("opacity", clamp(t * 3 - 1, 0, 1));
        }
      };
    });

  /* ================= scene 6: headline result (Table 2) ================= */
  step("BigGAN-deep: FID 5.7 at 128px; IS 241.5 at 512px on ImageNet.",
    "Table 2: ImageNet IS. Real training images score 233 (128px).",
    function (g) {
      var base = 384, sc = 1.15, i;
      var vals = [36.8, 52.5, 166.5, 233];
      var cols = [C.red, C.orange, C.teal, C.blue];
      var names = ["SN-GAN", "SA-GAN", "BigGAN-deep 128", "real images"];
      var bars = [], vlab = [];
      for (i = 0; i < 4; i++) {
        bars.push(S("rect", { x: 130 + i * 200, y: base, width: 110, height: 0, fill: cols[i], opacity: 0.9 }, g));
        vlab.push(TX(g, 185 + i * 200, base - 10, String(vals[i]), { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700, opacity: 0 }));
        TX(g, 185 + i * 200, base + 22, names[i], { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      }
      S("line", { x1: 90, y1: base, x2: 930, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var cnt = makeCounters(g, [{ x: 220, c: C.teal, label: "FID @128px" }, { x: 500, c: C.teal, label: "IS @512px" }, { x: 780, c: C.blue, label: "real-data IS" }]);
      cnt.set(["5.7", "241.5", "233"]);
      return {
        update: function (t) {
          for (i = 0; i < 4; i++) {
            var h = vals[i] * sc * ease(clamp(t * 1.3 - i * 0.14, 0, 1));
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vlab[i].setAttribute("y", base - h - 8);
            vlab[i].setAttribute("opacity", clamp(t * 2 - 0.8 - i * 0.12, 0, 1));
          }
        }
      };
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
    TX(svg, 40, 54, "BigGAN: scale, truncate, beat collapse", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Brock, Donahue & Simonyan · ICLR 2019 · scaling class-conditional GANs on ImageNet",
      { "font-size": 16, fill: C.sub });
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