/* rmpe-iccv2017 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/rmpe-iccv2017.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

    step("Problem: a single-person pose net (SPPE) is fragile — even a 'correct' box with IoU > 0.5 can shift it off-center and body parts vanish from the heatmaps.", "Fig. 1 · localization error problem", function (g) {
      var ar = arrowFn([]);
      S("rect", { x: 60, y: 130, width: 240, height: 300, fill: "#161d26", rx: 6, opacity: 0 }, g);
      var person = function (x, y, col) {
        S("circle", { cx: x, cy: y, r: 12, fill: col, opacity: 0 }, g);
        S("line", { x1: x, y1: y + 12, x2: x, y2: y + 55, stroke: col, "stroke-width": 4, opacity: 0 }, g);
        S("line", { x1: x - 20, y1: y + 26, x2: x + 20, y2: y + 26, stroke: col, "stroke-width": 4, opacity: 0 }, g);
        S("line", { x1: x, y1: y + 55, x2: x - 14, y2: y + 85, stroke: col, "stroke-width": 4, opacity: 0 }, g);
        S("line", { x1: x, y1: y + 55, x2: x + 14, y2: y + 85, stroke: col, "stroke-width": 4, opacity: 0 }, g);
      };
      person(180, 190, C.teal);
      S("rect", { x: 118, y: 160, width: 124, height: 180, fill: "none", stroke: C.red, "stroke-width": 3, opacity: 0 }, g);
      S("rect", { x: 150, y: 185, width: 124, height: 180, fill: "none", stroke: C.orange, "stroke-width": 3, "stroke-dasharray": "6 5", opacity: 0 }, g);
      TX(g, 118, 150, "red = ground truth", { fill: C.red, "font-size": 14, opacity: 0 });
      TX(g, 150, 388, "yellow = detected, IoU > 0.5", { fill: C.orange, "font-size": 14, opacity: 0 });
      S("rect", { x: 380, y: 150, width: 170, height: 120, fill: "#101722", rx: 6, opacity: 0 }, g);
      person(465, 180, C.blue);
      TX(g, 385, 292, "SPPE on red box", { fill: C.sub, "font-size": 14, opacity: 0 });
      TX(g, 385, 312, "all joints found ✓", { fill: C.teal, "font-size": 14, opacity: 0 });
      S("rect", { x: 620, y: 150, width: 170, height: 120, fill: "#101722", rx: 6, opacity: 0 }, g);
      person(690, 180, C.grey);
      S("circle", { cx: 690, cy: 178, r: 5, fill: C.red, opacity: 0 }, g);
      TX(g, 625, 292, "SPPE on yellow box", { fill: C.sub, "font-size": 14, opacity: 0 });
      TX(g, 625, 312, "head + legs missing ✕", { fill: C.red, "font-size": 14, opacity: 0 });
      TX(g, 380, 370, "small translation or crop changes SPPE output drastically —", { fill: C.ink, "font-size": 16, opacity: 0 });
      TX(g, 380, 394, "and duplicate boxes give duplicate poses (Fig. 2).", { fill: C.ink, "font-size": 16, opacity: 0 });
      return { update: fadeAll(g) };
    });
    step("RMPE keeps the two-step design but repairs it: a symmetric STN wraps the pose net, training-time tricks keep crops person-centered, and a learned NMS removes duplicates.", "pipeline · Fig. 3", function (g) {
      var ar = arrowFn([]);
      var box = function (x, y, w, h, fill, label, sub, col) {
        S("rect", { x: x, y: y, width: w, height: h, fill: fill, rx: 8, opacity: 0 }, g);
        TX(g, x + w / 2, y + h / 2 - 4, label, { fill: col, "font-size": 17, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
        if (sub) TX(g, x + w / 2, y + h / 2 + 18, sub, { fill: C.sub, "font-size": 13, "text-anchor": "middle", opacity: 0 });
      };
      box(50, 180, 130, 70, "#16202c", "Detector", "SSD-512", C.ink);
      box(240, 180, 100, 70, "#3a3320", "STN", "warp crop", C.orange);
      box(400, 180, 130, 70, "#1b2c46", "SPPE", "hourglass", C.blue);
      box(590, 180, 100, 70, "#3a2030", "SDTN", "map back", C.red);
      box(750, 180, 140, 70, "#12302a", "Pose NMS", "learned", C.teal);
      ar(180, 215, 238, 215, C.line, g);
      ar(340, 215, 398, 215, C.line, g);
      ar(530, 215, 588, 215, C.line, g);
      ar(690, 215, 748, 215, C.line, g);
      S("rect", { x: 235, y: 300, width: 300, height: 64, fill: "none", stroke: C.dim, "stroke-width": 1.5, rx: 8, "stroke-dasharray": "5 5", opacity: 0 }, g);
      TX(g, 385, 326, "training only:", { fill: C.sub, "font-size": 14, "text-anchor": "middle", opacity: 0 });
      TX(g, 385, 348, "PGPG proposals + frozen parallel SPPE", { fill: C.purple, "font-size": 14, "text-anchor": "middle", opacity: 0 });
      ar(300, 298, 292, 254, C.dim, g);
      ar(470, 298, 466, 254, C.dim, g);
      TX(g, 50, 420, "boxes inflated 30%  ·  STN = ResNet-18 loc net  ·  SDTN inverts the warp exactly", { fill: C.sub, "font-size": 15, opacity: 0 });
      return { update: fadeAll(g) };
    });
    step("Symmetric STN: a learned affine warp centers the person before SPPE; the SDTN computes the inverse γ so poses return to image coordinates. A frozen parallel SPPE forbids lazy warps.", "Fig. 4 · SSTN + parallel SPPE", function (g) {
      var ar = arrowFn([]);
      S("rect", { x: 60, y: 140, width: 170, height: 220, fill: "#161d26", rx: 6, opacity: 0 }, g);
      S("circle", { cx: 105, cy: 200, r: 11, fill: C.teal, opacity: 0 }, g);
      S("line", { x1: 105, y1: 212, x2: 105, y2: 248, stroke: C.teal, "stroke-width": 4, opacity: 0 }, g);
      S("line", { x1: 105, y1: 248, x2: 92, y2: 276, stroke: C.teal, "stroke-width": 4, opacity: 0 }, g);
      S("line", { x1: 105, y1: 248, x2: 118, y2: 276, stroke: C.teal, "stroke-width": 4, opacity: 0 }, g);
      S("rect", { x: 120, y: 215, width: 95, height: 130, fill: "none", stroke: C.orange, "stroke-width": 2.5, "stroke-dasharray": "6 5", opacity: 0 }, g);
      TX(g, 60, 128, "sloppy box", { fill: C.orange, "font-size": 14, opacity: 0 });
      ar(245, 250, 320, 250, C.line, g);
      TX(g, 258, 238, "STN: θ", { fill: C.orange, "font-size": 15, opacity: 0 });
      S("rect", { x: 335, y: 155, width: 140, height: 190, fill: "#161d26", rx: 6, opacity: 0 }, g);
      S("circle", { cx: 405, cy: 205, r: 11, fill: C.teal, opacity: 0 }, g);
      S("line", { x1: 405, y1: 217, x2: 405, y2: 253, stroke: C.teal, "stroke-width": 4, opacity: 0 }, g);
      S("line", { x1: 405, y1: 253, x2: 392, y2: 281, stroke: C.teal, "stroke-width": 4, opacity: 0 }, g);
      S("line", { x1: 405, y1: 253, x2: 418, y2: 281, stroke: C.teal, "stroke-width": 4, opacity: 0 }, g);
      S("rect", { x: 355, y: 170, width: 100, height: 160, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 335, 368, "person-centered crop", { fill: C.teal, "font-size": 14, opacity: 0 });
      ar(490, 250, 560, 250, C.line, g);
      S("rect", { x: 575, y: 175, width: 120, height: 60, fill: "#1b2c46", rx: 8, opacity: 0 }, g);
      TX(g, 635, 212, "SPPE", { fill: C.blue, "font-size": 16, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
      S("rect", { x: 575, y: 285, width: 120, height: 60, fill: "#2a1c26", rx: 8, "stroke-dasharray": "5 5", stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 635, 309, "parallel SPPE", { fill: C.purple, "font-size": 13, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
      TX(g, 635, 330, "frozen · center loss", { fill: C.sub, "font-size": 12, "text-anchor": "middle", opacity: 0 });
      ar(695, 205, 760, 205, C.line, g);
      TX(g, 765, 200, "pose", { fill: C.sub, "font-size": 14, opacity: 0 });
      ar(695, 315, 760, 230, C.purple, g);
      S("rect", { x: 60, y: 410, width: 830, height: 56, fill: "#121821", rx: 8, opacity: 0 }, g);
      TX(g, 76, 434, "SDTN: γ₁₂ = (θ₁θ₂)⁻¹,  γ₃ = −(γ₁γ₂)θ₃ — gradients flow back through the inverse warp.", { fill: C.ink, "font-size": 15, opacity: 0 });
      TX(g, 76, 456, "Frozen branch: off-center crops cost big error, so STN must center the person (train only).", { fill: C.sub, "font-size": 15, opacity: 0 });
      return { update: fadeAll(g) };
    });
    step("Parametric pose NMS: overlapping poses are merged with a learned distance — soft joint-confidence match plus spatial proximity — and its thresholds are fit on validation data.", "Fig. 3 right · pose NMS", function (g) {
      var ar = arrowFn([]);
      var skel = function (x, y, col, sw) {
        S("circle", { cx: x, cy: y, r: 8, fill: "none", stroke: col, "stroke-width": sw, opacity: 0 }, g);
        S("line", { x1: x, y1: y + 8, x2: x, y2: y + 42, stroke: col, "stroke-width": sw, opacity: 0 }, g);
        S("line", { x1: x - 16, y1: y + 20, x2: x + 16, y2: y + 20, stroke: col, "stroke-width": sw, opacity: 0 }, g);
        S("line", { x1: x, y1: y + 42, x2: x - 12, y2: y + 70, stroke: col, "stroke-width": sw, opacity: 0 }, g);
        S("line", { x1: x, y1: y + 42, x2: x + 12, y2: y + 70, stroke: col, "stroke-width": sw, opacity: 0 }, g);
      };
      skel(130, 170, C.teal, 4);
      skel(150, 175, C.orange, 2);
      skel(118, 180, C.red, 2);
      TX(g, 60, 300, "3 detections,", { fill: C.sub, "font-size": 15, opacity: 0 });
      TX(g, 60, 322, "1 person", { fill: C.ink, "font-size": 15, "font-weight": 700, opacity: 0 });
      ar(250, 245, 340, 245, C.line, g);
      TX(g, 252, 218, "d ≤ η ? delete", { fill: C.orange, "font-size": 13, opacity: 0 });
      S("rect", { x: 355, y: 150, width: 250, height: 160, fill: "#121821", rx: 8, opacity: 0 }, g);
      TX(g, 372, 182, "d = KSim + λ · HSim", { fill: C.ink, "font-size": 18, "font-weight": 700, opacity: 0 });
      TX(g, 372, 212, "KSim: tanh(conf) product,", { fill: C.sub, "font-size": 14, opacity: 0 });
      TX(g, 372, 232, "joint inside 1/10-box", { fill: C.sub, "font-size": 14, opacity: 0 });
      TX(g, 372, 256, "HSim: Gaussian on joint distance", { fill: C.sub, "font-size": 14, opacity: 0 });
      TX(g, 372, 286, "Λ = {σ₁, σ₂, λ}, η learned", { fill: C.teal, "font-size": 14, opacity: 0 });
      ar(620, 230, 700, 230, C.line, g);
      skel(760, 165, C.teal, 4);
      TX(g, 700, 300, "keep most confident,", { fill: C.sub, "font-size": 15, opacity: 0 });
      TX(g, 700, 322, "delete the rest", { fill: C.teal, "font-size": 15, "font-weight": 700, opacity: 0 });
      S("rect", { x: 355, y: 350, width: 535, height: 52, fill: "#16202c", rx: 8, opacity: 0 }, g);
      TX(g, 372, 372, "1,300 validation images: 1.8 s (RMPE) vs 62.2 s (prior NMS)", { fill: C.ink, "font-size": 15, opacity: 0 });
      TX(g, 372, 393, "4 parameters optimized two-at-a-time for maximal validation mAP", { fill: C.sub, "font-size": 14, opacity: 0 });
      return { update: fadeAll(g) };
    });
    step("PGPG teaches the module the detector's real error patterns: box offsets are modeled per atomic pose (k-means cluster of torso-normalized poses) as a Gaussian mixture.", "Fig. 5 · pose-guided proposals", function (g) {
      var ar = arrowFn([]);
      TX(g, 60, 135, "1. torso-normalize all poses", { fill: C.sub, "font-size": 15, opacity: 0 });
      TX(g, 60, 158, "2. k-means → atomic poses", { fill: C.sub, "font-size": 15, opacity: 0 });
      TX(g, 60, 181, "3. offsets δB = detected − GT box", { fill: C.sub, "font-size": 15, opacity: 0 });
      TX(g, 60, 204, "   normalized by GT side length", { fill: C.sub, "font-size": 15, opacity: 0 });
      TX(g, 60, 227, "4. fit Gaussian mixture per pose", { fill: C.sub, "font-size": 15, opacity: 0 });
      TX(g, 60, 250, "5. dense sampling → many", { fill: C.teal, "font-size": 15, opacity: 0 });
      TX(g, 60, 273, "   imperfect training boxes", { fill: C.teal, "font-size": 15, opacity: 0 });
      var axes = function (x, y) {
        S("line", { x1: x, y1: y, x2: x + 300, y2: y, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
        S("line", { x1: x, y1: y, x2: x, y2: y - 160, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
      };
      axes(450, 400);
      var curve = function (col, mu, amp) {
        var pts = [];
        for (var i = 0; i <= 40; i++) {
          var t = i / 40, x = 450 + t * 300;
          var v = amp * Math.exp(-Math.pow(t - mu, 2) / 0.012);
          pts.push(x + "," + (400 - v * 140));
        }
        S("polyline", { points: pts.join(" "), fill: "none", stroke: col, "stroke-width": 2.5, opacity: 0 }, g);
      };
      curve(C.blue, 0.42, 1.0);
      curve(C.orange, 0.5, 0.7);
      curve(C.purple, 0.55, 0.45);
      TX(g, 575, 430, "offset distribution per atomic pose", { fill: C.sub, "font-size": 14, "text-anchor": "middle", opacity: 0 });
      TX(g, 450, 220, "x_min's offset (schematic)", { fill: C.dim, "font-size": 13, opacity: 0 });
      S("rect", { x: 60, y: 320, width: 320, height: 64, fill: "#121821", rx: 8, opacity: 0 }, g);
      TX(g, 76, 345, "w/o PGPG: 73.0 mAP  →  full: 80.8", { fill: C.ink, "font-size": 15, opacity: 0 });
      TX(g, 76, 367, "random jitter baseline: 77.9", { fill: C.sub, "font-size": 14, opacity: 0 });
      return { update: fadeAll(g) };
    });
    step("Result: 76.7 mAP on MPII multi-person — 3.3 above the hard-joint state of the art — and 82.1 mAP / 72.3 COCO AP with a stronger detector and pose net.", "Table 1 · Table 2", function (g) {
      var ar = arrowFn([]);
      var tiles = [
        { x: 60, v: "76.7", l: "MPII mAP (RMPE)", c: C.teal },
        { x: 350, v: "82.1", l: "MPII mAP (RMPE++)", c: C.blue },
        { x: 640, v: "72.3", l: "COCO AP (RMPE++)", c: C.purple }
      ];
      for (var i = 0; i < tiles.length; i++) {
        var t = tiles[i];
        S("rect", { x: t.x, y: 150, width: 250, height: 150, fill: "#121821", rx: 10, opacity: 0 }, g);
        TX(g, t.x + 125, 240, t.v, { fill: t.c, "font-size": 52, "font-weight": 800, "text-anchor": "middle", opacity: 0 });
        TX(g, t.x + 125, 278, t.l, { fill: C.sub, "font-size": 15, "text-anchor": "middle", opacity: 0 });
      }
      TX(g, 60, 350, "previous best on MPII: 75.6 (PAF)  ·  COCO: on par with Megvii 72.1", { fill: C.sub, "font-size": 16, opacity: 0 });
      var barY = 396, scale = 6.6;
      S("rect", { x: 60, y: barY, width: 75.6 * scale, height: 26, fill: C.grey, rx: 4, opacity: 0 }, g);
      TX(g, 70, barY + 19, "prior SOTA 75.6", { fill: C.ink, "font-size": 14, opacity: 0 });
      S("rect", { x: 60, y: barY + 38, width: 76.7 * scale, height: 26, fill: C.teal, rx: 4, opacity: 0 }, g);
      TX(g, 70, barY + 57, "RMPE 76.7", { fill: "#0e1217", "font-size": 14, "font-weight": 700, opacity: 0 });
      S("rect", { x: 60, y: barY + 76, width: 84.2 * scale, height: 14, fill: "none", stroke: C.dim, "stroke-dasharray": "4 4", opacity: 0 }, g);
      TX(g, 60 + 84.2 * scale + 10, barY + 87, "oracle GT boxes 84.2", { fill: C.dim, "font-size": 13, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "RMPE: Regional Multi-Person Pose Estimation", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hao-Shu Fang, Shuqin Xie, Yu-Wing Tai, Cewu Lu · Shanghai Jiao Tong University / Tencent · ICCV 2017", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();