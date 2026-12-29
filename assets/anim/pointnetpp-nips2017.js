/* PaperAward animation — PointNet++: Deep Hierarchical Feature Learning on
   Point Sets in a Metric Space, id: pointnetpp-nips2017.
   Engine: vanilla JS + inline SVG, 6 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  /* deterministic scattered point field */
  function field(n, x0, x1, y0, y1, seed) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = Math.sin((i + 1) * seed) * 43758.5453;
      var b = Math.sin((i + 1) * seed * 1.7 + 3.1) * 24634.6345;
      pts.push([x0 + (a - Math.floor(a)) * (x1 - x0), y0 + (b - Math.floor(b)) * (y1 - y0)]);
    }
    return pts;
  }

  /* Scene 1 — one global pool sees no local structure */
  step("Step 1: the starting point. PointNet reads an unordered set with a single elementwise MAX over point encodings. Universal and permutation invariant - but every local pattern is pooled away at one scale.",
    "PointNet's single MAX pools the whole set; receptive fields never adapt to local scale.",
    function (g) {
      TX(g, 40, 128, "One global pool sees no local structure", { "font-size": 24, "font-weight": 800, fill: C.ink });
      var pts = field(42, 90, 400, 180, 400, 12.9898);
      var dots = [];
      for (var i = 0; i < pts.length; i++) {
        dots.push(S("circle", { cx: pts[i][0], cy: pts[i][1], r: 3, fill: C.sub }, g));
      }
      S("circle", { cx: 190, cy: 250, r: 42, fill: "none", stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, g);
      S("circle", { cx: 320, cy: 330, r: 42, fill: "none", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, g);
      TX(g, 150, 190, "local patch A", { "font-size": 13, fill: C.red });
      TX(g, 285, 395, "local patch B", { "font-size": 13, fill: C.teal });
      TX(g, 90, 440, "unordered point set {x_1, ..., x_n}", { "font-size": 13.5, fill: C.dim });
      arrow(g, 420, 290, 540, 290, C.sub);
      S("rect", { x: 545, y: 250, width: 330, height: 84, rx: 10, fill: "#161d26", stroke: C.line }, g);
      TX(g, 565, 284, "PointNet (vanilla)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 565, 312, "f = MAX h(x_i), then gamma", { "font-size": 15, fill: C.sub });
      TX(g, 545, 372, "one scale for the whole cloud:", { "font-size": 14.5, fill: C.dim });
      TX(g, 545, 396, "corner patterns vanish in the max", { "font-size": 14.5, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < dots.length; i++) {
            var dy = Math.sin(t * 6.283 + i * 0.7) * 2.2;
            dots[i].setAttribute("cy", pts[i][1] + dy);
          }
        }
      };
    });

  /* Scene 2 — set abstraction level */
  step("Step 2: one set abstraction level. FPS picks spread-out centroids, a ball query of fixed radius gathers K neighbors around each, and a mini-PointNet in the centroid frame encodes every group.",
    "FPS covers the set; fixed-radius ball query fixes scale; a mini-PointNet encodes each group.",
    function (g) {
      TX(g, 40, 128, "Set abstraction: sample, group, encode", { "font-size": 24, "font-weight": 800, fill: C.ink });
      var pts = field(46, 80, 430, 175, 380, 7.331);
      for (var i = 0; i < pts.length; i++) S("circle", { cx: pts[i][0], cy: pts[i][1], r: 2.6, fill: C.sub }, g);
      var cens = [[140, 210], [250, 190], [360, 230], [200, 300], [330, 320], [420, 350]];
      var circ = S("circle", { cx: 200, cy: 300, r: 0, fill: "none", stroke: C.teal, "stroke-width": 1.8, "stroke-dasharray": "6 5" }, g);
      var inside = [];
      for (var j = 0; j < pts.length; j++) {
        var dx = pts[j][0] - 200, dy = pts[j][1] - 300;
        if (dx * dx + dy * dy < 48 * 48) inside.push(S("circle", { cx: pts[j][0], cy: pts[j][1], r: 3.4, fill: C.teal }, g));
      }
      for (var c = 0; c < cens.length; c++) {
        S("circle", { cx: cens[c][0], cy: cens[c][1], r: 5, fill: C.orange, stroke: C.ink, "stroke-width": 1.4 }, g);
      }
      TX(g, 90, 415, "orange: FPS centroids", { "font-size": 13.5, fill: C.orange });
      TX(g, 260, 415, "teal ring: ball query, K neighbors", { "font-size": 13.5, fill: C.teal });
      var chips = [["1 Sampling (FPS)", 500, 130], ["2 Grouping (ball query)", 650, 152], ["3 PointNet layer", 822, 128]];
      for (var k = 0; k < chips.length; k++) {
        S("rect", { x: chips[k][1], y: 250, width: chips[k][2], height: 52, rx: 8, fill: "#161d26", stroke: C.line }, g);
        TX(g, chips[k][1] + 9, 272, chips[k][0], { "font-size": 12.5, fill: C.ink });
        TX(g, chips[k][1] + 9, 292, k === 2 ? "local frame" : k === 1 ? "fixed radius" : "farthest points", { "font-size": 12, fill: C.dim });
        if (k < 2) arrow(g, chips[k][1] + chips[k][2] + 3, 276, chips[k + 1][1] - 5, 276, C.sub);
      }
      TX(g, 500, 340, "output: N' centroids with C'-dim", { "font-size": 14, fill: C.sub });
      TX(g, 500, 362, "local-region features", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          var r = ease(t) * 48;
          circ.setAttribute("r", r);
          for (var i = 0; i < inside.length; i++) {
            inside[i].setAttribute("fill-opacity", t > 0.35 ? 1 : 0.25);
          }
        }
      };
    });

  /* Scene 3 — hierarchy */
  step("Step 3: stack the levels. Each abstraction subsamples the cloud while abstracting larger regions: N points become N', then N'', so receptive fields grow geometrically up the hierarchy.",
    "Three set abstraction levels subsample N to N' to N'' while abstracting larger regions.",
    function (g) {
      TX(g, 40, 128, "Hierarchy: abstract, subsample, repeat", { "font-size": 24, "font-weight": 800, fill: C.ink });
      var levels = [
        { x: 70, n: 90, w: 250, lab: "N points" },
        { x: 390, n: 34, w: 180, lab: "N' points" },
        { x: 650, n: 12, w: 120, lab: "N'' points" }
      ];
      var all = [];
      for (var L = 0; L < levels.length; L++) {
        var lv = levels[L];
        var pts = field(lv.n, lv.x, lv.x + lv.w, 200, 360, 3.7 + L * 2.1);
        for (var i = 0; i < pts.length; i++) {
          var d = S("circle", { cx: pts[i][0], cy: pts[i][1], r: 2.2 + L * 1.1, fill: L === 0 ? C.sub : L === 1 ? C.blue : C.teal }, g);
          all.push({ el: d, i: i, L: L, n: lv.n });
        }
        TX(g, lv.x, 400, lv.lab, { "font-size": 14.5, fill: C.dim });
      }
      arrow(g, 330, 280, 380, 280, C.sub);
      arrow(g, 580, 280, 640, 280, C.sub);
      TX(g, 70, 440, "receptive field of one centroid", { "font-size": 13.5, fill: C.dim });
      TX(g, 390, 440, "grows per level", { "font-size": 13.5, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < all.length; i++) {
            var a = all[i];
            var thr = (a.L * 0.3) + 0.7 * (a.i / a.n) * (1 - a.L * 0.15);
            a.el.setAttribute("fill-opacity", ease(t * 1.25 - thr) );
          }
        }
      };
    });

  /* Scene 4 — density adaptivity: MSG, MRG, dropout */
  step("Step 4: uniform density breaks grouping in sparse regions. MSG searches three radii per centroid; MRG concatenates the level summary with raw-point features; random input dropout, theta ~ U[0, 0.95], trains both.",
    "MSG stacks radii; MRG mixes level summaries with raw points; dropout theta ~ U[0, 0.95] trains both.",
    function (g) {
      TX(g, 40, 128, "Density adaptivity: MSG, MRG, random dropout", { "font-size": 24, "font-weight": 800, fill: C.ink });
      S("rect", { x: 60, y: 165, width: 400, height: 250, rx: 10, fill: "none", stroke: C.line }, g);
      TX(g, 75, 190, "MSG: three radii, one centroid", { "font-size": 14.5, "font-weight": 700, fill: C.orange });
      var cens = [220, 290];
      S("circle", { cx: 220, cy: 290, r: 5, fill: C.orange }, g);
      var rings = [];
      var radii = [30, 52, 74];
      for (var i = 0; i < 3; i++) {
        rings.push(S("circle", { cx: 220, cy: 290, r: 0, fill: "none", stroke: [C.teal, C.blue, C.purple][i], "stroke-width": 1.6, "stroke-dasharray": "5 4" }, g));
      }
      TX(g, 244, 268, "r1", { "font-size": 12.5, fill: C.teal });
      TX(g, 260, 251, "r2", { "font-size": 12.5, fill: C.blue });
      TX(g, 276, 234, "r3", { "font-size": 12.5, fill: C.purple });
      var dense = field(26, 100, 200, 230, 380, 5.1);
      var sparse = field(6, 300, 430, 240, 390, 9.4);
      for (var d = 0; d < dense.length; d++) S("circle", { cx: dense[d][0], cy: dense[d][1], r: 2.4, fill: C.sub }, g);
      TX(g, 105, 215, "dense region", { "font-size": 12.5, fill: C.dim });
      for (var s = 0; s < sparse.length; s++) S("circle", { cx: sparse[s][0], cy: sparse[s][1], r: 2.4, fill: C.sub }, g);
      TX(g, 320, 215, "sparse region", { "font-size": 12.5, fill: C.dim });
      TX(g, 75, 440, "fixed radius too small here:", { "font-size": 13.5, fill: C.dim });
      TX(g, 75, 460, "a ball query finds almost no points", { "font-size": 13.5, fill: C.dim });
      /* MRG panel */
      S("rect", { x: 510, y: 165, width: 400, height: 170, rx: 10, fill: "none", stroke: C.line }, g);
      TX(g, 525, 190, "MRG: concat two feature groups", { "font-size": 14.5, "font-weight": 700, fill: C.teal });
      var b1 = S("rect", { x: 530, y: 210, width: 0, height: 30, fill: C.purple }, g);
      var b2 = S("rect", { x: 530, y: 248, width: 0, height: 30, fill: C.blue }, g);
      TX(g, 720, 232, "level summary", { "font-size": 13.5, fill: C.purple });
      TX(g, 720, 270, "raw-point features", { "font-size": 13.5, fill: C.blue });
      TX(g, 530, 312, "concat -> mini-PointNet input", { "font-size": 13.5, fill: C.sub });
      /* dropout strip */
      S("rect", { x: 510, y: 350, width: 400, height: 80, rx: 10, fill: "none", stroke: C.line }, g);
      TX(g, 525, 375, "random input dropout  theta ~ U[0, 0.95]", { "font-size": 13.5, fill: C.dim });
      var dp = field(24, 530, 890, 390, 415, 2.6);
      var dds = [];
      for (var q = 0; q < dp.length; q++) {
        dds.push(S("circle", { cx: dp[q][0], cy: dp[q][1], r: 2.6, fill: q % 3 === 0 ? C.orange : C.sub }, g));
      }
      TX(g, 525, 425, "orange: randomly dropped this iteration", { "font-size": 12.5, fill: C.orange });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) rings[i].setAttribute("r", ease(t * 1.4 - i * 0.22) * radii[i]);
          b1.setAttribute("width", ease(t) * 170);
          b2.setAttribute("width", ease(t * 1.2 - 0.2) * 120);
          for (var q = 0; q < dds.length; q++) {
            var blink = Math.sin(t * 12.566 + q * 1.9);
            dds[q].setAttribute("fill-opacity", q % 3 === 0 ? (blink > 0 ? 1 : 0.15) : 1);
          }
        }
      };
    });

  /* Scene 5 — feature propagation */
  step("Step 5: classification needs every point. Features of the subsampled centroids are interpolated back onto the full cloud with inverse-distance weights, w = 1/d^2 over the k = 3 nearest centroids, plus skip links.",
    "Inverse-distance interpolation plus skip links restores a feature for every original point.",
    function (g) {
      TX(g, 40, 128, "Propagation: interpolate back to every point", { "font-size": 24, "font-weight": 800, fill: C.ink });
      var cens = [[140, 200], [260, 185], [380, 200], [480, 235], [150, 305], [250, 325], [360, 335], [465, 345]];
      var pts = field(26, 110, 520, 185, 380, 4.42);
      var lines = [];
      for (var i = 0; i < pts.length; i++) {
        var order = [];
        for (var c = 0; c < cens.length; c++) {
          var dx = pts[i][0] - cens[c][0], dy = pts[i][1] - cens[c][1];
          order.push([dx * dx + dy * dy, c]);
        }
        order.sort(function (a, b) { return a[0] - b[0]; });
        for (var s2 = 0; s2 < 3; s2++) {
          var cc = order[s2][1];
          lines.push({ el: S("line", { x1: pts[i][0], y1: pts[i][1], x2: cens[cc][0], y2: cens[cc][1], stroke: C.teal, "stroke-width": 1, "stroke-opacity": 0 }, g), i: i });
        }
      }
      for (var j = 0; j < pts.length; j++) S("circle", { cx: pts[j][0], cy: pts[j][1], r: 2.8, fill: C.sub }, g);
      for (var k = 0; k < cens.length; k++) {
        S("circle", { cx: cens[k][0], cy: cens[k][1], r: 6, fill: C.orange, stroke: C.ink, "stroke-width": 1.4 }, g);
      }
      TX(g, 100, 425, "small: original points", { "font-size": 13.5, fill: C.dim });
      TX(g, 290, 425, "large: centroids with features", { "font-size": 13.5, fill: C.orange });
      S("rect", { x: 590, y: 200, width: 320, height: 130, rx: 10, fill: "#161d26", stroke: C.line }, g);
      TX(g, 610, 232, "f(x) = SUM w_i f_i / SUM w_i", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(g, 610, 262, "w_i = 1 / d(x, x_i)^2,   k = 3", { "font-size": 15, fill: C.teal });
      TX(g, 610, 292, "skip links: concat finer-level", { "font-size": 13.5, fill: C.sub });
      TX(g, 610, 312, "features before each FC layer", { "font-size": 13.5, fill: C.sub });
      TX(g, 590, 370, "output: per-point features ->", { "font-size": 14.5, fill: C.sub });
      TX(g, 590, 392, "segmentation or per-point labels", { "font-size": 14.5, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < lines.length; i++) {
            lines[i].el.setAttribute("stroke-opacity", ease(t * 1.3 - (lines[i].i / 26) * 0.6) * 0.4);
          }
        }
      };
    });

  /* Scene 6 — headline results */
  step("Step 6: the result. On ModelNet40, PointNet++ reaches 90.7% with 1024 points, 91.9% with normals, ahead of MVCNN's 90.1% multi-view image pipeline; on MNIST, 0.51% error is a 60.8% relative cut of vanilla PointNet.",
    "90.7% (91.9% with normals) ModelNet40 at 1024 points - ahead of MVCNN's 90.1% image pipeline.",
    function (g) {
      TX(g, 40, 128, "ModelNet40 accuracy, 1024 points", { "font-size": 24, "font-weight": 800, fill: C.ink });
      var rows = [
        { lab: "PointNet (vanilla)", acc: 87.2, col: C.dim },
        { lab: "PointNet", acc: 89.2, col: C.blue },
        { lab: "MVCNN (images)", acc: 90.1, col: C.purple },
        { lab: "PointNet++ (ours)", acc: 90.7, col: C.teal },
        { lab: "PointNet++ + normals", acc: 91.9, col: C.orange }
      ];
      var bars = [];
      var y0 = 175, dh = 34;
      for (var i = 0; i < rows.length; i++) {
        var y = y0 + i * (dh + 16);
        TX(g, 70, y + 22, rows[i].lab, { "font-size": 15, fill: rows[i].col });
        var b = S("rect", { x: 330, y: y, width: 0, height: dh, rx: 5, fill: rows[i].col }, g);
        var v = TX(g, 340, y + 22, "", { "font-size": 15, "font-weight": 700, fill: C.ink });
        bars.push({ b: b, v: v, row: rows[i] });
      }
      TX(g, 330, 452, "scale: accuracy %, bars start at 86.5 for contrast", { "font-size": 12.5, fill: C.dim });
      TX(g, 640, 200, "0.51% MNIST error", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(g, 640, 224, "(NiN: 0.47%, 60.8% rel.", { "font-size": 13.5, fill: C.sub });
      TX(g, 640, 244, "reduction over vanilla)", { "font-size": 13.5, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(t * 1.3 - i * 0.12);
            var w = (bars[i].row.acc - 86.5) * 52 * e;
            bars[i].b.setAttribute("width", w);
            bars[i].v.setAttribute("x", 330 + w + 8);
            bars[i].v.textContent = e > 0.55 ? bars[i].row.acc.toFixed(1) : "";
          }
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "PointNet++: Hierarchical Point Set Features", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Set abstraction + farthest-point sampling + density-adaptive grouping - 91.9% on ModelNet40.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();