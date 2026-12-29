/* SSWE: Sentiment-Specific Word Embedding (Tang et al. — ACL 2014, P14-1146) — 6 scenes.
   All numbers from the paper's Tables 1–5 and Figures 1–3 (aclanthology.org/P14-1146.pdf). */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* ---------- Scene 1: the problem — syntax maps good next to bad ---------- */
  step(
    "C&W and word2vec learn syntactic context only, so good and bad — similar usage, opposite polarity — land on neighboring vectors.",
    "The SemEval 2013 top system reached 84.73 macro-F1 with hand-crafted features; SSWE asks whether embeddings can do better.",
    function (g) {
      heading(g, "The problem: syntax cannot tell good from bad");

      /* left: syntax-only space — everything clustered */
      var lg = S("g", null, g);
      S("circle", { cx: 230, cy: 300, r: 95, fill: "none", stroke: C.line, "stroke-width": 1.5 }, lg);
      TX(lg, 230, 185, "C&W / word2vec space", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var syn = [
        ["good", 195, 265], ["great", 180, 240], ["nice", 225, 250],
        ["bad", 245, 285], ["terrible", 265, 310], ["awful", 235, 330]
      ];
      var synDots = [];
      for (var i = 0; i < syn.length; i++) {
        var d = S("circle", { cx: syn[i][1], cy: syn[i][2], r: 6, fill: i < 3 ? C.teal : C.red }, lg);
        TX(lg, syn[i][1] + 11, syn[i][2] + 4, syn[i][0], { "font-size": 12.5, fill: C.sub });
        synDots.push(d);
      }
      var warn = TX(lg, 230, 430, "good ≈ bad: neighbors!", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });

      /* middle arrow */
      var mid = arrow(g, 365, 295, 455, 295, C.blue);
      var midTx = TX(g, 410, 275, "add sentiment", { "font-size": 13.5, fill: C.blue, "text-anchor": "middle" });
      var midTx2 = TX(g, 410, 320, "supervision", { "font-size": 13.5, fill: C.blue, "text-anchor": "middle" });

      /* right: SSWE space — two poles; dots animate apart */
      var rg = S("g", null, g);
      S("line", { x1: 585, y1: 300, x2: 935, y2: 300, stroke: C.line, "stroke-width": 1.5 }, rg);
      TX(rg, 760, 185, "SSWE space", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(rg, 600, 282, "positive", { "font-size": 13, fill: C.teal });
      TX(rg, 930, 282, "negative", { "font-size": 13, fill: C.red, "text-anchor": "end" });
      var pos = [["good", 640, 300], ["great", 700, 300], ["nice", 755, 300]];
      var neg = [["bad", 815, 300], ["terrible", 868, 300], ["awful", 920, 300]];
      var posD = [], negD = [];
      for (var j = 0; j < pos.length; j++) {
        posD.push(S("circle", { cx: pos[j][1], cy: pos[j][2], r: 6, fill: C.teal }, rg));
        TX(rg, pos[j][1], 335, pos[j][0], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        negD.push(S("circle", { cx: neg[j][1], cy: neg[j][2], r: 6, fill: C.red }, rg));
        TX(rg, neg[j][1], 335, neg[j][0], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      }
      var gap = arrow(rg, 772, 370, 800, 370, C.dim);
      TX(rg, 760, 400, "opposite ends of the spectrum", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.25, 0, 1));
          lg.setAttribute("opacity", e1);
          var e2 = ease(clamp((t - 0.3) / 0.2, 0, 1));
          for (var k = 0; k < mid.length; k++) mid[k].setAttribute("opacity", e2);
          midTx.setAttribute("opacity", e2); midTx2.setAttribute("opacity", e2);
          var e3 = ease(clamp((t - 0.5) / 0.4, 0, 1));
          rg.setAttribute("opacity", e3 > 0 ? 1 : 0);
          for (var m = 0; m < 3; m++) {
            posD[m].setAttribute("cx", lerp(725, pos[m][1], e3));
            negD[m].setAttribute("cx", lerp(735, neg[m][1], e3));
          }
          warn.setAttribute("opacity", ease(clamp((t - 0.15) / 0.2, 0, 1)));
          for (var q = 0; q < gap.length; q++) gap[q].setAttribute("opacity", e3);
        }
      };
    }
  );

  /* ---------- Scene 2: 10M emoticon tweets, zero annotations ---------- */
  step(
    "Training data is distant supervision: 5M tweets with positive emoticons plus 5M with negative ones, crawled in April 2013 — no manual labels.",
    "Noisy weak labels are fine for training representations, too noisy for training the classifier itself.",
    function (g) {
      heading(g, "Distant supervision from emoticons");
      var c1 = card(g, 60, 148, 270, 130, C.teal, "5M positive tweets", [
        "April 2013 · TwitterAPI",
        "emoticons: :)  : )",
        ":-)   :D   =)"
      ]);
      var c2 = card(g, 60, 306, 270, 130, C.red, "5M negative tweets", [
        "April 2013 · TwitterAPI",
        "emoticons: :(   : (",
        ":-("
      ]);

      var a1 = arrow(g, 338, 230, 420, 280, C.dim);
      var a2 = arrow(g, 338, 370, 420, 325, C.dim);
      var c3 = card(g, 428, 205, 240, 200, C.blue, "preprocess", [
        "tokenize (TwitterNLP)",
        "strip @users, URLs",
        "drop tweets < 7 words",
        "10M tweets total"
      ]);
      var a3 = arrow(g, 676, 305, 756, 305, C.dim);
      var c4 = card(g, 764, 155, 146, 300, C.orange, "windows", [
        "size 3",
        "sliding across",
        "each tweet",
        "",
        "unigram",
        "bigram",
        "trigram",
        "streams"
      ]);
      var note = TX(g, 480, 470, "Emoticons are weak but free labels — fine for embeddings, too noisy for the classifier.",
        { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var all = [c1, c2, c3, c4, note];
      return {
        update: function (t) {
          for (var i = 0; i < all.length; i++) {
            all[i].setAttribute("opacity", ease(clamp((t - i * 0.16) / 0.25, 0, 1)));
          }
          var ae = ease(clamp((t - 0.3) / 0.2, 0, 1));
          for (var k = 0; k < a1.length; k++) a1[k].setAttribute("opacity", ae);
          for (var k2 = 0; k2 < a2.length; k2++) a2[k2].setAttribute("opacity", ae);
          for (var k3 = 0; k3 < a3.length; k3++) a3[k3].setAttribute("opacity", ae);
        }
      };
    }
  );

  /* ---------- Scene 3: shared trunk, three loss heads ---------- */
  step(
    "One trunk — lookup → linear → hTanh → linear — with three heads: SSWEh (cross-entropy), SSWEr (ranking hinge), SSWEu (both losses at once).",
    "Window 'so cooool :D' is one example; the same network scores every window with sentiment polarity as the weak target.",
    function (g) {
      heading(g, "One trunk, three ways to inject sentiment");

      /* trunk pipeline */
      var layers = [["lookup", C.blue], ["linear", C.blue], ["hTanh", C.blue], ["linear", C.blue]];
      var lx = 350;
      var lxs = [];
      for (var i = 0; i < 4; i++) {
        S("rect", { x: lx, y: 155, width: 90, height: 34, rx: 8, fill: "#141a22", stroke: C.line }, g);
        TX(g, lx + 45, 177, layers[i][0], { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
        lxs.push(lx);
        lx += 110;
        if (i < 3) arrow(g, lx - 20, 172, lx, 172, C.dim);
      }
      TX(g, 250, 177, "'so cooool :D'", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      arrow(g, 310, 172, 345, 172, C.dim);

      /* three heads */
      var h1 = card(g, 60, 235, 270, 185, C.teal, "SSWEh — strict", [
        "softmax over 2 classes",
        "cross-entropy loss",
        "positive → [1, 0]",
        "negative → [0, 1]",
        "hard targets from emoticon"
      ]);
      var h2 = card(g, 345, 235, 270, 185, C.orange, "SSWEr — relaxed", [
        "hinge ranking, margin 1",
        "pos score must beat neg score",
        "delta = +1 / −1 by polarity",
        "[0.7, 0.3] still counts positive"
      ]);
      var h3 = card(g, 630, 235, 270, 185, C.blue, "SSWEu — unified", [
        "loss = a·syntactic + (1−a)·sent",
        "a = 1 recovers C&W; a = 0.5 best",
        "corrupted n-gram keeps syntax",
        "two outputs: (lang, sentiment)"
      ]);
      var heads = [h1, h2, h3];
      var a1 = arrow(g, 430, 155, 250, 232, C.dim);
      var a2 = arrow(g, 510, 155, 480, 232, C.dim);
      var a3 = arrow(g, 610, 155, 720, 232, C.dim);
      var best = TX(g, 480, 452, "SSWEu wins everywhere: sentiment AND syntax — a ∈ [0.5, 0.6] on the dev set.",
        { "font-size": 14.5, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          var ea = ease(clamp((t - 0.25) / 0.2, 0, 1));
          for (var k = 0; k < a1.length; k++) a1[k].setAttribute("opacity", ea);
          for (var k2 = 0; k2 < a2.length; k2++) a2[k2].setAttribute("opacity", ea);
          for (var k3 = 0; k3 < a3.length; k3++) a3[k3].setAttribute("opacity", ea);
          for (var j = 0; j < 3; j++) {
            heads[j].setAttribute("opacity", ease(clamp((t - 0.4 - j * 0.14) / 0.25, 0, 1)));
          }
          best.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    }
  );

  /* ---------- Scene 4: same data, same params — sentiment wins (Table 3) ---------- */
  step(
    "With unigram features only and identical 10M-tweet training, sentiment-specific embeddings beat every baseline: SSWEu 83.70 vs C&W 74.89 and word2vec 73.21.",
    "Table 3, unigram column. Axis starts at 70 macro-F1 — the full range is compressed for legibility.",
    function (g) {
      heading(g, "Same tweets, same hyper-parameters — sentiment supervision wins");
      var rows = [
        ["word2vec", 73.21, C.blue],
        ["C&W", 74.89, C.blue],
        ["ReEmb(C&W)", 75.87, C.blue],
        ["ReEmb(w2v)", 75.21, C.blue],
        ["WVSA", 77.04, C.blue],
        ["SSWEr", 80.45, C.orange],
        ["SSWEh", 81.33, C.orange],
        ["SSWEu", 83.70, C.teal]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        bars.push({
          bar: hbar(g, 120, 178 + i * 38, 640, 13, rows[i][2], rows[i][0], String(rows[i][1])),
          f: (rows[i][1] - 70) / 15
        });
      }
      TX(g, 120, 470, "Baselines: blue · sentiment-specific: orange/teal. Axis starts at 70.",
        { "font-size": 13.5, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp((t - i * 0.07) / 0.4, 0, 1));
            bars[i].bar.set(bars[i].f * e, e >= 0.85);
          }
        }
      };
    }
  );

  /* ---------- Scene 5: bigrams and trigrams help everything (Table 3) ---------- */
  step(
    "Adding bigram and trigram embeddings lifts every method — 'not bad' and 'great deal of' are idioms unigrams cannot express.",
    "Table 3: unigram vs uni+bi+tri macro-F1. SSWEu reaches 84.98, the paper's best with embeddings alone.",
    function (g) {
      heading(g, "N-gram embeddings: a uniform gain");
      var xl = 330, xr = 640;
      function yOf(v) { return 430 - (v - 72) * 18; }
      TX(g, xl, 158, "unigram", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, xr, 158, "uni+bi+tri", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: xl, y1: 170, x2: xl, y2: 452, stroke: C.line }, g);
      S("line", { x1: xr, y1: 170, x2: xr, y2: 452, stroke: C.line }, g);
      var series = [
        ["word2vec", 73.21, 76.31, C.blue, 0.5, -8],
        ["C&W", 74.89, 75.89, C.blue, 1, 10],
        ["SSWEr", 80.45, 82.60, C.orange, 1, 0],
        ["SSWEh", 81.33, 83.37, C.orange, 1, 0],
        ["SSWEu", 83.70, 84.98, C.teal, 1, 0]
      ];
      var parts = [];
      for (var i = 0; i < series.length; i++) {
        var s = series[i], grp = S("g", null, g);
        var ln = S("line", { x1: xl, y1: yOf(s[1]), x2: xr, y2: yOf(s[2]), stroke: s[3], "stroke-width": 2.5, opacity: s[4] }, grp);
        S("circle", { cx: xl, cy: yOf(s[1]), r: 4.5, fill: s[3], opacity: s[4] }, grp);
        S("circle", { cx: xr, cy: yOf(s[2]), r: 4.5, fill: s[3], opacity: s[4] }, grp);
        TX(grp, xl - 12, yOf(s[1]) + 5, s[0] + "  " + s[1], { "font-size": 13, fill: s[4] < 1 ? C.dim : C.sub, "text-anchor": "end" });
        TX(grp, xr + 12, yOf(s[2]) + 5 + s[5], s[2], { "font-size": 13, "font-weight": 700, fill: s[3], opacity: s[4] < 1 ? 0.6 : 1 });
        parts.push({ grp: grp, ln: ln, s: s });
      }
      var note = TX(g, 480, 478, "Gains: w2v +3.1 · C&W +1.0 · SSWEr +2.2 · SSWEh +2.0 · SSWEu +1.3 (WVSA/ReEmb: unigram only).",
        { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < parts.length; i++) {
            var e = ease(clamp((t - i * 0.14) / 0.3, 0, 1));
            parts[i].grp.setAttribute("opacity", e);
            parts[i].ln.setAttribute("x2", lerp(xl, xr, e));
          }
          note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
        }
      };
    }
  );

  /* ---------- Scene 6: headline — match the top system, then beat it (Table 2) ---------- */
  step(
    "SSWE features alone (84.98) edge out the SemEval 2013 top system NRC (84.73) with no lexicons; concatenated, they set a new state of the art at 86.58.",
    "Table 2, test-set macro-F1. Axis starts at 70. Also: subjective tweets 72.17 alone; NRC 74.86 → 75.39 with SSWEu.",
    function (g) {
      heading(g, "Match the hand-crafted system, then pass it");
      var rows = [
        ["SVM + uni/bi/tri-gram", 75.06, C.blue],
        ["NBSVM", 75.28, C.blue],
        ["RAE", 75.12, C.blue],
        ["NRC (SemEval top system)", 84.73, C.orange],
        ["SSWEu (embeddings alone)", 84.98, C.teal],
        ["SSWEu + NRC (new SOTA)", 86.58, C.teal]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        bars.push({
          bar: hbar(g, 120, 172 + i * 36, 640, 13, rows[i][2], rows[i][0], String(rows[i][1])),
          f: (rows[i][1] - 70) / 20
        });
      }
      var tiles = [
        ["60", "270", ["10M emoticon tweets", "0 manual annotations"]],
        ["350", "240", ["a = 0.5 · dim 50 · window 3", "AdaGrad, lr 0.1"]],
        ["610", "300", ["lexicon consistency:", "SSWEu 77.30 vs WVSA 68.14"]]
      ];
      var tileGrps = [];
      for (var j = 0; j < tiles.length; j++) {
        var tg = S("g", null, g);
        var tx0 = parseFloat(tiles[j][0]), tw = parseFloat(tiles[j][1]);
        S("rect", { x: tx0, y: 404, width: tw, height: 62, rx: 10, fill: "#141a22", stroke: C.line, "stroke-width": 1.2 }, tg);
        TX(tg, tx0 + tw / 2, 429, tiles[j][2][0], { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(tg, tx0 + tw / 2, 452, tiles[j][2][1], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        tileGrps.push(tg);
      }
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp((t - i * 0.09) / 0.4, 0, 1));
            bars[i].bar.set(bars[i].f * e, e >= 0.85);
          }
          for (var j = 0; j < tileGrps.length; j++) {
            tileGrps[j].setAttribute("opacity", ease(clamp((t - 0.6 - j * 0.1) / 0.2, 0, 1)));
          }
        }
      };
    }
  );

  /* ---------- mount ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SSWE: sentiment in the word vectors", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Tang et al., ACL 2014 — sentiment in the loss; 84.98 → 86.58 macro-F1 on SemEval 2013 tweets.",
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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