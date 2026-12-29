/* BLEURT — Learning Robust Metrics for Text Generation (ACL 2020).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/bleurt-acl2020.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", pink: "#f472b6"
  };

  function arrow(g, x1, y1, x2, y2, color, w) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": w || 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), ah = 9;
    S("path", {
      d: "M" + x2 + " " + y2 +
         "L" + (x2 - ah * Math.cos(ang - 0.42)) + " " + (y2 - ah * Math.sin(ang - 0.42)) +
         "L" + (x2 - ah * Math.cos(ang + 0.42)) + " " + (y2 - ah * Math.sin(ang + 0.42)) + "Z",
      fill: color || C.dim, stroke: "none"
    }, g);
    return ln;
  }
  function box(g, x, y, w, h, stroke, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: fill || "#151c25", stroke: stroke || C.line, "stroke-width": 1.5 }, g);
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the metric is a regressor ============ */
  step("A metric can be a model: read a reference + candidate pair with BERT and regress a human quality score.",
    "BLEURT: y-hat = W·v[CLS] + b — trained with squared error against human ratings",
    function (g) {
      TX(g, 60, 132, "reference x", { "font-size": 13, fill: C.dim });
      box(g, 50, 140, 330, 52, C.line);
      TX(g, 66, 173, "The cat sat on the mat.", { fill: C.ink, "font-size": 17 });
      TX(g, 60, 222, "candidate x~", { "font-size": 13, fill: C.dim });
      box(g, 50, 230, 330, 52, C.line);
      TX(g, 66, 263, "A cat was sitting on the mat.", { fill: C.ink, "font-size": 17 });

      arrow(g, 380, 166, 448, 196, C.dim);
      arrow(g, 380, 256, 448, 224, C.dim);
      box(g, 450, 150, 170, 120, C.blue);
      TX(g, 535, 200, "BERT", { "font-size": 24, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, 535, 226, "pre-trained LM", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, 535, 248, "reads both sentences jointly", { "font-size": 12, "text-anchor": "middle", fill: C.dim });

      arrow(g, 620, 210, 662, 208, C.dim);
      var cls = box(g, 664, 186, 92, 42, C.teal);
      TX(g, 710, 213, "[CLS] v~", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      arrow(g, 756, 207, 792, 207, C.dim);
      box(g, 794, 178, 126, 58, C.orange);
      TX(g, 857, 202, "W·v~ + b", { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 857, 222, "linear head", { "font-size": 12, "text-anchor": "middle", fill: C.dim });

      /* 0..5 quality dial */
      var dx0 = 200, dx1 = 860, dy = 350;
      S("line", { x1: dx0, y1: dy, x2: dx1, y2: dy, stroke: C.line, "stroke-width": 3 }, g);
      var i;
      for (i = 0; i <= 5; i++) {
        var tx = dx0 + (dx1 - dx0) * i / 5;
        S("line", { x1: tx, y1: dy - 6, x2: tx, y2: dy + 6, stroke: C.dim, "stroke-width": 1.5 }, g);
        TX(g, tx, dy + 26, String(i), { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      }
      TX(g, (dx0 + dx1) / 2, 320, "human quality score", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var hx = dx0 + (dx1 - dx0) * 4.8 / 5;
      S("path", { d: "M" + hx + " " + (dy - 10) + "l-9 -16h18Z", fill: C.teal }, g);
      TX(g, hx, dy - 32, "human y = 4.8", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var yHat = S("path", { d: "M" + dx0 + " " + (dy + 10) + "l-9 16h18Z", fill: C.orange }, g);
      var yTx = TX(g, dx0, dy + 48, "", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var errTx = TX(g, 60, 470, "", { "font-size": 16, fill: C.sub });

      return {
        update: function (t) {
          var e = ease(t);
          var yh = lerp(1.8, 4.7, e);
          var mx = dx0 + (dx1 - dx0) * yh / 5;
          yHat.setAttribute("d", "M" + mx + " " + (dy + 10) + "l-9 16h18Z");
          yTx.setAttribute("x", mx);
          yTx.textContent = "BLEURT y-hat = " + yh.toFixed(1);
          errTx.textContent = "training loss  (y - y-hat)^2  =  " + Math.pow(4.8 - yh, 2).toFixed(2) + "  →  squared error pushes the dial onto the human mark";
        }
      };
    });

  /* ============ scene 2 — synthetic perturbation data ============ */
  step("No human labels yet: degrade 1.8M Wikipedia sentences three cheap ways to mint ≈6.5M training pairs.",
    "1.8M Wikipedia segments → mask-fill, backtranslate (en↔fr, en↔de), drop words → ≈6.5M pairs",
    function (g) {
      var cards = [
        { x: 55, t: "1 · Mask-filling", c: C.teal },
        { x: 345, t: "2 · Backtranslation", c: C.blue },
        { x: 635, t: "3 · Word dropping", c: C.orange }
      ];
      var i, j, card;
      for (i = 0; i < 3; i++) {
        card = cards[i];
        box(g, card.x, 125, 270, 185, C.line);
        TX(g, card.x + 18, 155, card.t, { "font-size": 16, "font-weight": 700, fill: card.c });
      }
      /* card A tokens */
      var toks = ["the", "[MASK]", "on", "the", "mat."];
      for (j = 0; j < toks.length; j++) {
        var isMask = toks[j] === "[MASK]";
        var tw = isMask ? 62 : 40;
        var ox = 72 + (function (k) { var s = 0, m; for (m = 0; m < k; m++) s += (toks[m] === "[MASK]" ? 62 : 40) + 6; return s; })(j);
        box(g, ox, 175, tw, 30, isMask ? C.orange : C.line, isMask ? "#2a2113" : "#10161d");
        TX(g, ox + tw / 2, 195, toks[j], { "font-size": 12, "text-anchor": "middle", fill: isMask ? C.orange : C.sub });
      }
      TX(g, 72, 235, "BERT fills the masks →", { "font-size": 13, fill: C.sub });
      TX(g, 72, 255, "lexical alterations that", { "font-size": 13, fill: C.dim });
      TX(g, 72, 273, "stay fluent. Random or", { "font-size": 13, fill: C.dim });
      TX(g, 72, 291, "contiguous mask spans.", { "font-size": 13, fill: C.dim });
      /* card B */
      var chips = ["EN", "FR", "EN"];
      for (j = 0; j < 3; j++) {
        box(g, 362 + j * 84, 175, 56, 30, j === 1 ? C.blue : C.line, j === 1 ? "#131e2a" : "#10161d");
        TX(g, 390 + j * 84, 195, chips[j], { "font-size": 13, "text-anchor": "middle", fill: j === 1 ? C.blue : C.sub });
        if (j < 2) arrow(g, 418 + j * 84, 190, 446 + j * 84, 190, C.dim);
      }
      TX(g, 362, 235, "Round-trip paraphrases;", { "font-size": 13, fill: C.sub });
      TX(g, 362, 255, "mispredictions look like", { "font-size": 13, fill: C.dim });
      TX(g, 362, 273, "realistic NLG errors.", { "font-size": 13, fill: C.dim });
      TX(g, 362, 291, "en↔fr and en↔de models.", { "font-size": 13, fill: C.dim });
      /* card C */
      var toks2 = ["the", "cat", "___", "on", "mat."];
      for (j = 0; j < toks2.length; j++) {
        var isGap = toks2[j] === "___";
        var tw2 = isGap ? 56 : 40;
        var ox2 = 652 + (function (k) { var s = 0, m; for (m = 0; m < k; m++) s += (toks2[m] === "___" ? 56 : 40) + 6; return s; })(j);
        box(g, ox2, 175, tw2, 30, isGap ? C.orange : C.line, isGap ? "#2a2113" : "#10161d");
        TX(g, ox2 + tw2 / 2, 195, toks2[j], { "font-size": 12, "text-anchor": "middle", fill: isGap ? C.orange : C.sub });
      }
      TX(g, 652, 235, "Random deletions on top", { "font-size": 13, fill: C.sub });
      TX(g, 652, 255, "simulate truncated or", { "font-size": 13, fill: C.dim });
      TX(g, 652, 273, "empty outputs — errors", { "font-size": 13, fill: C.dim });
      TX(g, 652, 291, "real systems actually make.", { "font-size": 13, fill: C.dim });

      var cnt = makeCounters(g, [{ x: 480, c: C.teal, label: "synthetic pairs (z, z~) from 1.8M segments" }]);
      return {
        update: function (t) {
          cnt.set([(ease(t) * 6.5).toFixed(1) + "M"]);
        }
      };
    });

  /* ============ scene 3 — nine multitask signal heads ============ */
  step("One backbone, nine cheap automatic signals: every head grades a different quality aspect of the same pair.",
    "9 signal heads share one BERT · weighted-sum loss · 800k pre-training steps on TPU v2",
    function (g) {
      box(g, 55, 210, 165, 110, C.blue);
      TX(g, 137, 252, "BERT", { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, 137, 278, "[CLS] v~", { "font-size": 15, "text-anchor": "middle", fill: C.teal });
      TX(g, 137, 300, "one shared representation", { "font-size": 11, "text-anchor": "middle", fill: C.dim });

      var heads = [
        { t: "BLEU", s: "regression", c: C.teal },
        { t: "ROUGE P/R/F", s: "3 regressions", c: C.teal },
        { t: "BERTscore P/R/F", s: "3 regressions", c: C.teal },
        { t: "backtrans τ en→fr", s: "likelihood", c: C.blue },
        { t: "backtrans τ fr→en", s: "likelihood", c: C.blue },
        { t: "backtrans τ en→de", s: "likelihood", c: C.blue },
        { t: "backtrans τ de→en", s: "likelihood", c: C.blue },
        { t: "entailment", s: "MNLI · 3-class", c: C.purple },
        { t: "backtrans flag", s: "Boolean signal", c: C.pink }
      ];
      var chips = [], i;
      for (i = 0; i < 9; i++) {
        var col = i % 3, row = (i / 3) | 0;
        var cx = 285 + col * 225, cy = 125 + row * 92;
        var h = heads[i];
        var ch = box(g, cx, cy, 205, 68, h.c);
        TX(g, cx + 14, cy + 28, h.t, { "font-size": 15, "font-weight": 700, fill: C.ink });
        TX(g, cx + 14, cy + 50, h.s, { "font-size": 12, fill: C.dim });
        chips.push(ch);
        arrow(g, 220, 250, cx - 4, cy + 34, C.line, 1.5);
      }
      TX(g, 480, 430, "pre-training loss:  weighted sum of the 9 head losses, weights γ found by grid search",
        { "font-size": 15, "text-anchor": "middle", fill: C.sub });

      return {
        update: function (t) {
          var lit = ease(t) * 9.99;
          for (var i = 0; i < 9; i++) {
            chips[i].setAttribute("opacity", i < lit ? 1 : 0.25);
          }
        }
      };
    });

  /* ============ scene 4 — fine-tune on WMT human ratings ============ */
  step("A few thousand human judgments are enough: swap the nine heads for one regression head and fine-tune.",
    "WMT17 EN→XX: 5,360–147,691 rated records · 40k steps · batch 32 · lr 1e-5 · loss (y−ŷ)²",
    function (g) {
      /* scatter panel */
      var ox = 130, oy = 360, w = 360;
      S("line", { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: ox, y1: oy, x2: ox, y2: oy - 220, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, ox + w / 2, oy + 40, "BLEURT score ŷ", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, ox - 60, oy - 110, "human", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, ox - 60, oy - 92, "rating y", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, ox + 8, oy - 232, "BLEURT learns to rank like humans", { "font-size": 14, fill: C.sub });

      var rnd = mulberry32(20200404), i;
      var pts = [];
      for (i = 0; i < 42; i++) {
        var p = 0.12 + 0.76 * rnd();
        var px = ox + 14 + p * (w - 28);
        var jitter = (rnd() - 0.5) * 34;
        var py = oy - 12 - p * 200 + jitter;
        py = clamp(py, oy - 214, oy - 8);
        pts.push({
          c: S("circle", { cx: px, cy: py, r: 4.5, fill: C.teal, opacity: 0 }, g),
          x: px, y: py
        });
      }
      var fit = S("line", { x1: ox + 10, y1: oy - 8, x2: ox + 10, y2: oy - 8, stroke: C.orange, "stroke-width": 2.5 }, g);

      /* right panel */
      var rows = [
        ["1 · keep pre-trained BERT weights", C.teal],
        ["2 · drop 9 heads → 1 linear head", C.blue],
        ["3 · train on (candidate, human score)", C.orange],
        ["4 · 40k steps, lr 1e-5, batch 32", C.purple]
      ];
      for (i = 0; i < 4; i++) {
        box(g, 545, 130 + i * 62, 355, 48, C.line);
        TX(g, 562, 160 + i * 62, rows[i][0], { "font-size": 15, fill: rows[i][1] });
      }
      TX(g, 545, 415, "Only ~2 epochs of the 6.5M synthetic pairs are", { "font-size": 13, fill: C.dim });
      TX(g, 545, 433, "needed pre-training, yet it transfers to every", { "font-size": 13, fill: C.dim });
      TX(g, 545, 451, "language pair WMT throws at it.", { "font-size": 13, fill: C.dim });

      var cnt = makeCounters(g, [{ x: 300, c: C.orange, label: "fine-tuning steps on rated WMT data" }]);
      return {
        update: function (t) {
          var e = ease(t), n = Math.floor(e * pts.length);
          for (var i = 0; i < pts.length; i++) pts[i].c.setAttribute("opacity", i < n ? 0.85 : 0);
          fit.setAttribute("x2", lerp(ox + 10, ox + w - 14, e));
          fit.setAttribute("y2", lerp(oy - 8, oy - 212, e));
          cnt.set([fmt(e * 40000)]);
        }
      };
    });

  /* ============ scene 5 — quality-drift stress test ============ */
  step("Stress test: retrain BLEURT on test sets skewed toward worse machine translation with a knob α.",
    "Skew α keeps 50.7% → 11.9% of the 5,344 training records at α = 0.5 → 3.0",
    function (g) {
      TX(g, 70, 130, "Training data forced to drift toward bad outputs — how much of WMT18 train survives?",
        { "font-size": 15, fill: C.sub });
      var base = 350, scale = 3.8;
      var data = [
        { a: "α = 0.5", v: 50.7 },
        { a: "α = 1.0", v: 30.3 },
        { a: "α = 1.5", v: 20.4 },
        { a: "α = 3.0", v: 11.9 }
      ];
      var bars = [], vTx = [], i;
      for (i = 0; i < 4; i++) {
        var bx = 110 + i * 190;
        var r = S("rect", { x: bx, y: base, width: 110, height: 0, rx: 6, fill: C.blue }, g);
        bars.push(r);
        vTx.push(TX(g, bx + 55, base - 12, "", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
        TX(g, bx + 55, base + 24, data[i].a, { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      }
      S("line", { x1: 80, y1: base, x2: 890, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 485, 402, "% of training records kept (5,344 total) — higher α = harder, worse-quality training data",
        { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      box(g, 80, 420, 810, 34, C.red);
      TX(g, 485, 442, "BLEURT from scratch: falls below BERTscore at α=1.0 and sentBLEU at α≥1.5",
        { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      box(g, 80, 460, 810, 34, C.teal);
      TX(g, 485, 482, "Pre-trained BLEURT: stays robust — only breaks down at the extreme α=3.0",
        { "font-size": 15, "text-anchor": "middle", fill: C.ink });

      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 4; i++) {
            var st = clamp((e - i * 0.08) / 0.7, 0, 1);
            var h = data[i].v * scale * st;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vTx[i].setAttribute("y", base - h - 10);
            vTx[i].textContent = (data[i].v * st).toFixed(1) + "%";
          }
        }
      };
    });

  /* ============ scene 6 — headline: WMT17 ============ */
  step("Headline result: pre-trained BLEURT tops every WMT year and every baseline — even the 2019 roBERTa BERTscore.",
    "WMT17: BLEURT τ 62.5 / DA 81.8 — best baseline (roBERTa BERTscore) 58.0 / 76.8",
    function (g) {
      TX(g, 70, 128, "Kendall τ on WMT 2017 (×100, higher = ranks like humans)", { "font-size": 15, fill: C.sub });
      var base = 368, scale = 3.3;
      var data = [
        { n: "sentBLEU", v: 32.4, c: C.dim },
        { n: "chrF++", v: 39.6, c: C.dim },
        { n: "BEER", v: 39.1, c: C.dim },
        { n: "MoverScore", v: 52.3, c: C.dim },
        { n: "BERTscore", v: 58.0, c: C.blue },
        { n: "BLEURT-pre", v: 59.8, c: C.orange },
        { n: "BLEURT", v: 62.5, c: C.teal }
      ];
      var bars = [], vTx = [], i;
      for (i = 0; i < 7; i++) {
        var bx = 70 + i * 126;
        var r = S("rect", { x: bx, y: base, width: 92, height: 0, rx: 6, fill: data[i].c }, g);
        bars.push(r);
        vTx.push(TX(g, bx + 46, base - 12, "", {
          "font-size": 16, "font-weight": 700, "text-anchor": "middle",
          fill: data[i].c === C.dim ? C.sub : C.ink
        }));
        TX(g, bx + 46, base + 22, data[i].n, { "font-size": 12, "text-anchor": "middle", fill: C.sub });
        if (data[i].n === "BERTscore") TX(g, bx + 46, base + 38, "(roBERTa)", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
      }
      S("line", { x1: 55, y1: base, x2: 925, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 485, 430, "BLEURT-pre = BLEURT without fine-tuning · same margin on WMT18 (τ 35.6) and WMT19 (τ 33.8)",
        { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      TX(g, 485, 458, "62.5", { "font-size": 30, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 485, 480, "Kendall τ · DA 81.8 · state of the art on all three WMT years",
        { "font-size": 15, "text-anchor": "middle", fill: C.sub });

      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 7; i++) {
            var st = clamp((e - i * 0.06) / 0.6, 0, 1);
            var h = data[i].v * scale * st;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vTx[i].setAttribute("y", base - h - 10);
            vTx[i].textContent = (data[i].v * st).toFixed(1);
          }
        }
      };
    });

  /* ---------- engine ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (!el) return null;
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;background:" + C.bg + ";border-radius:14px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.35)";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", preserveAspectRatio: "xMidYMid meet" }, null);
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);

    var titleTx = TX(svg, 40, 54, "BLEURT — a learned metric for generated text", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "Synthetic perturbation pre-training + WMT fine-tuning · ACL 2020", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

    var scenes = [], i;
    for (i = 0; i < STEPS.length; i++) {
      var g = S("g", { display: "none" }, svg);
      scenes.push(g);
    }

    /* control bar */
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;gap:10px;align-items:center;padding:10px 14px;background:#0a0e13;border-top:1px solid " + C.line;
    function btn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "min-height:44px;padding:8px 18px;border-radius:8px;border:1px solid " + C.line + ";background:#151c25;color:" + C.ink + ";font-size:15px;cursor:pointer";
      bar.appendChild(b);
      return b;
    }
    var prevB = btn("Prev"), playB = btn("Pause"), nextB = btn("Next");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("span");
    indTx.style.cssText = "margin-left:auto;color:" + C.dim + ";font-size:14px;white-space:nowrap";
    bar.appendChild(indTx);
    root.appendChild(bar);
    el.appendChild(root);

    var idx = 0, t = 1, playing = false, last = 0, raf = 0, cur = null;
    var qs = new URLSearchParams(location.search);
    var stepN = parseInt(qs.get("step") || "0", 10);
    if (stepN >= 1 && stepN <= STEPS.length) { idx = stepN - 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1; playing = false;
    } else if (!stepN) playing = true;

    function show(i) {
      for (var j = 0; j < scenes.length; j++) scenes[j].setAttribute("display", j === i ? "inline" : "none");
      if (cur && cur.destroy) cur.destroy();
      var g = scenes[i];
      while (g.firstChild) g.removeChild(g.firstChild);
      var built = STEPS[i].build(g);
      cur = built;
      footTx.textContent = STEPS[i].footer;
      capTx.textContent = STEPS[i].caption;
      indTx.textContent = "step " + (i + 1) + " / " + STEPS.length;
      built.update(t);
    }

    function frame(ts) {
      raf = requestAnimationFrame(frame);
      if (!playing) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (dt > 200) dt = 16;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % STEPS.length; show(idx); }
      cur.update(Math.min(t, 1));
    }

    prevB.onclick = function () { playing = false; playB.textContent = "Play"; idx = (idx + STEPS.length - 1) % STEPS.length; t = 0; show(idx); };
    nextB.onclick = function () { playing = false; playB.textContent = "Play"; idx = (idx + 1) % STEPS.length; t = 0; show(idx); };
    playB.onclick = function () {
      playing = !playing;
      playB.textContent = playing ? "Pause" : "Play";
      if (playing && t >= 1) { t = 0; idx = (idx + 1) % STEPS.length; show(idx); }
    };

    show(idx);
    last = 0;
    raf = requestAnimationFrame(frame);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
    return root;
  }

  window.PaperAnim = { mount: mount };
})();