/* SSD (ECCV 2016) — animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ollda-nips2010.js"></script>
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
  /* ---------- local helpers ---------- */
  function BX(g, x, y, w, h, label, color, sub) {
    var grp = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.bg, stroke: color, "stroke-width": 1.6 }, grp);
    TX(grp, x + w / 2, y + (sub ? 20 : h / 2 + 5), label, { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    if (sub) TX(grp, x + w / 2, y + 38, sub, { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    return grp;
  }
  function AR(g, x1, y1, x2, y2, color, dash) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.6, "stroke-dasharray": dash || "none" }, grp);
    var an = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", {
      points: (x2) + "," + (y2) + " " + (x2 - 8 * Math.cos(an - 0.4)) + "," + (y2 - 8 * Math.sin(an - 0.4)) + " " + (x2 - 8 * Math.cos(an + 0.4)) + "," + (y2 - 8 * Math.sin(an + 0.4)),
      fill: color || C.dim
    }, grp);
    return grp;
  }

  /* ================= scene 1: proposals vs one pass ================= */
  step("Two-stage spends its time on proposals; SSD predicts all boxes at once.",
    "Table 7: VOC2007 test, single Titan X.",
    function (g) {
      var gA = S("g", { opacity: 0 }, g), gB = S("g", { opacity: 0 }, g);
      var chainA = [["input image (~1000x600)", C.line], ["RPN: ~6000 proposals", C.line], ["ROI pool + head", C.line], ["NMS -> top 200", C.line]];
      var chainB = [["input image 300x300", C.line], ["truncated VGG-16 base", C.line], ["6 conv predictors", C.line], ["8732 boxes/class + NMS", C.line]];
      var i, ys = [118, 182, 246, 310];
      for (i = 0; i < 4; i++) {
        BX(gA, 70, ys[i], 300, 46, chainA[i][0], chainA[i][1]);
        BX(gB, 590, ys[i], 320, 46, chainB[i][0], chainB[i][1]);
        if (i < 3) { AR(gA, 220, ys[i] + 46, 220, ys[i + 1], C.dim); AR(gB, 750, ys[i] + 46, 750, ys[i + 1], C.dim); }
      }
      TX(gA, 220, 380, "Faster R-CNN: 7 FPS, 73.2 mAP", { "font-size": 15, "text-anchor": "middle", fill: C.red, "font-weight": 700 });
      TX(gB, 750, 380, "SSD300: 46 FPS (batch 1), 74.3 mAP", { "font-size": 15, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      var cnt = makeCounters(g, [{ x: 220, c: C.red, label: "two-stage FPS" }, { x: 750, c: C.teal, label: "SSD FPS (batch 1)" }]);
      cnt.set(["7", "46"]);
      return {
        update: function (t) {
          gA.setAttribute("opacity", clamp(t * 3, 0, 1));
          gB.setAttribute("opacity", clamp(t * 3 - 1, 0, 1));
        }
      };
    });

  /* ================= scene 2: default box tiling ================= */
  step("Four or six default boxes per cell tile every feature map: scales 0.2 to 0.9.",
    "Eq. 4 with s_min = 0.2, s_max = 0.9; area preserved per shape.",
    function (g) {
      var grid = S("g", { opacity: 0 }, g);
      var ox = 60, oy = 118, cell = 44, i, j;
      for (i = 0; i <= 4; i++) {
        S("line", { x1: ox + i * cell, y1: oy, x2: ox + i * cell, y2: oy + 4 * cell, stroke: C.line, "stroke-width": 1 }, grid);
        S("line", { x1: ox, y1: oy + i * cell, x2: ox + 4 * cell, y2: oy + i * cell, stroke: C.line, "stroke-width": 1 }, grid);
      }
      TX(grid, ox + 2 * cell, oy - 12, "feature map cells", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var cx = ox + 1.5 * cell, cy = oy + 1.5 * cell;
      var defs = [[26, 26, C.teal], [36, 18, C.blue], [18, 36, C.blue], [42, 14, C.orange], [14, 42, C.orange], [30, 30, C.red]];
      var boxes = [];
      for (i = 0; i < 6; i++) {
        boxes.push(S("rect", { x: cx - defs[i][0] / 2, y: cy - defs[i][1] / 2, width: defs[i][0], height: defs[i][1], fill: "none", stroke: defs[i][2], "stroke-width": 2, opacity: 0, "stroke-dasharray": i === 5 ? "4 3" : "none" }, g));
      }
      TX(g, cx, cy + 78, "one cell: 6 boxes", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var lad = S("g", { opacity: 0 }, g);
      var sizes = [[60, "s = 0.2"], [135, "s = 0.45"], [270, "s = 0.9"]];
      var xs = [560, 700, 850];
      for (i = 0; i < 3; i++) {
        var w = 30 + i * 34;
        S("rect", { x: xs[i], y: 190 - w / 2, width: w, height: w, fill: "none", stroke: C.teal, "stroke-width": 2 }, lad);
        TX(lad, xs[i] + w / 2, 190 + w / 2 + 20, sizes[i][0] + " px", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
        TX(lad, xs[i] + w / 2, 300, sizes[i][1], { "font-size": 14, "text-anchor": "middle", fill: C.ink });
      }
      TX(lad, 720, 130, "s_k = 0.2 + (0.9 - 0.2) * (k-1)/(m-1)", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      TX(lad, 720, 330, "box side on a 300 px input: shallow small, deep large", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var cnt = makeCounters(g, [{ x: 200, c: C.teal, label: "boxes per cell" }, { x: 520, c: C.blue, label: "aspect ratios" }, { x: 820, c: C.orange, label: "boxes per class" }]);
      cnt.set(["6", "5", "8732"]);
      return {
        update: function (t) {
          grid.setAttribute("opacity", clamp(t * 4, 0, 1));
          lad.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
          for (i = 0; i < 6; i++) boxes[i].setAttribute("opacity", clamp(t * 6 - i * 0.7, 0, 1));
        }
      };
    });

  /* ================= scene 3: convolutional predictor ================= */
  step("One 3x3 conv per layer emits offsets and class scores for its boxes.",
    "Per cell: 4k offsets + ck scores from (c+4)k filters.",
    function (g) {
      var src = S("g", { opacity: 0 }, g);
      var shp = [[26, 26], [36, 18], [18, 36]];
      for (var i = 0; i < 3; i++) S("rect", { x: 80 + i * 8, y: 160 + i * 30, width: shp[i][0], height: shp[i][1], fill: "none", stroke: C.teal, "stroke-width": 2 }, src);
      TX(src, 130, 300, "k default boxes", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var ker = BX(g, 330, 150, 170, 120, "3x3 conv", C.blue, "(c+4)k filters");
      ker.setAttribute("opacity", 0);
      var out = S("g", { opacity: 0 }, g);
      S("rect", { x: 600, y: 140, width: 330, height: 150, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 1.6 }, out);
      TX(out, 765, 168, "per cell:", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      TX(out, 620, 196, "4k offsets: dcx dcy dw dh", { "font-size": 14, fill: C.sub });
      TX(out, 620, 220, "ck class scores + background", { "font-size": 14, fill: C.sub });
      TX(out, 620, 244, "= (c+4)k numbers per cell", { "font-size": 14, fill: C.sub });
      TX(out, 620, 268, "x m x n cells = (c+4)kmn", { "font-size": 14, fill: C.sub });
      var a1 = AR(g, 200, 200, 326, 200, C.dim); a1.setAttribute("opacity", 0);
      var a2 = AR(g, 504, 200, 596, 200, C.dim); a2.setAttribute("opacity", 0);
      TX(g, 480, 330, "conv4_3: 38x38 cells, 4 boxes each", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var cnt = makeCounters(g, [{ x: 250, c: C.blue, label: "offsets per box" }, { x: 560, c: C.teal, label: "scores per box (20 cls + bg)" }, { x: 850, c: C.orange, label: "boxes per class" }]);
      cnt.set(["4", "21", "8732"]);
      return {
        update: function (t) {
          src.setAttribute("opacity", clamp(t * 4, 0, 1));
          ker.setAttribute("opacity", clamp(t * 4 - 0.5, 0, 1));
          a1.setAttribute("opacity", clamp(t * 4 - 0.8, 0, 1));
          a2.setAttribute("opacity", clamp(t * 4 - 1.2, 0, 1));
          out.setAttribute("opacity", clamp(t * 3 - 1.2, 0, 1));
        }
      };
    });

  /* ================= scene 4: matching, mining, loss ================= */
  step("Match by Jaccard above 0.5, mine hard negatives 3:1, minimize Eq. 1.",
    "Positives get both losses; negatives only the background term.",
    function (g) {
      var gt = S("rect", { x: 90, y: 150, width: 120, height: 90, fill: "none", stroke: C.red, "stroke-width": 2.4 }, g);
      TX(g, 150, 262, "ground truth", { "font-size": 14, "text-anchor": "middle", fill: C.red });
      var pos = [S("rect", { x: 80, y: 160, width: 110, height: 80, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g),
                 S("rect", { x: 105, y: 135, width: 120, height: 95, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g)];
      TX(g, 140, 120, "2 positives (Jaccard > 0.5)", { "font-size": 14, "text-anchor": "middle", fill: C.teal });
      var negs = [S("rect", { x: 240, y: 150, width: 55, height: 55, fill: "none", stroke: C.dim, "stroke-width": 1.6, opacity: 0 }, g),
                  S("rect", { x: 250, y: 220, width: 50, height: 50, fill: "none", stroke: C.dim, "stroke-width": 1.6, opacity: 0 }, g),
                  S("rect", { x: 235, y: 285, width: 45, height: 45, fill: "none", stroke: C.dim, "stroke-width": 1.6, opacity: 0 }, g)];
      TX(g, 265, 350, "negatives -> mined", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var mine = BX(g, 400, 150, 220, 120, "hard negative mining", C.orange, "keep 3 per positive");
      mine.setAttribute("opacity", 0);
      var loss = BX(g, 680, 150, 270, 120, "L = (1/N)(Lconf + a Lloc)", C.teal, "a = 1, Smooth L1 + softmax");
      loss.setAttribute("opacity", 0);
      var a1 = AR(g, 300, 210, 396, 210, C.dim); a1.setAttribute("opacity", 0);
      var a2 = AR(g, 624, 210, 676, 210, C.dim); a2.setAttribute("opacity", 0);
      var cnt = makeCounters(g, [{ x: 180, c: C.teal, label: "Jaccard match thr" }, { x: 510, c: C.orange, label: "neg:pos cap" }, { x: 815, c: C.blue, label: "alpha" }]);
      cnt.set(["0.5", "3", "1"]);
      return {
        update: function (t) {
          pos[0].setAttribute("opacity", clamp(t * 4, 0, 1));
          pos[1].setAttribute("opacity", clamp(t * 4 - 0.3, 0, 1));
          for (var i = 0; i < 3; i++) negs[i].setAttribute("opacity", clamp(t * 4 - 0.5 * i, 0, 1) * (t > 0.6 && i === 2 ? 0.25 : 1));
          mine.setAttribute("opacity", clamp(t * 3 - 0.8, 0, 1));
          a1.setAttribute("opacity", clamp(t * 3 - 1, 0, 1));
          a2.setAttribute("opacity", clamp(t * 3 - 1.2, 0, 1));
          loss.setAttribute("opacity", clamp(t * 3 - 1.4, 0, 1));
        }
      };
    });

  /* ================= scene 5: headline result ================= */
  step("VOC2007 test (Table 7): SSD300 74.3 mAP at 46 FPS (batch 1) on Titan X.",
    "Bars: VOC2007 mAP; SSD300 runs 46 FPS at batch 1 on one Titan X (59 at batch 8).",
    function (g) {
      var base = 384, sc = 2.8;
      var vals = [73.2, 66.4, 74.3, 76.8];
      var cols = [C.red, C.orange, C.teal, C.blue];
      var names = ["Faster R-CNN", "YOLO", "SSD300", "SSD512"];
      var bars = [], vlab = [], i;
      for (i = 0; i < 4; i++) {
        bars.push(S("rect", { x: 130 + i * 200, y: base, width: 110, height: 0, fill: cols[i], opacity: 0.9 }, g));
        vlab.push(TX(g, 185 + i * 200, base - 10, String(vals[i]), { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700, opacity: 0 }));
        TX(g, 185 + i * 200, base + 22, names[i], { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      }
      S("line", { x1: 90, y1: base, x2: 930, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var cnt = makeCounters(g, [{ x: 220, c: C.teal, label: "SSD300 FPS" }, { x: 500, c: C.teal, label: "SSD300 mAP" }, { x: 780, c: C.blue, label: "x Faster R-CNN speed" }]);
      cnt.set(["46", "74.3", "6.6x"]);
      return {
        update: function (t) {
          for (i = 0; i < 4; i++) {
            var h = vals[i] * sc * ease(t);
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vlab[i].setAttribute("y", base - h - 8);
            vlab[i].setAttribute("opacity", clamp(t * 2 - 0.8, 0, 1));
          }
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
    TX(svg, 40, 54, "SSD: one pass, thousands of boxes", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Liu et al. · ECCV 2016 · default boxes on six feature maps, detected in a single forward pass",
      { "font-size": 16, fill: C.sub });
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