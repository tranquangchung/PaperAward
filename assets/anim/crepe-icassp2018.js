/* CREPE: A Convolutional Representation for Pitch Estimation (ICASSP 2018)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/crepe-icassp2018.js"></script>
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

  /* ---------- palette (same dark card as the other animations) ---------- */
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — waveform in, pitch curve out ============ */
  step("64 ms of raw waveform enters a six-layer CNN; the dense head scores 360 pitch hypotheses spaced 20 cents apart, from C1 to B7.",
    "Raw waveform → 6 conv layers → 2048-d latent → 360 sigmoid pitch bins spanning six octaves",
    function (g) {
      var defs = S("defs", null, g);
      var mk = S("marker", {
        id: "crepe-arw1", viewBox: "0 0 10 10", refX: 8, refY: 5,
        markerWidth: 6.5, markerHeight: 6.5, orient: "auto-start-reverse"
      }, defs);
      S("path", { d: "M0,0 L10,5 L0,10 z", fill: C.dim }, mk);

      /* left: the waveform window */
      var gW = S("g", { opacity: 0 }, g);
      S("rect", { x: 44, y: 160, width: 250, height: 160, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, gW);
      var pts = [], i;
      for (i = 0; i <= 100; i++) {
        var wx = 54 + i * 2.3;
        var wy = 240 + Math.sin(i * 0.55) * 40 * (0.55 + 0.45 * Math.sin(i * 0.13));
        pts.push(wx.toFixed(1) + "," + wy.toFixed(1));
      }
      S("polyline", { points: pts.join(" "), fill: "none", stroke: C.orange, "stroke-width": 2 }, gW);
      TX(gW, 44, 148, "raw waveform", { "font-size": 15, fill: C.dim });
      TX(gW, 44, 348, "1024 samples @ 16 kHz ≈ 64 ms", { "font-size": 15, fill: C.sub });

      /* middle: the CNN stack */
      var gC = S("g", { opacity: 0 }, g);
      for (i = 0; i < 6; i++) {
        S("rect", {
          x: 388 + i * 9, y: 168 + i * 7, width: 150, height: 112, rx: 6,
          fill: "#182230", stroke: i === 5 ? C.teal : C.line, "stroke-width": i === 5 ? 1.8 : 1.2
        }, gC);
      }
      TX(gC, 470, 150, "6 × conv + batch norm", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(gC, 470, 372, "dropout 0.25 → 2048-d latent", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });

      /* right: the 360-bin pitch curve */
      var gO = S("g", { opacity: 0 }, g);
      S("line", { x1: 660, y1: 310, x2: 910, y2: 310, stroke: C.line, "stroke-width": 1.4 }, gO);
      var bp = [], k;
      for (k = 0; k <= 60; k++) {
        var bx = 662 + k * (246 / 60);
        var by = 310 - 130 * Math.exp(-Math.pow((bx - 785) / 42, 2));
        bp.push(bx.toFixed(1) + "," + by.toFixed(1));
      }
      S("polyline", { points: bp.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.6 }, gO);
      TX(gO, 660, 148, "360 pitch hypotheses", { "font-size": 15, fill: C.teal });
      TX(gO, 660, 348, "20¢ bins from C1 (32.7 Hz) to B7 (1975.5 Hz)", { "font-size": 15, fill: C.dim });

      /* arrows */
      var gA = S("g", { opacity: 0 }, g);
      S("line", { x1: 302, y1: 240, x2: 376, y2: 240, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#crepe-arw1)" }, gA);
      S("line", { x1: 588, y1: 240, x2: 646, y2: 240, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#crepe-arw1)" }, gA);

      var ctr = makeCounters(g, [
        { x: 170, c: C.orange, label: "raw samples per window" },
        { x: 480, c: C.teal, label: "pitch bins in cents" },
        { x: 790, c: C.blue, label: "spacing between bins" }
      ]);
      return {
        update: function (t) {
          gW.setAttribute("opacity", ease(clamp(t * 3.2, 0, 1)));
          gA.setAttribute("opacity", ease(clamp((t - 0.3) * 3.2, 0, 1)));
          gC.setAttribute("opacity", ease(clamp((t - 0.35) * 3.2, 0, 1)));
          gO.setAttribute("opacity", ease(clamp((t - 0.62) * 3.2, 0, 1)));
          ctr.set([t > 0.12 ? "1024" : "", t > 0.45 ? "360" : "", t > 0.75 ? "20¢" : ""]);
        }
      };
    });

  /* ============ scene 2 — the cents grid ============ */
  step("Pitch is measured in cents: 100 cents is one semitone. CREPE bins the range C1 (32.70 Hz) to B7 (1975.5 Hz) into 360 bins of 20 cents each.",
    "Cents grid: C1 to B7 in 20-cent bins — 100¢ is a semitone, A4 (440 Hz) sits near 6551¢",
    function (g) {
      var X0 = 80, X1 = 880, Y = 310, TOT = 7200;
      function cx(c) { return X0 + c / TOT * (X1 - X0); }

      var axis = S("line", { x1: X0, y1: Y, x2: X1, y2: Y, stroke: C.sub, "stroke-width": 2, "stroke-dasharray": 800, "stroke-dashoffset": 800 }, g);
      TX(g, X0, 130, "100 cents = one semitone (one piano key)", { "font-size": 16, fill: C.sub });
      TX(g, X0, 158, "bins every 20 cents → 360 outputs", { "font-size": 16, fill: C.teal });

      var oct = [[0, "C1"], [1200, "C2"], [2400, "C3"], [3600, "C4"], [4800, "C5"], [6000, "C6"]];
      var ticks = [], labs = [], i;
      for (i = 0; i < oct.length; i++) {
        ticks.push(S("line", { x1: cx(oct[i][0]), y1: Y - 8, x2: cx(oct[i][0]), y2: Y + 8, stroke: C.sub, "stroke-width": 1.6, opacity: 0 }, g));
        labs.push(TX(g, cx(oct[i][0]), Y + 30, oct[i][1], { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      /* B7 at 7175.5 cents */
      var tb = S("line", { x1: cx(7175.5), y1: Y - 8, x2: cx(7175.5), y2: Y + 8, stroke: C.sub, "stroke-width": 1.6, opacity: 0 }, g);
      var lb = TX(g, cx(7175.5) - 4, Y + 30, "B7", { "font-size": 15, fill: C.sub, "text-anchor": "end", opacity: 0 }, g);
      var hz1 = TX(g, cx(0), Y + 54, "32.7 Hz", { "font-size": 14, fill: C.dim, "text-anchor": "start", opacity: 0 });
      var hz2 = TX(g, cx(7175.5), Y + 54, "1975.5 Hz", { "font-size": 14, fill: C.dim, "text-anchor": "end", opacity: 0 });

      /* A4 marker at 6551 cents */
      var gA4 = S("g", { opacity: 0 }, g);
      S("line", { x1: cx(6551), y1: 200, x2: cx(6551), y2: Y, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4" }, gA4);
      TX(gA4, cx(6551) - 10, 192, "A4 = 440 Hz ≈ 6551¢", { "font-size": 15, fill: C.orange, "text-anchor": "end" });
      S("circle", { cx: cx(6551), cy: Y, r: 5, fill: C.orange }, gA4);

      /* Hz labels: c = 1200·log2(f/10) */
      var hzLab = TX(g, X0, Y + 92, "c(f) = 1200 · log₂(f / 10 Hz)", { "font-size": 15, fill: C.dim, opacity: 0 });

      return {
        update: function (t) {
          axis.setAttribute("stroke-dashoffset", 800 * (1 - ease(clamp(t * 2.6, 0, 1))));
          for (var i = 0; i < oct.length; i++) {
            var e = ease(clamp((t - 0.2 - i * 0.07) * 4, 0, 1));
            ticks[i].setAttribute("opacity", e);
            labs[i].setAttribute("opacity", e);
          }
          var eb = ease(clamp((t - 0.62) * 4, 0, 1));
          tb.setAttribute("opacity", eb); lb.setAttribute("opacity", eb);
          hz1.setAttribute("opacity", ease(clamp((t - 0.5) * 4, 0, 1)));
          hz2.setAttribute("opacity", eb);
          gA4.setAttribute("opacity", ease(clamp((t - 0.7) * 3.4, 0, 1)));
          hzLab.setAttribute("opacity", ease(clamp((t - 0.8) * 4, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — Gaussian training target ============ */
  step("Training target: a Gaussian bump (σ = 25 cents) centered on the true pitch. Bins near the truth get partial credit; far bins are punished.",
    "Gaussian-blurred labels: near-correct bins earn partial credit, so the output becomes a smooth unimodal bump",
    function (g) {
      /* zoom window: 400 cents centered on A4 (6351..6751) mapped to x 80..880 */
      var X0 = 80, X1 = 880, Y = 310, LO = 6351, SPAN = 400;
      function cx(c) { return X0 + (c - LO) / SPAN * (X1 - X0); }
      var A4 = cx(6551), SIG = 25 / SPAN * (X1 - X0); /* 50 px */

      S("line", { x1: X0, y1: Y, x2: X1, y2: Y, stroke: C.sub, "stroke-width": 2 }, g);
      var semi = [[6451, "G4 · 392 Hz"], [6551, "A4 · 440 Hz"], [6651, "B4 · 494 Hz"]];
      for (var i = 0; i < semi.length; i++) {
        S("line", { x1: cx(semi[i][0]), y1: Y - 8, x2: cx(semi[i][0]), y2: Y + 8, stroke: C.sub, "stroke-width": 1.6 }, g);
        TX(g, cx(semi[i][0]), Y + 30, semi[i][1], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      for (var c = LO; c <= LO + SPAN; c += 20) { /* minor ticks every bin */
        if ((c - 6551) % 100 === 0) continue;
        S("line", { x1: cx(c), y1: Y - 4, x2: cx(c), y2: Y + 4, stroke: C.line, "stroke-width": 1 }, g);
      }

      TX(g, X0, 128, "one-hot label  →  Gaussian bump", { "font-size": 16, fill: C.sub });
      /* one-hot bar at the true pitch */
      var bar = S("rect", { x: A4 - 5, y: Y, width: 10, height: 0, fill: C.dim }, g);
      var barLab = TX(g, A4 - 16, 176, "old: hard 0/1 label", { "font-size": 14, fill: C.dim, "text-anchor": "end", opacity: 0 });

      /* Gaussian curve: peak height 130 px above axis */
      var gp = [], k;
      for (k = 0; k <= 120; k++) {
        var px = X0 + k * ((X1 - X0) / 120);
        var py = Y - 130 * Math.exp(-Math.pow((px - A4) / SIG, 2) / 2);
        gp.push(px.toFixed(1) + "," + py.toFixed(1));
      }
      var curve = S("polyline", { points: gp.join(" "), fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var L = 1400;
      curve.setAttribute("stroke-dasharray", L);
      curve.setAttribute("stroke-dashoffset", L);
      var curveLab = TX(g, A4 + 70, 168, "target: Gaussian, σ = 25¢", { "font-size": 15, fill: C.teal, opacity: 0 });

      /* sigma bracket at half height */
      var gS = S("g", { opacity: 0 }, g);
      var hy = Y - 65;
      S("line", { x1: A4, y1: hy, x2: A4 + SIG, y2: hy, stroke: C.orange, "stroke-width": 1.6 }, gS);
      S("line", { x1: A4, y1: hy - 5, x2: A4, y2: hy + 5, stroke: C.orange, "stroke-width": 1.6 }, gS);
      S("line", { x1: A4 + SIG, y1: hy - 5, x2: A4 + SIG, y2: hy + 5, stroke: C.orange, "stroke-width": 1.6 }, gS);
      TX(gS, A4 + SIG + 8, hy + 5, "σ = 25¢", { "font-size": 14, fill: C.orange });

      var note = TX(g, X0, Y + 66, "partial credit decays smoothly — far bins still pay full price", { "font-size": 15, fill: C.dim, opacity: 0 });

      return {
        update: function (t) {
          var e1 = ease(clamp(t * 2.6, 0, 1));
          bar.setAttribute("height", 130 * e1);
          bar.setAttribute("y", Y - 130 * e1);
          barLab.setAttribute("opacity", e1);
          curve.setAttribute("stroke-dashoffset", L * (1 - ease(clamp((t - 0.3) * 2.2, 0, 1))));
          curveLab.setAttribute("opacity", ease(clamp((t - 0.55) * 3.4, 0, 1)));
          gS.setAttribute("opacity", ease(clamp((t - 0.7) * 3.4, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.8) * 4, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — soft decode to Hz ============ */
  step("Decoding is a weighted average over the bins, so the estimate is not trapped on the 20-cent grid: a true A4 sharp by 10 cents decodes to 442.5 Hz.",
    "Weighted-average decode: sub-bin precision — 10¢ sharp A4 → ĉ off-grid → 442.5 Hz",
    function (g) {
      var X0 = 80, X1 = 880, Y = 310, LO = 6351, SPAN = 400;
      function cx(c) { return X0 + (c - LO) / SPAN * (X1 - X0); }
      var A4 = cx(6551), SIG = 50, PEAK = cx(6561); /* prediction centered 10 cents sharp */

      S("line", { x1: X0, y1: Y, x2: X1, y2: Y, stroke: C.sub, "stroke-width": 2 }, g);
      var gT = S("g", { opacity: 0 }, g);
      S("line", { x1: A4, y1: Y - 140, x2: A4, y2: Y + 12, stroke: C.dim, "stroke-width": 1.6, "stroke-dasharray": "5 4" }, gT);
      TX(gT, A4 - 8, Y - 148, "true A4 = 440 Hz", { "font-size": 14, fill: C.dim, "text-anchor": "end" });

      var bp = [], k;
      for (k = 0; k <= 120; k++) {
        var px = X0 + k * ((X1 - X0) / 120);
        var py = Y - 130 * Math.exp(-Math.pow((px - PEAK) / SIG, 2) / 2);
        bp.push(px.toFixed(1) + "," + py.toFixed(1));
      }
      var bump = S("polyline", { points: bp.join(" "), fill: "none", stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);

      /* centroid dot + drop line */
      var gD = S("g", { opacity: 0 }, g);
      S("circle", { cx: PEAK, cy: Y - 4, r: 6, fill: C.orange }, gD);
      S("line", { x1: PEAK, y1: Y - 4, x2: PEAK, y2: Y + 26, stroke: C.orange, "stroke-width": 2 }, gD);
      TX(gD, PEAK + 10, Y + 44, "ĉ = weighted-average cents", { "font-size": 14, fill: C.orange });

      /* equations */
      var gE = S("g", { opacity: 0 }, g);
      TX(gE, X0, 132, "ĉ = Σ ŷᵢ·cᵢ ⁄ Σ ŷᵢ        f̂ = 10 Hz · 2^(ĉ⁄1200)", { "font-size": 17, fill: C.sub });
      TX(gE, X0, 160, "mass-weighted bump center — sub-bin output", { "font-size": 14, fill: C.dim });

      /* result */
      var gR = S("g", { opacity: 0 }, g);
      TX(gR, 700, 220, "442.5 Hz", { "font-size": 36, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(gR, 700, 248, "A4 sharp by 10¢, off-grid", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });

      return {
        update: function (t) {
          gT.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
          bump.setAttribute("opacity", ease(clamp((t - 0.22) * 3, 0, 1)));
          gE.setAttribute("opacity", ease(clamp((t - 0.45) * 3, 0, 1)));
          gD.setAttribute("opacity", ease(clamp((t - 0.65) * 3.2, 0, 1)));
          gR.setAttribute("opacity", ease(clamp((t - 0.78) * 4, 0, 1)));
        }
      };
    });

  /* ============ scene 5 — noise robustness (schematic) ============ */
  step("Additive-noise stress test (schematic trend): as SNR drops toward 0 dB, CREPE keeps the highest accuracy of the three trackers.",
    "Noise robustness (schematic): CREPE stays ahead below 10 dB SNR — brown noise is pYIN's one exception",
    function (g) {
      var X0 = 120, X1 = 840, Y0 = 160, Y1 = 380; /* axes box */
      function fx(i) { return X0 + i * ((X1 - X0) / 6); } /* 7 SNR levels */
      function fy(v) { return Y1 - v * (Y1 - Y0); } /* 0..1 accuracy */

      S("line", { x1: X0, y1: Y1, x2: X1 + 10, y2: Y1, stroke: C.sub, "stroke-width": 2 }, g);
      S("line", { x1: X0, y1: Y0 - 10, x2: X0, y2: Y1, stroke: C.sub, "stroke-width": 2 }, g);
      var labs = ["clean", "40", "30", "20", "10", "5", "0 dB"];
      for (var i = 0; i < labs.length; i++) {
        TX(g, fx(i), Y1 + 26, labs[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, X0, 142, "raw pitch accuracy under additive noise", { "font-size": 15, fill: C.sub });

      /* qualitative curves (schematic — shapes, not data) */
      function mkCurve(ys, color, w) {
        var pts = [];
        for (var i = 0; i < ys.length; i++) pts.push(fx(i).toFixed(1) + "," + fy(ys[i]).toFixed(1));
        var pl = S("polyline", { points: pts.join(" "), fill: "none", stroke: color, "stroke-width": w, "stroke-linecap": "round" }, g);
        return pl;
      }
      var cCrepe = mkCurve([0.95, 0.93, 0.91, 0.88, 0.84, 0.80, 0.74], C.teal, 3.5);
      var cPYIN = mkCurve([0.90, 0.85, 0.78, 0.68, 0.55, 0.42, 0.30], C.orange, 3);
      var cSWIPE = mkCurve([0.86, 0.79, 0.70, 0.58, 0.44, 0.30, 0.20], C.blue, 3);
      var LENS = 900;
      [cCrepe, cPYIN, cSWIPE].forEach(function (pl) { pl.setAttribute("stroke-dasharray", LENS); });

      /* end labels */
      var gL = S("g", { opacity: 0 }, g);
      TX(gL, X1 + 18, fy(0.74) + 5, "CREPE", { "font-size": 14, fill: C.teal });
      TX(gL, X1 + 18, fy(0.30) + 5, "pYIN", { "font-size": 14, fill: C.orange });
      TX(gL, X1 + 18, fy(0.20) + 26, "SWIPE", { "font-size": 14, fill: C.blue });

      /* shading below 10 dB */
      var gS = S("g", { opacity: 0 }, g);
      S("rect", { x: fx(4), y: Y0 - 10, width: fx(6) - fx(4), height: Y1 - Y0 + 10, fill: C.line, opacity: 0.45 }, gS);
      TX(gS, fx(5), Y0 + 8, "low SNR: CREPE wins", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });

      var gN = S("g", { opacity: 0 }, g);
      TX(gN, X0, 424, "exception: brown noise leaves pYIN almost unaffected (Figure 2)", { "font-size": 14, fill: C.dim });

      return {
        update: function (t) {
          cCrepe.setAttribute("stroke-dashoffset", LENS * (1 - ease(clamp(t * 2.2, 0, 1))));
          cPYIN.setAttribute("stroke-dashoffset", LENS * (1 - ease(clamp((t - 0.22) * 2.2, 0, 1))));
          cSWIPE.setAttribute("stroke-dashoffset", LENS * (1 - ease(clamp((t - 0.44) * 2.2, 0, 1))));
          gL.setAttribute("opacity", ease(clamp((t - 0.62) * 3.4, 0, 1)));
          gS.setAttribute("opacity", ease(clamp((t - 0.74) * 3.4, 0, 1)));
          gN.setAttribute("opacity", ease(clamp((t - 0.84) * 4, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline accuracies ============ */
  step("Headline numbers: at the strict 10-cent tolerance on MDB-stem-synth, CREPE scores 0.909 versus 0.826 (pYIN) and 0.816 (SWIPE); on RWC-synth at 50 cents it reaches 0.999.",
    "10¢ tolerance on MDB-stem-synth: 0.909 vs 0.826 (pYIN) vs 0.816 (SWIPE); RWC-synth: 0.999",
    function (g) {
      var BASE = 370;
      function bh(v) { return (v - 0.75) * 700; } /* 0.75 -> 0, 1.0 -> 175 */

      TX(g, 60, 128, "MDB-stem-synth · 10¢ tolerance", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 560, 128, "RWC-synth · 50¢ tolerance", { "font-size": 17, "font-weight": 700, fill: C.ink });
      S("line", { x1: 60, y1: BASE, x2: 900, y2: BASE, stroke: C.sub, "stroke-width": 2 }, g);
      S("line", { x1: 490, y1: 110, x2: 490, y2: BASE + 30, stroke: C.line, "stroke-width": 1 }, g);

      var defs = [
        /* [cx, value, color, name, panel] */
        [170, 0.909, C.teal, "CREPE", "L"], [290, 0.826, C.orange, "pYIN", "L"], [410, 0.816, C.blue, "SWIPE", "L"],
        [620, 0.999, C.teal, "CREPE", "R"], [740, 0.990, C.orange, "pYIN", "R"], [860, 0.963, C.blue, "SWIPE", "R"]
      ];
      var bars = [], vals = [], names = [];
      defs.forEach(function (d) {
        var h = bh(d[1]);
        var b = S("rect", { x: d[0] - 32, y: BASE, width: 64, height: 0, fill: d[2], rx: 3, opacity: 0.9 }, g);
        bars.push([b, h, d[0]]);
        vals.push(TX(g, d[0], BASE - h - 10, d[1].toFixed(3), { "font-size": 15, "font-weight": 700, fill: d[2], "text-anchor": "middle", opacity: 0 }));
        names.push(TX(g, d[0], BASE + 22, d[3], { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      });

      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "RPA at 10¢ · MDB" },
        { x: 490, c: C.orange, label: "margin over pYIN" },
        { x: 790, c: C.blue, label: "RPA on RWC-synth" }
      ]);
      var done = false;

      return {
        update: function (t) {
          var e = ease(clamp(t * 2.4, 0, 1));
          for (var i = 0; i < bars.length; i++) {
            var h = bars[i][1] * e;
            bars[i][0].setAttribute("height", h);
            bars[i][0].setAttribute("y", BASE - h);
            vals[i].setAttribute("opacity", e);
            vals[i].setAttribute("y", BASE - bars[i][1] - 10);
            names[i].setAttribute("opacity", e);
          }
          if (!done && t > 0.5) {
            done = true;
            ctr.set(["0.909", "+8.3 pts", "0.999"]);
          }
        }
      };
    });

  /* ---------- mount ---------- */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    root.style.color = C.ink;
    root.style.fontFamily = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    TX(svg, 40, 54, "CREPE: a CNN that hears pitch",
      { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Raw waveform in, a 360-bin pitch curve in cents out — a weighted average turns it into Hz.",
      { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { st: st, g: g, api: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML =
      "<style>" +
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-play{background:#2dd4bf;color:#04231c}" +
      "</style>" +
      "<button class='pwa-nav' data-a='prev' aria-label='Previous step'>◀ Prev</button>" +
      "<button class='pwa-play' data-a='play' aria-label='Pause'>Pause</button>" +
      "<button class='pwa-nav' data-a='next' aria-label='Next step'>Next ▶</button>" +
      "<span data-r='cap' style='flex:1 1 240px;font-size:15px;color:#c6d0da'></span>" +
      "<span data-r='ind' style='font-size:14px;color:#66737f;font-variant-numeric:tabular-nums;white-space:nowrap'></span>";
    root.appendChild(ctl);
    var capTx = ctl.querySelector("[data-r='cap']");
    var indTx = ctl.querySelector("[data-r='ind']");
    var bPlay = ctl.querySelector("[data-a='play']");

    ctl.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (!a) return;
      if (a === "prev") { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; }
      else if (a === "next") { idx = (idx + 1) % scenes.length; t = 0; }
      else { playing = !playing; }
      render();
    });

    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var m = /[?&]step=(\d+)/.exec(location.search);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1; playing = false;
    }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.setAttribute("aria-label", playing ? "Pause" : "Play");
    }

    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();