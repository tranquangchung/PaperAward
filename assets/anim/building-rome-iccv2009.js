/* Building Rome in a Day (ICCV 2009) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/building-rome-iccv2009.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same cluster */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  /* ============ scene 1 — shard, SIFT, vocabulary tree ============ */
  step("150,000 Flickr photos are sharded, turned into SIFT features, and quantized by a vocabulary tree.",
    "SIFT features quantized by a branching-10 tree with 136,091 words; top-20 images per query",
    function (g) {
      TX(g, 40, 122, "150,000 photos → SIFT", { "font-size": 16, fill: C.sub });
      var tiles = [], r = mulberry32(7), i, x, y;
      for (i = 0; i < 60; i++) {
        x = 40 + (i % 12) * 24; y = 140 + Math.floor(i / 12) * 24;
        tiles.push(S("rect", { x: x, y: y, width: 18, height: 18, rx: 3, fill: r() < 0.3 ? C.teal : C.line }, g));
      }
      S("path", { d: "M340 214 L400 214 M392 208 L400 214 L392 220", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      TX(g, 420, 122, "vocabulary tree · 136,091 words", { "font-size": 16, fill: C.sub });
      /* schematic tree: root, 2 levels, 8 leaves */
      var lv = [[700, 140], [[620, 190], [700, 190], [780, 190]],
        [[580, 245], [620, 245], [680, 245], [720, 245], [780, 245], [830, 245]]];
      var edges = [], j;
      S("circle", { cx: 700, cy: 140, r: 7, fill: C.orange }, g);
      for (i = 0; i < 3; i++) {
        edges.push(S("line", { x1: 700, y1: 147, x2: lv[1][i][0], y2: lv[1][i][1] - 6, stroke: C.dim, "stroke-width": 1.5 }, g));
        S("circle", { cx: lv[1][i][0], cy: lv[1][i][1], r: 6, fill: C.sub }, g);
      }
      for (i = 0; i < 6; i++) {
        var px = lv[1][i % 3][0] + (i < 3 ? -14 : 14);
        edges.push(S("line", { x1: lv[1][i % 3][0], y1: lv[1][i % 3][1] + 6, x2: px, y2: 245 - 6, stroke: C.dim, "stroke-width": 1.2 }, g));
        S("circle", { cx: px, cy: 245, r: 6, fill: [C.teal, C.blue, C.purple][i % 3] }, g);
      }
      TX(g, 580, 280, "branching 10 (drawn schematic)", { "font-size": 14, fill: C.dim });
      /* features fly into leaves */
      var fly = [], fr = mulberry32(21);
      for (i = 0; i < 26; i++) {
        fly.push(S("circle", { cx: 60 + fr() * 260, cy: 150 + fr() * 110, r: 2.5, fill: C.orange, opacity: 0 }, g));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "photos on the cluster" },
        { x: 480, c: C.teal, label: "words in the tree" },
        { x: 780, c: C.blue, label: "top matches per image" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < tiles.length; i2++)
            tiles[i2].setAttribute("opacity", clamp(e * 3 - i2 / tiles.length * 2, 0, 1));
          for (i2 = 0; i2 < edges.length; i2++)
            edges[i2].setAttribute("opacity", clamp(e * 2.5 - i2 / edges.length * 1.5, 0, 1));
          for (i2 = 0; i2 < fly.length; i2++) {
            var ft = (e * 1.6 + i2 * 0.037) % 1;
            fly[i2].setAttribute("opacity", e > 0.15 ? 0.9 : 0);
            fly[i2].setAttribute("cx", lerp(60 + (i2 * 37) % 260, 580 + (i2 % 6) * 50, ease(ft)));
            fly[i2].setAttribute("cy", lerp(150 + (i2 * 53) % 110, 245, ease(ft)));
          }
          ctr.set([fmt(150000), fmt(136091), "20"]);
        }
      };
    });

  /* ============ scene 2 — distributed TFIDF proposals ============ */
  step("Each proposed pair is verified: k-d tree 2-NN matching, Lowe ratio test, then RANSAC. Four rounds of query expansion propose more pairs.",
    "k-d tree bins: ≤200 visited per query; 8,825,256 pairs verified for Rome (Table 1)",
    function (g) {
      S("rect", { x: 440, y: 106, width: 44, height: 44, rx: 6, fill: C.orange }, g);
      TX(g, 462, 100, "query image", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      /* bins */
      var bins = [], i;
      for (i = 0; i < 24; i++) {
        bins.push(S("rect", { x: 130 + i * 30, y: 196, width: 24, height: 24, rx: 4, fill: C.line }, g));
      }
      TX(g, 40, 180, "k-d tree bins · ≤200 visited per query", { "font-size": 15, fill: C.dim });
      S("path", { d: "M462 152 L462 188 M456 180 L462 188 L468 180", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      /* candidate images */
      var cands = [], cr = mulberry32(5);
      for (i = 0; i < 14; i++) {
        cands.push({ n: S("rect", { x: 230 + i * 30, y: 286, width: 24, height: 24, rx: 4, fill: C.line }, g), hot: cr() < 0.45 });
      }
      TX(g, 40, 304, "top-20 candidate pairs", { "font-size": 15, fill: C.dim });
      /* Lowe ratio box */
      S("rect", { x: 700, y: 276, width: 220, height: 62, rx: 8, fill: "none", stroke: C.line }, g);
      TX(g, 716, 300, "Lowe ratio:  d1/d2 < t", { "font-size": 15, fill: C.teal });
      TX(g, 716, 324, "2-NN + priority queue", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "pairs verified (Rome)" },
        { x: 480, c: C.teal, label: "pairs matched (Rome)" },
        { x: 780, c: C.blue, label: "query-expansion rounds" }
      ]);
      var hot = [1, 3, 4, 7, 9, 12];
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < bins.length; i2++)
            bins[i2].setAttribute("fill", e > 0.15 + i2 * 0.01 ? C.blue : C.line);
          for (i2 = 0; i2 < cands.length; i2++) {
            var on = clamp(e * 2 - 0.6 - i2 * 0.03, 0, 1);
            cands[i2].n.setAttribute("fill", cands[i2].hot && on > 0.5 ? C.orange : C.line);
            cands[i2].n.setAttribute("opacity", on);
          }
          ctr.set([fmt(8825256), fmt(2712301), "4"]);
        }
      };
    });
  /* ============ scene 3 — bin-packed RANSAC + match graph ============ */
  step("Verified pairs grow one match graph; a greedy bin-packing scheduler keeps all 496 cores busy.",
    "MeTiS partitioning idled cores up to 1 h; greedy windowed bin-packing won at scale",
    function (g) {
      TX(g, 40, 122, "scheduler: bins of work", { "font-size": 16, fill: C.sub });
      var packs = [
        { y: 140, segs: [90, 60, 110, 70] },
        { y: 168, segs: [70, 120, 50, 90] },
        { y: 196, segs: [110, 80, 60, 80] }
      ];
      var segs = [], pi, si, x;
      for (pi = 0; pi < packs.length; pi++) {
        x = 40;
        for (si = 0; si < packs[pi].segs.length; si++) {
          segs.push(S("rect", { x: x, y: packs[pi].y, width: packs[pi].segs[si], height: 20, rx: 3, fill: [C.teal, C.blue, C.purple][si % 3] }, g));
          x += packs[pi].segs[si] + 6;
        }
      }
      TX(g, 40, 244, "3 worker queues (drawn to scale-ish)", { "font-size": 14, fill: C.dim });
      /* match graph */
      var gr = mulberry32(33), pts = [], i;
      for (i = 0; i < 26; i++)
        pts.push([620 + gr() * 290, 120 + gr() * 200, i % 3]);
      var edges = [], seen = {};
      for (i = 1; i < 26; i++) {
        var j = Math.floor(gr() * i);
        if (gr() < 0.25) j = Math.floor(gr() * 26);
        var key = Math.min(i, j) + "-" + Math.max(i, j);
        if (seen[key]) continue;
        seen[key] = 1;
        edges.push(S("line", {
          x1: pts[i][0], y1: pts[i][1], x2: pts[j][0], y2: pts[j][1],
          stroke: pts[i][2] === pts[j][2] ? C.teal : C.dim, "stroke-width": 1.2, opacity: 0
        }, g));
      }
      var dots = pts.map(function (p) {
        return S("circle", { cx: p[0], cy: p[1], r: 5, fill: [C.teal, C.blue, C.purple][p[2]] }, g);
      });
      TX(g, 620, 350, "match graph: colors = connected components", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "cores in the cluster" },
        { x: 480, c: C.teal, label: "pairs verified (Rome)" },
        { x: 780, c: C.blue, label: "cluster nodes" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < segs.length; i2++)
            segs[i2].setAttribute("opacity", clamp(e * 3 - i2 * 0.04, 0, 1));
          for (i2 = 0; i2 < edges.length; i2++)
            edges[i2].setAttribute("opacity", clamp(e * 1.8 - i2 / edges.length, 0, 0.8));
          for (i2 = 0; i2 < dots.length; i2++)
            dots[i2].setAttribute("opacity", clamp(e * 2 - i2 / dots.length, 0, 1));
          ctr.set([fmt(496), fmt(8825256), fmt(62)]);
        }
      };
    });

  /* ============ scene 4 — skeletal sets ============ */
  step("Skeletal sets keep a small spanning subset of photos in each component before reconstruction.",
    "Rome: largest CC 7,518 images → 254-image skeletal set → 2,097 reconstructed (Table 2)",
    function (g) {
      function blob(cx, cy, n, seed, color) {
        var r = mulberry32(seed), out = [], i, a, rad;
        for (i = 0; i < n; i++) {
          a = r() * Math.PI * 2; rad = Math.sqrt(r()) * 42;
          out.push([cx + Math.cos(a) * rad * 1.35, cy + Math.sin(a) * rad, r()]);
        }
        return out.map(function (p) {
          return S("circle", { cx: p[0], cy: p[1], r: 3.4, fill: color }, g);
        });
      }
      TX(g, 140, 122, "CC1 after matching", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var b1 = blob(140, 210, 46, 9, C.dim);
      TX(g, 480, 122, "skeletal sets", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var b2 = blob(480, 210, 46, 9, C.dim);
      /* spanning-tree edges across blob 2 (chain by angle) */
      var r2 = mulberry32(9), st = [], last = null, i, a, rad, pt;
      for (i = 0; i < 46; i++) {
        a = r2() * Math.PI * 2; rad = Math.sqrt(r2()) * 42;
        pt = [480 + Math.cos(a) * rad * 1.35, 210 + Math.sin(a) * rad];
        if (last) st.push(S("line", { x1: last[0], y1: last[1], x2: pt[0], y2: pt[1], stroke: C.teal, "stroke-width": 1.1 }, g));
        last = pt;
      }
      TX(g, 820, 122, "reconstructed", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var b3 = blob(820, 210, 30, 17, C.teal);
      S("path", { d: "M220 210 L360 210 M352 204 L360 210 L352 216 M560 210 L700 210 M692 204 L700 210 L692 216", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "images in largest CC (Rome)" },
        { x: 480, c: C.teal, label: "skeletal-set images (Rome)" },
        { x: 780, c: C.blue, label: "images reconstructed (Rome)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < b1.length; i2++) b1[i2].setAttribute("opacity", clamp(e * 3, 0, 1) * (1 - 0.4 * e));
          for (i2 = 0; i2 < b2.length; i2++) b2[i2].setAttribute("opacity", clamp(e * 3 - 0.6, 0, 1));
          for (i2 = 0; i2 < st.length; i2++) st[i2].setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          for (i2 = 0; i2 < b3.length; i2++) b3[i2].setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          ctr.set([fmt(7518), fmt(254), fmt(2097)]);
        }
      };
    });

  /* ============ scene 5 — tracks and 3D points ============ */
  step("Merged components are solved into tracks: each 3D point is seen by many photos — the Colosseum gets 819,242 points.",
    "Figure 3: Colosseum 2,097 images / 819,242 points; San Marco 13,699 images / 4,515,157 points",
    function (g) {
      TX(g, 40, 122, "tracks: image ↔ 3D point", { "font-size": 16, fill: C.sub });
      /* image strip */
      var imgs = [], i;
      for (i = 0; i < 10; i++)
        imgs.push(S("rect", { x: 60 + i * 46, y: 320, width: 34, height: 24, rx: 3, fill: C.orange }, g));
      /* point cloud: points above, deterministic */
      var pr = mulberry32(77), pts = [];
      for (i = 0; i < 340; i++) {
        var px = 70 + pr() * 820, py = 150 + pr() * 140;
        pts.push({ x: px, y: py, s: S("circle", { cx: px, cy: py, r: 1.8 + pr() * 1.4, fill: C.teal, opacity: 0 }, g) });
      }
      /* track lines from a few images up to points */
      var lines = [];
      for (i = 0; i < 10; i++) {
        var p = pts[(i * 31) % pts.length];
        lines.push(S("line", { x1: 77 + i * 46, y1: 320, x2: p.x, y2: p.y, stroke: C.purple, "stroke-width": 1, opacity: 0 }, g));
      }
      TX(g, 920, 372, "each point = one track", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "Colosseum images" },
        { x: 480, c: C.teal, label: "Colosseum 3D points" },
        { x: 780, c: C.blue, label: "San Marco 3D points" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < pts.length; i2++)
            pts[i2].s.setAttribute("opacity", clamp(e * 1.6 - i2 / pts.length * 0.9, 0, 0.9));
          for (i2 = 0; i2 < lines.length; i2++)
            lines[i2].setAttribute("opacity", clamp(e * 2 - 0.8, 0, 0.7));
          ctr.set([fmt(2097), fmt(819242), fmt(4515157)]);
        }
      };
    });
  /* ============ scene 6 — sparse bundle adjustment ============ */
  step("Bundle adjustment minimizes reprojection error; a new solver picks PCG or CHOLMOD by problem size.",
    "Truncated LM with block-diagonal preconditioned CG, or exact CHOLMOD sparse Cholesky via Schur",
    function (g) {
      TX(g, 40, 122, "min Σ ‖ projection − observation ‖²  over cameras + 3D points", { "font-size": 16, fill: C.sub });
      S("rect", { x: 40, y: 146, width: 420, height: 96, rx: 10, fill: "none", stroke: C.teal }, g);
      TX(g, 60, 176, "truncated step (large problems)", { "font-size": 16, fill: C.teal });
      TX(g, 60, 202, "block-diagonal preconditioned CG", { "font-size": 15, fill: C.sub });
      TX(g, 60, 226, "cheap iterations, more of them", { "font-size": 14, fill: C.dim });
      S("rect", { x: 500, y: 146, width: 420, height: 96, rx: 10, fill: "none", stroke: C.blue }, g);
      TX(g, 520, 176, "exact step (small/medium)", { "font-size": 16, fill: C.blue });
      TX(g, 520, 202, "CHOLMOD sparse Cholesky", { "font-size": 15, fill: C.sub });
      TX(g, 520, 226, "solves normal equations via Schur complement", { "font-size": 14, fill: C.dim });
      TX(g, 40, 286, "runtime vs. dense SBA", { "font-size": 15, fill: C.dim });
      var bar1 = S("rect", { x: 40, y: 298, width: 0, height: 26, rx: 4, fill: C.red }, g);
      var bar2 = S("rect", { x: 40, y: 336, width: 0, height: 26, rx: 4, fill: C.teal }, g);
      TX(g, 40, 388, "SBA (Schur + dense Cholesky)  vs.  new solver: less memory, up to 10× faster", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "solver choices" },
        { x: 480, c: C.teal, label: "speed-up vs SBA (up to)" },
        { x: 780, c: C.blue, label: "Rome reconstruction (h)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          bar1.setAttribute("width", 760 * e);
          bar2.setAttribute("width", Math.max(2, 76 * e));
          ctr.set(["2", "10×", fmt(7)]);
        }
      };
    });

  /* ============ scene 7 — Rome in a day ============ */
  step("Rome, 150,000 photos: 13 h matching + 1 h skeletal sets + 7 h reconstruction — on 496 cores, in under a day.",
    "Brute force: 100,000 images → 5×10⁹ pairs → ~11.5 days even at 10 pairs/s/core on 500 cores",
    function (g) {
      var x0 = 60, W = 840, scale = W / 24; /* 24 h axis */
      TX(g, x0, 122, "Rome timeline (hours)", { "font-size": 16, fill: C.sub });
      var seg = [
        { h: 13, c: C.teal, label: "matching · 13 h" },
        { h: 1, c: C.orange, label: "skeletal · 1 h" },
        { h: 7, c: C.blue, label: "reconstruction · 7 h" }
      ];
      var x = x0, bars = [], i;
      for (i = 0; i < seg.length; i++) {
        bars.push(S("rect", { x: x, y: 140, width: seg[i].h * scale, height: 40, rx: 4, fill: seg[i].c }, g));
        x += seg[i].h * scale + 4;
      }
      for (i = 0; i <= 20; i += 4) {
        S("line", { x1: x0 + i * scale, y1: 190, x2: x0 + i * scale, y2: 198, stroke: C.dim, "stroke-width": 1 }, g);
        TX(g, x0 + i * scale, 218, i + "h", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: x0 + 24 * scale, y1: 132, x2: x0 + 24 * scale, y2: 226, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "4 3" }, g);
      TX(g, x0 + 24 * scale - 6, 128, "1 day", { "font-size": 14, fill: C.red, "text-anchor": "end" });
      /* brute-force comparison */
      TX(g, x0, 272, "all-pairs brute force, same cluster:", { "font-size": 16, fill: C.sub });
      var bf = S("rect", { x: x0, y: 286, width: 0, height: 26, rx: 4, fill: C.red, opacity: 0.85 }, g);
      TX(g, x0, 340, "100,000 images → 5,000,000,000 pairs → ~11.5 days at 10 pairs/s/core on 500 cores", { "font-size": 15, fill: C.dim });
      TX(g, x0, 380, "✓ Rome rebuilt in under a day — grail.cs.washington.edu/rome", { "font-size": 17, fill: C.teal, "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "photos in the pipeline" },
        { x: 480, c: C.teal, label: "total hours (matching+skeletal+BA)" },
        { x: 780, c: C.blue, label: "brute force would take" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < bars.length; i2++)
            bars[i2].setAttribute("opacity", clamp(e * 3 - i2 * 0.5, 0, 1));
          bf.setAttribute("width", 840 * clamp(e * 1.4 - 0.5, 0, 1));
          ctr.set([fmt(150000), "21 h", "~11.5 d"]);
        }
      };
    });

  /* ============ mount ============ */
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
    TX(svg, 40, 54, "How 'Rome in a Day' was built", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "150,000 photos → tree proposals → RANSAC → skeletal sets → sparse bundle adjustment.",
      { "font-size": 17, fill: C.sub });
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