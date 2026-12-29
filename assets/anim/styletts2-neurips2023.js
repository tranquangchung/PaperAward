/* StyleTTS 2 — Style diffusion + GAN training beats human recordings (NeurIPS 2023).
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/styletts2-neurips2023.js"></script>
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
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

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

  /* ============ scene 1 — the gap: GAN TTS is fast but robotic, diffusion TTS is slow ============ */
  step("GAN TTS is fast but robotic; diffusion TTS is expressive but slow. StyleTTS 2 wants both.",
    "Table 2: VITS MOS 3.34 vs human 3.81. Table 4: diffusion TTS RTF 0.077-0.145 vs StyleTTS 2 0.0185.",
    function (g) {
      S("line", { x1: 480, y1: 118, x2: 480, y2: 340, stroke: C.line, "stroke-width": 1 }, g);
      var tL = TX(g, 250, 132, "GAN TTS (VITS, HiFi-GAN)", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var L = [
        { y: 172, t: "one-shot GAN decoding - fast" },
        { y: 204, t: "RTF ~ 0.06 (Table 4)" },
        { y: 236, t: "but MOS only 3.34 on LJSpeech" },
        { y: 268, t: "flat prosody, robotic delivery" }
      ], lEls = [], i;
      for (i = 0; i < L.length; i++) lEls.push(TX(g, 250, L[i].y, L[i].t, { "font-size": 15, fill: i === 2 ? C.red : C.sub, "text-anchor": "middle", opacity: 0 }));

      var tR = TX(g, 710, 132, "Diffusion TTS (Grad-TTS, ProDiff)", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var R = [
        { y: 172, t: "iterative denoising - expressive" },
        { y: 204, t: "but RTF 0.077 - 0.145 (Table 4)" },
        { y: 236, t: "many sampling steps per utterance" },
        { y: 268, t: "slow for real-time use" }
      ], rEls = [];
      for (i = 0; i < R.length; i++) rEls.push(TX(g, 710, R[i].y, R[i].t, { "font-size": 15, fill: i === 1 ? C.orange : C.sub, "text-anchor": "middle", opacity: 0 }));

      var strip = S("rect", { x: 120, y: 352, width: 720, height: 40, rx: 8, fill: "#12211d", stroke: C.teal, opacity: 0 }, g);
      var stripTx = TX(g, 480, 378, "StyleTTS 2: GAN speed + diffusion expression - CMOS +0.28 over human recordings.", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 });

      var els = [tL, tR].concat(lEls).concat(rEls); els.push(strip); els.push(stripTx);
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "VITS MOS (LJSpeech)" },
        { x: 720, c: C.orange, label: "ProDiff RTF" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.05, 0, 1));
          ctr.set([(3.34 * e).toFixed(2), (0.1454 * e).toFixed(4)]);
        }
      };
    });

  /* ============ scene 2 — the pipeline ============ */
  step("One pipeline: text encoders feed a 3-step style diffusion; a style predictor sets prosody; a GAN decodes.",
    "Style vector s and speaker embedding c are 256-d; max phoneme duration L = 50 frames = 1.25 s.",
    function (g) {
      /* row 1: t -> T -> B -> V */
      var boxes = [
        { x: 55, w: 50, t: "t", c: C.line, sub: "" },
        { x: 150, w: 150, t: "T: text enc", c: C.line, sub: "h_text" },
        { x: 345, w: 175, t: "B: PL-BERT", c: C.line, sub: "h_bert" },
        { x: 565, w: 195, t: "V: diffusion", c: C.teal, sub: "s (256-d)" }
      ];
      var bEls = [], i;
      for (i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        bEls.push(S("rect", { x: b.x, y: 148, width: b.w, height: 44, rx: 6, fill: i === 3 ? "#12211d" : "#141b23", stroke: b.c, "stroke-width": i === 3 ? 2 : 1, opacity: 0 }, g));
        bEls.push(TX(g, b.x + b.w / 2, 168, b.t, { "font-size": 13, fill: i === 3 ? C.teal : C.ink, "text-anchor": "middle", "font-family": "monospace", opacity: 0 }));
        if (b.sub) bEls.push(TX(g, b.x + b.w / 2, 185, b.sub, { "font-size": 12, fill: C.dim, "text-anchor": "middle", "font-family": "monospace", opacity: 0 }));
      }
      var ar1 = [TX(g, 127, 176, "->", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 }),
                 TX(g, 322, 176, "->", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 }),
                 TX(g, 542, 176, "->", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 })];

      /* vertical: V down to P; h_text down to HiFi-GAN */
      var vd1 = S("line", { x1: 662, y1: 192, x2: 662, y2: 272, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g);
      var vd1t = TX(g, 672, 238, "s", { "font-size": 13, fill: C.dim, opacity: 0 });
      var vd2 = S("line", { x1: 225, y1: 192, x2: 225, y2: 272, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g);
      var vd2t = TX(g, 235, 238, "h_text", { "font-size": 12, fill: C.dim, opacity: 0 });

      /* row 2 (right to left): P -> upsampler -> HiFi-GAN -> wav */
      var r2 = [
        { x: 565, w: 195, t: "P: predictor", sub: "d, p-hat, n-hat" },
        { x: 330, w: 195, t: "upsampler", sub: "a_pred" },
        { x: 115, w: 175, t: "HiFi-GAN", sub: "waveform" }
      ];
      for (i = 0; i < r2.length; i++) {
        var r = r2[i];
        bEls.push(S("rect", { x: r.x, y: 276, width: r.w, height: 44, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        bEls.push(TX(g, r.x + r.w / 2, 296, r.t, { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-family": "monospace", opacity: 0 }));
        bEls.push(TX(g, r.x + r.w / 2, 313, r.sub, { "font-size": 12, fill: C.dim, "text-anchor": "middle", "font-family": "monospace", opacity: 0 }));
      }
      ar1.push(TX(g, 545, 304, "<-", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      ar1.push(TX(g, 310, 304, "<-", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      var wv = S("polyline", { points: wavePath(120, 322, 165, 26), fill: "none", stroke: C.teal, "stroke-width": 1.3, opacity: 0 }, g);

      var note = TX(g, 480, 372, "Trained end-to-end by D_SLM: a CNN head on frozen WavLM (12 layers, 94k h) judges 3-6 s clips.", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });

      var els = bEls.concat(ar1); els.push(vd1); els.push(vd1t); els.push(vd2); els.push(vd2t); els.push(wv); els.push(note);
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "style vector dim" },
        { x: 720, c: C.orange, label: "max phoneme dur (s)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.04, 0, 1));
          ctr.set([String(Math.round(256 * e)), (1.25 * e).toFixed(2)]);
        }
      };
    });

  /* ============ scene 3 — style diffusion in 3 steps ============ */
  step("A diffusion model samples the whole style vector s from noise in just 3 ODE steps.",
    "Eq. 4 ODE with DPM-2: sigma 3 -> 0.0001, rho = 9; 3 steps cost about a 9-layer transformer forward pass.",
    function (g) {
      TX(g, 280, 122, "Noise -> style vector s", { "font-size": 16, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var nodes = [
        { cx: 105, r: 36, lab: "noise" },
        { cx: 215, r: 27, lab: "step 1" },
        { cx: 320, r: 18, lab: "step 2" },
        { cx: 420, r: 11, lab: "s" }
      ];
      var nEls = [], i, j;
      for (i = 0; i < nodes.length; i++) {
        var nd = nodes[i], last = i === 3;
        nEls.push(S("circle", { cx: nd.cx, cy: 230, r: nd.r, fill: last ? "#12211d" : "#141b23", stroke: last ? C.teal : C.line, "stroke-width": last ? 2 : 1.5, opacity: 0 }, g));
        if (!last) {
          var rnd = mulberry32(7 + i * 13), pts = [];
          for (j = 0; j <= 14; j++) {
            var a = rnd() * Math.PI * 2, rr = rnd() * (nd.r - 6);
            pts.push((nd.cx + rr * Math.cos(a)).toFixed(1) + "," + (230 + rr * Math.sin(a)).toFixed(1));
          }
          nEls.push(S("polyline", { points: pts.join(" "), fill: "none", stroke: C.dim, "stroke-width": 1, opacity: 0 }, g));
        }
        nEls.push(TX(g, nd.cx, 292, nd.lab, { "font-size": 13, fill: last ? C.teal : C.dim, "text-anchor": "middle", opacity: 0 }));
        if (i < 3) nEls.push(TX(g, nd.cx + 52, 224, "->", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      var sch = TX(g, 280, 340, "sigma: 3 -> 0.0001   |   rho = 9   |   solver: DPM-2", { "font-size": 14, "text-anchor": "middle", fill: C.sub, "font-family": "monospace", opacity: 0 });
      var eq4 = TX(g, 280, 368, "ds/dsigma = (s - K(s; t, sigma)) / sigma    (Eq. 4)", { "font-size": 13, "text-anchor": "middle", fill: C.dim, "font-family": "monospace", opacity: 0 });

      var f = [
        { y: 152, t: "V conditions on h_bert,", c: C.sub },
        { y: 176, t: "noisy s and sigma", c: C.sub },
        { y: 216, t: "3 steps ~= a 9-layer", c: C.ink },
        { y: 240, t: "transformer pass", c: C.ink },
        { y: 280, t: "multispeaker: speaker emb.", c: C.sub },
        { y: 304, t: "c = E(x_ref) via adaptive", c: C.sub },
        { y: 328, t: "LayerNorm into V", c: C.sub }
      ];
      var fEls = [], i2;
      for (i2 = 0; i2 < f.length; i2++) fEls.push(TX(g, 720, f[i2].y, f[i2].t, { "font-size": 15, fill: f[i2].c, "text-anchor": "middle", opacity: 0 }));

      var els = nEls.concat([sch, eq4]).concat(fEls);
      var ctr = makeCounters(g, [
        { x: 620, c: C.teal, label: "sampling steps" },
        { x: 850, c: C.orange, label: "w/o diffusion (CMOS)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.045, 0, 1));
          ctr.set([String(Math.round(3 * e)), (-0.46 * e).toFixed(2)]);
        }
      };
    });

  /* ============ scene 4 — differentiable duration via Gaussian convolution ============ */
  step("Durations become a soft PMF convolved with a Gaussian, so gradients reach the duration predictor.",
    "q[k,i] = P(d >= k); delta -> Gaussian (sigma = 1.5); a_pred = softmax over phonemes (Eqs. 8-10).",
    function (g) {
      TX(g, 480, 120, "From predicted durations to a differentiable alignment", { "font-size": 16, "text-anchor": "middle", fill: C.sub, opacity: 0 });

      var pEls = [];
      function panel(x0, title) {
        pEls.push(S("rect", { x: x0, y: 140, width: 260, height: 104, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        pEls.push(TX(g, x0 + 130, 268, title, { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      }
      panel(60, "q[:, i] = P(d >= k)");
      panel(350, "Gaussian N (sigma = 1.5)");
      panel(640, "convolve -> softmax");

      /* (a) staircase: q starts at 1, steps down at the true duration */
      var stPts = [], k;
      stPts.push("80,158");
      for (k = 1; k <= 7; k++) {
        stPts.push((80 + k * 26) + "," + (158 + (k - 1) * 11));
        stPts.push((80 + k * 26) + "," + (158 + k * 11));
      }
      var st = S("polyline", { points: stPts.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);

      /* (b) Gaussian bell */
      function bell(cx, cy, sx, amp, col) {
        var pts = [], i, n = 40;
        for (i = 0; i <= n; i++) {
          var x = cx - 3 * sx + (6 * sx) * i / n;
          var y = cy - amp * Math.exp(-Math.pow(x - cx, 2) / (2 * sx * sx));
          pts.push(x.toFixed(1) + "," + y.toFixed(1));
        }
        return S("polyline", { points: pts.join(" "), fill: "none", stroke: col, "stroke-width": 2, opacity: 0 }, g);
      }
      var bl = bell(480, 232, 20, 66, C.orange);
      var cv = bell(770, 234, 30, 70, C.teal);
      var axA = S("line", { x1: 76, y1: 236, x2: 300, y2: 236, stroke: C.line, opacity: 0 }, g);
      var axB = S("line", { x1: 366, y1: 236, x2: 594, y2: 236, stroke: C.line, opacity: 0 }, g);
      var axC = S("line", { x1: 656, y1: 238, x2: 884, y2: 238, stroke: C.line, opacity: 0 }, g);

      var eqs = [
        { y: 302, t: "ell_i = sum_k d_pred[k]           (Eq. 8)", c: C.ink },
        { y: 326, t: "f_a_i[n] = sum_k q[k,i] N_l(n - k)  (Eq. 9)", c: C.ink },
        { y: 350, t: "a_pred = softmax_i( f_a_i )        (Eq. 10)", c: C.ink },
        { y: 378, t: "no attention, no soft-DTW: stable under adversarial training", c: C.dim }
      ];
      var eEls = [], i;
      for (i = 0; i < eqs.length; i++) eEls.push(TX(g, 480, eqs[i].y, eqs[i].t, { "font-size": 14, "text-anchor": "middle", fill: eqs[i].c, "font-family": "monospace", opacity: 0 }));

      var els = pEls.concat([st, bl, cv, axA, axB, axC]).concat(eEls);
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "max phoneme dur (s)" },
        { x: 720, c: C.orange, label: "w/o upsampler (CMOS)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k2;
          for (k2 = 0; k2 < els.length; k2++) els[k2].setAttribute("opacity", clamp(e * 2.2 - k2 * 0.05, 0, 1));
          ctr.set([(1.25 * e).toFixed(2), (-0.21 * e).toFixed(2)]);
        }
      };
    });

  /* ============ scene 5 — frozen WavLM discriminator ============ */
  step("A frozen WavLM plus a small CNN head judges real vs generated speech - its features define the loss.",
    "L_slm is minimax (Eq. 5); the optimal D matches WavLM-space densities P_W(T) = P_W(G) (Eq. 6).",
    function (g) {
      var lR = TX(g, 210, 144, "real x - human recording", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var bR = S("rect", { x: 70, y: 150, width: 280, height: 56, rx: 6, fill: "#0b0f14", stroke: C.red, opacity: 0 }, g);
      var wR = S("polyline", { points: wavePath(76, 150, 268, 56), fill: "none", stroke: C.red, "stroke-width": 1.4, opacity: 0 }, g);
      var lG = TX(g, 210, 246, "G(t) - generated speech", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var bG = S("rect", { x: 70, y: 252, width: 280, height: 56, rx: 6, fill: "#0b0f14", stroke: C.teal, opacity: 0 }, g);
      var wG = S("polyline", { points: wavePath(76, 252, 268, 56), fill: "none", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g);

      var arR = S("line", { x1: 352, y1: 178, x2: 442, y2: 212, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g);
      var arG = S("line", { x1: 352, y1: 280, x2: 442, y2: 248, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g);

      var bD = S("rect", { x: 445, y: 192, width: 205, height: 76, rx: 8, fill: "#12211d", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var tD = TX(g, 547, 218, "D_SLM = C o W", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.teal, "font-family": "monospace", opacity: 0 });
      var sD1 = TX(g, 547, 240, "frozen WavLM, 12 layers", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var sD2 = TX(g, 547, 258, "94k h pretraining, 16 kHz in", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });

      var f = [
        { y: 152, t: "L_slm = min_G max_D   (Eq. 5)", c: C.ink },
        { y: 176, t: "E[log D(x)] + E[log(1 - D(G(t)))]", c: C.ink },
        { y: 216, t: "D*(x) = P_T / (P_T + P_G) (Eq. 6)", c: C.ink },
        { y: 258, t: "at G*: WavLM-space densities match:", c: C.sub },
        { y: 282, t: "P_W(T) = P_W(G)", c: C.teal },
        { y: 322, t: "generator loss needs no ground truth -", c: C.sub },
        { y: 346, t: "so OOD texts train it too", c: C.sub }
      ];
      var fEls = [], i;
      for (i = 0; i < f.length; i++) fEls.push(TX(g, 790, f[i].y, f[i].t, { "font-size": 13, "text-anchor": "middle", fill: f[i].c, "font-family": i < 3 ? "monospace" : "inherit", opacity: 0 }));

      var els = [lR, bR, wR, lG, bG, wG, arR, arG, bD, tD, sD1, sD2].concat(fEls);
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "WavLM pretrain hours" },
        { x: 720, c: C.orange, label: "w/o SLM adv (CMOS)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.045, 0, 1));
          ctr.set([Math.round(94 * e) + "k", (-0.32 * e).toFixed(2)]);
        }
      };
    });

  /* ============ scene 6 — ablations (Table 5): every piece earns its place ============ */
  step("Ablations: removing style diffusion costs the most (-0.46 CMOS); every component matters.",
    "Table 5: CMOS-N on OOD texts vs full StyleTTS 2 - negative means the ablated model sounds worse.",
    function (g) {
      TX(g, 480, 120, "What happens when you remove each piece? (CMOS-N, OOD texts)", { "font-size": 16, "text-anchor": "middle", fill: C.sub, opacity: 0 });

      var data = [
        { m: "w/o style diffusion", v: -0.46, c: C.red },
        { m: "w/o prosodic style encoder", v: -0.35, c: C.orange },
        { m: "w/o SLM adversarial training", v: -0.32, c: C.orange },
        { m: "w/o differentiable upsampler", v: -0.21, c: C.orange },
        { m: "w/o OOD texts in training", v: -0.15, c: C.orange }
      ];
      var zeroX = 830, maxW = 420, maxV = 0.46;
      var axis = S("line", { x1: zeroX, y1: 140, x2: zeroX, y2: 384, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g);
      var zTx = TX(g, zeroX, 400, "0", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var rects = [], mls = [], vls = [], i;
      for (i = 0; i < data.length; i++) {
        var d = data[i], y = 150 + i * 50, w = Math.abs(d.v) / maxV * maxW;
        rects.push(S("rect", { x: zeroX - w, y: y, width: w, height: 26, rx: 4, fill: d.c, opacity: 0.85 }, g));
        mls.push(TX(g, 60, y + 18, d.m, { "font-size": 15, fill: i === 0 ? C.ink : C.sub, "font-weight": i === 0 ? 700 : 400, opacity: 0 }));
        vls.push(TX(g, zeroX - w - 10, y + 18, d.v.toFixed(2), { "font-size": 15, "font-weight": 700, "text-anchor": "end", fill: d.c, opacity: 0 }));
      }
      var note = TX(g, 60, 388, "longer bar = bigger quality loss without that piece", { "font-size": 13, fill: C.dim, opacity: 0 });

      var els = [axis, zTx, note].concat(mls).concat(vls);
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "worst: no diffusion" },
        { x: 720, c: C.ink, label: "reference: full model" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.05, 0, 1));
          for (k = 0; k < rects.length; k++) {
            var w = Math.abs(data[k].v) / maxV * maxW * e;
            rects[k].setAttribute("width", w.toFixed(1));
            rects[k].setAttribute("x", (zeroX - w).toFixed(1));
          }
          ctr.set([(-0.46 * e).toFixed(2), "0.00"]);
        }
      };
    });

  /* ============ scene 7 — headline: MOS beyond human recordings ============ */
  step("On LJSpeech, StyleTTS 2 scores MOS 3.83 - above the 3.81 of human recordings - at RTF 0.0185.",
    "Table 2: StyleTTS 2 3.83 vs human 3.81, JETS 3.57, VITS 3.34; Table 4: RTF 0.0185 vs 0.0599 for VITS (about 3.2x faster).",
    function (g) {
      TX(g, 480, 118, "LJSpeech in-distribution MOS (Table 2)", { "font-size": 16, "text-anchor": "middle", fill: C.sub, opacity: 0 });

      var data = [
        { m: "VITS", v: 3.34, c: C.red },
        { m: "JETS", v: 3.57, c: C.orange },
        { m: "Human", v: 3.81, c: C.ink },
        { m: "StyleTTS 2", v: 3.83, c: C.teal }
      ];
      var base = 370, maxH = 180, i;
      function hOf(v) { return (v - 3.0) * maxH; }
      var gridEls = [], gl = [3.5, 4.0];
      for (i = 0; i < gl.length; i++) {
        var gy = base - hOf(gl[i]);
        gridEls.push(S("line", { x1: 60, y1: gy, x2: 920, y2: gy, stroke: C.line, "stroke-dasharray": "4 4", opacity: 0 }, g));
        gridEls.push(TX(g, 52, gy + 4, gl[i].toFixed(1), { "font-size": 12, "text-anchor": "end", fill: C.dim, opacity: 0 }));
      }
      var rects = [], vls = [], mls = [];
      for (i = 0; i < data.length; i++) {
        var d = data[i], cx = 170 + i * 220, h = hOf(d.v);
        rects.push(S("rect", { x: cx - 50, y: base, width: 100, height: 0, rx: 4, fill: d.c, opacity: i === 3 ? 1 : 0.85 }, g));
        vls.push(TX(g, cx, base - h - 10, d.v.toFixed(2), { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: d.c, opacity: 0 }));
        mls.push(TX(g, cx, base + 24, d.m, { "font-size": 14, "text-anchor": "middle", fill: i === 3 ? C.teal : C.sub, "font-weight": i === 3 ? 700 : 400, opacity: 0 }));
      }

      var els = gridEls.concat(vls).concat(mls);
      var ctr = makeCounters(g, [
        { x: 140, c: C.teal, label: "LJSpeech MOS" },
        { x: 380, c: C.ink, label: "human MOS" },
        { x: 620, c: C.teal, label: "CMOS vs human" },
        { x: 850, c: C.blue, label: "RTF (Table 4)" }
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
          ctr.set([(3.83 * e).toFixed(2), (3.81 * e).toFixed(2), "+" + (0.28 * e).toFixed(2), (0.0185 * e).toFixed(4)]);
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

    TX(svg, 40, 54, "StyleTTS 2: diffusion style, GAN voice", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "3-step style diffusion + differentiable durations: a GAN TTS that beats human recordings.", { "font-size": 17, fill: C.sub });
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