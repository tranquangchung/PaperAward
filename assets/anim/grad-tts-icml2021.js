/* Grad-TTS — a diffusion probabilistic model for text-to-speech (ICML 2021).
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/grad-tts-icml2021.js"></script>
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

  /* speech-like waveform: deterministic sum of sines + envelope */
  function waveY(x) {
    var u = x / 880;
    var env = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.7);
    var v = Math.sin(u * 47) * 0.55 + Math.sin(u * 111 + 1.3) * 0.3 +
            Math.sin(u * 233 + 4.1) * 0.25 + Math.sin(u * 29 + 0.7) * 0.35;
    return v * env;
  }

  /* draw a mel-like spectrogram patch: vertical bars whose "cleanliness"
     controls how much random noise is mixed into a smooth speech envelope. */
  function drawMel(g, x, y, w, h, clean, seed, color) {
    var rnd = mulberry32(seed), cols = 26, cw = w / cols, i;
    S("rect", { x: x, y: y, width: w, height: h, rx: 4, fill: "#0b0f14", stroke: C.line }, g);
    for (i = 0; i < cols; i++) {
      var u = i / cols;
      var env = 0.3 + 0.7 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.6);
      var harm = 0.5 + 0.5 * Math.sin(u * 22 + seed);
      var base = clean * (env * (0.55 + 0.45 * harm));
      var noiseAmp = (1 - clean) * (rnd() * 0.9);
      var v = clamp(base + noiseAmp, 0.04, 1);
      var bh = v * (h - 12);
      S("rect", {
        x: x + 4 + i * cw, y: y + h - 6 - bh, width: Math.max(1.5, cw - 1.5), height: bh,
        fill: color, opacity: 0.35 + 0.6 * clean
      }, g);
    }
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

  /* ============ scene 1 — the 2020 landscape: AR quality vs non-AR speed ============ */
  step("Two existing families: autoregressive Tacotron2 sounds best but is slow; Glow-TTS is fast but robotic.",
    "Tacotron2 MOS 4.32 slow · Glow-TTS MOS 4.11, RTF 0.008 robotic · diffusion needs many steps",
    function (g) {
      S("line", { x1: 480, y1: 118, x2: 480, y2: 340, stroke: C.line, "stroke-width": 1 }, g);
      var tL = TX(g, 250, 132, "Autoregressive: Tacotron2", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var L = [
        { y: 176, t: "natural, expressive speech" },
        { y: 214, t: "but slow to train, unstable" },
        { y: 252, t: "skips / repeats words" }
      ], lEls = [], i;
      for (i = 0; i < L.length; i++) lEls.push(TX(g, 250, L[i].y, L[i].t, { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      lEls.push(TX(g, 250, 300, "MOS 4.32", { "font-size": 22, "font-weight": 800, fill: C.blue, "text-anchor": "middle", opacity: 0 }));

      var tR = TX(g, 710, 132, "Non-autoregressive: Glow-TTS", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var R = [
        { y: 176, t: "fast (RTF 0.008) & robust" },
        { y: 214, t: "but sounds robotic" },
        { y: 252, t: "wrong word stress ~1/4" }
      ], rEls = [];
      for (i = 0; i < R.length; i++) rEls.push(TX(g, 710, R[i].y, R[i].t, { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      rEls.push(TX(g, 710, 300, "MOS 4.11", { "font-size": 22, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 }));

      var strip = S("rect", { x: 120, y: 356, width: 720, height: 40, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g);
      var stripTx = TX(g, 480, 382, "Diffusion models generate from pure noise N(0, I) — needing many solver steps.", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 });

      var els = lEls.concat(rEls); els.push(tL); els.push(tR); els.push(strip); els.push(stripTx);
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "Tacotron2 MOS" },
        { x: 480, c: C.orange, label: "Glow-TTS MOS" },
        { x: 760, c: C.teal, label: "Glow-TTS RTF" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.06, 0, 1));
          ctr.set(["4.32", "4.11", "0.008"]);
        }
      };
    });

  /* ============ scene 2 — generalized diffusion: drift toward mu, not zero ============ */
  step("The key idea: re-center the forward diffusion on mu (the encoder output), so the terminal law is N(mu, Sigma).",
    "Forward SDE drifts data toward mu while injecting noise; X_t converges to N(mu, Sigma), not N(0, I).",
    function (g) {
      var ttl2 = TX(g, 480, 118, "Generalized forward diffusion (Eq. 2)", { "font-size": 16, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var f = TX(g, 480, 156, "dX_t  =  1/2 · Sigma^-1 (mu - X_t) · beta_t dt  +  sqrt(beta_t) · dW_t", { "font-size": 17, "text-anchor": "middle", fill: C.ink, "font-family": "monospace", opacity: 0 });

      /* left panel: standard diffusion */
      var lp = S("rect", { x: 70, y: 186, width: 380, height: 150, rx: 10, fill: "#141b23", stroke: C.line, opacity: 0 }, g);
      var lt = TX(g, 260, 216, "Standard diffusion", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var l1 = TX(g, 260, 250, "data  ->  N(0, I)", { "font-size": 16, fill: C.sub, "text-anchor": "middle", "font-family": "monospace", opacity: 0 });
      var l2 = TX(g, 260, 284, "pure-noise start", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var l3 = TX(g, 260, 312, "-> many reverse steps", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });

      /* right panel: Grad-TTS */
      var rp = S("rect", { x: 510, y: 186, width: 380, height: 150, rx: 10, fill: "#12211d", stroke: C.teal, opacity: 0 }, g);
      var rt = TX(g, 700, 216, "Grad-TTS diffusion", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var r1 = TX(g, 700, 250, "data  ->  N(mu, Sigma)", { "font-size": 16, fill: C.sub, "text-anchor": "middle", "font-family": "monospace", opacity: 0 });
      var r2 = TX(g, 700, 284, "mu-anchored start", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var r3 = TX(g, 700, 312, "-> few reverse steps", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });

      var note = TX(g, 480, 372, "mu = frame-aligned encoder output = already a noisy copy of the target mel-spectrogram.", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 480, 396, "Here Sigma = I (simplified) and time horizon T = 1.", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });

      var els = [ttl2, f, lp, lt, l1, l2, l3, rp, rt, r1, r2, r3, note, note2];
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "Sigma (terminal cov.)" },
        { x: 480, c: C.blue, label: "T (horizon)" },
        { x: 760, c: C.orange, label: "terminal mean" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.0 - k * 0.05, 0, 1));
          ctr.set(["I", "1", "mu"]);
        }
      };
    });

  /* ============ scene 3 — reverse ODE: denoise backwards from N(mu, tau^-1 I) ============ */
  step("Inference: sample X_T ~ N(mu, tau^-1 I), then solve the reverse ODE backwards with Euler in N steps.",
    "Reverse ODE (Eq. 13) with s_theta = U-Net conditioned on mu; N is an inference-time dial (4, 10, 100, 1000).",
    function (g) {
      TX(g, 480, 116, "Reverse ODE (Eq. 13), solved backwards", { "font-size": 16, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var f = TX(g, 480, 152, "dX_t  =  1/2 · ( mu - X_t - s_theta(X_t, mu, t) ) · beta_t dt", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-family": "monospace", opacity: 0 });

      /* trajectory of mel patches: noise (left) -> clean (right) */
      var panels = [], labels = ["t = T", "", "", "", "t = 0"], i;
      var pw = 150, gap = 22, x0 = 62, py = 182, ph = 118;
      for (i = 0; i < 5; i++) {
        var clean = i / 4;
        var pg = S("g", { opacity: 0 }, g);
        drawMel(pg, x0 + i * (pw + gap), py, pw, ph, clean, 500 + i * 31, clean > 0.6 ? C.teal : C.blue);
        panels.push(pg);
        TX(g, x0 + i * (pw + gap) + pw / 2, py + ph + 22, labels[i], { "font-size": 14, "text-anchor": "middle", fill: i === 0 ? C.red : (i === 4 ? C.teal : C.dim), opacity: 0 });
        if (i < 4) TX(g, x0 + i * (pw + gap) + pw + gap / 2, py + ph / 2 + 5, "->", { "font-size": 18, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      var cap = TX(g, 480, 344, "Each Euler step subtracts the predicted noise; mu anchors where the answer should be.", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var cap2 = TX(g, 480, 372, "s_theta is a U-Net (Ho et al.) with mu concatenated as an extra channel; temperature tau = 1.5.", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });

      var els = [f];
      for (i = 0; i < panels.length; i++) els.push(panels[i]);
      /* arrows + labels were appended to g directly; collect them */
      for (i = 0; i < g.childNodes.length; i++) {
        var nd = g.childNodes[i];
        if (nd.tagName === "text" && els.indexOf(nd) < 0) els.push(nd);
      }
      els.push(cap); els.push(cap2);
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "decoder steps N" },
        { x: 480, c: C.orange, label: "temperature tau" },
        { x: 760, c: C.teal, label: "terminal law" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.0 - k * 0.05, 0, 1));
          ctr.set(["10", "1.5", "N(mu, t^-1 I)"]);
        }
      };
    });

  /* ============ scene 4 — training: three losses alternating with MAS ============ */
  step("Training minimizes three losses; alignment is found by MAS, then frozen while the networks take SGD steps.",
    "L_enc + L_dp + L_diff trained by alternating MAS (find alignment A*) and SGD; ~1.7M iterations.",
    function (g) {
      var ttl4 = TX(g, 480, 116, "Three training losses", { "font-size": 16, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var boxes = [
        { x: 60, c: C.blue, name: "L_enc", eq: "-sum_j log phi(y_j; mu~_A(j), I)", note: "Gaussian NLL -> MSE; keeps mu near target" },
        { x: 360, c: C.orange, name: "L_dp", eq: "MSE( DP(sg[mu~]), d )", note: "log-durations; stop-gradient on input" },
        { x: 660, c: C.teal, name: "L_diff", eq: "|| s_theta + xi/sqrt(lam_t) ||^2", note: "weighted score matching, Eq. 17" }
      ], bEls = [], i, j;
      for (i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        bEls.push(S("rect", { x: b.x, y: 140, width: 250, height: 132, rx: 10, fill: "#141b23", stroke: b.c, "stroke-width": 1.5, opacity: 0 }, g));
        bEls.push(TX(g, b.x + 125, 172, b.name, { "font-size": 20, "font-weight": 800, fill: b.c, "text-anchor": "middle", "font-family": "monospace", opacity: 0 }));
        bEls.push(TX(g, b.x + 125, 210, b.eq, { "font-size": 12, fill: C.ink, "text-anchor": "middle", "font-family": "monospace", opacity: 0 }));
        var words = b.note.split(" "), line = "", lines = [];
        for (j = 0; j < words.length; j++) {
          if ((line + " " + words[j]).trim().length > 26) { lines.push(line.trim()); line = words[j]; }
          else line += " " + words[j];
        }
        lines.push(line.trim());
        for (j = 0; j < lines.length; j++)
          bEls.push(TX(g, b.x + 125, 240 + j * 17, lines[j], { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      /* alternating loop */
      var loopY = 320;
      var loopEls = [
        S("rect", { x: 120, y: loopY, width: 300, height: 44, rx: 8, fill: "#12211d", stroke: C.teal, opacity: 0 }, g),
        TX(g, 270, loopY + 28, "freeze params -> MAS finds A*", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }),
        S("rect", { x: 540, y: loopY, width: 300, height: 44, rx: 8, fill: "#1a1622", stroke: C.blue, opacity: 0 }, g),
        TX(g, 690, loopY + 28, "freeze A* -> SGD on all 3 losses", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }),
        S("path", { d: "M420 " + (loopY + 22) + " L536 " + (loopY + 22), stroke: C.dim, "stroke-width": 2, "marker-end": "", opacity: 0 }, g),
        S("path", { d: "M540 " + (loopY + 34) + " Q480 " + (loopY + 66) + " 424 " + (loopY + 34), stroke: C.dim, "stroke-width": 1.5, fill: "none", "stroke-dasharray": "4 4", opacity: 0 }, g)
      ];
      var repeat = TX(g, 480, loopY + 66, "repeat until convergence", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      loopEls.push(repeat);

      var els = bEls.concat(loopEls); els.unshift(ttl4);
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "losses" },
        { x: 480, c: C.blue, label: "Transformer blocks" },
        { x: 760, c: C.orange, label: "total params" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.0 - k * 0.04, 0, 1));
          ctr.set(["3", "6", "~15m"]);
        }
      };
    });

  /* ============ scene 5 — ablation (Table 1): N(mu,I) beats N(0,I) ============ */
  step("Ablation: starting from N(mu, I) beats a pure-noise model even when that model gets 5x more steps.",
    "Table 1: % rating Grad-TTS-10 better than the N(0,I) model at N steps; sign test p < 0.005.",
    function (g) {
      TX(g, 480, 116, "Grad-TTS-10 rated better than the N(0,I) model, by N", { "font-size": 16, "text-anchor": "middle", fill: C.sub });
      var base = 330, maxH = 150, maxV = 100, bw = 120;
      var data = [
        { cx: 240, v: 93.8, c: C.teal, lab: ["N = 10", "steps from N(0,I)"] },
        { cx: 480, v: 82.3, c: C.blue, lab: ["N = 20", "steps from N(0,I)"] },
        { cx: 720, v: 60.3, c: C.orange, lab: ["N = 50", "steps from N(0,I)"] }
      ];
      var parts = [], k, l;
      for (k = 0; k < data.length; k++) {
        var b = data[k];
        parts.push(S("rect", { x: b.cx - bw / 2, y: base, width: bw, height: 0, rx: 4, fill: b.c, opacity: 0.9 }, g));
        parts.push(TX(g, b.cx, base - 10, b.v.toFixed(1) + "%", { "font-size": 22, "font-weight": 800, "text-anchor": "middle", fill: b.c, opacity: 0 }));
        for (l = 0; l < b.lab.length; l++)
          parts.push(TX(g, b.cx, base + 26 + l * 20, b.lab[l], { "font-size": 13, "text-anchor": "middle", fill: l === 0 ? C.sub : C.dim }));
      }
      parts.push(S("line", { x1: 90, y1: base, x2: 870, y2: base, stroke: C.line, "stroke-width": 1.5 }, g));
      var ctr = makeCounters(g, [
        { x: 220, c: C.teal, label: "better @ N=10" },
        { x: 500, c: C.blue, label: "worse @ N=10" },
        { x: 780, c: C.orange, label: "sign-test p" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k2;
          for (k2 = 0; k2 < data.length; k2++) {
            var h = maxH * (data[k2].v / maxV) * ease(clamp(t * 1.6 - k2 * 0.12, 0, 1));
            parts[k2 * 4].setAttribute("y", base - h);
            parts[k2 * 4].setAttribute("height", h);
            parts[k2 * 4 + 1].setAttribute("y", base - h - 8);
            parts[k2 * 4 + 1].setAttribute("opacity", clamp(t * 2 - k2 * 0.12, 0, 1));
          }
          ctr.set(["93.8%", "0.5%", "< 0.005"]);
        }
      };
    });

  /* ============ scene 6 — headline (Table 2): MOS, 10 steps ~ 1000, near GT ============ */
  step("Headline: ten steps already match a thousand, and Grad-TTS closes on ground-truth naturalness.",
    "Table 2 (LJSpeech MOS, HiFi-GAN vocoder): Grad-TTS-10 4.38 ~ -100; -1000 hits 4.44 vs GT 4.53.",
    function (g) {
      TX(g, 480, 112, "MOS on LJSpeech (higher = more natural)", { "font-size": 16, "text-anchor": "middle", fill: C.sub });
      var base = 336, maxH = 150, maxV = 4.7, bw = 88;
      var data = [
        { cx: 110, v: 3.68, c: C.red, lab: ["FastSpeech", "non-AR"] },
        { cx: 250, v: 4.11, c: C.red, lab: ["Glow-TTS", "flow"] },
        { cx: 390, v: 4.32, c: C.orange, lab: ["Tacotron2", "autoregr."] },
        { cx: 530, v: 4.38, c: C.teal, lab: ["Grad-TTS-10", "diffusion"] },
        { cx: 670, v: 4.44, c: C.teal, lab: ["Grad-TTS-1000", "diffusion"] },
        { cx: 830, v: 4.53, c: C.dim, lab: ["Ground Truth", "human"] }
      ];
      var parts = [], k, l;
      for (k = 0; k < data.length; k++) {
        var b = data[k];
        parts.push(S("rect", { x: b.cx - bw / 2, y: base, width: bw, height: 0, rx: 4, fill: b.c, opacity: 0.92 }, g));
        parts.push(TX(g, b.cx, base - 9, b.v.toFixed(2), { "font-size": 19, "font-weight": 800, "text-anchor": "middle", fill: b.c, opacity: 0 }));
        for (l = 0; l < b.lab.length; l++)
          parts.push(TX(g, b.cx, base + 25 + l * 19, b.lab[l], { "font-size": 12.5, "text-anchor": "middle", fill: l === 0 ? C.sub : C.dim }));
      }
      parts.push(S("line", { x1: 55, y1: base, x2: 905, y2: base, stroke: C.line, "stroke-width": 1.5 }, g));
      /* marker line at GT */
      var gtY = base - maxH * (4.53 / maxV);
      parts.push(S("line", { x1: 55, y1: gtY, x2: 905, y2: gtY, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "5 5", opacity: 0 }));
      var ctr = makeCounters(g, [
        { x: 190, c: C.teal, label: "Grad-TTS-10 MOS" },
        { x: 480, c: C.blue, label: "Grad-TTS-10 RTF" },
        { x: 770, c: C.dim, label: "Ground Truth MOS" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k2;
          parts[parts.length - 1].setAttribute("opacity", clamp(t * 2 - 0.6, 0, 0.8));
          for (k2 = 0; k2 < data.length; k2++) {
            var h = maxH * (data[k2].v / maxV) * ease(clamp(t * 1.5 - k2 * 0.09, 0, 1));
            parts[k2 * 4].setAttribute("y", base - h);
            parts[k2 * 4].setAttribute("height", h);
            parts[k2 * 4 + 1].setAttribute("y", base - h - 8);
            parts[k2 * 4 + 1].setAttribute("opacity", clamp(t * 2 - k2 * 0.09, 0, 1));
          }
          ctr.set(["4.38", "0.033", "4.53"]);
        }
      };
    });

  /* ---------- mount machinery (identical engine to the other animations) ---------- */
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

    TX(svg, 40, 54, "Grad-TTS: denoise toward the answer", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Start the reverse ODE at a noisy copy of the encoder output — ten steps suffice.", { "font-size": 17, fill: C.sub });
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