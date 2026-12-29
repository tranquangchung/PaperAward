/* DNS Challenge (Dubey et al., ICASSP 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dns-challenge-icassp2022.js"></script>
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { return t * t * (3 - 2 * t); }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23" };
  function step(caption, footer, build) { return { caption: caption, footer: footer, build: build }; }
  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 22, y + 34, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.sub, "stroke-width": 2.5, "marker-end": "url(#arr-" + (color === C.teal ? "t" : color === C.blue ? "b" : color === C.purple ? "p" : "s") + ")" }, g);
  }
  function bullets(g, x, y, lines, color, fs, dy) {
    for (var i = 0; i < lines.length; i++) {
      TX(g, x, y + i * (dy || 26), lines[i], { "font-size": fs || 15, fill: color || C.sub });
    }
  }
  function xmark(g, x, y, size, color) {
    var s = size || 12;
    S("line", { x1: x - s, y1: y - s, x2: x + s, y2: y + s, stroke: color || C.red, "stroke-width": 4, "stroke-linecap": "round" }, g);
    S("line", { x1: x - s, y1: y + s, x2: x + s, y2: y - s, stroke: color || C.red, "stroke-width": 4, "stroke-linecap": "round" }, g);
  }
  function hbar(g, x, y, wMax, val, vmax, color, label) {
    S("rect", { x: x, y: y - 17, width: wMax, height: 24, rx: 5, fill: C.line }, g);
    var w = Math.max(2, wMax * val / vmax);
    S("rect", { x: x, y: y - 17, width: w, height: 24, rx: 5, fill: color }, g);
    TX(g, x + w + 10, y + 1, String(val.toFixed(2)), { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 1, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }
  function defs(svg) {
    var d = S("defs", {}, svg);
    [["arr-s", C.sub], ["arr-t", C.teal], ["arr-b", C.blue], ["arr-p", C.purple]].forEach(function (p) {
      var m = S("marker", { id: p[0], viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, d);
      S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: p[1] }, m);
    });
  }

  var STEPS = [
    /* ---------- Scene 1: the metric gap ---------- */
    step("Old metrics ranked the wrong thing: models that silenced everything - noise and speech alike - scored best.", "", function (g) {
      defs(g);
      panel(g, 40, 110, 420, 280, "The problem, 2022", C.red);
      bullets(g, 62, 162, [
        "PESQ, SDR, POLQA track signal fidelity,",
        "not what listeners actually hear",
        "",
        "Past challenge winners over-suppressed:",
        "dSIG barely moved, word accuracy",
        "silently degraded (dWAcc < 0)",
        "",
        "16 kHz wideband only - real phones",
        "record at 48 kHz"
      ], C.sub, 14, 28);
      xmark(g, 430, 350, 14);

      panel(g, 500, 110, 420, 280, "The fix: two honest signals", C.teal);
      bullets(g, 522, 162, [
        "Human ears: ITU-T P.835 raters score",
        "SIG (speech), BAK (background), OVRL",
        "",
        "A recognizer: WAcc = 1 - WER of a",
        "state-of-the-art ASR on the output",
        "",
        "One final score combines both -",
        "neither can be gamed alone"
      ], C.sub, 14, 28);

      S("rect", { x: 40, y: 412, width: 880, height: 64, rx: 12, fill: C.panel, stroke: C.teal }, g);
      TX(g, 62, 440, "DNS Challenge = datasets + blind real-recording test sets + the P.835/WAcc yardstick,", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 62, 462, "all open-sourced. The test sets became the community standard.", { "font-size": 15, "font-weight": 700, fill: C.ink });
    }),
    /* ---------- Scene 2: two tracks ---------- */
    step("Track 1 removes noise. Track 2 goes further: keep ONE enrolled speaker, suppress the neighbors too.", "", function (g) {
      defs(g);
      panel(g, 40, 110, 420, 250, "Track 1: non-personalized DNS", C.blue);
      bullets(g, 62, 158, [
        "Input: noisy speech, anyone's voice",
        "Goal: remove background noise,",
        "keep all speech intact",
        "",
        "Baseline: NSNet2 at 48 kHz",
        "(released as an ONNX model)",
        "Dev set: 930 real recordings,",
        "193 of them emotional speech"
      ], C.sub, 14, 27);

      panel(g, 500, 110, 420, 250, "Track 2: personalized DNS", C.purple);
      bullets(g, 522, 158, [
        "+ 2.5 min of CLEAN enrollment speech",
        "RawNet2 -> speaker embedding",
        "pDCCRN keeps only the primary",
        "talker; neighbors + noise die",
        "",
        "3,230 talkers, 60% tagged primary",
        "Dev: 1,443 clips - noise only (737),",
        "talker only (347), both (166)"
      ], C.sub, 14, 27);

      S("rect", { x: 40, y: 382, width: 880, height: 94, rx: 12, fill: C.panel, stroke: C.line }, g);
      TX(g, 62, 412, "Why enrollment speech?", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 62, 436, "Clean audio gives accurate voice-activity labels and lets the model build a", { "font-size": 14, fill: C.sub });
      TX(g, 62, 458, "discriminative embedding - so 'whose voice survives' is a fact, not a guess.", { "font-size": 14, fill: C.sub });
    }),
    /* ---------- Scene 3: data ---------- */
    step("Everything is fullband and real: 62,000 noise clips, crowd-recorded test sets, 70% on phones.", "", function (g) {
      defs(g);
      panel(g, 40, 110, 280, 280, "Training (48 kHz)", C.teal);
      bullets(g, 62, 162, [
        "6 languages of clean speech",
        "+ English singing (VocalSet,",
        "  10.1 h, 20 singers)",
        "62,000 noise clips,",
        "150 classes, 181 hours",
        "synthesizer mixes pairs",
        "DNSMOS scores per clip",
        "enable data ablations"
      ], C.sub, 14, 28);

      panel(g, 340, 110, 280, 280, "Dev test sets", C.blue);
      bullets(g, 362, 162, [
        "Track 1: 930 real clips",
        "  193 emotional (happy, sad,",
        "  angry, yelling, crying,",
        "  laughter)",
        "PDNS: 1,443 real clips",
        "  3 scenarios: noise,",
        "  neighbor, or both",
        "10-20 s each, 1-3 m distance"
      ], C.sub, 14, 28);

      panel(g, 640, 110, 280, 280, "Blind test set", C.orange);
      bullets(g, 662, 162, [
        "859 clips, 10 s each",
        "70% recorded on",
        "  smartphones",
        "unique speaker + noise",
        "  per clip",
        "released 5 days before",
        "  the deadline",
        "expert-corrected transcripts"
      ], C.sub, 14, 28);

      S("rect", { x: 40, y: 412, width: 880, height: 64, rx: 12, fill: C.panel, stroke: C.line }, g);
      TX(g, 62, 440, "The blind mix is everyday sound, not factory noise: typing 10.2%, mouse clicks 9.5%,", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 62, 462, "running water 9.3%, fan 8.8% (Figure 1) - office and home, recorded for real.", { "font-size": 15, "font-weight": 700, fill: C.ink });
    }),
    /* ---------- Scene 4: ranking pipeline ---------- */
    step("Every submission runs the same gauntlet: human raters and a speech recognizer, combined into one number.", "", function (g) {
      defs(g);
      S("rect", { x: 60, y: 140, width: 190, height: 76, rx: 10, fill: C.panel, stroke: C.orange }, g);
      TX(g, 78, 170, "blind clips", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 78, 194, "859 enhanced outputs", { "font-size": 13, fill: C.sub });
      arrow(g, 250, 160, 330, 160, C.sub);
      arrow(g, 250, 196, 330, 216, C.sub);

      S("rect", { x: 330, y: 130, width: 220, height: 62, rx: 10, fill: C.panel, stroke: C.teal }, g);
      TX(g, 348, 156, "P.835 human raters", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(g, 348, 178, "SIG  BAK  OVRL  (1-5)", { "font-size": 13, fill: C.sub });

      S("rect", { x: 330, y: 206, width: 220, height: 62, rx: 10, fill: C.panel, stroke: C.blue }, g);
      TX(g, 348, 232, "Azure ASR", { "font-size": 15, "font-weight": 700, fill: C.blue });
      TX(g, 348, 254, "WER -> WAcc = 1 - WER", { "font-size": 13, fill: C.sub });

      arrow(g, 550, 161, 630, 190, C.teal);
      arrow(g, 550, 237, 630, 208, C.blue);

      S("rect", { x: 630, y: 156, width: 270, height: 84, rx: 10, fill: C.panel, stroke: C.ink }, g);
      TX(g, 648, 186, "Final score", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 648, 214, "0.5 x [ WAcc + 0.25(OVRL - 1) ]", { "font-size": 14, "font-weight": 700, fill: C.teal });

      S("rect", { x: 60, y: 300, width: 840, height: 84, rx: 12, fill: C.panel, stroke: C.line }, g);
      TX(g, 82, 330, "Development without raters: DNSMOS P.835", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 82, 356, "predicts SIG/BAK/OVRL from audio alone - Pearson 0.92-0.96 vs humans (Table 1).", { "font-size": 14, fill: C.sub });

      S("rect", { x: 40, y: 412, width: 880, height: 64, rx: 12, fill: C.panel, stroke: C.line }, g);
      TX(g, 62, 440, "AGC banned on both sides, so nobody games WAcc with volume tricks.", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 62, 462, "ANOVA separates real gaps from noise; ties declared where they exist.", { "font-size": 15, "font-weight": 700, fill: C.ink });
    }),
    /* ---------- Scene 5: leaderboard ---------- */
    step("24 + 10 submissions, three disqualifications, and a humbling ceiling: even winners barely dent WAcc.", "", function (g) {
      defs(g);
      panel(g, 40, 110, 470, 290, "Final score on the blind set", C.ink);
      hbar(g, 230, 170, 220, 0.74, 1.0, C.teal, "Track 1 best");
      hbar(g, 230, 215, 220, 0.72, 1.0, C.teal, "Track 2 best");
      hbar(g, 230, 260, 220, 0.62, 1.0, C.blue, "PDNS baseline");
      hbar(g, 230, 305, 220, 0.59, 1.0, C.dim, "T1 NSNet2 baseline");
      hbar(g, 230, 350, 220, 0.56, 1.0, C.red, "noisy reference");
      TX(g, 60, 388, "Lowest ranked team: Final 0.12 - the headroom is real.", { "font-size": 14, "font-weight": 700, fill: C.sub });

      panel(g, 540, 110, 380, 290, "Size does not rank", C.ink);
      bullets(g, 562, 162, [
        "Top models: 1.5M to 29.9M params",
        "RTF 0.19 to 0.96 - no ordering",
        "",
        "2nd-4th place TIED in Track 1;",
        "1st-2nd tied in Track 2",
        "3 teams disqualified (no paper)",
        "",
        "Track 1 winner also won the",
        "ICASSP 2022 AEC Challenge",
        "with one single model"
      ], C.sub, 14, 25);

      S("rect", { x: 40, y: 422, width: 880, height: 54, rx: 12, fill: C.panel, stroke: C.teal }, g);
      TX(g, 62, 455, "Even winners: dSIG near 0, dWAcc near -0.03 - and no Track 2 team improved SIG at all.",
        { "font-size": 15, "font-weight": 700, fill: C.ink });
    })
  ];

  /* ---------- mount ---------- */
  function mount(el) {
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
      headTx.textContent = ["A metric gap opened the challenge", "Two tracks: plain and personalized", "Full-band data from real rooms", "Ranking: human ears plus a recognizer", "What the 2022 leaderboard shows"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  DNS Challenge (Dubey et al., ICASSP 2022)";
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