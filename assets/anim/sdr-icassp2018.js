(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8"
  };
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, size, fill, weight, anchor) {
    var t = S("text", {
      x: x, y: y, "font-size": size, fill: fill || C.ink,
      "font-weight": weight || 400, "text-anchor": anchor || "start",
      "font-family": "inherit"
    }, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }
  function box(g, x, y, w, h, stroke, fill, r) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: r == null ? 8 : r,
      fill: fill || "#141b23", stroke: stroke || C.line, "stroke-width": 1.5
    }, g);
  }
  function arrowLine(g, x1, y1, x2, y2, color) {
    var ln = S("line", {
      x1: x1, y1: y1, x2: x2, y2: y2,
      stroke: color || C.dim, "stroke-width": 2
    }, g);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    ln.setAttribute("stroke-dasharray", ln.__len);
    ln.setAttribute("stroke-dashoffset", ln.__len);
    return ln;
  }
  function reveal(ln, e) { ln.setAttribute("stroke-dashoffset", ln.__len * (1 - e)); }
  function fade(e, o) { e.setAttribute("opacity", o); }

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }
  var DUR = 2800, HOLD = 500;

  // Scene 1: the problem — two broken flavors of SDR
  step(
    "The problem: BSS eval's SDR — the default quality number for separation — is broken in two opposite ways.",
    "v3.0 offers bss_eval_sources and bss_eval_images; both distort comparisons, and hundreds of papers trusted them anyway.",
    function (g) {
      var bA = box(g, 50, 112, 420, 176, C.red, "#1a1216");
      var at = TX(g, 70, 142, "bss_eval_sources (v3.0)", 16, C.ink, 700);
      var a1 = TX(g, 70, 172, "refits the reference with a 512-tap FIR", 13, C.sub);
      var a2 = TX(g, 70, 196, "each estimate gets its own error weighting", 13, C.sub);
      var a3 = TX(g, 70, 224, "✗ zeroed frequencies → near-infinite SDR", 13, C.red, 600);
      var a4 = TX(g, 70, 250, "✗ unfair: algorithms judged on different criteria", 13, C.red, 600);
      var bB = box(g, 490, 112, 420, 176, C.orange, "#1c1610");
      var bt = TX(g, 510, 142, "bss_eval_images (v3.0)", 16, C.ink, 700);
      var b1 = TX(g, 510, 172, "SDR is plain vanilla SNR", 13, C.sub);
      var b2 = TX(g, 510, 196, "✗ no global rescaling allowed (clipping!)", 13, C.orange, 600);
      var b3 = TX(g, 510, 224, "✗ scale loophole: rescale the estimate,", 13, C.orange, 600);
      var b4 = TX(g, 510, 246, "   'improve' the score, change nothing", 13, C.orange, 600);
      var bar = box(g, 140, 322, 680, 122, C.gold, "#1b1810");
      var g1 = TX(g, 480, 356, "SDR and SI-SDR differ by only 0.3–0.6 dB on Table 1", 16, C.gold, 700, "middle");
      var g2 = TX(g, 480, 384, "…that the metric, not the algorithm, decided.", 14, C.ink, 400, "middle");
      var g3 = TX(g, 480, 414, "v4 recommends bss_eval_images — still doesn't fix scaling", 13, C.sub, 400, "middle");
      var els = [bA, at, a1, a2, a3, a4, bB, bt, b1, b2, b3, b4, bar, g1, g2, g3];
      els.forEach(function (e) { fade(e, 0); });
      return {
        update: function (t) {
          fade(bA, seg(t, 0.05, 0.3)); fade(at, seg(t, 0.05, 0.3));
          fade(a1, seg(t, 0.15, 0.4)); fade(a2, seg(t, 0.25, 0.5));
          fade(a3, seg(t, 0.35, 0.6)); fade(a4, seg(t, 0.45, 0.7));
          fade(bB, seg(t, 0.15, 0.4)); fade(bt, seg(t, 0.15, 0.4));
          fade(b1, seg(t, 0.3, 0.55)); fade(b2, seg(t, 0.4, 0.65));
          fade(b3, seg(t, 0.5, 0.75)); fade(b4, seg(t, 0.55, 0.8));
          fade(bar, seg(t, 0.65, 0.9)); fade(g1, seg(t, 0.65, 0.9));
          fade(g2, seg(t, 0.75, 0.95)); fade(g3, seg(t, 0.85, 1));
        }
      };
    }
  );

  // Scene 2: the 3 dB free lunch — Fig. 1 geometry
  step(
    "The scale loophole: rescaling an estimate to x/2 'improves' SNR by 3 dB — with zero perceptual change.",
    "Orthogonal s and n of equal power give SNR 0 dB; the projection fixes the score without fixing the sound.",
    function (g) {
      var ox = 130, oy = 420;
      var axN = arrowLine(g, ox, oy, 520, oy, C.green || C.teal);
      var axS = arrowLine(g, ox, oy, ox, 150, C.blue);
      var axX = arrowLine(g, ox, oy, 510, 158, C.slate);
      axX.setAttribute("stroke-dasharray", "5 5");
      var lN = TX(g, 528, 426, "n", 15, C.teal, 700);
      var lS = TX(g, 108, 156, "s", 15, C.blue, 700);
      var lX = TX(g, 572, 150, "x = s + n", 14, C.slate, 700, "end");
      var dotX = S("circle", { cx: 402, cy: 229, r: 5, fill: C.ink }, g);
      var lXh = TX(g, 414, 218, "ŝ = x", 14, C.ink, 700);
      var halfX = 316, halfY = 289;
      var dotM = S("circle", { cx: halfX, cy: halfY, r: 5, fill: C.orange }, g);
      var lM = TX(g, 268, 306, "ŝ = x/2", 14, C.orange, 700);
      var res1 = arrowLine(g, 402, 229, ox, 150, C.red);
      res1.setAttribute("stroke-dasharray", "4 4");
      var lR1 = TX(g, 236, 186, "s − ŝ = −n", 13, C.red, 600);
      var lR1b = TX(g, 236, 204, "SNR = 0 dB", 12, C.red);
      var res2 = arrowLine(g, halfX, halfY, ox, 150, C.orange);
      res2.setAttribute("stroke-dasharray", "4 4");
      var lR2 = TX(g, 150, 236, "s − x/2", 13, C.orange, 600);
      var lR2b = TX(g, 150, 254, "SNR = 3 dB  (+3 for free)", 12, C.orange);
      var card = box(g, 580, 130, 340, 250, C.line, "#12181f");
      var c0 = TX(g, 600, 162, "What SI-SDR does", 15, C.teal, 700);
      var c1 = TX(g, 600, 194, "allow α = ŝᵀs/‖s‖² to rescale,", 13, C.ink);
      var c2 = TX(g, 600, 218, "so loudness is never 'error'", 13, C.ink);
      var c3 = TX(g, 600, 250, "score at x, x/2, 2x: identical", 13, C.teal, 600);
      var c4 = TX(g, 600, 282, "equals BSS eval v2.1's", 13, C.sub);
      var c5 = TX(g, 600, 302, "bss_decomp_gain", 13, C.sub);
      var note = TX(g, 580, 420, "Fig. 1's geometry: the residual s − ŝ is not ⊥ to s —", 13, C.sub);
      var note2 = TX(g, 580, 440, "that is the whole defect.", 13, C.sub);
      var els = [axN, axS, axX, lN, lS, lX, dotX, lXh, dotM, lM, res1, lR1, lR1b, res2, lR2, lR2b, card, c0, c1, c2, c3, c4, c5, note, note2];
      els.forEach(function (e) { fade(e, 0); });
      reveal(axN, 0); reveal(axS, 0); reveal(axX, 0);
      reveal(res1, 0); reveal(res2, 0);
      return {
        update: function (t) {
          var e1 = seg(t, 0.05, 0.3);
          fade(axN, e1); reveal(axN, e1);
          fade(axS, e1); reveal(axS, e1);
          fade(axX, e1); reveal(axX, e1);
          fade(lN, e1); fade(lS, e1); fade(lX, e1);
          var e2 = seg(t, 0.2, 0.4);
          fade(dotX, e2); fade(lXh, e2); fade(res1, e2); reveal(res1, e2);
          fade(lR1, e2); fade(lR1b, e2);
          var e3 = seg(t, 0.4, 0.6);
          fade(dotM, e3); fade(lM, e3); fade(res2, e3); reveal(res2, e3);
          fade(lR2, e3); fade(lR2b, e3);
          var e4 = seg(t, 0.6, 0.85);
          fade(card, e4); fade(c0, e4); fade(c1, e4); fade(c2, e4);
          fade(c3, seg(t, 0.7, 0.9)); fade(c4, seg(t, 0.8, 0.95)); fade(c5, seg(t, 0.8, 0.95));
          fade(note, seg(t, 0.85, 1)); fade(note2, seg(t, 0.85, 1));
        }
      };
    }
  );
  // Scene 3: the fix — one coefficient instead of a 512-tap filter
  step(
    "The fix: forgive exactly one global scale — a single projection coefficient instead of a 512-tap filter.",
    "A handful of inner products: SI-SDR equals BSS eval v2.1's bss_decomp_gain and computes much faster.",
    function (g) {
      var inB = box(g, 60, 150, 210, 90, C.blue, "#101722");
      var inT = TX(g, 165, 186, "estimate ŝ, target s", 15, C.ink, 700, "middle");
      var inS = TX(g, 165, 212, "two signal vectors", 12, C.sub, 400, "middle");
      var aB = box(g, 350, 150, 250, 90, C.teal, "#0f1b18");
      var aT = TX(g, 475, 182, "α = ŝᵀs / ‖s‖²", 17, C.teal, 700, "middle");
      var aS = TX(g, 475, 210, "one scalar, least squares", 12, C.sub, 400, "middle");
      var tB = box(g, 690, 116, 220, 62, C.line, "#12181f");
      var tT = TX(g, 800, 142, "e_target = αs", 14, C.ink, 700, "middle");
      var tS = TX(g, 800, 162, "recovered signal", 11, C.sub, 400, "middle");
      var rB = box(g, 690, 202, 220, 62, C.line, "#12181f");
      var rT = TX(g, 800, 228, "e_res = ŝ − e_target", 14, C.ink, 700, "middle");
      var rS = TX(g, 800, 248, "orthogonal to s", 11, C.sub, 400, "middle");
      var ar1 = arrowLine(g, 270, 195, 348, 195, C.line);
      var ar2 = arrowLine(g, 600, 175, 688, 147, C.line);
      var ar3 = arrowLine(g, 600, 215, 688, 233, C.line);
      var mB = box(g, 120, 300, 720, 70, C.gold, "#1b1810");
      var mT = TX(g, 480, 330, "SI-SDR = 10 log₁₀ ‖e_target‖² / ‖e_res‖²", 18, C.gold, 700, "middle");
      var mS = TX(g, 480, 356, "invariant to any global rescaling of the estimate", 12, C.sub, 400, "middle");
      var pB = box(g, 120, 396, 350, 60, C.line, "#12181f");
      var pT = TX(g, 295, 420, "scale must be right too?", 12, C.sub, 700, "middle");
      var pS = TX(g, 295, 440, "SD-SDR = SNR + 10 log₁₀ α²", 13, C.ink, 600, "middle");
      var qB = box(g, 490, 396, 350, 60, C.line, "#12181f");
      var qT = TX(g, 665, 420, "error breakdown (Figs. 9–11):", 12, C.sub, 700, "middle");
      var qS = TX(g, 665, 440, "e_res = e_interf + e_artif → exact identity", 13, C.ink, 600, "middle");
      var els = [inB, inT, inS, aB, aT, aS, tB, tT, tS, rB, rT, rS, mB, mT, mS, pB, pT, pS, qB, qT, qS];
      els.forEach(function (e) { fade(e, 0); });
      reveal(ar1, 0); reveal(ar2, 0); reveal(ar3, 0);
      return {
        update: function (t) {
          var e1 = seg(t, 0.05, 0.25);
          fade(inB, e1); fade(inT, e1); fade(inS, e1);
          fade(ar1, e1); reveal(ar1, e1);
          var e2 = seg(t, 0.2, 0.4);
          fade(aB, e2); fade(aT, e2); fade(aS, e2);
          fade(ar2, e2); reveal(ar2, e2);
          fade(ar3, e2); reveal(ar3, e2);
          fade(tB, e2); fade(tT, e2); fade(tS, e2);
          fade(rB, e2); fade(rT, e2); fade(rS, e2);
          var e3 = seg(t, 0.45, 0.7);
          fade(mB, e3); fade(mT, e3); fade(mS, e3);
          fade(pB, seg(t, 0.7, 0.85)); fade(pT, seg(t, 0.7, 0.85)); fade(pS, seg(t, 0.7, 0.85));
          fade(qB, seg(t, 0.8, 0.95)); fade(qT, seg(t, 0.8, 0.95)); fade(qS, seg(t, 0.8, 0.95));
        }
      };
    }
  );

  // Scene 4: three ways to break SDR — Figs. 2, 3, 4
  step(
    "Three adversarial tests: a learned filter, bin deletion, and a band-stop sweep — SDR fails all three.",
    "Every other metric behaves; BSS eval's SDR stays high or even rises while the signal is destroyed.",
    function (g) {
      // Panel A: destructive filter (Fig. 2)
      var pA = box(g, 50, 112, 280, 300, C.line, "#12181f");
      var tA = TX(g, 66, 140, "Learned filter (Fig. 2)", 14, C.ink, 700);
      var sA1 = TX(g, 66, 166, "minimizes SI-SDR on one utterance", 11, C.sub);
      var bA1 = S("rect", { x: 66, y: 186, width: 60, height: 18, rx: 3, fill: C.red }, g);
      var vA1 = TX(g, 136, 200, "−4.7 dB  SI-SDR ✓", 12, C.red, 600);
      var bA2 = S("rect", { x: 66, y: 218, width: 200, height: 18, rx: 3, fill: C.blue }, g);
      var vA2 = TX(g, 66, 260, "11.6 dB  BSS eval SDR ✗", 12, C.blue, 600);
      var sA2 = TX(g, 66, 292, "filter deletes most of the spectrum,", 11, C.sub);
      var sA3 = TX(g, 66, 310, "yet SDR stays 'good': the 512-tap", 11, C.sub);
      var sA4 = TX(g, 66, 328, "reference filter hollows the same bands", 11, C.sub);
      // Panel B: bin deletion (Fig. 3)
      var pB2 = box(g, 350, 112, 280, 300, C.line, "#12181f");
      var tB2 = TX(g, 366, 140, "Bin deletion (Fig. 3)", 14, C.ink, 700);
      var sB1 = TX(g, 366, 166, "white noise @ 15 dB SNR", 11, C.sub);
      var axB = S("line", { x1: 370, y1: 340, x2: 610, y2: 340, stroke: C.dim, "stroke-width": 1 }, g);
      var axBy = S("line", { x1: 370, y1: 190, x2: 370, y2: 340, stroke: C.dim, "stroke-width": 1 }, g);
      var cB1 = S("polyline", { points: "370,228 430,232 490,226 550,218 610,224", fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      var cB2 = S("polyline", { points: "370,225 430,255 490,290 550,318 610,338", fill: "none", stroke: C.red, "stroke-width": 2 }, g);
      var cB3 = S("polyline", { points: "370,225 430,258 490,296 550,325 610,342", fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      var lB1 = TX(g, 480, 366, "bins masked →", 11, C.sub, 400, "middle");
      var sB2 = TX(g, 366, 390, "SDR flat 10–15 dB (even ↑ at 0.4);", 11, C.blue);
      var sB3 = TX(g, 366, 406, "others decrease monotonically", 11, C.sub);
      // Panel C: band-stop (Fig. 4)
      var pC = box(g, 650, 112, 280, 300, C.line, "#12181f");
      var tC = TX(g, 666, 140, "Band-stop sweep (Fig. 4)", 14, C.ink, 700);
      var sC1 = TX(g, 666, 166, "gain 0→1 over a 1600 Hz noise band", 11, C.sub);
      var axC = S("line", { x1: 670, y1: 340, x2: 910, y2: 340, stroke: C.dim, "stroke-width": 1 }, g);
      var cC1 = S("polyline", { points: "670,290 718,258 766,244 814,252 862,278 910,310", fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      var cC2 = S("polyline", { points: "670,232 718,252 766,272 814,292 862,308 910,322", fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      var lC1 = TX(g, 790, 366, "noise band gain →", 11, C.sub, 400, "middle");
      var lC2 = TX(g, 766, 234, "peak = 0.5 (Wiener)", 11, C.teal, 600, "middle");
      var sC2 = TX(g, 666, 390, "SNR/SI-SDR peak at 0.5, SD-SDR just above;", 11, C.sub);
      var sC3 = TX(g, 666, 406, "SDR monotonically ↑ as gain ↓ — breaks it", 11, C.blue);
      var els = [pA, tA, sA1, bA1, vA1, bA2, vA2, sA2, sA3, sA4, pB2, tB2, sB1, axB, axBy, cB1, cB2, cB3, lB1, sB2, sB3, pC, tC, sC1, axC, cC1, cC2, lC1, lC2, sC2, sC3];
      els.forEach(function (e) { fade(e, 0); });
      return {
        update: function (t) {
          var e1 = seg(t, 0.05, 0.3);
          fade(pA, e1); fade(tA, e1); fade(sA1, e1);
          fade(bA1, seg(t, 0.15, 0.3)); fade(vA1, seg(t, 0.15, 0.3));
          fade(bA2, seg(t, 0.3, 0.45)); fade(vA2, seg(t, 0.3, 0.45));
          fade(sA2, seg(t, 0.4, 0.55)); fade(sA3, seg(t, 0.45, 0.6)); fade(sA4, seg(t, 0.5, 0.65));
          var e2 = seg(t, 0.3, 0.5);
          fade(pB2, e2); fade(tB2, e2); fade(sB1, e2);
          fade(axB, e2); fade(axBy, e2);
          fade(cB1, seg(t, 0.45, 0.6)); fade(cB2, seg(t, 0.5, 0.65)); fade(cB3, seg(t, 0.55, 0.7));
          fade(lB1, seg(t, 0.5, 0.65));
          fade(sB2, seg(t, 0.65, 0.8)); fade(sB3, seg(t, 0.7, 0.85));
          var e3 = seg(t, 0.55, 0.75);
          fade(pC, e3); fade(tC, e3); fade(sC1, e3); fade(axC, e3);
          fade(cC1, seg(t, 0.7, 0.85)); fade(cC2, seg(t, 0.75, 0.9)); fade(lC1, seg(t, 0.7, 0.85));
          fade(lC2, seg(t, 0.85, 0.95));
          fade(sC2, seg(t, 0.85, 1)); fade(sC3, seg(t, 0.9, 1));
        }
      };
    }
  );
  // Scene 5: does re-scoring real systems change the story? (Table 1)
  step(
    "Re-scoring wsj0-2mix systems under SI-SDR: the gap between the two metrics is only ≈0.5 dB — rankings barely move.",
    "The fix was never about ranking systems; it was about scoring honest, which is where the old SDR failed.",
    function (g) {
      var ttl = TX(g, 60, 140, "wsj0-2mix, Table 1 (selected rows): SDR / SI-SDR (dB)", 15, C.ink, 700);
      var rows = [
        ["Deep Clustering", "10.8", "–"],
        ["TasNet", "10.2", "10.5"],
        ["Conv-TasNet-gLN", "14.6", "15.0"],
        ["WA-MISI-5", "12.6", "13.1"],
        ["PSM + MISI-5", "18.3", "18.8"],
        ["Oracle IAM + MISI-5", "26.6", "27.1"]
      ];
      var rowEls = [];
      rows.forEach(function (r, i) {
        var y = 168 + i * 42;
        var bg = S("rect", { x: 56, y: y - 20, width: 470, height: 36, rx: 4, fill: i % 2 ? "#12181f" : "#10151c" }, g);
        var nm = TX(g, 70, y + 4, r[0], 13, i === 2 || i === 5 ? C.ink : C.sub, i === 2 || i === 5 ? 600 : 400);
        var v1 = TX(g, 400, y + 4, r[1], 13, C.blue, 600, "end");
        var v2 = TX(g, 500, y + 4, r[2], 13, C.teal, 700, "end");
        rowEls.push([bg, nm, v1, v2]);
      });
      var h1 = TX(g, 400, 150, "SDR", 12.5, C.blue, 700, "end");
      var h2 = TX(g, 500, 150, "SI-SDR", 12.5, C.teal, 700, "end");
      var card = box(g, 570, 150, 340, 176, C.gold, "#171408");
      var c1 = TX(g, 590, 182, "≈0.5 dB gap", 18, C.gold, 800);
      var c2 = TX(g, 590, 210, "SDR − SI-SDR range 0.3–0.6 dB", 12.5, C.ink, 600);
      var c3 = TX(g, 590, 236, "every system re-scores slightly", 12.5, C.sub);
      var c4 = TX(g, 590, 258, "lower — the same distortion,", 12.5, C.sub);
      var c5 = TX(g, 590, 280, "charged honestly, once", 12.5, C.sub);
      var card2 = box(g, 570, 350, 340, 92, C.line, "#141b23");
      var d1 = TX(g, 590, 380, "Same conclusion, better numbers:", 13, C.ink, 700);
      var d2 = TX(g, 590, 404, "SI-SDR cannot be gamed by rescaling", 12, C.sub);
      var d3 = TX(g, 590, 424, "or by a filter that eats the reference", 12, C.sub);
      var els = [ttl, h1, h2, card, c1, c2, c3, c4, c5, card2, d1, d2, d3];
      rowEls.forEach(function (r) { r.forEach(function (e) { fade(e, 0); }); });
      els.forEach(function (e) { fade(e, 0); });
      return {
        update: function (t) {
          var e0 = seg(t, 0.02, 0.15);
          fade(ttl, e0); fade(h1, e0); fade(h2, e0);
          rowEls.forEach(function (r, i) {
            var e = seg(t, 0.08 + i * 0.08, 0.24 + i * 0.08);
            r.forEach(function (el) { fade(el, e); });
          });
          var e1 = seg(t, 0.6, 0.78);
          [card, c1, c2, c3, c4, c5].forEach(function (e) { fade(e, e1); });
          var e2 = seg(t, 0.78, 0.95);
          [card2, d1, d2, d3].forEach(function (e) { fade(e, e2); });
        }
      };
    }
  );

  // Scene 6: headline
  step(
    "Takeaway: one inner product replaced a loophole — SI-SDR is now the default metric for separation and enhancement.",
    "The same fix powers SI-SIR/SI-SAR, whose sum-of-errors identity makes error breakdowns exact instead of approximate.",
    function (g) {
      var head = TX(g, 480, 168, "The metric was half-baked. The fix was one line.", 24, C.ink, 800, "middle");
      var boxes = [];
      var titles = ["SI-SDR", "SD-SDR", "SI-SIR + SI-SAR"];
      var cols = [C.teal, C.blue, C.purple];
      var lines = [
        ["forgive the scale, charge", "every other error — the", "de-facto standard today"],
        ["also penalize the global", "gain mismatch: 10 log₁₀ α²", "for when scaling matters"],
        ["e_res = e_interf + e_artif:", "a clean, exact identity for", "error breakdown analysis"]
      ];
      for (var i = 0; i < 3; i++) {
        var x = 60 + i * 305;
        var b = box(g, x, 216, 270, 140, C.line, "#141b23", 8);
        var t = TX(g, x + 135, 248, titles[i], 16, cols[i], 800, "middle");
        var l1 = TX(g, x + 135, 280, lines[i][0], 12, C.sub, 400, "middle");
        var l2 = TX(g, x + 135, 300, lines[i][1], 12, C.sub, 400, "middle");
        var l3 = TX(g, x + 135, 320, lines[i][2], 12, C.sub, 400, "middle");
        boxes.push([b, t, l1, l2, l3]);
      }
      var gold = box(g, 130, 396, 700, 60, C.gold, "#171408", 8);
      var gt = TX(g, 480, 433, "Scale-invariant, filter-proof, and cheap — mirrors are no longer half the story", 14.5, C.gold, 700, "middle");
      [head].concat(boxes.reduce(function (a, b) { return a.concat(b); }, []), [gold, gt]).forEach(function (e) { fade(e, 0); });
      return {
        update: function (t) {
          fade(head, seg(t, 0.05, 0.25));
          boxes.forEach(function (els, i) {
            var e = seg(t, 0.25 + i * 0.15, 0.5 + i * 0.15);
            els.forEach(function (el) { fade(el, e); });
          });
          var gd = seg(t, 0.72, 0.9);
          [gold, gt].forEach(function (e) { fade(e, gd); });
        }
      };
    }
  );

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var svg = S("svg", {
      viewBox: "0 0 960 540", width: "100%", role: "img",
      style: "background:" + C.bg + ";border-radius:12px;display:block"
    });
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Le Roux et al. 2018 (ICASSP): SDR — half-baked or well done?", 22, C.ink, 800);
    TX(svg, 40, 84, "BSS eval's SDR lets a 512-tap filter rewrite the reference; the fix projects out exactly one scale", 15, C.sub);
    var scenes = STEPS.map(function (st) {
      var g = S("g", { opacity: 0 }, svg);
      var built = st.build(g);
      return { g: g, st: st, upd: built && built.update };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", 13, C.sub);

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML =
      '<button class="pwa-b" data-a="prev" aria-label="Previous step">◀</button>' +
      '<button class="pwa-b" data-a="play" aria-label="Play or pause">⏸</button>' +
      '<button class="pwa-b" data-a="next" aria-label="Next step">▶</button>' +
      '<span class="pwa-cap"></span><span class="pwa-ind"></span>';
    el.appendChild(ctl);
    if (!document.getElementById("pwa-anim-css")) {
      var css = document.createElement("style");
      css.id = "pwa-anim-css";
      css.textContent =
        ".pwa-ctl{display:flex;align-items:center;gap:8px;margin-top:8px;font:13px/1.4 inherit;color:#9aa8b6}" +
        ".pwa-b{background:#141b23;border:1px solid #27313d;color:#eef3f8;border-radius:6px;padding:4px 10px;cursor:pointer;font-size:13px}" +
        ".pwa-b:hover{border-color:#2dd4a7}" +
        ".pwa-cap{flex:1;min-width:0}" +
        ".pwa-ind{color:#66737f;white-space:nowrap}";
      document.head.appendChild(css);
    }
    var bPrev = ctl.querySelector('[data-a="prev"]');
    var bPlay = ctl.querySelector('[data-a="play"]');
    var bNext = ctl.querySelector('[data-a="next"]');
    var capTx = ctl.querySelector(".pwa-cap");
    var indTx = ctl.querySelector(".pwa-ind");

    var idx = 0, playing = true, t0 = null, raf = null;
    var q = new URLSearchParams(location.search);
    var qstep = parseInt(q.get("step"), 10);
    if (!isNaN(qstep)) { idx = clamp(qstep - 1, 0, scenes.length - 1); playing = false; }
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) playing = false;

    function render() {
      scenes.forEach(function (sc, i) {
        sc.g.setAttribute("opacity", i === idx ? 1 : 0);
      });
      var st = scenes[idx].st;
      capTx.textContent = st.caption;
      indTx.textContent = (idx + 1) + " / " + scenes.length;
      footerTx.textContent = st.footer;
      bPlay.textContent = playing ? "⏸" : "▶";
    }
    function tick(ts) {
      if (t0 == null) t0 = ts;
      var t = ((ts - t0) / (DUR + HOLD)) % 1;
      var sc = scenes[idx];
      if (sc.upd) sc.upd(clamp(t * (DUR + HOLD) / DUR, 0, 1));
      if (playing && !reduced) raf = requestAnimationFrame(tick);
    }
    function play() {
      playing = true; t0 = null;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
      render();
    }
    function goto(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t0 = null;
      cancelAnimationFrame(raf);
      var sc = scenes[idx];
      if (sc.upd) sc.upd(1);
      render();
      if (playing) raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { goto(idx - 1); });
    bNext.addEventListener("click", function () { goto(idx + 1); });
    bPlay.addEventListener("click", function () {
      if (playing) { playing = false; cancelAnimationFrame(raf); render(); }
      else play();
    });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    render();
    if (scenes[idx].upd) scenes[idx].upd(playing ? 0 : 1);
    if (playing) raf = requestAnimationFrame(tick);
    else render();
  }

  window.PaperAnim = { mount: mount };
})();

