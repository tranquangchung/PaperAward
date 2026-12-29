/* Vocos — Closing the gap between time-domain and Fourier-based neural vocoders (arXiv 2023).
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/vocos-arxiv2023.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* small speech-like waveform inside a box (x, y, w, h) */
  function wavePath(x, y, w, h) {
    var pts = [], i, n = 44;
    for (i = 0; i <= n; i++) {
      var u = i / n;
      var env = 0.3 + 0.7 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.7);
      var v = Math.sin(u * 47) * 0.55 + Math.sin(u * 111 + 1.3) * 0.3 + Math.sin(u * 233 + 4.1) * 0.25;
      pts.push((x + u * w).toFixed(1) + "," + (y + h / 2 - v * env * (h / 2 - 3)).toFixed(1));
    }
    return pts.join(" ");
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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the gap: time-domain GANs are slow & buzzy, Fourier ones break on phase ============ */
  step("Time-domain GAN vocoders are slow and buzz; Fourier-based ones are fast but phase wrapping breaks them.",
    "HiFi-GAN/BigVGAN: hundreds of transposed convs -> artifacts, slowness. iSTFTNet: phase cliff (UTMOS 3.564).",
    function (g) {
      S("line", { x1: 480, y1: 118, x2: 480, y2: 352, stroke: C.line, "stroke-width": 1 }, g);
      var tL = TX(g, 250, 132, "Time-domain GAN vocoders", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var L = [
        { y: 172, t: "HiFi-GAN · BigVGAN" },
        { y: 204, t: "transposed convs x several hundred" },
        { y: 236, t: "aliasing + periodicity buzz" },
        { y: 268, t: "anti-alias filters patch it - at a cost" },
        { y: 300, t: "BigVGAN: 98.6x RT on an A100" }
      ], lEls = [], i;
      for (i = 0; i < L.length; i++) lEls.push(TX(g, 250, L[i].y, L[i].t, { "font-size": 15, fill: i === 4 ? C.orange : C.sub, "text-anchor": "middle", opacity: 0 }));

      var tR = TX(g, 710, 132, "Fourier-based: iSTFTNet", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var R = [
        { y: 172, t: "iSTFT replaces only last 2 blocks" },
        { y: 204, t: "fast - but phase wraps at +/- pi" },
        { y: 236, t: "raw-angle regression hits a cliff" },
        { y: 268, t: "more iSTFT blocks -> quality drops" },
        { y: 300, t: "UTMOS 3.564 (Table 1)" }
      ], rEls = [];
      for (i = 0; i < R.length; i++) rEls.push(TX(g, 710, R[i].y, R[i].t, { "font-size": 15, fill: i === 4 ? C.orange : C.sub, "text-anchor": "middle", opacity: 0 }));

      var strip = S("rect", { x: 120, y: 356, width: 720, height: 40, rx: 8, fill: "#12211d", stroke: C.teal, opacity: 0 }, g);
      var stripTx = TX(g, 480, 382, "Vocos: keep the fast iSTFT - predict magnitude and phase on the unit circle.", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 });

      var els = [tL, tR].concat(lEls).concat(rEls); els.push(strip); els.push(stripTx);
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "BigVGAN xRT (GPU)" },
        { x: 720, c: C.orange, label: "iSTFTNet UTMOS" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.05, 0, 1));
          ctr.set([(98.6 * e).toFixed(1), (3.564 * e).toFixed(3)]);
        }
      };
    });

  /* ============ scene 2 — isotropic architecture: fixed resolution, one iSTFT upsamples ============ */
  step("Vocos keeps resolution fixed end to end: a ConvNeXt stack predicts the full STFT, one inverse STFT grows the signal.",
    "13.5M params · n_fft 1024 · hop 256 · zero transposed convolutions — the only upsampler is the inverse STFT.",
    function (g) {
      /* left: time-domain GAN stack (growing blocks) */
      var tL = TX(g, 225, 132, "Time-domain GAN", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var b1 = S("rect", { x: 195, y: 148, width: 60, height: 30, rx: 5, fill: "#141b23", stroke: C.line, opacity: 0 }, g);
      var l1 = TX(g, 225, 168, "mel", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var a1 = TX(g, 225, 198, "|", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var b2 = S("rect", { x: 170, y: 204, width: 110, height: 30, rx: 5, fill: "#141b23", stroke: C.red, opacity: 0 }, g);
      var l2 = TX(g, 225, 224, "TConv", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var a2 = TX(g, 225, 254, "|", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var b3 = S("rect", { x: 145, y: 260, width: 160, height: 30, rx: 5, fill: "#141b23", stroke: C.red, opacity: 0 }, g);
      var l3 = TX(g, 225, 280, "TConv ... x N", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var a3 = TX(g, 225, 310, "|", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var b4 = S("rect", { x: 120, y: 316, width: 210, height: 34, rx: 5, fill: "#0b0f14", stroke: C.line, opacity: 0 }, g);
      var w1 = S("polyline", { points: wavePath(124, 316, 202, 34), fill: "none", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g);
      var l4 = TX(g, 225, 372, "hundreds of upsampling layers", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });

      /* right: Vocos chain (same-size blocks) */
      var tR = TX(g, 705, 132, "Vocos — isotropic", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var names = ["mel", "ConvNeXt x N", "head: m, p", "iSTFT"], cols = [C.line, C.line, C.line, C.teal], i;
      var blocks = [], labs = [], arrows = [];
      for (i = 0; i < 4; i++) {
        var bx = 512 + i * 104;
        blocks.push(S("rect", { x: bx, y: 158, width: 88, height: 42, rx: 6, fill: i === 3 ? "#12211d" : "#141b23", stroke: cols[i], "stroke-width": i === 3 ? 2 : 1, opacity: 0 }, g));
        labs.push(TX(g, bx + 44, 184, names[i], { "font-size": 12, fill: i === 3 ? C.teal : C.sub, "text-anchor": "middle", "font-family": "monospace", opacity: 0 }));
        if (i < 3) arrows.push(TX(g, bx + 96, 185, "->", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      var aR = TX(g, 876, 226, "|", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var bR = S("rect", { x: 700, y: 236, width: 220, height: 36, rx: 5, fill: "#0b0f14", stroke: C.teal, opacity: 0 }, g);
      var w2 = S("polyline", { points: wavePath(704, 236, 212, 36), fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
      var note = TX(g, 705, 310, "Same resolution everywhere -", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 705, 332, "only the iSTFT grows the signal.", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });

      var els = [tL, b1, l1, a1, b2, l2, a2, b3, l3, a3, b4, w1, l4, tR].concat(blocks).concat(labs).concat(arrows);
      els.push(aR); els.push(bR); els.push(w2); els.push(note); els.push(note2);
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "transposed convs" },
        { x: 720, c: C.orange, label: "inverse STFTs" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.045, 0, 1));
          ctr.set(["0", "1"]);
        }
      };
    });

  /* ============ scene 3 — the unit-circle phase head ============ */
  step("The head predicts a magnitude and a point on the unit circle; atan2 wraps the phase for free.",
    "Absolute-phase regression loses 0.14 UTMOS (3.590 vs 3.734, Table 1) - wrapping is not optional.",
    function (g) {
      TX(g, 480, 118, "Phase on the unit circle (Eqs. 3-7)", { "font-size": 16, "text-anchor": "middle", fill: C.sub, opacity: 0 });

      var cx = 250, cy = 262, r = 95;
      var ring = S("circle", { cx: cx, cy: cy, r: r, fill: "none", stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
      var seam = S("line", { x1: cx - r, y1: cy, x2: cx - r - 14, y2: cy, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      var seamTx = TX(g, cx - r - 4, cy - 14, "+/- pi", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var trail = S("polyline", { points: "", fill: "none", stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);
      var rad = S("line", { x1: cx, y1: cy, x2: cx + r, y2: cy, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var dot = S("circle", { cx: cx + r, cy: cy, r: 6, fill: C.teal, opacity: 0 }, g);
      var below = TX(g, 250, 400, "p sweeps past pi - the point never jumps", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });

      var f1 = TX(g, 700, 168, "1  p - raw phase, any real number", { "font-size": 15, "text-anchor": "middle", fill: C.sub, "font-family": "monospace", opacity: 0 });
      var f2 = TX(g, 700, 202, "2  x = cos(p),  y = sin(p)", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-family": "monospace", opacity: 0 });
      var f3 = TX(g, 700, 236, "3  STFT = M · (x + j y)", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-family": "monospace", opacity: 0 });
      var f4 = TX(g, 700, 270, "4  φ = atan2(y, x)  ∈ (-π, π]", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-family": "monospace", opacity: 0 });
      var n1 = TX(g, 700, 314, "Wrapping is free: the network never", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var n2 = TX(g, 700, 336, "sees a discontinuity.", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var ab1 = TX(g, 700, 372, "Ablation (Table 1, UTMOS):", { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var ab2 = TX(g, 700, 396, "unit-circle 3.734  vs  absolute-phase 3.590", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });

      var els = [ring, seam, seamTx, rad, dot, below, f1, f2, f3, f4, n1, n2, ab1, ab2];
      var ctr = makeCounters(g, [
        { x: 620, c: C.teal, label: "UTMOS unit-circle" },
        { x: 850, c: C.red, label: "UTMOS absolute-phase" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.05, 0, 1));
          var a = lerp(2.1, 5.0, e);
          var px = cx + r * Math.cos(a), py = cy - r * Math.sin(a);
          dot.setAttribute("cx", px.toFixed(1)); dot.setAttribute("cy", py.toFixed(1));
          rad.setAttribute("x2", px.toFixed(1)); rad.setAttribute("y2", py.toFixed(1));
          var pts = [], i, n = 40, a0 = 2.1;
          for (i = 0; i <= n; i++) {
            var aa = lerp(a0, a, i / n);
            pts.push((cx + r * Math.cos(aa)).toFixed(1) + "," + (cy - r * Math.sin(aa)).toFixed(1));
          }
          trail.setAttribute("points", pts.join(" "));
          trail.setAttribute("opacity", (clamp((e - 0.08) * 3, 0, 1) * 0.55).toFixed(2));
          ctr.set([(3.734 * e).toFixed(3), (3.590 * e).toFixed(3)]);
        }
      };
    });

  /* ============ scene 4 — training losses ============ */
  step("Train with mel-L1, hinge GAN losses against MPD + MRD, and discriminator feature matching.",
    "AdamW lr 2e-4 · batch 16 · 1M iterations each for G and D on LibriTTS (24 kHz).",
    function (g) {
      TX(g, 480, 118, "Training: mel-L1 + hinge GAN + feature matching", { "font-size": 16, "text-anchor": "middle", fill: C.sub, opacity: 0 });

      var boxes = [
        { x: 55, c: C.blue, name: "L_mel", eqs: ["|| M(x) - M(x^) ||_1"], notes: ["L1 between predicted and", "target mel magnitudes"], noteY: 252 },
        { x: 345, c: C.orange, name: "lG, lD", eqs: ["lG = mean_k max(0, 1 - D_k(x^))", "lD = [max(0, 1 - D_k(x))]", "+ [max(0, 1 + D_k(x^))]"], notes: ["hinge form: stable GAN training"], noteY: 274 },
        { x: 635, c: C.teal, name: "L_feat", eqs: ["mean || D_k^l(x) - D_k^l(x^) ||_1"], notes: ["match discriminator features"], noteY: 252 }
      ];
      var bEls = [], i, j;
      for (i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        bEls.push(S("rect", { x: b.x, y: 140, width: 270, height: 150, rx: 10, fill: "#141b23", stroke: b.c, "stroke-width": 1.5, opacity: 0 }, g));
        bEls.push(TX(g, b.x + 135, 172, b.name, { "font-size": 20, "font-weight": 800, fill: b.c, "text-anchor": "middle", "font-family": "monospace", opacity: 0 }));
        for (j = 0; j < b.eqs.length; j++)
          bEls.push(TX(g, b.x + 135, 206 + j * 20, b.eqs[j], { "font-size": 12, fill: C.ink, "text-anchor": "middle", "font-family": "monospace", opacity: 0 }));
        for (j = 0; j < b.notes.length; j++)
          bEls.push(TX(g, b.x + 135, b.noteY + j * 18, b.notes[j], { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }

      var strip = S("rect", { x: 120, y: 322, width: 720, height: 40, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g);
      var stripTx = TX(g, 480, 348, "Discriminators: MPD (2D periodic reshapes) + MRD (multi-resolution STFTs)", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 390, "AdamW lr 2e-4 · batch 16 · 1M iters per network · LibriTTS 24 kHz", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });

      var els = bEls.concat([strip, stripTx, note]);
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "discriminators" },
        { x: 480, c: C.blue, label: "loss terms" },
        { x: 760, c: C.orange, label: "training iters" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.05, 0, 1));
          ctr.set(["2", "3", (2 * e).toFixed(1) + "M"]);
        }
      };
    });

  /* ============ scene 5 — Table 1: best periodicity & V/UV F1, MOS ties BigVGAN ============ */
  step("Vocos posts the best V/UV F1 and lowest periodicity of every model - the buzz metric is minimized.",
    "Table 1: periodicity 0.101 (HiFi-GAN 0.129, iSTFTNet 0.141); MOS 3.62 ≈ BigVGAN 3.64 (p > 0.05).",
    function (g) {
      TX(g, 480, 118, "Periodicity metric: the buzz is gone", { "font-size": 16, "text-anchor": "middle", fill: C.sub, opacity: 0 });

      var data = [
        { m: "HiFi-GAN", v: 0.129, c: C.red },
        { m: "iSTFTNet", v: 0.141, c: C.red },
        { m: "BigVGAN", v: 0.108, c: C.orange },
        { m: "Vocos", v: 0.101, c: C.teal }
      ];
      var base = 330, maxH = 150, maxV = 0.15, i;
      var rects = [], vls = [], mls = [];
      for (i = 0; i < data.length; i++) {
        var d = data[i], cx = 170 + i * 220, h = d.v / maxV * maxH;
        rects.push(S("rect", { x: cx - 50, y: base, width: 100, height: 0, rx: 4, fill: d.c, opacity: 0.9 }, g));
        vls.push(TX(g, cx, base - h - 10, d.v.toFixed(3), { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: d.c, opacity: 0 }));
        mls.push(TX(g, cx, base + 24, d.m, { "font-size": 14, "text-anchor": "middle", fill: i === 3 ? C.teal : C.sub, "font-weight": i === 3 ? 700 : 400, opacity: 0 }));
      }
      var note = TX(g, 480, 386, "lower is better (Table 1) - periodicity measures periodic buzz", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });

      var els = vls.concat(mls); els.push(note);
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "Vocos periodicity ↓" },
        { x: 480, c: C.teal, label: "Vocos V/UV F1 ↑" },
        { x: 760, c: C.ink, label: "MOS (BigVGAN 3.64)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.06, 0, 1));
          for (k = 0; k < rects.length; k++) {
            var h = data[k].v / maxV * maxH * e;
            rects[k].setAttribute("height", h.toFixed(1));
            rects[k].setAttribute("y", (base - h).toFixed(1));
          }
          ctr.set([(0.101 * e).toFixed(3), (0.9582 * e).toFixed(4), (3.62 * e).toFixed(2)]);
        }
      };
    });

  /* ============ scene 6 — Table 6: speed, one iSTFT instead of hundreds of convs ============ */
  step("One iSTFT instead of hundreds of transposed convs: 6697x real-time on a GPU.",
    "Table 6: Vocos xRT 6696.52 vs HiFi-GAN 495.54, BigVGAN 98.61, iSTFTNet 1045.94 (A100, batch 16x1 s).",
    function (g) {
      TX(g, 480, 118, "xRT — seconds of audio per second of compute (log scale)", { "font-size": 16, "text-anchor": "middle", fill: C.sub, opacity: 0 });

      var gridY = [283.3, 226.7, 170], gridL = ["100", "1000", "10000"], gridEls = [], i;
      for (i = 0; i < 3; i++) {
        gridEls.push(S("line", { x1: 60, y1: gridY[i], x2: 920, y2: gridY[i], stroke: C.line, "stroke-dasharray": "4 4", opacity: 0 }, g));
        gridEls.push(TX(g, 52, gridY[i] + 4, gridL[i], { "font-size": 12, "text-anchor": "end", fill: C.dim, opacity: 0 }));
      }

      var data = [
        { m: "BigVGAN", v: 98.61, lab: "98.6", c: C.red },
        { m: "HiFi-GAN", v: 495.54, lab: "496", c: C.red },
        { m: "iSTFTNet", v: 1045.94, lab: "1046", c: C.orange },
        { m: "Vocos", v: 6696.52, lab: "6697", c: C.teal }
      ];
      var base = 340, maxH = 170, rects = [], vls = [], mls = [];
      function hOf(v) { return (Math.log(v) / Math.LN10 - 1) / 3 * maxH; }
      for (i = 0; i < data.length; i++) {
        var d = data[i], cx = 150 + i * 230, h = hOf(d.v);
        rects.push(S("rect", { x: cx - 55, y: base, width: 110, height: 0, rx: 4, fill: d.c, opacity: i === 3 ? 1 : 0.85 }, g));
        vls.push(TX(g, cx, base - h - 10, d.lab, { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: d.c, opacity: 0 }));
        mls.push(TX(g, cx, base + 24, d.m, { "font-size": 14, "text-anchor": "middle", fill: i === 3 ? C.teal : C.sub, "font-weight": i === 3 ? 700 : 400, opacity: 0 }));
      }
      var note = TX(g, 480, 392, "≈ 13× HiFi-GAN · ≈ 70× BigVGAN — unoptimized PyTorch, A100 + EPYC 7542", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });

      var els = gridEls.concat(vls).concat(mls); els.push(note);
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "Vocos xRT (GPU)" },
        { x: 480, c: C.blue, label: "vs HiFi-GAN" },
        { x: 720, c: C.orange, label: "vs BigVGAN" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.06, 0, 1));
          for (k = 0; k < rects.length; k++) {
            var h = hOf(data[k].v) * e;
            rects[k].setAttribute("height", h.toFixed(1));
            rects[k].setAttribute("y", (base - h).toFixed(1));
          }
          ctr.set([Math.round(6697 * e) + "", Math.round(13 * e) + "×", Math.round(70 * e) + "×"]);
        }
      };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    el.style.position = "relative";

    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;" +
      "font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", preserveAspectRatio: "xMidYMid meet" });
    svg.style.display = "block";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);

    TX(svg, 40, 54, "Vocos: skip the time domain", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Predict the STFT instead of the waveform — one inverse FFT does the upsampling.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 0, y1: 496, x2: 960, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, update: function (t) { api.update(t); }, st: st };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0b0e12;border-top:1px solid " + C.line + ";";
    var btnCss = "background:#141b23;color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var prevB = document.createElement("button"); prevB.textContent = "Prev"; prevB.style.cssText = btnCss;
    var playB = document.createElement("button"); playB.textContent = "Pause"; playB.style.cssText = btnCss;
    var nextB = document.createElement("button"); nextB.textContent = "Next"; nextB.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;padding:0 8px;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);

    var state = { idx: 0, t: 0, playing: true, last: 0, raf: 0 };
    var qStep = parseInt(new URLSearchParams(location.search).get("step") || "0", 10);
    if (qStep > 0) { state.idx = clamp(qStep - 1, 0, scenes.length - 1); state.t = 1; state.playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      state.t = 1; state.playing = false;
    }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === state.idx ? "inline" : "none");
      scenes[state.idx].update(clamp(state.t, 0, 1));
      footerTx.textContent = scenes[state.idx].st.footer;
      capTx.textContent = scenes[state.idx].st.caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      playB.textContent = state.playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last; state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }
    prevB.addEventListener("click", function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); });
    nextB.addEventListener("click", function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); });
    playB.addEventListener("click", function () { state.playing = !state.playing; render(); });
    state.raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () { cancelAnimationFrame(state.raf); el.innerHTML = ""; };
  }

  window.PaperAnim = { mount: mount };
})();