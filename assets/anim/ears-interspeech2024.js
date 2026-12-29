/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
/* ---- Scene 1: the data gap in existing corpora ---- */
step("Scene 1 - Every public corpus misses one of three things: quality, scale or range. LibriSpeech is 16 kHz read speech, VCTK is neutral and small, DNS mixtures contain room acoustics. EARS wants all of it: anechoic, 48 kHz, multi-style, and large.",
  "Table 1: EARS vs DNS, MSP-Conv, MSP-Podcast, LibriSpeech, LJSpeech, TIMIT, VCTK, WSJ0",
  function (g) {
    var g1 = S("g", {}, g);
    var cols = ["anechoic", "48 kHz", "styles + emotions", "scale"];
    var rows = [
      ["LibriSpeech", 0, 0, 0, 1],
      ["VCTK", 0, 0, 0, 0],
      ["DNS Challenge", 0, 0, 0, 1],
      ["MSP-Podcast", 0, 0, 1, 0],
      ["EARS", 1, 1, 1, 1]
    ];
    var x0 = 210, y0 = 140, i, j;
    TX(g1, 60, y0 - 14, "corpus", { "font-size": 13.5, fill: C.dim });
    for (j = 0; j < cols.length; j++) {
      TX(g1, x0 + j * 170 + 70, y0 - 14, cols[j], { "font-size": 13.5, "text-anchor": "middle", fill: C.dim });
    }
    for (i = 0; i < rows.length; i++) {
      var y = y0 + i * 56;
      var isE = rows[i][0] === "EARS";
      S("rect", { x: 56, y: y - 4, width: 850, height: 48, rx: 8, fill: isE ? "#12271f" : "transparent", stroke: isE ? C.teal : "none", "stroke-width": 2 }, g1);
      TX(g1, 72, y + 26, rows[i][0], { "font-size": 15, fill: isE ? C.teal : C.ink, "font-weight": isE ? 700 : 400 });
      for (j = 0; j < 4; j++) {
        var ok = rows[i][j + 1] === 1;
        TX(g1, x0 + j * 170 + 70, y + 27, ok ? "\u2713" : "\u2717", {
          "font-size": 19, "text-anchor": "middle",
          fill: ok ? C.teal : C.red, "font-weight": 700
        });
      }
    }
    var g2 = S("g", {}, g);
    TX(g2, 480, 448, "the only row with all four checkmarks is the one nobody had: anechoic + fullband + expressive + 100 h", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
    TX(g2, 480, 474, "107 speakers, ages 18-75, one anechoic chamber, 32-bit / 48 kHz", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        g2.setAttribute("opacity", ease(clamp((t - 0.55) / 0.3, 0, 1)));
      }
    };
  });

/* ---- Scene 2: dual-mic recording covers whisper to yell ---- */
step("Scene 2 - The recording trick: a low-noise GRAS 40HH captures quiet speech; for the 5% of files that yell, a low-sensitivity GRAS 48BL prevents clipping. Sine-sweep deconvolution equalizes the two, so 32-bit 48 kHz audio spans the full dynamic range.",
  "dual mic at ~1 m; 7 reading styles, 22 emotions, freeform conversation",
  function (g) {
    var g1 = S("g", {}, g);
    /* chamber */
    S("rect", { x: 60, y: 120, width: 380, height: 250, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2, "stroke-dasharray": "6 5" }, g1);
    TX(g1, 250, 148, "anechoic chamber", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    /* speaker */
    S("circle", { cx: 140, cy: 240, r: 22, fill: "#1b2430", stroke: C.blue, "stroke-width": 2 }, g1);
    TX(g1, 140, 246, "spk", { "font-size": 12, "text-anchor": "middle", fill: C.blue });
    TX(g1, 140, 292, "speaker", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
    /* waves */
    arrow(g1, 172, 240, 268, 226, C.teal);
    arrow(g1, 172, 240, 268, 262, C.teal, "4 4");
    /* two mics */
    S("rect", { x: 272, y: 196, width: 130, height: 44, rx: 8, fill: "#1b2430", stroke: C.teal, "stroke-width": 2 }, g1);
    TX(g1, 337, 214, "GRAS 40HH", { "font-size": 12.5, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
    TX(g1, 337, 231, "low noise - normal use", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub });
    S("rect", { x: 272, y: 262, width: 130, height: 44, rx: 8, fill: "#1b2430", stroke: C.orange, "stroke-width": 2 }, g1);
    TX(g1, 337, 280, "GRAS 48BL", { "font-size": 12.5, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
    TX(g1, 337, 297, "low sensitivity - yells", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub });
    /* dynamic range bar */
    var g2 = S("g", {}, g);
    var bx = 500, bw = 400, by = 180;
    TX(g2, bx, 156, "dynamic range covered (Figure 1)", { "font-size": 13.5, fill: C.sub });
    var grad = S("linearGradient", { id: "earsdr" }, S("defs", {}, g2));
    S("stop", { offset: "0%", "stop-color": C.slate }, grad);
    S("stop", { offset: "50%", "stop-color": C.teal }, grad);
    S("stop", { offset: "100%", "stop-color": C.red }, grad);
    S("rect", { x: bx, y: by, width: bw, height: 22, rx: 6, fill: "url(#earsdr)" }, g2);
    var labs = [["whisper", 0], ["regular", 0.33], ["loud", 0.66], ["yell / scream", 1]];
    for (var i = 0; i < labs.length; i++) {
      var lx = bx + labs[i][1] * bw;
      S("line", { x1: lx, y1: by + 22, x2: lx, y2: by + 32, stroke: C.line, "stroke-width": 1.5 }, g2);
      TX(g2, lx, by + 50, labs[i][0], { "font-size": 11.5, "text-anchor": "middle", fill: C.sub });
    }
    var g3 = S("g", {}, g);
    S("rect", { x: 500, y: 280, width: 400, height: 84, rx: 8, fill: "#1b2430", stroke: C.line }, g3);
    TX(g3, 520, 306, "32-bit / 48 kHz, ~1 m distance", { "font-size": 13.5, fill: C.ink });
    TX(g3, 520, 328, "mic switch on 5% of files (yelling)", { "font-size": 13, fill: C.sub });
    TX(g3, 520, 350, "equalized via sine-sweep deconvolution", { "font-size": 13, fill: C.sub });
    var g4 = S("g", {}, g);
    TX(g4, 480, 440, "no clipping, no reflections: the cleanest possible source - and a clean master for building reverb benchmarks", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        g2.setAttribute("opacity", ease(clamp((t - 0.25) / 0.3, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.5) / 0.3, 0, 1)));
        g4.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
      }
    };
  });/* ---- Scene 3: speaker-disjoint splits ---- */
step("Scene 3 - Splits never share a speaker: p001-p099 train (86.8 h, 32,485 files), p100-p101 validate (1.7 h), p102-p107 test (3.7 h, 886 files). Long recordings are cut every 10 s; test files stay under 29 s.",
  "32,485 train files (86.8 h) / 632 val (1.7 h) / 886 test (3.7 h); min cut 4 s, test cap 29 s",
  function (g) {
    var g1 = S("g", {}, g);
    var splits = [
      { x: 60, w: 480, name: "train", ids: "p001 - p099", h: "86.8 h", n: "32,485 files", col: C.blue },
      { x: 570, w: 150, name: "val", ids: "p100 - p101", h: "1.7 h", n: "632 files", col: C.orange },
      { x: 750, w: 150, name: "test", ids: "p102 - p107", h: "3.7 h", n: "886 files", col: C.teal }
    ];
    var i, j;
    for (i = 0; i < splits.length; i++) {
      var sp = splits[i];
      S("rect", { x: sp.x, y: 140, width: sp.w, height: 170, rx: 10, fill: "#1b2430", stroke: sp.col, "stroke-width": 2 }, g1);
      TX(g1, sp.x + 16, 170, sp.name.toUpperCase(), { "font-size": 15, fill: sp.col, "font-weight": 700 });
      TX(g1, sp.x + 16, 194, sp.ids, { "font-size": 13, fill: C.ink });
      TX(g1, sp.x + 16, 218, sp.h, { "font-size": 13, fill: C.sub });
      TX(g1, sp.x + 16, 240, sp.n, { "font-size": 13, fill: C.sub });
      /* speaker dots */
      var dots = i === 0 ? 99 : (i === 1 ? 2 : 6);
      var per = Math.min(28, dots);
      for (j = 0; j < per; j++) {
        S("circle", {
          cx: sp.x + 20 + j * ((sp.w - 40) / Math.max(1, per - 1 || 1)),
          cy: 284, r: 4, fill: sp.col, opacity: 0.85
        }, g1);
      }
      if (dots > per) TX(g1, sp.x + sp.w - 14, 262, "+" + (dots - per) + " more", { "font-size": 11, "text-anchor": "end", fill: C.dim });
    }
    var g2 = S("g", {}, g);
    /* disjointness marks */
    TX(g2, 300, 344, "speaker-disjoint: a test voice is never heard in training", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
    TX(g2, 300, 370, "cut every 10 s (min 4 s); test files <= 29 s", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    var g3 = S("g", {}, g);
    S("rect", { x: 620, y: 348, width: 280, height: 60, rx: 8, fill: "#12271f", stroke: C.teal, "stroke-width": 2 }, g3);
    TX(g3, 760, 372, "blind test: 743 files (2 h),", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
    TX(g3, 760, 394, "6 unseen speakers, scored online", { "font-size": 13, "text-anchor": "middle", fill: C.teal });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.35, 0, 1)));
        g2.setAttribute("opacity", ease(clamp((t - 0.35) / 0.3, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.65) / 0.3, 0, 1)));
      }
    };
  });

/* ---- Scene 4: the two benchmarks ---- */
step("Scene 4 - Clean EARS speech becomes two benchmarks. EARS-WHAM mixes it with WHAM! noise at LKFS loudness SNRs from -2.5 to 17.5 dB (0 dB = speech and noise equally loud). EARS-Reverb convolves it with 2313 real room impulse responses, RT60 up to 2 s.",
  "LKFS loudness SNR (ITU-R BS.1770); 2313 RIRs from 7 public sets, RT60 <= 2 s",
  function (g) {
    var g1 = S("g", {}, g);
    /* left panel: WHAM */
    S("rect", { x: 60, y: 126, width: 410, height: 230, rx: 10, fill: "#1b2430", stroke: C.line }, g1);
    TX(g1, 265, 154, "EARS-WHAM  (noise)", { "font-size": 15, "text-anchor": "middle", fill: C.blue, "font-weight": 700 });
    S("rect", { x: 84, y: 176, width: 160, height: 36, rx: 6, fill: "#12271f", stroke: C.teal }, g1);
    TX(g1, 164, 199, "clean EARS speech", { "font-size": 12, "text-anchor": "middle", fill: C.teal });
    S("rect", { x: 84, y: 226, width: 160, height: 36, rx: 6, fill: "#2a1b24", stroke: C.red }, g1);
    TX(g1, 164, 249, "WHAM! noise", { "font-size": 12, "text-anchor": "middle", fill: C.red });
    arrow(g1, 250, 244, 300, 244, C.sub);
    S("rect", { x: 304, y: 176, width: 142, height: 86, rx: 6, fill: "#1b2430", stroke: C.orange, "stroke-width": 2 }, g1);
    TX(g1, 375, 206, "mix @ LKFS SNR", { "font-size": 12, "text-anchor": "middle", fill: C.orange });
    TX(g1, 375, 228, "-2.5 .. 17.5 dB", { "font-size": 12.5, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g1, 375, 250, "0 dB = equal loudness", { "font-size": 10, "text-anchor": "middle", fill: C.dim });
    TX(g1, 84, 296, "loudness-based SNR (ITU-R BS.1770),", { "font-size": 11.5, fill: C.sub });
    TX(g1, 84, 314, "not raw energy - ears judge it this way", { "font-size": 11.5, fill: C.sub });
    TX(g1, 84, 338, "886 test files + 743 blind files", { "font-size": 11.5, fill: C.dim });
    /* right panel: reverb */
    var g2 = S("g", {}, g);
    S("rect", { x: 490, y: 126, width: 410, height: 230, rx: 10, fill: "#1b2430", stroke: C.line }, g2);
    TX(g2, 695, 154, "EARS-Reverb  (rooms)", { "font-size": 15, "text-anchor": "middle", fill: C.violet, "font-weight": 700 });
    S("rect", { x: 514, y: 176, width: 160, height: 36, rx: 6, fill: "#12271f", stroke: C.teal }, g2);
    TX(g2, 594, 199, "clean EARS speech", { "font-size": 12, "text-anchor": "middle", fill: C.teal });
    S("rect", { x: 514, y: 226, width: 160, height: 36, rx: 6, fill: "#221b2a", stroke: C.violet }, g2);
    TX(g2, 594, 249, "2313 measured RIRs", { "font-size": 12, "text-anchor": "middle", fill: C.violet });
    arrow(g2, 680, 244, 730, 244, C.sub);
    S("rect", { x: 734, y: 176, width: 142, height: 86, rx: 6, fill: "#1b2430", stroke: C.orange, "stroke-width": 2 }, g2);
    TX(g2, 805, 206, "convolve,", { "font-size": 12, "text-anchor": "middle", fill: C.orange });
    TX(g2, 805, 228, "RT60 <= 2 s", { "font-size": 12.5, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g2, 805, 250, "loudness-matched", { "font-size": 10, "text-anchor": "middle", fill: C.dim });
    TX(g2, 514, 296, "7 public RIR sets (ARNI 1000, dEchorate 648,", { "font-size": 11.5, fill: C.sub });
    TX(g2, 514, 314, "AIR 344, ...); each RIR cut at its peak", { "font-size": 11.5, fill: C.sub });
    TX(g2, 514, 338, "blind: single-mic, no clean targets", { "font-size": 11.5, fill: C.dim });
    var g3 = S("g", {}, g);
    TX(g3, 480, 424, "fixed, reproducible test beds: same clean sources, same noise, same rooms for everyone", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
    TX(g3, 480, 450, "predictive vs generative models now meet on identical data", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.35, 0, 1)));
        g2.setAttribute("opacity", ease(clamp((t - 0.3) / 0.35, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
      }
    };
  });/* ---- Scene 5: four baselines, fixed cost ---- */
step("Scene 5 - Four baselines, all retrained at 48 kHz with published settings. Two predictive (Conv-TasNet, Demucs) versus two conditional diffusion (CDiffuSE, SGMSE+). Costs span 8.7M to 83.6M parameters and 28 to 47,984 GMACs per 4 s on one RTX A6000.",
  "Table 3: 8.7M to 83.6M parameters; 28 to 47,984 GMACs per 4 s, RTX A6000",
  function (g) {
    var g1 = S("g", {}, g);
    var rows = [
      ["Conv-TasNet (predictive)", 8.7, "28 GMACs", C.blue],
      ["CDiffuSE (diffusion)", 18.1, "18,382 GMACs", C.violet],
      ["SGMSE+ (diffusion)", 64.8, "47,984 GMACs", C.violet],
      ["Demucs v4 (predictive)", 83.6, "60 GMACs", C.blue]
    ];
    var y0 = 150, i;
    TX(g1, 60, 128, "parameters (millions)", { "font-size": 13.5, fill: C.sub });
    for (i = 0; i < rows.length; i++) {
      var y = y0 + i * 52;
      var bw = rows[i][1] * 6.0;
      TX(g1, 60, y + 19, rows[i][0], { "font-size": 13.5, fill: C.ink });
      S("rect", { x: 300, y: y, width: bw, height: 28, rx: 4, fill: rows[i][3], opacity: 0.9 }, g1);
      TX(g1, 300 + bw + 12, y + 19, rows[i][1].toFixed(1) + "M  /  " + rows[i][2], { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    }
    S("line", { x1: 300, y1: 140, x2: 300, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g1);
    var g2 = S("g", {}, g);
    S("rect", { x: 60, y: 382, width: 840, height: 52, rx: 8, fill: "#1b2430", stroke: C.line }, g2);
    TX(g2, 480, 404, "fixed STFT / kernel settings, published configs; diffusion pays 100x-1000x the compute of time-domain prediction", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g2, 480, 424, "RTX A6000; ptflops; 4 s input; average over 20 utterances", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.4, 0, 1)));
        g2.setAttribute("opacity", ease(clamp((t - 0.55) / 0.35, 0, 1)));
      }
    };
  });

/* ---- Scene 6: headline - diffusion wins ---- */
step("Scene 6 - Headline on EARS-WHAM (886 test files): SGMSE+ reaches POLQA 3.40 vs 2.97 Demucs, 2.73 Conv-TasNet and 1.71 noisy, with WER 16% vs 33% noisy - and 20 human listeners prefer it too. EARS-Reverb: POLQA 1.75 -> 3.61, WER 25% -> 9%.",
  "Tables 4-7: blind set agrees (SGMSE+ 3.35); Figure 2 listening test ranks SGMSE+ first",
  function (g) {
    var g1 = S("g", {}, g);
    var cnt = makeCounters(g1, [
      { x: 170, label: "POLQA, EARS-WHAM (SGMSE+)", c: C.teal },
      { x: 480, label: "WER % (SGMSE+ vs noisy 33)", c: C.teal },
      { x: 790, label: "listening test (20 listeners)", c: C.ink }
    ]);
    var g2 = S("g", {}, g);
    var rows = [
      ["Noisy", 1.71, C.slate],
      ["CDiffuSE", 1.81, C.slate],
      ["Conv-TasNet", 2.73, C.blue],
      ["Demucs", 2.97, C.blue],
      ["SGMSE+ (diffusion)", 3.40, C.teal]
    ];
    TX(g2, 60, 138, "POLQA on EARS-WHAM (higher = better)", { "font-size": 14, fill: C.sub });
    var y0 = 156, i;
    for (i = 0; i < rows.length; i++) {
      var y = y0 + i * 44;
      var bw = (rows[i][1] - 1) * 130;
      TX(g2, 60, y + 18, rows[i][0], { "font-size": 13, fill: i === 4 ? C.teal : C.sub, "font-weight": i === 4 ? 700 : 400 });
      S("rect", { x: 280, y: y, width: bw, height: 26, rx: 4, fill: rows[i][2], opacity: 0.9 }, g2);
      TX(g2, 280 + bw + 12, y + 18, rows[i][1].toFixed(2), { "font-size": 13.5, fill: i === 4 ? C.teal : C.ink, "font-weight": i === 4 ? 700 : 400 });
    }
    var g3 = S("g", {}, g);
    TX(g3, 700, 176, "EARS-Reverb (SGMSE+)", { "font-size": 13.5, fill: C.violet, "font-weight": 700 });
    TX(g3, 700, 200, "POLQA  1.75 -> 3.61", { "font-size": 13, fill: C.ink });
    TX(g3, 700, 222, "SI-SDR  -16.2 -> 5.8 dB", { "font-size": 13, fill: C.ink });
    TX(g3, 700, 244, "WER  25% -> 9%", { "font-size": 13, fill: C.ink });
    TX(g3, 700, 276, "blind set: same ranking,", { "font-size": 12, fill: C.dim });
    TX(g3, 700, 294, "SGMSE+ POLQA 3.35", { "font-size": 12, fill: C.dim });
    var g4 = S("g", {}, g);
    TX(g4, 480, 400, "generative diffusion beats predictive filtering on ears, metrics and ASR - EARS is the yardstick to verify it", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp((t - 0.5) / 0.25, 0, 1)));
        cnt.set([
          (3.4 * ease(clamp((t - 0.55) / 0.3, 0, 1))).toFixed(2),
          Math.round(16 * ease(clamp((t - 0.55) / 0.3, 0, 1))) + "%",
          ease(clamp((t - 0.55) / 0.3, 0, 1)) > 0.9 ? "1st" : "\u2013"
        ]);
        g2.setAttribute("opacity", ease(clamp(t / 0.35, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.3) / 0.3, 0, 1)));
        g4.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
      }
    };
  });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "EARS: An Anechoic Fullband Speech Dataset", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Richter et al. (Interspeech 2024): 100 h anechoic 48 kHz speech, 107 speakers, 2 benchmarks", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
