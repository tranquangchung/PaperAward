/* PaperAward animation: sds-eccv2014 — Simultaneous Detection and Segmentation */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {bg:"#0e1217", ink:"#eef3f8", sub:"#9aa8b6", dim:"#66737f", line:"#27313d",
           teal:"#2dd4a7", red:"#f4587a", orange:"#f5a623", blue:"#5aa7f0"};
  var DUR = 2600, HOLD = 500;

  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, o) {
    o = o || {};
    var t = S("text", {x: x, y: y, fill: o.fill || C.ink, "font-size": o.fs || 16,
      "font-weight": o.w || 400, "text-anchor": o.anchor || "start",
      "font-family": "system-ui, sans-serif"}, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

  var svg, style, g, footerTx, indTx, capTx, playBtn, playing = false, raf = 0, t0 = 0, stepIx = 0;

  function heading(parent, str) {
    TX(parent, 480, 118, str, {fs: 20, w: 700, fill: C.sub, anchor: "middle"});
  }
  function panel(parent, x, y, w, h, title, col) {
    var p = S("g", {}, parent);
    S("rect", {x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22",
      stroke: C.line, "stroke-width": 1}, p);
    if (title) TX(p, x + 14, y + 24, title, {fs: 15, w: 700, fill: col || C.teal});
    return p;
  }
  function chip(parent, x, y, w, h, str, col) {
    S("rect", {x: x, y: y, width: w, height: h, rx: h / 2, fill: "#1a2330",
      stroke: col || C.line, "stroke-width": 1}, parent);
    TX(parent, x + w / 2, y + h / 2 + 4, str, {fs: 12, anchor: "middle", fill: col || C.sub});
  }
  function hbar(parent, x, y, w, h, frac, col) {
    S("rect", {x: x, y: y, width: w, height: h, rx: 3, fill: "#1a2330"}, parent);
    var f = S("rect", {x: x, y: y, width: 0, height: h, rx: 3, fill: col}, parent);
    f._w = w;
    return f;
  }
  function arrow(parent, x1, y1, x2, y2, col) {
    return S("line", {x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim,
      "stroke-width": 2, "marker-end": "url(#pwaArr)"}, parent);
  }

  /* deterministic pseudo-random per index */
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* tiny street scene used in steps 1, 4, 5 */
  function scene(parent, x, y, w, h) {
    var s = S("g", {}, parent);
    S("rect", {x: x, y: y, width: w, height: h, rx: 8, fill: "#101820",
      stroke: C.line}, s);
    S("rect", {x: x, y: y + h * 0.62, width: w, height: h * 0.38, fill: "#182230"}, s);
    S("rect", {x: x + w * 0.10, y: y + h * 0.40, width: w * 0.42, height: h * 0.24,
      rx: 6, fill: C.red, opacity: 0.85}, s);           /* car body */
    S("rect", {x: x + w * 0.17, y: y + h * 0.30, width: w * 0.26, height: h * 0.12,
      rx: 5, fill: C.red, opacity: 0.7}, s);            /* cabin */
    S("circle", {cx: x + w * 0.18, cy: y + h * 0.66, r: h * 0.055, fill: "#0b0f14",
      stroke: C.dim}, s);
    S("circle", {cx: x + w * 0.44, cy: y + h * 0.66, r: h * 0.055, fill: "#0b0f14",
      stroke: C.dim}, s);
    return s;
  }

  /* ---------- Step 1: MCG region proposals ---------- */
  function buildProposals(g) {
    heading(g, "One image → ~2000 masked region candidates from the MCG hierarchy");
    var pan = panel(g, 60, 140, 380, 320, "input image", C.teal);
    scene(pan, 90, 165, 320, 240);
    TX(pan, 90, 434, "detection must also return pixel masks — not boxes alone",
      {fs: 13, fill: C.dim});
    var pan2 = panel(g, 520, 140, 380, 320, "region proposals", C.orange);
    var regs = [];
    for (var i = 0; i < 26; i++) {
      var rw = 40 + rnd(i) * 110, rh = 30 + rnd(i + 40) * 90;
      var rx = 545 + rnd(i + 80) * (330 - rw * 0.4), ry = 170 + rnd(i + 120) * 240;
      rw = Math.min(rw, 870 - rx); rh = Math.min(rh, 440 - ry);
      if (rw < 30 || rh < 22) continue;
      var r = S("rect", {x: rx, y: ry, width: rw, height: rh, rx: 6,
        fill: i % 3 === 0 ? C.teal : "none", opacity: 0,
        stroke: i % 3 === 0 ? C.teal : C.dim, "stroke-width": 1.5,
        "stroke-dasharray": i % 3 === 0 ? "none" : "4 3"}, pan2);
      regs.push(r);
    }
    /* a few tight boxes around the car zone read as the winners */
    var win = S("g", {opacity: 0}, pan2);
    S("rect", {x: 585, y: 275, width: 130, height: 95, rx: 6, fill: "none",
      stroke: C.orange, "stroke-width": 2.5}, win);
    TX(win, 545, 268, "candidates that hug the car survive scoring",
      {fs: 12, fill: C.orange});
    return {
      update: function (t) {
        for (var i = 0; i < regs.length; i++)
          regs[i].setAttribute("opacity", 0.9 * ease(seg(t, i / regs.length * 0.55,
            i / regs.length * 0.55 + 0.3)));
        win.setAttribute("opacity", ease(seg(t, 0.62, 0.85)));
      }
    };
  }

  /* ---------- Step 2: two-pathway CNN features ---------- */
  function buildPathways(g) {
    heading(g, "One region, two views: the cropped box and the region's own mask");
    var pan = panel(g, 60, 140, 260, 320, "the region", C.teal);
    scene(pan, 75, 165, 230, 170);
    S("rect", {x: 96, y: 212, width: 118, height: 92, rx: 4, fill: "none",
      stroke: C.red, "stroke-width": 2.5}, pan);          /* bounding box */
    S("path", {d: "M 100 300 q 20 -30 55 -34 q 40 -4 58 30 q -10 26 -58 26 q -45 0 -55 -22 z",
      fill: C.blue, opacity: 0.30, stroke: C.blue, "stroke-width": 2}, pan); /* mask */
    TX(pan, 80, 360, "red box = bounding box view", {fs: 13, fill: C.red});
    TX(pan, 80, 382, "blue = foreground mask view", {fs: 13, fill: C.blue});
    /* box pathway */
    var pb = panel(g, 380, 140, 250, 150, "box pathway", C.red);
    var chainB = [];
    var namesB = ["conv1-b", "conv2-b", "conv3-b", "fc7-b"];
    for (var i = 0; i < 4; i++) {
      var b = S("g", {opacity: 0}, pb);
      S("rect", {x: 396 + i * 58, y: 205, width: 50, height: 30, rx: 6, fill: "#1a2330",
        stroke: C.red}, b);
      TX(b, 421 + i * 58, 224, namesB[i], {fs: 10, anchor: "middle", fill: C.red});
      if (i < 3) arrow(b, 446 + i * 58, 220, 454 + i * 58, 220, C.red);
      chainB.push(b);
    }
    TX(pb, 396, 268, "crop box → resize → 4096-D", {fs: 12, fill: C.dim});
    /* region pathway */
    var pr = panel(g, 380, 310, 250, 150, "region pathway", C.blue);
    var chainR = [];
    var namesR = ["conv1-r", "conv2-r", "conv3-r", "fc7-r"];
    for (var k = 0; k < 4; k++) {
      var b2 = S("g", {opacity: 0}, pr);
      S("rect", {x: 396 + k * 58, y: 375, width: 50, height: 30, rx: 6, fill: "#1a2330",
        stroke: C.blue}, b2);
      TX(b2, 421 + k * 58, 394, namesR[k], {fs: 10, anchor: "middle", fill: C.blue});
      if (k < 3) arrow(b2, 446 + k * 58, 390, 454 + k * 58, 390, C.blue);
      chainR.push(b2);
    }
    TX(pr, 396, 438, "mask the image, keep box shape", {fs: 12, fill: C.dim});
    /* concat */
    var pc = panel(g, 690, 140, 210, 320, "joint feature", C.orange);
    var cat = S("g", {opacity: 0}, pc);
    S("rect", {x: 720, y: 250, width: 150, height: 56, rx: 10, fill: "#1a2330",
      stroke: C.orange, "stroke-width": 2}, cat);
    TX(cat, 795, 274, "fc7-b ⊕ fc7-r", {fs: 15, w: 700, anchor: "middle", fill: C.orange});
    TX(cat, 795, 294, "concatenate → score", {fs: 12, anchor: "middle", fill: C.sub});
    arrow(pc, 630, 220, 720, 262, C.red);
    arrow(pc, 630, 390, 720, 292, C.blue);
    TX(pc, 710, 340, "each pathway is a full CNN;", {fs: 11.5, fill: C.dim});
    TX(pc, 710, 356, "the mask view sees shape,", {fs: 11.5, fill: C.dim});
    TX(pc, 710, 372, "the box view sees context", {fs: 11.5, fill: C.dim});
    return {
      update: function (t) {
        for (var i = 0; i < 4; i++) {
          chainB[i].setAttribute("opacity", ease(seg(t, i * 0.10, i * 0.10 + 0.18)));
          chainR[i].setAttribute("opacity", ease(seg(t, 0.05 + i * 0.10, 0.05 + i * 0.10 + 0.18)));
        }
        cat.setAttribute("opacity", ease(seg(t, 0.55, 0.8)));
      }
    };
  }

  /* ---------- Step 3: joint fine-tuning ---------- */
  function buildJoint(g) {
    heading(g, "Box net A and region net B are trained, then jointly fine-tuned as C");
    var pa = panel(g, 80, 150, 250, 130, "net A: boxes only", C.red);
    TX(pa, 100, 210, "4096-D box features → class scores", {fs: 13, fill: C.sub});
    TX(pa, 100, 232, "knows context: roads, sky, scale", {fs: 13, fill: C.dim});
    TX(pa, 100, 262, "initialize C from A and B", {fs: 12, fill: C.dim});
    var pb = panel(g, 80, 310, 250, 130, "net B: masks only", C.blue);
    TX(pb, 100, 370, "4096-D region features → class scores", {fs: 13, fill: C.sub});
    TX(pb, 100, 392, "knows shape: wheels, heads, wings", {fs: 13, fill: C.dim});
    TX(pb, 100, 422, "initialize C from A and B", {fs: 12, fill: C.dim});
    var pc = panel(g, 470, 220, 410, 190, "net C: two pathways, one loss", C.orange);
    var cb = S("g", {}, pc);
    S("rect", {x: 500, y: 260, width: 130, height: 34, rx: 8, fill: "#1a2330",
      stroke: C.red}, cb);
    TX(cb, 565, 282, "pathway b", {fs: 13, anchor: "middle", fill: C.red});
    var cr = S("g", {}, pc);
    S("rect", {x: 500, y: 316, width: 130, height: 34, rx: 8, fill: "#1a2330",
      stroke: C.blue}, cr);
    TX(cr, 565, 338, "pathway r", {fs: 13, anchor: "middle", fill: C.blue});
    var cc = S("g", {}, pc);
    S("rect", {x: 690, y: 288, width: 150, height: 34, rx: 8, fill: "#1a2330",
      stroke: C.orange, "stroke-width": 2}, cc);
    TX(cc, 765, 310, "joint score C", {fs: 13, anchor: "middle", fill: C.orange});
    arrow(pc, 630, 277, 690, 298, C.red);
    arrow(pc, 630, 333, 690, 312, C.blue);
    arrow(g, 330, 215, 500, 270, C.dim);
    arrow(g, 330, 375, 500, 340, C.dim);
    var glow = S("rect", {x: 470, y: 220, width: 410, height: 190, rx: 12,
      fill: "none", stroke: C.teal, "stroke-width": 3, opacity: 0}, g);
    TX(g, 480, 452, "fine-tune all layers together on the union of box and mask labels",
      {fs: 14, anchor: "middle", fill: C.teal, opacity: 0});
    var note = g.lastChild;
    return {
      update: function (t) {
        var gp = ease(seg(t, 0.45, 0.75));
        glow.setAttribute("opacity", 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 12)) * gp);
        note.setAttribute("opacity", ease(seg(t, 0.6, 0.85)));
      }
    };
  }

  /* ---------- Step 4: MIL scoring + strict NMS ---------- */
  function buildDetect(g) {
    heading(g, "An MIL-style SVM scores proposals; strict NMS kills pixel-overlapping dupes");
    var pan = panel(g, 60, 140, 380, 320, "proposals on the image", C.teal);
    scene(pan, 90, 165, 320, 240);
    var boxes = [
      {x: 118, y: 258, w: 112, h: 84, s: 0.92, dup: false, lx: 196, ly: 252},
      {x: 112, y: 250, w: 120, h: 92, s: 0.89, dup: true, lx: 112, ly: 244},
      {x: 126, y: 264, w: 104, h: 76, s: 0.81, dup: true, lx: 126, ly: 356},
      {x: 260, y: 200, w: 90, h: 70, s: 0.44, dup: false, lx: 264, ly: 194}
    ];
    var bxs = [];
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      var bg = S("g", {opacity: 0}, pan);
      S("rect", {x: b.x, y: b.y, width: b.w, height: b.h, rx: 4, fill: "none",
        stroke: b.dup ? C.dim : C.teal, "stroke-width": 2.5}, bg);
      TX(bg, b.lx, b.ly, b.s.toFixed(2), {fs: 12, w: 700,
        fill: b.dup ? C.dim : C.teal});
      bxs.push(bg);
    }
    TX(pan, 90, 434, "positive if >50% of the region overlaps ground truth",
      {fs: 13, fill: C.dim});
    var pan2 = panel(g, 520, 140, 380, 320, "strict NMS (pixel overlap)", C.orange);
    TX(pan2, 540, 180, "keep the top-scoring box;", {fs: 14, fill: C.sub});
    TX(pan2, 540, 200, "discard any box whose mask overlaps", {fs: 14, fill: C.sub});
    TX(pan2, 540, 220, "kept boxes by even 1 pixel of GT-free area", {fs: 14, fill: C.sub});
    var kept = S("g", {opacity: 0}, pan2);
    S("rect", {x: 545, y: 250, width: 150, height: 110, rx: 8, fill: C.teal,
      opacity: 0.18, stroke: C.teal, "stroke-width": 2}, kept);
    TX(kept, 620, 300, "car @ 0.92", {fs: 14, w: 700, anchor: "middle", fill: C.teal});
    TX(kept, 620, 322, "one detection per object", {fs: 12, anchor: "middle", fill: C.sub});
    var killed = S("g", {opacity: 0}, pan2);
    var dead = [[730, 260], [730, 320]];
    for (var k = 0; k < 2; k++) {
      S("rect", {x: dead[k][0], y: dead[k][1], width: 130, height: 46, rx: 8,
        fill: "none", stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 4"}, killed);
      TX(killed, dead[k][0] + 65, dead[k][1] + 28, "dup " + (k === 0 ? "0.89" : "0.81") + " ✕",
        {fs: 13, anchor: "middle", fill: C.red});
    }
    TX(pan2, 540, 430, "unlike IoU-NMS, masks of one car cannot both survive",
      {fs: 13, fill: C.dim});
    return {
      update: function (t) {
        for (var i = 0; i < bxs.length; i++)
          bxs[i].setAttribute("opacity", ease(seg(t, i * 0.12, i * 0.12 + 0.2)));
        kept.setAttribute("opacity", ease(seg(t, 0.5, 0.7)));
        killed.setAttribute("opacity", ease(seg(t, 0.72, 0.9)));
      }
    };
  }

  /* ---------- Step 5: refinement ---------- */
  function buildRefine(g) {
    heading(g, "Refinement: a 10×10 foreground classifier snaps the mask to superpixels");
    var stages = [
      {x: 60,  t: "coarse",  c: C.orange},
      {x: 290, t: "project", c: C.blue},
      {x: 520, t: "final",   c: C.teal}
    ];
    for (var s = 0; s < 3; s++)
      panel(g, stages[s].x, 150, 210, 300, stages[s].t, stages[s].c);
    /* stage 1: 10x10 grid heat */
    var p1 = g.children[g.children.length - 3];
    var cells = [];
    for (var r = 0; r < 10; r++) for (var c = 0; c < 10; c++) {
      var inBody = r >= 3 && r <= 6 && c >= 2 && c <= 7;
      var f = S("rect", {x: 78 + c * 17, y: 178 + r * 17, width: 15, height: 15,
        rx: 2, fill: C.orange, opacity: 0}, p1);
      f._o = inBody ? 0.15 + 0.7 * rnd(r * 10 + c) : 0.04 + 0.06 * rnd(r * 10 + c);
      cells.push(f);
    }
    TX(p1, 78, 375, "linear model on box+mask", {fs: 12, fill: C.dim});
    TX(p1, 78, 393, "features: region, cell shape,", {fs: 12, fill: C.dim});
    TX(p1, 78, 411, "context — one per category", {fs: 12, fill: C.dim});
    /* stage 2: superpixel projection */
    var p2 = g.children[g.children.length - 2];
    var sup = [];
    var polys = [[320, 190, 70, 50], [320, 250, 45, 60], [375, 250, 60, 45],
      [320, 320, 90, 55], [420, 305, 40, 70], [330, 385, 60, 40]];
    for (var q = 0; q < polys.length; q++) {
      var pp = polys[q];
      var body = q === 0 || q === 3;
      var sp = S("rect", {x: pp[0], y: pp[1], width: pp[2], height: pp[3], rx: 10,
        fill: body ? C.teal : C.dim, opacity: 0, stroke: C.line}, p2);
      sp._o = body ? 0.5 : 0.12;
      sup.push(sp);
    }
    arrow(p2, 270, 300, 290, 300, C.dim);
    TX(p2, 305, 445, "majority vote per superpixel", {fs: 12, fill: C.dim});
    /* stage 3: clean mask */
    var p3 = g.children[g.children.length - 1];
    var mask = S("path", {d: "M 545 330 q 15 -60 60 -70 q 55 -12 85 22 q 18 22 5 48 q -15 30 -70 30 q -60 0 -80 -30 z",
      fill: C.teal, opacity: 0, stroke: C.teal, "stroke-width": 2}, p3);
    TX(p3, 540, 375, "thresholded, category-specific mask;", {fs: 12, fill: C.dim});
    TX(p3, 540, 393, "fills the train body, removes road", {fs: 12, fill: C.dim});
    TX(p3, 540, 411, "pixels inside the box", {fs: 12, fill: C.dim});
    return {
      update: function (t) {
        for (var i = 0; i < cells.length; i++)
          cells[i].setAttribute("opacity", cells[i]._o * ease(seg(t, i / cells.length * 0.5, i / cells.length * 0.5 + 0.3)));
        for (var q2 = 0; q2 < sup.length; q2++)
          sup[q2].setAttribute("opacity", sup[q2]._o * ease(seg(t, 0.4 + q2 * 0.05, 0.55 + q2 * 0.05)));
        mask.setAttribute("opacity", ease(seg(t, 0.75, 0.95)));
      }
    };
  }

  /* ---------- steps + player ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({caption: caption, footer: footer, build: build}); }
  step("Step 1 — MCG proposes ~2000 candidate regions per image; each carries a soft mask.",
    "region proposals", buildProposals);
  step("Step 2 — a region is described twice: CNN over the cropped box and CNN over the masked image.",
    "two-pathway features", buildPathways);
  step("Step 3 — box net A and region net B are pre-trained, then jointly fine-tuned into net C.",
    "joint fine-tuning", buildJoint);
  step("Step 4 — an MIL-style SVM labels positive bags; strict NMS keeps one box per object.",
    "scoring + strict NMS", buildDetect);
  step("Step 5 — a per-category 10×10 foreground classifier refines the mask onto superpixels.",
    "region refinement", buildRefine);
  step("Step 6 — every stage adds significant APr: 25.2 (O2P) → 49.7 (C+ref) mean on VOC 2010 val.",
    "results", buildResults);

  function show(ix) {
    stepIx = clamp(ix, 0, STEPS.length - 1);
    while (g.firstChild) g.removeChild(g.firstChild);
    S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, g);
    S("line", {x1: 0, y1: 496, x2: 960, y2: 496, stroke: C.line}, g);
    TX(g, 40, 54, "Simultaneous Detection and Segmentation (ECCV 2014)", {fs: 27, w: 800});
    TX(g, 40, 84, "MCG regions + two-pathway CNN + strict NMS + refinement = APr 49.7%", {fs: 17, fill: C.sub});
    current = STEPS[stepIx].build(g);
    footerTx = TX(g, 40, 522, STEPS[stepIx].footer, {fs: 14, fill: C.dim});
    indTx.textContent = (stepIx + 1) + " / " + STEPS.length;
    capTx.textContent = STEPS[stepIx].caption;
    t0 = 0;
    if (!playing) { current.update(1); }
  }
  var current = null;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!t0) t0 = now;
    var t = clamp((now - t0) / DUR, 0, 1);
    if (current) current.update(playing ? t : 1);
    if (playing && t >= 1) {
      if (now - t0 > DUR + HOLD) {
        if (stepIx < STEPS.length - 1) show(stepIx + 1);
        else { playing = false; playBtn.textContent = "Play"; }
      }
    }
  }
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    style = S("style", {}, null);
    style.textContent = ".pwa-wrap{font-family:system-ui,sans-serif;background:#0e1217;color:#eef3f8}" +
      ".pwa-cap{padding:8px 40px;font-size:14px;color:#9aa8b6;min-height:20px}" +
      ".pwa-ctl{display:flex;gap:8px;align-items:center;padding:4px 40px 16px}" +
      ".pwa-ctl button{background:#1a2330;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer}" +
      ".pwa-ind{margin-left:auto;font-size:13px;color:#66737f}";
    document.head.appendChild(style);
    var wrap = document.createElement("div");
    wrap.className = "pwa-wrap";
    svg = S("svg", {viewBox: "0 0 960 540", width: "100%", style: "display:block"});
    var defs = S("defs", {}, svg);
    var mk = S("marker", {id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5,
      markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"}, defs);
    S("path", {d: "M 0 0 L 10 5 L 0 10 z", fill: C.dim}, mk);
    g = S("g", {}, svg);
    wrap.appendChild(svg);
    var cap = document.createElement("div");
    cap.className = "pwa-cap";
    var ctlEl = document.createElement("div");
    ctlEl.className = "pwa-ctl";
    var prevBtn = document.createElement("button"); prevBtn.textContent = "Prev";
    playBtn = document.createElement("button"); playBtn.textContent = "Play";
    var nextBtn = document.createElement("button"); nextBtn.textContent = "Next";
    var ind = document.createElement("span"); ind.className = "pwa-ind";
    ctlEl.appendChild(prevBtn); ctlEl.appendChild(playBtn);
    ctlEl.appendChild(nextBtn); ctlEl.appendChild(ind);
    wrap.appendChild(cap); wrap.appendChild(ctlEl);
    el.appendChild(wrap);
    indTx = ind; capTx = cap;
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var q = new URLSearchParams(location.search).get("step");
    playing = !reduced && !q;
    show(q ? parseInt(q, 10) - 1 : 0);
    if (!playing) { playBtn.textContent = "Play"; }
    prevBtn.onclick = function () { show(stepIx - 1); };
    nextBtn.onclick = function () { show(stepIx + 1); };
    playBtn.onclick = function () {
      playing = !playing;
      playBtn.textContent = playing ? "Pause" : "Play";
      t0 = 0;
    };
    playBtn.textContent = playing ? "Pause" : "Play";
    raf = requestAnimationFrame(frame);
    function destroy() {
      cancelAnimationFrame(raf);
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (cap.parentNode) cap.parentNode.removeChild(cap);
      if (ctlEl.parentNode) ctlEl.parentNode.removeChild(ctlEl);
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      if (style.parentNode) style.parentNode.removeChild(style);
    }
    el._pwaDestroy = destroy;
    return {destroy: destroy};
  }

  /* ---------- Step 6: results ---------- */
  function buildResults(g) {
    heading(g, "Each component adds significant APr on PASCAL VOC 2010 val");
    var pan = panel(g, 80, 140, 800, 240, "mean APr (%) across the five classes", C.teal);
    var names = ["O2P", "A (box)", "B (region)", "C (joint)", "C + ref"];
    var vals = [25.2, 42.9, 47.0, 47.7, 49.7];
    var cols = [C.dim, C.red, C.blue, C.orange, C.teal];
    var bars = [], labs = [];
    for (var i = 0; i < 5; i++) {
      var x = 140 + i * 150;
      S("rect", {x: x, y: 180, width: 60, height: 160, rx: 4, fill: "#1a2330"}, pan);
      var vb = S("rect", {x: x, y: 340, width: 60, height: 0, rx: 4, fill: cols[i]}, pan);
      vb._h = 160; vb._v = vals[i];
      bars.push(vb);
      var lab = TX(pan, x + 30, 300, vals[i].toFixed(1), {fs: 14, w: 700, anchor: "middle",
        fill: cols[i], opacity: 0});
      labs.push(lab);
      TX(pan, x + 30, 362, names[i], {fs: 13, anchor: "middle", fill: C.sub});
    }
    var pan2 = panel(g, 80, 400, 800, 62, "APr_vol (9 IoU thresholds)", C.orange);
    TX(pan2, 100, 436, "Mean APr_vol: 23.4 → 37.0 → 39.6 → 40.2 → 41.4   ·   SegDPM 31.3 vs SDS 50.3 APr",
      {fs: 15, fill: C.ink});
    TX(pan2, 100, 455, "A→B +4 (mask view), B→C joint fine-tune, C→ref +2 — all paired t-tests significant",
      {fs: 12.5, fill: C.dim});
    return {
      update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var e = ease(seg(t, i * 0.10, i * 0.10 + 0.35));
          var h = bars[i]._h * (bars[i]._v / 55) * e;
          bars[i].setAttribute("y", 340 - h);
          bars[i].setAttribute("height", h);
          labs[i].setAttribute("y", 340 - h - 8);
          labs[i].setAttribute("opacity", ease(seg(t, i * 0.10 + 0.20, i * 0.10 + 0.45)));
        }
      }
    };
  }
  window.PaperAnim = {mount: mount};
})();
