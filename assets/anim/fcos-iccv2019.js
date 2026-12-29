/* FCOS: Fully Convolutional One-Stage Object Detection (ICCV 2019)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/fcos-iccv2019.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (same dark card as the other animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — anchors vs one prediction per location ============ */
  step("Anchor-based detectors tile the feature pyramid with more than 180K anchor boxes. FCOS drops them: one prediction per location, 9x fewer output variables.",
    "Anchor-based detectors tile the FPN with >180K anchors; FCOS drops them all — one prediction per location",
    function (g) {
      TX(g, 40, 128, "Anchor-based (RetinaNet-style): ~9 anchors / location", { "font-size": 16, fill: C.orange });
      TX(g, 520, 128, "FCOS: one prediction / location", { "font-size": 16, fill: C.teal });
      var anch = [], dots = [], i, j, k;
      var sizes = [[14, 10], [18, 12], [11, 15]];
      for (i = 0; i < 5; i++) for (j = 0; j < 7; j++) {
        var cx = 78 + j * 48, cy = 165 + i * 48;
        for (k = 0; k < 3; k++) {
          anch.push(S("rect", {
            x: cx - sizes[k][0] / 2, y: cy - sizes[k][1] / 2, width: sizes[k][0], height: sizes[k][1],
            fill: C.orange, "fill-opacity": 0.10, stroke: C.orange, "stroke-width": 1.3, opacity: 0
          }, g));
        }
        dots.push(S("circle", { cx: 578 + j * 48, cy: 165 + i * 48, r: 3.4, fill: C.teal, opacity: 0 }, g));
      }
      TX(g, 60, 402, "≈9 overlapping boxes tile every location", { "font-size": 15, fill: C.dim });
      TX(g, 578, 402, "class scores + (l, t, r, b) per location", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 170, c: C.orange, label: "anchor boxes on an FPN" },
        { x: 480, c: C.teal, label: "fewer output variables" },
        { x: 790, c: C.blue, label: "anchor hyper-params to tune" }
      ]);
      return {
        update: function (t) {
          var i, e;
          for (i = 0; i < anch.length; i++) {
            e = ease(clamp(t * 2.4 - (i / anch.length) * 0.9, 0, 1));
            anch[i].setAttribute("opacity", e * 0.85);
          }
          for (i = 0; i < dots.length; i++)
            dots[i].setAttribute("opacity", ease(clamp((t - 0.35) * 3 - (i / dots.length) * 0.5, 0, 1)));
          ctr.set([
            t > 0.15 ? "180K+" : "",
            t > 0.55 ? "9×" : "",
            t > 0.8 ? "0" : ""
          ]);
        }
      };
    });

  /* ============ scene 2 — per-pixel regression targets (l*, t*, r*, b*) ============ */
  step("A location inside a ground-truth box is positive and regresses the distances (l*, t*, r*, b*) to its four sides. Locations outside every box train as background.",
    "Eq. 1: each positive location regresses distances to the 4 box sides; all locations outside are background",
    function (g) {
      var defs = S("defs", null, g);
      var mk = S("marker", {
        id: "fcos-arw", viewBox: "0 0 10 10", refX: 8, refY: 5,
        markerWidth: 6.5, markerHeight: 6.5, orient: "auto-start-reverse"
      }, defs);
      S("path", { d: "M0,0 L10,5 L0,10 z", fill: C.orange }, mk);

      S("rect", { x: 60, y: 110, width: 360, height: 280, rx: 6, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 60, 100, "one image, one ground-truth box", { "font-size": 14, fill: C.dim });
      var box = S("rect", {
        x: 115, y: 150, width: 225, height: 185, fill: "none",
        stroke: C.orange, "stroke-width": 2.5, opacity: 0
      }, g);

      /* arrows from point p to the four sides */
      var px = 245, py = 255;
      var ends = [[115, 255], [245, 150], [340, 255], [245, 335]];
      var names = ["l*", "t*", "r*", "b*"];
      var labPos = [[172, 246], [254, 198], [290, 246], [254, 300]];
      var arrows = [], labels = [], i;
      for (i = 0; i < 4; i++) {
        arrows.push(S("line", {
          x1: px, y1: py, x2: px, y2: py, stroke: C.orange, "stroke-width": 2,
          "marker-end": "url(#fcos-arw)", opacity: 0
        }, g));
        labels.push(TX(g, labPos[i][0], labPos[i][1], names[i], {
          "font-size": 18, "font-weight": 800, fill: C.orange, opacity: 0
        }));
      }
      var pt = S("circle", { cx: px, cy: py, r: 5.5, fill: C.teal, opacity: 0 }, g);

      /* background locations outside the box */
      var bgPts = [S("circle", { cx: 88, cy: 368, r: 4, fill: C.red, opacity: 0 }, g),
                   S("circle", { cx: 396, cy: 126, r: 4, fill: C.red, opacity: 0 }, g)];
      var bgNote = TX(g, 60, 415, "red = locations outside the box → background", { "font-size": 14, fill: C.dim, opacity: 0 });

      /* right column: the targets (Eq. 1) */
      TX(g, 470, 138, "targets for a positive location (x, y),  box (xₛ, yₛ, w, h)", { "font-size": 15, fill: C.sub });
      var eqs = ["l* = x − xₛ", "t* = y − yₛ", "r* = xₛ + w − x", "b* = yₛ + h − y"], eq = [];
      for (i = 0; i < 4; i++)
        eq.push(TX(g, 470, 182 + i * 36, eqs[i], { "font-size": 21, "font-weight": 600, fill: C.ink, opacity: 0 }));
      var exp1 = TX(g, 470, 336, "predicted distances pass through exp(·),", { "font-size": 15, fill: C.sub, opacity: 0 });
      var exp2 = TX(g, 470, 358, "so every regression target stays positive.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 470, 396, "One location can fall inside several boxes,", { "font-size": 15, fill: C.orange, opacity: 0 });
      var note3 = TX(g, 470, 418, "that ambiguity is handled by center-ness (next step).", { "font-size": 15, fill: C.orange, opacity: 0 });

      return {
        update: function (t) {
          var i, e;
          box.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
          pt.setAttribute("opacity", ease(clamp((t - 0.15) * 4, 0, 1)));
          for (i = 0; i < 4; i++) {
            e = ease(clamp((t - 0.25 - i * 0.12) * 4, 0, 1));
            arrows[i].setAttribute("opacity", e);
            arrows[i].setAttribute("x2", lerp(px, ends[i][0], e));
            arrows[i].setAttribute("y2", lerp(py, ends[i][1], e));
            labels[i].setAttribute("opacity", ease(clamp((t - 0.33 - i * 0.12) * 4, 0, 1)));
          }
          for (i = 0; i < 2; i++) bgPts[i].setAttribute("opacity", ease(clamp((t - 0.55) * 4, 0, 1)));
          bgNote.setAttribute("opacity", ease(clamp((t - 0.6) * 4, 0, 1)));
          for (i = 0; i < 4; i++)
            eq[i].setAttribute("opacity", ease(clamp((t - 0.3 - i * 0.1) * 4, 0, 1)));
          var e1 = ease(clamp((t - 0.62) * 4, 0, 1));
          exp1.setAttribute("opacity", e1);
          exp2.setAttribute("opacity", e1);
          var e2 = ease(clamp((t - 0.74) * 4, 0, 1));
          note2.setAttribute("opacity", e2);
          note3.setAttribute("opacity", ease(clamp((t - 0.84) * 4, 0, 1)));
          return e2;
        }
      };
    });

  /* ============ scene 3 — FPN level assignment by box size ============ */
  step("Which FPN level handles each location? FCOS decides by box size: max(l*, t*, r*, b*) in [0,64) goes to P3, …, [512,∞) to P7. Ambiguous samples drop from 23.16% to 7.14%.",
    "FCOS assigns each location an FPN level by box size (0–64→P3 … 512+→P7); fewer ambiguous samples",
    function (g) {
      TX(g, 40, 128, "FPN level = f(box size) — decided by max(l*, t*, r*, b*)", { "font-size": 16, fill: C.sub });
      var cols = [C.teal, C.blue, C.violet, C.orange, C.red];
      var names = ["P3", "P4", "P5", "P6", "P7"];
      var ranges = ["[0, 64)", "[64, 128)", "[128, 256)", "[256, 512)", "[512, ∞)"];
      var segs = [], segLabs = [], i;
      for (i = 0; i < 5; i++) {
        segs.push(S("rect", { x: 60 + i * 168, y: 170, width: 164, height: 54, rx: 4, fill: cols[i], opacity: 0 }, g));
        segLabs.push(TX(g, 60 + i * 168 + 82, 194, names[i], {
          "font-size": 17, "font-weight": 800, fill: "#0e1217", "text-anchor": "middle", opacity: 0
        }));
        segLabs.push(TX(g, 60 + i * 168 + 82, 214, ranges[i], {
          "font-size": 13, fill: "#0e1217", "text-anchor": "middle", opacity: 0
        }));
      }
      var ticks = ["0", "64", "128", "256", "512", "∞"];
      for (i = 0; i < 6; i++)
        TX(g, 60 + i * 168, 246, ticks[i], { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 270, "box size (px, roughly √area)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });

      /* sliding marker */
      var mkG = S("g", { transform: "translate(80,146)" }, g);
      S("path", { d: "M0,0 L16,0 L8,12 z", fill: C.ink }, mkG);
      TX(mkG, 22, 9, "box ≈ 200 px → P5", { "font-size": 15, "font-weight": 700, fill: C.ink });

      TX(g, 40, 312, "Ambiguous sample = a location falling inside boxes of different categories.", { "font-size": 15, fill: C.sub });
      TX(g, 40, 338, "With one FPN level, every scale shares it → many ambiguous locations.", { "font-size": 15, fill: C.sub });
      TX(g, 40, 405, "COCO minival, Table 2 — and only 2.3% of final detections come from ambiguous locations.", { "font-size": 15, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "ambiguous locations, no FPN" },
        { x: 480, c: C.teal, label: "ambiguous locations, with FPN" },
        { x: 770, c: C.blue, label: "of final detections ambiguous" }
      ]);
      return {
        update: function (t) {
          var i, e;
          for (i = 0; i < 5; i++) {
            e = ease(clamp(t * 3 - i * 0.3, 0, 1));
            segs[i].setAttribute("opacity", e * 0.9);
            segLabs[i * 2].setAttribute("opacity", e);
            segLabs[i * 2 + 1].setAttribute("opacity", e);
          }
          var mv = ease(clamp((t - 0.4) * 2, 0, 1));
          mkG.setAttribute("transform", "translate(" + lerp(80, 470, mv) + ",146)");
          if (mv >= 1) {
            segs[2].setAttribute("stroke", C.ink);
            segs[2].setAttribute("stroke-width", 2);
          } else {
            segs[2].removeAttribute("stroke");
          }
          ctr.set([
            t > 0.35 ? "23.16%" : "",
            t > 0.6 ? "7.14%" : "",
            t > 0.8 ? "2.3%" : ""
          ]);
        }
      };
    });

  /* ============ scene 4 — center-ness rescoring ============ */
  step("Classification alone cannot tell a box's center from its edge. A trained center-ness branch rescores every location, lifting minival AP from 33.5 to 37.1.",
    "centerness = √(min/max ratios of the 4 distances); trained branch, AP 33.5 → 37.1 (Table 4)",
    function (g) {
      TX(g, 40, 128, "centerness = √( min(l*,r*)/max(l*,r*) · min(t*,b*)/max(t*,b*) )", { "font-size": 18, "font-weight": 600, fill: C.ink });
      TX(g, 40, 156, "final score ŝ = p × centerness    (p = classification score)", { "font-size": 16, fill: C.sub });

      function mkGrid(x0, fill) {
        var cells = [], c, r;
        for (r = 0; r < 10; r++) for (c = 0; c < 14; c++) {
          var l = (c + 0.5) / 14, rt = 1 - l, tp = (r + 0.5) / 10, bt = 1 - tp;
          var v = Math.sqrt(Math.min(l, rt) / Math.max(l, rt) * Math.min(tp, bt) / Math.max(tp, bt));
          cells.push({
            el: S("rect", {
              x: x0 + c * 15.7 + 1, y: 190 + r * 16 + 1, width: 13.7, height: 14, rx: 2,
              fill: fill, opacity: 0
            }, g),
            c: c, v: v
          });
        }
        return cells;
      }
      S("rect", { x: 70, y: 190, width: 220, height: 160, rx: 3, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      S("rect", { x: 560, y: 190, width: 220, height: 160, rx: 3, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      var left = mkGrid(70, C.orange);
      var right = mkGrid(560, C.teal);
      TX(g, 180, 380, "p alone — center and edge look alike", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 670, 380, "p × centerness — edges suppressed", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var xmult = TX(g, 430, 262, "×", { "font-size": 44, "font-weight": 800, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      TX(g, 430, 294, "centerness", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      TX(g, 40, 408, "a light extra head predicts centerness from the same features", { "font-size": 14, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 200, c: C.dim, label: "AP without centerness" },
        { x: 480, c: C.teal, label: "AP with trained centerness" },
        { x: 770, c: C.orange, label: "gain, minival (Table 4)" }
      ]);
      return {
        update: function (t) {
          var i, e;
          for (i = 0; i < left.length; i++)
            left[i].el.setAttribute("opacity", ease(clamp(t * 4 - (i % 14) * 0.06, 0, 1)) * 0.55);
          for (i = 0; i < right.length; i++) {
            e = ease(clamp((t - 0.25) * 2.2 - (right[i].c / 14) * 0.35, 0, 1));
            right[i].el.setAttribute("opacity", lerp(0.55, 0.1 + 0.85 * right[i].v, e));
          }
          xmult.setAttribute("opacity", ease(clamp((t - 0.45) * 4, 0, 1)));
          ctr.set([
            t > 0.3 ? "33.5" : "",
            t > 0.65 ? "37.1" : "",
            t > 0.85 ? "+3.6" : ""
          ]);
        }
      };
    });

  /* ============ scene 5 — training losses ============ */
  step("Two losses train every positive location: focal loss down-weights easy negatives for classification; IoU loss regresses the box by overlap. No anchor matching, no IoU threshold anywhere.",
    "Focal loss (γ=2, α=0.25) + IoU loss (λ=1), balanced over positive locations — no anchor matching",
    function (g) {
      function ts(parent, str, attrs) {
        var e = document.createElementNS(NS, "tspan");
        for (var k in attrs) e.setAttribute(k, attrs[k]);
        e.textContent = str;
        parent.appendChild(e);
        return e;
      }
      var ga = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 130, width: 400, height: 190, rx: 10, fill: "#131a22", stroke: C.line }, ga);
      TX(ga, 80, 168, "Classification — focal loss", { "font-size": 18, "font-weight": 800, fill: C.ink });
      var fl = TX(ga, 80, 212, "FL(p) = −α(1−p)", { "font-size": 20, "font-weight": 600, fill: C.teal });
      ts(fl, "γ", { dy: "-7", "font-size": 13 });
      ts(fl, " log(p)", { dy: "7" });
      TX(ga, 80, 248, "γ = 2, α = 0.25 — down-weights easy negatives", { "font-size": 15, fill: C.sub });
      TX(ga, 80, 276, "fixes the foreground/background imbalance", { "font-size": 15, fill: C.sub });

      var gb = S("g", { opacity: 0 }, g);
      S("rect", { x: 500, y: 130, width: 400, height: 190, rx: 10, fill: "#131a22", stroke: C.line }, gb);
      TX(gb, 520, 168, "Regression — IoU loss", { "font-size": 18, "font-weight": 800, fill: C.ink });
      var li = TX(gb, 520, 212, "L", { "font-size": 20, "font-weight": 600, fill: C.blue });
      ts(li, "IoU", { dy: "5", "font-size": 13 });
      ts(li, " = −log( |B ∩ B*| / |B ∪ B*| )", { dy: "-5" });
      TX(gb, 520, 248, "λ = 1 — optimizes overlap directly", { "font-size": 15, fill: C.sub });
      TX(gb, 520, 276, "scale-invariant (Table 3: +0.2 AP)", { "font-size": 15, fill: C.sub });

      var gc = S("g", { opacity: 0 }, g);
      TX(gc, 40, 362, "Balanced over positive locations — every location inside a box contributes equally:", { "font-size": 15, fill: C.sub });
      var lf = TX(gc, 40, 400, "L = (1/N", { "font-size": 20, "font-weight": 600, fill: C.ink });
      ts(lf, "loc", { dy: "5", "font-size": 13 });
      ts(lf, ") Σ L", { dy: "-5" });
      ts(lf, "focal", { dy: "5", "font-size": 13 });
      ts(lf, "(p, q)  +  (1/N", { dy: "-5" });
      ts(lf, "loc", { dy: "5", "font-size": 13 });
      ts(lf, ") Σ L", { dy: "-5" });
      ts(lf, "IoU", { dy: "5", "font-size": 13 });
      ts(lf, "(r, r*)", { dy: "-5" });
      TX(gc, 40, 434, "No anchor matching, no IoU threshold: containment IS the label assignment.", { "font-size": 15, fill: C.dim });

      return {
        update: function (t) {
          var gs = [ga, gb, gc];
          for (var i = 0; i < 3; i++) {
            var e = ease(clamp((t - 0.05 - i * 0.18) * 2.6, 0, 1));
            gs[i].setAttribute("opacity", e);
            gs[i].setAttribute("transform", "translate(0," + (1 - e) * 14 + ")");
          }
        }
      };
    });

  /* ============ scene 6 — headline: COCO test-dev AP ============ */
  step("On COCO test-dev, FCOS matches or beats anchor-based and keypoint detectors: 41.5 AP with ResNet-101-FPN, and 44.7 with its improved variant.",
    "COCO test-dev AP: FCOS 44.7 vs FSAF 42.9, CornerNet 40.5, RetinaNet 39.1 (Table 5)",
    function (g) {
      var rows = [
        ["FCOS (improved)", 44.7, C.teal],
        ["FSAF", 42.9, C.blue],
        ["FCOS R-101-FPN", 41.5, "#7fe6c8"],
        ["CornerNet", 40.5, C.violet],
        ["RetinaNet (R-101-FPN)", 39.1, C.orange],
        ["Faster R-CNN w/ FPN", 36.2, C.dim]
      ];
      var bars = [], vals = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 125 + i * 42;
        TX(g, 250, y + 19, rows[i][0], { "font-size": 15, fill: C.sub, "text-anchor": "end" });
        bars.push(S("rect", { x: 265, y: y, width: 0, height: 28, rx: 4, fill: rows[i][2], opacity: 0.9 }, g));
        vals.push(TX(g, 275, y + 19, String(rows[i][1]), { "font-size": 16, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      TX(g, 40, 395, "COCO test-dev AP (Table 5) — backbones differ; FCOS 44.7 uses ResNeXt-64x4d-101-FPN", { "font-size": 15, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "AP, COCO test-dev" },
        { x: 480, c: C.blue, label: "FCOS R-101-FPN" },
        { x: 790, c: C.orange, label: "RetinaNet R-101-FPN" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp((t - i * 0.09) * 2.4, 0, 1));
            var w = rows[i][1] * 11.2 * e;
            bars[i].setAttribute("width", w);
            vals[i].setAttribute("x", 275 + w);
            vals[i].setAttribute("opacity", clamp((e - 0.7) * 4, 0, 1));
          }
          ctr.set([
            t > 0.3 ? "44.7" : "",
            t > 0.55 ? "41.5" : "",
            t > 0.8 ? "39.1" : ""
          ]);
        }
      };
    });

  /* ---------- mount ---------- */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    root.style.color = C.ink;
    root.style.fontFamily = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    TX(svg, 40, 54, "FCOS: anchor-free, fully convolutional",
      { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Every location predicts a class + distances to the box sides — no anchors, no proposals.",
      { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { st: st, g: g, api: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML =
      "<style>" +
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-play{background:#2dd4bf;color:#04231c}" +
      "</style>" +
      "<button class='pwa-nav' data-a='prev' aria-label='Previous step'>◀ Prev</button>" +
      "<button class='pwa-play' data-a='play' aria-label='Pause'>Pause</button>" +
      "<button class='pwa-nav' data-a='next' aria-label='Next step'>Next ▶</button>" +
      "<span data-r='cap' style='flex:1 1 240px;font-size:15px;color:#c6d0da'></span>" +
      "<span data-r='ind' style='font-size:14px;color:#66737f;font-variant-numeric:tabular-nums;white-space:nowrap'></span>";
    root.appendChild(ctl);
    var capTx = ctl.querySelector("[data-r='cap']");
    var indTx = ctl.querySelector("[data-r='ind']");
    var bPlay = ctl.querySelector("[data-a='play']");

    ctl.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (!a) return;
      if (a === "prev") { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; }
      else if (a === "next") { idx = (idx + 1) % scenes.length; t = 0; }
      else { playing = !playing; }
      render();
    });

    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var m = /[?&]step=(\d+)/.exec(location.search);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1; playing = false;
    }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.setAttribute("aria-label", playing ? "Pause" : "Play");
    }

    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();