/* t5-jmlr2020 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/t5-jmlr2020.js.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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

  /* ============ scene 1 — every task is text-to-text ============ */
  step("Step 1 — convert every task to text: a prefix in, a string out, no task heads.",
    "translation, sentiment, similarity and regression all become one prediction problem",
    function (g) {
      var i, a = [], rows = [
        ["translate English to German:", C.blue, "The dog runs.", C.ink, "Der Hund läuft.", C.teal],
        ["sst2 sentence:", C.orange, "This movie was great.", C.ink, "positive", C.teal],
        ["sts-b sentence:", C.purple, "A man is eating a meal.", C.ink, "4.6", C.teal]
      ];
      for (i = 0; i < 3; i++) {
        a.push(S("rect", { x: 60, y: 130 + i * 62, width: 250, height: 38, rx: 7, fill: "rgba(238,243,248,0.05)", stroke: rows[i][1], "stroke-width": 1.6, opacity: 0 }, g));
        a.push(TX(g, 72, 155 + i * 62, rows[i][0], { "font-size": 14, fill: rows[i][1], opacity: 0 }));
        a.push(S("rect", { x: 322, y: 130 + i * 62, width: 250, height: 38, rx: 7, fill: "rgba(238,243,248,0.05)", stroke: C.line, "stroke-width": 1.4, opacity: 0 }, g));
        a.push(TX(g, 334, 155 + i * 62, rows[i][2], { "font-size": 14, fill: rows[i][3], opacity: 0 }));
        a.push(S("path", { d: "M582 149 L620 149", stroke: C.sub, "stroke-width": 2, opacity: 0 }, g));
        a.push(S("path", { d: "M620 143 L630 149 L620 155 z", fill: C.sub, opacity: 0 }, g));
        a.push(S("rect", { x: 640, y: 130 + i * 62, width: 170, height: 38, rx: 7, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g));
        a.push(TX(g, 652, 155 + i * 62, rows[i][4], { "font-size": 14, fill: C.teal, opacity: 0 }));
      }
      a.push(S("rect", { x: 60, y: 322, width: 750, height: 40, rx: 8, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.8, opacity: 0 }, g));
      a.push(TX(g, 435, 348, "one Transformer · one cross-entropy loss · the model only knows the prefix", { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      var note = TX(g, 60, 392, "regression is mapped to 21 discrete classes (1-5 in 0.2 steps) — still text out", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "tasks shown" },
        { x: 480, c: C.blue, label: "losses for all NLP" },
        { x: 760, c: C.orange, label: "per-task heads" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.1, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
          cnt.set(t > 0.85 ? ["3", "1", "0"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — C4 + span corruption ============ */
  step("Step 2 — build C4 from the web, then corrupt spans: the model must reconstruct text.",
    "rules-filter Common Crawl into 750GB; 15% of tokens hidden in spans of mean length 3",
    function (g) {
      var i, a = [];
      a.push(S("rect", { x: 60, y: 126, width: 240, height: 40, rx: 8, fill: "rgba(238,243,248,0.05)", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 180, 152, "Common Crawl", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M180 170 L180 196", stroke: C.sub, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M174 196 L180 206 L186 196 z", fill: C.sub, opacity: 0 }, g));
      a.push(TX(g, 60, 226, "rules: punctuation, boilerplate,", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 246, "dedupe near-duplicate spans", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: "M180 256 L180 282", stroke: C.sub, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M174 282 L180 292 L186 282 z", fill: C.sub, opacity: 0 }, g));
      a.push(S("rect", { x: 60, y: 296, width: 240, height: 44, rx: 8, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 1.8, opacity: 0 }, g));
      a.push(TX(g, 180, 324, "C4 · 750 GB", { "font-size": 17, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      var toks = ["Thank", "you", "for", "<X>", "me", "to", "your", "<Y>", "last", "week", "."], x = 340;
      for (i = 0; i < toks.length; i++) {
        var hot = toks[i][0] === "<";
        a.push(S("rect", { x: x, y: 130, width: hot ? 40 : 48, height: 36, rx: 6, fill: hot ? "rgba(245,166,35,0.14)" : "rgba(238,243,248,0.05)", stroke: hot ? C.orange : C.line, "stroke-width": 1.4, opacity: 0 }, g));
        a.push(TX(g, x + (hot ? 20 : 24), 154, toks[i], { "font-size": 14, fill: hot ? C.orange : C.ink, "text-anchor": "middle", opacity: 0 }));
        x += (hot ? 40 : 48) + 5;
      }
      a.push(TX(g, 340, 200, "target:  <Z> inviting <X> party <Y> <Z>", { "font-size": 15, fill: C.teal, opacity: 0 }));
      a.push(S("rect", { x: 340, y: 226, width: 130, height: 38, rx: 7, fill: "none", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 405, 251, "15% tokens", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 482, y: 226, width: 130, height: 38, rx: 7, fill: "none", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 547, 251, "span ≈ 3", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 624, y: 226, width: 176, height: 38, rx: 7, fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 712, 251, "+9.5 GLUE vs LM (83.28 vs 73.78)", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      var note = TX(g, 60, 366, "denoising forces whole-phrase understanding; the ablation beats plain language modeling", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "C4 size" },
        { x: 480, c: C.orange, label: "tokens corrupted" },
        { x: 760, c: C.blue, label: "mean span length" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.025) / 0.1, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
          cnt.set(t > 0.85 ? ["750GB", "15%", "≈3"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — scale on a fixed recipe ============ */
  step("Step 3 — scale on a fixed recipe: bigger models beat more steps at equal compute.",
    "same corruption, same optimizer, same schedule while parameters grow 60M → 11B",
    function (g) {
      var i, a = [], models = [["220M", 37], ["770M", 70], ["3B", 139], ["11B", 255]], bars = [];
      for (i = 0; i < 4; i++) {
        bars.push(S("rect", { x: 80 + i * 110, y: 380 - models[i][1], width: 84, height: models[i][1], rx: 6, fill: i === 3 ? C.teal : "rgba(90,167,240,0.35)", stroke: i === 3 ? C.teal : C.blue, "stroke-width": 1.6, opacity: 0 }, g));
        a.push(TX(g, 122 + i * 110, 380 - models[i][1] - 10, models[i][0], { "font-size": 15, fill: i === 3 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(S("path", { d: "M60 380 L520 380", stroke: C.line, "stroke-width": 1.5 }, g));
      a.push(TX(g, 60, 124, "parameters", { "font-size": 15, fill: C.sub }));
      a.push(TX(g, 580, 148, "11B model: 11M steps", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 580, 174, "≈ 11T tokens of C4", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 580, 200, "AdaFactor, inverse-sqrt lr", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 580, 226, "size beats steps (fixed compute)", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 580, 252, "multi-task mixing: lost to", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 580, 278, "plain pre-train → fine-tune", { "font-size": 15, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "largest model" },
        { x: 480, c: C.blue, label: "pre-train steps (11B)" },
        { x: 760, c: C.orange, label: "tokens seen" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < bars.length; i++) bars[i].setAttribute("opacity", clamp((t - i * 0.08) / 0.15, 0, 1));
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - 0.1 - i * 0.03) / 0.1, 0, 1));
          cnt.set(t > 0.85 ? ["11B", "11M", "11T"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — fine-tune + beam search ============ */
  step("Step 4 — fine-tune per task with frequent checkpoints; beam width 4 for long outputs (translation, summarization).",
    "small batches avoid overfitting tiny tasks; beams pay off on long outputs",
    function (g) {
      var i, a = [];
      a.push(S("rect", { x: 60, y: 130, width: 160, height: 42, rx: 8, fill: "rgba(238,243,248,0.05)", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 140, 157, "pre-trained T5", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M224 151 L262 151", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M262 145 L272 151 L262 157 z", fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, 248, 138, "batch 8", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 276, y: 130, width: 160, height: 42, rx: 8, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 1.8, opacity: 0 }, g));
      a.push(TX(g, 356, 157, "fine-tuned + prefix", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M60 340 C 120 340, 140 250, 200 246 C 260 242, 280 236, 340 232 C 380 229, 400 226, 436 224", fill: "none", stroke: C.blue, "stroke-width": 2.4, opacity: 0 }, g));
      for (i = 0; i < 6; i++) a.push(S("circle", { cx: 80 + i * 70, cy: 336 - i * 22, r: 5, fill: C.orange, opacity: 0 }, g));
      a.push(TX(g, 60, 372, "loss ↓ with frequent checkpoints", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: "M500 110 L500 380", stroke: C.line, "stroke-width": 1.2 }, g));
      TX(g, 540, 128, "beam search · width 4 (toy scores; paper: translation and summarization)", { "font-size": 15, fill: C.sub });
      var beams = [["Der Hund läuft.", "−0.9", C.teal], ["Der Hund rennt.", "−1.2", C.sub], ["Die Hunde laufen.", "−1.5", C.sub], ["Hund läuft Der.", "−1.8", C.sub]];
      for (i = 0; i < 4; i++) {
        a.push(S("rect", { x: 540, y: 148 + i * 48, width: 300, height: 38, rx: 7, fill: i === 0 ? "rgba(45,212,167,0.10)" : "rgba(238,243,248,0.04)", stroke: i === 0 ? C.teal : C.line, "stroke-width": 1.5, opacity: 0 }, g));
        a.push(TX(g, 552, 173 + i * 48, beams[i][0], { "font-size": 15, fill: beams[i][2], opacity: 0 }));
        a.push(TX(g, 830, 173 + i * 48, beams[i][1], { "font-size": 14, fill: beams[i][2], "text-anchor": "end", opacity: 0 }));
      }
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "fine-tune batch" },
        { x: 480, c: C.blue, label: "beam width" },
        { x: 760, c: C.orange, label: "base steps (2^19)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.028) / 0.1, 0, 1));
          cnt.set(t > 0.85 ? ["8", "4", "2^19"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — one loss over target tokens ============ */
  step("Step 5 — one loss for every task: cross-entropy over the target string.",
    "the prefix tells the model which task it is in; nothing else changes between tasks",
    function (g) {
      var i, a = [], toks = ["Der", "Hund", "läuft."], ps = [0.9, 0.8, 0.7];
      a.push(TX(g, 60, 132, "input:  translate English to German: The dog runs.", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 3; i++) {
        a.push(S("rect", { x: 60 + i * 130, y: 160, width: 116, height: 44, rx: 8, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g));
        a.push(TX(g, 118 + i * 130, 180, toks[i], { "font-size": 16, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, 118 + i * 130, 200, "p = " + ps[i].toFixed(1), { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 60, 250, "loss = − mean( log p ) = − mean( −0.105, −0.223, −0.357 )", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(S("rect", { x: 60, y: 272, width: 250, height: 42, rx: 8, fill: "rgba(245,166,35,0.12)", stroke: C.orange, "stroke-width": 1.8, opacity: 0 }, g));
      a.push(TX(g, 185, 299, "0.23  (toy numbers)", { "font-size": 16, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 560, 250, "same formula for sentiment,", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 560, 276, "similarity, QA, translation,", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 560, 302, "regression — one objective", { "font-size": 15, fill: C.sub, opacity: 0 }));
      var note = TX(g, 60, 366, "p values above are illustrative; the loss is exactly the one pre-training used", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "toy cross-entropy" },
        { x: 480, c: C.blue, label: "losses for all NLP" },
        { x: 760, c: C.teal, label: "signals needed" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.035) / 0.1, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
          cnt.set(t > 0.85 ? ["0.23", "1", "prefix"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 6 — headline: records across benchmarks ============ */
  step("Headline: one pre-trained model sets records on GLUE, SQuAD and SuperGLUE at once.",
    "T5-11B vs previous best (Section 3.7): dashed lines are the previous best scores",
    function (g) {
      var i, a = [], models = ["T5-Base", "T5-Large", "T5-3B", "T5-11B"], glue = [82.7, 86.4, 88.5, 90.3], f1 = [92.08, 93.79, 94.95, 96.22], gb = [], fb = [];
      TX(g, 60, 120, "GLUE avg", { "font-size": 15, fill: C.sub });
      TX(g, 560, 120, "SQuAD F1", { "font-size": 15, fill: C.sub });
      for (i = 0; i < 4; i++) {
        TX(g, 150, 166 + i * 44, models[i], { "font-size": 15, fill: C.ink, "text-anchor": "end" });
        gb.push(S("rect", { x: 160, y: 150 + i * 44, width: 0, height: 22, rx: 4, fill: i === 3 ? C.teal : "rgba(90,167,240,0.4)" }, g));
        fb.push(S("rect", { x: 620, y: 150 + i * 44, width: 0, height: 22, rx: 4, fill: i === 3 ? C.teal : "rgba(90,167,240,0.4)" }, g));
      }
      a.push(S("path", { d: "M410 138 L410 322", stroke: C.orange, "stroke-width": 1.8, "stroke-dasharray": "5 5" }, g));
      a.push(TX(g, 410, 340, "prev best 89.4", { "font-size": 14, fill: C.orange, "text-anchor": "middle" }));
      a.push(S("path", { d: "M887 138 L887 322", stroke: C.orange, "stroke-width": 1.8, "stroke-dasharray": "5 5" }, g));
      a.push(TX(g, 887, 340, "prev best 95.5", { "font-size": 14, fill: C.orange, "text-anchor": "middle" }));
      for (i = 0; i < 4; i++) {
        TX(g, 600, 166 + i * 44, models[i], { "font-size": 15, fill: C.ink, "text-anchor": "end" });
      }
      var note = TX(g, 60, 372, "T5-11B: GLUE 90.3 vs 89.4 · SQuAD F1 96.22 vs 95.5 · SuperGLUE 88.9 vs 84.6", { "font-size": 14, fill: C.teal });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "GLUE avg, T5-11B" },
        { x: 480, c: C.blue, label: "SQuAD F1, T5-11B" },
        { x: 760, c: C.orange, label: "SuperGLUE avg" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < gb.length; i++) {
            gb[i].setAttribute("width", glue[i] / 100 * 280 * ease(clamp((t - 0.1 - i * 0.08) / 0.3, 0, 1)));
            fb[i].setAttribute("width", f1[i] / 100 * 280 * ease(clamp((t - 0.15 - i * 0.08) / 0.3, 0, 1)));
          }
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - 0.5 - i * 0.06) / 0.12, 0, 1));
          cnt.set(t > 0.85 ? ["90.3", "96.22", "88.9"] : ["", "", ""]);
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
    TX(svg, 40, 54, "T5: every task is text-to-text", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One Transformer, one loss, task prefixes: pre-trained on corrupted C4, fine-tuned to records everywhere", { "font-size": 17, fill: C.sub });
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