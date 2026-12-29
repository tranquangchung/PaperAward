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

  /* ---------- Scene 1: two ways to build a detector ---------- */
  step("One plain map, or four stages plus FPN?", "", function (g) {
    panel(g, 30, 100, 430, 250, "Traditional: hierarchical", C.orange);
    var sw = [90, 74, 60, 48], sx = 60, sy = 150;
    for (var i = 0; i < 4; i++) {
      var w = 120 - i * 18, h = sw[i];
      S("rect", { x: sx, y: sy + i * 0, width: 30, height: h, rx: 4, fill: C.blue, opacity: 0.85 }, g);
      sx += 42;
    }
    TX(g, 240, 165, "stage 1", { "font-size": 14 });
    TX(g, 240, 195, "stage 2", { "font-size": 14 });
    TX(g, 240, 225, "stage 3", { "font-size": 14 });
    TX(g, 240, 255, "stage 4  (small, coarse)", { "font-size": 14 });
    panel(g, 30, 372, 430, 78, "", null);
    bullets(g, 50, 400, ["Multi-scale by construction:", "FPN fuses the 4 stages."], C.sub, 14, 22);

    panel(g, 500, 100, 430, 250, "This paper: plain backbone", C.teal);
    S("rect", { x: 530, y: 160, width: 150, height: 170, rx: 6, fill: C.teal, opacity: 0.85 }, g);
    TX(g, 545, 240, "ViT", { "font-size": 17, "font-weight": 700, fill: C.bg });
    TX(g, 540, 344, "one 1/16 map", { "font-size": 14 });
    TX(g, 710, 175, "no stages,", { "font-size": 15 });
    TX(g, 710, 200, "no downsampling,", { "font-size": 15 });
    TX(g, 710, 225, "just patches + attention", { "font-size": 15 });
    TX(g, 710, 262, "Same recipe as", { "font-size": 15 });
    TX(g, 710, 287, "pre-training: MAE", { "font-size": 15, fill: C.teal });
    panel(g, 500, 372, 430, 78, "", null);
    bullets(g, 520, 400, ["Question: can detection run", "on ONE scale?  (answer: yes)"], C.sub, 14, 22);
    TX(g, 40, 478, "Left: Swin/MViTv2-style stacks. Right: a plain ViT keeps its pre-trained form untouched.", { "font-size": 15, fill: C.dim });
  });

  /* ---------- Scene 2: the simple feature pyramid ---------- */
  step("A pyramid from ONE feature map - no FPN", "", function (g) {
    S("rect", { x: 40, y: 130, width: 120, height: 120, rx: 8, fill: C.teal, opacity: 0.85 }, g);
    TX(g, 62, 185, "1/16 map", { "font-size": 16, "font-weight": 700, fill: C.bg });
    TX(g, 40, 275, "ViT output:", { "font-size": 14 });
    TX(g, 40, 295, "single resolution", { "font-size": 14 });

    var scales = [
      { s: "1/32", stride: "conv 2x", y: 96, w: 56 },
      { s: "1/16", stride: "conv 1x", y: 160, w: 112 },
      { s: "1/8", stride: "deconv 1/2", y: 224, w: 168 },
      { s: "1/4", stride: "deconv 1/4", y: 288, w: 224 }
    ];
    for (var i = 0; i < 4; i++) {
      var sc = scales[i];
      arrow(g, 170, 190, 250, sc.y + 24, C.dim);
      S("rect", { x: 254, y: sc.y, width: sc.w, height: 48, rx: 6, fill: i === 1 ? C.teal : C.blue, opacity: 0.85 }, g);
      TX(g, 254 + sc.w / 2, sc.y + 30, sc.s, { "font-size": 15, "font-weight": 700, fill: C.bg, "text-anchor": "middle" });
      TX(g, 500, sc.y + 30, sc.stride, { "font-size": 15, fill: C.sub });
    }
    TX(g, 254, 80, "all four run in PARALLEL from the same map", { "font-size": 16, "font-weight": 700, fill: C.ink });

    panel(g, 640, 100, 290, 300, "vs FPN", C.orange);
    bullets(g, 660, 140, [
      "FPN: sequential lateral",
      "fusions stage -> stage,",
      "needs a stage structure.",
      "",
      "Simple pyramid: 4 parallel",
      "resampling convs on the",
      "LAST map only.",
      "",
      "Table 1 (ViT-B APbox):",
      "  no pyramid    47.8",
      "  (a) FPN       50.3",
      "  (b) FPN last  50.9",
      "  (c) simple    51.2"
    ], C.sub, 14, 21);
    TX(g, 40, 478, "Anchors/regions are assigned to levels by scale - the pyramid only resamples; it never mixes information across scales.", { "font-size": 14, fill: C.dim });
  });

  /* ---------- Scene 3: window attention + global propagation ---------- */
  step("Windows work - until they don't", "", function (g) {
    var wx = 60, wy = 110, ws = 74, gap = 8;
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 4; c++) {
        S("rect", { x: wx + c * (ws + gap), y: wy + r * (ws + gap), width: ws, height: ws, rx: 6,
                    fill: C.blue, opacity: 0.22 }, g);
        S("rect", { x: wx + c * (ws + gap) + 14, y: wy + r * (ws + gap) + 14, width: ws - 28, height: ws - 28, rx: 4,
                    fill: C.blue, opacity: 0.55 }, g);
      }
    }
    TX(g, wx, wy - 14, "feature map with 4x4 attention windows", { "font-size": 15, fill: C.sub });
    TX(g, wx + 150, wy + 4 * (ws + gap) + 12, "each window attends only to itself", { "font-size": 14, fill: C.dim });

    panel(g, 460, 100, 470, 160, "The problem", C.red);
    bullets(g, 480, 168, [
      "Detection needs GLOBAL context (context,",
      "relations, whole-object shapes).",
      "Window-only ViT-L: 52.9 AP_box - below",
      "what convolutional backbones deliver."
    ], C.sub, 15, 25);

    panel(g, 460, 282, 470, 168, "The fix: propagation blocks", C.teal);
    bullets(g, 480, 352, [
      "Swap 4 blocks (evenly spaced) from",
      "window -> GLOBAL self-attention.",
      "Pre-trained window behavior is kept",
      "everywhere else.  52.9 -> 54.6 AP_box."
    ], C.sub, 15, 25);
    TX(g, 60, 478, "Global attention is expensive (1.39x memory, 1.16x time for 4 blocks) - so only a few, never all.", { "font-size": 14, fill: C.dim });
  });  /* ---------- Scene 4: MAE init + standard heads ---------- */
  step("Nothing else changes", "", function (g) {
    var chips = [
      { t: "MAE pre-train", d: "IN-1K, no labels", c: C.purple },
      { t: "fine-tune", d: "1024x1024 + jitter", c: C.teal },
      { t: "AdamW", d: "100 ep, batch 64", c: C.blue },
      { t: "standard heads", d: "Mask / Cascade R-CNN", c: C.orange }
    ];
    var cx = 45;
    for (var i = 0; i < 4; i++) {
      panel(g, cx, 110, 200, 120, chips[i].t, chips[i].c);
      TX(g, cx + 20, 165, chips[i].d, { "font-size": 14 });
      TX(g, cx + 20, 190, "recipe stays vanilla", { "font-size": 13, fill: C.dim });
      if (i < 3) arrow(g, cx + 202, 170, cx + 222, 170, C.dim);
      cx += 222;
    }
    panel(g, 45, 262, 870, 130, "Why this matters", C.teal);
    bullets(g, 65, 332, [
      "The backbone is used EXACTLY as in pre-training: window attention preserved,",
      "patch size untouched (ViT-H interpolates its 14x14 embedding once).",
      "All the detector-specific machinery lives in the head - the backbone stays simple."
    ], C.sub, 16, 28);
    TX(g, 45, 440, "Detectron2 ViTDet ships the whole recipe: simple pyramid, propagation blocks, scale jitter.", { "font-size": 14, fill: C.dim });
  });

  /* ---------- Scene 5: COCO results ---------- */
  step("Plain ViT wins COCO - with LESS pre-training", "", function (g) {
    panel(g, 120, 100, 720, 300, "COCO AP_box, Cascade Mask R-CNN, single-scale", C.teal);
    hbar(g, 480, 140, 320, 57.1, 65, C.blue, "Swin-L (21K sup)");
    hbar(g, 480, 178, 320, 56.9, 65, C.blue, "MViTv2-L (21K sup)");
    hbar(g, 480, 216, 320, 57.1, 65, C.blue, "MViTv2-H (21K sup)");
    hbar(g, 480, 254, 320, 59.6, 65, C.teal, "ViTDet-L (1K MAE)");
    hbar(g, 480, 292, 320, 60.4, 65, C.teal, "ViTDet-H (1K MAE)");
    TX(g, 140, 360, "Multi-scale: ViTDet-H reaches 61.3 AP_box / 53.1 AP_mask.", { "font-size": 15, fill: C.ink });
    TX(g, 140, 384, "Blue = hierarchical, supervised on IN-21K.   Teal = plain ViT, IN-1K MAE only.", { "font-size": 13, fill: C.dim });
    TX(g, 45, 440, "Same table, one-stage RetinaNet and LVIS: identical ordering - this is a backbone result, not a head result.", { "font-size": 14, fill: C.dim });
  });

  /* ---------- Scene 6: LVIS + what scaling buys ---------- */
  step("Rare classes, and a cheap knob", "", function (g) {
    panel(g, 40, 100, 430, 300, "LVIS v1 val, AP (Mask R-CNN)", C.purple);
    hbar(g, 320, 145, 100, 36.0, 52, C.dim, "Copy-Paste B7");
    hbar(g, 320, 185, 100, 41.7, 52, C.dim, "Detic Swin-B");
    hbar(g, 320, 225, 100, 46.0, 52, C.teal, "ViTDet-L");
    hbar(g, 320, 265, 100, 48.1, 52, C.teal, "ViTDet-H");
    TX(g, 60, 330, "AP_rare: ViTDet-H 36.9 with", { "font-size": 14 });
    TX(g, 60, 352, "plain IN-1K MAE pre-training.", { "font-size": 14 });

    panel(g, 500, 100, 430, 300, "Global blocks are a knob", C.teal);
    var rows = [
      ["0 blocks", 52.9], ["4 blocks", 54.6], ["24 blocks", 55.1]
    ];
    for (var i = 0; i < 3; i++) {
      var y = 150 + i * 56;
      TX(g, 520, y + 17, rows[i][0], { "font-size": 15 });
      var w = 150 * rows[i][1] / 56;
      S("rect", { x: 640, y: y, width: w, height: 24, rx: 5, fill: i === 0 ? C.red : C.teal, opacity: 0.85 }, g);
      TX(g, 640 + w + 10, y + 17, rows[i][1].toFixed(1), { "font-size": 15, "font-weight": 700, fill: C.ink });
    }
    TX(g, 520, 330, "AP_box, ViT-L. Cost of 24 global blocks:", { "font-size": 14 });
    TX(g, 520, 352, "3.34x memory, 1.86x time - so keep 4.", { "font-size": 14 });
    TX(g, 45, 440, "ViTDet: the scale bias lived in FPN and stages all along. Remove it, and plain ViTs detect.", { "font-size": 14, fill: C.dim });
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
      headTx.textContent = ["One plain map, or four stages plus FPN?", "A pyramid from ONE feature map - no FPN", "Windows work - until they don't", "Nothing else changes", "Plain ViT wins COCO - with LESS pre-training", "Rare classes, and a cheap knob"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  ViTDet (Li, Mao, Girshick, He; ECCV 2022)";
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