/* Back-translation (ACL 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/back-translation-acl2016.js"></script>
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

  /* ---------- palette (matches the site's dark cards) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- scene 1: scarce parallel data vs oceans of monolingual text ---------- */
  step("NMT is hungry for parallel sentences — but every domain sits on oceans of unused monolingual text.",
    "Sennrich, Haddow & Birch (U. Edinburgh) · ACL 2016 · arXiv 1511.06709",
    function (g) {
      TX(g, 40, 168, "The data bottleneck — WMT 2015 English↔German", { "font-size": 21, "font-weight": 700, fill: C.ink });

      var i;
      /* left: the small stack of real parallel pairs */
      var lEn = [], lDe = [];
      TX(g, 60, 212, "Real parallel pairs", { "font-size": 16, fill: C.sub });
      for (i = 0; i < 10; i++) {
        lEn.push(S("rect", { x: 60, y: 228 + i * 15, width: 0, height: 7, rx: 3, fill: C.blue }, g));
        lDe.push(S("rect", { x: 196, y: 228 + i * 15, width: 0, height: 7, rx: 3, fill: C.teal }, g));
      }
      var bigN = TX(g, 60, 424, "4.2M pairs", { "font-size": 34, "font-weight": 800, fill: C.blue, opacity: 0 });
      var noteL = TX(g, 60, 452, "everything NMT may learn from", { "font-size": 14, fill: C.dim, opacity: 0 });
      var vsTx = TX(g, 392, 316, "vs", { "font-size": 30, fill: C.dim, "text-anchor": "middle", opacity: 0 });

      /* right: two huge monolingual stacks */
      var rDe = [], rEn = [];
      TX(g, 500, 212, "Monolingual text, same domain", { "font-size": 16, fill: C.sub });
      for (i = 0; i < 22; i++) {
        rDe.push(S("rect", { x: 500, y: 228 + i * 7, width: 150 + (i * 37) % 60, height: 4, rx: 2, fill: C.orange, opacity: 0 }, g));
        rEn.push(S("rect", { x: 700, y: 228 + i * 7, width: 130 + (i * 53) % 60, height: 4, rx: 2, fill: C.blue, opacity: 0 }, g));
      }
      var nDe = TX(g, 500, 424, "160M German", { "font-size": 24, "font-weight": 800, fill: C.orange, opacity: 0 });
      var nEn = TX(g, 738, 424, "118M English", { "font-size": 24, "font-weight": 800, fill: C.blue, opacity: 0 });
      var noteR = TX(g, 500, 452, "no counterpart — unusable for training", { "font-size": 14, fill: C.dim, opacity: 0 });

      return {
        update: function (t) {
          var i, a;
          for (i = 0; i < 10; i++) {
            lEn[i].setAttribute("width", 120 * ease(clamp((t - i * 0.02) * 5, 0, 1)));
            lDe[i].setAttribute("width", 120 * ease(clamp((t - 0.05 - i * 0.02) * 5, 0, 1)));
          }
          bigN.setAttribute("opacity", clamp((t - 0.25) * 5, 0, 1));
          noteL.setAttribute("opacity", clamp((t - 0.3) * 5, 0, 1));
          vsTx.setAttribute("opacity", clamp((t - 0.4) * 5, 0, 1));
          for (i = 0; i < 22; i++) {
            a = clamp((t - 0.42 - i * 0.012) * 8, 0, 1);
            rDe[i].setAttribute("opacity", a);
            rEn[i].setAttribute("opacity", a);
          }
          nDe.setAttribute("opacity", clamp((t - 0.72) * 5, 0, 1));
          nEn.setAttribute("opacity", clamp((t - 0.78) * 5, 0, 1));
          noteR.setAttribute("opacity", clamp((t - 0.84) * 6, 0, 1));
        }
      };
    });

  /* ---------- scene 2: strategy A — dummy source ---------- */
  step("Strategy A pairs monolingual German with a dummy <null> source. Cheap — but it barely helps.",
    "Table 3: parallel-only 19.9 → +dummy 20.4 BLEU (single, newstest2014)",
    function (g) {
      TX(g, 40, 168, "Strategy A — fake the source with <null>", { "font-size": 21, "font-weight": 700, fill: C.ink });
      TX(g, 40, 202, "160M added pairs:  ( <null> , German sentence )", { "font-size": 15, fill: C.sub });

      function box(x, w, l1, l2, color) {
        var r = S("rect", { x: x, y: 226, width: w, height: 64, rx: 10, fill: "#141b23", stroke: color, "stroke-width": 1.5, opacity: 0 }, g);
        var t1 = TX(g, x + w / 2, 252, l1, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        var t2 = TX(g, x + w / 2, 274, l2, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        return [r, t1, t2];
      }
      function arrow(x1, x2) {
        var ln = S("line", { x1: x1, y1: 258, x2: x2 - 8, y2: 258, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
        var hd = S("polygon", { points: x2 + ",258 " + (x2 - 9) + ",253 " + (x2 - 9) + ",263", fill: C.dim, opacity: 0 }, g);
        return [ln, hd];
      }

      var seq = [];
      seq.push({ els: box(50, 140, "<null>", "dummy source", C.dim), at: 0.04 });
      seq.push({ els: arrow(196, 238), at: 0.14 });
      seq.push({ els: box(242, 176, "encoder", "frozen — input fixed", C.blue), at: 0.22 });
      seq.push({ els: arrow(424, 462), at: 0.34 });
      seq.push({ els: box(466, 150, "decoder", "learns to emit German", C.teal), at: 0.42 });
      seq.push({ els: arrow(622, 660), at: 0.54 });
      seq.push({ els: box(664, 246, "„Er sitzt auf der Matte“", "monolingual German target", C.orange), at: 0.62 });

      function chip(x, y, w, txt, color, fs) {
        var r = S("rect", { x: x, y: y, width: w, height: 42, rx: 21, fill: "none", stroke: color, "stroke-width": 1.5, opacity: 0 }, g);
        var t = TX(g, x + w / 2, y + 27, txt, { "font-size": fs, "font-weight": 700, fill: color, "text-anchor": "middle", opacity: 0 });
        return [r, t];
      }
      seq.push({ els: chip(120, 352, 300, "+0.5 BLEU only  (20.4 vs 19.9)", C.teal, 16), at: 0.74 });
      seq.push({ els: chip(460, 352, 380, "risk: decoder starts ignoring the source", C.red, 15), at: 0.84 });
      var whyTx = TX(g, 120, 448, "The encoder always sees <null>, so it is frozen — only the decoder gets extra practice.",
        { "font-size": 15, fill: C.sub, opacity: 0 });
      seq.push({ els: [whyTx], at: 0.92 });

      return {
        update: function (t) {
          for (var i = 0; i < seq.length; i++) {
            var a = clamp((t - seq[i].at) * 6, 0, 1);
            for (var j = 0; j < seq[i].els.length; j++) seq[i].els[j].setAttribute("opacity", a);
          }
        }
      };
    });

  /* ---------- scene 3: strategy B — back-translation ---------- */
  step("Strategy B flips the model: a reverse NMT translates monolingual German into synthetic English.",
    "Table 1: 4.2M real parallel pairs + 3.6M synthetic pairs = 7.8M for En→De training",
    function (g) {
      TX(g, 40, 168, "Strategy B — back-translate the monolingual side", { "font-size": 21, "font-weight": 700, fill: C.ink });

      /* row A: mono German pile -> reverse NMT -> synthetic pairs pile */
      var i;
      TX(g, 60, 216, "160M monolingual German", { "font-size": 15, fill: C.orange });
      var pile = [];
      for (i = 0; i < 7; i++) {
        pile.push(S("rect", { x: 60, y: 230 + i * 9, width: 120 + (i * 29) % 40, height: 5, rx: 2, fill: C.orange, opacity: 0 }, g));
      }
      var flow = [];
      for (i = 0; i < 3; i++) flow.push(S("circle", { cx: 210, cy: 258, r: 4, fill: C.ink, opacity: 0 }, g));

      var rb = S("rect", { x: 282, y: 222, width: 250, height: 76, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g);
      var rbT1 = TX(g, 407, 252, "reverse NMT  (De→En)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var rbT2 = TX(g, 407, 274, "trained on the 4.2M real pairs", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var a1 = S("line", { x1: 205, y1: 258, x2: 272, y2: 258, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      var h1 = S("polygon", { points: "282,258 273,253 273,263", fill: C.dim, opacity: 0 }, g);
      var a2 = S("line", { x1: 538, y1: 258, x2: 622, y2: 258, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      var h2 = S("polygon", { points: "632,258 623,253 623,263", fill: C.dim, opacity: 0 }, g);

      TX(g, 646, 216, "3.6M synthetic pairs", { "font-size": 15, fill: C.teal });
      var sp = [];
      for (i = 0; i < 7; i++) {
        sp.push(S("rect", { x: 646, y: 230 + i * 9, width: 92 + (i * 29) % 30, height: 5, rx: 2, fill: C.orange, opacity: 0 }, g));
        sp.push(S("rect", { x: 748, y: 230 + i * 9, width: 78 + (i * 37) % 42, height: 5, rx: 2, fill: C.teal, opacity: 0 }, g));
      }

      /* row B: merge into one training set */
      function slab(x, w, l1, l2, color) {
        var r = S("rect", { x: x, y: 356, width: w, height: 60, rx: 10, fill: "#141b23", stroke: color, "stroke-width": 1.5, opacity: 0 }, g);
        var t1 = TX(g, x + w / 2, 382, l1, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        var t2 = TX(g, x + w / 2, 402, l2, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        return [r, t1, t2];
      }
      var seqB = [];
      seqB.push({ els: slab(80, 210, "4.2M real pairs", "human translations", C.blue), at: 0.56 });
      var plusTx = TX(g, 318, 396, "+", { "font-size": 30, "font-weight": 700, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      seqB.push({ els: [plusTx], at: 0.6 });
      seqB.push({ els: slab(348, 210, "3.6M synthetic", "machine-written pairs", C.teal), at: 0.64 });
      var aB = S("line", { x1: 566, y1: 386, x2: 628, y2: 386, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      var hB = S("polygon", { points: "638,386 629,381 629,391", fill: C.dim, opacity: 0 }, g);
      seqB.push({ els: [aB, hB], at: 0.72 });
      seqB.push({ els: slab(642, 260, "7.8M training pairs", "train the En→De NMT", C.teal), at: 0.78 });
      var noteB = TX(g, 80, 462, "No new human translation — the machine writes its own training data.",
        { "font-size": 15, fill: C.sub, opacity: 0 });
      seqB.push({ els: [noteB], at: 0.88 });

      return {
        update: function (t) {
          var i, a;
          for (i = 0; i < pile.length; i++) pile[i].setAttribute("opacity", clamp((t - 0.02 - i * 0.02) * 6, 0, 1));
          a1.setAttribute("opacity", clamp((t - 0.16) * 6, 0, 1));
          h1.setAttribute("opacity", clamp((t - 0.16) * 6, 0, 1));
          var boxA = clamp((t - 0.22) * 6, 0, 1);
          rb.setAttribute("opacity", boxA); rbT1.setAttribute("opacity", boxA); rbT2.setAttribute("opacity", boxA);
          /* flowing dots across the whole row while time passes */
          for (i = 0; i < flow.length; i++) {
            var p = (t * 1.6 + i * 0.33) % 1;
            var on = t > 0.18 ? 1 : 0;
            flow[i].setAttribute("cx", lerp(205, 730, p));
            flow[i].setAttribute("opacity", on * Math.sin(p * Math.PI));
          }
          a2.setAttribute("opacity", clamp((t - 0.3) * 6, 0, 1));
          h2.setAttribute("opacity", clamp((t - 0.3) * 6, 0, 1));
          for (i = 0; i < sp.length; i++) sp[i].setAttribute("opacity", clamp((t - 0.34 - i * 0.025) * 6, 0, 1));
          for (i = 0; i < seqB.length; i++) {
            a = clamp((t - seqB[i].at) * 6, 0, 1);
            for (var j = 0; j < seqB[i].els.length; j++) seqB[i].els[j].setAttribute("opacity", a);
          }
        }
      };
    });

  /* ---------- scene 4: WMT15 En→De results (Table 3) ---------- */
  step("Synthetic data adds +2.8–2.9 BLEU over parallel-only NMT; the dummy trick adds almost nothing.",
    "Source: Table 3 — single-model BLEU, newstest2014 / newstest2015",
    function (g) {
      TX(g, 40, 168, "WMT 2015 English→German — BLEU (Table 3)", { "font-size": 21, "font-weight": 700, fill: C.ink });

      var X0 = 90, Y0 = 452, H = 250, MAX = 28;
      var v, yy;
      for (v = 0; v <= MAX; v += 7) {
        yy = Y0 - v / MAX * H;
        S("line", { x1: X0, y1: yy, x2: 660, y2: yy, stroke: C.line, "stroke-width": 1 }, g);
        TX(g, X0 - 10, yy + 5, String(v), { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      }
      /* legend */
      S("rect", { x: 706, y: 192, width: 14, height: 14, rx: 3, fill: C.blue }, g);
      TX(g, 728, 204, "newstest2014", { "font-size": 14, fill: C.sub });
      S("rect", { x: 706, y: 216, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 728, 228, "newstest2015", { "font-size": 14, fill: C.sub });
      /* dashed line: best syntax-based SMT on newstest2015 */
      var smtY = Y0 - 24.4 / MAX * H;
      var smtLn = S("line", { x1: X0, y1: smtY, x2: 660, y2: smtY, stroke: C.dim, "stroke-width": 1.2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var smtTx = TX(g, 92, smtY - 10, "best syntax SMT (24.4)", { "font-size": 12.5, fill: C.dim, opacity: 0 });

      var groups = [
        { name: "parallel only", vals: [19.9, 22.8] },
        { name: "+ dummy", vals: [20.4, 23.2] },
        { name: "+ back-translation", vals: [22.7, 25.7] }
      ];
      var bars = [], labs = [];
      var gi, bi;
      for (gi = 0; gi < groups.length; gi++) {
        var gx = 130 + gi * 185;
        for (bi = 0; bi < 2; bi++) {
          (function (v2, bi2, gx2, d) {
            var bx = gx2 + bi2 * 62;
            var full = v2 / MAX * H;
            bars.push({ n: S("rect", { x: bx, y: Y0, width: 50, height: 0, rx: 3, fill: bi2 ? C.teal : C.blue }, g), full: full, d: d });
            labs.push({ n: TX(g, bx + 25, Y0, v2.toFixed(1), { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }), full: full, d: d });
          })(groups[gi].vals[bi], bi, gx, gi * 0.14 + bi * 0.07);
        }
        TX(g, gx + 56, 478, groups[gi].name, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      }

      /* right-hand callouts */
      var co1 = TX(g, 706, 262, "+2.9 BLEU", { "font-size": 32, "font-weight": 800, fill: C.teal, opacity: 0 });
      var co2 = TX(g, 706, 288, "back-translation", { "font-size": 14, fill: C.sub, opacity: 0 });
      var co3 = TX(g, 706, 308, "vs parallel-only", { "font-size": 14, fill: C.sub, opacity: 0 });
      var co4 = TX(g, 706, 366, "+0.5 / +0.4", { "font-size": 20, "font-weight": 700, fill: C.dim, opacity: 0 });
      var co5 = TX(g, 706, 388, "dummy source", { "font-size": 14, fill: C.dim, opacity: 0 });

      return {
        update: function (t) {
          var i, b, h;
          for (i = 0; i < bars.length; i++) {
            b = bars[i];
            h = b.full * ease(clamp((t - b.d) / 0.45, 0, 1));
            b.n.setAttribute("y", Y0 - h);
            b.n.setAttribute("height", h);
            var L = labs[i];
            L.n.setAttribute("y", Y0 - h - 8);
            L.n.setAttribute("opacity", clamp((t - b.d - 0.4) * 5, 0, 1));
          }
          smtLn.setAttribute("opacity", clamp((t - 0.72) * 5, 0, 1));
          smtTx.setAttribute("opacity", clamp((t - 0.72) * 5, 0, 1));
          co1.setAttribute("opacity", clamp((t - 0.6) * 5, 0, 1));
          co2.setAttribute("opacity", clamp((t - 0.66) * 5, 0, 1));
          co3.setAttribute("opacity", clamp((t - 0.7) * 5, 0, 1));
          co4.setAttribute("opacity", clamp((t - 0.8) * 5, 0, 1));
          co5.setAttribute("opacity", clamp((t - 0.84) * 5, 0, 1));
        }
      };
    });

  /* ---------- scene 5: does synthetic-data quality matter? (Table 7) ---------- */
  step("Adding synthetic data is the big win; every extra point of back-translation quality helps a little more.",
    "Source: Table 7 — BLEU of the synthetic data vs BLEU of the final En→De model",
    function (g) {
      TX(g, 40, 168, "Quality of the synthetic data (Table 7)", { "font-size": 21, "font-weight": 700, fill: C.ink });
      TX(g, 68, 208, "back-translation system", { "font-size": 14, fill: C.dim });
      TX(g, 430, 208, "BT BLEU", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 640, 208, "En→De BLEU (nt2014 / nt2015)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });

      var rows = [
        ["no synthetic data", "–", "20.4 / 23.6", C.dim],
        ["parallel-trained, greedy", "22.3", "23.2 / 26.0", C.blue],
        ["parallel-trained, beam-12", "25.0", "23.8 / 26.5", C.blue],
        ["synthetic-retrained, beam-12", "28.3", "23.9 / 26.6", C.teal]
      ];
      var rowG = [], i;
      for (i = 0; i < rows.length; i++) {
        (function (r, idx) {
          var y = 224 + idx * 58;
          var grp = S("g", { opacity: 0 }, g);
          S("rect", { x: 52, y: y, width: 856, height: 48, rx: 8, fill: "#131a22", stroke: idx === 3 ? C.teal : C.line, "stroke-width": idx === 3 ? 1.5 : 1 }, grp);
          TX(grp, 68, y + 30, r[0], { "font-size": 16, "font-weight": 700, fill: C.ink });
          TX(grp, 430, y + 31, r[1], { "font-size": 18, "font-weight": 700, fill: r[3] === C.dim ? C.dim : C.ink, "text-anchor": "middle" });
          TX(grp, 640, y + 31, r[2], { "font-size": 18, "font-weight": 700, fill: r[3], "text-anchor": "middle" });
          rowG.push({ g: grp, at: 0.1 + idx * 0.16 });
        })(rows[i], i);
      }
      var noteTx = TX(g, 60, 478, "+2.8 BLEU just from adding synthetic data — then each quality step adds a little more.",
        { "font-size": 15, fill: C.sub, opacity: 0 });

      return {
        update: function (t) {
          var i, a;
          for (i = 0; i < rowG.length; i++) {
            a = clamp((t - rowG[i].at) * 5, 0, 1);
            rowG[i].g.setAttribute("opacity", a);
            rowG[i].g.setAttribute("transform", "translate(" + (-24 * (1 - ease(a))) + ",0)");
          }
          noteTx.setAttribute("opacity", clamp((t - 0.82) * 6, 0, 1));
        }
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("Back-translation made NMT beat phrase-based SMT on WMT 2015 — a new state of the art.",
    "Sources: Tables 3, 5, 6 — WMT 2015 benchmark",
    function (g) {
      TX(g, 40, 168, "New state of the art — WMT 2015", { "font-size": 21, "font-weight": 700, fill: C.ink });

      var tiles = [
        { x: 55, top: "English→German", big: "+2.9", mid: "22.8 → 25.7 BLEU", sub: "back-translation, single (Table 3)", col: C.teal },
        { x: 365, top: "German→English", big: "+2.3", mid: "29.3 → 31.6 BLEU", sub: "ens-4 beats best PBSMT (Table 5)", col: C.teal },
        { x: 675, top: "Turkish→English", big: "+2.7", mid: "18.6 → 21.2 BLEU", sub: "average gain (Table 6)", col: C.blue }
      ];
      var tilesG = [], i;
      for (i = 0; i < tiles.length; i++) {
        (function (tl, idx) {
          var grp = S("g", { opacity: 0 }, g);
          S("rect", { x: tl.x, y: 200, width: 270, height: 152, rx: 12, fill: "#131a22", stroke: tl.col, "stroke-width": 1.5 }, grp);
          TX(grp, tl.x + 135, 232, tl.top, { "font-size": 16, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
          TX(grp, tl.x + 135, 288, tl.big, { "font-size": 44, "font-weight": 800, fill: tl.col, "text-anchor": "middle" });
          TX(grp, tl.x + 135, 318, tl.mid, { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
          TX(grp, tl.x + 135, 340, tl.sub, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
          tilesG.push({ g: grp, at: 0.1 + idx * 0.18 });
        })(tiles[i], i);
      }
      var ban = S("g", { opacity: 0 }, g);
      S("rect", { x: 130, y: 398, width: 700, height: 62, rx: 31, fill: C.teal }, ban);
      TX(ban, 480, 437, "Synthetic sentences from monolingual text = a new state of the art",
        { "font-size": 18, "font-weight": 800, fill: "#06281f", "text-anchor": "middle" });

      return {
        update: function (t) {
          var i, a;
          for (i = 0; i < tilesG.length; i++) {
            a = clamp((t - tilesG[i].at) * 5, 0, 1);
            tilesG[i].g.setAttribute("opacity", a);
            tilesG[i].g.setAttribute("transform", "translate(0," + (22 * (1 - ease(a))) + ")");
          }
          ban.setAttribute("opacity", clamp((t - 0.72) * 5, 0, 1));
          ban.setAttribute("transform", "translate(0," + (22 * (1 - ease(clamp((t - 0.72) * 4, 0, 1)))) + ")");
        }
      };
    });

  /* ============ mount ============ */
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
    TX(svg, 40, 54, "Back-translation: spending monolingual data", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Translate target-side monolingual text back with a reverse NMT, then train on the synthetic pairs.",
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