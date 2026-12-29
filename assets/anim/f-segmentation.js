/* Segmentation — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-speculative-decoding.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }



  /* ============ scene 1 — per-pixel classification ============ */
  step("One FCN scores every pixel: P(cat) under each column decides that column's label.",
    "argmax picks a class per pixel — one shared 1x1 classifier, no fully connected layers",
    function (g) {
      TX(g, 40, 118, "A cat sits on pixels 0-2. Each column below is ONE pixel of the strip.", { "font-size": 16 });
      var x0 = 150, cw = 46, step = 52;
      var isCat = [true, true, true, false, false, false];
      var pCat = [0.9, 0.7, 0.4, 0.2, 0.6, 0.8];
      var ce = [0.105, 0.357, 0.916, 0.223, 0.916, 1.609];
      var predCat = [true, true, false, false, true, true];
      function cellX(i) { return x0 + i * step; }
      TX(g, 40, 168, "image", { "font-size": 13, "font-weight": 700, fill: C.sub });
      var imgCells = [];
      for (var i = 0; i < 6; i++) {
        var gp = S("g", { opacity: 0 }, g);
        S("rect", { x: cellX(i), y: 144, width: cw, height: 38, rx: 4, fill: isCat[i] ? C.orange : C.blue, stroke: "#141b22", "stroke-width": 2 }, gp);
        TX(gp, cellX(i) + cw / 2, 168, isCat[i] ? "cat" : "bg", { "font-size": 12, "text-anchor": "middle", fill: "#0e1217", "font-weight": 700 });
        imgCells.push(gp);
      }
      TX(g, 40, 216, "P(cat)", { "font-size": 13, "font-weight": 700, fill: C.sub });
      var pRow = S("g", { opacity: 0 }, g);
      for (i = 0; i < 6; i++) TX(pRow, cellX(i) + cw / 2, 216, pCat[i].toFixed(1), { "font-size": 14, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      TX(g, 40, 262, "argmax", { "font-size": 13, "font-weight": 700, fill: C.sub });
      var argCells = [];
      for (i = 0; i < 6; i++) {
        var ga = S("g", { opacity: 0 }, g);
        S("rect", { x: cellX(i), y: 238, width: cw, height: 38, rx: 4, fill: predCat[i] ? C.teal : C.grey, stroke: "#141b22", "stroke-width": 2 }, ga);
        TX(ga, cellX(i) + cw / 2, 262, predCat[i] ? "cat" : "bg", { "font-size": 12, "text-anchor": "middle", fill: predCat[i] ? "#06231b" : C.ink, "font-weight": 700 });
        argCells.push(ga);
      }
      var mark = S("g", { opacity: 0 }, g);
      TX(mark, cellX(2) + cw / 2, 298, "✗ miss", { "font-size": 12, "text-anchor": "middle", fill: C.red, "font-weight": 700 });
      TX(mark, cellX(4) + cw / 2, 298, "✗ extra", { "font-size": 12, "text-anchor": "middle", fill: C.red, "font-weight": 700 });
      TX(g, 40, 334, "CE", { "font-size": 13, "font-weight": 700, fill: C.sub });
      var ceRow = S("g", { opacity: 0 }, g);
      for (i = 0; i < 6; i++) TX(ceRow, cellX(i) + cw / 2, 334, ce[i].toFixed(3), { "font-size": 12.5, "text-anchor": "middle", fill: ce[i] > 1 ? C.orange : C.sub });
      var side = S("g", { opacity: 0 }, g);
      TX(side, 540, 160, "P(cat) comes from a softmax over", { "font-size": 13, fill: C.sub });
      TX(side, 540, 180, "C channels; CE = -log P(true class)", { "font-size": 13, fill: C.sub });
      TX(side, 540, 200, "Every pixel gets its own loss term.", { "font-size": 13, fill: C.sub });
      var note = TX(g, 40, 370, "Mean CE = 0.688. The confident miss costs 1.609 — loss scales with confidence; pixels score independently.", { "font-size": 14, fill: C.ink, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "pixels scored", c: C.blue, x: 260 },
        { label: "argmax errors", c: C.red, x: 500 },
        { label: "mean CE", c: C.orange, x: 740 }
      ]);
      cnt.set(["6", "2", "0.688"]);
      return {
        update: function (t) {
          imgCells.forEach(function (gp, j) {
            gp.setAttribute("opacity", ease(clamp((t * 2 - j * 0.06) * 3, 0, 1)).toFixed(2));
          });
          pRow.setAttribute("opacity", ease(clamp((t - 0.25) * 4, 0, 1)).toFixed(2));
          argCells.forEach(function (ga, j) {
            ga.setAttribute("opacity", ease(clamp((t - 0.4 - j * 0.06) * 4, 0, 1)).toFixed(2));
          });
          mark.setAttribute("opacity", ease(clamp((t - 0.68) * 4, 0, 1)).toFixed(2));
          ceRow.setAttribute("opacity", ease(clamp((t - 0.75) * 4, 0, 1)).toFixed(2));
          side.setAttribute("opacity", ease(clamp((t - 0.55) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.85) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 2 — FCN: down, skip, up ============ */
  step("Pooling shrinks the map to build meaning; upsampling climbs back, and skip connections return the lost detail.",
    "a 1x1 conv at full resolution turns the final features into per-pixel logits",
    function (g) {
      TX(g, 40, 118, "Down to understand, up to localize: the decoder climbs back with encoder detail re-attached.", { "font-size": 16 });
      var ly = [146, 196, 246, 296], bw = 130, bh = 36, xl = 90, xr = 540;
      var enc = ["enc 1 · 64 ch", "enc 2 · 128 ch", "enc 3 · 256 ch", "enc 4 · 512 ch"];
      var dec = ["1x1 conv → logits", "dec 1 · +64 ch", "dec 2 · +128 ch", "dec 3 · +256 ch"];
      var boxes = [];
      for (var i = 0; i < 4; i++) {
        var gl = S("g", { opacity: 0 }, g);
        S("rect", { x: xl, y: ly[i], width: bw, height: bh, rx: 6, fill: "#141b22", stroke: C.blue, "stroke-width": 2 }, gl);
        TX(gl, xl + bw / 2, ly[i] + 23, enc[i], { "font-size": 12.5, "text-anchor": "middle", fill: C.blue, "font-weight": 700 });
        var gr = S("g", { opacity: 0 }, g);
        S("rect", { x: xr, y: ly[i], width: bw, height: bh, rx: 6, fill: "#141b22", stroke: C.teal, "stroke-width": 2 }, gr);
        TX(gr, xr + bw / 2, ly[i] + 23, dec[i], { "font-size": 12.5, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
        boxes.push(gl, gr);
      }
      var vdown = [];
      for (i = 0; i < 3; i++) {
        var d = S("g", { opacity: 0 }, g);
        S("line", { x1: xl + bw / 2, y1: ly[i] + bh, x2: xl + bw / 2, y2: ly[i + 1] - 4, stroke: C.blue, "stroke-width": 2 }, d);
        S("path", { d: "M " + (xl + bw / 2 - 4) + " " + (ly[i + 1] - 8) + " L " + (xl + bw / 2) + " " + (ly[i + 1] - 2) + " L " + (xl + bw / 2 + 4) + " " + (ly[i + 1] - 8) + " Z", fill: C.blue }, d);
        vdown.push(d);
      }
      var vup = [];
      for (i = 1; i < 4; i++) {
        var u = S("g", { opacity: 0 }, g);
        S("line", { x1: xr + bw / 2, y1: ly[i], x2: xr + bw / 2, y2: ly[i - 1] + bh + 4, stroke: C.teal, "stroke-width": 2 }, u);
        S("path", { d: "M " + (xr + bw / 2 - 4) + " " + (ly[i - 1] + bh + 8) + " L " + (xr + bw / 2) + " " + (ly[i - 1] + bh + 2) + " L " + (xr + bw / 2 + 4) + " " + (ly[i - 1] + bh + 8) + " Z", fill: C.teal }, u);
        vup.push(u);
      }
      var skips = [];
      for (i = 1; i < 4; i++) {
        var sk = S("g", { opacity: 0 }, g);
        S("line", { x1: xl + bw + 6, y1: ly[i] + bh / 2, x2: xr - 14, y2: ly[i] + bh / 2, stroke: C.purple, "stroke-width": 2, "stroke-dasharray": "6 5" }, sk);
        S("path", { d: "M " + (xr - 14) + " " + (ly[i] + bh / 2 - 4) + " L " + (xr - 6) + " " + (ly[i] + bh / 2) + " L " + (xr - 14) + " " + (ly[i] + bh / 2 + 4) + " Z", fill: C.purple }, sk);
        skips.push(sk);
      }
      TX(g, 345, 190, "skip concat", { "font-size": 12, "text-anchor": "middle", fill: C.purple });
      var res = S("g", { opacity: 0 }, g);
      S("line", { x1: xr + bw + 4, y1: ly[0] + bh / 2, x2: xr + bw + 26, y2: ly[0] + bh / 2, stroke: C.orange, "stroke-width": 2 }, res);
      S("rect", { x: xr + bw + 30, y: ly[0], width: 150, height: bh, rx: 6, fill: "#141b22", stroke: C.orange, "stroke-width": 2 }, res);
      TX(res, xr + bw + 105, ly[0] + 23, "segmentation map", { "font-size": 12, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
      TX(g, xl, 352, "bottleneck: 1/16 resolution — half the pixels, twice the meaning", { "font-size": 13, fill: C.dim });
      var note = TX(g, 40, 380, "Skips carry the detail pooling destroyed — remove them and every edge blurs.", { "font-size": 14, fill: C.ink, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "input res", c: C.blue, x: 260 },
        { label: "after 4 pools", c: C.purple, x: 500 },
        { label: "final map", c: C.orange, x: 740 }
      ]);
      cnt.set(["H×W", "/16", "H×W"]);
      return {
        update: function (t) {
          boxes.forEach(function (b, j) {
            b.setAttribute("opacity", ease(clamp((t * 2 - Math.floor(j / 2) * 0.12) * 3, 0, 1)).toFixed(2));
          });
          vdown.forEach(function (d, j) {
            d.setAttribute("opacity", ease(clamp((t - 0.3 - j * 0.05) * 4, 0, 1)).toFixed(2));
          });
          vup.forEach(function (u, j) {
            u.setAttribute("opacity", ease(clamp((t - 0.5 - j * 0.05) * 4, 0, 1)).toFixed(2));
          });
          skips.forEach(function (sk, j) {
            sk.setAttribute("opacity", ease(clamp((t - 0.65 - j * 0.05) * 4, 0, 1)).toFixed(2));
          });
          res.setAttribute("opacity", ease(clamp((t - 0.8) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.85) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 3 — instance segmentation ============ */
  step("Two cats in one image. A semantic map paints both the same teal; Mask R-CNN keeps them separate.",
    "detect the boxes, then a tiny FCN head predicts a class-conditional mask inside each RoI",
    function (g) {
      TX(g, 40, 118, "Semantic color would merge both cats into one blob — instance masks keep them apart.", { "font-size": 16 });
      S("rect", { x: 60, y: 150, width: 240, height: 240, rx: 8, fill: "#10161d", stroke: C.line, "stroke-width": 2 }, g);
      var c1 = S("g", { opacity: 0 }, g);
      S("ellipse", { cx: 142, cy: 214, rx: 34, ry: 26, fill: C.grey }, c1);
      S("circle", { cx: 114, cy: 194, r: 14, fill: C.grey }, c1);
      var c2 = S("g", { opacity: 0 }, g);
      S("ellipse", { cx: 248, cy: 324, rx: 34, ry: 26, fill: C.grey }, c2);
      S("circle", { cx: 220, cy: 304, r: 14, fill: C.grey }, c2);
      var m1 = S("g", { opacity: 0 }, g);
      S("ellipse", { cx: 142, cy: 216, rx: 36, ry: 28, fill: C.teal, "fill-opacity": 0.55 }, m1);
      var b1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 96, y: 180, width: 92, height: 82, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4" }, b1);
      TX(b1, 96, 172, "cat 0.93 · mask 1", { "font-size": 12, fill: C.teal, "font-weight": 700 });
      var m2 = S("g", { opacity: 0 }, g);
      S("ellipse", { cx: 248, cy: 326, rx: 36, ry: 28, fill: C.purple, "fill-opacity": 0.55 }, m2);
      var b2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 202, y: 292, width: 92, height: 82, fill: "none", stroke: C.purple, "stroke-width": 2, "stroke-dasharray": "5 4" }, b2);
      TX(b2, 202, 284, "cat 0.88 · mask 2", { "font-size": 12, fill: C.purple, "font-weight": 700 });
      TX(g, 360, 180, "one shared backbone → features", { "font-size": 14, fill: C.ink });
      TX(g, 360, 220, "RPN proposes 2 boxes, class = cat", { "font-size": 14, fill: C.ink });
      TX(g, 360, 260, "RoIAlign crops 7×7×256 per box", { "font-size": 14, fill: C.ink });
      TX(g, 360, 300, "mask head: sigmoid per pixel", { "font-size": 14, fill: C.ink });
      var sep = TX(g, 360, 340, "mask 1 teal, mask 2 purple — never merged", { "font-size": 14, fill: C.teal, opacity: 0 });
      var note = TX(g, 360, 372, "Instance = box + mask inside it; semantic color can't say which cat.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "boxes found", c: C.teal, x: 260 },
        { label: "instance masks", c: C.purple, x: 500 },
        { label: "shared pixels", c: C.red, x: 740 }
      ]);
      cnt.set(["2", "2", "0"]);
      return {
        update: function (t) {
          c1.setAttribute("opacity", ease(clamp(t * 3, 0, 1)).toFixed(2));
          c2.setAttribute("opacity", ease(clamp((t - 0.08) * 3, 0, 1)).toFixed(2));
          m1.setAttribute("opacity", ease(clamp((t - 0.3) * 3, 0, 1)).toFixed(2));
          b1.setAttribute("opacity", ease(clamp((t - 0.45) * 4, 0, 1)).toFixed(2));
          m2.setAttribute("opacity", ease(clamp((t - 0.55) * 3, 0, 1)).toFixed(2));
          b2.setAttribute("opacity", ease(clamp((t - 0.7) * 4, 0, 1)).toFixed(2));
          sep.setAttribute("opacity", ease(clamp((t - 0.8) * 5, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.85) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 4 — panoptic quality ============ */
  step("Panoptic: things get instance masks, stuff gets semantic labels — and one metric scores both.",
    "RQ asks 'did you find them?'; SQ asks 'do the outlines fit?'",
    function (g) {
      TX(g, 40, 118, "Three cats on the street: two found with decent masks, one missed. PQ multiplies both jobs.", { "font-size": 16 });
      S("rect", { x: 60, y: 150, width: 240, height: 240, rx: 8, fill: "#10161d", stroke: C.line, "stroke-width": 2 }, g);
      var f1 = S("g", { opacity: 0 }, g);
      S("ellipse", { cx: 128, cy: 208, rx: 32, ry: 24, fill: C.teal, "fill-opacity": 0.55 }, f1);
      S("rect", { x: 88, y: 176, width: 80, height: 66, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4" }, f1);
      TX(f1, 88, 168, "found · IoU 0.85", { "font-size": 12, fill: C.teal, "font-weight": 700 });
      var f2 = S("g", { opacity: 0 }, g);
      S("ellipse", { cx: 238, cy: 258, rx: 32, ry: 24, fill: C.purple, "fill-opacity": 0.55 }, f2);
      S("rect", { x: 198, y: 226, width: 80, height: 66, fill: "none", stroke: C.purple, "stroke-width": 2, "stroke-dasharray": "5 4" }, f2);
      TX(f2, 198, 218, "found · IoU 0.75", { "font-size": 12, fill: C.purple, "font-weight": 700 });
      var f3 = S("g", { opacity: 0 }, g);
      S("ellipse", { cx: 130, cy: 336, rx: 32, ry: 24, fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4" }, f3);
      TX(f3, 130, 372, "missed — no mask", { "font-size": 12, "text-anchor": "middle", fill: C.red, "font-weight": 700 });
      TX(g, 360, 186, "TP = 2   FN = 1   FP = 0", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(g, 360, 230, "RQ = 2 / (2 + 0.5) = 0.80", { "font-size": 14, fill: C.ink });
      TX(g, 360, 274, "SQ = (0.85 + 0.75) / 2 = 0.80", { "font-size": 14, fill: C.ink });
      var pq = TX(g, 360, 318, "PQ = 0.80 x 0.80 = 0.64", { "font-size": 15, fill: C.orange, "font-weight": 800, opacity: 0 });
      var note = TX(g, 360, 356, "Stuff (sky, road) rides the semantic branch; things ride masks.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "RQ recognition", c: C.teal, x: 260 },
        { label: "SQ localization", c: C.purple, x: 500 },
        { label: "PQ panoptic", c: C.orange, x: 740 }
      ]);
      cnt.set(["0.80", "0.80", "0.64"]);
      return {
        update: function (t) {
          f1.setAttribute("opacity", ease(clamp(t * 3, 0, 1)).toFixed(2));
          f2.setAttribute("opacity", ease(clamp((t - 0.15) * 3, 0, 1)).toFixed(2));
          f3.setAttribute("opacity", ease(clamp((t - 0.35) * 3, 0, 1)).toFixed(2));
          pq.setAttribute("opacity", ease(clamp((t - 0.7) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.85) * 5, 0, 1)).toFixed(2));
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
    TX(svg, 40, 54, "Semantic / instance / panoptic segmentation", { "font-size": 21, fill: C.ink, "font-weight": 700 });
    TX(svg, 40, 84, "Label every pixel — then split cat pixels by which cat they belong to.", { "font-size": 14, fill: C.sub });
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
