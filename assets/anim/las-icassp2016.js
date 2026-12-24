/* las-icassp2016 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/las-icassp2016.js.js"></script>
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

  /* ============ scene 1 — Listen: pyramidal BLSTM compresses 8x ============ */
  step("Step 1 — Listen: filterbank frames every 10 ms go through 3 pyramid BLSTM layers; each layer halves time, 8x fewer steps overall.",
    "no HMM, no lexicon, no forced alignment — the Listener is just three stacked BLSTMs",
    function (g) {
      var i, r, a = [], fb = [], enc = [], dots = mulberry32(5);
      a.push(TX(g, 60, 124, "filterbank frames — 10 ms hop (toy: 400 frames)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (r = 0; r < 2; r++) {
        for (i = 0; i < 20; i++) fb.push(S("rect", { x: 60 + i * 15, y: 140 + r * 15, width: 13, height: 13, rx: 2, fill: C.teal, "fill-opacity": 0.25 + dots() * 0.6, opacity: 0 }, g));
      }
      a.push(S("path", { d: "M 368 160 L 388 160 L 388 152 L 398 166 L 388 180 L 388 172 L 368 172 Z", fill: C.grey, opacity: 0 }, g));
      var pw = [96, 64, 40];
      for (i = 0; i < 3; i++) a.push(S("rect", { x: 430 - pw[i] / 2, y: 138 + i * 26, width: pw[i], height: 20, rx: 4, fill: C.blue, "fill-opacity": 0.35 + i * 0.2, opacity: 0 }, g));
      a.push(TX(g, 382, 236, "2³ = 8× fewer steps", { "font-size": 14, fill: C.orange, opacity: 0 }));
      a.push(S("path", { d: "M 484 166 L 504 166 L 504 158 L 514 172 L 504 186 L 504 178 L 484 178 Z", fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 530, 124, "3 pyramid BLSTM layers, 512 nodes each", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 530, 150, "each layer halves the time axis", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 520, 196, "50 encoder vectors (toy)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 24; i++) enc.push(S("rect", { x: 520 + i * 15, y: 210, width: 13, height: 13, rx: 2, fill: C.blue, "fill-opacity": 0.5, opacity: 0 }, g));
      a.push(TX(g, 60, 286, "toy: 400 frames ÷ 8 = 50 encoder vectors — fewer, richer time steps", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 60, 330, "the Speller will read these vectors; nothing here is aligned to any transcript", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "time compression" },
        { x: 480, c: C.blue, label: "BLSTM nodes / layer" },
        { x: 760, c: C.teal, label: "frame hop" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.018) / 0.1, 0, 1));
          for (i = 0; i < 40; i++) fb[i].setAttribute("opacity", clamp((t - 0.2 - (i % 20) * 0.01) / 0.06, 0, 1));
          for (i = 0; i < 24; i++) enc[i].setAttribute("opacity", clamp((t - 0.45 - i * 0.012) / 0.06, 0, 1));
          cnt.set(t > 0.9 ? ["8×", "512", "10 ms"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — Attend: score all frames, blend ============ */
  step("Step 2 — Attend: energy of the decoder state against every encoder frame, softmax to weights, then a weighted blend — one context vector.",
    "the alignment falls out of the softmax — no HMM, no monotonicity constraint, no lexicon",
    function (g) {
      var i, a = [], bars = [], dots = mulberry32(11);
      var al = [0.03, 0.05, 0.08, 0.12, 0.34, 0.26, 0.07, 0.03, 0.02, 0.005, 0.005, 0.005, 0.005, 0.005, 0.005, 0.005, 0.005, 0.005, 0.005, 0.005, 0.005, 0.005, 0.005, 0.005];
      a.push(TX(g, 60, 120, "e_u = dot( φ(s_i), ψ(h_u) )   →   α = softmax(e)   →   c_i = Σ α_u · h_u", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 24; i++) a.push(S("rect", { x: 60 + i * 15, y: 166, width: 13, height: 13, rx: 2, fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 60, y: 248, width: 360, height: 2, fill: C.line, opacity: 0 }, g));
      for (i = 0; i < 24; i++) {
        bars.push(S("rect", { x: 61 + i * 15, y: 248 - al[i] * 140, width: 11, height: al[i] * 140, rx: 2, fill: C.teal, "fill-opacity": 0.5 + al[i], opacity: 0 }, g));
      }
      a.push(TX(g, 124, 196, "α = 0.34", { "font-size": 14, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 60, 274, "α over encoder frames — toy weights for spelling ⟨h⟩", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: "M 432 220 L 452 220 L 452 212 L 462 226 L 452 240 L 452 232 L 432 232 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 470, y: 194, width: 250, height: 64, rx: 10, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 595, 220, "context c_i", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 595, 242, "Σ α_u · h_u — one vector", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 728 220 L 748 220 L 748 212 L 758 226 L 748 240 L 748 232 L 728 232 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 766, y: 196, width: 152, height: 52, rx: 8, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 842, 218, "Speller state s_i", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 842, 238, "→ next character", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 60, 330, "for the next character the Speller emits a new state and the whole loop repeats", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "frames scored / step" },
        { x: 480, c: C.blue, label: "context vectors" },
        { x: 760, c: C.orange, label: "alignment labels needed" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 24; i++) bars[i].setAttribute("opacity", clamp((t - 0.25 - i * 0.012) / 0.06, 0, 1));
          cnt.set(t > 0.9 ? ["50", "1", "0"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — Spell: one character per step ============ */
  step("Step 3 — Spell: a 2-layer LSTM emits one character per step, conditioned on the context and ALL previous characters — no independence assumption.",
    "toy utterance 'hi': ⟨sos⟩ → ⟨h⟩ → ⟨i⟩ → ⟨eos⟩, with attention sliding across the frames",
    function (g) {
      var i, r, a = [], cells = [], dots = mulberry32(17);
      var chs = ["⟨sos⟩", "⟨h⟩", "⟨i⟩", "⟨eos⟩"];
      var starts = [0, 2, 5, 8];
      var notes = ["nothing heard yet — context is empty", "context covers frames 2–5 of 12", "context slides to frames 5–8", "context ≈ silence — end of utterance"];
      a.push(TX(g, 60, 120, "each step: attend to the frames that matter for THIS character, then emit it", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (r = 0; r < 4; r++) {
        var y0 = 146 + r * 50;
        a.push(TX(g, 60, y0 + 24, "step " + (r + 1), { "font-size": 14, fill: C.dim, opacity: 0 }));
        a.push(S("rect", { x: 120, y: y0, width: 74, height: 34, rx: 6, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 157, y0 + 23, chs[r], { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
        a.push(S("path", { d: "M 200 " + (y0 + 11) + " L 210 " + (y0 + 11) + " L 210 " + (y0 + 6) + " L 218 " + (y0 + 17) + " L 210 " + (y0 + 28) + " L 210 " + (y0 + 23) + " L 200 " + (y0 + 23) + " Z", fill: C.grey, opacity: 0 }, g));
        for (i = 0; i < 12; i++) {
          var hot = i >= starts[r] && i < starts[r] + 4;
          cells.push(S("rect", { x: 226 + i * 15, y: y0 + 8, width: 12, height: 12, rx: 2, fill: hot ? C.teal : C.grey, "fill-opacity": hot ? 0.9 : 0.25, opacity: 0 }, g));
        }
        a.push(TX(g, 424, y0 + 24, notes[r], { "font-size": 14, fill: C.dim, opacity: 0 }));
      }
      a.push(TX(g, 60, 366, "conditioned on all previous characters inside s_i — spelling order is the model's choice", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "characters / step" },
        { x: 480, c: C.blue, label: "LSTM layers in Speller" },
        { x: 760, c: C.orange, label: "steps for toy 'hi'" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 48; i++) cells[i].setAttribute("opacity", clamp((t - 0.2 - Math.floor(i / 12) * 0.08 - (i % 12) * 0.01) / 0.06, 0, 1));
          cnt.set(t > 0.9 ? ["1", "2", "4"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — Decode: beam 32 + n-gram rescoring ============ */
  step("Step 4 — Decode: beam search keeps 32 hypotheses; an n-gram LM then reranks with score = logP(y)/|y| + λ·logP_lm(y), λ = 0.008.",
    "rescoring alone moved clean WER from 14.1 to 10.3 — the LM fixes spellings the acoustic model alone got wrong",
    function (g) {
      var i, a = [], ticks = [], dots = mulberry32(23);
      a.push(TX(g, 60, 120, "beam search (width 32) → rerank:  score = logP(y)/|y| + λ · logP_lm(y)", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 32; i++) ticks.push(S("rect", { x: 60 + (i % 2) * 20, y: 150 + Math.floor(i / 2) * 13, width: 16, height: 9, rx: 2, fill: C.grey, "fill-opacity": 0.35 + dots() * 0.5, opacity: 0 }, g));
      a.push(TX(g, 60, 372, "32 beams (real)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: "M 112 250 L 140 250 L 140 240 L 154 258 L 140 276 L 140 266 L 112 266 Z", fill: C.grey, opacity: 0 }, g));
      var hyp = [["h i", 0.62], ["hi", 0.55], ["hii", 0.41]];
      for (i = 0; i < 3; i++) {
        var y = 170 + i * 56;
        a.push(S("rect", { x: 170, y: y, width: 64, height: 34, rx: 6, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.1, opacity: 0 }, g));
        a.push(TX(g, 202, y + 22, hyp[i][0], { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
        a.push(S("rect", { x: 246, y: y + 10, width: hyp[i][1] * 150, height: 14, rx: 3, fill: C.grey, opacity: 0 }, g));
        a.push(TX(g, 252 + hyp[i][1] * 150, y + 22, "AM " + hyp[i][1].toFixed(2), { "font-size": 14, fill: C.dim, opacity: 0 }));
      }
      a.push(TX(g, 170, 356, "AM score only", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: "M 470 250 L 500 250 L 500 240 L 514 258 L 500 276 L 500 266 L 470 266 Z", fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, 492, 226, "+ λ·logP_lm", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      var newh = [["hi", 0.61], ["h i", 0.58], ["hii", 0.44]];
      for (i = 0; i < 3; i++) {
        var y2 = 170 + i * 56;
        var top = i === 0;
        a.push(S("rect", { x: 540, y: y2, width: 64, height: 34, rx: 6, fill: top ? "rgba(45,212,167,0.14)" : "rgba(90,167,240,0.10)", stroke: top ? C.teal : C.blue, "stroke-width": top ? 1.6 : 1.1, opacity: 0 }, g));
        a.push(TX(g, 572, y2 + 22, newh[i][0], { "font-size": 15, fill: top ? C.teal : C.blue, "text-anchor": "middle", opacity: 0 }));
        a.push(S("rect", { x: 616, y: y2 + 10, width: newh[i][1] * 150, height: 14, rx: 3, fill: top ? C.teal : C.grey, "fill-opacity": top ? 0.9 : 1, opacity: 0 }, g));
        a.push(TX(g, 622 + newh[i][1] * 150, y2 + 22, "AM+LM " + newh[i][1].toFixed(2), { "font-size": 14, fill: top ? C.teal : C.dim, opacity: 0 }));
      }
      a.push(TX(g, 540, 356, "after rescoring — 'hi' wins", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.grey, label: "beam width" },
        { x: 480, c: C.teal, label: "LM weight λ" },
        { x: 760, c: C.orange, label: "clean WER pts gained" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.018) / 0.1, 0, 1));
          for (i = 0; i < 32; i++) ticks[i].setAttribute("opacity", clamp((t - 0.15 - i * 0.008) / 0.06, 0, 1));
          cnt.set(t > 0.9 ? ["32", "0.008", "−3.8"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — results: WER on voice search ============ */
  step("Step 5 — Google voice search WER: LAS started 8.2 points behind the HMM; sampling + LM rescoring closed it to 2.3.",
    "Table 1 — beam width 32; teal = clean, orange = noisy",
    function (g) {
      var i, a = [], bars = [];
      var rows = [
        ["CLDNN-HMM (SOTA)", 8.0, 8.9],
        ["LAS", 16.2, 19.0],
        ["LAS + LM rescoring", 12.6, 14.7],
        ["LAS + sampling", 14.1, 16.5],
        ["LAS + sampling + LM", 10.3, 12.0]
      ];
      var X = 300, SC = 13;
      for (i = 0; i < 5; i++) {
        var y = 150 + i * 46;
        var last = i === 4;
        a.push(TX(g, 60, y + 16, rows[i][0], { "font-size": 14, fill: last ? C.teal : C.sub, "font-weight": last ? "bold" : "normal", opacity: 0 }));
        bars.push(S("rect", { x: X, y: y, width: rows[i][1] * SC, height: 14, rx: 3, fill: C.teal, "fill-opacity": last ? 1 : 0.75, opacity: 0 }, g));
        a.push(TX(g, X + rows[i][1] * SC + 8, y + 12, rows[i][1].toFixed(1), { "font-size": 14, fill: C.teal, opacity: 0 }));
        bars.push(S("rect", { x: X, y: y + 18, width: rows[i][2] * SC, height: 14, rx: 3, fill: C.orange, "fill-opacity": last ? 0.95 : 0.7, opacity: 0 }, g));
        a.push(TX(g, X + rows[i][2] * SC + 8, y + 30, rows[i][2].toFixed(1), { "font-size": 14, fill: C.orange, opacity: 0 }));
      }
      a.push(TX(g, 60, 386, "rescoring alone: 14.1 → 10.3 clean; the best LAS row trails the 8.0 HMM by 2.3 points", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "LAS best clean WER" },
        { x: 480, c: C.grey, label: "CLDNN-HMM clean" },
        { x: 760, c: C.orange, label: "gap (pts)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.016) / 0.1, 0, 1));
          for (i = 0; i < 10; i++) bars[i].setAttribute("opacity", clamp((t - 0.2 - Math.floor(i / 2) * 0.05 - (i % 2) * 0.02) / 0.08, 0, 1));
          cnt.set(t > 0.9 ? ["10.3", "8.0", "2.3"] : ["", "", ""]);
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
    TX(svg, 40, 54, "LAS: listen, attend, spell — no HMM", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "RNN listens to filterbanks, attention aligns, LSTM spells — beam 32 + n-gram LM: 10.3% WER", { "font-size": 17, fill: C.sub });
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