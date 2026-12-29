/* AudioLDM — Text-to-Audio Generation with Latent Diffusion Models (ICML 2023).
 * Train a latent diffusion model on CLAP AUDIO embeddings, sample with TEXT embeddings.
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/audioldm-icml2023.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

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

  /* small latent grid (rows x cols of cells) at (x, y), cell size cs */
  function latGrid(g, x, y, rows, cols, cs, fills, els) {
    var r, c, el;
    for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) {
      el = S("rect", {
        x: x + c * cs, y: y + r * cs, width: cs - 3, height: cs - 3, rx: 2,
        fill: fills[(r * cols + c) % fills.length], opacity: 0
      }, g);
      els.push(el);
    }
  }
  var NOISE_FILL = ["#1b2530", "#22303e", "#182029", "#2a3a4a"];
  var CLEAN_FILL = ["#123a30", "#155443", "#0f4638", "#1a6b52"];

  /* ============ scene 1 — training never sees a caption ============ */
  step("Training never sees a caption: the U-Net learns to denoise latents conditioned on CLAP AUDIO embeddings.",
    "Eq. 3: minimize ||eps - eps_theta(z_n, n, E^x)||^2 - condition dropped 10% of the time for guidance.",
    function (g) {
      var els = [];
      els.push(TX(g, 250, 118, "Audio side (training data only)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(S("polyline", { points: wavePath(90, 130, 320, 44), fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(TX(g, 250, 190, "waveform 16 kHz  ->  mel 64 bands", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      els.push(S("rect", { x: 150, y: 202, width: 200, height: 42, rx: 6, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 250, 220, "VAE encoder, r = 4", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(TX(g, 250, 236, "recon + adversarial + Gaussian loss", { "font-size": 10, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      els.push(S("line", { x1: 250, y1: 244, x2: 250, y2: 262, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      latGrid(g, 202, 266, 3, 4, 24, CLEAN_FILL, els);
      els.push(TX(g, 250, 356, "clean latent z0", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));

      els.push(S("rect", { x: 560, y: 140, width: 260, height: 46, rx: 6, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 690, 160, "CLAP audio encoder (HTSAT)", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(TX(g, 690, 176, "frozen after pretraining", { "font-size": 10, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      els.push(S("line", { x1: 412, y1: 163, x2: 556, y2: 163, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(S("rect", { x: 598, y: 210, width: 184, height: 34, rx: 17, fill: "#1d2733", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 690, 232, "E^x  audio embedding", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      els.push(S("line", { x1: 690, y1: 186, x2: 690, y2: 206, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));

      els.push(S("rect", { x: 420, y: 300, width: 300, height: 64, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      els.push(TX(g, 570, 326, "U-Net noise predictor", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(TX(g, 570, 348, "181M (S) / 739M (L) params - one RTX 3090", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      els.push(S("polyline", { points: "250,344 250,332 416,332", fill: "none", stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(S("polyline", { points: "690,244 690,282 640,282 640,296", fill: "none", stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(TX(g, 330, 322, "+ noise z_n", { "font-size": 12, fill: C.dim, opacity: 0 }));

      var ctr = makeCounters(g, [
        { x: 250, c: C.teal, label: "AudioCaps hours (145 -> 8886 full)" },
        { x: 570, c: C.blue, label: "GPUs needed to train" },
        { x: 830, c: C.orange, label: "captions seen in training" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set([(145 + 8741 * clamp(e * 1.1 - 0.1, 0, 1)).toFixed(0), (1 + (e > 0.6 ? 0 : 1)).toFixed(0), "0"]);
        }
      };
    });

  /* ============ scene 2 — sampling swaps the condition for text ============ */
  step("At sampling the condition slot is simply filled with the CLAP TEXT embedding of the prompt.",
    "CLAP guarantees E^x and E^y live in the same space, so the audio-trained network obeys text.",
    function (g) {
      var els = [];
      els.push(TX(g, 210, 122, "Prompt", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(S("rect", { x: 80, y: 136, width: 260, height: 48, rx: 8, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 210, 166, "\u201Ca cat is meowing\u201D", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(S("line", { x1: 210, y1: 184, x2: 210, y2: 204, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(S("rect", { x: 80, y: 208, width: 260, height: 46, rx: 6, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 210, 228, "CLAP text encoder (RoBERTa)", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(TX(g, 210, 244, "frozen - same space as audio side", { "font-size": 10, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      els.push(S("rect", { x: 118, y: 278, width: 184, height: 34, rx: 17, fill: "#12312a", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 210, 300, "E^y  text embedding", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      els.push(S("line", { x1: 210, y1: 254, x2: 210, y2: 274, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));

      els.push(S("polyline", { points: "306,295 380,295 380,262 470,262", fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      els.push(S("rect", { x: 400, y: 150, width: 170, height: 40, rx: 8, fill: "#141b23", stroke: C.dim, opacity: 0 }, g));
      els.push(TX(g, 485, 175, "E^x (training slot)", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      els.push(S("line", { x1: 485, y1: 194, x2: 485, y2: 236, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 4", opacity: 0 }, g));
      els.push(TX(g, 560, 218, "SWAP", { "font-size": 14, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 }));

      els.push(S("rect", { x: 480, y: 240, width: 240, height: 66, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      els.push(TX(g, 600, 266, "same trained U-Net", { "font-size": 14, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(TX(g, 600, 288, "conditioned on E^y, DDIM reverse", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      els.push(S("line", { x1: 720, y1: 273, x2: 764, y2: 273, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(S("polyline", { points: wavePath(770, 240, 150, 64), fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(TX(g, 845, 322, "generated audio", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 }));

      var ctr = makeCounters(g, [
        { x: 210, c: C.blue, label: "text seen during training" },
        { x: 600, c: C.teal, label: "shared embedding space (CLAP)" },
        { x: 845, c: C.orange, label: "output sample rate (kHz)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["0", "1", (16 * clamp(e * 1.2 - 0.2, 0, 1)).toFixed(0)]);
        }
      };
    });

  /* ============ scene 3 — diffusion in latent space with CFG ============ */
  step("Reverse diffusion turns pure noise into a latent in 200 DDIM steps; CFG steers with w = 2 (the paper's main setting).",
    "eps_hat = w eps(z, n, empty) + (1-w) eps(z, n, E^y) - FD drops 55.84 -> 29.48 from 10 to 200 steps.",
    function (g) {
      var els = [];
      els.push(TX(g, 180, 128, "z_N : pure noise", { "font-size": 15, "font-weight": 700, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      latGrid(g, 100, 142, 4, 5, 30, NOISE_FILL, els);
      els.push(S("polyline", { points: "268,202 330,202", fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      els.push(S("polyline", { points: "322,196 332,202 322,208", fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      els.push(TX(g, 300, 286, "200 DDIM steps", { "font-size": 12, "text-anchor": "middle", fill: C.teal, opacity: 0 }));
      els.push(TX(g, 420, 128, "z_0 : clean latent", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      latGrid(g, 350, 142, 4, 5, 30, CLEAN_FILL, els);

      els.push(TX(g, 700, 122, "Classifier-free guidance (w = 2)", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(S("rect", { x: 560, y: 140, width: 120, height: 36, rx: 6, fill: "#12312a", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 620, 163, "cond E^y", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      els.push(S("rect", { x: 560, y: 216, width: 120, height: 36, rx: 6, fill: "#141b23", stroke: C.dim, opacity: 0 }, g));
      els.push(TX(g, 620, 239, "uncond (empty)", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      els.push(S("line", { x1: 684, y1: 158, x2: 760, y2: 186, stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(S("line", { x1: 684, y1: 234, x2: 760, y2: 206, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 4", opacity: 0 }, g));
      els.push(S("rect", { x: 764, y: 172, width: 150, height: 40, rx: 6, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 839, 190, "eps_hat, w = 2", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      els.push(TX(g, 839, 206, "w cond + (1-w) uncond", { "font-size": 10, "text-anchor": "middle", fill: C.dim, opacity: 0 }));

      var xs = [560, 620, 680, 740, 800], ys = [55.84, 42.84, 35.71, 30.17, 29.48], i;
      var pts = [];
      for (i = 0; i < xs.length; i++) pts.push(xs[i] + "," + (300 + (ys[i] - 29) * 3.4).toFixed(0));
      els.push(S("polyline", { points: pts.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g));
      for (i = 0; i < xs.length; i++) {
        els.push(S("circle", { cx: xs[i], cy: (300 + (ys[i] - 29) * 3.4).toFixed(0), r: 4, fill: C.blue, opacity: 0 }, g));
        els.push(TX(g, xs[i], 384, String([10, 25, 50, 100, 200][i]), { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      }
      els.push(TX(g, 548, 306, "FD", { "font-size": 12, "text-anchor": "end", fill: C.dim, opacity: 0 }));
      els.push(TX(g, 560, 404, "DDIM steps (Table 7): 55.84 -> 29.48", { "font-size": 12, fill: C.dim, opacity: 0 }));

      var ctr = makeCounters(g, [
        { x: 250, c: C.blue, label: "DDIM steps for FD 29.48" },
        { x: 600, c: C.orange, label: "guidance scale w (best FD/KL)" },
        { x: 850, c: C.teal, label: "FD at 200 steps" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set([(200 * clamp(e * 1.15 - 0.15, 0, 1)).toFixed(0), "3", (55.84 - 26.36 * e).toFixed(2)]);
        }
      };
    });

  /* ============ scene 4 — three ablations, one verdict ============ */
  step("Audio conditioning wins at every scale, r = 4 is the sweet spot, and 100-200 DDIM steps saturate.",
    "Tables 3, 4, 7: FD 25.79 (text) vs 23.31 (audio); r=4/8/16 -> 29.48/33.50/34.32; 200 steps -> FD 29.48.",
    function (g) {
      var els = [], bars = [], i;
      function bar(x, w, fd, scale, color) {
        var r = S("rect", { x: x, y: 390, width: w, height: 0, rx: 3, fill: color, opacity: 0 }, g);
        bars.push({ r: r, h: fd * scale });
        els.push(r);
      }
      els.push(TX(g, 175, 140, "Conditioning, L-Full (Table 3)", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      bar(110, 54, 25.79, 7, C.orange);
      bar(186, 54, 23.31, 7, C.teal);
      els.push(TX(g, 137, 390 - 25.79 * 7 - 8, "25.79", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      els.push(TX(g, 213, 390 - 23.31 * 7 - 8, "23.31", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      els.push(TX(g, 137, 410, "text E^y", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      els.push(TX(g, 213, 410, "audio E^x", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 }));

      els.push(TX(g, 480, 140, "VAE compression (Table 4)", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      bar(404, 46, 29.48, 6, C.teal);
      bar(458, 46, 33.50, 6, C.orange);
      bar(512, 46, 34.32, 6, C.red);
      els.push(TX(g, 427, 390 - 29.48 * 6 - 8, "29.48", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      els.push(TX(g, 481, 390 - 33.50 * 6 - 8, "33.50", { "font-size": 12, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      els.push(TX(g, 535, 390 - 34.32 * 6 - 8, "34.32", { "font-size": 12, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      els.push(TX(g, 427, 410, "r=4", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      els.push(TX(g, 481, 410, "r=8", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      els.push(TX(g, 535, 410, "r=16", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 }));

      els.push(TX(g, 790, 140, "DDIM steps, FD (Table 7)", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      var xs = [690, 740, 790, 840, 890], ys = [55.84, 42.84, 35.71, 30.17, 29.48], pts = [];
      for (i = 0; i < xs.length; i++) pts.push(xs[i] + "," + (190 + (ys[i] - 29) * 3.6).toFixed(0));
      els.push(S("polyline", { points: pts.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g));
      for (i = 0; i < xs.length; i++) {
        els.push(S("circle", { cx: xs[i], cy: (190 + (ys[i] - 29) * 3.6).toFixed(0), r: 4, fill: C.blue, opacity: 0 }, g));
        els.push(TX(g, xs[i], 300, String([10, 25, 50, 100, 200][i]), { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      }
      els.push(TX(g, 690, 176, "55.84", { "font-size": 12, fill: C.blue, opacity: 0 }));
      els.push(TX(g, 890, 320, "29.48 @ 200", { "font-size": 12, fill: C.blue, "text-anchor": "end", opacity: 0 }));

      var ctr = makeCounters(g, [
        { x: 175, c: C.teal, label: "FD, audio conditioning (L-Full)" },
        { x: 480, c: C.orange, label: "best compression level r" },
        { x: 790, c: C.teal, label: "best KL (L-Full, Table 1)" }
      ]);
      var e2 = 0;
      return {
        update: function (t) {
          var e = ease(t), kk;
          e2 = clamp(e * 1.2 - 0.15, 0, 1);
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          for (kk = 0; kk < bars.length; kk++) {
            bars[kk].r.setAttribute("height", (bars[kk].h * e2).toFixed(1));
            bars[kk].r.setAttribute("y", (390 - bars[kk].h * e2).toFixed(1));
          }
          ctr.set([(25.79 - 2.48 * e2).toFixed(2), "4", (1.97 - 0.38 * e2).toFixed(2)]);
        }
      };
    });

  /* ============ scene 5 — zero-shot editing with the same denoiser ============ */
  step("No retraining: shallow reverse restyles audio, mask-swap inpainting fills gaps and restores bandwidth.",
    "Eq. 10-11: style transfer from n0 = 3N/4; mask swap z' = (1-m) z + m z^ob (Table 5).",
    function (g) {
      var els = [], i, r, c;
      els.push(TX(g, 240, 122, "Style transfer (shallow reverse)", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(S("polyline", { points: wavePath(80, 138, 150, 40), fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(TX(g, 155, 194, "source audio", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      els.push(S("line", { x1: 236, y1: 158, x2: 268, y2: 158, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(S("rect", { x: 272, y: 136, width: 130, height: 44, rx: 6, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 337, 155, "noise to n0", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(TX(g, 337, 171, "n0 = 3N/4", { "font-size": 11, "text-anchor": "middle", fill: C.orange, opacity: 0 }));
      els.push(S("line", { x1: 406, y1: 158, x2: 438, y2: 158, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(S("rect", { x: 442, y: 130, width: 190, height: 56, rx: 6, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 537, 152, "reverse p(z:0..n0 | E^y)", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(TX(g, 537, 170, "prompt: \u201Ccathedral reverb\u201D", { "font-size": 11, "text-anchor": "middle", fill: C.teal, opacity: 0 }));
      els.push(S("polyline", { points: wavePath(80, 220, 150, 40), fill: "none", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(TX(g, 155, 276, "restyled output", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      els.push(TX(g, 337, 240, "n0 near N = erase source", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      els.push(TX(g, 337, 258, "= pure generation", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));

      els.push(TX(g, 740, 122, "Inpainting & super-resolution (mask swap)", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      for (r = 0; r < 4; r++) for (c = 0; c < 6; c++) {
        var masked = (c === 2 || c === 3);
        els.push(S("rect", {
          x: 640 + c * 34, y: 140 + r * 30, width: 30, height: 26, rx: 3,
          fill: masked ? "none" : "#155443", stroke: masked ? C.orange : "none",
          "stroke-dasharray": masked ? "4 3" : "none", opacity: 0
        }, g));
      }
      els.push(TX(g, 741, 276, "orange = regenerate (m=1), teal = keep z^ob", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      els.push(S("rect", { x: 640, y: 292, width: 204, height: 34, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 742, 314, "z' = (1-m) z + m z^ob", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      els.push(TX(g, 640, 356, "SR AudioCaps LSD:  2.76 -> 1.43", { "font-size": 13, fill: C.teal, opacity: 0 }));
      els.push(TX(g, 640, 378, "Inpaint FAD:  10.86 -> 1.92", { "font-size": 13, fill: C.teal, opacity: 0 }));

      var ctr = makeCounters(g, [
        { x: 240, c: C.orange, label: "shallow-reverse start 3N/4" },
        { x: 620, c: C.teal, label: "SR LSD, AudioLDM-L (Table 5)" },
        { x: 850, c: C.teal, label: "inpaint FAD, AudioLDM-L" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["3N/4", (2.76 - 1.33 * e).toFixed(2), (10.86 - 8.94 * e).toFixed(2)]);
        }
      };
    });

  /* ============ scene 6 — headline: one GPU beats 32 V100s ============ */
  step("Headline result: AudioLDM-L-Full reaches FD 23.31 on AudioCaps - better than 32-V100 DiffSound, on one GPU.",
    "Table 1: DiffSound 47.68 (5420 h, 32x V100) vs AudioLDM-L-Full 23.31 (8886 h, single RTX 3090 / A100).",
    function (g) {
      var els = [], bars = [], i;
      els.push(TX(g, 480, 126, "Fréchet Distance on AudioCaps test (lower is better)", { "font-size": 19, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      var data = [
        ["DiffSound", 47.68, C.red, "32x V100, 5420 h"],
        ["AudioLDM-S", 29.48, C.blue, "1x GPU, 145 h"],
        ["AudioLDM-L", 27.12, C.blue, "1x GPU, 145 h"],
        ["AudioLDM-L-Full", 23.31, C.teal, "1x GPU, 8886 h"]
      ];
      for (i = 0; i < data.length; i++) {
        var x = 120 + i * 180, w = 120, h = data[i][1] * 4.4;
        var rect = S("rect", { x: x, y: 420, width: w, height: 0, rx: 4, fill: data[i][2], opacity: 0 }, g);
        bars.push({ r: rect, h: h });
        els.push(rect);
        els.push(TX(g, x + w / 2, 420 - h - 10, data[i][1].toFixed(2), { "font-size": 17, "font-weight": 800, fill: data[i][2], "text-anchor": "middle", opacity: 0 }));
        els.push(TX(g, x + w / 2, 442, data[i][0], { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        els.push(TX(g, x + w / 2, 460, data[i][3], { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      }
      els.push(S("line", { x1: 90, y1: 420, x2: 870, y2: 420, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      els.push(TX(g, 480, 168, "OVL 65.91 / REL 65.97 human scores - ground truth is 83.61 / 80.11", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      var e2 = 0;
      return {
        update: function (t) {
          var e = ease(t), kk;
          e2 = clamp(e * 1.15 - 0.1, 0, 1);
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          for (kk = 0; kk < bars.length; kk++) {
            bars[kk].r.setAttribute("height", (bars[kk].h * e2).toFixed(1));
            bars[kk].r.setAttribute("y", (420 - bars[kk].h * e2).toFixed(1));
          }
        }
      };
    });

  /* ---------- mount ---------- */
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

    TX(svg, 40, 54, "AudioLDM: latent diffusion, trained on audio", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "CLAP aligns audio and text - so the diffusion model never needs a caption during training.", { "font-size": 17, fill: C.sub });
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