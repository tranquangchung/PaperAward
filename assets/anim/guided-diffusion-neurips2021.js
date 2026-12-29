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
  /* ---------- Scene 1: 2021 scoreboard, ImageNet 256 FID ---------- */
  step("Scene 1 - In 2021 GANs held the image-quality crown; this guided diffusion model takes it (Table 4).",
    "ImageNet 256x256 FID (lower is better) - one shared evaluation codebase, full training set reference",
    function (g) {
      var rows = [
        { name: "VQ-GAN", v: 15.97, c: C.slate },
        { name: "IDDPM", v: 12.26, c: C.slate },
        { name: "ADM (no guidance)", v: 10.94, c: C.blue },
        { name: "BigGAN-deep", v: 6.95, c: C.red },
        { name: "ADM-G, 25 DDIM steps", v: 5.44, c: C.teal },
        { name: "ADM-G (guided)", v: 4.59, c: C.teal }
      ];
      var x0 = 300, sc = 30, y0 = 130, bh = 30, gap = 17;
      TX(g, 40, 118, "ImageNet 256x256: sample quality by FID (Table 4)", { "font-size": 19, "font-weight": 700, fill: C.ink });
      var bars = rows.map(function (r, i) {
        var y = y0 + i * (bh + gap);
        TX(g, x0 - 12, y + 21, r.name, { "font-size": 15, fill: C.sub, "text-anchor": "end" });
        var bar = S("rect", { x: x0, y: y, width: 0, height: bh, rx: 4, fill: r.c }, g);
        var lab = TX(g, x0 + 8, y + 21, "", { "font-size": 15, "font-weight": 700, fill: C.ink });
        return { bar: bar, lab: lab, r: r, y: y };
      });
      var note = TX(g, 40, 408, "Guidance alone beats the best GAN - and 25 sampling steps still win. Recall stays high: 0.52 vs 0.28.", { "font-size": 15, fill: C.sub });
      note.setAttribute("opacity", 0);
      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "FID @128x128 guided" },
        { x: 520, c: C.teal, label: "FID @256x256 guided" },
        { x: 800, c: C.teal, label: "FID @512x512 guided" }
      ]);
      ctrs.hide(0);
      return {
        update: function (t) {
          var p = ease(clamp(t / 0.7, 0, 1));
          bars.forEach(function (b, i) {
            var q = ease(clamp((t - i * 0.09) / 0.35, 0, 1));
            var w = b.r.v * sc * q;
            b.bar.setAttribute("width", w);
            b.lab.setAttribute("x", x0 + w + 8);
            b.lab.textContent = q > 0.5 ? b.r.v.toFixed(2) : "";
          });
          note.setAttribute("opacity", ease(clamp((t - 0.66) / 0.15, 0, 1)));
          ctrs.set(["2.97", "4.59", "7.72"]);
          ctrs.hide(ease(clamp((t - 0.72) / 0.2, 0, 1)));
        }
      };
    });

  /* ---------- Scene 2: the guided sampling step ---------- */
  step("Scene 2 - Classifier guidance: at each denoising step, subtract a scaled classifier gradient from the predicted noise.",
    "Algorithms 1-2: a noisy-image classifier p(y|x_t) steers the sampler toward class y - the generator is never retrained",
    function (g) {
      TX(g, 40, 118, "One DDIM step, guided", { "font-size": 19, "font-weight": 700, fill: C.ink });
      /* left: sampler flow */
      var fx = 60, fy = 150;
      S("rect", { x: fx, y: fy, width: 150, height: 46, rx: 8, fill: C.slate }, g);
      TX(g, fx + 75, fy + 28, "x_t (noisy img)", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: fx, y: fy + 90, width: 150, height: 52, rx: 8, fill: "#14324a", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, fx + 75, fy + 112, "UNet denoiser", { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
      TX(g, fx + 75, fy + 132, "eps_theta(x_t)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, fx + 75, fy + 46, fx + 75, fy + 88, C.sub);
      S("rect", { x: fx + 220, y: fy + 90, width: 165, height: 52, rx: 8, fill: "#3a1a26", stroke: C.red, "stroke-width": 1.5 }, g);
      TX(g, fx + 302, fy + 112, "noisy classifier", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
      TX(g, fx + 302, fy + 132, "p_phi(y | x_t)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: fx, y: fy + 186, width: 385, height: 84, rx: 8, fill: "#101820", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, fx + 192, fy + 210, "eps_hat = eps_theta(x_t)", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, fx + 192, fy + 232, "- sqrt(1 - abar_t) * grad log p(y|x_t)", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var knob = TX(g, fx + 192, fy + 258, "scale s: 1.0 gentle nudge | 10.0 strong shove", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      arrow(g, fx + 75, fy + 142, fx + 75, fy + 184, C.sub);
      arrow(g, fx + 302, fy + 142, fx + 240, fy + 184, C.red);
      /* right: corgi demo (Fig 2) */
      var rx = 520;
      TX(g, rx, 118, "Guiding toward 'Pembroke Welsh corgi' (Fig 2)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      function grid(x, title, fid, colors, sub) {
        TX(g, x + 95, 152, title, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        var cells = [];
        for (var r = 0; r < 2; r++) for (var c = 0; c < 2; c++) {
          var rect = S("rect", { x: x + c * 100, y: 168 + r * 100, width: 88, height: 88, rx: 8, fill: colors[r * 2 + c] }, g);
          cells.push(rect);
        }
        TX(g, x + 95, 396, fid, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, x + 95, 418, sub, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        return cells;
      }
      var mixed = ["#3a4654", "#5aa7f0", "#f5a623", "#3a4654"];
      var corgi = ["#2dd4a7", "#2dd4a7", "#2dd4a7", "#2dd4a7"];
      var c1 = grid(rx, "scale s = 1.0", "FID 33.0", mixed, "dogs and cats mixed in");
      var c2 = grid(rx + 230, "scale s = 10.0", "FID 12.0", corgi, "unmistakably corgis");
      var ctrs = makeCounters(g, [
        { x: 200, c: C.blue, label: "generator retrained?" },
        { x: 520, c: C.teal, label: "corgi FID: scale 10 vs 1" },
        { x: 800, c: C.orange, label: "sharpened class dist power" }
      ]);
      ctrs.hide(0);
      return {
        update: function (t) {
          var f1 = ease(clamp((t - 0.1) / 0.25, 0, 1));
          c1.forEach(function (c) { c.setAttribute("opacity", 0.25 + 0.75 * f1); });
          var f2 = ease(clamp((t - 0.45) / 0.25, 0, 1));
          c2.forEach(function (c) { c.setAttribute("opacity", 0.15 + 0.85 * f2); });
          ctrs.set(["no", "33.0 vs 12.0", "s = 10"]);
          ctrs.hide(ease(clamp((t - 0.6) / 0.2, 0, 1)));
        }
      };
    });  /* ---------- Scene 3: the scale knob trade-off ---------- */
  step("Scene 3 - The scale s trades recall for precision; FID is best at an intermediate scale (Fig 3, Table 4).",
    "s * grad log p(y|x) = grad log p(y|x)^s / Z - guidance at scale s samples from a sharpened classifier distribution",
    function (g) {
      TX(g, 40, 118, "ImageNet 128x128 class-conditional model: quality vs gradient scale", { "font-size": 19, "font-weight": 700, fill: C.ink });
      var x0 = 120, x1 = 880, y0 = 150, y1 = 380;
      function px(s) { return x0 + (s / 10) * (x1 - x0); }
      S("line", { x1: x0, y1: y1, x2: x1, y2: y1, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y1, stroke: C.line, "stroke-width": 1.5 }, g);
      [0, 2, 4, 6, 8, 10].forEach(function (s) {
        TX(g, px(s), y1 + 24, String(s), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      });
      /* curves: FID (cond), precision, recall - Table 3 rows at scales 0, 1, 10 */
      function curve(pts, col, ymap, name, labOff, labX, anchor, labY) {
        var d = pts.map(function (p, i) { return (i ? "L" : "M") + px(p[0]).toFixed(1) + " " + ymap(p[1]).toFixed(1); }).join(" ");
        var path = S("path", { d: d, fill: "none", stroke: col, "stroke-width": 3, "stroke-linecap": "round" }, g);
        var len = 1200;
        path.setAttribute("stroke-dasharray", len);
        var dots = pts.map(function (p) {
          return S("circle", { cx: px(p[0]), cy: ymap(p[1]), r: 5, fill: col }, g);
        });
        var last = pts[pts.length - 1];
        TX(g, labX !== undefined ? labX : px(last[0]) - 8, labY !== undefined ? labY : ymap(last[1]) + labOff, name, { "font-size": 14, "font-weight": 700, fill: col, "text-anchor": anchor || "end" });
        return { path: path, dots: dots };
      }
      function yFid(v) { return y1 - ((v - 0) / 12) * (y1 - y0); }
      function yP(v) { return y1 - ((v - 0.2) / 0.8) * (y1 - y0); }
      var cF = curve([[0, 10.94], [1, 4.59], [10, 9.11]], C.teal, yFid, "FID: 10.94 -> 4.59 -> 9.11", 0, px(1), "middle", 324);
      var cP = curve([[0, 0.69], [1, 0.82], [10, 0.88]], C.red, yP, "precision 0.69 -> 0.88", -12);
      var cR = curve([[0, 0.63], [1, 0.52], [10, 0.32]], C.blue, yP, "recall 0.63 -> 0.32", 24);
      var mid = TX(g, px(3.2), 250, "FID minimum at intermediate scale", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      mid.setAttribute("opacity", 0);
      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "best conditional FID (s=1)" },
        { x: 520, c: C.red, label: "precision at s=10" },
        { x: 800, c: C.blue, label: "recall at s=10" }
      ]);
      ctrs.hide(0);
      return {
        update: function (t) {
          var p = ease(clamp(t / 0.75, 0, 1));
          [cF, cP, cR].forEach(function (c) {
            c.path.setAttribute("stroke-dashoffset", 1200 * (1 - p));
          });
          cF.dots.forEach(function (d, i) { d.setAttribute("opacity", ease(clamp((t - 0.15 - i * 0.2) / 0.1, 0, 1))); });
          mid.setAttribute("opacity", ease(clamp((t - 0.6) / 0.15, 0, 1)));
          ctrs.set(["4.59", "0.88", "0.32"]);
          ctrs.hide(ease(clamp((t - 0.75) / 0.2, 0, 1)));
        }
      };
    });

  /* ---------- Scene 4: architecture ablation ---------- */
  step("Scene 4 - Before guidance: a systematic UNet ablation on ImageNet 128x128 (Table 1).",
    "Every change except residual rescaling helps, and the effects compound; depth is dropped because it hurts training time most",
    function (g) {
      var rows = [
        { name: "depth 4", v: -0.21 },
        { name: "4 heads", v: -0.54 },
        { name: "attn @ 32,16,8", v: -0.72 },
        { name: "BigGAN up/down", v: -1.20 },
        { name: "resblock rescale", v: 0.16 },
        { name: "ALL combined", v: -3.14 }
      ];
      var x0 = 60, zero = 320, sc = 55, bw = 92, gap = 38, labY = zero + 24;
      TX(g, 40, 118, "Change in FID at 700K iterations (Table 1)", { "font-size": 19, "font-weight": 700, fill: C.ink });
      S("line", { x1: x0, y1: zero, x2: 920, y2: zero, stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, 928, zero + 5, "0", { "font-size": 13, fill: C.dim });
      var bars = rows.map(function (r, i) {
        var x = x0 + 20 + i * (bw + gap);
        var col = r.v < 0 ? (i === 5 ? C.teal : C.blue) : C.red;
        var rect = S("rect", { x: x, y: zero, width: bw, height: 0, rx: 3, fill: col }, g);
        var lab = TX(g, x + bw / 2, labY, "", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        var nm = TX(g, x + bw / 2, 372, r.name, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        return { rect: rect, lab: lab, r: r, x: x };
      });
      var note = TX(g, 40, 398, "Baseline FID 15.33; removing AdaGN costs +2.02 (Table 3). 64 channels per head is the wall-clock sweet spot.", { "font-size": 14, fill: C.dim });
      note.setAttribute("opacity", 0);
      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "combined delta, 700K" },
        { x: 520, c: C.blue, label: "baseline FID, 700K" },
        { x: 800, c: C.orange, label: "channels per head (default)" }
      ]);
      ctrs.hide(0);
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var q = ease(clamp((t - 0.08 - i * 0.1) / 0.25, 0, 1));
            var h = Math.abs(b.r.v) * sc * q;
            var y = b.r.v < 0 ? zero - h : zero;
            b.rect.setAttribute("height", h);
            b.rect.setAttribute("y", y);
            b.lab.setAttribute("y", labY);
            b.lab.textContent = q > 0.6 ? (b.r.v > 0 ? "+" : "") + b.r.v.toFixed(2) : "";
          });
          note.setAttribute("opacity", ease(clamp((t - 0.7) / 0.15, 0, 1)));
          ctrs.set(["-3.14", "15.33", "64"]);
          ctrs.hide(ease(clamp((t - 0.78) / 0.2, 0, 1)));
        }
      };
    });  /* ---------- Scene 5: headline scorecard ---------- */
  step("Scene 5 - The headline: guided diffusion beats BigGAN-deep at every ImageNet resolution, with better recall.",
    "Fig 1 shows the 512x512 samples behind FID 3.85; guided recall 0.42-0.59 vs BigGAN-deep 0.28-0.35 (Tables 4-5)",
    function (g) {
      var groups = [
        { res: "128x128", gan: 6.02, ours: [[2.97, C.teal, "ADM-G"]] },
        { res: "256x256", gan: 6.95, ours: [[4.59, C.teal, "ADM-G"], [3.94, C.violet, "+upsampling"]] },
        { res: "512x512", gan: 8.43, ours: [[7.72, C.teal, "ADM-G"], [3.85, C.violet, "+upsampling"]] }
      ];
      var sc = 26, y0 = 150, bw = 46, gap = 14;
      var bars = [];
      groups.forEach(function (gp, gi) {
        var gx = 130 + gi * 290;
        TX(g, gx + 60, y0 - 14, gp.res, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        var all = [{ v: gp.gan, c: C.red, name: "BigGAN-deep" }].concat(gp.ours.map(function (o) { return { v: o[0], c: o[1], name: o[2] }; }));
        all.forEach(function (b, i) {
          var x = gx + i * (bw + gap);
          var h = b.v * sc;
          var rect = S("rect", { x: x, y: y0, width: bw, height: 0, rx: 4, fill: b.c }, g);
          var lab = TX(g, x + bw / 2, y0, "", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
          bars.push({ rect: rect, lab: lab, h: h, v: b.v, i: gi * 3 + i });
        });
        S("line", { x1: gx - 10, y1: y0 + 256, x2: gx + all.length * (bw + gap) + 10, y2: y0 + 256, stroke: C.line, "stroke-width": 1.5 }, g);
      });
      var big = TX(g, 480, 118, "", { "font-size": 19, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      big.textContent = "Diffusion beats GANs - while covering more modes";
      big.setAttribute("opacity", 0);
      var ctrs = makeCounters(g, [
        { x: 200, c: C.violet, label: "best FID @512x512 (Fig 1)" },
        { x: 520, c: C.teal, label: "DDIM steps, still SOTA" },
        { x: 800, c: C.red, label: "BigGAN recall @256 (vs 0.52)" }
      ]);
      ctrs.hide(0);
      return {
        update: function (t) {
          bars.forEach(function (b) {
            var q = ease(clamp((t - 0.06 - b.i * 0.07) / 0.3, 0, 1));
            var h = b.h * q;
            b.rect.setAttribute("height", h);
            b.rect.setAttribute("y", y0 + 256 - h);
            b.lab.setAttribute("y", y0 + 246 - h);
            b.lab.textContent = q > 0.6 ? b.v.toFixed(2) : "";
          });
          big.setAttribute("opacity", ease(clamp((t - 0.62) / 0.15, 0, 1)));
          ctrs.set(["3.85", "25", "0.28"]);
          ctrs.hide(ease(clamp((t - 0.72) / 0.2, 0, 1)));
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
    TX(svg, 40, 54, "Diffusion Models Beat GANs on Image Synthesis", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Dhariwal & Nichol (NeurIPS 2021): steer denoising with scaled classifier gradients - SOTA ImageNet FIDs", { "font-size": 16, fill: C.sub });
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
