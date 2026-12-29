(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var el = S("text", a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t * t * (3 - 2 * t); }
  function fmt(n) { return String(Math.round(n * 100) / 100); }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  function makeCounters(parent, defs) {
    var vals = [], labs = [];
    for (var i = 0; i < defs.length; i++) {
      vals.push(TX(parent, defs[i].x, 442, "", { "text-anchor": "middle", fill: C.ink, "font-size": 40, "font-weight": 800 }));
      labs.push(TX(parent, defs[i].x, 468, defs[i].label, { "text-anchor": "middle", fill: C.dim, "font-size": 15 }));
    }
    return {
      set: function (v) { for (var i = 0; i < vals.length; i++) vals[i].textContent = v[i]; },
      hide: function (h) { for (var i = 0; i < vals.length; i++) { vals[i].setAttribute("opacity", h ? 0 : 1); labs[i].setAttribute("opacity", h ? 0 : 1); } }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  var TITLE = "MP-SENet: parallel magnitude & phase denoising";
  var SUB = "Interspeech 2023  ·  Lu, Ai, Ling  ·  arXiv 2305.13686  ·  2.05M params";

  // ---- Scene 1: noisy vs clean vs enhanced spectrograms ----
  step("Three spectrograms: the input, the target, and what MP-SENet recovers.", "Phase matters too: the enhanced panel is built from magnitude AND predicted phase.", function (svg) {
    var counters = makeCounters(svg, [{ x: 180, label: "Sample rate" }, { x: 480, label: "FFT size" }, { x: 780, label: "Hop size" }]);
    counters.set(["16 kHz", "400", "100"]);
    var rnd = mulberry32(7);
    function inten(noise) {
      var a = [];
      for (var c = 0; c < 10; c++) for (var r = 0; r < 10; r++) {
        var form = 0.75 * Math.exp(-Math.pow(r - 6.2, 2) / 7);
        a.push(clamp(0.12 + form * (0.55 + 0.45 * Math.sin(c * 0.9 + r * 0.3)) + rnd() * noise, 0.05, 1));
      }
      return a;
    }
    function panel(x0, title, arr, accent) {
      var g = S("g", {}, svg);
      TX(g, x0 + 110, 116, title, { "text-anchor": "middle", fill: accent, "font-size": 17, "font-weight": 700 });
      var cells = [];
      for (var c = 0; c < 10; c++) for (var r = 0; r < 10; r++) {
        var rect = S("rect", { x: x0 + c * 22, y: 128 + r * 23, width: 20, height: 21, rx: 3, fill: accent, opacity: 0.08 + 0.9 * arr[r * 10 + c] }, g);
        cells.push({ rect: rect, col: c });
      }
      return { cells: cells };
    }
    var noisy = panel(90, "Noisy (input)", inten(0.55), C.red);
    var clean = panel(385, "Clean (target)", inten(0.04), C.teal);
    var enh = panel(680, "MP-SENet output", inten(0.08), C.blue);
    TX(svg, 480, 396, "MP-SENet restores magnitude and phase together, so the output lands close to clean.", { "text-anchor": "middle", fill: C.sub, "font-size": 16 });
    return {
      update: function (t) {
        for (var i = 0; i < enh.cells.length; i++) {
          var cell = enh.cells[i];
          cell.rect.setAttribute("opacity", cell.col < t * 10 ? String(0.08 + 0.9 * (1 - t * 0.3)) : 0.03);
        }
      }
    };
  });

  // ---- Scene 2: magnitude compression ----
  step("Raw magnitudes span huge dynamic ranges, so MP-SENet compresses them to the power 0.3.", "Ablation: removing compression collapses PESQ from 3.50 to 2.97.", function (svg) {
    var counters = makeCounters(svg, [{ x: 180, label: "Exponent c" }, { x: 480, label: "Example 4.0" }, { x: 780, label: "w/o compression" }]);
    counters.set(["0.3", "→ 1.52", "2.97"]);
    var X0 = 110, X1 = 830, Y0 = 360, Y1 = 132, VMAX = 10;
    function px(x) { return X0 + (x / VMAX) * (X1 - X0); }
    function py(v) { return Y0 - (v / VMAX) * (Y0 - Y1); }
    S("line", { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.line, "stroke-width": 2 }, svg);
    S("line", { x1: X0, y1: Y0, x2: X0, y2: Y1, stroke: C.line, "stroke-width": 2 }, svg);
    TX(svg, X1, Y0 + 26, "raw magnitude x", { "text-anchor": "end", fill: C.dim, "font-size": 14 });
    TX(svg, X0 + 10, Y1 - 8, "value", { fill: C.dim, "font-size": 14 });
    S("line", { x1: px(0), y1: py(0), x2: px(VMAX), y2: py(VMAX), stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "6 6" }, svg);
    TX(svg, px(7.6), py(7.6) + 36, "raw: y = x", { fill: C.dim, "font-size": 14 });
    var curve = S("polyline", { fill: "none", stroke: C.teal, "stroke-width": 3.5, "stroke-linecap": "round" }, svg);
    var pts = [];
    for (var i = 0; i <= 60; i++) { var x = (i / 60) * VMAX; pts.push(px(x) + "," + py(Math.pow(x, 0.3))); }
    TX(svg, px(6.9), py(Math.pow(6.9, 0.3)) - 16, "compressed: y = x^0.3", { fill: C.teal, "font-size": 15, "font-weight": 700 });
    var dot = S("circle", { r: 7, fill: C.orange }, svg);
    var lbl = TX(svg, 0, 0, "", { fill: C.orange, "font-size": 15, "font-weight": 700 });
    TX(svg, 480, 398, "One loud bin of 4.0 becomes 4^0.3 = 1.52, right next to quiet bins: the mask's job gets easier.", { "text-anchor": "middle", fill: C.sub, "font-size": 16 });
    return {
      update: function (t) {
        var n = Math.max(2, Math.round(ease(clamp(t * 1.4, 0, 1)) * 61));
        curve.setAttribute("points", pts.slice(0, n).join(" "));
        var x = lerp(1.2, 4.0, ease(t));
        var v = Math.pow(x, 0.3);
        dot.setAttribute("cx", px(x)); dot.setAttribute("cy", py(v));
        lbl.textContent = "x = " + fmt(x) + "  ->  " + fmt(v);
        lbl.setAttribute("x", px(x) + 12); lbl.setAttribute("y", py(v) - 12);
      }
    };
  });

  // ---- Scene 3: magnitude mask branch ----
  step("The encoder feeds a mask branch: LSigmoid gates give per-bin gains in (0, 2).", "LSigmoid: beta = 2.0 fixed, slope alpha trained per frequency band.", function (svg) {
    var counters = makeCounters(svg, [{ x: 180, label: "LSigmoid beta" }, { x: 480, label: "Conformer blocks" }, { x: 780, label: "Model params" }]);
    counters.set(["2.0", "4", "2.05M"]);
    var boxes = ["Y^0.3 + phase", "Encoder\n4 x TS-Conformer", "Mask decoder\n+ LSigmoid", "X_m_hat"];
    var bx = [];
    for (var i = 0; i < 4; i++) {
      var x = 50 + i * 225;
      S("rect", { x: x, y: 150, width: 190, height: 84, rx: 12, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, svg);
      var lines = boxes[i].split("\n");
      for (var j = 0; j < lines.length; j++) {
        TX(svg, x + 95, lines.length > 1 ? 182 + j * 24 : 198, lines[j], { "text-anchor": "middle", fill: i === 3 ? C.teal : C.ink, "font-size": 16, "font-weight": 700 });
      }
      if (i < 3) TX(svg, x + 207, 200, "->", { fill: C.dim, "font-size": 20, "text-anchor": "middle" });
      bx.push(x);
    }
    var packet = S("circle", { r: 9, fill: C.orange }, svg);
    // LSigmoid mini-plot
    var LX = 130, LY = 370, LW = 300, LH = 130;
    S("line", { x1: LX, y1: LY, x2: LX + LW, y2: LY, stroke: C.line, "stroke-width": 1.5 }, svg);
    S("line", { x1: LX, y1: LY, x2: LX, y2: LY - LH, stroke: C.line, "stroke-width": 1.5 }, svg);
    TX(svg, LX + LW, LY + 20, "t (pre-activation)", { fill: C.dim, "font-size": 13 });
    TX(svg, LX - 10, LY - LH + 6, "2.0", { fill: C.dim, "font-size": 13, "text-anchor": "end" });
    TX(svg, LX - 10, LY - 2, "0", { fill: C.dim, "font-size": 13, "text-anchor": "end" });
    var lsCurve = S("polyline", { fill: "none", stroke: C.teal, "stroke-width": 3 }, svg);
    var lsDot = S("circle", { r: 6, fill: C.orange }, svg);
    TX(svg, 500, 268, "L(t) = 2 / (1 + e^(1 - alpha*t))", { fill: C.ink, "font-size": 18, "font-weight": 700 });
    TX(svg, 500, 296, "alpha grows with t: steeper gates separate speech from noise.", { fill: C.sub, "font-size": 15 });
    TX(svg, 500, 322, "The mask multiplies the compressed spectrum,", { fill: C.sub, "font-size": 15 });
    TX(svg, 500, 346, "then decompression raises it back to power 1/0.3.", { fill: C.sub, "font-size": 15 });
    return {
      update: function (t) {
        packet.setAttribute("cx", lerp(145, 820, ease(t)));
        packet.setAttribute("cy", 192);
        var a = lerp(1.0, 3.2, ease(clamp(t * 1.2, 0, 1)));
        var pts = [];
        for (var i = 0; i <= 40; i++) {
          var tv = -1 + (i / 40) * 6;
          var v = 2 / (1 + Math.exp(1 - a * tv));
          pts.push((LX + (i / 40) * LW) + "," + (LY - (v / 2) * LH));
        }
        lsCurve.setAttribute("points", pts.join(" "));
        var tv2 = lerp(-0.6, 2.4, ease(t));
        var v2 = 2 / (1 + Math.exp(1 - a * tv2));
        lsDot.setAttribute("cx", LX + ((tv2 + 1) / 6) * LW);
        lsDot.setAttribute("cy", LY - (v2 / 2) * LH);
      }
    };
  });

  // ---- Scene 4: phase branch, fix the wrap ----
  step("Phase is predicted directly: Arctan2 keeps every angle inside (-pi, pi].", "Wrap-aware: +pi and -pi are the same angle, so errors never jump by 2*pi.", function (svg) {
    var counters = makeCounters(svg, [{ x: 180, label: "Plain arctan" }, { x: 480, label: "Arctan2" }, { x: 780, label: "Wrap jump" }]);
    counters.set(["±π/2", "±π", "2π"]);
    var CX = 270, CY = 244, R = 102;
    S("circle", { cx: CX, cy: CY, r: R, fill: "none", stroke: C.line, "stroke-width": 2 }, svg);
    var full = S("polyline", { fill: "none", stroke: C.teal, "stroke-width": 8, "stroke-linecap": "round" }, svg);
    var half = [];
    for (var i = 0; i <= 30; i++) {
      var a = -Math.PI / 2 + (i / 30) * Math.PI;
      half.push((CX + R * Math.cos(a)).toFixed(1) + "," + (CY - R * Math.sin(a)).toFixed(1));
    }
    S("polyline", { points: half.join(" "), fill: "none", stroke: C.orange, "stroke-width": 5, "stroke-linecap": "round" }, svg);
    var dot = S("circle", { r: 8, fill: C.ink, stroke: C.bg, "stroke-width": 2 }, svg);
    TX(svg, CX + 10, CY - R - 10, "+π/2", { fill: C.orange, "font-size": 15, "font-weight": 700 });
    TX(svg, CX + 10, CY + R + 22, "−π/2", { fill: C.orange, "font-size": 15, "font-weight": 700 });
    TX(svg, CX - R - 12, CY + 6, "π / −π", { fill: C.teal, "font-size": 15, "font-weight": 700, "text-anchor": "end" });
    TX(svg, 470, 168, "Plain arctan(Im/Re) only spans (−π/2, π/2]", { fill: C.orange, "font-size": 17, "font-weight": 700 });
    TX(svg, 470, 200, "MP-SENet predicts phase directly, with Arctan2", { fill: C.sub, "font-size": 16 });
    TX(svg, 470, 224, "quadrant correction: the full range (−π, π]", { fill: C.teal, "font-size": 16, "font-weight": 700 });
    TX(svg, 470, 262, "A target of 3.05 and a prediction of −3.05 are", { fill: C.sub, "font-size": 16 });
    TX(svg, 470, 286, "0.19 rad apart, not 6.10. The wrap-aware phase", { fill: C.sub, "font-size": 16 });
    TX(svg, 470, 310, "loss keeps that small error small in the wave.", { fill: C.sub, "font-size": 16 });
    TX(svg, 480, 396, "Ignoring the wrap makes the resynthesized waveform crackle near the ±π boundary.", { "text-anchor": "middle", fill: C.dim, "font-size": 15 });
    return {
      update: function (t) {
        var e = ease(t);
        var pts = [];
        var n = Math.max(2, Math.round(e * 61));
        for (var i = 0; i < n; i++) {
          var a = -Math.PI + (i / 60) * 2 * Math.PI;
          pts.push((CX + R * Math.cos(a)).toFixed(1) + "," + (CY - R * Math.sin(a)).toFixed(1));
        }
        full.setAttribute("points", pts.join(" "));
        var ad = -Math.PI + e * 2 * Math.PI;
        dot.setAttribute("cx", (CX + R * Math.cos(ad)).toFixed(1));
        dot.setAttribute("cy", (CY - R * Math.sin(ad)).toFixed(1));
      }
    };
  });

  // ---- Scene 5: five losses ----
  step("Training balances five losses: time, magnitude, compressed, metric, phase.", "Weights gamma = (0.2, 0.9, 0.1, 0.05, 0.3); the metric discriminator only runs in training.", function (svg) {
    var counters = makeCounters(svg, [{ x: 180, label: "Strongest loss" }, { x: 480, label: "Losses" }, { x: 780, label: "Metric weight" }]);
    counters.set(["0.9", "5", "0.05"]);
    var rows = [["L_Time", 0.2, C.blue], ["L_Mag", 0.9, C.teal], ["L_Com", 0.1, C.orange], ["L_Metric", 0.05, C.red], ["L_Pha", 0.3, "#c084fc"]];
    var bars = [], vTx = [];
    for (var i = 0; i < rows.length; i++) {
      var y = 140 + i * 50;
      TX(svg, 230, y + 22, rows[i][0], { "text-anchor": "end", fill: C.ink, "font-size": 17, "font-weight": 700 });
      bars.push(S("rect", { x: 250, y: y, width: 0, height: 30, rx: 6, fill: rows[i][2] }, svg));
      vTx.push(TX(svg, 0, 0, "", { fill: C.sub, "font-size": 15, "font-weight": 700 }));
    }
    TX(svg, 480, 398, "L_Mag dominates because the mask branch carries most of the quality; L_Metric pushes scores past plain regression.", { "text-anchor": "middle", fill: C.sub, "font-size": 16 });
    return {
      update: function (t) {
        for (var i = 0; i < rows.length; i++) {
          var gr = ease(clamp((t - i * 0.1) / 0.55, 0, 1));
          var w = (rows[i][1] / 0.9) * 560 * gr;
          bars[i].setAttribute("width", w.toFixed(1));
          vTx[i].textContent = fmt(rows[i][1] * gr);
          vTx[i].setAttribute("x", (260 + w).toFixed(1));
          vTx[i].setAttribute("y", String(140 + i * 50 + 22));
        }
      }
    };
  });

  // ---- Scene 6: headline result ----
  step("Headline: MP-SENet posts the best PESQ on VoiceBank+DEMAND among all compared systems.", "Test set: unseen DEMAND noises at 2.5 / 7.5 / 12.5 / 17.5 dB SNR.", function (svg) {
    var counters = makeCounters(svg, [{ x: 180, label: "PESQ" }, { x: 480, label: "CSIG" }, { x: 780, label: "Params" }]);
    var data = [["Noisy", 1.97], ["PHASEN", 2.99], ["MetricGAN+", 3.15], ["CMGAN", 3.41], ["TridentSE", 3.47], ["MP-SENet", 3.5]];
    var BASE = 372, SCALE = 60, BW = 84;
    TX(svg, 480, 128, "PESQ on VoiceBank+DEMAND (unseen noise)", { "text-anchor": "middle", fill: C.ink, "font-size": 19, "font-weight": 700 });
    S("line", { x1: 60, y1: BASE, x2: 900, y2: BASE, stroke: C.line, "stroke-width": 2 }, svg);
    var rects = [], vls = [];
    for (var i = 0; i < data.length; i++) {
      var x = 78 + i * 142;
      var win = i === data.length - 1;
      rects.push(S("rect", { x: x, y: BASE, width: BW, height: 0, rx: 5, fill: win ? C.teal : C.dim }, svg));
      vls.push(TX(svg, x + BW / 2, BASE - 10, "", { "text-anchor": "middle", fill: win ? C.teal : C.sub, "font-size": 16, "font-weight": 800 }));
      TX(svg, x + BW / 2, BASE + 26, data[i][0], { "text-anchor": "middle", fill: win ? C.ink : C.sub, "font-size": 14, "font-weight": win ? 800 : 400 });
    }
    return {
      update: function (t) {
        for (var i = 0; i < data.length; i++) {
          var gr = ease(clamp(t * 1.5 - i * 0.09, 0, 1));
          var h = data[i][1] * SCALE * gr;
          rects[i].setAttribute("y", (BASE - h).toFixed(1));
          rects[i].setAttribute("height", h.toFixed(1));
          vls[i].textContent = (data[i][1] * gr).toFixed(2);
          vls[i].setAttribute("y", (BASE - h - 10).toFixed(1));
        }
        counters.set([(3.5 * ease(clamp(t * 1.2, 0, 1))).toFixed(2), "4.73", "2.05M"]);
      }
    };
  });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, TITLE, { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, SUB, { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;align-items:center;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s;}" +
      ".pwa-ctl button:hover{filter:brightness(1.15);}" +
      ".pwa-ctl button:active{transform:translateY(1px);}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #fff;outline-offset:2px;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}";
    root.appendChild(style);

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);

    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = cls;
      b.textContent = label;
      b.title = title;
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

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step") || "", 10);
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
      bPlay.title = playing ? "Pause" : "Play / pause";
    }

    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }

    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () {
      playing = !playing;
      last = null;
      if (playing && t >= 1) t = 0;
      render();
    };

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();