/* CenterNet: Keypoint Triplets for Object Detection (Duan et al., ICCV 2019) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/centernet-iccv2019.js"></script>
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
  }  step("CornerNet scores a box from two corners - and never looks between them.","",function(g){
    panel(g, 40, 100, 430, 370, "CornerNet: a box = 2 corners", C.ink);
    /* scene area with a good box and a bad box */
    S("rect", { x: 62, y: 140, width: 386, height: 250, rx: 8, fill: "#10161d", stroke: C.line }, g);
    /* good box (teal) */
    S("rect", { x: 110, y: 175, width: 130, height: 160, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
    S("circle", { cx: 110, cy: 175, r: 6, fill: C.teal }, g);
    S("circle", { cx: 240, cy: 335, r: 6, fill: C.teal }, g);
    TX(g, 118, 168, "tl (0.92)", { "font-size": 12, fill: C.teal });
    TX(g, 175, 352, "br (0.88)", { "font-size": 12, fill: C.teal });
    /* bad box (red) over empty area */
    S("rect", { x: 300, y: 160, width: 120, height: 100, fill: "none", stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "6 4" }, g);
    S("circle", { cx: 300, cy: 160, r: 6, fill: C.red }, g);
    S("circle", { cx: 420, cy: 260, r: 6, fill: C.red }, g);
    xmark(g, 360, 210, 16);
    TX(g, 296, 290, "empty region, still a 'detection'", { "font-size": 12, fill: C.red });
    TX(g, 62, 420, "Box score = average of the two corner scores.", { "font-size": 15, fill: C.ink });
    TX(g, 62, 446, "Nothing inspects the interior between the corners.", { "font-size": 13, fill: C.sub });

    panel(g, 500, 100, 420, 370, "The cost: false discoveries", C.red);
    TX(g, 522, 150, "FD rate = 1 - AP at a fixed IoU", { "font-size": 15, fill: C.ink });
    TX(g, 522, 176, "(share of detections that overlap nothing)", { "font-size": 12, fill: C.dim });
    hb2(g, 660, 205, 200, 32.7, 0, 70, C.orange, "IoU=0.05", "32.7%");
    hb2(g, 660, 245, 200, 60.3, 0, 70, C.red, "small objs", "60.3%");
    bullets(g, 522, 305, [
      "A third of CornerNet's detections",
      "are essentially wrong even at IoU 0.05.",
      "For small objects, most are wrong:",
      "60.3% false discovery rate.",
      "",
      "Fix: spend almost no compute looking",
      "inside each candidate box."
    ], C.sub, 15, 24);
  });

  step("Add one more keypoint - the object's center - and verify every box with it.","",function(g){
    panel(g, 40, 100, 560, 370, "Keypoint triplet: tl + br + center", C.ink);
    S("rect", { x: 62, y: 140, width: 516, height: 230, rx: 8, fill: "#10161d", stroke: C.line }, g);
    /* good box with center keypoint */
    S("rect", { x: 100, y: 170, width: 150, height: 170, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
    S("circle", { cx: 100, cy: 170, r: 6, fill: C.teal }, g);
    S("circle", { cx: 250, cy: 340, r: 6, fill: C.teal }, g);
    S("circle", { cx: 175, cy: 255, r: 8, fill: C.orange }, g);
    TX(g, 262, 250, "center keypoint (0.91)", { "font-size": 13, fill: C.orange });
    /* central region of good box */
    S("rect", { x: 130, y: 212, width: 90, height: 86, fill: C.teal, opacity: 0.10 }, g);
    S("rect", { x: 130, y: 212, width: 90, height: 86, fill: "none", stroke: C.teal, "stroke-dasharray": "4 4" }, g);
    /* bad box without center */
    S("rect", { x: 360, y: 160, width: 150, height: 110, fill: "none", stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "6 4" }, g);
    S("circle", { cx: 360, cy: 160, r: 6, fill: C.red }, g);
    S("circle", { cx: 510, cy: 270, r: 6, fill: C.red }, g);
    S("rect", { x: 392, y: 186, width: 86, height: 58, fill: C.red, opacity: 0.10 }, g);
    S("rect", { x: 392, y: 186, width: 86, height: 58, fill: "none", stroke: C.red, "stroke-dasharray": "4 4" }, g);
    xmark(g, 435, 215, 13);
    TX(g, 372, 300, "no center keypoint inside -> discard", { "font-size": 13, fill: C.red });
    TX(g, 62, 402, "Keep box  iff  a same-class center keypoint falls in its central region.", { "font-size": 15, fill: C.ink });
    TX(g, 62, 430, "New score = average of the THREE keypoint scores.", { "font-size": 14, fill: C.sub });
    TX(g, 62, 452, "The center also votes on confidence - missed centers kill real boxes.", { "font-size": 12, fill: C.dim });

    panel(g, 630, 100, 290, 370, "Why it works", C.teal);
    bullets(g, 652, 150, [
      "Centers sit in the object's",
      "interior: texture, body,",
      "silhouette - evidence that",
      "corner pairs ignore.",
      "",
      "One extra heatmap branch,",
      "trained with the same focal",
      "loss as the corners.",
      "",
      "False boxes: interiors are",
      "empty -> no center peak ->",
      "filtered before soft-NMS."
    ], C.sub, 15, 25);
  });

  step("The verified region adapts to box scale: grid parameter n.","",function(g){
    panel(g, 40, 100, 430, 370, "Central region, n = 3", C.ink);
    /* box + 3x3 grid */
    var bx = 90, by = 150, bw = 330, bh = 250;
    S("rect", { x: bx, y: by, width: bw, height: bh, fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
    for (var i = 1; i < 3; i++) {
      S("line", { x1: bx + bw * i / 3, y1: by, x2: bx + bw * i / 3, y2: by + bh, stroke: C.dim, "stroke-dasharray": "3 4" }, g);
      S("line", { x1: bx, y1: by + bh * i / 3, x2: bx + bw, y2: by + bh * i / 3, stroke: C.dim, "stroke-dasharray": "3 4" }, g);
    }
    /* inner region: cells 2..2 (n=3 -> middle third) */
    S("rect", { x: bx + bw / 3, y: by + bh / 3, width: bw / 3, height: bh / 3, fill: C.teal, opacity: 0.18 }, g);
    S("rect", { x: bx + bw / 3, y: by + bh / 3, width: bw / 3, height: bh / 3, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    S("circle", { cx: bx, cy: by, r: 5, fill: C.ink }, g);
    TX(g, bx + 8, by - 10, "(tlx, tly)", { "font-size": 12, fill: C.ink });
    S("circle", { cx: bx + bw, cy: by + bh, r: 5, fill: C.ink }, g);
    TX(g, bx + bw - 80, by + bh + 22, "(brx, bry)", { "font-size": 12, fill: C.ink });
    S("circle", { cx: bx + bw / 3, cy: by + bh / 3, r: 5, fill: C.orange }, g);
    TX(g, bx + bw / 3 + 10, by + bh / 3 - 10, "(ctlx, ctly)", { "font-size": 12, fill: C.orange });
    TX(g, 62, 446, "Center keypoint must land in the shaded middle third.", { "font-size": 13, fill: C.sub });

    panel(g, 500, 100, 420, 370, "Central region, n = 5", C.ink);
    var cx0 = 550, cy0 = 150, cw = 320, ch = 250;
    S("rect", { x: cx0, y: cy0, width: cw, height: ch, fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
    for (var j = 1; j < 5; j++) {
      S("line", { x1: cx0 + cw * j / 5, y1: cy0, x2: cx0 + cw * j / 5, y2: cy0 + ch, stroke: C.dim, "stroke-dasharray": "3 4" }, g);
      S("line", { x1: cx0, y1: cy0 + ch * j / 5, x2: cx0 + cw, y2: cy0 + ch * j / 5, stroke: C.dim, "stroke-dasharray": "3 4" }, g);
    }
    S("rect", { x: cx0 + cw / 5, y: cy0 + ch / 5, width: cw * 3 / 5, height: ch * 3 / 5, fill: C.blue, opacity: 0.14 }, g);
    S("rect", { x: cx0 + cw / 5, y: cy0 + ch / 5, width: cw * 3 / 5, height: ch * 3 / 5, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 522, 430, "Eq. (1) weights box corners to place the region.", { "font-size": 13, fill: C.sub });
    TX(g, 522, 452, "n = 3 for boxes < 150 px, n = 5 for larger ones.", { "font-size": 13, fill: C.ink });
  });  step("The full detection procedure - five cheap steps after the heatmaps.","",function(g){
    panel(g, 40, 100, 880, 370, "Inference: from heatmaps to verified boxes", C.ink);
    var steps = [
      ["1", "Select top 70 center keypoints, top-left and bottom-right corners"],
      ["2", "Remap every keypoint by its predicted offset (sub-pixel)"],
      ["3", "Pair tl/br corners by embedding similarity (CornerNet)"],
      ["4", "Carve each box's central region with Eq. (1): n=3 or n=5"],
      ["5", "Keep box iff a same-class center keypoint is inside"],
      ["6", "Score = average of 3 keypoint scores, then soft-NMS top 100"]
    ];
    for (var i = 0; i < 6; i++) {
      var col = i < 3 ? 0 : 1;
      var row = i % 3;
      var x = 70 + col * 440;
      var y = 165 + row * 96;
      S("circle", { cx: x + 14, cy: y + 14, r: 14, fill: col ? C.blue : C.teal }, g);
      TX(g, x + 14, y + 19, steps[i][0], { "font-size": 15, "font-weight": 800, fill: C.bg, "text-anchor": "middle" });
      TX(g, x + 40, y + 10, steps[i][1].slice(0, 38), { "font-size": 14, fill: C.ink });
      var rest = steps[i][1].slice(38);
      if (rest) TX(g, x + 40, y + 30, rest, { "font-size": 14, fill: C.ink });
      if (row < 2) arrow(g, x + 14, y + 34, x + 14, y + 68, C.dim);
    }
    arrow(g, 500, 373, 542, 285, C.dim);
    TX(g, 70, 448, "Everything is CornerNet's machinery except steps 4-5 - the verification is the only new decision.", { "font-size": 13, fill: C.sub });
  });

  step("Center and cascade corner pooling: internal patterns for almost free.","",function(g){
    panel(g, 40, 100, 430, 250, "Center pooling module", C.ink);
    /* feature grid with row & col maxima */
    var fx = 80, fy = 150, fw = 260, fh = 130;
    for (var r = 0; r < 4; r++) for (var c = 0; c < 8; c++) {
      S("rect", { x: fx + c * 32, y: fy + r * 32, width: 28, height: 28, fill: (r === 1 || c === 4) ? C.teal : C.panel, stroke: C.line, opacity: (r === 1 || c === 4) ? 0.55 : 1 }, g);
    }
    TX(g, fx, fy + fh + 44, "max along rows  +  max along columns, summed", { "font-size": 13, fill: C.sub });
    TX(g, 344, 214, "row max", { "font-size": 12, fill: C.teal });
    TX(g, 196, 298, "col max", { "font-size": 12, fill: C.teal });

    panel(g, 500, 100, 420, 250, "Cascade corner pooling", C.ink);
    S("rect", { x: 530, y: 145, width: 150, height: 150, fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
    S("circle", { cx: 530, cy: 145, r: 6, fill: C.orange }, g);
    arrow(g, 540, 155, 620, 200, C.orange);
    S("circle", { cx: 620, cy: 200, r: 7, fill: C.orange }, g);
    arrow(g, 620, 200, 660, 240, C.blue);
    TX(g, 536, 322, "1. max on boundary", { "font-size": 12, fill: C.orange });
    TX(g, 700, 245, "2. max inside, from there", { "font-size": 12, fill: C.blue });
    TX(g, 712, 165, "sum both:", { "font-size": 13, fill: C.sub });
    TX(g, 712, 187, "corners see part", { "font-size": 13, fill: C.sub });
    TX(g, 712, 207, "of the object", { "font-size": 13, fill: C.sub });

    panel(g, 40, 372, 880, 98, "Ablation on CenterNet511-52 (Table 4)", C.teal);
    TX(g, 70, 434, "central regions: +2.3 AP", { "font-size": 15, fill: C.ink });
    TX(g, 70, 456, "(small objects +4.6)", { "font-size": 12, fill: C.dim });
    TX(g, 360, 434, "center pooling: +0.9 AP", { "font-size": 15, fill: C.ink });
    TX(g, 360, 456, "(large objects +1.4)", { "font-size": 12, fill: C.dim });
    TX(g, 640, 434, "cascade corner pooling: +0.5", { "font-size": 15, fill: C.ink });
    TX(g, 640, 456, "AP 37.6 -> 41.3 total", { "font-size": 12, fill: C.dim });
  });

  step("MS-COCO test-dev: best one-stage detector, one pass.","",function(g){
    panel(g, 40, 100, 570, 370, "AP (%) - MS-COCO test-dev", C.ink);
    var rows = [
      ["CornerNet-52", 37.8, C.dim],
      ["RetinaNet-800", 39.1, C.dim],
      ["CornerNet-104", 40.5, C.dim],
      ["CenterNet-52", 41.6, C.blue],
      ["CenterNet-104", 44.9, C.teal],
      ["CenterNet-104 MS", 47.0, C.teal]
    ];
    var y0 = 155, dy = 44;
    for (var i = 0; i < rows.length; i++) {
      hb2(g, 350, y0 + i * dy, 200, rows[i][1], 30, 50, rows[i][2], rows[i][0], rows[i][1].toFixed(1) + "%");
    }
    TX(g, 70, 448, "MS = multi-scale testing (0.6-1.8x + flips)", { "font-size": 12, fill: C.dim });

    panel(g, 640, 100, 280, 370, "What changed", C.teal);
    bullets(g, 662, 150, [
      ">= +4.9% AP over every",
      "published one-stage detector.",
      "",
      "Small-object FD: 60.3 -> 50.7.",
      "",
      "47.0 vs two-stage PANet's",
      "47.4 - matched in one pass.",
      "",
      "CenterNet-52: 270 ms/image,",
      "faster AND better than",
      "CornerNet-104 (300 ms)."
    ], C.sub, 14, 24);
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
      headTx.textContent = ["CornerNet sees only the corners", "A box needs a center to be real", "Scale-aware central regions", "Detect triplets, verify with centers", "Two pooling modules, near-zero cost", "COCO: 47.0% AP, fewer false boxes"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  CenterNet (Duan et al.; ICCV 2019)";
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