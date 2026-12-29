/* CAM (CVPR 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/cam-cvpr2016.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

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
  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, str, color, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
  }

  /* ---------- scene 1: swap the head ---------- */
  step("Every ImageNet classifier ends the same way: last convolution, flatten, fully-connected layers, softmax. CAM keeps the convolution but throws away the flatten-and-FC stack: a 3x3 conv, then global average pooling (one average per channel), then a single linear layer. Classification costs only a 1-2% drop, and the network gains a second output for free.",
    "One head swap: GAP replaces flatten + fully-connected",
    function (g) {
      /* traditional head */
      var gt = S("g", { opacity: 0 }, g);
      panel(gt, 40, 116, 880, 108, "Traditional head", C.dim);
      box(gt, 70, 152, 150, 44, "conv features", C.dim, 13);
      arrow(gt, 224, 174, 258, 174, C.dim);
      box(gt, 262, 152, 120, 44, "flatten", C.dim, 13);
      arrow(gt, 386, 174, 420, 174, C.dim);
      box(gt, 424, 152, 150, 44, "FC 4096", C.dim, 13);
      arrow(gt, 578, 174, 612, 174, C.dim);
      box(gt, 616, 152, 150, 44, "FC 1000", C.dim, 13);
      arrow(gt, 770, 174, 804, 174, C.dim);
      box(gt, 808, 152, 92, 44, "softmax", C.dim, 12);
      TX(gt, 70, 216, "weights mix every channel into every output - no clean path from a pixel to a class score", { "font-size": 12.5, fill: C.dim });

      /* CAM head */
      var gc = S("g", { opacity: 0 }, g);
      panel(gc, 40, 252, 880, 128, "CAM head", C.teal);
      box(gc, 70, 292, 190, 44, "conv: 1024 maps", C.teal, 13);
      arrow(gc, 264, 314, 298, 314, C.teal);
      box(gc, 302, 292, 150, 44, "GAP: avg each map", C.blue, 13);
      arrow(gc, 456, 314, 490, 314, C.teal);
      box(gc, 494, 292, 170, 44, "linear: w_c,k", C.orange, 13);
      arrow(gc, 668, 314, 702, 314, C.teal);
      box(gc, 706, 292, 92, 44, "softmax", C.teal, 12);
      TX(gc, 70, 362, "each weight touches one whole map: 13x13 (AlexNet) or 14x14 (VGGnet, GoogLeNet) spatial grids", { "font-size": 12.5, fill: C.sub });

      /* verdict */
      var gv = S("g", { opacity: 0 }, g);
      TX(gv, 40, 424, "Fine-tuned on 1.3M ILSVRC images: GoogLeNet-GAP 35.0% top-1 vs GoogLeNet 31.9% - a small price", { "font-size": 15, fill: C.ink });
      TX(gv, 40, 450, "AlexNet loses most (51.1%), so AlexNet*-GAP adds two conv layers back: 44.9%, parity restored", { "font-size": 14, fill: C.sub });
      TX(gv, 40, 474, "AlexNet*-GAP matches AlexNet on classification while gaining localization", { "font-size": 13, fill: C.dim });

      return function (t) {
        gt.setAttribute("opacity", ease(t / 0.25));
        gc.setAttribute("opacity", ease((t - 0.3) / 0.3));
        gv.setAttribute("opacity", ease((t - 0.65) / 0.3));
      };
    });

  /* ---------- scene 2: the one equation ---------- */
  step("With GAP, the class score is an exact weighted sum of the last conv maps: S_c = sum_k w_c,k * F_k. Swap the order of summation (Equation 1) and the score becomes a sum over pixels of M_c(x,y) = sum_k w_c,k * f_k(x,y) - the class activation map. The map is the score, painted back onto the image; no new parameters, no extra pass.",
    "The score decomposes over pixels: that decomposition IS the map",
    function (g) {
      var i, j;
      /* three feature maps with weights */
      var gm = S("g", { opacity: 0 }, g);
      var maps = [["f_1: edges", 0.35], ["f_2: fur", 0.75], ["f_3: face", 0.95]];
      for (i = 0; i < 3; i++) {
        var mx = 60 + i * 150, my = 130;
        for (j = 0; j < 25; j++) {
          var v = ((j * 7 + i * 13) % 10) / 10;
          S("rect", { x: mx + (j % 5) * 22, y: my + Math.floor(j / 5) * 22, width: 20, height: 20, rx: 3,
            fill: C.blue, opacity: 0.12 + 0.5 * v * maps[i][1] }, gm);
        }
        TX(gm, mx + 55, my + 138, maps[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(gm, mx + 55, my - 12, "w = " + [0.1, 0.6, 0.9][i], { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      }
      arrow(gm, 520, 210, 570, 210, C.sub);

      /* CAM heatmap */
      var gh = S("g", { opacity: 0 }, g);
      var cam = [0.2, 0.5, 0.7, 0.5, 0.2, 0.5, 0.9, 1.0, 0.9, 0.5, 0.6, 1.0, 0.95, 1.0, 0.6, 0.4, 0.8, 0.9, 0.8, 0.4, 0.2, 0.4, 0.6, 0.4, 0.2];
      for (j = 0; j < 25; j++) {
        S("rect", { x: 585 + (j % 5) * 22, y: 130 + Math.floor(j / 5) * 22, width: 20, height: 20, rx: 3,
          fill: C.orange, opacity: 0.15 + 0.8 * cam[j] }, gh);
      }
      TX(gh, 640, 268, "M_c(x,y)", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(gh, 640, 288, "class activation map", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      arrow(gh, 730, 210, 780, 210, C.sub);

      /* score box */
      var gs2 = S("g", { opacity: 0 }, g);
      box(gs2, 786, 178, 130, 64, "S_c = sum of map", C.teal, 13);
      TX(gs2, 851, 268, "softmax -> class", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });

      /* equation strip */
      var ge = S("g", { opacity: 0 }, g);
      panel(ge, 60, 320, 840, 130, "", C.line);
      TX(ge, 90, 366, "M_c(x,y)  =  sum_k  w_c,k * f_k(x,y)", { "font-size": 22, fill: C.orange, "font-weight": 700 });
      TX(ge, 90, 402, "S_c  =  sum over all pixels of M_c(x,y)      (Equation 1, exact - not an approximation)", { "font-size": 15, fill: C.ink });
      TX(ge, 90, 430, "w comes from the already-trained linear layer; f comes from the already-computed forward pass", { "font-size": 13.5, fill: C.dim });

      return function (t) {
        gm.setAttribute("opacity", ease(t / 0.25));
        gh.setAttribute("opacity", ease((t - 0.3) / 0.25));
        gs2.setAttribute("opacity", ease((t - 0.5) / 0.2));
        ge.setAttribute("opacity", ease((t - 0.65) / 0.3));
      };
    });
  /* ---------- scene 3: classify + localize teaser ---------- */
  step("The paper's teaser: the same forward pass that names the action also points at the object doing it. For 'brushing teeth' the CAM lights up the toothbrush; for 'cutting trees' it lights up the chainsaw. Threshold the map at 20% of its maximum, keep the largest connected component, and a bounding box appears - trained on image labels alone.",
    "Toothbrush for brushing teeth, chainsaw for cutting trees",
    function (g) {
      var i;
      function card(x, title, color) {
        panel(g, x, 120, 420, 290, title, color);
        return S("g", {}, g);
      }
      /* card 1: brushing teeth */
      var c1 = card(40, "brushing teeth", C.blue);
      S("rect", { x: 70, y: 170, width: 360, height: 190, rx: 8, fill: "#101720", stroke: C.line }, c1);
      /* head silhouette */
      S("circle", { cx: 160, cy: 250, r: 46, fill: "none", stroke: C.sub, "stroke-width": 2 }, c1);
      S("path", { d: "M 138 268 q 22 16 44 0", fill: "none", stroke: C.sub, "stroke-width": 2 }, c1);
      /* toothbrush */
      S("rect", { x: 196, y: 262, width: 120, height: 10, rx: 5, fill: C.sub }, c1);
      S("rect", { x: 176, y: 256, width: 26, height: 12, rx: 4, fill: C.teal }, c1);
      /* CAM glow + box on brush */
      var glow1 = S("rect", { x: 166, y: 244, width: 160, height: 40, rx: 10, fill: C.orange, opacity: 0 }, c1);
      var bx1 = S("rect", { x: 162, y: 240, width: 168, height: 48, rx: 6, fill: "none", stroke: C.red, "stroke-width": 2.5, opacity: 0 }, c1);
      TX(c1, 250, 392, "CAM highlights the toothbrush - not the face", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

      /* card 2: cutting trees */
      var c2 = card(500, "cutting trees", C.teal);
      S("rect", { x: 530, y: 170, width: 360, height: 190, rx: 8, fill: "#101720", stroke: C.line }, c2);
      /* two trees */
      for (i = 0; i < 2; i++) {
        var tx = 590 + i * 90;
        S("path", { d: "M " + tx + " 320 L " + (tx + 30) + " 210 L " + (tx + 60) + " 320 Z", fill: "none", stroke: C.sub, "stroke-width": 2 }, c2);
        S("line", { x1: tx + 30, y1: 320, x2: tx + 30, y2: 336, stroke: C.sub, "stroke-width": 3 }, c2);
      }
      /* chainsaw */
      S("rect", { x: 740, y: 262, width: 54, height: 26, rx: 5, fill: C.sub }, c2);
      S("rect", { x: 700, y: 268, width: 46, height: 8, rx: 4, fill: C.red }, c2);
      var glow2 = S("rect", { x: 690, y: 252, width: 116, height: 46, rx: 10, fill: C.orange, opacity: 0 }, c2);
      var bx2 = S("rect", { x: 686, y: 248, width: 124, height: 54, rx: 6, fill: "none", stroke: C.red, "stroke-width": 2.5, opacity: 0 }, c2);
      TX(c2, 710, 392, "CAM highlights the chainsaw - not the trees", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

      /* procedure strip */
      var gp = S("g", { opacity: 0 }, g);
      TX(gp, 40, 448, "Box recipe: threshold M_c at 20% of its max, keep the largest connected component", { "font-size": 15, fill: C.ink });
      TX(gp, 40, 474, "On CUB200 birds this reaches 41.0% localization accuracy at IoU 0.5 (5.5% expected by chance)", { "font-size": 13.5, fill: C.dim });

      return function (t) {
        glow1.setAttribute("opacity", 0.25 * ease((t - 0.2) / 0.3));
        bx1.setAttribute("opacity", ease((t - 0.35) / 0.25));
        glow2.setAttribute("opacity", 0.25 * ease((t - 0.45) / 0.3));
        bx2.setAttribute("opacity", ease((t - 0.6) / 0.25));
        gp.setAttribute("opacity", ease((t - 0.7) / 0.3));
      };
    });

  /* ---------- scene 4: beats backprop, no boxes ---------- */
  step("Localization is scored with ILSVRC top-k error: is a ground-truth box matched by a predicted box of the right class? The GAP networks beat every backpropagation baseline that needs gradients w.r.t. the input pixels, and global max pooling (GoogLeNet-GMP) confirms the average is what makes maps cover an object's full extent.",
    "GAP localizes better than backprop - with the same network",
    function (g) {
      var i;
      var rows = [
        ["GoogLeNet-GAP", 56.40, C.teal],
        ["VGGnet-GAP", 57.20, C.teal],
        ["GoogLeNet-GMP (max)", 57.78, C.blue],
        ["GoogLeNet (FC head)", 60.09, C.dim],
        ["Backprop on GoogLeNet", 61.31, C.purple],
        ["NIN", 65.47, C.dim],
        ["AlexNet-GAP", 67.19, C.teal]
      ];
      var x0 = 300, maxW = 430, maxV = 70, base = 130, rh = 36;
      var bars = [];
      TX(g, 60, 116, "ILSVRC validation, top-1 localization error (lower is better)", { "font-size": 15, fill: C.sub });
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, base + i * rh + 20, rows[i][0], { "font-size": 14.5, fill: rows[i][2] });
        var r = S("rect", { x: x0, y: base + i * rh, width: 0, height: 24, rx: 5, fill: rows[i][2], opacity: 0.85 }, g);
        var lab = TX(g, x0 + 8, base + i * rh + 17, "", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
        bars.push({ r: r, lab: lab, v: rows[i][1] });
      }
      S("line", { x1: x0, y1: base - 8, x2: x0, y2: base + rows.length * rh, stroke: C.line, "stroke-width": 1.5 }, g);
      var note = TX(g, 60, base + rows.length * rh + 36, "Test set, top-5: CAM 37.1% with box heuristics vs backprop 46.4% - fully supervised AlexNet gets 34.2%", { "font-size": 15, fill: C.ink });
      var note2 = TX(g, 60, base + rows.length * rh + 62, "Average pooling credits an object's full extent; max pooling keeps only the strongest pixel", { "font-size": 13.5, fill: C.dim });

      return function (t) {
        for (i = 0; i < bars.length; i++) {
          var e = ease(clamp((t - i * 0.07) / 0.5, 0, 1));
          var w = bars[i].v / maxV * maxW * e;
          bars[i].r.setAttribute("width", w);
          bars[i].lab.setAttribute("x", x0 + w + 8);
          bars[i].lab.textContent = bars[i].v.toFixed(2);
          bars[i].lab.setAttribute("opacity", e);
        }
        note.setAttribute("opacity", ease((t - 0.7) / 0.3));
        note2.setAttribute("opacity", ease((t - 0.8) / 0.2));
      };
    });

  /* ---------- scene 5: boxes become features ---------- */
  step("On CUB200 (11,788 bird images) CAM crops help without box labels: GAP features from the full image give 63.0% top-1 bird classification, and features from crops at CAM-thresholded boxes give 67.8% (a 4.8-point gain from image-level supervision alone). Ground-truth boxes (annotated) give 70.5%.",
    "CAM boxes turn weak features into strong ones",
    function (g) {
      var i;
      /* left: bird + box */
      var gl = S("g", { opacity: 0 }, g);
      panel(gl, 40, 120, 300, 250, "CUB200 bird", C.teal);
      S("ellipse", { cx: 190, cy: 240, rx: 62, ry: 40, fill: "none", stroke: C.sub, "stroke-width": 2 }, gl);
      S("circle", { cx: 252, cy: 210, r: 18, fill: "none", stroke: C.sub, "stroke-width": 2 }, gl);
      S("path", { d: "M 268 208 l 16 6 l -16 6", fill: "none", stroke: C.sub, "stroke-width": 2 }, gl);
      S("path", { d: "M 130 236 q -34 -18 -44 8 q 26 16 46 4", fill: "none", stroke: C.sub, "stroke-width": 2 }, gl);
      S("line", { x1: 176, y1: 278, x2: 172, y2: 306, stroke: C.sub, "stroke-width": 2 }, gl);
      S("line", { x1: 206, y1: 278, x2: 210, y2: 306, stroke: C.sub, "stroke-width": 2 }, gl);
      S("rect", { x: 122, y: 186, width: 170, height: 130, rx: 6, fill: "none", stroke: C.red, "stroke-width": 2.5 }, gl);
      TX(gl, 190, 348, "41.0% of boxes hit IoU 0.5 (chance: 5.5%)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

      /* right: bars */
      var gr = S("g", { opacity: 0 }, g);
      TX(gr, 400, 130, "Bird classification, top-1 accuracy (image-level labels only)", { "font-size": 15, fill: C.sub });
      var rows = [["full image", 63.0, C.dim], ["CAM crop", 67.8, C.blue], ["GT box (annotated)", 70.5, C.teal]];
      var bars = [];
      for (i = 0; i < rows.length; i++) {
        var y = 170 + i * 62;
        TX(gr, 400, y + 24, rows[i][0], { "font-size": 15, fill: rows[i][2] });
        var r = S("rect", { x: 520, y: y, width: 0, height: 32, rx: 6, fill: rows[i][2], opacity: 0.85 }, gr);
        var lab = TX(gr, 528, y + 22, "", { "font-size": 14, fill: C.ink, "font-weight": 700 });
        bars.push({ r: r, lab: lab, v: rows[i][1] });
      }
      S("line", { x1: 520, y1: 160, x2: 520, y2: 356, stroke: C.line, "stroke-width": 1.5 }, gr);
      TX(gr, 400, 392, "vs DPD 51.0%, DeCAF+DPD 65.0%, Alignments 53.6% (67.0% with boxes)", { "font-size": 13.5, fill: C.dim });
      TX(gr, 400, 416, "PANDA R-CNN, trained with boxes, still leads at 76.4%", { "font-size": 13.5, fill: C.dim });

      var note = TX(g, 400, 456, "+4.8 points from full image to CAM crop, no box labels", { "font-size": 15, fill: C.ink, "font-weight": 700 });

      return function (t) {
        gl.setAttribute("opacity", ease(t / 0.25));
        gr.setAttribute("opacity", ease((t - 0.2) / 0.25));
        for (i = 0; i < bars.length; i++) {
          var e = ease(clamp((t - 0.3 - i * 0.12) / 0.4, 0, 1));
          var w = (bars[i].v - 50) / 30 * 320 * e;
          bars[i].r.setAttribute("width", Math.max(0, w));
          bars[i].lab.setAttribute("x", 520 + Math.max(0, w) + 8);
          bars[i].lab.textContent = bars[i].v.toFixed(1) + "%";
          bars[i].lab.setAttribute("opacity", e);
        }
        note.setAttribute("opacity", ease((t - 0.75) / 0.25));
      };
    });
  /* ---------- scene 6: headline ---------- */
  step("CAM turned a classification network into a localizer with one architectural change and zero localization supervision. The same weights that classify paint the heatmap; the heatmap yields boxes; the boxes yield better features. Grad-CAM, attention rollout, and weakly-supervised detection all build on this decomposition.",
    "One forward pass: classify the image, find the class",
    function (g) {
      var i;
      panel(g, 60, 120, 840, 268, "", C.line);
      var lines = [
        ["GAP head: class scores become weighted sums of feature maps,", C.ink],
        ["so the weights ARE a per-pixel decomposition (Equations 1-2)", C.ink],
        ["37.1% top-5 test localization error, image-level labels only -", C.teal],
        ["vs 46.4% backprop, close to fully supervised AlexNet (34.2%)", C.teal],
        ["CAM crops lift CUB200 bird features 63.0% -> 67.8% (Table 4)", C.orange],
        ["Weak supervision: image-level labels only", C.sub]
      ];
      var txs = [];
      for (i = 0; i < lines.length; i++) {
        txs.push(TX(g, 90, 172 + i * 36, lines[i][0], { "font-size": 17, fill: lines[i][1], opacity: 0 }));
      }
      var counters = makeCounters(g, [
        { x: 240, label: "GoogLeNet-GAP loc. error", c: C.teal },
        { x: 480, label: "CUB200 CAM-crop accuracy", c: C.orange },
        { x: 720, label: "bird boxes at IoU 0.5", c: C.blue }
      ]);
      return function (t) {
        for (i = 0; i < txs.length; i++) txs[i].setAttribute("opacity", ease((t - i * 0.1) / 0.2));
        counters.hide(ease((t - 0.45) / 0.2));
        counters.set([
          lerp(60.09, 56.40, ease(clamp((t - 0.45) / 0.45, 0, 1))).toFixed(2),
          lerp(63.0, 67.8, ease(clamp((t - 0.45) / 0.45, 0, 1))).toFixed(1) + "%",
          (41.0 * ease(clamp((t - 0.45) / 0.45, 0, 1))).toFixed(1) + "%"
        ]);
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var header = TX(svg, 40, 54, "CAM: the heatmap hiding inside every classifier", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subtitle = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var controls = document.createElement("div");
    controls.setAttribute("style", "display:flex;gap:10px;align-items:center;margin-top:10px;font-family:inherit;");
    function btn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:#141b23;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font-size:14px;");
      controls.appendChild(b);
      return b;
    }
    var bPrev = btn("Prev"), bPlay = btn("Pause"), bNext = btn("Next");
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;color:#9aa8b6;font-size:14px;");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "color:#66737f;font-size:13px;min-width:90px;text-align:right;");
    controls.appendChild(capTx); controls.appendChild(indTx);
    el.appendChild(controls);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function render(ts) {
      var st = STEPS[cur];
      header.textContent = headerText;
      subtitle.textContent = st.footer;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  CAM (Zhou, Khosla, Lapedriza, Oliva & Torralba, CVPR 2016)";
      capTx.textContent = st.caption;
      indTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      if (cleanup) { cleanup(); cleanup = null; }
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      var r = st.build(sceneG) || null;
      cleanup = r;
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (r) r(t);
      if (!reduced && !urlStep) {
        if (t >= 1 && playing) {
          if (ts - t0 > DUR + HOLD) { go((cur + 1) % STEPS.length); return; }
        }
        requestAnimationFrame(render);
      }
    }
    var headerText = header.textContent;
    function go(i) { cur = i; t0 = null; requestAnimationFrame(render); }
    bPrev.onclick = function () { go((cur + STEPS.length - 1) % STEPS.length); };
    bNext.onclick = function () { go((cur + 1) % STEPS.length); };
    bPlay.onclick = function () {
      playing = !playing;
      urlStep = false;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) { t0 = null; requestAnimationFrame(render); }
    };
    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; }
    requestAnimationFrame(render);
    if (reduced || urlStep) bPlay.textContent = "Play";
  }

  window.PaperAnim = { mount: mount };
})();