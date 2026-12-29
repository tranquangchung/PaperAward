/* assets/anim/video-lstm-icml2015.js - animated explainer for
   Unsupervised Learning of Video Representations using LSTMs (ICML 2015, Srivastava et al.)
   Shared engine lineage.
 * Usage: <script src="assets/anim/video-lstm-icml2015.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

/* scenes for assets/anim/video-lstm-icml2015.js - 6 scenes */

function vsCard(g, x, y, w, h, col) {
  return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a21",
    stroke: col || C.line, "stroke-width": 1.5 }, g);
}
function vsFrames(g, x, y, n, w, gap, col, dashedFrom) {
  /* row of n small frame squares; dashedFrom = first index drawn dashed */
  for (var i = 0; i < n; i++) {
    var dash = dashedFrom !== undefined && i >= dashedFrom;
    S("rect", { x: x + i * (w + gap), y: y, width: w, height: w, rx: 2,
      fill: "#1b232d", stroke: dash ? C.dim : col, "stroke-width": 1.2,
      "stroke-dasharray": dash ? "3 2" : null }, g);
  }
}

/* ============ scene 1 - setup: encoder + two decoders ============ */
step(
  "An LSTM encoder reads 16 consecutive frame representations - 4096-dim fc6 percepts from a VGG-style convnet - and compresses them into one fixed-length vector z. Two LSTM decoders then hang off z: an autoencoder that reconstructs the 16 input frames, and a future predictor that generates the next 13. Training needs no labels: 300 hours of random 10-second YouTube clips.",
  "One encoder, two self-supervised tasks, zero labels",
  function (g) {
    vsCard(g, 40, 120, 240, 250);
    TX(g, 60, 148, "Input clip: 16 frames", { "font-size": 14, "font-weight": 800, fill: C.blue });
    for (var i = 0; i < 6; i++) {
      S("rect", { x: 62 + i * 7, y: 166 + i * 22, width: 90, height: 56, rx: 3,
        fill: "#1b232d", stroke: C.blue, "stroke-width": 1.2 }, g);
    }
    TX(g, 62, 350, "v1 ... v16  (4096-d percepts)", { "font-size": 12, fill: C.sub });
    TX(g, 62, 366, "center 224x224 crop, VGG fc6", { "font-size": 11, fill: C.dim });

    arrow(g, 288, 245, 326, 245, C.gray);

    vsCard(g, 330, 120, 240, 250);
    TX(g, 350, 148, "LSTM encoder", { "font-size": 14, "font-weight": 800, fill: C.teal });
    TX(g, 350, 166, "2 layers x 2048 units", { "font-size": 12, fill: C.sub });
    var cells = [];
    for (var j = 0; j < 4; j++) {
      cells.push(S("rect", { x: 352 + j * 52, y: 196, width: 40, height: 40, rx: 6,
        fill: "#141a21", stroke: C.teal, "stroke-width": 1.5 }, g));
    }
    for (var k = 0; k < 3; k++) arrow(g, 392 + k * 52, 216, 404 + k * 52, 216, C.teal);
    TX(g, 372, 256, "h(t-1)", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    TX(g, 476, 256, "h(t)", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    S("rect", { x: 392, y: 290, width: 136, height: 40, rx: 8, fill: "#141a21",
      stroke: C.purple, "stroke-width": 1.5 }, g);
    TX(g, 460, 315, "z = fixed vector", { "font-size": 13, "font-weight": 700,
      fill: C.purple, "text-anchor": "middle" });
    arrow(g, 460, 236, 460, 288, C.purple);

    arrow(g, 574, 200, 618, 178, C.gray);
    arrow(g, 574, 290, 618, 310, C.gray);

    vsCard(g, 620, 120, 300, 118, C.orange);
    TX(g, 640, 146, "Decoder A: reconstruct", { "font-size": 14, "font-weight": 800, fill: C.orange });
    TX(g, 640, 168, "regenerate v16 ... v1 in REVERSE", { "font-size": 12, fill: C.sub });
    TX(g, 640, 188, "conditioned on z alone", { "font-size": 12, fill: C.dim });
    TX(g, 640, 216, "oldest frame must survive", { "font-size": 12, fill: C.sub });
    TX(g, 640, 232, "the whole encoder", { "font-size": 12, fill: C.dim });

    vsCard(g, 620, 254, 300, 116, C.blue);
    TX(g, 640, 280, "Decoder B: predict future", { "font-size": 14, "font-weight": 800, fill: C.blue });
    TX(g, 640, 302, "generate v17 ... v29 (next 13)", { "font-size": 12, fill: C.sub });
    TX(g, 640, 322, "conditioned on z alone", { "font-size": 12, fill: C.dim });
    TX(g, 640, 350, "must capture motion, not stills", { "font-size": 12, fill: C.sub });

    var note = TX(g, 480, 396, "300 h unlabeled YouTube clips  |  one Titan GPU, ~18 h to converge", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    return {
      update: function (t) {
        note.setAttribute("opacity", clamp(ease(t) * 3 - 1.6, 0, 1));
        for (var m = 0; m < cells.length; m++) {
          cells[m].setAttribute("opacity", clamp(ease(t) * 4 - m * 0.8, 0.25, 1));
        }
      }
    };
  });

/* ============ scene 2 - two tasks, two failure modes ============ */
step(
  "Each task alone has a shortcut. Reconstruction in forward order is trivial: the most recent frame is still fresh in the encoder state, so the decoder can just copy it. That is why frames are regenerated in reverse - the LISP-style cons/car/cdr lists put v1 last. Pure future prediction has the opposite disease: it forgets. The representation drifts toward whatever the next frames need, and short-range correlation substitutes for real dynamics.",
  "Reverse reconstruction defeats copying; nothing defeats forgetting alone",
  function (g) {
    vsCard(g, 40, 120, 420, 250, C.orange);
    TX(g, 60, 148, "Autoencoder: reconstruct", { "font-size": 14, "font-weight": 800, fill: C.orange });
    TX(g, 60, 170, "input frames  v1 ... v16", { "font-size": 12, fill: C.sub });
    vsFrames(g, 60, 178, 16, 18, 6, C.sub);
    arrow(g, 69, 200, 429, 232, C.dim);
    arrow(g, 429, 200, 69, 232, C.dim);
    arrow(g, 237, 200, 237, 232, C.dim);
    TX(g, 320, 220, "reverse", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    TX(g, 60, 248, "regenerated in REVERSE  v16 ... v1", { "font-size": 12, fill: C.sub });
    vsFrames(g, 60, 256, 16, 18, 6, C.orange);
    TX(g, 60, 298, "Why reverse?", { "font-size": 13, "font-weight": 800, fill: C.ink });
    TX(g, 60, 318, "Forward order: the last frame is still hot in the", { "font-size": 12, fill: C.sub });
    TX(g, 60, 336, "encoder state - copying is free. Reversed, v1 comes", { "font-size": 12, fill: C.sub });
    TX(g, 60, 354, "last: it must survive the whole encoder.", { "font-size": 12, fill: C.sub });

    vsCard(g, 500, 120, 420, 250, C.blue);
    TX(g, 520, 148, "Future predictor: predict", { "font-size": 14, "font-weight": 800, fill: C.blue });
    TX(g, 520, 170, "input frames  v1 ... v16", { "font-size": 12, fill: C.sub });
    vsFrames(g, 520, 178, 16, 18, 6, C.sub);
    arrow(g, 529, 200, 529, 232, C.dim);
    arrow(g, 649, 200, 649, 232, C.dim);
    arrow(g, 817, 200, 817, 232, C.dim);
    TX(g, 740, 220, "forward", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    TX(g, 520, 248, "then the next 13  v17 ... v29", { "font-size": 12, fill: C.sub });
    vsFrames(g, 520, 256, 13, 18, 6, C.blue, 0);
    TX(g, 520, 298, "The forgetting failure mode:", { "font-size": 13, "font-weight": 800, fill: C.ink });
    TX(g, 520, 318, "z drifts toward what the NEXT frames need and", { "font-size": 12, fill: C.sub });
    TX(g, 520, 336, "loses long-range context; short-range correlation", { "font-size": 12, fill: C.sub });
    TX(g, 520, 354, "substitutes for real dynamics.", { "font-size": 12, fill: C.sub });

    var note = TX(g, 480, 396, "Copying vs forgetting: each shortcut hides the motion the other task needs", { "font-size": 14, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    return {
      update: function (t) {
        note.setAttribute("opacity", clamp(ease(t) * 3 - 1.6, 0, 1));
      }
    };
  });

/* ============ scene 3 - the composite model ============ */
step(
  "The composite model trains one encoder on both objectives at once. From the same fixed vector z, decoder A rebuilds the 16 input frames in reverse while decoder B paints the 13 frames that follow. One loss is the sum of both reconstruction and prediction errors. Reconstruction penalizes forgetting - the encoder cannot drop the past - while prediction penalizes memorizing stills - the encoder must carry dynamics.",
  "Composite model: L = reconstruction loss + future prediction loss",
  function (g) {
    vsCard(g, 40, 116, 880, 116);
    TX(g, 60, 142, "One clip = 16 input frames + 13 future frames", { "font-size": 13, "font-weight": 800, fill: C.ink });
    vsFrames(g, 60, 156, 16, 22, 6, C.sub);
    vsFrames(g, 60 + 16 * 28, 156, 13, 22, 6, C.dim, 0);
    TX(g, 60, 212, "v1 ... v16  (inputs)", { "font-size": 11, fill: C.sub });
    TX(g, 60 + 16 * 28, 212, "v17 ... v29  (future targets)", { "font-size": 11, fill: C.sub });

    vsCard(g, 40, 248, 424, 120, C.orange);
    TX(g, 60, 274, "Task 1: reconstruct (reverse)", { "font-size": 14, "font-weight": 800, fill: C.orange });
    TX(g, 60, 296, "L_recon = sum ell(v_hat_t , v_sigma(t))", { "font-size": 13, fill: C.sub });
    vsFrames(g, 60, 308, 16, 18, 6, C.orange);
    TX(g, 60, 352, "z must keep ALL 16 frames accessible", { "font-size": 12, fill: C.dim });

    TX(g, 472, 316, "+", { "font-size": 26, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });

    vsCard(g, 484, 248, 436, 120, C.blue);
    TX(g, 504, 274, "Task 2: predict (forward)", { "font-size": 14, "font-weight": 800, fill: C.blue });
    TX(g, 504, 296, "L_pred = sum ell(f_hat_j , f_j)", { "font-size": 13, fill: C.sub });
    vsFrames(g, 504, 308, 13, 18, 6, C.blue, 0);
    TX(g, 504, 352, "z must carry motion, not just appearance", { "font-size": 12, fill: C.dim });

    var note = TX(g, 480, 396, "Joint training: reconstruction cancels forgetting, prediction cancels memorizing stills", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    return {
      update: function (t) {
        note.setAttribute("opacity", clamp(ease(t) * 3 - 1.6, 0, 1));
      }
    };
  });

/* ============ scene 4 - conditional vs unconditioned ============ */
step(
  "One future can branch many ways, and an unconditioned predictor averages over the branches - producing a blurry, short-range guess. A conditional decoder also sees the last observed frame v16, which sharpens predictions: moving-MNIST error drops from 350.2 to 343.5. But conditioning is a double-edged sword - the model can lean on the given frame instead of learning dynamics. In the full composite model the conditional variant still wins: 341.2 on moving MNIST, 208.1 on patches.",
  "Conditional decoders sharpen predictions - at the risk of leaning on the last frame",
  function (g) {
    vsCard(g, 40, 120, 420, 250);
    TX(g, 60, 148, "Unconditioned future predictor", { "font-size": 14, "font-weight": 800, fill: C.red });
    S("rect", { x: 70, y: 220, width: 64, height: 40, rx: 8, fill: "#141a21",
      stroke: C.purple, "stroke-width": 1.5 }, g);
    TX(g, 102, 245, "z", { "font-size": 15, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
    var fut = [];
    for (var i = 0; i < 3; i++) {
      fut.push(S("rect", { x: 200, y: 176 + i * 52, width: 56, height: 40, rx: 4,
        fill: "#1b232d", stroke: C.dim, "stroke-width": 1.2, "stroke-dasharray": "3 2" }, g));
      arrow(g, 134, 236, 198, 196 + i * 52, C.gray);
    }
    TX(g, 200, 168, "plausible futures", { "font-size": 11, fill: C.dim });
    S("rect", { x: 310, y: 200, width: 76, height: 80, rx: 6, fill: C.orange, opacity: 0.22 }, g);
    S("rect", { x: 322, y: 212, width: 76, height: 80, rx: 6, fill: C.orange, opacity: 0.22 }, g);
    TX(g, 348, 300, "averaged =", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    TX(g, 348, 316, "blurry guess", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    TX(g, 60, 348, "Moving-MNIST loss: 350.2", { "font-size": 13, "font-weight": 700, fill: C.sub });

    vsCard(g, 500, 120, 420, 250);
    TX(g, 520, 148, "Conditional future predictor", { "font-size": 14, "font-weight": 800, fill: C.teal });
    S("rect", { x: 530, y: 220, width: 64, height: 40, rx: 8, fill: "#141a21",
      stroke: C.purple, "stroke-width": 1.5 }, g);
    TX(g, 562, 245, "z", { "font-size": 15, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
    S("rect", { x: 530, y: 276, width: 64, height: 32, rx: 6, fill: "#141a21",
      stroke: C.sub, "stroke-width": 1.2 }, g);
    TX(g, 562, 297, "v16", { "font-size": 13, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    TX(g, 562, 326, "last frame", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    for (var j = 0; j < 2; j++) {
      S("rect", { x: 720, y: 190 + j * 76, width: 76, height: 56, rx: 4,
        fill: "#141a21", stroke: C.teal, "stroke-width": 1.5 }, g);
      arrow(g, 596, 240, 718, 218 + j * 76, C.teal);
    }
    TX(g, 812, 344, "sharp, mode-aware", { "font-size": 11, fill: C.teal, "text-anchor": "middle" });
    TX(g, 520, 344, "Moving-MNIST loss: 343.5", { "font-size": 13, "font-weight": 700, fill: C.sub });
    TX(g, 520, 362, "risk: leans on the given frame", { "font-size": 12, fill: C.red });

    var note = TX(g, 480, 396, "Composite + conditional FP is best overall: 341.2 (MNIST) / 208.1 (patches)", { "font-size": 14, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    return {
      update: function (t) {
        note.setAttribute("opacity", clamp(ease(t) * 3 - 1.6, 0, 1));
        for (var m = 0; m < fut.length; m++) {
          fut[m].setAttribute("opacity", clamp(ease(t) * 3 - m * 0.5, 0.3, 1));
        }
      }
    };
  });

/* ============ scene 5 - qualitative: moving MNIST ============ */
step(
  "On moving MNIST - two digits sliding and bouncing in a 64x64 box - the trained model can be run free: feed z once, then let the future decoder roll for 100 steps, and the digits keep bouncing periodically; a model with random weights dies almost immediately. Out of domain it improvises: shown a single digit it hallucinates a second one; shown three it collapses into blobs. The encoder's input features look like thin high-frequency strips; the decoder's outputs look blobby.",
  "Free-run for 100 steps: motion stays periodic; 3 digits collapse to blobs",
  function (g) {
    vsCard(g, 40, 120, 420, 250);
    TX(g, 60, 148, "Free-run from one z (100 steps)", { "font-size": 14, "font-weight": 800, fill: C.teal });
    S("rect", { x: 90, y: 170, width: 200, height: 160, rx: 4, fill: "#0b0f14",
      stroke: C.line, "stroke-width": 1.5 }, g);
    var d1 = S("circle", { cx: 130, cy: 210, r: 9, fill: C.orange }, g);
    var d2 = S("circle", { cx: 250, cy: 290, r: 9, fill: C.blue }, g);
    var trail1 = S("circle", { cx: 130, cy: 210, r: 4, fill: C.orange, opacity: 0.35 }, g);
    var trail2 = S("circle", { cx: 250, cy: 290, r: 4, fill: C.blue, opacity: 0.35 }, g);
    TX(g, 90, 348, "two digits, bouncing walls", { "font-size": 12, fill: C.sub });
    TX(g, 90, 364, "random weights die at once", { "font-size": 12, fill: C.red });

    vsCard(g, 500, 120, 420, 250);
    TX(g, 520, 148, "Out of domain", { "font-size": 14, "font-weight": 800, fill: C.orange });
    TX(g, 520, 180, "trained on 2 digits:", { "font-size": 12, "font-weight": 700, fill: C.sub });
    TX(g, 520, 200, "given 1 digit -> a second one is hallucinated", { "font-size": 12, fill: C.ink });
    S("circle", { cx: 540, cy: 226, r: 8, fill: C.orange }, g);
    S("circle", { cx: 570, cy: 226, r: 8, fill: C.orange, opacity: 0.35 }, g);
    TX(g, 592, 231, "<- imaginary", { "font-size": 11, fill: C.dim });
    TX(g, 520, 262, "given 3 digits:", { "font-size": 12, "font-weight": 700, fill: C.sub });
    S("rect", { x: 530, y: 274, width: 34, height: 24, rx: 6, fill: C.blue, opacity: 0.5 }, g);
    S("rect", { x: 552, y: 280, width: 34, height: 24, rx: 6, fill: C.blue, opacity: 0.5 }, g);
    TX(g, 600, 291, "-> blobs, motion lost", { "font-size": 11, fill: C.dim });
    TX(g, 520, 330, "encoder input features: thin, high-frequency strips", { "font-size": 12, fill: C.sub });
    TX(g, 520, 350, "decoder output features: blobby", { "font-size": 12, fill: C.sub });

    var dot = { p: 0 };
    return {
      update: function (t) {
        /* ping-pong bounce inside the box */
        var ph = (t * 3) % 1;
        var tri = ph < 0.5 ? ph * 2 : 2 - ph * 2;
        var x1 = 100 + tri * 180, y1 = 180 + (1 - tri) * 100;
        var x2 = 280 - tri * 170, y2 = 320 - tri * 120;
        d1.setAttribute("cx", x1); d1.setAttribute("cy", y1);
        d2.setAttribute("cx", x2); d2.setAttribute("cy", y2);
        trail1.setAttribute("cx", 100 + clamp(tri - 0.15, 0, 1) * 180);
        trail1.setAttribute("cy", 180 + (1 - clamp(tri - 0.15, 0, 1)) * 100);
        trail2.setAttribute("cx", 280 - clamp(tri - 0.15, 0, 1) * 170);
        trail2.setAttribute("cy", 320 - clamp(tri - 0.15, 0, 1) * 120);
      }
    };
  });

/* ============ scene 6 - headline results ============ */
step(
  "The payoff is transfer. Pretrained on unlabeled video and fine-tuned on UCF-101, the composite model reaches 75.8 percent against 74.5 for a directly trained LSTM classifier, and 44.1 against 42.8 on HMDB-51. With optical flow added it hits 84.3 on UCF-101. The margin is largest exactly where labels are scarce: one labeled video per class lifts UCF-101 from 29.6 to 34.3 and HMDB-51 from 14.4 to 19.1 percent.",
  "Unlabeled pretraining pays off most when labels are scarce",
  function (g) {
    var anims = [];
    function bars(gx, gy, vals, col, scale, base, names) {
      S("line", { x1: gx - 6, y1: gy, x2: gx + vals.length * 56 - 10, y2: gy,
        stroke: C.dim, "stroke-width": 1 }, g);
      for (var i = 0; i < vals.length; i++) {
        var h = (vals[i] - base) * scale;
        var bx = gx + i * 56;
        var r = S("rect", { x: bx, y: gy, width: 34, height: 0.1, rx: 3, fill: col }, g);
        var vt = TX(g, bx + 17, gy - 8, String(vals[i]), { "font-size": 14, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
        var nt = TX(g, bx + 17, gy + 18, names[i], { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
        vt.setAttribute("opacity", 0); nt.setAttribute("opacity", 0);
        (function (rr, tt, nn, hh) {
          anims.push(function (t2) {
            var e = ease(t2);
            rr.setAttribute("height", Math.max(0.1, hh * e));
            rr.setAttribute("y", gy - hh * e);
            tt.setAttribute("y", gy - hh * e - 6);
            tt.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1));
            nn.setAttribute("opacity", clamp(e * 2 - 0.4, 0, 1));
          });
        })(r, vt, nt, h);
      }
    }
    vsCard(g, 40, 116, 430, 200);
    TX(g, 60, 142, "UCF-101 RGB accuracy (%)", { "font-size": 14, "font-weight": 800, fill: C.teal });
    bars(80, 268, [72.2, 74.5, 75.8], C.teal, 12, 68, ["Single frame", "LSTM", "Composite"]);
    vsCard(g, 500, 116, 420, 200);
    TX(g, 520, 142, "HMDB-51 RGB accuracy (%)", { "font-size": 14, "font-weight": 800, fill: C.orange });
    bars(540, 268, [40.1, 42.8, 44.1], C.orange, 12, 36, ["Single frame", "LSTM", "Composite"]);

    vsCard(g, 40, 330, 880, 64, C.purple);
    var s1 = TX(g, 60, 356, "Few labels (1 video / class):  UCF-101  29.6 -> 34.3    |    HMDB-51  14.4 -> 19.1", { "font-size": 14, "font-weight": 700, fill: C.ink });
    var s2 = TX(g, 60, 380, "With optical flow:  UCF-101 84.3%    |    Table 1 + Figure 12", { "font-size": 13, fill: C.sub });
    return {
      update: function (t) {
        var e = ease(t);
        for (var i = 0; i < anims.length; i++) anims[i](t);
        s1.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
        s2.setAttribute("opacity", clamp(e * 2 - 1.0, 0, 1));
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
    TX(svg, 40, 54, "VIDEO-LSTM: MOTION FROM UNLABELED CLIPS", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Unsupervised Learning of Video Representations using LSTMs (ICML 2015, Srivastava et al.)", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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