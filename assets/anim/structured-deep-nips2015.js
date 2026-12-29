/* Learning Structured Output Representation using Deep Conditional Generative Models (NeurIPS 2015) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/structured-deep-nips2015.js"></script>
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- local helpers ---------- */
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var lines = String(label).split("\n");
    var lh = (fs || 12.5) + 4;
    var y0 = y + h / 2 + 5 - (lines.length - 1) * lh / 2;
    var ts = [];
    for (var i = 0; i < lines.length; i++) {
      ts.push(TX(g, x + w / 2, y0 + i * lh, lines[i], { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 }));
    }
    return [r, ts];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }
  /* one bar in a bar chart; grows from baseline */
  function bar(g, x, baseY, w, col, val, maxV, maxH, txt) {
    var r = S("rect", { x: x, y: baseY, width: w, height: 0, fill: col, rx: 2, opacity: 0 }, g);
    var vt = TX(g, x + w / 2, baseY - 6, txt != null ? txt : String(val), { "font-size": 11.5, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    var h = val / maxV * maxH;
    function set(e) {
      var hh = h * ease(e);
      r.setAttribute("height", hh);
      r.setAttribute("y", baseY - hh);
      vt.setAttribute("y", baseY - hh - 6);
    }
    return { rect: r, val: vt, set: set };
  }
  /* 2x2 quadrant grid; quadrant indices 0=TL 1=TR 2=BL 3=BR */
  function quadGrid(g, x, y, cell, filled, col) {
    var els = [];
    var pos = [[0, 0], [1, 0], [0, 1], [1, 1]];
    for (var i = 0; i < 4; i++) {
      var px = x + pos[i][0] * cell, py = y + pos[i][1] * cell;
      if (filled.indexOf(i) >= 0) {
        els.push(S("rect", { x: px, y: py, width: cell, height: cell, fill: col, opacity: 0 }, g));
      }
      els.push(S("rect", { x: px, y: py, width: cell, height: cell, fill: "none", stroke: C.dim, "stroke-width": 1, opacity: 0 }, g));
    }
    return els;
  }

  /* ============ scene 1 — one input, many valid outputs ============ */
  step("The MNIST toy exposes the problem: cut an image into 4 quadrants, feed the model 1-3 of them, and ask for the rest. With 1 quadrant as input the remaining 3 quadrants are genuinely ambiguous - several completions are plausible. A deterministic net trained with a pixel-wise loss outputs one blurry compromise; the CVAE instead samples a latent z and emits a sharp, valid completion.",
    "Section 5.1: MNIST - 1, 2 or 3 quadrants in, the rest out.",
    function (g) {
      var ttl = TX(g, 480, 126, "One input, many plausible outputs", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      /* input grid */
      var inG = quadGrid(g, 110, 210, 36, [0], C.orange);
      var inL = TX(g, 146, 330, "input: 1 quadrant", { "font-size": 12.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var inL2 = TX(g, 146, 348, "(the others hidden)", { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ar = arrow(g, 210, 246, 300, 246, C.sub);
      /* three sample completions */
      var samples = [
        { x: 330, dots: [[54, 18], [42, 52], [50, 44], [16, 48], [24, 60]], lab: "sample 1" },
        { x: 490, dots: [[46, 14], [60, 26], [14, 56], [28, 42], [52, 60]], lab: "sample 2" },
        { x: 650, dots: [[58, 12], [38, 28], [20, 44], [32, 62], [62, 52]], lab: "sample 3" }
      ];
      var sEls = [];
      for (var i = 0; i < samples.length; i++) {
        var s = samples[i];
        var grp = quadGrid(g, s.x, 210, 36, [1, 2, 3], "#1d3a33");
        var dotsEls = [];
        for (var j = 0; j < s.dots.length; j++) {
          grp.push(S("circle", { cx: s.x + s.dots[j][0], cy: 210 + s.dots[j][1], r: 3.2, fill: C.teal, opacity: 0 }, g));
        }
        grp.push(TX(g, s.x + 36, 330, s.lab, { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
        sEls.push(grp);
      }
      var cap = TX(g, 505, 300, "", { opacity: 0 });
      var sCap = TX(g, 480, 372, "each sample = one draw of z decoded to a full mask", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      /* contrast boxes */
      var det = box(g, 140, 400, 320, 58, "deterministic net\none blurry average of all completions", C.red, 13);
      var cv = box(g, 510, 400, 320, 58, "CVAE\nsample z, emit a sharp valid completion", C.teal, 13);
      return {
        update: function (t) {
          show(ttl, ease(t * 8 - 0));
          show(inG, ease(t * 8 - 0.4));
          show(inL, ease(t * 8 - 0.6));
          show(inL2, ease(t * 8 - 0.7));
          show(ar, ease(t * 8 - 0.9));
          for (var i = 0; i < sEls.length; i++) show(sEls[i], ease(t * 8 - 1.2 - i * 0.5));
          show(sCap, ease(t * 8 - 2.8));
          show(det, ease(t * 8 - 3.4));
          show(cv, ease(t * 8 - 3.8));
        }
      };
    });

  /* ============ scene 2 — three networks + recurrent prior ============ */
  step("The architecture (Figure 1d). Three MLPs on top of a baseline CNN: a recognition network q(z|x,y) used at training, a conditional prior p(z|x) used at inference, and a decoder p(y|x,z). The CNN's first guess y-hat is fed into the prior - the recurrent connection - so the prior knows what the easy part of the answer looks like. Training maximizes a conditional variational bound: reconstruction plus a KL term tying q to p.",
    "Figure 1: CNN, generative CGM, recognition process, recurrent connection.",
    function (g) {
      var x = box(g, 55, 255, 130, 58, "input x\n(image)", C.blue, 13);
      var cnn = box(g, 270, 130, 180, 58, "baseline CNN\n(deterministic)", C.blue, 13);
      var yhat = box(g, 520, 130, 130, 52, "y-hat\nfirst guess", C.orange, 13);
      var ytrue = box(g, 55, 380, 130, 55, "ground truth y\n(train only)", C.sub, 12.5);
      var prior = box(g, 300, 245, 190, 60, "prior\np(z | x, y-hat)", C.teal, 13);
      var recog = box(g, 300, 365, 190, 60, "recognition\nq(z | x, y)", C.teal, 13);
      var zc = S("circle", { cx: 610, cy: 315, r: 30, fill: "#131a22", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g);
      var zt = TX(g, 610, 322, "z", { "font-size": 19, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var dec = box(g, 710, 235, 180, 60, "decoder\np(y | x, z)", C.teal, 13);
      var yout = box(g, 710, 370, 180, 52, "y-hat\n(sampled output)", C.orange, 13);
      /* arrows */
      var a1 = arrow(g, 185, 268, 268, 175, C.blue);      /* x -> CNN */
      var a2 = arrow(g, 450, 158, 518, 156, C.blue);      /* CNN -> yhat */
      var a3 = arrow(g, 585, 182, 480, 250, C.orange);    /* yhat -> prior */
      var a4 = arrow(g, 150, 284, 298, 280, C.blue);      /* x -> prior */
      var a5 = arrow(g, 187, 400, 298, 395, C.sub);       /* y -> recog */
      var a7 = arrow(g, 490, 395, 578, 335, C.teal);      /* recog -> z */
      var a8 = arrow(g, 490, 275, 578, 300, C.teal);      /* prior -> z */
      var a9 = arrow(g, 640, 300, 706, 272, C.orange);    /* z -> decoder */
      var a10 = arrow(g, 800, 295, 800, 368, C.teal);     /* decoder -> yout */
      var a11 = arrow(g, 710, 396, 300, 300, C.dim);      /* yout -> back? skip visually busy */
      var kl = TX(g, 405, 338, "train: KL(q || p) +", { "font-size": 11.5, "font-weight": 700, fill: C.dim, "text-anchor": "start", opacity: 0 });
      var kl2 = TX(g, 405, 352, "reconstruction term", { "font-size": 11.5, fill: C.dim, "text-anchor": "start", opacity: 0 });
      var aKL = arrow(g, 395, 365, 395, 305, C.dim);      /* recog -> prior (KL) */
      var rec = TX(g, 640, 460, "at test time: sample z from the prior", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(x, ease(t * 8 - 0));
          show(cnn, ease(t * 8 - 0.4));
          show(a1, ease(t * 8 - 0.5));
          show(a2, ease(t * 8 - 0.7));
          show(yhat, ease(t * 8 - 0.8));
          show(prior, ease(t * 8 - 1.2));
          show(a3, ease(t * 8 - 1.4));
          show(a4, ease(t * 8 - 1.5));
          show(recog, ease(t * 8 - 1.8));
          show(ytrue, ease(t * 8 - 1.9));
          show(a5, ease(t * 8 - 2.0));
          show(aKL, ease(t * 8 - 2.2));
          show(kl, ease(t * 8 - 2.3));
          show(kl2, ease(t * 8 - 2.4));
          show(zc, ease(t * 8 - 2.6));
          show(zt, ease(t * 8 - 2.7));
          show(a7, ease(t * 8 - 2.8));
          show(a8, ease(t * 8 - 2.9));
          show(dec, ease(t * 8 - 3.1));
          show(a9, ease(t * 8 - 3.2));
          show(yout, ease(t * 8 - 3.4));
          show(a10, ease(t * 8 - 3.5));
          show(rec, ease(t * 8 - 4.0));
        }
      };
    });

  /* ============ scene 3 — MNIST Table 1: likelihood gap ============ */
  step("Table 1 makes the gap concrete. Negative conditional log-likelihood on MNIST test (lower is better) as more quadrants are revealed: the deterministic NN and GSNN barely improve once ambiguity remains, while the CVAE with importance sampling pulls 1-quadrant test CLL from 99.75 to 63.91 - a 35.91-nat gain. As 3 quadrants are given the task is nearly determined and all models converge near 26.",
    "Table 1: negative CLL on MNIST test, per input/output quadrant split.",
    function (g) {
      var title = TX(g, 480, 126, "MNIST test, negative CLL (lower is better)", { "font-size": 16.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var baseY = 420, maxV = 105, maxH = 240;
      var groups = [
        { lab: "1-quad in / 3-quad out", data: [["NN", 99.75, C.red], ["GSNN", 99.82, C.blue], ["CVAE", 63.91, C.teal]] },
        { lab: "2-quad in / 2-quad out", data: [["NN", 62.18, C.red], ["GSNN", 62.41, C.blue], ["CVAE", 44.73, C.teal]] },
        { lab: "3-quad in / 1-quad out", data: [["NN", 25.99, C.red], ["GSNN", 26.29, C.blue], ["CVAE", 20.95, C.teal]] }
      ];
      var bars = [], labs = [], glabs = [];
      for (var gi = 0; gi < groups.length; gi++) {
        var gx = 165 + gi * 250;
        glabs.push(TX(g, gx + 66, baseY + 44, groups[gi].lab, { "font-size": 12, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        for (var i = 0; i < 3; i++) {
          var d = groups[gi].data[i];
          var x = gx + i * 48;
          bars.push(bar(g, x, baseY, 40, d[2], d[1], maxV, maxH, d[1].toFixed(1)));
          labs.push(TX(g, x + 20, baseY + 22, d[0], { "font-size": 10.5, "font-weight": 700, fill: d[2], "text-anchor": "middle", opacity: 0 }));
        }
      }
      var ax = S("line", { x1: 110, y1: baseY, x2: 880, y2: baseY, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var gap = TX(g, 480, 168, "1-quadrant test: NN 99.75  ->  CVAE 63.91   (gap 35.91 nats)", { "font-size": 14.5, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 480, "GSNN (deterministic) gains nothing where the output is ambiguous; only the latent model closes the gap.", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(title, ease(t * 8 - 0));
          show(ax, ease(t * 8 - 0.3));
          for (var i = 0; i < bars.length; i++) {
            var e = ease(t * 8 - 0.8 - i * 0.35);
            show(bars[i].rect, e > 0 ? 1 : 0);
            show(bars[i].val, e);
            bars[i].set(e);
            show(labs[i], e);
          }
          for (var j = 0; j < glabs.length; j++) show(glabs[j], ease(t * 8 - 1.2 - j * 0.9));
          show(gap, ease(t * 8 - 4.2));
          show(note, ease(t * 8 - 4.8));
        }
      };
    });
  /* ============ scene 4 — CUB test: pixel / IoU ============ */
  step("On CUB-200 bird segmentation (Table 2, test split), adding the latent plus the recurrent prior lifts the deterministic hybrid: GSNN with multi-scale losses and omission noise reaches 93.91 pixel accuracy / 85.39 IoU vs 92.30 / 81.90 for the plain CNN. And where ambiguity remains, the likelihood tells the deeper story: CVAE negative CLL on CUB test is 801.31 vs 4329.94 for the CNN (Table 3) - the deterministic nets cannot express uncertainty.",
    "Tables 2-3: CUB-200 test accuracy and likelihood, 10-fold CV.",
    function (g) {
      var title = TX(g, 480, 124, "CUB-200 test (Table 2): pixel accuracy / IoU (%)", { "font-size": 16.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var baseY = 400, maxV = 100, maxH = 230;
      var groups = [
        { lab: "CNN", data: [["px", 92.30, C.blue], ["IoU", 81.90, C.teal]] },
        { lab: "GDNN (msc)", data: [["px", 93.24, C.blue], ["IoU", 83.96, C.teal]] },
        { lab: "GSNN (msc,NI)", data: [["px", 93.91, C.blue], ["IoU", 85.39, C.teal]] }
      ];
      var bars = [], glabs = [];
      for (var gi = 0; gi < groups.length; gi++) {
        var gx = 175 + gi * 210;
        glabs.push(TX(g, gx + 46, baseY + 42, groups[gi].lab, { "font-size": 12, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        for (var i = 0; i < 2; i++) {
          var d = groups[gi].data[i];
          var x = gx + i * 56;
          bars.push(bar(g, x, baseY, 44, d[2], d[1], maxV, maxH, d[1].toFixed(2)));
        }
      }
      var ax = S("line", { x1: 120, y1: baseY, x2: 850, y2: baseY, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var legP = TX(g, 300, 168, "", { opacity: 0 });
      var lp = S("rect", { x: 290, y: 156, width: 14, height: 14, rx: 3, fill: C.blue, opacity: 0 }, g);
      var lpT = TX(g, 312, 168, "pixel accuracy", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var li = S("rect", { x: 480, y: 156, width: 14, height: 14, rx: 3, fill: C.teal, opacity: 0 }, g);
      var liT = TX(g, 502, 168, "IoU", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var cll = TX(g, 480, 470, "Likelihood gap (Table 3, CUB test CLL):  CNN 4329.94  ->  GSNN 3461.87  ->  CVAE 801.31", { "font-size": 14, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(title, ease(t * 8 - 0));
          show([lp, lpT, li, liT], ease(t * 8 - 0.4));
          show(ax, ease(t * 8 - 0.3));
          for (var i = 0; i < bars.length; i++) {
            var e = ease(t * 8 - 0.8 - i * 0.45);
            show(bars[i].rect, e > 0 ? 1 : 0);
            show(bars[i].val, e);
            bars[i].set(e);
          }
          for (var j = 0; j < glabs.length; j++) show(glabs[j], ease(t * 8 - 1.0 - j * 0.9));
          show(cll, ease(t * 8 - 4.2));
        }
      };
    });

  /* ============ scene 5 — headline: omission noise ============ */
  step("The headline robustness result (Table 4). Train with omission noise - randomly zero out blocks of the input - and stress-test at inference. Half the input erased, the deterministic GDNN's CUB IoU collapses to 74.95 while the CVAE still delivers 91.84; on LFW pixel accuracy 95.95 vs 97.29. Even at 70% erasure the CVAE holds 85.27 IoU where the deterministic net drops to 62.11 - the latent turns occlusion from failure into ordinary uncertainty.",
    "Table 4: omission-noise stress test, block size 1. Higher is better.",
    function (g) {
      var title = TX(g, 480, 124, "Omission-noise stress test: CUB IoU by noise level", { "font-size": 16.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var baseY = 400, maxV = 100, maxH = 185;
      var groups = [
        { lab: "25% erased", gd: 89.37, cv: 96.93 },
        { lab: "50% erased", gd: 74.95, cv: 91.84 },
        { lab: "70% erased", gd: 62.11, cv: 85.27 }
      ];
      var bars = [], glabs = [];
      for (var gi = 0; gi < groups.length; gi++) {
        var gx = 190 + gi * 210;
        glabs.push(TX(g, gx + 52, baseY + 42, groups[gi].lab, { "font-size": 12.5, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        bars.push(bar(g, gx, baseY, 44, C.red, groups[gi].gd, maxV, maxH, groups[gi].gd.toFixed(2)));
        bars.push(bar(g, gx + 52, baseY, 44, C.teal, groups[gi].cv, maxV, maxH, groups[gi].cv.toFixed(2)));
      }
      var ax = S("line", { x1: 130, y1: baseY, x2: 860, y2: baseY, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var lg = S("rect", { x: 270, y: 152, width: 14, height: 14, rx: 3, fill: C.red, opacity: 0 }, g);
      var lgT = TX(g, 292, 164, "GDNN (deterministic)", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var lc = S("rect", { x: 500, y: 152, width: 14, height: 14, rx: 3, fill: C.teal, opacity: 0 }, g);
      var lcT = TX(g, 522, 164, "CVAE (ours)", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var head = TX(g, 480, 196, "50% erased: CVAE 91.84  vs  GDNN 74.95", { "font-size": 15.5, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var lfw = TX(g, 480, 466, "LFW test pixel (same table): 50% erased - CVAE 97.29 vs GDNN 95.95", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(title, ease(t * 8 - 0));
          show([lg, lgT, lc, lcT], ease(t * 8 - 0.4));
          show(ax, ease(t * 8 - 0.3));
          for (var i = 0; i < bars.length; i++) {
            var e = ease(t * 8 - 0.8 - i * 0.4);
            show(bars[i].rect, e > 0 ? 1 : 0);
            show(bars[i].val, e);
            bars[i].set(e);
          }
          for (var j = 0; j < glabs.length; j++) show(glabs[j], ease(t * 8 - 1.0 - j * 0.8));
          show(head, ease(t * 8 - 4.0));
          show(lfw, ease(t * 8 - 4.6));
        }
      };
    });

  /* ============ mount / player ============ */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.className = "pwa-anim";
    root.style.maxWidth = "1000px";
    root.style.margin = "0 auto";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "background:" + C.bg + ";border-radius:10px;display:block" });
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var title = TX(svg, 40, 54, "Deep Conditional Generative Models for Structured Prediction", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Sohn, Yan & Lee (NeurIPS 2015): a latent variable between input and output - sample many plausible segmentations.", { "font-size": 15, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });

    var sceneGs = [];
    var players = [];
    for (var i = 0; i < STEPS.length; i++) {
      var g = S("g", { display: "none" }, svg);
      sceneGs.push(g);
      players.push(null);
    }

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;font-family:inherit";
    var btnPrev = document.createElement("button"); btnPrev.textContent = "Prev";
    var btnPlay = document.createElement("button"); btnPlay.textContent = "Pause";
    var btnNext = document.createElement("button"); btnNext.textContent = "Next";
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    capTx.style.cssText = "flex:1;font-size:13.5px;color:#9aa8b6;line-height:1.45";
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    indTx.style.cssText = "font-size:12px;color:#66737f;white-space:nowrap";
    [btnPrev, btnPlay, btnNext].forEach(function (b) {
      b.style.cssText = "background:#131a22;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:5px 12px;font-size:13px;cursor:pointer";
    });
    ctl.appendChild(btnPrev); ctl.appendChild(btnPlay); ctl.appendChild(btnNext); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);

    var idx = 0, t = 0, playing = true, last = 0;
    var DUR = 2600, HOLD = 500;

    function loadScene(i) {
      for (var k = 0; k < STEPS.length; k++) sceneGs[k].setAttribute("display", k === i ? "inline" : "none");
      sceneGs[i].innerHTML = "";
      players[i] = STEPS[i].build(sceneGs[i]);
      t = 0;
      footerTx.textContent = STEPS[i].footer || "";
      capTx.textContent = STEPS[i].caption;
      indTx.textContent = "step " + (i + 1) + " / " + STEPS.length;
    }

    function tick(now) {
      if (!playing) { last = now; }
      var dt = last ? now - last : 0;
      last = now;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          if (idx < STEPS.length - 1) { idx++; loadScene(idx); }
          else { t = 1; playing = false; btnPlay.textContent = "Replay"; }
        }
      }
      if (players[idx]) players[idx].update(Math.min(t, 1));
      raf = requestAnimationFrame(tick);
    }
    var raf = requestAnimationFrame(tick);

    btnPrev.onclick = function () { if (idx > 0) { idx--; loadScene(idx); } };
    btnNext.onclick = function () { if (idx < STEPS.length - 1) { idx++; loadScene(idx); } else { t = 1; } };
    btnPlay.onclick = function () {
      if (btnPlay.textContent === "Replay") { idx = 0; loadScene(0); playing = true; btnPlay.textContent = "Pause"; return; }
      playing = !playing;
      btnPlay.textContent = playing ? "Pause" : "Play";
    };

    loadScene(0);
    var m = /[?&]step=(\d+)/.exec(window.location.search);
    if (m) {
      var n = clamp(parseInt(m[1], 10) - 1, 0, STEPS.length - 1);
      idx = n; loadScene(idx); t = 1; playing = false; btnPlay.textContent = "Play";
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1; playing = false; btnPlay.textContent = "Play";
    }

    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
  }

  window.PaperAnim = { mount: mount };
})();