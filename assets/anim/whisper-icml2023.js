/* whisper-icml2023 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/whisper-icml2023.js.js"></script>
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

  /* ============ scene 1 — filter the internet ============ */
  step("Step 1 — filter the internet: drop transcript-ese, language mismatches and duplicates; 680k hours of clean weak supervision survive.",
    "no augmentation, no self-supervision, no fine-tuning — diversity alone is the recipe",
    function (g) {
      var i, a = [], rows = [], xs = [], dots = mulberry32(31);
      a.push(TX(g, 60, 116, "raw internet audio", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 16; i++) {
        rows.push(S("rect", { x: 60 + Math.floor(i / 8) * 90, y: 136 + (i % 8) * 22, width: 74, height: 14, rx: 3, fill: C.sub, "fill-opacity": 0.15 + dots() * 0.5, opacity: 0 }, g));
      }
      var drop = [1, 3, 6, 9, 12, 14];
      for (i = 0; i < drop.length; i++) {
        var dx = 60 + Math.floor(drop[i] / 8) * 90, dy = 136 + (drop[i] % 8) * 22;
        xs.push(S("path", { d: "M " + (dx + 24) + " " + (dy - 2) + " L " + (dx + 48) + " " + (dy + 16) + " M " + (dx + 48) + " " + (dy - 2) + " L " + (dx + 24) + " " + (dy + 16), stroke: C.red, "stroke-width": 2, opacity: 0 }, g));
      }
      a.push(S("path", { d: "M 236 200 L 280 200 L 280 190 L 300 208 L 280 226 L 280 216 L 236 216 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 316, y: 136, width: 250, height: 164, rx: 10, fill: "rgba(90,167,240,0.06)", stroke: C.blue, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 441, 162, "filter", { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      var items = ["CLD2 ↔ VoxLingua107 match", "drop transcript-ese", "fuzzy de-duplication", "cut to 30 s segments", "speechless kept at 1/10"];
      for (i = 0; i < 5; i++) a.push(TX(g, 336, 190 + i * 22, items[i], { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(S("path", { d: "M 580 200 L 620 200 L 620 190 L 640 208 L 620 226 L 620 216 L 580 216 Z", fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 660, 170, "680,000 hrs", { "font-size": 26, fill: C.teal, "font-weight": 700, opacity: 0 }));
      a.push(TX(g, 660, 196, "clean weak supervision", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var mel = [];
      for (i = 0; i < 40; i++) mel.push(S("rect", { x: 660 + (i % 10) * 22, y: 216 + Math.floor(i / 10) * 18, width: 20, height: 14, rx: 2, fill: C.teal, "fill-opacity": 0.2 + dots() * 0.6, opacity: 0 }, g));
      a.push(TX(g, 660, 306, "→ 80-ch mel, 25 ms win / 10 ms hop", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 356, "one toy clip: French 'salut ca va' survives every filter — detector agrees, not machine text, not a duplicate", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "hours surviving" },
        { x: 480, c: C.blue, label: "languages" },
        { x: 760, c: C.orange, label: "segment length" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 16; i++) rows[i].setAttribute("opacity", clamp((t - 0.12 - i * 0.012) / 0.06, 0, 1));
          for (i = 0; i < 6; i++) xs[i].setAttribute("opacity", clamp((t - 0.35 - i * 0.05) / 0.06, 0, 1));
          for (i = 0; i < 40; i++) mel[i].setAttribute("opacity", clamp((t - 0.4 - Math.floor(i / 10) * 0.04) / 0.08, 0, 1));
          cnt.set(t > 0.9 ? ["680k", "99", "30 s"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — every task is one token stream ============ */
  step("Step 2 — every task is one decoder stream: language, task and 20 ms timestamp tokens precede the transcript.",
    "ASR, translation, language ID, voice activity and timing all share the same 5-task token grammar",
    function (g) {
      var i, a = [], b1 = [], b2 = [];
      function strip(arr, y, blocks, color) {
        var x = 60, k;
        for (k = 0; k < blocks.length; k++) {
          var w = blocks[k][1], txt = blocks[k][0];
          arr.push(S("rect", { x: x, y: y, width: w, height: 34, rx: 6, fill: blocks[k][2] ? "rgba(245,166,35,0.15)" : (blocks[k][3] ? "rgba(192,132,252,0.15)" : "rgba(90,167,240,0.12)"), stroke: blocks[k][2] ? C.orange : (blocks[k][3] ? C.purple : color), "stroke-width": 1.2, opacity: 0 }, g));
          arr.push(TX(g, x + w / 2, y + 22, txt, { "font-size": 14, fill: blocks[k][2] ? C.orange : (blocks[k][3] ? C.purple : C.sub), "text-anchor": "middle", opacity: 0 }));
          x += w + 8;
        }
      }
      a.push(TX(g, 60, 116, "transcribe French (toy):", { "font-size": 14, fill: C.dim, opacity: 0 }));
      strip(b1, 132, [["<s>", 44, 0, 0], ["fr", 44, 1, 0], ["transcribe", 104, 0, 1], ["<no_ts>", 84, 0, 0], ["salut", 64, 0, 0], ["ca", 44, 0, 0], ["va", 44, 0, 0], ["</s>", 52, 0, 0]], C.blue);
      a.push(TX(g, 60, 212, "translate to English (toy):", { "font-size": 14, fill: C.dim, opacity: 0 }));
      strip(b2, 228, [["<s>", 44, 0, 0], ["fr", 44, 1, 0], ["translate", 96, 0, 1], ["hi", 44, 0, 0], ["how", 56, 0, 0], ["are", 48, 0, 0], ["you", 52, 0, 0], ["</s>", 52, 0, 0]], C.blue);
      a.push(TX(g, 60, 306, "orange = language, purple = task, rest = text; timestamps quantized to 20 ms, 'nospeech' covers silence", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 332, "previous text may be given as context (50% of the time) — loss excludes those context tokens", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "languages" },
        { x: 480, c: C.purple, label: "tasks in one stream" },
        { x: 760, c: C.teal, label: "timestamp step" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.025) / 0.1, 0, 1));
          for (i = 0; i < 16; i++) b1[i].setAttribute("opacity", clamp((t - 0.12 - i * 0.03) / 0.07, 0, 1));
          for (i = 0; i < 16; i++) b2[i].setAttribute("opacity", clamp((t - 0.35 - i * 0.03) / 0.07, 0, 1));
          cnt.set(t > 0.9 ? ["99", "5", "20 ms"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — train big and plain ============ */
  step("Step 3 — train big and plain: AdamW, batch 256, 2^20 updates, plain cross-entropy, zero augmentation.",
    "overfitting is a non-issue — 680k hours of variety supplies all the regularization",
    function (g) {
      var i, a = [], mel = [], toks = [], dots = mulberry32(17);
      a.push(TX(g, 60, 116, "mel 80-ch", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 60; i++) mel.push(S("rect", { x: 60 + (i % 10) * 15, y: 132 + Math.floor(i / 10) * 15, width: 13, height: 13, rx: 2, fill: C.teal, "fill-opacity": 0.15 + dots() * 0.6, opacity: 0 }, g));
      a.push(S("path", { d: "M 226 176 L 258 176 L 258 168 L 270 182 L 258 196 L 258 188 L 226 188 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 282, y: 150, width: 116, height: 60, rx: 10, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 340, 175, "encoder", { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 340, 197, "mel → emb", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 404 176 L 436 176 L 436 168 L 448 182 L 436 196 L 436 188 L 404 188 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 460, y: 150, width: 116, height: 60, rx: 10, fill: "rgba(192,132,252,0.08)", stroke: C.purple, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 518, 175, "decoder", { "font-size": 15, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 518, 197, "next-token CE", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      var words = ["fr", "transcribe", "salut", "ca", "va"];
      a.push(TX(g, 282, 250, "generated one token at a time (toy):", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var x = 282;
      for (i = 0; i < words.length; i++) {
        var w = words[i].length * 9 + 20;
        toks.push(S("rect", { x: x, y: 264, width: w, height: 30, rx: 6, fill: "rgba(45,212,167,0.15)", stroke: C.teal, "stroke-width": 1.1, opacity: 0 }, g));
        toks.push(TX(g, x + w / 2, 284, words[i], { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
        x += w + 8;
      }
      var chips = [["no speed / noise augmentation", C.red], ["no self-supervised pretraining", C.red], ["no fine-tuning, ever", C.red], ["diversity = regularizer", C.teal]];
      for (i = 0; i < 4; i++) {
        a.push(S("rect", { x: 620, y: 128 + i * 46, width: 290, height: 36, rx: 8, fill: "rgba(238,243,248,0.03)", stroke: chips[i][1], "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 636, 151 + i * 46, chips[i][0], { "font-size": 14, fill: chips[i][1], opacity: 0 }));
      }
      a.push(TX(g, 60, 344, "AdamW b2=0.98, wd=0.1 — the only recipe is scale plus variety", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "updates" },
        { x: 480, c: C.purple, label: "batch" },
        { x: 760, c: C.red, label: "augmentations" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.022) / 0.1, 0, 1));
          for (i = 0; i < 60; i++) mel[i].setAttribute("opacity", clamp((t - 0.12 - Math.floor(i / 10) * 0.03) / 0.06, 0, 1));
          for (i = 0; i < 10; i += 2) toks[i].setAttribute("opacity", clamp((t - 0.35 - (i / 2) * 0.09) / 0.06, 0, 1));
          for (i = 1; i < 10; i += 2) toks[i].setAttribute("opacity", clamp((t - 0.35 - ((i - 1) / 2) * 0.09) / 0.06, 0, 1));
          cnt.set(t > 0.9 ? ["2^20", "256", "0"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — decoding long audio ============ */
  step("Step 4 — long audio: sliding 30 s windows, beam 5 with temperature fallback, and a two-signal VAD skip stitch it together.",
    "the heuristic ladder drops average long-form WER from 11.0 to 10.0 — greedy decoding simply loops",
    function (g) {
      var i, a = [], wv = [], dots = mulberry32(53);
      a.push(TX(g, 60, 116, "30-second windows slide along the recording (toy)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 60; i++) wv.push(S("rect", { x: 60 + i * 14, y: 150 - (4 + dots() * 26), width: 8, height: 8 + dots() * 52, rx: 2, fill: C.sub, "fill-opacity": 0.5, opacity: 0 }, g));
      var win = S("rect", { x: 60, y: 108, width: 224, height: 110, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      a.push(TX(g, 60, 252, "window moves by the predicted timestamp tokens", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var chips = [["beam 5, T=0 → raise T up to 1.0 if logprob < −1 or gzip > 2.4", C.blue], ["nospeech prob > 0.6 AND low logprob → skip the window", C.red], ["stitch with previous text while T < 0.5", C.purple]];
      for (i = 0; i < 3; i++) {
        a.push(S("rect", { x: 60, y: 272 + i * 40, width: 840, height: 32, rx: 8, fill: "rgba(238,243,248,0.03)", stroke: chips[i][1], "stroke-width": 1.1, opacity: 0 }, g));
        a.push(TX(g, 76, 293 + i * 40, chips[i][0], { "font-size": 14, fill: chips[i][1], opacity: 0 }));
      }
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "window" },
        { x: 480, c: C.orange, label: "max temperature" },
        { x: 760, c: C.blue, label: "long-form WER" }
      ]);
      return {
        update: function (t) {
          var p = ease(clamp((t - 0.2) / 0.6, 0, 1));
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 60; i++) wv[i].setAttribute("opacity", clamp((t - 0.1 - i * 0.008) / 0.05, 0, 1));
          win.setAttribute("opacity", clamp((t - 0.18) / 0.08, 0, 1));
          win.setAttribute("x", 60 + p * 600);
          cnt.set(t > 0.9 ? ["30 s", "1.0", "10.0"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — headline: zero-shot beats supervised ============ */
  step("Step 5 — zero-shot Whisper V2 vs supervised wav2vec 2.0 Large on 12 datasets: 55.2% fewer errors on average.",
    "same 2.7 WER on LibriSpeech clean — every gain is pure out-of-distribution robustness",
    function (g) {
      var i, a = [], bars = [], vals = [];
      var rows = [
        ["Average (12)", 29.3, 12.8, "−55.2%", true],
        ["Artie", 24.5, 6.2, "−74.7%", false],
        ["Common Voice", 29.9, 9.0, "−69.9%", false],
        ["Fleurs En", 14.6, 4.4, "−69.9%", false],
        ["TED-LIUM", 10.5, 4.0, "−61.9%", false],
        ["LibriSpeech clean", 2.7, 2.7, "0.0%", false]
      ];
      var X = 230, SC = 14;
      a.push(TX(g, 60, 124, "WER % after text normalization (Table 2) — lower is better", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 60, y: 138, width: 14, height: 10, rx: 2, fill: "rgba(61,73,86,0.9)", opacity: 0 }, g));
      a.push(TX(g, 82, 148, "w2v2 Large supervised", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 280, y: 138, width: 14, height: 10, rx: 2, fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, 302, 148, "Whisper V2 zero-shot", { "font-size": 14, fill: C.teal, opacity: 0 }));
      for (i = 0; i < 6; i++) {
        var y = 168 + i * 36;
        a.push(TX(g, 60, y + 22, rows[i][0], { "font-size": 14, fill: rows[i][4] ? C.teal : C.dim, "font-weight": rows[i][4] ? 700 : 400, opacity: 0 }));
        bars.push(S("rect", { x: X, y: y, width: 0, height: 9, rx: 2, fill: "rgba(61,73,86,0.9)", opacity: 0 }, g));
        bars.push(S("rect", { x: X, y: y + 12, width: 0, height: 9, rx: 2, fill: C.teal, opacity: 0 }, g));
        vals.push(TX(g, X + rows[i][1] * SC + 8, y + 9, rows[i][1].toFixed(1), { "font-size": 14, fill: C.dim, opacity: 0 }));
        vals.push(TX(g, X + rows[i][2] * SC + 8, y + 21, rows[i][2].toFixed(1), { "font-size": 14, fill: rows[i][4] ? C.teal : C.sub, "font-weight": rows[i][4] ? 700 : 400, opacity: 0 }));
      }
      for (i = 0; i < 6; i++) a.push(TX(g, 700, 190 + i * 36, rows[i][3], { "font-size": 14, fill: rows[i][4] ? C.teal : C.sub, opacity: 0 }));
      a.push(TX(g, 700, 148, "RER", { "font-size": 14, fill: C.dim, "font-weight": 700, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "avg error reduction" },
        { x: 480, c: C.blue, label: "OOD benchmarks" },
        { x: 760, c: C.orange, label: "LibriSpeech" }
      ]);
      return {
        update: function (t) {
          var k, r;
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (k = 0; k < 6; k++) {
            var p = ease(clamp((t - 0.12 - k * 0.06) / 0.3, 0, 1));
            for (r = 0; r < 2; r++) {
              var bi = k * 2 + r, v = r === 0 ? rows[k][1] : rows[k][2];
              bars[bi].setAttribute("width", v * SC * p);
              bars[bi].setAttribute("opacity", clamp((t - 0.08 - k * 0.06) / 0.08, 0, 1));
              vals[k * 2].setAttribute("opacity", clamp((p - 0.9) / 0.1, 0, 1));
              vals[k * 2 + 1].setAttribute("opacity", clamp((p - 0.9) / 0.1, 0, 1));
            }
          }
          cnt.set(t > 0.9 ? ["55.2%", "12", "2.7 ="] : ["", "", ""]);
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
    TX(svg, 40, 54, "Whisper: 680k hours beat supervised", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One Transformer, tasks as tokens — zero-shot, 55.2% fewer errors than supervised on 12 sets", { "font-size": 17, fill: C.sub });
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