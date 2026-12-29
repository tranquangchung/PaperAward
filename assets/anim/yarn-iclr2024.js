/* yarn-iclr2024 — animated explainer for Peng et al. 2024,
 * "YaRN: Efficient Context Window Extension of Large Language Models" (ICLR 2024).
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/rwkv-emnlp2023.js.
 * Usage: <script src="assets/anim/yarn-iclr2024.js"></script>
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

  /* ---------- palette (same as the other paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 38, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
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

  /* ============ scene 1 — the problem: positions the model never saw ============ */
  step("Scene 1: a 4k-trained LLM fed a 32k prompt meets rotation angles it never learned — perplexity explodes past the training window.",
    "RoPE angle at position m grows with m; beyond 4096 tokens the model is extrapolating blindly",
    function (g) {
      TX(g, 60, 128, "trained context", { "font-size": 15, fill: C.teal });
      /* trained region bar */
      S("rect", { x: 60, y: 140, width: 220, height: 26, rx: 6, fill: C.teal, opacity: 0.85 }, g);
      TX(g, 170, 158, "4,096 tokens", { "font-size": 15, fill: C.bg, "text-anchor": "middle", "font-weight": 700 });
      /* untrained region */
      var zone = S("rect", { x: 284, y: 140, width: 596, height: 26, rx: 6, fill: "none", stroke: C.red, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var zoneTx = TX(g, 582, 158, "prompt positions 4k → 32k: angles never seen in training", { "font-size": 14, fill: C.red, "text-anchor": "middle", opacity: 0 });
      /* perplexity curve */
      TX(g, 60, 210, "perplexity along the prompt", { "font-size": 15, fill: C.sub });
      var X0 = 60, X1 = 880, Y0 = 360, Y1 = 210;
      S("line", { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: X0, y1: Y0, x2: X0, y2: Y1, stroke: C.line, "stroke-width": 1.5 }, g);
      var XB = X0 + (X1 - X0) * (4096 / 32768); /* boundary at 4k of 32k */
      S("line", { x1: XB, y1: Y0, x2: XB, y2: Y1 + 6, stroke: C.grey, "stroke-dasharray": "4 5" }, g);
      TX(g, XB, Y0 + 18, "4k", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, X1 - 6, Y0 + 18, "32k", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      function py(xn) { /* flat then explosive */
        if (xn <= 4096 / 32768) return Y0 - 30 - Math.sin(xn * 40) * 6;
        var u = (xn - 4096 / 32768) / (1 - 4096 / 32768);
        return Y0 - 36 - u * u * (Y0 - Y1 - 40);
      }
      var curve = S("path", { d: "", fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      var dot = S("circle", { cx: X0, cy: Y0 - 30, r: 6, fill: C.orange }, g);
      var blow = TX(g, X1, Y1 - 12, "perplexity explodes", { "font-size": 15, fill: C.red, "font-weight": 700, "text-anchor": "end", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 170, c: C.teal, label: "trained window (tokens)" },
        { x: 480, c: C.orange, label: "prompt length grows to" },
        { x: 790, c: C.red, label: "outcome past 4k" }
      ]);
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.4, 0, 1));
          zone.setAttribute("opacity", p > 0.15 ? 1 : 0);
          zoneTx.setAttribute("opacity", p > 0.15 ? 1 : 0);
          var n = Math.max(2, Math.round(p * 90)), d = "M" + X0 + " " + py(0).toFixed(1), i, xn;
          for (i = 1; i <= n; i++) {
            xn = i / 90;
            d += " L" + (X0 + xn * (X1 - X0)).toFixed(1) + " " + py(xn).toFixed(1);
          }
          curve.setAttribute("d", d);
          dot.setAttribute("cx", (X0 + p * (X1 - X0)).toFixed(1));
          dot.setAttribute("cy", py(p).toFixed(1));
          blow.setAttribute("opacity", p > 0.85 ? 1 : 0);
          var plen = Math.round((4096 + p * (32768 - 4096)) / 256) * 256;
          ctr.set(["4,096", p >= 0.99 ? "32,768" : plen.toLocaleString("en-US"), p > 0.8 ? "explodes" : "…"]);
        }
      };
    });

  /* ============ scene 2 — triage: which dimensions to squeeze ============ */
  step("Scene 2: RoPE dimensions differ in how many rotations they made inside training. PI squeezes all of them; YaRN squeezes only the slow, low-information ones.",
    "r(d) = L / λd rotations in training — fast dims (many turns) are finely calibrated; slow dims barely sense position",
    function (g) {
      /* two rows of rotating-hand icons: fast on the left, slow on the right */
      function handRow(y, label, lcol) {
        TX(g, 60, y - 26, label, { "font-size": 16, fill: lcol, "font-weight": 700 });
        var hands = [];
        for (var i = 0; i < 8; i++) {
          var cx = 110 + i * 105;
          S("circle", { cx: cx, cy: y + 30, r: 34, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
          hands.push({
            line: S("line", { x1: cx, y1: y + 30, x2: cx, y2: y + 2, stroke: i < 4 ? C.teal : C.blue, "stroke-width": 4, "stroke-linecap": "round" }, g),
            cx: cx, cy: y + 30, r: 34 - i * 0, i: i
          });
          TX(g, cx, y + 84, i < 4 ? "fast" : "slow", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        }
        return hands;
      }
      var piHands = handRow(135, "PI: squeeze every dimension by s", C.red);
      var yaHands = handRow(290, "YaRN: squeeze only the slow ones", C.teal);
      /* note under YaRN row */
      TX(g, 480, 402, "left = many rotations in training (keep angles)   ·   right = few rotations (interpolate positions)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "PI dims squeezed" },
        { x: 720, c: C.teal, label: "YaRN dims squeezed" }
      ]);
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.3, 0, 1));
          function shrink(hands, mode) {
            for (var i = 0; i < hands.length; i++) {
              var h = hands[i];
              var squeeze = (mode === "pi") ? 1 : (i >= 4 ? 1 : 0); /* YaRN: only the right half */
              var ang = (-60 + p * squeeze * 150 + i * 8) * Math.PI / 180;
              var len = 28 * (1 - 0.45 * p * squeeze);
              h.line.setAttribute("x2", (h.cx + Math.sin(ang) * len).toFixed(1));
              h.line.setAttribute("y2", (h.cy - Math.cos(ang) * len).toFixed(1));
              h.line.setAttribute("stroke", squeeze && p > 0.5 ? C.orange : (i < 4 ? C.teal : C.blue));
            }
          }
          shrink(piHands, "pi");
          shrink(yaHands, "ya");
          ctr.set([p > 0.5 ? "all of them" : "…", p > 0.5 ? "slow only" : "…"]);
        }
      };
    });
  /* ============ scene 3 — the ramp gamma(r) ============ */
  step("Scene 3: the ramp turns triage into a smooth blend. γ(r) = 0 below α means full interpolation, γ = 1 above β means untouched; in between, linear.",
    "h(θ) = (1−γ)·θ/s + γ·θ   with  α = 1,  β = 32 for Llama — a smooth switch, no discontinuity at the boundary",
    function (g) {
      TX(g, 60, 128, "ramp γ(r): interpolation share vs rotations-in-training r(d)", { "font-size": 16, fill: C.sub });
      var X0 = 120, X1 = 560, Y0 = 380, Y1 = 170;
      S("line", { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: X0, y1: Y0, x2: X0, y2: Y1, stroke: C.line, "stroke-width": 1.5 }, g);
      /* log-ish x: r from 0 to 64, markers at 1 and 32 */
      function rx(r) { return X0 + Math.log(1 + r) / Math.log(65) * (X1 - X0); }
      function gy(v) { return Y0 - v * (Y0 - Y1); }
      /* guide lines at alpha, beta */
      S("line", { x1: rx(1), y1: Y0, x2: rx(1), y2: Y1, stroke: C.grey, "stroke-dasharray": "4 5" }, g);
      S("line", { x1: rx(32), y1: Y0, x2: rx(32), y2: Y1, stroke: C.grey, "stroke-dasharray": "4 5" }, g);
      TX(g, rx(1), Y0 + 20, "α = 1", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      TX(g, rx(32), Y0 + 20, "β = 32", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      TX(g, X0 - 10, gy(0) + 5, "0", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      TX(g, X0 - 10, gy(1) + 5, "1", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      TX(g, X0 + 10, Y1 + 30, "interpolate", { "font-size": 14, fill: C.blue, "text-anchor": "start" });
      TX(g, X1 - 5, Y1 + 30, "keep", { "font-size": 14, fill: C.teal, "text-anchor": "end" });
      var ramp = S("path", { d: "", fill: "none", stroke: C.purple, "stroke-width": 3.5 }, g);
      /* right panel: what each zone means */
      TX(g, 620, 175, "r < α:  h(θ) = θ / s", { "font-size": 17, fill: C.blue, "font-weight": 700 });
      TX(g, 620, 205, "wavelength ≫ context: nearly blind to position", { "font-size": 14, fill: C.sub });
      TX(g, 620, 250, "α < r < β:  linear blend", { "font-size": 17, fill: C.purple, "font-weight": 700 });
      TX(g, 620, 280, "γ = (r − α) / (β − α)", { "font-size": 14, fill: C.sub });
      TX(g, 620, 325, "r > β:  h(θ) = θ", { "font-size": 17, fill: C.teal, "font-weight": 700 });
      TX(g, 620, 355, "many rotations: fine local ordering, keep it", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "γ below α" },
        { x: 480, c: C.purple, label: "γ in between" },
        { x: 760, c: C.teal, label: "γ above β" }
      ]);
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.5, 0, 1));
          var n = Math.max(2, Math.round(p * 70)), d = "", i, r, v;
          for (i = 0; i <= n; i++) {
            r = i / 70 * 64;
            v = clamp((r - 1) / 31, 0, 1);
            d += (i === 0 ? "M" : " L") + rx(r).toFixed(1) + " " + gy(v).toFixed(1);
          }
          ramp.setAttribute("d", d);
          ctr.set([p > 0.2 ? "0  (squeeze)" : "…", p > 0.6 ? "0 → 1" : "…", p > 0.95 ? "1  (keep)" : "…"]);
        }
      };
    });

  /* ============ scene 4 — attention temperature ============ */
  step("Scene 4: stretched positions inflate long-range dot products, so attention over-sharpens. One temperature cools it — fitted on Llama models, recommended for them.",
    "1/√t = 0.1·ln(s) + 1  →  1.208 at s = 8; implemented by scaling rotary embeddings by 1/√t — attention code untouched",
    function (g) {
      /* left: over-sharp vs cooled attention over 8 candidate tokens */
      TX(g, 60, 128, "attention over candidate tokens", { "font-size": 15, fill: C.sub });
      var vals = [0.72, 0.10, 0.07, 0.045, 0.03, 0.02, 0.01, 0.005];
      var barsSharp = [], barsSoft = [], i;
      for (i = 0; i < 8; i++) {
        var x = 80 + i * 40;
        barsSharp.push(S("rect", { x: x, y: 380, width: 30, height: 0, rx: 3, fill: C.red, opacity: 0.9 }, g));
        barsSoft.push(S("rect", { x: x, y: 380, width: 30, height: 0, rx: 3, fill: C.teal, opacity: 0 }, g));
      }
      TX(g, 240, 404, "no temperature: one hot token hogs attention", { "font-size": 14, fill: C.red });
      /* right: the fitted law */
      TX(g, 520, 128, "the fitted law:  1/√t = 0.1·ln(s) + 1", { "font-size": 16, fill: C.sub });
      var LX0 = 540, LX1 = 880, LY0 = 360, LY1 = 180;
      S("line", { x1: LX0, y1: LY0, x2: LX1, y2: LY0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: LX0, y1: LY0, x2: LX0, y2: LY1, stroke: C.line, "stroke-width": 1.5 }, g);
      function fx(s) { return LX0 + (s - 2) / 30 * (LX1 - LX0); }
      function fy(v) { return LY0 - (v - 1.0) / 0.4 * (LY0 - LY1); }
      TX(g, LX0, LY0 + 20, "s = 2", { "font-size": 13, fill: C.dim });
      TX(g, LX1, LY0 + 20, "s = 32", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      TX(g, LX0 - 8, fy(1.4) + 5, "1.4", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      var law = S("path", { d: "", fill: "none", stroke: C.purple, "stroke-width": 3 }, g);
      var mark = S("circle", { cx: fx(8), cy: fy(1.208), r: 7, fill: C.orange, opacity: 0 }, g);
      var markTx = TX(g, fx(8) + 14, LY1 - 14, "s = 8 → 1.208", { "font-size": 15, fill: C.orange, "font-weight": 700, opacity: 0 });
      var soft = TX(g, 60, 160, "with temperature: cooled, spread out", { "font-size": 14, fill: C.teal, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "s = 8 fits the sweep" },
        { x: 480, c: C.purple, label: "1/√t at s = 8" },
        { x: 760, c: C.teal, label: "attention-kernel changes" }
      ]);
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.4, 0, 1));
          for (var i = 0; i < 8; i++) {
            var hHot = vals[i] * 300;
            barsSharp[i].setAttribute("height", hHot.toFixed(1));
            barsSharp[i].setAttribute("y", (380 - hHot).toFixed(1));
            barsSharp[i].setAttribute("opacity", 0.8);
            var hSoft = (vals[i] * 0.55 + 0.05) * 300;
            barsSoft[i].setAttribute("height", hSoft.toFixed(1));
            barsSoft[i].setAttribute("y", (380 - hSoft).toFixed(1));
            barsSoft[i].setAttribute("opacity", 0.9 * p);
          }
          soft.setAttribute("opacity", p > 0.6 ? 1 : 0);
          var n = Math.max(2, Math.round(p * 40)), d = "", j, s;
          for (j = 0; j <= n; j++) {
            s = 2 + j / 40 * 30;
            d += (j === 0 ? "M" : " L") + fx(s).toFixed(1) + " " + fy(0.1 * Math.log(s) + 1).toFixed(1);
          }
          law.setAttribute("d", d);
          mark.setAttribute("opacity", p > 0.75 ? 1 : 0);
          markTx.setAttribute("opacity", p > 0.75 ? 1 : 0);
          ctr.set([p > 0.5 ? "16k tokens" : "…", p > 0.8 ? "1.208" : "…", p > 0.9 ? "Trained with Flash Attention 2" : "…"]);
        }
      };
    });

  /* ============ scene 5 — a tiny fine-tune is enough ============ */
  step("Scene 5: fine-tuning is the cheap part — 400 steps on 64k chunks reach 32k, and 200 more steps give a model that extrapolates to 128k.",
    "Llama 2 7B: PG19 64k chunks, batch 64, lr 2e-5 — 256 A100-hours to 64k, +128 more for the 128k checkpoint",
    function (g) {
      TX(g, 60, 128, "training progress → perplexity on long documents", { "font-size": 16, fill: C.sub });
      var X0 = 100, X1 = 880, Y0 = 390, Y1 = 180;
      S("line", { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: X0, y1: Y0, x2: X0, y2: Y1, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, X0, Y0 + 22, "step 0", { "font-size": 13, fill: C.dim });
      /* phase split: 400 steps of 600 total */
      var XS = X0 + (X1 - X0) * (400 / 600);
      S("line", { x1: XS, y1: Y0, x2: XS, y2: Y1, stroke: C.grey, "stroke-dasharray": "4 5" }, g);
      TX(g, XS, Y0 + 22, "+200 steps", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, X1, Y0 + 22, "600", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      function ppl(xn) {
        /* steep drop then slow glide; small bump at extrapolation phase */
        if (xn <= 400 / 600) return Y0 - 20 - (1 - Math.pow(1 - xn / (400 / 600), 2)) * (Y0 - Y1 - 130);
        var u = (xn - 400 / 600) / (200 / 600);
        return Y0 - 20 - (Y0 - Y1 - 130) - u * 10;
      }
      var curve = S("path", { d: "", fill: "none", stroke: C.teal, "stroke-width": 3.5 }, g);
      var dot = S("circle", { cx: X0, cy: Y0 - 20, r: 6, fill: C.orange }, g);
      var l1 = TX(g, X0 + 30, Y1 + 30, "0 → 400 steps: context 4k → 32k", { "font-size": 15, fill: C.teal, opacity: 0 });
      var l2 = TX(g, XS + 10, Y1 + 30, "400 → 600: reaches 128k (trained on 64k)", { "font-size": 15, fill: C.orange, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 190, c: C.teal, label: "training steps" },
        { x: 480, c: C.blue, label: "context window" },
        { x: 770, c: C.orange, label: "A100-hours total" }
      ]);
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.4, 0, 1));
          var n = Math.max(2, Math.round(p * 80)), d = "M" + X0 + " " + ppl(0).toFixed(1), i, xn;
          for (i = 1; i <= n; i++) {
            xn = i / 80;
            d += " L" + (X0 + xn * (X1 - X0)).toFixed(1) + " " + ppl(xn).toFixed(1);
          }
          curve.setAttribute("d", d);
          dot.setAttribute("cx", (X0 + p * (X1 - X0)).toFixed(1));
          dot.setAttribute("cy", ppl(p).toFixed(1));
          l1.setAttribute("opacity", p > 0.3 ? 1 : 0);
          l2.setAttribute("opacity", p > 0.75 ? 1 : 0);
          var steps = Math.round(p * 600);
          var ctx = p < 0.67 ? "4k → 32k" : "32k → 128k";
          ctr.set([String(steps), p < 0.67 ? ctx : "128k", p > 0.95 ? "384" : p > 0.4 ? "256" : "…"]);
        }
      };
    });
  /* ============ scene 6 — headline: cheap extension, strong long-context results ============ */
  step("Scene 6: the payoff — YaRN extends context to 128k in 128–384 A100-hours, 5–500× cheaper than PI or NTK-aware fine-tunes, with perplexity 2.24 at 128k.",
    "Table 1: 13B YaRN hits ppl 2.24 at 131,072 tokens after only 64k-token training data · Table 4: GPU-hour comparison",
    function (g) {
      TX(g, 60, 128, "A100 GPU-hours to extend context (log scale)", { "font-size": 16, fill: C.sub });
      var rows = [
        { name: "YaRN → 64k", h: 256, c: C.teal },
        { name: "PI → 16k", h: 640, c: C.red },
        { name: "Code Llama → ~100k", h: 6400, c: C.orange },
        { name: "NTK-aware → ~50k", h: 64000, c: C.red }
      ];
      var bars = [], labels = [], i;
      function bw(h) { return Math.log10(h) / 4.9 * 540; }
      for (i = 0; i < rows.length; i++) {
        var y = 160 + i * 56;
        TX(g, 60, y + 20, rows[i].name, { "font-size": 15, fill: C.sub });
        bars.push(S("rect", { x: 280, y: y, width: 0, height: 28, rx: 5, fill: rows[i].c, opacity: 0.9 }, g));
        labels.push(TX(g, 290 + bw(rows[i].h), y + 20, rows[i].h.toLocaleString("en-US") + " h", { "font-size": 15, fill: C.ink, "font-weight": 700, opacity: 0 }));
      }
      /* log ticks */
      [100, 1000, 10000].forEach(function (tk) {
        var x = 280 + bw(tk);
        S("line", { x1: x, y1: 150, x2: x, y2: 380, stroke: C.line, "stroke-dasharray": "3 6" }, g);
        TX(g, x, 396, tk >= 10000 ? "10k" : tk >= 1000 ? "1k" : "100", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      });
      var hl = S("rect", { x: 274, y: 154, width: 0, height: 40, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var ctr = makeCounters(g, [
        { x: 190, c: C.teal, label: "YaRN cost to 32k–128k" },
        { x: 480, c: C.blue, label: "ppl @ 128k (13B, Table 1)" },
        { x: 770, c: C.orange, label: "cheaper than prior work" }
      ]);
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.3, 0, 1));
          for (var i = 0; i < rows.length; i++) {
            var local = clamp(p * rows.length - i, 0, 1);
            bars[i].setAttribute("width", (bw(rows[i].h) * local).toFixed(1));
            labels[i].setAttribute("opacity", local > 0.9 ? 1 : 0);
          }
          hl.setAttribute("opacity", p > 0.3 ? 0.9 : 0);
          hl.setAttribute("width", (bw(256) * clamp(p * 3, 0, 1) + 12).toFixed(1));
          ctr.set([p > 0.25 ? "128–384 h" : "…", p > 0.6 ? "2.24" : "…", p > 0.85 ? "5–500×" : "…"]);
        }
      };
    });

  /* ============ mount ============ */
  var DUR = 2800, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "YaRN: Efficient Context Window Extension of LLMs", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Peng et al., ICLR 2024 — triage RoPE dimensions, cool attention once, stretch context 16–32× cheaply.",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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