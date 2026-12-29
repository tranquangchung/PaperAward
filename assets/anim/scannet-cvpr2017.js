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

  // ---- Scene 1: the data bottleneck ----
  step("3D deep learning was starving for data", "step 1 / 6  -  ScanNet: Richly-Annotated 3D Reconstructions of Indoor Scenes (Dai et al.; CVPR 2017)", function (g) {
    panel(g, 60, 96, 400, 200, "synthetic-only training", C.red);
    bullets(g, 80, 146, [
      "ShapeNet: 55K clean CAD renders",
      "models learn cartoon geometry",
      "39.5% accuracy on real ScanNet objects",
    ], C.sub, 13.5, 30);
    xmark(g, 380, 120, 10);
    panel(g, 500, 96, 400, 200, "small RGB-D datasets", C.orange);
    bullets(g, 520, 146, [
      "SceneNN: 100 scenes, 1,482 labels",
      "no dense 3D reconstruction at scale",
      "too little data for supervised nets",
    ], C.sub, 13.5, 30);
    xmark(g, 820, 120, 10);
    var by = 340;
    S("rect", { x: 60, y: by, width: 840, height: 60, rx: 10, fill: C.panel }, g);
    TX(g, 480, by + 26, "the missing piece: real indoor scenes with 3D poses,", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
    TX(g, 480, by + 48, "surface reconstructions, and instance-level labels - at dataset scale", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
  });

  // ---- Scene 2: capture ----
  step("Capture: an iPad and a depth sensor", "step 2 / 6  -  ScanNet: Richly-Annotated 3D Reconstructions of Indoor Scenes (Dai et al.; CVPR 2017)", function (g) {
    panel(g, 60, 96, 400, 210, "hardware", C.teal);
    bullets(g, 80, 146, [
      "Structure sensor strapped to an iPad Air 2",
      "color + depth hardware-synced at 30 Hz",
      "depth 640 x 480, color 1296 x 968 px",
      "IMU recorded for gravity prior",
    ], C.sub, 13.5, 30);
    panel(g, 500, 96, 400, 210, "novice-friendly design", C.blue);
    bullets(g, 520, 146, [
      "one-time checkerboard calibration",
      "live \"featurefulness\" bar guides the walk",
      "scans stored offline, upload later",
      "battery - not storage - is the limit",
    ], C.sub, 13.5, 30);
    var by = 340;
    S("rect", { x: 60, y: by, width: 840, height: 60, rx: 10, fill: C.panel }, g);
    TX(g, 480, by + 26, "commodity hardware + offline recording means untrained users", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
    TX(g, 480, by + 48, "can collect room-scale RGB-D video anywhere", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
  });

  // ---- Scene 3: automatic reconstruction ----
  step("The server does the geometry, automatically", "step 3 / 6  -  ScanNet: Richly-Annotated 3D Reconstructions of Indoor Scenes (Dai et al.; CVPR 2017)", function (g) {
    var steps = [
      ["BundleFusion", "camera poses at 1 cm voxels"],
      ["VoxelHashing", "fuses depth frames into TSDF"],
      ["Marching Cubes", "mesh extracted at 4 mm voxels"],
      ["align + filter", "IMU gravity, floor plane, PCA"],
    ];
    var x = 60;
    for (var i = 0; i < steps.length; i++) {
      panel(g, x, 110, 195, 120, steps[i][0], C.teal);
      var words = steps[i][1].split(" ");
      var line = "";
      var y = 168;
      for (var w = 0; w < words.length; w++) {
        if ((line + " " + words[w]).trim().length > 20) { TX(g, x + 20, y, line.trim(), { fill: C.sub, "font-size": 12.5 }); line = words[w]; y += 18; }
        else line += " " + words[w];
      }
      TX(g, x + 20, y, line.trim(), { fill: C.sub, "font-size": 12.5 });
      if (i < 3) arrow(g, x + 195, 170, x + 205, 170, C.dim);
      x += 215;
    }
    bullets(g, 80, 280, [
      "mesh cleanup: merge close vertices, drop duplicates and isolated parts",
      "every scan aligned to a common frame: z up, floor in xy plane",
      "short or misaligned sequences are auto-discarded, no humans needed",
    ], C.sub, 13.5, 28);
    var by = 400;
    S("rect", { x: 60, y: by, width: 840, height: 56, rx: 10, fill: C.panel }, g);
    TX(g, 480, by + 34, "unsupervised, near real-time processing is what lets the dataset grow by itself", { fill: C.teal, "font-size": 14.5, "text-anchor": "middle" });
  });  // ---- Scene 4: crowd annotation ----
  step("Labels from the crowd, painted in 3D", "step 4 / 6  -  ScanNet: Richly-Annotated 3D Reconstructions of Indoor Scenes (Dai et al.; CVPR 2017)", function (g) {
    panel(g, 60, 96, 400, 210, "paint interface", C.purple);
    bullets(g, 80, 146, [
      "mesh pre-split by normal-based graph cut",
      "workers click-drag to paint segments",
      "freeform labels, autocomplete after 5 uses",
      "connectivity check blocks label merging",
    ], C.sub, 13.5, 30);
    panel(g, 500, 96, 400, 210, "scale of the effort", C.blue);
    bullets(g, 520, 146, [
      "3,391 Mechanical Turk tasks",
      "500+ crowd workers, 2.3 per scan",
      "each worker covers at least 25% of surfaces",
      "second HIT aligns ShapeNet CAD models",
    ], C.sub, 13.5, 30);
    var by = 340;
    S("rect", { x: 60, y: by, width: 840, height: 60, rx: 10, fill: C.panel }, g);
    TX(g, 480, by + 26, "instance-level 3D labels - not 2D polygons, not bounding boxes -", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
    TX(g, 480, by + 48, "collected by novices through a paint metaphor", { fill: C.teal, "font-size": 15, "text-anchor": "middle" });
  });

  // ---- Scene 5: the dataset + benchmarks ----
  step("One month of walking becomes a dataset", "step 5 / 6  -  ScanNet: Richly-Annotated 3D Reconstructions of Indoor Scenes (Dai et al.; CVPR 2017)", function (g) {
    function stat(x, big, small) {
      panel(g, x, 100, 270, 110, "", C.sub);
      TX(g, x + 135, 152, big, { fill: C.teal, "font-size": 30, "font-weight": "bold", "text-anchor": "middle" });
      TX(g, x + 135, 184, small, { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    }
    stat(60, "1513", "scene reconstructions");
    stat(345, "2.49M", "RGB-D frames (vs 2.48M for SceneNN)");
    stat(630, "36,213", "labeled object instances");
    var tasks = [
      ["3D object classification", "17 categories, 9,677 train / 2,606 test instances"],
      ["semantic voxel labeling", "21 classes, 749,768 train / 150,000 test samples"],
      ["CAD model retrieval", "ScanNet objects queried against ShapeNetCore"],
    ];
    var y = 250;
    for (var i = 0; i < tasks.length; i++) {
      S("rect", { x: 60, y: y, width: 840, height: 52, rx: 8, fill: C.panel }, g);
      TX(g, 80, y + 22, tasks[i][0], { fill: C.teal, "font-size": 14, "font-weight": "bold" });
      TX(g, 80, y + 42, tasks[i][1], { fill: C.sub, "font-size": 12.5 });
      y += 62;
    }
    TX(g, 60, 470, "same 3D CNN baselines everywhere - the data is the variable", { fill: C.sub, "font-size": 13.5 });
  });

  // ---- Scene 6: transfer is the result ----
  step("Real data transfers; synthetic data does not", "step 6 / 6  -  ScanNet: Richly-Annotated 3D Reconstructions of Indoor Scenes (Dai et al.; CVPR 2017)", function (g) {
    TX(g, 70, 100, "object classification accuracy on REAL ScanNet test objects (%)", { fill: C.sub, "font-size": 14.5, "font-weight": "bold" });
    var bars = [
      ["ScanNet + ShapeNet", 76.6, C.teal],
      ["ScanNet", 74.9, C.teal],
      ["NYU", 53.2, C.orange],
      ["ShapeNet only", 39.5, C.red],
    ];
    var x0 = 300, wMax = 470, vmax = 100, dy = 44, y0 = 130;
    for (var i = 0; i < bars.length; i++) {
      hbar(g, x0, y0 + i * dy, wMax, bars[i][1], vmax, bars[i][2], bars[i][0]);
    }
    TX(g, 300, 330, "and CAD retrieval jumps from 12.7% to 77.5% top-1 when", { fill: C.sub, "font-size": 13.5 });
    TX(g, 300, 356, "real and synthetic data share one training embedding (Table 6)", { fill: C.sub, "font-size": 13.5 });
    var by = 390;
    panel(g, 60, by, 840, 96, "reading", C.teal);
    TX(g, 80, by + 58, "the contribution is data, not architecture - the same 3D CNN baselines", { fill: C.sub, "font-size": 14 });
    TX(g, 80, by + 80, "double in accuracy on real scenes when trained on ScanNet (Table 4)", { fill: C.teal, "font-size": 13.5 });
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
      headTx.textContent = ["3D deep learning was starving for data", "Capture: an iPad and a depth sensor", "The server does the geometry, automatically", "Labels from the crowd, painted in 3D", "One month of walking becomes a dataset", "Real data transfers; synthetic data does not"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  ScanNet: Richly-Annotated 3D Reconstructions of Indoor Scenes (Dai et al.; CVPR 2017)";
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