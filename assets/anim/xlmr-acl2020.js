/* xlmr-acl2020 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/bart-acl2020.js and assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/xlmr-acl2020.js"></script>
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

  /* horizontal bar helper: label left, bar grows right */
  function hbar(g, x, y, w, label, color, labW) {
    TX(g, x, y + 15, label, { "font-size": 15, "text-anchor": "end", fill: C.sub });
    var track = S("rect", { x: x + 12, y: y, width: w, height: 20, rx: 5, fill: C.line }, g);
    var bar = S("rect", { x: x + 12, y: y, width: 0, height: 20, rx: 5, fill: color }, g);
    return bar;
  }

  /* ============ step 1: build CC-100 from CommonCrawl ============ */
  step("Step 1 — Wikipedia starves low-resource languages. XLM-R starts by filtering CommonCrawl into CC-100: 100 languages, ~2.5 TB of clean text.",
    "Data first: only the web has enough volume for 100 languages.",
    function (g) {
      /* left: Wikipedia (small) vs CommonCrawl (big pile) */
      TX(g, 60, 130, "Per-language data (log scale, Figure 1)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var wikiW = 18, ccW = 330;
      var bars = [
        { y: 150, w: ccW, c: C.teal, lab: "English · CC-100" },
        { y: 182, w: 60, c: C.blue, lab: "English · Wiki-100" },
        { y: 220, w: 26, c: C.orange, lab: "Swahili · CC-100" },
        { y: 252, w: 6, c: C.red, lab: "Swahili · Wiki-100" }
      ];
      var rects = bars.map(function (b) {
        TX(g, 60, b.y + 15, b.lab, { "font-size": 14, fill: C.sub });
        return S("rect", { x: 230, y: b.y, width: 0, height: 20, rx: 5, fill: b.c, "max-w": b.w }, g);
      });
      TX(g, 60, 300, "orders of magnitude more text", { "font-size": 14, fill: C.dim, "font-style": "italic" });

      /* middle: funnel */
      var fx = 610;
      S("path", { d: "M " + (fx - 40) + " 140 L " + (fx + 40) + " 140 L " + (fx + 14) + " 200 L " + (fx + 14) + " 250 L " + (fx - 14) + " 250 L " + (fx - 14) + " 200 Z",
        fill: "none", stroke: C.grey, "stroke-width": 2 }, g);
      TX(g, fx, 128, "CommonCrawl dumps", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(g, fx, 278, "filter: language ID,", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      TX(g, fx, 294, "dedup, quality rules", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var arrow = S("path", { d: "M " + (fx + 44) + " 195 L " + (fx + 96) + " 195", stroke: C.teal, "stroke-width": 3, fill: "none", "marker-end": "url(#xlmrArr1)" }, g);
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "xlmrArr1", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.teal }, mk);

      /* right: CC-100 box */
      var box = S("rect", { x: fx + 104, y: 150, width: 190, height: 90, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, fx + 199, 182, "CC-100", { "font-size": 22, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(g, fx + 199, 206, "100 languages", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      TX(g, fx + 199, 226, "~2.5 TB clean text", { "font-size": 15, "text-anchor": "middle", fill: C.sub });

      var ctr = makeCounters(g, [
        { x: 240, label: "CC-100 size (TB)", c: C.teal },
        { x: 520, label: "languages covered", c: C.blue },
        { x: 800, label: "langs comparable to Wikipedia", c: C.orange }
      ]);

      return {
        update: function (t) {
          var e = ease(t);
          var i;
          for (i = 0; i < rects.length; i++) {
            var f = ease(clamp(t * 1.6 - i * 0.12, 0, 1));
            rects[i].setAttribute("width", bars[i].w * f);
          }
          ctr.set([(2.5 * ease(clamp(t * 1.4 - 0.2, 0, 1))).toFixed(1),
          Math.round(100 * ease(clamp(t * 1.4 - 0.35, 0, 1))),
          Math.round(88 * ease(clamp(t * 1.3 - 0.5, 0, 1)))]);
        }
      };
    });

  /* ============ step 2: one shared 250k SentencePiece vocab ============ */
  step("Step 2 — All 100 languages share ONE 250k-token SentencePiece vocabulary, so a token means the same thing everywhere.",
    "Shared vocabulary = shared representation space = transfer.",
    function (g) {
      /* left: 100 tiny separate vocab tables (before) */
      TX(g, 60, 128, "Before: separate vocabularies", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var langs = ["en", "fr", "sw", "ur", "zh", "…×100"];
      var cols = [], i;
      for (i = 0; i < 6; i++) {
        var x = 60 + (i % 3) * 120, y = 150 + Math.floor(i / 3) * 74;
        S("rect", { x: x, y: y, width: 100, height: 58, rx: 8, fill: "none", stroke: C.grey, "stroke-width": 1.5 }, g);
        TX(g, x + 50, y + 24, langs[i], { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.sub });
        TX(g, x + 50, y + 44, "own tokens", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      }
      /* right: one big shared table */
      TX(g, 560, 128, "After: one shared vocab", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var big = S("rect", { x: 560, y: 150, width: 340, height: 132, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      var toks = ["Kenya", "Ken", "##ya", "Nairobi", "Κένυα", "Кени", "…]"];
      var pillRefs = toks.map(function (w, j) {
        var tx = 578 + (j % 4) * 80, ty = 168 + Math.floor(j / 4) * 44;
        var r = S("rect", { x: tx, y: ty, width: 68, height: 30, rx: 7, fill: C.line }, g);
        TX(g, tx + 34, ty + 20, w, { "font-size": 14, "text-anchor": "middle", fill: C.ink });
        return r;
      });
      TX(g, 730, 300, "250k tokens · SentencePiece on raw text", { "font-size": 14, "text-anchor": "middle", fill: C.dim });

      /* merge arrows */
      var arrows = S("g", { opacity: 0 }, g);
      for (i = 0; i < 6; i++) {
        var ax = 428, ay = 178 + i * 6;
        S("path", { d: "M " + ax + " " + ay + " C " + (ax + 60) + " " + ay + ", " + (ax + 80) + " 216, " + (ax + 124) + " 216",
          stroke: C.blue, "stroke-width": 1.5, fill: "none", opacity: 0.8 }, arrows);
      }

      var ctr = makeCounters(g, [
        { x: 240, label: "XLM-R shared vocab (tokens)", c: C.blue },
        { x: 520, label: "XNLI gain, vocab 32k→256k (Fig 6)", c: C.teal },
        { x: 800, label: "vocab 128k→512k (Fig 6, not quantified)", c: C.orange }
      ]);

      return {
        update: function (t) {
          arrows.setAttribute("opacity", ease(clamp(t * 1.8 - 0.3, 0, 1)));
          var f = ease(clamp(t * 1.5 - 0.4, 0, 1));
          for (var i = 0; i < pillRefs.length; i++) {
            pillRefs[i].setAttribute("opacity", 0.25 + 0.75 * ease(clamp(t * 2 - i * 0.15, 0, 1)));
          }
          ctr.set([Math.round(32 + (250 - 32) * ease(clamp(t * 1.4, 0, 1))) + "k",
          "+" + (2.8 * f).toFixed(1), "see Fig 6"]);
        }
      };
    });

  /* ============ step 3: temperature sampling p ∝ n^α ============ */
  step("Step 3 — Each batch picks a language with probability p(l) proportional to (number of sentences)^α. α compresses the gap: high-resource languages still dominate, but Swahili keeps getting sampled.",
    "α = 0: uniform over 100 languages. α = 1: raw sentence proportions. XLM-R tunes an intermediate value.",
    function (g) {
      TX(g, 60, 128, "Batch sampling probability  p(l) ∝ n(l)^α", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 60, 152, "n(l) = number of sentences of language l in CC-100", { "font-size": 14, fill: C.dim });

      /* two groups of bars: α=1 (raw) vs tuned α */
      var rows = [
        { y: 180, lab: "English (huge)", raw: 448, tuned: 344, c: C.teal },
        { y: 226, lab: "French (large)", raw: 240, tuned: 232, c: C.blue },
        { y: 272, lab: "Swahili (small)", raw: 5, tuned: 76, c: C.orange },
        { y: 318, lab: "Urdu (small)", raw: 6, tuned: 64, c: C.purple }
      ];
      var barRefs = rows.map(function (r, i) {
        TX(g, 40, r.y + 15, r.lab, { "font-size": 14, fill: C.sub });
        var raw = S("rect", { x: 170, y: r.y, width: 0, height: 18, rx: 4, fill: r.c, opacity: 0.35 }, g);
        var tun = S("rect", { x: 170, y: r.y + 20, width: 0, height: 18, rx: 4, fill: r.c }, g);
        return { raw: raw, tun: tun, r: r };
      });
      TX(g, 640, 194, "α = 1 (raw proportions): English eats every batch", { "font-size": 13, fill: C.dim });
      TX(g, 640, 296, "tuned α: low-resource still visible", { "font-size": 13, fill: C.dim });

      /* legend + note card */
      S("rect", { x: 620, y: 340, width: 290, height: 76, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 636, 364, "Figure 5: higher α helps English &", { "font-size": 13, fill: C.sub });
      TX(g, 636, 382, "French; lower α helps Swahili & Urdu.", { "font-size": 13, fill: C.sub });
      TX(g, 636, 402, "An intermediate α is the sweet spot.", { "font-size": 13, fill: C.ink });

      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < barRefs.length; i++) {
            var f = ease(clamp(t * 1.6 - i * 0.1, 0, 1));
            barRefs[i].raw.setAttribute("width", rows[i].raw * f);
            barRefs[i].tun.setAttribute("width", rows[i].tuned * f);
          }
        }
      };
    });

  /* ============ step 4: mask ~15%, train a 550M encoder ============ */
  step("Step 4 — Mask ~15% of tokens and predict them with a masked language model only (no NSP, no TLM): 24 layers, 1024 hidden, 16 heads — 550M parameters.",
    "One objective, one architecture: a plain RoBERTa-style encoder over 100 languages.",
    function (g) {
      TX(g, 60, 128, "Kenya ni nchi nzuri.  →  mask ~15%", { "font-size": 17, "font-weight": 700, fill: C.ink });

      /* token row with masked positions */
      var words = ["Kenya", "ni", "[MASK]", "nzuri", ".", "Leo", "[MASK]", "naendelee", "Nairobi", "."];
      var pills = words.map(function (w, i) {
        var x = 60 + i * 86, y = 150;
        var isM = w === "[MASK]";
        var r = S("rect", { x: x, y: y, width: 76, height: 32, rx: 8, fill: isM ? C.red : C.line }, g);
        TX(g, x + 38, y + 21, w, { "font-size": 14, "text-anchor": "middle", "font-weight": isM ? 700 : 400, fill: isM ? "#1a0b10" : C.ink });
        return r;
      });
      TX(g, 60, 208, "mask 80% · random 10% · keep 10% — of the selected 15%", { "font-size": 13, fill: C.dim });

      /* encoder stack */
      var lx = 60, ly = 240;
      S("rect", { x: lx, y: ly, width: 560, height: 150, rx: 12, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, lx + 280, ly + 30, "Transformer encoder ×24", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.blue });
      var blocks = [];
      for (var i = 0; i < 6; i++) {
        var bx = lx + 24 + i * 90;
        blocks.push(S("rect", { x: bx, y: ly + 52, width: 74, height: 40, rx: 7, fill: C.grey }, g));
        TX(g, bx + 37, ly + 77, ["attn", "ffn", "attn", "ffn", "attn", "…"][i], { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      }
      TX(g, lx + 280, ly + 122, "hidden 1024 · heads 16 · params 550M (Large) / 270M (Base)", { "font-size": 14, "text-anchor": "middle", fill: C.sub });

      /* no-language-conditioning note */
      S("rect", { x: 650, y: 240, width: 260, height: 150, rx: 12, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 780, 268, "No language embeddings", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(g, 780, 292, "Nothing tells the model which", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, 780, 310, "language it is reading — it must", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, 780, 328, "infer it. Bonus: better on", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, 780, 346, "code-switching text.", { "font-size": 13, "text-anchor": "middle", fill: C.sub });

      var ctr = makeCounters(g, [
        { x: 240, label: "tokens masked (%)", c: C.red },
        { x: 520, label: "layers × hidden", c: C.blue },
        { x: 800, label: "parameters (Millions)", c: C.teal }
      ]);

      return {
        update: function (t) {
          var f = ease(t), i;
          for (i = 0; i < pills.length; i++) {
            pills[i].setAttribute("opacity", 0.3 + 0.7 * ease(clamp(t * 2 - i * 0.08, 0, 1)));
          }
          for (i = 0; i < blocks.length; i++) {
            blocks[i].setAttribute("opacity", 0.25 + 0.75 * ease(clamp(t * 1.8 - i * 0.1, 0, 1)));
          }
          ctr.set([Math.round(15 * ease(clamp(t * 1.5, 0, 1))),
          "24 × 1024", Math.round(550 * ease(clamp(t * 1.3 - 0.3, 0, 1)))]);
        }
      };
    });

  /* ============ step 5: full softmax over 250k shared tokens ============ */
  step("Step 5 — Prediction is a FULL softmax over all 250k shared subwords: no sampled subset, no language-specific head. One shared denominator aligns all 100 languages.",
    "The shared table is what forces cross-lingual alignment.",
    function (g) {
      TX(g, 60, 128, "P(w) = softmax over the whole shared vocab V (|V| = 250k)", { "font-size": 17, "font-weight": 700, fill: C.ink });

      /* equation as text */
      TX(g, 60, 172, "P(w) =", { "font-size": 22, fill: C.ink });
      TX(g, 150, 160, "exp(ewᵀ h)", { "font-size": 19, fill: C.teal });
      S("line", { x1: 140, y1: 170, x2: 268, y2: 170, stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, 128, 196, "Σ w′∈V exp(e w′ᵀ h)   — all 250k tokens, every language", { "font-size": 15, fill: C.sub });

      /* vs sampled softmax */
      S("rect", { x: 60, y: 230, width: 380, height: 130, rx: 12, fill: "none", stroke: C.grey, "stroke-width": 1.5 }, g);
      TX(g, 250, 258, "Sampled softmax (typical MLM)", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.dim });
      var small = [];
      for (var i = 0; i < 12; i++) {
        small.push(S("rect", { x: 84 + i * 28, y: 276, width: 20, height: 20, rx: 4, fill: C.grey }, g));
      }
      TX(g, 250, 330, "scores a small sampled subset", { "font-size": 13, "text-anchor": "middle", fill: C.dim });

      S("rect", { x: 480, y: 230, width: 430, height: 130, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 695, 258, "XLM-R: FULL softmax", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      var grid = [];
      for (i = 0; i < 90; i++) {
        grid.push(S("rect", { x: 500 + (i % 30) * 13.4, y: 272 + Math.floor(i / 30) * 16, width: 10, height: 12, rx: 2, fill: C.teal, opacity: 0.3 }, g));
      }
      TX(g, 695, 336, "every masked position scores all 250k tokens", { "font-size": 13, "text-anchor": "middle", fill: C.sub });

      /* alignment note */
      TX(g, 60, 388, "Swahili and English contexts compete over the SAME output table → representations align.", { "font-size": 15, fill: C.ink });

      var ctr = makeCounters(g, [
        { x: 240, label: "vocab scored (tokens)", c: C.teal },
        { x: 520, label: "languages in one space", c: C.blue },
        { x: 800, label: "language-specific heads", c: C.orange }
      ]);

      return {
        update: function (t) {
          var f = ease(clamp(t * 1.4, 0, 1)), i;
          for (i = 0; i < small.length; i++) {
            small[i].setAttribute("opacity", ease(clamp(t * 2 - i * 0.03, 0, 1)));
          }
          for (i = 0; i < grid.length; i++) {
            grid[i].setAttribute("opacity", 0.15 + 0.55 * ease(clamp(t * 1.6 - (i % 30) * 0.015, 0, 1)));
          }
          ctr.set([Math.round(250 * f) + "k", Math.round(100 * f), Math.round(0 * f)]);
        }
      };
    });

  /* ============ step 6: headline results ============ */
  step("Step 6 — Headline: XLM-R beats every previous multilingual model on XNLI transfer (80.9 vs 66.3 for mBERT), beats the previous best on MLQA average (70.7 vs 61.6 F1), and lands within 1 point of RoBERTa on English GLUE.",
    "One recipe, 100 languages: state of the art cross-lingual transfer without sacrificing English.",
    function (g) {
      TX(g, 60, 128, "XNLI cross-lingual transfer accuracy (Table 1)", { "font-size": 17, "font-weight": 700, fill: C.ink });

      var rows = [
        { y: 156, lab: "mBERT (Wiki-100)", v: 66.3, c: C.grey },
        { y: 196, lab: "XLM-100 (transfer)", v: 71.3, c: C.blue },
        { y: 236, lab: "XLM-R Base", v: 76.2, c: C.blue },
        { y: 276, lab: "XLM-R", v: 80.9, c: C.teal },
        { y: 316, lab: "XLM-R + TTA", v: 83.6, c: C.teal }
      ];
      var maxV = 100, bx = 300, bw = 380;
      var barRefs = rows.map(function (r) {
        TX(g, bx - 12, r.y + 15, r.lab, { "font-size": 14, "text-anchor": "end", fill: C.sub });
        var bar = S("rect", { x: bx, y: r.y, width: 0, height: 22, rx: 5, fill: r.c }, g);
        var vt = TX(g, bx + 8, r.y + 16, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
        return { bar: bar, vt: vt, r: r };
      });

      /* right card: other benchmarks */
      S("rect", { x: 700, y: 150, width: 210, height: 190, rx: 12, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 805, 178, "Also (Tables 2–4)", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      TX(g, 716, 206, "NER  F1  89.43", { "font-size": 14, fill: C.teal });
      TX(g, 716, 232, "MLQA  F1  70.7", { "font-size": 14, fill: C.teal });
      TX(g, 716, 258, "GLUE  91.8", { "font-size": 14, fill: C.orange });
      TX(g, 716, 282, "RoBERTa: 92.8", { "font-size": 12, fill: C.dim });
      TX(g, 716, 308, "Swahili XNLI 73.9", { "font-size": 13, fill: C.sub });
      TX(g, 716, 328, "(mBERT: 66.3 avg)", { "font-size": 12, fill: C.dim });

      TX(g, 60, 380, "MLQA avg F1 70.7 vs XLM-15 61.6, mBERT 57.7 (Table 3); on English XLM-R 80.6 even beats BERT-Large 80.2.", { "font-size": 13, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 240, label: "XNLI transfer (mBERT → XLM-R)", c: C.teal },
        { x: 520, label: "XNLI with TTA", c: C.blue },
        { x: 800, label: "GLUE gap to RoBERTa", c: C.orange }
      ]);

      return {
        update: function (t) {
          var f = ease(clamp(t * 1.3, 0, 1)), i;
          for (i = 0; i < barRefs.length; i++) {
            var fi = ease(clamp(t * 1.5 - i * 0.12, 0, 1));
            var w = rows[i].v / maxV * bw * fi;
            barRefs[i].bar.setAttribute("width", w);
            barRefs[i].vt.setAttribute("x", bx + w + 8);
            barRefs[i].vt.setAttribute("opacity", fi);
            barRefs[i].vt.textContent = (rows[i].v * fi).toFixed(1);
          }
          ctr.set([(66.3 + (80.9 - 66.3) * f).toFixed(1),
          (83.6 * f).toFixed(1), "-" + (1.0 * f).toFixed(1)]);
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
    TX(svg, 40, 54, "How XLM-R learns 100 languages at once", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Filter the web, share one vocabulary, temper the sampling, and scale capacity past the curse of multilinguality.", { "font-size": 17, fill: C.sub });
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