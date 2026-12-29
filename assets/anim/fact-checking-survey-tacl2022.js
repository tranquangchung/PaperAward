/* fact-checking-survey-tacl2022 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/fact-checking-survey-tacl2022.js"></script>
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
      "stroke-width": 2, fill: "none", "marker-end": "url(#fcsArr)"
    }, g);
  }
  /* horizontal bar with a pre-formatted value label */
  function barF(g, x, y, w, label, v, maxV, color, txt) {
    var grp = S("g", { opacity: 0 }, g);
    TX(grp, x, y - 6, label, { fill: C.ink, "font-size": 13, "font-weight": 700 });
    var b = S("rect", { x: x, y: y, width: 0, height: 16, rx: 3, fill: color }, grp);
    var l = TX(grp, x + w + 10, y + 13, txt, { fill: color, "font-size": 12 });
    var px = w / maxV;
    grp.__set = function (u) {
      grp.setAttribute("opacity", u);
      b.setAttribute("width", Math.max(0, v * px * u));
      l.setAttribute("opacity", u);
    };
    return grp;
  }

  /* ============ scene 1: claim detection ============ */
  step("Step 1 — Claim detection: which posts deserve to be checked at all?",
    "Check-worthy = public interest (Hassan et al. 2015); checkable = evidence likely exists (Konstantinovskiy et al. 2021).",
    function (g) {
      var p = card(g, 40, 110, 265, 170, "Stream of posts P", C.blue);
      line(p, 52, 148, "\u201CI brought back 700,000 jobs.", { "font-size": 13 });
      line(p, 52, 168, "Obama and Biden brought back", { "font-size": 13 });
      line(p, 52, 188, "nothing.\u201D \u2014 Trump", { "font-size": 13 });
      line(p, 52, 216, "thousands of tweets,", { "font-size": 13, fill: C.dim });
      line(p, 52, 236, "debates, transcripts \u2026", { "font-size": 13, fill: C.dim });
      line(p, 52, 260, "most not worth checking", { "font-size": 12, fill: C.dim });

      var f = card(g, 345, 110, 265, 170, "Two filters", C.purple);
      line(f, 357, 148, "check-worthy?", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      line(f, 357, 168, "\u201Cthe public at large would be", { "font-size": 12 });
      line(f, 357, 186, "interested\u201D \u2014 Hassan 2015", { "font-size": 12 });
      line(f, 357, 212, "checkable?", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      line(f, 357, 232, "evidence likely to exist \u2014", { "font-size": 12 });
      line(f, 357, 250, "Konstantinovskiy et al. 2021", { "font-size": 12 });

      var d = card(g, 650, 110, 270, 170, "Claims kept: c", C.teal);
      line(d, 662, 148, "jobs claim ranks high \u2713", { "font-size": 13 });
      line(d, 662, 176, "PolitiTV: 6,304 claims", { "font-size": 13 });
      line(d, 662, 196, "Debate: 1,571 (3 classes)", { "font-size": 13 });
      line(d, 662, 216, "CitationReason: 4,000,", { "font-size": 13 });
      line(d, 662, 236, "13 class labels", { "font-size": 13 });
      line(d, 662, 262, "some sets rank instead", { "font-size": 12, fill: C.dim });

      var a1 = arrow(g, 310, 195, 338, 195, C.blue);
      var a2 = arrow(g, 615, 195, 643, 195, C.purple);

      var note = card(g, 40, 320, 880, 90, null, C.grey);
      TX(note, 52, 350, "Detection models over time", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(note, 52, 376, "feature classifiers over social signals \u2192 LSTMs on tweet branches (Kochkina 2017) \u2192 Tree-LSTMs (Ma 2018)", { "font-size": 12 });
      TX(note, 52, 396, "\u2192 attention over propagation trees (Guo 2018) \u2192 GNNs over propagation graphs (Monti 2019)", { "font-size": 12 });

      return {
        update: function (t) {
          p.setAttribute("opacity", win(t, 0, 0.25));
          f.setAttribute("opacity", win(t, 0.2, 0.45));
          d.setAttribute("opacity", win(t, 0.4, 0.65));
          a1.setAttribute("opacity", win(t, 0.15, 0.3));
          a2.setAttribute("opacity", win(t, 0.35, 0.5));
          note.setAttribute("opacity", win(t, 0.6, 0.85));
        }
      };
    });

  /* ============ scene 2: evidence retrieval + stance ============ */
  step("Step 2 — Evidence retrieval: find evidence, then stance-label each item.",
    "Sparse (Lucene/TF-IDF) \u2192 dense retrievers (DPR); a stance classifier labels evidence supports / refutes / discusses.",
    function (g) {
      var c = card(g, 40, 110, 200, 120, "Claim c", C.teal);
      line(c, 52, 148, "\u201CI brought back", { "font-size": 13 });
      line(c, 52, 168, "700,000 jobs\u2026\u201D", { "font-size": 13 });
      line(c, 52, 196, "entity linking", { "font-size": 12, fill: C.dim });

      var r = card(g, 285, 110, 235, 120, "Retriever", C.blue);
      line(r, 297, 148, "search APIs, Lucene,", { "font-size": 13 });
      line(r, 297, 168, "TF-IDF (Thorne 2018b)", { "font-size": 13 });
      line(r, 297, 194, "dense: DPR (Lewis 2020),", { "font-size": 13 });
      line(r, 297, 214, "Maillard et al. 2021", { "font-size": 13 });

      var e = card(g, 570, 100, 350, 140, "Candidate evidence + stance", C.purple);
      line(e, 582, 136, "job statistics page", { "font-size": 13 });
      line(e, 830, 136, "refutes", { "font-size": 13, fill: C.red, "font-weight": 700 });
      line(e, 582, 162, "news report on jobs", { "font-size": 13 });
      line(e, 830, 162, "refutes", { "font-size": 13, fill: C.red, "font-weight": 700 });
      line(e, 582, 188, "background article", { "font-size": 13 });
      line(e, 830, 188, "discusses", { "font-size": 13, fill: C.dim, "font-weight": 700 });
      line(e, 582, 218, "stance re-ranker keeps", { "font-size": 12, fill: C.dim });
      line(e, 582, 234, "top-k by s(e, c)", { "font-size": 12, fill: C.dim });

      var a1 = arrow(g, 245, 170, 278, 170, C.teal);
      var a2 = arrow(g, 525, 170, 563, 170, C.blue);

      var note = card(g, 40, 280, 880, 120, null, C.grey);
      TX(note, 52, 310, "Re-rank evidence by stance score", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(note, 52, 340, "e* = argmax over e in E of s(e, c)  \u2014 keep the strongest supporting / refuting item", { "font-size": 13, fill: C.teal });
      TX(note, 52, 368, "Fan et al. 2020 instead generate questions and answer them; Lee et al. 2020 let BERT", { "font-size": 12, fill: C.dim });
      TX(note, 52, 386, "recall verdicts from memory \u2014 biased and unable to justify, so the survey cautions against it.", { "font-size": 12, fill: C.dim });

      return {
        update: function (t) {
          c.setAttribute("opacity", win(t, 0, 0.25));
          r.setAttribute("opacity", win(t, 0.2, 0.45));
          e.setAttribute("opacity", win(t, 0.4, 0.65));
          a1.setAttribute("opacity", win(t, 0.15, 0.3));
          a2.setAttribute("opacity", win(t, 0.35, 0.5));
          note.setAttribute("opacity", win(t, 0.6, 0.85));
        }
      };
    });

  /* ============ scene 3: verdict prediction ============ */
  step("Step 3 — Verdict prediction: verification as recognising textual entailment.",
    "FEVER labels: supported / refuted / not enough info; Liar uses 6 classes, MultiFC up to 27 label sets.",
    function (g) {
      var c = card(g, 40, 120, 280, 130, "Claim", C.teal);
      line(c, 52, 158, "\u201CI brought back 700,000 jobs.", { "font-size": 13 });
      line(c, 52, 178, "Obama and Biden brought back", { "font-size": 13 });
      line(c, 52, 198, "nothing.\u201D", { "font-size": 13 });
      line(c, 52, 226, "+ retrieved evidence", { "font-size": 12, fill: C.dim });

      var m = card(g, 370, 120, 220, 130, "RTE model", C.blue);
      line(m, 382, 158, "encode claim + evidence,", { "font-size": 13 });
      line(m, 382, 178, "predict entailment label", { "font-size": 13 });
      line(m, 382, 206, "multiple evidence:", { "font-size": 12, fill: C.dim });
      line(m, 382, 224, "concatenate or late fusion", { "font-size": 12, fill: C.dim });

      var v1 = card(g, 650, 100, 270, 46, null, C.teal);
      TX(v1, 662, 129, "Supported", { fill: C.teal, "font-size": 14, "font-weight": 700 });
      var v2 = card(g, 650, 158, 270, 52, null, C.red);
      TX(v2, 662, 183, "Refuted \u2014 \u201CFalse\u201D \u2715", { fill: C.red, "font-size": 15, "font-weight": 800 });
      TX(v2, 662, 201, "PolitiFact's verdict on the claim", { fill: C.sub, "font-size": 12 });
      var v3 = card(g, 650, 222, 270, 46, null, C.dim);
      TX(v3, 662, 251, "Not enough info (FEVER adds it)", { fill: C.sub, "font-size": 13 });

      var a1 = arrow(g, 325, 185, 363, 185, C.teal);
      var a2 = arrow(g, 595, 160, 643, 130, C.teal);
      var a3 = arrow(g, 595, 185, 643, 185, C.red);
      var a4 = arrow(g, 595, 210, 643, 240, C.dim);

      var note = card(g, 40, 300, 880, 100, null, C.grey);
      TX(note, 52, 330, "Label sets differ by task", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(note, 52, 356, "supported/refuted is preferred when evidence is used \u00b7 FEVER adds an explicit \u201Cnot enough info\u201D abstention class", { "font-size": 12 });
      TX(note, 52, 378, "journalistic scales: Liar 6 classes \u00b7 MultiFC statement-level labels range 2-27 classes \u00b7 CheckThat! ranks claims", { "font-size": 12 });

      return {
        update: function (t) {
          c.setAttribute("opacity", win(t, 0, 0.25));
          m.setAttribute("opacity", win(t, 0.2, 0.45));
          a1.setAttribute("opacity", win(t, 0.15, 0.3));
          v1.setAttribute("opacity", win(t, 0.4, 0.55));
          a2.setAttribute("opacity", win(t, 0.4, 0.55));
          v2.setAttribute("opacity", win(t, 0.55, 0.75));
          a3.setAttribute("opacity", win(t, 0.55, 0.75));
          v3.setAttribute("opacity", win(t, 0.65, 0.8));
          a4.setAttribute("opacity", win(t, 0.65, 0.8));
          note.setAttribute("opacity", win(t, 0.75, 0.95));
        }
      };
    });

  /* ============ scene 4: justification generation ============ */
  step("Step 4 — Justification: explaining WHY, not just the verdict.",
    "Three families: attention selection, reasoning rules, and generation \u2014 extractive or abstractive.",
    function (g) {
      var c1 = card(g, 40, 110, 280, 150, "1. Attention weights", C.blue);
      line(c1, 52, 148, "pick evidence sentences by", { "font-size": 13 });
      line(c1, 52, 168, "attention scores (Popat 2018)", { "font-size": 13 });
      line(c1, 52, 196, "but often unfaithful \u2715", { "font-size": 12, fill: C.red });
      line(c1, 52, 214, "(Jain & Wallace 2019):", { "font-size": 12, fill: C.dim });
      line(c1, 52, 232, "highlights \u2260 real reasons", { "font-size": 12, fill: C.dim });

      var c2 = card(g, 340, 110, 280, 150, "2. Reasoning rules", C.purple);
      line(c2, 352, 148, "Horn rules over a KB", { "font-size": 13 });
      line(c2, 352, 168, "Gad-Elrab et al. 2019", { "font-size": 13 });
      line(c2, 352, 188, "Ahmadi et al. 2019", { "font-size": 13 });
      line(c2, 352, 216, "the proof chain itself is", { "font-size": 12, fill: C.dim });
      line(c2, 352, 234, "a readable justification", { "font-size": 12, fill: C.dim });

      var c3 = card(g, 640, 110, 280, 150, "3. Generation", C.teal);
      line(c3, 652, 148, "extractive: Atanasova 2020b", { "font-size": 13 });
      line(c3, 652, 168, "abstractive: Kotonya & Toni 2020b", { "font-size": 13 });
      line(c3, 652, 196, "risk: hallucination \u2715", { "font-size": 12, fill: C.red });
      line(c3, 652, 214, "(Maynez et al. 2020) \u2014 text", { "font-size": 12, fill: C.dim });
      line(c3, 652, 232, "not supported by evidence", { "font-size": 12, fill: C.dim });

      var note = card(g, 40, 290, 880, 110, null, C.grey);
      TX(note, 52, 320, "What makes an explanation good?", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(note, 52, 346, "readability \u00b7 plausibility \u00b7 faithfulness to the evidence (Jacovi & Goldberg 2020) \u2014 only faithfulness ties the text to real sources", { "font-size": 12 });
      TX(note, 52, 368, "corrections can backfire \u2014 the backfire effect (Lewandowsky 2012) \u00b7 Kotonya & Toni 2020b built the first gold-explanation dataset", { "font-size": 12 });

      return {
        update: function (t) {
          c1.setAttribute("opacity", win(t, 0, 0.22));
          c2.setAttribute("opacity", win(t, 0.18, 0.4));
          c3.setAttribute("opacity", win(t, 0.36, 0.58));
          note.setAttribute("opacity", win(t, 0.62, 0.9));
        }
      };
    });

  /* ============ scene 5: dataset landscape ============ */
  step("Step 5 — The dataset landscape: huge on claims, poor on evidence.",
    "Survey Tables 1-3: only a few resources pair claims with evidence or explanations; sizes span 6,304 to 488,904 claims.",
    function (g) {
      var bars = [];
      bars.push(barF(g, 250, 130, 430, "VitaminC (2020)", 488904, 500000, C.teal, "488,904"));
      bars.push(barF(g, 250, 172, 430, "FEVER (2018)", 185445, 500000, C.blue, "185,445"));
      bars.push(barF(g, 250, 214, 430, "TabFact (2020)", 92283, 500000, C.purple, "92,283"));
      bars.push(barF(g, 250, 256, 430, "MultiFC (2021)", 36534, 500000, C.blue, "36,534"));
      bars.push(barF(g, 250, 298, 430, "LiAR (2020)", 12836, 500000, C.purple, "12,836"));
      bars.push(barF(g, 250, 340, 430, "PolitiTV (2019)", 6304, 500000, C.teal, "6,304"));

      var note = card(g, 40, 400, 880, 76, null, C.grey);
      TX(note, 52, 430, "Evidence \u2260 labels", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(note, 52, 454, "most datasets ship claims + verdicts only \u2014 evidence recall and justification quality stay unevaluated at scale", { "font-size": 12 });

      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            bars[i].__set(win(t, 0.04 + 0.11 * i, 0.18 + 0.11 * i));
          }
          note.setAttribute("opacity", win(t, 0.72, 0.95));
        }
      };
    });

  /* ============ scene 6: headline — the four-stage framework ============ */
  step("Step 6 — The headline: one framework, four stages, and two missing ingredients.",
    "Detection \u00b7 retrieval \u00b7 verification \u00b7 justification \u2014 with evidence recall and faithful explanations still unsolved.",
    function (g) {
      var xs = [40, 215, 390, 565, 740];
      var titles = ["Posts P", "1 \u00b7 Detect", "2 \u00b7 Retrieve", "3 \u00b7 Verify", "4 \u00b7 Justify"];
      var subs = ["tweets, debates", "check-worthy claims", "evidence docs", "verdict v", "explanation j"];
      var cols = [C.blue, C.purple, C.blue, C.teal, C.red];
      var boxes = [];
      for (var i = 0; i < 5; i++) {
        var b = card(g, xs[i], 106, 155, 64, null, cols[i]);
        TX(b, xs[i] + 12, 132, titles[i], { fill: cols[i], "font-size": 14, "font-weight": 800 });
        TX(b, xs[i] + 12, 154, subs[i], { fill: C.sub, "font-size": 11.5 });
        boxes.push(b);
        if (i > 0) {
          var ar = arrow(g, xs[i] - 22, 138, xs[i] - 4, 138, C.dim);
          boxes.push(ar);
        }
      }

      var k1 = card(g, 40, 216, 280, 150, "Converged on four stages", C.teal);
      line(k1, 52, 254, "every tool, dataset and paper", { "font-size": 12.5 });
      line(k1, 52, 274, "in the survey maps onto the", { "font-size": 12.5 });
      line(k1, 52, 294, "same detect \u2192 retrieve \u2192 verify", { "font-size": 12.5 });
      line(k1, 52, 314, "\u2192 justify pipeline (\u00a72)", { "font-size": 12.5 });

      var k2 = card(g, 340, 216, 280, 150, "Two gaps remain", C.purple);
      line(k2, 352, 254, "most datasets ship claims +", { "font-size": 12.5 });
      line(k2, 352, 274, "labels only \u2014 no evidence,", { "font-size": 12.5 });
      line(k2, 352, 294, "no explanations; Kotonya &", { "font-size": 12.5 });
      line(k2, 352, 314, "Toni 2020b: first gold set", { "font-size": 12.5 });

      var k3 = card(g, 640, 216, 280, 150, "Beware shortcuts", C.red);
      line(k3, 652, 254, "FEVER models exploit claim", { "font-size": 12.5 });
      line(k3, 652, 274, "words (Schuster 2019);", { "font-size": 12.5 });
      line(k3, 652, 294, "parametric recall is biased", { "font-size": 12.5 });
      line(k3, 652, 314, "and un-justifiable (Lee 2020)", { "font-size": 12.5 });

      var hl = card(g, 40, 400, 880, 70, null, C.grey);
      TX(hl, 52, 430, "\u201cThe field now shares one framework \u2014 the work is evidence, faithfulness, and scale.\u201d", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(hl, 52, 452, "Guo, Schlichtkrull & Vlachos, A Survey on Automated Fact-Checking, TACL 2022", { fill: C.dim, "font-size": 12 });

      return {
        update: function (t) {
          for (var i = 0; i < boxes.length; i++) {
            boxes[i].setAttribute("opacity", win(t, 0.02 + 0.045 * i, 0.14 + 0.045 * i));
          }
          k1.setAttribute("opacity", win(t, 0.28, 0.5));
          k2.setAttribute("opacity", win(t, 0.42, 0.64));
          k3.setAttribute("opacity", win(t, 0.56, 0.78));
          hl.setAttribute("opacity", win(t, 0.74, 0.96));
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;overflow:hidden";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", null, svg);
    var mk = S("marker", {
      id: "fcsArr", viewBox: "0 0 10 10", refX: 9, refY: 5,
      markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"
    }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);

    TX(svg, 40, 54, "A Survey on Automated Fact-Checking", { fill: C.ink, "font-size": 17, "font-weight": 800 });
    TX(svg, 40, 84, "Guo, Schlichtkrull & Vlachos \u2014 TACL 2022 \u2014 claim detection \u00b7 evidence retrieval \u00b7 verdict \u00b7 justification", { "font-size": 15 });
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