/* audiolm-arxiv2022 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/audiolm-arxiv2022.js.js"></script>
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

  /* ============ scene 1 — two tokenizers on the same clip ============ */
  step("Step 1 — the same 3-second clip is tokenized twice: w2v-BERT + k-means gives semantic tokens, SoundStream RVQ gives acoustic tokens.",
    "one tokenizer knows language but sounds bad; the other sounds real but babbles",
    function (g) {
      var i, a = [], sem = [], ac = [];
      var pts = "";
      for (var x = 60; x <= 380; x += 5) {
        var y = 150 + 20 * Math.sin((x - 60) / 11) * (0.4 + 0.6 * Math.abs(Math.sin((x - 60) / 47)));
        pts += (x === 60 ? "M" : "L") + x + " " + y.toFixed(1) + " ";
      }
      a.push(TX(g, 60, 120, "3-second prompt (toy): “she sells seashells by”", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: pts, fill: "none", stroke: C.ink, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(S("path", { d: "M 192 178 L 208 178 L 208 198 L 216 198 L 200 212 L 184 198 L 192 198 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("path", { d: "M 612 178 L 628 178 L 628 198 L 636 198 L 620 212 L 604 198 L 612 198 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 60, y: 214, width: 300, height: 36, rx: 8, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 210, 237, "w2v-BERT XL layer 7 + k-means", { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 460, y: 214, width: 320, height: 36, rx: 8, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 620, 237, "SoundStream RVQ — 12 layers, 50 Hz", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      for (i = 0; i < 24; i++) sem.push(S("rect", { x: 60 + i * 13, y: 280, width: 10, height: 16, rx: 2, fill: "rgba(90,167,240,0.4)", stroke: C.blue, "stroke-width": 1, opacity: 0 }, g));
      a.push(TX(g, 60, 318, "semantic tokens — 25 Hz; 75 tokens for 3 s (toy)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (var r = 0; r < 5; r++) {
        for (i = 0; i < 12; i++) ac.push(S("rect", { x: 460 + i * 12, y: 268 + r * 16, width: 9, height: 12, rx: 1, fill: "rgba(45,212,167,0.35)", stroke: C.teal, "stroke-width": 0.8, opacity: 0 }, g));
      }
      a.push(TX(g, 460, 364, "acoustic tokens — 150 frames × 12 codes (toy)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 352, "ABX (lower = better): semantic 6.7 vs acoustic 22.4", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 378, "ViSQOL (higher = better): semantic 1.1 vs acoustic 3.3", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "semantic rate (Hz)" },
        { x: 480, c: C.teal, label: "codec rate (Hz)" },
        { x: 760, c: C.orange, label: "k-means clusters" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 24; i++) sem[i].setAttribute("opacity", clamp((t - 0.3 - i * 0.015) / 0.06, 0, 1));
          for (i = 0; i < 60; i++) ac[i].setAttribute("opacity", clamp((t - 0.35 - Math.floor(i / 12) * 0.05) / 0.08, 0, 1));
          cnt.set(t > 0.9 ? ["25", "50", "1024"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — stage 1 plans the semantics ============ */
  step("Step 2 — Stage 1 autoregressively plans the semantic continuation; consecutive duplicates are removed.",
    "only past semantic tokens condition the stage — 1024 symbols, 25 steps per second keep it short",
    function (g) {
      var i, a = [], gen = [];
      a.push(TX(g, 60, 124, "prompt semantic tokens (75 in 3 s — 12 shown, toy)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 12; i++) {
        a.push(S("rect", { x: 60 + i * 30, y: 140, width: 26, height: 26, rx: 4, fill: "rgba(245,166,35,0.30)", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
      }
      for (i = 0; i < 14; i++) {
        gen.push(S("rect", { x: 420 + i * 30, y: 140, width: 26, height: 26, rx: 4, fill: "rgba(90,167,240,0.30)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      }
      a.push(TX(g, 60, 192, "prompt — frozen w2v-BERT tokens", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 420, 192, "Stage 1 LM continues: “the seashore” (toy)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 60, y: 226, width: 560, height: 64, rx: 8, fill: "rgba(238,243,248,0.03)", stroke: C.grey, "stroke-width": 1.1, opacity: 0 }, g));
      a.push(TX(g, 80, 252, "deduplication: consecutive duplicates removed —", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 80, 278, "k  k  k  →  k     (keeps sequences short and diverse)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 340, "language, syntax — and for piano, melody & rhythm — are planned at this scale alone", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "semantic rate (Hz)" },
        { x: 480, c: C.orange, label: "k-means clusters" },
        { x: 760, c: C.teal, label: "tokens per 3 s (toy)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 14; i++) gen[i].setAttribute("opacity", clamp((t - 0.25 - i * 0.04) / 0.08, 0, 1));
          cnt.set(t > 0.9 ? ["25", "1024", "75"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — stage 2 casts the voice ============ */
  step("Step 3 — Stage 2 casts the voice: coarse 4 RVQ layers conditioned on semantics + the prompt's coarse codes.",
    "stage 2 sees semantics AND the prompt's voice — the only place the two streams meet",
    function (g) {
      var i, f, a = [], grid = [];
      a.push(TX(g, 60, 116, "the whole semantic plan (prompt orange + predicted blue)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 18; i++) {
        a.push(S("rect", { x: 60 + i * 20, y: 128, width: 16, height: 18, rx: 2, fill: i < 9 ? "rgba(245,166,35,0.30)" : "rgba(90,167,240,0.30)", stroke: i < 9 ? C.orange : C.blue, "stroke-width": 1, opacity: 0 }, g));
      }
      a.push(S("path", { d: "M 192 154 L 208 154 L 208 168 L 216 168 L 200 182 L 184 168 L 192 168 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 60, y: 186, width: 300, height: 64, rx: 10, fill: "rgba(192,132,252,0.08)", stroke: C.purple, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 210, 212, "Stage 2 LM", { "font-size": 15, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 210, 234, "coarse RVQ layers", { "font-size": 15, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 396 210 L 372 210 L 372 202 L 360 218 L 372 234 L 372 226 L 396 226 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 400, y: 186, width: 180, height: 64, rx: 10, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 490, 212, "prompt coarse codes", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 490, 234, "y[:, :4]", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 596 210 L 620 210 L 620 202 L 632 218 L 620 234 L 620 226 L 596 226 Z", fill: C.grey, opacity: 0 }));
      a.push(S("path", { d: "M 596 210 L 620 210 L 620 202 L 632 218 L 620 234 L 620 226 L 596 226 Z", fill: C.grey, opacity: 0 }, g));
      for (f = 0; f < 6; f++) {
        for (i = 0; i < 4; i++) {
          grid.push(S("rect", { x: 640 + f * 46, y: 176 + i * 15, width: 36, height: 11, rx: 2, fill: "rgba(45,212,167,0.35)", stroke: C.teal, "stroke-width": 0.8, opacity: 0 }, g));
        }
      }
      a.push(TX(g, 640, 268, "coarse codes: 8 tokens per semantic frame", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 640, 290, "= 2 rate steps × 4 layers", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 340, "speaker identity + recording room are cast HERE — from the prompt's coarse codes", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "RVQ layers sampled" },
        { x: 480, c: C.purple, label: "tokens / semantic frame" },
        { x: 760, c: C.orange, label: "same-speaker accuracy" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 24; i++) grid[i].setAttribute("opacity", clamp((t - 0.4 - f4(i) * 0.04) / 0.08, 0, 1));
          cnt.set(t > 0.9 ? ["4", "8", "92.6%"] : ["", "", ""]);
          function f4(k) { return Math.floor(k / 4); }
        }
      };
    });

  /* ============ scene 4 — stage 3 adds texture ============ */
  step("Step 4 — Stage 3 adds texture: fine 8 layers in 3-second chunks, never seeing semantics.",
    "fine detail is locally determined — a short receptive field suffices, and chunking scales to any length",
    function (g) {
      var i, r, a = [], coarse = [], fine = [];
      a.push(TX(g, 60, 116, "coarse codes (4 layers)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (r = 0; r < 4; r++) {
        for (i = 0; i < 14; i++) coarse.push(S("rect", { x: 60 + i * 24, y: 130 + r * 22, width: 19, height: 16, rx: 2, fill: "rgba(45,212,167,0.30)", stroke: C.teal, "stroke-width": 0.8, opacity: 0 }, g));
      }
      a.push(S("path", { d: "M 142 224 L 158 224 L 158 262 L 166 262 L 150 278 L 134 262 L 142 262 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 60, y: 282, width: 280, height: 64, rx: 10, fill: "rgba(192,132,252,0.08)", stroke: C.purple, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 200, 308, "Stage 3 LM", { "font-size": 15, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 200, 330, "fine RVQ layers", { "font-size": 15, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 380, 244, "semantics:", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 10; i++) {
        a.push(S("rect", { x: 470 + i * 20, y: 228, width: 16, height: 18, rx: 2, fill: "rgba(90,167,240,0.18)", stroke: C.blue, "stroke-width": 0.8, opacity: 0 }, g));
      }
      a.push(S("line", { x1: 462, y1: 224, x2: 672, y2: 250, stroke: C.red, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(S("line", { x1: 462, y1: 250, x2: 672, y2: 224, stroke: C.red, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(TX(g, 690, 244, "Stage 3 never sees these", { "font-size": 14, fill: C.red, opacity: 0 }));
      a.push(S("rect", { x: 380, y: 290, width: 170, height: 48, rx: 8, fill: "rgba(238,243,248,0.04)", stroke: C.grey, "stroke-width": 1.1, opacity: 0 }, g));
      a.push(TX(g, 465, 310, "3-second chunks,", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 465, 330, "non-overlapping", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 348 310 L 366 310 L 366 302 L 378 314 L 366 326 L 366 318 L 348 318 Z", fill: C.grey, opacity: 0 }));
      a.push(S("path", { d: "M 348 310 L 366 310 L 366 302 L 378 314 L 366 326 L 366 318 L 348 318 Z", fill: C.grey, opacity: 0 }, g));
      for (r = 0; r < 8; r++) {
        for (i = 0; i < 8; i++) fine.push(S("rect", { x: 620 + i * 16, y: 294 + r * 11, width: 12, height: 8, rx: 1, fill: "rgba(192,132,252,0.4)", opacity: 0 }, g));
      }
      a.push(TX(g, 620, 272, "fine codes: 8 layers of breath & reverb", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.purple, label: "fine RVQ layers" },
        { x: 480, c: C.teal, label: "seconds per chunk" },
        { x: 760, c: C.red, label: "semantic visibility" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 56; i++) coarse[i].setAttribute("opacity", clamp((t - 0.1 - Math.floor(i / 14) * 0.05) / 0.08, 0, 1));
          for (i = 0; i < 64; i++) fine[i].setAttribute("opacity", clamp((t - 0.45 - (i % 8) * 0.03) / 0.06, 0, 1));
          cnt.set(t > 0.9 ? ["8", "3", "0"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — decode everything ============ */
  step("Step 5 — SoundStream decodes prompt + coarse + fine codes into one waveform.",
    "no text, no transcription, no phonemes anywhere — audio in, audio out",
    function (g) {
      var i, a = [], st1 = [], st2 = [], st3 = [];
      a.push(TX(g, 60, 116, "y_prompt — codec codes of the recording", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 20; i++) st1.push(S("rect", { x: 60 + i * 18, y: 130, width: 14, height: 18, rx: 2, fill: "rgba(238,243,248,0.12)", stroke: C.sub, "stroke-width": 0.8, opacity: 0 }, g));
      a.push(TX(g, 60, 176, "y_coarse — voice & room (stage 2)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 20; i++) st2.push(S("rect", { x: 60 + i * 18, y: 190, width: 14, height: 18, rx: 2, fill: "rgba(45,212,167,0.30)", stroke: C.teal, "stroke-width": 0.8, opacity: 0 }, g));
      a.push(TX(g, 60, 236, "y_fine — texture (stage 3)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 20; i++) st3.push(S("rect", { x: 60 + i * 18, y: 250, width: 14, height: 18, rx: 2, fill: "rgba(192,132,252,0.30)", stroke: C.purple, "stroke-width": 0.8, opacity: 0 }, g));
      a.push(S("path", { d: "M 436 195 L 490 195 L 490 185 L 512 202 L 490 219 L 490 209 L 436 209 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 528, y: 158, width: 180, height: 90, rx: 10, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 618, 198, "SoundStream", { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 618, 222, "decoder", { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 716 195 L 756 195 L 756 185 L 778 202 L 756 219 L 756 209 L 716 209 Z", fill: C.grey, opacity: 0 }, g));
      var wp = "";
      for (var x = 792; x <= 910; x += 4) {
        var y = 202 + 26 * Math.sin((x - 792) / 9) * (0.4 + 0.6 * Math.abs(Math.sin((x - 792) / 37)));
        wp += (x === 792 ? "M" : "L") + x + " " + y.toFixed(1) + " ";
      }
      a.push(S("path", { d: wp, fill: "none", stroke: C.orange, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(TX(g, 851, 246, "one waveform", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 60, y: 300, width: 220, height: 40, rx: 8, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.1, opacity: 0 }, g));
      a.push(TX(g, 170, 325, "screenwriter — meaning", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 288 312 L 306 312 L 306 306 L 318 320 L 306 334 L 306 328 L 288 328 Z", fill: C.grey, opacity: 0 }));
      a.push(S("path", { d: "M 288 312 L 306 312 L 306 306 L 318 320 L 306 334 L 306 328 L 288 328 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 330, y: 300, width: 230, height: 40, rx: 8, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.1, opacity: 0 }, g));
      a.push(TX(g, 445, 325, "casting — voice & room", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 568 312 L 586 312 L 586 306 L 598 320 L 586 334 L 586 328 L 568 328 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("path", { d: "M 568 312 L 586 312 L 586 306 L 598 320 L 586 334 L 586 328 L 568 328 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 610, y: 300, width: 250, height: 40, rx: 8, fill: "rgba(192,132,252,0.08)", stroke: C.purple, "stroke-width": 1.1, opacity: 0 }, g));
      a.push(TX(g, 735, 325, "cinematographer — texture", { "font-size": 14, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 60, 380, "the codec is a tokenizer/detokenizer here — never a lossy compressor in the loop", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "RVQ layers decoded" },
        { x: 480, c: C.orange, label: "output waveforms" },
        { x: 760, c: C.red, label: "text used" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 20; i++) {
            st1[i].setAttribute("opacity", clamp((t - 0.12 - i * 0.01) / 0.06, 0, 1));
            st2[i].setAttribute("opacity", clamp((t - 0.24 - i * 0.01) / 0.06, 0, 1));
            st3[i].setAttribute("opacity", clamp((t - 0.36 - i * 0.01) / 0.06, 0, 1));
          }
          cnt.set(t > 0.9 ? ["12", "1", "0"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Step 6 — speaker match 92.6% vs 3.2% from semantics alone; humans detect fakes at 51.2% — chance.",
    "chance-level fakes: the continuation is indistinguishable — same voice, same room, same meaning",
    function (g) {
      var i, a = [], bars = [], vals = [];
      var rows = [
        ["Speaker ID — full AudioLM", 92.6, "92.6%", C.teal, true],
        ["Speaker ID — resample from sem.", 3.2, "3.2%", C.grey, false],
        ["Human fake detection", 51.2, "51.2%", C.orange, false]
      ];
      var X = 330, SC = 5.4;
      a.push(TX(g, 60, 124, "probing results on 10-second continuations (60k h training audio)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 3; i++) {
        var y = 150 + i * 56;
        a.push(TX(g, 60, y + 19, rows[i][0], { "font-size": 14, fill: rows[i][4] ? C.teal : C.dim, "font-weight": rows[i][4] ? 700 : 400, opacity: 0 }));
        bars.push(S("rect", { x: X, y: y, width: 0, height: 26, rx: 3, fill: rows[i][3], opacity: 0 }, g));
        vals.push(TX(g, X + rows[i][1] * SC + 10, y + 19, rows[i][2], { "font-size": 15, fill: rows[i][4] ? C.teal : (i === 2 ? C.orange : C.dim), "font-weight": 700, opacity: 0 }));
      }
      a.push(S("line", { x1: X + 50 * SC, y1: 138, x2: X + 50 * SC, y2: 322, stroke: C.red, "stroke-width": 1.2, "stroke-dasharray": "5 5", opacity: 0 }, g));
      a.push(TX(g, X + 50 * SC, 348, "chance = 50%", { "font-size": 14, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 60, 384, "probing: ABX 6.7 vs 22.4; ViSQOL 1.1 vs 3.9 — no single stream does both", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "humans detecting fakes" },
        { x: 480, c: C.teal, label: "same-speaker accuracy" },
        { x: 760, c: C.blue, label: "hours of training audio" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 3; i++) {
            var p = ease(clamp((t - 0.12 - i * 0.08) / 0.35, 0, 1));
            bars[i].setAttribute("width", rows[i][1] * SC * p);
            bars[i].setAttribute("opacity", clamp((t - 0.08 - i * 0.08) / 0.08, 0, 1));
            vals[i].setAttribute("opacity", clamp((p - 0.9) / 0.1, 0, 1));
          }
          cnt.set(t > 0.9 ? ["51.2%", "92.6%", "60k"] : ["", "", ""]);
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
    TX(svg, 40, 54, "AudioLM: audio as language", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Semantic tokens plan, codec tokens speak — three cascaded LMs continue any 3-second prompt", { "font-size": 17, fill: C.sub });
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