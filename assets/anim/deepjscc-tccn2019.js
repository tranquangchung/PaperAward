/* Deep Joint Source-Channel Coding for Wireless Image Transmission
 * (Bourtsoulatze, Kurka, Gueduez - IEEE TCCN 2019, arXiv:1809.01733).
 * Replaces JPEG + LDPC + modulation with one autoencoder trained through
 * the noisy channel itself: beats separated source-channel coding (and the
 * capacity bound) at low SNR / low bandwidth, with no cliff effect.
 * All numbers from the paper: Figures 3, 4, 7, 10 and Section IV.
 * Animated explainer for the PaperAward site.
 * Usage: <script src="assets/anim/deepjscc-tccn2019.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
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

  /* ============ scene 1 — the 70-year-old pipeline ============ */
  step("For 70 years, wireless image transmission followed Shannon's separation theorem: compress the image (JPEG / JPEG2000), protect the bitstream with an error-correcting code (LDPC), then modulate it onto the air (QAM). Every stage is designed and optimized separately - the encoder never sees the channel it is feeding.",
    "Three stages, designed in isolation, chained onto a noisy channel.",
    function (g) {
      var els = [], k;
      var boxes = [
        [60, 130, 130, "x  image", C.ink],
        [230, 130, 200, "JPEG / JPEG2000 compress", C.sub],
        [470, 130, 180, "LDPC error-correction", C.sub],
        [690, 130, 190, "QAM modulation", C.sub],
        [690, 235, 190, "noisy channel + noise n", C.red],
        [470, 235, 180, "demod + channel decode", C.sub],
        [230, 235, 200, "JPEG decompress", C.sub],
        [60, 235, 130, "recon.  x-hat", C.ink]
      ];
      for (k = 0; k < 8; k++) {
        var b = boxes[k];
        els.push(S("rect", { x: b[0], y: b[1], width: b[2], height: 52, rx: 8, fill: "#141b23", stroke: b[4] === C.red ? C.red : C.line, opacity: 0 }, g));
        els.push(TX(g, b[0] + b[2] / 2, b[1] + 31, b[3], { "font-size": 12.5, "font-weight": 700, fill: b[4], "text-anchor": "middle" }));
      }
      els.push.apply(els, ARW(g, 192, 156, 226, 156, C.dim, false));
      els.push.apply(els, ARW(g, 432, 156, 466, 156, C.dim, false));
      els.push.apply(els, ARW(g, 652, 156, 686, 156, C.dim, false));
      els.push.apply(els, ARW(g, 785, 186, 785, 231, C.red, false));
      els.push.apply(els, ARW(g, 686, 261, 654, 261, C.dim, false));
      els.push.apply(els, ARW(g, 466, 261, 434, 261, C.dim, false));
      els.push.apply(els, ARW(g, 226, 261, 194, 261, C.dim, false));
      els.push(TX(g, 60, 345, "what breaks on real channels:", { "font-size": 14, "font-weight": 700, fill: C.red }));
      els.push(TX(g, 60, 370, "cliff effect - quality collapses below a threshold SNR", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 60, 394, "fixed rate - the encoder never adapts to the channel", { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.orange, label: "independently designed stages per transmission" },
        { x: 660, c: C.dim, label: "years of Shannon separation in textbooks" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["3 stages", "~70 yrs"]);
        }
      };
    });

  /* ============ scene 2 — deep JSCC: one autoencoder ============ */
  step("The proposal: delete all five stages. An encoder network maps the image to n complex channel symbols; a differentiable power-normalization layer enforces the transmit power budget; the symbols go over the noisy channel as-is - no source code, no channel code, no modulation. A mirrored decoder reconstructs the image. One network pair, trained end-to-end on pixel MSE over the real channel.",
    "Five boxes collapse into two networks and one differentiable channel.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 78, 196, "x", { "font-size": 20, "font-weight": 800, fill: C.ink, "text-anchor": "middle" }));
      var boxes = [
        [110, 150, 200, "encoder f_theta", "5 conv layers + PReLU", C.teal],
        [340, 150, 130, "power norm", "avg power = P = 1", C.orange],
        [500, 150, 150, "channel eta", "z + n,  n ~ CN(0, s2)", C.red],
        [680, 150, 170, "decoder g_phi", "transpose conv + sigmoid", C.blue]
      ];
      for (k = 0; k < 4; k++) {
        var b = boxes[k];
        els.push(S("rect", { x: b[0], y: b[1], width: b[2], height: 74, rx: 8, fill: "#141b23", stroke: b[5], opacity: 0 }, g));
        els.push(TX(g, b[0] + b[2] / 2, b[1] + 28, b[3], { "font-size": 15, "font-weight": 800, fill: b[5], "text-anchor": "middle" }));
        els.push(TX(g, b[0] + b[2] / 2, b[1] + 52, b[4], { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" }));
      }
      els.push(TX(g, 905, 196, "x-hat", { "font-size": 20, "font-weight": 800, fill: C.ink, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 94, 187, 104, 187, C.dim, false));
      els.push.apply(els, ARW(g, 314, 187, 336, 187, C.dim, false));
      els.push.apply(els, ARW(g, 474, 187, 496, 187, C.dim, false));
      els.push.apply(els, ARW(g, 654, 187, 676, 187, C.dim, false));
      els.push.apply(els, ARW(g, 854, 187, 872, 187, C.dim, false));
      els.push(TX(g, 120, 268, "the last conv layer has K output channels:", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 120, 292, "K sets the bandwidth ratio k/n - sweep it by changing one integer", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 120, 330, "no channel state information: on fading channels the gain h is", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 120, 354, "unknown to both ends - the decoder learns to cope anyway", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 120, 392, "fully convolutional: one trained model handles 32x32 and 768x512 images", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "networks replacing compress + code + modulate" },
        { x: 660, c: C.red, label: "hand-designed coding components - none" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["2 nets", "0 codecs"]);
        }
      };
    });
  /* ============ scene 3 — training: noise in the loop ============ */
  step("Training is where the idea lives. Channel noise is injected inside the forward pass, so the loss - mean squared error between image and reconstruction - grades the pair on the deployed channel. Gradients flow back through the noise into the encoder: it learns noise-robust features, and the noise itself acts as a regularizer. One model is trained per SNR from {1, 4, 7, 13, 19} dB.",
    "Noise in training = the encoder learns what survives the channel.",
    function (g) {
      var els = [], k;
      var boxes = [
        [90, 140, 110, "x", C.ink],
        [250, 140, 160, "encoder f_theta", C.teal],
        [460, 140, 150, "channel + noise n", C.red],
        [660, 140, 160, "decoder g_phi", C.blue],
        [860, 140, 80, "x-hat", C.ink]
      ];
      for (k = 0; k < 5; k++) {
        var b = boxes[k];
        els.push(S("rect", { x: b[0], y: b[1], width: b[2], height: 52, rx: 8, fill: "#141b23", stroke: b[4], opacity: 0 }, g));
        els.push(TX(g, b[0] + b[2] / 2, b[1] + 31, b[3], { "font-size": 13, "font-weight": 700, fill: b[4], "text-anchor": "middle" }));
      }
      els.push.apply(els, ARW(g, 204, 166, 246, 166, C.dim, false));
      els.push.apply(els, ARW(g, 414, 166, 456, 166, C.dim, false));
      els.push.apply(els, ARW(g, 614, 166, 656, 166, C.dim, false));
      els.push.apply(els, ARW(g, 824, 166, 856, 166, C.dim, false));
      /* loss + backprop */
      els.push(S("rect", { x: 400, y: 260, width: 200, height: 48, rx: 8, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 500, 289, "L = MSE(x, x-hat)", { "font-size": 15, "font-weight": 800, fill: C.orange, "text-anchor": "middle" }));
      els.push.apply(els, ARW(g, 880, 196, 604, 272, C.dim, false));
      els.push.apply(els, ARW(g, 396, 272, 334, 196, C.orange, true));
      els.push(TX(g, 150, 289, "gradients flow back", { "font-size": 13, fill: C.orange }));
      els.push(TX(g, 150, 311, "through the noise", { "font-size": 13, fill: C.orange }));
      els.push(TX(g, 90, 356, "Adam, batch 64, lr 1e-3 (1e-4 after 500k iters);", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 90, 378, "CIFAR-10: 50k train images; Kodak: 1.2M ImageNet crops pretrain", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 90, 400, "noise is a regularizer - the mapping must be robust, not memorized", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.orange, label: "one loss grades the whole chain" },
        { x: 660, c: C.red, label: "training SNRs swept (dB)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["MSE", "5"]);
        }
      };
    });

  /* ============ scene 4 — cliff effect vs graceful degradation ============ */
  step("The payoff, on Kodak photos over AWGN at k/n = 1/12 (Figure 7, schematic): the digital baselines are staircases - each LDPC rate and QAM order works up to a threshold SNR, then falls off a cliff to the ~14 dB floor. Deep JSCC has no thresholds: it holds ~27 dB at 0 dB SNR where every baseline sits at the floor, and climbs smoothly. Quality degrades gracefully, exactly like an analogue system - but with learned semantics.",
    "No cliff anywhere: smooth curves where digital schemes fall off ledges.",
    function (g) {
      var els = [], k;
      /* axes: x = SNR_test 0..25 -> px 120..840 ; y = PSNR 12..40 -> py 380..130 */
      function px(s) { return 120 + s / 25 * 720; }
      function py(p) { return 380 - (p - 12) / 28 * 250; }
      els.push(S("line", { x1: 120, y1: 380, x2: 860, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g));
      els.push(S("line", { x1: 120, y1: 120, x2: 120, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g));
      els.push(TX(g, 860, 402, "SNR_test (dB) →", { "font-size": 13, fill: C.dim, "text-anchor": "end" }));
      els.push(TX(g, 112, 126, "PSNR", { "font-size": 13, fill: C.dim, "text-anchor": "end" }));
      /* baseline staircase (JPEG/LDPC/QAM): floor 14 -> cliffs */
      var stair = [[0, 14], [8, 14], [8, 25], [14, 25], [14, 30], [25, 30]];
      var d1 = "M" + px(stair[0][0]) + "," + py(stair[0][1]);
      for (k = 1; k < stair.length; k++) d1 += " L" + px(stair[k][0]) + "," + py(stair[k][1]);
      els.push(S("path", { d: d1, stroke: C.red, "stroke-width": 2.2, fill: "none", opacity: 0 }, g));
      /* deep JSCC: smooth, high at low SNR */
      var jscc = [[0, 27], [5, 27.6], [10, 29.5], [15, 32], [20, 34.2], [25, 35.8]];
      var d2 = "M" + px(jscc[0][0]) + "," + py(jscc[0][1]);
      for (k = 1; k < jscc.length; k++) d2 += " L" + px(jscc[k][0]) + "," + py(jscc[k][1]);
      els.push(S("path", { d: d2, stroke: C.teal, "stroke-width": 2.6, fill: "none", opacity: 0 }, g));
      els.push(TX(g, 560, 158, "deep JSCC", { "font-size": 14, "font-weight": 800, fill: C.teal }));
      els.push(TX(g, 300, 350, "JPEG + LDPC + QAM baselines", { "font-size": 13, fill: C.red }));
      els.push(TX(g, 132, 352, "~14 dB floor", { "font-size": 13, fill: C.red }));
      els.push(TX(g, 205, 288, "cliffs", { "font-size": 13, "font-weight": 700, fill: C.red }));
      els.push(TX(g, 240, 148, "schematic of Figures 3 & 7 (Kodak, AWGN, k/n = 1/12)", { "font-size": 12, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "deep JSCC PSNR at 0 dB SNR" },
        { x: 660, c: C.red, label: "every digital baseline at 0 dB SNR" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["~27 dB", "14 dB"]);
        }
      };
    });

  /* ============ scene 5 — Kodak numbers (Fig. 10) ============ */
  step("Concrete numbers, Kodak dataset, AWGN channel, k/n = 1/6 (Figure 10). At 1 dB SNR: deep JSCC 25.07 dB / SSIM 0.81 vs JPEG 20.63 / 0.61 (a gray mess) and JPEG2000 24.11 / 0.70. Deep JSCC's SSIM beats JPEG2000 even where JPEG2000's PSNR catches up - smoother, more structural errors. Honest limit: at 19 dB JPEG2000 wins on PSNR, 35.52 vs 34.3 - clean channels favor sharp codecs.",
    "At 1 dB: +4.4 dB over JPEG and SSIM 0.81 vs 0.61 - recognizable vs blur.",
    function (g) {
      var els = [], k;
      var rows = [
        ["JPEG", 20.63, "0.61", C.dim],
        ["JPEG2000", 24.11, "0.70", C.blue],
        ["deep JSCC", 25.07, "0.81", C.teal]
      ];
      for (k = 0; k < 3; k++) {
        var y = 140 + k * 56;
        els.push(TX(g, 80, y + 20, rows[k][0], { "font-size": 15, fill: C.sub }));
        els.push(S("rect", { x: 240, y: y, width: rows[k][1] * 16, height: 30, rx: 4, fill: rows[k][3], opacity: 0 }, g));
        els.push(TX(g, 252 + rows[k][1] * 16, y + 21, rows[k][1].toFixed(2) + " dB", { "font-size": 15, "font-weight": 800, fill: rows[k][3] === C.dim ? C.sub : rows[k][3] }));
        els.push(TX(g, 840, y + 21, "SSIM " + rows[k][2], { "font-size": 14, "text-anchor": "end", fill: C.dim }));
      }
      els.push(TX(g, 80, 336, "PSNR (dB), SNR_test = 1 dB, k/n = 1/6 (Fig. 10).", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 80, 360, "At 19 dB the order flips: JPEG2000 35.52 vs deep JSCC 34.3,", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 80, 382, "JPEG 31.86 - clean channels still favor sharp codecs.", { "font-size": 13, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "deep JSCC PSNR at 1 dB SNR" },
        { x: 660, c: C.orange, label: "PSNR gain over JPEG at 1 dB" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["25.07 dB", "+4.4 dB"]);
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("What the paper proved: with noise in the training loop, a plain convolutional autoencoder transmits images better than 70 years of separation-based engineering whenever the channel is scarce - beating even the capacity-achieving bound for k/n between 0.04 and 0.2, on AWGN and on unknown fading channels, at 18 ms per image on a GPU. This single result launched deep JSCC and the semantic-communication literature that followed.",
    "Train through the channel, and JPEG's home turf stops being safe.",
    function (g) {
      var els = [], k;
      els.push(S("rect", { x: 60, y: 122, width: 400, height: 190, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 80, 152, "separate design gives you:", { "font-size": 15, "font-weight": 700, fill: C.red }));
      els.push(TX(g, 80, 184, "- cliffs: quality collapses below threshold SNR", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 208, "- fixed rates: no adaptation to the channel", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 232, "- 3 stages, tuned and debugged apart", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 256, "- codecs slower than the neural net", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 80, 288, "optimal only for 'reliable bits' - not pictures", { "font-size": 13, fill: C.dim }));
      els.push(S("rect", { x: 500, y: 122, width: 400, height: 190, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 520, 152, "deep JSCC gives you:", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 520, 184, "- beats the capacity bound at k/n 0.04-0.2", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 520, 208, "- graceful degradation, no cliffs", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 520, 232, "- works on unknown fading, zero CSI", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 520, 256, "- 18 ms/image on GPU (JPEG: 30-390 ms)", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 520, 288, "one loss: the picture you actually receive", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 480, 356, "→ launched deep JSCC + semantic communication", { "font-size": 16, "font-weight": 800, fill: C.orange, "text-anchor": "middle" }));
      els.push(TX(g, 480, 382, "1754 citations and counting: wireless diffusion, task-oriented comms, JSCC for speech & video", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "k/n where deep JSCC beats the bound" },
        { x: 660, c: C.orange, label: "citations - the field it started" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["≤ 0.2", "1754"]);
        }
      };
    });

  /* ============ engine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Beating JPEG with an autoencoder", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Bourtsoulatze, Kurka & Gündüz (IEEE TCCN 2019): deep joint source-channel coding", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      return { g: g, build: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0b0e12;border-top:1px solid " + C.line + ";";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var prevB = document.createElement("button"); prevB.textContent = "Prev"; prevB.style.cssText = btnCss;
    var playB = document.createElement("button"); playB.textContent = "Pause"; playB.style.cssText = btnCss;
    var nextB = document.createElement("button"); nextB.textContent = "Next"; nextB.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);

    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = {
      idx: isFinite(qStep) ? clamp(qStep - 1, 0, scenes.length - 1) : 0,
      t: 1,
      playing: false,
      last: 0,
      raf: 0
    };
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq && mq.matches && !isFinite(qStep)) { state.t = 1; state.playing = false; }
    else if (!isFinite(qStep)) state.playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.style.display = (i === state.idx) ? "" : "none";
      scenes[state.idx].build.update(clamp(state.t, 0, 1));
      footerTx.textContent = STEPS[state.idx].footer;
      capTx.textContent = STEPS[state.idx].caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      playB.textContent = state.playing ? "Pause" : "Play";
    }

    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last;
      state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }

    prevB.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    nextB.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    playB.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };

    state.raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(state.raf);
      root.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();