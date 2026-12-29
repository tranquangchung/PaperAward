/* ppdb-naacl2013 — animated explainer for
 * "PPDB: The Paraphrase Database" (Ganitkevitch, Van Durme, Callison-Burch).
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ppdb-naacl2013.js"></script>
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
  function fade(node, t0, t1, t) { node.setAttribute("opacity", ease(clamp((t - t0) / (t1 - t0), 0, 1))); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- scene 1 — a mountain of bitext ---------- */
  step("Start with parallel text: the same news stories already translated by humans, in 22 languages.",
    "PPDB · Ganitkevitch, Van Durme & Callison-Burch · NAACL-HLT 2013 · paraphrase.org",
    function (g) {
      TX(g, 60, 130, "BITEXT — HUMAN TRANSLATIONS OF THE SAME NEWS", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var en = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 146, width: 840, height: 46, rx: 8, fill: "#171c23", stroke: C.blue }, en);
      TX(en, 84, 176, "English   “He was thrown into jail.”", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var de = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 202, width: 840, height: 46, rx: 8, fill: "#171c23", stroke: C.teal }, de);
      TX(de, 84, 232, "German     “Er wurde festgenommen.”", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var es = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 258, width: 840, height: 46, rx: 8, fill: "#171c23", stroke: C.orange }, es);
      TX(es, 84, 288, "Spanish   “Él fue metido en la cárcel.”", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var stats = S("g", { opacity: 0 }, g);
      var boxes = [
        ["106M+", "sentence pairs"], ["22", "languages"], ["2B+", "English words"], ["375M", "phrases in signature corpora"]
      ];
      var xs = [60, 280, 470, 660];
      for (var i = 0; i < 4; i++) {
        var bx = S("g", { opacity: 0 }, stats);
        S("rect", { x: xs[i], y: 344, width: i === 3 ? 260 : 200, height: 86, rx: 10, fill: "#1a222c", stroke: C.grey }, bx);
        TX(bx, xs[i] + 20, 380, boxes[i][0], { "font-size": 26, "font-weight": 800, fill: C.teal });
        if (i === 3) {
          TX(bx, xs[i] + 20, 404, "200M n-grams +", { "font-size": 13, fill: C.sub });
          TX(bx, xs[i] + 20, 420, "175M newswire sentences", { "font-size": 13, fill: C.sub });
        } else {
          TX(bx, xs[i] + 20, 406, boxes[i][1], { "font-size": 14, fill: C.sub });
        }
      }
      return { update: function (t) { fade(en, 0.05, 0.3, t); fade(de, 0.25, 0.5, t); fade(es, 0.45, 0.7, t); fade(stats, 0.7, 0.95, t); } };
    });

  /* ---------- scene 2 — pivot rules from one pair ---------- */
  step("From each language pair, extract a parse-aligned rule: a phrase in one language tied to a phrase in the other.",
    "Step 2 · rule extraction — a phrase pair plus its alignment features",
    function (g) {
      TX(g, 60, 130, "ONE LANGUAGE PAIR → ONE RULE", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var a = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 150, width: 380, height: 52, rx: 8, fill: "#171c23", stroke: C.blue }, a);
      TX(a, 84, 183, "“thrown into jail”", { "font-size": 19, "font-weight": 700, fill: C.ink });
      var b = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 150, width: 380, height: 52, rx: 8, fill: "#171c23", stroke: C.teal }, b);
      TX(b, 544, 183, "“festgenommen”", { "font-size": 19, "font-weight": 700, fill: C.ink });
      var link = S("g", { opacity: 0 }, g);
      S("line", { x1: 446, y1: 176, x2: 512, y2: 176, stroke: C.orange, "stroke-width": 2, "marker-end": "url(#arr)", "marker-start": "url(#arr)" }, link);
      TX(link, 448, 158, "aligned", { "font-size": 13, fill: C.orange });
      var rule = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 234, width: 840, height: 74, rx: 10, fill: "#12241f", stroke: C.teal }, rule);
      TX(rule, 84, 264, "rule r  =  ⟨  “thrown into jail”  ↔  “festgenommen”  |  features φ  ⟩", { "font-size": 18, "font-weight": 700, fill: C.teal });
      TX(rule, 84, 292, "features: exact words, POS tags, dependency labels, punctuation", { "font-size": 14, fill: C.sub });
      var cost = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 336, width: 840, height: 96, rx: 10, fill: "#1a222c", stroke: C.grey }, cost);
      TX(cost, 84, 370, "cost(r) = − Σᵢ λᵢ log φᵢ(r)", { "font-size": 24, "font-weight": 800, fill: C.ink });
      TX(cost, 84, 400, "log-linear rule scoring (Eq. 1) — trained on gold parse trees; lower cost = better rule.", { "font-size": 15, fill: C.sub });
      return { update: function (t) { fade(a, 0.05, 0.25, t); fade(b, 0.2, 0.4, t); fade(link, 0.35, 0.55, t); fade(rule, 0.5, 0.7, t); fade(cost, 0.7, 0.95, t); } };
    });

  /* ---------- scene 3 — the pivot (Fig. 1) ---------- */
  step("Pivot through a third language: two English phrases that both align to the same German word are paraphrases.",
    "Step 3 · bilingual pivoting — the idea behind all 221M patterns (Fig. 1)",
    function (g) {
      TX(g, 60, 130, "THE PIVOT", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var lbl = S("g", { opacity: 0 }, g);
      TX(lbl, 60, 168, "English", { "font-size": 15, "font-weight": 700, fill: C.blue });
      TX(lbl, 400, 168, "German (pivot)", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(lbl, 760, 168, "Spanish", { "font-size": 15, "font-weight": 700, fill: C.orange });
      var p1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 186, width: 280, height: 46, rx: 8, fill: "#171c23", stroke: C.blue }, p1);
      TX(p1, 82, 216, "“thrown into jail”", { "font-size": 16, "font-weight": 700, fill: C.ink });
      S("line", { x1: 346, y1: 209, x2: 388, y2: 209, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, p1);
      var p2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 394, y: 186, width: 300, height: 46, rx: 8, fill: "#12241f", stroke: C.teal }, p2);
      TX(p2, 416, 216, "“festgenommen”", { "font-size": 16, "font-weight": 800, fill: C.teal });
      var p3 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 252, width: 280, height: 46, rx: 8, fill: "#171c23", stroke: C.blue }, p3);
      TX(p3, 82, 282, "“imprisoned”", { "font-size": 16, "font-weight": 700, fill: C.ink });
      S("line", { x1: 346, y1: 275, x2: 388, y2: 275, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, p3);
      var p4 = S("g", { opacity: 0 }, g);
      S("rect", { x: 394, y: 252, width: 300, height: 46, rx: 8, fill: "#12241f", stroke: C.teal }, p4);
      TX(p4, 416, 282, "“festgenommen”", { "font-size": 16, "font-weight": 800, fill: C.teal });
      var concl = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 330, width: 840, height: 66, rx: 10, fill: "#241a2c", stroke: C.purple }, concl);
      TX(concl, 84, 360, "same pivot word  ⇒  “thrown into jail”  ≈  “imprisoned”", { "font-size": 20, "font-weight": 800, fill: C.purple });
      TX(concl, 84, 386, "no English–English bitext needed — every other language pair is a free source of rules", { "font-size": 14, fill: C.sub });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 60, 436, "and it composes: 22 languages × every pair with English × every parse tree = millions of candidate rules", { "font-size": 15, fill: C.dim });
      return { update: function (t) { fade(lbl, 0.02, 0.15, t); fade(p1, 0.1, 0.25, t); fade(p2, 0.2, 0.35, t); fade(p3, 0.35, 0.5, t); fade(p4, 0.45, 0.6, t); fade(concl, 0.62, 0.82, t); fade(note, 0.82, 0.97, t); } };
    });

  /* ---------- scene 4 — score with distributional signatures ---------- */
  step("Every phrase gets a signature: which words it shares context with. Cosine of signatures re-ranks the noisy candidates.",
    "Step 4 · distributional re-ranking — signatures over 375M phrases from 200M n-grams + 175M newswire sentences",
    function (g) {
      TX(g, 60, 130, "SIGNATURES: COUNTS OF CO-OCCURRING CONTEXT PHRASES", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var h = S("g", { opacity: 0 }, g);
      TX(h, 120, 168, "phrase", { "font-size": 14, "font-weight": 700, fill: C.sub });
      TX(h, 400, 168, "“behind bars”", { "font-size": 14, "font-weight": 700, fill: C.sub });
      TX(h, 590, 168, "“prison”", { "font-size": 14, "font-weight": 700, fill: C.sub });
      TX(h, 760, 168, "“mayor”", { "font-size": 14, "font-weight": 700, fill: C.sub });
      var r1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 100, y: 180, width: 760, height: 40, rx: 6, fill: "#171c23", stroke: C.line }, r1);
      TX(r1, 120, 206, "“thrown into jail”", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(r1, 400, 206, "6", { "font-size": 16, fill: C.teal });
      TX(r1, 590, 206, "4", { "font-size": 16, fill: C.teal });
      TX(r1, 760, 206, "0", { "font-size": 16, fill: C.dim });
      var r2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 100, y: 228, width: 760, height: 40, rx: 6, fill: "#171c23", stroke: C.line }, r2);
      TX(r2, 120, 254, "“imprisoned”", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(r2, 400, 254, "4", { "font-size": 16, fill: C.teal });
      TX(r2, 590, 254, "6", { "font-size": 16, fill: C.teal });
      TX(r2, 760, 254, "0", { "font-size": 16, fill: C.dim });
      var r3 = S("g", { opacity: 0 }, g);
      S("rect", { x: 100, y: 276, width: 760, height: 40, rx: 6, fill: "#171c23", stroke: C.line }, r3);
      TX(r3, 120, 302, "“elected”", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(r3, 400, 302, "0", { "font-size": 16, fill: C.dim });
      TX(r3, 590, 302, "0", { "font-size": 16, fill: C.dim });
      TX(r3, 760, 302, "5", { "font-size": 16, fill: C.teal });
      var eq = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 348, width: 400, height: 96, rx: 10, fill: "#12241f", stroke: C.teal }, eq);
      TX(eq, 84, 382, "cos ≈ 0.92", { "font-size": 26, "font-weight": 800, fill: C.teal });
      TX(eq, 84, 410, "“thrown into jail” vs “imprisoned”", { "font-size": 14, fill: C.sub });
      TX(eq, 84, 432, "same words doing the same jobs", { "font-size": 14, fill: C.sub });
      var eq2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 500, y: 348, width: 400, height: 96, rx: 10, fill: "#241318", stroke: C.red }, eq2);
      TX(eq2, 524, 382, "cos ≈ 0.00", { "font-size": 26, "font-weight": 800, fill: C.red });
      TX(eq2, 524, 410, "“thrown into jail” vs “elected”", { "font-size": 14, fill: C.sub });
      TX(eq2, 524, 432, "disjoint contexts — correctly rejected", { "font-size": 14, fill: C.sub });
      return { update: function (t) { fade(h, 0.02, 0.15, t); fade(r1, 0.1, 0.3, t); fade(r2, 0.25, 0.45, t); fade(r3, 0.4, 0.6, t); fade(eq, 0.62, 0.8, t); fade(eq2, 0.78, 0.95, t); } };
    });

  /* ---------- scene 5 — scale: 221.4M patterns ---------- */
  step("Repeat across 22 languages and merge: 221.4M patterns, of which 169.6M are non-identity paraphrases.",
    "Step 5 · Table 1 — entries by pattern type (millions)",
    function (g) {
      TX(g, 60, 130, "PPDB:ENG — 221.4 MILLION PATTERNS", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var rows = [
        ["Lexical", "0.6", "7.6", "8.1", C.blue],
        ["Phrasal", "4.9", "68.4", "73.2", C.teal],
        ["Syntactic", "46.5", "93.6", "140.1", C.purple]
      ];
      var totalW = 560, x0 = 300;
      var hd = S("g", { opacity: 0 }, g);
      TX(hd, x0, 176, "identity", { "font-size": 14, "font-weight": 700, fill: C.sub });
      TX(hd, x0 + 150, 176, "paraphrases", { "font-size": 14, "font-weight": 700, fill: C.sub });
      TX(hd, x0 + 330, 176, "total", { "font-size": 14, "font-weight": 700, fill: C.sub });
      var y = 196;
      var rws = [];
      for (var i = 0; i < 3; i++) {
        var rw = S("g", { opacity: 0 }, g);
        rws.push(rw);
        TX(rw, 60, y + 26, rows[i][0], { "font-size": 17, "font-weight": 700, fill: rows[i][4] });
        var wId = 560 * parseFloat(rows[i][1]) / 221.4;
        var wPar = 560 * parseFloat(rows[i][2]) / 221.4;
        S("rect", { x: x0, y: y, width: Math.max(wId, 2), height: 24, rx: 3, fill: C.grey }, rw);
        S("rect", { x: x0 + wId, y: y, width: Math.max(wPar, 2), height: 24, rx: 3, fill: rows[i][4] }, rw);
        TX(rw, x0 + totalW + 14, y + 18, rows[i][3] + "M", { "font-size": 16, "font-weight": 700, fill: C.ink });
        y += 44;
      }
      var legend = S("g", { opacity: 0 }, g);
      S("rect", { x: x0, y: y, width: 16, height: 14, rx: 3, fill: C.grey }, legend);
      TX(legend, x0 + 24, y + 12, "identity (52.0M)", { "font-size": 14, fill: C.sub });
      S("rect", { x: x0 + 190, y: y, width: 16, height: 14, rx: 3, fill: C.teal }, legend);
      TX(legend, x0 + 214, y + 12, "true paraphrases (169.6M)", { "font-size": 14, fill: C.sub });
      var big = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 380, width: 840, height: 76, rx: 12, fill: "#12241f", stroke: C.teal }, big);
      TX(big, 84, 414, "221.4M  entries", { "font-size": 30, "font-weight": 800, fill: C.teal });
      TX(big, 84, 442, "8.1M lexical · 73.2M phrasal · 140.1M syntactic — harvested from 106M+ sentence pairs in 22 languages", { "font-size": 15, fill: C.sub });
      return { update: function (t) { fade(hd, 0.02, 0.15, t); fade(rws[0], 0.1, 0.3, t); fade(rws[1], 0.25, 0.45, t); fade(rws[2], 0.4, 0.6, t); fade(legend, 0.55, 0.7, t); fade(big, 0.72, 0.95, t); } };
    });

  /* ---------- scene 6 — headline: tune with the pruning sweep ---------- */
  step("Release with pruning tools: keep 97.5% of Propbank predicate tokens while keeping just 52% of predicate types.",
    "Step 6 · headline result — a scored database you can trade size for coverage (Section 6)",
    function (g) {
      TX(g, 60, 130, "PRUNING SWEEP ON PROPBANK (SECTION 6)", { "font-size": 14, "font-weight": 700, fill: C.dim });
      /* axes */
      var ax = S("g", { opacity: 0 }, g);
      S("line", { x1: 120, y1: 400, x2: 560, y2: 400, stroke: C.dim, "stroke-width": 2 }, ax);
      S("line", { x1: 120, y1: 400, x2: 120, y2: 150, stroke: C.dim, "stroke-width": 2 }, ax);
      TX(ax, 100, 158, "100%", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      TX(ax, 100, 404, "0%", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      TX(ax, 340, 428, "share of database kept  →  100%", { "font-size": 14, fill: C.sub });
      TX(ax, 90, 280, "recall", { "font-size": 14, fill: C.sub, transform: "rotate(-90 90 280)" });
      /* token curve: 97.5% tokens */
      var tok = S("g", { opacity: 0 }, g);
      S("path", { d: "M 120 400 L 160 210 L 240 175 L 360 162 L 560 156", fill: "none", stroke: C.teal, "stroke-width": 3 }, tok);
      var tokDot = S("circle", { cx: 476, cy: 157, r: 6, fill: C.teal }, tok);
      TX(tok, 470, 136, "tokens: 97.5% at a small fraction of entries", { "font-size": 15, "font-weight": 700, fill: C.teal });
      /* type curve: 52% types */
      var typ = S("g", { opacity: 0 }, g);
      S("path", { d: "M 120 400 L 160 330 L 240 272 L 360 246 L 560 232", fill: "none", stroke: C.orange, "stroke-width": 3, "stroke-dasharray": "7 5" }, typ);
      var typDot = S("circle", { cx: 476, cy: 238, r: 6, fill: C.orange }, typ);
      TX(typ, 452, 282, "predicate types:", { "font-size": 15, "font-weight": 700, fill: C.orange });
      TX(typ, 452, 304, "52% recall", { "font-size": 15, "font-weight": 700, fill: C.orange });
      /* takeaway card */
      var card = S("g", { opacity: 0 }, g);
      S("rect", { x: 600, y: 150, width: 300, height: 250, rx: 12, fill: "#1a222c", stroke: C.grey }, card);
      TX(card, 624, 186, "WHY IT MATTERS", { "font-size": 14, "font-weight": 700, fill: C.dim });
      TX(card, 624, 216, "One score, one sweep:", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(card, 624, 242, "pick your size/coverage", { "font-size": 15, fill: C.sub });
      TX(card, 624, 268, "point per application.", { "font-size": 15, fill: C.sub });
      TX(card, 624, 306, "MT re-ranking · QA ·", { "font-size": 15, fill: C.sub });
      TX(card, 624, 330, "entailment · data", { "font-size": 15, fill: C.sub });
      TX(card, 624, 354, "augmentation — all free.", { "font-size": 15, fill: C.sub });
      TX(card, 624, 384, "paraphrase.org", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 120, 462, "identity patterns are kept by default; pruning tools ship with the database", { "font-size": 14, fill: C.dim });
      return { update: function (t) { fade(ax, 0.02, 0.2, t); fade(tok, 0.18, 0.42, t); fade(typ, 0.38, 0.6, t); fade(card, 0.6, 0.82, t); fade(note, 0.8, 0.95, t); } };
    });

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
    var defs = S("defs", null, svg);
    var mk = S("marker", { id: "arr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.dim }, mk);
    TX(svg, 40, 54, "PPDB: 221M paraphrase patterns from pivoting", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "No parallel English–English text needed — every language pair is a source of paraphrase rules.", { "font-size": 17, fill: C.sub });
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
    var bPrev = btn("\u25c0 Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next \u25b6", "pwa-nav", "Next step");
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