/* McDonald et al. 2013 — Universal Dependency Annotation for Multilingual Parsing (ACL 2013).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/universal-dep-acl2013.js"></script>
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
  function seg(t, a, b) { return ease((t - a) / (b - a)); }

  /* ---------- palette (dark card, same family as the rest of the site) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8"
  };

  function box(parent, x, y, w, h, fill, stroke, rx) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: rx == null ? 6 : rx,
      fill: fill, stroke: stroke, "stroke-width": 1.5
    }, parent);
  }
  function arrowLine(parent, x1, y1, x2, y2, color, wdt) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": wdt || 2 }, parent);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    return ln;
  }
  function reveal(ln, e) {
    var len = ln.__len || (ln.__len = ln.getTotalLength());
    ln.setAttribute("stroke-dasharray", len);
    ln.setAttribute("stroke-dashoffset", len * (1 - clamp(e, 0, 1)));
  }
  /* heat color for the transfer matrix: dark slate -> teal by value */
  function heat(v) {
    var e = clamp((v - 25) / 60, 0, 1);
    var r = Math.round(35 + (45 - 35) * e), g = Math.round(44 + (212 - 44) * e), b = Math.round(55 + (167 - 55) * e);
    return "rgb(" + r + "," + g + "," + b + ")";
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — six treebanks, six label sets ============ */
  step("In 2012 every treebank carried its own, grammar-specific label set: annotators could even add new " +
       "labels for their language. The same syntactic relation got different names in different projects, " +
       "so a parser trained in one language and tested in another could only be scored unlabeled - " +
       "previous studies could not even report LAS - and apparent cross-lingual gaps mixed real distance " +
       "with annotation mismatch.",
    "six treebanks · six label sets · LAS unreportable · cross-lingual gaps untrustworthy",
    function (g) {
      TX(g, 60, 132, "Before: every language ships its own label set", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var langs = [["DE", "German"], ["EN", "English"], ["SV", "Swedish"], ["ES", "Spanish"], ["FR", "French"], ["KO", "Korean"]];
      var cols = [C.teal, C.blue, C.orange, C.purple, C.gold, C.red];
      var chips = [], i;
      for (i = 0; i < 6; i++) {
        var x = 60 + i * 147;
        chips.push(box(g, x, 160, 132, 96, "#151b23", cols[i]));
        TX(g, x + 66, 192, langs[i][0], { "font-size": 22, "font-weight": 800, fill: cols[i], "text-anchor": "middle" });
        TX(g, x + 66, 214, langs[i][1], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(g, x + 66, 238, "own labels", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      var brk = [];
      for (i = 0; i < 5; i++) {
        var bx = 60 + i * 147 + 132;
        brk.push(arrowLine(g, bx + 4, 208, bx + 11, 208, C.red, 2));
        brk.push(arrowLine(g, bx + 11, 208, bx + 18, 208, C.red, 2));
        TX(g, bx + 11.5, 196, "×", { "font-size": 14, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 });
      }
      var ban = box(g, 60, 300, 840, 64, "#2a1c22", C.red);
      var bt = TX(g, 480, 326, "same relation, different names", { "font-size": 16, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      var bt2 = TX(g, 480, 350, "→ only UAS comparable; LAS impossible; gaps conflate distance with annotation", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var ex = TX(g, 60, 410, "e.g. in McDonald et al. (2011) the worst source for parsing Swedish was Danish —", { "font-size": 14, fill: C.sub, opacity: 0 });
      var ex2 = TX(g, 60, 432, "traced to annotation divergence, not linguistic distance", { "font-size": 14, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (i = 0; i < 6; i++) chips[i].setAttribute("opacity", seg(t, 0.04 + i * 0.07, 0.14 + i * 0.07));
          for (i = 0; i < 5; i++) {
            brk[i * 2].setAttribute("opacity", seg(t, 0.3 + i * 0.05, 0.38 + i * 0.05));
            brk[i * 2 + 1].setAttribute("opacity", seg(t, 0.32 + i * 0.05, 0.4 + i * 0.05));
          }
          var eb = seg(t, 0.55, 0.7);
          ban.setAttribute("opacity", eb); bt.setAttribute("opacity", eb); bt2.setAttribute("opacity", eb);
          var e2 = seg(t, 0.78, 0.92);
          ex.setAttribute("opacity", e2); ex2.setAttribute("opacity", e2);
        }
      };
    });

  /* ============ scene 2 — one base scheme, seen on a French sentence ============ */
  step("The fix is a scheme nobody has to invent: the Stanford typed dependencies plus the 12 universal " +
       "POS tags of Petrov et al. (2012), with three conventions - punctuation included, every tree spans " +
       "all tokens, and a copula heads its clause. The French sentence below is annotated entirely in the " +
       "harmonized label set: réside is the root, taking NSUBJ to its subject and ADPMOD to each " +
       "adpositional phrase; each adposition heads its own object (ADPOBJ).",
    "base scheme · Stanford typed dependencies + 12 universal POS tags",
    function (g) {
      box(g, 60, 116, 840, 58, "#182636", C.blue);
      TX(g, 480, 140, "base scheme: Stanford typed dependencies + 12 universal POS (Petrov et al. 2012)", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 480, 162, "punctuation included · tree spans all tokens · copula is head", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var toks = [["Alexandre", "NOUN", 100], ["réside", "VERB", 215], ["avec", "ADP", 330],
                  ["sa", "DET", 415], ["famille", "NOUN", 500], ["à", "ADP", 590],
                  ["Tinqueux", "NOUN", 690], [".", "P", 780]];
      var tEls = [], i;
      for (i = 0; i < toks.length; i++) {
        tEls.push(TX(g, toks[i][2], 400, toks[i][0], { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        tEls.push(TX(g, toks[i][2], 424, toks[i][1], { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      var arcs = [
        ["NSUBJ", 100, 215, 352], ["POSS", 415, 500, 356], ["ADPOBJ", 330, 500, 320],
        ["ADPOBJ", 590, 690, 320], ["ADPMOD", 215, 330, 262], ["ADPMOD", 215, 590, 205], ["P", 215, 780, 132, 256]
      ];
      var aEls = [], lEls = [];
      for (i = 0; i < arcs.length; i++) {
        var a = arcs[i], mid = (a[1] + a[2]) / 2;
        var p = S("path", {
          d: "M " + a[1] + " 386 Q " + mid + " " + a[3] + " " + a[2] + " 386",
          fill: "none", stroke: C.teal, "stroke-width": 1.8, opacity: 0
        }, g);
        p.__len = p.getTotalLength();
        aEls.push(p);
        lEls.push(TX(g, mid, a.length > 4 ? a[4] : a[3] + 14, a[0], { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      }
      lEls[1].setAttribute("stroke", C.bg);
      lEls[1].setAttribute("stroke-width", 3.5);
      lEls[1].setAttribute("paint-order", "stroke");
      var note = TX(g, 60, 466, "the adposition heads its own object — the shape the conclusion flags against “content words take function words as dependents”", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (i = 0; i < 16; i++) tEls[i].setAttribute("opacity", seg(t, 0.05 + i * 0.02, 0.12 + i * 0.02));
          for (i = 0; i < 7; i++) {
            var e = seg(t, 0.35 + i * 0.07, 0.45 + i * 0.07);
            aEls[i].setAttribute("opacity", e > 0 ? 1 : 0);
            reveal(aEls[i], e);
            lEls[i].setAttribute("opacity", seg(t, 0.42 + i * 0.07, 0.5 + i * 0.07));
          }
          note.setAttribute("opacity", seg(t, 0.88, 1));
        }
      };
    });

  /* ============ scene 3 — two production lines ============ */
  step("Two production lines feed the collection. Automatic conversion for the languages with big existing " +
       "treebanks: the WSJ section of the PTB through the Stanford parser (v1.6.8), and Talbanken through " +
       "deterministic rules - Swedish needs structural rewriting, not just renaming. Manual annotation for " +
       "the rest: sentences pre-parsed by a cross-lingual tagger and parser into TrEd, a double-blind " +
       "sample arbitrated to consensus, then single annotation with full review and a semi-automatic " +
       "consistency check.",
    "EN + SV converted · DE FR ES KO hand-annotated · every tree ends in the same scheme",
    function (g) {
      TX(g, 60, 128, "automatic conversion", { "font-size": 17, "font-weight": 800, fill: C.teal });
      var rows = [
        ["EN", "PTB WSJ", "Stanford parser v1.6.8", "43,948 sent · 1,046,829 tok"],
        ["SV", "Talbanken", "deterministic rules", "6,159 sent · 96,319 tok"]
      ];
      var lE = [], i;
      for (i = 0; i < 2; i++) {
        var y = 146 + i * 74;
        lE.push(box(g, 60, y, 110, 52, "#14231d", C.teal));
        TX(g, 115, y + 32, rows[i][0], { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
        lE.push(box(g, 190, y, 150, 52, "#1a2430", C.line));
        TX(g, 265, y + 32, rows[i][1], { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        lE.push(arrowLine(g, 172, y + 26, 188, y + 26, C.slate));
        lE.push(box(g, 300, y, 160, 52, "#1a2430", C.line));
        TX(g, 380, y + 32, rows[i][2], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        lE.push(arrowLine(g, 285, y + 26, 298, y + 26, C.slate));
        lE.push(TX(g, 60, y + 70, rows[i][3], { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 }));
      }
      TX(g, 500, 128, "manual annotation — DE · FR · ES · KO", { "font-size": 17, "font-weight": 800, fill: C.orange });
      var flow = ["pre-parse: tagger + parser → TrEd", "double-blind sample → consensus", "single annotation + full review", "semi-automatic consistency check"];
      var fE = [], fA = [];
      for (i = 0; i < 4; i++) {
        var fy = 146 + i * 56;
        fE.push(box(g, 500, fy, 400, 42, "#2a1c22", C.orange));
        fE.push(TX(g, 700, fy + 27, flow[i], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        if (i < 3) fA.push(arrowLine(g, 700, fy + 42, 700, fy + 54, C.slate));
      }
      var cnt = TX(g, 60, 320, "sizes after production (sentences / tokens):", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var cnt2 = TX(g, 60, 344, "DE 4,000 / 59,014   ·   ES 4,015 / 112,718", { "font-size": 14, fill: C.sub });
      var cnt2b = TX(g, 60, 366, "FR 3,978 / 90,000   ·   KO 6,194 / 71,840", { "font-size": 14, fill: C.sub });
      var cnt3 = TX(g, 60, 390, "Korean: coarser tokenization → 50% more sentences than Spanish, ~40,000 fewer tokens", { "font-size": 13, fill: C.dim });
      var ban = box(g, 60, 408, 840, 44, "#182636", C.blue);
      var bt = TX(g, 480, 436, "conversion is cheap where a big treebank exists; annotation is where it does not", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (i = 0; i < lE.length; i++) lE[i].setAttribute("opacity", seg(t, 0.05 + i * 0.03, 0.13 + i * 0.03));
          for (i = 0; i < 4; i++) {
            fE[i * 2].setAttribute("opacity", seg(t, 0.2 + i * 0.08, 0.3 + i * 0.08));
            fE[i * 2 + 1].setAttribute("opacity", seg(t, 0.24 + i * 0.08, 0.34 + i * 0.08));
            if (i < 3) fA[i].setAttribute("opacity", seg(t, 0.24 + i * 0.08, 0.34 + i * 0.08));
          }
          var e = seg(t, 0.62, 0.78);
          cnt.setAttribute("opacity", e); cnt2.setAttribute("opacity", e); cnt2b.setAttribute("opacity", e); cnt3.setAttribute("opacity", e);
          var eb = seg(t, 0.84, 0.96);
          ban.setAttribute("opacity", eb); bt.setAttribute("opacity", eb);
        }
      };
    });
  /* ============ scene 4 — harmonization: merge, rename, keep it fine ============ */
  step("Harmonization then merges and renames what the base scheme cannot express. The German and Korean " +
       "compound labels aa and vv join Stanford's nn into compmod; prep becomes adpmod so postpositions " +
       "fit too (with pobj to adpobj, pcomp to adpcomp); complm merges into mark, purpcl into advcl. " +
       "The inventory lands at 40 dependency labels against 12 POS tags - deliberately richer: a fine " +
       "label can always be mapped down to a coarser scheme, the reverse would lose information forever.",
    "harmonization · merges + renames · 40 labels over 12 POS tags",
    function (g) {
      TX(g, 60, 128, "merge & rename", { "font-size": 17, "font-weight": 800, fill: C.teal });
      var merges = [
        ["nn (Stanford) + aa (DE) + vv (KO)", "compmod"],
        ["prep", "adpmod"], ["pobj", "adpobj"], ["pcomp", "adpcomp"],
        ["complm", "mark"], ["purpcl", "advcl"], ["number", "num"]
      ];
      var mE = [], i;
      for (i = 0; i < merges.length; i++) {
        var y = 148 + i * 36;
        mE.push(TX(g, 60, y + 16, merges[i][0], { "font-size": 14, fill: C.sub, opacity: 0 }));
        mE.push(arrowLine(g, 300, y + 11, 340, y + 11, C.teal));
        mE.push(box(g, 344, y - 4, 110, 30, "#14231d", C.teal));
        mE.push(TX(g, 399, y + 16, merges[i][1], { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      }
      TX(g, 500, 128, "why 40, not 12?", { "font-size": 17, "font-weight": 800, fill: C.gold });
      var b1 = box(g, 500, 148, 180, 96, "#241a30", C.purple);
      TX(g, 590, 196, "40", { "font-size": 34, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(g, 590, 226, "dependency labels", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var b2 = box(g, 700, 148, 180, 96, "#182636", C.blue);
      TX(g, 790, 196, "12", { "font-size": 34, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      TX(g, 790, 226, "universal POS tags", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var n1 = TX(g, 500, 284, "fine → coarse: always possible", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      var n2 = TX(g, 500, 310, "coarse → fine: never - the distinction is gone", { "font-size": 15, "font-weight": 700, fill: C.red, opacity: 0 });
      var n3 = TX(g, 500, 344, "manual annotation kept distinctions (relative vs sentential", { "font-size": 13, fill: C.sub, opacity: 0 });
      var n4 = TX(g, 500, 364, "complements) that a coarse scheme would have discarded", { "font-size": 13, fill: C.sub, opacity: 0 });
      var ban = box(g, 60, 408, 840, 44, "#14231d", C.teal);
      var bt = TX(g, 480, 436, "one 40-label inventory → six treebanks become one comparable dataset", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (i = 0; i < merges.length; i++) {
            var e = seg(t, 0.06 + i * 0.07, 0.16 + i * 0.07);
            mE[i * 4].setAttribute("opacity", e);
            mE[i * 4 + 1].setAttribute("opacity", e);
            mE[i * 4 + 2].setAttribute("opacity", e);
            mE[i * 4 + 3].setAttribute("opacity", e);
          }
          n1.setAttribute("opacity", seg(t, 0.5, 0.62));
          n2.setAttribute("opacity", seg(t, 0.6, 0.72));
          n3.setAttribute("opacity", seg(t, 0.72, 0.84));
          n4.setAttribute("opacity", seg(t, 0.76, 0.88));
          var eb = seg(t, 0.88, 1);
          ban.setAttribute("opacity", eb); bt.setAttribute("opacity", eb);
        }
      };
    });

  /* ============ scene 5 — the transfer matrix ============ */
  step("Validation: a delexicalized perceptron shift-reduce parser (beam 8; Zhang and Nivre 2011 features " +
       "minus lexical identity) trains on one treebank and tests on the next. Family structure dominates: " +
       "German to English reaches 74.86 UAS, Swedish is the best source for both German and English, the " +
       "Romance pair is mutual and strong - and Korean is an outlier in every direction. Because labels " +
       "are harmonized, every one of these 36 cells is comparable.",
    "train on row language → test on column language · UAS · Table 3",
    function (g) {
      TX(g, 60, 128, "UAS: train (row) → test (column)", { "font-size": 17, "font-weight": 800, fill: C.ink });
      var M = [
        [74.86, 55.05, 65.89, 60.65, 62.18, 40.59],
        [58.50, 83.33, 70.56, 68.07, 70.14, 42.37],
        [61.25, 61.20, 80.01, 67.50, 67.69, 36.95],
        [55.39, 58.56, 66.84, 78.46, 75.12, 30.25],
        [55.05, 59.02, 65.05, 72.30, 81.44, 35.79],
        [33.04, 32.20, 27.62, 26.91, 29.35, 71.22]
      ];
      var names = ["DE", "EN", "SV", "ES", "FR", "KO"];
      var x0 = 250, y0 = 146, cs = 48, i, j;
      for (j = 0; j < 6; j++) TX(g, x0 + j * cs + cs / 2, y0 - 10, names[j], { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      var cells = [], vals = [];
      for (i = 0; i < 6; i++) {
        TX(g, x0 - 12, y0 + i * cs + cs / 2 + 5, names[i], { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "end" });
        for (j = 0; j < 6; j++) {
          var diag = i === j;
          cells.push(box(g, x0 + j * cs, y0 + i * cs, cs - 3, cs - 3, heat(M[i][j]), diag ? C.gold : C.line, 2));
          vals.push(TX(g, x0 + j * cs + (cs - 3) / 2, y0 + i * cs + cs / 2 + 4, M[i][j].toFixed(2),
            { "font-size": 11, "font-weight": 700, fill: M[i][j] > 55 ? "#04231c" : C.sub, "text-anchor": "middle", opacity: 0 }));
        }
      }
      var co = [
        ["DE→EN 74.86 — best transfer in the matrix", C.teal],
        ["SV best source for DE (61.25) and EN (61.20)", C.blue],
        ["ES↔FR mutual, near supervised: 75.12 / 72.30", C.purple],
        ["KO outlier (UAS): ≤ 42.37 as target, ≤ 33.04 as source", C.red]
      ];
      var cE = [];
      for (i = 0; i < 4; i++) {
        cE.push(TX(g, 610, 170 + i * 34, co[i][0], { "font-size": 13, "font-weight": 700, fill: co[i][1], opacity: 0 }));
      }
      var lg = TX(g, 610, 340, "diagonal (gold border) = in-language:", { "font-size": 13, fill: C.dim, opacity: 0 });
      var lg2 = TX(g, 610, 362, "EN 83.33 · FR 81.44 · SV 80.01 · ES 78.46", { "font-size": 13, fill: C.sub, opacity: 0 });
      var lg3 = TX(g, 610, 384, "DE 74.86 · KO 71.22", { "font-size": 13, fill: C.sub, opacity: 0 });
      var ban = box(g, 60, 444, 840, 40, "#182636", C.blue);
      var bt = TX(g, 480, 470, "36 comparable cells — LAS reportable for the first time", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (i = 0; i < 36; i++) {
            var r = Math.floor(i / 6), c = i % 6;
            var e = seg(t, 0.05 + (r + c) * 0.035, 0.15 + (r + c) * 0.035);
            cells[i].setAttribute("opacity", e);
            vals[i].setAttribute("opacity", e > 0.9 ? 1 : 0);
          }
          for (i = 0; i < 4; i++) cE[i].setAttribute("opacity", seg(t, 0.5 + i * 0.08, 0.6 + i * 0.08));
          lg.setAttribute("opacity", seg(t, 0.82, 0.9)); lg2.setAttribute("opacity", seg(t, 0.84, 0.92)); lg3.setAttribute("opacity", seg(t, 0.86, 0.94));
          var eb = seg(t, 0.88, 1);
          ban.setAttribute("opacity", eb); bt.setAttribute("opacity", eb);
        }
      };
    });

  /* ============ scene 6 — HEADLINE: the gap was annotation, not distance ============ */
  step("Headline: with the scheme harmonized, cross-lingual UAS lands at 55-75% where McDonald et al. " +
       "(2011) measured 38-68%. Swedish gives an exact comparison - the same test set scores 58.3% under the " +
       "old evaluation and 70.6% here. The paper reads this as evidence that most earlier " +
       "cross-lingual studies underestimated accuracy.",
    "identical Swedish test set · 58.3% → 70.6% · UAS 38-68% → 55-75%",
    function (g) {
      TX(g, 60, 132, "Cross-lingual UAS, old scheme vs harmonized", { "font-size": 18, "font-weight": 800, fill: C.ink });
      var x0 = 330, wmax = 540, i;
      var wOf = function (v) { return v / 100 * wmax; };
      var rows = [
        ["McDonald et al. 2011 — range", 38, 68, C.slate],
        ["This paper — range", 55, 75, C.teal],
        ["Swedish 2011 (same test set)", 58.3, 0, C.dim],
        ["Swedish here (same test set)", 70.6, 0, C.gold]
      ];
      var bars = [], vals = [], labs = [];
      for (i = 0; i < 4; i++) {
        var y = 160 + i * 52;
        labs.push(TX(g, 60, y + 20, rows[i][0], { "font-size": 14, fill: C.sub, opacity: 0 }));
        bars.push(box(g, x0, y, 2, 28, "#1a2430", rows[i][3]));
        vals.push(TX(g, 0, y + 21, "", { "font-size": 15, "font-weight": 800, fill: rows[i][3], opacity: 0 }));
      }
      var tick = [];
      for (i = 0; i <= 4; i++) {
        var tx2 = x0 + i * 25 / 100 * wmax;
        tick.push(S("line", { x1: tx2, y1: 152, x2: tx2, y2: 368, stroke: C.line, "stroke-width": 1 }, g));
        tick.push(TX(g, tx2, 388, (i * 25) + "", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      }
      var ban = box(g, 60, 412, 840, 62, "#14231d", C.teal);
      var bt = TX(g, 480, 438, "the gap was annotation, not distance", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var bt2 = TX(g, 480, 462, "one harmonized scheme → the first reliable cross-lingual parsing evaluation (UAS + LAS)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (i = 0; i < 4; i++) {
            var e = seg(t, 0.08 + i * 0.14, 0.22 + i * 0.14);
            labs[i].setAttribute("opacity", e);
            var r = rows[i], w;
            if (r[2] > 0) {
              w = (wOf(r[2]) - wOf(r[1])) * e;
              bars[i].setAttribute("x", x0 + wOf(r[1]) * e);
            } else {
              w = wOf(r[1]) * e;
            }
            bars[i].setAttribute("width", Math.max(2, w));
            vals[i].setAttribute("opacity", e > 0.9 ? 1 : 0);
            vals[i].setAttribute("x", x0 + wOf(r[2] > 0 ? r[2] : r[1]) + 10);
            vals[i].textContent = r[2] > 0 ? r[1] + "–" + r[2] + "%" : r[1].toFixed(1) + "%";
          }
          var eb = seg(t, 0.78, 0.94);
          ban.setAttribute("opacity", eb); bt.setAttribute("opacity", eb); bt2.setAttribute("opacity", eb);
        }
      };
    });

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
    TX(svg, 40, 54, "McDonald et al. 2013: one scheme, six treebanks, parsing unblocked", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Harmonized dependency annotation (40 labels / 12 universal POS) turns six treebanks into one cross-lingual evaluation.",
      { "font-size": 15, fill: C.sub });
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