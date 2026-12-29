/* LPCNet (ICASSP 2019, arXiv 1810.11846) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/lpcnet-icassp2019.js"></script>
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

  /* ============ scene 1 — the gap: expensive vocoders ============ */
  step("Neural vocoders sounded great but cost 10-50 GFLOPS; cheap 8-bit alternatives were audible. LPCNet splits the job: linear prediction for the vocal tract, a small sparse net for the rest.",
    "Sections 1-2: motivation.",
    function (g) {
      TX(g, 60, 132, "Why not just use WaveRNN?", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var cards = [
        { x: 55, t: "Too heavy for phones", c: C.dim, ln: ["neural vocoders of the day", "need 10-50 GFLOPS per voice;", "no phone CPU has that spare"], chip: "10-50 GFLOPS", cc: C.red },
        { x: 288, t: "Cheap output is noisy", c: C.blue, ln: ["8-bit mu-law excitation:", "quantization noise audible,", "worse at 16 kHz spectral tilt"], chip: "mu-law audible", cc: C.orange },
        { x: 521, t: "One net, all the jobs", c: C.blue, ln: ["one net learns vocal tract,", "glottis and noise together;", "the easy part stays easy"], chip: "no source-filter", cc: C.orange },
        { x: 754, t: "On-device TTS needs", c: C.teal, ln: ["real-time synthesis on a", "phone core, wideband 16 kHz,", "no GPU allowed"], chip: "1 core · 16 kHz", cc: C.teal }
      ];
      var nodes = [], chips = [], i, j;
      for (i = 0; i < 4; i++) {
        var cd = cards[i];
        var grp = [S("rect", { x: cd.x, y: 160, width: 195, height: 190, rx: 10, fill: "#131a22", stroke: cd.c === C.dim ? C.line : cd.c, "stroke-width": cd.c === C.teal ? 2 : 1.5, opacity: 0 }, g)];
        grp.push(TX(g, cd.x + 97, 192, cd.t, { "font-size": 13.5, "font-weight": 700, fill: cd.c === C.dim ? C.sub : cd.c, "text-anchor": "middle", opacity: 0 }));
        for (j = 0; j < 3; j++) grp.push(TX(g, cd.x + 97, 226 + j * 22, cd.ln[j], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        nodes.push(grp);
        var chip = [S("rect", { x: cd.x + 15, y: 300, width: 165, height: 32, rx: 6, fill: "#0e1217", stroke: cd.cc, "stroke-width": 1.5, opacity: 0 }, g)];
        chip.push(TX(g, cd.x + 97, 321, cd.chip, { "font-size": 12.5, "font-weight": 700, fill: cd.cc, "text-anchor": "middle", opacity: 0 }));
        chips.push(chip);
      }
      var note = TX(g, 60, 395, "LPCNet's answer: hand the vocal tract to classical linear prediction; the network only predicts the excitation residual.", { "font-size": 14, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var e = ease(clamp((t - 0.05 - i * 0.15) / 0.15, 0, 1));
            var grp = nodes[i], j;
            for (j = 0; j < grp.length; j++) grp[j].setAttribute("opacity", e);
            var e2 = ease(clamp((t - 0.13 - i * 0.15) / 0.12, 0, 1));
            for (j = 0; j < chips[i].length; j++) chips[i][j].setAttribute("opacity", e2);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.15, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — two networks, two rates ============ */
  step("A frame-rate network runs once per 10-ms frame and holds its 128-d vector f; a small sparse sample-rate network runs on every one of the 160 samples.",
    "Section 3, Figure 1.",
    function (g) {
      TX(g, 60, 132, "Two networks, two rates", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* left: frame-rate net */
      var L = [S("rect", { x: 55, y: 160, width: 270, height: 235, rx: 10, fill: "#131a22", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g)];
      L.push(TX(g, 190, 187, "Frame-rate net · every 10 ms", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      var b1 = box(g, 75, 202, 230, 42, "20 features: 18 cepstra + 2 pitch", C.dim, 12);
      var b2 = box(g, 75, 260, 230, 42, "conv 3x1 x2 · residual · 2 FC", C.dim, 12);
      var b3 = box(g, 75, 318, 230, 42, "f — 128-d, held 160 samples", C.orange, 12);
      var la = [arrow(g, 190, 246, 190, 256), arrow(g, 190, 304, 190, 314)];
      /* right: sample-rate net */
      var R = [S("rect", { x: 455, y: 160, width: 450, height: 235, rx: 10, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g)];
      R.push(TX(g, 680, 187, "Sample-rate net · every sample (16 kHz)", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      var r1 = box(g, 475, 202, 190, 42, "GRU_A  (sparse, d = 0.1)", C.blue, 12.5);
      var r2 = box(g, 475, 260, 190, 42, "GRU_B  (dense, 16 units)", C.blue, 12.5);
      var r3 = box(g, 475, 318, 190, 42, "DualFC + softmax", C.blue, 12.5);
      var r4 = box(g, 690, 202, 195, 42, "inputs: p_t, s_t-1, e_t-1", C.dim, 11.5);
      var r5 = box(g, 690, 318, 195, 42, "sample → e_t", C.teal, 12.5);
      var ra = [arrow(g, 570, 246, 570, 256), arrow(g, 570, 304, 570, 314),
        arrow(g, 686, 223, 669, 223, C.dim), arrow(g, 669, 339, 686, 339, C.teal)];
      var fa = arrow(g, 329, 339, 449, 339, C.orange);
      var fl = TX(g, 389, 330, "f", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      /* bottom strip */
      var strip = box(g, 55, 418, 850, 40, "Synthesis:  s_t = p_t + e_t   →   de-emphasis   →   16 kHz output      (p_t from linear prediction, Eq 3)", C.teal, 13);
      var note = TX(g, 60, 484, "The right-hand net runs 160× more often — its per-sample cost is the whole budget. Sparsity and lookups attack exactly that.", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var eL = ease(clamp((t - 0.05) / 0.15, 0, 1));
          for (var j = 0; j < L.length; j++) L[j].setAttribute("opacity", eL);
          var seqL = [b1, b2, b3];
          for (var i = 0; i < 3; i++) {
            var e = ease(clamp((t - 0.1 + i * 0.08) / 0.12, 0, 1));
            for (j = 0; j < 2; j++) seqL[i][j].setAttribute("opacity", e);
          }
          var eR = ease(clamp((t - 0.32) / 0.15, 0, 1));
          for (j = 0; j < R.length; j++) R[j].setAttribute("opacity", eR);
          var seqR = [r1, r2, r3, r4, r5];
          for (i = 0; i < 5; i++) {
            var e2 = ease(clamp((t - 0.38 + i * 0.07) / 0.12, 0, 1));
            for (j = 0; j < 2; j++) seqR[i][j].setAttribute("opacity", e2);
          }
          for (i = 0; i < ra.length; i++) ra[i].forEach(function (n) { n.setAttribute("opacity", ease(clamp((t - 0.5 + i * 0.03) / 0.1, 0, 1))); });
          fa.forEach(function (n) { n.setAttribute("opacity", ease(clamp((t - 0.46) / 0.12, 0, 1))); });
          fl.setAttribute("opacity", ease(clamp((t - 0.5) / 0.12, 0, 1)));
          var eS = ease(clamp((t - 0.72) / 0.15, 0, 1));
          for (j = 0; j < 2; j++) strip[j].setAttribute("opacity", eS);
          note.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });
  /* ============ scene 3 — linear prediction ============ */
  step("The vocal tract is an all-pole filter: 18 Bark cepstra become LPC coefficients once per frame via PSD, IFFT and Levinson-Durbin. The network only predicts the residual e_t = s_t - p_t.",
    "Section 3.3, Equation 3.",
    function (g) {
      TX(g, 60, 132, "Linear prediction handles the vocal tract", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var chain = ["pre-emphasis", "18 Bark cepstra", "PSD, linear freq", "IFFT → autocorr", "Levinson-Durbin", "coeffs a_k"];
      var cols = [C.dim, C.dim, C.dim, C.dim, C.blue, C.orange];
      var bs = [], i;
      for (i = 0; i < 6; i++) {
        var x = 55 + i * 147;
        bs.push(box(g, x, 170, 130, 56, chain[i], cols[i], 11.5));
        if (i > 0) bs.push(arrow(g, x - 20, 198, x - 4, 198));
      }
      var eq = TX(g, 480, 292, "p_t  =  Σ(k=1..M)  a_k · s_(t−k)        (Eq 3)", { "font-size": 20, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var eqn = TX(g, 480, 320, "M LPC coefficients, recomputed once per 160-sample frame from the same cepstrum that conditions the network.", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var p1 = [S("rect", { x: 60, y: 345, width: 405, height: 105, rx: 10, fill: "#131a22", stroke: C.line, opacity: 0 }, g)];
      p1.push(TX(g, 80, 373, "why it helps", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 }));
      p1.push(TX(g, 80, 399, "The net predicts the residual e_t = s_t − p_t:", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      p1.push(TX(g, 80, 419, "an easier task, and the smaller amplitude", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      p1.push(TX(g, 80, 439, "slightly reduces mu-law quantization noise.", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      var p2 = [S("rect", { x: 495, y: 345, width: 405, height: 105, rx: 10, fill: "#131a22", stroke: C.line, opacity: 0 }, g)];
      p2.push(TX(g, 515, 373, "why it is cheap", { "font-size": 13, "font-weight": 700, fill: C.orange, opacity: 0 }));
      p2.push(TX(g, 515, 399, "a_k solved once per frame; cepstral LPC is less", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      p2.push(TX(g, 515, 419, "accurate, but the network learns to compensate —", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      p2.push(TX(g, 515, 439, "no extra bits to transmit or synthesize.", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      var note = TX(g, 60, 480, "Pre-emphasis (Eq 2): E(z) = 1 − alpha·z^-1 with alpha = 0.85 on training data; de-emphasis drops Nyquist noise power by 16 dB.", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < bs.length; i++) {
            var e = ease(clamp((t - 0.04 - Math.floor(i / 2) * 0.09) / 0.12, 0, 1));
            bs[i].forEach ? bs[i].forEach(function (n) { n.setAttribute("opacity", e); }) : bs[i].setAttribute("opacity", e);
          }
          eq.setAttribute("opacity", ease(clamp((t - 0.55) / 0.15, 0, 1)));
          eqn.setAttribute("opacity", ease(clamp((t - 0.62) / 0.15, 0, 1)));
          for (var d = 0; d < 2; d++) {
            var e2 = ease(clamp((t - 0.7 + d * 0.1) / 0.14, 0, 1));
            for (var j = 0; j < (d === 0 ? p1 : p2).length; j++) (d === 0 ? p1 : p2)[j].setAttribute("opacity", e2);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.88) / 0.12, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — output layer and sampling ============ */
  step("DualFC = two tanh branches, one comparison each — enough to locate a mu-law interval. Logits are sharpened by pitch correlation, probabilities below 0.002 are zeroed, then one sample is drawn.",
    "Sections 3.4 and 3.7, Equations 4, 6, 7.",
    function (g) {
      TX(g, 60, 132, "From logits to one sample", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var e4 = TX(g, 480, 178, "dual_fc(x)  =  a₁ ∘ tanh(W₁x)  +  a₂ ∘ tanh(W₂x)      (Eq 4)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var e67 = TX(g, 480, 210, "c = 1 + max(0, 1.5·g_p − 0.5)   (Eq 6)        zero out P < T = 0.002, renormalize   (Eq 7)", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var flow = ["GRU_B state + f", "DualFC: two tanh", "softmax Q = 256", "sharpen c, zero P<T", "sample → e_t"];
      var fcols = [C.dim, C.blue, C.blue, C.orange, C.teal];
      var bs = [], i;
      for (i = 0; i < 5; i++) {
        var x = 55 + i * 176;
        bs.push(box(g, x, 250, 158, 56, flow[i], fcols[i], 12));
        if (i > 0) bs.push(arrow(g, x - 22, 278, x - 6, 278));
      }
      var notes = [
        TX(g, 60, 356, "Each tanh branch acts like one comparison; deciding which mu-law quantization interval a value falls in needs two (Section 3.4).", { "font-size": 13, fill: C.sub, opacity: 0 }),
        TX(g, 60, 382, "Sharpening is driven by the pitch-correlation input g_p — a soft, continuous version of FFTNet's voice/unvoice temperature.", { "font-size": 13, fill: C.sub, opacity: 0 }),
        TX(g, 60, 408, "Zeroing tiny probabilities and renormalizing twice removes impulse noise while keeping naturalness (Section 3.7).", { "font-size": 13, fill: C.sub, opacity: 0 })
      ];
      var grid = [S("rect", { x: 60, y: 428, width: 840, height: 8, rx: 4, fill: "#131a22", stroke: C.line, opacity: 0 }, g)];
      for (i = 0; i <= 16; i++) grid.push(S("line", { x1: 60 + i * 52.5, y1: 424, x2: 60 + i * 52.5, y2: 440, stroke: C.dim, "stroke-width": 1, opacity: 0 }, g));
      grid.push(TX(g, 480, 462, "256-level mu-law grid for the excitation — pre-emphasis makes its noise negligible (16 dB at Nyquist)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      return {
        update: function (t) {
          e4.setAttribute("opacity", ease(clamp((t - 0.04) / 0.14, 0, 1)));
          e67.setAttribute("opacity", ease(clamp((t - 0.14) / 0.14, 0, 1)));
          for (i = 0; i < bs.length; i++) {
            var e = ease(clamp((t - 0.26 - Math.floor(i / 2) * 0.07) / 0.12, 0, 1));
            bs[i].forEach(function (n) { n.setAttribute("opacity", e); });
          }
          for (var k = 0; k < 3; k++) notes[k].setAttribute("opacity", ease(clamp((t - 0.55 - k * 0.08) / 0.14, 0, 1)));
          var eg = ease(clamp((t - 0.8) / 0.15, 0, 1));
          for (var j = 0; j < grid.length; j++) grid[j].setAttribute("opacity", eg);
        }
      };
    });
  /* ============ scene 5 — complexity (Eq 8) ============ */
  step("Equation 8 counts operations per second: LPCNet totals ~2.8 GFLOPS versus ~10 (WaveRNN), ~16 (FFTNet) and ~50 (SampleRNN) — real-time on one Apple A8 core.",
    "Section 4.1, Equation 8.",
    function (g) {
      TX(g, 60, 132, "Cost of one second of speech", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var rows = [
        { name: "SampleRNN (est.)", v: 50, c: C.dim },
        { name: "FFTNet (speaker-dep.)", v: 16, c: C.blue },
        { name: "WaveRNN (sparse, mobile)", v: 10, c: C.blue },
        { name: "LPCNet", v: 2.8, c: C.teal }
      ];
      var bars = [], i;
      for (i = 0; i < 4; i++) {
        var y = 165 + i * 48;
        TX(g, 225, y + 22, rows[i].name, { "font-size": 13, fill: rows[i].c === C.dim ? C.sub : rows[i].c, "text-anchor": "end" });
        var w = rows[i].v * 11.4;
        var r = S("rect", { x: 240, y: y, width: 0.001, height: 30, rx: 4, fill: rows[i].c, opacity: 0.9 }, g);
        var lb = TX(g, 240 + w + 10, y + 21, "~" + rows[i].v + " GFLOPS", { "font-size": 13, "font-weight": 700, fill: rows[i].c === C.dim ? C.sub : rows[i].c, opacity: 0 });
        bars.push({ r: r, lb: lb, w: w });
      }
      S("path", { d: "M240 155 L240 355", stroke: C.line, "stroke-width": 1.5 }, g);
      var eq8 = TX(g, 60, 368, "C = (3d·N_A² + 3N_B(N_A+N_B) + 2N_B·Q) · 2F_s   +   ~0.5 GFLOPS neglected terms   (Eq 8)", { "font-size": 14.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      var note = TX(g, 60, 394, "N_A = 384 at density d = 0.1 costs like 122 dense units; N_B = 16, Q = 256, F_s = 16000.", { "font-size": 13, fill: C.sub, opacity: 0 });
      var counters = makeCounters(g, [
        { x: 160, label: "GFLOPS total", c: C.teal },
        { x: 420, label: "Apple A8 core (iPhone 6)", c: C.ink },
        { x: 700, label: "of a 2.4 GHz Broadwell core", c: C.blue }
      ]);
      counters.set(["~2.8", "real-time", "20%"]);
      counters.hide(0);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            var w = b.w * ease(clamp((t - 0.06 - i * 0.08) / 0.4, 0, 1));
            b.r.setAttribute("width", Math.max(w, 0.001));
            b.lb.setAttribute("opacity", ease(clamp((t - 0.4 - i * 0.06) / 0.15, 0, 1)));
          }
          eq8.setAttribute("opacity", ease(clamp((t - 0.6) / 0.15, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.68) / 0.15, 0, 1)));
          counters.hide(ease(clamp((t - 0.76) / 0.2, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline: MUSHRA (Fig 3, qualitative) ============ */
  step("Figure 3: at equal model size LPCNet significantly exceeds WaveRNN+ — or reaches the same quality at reduced complexity. Curves drawn qualitatively; only the axis values are from the paper.",
    "Section 4.3, Figure 3.",
    function (g) {
      TX(g, 60, 132, "Headline: better quality, a fraction of the cost", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* axes */
      S("path", { d: "M120 170 L120 400 L880 400", stroke: C.line, "stroke-width": 1.5, fill: "none" }, g);
      TX(g, 88, 182, "MUSHRA", { "font-size": 12.5, fill: C.dim });
      TX(g, 88, 198, "(0-100)", { "font-size": 11, fill: C.dim });
      var ticks = [61, 122, 203];
      for (var k = 0; k < 3; k++) {
        var tx = 160 + (ticks[k] - 61) / 142 * 640;
        S("line", { x1: tx, y1: 400, x2: tx, y2: 406, stroke: C.dim, "stroke-width": 1.5 }, g);
        TX(g, tx, 420, String(ticks[k]), { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 500, 440, "dense-equivalent GRU_A units", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      /* curves: [x, y] polylines, revealed progressively (qualitative) */
      var up = [[160, 200], [320, 199], [480, 200], [640, 199], [800, 200]];
      var wr = [[160, 385], [280, 371], [435, 344], [580, 324], [700, 310], [800, 300]];
      var lp = [[160, 370], [240, 348], [330, 318], [435, 282], [560, 252], [680, 231], [800, 216]];
      function curve(g, pts, col, dash) {
        var pl = S("polyline", { points: "", fill: "none", stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none", "stroke-linecap": "round" }, g);
        return {
          pl: pl, pts: pts,
          set: function (frac) {
            var n = Math.max(2, Math.ceil(frac * pts.length));
            var s = "";
            for (var i = 0; i < n; i++) s += pts[i][0] + "," + pts[i][1] + " ";
            pl.setAttribute("points", s);
          }
        };
      }
      var cUp = curve(g, up, C.dim);
      var cWr = curve(g, wr, C.blue, "7 5");
      var cLp = curve(g, lp, C.red);
      /* legend */
      S("path", { d: "M560 156 L590 156", stroke: C.red, "stroke-width": 2.5 }, g);
      TX(g, 596, 161, "LPCNet", { "font-size": 12.5, fill: C.red });
      S("path", { d: "M658 156 L688 156", stroke: C.blue, "stroke-width": 2.5, "stroke-dasharray": "7 5" }, g);
      TX(g, 694, 161, "WaveRNN+", { "font-size": 12.5, fill: C.blue });
      S("path", { d: "M768 156 L798 156", stroke: C.dim, "stroke-width": 2 }, g);
      TX(g, 804, 161, "µ-law + reference", { "font-size": 12.5, fill: C.dim });
      /* takeaway strip */
      var strip = box(g, 120, 452, 760, 34, "LPCNet significantly exceeds WaveRNN+ at equal complexity — or the same quality at reduced complexity", C.teal, 12.5);
      return {
        update: function (t) {
          cUp.set(ease(clamp((t - 0.08) / 0.3, 0, 1)));
          cWr.set(ease(clamp((t - 0.2) / 0.35, 0, 1)));
          cLp.set(ease(clamp((t - 0.35) / 0.4, 0, 1)));
          var e = ease(clamp((t - 0.8) / 0.15, 0, 1));
          for (var j = 0; j < strip.length; j++) strip[j].setAttribute("opacity", e);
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
    TX(svg, 40, 54, "LPCNet: neural speech synthesis at 2.8 GFLOPS", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Linear prediction models the vocal tract; a sparse GRU predicts the excitation — real-time TTS on a phone.", { "font-size": 17, fill: C.sub });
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