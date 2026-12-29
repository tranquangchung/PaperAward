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
  }/* Distil-Whisper scenes 1-3 */

/* ---- Scene 1: why Whisper is too big ---- */
step("Whisper generalizes everywhere, but 1.5B parameters make low-latency and resource-constrained deployment hard. Distil-Whisper asks: how small can a Whisper student get, and how close to the teacher's WER?", "", function (g) {
  panel(g, 40, 110, 430, 210, "The teacher: Whisper large-v2", C.blue);
  bullets(g, 62, 168, [
    "1550M parameters",
    "32-layer encoder + 32-layer decoder",
    "9.1% avg OOD short-form WER",
    "trained on 680,000 h weakly-supervised",
  ], C.sub, 14, 28);
  panel(g, 500, 110, 420, 210, "The deployment problem", C.red);
  bullets(g, 522, 168, [
    "too slow for low-latency use",
    "too big for small hardware",
    "naive shrinking loses robustness",
    "KD worked for BERT, not yet ASR",
  ], C.sub, 14, 28);
  S("rect", { x: 40, y: 350, width: 880, height: 120, rx: 12, fill: C.panel, stroke: C.line }, g);
  TX(g, 62, 392, "Target: keep zero-shot WER within ~1% of the teacher,", { "font-size": 16, fill: C.ink });
  TX(g, 62, 418, "cut parameters by at least half, run several times faster,", { "font-size": 16, fill: C.ink });
  TX(g, 62, 444, "and survive noisy audio, rare domains, accented speech.", { "font-size": 16, fill: C.ink });
});

/* ---- Scene 2: copy the encoder, keep two decoder layers ---- */
step("The student keeps Whisper's entire encoder — copied and frozen — and only a 2-layer decoder initialised from the teacher's first and last layers. Backprop runs through the decoder alone.", "", function (g) {
  S("rect", { x: 60, y: 120, width: 260, height: 300, rx: 12, fill: "#0f1f1c", stroke: C.teal, "stroke-width": 2 }, g);
  for (var i = 0; i < 5; i++) {
    S("rect", { x: 90, y: 150 + i * 46, width: 200, height: 30, rx: 6, fill: C.panel, stroke: C.teal }, g);
  }
  TX(g, 96, 392, "encoder: 32 layers, COPIED + FROZEN", { "font-size": 12, fill: C.teal });
  S("rect", { x: 96, y: 126, width: 24, height: 24, rx: 4, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
  arrow(g, 330, 270, 420, 270, C.dim);
  S("rect", { x: 430, y: 120, width: 240, height: 300, rx: 12, fill: "#221420", stroke: C.red, "stroke-width": 2 }, g);
  S("rect", { x: 460, y: 170, width: 180, height: 34, rx: 6, fill: C.panel, stroke: C.red, "stroke-width": 2 }, g);
  TX(g, 486, 192, "teacher dec layer 1", { "font-size": 13, fill: C.sub });
  S("rect", { x: 460, y: 300, width: 180, height: 34, rx: 6, fill: C.panel, stroke: C.red, "stroke-width": 2 }, g);
  TX(g, 486, 322, "teacher dec layer 32", { "font-size": 13, fill: C.sub });
  TX(g, 462, 246, "28 discarded", { "font-size": 13, fill: C.dim });
  TX(g, 462, 382, "student decoder: 2 layers", { "font-size": 12, fill: C.red });
  panel(g, 700, 120, 220, 300, "Cost", C.orange);
  bullets(g, 722, 178, [
    "large-v2:  1550M",
    "distil:      756M",
    "",
    "-51% params",
    "encoder cost",
    "paid once, frozen",
  ], C.sub, 14, 26);
  S("rect", { x: 40, y: 442, width: 880, height: 66, rx: 12, fill: C.panel, stroke: C.line }, g);
  TX(g, 62, 470, "Table 12: halving the encoder (32 to 16 layers) costs 3.1% OOD WER;", { "font-size": 14, fill: C.sub });
  TX(g, 62, 492, "halving the decoder (32 to 2) costs 2.1% — acoustic robustness lives in the encoder.", { "font-size": 14, fill: C.sub });
});

/* ---- Scene 3: pseudo-label, then filter by WER ---- */
step("Training data is 21,170 h of nine public datasets, pseudo-labelled by Whisper large-v2 with greedy decoding. Samples whose WER against ground truth exceeds 10% are discarded — 45.4% of the corpus.", "", function (g) {
  panel(g, 40, 110, 300, 240, "1. Assemble corpus", C.blue);
  bullets(g, 62, 168, [
    "9 public datasets",
    "21,170 h of audio",
    "18,260+ speakers",
    "10 domains",
    "(People's Speech 12,000 h,",
    " GigaSpeech 2,500 h, ...)",
  ], C.sub, 13, 24);
  arrow(g, 350, 230, 390, 230, C.dim);
  panel(g, 400, 110, 240, 240, "2. Pseudo-label", C.purple);
  bullets(g, 422, 168, [
    "Whisper large-v2,",
    "greedy decoding",
    "(beam vs greedy: little",
    "downstream difference)",
  ], C.sub, 13, 24);
  arrow(g, 650, 230, 690, 230, C.dim);
  panel(g, 700, 110, 220, 240, "3. WER filter", C.red);
  bullets(g, 722, 168, [
    "WER(norm(y),",
    " norm(yhat)) > 10%?",
    "",
    "45.4% discarded",
  ], C.sub, 13, 24);
  S("rect", { x: 40, y: 376, width: 880, height: 134, rx: 12, fill: C.panel, stroke: C.line }, g);
  TX(g, 62, 408, "Table 10 sweep (avg WER, 10k-step students):", { "font-size": 14, fill: C.sub });
  hb2(g, 220, 424, 420, 13.4, 11.0, 13.6, C.red, "lambda=100 (no filter)", "13.4");
  hb2(g, 220, 458, 420, 11.4, 11.0, 13.6, C.teal, "lambda=10 (chosen)", "11.4");
  TX(g, 220, 492, "too high: bad labels leak in;  too low: only easy samples kept", { "font-size": 12, fill: C.dim });
});/* Distil-Whisper scenes 4-6 */

/* ---- Scene 4: one loss, two teachers ---- */
step("The objective is 0.8 x KL(student || teacher at temperature 2.0) + 1.0 x cross-entropy against the teacher's pseudo-label sequence: word-level plus sequence-level knowledge transfer.", "", function (g) {
  S("rect", { x: 140, y: 130, width: 680, height: 90, rx: 12, fill: C.panel, stroke: C.teal, "stroke-width": 2 }, g);
  TX(g, 480, 172, "L_KD  =  0.8 * L_KL  +  1.0 * L_PL", { "font-size": 26, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g, 480, 202, "word-level  +  sequence-level distillation in one loss", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  panel(g, 40, 250, 430, 200, "KL term (word-level)", C.blue);
  bullets(g, 62, 308, [
    "match teacher's full next-token dist.",
    "softmax temperature 2.0 smooths both",
    "less gradient variance than CE",
  ], C.sub, 14, 28);
  panel(g, 500, 250, 420, 200, "PL term (sequence-level)", C.purple);
  bullets(g, 522, 308, [
    "train on teacher's own transcripts",
    "same CE loss, teacher text as target",
    "transfers whole-sentence behaviour",
  ], C.sub, 14, 28);
  TX(g, 40, 486, "batch 256 - 80,000 steps (8 epochs) - AdamW, STLR to 1e-4 - bfloat16 on TPU v4-8", { "font-size": 14, fill: C.dim });
});

/* ---- Scene 5: the headline table (Table 5) ---- */
step("Average WER over four OOD short-form test sets. distil-large-v2 lands within 1% of large-v2 at 5.8x faster inference — and its speed is comparable to tiny.en, at 8.8% better WER.", "", function (g) {
  TX(g, 430, 144, "OOD short-form avg WER (lower = better)", { "font-size": 15, "font-weight": 700, fill: C.ink });
  hb2(g, 430, 168, 380, 9.1, 8, 20, C.blue, "large-v2   1550M  (1.0x)", "9.1");
  hb2(g, 430, 220, 380, 10.1, 8, 20, C.teal, "distil-large-v2  756M  (5.8x)", "10.1");
  hb2(g, 430, 272, 380, 11.1, 8, 20, C.purple, "distil-medium.en  394M  (6.8x)", "11.1");
  hb2(g, 430, 324, 380, 18.9, 8, 20, C.red, "tiny.en   39M  (6.1x)", "18.9");
  panel(g, 40, 372, 880, 108, "Reading the table");
  bullets(g, 62, 424, [
    "+1.0% WER for 5.8x speed and half the parameters (Table 5)",
    "long-form: distil 11.6 vs large-v2 11.7 — the student wins outright",
  ], C.sub, 13, 22);
});

/* ---- Scene 6: fewer hallucinations + lossless 2x ---- */
step("On long-form audio the smaller model hallucinates less: 1.3x fewer repeated 5-grams, lowest insertion error rate. As a speculative-decoding assistant it gives Whisper 2.0x speed with provably identical output.", "", function (g) {
  TX(g, 430, 144, "Hallucination metrics, 4 long-form sets (Table 8)", { "font-size": 15, "font-weight": 700, fill: C.ink });
  hb2(g, 430, 168, 380, 23792, 17000, 25000, C.blue, "large-v2   5-Dup.", "23,792");
  hb2(g, 430, 220, 380, 18503, 17000, 25000, C.teal, "distil-large-v2   5-Dup.", "18,503");
  hb2(g, 430, 272, 380, 3.3, 1.8, 3.6, C.blue, "large-v2   IER %", "3.3");
  hb2(g, 430, 324, 380, 2.1, 1.8, 3.6, C.teal, "distil-large-v2   IER %", "2.1");
  panel(g, 40, 366, 880, 114, "Speculative decoding (Table 9)");
  bullets(g, 62, 418, [
    "assistant proposes tokens; Whisper verifies in one pass -> identical output",
    "shared frozen encoder: only +8% parameters to load",
    "large-v2 + distil assistant: 2.0x faster, lossless",
  ], C.sub, 13, 22);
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
      headTx.textContent = ["Why Whisper is too big", "Copy the encoder, keep 2 layers", "Pseudo-label, then filter by WER", "One loss, two teachers", "The headline: WER vs speed", "Fewer hallucinations, lossless 2x"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Distil-Whisper (Gandhi, von Platen, Rush; arXiv 2023)";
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