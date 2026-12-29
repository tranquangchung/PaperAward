/* WaveGrad — estimating gradients for waveform generation (ICLR 2021).
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/wavegrad-iclr2021.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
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

  /* ============ scene 1 — two families: sequential quality vs parallel blur ============ */
  step("Two families: sequential AR (great quality, RTF 20.1) vs parallel non-AR (fast, but audibly worse).",
    "Autoregressive WaveRNN: RTF 20.1 on a V100 · GAN vocoders: one pass but MOS 3.92-4.10 (Table 1)",
    function (g) {
      S("line", { x1: 480, y1: 110, x2: 480, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 250, 130, "Autoregressive: WaveRNN", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var dots = [], arrows = [], i;
      for (i = 0; i < 5; i++) {
        dots.push(S("circle", { cx: 100 + i * 70, cy: 200, r: 16, fill: "#141b23", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g));
        if (i > 0) arrows.push(S("path", {
          d: "M" + (100 + i * 70 - 24) + " 200 L" + (100 + i * 70 - 52) + " 200", stroke: C.blue, "stroke-width": 2, opacity: 0
        }, g));
        TX(g, 100 + i * 70, 206, i === 0 ? "y1" : "y" + (i + 1), {
          "font-size": 14, "text-anchor": "middle", fill: C.sub, "font-family": "monospace", opacity: 0
        });
      }
      TX(g, 250, 262, "one sample at a time — sequential", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      TX(g, 250, 300, "MOS 4.49 — but RTF 20.1 on a V100", { "font-size": 17, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      TX(g, 250, 328, "100x slower than real time", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      TX(g, 710, 130, "Non-autoregressive GAN vocoders", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var chips = [
        { y: 160, n: "MelGAN", s: "MOS 3.95" },
        { y: 226, n: "Multi-band MelGAN", s: "MOS 4.10" },
        { y: 292, n: "Parallel WaveGAN", s: "MOS 3.92" }
      ], cEls = [];
      for (i = 0; i < chips.length; i++) {
        var c = chips[i];
        cEls.push(S("rect", { x: 540, y: c.y, width: 340, height: 52, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        cEls.push(TX(g, 560, c.y + 32, c.n, { "font-size": 15, fill: C.ink, opacity: 0 }));
        cEls.push(TX(g, 860, c.y + 32, c.s, { "font-size": 15, "text-anchor": "end", fill: C.orange, opacity: 0 }));
      }
      TX(g, 710, 378, "one parallel pass — fast, but muffled next to AR", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var els = [], node;
      for (i = 0; i < g.childNodes.length; i++) { node = g.childNodes[i]; if (node.setAttribute && node.tagName !== "line") els.push(node); }
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "WaveRNN RTF (V100)" },
        { x: 480, c: C.blue, label: "WaveRNN MOS" },
        { x: 780, c: C.orange, label: "best GAN MOS (MB-MelGAN)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.05, 0, 1));
          ctr.set(["20.1", "4.49", "4.10"]);
        }
      };
    });

  /* ============ scene 2 — denoise static into speech, six passes ============ */
  step("WaveGrad denoises: start from static, remove the predicted noise six times, speech appears.",
    "Figure 1: each row is one sampler pass — row n=0 is pure Gaussian noise, row n=6 is speech.",
    function (g) {
      TX(g, 480, 112, "One model pass per row: noise level shrinks, speech emerges", { "font-size": 16, "text-anchor": "middle", fill: C.sub });
      var rows = [], i, k;
      for (i = 0; i <= 6; i++) {
        var y0 = 132 + i * 38, rnd = mulberry32(1000 + i * 77), d = "", x;
        var speech = i / 6;
        for (x = 0; x <= 760; x += 4) {
          var v = speech * waveY(x * 1.15) * 12 + (1 - speech) * (rnd() * 2 - 1) * 11 + speech * (rnd() * 2 - 1) * 2;
          d += (x === 0 ? "M" : "L") + (150 + x) + " " + (y0 - v).toFixed(1);
        }
        rows.push(TX(g, 120, y0 + 5, "n = " + i, { "font-size": 14, "text-anchor": "end", fill: i === 6 ? C.teal : C.sub, "font-family": "monospace", opacity: 0 }));
        rows.push(S("path", { d: d, fill: "none", stroke: i === 6 ? C.teal : (i === 0 ? C.red : C.sub), "stroke-width": 1.4, opacity: 0 }, g));
      }
      TX(g, 480, 402, "six refinement passes are enough — MOS 4.41, RTF 0.2 on a V100", { "font-size": 16, "text-anchor": "middle", fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "refinement passes" },
        { x: 480, c: C.blue, label: "MOS at 6 passes" },
        { x: 780, c: C.orange, label: "RTF on V100" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < rows.length; kk++) rows[kk].setAttribute("opacity", clamp(e * 2.4 - kk * 0.055, 0, 1));
          ctr.set(["6", "4.41", "0.2"]);
        }
      };
    });

  /* ============ scene 3 — training: predict the added noise ============ */
  step("Training is one regression: at a sampled noise level, predict the noise mixed into the waveform.",
    "L1 loss between true noise and prediction εθ at a hierarchically sampled level √ᾱ (Algorithm 1).",
    function (g) {
      TX(g, 480, 118, "loss = ‖ ε − εθ( √ᾱ·y₀ + √(1−ᾱ)·ε , x, √ᾱ ) ₁", { "font-size": 20, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var y0b = S("rect", { x: 60, y: 150, width: 190, height: 56, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 155, 174, "y₀ : clean waveform", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 155, 194, "24 kHz, 0.3 s chunk", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var eb = S("rect", { x: 60, y: 240, width: 190, height: 56, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 155, 264, "ε : Gaussian noise", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 155, 284, "drawn fresh each step", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("path", { d: "M250 178 C300 178 300 214 330 216", stroke: C.sub, fill: "none", "stroke-width": 1.5, opacity: 0 }, g);
      S("path", { d: "M250 268 C300 268 300 232 330 228", stroke: C.sub, fill: "none", "stroke-width": 1.5, opacity: 0 }, g);
      S("circle", { cx: 345, cy: 222, r: 15, fill: "#141b23", stroke: C.sub, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 345, 227, "+", { "font-size": 16, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 345, 262, "√ᾱ·y₀ + √(1−ᾱ)·ε", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var d = "", x, rnd = mulberry32(42);
      for (x = 0; x <= 150; x += 3) d += (x === 0 ? "M" : "L") + (385 + x) + " " + (222 - (waveY(x * 2.2) * 8 + (rnd() * 2 - 1) * 8)).toFixed(1);
      S("path", { d: d, fill: "none", stroke: C.blue, "stroke-width": 1.4, opacity: 0 }, g);
      TX(g, 465, 282, "noised waveform", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("path", { d: "M540 222 L590 222 M584 216 L592 222 L584 228", stroke: C.sub, fill: "none", "stroke-width": 2, opacity: 0 }, g);
      var nb = S("rect", { x: 595, y: 182, width: 175, height: 80, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 682, 210, "εθ network", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 682, 232, "5 UBlocks + FiLM", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 682, 250, "mel x + noise level √ᾱ in", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("path", { d: "M770 222 L800 222 M794 216 L802 222 L794 228", stroke: C.teal, fill: "none", "stroke-width": 2, opacity: 0 }, g);
      TX(g, 862, 216, "εₚ", { "font-size": 24, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 862, 244, "predicted noise", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 480, 330, "sample √ᾱ hierarchically: pick a segment of a 1,000-step schedule,", { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 480, 352, "then a level uniformly inside it — one model covers every noise level.", { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var els = [], node;
      for (var i = 0; i < g.childNodes.length; i++) { node = g.childNodes[i]; if (node.setAttribute && node.tagName !== "line") els.push(node); }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "training steps" },
        { x: 480, c: C.blue, label: "Base parameters" },
        { x: 780, c: C.orange, label: "Large parameters" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.045, 0, 1));
          ctr.set(["1M", "15M", "23M"]);
        }
      };
    });
  /* ============ scene 4 — inference: a Langevin loop with N on a dial ============ */
  step("Inference is a Langevin-like loop; N is a dial you set at inference, not a training hyperparameter.",
    "Inference: predict ε, rescale, add fresh noise — repeat N times (Algorithm 2). One trained model covers all N.",
    function (g) {
      var nb = S("rect", { x: 60, y: 170, width: 170, height: 64, rx: 10, fill: "#141b23", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 145, 198, "y_N", { "font-size": 18, "font-weight": 800, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 145, 220, "pure noise N(0, I)", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("path", { d: "M230 202 L270 202 M262 196 L272 202 L262 208", stroke: C.sub, fill: "none", "stroke-width": 2, opacity: 0 }, g);
      var lb = S("rect", { x: 275, y: 140, width: 330, height: 124, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 440, 166, "refinement pass  (x N)", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 440, 192, "1. predict εₚ = εθ(yₙ, x, √ᾱ)", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 440, 214, "2. subtract & rescale by 1/√ᾱₙ", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 440, 236, "3. add fresh noise σₙ·z", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      S("path", { d: "M350 264 C320 292 320 300 350 300 L530 300 C560 300 560 292 530 264", stroke: C.sub, fill: "none", "stroke-width": 1.5, "stroke-dasharray": "4 4", opacity: 0 }, g);
      TX(g, 440, 320, "loop until y₀", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("path", { d: "M605 202 L645 202 M637 196 L647 202 L637 208", stroke: C.teal, fill: "none", "stroke-width": 2, opacity: 0 }, g);
      var d = "", x, rnd = mulberry32(7);
      for (x = 0; x <= 170; x += 3) d += (x === 0 ? "M" : "L") + (650 + x) + " " + (202 - waveY(x * 1.9) * 14 - (rnd() * 2 - 1) * 1).toFixed(1);
      S("rect", { x: 650, y: 170, width: 190, height: 64, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
      S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g);
      TX(g, 745, 250, "y₀ : speech waveform", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var chipDefs = [
        { x: 120, lab: "N = 6", mos: "MOS 4.41", c: C.teal },
        { x: 340, lab: "N = 25", mos: "MOS 4.44", c: C.blue },
        { x: 560, lab: "N = 50", mos: "MOS 4.43", c: C.blue },
        { x: 780, lab: "N = 1,000", mos: "MOS 4.46", c: C.blue }
      ], chips = [];
      TX(g, 480, 340, "N is set at inference — continuous √ᾱ conditioning (Table 2, WaveGrad Base):", { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      for (var i = 0; i < chipDefs.length; i++) {
        var cd = chipDefs[i];
        chips.push(S("rect", { x: cd.x - 100, y: 354, width: 200, height: 38, rx: 8, fill: "#141b23", stroke: cd.c, "stroke-width": 1.5, opacity: 0 }, g));
        chips.push(TX(g, cd.x - 88, 379, cd.lab, { "font-size": 15, "font-weight": 700, fill: cd.c, opacity: 0 }));
        chips.push(TX(g, cd.x + 88, 379, cd.mos, { "font-size": 15, "text-anchor": "end", fill: C.ink, opacity: 0 }));
      }
      var els = [], node;
      for (i = 0; i < g.childNodes.length; i++) { node = g.childNodes[i]; if (node.setAttribute && node.tagName !== "line") els.push(node); }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "RTF V100 (6 passes)" },
        { x: 480, c: C.orange, label: "RTF 16-core Xeon" },
        { x: 780, c: C.blue, label: "MOS, 1000 passes" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.04, 0, 1));
          ctr.set(["0.2", "1.5", "4.46"]);
        }
      };
    });

  /* ============ scene 5 — schedule ablation: one model beats fixed-N training ============ */
  step("Continuous noise-level conditioning: the same model holds MOS 4.41-4.46 across 6-1,000 passes.",
    "Table 2: discrete-index models collapse at short schedules; one continuous model reuses across all N.",
    function (g) {
      TX(g, 480, 112, "MOS by conditioning & schedule (Table 2, WaveGrad Base)", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      var bars = [
        { cx: 150, v: 3.86, c: C.red, lab: ["discrete", "25 steps", "Fibonacci"] },
        { cx: 380, v: 4.41, c: C.teal, lab: ["continuous", "6 passes", "manual"] },
        { cx: 610, v: 4.47, c: C.blue, lab: ["discrete", "1,000 steps", "linear"] },
        { cx: 840, v: 4.46, c: C.blue, lab: ["continuous", "1,000 steps", "linear"] }
      ];
      var base = 330, maxH = 150, maxV = 4.6, bw = 110, parts = [];
      for (var i = 0; i < bars.length; i++) {
        var b = bars[i];
        parts.push(S("rect", { x: b.cx - bw / 2, y: base, width: bw, height: 0, rx: 4, fill: b.c, opacity: 0.9 }, g));
        parts.push(TX(g, b.cx, base - 10, b.v.toFixed(2), { "font-size": 22, "font-weight": 800, "text-anchor": "middle", fill: b.c, opacity: 0 }));
        for (var l = 0; l < b.lab.length; l++)
          parts.push(TX(g, b.cx, base + 26 + l * 20, b.lab[l], { "font-size": 13, "text-anchor": "middle", fill: l === 0 ? C.sub : C.dim }));
      }
      parts.push(S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g));
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "discrete 25-step MOS" },
        { x: 480, c: C.teal, label: "same model, 6 passes" },
        { x: 780, c: C.blue, label: "same model, 1,000 passes" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < bars.length; k++) {
            var h = maxH * (bars[k].v / maxV) * ease(clamp(t * 1.6 - k * 0.12, 0, 1));
            parts[k * 5].setAttribute("y", base - h);
            parts[k * 5].setAttribute("height", h);
            parts[k * 5 + 1].setAttribute("y", base - h - 8);
            parts[k * 5 + 1].setAttribute("opacity", clamp(t * 2 - k * 0.12, 0, 1));
          }
          ctr.set(["3.86", "4.41", "4.46"]);
        }
      };
    });

  /* ============ scene 6 — headline: AR naturalness at RTF 0.2 ============ */
  step("Headline: six passes reach autoregressive naturalness — MOS 4.41 vs 4.49 — 100x faster.",
    "Table 1: WaveGrad (6 iterations) MOS 4.41 vs WaveRNN 4.49 — RTF 0.2 instead of 20.1 on a V100.",
    function (g) {
      TX(g, 480, 112, "Naturalness MOS (Table 1) — 385 h internal dataset, 24 kHz", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      var bars = [
        { cx: 120, v: 3.92, c: C.red, lab: ["Parallel", "WaveGAN"] },
        { cx: 240, v: 3.95, c: C.red, lab: ["MelGAN", "vocoder"] },
        { cx: 360, v: 4.10, c: C.blue, lab: ["MB-", "MelGAN"] },
        { cx: 480, v: 4.34, c: C.blue, lab: ["GAN-", "TTS"] },
        { cx: 600, v: 4.41, c: C.teal, lab: ["WaveGrad", "6 passes"] },
        { cx: 720, v: 4.49, c: C.blue, lab: ["WaveRNN", "(AR)"] },
        { cx: 850, v: 4.58, c: C.dim, lab: ["ground", "truth"] }
      ];
      var base = 344, maxH = 150, maxV = 4.7, bw = 86, parts = [];
      for (var i = 0; i < bars.length; i++) {
        var b = bars[i];
        parts.push(S("rect", { x: b.cx - bw / 2, y: base, width: bw, height: 0, rx: 4, fill: b.c, opacity: 0.9 }, g));
        parts.push(TX(g, b.cx, base - 10, b.v.toFixed(2), { "font-size": 21, "font-weight": 800, "text-anchor": "middle", fill: b.c, opacity: 0 }));
        for (var l = 0; l < b.lab.length; l++)
          parts.push(TX(g, b.cx, base + 26 + l * 20, b.lab[l], { "font-size": 13, "text-anchor": "middle", fill: l === 0 ? C.sub : C.dim }));
      }
      parts.push(S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g));
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "WaveGrad MOS (6 passes)" },
        { x: 480, c: C.orange, label: "WaveGrad RTF (V100)" },
        { x: 780, c: C.red, label: "WaveRNN RTF (V100)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < bars.length; k++) {
            var h = maxH * (bars[k].v / maxV) * ease(clamp(t * 1.6 - k * 0.1, 0, 1));
            parts[k * 4].setAttribute("y", base - h);
            parts[k * 4].setAttribute("height", h);
            parts[k * 4 + 1].setAttribute("y", base - h - 8);
            parts[k * 4 + 1].setAttribute("opacity", clamp(t * 2 - k * 0.1, 0, 1));
          }
          ctr.set(["4.41", "0.2", "20.1"]);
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

    TX(svg, 40, 54, "WaveGrad: denoise static into speech", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Score-based diffusion vocoder: predict the noise, subtract it, repeat — six passes suffice.", { "font-size": 17, fill: C.sub });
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
