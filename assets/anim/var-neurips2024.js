/* assets/anim/var-neurips2024.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/var-neurips2024.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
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
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }  /* ============ scene 1 — raster-scan AR: 256 tiny steps ============ */
  step("Raster-scan AR flattens the image and predicts ONE token per step — 256 steps for 256×256.",
    "VQGAN-style AR on ImageNet 256: 256 model runs per image (toy: 8×8 grid = 64 steps)",
    function (g) {
      var N = 8, sz = 30, x0 = 80, y0 = 130, cells = [], i;
      for (i = 0; i < N * N; i++)
        cells.push(S("rect", {
          x: x0 + (i % N) * sz, y: y0 + Math.floor(i / N) * sz,
          width: sz - 2, height: sz - 2, rx: 3,
          fill: UNITS[(i * 5 + Math.floor(i / N)) % UNITS.length], opacity: 0.12
        }, g));
      var scan = S("rect", { x: x0, y: y0, width: sz, height: sz, rx: 3, fill: "none", stroke: C.ink, "stroke-width": 2, opacity: 0 }, g);
      TX(g, x0, y0 - 14, "scanline order, one token per step (toy 8×8)", { "font-size": 15, fill: C.dim });
      /* 1-D strip */
      TX(g, 420, 116, "the image becomes a 1-D token stream:", { "font-size": 15, fill: C.sub });
      var strip = [], k;
      for (k = 0; k < 24; k++)
        strip.push(S("rect", { x: 420 + k * 20, y: 140, width: 16, height: 26, rx: 3, fill: C.blue, opacity: 0.15 }, g));
      TX(g, 420, 200, "…and 2-D neighbours are split across distant steps", { "font-size": 15, fill: C.dim });
      S("path", { d: "M430 220 q30 40 60 0 q30 -40 60 0 q30 40 60 0 q30 -40 60 0", stroke: C.red, fill: "none", "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
      TX(g, 420, 290, "one wrong token compounds: errors cascade", { "font-size": 15, fill: C.red });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "tokens drawn (toy grid)" },
        { x: 480, c: C.red, label: "sequential steps · VQGAN (paper)" },
        { x: 780, c: C.blue, label: "grid side (toy)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), n = Math.floor(e * 65), i2;
          for (i2 = 0; i2 < cells.length; i2++)
            cells[i2].setAttribute("opacity", i2 < n ? 0.9 : 0.12);
          var cur = Math.min(n, 63);
          scan.setAttribute("opacity", e < 1 && n > 0 ? 1 : 0);
          scan.setAttribute("x", x0 + (cur % N) * sz);
          scan.setAttribute("y", y0 + Math.floor(cur / N) * sz);
          for (i2 = 0; i2 < strip.length; i2++)
            strip[i2].setAttribute("opacity", i2 < n / 64 * 24 ? 0.9 : 0.15);
          ctr.set([String(Math.min(n, 64)), "256", "8"]);
        }
      };
    });

  /* ============ scene 2 — encode into scales ============ */
  step("VAR instead predicts whole token maps: 1×1, 2×2, 4×4 … up to full resolution — 10 scales.",
    "multi-scale residual VQVAE · K = 10 scales · one shared 4096-entry codebook (real hyper-params)",
    function (g) {
      var sizes = [1, 2, 4, 6, 8], labels = ["1×1", "2×2", "4×4", "8×8", "16×16 (toy)"];
      var r = mulberry32(9), i, j, x = 90, all = [];
      for (i = 0; i < sizes.length; i++) {
        var n = sizes[i], cell = Math.max(8, Math.floor(150 / n));
        var grp = [];
        for (j = 0; j < n * n; j++)
          grp.push(S("rect", {
            x: x + (j % n) * cell, y: 150 + Math.floor(j / n) * cell,
            width: cell - 1, height: cell - 1, rx: 2,
            fill: i === 0 ? C.orange : UNITS[(j * 3 + i) % UNITS.length], opacity: 0
          }, g));
        all.push(grp);
        TX(g, x - 4, 150 + n * cell + 28, labels[i], { "font-size": 15, fill: C.dim });
        if (i < sizes.length - 1)
          S("path", {
            d: "M" + (x + n * cell + 10) + " " + (150 + n * cell / 2) + " L" + (x + n * cell + 44) + " " + (150 + n * cell / 2) +
              " M" + (x + n * cell + 36) + " " + (144 + n * cell / 2) + " L" + (x + n * cell + 46) + " " + (150 + n * cell / 2) + " L" + (x + n * cell + 36) + " " + (156 + n * cell / 2),
            stroke: C.sub, fill: "none", "stroke-width": 1.5
          }, g);
        x += n * cell + 66;
      }
      TX(g, 90, 402, "coarse scales carry structure, fine ones detail — like sketching before colouring", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "scales K (paper)" },
        { x: 480, c: C.teal, label: "codebook entries (shared)" },
        { x: 780, c: C.blue, label: "AR unit" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2, j2;
          for (i2 = 0; i2 < all.length; i2++)
            for (j2 = 0; j2 < all[i2].length; j2++)
              all[i2][j2].setAttribute("opacity", clamp(e * (all.length + 1) - i2 - 0.3, 0, 1) * 0.95);
          ctr.set(["10", fmt(4096), "scale, not token"]);
        }
      };
    });

  /* ============ scene 3 — residual quantization ============ */
  step("Each scale quantizes what the previous scales could NOT encode: f ← f − φ(lookup(Z, r)).",
    "residual VQ: quantize the leftover features; beats per-scale independent VQ in ablations",
    function (g) {
      /* feature bars shrinking through quantization */
      var stages = [
        { lab: "features in  f", v: 1.0, c: C.blue },
        { lab: "− quantized  φ(z)", v: 0.62, c: C.orange },
        { lab: "− quantized again", v: 0.38, c: C.teal },
        { lab: "residual out", v: 0.22, c: C.red }
      ];
      var x = 90, i, bars = [], hs = [], base = 330;
      for (i = 0; i < stages.length; i++) {
        var bw = 120, h = stages[i].v * 180;
        bars.push(S("rect", { x: x, y: base, width: bw, height: 0, rx: 4, fill: stages[i].c, opacity: 0.9 }, g));
        hs.push(h);
        TX(g, x, base + 30, stages[i].lab, { "font-size": 15, fill: C.ink });
        TX(g, x, base + 54, "‖f‖ toy: " + stages[i].v.toFixed(2), { "font-size": 14, fill: C.dim });
        if (i < stages.length - 1)
          S("path", {
            d: "M" + (x + bw + 8) + " " + (base - 90) + " L" + (x + bw + 40) + " " + (base - 90) +
              " M" + (x + bw + 32) + " " + (base - 96) + " L" + (x + bw + 42) + " " + (base - 90) + " L" + (x + bw + 32) + " " + (base - 84),
            stroke: C.sub, fill: "none", "stroke-width": 1.5
          }, g);
        x += bw + 60;
      }
      S("line", { x1: 70, y1: base, x2: 900, y2: base, stroke: C.line }, g);
      TX(g, 90, 120, "quantize the LEFTOVER — the codebook is shared across all scales", { "font-size": 17, fill: C.sub });
      TX(g, 90, 150, "rₖ = nearest of the 4096 codes to the residual;  R ← R − φₖ(Q)   (sizes are toy)", { "font-size": 16, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "features in (toy)" },
        { x: 480, c: C.red, label: "residual out (toy)" },
        { x: 780, c: C.orange, label: "codes per scale (V)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < bars.length; i2++) {
            var on = clamp(e * (bars.length + 1) - i2 - 0.4, 0, 1);
            var h = hs[i2] * on;
            bars[i2].setAttribute("height", h);
            bars[i2].setAttribute("y", base - h);
          }
          ctr.set(["1.00", e > 0.9 ? "0.22" : "—", fmt(4096)]);
        }
      };
    });

  /* ============ scene 4 — next-scale prediction with a scale-causal mask ============ */
  step("The transformer sees [s, r₁, …, r₉] and predicts the NEXT whole map — CE loss, exactly like an LLM.",
    "scale-causal attention: scale k sees scales ≤ k only; tokens inside a scale stay parallel",
    function (g) {
      /* attention mask matrix 6×6 */
      var N = 6, sz = 38, x0 = 120, y0 = 146, cells = [], i, j;
      var labs = ["s", "r₁", "r₂", "r₃", "r₄", "r₅"];
      for (i = 0; i < N; i++) {
        for (j = 0; j < N; j++) {
          var ok = j <= i;
          cells.push({
            el: S("rect", { x: x0 + j * sz, y: y0 + i * sz, width: sz - 3, height: sz - 3, rx: 5, fill: ok ? C.teal : "#22303c", opacity: 0 }, g),
            ok: ok
          });
        }
        TX(g, x0 - 14, y0 + i * sz + 28, labs[i], { "font-size": 16, fill: C.sub, "text-anchor": "end" });
        TX(g, x0 + i * sz + 20, y0 - 12, labs[i], { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, x0, y0 + N * sz + 26, "row = query, column = key · shaded may attend (toy)", { "font-size": 14, fill: C.dim });
      TX(g, 480, 160, "predicting rₖ:", { "font-size": 16, fill: C.sub });
      TX(g, 480, 190, "· reads every earlier scale", { "font-size": 16, fill: C.teal });
      TX(g, 480, 220, "· emits all its tokens at once", { "font-size": 16, fill: C.teal });
      TX(g, 480, 250, "· loss = plain cross-entropy", { "font-size": 16, fill: C.sub });
      TX(g, 480, 280, "same recipe as GPT — only the", { "font-size": 15, fill: C.dim });
      TX(g, 480, 304, "“next thing” changed: a whole map", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "cells allowed (6×6, toy)" },
        { x: 480, c: C.orange, label: "scales predicted in order" },
        { x: 780, c: C.blue, label: "parallel within a scale" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i2 = 0; i2 < cells.length; i2++) {
            var row = Math.floor(i2 / N);
            cells[i2].el.setAttribute("opacity", clamp(e * (N + 1) - row - 0.5, 0, 1));
          }
          ctr.set(["21 of 36", "10", "yes"]);
        }
      };
    });

  /* ============ scene 5 — generate in 10 steps ============ */
  step("Sampling walks the scales once: 10 model runs paint a 256×256 image, coarse to fine.",
    "top-k sampling + classifier-free guidance 2.0 · 10 forward passes vs 256 for raster AR → ~20× faster",
    function (g) {
      /* the picture resolving: coarse block colour → pixel grid */
      var X = 90, Y = 130, W = 260, H = 260;
      var r = mulberry32(77);
      S("rect", { x: X, y: Y, width: W, height: H, rx: 8, fill: "#151b22", stroke: C.line }, g);
      var coarse = [], i;
      for (i = 0; i < 16; i++)
        coarse.push(S("rect", {
          x: X + (i % 4) * 65, y: Y + Math.floor(i / 4) * 65, width: 65, height: 65,
          fill: UNITS[Math.floor(r() * UNITS.length)], opacity: 0
        }, g));
      var fine = [], N = 20, sz = W / N;
      for (i = 0; i < N * N; i++)
        fine.push(S("rect", {
          x: X + (i % N) * sz, y: Y + Math.floor(i / N) * sz, width: sz - 0.6, height: sz - 0.6,
          fill: UNITS[Math.floor(r() * 8)], opacity: 0
        }, g));
      /* scale ladder on the right */
      TX(g, 440, 120, "one forward pass per scale:", { "font-size": 16, fill: C.sub });
      var ladder = [], k;
      for (k = 0; k < 10; k++) {
        ladder.push(S("rect", { x: 440, y: 140 + k * 24, width: 0, height: 16, rx: 4, fill: k === 9 ? C.orange : C.teal }, g));
        TX(g, 440 + 240, 153 + k * 24, "r" + (k + 1) + (k === 0 ? "  · 1×1" : k === 9 ? "  · full 16×16" : ""), { "font-size": 14, fill: C.dim });
      }
      TX(g, 440, 402, "each scale decodes FULLY in parallel", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "model runs per image (VAR)" },
        { x: 480, c: C.red, label: "…vs raster AR" },
        { x: 780, c: C.teal, label: "speed-up" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < coarse.length; i2++)
            coarse[i2].setAttribute("opacity", clamp(e * 4 - i2 * 0.1, 0, 1) * 0.9 * (1 - clamp(e * 2 - 1, 0, 1)));
          for (i2 = 0; i2 < fine.length; i2++)
            fine[i2].setAttribute("opacity", clamp(e * 1.6 - 0.4, 0, 1) * 0.9);
          for (i2 = 0; i2 < ladder.length; i2++)
            ladder[i2].setAttribute("width", clamp(e * 11 - i2, 0, 1) * 220);
          ctr.set([String(Math.max(1, Math.ceil(e * 10))), "256", "~20×"]);
        }
      };
    });

  /* ============ scene 6 — results ============ */
  step("FID 1.73 on ImageNet 256 with 10 steps — best quality AND ~20× faster inference.",
    "Table 1 (class-conditional ImageNet 256): VAR-d30-re  FID 1.73 · IS 350.2 · 10 steps · relative time 1",
    function (g) {
      var rows = [
        { m: "VQGAN (AR 227M)", fid: 18.65, steps: 256, t: 19, c: "#3d4956" },
        { m: "MaskGIT (227M)", fid: 6.18, steps: 8, t: 0.5, c: "#3d4956" },
        { m: "DiT-XL/2 (675M)", fid: 2.27, steps: 250, t: 45, c: C.blue },
        { m: "VAR-d16 (310M)", fid: 3.30, steps: 10, t: 0.4, c: C.teal },
        { m: "VAR-d30-re (2.0B)", fid: 1.73, steps: 10, t: 1, c: C.teal }
      ];
      var maxF = 18.65, i, bars = [], y = 140;
      TX(g, 60, 116, "FID ↓ (ImageNet 256×256, lower is better)", { "font-size": 16, fill: C.sub });
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, y + 22, rows[i].m, { "font-size": 15, fill: i === 4 ? C.ink : C.sub });
        bars.push(S("rect", { x: 300, y: y + 6, width: 0, height: 22, rx: 4, fill: rows[i].c }, g));
        TX(g, 300 + Math.max(26, rows[i].fid / maxF * 400) + 10, y + 23, "FID " + rows[i].fid, { "font-size": 15, fill: i === 4 ? C.teal : C.sub });
        TX(g, 905, y + 23, rows[i].steps + " steps", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
        y += 44;
      }
      S("line", { x1: 300, y1: 132, x2: 300, y2: y - 10, stroke: C.line }, g);
      TX(g, 60, 402, "Relative wall-clock time: VQGAN 19 · MaskGIT 0.5 · DiT 45 · VAR 0.4–1", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "VAR-d30 FID ↓" },
        { x: 480, c: C.blue, label: "IS ↑" },
        { x: 780, c: C.orange, label: "steps per image" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < bars.length; i2++)
            bars[i2].setAttribute("width", Math.max(6, rows[i2].fid / maxF * 400) * e);
          ctr.set([e > 0.9 ? "1.73" : "—", e > 0.9 ? "350.2" : "—", e > 0.9 ? "10" : "—"]);
        }
      };
    });  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "How VAR draws images scale by scale", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Next-scale prediction: predict whole token maps coarse-to-fine — 10 steps instead of 256.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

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