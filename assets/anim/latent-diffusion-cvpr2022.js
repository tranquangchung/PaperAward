/* latent-diffusion-cvpr2022 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/latent-diffusion-cvpr2022.js.js"></script>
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — pixels are expensive, latents are not ============ */
  step("Step 1 — raw diffusion pays for every pixel: 196,608 values per step. LDM compresses first, then denoises 16x fewer spatial positions (channels not counted).",
    "most of the bits in an image are imperceptible noise to the eye — pay for them only once",
    function (g) {
      var i, r, a = [], pix = [], lat = [], dots = mulberry32(11);
      a.push(TX(g, 60, 116, "raw image 256×256 (toy)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (r = 0; r < 16; r++) {
        for (i = 0; i < 16; i++) {
          pix.push(S("rect", { x: 60 + i * 12, y: 130 + r * 12, width: 10, height: 10, rx: 1, fill: C.sub, "fill-opacity": 0.15 + dots() * 0.55, opacity: 0 }, g));
        }
      }
      a.push(TX(g, 60, 336, "196,608 values per step (256² × 3)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: "M 268 210 L 306 210 L 306 200 L 328 217 L 306 234 L 306 224 L 268 224 Z", fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 340, 116, "latent 64×64  (f = 4)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (r = 0; r < 8; r++) {
        for (i = 0; i < 8; i++) {
          lat.push(S("rect", { x: 340 + i * 16, y: 130 + r * 16, width: 14, height: 14, rx: 2, fill: C.teal, "fill-opacity": 0.2 + dots() * 0.7, opacity: 0 }, g));
        }
      }
      a.push(TX(g, 340, 278, "toy: 16x fewer positions", { "font-size": 14, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 340, 300, "per diffusion step", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 520, 130, "compute per step (toy)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 520, y: 146, width: 380, height: 26, rx: 4, fill: "rgba(244,88,122,0.5)", opacity: 0 }, g));
      a.push(TX(g, 530, 164, "pixel-space diffusion", { "font-size": 14, fill: C.ink, opacity: 0 }));
      a.push(S("rect", { x: 520, y: 192, width: 24, height: 26, rx: 4, fill: "rgba(45,212,167,0.7)", opacity: 0 }, g));
      a.push(TX(g, 556, 210, "LDM — 16x shorter", { "font-size": 14, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 520, 262, "like editing a JPEG instead of raw scans:", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 520, 284, "compress once, work small, convert back", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 520, 306, "at the very end", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "compression per side" },
        { x: 480, c: C.teal, label: "fewer values per step" },
        { x: 760, c: C.blue, label: "resolution becomes" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 256; i++) pix[i].setAttribute("opacity", clamp((t - 0.15 - Math.floor(i / 16) * 0.025) / 0.06, 0, 1));
          for (i = 0; i < 64; i++) lat[i].setAttribute("opacity", clamp((t - 0.4 - (i % 8) * 0.03) / 0.06, 0, 1));
          cnt.set(t > 0.9 ? ["4x", "16x", "64²"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — stage 1: train, then freeze ============ */
  step("Step 2 — stage 1: the autoencoder is trained once with reconstruction + rate penalty, then frozen forever.",
    "diffusion never touches raw pixels again — reconstruction quality and the prior stop fighting each other",
    function (g) {
      var i, a = [], im1 = [], im2 = [], dots = mulberry32(7);
      var cols = ["rgba(45,212,167,0.6)", "rgba(90,167,240,0.6)", "rgba(245,166,35,0.6)", "rgba(192,132,252,0.6)"];
      a.push(TX(g, 60, 124, "image x (256²)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 36; i++) im1.push(S("rect", { x: 60 + (i % 6) * 14, y: 150 + Math.floor(i / 6) * 14, width: 12, height: 12, rx: 1, fill: cols[Math.floor(dots() * 4)], opacity: 0 }, g));
      a.push(S("path", { d: "M 156 174 L 176 174 L 176 166 L 188 180 L 176 194 L 176 186 L 156 186 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 196, y: 150, width: 120, height: 60, rx: 10, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 256, 175, "encoder", { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 256, 197, "f = 4", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 322 174 L 342 174 L 342 166 L 354 180 L 342 194 L 342 186 L 322 186 Z", fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 366, 124, "z latent", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 16; i++) a.push(S("rect", { x: 366 + (i % 4) * 15, y: 158 + Math.floor(i / 4) * 15, width: 13, height: 13, rx: 2, fill: "rgba(45,212,167,0.35)", stroke: C.teal, "stroke-width": 0.8, opacity: 0 }, g));
      a.push(S("path", { d: "M 432 174 L 452 174 L 452 166 L 464 180 L 452 194 L 452 186 L 432 186 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 472, y: 150, width: 120, height: 60, rx: 10, fill: "rgba(192,132,252,0.08)", stroke: C.purple, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 532, 175, "decoder", { "font-size": 15, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 532, 197, "f = 4", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 598 174 L 618 174 L 618 166 L 630 180 L 618 194 L 618 186 L 598 186 Z", fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 642, 124, "x̂ reconstruction", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 36; i++) im2.push(S("rect", { x: 642 + (i % 6) * 14, y: 150 + Math.floor(i / 6) * 14, width: 12, height: 12, rx: 1, fill: cols[Math.floor(dots() * 4)], opacity: 0 }, g));
      a.push(S("rect", { x: 60, y: 268, width: 150, height: 36, rx: 8, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 135, 291, "recon loss", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 222, 291, "+", { "font-size": 15, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 244, y: 268, width: 150, height: 36, rx: 8, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 319, 291, "KL or VQ reg", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 472, y: 264, width: 384, height: 44, rx: 8, fill: "rgba(244,88,122,0.08)", stroke: C.red, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 664, 291, "FROZEN — diffusion never touches pixels again", { "font-size": 14, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 60, 356, "stage 1 trained once; stage 2 runs entirely on z — most pixels never enter training", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "times stage 1 trained" },
        { x: 480, c: C.red, label: "pixels seen by stage 2" },
        { x: 760, c: C.teal, label: "compression" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 36; i++) im1[i].setAttribute("opacity", clamp((t - 0.15 - i * 0.004) / 0.06, 0, 1));
          for (i = 0; i < 36; i++) im2[i].setAttribute("opacity", clamp((t - 0.45 - i * 0.004) / 0.06, 0, 1));
          cnt.set(t > 0.9 ? ["1", "0", "f = 4"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — the DDPM recipe on a toy latent ============ */
  step("Step 3 — the same DDPM math runs on the latent: toy value 0.5 + noise 0.3 with ᾱ = 0.8 gives z_t ≈ 0.58.",
    "the forward pass is fixed algebra — only the reverse, predicting ε̂, needs the network",
    function (g) {
      var i, a = [], dots = mulberry32(4);
      a.push(TX(g, 60, 124, "clean z (toy)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 60, y: 140, width: 56, height: 56, rx: 8, fill: "rgba(245,166,35,0.25)", stroke: C.orange, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 88, 174, "0.5", { "font-size": 16, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 132, 174, "+", { "font-size": 18, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 160, 124, "noise ε (toy)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 160, y: 140, width: 56, height: 56, rx: 8, fill: "rgba(90,167,240,0.25)", stroke: C.blue, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 188, 174, "0.3", { "font-size": 16, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 60, 246, "z_t = √ᾱ·z + √(1−ᾱ)·ε   (ᾱ = 0.8)", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 60, 276, "= 0.89·0.5 + 0.45·0.3 ≈ 0.58", { "font-size": 15, fill: C.teal, opacity: 0 }));
      a.push(S("path", { d: "M 240 168 L 300 168 L 300 158 L 322 175 L 300 192 L 300 182 L 240 182 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 336, y: 140, width: 240, height: 110, rx: 10, fill: "rgba(192,132,252,0.08)", stroke: C.purple, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 456, 180, "U-Net", { "font-size": 16, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 456, 206, "predicts ε̂ from z_t, t, cond", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 336, 290, "L_simple = ‖ε − ε̂‖²  — the exact DDPM loss,", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 336, 312, "now on 16x fewer values per step", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 640, 124, "latent after noising (toy)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var nois = [];
      for (var r = 0; r < 8; r++) {
        for (i = 0; i < 8; i++) {
          nois.push(S("rect", { x: 640 + i * 16, y: 140 + r * 16, width: 14, height: 14, rx: 2, fill: C.teal, "fill-opacity": 0.15 + dots() * 0.5, stroke: "rgba(90,167,240,0.5)", "stroke-width": 0.8, opacity: 0 }, g));
        }
      }
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "ᾱ (toy)" },
        { x: 480, c: C.teal, label: "z_t (toy)" },
        { x: 760, c: C.blue, label: "fewer values" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 64; i++) nois[i].setAttribute("opacity", clamp((t - 0.35 - (i % 8) * 0.03) / 0.06, 0, 1));
          cnt.set(t > 0.9 ? ["0.8", "0.58", "16x"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — conditioning through cross-attention ============ */
  step("Step 4 — labels, text or layouts enter only through τ_θ tokens + cross-attention: one architecture, many tasks.",
    "τ_θ maps any condition into tokens; cross-attention is the single doorway for all of them",
    function (g) {
      var i, a = [], q = [], arcs = [];
      a.push(S("rect", { x: 60, y: 116, width: 150, height: 34, rx: 7, fill: "rgba(238,243,248,0.05)", stroke: C.sub, "stroke-width": 1.1, opacity: 0 }, g));
      a.push(TX(g, 135, 138, "class label", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 226, y: 116, width: 150, height: 34, rx: 7, fill: "rgba(238,243,248,0.05)", stroke: C.sub, "stroke-width": 1.1, opacity: 0 }, g));
      a.push(TX(g, 301, 138, "text prompt", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 392, y: 116, width: 150, height: 34, rx: 7, fill: "rgba(238,243,248,0.05)", stroke: C.sub, "stroke-width": 1.1, opacity: 0 }, g));
      a.push(TX(g, 467, 138, "layout / seg", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 262 156 L 278 156 L 278 166 L 286 166 L 270 180 L 254 166 L 262 166 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 150, y: 186, width: 240, height: 52, rx: 10, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 270, 208, "τ_θ transformer", { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 270, 228, "condition → token sequence", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 396 212 L 420 212 L 420 204 L 432 218 L 420 232 L 420 224 L 396 224 Z", fill: C.grey, opacity: 0 }, g));
      for (i = 0; i < 6; i++) {
        a.push(S("rect", { x: 444 + i * 32, y: 200, width: 26, height: 24, rx: 4, fill: "rgba(90,167,240,0.25)", stroke: C.blue, "stroke-width": 1, opacity: 0 }, g));
      }
      a.push(TX(g, 444, 306, "K, V — queried by U-Net", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 660, y: 150, width: 240, height: 110, rx: 10, fill: "rgba(192,132,252,0.08)", stroke: C.purple, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 780, 190, "U-Net", { "font-size": 16, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 780, 216, "cross-attn in every layer", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      for (i = 0; i < 12; i++) q.push(S("rect", { x: 668 + (i % 6) * 24, y: 280 + Math.floor(i / 6) * 20, width: 20, height: 16, rx: 2, fill: "rgba(45,212,167,0.3)", stroke: C.teal, "stroke-width": 0.8, opacity: 0 }, g));
      arcs.push(S("path", { d: "M 680 276 Q 560 262 470 232", fill: "none", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      arcs.push(S("path", { d: "M 728 276 Q 620 258 534 232", fill: "none", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      arcs.push(S("path", { d: "M 776 276 Q 680 262 598 232", fill: "none", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 660, 336, "queries: latent cells", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 372, "one architecture serves text, class and layout tasks — swapping conditions swaps nothing else", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.purple, label: "architectures" },
        { x: 480, c: C.blue, label: "condition types shown" },
        { x: 760, c: C.teal, label: "U-Net layers with cross-attn" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 12; i++) q[i].setAttribute("opacity", clamp((t - 0.4 - i * 0.02) / 0.06, 0, 1));
          for (i = 0; i < 3; i++) arcs[i].setAttribute("opacity", clamp((t - 0.55 - i * 0.05) / 0.08, 0, 1));
          cnt.set(t > 0.9 ? ["1", "3", "all"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — sample with DDIM, decode once ============ */
  step("Step 5 — sampling starts from pure noise in the latent and runs a fixed number of DDIM steps (200 in the Fig. 6 setting), then the frozen decoder renders it.",
    "the expensive reverse process only ever touches the small latent; decoding happens exactly once",
    function (g) {
      var i, r, a = [], grids = [], dots = mulberry32(23);
      a.push(TX(g, 60, 116, "denoising the latent — ~250 DDIM steps (toy)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var labels = ["t = 250  (noise)", "t ≈ 170", "t ≈ 60", "t = 0  (clean)"];
      for (var k = 0; k < 4; k++) {
        var grid = [];
        for (r = 0; r < 8; r++) {
          for (i = 0; i < 8; i++) {
            var d = dots();
            var fill = k === 3 ? ["rgba(45,212,167,0.7)", "rgba(90,167,240,0.7)", "rgba(245,166,35,0.7)", "rgba(192,132,252,0.7)"][Math.floor(d * 4)]
              : k === 0 ? "rgba(61,73,86,0.9)"
              : d > 0.7 - k * 0.2 ? "rgba(45,212,167,0.45)" : "rgba(61,73,86,0.9)";
            grid.push(S("rect", { x: 60 + k * 150 + i * 14, y: 140 + r * 14, width: 12, height: 12, rx: 1, fill: fill, opacity: 0 }, g));
          }
        }
        grids.push(grid);
        a.push(TX(g, 60 + k * 150, 272, labels[k], { "font-size": 14, fill: k === 3 ? C.teal : C.dim, opacity: 0 }));
        if (k < 3) a.push(S("path", { d: "M " + (176 + k * 150) + " 190 L " + (198 + k * 150) + " 190 L " + (198 + k * 150) + " 182 L " + (206 + k * 150) + " 196 L " + (198 + k * 150) + " 210 L " + (198 + k * 150) + " 202 L " + (176 + k * 150) + " 202 Z", fill: C.grey, opacity: 0 }, g));
      }
      a.push(S("path", { d: "M 632 190 L 652 190 L 652 182 L 660 196 L 652 210 L 652 202 L 632 202 Z", fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 664, 124, "frozen decoder", { "font-size": 14, fill: C.purple, opacity: 0 }));
      var fin = [];
      for (r = 0; r < 8; r++) {
        for (i = 0; i < 8; i++) {
          fin.push(S("rect", { x: 664 + i * 14, y: 140 + r * 14, width: 12, height: 12, rx: 1, fill: ["rgba(45,212,167,0.75)", "rgba(90,167,240,0.75)", "rgba(245,166,35,0.75)", "rgba(192,132,252,0.75)"][Math.floor(dots() * 4)], opacity: 0 }, g));
        }
      }
      a.push(TX(g, 664, 272, "one image, 256²", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 320, "classifier-free guidance during sampling sharpens the class — LDM-4-G reaches FID 3.60", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.sub, label: "DDIM steps" },
        { x: 480, c: C.purple, label: "decodes per image" },
        { x: 760, c: C.orange, label: "LDM-4-G params" }
      ]);
      return {
        update: function (t) {
          var k, i2;
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (k = 0; k < 4; k++) for (i2 = 0; i2 < 64; i2++) grids[k][i2].setAttribute("opacity", clamp((t - 0.15 - k * 0.14 - (i2 % 8) * 0.008) / 0.06, 0, 1));
          for (i2 = 0; i2 < 64; i2++) fin[i2].setAttribute("opacity", clamp((t - 0.72 - (i2 % 8) * 0.008) / 0.06, 0, 1));
          cnt.set(t > 0.9 ? ["~250", "1", "400M"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 6 — headline ImageNet results ============ */
  step("Step 6 — ImageNet 256²: guided LDM scores FID 3.60 with 400M params, beating pixel-space ADM-G (4.59, 608M).",
    "quality at a fraction of the compute — the latent space is where the savings live",
    function (g) {
      var i, a = [], bars = [], vals = [];
      var rows = [
        ["LDM-4-G guided — 400M", 3.60, "3.60", C.teal, true],
        ["ADM-G pixel-space — 608M", 4.59, "4.59", C.grey, false],
        ["BigGAN-deep — 340M", 6.95, "6.95", C.grey, false],
        ["LDM-4 unguided — 400M", 10.56, "10.56", C.grey, false],
        ["ADM pixel-space — 554M", 10.94, "10.94", C.grey, false]
      ];
      var X = 300, SC = 42;
      a.push(TX(g, 60, 124, "FID on ImageNet 256×256, class-conditional (Table 3) — lower is better", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 5; i++) {
        var y = 142 + i * 40;
        a.push(TX(g, 60, y + 16, rows[i][0], { "font-size": 14, fill: rows[i][4] ? C.teal : C.dim, "font-weight": rows[i][4] ? 700 : 400, opacity: 0 }));
        bars.push(S("rect", { x: X, y: y, width: 0, height: 22, rx: 3, fill: rows[i][3], opacity: 0 }, g));
        vals.push(TX(g, X + rows[i][1] * SC + 10, y + 16, rows[i][2], { "font-size": 15, fill: rows[i][4] ? C.teal : C.dim, "font-weight": 700, opacity: 0 }));
      }
      a.push(TX(g, 60, 368, "IS for LDM-4-G: 247.67; LDM-4-G beats pixel-space ADM-G with fewer parameters", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "FID (guided)" },
        { x: 480, c: C.blue, label: "IS" },
        { x: 760, c: C.purple, label: "parameters" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 5; i++) {
            var p = ease(clamp((t - 0.12 - i * 0.07) / 0.3, 0, 1));
            bars[i].setAttribute("width", rows[i][1] * SC * p);
            bars[i].setAttribute("opacity", clamp((t - 0.08 - i * 0.07) / 0.08, 0, 1));
            vals[i].setAttribute("opacity", clamp((p - 0.9) / 0.1, 0, 1));
          }
          cnt.set(t > 0.9 ? ["3.60", "247.67", "400M"] : ["", "", ""]);
        }
      };
    });

  /* ============ mount ============ */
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
    TX(svg, 40, 54, "Latent Diffusion: denoise the latent", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Compress images 4x per side, run the DDPM in the tiny latent, condition via cross-attention", { "font-size": 17, fill: C.sub });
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