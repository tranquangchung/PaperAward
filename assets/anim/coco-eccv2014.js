/* Microsoft COCO (ECCV 2014) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/coco-eccv2014.js"></script>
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
  /* ============ Scene 1: iconic vs non-iconic ============ */
  step(
    "COCO's first trick is how it FINDS images: searching Flickr for pairs of categories ('dog + car') returns cluttered scenes, not one big centered dog.",
    "Iconic images teach models a pose; non-iconic scenes teach them the world.",
    function (g) {
      /* left panel: query 'dog' -> iconic */
      S("rect", { x: 55, y: 110, width: 385, height: 285, rx: 10, fill: "none", stroke: C.line }, g);
      TX(g, 75, 138, "Flickr query: \"dog\"", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var thumbs = [80, 195, 310], i;
      for (i = 0; i < 3; i++) {
        var tx = thumbs[i], ty = 158;
        S("rect", { x: tx, y: ty, width: 100, height: 78, rx: 4, fill: "#1a222c", stroke: C.line }, g);
        /* big centered dog */
        S("ellipse", { cx: tx + 50, cy: ty + 52, rx: 24, ry: 13, fill: C.orange, opacity: 0.85 }, g);
        S("circle", { cx: tx + 74, cy: ty + 38, r: 9, fill: C.orange, opacity: 0.85 }, g);
        S("path", { d: "M" + (tx + 70) + "," + (ty + 30) + " l4,-7 l4,7 z", fill: C.orange }, g);
        S("path", { d: "M" + (tx + 26) + "," + (ty + 48) + " q-8,-8 -2,-14", stroke: C.orange, fill: "none", "stroke-width": 2 }, g);
        TX(g, tx + 50, ty + 96, "iconic", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      }
      TX(g, 247, 292, "one large, centered,", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(g, 247, 312, "unobstructed object", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(g, 247, 344, "what a single-category search returns", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      TX(g, 247, 366, "— few objects, no context", { "font-size": 13, "text-anchor": "middle", fill: C.dim });

      /* right panel: query 'dog + car' -> scene */
      S("rect", { x: 470, y: 110, width: 435, height: 285, rx: 10, fill: "none", stroke: C.line }, g);
      TX(g, 490, 138, "Flickr query: \"dog + car\"", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var sx = 495, sy = 155, sw = 385, sh = 175;
      S("rect", { x: sx, y: sy, width: sw, height: sh, rx: 4, fill: "#141b23", stroke: C.line }, g);
      /* car: blue rect + wheels, mid-left */
      S("rect", { x: sx + 40, y: sy + 95, width: 110, height: 34, rx: 8, fill: C.blue, opacity: 0.8 }, g);
      S("rect", { x: sx + 62, y: sy + 78, width: 62, height: 22, rx: 6, fill: C.blue, opacity: 0.65 }, g);
      S("circle", { cx: sx + 62, cy: sy + 130, r: 9, fill: "#0e1217", stroke: C.blue, "stroke-width": 2 }, g);
      S("circle", { cx: sx + 128, cy: sy + 130, r: 9, fill: "#0e1217", stroke: C.blue, "stroke-width": 2 }, g);
      /* small dog under table, right */
      S("rect", { x: sx + 250, y: sy + 88, width: 90, height: 6, fill: C.dim }, g);
      S("rect", { x: sx + 256, y: sy + 94, width: 5, height: 36, fill: C.dim }, g);
      S("rect", { x: sx + 330, y: sy + 94, width: 5, height: 36, fill: C.dim }, g);
      S("ellipse", { cx: sx + 292, cy: sy + 140, rx: 17, ry: 9, fill: C.orange, opacity: 0.85 }, g);
      S("circle", { cx: sx + 308, cy: sy + 132, r: 6.5, fill: C.orange, opacity: 0.85 }, g);
      /* person, teal, far right */
      S("circle", { cx: sx + 358, cy: sy + 62, r: 7, fill: C.teal }, g);
      S("rect", { x: sx + 352, y: sy + 71, width: 12, height: 34, rx: 5, fill: C.teal }, g);
      /* bicycle, small, background */
      S("circle", { cx: sx + 190, cy: sy + 66, r: 8, fill: "none", stroke: C.sub, "stroke-width": 2 }, g);
      S("circle", { cx: sx + 212, cy: sy + 66, r: 8, fill: "none", stroke: C.sub, "stroke-width": 2 }, g);
      /* tree left edge */
      S("rect", { x: sx + 12, y: sy + 60, width: 6, height: 70, fill: "#4a5a48" }, g);
      S("circle", { cx: sx + 15, cy: sy + 52, r: 16, fill: "#3d5a45" }, g);
      /* clutter strokes over objects */
      S("path", { d: "M" + (sx + 30) + "," + (sy + 150) + " q60,-10 130,0 q70,10 150,-4", stroke: C.dim, fill: "none", "stroke-width": 2, opacity: 0.7 }, g);
      TX(g, sx + sw / 2, sy + sh + 22, "many objects — small, occluded, off-center", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub });
      TX(g, sx + sw / 2, sy + sh + 40, "plus categories nobody searched for", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub });
      TX(g, sx + sw / 2, sy + sh + 58, "only 10% have one category (ImageNet / VOC: 60%+)", { "font-size": 13.5, "text-anchor": "middle", fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 160, c: C.dim, label: "objects in a \"dog\" search" },
        { x: 480, c: C.teal, label: "instances per COCO image" },
        { x: 800, c: C.blue, label: "categories per COCO image" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.15 ? "1" : "…", e > 0.55 ? "7.7" : "…", e > 0.8 ? "3.5" : "…"]);
        }
      };
    }
  );

  /* ============ Scene 2: the annotation pipeline ============ */
  step(
    "Four crowdsourced stages turn 328k raw photos into 2.5M labeled, verified instance masks — about 85,000 worker hours by the paper’s per-stage figures (≈20k + 10k + 55k) on Amazon Mechanical Turk.",
    "Recall-first where misses are cheap; precision-first where masks are expensive.",
    function (g) {
      var stages = [
        { t: "1 · Category labeling", sub: ["11 super-categories", "first, then drag icons", "for present sub-cats"], hrs: "~20k worker-hours" },
        { t: "2 · Instance spotting", sub: ["crosses on EVERY", "instance of a category", "(primed by icon spots)"], hrs: "~10k worker-hours" },
        { t: "3 · Segmentation", sub: ["one trained worker", "traces each mask;", "22 h per 1,000 masks"], hrs: "2.5M masks total" },
        { t: "4 · Verification", sub: ["3–5 workers judge", "each mask; rejects", "go back to the pool"], hrs: "bad workers fired" }
      ];
      var cw = 200, gap = 22, x0 = 48, y0 = 118, ch = 240, i;
      for (i = 0; i < 4; i++) {
        var x = x0 + i * (cw + gap);
        S("rect", { x: x, y: y0, width: cw, height: ch, rx: 10, fill: "#141b23", stroke: C.line }, g);
        TX(g, x + 14, y0 + 26, stages[i].t, { "font-size": 14.5, "font-weight": 700, fill: C.ink });
        /* mini image */
        var mx = x + 25, my = y0 + 42, mw = 150, mh = 88;
        S("rect", { x: mx, y: my, width: mw, height: mh, rx: 4, fill: "#1a222c", stroke: C.line }, g);
        var j;
        if (i === 0) { /* icons dragged onto image */
          S("rect", { x: mx + 22, y: my + 30, width: 34, height: 22, rx: 4, fill: C.orange, opacity: 0.8 }, g);
          S("rect", { x: mx + 88, y: my + 48, width: 30, height: 20, rx: 4, fill: C.blue, opacity: 0.8 }, g);
          TX(g, mx + 75, my + mh + 16, "icons mark presence", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        } else if (i === 1) { /* crosses */
          var cs = [[40, 30], [95, 55], [60, 66], [118, 34], [80, 24]];
          for (j = 0; j < cs.length; j++) {
            S("path", { d: "M" + (mx + cs[j][0] - 6) + "," + (my + cs[j][1] - 6) + " l12,12 m0,-12 l-12,12", stroke: C.teal, "stroke-width": 2.5 }, g);
          }
          TX(g, mx + 75, my + mh + 16, "crosses mark instances", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        } else if (i === 2) { /* masks */
          S("path", { d: "M" + (mx + 20) + "," + (my + 60) + " q10,-34 40,-30 q26,4 20,30 q-24,14 -60,0 z", fill: C.orange, opacity: 0.55, stroke: C.orange }, g);
          S("path", { d: "M" + (mx + 95) + "," + (my + 66) + " q6,-26 30,-24 q20,2 16,24 q-22,10 -46,0 z", fill: C.blue, opacity: 0.55, stroke: C.blue }, g);
          TX(g, mx + 75, my + mh + 16, "pixel masks", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        } else { /* verified mask + check */
          S("path", { d: "M" + (mx + 25) + "," + (my + 58) + " q12,-32 42,-28 q24,4 18,28 q-26,14 -60,0 z", fill: C.teal, opacity: 0.4, stroke: C.teal }, g);
          TX(g, mx + 118, my + 30, "✓", { "font-size": 24, fill: C.teal, "font-weight": 800 });
          TX(g, mx + 75, my + mh + 16, "judged by 3–5 workers", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        }
        var sy2 = y0 + 168;
        for (j = 0; j < 3; j++) TX(g, x + 14, sy2 + j * 18, stages[i].sub[j], { "font-size": 12.5, fill: C.sub });
        TX(g, x + cw / 2, y0 + ch - 12, stages[i].hrs, { "font-size": 12.5, "text-anchor": "middle", fill: C.orange });
        if (i < 3) TX(g, x + cw + 4, y0 + ch / 2 + 6, "→", { "font-size": 20, fill: C.dim });
      }
      TX(g, 480, 388, "every image: 8 workers label categories, 8 more spot instances — any 'yes' counts (recall-first)", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "workers per image (label + spot)" },
        { x: 480, c: C.orange, label: "total worker hours" },
        { x: 800, c: C.blue, label: "instance masks produced" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.2 ? "8" : "…", e > 0.55 ? "70k+" : "…", e > 0.85 ? "2.5M" : "…"]);
        }
      };
    }
  );

  /* ============ Scene 3: recall-first crowdsourcing ============ */
  step(
    "Category labels are collected recall-first: a category sticks if ANY of 8 workers marks it. Cheap redundancy finds more true objects than expensive experts.",
    "Fig. 4a: the union of 8 crowd workers beats the recall of all 7 experts.",
    function (g) {
      /* left: detection probability vs number of workers */
      var cx0 = 70, cy0 = 160, cw2 = 430, chh = 200;
      S("rect", { x: cx0, y: cy0, width: cw2, height: chh, rx: 8, fill: "none", stroke: C.line }, g);
      TX(g, cx0, cy0 - 32, "Probability a true category is found", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, cx0, cy0 - 12, "(illustration: ~50% recall assumed per worker)", { "font-size": 12.5, fill: C.dim });
      var rec = [0.5, 0.75, 0.875, 0.938, 0.969, 0.984, 0.992, 0.996, 0.999, 0.9995], i;
      var bh2 = chh - 26;
      for (i = 0; i < 10; i++) {
        var bx = cx0 + 14 + i * 41, bh = rec[i] * bh2;
        S("rect", { x: bx, y: cy0 + chh - bh, width: 30, height: bh, rx: 3, fill: i === 7 ? C.teal : "#2c3a49" }, g);
        TX(g, bx + 15, cy0 + chh + 18, String(i + 1), { "font-size": 12.5, "text-anchor": "middle", fill: i === 7 ? C.teal : C.dim });
      }
      TX(g, cx0 + cw2 / 2, cy0 + chh + 40, "AMT workers per image — bar 8 = COCO's choice", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      /* expert recall band (Fig. 4a): below the union-of-8 point */
      var ey = cy0 + chh - 0.90 * bh2;
      S("line", { x1: cx0 + 6, y1: ey, x2: cx0 + 14 + 7 * 41 - 8, y2: ey, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "7 5" }, g);
      TX(g, cx0 + 10, cy0 + 14, "dashed: recall of the best", { "font-size": 12.5, fill: C.red });
      TX(g, cx0 + 10, cy0 + 30, "of the 7 expert workers", { "font-size": 12.5, fill: C.red });
      /* right: the arithmetic */
      var bxx = 560, bwd = 350;
      var rows = [
        { t: "1 worker, ~50% recall", s: "misses the category half the time", c: C.sub },
        { t: "8 workers: miss ≈ 0.5⁸ ≈ 0.4%", s: "independent misses compound down", c: C.teal },
        { t: "measured: >99% of true categories", s: "detected with 8 annotators (paper)", c: C.ink }
      ];
      var j, ry = 150;
      for (j = 0; j < 3; j++) {
        S("rect", { x: bxx, y: ry, width: bwd, height: 64, rx: 8, fill: "#141b23", stroke: C.line }, g);
        TX(g, bxx + 16, ry + 26, rows[j].t, { "font-size": 15, "font-weight": 700, fill: rows[j].c });
        TX(g, bxx + 16, ry + 48, rows[j].s, { "font-size": 12.5, fill: C.dim });
        ry += 82;
      }
      TX(g, bxx + bwd / 2, ry + 8, "precision is restored later — by expert verification", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "workers asked per image" },
        { x: 480, c: C.orange, label: "category-miss probability, 8 workers" },
        { x: 800, c: C.blue, label: "true categories detected (measured)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.25 ? "8" : "…", e > 0.55 ? "0.4%" : "…", e > 0.85 ? ">99%" : "…"]);
        }
      };
    }
  );

  /* ============ Scene 4: dataset scale ============ */
  step(
    "The dataset itself is the contribution: 328k complex images, 91 categories, 2.5M instance masks — more than triple the instances per image of PASCAL VOC.",
    "Density moves on every axis at once — and the small objects survive.",
    function (g) {
      TX(g, 60, 130, "instances per image", { "font-size": 15.5, "font-weight": 700, fill: C.ink });
      var rows = [
        { n: "SUN", v: "17.0*", w: 420, c: "#39485a" },
        { n: "COCO", v: "7.7", w: 190, c: C.teal },
        { n: "ImageNet", v: "3.0", w: 74, c: "#39485a" },
        { n: "VOC", v: "2.3", w: 57, c: "#39485a" }
      ];
      var i, ry = 152;
      for (i = 0; i < 4; i++) {
        TX(g, 60, ry + 17, rows[i].n, { "font-size": 13.5, fill: rows[i].c === C.teal ? C.teal : C.sub });
        S("rect", { x: 160, y: ry, width: rows[i].w, height: 24, rx: 4, fill: rows[i].c }, g);
        TX(g, 160 + rows[i].w + 10, ry + 17, rows[i].v, { "font-size": 14, "font-weight": 700, fill: rows[i].c === C.teal ? C.teal : C.sub });
        ry += 44;
      }
      TX(g, 60, ry + 12, "*SUN counts objects + 'stuff'; among true instances, COCO leads.", { "font-size": 12.5, fill: C.dim });
      /* right panel: single-category share */
      S("rect", { x: 640, y: 118, width: 272, height: 248, rx: 10, fill: "#141b23", stroke: C.line }, g);
      TX(g, 660, 148, "images with ONE category", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      TX(g, 660, 196, "COCO", { "font-size": 15, fill: C.sub });
      TX(g, 660, 232, "10%", { "font-size": 30, "font-weight": 800, fill: C.teal });
      TX(g, 660, 278, "ImageNet / VOC", { "font-size": 15, fill: C.sub });
      TX(g, 660, 314, "60%+", { "font-size": 30, "font-weight": 800, fill: C.dim });
      TX(g, 60, 388, "91 categories · 82,783 train / 40,504 val / 40,775 test images", { "font-size": 13.5, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 160, c: C.blue, label: "images collected" },
        { x: 480, c: C.teal, label: "instance masks annotated" },
        { x: 800, c: C.orange, label: "object categories" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.25 ? "328k" : "…", e > 0.55 ? "2.5M" : "…", e > 0.85 ? "91" : "…"]);
        }
      };
    }
  );

  /* ============ Scene 5: headline result ============ */
  step(
    "The verdict: the same DPM detector, moved to COCO, loses nearly half its AP (29.6 → 16.9) — but training ON COCO wins on the hard benchmark and transfers better.",
    "Table 1, average AP over 20 categories. Harder data builds better models.",
    function (g) {
      /* legend */
      S("rect", { x: 80, y: 104, width: 13, height: 13, rx: 3, fill: C.orange }, g);
      TX(g, 100, 115, "trained on VOC (DPMv5-P)", { "font-size": 13, fill: C.sub });
      S("rect", { x: 300, y: 104, width: 13, height: 13, rx: 3, fill: C.teal }, g);
      TX(g, 320, 115, "trained on COCO (DPMv5-C)", { "font-size": 13, fill: C.sub });
      /* bars: baseline 380, 7.2 px per AP point */
      var base = 380, sc = 7.2, i;
      var bars = [
        { x: 120, v: 29.6, c: C.orange },
        { x: 220, v: 26.8, c: C.teal },
        { x: 380, v: 16.9, c: C.orange },
        { x: 480, v: 19.1, c: C.teal }
      ];
      for (i = 0; i < 4; i++) {
        var bh = bars[i].v * sc, top = base - bh;
        S("rect", { x: bars[i].x, y: top, width: 76, height: bh, rx: 4, fill: bars[i].c, opacity: 0.9 }, g);
        TX(g, bars[i].x + 38, top + 24, bars[i].v.toFixed(1), { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.bg });
      }
      S("line", { x1: 80, y1: base, x2: 620, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 216, 402, "evaluated on PASCAL VOC", { "font-size": 13.5, "text-anchor": "middle", fill: C.dim });
      TX(g, 476, 402, "evaluated on COCO", { "font-size": 13.5, "text-anchor": "middle", fill: C.dim });
      /* transfer panel */
      S("rect", { x: 648, y: 140, width: 264, height: 210, rx: 10, fill: "#141b23", stroke: C.line }, g);
      TX(g, 668, 170, "transfer drop, VOC → COCO", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      TX(g, 668, 206, "VOC-trained:  29.6 → 16.9", { "font-size": 14, fill: C.orange });
      TX(g, 668, 228, "−12.7 AP", { "font-size": 15, "font-weight": 800, fill: C.orange });
      TX(g, 668, 264, "COCO-trained:  26.8 → 19.1", { "font-size": 14, fill: C.teal });
      TX(g, 668, 286, "−7.7 AP", { "font-size": 15, "font-weight": 800, fill: C.teal });
      TX(g, 668, 322, "and on COCO itself: 19.1 vs 16.9", { "font-size": 12.5, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 160, c: C.orange, label: "AP on VOC (VOC-trained)" },
        { x: 480, c: C.dim, label: "AP on COCO (VOC-trained)" },
        { x: 800, c: C.teal, label: "AP on COCO (COCO-trained)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.2 ? "29.6" : "…", e > 0.5 ? "16.9" : "…", e > 0.8 ? "19.1" : "…"]);
        }
      };
    }
  );  /* ============ mount ============ */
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
    TX(svg, 40, 54, "COCO: 328k scenes, 2.5M masks", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Microsoft COCO: Common Objects in Context — Lin et al., ECCV 2014 · ECCV 2024 Koenderink Prize",
      { "font-size": 16, fill: C.sub });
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