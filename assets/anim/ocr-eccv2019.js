/* Object-Contextual Representations for Semantic Segmentation
 * (Yuan, Chen, Wang - ECCV 2019):
 * OCR - soft object regions from the backbone, region pooling, pixel-region
 * relations, two-softmax context transfer, oracle-vs-learned results.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ocr-eccv2019.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  function cl01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  step("A pixel's class is its object's class - ASPP's context ignores that.",
    "OCR - scene 1 of 6: why multi-scale context is the wrong carrier", function (g) {
    function mini(parent, x0) {
      S("rect", { x: x0, y: 130, width: 340, height: 70, fill: "#182533" }, parent);
      S("rect", { x: x0, y: 200, width: 340, height: 70, fill: "#1c2733" }, parent);
      S("rect", { x: x0, y: 270, width: 340, height: 80, fill: "#1a1f26" }, parent);
      S("rect", { x: x0 + 150, y: 236, width: 130, height: 42, rx: 8, fill: "#274a6d", stroke: C.blue }, parent);
      S("rect", { x: x0 + 175, y: 220, width: 74, height: 22, rx: 6, fill: "#274a6d", stroke: C.blue }, parent);
      S("circle", { cx: x0 + 185, cy: 280, r: 10, fill: "#0e1217", stroke: C.dim }, parent);
      S("circle", { cx: x0 + 252, cy: 280, r: 10, fill: "#0e1217", stroke: C.dim }, parent);
      S("rect", { x: x0 + 205, y: 248, width: 9, height: 9, fill: C.red }, parent);
    }
    var pa = S("g", { opacity: 0 }, g);
    S("rect", { x: 70, y: 118, width: 360, height: 246, rx: 8, fill: "#0f151c", stroke: C.line }, pa);
    mini(pa, 90);
    var da = S("g", { opacity: 0 }, g);
    var dotsA = [[40, 158, C.orange], [160, 168, C.orange], [290, 152, C.orange],
      [100, 218, "#d9c8a0"], [250, 224, "#d9c8a0"], [30, 306, "#d9c8a0"],
      [120, 322, "#d9c8a0"], [240, 312, "#d9c8a0"], [320, 326, "#d9c8a0"],
      [170, 255, C.blue], [258, 250, C.blue]];
    for (var i = 0; i < dotsA.length; i++) {
      S("circle", { cx: 90 + dotsA[i][0], cy: dotsA[i][1], r: 5, fill: dotsA[i][2] }, da);
    }
    var pb = S("g", { opacity: 0 }, g);
    S("rect", { x: 550, y: 118, width: 360, height: 246, rx: 8, fill: "#0f151c", stroke: C.line }, pb);
    mini(pb, 570);
    var db = S("g", { opacity: 0 }, g);
    var dotsB = [[165, 250], [195, 244], [225, 256], [255, 248], [282, 258], [210, 262]];
    for (var j = 0; j < dotsB.length; j++) {
      S("circle", { cx: 570 + dotsB[j][0], cy: dotsB[j][1], r: 5, fill: C.blue }, db);
    }
    TX(g, 84, 106, "(a) ASPP: samples at 3 dilation rates", { "font-size": 13, fill: C.sub });
    TX(g, 564, 106, "(b) OCR: samples the object itself", { "font-size": 13, fill: C.teal });
    TX(g, 84, 386, "context pixels land in sky, background AND the car", { "font-size": 11, fill: C.dim });
    TX(g, 564, 386, "context = the car's own pixels only", { "font-size": 11, fill: C.dim });
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 70, 428, "A pixel's label is its object's label - so the natural context is the object.", { "font-size": 13, fill: C.sub });
    TX(bul, 70, 452, "ASPP separates context by position: dilation samples cross object boundaries.", { "font-size": 13, fill: C.sub });
    TX(bul, 70, 476, "OCR separates context by object: 81.8 vs 81.0 (ASPP) / 78.4 (PPM) Cityscapes val.", { "font-size": 13, fill: C.teal });
    return {
      update: function (tt) {
        pa.setAttribute("opacity", cl01(tt * 3));
        da.setAttribute("opacity", cl01(tt * 3 - 0.35));
        pb.setAttribute("opacity", cl01(tt * 3 - 0.7));
        db.setAttribute("opacity", cl01(tt * 3 - 1.05));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.6));
      }
    };
  });
  step("The backbone predicts coarse regions itself - and those predictions get supervised.",
    "OCR - scene 2 of 6: soft object regions and the 0.4-weight loss", function (g) {
    var r1 = S("g", { opacity: 0 }, g);
    S("rect", { x: 60, y: 130, width: 210, height: 56, rx: 6, fill: "#0f151c", stroke: C.line }, r1);
    TX(r1, 76, 154, "stage-3 features", { "font-size": 13, fill: C.ink });
    TX(r1, 76, 174, "dilated ResNet-101, stride 8", { "font-size": 11, fill: C.dim });
    S("line", { x1: 270, y1: 158, x2: 304, y2: 158, stroke: C.line, "stroke-width": 2 }, r1);
    S("line", { x1: 296, y1: 152, x2: 306, y2: 158, stroke: C.line, "stroke-width": 2 }, r1);
    S("rect", { x: 310, y: 130, width: 130, height: 56, rx: 6, fill: "#0f151c", stroke: C.teal }, r1);
    TX(r1, 334, 162, "1x1 conv", { "font-size": 13, fill: C.ink });
    S("line", { x1: 440, y1: 158, x2: 474, y2: 158, stroke: C.line, "stroke-width": 2 }, r1);
    S("line", { x1: 466, y1: 152, x2: 476, y2: 158, stroke: C.line, "stroke-width": 2 }, r1);
    var mapX = [490, 590, 690], mapC = ["rgba(90,167,240,0.55)", "rgba(217,200,160,0.45)", "rgba(45,212,167,0.4)"];
    var mapL = ["car", "road", "building"];
    for (var m = 0; m < 3; m++) {
      S("rect", { x: mapX[m], y: 124, width: 80, height: 52, rx: 4, fill: "#101820", stroke: C.line }, r1);
      S("ellipse", { cx: mapX[m] + 40, cy: 150, rx: m === 1 ? 30 : 20, ry: m === 1 ? 11 : 13, fill: mapC[m] }, r1);
      TX(r1, mapX[m] + 24, 190, mapL[m], { "font-size": 11, fill: C.dim });
    }
    S("rect", { x: 792, y: 136, width: 138, height: 36, rx: 6, fill: "#0f151c", stroke: C.teal }, r1);
    TX(r1, 806, 159, "CE loss  x 0.4", { "font-size": 12, fill: C.teal });
    S("line", { x1: 792, y1: 152, x2: 778, y2: 152, stroke: C.teal, "stroke-width": 2 }, r1);
    S("line", { x1: 786, y1: 147, x2: 777, y2: 152, stroke: C.teal, "stroke-width": 2 }, r1);
    var r2 = S("g", { opacity: 0 }, g);
    S("line", { x1: 630, y1: 196, x2: 630, y2: 242, stroke: C.line, "stroke-width": 2 }, r2);
    S("line", { x1: 624, y1: 234, x2: 630, y2: 244, stroke: C.line, "stroke-width": 2 }, r2);
    S("rect", { x: 490, y: 250, width: 180, height: 40, rx: 6, fill: "#0f151c", stroke: C.blue }, r2);
    TX(r2, 512, 275, "spatial softmax", { "font-size": 13, fill: C.ink });
    S("line", { x1: 670, y1: 270, x2: 704, y2: 270, stroke: C.line, "stroke-width": 2 }, r2);
    S("line", { x1: 696, y1: 264, x2: 706, y2: 270, stroke: C.line, "stroke-width": 2 }, r2);
    TX(r2, 710, 244, "memberships m of class car", { "font-size": 11, fill: C.sub });
    var mw = [0.55, 0.20, 0.12, 0.07, 0.04, 0.02];
    for (var w = 0; w < 6; w++) {
      S("rect", { x: 710 + w * 34, y: 252, width: 32, height: 26, fill: "#101820", stroke: C.line }, r2);
      TX(r2, 716 + w * 34, 270, mw[w].toFixed(2), { "font-size": 10, fill: C.ink });
    }
    TX(r2, 710, 300, "each row sums to 1 over all pixels", { "font-size": 10, fill: C.dim });
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 70, 360, "Regions are the network's own coarse prediction - trained with a 0.4-weight loss, not guessed.", { "font-size": 13, fill: C.sub });
    TX(bul, 70, 386, "Table 1: regions without supervision 77.31 -> with supervision 79.58 mIoU (Cityscapes val).", { "font-size": 13, fill: C.teal });
    TX(bul, 70, 412, "Coarse map alone 73.90; fine map alone 75.80 - OCR feeds coarse context into the fine map.", { "font-size": 13, fill: C.sub });
    TX(bul, 70, 438, "K soft channels = number of classes: 19 (Cityscapes), 150 (ADE20K), 171 (COCO-Stuff).", { "font-size": 12, fill: C.dim });
    return {
      update: function (tt) {
        r1.setAttribute("opacity", cl01(tt * 3));
        r2.setAttribute("opacity", cl01(tt * 3 - 0.8));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.6));
      }
    };
  });
  step("Each class region collapses to one vector: pixels vote with their membership weights.",
    "OCR - scene 3 of 6: region pooling (Eq. 4)", function (g) {
    TX(g, 70, 128, "f_k  =  sum over pixels  of  m_ki * x_i        (Eq. 4)", { "font-size": 15, fill: C.ink });
    var px = S("g", { opacity: 0 }, g);
    TX(px, 90, 160, "pixels the coarse map calls \"car\":", { "font-size": 11, fill: C.dim });
    var names = ["x_1", "x_2", "x_3", "x_4"], wts = [0.55, 0.25, 0.15, 0.05];
    for (var i = 0; i < 4; i++) {
      var x = 90 + i * 130;
      S("rect", { x: x, y: 172, width: 88, height: 54, rx: 6, fill: "#101820", stroke: C.line }, px);
      TX(px, x + 30, 204, names[i], { "font-size": 14, fill: C.ink });
      if (i < 3) TX(px, x + 100, 204, "+", { "font-size": 18, fill: C.dim });
      S("rect", { x: x + 8, y: 238, width: 72, height: 26, rx: 5, fill: "#0f151c", stroke: C.blue }, px);
      TX(px, x + 20, 256, "m " + wts[i].toFixed(2), { "font-size": 12, fill: C.blue });
    }
    var fv = S("g", { opacity: 0 }, g);
    S("line", { x1: 610, y1: 210, x2: 644, y2: 210, stroke: C.line, "stroke-width": 2 }, fv);
    S("line", { x1: 636, y1: 204, x2: 646, y2: 210, stroke: C.line, "stroke-width": 2 }, fv);
    S("rect", { x: 650, y: 150, width: 250, height: 116, rx: 6, fill: "#0f151c", stroke: C.blue }, fv);
    TX(fv, 668, 180, "f_car", { "font-size": 14, fill: C.blue });
    TX(fv, 668, 208, "0.62  -0.18  0.44  0.09  ...", { "font-size": 12, fill: C.ink });
    TX(fv, 668, 232, "one vector per class", { "font-size": 11, fill: C.dim });
    TX(fv, 668, 250, "K = 19 on Cityscapes", { "font-size": 11, fill: C.dim });
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 70, 320, "Pooling is convex: weights are memberships, so every region is a genuine feature average.", { "font-size": 13, fill: C.sub });
    TX(bul, 70, 346, "19 vectors replace the pixel grid: later relations cost O(K), not O(N x N).", { "font-size": 13, fill: C.teal });
    TX(bul, 70, 372, "Table 4: memory 202MB (OCR) vs 2168MB (self-attention) on [1,2048,128,128].", { "font-size": 13, fill: C.sub });
    TX(bul, 70, 398, "Same recipe on ADE20K: K = 150 vectors, and 45.28 mIoU vs 43.29 for PPM.", { "font-size": 12, fill: C.dim });
    return {
      update: function (tt) {
        px.setAttribute("opacity", cl01(tt * 3));
        fv.setAttribute("opacity", cl01(tt * 3 - 0.9));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.7));
      }
    };
  });
  step("Every pixel picks its context: softmax over the K regions, then one weighted mixture.",
    "OCR - scene 4 of 6: pixel-region relations and the aggregate (Eqs. 3, 5)", function (g) {
    var top = S("g", { opacity: 0 }, g);
    S("rect", { x: 70, y: 120, width: 220, height: 48, rx: 6, fill: "#0f151c", stroke: C.red }, top);
    S("rect", { x: 86, y: 138, width: 12, height: 12, fill: C.red }, top);
    TX(top, 110, 149, "pixel i: car door", { "font-size": 12, fill: C.ink });
    var regs = ["car  f_1", "road  f_2", "bldg  f_3", "sky  f_4"];
    for (var r = 0; r < 4; r++) {
      var x = 360 + r * 145;
      S("rect", { x: x, y: 120, width: 124, height: 48, rx: 6, fill: "#0f151c", stroke: r === 0 ? C.blue : C.line }, top);
      TX(top, x + 18, 149, regs[r], { "font-size": 12, fill: r === 0 ? C.blue : C.ink });
    }
    TX(g, 70, 206, "w_ik = softmax over k of  kappa(x_i, f_k);    kappa(x, f) = phi(x)^T psi(f)   (Eq. 5)",
      { "font-size": 14, fill: C.ink });
    var bars = S("g", { opacity: 0 }, g);
    var wv = [0.70, 0.12, 0.10, 0.08], wl = ["car", "road", "building", "sky"];
    for (var b = 0; b < 4; b++) {
      var y = 232 + b * 30;
      TX(bars, 70, y + 14, "w_i" + (b + 1) + "  " + wl[b], { "font-size": 11, fill: C.sub });
      S("rect", { x: 210, y: y, width: 440, height: 16, rx: 3, fill: "#101820" }, bars);
      S("rect", { x: 210, y: y, width: wv[b] * 440, height: 16, rx: 3, fill: b === 0 ? C.blue : C.dim }, bars);
      TX(bars, 662, y + 13, wv[b].toFixed(2), { "font-size": 11, fill: C.ink });
    }
    var mix = S("g", { opacity: 0 }, g);
    TX(mix, 70, 372, "y_i  =  rho( sum_k  w_ik * delta(f_k) )        (Eq. 3)", { "font-size": 14, fill: C.ink });
    var segs = [[0.70, C.blue], [0.12, "#d9c8a0"], [0.10, C.teal], [0.08, C.dim]];
    var sx = 70;
    for (var s = 0; s < 4; s++) {
      var wseg = segs[s][0] * 620;
      S("rect", { x: sx, y: 386, width: wseg, height: 18, fill: segs[s][1] }, mix);
      sx += wseg;
    }
    TX(mix, 70, 424, "0.70 car  +  0.12 road  +  0.10 building  +  0.08 sky", { "font-size": 11, fill: C.dim });
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 70, 456, "Two softmaxes: memberships run over pixels; relations run over the K regions.", { "font-size": 12, fill: C.sub });
    TX(bul, 560, 456, "Context is object-consistent by construction - no boundary leakage.", { "font-size": 12, fill: C.teal });
    return {
      update: function (tt) {
        top.setAttribute("opacity", cl01(tt * 3));
        bars.setAttribute("opacity", cl01(tt * 3 - 0.8));
        mix.setAttribute("opacity", cl01(tt * 3 - 1.6));
        bul.setAttribute("opacity", cl01(tt * 3 - 2.2));
      }
    };
  });
  step("Fuse local and object evidence, classify, and both losses train together.",
    "OCR - scene 5 of 6: fusion and the final head (Eq. 6)", function (g) {
    var pipe = S("g", { opacity: 0 }, g);
    S("rect", { x: 80, y: 140, width: 160, height: 46, rx: 6, fill: "#101820", stroke: C.line }, pipe);
    TX(pipe, 98, 168, "x_i  local evidence", { "font-size": 12, fill: C.ink });
    S("rect", { x: 80, y: 206, width: 160, height: 46, rx: 6, fill: "#0f151c", stroke: C.blue }, pipe);
    TX(pipe, 98, 234, "y_i  object evidence", { "font-size": 12, fill: C.blue });
    S("line", { x1: 240, y1: 163, x2: 294, y2: 190, stroke: C.line, "stroke-width": 2 }, pipe);
    S("line", { x1: 240, y1: 229, x2: 294, y2: 204, stroke: C.line, "stroke-width": 2 }, pipe);
    S("rect", { x: 300, y: 156, width: 150, height: 82, rx: 6, fill: "#0f151c", stroke: C.teal }, pipe);
    TX(pipe, 324, 190, "[ x_i ; y_i ]", { "font-size": 14, fill: C.ink });
    TX(pipe, 324, 214, "concat channels", { "font-size": 10, fill: C.dim });
    S("line", { x1: 450, y1: 197, x2: 514, y2: 197, stroke: C.line, "stroke-width": 2 }, pipe);
    S("line", { x1: 506, y1: 191, x2: 516, y2: 197, stroke: C.line, "stroke-width": 2 }, pipe);
    S("rect", { x: 520, y: 172, width: 120, height: 52, rx: 6, fill: "#101820", stroke: C.line }, pipe);
    TX(pipe, 544, 203, "1x1 conv g", { "font-size": 12, fill: C.ink });
    S("line", { x1: 640, y1: 197, x2: 694, y2: 197, stroke: C.line, "stroke-width": 2 }, pipe);
    S("line", { x1: 686, y1: 191, x2: 696, y2: 197, stroke: C.line, "stroke-width": 2 }, pipe);
    S("rect", { x: 700, y: 172, width: 110, height: 52, rx: 6, fill: "#101820", stroke: C.line }, pipe);
    TX(pipe, 722, 203, "final head", { "font-size": 12, fill: C.ink });
    S("line", { x1: 810, y1: 197, x2: 844, y2: 197, stroke: C.line, "stroke-width": 2 }, pipe);
    S("line", { x1: 836, y1: 191, x2: 846, y2: 197, stroke: C.line, "stroke-width": 2 }, pipe);
    S("rect", { x: 850, y: 158, width: 80, height: 78, rx: 4, fill: "#101820", stroke: C.line }, pipe);
    S("rect", { x: 850, y: 214, width: 80, height: 22, fill: "rgba(217,200,160,0.25)" }, pipe);
    S("ellipse", { cx: 890, cy: 196, rx: 22, ry: 10, fill: "rgba(90,167,240,0.6)" }, pipe);
    TX(g, 80, 292, "z_i  =  g( [ x_i ; y_i ] )        (Eq. 6)", { "font-size": 15, fill: C.ink });
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 80, 344, "Losses: coarse region map x 0.4, final segmentation x 1.0; SGD with poly LR.", { "font-size": 13, fill: C.sub });
    TX(bul, 80, 370, "Table 6 (Cityscapes val): coarse-only 73.90, fine-only 75.80, ensemble 76.20,", { "font-size": 13, fill: C.sub });
    TX(bul, 80, 392, "label-refine 77.10, OCR 79.58 - context transfer beats output-side combinations.", { "font-size": 13, fill: C.teal });
    TX(bul, 80, 418, "Plug-in module: PSPNet / DeepLab / HRNet pipelines keep everything else unchanged.", { "font-size": 13, fill: C.sub });
    TX(bul, 80, 444, "Cost of the whole block: 45ms, 340G FLOPs, 202MB on a P40 (Table 4).", { "font-size": 12, fill: C.dim });
    return {
      update: function (tt) {
        pipe.setAttribute("opacity", cl01(tt * 3));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.0));
      }
    };
  });
  step("Object-level context is the ceiling-raiser: the oracle hits 88.8, learned OCR keeps most.",
    "OCR - scene 6 of 6: results (Figure 1, Tables 4-5)", function (g) {
    legend(g, [{ c: "#66737f", label: "baseline" }, { c: C.blue, label: "OCR (learned)" },
      { c: C.orange, label: "OCR + GT regions (oracle)" }], 128, 70);
    var data = [
      ["Cityscapes val", 75.8, 79.6, 88.8],
      ["ADE20K val", 39.7, 44.3, 54.3],
      ["PASCAL test", 45.8, 53.3, 63.7],
      ["COCO-Stuff test", 32.6, 38.4, 46.1]
    ];
    var cols = ["#66737f", C.blue, C.orange];
    var chart = S("g", { opacity: 0 }, g);
    S("line", { x1: 70, y1: 380, x2: 660, y2: 380, stroke: C.line, "stroke-width": 1.5 }, chart);
    for (var i = 0; i < 4; i++) {
      var gx = 90 + i * 145;
      for (var b = 0; b < 3; b++) {
        var h = data[i][b + 1] * 2.1;
        S("rect", { x: gx + b * 30, y: 380 - h, width: 26, height: h, rx: 2, fill: cols[b] }, chart);
        TX(chart, gx + b * 30 + 3, 374 - h, data[i][b + 1].toFixed(1), { "font-size": 9, fill: C.sub });
      }
      TX(chart, gx + 39 - data[i][0].length * 2.9, 400, data[i][0], { "font-size": 10, fill: C.dim });
    }
    var chips = S("g", { opacity: 0 }, g);
    var chipY = [150, 232, 314];
    var chip1 = ["Cityscapes test: 83.7", "single model, HRNet + OCR + SegFix", "1st on the leaderboard at submission"];
    var chip2 = ["LIP 56.65   PASCAL 56.2", "HRNet-W48 + OCR (Table 5)"];
    var chip3 = ["45ms - 340G - 202MB", "OCR module cost on a P40 (Table 4)"];
    var allc = [chip1, chip2, chip3];
    for (var c = 0; c < 3; c++) {
      S("rect", { x: 700, y: chipY[c], width: 224, height: 68, rx: 6, fill: "#0f151c", stroke: C.line }, chips);
      TX(chips, 716, chipY[c] + 24, allc[c][0], { "font-size": 12, fill: C.ink });
      for (var d = 1; d < allc[c].length; d++) {
        TX(chips, 716, chipY[c] + 24 + d * 17, allc[c][d], { "font-size": 10, fill: C.dim });
      }
    }
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 70, 440, "Figure 1: ground-truth regions (oracle) prove object-level context is the prize; learned OCR captures most of it.",
      { "font-size": 12, fill: C.sub });
    TX(bul, 70, 464, "OCR + HRNet-W48: 82.4 Cityscapes val, 45.66 ADE20K, 56.65 LIP, 56.2 PASCAL, 40.5 COCO-Stuff (Table 5).",
      { "font-size": 12, fill: C.teal });
    return {
      update: function (tt) {
        chart.setAttribute("opacity", cl01(tt * 2.4));
        chips.setAttribute("opacity", cl01(tt * 2.4 - 0.9));
        bul.setAttribute("opacity", cl01(tt * 2.4 - 1.8));
      }
    };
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
TX(svg, 40, 54, "Object-Contextual Representations for Semantic Segmentation", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Yuan et al. - ECCV 2019 - pixels borrow labels from soft object regions, not from nearby pixels", { "font-size": 15, fill: C.sub });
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
