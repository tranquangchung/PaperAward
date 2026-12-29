/* spm-cvpr2006 — animated explainer: Spatial Pyramid Matching (Lazebnik, Schmid, Ponce, CVPR 2006).
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/swin-iccv2021.js.
 * Usage: <script src="assets/anim/spm-cvpr2006.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function sub(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* feature dots for the toy images: [type, x(0..1), y(0..1)] — type 0 teal circle, 1 orange square */
  var DOTS = [
    [0, 0.18, 0.15], [0, 0.42, 0.10], [0, 0.66, 0.18], [0, 0.85, 0.12],
    [1, 0.12, 0.55], [1, 0.35, 0.48], [1, 0.58, 0.62], [1, 0.80, 0.50],
    [1, 0.22, 0.85], [1, 0.48, 0.90], [1, 0.72, 0.82], [0, 0.30, 0.30], [0, 0.70, 0.35]
  ];
  function drawDots(g, x, y, w, h, t0, t1, swapTopBottom) {
    var out = [];
    for (var i = 0; i < DOTS.length; i++) {
      var d = DOTS[i];
      var yy = swapTopBottom && d[1] < 0.4 ? 1 - d[1] : d[1];
      var cx = x + d[1] * w, cy = y + yy * h;
      var n;
      if (d[0] === 0) n = S("circle", { cx: cx, cy: cy, r: 4, fill: C.teal }, g);
      else n = S("rect", { x: cx - 3.5, y: cy - 3.5, width: 7, height: 7, fill: C.orange }, g);
      out.push({ n: n, t0: t0 + (t1 - t0) * (i / DOTS.length) });
    }
    return function (t) {
      for (var i = 0; i < out.length; i++) out[i].n.setAttribute("opacity", sub(t, out[i].t0, out[i].t0 + 0.12));
    };
  }

  /* ================= Scene 1 — bag of features forgets space ================= */
  step("Bag-of-features counts visual words but forgets where they were: two images with the same words in different places get the same score.",
    "Lazebnik, Schmid, Ponce — CVPR 2006 · the problem",
    function (g) {
      var W = 230, H = 150;
      TX(g, 40, 128, "forest", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(g, 420, 128, "forest (swapped)", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var f1 = drawDots(g, 40, 145, W, H, 0.0, 0.30, false);
      var f2 = drawDots(g, 420, 145, W, H, 0.15, 0.45, true);
      S("rect", { x: 40, y: 145, width: W, height: H, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      S("rect", { x: 420, y: 145, width: W, height: H, fill: "none", stroke: C.line, "stroke-width": 2 }, g);

      var hist = S("g", {}, g);
      var bars = [];
      for (var side = 0; side < 2; side++) {
        var x0 = side === 0 ? 95 : 475, vals = [7, 6];
        for (var b = 0; b < 2; b++) {
          var bh = vals[b] * 11;
          bars.push(S("rect", { x: x0 + b * 58, y: 430 - bh, width: 34, height: bh, fill: b === 0 ? C.teal : C.orange, rx: 2, opacity: 0 }, hist));
        }
        TX(hist, x0 + 17, 448, "circles", { "font-size": 12.5, "text-anchor": "middle" });
        TX(hist, x0 + 75, 448, "squares", { "font-size": 12.5, "text-anchor": "middle" });
      }
      var eqTx = TX(g, 360, 350, "=", { "font-size": 40, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var wrong = TX(g, 480, 452, "same histogram → both called \u201cforest\u201d ✗", { "font-size": 17, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 480, "", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });

      return {
        update: function (t) {
          f1(t); f2(t);
          var hb = sub(t, 0.5, 0.7);
          for (var i = 0; i < bars.length; i++) bars[i].setAttribute("opacity", hb);
          eqTx.setAttribute("opacity", sub(t, 0.72, 0.82));
          wrong.setAttribute("opacity", sub(t, 0.8, 0.92));
          note.textContent = t > 0.85 ? "A layout model would tell these apart — but layout models were heavy. Can we add space back cheaply?" : "";
        }
      };
    });

  /* ================= Scene 2 — the pyramid ================= */
  step("Subdivide the image into grids at several resolutions: level 0 is the whole image, level 2 is 4×4 cells. Same features, more spatial detail.",
    "The spatial pyramid — levels ℓ = 0, 1, 2",
    function (g) {
      var sz = 175;
      var levels = [
        { x: 70, lab: "level 0 · 1×1", div: 1 },
        { x: 330, lab: "level 1 · 2×2", div: 2 },
        { x: 590, lab: "level 2 · 4×4", div: 4 }
      ];
      var upd = [];
      levels.forEach(function (lv, i) {
        var y = 140;
        TX(g, lv.x + sz / 2, 122, lv.lab, { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        S("rect", { x: lv.x, y: y, width: sz, height: sz, fill: "#141a22", stroke: C.line, "stroke-width": 2 }, g);
        var up = drawDots(g, lv.x, y, sz, sz, 0.05 + i * 0.18, 0.30 + i * 0.18, false);
        upd.push(up);
        var lines = [];
        for (var k = 1; k < lv.div; k++) {
          lines.push(S("line", { x1: lv.x + k * sz / lv.div, y1: y, x2: lv.x + k * sz / lv.div, y2: y + sz, stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
          lines.push(S("line", { x1: lv.x, y1: y + k * sz / lv.div, x2: lv.x + sz, y2: y + k * sz / lv.div, stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
        }
        lv.lines = lines;
        TX(g, lv.x + sz / 2, y + sz + 26, (lv.div * lv.div) + (lv.div === 1 ? " cell" : " cells"), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      });
      var arrow = TX(g, 300, 235, "→", { "font-size": 34, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var arrow2 = TX(g, 560, 235, "→", { "font-size": 34, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var cap = TX(g, 480, 400, "Finer grid = more spatial detail, but each cell holds fewer features to match.", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          upd.forEach(function (f) { f(t); });
          levels.forEach(function (lv, i) {
            var lo = 0.35 + i * 0.14;
            lv.lines.forEach(function (ln) { ln.setAttribute("opacity", sub(t, lo, lo + 0.1)); });
          });
          arrow.setAttribute("opacity", sub(t, 0.32, 0.42));
          arrow2.setAttribute("opacity", sub(t, 0.46, 0.56));
          cap.setAttribute("opacity", sub(t, 0.7, 0.85));
        }
      };
    });

  /* ================= Scene 3 — count features per cell ================= */
  step("For each level, count how many features of each type fall in each cell — a spatial histogram. Everything the method stores about an image.",
    "Per-cell counts → one histogram per level",
    function (g) {
      /* per-cell counts computed from the same DOTS as scenes 1-2 */
      function cellCounts(div) {
        var n = div * div, cells = [];
        for (var i = 0; i < n; i++) cells.push([0, 0]);
        DOTS.forEach(function (d) {
          var c = Math.floor(d[1] * div) * div + Math.floor(d[2] * div);
          cells[c][d[0]] += 1;
        });
        return cells;
      }
      var levels = [
        { lab: "level 0 · whole image", div: 1, note: "1 cell — just the bag of features" },
        { lab: "level 1 · 2×2", div: 2, note: "4 cells × 2 channels" },
        { lab: "level 2 · 4×4", div: 4, note: "16 cells × 2 channels" }
      ];
      var xs = [80, 350, 640];
      levels.forEach(function (lv, i) {
        TX(g, xs[i] + 90, 125, lv.lab, { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        var cells = cellCounts(lv.div), n = cells.length;
        var bw = n > 4 ? 6 : 24, gap = n > 4 ? 7 : 14;
        var cw = bw * 2 + 2;
        var total = n * cw + (n - 1) * gap;
        var x0 = xs[i] + 90 - total / 2;
        lv.bars = [];
        cells.forEach(function (c, j) {
          [0, 1].forEach(function (ch) {
            var yb = ch === 0 ? 240 : 330, h = c[ch] * 16;
            var r = S("rect", { x: x0 + j * (cw + gap) + ch * (bw + 2), y: yb - h, width: bw, height: Math.max(h, 0.5), fill: ch === 0 ? C.teal : C.orange, rx: 1.5, opacity: 0 }, g);
            if (ch === 0) S("line", { x1: x0 + j * (cw + gap) - 1, y1: yb + 1, x2: x0 + j * (cw + gap) + cw + 1, y2: yb + 1, stroke: C.line, "stroke-width": 1 }, g);
            else S("line", { x1: x0 + j * (cw + gap) - 1, y1: yb + 1, x2: x0 + j * (cw + gap) + cw + 1, y2: yb + 1, stroke: C.line, "stroke-width": 1 }, g);
            lv.bars.push(r);
          });
        });
        TX(g, xs[i] + 90, 360, lv.note, { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      });
      /* shared legend for the two feature types */
      S("rect", { x: 356, y: 96, width: 13, height: 13, fill: C.teal, rx: 2 }, g);
      TX(g, 376, 107, "teal features", { "font-size": 13, fill: C.sub });
      S("rect", { x: 486, y: 96, width: 13, height: 13, fill: C.orange, rx: 2 }, g);
      TX(g, 506, 107, "orange features", { "font-size": 13, fill: C.sub });
      var cap = TX(g, 480, 408, "Level 0 histogram = the classic bag of features. Finer levels add \u201cwhere\u201d.", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          levels.forEach(function (lv, i) {
            var lo = 0.05 + i * 0.22;
            lv.bars.forEach(function (r, j) { r.setAttribute("opacity", sub(t, lo + j * 0.004, lo + 0.1 + j * 0.004)); });
          });
          cap.setAttribute("opacity", sub(t, 0.8, 0.92));
        }
      };
    });
  /* ================= Scene 4 — intersect and weight ================= */
  step("Intersect the histograms at every level. New matches found at level ℓ get weight 2^−(L−ℓ): coarse agreement counts most.",
    "Pyramid match kernel, eq. (2)–(3) · L = 2",
    function (g) {
      var xs = [110, 330, 550], hs = [12, 10, 6];
      var labs = ["level 0 (whole image)", "level 1 (2×2)", "level 2 (4×4)"];
      var base = 320;
      var bars = [], i;
      for (i = 0; i < 3; i++) {
        TX(g, xs[i], 128, labs[i], { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        var h = hs[i] * 13;
        bars.push(S("rect", { x: xs[i] - 27, y: base - h, width: 54, height: h, fill: [C.red, C.orange, C.teal][i], rx: 3, opacity: 0 }, g));
        TX(g, xs[i], base + 24, "I" + String(i === 0 ? "\u2070" : i === 1 ? "\u00b9" : "\u00b2") + " = " + hs[i], { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      }
      var diffs = [
        { x: 220, txt: "12 − 10 = 2 new", w: "× 1/4" },
        { x: 440, txt: "10 − 6 = 4 new", w: "× 1/2" },
        { x: 660, txt: "6 matches", w: "× 1" }
      ];
      var dEls = diffs.map(function (d) {
        var t1 = TX(g, d.x, 372, d.txt, { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        var t2 = TX(g, d.x, 392, d.w, { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
        return [t1, t2];
      });
      var eqTx = TX(g, 800, 175, "K = I\u00b2 + \u00bc(I\u2070\u2212I\u00b9) + \u00bd(I\u00b9\u2212I\u00b2)", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var kTx = TX(g, 800, 215, "= 6 + 0.5 + 2 = 8.5", { "font-size": 22, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 452, "Same features, same counts — the weights only encode \u201chere they match in a big cell\u201d vs \u201cin a tiny cell\u201d.", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) bars[i].setAttribute("opacity", sub(t, 0.05 + i * 0.1, 0.18 + i * 0.1));
          dEls.forEach(function (pair, i) {
            var lo = 0.4 + i * 0.1;
            pair[0].setAttribute("opacity", sub(t, lo, lo + 0.08));
            pair[1].setAttribute("opacity", sub(t, lo + 0.05, lo + 0.13));
          });
          eqTx.setAttribute("opacity", sub(t, 0.72, 0.82));
          kTx.setAttribute("opacity", sub(t, 0.82, 0.92));
          note.setAttribute("opacity", sub(t, 0.88, 0.97));
        }
      };
    });

  /* ================= Scene 5 — one long vector ================= */
  step("Because c·min(a,b) = min(ca,cb), all weighted per-cell histograms concatenate into ONE vector: the kernel is a single histogram intersection.",
    "Implementation: M·(4^(L+1)−1)/3 dimensions · M = 400, L = 3 → 34,000",
    function (g) {
      TX(g, 40, 118, "channels × levels, weighted histograms side by side", { "font-size": 16, fill: C.sub });
      var strip = S("g", {}, g), cells = [];
      var cols = [C.teal, C.orange, C.blue, C.purple, C.red];
      for (var i = 0; i < 120; i++) {
        var h = 14 + ((i * 37) % 53);
        cells.push(S("rect", { x: 40 + i * 7.3, y: 200 - h, width: 5.6, height: h, fill: cols[i % 5], rx: 1, opacity: 0 }, strip));
      }
      S("rect", { x: 40, y: 202, width: 880, height: 3, fill: C.line }, strip);
      var dimTx = TX(g, 480, 240, "M = 400 channels × (1 + 4 + 16 + 64) levels-weighted blocks = 34,000 entries", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var svm = S("g", { opacity: 0 }, g);
      S("rect", { x: 330, y: 275, width: 300, height: 52, rx: 10, fill: "#16202b", stroke: C.blue, "stroke-width": 2 }, svm);
      TX(svm, 480, 307, "SVM (one-vs-all)", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 480, y1: 327, x2: 480, y2: 352, stroke: C.dim, "stroke-width": 2 }, svm);
      var out = TX(svm, 480, 382, "72.2% on 15 scene categories (Table 1)", { "font-size": 18, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var note = TX(g, 480, 440, "Fast because it is plain histogram arithmetic — no matching search, no layout graph.", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          cells.forEach(function (c, i) { c.setAttribute("opacity", sub(t, i * 0.004, i * 0.004 + 0.06)); });
          dimTx.setAttribute("opacity", sub(t, 0.55, 0.68));
          svm.setAttribute("opacity", sub(t, 0.65, 0.78));
          out.setAttribute("opacity", sub(t, 0.8, 0.9));
          note.setAttribute("opacity", sub(t, 0.85, 0.95));
        }
      };
    });

  /* ================= Scene 6 — headline results ================= */
  step("The pyramid lifts every dataset: +8.9 points on scenes, +23.4 on Caltech-101 — and turns weak features into a competitive method.",
    "Tables 1–2 · Lazebnik, Schmid, Ponce, CVPR 2006 · CVPR 2016 Longuet-Higgins Prize",
    function (g) {
      var groups = [
        { lab: "Scene categories\n(15 classes)", a: 72.2, b: 81.1, gain: "+8.9", note: "M=200, L=2" },
        { lab: "Caltech-101", a: 41.2, b: 64.6, gain: "+23.4", note: "M=200, L=2" },
        { lab: "Caltech, weak feats", a: 15.5, b: 54.0, gain: "+38.5", note: "L=3 pyramid" }
      ];
      var base = 420, maxH = 260, gx = [160, 480, 800];
      var bars = [], labs = [];
      groups.forEach(function (gr, i) {
        var ha = gr.a / 100 * maxH, hb = gr.b / 100 * maxH;
        bars.push(S("rect", { x: gx[i] - 78, y: base, width: 64, height: 0.5, fill: C.grey, rx: 3 }, g));
        bars.push(S("rect", { x: gx[i] + 14, y: base, width: 64, height: 0.5, fill: C.teal, rx: 3 }, g));
        labs.push({ el: TX(g, gx[i] - 46, base - 10, "", { "font-size": 17, "font-weight": 700, fill: C.sub, "text-anchor": "middle" }), v: gr.a, x: gx[i] - 46 });
        labs.push({ el: TX(g, gx[i] + 46, base - 10, "", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle" }), v: gr.b, x: gx[i] + 46 });
        var parts = gr.lab.split("\n");
        TX(g, gx[i], base + 28, parts[0], { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        if (parts[1]) TX(g, gx[i], base + 48, parts[1], { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        gr.gainEl = TX(g, gx[i], base - hb - 36, gr.gain + "  (" + gr.note + ")", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      });
      S("rect", { x: 40, y: 120, width: 13, height: 13, rx: 3, fill: C.grey }, g);
      TX(g, 60, 131, "single-level (bag of features)", { "font-size": 15, fill: C.sub });
      S("rect", { x: 300, y: 120, width: 13, height: 13, rx: 3, fill: C.teal }, g);
      TX(g, 320, 131, "spatial pyramid", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 6; i += 2) {
            var ha = groups[i / 2].a / 100 * maxH * e, hb = groups[i / 2].b / 100 * maxH * e;
            bars[i].setAttribute("y", base - ha); bars[i].setAttribute("height", Math.max(ha, 0.5));
            bars[i + 1].setAttribute("y", base - hb); bars[i + 1].setAttribute("height", Math.max(hb, 0.5));
            labs[i].el.textContent = (groups[i / 2].a * e).toFixed(1) + "%";
            labs[i].el.setAttribute("y", base - ha - 10);
            labs[i + 1].el.textContent = (groups[i / 2].b * e).toFixed(1) + "%";
            labs[i + 1].el.setAttribute("y", base - hb - 10);
            groups[i / 2].gainEl.setAttribute("opacity", sub(t, 0.85, 1));
          }
        }
      };
    });

  /* ================= engine ================= */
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
    TX(svg, 40, 54, "Beyond Bags of Features", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Spatial Pyramid Matching \u2014 put \u201cwhere\u201d back into the visual vocabulary with one histogram intersection.", { "font-size": 17, fill: C.sub });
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
