/* assets/anim/focal-loss-iccv2017.js - animated explainer for
   Focal Loss for Dense Object Detection (ICCV 2017).
   Engine shared with the dpr / word2vec / glove / edm lineage.
 * Usage: <script src="assets/anim/focal-loss-iccv2017.js"></script>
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

  /* ================= scene 1 — the 1:1000 anchor imbalance ================= */
  step(
    "A dense detector scores ~100k anchors per image (9 per location on pyramid levels P3-P7) and only ~1:1000 contain objects. With plain cross entropy the en-masse loss of easy background dominates the gradient - training is inefficient, and unbalanced CE can diverge to predicting everything background.",
    "~100k anchors per image at ~1:1000 foreground: the class imbalance every dense detector must survive",
    function (g) {
      var rev = [];
      TX(g, 60, 122, "anchors per image (9 per location, levels P3-P7)", { "font-size": 15, fill: C.sub });
      var pos = { "0,3": 1, "2,1": 1, "5,4": 1 };
      for (var r = 0; r < 5; r++) for (var c = 0; c < 14; c++) {
        var x = 60 + c * 30, y = 140 + r * 30;
        var isPos = pos[r + "," + c];
        var rect = S("rect", { x: x, y: y, width: 24, height: 24, rx: 4,
          fill: isPos ? C.teal : C.gray, opacity: 0 }, g);
        rev.push([rect, isPos ? 0.55 : (r * 14 + c) / 90, isPos ? 0.95 : 0.5]);
      }
      TX(g, 60, 320, "teal = anchors matched to a box (IoU >= 0.5)", { "font-size": 14, fill: C.dim });
      TX(g, 560, 140, "where CE gradient mass goes", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var b1 = S("rect", { x: 560, y: 165, width: 0, height: 34, rx: 6, fill: C.red, opacity: 0.75 }, g);
      var t1 = TX(g, 560, 190, "", { "font-size": 15, fill: C.ink });
      var b2 = S("rect", { x: 560, y: 225, width: 0, height: 34, rx: 6, fill: C.teal }, g);
      var t2 = TX(g, 560, 250, "", { "font-size": 15, fill: C.ink });
      TX(g, 560, 300, "easy negatives, summed over ~10^7", { "font-size": 14, fill: C.dim });
      TX(g, 560, 322, "positives + hard negatives: ~10^5", { "font-size": 14, fill: C.dim });
      var note = TX(g, 60, 370, "plain CE diverges here: the model just outputs \"background\" everywhere.", { "font-size": 15, fill: C.orange });
      rev.push([note, 0.75, 1]);
      var ctr = makeCounters(g, [
        { x: 240, c: C.ink, label: "anchors / image" },
        { x: 480, c: C.orange, label: "background : foreground" },
        { x: 720, c: C.red, label: "unbalanced CE (alpha=0.10)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < rev.length; i++) rev[i][0].setAttribute("opacity", rev[i][2] * clamp((e - rev[i][1]) * 8, 0, 1));
          b1.setAttribute("width", 320 * clamp(e * 1.4, 0, 1));
          b2.setAttribute("width", 6 * clamp((e - 0.4) * 2, 0, 1) + 2);
          t1.textContent = e > 0.3 ? "easy negatives: nearly all of the loss" : "";
          t2.textContent = e > 0.6 ? "the signal that matters" : "";
          ctr.set([e > 0.2 ? "~100k" : "—", e > 0.5 ? "~1:1000" : "—", e > 0.8 ? "0.0 AP" : "—"]);
        }
      };
    });

  /* ================= scene 2 — CE vs focal loss curves ================= */
  step(
    "Focal loss multiplies cross entropy by a modulating factor (1-pt)^gamma. Well-classified anchors (pt near 1) fall off a cliff - at pt=0.9 the loss is 100x lower than CE, at pt=0.968 a 1000x lower - while misclassified anchors (pt near 0) keep essentially the full CE loss.",
    "FL = CE x (1-pt)^gamma: at pt=0.9 loss drops 100x; misclassified anchors keep full gradient",
    function (g) {
      var rev = [];
      var X0 = 90, X1 = 540, Y0 = 380, Y1 = 130;
      function px(p) { return X0 + p * (X1 - X0); }
      function py(v) { return Y0 - (clamp(v, 0, 5) / 5) * (Y0 - Y1); }
      S("line", { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: X0, y1: Y0, x2: X0, y2: Y1, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 300, 402, "probability of ground-truth class  pt", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 40, 260, "loss", { "font-size": 14, fill: C.dim, transform: "rotate(-90 40 260)" });
      function curve(fn, col, w) {
        var pts = "";
        for (var i = 0; i <= 60; i++) {
          var p = 0.02 + (i / 60) * 0.98;
          pts += px(p) + "," + py(fn(p)) + " ";
        }
        return S("polyline", { points: pts.trim(), fill: "none", stroke: col, "stroke-width": w }, g);
      }
      var ce = curve(function (p) { return -Math.log(p); }, C.blue, 3);
      var f05 = curve(function (p) { return -Math.pow(1 - p, 0.5) * Math.log(p); }, C.purple, 2.5);
      var f2 = curve(function (p) { return -Math.pow(1 - p, 2) * Math.log(p); }, C.teal, 3);
      rev.push([ce, 0.1], [f05, 0.3], [f2, 0.5]);
      var lg = [[C.blue, "gamma = 0  (cross entropy)"], [C.purple, "gamma = 0.5"], [C.teal, "gamma = 2"]];
      for (var i = 0; i < 3; i++) {
        S("line", { x1: 620, y1: 150 + i * 26, x2: 650, y2: 150 + i * 26, stroke: lg[i][0], "stroke-width": 3 }, g);
        TX(g, 660, 155 + i * 26, lg[i][1], { "font-size": 15, fill: C.sub });
      }
      var mk = S("line", { x1: px(0.9), y1: Y0, x2: px(0.9), y2: py(0.105), stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4" }, g);
      var d1 = dot(g, px(0.9), py(0.105), 5, C.blue);
      var d2 = dot(g, px(0.9), py(0.001), 5, C.teal);
      var ann = TX(g, px(0.9) - 8, 336, "pt=0.9:  0.105 vs 0.001", { "font-size": 15, fill: C.ink, "text-anchor": "end" });
      rev.push([mk, 0.65], [d1, 0.65], [d2, 0.75], [ann, 0.75]);
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "CE loss at pt = 0.9" },
        { x: 480, c: C.teal, label: "focal loss (gamma=2)" },
        { x: 720, c: C.orange, label: "down-weighting" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < rev.length; i++) rev[i][0].setAttribute("opacity", clamp((e - rev[i][1]) * 8, 0, 1));
          ctr.set([e > 0.6 ? "0.105" : "—", e > 0.75 ? "0.001" : "—", e > 0.85 ? "100x" : "—"]);
        }
      };
    });

  /* ================= scene 3 — the modulating factor at work ================= */
  step(
    "Each anchor's loss is scaled by (1-pt)^gamma. With gamma=2 a misclassified anchor (pt <= 0.5) is down-weighted at most 4x, but a confident one loses 100x (pt=0.9) to 1000x (pt=0.968) of its voice - so gradient mass moves to the hard cases without any sampling.",
    "Modulating factor silences confident anchors; at gamma=2 misclassified ones are down-weighted at most 4x",
    function (g) {
      var rev = [];
      TX(g, 60, 118, "FL(p_t) = -alpha_t (1 - p_t)^2 log(p_t)", { "font-size": 19, "font-weight": 700, fill: C.ink });
      TX(g, 60, 144, "gamma = 2, alpha = 0.25  (Eq. 5)", { "font-size": 15, fill: C.sub });
      var defs = [
        { pt: "0.1", f: 0.81, lab: "hard / misclassified", col: C.teal },
        { pt: "0.5", f: 0.25, lab: "borderline: <= 4x down", col: C.orange },
        { pt: "0.9", f: 0.01, lab: "easy: 100x quieter", col: C.blue },
        { pt: "0.968", f: 0.001, lab: "very easy: 1000x", col: C.purple }
      ];
      for (var i = 0; i < 4; i++) {
        var cx = 150 + i * 220, base = 360;
        var h = Math.max(defs[i].f * 240, 2);
        var bar = S("rect", { x: cx - 35, y: base, width: 70, height: 0, rx: 5, fill: defs[i].col, opacity: 0.85 }, g);
        var vl = TX(g, cx, base - h - 10, "", { "font-size": 17, "font-weight": 800, fill: defs[i].col, "text-anchor": "middle" });
        TX(g, cx, base + 24, "pt = " + defs[i].pt, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        TX(g, cx, base + 44, defs[i].lab, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        rev.push([bar, 0.15 + i * 0.15], [vl, 0.35 + i * 0.15]);
        (function (bar, vl, d, i) {
          d._bar = bar; d._vl = vl; d._i = i;
        })(bar, vl, defs[i], i);
      }
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "focusing parameter" },
        { x: 480, c: C.orange, label: "max down-weight, misclassified" },
        { x: 720, c: C.purple, label: "down-weight, very easy" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 4; i++) {
            var d = defs[i], at = 0.15 + i * 0.15;
            var k = clamp((e - at) * 4, 0, 1);
            var h = Math.max(d.f * 240 * k, 2);
            d._bar.setAttribute("height", h);
            d._bar.setAttribute("y", 360 - h);
            d._vl.setAttribute("y", 360 - h - 10);
            d._vl.textContent = k > 0.5 ? String(d.f) : "";
            d._vl.setAttribute("opacity", clamp((e - at - 0.2) * 8, 0, 1));
          }
          ctr.set([e > 0.3 ? "gamma=2" : "—", e > 0.55 ? "4x" : "—", e > 0.8 ? "1000x" : "—"]);
        }
      };
    });

  /* ================= scene 4 — ablations: focusing beats counting & mining ================= */
  step(
    "Ablations isolate the cause. Alpha-balancing alone tops out at 31.1 AP; adding the modulating factor (gamma=2) reaches 34.0 AP on the same backbone. Against online hard example mining - the other way to fight imbalance - focal loss wins by 3.2 AP with ResNet-101, because it re-weights every anchor smoothly instead of cutting examples.",
    "gamma=2: +2.9 AP over alpha-balanced CE; focal beats OHEM by +3.2 AP - focusing beats counting and mining",
    function (g) {
      var rev = [];
      TX(g, 80, 130, "varying gamma (val AP, Table 1b)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var gam = [[0, 31.1, "0.75"], [1, 33.7, "0.25"], [2, 34.0, "0.25"], [5, 32.2, "0.25"]];
      function barH(ap) { return (ap - 28) / 8 * 200; }
      var gbars = [];
      for (var i = 0; i < 4; i++) {
        var cx = 130 + i * 95, h = barH(gam[i][1]);
        var b = S("rect", { x: cx - 30, y: 380, width: 60, height: 0, rx: 5,
          fill: gam[i][0] === 2 ? C.teal : C.gray }, g);
        var v = TX(g, cx, 380 - h - 8, "", { "font-size": 15, "font-weight": 800,
          fill: gam[i][0] === 2 ? C.teal : C.sub, "text-anchor": "middle" });
        TX(g, cx, 402, "g=" + gam[i][0] + ", a=" + gam[i][2], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        gbars.push([b, v, h, 0.1 + i * 0.12]);
      }
      TX(g, 520, 130, "vs hard-example mining (R101, Table 1d)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var meth = [["alpha-CE", 31.1, C.gray], ["OHEM best", 32.8, C.orange], ["focal loss", 36.0, C.teal]];
      var mbars = [];
      for (var j = 0; j < 3; j++) {
        var mx = 580 + j * 110, hm = barH(meth[j][1]);
        var mb = S("rect", { x: mx - 35, y: 380, width: 70, height: 0, rx: 5, fill: meth[j][2] }, g);
        var mv = TX(g, mx, 380 - hm - 8, "", { "font-size": 15, "font-weight": 800,
          fill: meth[j][2] === C.gray ? C.sub : meth[j][2], "text-anchor": "middle" });
        TX(g, mx, 402, meth[j][0], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        mbars.push([mb, mv, hm, 0.35 + j * 0.15]);
      }
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "gain from focusing (gamma 0->2)" },
        { x: 480, c: C.orange, label: "gain over best OHEM" },
        { x: 720, c: C.teal, label: "focal loss, ResNet-101" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 4; i++) {
            var d = gbars[i], k = clamp((e - d[3]) * 4, 0, 1);
            d[0].setAttribute("height", d[2] * k);
            d[0].setAttribute("y", 380 - d[2] * k);
            d[1].setAttribute("y", 380 - d[2] * k - 8);
            d[1].textContent = k > 0.6 ? String(gam[i][1]) : "";
            d[1].setAttribute("opacity", clamp((e - d[3] - 0.2) * 8, 0, 1));
          }
          for (var j = 0; j < 3; j++) {
            var m = mbars[j], k2 = clamp((e - m[3]) * 4, 0, 1);
            m[0].setAttribute("height", m[2] * k2);
            m[0].setAttribute("y", 380 - m[2] * k2);
            m[1].setAttribute("y", 380 - m[2] * k2 - 8);
            m[1].textContent = k2 > 0.6 ? String(meth[j][1]) : "";
            m[1].setAttribute("opacity", clamp((e - m[3] - 0.2) * 8, 0, 1));
          }
          ctr.set([e > 0.5 ? "+2.9" : "—", e > 0.7 ? "+3.2" : "—", e > 0.85 ? "36.0" : "—"]);
        }
      };
    });

  /* ================= scene 5 — headline: one-stage catches two-stage ================= */
  step(
    "RetinaNet with focal loss surpasses the accuracy of the two-stage detectors: 39.1 AP on COCO test-dev with ResNet-101-FPN (40.8 with ResNeXt), above Faster R-CNN w/ FPN at 36.2 and DSSD513 at 33.2, while running a single pass - 198 ms per image at 800 px. The plotted curve is the Table 1e model; the 39.1 headline adds scale jitter and 1.5x longer training.",
    "RetinaNet: 39.1 AP COCO test-dev, 40.8 with ResNeXt - one-stage catches two-stage at one-stage speed",
    function (g) {
      var rev = [];
      var X0 = 80, X1 = 520, Y0 = 380, Y1 = 130;
      function px(ms) { return X0 + (ms - 50) / 160 * (X1 - X0); }
      function py(ap) { return Y0 - (ap - 26) / 14 * (Y0 - Y1); }
      S("line", { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: X0, y1: Y0, x2: X0, y2: Y1, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 300, 402, "inference time (ms, M40 GPU)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 36, 260, "COCO AP", { "font-size": 14, fill: C.dim, transform: "rotate(-90 36 260)" });
      var comp = [[125, 31.2, "SSD513"], [156, 33.2, "DSSD513"], [172, 36.2, "FPN FRCN"]];
      for (var i = 0; i < 3; i++) {
        var dc = dot(g, px(comp[i][0]), py(comp[i][1]), 5, C.gray);
        var tc = TX(g, px(comp[i][0]) + 10, py(comp[i][1]) + 5, comp[i][2], { "font-size": 13, fill: C.dim, "text-anchor": "start" });
        rev.push([dc, 0.15 + i * 0.1], [tc, 0.15 + i * 0.1]);
      }
      var p50 = [[73, 32.5], [98, 34.3]];
      var p101 = [[90, 34.4], [122, 36.0], [154, 37.1], [198, 37.8]];
      function line(pts, col) {
        var s = "";
        for (var i = 0; i < pts.length; i++) s += px(pts[i][0]) + "," + py(pts[i][1]) + " ";
        return S("polyline", { points: s.trim(), fill: "none", stroke: col, "stroke-width": 3 }, g);
      }
      var l50 = line(p50, C.blue), l101 = line(p101, C.orange);
      for (var j = 0; j < p101.length; j++) rev.push([dot(g, px(p101[j][0]), py(p101[j][1]), 5, C.orange), 0.4 + j * 0.08]);
      rev.push([l50, 0.3], [l101, 0.4]);
      var ann = TX(g, px(120), py(39.5), "upper envelope of all detectors", { "font-size": 15, fill: C.ink });
      rev.push([ann, 0.75]);
      var cards = [
        ["39.1 AP", "test-dev, ResNet-101-FPN (Table 2)", C.teal],
        ["40.8 AP", "with ResNeXt-101-FPN + scale jitter", C.teal],
        ["+2.9 AP", "over Faster R-CNN w/ FPN, one stage", C.orange]
      ];
      for (var k = 0; k < 3; k++) {
        var cy = 150 + k * 80;
        var card = S("rect", { x: 580, y: cy - 26, width: 330, height: 64, rx: 10, fill: "#141b23", stroke: C.line }, g);
        TX(g, 600, cy + 2, cards[k][0], { "font-size": 24, "font-weight": 800, fill: cards[k][2] });
        TX(g, 600, cy + 26, cards[k][1], { "font-size": 14, fill: C.sub });
        rev.push([card, 0.55 + k * 0.12]);
      }
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "AP, RetinaNet-101-FPN" },
        { x: 480, c: C.teal, label: "AP, ResNeXt variant" },
        { x: 720, c: C.orange, label: "ms per image at 800 px" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < rev.length; i++) rev[i][0].setAttribute("opacity", clamp((e - rev[i][1]) * 8, 0, 1));
          ctr.set([e > 0.6 ? "39.1" : "—", e > 0.72 ? "40.8" : "—", e > 0.85 ? "198" : "—"]);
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
    TX(svg, 40, 54, "FOCAL LOSS: FOCUSING ON HARD ANCHORS IN DENSE DETECTION", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "CE x (1-pt)^gamma silences easy background: RetinaNet hits 39.1 AP COCO at one-stage speed", { "font-size": 16, fill: C.sub });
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