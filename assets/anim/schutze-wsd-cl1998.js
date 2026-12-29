/* assets/anim/schutze-wsd-cl1998.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/zeroshot-cot-neurips2022.js (same scaffold).
 * Usage: <script src="assets/anim/schutze-wsd-cl1998.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#3d4956"
  };
  var MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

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

  /* shared 2-D plane geometry (Figure 2/3 sketch): legal axis horizontal 0..350,
     clothes axis vertical 0..250; plot x 120..600, y 380..150 */
  function px(legal) { return 120 + legal / 350 * 480; }
  function py(clothes) { return 380 - clothes / 250 * 230; }
  function plane(g, opts) {
    S("rect", { x: 60, y: 118, width: 560, height: 292, rx: 10, fill: "#12141a", stroke: C.line }, g);
    var i;
    for (i = 0; i <= 4; i++) {
      S("line", { x1: px(i * 87.5), y1: 150, x2: px(i * 87.5), y2: 380, stroke: C.line, "stroke-width": 0.6, opacity: 0.5 }, g);
    }
    S("line", { x1: 120, y1: 380, x2: 600, y2: 380, stroke: C.sub, "stroke-width": 1.4 }, g);
    S("line", { x1: 120, y1: 380, x2: 120, y2: 150, stroke: C.sub, "stroke-width": 1.4 }, g);
    arrow(g, 600, 380, 614, 380, C.sub);
    arrow(g, 120, 150, 120, 136, C.sub);
    TX(g, 560, 400, "LEGAL →", { "font-size": 13, fill: C.sub, "font-weight": 700 });
    TX(g, 128, 146, "↑ CLOTHES", { "font-size": 13, fill: C.sub, "font-weight": 700 });
    if (opts && opts.tag) TX(g, 78, 402, opts.tag, { "font-size": 12.5, fill: C.dim, "font-family": MONO });
  }

  /* ================= scene 1 — the problem: senses without labels ================= */
  step(
    "The paper tackles word sense disambiguation with no labeled data, no dictionary seeds: senses must be induced from raw text alone. Training uses New York Times text from June 1989 to October 1990 (about 435 MB, 60.5M words); the test text comes from a different period, November 1990 plus May 1989.",
    "unlabeled · no seeds · 20 ambiguous words · NYT 1989–1990 training (60.5M words)",
    function (g) {
      TX(g, 60, 116, "THE PROBLEM: ONE WORD FORM, SEVERAL SENSES, ZERO LABELS", { "font-size": 14, fill: C.red, "font-weight": 700 });
      S("rect", { x: 60, y: 130, width: 440, height: 150, rx: 10, fill: "#12141a", stroke: C.line }, g);
      TX(g, 78, 158, "\"The attorney argued the ", { "font-size": 14, fill: C.ink, "font-family": MONO });
      TX(g, 300, 158, "suit", { "font-size": 14, fill: C.red, "font-weight": 800, "font-family": MONO });
      TX(g, 338, 158, " in court.\"", { "font-size": 14, fill: C.ink, "font-family": MONO });
      TX(g, 78, 186, "\"He ordered a new ", { "font-size": 14, fill: C.ink, "font-family": MONO });
      TX(g, 238, 186, "suit", { "font-size": 14, fill: C.red, "font-weight": 800, "font-family": MONO });
      TX(g, 272, 186, " for the wedding.\"", { "font-size": 14, fill: C.ink, "font-family": MONO });
      TX(g, 78, 222, "Same word form - different senses - and no", { "font-size": 13, fill: C.sub });
      TX(g, 78, 242, "hand-labeled corpus exists to learn from.", { "font-size": 13, fill: C.sub });
      TX(g, 78, 268, "How can a machine ever know what 'suit' means here?", { "font-size": 13, fill: C.orange });
      /* right: the two senses of the running example */
      var sA = S("g", { opacity: 0 }, g);
      S("rect", { x: 540, y: 130, width: 380, height: 62, rx: 10, fill: "#131a2b", stroke: C.blue }, sA);
      TX(sA, 558, 156, "SENSE A:  agreement, lawsuit", { "font-size": 15, fill: C.blue, "font-weight": 700 });
      TX(sA, 558, 180, "induced from contexts like {law, statute}", { "font-size": 12.5, fill: C.sub });
      var sB = S("g", { opacity: 0 }, g);
      S("rect", { x: 540, y: 204, width: 380, height: 62, rx: 10, fill: "#241220", stroke: C.red }, sB);
      TX(sB, 558, 230, "SENSE B:  set of clothes", { "font-size": 15, fill: C.red, "font-weight": 700 });
      TX(sB, 558, 254, "induced from contexts like {dress, fabric}", { "font-size": 12.5, fill: C.sub });
      S("rect", { x: 540, y: 284, width: 380, height: 96, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 558, 310, "Study: 20 words (10 natural + 10 pseudowords)", { "font-size": 13, fill: C.ink });
      TX(g, 558, 332, "Senses kept if they cover >=15% of uses", { "font-size": 13, fill: C.sub });
      TX(g, 558, 354, "Rare senses: 0-13.9% each, avg 2.1%", { "font-size": 13, fill: C.sub });
      TX(g, 558, 374, "Most-frequent-sense baseline: 50-90%", { "font-size": 13, fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 260, c: C.blue, label: "ambiguous words studied (Table 2)" },
        { x: 700, c: C.red, label: "sense labels or dictionary seeds used" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          sA.setAttribute("opacity", clamp(e * 2.2 - 0.2, 0, 1));
          sB.setAttribute("opacity", clamp(e * 2.2 - 0.9, 0, 1));
          ctr.set([e > 0.5 ? "20" : "—", e > 0.8 ? "0" : "—"]);
        }
      };
    });

  /* ================= scene 2 — word vectors: counts on a few axes ================= */
  step(
    "Step 2: give every word a vector of co-occurrence counts. In the paper's two-axis sketch, judge scores 300 on LEGAL and 75 on CLOTHES while robe scores 133 and 200 - mirror images, so the two words are opposites in this space. For real runs, local words keep their 1,000 nearest neighbors; global features are truncated to 100 dimensions by SVD.",
    "word vector = co-occurrence counts · judge (300, 75), robe (133, 200) (Figures 1-2, Table 1)",
    function (g) {
      plane(g, { tag: "two-feature sketch of Table 1 (Figure 2)" });
      var jx = px(300), jy = py(75), rx = px(133), ry = py(200);
      var gj = S("g", { opacity: 0 }, g);
      arrow(g, 120, 380, jx, jy, C.blue);
      dot(g, jx, jy, 7, C.blue);
      TX(g, jx - 178, jy - 16, "judge", { "font-size": 15, fill: C.blue, "font-weight": 800 });
      TX(g, jx - 178, jy + 4, "(legal 300, clothes 75)", { "font-size": 12, fill: C.sub, "font-family": MONO });
      var gr = S("g", { opacity: 0 }, g);
      arrow(g, 120, 380, rx, ry, C.red);
      dot(g, rx, ry, 7, C.red);
      TX(g, rx - 120, ry - 12, "robe", { "font-size": 15, fill: C.red, "font-weight": 800 });
      TX(g, rx - 120, ry + 8, "(legal 133, clothes 200)", { "font-size": 12, fill: C.sub, "font-family": MONO });
      S("rect", { x: 660, y: 118, width: 260, height: 292, rx: 10, fill: "#12141a", stroke: C.line }, g);
      TX(g, 678, 146, "FEATURE CHOICES", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      TX(g, 678, 174, "local:", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
      TX(g, 678, 192, "1,000 most frequent", { "font-size": 12.5, fill: C.sub });
      TX(g, 678, 209, "neighbors, 50-word window", { "font-size": 12.5, fill: C.sub });
      TX(g, 678, 236, "global:", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
      TX(g, 678, 254, "20,000 most frequent", { "font-size": 12.5, fill: C.sub });
      TX(g, 678, 271, "corpus features", { "font-size": 12.5, fill: C.sub });
      var svd = S("g", { opacity: 0 }, g);
      S("rect", { x: 672, y: 288, width: 236, height: 56, rx: 8, fill: "#0f2a22", stroke: C.teal }, svd);
      TX(svd, 684, 310, "SVD: 2,000-d → 100-d", { "font-size": 13, fill: C.teal, "font-weight": 700, "font-family": MONO });
      TX(svd, 684, 330, "minutes to 3 hours, space 1/20", { "font-size": 11.5, fill: C.sub });
      TX(g, 678, 372, "χ² or frequency weighting", { "font-size": 12.5, fill: C.sub });
      TX(g, 678, 392, "both tested (Table 4)", { "font-size": 12.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 260, c: C.blue, label: "toy dimensions (2,000 in practice)" },
        { x: 700, c: C.teal, label: "dimensions after SVD (from 1,000 or 2,000)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          gj.setAttribute("opacity", clamp(e * 2.4 - 0.2, 0, 1));
          gr.setAttribute("opacity", clamp(e * 2.4 - 0.9, 0, 1));
          svd.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          ctr.set([e > 0.5 ? "2" : "—", e > 0.85 ? "100" : "—"]);
        }
      };
    });

  /* ================= scene 3 — context vectors: sum the words around a token ================= */
  step(
    "Step 3: map a context to one vector by summing the IDF-weighted vectors of its words, with alpha_i = log(N/n_i) down-weighting ubiquitous terms. In Figure 3 the context {law, judge, statute, suit} pulls the centroid toward LEGAL - so a suit occurring in such a context is the legal sense. This second-order trick makes contexts dense enough to compare.",
    "context vector = centroid of its words' vectors (Figure 3) · IDF alpha_i = log(N/n_i)",
    function (g) {
      plane(g, { tag: "context {law, judge, statute, suit} (Figure 3)" });
      var words = [
        { w: "law", l: 200, c: 40, col: C.blue },
        { w: "judge", l: 320, c: 90, col: C.blue },
        { w: "statute", l: 170, c: 15, col: C.blue },
        { w: "suit", l: 300, c: 60, col: C.orange }
      ];
      var cl = 0, cc = 0, i;
      for (i = 0; i < words.length; i++) { cl += words[i].l; cc += words[i].c; }
      cl /= words.length; cc /= words.length;
      var cx = px(cl), cy = py(cc);
      var groups = [];
      for (i = 0; i < words.length; i++) {
        var wd = words[i], gx = px(wd.l), gy = py(wd.c);
        var gg = S("g", { opacity: 0 }, g);
        arrow(gg, gx, gy, cx, cy, wd.col, "4 4");
        dot(gg, gx, gy, 5, wd.col);
        groups.push(gg);
      }
      for (i = 0; i < words.length; i++) {
        dot(g, 142, 176 + i * 24, 4, words[i].col);
        TX(g, 154, 181 + i * 24, words[i].w, { "font-size": 13, fill: words[i].col, "font-family": MONO });
      }
      var ctrPt = S("g", { opacity: 0 }, g);
      dot(ctrPt, cx, cy, 9, C.teal);
      S("circle", { cx: cx, cy: cy, r: 15, fill: "none", stroke: C.teal, "stroke-width": 1.4 }, ctrPt);
      TX(ctrPt, cx - 46, cy - 24, "context vector", { "font-size": 14, fill: C.teal, "font-weight": 800 });
      var verdict = S("g", { opacity: 0 }, g);
      S("rect", { x: 660, y: 118, width: 260, height: 120, rx: 10, fill: "#0f2a22", stroke: C.teal }, verdict);
      TX(verdict, 678, 146, "centroid leans LEGAL:", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
      TX(verdict, 678, 170, "this occurrence of suit", { "font-size": 13.5, fill: C.ink });
      TX(verdict, 678, 190, "= the LEGAL sense.", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      TX(verdict, 678, 216, "c = sum of IDF-weighted v(w)", { "font-size": 12, fill: C.sub, "font-family": MONO });
      S("rect", { x: 660, y: 254, width: 260, height: 156, rx: 10, fill: "#12141a", stroke: C.line }, g);
      TX(g, 678, 280, "WHY IT WORKS", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      TX(g, 678, 304, "A word's vector points at", { "font-size": 12.5, fill: C.sub });
      TX(g, 678, 321, "its own topics; summing keeps", { "font-size": 12.5, fill: C.sub });
      TX(g, 678, 338, "the shared direction.", { "font-size": 12.5, fill: C.sub });
      TX(g, 678, 362, "Second-order co-occurrence:", { "font-size": 12.5, fill: C.sub });
      TX(g, 678, 379, "words are compared through", { "font-size": 12.5, fill: C.sub });
      TX(g, 678, 396, "the contexts of their neighbors.", { "font-size": 12.5, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 260, c: C.teal, label: "words summed in Figure 3's context" },
        { x: 700, c: C.blue, label: "IDF weight per word" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < groups.length; i++) {
            groups[i].setAttribute("opacity", clamp(e * 3 - i * 0.35, 0, 1));
          }
          ctrPt.setAttribute("opacity", clamp(e * 2.6 - 1.2, 0, 1));
          verdict.setAttribute("opacity", clamp(e * 2.2 - 1.4, 0, 1));
          ctr.set([e > 0.6 ? "4" : "—", e > 0.85 ? "log(N/n)" : "—"]);
        }
      };
    });
  /* ================= scene 4 — Buckshot clustering: senses are centroids ================= */
  step(
    "Step 4: cluster all of a word's context vectors with Buckshot - group-average agglomerative seeding on a random sample of 50 contexts, then five EM iterations over every context. The paper ran 2,000 clustering experiments to keep it stable. Figure 4 shows suit's eight contexts splitting into two fans; each fan's centroid, SENSE 1 and SENSE 2, is one induced sense.",
    "sense vector = cluster centroid (Figure 4) · Buckshot: GAAC seed + 5 EM iterations · 2 or 10 clusters",
    function (g) {
      S("rect", { x: 60, y: 118, width: 580, height: 292, rx: 10, fill: "#12141a", stroke: C.line }, g);
      TX(g, 78, 398, "CONTEXT VECTORS OF suit (Figure 4)", { "font-size": 13, fill: C.dim, "font-family": MONO });
      var c1 = { x: 260, y: 230 }, c2 = { x: 480, y: 320 };
      var up = [[-62, -34], [-8, -62], [48, -22], [14, 26]];
      var lo = [[-66, 12], [-16, -44], [40, -12], [6, 38]];
      var pts = [], hulls = [], i, j;
      var hull1 = S("ellipse", { cx: c1.x - 4, cy: c1.y - 16, rx: 92, ry: 76, fill: "none", stroke: C.blue, "stroke-width": 1.4, "stroke-dasharray": "5 5", opacity: 0 }, g);
      var hull2 = S("ellipse", { cx: c2.x - 8, cy: c2.y - 2, rx: 88, ry: 72, fill: "none", stroke: C.red, "stroke-width": 1.4, "stroke-dasharray": "5 5", opacity: 0 }, g);
      hulls.push(hull1, hull2);
      for (i = 0; i < 4; i++) {
        var d1 = dot(g, c1.x + up[i][0], c1.y + up[i][1], 6, C.blue);
        var d2 = dot(g, c2.x + lo[i][0], c2.y + lo[i][1], 6, C.red);
        pts.push([d1, c1.x + up[i][0], c1.y + up[i][1]], [d2, c2.x + lo[i][0], c2.y + lo[i][1]]);
      }
      for (i = 0; i < 8; i++) TX(g, pts[i][1] + 10, pts[i][2] + 4, "c" + (i + 1), { "font-size": 11.5, fill: C.dim, "font-family": MONO });
      var sq1 = S("rect", { x: c1.x - 9, y: c1.y - 9, width: 18, height: 18, fill: C.teal, opacity: 0 }, g);
      var sq2 = S("rect", { x: c2.x - 9, y: c2.y - 9, width: 18, height: 18, fill: C.orange, opacity: 0 }, g);
      var l1 = TX(g, c1.x - 62, c1.y - 96, "SENSE 1 (legal)", { "font-size": 13.5, fill: C.teal, "font-weight": 800, opacity: 0 });
      var l2 = TX(g, c2.x - 30, c2.y + 76, "SENSE 2 (clothes)", { "font-size": 13.5, fill: C.orange, "font-weight": 800, opacity: 0 });
      S("rect", { x: 680, y: 118, width: 240, height: 292, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 698, 146, "BUCKSHOT", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      TX(g, 698, 172, "1. sample 50 contexts", { "font-size": 12.5, fill: C.sub, "font-family": MONO });
      TX(g, 698, 192, "2. GAAC agglomerative seed", { "font-size": 12.5, fill: C.sub, "font-family": MONO });
      TX(g, 698, 212, "3. 5 EM iterations:", { "font-size": 12.5, fill: C.sub, "font-family": MONO });
      TX(g, 698, 232, "   assign, then refit", { "font-size": 12.5, fill: C.sub, "font-family": MONO });
      TX(g, 698, 252, "   centroids (squared dist)", { "font-size": 12.5, fill: C.sub, "font-family": MONO });
      var gran = S("g", { opacity: 0 }, g);
      S("rect", { x: 692, y: 272, width: 216, height: 62, rx: 8, fill: "#132335", stroke: C.blue }, gran);
      TX(gran, 704, 294, "granularity = 2 or 10 clusters", { "font-size": 12, fill: C.blue, "font-weight": 700 });
      TX(gran, 704, 314, "10 clusters: hand-matched", { "font-size": 11.5, fill: C.sub });
      TX(gran, 704, 330, "senses (Section 4.1)", { "font-size": 11.5, fill: C.sub });
      TX(g, 698, 366, "2,000 clustering experiments", { "font-size": 12.5, fill: C.ink });
      TX(g, 698, 386, "max 2,000 contexts sampled", { "font-size": 12.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 260, c: C.blue, label: "contexts of suit in Figure 4" },
        { x: 700, c: C.teal, label: "EM iterations per run (Buckshot)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < pts.length; i++) {
            var p = pts[i], ph = clamp(e * 2.4 - i * 0.09, 0, 1);
            p[0].setAttribute("cx", lerp(p[1] - 70, p[1], ph));
            p[0].setAttribute("cy", lerp(p[2] + 60, p[2], ph));
          }
          hull1.setAttribute("opacity", clamp(e * 2.6 - 1.1, 0, 1) * 0.9);
          hull2.setAttribute("opacity", clamp(e * 2.6 - 1.3, 0, 1) * 0.9);
          sq1.setAttribute("opacity", clamp(e * 3 - 1.7, 0, 1));
          sq2.setAttribute("opacity", clamp(e * 3 - 1.9, 0, 1));
          l1.setAttribute("opacity", clamp(e * 3 - 2.1, 0, 1));
          l2.setAttribute("opacity", clamp(e * 3 - 2.3, 0, 1));
          gran.setAttribute("opacity", clamp(e * 2 - 0.7, 0, 1));
          ctr.set([e > 0.55 ? "8" : "—", e > 0.85 ? "5" : "—"]);
        }
      };
    });

  /* ================= scene 5 — assignment: nearest centroid wins ================= */
  step(
    "Step 6: disambiguate a held-out occurrence. Map its context to a vector and compare it to every sense vector by normalized correlation - here the cosine of the angle. The nearest sense vector wins; Figure 4's suit context lands on SENSE 1, the legal sense. Test text is from a different period, at most 200 occurrences per word, hand-labeled by the author.",
    "assign to argmax correlation(c, sense vector) · test: Nov 1990 + May 1989, ≤200 occurrences per word",
    function (g) {
      S("rect", { x: 60, y: 118, width: 580, height: 292, rx: 10, fill: "#12141a", stroke: C.line }, g);
      TX(g, 78, 142, "TEST CONTEXT vs SENSE VECTORS", { "font-size": 13, fill: C.dim, "font-family": MONO });
      var c1 = { x: 260, y: 230 }, c2 = { x: 480, y: 320 }, tp = { x: 340, y: 170 };
      /* faded training fans */
      var fan = [[-62, -34], [-8, -62], [48, -22], [14, 26]], i;
      for (i = 0; i < 4; i++) {
        dot(g, c1.x + fan[i][0], c1.y + fan[i][1], 4, C.gray);
        dot(g, c2.x + fan[i][0] * 0.9, c2.y + fan[i][1] * 0.9, 4, C.gray);
      }
      var ln1 = S("line", { x1: tp.x, y1: tp.y, x2: c1.x, y2: c1.y, stroke: C.teal, "stroke-width": 2.2, "stroke-dasharray": "5 4" }, g);
      var ln2 = S("line", { x1: tp.x, y1: tp.y, x2: c2.x, y2: c2.y, stroke: C.red, "stroke-width": 2.2, "stroke-dasharray": "5 4" }, g);
      var d1 = TX(g, 226, 196, "closer", { "font-size": 12.5, fill: C.teal, "font-family": MONO, opacity: 0 });
      var d2 = TX(g, 420, 240, "farther", { "font-size": 12.5, fill: C.red, "font-family": MONO, opacity: 0 });
      var tpG = S("g", { opacity: 0 }, g);
      S("circle", { cx: tp.x, cy: tp.y, r: 12, fill: "none", stroke: C.ink, "stroke-width": 2 }, tpG);
      dot(tpG, tp.x, tp.y, 5, C.ink);
      TX(tpG, tp.x + 22, tp.y - 10, "test context of suit", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      S("rect", { x: c1.x - 9, y: c1.y - 9, width: 18, height: 18, fill: C.teal }, g);
      S("rect", { x: c2.x - 9, y: c2.y - 9, width: 18, height: 18, fill: C.orange }, g);
      TX(g, c1.x - 62, c1.y + 36, "SENSE 1", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      TX(g, c2.x - 22, c2.y + 36, "SENSE 2", { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
      var win = S("g", { opacity: 0 }, g);
      S("rect", { x: 680, y: 118, width: 240, height: 120, rx: 10, fill: "#0f2a22", stroke: C.teal }, win);
      TX(win, 698, 146, "nearest centroid  →  SENSE 1", { "font-size": 14, fill: C.teal, "font-weight": 800, "font-family": MONO });
      TX(win, 698, 172, "suit = agreement / lawsuit", { "font-size": 13, fill: C.ink });
      TX(win, 698, 194, "nearest sense vector wins", { "font-size": 12.5, fill: C.sub });
      TX(win, 698, 216, "(normalized correlation)", { "font-size": 12.5, fill: C.sub });
      S("rect", { x: 680, y: 254, width: 240, height: 156, rx: 10, fill: "#12141a", stroke: C.line }, g);
      TX(g, 698, 280, "TEST PROTOCOL", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      TX(g, 698, 304, "different text period", { "font-size": 12.5, fill: C.sub });
      TX(g, 698, 322, "(Nov 1990, May 1989)", { "font-size": 12.5, fill: C.sub });
      TX(g, 698, 344, "≤200 test occurrences/word", { "font-size": 12.5, fill: C.sub });
      TX(g, 698, 362, "46 MB, 5.4M words total", { "font-size": 12.5, fill: C.sub });
      TX(g, 698, 384, "labels hand-checked", { "font-size": 12.5, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 260, c: C.teal, label: "sense vectors compared (Figure 4's suit)" },
        { x: 700, c: C.orange, label: "avg rare-sense share of test uses" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          tpG.setAttribute("opacity", clamp(e * 3 - 0.2, 0, 1));
          ln1.setAttribute("opacity", clamp(e * 2.4 - 0.7, 0, 1));
          d1.setAttribute("opacity", clamp(e * 2.4 - 1.0, 0, 1));
          ln2.setAttribute("opacity", clamp(e * 2.4 - 1.1, 0, 1));
          d2.setAttribute("opacity", clamp(e * 2.4 - 1.4, 0, 1));
          win.setAttribute("opacity", clamp(e * 2.6 - 1.6, 0, 1));
          ctr.set([e > 0.7 ? "2" : "—", e > 0.9 ? "2.1%" : "—"]);
        }
      };
    });

  /* ================= scene 6 — results: representation wins, 94% ================= */
  step(
    "Results: the representation is what matters. Tukey W tests over 10 replicates put every gap significant at alpha = 0.01: accuracy climbs from 76% (local chi-squared, term vectors) to 94% (global frequency features, SVD). The same features power retrieval: sense-based indexing lifts TREC-1 average precision by 7.4%, and 14.4% when combined with word evidence.",
    "Table 4 (Tukey W, lsd 0.034) · Section 4.2 TREC-1 · ACL 2023 Test-of-Time Award",
    function (g) {
      var rows = [
        { name: "local χ² · terms", v: 76 },
        { name: "local freq · terms", v: 81 },
        { name: "local freq · SVD", v: 88 },
        { name: "local χ² · SVD", v: 90 },
        { name: "global freq · SVD", v: 94 }
      ];
      var X0 = 330, W = 420, MAX = 100;
      TX(g, 60, 116, "AVERAGE DISCRIMINATION ACCURACY, 20 WORDS (TABLE 4)", { "font-size": 14, fill: C.sub, "font-weight": 700 });
      var bars = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 140 + i * 52;
        TX(g, 60, y + 20, rows[i].name, { "font-size": 14, fill: C.ink, "font-weight": 700, "font-family": MONO });
        var last = i === rows.length - 1;
        var b = S("rect", { x: X0, y: y, width: 0, height: 24, rx: 4, fill: last ? C.teal : C.gray }, g);
        var t = TX(g, X0 + 8, y + 17, "", { "font-size": 13.5, fill: last ? C.teal : C.sub, "font-family": MONO, "font-weight": 700 });
        bars.push({ b: b, t: t, r: rows[i] });
      }
      var note = S("g", { opacity: 0 }, g);
      TX(note, 60, 396, "every difference significant (Tukey W, α = 0.01, lsd = 0.034, 10 replicates)", { "font-size": 12.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "avg accuracy, global freq + SVD" },
        { x: 480, c: C.blue, label: "sense-based IR precision gain" },
        { x: 780, c: C.orange, label: "word+sense combined IR gain" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < bars.length; i++) {
            var br = bars[i], p = clamp(e * 1.9 - i * 0.22, 0, 1);
            var w = W * br.r.v / MAX * p;
            br.b.setAttribute("width", w);
            br.t.setAttribute("x", X0 + w + 8);
            br.t.textContent = p > 0.15 ? br.r.v + "%" : "";
          }
          note.setAttribute("opacity", clamp(e * 2.4 - 1.3, 0, 1));
          ctr.set([
            e > 0.75 ? "94%" : "—",
            e > 0.85 ? "+7.4%" : "—",
            e > 0.95 ? "+14.4%" : "—"
          ]);
        }
      };
    });
  /* ================= engine (shared scaffold, see zeroshot-cot-neurips2022.js) ================= */
  var DUR = 2600, HOLD = 500;
  function mount(el) {
    var qs = new URLSearchParams(window.location.search);
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    (el || document.body).appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "AUTOMATIC WORD SENSE DISCRIMINATION", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Schütze, CL 1998 — cluster context vectors; each centroid is a sense · 94% avg accuracy, no labels", { "font-size": 15, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, st: st, api: st.build(g) };
    });
    var style = document.createElement("style");
    style.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:8px 18px;border-radius:10px;border:1px solid #232c37;background:#161c24;color:#eef3f8;font-size:15px;cursor:pointer}" +
      ".pwa-nav{background:#3b82f6!important;border-color:#3b82f6!important;color:#fff!important;font-weight:700}" +
      ".pwa-play{background:#2dd4bf!important;border-color:#2dd4bf!important;color:#04231c!important;font-weight:700}" +
      ".pwa-cap{flex:1 1 320px;font-size:14.5px;line-height:1.45;color:#c6d2dd;min-width:220px}" +
      ".pwa-ind{font-size:13px;color:#66737f;white-space:nowrap}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.setAttribute("class", "pwa-ctl");
    root.appendChild(ctl);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      if (cls) b.setAttribute("class", cls);
      if (title) b.setAttribute("title", title);
      ctl.appendChild(b);
      return b;
    }
    var bPrev = btn("‹ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ›", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.setAttribute("class", "pwa-cap");
    ctl.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.setAttribute("class", "pwa-ind");
    ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(qs.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "inline" : "none"); });
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (style.parentNode) style.parentNode.removeChild(style);
      root.innerHTML = "";
    };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();