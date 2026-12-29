/* Lee 1999, Measures of Distributional Similarity (ACL 1999) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/distsim-measures-acl1999.js"></script>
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
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  var STEPS = [];

  /* ================= scene 1 — sparsity breaks conditional estimates ========= */
  step(
    "Maximum-likelihood estimates die on sparse data: most noun-verb pairs never occur, so P(v|n) = 0.",
    "Setup: 1988 AP newswire; 12% of test bigrams unseen (Essen & Steinbiss 1992); backoff error: 51%.",
    function (g) {
      var nouns = ["apple", "banana", "cherry", "dog", "idea", "river"];
      var verbs = ["eat", "make", "buy", "see", "love", "get", "take", "find", "give"];
      var r = mulberry32(1999);
      var rows = [], i, j, cnt;

      TX(g, 40, 128, "Counts in one million words (noun rows, verb columns)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      for (j = 0; j < verbs.length; j++)
        TX(g, 196 + j * 47, 158, verbs[j], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      for (i = 0; i < nouns.length; i++) {
        var y = 172 + i * 40;
        var lab = TX(g, 40, y + 20, nouns[i], { "font-size": 15, fill: C.sub, "font-weight": 700 });
        var cells = [], isZero = nouns[i] === "idea";
        for (j = 0; j < verbs.length; j++) {
          cnt = isZero ? 0 : Math.floor(r() * r() * 40);
          var rect = S("rect", {
            x: 172 + j * 47, y: y, width: 42, height: 30, rx: 4,
            fill: cnt === 0 ? "#1a2129" : C.line, stroke: C.line, "stroke-width": 1
          }, g);
          var num = TX(g, 193 + j * 47, y + 20, cnt === 0 ? "0" : String(cnt), {
            "font-size": 13, fill: cnt === 0 ? C.dim : C.ink, "text-anchor": "middle"
          });
          cells.push({ rect: rect, num: num, c: cnt });
        }
        rows.push({ y: y, cells: cells, isZero: isZero, lab: lab });
      }

      /* zero-row callout */
      var zeroNote = TX(g, 40, 428, "\"idea\" occurs with none of these verbs: P(v|n) = 0 for every v.", { "font-size": 15, fill: C.red });

      /* right panel */
      var px = 660;
      var t1 = TX(g, px, 150, "Sparse, yet everywhere:", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var t2 = TX(g, px, 182, "75% / 25% train-test split of 1M words:", { "font-size": 15, fill: C.sub });
      var big12 = TX(g, px, 246, "12%", { "font-size": 56, "font-weight": 800, fill: C.orange });
      var t3 = TX(g, px, 278, "of test bigrams never seen in training", { "font-size": 15, fill: C.sub });

      var barBg = S("rect", { x: px, y: 330, width: 240, height: 34, rx: 6, fill: "#1a2129" }, g);
      var bar = S("rect", { x: px, y: 330, width: 0, height: 34, rx: 6, fill: C.red }, g);
      var barLab = TX(g, px, 320, "Backoff (ignores the noun):", { "font-size": 15, fill: C.sub });
      var big51 = TX(g, 888, 355, "51%", { "font-size": 24, "font-weight": 800, fill: "#2a0a14", "text-anchor": "end" });
      var t4 = TX(g, px, 396, "average error on the proxy task", { "font-size": 14, fill: C.dim });

      return {
        update: function (t) {
          var i2, j2, row, f;
          for (i2 = 0; i2 < rows.length; i2++) {
            row = rows[i2];
            for (j2 = 0; j2 < row.cells.length; j2++) {
              f = ease(clamp(t * 8 - i2 - j2 * 0.12, 0, 1));
              row.cells[j2].rect.setAttribute("opacity", f);
              row.cells[j2].num.setAttribute("opacity", f);
            }
            if (row.isZero) {
              var pulse = t > 0.45 ? 0.55 + 0.45 * Math.sin((t - 0.45) * 26) : 0;
              row.lab.setAttribute("fill", t > 0.45 ? C.red : C.sub);
              for (j2 = 0; j2 < row.cells.length; j2++)
                row.cells[j2].rect.setAttribute("stroke", pulse > 0.3 ? C.red : C.line);
            }
          }
          zeroNote.setAttribute("opacity", ease(clamp((t - 0.5) * 6, 0, 1)));
          big12.setAttribute("opacity", ease(clamp((t - 0.35) * 5, 0, 1)));
          t2.setAttribute("opacity", ease(clamp((t - 0.3) * 5, 0, 1)));
          t3.setAttribute("opacity", ease(clamp((t - 0.45) * 5, 0, 1)));
          barLab.setAttribute("opacity", ease(clamp((t - 0.6) * 5, 0, 1)));
          barBg.setAttribute("opacity", ease(clamp((t - 0.6) * 5, 0, 1)));
          bar.setAttribute("width", 240 * ease(clamp((t - 0.62) * 4, 0, 1)));
          big51.setAttribute("opacity", ease(clamp((t - 0.85) * 6, 0, 1)));
          t4.setAttribute("opacity", ease(clamp((t - 0.85) * 6, 0, 1)));
        }
      };
    }
  );
  /* ================= scene 2 — distance-weighted averaging, Eq. (1) ========== */
  step(
    "Don't estimate P(v|n) from n alone: average the estimates of the contexts similar to n, weighted by similarity.",
    "Equation (1): each context m in S(n) contributes P(v|m), weighted by sim(n,m).",
    function (g) {
      TX(g, 40, 128, "Neighbor contexts of the noun n = \"apple\", ranked by similarity", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var names = ["pear", "peach", "orange", "plum"];
      var sims = [0.86, 0.71, 0.55, 0.38];
      var pvs = [0.42, 0.30, 0.11, 0.07]; /* P(v = "eat" | m) */
      var rows = [], i;
      for (i = 0; i < names.length; i++) {
        var y = 158 + i * 56;
        TX(g, 40, y + 24, names[i], { "font-size": 16, "font-weight": 700, fill: C.ink });
        var bar = S("rect", { x: 130, y: y + 8, width: 0, height: 22, rx: 4, fill: C.blue }, g);
        var wLab = TX(g, 130 + sims[i] * 220 + 10, y + 25, "sim = " + sims[i].toFixed(2), { "font-size": 14, fill: C.sub });
        var pLab = TX(g, 480, y + 25, "P(eat | m) = " + pvs[i].toFixed(2), { "font-size": 14, fill: C.teal });
        rows.push({ bar: bar, wLab: wLab, pLab: pLab, y: y });
      }
      TX(g, 40, 392, "Weighted average:", { "font-size": 16, fill: C.sub });
      var avgBar = S("rect", { x: 190, y: 374, width: 0, height: 26, rx: 5, fill: C.teal }, g);
      var avgTx = TX(g, 200, 393, "", { "font-size": 16, "font-weight": 800, fill: C.bg });
      var eq = TX(g, 480, 384,
        "P(v|n) = Sum sim(n,m) P(v|m) / Sum sim(n,m)",
        { "font-size": 15, fill: C.orange, "font-family": "ui-monospace,monospace" });
      var eq2 = TX(g, 480, 408,
        "summed over all m in S(n)",
        { "font-size": 13, fill: C.sub, "font-family": "ui-monospace,monospace" });
      var note = TX(g, 40, 440, "The estimate for \"apple\" now borrows evidence from every similar noun — no row is ever all-zero.",
        { "font-size": 15, fill: C.dim });

      var wSum = 0, num = 0, j;
      for (j = 0; j < rows.length; j++) { wSum += sims[j]; num += sims[j] * pvs[j]; }
      var avg = num / wSum; /* 0.2868... */

      return {
        update: function (t) {
          for (var i2 = 0; i2 < rows.length; i2++) {
            var f = ease(clamp(t * 6 - i2, 0, 1));
            rows[i2].bar.setAttribute("width", 220 * sims[i2] * f);
            rows[i2].wLab.setAttribute("opacity", f);
            rows[i2].pLab.setAttribute("opacity", ease(clamp(t * 6 - i2 - 0.5, 0, 1)));
          }
          var g2 = ease(clamp((t - 0.68) * 4, 0, 1));
          avgBar.setAttribute("width", 260 * avg * 2.2 * g2);
          avgTx.setAttribute("opacity", g2);
          avgTx.setAttribute("x", 200 + 260 * avg * 2.2 * g2 - 96);
          avgTx.textContent = (avg * g2).toFixed(3);
          eq.setAttribute("opacity", ease(clamp((t - 0.72) * 5, 0, 1)));
          eq2.setAttribute("opacity", ease(clamp((t - 0.78) * 5, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.85) * 6, 0, 1)));
        }
      };
    }
  );

  /* ================= scene 3 — the proxy decision task ======================== */
  step(
    "There is no gold standard for similarity, so Lee builds a proxy task: decide which of two statistically identical verbs fits a noun.",
    "587,833 train pairs (80%); the 20% test set splits into five partitions.",
    function (g) {
      /* pipeline boxes */
      var boxes = [
        { x: 40, w: 250, l1: "1988 AP newswire", l2: "Church (1988) + Yarowsky tools" },
        { x: 330, w: 250, l1: "1,000 nouns x verbs", l2: "587,833 train pairs (80%)" },
        { x: 620, w: 300, l1: "5 test partitions", l2: "v2 fabricated: P(v2) = P(v1)" }
      ];
      var bxs = [], i;
      for (i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        var rect = S("rect", { x: b.x, y: 120, width: b.w, height: 64, rx: 8, fill: "#161d25", stroke: C.line }, g);
        var t1 = TX(g, b.x + b.w / 2, 146, b.l1, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        var t2 = TX(g, b.x + b.w / 2, 170, b.l2, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        bxs.push({ rect: rect, t1: t1, t2: t2 });
        if (i < 2) TX(g, b.x + b.w + 6, 158, "->", { "font-size": 20, fill: C.dim });
      }

      /* the decision */
      TX(g, 40, 236, "Which verb fits \"apple\" better?", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var barY = 258, maxH = 90;
      var v1 = S("rect", { x: 90, y: barY + maxH, width: 56, height: 0, rx: 4, fill: C.teal }, g);
      var v2 = S("rect", { x: 190, y: barY + maxH, width: 56, height: 0, rx: 4, fill: C.blue }, g);
      TX(g, 118, barY + maxH + 24, "eat", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 218, barY + maxH + 24, "make", { "font-size": 16, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      var p1 = TX(g, 118, barY + maxH - 8, "P = 0.0031", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var p2 = TX(g, 218, barY + maxH - 8, "P = 0.0030", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 40, 404, "Unigram counts alone:", { "font-size": 14, fill: C.dim });
      TX(g, 40, 424, "P(v2) = P(v1) by construction.", { "font-size": 14, fill: C.dim });

      /* evidence counting */
      TX(g, 380, 236, "Evidence from the top-k similar contexts S(f,k)(n):", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var votes = [
        { m: "fruit", a: "eat", b: "make", win: 1 }, { m: "juice", a: "eat", b: "drink", win: 1 },
        { m: "pie", a: "bake", b: "eat", win: 0 }, { m: "skin", a: "eat", b: "peel", win: 1 },
        { m: "tree", a: "grow", b: "eat", win: 0 }
      ];
      var vchips = [], j;
      for (j = 0; j < votes.length; j++) {
        var vy = 258 + j * 30;
        var win = votes[j].win;
        var chip = S("rect", { x: 380, y: vy, width: 400, height: 24, rx: 5, fill: "#161d25", stroke: win ? C.teal : C.red, "stroke-width": 1 }, g);
        var txt = TX(g, 390, vy + 17, "P(" + votes[j].a + " | " + votes[j].m + ") > P(" + votes[j].b + " | " + votes[j].m + ")",
          { "font-size": 13, fill: win ? C.teal : C.sub });
        vchips.push({ chip: chip, txt: txt });
      }
      var evTx = TX(g, 380, 428, "E(n, v1) = #{ m in S(f,k)(n) : P(v1|m) > P(v2|m) }  ->  62 of 80",
        { "font-size": 14, fill: C.orange, "font-family": "ui-monospace,monospace" });
      var errTx = TX(g, 40, 456, "Error rate = (#incorrect decisions + #ties / 2) / T,   with k swept from 100 to 1,000.",
        { "font-size": 14, fill: C.dim });

      return {
        update: function (t) {
          for (var i2 = 0; i2 < bxs.length; i2++) {
            var f = ease(clamp(t * 7 - i2 * 0.9, 0, 1));
            bxs[i2].rect.setAttribute("opacity", f);
            bxs[i2].t1.setAttribute("opacity", f);
            bxs[i2].t2.setAttribute("opacity", f);
          }
          var hb = ease(clamp((t - 0.28) * 4, 0, 1));
          var h1 = maxH * 0.62 * hb, h2 = maxH * 0.60 * hb;
          v1.setAttribute("y", barY + maxH - h1); v1.setAttribute("height", h1);
          v2.setAttribute("y", barY + maxH - h2); v2.setAttribute("height", h2);
          p1.setAttribute("opacity", hb); p2.setAttribute("opacity", hb);
          for (var j2 = 0; j2 < vchips.length; j2++) {
            var fc = ease(clamp((t - 0.42) * 6 - j2 * 0.8, 0, 1));
            vchips[j2].chip.setAttribute("opacity", fc);
            vchips[j2].txt.setAttribute("opacity", fc);
          }
          var fe = ease(clamp((t - 0.78) * 5, 0, 1));
          evTx.setAttribute("opacity", fe);
          errTx.setAttribute("opacity", ease(clamp((t - 0.86) * 6, 0, 1)));
        }
      };
    }
  );

  /* ================= scene 4 — where does each function get evidence? ========= */
  step(
    "Table 1 decomposes every measure by which verbs it looks at — and the Figure 2 performance tiers follow that decomposition.",
    "Best tier: shared support V_qr only (Jaccard, L1, JS); L2 is the most outlier-sensitive.",
    function (g) {
      /* Venn: V_q and V_r over the verb set V */
      var cx1 = 190, cy = 280, rr = 105;
      TX(g, 40, 140, "Supports on V (Figure 3)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var cQ = S("circle", { cx: cx1, cy: cy, r: rr, fill: C.blue, "fill-opacity": 0.13, stroke: C.blue, "stroke-width": 2 }, g);
      var cR = S("circle", { cx: cx1 + 120, cy: cy, r: rr, fill: C.orange, "fill-opacity": 0.13, stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, cx1 - 60, cy - 60, "V_q", { "font-size": 17, "font-weight": 800, fill: C.blue });
      TX(g, cx1 + 130, cy - 60, "V_r", { "font-size": 17, "font-weight": 800, fill: C.orange });
      TX(g, cx1 + 78, cy + 6, "V_qr", { "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(g, 40, 430, "V = all verbs;  V_qr = V_q ∩ V_r = the shared support", { "font-size": 14, fill: C.dim });

      /* right: the four tiers */
      var tiers = [
        { c: C.teal, name: "L1 · Jaccard · Jensen-Shannon", use: "verbs in V_qr only" },
        { c: C.blue, name: "confusion · cosine", use: "partly outside V_qr (V_q ∪ V_r)" },
        { c: C.orange, name: "Kendall's tau_a", use: "ranks over all of V" },
        { c: C.red, name: "L2", use: "quadratic weight outside V_qr — outliers dominate" }
      ];
      var rows = [], i;
      for (i = 0; i < tiers.length; i++) {
        var y = 150 + i * 74;
        var dot = S("circle", { cx: 500, cy: y + 12, r: 7, fill: tiers[i].c }, g);
        var n1 = TX(g, 520, y + 18, tiers[i].name, { "font-size": 16, "font-weight": 700, fill: C.ink });
        var n2 = TX(g, 520, y + 42, tiers[i].use, { "font-size": 14, fill: C.sub });
        rows.push({ dot: dot, n1: n1, n2: n2 });
      }
      var tiersTx = TX(g, 500, 452, "Figure 2 tiers track this ordering exactly",
        { "font-size": 15, fill: C.orange });

      return {
        update: function (t) {
          var f0 = ease(clamp(t * 5, 0, 1));
          cQ.setAttribute("opacity", f0); cR.setAttribute("opacity", ease(clamp(t * 5 - 0.6, 0, 1)));
          for (var i2 = 0; i2 < rows.length; i2++) {
            var f = ease(clamp((t - 0.2) * 5 - i2 * 0.9, 0, 1));
            rows[i2].dot.setAttribute("opacity", f);
            rows[i2].n1.setAttribute("opacity", f);
            rows[i2].n2.setAttribute("opacity", f);
          }
          tiersTx.setAttribute("opacity", ease(clamp((t - 0.75) * 5, 0, 1)));
        }
      };
    }
  );
  /* ================= scene 5 — the skew divergence ============================ */
  step(
    "Lee's new function: skew divergence. Mix a small dose of one distribution into the other so KL never hits a zero-probability wall.",
    "s_a(q, r) = D(r || a q + (1 - a) r), 0 <= a < 1. It is asymmetric: substitutability runs one way, like 'fruit' for 'apple'.",
    function (g) {
      var verbs = ["eat", "buy", "grow", "see"];
      var q = [0.45, 0.08, 0.02, 0.05];  /* profile of "apple" */
      var r = [0.30, 0.18, 0.22, 0.10];  /* profile of "fruit" */
      TX(g, 40, 128, "Verb profiles:  q = \"apple\"   (blue)      r = \"fruit\"   (orange)", { "font-size": 16, "font-weight": 700, fill: C.ink });

      var baseY = 300, maxH = 130, i;
      var qBars = [], rBars = [];
      for (i = 0; i < 4; i++) {
        var x = 70 + i * 120;
        TX(g, x + 45, baseY + 26, verbs[i], { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        var hq = maxH * q[i] / 0.45, hr = maxH * r[i] / 0.45;
        qBars.push(S("rect", { x: x, y: baseY - hq, width: 40, height: hq, rx: 3, fill: C.blue }, g));
        rBars.push(S("rect", { x: x + 48, y: baseY - hr, width: 40, height: hr, rx: 3, fill: C.orange }, g));
      }
      S("line", { x1: 50, y1: baseY, x2: 560, y2: baseY, stroke: C.line, "stroke-width": 2 }, g);

      /* mixture, animated alpha */
      var aLab = TX(g, 620, 150, "a = 0.20", { "font-size": 30, "font-weight": 800, fill: C.teal });
      var mixNote = TX(g, 620, 182, "mixture  m = a q + (1 - a) r", { "font-size": 15, fill: C.sub, "font-family": "ui-monospace,monospace" });
      var mixBars = [], mLab;
      for (i = 0; i < 4; i++) {
        var mx = 640 + i * 70;
        mixBars.push(S("rect", { x: mx, y: baseY, width: 44, height: 0, rx: 3, fill: C.teal }, g));
        TX(g, mx + 22, baseY + 26, verbs[i], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      mLab = TX(g, 620, baseY + 52, "", { "font-size": 14, fill: C.dim });

      var eq5 = TX(g, 40, 396, "s_a(q, r) = D( r || a q + (1 - a) r )        a = 1  ->  plain KL divergence",
        { "font-size": 16, fill: C.orange, "font-family": "ui-monospace,monospace" });
      var asym = TX(g, 40, 432, "Asymmetric by design: \"fruit\" can stand in for \"apple\", never the reverse (same for sleeping pill vs. pill for sleeping).",
        { "font-size": 15, fill: C.ink });
      var conf = TX(g, 40, 462, "a acts as confidence in the empirical q; a = .99 beat every one of the seven functions.",
        { "font-size": 15, fill: C.teal });

      return {
        update: function (t) {
          for (var i2 = 0; i2 < 4; i2++) {
            var f = ease(clamp(t * 6 - i2 * 0.5, 0, 1));
            qBars[i2].setAttribute("opacity", f); rBars[i2].setAttribute("opacity", f);
          }
          var a = lerp(0.2, 0.99, ease(clamp((t - 0.3) * 1.6, 0, 1)));
          aLab.textContent = "a = " + a.toFixed(2);
          for (var i3 = 0; i3 < 4; i3++) {
            var m = a * q[i3] + (1 - a) * r[i3];
            var hm = 96 * m / 0.45 * ease(clamp((t - 0.3) * 3, 0, 1));
            mixBars[i3].setAttribute("y", baseY - hm);
            mixBars[i3].setAttribute("height", hm);
          }
          mLab.textContent = "with a = .99, m keeps a sliver of r";
          mLab.setAttribute("opacity", ease(clamp((t - 0.7) * 5, 0, 1)));
          eq5.setAttribute("opacity", ease(clamp((t - 0.55) * 5, 0, 1)));
          asym.setAttribute("opacity", ease(clamp((t - 0.72) * 5, 0, 1)));
          conf.setAttribute("opacity", ease(clamp((t - 0.85) * 6, 0, 1)));
        }
      };
    }
  );

  /* ================= scene 6 — headline results =============================== */
  step(
    "Every measure beat 51%-error backoff, and the skew divergence with a = .99 won at every k — the paper's headline result.",
    "Fig 2: seven functions .26-.40 error; Fig 4: a=.99 lowest; abstract: 4% avg. gain vs. JS.",
    function (g) {
      var px0 = 130, px1 = 700, py0 = 170, py1 = 420;
      function X(k) { return px0 + (k - 100) / 900 * (px1 - px0); }
      function Y(e) { return py1 - (e - 0.20) / 0.35 * (py1 - py0); }

      /* axes + grid */
      S("line", { x1: px0, y1: py1, x2: px1 + 20, y2: py1, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: px0, y1: py0 - 10, x2: px0, y2: py1, stroke: C.line, "stroke-width": 2 }, g);
      var grid = [0.25, 0.30, 0.35, 0.40, 0.45, 0.50, 0.55], gi;
      for (gi = 0; gi < grid.length; gi++) {
        var gy = Y(grid[gi]);
        S("line", { x1: px0, y1: gy, x2: px1, y2: gy, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 5" }, g);
        TX(g, px0 - 10, gy + 5, grid[gi].toFixed(2), { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      }
      var ks = [100, 200, 400, 600, 800, 1000];
      for (gi = 0; gi < ks.length; gi++)
        TX(g, X(ks[gi]), py1 + 24, String(ks[gi]), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, (px0 + px1) / 2, py1 + 50, "k (size of the neighbor set S(f,k))", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 40, 140, "Error rate vs. k — Figures 2 and 4", { "font-size": 17, "font-weight": 700, fill: C.ink });

      /* band: seven functions, .26 - .40 */
      var top = [], bot = [], bi;
      for (bi = 0; bi <= 20; bi++) {
        var k = 100 + bi * 45;
        var wob = Math.sin(bi * 1.7) * 0.012 + Math.cos(bi * 0.9) * 0.008;
        top.push([X(k), Y(0.40 + wob * 0.6)]);
        bot.push([X(k), Y(0.26 + wob * 0.4)]);
      }
      var pts = top.concat(bot.reverse());
      var dBand = "M" + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L") + " Z";
      var band = S("path", { d: dBand, fill: C.blue, "fill-opacity": 0.14, stroke: C.blue, "stroke-opacity": 0.35, "stroke-width": 1 }, g);

      /* backoff line at .51 */
      var back = S("path", {
        d: "M" + X(100) + " " + Y(0.51) + " L" + X(1000) + " " + Y(0.51),
        stroke: C.red, "stroke-width": 3, pathLength: 1, "stroke-dasharray": "1", fill: "none"
      }, g);
      var backLab = TX(g, X(560), Y(0.51) - 12, "backoff: 51% average error", { "font-size": 14, "font-weight": 700, fill: C.red });

      /* skew alpha = .99 line, lowest */
      var sk = [], si;
      for (si = 0; si <= 20; si++) {
        var k2 = 100 + si * 45;
        sk.push([X(k2), Y(0.255 + Math.sin(si * 1.3) * 0.006 + si * 0.0004)]);
      }
      var skewP = S("path", {
        d: "M" + sk.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L"),
        stroke: C.teal, "stroke-width": 3.5, pathLength: 1, "stroke-dasharray": "1", fill: "none"
      }, g);
      var skewLab = TX(g, X(620), Y(0.255) + 26, "skew divergence, a = .99", { "font-size": 14, "font-weight": 700, fill: C.teal });

      /* callouts */
      var co = [
        { y: 190, c: C.ink, s: "All 7: error .26 - .40" },
        { y: 232, c: C.teal, s: "a = .99: lowest at every k" },
        { y: 274, c: C.orange, s: "4% avg. cut vs. JS, p = .01" }
      ];
      var coEls = [], ci;
      for (ci = 0; ci < co.length; ci++) {
        var rect = S("rect", { x: 730, y: co[ci].y - 20, width: 210, height: 34, rx: 7, fill: "#161d25", stroke: co[ci].c, "stroke-opacity": 0.5 }, g);
        var txt = TX(g, 740, co[ci].y + 2, "", { "font-size": 12.5, fill: co[ci].c });
        txt.textContent = co[ci].s;
        coEls.push({ rect: rect, txt: txt });
      }

      return {
        update: function (t) {
          band.setAttribute("opacity", ease(clamp(t * 4 - 0.4, 0, 1)));
          var fb = ease(clamp((t - 0.35) * 3, 0, 1));
          back.setAttribute("stroke-dashoffset", 1 - fb);
          backLab.setAttribute("opacity", ease(clamp((t - 0.55) * 5, 0, 1)));
          var fs = ease(clamp((t - 0.55) * 3, 0, 1));
          skewP.setAttribute("stroke-dashoffset", 1 - fs);
          skewLab.setAttribute("opacity", ease(clamp((t - 0.75) * 5, 0, 1)));
          for (var i2 = 0; i2 < coEls.length; i2++) {
            var f = ease(clamp((t - 0.72) * 6 - i2 * 0.35, 0, 1));
            coEls[i2].rect.setAttribute("opacity", f);
            coEls[i2].txt.setAttribute("opacity", f);
          }
        }
      };
    }
  );

  /* ================= engine (shared with the site's other animations) ========= */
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
    TX(svg, 40, 54, "Seven ways to compare distributions", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Lee, ACL 1999: a proxy task built from 587,833 noun-verb pairs decides which similarity function to trust.",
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