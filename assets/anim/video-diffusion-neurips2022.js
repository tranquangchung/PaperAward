/* Video Diffusion Models (arXiv 2204.03458, NeurIPS 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/video-diffusion-neurips2022.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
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
  /* ============ scene 1 — space-time factorized 3D U-Net (Figure 1) ============ */
  step("VDM turns the image U-Net into a video model without redesigning it: convolutions never mix frames, and temporal attention is the only place frames talk.",
    "Figure 1: space-only 1\u00D73\u00D73 convs + temporal attention — frames ride the batch axis of an image model",
    function (g) {
      var q1 = S("g", {}, g), q2 = S("g", {}, g);
      /* left: U-Net schematic */
      box(q1, 40, 108, 420, 264, C.line, null);
      TX(q1, 55, 132, "Factorized 3D U-Net (Figure 1)", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
      var lv = [
        { x: 60, y: 150, w: 86, h: 44, lab: "M1" }, { x: 158, y: 186, w: 78, h: 44, lab: "M2" },
        { x: 248, y: 222, w: 70, h: 44, lab: "M3" }, { x: 330, y: 258, w: 62, h: 44, lab: "MK" }
      ];
      lv.forEach(function (L) {
        box(q1, L.x, L.y, L.w, L.h, C.blue, null);
        TX(q1, L.x + L.w / 2, L.y + 19, L.lab, { "font-size": 13, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
        TX(q1, L.x + L.w / 2, L.y + 36, L.w >= 78 ? "conv + SA + TA" : "conv+SA+TA", { "font-size": 8.5, fill: C.dim, "text-anchor": "middle" });
      });
      for (var i = 0; i < 3; i++) {
        var a = lv[i], b = lv[i + 1];
        arrow(q1, a.x + a.w, a.y + a.h / 2, b.x - 4, b.y + b.h / 2, C.dim);
        S("path", { d: "M" + (a.x + a.w / 2) + "," + (a.y + a.h) + " C" + (a.x + a.w / 2 + 40) + "," + (a.y + 100) + " " + (b.x + b.w / 2 - 40) + "," + (b.y - 60) + " " + (b.x + b.w / 2) + "," + (b.y - 4), fill: "none", stroke: C.teal, "stroke-width": 1.6, "stroke-dasharray": "4,4" }, q1);
      }
      box(q1, 330, 322, 62, 34, C.violet, null);
      TX(q1, 361, 343, "\u00B2\u00D7 down", { "font-size": 10, fill: C.ink, "text-anchor": "middle" });
      TX(q1, 55, 344, "skip arcs: upsampling \u2190 downsampling", { "font-size": 11.5, fill: C.sub });
      TX(q1, 55, 362, "TA uses relative position embeddings", { "font-size": 11.5, fill: C.sub });
      /* right: tensor decomposition */
      box(q2, 490, 108, 430, 264, C.line, null);
      TX(q2, 505, 132, "One 4D block: frames \u00D7 H \u00D7 W \u00D7 C", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
      var fc = ["#5b93c9", "#497fb1", "#376b99", "#255781"];
      for (var f = 0; f < 4; f++) {
        box(q2, 515 + f * 100, 160, 82, 82, C.line, null);
        for (var r = 0; r < 3; r++) S("rect", { x: 523 + f * 100, y: 168 + r * 23, width: 66, height: 18, rx: 3, fill: fc[f], stroke: C.line }, q2);
        TX(q2, 556 + f * 100, 262, "frame " + (f + 1), { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      }
      S("rect", { x: 505, y: 150, width: 405, height: 100, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "5,4" }, q2);
      TX(q2, 707, 284, "conv 1\u00D73\u00D73: mixes H,W,C — never frames", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      box(q2, 515, 300, 385, 56, C.teal, null);
      TX(q2, 707, 324, "temporal attention (after SA)", { "font-size": 12, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      TX(q2, 707, 344, "the ONLY cross-frame interaction — space = batch", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          q1.setAttribute("opacity", clamp(ease(t) * 2.6, 0, 1));
          q2.setAttribute("opacity", clamp(ease(t) * 2.6 - 0.6, 0, 1));
        }
      };
    });

  /* ============ scene 2 — joint image + video training (Table 4) ============ */
  step("Video batches are expensive, so gradients are noisy. Appending random single-image frames to the batch adds independent examples — masked so videos stay uncontaminated.",
    "Table 4: 0 \u2192 8 image frames per batch cuts text-to-video FVD 202.28 \u2192 57.84 (FID-avg 37.52 \u2192 15.57)",
    function (g) {
      var q1 = S("g", {}, g), q2 = S("g", {}, g);
      /* left: batch composition */
      box(q1, 40, 108, 430, 270, C.line, null);
      TX(q1, 55, 132, "One training batch", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
      TX(q1, 55, 162, "video clip (16 frames, masked among themselves)", { "font-size": 11.5, fill: C.dim });
      var vf = ["#5b93c9", "#497fb1", "#376b99", "#2e618d", "#255781", "#1c4d75", "#1c4d75", "#152944"];
      for (var i = 0; i < 8; i++) S("rect", { x: 60 + i * 34, y: 174, width: 28, height: 34, rx: 3, fill: vf[i], stroke: C.line }, q1);
      S("path", { d: "M60,216 Q197,242 334,216", fill: "none", stroke: C.blue, "stroke-width": 1.6 }, q1);
      TX(q1, 197, 250, "temporal attention inside clip", { "font-size": 11, fill: C.blue, "text-anchor": "middle" });
      TX(q1, 55, 278, "+ independent image frames (e.g. 8)", { "font-size": 11.5, fill: C.dim });
      for (var j = 0; j < 8; j++) S("rect", { x: 60 + j * 34, y: 290, width: 28, height: 28, rx: 3, fill: "#3a4654", stroke: C.line }, q1);
      S("line", { x1: 55, y1: 262, x2: 455, y2: 262, stroke: C.red, "stroke-width": 1.6, "stroke-dasharray": "5,4" }, q1);
      TX(q1, 448, 254, "mask: image \u2194 video", { "font-size": 11, fill: C.red, "text-anchor": "end" });
      TX(q1, 55, 340, "same \u03B5-prediction loss; images are just more data", { "font-size": 12, fill: C.sub });
      TX(q1, 55, 362, "FID-avg 37.52 \u2192 18.62 \u2192 15.57  \u00B7  IS-avg 7.91 \u2192 9.02 \u2192 9.32", { "font-size": 11.5, fill: C.dim });
      /* right: Table 4 bars */
      box(q2, 500, 108, 420, 252, C.line, null);
      TX(q2, 515, 132, "FVD vs image frames (Table 4)", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
      S("line", { x1: 560, y1: 320, x2: 890, y2: 320, stroke: C.dim, "stroke-width": 1.4 }, q2);
      var rows = [
        { lab: "0 imgs", v: 202.28, h: 118, col: C.red },
        { lab: "4 imgs", v: 68.11, h: 40, col: C.orange },
        { lab: "8 imgs", v: 57.84, h: 34, col: C.teal }
      ];
      var bars = [];
      rows.forEach(function (r, i) {
        var x = 585 + i * 105;
        var b = S("rect", { x: x, y: 320 - r.h, width: 64, height: r.h, rx: 3, fill: r.col }, q2);
        bars.push({ el: b, h: r.h });
        TX(q2, x + 32, 338, r.lab, { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        TX(q2, x + 32, 320 - r.h - 8, String(r.v), { "font-size": 12.5, fill: r.col, "font-weight": 700, "text-anchor": "middle" });
      });
      TX(q2, 890, 170, "gradient variance \u2193 \u21D2 quality \u2191", { "font-size": 12, fill: C.sub, "text-anchor": "end" });
      return {
        update: function (t) {
          q1.setAttribute("opacity", clamp(ease(t) * 2.5, 0, 1));
          q2.setAttribute("opacity", clamp(ease(t) * 2.5 - 0.6, 0, 1));
          bars.forEach(function (b, i) {
            var k = clamp(ease(t) * 2.2 - i * 0.12, 0, 1);
            b.el.setAttribute("height", Math.max(0.001, k * b.h));
            b.el.setAttribute("y", 320 - k * b.h);
          });
        }
      };
    });

  /* ============ scene 3 — reconstruction guidance for long videos (Figure 4, Table 6) ============ */
  step("Beyond the trained length, VDM grows videos block by block. Naive replacement loses coherence — the guidance gradient ties each new block to what the committed clip predicts.",
    "Eq 7 + Table 6 (w=2): recon guidance FVD 136.22 vs replacement 451.45 on 64-frame extension",
    function (g) {
      var q1 = S("g", {}, g), q2 = S("g", {}, g);
      /* left: two rows of frames */
      box(q1, 40, 108, 430, 236, C.line, null);
      TX(q1, 55, 132, "16 committed \u2192 64 generated frames", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
      TX(q1, 55, 158, "replacement (incoherent)", { "font-size": 11.5, fill: C.red });
      var bad = ["#8a4a5a", "#3d6f9e", "#9e7b4f", "#4a86c5", "#6b4a8a", "#8a5a44", "#3d8a6f", "#8a4a5a"];
      for (var i = 0; i < 8; i++) S("rect", { x: 60 + i * 49, y: 170, width: 43, height: 30, rx: 3, fill: bad[i], stroke: C.line }, q1);
      TX(q1, 55, 222, "reconstruction guidance (coherent)", { "font-size": 11.5, fill: C.teal });
      var good = ["#1c4d75", "#255781", "#2e618d", "#376b99", "#4075a5", "#497fb1", "#5289bd", "#5b93c9"];
      for (var j = 0; j < 8; j++) S("rect", { x: 60 + j * 49, y: 234, width: 43, height: 30, rx: 3, fill: good[j], stroke: C.line }, q1);
      S("rect", { x: 54, y: 164, width: 402, height: 42, rx: 4, fill: "none", stroke: C.red, "stroke-width": 1.4, "stroke-dasharray": "4,4" }, q1);
      S("rect", { x: 54, y: 228, width: 402, height: 42, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 1.4, "stroke-dasharray": "4,4" }, q1);
      TX(q1, 55, 296, "Figure 4: rows jump between scenes (left) vs one smooth", { "font-size": 11.5, fill: C.sub });
      TX(q1, 55, 314, "motion across blocks (right)", { "font-size": 11.5, fill: C.sub });
      TX(q1, 55, 334, "conditioning clip a is re-noised exactly each step", { "font-size": 11.5, fill: C.dim });
      /* right: the gradient */
      box(q2, 500, 108, 420, 236, C.line, null);
      TX(q2, 515, 132, "Missing score term (eq 7)", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
      box(q2, 520, 150, 380, 40, C.blue, null);
      TX(q2, 710, 175, "replacement follows E[x_b | z_t]", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
      TX(q2, 710, 210, "guidance adds", { "font-size": 11.5, fill: C.dim });
      box(q2, 520, 220, 380, 56, C.teal, null);
      TX(q2, 710, 244, "\u2212 w_r \u00B7 \u03B1_t\u00B2/2 \u00B7 \u2207 ||x\u1D43 \u2212 x\u0302\u1D43(z_t)||\u00B2", { "font-size": 14.5, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      TX(q2, 710, 266, "= grad of log q(x_a | z_t): the conditional score", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      TX(q2, 515, 302, "same gradient drives extension AND super-res", { "font-size": 12, fill: C.sub });
      TX(q2, 515, 322, "(64 \u2192 128 via downsampling, eq 8)", { "font-size": 12, fill: C.sub });
      /* bottom chips */
      var chips = [
        { x: 120, w: 320, col: C.teal, lab: "reconstruction guidance \u00B7 FVD", val: "136.22" },
        { x: 490, w: 320, col: C.red, lab: "replacement \u00B7 FVD", val: "451.45" }
      ];
      chips.forEach(function (cd) {
        box(g, cd.x, 376, cd.w, 64, cd.col, null);
        TX(g, cd.x + cd.w / 2, 400, cd.lab, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        TX(g, cd.x + cd.w / 2, 430, cd.val, { "font-size": 19, fill: cd.col, "font-weight": 800, "text-anchor": "middle" });
      });
      return {
        update: function (t) {
          q1.setAttribute("opacity", clamp(ease(t) * 2.5, 0, 1));
          q2.setAttribute("opacity", clamp(ease(t) * 2.5 - 0.6, 0, 1));
        }
      };
    });

  /* ============ scene 4 — text-conditioned cascade (Figure 2, Table 5) ============ */
  step("For text-to-video, BERT sentence embeddings enter every residual block via MLPs, and classifier-free guidance sharpens prompt fidelity. A cascade doubles resolution and length.",
    "Figure 2 + Table 5: 16\u00D764\u00D764 frameskip-4 \u2192 64\u00D7128\u00D7128 frameskip-1; CFG w=2 gives FID-avg 10.53",
    function (g) {
      var q1 = S("g", {}, g), q2 = S("g", {}, g);
      /* left: cascade pipeline */
      box(q1, 40, 108, 430, 252, C.line, null);
      TX(q1, 55, 132, "Cascade (Figure 2)", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
      box(q1, 60, 150, 130, 50, C.violet, null);
      TX(q1, 125, 171, "text prompt", { "font-size": 12.5, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      TX(q1, 125, 190, "BERT-L embed", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
      arrow(q1, 194, 175, 224, 175, C.dim);
      box(q1, 230, 144, 120, 62, C.blue, null);
      TX(q1, 290, 168, "base model", { "font-size": 12.5, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      TX(q1, 290, 188, "16\u00D764\u00D764 fs4", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      arrow(q1, 354, 175, 384, 175, C.dim);
      box(q1, 390, 144, 70, 62, C.teal, null);
      TX(q1, 425, 168, "res +", { "font-size": 12.5, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      TX(q1, 425, 188, "extend", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      var lo = ["#255781", "#2e618d", "#376b99", "#4075a5"];
      for (var i = 0; i < 4; i++) S("rect", { x: 60 + i * 40, y: 224, width: 34, height: 24, rx: 3, fill: lo[i], stroke: C.line }, q1);
      TX(q1, 230, 240, "\u2193 treated as ground truth", { "font-size": 11, fill: C.dim });
      arrow(q1, 150, 254, 150, 272, C.dim);
      box(q1, 60, 278, 130, 56, C.blue, null);
      TX(q1, 125, 300, "refine model", { "font-size": 12.5, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      TX(q1, 125, 320, "9\u00D7128\u00D7128 fs1", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      var hi = ["#1c4d75", "#255781", "#2e618d", "#376b99", "#4075a5", "#497fb1", "#5289bd", "#5b93c9", "#5b93c9"];
      for (var j = 0; j < 9; j++) S("rect", { x: 205 + j * 28, y: 290, width: 24, height: 32, rx: 3, fill: hi[j], stroke: C.line }, q1);
      TX(q1, 55, 350, "64 frames at 2\u00D7 resolution, still conditioned on text", { "font-size": 11.5, fill: C.sub });
      /* right: CFG weights */
      box(q2, 500, 108, 420, 252, C.line, null);
      TX(q2, 515, 132, "Classifier-free guidance (Table 5)", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
      box(q2, 520, 150, 380, 46, C.line, null);
      TX(q2, 710, 179, "\u03B5 = (1+w)\u00B7\u03B5(z_t, c) \u2212 w\u00B7\u03B5(z_t)   (eq 6)", { "font-size": 13.5, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      var ws = [
        { w: "w = 1", fid: "12.49", fvd: "41.65" },
        { w: "w = 2", fid: "10.53", fvd: "50.19" },
        { w: "w = 5", fid: "13.54", fvd: "163.74" }
      ];
      ws.forEach(function (r, i) {
        var y = 216 + i * 44;
        box(q2, 520, y, 380, 36, i === 1 ? C.teal : C.line, null);
        TX(q2, 536, y + 23, r.w, { "font-size": 12.5, fill: i === 1 ? C.teal : C.sub, "font-weight": 700 });
        TX(q2, 660, y + 23, "FID-avg " + r.fid, { "font-size": 12.5, fill: C.sub });
        TX(q2, 800, y + 23, "FVD " + r.fvd, { "font-size": 12.5, fill: i === 1 ? C.teal : C.dim });
      });
      TX(q2, 515, 352, "w=2 balances fidelity and motion (frameskip 1)", { "font-size": 12, fill: C.sub });
      return {
        update: function (t) {
          q1.setAttribute("opacity", clamp(ease(t) * 2.5, 0, 1));
          q2.setAttribute("opacity", clamp(ease(t) * 2.5 - 0.6, 0, 1));
        }
      };
    });

  /* ============ scene 5 — headline (Tables 1, 2, 3) ============ */
  step("One factorized architecture, trained once per setting, beats GANs and transformers on unconditional, predictive, and text-to-video generation.",
    "VDM (Tables 1\u20133): UCF101 FID 295 \u00B7 BAIR FVD 66.92 \u00B7 Kinetics-600 FVD 16.2",
    function (g) {
      var q1 = S("g", {}, g), q2 = S("g", {}, g);
      box(q1, 55, 112, 400, 118, C.teal, null);
      TX(q1, 255, 140, "Unconditional UCF101 (Table 1)", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      TX(q1, 255, 178, "FID 295 \u00B1 3", { "font-size": 27, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      TX(q1, 255, 210, "16\u00D764\u00D764 — TGAN-v2: 3431 \u00B1 19; real data: 60.2", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      box(q1, 505, 112, 400, 118, C.blue, null);
      TX(q1, 705, 140, "Video prediction (Tables 2\u20133)", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      TX(q1, 705, 178, "FVD 66.92 / 16.2", { "font-size": 27, fill: C.blue, "font-weight": 800, "text-anchor": "middle" });
      TX(q1, 705, 210, "BAIR / Kinetics-600 — TrIVD-GAN-FP: 25.74 on Kinetics", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var fc = ["#5b93c9", "#497fb1", "#376b99", "#2e618d", "#255781", "#1c4d75", "#152944", "#0d1b32"];
      for (var i = 0; i < 8; i++) S("rect", { x: 70 + i * 105, y: 258, width: 56, height: 56, rx: 6, fill: fc[i], stroke: C.line }, q1);
      TX(q1, 70, 336, "16 frames, 64\u00D764, frameskip 1 — one model, three benchmarks", { "font-size": 12, fill: C.dim });
      var ctr = makeCounters(q2, [
        { x: 200, c: C.teal, label: "UCF101 FID — TGAN-v2 3431" },
        { x: 480, c: C.blue, label: "BAIR FVD — VideoGPT 103.3" },
        { x: 760, c: C.orange, label: "Kinetics FVD — TrIVD 25.74" }
      ]);
      ctr.set(["295", "66.92", "16.2"]);
      return {
        update: function (t) {
          q1.setAttribute("opacity", clamp(ease(t) * 2.5, 0, 1));
          q2.setAttribute("opacity", clamp(ease(t) * 2.5 - 0.8, 0, 1));
          ctr.set([String(Math.round(295 * clamp(ease(t) * 1.4, 0, 1))),
            (66.92 * clamp(ease(t) * 1.4, 0, 1)).toFixed(2),
            (16.2 * clamp(ease(t) * 1.4, 0, 1)).toFixed(1)]);
        }
      };
    });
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
    TX(svg, 40, 54, "Video Diffusion Models: image U-Net meets video", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Space-only convs + temporal attention: UCF101 FID 295, Kinetics-600 FVD 16.2.",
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
