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

/* scene 1: the task */
step("Two specialists in 2014, neither does both", "Segmentation AP was judged with the paper's own APr metric (mask IU over 50 percent).", function (g) {
  panel(g, 60, 120, 380, 240, "R-CNN (detection)");
  S("rect", { x: 90, y: 165, width: 130, height: 90, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
  bullets(g, 240, 185, ["Sharp boxes,", "no pixel masks.", "Mean APb 51.0 on", "VOC2012 val."], C.sub, 15, 26);
  panel(g, 520, 120, 380, 240, "SegDPM (segmentation)");
  S("path", { d: "M 550 250 Q 585 170 620 250 Q 655 320 690 240 L 690 260 Q 655 330 620 270 Q 585 200 550 270 Z", fill: C.purple, opacity: 0.75 }, g);
  bullets(g, 705, 185, ["Pixel masks, but", "weak boxes:", "APb 40.7 on the", "VOC2012 test set."], C.sub, 15, 26);
  S("rect", { x: 190, y: 400, width: 580, height: 66, rx: 12, fill: C.panel, stroke: C.teal, "stroke-width": 2 }, g);
  TX(g, 480, 428, "The task: SDS - one system that outputs", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
  TX(g, 480, 452, "pixel masks (APr) and boxes (APb) together", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
  arrow(g, 250, 360, 400, 400, C.dim);
  arrow(g, 710, 360, 560, 400, C.dim);
});

/* scene 2: pipeline */
step("Four steps, one decision unit: the region", "MCG regions are scored once and reused for both outputs - boxes are computed from the refined masks.", function (g) {
  var boxes = [
    [48, "1. Propose", ["MCG merges", "superpixels across", "scales: 2000", "regions per", "image per class."], C.blue],
    [286, "2. Encode twice", ["CNN on the box", "crop AND on the", "region foreground", "(outside painted", "black). fc7 feats."], C.teal],
    [524, "3. Classify", ["MIL linear SVM", "on concatenated", "features; hard", "positives mined;", "strict NMS keeps", "top 20,000."], C.orange],
    [762, "4. Refine", ["10x10 grid mask", "classifier +", "superpixel stage", "redraw each", "detection's mask."], C.purple]
  ];
  for (var i = 0; i < boxes.length; i++) {
    var b = boxes[i];
    panel(g, b[0], 130, 195, 260, b[1]);
    bullets(g, b[0] + 16, 195, b[2], C.sub, 14, 24);
    if (i < 3) arrow(g, b[0] + 195, 260, b[0] + 230, 260, C.dim);
  }
  S("rect", { x: 150, y: 425, width: 660, height: 52, rx: 10, fill: C.panel, stroke: C.line }, g);
  TX(g, 480, 457, "Each region gets: label + pixel mask + bounding box", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
});

/* scene 3: two pathways */
step("One CNN, two views - joint training wins", "Variant A shares weights (42.9 APr); B finetunes pathways apart (47.0); C trains jointly (47.7).", function (g) {
  panel(g, 60, 115, 300, 130, "Box pathway");
  bullets(g, 76, 170, ["Crop inside the region's", "bounding box: context,", "surroundings, clutter."], C.sub, 14, 24);
  TX(g, 76, 232, "conv1-b ... fc7-b", { "font-size": 15, fill: C.red, "font-weight": 700 });
  panel(g, 60, 275, 300, 130, "Foreground pathway");
  bullets(g, 76, 330, ["Same crop, outside the", "region painted black:", "the object itself."], C.sub, 14, 24);
  TX(g, 76, 392, "conv1-r ... fc7-r", { "font-size": 15, fill: C.teal, "font-weight": 700 });
  arrow(g, 360, 180, 470, 270, C.red);
  arrow(g, 360, 340, 470, 300, C.teal);
  S("rect", { x: 470, y: 250, width: 130, height: 70, rx: 10, fill: C.panel, stroke: C.ink, "stroke-width": 2 }, g);
  TX(g, 535, 280, "concat fc7", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
  TX(g, 535, 302, "one classifier", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  arrow(g, 600, 285, 680, 285, C.dim);
  panel(g, 680, 115, 220, 340, "Training variants");
  bullets(g, 696, 175, ["A  shared weights", "      42.9 APr", "B  separate finetune", "      47.0 APr", "C  joint finetune", "      47.7 APr"], C.sub, 15, 27);
  TX(g, 696, 360, "C wins: box gradients", { "font-size": 14, fill: C.teal });
  TX(g, 696, 382, "regularize the hard", { "font-size": 14, fill: C.teal });
  TX(g, 696, 404, "foreground view.", { "font-size": 14, fill: C.teal });
});/* scene 4: APr ladder */
step("The segmentation ladder: 25.2 to 49.7 APr", "APr on VOC2012 validation, mean over 20 categories (Table 1). A 16 percent relative gain over prior art.", function (g) {
  var rows = [
    ["O2P (prior art)", 25.2, C.dim],
    ["A shared weights", 42.9, C.blue],
    ["B separate finetune", 47.0, C.blue],
    ["C joint finetune", 47.7, C.blue],
    ["C + refinement", 49.7, C.teal]
  ];
  var y0 = 150, sc = 5.2;
  for (var i = 0; i < rows.length; i++) {
    var y = y0 + i * 62;
    var w = rows[i][1] * sc;
    TX(g, 250, y + 24, rows[i][0], { "font-size": 15, fill: C.sub, "text-anchor": "end" });
    S("rect", { x: 262, y: y, width: w, height: 34, rx: 6, fill: rows[i][2], opacity: 0.9 }, g);
    TX(g, 262 + w + 10, y + 24, rows[i][1].toFixed(1), { "font-size": 16, "font-weight": 700, fill: C.ink });
  }
  S("line", { x1: 262, y1: 140, x2: 262, y2: 452, stroke: C.line, "stroke-width": 2 }, g);
  TX(g, 262, 476, "0", { "font-size": 13, fill: C.dim });
  TX(g, 262 + 25 * sc, 476, "25", { "font-size": 13, fill: C.dim });
  TX(g, 262 + 50 * sc, 476, "50 (APr %)", { "font-size": 13, fill: C.dim });
});

/* scene 5: mislocalization ceiling */
step("Most of the loss is geometry, not labels", "Table 3: APr if classification were perfect (upper bound) versus the real score. The gap is mislocalization.", function (g) {
  var rows = [
    ["A", 42.9, 63.0],
    ["B", 47.0, 65.0],
    ["C", 47.7, 65.4],
    ["C + ref", 49.7, 65.5]
  ];
  var y0 = 150, sc = 5.0;
  for (var i = 0; i < rows.length; i++) {
    var y = y0 + i * 72;
    TX(g, 150, y + 22, rows[i][0], { "font-size": 15, fill: C.sub, "text-anchor": "end" });
    var w1 = rows[i][1] * sc, w2 = rows[i][2] * sc;
    S("rect", { x: 162, y: y, width: w1, height: 26, rx: 5, fill: C.red, opacity: 0.85 }, g);
    TX(g, 162 + w1 + 8, y + 19, rows[i][1].toFixed(1), { "font-size": 14, "font-weight": 700, fill: C.ink });
    S("rect", { x: 162, y: y + 30, width: w2, height: 26, rx: 5, fill: C.teal, opacity: 0.4 }, g);
    TX(g, 162 + w2 + 8, y + 49, rows[i][2].toFixed(1), { "font-size": 14, fill: C.sub });
  }
  S("line", { x1: 162, y1: 140, x2: 162, y2: 442, stroke: C.line, "stroke-width": 2 }, g);
  panel(g, 560, 150, 340, 190, "Reading the chart");
  bullets(g, 576, 205, ["Red: actual APr.", "Teal: perfect-classifier bound.", "For C+ref, 15.8 of the 65.5", "points are lost purely to bad", "region boundaries."], C.sub, 14, 25);
  TX(g, 576, 372, "Refinement claws 1.9 points", { "font-size": 15, fill: C.teal, "font-weight": 700 });
  TX(g, 576, 396, "back (loss 17.7 to 15.8).", { "font-size": 15, fill: C.teal });
});

/* scene 6: headline dual win */
step("The dual win: segment better AND detect better", "Mean APb on VOC2012 val (Table 4) - a segmentation-trained model beating a pure detector.", function (g) {
  var rows = [
    ["R-CNN", 51.0, C.dim],
    ["R-CNN-MCG", 51.7, C.dim],
    ["A", 51.9, C.blue],
    ["B", 53.9, C.blue],
    ["C (this paper)", 53.0, C.teal]
  ];
  var y0 = 150, sc = 6.5;
  for (var i = 0; i < rows.length; i++) {
    var y = y0 + i * 58;
    TX(g, 220, y + 22, rows[i][0], { "font-size": 15, fill: C.sub, "text-anchor": "end" });
    var w = (rows[i][1] - 40) * sc;
    S("rect", { x: 232, y: y, width: w, height: 32, rx: 6, fill: rows[i][2], opacity: 0.9 }, g);
    TX(g, 232 + w + 10, y + 22, rows[i][1].toFixed(1), { "font-size": 15, "font-weight": 700, fill: C.ink });
  }
  S("line", { x1: 232, y1: 140, x2: 232, y2: 434, stroke: C.line, "stroke-width": 2 }, g);
  TX(g, 232, 458, "APb % (axis starts at 40)", { "font-size": 13, fill: C.dim });
  panel(g, 620, 150, 280, 180, "Blind test server");
  bullets(g, 636, 205, ["Pixel IU, VOC2011 test:", "O2P 47.6 -> C+ref 52.6", "VOC2012 test:", "O2P 47.8 -> C+ref 51.6"], C.sub, 14, 25);
  S("rect", { x: 620, y: 360, width: 280, height: 84, rx: 10, fill: C.panel, stroke: C.teal, "stroke-width": 2 }, g);
  TX(g, 760, 392, "49.7 APr  +  53.0 APb", { "font-size": 18, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
  TX(g, 760, 420, "one model, both tasks", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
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
      headTx.textContent = ["One task: masks AND boxes together", "Four steps, one decision unit", "One CNN, two views", "The APr ladder: 25.2 to 49.7", "The ceiling is geometry, not labels", "The dual win: 49.7 APr + 53.0 APb"][cur];;
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Simultaneous Detection and Segmentation (Hariharan, Arbelaez, Girshick, Malik; ECCV 2014)";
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