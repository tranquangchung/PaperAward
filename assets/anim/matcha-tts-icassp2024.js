/* Matcha-TTS (ICASSP 2024, arXiv 2309.03199) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/matcha-tts-icassp2024.js"></script>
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

  /* ============ scene 1 — why diffusion TTS is slow ============ */
  step("Diffusion / flow decoders sound great but integrate an ODE over many solver steps, and cutting steps hurts quality. Matcha-TTS attacks the path, not the step count: optimal-transport paths are straight, so ≤10 steps suffice.",
    "Sections I-II: motivation.",
    function (g) {
      TX(g, 60, 132, "Why are diffusion-based TTS decoders slow?", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var cards = [
        { x: 55, t: "Slow by design", c: C.dim, ln: ["Grad-TTS integrates an SDE", "with dozens of steps; the", "paper's default is 50 NFE"], chip: "Grad-TTS: 50 steps", cc: C.red },
        { x: 288, t: "Curved paths", c: C.blue, ln: ["Gaussian CFM transports along", "curved probability paths; the", "network must learn curvature"], chip: "GCFM-4: MOS 3.57", cc: C.orange },
        { x: 521, t: "Steps hurt quality", c: C.orange, ln: ["Cutting steps hurts Grad-TTS:", "MOS falls 3.49 → 3.20 from", "10 to 4 solver steps"], chip: "GRAD-4: MOS 3.20", cc: C.red },
        { x: 754, t: "Matcha's answer", c: C.teal, ln: ["OT paths are straight lines —", "a constant target field; good", "audio arrives in ≤ 10 NFE"], chip: "MAT-10: MOS 3.84", cc: C.teal }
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
      var note = TX(g, 60, 395, "The recipe change is small: swap the interpolation for the optimal-transport one. The decoder's job stays a plain L2 regression.", { "font-size": 14, fill: C.sub, opacity: 0 });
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

  /* ============ scene 2 — straight OT paths ============ */
  step("Flow matching moves noise x0 to a mel spectrogram x1 along a path φt. Gaussian CFM curves; the optimal-transport (OT) path is a straight line with a constant target field u = x1 − (1−σmin)·x0 — nothing curved to learn.",
    "Section III-B: OT-CFM path and target field.",
    function (g) {
      TX(g, 60, 132, "Straight lines beat curves", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var x0b = box(g, 80, 245, 150, 60, "x₀ ~ N(0, I)", C.orange, 14);
      var x1b = box(g, 730, 245, 150, 60, "x₁  (mel)", C.teal, 14);
      /* straight OT path */
      var sl = S("path", { d: "M235 275 L722 275", stroke: C.teal, "stroke-width": 2.5, fill: "none", opacity: 0 }, g);
      var head = S("path", { d: "M710 269 L724 275 L710 281", stroke: C.teal, "stroke-width": 2.5, fill: "none", opacity: 0 }, g);
      var slabel = TX(g, 480, 262, "OT path  φₜ = (1−(1−σmin)t)·x₀ + t·x₁", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      /* curved (Gaussian / VP) paths, dashed */
      var cu = S("path", { d: "M235 275 Q480 175 722 275", stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "6 5", fill: "none", opacity: 0 }, g);
      var cd = S("path", { d: "M235 275 Q480 375 722 275", stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "6 5", fill: "none", opacity: 0 }, g);
      var clabel = TX(g, 480, 190, "Gaussian (VP) paths — curved, time-varying target", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      /* travelling dot */
      var dot = S("circle", { cx: 235, cy: 275, r: 7, fill: C.orange, opacity: 0 }, g);
      var tlab = TX(g, 235, 318, "t = 0", { "font-size": 12.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      /* equations */
      var eq = TX(g, 480, 345, "uₜ OT  =  x₁ − (1−σmin)·x₀        σmin = 1e-4", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var eqn = TX(g, 480, 373, "The target field is constant in time — the net regresses one fixed vector, no curvature.", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 60, 484, "Because paths are straight, Euler integration with very few steps (NFE ≤ 10) still lands on good speech.", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (var j = 0; j < 2; j++) { x0b[j].setAttribute("opacity", ease(clamp((t - 0.04) / 0.12, 0, 1))); x1b[j].setAttribute("opacity", ease(clamp((t - 0.04) / 0.12, 0, 1))); }
          var e = ease(clamp((t - 0.16) / 0.14, 0, 1));
          cu.setAttribute("opacity", e); cd.setAttribute("opacity", e); clabel.setAttribute("opacity", e);
          var e2 = ease(clamp((t - 0.3) / 0.14, 0, 1));
          sl.setAttribute("opacity", e2); head.setAttribute("opacity", e2); slabel.setAttribute("opacity", e2);
          var dp = ease(clamp((t - 0.42) / 0.3, 0, 1));
          dot.setAttribute("opacity", dp > 0 ? 1 : 0); tlab.setAttribute("opacity", dp > 0 ? 1 : 0);
          if (dp > 0) {
            var cx = lerp(235, 722, ease(dp));
            dot.setAttribute("cx", cx);
            tlab.setAttribute("x", cx);
            tlab.textContent = "t = " + ease(dp).toFixed(2).replace(/^0\./, ".");
          }
          eq.setAttribute("opacity", ease(clamp((t - 0.74) / 0.14, 0, 1)));
          eqn.setAttribute("opacity", ease(clamp((t - 0.8) / 0.14, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.88) / 0.12, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — the OT-CFM loss ============ */
  step("All three losses are the same L2 regression of a vector field. Flow matching (Eq 2) learns u_t on a path; CFM (Eq 3) samples from the data path; OT-CFM (Eq 4) evaluates v at the straight OT interpolation with the constant target.",
    "Section III, Eqs 2-4.",
    function (g) {
      TX(g, 60, 132, "One loss, one change of path", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var r1 = TX(g, 480, 180, "Eq 2 · FM loss:   E ‖ uₜ(x) − vₜ(x; θ) ‖²", { "font-size": 16, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var r2 = TX(g, 480, 214, "Eq 3 · CFM:  same loss, x sampled from the data path pₜ(x | x₁)", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var r3 = TX(g, 480, 268, "Eq 4 · OT-CFM:   E ‖ vₜ(φₜ OT(x₀) | μ; θ) − (x₁ − (1−σmin)·x₀) ‖²", { "font-size": 16.5, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var p1 = [S("rect", { x: 60, y: 305, width: 405, height: 105, rx: 10, fill: "#131a22", stroke: C.line, opacity: 0 }, g)];
      p1.push(TX(g, 80, 333, "what changes", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 }));
      p1.push(TX(g, 80, 359, "Only the path xₜ = φₜ OT(x₀) and the target", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      p1.push(TX(g, 80, 379, "uₜ OT change. Training stays a simple L2", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      p1.push(TX(g, 80, 399, "regression — no simulation, no extra loss.", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      var p2 = [S("rect", { x: 495, y: 305, width: 405, height: 105, rx: 10, fill: "#131a22", stroke: C.line, opacity: 0 }, g)];
      p2.push(TX(g, 515, 333, "what you get", { "font-size": 13, "font-weight": 700, fill: C.orange, opacity: 0 }));
      p2.push(TX(g, 515, 359, "Straight, constant-velocity paths: few solver", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      p2.push(TX(g, 515, 379, "steps needed at inference, and the decoder's", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      p2.push(TX(g, 515, 399, "job stays easy — better MOS, same simplicity.", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      var note = TX(g, 60, 452, "LJ Speech training: 500k updates · batch 32 · lr 1e-4 · 2 GPUs. μ (the encoder's mean prediction) conditions vₜ.", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          r1.setAttribute("opacity", ease(clamp((t - 0.05) / 0.14, 0, 1)));
          r2.setAttribute("opacity", ease(clamp((t - 0.15) / 0.14, 0, 1)));
          r3.setAttribute("opacity", ease(clamp((t - 0.3) / 0.16, 0, 1)));
          for (var d = 0; d < 2; d++) {
            var e2 = ease(clamp((t - 0.5 + d * 0.1) / 0.14, 0, 1));
            var p = d === 0 ? p1 : p2;
            for (var j = 0; j < p.length; j++) p[j].setAttribute("opacity", e2);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.82) / 0.14, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — the architecture ============ */
  step("Text becomes phones, a RoPE Transformer encoder plus MAS duration predictor produces μ by upsampling; a 1D U-Net decoder integrates the OT-CFM ODE from noise to mel in ≤10 steps; HiFi-GAN vocodes the result.",
    "Section III-C, Figures 1-2.",
    function (g) {
      TX(g, 60, 132, "Architecture: encoder → μ → 1D U-Net decoder", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var row1 = ["text", "phones", "RoPE encoder", "MAS durations", "Ceil upsample", "μ (cond. mean)"];
      var cols1 = [C.dim, C.dim, C.blue, C.blue, C.blue, C.teal];
      var bs = [], i;
      for (i = 0; i < 6; i++) {
        var x = 41 + i * 150;
        bs.push(box(g, x, 160, 128, 52, row1[i], cols1[i], i === 5 ? 12.5 : 11.5));
        if (i > 0) bs.push(arrow(g, x - 20, 186, x - 4, 186));
      }
      /* row 2 */
      var c1 = box(g, 41, 300, 130, 56, "x₀ noise · t", C.orange, 12);
      var c2 = box(g, 211, 300, 330, 56, "1D U-Net decoder · vₜ(xₜ, t, μ)", C.teal, 13);
      var c3 = box(g, 581, 300, 130, 56, "mel spectrogram", C.teal, 11.5);
      var c4 = box(g, 751, 300, 168, 56, "HiFi-GAN → audio", C.blue, 12);
      var a2 = [arrow(g, 175, 328, 205, 328), arrow(g, 545, 328, 575, 328), arrow(g, 715, 328, 745, 328)];
      /* elbow: μ down and left into the decoder */
      var el = S("path", { d: "M855 216 L855 255 L376 255 L376 294", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "5 4", fill: "none", opacity: 0 }, g);
      var elh = S("path", { d: "M370 286 L376 298 L382 286", stroke: C.teal, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      var ell = TX(g, 615, 247, "μ conditions every step", { "font-size": 12, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var notes = [
        TX(g, 60, 392, "Alignment + durations via MAS prior loss (as in Grad-TTS); rounded-up durations duplicate encoder vectors into μ.", { "font-size": 12.5, fill: C.sub, opacity: 0 }),
        TX(g, 60, 414, "Decoder (Fig 2): 2 down + 2 mid + 2 up blocks; ResNet1D + one Transformer layer each — hidden 256, 2 heads, attn dim 64;", { "font-size": 12.5, fill: C.sub, opacity: 0 }),
        TX(g, 60, 436, "snake beta activations throughout (from BigVGAN). μ conditions the decoder but is NOT the mean of x₀ (unlike Grad-TTS).", { "font-size": 12.5, fill: C.sub, opacity: 0 }),
        TX(g, 60, 458, "Vocoder: pre-trained HiFi-GAN (LJ_V177) + denoising filter at 2.5e-4. The ODE runs t: 0 → 1 in ≤ 10 steps.", { "font-size": 12.5, fill: C.sub, opacity: 0 })
      ];
      return {
        update: function (t) {
          for (i = 0; i < bs.length; i++) {
            var e = ease(clamp((t - 0.04 - Math.floor(i / 2) * 0.07) / 0.11, 0, 1));
            bs[i].forEach(function (n) { n.setAttribute("opacity", e); });
          }
          var e2 = ease(clamp((t - 0.4) / 0.14, 0, 1));
          [c1, c2, c3, c4].forEach(function (b) { b.forEach(function (n) { n.setAttribute("opacity", e2); }); });
          for (i = 0; i < a2.length; i++) a2[i].forEach(function (n) { n.setAttribute("opacity", ease(clamp((t - 0.46 + i * 0.03) / 0.1, 0, 1))); });
          var e3 = ease(clamp((t - 0.56) / 0.14, 0, 1));
          el.setAttribute("opacity", e3); elh.setAttribute("opacity", e3); ell.setAttribute("opacity", e3);
          for (i = 0; i < 4; i++) notes[i].setAttribute("opacity", ease(clamp((t - 0.64 - i * 0.07) / 0.13, 0, 1)));
        }
      };
    });

  /* ============ scene 5 — training and model cost (Table 1) ============ */
  step("Matcha-TTS is the cheapest of the compared systems to train: 4.8 GiB minimum GPU RAM versus 6.0 (FastSpeech 2), 7.8 (Grad-TTS/GCFM) and 12.4 (VITS) — with 18.2M parameters and the lowest TTS WER, 2.09%.",
    "Table 1: params, train RAM, RTF, WER.",
    function (g) {
      TX(g, 60, 132, "Cost to train (min GPU RAM)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var rows = [
        { name: "VITS", v: 12.4, c: C.blue },
        { name: "Grad-TTS / GCFM", v: 7.8, c: C.orange },
        { name: "FastSpeech 2", v: 6.0, c: C.blue },
        { name: "Matcha-TTS", v: 4.8, c: C.teal }
      ];
      var bars = [], i;
      for (i = 0; i < 4; i++) {
        var y = 165 + i * 48;
        TX(g, 225, y + 22, rows[i].name, { "font-size": 13, fill: rows[i].c === C.dim ? C.sub : rows[i].c, "text-anchor": "end" });
        var w = rows[i].v * 40;
        var r = S("rect", { x: 240, y: y, width: 0.001, height: 30, rx: 4, fill: rows[i].c, opacity: 0.9 }, g);
        var lb = TX(g, 240 + w + 10, y + 21, rows[i].v.toFixed(1) + " GiB", { "font-size": 13, "font-weight": 700, fill: rows[i].c === C.dim ? C.sub : rows[i].c, opacity: 0 });
        bars.push({ r: r, lb: lb, w: w });
      }
      S("path", { d: "M240 155 L240 355", stroke: C.line, "stroke-width": 1.5 }, g);
      var n1 = TX(g, 60, 378, "18.2M params vs FastSpeech 2's 41.2M; RTF 0.038±0.019 including vocoding (MAT-10).", { "font-size": 13, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 60, 402, "WER on synthesised audio: Matcha-10 2.09% — lowest of any TTS system (VITS 2.52, FS2 4.18).", { "font-size": 13, fill: C.sub, opacity: 0 });
      var counters = makeCounters(g, [
        { x: 160, label: "params (Matcha)", c: C.ink },
        { x: 480, label: "min train RAM (GiB)", c: C.teal },
        { x: 800, label: "RTF, MAT-10 (lower = faster)", c: C.blue }
      ]);
      counters.set(["18.2M", "4.8", "0.038"]);
      counters.hide(0);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            var w = b.w * ease(clamp((t - 0.06 - i * 0.08) / 0.4, 0, 1));
            b.r.setAttribute("width", Math.max(w, 0.001));
            b.lb.setAttribute("opacity", ease(clamp((t - 0.4 - i * 0.06) / 0.15, 0, 1)));
          }
          n1.setAttribute("opacity", ease(clamp((t - 0.62) / 0.14, 0, 1)));
          n2.setAttribute("opacity", ease(clamp((t - 0.7) / 0.14, 0, 1)));
          counters.hide(ease(clamp((t - 0.78) / 0.2, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline: MOS (Table 1) ============ */
  step("Table 1: Matcha-10 reaches MOS 3.84±0.08 — above VITS (3.71) and every diffusion baseline — while MAT-2 already scores 3.65 at just 2 solver steps. The OT path pays off at every budget.",
    "Table 1, Section IV: MOS (1-5, Blizzard), 800 ratings per condition.",
    function (g) {
      TX(g, 60, 132, "Headline: best MOS of all compared systems", { "font-size": 17, "font-weight": 700, fill: C.ink });
      function X(v) { return 300 + (v - 3.0) / 1.2 * 560; }
      S("path", { d: "M300 145 L300 432", stroke: C.line, "stroke-width": 1.5 }, g);
      var ticks = [3.0, 3.2, 3.4, 3.6, 3.8, 4.0, 4.2];
      for (var k = 0; k < ticks.length; k++) {
        S("line", { x1: X(ticks[k]), y1: 432, x2: X(ticks[k]), y2: 438, stroke: C.dim, "stroke-width": 1 }, g);
        TX(g, X(ticks[k]), 452, ticks[k].toFixed(1), { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      }
      var rows = [
        { n: "VOC (ground truth)", v: 4.13, ci: "±0.09", c: C.dim },
        { n: "FastSpeech 2", v: 3.29, ci: "±0.09", c: C.blue },
        { n: "VITS", v: 3.71, ci: "±0.08", c: C.blue },
        { n: "Grad-TTS-4", v: 3.2, ci: "±0.09", c: C.orange },
        { n: "Grad-TTS-10", v: 3.49, ci: "±0.08", c: C.orange },
        { n: "Gaussian CFM-4", v: 3.57, ci: "±0.08", c: C.orange },
        { n: "Matcha-2", v: 3.65, ci: "±0.08", c: C.teal },
        { n: "Matcha-4", v: 3.77, ci: "±0.07", c: C.teal },
        { n: "Matcha-10", v: 3.84, ci: "±0.08", c: C.teal }
      ];
      var bars = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 150 + i * 31;
        var col = rows[i].c;
        TX(g, 292, y + 15, rows[i].n, { "font-size": 12, fill: col === C.dim ? C.sub : col, "text-anchor": "end" });
        var w = X(rows[i].v) - 300;
        var r = S("rect", { x: 300, y: y, width: 0.001, height: 20, rx: 3, fill: col, opacity: 0.9 }, g);
        var lb = TX(g, 300 + w + 8, y + 15, rows[i].v.toFixed(2) + rows[i].ci, { "font-size": 11.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, opacity: 0 });
        bars.push({ r: r, lb: lb, w: w });
      }
      var strip = box(g, 120, 460, 760, 32, "MAT-10: MOS 3.84 — above VITS and all diffusion baselines — at 18.2M params, 4.8 GiB RAM, WER 2.09%", C.teal, 12);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            var w = b.w * ease(clamp((t - 0.04 - i * 0.055) / 0.35, 0, 1));
            b.r.setAttribute("width", Math.max(w, 0.001));
            b.lb.setAttribute("opacity", ease(clamp((t - 0.34 - i * 0.045) / 0.14, 0, 1)));
          }
          var e = ease(clamp((t - 0.82) / 0.15, 0, 1));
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
    TX(svg, 40, 54, "Matcha-TTS: fast flow-matching TTS", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Optimal-transport paths let a small 1D U-Net beat Grad-TTS quality in ≤ 10 solver steps.", { "font-size": 17, fill: C.sub });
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