/* Hateful Symbols or Hateful People? (NAACL SRW 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/hate-speech-naaclsrw2016.js"></script>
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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }

  /* ============ scene 1 — word lists fail in both directions ============ */
  step("Two real tweets from the corpus: one promotes hate with no slur at all; one mentions Muslims while arguing against exclusion. A word list gets both wrong.",
    "Section 2: both tweets are real — token lists cannot tell pushback from prejudice",
    function (g) {
      TX(g, 60, 124, "Word lists fail in both directions", { "font-size": 16, fill: C.ink, "font-weight": 700 });

      var t1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 146, width: 400, height: 136, rx: 9, fill: "#141a21", stroke: C.red, "stroke-width": 2 }, t1);
      TX(t1, 76, 172, "hateful — and slur-free", { "font-size": 14, fill: C.red, "font-weight": 800 });
      TX(t1, 76, 200, "\"@BYRONFBERRY Good. Time to confront\"", { "font-size": 13, fill: C.ink });
      TX(t1, 76, 220, "\"the cult of hatred and murder #Islam\"", { "font-size": 13, fill: C.ink });
      TX(t1, 76, 252, "promotes hatred — zero flagged words", { "font-size": 12, fill: C.red, "font-weight": 700 });

      var t2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 146, width: 400, height: 136, rx: 9, fill: "#141a21", stroke: C.teal, "stroke-width": 2 }, t2);
      TX(t2, 536, 172, "mentions Muslims — not hateful", { "font-size": 14, fill: C.teal, "font-weight": 800 });
      TX(t2, 536, 200, "\"you are right there are issues but\"", { "font-size": 13, fill: C.ink });
      TX(t2, 536, 220, "\"banning Muslims from entering\"", { "font-size": 13, fill: C.ink });
      TX(t2, 536, 240, "\"doesn't solve anything\"", { "font-size": 13, fill: C.ink });
      TX(t2, 536, 262, "argues against exclusion — pushback", { "font-size": 12, fill: C.teal, "font-weight": 700 });

      var f1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 300, width: 400, height: 82, rx: 9, fill: "#141a21", stroke: C.orange, "stroke-width": 2 }, f1);
      TX(f1, 76, 326, "a slur list misses tweet 1 entirely,", { "font-size": 13, fill: C.sub });
      TX(f1, 76, 346, "and flags tweet 2 for saying \"Muslims\".", { "font-size": 13, fill: C.sub });
      TX(f1, 76, 370, "hate adapts: code words, asterisks, context", { "font-size": 12, fill: C.orange, "font-weight": 700 });

      var f2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 300, width: 400, height: 82, rx: 9, fill: "#141a21", stroke: C.violet, "stroke-width": 2 }, f2);
      TX(f2, 536, 326, "hate is relational: the same string can be", { "font-size": 13, fill: C.sub });
      TX(f2, 536, 346, "prejudice, pushback, or a joke.", { "font-size": 13, fill: C.sub });
      TX(f2, 536, 370, "detection must read usage, not vocabulary", { "font-size": 12, fill: C.violet, "font-weight": 700 });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.red, label: "slurs in the hateful tweet" },
        { x: 520, c: C.orange, label: "real tweets, opposite labels" },
        { x: 800, c: C.blue, label: "tweets annotated later in the paper" }
      ]);
      ctrs.set(["0", "2", "16,914"]);

      var groups = [t1, t2, f1, f2];
      return {
        update: function (t) {
          for (var i = 0; i < groups.length; i++) {
            groups[i].setAttribute("opacity", ease((t - i * 0.22) / 0.25));
          }
        }
      };
    });

  /* ============ scene 2 — bootstrapped corpus + eleven criteria ============ */
  step("Bootstrapped from slurs and #MKR users: 136,052 tweets retrieved over two months, 16,914 annotated with eleven criteria grounded in critical race theory.",
    "Sections 2-3: criteria negate McIntosh's privileges; an outside annotator re-checks (98% of changes go to 'neither')",
    function (g) {
      TX(g, 60, 124, "From slurs to a grounded corpus", { "font-size": 16, fill: C.ink, "font-weight": 700 });

      /* left: funnel */
      var seeds = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 146, width: 300, height: 32, rx: 6, fill: "#1a222c", stroke: C.orange, "stroke-width": 1.6 }, seeds);
      TX(seeds, 210, 167, "seeds: slurs + topics + #MKR users", { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });

      var ret = S("g", { opacity: 0 }, g);
      arrow(ret, 210, 180, 210, 202, C.slate);
      S("rect", { x: 60, y: 206, width: 330, height: 40, rx: 6, fill: "#16202c", stroke: C.blue, "stroke-width": 1.8 }, ret);
      TX(ret, 225, 224, "136,052 tweets retrieved", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 800 });
      TX(ret, 225, 240, "public search API, English-only", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });

      var smp = S("g", { opacity: 0 }, g);
      arrow(smp, 210, 248, 210, 270, C.slate);
      S("rect", { x: 90, y: 274, width: 240, height: 40, rx: 6, fill: "#12241f", stroke: C.teal, "stroke-width": 1.8 }, smp);
      TX(smp, 210, 292, "16,914 annotated", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      TX(smp, 210, 308, "random sample of the crawl", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });

      /* right: class bars */
      var cls = S("g", { opacity: 0 }, g);
      TX(cls, 480, 160, "annotation outcome — deliberately unbalanced", { "font-size": 13, fill: C.sub, "font-weight": 700 });
      var bars = [
        { lab: "sexist", n: "3,383 tweets · 613 users", w: 150, c: C.red, y: 176 },
        { lab: "racist", n: "1,972 tweets · 9 users", w: 92, c: C.orange, y: 216 },
        { lab: "neither", n: "11,559 tweets · 614 users", w: 330, c: C.slate, y: 256 }
      ];
      var bl = [], i;
      for (i = 0; i < bars.length; i++) {
        var b = bars[i], grp = S("g", {}, cls);
        TX(grp, 480, b.y + 14, b.lab, { "font-size": 13, fill: b.c, "font-weight": 700 });
        var rect = S("rect", { x: 560, y: b.y, width: 0, height: 20, rx: 4, fill: b.c, opacity: 0.85 }, grp);
        var val = TX(grp, 566, b.y + 34, b.n, { "font-size": 11, fill: C.dim });
        bl.push({ rect: rect, val: val, w: b.w, y: b.y });
      }

      /* criteria chips */
      var crit = S("g", { opacity: 0 }, g);
      S("rect", { x: 480, y: 306, width: 420, height: 76, rx: 9, fill: "#141a21", stroke: C.violet, "stroke-width": 2 }, crit);
      TX(crit, 496, 330, "11 criteria, grounded in critical race theory", { "font-size": 13, fill: C.violet, "font-weight": 800 });
      TX(crit, 496, 352, "slurs · attacks · silencing · straw men · #BanIslam ...", { "font-size": 12, fill: C.sub });
      TX(crit, 496, 372, "kappa = 0.84 · 85% of disagreements on sexism", { "font-size": 12, fill: C.sub });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.blue, label: "tweets retrieved over 2 months" },
        { x: 520, c: C.teal, label: "annotated with 11 criteria" },
        { x: 800, c: C.orange, label: "inter-annotator kappa" }
      ]);
      ctrs.set(["136,052", "16,914", "0.84"]);

      return {
        update: function (t) {
          seeds.setAttribute("opacity", ease(t / 0.15));
          ret.setAttribute("opacity", ease((t - 0.12) / 0.15));
          smp.setAttribute("opacity", ease((t - 0.24) / 0.15));
          cls.setAttribute("opacity", ease((t - 0.34) / 0.2));
          for (var i = 0; i < bl.length; i++) {
            var e = ease((t - 0.38 - i * 0.08) / 0.2);
            bl[i].rect.setAttribute("width", bl[i].w * e);
            bl[i].val.setAttribute("opacity", e);
          }
          crit.setAttribute("opacity", ease((t - 0.68) / 0.25));
        }
      };
    });

  /* ============ scene 3 — who writes hate speech (Table 1) ============ */
  step("Table 1: hate speech is male-dominated — men are 50.08% of identifiable users vs 2.26% women. The racist subset has 9 identifiable users: 3 men, 0 women.",
    "Section 4 + Table 1: cf. Roberts et al. 2013 — most hate-crime perpetrators against minorities were men",
    function (g) {
      TX(g, 60, 124, "Who writes hate speech? — gender of identifiable users (Table 1, 'All' column)", { "font-size": 16, fill: C.ink, "font-weight": 700 });

      var rows = [
        { lab: "Men", v: 50.08, c: C.blue, y: 168 },
        { lab: "Women", v: 2.26, c: C.red, y: 218 },
        { lab: "Unidentified", v: 47.64, c: C.slate, y: 268 }
      ];
      var bl = [], i;
      for (i = 0; i < rows.length; i++) {
        var r = rows[i], grp = S("g", {}, g);
        TX(grp, 190, r.y + 20, r.lab, { "font-size": 14, fill: C.sub, "text-anchor": "end", "font-weight": 700 });
        var rect = S("rect", { x: 200, y: r.y, width: 0, height: 28, rx: 5, fill: r.c, opacity: 0.85 }, grp);
        var val = TX(grp, 208, r.y + 20, "", { "font-size": 14, fill: C.ink, "font-weight": 800 });
        bl.push({ rect: rect, val: val, w: r.v * 5, v: r.v, x0: 200 });
      }
      var note = S("g", { opacity: 0 }, g);
      TX(note, 200, 330, "52.56% of users are identifiable", { "font-size": 13, fill: C.dim });
      TX(note, 200, 354, "gender via names + pronouns (Kantrowitz 1994)", { "font-size": 12, fill: C.dim });

      var pan = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 146, width: 380, height: 216, rx: 10, fill: "#141a21", stroke: C.orange, "stroke-width": 2 }, pan);
      TX(pan, 540, 174, "the racist subset", { "font-size": 15, fill: C.orange, "font-weight": 800 });
      TX(pan, 540, 206, "9 identifiable users", { "font-size": 20, fill: C.ink, "font-weight": 800 });
      TX(pan, 540, 232, "3 of them men — 0 women", { "font-size": 14, fill: C.red, "font-weight": 700 });
      S("line", { x1: 540, y1: 248, x2: 880, y2: 248, stroke: C.line, "stroke-width": 1 }, pan);
      TX(pan, 540, 274, "Roberts et al. 2013, hate crimes:", { "font-size": 13, fill: C.sub });
      TX(pan, 540, 296, "75% of perpetrators vs African Caribbeans", { "font-size": 13, fill: C.sub });
      TX(pan, 540, 316, "were men; 87% vs Asians", { "font-size": 13, fill: C.sub });
      TX(pan, 540, 344, "hate speech follows the same pattern", { "font-size": 12, fill: C.dim });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.blue, label: "men among identifiable users" },
        { x: 520, c: C.red, label: "women among identifiable users" },
        { x: 800, c: C.orange, label: "identified racist-tweet users — all men" }
      ]);
      ctrs.set(["50.08%", "2.26%", "3 of 9"]);

      return {
        update: function (t) {
          for (var i = 0; i < bl.length; i++) {
            var e = ease((t - i * 0.12) / 0.3);
            bl[i].rect.setAttribute("width", bl[i].w * e);
            bl[i].val.textContent = (bl[i].v * e).toFixed(2) + "%";
            bl[i].val.setAttribute("x", bl[i].x0 + bl[i].w * e + 10);
          }
          note.setAttribute("opacity", ease((t - 0.4) / 0.2));
          pan.setAttribute("opacity", ease((t - 0.55) / 0.3));
        }
      };
    });

  /* ============ scene 4 — the classes speak differently ============ */
  step("The classes have different vocabularies (Table 2), different lengths (Table 3), and character n-grams capture both (Table 5) — word lists tuned to one class miss the other.",
    "Tables 2, 3, 5: top terms per class; mean tweet length; indicative character n-grams",
    function (g) {
      TX(g, 60, 124, "The classes speak differently", { "font-size": 16, fill: C.ink, "font-weight": 700 });

      function termPanel(x, title, col, terms) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 146, width: 400, height: 130, rx: 9, fill: "#141a21", stroke: col, "stroke-width": 2 }, grp);
        TX(grp, x + 16, 172, title, { "font-size": 14, fill: col, "font-weight": 800 });
        for (var i = 0; i < terms.length; i++) {
          var cxp = x + 16 + (i % 2) * 195, cyp = 198 + Math.floor(i / 2) * 24;
          TX(grp, cxp, cyp, terms[i][0], { "font-size": 13, fill: C.ink, "font-weight": 700 });
          TX(grp, cxp + 110, cyp, terms[i][1], { "font-size": 12, fill: C.dim });
        }
        return grp;
      }
      var pSex = termPanel(60, "SEXISM — top terms (Table 2)", C.red, [
        ["not", "1.83%"], ["sexist", "1.68%"], ["#mkr", "1.57%"],
        ["women", "0.83%"], ["kat", "0.57%"], ["girls", "0.48%"]
      ]);
      var pRac = termPanel(520, "RACISM — top terms (Table 2)", C.blue, [
        ["islam", "1.44%"], ["muslims", "1.01%"], ["muslim", "0.65%"],
        ["mohammed", "0.52%"], ["isis", "0.38%"], ["jews", "0.37%"]
      ]);

      /* length bars */
      var lenG = S("g", { opacity: 0 }, g);
      TX(lenG, 60, 316, "hateful tweets run longer — they argue", { "font-size": 12, fill: C.dim });
      TX(lenG, 60, 336, "mean length, chars, spaces removed (Table 3)", { "font-size": 13, fill: C.sub, "font-weight": 700 });
      var lens = [
        { lab: "racism", v: 60.47, c: C.orange, y: 344 },
        { lab: "sexism", v: 52.93, c: C.red, y: 362 },
        { lab: "none", v: 47.95, c: C.slate, y: 380 }
      ];
      var lb = [];
      for (var i = 0; i < lens.length; i++) {
        var L = lens[i];
        TX(lenG, 150, L.y + 14, L.lab, { "font-size": 12, fill: C.sub, "text-anchor": "end" });
        var rect = S("rect", { x: 160, y: L.y, width: 0, height: 17, rx: 4, fill: L.c, opacity: 0.85 }, lenG);
        var val = TX(lenG, 166, L.y + 13, "", { "font-size": 12, fill: C.ink, "font-weight": 700 });
        lb.push({ rect: rect, val: val, w: L.v * 3.4, v: L.v });
      }
      /* char n-grams */
      var ng = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 310, width: 400, height: 88, rx: 9, fill: "#141a21", stroke: C.violet, "stroke-width": 2 }, ng);
      TX(ng, 536, 332, "character n-grams per class (Table 5)", { "font-size": 13, fill: C.violet, "font-weight": 800 });
      TX(ng, 536, 354, "sexism:  xist · sexi · bitc · fem", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(ng, 536, 374, "racism:  slam · isl · musl · usli", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(ng, 536, 392, "less sparse than words; survive misspellings", { "font-size": 11, fill: C.dim });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "char n-gram F1, model selection" },
        { x: 520, c: C.slate, label: "word n-gram F1, same features" },
        { x: 800, c: C.orange, label: "of users disclose location" }
      ]);
      ctrs.set(["69.86", "60.42", "2%"]);

      return {
        update: function (t) {
          pSex.setAttribute("opacity", ease(t / 0.2));
          pRac.setAttribute("opacity", ease((t - 0.12) / 0.2));
          lenG.setAttribute("opacity", ease((t - 0.3) / 0.2));
          for (var i = 0; i < lb.length; i++) {
            var e = ease((t - 0.34 - i * 0.07) / 0.2);
            lb[i].rect.setAttribute("width", lb[i].w * e);
            lb[i].val.textContent = (lb[i].v * e).toFixed(2);
            lb[i].val.setAttribute("x", 160 + lb[i].w * e + 6);
          }
          ng.setAttribute("opacity", ease((t - 0.55) / 0.25));
        }
      };
    });

  /* ============ scene 5 — headline: Table 4 ============ */
  step("Table 4 headline: character bi- to four-grams plus gender reach F1 73.93 — word n-grams collapse to 64.58, and 10,000 bootstrap resamples confirm the gains are real.",
    "Section 6 + Table 4: gender+location is the only significant demographic gain (p = 0.0355)",
    function (g) {
      TX(g, 60, 124, "Which features win? — F1 by feature set (Table 4)", { "font-size": 16, fill: C.ink, "font-weight": 700 });

      var base = 360, cols = [
        { lab: "char 1-4g", v: 73.89, c: C.blue },
        { lab: "+ gender", v: 73.93, c: C.teal },
        { lab: "+ gender + loc", v: 73.62, c: C.violet },
        { lab: "word n-grams", v: 64.58, c: C.slate },
        { lab: "prior SVM '12", v: 63, c: "#232c37" }
      ];
      var bars = [], i;
      for (i = 0; i < cols.length; i++) {
        var cx = 100 + i * 110, h = (cols[i].v - 55) * 9;
        var rect = S("rect", {
          x: cx - 32, y: base, width: 64, height: 0, rx: 4,
          fill: cols[i].c, opacity: cols[i].c === "#232c37" ? 1 : 0.88,
          stroke: cols[i].c === "#232c37" ? C.dim : "none", "stroke-width": 1.5
        }, g);
        var val = TX(g, cx, base - 10, "", {
          "font-size": 15, "font-weight": 800, "text-anchor": "middle",
          fill: cols[i].c === "#232c37" ? C.sub : cols[i].c
        });
        TX(g, cx, 384, cols[i].lab, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        bars.push({ rect: rect, val: val, h: h, base: base, v: cols[i].v, cx: cx, best: i === 1 });
      }
      var chip = S("g", { opacity: 0 }, g);
      S("rect", { x: 175, y: 142, width: 90, height: 26, rx: 13, fill: "#12241f", stroke: C.teal, "stroke-width": 1.8 }, chip);
      TX(chip, 220, 160, "BEST", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });

      var pan = S("g", { opacity: 0 }, g);
      S("rect", { x: 640, y: 146, width: 270, height: 216, rx: 10, fill: "#141a21", stroke: C.orange, "stroke-width": 2 }, pan);
      TX(pan, 656, 174, "bootstrap significance", { "font-size": 14, fill: C.orange, "font-weight": 800 });
      TX(pan, 656, 200, "10,000 resamples, retrain all sets", { "font-size": 12, fill: C.sub });
      TX(pan, 656, 220, "p = winner-change rate", { "font-size": 12, fill: C.sub });
      TX(pan, 656, 240, "significant below p = 0.05", { "font-size": 12, fill: C.sub });
      S("line", { x1: 656, y1: 254, x2: 894, y2: 254, stroke: C.line, "stroke-width": 1 }, pan);
      TX(pan, 656, 278, "gender + location:", { "font-size": 12, fill: C.sub });
      TX(pan, 656, 298, "p = 0.0355 — significant", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      TX(pan, 656, 322, "gender alone: not significant", { "font-size": 12, fill: C.dim });
      TX(pan, 656, 346, "best set: char 2-4g + gender", { "font-size": 12, fill: C.dim });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "best F1 — char n-grams + gender" },
        { x: 520, c: C.orange, label: "bootstrap resamples" },
        { x: 800, c: C.red, label: "word n-grams F1" }
      ]);
      ctrs.set(["73.93", "10,000", "64.58"]);

      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease((t - i * 0.11) / 0.2);
            bars[i].rect.setAttribute("height", bars[i].h * e);
            bars[i].rect.setAttribute("y", bars[i].base - bars[i].h * e);
            bars[i].val.textContent = (bars[i].v * e).toFixed(2);
            bars[i].val.setAttribute("y", bars[i].base - bars[i].h * e - 10);
          }
          chip.setAttribute("opacity", ease((t - 0.72) / 0.2));
          pan.setAttribute("opacity", ease((t - 0.45) / 0.25));
        }
      };
    });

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
    TX(svg, 40, 54, "Hateful Symbols or Hateful People?", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Waseem & Hovy (NAACL SRW 2016): character n-grams, author gender, and 10,000 bootstrap resamples", { "font-size": 17, fill: C.sub });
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