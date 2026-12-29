/* OpenResearcher: A Fully Open Pipeline for Long-Horizon Deep Research Trajectory Synthesis (Li et al., EMNLP 2026) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/openresearcher-emnlp2026.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function bullets(g, x, y, lines, color, fs, dy) {
    for (var i = 0; i < lines.length; i++) {
      TX(g, x, y + i * (dy || 30), lines[i], { "font-size": fs || 15, fill: color || C.sub });
    }
  }
  function xmark(g, x, y, r) {
    S("line", { x1: x - r, y1: y - r, x2: x + r, y2: y + r, stroke: C.red, "stroke-width": 3 }, g);
    S("line", { x1: x - r, y1: y + r, x2: x + r, y2: y - r, stroke: C.red, "stroke-width": 3 }, g);
  }
  function hbar(g, x, y, wMax, val, vmax, color, label) {
    var w = Math.max(4, wMax * val / vmax);
    S("rect", { x: x, y: y, width: w, height: 24, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 10, y + 17, val.toFixed(1), { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 17, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }

  // ---- Scene 1: the tension ----
  step("Super-resolution: depth helps, but it costs", "step 1 / 6  -  Image Super-Resolution via Deep Recursive Residual Network (Tai et al.; CVPR 2017)", function (g) {
    panel(g, 60, 96, 400, 210, "the task: single-image SR", C.teal);
    bullets(g, 80, 146, [
      "LR photo -> HR photo, 2x to 4x larger",
      "bicubic upscale: soft edges, mushy text",
      "trained on only 291 images!",
      "tiny data -> big models overfit",
    ], C.sub, 13.5, 30);
    panel(g, 500, 96, 400, 210, "the tension: depth", C.orange);
    bullets(g, 520, 146, [
      "SRCNN (3 layers): decent",
      "VDSR (20 layers): much stronger",
      "deeper keeps winning (Fig. 9)",
      "but deep nets cost params + stability",
    ], C.sub, 13.5, 30);
    var by = 350;
    S("rect", { x: 60, y: by, width: 840, height: 60, rx: 10, fill: C.panel }, g);
    TX(g, 480, by + 26, "DRRN (CVPR 2017): 52 convolutional layers,", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
    TX(g, 480, by + 48, "with just 297K parameters - depth that does not cost storage", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
  });

  // ---- Scene 2: global residual ----
  step("Global residual: paint only the missing detail", "step 2 / 6  -  Image Super-Resolution via Deep Recursive Residual Network (Tai et al.; CVPR 2017)", function (g) {
    function box(x, y, w, h, lines, color) {
      S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel, stroke: color || C.line }, g);
      for (var i = 0; i < lines.length; i++) {
        TX(g, x + w / 2, y + h / 2 + 6 + (i - (lines.length - 1) / 2) * 20, lines[i], { "font-size": 14, "text-anchor": "middle", fill: C.ink });
      }
    }
    box(40, 180, 130, 64, ["LR image"]);
    box(230, 180, 170, 64, ["bicubic", "upsample  =  x"]);
    box(470, 162, 240, 100, ["DRRN core", "recursive blocks + fRec", "->  residual  r"]);
    S("circle", { cx: 775, cy: 212, r: 22, fill: C.panel, stroke: C.line }, g);
    TX(g, 775, 219, "+", { "font-size": 22, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
    box(820, 180, 110, 64, ["HR out  y"]);
    arrow(g, 170, 212, 226, 212, C.dim);
    arrow(g, 400, 212, 466, 212, C.dim);
    arrow(g, 710, 212, 749, 212, C.dim);
    arrow(g, 797, 212, 816, 212, C.dim);
    // global identity branch under the core
    arrow(g, 315, 244, 315, 300, C.purple);
    arrow(g, 315, 300, 775, 300, C.purple);
    arrow(g, 775, 300, 775, 238, C.purple);
    TX(g, 545, 292, "global identity: the upsampled image is added back for free", { "font-size": 13.5, fill: C.purple, "text-anchor": "middle" });
    TX(g, 60, 352, "r = HR - x is mostly zeros, so the net only learns the missing high-frequency detail", { "font-size": 14.5, fill: C.sub });
    TX(g, 60, 378, "y = fRec(RB(RB-1(...(R1(x))...))) + x        (Eq. 9)", { "font-size": 14.5, fill: C.ink });
    var by = 410;
    S("rect", { x: 60, y: by, width: 840, height: 56, rx: 10, fill: C.panel }, g);
    TX(g, 480, by + 34, "VDSR's trick - DRRN keeps it, then makes the residual net 52 layers deep", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
  });

  // ---- Scene 3: recursive multi-path block ----
  step("Recursive block: one weight set, U shortcut units", "step 3 / 6  -  Image Super-Resolution via Deep Recursive Residual Network (Tai et al.; CVPR 2017)", function (g) {
    panel(g, 60, 96, 400, 240, "chain mode (ResNet-style)", C.red);
    bullets(g, 80, 146, [
      "each unit adds its own input",
      "H_u depends on H_(u-1) only",
      "one long path H_0 -> H_U",
      "gradients fade as depth grows",
    ], C.sub, 13.5, 30);
    xmark(g, 380, 120, 10);
    panel(g, 500, 96, 400, 240, "DRRN multi-path mode", C.teal);
    bullets(g, 520, 146, [
      "one conv f_b  ->  feature H_0",
      "every unit adds the SAME H_0",
      "all U units share weights W",
      "U parallel identity paths",
    ], C.sub, 13.5, 30);
    TX(g, 520, 300, "Eq. 4:   H_u = F(H_(u-1), W) + H_0", { "font-size": 16, "font-weight": 700, fill: C.teal });
    var by = 380;
    S("rect", { x: 60, y: by, width: 840, height: 60, rx: 10, fill: C.panel }, g);
    TX(g, 480, by + 26, "shared weights = recursive learning; every shortcut back to H_0 =", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
    TX(g, 480, by + 48, "multi-path structure - easier gradients, less overfitting on 291 images", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
  });  // ---- Scene 4: the depth formula ----
  step("Depth formula: d = (1 + 2U) x B + 1", "step 4 / 6  -  Image Super-Resolution via Deep Recursive Residual Network (Tai et al.; CVPR 2017)", function (g) {
    TX(g, 480, 140, "d = (1 + 2U) x B + 1", { "font-size": 30, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
    TX(g, 480, 172, "1 first conv per block  +  2U residual layers  +  1 reconstruction layer      (Eq. 7)", { "font-size": 14.5, "text-anchor": "middle", fill: C.sub });
    function card(x, title, tc, lines) {
      panel(g, x, 210, 270, 150, title, tc);
      bullets(g, x + 20, 210 + 62, lines, C.sub, 13.5, 28);
    }
    card(60, "B1U25  (fully recursive)", C.teal, ["52 layers", "297K parameters", "U = 25 shared units", "the champion model"]);
    card(345, "B3U8  (normal stacking)", C.orange, ["52 layers", "1,182K parameters", "3 blocks x 8 units", "no extreme sharing"]);
    card(630, "B17U1  (no recursion)", C.red, ["52 layers", "7,375K parameters", "17 plain blocks", "storage-heavy baseline"]);
    var by = 400;
    S("rect", { x: 60, y: by, width: 840, height: 60, rx: 10, fill: C.panel }, g);
    TX(g, 480, by + 26, "raising U is free - weights are shared;  raising B buys depth the", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
    TX(g, 480, by + 48, "expensive way.  VDSR is literally the special case U = 0.", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
  });

  // ---- Scene 5: parameters at equal depth ----
  step("Same 52 layers, up to 25x fewer parameters", "step 5 / 6  -  Image Super-Resolution via Deep Recursive Residual Network (Tai et al.; CVPR 2017)", function (g) {
    TX(g, 60, 120, "parameters at depth d = 52   (x3 on Set5, Fig. 6)", { "font-size": 17, "font-weight": 700, fill: C.ink });
    function bar(x, y, wMax, val, vmax, color, lab, name) {
      var w = Math.max(4, wMax * val / vmax);
      S("rect", { x: x, y: y, width: w, height: 26, rx: 5, fill: color, opacity: 0.75 }, g);
      TX(g, x + w + 10, y + 18, lab, { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, x - 10, y + 18, name, { "font-size": 13.5, fill: C.sub, "text-anchor": "end" });
    }
    bar(320, 150, 400, 297, 7500, C.teal, "297K", "B1U25  (recursive)");
    bar(320, 210, 400, 1182, 7500, C.orange, "1,182K", "B3U8  (normal)");
    bar(320, 270, 400, 7375, 7500, C.red, "7,375K", "B17U1  (no recursion)");
    TX(g, 60, 350, "yet accuracy is identical:  34.03 dB  /  34.04 dB  /  34.03 dB PSNR", { "font-size": 15.5, fill: C.sub });
    TX(g, 60, 376, "recursion matches the others with 4x - 25x less storage", { "font-size": 14.5, fill: C.dim });
    var by = 410;
    S("rect", { x: 60, y: by, width: 840, height: 56, rx: 10, fill: C.panel }, g);
    TX(g, 480, by + 34, "on 291 training images, storage - not accuracy - was the bottleneck", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
  });

  // ---- Scene 6: headline results ----
  step("Best on every benchmark (Tables 2 & 3)", "step 6 / 6  -  Image Super-Resolution via Deep Recursive Residual Network (Tai et al.; CVPR 2017)", function (g) {
    TX(g, 60, 120, "PSNR (dB), Set5 x2 - bar lengths scaled above 37.0", { "font-size": 17, "font-weight": 700, fill: C.ink });
    function bar(x, y, wMax, val, vmax, color, lab, name) {
      var w = Math.max(4, wMax * val / vmax);
      S("rect", { x: x, y: y, width: w, height: 26, rx: 5, fill: color, opacity: 0.75 }, g);
      TX(g, x + w + 10, y + 18, lab, { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, x - 10, y + 18, name, { "font-size": 13.5, fill: C.sub, "text-anchor": "end" });
    }
    bar(320, 150, 230, (37.53 - 37) * 10, 7.5, C.blue, "37.53", "VDSR (2016)");
    bar(320, 200, 230, (37.63 - 37) * 10, 7.5, C.blue, "37.63", "DRCN (2016)");
    bar(320, 250, 230, (37.66 - 37) * 10, 7.5, C.teal, "37.66", "DRRN B1U9");
    bar(320, 300, 230, (37.74 - 37) * 10, 7.5, C.teal, "37.74", "DRRN B1U25");
    panel(g, 640, 140, 260, 190, "also new SOTA", C.teal);
    bullets(g, 660, 196, [
      "Urban100: +0.47 / +0.38",
      "+0.26 dB at x2 / x3 / x4",
      "IFC 8.671 vs 8.569 (VDSR)",
      "best in every Table 2 cell",
    ], C.sub, 13, 28);
    var by = 400;
    S("rect", { x: 60, y: by, width: 840, height: 60, rx: 10, fill: C.panel }, g);
    TX(g, 480, by + 26, "B1U25: 52 layers, 297K parameters - and the best PSNR and SSIM", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
    TX(g, 480, by + 48, "on Set5, Set14, BSD100 and Urban100 at every scale factor", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
  });  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["Super-resolution: depth helps, but it costs", "Global residual: paint only the missing detail", "Recursive block: one weight set, U shortcut units", "Depth formula: d = (1 + 2U) x B + 1", "Same 52 layers, up to 25x fewer parameters", "Best on every benchmark (Tables 2 & 3)"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Image Super-Resolution via Deep Recursive Residual Network (Tai et al.; CVPR 2017)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
      return s;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (cleanup) cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();