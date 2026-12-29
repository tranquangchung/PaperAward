/* asvspoof2017-interspeech2017 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/mm-dfn-icassp2022.js.
 * Usage: <script src="assets/anim/asvspoof2017-interspeech2017.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the threat: replay attacks ============ */
  step("Step 1 — The threat: anyone can replay a recording of an enrolled speaker. The GMM-UBM ASV system's EER is 1.76% against zero-effort impostors, but replay spoofs lift it to 31.46% on the evaluation trials - roughly an 18x error increase with consumer hardware only.",
    "Stolen-voice scenario: replay a recording, re-record it, fool the verifier.",
    function (g) {
      var i, a = [];
      function arrow(x1, y1, x2, y2, color) {
        var ang = Math.atan2(y2 - y1, x2 - x1);
        a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
        a.push(S("path", {
          d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
             " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
          fill: color, opacity: 0
        }, g));
      }
      /* attack pipeline */
      a.push(S("rect", { x: 55, y: 118, width: 230, height: 62, rx: 8, fill: "rgba(90,167,240,0.05)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 170, 144, "genuine speech", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 170, 166, "RedDots smartphone recording", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      arrow(285, 149, 330, 149, C.blue);
      a.push(S("rect", { x: 330, y: 118, width: 230, height: 62, rx: 8, fill: "rgba(245,166,35,0.05)", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 445, 144, "play it back", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 445, 166, "through any speaker, any room", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      arrow(560, 149, 605, 149, C.orange);
      a.push(S("rect", { x: 605, y: 118, width: 230, height: 62, rx: 8, fill: "rgba(244,88,122,0.05)", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 720, 144, "re-record + attack", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 720, 166, "ASV accepts the imposter", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* EER bars */
      a.push(TX(g, 55, 226, "GMM-UBM ASV, evaluation trials - EER (%) (Table 3)", { "font-size": 14, "font-weight": 700, fill: C.sub, opacity: 0 }));
      var rows = [
        { l: "zero-effort impostor", v: 1.76, c: C.teal },
        { l: "replay spoof", v: 31.46, c: C.red }
      ];
      for (i = 0; i < rows.length; i++) {
        var y = 244 + i * 56;
        a.push(TX(g, 55, y + 15, rows[i].l, { "font-size": 14, fill: C.sub, opacity: 0 }));
        a.push(S("rect", { x: 280, y: y, width: rows[i].v / 35 * 520, height: 22, rx: 4, fill: rows[i].c, opacity: 0 }, g));
        a.push(TX(g, 280 + rows[i].v / 35 * 520 + 10, y + 17, String(rows[i].v), { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
      }
      a.push(TX(g, 55, 372, "≈18x more error with no special hardware - just a speaker and a microphone.", { "font-size": 14, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 55, 396, "On development trials: 3.50% (zero-effort) vs 41.96% (replay).", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "zero-effort EER (eval)" },
        { x: 480, c: C.red, label: "replay spoof EER (eval)" },
        { x: 760, c: C.orange, label: "error inflation" }
      ]);
      cnt.set(["1.76%", "31.46%", "≈18x"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 2 — the corpus ============ */
  step("Step 2 — The corpus: volunteers recorded RedDots pass-phrases on Android smartphones worldwide. Concatenated utterances were replayed through heterogeneous devices and re-recorded in varied rooms, then split into train/dev/eval subsets that share no speakers; collection sites grow 1 -> 3 -> 5.",
    "42 speakers · 177 replay sessions · 123 configurations · 3566 + 14466 utterances.",
    function (g) {
      var i, a = [];
      function box(x, y, w, title, sub, color) {
        a.push(S("rect", { x: x, y: y, width: w, height: 64, rx: 8, fill: "rgba(90,167,240,0.05)", stroke: color, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + w / 2, y + 26, title, { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, x + w / 2, y + 48, sub, { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      function arrow(x1, y1, x2, y2, color) {
        var ang = Math.atan2(y2 - y1, x2 - x1);
        a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
        a.push(S("path", {
          d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
             " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
          fill: color, opacity: 0
        }, g));
      }
      box(55, 120, 185, "RedDots recordings", "smartphone pass-phrases", C.blue);
      arrow(240, 152, 268, 152, C.blue);
      box(268, 120, 185, "concatenate + replay", "heterogeneous devices", C.orange);
      arrow(453, 152, 481, 152, C.orange);
      box(481, 120, 185, "re-record", "varied rooms & mics", C.purple);
      arrow(666, 152, 694, 152, C.purple);
      box(694, 120, 211, "replay corpus", "110 eval configurations", C.teal);
      /* subset cards */
      var subs = [
        { n: "Training", s: "10 speakers · 6 sessions · 3 configs", u: "1508 genuine + 1508 replay", c: C.blue },
        { n: "Development", s: "8 speakers · 10 sessions · 10 configs", u: "760 genuine + 950 replay", c: C.orange },
        { n: "Evaluation", s: "24 spk · 161 sess · 110 configs", u: "1298 genuine + 12008 replay", c: C.teal }
      ];
      for (i = 0; i < 3; i++) {
        var x = 55 + i * 292;
        a.push(S("rect", { x: x, y: 216, width: 270, height: 108, rx: 10, fill: "rgba(90,167,240,0.03)", stroke: subs[i].c, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + 20, 246, subs[i].n, { "font-size": 15, "font-weight": 700, fill: subs[i].c, opacity: 0 }));
        a.push(TX(g, x + 20, 274, subs[i].s, { "font-size": 13, fill: C.ink, opacity: 0 }));
        a.push(TX(g, x + 20, 298, subs[i].u, { "font-size": 13, fill: C.sub, opacity: 0 }));
      }
      a.push(TX(g, 480, 356, "subsets are disjoint in speakers; collection sites grow 1 -> 3 -> 5 across the splits", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 382, "metadata (labels, speaker IDs, configurations) released for train/dev only; eval labels stay hidden", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "speakers (total)" },
        { x: 480, c: C.orange, label: "replay sessions / configs" },
        { x: 760, c: C.teal, label: "eval replay utterances" }
      ]);
      cnt.set(["42", "177 / 123", "12008"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 3 — protocol + EER metric ============ */
  step("Step 3 — The protocol: each utterance gets a score; genuine if above threshold theta. P_fa falls and P_miss rises with theta (Eq. 1), and their crossing is the EER (Eq. 2), found with the convex-hull method on scores pooled across ALL segments - consistency across conditions beats per-condition specialists. A CQCC + GMM baseline lets anyone compete: B01 24.77%, B02 30.60%.",
    "Eval trials: 1106 genuine, 18624 zero-effort spoof, 10878 replay spoof (Table 2).",
    function (g) {
      var i, a = [];
      /* left: error curves */
      a.push(S("rect", { x: 55, y: 118, width: 430, height: 250, rx: 10, fill: "rgba(90,167,240,0.03)", stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 80, 146, "Pfa and Pmiss vs threshold (Eqs. 1-2)", { "font-size": 14.5, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(S("line", { x1: 95, y1: 330, x2: 440, y2: 330, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(S("line", { x1: 95, y1: 160, x2: 95, y2: 330, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(S("polyline", { points: "95,170 175,192 255,228 335,270 425,312", fill: "none", stroke: C.blue, "stroke-width": 2.5, opacity: 0 }, g));
      a.push(S("polyline", { points: "95,312 175,290 255,252 335,210 425,170", fill: "none", stroke: C.red, "stroke-width": 2.5, opacity: 0 }, g));
      a.push(TX(g, 108, 168, "Pfa: replay accepted", { "font-size": 12.5, fill: C.blue, opacity: 0 }));
      a.push(TX(g, 108, 326, "Pmiss: genuine rejected", { "font-size": 12.5, fill: C.red, opacity: 0 }));
      a.push(S("circle", { cx: 255, cy: 240, r: 5, fill: C.teal, opacity: 0 }, g));
      a.push(S("line", { x1: 255, y1: 246, x2: 255, y2: 330, stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "5 4", opacity: 0 }, g));
      a.push(TX(g, 262, 352, "theta-EER  (EER)", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 330, 160, "error rate", { "font-size": 12, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 400, 348, "threshold", { "font-size": 12, fill: C.dim, opacity: 0 }));
      /* right: trials card */
      a.push(S("rect", { x: 510, y: 118, width: 395, height: 116, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 535, 146, "EVALUATION TRIALS (TABLE 2)", { "font-size": 13, "font-weight": 700, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 535, 174, "1106 genuine  ·  18624 zero-effort spoof", { "font-size": 14, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 535, 198, "10878 replay spoof trials", { "font-size": 14, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 535, 222, "systems submit scores; organisers compute EER", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      /* right: baseline card */
      a.push(S("rect", { x: 510, y: 250, width: 395, height: 116, rx: 10, fill: "rgba(245,166,35,0.04)", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 535, 278, "SHARED BASELINE - CQCC + GMM", { "font-size": 13, "font-weight": 700, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 535, 306, "B01 (train + dev data):  24.77% EER", { "font-size": 14, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 535, 330, "B02 (train data only):  30.60% EER", { "font-size": 14, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 535, 354, "releasing it let any team enter the challenge", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 480, 396, "scores are pooled across all segments, not averaged per condition", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "eval replay trials" },
        { x: 480, c: C.orange, label: "baseline B01 EER (%)" },
        { x: 760, c: C.blue, label: "primary submissions" }
      ]);
      cnt.set(["10878", "24.77", "49"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 4 — the leaderboard ============ */
  step("Step 4 — The leaderboard (Table 4): the best submission S01 reaches 6.73% EER and the late D01 is close at 7.00%, but the average submission sits at 26.01% - and only 20 of 49 teams beat the 24.77% baseline B01. The worst, S48, is at 45.55%.",
    "S01 6.73 · D01 7.00 · S02 12.34 · B01 24.77 · Avg 26.01 · B02 30.60 · S48 45.55 (EER %).",
    function (g) {
      var i, a = [];
      a.push(TX(g, 55, 132, "pooled replay EER (%) - selected systems (Table 4)", { "font-size": 14, "font-weight": 700, fill: C.sub, opacity: 0 }));
      var rows = [
        { l: "S01 (best)", v: 6.73, c: C.teal },
        { l: "D01 (late)", v: 7.00, d: "7.00", c: C.teal },
        { l: "S02", v: 12.34, c: C.blue },
        { l: "B01 (baseline)", v: 24.77, c: C.orange },
        { l: "average", v: 26.01, c: C.grey },
        { l: "B02 (baseline)", v: 30.60, d: "30.60", c: C.grey },
        { l: "S48 (worst)", v: 45.55, c: C.red }
      ];
      for (i = 0; i < rows.length; i++) {
        var y = 150 + i * 34;
        a.push(TX(g, 55, y + 15, rows[i].l, { "font-size": 13, fill: C.sub, opacity: 0 }));
        a.push(S("rect", { x: 215, y: y, width: rows[i].v / 50 * 560, height: 20, rx: 3, fill: rows[i].c, opacity: 0 }, g));
        a.push(TX(g, 215 + rows[i].v / 50 * 560 + 10, y + 15, rows[i].d || String(rows[i].v), { "font-size": 13.5, "font-weight": 700, fill: C.ink, opacity: 0 }));
      }
      a.push(TX(g, 480, 398, "20 of the 49 submissions improved on baseline B01", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "best EER (S01)" },
        { x: 480, c: C.orange, label: "average EER" },
        { x: 760, c: C.red, label: "submissions beating B01" }
      ]);
      cnt.set(["6.73", "26.01", "20 / 49"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 5 — the six conditions ============ */
  step("Step 5 — The conditions: submission scores were fused, averaged per replay session and clustered (k-means) into six conditions C1-C6 (Table 5). Difficulty tracks device quality, not noise - C4 is the noisiest (SNR mean 33.61 dB) yet C6, the high-quality cluster (CSD mean 0.26 vs 0.79 in C1), is hardest for every top system.",
    "C1 = noisy/distorted (easy) ... C6 = high-quality replay (hardest, only 365 trials).",
    function (g) {
      var i, a = [];
      a.push(TX(g, 55, 132, "six evaluation conditions (Table 5) - clustered post-hoc from submission scores", { "font-size": 14, "font-weight": 700, fill: C.sub, opacity: 0 }));
      var conds = [
        { n: "C1", snr: "SNR μ 46.78 dB", csd: "CSD μ 0.79", tr: "1438 trials", q: "play L · rec L/M", d: "EASY", c: C.teal },
        { n: "C2", snr: "SNR μ 38.52 dB", csd: "CSD μ 0.52", tr: "1168 trials", q: "play L · rec L/M", d: "easy", c: C.blue },
        { n: "C3", snr: "SNR μ 34.90 dB", csd: "CSD μ 0.77", tr: "2363 trials", q: "play L/M · rec L/M", d: "medium", c: C.blue },
        { n: "C4", snr: "SNR μ 33.61 dB", csd: "CSD μ 0.51", tr: "3211 trials", q: "play L/M · rec M/H", d: "hard", c: C.orange },
        { n: "C5", snr: "SNR μ 33.91 dB", csd: "CSD μ 0.45", tr: "3463 trials", q: "play M/H · rec M/H", d: "hard", c: C.orange },
        { n: "C6", snr: "SNR μ 39.97 dB", csd: "CSD μ 0.26", tr: "365 trials", q: "play H · rec H", d: "HARDEST", c: C.red }
      ];
      for (i = 0; i < 6; i++) {
        var x = 55 + i * 143, cd = conds[i];
        a.push(S("rect", { x: x, y: 148, width: 131, height: 170, rx: 8, fill: "rgba(90,167,240,0.03)", stroke: cd.c, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + 65, 178, cd.n, { "font-size": 17, "font-weight": 800, fill: cd.c, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, x + 12, 202, cd.snr, { "font-size": 12, fill: C.ink, opacity: 0 }));
        a.push(TX(g, x + 12, 224, cd.csd, { "font-size": 12, fill: C.ink, opacity: 0 }));
        a.push(TX(g, x + 12, 246, cd.tr, { "font-size": 12, fill: C.sub, opacity: 0 }));
        a.push(TX(g, x + 12, 268, cd.q, { "font-size": 11, fill: C.dim, opacity: 0 }));
        a.push(TX(g, x + 65, 300, cd.d, { "font-size": 13, "font-weight": 800, fill: cd.c, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 480, 352, "no consistent SNR-difficulty correlation: C4 is noisiest, but C6 (low CSD, best devices) is hardest", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 378, "low CSD = replay close to its source = few detectable channel traces", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.purple, label: "CSD mean C1 -> C6" },
        { x: 480, c: C.red, label: "C6 replay trials" },
        { x: 760, c: C.orange, label: "conditions where S01 is best" }
      ]);
      cnt.set(["0.79 -> 0.26", "365", "1 / 6"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 6 — headline ============ */
  step("Step 6 — Headline: replay attacks inflate ASV error roughly 18x (1.76% -> 31.46%); the best of 49 countermeasures reaches 6.73% EER while the average is 26.01% and only 20 beat the baseline. High-quality replays (C6) stay hardest for every top system - the authors conclude replay detection is harder than TTS/voice-conversion spoofing and that generalisation remains an open problem.",
    "Best 6.73% vs 24.77% baseline vs 31.46% unprotected ASV - detection is far from solved.",
    function (g) {
      var a = [];
      function card(x, title, color, lines) {
        a.push(S("rect", { x: x, y: 124, width: 270, height: 168, rx: 10, fill: "rgba(90,167,240,0.03)", stroke: color, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + 20, 154, title, { "font-size": 13, "font-weight": 700, fill: color, opacity: 0 }));
        for (var i = 0; i < lines.length; i++) {
          a.push(TX(g, x + 20, 186 + i * 26, lines[i], { "font-size": 14.5, fill: C.ink, opacity: 0 }));
        }
      }
      card(55, "THE THREAT", C.red, ["Replay attacks inflate", "ASV error ~18x:", "1.76% -> 31.46% EER"]);
      card(345, "THE LEADERBOARD", C.teal, ["Best S01: 6.73% EER", "Average: 26.01%", "Only 20 / 49 beat B01"]);
      card(635, "THE HARD CASE", C.orange, ["C6 high-quality replay", "is worst for every", "top-10 system (Fig. 2)"]);
      a.push(S("rect", { x: 55, y: 308, width: 850, height: 88, rx: 10, fill: "rgba(192,132,252,0.05)", stroke: C.purple, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 80, 340, "Conclusion: replay detection appears harder than the TTS / voice-conversion spoofing of ASVspoof 2015,", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 80, 366, "and countermeasure generalisation across conditions remains an open problem.", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 80, 388, "The corpus, protocol and baseline became the reference for the whole anti-spoofing line of work.", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "replay EER vs 1.76 zero-effort" },
        { x: 480, c: C.teal, label: "best EER of 49 submissions" },
        { x: 760, c: C.orange, label: "beat baseline B01" }
      ]);
      cnt.set(["31.46%", "6.73%", "20 / 49"]);
      var fade = makeFader(a);
      return { update: fade };
    });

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
    TX(svg, 40, 54, "ASVspoof 2017: the limits of replay detection", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Kinnunen, Sahidullah, Delgado et al. (UEF / EURECOM / NII / Edinburgh / I2R) · Interspeech 2017", { "font-size": 17, fill: C.sub });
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