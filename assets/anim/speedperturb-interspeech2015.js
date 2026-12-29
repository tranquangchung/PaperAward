/* Audio augmentation for speech recognition (Interspeech 2015) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/speedperturb-interspeech2015.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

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
  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, str, color, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
  }
  function wave(g, x, y, w, h, color, seed, sw) {
    var pts = [], i, n = 90;
    for (i = 0; i <= n; i++) {
      var u = i / n;
      var v = Math.sin(u * 19 + seed) * 0.55 + Math.sin(u * 47 + seed * 2) * 0.3 + Math.sin(u * 7 + seed) * 0.35;
      var burst = (u > 0.55 && u < 0.75) ? 1.6 : 0.75;
      pts.push((x + u * w).toFixed(1) + "," + (y - v * h * 0.5 * burst).toFixed(1));
    }
    return S("polyline", { points: pts.join(" "), fill: "none", stroke: color, "stroke-width": sw || 1.6 }, g);
  }

  /* ---------- scene 1: the overfitting problem ---------- */
  step("A TDNN trained on 300 hours of Switchboard memorizes its corpus: training likelihood keeps rising while the validation likelihood stalls, and the widening gap is overfitting. Extra epochs make the baseline worse, so more of the same data cannot fix it.",
    "The baseline memorizes the training corpus",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 60, 110, 560, 280, "Baseline TDNN: frame log-likelihood", C.ink);
      S("line", { x1: 110, y1: 340, x2: 580, y2: 340, stroke: C.line }, g1);
      S("line", { x1: 110, y1: 340, x2: 110, y2: 160, stroke: C.line }, g1);
      TX(g1, 96, 170, "-1.4", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      TX(g1, 96, 344, "-2.1", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      TX(g1, 345, 362, "#iterations 15 → 135", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var tr = [], va = [], i, u;
      for (i = 0; i <= 60; i++) {
        u = i / 60;
        var x = 110 + u * 470;
        tr.push(x.toFixed(1) + "," + (330 - 150 * Math.sqrt(u)).toFixed(1));
        va.push(x.toFixed(1) + "," + (335 - 130 * Math.sqrt(u) - 28 * u).toFixed(1));
      }
      S("polyline", { points: tr.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2.2 }, g1);
      S("polyline", { points: va.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "6 5" }, g1);
      TX(g1, 250, 196, "training data", { "font-size": 13, fill: C.blue });
      TX(g1, 400, 262, "cross-validation data", { "font-size": 13, fill: C.blue });

      var g2 = S("g", { opacity: 0 }, g);
      TX(g2, 660, 170, "The gap between the two", { "font-size": 15, fill: C.ink });
      TX(g2, 660, 196, "curves is overfitting:", { "font-size": 15, fill: C.ink });
      TX(g2, 660, 232, "the model fits voices and", { "font-size": 13.5, fill: C.sub });
      TX(g2, 660, 254, "rooms it has already seen.", { "font-size": 13.5, fill: C.sub });
      TX(g2, 660, 290, "Baseline 6 → 12 epochs", { "font-size": 13.5, fill: C.red });
      TX(g2, 660, 312, "worsens GALE WER", { "font-size": 13.5, fill: C.red });
      TX(g2, 660, 334, "(18.46 → 18.63, Table 2)", { "font-size": 13.5, fill: C.red });

      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.35));
        g2.setAttribute("opacity", ease((t - 0.45) / 0.4));
      };
    });

  /* ---------- scene 2: the idea — resample at three speeds ---------- */
  step("The fix is one line: resample the raw waveform. Playing an utterance at speed α gives x(αt), which shifts every frequency by 1/α and changes the duration. Copying each utterance at 0.9, 1.0 and 1.1 triples the training set for free.",
    "Speed perturbation: three copies per utterance",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      TX(g1, 80, 150, "x(t)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      wave(g1, 140, 145, 300, 30, C.ink, 2.2, 1.8);
      TX(g1, 460, 150, "one utterance", { "font-size": 13, fill: C.dim });

      var rows = [
        { a: "Sox speed 0.9", w: 360, c: C.blue, note: "slower, longer; spectrum shifts down" },
        { a: "keep 1.0", w: 300, c: C.ink, note: "original" },
        { a: "Sox speed 1.1", w: 250, c: C.orange, note: "faster, shorter; spectrum shifts up" }
      ];
      var gs = rows.map(function (r, i) {
        var y = 220 + i * 62;
        var gr = S("g", { opacity: 0 }, g);
        TX(gr, 80, y + 5, r.a, { "font-size": 14, fill: r.c === C.ink ? C.sub : r.c });
        wave(gr, 240, y, r.w, 26, r.c, 1.4 + i * 2.1, 1.7);
        TX(gr, 620, y + 5, r.note, { "font-size": 13, fill: C.dim });
        return gr;
      });
      arrow(g, 290, 165, 290, 205, C.dim);
      arrow(g, 290, 165, 240, 205, C.dim);
      arrow(g, 290, 165, 330, 205, C.dim);

      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 80, 400, 800, 76, "", C.ink);
      TX(g2, 100, 432, "x(αt)  ↔  α⁻¹ x̂(α⁻¹ω):  time stretched, frequency scaled by 1/α.", { "font-size": 15, fill: C.teal, "font-family": "monospace" });
      TX(g2, 100, 458, "On the (log) mel scale this slides the whole spectral envelope - like a different vocal tract.", { "font-size": 13.5, fill: C.sub });

      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.3));
        for (var i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", ease((t - 0.15 * i - 0.1) / 0.25));
        g2.setAttribute("opacity", ease((t - 0.6) / 0.3));
      };
    });

  /* ---------- scene 3: why it beats VTLP and tempo ---------- */
  step("VTLP shifts the mel envelope but keeps the duration; WSOLA tempo changes duration but keeps the envelope. Speed perturbation does both at once - and the combination is not the same thing: adding explicit time-warping to VTLP actually hurt, while speed perturbation won.",
    "VTLP + time warp ≠ speed perturbation (Table 1)",
    function (g) {
      var cells = [
        { x: 60, y: 120, t: "VTLP", e: "envelope shift: yes", d: "duration change: no", v: "Hub5'00 19.7", vc: C.sub },
        { x: 500, y: 120, t: "Tempo (WSOLA)", e: "envelope shift: no", d: "duration change: yes", v: "Hub5'00 20.3", vc: C.sub },
        { x: 60, y: 280, t: "VTLP + time-warp", e: "both, done separately", d: "combination hurt", v: "Hub5'00 20.1", vc: C.red },
        { x: 500, y: 280, t: "Speed perturbation", e: "envelope shift: yes", d: "duration change: yes", v: "Hub5'00 19.3", vc: C.teal }
      ];
      var gs = cells.map(function (c, i) {
        var gc = S("g", { opacity: 0 }, g);
        panel(gc, c.x, c.y, 400, 130, c.t, i === 3 ? C.teal : C.ink);
        TX(gc, c.x + 20, c.y + 62, c.e, { "font-size": 14, fill: C.sub });
        TX(gc, c.x + 20, c.y + 86, c.d, { "font-size": 14, fill: C.sub });
        TX(gc, c.x + 20, c.y + 114, c.v, { "font-size": 15, "font-weight": 700, fill: c.vc });
        return gc;
      });
      var g5 = S("g", { opacity: 0 }, g);
      TX(g5, 60, 452, "Speed perturbation emulates VTLP and time warp together - and beats both, plus their manual combination.", { "font-size": 14.5, fill: C.ink });

      return function (t) {
        for (var i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", ease((t - 0.1 * i) / 0.3));
        g5.setAttribute("opacity", ease((t - 0.6) / 0.3));
      };
    });
  /* ---------- scene 4: the training pipeline ---------- */
  step("Pipeline: Sox resamples each utterance at three speeds; alignments from the GMM-HMM are regenerated for the new durations; features are 40-dim MFCCs plus a 100-dim i-vector; the TDNN trains on the pooled 3-fold set. Nothing else changes - same network, same recipe.",
    "One recipe, three speeds (Table 1 setup)",
    function (g) {
      var col1 = [
        { y: 130, t: "raw 300 h Switchboard audio", c: C.ink },
        { y: 210, t: "Sox speed 0.9 / 1.0 / 1.1", c: C.teal },
        { y: 290, t: "3× training copies", c: C.teal }
      ];
      var col2 = [
        { y: 130, t: "re-run GMM-HMM alignment", c: C.orange },
        { y: 210, t: "40-dim MFCC + 100-dim i-vector", c: C.orange },
        { y: 290, t: "TDNN, p-norm, 2750-dim input", c: C.blue }
      ];
      var g1 = S("g", { opacity: 0 }, g);
      col1.forEach(function (b) { box(g1, 60, b.y, 260, 54, "", b.c, 13); TX(g1, 190, b.y + 33, b.t, { "font-size": 13, fill: b.c, "text-anchor": "middle" }); });
      col2.forEach(function (b) { box(g1, 470, b.y, 280, 54, "", b.c, 13); TX(g1, 610, b.y + 33, b.t, { "font-size": 13, fill: b.c, "text-anchor": "middle" }); });
      arrow(g1, 190, 184, 190, 210, C.dim);
      arrow(g1, 190, 264, 190, 290, C.dim);
      arrow(g1, 320, 317, 470, 157, C.dim);
      arrow(g1, 610, 184, 610, 210, C.dim);
      arrow(g1, 610, 264, 610, 290, C.dim);

      var g2 = S("g", { opacity: 0 }, g);
      box(g2, 470, 390, 280, 54, "", C.purple, 13);
      TX(g2, 610, 423, "decode: Hub5'00 / GALE / …", { "font-size": 13, fill: C.purple, "text-anchor": "middle" });
      arrow(g2, 610, 344, 610, 390, C.dim);

      var g3 = S("g", { opacity: 0 }, g);
      TX(g3, 60, 400, "Only the data pipeline changes:", { "font-size": 15, fill: C.ink });
      TX(g3, 60, 426, "speed factor is chosen per epoch from", { "font-size": 13.5, fill: C.sub });
      TX(g3, 60, 448, "the 3-fold set, so every utterance", { "font-size": 13.5, fill: C.sub });
      TX(g3, 60, 470, "sees all three speeds.", { "font-size": 13.5, fill: C.sub });

      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.4));
        g2.setAttribute("opacity", ease((t - 0.4) / 0.3));
        g3.setAttribute("opacity", ease((t - 0.6) / 0.3));
      };
    });

  /* ---------- scene 5: Table 1 results ---------- */
  step("On Hub5'00 the speed-perturbed TDNN reaches 19.3% WER versus 20.7% baseline - and the hardest subset, Callhemisphere switchboard conversational (CHE), drops from 27.7 to 25.7. Tempo alone helps little, VTLP helps more, and the two combined hurt.",
    "Hub5'00 WER: speed perturbation wins (Table 1)",
    function (g) {
      panel(g, 60, 110, 540, 300, "% WER on Hub5'00 (lower is better)", C.ink);
      var rows = [
        { n: "Baseline TDNN", v: 20.7, c: C.dim },
        { n: "VTLP", v: 19.7, c: C.dim },
        { n: "VTLP + time-warp", v: 20.1, c: C.red },
        { n: "Tempo", v: 20.3, c: C.dim },
        { n: "Speed perturbation", v: 19.3, c: C.teal }
      ];
      var bars = [];
      rows.forEach(function (r, i) {
        var y = 160 + i * 46;
        TX(g, 78, y + 15, r.n, { "font-size": 13.5, fill: C.sub });
        var w = (r.v - 18) * 62;
        bars.push({ el: S("rect", { x: 250, y: y, width: 0, height: 24, rx: 5, fill: r.c }, g), w: w });
        bars[bars.length - 1].tx = TX(g, 250 + w + 8, y + 17, "", { "font-size": 14, "font-weight": 700, fill: r.c === C.dim ? C.sub : r.c });
        bars[bars.length - 1].v = r.v;
      });
      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 640, 110, 260, 150, "Hardest subset", C.ink);
      TX(g2, 660, 172, "CHE:", { "font-size": 14, fill: C.sub });
      TX(g2, 660, 202, "27.7 → 25.7", { "font-size": 19, "font-weight": 700, fill: C.teal });
      TX(g2, 660, 232, "conversational speech", { "font-size": 13, fill: C.dim });
      panel(g2, 640, 286, 260, 124, "5-fold VTLP", C.ink);
      TX(g2, 660, 346, "20.0 - harmful vs", { "font-size": 14, fill: C.sub });
      TX(g2, 660, 370, "3-fold speed-perturbed 19.3", { "font-size": 14, fill: C.sub });

      return function (t) {
        for (var i = 0; i < bars.length; i++) {
          var tt = ease((t - 0.08 * i) / 0.35);
          bars[i].el.setAttribute("width", (bars[i].w * tt).toFixed(1));
          bars[i].tx.textContent = tt > 0.85 ? bars[i].v.toFixed(1) : "";
        }
        g2.setAttribute("opacity", ease((t - 0.55) / 0.3));
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("Across four tasks the same recipe gives relative WER improvements of 2.0, 3.9, 6.7 and 3.2 percent - averaging 4.3% - from one extra preprocessing step, with no new model parts and no extra labeled data.",
    "Headline: ~4.3% average relative WER reduction",
    function (g) {
      panel(g, 50, 108, 860, 240, "Relative WER improvement (Table 3)", C.ink);
      TX(g, 76, 170, "Hub5'00 (300 h)", { "font-size": 15, fill: C.ink });
      TX(g, 560, 170, "+2.0%", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 76, 202, "GALE Mandarin (300 h)", { "font-size": 15, fill: C.ink });
      TX(g, 560, 202, "+3.9%", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 76, 234, "Switchboard + Callhm. (300 h)", { "font-size": 15, fill: C.ink });
      TX(g, 560, 234, "+6.7%", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 76, 266, "100 h subset tasks", { "font-size": 15, fill: C.ink });
      TX(g, 560, 266, "+3.2%", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 76, 298, "Augmented data already large", { "font-size": 15, fill: C.dim });
      TX(g, 560, 298, "+0.32% (ASpIRE)", { "font-size": 16, "font-weight": 700, fill: C.dim });
      TX(g, 76, 330, "Same network, same features - just three speeds of every utterance.", { "font-size": 13.5, fill: C.sub });

      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "avg rel. WER gain (4 tasks)" },
        { x: 480, c: C.blue, label: "Switchboard rel. gain" },
        { x: 780, c: C.orange, label: "training copies per utterance" }
      ]);
      return function (t) {
        var a = ease((t - 0.15) / 0.5);
        cnt.hide(t < 0.1 ? "0" : "1");
        cnt.set([(4.3 * a).toFixed(1) + "%", (6.7 * a).toFixed(1) + "%", String(Math.round(3 * a))]);
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg });
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;background:" + C.panel + ";border:1px solid " + C.line + ";border-radius:0 0 10px 10px;font-size:13px;color:" + C.sub;
    el.appendChild(ctrl);
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:#1c2530;color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:6px;padding:5px 14px;cursor:pointer;font-size:13px";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;line-height:1.45;max-height:76px;overflow:auto";
    ctrl.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";white-space:nowrap";
    ctrl.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var holdTimer = null;

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      var st = STEPS[cur];
      headTx.textContent = st.head;
      subTx.textContent = st.sub;
      footerTx.textContent = st.footer;
      capTx.textContent = st.caption;
      indTx.textContent = (cur + 1) + " / " + STEPS.length;
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      cleanup = st.build(sceneG);
      if (cleanup) cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        if (holdTimer === null) holdTimer = setTimeout(function () { holdTimer = null; go(cur + 1); }, HOLD);
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }
    function go(i) {
      if (holdTimer !== null) { clearTimeout(holdTimer); holdTimer = null; }
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      requestAnimationFrame(render);
    }

    for (var i = 0; i < STEPS.length; i++) {
      STEPS[i].head = "Speed perturbation for ASR";
      STEPS[i].sub = "step " + (i + 1) + " / " + STEPS.length;
      STEPS[i].footer = "step " + (i + 1) + " / 6  -  Audio augmentation for speech recognition (Ko, Peddinti, Povey & Khudanpur, Interspeech 2015)";
    }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; playBtn.textContent = "Play"; }
    go(cur);
  }

  window.PaperAnim = { mount: mount };
})();