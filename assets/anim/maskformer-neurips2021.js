/* Neural Tangent Kernel (NeurIPS 2018) — animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ntk-neurips2018.js"></script>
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
  step("1. Two ways to label the same image",
    "Toy 8x8 scene: per-pixel pays 64 loss terms; mask classification pays 3 regions = 3 loss terms",
    function (g) {
      TX(g, 480, 120, "left: a label written in every cell · right: one label per region", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      var CELL = 22, x0L = 120, y0 = 150, i, j;
      // picture: rows 0-3 sky, rows 4-6 road, car at (rows 5-6, cols 3-4)
      function kind(r, c) {
        if (r >= 5 && r <= 6 && c >= 3 && c <= 4) return "car";
        if (r >= 4) return "road";
        return "sky";
      }
      var col = { sky: "#5aa7f0", road: "#66737f", car: "#f4587a" };
      var cells = [];
      for (i = 0; i < 8; i++) for (j = 0; j < 8; j++) {
        var rc = S("rect", { x: x0L + j * CELL, y: y0 + i * CELL, width: CELL - 2, height: CELL - 2, fill: col[kind(i, j)], opacity: 0 }, g);
        cells.push([rc, i * 8 + j]);
      }
      TX(g, x0L + 4 * CELL, y0 + 8 * CELL + 26, "per-pixel: 64 predictions, 64 losses", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var cntTx = TX(g, x0L + 4 * CELL, y0 - 14, "0 / 64 cells labeled", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      // right: region view
      var x0R = 560;
      S("rect", { x: x0R, y: y0, width: 8 * CELL, height: 4 * CELL, fill: col.sky, opacity: 0, rx: 4 }, g);
      var skyR = g.lastChild || null;
      S("rect", { x: x0R, y: y0 + 4 * CELL, width: 8 * CELL, height: 3 * CELL, fill: col.road, opacity: 0, rx: 4 }, g);
      S("rect", { x: x0R + 3 * CELL, y: y0 + 5 * CELL, width: 2 * CELL, height: 2 * CELL, fill: col.car, opacity: 0, rx: 6 }, g);
      var regions = [];
      for (i = g.childNodes.length - 3; i < g.childNodes.length; i++) regions.push(g.childNodes[i]);
      var chips = [
        TX(g, x0R + 4 * CELL, y0 + 2 * CELL, "sky", { "font-size": 14, fill: "#0e1217", "text-anchor": "middle", opacity: 0 }),
        TX(g, x0R + 1.4 * CELL, y0 + 5.6 * CELL, "road", { "font-size": 14, fill: "#eef3f8", "text-anchor": "middle", opacity: 0 }),
        TX(g, x0R + 4 * CELL, y0 + 6.1 * CELL, "car", { "font-size": 12, fill: "#0e1217", "text-anchor": "middle", opacity: 0 })
      ];
      TX(g, x0R + 4 * CELL, y0 + 8 * CELL + 26, "mask classification: 3 regions, 3 losses", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var cntTxR = TX(g, x0R + 4 * CELL, y0 - 14, "0 / 3 regions labeled", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        var n = Math.floor(clamp(t * 1.6, 0, 1) * 64);
        for (i = 0; i < cells.length; i++) cells[i][0].setAttribute("opacity", cells[i][1] < n ? 0.9 : 0);
        cntTx.textContent = n + " / 64 cells labeled";
        var r = clamp((t - 0.55) / 0.35, 0, 1), nr = Math.floor(r * 3.999);
        for (i = 0; i < 3; i++) {
          regions[i].setAttribute("opacity", i < nr ? 0.9 : 0);
          chips[i].setAttribute("opacity", i < nr ? 1 : 0);
        }
        cntTxR.textContent = Math.min(nr, 3) + " / 3 regions labeled";
      } };
    });

  step("2. The model: DETR with the boxes deleted",
    "Backbone feeds a light pixel decoder and a query decoder; each query becomes one class + one binary mask",
    function (g) {
      function box(x, y, w, h, label, sub, c) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141a21", stroke: c || C.line, "stroke-width": 1.2 }, g);
        TX(g, x + w / 2, y + h / 2 - (sub ? 6 : -5), label, { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
        if (sub) TX(g, x + w / 2, y + h / 2 + 13, sub, { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      }
      function arrow(x1, y1, x2, y2) {
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: C.dim, "stroke-width": 1.4, "marker-end": "url(#mfArrow)" }, g);
      }
      var defs = S("defs", {}, g);
      var mk = S("marker", { id: "mfArrow", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0,0 L10,5 L0,10 z", fill: C.dim }, mk);
      box(60, 250, 110, 56, "Image", null);
      box(220, 250, 130, 56, "Backbone", "ResNet / Swin", C.teal);
      box(420, 170, 150, 56, "Pixel decoder", "light FPN, stride 4", C.blue);
      box(420, 330, 150, 56, "Transf. decoder", "6 layers, 100 queries", C.blue);
      box(640, 170, 120, 56, "E_pixel", "H x W x 256");
      box(640, 300, 120, 50, "softmax", "K+1 classes");
      box(640, 366, 120, 50, "MLP", "E_mask");
      box(810, 280, 120, 66, "N masks", "sigmoid(dot)", C.red);
      arrow(170, 278, 218, 278);
      arrow(350, 262, 418, 205);
      arrow(350, 294, 418, 352);
      arrow(570, 198, 638, 198);
      arrow(570, 348, 638, 328);
      arrow(570, 358, 638, 388);
      arrow(760, 200, 840, 278);
      arrow(760, 390, 830, 348);
      TX(g, 480, 470, "class: linear + softmax per query · mask: mask-embedding dotted with every pixel embedding", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var pulse = S("circle", { cx: 0, cy: 0, r: 4, fill: C.teal }, g);
      return { update: function (t) {
        var s = ease(clamp(t * 1.4, 0, 1));
        var pts = [[170, 278], [285, 278], [390, 230], [495, 198], [600, 198], [720, 240], [820, 290]];
        var seg = s * (pts.length - 1), k = Math.min(Math.floor(seg), pts.length - 2), f = seg - k;
        pulse.setAttribute("cx", lerp(pts[k][0], pts[k + 1][0], f));
        pulse.setAttribute("cy", lerp(pts[k][1], pts[k + 1][1], f));
        pulse.setAttribute("opacity", t < 0.02 ? 0 : (t > 0.97 ? 0 : 1));
      } };
    });

  step("3. One embedding scores the whole image",
    "m[h,w] = sigmoid(E_mask[:,i] T . E_pixel[:,h,w]) — one query vector, dot against all pixels, sigmoid",
    function (g) {
      TX(g, 480, 120, "mask prediction is a similarity map, not a per-pixel classifier head", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      // left: pixel embedding grid 10x6
      var GX = 70, GY = 190, CW = 26, CH = 28, i, j;
      TX(g, GX + 5 * CW, GY - 16, "E_pixel: H x W embeddings", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var grid = [];
      for (i = 0; i < 6; i++) for (j = 0; j < 10; j++) {
        var road = i >= 3;
        var cell = S("rect", { x: GX + j * CW, y: GY + i * CH, width: CW - 4, height: CH - 4, rx: 3, fill: road ? C.blue : "#27313d", opacity: 0.25 }, g);
        grid.push([cell, road ? 1 : 0]);
      }
      // middle: mask embedding vector
      var VX = 390, VY = 190, VH = 6 * CH;
      TX(g, VX + 14, GY - 16, "E_mask[:,i]", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var vec = [];
      for (i = 0; i < 12; i++) vec.push(S("rect", { x: VX, y: VY + i * (VH / 12), width: 28, height: VH / 12 - 3, rx: 2, fill: C.orange, opacity: 0.8 }, g));
      // dot symbol
      TX(g, 470, GY + VH / 2 + 8, "dot", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: GX + 10 * CW + 8, y1: GY + VH / 2, x2: VX - 8, y2: GY + VH / 2, stroke: C.dim, "stroke-width": 1.2, "stroke-dasharray": "4 4" }, g);
      S("line", { x1: VX + 36, y1: GY + VH / 2, x2: 540, y2: GY + VH / 2, stroke: C.dim, "stroke-width": 1.2, "stroke-dasharray": "4 4" }, g);
      // right: sigmoid heatmap -> mask
      var RX = 570, RY = GY;
      TX(g, RX + 5 * CW, GY - 16, "m_i = sigmoid(...)", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      var heat = [];
      for (i = 0; i < 6; i++) for (j = 0; j < 10; j++) {
        var hot = i >= 3;
        heat.push([S("rect", { x: RX + j * CW, y: RY + i * CH, width: CW - 4, height: CH - 4, rx: 3, fill: C.teal, opacity: 0 }, g), hot]);
      }
      var scanTx = TX(g, 480, 470, "sweep: similarity of the mask embedding at each location", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      return { update: function (t) {
        var s = ease(clamp(t * 1.3, 0, 1));
        var n = Math.floor(s * 60);
        for (i = 0; i < 60; i++) {
          var on = i < n;
          grid[i][0].setAttribute("opacity", on ? 0.85 : 0.25);
          heat[i][0].setAttribute("opacity", on ? (heat[i][1] ? 0.9 : 0.12) : 0);
          vec[i % 12].setAttribute("opacity", on ? 0.95 : 0.5);
        }
      } };
    });
  step("4. Bipartite matching: one region, one prediction",
    "Hungarian picks the cheapest one-to-one pairing; unmatched queries just learn the no-object class (weight 0.1)",
    function (g) {
      TX(g, 480, 120, "predictions (left) vs ground-truth regions (right): cost = -p(class) + mask loss", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      var preds = [
        { y: 180, name: "pred 1: road mask", col: C.blue },
        { y: 260, name: "pred 2: car mask", col: C.red },
        { y: 340, name: "pred 3: junk", col: C.dim }
      ];
      var gts = [
        { y: 220, name: "GT: road", col: C.blue },
        { y: 300, name: "GT: car", col: C.red }
      ];
      var i;
      for (i = 0; i < 3; i++) {
        S("rect", { x: 90, y: preds[i].y, width: 220, height: 44, rx: 8, fill: "#141a21", stroke: preds[i].col, "stroke-width": 1.3 }, g);
        TX(g, 200, preds[i].y + 27, preds[i].name, { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      }
      for (i = 0; i < 2; i++) {
        S("rect", { x: 650, y: gts[i].y, width: 200, height: 44, rx: 8, fill: "#141a21", stroke: gts[i].col, "stroke-width": 1.3 }, g);
        TX(g, 750, gts[i].y + 27, gts[i].name, { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      }
      // cost matrix between columns
      var costs = [[0.4, 2.9], [2.6, 0.3], [3.4, 3.1]];
      var cx = 430, cy0 = 185, cwid = 90, chh = 62;
      TX(g, cx + cwid, cy0 - 24, "costs", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var cTx = [];
      for (i = 0; i < 3; i++) for (var j = 0; j < 2; j++) {
        cTx.push([TX(g, cx + j * cwid, cy0 + i * chh + 26, costs[i][j].toFixed(1), { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), i, j]);
      }
      var best = [[0, 0], [1, 1]];
      var lines = [];
      for (i = 0; i < 2; i++) {
        lines.push(S("line", { x1: 314, y1: preds[best[i][0]].y + 22, x2: 646, y2: gts[best[i][1]].y + 22, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      }
      var noObj = TX(g, 200, 420, "pred 3 -> no-object class", { "font-size": 13, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      TX(g, 480, 470, "loss = -log p(matched class) + focal+dice mask loss, summed over matched pairs only", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      return { update: function (t) {
        var s = ease(clamp(t * 1.5, 0, 1));
        for (i = 0; i < lines.length; i++) {
          var on = s > 0.35 + i * 0.25;
          lines[i].setAttribute("opacity", on ? 0.95 : 0);
        }
        for (i = 0; i < cTx.length; i++) {
          var e = cTx[i];
          var chosen = (e[1] === 0 && e[2] === 0) || (e[1] === 1 && e[2] === 1);
          e[0].setAttribute("fill", chosen && s > 0.35 ? C.teal : C.sub);
          e[0].setAttribute("font-weight", chosen && s > 0.35 ? 700 : 400);
        }
        noObj.setAttribute("opacity", s > 0.85 ? 1 : 0);
      } };
    });

  step("5. 100 queries beat 150 classes",
    "ADE20K val mIoU vs number of queries (R50): 100 is the peak; even 20 queries beat the per-pixel baseline",
    function (g) {
      TX(g, 480, 120, "mIoU on ADE20K (150 classes) as the query budget varies — supervision scales with regions, not categories", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      var qs = [20, 50, 100, 150, 300, 1000];
      var miou = [42.9, 43.9, 44.5, 44.2, 43.5, 35.4];
      var x0 = 140, bw = 88, gap = 26, y0 = 400, scale = 15;
      S("line", { x1: 100, y1: y0, x2: 880, y2: y0, stroke: C.line, "stroke-width": 1.2 }, g);
      var bars = [], labs = [];
      for (var i = 0; i < 6; i++) {
        var bx = x0 + i * (bw + gap);
        bars.push(S("rect", { x: bx, y: y0, width: bw, height: 0, rx: 3, fill: i === 2 ? C.teal : C.blue, opacity: 0.9 }, g));
        labs.push([TX(g, bx + bw / 2, y0 + 22, String(qs[i]), { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), i]);
      }
      var valTx = [];
      for (i = 0; i < 6; i++) valTx.push(TX(g, x0 + i * (bw + gap) + bw / 2, y0 - (miou[i] - 30) * scale - 8, miou[i].toFixed(1), { "font-size": 12, fill: i === 2 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 }));
      TX(g, 480, 460, "1000 queries collapse (matching gets unstable); 20 already beats PerPixelBaseline+ (41.9)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var yLabel = TX(g, 480, 155, "", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      return { update: function (t) {
        var s = ease(clamp(t * 1.4, 0, 1));
        for (i = 0; i < 6; i++) {
          var h = (miou[i] - 30) * scale * clamp(s * 6 - i, 0, 1);
          bars[i].setAttribute("y", y0 - h);
          bars[i].setAttribute("height", Math.max(h, 0));
          valTx[i].setAttribute("opacity", clamp(s * 6 - i - 0.6, 0, 1));
        }
        yLabel.textContent = s > 0.9 ? "peak at 100 queries — fewer than the 150 classes" : "";
      } };
    });

  step("6. Headline: one recipe, two SOTAs",
    "55.6 mIoU ADE20K (Swin-L), 52.7 PQ COCO panoptic — and the gap over per-pixel grows with categories",
    function (g) {
      TX(g, 480, 118, "gain over PerPixelBaseline+ mIoU by number of categories (Table 2)", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      var ds = [
        { n: "Cityscapes", k: 19, d: 0.0 },
        { n: "ADE20K", k: 150, d: 2.6 },
        { n: "COCO-Stuff", k: 171, d: 2.9 },
        { n: "ADE20K-Full", k: 847, d: 3.5 }
      ];
      var x0 = 130, bw = 130, gap = 50, y0 = 360, sc = 50;
      S("line", { x1: 90, y1: y0, x2: 890, y2: y0, stroke: C.line, "stroke-width": 1.2 }, g);
      var bars = [], i;
      for (i = 0; i < 4; i++) {
        var bx = x0 + i * (bw + gap);
        bars.push(S("rect", { x: bx, y: y0, width: bw, height: 0, rx: 3, fill: i === 0 ? C.dim : C.teal, opacity: 0.9 }, g));
        TX(g, bx + bw / 2, y0 + 22, ds[i].n, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(g, bx + bw / 2, y0 + 40, ds[i].k + " classes", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      }
      var valTx = [];
      for (i = 0; i < 4; i++) valTx.push(TX(g, x0 + i * (bw + gap) + bw / 2, y0 - ds[i].d * sc - 8, "+" + ds[i].d.toFixed(1), { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      var head = TX(g, 480, 445, "", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      return { update: function (t) {
        var s = ease(clamp(t * 1.3, 0, 1));
        for (i = 0; i < 4; i++) {
          var h = Math.max(ds[i].d * sc * clamp(s * 4 - i, 0, 1), ds[i].d === 0 ? 2 : 0);
          bars[i].setAttribute("y", y0 - h);
          bars[i].setAttribute("height", h);
          valTx[i].setAttribute("opacity", clamp(s * 4 - i - 0.6, 0, 1));
        }
        head.textContent = s > 0.85 ? "55.6 mIoU ADE20K  ·  52.7 PQ COCO panoptic  ·  same model, loss, pipeline" : "";
      } };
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
TX(svg, 40, 54, "Per-Pixel Classification is Not All You Need", { "font-size": 33, fill: C.ink });
    TX(svg, 40, 84, "Cheng, Schwing, Kirillov · NeurIPS 2021 · DETR with the boxes deleted: segmentation as mask classification", { "font-size": 16, fill: C.sub });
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
