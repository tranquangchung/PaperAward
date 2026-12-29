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

// Scene 1: why pure Mamba fails on images
step("Why pure Mamba loses on images", "Causal scanning was built for language, not for pixels.", function (g) {
  panel(g, 50, 95, 415, 205, "the causal scan", C.red);
  bullets(g, 75, 165, [
    "pixels have no sequential order -",
    "left-to-right masking throws away half",
    "the neighborhood for no reason",
    "one forward pass cannot see global context",
    "so ViTs and CNNs still won every task"
  ], C.sub, 14, 24);
  panel(g, 495, 95, 415, 205, "the bidirectional patch", C.orange);
  bullets(g, 520, 165, [
    "Vim / VMamba scan both directions",
    "but the whole sequence must finish",
    "before any prediction - big latency",
    "extra complexity, training risk,",
    "and not always better accuracy"
  ], C.sub, 14, 24);
  TX(g, 480, 128, "VS", { fill: C.dim, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
  S("rect", { x: 60, y: 330, width: 840, height: 55, rx: 10, fill: C.panel }, g);
  TX(g, 480, 352, "MambaVision's answer: redesign the block itself -", { fill: C.ink, "font-size": 15, "text-anchor": "middle" });
  TX(g, 480, 374, "not the pipeline around it - so Mamba wins on accuracy AND throughput", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
  TX(g, 480, 420, "VMamba-T: 82.6% at 1282 img/s    -    ConvNeXt-T: 82.0% at 3196 img/s    -    MambaVision-T: 82.3% at 6298 img/s", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
});

// Scene 2: macro architecture
step("The layout: CNN front, hybrid tail", "Stages 1-2 stay convolutional; stages 3-4 go half Mamba, half attention.", function (g) {
  function box(x, w, t1, l1, l2, col) {
    S("rect", { x: x, y: 110, width: w, height: 120, rx: 10, fill: "none", stroke: col, "stroke-width": 2 }, g);
    TX(g, x + w / 2, 150, t1, { fill: col, "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
    TX(g, x + w / 2, 180, l1, { fill: C.sub, "font-size": 12.5, "text-anchor": "middle" });
    TX(g, x + w / 2, 202, l2 || "", { fill: col === C.purple ? C.teal : C.sub, "font-size": 12.5, "text-anchor": "middle" });
  }
  box(50, 265, "stem + stages 1-2: CNN", "3x3 conv stem,", "residual conv blocks", C.blue);
  arrow(g, 322, 170, 343, 170, C.dim);
  box(350, 290, "stages 3-4: hybrid", "N/2 MambaVision mixers,", "then N/2 windowed attention", C.purple);
  arrow(g, 647, 170, 668, 170, C.dim);
  box(675, 235, "pool + head", "2D avg pool", "+ linear", C.teal);
  bullets(g, 70, 290, [
    "CNNs grind the high-resolution early features fastest - the opposite of EfficientVMamba",
    "expensive mixers only appear at H/16 and H/32, where tokens are few",
    "each late stage: N/2 MambaVision layers, then N/2 self-attention layers",
    "windows of 14 (stage 3) and 7 (stage 4) tokens keep attention cheap"
  ], C.sub, 14, 26);
  S("rect", { x: 60, y: 415, width: 840, height: 50, rx: 10, fill: C.panel }, g);
  TX(g, 480, 437, "trained 300 epochs on 32 A100 GPUs with the standard ImageNet recipe;", { fill: C.ink, "font-size": 14, "text-anchor": "middle" });
  TX(g, 480, 457, "the same checkpoints plug into Cascade Mask R-CNN (COCO) and UPerNet (ADE20K) unchanged", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
});

// Scene 3: the redesigned mixer
step("One block, two branches, one concat", "The whole redesign is Eq. 7 - three lines of math.", function (g) {
  TX(g, 480, 120, "X1 = Scan(s(Conv(P(X))))    X2 = s(Conv(P(X)))    X_out = Linear(Concat(X1, X2))", { fill: C.ink, "font-size": 17, "font-weight": 700, "text-anchor": "middle" });
  TX(g, 480, 148, "P = project C to C/2 (half width keeps parameters near the original block); s = SiLU", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
  function card(x, col, t1, l1, l2) {
    S("rect", { x: x, y: 180, width: 265, height: 150, rx: 10, fill: C.panel }, g);
    TX(g, x + 132, 218, t1, { fill: col, "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
    TX(g, x + 132, 252, l1, { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    TX(g, x + 132, 276, l2, { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    TX(g, x + 132, 306, "", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
  }
  card(75, C.blue, "SSM branch", "regular conv, then", "Mamba's selective scan");
  card(348, C.purple, "symmetric branch", "same conv, no scan -", "recovers what the scan loses");
  card(620, C.teal, "concat, not gating", "+1.0 Top-1, +1.1 box AP,", "+0.9 mIoU vs Mamba's gate");
  S("rect", { x: 60, y: 360, width: 840, height: 55, rx: 10, fill: C.panel }, g);
  TX(g, 480, 382, "ablation ladder (Table 4): causal conv 80.5% -> regular conv 80.9% -> add conv2 81.3% ->", { fill: C.ink, "font-size": 14, "text-anchor": "middle" });
  TX(g, 480, 404, "concat both branches 82.3% Top-1 - every piece is load-bearing", { fill: C.teal, "font-size": 14, "text-anchor": "middle" });
});// Scene 4: where attention goes (Table 5)
step("Attention belongs at the end", "Iso-parameter sweep over six placements (Table 5).", function (g) {
  TX(g, 60, 105, "Top-1 % by self-attention placement, stages 3-4 (S = attention, M = MambaVision)", { fill: C.ink, "font-size": 15, "font-weight": 700 });
  var rows = [
    ["random", "81.3", 81.3],
    ["first N/2  SSSSMMMM", "81.5", 81.5],
    ["interleaved  SMSMSMSM", "81.4", 81.4],
    ["interleaved  MSMSMSMS", "81.6", 81.6],
    ["last N/4  MMMMMMSS", "81.9", 81.9],
    ["last N/2  MMMMSSSS", "82.3", 82.3]
  ];
  var x0 = 360, wMax = 330, base = 80.0, vmax = 2.6;
  rows.forEach(function (r, i) {
    var y = 130 + i * 40;
    TX(g, 340, y + 17, r[0], { fill: C.sub, "font-size": 13, "text-anchor": "end" });
    var w = wMax * (r[2] - base) / vmax;
    var col = i === 5 ? C.teal : C.blue;
    S("rect", { x: x0, y: y, width: w, height: 24, rx: 5, fill: col, opacity: i === 5 ? 0.9 : 0.55 }, g);
    TX(g, x0 + w + 10, y + 17, r[1] + "%", { fill: C.ink, "font-size": 13, "font-weight": 700 });
  });
  TX(g, 360, 380, "bar lengths scaled above 80% to show the differences", { fill: C.dim, "font-size": 12 });
  S("rect", { x: 60, y: 405, width: 840, height: 60, rx: 10, fill: C.panel }, g);
  TX(g, 480, 428, "the scan already carries long-range information cheaply,", { fill: C.ink, "font-size": 14, "text-anchor": "middle" });
  TX(g, 480, 450, "so attention only earns its quadratic cost where global context must be recovered - the deepest layers", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
});

// Scene 5: transfer evidence
step("It transfers with zero tuning", "Same checkpoints, standard heads, equal-size rivals.", function (g) {
  TX(g, 60, 105, "COCO AP with Cascade Mask R-CNN - equal parameter counts", { fill: C.ink, "font-size": 15, "font-weight": 700 });
  function row(y, lab, v, vmax, col) {
    TX(g, 300, y + 17, lab, { fill: C.sub, "font-size": 13, "text-anchor": "end" });
    var w = 380 * v / vmax;
    S("rect", { x: 320, y: y, width: w, height: 22, rx: 5, fill: col, opacity: 0.75 }, g);
    TX(g, 320 + w + 10, y + 16, v.toFixed(1), { fill: C.ink, "font-size": 13, "font-weight": 700 });
  }
  row(125, "Swin-T / ConvNeXt-T", 50.4, 55, C.dim);
  row(155, "MambaVision-T", 51.1, 55, C.teal);
  row(195, "Swin-B", 51.9, 55, C.dim);
  row(225, "MambaVision-B", 52.8, 55, C.teal);
  TX(g, 320, 262, "bar lengths show box AP; +0.7 over ConvNeXt-T, +0.9 over Swin-B (mask AP: +0.6, +0.7)", { fill: C.dim, "font-size": 12 });
  function stat(x, big, small, col) {
    S("rect", { x: x, y: 295, width: 265, height: 92, rx: 10, fill: C.panel }, g);
    TX(g, x + 132, 334, big, { fill: col, "font-size": 23, "font-weight": 700, "text-anchor": "middle" });
    TX(g, x + 132, 366, small, { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
  }
  stat(75, "+1.5 mIoU", "MambaVision-T vs Swin-T, ADE20K", C.purple);
  stat(348, "+0.6 / +1.0", "mIoU vs Swin-S / Swin-B", C.purple);
  stat(620, "88.1%", "Top-1, 739.6M L3 @512, IN-21K", C.blue);
  S("rect", { x: 60, y: 410, width: 840, height: 50, rx: 10, fill: C.panel }, g);
  TX(g, 480, 432, "no task-specific hyperparameter optimization anywhere -", { fill: C.ink, "font-size": 14, "text-anchor": "middle" });
  TX(g, 480, 452, "the backbone alone moves detection and segmentation", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
});

// Scene 6: headline
step("A new Pareto front", "More accurate than the Mamba rivals, far faster than the ViTs.", function (g) {
  function stat(x, big, small, col) {
    S("rect", { x: x, y: 110, width: 265, height: 100, rx: 10, fill: C.panel }, g);
    TX(g, x + 132, 152, big, { fill: col, "font-size": 25, "font-weight": 700, "text-anchor": "middle" });
    TX(g, x + 132, 186, small, { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
  }
  stat(75, "3670", "img/s for MambaVision-B, A100", C.teal);
  stat(348, "645 -> 3670", "VMamba-B vs MambaVision-B, img/s", C.blue);
  stat(620, "2 branches", "scan + conv, fused by concat", C.purple);
  bullets(g, 120, 255, [
    "84.2% ImageNet Top-1 at 3670 img/s - ConvNeXt-B: 83.8% at 1485",
    "the causal conv was the bug; a regular conv + a plain conv branch is the fix",
    "attention only where it pays: last N/2 layers of stages 3-4",
    "first Mamba vision model scaled to ImageNet-21K (88.1% Top-1)"
  ], C.sub, 14, 27);
  S("rect", { x: 60, y: 405, width: 840, height: 60, rx: 10, fill: C.panel }, g);
  TX(g, 480, 428, "MambaVision: the scan stays linear - but the block finally", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
  TX(g, 480, 450, "sees the whole image, and the Pareto front moves", { fill: C.ink, "font-size": 15, "text-anchor": "middle" });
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
      headTx.textContent = ["Why pure Mamba loses on images", "The layout: CNN front, hybrid tail", "One block, two branches, one concat", "Attention belongs at the end", "It transfers with zero tuning", "A new Pareto front"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  MambaVision: A Hybrid Mamba-Transformer Vision Backbone (Hatamizadeh & Kautz; CVPR 2025)";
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