/* YOLO9000 animation — six scenes: Table 2 ladder, speed/accuracy frontier, priors, WordTree, joint training, headline. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", { x: x, y: y }, parent);
    t.textContent = str;
    var a = { fill: C.sub, "font-size": 16 };
    for (var k in (attrs || {})) a[k] = attrs[k];
    for (var k2 in a) t.setAttribute(k2, a[k2]);
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var lines = String(label).split("\n");
    var lh = (fs || 12.5) + 4;
    var y0 = y + h / 2 + 5 - (lines.length - 1) * lh / 2;
    var ts = [];
    for (var i = 0; i < lines.length; i++) {
      ts.push(TX(g, x + w / 2, y0 + i * lh, lines[i], { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 }));
    }
    return [r, ts];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }
  /* one bar in a bar chart; grows from baseline */
  function bar(g, x, baseY, w, col, val, maxV, maxH, txt) {
    var r = S("rect", { x: x, y: baseY, width: w, height: 0, fill: col, rx: 2, opacity: 0 }, g);
    var vt = TX(g, x + w / 2, baseY - 6, txt != null ? txt : String(val), { "font-size": 12, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    var h = val / maxV * maxH;
    function set(e) {
      var hh = h * ease(e);
      r.setAttribute("height", hh);
      r.setAttribute("y", baseY - hh);
      vt.setAttribute("y", baseY - hh - 6);
    }
    return { rect: r, val: vt, set: set };
  }
  /* Scene 1 — Table 2 ladder: YOLO -> YOLOv2 mAP progression */
  step("Table 2: nine design changes, each lifting VOC 2007 mAP", "Source: Table 2 — the path from YOLO to YOLOv2", function (g) {
    var vals = [63.4, 65.8, 69.5, 69.2, 69.6, 74.4, 75.4, 76.8, 78.6];
    var labs = ["YOLO", "+batch\nnorm", "+high-res\nclassifier", "+fully\nconv.", "+Darknet-19", "+priors +\ndirect loc", "+pass-\nthrough", "+multi-\nscale", "+hi-res\ndetector"];
    var baseY = 420, minV = 55, span = 25, maxH = 270;
    var hd = TX(g, 490, 118, "VOC 2007 test mAP — from YOLO to YOLOv2", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var grid = [];
    [60, 65, 70, 75, 80].forEach(function (v) {
      var y = baseY - (v - minV) / span * maxH;
      grid.push(S("line", { x1: 60, y1: y, x2: 920, y2: y, stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
      grid.push(TX(g, 52, y + 4, String(v), { "font-size": 10, fill: C.dim, "text-anchor": "end", opacity: 0 }));
    });
    var bars = [], lbls = [];
    vals.forEach(function (v, i) {
      var x = 75 + i * 94;
      bars.push(bar(g, x, baseY, 56, i === 0 ? C.red : (i === 8 ? C.teal : C.blue), v - minV, span, maxH, String(v)));
      var t1 = TX(g, x + 28, 442, labs[i].split("\n")[0], { "font-size": 10, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var t2 = labs[i].indexOf("\n") >= 0 ? TX(g, x + 28, 455, labs[i].split("\n")[1], { "font-size": 10, fill: C.sub, "text-anchor": "middle", opacity: 0 }) : null;
      lbls.push(t2 ? [t1, t2] : t1);
    });
    return {
      update: function (e) {
        show([hd, grid], e > 0.02 ? 1 : 0);
        bars.forEach(function (b, i) {
          var s = 0.06 + i * 0.085;
          show(b.rect, e > s ? 1 : 0);
          b.set(clamp((e - s) / 0.25, 0, 1));
          show(b.val, e > s + 0.15 ? 1 : 0);
          show(lbls[i], e > s ? 1 : 0);
        });
      }
    };
  });

  /* Scene 2 — accuracy vs speed frontier (Table 3 / Figure 4) */
  step("Speed–accuracy frontier on VOC 2007 test", "Source: Table 3 and Figure 4 — one Titan X", function (g) {
    var X = function (f) { return 100 + f / 70 * 780; };
    var Y = function (m) { return 430 - (m - 60) / 20 * 280; };
    var hd = TX(g, 490, 118, "Higher is better: mAP vs frames per second", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var grid = [];
    [0, 10, 20, 30, 40, 50, 60, 70].forEach(function (f) {
      grid.push(S("line", { x1: X(f), y1: 140, x2: X(f), y2: 430, stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
      grid.push(TX(g, X(f), 448, String(f), { "font-size": 10, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
    });
    [60, 65, 70, 75, 80].forEach(function (m) {
      grid.push(S("line", { x1: 100, y1: Y(m), x2: 880, y2: Y(m), stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
      grid.push(TX(g, 92, Y(m) + 4, String(m), { "font-size": 10, fill: C.dim, "text-anchor": "end", opacity: 0 }));
    });
    grid.push(TX(g, 490, 474, "FPS (Titan X)", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    var pts = [
      { n: "YOLO", f: 45, m: 63.4, c: C.red, dx: 12, dy: -10, an: "start" },
      { n: "Faster R-CNN VGG-16", f: 7, m: 73.2, c: C.dim, dx: 12, dy: 4, an: "start" },
      { n: "Faster R-CNN ResNet-101", f: 5, m: 76.4, c: C.dim, dx: 12, dy: 20, an: "start" },
      { n: "SSD300", f: 46, m: 74.3, c: C.blue, dx: 12, dy: 16, an: "start" },
      { n: "SSD500", f: 19, m: 76.8, c: C.blue, dx: 12, dy: -8, an: "start" },
      { n: "YOLOv2 416×416 · 67 FPS", f: 67, m: 76.8, c: C.teal, dx: -14, dy: -12, an: "end" },
      { n: "YOLOv2 544×544 · 78.6", f: 40, m: 78.6, c: C.teal, dx: -14, dy: -10, an: "end" }
    ];
    var dots = pts.map(function (p) {
      var c = S("circle", { cx: X(p.f), cy: Y(p.m), r: 7, fill: p.c, opacity: 0 }, g);
      var l = TX(g, X(p.f) + p.dx, Y(p.m) + p.dy, p.n, { "font-size": 11.5, "font-weight": 700, fill: p.c, "text-anchor": p.an, opacity: 0 });
      return [c, l];
    });
    return {
      update: function (e) {
        show([hd, grid], e > 0.02 ? 1 : 0);
        dots.forEach(function (d, i) {
          var s = 0.08 + i * 0.1;
          show(d, e > s ? 1 : 0);
        });
      }
    };
  });

  /* Scene 3 — dimension priors + direct location prediction */
  step("Dimension priors and direct location prediction", "Source: Section 'Better' — Figure 3 and Table 1", function (g) {
    var priors = [[10, 84, 22, 44], [46, 96, 52, 32], [92, 70, 26, 58], [16, 20, 58, 36], [96, 24, 32, 40]];
    var t1 = TX(g, 160, 150, "k-means dimension priors", { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var cellL = S("rect", { x: 90, y: 170, width: 140, height: 140, rx: 6, fill: "none", stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g);
    var pR = priors.map(function (p) {
      return S("rect", { x: 90 + p[0], y: 170 + p[1], width: p[2], height: p[3], rx: 3, fill: "none", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g);
    });
    var st1 = TX(g, 160, 344, "5 cluster centroids do the job of", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var st2 = TX(g, 160, 362, "9 hand-picked anchors", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var st3 = TX(g, 160, 388, "avg IOU:  k=5 → 61.0   vs   60.9", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var t2 = TX(g, 480, 150, "Direct location prediction", { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var cellM = S("rect", { x: 410, y: 170, width: 140, height: 140, rx: 6, fill: "none", stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g);
    var pred = S("rect", { x: 448, y: 218, width: 66, height: 46, rx: 3, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
    var cross = [
      S("line", { x1: 476, y1: 236, x2: 484, y2: 244, stroke: C.red, "stroke-width": 2, opacity: 0 }, g),
      S("line", { x1: 484, y1: 236, x2: 476, y2: 244, stroke: C.red, "stroke-width": 2, opacity: 0 }, g)
    ];
    var eqs = [
      TX(g, 480, 348, "bx = σ(tx) + cx", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }),
      TX(g, 480, 372, "bw = pw · exp(tw)", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 })
    ];
    var t3 = TX(g, 780, 150, "Why it works", { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var whys = [
      TX(g, 780, 196, "σ keeps box centers inside", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }),
      TX(g, 780, 214, "their grid cell — offsets,", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }),
      TX(g, 780, 232, "never absolute coordinates", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }),
      TX(g, 780, 274, "exp keeps widths positive,", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }),
      TX(g, 780, 292, "always anchored to priors", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }),
      TX(g, 780, 334, "VOC + COCO priors favor", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }),
      TX(g, 780, 352, "thinner, taller boxes", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 })
    ];
    return {
      update: function (e) {
        show([t1, cellL], e > 0.02 ? 1 : 0);
        show(pR, e > 0.1 ? 1 : 0);
        show([st1, st2], e > 0.2 ? 1 : 0);
        show(st3, e > 0.3 ? 1 : 0);
        show([t2, cellM], e > 0.4 ? 1 : 0);
        show(pred, e > 0.5 ? 1 : 0);
        show(cross, e > 0.55 ? 1 : 0);
        show(eqs, e > 0.62 ? 1 : 0);
        show([t3, whys], e > 0.72 ? 1 : 0);
      }
    };
  });

  /* Scene 4 — WordTree hierarchical softmax */
  step("WordTree: a softmax at every node, over children only", "Source: Section 'Stronger' — WordNet hierarchy", function (g) {
    var chain = ["physical object", "animal", "mammal", "dog", "terrier", "Norfolk terrier"];
    var nodes = [], arrows = [];
    chain.forEach(function (name, i) {
      var y = 108 + i * 60;
      var leaf = i === chain.length - 1;
      nodes.push(box(g, 105, y, 190, 34, name, leaf ? C.teal : (i === 0 ? C.sub : C.blue), 12.5));
      if (i > 0) arrows.push(arrow(g, 200, y - 26, 200, y - 2, C.dim));
    });
    var sibs = [
      box(g, 340, 172, 100, 28, "plant", C.dim, 11.5),
      box(g, 340, 232, 100, 28, "bird", C.dim, 11.5),
      box(g, 340, 292, 100, 28, "cat", C.dim, 11.5)
    ];
    var hd = TX(g, 700, 122, "Probability = product down the path", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var fml = [
      TX(g, 520, 172, "Pr(Norfolk terrier)  =", { "font-size": 13.5, "font-weight": 700, fill: C.ink, opacity: 0 }),
      TX(g, 540, 200, "Pr(norfolk terrier | terrier)", { "font-size": 13, fill: C.sub, opacity: 0 }),
      TX(g, 540, 226, "×  Pr(terrier | dog)", { "font-size": 13, fill: C.sub, opacity: 0 }),
      TX(g, 540, 252, "×  Pr(dog | mammal)", { "font-size": 13, fill: C.sub, opacity: 0 }),
      TX(g, 540, 278, "×  Pr(mammal | animal)", { "font-size": 13, fill: C.sub, opacity: 0 }),
      TX(g, 540, 304, "×  Pr(animal | physical object)", { "font-size": 13, fill: C.sub, opacity: 0 })
    ];
    var note = [
      TX(g, 520, 368, "Label too fine? Ancestors still carry", { "font-size": 12.5, fill: C.orange, opacity: 0 }),
      TX(g, 520, 388, "the probability — no crash, just coarser guesses.", { "font-size": 12.5, fill: C.orange, opacity: 0 })
    ];
    var sibsL = TX(g, 390, 152, "co-hyponyms share one softmax", { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (e) {
        nodes.forEach(function (n, i) {
          var s = 0.04 + i * 0.1;
          show(n, e > s ? 1 : 0);
          if (arrows[i - 1]) show(arrows[i - 1], e > s ? 1 : 0);
        });
        show(sibs, e > 0.5 ? 1 : 0);
        show(sibsL, e > 0.5 ? 1 : 0);
        show(hd, e > 0.14 ? 1 : 0);
        fml.forEach(function (f, i) { show(f, e > 0.2 + i * 0.08 ? 1 : 0); });
        show(note, e > 0.75 ? 1 : 0);
      }
    };
  });

  /* Scene 5 — joint classification + detection training */
  step("Joint training: detection boxes + classification labels", "Source: Section 'Stronger' — joint classification and detection", function (g) {
    var b1 = box(g, 90, 120, 240, 62, "COCO detection\nlabeled boxes + classes", C.blue, 13);
    var b2 = box(g, 630, 120, 240, 62, "ImageNet classification\ntop 9,000 classes", C.blue, 13);
    var a1 = arrow(g, 230, 182, 420, 252, C.dim);
    var a2 = arrow(g, 730, 182, 545, 252, C.dim);
    var b3 = box(g, 355, 252, 250, 62, "shared YOLOv2 detector\n3 priors instead of 5", C.teal, 13);
    var a3 = arrow(g, 480, 314, 480, 372, C.dim);
    var b4 = box(g, 315, 372, 330, 74, "gated losses\ndetection loss: normal backprop\nclassification loss: only at or\nabove the label's tree level", C.orange, 12);
    var chip1 = box(g, 90, 388, 190, 42, "oversample COCO\nso ImageNet is only 4:1", C.sub, 11.5);
    var chip2 = box(g, 680, 388, 190, 42, "combined WordTree:\n9,418 classes", C.sub, 11.5);
    var ex = TX(g, 480, 480, "label “dog” → no error pushed onto “German Shepherd” vs “Golden Retriever”", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (e) {
        show([b1, b2], e > 0.04 ? 1 : 0);
        show(a1, e > 0.2 ? 1 : 0);
        show(a2, e > 0.26 ? 1 : 0);
        show(b3, e > 0.32 ? 1 : 0);
        show(a3, e > 0.48 ? 1 : 0);
        show(b4, e > 0.54 ? 1 : 0);
        show([chip1, chip2], e > 0.7 ? 1 : 0);
        show(ex, e > 0.8 ? 1 : 0);
      }
    };
  });

  /* Scene 6 — headline result */
  step("Headline: real-time detection of 9,418 categories", "Source: Section 'Stronger' — ImageNet detection validation", function (g) {
    var c1 = box(g, 80, 140, 380, 150, "", C.teal, 13);
    var n1 = TX(g, 270, 210, "19.7 mAP", { "font-size": 42, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var s1 = TX(g, 270, 244, "ImageNet detection val, all classes", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var c2 = box(g, 500, 140, 380, 150, "", C.orange, 13);
    var n2 = TX(g, 690, 210, "16.0 mAP", { "font-size": 42, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var s2 = TX(g, 690, 244, "on the 156 classes never seen in detection", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var note = [
      TX(g, 480, 350, "Only 44 of the 200 ImageNet classes have detection data —", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 }),
      TX(g, 480, 376, "YOLO9000 still predicts the other 156 through the WordTree.", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 })
    ];
    var sub = TX(g, 480, 410, "Trained jointly on COCO detection + ImageNet classification", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (e) {
        show(c1, e > 0.06 ? 1 : 0);
        show(n1, e > 0.14 ? 1 : 0);
        show(s1, e > 0.22 ? 1 : 0);
        show(c2, e > 0.36 ? 1 : 0);
        show(n2, e > 0.44 ? 1 : 0);
        show(s2, e > 0.52 ? 1 : 0);
        show(note, e > 0.66 ? 1 : 0);
        show(sub, e > 0.78 ? 1 : 0);
      }
    };
  });
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "YOLO9000: Better, Faster, Stronger", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "COCO + ImageNet → 9,418 real-time classes · CVPR 2016", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "\u25c0 Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next \u25b6";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();