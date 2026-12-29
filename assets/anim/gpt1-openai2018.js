/* GPT-1 (OpenAI 2018) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ollda-nips2010.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ============ Scene 1: the problem and the two-stage fix ============ */
  step(
    "Labels are scarce for every task, but raw text is everywhere. GPT-1's answer: pre-train on unlabeled books, then fine-tune each task.",
    "One corpus, one model — then cheap adaptation per task.",
    function (g) {
      /* left panel: labeled data is scarce */
      S("rect", { x: 55, y: 110, width: 385, height: 270, rx: 10, fill: "none", stroke: C.line }, g);
      TX(g, 75, 138, "Labeled data per task: scarce", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var rows = [
        { name: "RTE", w: 8, val: "2,490 examples", c: C.red },
        { name: "STS-B", w: 16, val: "~5.7k examples", c: C.orange },
        { name: "SNLI", w: 160, val: "~550k — the largest", c: C.blue }
      ];
      var bars = [], i;
      for (i = 0; i < 3; i++) {
        var ry = 170 + i * 52;
        TX(g, 75, ry + 15, rows[i].name, { "font-size": 14, fill: C.sub });
        bars.push(S("rect", { x: 165, y: ry, width: 0, height: 22, rx: 3, fill: rows[i].c, opacity: 0.85 }, g));
        TX(g, 165, ry + 38, rows[i].val, { "font-size": 12.5, fill: C.dim });
      }
      TX(g, 75, 352, "12 understanding tasks — each needs its own labels", { "font-size": 14, fill: C.sub });

      /* right panel: the two-stage recipe */
      S("rect", { x: 470, y: 110, width: 435, height: 270, rx: 10, fill: "none", stroke: C.line }, g);
      TX(g, 490, 138, "GPT-1: one task-agnostic recipe", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var b1 = S("g", {}, g);
      S("rect", { x: 495, y: 156, width: 385, height: 78, rx: 8, fill: "#12241f", stroke: C.teal }, b1);
      TX(b1, 512, 182, "Stage 1 — Generative pre-training", { "font-size": 15.5, "font-weight": 700, fill: C.teal });
      TX(b1, 512, 204, "next-token LM over 7,000+ books", { "font-size": 14, fill: C.sub });
      TX(b1, 512, 224, "zero labels needed", { "font-size": 14, fill: C.dim });
      var arrow = S("path", { d: "M687,238 l0,22 m-7,-8 l7,9 l7,-9", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
      var b2 = S("g", {}, g);
      S("rect", { x: 495, y: 266, width: 385, height: 78, rx: 8, fill: "#141d29", stroke: C.blue }, b2);
      TX(b2, 512, 292, "Stage 2 — Discriminative fine-tuning", { "font-size": 15.5, "font-weight": 700, fill: C.blue });
      TX(b2, 512, 314, "per task: add one linear layer, train", { "font-size": 14, fill: C.sub });
      TX(b2, 512, 334, "3 epochs was enough for most tasks", { "font-size": 14, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 160, c: C.red, label: "smallest labeled set (RTE)" },
        { x: 480, c: C.teal, label: "unlabeled books (BooksCorpus)" },
        { x: 800, c: C.blue, label: "understanding tasks studied" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.6, 0, 1));
          bars[0].setAttribute("width", rows[0].w * e);
          bars[1].setAttribute("width", rows[1].w * e);
          bars[2].setAttribute("width", rows[2].w * e);
          b1.setAttribute("opacity", ease(clamp(t * 2.2 - 0.2, 0, 1)));
          arrow.setAttribute("opacity", ease(clamp(t * 2.2 - 0.7, 0, 1)));
          b2.setAttribute("opacity", ease(clamp(t * 2.2 - 0.9, 0, 1)));
          ctr.set(["2,490", "7,000+", "12"]);
        }
      };
    }
  );

  /* ============ Scene 2: stage 1 — next-token pre-training ============ */
  step(
    "Stage 1: predict the next word, again and again, across 7,000+ books. No labels — the text itself is the supervision.",
    "Eq. 1: L₁(U) = Σ log P(uᵢ | uᵢ₋ₖ … uᵢ₋₁; Θ), trained with SGD.",
    function (g) {
      /* token row */
      var toks = ["⟨s⟩", "Call", "me", "Ishmael", "."];
      var tw = [46, 58, 46, 92, 34], x = 60, i;
      for (i = 0; i < toks.length; i++) {
        S("rect", { x: x, y: 130, width: tw[i], height: 34, rx: 6, fill: "#1a222c", stroke: C.line }, g);
        TX(g, x + tw[i] / 2, 152, toks[i], { "font-size": 14.5, "text-anchor": "middle", fill: C.ink });
        x += tw[i] + 8;
      }
      var qb = S("rect", { x: x, y: 130, width: 40, height: 34, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      var qt = TX(g, x + 20, 152, "?", { "font-size": 17, "text-anchor": "middle", "font-weight": 800, fill: C.teal });
      TX(g, 60, 190, "the model has seen the context… now it must score the next token", { "font-size": 13.5, fill: C.dim });

      /* distribution panel */
      S("rect", { x: 560, y: 112, width: 345, height: 168, rx: 10, fill: "none", stroke: C.line }, g);
      TX(g, 580, 140, "P(next word | context)", { "font-size": 15.5, "font-weight": 700, fill: C.ink });
      var dist = [{ w: "whale", h: 88, c: C.teal }, { w: "sea", h: 62, c: C.blue }, { w: "man", h: 44, c: C.dim }, { w: "ship", h: 30, c: C.dim }];
      var dbars = [];
      for (i = 0; i < 4; i++) {
        var bx = 588 + i * 78, by = 252;
        TX(g, bx + 24, by + 16, dist[i].w, { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
        dbars.push(S("rect", { x: bx, y: by, width: 48, height: 0, rx: 3, fill: dist[i].c, opacity: 0.85 }, g));
      }
      TX(g, 731, 168, "learned from 7,000 books", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });

      /* Eq. 1 card */
      S("rect", { x: 55, y: 216, width: 480, height: 64, rx: 8, fill: "#12241f", stroke: C.line }, g);
      TX(g, 75, 244, "L₁(U) = Σᵢ log P(uᵢ | uᵢ₋ₖ, …, uᵢ₋₁; Θ)", { "font-size": 18, "font-weight": 700, fill: C.teal });
      TX(g, 75, 268, "maximize the likelihood of every token given its k predecessors", { "font-size": 13.5, fill: C.sub });

      /* model spec card */
      S("rect", { x: 55, y: 294, width: 850, height: 102, rx: 8, fill: "#141b23", stroke: C.line }, g);
      var specs = [
        ["12-layer decoder-only Transformer", "768-dim states · 12 attention heads · 3072-dim feed-forward"],
        ["BPE vocabulary: 40,000 merges", "GELU · learned positions · dropout 0.1"],
        ["Adam, max lr 2.5e-4", "warmup 2000 + cosine decay · 100 epochs"],
        ["batches: 64 × 512-token sequences", "corpus: BooksCorpus (long contiguous text)"]
      ];
      for (i = 0; i < 4; i++) {
        TX(g, 75 + (i % 2) * 425, 320 + Math.floor(i / 2) * 46, specs[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink });
        TX(g, 75 + (i % 2) * 425, 340 + Math.floor(i / 2) * 46, specs[i][1], { "font-size": 13, fill: C.dim });
      }
      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "decoder layers" },
        { x: 480, c: C.blue, label: "state dimensions" },
        { x: 800, c: C.orange, label: "ppl on 1B Word Benchmark" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.8, 0, 1));
          for (i = 0; i < 4; i++) {
            var h = dist[i].h * ease(clamp(t * 2 - 0.3 - i * 0.12, 0, 1));
            dbars[i].setAttribute("height", h);
            dbars[i].setAttribute("y", 252 - h);
          }
          qb.setAttribute("opacity", 0.55 + 0.45 * Math.abs(Math.sin(t * 6)));
          ctr.set(["12", "768", "18.4"]);
        }
      };
    }
  );
  /* ============ Scene 3: stage 2 — task-aware input transformations ============ */
  step(
    "Stage 2 adds no new architecture: every task — pairs, QA triplets — is flattened into one token sequence with delimiter tokens.",
    "Only new parameters per task: one linear output layer and delimiter embeddings.",
    function (g) {
      function tok(x, y, w, label, fill, txtc) {
        S("rect", { x: x, y: y, width: w, height: 28, rx: 5, fill: fill || "#223047", stroke: C.line }, g);
        TX(g, x + w / 2, y + 19, label, { "font-size": 12.5, "text-anchor": "middle", fill: txtc || C.sub });
        return x + w;
      }
      function tbox(x, y, w, label, c, fillc) {
        S("rect", { x: x, y: y, width: w, height: 28, rx: 5, fill: fillc, stroke: c }, g);
        TX(g, x + w / 2, y + 19, label, { "font-size": 12.5, "text-anchor": "middle", fill: c });
        return x + w;
      }
      var rows = g, i;
      /* Classification */
      TX(g, 60, 136, "Classification", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      var x = 200;
      x = tok(x, 118, 50, "Start"); x = tok(x, 118, 62, "Text", "#2e3a55");
      x = tok(x, 118, 44, "Ext.", "#3a3550");
      TX(g, x + 4, 137, "→", { "font-size": 14, fill: C.dim });
      x = tbox(x + 22, 118, 100, "Transformer", C.teal, "#12241f");
      TX(g, x + 4, 137, "→", { "font-size": 14, fill: C.dim });
      tbox(x + 22, 118, 62, "Linear", C.orange, "#2b2113");
      /* Entailment */
      TX(g, 60, 186, "Entailment", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      x = 200;
      x = tok(x, 168, 50, "Start"); x = tok(x, 168, 74, "Premise", "#2e3a55");
      x = tok(x, 168, 40, "$", "#4a3040", C.red); x = tok(x, 168, 84, "Hypothesis", "#2e3a55");
      x = tok(x, 168, 44, "Ext.", "#3a3550");
      TX(g, x + 4, 187, "→", { "font-size": 14, fill: C.dim });
      x = tbox(x + 22, 168, 100, "Transformer", C.teal, "#12241f");
      TX(g, x + 4, 187, "→", { "font-size": 14, fill: C.dim });
      tbox(x + 22, 168, 62, "Linear", C.orange, "#2b2113");
      /* Similarity — both orders, then add */
      TX(g, 60, 246, "Similarity", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      TX(g, 60, 266, "(both orders)", { "font-size": 12.5, fill: C.dim });
      x = 200;
      x = tok(x, 220, 50, "Start"); x = tok(x, 220, 62, "Text 1", "#2e3a55");
      x = tok(x, 220, 40, "$", "#4a3040", C.red); x = tok(x, 220, 62, "Text 2", "#2e3a55");
      x = tok(x, 220, 44, "Ext.", "#3a3550");
      x = tbox(x + 22, 220, 100, "Transformer", C.teal, "#12241f");
      var x2 = 200;
      x2 = tok(x2, 254, 50, "Start"); x2 = tok(x2, 254, 62, "Text 2", "#2e3a55");
      x2 = tok(x2, 254, 40, "$", "#4a3040", C.red); x2 = tok(x2, 254, 62, "Text 1", "#2e3a55");
      x2 = tok(x2, 254, 44, "Ext.", "#3a3550");
      tbox(x2 + 22, 254, 100, "Transformer", C.teal, "#12241f");
      S("circle", { cx: 610, cy: 251, r: 13, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 610, 256, "+", { "font-size": 15, "text-anchor": "middle", fill: C.blue });
      TX(g, 578, 236, "→", { "font-size": 13, fill: C.dim });
      TX(g, 578, 270, "→", { "font-size": 13, fill: C.dim });
      TX(g, 632, 256, "→", { "font-size": 14, fill: C.dim });
      tbox(654, 237, 62, "Linear", C.orange, "#2b2113");
      /* Multiple choice (QA) */
      TX(g, 60, 316, "Multiple choice", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      TX(g, 60, 336, "(question answering)", { "font-size": 12.5, fill: C.dim });
      x = 200;
      x = tok(x, 298, 50, "Start"); x = tok(x, 298, 70, "Context", "#2e3a55");
      x = tok(x, 298, 40, "$", "#4a3040", C.red); x = tok(x, 298, 74, "Answer 1", "#2e3a55");
      x = tok(x, 298, 44, "Ext.", "#3a3550");
      TX(g, x + 4, 317, "→", { "font-size": 14, fill: C.dim });
      x = tbox(x + 22, 298, 100, "Transformer", C.teal, "#12241f");
      TX(g, x + 4, 317, "→", { "font-size": 14, fill: C.dim });
      x = tbox(x + 22, 298, 62, "Linear", C.orange, "#2b2113");
      TX(g, x + 14, 317, "→ softmax", { "font-size": 13, fill: C.sub });
      x = 200;
      x = tok(x, 332, 50, "Start"); x = tok(x, 332, 70, "Context", "#2e3a55");
      x = tok(x, 332, 40, "$", "#4a3040", C.red); x = tok(x, 332, 74, "Answer N", "#2e3a55");
      x = tok(x, 332, 44, "Ext.", "#3a3550");
      TX(g, x + 4, 351, "→ … one sequence per answer, N forward passes", { "font-size": 12.5, fill: C.dim });
      /* bottom note */
      S("rect", { x: 55, y: 372, width: 850, height: 26, rx: 6, fill: "#141b23", stroke: C.line }, g);
      TX(g, 75, 390, "New parameters per task: one linear output layer + delimiter embeddings — the 12 pretrained blocks are reused unchanged.", { "font-size": 13.5, fill: C.sub });

      var ctr = makeCounters(g, [
        { x: 160, c: C.orange, label: "new layer per task" },
        { x: 480, c: C.teal, label: "epochs to fine-tune" },
        { x: 800, c: C.blue, label: "aux-LM weight λ" }
      ]);
      return {
        update: function (t) { ctr.set(["1", "3", "0.5"]); },
        _rows: rows
      };
    }
  );

  /* ============ Scene 4: ablations — what actually matters ============ */
  step(
    "Ablations (Table 5, average over 9 tasks): pre-training is worth ~15 points; the Transformer beats the LSTM by 5.6; the auxiliary LM mainly helps large datasets.",
    "Same 9 tasks, same fine-tuning — only the model changes.",
    function (g) {
      var data = [
        { label: "Full model (pre-train + aux LM)", v: 74.7, c: C.teal },
        { label: "w/o aux LM objective", v: 75.0, c: "#66737f" },
        { label: "LSTM instead of Transformer", v: 69.1, c: C.orange },
        { label: "w/o pre-training", v: 59.9, c: C.red }
      ];
      var rows = [], i;
      var x0 = 300, sc = 6;
      /* axis ticks */
      TX(g, x0, 128, "0", { "font-size": 12, fill: C.dim });
      TX(g, x0 + 300, 128, "50", { "font-size": 12, fill: C.dim });
      TX(g, x0 + 450, 128, "75", { "font-size": 12, fill: C.dim });
      S("line", { x1: x0, y1: 134, x2: x0, y2: 356, stroke: C.line }, g);
      for (i = 0; i < data.length; i++) {
        var y = 150 + i * 52;
        TX(g, 60, y + 20, data[i].label, { "font-size": 13.5, fill: C.ink });
        var bar = S("rect", { x: x0, y: y, width: 0, height: 30, rx: 4, fill: data[i].c }, g);
        var val = TX(g, x0 + 8, y + 21, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
        rows.push({ bar: bar, val: val, d: data[i] });
      }
      S("rect", { x: 55, y: 368, width: 850, height: 28, rx: 6, fill: "#141b23", stroke: C.line }, g);
      TX(g, 75, 387, "Aux-LM: helps large sets, hurts small ones (≈ equal avg). Transfer: each added pretrained layer helps — up to +9% MultiNLI (Fig 2 left).", { "font-size": 12.5, fill: C.sub });

      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "full model avg. score" },
        { x: 480, c: C.red, label: "lost w/o pre-training" },
        { x: 800, c: C.orange, label: "lost to LSTM swap" }
      ]);
      return {
        update: function (t) {
          for (var j = 0; j < rows.length; j++) {
            var e = ease(clamp((t - j * 0.08) * 2.2));
            var r = rows[j];
            var w = r.d.v * sc * e;
            r.bar.setAttribute("width", w);
            r.val.setAttribute("x", x0 + w + 8);
            r.val.textContent = (r.d.v * e).toFixed(1);
          }
          ctr.set(["74.7", "-14.8", "-5.6"]);
        }
      };
    }
  );

  /* ============ Scene 5: headline — 9 of 12 at state of the art ============ */
  step(
    "With 12–15% fewer parameters than competing ensembles, GPT-1 reaches state of the art on 9 of the 12 datasets.",
    "Previous best single-model scores (Tables 2–4) vs GPT-1.",
    function (g) {
      var data = [
        { name: "Story Cloze", prev: 77.6, ours: 86.5, d: "+8.9" },
        { name: "RACE", prev: 53.3, ours: 59.0, d: "+5.7" },
        { name: "QNLI", prev: 82.3, ours: 88.1, d: "+5.8" },
        { name: "CoLA", prev: 35.0, ours: 45.4, d: "+10.4" },
        { name: "GLUE avg", prev: 68.9, ours: 72.8, d: "+3.9" }
      ];
      var base = 372, sc = 2.7;
      /* legend (above right panel, clear of the tall bars) */
      S("rect", { x: 700, y: 108, width: 14, height: 14, rx: 3, fill: C.orange }, g);
      TX(g, 720, 120, "prev. best", { "font-size": 13, fill: C.sub });
      S("rect", { x: 802, y: 108, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 822, 120, "GPT-1", { "font-size": 13, fill: C.sub });
      S("line", { x1: 90, y1: base, x2: 668, y2: base, stroke: C.line }, g);
      var pairs = [], i;
      for (i = 0; i < data.length; i++) {
        var cx = 145 + i * 112;
        var b1 = S("rect", { x: cx - 40, y: base, width: 36, height: 0, rx: 4, fill: C.orange }, g);
        var b2 = S("rect", { x: cx + 4, y: base, width: 36, height: 0, rx: 4, fill: C.teal }, g);
        var v1 = TX(g, cx - 22, base - 8, "", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        var v2 = TX(g, cx + 22, base - 8, "", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
        var d = TX(g, cx + 22, base - 26, "", { "font-size": 12, "text-anchor": "middle", fill: C.teal });
        TX(g, cx, base + 20, data[i].name, { "font-size": 13, "text-anchor": "middle", fill: C.ink });
        pairs.push({ b1: b1, b2: b2, v1: v1, v2: v2, d: d, p: data[i] });
      }
      /* right panel */
      S("rect", { x: 690, y: 140, width: 215, height: 210, rx: 10, fill: "#141b23", stroke: C.line }, g);
      TX(g, 797, 172, "9 of 12", { "font-size": 30, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(g, 797, 194, "datasets at SOTA", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink });
      TX(g, 706, 226, "vs multi-task models", { "font-size": 12.5, fill: C.sub });
      TX(g, 706, 246, "with 5x–9x more", { "font-size": 12.5, fill: C.sub });
      TX(g, 706, 266, "task-specific params", { "font-size": 12.5, fill: C.sub });
      TX(g, 706, 296, "One model, one", { "font-size": 12.5, fill: C.sub });
      TX(g, 706, 316, "architecture, one", { "font-size": 12.5, fill: C.sub });
      TX(g, 706, 336, "set of weights.", { "font-size": 12.5, fill: C.sub });

      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "datasets at state of the art" },
        { x: 480, c: C.teal, label: "Story Cloze gain (points)" },
        { x: 800, c: C.blue, label: "GLUE average score" }
      ]);
      return {
        update: function (t) {
          for (var j = 0; j < pairs.length; j++) {
            var e = ease(clamp((t - j * 0.07) * 2.4));
            var p = pairs[j];
            var h1 = p.p.prev * sc * e, h2 = p.p.ours * sc * e;
            p.b1.setAttribute("height", h1); p.b1.setAttribute("y", base - h1);
            p.b2.setAttribute("height", h2); p.b2.setAttribute("y", base - h2);
            p.v1.setAttribute("y", base - h1 - 8);
            p.v2.setAttribute("y", base - h2 - 8);
            p.v1.textContent = (p.p.prev * e).toFixed(1);
            p.v2.textContent = (p.p.ours * e).toFixed(1);
            p.d.setAttribute("y", base - h2 - 26);
            p.d.textContent = p.p.d;
          }
          ctr.set(["9/12", "+8.9", "72.8"]);
        }
      };
    }
  );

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
    TX(svg, 40, 54, "GPT-1: pre-train, then fine-tune", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Improving Language Understanding by Generative Pre-Training — Radford et al., OpenAI 2018",
      { "font-size": 16, fill: C.sub });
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