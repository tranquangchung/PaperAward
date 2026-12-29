/* Generalized Intersection over Union: A Metric and a Loss
   Rezatofighi, Tsoi, Gwak, Sadeghian, Reid & Savarese - CVPR 2019 - 5 scenes.
   All numbers from the paper (arxiv 1902.09630): Fig 1, Tables 2-8. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  /* ---- scene 1: the loss-metric gap ---- */
  step("Same distance, different overlap", "Why distance losses miss what IoU measures.",
    function (g, t) {
      heading(g, "The gap: distance loss vs IoU metric");
      card(g, 60, 160, 260, 180, C.blue, "Pair 1 (barely touching)", [
        "d2 = 8.41",
        "(same for all 3)",
        "IoU = 0.26",
        "GIoU = 0.23"
      ]);
      card(g, 350, 160, 260, 180, C.teal, "Pair 2 (half overlap)", [
        "d2 = 8.41",
        "IoU = 0.49",
        "GIoU = 0.41",
        "(Fig. 1a)"
      ]);
      card(g, 640, 160, 260, 180, C.blue, "Pair 3 (strong overlap)", [
        "d2 = 8.41",
        "IoU = 0.65",
        "GIoU = 0.65",
        "distance is blind here"
      ]);
      TX(g, 60, 390, "YOLO v3 trains boxes with MSE; benchmarks grade with IoU.",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 418, "The loss the network minimizes is not the metric that decides",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 446, "success. Figure 1: identical coordinate distance, IoU 0.26 vs 0.65.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    });
  /* ---- scene 2: IoU as a loss dies at zero overlap ---- */
  step("IoU as a loss: dead zone at zero overlap", "LIoU = 1 - IoU fixes the metric gap but not the gradient.",
    function (g, t) {
      heading(g, "The flat zero");
      card(g, 60, 160, 260, 180, C.teal, "Where it works", [
        "LIoU = 1 - IoU",
        "gradients flow when",
        "boxes overlap:",
        "geometry is min/max"
      ]);
      card(g, 350, 160, 260, 180, C.red, "Where it dies", [
        "disjoint boxes:",
        "IoU = 0 exactly,",
        "gradient = 0 exactly:",
        "far vs near, same signal"
      ]);
      card(g, 640, 160, 260, 180, C.blue, "Why it matters", [
        "detection training is",
        "full of disjoint anchors",
        "- exactly the predictions",
        "that need a signal"
      ]);
      TX(g, 60, 390, "A prediction far from the truth gets the same feedback as one",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 418, "nearly correct: training stalls on the boxes that need help most.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    });
  /* ---- scene 3: the GIoU construction ---- */
  step("GIoU: charge for the empty enclosure", "IoU minus the share of the enclosing box left unused.",
    function (g, t) {
      heading(g, "Wrap, measure the gap, subtract");
      var cx = 90, cy = 140;
      S("rect", { x: cx, y: cy, width: 230, height: 175, fill: "none", stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "7 5" }, g);
      S("rect", { x: cx + 12, y: cy + 14, width: 84, height: 145, fill: "rgba(37,99,235,0.18)", stroke: C.blue, "stroke-width": 2.5 }, g);
      S("rect", { x: cx + 128, y: cy + 32, width: 90, height: 132, fill: "rgba(13,148,136,0.18)", stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, cx + 54, cy + 90, "A", { fill: C.blue, "font-size": 16, "font-weight": "bold", "text-anchor": "middle" });
      TX(g, cx + 173, cy + 100, "B", { fill: C.teal, "font-size": 16, "font-weight": "bold", "text-anchor": "middle" });
      TX(g, cx + 115, cy + 200, "dashed: enclosing box C", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
      card(g, 380, 160, 250, 180, C.blue, "Step 1", [
        "find C, the smallest",
        "convex set enclosing",
        "both boxes",
        "(rectangle in 2D)"
      ]);
      card(g, 650, 160, 250, 180, C.teal, "Step 2", [
        "penalty = |C \\ (A u B)| / |C|",
        "share of C left empty",
        "by the union:",
        "0 when tight, 1 when far"
      ]);
      TX(g, 60, 385, "GIoU(A,B)  =  IoU(A,B)  -  |C \\ (A u B)| / |C|",
        { fill: C.ink, "font-size": 18, "font-weight": "bold" });
      TX(g, 60, 420, "Axis-aligned boxes: min/max corners, areas by multiplication -",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 448, "every op back-propagates, so LGIoU = 1 - GIoU trains any detector (Alg. 2).",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    });
  /* ---- scene 4: disjoint dynamics ---- */
  step("Disjoint case: the loss now pulls boxes together", "When I = 0, LGIoU = 2 - U/Ac.",
    function (g, t) {
      heading(g, "Minimize 2 - U/Ac  =  move into overlap");
      var bars = [
        { label: "far apart (U/Ac = 0.15)", val: 0.15, color: C.red },
        { label: "closing in (U/Ac = 0.45)", val: 0.45, color: C.orange },
        { label: "nearly touching (U/Ac = 0.80)", val: 0.80, color: C.teal },
        { label: "overlap begins (IoU > 0)", val: 0.95, color: C.blue }
      ];
      var y0 = 160, sp = 62, h = 28, x0 = 420, W = 400, SCALE = 400;
      var ups = [];
      for (var i = 0; i < bars.length; i++) {
        (function (b, i) {
          var y = y0 + i * sp;
          TX(g, x0 - 14, y + 19, b.label, { fill: C.ink, "font-size": 13, "text-anchor": "end" });
          S("rect", { x: x0, y: y, width: W, height: h, fill: "rgba(0,0,0,0.05)", rx: 4 }, g);
          var fill = S("rect", { x: x0, y: y, width: 1, height: h, fill: b.color, rx: 4 }, g);
          var v = TX(g, x0 + 8, y + 19, "", { fill: C.ink, "font-size": 13, "font-weight": "bold", "text-anchor": "start" });
          ups.push(function (tt) {
            var p = ease(clamp((tt - 0.1 - i * 0.12) / 0.6, 0, 1));
            var val = b.val * p;
            fill.setAttribute("width", Math.max(1, W * val / SCALE));
            v.setAttribute("x", x0 + W * val / SCALE + 10);
            v.textContent = "LGIoU = " + (2 - val).toFixed(2);
          });
        })(bars[i], i);
      }
      TX(g, 60, 425, "Minimizing the loss means maximizing U/Ac: shrink the enclosure,",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 453, "grow the prediction - the only way to reduce it is to overlap.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); } };
    });
  /* ---- scene 5: headline results ---- */
  step("Swap the loss, gain AP everywhere", "Tables 2 and 4: LGIoU vs the default loss in each detector.",
    function (g, t) {
      heading(g, "Results");
      card(g, 60, 160, 260, 180, C.blue, "YOLO v3 / COCO val", [
        "MSE:   0.314 AP",
        "LGIoU: 0.335 AP",
        "+6.69% AP,",
        "+9.12% AP75 (Table 2)"
      ]);
      card(g, 350, 160, 260, 180, C.teal, "Faster R-CNN / VOC07", [
        "l1:   0.358 AP75",
        "LGIoU: 0.404 AP75",
        "+12.85% at the",
        "strict IoU 0.75 (Table 4)"
      ]);
      card(g, 640, 160, 260, 180, C.blue, "Mask R-CNN / COCO test", [
        "l1:   0.368 / 0.399",
        "LGIoU: 0.377 / 0.409",
        "gains hold under",
        "BOTH metrics (Table 8)"
      ]);
      TX(g, 60, 390, "Bounded loss: 0 <= LGIoU <= 2 for every possible prediction.",
        { fill: C.ink, "font-size": 15, "font-weight": "bold" });
      TX(g, 60, 425, "GIoU became the default box loss across detection - the lesson:",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 453, "optimize the metric you are graded on, not a proxy beside it.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Generalized Intersection over Union", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Rezatofighi et al., CVPR 2019 — subtract the empty enclosure from IoU so disjoint boxes keep a gradient; +6.7% AP on COCO, +12.9% AP75 on VOC.",
      { "font-size": 17, fill: C.sub });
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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