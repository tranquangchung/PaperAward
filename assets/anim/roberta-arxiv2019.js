/* roberta-arxiv2019 — animated explainer for Liu et al. 2019,
 * "RoBERTa: A Robustly Optimized BERT Pretraining Approach" (arXiv 1907.11692).
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/timesformer-icml2021.js.
 * Usage: <script src="assets/anim/roberta-arxiv2019.js"></script>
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
  function fade(t, a, b, c, d) { return ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c))); }

  /* ---------- palette (same as the other paper animations) ---------- */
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
        "font-size": 38, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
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

  /* ============ scene 1 — the corpus and the tokenizer ============ */
  step("Step 1: two unglamorous knobs first. The pretraining corpus grows from BERT's 16GB to 160GB+ (Books+Wikipedia, CC-News, OpenWebText, Stories), and the tokenizer becomes a 50K byte-level BPE with no unknown tokens.",
    "160GB+ of text, byte-level BPE 50K vocab — data and tokenizer as first-class knobs (Sec 3.2, 4.4)",
    function (g) {
      var bars = [
        { y: 170, w: 48, name: "Books+Wikipedia", gb: "16GB", c: C.blue },
        { y: 212, w: 228, name: "CC-News", gb: "76GB", c: C.teal },
        { y: 254, w: 114, name: "OpenWebText", gb: "38GB", c: C.blue },
        { y: 296, w: 93, name: "Stories", gb: "31GB", c: C.blue }
      ];
      TX(g, 70, 148, "pretraining corpora", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var rects = [], labels = [];
      bars.forEach(function (b, i) {
        TX(g, 70, b.y + 19, b.name, { "font-size": 14, fill: C.sub });
        rects.push(S("rect", { x: 210, y: b.y, width: 0, height: 26, rx: 4, fill: b.c, opacity: 0.9 }, g));
        labels.push(TX(g, 210 + b.w + 12, b.y + 19, b.gb, { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
      });
      var total = TX(g, 70, 356, "total: 160GB+  (XLNet used ~10x BERT's data)", { "font-size": 15, fill: C.teal, "font-weight": 700, opacity: 0 });
      /* right: tokenizer comparison */
      S("line", { x1: 480, y1: 150, x2: 480, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      var boxA = S("g", { opacity: 0 }, g);
      S("rect", { x: 510, y: 160, width: 400, height: 88, rx: 10, fill: "#141a21", stroke: C.line, "stroke-width": 1.5 }, boxA);
      TX(boxA, 530, 190, "BERT tokenizer", { "font-size": 16, "font-weight": 700, fill: C.sub });
      TX(boxA, 530, 214, "char-level BPE, 30K vocab", { "font-size": 15, fill: C.sub });
      TX(boxA, 530, 236, "+ heuristic tokenization rules", { "font-size": 14, fill: C.dim });
      var boxB = S("g", { opacity: 0 }, g);
      S("rect", { x: 510, y: 272, width: 400, height: 104, rx: 10, fill: "#141a21", stroke: C.teal, "stroke-width": 1.5 }, boxB);
      TX(boxB, 530, 302, "RoBERTa tokenizer", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(boxB, 530, 326, "byte-level BPE, 50K units (GPT-2 style)", { "font-size": 15, fill: C.ink });
      TX(boxB, 530, 348, "no unknown tokens, no preprocessing", { "font-size": 14, fill: C.sub });
      TX(boxB, 530, 368, "costs only +15M base / +20M large params", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var q = ease(t), i;
          for (i = 0; i < 4; i++) {
            var p = clamp(q * 3 - i * 0.35, 0, 1);
            rects[i].setAttribute("width", bars[i].w * p);
            labels[i].setAttribute("opacity", clamp(p * 2 - 0.6, 0, 1));
          }
          total.setAttribute("opacity", clamp(q * 3 - 1.6, 0, 1));
          boxA.setAttribute("opacity", clamp(q * 3 - 1.4, 0, 1));
          boxB.setAttribute("opacity", clamp(q * 3 - 1.9, 0, 1));
        }
      };
    });

  /* ============ scene 2 — static vs dynamic masking ============ */
  step("Step 2: BERT masks ~15% of tokens once, before training, and reuses that mask forever. RoBERTa regenerates the blanks every time a sequence is fed to the model - same fraction, never the same puzzle twice.",
    "Dynamic masking: SQuAD 2.0 dev F1 78.3 static vs 78.7 dynamic, medians of 5 seeds (Table 1)",
    function (g) {
      var N = 14, CW = 34, CH = 30, GAP = 5, X0 = 190;
      function strip(y, masked, col, label) {
        TX(g, 80, y + 20, label, { "font-size": 14, fill: C.sub, "text-anchor": "start" });
        var cells = [], i;
        for (i = 0; i < N; i++) {
          var m = masked.indexOf(i) >= 0;
          cells.push(S("rect", {
            x: X0 + i * (CW + GAP), y: y, width: CW, height: CH, rx: 4,
            fill: m ? col : "#141a21", stroke: m ? col : C.line, "stroke-width": 1.5, opacity: 0
          }, g));
        }
        return cells;
      }
      TX(g, 80, 132, "static mask (BERT): decided once, reused every epoch", { "font-size": 16, "font-weight": 700, fill: C.orange });
      var sStat = strip(148, [3, 9], C.orange);
      TX(g, 80, 226, "dynamic mask (RoBERTa): fresh 15% every pass", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var e1 = strip(242, [1, 6, 11], C.teal);
      var e2 = strip(296, [4, 8, 13], C.teal);
      var e3 = strip(350, [0, 5, 10], C.teal);
      var note = TX(g, 190, 416, "one 512-token sequence drawn as 14 cells — colored = masked (predict this token)", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var q = ease(t), i;
          for (i = 0; i < N; i++) sStat[i].setAttribute("opacity", clamp(q * 5 - 0.5, 0, 1));
          for (i = 0; i < N; i++) e1[i].setAttribute("opacity", clamp(q * 5 - 1.6, 0, 1));
          for (i = 0; i < N; i++) e2[i].setAttribute("opacity", clamp(q * 5 - 2.3, 0, 1));
          for (i = 0; i < N; i++) e3[i].setAttribute("opacity", clamp(q * 5 - 3.0, 0, 1));
        }
      };
    });
  /* ============ scene 3 — drop NSP, pack full documents ============ */
  step("Step 3: BERT spends half of every sequence on a segment pair and an NSP quiz - 'did B really follow A?'. RoBERTa deletes that objective, so each 512-token sequence packs consecutive sentences (or a whole document) instead.",
    "Drop NSP, pack full documents: SQuAD 2.0 F1 78.7 to 79.7, RACE 64.2 to 65.6 (Table 2)",
    function (g) {
      function box(x, y, w, h, fill, stroke) {
        return S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: fill, stroke: stroke, "stroke-width": 1.5, opacity: 0 }, g);
      }
      TX(g, 80, 138, "BERT: segment-pair input + NSP", { "font-size": 16, "font-weight": 700, fill: C.orange });
      var bCls = box(80, 152, 54, 44, "#141a21", C.line);
      var bA = box(142, 152, 200, 44, "#141a21", C.line);
      var bSep1 = box(350, 152, 54, 44, "#141a21", C.line);
      var bB = box(412, 152, 200, 44, "#141a21", C.line);
      var bSep2 = box(620, 152, 54, 44, "#141a21", C.line);
      var bertTx = [];
      ["[CLS]", "Segment A: sentences", "[SEP]", "Segment B: other text", "[SEP]"].forEach(function (s, i) {
        bertTx.push(TX(g, [107, 242, 377, 512, 647][i], 180, s, { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      });
      var quiz = S("g", { opacity: 0 }, g);
      S("rect", { x: 142, y: 212, width: 470, height: 42, rx: 8, fill: "#141a21", stroke: C.orange, "stroke-width": 1.5 }, quiz);
      TX(quiz, 377, 239, "NSP loss: did B truly follow A?   yes / no", { "font-size": 15, fill: C.orange, "text-anchor": "middle" });
      var strike = S("line", { x1: 150, y1: 233, x2: 150, y2: 233, stroke: C.red, "stroke-width": 3 }, quiz);
      var dropTx = TX(g, 632, 239, "dropped", { "font-size": 15, "font-weight": 700, fill: C.red, opacity: 0 });
      TX(g, 80, 306, "RoBERTa: full-sentences / doc-sentences, no NSP", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var rCls = box(80, 320, 54, 44, "#141a21", C.line);
      var rs = [], i;
      for (i = 0; i < 5; i++) rs.push(box(142 + i * 112, 320, 104, 44, "#141a21", C.teal));
      var rClsTx = TX(g, 107, 348, "[CLS]", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var sentTx = [];
      for (i = 0; i < 5; i++) sentTx.push(TX(g, 194 + i * 112, 348, "s" + (i + 1), { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      TX(g, 80, 396, "consecutive sentences, packed to 512 tokens - wider context for the MLM", { "font-size": 14, fill: C.dim });
      var nums = S("g", { opacity: 0 }, g);
      TX(nums, 700, 330, "SQuAD 2.0 F1", { "font-size": 14, fill: C.dim });
      TX(nums, 700, 356, "78.7 → 79.7", { "font-size": 18, "font-weight": 800, fill: C.ink });
      TX(nums, 700, 384, "RACE  64.2 → 65.6", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var q = ease(t), i;
          var p1 = clamp(q * 4, 0, 1);
          [bCls, bA, bSep1, bB, bSep2].forEach(function (b) { b.setAttribute("opacity", p1); });
          var tx1 = clamp(q * 4 - 0.6, 0, 1);
          for (i = 0; i < bertTx.length; i++) bertTx[i].setAttribute("opacity", tx1);
          quiz.setAttribute("opacity", clamp(q * 4 - 1.2, 0, 1));
          strike.setAttribute("x2", 150 + 454 * clamp((q - 0.45) / 0.15, 0, 1));
          dropTx.setAttribute("opacity", clamp(q * 4 - 2.2, 0, 1));
          var p2 = clamp(q * 4 - 1.6, 0, 1);
          rCls.setAttribute("opacity", p2);
          rClsTx.setAttribute("opacity", clamp(p2 * 1.6 - 0.3, 0, 1));
          for (i = 0; i < 5; i++) {
            rs[i].setAttribute("opacity", clamp(p2 * 1.6 - i * 0.15, 0, 1));
            sentTx[i].setAttribute("opacity", clamp(p2 * 1.6 - i * 0.15 - 0.3, 0, 1));
          }
          nums.setAttribute("opacity", clamp(q * 4 - 2.6, 0, 1));
        }
      };
    });

  /* ============ scene 4 — batch size at equal compute ============ */
  step("Step 4: with the same epochs over the data (same compute, via gradient accumulation), batch size changes everything: 256x1M steps, 2Kx125K, or 8Kx31K. The middle setting gives the best perplexity and end-task accuracy.",
    "Equal compute, batch 2K wins (ppl 3.68); final RoBERTa trains at batch 8K (Table 3)",
    function (g) {
      TX(g, 480, 140, "same epochs = same compute (gradient accumulation)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 166, "held-out MLM perplexity (lower is better) and MNLI-m dev accuracy", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var defs = [
        { x: 210, ppl: 3.99, acc: "84.7", lab: "batch 256 · 1M steps", c: C.grey },
        { x: 430, ppl: 3.68, acc: "85.2", lab: "batch 2K · 125K steps", c: C.teal },
        { x: 650, ppl: 3.77, acc: "84.6", lab: "batch 8K · 31K steps", c: C.grey }
      ];
      var BASE = 400, rects = [], vals = [];
      defs.forEach(function (d) {
        rects.push(S("rect", { x: d.x, y: BASE, width: 130, height: 0, rx: 4, fill: d.c, opacity: 0.92 }, g));
        vals.push(TX(g, d.x + 65, BASE - 10, d.ppl.toFixed(2), { "font-size": 20, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        TX(g, d.x + 65, 428, d.lab, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        TX(g, d.x + 65, 450, "MNLI-m " + d.acc, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      });
      TX(g, 90, 250, "ppl", { "font-size": 14, fill: C.dim });
      S("line", { x1: 80, y1: BASE, x2: 880, y2: BASE, stroke: C.line, "stroke-width": 1 }, g);
      return {
        update: function (t) {
          var q = ease(t), i;
          for (i = 0; i < 3; i++) {
            var p = clamp(q * 3 - i * 0.4, 0, 1);
            var h = defs[i].ppl * 45 * p;
            rects[i].setAttribute("height", h);
            rects[i].setAttribute("y", BASE - h);
            vals[i].setAttribute("y", BASE - h - 10);
            vals[i].setAttribute("opacity", clamp(p * 2 - 0.5, 0, 1));
          }
        }
      };
    });
  /* ============ scene 5 — more data, then more steps ============ */
  step("Step 5: aggregate everything into RoBERTa-large (355M params, same as BERT-large) and scale the two under-emphasized factors: 16GB to 160GB of text, then 100K to 500K steps at batch 8K on 1024 V100 GPUs. Every increment helps.",
    "More data then more steps: SQuAD 2.0 dev F1 87.3 to 89.4; longest model shows no overfitting (Table 4)",
    function (g) {
      TX(g, 480, 140, "SQuAD 2.0 dev F1 - each bar accumulates the rows above (Table 4)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 166, "1024 V100 GPUs ≈ 1 day per 100K steps · MNLI-m rises 89.0 → 90.2 in lockstep", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var defs = [
        { x: 105, v: 87.3, c: C.grey, lab: ["Books+Wiki 16GB", "100K steps"] },
        { x: 315, v: 87.7, c: C.blue, lab: ["+ CC-News, OpenWebText,", "Stories → 160GB · 100K"] },
        { x: 525, v: 88.7, c: C.blue, lab: ["160GB", "300K steps"] },
        { x: 735, v: 89.4, c: C.teal, lab: ["160GB", "500K steps"] }
      ];
      var BASE = 410, rects = [], vals = [];
      defs.forEach(function (d) {
        rects.push(S("rect", { x: d.x, y: BASE, width: 130, height: 0, rx: 4, fill: d.c, opacity: 0.92 }, g));
        vals.push(TX(g, d.x + 65, BASE - 10, d.v.toFixed(1), { "font-size": 19, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        TX(g, d.x + 65, 436, d.lab[0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(g, d.x + 65, 454, d.lab[1], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      });
      S("line", { x1: 80, y1: BASE, x2: 890, y2: BASE, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 84, 250, "F1", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var q = ease(t), i;
          for (i = 0; i < 4; i++) {
            var p = clamp(q * 3 - i * 0.35, 0, 1);
            var h = (defs[i].v - 85) * 30 * p;
            rects[i].setAttribute("height", h);
            rects[i].setAttribute("y", BASE - h);
            vals[i].setAttribute("y", BASE - h - 8);
            vals[i].setAttribute("opacity", clamp(p * 2 - 0.5, 0, 1));
          }
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Step 6: the payoff. Single-model RoBERTa takes the GLUE test average record (88.5, ensembles), beats XLNet on SQuAD 2.0 test with no external data (86.8/89.8), and jumps to 83.2 on RACE - all with BERT's architecture and BERT's MLM loss.",
    "GLUE test avg 88.5 — new SOTA; SQuAD 2.0 test F1 89.8 and RACE 83.2 with no extra data",
    function (g) {
      TX(g, 60, 142, "GLUE test average (ensembles, leaderboard July 2019)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var defs = [
        { y: 165, v: 88.5, name: "RoBERTa", c: C.teal },
        { y: 213, v: 88.4, name: "XLNet", c: C.grey },
        { y: 261, v: 87.6, name: "MT-DNN", c: C.grey },
        { y: 309, v: 86.3, name: "ALICE", c: C.grey }
      ];
      var X0 = 250, WMAX = 520, VMIN = 84;
      var rects = [], vals = [];
      defs.forEach(function (d) {
        TX(g, X0 - 14, d.y + 21, d.name, { "font-size": 15, fill: d.c === C.teal ? C.teal : C.sub, "text-anchor": "end", "font-weight": d.c === C.teal ? 700 : 400 });
        rects.push(S("rect", { x: X0, y: d.y, width: 0, height: 28, rx: 4, fill: d.c, opacity: 0.92 }, g));
        vals.push(TX(g, X0 + 10, d.y + 21, d.v.toFixed(1), { "font-size": 17, "font-weight": 800, fill: C.ink, opacity: 0 }));
      });
      var note = TX(g, 60, 372, "SQuAD 2.0 test: 86.8 EM / 89.8 F1, single model, no external data (XLNet: 86.3/89.1 with data) · RACE test: 83.2 vs XLNet 81.7", { "font-size": 14, fill: C.dim });
      var counters = makeCounters(g, [
        { x: 200, c: C.teal, label: "GLUE test avg" },
        { x: 480, c: C.blue, label: "SQuAD 2.0 test F1" },
        { x: 760, c: C.orange, label: "RACE test acc" }
      ]);
      return {
        update: function (t) {
          var q = ease(t), i;
          for (i = 0; i < 4; i++) {
            var p = clamp(q * 2.6 - i * 0.35, 0, 1);
            var w = WMAX * (defs[i].v - VMIN) / 4.5 * p;
            rects[i].setAttribute("width", w);
            vals[i].setAttribute("x", X0 + w + 10);
            vals[i].setAttribute("opacity", clamp(p * 2 - 0.6, 0, 1));
          }
          note.setAttribute("opacity", clamp(q * 2.6 - 1.4, 0, 1));
          counters.set([
            (84 + 4.5 * q).toFixed(1),
            (85 + 4.8 * q).toFixed(1),
            (78 + 5.2 * q).toFixed(1)
          ]);
          counters.hide(clamp(q * 3 - 1.2, 0, 1));
        }
      };
    });

  /* ============ engine (same as the other paper animations) ============ */
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "RoBERTa: BERT Was Undertrained", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Liu et al., Facebook AI, arXiv 2019 - same BERT architecture, a re-optimized pretraining recipe.",
      { "font-size": 16, fill: C.sub });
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