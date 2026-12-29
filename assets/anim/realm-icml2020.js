/* realm-icml2020 — animated paper explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/electra-iclr2020.js and assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/realm-icml2020.js"></script>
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

  /* ---------- palette (same as the paper animations) ---------- */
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

  /* ============ scene 1 — closed book vs open book ============ */
  step("BERT memorizes knowledge in its weights. REALM opens a book: fetch Wikipedia before answering.",
    "knowledge moves outside the network — a learned retriever searches ~13M Wikipedia chunks at prediction time",
    function (g) {
      /* left panel: closed book */
      TX(g, 60, 130, "closed book — BERT", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var wb = S("rect", { x: 60, y: 148, width: 300, height: 120, rx: 10, fill: "#161b22", stroke: C.line, opacity: 0 }, g);
      var wt = TX(g, 210, 180, "weights θ  (110M params)", { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var wq = TX(g, 210, 208, "\u201cWhere was Obama born?\u201d", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var wa = TX(g, 210, 240, "guess from memory → sometimes wrong", { "font-size": 14, "text-anchor": "middle", fill: C.red, opacity: 0 });

      /* right panel: open book */
      TX(g, 540, 130, "open book — REALM", { "font-size": 17, "font-weight": 700, fill: C.teal });
      var qb = S("rect", { x: 540, y: 148, width: 180, height: 44, rx: 8, fill: "#16231f", stroke: C.teal, opacity: 0 }, g);
      var qt = TX(g, 630, 176, "query embed  q(x;θ)", { "font-size": 14, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var ab = S("rect", { x: 540, y: 216, width: 180, height: 44, rx: 8, fill: "#101a26", stroke: C.blue, opacity: 0 }, g);
      var at = TX(g, 630, 238, "MIPS index", { "font-size": 14, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      var at2 = TX(g, 630, 254, "13M cached chunks", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var db = S("rect", { x: 760, y: 148, width: 140, height: 112, rx: 8, fill: "#1a222c", stroke: C.orange, opacity: 0 }, g);
      var dt = TX(g, 830, 172, "top-8 docs", { "font-size": 14, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      var d1 = TX(g, 830, 196, "Wikipedia: Hawaii", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var d2 = TX(g, 830, 216, "+ null doc ∅", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var d3 = TX(g, 830, 240, "answer read from", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var d4 = TX(g, 830, 254, "the page, not memory", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var ar1 = S("path", { d: "M722 170 L756 170", stroke: C.teal, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      var ar2 = S("path", { d: "M722 238 L740 238 L740 210 L756 210", stroke: C.blue, "stroke-width": 2, fill: "none", opacity: 0 }, g);

      var note = TX(g, 60, 320, "The retriever is trained by the SAME language-modeling loss — nobody labels which document is \u201ccorrect\u201d.",
        { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 });
      var note2 = TX(g, 60, 348, "Document z is a latent variable: maximize the marginal likelihood over retrievals.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "Wikipedia docs in corpus" },
        { x: 480, c: C.teal, label: "docs fetched per prediction" },
        { x: 780, c: C.orange, label: "REALM params (330M)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          wb.setAttribute("opacity", clamp(e * 6, 0, 1));
          wt.setAttribute("opacity", clamp(e * 6 - 1, 0, 1));
          wq.setAttribute("opacity", clamp(e * 6 - 2, 0, 1));
          wa.setAttribute("opacity", clamp(e * 6 - 3, 0, 1));
          qb.setAttribute("opacity", clamp(e * 6 - 1, 0, 1));
          qt.setAttribute("opacity", clamp(e * 6 - 2, 0, 1));
          ab.setAttribute("opacity", clamp(e * 6 - 2, 0, 1));
          at.setAttribute("opacity", clamp(e * 6 - 3, 0, 1));
          at2.setAttribute("opacity", clamp(e * 6 - 3, 0, 1));
          ar1.setAttribute("opacity", clamp(e * 6 - 3, 0, 1));
          ar2.setAttribute("opacity", clamp(e * 6 - 4, 0, 1));
          db.setAttribute("opacity", clamp(e * 6 - 4, 0, 1));
          dt.setAttribute("opacity", clamp(e * 6 - 4, 0, 1));
          d1.setAttribute("opacity", clamp(e * 6 - 5, 0, 1));
          d2.setAttribute("opacity", clamp(e * 6 - 5, 0, 1));
          d3.setAttribute("opacity", clamp(e * 6 - 5, 0, 1));
          d4.setAttribute("opacity", clamp(e * 6 - 5, 0, 1));
          note.setAttribute("opacity", clamp(e * 3 - 1.5, 0, 1));
          note2.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          ctr.set(["13M", "top-8 + ∅", "330M"]);
        }
      };
    });

  /* ============ scene 2 — salient span masking ============ */
  step("Pre-train on KNOWLEDGE-SEEKING holes: mask entities and dates, not random words.",
    "salient-span masking: mask entity mentions (CoNLL-2003 NER tagger) and dates (regex) — recall@5 jumps 26.1 → 38.5 (Table 2)",
    function (g) {
      var toks = ["The", "first", "US", "President", "born", "in", "Honolulu,", "Hawaii", "was", "Barack", "Obama", "."];
      var salient = { 2: 1, 3: 1, 6: 1, 7: 1, 9: 1, 10: 1 };
      var i, els = [];
      TX(g, 60, 130, "a knowledge-seeking example (spans marked by NER + date regex)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var x0 = 50, w = 138, i2 = 0;
      for (i = 0; i < toks.length; i++) {
        var x = x0 + (i2++) * w + (i > 8 ? w * 0.06 : 0);
        if (i > 10) x = x0 + 10 * w + 80;
        var m = salient[i];
        els.push(S("rect", { x: x, y: 148, width: m ? 128 : 120, height: 40, rx: 8, fill: m ? C.orange : "#1a222c", stroke: m ? C.orange : C.line, opacity: 0 }, g));
        els.push(TX(g, x + (m ? 64 : 60), 174, m ? "[M]" : toks[i], {
          "font-size": 13, "text-anchor": "middle",
          fill: m ? "#0e1217" : C.sub, "font-weight": m ? 700 : 400, opacity: 0
        }));
      }
      var leg = TX(g, 60, 226, "orange = salient span (entity / date) → mask it;  the answer must now be FOUND, not recalled.",
        { "font-size": 15, fill: C.dim, opacity: 0 });

      /* comparison: uniform vs span masking */
      TX(g, 60, 276, "why it matters — recall@5 of retrieved gold docs (Table 2)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var rows = [["uniform random masking", 24.2, C.grey], ["random spans", 26.1, C.blue], ["salient spans (REALM)", 38.5, C.teal]];
      var bars = [], labs = [];
      for (i = 0; i < rows.length; i++) {
        bars.push(S("rect", { x: 300, y: 292 + i * 30, width: 0, height: 20, rx: 5, fill: rows[i][2] }, g));
        labs.push(TX(g, 292, 307 + i * 30, rows[i][0], { "font-size": 13, "text-anchor": "end", fill: C.sub }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "masked tokens per example" },
        { x: 480, c: C.teal, label: "recall@5, salient spans" },
        { x: 780, c: C.grey, label: "recall@5, uniform" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i3;
          for (i3 = 0; i3 < els.length; i3++) els[i3].setAttribute("opacity", clamp(e * 24 - i3, 0, 1));
          leg.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          for (i3 = 0; i3 < bars.length; i3++) bars[i3].setAttribute("width", ease(clamp(e * 3 - 1 - i3 * 0.4, 0, 1)) * rows[i3][1] * 14);
          ctr.set(["entities+dates", "38.5", "24.2"]);
        }
      };
    });

  /* ============ scene 3 — MIPS retrieval ============ */
  step("The query embedding searches ~13M cached chunk embeddings — maximum inner-product search, top-8 only.",
    "p(z|x) ∝ exp(q(x;θ)·k(z;θ)): BERT_CLS of the query dot-scores every cached chunk in one MIPS pass",
    function (g) {
      TX(g, 60, 130, "one retrieval pass", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* query box */
      var qb = S("rect", { x: 60, y: 150, width: 220, height: 90, rx: 10, fill: "#16231f", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 170, 178, "question x", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var qe = TX(g, 170, 204, "q = BERT_CLS(x)", { "font-size": 15, "text-anchor": "middle", fill: C.teal, "font-weight": 700, opacity: 0 });
      TX(g, 170, 228, "+ projection W_q", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });

      /* corpus grid */
      TX(g, 340, 140, "MIPS index — cached embeddings of 13M Wikipedia chunks", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var dots = [], i;
      for (i = 0; i < 84; i++) {
        var cx = 340 + (i % 21) * 27, cy = 158 + Math.floor(i / 21) * 30;
        dots.push(S("circle", { cx: cx, cy: cy, r: 5, fill: C.grey, opacity: 0 }, g));
      }
      var hot = [4, 9, 17, 22, 33, 41, 58, 63];
      var hotEls = [];
      for (i = 0; i < hot.length; i++) {
        var hi = hot[i], hx = 340 + (hi % 21) * 27, hy = 158 + Math.floor(hi / 21) * 30;
        hotEls.push(S("circle", { cx: hx, cy: hy, r: 7, fill: C.orange, opacity: 0 }, g));
      }
      var ar = S("path", { d: "M282 195 C300 195 310 190 330 190", stroke: C.teal, "stroke-width": 2, fill: "none", opacity: 0 }, g);

      /* scores */
      TX(g, 340, 290, "top-8 chunks by inner product", { "font-size": 14, "font-weight": 700, fill: C.orange });
      var sc = [["doc 17", 0.31, C.teal], ["doc 42", 0.24, C.teal], ["doc 103", 0.18, C.blue], ["doc 8", 0.09, C.grey], ["∅ null doc", 0.12, C.purple]];
      var bars = [], i2, lx;
      for (i2 = 0; i2 < sc.length; i2++) {
        lx = 340 + sc[i2][1] * 800 + 8;
        bars.push(S("rect", { x: 340, y: 302 + i2 * 22, width: 0, height: 14, rx: 4, fill: sc[i2][2] }, g));
        bars.push(TX(g, lx, 313 + i2 * 22, sc[i2][0] + "  " + sc[i2][1].toFixed(2), { "font-size": 12, fill: C.sub, opacity: 0 }));
      }
      var nul = TX(g, 620, 402, "∅ = null doc: escape hatch when no page helps", { "font-size": 12, fill: C.purple, opacity: 0 });
      var eq = TX(g, 60, 285, "p(z|x) ∝ softmax(q·k)", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      var eq2 = TX(g, 60, 306, "(only top-8 + ∅ are read)", { "font-size": 12, fill: C.dim, opacity: 0 });

      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "chunks indexed" },
        { x: 480, c: C.orange, label: "docs read per step" },
        { x: 780, c: C.purple, label: "index refresh cadence" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i3;
          qb.setAttribute("opacity", clamp(e * 6, 0, 1));
          qe.setAttribute("opacity", clamp(e * 6 - 1, 0, 1));
          ar.setAttribute("opacity", clamp(e * 4 - 1, 0, 1));
          for (i3 = 0; i3 < dots.length; i3++) dots[i3].setAttribute("opacity", clamp(e * 12 - i3 * 0.1, 0, 1));
          for (i3 = 0; i3 < hotEls.length; i3++) hotEls[i3].setAttribute("opacity", clamp(e * 4 - 2 - i3 * 0.1, 0, 1));
          for (i3 = 0; i3 < bars.length; i3 += 2) {
            var bi = i3 / 2;
            bars[i3].setAttribute("width", ease(clamp(e * 3 - 1.5 - bi * 0.3, 0, 1)) * sc[bi][1] * 800);
            bars[i3 + 1].setAttribute("opacity", clamp(e * 3 - 1.5 - bi * 0.3, 0, 1));
          }
          nul.setAttribute("opacity", clamp(e * 3 - 2.5, 0, 1));
          eq.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          eq2.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          ctr.set(["13M", "8 + ∅", "~500 steps"]);
        }
      };
    });

  /* ============ scene 4 — joint reading, marginal likelihood ============ */
  step("The encoder reads question + all documents at once; each masked token is scored under every document.",
    "p(y|x) = Σ_z p(y|z,x)·p(z|x): the loss is evaluated once per candidate document, then summed with retrieval weights",
    function (g) {
      TX(g, 60, 130, "one masked position, many candidate documents", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* question strip */
      var qs = S("rect", { x: 60, y: 150, width: 360, height: 44, rx: 8, fill: "#16231f", stroke: C.teal, opacity: 0 }, g);
      TX(g, 240, 178, "\u201cBarack Obama was born in [M]?\u201d", { "font-size": 14, "text-anchor": "middle", fill: C.teal, opacity: 0 });

      /* encoder box */
      var eb = S("rect", { x: 460, y: 138, width: 160, height: 68, rx: 10, fill: "#101a26", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 540, 166, "BERT encoder φ", { "font-size": 15, "text-anchor": "middle", fill: C.blue, "font-weight": 700, opacity: 0 });
      TX(g, 540, 190, "joint attention", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var a1 = S("path", { d: "M422 172 L456 172", stroke: C.teal, "stroke-width": 2, fill: "none", opacity: 0 }, g);

      /* candidate rows */
      TX(g, 60, 236, "score p(y | z, x) for each candidate:", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var rows = [["∅ (null)", 1.0, C.purple, "p(z|x) = 0.129"], ["doc 17 — Hawaii page", 1.0, C.teal, "p(z|x) = 0.004"], ["doc 42 — Kenya page", 0.129, C.grey, "p(z|x) = 0.004"], ["…6 more docs", 0.1, C.grey, "p(z|x) small"]];
      var bars = [], labs = [], i;
      for (i = 0; i < rows.length; i++) {
        bars.push(S("rect", { x: 300, y: 250 + i * 32, width: 0, height: 20, rx: 5, fill: rows[i][2] }, g));
        labs.push(TX(g, 292, 265 + i * 32, rows[i][0], { "font-size": 13, "text-anchor": "end", fill: C.sub }));
        labs.push(TX(g, 640, 265 + i * 32, rows[i][3], { "font-size": 12, fill: C.dim, opacity: 0 }));
      }
      var note = TX(g, 60, 400, "gold-doc probability is 1.0 vs 0.129 without retrieval — the page carries the answer.",
        { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });

      var ctr = makeCounters(g, [
        { x: 180, c: C.purple, label: "p(y|z,x) with gold doc" },
        { x: 480, c: C.grey, label: "p(y|z,x) closed-book BERT" },
        { x: 780, c: C.teal, label: "documents scored" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          qs.setAttribute("opacity", clamp(e * 6, 0, 1));
          a1.setAttribute("opacity", clamp(e * 6 - 1, 0, 1));
          eb.setAttribute("opacity", clamp(e * 6 - 1, 0, 1));
          for (i2 = 0; i2 < bars.length; i2 += 2) {
            var bi = i2 / 2;
            bars[i2].setAttribute("width", ease(clamp(e * 3 - 1 - bi * 0.3, 0, 1)) * rows[bi][1] * 320);
            bars[i2 + 1].setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          }
          note.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          ctr.set(["1.0", "1.1×10⁻¹⁴", "8 + ∅"]);
        }
      };
    });

  /* ============ scene 5 — the gradient rewards good pages ============ */
  step("Backprop through retrieval: pages that beat the expected answer probability get pulled up, others down.",
    "∇log p(y|x) = Σ_z r(z)·∇f(x,z) with r(z) = [p(y|z,x)/p(y|x) − 1]·p(z|x) — exact credit assignment, zero labels",
    function (g) {
      TX(g, 60, 130, "the credit r(z) for each retrieved document", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* formula card */
      var fb = S("rect", { x: 60, y: 150, width: 460, height: 110, rx: 10, fill: "#161b22", stroke: C.line, opacity: 0 }, g);
      TX(g, 290, 182, "r(z) = [ p(y|z,x) / p(y|x) − 1 ] · p(z|x)", { "font-size": 19, "text-anchor": "middle", fill: C.ink, "font-weight": 700, opacity: 0 });
      TX(g, 290, 212, "did this page make the answer MORE likely than we expected?", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 290, 238, "more than expected → r > 0 → retrieve it more;  less → r < 0", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });

      /* sign chart */
      TX(g, 580, 150, "worked example", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var rows = [["doc 17 (Hawaii)", "+", C.teal, "answer got likelier"], ["doc 42 (Kenya)", "−", C.red, "answer got less likely"], ["∅ null", "small", C.purple, "no page helped"]];
      var els = [], i;
      for (i = 0; i < rows.length; i++) {
        els.push(TX(g, 580, 182 + i * 34, rows[i][0], { "font-size": 14, fill: C.sub, opacity: 0 }));
        els.push(TX(g, 730, 182 + i * 34, "r = " + rows[i][1], { "font-size": 15, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
        els.push(TX(g, 730, 182 + i * 34 + 14, "", { opacity: 0 }));
        els.push(TX(g, 580, 182 + i * 34 + 14, rows[i][3], { "font-size": 11, fill: C.dim, opacity: 0 }));
      }
      var upd = TX(g, 60, 300, "Both sides learn: θ (retriever) and φ (encoder) update from the SAME loss step.",
        { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
      var upd2 = TX(g, 60, 328, "After millions of steps the retriever finds useful pages with no supervision about pages.",
        { "font-size": 15, fill: C.sub, opacity: 0 });

      /* cold start note */
      var cs = TX(g, 60, 372, "Cold-start fix: warm-start θ from the Inverse Cloze Task (retrieval self-supervised on BERT).",
        { "font-size": 14, fill: C.orange, opacity: 0 });

      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "retriever params θ" },
        { x: 480, c: C.blue, label: "encoder params φ" },
        { x: 780, c: C.orange, label: "retrieval labels needed" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          fb.setAttribute("opacity", clamp(e * 6, 0, 1));
          for (i2 = 0; i2 < els.length; i2++) els[i2].setAttribute("opacity", clamp(e * 10 - i2, 0, 1));
          upd.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          upd2.setAttribute("opacity", clamp(e * 3 - 1.5, 0, 1));
          cs.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          ctr.set(["110M", "110M", "0"]);
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Fine-tuned on open-domain QA: 330M REALM beats every prior system, including T5-11B, by 4-16% absolute.",
    "Exact Match (Table 1) — REALM at 330M: NQ-Open 39.2 · WebQ 40.2 · CuratedTrec 46.8",
    function (g) {
      TX(g, 60, 128, "open-domain QA — Exact Match (Table 1)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var rows = [
        ["T5-11B", 34.5, 37.4, C.grey, "11,318M"],
        ["ORQA (prior SOTA)", 33.3, 36.4, C.blue, "330M"],
        ["PathRetriever", 32.6, 30.2, C.grey, "110M"],
        ["REALM (ours)", 39.2, 40.2, C.teal, "330M"]
      ];
      var bars = [], rectVals = [], i, j;
      for (i = 0; i < rows.length; i++) {
        var y = 150 + i * 56;
        bars.push(TX(g, 60, y, rows[i][0], { "font-size": 14, fill: rows[i][3] === C.teal ? C.ink : C.sub, "font-weight": rows[i][3] === C.teal ? 700 : 400 }));
        for (j = 0; j < 2; j++) {
          var v = rows[i][1 + j];
          rectVals.push({ el: S("rect", { x: 260, y: y - 14 + j * 18, width: 0, height: 13, rx: 4, fill: j === 0 ? C.teal : C.blue, opacity: rows[i][3] === C.teal ? 1 : 0.55 }, g), v: v });
          bars.push(rectVals[rectVals.length - 1].el);
          bars.push(TX(g, 260 + v * 8.5 + 8, y - 3 + j * 18, v.toFixed(1), { "font-size": 12, "font-weight": 700, fill: rows[i][3] === C.teal ? C.ink : C.sub, opacity: 0 }));
        }
      }
      var leg = TX(g, 640, 128, "teal = NQ-Open · blue = WebQuestions", { "font-size": 12, fill: C.dim });

      /* CuratedTrec spotlight */
      var ct = TX(g, 640, 170, "CuratedTrec (factoid, no context):", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var ct2 = TX(g, 640, 196, "REALM 46.8  vs  DrQA 25.7  (+21.1)", { "font-size": 16, "font-weight": 800, fill: C.orange, opacity: 0 });
      var ct3 = TX(g, 640, 222, "retrieval shines when the answer is a bare fact", { "font-size": 13, fill: C.sub, opacity: 0 });

      var ab = TX(g, 60, 392, "Ablation (Table 2): full REALM 38.2 EM — swap retrievers or masks and it collapses.", { "font-size": 14, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "NQ-Open exact match" },
        { x: 480, c: C.blue, label: "WebQuestions exact match" },
        { x: 780, c: C.orange, label: "CuratedTrec exact match" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < bars.length; i2++) bars[i2].setAttribute("opacity", clamp(e * 24 - i2, 0, 1));
          for (i2 = 0; i2 < rectVals.length; i2++) rectVals[i2].el.setAttribute("width", ease(clamp(e * 2 - i2 * 0.05, 0, 1)) * rectVals[i2].v * 8.5);
          ct2.setAttribute("opacity", clamp(e * 3 - 1.5, 0, 1));
          ct3.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          ctr.set(["39.2", "40.2", "46.8"]);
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
    TX(svg, 40, 54, "How REALM teaches a model to look things up", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A learned retriever fetches Wikipedia during pre-training — the LM gradient alone teaches it what to fetch.", { "font-size": 17, fill: C.sub });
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