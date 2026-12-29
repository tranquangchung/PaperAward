/* SenseVoice / FunAudioLLM (An et al.; Alibaba, arXiv 2024; arXiv 2407.04051) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/sensevoice-arxiv2024.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function bullets(g, x, y, lines, color, fs, dy) {
    for (var i = 0; i < lines.length; i++) {
      TX(g, x, y + i * (dy || 30), lines[i], { "font-size": fs || 15, fill: color || C.sub });
    }
  }
  function xmark(g, x, y, r) {
    S("line", { x1: x - r, y1: y - r, x2: x + r, y2: y + r, stroke: C.red, "stroke-width": 3 }, g);
    S("line", { x1: x - r, y1: y + r, x2: x + r, y2: y - r, stroke: C.red, "stroke-width": 3 }, g);
  }
  function hbar(g, x, y, wMax, val, vmax, color, label) {
    var w = Math.max(4, wMax * val / vmax);
    S("rect", { x: x, y: y, width: w, height: 24, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 10, y + 17, val.toFixed(1), { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 17, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }
  /* bar with explicit value text and lo/hi scale */
  function hb2(g, x, y, wMax, val, lo, hi, color, label, txt) {
    var f = clamp((val - lo) / (hi - lo), 0.02, 1);
    var w = Math.max(4, wMax * f);
    S("rect", { x: x, y: y, width: w, height: 22, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 8, y + 16, txt, { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 16, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }  /* ---------- Scene 1: One encoder, four jobs ---------- */
  step("Waveform in, task tokens prepended: one SAN-M encoder and one softmax head serve ASR, language ID, emotion and events. The job is a sticky note on the sequence.", "SenseVoice-Small forward pass", function (g) {
    panel(g, 40, 110, 250, 180, "Front-end");
    bullets(g, 60, 170, ["waveform", "80-dim log-mel frames", "stack + down-sample x6", "-> X_speech   T x D"], C.sub, 14, 24);
    arrow(g, 292, 200, 328, 200);
    panel(g, 330, 110, 300, 180, "Task prefix + speech");
    var chips = [
      { t: "<LID>", c: C.purple }, { t: "<SER>", c: C.orange },
      { t: "<AEC>", c: C.blue }, { t: "<ITN>", c: C.teal }
    ];
    for (var i = 0; i < 4; i++) {
      S("rect", { x: 350 + i * 64, y: 168, width: 56, height: 30, rx: 6, fill: chips[i].c, opacity: 0.85 }, g);
      TX(g, 378 + i * 64, 188, chips[i].t, { "font-size": 13, "font-weight": 700, fill: C.bg, "text-anchor": "middle" });
    }
    S("rect", { x: 350, y: 214, width: 252, height: 30, rx: 6, fill: "none", stroke: C.dim, "stroke-dasharray": "5 4" }, g);
    TX(g, 476, 234, "speech tokens ...", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 350, 272, "task identity travels inside", { "font-size": 13, fill: C.dim });
    TX(g, 350, 290, "the sequence itself", { "font-size": 13, fill: C.dim });
    arrow(g, 632, 200, 668, 200);
    panel(g, 670, 110, 250, 180, "SAN-M encoder");
    bullets(g, 690, 170, ["memory-equipped", "self-attention (FunASR)", "one encoder, all jobs", "234M params (Small)"], C.sub, 14, 24);
    arrow(g, 795, 292, 700, 322);
    S("rect", { x: 330, y: 322, width: 370, height: 44, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 515, 350, "Linear + Softmax  -  one shared vocabulary", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var outs = [
      { t: "ASR", s: "CTC over speech positions", c: C.teal },
      { t: "LID", s: "predict or force language", c: C.purple },
      { t: "SER", s: "emotion tag, e.g. <happy>", c: C.orange },
      { t: "AED", s: "event tag, e.g. <music>", c: C.blue }
    ];
    for (var j = 0; j < 4; j++) {
      var bx = 45 + j * 230;
      arrow(g, 430 + (j - 1.5) * 60, 368, bx + 100, 398, C.dim);
      S("rect", { x: bx, y: 400, width: 200, height: 66, rx: 10, fill: C.panel, stroke: outs[j].c }, g);
      TX(g, bx + 100, 426, outs[j].t, { "font-size": 17, "font-weight": 800, fill: outs[j].c, "text-anchor": "middle" });
      TX(g, bx + 100, 450, outs[j].s, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    }
    TX(g, 40, 490, "Change the job: change only the prefix. One pass, no beam search.", { "font-size": 14, fill: C.dim });
  });

  /* ---------- Scene 2: Small - 70 ms ---------- */
  step("On one A800 at batch 1, SenseVoice-Small transcribes 10 seconds of audio in 70 ms: RTF 0.007, versus 518 ms for Whisper-S and 1281 ms for Whisper-Large-V3.", "Table 7 - latency comparison", function (g) {
    TX(g, 40, 122, "10-second audio latency (ms) - lower is better", { "font-size": 17, "font-weight": 700, fill: C.ink });
    TX(g, 40, 146, "one A800 GPU, batch 1; beam size 5 for the encoder-decoder models (Table 7)", { "font-size": 13, fill: C.dim });
    var rows = [
      { l: "Whisper-L-V3", v: 1281, c: C.red },
      { l: "Whisper-S", v: 518, c: C.orange },
      { l: "Paraformer-zh", v: 100, c: C.blue },
      { l: "SenseVoice-S", v: 70, c: C.teal }
    ];
    for (var i = 0; i < 4; i++) {
      var y = 170 + i * 52;
      hb2(g, 320, y, 440, rows[i].v, 0, 1400, rows[i].c, rows[i].l, rows[i].v + " ms");
    }
    panel(g, 40, 396, 880, 84, "SenseVoice-S in one line");
    bullets(g, 60, 452, ["234M params | non-autoregressive SAN-M | RTF 0.007 | 5 languages: zh, yue, en, ja, ko", "detects more event kinds than Whisper (coughing, sneezing, breathing, crying) - but at most one event per utterance"], C.sub, 13, 20);
  });

  /* ---------- Scene 3: Large - 50+ languages ---------- */
  step("SenseVoice-Large is an autoregressive Whisper-style encoder-decoder: 1587M params, 50+ languages, event timestamps. The accuracy win is in Chinese and Cantonese.", "SenseVoice-Large architecture", function (g) {
    panel(g, 40, 120, 430, 240, "Autoregressive encoder-decoder");
    bullets(g, 60, 178, [
      "Whisper-style, 1587M params",
      "RTF 0.110 | 1623 ms per 10s of audio",
      "tasks as decoder prompt tokens:",
      "   <LID> <SER> <AED> then transcription",
      "predicts event start/end timestamps",
      "50+ languages, best in zh & yue"
    ], C.sub, 14, 26);
    panel(g, 500, 120, 420, 240, "Common Voice wins (Table 6)");
    bullets(g, 520, 178, [
      "5-language average WER:",
      "   SV-L  7.57   vs  W-L-V3  9.66",
      "Cantonese (yue) WER:",
      "   SV-L  6.78   vs  W-L-V3  10.41",
      "and Whisper-S scores 38.97 on yue"
    ], C.sub, 14, 26);
    TX(g, 40, 402, "Large keeps Whisper's latency profile (1623 ms) -", { "font-size": 15, fill: C.dim });
    TX(g, 40, 424, "the speed win belongs to the small non-autoregressive model.", { "font-size": 15, fill: C.dim });
  });  /* ---------- Scene 4: Pseudo-labeled data ---------- */
  step("Small saw ~300,000 hours in five languages; Large adds 100,000 more. Emotion and event labels come from open-source taggers: 150M event and 30M emotion pseudo-labels.", "Training data", function (g) {
    panel(g, 40, 120, 430, 220, "Training hours");
    bullets(g, 60, 178, [
      "Small:  ~300,000 hours",
      "   zh, yue, en, ja, ko",
      "Large:  +100,000 hours",
      "   multilingual long tail (Fig. 6)"
    ], C.sub, 15, 28);
    panel(g, 500, 120, 420, 220, "Pseudo-labels, not humans");
    bullets(g, 520, 178, [
      "open-source AED model  ->",
      "   150 million event entries",
      "open-source SER model  ->",
      "   30 million emotion entries"
    ], C.sub, 15, 28);
    TX(g, 40, 392, "Raw audio becomes a rich-transcription corpus - text, language,", { "font-size": 15, fill: C.dim });
    TX(g, 40, 414, "emotion and events - with no manual annotation.", { "font-size": 15, fill: C.dim });
  });

  /* ---------- Scene 5: Chinese-family benchmarks ---------- */
  step("CER on the two hardest Chinese test sets: SenseVoice cuts AISHELL-1 from 10.04 (Whisper-S) to 2.09, and WenetSpeech meeting from 25.62 to 6.73.", "Table 6 - CER, %", function (g) {
    TX(g, 40, 122, "CER %, lower is better (Table 6)", { "font-size": 17, "font-weight": 700, fill: C.ink });
    var names = ["Whisper-S", "Whisper-L-V3", "SV-S", "SV-L"];
    var cols = [C.red, C.orange, C.blue, C.teal];
    var a1 = [10.04, 5.14, 2.96, 2.09];
    var ws = [25.62, 18.87, 7.44, 6.73];
    TX(g, 230, 158, "AISHELL-1 test", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 700, 158, "WenetSpeech meeting", { "font-size": 15, "font-weight": 700, fill: C.ink });
    for (var i = 0; i < 4; i++) {
      var y = 176 + i * 40;
      hb2(g, 230, y, 170, a1[i], 0, 26, cols[i], names[i], a1[i].toFixed(2));
      hb2(g, 700, y, 170, ws[i], 0, 26, cols[i], names[i], ws[i].toFixed(2));
    }
    TX(g, 40, 372, "SenseVoice wins most Chinese-family and Common Voice test sets;", { "font-size": 15, fill: C.dim });
    TX(g, 40, 394, "Paraformer-zh remains the strongest Mandarin specialist (1.95 on AISHELL-1).", { "font-size": 15, fill: C.dim });
    S("rect", { x: 40, y: 416, width: 880, height: 62, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, 60, 452, "SER comes free too: SenseVoice-Large leads almost all seven emotion datasets without fine-tuning (Table 8).", { "font-size": 14, fill: C.sub });
  });

  /* ---------- Scene 6: Common Voice headline ---------- */
  step("The headline: on the Common Voice 5-language average, SenseVoice-Large scores 7.57 WER versus 9.66 for Whisper-Large-V3 - and 7.09 versus 38.97 for the small models on Cantonese.", "Table 6 - headline result", function (g) {
    TX(g, 40, 122, "Common Voice 5-language average WER, % (Table 6)", { "font-size": 17, "font-weight": 700, fill: C.ink });
    var rows = [
      { l: "Whisper-S", v: 20.68, c: C.red },
      { l: "Whisper-L-V3", v: 9.66, c: C.orange },
      { l: "SenseVoice-S", v: 10.56, c: C.blue },
      { l: "SenseVoice-L", v: 7.57, c: C.teal }
    ];
    for (var i = 0; i < 4; i++) {
      hb2(g, 320, 164 + i * 52, 420, rows[i].v, 0, 22, rows[i].c, rows[i].l, rows[i].v.toFixed(2));
    }
    panel(g, 40, 378, 880, 104, "The honest caveat");
    bullets(g, 60, 436, [
      "LibriSpeech test clean: SV-S 3.15 vs Whisper-S 3.13 -",
      "English audiobooks still belong to Whisper.",
      "Cantonese: SV-S 7.09 vs Whisper-S 38.97 (Table 6)."
    ], C.sub, 13, 18);
  });  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["One encoder, four jobs", "Small: 70 milliseconds", "Large: 50+ languages", "Pseudo-labeled data", "Chinese-family benchmarks", "Common Voice headline"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  SenseVoice / FunAudioLLM (An et al.; arXiv 2024)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
      return s;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (cleanup) cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();