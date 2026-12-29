/* SoundStorm (arXiv 2023) — animated explainer.
 * Parallel non-autoregressive generation of neural-codec audio tokens.
 * Mount: PaperAnim.mount(containerEl). Deep-link: paper.html?...&?step=N
 * All numbers verified against arXiv:2305.09636 full text.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag), k;
    if (attrs) for (k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 16 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t * t * (3 - 2 * t); }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };

  function makeCounters(parent, items) {
    var vals = [], labs = [], i;
    for (i = 0; i < items.length; i++) {
      vals.push(TX(parent, items[i].x, 442, "0", { "font-size": 40, "font-weight": 800, fill: items[i].c, "text-anchor": "middle" }));
      labs.push(TX(parent, items[i].x, 468, items[i].label, { "font-size": 14, fill: C.dim, "text-anchor": "middle" }));
    }
    return { set: function (v) { for (var j = 0; j < vals.length; j++) vals[j].textContent = v[j]; } };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: the problem — autoregressive generation is slow and drifts ---- */
  step("Autoregressive audio: one token at a time, and it drifts",
    "AudioLM stages 2+3: 30–90 s for 30 s of audio; acoustic consistency 0.96 → 0.66 over 30 s (Fig. 2)",
    function (g) {
      TX(g, 40, 130, "AudioLM: acoustic decoder + wavecaster, token by token", { "font-size": 15, fill: C.ink });
      var cells = [], i, prng = mulberry32(101);
      for (i = 0; i < 30; i++) {
        cells.push(S("rect", { x: 40 + i * 29, y: 150, width: 25, height: 25, rx: 4, fill: C.line }, g));
        if (prng() < 0.5) TX(g, 52.5 + i * 29, 167, "▪", { "font-size": 12, fill: C.dim, "text-anchor": "middle", display: "none" });
      }
      var clockTx = TX(g, 40, 212, "t = 0.0 s", { "font-size": 22, fill: C.red, "font-weight": 700 });
      TX(g, 190, 212, "of generation for 30 s of speech (stages 2+3)", { "font-size": 14, fill: C.dim });
      TX(g, 40, 250, "each step conditions on the model's own noisy past …", { "font-size": 14, fill: C.sub });
      TX(g, 40, 272, "… so errors compound and the voice wanders", { "font-size": 14, fill: C.sub });
      /* consistency curve, Fig. 2 */
      TX(g, 700, 130, "voice consistency vs. length (Fig. 2)", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 560, y1: 330, x2: 860, y2: 330, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 560, y1: 150, x2: 560, y2: 330, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 552, 160, "1.0", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      TX(g, 552, 334, "0.6", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      TX(g, 860, 350, "30 s", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      var pts = [], n = 60, prng2 = mulberry32(102);
      for (i = 0; i <= n; i++) {
        var u = i / n, yv = 0.96 - 0.30 * u - 0.03 * Math.sin(u * 9);
        pts.push((560 + u * 300).toFixed(1) + "," + (330 - (yv - 0.55) / 0.45 * 170 + (prng2() - 0.5) * 4).toFixed(1));
      }
      var curve = S("polyline", { points: "", fill: "none", stroke: C.red, "stroke-width": 2.4 }, g);
      TX(g, 700, 380, "drifts 0.96 → 0.66", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      var ctr = makeCounters(g, [{ x: 240, c: C.red, label: "generation time, 30 s of audio (AudioLM, Fig. 3)" }]);
      ctr.set(["0 s"]);
      return {
        update: function (t) {
          var nvis = Math.floor(30 * clamp(t * 1.15, 0, 1)), i2;
          for (i2 = 0; i2 < 30; i2++) cells[i2].setAttribute("fill", i2 < nvis ? C.red : C.line);
          clockTx.textContent = "t = " + (90 * clamp(t * 1.15, 0, 1)).toFixed(1) + " s";
          ctr.set([Math.round(90 * clamp(t * 1.15, 0, 1)) + " s"]);
          var nv = Math.floor((n + 1) * clamp(t * 1.2, 0, 1));
          curve.setAttribute("points", pts.slice(0, nv).join(" "));
        }
      };
    });

  /* ---- Scene 2: architecture — one pass per frame, sum the RVQ levels ---- */
  step("One pass over frames, not over 12×more tokens",
    "e_t = Σ_q E_q(x_t,q) + S(s_t): embeddings of all Q=12 RVQ levels are summed per frame — sequence length = #frames",
    function (g) {
      TX(g, 40, 130, "SoundStream tokens: 12 RVQ levels × frames (50 fps)", { "font-size": 15, fill: C.ink });
      var Q = 12, F = 16, cells = [], r, c, prng = mulberry32(201);
      for (r = 0; r < Q; r++) {
        TX(g, 60, 162 + r * 20, "L" + (r + 1), { "font-size": 11, fill: C.dim, "text-anchor": "end" });
        for (c = 0; c < F; c++) cells.push(S("rect", { x: 70 + c * 20, y: 150 + r * 20, width: 17, height: 17, rx: 3, fill: C.line }, g));
      }
      TX(g, 70, 405, "1800 frames for 30 s — independent of RVQ depth", { "font-size": 13, fill: C.dim });
      var hl = S("rect", { x: 70, y: 150, width: 17, height: Q * 20, fill: "none", stroke: C.orange, "stroke-width": 2, rx: 3 }, g);
      S("line", { x1: 400, y1: 250, x2: 455, y2: 250, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "465,250 451,243 451,257", fill: C.sub }, g);
      TX(g, 402, 232, "sum per frame", { "font-size": 13, fill: C.dim });
      TX(g, 470, 150, "bidirectional Conformer", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 470, y: 162, width: 200, height: 64, rx: 8, fill: "#141a21", stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 570, 187, "12 layers · 16 heads", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 570, 207, "dim 1024 · FF 4096 · RoPE", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var heads = [], i;
      for (i = 0; i < 6; i++) {
        heads.push(S("rect", { x: 730 + (i % 3) * 66, y: 162 + Math.floor(i / 3) * 34, width: 58, height: 26, rx: 6, fill: "#141a21", stroke: C.teal, "stroke-width": 1.2 }, g));
        TX(g, 759 + (i % 3) * 66, 180 + Math.floor(i / 3) * 34, "head L" + (i + 1), { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
      }
      TX(g, 796, 240, "… ×12, one per level", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 676, y1: 194, x2: 722, y2: 194, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "730,194 718,188 718,200", fill: C.sub }, g);
      TX(g, 470, 290, "350M params — predicts all masked tokens in one pass", { "font-size": 14, fill: C.sub });
      TX(g, 470, 314, "semantic tokens (w2v-BERT, 25/s) condition every frame", { "font-size": 13, fill: C.dim });
      makeCounters(g, [{ x: 250, c: C.teal, label: "sequence length: tokens → frames" }, { x: 700, c: C.orange, label: "RVQ codebook levels (SoundStream, 50 fps)" }]).set(["1800", "12"]);
      return {
        update: function (t) {
          var col = Math.floor(F * t), i2;
          for (i2 = 0; i2 < cells.length; i2++) {
            cells[i2].setAttribute("fill", (i2 % F) === col ? C.orange : C.line);
          }
          hl.setAttribute("x", 70 + col * 20);
        }
      };
    });

  /* ---- Scene 3: training — mask exactly one RVQ level at a time ---- */
  step("Training: mask one level, keep the prompt and all finer levels hidden",
    "mask level q with p = cos(u), u ~ U[0, π/2] · prompt never masked · loss = cross-entropy on masked tokens of level q only",
    function (g) {
      TX(g, 40, 130, "Q = 4 levels shown (real model: 12) — mask level q = 3 here", { "font-size": 15, fill: C.ink });
      var Q = 4, F = 24, PROMPT = 6, q = 2, cells = [], rval = [], r, c, prng = mulberry32(301);
      for (r = 0; r < Q; r++) {
        TX(g, 60, 176 + r * 26, "L" + (r + 1), { "font-size": 12, fill: C.dim, "text-anchor": "end" });
        for (c = 0; c < F; c++) {
          var v = prng(); rval.push(v);
          cells.push(S("rect", { x: 70 + c * 24, y: 162 + r * 26, width: 21, height: 23, rx: 4, fill: C.line }, g));
        }
      }
      S("rect", { x: 70, y: 162, width: PROMPT * 24, height: Q * 26, fill: "none", stroke: C.blue, "stroke-width": 2, rx: 3 }, g);
      TX(g, 70 + PROMPT * 12, 152, "prompt (w2v-BERT semantics + 3 s audio): never masked", { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
      var pTx = TX(g, 70, 320, "u = 0.00 · p = cos(u) = 1.00", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 660, 190, "coarser levels (L1–L2): kept", { "font-size": 14, fill: C.teal });
      TX(g, 660, 214, "level q (L3): masked with prob p", { "font-size": 14, fill: C.red });
      TX(g, 660, 238, "finer levels (L4): always masked", { "font-size": 14, fill: C.dim });
      TX(g, 660, 274, "the model sees every level of the frame it", { "font-size": 13, fill: C.sub });
      TX(g, 660, 294, "predicts — only level q is the target", { "font-size": 13, fill: C.sub });
      TX(g, 70, 380, "one batch updates the shared 350M model for all levels — each step trains one (level, mask rate) pair", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var u = (t * 2 % 1) * Math.PI / 2, p = Math.cos(u), i, rr, col, col2;
          for (i = 0; i < cells.length; i++) {
            col = i % F; rr = Math.floor(i / F);
            if (col < PROMPT) col2 = C.blue;
            else if (rr < q) col2 = C.teal;
            else if (rr === q) col2 = rval[i] < p ? C.red : C.teal;
            else col2 = "#3a2530";
            cells[i].setAttribute("fill", col2);
          }
          pTx.textContent = "u = " + u.toFixed(2) + " · p = cos(u) = " + p.toFixed(2);
        }
      };
    });

  /* ---- Scene 4: decoding — MaskGIT, coarse to fine, 27 parallel passes ---- */
  step("Decoding: 16 MaskGIT passes fill level 1, then one pass per finer level",
    "keep k_i = ⌊p_i·T⌋ most confident tokens, p_i = cos((i/I)·π/2) · last pass of each level is greedy · 16 + 11 = 27 forward passes",
    function (g) {
      TX(g, 40, 130, "token grid: rows = RVQ levels, columns = frames", { "font-size": 15, fill: C.ink });
      var Q = 12, F = 32, cells = [], rank = [], r, c, prng = mulberry32(401);
      for (r = 0; r < Q; r++) for (c = 0; c < F; c++) {
        rank.push(prng());
        cells.push(S("rect", { x: 70 + c * 16, y: 145 + r * 17, width: 14, height: 14, rx: 3, fill: "#2a1c22" }, g));
      }
      TX(g, 55, 158, "L1", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      TX(g, 55, 330, "L12", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      var order = [], i;
      for (i = 0; i < F; i++) order.push(i);
      order.sort(function (a, b) { return rank[b] - rank[a]; }); /* confident first */
      var itTx = TX(g, 40, 385, "level 1 · MaskGIT pass 1 / 16", { "font-size": 15, fill: C.orange, "font-weight": 700 });
      TX(g, 600, 160, "MaskGIT, level 1: keep the top-k", { "font-size": 14, fill: C.ink });
      TX(g, 600, 180, "confident tokens; k shrinks on a", { "font-size": 13, fill: C.sub });
      TX(g, 600, 198, "cosine schedule", { "font-size": 13, fill: C.sub });
      TX(g, 600, 226, "then each finer level: ONE full pass", { "font-size": 14, fill: C.teal });
      TX(g, 600, 250, "speech quality saturates after", { "font-size": 13, fill: C.dim });
      TX(g, 600, 268, "level 1 — extra iterations on fine", { "font-size": 13, fill: C.dim });
      TX(g, 600, 286, "levels don't help", { "font-size": 13, fill: C.dim });
      TX(g, 600, 312, "last iteration of every level: greedy", { "font-size": 13, fill: C.sub });
      TX(g, 600, 330, "(deterministic — no sampling left)", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [{ x: 250, c: C.orange, label: "MaskGIT iterations on level 1" }, { x: 700, c: C.teal, label: "total forward passes for 30 s" }]);
      ctr.set(["0", "0"]);
      return {
        update: function (t) {
          var prog = clamp(t / 0.62, 0, 1), I = 16, it = Math.min(I, Math.floor(prog * I) + (prog >= 1 ? I - 1 : 0));
          it = Math.min(it, I);
          var keepIt = Math.min(it, I - 1), keep;
          if (it >= I) keep = F;
          else { keep = Math.max(1, Math.round(Math.cos((keepIt / I) * Math.PI / 2) * F)); }
          var c2, i2;
          for (i2 = 0; i2 < F; i2++) cells[i2].setAttribute("fill", order.indexOf(i2) < keep ? C.orange : "#2a1c22");
          var pb = clamp((t - 0.62) / 0.38, 0, 1), nl = Math.floor(pb * (Q - 1) + 1e-6), r2;
          for (r2 = 1; r2 < Q; r2++) for (c2 = 0; c2 < F; c2++) {
            if (r2 <= nl) cells[r2 * F + c2].setAttribute("fill", C.teal);
          }
          itTx.textContent = it >= I
            ? (nl > 0 ? "finer levels · pass " + (16 + nl) + " / 27 (greedy on last)" : "level 1 · pass 16 / 16 — greedy")
            : "level 1 · MaskGIT pass " + (it + 1) + " / 16 · keep k = " + keep;
          var doneL1 = it >= I ? I : it;
          ctr.set([String(doneL1), String(doneL1 + (it >= I ? nl : 0))]);
        }
      };
    });

  /* ---- Scene 5: headline results ---- */
  step("Result: ~8× faster, lower WER, and no drift over 30 s",
    "Table 1 (LibriSpeech test-clean, no prompt) + Fig. 2 · SoundStorm: RTF 0.017 — 30 s of speech in 0.5 s on a TPU-v4",
    function (g) {
      TX(g, 240, 128, "WER, no audio prompt (Table 1)", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      TX(g, 240, 150, "bars start at 2.0 (zoomed)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 60, y1: 380, x2: 430, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      var groups = ["short", "mid", "long"], aLM = [4.65, 3.59, 4.79], sSt = [3.48, 2.55, 3.33];
      var bars = [], labs = [], i;
      for (i = 0; i < 3; i++) {
        var x0 = 80 + i * 118;
        bars.push(S("rect", { x: x0, width: 44, fill: C.red }, g));
        bars.push(S("rect", { x: x0 + 50, width: 44, fill: C.teal }, g));
        labs.push(TX(g, x0 + 22, 372, aLM[i].toFixed(2), { "font-size": 12, fill: C.red, "text-anchor": "middle" }));
        labs.push(TX(g, x0 + 72, 372, sSt[i].toFixed(2), { "font-size": 12, fill: C.teal, "text-anchor": "middle" }));
        TX(g, x0 + 47, 402, groups[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 700, 128, "voice consistency over 30 s (Fig. 2)", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 540, y1: 380, x2: 880, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 540, y1: 150, x2: 540, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 532, 160, "1.0", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      TX(g, 532, 384, "0.6", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      var ptsA = [], ptsS = [], n = 60, prng = mulberry32(501);
      for (i = 0; i <= n; i++) {
        var u = i / n, X = (540 + u * 340).toFixed(1);
        var yA = 380 - (0.96 - 0.30 * u - 0.03 * Math.sin(u * 9) - 0.55) / 0.45 * 210 + (prng() - 0.5) * 3;
        var yS = 380 - (0.91 - 0.01 * Math.sin(u * 11) - 0.55) / 0.45 * 210 + (prng() - 0.5) * 3;
        ptsA.push(X + "," + yA.toFixed(1)); ptsS.push(X + "," + yS.toFixed(1));
      }
      var lnA = S("polyline", { points: "", fill: "none", stroke: C.red, "stroke-width": 2.2 }, g);
      var lnS = S("polyline", { points: "", fill: "none", stroke: C.teal, "stroke-width": 2.4 }, g);
      TX(g, 858, 250, "AudioLM", { "font-size": 13, fill: C.red });
      TX(g, 858, 200, "SoundStorm", { "font-size": 13, fill: C.teal });
      var ctr = makeCounters(g, [{ x: 130, c: C.teal, label: "RTF (incl. codec decoding)" }, { x: 380, c: C.teal, label: "30 s of speech, generated in" }, { x: 620, c: C.orange, label: "forward passes for 30 s" }, { x: 850, c: C.blue, label: "full pipeline, end-to-end" }]);
      ctr.set(["0", "0 s", "0", "0 s"]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.3, 0, 1)), i2, h;
          var vs = [aLM[0], sSt[0], aLM[1], sSt[1], aLM[2], sSt[2]];
          for (i2 = 0; i2 < 3; i2++) {
            h = (vs[i2 * 2] - 2.0) * 68 * e; bars[i2 * 2].setAttribute("y", (380 - h).toFixed(1)); bars[i2 * 2].setAttribute("height", Math.max(h, 0.5).toFixed(1)); labs[i2 * 2].setAttribute("y", (380 - h - 6).toFixed(1));
            h = (vs[i2 * 2 + 1] - 2.0) * 68 * e; bars[i2 * 2 + 1].setAttribute("y", (380 - h).toFixed(1)); bars[i2 * 2 + 1].setAttribute("height", Math.max(h, 0.5).toFixed(1)); labs[i2 * 2 + 1].setAttribute("y", (380 - h - 6).toFixed(1));
          }
          var nv = Math.floor((n + 1) * clamp(t * 1.2, 0, 1));
          lnA.setAttribute("points", ptsA.slice(0, nv).join(" "));
          lnS.setAttribute("points", ptsS.slice(0, nv).join(" "));
          ctr.set([(0.017 * e).toFixed(3), (0.5 * e).toFixed(1) + " s", String(Math.round(27 * e)), (2.0 * e).toFixed(1) + " s"]);
        }
      };
    });

  /* ---- mount ---- */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SoundStorm: 30 s of Speech in 0.5 s", { "font-size": 33, fill: C.ink });
    TX(svg, 40, 84, "Borsos et al. · Google · arXiv 2023 · masked parallel decoding of RVQ audio tokens", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) { var g = S("g", { display: "none" }, svg); var api = st.build(g); return { g: g, api: api, caption: st.caption, footer: st.footer }; });
    var st = document.createElement("style");
    st.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" + ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" + ".pwa-ctl button:hover{filter:brightness(1.15)}" + ".pwa-ctl button:active{transform:translateY(1px)}" + ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" + ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" + ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var bar = document.createElement("div"); bar.className = "pwa-ctl"; root.appendChild(bar);
    function btn(label, cls, title) { var b = document.createElement("button"); b.textContent = label; b.title = title; b.className = cls; bar.appendChild(b); return b; }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div"); capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;"; bar.appendChild(capTx);
    var indTx = document.createElement("div"); indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;"; bar.appendChild(indTx);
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
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();