/* Frechet Audio Distance: A Metric for Evaluating Music Enhancement Algorithms
 * (Kilgour, Zuluaga, Roblek & Sharifi - Interspeech 2019). Signal metrics
 * (SDR, cosine, magnitude L2) disagree with listeners on enhanced music;
 * FAD compares VGGish-embedding Gaussians of the eval set vs clean studio
 * music and correlates 0.52 with human ratings, beating SDR's 0.39. All
 * numbers from the paper: Sections 3-5, Figures 1-3, 7, Appendices A-B.
 * Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/fad-interspeech2019.js"></script>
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

  /* ============ scene 1 — signal metrics lie ============ */
  step("Music enhancement had no honest score. SDR needs a studio reference and rewards signal closeness, not ears: low-pass filtering keeps SDR high while sounding clearly muffled. Cosine distance is worse: every speed or pitch distortion sits at exactly 1, so it cannot even rank them. The authors' own models kept disagreeing with their own ears.",
    "Signal metrics measure closeness to a reference, not quality.",
    function (g) {
      var els = [];
      els.push(S("rect", { x: 60, y: 118, width: 390, height: 210, rx: 8, fill: "#141b23", stroke: C.red, opacity: 0 }, g));
      els.push(TX(g, 80, 148, "SDR: close to reference, not close to good", { "font-size": 14, "font-weight": 700, fill: C.red }));
      els.push(TX(g, 80, 184, "- needs the studio original (full-reference)", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 80, 210, "- low-pass filter: SDR stays high,", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 96, 232, "humans hear muffled audio", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 80, 258, "- penalises clean audio that differs", { "font-size": 13.5, fill: C.red }));
      els.push(S("rect", { x: 510, y: 118, width: 390, height: 210, rx: 8, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 530, 148, "cosine: blind to timing distortions", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 530, 184, "- speed up/down, pitch shifts,", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 530, 206, "Griffin-Lim: distance = 1, always", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 530, 232, "- no ranking possible between", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 530, 254, "severities of these distortions", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 60, 356, "Ten distortion families, graded intensities -", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 60, 380, "the metrics disagreed with human listeners.", { "font-size": 14, fill: C.sub }));
      els.push.apply(els, ARW(g, 456, 224, 506, 224, C.orange, false));
      var ctr = makeCounters(g, [
        { x: 255, c: C.red, label: "high SDR, bad-sounding filter" },
        { x: 705, c: C.orange, label: "cosine distance for speed shifts" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["high", "1"]);
        }
      };
    });

  /* ============ scene 2 — the FAD pipeline ============ */
  step("The fix borrows FID's recipe: never compare clips, compare distributions. Embed the enhanced eval set and a large pool of clean studio music with VGGish, fit a Gaussian (mean + covariance) to each, and take the Frechet distance between them. No paired reference is needed - only the model's output plus a pool of clean music.",
    "Reference-free: distributions instead of clip-by-clip comparison.",
    function (g) {
      var els = [], i;
      var boxes = [
        ["noisy eval set", 60, 120, C.sub],
        ["model under test", 60, 196, C.blue],
        ["enhanced eval set", 60, 272, C.sub],
        ["clean music: 540 h", 60, 348, C.teal]
      ];
      for (i = 0; i < boxes.length; i++) {
        els.push(S("rect", { x: boxes[i][1], y: boxes[i][2], width: 190, height: 54, rx: 8, fill: "#141b23", stroke: boxes[i][3], opacity: 0 }, g));
        els.push(TX(g, boxes[i][1] + 95, boxes[i][2] + 32, boxes[i][0], { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
      }
      els.push.apply(els, ARW(g, 155, 174, 155, 192, C.sub, false));
      els.push.apply(els, ARW(g, 155, 250, 155, 268, C.sub, false));
      els.push(S("rect", { x: 330, y: 250, width: 130, height: 58, rx: 29, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 395, 275, "VGGish", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
      els.push(TX(g, 395, 294, "3000-class CNN", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 254, 296, 326, 285, C.sub, false));
      els.push.apply(els, ARW(g, 254, 372, 326, 296, C.teal, false));
      els.push(S("rect", { x: 540, y: 186, width: 190, height: 54, rx: 8, fill: "#141b23", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 635, 208, "Gaussian Ne", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
      els.push(TX(g, 635, 228, "mean me, cov Se (128-D)", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim }));
      els.push(S("rect", { x: 540, y: 328, width: 190, height: 54, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 635, 350, "Gaussian Nb", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
      els.push(TX(g, 635, 370, "mean mb, cov Sb (128-D)", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 464, 270, 536, 226, C.blue, false));
      els.push.apply(els, ARW(g, 464, 288, 536, 342, C.teal, false));
      els.push(S("rect", { x: 780, y: 252, width: 140, height: 64, rx: 10, fill: "#12241f", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 850, 278, "FAD", { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.teal }));
      els.push(TX(g, 850, 298, "Frechet dist.", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub }));
      els.push.apply(els, ARW(g, 734, 226, 786, 268, C.teal, false));
      els.push.apply(els, ARW(g, 734, 342, 786, 300, C.teal, false));
      var ctr = makeCounters(g, [
        { x: 255, c: C.teal, label: "hours of clean background music" },
        { x: 705, c: C.blue, label: "embedding dimensions per window" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.012, 0, 1));
          ctr.set(["540", "128"]);
        }
      };
    });
  /* ============ scene 3 — what VGGish sees ============ */
  step("VGGish wants 1-second windows: 96 frames of 64 log-mel features. Songs are longer, so windows slide every 0.5 s - a 50% overlap the appendix picks as the sweet spot: scores barely change below it. The 128-D pre-classifier activation becomes the fingerprint of that second of sound.",
    "One second of audio in, one 128-D fingerprint out.",
    function (g) {
      var els = [], i, j;
      /* spectrogram grid: 96 columns compressed to 48 drawn bars, 12 rows */
      els.push(TX(g, 60, 122, "1 s of audio  ->  96 x 64 log-mel frames", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      for (j = 0; j < 12; j++) {
        for (i = 0; i < 48; i++) {
          var v = (Math.sin(i * 0.55 + j * 1.3) + 1) / 2;
          els.push(S("rect", { x: 60 + i * 8, y: 136 + j * 10, width: 6.5, height: 8, fill: C.blue, opacity: 0.15 + 0.6 * v }, g));
        }
      }
      els.push(TX(g, 60, 282, "window slides every t = 0.5 s (50% overlap)", { "font-size": 13, fill: C.sub }));
      els.push.apply(els, ARW(g, 470, 210, 540, 210, C.orange, false));
      els.push(S("rect", { x: 545, y: 178, width: 120, height: 64, rx: 10, fill: "#141b23", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 605, 205, "VGGish", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
      els.push(TX(g, 605, 226, "YouTube-trained", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 670, 210, 740, 210, C.teal, false));
      for (i = 0; i < 16; i++) {
        els.push(S("circle", { cx: 748 + i * 11, cy: 210, r: 3.4, fill: C.teal, opacity: 0 }, g));
      }
      els.push(TX(g, 748, 244, "128-D embedding", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 60, 330, "Embeddings stack into two Gaussians:", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 60, 354, "FAD = ||me - mb||^2 + tr(Se + Sb - 2 sqrt(Se Sb))", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 60, 380, "mean gap + covariance gap = one number", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.blue, label: "log-mel frames per 1 s window" },
        { x: 705, c: C.teal, label: "seconds per embedding window step" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
          ctr.set(["96x64", "0.5"]);
        }
      };
    });

  /* ============ scene 4 — FAD tracks distortion intensity ============ */
  step("Does the score behave? Yes. FAD on MagnaTagATune rises with distortion intensity: Griffin-Lim phase repair improves from 2.4 at 5 iterations down to ~0.31 at 500; coarse mel encoding degrades from 2.4 (64 bins) to 4.3 (32 bins). Undistorted clean audio itself scores 0.2 - the floor every model must beat.",
    "Monotonic in intensity, with a clean-audio floor at 0.2.",
    function (g) {
      var els = [], i;
      var rows = [
        ["clean audio (floor)", 0.2, C.teal],
        ["Griffin-Lim, 500 iters", 0.31, C.blue],
        ["Griffin-Lim, 5 iters", 2.4, C.orange],
        ["mel wide, 64 bins", 2.4, C.orange],
        ["mel wide, 32 bins", 4.3, C.red]
      ];
      for (i = 0; i < rows.length; i++) {
        var y = 158 + i * 48;
        els.push(TX(g, 60, y + 20, rows[i][0], { "font-size": 13, fill: C.sub }));
        els.push(S("rect", { x: 280, y: y, width: rows[i][1] * 130, height: 26, rx: 4, fill: rows[i][2], opacity: 0 }, g));
        els.push(TX(g, 290 + rows[i][1] * 130, y + 19, String(rows[i][1]), { "font-size": 13.5, "font-weight": 700, fill: rows[i][2] }));
      }
      els.push(S("line", { x1: 280, y1: 148, x2: 280, y2: 400, stroke: C.line }, g));
      var ctr = makeCounters(g, [
        { x: 255, c: C.teal, label: "FAD of undistorted clean audio" },
        { x: 705, c: C.red, label: "worst mel-encoding configuration" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.014, 0, 1));
          ctr.set(["0.2", "4.3"]);
        }
      };
    });
  /* ============ scene 5 — the human ground truth ============ */
  step("To decide who is right, the authors asked listeners. Twenty trained raters compared two 5-second distortions of the same clip - 'which sounds most like a studio recording?' - across 300 clips and 21 configurations: 69,300 pairwise comparisons in total. A Plackett-Luce model turns the win counts into a worth value for every configuration.",
    "69,300 pairwise judgments become one ranking.",
    function (g) {
      var els = [];
      var cards = [
        ["20 raters", "trained, < 40 s per pair", C.blue],
        ["300 clips x 5 s", "25 minutes of MagnaTagATune", C.blue],
        ["69,300 comparisons", "10 distortions, 21 configs", C.orange],
        ["Plackett-Luce", "pairwise wins -> worth values", C.teal]
      ];
      for (var i = 0; i < 4; i++) {
        var x = 60 + (i % 2) * 430, y = 130 + Math.floor(i / 2) * 120;
        els.push(S("rect", { x: x, y: y, width: 400, height: 96, rx: 8, fill: "#141b23", stroke: cards[i][2], opacity: 0 }, g));
        els.push(TX(g, x + 20, y + 38, cards[i][0], { "font-size": 17, "font-weight": 800, fill: cards[i][2] }));
        els.push(TX(g, x + 20, y + 66, cards[i][1], { "font-size": 13.5, fill: C.sub }));
      }
      els.push(TX(g, 60, 386, "clean original included as a pseudo-distortion; ties allowed", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.orange, label: "pairwise human comparisons" },
        { x: 705, c: C.blue, label: "evaluation clips of 5 s each" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.014, 0, 1));
          ctr.set(["69,300", "300"]);
        }
      };
    });

  /* ============ scene 6 — headline: FAD wins the correlation ============ */
  step("Against human worth values, FAD correlates 0.52 - the best of the four. SDR manages 0.39, and the pointwise metrics go negative: -0.15 for cosine distance, -0.01 for magnitude L2. The reference-free embedding distance is the first automatic score that tracks what listeners actually hear.",
    "0.52 vs 0.39: FAD hears what humans hear.",
    function (g) {
      var els = [], i;
      var rows = [
        ["FAD", 0.52, C.teal],
        ["SDR", 0.39, C.orange],
        ["cosine distance", -0.15, C.red],
        ["magnitude L2", -0.01, C.red]
      ];
      var x0 = 440, sc = 700;
      els.push(S("line", { x1: x0, y1: 140, x2: x0, y2: 390, stroke: C.line, "stroke-width": 1.5 }, g));
      els.push(TX(g, x0, 132, "0", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      for (i = 0; i < rows.length; i++) {
        var y = 160 + i * 54;
        var w = Math.abs(rows[i][1]) * sc;
        var bx = rows[i][1] >= 0 ? x0 : x0 - w;
        els.push(TX(g, 60, y + 22, rows[i][0], { "font-size": 14.5, "font-weight": 700, fill: C.ink }));
        els.push(S("rect", { x: bx, y: y, width: Math.max(w, 2), height: 28, rx: 4, fill: rows[i][2], opacity: 0 }, g));
        els.push(TX(g, rows[i][1] >= 0 ? bx + w + 12 : bx - 12, y + 20,
          (rows[i][1] >= 0 ? "+" : "") + rows[i][1].toFixed(2),
          { "font-size": 15, "font-weight": 800, fill: rows[i][2], "text-anchor": rows[i][1] >= 0 ? "start" : "end" }));
      }
      els.push(TX(g, 60, 402, "correlation with Plackett-Luce human worth values", { "font-size": 13, fill: C.dim }));
      var ctr = makeCounters(g, [
        { x: 255, c: C.teal, label: "FAD correlation with humans" },
        { x: 705, c: C.orange, label: "best signal baseline (SDR)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk;
          for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * 0.014, 0, 1));
          ctr.set(["0.52", "0.39"]);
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
    TX(svg, 40, 54, "Scoring Audio Without a Reference", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Kilgour et al. (Interspeech 2019): Frechet Audio Distance - the standard metric for generated audio", { "font-size": 16, fill: C.sub });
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