/* pyannote21-interspeech2023 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/patchout-interspeech2022.js.
 * Usage: <script src="assets/anim/pyannote21-interspeech2023.js"></script>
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
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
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

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 — the problem: diarization is hard to compare ============ */
  step("Step 1 — The problem (Section 3 of the paper): diarization papers report on limited or paywalled sets (CALLHOME, DIHARD, REPERE), synthetic or private audio, and two papers on the same dataset often use different protocols - test subsets, gold versions, forgiveness collars, oracle VADs. End-to-end neural diarization needs heavy training; classical clustering pipelines need many hyper-parameters and oracle inputs. Bredin's answer: one pretrained pipeline, three hyper-parameters, open RTTMs for everyone.",
    "Paywalled sets · mismatched protocols · oracle inputs - the fix: open pipeline + shared RTTMs.",
    function (g) {
      var a = [];
      function card(x, head, color, lines) {
        a.push(S("rect", { x: x, y: 124, width: 264, height: 176, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: color, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + 18, 152, head, { "font-size": 14, "font-weight": 800, fill: color, opacity: 0 }));
        for (var i = 0; i < lines.length; i++) {
          a.push(TX(g, x + 18, 182 + i * 26, lines[i], { "font-size": 13.5, fill: C.sub, opacity: 0 }));
        }
      }
      card(55, "THE BENCHMARK RANT", C.red, [
        "results behind paywalls or private",
        "different test sets, collars,",
        "gold versions, oracle VADs",
        "nobody can re-score the same way"
      ]);
      card(348, "THE SYSTEMS", C.orange, [
        "end-to-end: heavy training,",
        "30s windows, no overlap",
        "classical: many hyper-params,",
        "oracle speaker counts"
      ]);
      card(641, "THE GOAL", C.teal, [
        "pip install + 4 lines of code",
        "pretrained, fully automatic,",
        "3 hyper-params, one GPU,",
        "share the RTTMs with everyone"
      ]);
      a.push(TX(g, 55, 342, "pyannote.audio 2.1: segmentation on short overlapping windows, overlap-aware", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 55, 366, "speaker embeddings, one-threshold clustering - plus a recipe to adapt it.", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "benchmarks in the paper" },
        { x: 480, c: C.orange, label: "hyper-parameters total" },
        { x: 760, c: C.teal, label: "oracle inputs needed" }
      ]);
      cnt.set(["11", "3", "0"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 2 — the 4-stage pipeline ============ */
  step("Step 2 — The pipeline (Section 2, Figures 1-6): a 5 s sliding window with a 500 ms step feeds a segmentation model that scores up to Kmax = 3 speaker slots every 16 ms; threshold θ binarizes each window; one overlap-aware ECAPA-TDNN embedding is extracted per active speaker; UPGMC clustering (stopping at distance δ) links local speakers to global ones; final aggregation estimates the per-frame speaker count and fills gaps shorter than Δ - RTTM out.",
    "Segment → embed → cluster → aggregate. 40x real time on one GPU.",
    function (g) {
      var a = [], arrow = arrowFn(a);
      function box(x, y, w, title, sub, color) {
        a.push(S("rect", { x: x, y: y, width: w, height: 62, rx: 8, fill: "rgba(90,167,240,0.05)", stroke: color, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + w / 2, y + 25, title, { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, x + w / 2, y + 47, sub, { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      /* row 1, left to right */
      box(55, 120, 190, "Audio", "5s windows · 500ms step", C.grey);
      arrow(245, 151, 280, 151, C.blue, g);
      box(285, 120, 200, "Segmentation model", "Kmax = 3 slots · p every 16ms", C.blue);
      arrow(485, 151, 520, 151, C.blue, g);
      box(525, 120, 170, "Binarize with θ", "keep Kw ∈ {0..3} speakers", C.purple);
      arrow(695, 151, 730, 151, C.purple, g);
      box(735, 120, 170, "Speaker embeddings", "one per active speaker", C.orange);
      /* wrap down on the right */
      arrow(820, 186, 820, 232, C.teal, g);
      /* row 2, right to left */
      box(710, 236, 200, "UPGMC clustering", "stop when distance > δ", C.teal);
      arrow(710, 267, 566, 267, C.teal, g);
      box(330, 236, 236, "Final aggregation", "per-frame Kf · fill gaps < Δ", C.teal);
      arrow(330, 267, 291, 267, C.teal, g);
      box(55, 236, 236, "RTTM output", "who spoke when · open format", C.blue);
      a.push(TX(g, 55, 352, "Embeddings are overlap-aware: speaker k's vector uses only audio where k speaks alone (up to 5 s).", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 55, 376, "Runs 40x faster than real time on one V100 SXM2 GPU + one Cascade Lake 6248 CPU.", { "font-size": 14.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 55, 404, "Based on Sections 2.1-2.4 of the paper.", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 3 — segmentation + binarization (Figures 2-3) ============ */
  step("Step 3 — Stage 1 in detail (Figures 2-3): every 500 ms, a 5 s window is scored for up to 3 permutation-invariant speaker slots, with an activity probability every 16 ms. Slots are not consistent across windows - the same person can swap indices. Binarizing with θ keeps, per window, only the speakers above the threshold: Kw ∈ {0, 1, 2, 3}. θ is the single most important hyper-parameter of the whole pipeline.",
    "θ turns fuzzy probabilities into per-window active-speaker sets.",
    function (g) {
      var a = [];
      var X0 = 80, X1 = 880, YB = 236, YT = 136; /* curve band */
      /* axes */
      a.push(S("line", { x1: X0, y1: YB, x2: X1, y2: YB, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(S("line", { x1: X0, y1: YT, x2: X0, y2: YB, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, X0 - 8, YT + 12, "1", { "font-size": 12, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      a.push(TX(g, X0 - 8, YB + 4, "0", { "font-size": 12, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      a.push(TX(g, X1, YB + 24, "time (30 s sample)", { "font-size": 12.5, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      function fx(t) { return X0 + (X1 - X0) * t / 30; }
      function fy(p) { return YB - (YB - YT) * p; }
      /* theta line */
      a.push(S("line", { x1: X0, y1: fy(0.5), x2: X1, y2: fy(0.5), stroke: C.red, "stroke-width": 1.2, "stroke-dasharray": "6 5", opacity: 0 }, g));
      a.push(TX(g, X1, fy(0.5) - 8, "θ", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "end", opacity: 0 }));
      /* one highlighted 5s window */
      a.push(S("rect", { x: fx(15), y: YT, width: fx(20) - fx(15), height: YB - YT, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1, opacity: 0 }, g));
      a.push(TX(g, fx(17.5), 256, "5 s window", { "font-size": 12.5, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      /* speaker curves: orange active 0-14 + 24-30, blue 10-30, green never above θ */
      function curve(pts, color) {
        var d = "";
        for (var i = 0; i < pts.length; i++) d += (i ? " L " : "M ") + fx(pts[i][0]) + " " + fy(pts[i][1]);
        a.push(S("path", { d: d, fill: "none", stroke: color, "stroke-width": 2.2, opacity: 0 }, g));
      }
      curve([[0, 0.9], [3, 0.9], [4, 0.2], [6, 0.1], [10, 0.15], [14, 0.85], [15, 0.1], [20, 0.05], [24, 0.9], [27, 0.9], [28, 0.3], [30, 0.15]], C.orange);
      curve([[0, 0.05], [9, 0.1], [10, 0.8], [14, 0.8], [16, 0.2], [18, 0.9], [22, 0.9], [23, 0.3], [26, 0.9], [30, 0.9]], C.blue);
      curve([[0, 0.1], [5, 0.35], [8, 0.3], [12, 0.4], [17, 0.35], [21, 0.3], [25, 0.38], [30, 0.3]], C.teal);
      a.push(TX(g, 80, 122, "Stage 1: activity probability per 16 ms frame, per speaker slot", { "font-size": 14, "font-weight": 800, fill: C.ink, opacity: 0 }));
      /* binarized band */
      var BY = 306;
      a.push(TX(g, 80, 272, "Stage 1b: binarized - keep speakers whose max probability in w crosses θ", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      function band(pts, color, dy) {
        var d = "";
        for (var i = 0; i < pts.length; i++) d += (i ? " L " : "M ") + fx(pts[i][0]) + " " + (BY + dy - 26 * pts[i][1]);
        a.push(S("path", { d: d, fill: "none", stroke: color, "stroke-width": 2.2, opacity: 0 }, g));
      }
      a.push(S("line", { x1: X0, y1: BY, x2: X1, y2: BY, stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
      band([[0, 1], [14.2, 1], [14.2, 0], [23.8, 0], [23.8, 1], [30, 1]], C.orange, 0);
      band([[0, 0], [9.6, 0], [9.6, 1], [15.5, 1], [15.5, 0], [17.5, 0], [17.5, 1], [30, 1]], C.blue, 0);
      a.push(TX(g, 80, 326, "green speaker never crosses θ → no embedding at all", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "window length" },
        { x: 480, c: C.purple, label: "step" },
        { x: 760, c: C.orange, label: "max speaker slots" }
      ]);
      cnt.set(["5 s", "500 ms", "Kmax = 3"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 4 — overlap-aware embeddings (Figure 4) ============ */
  step("Step 4 — Stage 2 (Figure 4): instead of one embedding per 1-2 s periodic window (which mixes speakers and non-speech), each active speaker gets one embedding built from the concatenation of the samples where that speaker is active and everyone else is silent - up to 5 s of solo audio. In the example, the blue speaker talks alone only at the very end; the green speaker never crosses θ and gets no embedding at all. ECAPA-TDNN from SpeechBrain is used: it beat xvector (14.9), TitaNet (12.0) and RawNet3 (10.8) with 10.7 DER on VoxConverse.",
    "One embedding per speaker, from that speaker's solo audio only.",
    function (g) {
      var a = [];
      var X0 = 80, X1 = 880;
      function band(y0, h) {
        a.push(S("rect", { x: X0, y: y0, width: X1 - X0, height: h, rx: 6, fill: "rgba(255,255,255,0.015)", stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
      }
      function fx(t) { return X0 + (X1 - X0) * t / 30; }
      /* top: raw audio (grey blob rows) */
      band(120, 66);
      a.push(TX(g, X0 - 10, 158, "audio", { "font-size": 12.5, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      for (var i = 0; i < 90; i++) {
        var t = i / 89, x = fx(t);
        var hgt = 6 + 20 * Math.abs(Math.sin(t * 37) * Math.sin(t * 13 + 1));
        a.push(S("line", { x1: x, y1: 153 - hgt / 2, x2: x, y2: 153 + hgt / 2, stroke: C.grey, "stroke-width": 2, opacity: 0 }, g));
      }
      /* middle: activity steps (like Figure 4 middle row) */
      band(200, 66);
      a.push(TX(g, X0 - 10, 238, "active", { "font-size": 12.5, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      a.push(S("path", { d: "M " + fx(0) + " 258 L " + fx(14) + " 258 L " + fx(14) + " 226 L " + fx(24) + " 226 L " + fx(24) + " 258 L " + fx(30) + " 258", fill: "none", stroke: C.orange, "stroke-width": 2.2, opacity: 0 }, g));
      a.push(S("path", { d: "M " + fx(0) + " 258 L " + fx(16) + " 258 L " + fx(16) + " 226 L " + fx(28) + " 226 L " + fx(28) + " 258 L " + fx(30) + " 258", fill: "none", stroke: C.blue, "stroke-width": 2.2, opacity: 0 }, g));
      /* gray overlap overlay 14-16 */
      a.push(S("rect", { x: fx(14), y: 200, width: fx(16) - fx(14), height: 66, fill: "rgba(154,168,182,0.15)", stroke: C.sub, "stroke-width": 0.8, opacity: 0 }, g));
      a.push(TX(g, fx(15), 194, "overlap", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      /* bottom: per-speaker embedding audio */
      band(280, 66);
      a.push(TX(g, X0 - 10, 318, "embed", { "font-size": 12.5, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      /* orange embedding = orange-active & blue-inactive: 0-14 and 24-30 */
      a.push(S("rect", { x: fx(0), y: 300, width: fx(14) - fx(0), height: 26, rx: 4, fill: "rgba(245,166,35,0.55)", opacity: 0 }, g));
      a.push(S("rect", { x: fx(24), y: 300, width: fx(30) - fx(24), height: 26, rx: 4, fill: "rgba(245,166,35,0.55)", opacity: 0 }, g));
      /* blue embedding = blue-active & orange-inactive: 16-28 */
      a.push(S("rect", { x: fx(16), y: 334, width: fx(28) - fx(16), height: 8, rx: 3, fill: "rgba(90,167,240,0.7)", opacity: 0 }, g));
      a.push(TX(g, fx(7), 296, "embedding #1 ← 14 s of orange-only audio", { "font-size": 12, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, fx(22), 358, "embedding #2 ← 12 s of blue-only audio", { "font-size": 12, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 80, 384, "Overlap samples (gray) belong to nobody - excluded from both embeddings. Green speaker: never above θ, no embedding.", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "max embedding length", fs: 32 },
        { x: 480, c: C.blue, label: "one per active speaker", fs: 32 },
        { x: 760, c: C.teal, label: "embedding network", fs: 32 }
      ]);
      cnt.set(["5 s solo", "Kw ≤ 3", "ECAPA-TDNN"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 5 — Table 1: the recipe pays off ============ */
  step("Step 5 — Table 1, the payoff. Average DER over the 11 benchmarks falls from 25.2 (default pipeline, no tuning) to 23.9 with hyper-parameters optimized on a small dev set - a 7% relative gain in domain - and to 21.6 after fine-tuning the segmentation model. Out-of-domain averages drop from 32.9 to 27.4, a 17% relative decrease. Tuning order matters: θ first, then Δ, then δ; after fine-tuning, the optimal Δ is 0.",
    "Average DER: 25.2 → 23.9 → 21.6. Fine-tuning helps most out of domain.",
    function (g) {
      var a = [];
      var rows = [
        ["default · in-domain", 15.9, C.grey],
        ["default · out-of-domain", 32.9, C.grey],
        ["optimized · in-domain", 14.8, C.orange],
        ["optimized · out-of-domain", 31.5, C.orange],
        ["fine-tuned · in-domain", 14.8, C.teal],
        ["fine-tuned · out-of-domain", 27.4, C.teal]
      ];
      var x0 = 285, maxW = 375, lo = 10, hi = 35;
      for (var i = 0; i < rows.length; i++) {
        var name = rows[i][0], m = rows[i][1], col = rows[i][2];
        var y = 126 + i * 44;
        a.push(TX(g, 55, y + 16, name, { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 }));
        var w = maxW * (m - lo) / (hi - lo);
        a.push(S("rect", { x: x0, y: y, width: w, height: 22, rx: 5, fill: col, opacity: 0 }, g));
        a.push(TX(g, x0 + w + 10, y + 16, m.toFixed(1), { "font-size": 13, "font-weight": 700, fill: C.sub, opacity: 0 }));
      }
      a.push(TX(g, 55, 398, "DER % on 11 benchmarks, no forgiveness collar (Table 1). Out of domain: −17% relative from fine-tuning.", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.grey, label: "DER, default pipeline" },
        { x: 480, c: C.orange, label: "DER, tuned θ/Δ/δ" },
        { x: 760, c: C.teal, label: "DER, fine-tuned model" }
      ]);
      cnt.set(["25.2", "23.9", "21.6"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 6 — headline result ============ */
  step("Step 6 — The headline: a fully automatic pretrained pipeline - no oracle VAD, no oracle speaker count, no tuning - is state of the art on seven benchmarks, and the recipe brings overall DER to 21.6 at 40x real time on one GPU. The same recipe won 1st place at Ego4D 2022 and Albayzin 2022, and 6th at VoxSRC 2022. Precomputed RTTMs for all 11 benchmarks are public, so every comparison in the paper can be re-run by anyone.",
    "pip install pyannote-audio · RTTMs out of the box · 1st at Ego4D and Albayzin 2022.",
    function (g) {
      var a = [];
      a.push(TX(g, 55, 148, "Out of the box (default pipeline):", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 55, 180, "state of the art on 7 benchmarks - AISHELL-4, AMI headset mix, AMI array1 ch1,", { "font-size": 14.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 55, 204, "REPERE phase 2, Albayzin/RTVE 2022, Ego4D, This American Life - as of Feb 2023.", { "font-size": 14.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 55, 244, "With the recipe:", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 55, 276, "overall DER 25.2 → 21.6; out of domain −17% relative; optimal Δ → 0 after", { "font-size": 14.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 55, 300, "fine-tuning. ECAPA-TDNN embeddings: 10.7 DER on VoxConverse v0.3.", { "font-size": 14.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 55, 324, "1st Ego4D 2022 · 1st Albayzin 2022 · 6th VoxSRC 2022 · open RTTMs for all 11 sets.", { "font-size": 14.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 55, 372, "40x faster than real time on one V100 SXM2 + one Cascade Lake 6248 CPU.", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 160, c: C.teal, label: "DER, fine-tuned average" },
        { x: 400, c: C.blue, label: "real-time factor" },
        { x: 640, c: C.orange, label: "Ego4D 2022 / Albayzin 2022" },
        { x: 860, c: C.purple, label: "public benchmark sets" }
      ]);
      cnt.set(["21.6", "40x", "1st · 1st", "11"]);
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
    TX(svg, 40, 54, "pyannote.audio 2.1: the diarization pipeline", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hervé Bredin (IRIT, Université de Toulouse, CNRS) · Interspeech 2023", { "font-size": 17, fill: C.sub });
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