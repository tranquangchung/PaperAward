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
  /* ---------- Scene 1: why SRCNN is too slow ---------- */
  step("SRCNN proved learning-based SR works, but it is 18x too slow for video.",
    "ECCV 2016 | Sec. 1-2: bicubic input + wide mapping = 1.32 fps on 240x240 x3",
    function (g) {
      var g0 = S("g", null, g), g1 = S("g", null, g), g2 = S("g", null, g);
      TX(g0, 40, 120, "SRCNN pipeline (x3 upscaling)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      S("rect", { x: 40, y: 135, width: 90, height: 60, rx: 8, fill: C.slate }, g0);
      TX(g0, 85, 162, "LR", { "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      TX(g0, 85, 182, "80x80", { "text-anchor": "middle", "font-size": 13 });
      arrow(g0, 135, 165, 195, 165, C.orange);
      TX(g0, 165, 152, "bicubic", { "text-anchor": "middle", "font-size": 13, fill: C.orange });
      S("rect", { x: 200, y: 135, width: 110, height: 60, rx: 8, fill: C.slate }, g0);
      TX(g0, 255, 162, "HR image", { "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      TX(g0, 255, 182, "240x240", { "text-anchor": "middle", "font-size": 13 });
      arrow(g0, 315, 165, 360, 165, C.sub);
      var convs = ["Conv(9,64,1)", "Conv(5,32,64)", "Conv(5,1,32)"];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 365 + i * 130, y: 135, width: 120, height: 60, rx: 8, fill: C.line, stroke: C.red, "stroke-width": i === 1 ? 2 : 1 }, g0);
        TX(g0, 425 + i * 130, 170, convs[i], { "text-anchor": "middle", "font-size": 14, fill: C.ink });
      }
      TX(g1, 40, 240, "Bottleneck 1: every conv runs on the HR image - cost n^2 times the LR cost.", { fill: C.sub });
      TX(g1, 40, 268, "Bottleneck 2: the wide mapping layer (SRCNN-Ex: 57184 params).", { fill: C.sub });
      TX(g2, 40, 310, "Measured on Intel i7 CPU:", { "font-size": 15, fill: C.dim });
      S("rect", { x: 40, y: 322, width: 60, height: 26, rx: 5, fill: C.red }, g2);
      TX(g2, 112, 341, "SRCNN: 1.32 fps", { fill: C.ink, "font-weight": 700 });
      S("rect", { x: 40, y: 358, width: 60, height: 26, rx: 5, fill: C.line }, g2);
      S("rect", { x: 40, y: 358, width: 600, height: 26, rx: 5, fill: "none", stroke: C.teal, "stroke-dasharray": "6 5" }, g2);
      TX(g2, 112, 377, "real-time video needs 24 fps  (>= 17x speedup)", { fill: C.teal });
      TX(g, 480, 430, "accurate, but 18x too slow", { "text-anchor": "middle", "font-style": "italic", fill: C.dim, "font-size": 17 });
      return { update: function (t) { fade([g0], clamp(t * 2, 0, 1)); fade([g1], clamp((t - 0.25) * 2, 0, 1)); fade([g2], clamp((t - 0.5) * 2, 0, 1)); } };
    });

  /* ---------- Scene 2: learned deconvolution head ---------- */
  step("Change 1: drop bicubic, end with a learned DeConv(9,1,d) of stride n.",
    "Table 1, State 1: 8.7x faster and +0.12 dB on Set5 (32.83 -> 32.95)",
    function (g) {
      var g0 = S("g", null, g), g1 = S("g", null, g), g2 = S("g", null, g);
      TX(g0, 40, 118, "SRCNN: convs at HR size", { "font-size": 15, fill: C.red, "font-weight": 700 });
      var a = ["LR", "bicubic x3", "Conv(9,64,1)", "Conv(5,32,64)", "Conv(5,1,32)", "HR"];
      for (var i = 0; i < a.length; i++) {
        S("rect", { x: 40 + i * 150, y: 130, width: 130, height: 44, rx: 7, fill: i === 1 ? C.line : C.slate, stroke: i === 1 ? C.orange : "none" }, g0);
        TX(g0, 105 + i * 150, 157, a[i], { "text-anchor": "middle", "font-size": 13, fill: C.ink });
        if (i < 5) arrow(g0, 40 + i * 150 + 132, 152, 40 + i * 150 + 148, 152, C.dim);
      }
      TX(g0, 40, 218, "FSRCNN: convs at LR size, head upsamples", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      var b = ["LR", "Conv(9,64,1)", "Conv(5,32,64)", "Conv(5,1,32)", "DeConv(9,1,32)", "HR"];
      for (var j = 0; j < b.length; j++) {
        S("rect", { x: 40 + j * 150, y: 230, width: 130, height: 44, rx: 7, fill: j === 4 ? C.teal : C.slate }, g0);
        TX(g0, 105 + j * 150, 252, b[j], { "text-anchor": "middle", "font-size": 12, fill: j === 4 ? "#04231c" : C.ink, "font-weight": j === 4 ? 700 : 400 });
        TX(g0, 105 + j * 150, 268, j === 4 ? "stride = n" : "", { "text-anchor": "middle", "font-size": 11, fill: "#04231c" });
        if (j < 5) arrow(g0, 40 + j * 150 + 132, 252, 40 + j * 150 + 148, 252, C.dim);
      }
      TX(g1, 40, 320, "Reversed view: a stride-n conv downscaler - so 9x9 kernels match SRCNN's first layer.", { fill: C.sub });
      TX(g1, 40, 348, "Kernels must be learned and diverse: uniform ones lose 0.9 dB on Set5.", { fill: C.sub });
      S("rect", { x: 40, y: 368, width: 430, height: 40, rx: 8, fill: C.line }, g2);
      TX(g2, 255, 394, "57184 -> 58976 params | 8.7x | +0.12 dB", { "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      TX(g, 480, 430, "upsampling becomes just another learned layer", { "text-anchor": "middle", "font-style": "italic", fill: C.dim, "font-size": 17 });
      return { update: function (t) { fade([g0], clamp(t * 1.8, 0, 1)); fade([g1], clamp((t - 0.3) * 2, 0, 1)); fade([g2], clamp((t - 0.6) * 2.5, 0, 1)); } };
    });

  /* ---------- Scene 3: hourglass ---------- */
  step("Changes 2+3: shrink-map-expand hourglass with small, deep 3x3 mappings.",
    "Table 1, final: FSRCNN(56,12,4) - 12464 params, 41.3x faster, 33.06 dB",
    function (g) {
      var g0 = S("g", null, g), g1 = S("g", null, g), g2 = S("g", null, g);
      var layers = [
        { x: 60, w: 110, h: 150, t: "Conv(5,d,1)", s: "feature extraction" },
        { x: 210, w: 60, h: 90, t: "Conv(1,s,d)", s: "shrinking" },
        { x: 310, w: 70, h: 70, t: "m x Conv(3,s,s)", s: "mapping" },
        { x: 420, w: 60, h: 90, t: "Conv(1,d,s)", s: "expanding" },
        { x: 520, w: 110, h: 150, t: "DeConv(9,1,d)", s: "stride n" }
      ];
      for (var i = 0; i < layers.length; i++) {
        var L = layers[i];
        S("rect", { x: L.x, y: 240 - L.h / 2, width: L.w, height: L.h, rx: 8, fill: i === 4 ? C.teal : C.slate }, g0);
        TX(g0, L.x + L.w / 2, 240 + L.h / 2 + 22, L.t, { "text-anchor": "middle", "font-size": 13, fill: C.ink });
        TX(g0, L.x + L.w / 2, 240 + L.h / 2 + 40, L.s, { "text-anchor": "middle", "font-size": 12, fill: C.dim });
        if (i < 4) {
          TX(g0, L.x + L.w + 20, 240 - L.h / 2 - 8, "PReLU", { "text-anchor": "middle", "font-size": 11, fill: C.violet });
          arrow(g0, L.x + L.w + 4, 240, layers[i + 1].x - 4, 240, C.dim);
        }
      }
      TX(g1, 40, 112, "Hourglass: narrow middle makes the mapping convs cheap;", { fill: C.sub });
      TX(g1, 40, 136, "dropping the expanding layer costs 0.3 dB on Set5.", { fill: C.sub });
      TX(g1, 600, 130, "57184", { "font-size": 30, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      arrow(g1, 650, 146, 695, 146, C.dim);
      TX(g1, 755, 130, "12464", { "font-size": 30, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g1, 705, 172, "parameters", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      S("rect", { x: 40, y: 372, width: 420, height: 42, rx: 8, fill: C.line }, g2);
      TX(g2, 250, 399, "33.06 dB on Set5 x3  (+0.23 over SRCNN-Ex)", { "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      TX(g, 480, 430, "depth, not width, carries the non-linearity", { "text-anchor": "middle", "font-style": "italic", fill: C.dim, "font-size": 17 });
      return { update: function (t) { fade([g0], clamp(t * 1.6, 0, 1)); fade([g1], clamp((t - 0.35) * 2, 0, 1)); fade([g2], clamp((t - 0.65) * 2.5, 0, 1)); } };
    });

  /* ---------- Scene 4: tune d,s,m + transfer ---------- */
  step("Tune the three sensitive variables; then reuse one backbone for every factor.",
    "Table 2 + Fig. 4/6: FSRCNN-s = 3937 params at 24.7 fps on a generic CPU",
    function (g) {
      var g0 = S("g", null, g), g1 = S("g", null, g), g2 = S("g", null, g);
      TX(g0, 40, 118, "Table 2 (Set5 PSNR, 91-image):", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var rows = [["d=48,s=12", "32.87", "32.88", "33.08"], ["d=56,s=12", "33.00", "32.97", "33.16"], ["d=48,s=16", "32.95", "33.10", "33.18"], ["d=56,s=16", "33.01", "33.12", "33.17"]];
      TX(g0, 300, 148, "m=2", { "font-size": 13, fill: C.dim }); TX(g0, 380, 148, "m=3", { "font-size": 13, fill: C.dim }); TX(g0, 460, 148, "m=4", { "font-size": 13, fill: C.dim });
      for (var r = 0; r < 4; r++) {
        TX(g0, 40, 176 + r * 28, rows[r][0], { "font-size": 14, fill: C.sub });
        for (var c = 0; c < 3; c++) {
          var best = (r === 1 && c === 2);
          TX(g0, 300 + c * 80, 176 + r * 28, rows[r][c + 1], { "font-size": 14, fill: best ? C.teal : C.ink, "font-weight": best ? 700 : 400 });
        }
      }
      TX(g1, 560, 118, "One backbone, many heads:", { "font-size": 15, "font-weight": 700, fill: C.ink });
      S("rect", { x: 560, y: 132, width: 150, height: 56, rx: 8, fill: C.slate }, g1);
      TX(g1, 635, 156, "Conv layers", { "text-anchor": "middle", "font-size": 13, fill: C.ink });
      TX(g1, 635, 174, "(shared)", { "text-anchor": "middle", "font-size": 12, fill: C.dim });
      var heads = [["stride 2", 210], ["stride 3", 270], ["stride 4", 330]];
      for (var h = 0; h < 3; h++) {
        arrow(g1, 715, 160, 780, heads[h][1], C.violet);
        S("rect", { x: 785, y: heads[h][1] - 20, width: 130, height: 40, rx: 7, fill: C.teal }, g1);
        TX(g1, 850, heads[h][1] + 5, "DeConv " + heads[h][0], { "text-anchor": "middle", "font-size": 13, fill: "#04231c", "font-weight": 700 });
      }
      TX(g1, 560, 380, "x3 -> x2 by fine-tuning only the head:", { fill: C.sub });
      TX(g1, 560, 404, "converges in hours, same quality.", { fill: C.sub });
      S("rect", { x: 40, y: 300, width: 460, height: 66, rx: 8, fill: C.line }, g2);
      TX(g2, 270, 326, "FSRCNN-s = FSRCNN(32,5,1): 3937 params", { "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      TX(g2, 270, 350, "24.7 fps in C++ on Intel i7 - real-time", { "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      TX(g, 480, 430, "the head is the only factor-dependent part", { "text-anchor": "middle", "font-style": "italic", fill: C.dim, "font-size": 17 });
      return { update: function (t) { fade([g0], clamp(t * 1.8, 0, 1)); fade([g1], clamp((t - 0.3) * 2, 0, 1)); fade([g2], clamp((t - 0.6) * 2.5, 0, 1)); } };
    });

  /* ---------- Scene 5: headline ---------- */
  step("Headline: 41.3x faster than SRCNN-Ex and more accurate at the same time.",
    "Tables 3-4: fastest learned SR at x2/x3/x4; SCN only ahead at x4 (30.86 vs 30.71)",
    function (g) {
      var g0 = S("g", null, g), g1 = S("g", null, g), g2 = S("g", null, g);
      TX(g0, 40, 116, "Set5 x3 - time per image (s, log-ish bars):", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var bars = [["SRF", 1.7, 32.73, C.slate], ["SRCNN-Ex", 1.3, 32.83, C.slate], ["SCN", 1.8, 33.04, C.slate], ["FSRCNN", 0.027, 33.06, C.teal]];
      for (var i = 0; i < bars.length; i++) {
        var w = 40 + bars[i][1] * 180;
        S("rect", { x: 200, y: 132 + i * 40, width: w, height: 26, rx: 5, fill: bars[i][3] }, g0);
        TX(g0, 190, 150 + i * 40, bars[i][0], { "text-anchor": "end", "font-size": 14, fill: C.ink });
        TX(g0, 208 + w, 150 + i * 40, bars[i][1] + " s | " + bars[i][2] + " dB", { "font-size": 13, fill: bars[i][3] === C.teal ? C.teal : C.sub });
      }
      TX(g1, 40, 330, "41.3x", { "font-size": 44, "font-weight": 800, fill: C.teal });
      TX(g1, 40, 356, "faster than SRCNN-Ex", { "font-size": 14, fill: C.dim });
      TX(g1, 330, 330, "33.06", { "font-size": 44, "font-weight": 800, fill: C.ink });
      TX(g1, 330, 356, "dB Set5 x3 (+0.23)", { "font-size": 14, fill: C.dim });
      TX(g1, 620, 330, "24.7", { "font-size": 44, "font-weight": 800, fill: C.orange });
      TX(g1, 620, 356, "fps real-time (FSRCNN-s)", { "font-size": 14, fill: C.dim });
      S("rect", { x: 40, y: 380, width: 560, height: 36, rx: 8, fill: C.line }, g2);
      TX(g2, 320, 404, "Set5 x2 best reported: 37.00 dB (SCN 36.93)", { "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      TX(g, 480, 430, "same accuracy, 41x less time", { "text-anchor": "middle", "font-style": "italic", fill: C.dim, "font-size": 17 });
      return { update: function (t) { fade([g0], clamp(t * 1.6, 0, 1)); fade([g1], clamp((t - 0.4) * 2, 0, 1)); fade([g2], clamp((t - 0.7) * 2.5, 0, 1)); } };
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
    TX(svg, 40, 54, "Accelerating the Super-Resolution Convolutional Neural Network (FSRCNN)", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Dong, Loy & Tang (ECCV 2016): learned deconvolution head + shrink-map-expand make SRCNN 41x faster", { "font-size": 16, fill: C.sub });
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
