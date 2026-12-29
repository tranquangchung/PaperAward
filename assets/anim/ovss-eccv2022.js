/* PaperAward animation: ovss-eccv2022 — Open-Vocabulary Semantic Segmentation with CLIP */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"};
  var DUR = 2600, HOLD = 500;
  var TITLE = "Open-Vocabulary Segmentation with CLIP (ECCV 2022)";
  var SUBTITLE = "class-agnostic MaskFormer proposals + CLIP crop scoring + coverage-weighted assembly";

  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, o) {
    o = o || {};
    var el = S("text", {x: x, y: y, "font-size": o.fs || 16, "font-weight": o.w || 400, "text-anchor": o.anchor || "start", fill: o.fill || C.ink, "font-family": "ui-sans-serif, system-ui, sans-serif"}, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function rnd(i) { var x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); }

  function chip(parent, x, y, w, h, str, col) {
    var gg = S("g", {}, parent);
    S("rect", {x: x, y: y, width: w, height: h, rx: h / 2, fill: "#1a2330", stroke: col || C.line, "stroke-width": 1}, gg);
    TX(gg, x + w / 2, y + h / 2 + 4, str, {fs: 12, anchor: "middle", fill: col || C.sub});
    return gg;
  }
  function hbar(parent, x, y, w, h, col) {
    S("rect", {x: x, y: y, width: w, height: h, rx: 4, fill: "#1a2330"}, parent);
    var f = S("rect", {x: x, y: y, width: 0, height: h, rx: 4, fill: col || C.teal}, parent);
    f._w = w;
    return f;
  }
  function arrow(parent, x1, y1, x2, y2, col) {
    return S("line", {x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2, "marker-end": "url(#pwaArr)"}, parent);
  }
  function heading(parent, str) {
    TX(parent, 480, 118, str, {fs: 20, w: 700, fill: C.sub, anchor: "middle"});
  }
  function panel(parent, x, y, w, h, title, col) {
    var gg = S("g", {}, parent);
    S("rect", {x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1}, gg);
    if (title) TX(gg, x + 14, y + 24, title, {fs: 15, w: 700, fill: col || C.teal});
    return gg;
  }

  /* toy street scene: sky, ground, road trapezoid, building, one person */
  function drawScene(parent, x, y, w, h) {
    var gg = S("g", {}, parent);
    var gy = y + 0.63 * h;
    S("rect", {x: x, y: y, width: w, height: h, fill: "#101822"}, gg);
    S("rect", {x: x, y: gy, width: w, height: y + h - gy, fill: "#151f2a"}, gg);
    var roadPts = (x + 0.32 * w) + "," + (y + h) + " " + (x + 0.68 * w) + "," + (y + h) + " " + (x + 0.58 * w) + "," + gy + " " + (x + 0.42 * w) + "," + gy;
    S("polygon", {points: roadPts, fill: "#202c3a"}, gg);
    S("rect", {x: x + 0.72 * w, y: y + 0.30 * h, width: 0.20 * w, height: 0.33 * h, fill: "#1b2634"}, gg);
    for (var i = 0; i < 6; i++) {
      S("rect", {x: x + 0.755 * w + (i % 2) * 0.09 * w, y: y + 0.335 * h + Math.floor(i / 2) * 0.095 * h, width: 0.045 * w, height: 0.055 * h, fill: "#2c3a4c"}, gg);
    }
    S("circle", {cx: x + 0.22 * w, cy: y + 0.55 * h, r: 0.030 * w, fill: C.orange}, gg);
    S("rect", {x: x + 0.196 * w, y: y + 0.585 * h, width: 0.048 * w, height: 0.19 * h, rx: 0.02 * w, fill: C.orange}, gg);
    return {
      g: gg,
      m: {
        person: {cx: x + 0.22 * w, cy: y + 0.72 * h, rx: 0.075 * w, ry: 0.19 * h},
        road: roadPts,
        bldg: {x: x + 0.72 * w, y: y + 0.30 * h, width: 0.20 * w, height: 0.33 * h}
      }
    };
  }

  function fade(el, t, a, b) { el.setAttribute("opacity", ease(seg(t, a, b))); }

  function step(caption, footer, build) { STEPS.push({caption: caption, footer: footer, build: build}); }

  /* ---- Step 1: class-agnostic proposals ---- */
  function buildProposals(g) {
    heading(g, "Step 1 — MaskFormer proposes ~100 class-agnostic masks (seen classes only)");
    var pL = panel(g, 40, 140, 420, 330, "Input image");
    var sc = drawScene(pL, 54, 176, 392, 272);
    var mP = S("ellipse", {cx: sc.m.person.cx, cy: sc.m.person.cy, rx: sc.m.person.rx, ry: sc.m.person.ry, fill: C.teal, "fill-opacity": 0, stroke: C.teal, "stroke-width": 2, "stroke-opacity": 0}, pL);
    var mR = S("polygon", {points: sc.m.road, fill: C.orange, "fill-opacity": 0, stroke: C.orange, "stroke-width": 2, "stroke-opacity": 0}, pL);
    var mB = S("rect", {x: sc.m.bldg.x, y: sc.m.bldg.y, width: sc.m.bldg.width, height: sc.m.bldg.height, fill: C.blue, "fill-opacity": 0, stroke: C.blue, "stroke-width": 2, "stroke-opacity": 0}, pL);
    var noteC = TX(pL, 250, 464, "… × 100 proposals · no class attached yet", {fs: 12, fill: C.dim, anchor: "middle"});
    var pR = panel(g, 484, 140, 436, 330, "Proposal generator — MaskFormer (ResNet-101)", C.blue);
    var r1 = TX(pR, 500, 200, "trained on 156 seen classes only (COCO Stuff)", {fs: 13.5, fill: C.sub});
    var r2 = TX(pR, 500, 226, "emits ~100 mask proposals per image", {fs: 13.5, fill: C.sub});
    var r3 = TX(pR, 500, 252, "no classifier columns — nothing to retrain", {fs: 13.5, fill: C.sub});
    var sep = S("line", {x1: 500, y1: 274, x2: 900, y2: 274, stroke: C.line, "stroke-width": 1}, pR);
    var r4 = TX(pR, 500, 302, "Table 6 — the generator itself transfers:", {fs: 13, w: 700, fill: C.ink});
    var r5 = TX(pR, 500, 326, "ADE20K-trained masks on COCO Stuff: 62.5 mIoU", {fs: 12.5, fill: C.teal});
    var r6 = TX(pR, 500, 348, "(vs 69.4 for a generator trained in-domain)", {fs: 12.5, fill: C.dim});
    var r7 = TX(pR, 500, 386, "proposals are class-agnostic, so unseen-class", {fs: 12.5, fill: C.sub});
    var r8 = TX(pR, 500, 406, "regions still get masks — classification is", {fs: 12.5, fill: C.sub});
    var r9 = TX(pR, 500, 426, "handed to CLIP in the next steps", {fs: 12.5, fill: C.sub});
    return {
      update: function (t) {
        fade(sc.g, t, 0, 0.12);
        var e1 = ease(seg(t, 0.15, 0.3));
        mP.setAttribute("fill-opacity", 0.25 * e1); mP.setAttribute("stroke-opacity", e1);
        var e2 = ease(seg(t, 0.32, 0.47));
        mR.setAttribute("fill-opacity", 0.22 * e2); mR.setAttribute("stroke-opacity", e2);
        var e3 = ease(seg(t, 0.49, 0.64));
        mB.setAttribute("fill-opacity", 0.22 * e3); mB.setAttribute("stroke-opacity", e3);
        fade(noteC, t, 0.66, 0.76);
        fade(r1, t, 0.15, 0.25); fade(r2, t, 0.3, 0.4); fade(r3, t, 0.45, 0.55);
        fade(sep, t, 0.55, 0.62); fade(r4, t, 0.62, 0.7); fade(r5, t, 0.7, 0.78); fade(r6, t, 0.78, 0.85);
        fade(r7, t, 0.85, 0.9); fade(r8, t, 0.88, 0.94); fade(r9, t, 0.91, 0.97);
      }
    };
  }

  /* ---- Step 2: crop & mask ---- */
  function buildCrop(g) {
    heading(g, "Step 2 — crop & mask: binarize → erase background → crop → 224×224");
    var t1 = panel(g, 40, 150, 250, 220, "1 · proposal", C.blue);
    var sc1 = drawScene(t1, 54, 186, 222, 154);
    var ovl = S("ellipse", {cx: sc1.m.person.cx, cy: sc1.m.person.cy, rx: sc1.m.person.rx, ry: sc1.m.person.ry, fill: C.teal, "fill-opacity": 0.3, stroke: C.teal, "stroke-width": 2}, t1);
    var a1 = arrow(g, 298, 260, 330, 260);
    var t2 = panel(g, 338, 150, 250, 220, "2 · binarize @ 0.5");
    S("rect", {x: 352, y: 186, width: 222, height: 154, fill: "#0a0e13"}, t2);
    var blob = S("ellipse", {cx: 352 + 0.22 * 222, cy: 186 + 0.72 * 154, rx: 0.075 * 222, ry: 0.19 * 154, fill: "#e8eef4"}, t2);
    var a2 = arrow(g, 596, 260, 628, 260);
    var t3 = panel(g, 636, 150, 284, 220, "3 · crop + resize 224²", C.red);
    S("rect", {x: 650, y: 186, width: 256, height: 154, fill: "#0c1116"}, t3);
    S("circle", {cx: 712, cy: 232, r: 20, fill: C.orange}, t3);
    S("rect", {x: 692, y: 256, width: 40, height: 66, rx: 14, fill: C.orange}, t3);
    S("rect", {x: 672, y: 200, width: 214, height: 128, fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "7 5"}, t3);
    var cap3 = TX(t3, 778, 352, "background → fill strategy (Fig. 4)", {fs: 11.5, fill: C.dim, anchor: "middle"});
    var pB = panel(g, 40, 392, 880, 78, "Why crop?");
    var b1 = TX(pB, 56, 428, "CLIP's image encoder eats 224×224 “photos” — the masked crop is the image-granularity interface to CLIP (Eq. 1).", {fs: 13, fill: C.sub});
    var b2 = TX(pB, 56, 452, "Masking erases the background so neighboring pixels cannot dilute the crop's embedding.", {fs: 13, fill: C.sub});
    return {
      update: function (t) {
        fade(t1, t, 0.02, 0.12);
        ovl.setAttribute("fill-opacity", 0.15 + 0.2 * ease(seg(t, 0.1, 0.25)));
        fade(a1, t, 0.22, 0.3); fade(t2, t, 0.28, 0.4);
        blob.setAttribute("ry", 0.19 * 154 * ease(seg(t, 0.34, 0.5)));
        fade(a2, t, 0.5, 0.58); fade(t3, t, 0.56, 0.68); fade(cap3, t, 0.7, 0.78);
        fade(pB, t, 0.78, 0.86); fade(b1, t, 0.82, 0.9); fade(b2, t, 0.86, 0.94);
      }
    };
  }

  /* ---- Step 3: CLIP scores the crop ---- */
  function buildCLIP(g) {
    heading(g, "Step 3 — CLIP scores the crop against text prompts (training-free)");
    var pF = panel(g, 40, 138, 880, 46, null);
    TX(pF, 480, 168, "C_i(A_fg) = softmax_i( cos( E_vis(A_fg), E_txt(C_i) ) / τ ),    τ = 100      (Eq. 1)", {fs: 15.5, anchor: "middle", fill: C.ink});
    var pL = panel(g, 40, 200, 210, 260, "crop A_fg");
    S("rect", {x: 54, y: 236, width: 182, height: 170, fill: "#0c1116"}, pL);
    S("circle", {cx: 116, cy: 292, r: 22, fill: C.orange}, pL);
    S("rect", {x: 94, y: 318, width: 44, height: 72, rx: 15, fill: C.orange}, pL);
    TX(pL, 145, 436, "224 × 224", {fs: 12.5, fill: C.dim, anchor: "middle"});
    var a1 = arrow(g, 256, 330, 300, 330);
    var pR = panel(g, 306, 200, 614, 260, "cos(E_crop, E_prompt) → softmax, τ = 100", C.blue);
    var rows = [
      {p: "a photo of a person", v: 0.72, col: C.teal},
      {p: "a photo of a road", v: 0.16, col: C.blue},
      {p: "a photo of a building", v: 0.09, col: C.orange},
      {p: "a photo of a cow", v: 0.03, col: C.dim}
    ];
    var bars = [], labs = [], vals = [];
    for (var i = 0; i < rows.length; i++) {
      var y = 252 + i * 44;
      labs.push(TX(pR, 322, y + 13, rows[i].p, {fs: 13, fill: C.sub}));
      bars.push(hbar(pR, 520, y, 300, 17, rows[i].col));
      vals.push(TX(pR, 832, y + 13, rows[i].v.toFixed(2), {fs: 12.5, fill: rows[i].col}));
    }
    var note = TX(pR, 322, 444, "any class name works — no classifier columns were trained", {fs: 12.5, fill: C.sub});
    return {
      update: function (t) {
        fade(pF, t, 0.02, 0.1);
        fade(pL, t, 0.08, 0.16); fade(a1, t, 0.16, 0.24); fade(pR, t, 0.2, 0.28);
        for (var i = 0; i < rows.length; i++) {
          var e = ease(seg(t, 0.3 + i * 0.11, 0.44 + i * 0.11));
          fade(labs[i], t, 0.3 + i * 0.11, 0.38 + i * 0.11);
          bars[i].setAttribute("width", rows[i].v / 0.8 * bars[i]._w * e);
          fade(vals[i], t, 0.4 + i * 0.11, 0.48 + i * 0.11);
        }
        fade(note, t, 0.8, 0.9);
      }
    };
  }
  /* ---- Step 4: ensemble of two CLIP-usage paths ---- */
  function buildEnsemble(g) {
    heading(g, "Step 4 — two complementary paths; the ensemble wins on both halves");
    var cA = chip(g, 60, 142, 330, 26, "A · CLIP path — training-free, any class name", C.teal);
    var cB = chip(g, 410, 142, 340, 26, "B · retrained encoder — CLIP-text weights frozen", C.blue);
    var pA = panel(g, 80, 190, 800, 190, "hIoU on COCO Stuff zero-shot (Table 7)");
    var rows = [
      {n: "B alone — retrained encoder", v: 8.7, col: C.red},
      {n: "A alone — CLIP encoder", v: 28.2, col: C.blue},
      {n: "Ensemble A + B", v: 37.8, col: C.teal}
    ];
    var bars = [], labs = [], vals = [];
    for (var i = 0; i < rows.length; i++) {
      var y = 236 + i * 46;
      labs.push(TX(pA, 96, y + 14, rows[i].n, {fs: 12.5, fill: C.sub}));
      bars.push(hbar(pA, 390, y, 340, 18, rows[i].col));
      vals.push(TX(pA, 742, y + 14, rows[i].v.toFixed(1), {fs: 13, w: 700, fill: rows[i].col}));
    }
    var pB = panel(g, 80, 398, 800, 72, "Why the ensemble works");
    var b1 = TX(pB, 96, 442, "B fits the seen-class statistics but collapses on unseen names; A reaches any name but is weaker overall.", {fs: 13, fill: C.sub});
    var b2 = TX(pB, 96, 460, "averaging the two paths covers both — 8.7 / 28.2 → 37.8 hIoU.", {fs: 13, fill: C.teal});
    return {
      update: function (t) {
        fade(cA, t, 0.02, 0.1); fade(cB, t, 0.08, 0.16); fade(pA, t, 0.12, 0.2);
        for (var i = 0; i < rows.length; i++) {
          var a = 0.2 + i * 0.14;
          fade(labs[i], t, a, a + 0.08);
          bars[i].setAttribute("width", rows[i].v / 40 * bars[i]._w * ease(seg(t, a, a + 0.18)));
          fade(vals[i], t, a + 0.1, a + 0.18);
        }
        fade(pB, t, 0.66, 0.74); fade(b1, t, 0.72, 0.82); fade(b2, t, 0.8, 0.9);
      }
    };
  }

  /* ---- Step 5: per-pixel assembly ---- */
  function buildAssembly(g) {
    heading(g, "Step 5 — overlapping proposals vote per pixel (Eq. 2)");
    var pL = panel(g, 40, 140, 320, 330, "overlapping proposals");
    var sc = drawScene(pL, 54, 176, 292, 203);
    var mR = S("polygon", {points: sc.m.road, fill: C.orange, "fill-opacity": 0, stroke: C.orange, "stroke-width": 1.5, "stroke-opacity": 0}, pL);
    var mP = S("ellipse", {cx: sc.m.person.cx, cy: sc.m.person.cy, rx: sc.m.person.rx, ry: sc.m.person.ry, fill: C.teal, "fill-opacity": 0, stroke: C.teal, "stroke-width": 1.5, "stroke-opacity": 0}, pL);
    var lg1 = chip(pL, 54, 414, 120, 20, "person", C.teal);
    var lg2 = chip(pL, 184, 414, 120, 20, "road", C.orange);
    var a1 = arrow(g, 362, 300, 376, 300);
    var pM = panel(g, 382, 210, 216, 190, "Eq. 2 — coverage vote");
    var f1 = TX(pM, 490, 266, "C_i(q) =", {fs: 17, anchor: "middle"});
    var f2 = TX(pM, 490, 294, "Σ_k M_k(q) · C_k(i)", {fs: 14.5, anchor: "middle", fill: C.sub});
    var fl = S("rect", {x: 410, y: 302, width: 160, height: 1.5, fill: C.sub}, pM);
    var f3 = TX(pM, 490, 326, "Σ_k M_k(q)", {fs: 14.5, anchor: "middle", fill: C.sub});
    var f4 = TX(pM, 490, 366, "weighted by coverage", {fs: 11.5, anchor: "middle", fill: C.dim});
    var a2 = arrow(g, 600, 300, 614, 300);
    var pR = panel(g, 620, 140, 300, 330, "final map (argmax)");
    var mx = 634, my = 176, mw = 272, mh = 189;
    S("rect", {x: mx, y: my, width: mw, height: mh, fill: "#101822"}, pR);
    var gy = my + 0.63 * mh;
    S("rect", {x: mx, y: gy, width: mw, height: my + mh - gy, fill: "#151f2a"}, pR);
    var rRoad = S("polygon", {points: (mx + 0.32 * mw) + "," + (my + mh) + " " + (mx + 0.68 * mw) + "," + (my + mh) + " " + (mx + 0.58 * mw) + "," + gy + " " + (mx + 0.42 * mw) + "," + gy, fill: C.orange, "fill-opacity": 0.85}, pR);
    var rBld = S("rect", {x: mx + 0.72 * mw, y: my + 0.30 * mh, width: 0.20 * mw, height: 0.33 * mh, fill: C.blue, "fill-opacity": 0.85}, pR);
    var rPer = S("g", {opacity: 0}, pR);
    S("circle", {cx: mx + 0.22 * mw, cy: my + 0.55 * mh, r: 0.032 * mw, fill: C.teal}, rPer);
    S("rect", {x: mx + 0.194 * mw, y: my + 0.585 * mh, width: 0.052 * mw, height: 0.20 * mh, rx: 0.02 * mw, fill: C.teal}, rPer);
    var lb1 = TX(pR, 634, 396, "teal = person · orange = road", {fs: 11.5, fill: C.sub});
    var lb2 = TX(pR, 634, 414, "blue = building · dark = background", {fs: 11.5, fill: C.sub});
    return {
      update: function (t) {
        var e1 = ease(seg(t, 0.05, 0.18));
        mR.setAttribute("fill-opacity", 0.25 * e1); mR.setAttribute("stroke-opacity", e1);
        var e2 = ease(seg(t, 0.16, 0.3));
        mP.setAttribute("fill-opacity", 0.3 * e2); mP.setAttribute("stroke-opacity", e2);
        fade(lg1, t, 0.2, 0.28); fade(lg2, t, 0.24, 0.32);
        fade(a1, t, 0.3, 0.38); fade(pM, t, 0.32, 0.4);
        fade(f1, t, 0.36, 0.44); fade(f2, t, 0.4, 0.48); fade(fl, t, 0.44, 0.5); fade(f3, t, 0.46, 0.54); fade(f4, t, 0.5, 0.56);
        fade(a2, t, 0.5, 0.56); fade(pR, t, 0.52, 0.58);
        rRoad.setAttribute("fill-opacity", 0.85 * ease(seg(t, 0.56, 0.68)));
        rBld.setAttribute("fill-opacity", 0.85 * ease(seg(t, 0.66, 0.78)));
        rPer.setAttribute("opacity", ease(seg(t, 0.76, 0.88)));
        fade(lb1, t, 0.84, 0.9); fade(lb2, t, 0.87, 0.93);
      }
    };
  }

  /* ---- Step 6: results ---- */
  function buildResults(g) {
    heading(g, "Step 6 — train on COCO Stuff, test elsewhere: large gains, no fine-tuning");
    var pA = panel(g, 60, 140, 840, 224, "mIoU — FCN-style baseline vs Ours (Table 1)");
    S("rect", {x: 690, y: 152, width: 12, height: 12, fill: "#3a4757"}, pA);
    TX(pA, 708, 162, "baseline", {fs: 11.5, fill: C.dim});
    S("rect", {x: 780, y: 152, width: 12, height: 12, fill: C.teal}, pA);
    TX(pA, 798, 162, "ours", {fs: 11.5, fill: C.dim});
    var groups = [
      {n: "Cityscapes", a: 21.4, b: 34.5, d: "+13.1"},
      {n: "Pascal Context", a: 28.2, b: 47.7, d: "+19.6"},
      {n: "ADE20K (150)", a: 14.9, b: 20.5, d: "+5.6"},
      {n: "ADE20K (847)", a: 4.1, b: 7.0, d: "+2.9"}
    ];
    var base = 310, sc2 = 2.6;
    var barsA = [], barsB = [], vA = [], vB = [], vD = [], names = [];
    for (var i = 0; i < groups.length; i++) {
      var cx = 200 + i * 190;
      var ha = groups[i].a * sc2, hb = groups[i].b * sc2;
      barsA.push(S("rect", {x: cx - 50, y: base, width: 46, height: 0, rx: 3, fill: "#3a4757"}, pA));
      barsB.push(S("rect", {x: cx + 4, y: base, width: 46, height: 0, rx: 3, fill: C.teal}, pA));
      vA.push(TX(pA, cx - 27, base - ha - 7, groups[i].a.toFixed(1), {fs: 12.5, anchor: "middle", fill: C.dim}));
      vB.push(TX(pA, cx + 27, base - hb - 7, groups[i].b.toFixed(1), {fs: 12.5, w: 700, anchor: "middle", fill: C.teal}));
      vD.push(TX(pA, cx, 350, groups[i].d, {fs: 11.5, anchor: "middle", fill: C.teal}));
      names.push(TX(pA, cx, 330, groups[i].n, {fs: 12.5, anchor: "middle", fill: C.sub}));
    }
    var pB = panel(g, 60, 376, 840, 96, "zero-shot hIoU — no self-training");
    var z1 = TX(pB, 76, 426, "VOC 2012: 77.5 — +37.7 over CaGNet", {fs: 13.5, w: 700, fill: C.teal});
    var z2 = TX(pB, 76, 448, "COCO Stuff: 37.8 — +19.5 over CaGNet; prior best spans SPNet / ZS3 / CaGNet / STRICT", {fs: 13, fill: C.sub});
    var z3 = TX(pB, 76, 466, "self-training adds +1.8 → 79.3 and +3.7 → 41.5", {fs: 12, fill: C.dim});
    return {
      update: function (t) {
        for (var i = 0; i < groups.length; i++) {
          var a = 0.05 + i * 0.1;
          var ea = ease(seg(t, a, a + 0.12)), eb = ease(seg(t, a + 0.06, a + 0.18));
          barsA[i].setAttribute("height", groups[i].a * sc2 * ea);
          barsA[i].setAttribute("y", base - groups[i].a * sc2 * ea);
          barsB[i].setAttribute("height", groups[i].b * sc2 * eb);
          barsB[i].setAttribute("y", base - groups[i].b * sc2 * eb);
          fade(vA[i], t, a + 0.1, a + 0.16);
          fade(vB[i], t, a + 0.16, a + 0.22);
          fade(vD[i], t, a + 0.2, a + 0.26);
          fade(names[i], t, a, a + 0.08);
        }
        fade(pB, t, 0.62, 0.7); fade(z1, t, 0.68, 0.76); fade(z2, t, 0.74, 0.82); fade(z3, t, 0.8, 0.88);
      }
    };
  }

  var svg, style, g, footerTx, indTx, capTx, playBtn, playing = false, raf = 0, t0 = 0, stepIx = 0;
  var current = null;
  var STEPS = [];

  step("MaskFormer, trained only on the seen classes, emits ~100 class-agnostic mask proposals — no classifier columns are involved.",
    "stage 1 — proposals (Table 6: the generator itself transfers across datasets)", buildProposals);
  step("Binarize a proposal, erase its background, crop to the foreground and resize to 224×224 — a square image CLIP can eat.",
    "stage 2a — crop & mask → CLIP input", buildCrop);
  step("The crop embedding is matched against text prompts by cosine similarity and softmaxed with τ = 100 (Eq. 1) — training-free, any class name.",
    "stage 2b — CLIP scores the crop (path A)", buildCLIP);
  step("A frozen-CLIP path and an encoder retrained with frozen CLIP-text weights are complementary: 8.7 / 28.2 hIoU alone, 37.8 together (Table 7).",
    "stage 2c — ensemble the two paths", buildEnsemble);
  step("Overlapping proposals vote per pixel: coverage-weighted average of class scores (Eq. 2); the argmax becomes the label.",
    "stage 3 — assemble the segmentation map", buildAssembly);
  step("Cross-dataset mIoU beats the FCN-style baseline by up to +19.6; zero-shot hIoU 77.5 (VOC) and 37.8 (COCO Stuff) without self-training.",
    "results — Tables 1–3", buildResults);

  function show(ix) {
    stepIx = clamp(ix, 0, STEPS.length - 1);
    while (g.firstChild) g.removeChild(g.firstChild);
    S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, g);
    S("line", {x1: 0, y1: 496, x2: 960, y2: 496, stroke: C.line, "stroke-width": 1}, g);
    TX(g, 40, 54, TITLE, {fs: 27, w: 800});
    TX(g, 40, 84, SUBTITLE, {fs: 17, fill: C.sub});
    current = STEPS[stepIx].build(g);
    footerTx = TX(g, 40, 522, STEPS[stepIx].footer, {fs: 14, fill: C.dim});
    indTx.textContent = (stepIx + 1) + " / " + STEPS.length;
    capTx.textContent = STEPS[stepIx].caption;
    t0 = 0;
    if (!playing) current.update(1);
  }

  function frame(now) {
    if (!t0) t0 = now;
    var t = clamp((now - t0) / DUR, 0, 1);
    if (current) current.update(playing ? t : 1);
    if (playing && t >= 1) {
      if (now - t0 > DUR + HOLD) {
        if (stepIx < STEPS.length - 1) show(stepIx + 1);
        else { playing = false; playBtn.textContent = "Play"; }
      }
    }
    raf = requestAnimationFrame(frame);
  }

  var CSS = ".pwa-wrap{background:#0e1217;border-radius:12px;overflow:hidden}" +
    ".pwa-cap{padding:8px 40px;font-size:14px;color:#9aa8b6;min-height:20px}" +
    ".pwa-ctl{display:flex;gap:8px;padding:4px 40px 16px;align-items:center}" +
    ".pwa-ctl button{background:#1a2330;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:4px 14px;font-size:13px;cursor:pointer}" +
    ".pwa-ind{font-size:12px;color:#66737f;margin-left:auto}";

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    var wrap = document.createElement("div");
    wrap.className = "pwa-wrap";
    svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    var defs = S("defs", {}, svg);
    var mk = S("marker", {id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"}, defs);
    S("path", {d: "M 0 0 L 10 5 L 0 10 z", fill: C.dim}, mk);
    g = S("g", {}, svg);
    wrap.appendChild(svg);
    var capEl = document.createElement("div");
    capEl.className = "pwa-cap";
    capTx = capEl;
    wrap.appendChild(capEl);
    var ctlEl = document.createElement("div");
    ctlEl.className = "pwa-ctl";
    var prevBtn = document.createElement("button"); prevBtn.textContent = "Prev";
    playBtn = document.createElement("button"); playBtn.textContent = "Play";
    var nextBtn = document.createElement("button"); nextBtn.textContent = "Next";
    var ind = document.createElement("span"); ind.className = "pwa-ind"; indTx = ind;
    ctlEl.appendChild(prevBtn); ctlEl.appendChild(playBtn); ctlEl.appendChild(nextBtn); ctlEl.appendChild(ind);
    wrap.appendChild(ctlEl);
    el.appendChild(wrap);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var q = new URLSearchParams(location.search).get("step");
    playing = !reduced && !q;
    show(q ? parseInt(q, 10) - 1 : 0);
    prevBtn.onclick = function () { show(stepIx - 1); };
    nextBtn.onclick = function () { show(stepIx + 1); };
    playBtn.onclick = function () {
      playing = !playing;
      playBtn.textContent = playing ? "Pause" : "Play";
      if (playing) t0 = 0;
    };
    raf = requestAnimationFrame(frame);
    function destroy() {
      cancelAnimationFrame(raf);
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      if (style.parentNode) style.parentNode.removeChild(style);
      el._pwaDestroy = null;
    }
    el._pwaDestroy = destroy;
    return {destroy: destroy};
  }

  window.PaperAnim = {mount: mount};
})();