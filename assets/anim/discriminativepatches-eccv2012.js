/* Unsupervised Discovery of Mid-Level Discriminative Patches
   Singh, Gupta, Efros - ECCV 2012 - 5 scenes.
   All numbers from the paper (arxiv 1205.3137): Fig 7 AUCs, Table 1, Sec 2 params. */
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
  /* ---- scene 1: the primitive problem ---- */
  step("Pixels are too local, objects too supervised — the middle is empty", "Three levels of visual primitives.",
    function (g, t) {
      heading(g, "Where should a visual primitive live?");
      card(g, 45, 150, 280, 168, C.blue, "Low-level (bottom-up)",
        ["pixels, filter banks, SIFT", "clustered → 'visual words'", "mostly bars & corners:", "'visual letters'"]);
      card(g, 340, 150, 280, 168, C.orange, "High-level (top-down)",
        ["object / part / attribute detectors", "need hand labels per entity", "some categories ('wall')", "are not discriminative at all"]);
      card(g, 635, 150, 280, 168, C.teal, "Mid-level (this paper)",
        ["discriminative patches", "frequent AND distinctive", "parts, objects, fragments", "discovered with ZERO labels"]);
      arrow(g, 330, 234, 336, 234, C.dim);
      arrow(g, 625, 234, 631, 234, C.dim);
      TX(g, 480, 372, "Two requirements for a good patch:", { fill: C.ink, "font-size": 15, "text-anchor": "middle", "font-weight": 600 });
      TX(g, 480, 398, "1) representative — occurs often   ·   2) discriminative — different from the rest of the visual world",
        { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      TX(g, 480, 448, "Visual words (green in Fig 1) fire on a horse's tail; the discovered patches fire on its head.",
        { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      return { update: function (tt) { } };
    });
  /* ---- scene 2: the iterative loop ---- */
  step("Turn every cluster into a detector, re-cluster, swap halves, repeat", "Algorithm 1 in one line per box.",
    function (g, t) {
      heading(g, "Iterative discriminative clustering");
      var boxes = [
        ["Init: over-cluster", ["k-means on HOG, k = S/4", "prune clusters < 3 members", "(removes 66%)"], C.blue],
        ["Train detector", ["linear SVM (C = 0.1)", "positives: cluster", "negatives: ALL of N1", "12 hard-mining rounds"], C.orange],
        ["Re-cluster D2", ["top m = 5 firings", "(score > −1 fires)", "kill if < 2 firings", "clusters move in x,y,scale"], C.teal],
        ["Swap & repeat", ["swap D1 with D2,", "swap N1 with N2;", "converges in 4-5", "iterations"], C.blue]
      ];
      var i, x;
      for (i = 0; i < 4; i++) {
        x = 30 + i * 235;
        card(g, x, 160, 205, 168, boxes[i][2], boxes[i][0], boxes[i][1]);
        if (i < 3) arrow(g, x + 208, 244, x + 231, 244, C.dim);
      }
      arrow(g, 842, 332, 842, 372, C.dim);
      arrow(g, 842, 372, 380, 372, C.dim);
      arrow(g, 380, 372, 380, 336, C.dim);
      TX(g, 610, 396, "cross-validation: never train and re-cluster the same half",
        { fill: C.sub, "font-size": 13.5, "text-anchor": "middle" });
      TX(g, 480, 452, "N = 6,000 random Flickr photos: the 'natural world' every detector must stay silent on.",
        { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      return { update: function (tt) { } };
    });
  /* ---- scene 3: cross-validation is the win ---- */
  step("Each ingredient adds purity; cross-validation adds the most", "Purity AUC over top 1000 clusters (Fig 7).",
    function (g, t) {
      heading(g, "Purity AUC: the ablation ladder");
      var bars = [
        { label: "Visual Words", val: 0.49, color: C.red },
        { label: "HOG KMeans", val: 0.51, color: C.orange },
        { label: "Init Clust", val: 0.55, color: C.blue },
        { label: "No CrossVal", val: 0.58, color: C.blue },
        { label: "Our Approach", val: 0.66, color: C.teal }
      ];
      var ups = [];
      (function () {
        var x0 = 250, W = 560, SCALE = 0.7, y0 = 170, sp = 46, h = 18;
        for (var j = 0; j < bars.length; j++) {
          (function (jj) {
            var y = y0 + jj * sp;
            TX(g, x0 - 14, y + 14, bars[jj].label, { fill: C.sub, "font-size": 14.5, "text-anchor": "end" });
            var b = hbar(g, x0, y, W, h, bars[jj].color, "", "");
            var vt = TX(g, 0, y + 14, "", { fill: bars[jj].color, "font-size": 14.5, "font-weight": "bold" });
            vt.setAttribute("opacity", 0);
            ups.push(function (tt) {
              var f = clamp(tt * 1.6 - jj * 0.06, 0, 1);
              b.set(f * bars[jj].val / SCALE, f > 0.9);
              vt.textContent = bars[jj].val.toFixed(2);
              vt.setAttribute("x", x0 + W * bars[jj].val / SCALE * f + 8);
              vt.setAttribute("opacity", f > 0.9 ? 1 : 0);
            });
          })(j);
        }
      })();
      TX(g, 480, 430, "Coverage stays comparable (0.83 vs 0.82 for visual words) — purity is bought, not traded.",
        { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      TX(g, 480, 456, "Human check: labelers rate the top-30 clusters 73% visually pure.",
        { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      return { update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); } };
    });
  /* ---- scene 4: doublets ---- */
  step("Co-occurrence cleans clusters that secretly hold two concepts", "Doublets: patch pairs with consistent layout.",
    function (g, t) {
      heading(g, "Doublets clean up impure clusters");
      card(g, 60, 160, 250, 150, C.teal, "(a) Clean root",
        ["motorcycle wheel", "high purity, high rank", "used as a 'root'"]);
      card(g, 355, 160, 250, 150, C.red, "(b) Noisy cluster",
        ["learned TWO concepts:", "wheel + unrelated stuff", "low purity, ranks low"]);
      card(g, 650, 160, 250, 150, C.blue, "(c) Cleaned-up",
        ["doublet (a)+(b) fires only", "where the relative spatial", "layout matches the train set"]);
      arrow(g, 315, 235, 350, 235, C.dim);
      TX(g, 332, 222, "+", { fill: C.ink, "font-size": 20, "font-weight": 700, "text-anchor": "middle" });
      arrow(g, 610, 235, 645, 235, C.dim);
      TX(g, 480, 360, "For every root patch, record where other patches fire relative to it;",
        { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      TX(g, 480, 384, "pairs with a consistent configuration on the unlabeled validation set become doublets.",
        { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      TX(g, 480, 434, "Top 250 doublets added as extra visual words: 0.65 → 0.66 AP.",
        { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      return { update: function (tt) { } };
    });
  /* ---- scene 5: headline result ---- */
  step("Per-category discovery beats every 2012 method on MIT Indoor-67", "Table 1: average classification accuracy (%).",
    function (g, t) {
      heading(g, "MIT Indoor-67: discovered patches win");
      var bars = [
        { label: "Scene DPM", val: 30.4, color: C.orange },
        { label: "Object Bank", val: 37.6, color: C.orange },
        { label: "Ours (patches only)", val: 38.1, color: C.blue },
        { label: "Ours + SP", val: 46.4, color: C.blue },
        { label: "Ours + GIST + SP", val: 47.5, color: C.blue },
        { label: "Ours + GIST + SP + DPM", val: 49.4, color: C.teal }
      ];
      var ups = [];
      (function () {
        var x0 = 300, W = 480, SCALE = 55, y0 = 168, sp = 44, h = 17;
        for (var j = 0; j < bars.length; j++) {
          (function (jj) {
            var y = y0 + jj * sp;
            TX(g, x0 - 14, y + 13, bars[jj].label, { fill: C.sub, "font-size": 14, "text-anchor": "end" });
            var b = hbar(g, x0, y, W, h, bars[jj].color, "", "");
            var vt = TX(g, 0, y + 13, "", { fill: bars[jj].color, "font-size": 14, "font-weight": "bold" });
            vt.setAttribute("opacity", 0);
            ups.push(function (tt) {
              var f = clamp(tt * 1.6 - jj * 0.06, 0, 1);
              b.set(f * bars[jj].val / SCALE, f > 0.9);
              vt.textContent = bars[jj].val.toFixed(1);
              vt.setAttribute("x", x0 + W * bars[jj].val / SCALE * f + 8);
              vt.setAttribute("opacity", f > 0.9 ? 1 : 0);
            });
          })(j);
        }
      })();
      TX(g, 480, 452, "49.4% — the best reported on MIT Indoor-67 at the time, from primitives found with no labels.",
        { fill: C.dim, "font-size": 14.5, "text-anchor": "middle" });
      return { update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); } };
    }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Unsupervised Discovery of Mid-Level Discriminative Patches", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Singh, Gupta & Efros, ECCV 2012 — clusters become SVM detectors against a 'natural world' pile; cross-validation turns visual letters into visual words.",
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