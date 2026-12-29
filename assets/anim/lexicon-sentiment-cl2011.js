/* lexicon-sentiment-cl2011 — animated explainer for Taboada et al. 2011,
 * "Lexicon-Based Methods for Sentiment Analysis" (SO-CAL).
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/high-level-features-icml2012.js.
 * Usage: <script src="assets/anim/lexicon-sentiment-cl2011.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  /* ---------- palette (same as the other paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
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
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — five hand-built dictionaries ============ */
  step("Scene 1: no training data at all — five hand-built dictionaries put every opinion word on a −5..+5 scale.",
    "Committee-reviewed prior polarity: 0 means neutral and such words are simply skipped",
    function (g) {
      TX(g, 40, 125, "one sentence, tagged for part of speech, then looked up word by word:",
        { "font-size": 16, fill: C.sub });
      var words = ["The", "plot", "was", "really", "very", "good,", "not", "terrible."];
      var info = {
        1: ["V", "−4", C.red], 3: ["INT", "×1.15", C.blue], 4: ["INT", "×1.25", C.blue],
        5: ["ADJ", "+3", C.teal], 6: ["NEG", "shift 4", C.purple], 7: ["ADJ", "−5", C.red]
      };
      var chips = [], i, x;
      for (i = 0; i < words.length; i++) {
        x = 45 + i * 110;
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 155, width: 96, height: 46, rx: 9, fill: C.grey, stroke: C.line, "stroke-width": 1 }, cg);
        TX(cg, x + 48, 184, words[i], { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        var tagG = S("g", { opacity: 0 }, g);
        if (info[i]) {
          TX(tagG, x + 48, 228, info[i][0], { "font-size": 12, "font-weight": 700, fill: info[i][2], "text-anchor": "middle" });
          TX(tagG, x + 48, 250, info[i][1], { "font-size": 15, "font-weight": 800, fill: info[i][2], "text-anchor": "middle" });
        } else {
          TX(tagG, x + 48, 228, "—", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        }
        chips.push({ cg: cg, tagG: tagG });
      }
      TX(g, 40, 300, "plot is negative only as a verb, novel only as an adjective — the POS tag does the sense disambiguation,",
        { "font-size": 15, fill: C.sub });
      TX(g, 40, 324, "so each word list stays small enough for one committee to rank by hand.",
        { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "adjectives in the dictionary" },
        { x: 480, c: C.blue, label: "nouns + verbs + adverbs" },
        { x: 800, c: C.orange, label: "intensifiers, ranked in %" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < chips.length; i++) {
            var lp = ease(clamp((t - 0.05 - i * 0.07) * 2.4, 0, 1));
            chips[i].cg.setAttribute("opacity", lp);
            chips[i].tagG.setAttribute("opacity", clamp((lp - 0.5) * 2, 0, 1));
          }
          var cf = ease(clamp((t - 0.55) * 3, 0, 1));
          ctr.set([fmt(2252 * cf), fmt(2790 * cf), fmt(177 * cf)]);
        }
      };
    });

  /* ============ scene 2 — intensifiers multiply, recursively ============ */
  step("Scene 2: intensifiers multiply the score — recursively, nearest word first — so 'really very good' stacks both.",
    "Table 3: *slightly* −50% … *the most* +100%; stacking lets *truly fantastic* outrank *truly okay*",
    function (g) {
      TX(g, 40, 125, "177 intensifiers, each a percentage — and they compose:",
        { "font-size": 16, fill: C.sub });
      var data = [["slightly", -50], ["somewhat", -30], ["pretty", -10],
        ["really", 15], ["very", 25], ["extraordinarily", 50], ["the most", 100]];
      var axisX = 250, zeroY = 165, rows = [], i;
      S("line", { x1: axisX, y1: zeroY - 14, x2: axisX, y2: zeroY + 6 * 34 + 14, stroke: C.dim, "stroke-width": 1.5 }, g);
      for (i = 0; i < data.length; i++) {
        var y = zeroY + i * 34;
        var hot = data[i][0] === "really" || data[i][0] === "very";
        TX(g, axisX - 12, y + 5, data[i][0], {
          "font-size": 13, fill: hot ? C.ink : C.sub, "text-anchor": "end",
          "font-weight": hot ? 700 : 400
        });
        var v = data[i][1];
        var bar = S("rect", {
          x: axisX, y: y - 9, width: 0, height: 18, rx: 3,
          fill: v >= 0 ? C.teal : C.red, opacity: hot ? 1 : 0.75
        }, g);
        var vl = TX(g, axisX + 8, y + 5, (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v) + "%", {
          "font-size": 12, "font-weight": 700, fill: v >= 0 ? C.teal : C.red
        });
        rows.push({ bar: bar, vl: vl, v: v, y: y });
      }
      /* ladder: good = +3 */
      var lad = [], ladder = [
        ["good (ADJ)", "+3", C.teal],
        ["× very  (100% + 25%)", "3 × 1.25 = 3.75", C.blue],
        ["× really  (100% + 15%)", "3.75 × 1.15 = 4.31", C.orange]
      ];
      TX(g, 540, 150, "stacking, nearest first:", { "font-size": 15, fill: C.sub });
      for (i = 0; i < ladder.length; i++) {
        var lg = S("g", { opacity: 0 }, g);
        var ly = 170 + i * 62;
        S("rect", { x: 540, y: ly, width: 370, height: 50, rx: 9, fill: C.grey, stroke: C.line, "stroke-width": 1 }, lg);
        TX(lg, 558, ly + 21, ladder[i][0], { "font-size": 14, fill: C.sub });
        TX(lg, 558, ly + 41, ladder[i][1], { "font-size": 17, "font-weight": 800, fill: ladder[i][2] });
        lad.push(lg);
      }
      var res = TX(g, 725, 390, "SO(good) = 4.31", { "font-size": 24, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var lp = ease(clamp((t - 0.05 - i * 0.06) * 2.2, 0, 1));
            var w = Math.abs(rows[i].v) * 1.9 * lp;
            rows[i].bar.setAttribute("width", w);
            rows[i].vl.setAttribute("x", axisX + w + 8);
            rows[i].vl.setAttribute("opacity", lp > 0.99 ? 1 : 0);
          }
          for (var j = 0; j < lad.length; j++) {
            lad[j].setAttribute("opacity", ease(clamp((t - 0.45 - j * 0.12) * 2.4, 0, 1)));
          }
          res.setAttribute("opacity", ease(clamp((t - 0.82) * 3, 0, 1)));
        }
      };
    });
  /* ============ scene 3 — negation: shift by 4, don't flip ============ */
  step("Scene 3: negation shifts a score by 4 toward the opposite pole — sign-flipping would turn 'not terrible' into full praise.",
    "Mechanical Turk judges prefer the shift model: it explains 45.2% of their judgments, switch only 33.4%",
    function (g) {
      TX(g, 40, 122, "find a negator, search backward for its target, then move the score ±4:",
        { "font-size": 16, fill: C.sub });
      function tickX(v) { return 480 + v * 72; }
      /* number line */
      var lineG = S("g", { opacity: 0 }, g);
      S("line", { x1: 120, y1: 185, x2: 840, y2: 185, stroke: C.dim, "stroke-width": 1.5 }, lineG);
      for (var v = -5; v <= 5; v++) {
        S("line", { x1: tickX(v), y1: 180, x2: tickX(v), y2: 190, stroke: v === 0 ? C.sub : C.dim, "stroke-width": v === 0 ? 2 : 1 }, lineG);
        TX(lineG, tickX(v), 208, String(v), { "font-size": 12, fill: v === 0 ? C.sub : C.dim, "text-anchor": "middle" });
      }
      /* example rows */
      function dotRow(label, origY, orig, shiftRes, switchRes, color) {
        TX(g, 60, origY - 16, label, { "font-size": 15, "font-weight": 700, fill: C.ink });
        var od = S("circle", { cx: tickX(orig), cy: origY, r: 7, fill: color }, g);
        var shTrail = S("line", { x1: tickX(orig), y1: origY, x2: tickX(orig), y2: origY, stroke: C.orange, "stroke-width": 2, opacity: 0.8 }, g);
        var swTrail = S("line", { x1: tickX(orig), y1: origY, x2: tickX(orig), y2: origY, stroke: C.red, "stroke-width": 2, opacity: 0.8 }, g);
        var sd = S("circle", { cx: tickX(orig), cy: origY, r: 7, fill: C.orange, opacity: 0 }, g);
        var wd = S("circle", { cx: tickX(orig), cy: origY, r: 7, fill: C.red, opacity: 0 }, g);
        var sl = TX(g, 0, origY + 26, "", { "font-size": 14, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
        var wl = TX(g, 0, origY + 26, "", { "font-size": 14, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 });
        return { orig: orig, shiftRes: shiftRes, switchRes: switchRes, od: od, sd: sd, wd: wd,
          shTrail: shTrail, swTrail: swTrail, sl: sl, wl: wl };
      }
      var rows = [
        dotRow("\"not terrible\"  (terrible = −5)", 255, -5, -1, 5, C.red),
        dotRow("\"not good\"  (good = +3)", 345, 3, -1, -3, C.teal)
      ];
      TX(g, 60, 398, "orange = shift (−5 + 4 = −1, mild praise)   ·   red = switch (−5 → +5, as good as 'excellent')",
        { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          lineG.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
          var p1 = ease(clamp((t - 0.25) * 2.4, 0, 1));
          var p2 = ease(clamp((t - 0.5) * 2.4, 0, 1));
          for (var i = 0; i < rows.length; i++) {
            var r = rows[i];
            var sx = tickX(r.orig + (r.shiftRes - r.orig) * p1);
            var wx = tickX(r.orig + (r.switchRes - r.orig) * p2);
            r.sd.setAttribute("cx", sx); r.sd.setAttribute("opacity", p1 > 0 ? 1 : 0);
            r.wd.setAttribute("cx", wx); r.wd.setAttribute("opacity", p2 > 0 ? 1 : 0);
            r.shTrail.setAttribute("x2", sx);
            r.swTrail.setAttribute("x2", wx);
            function sg(n) { return (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n); }
            r.sl.setAttribute("x", sx); r.sl.textContent = sg(r.shiftRes);
            r.sl.setAttribute("opacity", p1 > 0.99 ? 1 : 0);
            r.wl.setAttribute("x", wx); r.wl.textContent = sg(r.switchRes);
            r.wl.setAttribute("opacity", p2 > 0.99 ? 1 : 0);
          }
        }
      };
    });

  /* ============ scene 4 — irrealis blocking + text-level weighting ============ */
  step("Scene 4: two more rules — hypotheticals score zero, and negatives/repetitions get reweighted before the sum.",
    "Negatives weigh 1.5×; the n-th repeat counts 1/n — four 'excellent's sum to 6.25, not 12",
    function (g) {
      TX(g, 40, 122, "irrealis blocking — hypotheticals score 0:",
        { "font-size": 16, fill: C.sub, "font-weight": 700 });
      var sent = ["This", "should", "have", "been", "a", "great", "movie."];
      var chips = [], i, x;
      for (i = 0; i < sent.length; i++) {
        x = 45 + i * 62;
        var hot = i === 1 || i === 5;
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 140, width: 56, height: 38, rx: 8,
          fill: i === 1 ? "#3a2d52" : C.grey, stroke: i === 1 ? C.purple : C.line, "stroke-width": 1 }, cg);
        TX(cg, x + 28, 164, sent[i], { "font-size": 14, fill: i === 1 ? C.purple : C.ink,
          "font-weight": hot ? 700 : 400, "text-anchor": "middle" });
        chips.push(cg);
      }
      var greatVal = TX(g, 45 + 5 * 62 + 28, 202, "+3", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var blocked = TX(g, 45, 232, "modal *should* blocks *great*: +3 → 0",
        { "font-size": 14, fill: C.purple, opacity: 0 });
      TX(g, 40, 268, "unless a determiner inside the same NP marks a real opinion:",
        { "font-size": 14, fill: C.sub, opacity: 0 }).setAttribute("class", "ex1");
      var ex1 = g.lastChild;
      TX(g, 40, 292, "*...marketing this amateurish crap ... ?* — 'this' cancels the blocking, rant survives.",
        { "font-size": 14, fill: C.sub, opacity: 0 });
      var ex2 = g.lastChild;
      /* right card: weighting */
      TX(g, 520, 122, "text-level weighting:", { "font-size": 16, fill: C.sub, "font-weight": 700 });
      var rules = [], ruleDefs = [
        ["negatives × 1.5", "terrible:  −5  →  −7.5", C.red],
        ["n-th repeat counts 1/n", "excellent ×4:  3 + 1.5 + 1 + 0.75 = 6.25", C.blue]
      ];
      for (i = 0; i < ruleDefs.length; i++) {
        var rg = S("g", { opacity: 0 }, g);
        var ry = 140 + i * 76;
        S("rect", { x: 520, y: ry, width: 395, height: 62, rx: 9, fill: C.grey, stroke: C.line, "stroke-width": 1 }, rg);
        TX(rg, 538, ry + 24, ruleDefs[i][0], { "font-size": 15, "font-weight": 700, fill: C.ink });
        TX(rg, 538, ry + 48, ruleDefs[i][1], { "font-size": 15, fill: ruleDefs[i][2] });
        rules.push(rg);
      }
      TX(g, 520, 320, "intensified words are exempt from 1/n — emphasis ≠ repetition.",
        { "font-size": 13, fill: C.dim, opacity: 0 });
      var note = g.lastChild;
      return {
        update: function (t) {
          for (var i = 0; i < chips.length; i++) {
            chips[i].setAttribute("opacity", ease(clamp((t - 0.03 - i * 0.05) * 2.6, 0, 1)));
          }
          var gp = ease(clamp((t - 0.45) * 2.5, 0, 1));
          greatVal.setAttribute("opacity", clamp(gp * 2, 0, 1));
          greatVal.textContent = gp > 0.6 ? "0" : "+3";
          greatVal.setAttribute("fill", gp > 0.6 ? C.dim : C.teal);
          blocked.setAttribute("opacity", ease(clamp((t - 0.6) * 2.5, 0, 1)));
          ex1.setAttribute("opacity", ease(clamp((t - 0.68) * 2.5, 0, 1)));
          ex2.setAttribute("opacity", ease(clamp((t - 0.74) * 2.5, 0, 1)));
          for (var j = 0; j < rules.length; j++) {
            rules[j].setAttribute("opacity", ease(clamp((t - 0.3 - j * 0.16) * 2.4, 0, 1)));
          }
          note.setAttribute("opacity", ease(clamp((t - 0.72) * 2.5, 0, 1)));
        }
      };
    });
  /* ============ scene 5 — Mechanical Turk validates the scale ============ */
  step("Scene 5: the dictionaries themselves are validated — Mechanical Turk workers (99% approval, 6 judgments per item) rank 400 adjectives.",
    "MT correspondence: how well each dictionary's rankings predict crowd judgments",
    function (g) {
      TX(g, 40, 122, "each dictionary's SO values are pitted against crowd judgments (higher = better match):",
        { "font-size": 16, fill: C.sub });
      var data = [
        ["SO-CAL (hand)", 73.7, C.teal],
        ["Subjectivity", 71.8, C.blue],
        ["SentiWordNet", 57.8, C.orange],
        ["Google PMI", 48.5, C.red]
      ];
      var baseY = 385, bars = [], i;
      S("line", { x1: 80, y1: baseY, x2: 880, y2: baseY, stroke: C.dim, "stroke-width": 1.5 }, g);
      for (i = 0; i < data.length; i++) {
        var cx = 170 + i * 210;
        var h = data[i][1] * 2.5;
        var bar = S("rect", { x: cx - 52, y: baseY, width: 104, height: 0, rx: 4, fill: data[i][2] }, g);
        var vl = TX(g, cx, baseY - h - 10, data[i][1] + "%", { "font-size": 17, "font-weight": 800, fill: data[i][2], "text-anchor": "middle", opacity: 0 });
        TX(g, cx, baseY + 24, data[i][0], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        bars.push({ bar: bar, vl: vl, h: h, cx: cx });
      }
      var ctr = makeCounters(g, [
        { x: 160, c: C.ink, label: "adjectives judged" },
        { x: 480, c: C.ink, label: "word pairs compared" },
        { x: 800, c: C.ink, label: "Turker approval rate" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var lp = ease(clamp((t - 0.05 - i * 0.09) * 1.9, 0, 1));
            bars[i].bar.setAttribute("height", bars[i].h * lp);
            bars[i].bar.setAttribute("y", baseY - bars[i].h * lp);
            bars[i].vl.setAttribute("opacity", lp > 0.99 ? 1 : 0);
          }
          var cf = ease(clamp((t - 0.4) * 2, 0, 1));
          ctr.set([String(Math.round(400 * cf)), cf >= 1 ? "1,000+" : fmt(1000 * cf), Math.round(99 * cf) + "%"]);
        }
      };
    });

  /* ============ scene 6 — headline: the feature staircase (Table 5) ============ */
  step("Scene 6: headline result — every linguistic feature added on top of the dictionary earns its keep: 66.04% → 78.74% overall, zero training.",
    "each step beats the previous one significantly (chi-square); switch-negation instead of shift tops out at 78.37%",
    function (g) {
      TX(g, 40, 118, "overall accuracy across Epinions 1+2, Movie and Camera, one feature at a time (Table 5):",
        { "font-size": 16, fill: C.sub });
      var vals = [66.04, 68.35, 71.35, 72.66, 77.32, 78.74];
      var names = ["words only", "+ negation", "+ intensifiers", "+ irrealis", "+ neg ×1.5", "+ repetition"];
      var baseY = 400, bars = [], i;
      S("line", { x1: 60, y1: baseY, x2: 920, y2: baseY, stroke: C.dim, "stroke-width": 1.5 }, g);
      for (i = 0; i < vals.length; i++) {
        var x = 80 + i * 145;
        var h = (vals[i] - 60) * 14;
        var last = i === vals.length - 1;
        var bar = S("rect", { x: x, y: baseY, width: 95, height: 0, rx: 4,
          fill: last ? C.teal : C.blue, opacity: last ? 1 : 0.85 }, g);
        var vl = TX(g, x + 47, baseY - h - 10, vals[i].toFixed(2) + "%", {
          "font-size": 16, "font-weight": 800, fill: last ? C.teal : C.ink, "text-anchor": "middle", opacity: 0
        });
        TX(g, x + 47, baseY + 22, names[i], { "font-size": 12, fill: last ? C.teal : C.sub, "text-anchor": "middle" });
        bars.push({ bar: bar, vl: vl, h: h });
      }
      var gain = TX(g, 85, 152, "+12.7 pts", { "font-size": 20, "font-weight": 800, fill: C.teal, opacity: 0 });
      var gainSub = TX(g, 85, 174, "from linguistics alone", { "font-size": 13, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var lp = ease(clamp((t - i * 0.07) * 1.9, 0, 1));
            bars[i].bar.setAttribute("height", bars[i].h * lp);
            bars[i].bar.setAttribute("y", baseY - bars[i].h * lp);
            bars[i].vl.setAttribute("opacity", lp > 0.99 ? 1 : 0);
          }
          var gp = ease(clamp((t - 0.8) * 3, 0, 1));
          gain.setAttribute("opacity", gp);
          gainSub.setAttribute("opacity", gp);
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
    TX(svg, 40, 54, "Scoring sentiment word by word — SO-CAL", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Five hand-built dictionaries on a −5..+5 scale, plus linguistics — 78.74% across four corpora, zero training.",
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