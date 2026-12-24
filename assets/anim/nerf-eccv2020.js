/* nerf-eccv2020 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/nerf-eccv2020.js.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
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
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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

  /* ============ scene 1 — photos, poses, rays ============ */
  step("A photo set plus camera poses hides one 3D scene. NeRF memorizes it as a single MLP.",
    "poses anchor every ray (COLMAP for real scenes); one network per scene, ~5 MB of weights",
    function (g) {
      var i, j;
      /* photo strip */
      for (i = 0; i < 4; i++) {
        var px = 50 + i * 105;
        S("rect", { x: px, y: 120, width: 92, height: 60, rx: 5, fill: "#131a22", stroke: C.line }, g);
        S("circle", { cx: px + 22, cy: 138, r: 7, fill: C.orange, opacity: 0.85 }, g);
        S("path", { d: "M" + px + " 168 Q" + (px + 30) + " 142 " + (px + 55) + " 162 T" + (px + 92) + " 158 L" + (px + 92) + " 178 L" + px + " 178 z", fill: C.teal, opacity: 0.4 }, g);
      }
      TX(g, 50, 205, "photos + calibrated poses", { "font-size": 15, fill: C.sub });
      /* camera */
      S("rect", { x: 70, y: 280, width: 46, height: 34, rx: 6, fill: "#1a222c", stroke: C.sub, "stroke-width": 1.5 }, g);
      S("path", { d: "M116 288 L138 278 L138 316 L116 306 z", fill: "#1a222c", stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, 93, 340, "camera", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* rays fanning into the scene */
      var rays = [];
      for (i = 0; i < 5; i++) {
        var ey = 250 + i * 22;
        rays.push(S("path", { d: "M140 297 L420 " + ey, stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, g));
      }
      /* scene: point cloud + MLP box */
      var cloud = [];
      for (i = 0; i < 26; i++) {
        var a = i * 2.39996, r = 18 + (i % 5) * 14;
        cloud.push(S("circle", { cx: 560 + r * Math.cos(a), cy: 275 + r * 0.62 * Math.sin(a), r: 3.4, fill: i % 3 ? C.teal : C.purple, opacity: 0 }, g));
      }
      S("rect", { x: 660, y: 150, width: 240, height: 90, rx: 10, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 780, 186, "one MLP", { "font-size": 20, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 780, 214, "(x, y, z, view dir) → σ, c", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      S("path", { d: "M640 260 C680 240 700 220 700 242", stroke: C.dim, fill: "none", "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
      TX(g, 60, 384, "every ray is volume-rendered and scored against the photo — the only training signal", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "rays per batch" },
        { x: 480, c: C.teal, label: "samples per ray" },
        { x: 780, c: C.purple, label: "scene in weights" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < rays.length; i2++) rays[i2].setAttribute("opacity", clamp(e * 6 - i2, 0, 1) * 0.8);
          for (i2 = 0; i2 < cloud.length; i2++) cloud[i2].setAttribute("opacity", clamp(e * 30 - i2, 0, 1) * 0.9);
          ctr.set([fmt(4096), fmt(192), "5 MB"]);
        }
      };
    });

  /* ============ scene 2 — positional encoding ============ */
  step("A plain MLP blurs fine texture, so coordinates get lifted to sine/cosine features first.",
    "positional encoding γ: sin/cos of the coordinate at 10 frequency bands → 2×10 features per coordinate",
    function (g) {
      var i, j;
      /* spiky 1D signal */
      var pts = [];
      for (i = 0; i <= 120; i++) {
        var x = 60 + i * 2.2;
        var y = 190 - 34 * Math.sin(i * 0.55) * Math.sin(i * 0.13);
        pts.push(x + "," + y.toFixed(1));
      }
      S("path", { d: "M" + pts.join(" L"), stroke: C.red, fill: "none", "stroke-width": 2 }, g);
      S("line", { x1: 60, y1: 190, x2: 324, y2: 190, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 60, 226, "high-frequency signal — plain MLPs blur it", { "font-size": 15, fill: C.sub });
      S("path", { d: "M350 180 L400 180 M392 173 L402 180 L392 187", stroke: C.sub, fill: "none", "stroke-width": 2 }, g);
      TX(g, 376, 160, "γ(x)", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      /* 10 frequency bands: sin row + cos row */
      var waves = [], tags = [];
      for (i = 0; i < 10; i++) {
        var wx = 430 + (i % 5) * 100, wy = i < 5 ? 140 : 230;
        var d = "";
        for (j = 0; j <= 40; j++) {
          var xx = wx + j * 1.6, ph = j / 40 * Math.PI * 2 * (1 + i * 0.8);
          d += (j ? " L" : "M") + xx.toFixed(1) + " " + (wy + 26 + (i < 5 ? -18 * Math.sin(ph) : 18 * Math.cos(ph))).toFixed(1);
        }
        waves.push(S("path", { d: d, stroke: i < 5 ? C.teal : C.blue, fill: "none", "stroke-width": 1.6, opacity: 0 }, g));
        tags.push(TX(g, wx + 32, i < 5 ? 176 : 292, "2^" + i, { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      TX(g, 430, 116, "sin bands", { "font-size": 15, fill: C.teal });
      TX(g, 430, 226, "cos bands", { "font-size": 15, fill: C.blue });
      TX(g, 60, 320, "frequency doubles per band: 2^0 … 2^9 — the MLP finally sees sharp geometry", { "font-size": 15, fill: C.dim });
      TX(g, 60, 346, "and the same lift is applied to the view direction", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "frequency bands (L)" },
        { x: 480, c: C.blue, label: "features per coordinate" },
        { x: 780, c: C.red, label: "input coordinates" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i2 = 0; i2 < waves.length; i2++) waves[i2].setAttribute("opacity", clamp(e * 12 - i2, 0, 1));
          for (i2 = 0; i2 < tags.length; i2++) tags[i2].setAttribute("opacity", clamp(e * 12 - i2, 0, 1));
          ctr.set([fmt(10), fmt(20), fmt(5)]);
        }
      };
    });

  /* ============ scene 3 — query + volume render (toy) ============ */
  step("The MLP answers each sample with density + colour; alpha-compositing walks the ray.",
    "toy: two samples, alpha 0.8 and 0.4, colours 0.5 and 0.9 → pixel = 0.8·0.5 + 0.2·0.4·0.9 = 0.472",
    function (g) {
      var i;
      /* input chips */
      var chips = ["x", "y", "z", "θ", "φ"];
      for (i = 0; i < 5; i++) {
        S("rect", { x: 60 + i * 46, y: 130, width: 40, height: 34, rx: 5, fill: "#1a222c", stroke: C.blue, "stroke-width": 1.5 }, g);
        TX(g, 80 + i * 46, 152, chips[i], { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
      }
      TX(g, 172, 118, "γ(5D) →", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      S("path", { d: "M295 147 L330 147 M322 140 L332 147 L322 154", stroke: C.sub, fill: "none", "stroke-width": 2 }, g);
      S("rect", { x: 340, y: 122, width: 130, height: 52, rx: 8, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 405, 154, "MLP", { "font-size": 19, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      S("path", { d: "M470 135 L510 120 M502 118 L512 118 L510 128", stroke: C.sub, fill: "none", "stroke-width": 1.8 }, g);
      S("path", { d: "M470 160 L510 175 M502 177 L512 175 L510 166", stroke: C.sub, fill: "none", "stroke-width": 1.8 }, g);
      TX(g, 560, 122, "σ density", { "font-size": 16, "font-weight": 700, fill: C.orange });
      TX(g, 560, 180, "c colour", { "font-size": 16, "font-weight": 700, fill: C.purple });
      /* ray with two toy samples */
      S("line", { x1: 70, y1: 280, x2: 890, y2: 280, stroke: C.line, "stroke-width": 1.5 }, g);
      S("circle", { cx: 70, cy: 280, r: 6, fill: C.sub }, g);
      TX(g, 70, 310, "camera", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var s1 = S("circle", { cx: 330, cy: 280, r: 9, fill: C.orange, opacity: 0 }, g);
      var s2 = S("circle", { cx: 560, cy: 280, r: 9, fill: C.orange, opacity: 0 }, g);
      var fade = [];
      fade.push(TX(g, 330, 252, "α = 0.8 · c = 0.5", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      fade.push(TX(g, 560, 252, "α = 0.4 · c = 0.9", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      fade.push(TX(g, 445, 310, "transmittance 1 → 0.2 → 0.12", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* composite equation + swatch */
      var eq = TX(g, 70, 366, "C = 0.8·0.5 + 0.2·0.4·0.9 = 0.472", { "font-size": 18, "font-weight": 700, fill: C.ink, opacity: 0 });
      var sw = S("rect", { x: 560, y: 342, width: 48, height: 34, rx: 5, fill: "rgb(120,120,120)", opacity: 0 }, g);
      TX(g, 622, 364, "rendered pixel (toy numbers)", { "font-size": 15, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "toy pixel value" },
        { x: 480, c: C.teal, label: "samples per ray" },
        { x: 780, c: C.purple, label: "MLP outputs per sample" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          s1.setAttribute("opacity", clamp(e * 4 - 1, 0, 1));
          s2.setAttribute("opacity", clamp(e * 4 - 2, 0, 1));
          var o = clamp(e * 3 - 1.6, 0, 1);
          for (var i3 = 0; i3 < fade.length; i3++) fade[i3].setAttribute("opacity", clamp(e * 4 - 1 - i3 * 0.4, 0, 1));
          eq.setAttribute("opacity", o); sw.setAttribute("opacity", o);
          ctr.set([e > 0.9 ? "0.472" : "—", fmt(192), "σ + c"]);
        }
      };
    });

  /* ============ scene 4 — coarse-to-fine sampling ============ */
  step("Coarse samples are uniform; their weights become a PDF that places the 128 fine samples.",
    "64 coarse (one per bin) → inverse-CDF sampling → 128 fine concentrated where content lives; 192 total",
    function (g) {
      var i, j;
      /* weight curve */
      var wp = [];
      for (i = 0; i <= 64; i++) {
        var x = 80 + i * 12.2;
        var w = Math.exp(-Math.pow((i - 20) / 9, 2)) + 0.8 * Math.exp(-Math.pow((i - 45) / 7, 2)) + 0.12;
        wp.push(x + "," + (170 - w * 52).toFixed(1));
      }
      S("path", { d: "M" + wp.join(" L"), stroke: C.orange, fill: "none", "stroke-width": 2 }, g);
      S("line", { x1: 80, y1: 172, x2: 862, y2: 172, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 80, 100, "coarse weights → importance PDF", { "font-size": 15, fill: C.orange });
      /* coarse row: 24 uniform dots */
      var coarse = [];
      for (i = 0; i < 24; i++)
        coarse.push(S("circle", { cx: 92 + i * 33, cy: 210, r: 5, fill: C.blue, opacity: 0 }, g));
      TX(g, 80, 244, "coarse: 64 samples, uniform (drawn 24)", { "font-size": 14, fill: C.dim });
      /* fine row: inverse-CDF sample of the same weights → clusters at the peaks */
      var cdf = [], acc = 0, b;
      for (b = 0; b < 64; b++) {
        acc += Math.exp(-Math.pow((b - 20) / 9, 2)) + 0.8 * Math.exp(-Math.pow((b - 45) / 7, 2)) + 0.12;
        cdf.push(acc);
      }
      var fine = [];
      for (i = 0; i < 36; i++) {
        var u = (i + 0.5) / 36 * cdf[63], lo = 0, hi = 63;
        while (lo < hi) { var mid = (lo + hi) >> 1; if (cdf[mid] < u) lo = mid + 1; else hi = mid; }
        fine.push(80 + (lo + ((i * 0.618) % 1)) * 12.2);
      }
      for (i = 0; i < fine.length; i++)
        coarse.push(S("circle", { cx: fine[i], cy: 300, r: 4.5, fill: C.teal, opacity: 0 }, g));
      TX(g, 80, 334, "fine: 128 samples, dense where weights are high (drawn 36)", { "font-size": 14, fill: C.dim });
      S("path", { d: "M470 222 L470 268 M462 260 L470 270 L478 260", stroke: C.sub, fill: "none", "stroke-width": 2 }, g);
      TX(g, 500, 250, "inverse CDF", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "coarse samples" },
        { x: 480, c: C.teal, label: "fine samples" },
        { x: 780, c: C.orange, label: "total per ray" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), n = coarse.length;
          for (var i2 = 0; i2 < n; i2++) coarse[i2].setAttribute("opacity", clamp(e * n * 1.2 - i2, 0, 1));
          ctr.set([fmt(64), fmt(128), fmt(192)]);
        }
      };
    });

  /* ============ scene 5 — training ============ */
  step("Training is just MSE on rendered pixels: 300k iterations, 4096-ray batches, one V100.",
    "loss = MSE(render(ray), photo) backprops through the whole ray into the MLP; lr 5e-4 → 5e-5",
    function (g) {
      var i;
      /* axes */
      S("line", { x1: 90, y1: 340, x2: 880, y2: 340, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: 90, y1: 120, x2: 90, y2: 340, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 96, 112, "MSE loss", { "font-size": 15, fill: C.dim });
      TX(g, 880, 366, "iterations → 300k", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      /* decaying curve */
      var pts = [];
      for (i = 0; i <= 100; i++) {
        var u = i / 100;
        var y = 330 - 200 * Math.exp(-4.2 * u) - 8 * u;
        pts.push((100 + u * 770).toFixed(1) + "," + y.toFixed(1));
      }
      var curve = S("path", { d: "M" + pts.join(" L"), stroke: C.teal, fill: "none", "stroke-width": 2.5 }, g);
      var len = 1100;
      curve.setAttribute("stroke-dasharray", len);
      var dot = S("circle", { cx: 100, cy: 330, r: 5, fill: C.ink, opacity: 0 }, g);
      TX(g, 620, 150, "both coarse and fine renders are scored", { "font-size": 15, fill: C.sub });
      TX(g, 620, 176, "every pixel error flows back along its ray", { "font-size": 15, fill: C.sub });
      TX(g, 90, 392, "1–2 days on a single V100 · batch 4096 rays · lr decays 5e-4 → 5e-5", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "iterations" },
        { x: 480, c: C.blue, label: "rays per batch" },
        { x: 780, c: C.orange, label: "training time" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          curve.setAttribute("stroke-dashoffset", len * (1 - e));
          dot.setAttribute("opacity", e > 0.05 ? 1 : 0);
          var u = e;
          dot.setAttribute("cx", 100 + u * 770);
          dot.setAttribute("cy", 330 - 200 * Math.exp(-4.2 * u) - 8 * u);
          ctr.set([fmt(Math.round(300 * e)) + "k", fmt(4096), e > 0.9 ? "1–2 d" : "—"]);
        }
      };
    });

  /* ============ scene 6 — the headline result ============ */
  step("Novel-view PSNR: NeRF wins all three datasets — 40.15 diffuse, 31.01 realistic, 26.50 real.",
    "higher is better; NeRF beats every baseline (SRN, Neural Volumes, LLFF) on each dataset",
    function (g) {
      var groups = [
        ["Diffuse synthetic", [["SRN", 33.20], ["Neural Volumes", 29.62], ["LLFF", 34.38], ["NeRF", 40.15]]],
        ["Realistic synthetic", [["SRN", 22.26], ["Neural Volumes", 26.05], ["LLFF", 24.88], ["NeRF", 31.01]]],
        ["Real forward-facing", [["SRN", 22.84], ["Neural Volumes", null], ["LLFF", 24.13], ["NeRF", 26.50]]]
      ];
      var base = 350, hMax = 210, bars = [], i, j;
      S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      for (i = 0; i < 3; i++) {
        var gx = 90 + i * 290;
        TX(g, gx + 90, base + 30, groups[i][0], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        for (j = 0; j < 4; j++) {
          var v = groups[i][1][j][1];
          var bx = gx + j * 48;
          if (v == null) { TX(g, bx + 17, base - 12, "—", { "font-size": 15, fill: C.dim, "text-anchor": "middle" }); continue; }
          bars.push({
            el: S("rect", { x: bx, y: base, width: 34, height: 0, rx: 4, fill: j === 3 ? C.teal : C.grey, opacity: j === 3 ? 1 : 0.8 }, g),
            h: v / 45 * hMax, val: TX(g, bx + 17, 0, "", { "font-size": 14, "font-weight": 700, fill: j === 3 ? C.teal : C.sub, "text-anchor": "middle" })
          });
        }
      }
      var lx = 620;
      S("rect", { x: lx, y: 118, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, lx + 22, 130, "NeRF", { "font-size": 15, fill: C.ink });
      S("rect", { x: lx + 100, y: 118, width: 14, height: 14, rx: 3, fill: C.grey }, g);
      TX(g, lx + 122, 130, "baselines", { "font-size": 15, fill: C.sub });
      TX(g, 60, 130, "PSNR (dB), Table 1", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "diffuse synthetic" },
        { x: 480, c: C.teal, label: "realistic synthetic" },
        { x: 780, c: C.teal, label: "real forward-facing" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < bars.length; i2++) {
            var gr = clamp(e * 1.6 - i2 * 0.05, 0, 1);
            bars[i2].el.setAttribute("height", bars[i2].h * ease(gr));
            bars[i2].el.setAttribute("y", base - bars[i2].h * ease(gr));
            bars[i2].val.setAttribute("y", base - bars[i2].h * ease(gr) - 8);
            bars[i2].val.textContent = gr > 0.95 ? (bars[i2].h / hMax * 45).toFixed(2) : "";
          }
          ctr.set(["40.15", "31.01", "26.50"]);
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
    TX(svg, 40, 54, "NeRF: train one MLP to render a scene", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "(x,y,z,dir) → density + color; render by integrating rays; 31.01 PSNR in 5 MB", { "font-size": 17, fill: C.sub });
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