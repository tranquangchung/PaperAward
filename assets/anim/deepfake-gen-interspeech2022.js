/* Does Audio Deepfake Detection Generalize?
 * (Mueller, Czempin, Dieckmann, Froghyar, Boettinger - Interspeech 2022).
 * Twelve architectures re-implemented under one uniform protocol, evaluated on
 * ASVspoof 2019 LA and the new In-The-Wild set (37.9 h, 58 public figures):
 * best ASVspoof EER 1.229% collapses to 37.154% in the wild, average EER
 * 9.85% -> 60.10%; cqtspec beats melspec by 37% EER on average.
 * Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/deepfake-gen-interspeech2022.js"></script>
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < defs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  function DOT(parent, x, y, r, color, ring) {
    var c = S("circle", { cx: x, cy: y, r: r, fill: color }, parent);
    if (ring) S("circle", { cx: x, cy: y, r: r + 4, fill: "none", stroke: color, "stroke-width": 1.5 }, parent);
    return c;
  }

  /* deterministic PRNG so every render shows the same values */
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — two evaluation worlds ============ */
  step("One model, two evaluation worlds. On ASVspoof 2019 LA (studio VCTK, 19 known attacks) the best system reaches 1.229% EER. On the new In-The-Wild set - 37.9 h of internet audio from 58 public figures - the same system lands at 37.154% EER.",
    "ASVspoof 1.23% EER vs In-The-Wild 37.15% EER - same model, same code.",
    function (g) {
      var els = [], k;
      /* left card: ASVspoof */
      els.push(S("rect", { x: 80, y: 130, width: 340, height: 250, rx: 10, fill: "#12201b", stroke: C.teal }, g));
      els.push(TX(g, 110, 172, "ASVspoof 2019 LA", { "font-size": 19, "font-weight": 700, fill: C.teal }));
      var lrows = ["studio VCTK readings", "19 known attack generators", "train + dev -> unseen eval", "best EER: 1.229%", "best t-DCF: 0.036"];
      for (k = 0; k < 5; k++) els.push(TX(g, 110, 212 + k * 30, lrows[k], { "font-size": 14, fill: k > 2 ? C.ink : C.sub }));
      /* right card: In-The-Wild */
      els.push(S("rect", { x: 540, y: 130, width: 340, height: 250, rx: 10, fill: "#241318", stroke: C.red }, g));
      els.push(TX(g, 570, 172, "In-The-Wild (this paper)", { "font-size": 19, "font-weight": 700, fill: C.red }));
      var rrows = ["37.9 h of internet audio", "58 politicians / celebrities", "17.2 h deepfakes + 20.7 h real", "same model EER: 37.154%", "~30x worse than best EER"];
      for (k = 0; k < 5; k++) els.push(TX(g, 570, 212 + k * 30, rrows[k], { "font-size": 14, fill: k > 2 ? C.ink : C.sub }));
      /* middle arrow + pulse */
      els.push(TX(g, 480, 226, "domain", { "font-size": 13, fill: C.orange, "text-anchor": "middle", "font-weight": 700 }));
      els.push(TX(g, 480, 244, "shift", { "font-size": 13, fill: C.orange, "text-anchor": "middle", "font-weight": 700 }));
      els.push.apply(els, ARW(g, 432, 262, 528, 262, C.orange));
      els.push(TX(g, 480, 418, "The gap appears the moment audio comes from the real world:", { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 480, 444, "channels, prosody and generators all differ from studio speech.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }));
      var pulse = DOT(g, 440, 262, 5, C.orange, false);
      return {
        update: function (t) {
          var e = ease(t);
          pulse.setAttribute("cx", (440 + (522 - 440) * e).toFixed(1));
        }
      };
    });

  /* ============ scene 2 — one uniform protocol ============ */
  step("Twelve published architectures are re-implemented in one codebase: feature models on 513-dim cqtspec, logspec or melspec, and raw-waveform models on waveforms directly. Every cell shares one loss, one optimizer, one early-stopping rule, three seeds - untuned, validated within 2-4% EER of published numbers.",
    "12 architectures x 4 frontends x 2 input lengths, one shared training pipeline.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 126, "12 ARCHITECTURES, RE-IMPLEMENTED UNIFORMLY", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      var col1 = ["LSTM", "LCNN", "LCNN-Attention", "LCNN-LSTM", "MesoNet", "MesoInception"];
      var col2 = ["ResNet18", "Transformer", "CRNNSpoof", "RawNet2", "RawPC", "RawGAT-ST"];
      for (k = 0; k < 6; k++) {
        els.push(TX(g, 100, 160 + k * 26, "- " + col1[k], { "font-size": 14, fill: C.sub }));
        els.push(TX(g, 300, 160 + k * 26, "- " + col2[k], { "font-size": 14, fill: col2[k].indexOf("Raw") === 0 ? C.teal : C.sub }));
      }
      els.push(TX(g, 100, 330, "Feature frontends: 513-dim cqtspec / logspec / melspec", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 100, 354, "Raw models (teal): waveforms in, no spectrogram", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 100, 378, "One protocol: CE loss, Adam lr 1e-4, 100 epochs,", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 100, 400, "early stopping patience 5, 3 trials, no tuning", { "font-size": 14, fill: C.ink }));
      /* right pipeline */
      els.push(TX(g, 560, 126, "EVERY CONFIGURATION USES ONE PIPELINE", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(S("rect", { x: 560, y: 160, width: 110, height: 52, rx: 6, fill: "#1a222c", stroke: C.line }, g));
      els.push(S("rect", { x: 720, y: 160, width: 150, height: 52, rx: 6, fill: "#1a222c", stroke: C.line }, g));
      els.push(S("rect", { x: 560, y: 260, width: 150, height: 52, rx: 6, fill: "#1a222c", stroke: C.line }, g));
      els.push(S("rect", { x: 760, y: 260, width: 130, height: 52, rx: 6, fill: "#12312a", stroke: C.teal }, g));
      els.push.apply(els, ARW(g, 678, 186, 712, 186, C.sub));
      els.push.apply(els, ARW(g, 795, 220, 640, 252, C.sub));
      els.push.apply(els, ARW(g, 718, 286, 752, 286, C.sub));
      els.push(TX(g, 615, 190, "audio clip", { "font-size": 13, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 795, 182, "frontend", { "font-size": 13, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 795, 200, "cqtspec/logspec/mel", { "font-size": 10, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 635, 290, "architecture", { "font-size": 13, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 825, 282, "spoof", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 }));
      els.push(TX(g, 825, 300, "vs bona-fide", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }));
      els.push(TX(g, 560, 350, "Input lengths: Full clip, or a fair 4-s window", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 560, 374, "(random crop or repetition - both regimes alike)", { "font-size": 13, fill: C.dim }));
      var pulse = DOT(g, 620, 186, 5, C.orange, false);
      return {
        update: function (t) {
          var e = ease(t), p = e * 3, x, y;
          if (p < 1) { x = 615 + (795 - 615) * p; y = 186; }
          else if (p < 2) { x = 795 + (635 - 795) * (p - 1); y = 186 + (286 - 186) * (p - 1); }
          else { x = 635 + (735 - 635) * (p - 2); y = 286; }
          pulse.setAttribute("cx", x.toFixed(1));
          pulse.setAttribute("cy", y.toFixed(1));
        }
      };
    });

  /* ============ scene 3 — the frontend matters (Table 1, LCNN) ============ */
  step("The frontend matters as much as the architecture. With identical LCNN on full clips (ASVspoof EER): 6.35% on constant-Q spectrograms, 7.54% on log-mel-scale, 15.09% on melspec. Across models, cqtspec or logspec instead of melspec improves EER by 37% on average (paper's wording).",
    "Same model, three frontends: 6.35 / 7.54 / 15.09 EER - spectral choice is a first-class decision.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 126, "LCNN, FULL-CLIP ASVSPOOF EER (%) - SAME MODEL, THREE FRONTENDS", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 80, 152, "Everything else identical: architecture, data, training loop. Lower is better.", { "font-size": 14, fill: C.sub }));
      els.push(S("line", { x1: 120, y1: 380, x2: 880, y2: 380, stroke: C.line }, g));
      var vals = [6.35, 7.54, 15.09];
      var cols = [C.teal, C.blue, C.red];
      var names = ["cqtspec", "logspec", "melspec"];
      var notes = ["constant-Q: fine high-freq detail", "log-scale, coarser high end", "mel-scale: worst generalization"];
      var scale = 12.5, bars = [], vls = [];
      for (k = 0; k < 3; k++) {
        var x = 200 + k * 230;
        bars.push(S("rect", { x: x, y: 380, width: 110, height: 0, fill: cols[k] }, g));
        vls.push(TX(g, x + 55, 370, "0.0", { "font-size": 24, "font-weight": 800, fill: cols[k], "text-anchor": "middle" }));
        els.push(TX(g, x + 55, 406, names[k], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
        els.push(TX(g, x + 55, 426, notes[k], { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      }
      els.push(TX(g, 80, 456, "cqt/log instead of mel: 37% average EER improvement (paper).", { "font-size": 14, fill: C.ink }));
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < 3; k++) {
            var h = vals[k] * scale * e;
            bars[k].setAttribute("height", h.toFixed(1));
            bars[k].setAttribute("y", (380 - h).toFixed(1));
            vls[k].textContent = (vals[k] * e).toFixed(2);
            vls[k].setAttribute("y", (380 - h - 12).toFixed(1));
          }
        }
      };
    });

  /* ============ scene 4 — input length (Table 2) ============ */
  step("The protocol has to fix the input length. Re-running the grid with a 4-second window instead of full clips (Table 2): average ASVspoof EER nearly doubles, 9.85% to 18.89% (t-DCF 0.22 to 0.39), and In-The-Wild EER rises 60.10% to 67.25%.",
    "Full clips vs 4-s windows: average EER 9.85 -> 18.89 (ASVspoof), 60.10 -> 67.25 (In-The-Wild).",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 126, "AVERAGE EER (%) ACROSS MODELS - FULL CLIP vs 4-s WINDOW", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      /* panel 1: ASVspoof */
      els.push(TX(g, 285, 160, "ASVspoof EER", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 285, 182, "t-DCF: 0.22 -> 0.39", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      /* panel 2: ITW */
      els.push(TX(g, 685, 160, "In-The-Wild EER", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 685, 182, "both regimes use repetition or crop", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push(S("line", { x1: 120, y1: 360, x2: 880, y2: 360, stroke: C.line }, g));
      var xs = [180, 300, 580, 700];
      var vals = [9.85, 18.89, 60.10, 67.25];
      var cols = [C.teal, C.red, C.teal, C.red];
      var scales = [7.2, 7.2, 2.0, 2.0];
      var bars = [], vls = [];
      for (k = 0; k < 4; k++) {
        bars.push(S("rect", { x: xs[k], y: 360, width: 90, height: 0, fill: cols[k] }, g));
        vls.push(TX(g, xs[k] + 45, 350, "0.0", { "font-size": 20, "font-weight": 800, fill: cols[k], "text-anchor": "middle" }));
        els.push(TX(g, xs[k] + 45, 386, k % 2 === 0 ? "Full" : "4 s", { "font-size": 13, "font-weight": 700, fill: C.sub, "text-anchor": "middle" }));
      }
      els.push(TX(g, 80, 424, "Short windows lose long-range cue context; models must be scored at a FIXED input length,", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 80, 446, "or numbers across papers are not comparable. Repetition was applied to eval audio too.", { "font-size": 14, fill: C.sub }));
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < 4; k++) {
            var h = vals[k] * scales[k] * e;
            bars[k].setAttribute("height", h.toFixed(1));
            bars[k].setAttribute("y", (360 - h).toFixed(1));
            vls[k].textContent = (vals[k] * e).toFixed(2);
            vls[k].setAttribute("y", (360 - h - 10).toFixed(1));
          }
        }
      };
    });

  /* ============ scene 5 — headline: the generalization gap ============ */
  step("Headline result (Table 1, cqtspec Full): on ASVspoof these models look excellent - 1.2% to 7.5% EER. In-The-Wild they fall apart - 37% to 66% EER, up to 1000% degradation. And training on ALL ASVspoof splits does not help: RawNet2 (4 s) stays at 33.1% EER, so more ASVspoof data does not close the gap.",
    "Best ASVspoof EER 1.229% becomes 37.154% in the wild - benchmark EER overstates real-world detection.",
    function (g) {
      var els = [], k;
      /* legend */
      els.push(S("rect", { x: 250, y: 122, width: 14, height: 14, fill: C.teal }, g));
      els.push(TX(g, 272, 134, "ASVspoof EER", { "font-size": 13, fill: C.sub }));
      els.push(S("rect", { x: 420, y: 122, width: 14, height: 14, fill: C.red }, g));
      els.push(TX(g, 442, 134, "In-The-Wild EER", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 80, 168, "Same re-implemented models, cqtspec, full clips (Table 1). Lower is better.", { "font-size": 14, fill: C.dim }));
      els.push(S("line", { x1: 100, y1: 400, x2: 900, y2: 400, stroke: C.line }, g));
      var names = ["RawGAT-ST", "LCNN", "LSTM", "Transformer"];
      var av = [1.229, 6.354, 7.162, 7.498];
      var itw = [37.154, 65.559, 53.711, 43.775];
      var scale = 3.0, tBars = [], iBars = [], tLs = [], iLs = [];
      for (k = 0; k < 4; k++) {
        var cx = 195 + k * 210;
        tBars.push(S("rect", { x: cx - 58, y: 400, width: 54, height: 0, fill: C.teal }, g));
        iBars.push(S("rect", { x: cx + 4, y: 400, width: 54, height: 0, fill: C.red }, g));
        tLs.push(TX(g, cx - 31, 390, "0.0", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
        iLs.push(TX(g, cx + 31, 390, "0.0", { "font-size": 13, "font-weight": 700, fill: C.red, "text-anchor": "middle" }));
        els.push(TX(g, cx, 424, names[k], { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      }
      els.push(TX(g, 80, 456, "Average EER 9.85% -> 60.10%; degradation of up to 1000% (paper).", { "font-size": 14, fill: C.ink }));
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < 4; k++) {
            var h1 = av[k] * scale * e, h2 = itw[k] * scale * e;
            tBars[k].setAttribute("height", h1.toFixed(1));
            tBars[k].setAttribute("y", (400 - h1).toFixed(1));
            iBars[k].setAttribute("height", h2.toFixed(1));
            iBars[k].setAttribute("y", (400 - h2).toFixed(1));
            tLs[k].textContent = (av[k] * e).toFixed(2);
            tLs[k].setAttribute("y", (400 - h1 - 8).toFixed(1));
            iLs[k].textContent = (itw[k] * e).toFixed(1);
            iLs[k].setAttribute("y", (400 - h2 - 8).toFixed(1));
          }
        }
      };
    });

  /* ============ engine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" });
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Does audio deepfake detection generalize?", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Mueller et al. (Interspeech 2022): one uniform protocol, 12 architectures, and 37.9 h of in-the-wild audio.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      var api = st.build(g);
      return { st: st, g: g, api: api };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var bPrev = document.createElement("button"); bPrev.textContent = "Prev"; bPrev.style.cssText = btnCss;
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause"; bPlay.style.cssText = btnCss;
    var bNext = document.createElement("button"); bNext.textContent = "Next"; bNext.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;line-height:1.4;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);

    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = { idx: 0, t: 1, playing: false, last: 0, raf: 0 };

    function show(i) {
      for (var k = 0; k < scenes.length; k++) scenes[k].g.style.display = k === i ? "" : "none";
      scenes[i].api.update(1);
      footerTx.textContent = scenes[i].st.footer;
      capTx.textContent = scenes[i].st.caption;
      indTx.textContent = "step " + (i + 1) + " / " + scenes.length;
    }
    function goto(i) {
      state.idx = clamp(i, 0, scenes.length - 1);
      state.t = 1; state.playing = false; bPlay.textContent = "Play";
      if (state.raf) { cancelAnimationFrame(state.raf); state.raf = 0; }
      show(state.idx);
    }
    function tick(ts) {
      state.raf = requestAnimationFrame(tick);
      if (!state.last) state.last = ts;
      var dt = Math.min(64, ts - state.last); state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) {
          if (state.idx < scenes.length - 1) { state.idx++; state.t = 0; show(state.idx); }
          else { state.playing = false; bPlay.textContent = "Replay"; state.t = 1; }
        }
        scenes[state.idx].api.update(clamp(state.t, 0, 1));
      }
    }
    function play() {
      state.playing = true; bPlay.textContent = "Pause";
      if (!state.raf) { state.last = 0; state.raf = requestAnimationFrame(tick); }
    }
    bPrev.addEventListener("click", function () { goto(state.idx - 1); });
    bNext.addEventListener("click", function () { goto(state.idx + 1); });
    bPlay.addEventListener("click", function () {
      if (state.playing) { state.playing = false; bPlay.textContent = "Play"; }
      else { if (state.t >= 1) state.t = 0; if (state.idx === scenes.length - 1 && state.t >= 1) state.idx = 0; play(); show(state.idx); }
    });

    if (qStep >= 1 && qStep <= scenes.length) { state.idx = qStep - 1; state.t = 1; }
    show(state.idx);
    var prm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prm && !(qStep >= 1)) { state.t = 0; play(); scenes[state.idx].api.update(0); }

    el._pwaDestroy = function () {
      if (state.raf) cancelAnimationFrame(state.raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();