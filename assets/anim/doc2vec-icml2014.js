/* doc2vec: Distributed Paragraph Vectors (ICML 2014)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/doc2vec-icml2014.js"></script>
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
  function fmt(v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- palette (same dark card as the other animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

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

  /* arrow with a small head, returned as an opacity-0 group */
  function mkArrow(g, x0, y0, x1, y1, col) {
    var ag = S("g", { opacity: 0 }, g);
    S("line", { x1: x0, y1: y0, x2: x1, y2: y1, stroke: col, "stroke-width": 1.6 }, ag);
    var ang = Math.atan2(y1 - y0, x1 - x0);
    var bx = x1 - 9 * Math.cos(ang), by = y1 - 9 * Math.sin(ang);
    var px = -Math.sin(ang), py = Math.cos(ang);
    S("polygon", {
      points: x1 + "," + y1 + " " + (bx + 5.5 * px) + "," + (by + 5.5 * py) + " " + (bx - 5.5 * px) + "," + (by - 5.5 * py),
      fill: col
    }, ag);
    return ag;
  }

  /* ============ scene 1 — PV-DM ============ */
  step("PV-DM is word2vec with one extra input: a paragraph vector shared by every window of the document, carrying topic memory while a held-out word is predicted.",
    "window of 8 on SST · NULL padding to fixed width · one vector per document",
    function (g) {
      TX(g, 480, 122, "y = b + U h", { "font-size": 21, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 144, "same prediction rule as word2vec (Equation 1)", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var words = ["More", "the", "movie"], xs = [80, 80, 80], ys = [150, 192, 234], chips = [], i;
      for (i = 0; i < 3; i++) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: xs[i], y: ys[i], width: 130, height: 34, rx: 8, fill: "#131a22", stroke: C.line }, cg);
        TX(cg, xs[i] + 65, ys[i] + 22, words[i], { "font-size": 15, "text-anchor": "middle", fill: C.ink });
        chips.push(cg);
      }
      var tg = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 276, width: 130, height: 34, rx: 8, fill: "#12231d", stroke: C.teal, "stroke-dasharray": "5 4" }, tg);
      TX(tg, 145, 298, "good", { "font-size": 15, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      TX(tg, 222, 298, "held-out target", { "font-size": 13, fill: C.dim });
      var pv = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 336, width: 374, height: 40, rx: 9, fill: "#1a1426", stroke: C.violet }, pv);
      TX(pv, 267, 353, "D[doc] — paragraph vector", { "font-size": 15, "text-anchor": "middle", fill: C.violet, "font-weight": 700 });
      TX(pv, 267, 370, "topic memory, shared by every window", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var hg = S("g", { opacity: 0 }, g);
      S("circle", { cx: 585, cy: 252, r: 34, fill: "#131a22", stroke: C.blue, "stroke-width": 2 }, hg);
      TX(hg, 585, 259, "h", { "font-size": 21, "font-weight": 800, "text-anchor": "middle", fill: C.blue });
      TX(hg, 585, 310, "hidden layer", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var aW = [], eps = [[553, 238], [551, 252], [553, 266]];
      for (i = 0; i < 3; i++) aW.push(mkArrow(g, 210, ys[i] + 17, eps[i][0], eps[i][1], C.sub));
      var aP = mkArrow(g, 454, 356, 572, 283, C.violet);
      var aH = mkArrow(g, 619, 252, 688, 252, C.sub);
      var panel = S("g", { opacity: 0 }, g);
      S("rect", { x: 690, y: 160, width: 230, height: 190, rx: 12, fill: "#131a22", stroke: C.line }, panel);
      TX(panel, 706, 186, "softmax over vocabulary", { "font-size": 13, fill: C.dim });
      var rows = [["good", C.teal, 0.8], ["bad", C.dim, 0.08], ["the", C.dim, 0.06], ["film", C.dim, 0.04]];
      var bars = [], r;
      for (r = 0; r < rows.length; r++) {
        var ry = 200 + r * 36;
        TX(panel, 706, ry + 13, rows[r][0], { "font-size": 14, fill: rows[r][1], "font-weight": r === 0 ? 700 : 400 });
        bars.push(S("rect", { x: 772, y: ry, width: 0, height: 16, rx: 3, fill: rows[r][1] }, panel));
      }
      var note = TX(g, 805, 374, "the target word wins", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var k, e;
          for (k = 0; k < 3; k++) chips[k].setAttribute("opacity", ease(clamp(t * 2.6 - 0.12 * k, 0, 1)));
          tg.setAttribute("opacity", ease(clamp(t * 2.6, 0, 1)));
          e = ease(clamp((t - 0.2) * 2.2, 0, 1));
          pv.setAttribute("opacity", e);
          hg.setAttribute("opacity", ease(clamp((t - 0.35) * 2.2, 0, 1)));
          for (k = 0; k < 3; k++) aW[k].setAttribute("opacity", ease(clamp((t - 0.42) * 2.4, 0, 1)));
          aP.setAttribute("opacity", ease(clamp((t - 0.5) * 2.4, 0, 1)));
          e = ease(clamp((t - 0.6) * 2.6, 0, 1));
          panel.setAttribute("opacity", e);
          aH.setAttribute("opacity", e);
          var be = ease(clamp((t - 0.74) * 4, 0, 1));
          for (k = 0; k < rows.length; k++) {
            bars[k].setAttribute("width", (be * rows[k][2] * 110).toFixed(1));
          }
          note.setAttribute("opacity", ease(clamp((t - 0.85) * 7, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — PV-DBOW ============ */
  step("PV-DBOW throws the context away: the paragraph vector alone must guess one word sampled at random from a window of the document.",
    "PV-DM + PV-DBOW concatenated is the paper's recommended combination (Sec. 3.4)",
    function (g) {
      var doc = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 140, width: 300, height: 120, rx: 12, fill: "#131a22", stroke: C.line }, doc);
      TX(doc, 96, 166, "document", { "font-size": 13, fill: C.dim });
      TX(doc, 96, 196, "More the movie is", { "font-size": 14, fill: C.ink });
      TX(doc, 96, 220, "a great — must see.", { "font-size": 14, fill: C.ink });
      TX(doc, 96, 246, "… the whole text as one input", { "font-size": 13, fill: C.dim });
      var aD = mkArrow(g, 230, 260, 230, 296, C.violet);
      var pv = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 298, width: 300, height: 42, rx: 9, fill: "#1a1426", stroke: C.violet }, pv);
      TX(pv, 230, 324, "paragraph vector — alone", { "font-size": 15, "text-anchor": "middle", fill: C.violet, "font-weight": 700 });
      var aPh = mkArrow(g, 380, 319, 446, 319, C.sub);
      var hg = S("g", { opacity: 0 }, g);
      S("circle", { cx: 480, cy: 319, r: 30, fill: "#131a22", stroke: C.blue, "stroke-width": 2 }, hg);
      TX(hg, 480, 326, "h", { "font-size": 21, "font-weight": 800, "text-anchor": "middle", fill: C.blue });
      var aH = mkArrow(g, 510, 319, 646, 319, C.sub);
      var red = TX(g, 650, 196, "no context words · no context matrix W", { "font-size": 15, fill: C.red, opacity: 0 });
      var panel = S("g", { opacity: 0 }, g);
      S("rect", { x: 650, y: 220, width: 270, height: 200, rx: 12, fill: "#131a22", stroke: C.line }, panel);
      TX(panel, 668, 248, "softmax", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var rows = [["good", C.teal, 0.85], ["bad", C.dim, 0.06], ["the", C.dim, 0.05], ["film", C.dim, 0.04]];
      var bars = [], r;
      for (r = 0; r < rows.length; r++) {
        var ry = 264 + r * 36;
        TX(panel, 668, ry + 13, rows[r][0], { "font-size": 14, fill: rows[r][1], "font-weight": r === 0 ? 700 : 400 });
        bars.push(S("rect", { x: 730, y: ry, width: 0, height: 16, rx: 3, fill: rows[r][1] }, panel));
      }
      var note = TX(g, 785, 446, "one word sampled at random from a window", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e;
          doc.setAttribute("opacity", ease(clamp(t * 2.2, 0, 1)));
          e = ease(clamp((t - 0.15) * 2.2, 0, 1));
          aD.setAttribute("opacity", e);
          pv.setAttribute("opacity", e);
          red.setAttribute("opacity", e);
          hg.setAttribute("opacity", ease(clamp((t - 0.35) * 2.4, 0, 1)));
          aPh.setAttribute("opacity", ease(clamp((t - 0.35) * 2.4, 0, 1)));
          e = ease(clamp((t - 0.55) * 2.6, 0, 1));
          panel.setAttribute("opacity", e);
          aH.setAttribute("opacity", e);
          var be = ease(clamp((t - 0.72) * 3.6, 0, 1));
          bars[0].setAttribute("width", (be * rows[0][2] * 150).toFixed(1));
          for (var k = 1; k < 4; k++) bars[k].setAttribute("width", (be * rows[k][2] * 150).toFixed(1));
          note.setAttribute("opacity", ease(clamp((t - 0.88) * 8, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — inference: freeze and descend ============ */
  step("A new document needs no retraining: freeze W, U and b, keep the trained columns of D, and gradient-descend only the document's fresh column.",
    "25,000 documents (~230 words each) → paragraph vectors in 30 minutes on 16 cores",
    function (g) {
      TX(g, 80, 138, "learned on the corpus — then frozen:", { "font-size": 13, fill: C.dim });
      var fz = S("g", { opacity: 0 }, g);
      var names = ["W", "U", "b"], fx = [80, 186, 292], i;
      for (i = 0; i < 3; i++) {
        S("rect", { x: fx[i], y: 152, width: 90, height: 40, rx: 8, fill: "#131a22", stroke: C.line }, fz);
        TX(fz, fx[i] + 45, 179, names[i], { "font-size": 21, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
        TX(fz, fx[i] + 45, 210, "frozen", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
      }
      TX(fz, 420, 180, "+", { "font-size": 21, "font-weight": 800, "text-anchor": "middle", fill: C.dim });
      var dm = S("g", { opacity: 0 }, g);
      var r, c;
      for (r = 0; r < 5; r++) {
        for (c = 0; c < 10; c++) {
          S("rect", {
            x: 470 + c * 16, y: 150 + r * 16, width: 16, height: 16,
            fill: c === 9 ? "#3a2c14" : "#1f2937", stroke: "#2c3947"
          }, dm);
        }
      }
      S("rect", { x: 614, y: 150, width: 16, height: 80, fill: "none", stroke: C.orange, "stroke-width": 2 }, dm);
      TX(dm, 550, 252, "D — one column per document", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(dm, 550, 270, "new document ⇒ one new column", { "font-size": 13, "text-anchor": "middle", fill: C.orange });
      S("line", { x1: 90, y1: 280, x2: 90, y2: 390, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 90, y1: 390, x2: 470, y2: 390, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 95, 272, "loss on the new column", { "font-size": 13, fill: C.dim });
      var curve = S("polyline", { fill: "none", stroke: C.teal, "stroke-width": 2.4, points: "" }, g);
      var dot = S("circle", { cx: 90, cy: 290, r: 5, fill: C.teal, opacity: 0 }, g);
      var card = S("g", { opacity: 0 }, g);
      S("rect", { x: 530, y: 290, width: 390, height: 120, rx: 12, fill: "#131a22", stroke: C.line }, card);
      TX(card, 550, 318, "A new document arrives", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(card, 550, 344, "freeze W, U, b and every trained column", { "font-size": 13, fill: C.sub });
      TX(card, 550, 366, "gradient-descend only its new column", { "font-size": 13, fill: C.sub });
      TX(card, 550, 390, "no retraining, no second pass", { "font-size": 13, fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 230, c: C.teal, label: "minutes — 25,000 docs on 16 cores" },
        { x: 480, c: C.violet, label: "documents in the corpus" },
        { x: 730, c: C.blue, label: "cores (one machine)" }
      ]);
      return {
        update: function (t) {
          var e;
          fz.setAttribute("opacity", ease(clamp(t * 2.4, 0, 1)));
          dm.setAttribute("opacity", ease(clamp((t - 0.1) * 2.4, 0, 1)));
          var rev = ease(clamp((t - 0.3) * 2, 0, 1));
          var pts = "", k, u, N = 40;
          for (k = 0; k <= N; k++) {
            u = rev * k / N;
            pts += (90 + 380 * u).toFixed(1) + "," + (290 + (1 - Math.exp(-3.2 * u)) * 88).toFixed(1) + " ";
          }
          curve.setAttribute("points", pts);
          dot.setAttribute("opacity", rev > 0 ? 1 : 0);
          dot.setAttribute("cx", (90 + 380 * rev).toFixed(1));
          dot.setAttribute("cy", (290 + (1 - Math.exp(-3.2 * rev)) * 88).toFixed(1));
          card.setAttribute("opacity", ease(clamp((t - 0.45) * 2.4, 0, 1)));
          var ce = ease(clamp((t - 0.55) * 2.4, 0, 1));
          ctr.set(["30", fmt(25000 * ce), "16"]);
        }
      };
    });

  /* ============ scene 4 — classification heads ============ */
  step("The vectors are unsupervised features: on top of them a logistic regression classifies SST phrases and a 50-unit network classifies IMDB reviews.",
    "unsupervised pretraining, supervised head — the same recipe as word2vec features",
    function (g) {
      var vb = S("g", { opacity: 0 }, g);
      S("rect", { x: 90, y: 244, width: 200, height: 52, rx: 10, fill: "#1a1426", stroke: C.violet }, vb);
      TX(vb, 190, 266, "paragraph vector", { "font-size": 15, "text-anchor": "middle", fill: C.violet, "font-weight": 700 });
      TX(vb, 190, 285, "400 dims", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var t1 = S("g", { opacity: 0 }, g);
      TX(t1, 390, 172, "on SST:", { "font-size": 12, fill: C.dim });
      var b1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 390, y: 180, width: 220, height: 44, rx: 9, fill: "#131a22", stroke: C.blue }, b1);
      TX(b1, 500, 208, "logistic regression", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      var t2 = S("g", { opacity: 0 }, g);
      TX(t2, 390, 308, "on IMDB:", { "font-size": 12, fill: C.dim });
      var b2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 390, y: 316, width: 220, height: 44, rx: 9, fill: "#131a22", stroke: C.blue }, b2);
      TX(b2, 500, 344, "50-unit hidden layer", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      var a1 = mkArrow(g, 290, 260, 388, 210, C.sub);
      var a2 = mkArrow(g, 290, 280, 388, 330, C.sub);
      var o1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 700, y: 186, width: 150, height: 36, rx: 8, fill: "#12231d", stroke: C.teal }, o1);
      TX(o1, 775, 209, "sentiment", { "font-size": 15, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      var o2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 700, y: 322, width: 150, height: 36, rx: 8, fill: "#12231d", stroke: C.teal }, o2);
      TX(o2, 775, 345, "polarity", { "font-size": 15, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      var a3 = mkArrow(g, 610, 202, 698, 204, C.sub);
      var a4 = mkArrow(g, 610, 338, 698, 340, C.sub);
      var mc = S("g", { opacity: 0 }, g);
      S("rect", { x: 680, y: 246, width: 240, height: 60, rx: 10, fill: "#12231d", stroke: C.line }, mc);
      TX(mc, 696, 270, "only the head is trained —", { "font-size": 13, fill: C.teal });
      TX(mc, 696, 292, "features stay frozen", { "font-size": 13, fill: C.teal });
      var bl = TX(g, 90, 380, "unsupervised pretraining → supervised fine-tuning (like word2vec features)", { "font-size": 14, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e;
          vb.setAttribute("opacity", ease(clamp(t * 2.2, 0, 1)));
          e = ease(clamp((t - 0.2) * 2.2, 0, 1));
          b1.setAttribute("opacity", e);
          b2.setAttribute("opacity", e);
          t1.setAttribute("opacity", e);
          t2.setAttribute("opacity", e);
          a1.setAttribute("opacity", e);
          a2.setAttribute("opacity", e);
          e = ease(clamp((t - 0.5) * 2.4, 0, 1));
          o1.setAttribute("opacity", e);
          o2.setAttribute("opacity", e);
          a3.setAttribute("opacity", e);
          a4.setAttribute("opacity", e);
          mc.setAttribute("opacity", ease(clamp((t - 0.65) * 3, 0, 1)));
          bl.setAttribute("opacity", ease(clamp((t - 0.8) * 5, 0, 1)));
        }
      };
    });

  /* ============ scene 5 — headline results ============ */
  step("Lower is better: doc2vec beats the recursive neural tensor network on SST (12.2 vs 14.6), NBSVM-bi on IMDB (7.42 vs 8.78) and cuts IR triplet error from 5.67 to 3.82.",
    "error rates in % · Tables 1–3 · every row of doc2vec uses paragraph-vector features",
    function (g) {
      S("rect", { x: 300, y: 108, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 322, 120, "doc2vec (PV-DM + PV-DBOW)", { "font-size": 14, fill: C.sub });
      S("rect", { x: 560, y: 108, width: 14, height: 14, rx: 3, fill: C.blue }, g);
      TX(g, 582, 120, "best published baseline", { "font-size": 14, fill: C.sub });
      var groups = [
        { cx: 250, lab: "SST error %", vals: [12.2, 14.6], ctr: 12.2, dec: 1 },
        { cx: 500, lab: "IMDB error %", vals: [7.42, 8.78], ctr: 7.42, dec: 2 },
        { cx: 750, lab: "IR triplet error %", vals: [3.82, 5.67], ctr: 3.82, dec: 2 }
      ];
      var Y1 = 370, bars = [], vls = [], gi, vi;
      for (gi = 0; gi < groups.length; gi++) {
        var gp = groups[gi];
        TX(g, gp.cx, 396, gp.lab, { "font-size": 15, "text-anchor": "middle", fill: C.sub });
        for (vi = 0; vi < 2; vi++) {
          var v = gp.vals[vi], h = v / 20 * 210, bx = gp.cx - 69 + vi * 76;
          bars.push({
            el: S("rect", { x: bx, y: Y1, width: 62, height: 0, rx: 4, fill: vi === 0 ? C.teal : C.blue }, g),
            h: h, k: gi * 2 + vi
          });
          vls.push({
            el: TX(g, bx + 31, Y1 - h - 8, v >= 10 ? v.toFixed(1) : v.toFixed(2), {
              "font-size": 20, "font-weight": 800, "text-anchor": "middle",
              fill: vi === 0 ? C.teal : C.blue, opacity: 0
            }),
            k: gi * 2 + vi
          });
        }
      }
      var ctr = makeCounters(g, [
        { x: 250, c: C.teal, label: "SST — RNNT was 14.6" },
        { x: 500, c: C.teal, label: "IMDB — NBSVM was 8.78" },
        { x: 750, c: C.teal, label: "IR — previous best 5.67" }
      ]);
      return {
        update: function (t) {
          var k, p;
          for (k = 0; k < bars.length; k++) {
            p = ease(clamp(t * 1.8 - 0.09 * bars[k].k, 0, 1));
            bars[k].el.setAttribute("height", (p * bars[k].h).toFixed(1));
            bars[k].el.setAttribute("y", (Y1 - p * bars[k].h).toFixed(1));
            vls[k].el.setAttribute("opacity", p);
          }
          var ce = ease(clamp((t - 0.55) * 2.2, 0, 1));
          ctr.set([
            (groups[0].ctr * ce).toFixed(1) + "%",
            (groups[1].ctr * ce).toFixed(2) + "%",
            (groups[2].ctr * ce).toFixed(2) + "%"
          ]);
        }
      };
    });

  /* ============ mount & controls ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    root.style.color = C.ink;
    root.style.fontFamily = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    TX(svg, 40, 54, "doc2vec: Paragraph Vectors", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One vector per document: word2vec's trick, extended with a memory of the whole text.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { st: st, g: g, api: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML =
      "<style>" +
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-play{background:#2dd4bf;color:#04231c}" +
      "</style>" +
      "<button class='pwa-nav' data-a='prev' aria-label='Previous step'>◀ Prev</button>" +
      "<button class='pwa-play' data-a='play' aria-label='Pause'>Pause</button>" +
      "<button class='pwa-nav' data-a='next' aria-label='Next step'>Next ▶</button>" +
      "<span data-r='cap' style='flex:1 1 240px;font-size:15px;color:#c6d0da'></span>" +
      "<span data-r='ind' style='font-size:14px;color:#66737f;font-variant-numeric:tabular-nums;white-space:nowrap'></span>";
    root.appendChild(ctl);
    var capTx = ctl.querySelector("[data-r='cap']");
    var indTx = ctl.querySelector("[data-r='ind']");
    var bPlay = ctl.querySelector("[data-a='play']");

    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var m = /[?&]step=(\d+)/.exec(location.search);
    if (m) {
      idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1);
      t = 1; playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1; playing = false;
    }

    function render() {
      for (var i = 0; i < scenes.length; i++) {
        scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      }
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.setAttribute("aria-label", playing ? "Pause" : "Play");
    }

    ctl.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (!a) return;
      if (a === "prev") { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; }
      else if (a === "next") { idx = (idx + 1) % scenes.length; t = 0; }
      else { playing = !playing; }
      render();
    });

    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();