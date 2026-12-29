/* natural-questions-tacl2019 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/natural-questions-tacl2019.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function win(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var DUR = 2600, HOLD = 500;

  /* ---------- scene registry ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function card(g, x, y, w, h, title, color) {
    var grp = S("g", { opacity: 0 }, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#161d26", stroke: color, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 12, y + 24, title, { fill: color, "font-size": 13, "font-weight": 700 });
    return grp;
  }
  function line(g, x, y, str, attrs) {
    var a = { "font-size": 14, fill: C.sub };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    a.x = x; a.y = y;
    return TX(g, x, y, str, a);
  }
  function arrow(g, x1, y1, x2, y2, color) {
    return S("path", {
      d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: color || C.dim,
      "stroke-width": 2, fill: "none", "marker-end": "url(#nqArr)"
    }, g);
  }
  /* horizontal bar pair: before (red) over after (teal) */
  function barPair(g, x, y, w, label, vBefore, vAfter, maxV, scale) {
    var grp = S("g", { opacity: 0 }, g);
    TX(grp, x, y - 6, label, { fill: C.ink, "font-size": 13, "font-weight": 700 });
    var b1 = S("rect", { x: x, y: y, width: 0, height: 14, rx: 3, fill: C.red }, grp);
    var b2 = S("rect", { x: x, y: y + 20, width: 0, height: 14, rx: 3, fill: C.teal }, grp);
    var l1 = TX(grp, x + w + 8, y + 12, "", { fill: C.red, "font-size": 12 });
    var l2 = TX(grp, x + w + 8, y + 32, "", { fill: C.teal, "font-size": 12 });
    var px = w / maxV;
    if (vAfter == null) { b2.setAttribute("display", "none"); l2.setAttribute("display", "none"); }
    grp.__set = function (u) {
      grp.setAttribute("opacity", u);
      b1.setAttribute("width", Math.max(0, vBefore * px * u));
      b2.setAttribute("width", Math.max(0, vAfter * px * u));
      l1.textContent = vBefore.toFixed(scale);
      if (vAfter != null) l2.textContent = vAfter.toFixed(scale);
    };
    return grp;
  }
  /* single horizontal bar (one color) */
  function barOne(g, x, y, w, label, v, maxV, color, scale) {
    var grp = S("g", { opacity: 0 }, g);
    TX(grp, x, y - 6, label, { fill: C.ink, "font-size": 13, "font-weight": 700 });
    var b = S("rect", { x: x, y: y, width: 0, height: 16, rx: 3, fill: color }, grp);
    var l = TX(grp, x + w + 8, y + 13, "", { fill: color, "font-size": 12 });
    var px = w / maxV;
    grp.__set = function (u) {
      grp.setAttribute("opacity", u);
      b.setAttribute("width", Math.max(0, v * px * u));
      l.textContent = v.toFixed(scale == null ? 1 : scale);
    };
    return grp;
  }

  /* ============ scene 1: from Google queries to a paired dataset ============ */
  step("Step 1 — NQ starts from real Google searches, not crowdsourced prompts.",
    "Queries kept only if Wikipedia appears in the top-5 results; 307,373 train pairs, 7,830 dev, 7,842 test.",
    function (g) {
      var q = card(g, 40, 110, 265, 180, "Google search logs", C.blue);
      line(q, 52, 148, "\u201Cwhere does the nature", { "font-size": 13 });
      line(q, 52, 168, "conservancy get its funding\u201D", { "font-size": 13 });
      line(q, 52, 196, "filters:", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      line(q, 52, 218, "8+ words, many users", { "font-size": 13 });
      line(q, 52, 240, "Wikipedia in top-5", { "font-size": 13 });
      line(q, 52, 262, "results for the query", { "font-size": 13 });

      var h = card(g, 345, 110, 265, 180, "5 grammatical heuristics", C.purple);
      line(h, 357, 148, "keep question-like queries:", { "font-size": 13 });
      line(h, 357, 170, "\u2022 who/when/where + be/have", { "font-size": 12 });
      line(h, 357, 190, "\u2022 who + non-be verb", { "font-size": 12 });
      line(h, 357, 210, "\u2022 ends in categorical NP", { "font-size": 12 });
      line(h, 357, 238, "\u201Ccategorical NP\u201D via Hearst", { "font-size": 12, fill: C.dim });
      line(h, 357, 256, "patterns (e.g., \u201C-X\u201D)", { "font-size": 12, fill: C.dim });

      var d = card(g, 650, 110, 270, 180, "Paired benchmark", C.teal);
      line(d, 662, 148, "(query, Wikipedia page)", { "font-size": 13, fill: C.ink });
      line(d, 662, 176, "307,373 train (single)", { "font-size": 13 });
      line(d, 662, 196, "7,830 dev  \u00b7  7,842 test", { "font-size": 13 });
      line(d, 662, 216, "dev+test: 5 annotators", { "font-size": 13 });
      line(d, 662, 236, "each example", { "font-size": 13 });
      line(d, 662, 262, "test set sequestered", { "font-size": 12, fill: C.dim });

      var a1 = arrow(g, 310, 200, 338, 200, C.blue);
      var a2 = arrow(g, 615, 200, 643, 200, C.purple);

      var note = card(g, 40, 330, 880, 80, null, C.grey);
      TX(note, 52, 360, "~50 professional annotators, ~80 seconds per example", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(note, 52, 388, "quality control: 25-way annotation on 302 examples \u2014 \u03bc \u2265 0.4 agreement reached 93%+ precision on C/Cd categories", { "font-size": 12 });

      return {
        update: function (t) {
          q.setAttribute("opacity", win(t, 0, 0.25));
          h.setAttribute("opacity", win(t, 0.2, 0.45));
          d.setAttribute("opacity", win(t, 0.4, 0.65));
          a1.setAttribute("opacity", win(t, 0.15, 0.3));
          a2.setAttribute("opacity", win(t, 0.35, 0.5));
          note.setAttribute("opacity", win(t, 0.6, 0.85));
        }
      };
    });

  /* ============ scene 2: three-stage annotation ============ */
  step("Step 2 — each annotator sees query + page and makes three decisions.",
    "Stage 2: smallest HTML bounding box containing the answer; stage 3: span, yes/no, or NULL.",
    function (g) {
      var s1 = card(g, 40, 110, 265, 170, "Stage 1 — is the question good?", C.blue);
      line(s1, 52, 148, "annotator judges the", { "font-size": 13 });
      line(s1, 52, 170, "query\u2013page pair", { "font-size": 13 });
      line(s1, 52, 198, "\u2192 answerable  or  \u2192 bad", { "font-size": 13, fill: C.ink });
      line(s1, 52, 226, "bad pairs are excluded", { "font-size": 13, fill: C.orange });
      line(s1, 52, 252, "from later stages", { "font-size": 12, fill: C.dim });

      var s2 = card(g, 345, 110, 265, 170, "Stage 2 — long answer", C.teal);
      line(s2, 357, 148, "smallest HTML bounding", { "font-size": 13 });
      line(s2, 357, 170, "box with the answer", { "font-size": 13 });
      line(s2, 357, 198, "or \u201Cno answer\u201D", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      line(s2, 357, 226, "73% paragraphs, 19% tables,", { "font-size": 12 });
      line(s2, 357, 244, "1% rows, 3% lists", { "font-size": 12 });

      var s3 = card(g, 650, 110, 270, 170, "Stage 3 — short answer", C.purple);
      line(s3, 662, 148, "entity span inside the", { "font-size": 13 });
      line(s3, 662, 170, "long answer, or yes/no", { "font-size": 13 });
      line(s3, 662, 198, "l = NULL  \u21d2  s = NULL", { "font-size": 13, fill: C.ink });
      line(s3, 662, 226, "\u201Cno answer\u201D is a valid,", { "font-size": 12, fill: C.dim });
      line(s3, 662, 244, "first-class label", { "font-size": 12, fill: C.dim });

      var a1 = arrow(g, 310, 195, 338, 195, C.blue);
      var a2 = arrow(g, 615, 195, 643, 195, C.teal);

      var qc = card(g, 40, 320, 880, 90, null, C.orange);
      TX(qc, 52, 350, "Quality control on dev (5-way annotated):", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(qc, 52, 376, "long-answer precision 90%   \u00b7   short-answer precision 84%", { "font-size": 13, fill: C.teal });
      TX(qc, 52, 398, "agreement measured with \u03bc over 25-way annotation on a 302-example subset", { "font-size": 12, fill: C.dim });

      return {
        update: function (t) {
          s1.setAttribute("opacity", win(t, 0, 0.25));
          s2.setAttribute("opacity", win(t, 0.15, 0.4));
          s3.setAttribute("opacity", win(t, 0.3, 0.55));
          a1.setAttribute("opacity", win(t, 0.1, 0.25));
          a2.setAttribute("opacity", win(t, 0.25, 0.4));
          qc.setAttribute("opacity", win(t, 0.55, 0.8));
        }
      };
    });

  /* ============ scene 3: what the labels look like ============ */
  step("Step 3 — answers are messy on purpose: half the examples honestly say \u201Cno answer.\u201D",
    "49% long answers, 36% short/yes-no answers; the 51% \u201Cno answer\u201D examples are kept, not discarded.",
    function (g) {
      TX(g, 480, 122, "Label distribution over all annotated examples", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
      var b1 = barOne(g, 120, 170, 520, "Long answer (bounding box)", 49, 60, C.teal, 0);
      var b2 = barOne(g, 120, 240, 520, "Short answer span or yes/no", 36, 60, C.blue, 0);
      var b3 = barOne(g, 120, 310, 520, "\u201CNo answer\u201D labeled (l = NULL)", 51, 60, C.orange, 0);
      TX(g, 120, 380, "% of examples", { fill: C.dim, "font-size": 12 });

      var note = card(g, 120, 400, 720, 70, null, C.grey);
      TX(note, 132, 428, "\u201CNo answer\u201D is part of the task, not missing data", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(note, 132, 452, "a system that answers everything wrong scores worse than one that abstains", { "font-size": 12 });

      return {
        update: function (t) {
          b1.__set(win(t, 0.05, 0.3));
          b2.__set(win(t, 0.2, 0.45));
          b3.__set(win(t, 0.35, 0.6));
          note.setAttribute("opacity", win(t, 0.55, 0.8));
        }
      };
    });

  /* ============ scene 4: the A-beta metric ============ */
  step("Step 4 — an answer counts only if \u2265\u03b2 of 5 annotators produced it; otherwise NULL wins.",
    "A_\u03b2 = mean of h_\u03b2(a, l); \u03b2 = 2: fewer than 2 annotators agreeing \u21d2 the gold label is \u201Cno answer.\u201D",
    function (g) {
      var f = card(g, 40, 110, 470, 190, "Scoring a system answer a against gold l (\u00a75.1)", C.teal);
      line(f, 52, 148, "g(a) = # annotators whose a\u2208{a\u2081..a\u2085}  (overlap g)", { "font-size": 13 });
      line(f, 52, 176, "h\u03b2(a,l) = 1  if g(a) \u2265 \u03b2 and l = a\u2c7c for some j", { "font-size": 13, fill: C.ink });
      line(f, 52, 200, "h\u03b2(a,l) = 1  if g(a) < \u03b2 and l = NULL", { "font-size": 13, fill: C.ink });
      line(f, 52, 224, "h\u03b2(a,l) = 0  otherwise", { "font-size": 13, fill: C.ink });
      line(f, 52, 252, "A\u03b2 = (1/n) \u03a3 h\u03b2(a\u1d62, l\u1d62)   with \u03b2 = 2", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      line(f, 52, 278, "softens annotation noise instead of forcing one gold", { "font-size": 12, fill: C.dim });

      var v = card(g, 550, 110, 370, 190, "5 annotators, \u03b2 = 2", C.orange);
      TX(v, 562, 148, "annotators who produced this answer:", { "font-size": 13 });
      var dots = [];
      for (var i = 0; i < 5; i++) {
        dots.push(S("circle", { cx: 580 + i * 40, cy: 178, r: 11, fill: i < 2 ? C.teal : C.grey }, v));
      }
      TX(v, 562, 216, "2 of 5 \u2192 g(a) = 2 \u2265 \u03b2", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      line(v, 562, 244, "answer counts \u2192 h\u03b2 = 1 vs gold a\u2c7c", { "font-size": 12 });
      line(v, 562, 266, "only 1 of 5 \u2192 gold becomes NULL, answer", { "font-size": 12 });
      line(v, 562, 284, "scores 0 even if \u201Ctrue\u201D", { "font-size": 12, fill: C.orange });

      var why = card(g, 40, 330, 880, 80, null, C.blue);
      TX(why, 52, 360, "Why a soft metric?", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(why, 52, 386, "5 independent annotators disagree on real questions; A\u03b2 credits a system for the consensus, not for a lucky match.", { "font-size": 13 });

      return {
        update: function (t) {
          f.setAttribute("opacity", win(t, 0, 0.3));
          v.setAttribute("opacity", win(t, 0.25, 0.55));
          dots.forEach(function (d, i) {
            d.setAttribute("opacity", win(t, 0.4 + i * 0.06, 0.55 + i * 0.06));
          });
          why.setAttribute("opacity", win(t, 0.65, 0.9));
        }
      };
    });

  /* ============ scene 5: baselines on the benchmark ============ */
  step("Step 5 — five baselines; the extractive attention reader tops the generative seq2seq (dev, long answers).",
    "Table 3 (dev F1): first-paragraph 27.8, most-frequent 27.3, closest-question 32.4, DocumentQA 46.1, DecAtt+DocReader 54.8.",
    function (g) {
      TX(g, 60, 118, "Dev long-answer F1 (\u00a75.2)", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      var b1 = barOne(g, 60, 160, 420, "First paragraph of page", 27.8, 60, C.grey, 1);
      var b2 = barOne(g, 60, 220, 420, "Most frequent answer on page", 27.3, 60, C.grey, 1);
      var b3 = barOne(g, 60, 280, 420, "Closest question in log", 32.4, 60, C.blue, 1);
      var b4 = barOne(g, 60, 340, 420, "DocumentQA (extraction)", 46.1, 60, C.orange, 1);
      var b5 = barOne(g, 60, 400, 420, "DecAtt + DocReader (attention)", 54.8, 60, C.teal, 1);

      var note = card(g, 560, 150, 360, 150, "Reading the table", C.purple);
      line(note, 572, 186, "simple heuristics \u2248 27 F1", { "font-size": 13 });
      line(note, 572, 210, "generative DocumentQA: 46.1", { "font-size": 13 });
      line(note, 572, 234, "attention reader: 54.8 (best)", { "font-size": 13, fill: C.teal });
      line(note, 572, 262, "short-answer task is harder:", { "font-size": 12, fill: C.dim });
      line(note, 572, 280, "35.7 \u2192 31.4 F1", { "font-size": 12, fill: C.dim });

      return {
        update: function (t) {
          [b1, b2, b3, b4, b5].forEach(function (b, i) {
            b.__set(win(t, 0.05 + i * 0.11, 0.25 + i * 0.11));
          });
          note.setAttribute("opacity", win(t, 0.55, 0.8));
        }
      };
    });

  /* ============ scene 6: headline — the human gap ============ */
  step("Step 6 — the headline: even the best 2018 system trails humans by 32.4 F1 points.",
    "Table 3 (dev): Attention+DocReader F1 54.8 vs super-annotator 87.2; single annotator 73.4. A 5-year roadmap.",
    function (g) {
      TX(g, 60, 118, "Dev F1 \u2014 best system vs. humans", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      var b1 = barPair(g, 60, 165, 400, "Long-answer F1", 54.8, 87.2, 100, 1);
      var b2 = barPair(g, 60, 255, 400, "Short-answer F1", 31.4, 75.7, 100, 1);
      TX(g, 60, 330, "\u25a0 DecAtt + DocReader   \u25a0 super-annotator", { fill: C.dim, "font-size": 12 });

      var gap = card(g, 540, 130, 380, 110, null, C.red);
      TX(gap, 555, 163, "32.4-point gap", { fill: C.red, "font-size": 20, "font-weight": 800 });
      TX(gap, 555, 190, "on the long-answer task (dev)", { fill: C.ink, "font-size": 13 });
      TX(gap, 555, 214, "87.2 vs 54.8 F1", { "font-size": 13 });

      var big = card(g, 540, 270, 380, 140, null, C.teal);
      TX(big, 555, 302, "A benchmark with headroom", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(big, 555, 328, "the gap defined open-domain QA for", { "font-size": 13 });
      TX(big, 555, 350, "years: RAG, BERT readers, and", { "font-size": 13 });
      TX(big, 555, 372, "every modern QA system report NQ.", { "font-size": 13, fill: C.teal });

      var hum = card(g, 60, 360, 400, 90, null, C.blue);
      TX(hum, 72, 390, "Human ceiling is a moving target too:", { fill: C.ink, "font-size": 13, "font-weight": 700 });
      TX(hum, 72, 414, "single annotator 73.4 \u2192 super-annotator 87.2 (dev)", { "font-size": 12 });
      TX(hum, 72, 436, "\u201Csuper\u201D = best of 5 annotators per example", { "font-size": 12, fill: C.dim });

      return {
        update: function (t) {
          b1.__set(win(t, 0.05, 0.35));
          b2.__set(win(t, 0.2, 0.5));
          gap.setAttribute("opacity", win(t, 0.4, 0.6));
          hum.setAttribute("opacity", win(t, 0.55, 0.75));
          big.setAttribute("opacity", win(t, 0.65, 0.9));
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;overflow:hidden";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", null, svg);
    var mk = S("marker", {
      id: "nqArr", viewBox: "0 0 10 10", refX: 9, refY: 5,
      markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"
    }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);

    TX(svg, 40, 54, "Natural Questions: A Benchmark for Question Answering Research", { fill: C.ink, "font-size": 17, "font-weight": 800 });
    TX(svg, 40, 84, "Kwiatkowski et al. \u2014 Google Research \u2014 TACL 2019 \u2014 real Google queries paired with Wikipedia pages", { "font-size": 15 });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.dim, "font-size": 14 });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });
    var len = scenes.length;

    var stx = null;
    stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:8px;padding:10px 14px;background:#0b0e12;border-top:1px solid #27313d}" +
      ".pwa-ctl button{min-height:44px;padding:0 14px;border:none;border-radius:8px;background:#3d4956;color:#eef3f8;font-size:14px;cursor:pointer}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#0e1217;font-weight:700}" +
      ".pwa-ctl .pwa-cap{flex:1;color:#9aa8b6;font-size:13px;min-width:0}" +
      ".pwa-ctl .pwa-ind{color:#66737f;font-size:12px;white-space:nowrap}";
    document.head.appendChild(stx);

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.innerHTML =
      '<button class="pwa-nav">\u2190 Prev</button>' +
      '<button class="pwa-play">Pause</button>' +
      '<button class="pwa-nav">Next \u2192</button>' +
      '<span class="pwa-cap"></span><span class="pwa-ind"></span>';
    root.appendChild(bar);
    var btns = bar.querySelectorAll("button");
    var capTx = bar.querySelector(".pwa-cap");
    var indTx = bar.querySelector(".pwa-ind");

    var q = new URLSearchParams(location.search);
    var qs = parseInt(q.get("step") || "", 10);
    var idx = (!isNaN(qs) && qs >= 1 && qs <= len) ? qs - 1 : 0;
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var playing = isNaN(qs) && !reduced;
    var t = isNaN(qs) ? 0 : 1;
    btns[1].textContent = playing ? "Pause" : "Play";

    btns[0].addEventListener("click", function () { if (idx > 0) { idx--; t = 1; } render(); });
    btns[2].addEventListener("click", function () { if (idx < len - 1) { idx++; t = 1; } render(); });
    btns[1].addEventListener("click", function () { playing = !playing; btns[1].textContent = playing ? "Pause" : "Play"; render(); });

    function render() {
      scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "inline" : "none"); });
      var tt = clamp(t, 0, 1);
      scenes[idx].api.update(tt);
      footerTx.textContent = scenes[idx].footer;
      capTx.textContent = scenes[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + len;
    }

    var last = null, raf = 0;
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % len; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (stx && stx.parentNode) stx.parentNode.removeChild(stx);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();