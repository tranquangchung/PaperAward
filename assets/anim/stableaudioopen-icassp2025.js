/* Stable Audio Open: Towards Controllable and Efficient Audio Generation
 * (Evans, Parker, Carr, Zukowski, Taylor, Pons - ICASSP 2025, arXiv:2407.14358).
 * An open text-to-audio system: a 156M autoencoder compresses stereo 44.1 kHz
 * audio to 64-channel latents at 21.5 Hz, a 1,057M DiT generates 47-second
 * stereo clips from text, all trained on 7,300 hours of CC audio. Best
 * FDopenl3 on AudioCaps among comparable models.
 * Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/stableaudioopen-icassp2025.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* arrow: line from (x1,y1) to (x2,y2) with a small head at the end */
  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < defs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  function DOT(parent, x, y, r, color, ring) {
    var c = S("circle", { cx: x, cy: y, r: r, fill: color }, parent);
    if (ring) S("circle", { cx: x, cy: y, r: r + 4, fill: "none", stroke: color, "stroke-width": 1.5 }, parent);
    return c;
  }

  /* deterministic PRNG so every render shows the same values */
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* simple waveform strip: vertical bars around a center line */
  function wave(g, x0, x1, yc, amp, color, seed, step) {
    var r = rng(seed), els = [], x;
    els.push(S("line", { x1: x0, y1: yc, x2: x1, y2: yc, stroke: C.line, "stroke-width": 1 }, g));
    for (x = x0; x <= x1; x += step) {
      var h = (0.25 + r()) * amp;
      els.push(S("line", { x1: x, y1: yc - h, x2: x, y2: yc + h, stroke: color, "stroke-width": 2, opacity: 0.85 }, g));
    }
    return els;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — prompt in, stereo out ============ */
  step("Stable Audio Open is an open text-to-audio system built from three public pieces: a 156M audio autoencoder, a 1,057M diffusion transformer trained on 7,300 hours of CC audio, and a T5-base text encoder. A caption becomes 47 seconds of stereo 44.1 kHz sound.",
    "Prompt in, stereo audio out — every component trained on public CC audio.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 60, 130, "THE PIPELINE", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      var boxes = [
        { x: 60, w: 160, t: "Text prompt", s: "free-form caption", c: C.blue },
        { x: 280, w: 180, t: "T5-base · 109M", s: "text embeddings", c: C.blue },
        { x: 520, w: 190, t: "DiT · 1,057M", s: "1,024 latents ≈ 47 s", c: C.teal },
        { x: 770, w: 150, t: "Decoder", s: "autoencoder", c: C.orange }
      ];
      for (k = 0; k < boxes.length; k++) {
        var b = boxes[k];
        els.push(S("rect", { x: b.x, y: 150, width: b.w, height: 76, rx: 8, fill: "#101826", stroke: b.c, opacity: 0.8 }, g));
        els.push(TX(g, b.x + 14, 182, b.t, { "font-size": 15, "font-weight": 700, fill: C.ink }));
        els.push(TX(g, b.x + 14, 206, b.s, { "font-size": 13, fill: b.c }));
        if (k < 3) {
          var nx = boxes[k + 1].x - 8;
          els.push.apply(els, ARW(g, b.x + b.w + 6, 188, nx, 188, C.sub));
        }
      }
      els.push.apply(els, ARW(g, 845, 232, 845, 268, C.sub));
      els.push(TX(g, 60, 268, "OUTPUT — 47 s stereo, 44.1 kHz", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      var ws = wave(g, 80, 880, 306, 26, C.teal, 21, 6);
      for (k = 0; k < ws.length; k++) els.push(ws[k]);
      var chips = [
        { x: 60, w: 260, t: "Autoencoder · 156M", s: "64-ch latents @ 21.5 Hz" },
        { x: 350, w: 260, t: "DiT · 1,057M", s: "v-objective · RoPE timing" },
        { x: 640, w: 260, t: "Data · 7,300 h", s: "486,492 CC recordings" }
      ];
      for (k = 0; k < chips.length; k++) {
        els.push(S("rect", { x: chips[k].x, y: 344, width: chips[k].w, height: 64, rx: 8, fill: "#141b23", stroke: C.line }, g));
        els.push(TX(g, chips[k].x + 14, 370, chips[k].t, { "font-size": 14, "font-weight": 700, fill: C.ink }));
        els.push(TX(g, chips[k].x + 14, 394, chips[k].s, { "font-size": 13, fill: C.sub }));
      }
      var pulse = DOT(g, 240, 188, 5, C.orange, false);
      return {
        update: function (t) {
          var e = ease(t);
          pulse.setAttribute("cx", 240 + e * 490);
          pulse.setAttribute("opacity", t < 0.02 ? 0 : 1);
        }
      };
    });

  /* ============ scene 2 — the CC data funnel ============ */
  step("Everything is screened before training: PANNs music tags flag clips with music for at least 30 seconds (threshold 0.15), and flagged music is removed; Free Music Archive tracks are matched against a copyrighted-music database and human-reviewed. What survives is 486,492 CC recordings totaling 7,300 hours.",
    "Freesound supplies 6,330 h; the FMA adds 970 h of CC music.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 60, 122, "SCREENING FUNNEL", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      var stages = [
        { y: 140, t: "PANNs music score < 0.15", s: "keeps sound effects, drops music" },
        { y: 214, t: "music tags ≥ 30 s", s: "flagged music removed" },
        { y: 288, t: "FMA vs copyrighted DB + human review", s: "copyright screening" }
      ];
      var stEls = [];
      for (k = 0; k < stages.length; k++) {
        var st = stages[k], grp = [];
        grp.push(S("rect", { x: 60, y: st.y, width: 390, height: 56, rx: 8, fill: "#101826", stroke: C.line }, g));
        grp.push(TX(g, 76, st.y + 24, st.t, { "font-size": 14, "font-weight": 700, fill: C.ink }));
        grp.push(TX(g, 76, st.y + 44, st.s, { "font-size": 13, fill: C.sub }));
        if (k < 2) grp.push.apply(grp, ARW(g, 255, st.y + 58, 255, st.y + 70, C.sub));
        stEls.push(grp);
        for (var j = 0; j < grp.length; j++) els.push(grp[j]);
      }
      els.push(TX(g, 560, 122, "HOURS BY SOURCE (linear)", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      var base = 372;
      var hF = 190, hM = Math.round(190 * 970 / 6330);
      var barF = S("rect", { x: 590, y: base - hF, width: 110, height: hF, rx: 4, fill: C.teal, opacity: 0.85 }, g);
      var barM = S("rect", { x: 780, y: base - hM, width: 110, height: hM, rx: 4, fill: C.blue, opacity: 0.85 }, g);
      var lblF = TX(g, 645, base - hF - 10, "6,330 h", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var lblM = TX(g, 835, base - hM - 10, "970 h", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 645, base + 24, "Freesound", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, 835, base + 24, "FMA", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      S("line", { x1: 560, y1: base, x2: 910, y2: base, stroke: C.line }, g);
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "CC recordings collected" },
        { x: 660, c: C.orange, label: "final hours of audio" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (k = 0; k < stEls.length; k++) {
            var op = clamp(t * 3.2 - k * 0.7, 0, 1);
            for (var j = 0; j < stEls[k].length; j++) stEls[k][j].setAttribute("opacity", op);
          }
          var hf = hF * e, hm = Math.max(2, hM * e);
          barF.setAttribute("height", hf); barF.setAttribute("y", base - hf);
          barM.setAttribute("height", hm); barM.setAttribute("y", base - hm);
          lblF.setAttribute("y", base - hf - 10);
          lblM.setAttribute("y", base - hm - 10);
          ctr.set([Math.round(486492 * e).toLocaleString("en-US"), Math.round(7300 * e).toLocaleString("en-US")]);
        }
      };
    });
  /* ============ scene 3 — the autoencoder ============ */
  step("The autoencoder compresses stereo 44.1 kHz audio into 64-channel latents running at just 21.5 Hz. Five conv blocks use Snake activations and weight norm, and drop tanh so harmonics survive; five discriminators plus a small KL term keep the reconstruction clean.",
    "156M parameters total; 21.5 Hz × 64 channels is what the DiT actually models.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 60, 122, "INPUT · stereo 44.1 kHz", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      var ws = wave(g, 60, 260, 168, 26, C.orange, 31, 5);
      for (k = 0; k < ws.length; k++) els.push(ws[k]);
      els.push.apply(els, ARW(g, 272, 168, 312, 168, C.sub));
      els.push(TX(g, 320, 122, "ENCODER · 5 BLOCKS", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      var blocks = [];
      for (k = 0; k < 5; k++) {
        var r = S("rect", { x: 320 + k * 32, y: 140, width: 24, height: 58, rx: 4, fill: "#101826", stroke: C.teal, opacity: 0.85 }, g);
        blocks.push(r); els.push(r);
      }
      els.push(TX(g, 320, 218, "Snake act · no tanh", { "font-size": 13, fill: C.sub }));
      els.push.apply(els, ARW(g, 492, 168, 528, 168, C.sub));
      els.push(TX(g, 540, 122, "LATENTS", { "font-size": 14, "font-weight": 700, fill: C.blue }));
      var sqs = [], rr, cc;
      for (rr = 0; rr < 3; rr++) for (cc = 0; cc < 8; cc++) {
        var q = S("rect", { x: 540 + cc * 15, y: 142 + rr * 15, width: 11, height: 11, rx: 2, fill: C.blue, opacity: 0.8 }, g);
        sqs.push(q); els.push(q);
      }
      els.push(TX(g, 540, 212, "64 ch @ 21.5 Hz", { "font-size": 13, fill: C.blue }));
      els.push.apply(els, ARW(g, 672, 168, 708, 168, C.sub));
      els.push(TX(g, 716, 122, "DECODER", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push(S("rect", { x: 716, y: 140, width: 140, height: 58, rx: 8, fill: "#101826", stroke: C.teal, opacity: 0.85 }, g));
      els.push(TX(g, 730, 175, "5 discriminators", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 60, 262, "RECONSTRUCTED STEREO · 44.1 kHz", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      var rw = wave(g, 80, 880, 306, 26, C.teal, 32, 6);
      for (k = 0; k < rw.length; k++) { rw[k].setAttribute("opacity", 0); els.push(rw[k]); }
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "autoencoder params" },
        { x: 480, c: C.blue, label: "latent channels" },
        { x: 720, c: C.orange, label: "latent rate (Hz)" }
      ]);
      return {
        update: function (t) {
          for (k = 0; k < blocks.length; k++)
            blocks[k].setAttribute("opacity", clamp(t * 4 - k * 0.5, 0, 1) * 0.85 + 0.1);
          var e = ease(t);
          for (k = 0; k < sqs.length; k++)
            sqs[k].setAttribute("opacity", 0.35 + 0.55 * Math.abs(Math.sin(t * 6 + k * 0.7)) * e + 0.1 * e);
          for (k = 0; k < rw.length; k++) rw[k].setAttribute("opacity", clamp(t * 2 - 0.6, 0, 1) * 0.85);
          ctr.set(["156M", "64", (21.5 * e).toFixed(1)]);
        }
      };
    });

  /* ============ scene 4 — the DiT denoises ============ */
  step("The DiT turns noise into latents by predicting a v-target instead of raw noise, and it is conditioned three ways: text through cross-attention, timing through cross-attention and prepended tokens, and the timestep through prepended tokens. Sampling runs 100 DPM-Solver++ steps at guidance scale 7.0.",
    "1,024 latents decode to 47 s of stereo — flash attention keeps it affordable.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 60, 122, "CONDITIONING", { "font-size": 14, "font-weight": 700, fill: C.blue }));
      var conds = [
        { y: 140, t: "text", s: "T5-base 109M → cross-attention" },
        { y: 210, t: "timing", s: "RoPE positional embeddings" },
        { y: 280, t: "timestep", s: "bias-less LayerNorm" }
      ];
      for (k = 0; k < conds.length; k++) {
        var cd = conds[k];
        els.push(S("rect", { x: 60, y: cd.y, width: 320, height: 56, rx: 8, fill: "#101826", stroke: C.blue, opacity: 0.7 }, g));
        els.push(TX(g, 76, cd.y + 24, cd.t, { "font-size": 14, "font-weight": 700, fill: C.ink }));
        els.push(TX(g, 76, cd.y + 44, cd.s, { "font-size": 13, fill: C.blue }));
        els.push.apply(els, ARW(g, 388, cd.y + 28, 440, 218, C.sub, true));
      }
      els.push(S("rect", { x: 452, y: 150, width: 150, height: 136, rx: 10, fill: "#0f1d1a", stroke: C.teal, "stroke-width": 1.5 }, g));
      els.push(TX(g, 470, 196, "DiT", { "font-size": 20, "font-weight": 800, fill: C.teal }));
      els.push(TX(g, 470, 222, "1,057M", { "font-size": 15, fill: C.ink }));
      els.push(TX(g, 470, 246, "v-objective", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 660, 122, "DENOISING 1,024 LATENTS", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      var rows = [
        { y: 170, amp: 24, c: C.dim, lab: "t = T · pure noise" },
        { y: 240, amp: 14, c: C.blue, lab: "v-step · structure appears" },
        { y: 310, amp: 6, c: C.teal, lab: "t = 0 · clean signal" }
      ];
      var wg = [], wr;
      for (k = 0; k < rows.length; k++) {
        var rw = rows[k];
        els.push(TX(g, 660, rw.y - 34, rw.lab, { "font-size": 13, fill: rw.c }));
        var w = wave(g, 660, 910, rw.y, rw.amp, rw.c, 40 + k, 5);
        for (wr = 0; wr < w.length; wr++) els.push(w[wr]);
        wg.push(w);
      }
      els.push(TX(g, 60, 372, "Sampling: DPM-Solver++ · 100 steps · CFG scale 7.0 · length 1,024 latents ≈ 47 s", { "font-size": 14, fill: C.ink }));
      return {
        update: function (t) {
          var e = ease(t);
          for (k = 0; k < wg[0].length; k++) wg[0][k].setAttribute("opacity", (1 - 0.65 * e) * 0.85);
          for (k = 0; k < wg[1].length; k++) wg[1][k].setAttribute("opacity", (0.4 + 0.3 * e) * 0.85);
          for (k = 0; k < wg[2].length; k++) wg[2][k].setAttribute("opacity", (0.25 + 0.6 * e) * 0.85);
        }
      };
    });

  /* ============ scene 5 — AudioCaps benchmark ============ */
  step("On AudioCaps, Stable Audio Open posts the best Fréchet distance of any listed model at 78.24 — ahead of AudioLDM2-48kHz (101.11), Stable Audio 1.0 (103.66) and AudioGen (186.53) — while generating 47-second stereo audio.",
    "Table 1: FDopenl3, lower is better; baselines compared at 10 seconds, Stable Audio Open at 47 s.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 60, 122, "FDOPENL3 ON AUDIOCAPS · LOWER IS BETTER", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      var rows = [
        { n: "Stable Audio Open", v: 78.24, c: C.teal },
        { n: "AudioLDM2-48kHz", v: 101.11, c: C.blue },
        { n: "Stable Audio 1.0", v: 103.66, c: C.blue },
        { n: "Stable Audio 2.0", v: 110.62, c: C.blue },
        { n: "AudioGen-medium", v: 186.53, c: C.dim }
      ];
      var bars = [], vls = [], x0 = 320, scale = 520 / 186.53;
      for (k = 0; k < rows.length; k++) {
        var y = 150 + k * 44;
        els.push(TX(g, 300, y + 16, rows[k].n, { "font-size": 14, fill: C.ink, "text-anchor": "end" }));
        var b = S("rect", { x: x0, y: y, width: 0, height: 22, rx: 4, fill: rows[k].c }, g);
        bars.push(b); els.push(b);
        var v = TX(g, x0 + 8, y + 16, "", { "font-size": 14, "font-weight": 700, fill: rows[k].c });
        vls.push(v); els.push(v);
      }
      els.push(TX(g, 60, 396, "Table 1: FDopenl3 ↓ — lower is better. Stable Audio 2.0 row is the 285-s checkpoint trimmed to 10 s.", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 60, 420, "Only Stable Audio Open is shown at its full 47 s stereo; the others are compared at about 10 s.", { "font-size": 13, fill: C.sub }));
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.3, 0, 1));
          for (k = 0; k < rows.length; k++) {
            var eK = ease(clamp(t * 2.2 - k * 0.25, 0, 1));
            var w = rows[k].v * scale * eK;
            bars[k].setAttribute("width", w.toFixed(1));
            vls[k].textContent = (rows[k].v * eK).toFixed(2);
            vls[k].setAttribute("x", (x0 + w + 8).toFixed(1));
          }
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("Everything ships open: the data recipe over 7,300 hours of CC audio, the code, and the weights. The result leads AudioCaps on Fréchet distance while producing 47-second stereo tracks at usable speeds.",
    "Everything open: model, code, and the data recipe — text-to-audio for everyone.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 60, 130, "Open in every layer: CC-licensed data recipe, code and weights public.", { "font-size": 15, fill: C.ink }));
      els.push(TX(g, 60, 162, "Best FDopenl3 on AudioCaps · 47 s stereo at 44.1 kHz.", { "font-size": 15, fill: C.teal }));
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "FDopenl3 · AudioCaps (best)" },
        { x: 480, c: C.orange, label: "CC-licensed hours" },
        { x: 720, c: C.blue, label: "gen steps/s · 3090·A6000·H100" }
      ]);
      els.push(TX(g, 60, 366, "Memorization check: listening to the top-50 candidates found no memorised audio.", { "font-size": 14, fill: C.sub }));
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set(["78.24", Math.round(7300 * e).toLocaleString("en-US"), "8 / 11 / 20"]);
        }
      };
    });

  /* ============ engine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" });
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Stable Audio Open: text to 47 s stereo", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Evans et al. (ICASSP 2025): open audio autoencoder + DiT trained on 7,300 h of CC audio", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      var api = st.build(g);
      return { st: st, g: g, api: api };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var bPrev = document.createElement("button"); bPrev.textContent = "Prev"; bPrev.style.cssText = btnCss;
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause"; bPlay.style.cssText = btnCss;
    var bNext = document.createElement("button"); bNext.textContent = "Next"; bNext.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;line-height:1.4;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);

    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = { idx: 0, t: 1, playing: false, last: 0, raf: 0 };

    function show(i) {
      for (var k = 0; k < scenes.length; k++) scenes[k].g.style.display = k === i ? "" : "none";
      scenes[i].api.update(1);
      footerTx.textContent = scenes[i].st.footer;
      capTx.textContent = scenes[i].st.caption;
      indTx.textContent = "step " + (i + 1) + " / " + scenes.length;
    }
    function goto(i) {
      state.idx = clamp(i, 0, scenes.length - 1);
      state.t = 1; state.playing = false; bPlay.textContent = "Play";
      if (state.raf) { cancelAnimationFrame(state.raf); state.raf = 0; }
      show(state.idx);
    }
    function tick(ts) {
      state.raf = requestAnimationFrame(tick);
      if (!state.last) state.last = ts;
      var dt = Math.min(64, ts - state.last); state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) {
          if (state.idx < scenes.length - 1) { state.idx++; state.t = 0; show(state.idx); }
          else { state.playing = false; bPlay.textContent = "Replay"; state.t = 1; }
        }
        scenes[state.idx].api.update(clamp(state.t, 0, 1));
      }
    }
    function play() {
      state.playing = true; bPlay.textContent = "Pause";
      if (!state.raf) { state.last = 0; state.raf = requestAnimationFrame(tick); }
    }
    bPrev.addEventListener("click", function () { goto(state.idx - 1); });
    bNext.addEventListener("click", function () { goto(state.idx + 1); });
    bPlay.addEventListener("click", function () {
      if (state.playing) { state.playing = false; bPlay.textContent = "Play"; }
      else { if (state.t >= 1) state.t = 0; if (state.idx === scenes.length - 1 && state.t >= 1) state.idx = 0; play(); show(state.idx); }
    });

    if (qStep >= 1 && qStep <= scenes.length) { state.idx = qStep - 1; state.t = 1; }
    show(state.idx);
    var prm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prm && !(qStep >= 1)) { state.t = 0; play(); scenes[state.idx].api.update(0); }

    el._pwaDestroy = function () {
      if (state.raf) cancelAnimationFrame(state.raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();
