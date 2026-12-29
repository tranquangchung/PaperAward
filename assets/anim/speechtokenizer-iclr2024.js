/* assets/anim/speechtokenizer-iclr2024.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/speechtokenizer-iclr2024.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }/* ---------- local helpers ---------- */
function wave(g, x0, x1, y, amp, n, col) {
  var d = "M" + x0 + " " + y, i, x, yy;
  for (i = 1; i <= n; i++) {
    x = x0 + (x1 - x0) * i / n;
    yy = y + Math.sin(i * 1.9) * amp * (0.35 + 0.65 * Math.abs(Math.sin(i * 0.53)));
    d += " L" + x.toFixed(1) + " " + yy.toFixed(1);
  }
  S("path", { d: d, stroke: col, "stroke-width": 2, fill: "none" }, g);
}

/* ============ scene 1 — two token worlds, one fix ============ */
step("Step 1: speech LLMs face a fork. Semantic tokens (HuBERT units) align with text but sound robotic; acoustic tokens (EnCodec) sound rich but barely align with text. SpeechTokenizer takes both at once: RVQ layer 1 is distilled from frozen HuBERT, layers 2–8 carry everything else.",
  "one discrete token set then powers both accurate TTS and voice cloning",
  function (g) {
    S("rect", { x: 60, y: 140, width: 300, height: 92, rx: 8, fill: "#1b2530", stroke: C.blue }, g);
    TX(g, 210, 170, "semantic tokens (HuBERT)", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 210, 198, "✓ aligned with text", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(g, 210, 220, "✗ robotic audio", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    S("rect", { x: 60, y: 252, width: 300, height: 92, rx: 8, fill: "#1b2530", stroke: C.line }, g);
    TX(g, 210, 282, "acoustic tokens (EnCodec)", { "font-size": 16, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 210, 310, "✓ rich audio", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(g, 210, 332, "✗ weak text alignment", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    S("path", { d: "M366 186 L430 220 L366 254", stroke: C.teal, "stroke-width": 2.5, fill: "none" }, g);
    S("rect", { x: 436, y: 140, width: 464, height: 204, rx: 8, fill: "#16202b", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 668, 168, "SpeechTokenizer — 8 RVQ codebooks", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    var i;
    for (i = 0; i < 8; i++) {
      var y = 182 + i * 18;
      S("rect", { x: 460, y: y, width: 220, height: 12, rx: 3, fill: i === 0 ? C.teal : "#3d4956" }, g);
    }
    TX(g, 700, 196, "layer 1: content", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    TX(g, 700, 216, "distilled from frozen HuBERT", { "font-size": 14, fill: C.sub });
    TX(g, 700, 258, "layers 2–8: voice", { "font-size": 14, fill: C.sub });
    TX(g, 700, 278, "timbre · pitch · acoustics", { "font-size": 14, fill: C.dim });
    TX(g, 480, 376, "the split is by training objective, not by architecture — same encoder, same decoder", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
    var counters = makeCounters(g, [
      { x: 180, c: C.teal, label: "RVQ codebooks" },
      { x: 480, c: C.blue, label: "tokens per second" },
      { x: 780, c: C.orange, label: "HuBERT teacher layer" }
    ]);
    counters.set(["8", "50", "9"]);
    return { update: function () {} };
  });

/* ============ scene 2 — encoding 'hello there' ============ */
step("Step 2: encoding (real structure, toy code numbers). 16 kHz audio passes convolutions with strides (2,4,5,8) down to 50 timesteps per second; at each timestep RVQ emits 8 codes — layer 1 first (content), then 7 layers quantizing the residual.",
  "at each of the 50 steps per second, the sentence becomes a column of 8 discrete codes",
  function (g) {
    S("rect", { x: 60, y: 140, width: 220, height: 90, rx: 8, fill: "#16202b", stroke: C.line }, g);
    wave(g, 74, 266, 178, 15, 28, C.teal);
    TX(g, 170, 216, "16 kHz audio", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(g, 170, 254, "“hello there”", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" });
    S("rect", { x: 320, y: 152, width: 150, height: 66, rx: 8, fill: "#1b2530", stroke: C.blue }, g);
    TX(g, 395, 180, "encoder", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 395, 204, "strides 2·4·5·8", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    S("path", { d: "M286 185 L314 185", stroke: C.sub, "stroke-width": 2.5, fill: "none" }, g);
    S("path", { d: "M308 179 L316 185 L308 191 Z", fill: C.sub }, g);
    TX(g, 395, 244, "→ 50 steps/s", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    S("path", { d: "M476 185 L520 185", stroke: C.sub, "stroke-width": 2.5, fill: "none" }, g);
    S("path", { d: "M514 179 L522 185 L514 191 Z", fill: C.sub }, g);
    TX(g, 660, 132, "one timestep → 8 codes (toy numbers)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    var codes = ["417", "88", "230", "91", "512", "7", "464", "12"];
    var i, boxes = [];
    for (i = 0; i < 8; i++) {
      var y = 148 + i * 28;
      boxes.push(S("rect", { x: 560, y: y, width: 200, height: 22, rx: 4, fill: i === 0 ? "#173a30" : "#1b2530", stroke: i === 0 ? C.teal : C.line }, g));
      TX(g, 576, y + 16, "L" + (i + 1), { "font-size": 14, fill: i === 0 ? C.teal : C.dim, "font-family": "monospace" });
      TX(g, 744, y + 16, codes[i], { "font-size": 15, fill: i === 0 ? C.teal : C.ink, "text-anchor": "end", "font-family": "monospace", "font-weight": i === 0 ? 700 : 400 });
    }
    TX(g, 170, 330, "layer 1 learns “what was said” —", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(g, 170, 352, "the other 7 carry the voice", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    var counters = makeCounters(g, [
      { x: 180, c: C.teal, label: "layer-1 code (toy)" },
      { x: 480, c: C.blue, label: "codes per timestep" },
      { x: 780, c: C.orange, label: "timesteps per second" }
    ]);
    counters.set(["417", "8", "50"]);
    return { update: function (t) { boxes.forEach(function (b, k) { b.setAttribute("opacity", clamp((t - 0.08 * k) / 0.15)); }); } };
  });

/* ============ scene 3 — distill frozen HuBERT into layer 1 ============ */
step("Step 3: the distillation. A frozen HuBERT teacher supplies a content target S from its layer-9 output; a dimension-wise cosine loss pulls the layer-1 codebook toward S. Nothing trains the teacher — SSL layers already encode what was said, not who.",
  "3-second training crops · the encoder, not the teacher, does all the learning",
  function (g) {
    S("rect", { x: 60, y: 180, width: 150, height: 76, rx: 8, fill: "#16202b", stroke: C.line }, g);
    wave(g, 72, 198, 212, 12, 20, C.sub);
    TX(g, 135, 242, "3 s of audio", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    S("path", { d: "M216 196 L280 160", stroke: C.blue, "stroke-width": 2.5, fill: "none" }, g);
    S("path", { d: "M273 158 L282 158 L277 166 Z", fill: C.blue }, g);
    S("rect", { x: 288, y: 122, width: 300, height: 76, rx: 8, fill: "#1b2530", stroke: C.blue }, g);
    TX(g, 438, 152, "frozen HuBERT ❄", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 438, 180, "layer-9 output = content target S", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    S("path", { d: "M216 230 L280 268", stroke: C.teal, "stroke-width": 2.5, fill: "none" }, g);
    S("path", { d: "M273 264 L282 268 L273 274 Z", fill: C.teal }, g);
    S("rect", { x: 288, y: 236, width: 300, height: 68, rx: 8, fill: "#173a30", stroke: C.teal }, g);
    TX(g, 438, 264, "encoder → q₁ (layer-1 codes)", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 438, 290, "quantized content first", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    S("path", { d: "M594 160 L660 210", stroke: C.orange, "stroke-width": 2.5, fill: "none", "stroke-dasharray": "5 5" }, g);
    S("path", { d: "M594 270 L660 222", stroke: C.orange, "stroke-width": 2.5, fill: "none" }, g);
    S("rect", { x: 664, y: 178, width: 236, height: 76, rx: 8, fill: "#1b2530", stroke: C.orange }, g);
    TX(g, 782, 208, "cosine distillation", { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 782, 236, "pulls q₁ toward S", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 60, y: 330, width: 840, height: 54, rx: 8, fill: "#16202b", stroke: C.line }, g);
    TX(g, 480, 356, "L_sem = −mean( logsigmoid( cosine( proj(q₁), S ) ) )", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" });
    TX(g, 480, 376, "dimension-wise: every one of the teacher's dimensions gets its own pull", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    var counters = makeCounters(g, [
      { x: 180, c: C.blue, label: "teacher training" },
      { x: 480, c: C.orange, label: "teacher layer" },
      { x: 780, c: C.teal, label: "codebooks it steers" }
    ]);
    counters.set(["frozen", "9", "1 of 8"]);
    return { update: function () {} };
  });

/* ============ scene 4 — residuals carry the voice ============ */
step("Step 4: whatever layer 1 cannot represent flows down the residual ladder. Layers 2–8 quantize this speaker's pitch, room tone and emphasis — the acoustic detail the language model never has to model, but the vocoder needs.",
  "residual vector-quantization: each layer encodes the error left by the layers above it",
  function (g) {
    TX(g, 480, 124, "layer 1 takes the content; each next layer takes what is left over", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    var heights = [96, 64, 46, 34, 26, 20, 15, 11];
    var bars = [];
    heights.forEach(function (h, i) {
      var x = 150 + i * 92;
      bars.push(S("rect", { x: x, y: 340, width: 64, height: 0, rx: 4, fill: i === 0 ? C.teal : "#3d4956" }, g));
      TX(g, x + 32, 364, "L" + (i + 1), { "font-size": 14, fill: i === 0 ? C.teal : C.dim, "text-anchor": "middle" });
    });
    S("line", { x1: 130, y1: 340, x2: 880, y2: 340, stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 182, 210, "content", { "font-size": 15, fill: C.teal, "font-weight": 700, "text-anchor": "middle" });
    var chips = [["pitch", 400], ["timbre", 500], ["room tone", 610], ["emphasis", 740], ["breath", 850]];
    var cg = S("g", {}, g);
    chips.forEach(function (c) {
      var w = c[0].length * 8 + 20;
      S("rect", { x: c[1] - w / 2, y: 156, width: w, height: 30, rx: 15, fill: "#1b2530", stroke: C.line }, cg);
      TX(cg, c[1], 176, c[0], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    });
    S("path", { d: "M480 196 L480 226", stroke: C.dim, "stroke-width": 2, fill: "none", "stroke-dasharray": "4 4" }, cg);
    TX(cg, 620, 250, "what layer 1 missed →", { "font-size": 14, fill: C.dim });
    var counters = makeCounters(g, [
      { x: 180, c: C.teal, label: "layer for content" },
      { x: 480, c: C.blue, label: "layers for voice" },
      { x: 780, c: C.orange, label: "residual size (bars ∝)" }
    ]);
    counters.set(["1", "7", "shrinking"]);
    return { update: function (t) {
      bars.forEach(function (b, i) {
        var e = ease(clamp((t - 0.08 * i) / 0.3));
        b.setAttribute("height", heights[i] * e);
        b.setAttribute("y", 340 - heights[i] * e);
      });
      cg.setAttribute("opacity", clamp((t - 0.5) / 0.2));
    } };
  });

/* ============ scene 5 — content first, voice second ============ */
step("Step 5: generation. An autoregressive transformer writes layer-1 codes from text — the words; a non-autoregressive model fills layers 2–8 from a short prompt — the voice. Splice a different speaker's layers 2–4 onto the same layer-1 codes and the voice changes while the words stay.",
  "one tokenizer powers zero-shot TTS: USLM reaches 6.5 WER / SIM 0.84 vs VALL-E's 7.9 / 0.75",
  function (g) {
    TX(g, 190, 140, "text", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 70, y: 152, width: 240, height: 46, rx: 8, fill: "#1b2530", stroke: C.line }, g);
    TX(g, 190, 182, "“hello there”", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" });
    S("rect", { x: 70, y: 262, width: 240, height: 46, rx: 8, fill: "#1b2530", stroke: C.line }, g);
    TX(g, 190, 292, "prompt audio · other voice", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    S("path", { d: "M316 175 L380 195", stroke: C.teal, "stroke-width": 2.5, fill: "none" }, g);
    S("path", { d: "M373 190 L382 196 L373 201 Z", fill: C.teal }, g);
    S("path", { d: "M316 285 L380 260", stroke: C.blue, "stroke-width": 2.5, fill: "none" }, g);
    S("path", { d: "M373 254 L382 258 L374 265 Z", fill: C.blue }, g);
    S("rect", { x: 388, y: 168, width: 200, height: 56, rx: 8, fill: "#173a30", stroke: C.teal }, g);
    TX(g, 488, 192, "AR transformer", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 488, 212, "writes layer 1 — the words", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 388, y: 236, width: 200, height: 56, rx: 8, fill: "#1b2530", stroke: C.blue }, g);
    TX(g, 488, 260, "NAR model", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 488, 280, "fills layers 2–8 — the voice", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    S("path", { d: "M594 196 L652 224", stroke: C.sub, "stroke-width": 2.5, fill: "none" }, g);
    S("path", { d: "M594 264 L652 236", stroke: C.sub, "stroke-width": 2.5, fill: "none" }, g);
    S("path", { d: "M645 220 L654 226 L645 231 Z", fill: C.sub }, g);
    S("rect", { x: 660, y: 180, width: 240, height: 100, rx: 8, fill: "#16202b", stroke: C.teal, "stroke-width": 2 }, g);
    wave(g, 676, 884, 218, 16, 30, C.teal);
    TX(g, 780, 262, "one utterance (toy)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    var splice = S("g", {}, g);
    S("rect", { x: 60, y: 336, width: 840, height: 48, rx: 8, fill: "#16202b", stroke: C.orange }, splice);
    TX(splice, 480, 366, "splice another speaker's layers 2–4 → voice changes, words stay: WER 11.7 · SIM 0.80 (real)", { "font-size": 15, fill: C.orange, "text-anchor": "middle" });
    var counters = makeCounters(g, [
      { x: 180, c: C.teal, label: "layer written from text" },
      { x: 480, c: C.blue, label: "layers filled from prompt" },
      { x: 780, c: C.orange, label: "SIM after voice splice" }
    ]);
    counters.set(["1", "7", "0.80"]);
    return { update: function (t) { splice.setAttribute("opacity", clamp((t - 0.55) / 0.2)); } };
  });

/* ============ scene 6 — headline results ============ */
step("Step 6: the headline. On SLMTokBench (text-alignment MI vs reconstruction WER), layer-1-only SpeechTokenizer scores MI 32.9 — above EnCodec's 23.6 — while the full 8-layer matrix reconstructs at 5.04% WER and powers 6.5-WER zero-shot TTS.",
  "Tables 2–4 — MI = text alignment · WER* = resynthesis error · SIM = speaker similarity",
  function (g) {
    TX(g, 340, 128, "SLMTokBench — text-alignment MI (higher is better)", { "font-size": 15, fill: C.sub });
    var rows = [
      { nm: "EnCodec RVQ-1:8", v: 23.6, col: "#3d4956", sub: "recon WER 5.11" },
      { nm: "SpeechTokenizer 1:8", v: 31.6, col: C.blue, sub: "recon WER 5.31" },
      { nm: "SpeechTokenizer L1 only", v: 32.9, col: C.teal, sub: "recon WER 14.17 · SIM 0.73", best: true }
    ];
    var bars = [];
    rows.forEach(function (r, i) {
      var y = 150 + i * 56;
      TX(g, 320, y + 18, r.nm, { "font-size": 15, fill: r.best ? C.teal : C.sub, "text-anchor": "end", "font-weight": r.best ? 700 : 400 });
      TX(g, 320, y + 38, r.sub, { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      bars.push(S("rect", { x: 340, y: y, width: 0, height: 26, rx: 4, fill: r.col }, g));
      r.vt = TX(g, 350, y + 19, "", { "font-size": 15, fill: r.best ? C.teal : C.ink, "font-family": "monospace", "font-weight": r.best ? 700 : 400 });
    });
    var foot = S("g", {}, g);
    S("rect", { x: 60, y: 326, width: 840, height: 52, rx: 8, fill: "#16202b", stroke: C.line }, foot);
    TX(foot, 480, 348, "Reconstruction 5.04% WER — EnCodec: 5.11 · Zero-shot TTS: USLM 6.5 WER / SIM 0.84 vs VALL-E 7.9 / 0.75", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(foot, 480, 370, "same tokens, both jobs: aligned with text AND faithful to the voice", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    var counters = makeCounters(g, [
      { x: 180, c: C.teal, label: "best MI (L1 tokens)" },
      { x: 480, c: C.blue, label: "main-model recon WER %" },
      { x: 780, c: C.orange, label: "zero-shot TTS WER" }
    ]);
    counters.set(["32.9", "5.04", "6.5"]);
    return { update: function (t) {
      bars.forEach(function (b, i) {
        var e = ease(clamp((t - 0.12 * i) / 0.35));
        var w = rows[i].v * 15 * e;
        b.setAttribute("width", w);
        rows[i].vt.textContent = (rows[i].v * e).toFixed(1);
        rows[i].vt.setAttribute("x", 350 + w);
      });
      foot.setAttribute("opacity", clamp((t - 0.6) / 0.2));
    } };
  });  /* ============ mount ============ */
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
    TX(svg, 40, 54, "SpeechTokenizer: One Tokenizer, Two Jobs", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Distill HuBERT into RVQ layer 1 · Layers 2–8 carry the voice · 50 Hz, 8 codebooks", { "font-size": 17, fill: C.sub });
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