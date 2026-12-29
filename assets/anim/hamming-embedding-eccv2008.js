/* hamming-embedding-eccv2008 — animated explainer for Jegou, Douze & Schmid 2008,
 * "Hamming Embedding and Weak Geometric Consistency for Large Scale Image Search"
 * (ECCV 2008, Koenderink Prize 2018). PaperAward site. Vanilla JS + inline SVG.
 * Usage: <script src="assets/anim/hamming-embedding-eccv2008.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 38, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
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

  /* ============ scene 1 — the BOF problem: one integer per cell ============ */
  step("Scene 1: BOF collapses a descriptor to its cell id — inside the cell, everything looks identical.",
    "k = 1000 words: the true nearest neighbour of the query lands in the same cell only 45% of the time",
    function (g) {
      TX(g, 40, 122, "one Voronoi cell = one visual word. Plain BOF votes with that single integer.",
        { "font-size": 16, fill: C.sub });
      /* cell on the left */
      var cx = 250, cy = 280;
      S("circle", { cx: cx, cy: cy, r: 120, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g);
      /* centroid */
      var star = S("g", {}, g);
      S("path", { d: "M" + cx + " " + (cy - 12) + " L" + (cx + 4) + " " + (cy - 4) + " L" + (cx + 12) + " " + cy + " L" + (cx + 4) + " " + (cy + 4) + " L" + cx + " " + (cy + 12) + " L" + (cx - 4) + " " + (cy + 4) + " L" + (cx - 12) + " " + cy + " L" + (cx - 4) + " " + (cy - 4) + " Z", fill: C.orange }, star);
      TX(g, cx + 18, cy + 4, "centroid (cell 417)", { "font-size": 12, fill: C.dim });
      /* descriptors in the cell */
      var pts = [[-70, -40], [30, -70], [70, 20], [-20, 60], [-80, 30], [45, 45], [10, -25], [-40, -5]], i;
      for (i = 0; i < pts.length; i++) {
        S("rect", { x: cx + pts[i][0] - 5, y: cy + pts[i][1] - 5, width: 10, height: 10, fill: C.blue }, g);
      }
      /* query point outside, true NN far away but same cell */
      var q = { x: 620, y: 210 };
      var nn = { x: cx + 30, y: cy - 70 };
      var link = S("line", { x1: q.x, y1: q.y, x2: nn.x, y2: nn.y, stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      S("circle", { cx: q.x, cy: q.y, r: 9, fill: C.teal }, g);
      TX(g, q.x - 12, q.y - 18, "query descriptor", { "font-size": 13, fill: C.teal, "text-anchor": "end" });
      S("circle", { cx: nn.x, cy: nn.y, r: 9, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, nn.x + 14, nn.y - 12, "true nearest neighbour", { "font-size": 13, fill: C.teal });
      var vote = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 260, width: 240, height: 54, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, vote);
      TX(vote, 680, 284, "every descriptor here", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(vote, 680, 304, "casts the SAME vote: id 417", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 160, c: C.blue, label: "k-means words k" },
        { x: 480, c: C.teal, label: "true-NN found in the same cell" },
        { x: 800, c: C.red, label: "votes that carry no detail" }
      ]);
      return {
        update: function (t) {
          var lk = ease(clamp((t - 0.2) * 2, 0, 1));
          link.setAttribute("opacity", lk * 0.9);
          vote.setAttribute("opacity", ease(clamp((t - 0.5) * 2.5, 0, 1)));
          ctr.set(["1000", Math.round(45 * ease(clamp(t * 1.8, 0, 1))) + "%", "55%"]);
        }
      };
    });

  /* ============ scene 2 — the 64-bit binary signature ============ */
  step("Scene 2: keep a 64-bit signature next to every descriptor: bit i is 1 when the projected coordinate beats a threshold.",
    "b_i(x) = 1 if z_i > threshold, where z = P·x with a random projection P — the signature costs 8 bytes",
    function (g) {
      TX(g, 40, 122, "project the 128-d descriptor once with a fixed random matrix P; 64 coordinates, one threshold each.",
        { "font-size": 15, fill: C.sub });
      var bits = "", ybits = "", i;
      for (i = 0; i < 64; i++) bits += ((i * i + 3 * i) % 5 < 2) ? "1" : "0";
      ybits = bits;
      for (i = 0; i < 17; i++) { var fi = (3 * i + 5) % 64; ybits = ybits.substring(0, fi) + (ybits[fi] === "1" ? "0" : "1") + ybits.substring(fi + 1); }
      var x1 = 60, y1 = 155, x2 = 560, y2 = 155;
      TX(g, x1, y1 - 12, "b(x) — query signature", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(g, x2, y1 - 12, "b(y) — database signature", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      for (i = 0; i < 64; i++) {
        var r = Math.floor(i / 16), c = i % 16;
        S("rect", { x: x1 + c * 21, y: y1 + r * 21, width: 18, height: 18, rx: 3, fill: bits[i] === "1" ? C.teal : C.grey }, g);
        S("rect", { x: x2 + c * 21, y: y2 + r * 21, width: 18, height: 18, rx: 3, fill: ybits[i] === "1" ? C.blue : C.grey }, g);
      }
      var diff = S("g", { opacity: 0 }, g);
      S("rect", { x: x1 - 6, y: y1 - 6, width: 15 * 21 + 18 + 12, height: 3 * 21 + 18 + 12, rx: 6, fill: "none", stroke: C.red, "stroke-width": 2.5 }, diff);
      for (i = 0; i < 17; i++) {
        var di = (3 * i + 5) % 64, dr = Math.floor(di / 16), dc = di % 16;
        S("rect", { x: x1 + dc * 21 - 2, y: y1 + dr * 21 - 2, width: 22, height: 22, rx: 4, fill: "none", stroke: C.red, "stroke-width": 2 }, diff);
      }
      var htx = TX(g, 480, 278, "h = 17 bits differ", { "font-size": 20, fill: C.red, "font-weight": 800, "text-anchor": "middle", opacity: 0 });
      var eq = S("g", { opacity: 0 }, g);
      S("rect", { x: 150, y: 296, width: 660, height: 62, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, eq);
      TX(eq, 480, 322, "h(x, y) = number of disagreeing bits — one XOR + popcount per entry", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(eq, 480, 344, "at query time this test is far cheaper than updating a BOF score", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "bits per descriptor" },
        { x: 480, c: C.blue, label: "bytes added per entry" },
        { x: 800, c: C.red, label: "differing bits h" }
      ]);
      return {
        update: function (t) {
          htx.setAttribute("opacity", ease(clamp((t - 0.45) * 2.5, 0, 1)));
          diff.setAttribute("opacity", ease(clamp((t - 0.45) * 2.5, 0, 1)) * 0.9);
          eq.setAttribute("opacity", ease(clamp((t - 0.6) * 2.5, 0, 1)));
          ctr.set(["64", "8", String(Math.round(17 * ease(clamp(t * 1.6 - 0.3, 0, 1))))]);
        }
      };
    });

  /* ============ scene 3 — the threshold ht trades recall for speed ============ */
  step("Scene 3: accept an entry only when h ≤ ht. A tight ht filters almost everything and keeps almost all true neighbours.",
    "ht = 22: filters ~97% of cell descriptors, keeps 53% of the 5-NN · ht = 28: filters 77%, keeps 94%",
    function (g) {
      TX(g, 40, 122, "two curves vs the threshold ht (0 = accept everything, 64 = reject everything)", { "font-size": 16, fill: C.sub });
      var ox = 130, oy = 380, w = 700, h = 220;
      S("line", { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: ox, y1: oy, x2: ox, y2: oy - h, stroke: C.line, "stroke-width": 1.5 }, g);
      for (var i = 0; i <= 4; i++) {
        var v = i / 4;
        TX(g, ox - 12, oy - v * h + 5, (v * 100).toFixed(0) + "%", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      }
      for (var j = 0; j <= 4; j++) {
        TX(g, ox + (j / 4) * w, oy + 22, String(j * 16), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 60, oy - h - 14, "fraction", { "font-size": 13, fill: C.dim });
      /* kept NN curve: 1 -> ~0.94 slowly; rejected fraction curve: 0 -> ~0.97 */
      function curve(pts, color) {
        var d = "";
        for (var i = 0; i < pts.length; i++) {
          d += (i ? " L" : "M") + (ox + pts[i][0] / 64 * w) + " " + (oy - pts[i][1] * h);
        }
        return S("path", { d: d, fill: "none", stroke: color, "stroke-width": 3 }, g);
      }
      curve([[0, 1], [8, 0.99], [16, 0.98], [22, 0.94], [28, 0.9], [40, 0.72], [64, 0.35]], C.teal);
      curve([[0, 0], [8, 0.55], [16, 0.85], [22, 0.97], [28, 1], [40, 1], [64, 1]], C.red);
      /* legend, bottom-right of the plot (empty region) */
      var lgx = ox + w - 215, lgy = oy - 52;
      S("line", { x1: lgx, y1: lgy - 4, x2: lgx + 26, y2: lgy - 4, stroke: C.teal, "stroke-width": 3 }, g);
      TX(g, lgx + 34, lgy, "true 5-NN kept", { "font-size": 13, fill: C.teal });
      S("line", { x1: lgx, y1: lgy + 20, x2: lgx + 26, y2: lgy + 20, stroke: C.red, "stroke-width": 3 }, g);
      TX(g, lgx + 34, lgy + 24, "cell descriptors kept", { "font-size": 13, fill: C.red });
      var mk = S("line", { x1: ox + 22 / 64 * w, y1: oy, x2: ox + 22 / 64 * w, y2: oy - h, stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g);
      var lbl = S("g", { opacity: 0 }, g);
      S("rect", { x: ox + 22 / 64 * w + 10, y: oy - h + 8, width: 250, height: 56, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.5 }, lbl);
      TX(lbl, ox + 22 / 64 * w + 22, oy - h + 32, "ht = 22 → keep 3%, recall 53% of 5-NN", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      TX(lbl, ox + 22 / 64 * w + 22, oy - h + 52, "ht = 28 → keep 23%, recall 94%", { "font-size": 13, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 160, c: C.red, label: "cell descriptors filtered at ht = 22" },
        { x: 480, c: C.teal, label: "true 5-NN still retrieved" },
        { x: 800, c: C.orange, label: "chosen ht (Holidays & Oxford)" }
      ]);
      return {
        update: function (t) {
          var a = ease(clamp((t - 0.4) * 2.2, 0, 1));
          mk.setAttribute("opacity", a);
          lbl.setAttribute("opacity", ease(clamp((t - 0.6) * 2.5, 0, 1)));
          ctr.set([Math.round(97 * ease(clamp(t * 1.7 - 0.2, 0, 1))) + "%", "53%", "22"]);
        }
      };
    });

  /* ============ scene 4 — weak geometric consistency ============ */
  step("Scene 4: WGC keeps, per image, two tiny histograms of angle and log-scale differences; votes only count where geometry agrees.",
    "score(image) = min(max angle histogram, max scale histogram) — cheap, conservative, no full affine fit",
    function (g) {
      TX(g, 40, 122, "for every image in the database, two 8-bin histograms summarise how its matches rotate and scale.",
        { "font-size": 15, fill: C.sub });
      function hist(x, y, title, color, hot) {
        TX(g, x, y - 10, title, { "font-size": 14, fill: color, "font-weight": 700 });
        var bins = [];
        for (var i = 0; i < 8; i++) {
          bins.push(S("rect", { x: x + i * 26, y: y, width: 22, height: 90, rx: 3, fill: i === hot ? color : C.grey, opacity: i === hot ? 0.95 : 0.55 }, g));
        }
        return bins;
      }
      hist(90, 168, "Δangle histogram — image #3", C.blue, 5);
      hist(560, 168, "Δlog-scale histogram — image #3", C.purple, 2);
      TX(g, 90, 284, "rotation bins", { "font-size": 12, fill: C.dim });
      TX(g, 560, 284, "scale bins", { "font-size": 12, fill: C.dim });
      var vote = S("g", { opacity: 0 }, g);
      S("rect", { x: 130, y: 304, width: 700, height: 86, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, vote);
      TX(vote, 480, 332, "a query entry votes through the bin its own Δangle / Δscale falls in", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(vote, 480, 356, "final score = min(max of the two histograms) — a lower bound of the joint max,", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(vote, 480, 376, "conservative because angle and scale mismatch are nearly independent (eqs. 13–14)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 160, c: C.blue, label: "angle bins per image" },
        { x: 480, c: C.purple, label: "scale bins per image" },
        { x: 800, c: C.orange, label: "extra bytes per image" }
      ]);
      return {
        update: function (t) {
          vote.setAttribute("opacity", ease(clamp((t - 0.45) * 2.2, 0, 1)));
          ctr.set(["8", "8", "128"]);
        }
      };
    });

  /* ============ scene 5 — stacking HE and WGC (Table 2) ============ */
  step("Scene 5: the two filters stack. On Holidays (k = 20k) mAP climbs from 0.446 to 0.751.",
    "Table 2, Holidays k = 20k: BOF 0.4463 · WGC 0.6446 · HE 0.7181 · HE + WGC 0.7463–0.7507",
    function (g) {
      TX(g, 40, 122, "mean average precision, Holidays dataset, k = 20 000 (Table 2)", { "font-size": 16, fill: C.sub, "font-weight": 700 });
      var L = [
        { v: 0.4463, lab: "BOF baseline", c: C.grey },
        { v: 0.6446, lab: "WGC only", c: C.purple },
        { v: 0.7181, lab: "HE (ht 22)", c: C.teal },
        { v: 0.7507, lab: "HE + WGC", c: C.orange }
      ];
      var base = 400, i, bars = [];
      for (i = 0; i < L.length; i++) {
        var x = 110 + i * 190, h = L[i].v * 320;
        bars.push({
          rect: S("rect", { x: x, y: base, width: 90, height: 0, rx: 5, fill: L[i].c }, g),
          tx: TX(g, x + 45, base, L[i].v.toFixed(3), { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 800, opacity: 0 }),
          h: h
        });
        TX(g, x + 45, base + 24, L[i].lab, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 70, y1: base, x2: 890, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 0; i <= 3; i++) {
        TX(g, 62, base - i * 80 + 5, (i * 0.25).toFixed(2), { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      }
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var gr = ease(clamp(t * 2 - i * 0.13, 0, 1));
            bars[i].rect.setAttribute("height", bars[i].h * gr);
            bars[i].rect.setAttribute("y", base - bars[i].h * gr);
            bars[i].tx.setAttribute("y", base - bars[i].h * gr - 8);
            bars[i].tx.setAttribute("opacity", gr > 0.95 ? 1 : 0);
          }
        }
      };
    });

  /* ============ scene 6 — headline: search holds up as the database grows ============ */
  step("Scene 6: the headline — as distractors grow 1000×, BOF collapses and HE + WGC holds.",
    "Table 3, Holidays k = 200k: BOF 0.673 → 0.306 · WGC + HE 0.855 → 0.618 · and HE is 2.4× faster than baseline per query",
    function (g) {
      TX(g, 40, 122, "mAP vs database size — Holidays + Flickr1M distractors (Table 3)", { "font-size": 16, fill: C.sub, "font-weight": 700 });
      var ox = 130, oy = 390, w = 640, h = 230, i;
      S("line", { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: ox, y1: oy, x2: ox, y2: oy - h, stroke: C.line, "stroke-width": 1.5 }, g);
      var sizes = ["1.5k", "11.5k", "101k", "1M"];
      var bof = [0.673, 0.557, 0.431, 0.306], wgc = [0.855, 0.789, 0.708, 0.618];
      for (i = 0; i < 4; i++) {
        TX(g, ox + (i / 3) * w, oy + 22, sizes[i], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      for (i = 0; i <= 4; i++) {
        TX(g, ox - 10, oy - (i / 4) * h + 5, (i / 4).toFixed(2), { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      }
      TX(g, ox + w / 2, oy + 46, "number of database images", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      function poly(vals, color) {
        var d = "";
        for (var i = 0; i < vals.length; i++) d += (i ? " L" : "M") + (ox + (i / 3) * w) + " " + (oy - vals[i] * h);
        var p = S("path", { d: d, fill: "none", stroke: color, "stroke-width": 3.5, "stroke-dasharray": 900, "stroke-dashoffset": 900 }, g);
        for (var j = 0; j < vals.length; j++) {
          S("circle", { cx: ox + (j / 3) * w, cy: oy - vals[j] * h, r: 5, fill: color, opacity: 0, class: "dot" }, g);
        }
        return p;
      }
      var p1 = poly(wgc, C.teal), p2 = poly(bof, C.red);
      var dots = g.querySelectorAll(".dot");
      TX(g, ox + 45, oy - h + 4, "WGC + HE", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(g, ox + w - 150, oy - 0.16 * h, "BOF", { "font-size": 15, fill: C.red, "font-weight": 700 });
      var card = S("g", { opacity: 0 }, g);
      S("rect", { x: 620, y: 150, width: 300, height: 92, rx: 10, fill: "#141b23", stroke: C.orange, "stroke-width": 2 }, card);
      TX(card, 770, 180, "1M images, k = 20k queries", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(card, 770, 206, "HE: 1.16 s per query", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      TX(card, 770, 228, "vs 2.74 s for plain BOF (Table 1)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          var a = ease(clamp(t * 1.8, 0, 1));
          p1.setAttribute("stroke-dashoffset", 900 * (1 - a));
          var b = ease(clamp((t - 0.15) * 1.8, 0, 1));
          p2.setAttribute("stroke-dashoffset", 900 * (1 - b));
          for (var i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", a > 0.85 ? 1 : 0);
          card.setAttribute("opacity", ease(clamp((t - 0.6) * 2.5, 0, 1)));
        }
      };
    });

  /* ============ mount ============ */
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Filtering the inverted file — Jégou, Douze & Schmid, 2008", { "font-size": 28, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hamming Embedding + Weak Geometric Consistency: big-decimal image search on one machine.",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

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
      raf = 0;
      if (last === null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      if (playing || t < 1) raf = requestAnimationFrame(tick);
      else render();
    }
    function kick() { if (!raf) { last = null; raf = requestAnimationFrame(tick); } }

    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; playing = false; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; kick(); });
    bPlay.addEventListener("click", function () { playing = !playing; if (playing && t >= 1) t = 0; kick(); render(); });

    el._pwaDestroy = function () {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      el.innerHTML = "";
    };
    render();
    kick();
  }

  window.PaperAnim = { mount: mount };
})();