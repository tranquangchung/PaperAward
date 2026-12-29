/* Recognizing Contextual Polarity (Computational Linguistics 2009) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/polarity-cl2009.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the wall of neutrals ============ */
  step("Half of all subjective expressions express no sentiment: 45.4% are neutral, so a dictionary-polarity lookup hits only 48% accuracy.",
    "Table 5: neutral 9,057 / negative 7,294 / positive 3,311 / both 299 of 19,961 clue instances",
    function (g) {
      TX(g, 60, 124, "the wall of neutrals: most clue words carry no sentiment", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 152, "prior-polarity baseline = 48% accuracy — the dictionary polarity lies", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var rows = [
        { n: "neutral", v: 45.4, c: C.sub }, { n: "negative", v: 36.5, c: C.red },
        { n: "positive", v: 16.6, c: C.teal }, { n: "both", v: 1.5, c: C.orange }
      ];
      var base = 360, scale = 3.0, rcs = [], lbs = [], i;
      S("line", { x1: 80, y1: base, x2: 470, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 0; i < 4; i++) {
        var r = rows[i], bx = 96 + i * 96;
        rcs.push(S("rect", { x: bx, y: base, width: 64, height: 0, fill: r.c, rx: 4, opacity: 0.85 }, g));
        lbs.push(TX(g, bx + 32, base - 8, r.v + "%", { "font-size": 15, fill: r.c, "text-anchor": "middle", "font-weight": 800, opacity: 0 }));
        TX(g, bx + 32, base + 22, r.n, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 80, 200, "share of 19,962 subjective expressions (Table 5)", { "font-size": 13, fill: C.dim });
      var trap = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 176, width: 380, height: 168, rx: 10, fill: "#141a21", stroke: C.red, "stroke-width": 2 }, trap);
      TX(trap, 540, 206, "the trap", { "font-size": 16, fill: C.red, "font-weight": 800 });
      TX(trap, 540, 234, "'challenge' has a negative prior polarity,", { "font-size": 14, fill: C.sub });
      TX(trap, 540, 254, "but 'poses a substantial challenge' is an", { "font-size": 14, fill: C.sub });
      TX(trap, 540, 274, "objective statement — neutral in context.", { "font-size": 14, fill: C.sub });
      TX(trap, 540, 306, "76% of prior-polarity errors are polar words", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      TX(trap, 540, 326, "used in a neutral context.", { "font-size": 14, fill: C.orange, "font-weight": 700 });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.sub, label: "neutral share of expressions" },
        { x: 520, c: C.red, label: "prior-polarity accuracy" },
        { x: 800, c: C.teal, label: "clue instances annotated" }
      ]);
      ctrs.set(["45.4%", "48%", "19,962"]);
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.7, 0, 1));
          for (var k = 0; k < rcs.length; k++) {
            var h = Math.max(3, rows[k].v * scale * e);
            rcs[k].setAttribute("height", h);
            rcs[k].setAttribute("y", base - h);
            lbs[k].setAttribute("y", base - h - 8);
            lbs[k].setAttribute("opacity", e);
          }
          trap.setAttribute("opacity", ease(clamp((t - 0.5) / 0.35, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — two-step decomposition ============ */
  step("The fix is two classifiers: Step 1 gates neutral vs polar, then Step 2 assigns positive, negative, or both only to the polar instances (Figure 1).",
    "Figure 1: neutral instances are filtered out before polarity is decided",
    function (g) {
      TX(g, 60, 124, "split the job: gate first, then diagnose", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 152, "filter the neutral mass out so Step 2 never diagnoses a healthy patient", { "font-size": 15, fill: C.sub });
      function box(x, y, w, h, title, sub, col) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "#141a21", stroke: col, "stroke-width": 2 }, g);
        TX(g, x + w / 2, y + 26, title, { "font-size": 15, fill: col, "text-anchor": "middle", "font-weight": 800 });
        if (sub) TX(g, x + w / 2, y + 48, sub, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      function arrow(x1, y1, x2, y2, col, dash) {
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
        var ang = Math.atan2(y2 - y1, x2 - x1);
        S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
      }
      box(60, 214, 150, 66, "clue instances", "19,962 tagged", C.blue);
      box(268, 206, 176, 82, "STEP 1", "neutral or polar?", C.violet);
      box(556, 206, 188, 82, "STEP 2", "positive / negative / both", C.teal);
      box(800, 214, 108, 66, "label", "per instance", C.orange);
      arrow(212, 247, 266, 247, C.violet);
      arrow(446, 247, 554, 247, C.teal);
      arrow(746, 247, 798, 247, C.orange);
      var drop = S("g", { opacity: 0 }, g);
      arrow(356, 290, 356, 330, C.slate, "5 4");
      box(268, 332, 176, 52, "neutral — dropped", "45.4% of instances", C.slate);
      TX(g, 556, 330, "only polar instances", { "font-size": 13, fill: C.dim });
      TX(g, 556, 350, "reach Step 2;", { "font-size": 13, fill: C.dim });
      TX(g, 556, 370, "errors in Step 1", { "font-size": 13, fill: C.dim });
      TX(g, 556, 390, "cascade under condition 2.", { "font-size": 13, fill: C.dim });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.blue, label: "classifiers in the pipeline" },
        { x: 520, c: C.slate, label: "filtered out as neutral" },
        { x: 800, c: C.teal, label: "polarity classes in Step 2" }
      ]);
      ctrs.set(["2", "45.4%", "3"]);
      return {
        update: function (t) { drop.setAttribute("opacity", ease(clamp((t - 0.4) / 0.4, 0, 1))); }
      };
    });

  /* ============ scene 3 — context features ============ */
  step("Six feature families carry the signal: the word, its prior polarity, reliability, modification relations, negation, and polarity shifters — each ablated one at a time.",
    "Tables 7 and 9; Figure 2 marks prior polarity and reliability class on the dependency tree",
    function (g) {
      TX(g, 60, 124, "context features: where the signal lives (Figure 2)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 152, "negation, modification, and reliability — ablated one family at a time", { "font-size": 15, fill: C.sub });
      TX(g, 70, 196, "'not a bad idea'  —  negation flips the clue", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var toks = ["not", "a", "bad", "idea"], i;
      for (i = 0; i < 4; i++) {
        var hot = i === 2, neg = i === 0;
        S("rect", { x: 70 + i * 84, y: 208, width: 72, height: 34, rx: 6, fill: hot ? "#2a1520" : "#1a222c", stroke: hot ? C.red : (neg ? C.orange : C.line), "stroke-width": hot || neg ? 2 : 1.2 }, g);
        TX(g, 106 + i * 84, 230, toks[i], { "font-size": 14, fill: hot ? C.red : (neg ? C.orange : C.sub), "text-anchor": "middle", "font-weight": hot || neg ? 800 : 400 });
      }
      TX(g, 70, 268, "'bad' = negative prior polarity, but 'not' flips it toward positive.", { "font-size": 13, fill: C.dim });
      TX(g, 70, 306, "'substantial challenge'  —  modification relation", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 70, y: 318, width: 150, height: 34, rx: 6, fill: "#2a1520", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 145, 340, "challenge (neg)", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-weight": 800 });
      S("rect", { x: 250, y: 318, width: 150, height: 34, rx: 6, fill: "#12251f", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 325, 340, "substantial (pos)", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      S("line", { x1: 250, y1: 335, x2: 222, y2: 335, stroke: C.violet, "stroke-width": 2 }, g);
      TX(g, 70, 378, "the dependency tree says which clue modifies which.", { "font-size": 13, fill: C.dim });
      var fams = S("g", {}, g);
      TX(fams, 560, 196, "the six feature families", { "font-size": 15, fill: C.ink, "font-weight": 800 });
      var list = ["1  word token", "2  prior polarity", "3  reliability class", "4  modification relations", "5  negation", "6  polarity shifters"];
      for (i = 0; i < 6; i++) {
        TX(fams, 560, 226 + i * 28, list[i], { "font-size": 14, fill: i === 4 ? C.teal : C.sub, "font-weight": i === 4 ? 800 : 400 });
      }
      TX(fams, 560, 390, "negation (5) is the strongest family.", { "font-size": 13, fill: C.teal });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "feature families explored" },
        { x: 520, c: C.orange, label: "single-word clues in lexicon" },
        { x: 800, c: C.blue, label: "annotator agreement (kappa)" }
      ]);
      ctrs.set(["6", "8,000+", "0.72"]);
      return { update: function () {} };
    });

  /* ============ scene 4 — step 1 accuracy (Table 11) ============ */
  step("Step 1 separates neutral from polar: BoosTexter and TiMBL reach 76.5% accuracy with all neutral-polar features, well above the 48% dictionary lookup.",
    "Table 11: neutral-polar classification, all features, test set of 26,729 clue instances",
    function (g) {
      TX(g, 60, 124, "step 1: neutral vs polar — every learner clears the dictionary", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 152, "accuracy with all neutral-polar features (Table 11, test set)", { "font-size": 15, fill: C.sub });
      var rows = [
        { n: "BoosTexter", v: 76.5, c: C.violet }, { n: "TiMBL", v: 76.5, c: C.blue },
        { n: "SVM", v: 75.3, c: C.teal }, { n: "Ripper", v: 71.4, c: C.orange }
      ];
      var x0 = 260, sc = 6.2, rcs = [], vts = [], i;
      for (i = 0; i < 4; i++) {
        var r = rows[i], by = 196 + i * 44;
        TX(g, 70, by + 20, r.n, { "font-size": 14, fill: C.sub });
        rcs.push(S("rect", { x: x0, y: by, width: 0, height: 28, rx: 5, fill: r.c, opacity: 0.85 }, g));
        vts.push(TX(g, x0 + 8, by + 20, r.v + "%", { "font-size": 14, fill: r.c, "font-weight": 800, opacity: 0 }));
      }
      var refX = x0 + 48 * sc;
      var ref = S("g", { opacity: 0 }, g);
      S("line", { x1: refX, y1: 182, x2: refX, y2: 372, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, ref);
      TX(ref, refX + 8, 180, "prior-polarity lookup: 48% (dev set)", { "font-size": 12, fill: C.red });
      TX(g, 70, 390, "SVM's best step-1 classifier was word+priorpol at 75.6% — still far above chance.", { "font-size": 13, fill: C.dim });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "best step-1 accuracy" },
        { x: 520, c: C.blue, label: "test-set clue instances" },
        { x: 800, c: C.violet, label: "learners compared" }
      ]);
      ctrs.set(["76.5%", "26,729", "4"]);
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.7, 0, 1));
          for (var k = 0; k < 4; k++) {
            var w = rows[k].v * sc * ease(clamp((t - k * 0.08) / 0.6, 0, 1));
            rcs[k].setAttribute("width", w);
            vts[k].setAttribute("x", x0 + w + 8);
            vts[k].setAttribute("opacity", w > 4 ? 1 : 0);
          }
          ref.setAttribute("opacity", ease(clamp((t - 0.55) / 0.3, 0, 1)));
        }
      };
    });

  /* ============ scene 5 — step 2 on gold polar instances (Table 15) ============ */
  step("Step 2 on gold-standard polar instances: negative polarity is the easiest class (F up to 88.7), positive is harder, and 'both' is hardest of all.",
    "Table 15: polarity classification under condition 1 — perfect neutral-polar recognition, 9,835 gold polar instances",
    function (g) {
      TX(g, 60, 124, "step 2 on gold polar instances: negative beats positive", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 152, "F-measure per class, all polarity features (Table 15)", { "font-size": 15, fill: C.sub });
      var leg = [["positive F", C.teal], ["negative F", C.red], ["both F", C.orange]];
      for (var j = 0; j < 3; j++) {
        S("rect", { x: 640 + j * 100, y: 138, width: 13, height: 13, rx: 3, fill: leg[j][1] }, g);
        TX(g, 658 + j * 100, 149, leg[j][0], { "font-size": 12, fill: C.sub });
      }
      var groups = [
        { n: "BoosTexter", v: [75.5, 88.7, 19.4] }, { n: "TiMBL", v: [74.3, 88.0, 23.9] },
        { n: "Ripper", v: [75.6, 88.5, 17.4] }, { n: "SVM", v: [72.9, 87.3, 16.9] }
      ];
      var cols = [C.teal, C.red, C.orange], x0 = 230, sc = 6.0, bars = [], i, k;
      for (i = 0; i < 4; i++) {
        var gy = 186 + i * 48;
        TX(g, 70, gy + 24, groups[i].n, { "font-size": 14, fill: C.sub });
        for (k = 0; k < 3; k++) {
          var by = gy + k * 15;
          bars.push({ r: S("rect", { x: x0, y: by, width: 0, height: 12, rx: 3, fill: cols[k], opacity: 0.9 }, g), v: groups[i].v[k], d: i * 0.06 + k * 0.03 });
        }
      }
      var vts = [];
      for (i = 0; i < bars.length; i++) {
        vts.push(TX(g, x0, 0, bars[i].v.toFixed(1), { "font-size": 11, fill: cols[i % 3], "font-weight": 700, opacity: 0 }));
      }
      TX(g, 70, 390, "accuracy with all features: 83.2 (BoosTexter, Ripper), 82.2 (TiMBL), 81.6 (SVM).", { "font-size": 13, fill: C.dim });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "best step-2 accuracy" },
        { x: 520, c: C.blue, label: "gold-standard polar instances" },
        { x: 800, c: C.red, label: "negative F (BoosTexter)" }
      ]);
      ctrs.set(["83.2%", "9,835", "88.7"]);
      return {
        update: function (t) {
          for (var b = 0; b < bars.length; b++) {
            var w = bars[b].v * sc * ease(clamp((t - bars[b].d) / 0.6, 0, 1));
            bars[b].r.setAttribute("width", w);
            var vt = vts[b];
            var gy = 186 + Math.floor(b / 3) * 48, by = gy + (b % 3) * 15;
            vt.setAttribute("x", x0 + w + 6);
            vt.setAttribute("y", by + 11);
            vt.setAttribute("opacity", w > 4 ? 1 : 0);
          }
        }
      };
    });

  /* ============ scene 6 — headline: neutral noise (Figure 3) ============ */
  step("Headline result (Figure 3): with the gold neutral/polar gate, BoosTexter reaches 75.5 positive F and 88.7 negative F; forced to fight neutral noise in one step, those collapse to 49.1 and 59.8.",
    "Figure 3: gold-standard neutral/polar classes (Table 15) vs BoosTexter one-step classifier with all features (Table 20)",
    function (g) {
      TX(g, 60, 124, "headline: neutral noise crushes polarity F (Figure 3)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 152, "BoosTexter F-measure on all clue instances — Tables 15 vs 20", { "font-size": 15, fill: C.sub });
      S("rect", { x: 620, y: 168, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 640, 180, "gold neutral/polar gate", { "font-size": 13, fill: C.sub });
      S("rect", { x: 620, y: 192, width: 14, height: 14, rx: 3, fill: C.slate }, g);
      TX(g, 640, 204, "one-step, all features", { "font-size": 13, fill: C.sub });
      var base = 370, sc = 1.9;
      S("line", { x1: 100, y1: base, x2: 860, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var groups = [
        { n: "positive F", gold: 75.5, one: 49.1, cx: 210 },
        { n: "negative F", gold: 88.7, one: 59.8, cx: 480 },
        { n: "both F", gold: 19.4, one: 14.1, cx: 750 }
      ];
      var gb = [], ob = [], gt = [], ot = [], dl = [], i;
      for (i = 0; i < 3; i++) {
        var G = groups[i];
        gb.push(S("rect", { x: G.cx - 66, y: base, width: 60, height: 0, rx: 4, fill: C.teal, opacity: 0.9 }, g));
        ob.push(S("rect", { x: G.cx + 6, y: base, width: 60, height: 0, rx: 4, fill: C.slate }, g));
        gt.push(TX(g, G.cx - 36, base, G.gold.toFixed(1), { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 800, opacity: 0 }));
        ot.push(TX(g, G.cx + 36, base, G.one.toFixed(1), { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-weight": 800, opacity: 0 }));
        dl.push(TX(g, G.cx - 36, base, "+" + (G.gold - G.one).toFixed(1), { "font-size": 13, fill: C.orange, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
        TX(g, G.cx, 390, G.n, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "positive F — gold gate" },
        { x: 520, c: C.sub, label: "positive F — one-step" },
        { x: 800, c: C.orange, label: "positive F improvement" }
      ]);
      ctrs.set(["75.5", "49.1", "+26.4"]);
      return {
        update: function (t) {
          for (var k = 0; k < 3; k++) {
            var e = ease(clamp((t - k * 0.1) / 0.6, 0, 1));
            var hg = groups[k].gold * sc * e, ho = groups[k].one * sc * e;
            gb[k].setAttribute("height", hg); gb[k].setAttribute("y", base - hg);
            ob[k].setAttribute("height", ho); ob[k].setAttribute("y", base - ho);
            gt[k].setAttribute("y", base - hg - 8); gt[k].setAttribute("opacity", e > 0.15 ? 1 : 0);
            ot[k].setAttribute("y", base - ho - 8); ot[k].setAttribute("opacity", e > 0.15 ? 1 : 0);
            dl[k].setAttribute("y", base - hg - 26); dl[k].setAttribute("opacity", ease(clamp((t - 0.55 - k * 0.1) / 0.3, 0, 1)));
          }
        }
      };
    });

  /* ---------- mount ---------- */
  var DUR = 2600, HOLD = 500;
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Recognizing Contextual Polarity", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wilson, Wiebe & Hoffmann (CL 2009): a two-step classifier for phrase-level sentiment", { "font-size": 17, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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