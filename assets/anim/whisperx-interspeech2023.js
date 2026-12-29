/* WhisperX: Time-Accurate Speech Transcription of Long-Form Audio
 * (Interspeech 2023, arXiv 2303.00747) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/whisperx-interspeech2023.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- local helpers ---------- */
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var t = TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 });
    return [r, t];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }

  /* ============ scene 1 — long audio breaks buffered Whisper ============ */
  step("Whisper hears 30-second windows. Buffered decoding runs window by window, its shift follows its own drifting timestamps, silence breeds hallucination, and word-level times simply do not exist.",
    "Section 2: buffered/sliding windows and timestamp drift.",
    function (g) {
      TX(g, 60, 116, "Why not just feed Whisper the whole meeting?", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var bar = S("rect", { x: 60, y: 150, width: 840, height: 24, rx: 4, fill: "#131a22", stroke: C.line, opacity: 0 }, g);
      var sp = [], spx = [60, 150, 330, 560, 700], spw = [90, 120, 200, 80, 180], i;
      for (i = 0; i < spx.length; i++) {
        sp.push(S("rect", { x: spx[i], y: 150, width: spw[i], height: 24, rx: 4, fill: C.teal, opacity: 0 }, g));
      }
      var wlab = TX(g, 60, 192, "", { "font-size": 12, fill: C.dim, opacity: 0 });
      var wins = [], wls = [], wx = [60, 240, 430], j;
      for (j = 0; j < 3; j++) {
        wins.push(S("rect", { x: wx[j], y: 144, width: 210, height: 36, rx: 6, fill: "none", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g));
        wls.push(TX(g, wx[j] + 105, 140, "W" + (j + 1) + " (30 s)", { "font-size": 11, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      }
      var drift = TX(g, 690, 140, "shift = Whisper's own timestamp…", { "font-size": 12, fill: C.red, opacity: 0 });
      var b1 = box(g, 60, 250, 270, 64, "sequential: one window at a time", C.red, 13);
      var b2 = box(g, 350, 250, 270, 64, "timestamps drift — errors accumulate", C.red, 12.5);
      var b3 = box(g, 640, 250, 280, 64, "no word-level times at all", C.red, 13);
      var note = TX(g, 60, 398, "Buffered decoding hallucinates in silence; sliding windows cut words in half or overlap them.", { "font-size": 13, fill: C.sub, opacity: 0 });
      wlab.textContent = "windows slide over the audio, each conditioned on the previous one";
      return {
        update: function (t) {
          show(bar, ease(clamp(t / 0.1, 0, 1)));
          var e1 = ease(clamp((t - 0.08) / 0.14, 0, 1));
          show(sp, e1 * 0.55);
          show(wlab, e1);
          var e2 = ease(clamp((t - 0.24) / 0.12, 0, 1));
          show(wins, e2); show(wls, e2);
          var e3 = ease(clamp((t - 0.36) / 0.12, 0, 1));
          show(drift, e3);
          show(b1, ease(clamp((t - 0.48) / 0.12, 0, 1)));
          show(b2, ease(clamp((t - 0.60) / 0.12, 0, 1)));
          show(b3, ease(clamp((t - 0.72) / 0.12, 0, 1)));
          show(note, ease(clamp((t - 0.84) / 0.14, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — VAD scores every frame ============ */
  step("Stage 1 - VAD: a per-frame speech score curve (pyannote; defaults in Table 1) is binarised with onset 0.767 / offset 0.377 thresholds and minimum on/off durations into speech segments.",
    "Section 2.1 + Table 1: VAD defaults.",
    function (g) {
      TX(g, 60, 132, "Stage 1 — voice activity detection: score, then binarise", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var ax = S("line", { x1: 60, y1: 220, x2: 900, y2: 220, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      var pts = [], i;
      for (i = 0; i <= 84; i++) {
        var x = 60 + i * 10;
        var inS = (x >= 120 && x <= 300) || (x >= 360 && x <= 560) || (x >= 620 && x <= 760);
        var y = inS ? 168 - ((i * 37) % 12) : 204 + ((i * 53) % 10);
        pts.push(x + " " + y);
      }
      var curve = S("path", { d: "M" + pts.join(" L"), stroke: C.teal, "stroke-width": 1.6, fill: "none", opacity: 0 }, g);
      var th = S("line", { x1: 60, y1: 186, x2: 900, y2: 186, stroke: C.orange, "stroke-width": 1, "stroke-dasharray": "4 4", opacity: 0 }, g);
      var thl = TX(g, 900, 180, "onset 0.767 / offset 0.377", { "font-size": 11.5, fill: C.orange, "text-anchor": "end", opacity: 0 });
      TX(g, 60, 240, "scores y(t) in [0,1] per frame", { "font-size": 12, fill: C.dim, opacity: 0 });
      var segs = [], segl = [], sgx = [120, 360, 620], sgw = [180, 200, 140], sgl = ["s1", "s2", "s3"];
      for (i = 0; i < 3; i++) {
        segs.push(S("rect", { x: sgx[i], y: 268, width: sgw[i], height: 30, rx: 5, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
        segl.push(TX(g, sgx[i] + sgw[i] / 2, 288, sgl[i], { "font-size": 12.5, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      }
      var sil = TX(g, 800, 288, "silence skipped", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      var ar = arrow(g, 500, 232, 500, 262, C.blue);
      var note = TX(g, 60, 398, "Binarize = smoothing (onset/offset) + decision (min on 0.136 s / off 0.067 s) → segments s.", { "font-size": 13, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          show(ax, ease(clamp(t / 0.1, 0, 1)));
          show(curve, ease(clamp((t - 0.08) / 0.2, 0, 1)));
          var e2 = ease(clamp((t - 0.30) / 0.12, 0, 1));
          show(th, e2); show(thl, e2);
          show(ar, ease(clamp((t - 0.46) / 0.12, 0, 1)));
          show(segs, ease(clamp((t - 0.58) / 0.14, 0, 1))); show(segl, ease(clamp((t - 0.58) / 0.14, 0, 1)));
          show(sil, ease(clamp((t - 0.66) / 0.1, 0, 1)) * 0.9);
          show(note, ease(clamp((t - 0.80) / 0.16, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — cut & merge to ~30 s chunks ============ */
  step("Stage 2 - Cut & Merge: segments over the 30 s cap are split at the quietest frame inside the [half, full] window; short neighbours are merged while the combined span stays under tau = 30 s.",
    "Section 2.2 + Listing 1: min-cut and merge.",
    function (g) {
      TX(g, 60, 132, "Stage 2 — min-cut the long ones, merge the short ones", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var full = box(g, 60, 152, 840, 34, "one 54 s speech segment — over the 30 s cap", C.red, 13);
      var bar2 = S("rect", { x: 60, y: 208, width: 840, height: 30, rx: 5, fill: "#131a22", stroke: C.line, opacity: 0 }, g);
      var win = S("rect", { x: 480, y: 208, width: 420, height: 30, rx: 5, fill: C.blue, opacity: 0 }, g);
      var winl = TX(g, 470, 228, "search window [pdx, qdx] = [half, full] of 30 s", { "font-size": 12, fill: C.blue, "text-anchor": "end", opacity: 0 });
      var mk = S("path", { d: "M497 244 L489 258 L505 258 Z", fill: C.orange, opacity: 0 }, g);
      var mkl = TX(g, 497, 276, "quietest frame = min VAD score", { "font-size": 12, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var cA = box(g, 60, 296, 436, 32, "28 s", C.teal, 12.5);
      var cB = box(g, 500, 296, 400, 32, "26 s", C.teal, 12.5);
      var m1 = box(g, 560, 352, 60, 28, "9 s", C.blue, 12);
      var m2 = box(g, 624, 352, 90, 28, "14 s", C.blue, 12);
      var mm = box(g, 750, 352, 150, 28, "23 s < tau", C.teal, 12);
      var mar = arrow(g, 718, 366, 746, 366, C.teal);
      var note = TX(g, 60, 404, "Cuts land between half and full 30 s — never tiny, always in silence; merging restores context.", { "font-size": 13, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          show(full, ease(clamp(t / 0.12, 0, 1)));
          var e2 = ease(clamp((t - 0.18) / 0.14, 0, 1));
          show(bar2, e2); show(win, e2 * 0.28); show(winl, e2);
          var e3 = ease(clamp((t - 0.36) / 0.12, 0, 1));
          show(mk, e3); show(mkl, e3);
          var e4 = ease(clamp((t - 0.52) / 0.14, 0, 1));
          show(cA, e4); show(cB, ease(clamp((t - 0.60) / 0.14, 0, 1)));
          var e5 = ease(clamp((t - 0.72) / 0.12, 0, 1));
          show(m1, e5); show(m2, e5); show(mar, e5);
          show(mm, ease(clamp((t - 0.82) / 0.1, 0, 1)));
          show(note, ease(clamp((t - 0.90) / 0.1, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — batched Whisper ============ */
  step("Stage 3 - batched transcription: all ~30 s chunks go through Whisper at once (batch 32), with no conditioning on previous text — independent batches, 11.8x Whisper's speed on one A40.",
    "Section 2.3 + Table 2: batched inference.",
    function (g) {
      TX(g, 60, 132, "Stage 3 — transcribe every chunk in one batch", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var cs = [], cy = [160, 220, 280], cl = ["s1 — 28 s", "s2 — 26 s", "s3 — 12 s"], i;
      for (i = 0; i < 3; i++) cs.push(box(g, 70, cy[i], 200, 44, cl[i], C.blue, 13));
      var wbox = box(g, 380, 176, 190, 130, "", C.teal, 13);
      var wl1 = TX(g, 475, 226, "Whisper large-v2", { "font-size": 13.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var wl2 = TX(g, 475, 250, "batch 32, no prior text", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ar = [], j;
      for (j = 0; j < 3; j++) ar.push(arrow(g, 274, cy[j] + 22, 376, 216 + (j - 1) * 34, C.blue));
      var ts = [], tl = ["transcript 1", "transcript 2", "transcript 3"];
      for (j = 0; j < 3; j++) ts.push(box(g, 680, cy[j], 200, 44, tl[j], C.teal, 13));
      var ar2 = [];
      for (j = 0; j < 3; j++) ar2.push(arrow(g, 574, 216 + (j - 1) * 34, 676, cy[j] + 22, C.teal));
      var sb1 = S("rect", { x: 70, y: 352, width: 60, height: 20, rx: 4, fill: C.red, opacity: 0 }, g);
      var sb2 = S("rect", { x: 70, y: 380, width: 708, height: 20, rx: 4, fill: C.teal, opacity: 0 }, g);
      var sl1 = TX(g, 138, 367, "1.0×  sequential (buffered)", { "font-size": 12, fill: C.red, opacity: 0 });
      var sl2 = TX(g, 786, 395, "11.8×  batched, NVIDIA A40", { "font-size": 12, fill: C.teal, opacity: 0 });
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.16, 0, 1));
          show(cs, e1);
          var e2 = ease(clamp((t - 0.18) / 0.14, 0, 1));
          show(wbox, e2); show(wl1, e2); show(wl2, e2);
          var e3 = ease(clamp((t - 0.34) / 0.14, 0, 1));
          show(ar, e3); show(ar2, ease(clamp((t - 0.44) / 0.14, 0, 1))); show(ts, ease(clamp((t - 0.44) / 0.14, 0, 1)));
          var e4 = ease(clamp((t - 0.60) / 0.14, 0, 1));
          sb1.setAttribute("opacity", e4); show(sl1, e4);
          var e5 = ease(clamp((t - 0.74) / 0.16, 0, 1));
          sb2.setAttribute("width", Math.max(708 * e5, 0.001)); sb2.setAttribute("opacity", 0.9); show(sl2, e5);
        }
      };
    });

  /* ============ scene 5 — phoneme logits + DTW alignment ============ */
  step("Stage 4 - forced alignment: logits restricted to the transcript's phonemes are warped with DTW; each word takes the first and last phoneme times. Missing phonemes borrow a neighbour's time.",
    "Section 2.4: phoneme logits, DTW, word boundaries.",
    function (g) {
      TX(g, 60, 132, "Stage 4 — forced alignment: trace the transcript onto the audio", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var tw = box(g, 60, 156, 240, 40, "transcript:  “hello world”", C.blue, 12.5);
      var ph = TX(g, 60, 224, "phonemes:  h ax l ou   w er l d", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var rows = ["h", "ax", "l", "ou", "w", "er"], r, k;
      var grid = [], gvals = [], rls = [], CW = 22, CH = 26, GX = 340, GY = 158;
      for (r = 0; r < 6; r++) {
        rls.push(TX(g, GX - 8, GY + r * CH + 17, rows[r], { "font-size": 11, fill: C.dim, "text-anchor": "end", opacity: 0 }));
        for (k = 0; k < 18; k++) {
          grid.push(S("rect", { x: GX + k * CW, y: GY + r * CH, width: CW - 2, height: CH - 2, rx: 2, fill: C.teal, opacity: 0 }, g));
          gvals.push(0.06 + 0.5 * Math.abs(Math.sin(r * 3.1 + k * 0.9)));
        }
      }
      var gl = TX(g, GX, GY - 8, "phoneme logits L (wav2vec2.0 BASE_960H)", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      var path = [], cx = 0;
      for (r = 0; r < 6; r++) {
        var steps = 2 + (r % 2);
        for (k = 0; k < steps && cx < 17; k++) { path.push([GX + (cx + 1) * CW, GY + r * CH + CH / 2]); cx++; }
        path.push([GX + cx * CW, GY + r * CH + CH / 2]);
      }
      var dtw = S("path", { d: "M" + path.map(function (p) { return p[0] + " " + p[1]; }).join(" L"), stroke: C.orange, "stroke-width": 2.4, fill: "none", opacity: 0 }, g);
      var dl = TX(g, GX + 198, GY + 6 * CH + 20, "DTW optimal path", { "font-size": 11.5, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var o1 = box(g, 770, 170, 150, 44, "hello 4.20–4.55 s", C.teal, 12);
      var o2 = box(g, 770, 230, 150, 44, "world 4.61–5.02 s", C.teal, 12);
      var oar = arrow(g, 742, 216, 766, 196, C.teal);
      var note = TX(g, 60, 398, "Word time = first → last phoneme on the path; missing phonemes borrow the nearest neighbour's. Overhead < 10%.", { "font-size": 13, fill: C.sub, opacity: 0 });
      var cells = grid.slice();
      return {
        update: function (t) {
          show(tw, ease(clamp(t / 0.12, 0, 1)));
          show(ph, ease(clamp((t - 0.16) / 0.1, 0, 1)));
          var e3 = ease(clamp((t - 0.28) / 0.2, 0, 1));
          show(gl, e3); show(rls, e3);
          for (var i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", e3 * gvals[i]);
          var e4 = ease(clamp((t - 0.54) / 0.18, 0, 1));
          dtw.setAttribute("opacity", e4); show(dl, e4);
          var e5 = ease(clamp((t - 0.74) / 0.12, 0, 1));
          show(oar, e5); show(o1, e5); show(o2, ease(clamp((t - 0.82) / 0.1, 0, 1)));
          show(note, ease(clamp((t - 0.90) / 0.1, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Headline (Table 2): best WER on TED-LIUM (9.7) and Kincaid46 (11.8), best AMI/SWB precision-recall, 11.8x faster than Whisper — while wav2vec2.0 still has fewer repetitions on TED-LIUM (129 vs 189 5-Dup).",
    "Table 2: WhisperX vs Whisper vs wav2vec2.0.",
    function (g) {
      TX(g, 60, 132, "Headline: better words, better times, 11.8× faster", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 60, 162, "TED-LIUM WER (lower is better)", { "font-size": 12.5, fill: C.dim });
      var names = ["wav2vec2.0", "Whisper", "WhisperX"], vals = [19.8, 10.5, 9.7], cols = [C.red, C.orange, C.teal];
      var bars = [], labs = [], i;
      for (i = 0; i < 3; i++) {
        var y = 178 + i * 44;
        TX(g, 60, y + 20, names[i], { "font-size": 13, fill: C.sub });
        bars.push(S("rect", { x: 190, y: y, width: 0.001, height: 28, rx: 5, fill: cols[i], opacity: 0.9 }, g));
        labs.push(TX(g, 190 + vals[i] * 15 + 10, y + 19, String(vals[i]), { "font-size": 14, "font-weight": 800, fill: cols[i], opacity: 0 }));
      }
      var note = TX(g, 60, 398, "Table 2: best TED-LIUM WER 9.7 and AMI precision 84.1 at 11.8× Whisper speed (NVIDIA A40).", { "font-size": 13, fill: C.sub, opacity: 0 });
      var counters = makeCounters(g, [
        { x: 640, c: C.teal, label: "TED WER" },
        { x: 760, c: C.blue, label: "speed ×Whisper" },
        { x: 880, c: C.orange, label: "AMI prec." }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var e = ease(clamp((t - 0.04 - i * 0.07) / 0.26, 0, 1));
            bars[i].setAttribute("width", Math.max(vals[i] * 15 * e, 0.001));
            labs[i].setAttribute("opacity", ease(clamp((t - 0.30 - i * 0.05) / 0.12, 0, 1)));
          }
          var en = ease(clamp((t - 0.60) / 0.14, 0, 1));
          show(note, en);
          var ec = ease(clamp((t - 0.72) / 0.14, 0, 1));
          counters.set(["9.7", "11.8×", "84.1"]);
          counters.hide(ec);
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "WhisperX: word-level timestamps for long audio", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "VAD + cut-and-merge + batched Whisper + phoneme DTW = word times at 11.8× speed.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();