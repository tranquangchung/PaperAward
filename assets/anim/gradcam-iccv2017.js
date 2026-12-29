/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
/* staggered fade for many elements (head's fade() only handles <=6 groups) */
function fadeN(gs, t) {
  var n = gs.length, i, st;
  for (i = 0; i < n; i++) {
    st = n > 1 ? (i / (n - 1)) * 0.7 : 0;
    gs[i].setAttribute("opacity", ease(clamp((t - st) / 0.3, 0, 1)));
  }
}

/* ---- Scene 1: the question - score says cat, where did it look? ---- */
step("Scene 1 - The network scores the image 'tiger cat' with high confidence, but nothing in the output says which pixels the score depended on.",
  "The question: where did the network look?",
  function (g) {
    var gImg = S("g", {}, g);
    S("rect", { x: 90, y: 140, width: 300, height: 230, rx: 6, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, gImg);
    S("circle", { cx: 175, cy: 215, r: 26, fill: C.slate }, gImg);
    S("rect", { x: 140, y: 240, width: 70, height: 52, rx: 16, fill: C.slate }, gImg);
    TX(gImg, 175, 320, "dog", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    S("ellipse", { cx: 300, cy: 285, rx: 34, ry: 20, fill: "#2a3644" }, gImg);
    S("polygon", { points: "282,272 288,254 296,270", fill: "#2a3644" }, gImg);
    S("polygon", { points: "304,270 312,254 318,272", fill: "#2a3644" }, gImg);
    S("path", { d: "M334,285 q18,-6 16,-24", stroke: "#2a3644", "stroke-width": 5, fill: "none" }, gImg);
    TX(gImg, 300, 330, "cat", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    TX(gImg, 240, 392, "input image", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    var gNet = S("g", {}, g);
    S("rect", { x: 470, y: 190, width: 170, height: 60, rx: 8, fill: "#1a2230", stroke: C.blue, "stroke-width": 2 }, gNet);
    TX(gNet, 555, 215, "VGG-16", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(gNet, 555, 235, "conv + task head", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
    arrow(gNet, 395, 220, 462, 220, C.blue);
    S("rect", { x: 700, y: 190, width: 170, height: 60, rx: 8, fill: "#123a2e", stroke: C.teal, "stroke-width": 2 }, gNet);
    TX(gNet, 785, 215, "score y(cat)", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(gNet, 785, 235, "high, for 'tiger cat'", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
    arrow(gNet, 645, 220, 692, 220, C.teal);
    var gQ = S("g", {}, g);
    TX(gQ, 555, 350, "?", { "font-size": 72, "text-anchor": "middle", fill: C.orange, "font-weight": 800 });
    TX(gQ, 555, 392, "which regions did this score depend on?", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(gQ, 555, 416, "pixel gradients light up edges; CAM needs a retrained head", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        fadeN([gImg, gNet], ease(clamp(t / 0.5, 0, 1)));
        gQ.setAttribute("opacity", ease(clamp((t - 0.55) / 0.35, 0, 1)));
      }
    };
  });

/* ---- Scene 2: forward pass + backward gradients + pooled weights ---- */
step("Scene 2 - One backward pass: gradients of the class score flow back to the last convolutional feature maps; averaging them per channel gives importance weights.",
  "Gradients as attribution: one backward pass, no retraining",
  function (g) {
    var gF = S("g", {}, g);
    var boxes = [
      [70, 110, "image", ""],
      [220, 140, "conv layers", ""],
      [400, 190, "last-conv maps", "A^k, 14x14x512"],
      [630, 130, "task head", "any network"],
      [800, 120, "score y(c)", "raw, pre-softmax"]
    ];
    var i, b;
    for (i = 0; i < boxes.length; i++) {
      b = S("g", {}, gF);
      S("rect", { x: boxes[i][0], y: 150, width: boxes[i][1], height: 60, rx: 8,
        fill: i === 4 ? "#123a2e" : "#1a2230", stroke: i === 4 ? C.teal : C.line, "stroke-width": i === 4 ? 2 : 1.5 }, b);
      TX(b, boxes[i][0] + boxes[i][1] / 2, 176, boxes[i][2], { "font-size": 14, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      if (boxes[i][3]) TX(b, boxes[i][0] + boxes[i][1] / 2, 197, boxes[i][3], { "font-size": 11, "text-anchor": "middle", fill: C.dim });
      if (i > 0) arrow(b, boxes[i - 1][0] + boxes[i - 1][1], 180, boxes[i][0] - 8, 180, C.blue);
    }
    var gB = S("g", {}, g);
    arrow(gB, 860, 214, 505, 214, C.red, "7 5");
    TX(gB, 680, 244, "backprop d y(c) / d A^k_ij   (other classes zeroed)", { "font-size": 14, "text-anchor": "middle", fill: C.red });
    var gE = S("g", {}, g);
    TX(gE, 480, 344, "alpha_k(c) = (1/Z) * sum_i sum_j  d y(c) / d A^k_ij", { "font-size": 19, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(gE, 480, 376, "global average pooling of the gradient tensor: one importance weight per channel", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    TX(gE, 480, 420, "any differentiable output works: a logit, a caption log-prob, a VQA answer score", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        gF.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        gB.setAttribute("opacity", ease(clamp((t - 0.3) / 0.25, 0, 1)));
        gE.setAttribute("opacity", ease(clamp((t - 0.55) / 0.3, 0, 1)));
      }
    };
  });/* ---- Scene 3: pooled channel weights -> ReLU-weighted sum -> heatmap ---- */
step("Scene 3 - Each channel gets one pooled weight; the heatmap is the ReLU of the weighted sum of feature maps, so only evidence for the class survives.",
  "Weight, sum, ReLU: the whole localization recipe",
  function (g) {
    var df = S("defs", {}, g);
    var rg = S("radialGradient", { id: "gcamBlob" }, df);
    S("stop", { offset: "0", "stop-color": C.red }, rg);
    S("stop", { offset: "0.45", "stop-color": C.orange }, rg);
    S("stop", { offset: "1", "stop-color": "#0a0d12", "stop-opacity": 0 }, rg);
    var gW = S("g", {}, g);
    TX(gW, 270, 140, "pooled channel weights alpha_k(c)", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    S("line", { x1: 100, y1: 250, x2: 460, y2: 250, stroke: C.line, "stroke-width": 1.5 }, gW);
    var vals = [3, 2, -1, 4, -2, 1];
    var names = ["whiskers", "face", "fur", "paws", "bg", "noise"];
    var bars = [], labs = [], i;
    for (i = 0; i < 6; i++) {
      var bx = 118 + i * 58, v = vals[i];
      var bar = S("rect", { x: bx, y: 250, width: 36, height: 0, rx: 3, fill: v > 0 ? C.teal : C.red }, gW);
      bars.push({ n: bar, v: v });
      var lb = TX(gW, bx + 18, 316, names[i], { "font-size": 11, "text-anchor": "middle", fill: C.dim });
      labs.push(lb);
    }
    var gH = S("g", {}, g);
    arrow(gH, 470, 250, 545, 250, C.teal);
    S("rect", { x: 560, y: 150, width: 250, height: 190, rx: 6, fill: "#0a0d12", stroke: C.line, "stroke-width": 1.5 }, gH);
    var blob = S("circle", { cx: 685, cy: 250, r: 88, fill: "url(#gcamBlob)" }, gH);
    TX(gH, 685, 372, "L(c) = ReLU( sum_k alpha_k(c) * A^k )", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    var gN = S("g", {}, g);
    TX(gN, 480, 430, "red = evidence FOR the class; negative channels are deleted by the ReLU", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    TX(gN, 480, 456, "without the ReLU: top-1 localization error 59.65 -> 74.98 (Table 3)", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        var i, a, h;
        gW.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        for (i = 0; i < 6; i++) {
          a = ease(clamp((t - 0.08 * i) / 0.22, 0, 1));
          h = Math.abs(bars[i].v) * 16 * a;
          bars[i].n.setAttribute("height", h);
          bars[i].n.setAttribute("y", bars[i].v > 0 ? 250 - h : 250);
          labs[i].setAttribute("opacity", a);
        }
        var ha = ease(clamp((t - 0.55) / 0.25, 0, 1));
        gH.setAttribute("opacity", ha);
        var s = ease(clamp((t - 0.65) / 0.35, 0, 1));
        blob.setAttribute("transform", "translate(685,250) scale(" + s + ") translate(-685,-250)");
        gN.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
      }
    };
  });

/* ---- Scene 4: Table 1 localization-error bars ---- */
step("Scene 4 - Table 1 on ILSVRC-15 validation: Grad-CAM cuts top-1 localization error below backprop and c-MWP on VGG-16, with no architecture change.",
  "Table 1: localization error, % (lower is better)",
  function (g) {
    var rows = [
      ["backprop", 61.12, C.slate],
      ["c-MWP", 70.92, C.red],
      ["CAM", 57.20, C.orange],
      ["Grad-CAM", 56.51, C.teal]
    ];
    TX(g, 480, 120, "VGG-16 top-1 localization error % on ILSVRC-15 val", { "font-size": 17, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    var bars = [], vts = [], i;
    for (i = 0; i < 4; i++) {
      var y = 160 + i * 56;
      var bg = S("g", {}, g);
      TX(bg, 240, y + 19, rows[i][0], { "font-size": 14, "text-anchor": "end", fill: C.ink });
      var bar = S("rect", { x: 260, y: y, width: 0, height: 26, rx: 4, fill: rows[i][2] }, bg);
      var vt = TX(bg, 268, y + 19, "", { "font-size": 14, fill: rows[i][2], "font-weight": 700 });
      bars.push({ n: bar, v: rows[i][1], col: rows[i][2], vt: vt });
    }
    TX(g, 480, 424, "same classification scores (30.38 / 10.89) for backprop, c-MWP and Grad-CAM;", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    TX(g, 480, 446, "CAM needs a retrained head and pays 33.40 / 12.20 classification error", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        var i, a, w;
        for (i = 0; i < 4; i++) {
          a = ease(clamp((t - 0.12 * i) / 0.3, 0, 1));
          w = bars[i].v * 7.6 * a;
          bars[i].n.setAttribute("width", w);
          bars[i].vt.setAttribute("x", 268 + w);
          bars[i].vt.textContent = a > 0.02 ? (bars[i].v * a).toFixed(2) : "";
          bars[i].vt.setAttribute("opacity", a);
        }
      }
    };
  });/* ---- Scene 5: human study - accuracy and trust ---- */
step("Scene 5 - On Amazon Mechanical Turk, Guided Grad-CAM is judged most class-discriminative, and workers can even spot the better model from heatmaps alone.",
  "Table 2: humans read the maps - and rate the models",
  function (g) {
    var gA = S("g", {}, g);
    TX(gA, 240, 120, "human category accuracy (%)", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    var acc = [["Guided Backprop", 44.44, C.slate], ["Guided Grad-CAM", 61.23, C.teal]];
    var ab = [], av = [], i;
    for (i = 0; i < 2; i++) {
      var y = 170 + i * 60;
      TX(gA, 112, y - 7, acc[i][0], { "font-size": 13, "text-anchor": "start", fill: C.ink });
      var bar = S("rect", { x: 112, y: y, width: 0, height: 26, rx: 4, fill: acc[i][2] }, gA);
      var vt = TX(gA, 120, y + 19, "", { "font-size": 14, fill: acc[i][2], "font-weight": 700 });
      ab.push({ n: bar, v: acc[i][1], vt: vt });
    }
    var gT = S("g", {}, g);
    TX(gT, 700, 120, "trust in the better model", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(gT, 700, 144, "(VGG-16 over AlexNet, -2..+2 scale)", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    var ticks = [0, 1, 2];
    for (i = 0; i < 3; i++) {
      var tx = 560 + ticks[i] * 60;
      S("line", { x1: tx, y1: 170, x2: tx, y2: 300, stroke: C.line, "stroke-width": 1 }, gT);
      TX(gT, tx, 318, "+" + ticks[i], { "font-size": 11, "text-anchor": "middle", fill: C.dim });
    }
    var tr = [["Guided Backprop", 1.00, C.slate], ["Guided Grad-CAM", 1.27, C.teal]];
    var tb = [], tv = [];
    for (i = 0; i < 2; i++) {
      var ty = 200 + i * 60;
      TX(gT, 552, ty + 17, tr[i][0], { "font-size": 12, "text-anchor": "end", fill: C.ink });
      var tbar = S("rect", { x: 560, y: ty, width: 0, height: 22, rx: 4, fill: tr[i][2] }, gT);
      var tvt = TX(gT, 568, ty + 16, "", { "font-size": 13, fill: tr[i][2], "font-weight": 700 });
      tb.push({ n: tbar, v: tr[i][1], vt: tvt });
    }
    var gN = S("g", {}, g);
    TX(gN, 480, 424, "43 AMT workers, 90 image-category pairs, 360 visualizations, 9 ratings per image", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    TX(gN, 480, 448, "occlusion rank correlation: 0.261 (Guided Grad-CAM) vs 0.168 (Guided Backprop)", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        var i, a, w;
        gA.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        for (i = 0; i < 2; i++) {
          a = ease(clamp((t - 0.1 * i) / 0.3, 0, 1));
          w = ab[i].v * 5.2 * a;
          ab[i].n.setAttribute("width", w);
          ab[i].vt.setAttribute("x", 120 + w);
          ab[i].vt.textContent = a > 0.02 ? (ab[i].v * a).toFixed(2) : "";
          ab[i].vt.setAttribute("opacity", a);
        }
        gT.setAttribute("opacity", ease(clamp((t - 0.4) / 0.3, 0, 1)));
        for (i = 0; i < 2; i++) {
          a = ease(clamp((t - 0.5 - 0.1 * i) / 0.3, 0, 1));
          w = tb[i].v * 60 * a;
          tb[i].n.setAttribute("width", w);
          tb[i].vt.setAttribute("x", 568 + w);
          tb[i].vt.textContent = a > 0.02 ? "+" + (tb[i].v * a).toFixed(2) : "";
          tb[i].vt.setAttribute("opacity", a);
        }
        gN.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
      }
    };
  });

/* ---- Scene 6: headline counters ---- */
step("Scene 6 - Headline numbers: Grad-CAM localizes better, humans read it better, and it survives adversarial attacks on the score itself.",
  "Grad-CAM: one backward pass, class-discriminative heatmaps",
  function (g) {
    TX(g, 480, 130, "One backward pass, class-discriminative heatmaps", { "font-size": 20, "text-anchor": "middle", fill: C.ink, "font-weight": 800 });
    TX(g, 480, 166, "adversarial image: VGG-16 says 'airliner' at > 0.9999 - the heatmap still sits on the cat", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
    var df = S("defs", {}, g);
    var rg = S("radialGradient", { id: "gcamBlob6" }, df);
    S("stop", { offset: "0", "stop-color": C.red }, rg);
    S("stop", { offset: "0.5", "stop-color": C.orange }, rg);
    S("stop", { offset: "1", "stop-color": "#0a0d12", "stop-opacity": 0 }, rg);
    var blobs = S("g", {}, g);
    S("circle", { cx: 300, cy: 270, r: 60, fill: "url(#gcamBlob6)" }, blobs);
    S("circle", { cx: 660, cy: 270, r: 60, fill: "url(#gcamBlob6)" }, blobs);
    TX(blobs, 480, 276, "+ Grad-CAM", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    var ctr = makeCounters(g, [
      { x: 200, c: C.teal, label: "VGG-16 top-1 localization error %" },
      { x: 480, c: C.blue, label: "human accuracy, Guided Grad-CAM %" },
      { x: 760, c: C.violet, label: "pointing game % (c-MWP: 60.30)" }
    ]);
    ctr.hide(0);
    return {
      update: function (t) {
        var a = ease(clamp(t / 0.7, 0, 1));
        ctr.hide(a > 0.02 ? 1 : 0);
        ctr.set([(56.51 * a).toFixed(2), (61.23 * a).toFixed(2), (70.58 * a).toFixed(2)]);
        blobs.setAttribute("opacity", ease(clamp((t - 0.1) / 0.3, 0, 1)));
      }
    };
  });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Grad-CAM: Visual Explanations from Deep Networks via Gradient-based Localization", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Selvaraju et al. (ICCV 2017): pool class-score gradients over the last conv layer", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
