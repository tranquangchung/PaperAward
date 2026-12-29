/* Monodepth2: Digging into Self-Supervised Monocular Depth Prediction (Godard et al., ICCV 2019) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/monodepth2-iccv2019.js"></script>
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
  /* bar with explicit value text and lo/hi scale */
  function hb2(g, x, y, wMax, val, lo, hi, color, label, txt) {
    var f = clamp((val - lo) / (hi - lo), 0.02, 1);
    var w = Math.max(4, wMax * f);
    S("rect", { x: x, y: y, width: w, height: 22, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 8, y + 16, txt, { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 16, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }  step("No depth labels anywhere: the network must reconstruct neighbouring frames to learn geometry.", "", function (g) {
    panel(g, 50, 110, 400, 350, "The setup", C.teal);
    bullets(g, 75, 170, [
      "Only video: no depth annotations,",
      "no LiDAR, no stereo rig labels.",
      "",
      "A depth network predicts disparity",
      "for the target frame It.",
      "A pose network predicts the relative",
      "camera motion between frames.",
      "",
      "Warping neighbours by pose + depth",
      "and comparing pixels gives the",
      "only training signal: reconstruction."
    ], C.sub, 15, 27);

    panel(g, 480, 110, 430, 350, "Training pipeline", C.blue);
    var fr = [["I(t-1)", 510], ["I(t)", 655], ["I(t+1)", 800]];
    for (var i = 0; i < 3; i++) {
      S("rect", { x: fr[i][1], y: 155, width: 85, height: 40, rx: 6, fill: i === 1 ? "#1d2a38" : C.panel, stroke: i === 1 ? C.teal : C.line }, g);
      TX(g, fr[i][1] + 42, 180, fr[i][0], { "font-size": 15, fill: i === 1 ? C.teal : C.sub, "text-anchor": "middle", "font-weight": 700 });
    }
    arrow(g, 552, 200, 590, 235, C.dim);
    arrow(g, 697, 200, 660, 235, C.dim);
    arrow(g, 842, 200, 700, 235, C.dim);
    S("rect", { x: 520, y: 240, width: 170, height: 44, rx: 8, fill: C.panel, stroke: C.line }, g);
    TX(g, 605, 258, "Pose network", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
    TX(g, 605, 276, "6-channel input, R + t", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    S("rect", { x: 705, y: 240, width: 185, height: 44, rx: 8, fill: C.panel, stroke: C.line }, g);
    TX(g, 797, 258, "Depth network", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
    TX(g, 797, 276, "ResNet-18 + U-Net decoder", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 605, 290, 640, 330, C.dim);
    arrow(g, 797, 290, 760, 330, C.dim);
    S("rect", { x: 545, y: 335, width: 330, height: 44, rx: 8, fill: C.panel, stroke: C.line }, g);
    TX(g, 710, 353, "Warp neighbours towards I(t)", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
    TX(g, 710, 371, "bilinear sampling by pose + disparity", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 710, 384, 710, 404, C.dim);
    TX(g, 710, 428, "pe = 0.85/2 (1 - SSIM) + 0.15 |I(a) - I(b)|", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 710, 450, "summed over both neighbouring frames", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  });

  step("A pixel occluded in one view can never match there - averaging the impossible error forces fake depth.", "", function (g) {
    panel(g, 50, 110, 420, 300, "Baseline: sum over views", C.red);
    var names = ["I(t-1)", "I(t)", "I(t+1)"];
    for (var i = 0; i < 3; i++) {
      S("rect", { x: 80 + i * 125, y: 155, width: 100, height: 46, rx: 6, fill: C.panel, stroke: i === 1 ? C.teal : C.line }, g);
      TX(g, 130 + i * 125, 183, names[i], { "font-size": 15, fill: i === 1 ? C.teal : C.sub, "text-anchor": "middle" });
    }
    arrow(g, 130, 205, 190, 245, C.dim);
    arrow(g, 380, 205, 320, 245, C.dim);
    TX(g, 250, 268, "match pixel P in both views", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    xmark(g, 352, 224, 9);
    bullets(g, 80, 310, [
      "P is occluded in I(t+1): that match",
      "is impossible, yet it still counts.",
      "The network invents a depth that makes",
      "something appear -> blurred edges,",
      "ghosting, texture-copy artifacts."
    ], C.sub, 14, 24);

    panel(g, 500, 110, 410, 300, "Minimum reprojection (Eqn 4)", C.teal);
    for (var j = 0; j < 3; j++) {
      S("rect", { x: 530 + j * 125, y: 155, width: 100, height: 46, rx: 6, fill: C.panel, stroke: j === 1 ? C.teal : C.line }, g);
      TX(g, 580 + j * 125, 183, names[j], { "font-size": 15, fill: j === 1 ? C.teal : C.sub, "text-anchor": "middle" });
    }
    arrow(g, 580, 205, 660, 245, C.teal);
    arrow(g, 830, 205, 750, 245, C.dim);
    xmark(g, 795, 225, 9);
    TX(g, 700, 268, "keep only the view where P is visible", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
    bullets(g, 530, 310, [
      "Lp = min over t' of  pe(It, It'->t)",
      "Occluded views contribute nothing.",
      "Each pixel is explained by whichever",
      "neighbour actually shows it:",
      "sharp occlusion boundaries."
    ], C.sub, 14, 24);

    S("rect", { x: 50, y: 430, width: 860, height: 50, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 480, 461, "KITTI Abs Rel with this one change:  0.140  ->  0.122   (Table 2a)", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
  });

  step("Pixels that look identical across frames carry no depth information - mask them out automatically.", "", function (g) {
    panel(g, 50, 110, 420, 290, "Co-moving object", C.orange);
    bullets(g, 75, 165, [
      "Driving alongside a truck at the same",
      "speed: those pixels never change",
      "between frames. Any depth explains",
      "them, so the loss never objects.",
      "",
      "At test time they collapse into",
      "holes of infinite depth over",
      "exactly the moving vehicles."
    ], C.sub, 14, 25);

    panel(g, 500, 110, 410, 290, "Static camera", C.orange);
    bullets(g, 525, 165, [
      "The car idles at a traffic light:",
      "every pixel in the frame is",
      "identical across neighbouring",
      "frames.",
      "",
      "The whole frame is uninformative,",
      "yet the baseline still trains on",
      "it - and gets stuck."
    ], C.sub, 14, 25);

    S("rect", { x: 50, y: 418, width: 860, height: 62, rx: 10, fill: C.panel, stroke: C.teal }, g);
    TX(g, 480, 443, "Auto-mask (Eqn 5):  mu = 1  only where  min pe(It, It'->t)  <  min pe(It, It')", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 480, 467, "If warping does not beat the unwarped image, the pixel is dropped - no detector, no threshold.", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  });  step("Upsample every scale before the loss: gradients at input resolution finally shape sharp edges.", "", function (g) {
    panel(g, 50, 110, 560, 340, "Architecture + recipe", C.blue);
    var boxes = [
      ["Target frame 640 x 192", 80, 160, C.line],
      ["ResNet-18 encoder  (ImageNet-pretrained, 11M params)", 80, 218, C.line],
      ["U-Net decoder with skips -> disparity at 1/2, 1/4, 1/32", 80, 276, C.line],
      ["Upsample ALL scales to input resolution", 80, 334, C.teal],
      ["Photometric + smoothness losses computed at 640 x 192", 80, 392, C.teal]
    ];
    for (var i = 0; i < boxes.length; i++) {
      S("rect", { x: boxes[i][1], y: boxes[i][2], width: 500, height: 44, rx: 8, fill: C.panel, stroke: boxes[i][3] }, g);
      TX(g, 330, boxes[i][2] + 27, boxes[i][0], { "font-size": 14, fill: i >= 3 ? C.teal : C.sub, "text-anchor": "middle" });
      if (i < boxes.length - 1) arrow(g, 330, boxes[i][2] + 48, 330, boxes[i + 1][2] - 4, C.dim);
    }

    panel(g, 640, 110, 270, 340, "Training cost", C.purple);
    bullets(g, 665, 165, [
      "Adam, 20 epochs,",
      "batch size 12",
      "",
      "lr 1e-4, dropping to",
      "1e-5 at epoch 15",
      "",
      "39,810 KITTI triplets",
      "(static frames removed)",
      "",
      "8-15 hours on one",
      "Titan Xp per model"
    ], C.sub, 14, 25);

    S("rect", { x: 50, y: 468, width: 860, height: 26, rx: 6, fill: "none" }, g);
    TX(g, 480, 487, "Low-res losses: bilinear gradients never reach the edges -> texture-copy artifacts. Full-res losses fix both.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
  });

  step("A 2017-era self-supervised recipe now beats every prior unsupervised depth model on KITTI.", "", function (g) {
    panel(g, 50, 110, 860, 350, "KITTI Eigen split - Abs Rel (lower is better)", C.teal);
    var rows = [
      ["Zhou et al. (M)", 0.183, C.dim],
      ["EPC++ (M)", 0.141, C.dim],
      ["Baseline, no fixes (M)", 0.140, C.red],
      ["Monodepth2, no pretrain (M)", 0.132, C.blue],
      ["Monodepth2 (M)", 0.115, C.teal],
      ["Monodepth2 (S)", 0.109, C.teal],
      ["Monodepth2 (MS)", 0.106, C.teal],
      ["DORN (LiDAR-supervised)", 0.072, C.purple]
    ];
    var y0 = 160;
    for (var i = 0; i < rows.length; i++) {
      hb2(g, 320, y0 + i * 37, 440, rows[i][1], 0, 0.20, rows[i][2], rows[i][0], rows[i][1].toFixed(3));
    }
    TX(g, 80, 470, "(M) monocular, (S) stereo, (MS) joint multi-view. No labels used except for DORN.", { "font-size": 13, fill: C.dim });
  });

  step("Each fix contributes, and the recipe transfers: best KITTI numbers and best Make3D generalization.", "", function (g) {
    panel(g, 50, 110, 430, 340, "Ablation (Table 2a): Abs Rel", C.blue);
    var ab = [
      ["Baseline", 0.140, C.red],
      ["+ min reprojection", 0.122, C.orange],
      ["+ auto-masking", 0.124, C.orange],
      ["Full model", 0.115, C.teal]
    ];
    for (var i = 0; i < ab.length; i++) {
      hb2(g, 300, 170 + i * 44, 130, ab[i][1], 0.10, 0.15, ab[i][2], ab[i][0], ab[i][1].toFixed(3));
    }
    bullets(g, 75, 370, [
      "min reprojection = biggest single gain;",
      "removing any component hurts.",
      "Full-res multi-scale buys sharpness."
    ], C.sub, 13, 22);

    panel(g, 510, 110, 400, 340, "Make3D, trained on KITTI only", C.purple);
    var mk = [
      ["Zhou et al. (M)", 0.383, C.dim],
      ["DDVO (M)", 0.387, C.dim],
      ["Monodepth2 (M)", 0.322, C.teal]
    ];
    for (var j = 0; j < mk.length; j++) {
      hb2(g, 700, 175 + j * 48, 120, mk[j][1], 0.28, 0.42, mk[j][2], mk[j][0], mk[j][1].toFixed(3));
    }
    bullets(g, 535, 340, [
      "Different sensor, different streets:",
      "the loss-level fixes transfer,",
      "closing 0.065 Abs Rel on the best rival."
    ], C.sub, 13, 22);

    TX(g, 480, 480, "Headline: MS model, 0.106 Abs Rel on KITTI - sharpest self-supervised depth of its time.", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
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
      headTx.textContent = ["Learning depth from video alone", "Averaging over occluded views breaks depth", "Auto-masking: drop the uninformative pixels", "The full-resolution multi-scale recipe", "KITTI: monocular closes the gap", "Sharpest depth, best numbers, every fix counts"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Monodepth2 (Godard et al.; ICCV 2019)";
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