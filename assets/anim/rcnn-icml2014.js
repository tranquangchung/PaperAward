/* rcnn-icml2014 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/dcca-icml2013.js.
 * Usage: <script src="assets/anim/rcnn-icml2014.js"></script>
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

  /* ---------- palette ---------- */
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* n x n grid of cells; hl = {r, c} highlighted cell; a = fade array */
  function gridG(g, x, y, cell, n, fill, hl, hlc, a) {
    var r, c, at = {};
    for (r = 0; r < n; r++) for (c = 0; c < n; c++) {
      var f = fill;
      if (hl && hl[0] === r && hl[1] === c) f = hlc || C.blue;
      at = { x: x + c * cell, y: y + r * cell, width: cell, height: cell, fill: f, stroke: C.line, "stroke-width": 1, opacity: 0 };
      var el = S("rect", at, g);
      if (a) a.push(el);
    }
  }

  /* ============ scene 1 - the problem: context vs capacity ============ */
  step("Step 1 - Scene labeling must name every pixel, and the right label often depends on the surroundings: a tall region between walls is a building, gray above the horizon is sky. A CNN sees context only through its input patch. Table 2 of the paper lists how to buy more context - bigger filters, more planes, bigger patches - but each multiplies parameters, memory and overfitting risk. The alternative, a CRF on top of per-pixel scores, cost Farabet et al. 60.5 s per image (Table 3).",
    "bigger context usually means a bigger, hungrier model",
    function (g) {
      var a = [], arrow = arrowFn(a), i;
      a.push(S("rect", { x: 60, y: 108, width: 400, height: 252, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 80, 136, "the pixel needs context", { "font-size": 13.5, "font-weight": 800, fill: C.blue, opacity: 0 }));
      gridG(g, 100, 156, 15, 10, "#1a222c", [4, 5], C.blue, a);
      a.push(S("rect", { x: 100, y: 156, width: 150, height: 150, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(TX(g, 268, 180, "a 23 x 23 patch around", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 268, 200, "the blue pixel: too small to", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 268, 220, "tell building from road", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 268, 252, "patch = 23 x 23 pixels", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 80, 336, "context is what separates sky from", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 80, 354, "building, road from sidewalk", { "font-size": 14, fill: C.sub, opacity: 0 }));

      a.push(S("rect", { x: 500, y: 108, width: 400, height: 252, rx: 10, fill: "rgba(244,88,122,0.04)", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 520, 136, "how to buy context (and its price)", { "font-size": 13.5, "font-weight": 800, fill: C.red, opacity: 0 }));
      var rows = [
        ["bigger filters", "more parameters"],
        ["more feature planes", "more parameters"],
        ["bigger input patch", "more parameters + memory"],
        ["CRF on top", "60.5 s / image (Table 3)"]
      ];
      for (i = 0; i < rows.length; i++) {
        a.push(TX(g, 520, 170 + i * 30, rows[i][0], { "font-size": 15, fill: C.ink, opacity: 0 }));
        a.push(TX(g, 700, 170 + i * 30, rows[i][1], { "font-size": 14, fill: C.sub, opacity: 0 }));
      }
      a.push(TX(g, 520, 306, "larger models generalize worse on", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 520, 324, "small datasets (715 / 2688 images)", { "font-size": 14, fill: C.sub, opacity: 0 }));

      arrow(462, 234, 498, 234, C.dim, g);
      a.push(TX(g, 480, 396, "How can context grow without the model growing?", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 2 - the plain CNN: one patch, one score ============ */
  step("Step 2 - A plain CNN f(·; (W, b)) scores one pixel from its patch: hidden layers convolve, max-pool and apply tanh - Hm = tanh(pool(Wm Hm-1 + bm)) (Eq. 3) - and the last layer maps the final map to one score per class (Eq. 2). Weight sharing is the whole point: the same (W, b) slide over every position of every image. But one forward pass yields the label of the CENTER pixel only, and pooling shrinks the output below the input size (Eq. 1).",
    "plain CNN: patch in, N class scores out — center pixel only",
    function (g) {
      var a = [], arrow = arrowFn(a), i;
      /* input patch */
      gridG(g, 80, 190, 14, 6, "#1a222c", [2, 3], C.blue, a);
      a.push(TX(g, 80, 300, "patch I(i,j,k)", { "font-size": 14, fill: C.sub, opacity: 0 }));
      arrow(180, 232, 216, 232, C.sub, g);
      /* stage boxes */
      var boxes = [
        [220, "conv 4 x 4", "x 5 layers", C.red],
        [392, "pool 2 x 2", "shrink map", C.orange],
        [564, "conv 2 x 2", "x 2 layers", C.red],
        [736, "final layer", "W_M (Eq. 2)", C.teal]
      ];
      for (i = 0; i < boxes.length; i++) {
        a.push(S("rect", { x: boxes[i][0], y: 196, width: 130, height: 72, rx: 8, fill: "rgba(255,255,255,0.02)", stroke: boxes[i][3], "stroke-width": 1.4, opacity: 0 }, g));
        a.push(TX(g, boxes[i][0] + 65, 226, boxes[i][1], { "font-size": 15, "font-weight": 700, fill: boxes[i][3], "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, boxes[i][0] + 65, 248, boxes[i][2], { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        if (i < 3) arrow(boxes[i][0] + 132, 232, boxes[i + 1][0] - 4, 232, C.sub, g);
      }
      /* shrinking plane glyphs above boxes */
      var ws = [56, 40, 28, 14];
      for (i = 0; i < 4; i++) {
        a.push(S("rect", { x: boxes[i][0] + 65 - ws[i] / 2, y: 150, width: ws[i], height: ws[i], fill: i === 3 ? C.teal : "#2a3644", stroke: C.line, opacity: 0 }, g));
      }
      a.push(TX(g, 800, 160, "1 x 1 score", { "font-size": 13, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 800, 178, "plane per class", { "font-size": 13, fill: C.teal, opacity: 0 }));
      /* notes */
      a.push(TX(g, 80, 330, "Hm = tanh(pool(Wm Hm-1 + bm))   (Eq. 3)", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 80, 358, "same (W, b) at every position of every image — that is weight sharing", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 80, 386, "sz(m) = (s(m-1) - k) / d + 1   (Eq. 1): pooling shrinks the label plane", { "font-size": 15, fill: C.sub, opacity: 0 }));
      var fade = makeFader(a);
      return { update: fade };
    });
  /* ============ scene 3 - recurrent composition ============ */
  step("Step 3 - The fix: run the SAME f several times and glue the copies together. Instance 1 labels a 23 x 23 patch; instance 2 labels a 67 x 67 patch whose input also carries the zero-padded label planes from instance 1; instance 3 takes 155 x 155 plus two rounds of labels (Figure 2). Training maximizes L(f) + L(f o f) + ... (Eq. 7), backpropagated through time with SGD. One set of weights, P copies - context grows exponentially in patch size while capacity stays fixed.",
    "one shared CNN, applied again and again — labels are the memory",
    function (g) {
      var a = [], arrow = arrowFn(a), i;
      var cols = [
        { x: 160, patch: "23 x 23", tag: "labels: zeros", n: 3 },
        { x: 440, patch: "67 x 67", tag: "+ labels from pass 1", n: 5 },
        { x: 720, patch: "155 x 155", tag: "+ labels from pass 1-2", n: 7 }
      ];
      for (i = 0; i < cols.length; i++) {
        var cx = cols[i].x, cell3 = 12 + i * 4, sz3 = cell3 * 3;
        /* patch stack, growing with the patch */
        gridG(g, cx - sz3 / 2, 146 - sz3 / 2, cell3, 3, "#1a222c", [1, 1], C.blue, a);
        a.push(S("rect", { x: cx - sz3 / 2 - 5, y: 146 - sz3 / 2 - 5, width: sz3 + 10, height: sz3 + 10, fill: "none", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, cx, 196, "patch " + cols[i].patch, { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
        arrow(cx, 208, cx, 230, C.sub, g);
        /* f box */
        a.push(S("rect", { x: cx - 62, y: 232, width: 124, height: 46, rx: 8, fill: "rgba(45,212,167,0.06)", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
        a.push(TX(g, cx, 252, "f( . ; (W, b) )", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, cx, 270, "SAME weights", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        arrow(cx, 280, cx, 302, C.sub, g);
        /* label plane out */
        a.push(S("rect", { x: cx - 21, y: 304, width: 42, height: 42, fill: C.purple, "fill-opacity": 0.55, stroke: C.purple, "stroke-width": 1, opacity: 0 }, g));
        a.push(TX(g, cx, 366, cols[i].tag, { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        /* instance tag */
        a.push(TX(g, cx, 110, "instance " + (i + 1), { "font-size": 13, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      /* feedback arrows between columns */
      arrow(232, 325, 368, 325, C.purple, g);
      arrow(512, 325, 648, 325, C.purple, g);
      a.push(TX(g, 300, 315, "labels", { "font-size": 12.5, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 580, 315, "labels", { "font-size": 12.5, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 398, "train on the joint cost  L(f) + L(f o f) + L(f o f o f)   (Eq. 7, Eq. 9)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 4 - shifted, merged inference ============ */
  step("Step 4 - At test time the network still scores centers. Feed the full padded image, shift the window by the pooling stride between forwards (four shifts here: (0,0), (1,0), (0,1), (1,1)), and merge the four low-resolution score planes by copying their values up (Figure 3). Cost is proportional to the number of pooling layers, not pixels: Table 5 measures 0.20 s/image at 1/8 resolution (78.4%) up to 10.68 s at 1/1 (80.2%).",
    "shift by the stride, merge by copying — no per-pixel full forward",
    function (g) {
      var a = [], arrow = arrowFn(a), i;
      /* input grid */
      gridG(g, 70, 150, 13, 6, "#1a222c", null, null, a);
      a.push(TX(g, 60, 288, "full padded image", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      /* four shifted windows */
      var off = [[0, 0], [1, 0], [0, 1], [1, 1]];
      for (i = 0; i < 4; i++) {
        a.push(S("rect", { x: 190 + off[i][0] * 26, y: 140 + off[i][1] * 26, width: 66, height: 66, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g));
      }
      a.push(TX(g, 190, 260, "4 shifted windows", { "font-size": 13.5, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 190, 278, "(0,0) (1,0) (0,1) (1,1)", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      arrow(290, 190, 340, 190, C.sub, g);
      /* f box */
      a.push(S("rect", { x: 344, y: 164, width: 120, height: 52, rx: 8, fill: "rgba(45,212,167,0.06)", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 404, 186, "f( . ; (W, b) )", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 404, 206, "x 4 shifted forwards", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      arrow(466, 190, 512, 190, C.sub, g);
      /* low-res plane */
      gridG(g, 516, 168, 11, 4, "#1a222c", null, null, a);
      a.push(TX(g, 516, 260, "low-res scores", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      arrow(576, 190, 622, 190, C.sub, g);
      /* merged plane */
      gridG(g, 626, 150, 13, 6, "rgba(192,132,252,0.35)", null, null, a);
      a.push(TX(g, 626, 260, "merged by copying", { "font-size": 13.5, fill: C.purple, opacity: 0 }));
      /* table 5 mini list */
      a.push(S("rect", { x: 60, y: 300, width: 840, height: 96, rx: 10, fill: "rgba(255,255,255,0.02)", stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
      var t5 = [["1/8 res", "0.20 s", "78.4%"], ["1/4 res", "0.70 s", "79.3%"], ["1/2 res", "2.15 s", "79.8%"], ["1/1 res", "10.68 s", "80.2%"]];
      for (i = 0; i < 4; i++) {
        var x5 = 100 + i * 210;
        a.push(TX(g, x5, 330, "Table 5 - " + t5[i][0], { "font-size": 14, fill: C.dim, opacity: 0 }));
        a.push(TX(g, x5, 358, t5[i][1], { "font-size": 20, "font-weight": 800, fill: i === 3 ? C.teal : C.ink, opacity: 0 }));
        a.push(TX(g, x5 + 120, 358, t5[i][2], { "font-size": 20, "font-weight": 800, fill: C.orange, opacity: 0 }));
      }
      var fade = makeFader(a);
      return { update: fade };
    });
  /* ============ scene 5 - SIFT Flow: composition on 33 classes ============ */
  step("Step 5 - SIFT Flow is harder: 256 x 256 images, 33 classes. Two composition passes already lift the small-patch CNN3 from 15.3 to 65.5; three passes reach 77.7 (Table 4), beating the plain big-patch CNN1 (76.5) with far fewer parameters and 2.2 s instead of 30.0 s per image. The gain is not from a bigger model - capacity is constant, context is what moved.",
    "SIFT Flow, 33 classes — composition passes buy context, not capacity",
    function (g) {
      var a = [], i;
      var base = 388, sc = 2.0;
      var bars = [
        { lab: "plain CNN1", val: 76.5, c: C.grey },
        { lab: "rCNN2 (2 passes)", val: 76.2, c: C.orange },
        { lab: "rCNN3 (2 passes)", val: 65.5, c: C.red },
        { lab: "rCNN3 (3 passes)", val: 77.7, c: C.teal }
      ];
      for (i = 0; i < bars.length; i++) {
        var x = 120 + i * 190, h = bars[i].val * sc;
        a.push(S("rect", { x: x, y: base - h, width: 110, height: h, fill: bars[i].c, "fill-opacity": 0.8, stroke: bars[i].c, "stroke-width": 1, opacity: 0 }, g));
        a.push(TX(g, x + 55, base - h - 10, bars[i].val.toFixed(1), { "font-size": 18, "font-weight": 800, fill: bars[i].c, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, x + 55, base + 24, bars[i].lab, { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(S("line", { x1: 100, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 490, 140, "pixel accuracy on SIFT Flow (Table 4)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 490, 170, "2688 images, 256 x 256, 33 classes", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 6 - Stanford headline ============ */
  step("Step 6 - On Stanford Background (715 images, 8 classes), CNN3 with one pass collapses to 15.3% - its patches simply cannot see enough. Two passes: 76.2%; three: 80.2% at 10.7 s/image (Table 3, Table 5) - level with the plain 79.4 CNN1 but 6x faster than Farabet's CRF-augmented 81.4 at 60.5 s. The same weights, applied deeper, out-label a bigger model.",
    "headline: 15.3% -> 80.2% from composition alone",
    function (g) {
      var a = [], i;
      var base = 388, sc = 2.0;
      var bars = [
        { lab: "CNN3 (1 pass)", val: 15.3, c: C.red },
        { lab: "rCNN3 (2)", val: 76.2, c: C.orange },
        { lab: "rCNN3 (3)", val: 80.2, c: C.teal },
        { lab: "plain CNN1", val: 79.4, c: C.grey },
        { lab: "Farabet + CRF", val: 81.4, c: C.blue }
      ];
      for (i = 0; i < bars.length; i++) {
        var x = 90 + i * 165, h = bars[i].val * sc;
        a.push(S("rect", { x: x, y: base - h, width: 100, height: h, fill: bars[i].c, "fill-opacity": 0.8, stroke: bars[i].c, "stroke-width": 1, opacity: 0 }, g));
        a.push(TX(g, x + 50, base - h - 10, bars[i].val.toFixed(1), { "font-size": 17, "font-weight": 800, fill: bars[i].c, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, x + 50, base + 24, bars[i].lab, { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(S("line", { x1: 70, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 485, 130, "Stanford Background, pixel accuracy (Table 3)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 485, 158, "same (W, b) in every pass - only depth changes", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Recurrent CNNs for Scene Labeling", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Pedro O. Pinheiro, Ronan Collobert · ICML 2014", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();