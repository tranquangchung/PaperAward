/* Perceiver (ICML 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/perceiver-icml2021.js"></script>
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

  /* the toy image we animate: 22x22 cells stand in for 224x224 pixels */
  var GRID = (function () {
    var r = mulberry32(2103), g = [], i, j;
    for (i = 0; i < 22; i++) {
      g.push([]);
      for (j = 0; j < 22; j++) {
        /* sky top, ground bottom, a deterministic "subject" blob */
        var v = r();
        if (i < 9) g[i].push(v < 0.5 ? "#274a6d" : "#2c5479");
        else if (Math.hypot(i - 13, j - 12) < 4.5) g[i].push(v < 0.5 ? "#2dd4a7" : "#34e0b4");
        else g[i].push(v < 0.5 ? "#3d5a3f" : "#46663f");
      }
    }
    return g;
  })();

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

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

  /* ============ scene 1 — the quadratic wall ============ */
  step("One 224×224 image is 50,176 inputs — full self-attention would score every pair.",
    "M = 50,176 input elements → M² ≈ 2,524,354,560 pairwise scores, per attention layer",
    function (g) {
      TX(g, 40, 140, "the input", { "font-size": 16, fill: C.dim });
      var cells = [], i, j;
      for (i = 0; i < 22; i++) {
        cells.push([]);
        for (j = 0; j < 22; j++)
          cells[i].push(S("rect", {
            x: 40 + j * 9, y: 152 + i * 9, width: 8, height: 8, rx: 1.5,
            fill: GRID[i][j], opacity: 0
          }, g));
      }
      TX(g, 40, 372, "224 × 224 pixels  (each cell ≈ 104 real pixels)", { "font-size": 15, fill: C.dim });
      S("path", { d: "M260 240 L300 240 M292 234 L302 240 L292 246", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      TX(g, 320, 140, "full self-attention: an M × M score matrix", { "font-size": 16, fill: C.dim });
      var M2 = 24, pitch = 9, size = 8;
      var sc = [], r2 = mulberry32(7);
      for (i = 0; i < M2; i++) {
        sc.push([]);
        for (j = 0; j < M2; j++)
          sc[i].push(S("rect", {
            x: 320 + j * pitch, y: 152 + i * pitch, width: size, height: size, rx: 2,
            fill: r2() < 0.35 ? C.red : "#3d4956", opacity: 0
          }, g));
      }
      var total = M2 * M2;
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "input elements (M)" },
        { x: 480, c: C.red, label: "pairwise scores (M²)" },
        { x: 780, c: C.blue, label: "fits a GPU?" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.55, 0, 1)), e2 = ease(clamp((t - 0.45) / 0.55, 0, 1));
          for (var i = 0; i < 22; i++) for (var j = 0; j < 22; j++)
            cells[i][j].setAttribute("opacity", clamp(e * 484 - (i * 22 + j), 0, 1));
          var shown = Math.floor(e2 * total);
          for (var k = 0; k < total; k++)
            sc[Math.floor(k / M2)][k % M2].setAttribute("opacity", k < shown ? 1 : 0);
          ctr.set([fmt(50176), (e2 * 2.524).toFixed(2) + " B", e2 > 0.999 ? "no" : "…"]);
        }
      };
    });

  /* ============ scene 2 — a small latent array + Fourier position features ============ */
  step("Perceiver keeps a tiny latent array instead — 512 vectors that will hold everything.",
    "latents: L = 512 vectors × 1024 dims; inputs get Fourier position features, concatenated not added",
    function (g) {
      TX(g, 40, 140, "inputs: every element is tagged with its coordinates", { "font-size": 16, fill: C.dim });
      var cells = [], i, j;
      for (i = 0; i < 11; i++) {
        cells.push([]);
        for (j = 0; j < 11; j++)
          cells[i].push(S("rect", {
            x: 40 + j * 12, y: 152 + i * 12, width: 10, height: 10, rx: 2,
            fill: GRID[i * 2][j * 2], opacity: 0
          }, g));
      }
      var tag = TX(g, 40, 300, "one element = [ x, y, sin(f₁πx), cos(f₁πx), … 64 bands, raw (x′, y′) ]", { "font-size": 16, fill: C.orange, opacity: 0 });
      var tag2 = TX(g, 40, 322, "frequencies are equally spaced from 1 to μ/2 — concatenated to the features, never added", { "font-size": 15, fill: C.dim, opacity: 0 });
      S("path", { d: "M240 334 L240 360 M234 352 L240 362 L246 352", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      TX(g, 280, 346, "the latent array", { "font-size": 16, fill: C.dim });
      TX(g, 430, 346, "512 latents × 1024 dims (one row = one latent)", { "font-size": 15, fill: C.dim });
      var lat = [], k;
      for (k = 0; k < 24; k++)
        lat.push(S("rect", {
          x: 280 + (k % 12) * 34, y: 356 + Math.floor(k / 12) * 24, width: 28, height: 18, rx: 4,
          fill: C.teal, opacity: 0
        }, g));
      TX(g, 280 + 12 * 34 + 14, 372, "…", { "font-size": 24, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "Fourier bands (max freq 224 px)" },
        { x: 480, c: C.teal, label: "latents (L)" },
        { x: 780, c: C.blue, label: "latent dim (N)" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.5, 0, 1)), e2 = ease(clamp((t - 0.4) / 0.6, 0, 1));
          for (var i = 0; i < 11; i++) for (var j = 0; j < 11; j++)
            cells[i][j].setAttribute("opacity", clamp(e * 121 - (i * 11 + j), 0, 1));
          tag.setAttribute("opacity", clamp(t / 0.55, 0, 1));
          tag2.setAttribute("opacity", clamp((t - 0.2) / 0.4, 0, 1));
          for (var k = 0; k < 24; k++) lat[k].setAttribute("opacity", clamp(e2 * 24 - k, 0, 1));
          ctr.set(["64", fmt(512), fmt(1024)]);
        }
      };
    });

  /* ============ scene 3 — cross-attention: 25.7M scores instead of 2.52B ============ */
  step("Each round, the 512 latents cross-attend over ALL 50,176 inputs — 25.7M scores, 98× cheaper.",
    "cross-attention: 512 queries × 50,176 keys ≈ 25.7M scores vs 2.52B for full self-attention → 98× less",
    function (g) {
      TX(g, 40, 140, "inputs (K, V) — all 50,176 elements stay here, untouched", { "font-size": 16, fill: C.dim });
      var inp = [], i;
      for (i = 0; i < 32; i++)
        inp.push(S("rect", { x: 40 + i * 27.5, y: 154, width: 24, height: 22, rx: 3, fill: GRID[i % 22][(i * 7) % 22] }, g));
      var lat = [], k;
      for (k = 0; k < 8; k++)
        lat.push(S("rect", { x: 150 + k * 90, y: 358, width: 60, height: 30, rx: 6, fill: C.teal }, g));
      TX(g, 40, 378, "512 latents (Q)", { "font-size": 15, fill: C.dim });
      var arrows = [];
      for (k = 0; k < 8; k++) {
        for (i = 0; i < 32; i += 3) {
          var ax = 40 + i * 27.5 + 12, ty = 354;
          arrows.push(S("path", {
            d: "M" + ax + " 182 Q" + ((ax + 150 + k * 90 + 30) / 2) + " " + (280 - Math.abs(ax - 180 - k * 90) * 0.06) + " " + (150 + k * 90 + 30) + " " + ty,
            fill: "none", stroke: C.orange, "stroke-width": 0.7, opacity: 0
          }, g));
        }
      }
      S("rect", { x: 36, y: 182, width: 216, height: 20, fill: C.bg, opacity: 0.9 }, g);
      TX(g, 40, 196, "…  50,176 elements", { "font-size": 15, fill: C.dim });
      S("rect", { x: 36, y: 316, width: 620, height: 24, fill: C.bg, opacity: 0.9 }, g);
      var lit = TX(g, 40, 332, "each latent = a weighted average over the whole input — every pixel is one key", { "font-size": 16, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "scores this round" },
        { x: 480, c: C.red, label: "full self-attention would be" },
        { x: 780, c: C.orange, label: "cheaper by" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < arrows.length; k++) {
            var L = arrows[k].getTotalLength();
            arrows[k].setAttribute("stroke-dasharray", L);
            arrows[k].setAttribute("stroke-dashoffset", L * (1 - clamp(e * 1.3 - (k % 12) * 0.02, 0, 1)));
            arrows[k].setAttribute("opacity", 0.85);
          }
          lit.setAttribute("opacity", clamp((t - 0.3) / 0.4, 0, 1));
          for (var q = 0; q < 8; q++)
            lat[q].setAttribute("fill", e > 0.55 + q * 0.04 ? C.teal : "#1f4a3f");
          ctr.set([fmt(25700000), "2.52 B", "98×"]);
        }
      };
    });

  /* ============ scene 4 — latents mix among themselves ============ */
  step("Inside the module, the latents mix with each other: 512 × 512 = 262,144 scores. The input stays put.",
    "latent self-attention: 512² = 262,144 scores × 6 blocks per module — the 50,176-element input is not re-read here",
    function (g) {
      TX(g, 40, 140, "latent self-attention: the 512 vectors talk to each other, 6 blocks deep", { "font-size": 16, fill: C.dim });
      var lat = [], k;
      for (k = 0; k < 8; k++)
        lat.push(S("rect", { x: 90 + k * 62, y: 330, width: 44, height: 34, rx: 7, fill: C.teal }, g));
      var arcs = [];
      for (k = 0; k < 8; k++) for (var m = k + 1; m < 8; m++) {
        var x1 = 90 + k * 62 + 22, x2 = 90 + m * 62 + 22;
        arcs.push(S("path", {
          d: "M" + x1 + " 326 Q" + ((x1 + x2) / 2) + " " + (270 - (m - k) * 16) + " " + x2 + " 326",
          fill: "none", stroke: C.blue, "stroke-width": 0.9, opacity: 0
        }, g));
      }
      TX(g, 90, 390, "512 latents — shown as 8 for clarity", { "font-size": 15, fill: C.dim });
      TX(g, 640, 150, "scores per latent-self-attention layer", { "font-size": 16, fill: C.dim });
      var G = 16, cells = [], r2 = mulberry32(11);
      for (var i = 0; i < G; i++) for (var j = 0; j < G; j++)
        cells.push(S("rect", {
          x: 640 + j * 14, y: 164 + i * 14, width: 12, height: 12, rx: 2,
          fill: r2() < 0.3 ? C.blue : "#33404e", opacity: 0
        }, g));
      TX(g, 640, 402, "512 × 512 = 262,144 scores", { "font-size": 15, fill: C.blue });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "latent self-attn scores" },
        { x: 480, c: C.teal, label: "self-attn blocks per module" },
        { x: 760, c: C.orange, label: "input elements re-read here" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.6, 0, 1));
          for (var k = 0; k < arcs.length; k++) {
            var L = arcs[k].getTotalLength();
            arcs[k].setAttribute("stroke-dasharray", L);
            arcs[k].setAttribute("stroke-dashoffset", L * (1 - clamp(e * 1.4 - (k % 10) * 0.03, 0, 1)));
            arcs[k].setAttribute("opacity", 0.8);
          }
          var shown = Math.floor(e * G * G);
          for (var q = 0; q < G * G; q++) cells[q].setAttribute("opacity", q < shown ? 1 : 0);
          for (var w = 0; w < 8; w++)
            lat[w].setAttribute("fill", e > 0.3 + w * 0.06 ? C.teal : "#1f4a3f");
          ctr.set([fmt(262144), "6", "0"]);
        }
      };
    });

  /* ============ scene 5 — the same module runs 8 times ============ */
  step("One module — cross-attend plus 6 latent blocks — runs 8 times with weights shared.",
    "8 rounds × ≈25.7M scores ≈ 206M total — 12× cheaper than a single full self-attention layer; ~45M params total",
    function (g) {
      TX(g, 60, 150, "one round = cross-attend + latent Transformer (6 blocks)", { "font-size": 16, fill: C.dim });
      S("rect", { x: 60, y: 168, width: 420, height: 120, rx: 14, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      S("rect", { x: 84, y: 196, width: 160, height: 64, rx: 10, fill: "#12352c", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 164, 224, "cross-attend", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 164, 244, "512 Q × 50,176 KV", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      S("path", { d: "M248 228 L292 228 M284 222 L294 228 L284 234", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      S("rect", { x: 298, y: 196, width: 158, height: 64, rx: 10, fill: "#16273a", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 377, 224, "latent xFormers", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 377, 244, "×6 blocks, self-attn", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      /* loop arrow: output back to input (weight sharing) */
      S("path", { d: "M377 264 L377 316 Q377 332 361 332 L180 332 Q164 332 164 316 L164 268 M158 276 L164 264 L170 276", stroke: C.orange, fill: "none", "stroke-width": 1.5, "stroke-dasharray": "6 5" }, g);
      TX(g, 270, 352, "same weights, next round", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      /* 8 round dots */
      TX(g, 560, 150, "rounds on ImageNet", { "font-size": 16, fill: C.dim });
      var dots = [], k;
      for (k = 0; k < 8; k++)
        dots.push(S("circle", { cx: 580 + (k % 4) * 74, cy: 200 + Math.floor(k / 4) * 74, r: 24, fill: "#1d2733", stroke: C.line, "stroke-width": 1.5 }, g));
      var nums = [];
      for (k = 0; k < 8; k++)
        nums.push(TX(g, 580 + (k % 4) * 74, 207 + Math.floor(k / 4) * 74, String(k + 1), { "font-size": 20, fill: C.dim, "text-anchor": "middle", "font-weight": 700 }));
      TX(g, 560, 320, "weights shared: ~10× fewer parameters", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "rounds (cross-attends)" },
        { x: 480, c: C.teal, label: "total scores (8 rounds)" },
        { x: 760, c: C.blue, label: "model size" }
      ]);
      return {
        update: function (t) {
          var done = Math.floor(clamp(t / 0.8, 0, 0.999) * 8);
          for (var k = 0; k < 8; k++) {
            var on = k <= done && t > 0.02;
            dots[k].setAttribute("fill", on ? "#12352c" : "#1d2733");
            dots[k].setAttribute("stroke", on ? C.teal : C.line);
            nums[k].setAttribute("fill", on ? C.teal : C.dim);
          }
          ctr.set([String(t > 0.02 ? done + 1 : 0), t > 0.5 ? "≈ 206 M" : "…", t > 0.7 ? "~45 M" : "…"]);
        }
      };
    });

  /* ============ scene 6 — headline: the permutation test ============ */
  step("The headline: shuffle every pixel's position and grid models collapse — Perceiver does not move.",
    "ImageNet top-1 %: Perceiver 78.0 → 78.0 · ViT-B-16 76.7 → 61.7 · ResNet-50 73.5 → 39.4 (Tables 1–2)",
    function (g) {
      S("rect", { x: 40, y: 128, width: 16, height: 16, rx: 3, fill: C.blue }, g);
      TX(g, 64, 141, "original pixels", { "font-size": 15, fill: C.sub });
      S("rect", { x: 200, y: 128, width: 16, height: 16, rx: 3, fill: C.red }, g);
      TX(g, 224, 141, "pixels permuted", { "font-size": 15, fill: C.sub });
      var base = 386, scale = 2.4;
      var groups = [
        { name: "ResNet-50", a: 73.5, b: 39.4, col: C.red },
        { name: "ViT-B-16", a: 76.7, b: 61.7, col: C.red },
        { name: "Perceiver", a: 78.0, b: 78.0, col: C.teal }
      ];
      var bars = [], vals = [], i;
      for (i = 0; i < 3; i++) {
        var cx = 200 + i * 280;
        bars.push(S("rect", { x: cx - 54, y: base, width: 46, height: 0, rx: 4, fill: i === 2 ? C.teal : C.blue }, g));
        bars.push(S("rect", { x: cx + 8, y: base, width: 46, height: 0, rx: 4, fill: groups[i].col }, g));
        vals.push(TX(g, cx - 31, base - 8, "", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }));
        vals.push(TX(g, cx + 31, base - 8, "", { "font-size": 15, fill: i === 2 ? C.teal : C.red, "text-anchor": "middle", "font-weight": 700 }));
        TX(g, cx, base + 24, groups[i].name, { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      }
      var ok = TX(g, 760, 160, "unchanged!", { "font-size": 22, fill: C.teal, "text-anchor": "middle", "font-weight": 800, opacity: 0 });
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "Perceiver top-1, after permutation" },
        { x: 560, c: C.red, label: "ResNet-50 drop (points)" },
        { x: 840, c: C.orange, label: "ViT-B-16 drop (points)" }
      ]);
      return {
        update: function (t) {
          var grow = ease(clamp(t / 0.45, 0, 1));
          var drop = ease(clamp((t - 0.45) / 0.5, 0, 1));
          for (var i = 0; i < 3; i++) {
            var ga = groups[i].a * scale * grow, gb = lerp(groups[i].a, groups[i].b, drop) * scale * grow;
            bars[i * 2].setAttribute("height", ga);
            bars[i * 2].setAttribute("y", base - ga);
            bars[i * 2 + 1].setAttribute("height", gb);
            bars[i * 2 + 1].setAttribute("y", base - gb);
            vals[i * 2].textContent = (grow > 0.95 ? groups[i].a.toFixed(1) : "");
            vals[i * 2].setAttribute("y", base - ga - 8);
            vals[i * 2 + 1].textContent = (drop > 0.95 ? groups[i].b.toFixed(1) : "");
            vals[i * 2 + 1].setAttribute("y", base - gb - 8);
          }
          ok.setAttribute("opacity", drop > 0.9 ? 1 : 0);
          ctr.set([drop > 0.9 ? "78.0%" : "…", drop > 0.9 ? "-34.1" : "…", drop > 0.9 ? "-15.0" : "…"]);
        }
      };
    });

  /* ---------- player ---------- */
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
    TX(svg, 40, 54, "How Perceiver sees anything", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "512 latent vectors read any input — image, audio, or point cloud — at a fraction of the cost.",
      { "font-size": 17, fill: C.sub });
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