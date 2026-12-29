/* Pruning Filters for Efficient ConvNets
 * (Li, Kadav, Durdanovic, Samet, Graf - ICLR 2017).
 * Greedy filter-level pruning: score each conv filter by its l1 norm, delete the
 * weakest ones together with their output feature maps and the matching input
 * kernels of the next layer, then retrain. VGG-16 loses 34.2% of FLOPs with
 * error 6.75 -> 6.60 and a 1.23s -> 0.73s wall-clock speedup; ResNets get cut
 * 24-39% stage-wise with accuracy intact.
 * Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/pruning-filters-iclr2017.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* arrow: line from (x1,y1) to (x2,y2) with a small head at the end */
  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < defs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  function DOT(parent, x, y, r, color, ring) {
    var c = S("circle", { cx: x, cy: y, r: r, fill: color }, parent);
    if (ring) S("circle", { cx: x, cy: y, r: r + 4, fill: "none", stroke: color, "stroke-width": 1.5 }, parent);
    return c;
  }

  /* deterministic PRNG so every render shows the same values */
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the toy layer ============ */
  step("Start from any trained conv layer. Our toy one has 64 filters, each 32 channels x 3x3, scanned over a 56x56 feature map: 57.8M MACs. Every filter is a pruning candidate.",
    "A toy layer: 64 filters, 57.8M MACs - each filter can be deleted.",
    function (g) {
      var els = [], k, r;
      els.push(TX(g, 80, 122, "THE TOY LAYER: 64 FILTERS, 32 CHANNELS, 3x3", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      /* 8x8 grid of 64 filter cells */
      for (r = 0; r < 8; r++) {
        for (k = 0; k < 8; k++) {
          els.push(S("rect", { x: 100 + k * 13, y: 148 + r * 13, width: 11, height: 11, fill: "#1a222c", stroke: C.line }, g));
        }
      }
      els.push(TX(g, 152, 276, "64 output feature maps", { "font-size": 13, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 152, 294, "(all 64 shown as a grid)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      /* right-hand facts */
      els.push(TX(g, 300, 160, "Each filter: 32 input channels x 3 x 3 kernel", { "font-size": 15, fill: C.ink }));
      els.push(TX(g, 300, 184, "scanned across a 56 x 56 feature map", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 300, 220, "64 x 32 x 3 x 3 x 56 x 56 = 57.8M MACs", { "font-size": 16, "font-weight": 700, fill: C.ink, "font-family": "ui-monospace,Menlo,Consolas,monospace" }));
      els.push(TX(g, 300, 250, "Every one of the 64 filters is a candidate to delete.", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 300, 300, "Deleting a filter is not just removing weights:", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 300, 322, "its whole output map dies, and with it the matching", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 300, 344, "input kernels of the next layer (step 3).", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.red, label: "MACs per layer (millions)" },
        { x: 660, c: C.teal, label: "filters in the layer" }
      ]);
      var pulse = DOT(g, 100, 143, 5, C.blue, false);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([(57.8 * e).toFixed(1), String(Math.round(64 * e))]);
          pulse.setAttribute("cx", (100 + 118 * e).toFixed(1));
          pulse.setAttribute("opacity", t > 0.98 ? 0.25 : 1);
        }
      };
    });

  /* ============ scene 2 — l1 scores ============ */
  step("Score every filter by the l1 norm of its kernel: s_j = sum of |K(p,q)|. A small score means the filter barely fires on the data - those filters get deleted first. Red bars below: the 3 weakest.",
    "l1 norm = filter importance; weakest filters are cut first.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "SCORE EVERY FILTER BY l1 NORM", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 80, 166, "s_j = sum of |K(p,q)| over the whole 3x3x32 kernel", { "font-size": 19, "font-weight": 700, fill: C.ink, "font-family": "ui-monospace,Menlo,Consolas,monospace" }));
      els.push(TX(g, 80, 204, "A sample of 10 filters, sorted by score - the 3 weakest (red) are the cut candidates.", { "font-size": 13, fill: C.sub }));
      els.push(S("line", { x1: 100, y1: 360, x2: 896, y2: 360, stroke: C.line }, g));
      var vals = [3.2, 2.6, 2.1, 1.7, 1.4, 1.1, 0.8, 0.5, 0.3, 0.15];
      var bars = [], vls = [], xs = [];
      for (k = 0; k < 10; k++) {
        var x = 110 + k * 80;
        xs.push(x);
        var col = k < 7 ? C.teal : C.red;
        bars.push(S("rect", { x: x, y: 360, width: 56, height: 0, fill: col, opacity: 0.9 }, g));
        vls.push(TX(g, x + 28, 350, "0.0", { "font-size": 14, "font-weight": 700, fill: col, "text-anchor": "middle" }));
        els.push(TX(g, x + 28, 380, "f" + (k + 1), { "font-size": 11, fill: C.dim, "text-anchor": "middle" }));
      }
      /* X marks over the 3 weakest bars, revealed late */
      var xm = S("g", { opacity: 0 }, g);
      for (k = 7; k < 10; k++) {
        var cx = xs[k] + 28;
        S("line", { x1: cx - 12, y1: 282, x2: cx + 12, y2: 306, stroke: C.red, "stroke-width": 2.5 }, xm);
        S("line", { x1: cx - 12, y1: 306, x2: cx + 12, y2: 282, stroke: C.red, "stroke-width": 2.5 }, xm);
      }
      els.push(TX(g, 80, 416, "l1 norm is cheap: no retraining, no labels, just one pass of absolute values.", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 442, "The paper also tests variance, mean-std and more - l1 norm wins on simplicity.", { "font-size": 14, fill: C.sub }));
      return {
        update: function (t) {
          for (var k2 = 0; k2 < 10; k2++) {
            var e = ease(clamp(t * 1.5 - k2 * 0.045, 0, 1));
            var h = vals[k2] * 40 * e;
            bars[k2].setAttribute("height", h.toFixed(1));
            bars[k2].setAttribute("y", (360 - h).toFixed(1));
            vls[k2].textContent = (vals[k2] * e).toFixed(2);
            vls[k2].setAttribute("y", (360 - h - 8).toFixed(1));
          }
          xm.setAttribute("opacity", clamp((t - 0.72) * 5, 0, 1).toFixed(2));
        }
      };
    });
  /* ============ scene 3 — the prune action ============ */
  step("Delete the weak filters and the structure collapses in both layers: the deleted filters' output feature maps disappear, and so do the next-layer kernels that read them. Here half the layer goes - 50% fewer FLOPs.",
    "Pruning is structural: filter + map + downstream kernels all go.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "DELETE THE FILTER, THE MAP, AND THE KERNELS", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 210, 140, "layer i: filters", { "font-size": 13, "font-weight": 700, fill: C.sub, "text-anchor": "middle" }));
      els.push(TX(g, 750, 140, "layer i+1: kernels", { "font-size": 13, "font-weight": 700, fill: C.sub, "text-anchor": "middle" }));
      els.push(S("rect", { x: 110, y: 150, width: 200, height: 130, fill: "none", stroke: C.line, rx: 6 }, g));
      els.push(S("rect", { x: 650, y: 150, width: 200, height: 130, fill: "none", stroke: C.line, rx: 6 }, g));
      var lb = [], rb = [], kill = [1, 3, 5, 7];
      for (k = 0; k < 8; k++) {
        lb.push(S("rect", { x: 125, y: 160 + k * 14, width: 170, height: 10, fill: C.teal, opacity: 0.75, rx: 2 }, g));
        rb.push(S("rect", { x: 665, y: 160 + k * 14, width: 170, height: 10, fill: C.blue, opacity: 0.75, rx: 2 }, g));
      }
      var arrows = [], kills = [];
      for (k = 0; k < 8; k++) {
        var y = 165 + k * 14;
        var a = ARW(g, 316, y, 642, y, C.line);
        arrows.push(a);
      }
      /* X strokes over the 4 doomed rows, revealed mid-step */
      var xs = S("g", { opacity: 0 }, g);
      for (k = 0; k < 4; k++) {
        var yk = 165 + kill[k] * 14;
        S("line", { x1: 130, y1: yk - 7, x2: 290, y2: yk + 7, stroke: C.red, "stroke-width": 2.5 }, xs);
        S("line", { x1: 130, y1: yk + 7, x2: 290, y2: yk - 7, stroke: C.red, "stroke-width": 2.5 }, xs);
        S("line", { x1: 670, y1: yk - 7, x2: 830, y2: yk + 7, stroke: C.red, "stroke-width": 2.5 }, xs);
        S("line", { x1: 670, y1: yk + 7, x2: 830, y2: yk - 7, stroke: C.red, "stroke-width": 2.5 }, xs);
      }
      els.push(S("rect", { x: 448, y: 236, width: 64, height: 20, fill: C.bg, rx: 4 }, g));
      els.push(TX(g, 480, 251, "50%", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" }));
      els.push(TX(g, 480, 316, "Deleting filter j kills its output map AND the layer i+1", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
      els.push(TX(g, 480, 338, "kernels that read it - 50% here, and the cost drops in BOTH layers.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
      els.push(TX(g, 480, 368, "No retraining needed to SEE the cost drop - only to fix accuracy.", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.red, label: "MACs per layer (M)" },
        { x: 660, c: C.teal, label: "FLOPs cut (%)" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.3, 0, 1));
          ctr.set([(57.8 * (1 - 0.5 * e)).toFixed(1), String(Math.round(50 * e))]);
          xs.setAttribute("opacity", clamp((t - 0.35) * 4, 0, 1).toFixed(2));
          for (var k2 = 0; k2 < 8; k2++) {
            var dead = kill.indexOf(k2) >= 0;
            if (dead) {
              lb[k2].setAttribute("opacity", (0.75 * (1 - 0.85 * e)).toFixed(2));
              rb[k2].setAttribute("opacity", (0.75 * (1 - 0.85 * e)).toFixed(2));
              arrows[k2][0].setAttribute("stroke", C.red);
              arrows[k2][1].setAttribute("fill", C.red);
              arrows[k2][0].setAttribute("opacity", 0.9);
              arrows[k2][1].setAttribute("opacity", 0.9);
            } else {
              arrows[k2][0].setAttribute("stroke", C.teal);
              arrows[k2][1].setAttribute("fill", C.teal);
              arrows[k2][0].setAttribute("opacity", (0.35 + 0.6 * e).toFixed(2));
              arrows[k2][1].setAttribute("opacity", (0.35 + 0.6 * e).toFixed(2));
            }
          }
        }
      };
    });

  /* ============ scene 4 — sensitivity ============ */
  step("Not all layers tolerate pruning equally. Plot error vs pruning rate per layer (Fig 6): flat curves are robust, steep curves are sensitive. R56-B therefore skips layers 16, 18, 20, 34, 38, 54 and cuts stage-wise: 60%, 30%, 10%.",
    "Robust layers prune hard; sensitive ones are skipped - stage-wise rates.",
    function (g) {
      var els = [], i;
      els.push(TX(g, 80, 122, "SENSITIVITY: ERROR vs PRUNING RATE PER LAYER", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      /* axes: x 100..397, y 180..360 */
      els.push(S("line", { x1: 100, y1: 360, x2: 400, y2: 360, stroke: C.line }, g));
      els.push(S("line", { x1: 100, y1: 360, x2: 100, y2: 176, stroke: C.line }, g));
      els.push(TX(g, 250, 386, "pruning rate %", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 86, 270, "error rise", { "font-size": 12, fill: C.dim, "text-anchor": "middle", transform: "rotate(-90 86 270)" }));
      var rob = [352, 350, 349, 348, 347, 346, 345, 345, 344, 344, 343, 343];
      var sen = [352, 348, 340, 326, 304, 276, 246, 222, 206, 196, 190, 186];
      function pts(arr, e) {
        var out = [], n = Math.max(2, Math.ceil(arr.length * e));
        for (var j = 0; j < n; j++) out.push((100 + j * 27) + "," + arr[j]);
        return out.join(" ");
      }
      var robL = S("polyline", { fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var senL = S("polyline", { fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
      els.push(TX(g, 300, 320, "robust", { "font-size": 13, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 300, 200, "sensitive", { "font-size": 13, "font-weight": 700, fill: C.red }));
      /* right column */
      var rcol = S("g", { opacity: 0 }, g);
      TX(rcol, 470, 180, "Fig 6: ResNet layers sorted by pruning", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(rcol, 470, 202, "sensitivity - flat = safe, steep = skip.", { "font-size": 13, fill: C.sub });
      TX(rcol, 470, 240, "R56-B skips layers 16, 18, 20, 34, 38, 54", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(rcol, 470, 262, "(the feature-map-size-change points).", { "font-size": 13, fill: C.sub });
      TX(rcol, 470, 300, "Stage-wise rates: p1 = 60%, p2 = 30%, p3 = 10%.", { "font-size": 14, fill: C.sub });
      TX(rcol, 470, 322, "Result: 27.6% FLOPs cut, error 6.96 -> 6.94 (Table 1).", { "font-size": 14, "font-weight": 700, fill: C.teal });
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.4, 0, 1));
          robL.setAttribute("points", pts(rob, e));
          senL.setAttribute("points", pts(sen, e));
          rcol.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1).toFixed(2));
        }
      };
    });
  /* ============ scene 5 — VGG-16 per-layer rates (Table 2) ============ */
  step("The recipe in practice (Table 2): VGG-16 conv1/2 lose 50% of filters, conv3-7 are left alone (sensitive), conv8 loses 50%, conv9-13 lose 75% - 34.2% of all FLOPs in total, and accuracy goes UP slightly.",
    "VGG-16: 50/50/0/50/75% per block - 34.2% of FLOPs gone.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "VGG-16 PER-LAYER PRUNING RATES (Table 2)", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 80, 150, "Share of filters deleted per conv block; retraining after every cut.", { "font-size": 14, fill: C.sub }));
      els.push(S("line", { x1: 100, y1: 340, x2: 896, y2: 340, stroke: C.line }, g));
      var names = ["conv1", "conv2", "conv3-7", "conv8", "conv9-13", "TOTAL"];
      var subs = ["all rates", "all rates", "untouched", "all rates", "all rates", "of FLOPs"];
      var vals = [50, 50, 0, 50, 75, 34];
      var cols = [C.teal, C.teal, C.dim, C.teal, C.teal, C.orange];
      var bars = [], vls = [];
      for (k = 0; k < 6; k++) {
        var x = 120 + k * 130;
        bars.push(S("rect", { x: x, y: 340, width: 90, height: 0, fill: cols[k], opacity: 0.9, rx: 2 }, g));
        vls.push(TX(g, x + 45, 330, "", { "font-size": 16, "font-weight": 700, fill: cols[k], "text-anchor": "middle" }));
        els.push(TX(g, x + 45, 362, names[k], { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
        els.push(TX(g, x + 45, 378, subs[k], { "font-size": 11, fill: C.dim, "text-anchor": "middle" }));
      }
      els.push(TX(g, 80, 416, "The 0% block is the sensitive one; everything else is pruned hard.", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 440, "Result: error 6.75 -> 6.60 with 34.2% of FLOPs removed (Table 1).", { "font-size": 14, fill: C.sub }));
      return {
        update: function (t) {
          for (var k2 = 0; k2 < 6; k2++) {
            var e = ease(clamp(t * 1.5 - k2 * 0.06, 0, 1));
            var h = vals[k2] * 2.0 * e;
            if (vals[k2] === 0) h = e > 0.5 ? 2 : 0;
            bars[k2].setAttribute("height", h.toFixed(1));
            bars[k2].setAttribute("y", (340 - h).toFixed(1));
            vls[k2].textContent = Math.round(vals[k2] * e) + "%";
            vls[k2].setAttribute("y", (340 - h - 10).toFixed(1));
          }
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("The headline (Table 1): VGG-16 cuts 34.2% of FLOPs and its error DROPS to 6.60; R56-B and R34-B cut ~25% and R110-B 38.6% with close-to-original accuracy (R110-B error 6.47 → 6.70). Wall-clock on one image: 1.23s -> 0.73s, a 40.7% speedup.",
    "Up to 38.6% FLOPs cut with close-to-original accuracy - 40.7% faster wall-clock.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "THE HEADLINE - FLOPs CUT, ACCURACY INTACT", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 80, 150, "FLOPs removed vs the baseline of each model; error change below each bar (Table 1).", { "font-size": 14, fill: C.sub }));
      els.push(S("line", { x1: 100, y1: 360, x2: 896, y2: 360, stroke: C.line }, g));
      var names = ["VGG-16-A", "R56-B", "R110-B", "R34-B"];
      var errs = ["err 6.75 -> 6.60", "err 6.96 -> 6.94", "err 6.47 -> 6.70", "err 26.77 -> 27.83"];
      var vals = [34.2, 27.6, 38.6, 24.2];
      var cols = [C.teal, C.teal, C.red, C.red];
      var bars = [], vls = [];
      for (k = 0; k < 4; k++) {
        var x = 140 + k * 190;
        bars.push(S("rect", { x: x, y: 360, width: 120, height: 0, fill: cols[k], opacity: 0.9, rx: 2 }, g));
        vls.push(TX(g, x + 60, 350, "", { "font-size": 22, "font-weight": 800, fill: cols[k], "text-anchor": "middle" }));
        els.push(TX(g, x + 60, 374, names[k], { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
        els.push(TX(g, x + 60, 392, errs[k], { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      }
      els.push(TX(g, 80, 440, "VGG-16 wall-clock on one image: 1.23s -> 0.73s (-40.7%) at the same accuracy (Table 3).", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      return {
        update: function (t) {
          for (var k2 = 0; k2 < 4; k2++) {
            var e = ease(clamp(t * 1.5 - k2 * 0.07, 0, 1));
            var h = vals[k2] * 4.0 * e;
            bars[k2].setAttribute("height", h.toFixed(1));
            bars[k2].setAttribute("y", (360 - h).toFixed(1));
            vls[k2].textContent = (vals[k2] * e).toFixed(1) + "%";
            vls[k2].setAttribute("y", (360 - h - 10).toFixed(1));
          }
        }
      };
    });
  /* ============ engine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" });
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Pruning Filters for Efficient ConvNets", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Li et al. (ICLR 2017): delete weak filters by l1 norm - up to 38.6% FLOPs gone, accuracy intact.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      var api = st.build(g);
      return { st: st, g: g, api: api };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var bPrev = document.createElement("button"); bPrev.textContent = "Prev"; bPrev.style.cssText = btnCss;
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause"; bPlay.style.cssText = btnCss;
    var bNext = document.createElement("button"); bNext.textContent = "Next"; bNext.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;line-height:1.4;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);

    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = { idx: 0, t: 1, playing: false, last: 0, raf: 0 };

    function show(i) {
      for (var k = 0; k < scenes.length; k++) scenes[k].g.style.display = k === i ? "" : "none";
      scenes[i].api.update(1);
      footerTx.textContent = scenes[i].st.footer;
      capTx.textContent = scenes[i].st.caption;
      indTx.textContent = "step " + (i + 1) + " / " + scenes.length;
    }
    function goto(i) {
      state.idx = clamp(i, 0, scenes.length - 1);
      state.t = 1; state.playing = false; bPlay.textContent = "Play";
      if (state.raf) { cancelAnimationFrame(state.raf); state.raf = 0; }
      show(state.idx);
    }
    function tick(ts) {
      state.raf = requestAnimationFrame(tick);
      if (!state.last) state.last = ts;
      var dt = Math.min(64, ts - state.last); state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) {
          if (state.idx < scenes.length - 1) { state.idx++; state.t = 0; show(state.idx); }
          else { state.playing = false; bPlay.textContent = "Replay"; state.t = 1; }
        }
        scenes[state.idx].api.update(clamp(state.t, 0, 1));
      }
    }
    function play() {
      state.playing = true; bPlay.textContent = "Pause";
      if (!state.raf) { state.last = 0; state.raf = requestAnimationFrame(tick); }
    }
    bPrev.addEventListener("click", function () { goto(state.idx - 1); });
    bNext.addEventListener("click", function () { goto(state.idx + 1); });
    bPlay.addEventListener("click", function () {
      if (state.playing) { state.playing = false; bPlay.textContent = "Play"; }
      else { if (state.t >= 1) state.t = 0; if (state.idx === scenes.length - 1 && state.t >= 1) state.idx = 0; play(); show(state.idx); }
    });

    if (qStep >= 1 && qStep <= scenes.length) { state.idx = qStep - 1; state.t = 1; }
    show(state.idx);
    var prm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prm && !(qStep >= 1)) { state.t = 0; play(); scenes[state.idx].api.update(0); }

    el._pwaDestroy = function () {
      if (state.raf) cancelAnimationFrame(state.raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();