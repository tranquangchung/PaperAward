/* Object Retrieval with Large Vocabularies and Fast Spatial Matching (Philbin et al., CVPR 2007).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/large-vocab-retrieval-cvpr2007.js"></script>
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
  function seg(t, a, b) { return ease((t - a) / (b - a)); }

  /* ---------- palette (dark card, same family as fcn-cvpr2015) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8"
  };

  function box(parent, x, y, w, h, fill, stroke, rx) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: rx == null ? 6 : rx,
      fill: fill, stroke: stroke, "stroke-width": 1.5
    }, parent);
  }
  function arrowLine(parent, x1, y1, x2, y2, color, wdt) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": wdt || 2 }, parent);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    return ln;
  }
  function reveal(ln, e) {
    var len = ln.__len || (ln.__len = ln.getTotalLength());
    ln.setAttribute("stroke-dasharray", len);
    ln.setAttribute("stroke-dashoffset", len * (1 - clamp(e, 0, 1)));
  }
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 34, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }
  /* a coarse grid of small cells */
  function grid(parent, x, y, n, cell, fill, stroke) {
    var g = S("g", null, parent), i, j;
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
      S("rect", {
        x: x + j * cell, y: y + i * cell, width: cell - 1, height: cell - 1,
        fill: fill, stroke: stroke, "stroke-width": 0.5
      }, g);
    }
    return g;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the corpus and the clustering wall ============ */
  step("1,145,645 Flickr images, 1.48 billion SIFT features. Clustering the 16.7M descriptors of the 5K set broke exact k-means — approximate k-means replaces it.",
    "1,145,645 images · 1.48B descriptors · exact k-means fails at 16.7M",
    function (g) {
      TX(g, 60, 118, "The corpus (Table 1)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var rows = [
        ["5K · Oxford 5,062 @1024×768", "16,334,970 feats · 1.9 GB", C.sub],
        ["100K · Flickr, 145 tags", "277,770,833 feats · 33.1 GB", C.sub],
        ["1M · Flickr, 450 tags @500×333", "1,186,469,709 feats · 141.4 GB", C.sub],
        ["Total", "1,145,645 imgs · 1,480,575,512 feats · 176.4 GB", C.gold]
      ];
      var rowEls = [], i;
      for (i = 0; i < rows.length; i++) {
        var rg = S("g", { opacity: 0 }, g);
        TX(rg, 60, 140 + i * 26, rows[i][0], { "font-size": 13, fill: rows[i][2], "font-weight": i === 3 ? 700 : 400 });
        TX(rg, 400, 140 + i * 26, rows[i][1], { "font-size": 13, fill: rows[i][2], "font-weight": i === 3 ? 700 : 400 });
        rowEls.push(rg);
      }
      /* one image → regions → descriptors */
      var pg = S("g", { opacity: 0 }, g);
      box(pg, 640, 128, 110, 74, "#1a2430", C.slate);
      TX(pg, 695, 162, "one image", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      TX(pg, 695, 180, "1024×768", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      var a1 = arrowLine(pg, 754, 165, 782, 165, C.blue);
      grid(pg, 786, 133, 8, 8, "#1d3550", C.blue);
      TX(pg, 818, 242, "≈3,300 affine regions → 128-D SIFT", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      /* the wall */
      var wall = S("g", { opacity: 0 }, g);
      box(wall, 60, 268, 840, 84, "#2a1c22", C.red);
      TX(wall, 480, 300, "Exact k-means: 16.7M descriptors × 1M centers = 1.7×10¹³ distance checks per iteration",
        { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(wall, 480, 326, "Elkan keeps O(K²) memory in play · mean-shift, spectral, agglomerative: all out of reach",
        { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      /* the answer teaser */
      var ban = S("g", { opacity: 0 }, g);
      box(ban, 60, 378, 840, 66, "#14231d", C.teal);
      TX(ban, 480, 406, "This paper: approximate k-means (AKM)", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(ban, 480, 428, "8 randomized k-d trees over the centers + one best-first priority queue", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var note = TX(g, 60, 470, "Corpus grows 226× (5K → 1,145,645): mAP falls just over 20% — quantization loses discrimination at scale.",
        { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < rowEls.length; i++) rowEls[i].setAttribute("opacity", seg(t, 0.03 + i * 0.07, 0.15 + i * 0.07));
          pg.setAttribute("opacity", seg(t, 0.3, 0.42));
          reveal(a1, seg(t, 0.34, 0.46));
          wall.setAttribute("opacity", seg(t, 0.48, 0.62));
          ban.setAttribute("opacity", seg(t, 0.64, 0.78));
          note.setAttribute("opacity", seg(t, 0.8, 0.92));
        }
      };
    });

  /* ============ scene 2 — AKM vs exact k-means vs HKM ============ */
  step("Approximate k-means searches 8 randomized k-d trees instead of all centers: same quality (<1% differ), O(N log K) instead of O(NK) — and it beats hierarchical trees.",
    "AKM ≈ exact k-means (<1% differ) · beats HKM: 0.618 vs 0.439 on 5K",
    function (g) {
      TX(g, 60, 118, "Two ways to cluster a million centers", { "font-size": 17, "font-weight": 700, fill: C.ink });
      box(g, 60, 136, 390, 78, "#2a1c22", C.red);
      TX(g, 255, 162, "Exact k-means", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 255, 184, "every descriptor vs every center: O(NK)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 255, 202, "stops scaling past ~5M descriptors", { "font-size": 12, fill: C.red, "text-anchor": "middle" });
      box(g, 510, 136, 390, 78, "#14231d", C.teal);
      TX(g, 705, 162, "Approximate k-means (AKM)", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 705, 184, "8 randomized k-d trees · best-first priority queue", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 705, 202, "fixed number of tree paths: O(N log K)", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
      var aMid = arrowLine(g, 454, 175, 506, 175, C.teal);
      TX(g, 60, 248, "5K retrieval mAP (Tables 2, 4)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var bars1 = [
        { lab: "HKM-1 (vocabulary tree)", v: 0.439, y: 262, c: C.slate, s: 420 },
        { lab: "AKM, 1M words", v: 0.618, y: 298, c: C.gold, s: 420 }
      ];
      TX(g, 60, 352, "UKBench top-4, of 4 (Table 3)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var bars2 = [
        { lab: "HKM, best level", v: 3.29, y: 366, c: C.slate, s: 70 },
        { lab: "AKM", v: 3.45, y: 402, c: C.gold, s: 70 }
      ];
      var bars = bars1.concat(bars2), rects = [], i;
      for (i = 0; i < bars.length; i++) {
        TX(g, 60, bars[i].y + 21, bars[i].lab, { "font-size": 13, fill: C.sub });
        rects.push(S("rect", { x: 320, y: bars[i].y, width: 0, height: 28, rx: 4, fill: bars[i].c, opacity: 0.85 }, g));
      }
      var vTx = [];
      for (i = 0; i < bars.length; i++) {
        vTx.push(TX(g, 330, bars[i].y + 20, "", { "font-size": 14, "font-weight": 700, fill: bars[i].c, opacity: 0 }));
      }
      var n1 = TX(g, 60, 456, "Within 1% of exact assignments at every size where both run — quality is not the trade-off.", { "font-size": 13, fill: C.teal, opacity: 0 });
      var n2 = TX(g, 60, 478, "Why HKM lags: distortion is minimized only locally at each split — an early bad split poisons every leaf below.", { "font-size": 12, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          reveal(aMid, seg(t, 0.05, 0.18));
          for (i = 0; i < bars.length; i++) {
            var e = seg(t, 0.15 + i * 0.1, 0.32 + i * 0.1);
            rects[i].setAttribute("width", bars[i].v * bars[i].s * e);
            vTx[i].setAttribute("opacity", seg(t, 0.28 + i * 0.1, 0.4 + i * 0.1));
            vTx[i].setAttribute("x", 330 + bars[i].v * bars[i].s * e);
            vTx[i].textContent = bars[i].v.toFixed(bars[i].v > 1 ? 2 : 3);
          }
          n1.setAttribute("opacity", seg(t, 0.68, 0.8));
          n2.setAttribute("opacity", seg(t, 0.78, 0.9));
        }
      };
    });

  /* ============ scene 3 — the tf-idf inverted index ============ */
  step("Words become postings; a query touches only the images sharing its words. The 105K-image 5K+100K corpus filters in about a tenth of a second on 1 GB of RAM.",
    "Filter cost follows query words, not corpus size · ~0.1 s, ~1 GB RAM",
    function (g) {
      TX(g, 60, 118, "The text-retrieval trick: a tf-idf inverted index", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var qg = S("g", { opacity: 0 }, g);
      box(qg, 60, 146, 170, 70, "#1a2430", C.blue);
      TX(qg, 145, 176, "query region", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(qg, 145, 198, "→ its visual words", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var aq = arrowLine(g, 234, 181, 322, 181, C.blue);
      /* index panel */
      var ig = S("g", { opacity: 0 }, g);
      box(ig, 326, 132, 330, 152, "#16202b", C.slate);
      TX(ig, 342, 156, "inverted index: word → postings", { "font-size": 13, "font-weight": 700, fill: C.ink });
      var words = ["all-souls", "bridge", "gothic-window"], wi, wj;
      for (wi = 0; wi < 3; wi++) {
        TX(ig, 342, 186 + wi * 32, words[wi], { "font-size": 12, fill: C.blue });
        for (wj = 0; wj < 7; wj++) {
          S("rect", {
            x: 470 + wj * 26, y: 174 + wi * 32, width: 22, height: 16, rx: 2,
            fill: wj === 2 && wi === 1 ? C.gold : "#24405a", stroke: C.line, "stroke-width": 0.5
          }, ig);
        }
      }
      TX(ig, 342, 274, "tf-idf weights per posting", { "font-size": 11, fill: C.dim });
      var ar = arrowLine(g, 660, 181, 706, 181, C.teal);
      var rg2 = S("g", { opacity: 0 }, g);
      box(rg2, 710, 142, 190, 92, "#14231d", C.teal);
      TX(rg2, 805, 172, "accumulate L2", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(rg2, 805, 192, "scores over postings", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(rg2, 805, 216, "keep top 1000", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      var ban = S("g", { opacity: 0 }, g);
      box(ban, 60, 320, 840, 62, "#1a2430", C.teal);
      TX(ban, 480, 348, "Filter 5K+100K: ~0.1 s · ~1 GB RAM in memory", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(ban, 480, 370, "The 4.3 GB index flattened to disk: 15–35 s per query", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var n1 = TX(g, 60, 424, "Only images sharing a query word are ever touched — corpus size never enters the query cost.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 60, 450, "tf-idf: common bricks and sky are down-weighted; rare distinctive words carry the match.", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          qg.setAttribute("opacity", seg(t, 0.04, 0.16));
          reveal(aq, seg(t, 0.12, 0.24));
          ig.setAttribute("opacity", seg(t, 0.2, 0.34));
          reveal(ar, seg(t, 0.4, 0.5));
          rg2.setAttribute("opacity", seg(t, 0.46, 0.58));
          ban.setAttribute("opacity", seg(t, 0.6, 0.74));
          n1.setAttribute("opacity", seg(t, 0.76, 0.86));
          n2.setAttribute("opacity", seg(t, 0.84, 0.94));
        }
      };
    });

  /* ============ scene 4 — spatial verification ============ */
  step("Single correspondences spawn cheap 3/4/5-dof hypotheses; ≥4 inliers verify a match, and the scan aborts after 20 consecutive failures.",
    "≥4 geometrically consistent regions = verified · abort after 20 failures",
    function (g) {
      TX(g, 60, 118, "Geometry has the final word", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* query image + region */
      box(g, 60, 146, 150, 108, "#1a2430", C.slate);
      S("ellipse", { cx: 135, cy: 198, rx: 42, ry: 26, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      S("circle", { cx: 152, cy: 190, r: 4, fill: C.gold }, g);
      TX(g, 135, 274, "query region", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var ac = arrowLine(g, 216, 200, 302, 200, C.gold);
      TX(g, 259, 188, "1 correspondence", { "font-size": 10.5, fill: C.gold, "text-anchor": "middle" });
      /* candidate image + region */
      box(g, 306, 146, 150, 108, "#1a2430", C.slate);
      S("ellipse", { cx: 381, cy: 198, rx: 34, ry: 30, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      S("circle", { cx: 370, cy: 205, r: 4, fill: C.gold }, g);
      TX(g, 381, 274, "candidate image", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      /* hypothesis panel */
      var hg = S("g", { opacity: 0 }, g);
      box(hg, 500, 140, 400, 90, "#16202b", C.blue);
      TX(hg, 516, 164, "one correspondence → H with 3 / 4 / 5 dof", { "font-size": 13, fill: C.ink });
      TX(hg, 516, 186, "re-estimate 6-dof affine on inlier centroids", { "font-size": 13, fill: C.sub });
      TX(hg, 516, 208, "accept: two-way transfer error + scale threshold", { "font-size": 13, fill: C.sub });
      /* verdicts */
      var vg = S("g", { opacity: 0 }, g);
      box(vg, 500, 246, 190, 58, "#14231d", C.teal);
      TX(vg, 595, 270, "≥4 inliers", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(vg, 595, 290, "verified — ranked above", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      box(vg, 710, 246, 190, 58, "#2a1c22", C.red);
      TX(vg, 805, 270, "fewer inliers", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(vg, 805, 290, "unverified — pushed down", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var av = arrowLine(g, 460, 200, 496, 190, C.slate);
      /* banner */
      var ban = S("g", { opacity: 0 }, g);
      box(ban, 60, 336, 840, 62, "#1a2430", C.teal);
      TX(ban, 480, 362, "Re-rank: verified first, scored by the sum of idf of inlier words", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(ban, 480, 384, "Abort the scan after 20 consecutive failures — the expensive tail is rare", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var n1 = TX(g, 60, 432, "+0.029 mAP on 5K (0.618 → 0.647) and ~5% on the large datasets — seeing only the top 1000.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 60, 458, "Figure 3's false positives are plausible: shared windows and bricks. Geometry is what removes them.", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          reveal(ac, seg(t, 0.06, 0.2));
          reveal(av, seg(t, 0.24, 0.36));
          hg.setAttribute("opacity", seg(t, 0.3, 0.44));
          vg.setAttribute("opacity", seg(t, 0.48, 0.62));
          ban.setAttribute("opacity", seg(t, 0.64, 0.78));
          n1.setAttribute("opacity", seg(t, 0.78, 0.88));
          n2.setAttribute("opacity", seg(t, 0.86, 0.96));
        }
      };
    });

  /* ============ scene 5 — vocabulary-size scaling (Table 5) ============ */
  step("Sweeping the vocabulary from 50K to 1.25M words: mAP climbs to a peak at 1M, then flattens. Spatial verification lifts every row.",
    "mAP peaks at 1M words · 0.618 bow / 0.645 spatial (Table 5)",
    function (g) {
      TX(g, 60, 118, "How big should the vocabulary be? (Table 5)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var xs = [140, 250, 360, 470, 580, 690, 800];
      var labs = ["50K", "100K", "250K", "500K", "750K", "1M", "1.25M"];
      var bow = [0.473, 0.535, 0.598, 0.606, 0.609, 0.618, 0.602];
      var spa = [0.599, 0.597, 0.633, 0.642, 0.630, 0.645, 0.625];
      function Y(v) { return 440 - (v - 0.44) * 750; }
      var i;
      /* gridlines + y labels */
      var gv = [0.45, 0.55, 0.65];
      for (i = 0; i < gv.length; i++) {
        S("line", { x1: 100, y1: Y(gv[i]), x2: 860, y2: Y(gv[i]), stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 92, Y(gv[i]) + 4, gv[i].toFixed(2), { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      }
      S("line", { x1: 100, y1: 150, x2: 100, y2: 440, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 100, y1: 440, x2: 860, y2: 440, stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 0; i < labs.length; i++) TX(g, xs[i], 460, labs[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      /* legend */
      S("line", { x1: 640, y1: 156, x2: 672, y2: 156, stroke: C.blue, "stroke-width": 2.5 }, g);
      TX(g, 678, 161, "bag-of-words", { "font-size": 12, fill: C.blue });
      S("line", { x1: 640, y1: 178, x2: 672, y2: 178, stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, 678, 183, "spatial", { "font-size": 12, fill: C.teal });
      /* curves */
      function pts(arr) {
        var s = [];
        for (var j = 0; j < arr.length; j++) s.push(xs[j] + "," + Y(arr[j]));
        return s.join(" ");
      }
      var pb = S("polyline", { points: pts(bow), fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
      var ps = S("polyline", { points: pts(spa), fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var dots = [];
      for (i = 0; i < xs.length; i++) {
        dots.push(S("circle", { cx: xs[i], cy: Y(bow[i]), r: 4, fill: C.blue, opacity: 0 }, g));
        dots.push(S("circle", { cx: xs[i], cy: Y(spa[i]), r: 4, fill: C.teal, opacity: 0 }, g));
      }
      /* peak marker */
      var pk = S("g", { opacity: 0 }, g);
      S("line", { x1: 690, y1: 440, x2: 690, y2: 272, stroke: C.gold, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, pk);
      TX(pk, 690, 258, "peak: 0.618 / 0.645", { "font-size": 13, "font-weight": 700, fill: C.gold, "text-anchor": "middle" });
      var note = TX(g, 140, 486, "Same 16.7M descriptors, AKM, 5K corpus: quality peaks at 1M words, then flattens.", { "font-size": 12, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          reveal(pb, seg(t, 0.08, 0.38));
          reveal(ps, seg(t, 0.2, 0.5));
          for (i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", seg(t, 0.35 + (i >> 1) * 0.04, 0.48 + (i >> 1) * 0.04));
          pk.setAttribute("opacity", seg(t, 0.6, 0.74));
          note.setAttribute("opacity", seg(t, 0.76, 0.9));
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("Headline: 0.647 mAP on 5K with spatial verification, 3.45/4 on UKbench, 0.1 s filtering on 5K+100K.",
    "Philbin, Chum, Isard, Sivic, Zisserman — CVPR 2007 · Longuet-Higgins Prize 2017",
    function (g) {
      TX(g, 60, 130, "Six steps, one ranking — and a decade of influence", { "font-size": 18, "font-weight": 800, fill: C.ink });
      var lines = [
        ["AKM replaces exact k-means — and beats the vocabulary tree (0.618 vs 0.439 on 5K).", C.gold],
        ["The tf-idf inverted index filters 5K+100K in ~0.1 s on 1 GB of RAM; the 1M-image index is 4.3 GB on disk.", C.blue],
        ["Spatial verification adds ~5% mAP from single-correspondence LO-RANSAC hypotheses.", C.teal]
      ];
      var lEls = [];
      for (var i = 0; i < lines.length; i++) {
        lEls.push(TX(g, 60, 176 + i * 30, lines[i][0], { "font-size": 15, fill: lines[i][1], opacity: 0 }));
      }
      var chips = ["describe", "cluster (AKM)", "index", "filter", "verify", "re-rank"];
      var cx = 60, cw, chipEls = [];
      for (i = 0; i < chips.length; i++) {
        var cg = S("g", { opacity: 0 }, g);
        cw = 16 + chips[i].length * 8.2;
        box(cg, cx, 268, cw, 40, "#1a2430", C.slate);
        TX(cg, cx + cw / 2, 293, chips[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        chipEls.push(cg);
        cx += cw + 14;
      }
      var counters = makeCounters(g, [
        { x: 130, c: C.gold,   label: "mAP · 5K + spatial" },
        { x: 360, c: C.teal,   label: "UKBench top-4 (of 4)" },
        { x: 590, c: C.blue,   label: "filter time (s)" },
        { x: 800, c: C.purple, label: "OpenAlex citations" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < lEls.length; i++) lEls[i].setAttribute("opacity", seg(t, 0.04 + i * 0.08, 0.16 + i * 0.08));
          for (i = 0; i < chipEls.length; i++) chipEls[i].setAttribute("opacity", seg(t, 0.26 + i * 0.04, 0.36 + i * 0.04));
          counters.hide(seg(t, 0.48, 0.6));
          var e2 = seg(t, 0.52, 0.95);
          counters.set([
            (0.647 * e2).toFixed(3),
            (3.45 * e2).toFixed(2),
            (0.1 * e2).toFixed(1),
            Math.round(3351 * e2).toLocaleString("en-US")
          ]);
        }
      };
    });

  var DUR = 2800, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "From 1.48B descriptors to a ranked list", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Approximate k-means + tf-idf inverted index + LO-RANSAC spatial verification (Philbin et al., CVPR 2007).",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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