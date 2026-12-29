/* cityscapes-cvpr2016 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/cityscapes-cvpr2016.js"></script>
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
  function win(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var DUR = 2600, HOLD = 500;

  /* ---------- scene registry ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function card(g, x, y, w, h, title, color) {
    var grp = S("g", { opacity: 0 }, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#161d26", stroke: color, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 12, y + 24, title, { fill: color, "font-size": 13, "font-weight": 700 });
    return grp;
  }
  function line(g, x, y, str, attrs) {
    var a = { "font-size": 14, fill: C.sub };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    a.x = x; a.y = y;
    return TX(g, x, y, str, a);
  }
  function arrow(g, x1, y1, x2, y2, color) {
    return S("path", {
      d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: color || C.dim,
      "stroke-width": 2, fill: "none", "marker-end": "url(#csArr)"
    }, g);
  }
  /* horizontal bar with a pre-formatted value label */
  function barF(g, x, y, w, label, v, maxV, color, txt) {
    var grp = S("g", { opacity: 0 }, g);
    TX(grp, x, y - 6, label, { fill: C.ink, "font-size": 13, "font-weight": 700 });
    var b = S("rect", { x: x, y: y, width: 0, height: 16, rx: 3, fill: color }, grp);
    var l = TX(grp, x + w + 10, y + 13, txt, { fill: color, "font-size": 12 });
    var px = w / maxV;
    grp.__set = function (u) {
      grp.setAttribute("opacity", u);
      b.setAttribute("width", Math.max(0, v * px * u));
      l.setAttribute("opacity", u);
    };
    return grp;
  }

  /* ============ scene 1: the rig and the cities ============ */
  step("Step 1 — The rig: one stereo camera, 50 cities, clear daylight only.",
    "22 cm stereo baseline, 16-bit HDR + 8-bit LDR images, GPS and temperature logged; no adverse weather recorded.",
    function (g) {
      var rig = card(g, 40, 110, 280, 190, "Stereo recording rig", C.blue);
      S("circle", { cx: 100, cy: 190, r: 16, fill: "none", stroke: C.blue, "stroke-width": 2 }, rig);
      S("circle", { cx: 200, cy: 190, r: 16, fill: "none", stroke: C.blue, "stroke-width": 2 }, rig);
      S("path", { d: "M100 190 L200 190", stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 3" }, rig);
      TX(rig, 122, 178, "22 cm", { fill: C.ink, "font-size": 12 });
      line(rig, 60, 232, "16-bit HDR + 8-bit LDR", { "font-size": 13 });
      line(rig, 60, 252, "rectified, debayered images", { "font-size": 13 });
      line(rig, 60, 272, "GPS tracks + temperature", { "font-size": 13 });

      var cities = card(g, 360, 110, 250, 190, "50 different cities", C.teal);
      var gx = 380, gy = 150, i;
      for (i = 0; i < 50; i++) {
        S("circle", {
          cx: gx + (i % 10) * 22, cy: gy + Math.floor(i / 10) * 24, r: 5,
          fill: C.teal, opacity: 0.9
        }, cities);
      }
      line(cities, 380, 270, "urban street scenes,", { "font-size": 13 });
      line(cities, 380, 288, "recorded in clear daylight", { "font-size": 13, fill: C.dim });

      var split = card(g, 650, 110, 270, 190, "City-level split", C.purple);
      line(split, 662, 148, "train 2,975 fine images", { "font-size": 13 });
      line(split, 662, 168, "val 500 fine images", { "font-size": 13 });
      line(split, 662, 188, "test 1,525 withheld", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      line(split, 662, 216, "balanced by city size,", { "font-size": 12, fill: C.dim });
      line(split, 662, 234, "west/center/east,", { "font-size": 12, fill: C.dim });
      line(split, 662, 252, "north/center/south,", { "font-size": 12, fill: C.dim });
      line(split, 662, 270, "season — test cities unseen", { "font-size": 12, fill: C.dim });

      var note = card(g, 40, 340, 880, 70, null, C.grey);
      TX(note, 52, 370, "25,000 annotated stereo images total — 5,000 fine + 20,000 coarse", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      TX(note, 52, 394, "www.cityscapes-dataset.net \u2014 the benchmark that defined urban scene understanding", { "font-size": 12 });

      return {
        update: function (t) {
          rig.setAttribute("opacity", win(t, 0, 0.25));
          cities.setAttribute("opacity", win(t, 0.2, 0.45));
          split.setAttribute("opacity", win(t, 0.4, 0.65));
          note.setAttribute("opacity", win(t, 0.6, 0.85));
        }
      };
    });

  /* ============ scene 2: two annotation tiers ============ */
  step("Step 2 — Two tiers: 5,000 fine images at 97.1% pixel density, 20,000 coarse at 67.5%.",
    "Fine: >1.5 h per image, pixel-accurate layered polygons. Coarse: <7 min per image, single-class — extra training data only.",
    function (g) {
      var fine = card(g, 40, 110, 420, 170, "Fine annotation \u2014 5,000 images", C.teal);
      line(fine, 52, 146, "9.43 \u00d7 10\u2079 finely annotated pixels", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      line(fine, 52, 168, "97.1% pixel density (Table 1)", { "font-size": 13 });
      line(fine, 52, 190, "cost: more than 1.5 hours per image", { "font-size": 13 });
      line(fine, 52, 212, "pixel-accurate layered polygons,", { "font-size": 12, fill: C.dim });
      line(fine, 52, 230, "30 classes / 8 categories", { "font-size": 12, fill: C.dim });
      line(fine, 52, 254, "usable for train, val and test", { "font-size": 12, fill: C.teal });

      var coarse = card(g, 500, 110, 420, 170, "Coarse annotation \u2014 20,000 images", C.orange);
      line(coarse, 512, 146, "26.0 \u00d7 10\u2079 coarsely annotated pixels", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      line(coarse, 512, 168, "67.5% pixel density (Table 1)", { "font-size": 13 });
      line(coarse, 512, 190, "cost: under 7 minutes per image", { "font-size": 13 });
      line(coarse, 512, 212, "single-class polygons, shallower", { "font-size": 12, fill: C.dim });
      line(coarse, 512, 230, "training data only", { "font-size": 12, fill: C.dim });
      line(coarse, 512, 254, "never in val or test", { "font-size": 12, fill: C.orange });

      var b1 = barF(g, 60, 336, 250, "pixels per tier (\u00d710\u2079, Table 1)", 9.43, 26, C.teal, "9.43 fine");
      var b2 = barF(g, 60, 376, 250, null, 26.0, 26, C.orange, "26.0 coarse");
      TX(g, 60, 316, "density: 97.1% fine vs 67.5% coarse", { fill: C.sub, "font-size": 13 });

      var note = card(g, 420, 310, 500, 90, null, C.grey);
      TX(note, 432, 340, "Why two tiers?", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(note, 432, 364, "Fine labels are too expensive at 20k scale;", { "font-size": 12 });
      TX(note, 432, 382, "coarse labels buy scene coverage 4\u00d7 cheaper.", { "font-size": 12 });

      return {
        update: function (t) {
          fine.setAttribute("opacity", win(t, 0, 0.25));
          coarse.setAttribute("opacity", win(t, 0.2, 0.45));
          b1.__set(win(t, 0.4, 0.6));
          b2.__set(win(t, 0.45, 0.65));
          note.setAttribute("opacity", win(t, 0.65, 0.85));
        }
      };
    });

  /* ============ scene 3: back-to-front labeling ============ */
  step("Step 3 — Fine labeling goes back-to-front: distant objects first, occluders share boundaries.",
    "96% pixel agreement between double annotators (98% excluding void); coarse and fine agree on class 97% of the time.",
    function (g) {
      var stage = card(g, 40, 110, 480, 260, "Layered annotation of one street image", C.blue);
      /* road */
      S("rect", { x: 60, y: 300, width: 440, height: 50, fill: "#232c38" }, stage);
      /* distant pedestrian first (red dashed), drawn before the car */
      var ped = S("rect", { x: 250, y: 180, width: 26, height: 60, fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4" }, stage);
      TX(stage, 285, 195, "1. distant pedestrian", { fill: C.red, "font-size": 12 });
      /* car in front second (blue), shares the boundary */
      var car = S("path", { d: "M150 300 L150 250 Q150 235 170 235 L330 235 Q355 235 365 255 L380 300 Z", fill: "#1c2733", stroke: C.blue, "stroke-width": 2 }, stage);
      TX(stage, 392, 250, "2. occluding car", { fill: C.blue, "font-size": 12 });
      TX(stage, 392, 268, "shared boundary", { fill: C.dim, "font-size": 11 });
      line(stage, 60, 148, "distant objects annotated first,", { "font-size": 13 });
      line(stage, 60, 166, "then occluders drawn over them", { "font-size": 13 });

      var audit = card(g, 560, 110, 360, 260, "Quality audits", C.purple);
      line(audit, 572, 148, "30 images double-annotated:", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      line(audit, 572, 170, "96% pixel agreement", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      line(audit, 572, 190, "(98% excluding void)", { "font-size": 12, fill: C.dim });
      line(audit, 572, 218, "coarse vs fine labels:", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      line(audit, 572, 240, "97% same class", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      line(audit, 572, 268, "void = pixels that cannot be", { "font-size": 12, fill: C.dim });
      line(audit, 572, 286, "labeled reliably; excluded", { "font-size": 12, fill: C.dim });
      line(audit, 572, 304, "from every score", { "font-size": 12, fill: C.dim });
      line(audit, 572, 336, "occlusion order encodes depth", { "font-size": 12, fill: C.dim });

      var note = card(g, 40, 400, 880, 60, null, C.grey);
      TX(note, 52, 428, "Back-to-front layering keeps object borders shared and consistent — front-to-back drawing cannot.", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(note, 52, 448, "Figure 6 of the paper shows exactly this process on a real Cityscapes frame.", { "font-size": 12 });

      return {
        update: function (t) {
          stage.setAttribute("opacity", win(t, 0, 0.2));
          ped.setAttribute("opacity", win(t, 0.15, 0.35));
          car.setAttribute("opacity", win(t, 0.3, 0.5));
          audit.setAttribute("opacity", win(t, 0.5, 0.75));
          note.setAttribute("opacity", win(t, 0.75, 0.95));
        }
      };
    });

  /* ============ scene 4: classes and the scoring protocol ============ */
  step("Step 4 — Scoring: 30 classes in 8 categories, 19 evaluated, void excluded, iIoU weights small instances.",
    "IoU = TP / (TP + FP + FN); iIoU weighs each pixel by class-mean instance size over its ground-truth instance size.",
    function (g) {
      var cls = card(g, 40, 110, 300, 180, "Class scheme", C.blue);
      line(cls, 52, 148, "30 classes \u2192 8 categories", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      line(cls, 52, 170, "19 evaluated on the benchmark", { "font-size": 13 });
      line(cls, 52, 192, "road dominates flat pixels:", { "font-size": 12, fill: C.dim });
      line(cls, 52, 210, ">10\u2079 fine pixels (Figure 1)", { "font-size": 12, fill: C.dim });
      line(cls, 52, 232, "rider, pole, traffic light:", { "font-size": 12, fill: C.dim });
      line(cls, 52, 250, "10\u2076\u201310\u2078 pixels — small but critical", { "font-size": 12, fill: C.dim });
      line(cls, 52, 272, "void + ignored classes excluded", { "font-size": 12, fill: C.teal });

      var iou = card(g, 380, 110, 250, 180, "IoU (per class)", C.teal);
      TX(iou, 392, 152, "IoU =", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      TX(iou, 440, 146, "TP", { fill: C.ink, "font-size": 14 });
      S("line", { x1: 438, y1: 154, x2: 462, y2: 154, stroke: C.sub }, iou);
      TX(iou, 400, 176, "TP + FP + FN", { fill: C.ink, "font-size": 14 });
      line(iou, 392, 206, "overlap of predicted and", { "font-size": 12, fill: C.dim });
      line(iou, 392, 224, "true class pixels,", { "font-size": 12, fill: C.dim });
      line(iou, 392, 242, "void excluded", { "font-size": 12, fill: C.dim });

      var iiou = card(g, 670, 110, 250, 180, "iIoU (instance-weighted)", C.purple);
      TX(iiou, 682, 152, "iTP / (iTP + FP + iFN)", { fill: C.ink, "font-size": 13, "font-weight": 700 });
      line(iiou, 682, 182, "pixel weight w = class-mean", { "font-size": 12, fill: C.dim });
      line(iiou, 682, 200, "instance size / GT instance", { "font-size": 12, fill: C.dim });
      line(iiou, 682, 218, "size \u2192 small instances count", { "font-size": 12, fill: C.dim });
      line(iiou, 682, 236, "more (a person, not a car)", { "font-size": 12, fill: C.dim });
      line(iiou, 682, 262, "averaged over instance classes", { "font-size": 12, fill: C.dim });

      var note = card(g, 40, 330, 880, 80, null, C.grey);
      TX(note, 52, 360, "Why iIoU? A driver fails on a motorcyclist, not on road pixels.", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      TX(note, 52, 386, "Instance-level scoring adds region AP at overlaps 0.5\u20130.95, step 0.05 (Table 6 protocol).", { "font-size": 12 });

      return {
        update: function (t) {
          cls.setAttribute("opacity", win(t, 0, 0.25));
          iou.setAttribute("opacity", win(t, 0.2, 0.45));
          iiou.setAttribute("opacity", win(t, 0.4, 0.65));
          note.setAttribute("opacity", win(t, 0.65, 0.9));
        }
      };
    });

  /* ============ scene 5: density control experiment ============ */
  step("Step 5 — Control experiments: the fine tier's value is label DENSITY, not image count.",
    "Subsampled GT: 97.2 class IoU at every-2nd-pixel vs 50.6 at every-128th; the static prior barely moves.",
    function (g) {
      TX(g, 60, 130, "Class IoU on Cityscapes val (Table 3)", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      var b1 = barF(g, 60, 170, 420, "GT subsampled every 2nd pixel", 97.2, 100, C.teal, "97.2");
      var b2 = barF(g, 60, 210, 420, "GT subsampled every 128th pixel", 50.6, 100, C.orange, "50.6");
      var b3 = barF(g, 60, 250, 420, "Nearest training neighbor", 21.3, 100, C.blue, "21.3");
      var b4 = barF(g, 60, 290, 420, "Static prior, fine labels", 10.1, 100, C.grey, "10.1");
      var b5 = barF(g, 60, 330, 420, "Static prior, coarse labels", 10.3, 100, C.grey, "10.3");

      var note = card(g, 560, 160, 360, 180, "What this proves", C.purple);
      line(note, 572, 196, "counting priors cannot tell the tiers", { "font-size": 12, fill: C.dim });
      line(note, 572, 214, "apart (10.1 vs 10.3),", { "font-size": 12, fill: C.dim });
      line(note, 572, 240, "but a LEARNING method needs dense", { "font-size": 12, fill: C.ink });
      line(note, 572, 258, "labels: halving density costs", { "font-size": 12, fill: C.ink });
      line(note, 572, 276, "46.6 IoU points.", { "font-size": 12, fill: C.ink, "font-weight": 700 });
      line(note, 572, 304, "density, not count, is the fine", { "font-size": 12, fill: C.dim });
      line(note, 572, 322, "tier's contribution", { "font-size": 12, fill: C.dim });

      var foot = card(g, 40, 380, 880, 60, null, C.grey);
      TX(foot, 52, 408, "Cross-dataset check (Table 5): trained on Cityscapes, tested on CamVid 72.6 avg recall vs 62.9 for CamVid-trained.", { fill: C.ink, "font-size": 13, "font-weight": 700 });
      TX(foot, 52, 428, "KITTI: 70.9 vs 61.6 — Cityscapes labels transfer better than the source datasets' own.", { "font-size": 12 });

      return {
        update: function (t) {
          b1.__set(win(t, 0, 0.2));
          b2.__set(win(t, 0.1, 0.3));
          b3.__set(win(t, 0.2, 0.4));
          b4.__set(win(t, 0.3, 0.5));
          b5.__set(win(t, 0.35, 0.55));
          note.setAttribute("opacity", win(t, 0.55, 0.8));
          foot.setAttribute("opacity", win(t, 0.75, 0.95));
        }
      };
    });

  /* ============ scene 6: headline — baselines and headroom ============ */
  step("Step 6 — Headline: FCN-8s reaches 65.3 class IoU against a 79.4 oracle; instance AP is 2.6 vs 41.3.",
    "Tables 3, 4, 6: the fine tier + FCN baselines left ~14 IoU points of headroom and instance segmentation nearly unsolved in 2016.",
    function (g) {
      TX(g, 60, 130, "Class IoU — semantic segmentation (Tables 3\u20134)", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      var b1 = barF(g, 60, 170, 380, "FCN-32s", 61.3, 100, C.blue, "61.3");
      var b2 = barF(g, 60, 210, 380, "FCN-8s", 65.3, 100, C.teal, "65.3");
      var b3 = barF(g, 60, 250, 380, "GT segmentation oracle", 79.4, 100, C.purple, "79.4");

      TX(g, 540, 130, "Instance AP (Table 6)", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      var c1 = barF(g, 540, 170, 260, "FRCN + MCG regions", 2.6, 50, C.red, "2.6");
      var c2 = barF(g, 540, 210, 260, "FRCN + MCG hulls", 4.6, 50, C.orange, "4.6");
      var c3 = barF(g, 540, 250, 260, "FRCN + GT regions", 41.3, 50, C.purple, "41.3");
      line(g, 540, 296, "the gap is the proposal quality,", { "font-size": 12, fill: C.dim });
      line(g, 540, 314, "not the recognizer", { "font-size": 12, fill: C.dim });

      var head = card(g, 40, 350, 880, 100, null, C.teal);
      TX(head, 52, 382, "The standard testbed for urban scene understanding —", { fill: C.ink, "font-size": 16, "font-weight": 800 });
      TX(head, 52, 406, "14.1 IoU points of semantic headroom, 38.7 AP points of instance headroom,", { "font-size": 13 });
      TX(head, 52, 426, "and a density argument that outlived the dataset itself.", { "font-size": 13, fill: C.teal, "font-weight": 700 });

      return {
        update: function (t) {
          b1.__set(win(t, 0, 0.2));
          b2.__set(win(t, 0.1, 0.3));
          b3.__set(win(t, 0.2, 0.4));
          c1.__set(win(t, 0.35, 0.5));
          c2.__set(win(t, 0.42, 0.57));
          c3.__set(win(t, 0.5, 0.65));
          head.setAttribute("opacity", win(t, 0.7, 0.95));
        }
      };
    });

  /* ---------- engine (same as wav2vec2 / fact-checking templates) ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;overflow:hidden";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", null, svg);
    var mk = S("marker", {
      id: "csArr", viewBox: "0 0 10 10", refX: 9, refY: 5,
      markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"
    }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);

    TX(svg, 40, 54, "The Cityscapes Dataset for Semantic Urban Scene Understanding", { fill: C.ink, "font-size": 17, "font-weight": 800 });
    TX(svg, 40, 84, "Cordts et al. \u2014 CVPR 2016 \u2014 5,000 fine + 20,000 coarse urban street images \u00b7 IoU / iIoU \u00b7 instance AP", { "font-size": 15 });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.dim, "font-size": 14 });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });
    var len = scenes.length;

    var stx = null;
    stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:8px;padding:10px 14px;background:#0b0e12;border-top:1px solid #27313d}" +
      ".pwa-ctl button{min-height:44px;padding:0 14px;border:none;border-radius:8px;background:#3d4956;color:#eef3f8;font-size:14px;cursor:pointer}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#0e1217;font-weight:700}" +
      ".pwa-ctl .pwa-cap{flex:1;color:#9aa8b6;font-size:13px;min-width:0}" +
      ".pwa-ctl .pwa-ind{color:#66737f;font-size:12px;white-space:nowrap}";
    document.head.appendChild(stx);

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.innerHTML =
      '<button class="pwa-nav">\u2190 Prev</button>' +
      '<button class="pwa-play">Pause</button>' +
      '<button class="pwa-nav">Next \u2192</button>' +
      '<span class="pwa-cap"></span><span class="pwa-ind"></span>';
    root.appendChild(bar);
    var btns = bar.querySelectorAll("button");
    var capTx = bar.querySelector(".pwa-cap");
    var indTx = bar.querySelector(".pwa-ind");

    var q = new URLSearchParams(location.search);
    var qs = parseInt(q.get("step") || "", 10);
    var idx = (!isNaN(qs) && qs >= 1 && qs <= len) ? qs - 1 : 0;
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var playing = isNaN(qs) && !reduced;
    var t = isNaN(qs) ? 0 : 1;
    btns[1].textContent = playing ? "Pause" : "Play";

    btns[0].addEventListener("click", function () { if (idx > 0) { idx--; t = 1; } render(); });
    btns[2].addEventListener("click", function () { if (idx < len - 1) { idx++; t = 1; } render(); });
    btns[1].addEventListener("click", function () { playing = !playing; btns[1].textContent = playing ? "Pause" : "Play"; render(); });

    function render() {
      scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "inline" : "none"); });
      var tt = clamp(t, 0, 1);
      scenes[idx].api.update(tt);
      footerTx.textContent = scenes[idx].footer;
      capTx.textContent = scenes[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + len;
    }

    var last = null, raf = 0;
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % len; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (stx && stx.parentNode) stx.parentNode.removeChild(stx);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();