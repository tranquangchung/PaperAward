/* bart-acl2020 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/albert-iclr2020.js and assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/bart-acl2020.js"></script>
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

  /* row of token pills; returns node refs */
  function pillRow(g, x, y, words, opts) {
    opts = opts || {};
    var out = [], i, cx = x;
    for (i = 0; i < words.length; i++) {
      var w = words[i], mask = w === "[MASK]";
      var wpx = Math.max(30, w.length * 9 + 14);
      var r = S("rect", { x: cx, y: y, width: wpx, height: 30, rx: 7,
        fill: mask ? "#3d2233" : "#1a222c",
        stroke: mask ? C.red : C.grey, "stroke-width": 1.5, opacity: 0 }, g);
      var t = TX(g, cx + wpx / 2, y + 20, w, { "font-size": 14, "text-anchor": "middle",
        fill: mask ? C.red : (opts.ink ? C.ink : C.sub), "font-weight": mask ? 800 : 500, opacity: 0 });
      out.push({ r: r, t: t, w: wpx });
      cx += wpx + 6;
    }
    return out;
  }

  /* ============ scene 1 — corrupt the document ============ */
  step("BART corrupts a document two ways at once: shuffle sentences, then collapse each span into ONE [MASK].",
    "Figure 2: token masking, deletion, infilling, permutation and rotation can be composed",
    function (g) {
      TX(g, 60, 126, "Original document (target x)", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var orig = pillRow(g, 60, 140, ["The", "quick", "brown", "fox", "jumps", "over", "the", "lazy", "dog", "."]);
      TX(g, 60, 216, "After noising (input x̃): sentence permutation + text infilling", { "font-size": 16, "font-weight": 700, fill: C.orange });
      var noised = pillRow(g, 60, 230, ["[MASK]", "quick", "[MASK]", "jumps", "over", "the", "lazy", "dog", "."]);
      /* span brackets on the original: span1 = "The", span2 = "brown fox" */
      var br1 = S("path", { d: "M 60 178 L 60 190 L 101 190 L 101 178", stroke: C.red, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      var br2 = S("path", { d: "M 163 178 L 163 190 L 259 190 L 259 178", stroke: C.red, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      TX(g, 80, 208, "span 1", { "font-size": 12, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 211, 208, "span 2", { "font-size": 12, "text-anchor": "middle", fill: C.red, opacity: 0 });
      var arr = S("path", { d: "M 300 172 L 300 222", stroke: C.dim, "stroke-width": 2, fill: "none",
        "marker-end": "url(#arrB)", opacity: 0 }, g);
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "arrB", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
      TX(g, 60, 320, "10 tokens in, 9 out — two whole spans became two single [MASK] tokens.", { "font-size": 16, fill: C.sub, opacity: 0 });
      TX(g, 60, 348, "The decoder must guess 'The … fox' content from everything else in the document.", { "font-size": 14, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "original tokens" },
        { x: 480, c: C.orange, label: "noised tokens" },
        { x: 780, c: C.red, label: "spans → masks" }
      ]);
      return {
        update: function (t) {
          var e0 = clamp(t * 4, 0, 1), e1 = clamp(t * 4 - 1, 0, 1), e2 = clamp(t * 4 - 2, 0, 1), e3 = clamp(t * 4 - 3, 0, 1);
          var i;
          for (i = 0; i < orig.length; i++) {
            orig[i].r.setAttribute("opacity", e0); orig[i].t.setAttribute("opacity", e0);
          }
          br1.setAttribute("opacity", e1); br2.setAttribute("opacity", e1);
          arr.setAttribute("opacity", e1);
          for (i = 0; i < noised.length; i++) {
            noised[i].r.setAttribute("opacity", e2); noised[i].t.setAttribute("opacity", e2);
          }
          ctr.set([String(Math.round(10 * ease(e0))), String(Math.round(9 * ease(e2))), String(Math.round(2 * ease(e1)))]);
        }
      };
    });

  /* ============ scene 2 — why one mask per span ============ */
  step("One mask per arbitrary-length span: the model must infer whole phrases, not memorize single words.",
    "Table 1: text infilling wins on every benchmark — SQuAD F1 90.8, ELI5 PPL 24.26",
    function (g) {
      TX(g, 60, 126, "BERT-style token masking (toy numbers)", { "font-size": 16, "font-weight": 700, fill: C.red });
      var tm = pillRow(g, 60, 140, ["The", "quick", "[MASK]", "[MASK]", "[MASK]", "[MASK]"]);
      TX(g, 60, 200, "4 masks hide the 4-word span — each guess is local", { "font-size": 13, fill: C.dim });
      TX(g, 60, 246, "BART text infilling (same span)", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var ti = pillRow(g, 60, 260, ["The", "quick", "[MASK]", "the", "lazy", "dog", "."]);
      TX(g, 60, 320, "1 mask hides the same 4 words — one guess needs global context", { "font-size": 13, fill: C.dim });
      /* span-count formula card */
      S("rect", { x: 560, y: 130, width: 340, height: 210, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 580, 166, "How BART samples spans", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 580, 200, "m ~ Poisson(λ = 3)", { "font-size": 19, "font-weight": 800, fill: C.teal });
      TX(g, 580, 228, "≈ 3 spans per document on average", { "font-size": 13, fill: C.sub });
      TX(g, 580, 258, "each span sᵢ → one [MASK]", { "font-size": 16, fill: C.orange });
      TX(g, 580, 288, "mask 30% of tokens overall", { "font-size": 13, fill: C.sub });
      TX(g, 580, 318, "(toy numbers, paper §3.2)", { "font-size": 12, fill: C.dim });
      /* bar comparison: words hidden per mask */
      TX(g, 580, 372, "masks needed for the same 4-word span", { "font-size": 14, fill: C.sub });
      var b1 = S("rect", { x: 580, y: 382, width: 0, height: 16, rx: 4, fill: C.red }, g);
      var b2 = S("rect", { x: 580, y: 404, width: 0, height: 16, rx: 4, fill: C.teal }, g);
      var l1 = TX(g, 710, 395, "token masking: 4", { "font-size": 13, fill: C.sub, opacity: 0 });
      var l2 = TX(g, 620, 417, "infilling: 1", { "font-size": 13, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          var e0 = clamp(t * 3, 0, 1), e1 = clamp(t * 3 - 1, 0, 1), e2 = clamp(t * 3 - 2, 0, 1), i;
          for (i = 0; i < tm.length; i++) { tm[i].r.setAttribute("opacity", e0); tm[i].t.setAttribute("opacity", e0); }
          for (i = 0; i < ti.length; i++) { ti[i].r.setAttribute("opacity", e1); ti[i].t.setAttribute("opacity", e1); }
          b1.setAttribute("width", 120 * e2); b2.setAttribute("width", 30 * ease(clamp(t * 3 - 1.6, 0, 1)));
          l1.setAttribute("opacity", e2); l2.setAttribute("opacity", clamp(t * 3 - 1.8, 0, 1));
        }
      };
    });

  /* ============ scene 3 — encoder-decoder reconstruction ============ */
  step("A bidirectional encoder reads the whole corruption; a left-to-right decoder rewrites the original.",
    "standard Transformer, GeLU, init N(0, 0.02); ~10% more parameters than BERT",
    function (g) {
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "arrC", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.blue }, mk);
      /* encoder box */
      S("rect", { x: 70, y: 150, width: 250, height: 150, rx: 12, fill: "#12352c", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 195, 195, "Encoder", { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(g, 195, 222, "sees ALL positions at once", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, 195, 244, "6+6 layers, hidden 768 (base)", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      /* decoder box */
      S("rect", { x: 620, y: 150, width: 250, height: 150, rx: 12, fill: "#16273d", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 745, 195, "Decoder", { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: C.blue });
      TX(g, 745, 222, "left-to-right, masked self-attn", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, 745, 244, "writes the original document", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      /* cross attention arrow */
      var ca = S("path", { d: "M 325 225 L 612 225", stroke: C.purple, "stroke-width": 3, fill: "none",
        "marker-end": "url(#arrC)", opacity: 0 }, g);
      var cat = TX(g, 468, 208, "cross-attention", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      /* input row under encoder */
      var inRow = pillRow(g, 90, 340, ["The", "[MASK]", "brown", "jumps", "[MASK]", "."]);
      TX(g, 195, 400, "x̃ (corrupted input)", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      /* decoder output tokens appear one at a time */
      var outWords = ["The", "quick", "brown", "fox", "jumps", "over"];
      var outPills = pillRow(g, 560, 340, outWords);
      TX(g, 745, 400, "x (original, generated token by token)", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var inArrows = [], i;
      for (i = 0; i < inRow.length; i++) {
        inArrows.push(S("line", { x1: inRow[i].r.getAttribute("x"), y1: 336, x2: inRow[i].r.getAttribute("x"),
          y2: 304, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      }
      return {
        update: function (t) {
          var e0 = clamp(t * 3, 0, 1), e1 = clamp(t * 3 - 1, 0, 1), e2 = clamp(t * 3 - 2, 0, 1), i;
          for (i = 0; i < inRow.length; i++) {
            inRow[i].r.setAttribute("opacity", e0); inRow[i].t.setAttribute("opacity", e0);
            inArrows[i].setAttribute("opacity", e0 * 0.8);
          }
          ca.setAttribute("opacity", e1); cat.setAttribute("opacity", e1);
          var shown = Math.floor(ease(e2) * outPills.length);
          for (i = 0; i < outPills.length; i++) {
            outPills[i].r.setAttribute("opacity", i < shown ? 1 : 0.12);
            outPills[i].t.setAttribute("opacity", i < shown ? 1 : 0.12);
          }
        }
      };
    });

  /* ============ scene 4 — ablation: which corruption wins ============ */
  step("Same model, same budget, 11 corruptions: text infilling wins on understanding AND generation.",
    "Table 1: base BART (6+6 layers, 1M steps) trained with each objective, then fine-tuned",
    function (g) {
      var rows = [
        { name: "MLM (BERT-style)", f1: 90.0, ppl: 24.77, c: C.grey },
        { name: "LM (GPT-style)", f1: 76.7, ppl: 21.40, c: C.grey },
        { name: "BART token masking", f1: 90.4, ppl: 25.05, c: C.blue },
        { name: "BART text infilling", f1: 90.8, ppl: 24.26, c: C.teal },
        { name: "infilling + sent. shuffle", f1: 90.8, ppl: 24.17, c: C.orange }
      ];
      TX(g, 60, 126, "SQuAD v1.1 F1 (higher is better)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var bars = [], i, y = 150;
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, y + 18, rows[i].name, { "font-size": 14, fill: C.sub });
        bars.push({
          r: S("rect", { x: 280, y: y, width: 0, height: 24, rx: 5, fill: rows[i].c, opacity: 0.9 }, g),
          v: TX(g, 290, y + 17, "", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 })
        });
        y += 36;
      }
      /* scale: x = 280 + (f1-70)/25 * 560 */
      var el = TX(g, 60, 360, "ELI5 perplexity (lower is better):", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      var pl = TX(g, 60, 388, "MLM 24.77 · token masking 25.05 · text infilling 24.26 · +shuffling 24.17", { "font-size": 14, fill: C.sub, opacity: 0 });
      var note = TX(g, 60, 424, "Document rotation collapses generation (PPL 53.69) — order matters less than span coverage.", { "font-size": 14, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e0 = clamp(t * 2.2, 0, 1), e1 = clamp(t * 2.2 - 1.2, 0, 1), i;
          for (i = 0; i < bars.length; i++) {
            var f = ease(clamp(t * 2.6 - i * 0.28, 0, 1));
            bars[i].r.setAttribute("width", (rows[i].f1 - 70) / 25 * 560 * f);
            bars[i].v.setAttribute("opacity", f);
            bars[i].v.textContent = (rows[i].f1 * f).toFixed(1);
            bars[i].v.setAttribute("x", 290 + (rows[i].f1 - 70) / 25 * 560 * f);
          }
          el.setAttribute("opacity", e0); pl.setAttribute("opacity", e1); note.setAttribute("opacity", e1);
        }
      };
    });

  /* ============ scene 5 — one pretrained model, two fine-tunes ============ */
  step("Fine-tuning is cheap to adapt: classification reads the last decoder state; translation swaps in a new encoder.",
    "Figure 3: same BART weights, different heads — no architecture changes needed",
    function (g) {
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "arrD", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.blue }, mk);
      /* (a) classification */
      TX(g, 60, 130, "(a) Classification", { "font-size": 17, "font-weight": 700, fill: C.teal });
      S("rect", { x: 60, y: 150, width: 130, height: 70, rx: 10, fill: "#12352c", stroke: C.teal }, g);
      TX(g, 125, 190, "Encoder", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      S("rect", { x: 240, y: 150, width: 130, height: 70, rx: 10, fill: "#16273d", stroke: C.blue }, g);
      TX(g, 305, 190, "Decoder", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.blue });
      S("path", { d: "M 192 185 L 236 185", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arrD)", fill: "none" }, g);
      var same = S("path", { d: "M 125 224 Q 125 260 305 260 Q 305 240 305 226", stroke: C.purple, "stroke-width": 2, fill: "none",
        "marker-end": "url(#arrD)", opacity: 0 }, g);
      TX(g, 170, 282, "same input also fed to decoder", { "font-size": 12, fill: C.purple, opacity: 0 });
      S("path", { d: "M 372 185 L 420 185", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arrD)", fill: "none" }, g);
      var cls = S("rect", { x: 424, y: 160, width: 110, height: 50, rx: 10, fill: "#3d2233", stroke: C.red, opacity: 0 }, g);
      var lab = TX(g, 479, 190, "label", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.red, opacity: 0 });
      /* (b) translation */
      TX(g, 620, 130, "(b) Translation", { "font-size": 17, "font-weight": 700, fill: C.orange });
      S("rect", { x: 620, y: 250, width: 120, height: 60, rx: 10, fill: "#3d2f1a", stroke: C.orange }, g);
      TX(g, 680, 285, "new encoder", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      S("rect", { x: 790, y: 150, width: 130, height: 160, rx: 10, fill: "#16273d", stroke: C.blue }, g);
      TX(g, 855, 220, "BART", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.blue });
      TX(g, 855, 244, "encoder+", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, 855, 264, "decoder", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      S("path", { d: "M 742 280 Q 770 280 786 260", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arrD)", fill: "none" }, g);
      var src = TX(g, 680, 340, "α β γ δ ε (source language)", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var bleu = S("g", { opacity: 0 }, g);
      S("rect", { x: 620, y: 370, width: 300, height: 60, rx: 10, fill: "#1a222c", stroke: C.line }, bleu);
      TX(g, 636, 394, "WMT'16 RO→EN BLEU:", { "font-size": 14, fill: C.sub }, bleu);
      TX(g, 636, 418, "36.80 baseline → 37.96 tuned BART", { "font-size": 13, "font-weight": 700, fill: C.teal }, bleu);
      return {
        update: function (t) {
          var e0 = clamp(t * 3, 0, 1), e1 = clamp(t * 3 - 1, 0, 1), e2 = clamp(t * 3 - 2, 0, 1);
          same.setAttribute("opacity", e0);
          cls.setAttribute("opacity", e0);
          lab.setAttribute("opacity", e0);
          src.setAttribute("opacity", e1);
          bleu.setAttribute("opacity", e2);
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Headline: +6 ROUGE-L on XSum, GLUE parity with RoBERTa, and a new translation record — from one recipe.",
    "Tables 2, 3, 6: BART-large fine-tuned; abstractive summarization was BART's biggest jump",
    function (g) {
      TX(g, 60, 126, "XSum ROUGE-L (abstractive summarization)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var rows = [
        { name: "Lead-3 (extractive)", v: 11.95, max: 45, c: C.grey },
        { name: "BERTSUM ext+abs", v: 31.27, max: 45, c: C.grey },
        { name: "BART", v: 37.25, max: 45, c: C.teal }
      ];
      var bars = [], i, y = 145;
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, y + 18, rows[i].name, { "font-size": 14, fill: C.sub });
        bars.push({
          r: S("rect", { x: 260, y: y, width: 0, height: 24, rx: 5, fill: rows[i].c }, g),
          v: TX(g, 270, y + 17, "", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 })
        });
        y += 38;
      }
      S("line", { x1: 60, y1: 268, x2: 900, y2: 268, stroke: C.line }, g);
      TX(g, 60, 300, "SQuAD 1.1 F1: BART 94.6 ≈ RoBERTa 94.6 · MNLI: 89.9 vs 90.2 · CNN/DM R-L: 40.90", { "font-size": 15, fill: C.sub, opacity: 0 });
      TX(g, 60, 330, "WMT'16 RO→EN: 37.96 BLEU, beating the 36.80 pipeline baseline", { "font-size": 15, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "XSum R-L gain" },
        { x: 480, c: C.blue, label: "SQuAD F1" },
        { x: 780, c: C.orange, label: "WMT BLEU" }
      ]);
      return {
        update: function (t) {
          var e0 = clamp(t * 2.4, 0, 1), e1 = clamp(t * 2.4 - 1.4, 0, 1), i;
          for (i = 0; i < bars.length; i++) {
            var f = ease(clamp(t * 2.8 - i * 0.3, 0, 1));
            bars[i].r.setAttribute("width", rows[i].v / rows[i].max * 560 * f);
            bars[i].v.setAttribute("opacity", f);
            bars[i].v.textContent = (rows[i].v * f).toFixed(2);
            bars[i].v.setAttribute("x", 270 + rows[i].v / rows[i].max * 560 * f);
          }
          ctr.set(["+" + (5.98 * ease(e0)).toFixed(2), (94.6 * ease(e1)).toFixed(1), "37.96"]);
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
    TX(svg, 40, 54, "How BART learns to denoise text", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Corrupt, reconstruct, fine-tune — one encoder-decoder recipe that unifies BERT, GPT and seq2seq.", { "font-size": 17, fill: C.sub });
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