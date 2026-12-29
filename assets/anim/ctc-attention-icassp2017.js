/* Joint CTC-Attention based End-to-End Speech Recognition using Multi-task Learning
 * (Kim, Hori, Watanabe - MERL/CMU, ICASSP 2017).
 * One shared encoder trained with CTC + attention losses: the monotonic CTC prior
 * fixes attention's noisy alignments (clean by epoch 5 vs none by epoch 9) and lowers CER
 * on WSJ (7.36% eval92) and noisy CHiME-4 (44.99% et05_real), lambda = 0.2 best.
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ctc-attention-icassp2017.js"></script>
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

  /* arrow: line from (x1,y1) to (x2,y2) with a small head at the end */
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

  /* deterministic squiggle that reads as a waveform */
  function wave(parent, x0, x1, yc, amp, color) {
    var d = "M" + x0 + "," + yc, x;
    for (x = x0 + 8; x <= x1; x += 8) {
      var y = yc + amp * Math.sin((x - x0) * 0.09) * Math.sin((x - x0) * 0.021 + 1.7)
              + amp * 0.35 * Math.sin(x * 0.63 + 0.4);
      d += " L" + x + "," + y.toFixed(1);
    }
    return S("path", { d: d, fill: "none", stroke: color, "stroke-width": 1.4, opacity: 0.9 }, parent);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 - two rival end-to-end models ============ */
  step("CTC forces labels strictly left-to-right (a strong prior) but treats frames independently. Attention models character history - but nothing keeps its alignment in order.",
    "Two strengths, two weaknesses: order vs language modeling.",
    function (g) {
      var els = [], k, j;
      /* --- left: CTC --- */
      els.push(S("rect", { x: 40, y: 110, width: 420, height: 250, rx: 10, fill: "none", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 60, 138, "CTC (Graves 2006)", { "font-size": 17, "font-weight": 700, fill: C.teal }));
      for (k = 0; k < 8; k++) {
        els.push(S("rect", { x: 62 + k * 46, y: 200, width: 38, height: 26, rx: 3, fill: "#12233a", stroke: C.blue, opacity: 0 }, g));
        els.push(TX(g, 81 + k * 46, 218, "x" + (k + 1), { "font-size": 12, "text-anchor": "middle", fill: C.sub }));
      }
      var cch = ["-", "c", "-", "a", "-", "t", "-", "-"];
      for (k = 0; k < 8; k++) {
        els.push.apply(els, ARW(g, 81 + k * 46, 200, 81 + k * 46, 162, C.teal, false));
        els.push(TX(g, 81 + k * 46, 156, cch[k], { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
      }
      els.push(TX(g, 60, 256, "one arrow per frame, monotonic by construction", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 60, 284, "weakness: frames are conditionally independent -", { "font-size": 13, fill: C.orange }));
      els.push(TX(g, 60, 304, "no model of how characters depend on each other", { "font-size": 13, fill: C.orange }));
      els.push(TX(g, 60, 332, "P(pi|x) = product of per-frame softmax outputs", { "font-size": 13, fill: C.dim }));
      /* --- right: attention --- */
      els.push(S("rect", { x: 500, y: 110, width: 420, height: 250, rx: 10, fill: "none", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 520, 138, "Attention encoder-decoder (LAS)", { "font-size": 17, "font-weight": 700, fill: C.blue }));
      for (k = 0; k < 8; k++) {
        els.push(S("rect", { x: 522 + k * 46, y: 300, width: 38, height: 26, rx: 3, fill: "#12233a", stroke: C.blue, opacity: 0 }, g));
        els.push(TX(g, 541 + k * 46, 318, "h" + (k + 1), { "font-size": 12, "text-anchor": "middle", fill: C.sub }));
      }
      var aat = ["y1", "y2", "y3", "y4"];
      var tgt = [1, 2, 4, 0]; /* y3 looks back at h1: non-monotonic */
      for (j = 0; j < 4; j++) {
        els.push(TX(g, 560 + j * 96, 160, aat[j], { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
        els.push.apply(els, ARW(g, 560 + j * 96, 168, 541 + tgt[j] * 46, 300, j === 2 ? C.red : C.blue, j === 2));
      }
      els.push(TX(g, 520, 200, "each character attends where it wants...", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 520, 256, "strength: full character history  P(y|x) = prod P(y_u | x, y_1:u-1)", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 520, 284, "weakness: no monotonicity constraint -", { "font-size": 13, fill: C.red }));
      els.push(TX(g, 520, 332, "on noise the alignment wanders (red arrow jumps backward)", { "font-size": 13, fill: C.red }));
      var ctr = makeCounters(g, [
        { x: 250, c: C.teal, label: "CTC keeps order" },
        { x: 710, c: C.red, label: "attention has none" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["order: yes", "order: no"]);
        }
      };
    });

  /* ============ scene 2 - the fix: one encoder, two losses ============ */
  step("The proposal: train the SAME encoder with both objectives at once - CTC as an auxiliary task. L_MTL = lambda*L_CTC + (1-lambda)*L_Att; lambda = 0.2 won everywhere.",
    "One backward pass, one shared representation, two teachers.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 480, 126, "shared 4-layer BLSTM encoder (320 cells/dir, top layers skip 2 -> L = T/4)", { "font-size": 15, "text-anchor": "middle", fill: C.sub }));
      els.push(S("rect", { x: 240, y: 140, width: 480, height: 44, rx: 8, fill: "#1a2430", stroke: C.ink, opacity: 0 }, g));
      els.push(TX(g, 480, 168, "encoder  ->  hidden states h", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
      /* CTC head */
      els.push(S("rect", { x: 120, y: 226, width: 240, height: 56, rx: 8, fill: "#12352c", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 240, 250, "CTC head + blank", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal }));
      els.push(TX(g, 240, 270, "forward-backward, monotonic", { "font-size": 12, "text-anchor": "middle", fill: C.sub }));
      els.push.apply(els, ARW(g, 340, 184, 250, 226, C.teal, false));
      /* attention head */
      els.push(S("rect", { x: 600, y: 226, width: 240, height: 56, rx: 8, fill: "#12233a", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 720, 250, "location-based attention", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.blue }));
      els.push(TX(g, 720, 270, "decoder emits characters", { "font-size": 12, "text-anchor": "middle", fill: C.sub }));
      els.push.apply(els, ARW(g, 620, 184, 710, 226, C.blue, false));
      /* losses merge */
      els.push(S("rect", { x: 260, y: 322, width: 440, height: 54, rx: 8, fill: "#0b0e12", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 480, 346, "L_MTL = lambda * L_CTC + (1 - lambda) * L_Att", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.orange }));
      els.push(TX(g, 480, 366, "one gradient reshapes the shared encoder", { "font-size": 12, "text-anchor": "middle", fill: C.sub }));
      els.push.apply(els, ARW(g, 240, 282, 380, 322, C.teal, false));
      els.push.apply(els, ARW(g, 720, 282, 580, 322, C.blue, false));
      els.push.apply(els, ARW(g, 480, 322, 480, 190, C.orange, true));
      els.push(TX(g, 496, 232, "gradient flows back", { "font-size": 12, fill: C.orange }));
      /* input frames */
      for (k = 0; k < 10; k++) {
        els.push(S("rect", { x: 300 + k * 36, y: 400, width: 28, height: 20, rx: 3, fill: "#12233a", stroke: C.dim, opacity: 0 }, g));
      }
      els.push(TX(g, 480, 396, "120-dim frames: 40 fbank + delta + delta-delta", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 480, 400, 480, 184, C.dim, false));
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "lambda that won (of 0.2 / 0.5 / 0.8)" },
        { x: 700, c: C.ink, label: "encoders needed: just one" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["0.2", "1"]);
        }
      };
    });

  /* ============ scene 3 - attention wanders on noise ============ */
  step("On a noisy CHiME-4 utterance the attention-only model has no reason to look at the right frames - its map breaks into scattered bands. CTC's paths stay strictly monotonic.",
    "Same audio: one alignment wanders, one is forced in order.",
    function (g) {
      var els = [], k, j;
      els.push(wave(g, 60, 560, 330, 30, C.red));
      for (k = 0; k < 26; k++) {
        els.push(S("circle", { cx: 70 + (k * 37) % 480, cy: 330 + ((k * 53) % 60) - 30, r: 1.6, fill: C.dim, opacity: 0 }, g));
      }
      els.push(TX(g, 60, 386, "real tablet recording: cafe / street / bus noise (CHiME-4)", { "font-size": 13, fill: C.dim }));
      /* characters on top */
      var txt = "THE ONE HUNDRED SHARE INDEX CLOSED";
      els.push(TX(g, 60, 128, txt, { "font-size": 13, "font-family": "ui-monospace,monospace", fill: C.ink }));
      /* scattered attention: non-monotonic zigzag */
      var xs = [90, 210, 130, 300, 260, 420, 350, 500, 470, 540];
      for (k = 0; k < xs.length; k++) {
        els.push(S("circle", { cx: xs[k], cy: 190 + (k % 3) * 26, r: 5, fill: C.red, opacity: 0 }, g));
        if (k > 0) els.push.apply(els, ARW(g, xs[k - 1], 190 + ((k - 1) % 3) * 26, xs[k], 190 + (k % 3) * 26, C.red, true));
      }
      els.push(TX(g, 60, 152, "attention map - attention model (scattered, jumps back)", { "font-size": 13, fill: C.red }));
      /* CTC monotonic diagonal */
      for (k = 0; k < 10; k++) {
        els.push(S("circle", { cx: 620 + k * 26, cy: 140 + k * 24, r: 5, fill: C.teal, opacity: 0 }, g));
        if (k > 0) els.push.apply(els, ARW(g, 620 + (k - 1) * 26, 140 + (k - 1) * 24, 620 + k * 26, 140 + k * 24, C.teal, false));
      }
      els.push(TX(g, 610, 120, "CTC: one monotonic diagonal", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 610, 410, "characters (y) vs frames (x)", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 60, 268, "diagnosis: no left-to-right constraint, so a corrupted frame", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 60, 288, "can send the decoder anywhere - and nothing pulls it back", { "font-size": 13, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 250, c: C.red, label: "attention-only alignment" },
        { x: 710, c: C.teal, label: "CTC-guided alignment" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["wanders", "ordered"]);
        }
      };
    });

  /* ============ scene 4 - learning curves (Figure 2) ============ */
  step("Character accuracy on CHiME-4 validation (gold history): CTC alone saturates near 64%. Attention climbs slowly; MTL converges to ~81% - bigger lambda, earlier convergence.",
    "Figure 2: the CTC term does not just regularize - it accelerates learning.",
    function (g) {
      var els = [], k;
      var x0 = 120, x1 = 880, y0 = 400, y1 = 130; /* axes */
      function X(ep) { return x0 + (ep - 1) / 16 * (x1 - x0); }
      function Y(acc) { return y0 - (acc - 45) / 40 * (y0 - y1); }
      els.push(S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.line }, g));
      els.push(S("line", { x1: x0, y1: y0, x2: x0, y2: y1, stroke: C.line }, g));
      for (k = 50; k <= 80; k += 10) {
        els.push(TX(g, x0 - 10, Y(k) + 5, String(k), { "font-size": 12, "text-anchor": "end", fill: C.dim }));
        els.push(S("line", { x1: x0, y1: Y(k), x2: x1, y2: Y(k), stroke: C.line, opacity: 0.4 }, g));
      }
      for (k = 1; k <= 17; k += 4) els.push(TX(g, X(k), y0 + 20, String(k), { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      els.push(TX(g, (x0 + x1) / 2, y0 + 42, "epoch", { "font-size": 13, "text-anchor": "middle", fill: C.sub }));
      els.push(TX(g, 60, (y0 + y1) / 2, "char acc (%)", { "font-size": 13, fill: C.sub, transform: "rotate(-90 60 " + ((y0 + y1) / 2) + ")" }));
      /* curves as polylines drawn progressively */
      function curve(pts, color, dash, width) {
        var p = S("path", {
          d: pts.map(function (q, i) { return (i ? "L" : "M") + X(q[0]).toFixed(1) + "," + Y(q[1]).toFixed(1); }).join(" "),
          fill: "none", stroke: color, "stroke-width": width || 2.5, opacity: 0
        }, g);
        if (dash) p.setAttribute("stroke-dasharray", dash);
        var len = 1400;
        try { len = p.getTotalLength(); } catch (err) { /* non-rendered */ }
        p.setAttribute("stroke-dasharray", dash ? dash : String(len));
        return { el: p, len: len, dash: dash };
      }
      var ctcPts = [[1, 48], [3, 61], [5, 63], [7, 63.5], [9, 62.5], [11, 64], [13, 63], [15, 62.5], [17, 63.5]];
      var attPts = [[1, 48], [3, 60], [5, 66], [7, 71], [9, 75.5], [11, 79.5], [13, 80.5], [15, 81], [17, 81.5]];
      var mtlPts = [[1, 48], [3, 62], [5, 75], [7, 77.5], [9, 79.5], [11, 80.5], [13, 81.5], [15, 81.5], [17, 81.5]];
      var p1 = curve(ctcPts, C.red, "6 5");
      var p2 = curve(attPts, C.blue, null);
      var p3 = curve(mtlPts, C.teal, null, 3);
      els.push(p1.el); els.push(p2.el); els.push(p3.el);
      /* legend */
      els.push(TX(g, 640, 152, "- - CTC  (plateau ~64%)", { "font-size": 13, fill: C.red }));
      els.push(TX(g, 640, 172, "--- attention  (~80% by ep 13-15)", { "font-size": 13, fill: C.blue }));
      els.push(TX(g, 640, 192, "--- MTL λ=0.5  (~80% by ep 9)", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 140, 152, "MTL(0.8) is fastest; all MTL curves beat CTC", { "font-size": 12, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.red, label: "CTC-only ceiling (char acc)" },
        { x: 700, c: C.teal, label: "joint model accuracy" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          var pr = clamp(t * 1.25, 0, 1);
          [p1, p2, p3].forEach(function (p) {
            if (!p.dash) p.el.setAttribute("stroke-dasharray", (p.len * pr).toFixed(0) + " 3000");
          });
          ctr.set(["~64%", "~81%"]);
        }
      };
    });

  /* ============ scene 5 - alignment epochs (Figure 3) ============ */
  step("One noisy utterance, tracked epoch by epoch: attention-only is still broken at epoch 9, while MTL - with CTC's gradient - already shows a clean monotonic diagonal at epoch 5.",
    "Figure 3: CTC's forward-backward prior is what pulls the alignment in order.",
    function (g) {
      var els = [], k, i, j;
      function panel(px, title, color, mode) {
        els.push(S("rect", { x: px, y: 130, width: 330, height: 240, rx: 8, fill: "none", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, px + 12, 156, title, { "font-size": 15, "font-weight": 700, fill: color }));
        /* axes */
        els.push(S("line", { x1: px + 30, y1: 350, x2: px + 310, y2: 350, stroke: C.line, opacity: 0 }, g));
        els.push(S("line", { x1: px + 30, y1: 350, x2: px + 30, y2: 170, stroke: C.line, opacity: 0 }, g));
        for (i = 0; i < 46; i++) {
          var fx = px + 34 + ((i * 61) % 270);
          var fy;
          if (mode === "clean") {
            var base = 346 - ((i * 61) % 270) / 270 * 170;
            fy = base + ((i * 37) % 21) - 10;
          } else {
            fy = 180 + ((i * 97) % 160);
          }
          els.push(S("circle", { cx: fx, cy: fy, r: 2.2, fill: color, opacity: 0 }, g));
        }
      }
      panel(60, "attention-only, epoch 9", C.red, "broken");
      panel(570, "MTL (CTC + attention), epoch 5", C.teal, "clean");
      els.push(TX(g, 60, 396, "scattered blobs: characters and frames never settle into order", { "font-size": 13, fill: C.red }));
      els.push(TX(g, 570, 396, "one sharp diagonal: every character locked to its frames", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 60, 128, "the noisy CHiME-4 utterance \"THE ONE HUNDRED SHARE INDEX CLOSED...\" - characters (y) vs frames (x)", { "font-size": 13, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 250, c: C.red, label: "epochs to learn alignment (attention)" },
        { x: 710, c: C.teal, label: "epochs to learn alignment (MTL)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["9+ (broken)", "5 (clean)"]);
        }
      };
    });

  /* ============ scene 6 - the payoff ============ */
  step("CER, no lexicon, no LM: the joint model wins on clean WSJ (7.36 vs 8.17 attention / 8.97 CTC) and on noisy CHiME-4 (44.99 vs 47.58 / 48.79) - all at lambda = 0.2.",
    "Table 1: the two-objective recipe beats either objective alone, in noise and in silence.",
    function (g) {
      var els = [], k;
      function bars(px, title, unit, rows, scale) {
        els.push(TX(g, px, 132, title, { "font-size": 15, "font-weight": 700, fill: C.ink }));
        for (k = 0; k < rows.length; k++) {
          var y = 150 + k * 44;
          els.push(TX(g, px, y + 16, rows[k][0], { "font-size": 13, fill: C.sub }));
          els.push(S("rect", { x: px, y: y + 22, width: rows[k][1] * scale, height: 18, rx: 3, fill: rows[k][2], opacity: 0 }, g));
          els.push(TX(g, px + rows[k][1] * scale + 8, y + 36, unit + rows[k][1], { "font-size": 13, "font-weight": 700, fill: C.ink }));
        }
      }
      bars(60, "WSJ si284 -> eval92 CER (%)", "", [["CTC", 8.97, "#3d5a80"], ["attention (loc.)", 8.17, "#3d5a80"], ["MTL lambda=0.2", 7.36, C.teal]], 22);
      bars(560, "CHiME-4 -> et05_real CER (%)", "", [["CTC", 48.79, "#3d5a80"], ["attention (loc.)", 47.58, "#3d5a80"], ["MTL lambda=0.2", 44.99, C.teal]], 5.2);
      els.push(TX(g, 60, 300, "relative gains over single-objective baselines:", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 60, 322, "6.0-8.4% on validation, 5.4-14.6% on evaluation sets", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 60, 352, "even WER beats a strong attention system with no LM:", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 60, 374, "18.2% (MTL) vs 18.6% (Bahdanau et al.) on WSJ1", { "font-size": 13, fill: C.orange }));
      els.push(TX(g, 560, 300, "lambda sweep: 0.2 beat 0.5 and 0.8 on every corpus", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 560, 322, "e.g. WSJ si84 eval92: 14.53 vs 16.24 / 21.30", { "font-size": 13, fill: C.teal }));
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "CER on clean WSJ eval92" },
        { x: 700, c: C.teal, label: "CER on noisy CHiME-4 et05_real" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["7.36%", "44.99%"]);
        }
      };
    });

  var DUR = 2600, HOLD = 500;
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Joint CTC-Attention: one encoder, two losses", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Kim, Hori & Watanabe (ICASSP 2017): a CTC auxiliary task fixes attention's noisy alignments", { "font-size": 17, fill: C.sub });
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