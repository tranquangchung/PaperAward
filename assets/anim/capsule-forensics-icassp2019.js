/* capsule-forensics-icassp2019 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/cnn-audio-icassp2017.js.
 * Usage: <script src="assets/anim/capsule-forensics-icassp2019.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the threat ============ */
  step("Step 1 — the threat: faces can be forged four different ways - replay (photo/video to camera), face swaps, Face2Face reenactment, CGI. The old fix was one attack-specific detector per attack.",
    "Deepfakes broke face authentication - and every new generator demanded a new hand-trained detector.",
    function (g) {
      var i, a = [];
      /* card A: the threat */
      a.push(S("rect", { x: 55, y: 116, width: 260, height: 270, rx: 10, fill: "rgba(244,88,122,0.04)", stroke: C.grey, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 75, 144, "THE THREAT", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 75, 190, "replay attacks", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 75, 214, "photo / video to camera", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 75, 248, "face swaps", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 75, 272, "deepfakes of Afchar et al.", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 75, 306, "reenactment + CGI", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 75, 330, "Face2Face, Rahmouni sets", { "font-size": 13, fill: C.dim, opacity: 0 }));
      /* card B: the old fix */
      a.push(S("rect", { x: 350, y: 116, width: 260, height: 270, rx: 10, fill: "rgba(245,166,35,0.05)", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 370, 144, "THE OLD FIX", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 370, 190, "attack-specific nets,", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 370, 214, "one benchmark at a time", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 370, 248, "compression wrecks them:", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 370, 272, "87.81 -> 81.20 hard-C", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 370, 306, "new generator =", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 370, 330, "new labelled data", { "font-size": 13, fill: C.dim, opacity: 0 }));
      /* card C: the fix */
      a.push(S("rect", { x: 645, y: 116, width: 260, height: 270, rx: 10, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 665, 144, "THE PAPER'S FIX", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 665, 190, "one capsule network", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 665, 214, "for all four families", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 665, 248, "VGG-19 front end +", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 665, 272, "primary/output capsules", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 665, 306, "noisy routing weights", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 665, 330, "as the secret regulariser", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 185, c: C.red, label: "forgery families covered" },
        { x: 480, c: C.teal, label: "single model" },
        { x: 790, c: C.blue, label: "parameters (~2.8M)" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["4", "1", "2.8M"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — the pipeline ============ */
  step("Step 2 — the pipeline (Fig. 1): crop the face to 128x128, run part of VGG-19 up to the third max-pool, hand the latent map to three primary capsules, route their votes into real/fake output capsules.",
    "Pre-process -> VGG-19 (to 3rd maxpool) -> capsules -> post-process; videos average frame posteriors.",
    function (g) {
      var i, a = [];
      var boxes = [
        [40, "face", "input frame", C.blue],
        [192, "128x128", "aligned crop", C.blue],
        [344, "VGG-19", "to 3rd maxpool", C.blue],
        [496, "3 primary", "capsules", C.teal],
        [648, "routing", "r = 2 iterations", C.purple],
        [800, "real/fake", "output capsules", C.teal]
      ];
      for (i = 0; i < boxes.length; i++) {
        var bx = boxes[i];
        a.push(S("rect", { x: bx[0], y: 140, width: 132, height: 86, rx: 10, fill: "rgba(238,243,248,0.03)", stroke: bx[3], "stroke-width": 1.4, opacity: 0 }, g));
        a.push(TX(g, bx[0] + 66, 178, bx[1], { "font-size": 18, "font-weight": 700, fill: bx[3], "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, bx[0] + 66, 204, bx[2], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
        if (i < boxes.length - 1) {
          a.push(S("path", { d: "M " + (bx[0] + 138) + " 183 L " + (bx[0] + 146) + " 183 L " + (bx[0] + 146) + " 177 L " + (bx[0] + 156) + " 183 L " + (bx[0] + 146) + " 189 L " + (bx[0] + 146) + " 185 L " + (bx[0] + 138) + " 185 Z", fill: C.dim, opacity: 0 }, g));
        }
      }
      /* bottom card: post-processing + readout */
      a.push(S("rect", { x: 55, y: 262, width: 850, height: 128, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: C.grey, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 75, 290, "POST-PROCESSING", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 75, 322, "readout (Eq. 3): at every dimension take a two-way softmax across the output", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 75, 344, "capsules, then average over dimensions - not just capsule lengths.", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 75, 372, "video-level verdict = average of the frame posteriors (Tables 3 and 5).", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 185, c: C.blue, label: "input crop" },
        { x: 480, c: C.teal, label: "primary capsules" },
        { x: 790, c: C.purple, label: "routing iterations" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["128x128", "3", "r = 2"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — capsule design + noisy routing ============ */
  step("Step 3 — inside the capsule network (Figs. 2-3): each primary capsule is 2D-conv -> statistical pooling -> 1D-conv, then a squash; dynamic routing (r=2) reweights its vote by agreement; W gets Gaussian noise N(0, 0.01) during training only.",
    "Three primary capsules, two outputs, noisy weights - the Noise variant wins every table.",
    function (g) {
      var i, a = [];
      var pCaps = [
        [60, 118, "P1  primary capsule"],
        [60, 188, "P2  primary capsule"],
        [60, 258, "P3  primary capsule"]
      ];
      for (i = 0; i < pCaps.length; i++) {
        var p = pCaps[i];
        a.push(S("rect", { x: p[0], y: p[1], width: 270, height: 56, rx: 9, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1.3, opacity: 0 }, g));
        a.push(TX(g, p[0] + 16, p[1] + 24, p[2], { "font-size": 15.5, "font-weight": 700, fill: C.teal, opacity: 0 }));
        a.push(TX(g, p[0] + 16, p[1] + 45, "2D-conv -> stats pool -> 1D-conv -> squash", { "font-size": 12, fill: C.dim, opacity: 0 }));
        a.push(S("path", { d: "M 336 " + (p[1] + 28) + " L 396 " + (p[1] + 28) + " L 396 216 L 404 216", stroke: C.dim, "stroke-width": 1.4, fill: "none", opacity: 0 }, g));
      }
      /* routing box */
      a.push(S("rect", { x: 410, y: 150, width: 190, height: 132, rx: 10, fill: "rgba(192,132,252,0.05)", stroke: C.purple, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 505, 178, "dynamic routing", { "font-size": 16, "font-weight": 700, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 505, 204, "b_ij <- b_ij + u.v_j", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 505, 226, "softmax couplings", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 505, 246, "r = 2 iterations", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 505, 266, "extra squash before routing", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* outputs */
      var outs = [[650, 150, "v_real", C.teal], [650, 236, "v_fake", C.red]];
      for (i = 0; i < outs.length; i++) {
        var o = outs[i];
        a.push(S("rect", { x: o[0], y: o[1], width: 200, height: 56, rx: 9, fill: "rgba(238,243,248,0.03)", stroke: o[3], "stroke-width": 1.4, opacity: 0 }, g));
        a.push(TX(g, o[0] + 100, o[1] + 34, o[2], { "font-size": 18, "font-weight": 800, fill: o[3], "text-anchor": "middle", opacity: 0 }));
        a.push(S("path", { d: "M 604 216 L 628 216 L 628 " + (o[1] + 28) + " L 642 " + (o[1] + 28), stroke: C.dim, "stroke-width": 1.4, fill: "none", opacity: 0 }, g));
      }
      /* noise card */
      a.push(S("rect", { x: 55, y: 330, width: 850, height: 62, rx: 10, fill: "rgba(245,166,35,0.05)", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 75, 356, "THE TRICK: W <- W + N(0, 0.01) during training only", { "font-size": 15, "font-weight": 700, fill: C.orange, opacity: 0 }));
      a.push(TX(g, 75, 380, "a cheap regulariser on the routing weights - 'Capsule-Forensics-Noise' ties or beats the plain model on all six tables", { "font-size": 13.5, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 185, c: C.teal, label: "primary capsules" },
        { x: 480, c: C.purple, label: "output capsules" },
        { x: 790, c: C.orange, label: "noise on W (train only)" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["3", "2", "N(0, 0.01)"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — the agreement signal (Fig. 4) ============ */
  step("Step 4 — why it works (Fig. 4): on real vs Face2Face-fake inputs the three primary capsules react very differently, but the two output capsules end up in strong agreement - routing extracts the shared fake evidence.",
    "Primary reactions split (Fig. 4); output reactions agree - the agreement itself is the forensic signal.",
    function (g) {
      var i, a = [], bars = [];
      a.push(TX(g, 75, 128, "PRIMARY CAPSULES - reactions split", { "font-size": 14.5, "font-weight": 700, fill: C.sub, opacity: 0 }));
      a.push(S("rect", { x: 700, y: 112, width: 14, height: 14, rx: 3, fill: C.blue, opacity: 0 }, g));
      a.push(TX(g, 722, 124, "real input", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 830, y: 112, width: 14, height: 14, rx: 3, fill: C.red, opacity: 0 }, g));
      a.push(TX(g, 852, 124, "fake input", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var prim = [
        [160, "P1", 40, 165], [212, "P2", 150, 30], [264, "P3", 55, 185]
      ];
      for (i = 0; i < prim.length; i++) {
        var r = prim[i];
        a.push(TX(g, 75, r[0] + 26, r[1], { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
        var b1 = S("rect", { x: 115, y: r[0], width: 0, height: 12, rx: 3, fill: C.blue, opacity: 0.9 }, g);
        var b2 = S("rect", { x: 115, y: r[0] + 16, width: 0, height: 12, rx: 3, fill: C.red, opacity: 0.9 }, g);
        bars.push([b1, r[2], 0], [b2, r[3], 1]);
      }
      a.push(TX(g, 505, 128, "OUTPUT CAPSULES", { "font-size": 14.5, "font-weight": 700, fill: C.sub, opacity: 0 }));
      var out = [[186, "v_real", 195, 180], [244, "v_fake", 28, 40]];
      for (i = 0; i < out.length; i++) {
        var q = out[i];
        a.push(TX(g, 505, q[0] + 26, q[1], { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
        var b3 = S("rect", { x: 575, y: q[0], width: 0, height: 12, rx: 3, fill: C.blue, opacity: 0.9 }, g);
        var b4 = S("rect", { x: 575, y: q[0] + 16, width: 0, height: 12, rx: 3, fill: C.red, opacity: 0.9 }, g);
        bars.push([b3, q[2], 2], [b4, q[3], 3]);
      }
      a.push(TX(g, 75, 330, "weights differ across primaries, yet outputs converge - one shared fake/real signal from three views", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 75, 358, "the paper reads this per-dimension (Eq. 3), which is where the forgery evidence lives", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 185, c: C.red, label: "primary reactions split" },
        { x: 480, c: C.teal, label: "output reactions agree" },
        { x: 790, c: C.blue, label: "shared verdict" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n, i;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          for (i = 0; i < bars.length; i++) {
            bars[i][0].setAttribute("width", bars[i][1] * ease((t - 0.25 - i * 0.06) / 0.45));
          }
          cnt.set(t > 0.9 ? ["3", "2", "1"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — headline results ============ */
  step("Step 5 — the headline: with noisy routing the same model hits 0.00 HTER on replay attacks, 99.23 on deepfake videos, and 100.00 on full-size CGI - best or near-best on all four forgery families with ~2.8M parameters.",
    "Tables 1, 2, 3 and 6: the Noise variant ties or beats the plain model everywhere.",
    function (g) {
      var i, a = [], bars = [];
      /* panel A: replay-attack HTER */
      a.push(S("rect", { x: 55, y: 112, width: 390, height: 268, rx: 10, fill: "rgba(238,243,248,0.02)", stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 75, 142, "REPLAY-ATTACK - HTER % (Table 1)", { "font-size": 14, "font-weight": 700, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 75, 164, "lower is better", { "font-size": 12, fill: C.dim, opacity: 0 }));
      var rowsA = [
        [200, "Capsule-Forensics", 0.28 / 0.3 * 240, C.grey, "0.28"],
        [262, "Capsule-Forensics-Noise", 3, C.teal, "0.00"]
      ];
      for (i = 0; i < rowsA.length; i++) {
        var r = rowsA[i];
        a.push(TX(g, 75, r[0] - 8, r[1], { "font-size": 13.5, fill: C.ink, opacity: 0 }));
        var b = S("rect", { x: 75, y: r[0], width: 0, height: 16, rx: 4, fill: r[3], opacity: 0.92 }, g);
        bars.push([b, r[2], i]);
        var v = TX(g, 75 + r[2] + 10, r[0] + 14, r[4], { "font-size": 16, "font-weight": 700, fill: r[3] === C.grey ? C.sub : C.teal, opacity: 0 }, g);
        a.push(v);
      }
      a.push(TX(g, 75, 330, "best prior: 0.00 (Nguyen et al.) - Noise matches it", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 75, 352, "Hard-C compression caps all near 81-83 (Table 4)", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      /* panel B: accuracy groups */
      a.push(S("rect", { x: 475, y: 112, width: 430, height: 268, rx: 10, fill: "rgba(238,243,248,0.02)", stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 495, 142, "ACCURACY % - Tables 2, 3, 6", { "font-size": 13, "font-weight": 700, fill: C.sub, opacity: 0 }));
      var groups = [
        [166, "Deepfake frames (Table 2)", 94.47, 95.93],
        [228, "Deepfake videos (Table 3)", 97.69, 99.23],
        [290, "CGI full-size (Table 6)", 99.72, 100.00]
      ];
      for (i = 0; i < groups.length; i++) {
        var q = groups[i];
        a.push(TX(g, 495, q[0] - 6, q[1], { "font-size": 13, fill: C.ink, opacity: 0 }));
        var w1 = (q[2] - 90) / 10 * 300, w2 = (q[3] - 90) / 10 * 300;
        var c1 = S("rect", { x: 495, y: q[0], width: 0, height: 11, rx: 3, fill: C.grey, opacity: 0.92 }, g);
        var c2 = S("rect", { x: 495, y: q[0] + 14, width: 0, height: 11, rx: 3, fill: C.teal, opacity: 0.92 }, g);
        bars.push([c1, w1, 2 + i * 2], [c2, w2, 3 + i * 2]);
        a.push(TX(g, 895, q[0] + 10, q[2].toFixed(2), { "font-size": 12, fill: C.dim, "text-anchor": "end", opacity: 0 }));
        a.push(TX(g, 895, q[0] + 24, q[3].toFixed(2), { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "end", opacity: 0 }));
      }
      a.push(S("rect", { x: 495, y: 352, width: 12, height: 12, rx: 3, fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 513, 363, "plain CF", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 590, y: 352, width: 12, height: 12, rx: 3, fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, 608, 363, "+ Noise", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 185, c: C.teal, label: "HTER, replay (Table 1)" },
        { x: 480, c: C.teal, label: "video acc, deepfake (Table 3)" },
        { x: 790, c: C.teal, label: "CGI full-size (Table 6)" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n, i;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          for (i = 0; i < bars.length; i++) {
            bars[i][0].setAttribute("width", bars[i][1] * ease((t - 0.25 - bars[i][2] * 0.08) / 0.4));
          }
          cnt.set(t > 0.9 ? ["0.00", "99.23", "100.00"] : ["", "", ""]);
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
    TX(svg, 40, 54, "One capsule net vs every forgery", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Nguyen, Yamagishi & Echizen · ICASSP 2019 | noisy routing: one capsule net, four forgery families", { "font-size": 17, fill: C.sub });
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