/* OPEN-VOCABULARY SEGMENTATION: MASK PROPOSALS + CLIP CROPS - animation.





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

  /* ---------- scene 1: granularity is the whole game ---------- */
  step("CLIP knows every class, but only on whole images. The naive fix - ask CLIP about each pixel - collapses. The paper's answer: never query CLIP on pixels.",
    "FCN + CLIP on pixel features: 20.9 hIoU at best. The two-stage framework with the same CLIP: 37.8 hIoU.", function (g) {
    box(g, 40, 110, 400, 320, C.line);
    txt(g, 240, 136, "naive: FCN head vs CLIP text", { "font-size": 13, fill: C.red, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 60, 168, "replace the linear classifier with", { "font-size": 11.5, fill: C.dim });
    txt(g, 60, 188, "cos(pixels, CLIP text)", { "font-size": 11.5, fill: C.dim });
    txt(g, 60, 220, "Table 11 (COCO Stuff, hIoU):", { "font-size": 12, fill: C.sub, "font-weight": 700 });
    txt(g, 60, 246, "FCN                11.7", { "font-size": 12, fill: C.dim });
    txt(g, 60, 268, "FCN + sliding win. 20.9", { "font-size": 12, fill: C.dim });
    txt(g, 60, 300, "a pixel is not the granularity", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 320, "CLIP pre-training ever saw;", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 340, "the [CLS] embedding was never", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 360, "trained to score individual pixels", { "font-size": 11.5, fill: C.sub });
    arrow(g, 450, 270, 510, 270, C.green);
    txt(g, 480, 250, "fix the", { "font-size": 11, fill: C.green, "text-anchor": "middle" });
    txt(g, 480, 234, "granularity", { "font-size": 11, fill: C.green, "text-anchor": "middle" });
    box(g, 520, 110, 400, 320, C.green, "#12241c");
    txt(g, 720, 136, "two-stage: CLIP sees whole crops", { "font-size": 13, fill: C.green, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 540, 168, "stage 1  proposals cut the image into", { "font-size": 11.5, fill: C.sub });
    txt(g, 540, 188, "class-agnostic masks (no category)", { "font-size": 11.5, fill: C.sub });
    txt(g, 540, 220, "Table 11 (COCO Stuff, hIoU):", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    txt(g, 540, 246, "this framework   37.7", { "font-size": 12, fill: C.green, "font-weight": 700 });
    txt(g, 540, 278, "matched backbones still gain +24.7", { "font-size": 11.5, fill: C.sub });
    txt(g, 540, 298, "hIoU from CLIP pre-training over", { "font-size": 11.5, fill: C.sub });
    txt(g, 540, 318, "ImageNet-only (Table 15): both the", { "font-size": 11.5, fill: C.sub });
    txt(g, 540, 338, "framework and the vision-language", { "font-size": 11.5, fill: C.sub });
    txt(g, 540, 358, "pre-training pull their weight", { "font-size": 11.5, fill: C.sub });
    note(g, "The gap is not CLIP vs FCN - it is image-level vs pixel-level querying. Everything else in the paper follows.",
      "Next: the pipeline that makes CLIP see only whole, prompted crops at its native 224x224 resolution.");
    return { update: function () {} };
  });

  /* ---------- scene 2: Fig. 1 - the pipeline ---------- */
  step("Stage 1 trains MaskFormer on seen classes only; stage 2 attaches two classifiers. Class names enter only as CLIP text embeddings - adding a class needs no retraining.",
    "Fig. 1: proposals are class-agnostic; CLIP names each masked crop via 'a photo of [CLASS]' prompts.", function (g) {
    box(g, 40, 150, 110, 70, C.line);
    txt(g, 95, 180, "image", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 154, 185, 190, 185, C.sub);
    box(g, 194, 150, 130, 70, C.blue);
    txt(g, 259, 178, "proposal", { "font-size": 12, fill: C.blue, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 259, 196, "generator", { "font-size": 12, fill: C.blue, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 259, 240, "MaskFormer, seen", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    txt(g, 259, 256, "classes, 100 masks", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 328, 185, 364, 185, C.sub);
    S("circle", { cx: 384, cy: 185, r: 16, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    txt(g, 384, 190, "M", { "font-size": 13, fill: C.purple, "text-anchor": "middle", "font-weight": 700 });
    txt(g, 384, 224, "crop + mask", { "font-size": 10, fill: C.purple, "text-anchor": "middle" });
    arrow(g, 404, 185, 440, 185, C.sub);
    box(g, 444, 150, 120, 70, C.teal);
    txt(g, 504, 178, "CLIP", { "font-size": 12, fill: C.teal, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 504, 196, "image enc.", { "font-size": 12, fill: C.teal, "font-weight": 700, "text-anchor": "middle" });
    arrow(g, 568, 185, 604, 185, C.sub);
    S("circle", { cx: 624, cy: 185, r: 16, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    txt(g, 624, 190, "G", { "font-size": 13, fill: C.purple, "text-anchor": "middle", "font-weight": 700 });
    txt(g, 624, 224, "assembly Eq. 2", { "font-size": 10, fill: C.purple, "text-anchor": "middle" });
    arrow(g, 644, 185, 680, 185, C.sub);
    box(g, 684, 150, 120, 70, C.orange);
    txt(g, 744, 180, "segmentation", { "font-size": 11.5, fill: C.orange, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 744, 198, "map", { "font-size": 11.5, fill: C.orange, "font-weight": 700, "text-anchor": "middle" });
    box(g, 194, 300, 200, 56, C.line);
    txt(g, 294, 322, "'a photo of [CLASS]'", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    txt(g, 294, 340, "x N classes", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 398, 328, 440, 328, C.sub);
    arrow(g, 440, 328, 440, 224, C.sub);
    arrow(g, 470, 300, 470, 224, C.dim);
    txt(g, 560, 322, "frozen text embeddings = classifier weights", { "font-size": 11, fill: C.dim });
    txt(g, 560, 342, "strategy A: CLIP as-is;  strategy B: retrained encoder", { "font-size": 11, fill: C.dim });
    txt(g, 560, 362, "uses the SAME text vectors - one vocabulary for both", { "font-size": 11, fill: C.dim });
    note(g, "Class-agnostic shapes transfer across datasets (Table 6: oracle mIoU 62-72 everywhere), so stage 1 never sees unseen labels.",
      "Text prompts are either the best of 80 CLIP templates or learnable [P] tokens tuned on seen classes only.");
    return { update: function () {} };
  });

  /* ---------- scene 3: the two strategies are complementary ---------- */
  step("Strategy A (CLIP as-is) is strong on unseen but weak on seen; strategy B (retrained encoder, frozen text weights) is the mirror image. Averaging them wins.",
    "Table 7: neither half alone suffices; frozen CLIP is weak on seen, the retrained encoder on unseen.", function (g) {
    var rows = [["retrained enc.", 38.7, 4.9, 8.7, "#3a4754"], ["CLIP as-is", 26.8, 29.7, 28.2, "#5aa7f0"], ["ensemble", 39.3, 36.3, 37.8, C.green]];
    var base = 400, sc = function (v) { return v / 45 * 250; };
    S("line", { x1: 70, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 5" }, g);
    for (var i = 0; i < 3; i++) {
      var x = 130 + i * 270;
      bar(g, x, base, 56, sc(rows[i][1]), rows[i][4]);
      bar(g, x + 66, base, 56, sc(rows[i][2]), rows[i][4]);
      bar(g, x + 132, base, 56, sc(rows[i][3]), rows[i][4] === C.green ? C.green : "#6b7684");
      txt(g, x + 28, base - sc(rows[i][1]) - 8, rows[i][1].toFixed(1), { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      txt(g, x + 94, base - sc(rows[i][2]) - 8, rows[i][2].toFixed(1), { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      txt(g, x + 160, base - sc(rows[i][3]) - 8, rows[i][3].toFixed(1), { "font-size": 12, fill: rows[i][4] === C.green ? C.green : C.sub, "text-anchor": "middle", "font-weight": 700 });
      txt(g, x + 94, base + 20, rows[i][0], { "font-size": 11.5, fill: rows[i][4] === C.green ? C.green : C.sub, "text-anchor": "middle", "font-weight": rows[i][4] === C.green ? 700 : 400 });
    }
    txt(g, 90, 140, "dark = mIoU seen", { "font-size": 11, fill: C.dim });
    txt(g, 250, 140, "mid = mIoU unseen", { "font-size": 11, fill: C.dim });
    txt(g, 430, 140, "light = hIoU", { "font-size": 11, fill: C.dim });
    txt(g, 620, 140, "COCO Stuff zero-shot, 156 seen / 15 unseen", { "font-size": 11, fill: C.dim });
    note(g, "Strategy B alone (8.7 hIoU) is barely open-vocabulary; strategy A alone loses seen classes. The ensemble keeps both.",
      "Same pattern on VOC: retraining alone 85.5 seen mIoU but the framework's full pipeline reaches 83.5 seen / 72.5 unseen.");
    return { update: function () {} };
  });

  /* ---------- scene 4: image prompt engineering ---------- */
  step("CLIP wants a whole-image-like input: crop the mask's bounding box, grow it by ratio r for context, zero-fill outside the mask, resize to 224x224.",
    "Prompt engineering: +9.9 hIoU from learnable text prompts over the best of 80 manual templates (Table 14).", function (g) {
    box(g, 40, 120, 260, 210, C.line);
    txt(g, 170, 144, "original image", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 70, y: 160, width: 200, height: 140, rx: 4, fill: "#16222e", stroke: C.dim, "stroke-width": 1 }, g);
    S("rect", { x: 120, y: 185, width: 90, height: 100, rx: 4, fill: "#22405c", stroke: C.teal, "stroke-width": 2 }, g);
    S("rect", { x: 105, y: 172, width: 120, height: 126, rx: 4, fill: "none", stroke: C.purple, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
    txt(g, 170, 316, "dotted: tight bbox", { "font-size": 10, fill: C.purple, "text-anchor": "middle" });
    arrow(g, 306, 220, 350, 220, C.sub);
    txt(g, 328, 204, "crop", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    box(g, 354, 120, 220, 210, C.line);
    txt(g, 464, 144, "expanded by ratio r", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 384, y: 160, width: 160, height: 140, rx: 4, fill: "#000000", stroke: C.dim, "stroke-width": 1 }, g);
    S("rect", { x: 434, y: 185, width: 70, height: 100, rx: 4, fill: "#22405c", stroke: C.teal, "stroke-width": 2 }, g);
    txt(g, 464, 316, "outside mask = black", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 580, 220, 624, 220, C.sub);
    txt(g, 602, 204, "fill", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    box(g, 628, 120, 130, 210, C.line);
    txt(g, 693, 144, "224 x 224", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 648, y: 170, width: 90, height: 110, rx: 4, fill: "#2b3a4a", stroke: C.orange, "stroke-width": 1.5 }, g);
    txt(g, 693, 300, "CLIP input", { "font-size": 10, fill: C.orange, "text-anchor": "middle" });
    box(g, 782, 120, 138, 210, C.green, "#12241c");
    txt(g, 851, 144, "text prompt", { "font-size": 12, fill: C.green, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 798, 174, "manual: best of", { "font-size": 10.5, fill: C.sub });
    txt(g, 798, 192, "80 CLIP templates", { "font-size": 10.5, fill: C.sub });
    txt(g, 798, 210, "'a photo of [CLASS]'", { "font-size": 10.5, fill: C.sub });
    txt(g, 798, 240, "learned: [P]0..[P]m", { "font-size": 10.5, fill: C.green, "font-weight": 700 });
    txt(g, 798, 258, "tokens tuned on seen", { "font-size": 10.5, fill: C.sub });
    txt(g, 798, 276, "classes only", { "font-size": 10.5, fill: C.sub });
    txt(g, 798, 304, "18.3 -> 28.2 hIoU", { "font-size": 11.5, fill: C.green, "font-weight": 700 });
    box(g, 40, 350, 880, 80, C.line);
    txt(g, 60, 376, "background filling alone is worth ~9 hIoU (Table 12):", { "font-size": 11.5, fill: C.sub, "font-weight": 700 });
    txt(g, 60, 398, "preserve context 9.3   |   zero-fill 17.2   |   mean-fill 18.3   |   learnable pixel prompts: failed   |   mask token: failed", { "font-size": 11, fill: C.dim });
    txt(g, 60, 418, "learned prompts transfer to unseen classes: +10.2 mIoU-unseen although trained only on seen classes", { "font-size": 11, fill: C.dim });
    note(g, "Every preprocessing choice is forced by CLIP's pre-training distribution: native resolution, image-like inputs, natural prompts.",
      "The giraffe example in Fig. 3 is the paper's own: crop, expand, zero-fill, then ask 'a photo of [CLASS]' for every class.");
    return { update: function () {} };
  });

  /* ---------- scene 5: headline zero-shot results ---------- */
  step("On both standard splits the framework wins by huge margins, with or without self-training. Pascal VOC unseen mIoU: 72.5 vs 25.6 for the best prior method.",
    "Tables 2-3: zero-shot hIoU, COCO Stuff and VOC. Self-training helps a little; the framework is the win.", function (g) {
    var coco = [["SPNet", 16.8], ["ZS3", 15.0], ["CaGNet", 18.2], ["FCN", 20.9], ["STRICT", 32.6], ["ours", 37.8], ["ours+ST", 41.5]];
    var voc = [["SPNet", 25.1], ["CaGNet", 39.7], ["FCN", 50.7], ["STRICT", 49.8], ["ours", 77.5], ["ours+ST", 79.3]];
    function panel(rows, x0, title, col) {
      txt(g, x0 + 190, 132, title, { "font-size": 12.5, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      var base = 400, sc = function (v) { return v / 85 * 240; };
      S("line", { x1: x0, y1: base, x2: x0 + 400, y2: base, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 5" }, g);
      for (var i = 0; i < rows.length; i++) {
        var x = x0 + 14 + i * (390 / rows.length);
        var isOurs = rows[i][0].indexOf("ours") === 0;
        bar(g, x, base, 34, sc(rows[i][1]), isOurs ? col : "#3a4754");
        txt(g, x + 17, base - sc(rows[i][1]) - 8, rows[i][1].toFixed(1), { "font-size": 10.5, fill: isOurs ? col : C.dim, "text-anchor": "middle", "font-weight": isOurs ? 700 : 400 });
        txt(g, x + 17, base + 18, rows[i][0], { "font-size": 9.5, fill: isOurs ? col : C.sub, "text-anchor": "middle", "font-weight": isOurs ? 700 : 400 });
      }
    }
    panel(coco, 50, "COCO Stuff hIoU (15 unseen classes)", C.green);
    panel(voc, 510, "Pascal VOC hIoU (5 unseen classes)", C.teal);
    txt(g, 240, 440, "best prior: FCN 20.9 / STRICT 32.6", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    txt(g, 700, 440, "best prior: FCN 50.7", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    note(g, "Self-training (pseudo-labels on test images) adds ~4-2 hIoU - a trick, not the source of the gain; the jump is structural.",
      "COCO Stuff unseen mIoU 36.3 vs 16.0 (FCN); VOC unseen 72.5 vs 36.0 - the open-vocabulary ability itself more than doubles.");
    return { update: function () {} };
  });

  /* ---------- scene 6: what matters, and what remains ---------- */
  step("Ablations pin the win on two choices - learned proposals and CLIP pre-training - while the honest limit is the gap to fully supervised MaskFormer.",
    "Ablations: proposals (Table 5) and CLIP pre-training (Table 15) both matter - and supervision still leads.", function (g) {
    box(g, 40, 110, 280, 320, C.line);
    txt(g, 180, 134, "proposal generator (T5)", { "font-size": 12, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
    var p5 = [["GPB-UCM", 10.9], ["SelSearch", 11.0], ["MaskFormer", 28.2]];
    var pbase = 360, psc = function (v) { return v / 30 * 180; };
    for (var i = 0; i < 3; i++) {
      var x = 75 + i * 82;
      bar(g, x, pbase, 50, psc(p5[i][1]), i === 2 ? C.green : "#3a4754");
      txt(g, x + 25, pbase - psc(p5[i][1]) - 8, p5[i][1].toFixed(1), { "font-size": 11, fill: i === 2 ? C.green : C.dim, "text-anchor": "middle", "font-weight": i === 2 ? 700 : 400 });
      txt(g, x + 25, pbase + 18, p5[i][0], { "font-size": 9.5, fill: C.sub, "text-anchor": "middle" });
    }
    txt(g, 180, 402, "classic proposals collapse;", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    txt(g, 180, 418, "learned masks: +17 hIoU", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    box(g, 340, 110, 300, 320, C.line);
    txt(g, 490, 134, "pre-training & backbone (T15)", { "font-size": 12, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
    var p15 = [["FCN+CLIP", 50.7], ["MF R101+IN", 49.5], ["MF R101+VL", 74.2], ["MF ViT+VL", 77.5]];
    var qbase = 370, qsc = function (v) { return v / 80 * 190; };
    for (var j = 0; j < 4; j++) {
      var x2 = 362 + j * 68;
      bar(g, x2, qbase, 44, qsc(p15[j][1]), j >= 2 ? C.teal : "#3a4754");
      txt(g, x2 + 22, qbase - qsc(p15[j][1]) - 8, p15[j][1].toFixed(1), { "font-size": 10, fill: j >= 2 ? C.teal : C.dim, "text-anchor": "middle" });
      txt(g, x2 + 22, qbase + 16, p15[j][0].slice(0, 3), { "font-size": 8.5, fill: C.sub, "text-anchor": "middle" });
      txt(g, x2 + 22, qbase + 30, p15[j][0].slice(4), { "font-size": 8.5, fill: C.sub, "text-anchor": "middle" });
    }
    txt(g, 490, 416, "ImageNet -> CLIP-VL: +24.7 hIoU", { "font-size": 10.5, fill: C.teal, "text-anchor": "middle" });
    box(g, 660, 110, 260, 320, C.line);
    txt(g, 790, 134, "vs supervised (T9-10)", { "font-size": 12, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
    var sup = [["supervised", 49.4, "#3a4754"], ["ours", 37.8, C.green], ["ours+ST", 41.5, C.green]];
    var sbase = 300, ssc = function (v) { return v / 50 * 140; };
    for (var k = 0; k < 3; k++) {
      var x3 = 690 + k * 78;
      bar(g, x3, sbase, 52, ssc(sup[k][1]), sup[k][2]);
      txt(g, x3 + 26, sbase - ssc(sup[k][1]) - 8, sup[k][1].toFixed(1), { "font-size": 11, fill: sup[k][2] === C.green ? C.green : C.dim, "text-anchor": "middle", "font-weight": sup[k][2] === C.green ? 700 : 400 });
      txt(g, x3 + 26, sbase + 18, sup[k][0], { "font-size": 9.5, fill: C.sub, "text-anchor": "middle" });
    }
    txt(g, 790, 348, "unseen things: 62.6 vs 36.3", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    txt(g, 790, 366, "unseen stuff: 58.3 vs 29.5", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    txt(g, 790, 392, "CLIP's web bias: objects", { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
    txt(g, 790, 410, "over amorphous stuff", { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
    note(g, "11.6 hIoU short of supervision, and the deficit concentrates in 'stuff' - classes CLIP's image-text pairs rarely describe.",
      "Still: this two-stage baseline seeded the open-vocabulary segmentation line (RegionCLIP, SegCLIP, DCLIP, OSGen) and later SAM-era work.");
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
    TX(svg, 40, 54, "OPEN-VOCABULARY SEGMENTATION: MASK PROPOSALS + CLIP CROPS", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "arXiv 2021: class-agnostic proposals + CLIP on masked crops + a retrained-encoder ensemble", { "font-size": 16, fill: C.sub });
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