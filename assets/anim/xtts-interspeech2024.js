/* assets/anim/xtts-interspeech2024.js - animated explainer for
   XTTS: a Massively Multilingual Zero-Shot Text-to-Speech Model
   (Interspeech 2024, Casanova et al.). Shared engine lineage.
 * Usage: <script src="assets/anim/xtts-interspeech2024.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

  /* local helpers for this paper's scenes */
  function hbar(g, x, y, w, h, col) {
    return S("rect", { x: x, y: y, width: Math.max(2, w), height: h, rx: 4, fill: col }, g);
  }
  function box(g, x, y, w, h, label, sub, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#1a222c", stroke: col || C.line, "stroke-width": 1.5 }, g);
    TX(g, x + w / 2, y + (sub ? 22 : h / 2 + 5), label, { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
    if (sub) TX(g, x + w / 2, y + 40, sub, { "font-size": 10, "text-anchor": "middle", fill: C.dim });
  }
  function spec(g, x, y, tint) {
    var shades = { ref: ["#123c33", "#155245", "#1a6b58", "#0f2f29"], gt: ["#173453", "#1c4269", "#225181", "#122a42"] };
    var pal = shades[tint];
    var i, j;
    for (i = 0; i < 4; i++) {
      for (j = 0; j < 3; j++) {
        S("rect", { x: x + i * 12, y: y + j * 12, width: 12, height: 12, fill: pal[(i * 5 + j * 3 + tint.length) % 4] }, g);
      }
    }
    S("rect", { x: x, y: y, width: 48, height: 36, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
  }

  /* ================= scene 1 — the pipeline ================= */
  step(
    "XTTS is a codec language model: a VQ-VAE turns audio into 21.53 Hz codes, a 443M GPT-2 predicts them from BPE text plus 32 Perceiver-resampled embeddings of the reference voice, and a speaker-conditioned HiFi-GAN turns the latents into 24 kHz speech.",
    "One autoregressive model, 16 languages, one open checkpoint",
    function (g) {
      spec(g, 70, 320, "ref");
      TX(g, 94, 374, "Ref. mel 3-8 s", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub });
      spec(g, 884, 330, "gt");
      TX(g, 908, 384, "GT mel", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub });
      box(g, 44, 232, 130, 52, "Perceiver cond.", "6 attn + resampler -> 32 emb");
      box(g, 796, 236, 130, 52, "VQ-VAE", "13M, 8192->1024 codes");
      box(g, 262, 300, 150, 44, "BPE tokenizer", "6681 tokens, CJK romanized");
      box(g, 340, 150, 260, 58, "GPT-2 encoder", "443M decoder-only transformer", C.blue);
      arrow(g, 94, 316, 100, 288, C.teal);
      arrow(g, 178, 248, 336, 190, C.teal);
      arrow(g, 360, 296, 412, 212, C.orange);
      arrow(g, 912, 326, 880, 292, C.blue, true);
      TX(g, 768, 226, "codes = training targets", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim });
      box(g, 660, 130, 130, 44, "LM heads", "text + audio logits");
      box(g, 640, 260, 150, 56, "HiFi-GAN", "26M + H/ASP emb + SCL", C.purple);
      arrow(g, 604, 168, 656, 156, C.blue);
      arrow(g, 540, 210, 680, 256, C.teal);
      TX(g, 590, 244, "latent", { "font-size": 11, fill: C.teal });
      box(g, 756, 340, 120, 44, "24 kHz speech", null, C.teal);
      arrow(g, 786, 318, 806, 336, C.teal);
      box(g, 440, 300, 164, 44, "Speaker emb (H/ASP)", "added at each upsample");
      arrow(g, 608, 318, 700, 318, C.purple, true);
      TX(g, 400, 122, "text tokens + 32 conditioning embeddings flow into the GPT", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "GPT-2 parameters" },
        { x: 480, c: C.teal, label: "code frame rate (Hz)" },
        { x: 760, c: C.orange, label: "languages" }
      ]);
      ctr.set(["443M", "21.53", "16"]);
    }
  );

  /* ================= scene 2 — four upgrades over Tortoise ================= */
  step(
    "Every single-point bottleneck in Tortoise was widened: filter the codebook to the 1024 most frequent codes, replace the single speaker embedding with 32 Perceiver embeddings, romanize CJK text before one shared BPE, and synthesize from GPT-2 latents instead of codes.",
    "Four small changes that make massive multilingual training work",
    function (g) {
      var px = [70, 500], py = [120, 258];
      var titles = [["1. Filter the codebook", C.teal], ["2. 32 conditioning embeddings", C.blue], ["3. Romanize CJK text", C.orange], ["4. Latents, not codes", C.purple]];
      var i;
      for (i = 0; i < 4; i++) {
        S("rect", { x: px[i % 2], y: py[Math.floor(i / 2)], width: 390, height: 118, rx: 10, fill: "#141b23", stroke: C.line }, g);
        TX(g, px[i % 2] + 16, py[Math.floor(i / 2)] + 26, titles[i][0], { "font-size": 14, "font-weight": 700, fill: titles[i][1] });
      }
      hbar(g, 92, 158, 330, 14, C.gray);
      TX(g, 92, 188, "8192 codes trained", { "font-size": 11.5, fill: C.sub });
      hbar(g, 92, 200, 41, 14, C.teal);
      TX(g, 142, 212, "keep 1024 most frequent -> better expressiveness", { "font-size": 11.5, fill: C.teal });
      box(g, 520, 146, 160, 52, "1 embedding", "preliminary tests: cloning hurt", C.red);
      arrow(g, 686, 172, 706, 172, C.teal);
      box(g, 710, 146, 160, 52, "32 x 1024-dim", "length-invariant", C.teal);
      TX(g, 690, 218, "Perceiver Resampler over 6 attention layers", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
      TX(g, 92, 296, "zh / ja / ko text -> romanized first", { "font-size": 11.5, fill: C.sub });
      TX(g, 92, 318, "(hangul-romanize, Cutlet, Pypinyin)", { "font-size": 11, fill: C.dim });
      TX(g, 92, 342, "one shared 6681-token BPE for all 16", { "font-size": 11.5, fill: C.orange });
      TX(g, 522, 296, "codes alone: pronunciation artifacts", { "font-size": 11.5, fill: C.red });
      TX(g, 522, 320, "GPT-2 latents + speaker emb -> HiFi-GAN", { "font-size": 11.5, fill: C.teal });
      TX(g, 522, 344, "22.5 kHz in, linear upsample to 24 kHz out", { "font-size": 11, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "codes kept of 8192" },
        { x: 480, c: C.blue, label: "conditioning embeddings" },
        { x: 760, c: C.orange, label: "BPE vocabulary" }
      ]);
      ctr.set(["1024", "32", "6681"]);
    }
  );

  /* ================= scene 3 — the fair comparison ================= */
  step(
    "Earlier papers compared against the original YourTTS checkpoint: 1k+ English speakers but 5 French and 1 Portuguese speaker, and the batch balancer put 66% of every batch on those 6 speakers. XTTS retrains YourTTS on the same 27,281.6-hour, 16-language dataset for a fair fight.",
    "Same data, same balancer - only the model changes",
    function (g) {
      TX(g, 210, 124, "Original YourTTS checkpoint", { "font-size": 14.5, "font-weight": 700, "text-anchor": "middle", fill: C.red });
      var rows = [["English", "1000+ speakers", 300, C.blue], ["French", "5 speakers", 30, C.orange], ["Portuguese", "1 speaker", 8, C.orange]];
      var i, y;
      for (i = 0; i < 3; i++) {
        y = 146 + i * 40;
        TX(g, 130, y + 14, rows[i][0], { "font-size": 12.5, "text-anchor": "end", fill: C.sub });
        hbar(g, 140, y, Math.max(6, rows[i][2] * 0.9), 18, rows[i][3]);
        TX(g, 150 + Math.max(6, rows[i][2] * 0.9), y + 14, rows[i][1], { "font-size": 11.5, fill: C.sub });
      }
      TX(g, 210, 288, "66% of each batch = these 6 speakers", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
      TX(g, 210, 310, "-> overfitting, weak English CER 2.87", { "font-size": 12.5, "text-anchor": "middle", fill: C.red });
      S("line", { x1: 480, y1: 112, x2: 480, y2: 390, stroke: C.line, "stroke-dasharray": "4 6" }, g);
      TX(g, 700, 124, "Both retrained on the XTTS dataset", { "font-size": 14.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      var lv = [["English", 14513], ["German", 3584], ["French", 2216], ["Japanese", 57]];
      for (i = 0; i < 4; i++) {
        y = 146 + i * 34;
        TX(g, 640, y + 13, lv[i][0], { "font-size": 12, "text-anchor": "end", fill: C.sub });
        hbar(g, 650, y, Math.max(4, Math.sqrt(lv[i][1]) * 1.6), 16, i === 3 ? C.orange : C.teal);
        TX(g, 660 + Math.max(4, Math.sqrt(lv[i][1]) * 1.6), y + 13, lv[i][1].toLocaleString() + " h", { "font-size": 11, fill: C.sub });
      }
      TX(g, 700, 296, "Exp 2: YourTTS, 1.96M steps", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
      TX(g, 700, 318, "Exp 3: XTTS, ~2.5M steps, 4x A100 80 GB", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
      TX(g, 700, 346, "language batch balancer for both", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      TX(g, 480, 384, "from 14,513 h of English down to 57.3 h of Japanese", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "total hours" },
        { x: 480, c: C.teal, label: "languages" },
        { x: 760, c: C.blue, label: "GPUs (A100 80GB)" }
      ]);
      ctr.set(["27,281.6", "16", "4"]);
    }
  );
  /* ================= scene 4 — English leaderboard ================= */
  step(
    "On English, XTTS posts the best CER of the whole table - 0.5425, ahead of StyleTTS 2 and HierSpeech++ - even though it was trained on 16 languages instead of one. Monolingual YourTTS still wins speaker similarity (SECS 0.7120), the honest trade-off of this design.",
    "Best pronunciation accuracy while speaking 16 languages",
    function (g) {
      TX(g, 480, 122, "English CER, FLORES+ sentences, Whisper Large v3 (lower is better)", { "font-size": 14, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
      var rows = [
        ["StyleTTS 2 (245 h)", 0.6789, C.blue],
        ["HierSpeech++ (2.7k h)", 0.7741, C.blue],
        ["Tortoise (49k h)", 1.0934, C.purple],
        ["Mega-TTS 2 (27.5k en)", 1.4269, C.blue],
        ["YourTTS original", 2.8736, C.gray],
        ["XTTS (14k en, 16 langs)", 0.5425, C.teal]
      ];
      var i, y;
      for (i = 0; i < rows.length; i++) {
        y = 148 + i * 34;
        TX(g, 235, y + 14, rows[i][0], { "font-size": 12.5, "text-anchor": "end", fill: i === 5 ? C.teal : C.sub, "font-weight": i === 5 ? 700 : 400 });
        hbar(g, 247, y, rows[i][1] * 200, 18, rows[i][2]);
        TX(g, 257 + rows[i][1] * 200, y + 14, rows[i][1].toFixed(4), { "font-size": 13, "font-weight": 700, fill: rows[i][2] === C.gray ? C.sub : rows[i][2] });
      }
      TX(g, 480, 366, "UTMOS 4.007 (HierSpeech++ 4.457 best) - SECS 0.6423 vs YourTTS-Exp1 0.7120", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "XTTS CER" },
        { x: 480, c: C.orange, label: "training languages" },
        { x: 760, c: C.blue, label: "beats monolingual models on English CER" }
      ]);
      ctr.set(["0.5425", "16", "yes"]);
    }
  );

  /* ================= scene 5 — 16 languages, average CER ================= */
  step(
    "Across all 16 languages - always cloning the same 20 DAPS English reference voices, so every non-English number is cross-lingual - XTTS cuts average CER from YourTTS's 4.79 to 2.06 and wins both CER and SECS in almost every language.",
    "Average CER 4.79 -> 2.06, cross-lingually, in 16 languages",
    function (g) {
      TX(g, 230, 128, "Average CER over 16 languages", { "font-size": 14.5, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      hbar(g, 90, 150, 280, 24, C.gray);
      TX(g, 380, 167, "YourTTS 4.7949", { "font-size": 13, "font-weight": 700, fill: C.sub });
      hbar(g, 90, 190, 121, 24, C.teal);
      TX(g, 221, 207, "XTTS 2.0646", { "font-size": 13, "font-weight": 700, fill: C.teal });
      TX(g, 230, 244, "SECS 0.4704 -> 0.5046", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
      TX(g, 700, 128, "Hardest languages: CER before -> after", { "font-size": 14.5, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      var rows = [["zh-cn", 14.42, 5.20], ["ar", 11.17, 3.35], ["ja", 10.28, 5.37], ["ko", 8.86, 4.06], ["fr", 3.40, 1.49]];
      var i, y;
      for (i = 0; i < rows.length; i++) {
        y = 150 + i * 42;
        TX(g, 600, y + 20, rows[i][0], { "font-size": 12.5, "text-anchor": "end", fill: C.sub });
        hbar(g, 612, y, rows[i][1] * 17, 12, C.gray);
        hbar(g, 612, y + 15, rows[i][2] * 17, 12, C.teal);
        TX(g, 620 + rows[i][1] * 17, y + 10, rows[i][1].toFixed(2), { "font-size": 10.5, fill: C.sub });
        TX(g, 620 + rows[i][2] * 17, y + 25, rows[i][2].toFixed(2), { "font-size": 10.5, fill: C.teal });
      }
      TX(g, 480, 372, "same 20 English reference speakers for every language - pure cross-lingual cloning", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "avg CER XTTS" },
        { x: 480, c: C.orange, label: "languages evaluated" },
        { x: 760, c: C.blue, label: "avg SECS XTTS" }
      ]);
      ctr.set(["2.06", "16", "0.5046"]);
    }
  );

  /* ================= scene 6 — headline ================= */
  step(
    "User studies agree: XTTS wins strongly on naturalness (CMOS +0.41 and +0.92) but slightly loses on perceived speaker similarity (SMOS -0.31, -0.39). The fix is cheap: fine-tuning on about 10 minutes of speech per voice lifts cross-lingual SECS from 0.5852 to 0.7166. Everything ships open.",
    "Quality wins, similarity is the trade-off - and fine-tuning closes it",
    function (g) {
      TX(g, 230, 126, "User preference vs rivals (-2 .. +2)", { "font-size": 14.5, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      S("line", { x1: 230, y1: 142, x2: 230, y2: 280, stroke: C.line }, g);
      var rows = [["vs HierSpeech++ CMOS", 0.41, C.teal], ["vs Mega-TTS 2 CMOS", 0.92, C.teal], ["vs HierSpeech++ SMOS", -0.31, C.red], ["vs Mega-TTS 2 SMOS", -0.39, C.red]];
      var i, y;
      for (i = 0; i < rows.length; i++) {
        y = 150 + i * 34;
        var w = Math.abs(rows[i][1]) * 160;
        if (rows[i][1] >= 0) {
          TX(g, 218, y + 13, rows[i][0], { "font-size": 12, "text-anchor": "end", fill: C.sub });
          hbar(g, 232, y, w, 16, rows[i][2]);
          TX(g, 240 + w, y + 13, "+" + rows[i][1].toFixed(2), { "font-size": 11.5, "text-anchor": "start", fill: rows[i][2] });
        } else {
          hbar(g, 230 - w - 2, y, w, 16, rows[i][2]);
          TX(g, 224 - w - 4, y + 13, rows[i][1].toFixed(2), { "font-size": 11.5, "text-anchor": "end", fill: rows[i][2] });
          TX(g, 242, y + 13, rows[i][0], { "font-size": 12, "text-anchor": "start", fill: C.sub });
        }
      }
      TX(g, 230, 306, ">=15 evaluators per comparison", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
      S("line", { x1: 480, y1: 112, x2: 480, y2: 390, stroke: C.line, "stroke-dasharray": "4 6" }, g);
      TX(g, 710, 126, "Speaker adaptation: 10 minutes", { "font-size": 14.5, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      TX(g, 710, 168, "cross-lingual SECS", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
      hbar(g, 560, 182, 120, 22, C.gray);
      TX(g, 690, 198, "0.5852", { "font-size": 13, "font-weight": 700, fill: C.sub });
      hbar(g, 560, 216, 147, 22, C.teal);
      TX(g, 717, 232, "0.7166", { "font-size": 13, "font-weight": 700, fill: C.teal });
      TX(g, 710, 272, "even a whispering English voice clones", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      TX(g, 710, 292, "in all 16 languages after fine-tuning", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      TX(g, 710, 326, "open: Coqui TTS + Hugging Face checkpoint", { "font-size": 12.5, "text-anchor": "middle", fill: C.blue });
      TX(g, 480, 380, "16 languages, 27k hours, one model - and the code is free", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "best CMOS vs Mega-TTS 2" },
        { x: 480, c: C.red, label: "SMOS trade-off" },
        { x: 760, c: C.blue, label: "fine-tuned SECS" }
      ]);
      ctr.set(["+0.92", "-0.39", "0.7166"]);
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
    TX(svg, 40, 54, "XTTS: ZERO-SHOT VOICE CLONING IN 16 LANGUAGES", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Four upgrades to Tortoise put one open model ahead on CER across 16 languages", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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