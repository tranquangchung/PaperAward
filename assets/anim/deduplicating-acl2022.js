/* Deduplicating Training Data Makes Language Models Better (Lee et al., ACL 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/deduplicating-acl2022.js"></script>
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

  /* ---------- palette (same family as the site's other anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", yellow: "#facc15"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* token chip helper: rounded rect + label, returns {box, tx} */
  function chip(parent, x, y, w, h, label, fill, stroke, txFill, fs) {
    var b = S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: fill, stroke: stroke, "stroke-width": 1.2 }, parent);
    var t = TX(parent, x + w / 2, y + h / 2 + (fs || 13) * 0.35, label, {
      "font-size": fs || 13, fill: txFill || C.ink, "text-anchor": "middle", "font-weight": 600
    });
    return { box: b, tx: t };
  }

  /* ============ scene 1 — the problem: one sentence copied 61,036 times ============ */
  step("The problem: web corpora are full of copies. A single 61-word English sentence appears 61,036 times verbatim in C4 — and 61 times in its own validation set.",
    "C4 · 360M documents · one 61-word sentence copied 61,036× verbatim · 61× in the validation set",
    function (g) {
      TX(g, 60, 130, "A real C4 passage, quoted verbatim (one of 61 words):", { "font-size": 14, fill: C.sub });
      var q1 = TX(g, 60, 156, "\u201Cby combining fantastic ideas, interesting arrangements, and follow the current trends in the field of\u2026\u201D", { "font-size": 13.5, fill: C.yellow, "font-style": "italic" });
      var q2 = TX(g, 60, 178, "\u201C\u2026that make you more inspired and give artistic touches. We\u2019d be honored if you can apply some or all\u2026\u201D", { "font-size": 13.5, fill: C.yellow, "font-style": "italic" });
      TX(g, 60, 216, "How many times does C4 contain it?", { "font-size": 14, fill: C.sub });
      var copies = [], i;
      for (i = 0; i < 12; i++) {
        copies.push(chip(g, 60 + i * 68, 228, 60, 26, "copy", "#123328", C.teal, C.teal, 12));
      }
      var more = TX(g, 60, 286, "+ 61,024 more verbatim copies \u2014 identical BPE-token sequences scattered across 360M documents", { "font-size": 14, fill: C.teal, opacity: 0 });
      var w1 = TX(g, 60, 330, "\u2715  61,036 verbatim copies in C4 train \u2014 and 61 in validation: train\u2013test overlap inflates every benchmark", { "font-size": 15, fill: C.red, opacity: 0 });
      var w2 = TX(g, 60, 358, "\u2715  models memorize these passages and can be made to emit them back word-for-word on demand", { "font-size": 15, fill: C.red, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "verbatim copies in C4 train" },
        { x: 480, c: C.red, label: "copies inside validation set" },
        { x: 764, c: C.yellow, label: "words in the sentence" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt), a;
          a = clamp(e * 2.6 - 0.4, 0, 1);
          q1.setAttribute("opacity", a); q2.setAttribute("opacity", clamp(e * 2.6 - 0.7, 0, 1));
          for (var ci = 0; ci < copies.length; ci++) {
            var o = clamp(e * 3 - ci * 0.09, 0, 1);
            copies[ci].box.setAttribute("opacity", o);
            copies[ci].tx.setAttribute("opacity", o);
          }
          more.setAttribute("opacity", clamp(e * 2.6 - 1.4, 0, 1));
          w1.setAttribute("opacity", clamp(e * 2.9 - 1.7, 0, 1));
          w2.setAttribute("opacity", clamp(e * 3.3 - 2.1, 0, 1));
          ctr.hide(clamp(e * 3 - 2, 0, 1));
          ctr.set(["61,036", "61", "61"]);
        }
      };
    });

  /* ============ scene 2 — ExactSubstr: suffix array finds verbatim copies ============ */
  step("Tool 1 \u2014 ExactSubstr: concatenate every example into one sequence S, sort all of its suffixes; identical spans become adjacent entries sharing a prefix, so one linear scan deletes the duplicates.",
    "ExactSubstr · suffix array A(S) · linear-time SA-IS · 8 bytes per token · delete spans with a \u226550-token match",
    function (g) {
      TX(g, 60, 128, "1. Concatenate all examples into one giant sequence S:", { "font-size": 14, fill: C.sub });
      var letters = ["a", "b", "c", "d", "e", "f", "g", "h"];
      var rowA = [], rowB = [], i;
      TX(g, 60, 158, "doc 12", { "font-size": 12, fill: C.blue });
      for (i = 0; i < 8; i++) rowA.push(chip(g, 130 + i * 52, 144, 46, 24, letters[i], "#173049", C.blue, C.ink, 12));
      TX(g, 60, 192, "doc 88", { "font-size": 12, fill: C.orange });
      for (i = 0; i < 8; i++) rowB.push(chip(g, 130 + i * 52, 178, 46, 24, letters[i], "#33230f", C.orange, C.ink, 12));
      TX(g, 560, 194, "\u2190 identical span (here 8 tokens; real cut \u226550)", { "font-size": 12, fill: C.dim });
      TX(g, 60, 236, "2. Suffix array A(S) \u2014 every suffix sorted lexicographically:", { "font-size": 14, fill: C.sub });
      var sa1 = TX(g, 90, 264, "A(S)[4]   =  a b c d e f g h \u2026   (from doc 12)", { "font-size": 14, fill: C.ink, "font-family": "ui-monospace,monospace" });
      var sa2 = TX(g, 90, 288, "A(S)[5]   =  a b c d e f g h \u2026   (from doc 88)", { "font-size": 14, fill: C.ink, "font-family": "ui-monospace,monospace" });
      var brace = S("path", { d: "M 480 252 L 492 252 L 492 296 L 480 296", stroke: C.teal, fill: "none", "stroke-width": 1.6, opacity: 0 }, g);
      var adj = TX(g, 504, 280, "adjacent \u21D2 shared prefix \u2265 50 BPE tokens", { "font-size": 13, fill: C.teal, opacity: 0 });
      TX(g, 60, 328, "3. Delete the duplicated span from every occurrence but one:", { "font-size": 14, fill: C.sub });
      var del = TX(g, 90, 356, "doc 88 tokens removed \u2014 C4 loses 7.18% of its tokens to ExactSubstr alone", { "font-size": 14, fill: C.red, opacity: 0 });
      var note = TX(g, 60, 386, "Linear-time SA-IS suffix array · 8 bytes/token · embarrassingly parallel · catches only verbatim copies", { "font-size": 13, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "min shared prefix (tokens)" },
        { x: 480, c: C.blue, label: "memory per token (bytes)" },
        { x: 764, c: C.red, label: "% C4 tokens removed" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt), a;
          for (var ai = 0; ai < 8; ai++) {
            var o1 = clamp(e * 3 - ai * 0.06, 0, 1);
            rowA[ai].box.setAttribute("opacity", o1); rowA[ai].tx.setAttribute("opacity", o1);
            var o2 = clamp(e * 3 - 0.5 - ai * 0.06, 0, 1);
            rowB[ai].box.setAttribute("opacity", o2); rowB[ai].tx.setAttribute("opacity", o2);
          }
          a = clamp(e * 2.4 - 1.2, 0, 1);
          sa1.setAttribute("opacity", a);
          sa2.setAttribute("opacity", clamp(e * 2.6 - 1.5, 0, 1));
          brace.setAttribute("opacity", clamp(e * 2.9 - 1.8, 0, 1));
          adj.setAttribute("opacity", clamp(e * 3.1 - 2.0, 0, 1));
          for (var bi = 0; bi < 8; bi++) {
            var d = clamp(e * 3.8 - 2.2 - bi * 0.05, 0, 1);
            rowB[bi].box.setAttribute("opacity", 1 - 0.75 * d);
            rowB[bi].tx.setAttribute("opacity", 1 - 0.75 * d);
          }
          del.setAttribute("opacity", clamp(e * 3.5 - 2.4, 0, 1));
          note.setAttribute("opacity", clamp(e * 3.7 - 2.6, 0, 1));
          ctr.hide(clamp(e * 3 - 2, 0, 1));
          ctr.set(["\u2265 50", "8", "7.18"]);
        }
      };
    });
  /* ============ scene 3 — NearDup: shingles → MinHash → LSH → verify → keep one ============ */
  step("Tool 2 — NearDup for fuzzy copies: turn each document into 5-gram shingle sets, compress to a MinHash signature, bucket near-identical signatures with LSH, verify pairs, keep one document per cluster.",
    "NearDup · 5-gram shingles → MinHash 9,000 → LSH 20×450 → EditSim > 0.8 → keep one per cluster",
    function (g) {
      TX(g, 60, 128, "The NearDup pipeline:", { "font-size": 14, fill: C.sub });
      var stages = [
        { lab: "5-gram\nshingle sets", col: C.blue },
        { lab: "MinHash\nk = 9,000", col: C.purple },
        { lab: "LSH\n20 × 450", col: C.orange },
        { lab: "verify\nEditSim > 0.8", col: C.red },
        { lab: "cluster\nkeep one", col: C.teal }
      ];
      var sx = 60, sw = 148, boxes = [], arrowEls = [], i;
      for (i = 0; i < stages.length; i++) {
        var b = S("rect", { x: sx, y: 146, width: sw, height: 52, rx: 8, fill: "#161d26", stroke: stages[i].col, "stroke-width": 1.4, opacity: 0 }, g);
        var parts = stages[i].lab.split("\n");
        TX(g, sx + sw / 2, 168, parts[0], { "font-size": 13, fill: stages[i].col, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        TX(g, sx + sw / 2, 188, parts[1], { "font-size": 13, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        boxes.push(b);
        if (i < 4) arrowEls.push(S("path", { d: "M" + (sx + sw) + " 172 L" + (sx + sw + 20) + " 172", stroke: C.dim, "stroke-width": 1.6, opacity: 0 }, g));
        sx += sw + 20;
      }
      TX(g, 60, 236, "Two candidate documents share most 5-grams — Jaccard similarity:", { "font-size": 14, fill: C.sub });
      TX(g, 60, 264, "Jaccard(di, dj) = |di \u2229 dj| / |di \u222A dj|", { "font-size": 15, fill: C.teal, "font-weight": 600 });
      var sh1 = ["the cat", "cat sat", "sat on", "on the", "the mat"], sh2 = ["the dog", "dog sat", "sat on", "on the", "the mat"];
      var shared = [2, 3, 4], cx, j, r1 = [], r2 = [];
      TX(g, 60, 300, "doc i:", { "font-size": 12, fill: C.blue });
      for (j = 0; j < 5; j++) { r1.push(chip(g, 120 + j * 150, 286, 140, 24, sh1[j], shared.indexOf(j) >= 0 ? "#123328" : "#1c242e", shared.indexOf(j) >= 0 ? C.teal : C.line, shared.indexOf(j) >= 0 ? C.teal : C.sub, 12)); }
      TX(g, 60, 336, "doc j:", { "font-size": 12, fill: C.orange });
      for (j = 0; j < 5; j++) { r2.push(chip(g, 120 + j * 150, 322, 140, 24, sh2[j], shared.indexOf(j) >= 0 ? "#123328" : "#1c242e", shared.indexOf(j) >= 0 ? C.teal : C.line, shared.indexOf(j) >= 0 ? C.teal : C.sub, 12)); }
      var verdict = TX(g, 60, 374, "high Jaccard \u21D2 same LSH bucket \u21D2 EditSim 0.92 > 0.8 \u21D2 one cluster \u21D2 delete doc j", { "font-size": 14, fill: C.ink, opacity: 0 });
      var note = TX(g, 60, 398, "tuned for very high recall · \u2248 41.5 kWh to deduplicate all of C4 · catches paraphrases ExactSubstr misses", { "font-size": 13, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.purple, label: "MinHash permutations" },
        { x: 480, c: C.orange, label: "LSH bands × rows" },
        { x: 764, c: C.teal, label: "kWh to dedup C4" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt), a;
          for (var bi = 0; bi < boxes.length; bi++) {
            var o = clamp(e * 3 - bi * 0.35, 0, 1);
            boxes[bi].setAttribute("opacity", o);
            var t = boxes[bi].parentNode.childNodes;
            for (var k = 0; k < t.length; k++) {
              if (t[k].tagName === "text" && Math.abs(parseFloat(t[k].getAttribute("x")) - (60 + bi * 168 + 74)) < 2) t[k].setAttribute("opacity", o);
            }
          }
          a = clamp(e * 2.4 - 1.0, 0, 1);
          for (var ai = 0; ai < 4; ai++) arrowEls[ai].setAttribute("opacity", clamp(e * 3 - ai * 0.35, 0, 1) * 0.9);
          for (var ri = 0; ri < 5; ri++) {
            var o1 = clamp(e * 2.6 - ri * 0.12 - 0.9, 0, 1);
            r1[ri].box.setAttribute("opacity", o1); r1[ri].tx.setAttribute("opacity", o1);
            var o2 = clamp(e * 2.6 - ri * 0.12 - 1.1, 0, 1);
            r2[ri].box.setAttribute("opacity", o2); r2[ri].tx.setAttribute("opacity", o2);
          }
          verdict.setAttribute("opacity", clamp(e * 3.3 - 2.2, 0, 1));
          note.setAttribute("opacity", clamp(e * 3.7 - 2.6, 0, 1));
          ctr.hide(clamp(e * 3 - 2, 0, 1));
          ctr.set(["9,000", "20 × 450", "41.5"]);
        }
      };
    });

  /* ============ scene 4 — how much duplication is out there? ============ */
  step("How much text is duplicated? NearDup removes 13.6% of RealNews examples but under 0.4% of Wiki-40B; ExactSubstr alone deletes up to 19.4% of RealNews tokens.",
    "NearDup removes % of examples in train (Table 2) · ExactSubstr removes up to 19.4% of tokens (Table 3)",
    function (g) {
      TX(g, 60, 130, "NearDup: % of training examples removed (Table 2)", { "font-size": 14, fill: C.sub });
      var bars = [
        { lab: "RealNews · 31M docs", v: 13.63, y: 158 },
        { lab: "LM1B · 30M docs", v: 4.86, y: 208 },
        { lab: "C4 · 360M docs", v: 3.04, y: 258 },
        { lab: "Wiki-40B · 2.9M pages", v: 0.39, y: 308 }
      ];
      var x0 = 300, scale = 38, i, els = [];
      for (i = 0; i < bars.length; i++) {
        TX(g, 60, bars[i].y + 20, bars[i].lab, { "font-size": 13, fill: C.ink });
        var b = S("rect", { x: x0, y: bars[i].y, width: 0.001, height: 24, rx: 3, fill: C.teal }, g);
        var t = TX(g, x0 + 8, bars[i].y + 17, "", { "font-size": 13, fill: "#052e22", "font-weight": 700 });
        els.push({ b: b, t: t, d: bars[i] });
      }
      var t3 = TX(g, 60, 366, "ExactSubstr by tokens (Table 3):  RealNews 19.4%  ·  C4 7.18%  ·  Wiki-40B 2.76%  ·  LM1B 0.76%", { "font-size": 14, fill: C.orange, opacity: 0 });
      var why = TX(g, 60, 392, "LM1B stays low: 90% of its documents are < 50 tokens, below the 50-token ExactSubstr cut", { "font-size": 13, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "% RealNews tokens (ExactSubstr)" },
        { x: 480, c: C.teal, label: "% RealNews examples (NearDup)" },
        { x: 764, c: C.blue, label: "% Wiki-40B examples (NearDup)" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt);
          for (var bi = 0; bi < els.length; bi++) {
            var el = els[bi], a = clamp(e * 2.6 - bi * 0.3, 0, 1);
            el.b.setAttribute("width", Math.max(0.001, el.d.v * scale * a));
            el.t.textContent = a > 0.6 ? el.d.v.toFixed(2) + "%" : "";
            if (a > 0.6 && el.d.v * scale < 46) { el.t.setAttribute("x", el.d.v * scale + x0 + 8); el.t.setAttribute("fill", C.teal); }
          }
          t3.setAttribute("opacity", clamp(e * 2.7 - 1.6, 0, 1));
          why.setAttribute("opacity", clamp(e * 3.1 - 2.0, 0, 1));
          ctr.hide(clamp(e * 3 - 2, 0, 1));
          ctr.set(["19.4", "13.63", "0.39"]);
        }
      };
    });
  /* ============ scene 5 — memorization collapses (Table 4) ============ */
  step("Does dedup help the model, not just the dataset? In 100K unprompted 50-token generations, memorized emissions fall from 1.926% on the original corpus to 0.189% with NearDup and 0.138% with ExactSubstr.",
    "Table 4 · memorized tokens in 100K unprompted 50-token generations (1 epoch, top-k 50)",
    function (g) {
      TX(g, 60, 132, "% of generated tokens that are memorized from the training data (1 epoch)", { "font-size": 14, fill: C.sub });
      var bars = [
        { lab: "XL · original C4", v: 1.926, y: 168, col: C.red },
        { lab: "XL · NearDup", v: 0.189, y: 228, col: C.orange },
        { lab: "XL · ExactSubstr", v: 0.138, y: 288, col: C.teal }
      ];
      var x0 = 300, scale = 170, i, els = [];
      for (i = 0; i < bars.length; i++) {
        TX(g, 60, bars[i].y + 20, bars[i].lab, { "font-size": 13, fill: C.ink });
        var b = S("rect", { x: x0, y: bars[i].y, width: 0.001, height: 26, rx: 3, fill: bars[i].col }, g);
        var t = TX(g, x0 + 10, bars[i].y + 18, "", { "font-size": 14, fill: "#052e22", "font-weight": 700 });
        els.push({ b: b, t: t, d: bars[i] });
      }
      var ten = TX(g, 660, 230, "\u2248 10\u00D7 less memorization", { "font-size": 15, fill: C.teal, "font-weight": 700, opacity: 0 });
      var note = TX(g, 60, 360, "2 epochs: 1.571% \u2192 0.264% / 0.168% · original model emits groundtruth continuations >40% of the time on duplicated prompts", { "font-size": 13, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "% memorized · original" },
        { x: 480, c: C.teal, label: "% memorized · ExactSubstr" },
        { x: 764, c: C.yellow, label: "drop factor" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt);
          for (var bi = 0; bi < els.length; bi++) {
            var el = els[bi], a = clamp(e * 2.6 - bi * 0.35, 0, 1);
            el.b.setAttribute("width", Math.max(0.001, el.d.v * scale * a));
            var inside = el.d.v * scale >= 60;
            el.t.textContent = a > 0.6 ? el.d.v.toFixed(3) + "%" : "";
            el.t.setAttribute("x", inside ? x0 + 10 : el.d.v * scale + x0 + 10);
            el.t.setAttribute("fill", inside ? "#052e22" : el.d.col);
          }
          ten.setAttribute("opacity", clamp(e * 2.6 - 1.5, 0, 1));
          note.setAttribute("opacity", clamp(e * 3.0 - 1.9, 0, 1));
          ctr.hide(clamp(e * 3 - 2, 0, 1));
          ctr.set(["1.926", "0.138", "10\u00D7"]);
        }
      };
    });

  /* ============ scene 6 — headline: better AND smaller ============ */
  step("Headline: deduplication is free quality. Perplexity never got worse — sometimes up to 10% better — while memorization dropped 10\u00D7 and datasets shrank by up to 19%.",
    "Dedup: memorization 10\u00D7 \u2193 · perplexity never worse, sometimes 10% better · up to 19% smaller datasets",
    function (g) {
      TX(g, 60, 132, "LM1B validation perplexity (lower is better)", { "font-size": 14, fill: C.sub });
      var bars = [
        { lab: "GPT-2 1.5B · original data", v: 42.16, y: 162, col: C.red, txt: "42.16" },
        { lab: "XL · deduplicated", v: 35, y: 216, col: C.teal, txt: "< 35" }
      ];
      var x0 = 300, scale = 9, i, els = [];
      for (i = 0; i < bars.length; i++) {
        TX(g, 60, bars[i].y + 20, bars[i].lab, { "font-size": 13, fill: C.ink });
        var b = S("rect", { x: x0, y: bars[i].y, width: 0.001, height: 26, rx: 3, fill: bars[i].col }, g);
        var t = TX(g, x0 + 10, bars[i].y + 18, "", { "font-size": 14, fill: "#052e22", "font-weight": 700 });
        els.push({ b: b, t: t, d: bars[i] });
      }
      var t1 = TX(g, 60, 292, "\u2713 Perplexity never got worse \u2014 up to 10% better after dedup", { "font-size": 15, fill: C.teal, opacity: 0 });
      var t2 = TX(g, 60, 322, "\u2713 Memorized emissions: 1.926% \u2192 0.138% (10\u00D7 drop)", { "font-size": 15, fill: C.teal, opacity: 0 });
      var t3 = TX(g, 60, 352, "\u2713 Datasets up to 19% smaller \u00B7 cheaper, greener training", { "font-size": 15, fill: C.teal, opacity: 0 });
      var note = TX(g, 60, 382, "on Wiki-40B, ExactSubstr dedup improves perplexity by \u2248 3 points", { "font-size": 13, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.yellow, label: "memorization drop" },
        { x: 480, c: C.teal, label: "smaller datasets" },
        { x: 764, c: C.blue, label: "best perplexity gain" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt);
          for (var bi = 0; bi < els.length; bi++) {
            var el = els[bi], a = clamp(e * 2.6 - bi * 0.4, 0, 1);
            el.b.setAttribute("width", Math.max(0.001, el.d.v * scale * a));
            el.t.textContent = a > 0.6 ? el.d.txt : "";
          }
          t1.setAttribute("opacity", clamp(e * 2.4 - 1.4, 0, 1));
          t2.setAttribute("opacity", clamp(e * 2.9 - 1.8, 0, 1));
          t3.setAttribute("opacity", clamp(e * 3.3 - 2.2, 0, 1));
          note.setAttribute("opacity", clamp(e * 3.7 - 2.6, 0, 1));
          ctr.hide(clamp(e * 3 - 2, 0, 1));
          ctr.set(["10\u00D7", "19%", "10%"]);
        }
      };
    });

  /* ============ player ============ */
  var DUR = 2600, HOLD = 500;
  function mount(el) {
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:10px;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "One sentence, copied 61,036 times \u2014 dedup fixes it", { "font-size": 29, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Lee et al., ACL 2022 \u2014 dedup cuts memorization 10\u00D7 without hurting perplexity.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) { var g = S("g", { display: "none" }, svg); return { st: st, g: g, api: st.build(g) }; });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:10px;margin-top:10px;flex-wrap:wrap;align-items:center;";
    var bPrev = document.createElement("button"); bPrev.className = "pwa-btn"; bPrev.textContent = "\u25C0 Prev";
    var bPlay = document.createElement("button"); bPlay.className = "pwa-btn"; bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.className = "pwa-btn"; bNext.textContent = "Next \u25B6";
    var capTx = document.createElement("span"); capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;";
    var indTx = document.createElement("span"); indTx.style.cssText = "font-size:13px;color:#66737f;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);
    var style = document.createElement("style");
    style.textContent = ".pwa-ctl button{min-height:44px;padding:8px 14px;border-radius:10px;border:1px solid #2b3644;background:#161d26;color:#eef3f8;font-size:14px;cursor:pointer;font-family:inherit;}.pwa-ctl button:hover{background:#1d2733;}";
    root.appendChild(style);
    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var q = new URLSearchParams(location.search);
    var qStep = parseInt(q.get("step"), 10);
    if (qStep >= 1 && qStep <= STEPS.length) { idx = qStep - 1; t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = 0; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
  }
  window.PaperAnim = { mount: mount };
})();