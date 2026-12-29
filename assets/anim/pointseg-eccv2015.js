/* WHAT'S THE POINT: SEMANTIC SEGMENTATION WITH POINT SUPERVISION - animation.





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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }


  function F(t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); }
  function O(el, v) { el.setAttribute("opacity", v); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }
  function bar(g, x, base, w, h, col) {
    return S("rect", { x: x, y: base - h, width: w, height: h, rx: 4, fill: col }, g);
  }
  function poly(g, pts, col, w) {
    return S("polyline", { points: pts, fill: "none", stroke: col, "stroke-width": w || 2.4 }, g);
  }
  function dash(g, x1, y1, x2, y2, col) {
    return S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 1.6,
      "stroke-dasharray": "5 4" }, g);
  }
  function cdot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

  /* ---------- scene 1: the annotation cost ladder ---------- */
  step("Four ways to label a segmentation image, ranked by cost: image labels 20 s, one point per class 22 s, a squiggle 35 s, full masks 240 s.",
    "VOC 2012 val, measured on Amazon Mechanical Turk (Table 1). mIOU of an FCN trained on each signal, same architecture.", function (g) {
    var rows = [["image-level label", "Img", 20.0, 29.8, C.blue],
                ["1 point / class", "Img", 22.1, 35.1, C.teal],
                ["1 squiggle / class", "Img+Obj", 35.2, 49.1, C.orange],
                ["full mask", "Img", 239.7, 58.3, C.red]];
    var bx = 340, bh = 26;
    for (var i = 0; i < rows.length; i++) {
      var y = 128 + i * 76;
      txt(g, 60, y + 16, rows[i][0], { "font-size": 13, fill: rows[i][4], "font-weight": 700 });
      txt(g, 60, y + 36, rows[i][3].toFixed(1) + " mIOU  -  trained with: " + rows[i][1], { "font-size": 10.5, fill: C.dim });
      bar(g, bx, y + bh, rows[i][2] * 1.85, bh, rows[i][4]);
      txt(g, bx + rows[i][2] * 1.85 + 10, y + 18, rows[i][2].toFixed(1) + " s/img", { "font-size": 11.5, fill: C.ink });
    }
    txt(g, bx, 112, "annotation time per image  (longer bar = costlier)", { "font-size": 11, fill: C.dim });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "A point costs 2 s more than an image label and buys +5.3 mIOU. A mask costs 12x the time for +23.2.", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "The paper's question: which signal gives the best accuracy per annotation second?", { "font-size": 12.5, fill: C.sub });
    return { update: function () {} };
  });

  /* ---------- scene 2: one FCN, four weak loss terms ---------- */
  step("All supervision levels plug into the same FCN through one loss: image labels via a multiple-instance peak, a point as plain cross-entropy, plus an objectness prior.",
    "Frozen objectness prior (pre-trained detector) supplies the set O of object classes; the segmentation net never sees it at test time.", function (g) {
    box(g, 60, 118, 130, 64, C.line);
    txt(g, 84, 146, "image", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    txt(g, 84, 166, "x", { "font-size": 11, fill: C.dim });
    arrow(g, 194, 150, 246, 150, C.sub);
    box(g, 250, 118, 190, 64, C.teal);
    txt(g, 270, 146, "VGG-16 FCN", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
    txt(g, 270, 166, "score map  S_ic,  21 classes", { "font-size": 10.5, fill: C.sub });
    box(g, 640, 118, 250, 64, C.purple);
    txt(g, 660, 146, "objectness prior (frozen)", { "font-size": 12, fill: C.purple, "font-weight": 700 });
    txt(g, 660, 166, "pre-trained detector -> class set O", { "font-size": 10.5, fill: C.sub });
    var losses = [["L_img  =  -log max_i  S_ic", "image label: multiple-instance learning -", "only the peak pixel of each class is blamed", C.blue],
                  ["L_point  =  -log S_ic at the click", "point: cross-entropy at exactly one pixel", "per class; costs one click", C.teal],
                  ["L_obj  =  -log  sum_{c in O} S_ic", "prior: total mass on object-like classes;", "pushes masks toward object shapes", C.purple]];
    arrow(g, 280, 186, 185, 232, C.dim);
    arrow(g, 345, 186, 475, 232, C.dim);
    arrow(g, 420, 186, 700, 232, C.dim);
    for (var i = 0; i < 3; i++) {
      var lx = 60 + i * 290;
      box(g, lx, 236, 270, 108, losses[i][3]);
      txt(g, lx + 16, 262, losses[i][0], { "font-size": 12, fill: losses[i][3], "font-weight": 700 });
      txt(g, lx + 16, 286, losses[i][1], { "font-size": 10.5, fill: C.sub });
      txt(g, lx + 16, 302, losses[i][2], { "font-size": 10.5, fill: C.sub });
    }
    arrow(g, 765, 186, 820, 232, C.dim);
    box(g, 60, 372, 830, 54, C.line);
    txt(g, 80, 394, "Total loss  =  L_img + L_point + L_obj   -   every term reads the same score map S.", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    txt(g, 80, 414, "Swap the supervision: drop L_img, keep L_point; or drop both and train on masks. One architecture, four signals.", { "font-size": 11, fill: C.dim });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "The framework's trick: weak labels never paint pixels directly. They enter as losses on the score map,", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "so the FCN's own gradients spread one click or one label into a whole mask.", { "font-size": 12.5, fill: C.sub });
    return { update: function () {} };
  });

  /* ---------- scene 3: how each signal enters the map ---------- */
  step("Mechanics, pixel by pixel. An image label penalizes only the single peak pixel per class. A point penalizes exactly its pixel. The prior reweights everything toward objects.",
    "Peak = argmax over pixels (MIL). Point weight alpha_i down-weights ambiguous clicks. Prior mass is summed over object classes O.", function (g) {
    function grid(gx, gy) {
      box(g, gx, gy, 150, 150, C.line);
      for (var k = 1; k < 5; k++) {
        S("line", { x1: gx + k * 30, y1: gy, x2: gx + k * 30, y2: gy + 150, stroke: "#3a4754", "stroke-width": 1 }, g);
        S("line", { x1: gx, y1: gy + k * 30, x2: gx + 150, y2: gy + k * 30, stroke: "#3a4754", "stroke-width": 1 }, g);
      }
    }
    grid(70, 130);
    cdot(g, 130, 190, 4, "#5aa7f066"); cdot(g, 190, 220, 4, "#5aa7f066"); cdot(g, 100, 250, 4, "#5aa7f066");
    cdot(g, 160, 175, 8, C.blue);
    S("circle", { cx: 160, cy: 175, r: 14, fill: "none", stroke: C.blue, "stroke-width": 1.6 }, g);
    txt(g, 60, 116, "image label  'dog'", { "font-size": 12, fill: C.blue, "font-weight": 700 });
    txt(g, 60, 306, "MIL: t_c = argmax_i S_ic", { "font-size": 11, fill: C.ink, "font-weight": 700 });
    txt(g, 60, 324, "only the peak pixel takes the loss;", { "font-size": 10.5, fill: C.dim });
    txt(g, 60, 340, "gradient flows from one dot outward", { "font-size": 10.5, fill: C.dim });
    grid(400, 130);
    cdot(g, 470, 205, 7, C.red);
    S("circle", { cx: 470, cy: 205, r: 13, fill: "none", stroke: C.red, "stroke-width": 1.6 }, g);
    txt(g, 390, 116, "one click  'dog'", { "font-size": 12, fill: C.red, "font-weight": 700 });
    txt(g, 390, 306, "plain cross-entropy at that pixel:", { "font-size": 11, fill: C.ink, "font-weight": 700 });
    txt(g, 390, 324, "-log S_ic  weighted by alpha_i;", { "font-size": 10.5, fill: C.dim });
    txt(g, 390, 340, "no peak search, no extra machinery", { "font-size": 10.5, fill: C.dim });
    box(g, 700, 130, 190, 150, C.purple);
    S("ellipse", { cx: 795, cy: 205, rx: 62, ry: 46, fill: "#a78bfa22", stroke: C.purple, "stroke-width": 1.6, "stroke-dasharray": "6 4" }, g);
    txt(g, 690, 116, "objectness prior", { "font-size": 12, fill: C.purple, "font-weight": 700 });
    txt(g, 690, 306, "prior score P_ic from a frozen", { "font-size": 10.5, fill: C.dim });
    txt(g, 690, 322, "detector; loss pushes total score", { "font-size": 10.5, fill: C.dim });
    txt(g, 690, 338, "mass sum_{c in O} S_ic up inside O", { "font-size": 10.5, fill: C.dim });
    txt(g, 690, 360, "-> masks become object-shaped", { "font-size": 10.5, fill: C.purple, "font-weight": 700 });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "Each signal is cheap to collect and weak alone - but they compose additively in the loss, and the paper shows", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "point + objectness together beat the sum of their parts by a wide margin (next scene).", { "font-size": 12.5, fill: C.sub });
    return { update: function () {} };
  });

  /* ---------- scene 4: synergy ablation ---------- */
  step("The ablation (Table 1, VOC val): image labels alone reach 29.8 mIOU; one point per class adds 5.3; add the objectness prior and the pair jumps to 42.7.",
    "Same FCN, same training. The prior alone helps (+2.4); points alone help (+5.3); combined they help +12.9 - synergy, not addition.", function (g) {
    var rows = [["image-level only", 29.8, C.blue],
                ["image-level + objectness", 32.2, C.purple],
                ["image-level + 1 point", 35.1, C.teal],
                ["image-level + 1 point + objectness", 42.7, C.teal]];
    var bx = 360, bh = 30;
    for (var i = 0; i < rows.length; i++) {
      var y = 132 + i * 70;
      var last = i === rows.length - 1;
      txt(g, 60, y + 20, rows[i][0], { "font-size": 12, fill: last ? C.teal : C.sub, "font-weight": last ? 700 : 400 });
      bar(g, bx, y + bh, rows[i][1] / 50.0 * 440, bh, rows[i][2]);
      txt(g, bx + rows[i][1] / 50.0 * 440 + 10, y + 21, rows[i][1].toFixed(1), { "font-size": 13, fill: last ? C.teal : C.ink, "font-weight": 700 });
    }
    txt(g, bx, 114, "val mIOU (%)", { "font-size": 11, fill: C.dim });
    dash(g, bx + 29.8 / 50 * 440, 120, bx + 29.8 / 50 * 440, 400, C.dim);
    txt(g, bx + 300, 414, "+12.9 over image-level baseline", { "font-size": 12, fill: C.teal, "font-weight": 700 });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "Why synergy? The prior only shapes mass where gradients already flow - a point gives the FCN a confident anchor,", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "so the prior can pull that anchor into a coherent object mask instead of fighting an unguided score map.", { "font-size": 12.5, fill: C.sub });
    return { update: function () {} };
  });

  /* ---------- scene 5: fixed 60-hour budget ---------- */
  step("Spend the same 60 annotation hours on each signal (Table 3) and the ranking flips: full masks buy only 883 images and 22.1 mIOU; points buy 9,576 images and 42.9.",
    "Points label 10.8x more images than masks in the same budget - and every extra image helps the FCN.", function (g) {
    var rows = [["full masks", "883 images", 22.1, C.red],
                ["image-level", "10,582 images", 29.8, C.blue],
                ["squiggle", "6,064 images", 40.2, C.orange],
                ["1 point / class", "9,576 images", 42.9, C.teal]];
    var bx = 320, bh = 32;
    for (var i = 0; i < rows.length; i++) {
      var y = 134 + i * 72;
      var last = i === rows.length - 1;
      txt(g, 60, y + 16, rows[i][0], { "font-size": 13, fill: last ? C.teal : C.ink, "font-weight": last ? 700 : 700 });
      txt(g, 60, y + 36, rows[i][1], { "font-size": 11, fill: C.dim });
      bar(g, bx, y + bh, rows[i][2] / 50.0 * 460, bh, rows[i][3]);
      txt(g, bx + rows[i][2] / 50.0 * 460 + 10, y + 22, rows[i][2].toFixed(1) + " mIOU", { "font-size": 12.5, fill: last ? C.teal : C.sub, "font-weight": 700 });
    }
    txt(g, bx, 116, "val mIOU with a fixed 60 h annotation budget", { "font-size": 11, fill: C.dim });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "Full supervision loses even to image-level labels at equal cost: 240 s per mask leaves almost no images to learn from.", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "Cheap signals win not because they are more informative, but because quantity beats quality at this scale.", { "font-size": 12.5, fill: C.sub });
    return { update: function () {} };
  });

  /* ---------- scene 6: cost vs accuracy on the test set ---------- */
  step("On the VOC 2012 test server (Fig. 5), point supervision at ~79 h sits above every image-level method at ~67 h - and far below the 800 h full-supervision cluster.",
    "Hybrid check: 100 full masks + points reach 53.1 val mIOU at 24.5 s/img - near-full accuracy at 1/10 the mask cost.", function (g) {
    var ox = 110, oy = 372, pw = 440, ph = 220;
    poly(g, ox + "," + oy + " " + (ox + pw) + "," + oy, C.dim, 1.4);
    poly(g, ox + "," + oy + " " + ox + "," + (oy - ph), C.dim, 1.4);
    txt(g, ox + 120, oy + 32, "annotation hours (log-ish spread)", { "font-size": 11.5, fill: C.dim });
    txt(g, 58, 160, "mIOU", { "font-size": 11.5, fill: C.dim });
    function PX(h) { return ox + 30 + Math.log(1 + h) / Math.log(801) * (pw - 60); }
    function PY(m) { return oy - 14 - (m - 20) / 55.0 * (ph - 40); }
    var pts = [[67, 25.7, "Pathak (image)", C.red, "r"], [67, 35.6, "Pathak + size", C.red, "r"],
               [67, 39.6, "Papandreou", C.orange, "r"], [400, 40.6, "Pinheiro", C.orange, "r"],
               [79, 43.6, "Ours: 1 point + obj", C.teal, "R"], [800, 62.2, "FCN (full)", C.blue, "r"],
               [800, 71.6, "DeepLab (full)", C.blue, "r"]];
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i], big = p[4] === "R";
      cdot(g, PX(p[0]), PY(p[1]), big ? 8 : 5, p[3]);
      if (big) S("circle", { cx: PX(p[0]), cy: PY(p[1]), r: 14, fill: "none", stroke: C.teal, "stroke-width": 1.6 }, g);
    }
    txt(g, PX(67) - 14, PY(25.7) + 20, "Pathak 25.7", { "font-size": 10, fill: C.red });
    txt(g, PX(67) + 12, PY(35.6) + 4, "35.6", { "font-size": 10, fill: C.red });
    txt(g, PX(67) - 108, PY(39.6) + 4, "Papandreou 39.6", { "font-size": 10, fill: C.orange });
    txt(g, PX(400) - 30, PY(40.6) + 22, "Pinheiro 40.6 @ 400 h", { "font-size": 10, fill: C.orange });
    txt(g, PX(79) + 20, PY(43.6) + 4, "Ours 43.6 @ ~79 h", { "font-size": 11.5, fill: C.teal, "font-weight": 700 });
    txt(g, PX(800) - 96, PY(62.2) - 10, "FCN 62.2 @ ~800 h", { "font-size": 10, fill: C.blue });
    txt(g, PX(800) - 100, PY(71.6) - 10, "DeepLab 71.6 @ ~800 h", { "font-size": 10, fill: C.blue });
    box(g, 640, 130, 260, 190, C.line);
    txt(g, 660, 158, "Reading the frontier", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    txt(g, 660, 184, "weak methods: ~67 h, 25-40 mIOU", { "font-size": 10.5, fill: C.sub });
    txt(g, 660, 202, "points: +12 h buys +4 mIOU over", { "font-size": 10.5, fill: C.sub });
    txt(g, 660, 218, "the best image-level result", { "font-size": 10.5, fill: C.sub });
    txt(g, 660, 244, "full supervision stays 10x costlier", { "font-size": 10.5, fill: C.sub });
    txt(g, 660, 260, "(62-72 mIOU) - the gap this paper", { "font-size": 10.5, fill: C.sub });
    txt(g, 660, 276, "narrows, not closes", { "font-size": 10.5, fill: C.sub });
    txt(g, 660, 302, "hybrid: 53.1 @ 24.5 s/img", { "font-size": 10.5, fill: C.teal, "font-weight": 700 });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "Bottom line: one click per class is the best accuracy-per-second signal studied - 42.9 mIOU on a 60 h budget,", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "43.6 on the test server - and a template later weakly-supervised methods kept building on.", { "font-size": 12.5, fill: C.sub });
    return { update: function () {} };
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
    TX(svg, 40, 54, "WHAT'S THE POINT: SEMANTIC SEGMENTATION WITH POINT SUPERVISION", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ECCV 2015: one click per class + objectness prior - 42.7% mIOU on VOC 2012 val, 43.6% on test at ~79 annotation hours", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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