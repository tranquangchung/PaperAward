/* C3D: 3D CONVOLUTIONAL NETWORKS FOR VIDEO FEATURES - animation.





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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }


  C.green = "#39d98a";
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function note(g, l1, l2) {
    box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, l1, { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, l2, { "font-size": 12.5, fill: C.sub });
  }
  function bar(g, x, base, w, h, col) {
    return S("rect", { x: x, y: base - h, width: w, height: h, rx: 4, fill: col }, g);
  }

  /* ---------- scene 1: why 2D convolutions fail on video ---------- */
  step("Video is a volume of frames, but a 2D filter's temporal receptive field is one frame - applied per frame or over frames-as-channels, motion never activates a unit.",
    "2D convs collapse time into appearance; 3D kernels spanning 3 frames can finally fire on motion.", function (g) {
    box(g, 40, 118, 420, 168, C.red);
    txt(g, 58, 142, "2D convolution on video", { "font-size": 13, fill: C.red, "font-weight": 700 });
    S("rect", { x: 60, y: 158, width: 62, height: 46, rx: 3, fill: "none", stroke: C.dim }, g);
    S("rect", { x: 70, y: 152, width: 62, height: 46, rx: 3, fill: "none", stroke: C.sub }, g);
    S("rect", { x: 80, y: 146, width: 62, height: 46, rx: 3, fill: "#10161d", stroke: C.text }, g);
    S("rect", { x: 88, y: 154, width: 18, height: 14, fill: "none", stroke: C.orange, "stroke-dasharray": "3,2" }, g);
    txt(g, 84, 222, "3 frames", { "font-size": 10, fill: C.dim });
    arrow(g, 150, 176, 196, 176, C.line);
    S("rect", { x: 202, y: 156, width: 96, height: 40, rx: 3, fill: "#10161d", stroke: C.text }, g);
    txt(g, 218, 180, "output image", { "font-size": 10.5, fill: C.sub });
    txt(g, 58, 246, "temporal receptive field = 1 frame:", { "font-size": 11, fill: C.sub });
    txt(g, 58, 262, "patterns spanning frames - velocity, direction,", { "font-size": 11, fill: C.sub });
    txt(g, 58, 278, "interaction - never activate any unit.", { "font-size": 11, fill: C.dim });
    box(g, 500, 118, 420, 168, C.green);
    txt(g, 518, 142, "3D convolution, kernel 3x3x3", { "font-size": 13, fill: C.green, "font-weight": 700 });
    S("rect", { x: 520, y: 158, width: 62, height: 46, rx: 3, fill: "none", stroke: C.dim }, g);
    S("rect", { x: 530, y: 152, width: 62, height: 46, rx: 3, fill: "none", stroke: C.sub }, g);
    S("rect", { x: 540, y: 146, width: 62, height: 46, rx: 3, fill: "#10161d", stroke: C.text }, g);
    S("rect", { x: 516, y: 150, width: 10, height: 52, rx: 2, fill: "none", stroke: C.green, "stroke-width": 2 }, g);
    txt(g, 512, 222, "kernel spans 3 frames", { "font-size": 10, fill: C.dim });
    arrow(g, 626, 176, 672, 176, C.line);
    S("rect", { x: 678, y: 150, width: 84, height: 52, rx: 3, fill: "#10161d", stroke: C.text }, g);
    S("rect", { x: 690, y: 144, width: 84, height: 52, rx: 3, fill: "none", stroke: C.sub }, g);
    txt(g, 690, 180, "volume out", { "font-size": 10.5, fill: C.sub });
    txt(g, 776, 138, "time kept", { "font-size": 10, fill: C.green });
    txt(g, 518, 246, "one output sees a 3-frame, 3x3 neighborhood:", { "font-size": 11, fill: C.sub });
    txt(g, 518, 262, "a single unit can fire on 'ball moving right';", { "font-size": 11, fill: C.sub });
    txt(g, 518, 278, "stack them: deep spatiotemporal features.", { "font-size": 11, fill: C.dim });
    box(g, 40, 306, 880, 60, C.line);
    var chips = [["1.1M", "sports videos (Sports-1M)"], ["487", "sport categories"], ["5x / 100x", "categories / videos vs UCF101"]];
    var cx = 80;
    for (var i = 0; i < chips.length; i++) {
      txt(g, cx, 332, chips[i][0], { "font-size": 17, fill: C.text, "font-weight": 700 });
      txt(g, cx, 352, chips[i][1], { "font-size": 10.5, fill: C.sub });
      cx += 290;
    }
    note(g, "2D on frames-as-channels still outputs an image: after the first layer, motion has collapsed into appearance.",
      "The training data answers scale: 1.1M weakly-labeled videos give 3D convolutions enough motion to learn from.");
    return { update: function () {} };
  });

  /* ---------- scene 2: architecture + depth search ---------- */
  step("The search fixes spatial 3x3 kernels and varies only temporal depth: homogeneous depth-3 wins on UCF101, and the final C3D scales that recipe to eight conv layers.",
    "Final C3D: 8 conv 3x3x3 + 5 pool3d (pool1 spatial-only) + fc6/fc7 4096 - about 17.5M params.", function (g) {
    function lbox(x, y, w, name, num, col) {
      box(g, x, y, w, 44, col || C.line);
      txt(g, x + 7, y + 18, name, { "font-size": 10, fill: col || C.text, "font-weight": 700 });
      txt(g, x + 7, y + 34, num, { "font-size": 10, fill: C.sub });
    }
    box(g, 40, 124, 80, 44, C.blue);
    txt(g, 47, 142, "input", { "font-size": 10, fill: C.blue, "font-weight": 700 });
    txt(g, 47, 158, "3x16x128x171", { "font-size": 8.5, fill: C.sub });
    lbox(124, 124, 70, "conv1", "64"); lbox(198, 124, 22, "p1", "", C.green);
    lbox(224, 124, 70, "conv2", "128"); lbox(298, 124, 22, "p2", "");
    lbox(324, 124, 74, "conv3", "256"); lbox(402, 124, 22, "p3", "");
    lbox(428, 124, 74, "conv4", "256");
    arrow(g, 465, 172, 465, 196, C.line);
    lbox(40, 200, 74, "conv5", "512"); lbox(118, 200, 22, "p4", "");
    lbox(144, 200, 74, "conv6", "512"); lbox(222, 200, 22, "p5", "");
    lbox(248, 200, 74, "conv7", "512"); lbox(326, 200, 22, "p6", "");
    lbox(352, 200, 74, "conv8", "512");
    lbox(440, 200, 88, "fc6", "4096", C.purple);
    lbox(532, 200, 88, "fc7", "4096", C.purple);
    lbox(624, 200, 88, "softmax", "487 classes", C.orange);
    txt(g, 198, 182, "pool1 is 1x2x2, stride 1x2x2:", { "font-size": 10, fill: C.green });
    txt(g, 198, 258, "all other pools: 2x2x2, stride 2 - spatial-only first layer keeps motion alive.", { "font-size": 10.5, fill: C.dim });
    box(g, 40, 286, 880, 140, C.line);
    txt(g, 60, 310, "architecture search on UCF101 (Sec. 3.2): fix spatial 3x3, vary temporal depth d", { "font-size": 12.5, fill: C.text, "font-weight": 700 });
    txt(g, 60, 336, "homogeneous nets:", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 354, "depth-1 (2D per frame): significantly worst", { "font-size": 11.5, fill: C.red });
    txt(g, 60, 372, "depth-3: best; depth-5 / depth-7: below it", { "font-size": 11.5, fill: C.green });
    txt(g, 60, 390, "larger spatial (5x5), full res: same ordering", { "font-size": 11.5, fill: C.dim });
    txt(g, 500, 336, "varying-depth nets:", { "font-size": 11.5, fill: C.sub });
    txt(g, 500, 354, "increasing 3-3-5-5-7 / decreasing 7-5-5-3-3", { "font-size": 11.5, fill: C.sub });
    txt(g, 500, 372, "both below homogeneous depth-3", { "font-size": 11.5, fill: C.dim });
    txt(g, 500, 390, "conclusion: homogeneous 3x3x3 everywhere", { "font-size": 11.5, fill: C.green });
    note(g, "pool1 stays spatial-only: a 16-frame clip can be temporally pooled just four times - halving time in layer one kills motion.",
      "Search scaled up: net-128 (17.5M params) beats net-64 by 3.1% on UCF101, the best accuracy-per-memory point.");
    return { update: function () {} };
  });

  /* ---------- scene 3: training recipe + descriptor pipeline ---------- */
  step("Trained on Sports-1M with plain SGD, C3D becomes a feature extractor: sliding 16-frame clips feed fc6, and clip averaging plus L2 normalization yields one vector.",
    "Descriptor: fc6 averaged over overlapping clips, L2-normalized - one 4096-d vector per video.", function (g) {
    box(g, 40, 118, 430, 310, C.blue);
    txt(g, 58, 144, "training: Sports-1M", { "font-size": 13.5, fill: C.blue, "font-weight": 700 });
    var tl = ["1.1M sports videos, 487 categories",
      "five random 2-second clips per video",
      "frames resized to 128x171",
      "jitter: random 16x112x112 crops",
      "horizontal flip with 50% probability",
      "SGD, mini-batch 30, lr 0.003",
      "lr divided by 2 every 150K iterations",
      "stopped at 1.9M iterations (~13 epochs)",
      "variant: fine-tuned from I380K-pretrained net"];
    var ty = 172;
    for (var i = 0; i < tl.length; i++) {
      txt(g, 58, ty, "- " + tl[i], { "font-size": 11.5, fill: C.sub });
      ty += 26;
    }
    box(g, 500, 118, 420, 310, C.green);
    txt(g, 518, 144, "one video -> one descriptor", { "font-size": 13.5, fill: C.green, "font-weight": 700 });
    var chain = ["video", "16-frame clips, 8-frame overlap", "C3D conv+pool stack",
      "fc6 (4096) per clip", "average over clips", "L2 normalize -> 4096-d, in [0,1]"];
    var cy = 158;
    for (var j = 0; j < chain.length; j++) {
      var last = (j === chain.length - 1);
      box(g, 540, cy, 340, 32, last ? C.green : C.line);
      txt(g, 556, cy + 21, chain[j], { "font-size": 11.5, fill: last ? C.green : C.sub, "font-weight": last ? 700 : 400 });
      if (!last) arrow(g, 710, cy + 32, 710, cy + 40, C.line);
      cy += 40;
    }
    txt(g, 518, cy + 12, "linear SVM on the descriptor - no conv retraining,", { "font-size": 11, fill: C.dim });
    txt(g, 518, cy + 27, "same frozen backbone for every benchmark.", { "font-size": 11, fill: C.dim });
    note(g, "Five 2-second clips per video, random crops and flips: image-net augmentation discipline, applied in space and time.",
      "One backbone, every task: the frozen descriptor feeds SVMs on Sports-1M, UCF101, ASLAN, scenes, and objects alike.");
    return { update: function () {} };
  });

  /* ---------- scene 4: UCF101 + transfer ---------- */
  step("On UCF101 a single C3D net beats every RGB-only pipeline; the same frozen features also top action similarity, scene recognition, and egocentric object detection.",
    "UCF101: one C3D net beats every RGB-only pipeline; C3D + iDT tops the table at 90.4.", function (g) {
    var rows = [
      ["DeepVideo (RGB)", 65.4, C.blue], ["Imagenet fc6 + SVM", 68.8, C.blue],
      ["iDT bag-of-words", 76.2, C.orange], ["C3D (1 net)", 82.3, C.green],
      ["C3D (3 nets)", 85.2, C.green], ["Two-stream CNN", 88.0, C.blue],
      ["C3D + iDT", 90.4, C.purple],
    ];
    var y = 132, sc = function (v) { return v / 100 * 400; };
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      txt(g, 236, y + 12, r[0], { "font-size": 11, fill: C.sub, "text-anchor": "end" });
      bar(g, 244, y + 26, sc(r[1]), 16, r[2]);
      txt(g, 244 + sc(r[1]) + 8, y + 22, String(r[1]), { "font-size": 11, fill: C.text });
      y += 30;
    }
    txt(g, 40, y + 12, "green = C3D   blue = RGB-only   orange = hand-crafted   purple = C3D + flow", { "font-size": 10.5, fill: C.dim });
    box(g, 660, 118, 260, 226, C.line);
    txt(g, 678, 142, "transfer, same features", { "font-size": 12.5, fill: C.text, "font-weight": 700 });
    var tr = [["ASLAN similarity", "78.3", "iDT+FV 68.7"],
      ["Maryland scenes", "87.7", "prev best 77.7"],
      ["YUPENN scenes", "98.1", "prev best 96.2"],
      ["egocentric objects", "22.3", "prev best 12.0"],
      ["10-d PCA (UCF101)", "52.8%", "others ~32%"]];
    var py = 166;
    for (var j = 0; j < tr.length; j++) {
      txt(g, 678, py, tr[j][0], { "font-size": 10.5, fill: C.sub });
      txt(g, 902, py, tr[j][1], { "font-size": 11, fill: C.green, "font-weight": 700, "text-anchor": "end" });
      txt(g, 678, py + 13, tr[j][2], { "font-size": 9.5, fill: C.dim });
      py += 36;
    }
    note(g, "Adding Imagenet features to C3D gains only +0.6 on UCF101: the descriptor already contains appearance and motion.",
      "The hand-crafted stack is not redundant everywhere: appending iDT still adds +5.2, topping the table at 90.4.");
    return { update: function () {} };
  });

  /* ---------- scene 5: runtime + legacy ---------- */
  step("Speed sealed the deal: the learned descriptor costs two orders of magnitude less compute than flow-based features - and outperforms them anyway.",
    "C3D featurizes all of UCF101 in 2.2 GPU-hours - 91x faster than iDT, 274x faster than Brox on GPU.", function (g) {
    var st = [
      [40, C.green, "2.2 h", "GPU (K40), 313.9 fps", "C3D - the new default"],
      [340, C.orange, "202.2 h", "CPU, 3.5 fps", "iDT - 91x slower"],
      [640, C.red, "607.8 h", "GPU, 1.2 fps", "Brox flow - 274x slower"],
    ];
    for (var i = 0; i < st.length; i++) {
      var s = st[i];
      box(g, s[0], 118, 280, 118, s[1]);
      txt(g, s[0] + 20, 158, s[2], { "font-size": 26, fill: s[1], "font-weight": 700 });
      txt(g, s[0] + 20, 184, s[3], { "font-size": 11.5, fill: C.sub });
      txt(g, s[0] + 20, 208, s[4], { "font-size": 11, fill: C.dim });
    }
    txt(g, 40, 258, "hours to extract features for all of UCF101 (Brox on CPU: 2513.9 h, 0.3 fps)", { "font-size": 11, fill: C.dim });
    box(g, 40, 276, 880, 150, C.line);
    txt(g, 60, 302, "three lessons that stuck", { "font-size": 13, fill: C.text, "font-weight": 700 });
    txt(g, 60, 330, "1. slide in time - 3D convolutions beat 2D for motion, decisively.", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 352, "2. small uniform kernels - homogeneous 3x3x3 wins the depth search and scales.", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 374, "3. one frozen descriptor - averaged fc6 + L2 norm replaced hand-crafted stacks.", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 402, "Legacy: I3D, S3D, R(2+1)D and video transformers all descend from this search.", { "font-size": 11, fill: C.green });
    note(g, "Remember: slide in time, keep kernels small and uniform, average fc6 - motion learned, not engineered.",
      "One caveat to carry forward: 16-frame clips fix temporal context at ~0.6 s, so long actions need clip-level handling.");
    return { update: function () {} };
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
    TX(svg, 40, 54, "C3D: 3D CONVOLUTIONAL NETWORKS FOR VIDEO FEATURES", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ICCV 2014: homogeneous 3x3x3 convs on 1.1M videos - one 4096-d descriptor, 91x faster than iDT", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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