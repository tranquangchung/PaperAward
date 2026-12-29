/* IoU & mAP — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-iou-map.js"></script>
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

  /* ---------- palette (same as the paper animations) ---------- */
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  var MONO = "ui-monospace,SFMono-Regular,Menlo,monospace";

  /* ---------- scene 1 — IoU of one box pair ---------- */
  step("Scene 1 — grade one box. Ground truth spans 10×10 = 100; the prediction 8×8 = 64 sits inside it, so overlap = 64 and union = 100 + 64 − 64 = 100. IoU = 64/100 = 0.64, past the 0.5 bar — a hit.",
    "Overlap over union — 1 would be a perfect fit, 0 no overlap at all.",
    function (g) {
      TX(g, 40, 128, "one box pair: ground truth vs prediction", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var gA = S("g", { opacity: 0 }, g);
      /* unit = 18px, origin (140, 165): GT (0,0)-(10,10) -> 180x180 */
      S("rect", { x: 140, y: 165, width: 180, height: 180, fill: C.teal, opacity: 0.12 }, gA);
      S("rect", { x: 140, y: 165, width: 180, height: 180, fill: "none", stroke: C.teal, "stroke-width": 2.5, "stroke-dasharray": "7 5" }, gA);
      /* pred (1,1)-(9,9) -> x 158, y 183, 144x144 */
      S("rect", { x: 158, y: 183, width: 144, height: 144, fill: C.orange, opacity: 0.22 }, gA);
      S("rect", { x: 158, y: 183, width: 144, height: 144, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, gA);
      TX(gA, 148, 158, "ground truth (0,0)–(10,10)", { "font-size": 14, fill: C.teal, "font-family": MONO });
      TX(gA, 140, 372, "prediction (1,1)–(9,9)", { "font-size": 14, fill: C.orange, "font-family": MONO });
      TX(gA, 230, 262, "overlap 64", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
      /* right panel */
      TX(gA, 440, 190, "areas", { "font-size": 15, fill: C.dim, "font-family": MONO });
      TX(gA, 440, 222, "GT area  = 10 × 10      = 100", { "font-size": 16, fill: C.teal, "font-family": MONO });
      TX(gA, 440, 252, "pred area = 8 × 8        = 64", { "font-size": 16, fill: C.orange, "font-family": MONO });
      TX(gA, 440, 282, "overlap   = 8 × 8        = 64", { "font-size": 16, fill: C.ink, "font-family": MONO });
      TX(gA, 440, 312, "union     = 100 + 64 − 64 = 100", { "font-size": 16, fill: C.sub, "font-family": MONO });
      S("rect", { x: 440, y: 336, width: 420, height: 52, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, gA);
      TX(gA, 650, 368, "IoU = 64 / 100 = 0.64  ≥ 0.5 → hit", { "font-size": 18, fill: C.teal, "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
      var cnt = makeCounters(g, [
        { x: 180, label: "ground-truth area", c: C.teal },
        { x: 480, label: "shared (overlap) area", c: C.orange },
        { x: 780, label: "IoU — ≥ 0.5 means hit", c: C.teal }
      ]);
      cnt.set(["100", "64", "0.64"]);
      return {
        update: function (t) {
          var p = ease(t);
          gA.setAttribute("opacity", clamp(p * 1.6, 0, 1));
        }
      };
    });
  /* ---------- scene 2 — sort + match: TP/FP ---------- */
  step("Scene 2 — sort all detections by confidence, then match each to the best UNMATCHED ground truth. IoU ≥ 0.5 → true positive, otherwise false positive. The 0.80 detection misses every GT by overlap, so it is the one FP; the running recall and precision are exactly what the curve will draw.",
    "Sort, match by overlap, and every detection becomes a point on the PR curve.",
    function (g) {
      TX(g, 40, 128, "sort by confidence, then match by IoU", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var gB = S("g", { opacity: 0 }, g);
      TX(gB, 70, 168, "conf", { "font-size": 13, fill: C.dim, "font-family": MONO });
      TX(gB, 180, 168, "best-IoU match (thr 0.5)", { "font-size": 13, fill: C.dim, "font-family": MONO });
      TX(gB, 500, 168, "verdict", { "font-size": 13, fill: C.dim, "font-family": MONO });
      TX(gB, 680, 168, "recall", { "font-size": 13, fill: C.dim, "font-family": MONO, "text-anchor": "middle" });
      TX(gB, 820, 168, "prec", { "font-size": 13, fill: C.dim, "font-family": MONO, "text-anchor": "middle" });
      var rows = [
        ["0.95", "IoU 0.72 with GT1", "TP", C.teal, "0.33", "1.00"],
        ["0.90", "IoU 0.68 with GT2", "TP", C.teal, "0.67", "1.00"],
        ["0.80", "best IoU 0.31 < 0.5", "FP", C.red, "0.67", "0.67"],
        ["0.70", "IoU 0.66 with GT3", "TP", C.teal, "1.00", "0.75"]
      ];
      var i, y;
      for (i = 0; i < rows.length; i++) {
        y = 205 + i * 40;
        S("line", { x1: 60, y1: y - 22, x2: 900, y2: y - 22, stroke: C.line, "stroke-width": 1 }, gB);
        TX(gB, 70, y, rows[i][0], { "font-size": 16, fill: C.orange, "font-family": MONO, "font-weight": 700 });
        TX(gB, 180, y, rows[i][1], { "font-size": 15, fill: C.sub, "font-family": MONO });
        S("rect", { x: 478, y: y - 17, width: 46, height: 26, rx: 7, fill: C.bg, stroke: rows[i][3], "stroke-width": 2 }, gB);
        TX(gB, 501, y + 2, rows[i][2], { "font-size": 14, fill: rows[i][3], "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
        TX(gB, 680, y, rows[i][4], { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-family": MONO });
        TX(gB, 820, y, rows[i][5], { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-family": MONO });
      }
      S("line", { x1: 60, y1: 345, x2: 900, y2: 345, stroke: C.line, "stroke-width": 1 }, gB);
      TX(gB, 70, 378, "3 ground truths, 4 detections: each GT can be taken only once — GT3 waited for the 0.70 hit.", { "font-size": 15, fill: C.dim });
      var cnt = makeCounters(g, [
        { x: 180, label: "detections sorted", c: C.orange },
        { x: 480, label: "true positives", c: C.teal },
        { x: 780, label: "false positives", c: C.red }
      ]);
      cnt.set(["4", "3", "1"]);
      return {
        update: function (t) {
          var p = ease(t);
          gB.setAttribute("opacity", clamp(p * 1.6, 0, 1));
        }
      };
    });

  /* ---------- scene 3 — the PR curve and AP ---------- */
  step("Scene 3 — those four points ARE the precision–recall curve: TP raises recall, the FP dents precision, the last TP lifts it back. VOC grades it at 11 recall levels 0, 0.1, …, 1.0, taking the max precision at or above each level: seven levels see 1.0, four see 0.75 → AP = 10/11 = 0.909.",
    "AP = area under the PR curve — one number for one class.",
    function (g) {
      TX(g, 40, 128, "the PR curve: every point came from one detection", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var gC = S("g", { opacity: 0 }, g);
      function xv(r) { return 300 + r * 580; }
      function yv(p) { return 370 - p * 180; }
      /* left notes */
      TX(gC, 50, 190, "VOC 11-point AP", { "font-size": 15, fill: C.purple, "font-family": MONO, "font-weight": 700 });
      TX(gC, 50, 220, "recall levels:", { "font-size": 14, fill: C.sub, "font-family": MONO });
      TX(gC, 50, 244, "0, 0.1, …, 1.0", { "font-size": 14, fill: C.sub, "font-family": MONO });
      TX(gC, 50, 274, "max precision", { "font-size": 14, fill: C.sub, "font-family": MONO });
      TX(gC, 50, 298, "at or above each", { "font-size": 14, fill: C.sub, "font-family": MONO });
      TX(gC, 50, 322, "level →", { "font-size": 14, fill: C.sub, "font-family": MONO });
      TX(gC, 50, 356, "(7×1.0 + 4×0.75)/11", { "font-size": 15, fill: C.ink, "font-family": MONO, "font-weight": 700 });
      TX(gC, 50, 382, "= 10/11 = 0.909", { "font-size": 16, fill: C.teal, "font-family": MONO, "font-weight": 700 });
      /* axes + gridlines */
      var r;
      for (r = 0; r <= 4; r++) {
        var gx = xv(r / 4);
        S("line", { x1: gx, y1: yv(1), x2: gx, y2: yv(0), stroke: C.line, "stroke-width": 1 }, gC);
        TX(gC, gx, 392, (r / 4).toFixed(2), { "font-size": 12, fill: C.dim, "text-anchor": "middle", "font-family": MONO });
      }
      [0, 0.5, 1].forEach(function (p) {
        S("line", { x1: xv(0), y1: yv(p), x2: xv(1), y2: yv(p), stroke: C.line, "stroke-width": 1 }, gC);
        TX(gC, xv(0) - 10, yv(p) + 4, p.toFixed(1), { "font-size": 12, fill: C.dim, "text-anchor": "end", "font-family": MONO });
      });
      S("line", { x1: xv(0), y1: yv(1) - 12, x2: xv(0), y2: yv(0), stroke: C.dim, "stroke-width": 1.5 }, gC);
      S("line", { x1: xv(0), y1: yv(0), x2: xv(1) + 12, y2: yv(0), stroke: C.dim, "stroke-width": 1.5 }, gC);
      TX(gC, xv(0.5), 412, "recall →", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* area under curve, then curve, then points */
      S("path", { d: "M " + xv(0) + " " + yv(1) + " L " + xv(1 / 3) + " " + yv(1) + " L " + xv(2 / 3) + " " + yv(1) + " L " + xv(2 / 3) + " " + yv(2 / 3) + " L " + xv(1) + " " + yv(0.75) + " L " + xv(1) + " " + yv(0) + " L " + xv(0) + " " + yv(0) + " Z", fill: C.blue, opacity: 0.14 }, gC);
      S("polyline", { points: xv(0) + "," + yv(1) + " " + xv(1 / 3) + "," + yv(1) + " " + xv(2 / 3) + "," + yv(1) + " " + xv(2 / 3) + "," + yv(2 / 3) + " " + xv(1) + "," + yv(0.75), fill: "none", stroke: C.blue, "stroke-width": 3 }, gC);
      var pts = [[1 / 3, 1, C.teal, "TP"], [2 / 3, 1, C.teal, "TP"], [2 / 3, 2 / 3, C.red, "FP"], [1, 0.75, C.teal, "TP"]];
      pts.forEach(function (pt) {
        S("circle", { cx: xv(pt[0]), cy: yv(pt[1]), r: 6, fill: pt[2] }, gC);
      });
      TX(gC, xv(2 / 3) + 14, yv(2 / 3) + 22, "the FP dents precision", { "font-size": 13, fill: C.red });
      /* VOC interpolation dots */
      var lv, l, yq;
      for (lv = 0; lv <= 10; lv++) {
        l = lv / 10;
        yq = yv(l <= 0.6 ? 1 : 0.75);
        S("circle", { cx: xv(l), cy: yq, r: 3.5, fill: C.purple }, gC);
      }
      TX(gC, xv(0.5), yv(1) - 14, "VOC: 7 levels at 1.0, 4 at 0.75", { "font-size": 13, fill: C.purple, "text-anchor": "middle" });
      var cnt = makeCounters(g, [
        { x: 180, label: "precision after 2 TPs", c: C.teal },
        { x: 480, label: "after the FP", c: C.red },
        { x: 780, label: "AP (11-point)", c: C.teal }
      ]);
      cnt.set(["1.00", "0.67", "0.909"]);
      return {
        update: function (t) {
          var p = ease(t);
          gC.setAttribute("opacity", clamp(p * 1.6, 0, 1));
        }
      };
    });
  /* ---------- scene 4 — average over classes: mAP ---------- */
  step("Scene 4 — one AP per class, then average. Dogs scored 0.909 in the last scene; cats only 0.727; mAP = (0.909 + 0.727)/2 = 0.818. Beware: a high mAP can hide one terrible class — and COCO's mAP averages over ten IoU thresholds (0.5:0.95), so its numbers are not comparable to VOC's.",
    "Mean over classes of the area under each PR curve.",
    function (g) {
      TX(g, 40, 128, "one AP per class, then the mean", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var gD = S("g", { opacity: 0 }, g);
      function card(x, name, ap, col) {
        S("rect", { x: x, y: 165, width: 280, height: 130, rx: 12, fill: C.bg, stroke: col, "stroke-width": 2.5 }, gD);
        TX(gD, x + 140, 200, "class: " + name, { "font-size": 16, fill: col, "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
        TX(gD, x + 140, 250, "AP = " + ap, { "font-size": 30, fill: C.ink, "text-anchor": "middle", "font-family": MONO, "font-weight": 800 });
        TX(gD, x + 140, 278, "area under its PR curve", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      card(70, "dogs", "0.909", C.teal);
      card(390, "cats", "0.727", C.orange);
      /* plus sign + arrow into mAP box */
      TX(gD, 370, 242, "+", { "font-size": 28, fill: C.dim, "text-anchor": "middle", "font-weight": 700 });
      S("line", { x1: 678, y1: 230, x2: 722, y2: 230, stroke: C.dim, "stroke-width": 2 }, gD);
      S("polygon", { points: "722,224 736,230 722,236", fill: C.dim }, gD);
      S("rect", { x: 740, y: 185, width: 170, height: 90, rx: 12, fill: C.bg, stroke: C.purple, "stroke-width": 2.5 }, gD);
      TX(gD, 825, 222, "mAP", { "font-size": 17, fill: C.purple, "text-anchor": "middle", "font-weight": 700 });
      TX(gD, 825, 256, "0.818", { "font-size": 26, fill: C.ink, "text-anchor": "middle", "font-family": MONO, "font-weight": 800 });
      S("rect", { x: 70, y: 320, width: 840, height: 44, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, gD);
      TX(gD, 490, 348, "mAP = (0.909 + 0.727) / 2 = 0.818", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
      TX(gD, 490, 390, "COCO averages over IoU 0.5:0.95 — not comparable to VOC; always look per class.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var cnt = makeCounters(g, [
        { x: 180, label: "AP: dogs", c: C.teal },
        { x: 480, label: "AP: cats", c: C.orange },
        { x: 780, label: "mAP over 2 classes", c: C.purple }
      ]);
      cnt.set(["0.909", "0.727", "0.818"]);
      return {
        update: function (t) {
          var p = ease(t);
          gD.setAttribute("opacity", clamp(p * 1.6, 0, 1));
        }
      };
    });

  /* ---------- timing + mount ---------- */
  var DUR = 2600, HOLD = 500;
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "IoU & mAP: grading object detectors", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Overlap two boxes for a hit, sort detections into a curve, average over classes.", { "font-size": 17, fill: C.sub });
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