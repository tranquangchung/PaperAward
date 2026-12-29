/* GPT-4 Technical Report (arXiv 2023) - 6-scene explainer animation. */
(function () {
  'use strict';
  var STEPS = [];
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", gray: "#8b98a5"};

  function S(tag, attrs, parent) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    var el = S('text', a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function A(el, a, b) { el._fa = a; el._fb = b; return el; }
  function fadeAll(list, t) {
    for (var i = 0; i < list.length; i++) {
      var o = ease(seg(t, list[i]._fa, list[i]._fb));
      list[i].setAttribute('opacity', o);
    }
  }
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function chrome(g, title, subtitle) {
    TX(g, 40, 54, title, { fill: C.ink, 'font-size': 28, 'font-weight': 800 });
    TX(g, 40, 84, subtitle, { fill: C.sub, 'font-size': 17 });
    S('line', { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, 'stroke-width': 1 }, g);
  }
  function box(g, x, y, w, h, fill, stroke) {
    return S('rect', { x: x, y: y, width: w, height: h, rx: 8, fill: fill || '#1b2530', stroke: stroke || C.line }, g);
  }
  function arrow(g, x1, y1, x2, y2, color) {
    return S('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.gray, 'stroke-width': 2, 'marker-end': 'url(#pwaArrow)' }, g);
  }
  function defs(g) {
    var mk = S('marker', { id: 'pwaArrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, g);
    S('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: C.gray }, mk);
  }
  /* horizontal bar row: label, gray GPT-3.5 bar, teal GPT-4 bar, value labels */
  function barRow(g, y, label, v35, v4, max, fmt) {
    var lab = TX(g, 40, y + 14, label, { fill: C.sub, 'font-size': 15, 'font-weight': 600 });
    var x0 = 300, wmax = 520, bh = 16;
    var r35 = S('rect', { x: x0, y: y, width: 0, height: bh, rx: 4, fill: C.gray }, g);
    var r4 = S('rect', { x: x0, y: y + bh + 5, width: 0, height: bh, rx: 4, fill: C.teal }, g);
    var t35 = TX(g, 0, y + 13, "", { fill: C.sub, 'font-size': 13 });
    var t4 = TX(g, 0, y + bh + 18, "", { fill: C.teal, 'font-size': 13, 'font-weight': 700 });
    var w35 = wmax * (v35 / max), w4 = wmax * (v4 / max);
    return {
      els: [lab, r35, r4, t35, t4],
      update: function (t, p) {
        var e = ease(seg(t, p, p + 0.3));
        r35.setAttribute('width', (w35 * e).toFixed(1));
        r4.setAttribute('width', (w4 * e).toFixed(1));
        t35.setAttribute('x', (x0 + w35 * e + 8).toFixed(1));
        t35.textContent = fmt(v35);
        t4.setAttribute('x', (x0 + w4 * e + 8).toFixed(1));
        t4.textContent = fmt(v4);
      }
    };
  }

  /* ---------- Scene 1: title ---------- */
  step(
    "The GPT-4 Technical Report: a frontier model that takes text and images, scores near the 90th percentile on human exams - and whose final loss and a HumanEval subset were forecast before training finished.",
    "OpenAI, arXiv 2023 - loss forecast from smaller runs, then checked.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      var fade = [];
      fade.push(A(TX(g, 80, 190, "GPT-4", { fill: C.ink, 'font-size': 64, 'font-weight': 800 }), 0.0, 0.15));
      fade.push(A(TX(g, 80, 232, "A frontier model whose loss was predicted in advance", { fill: C.sub, 'font-size': 20 }), 0.1, 0.25));
      var chips = [
        ["text + image in  →  text out", C.blue],
        ["scaling laws forecast it before training ended", C.teal],
        ["~90th percentile on the Uniform Bar Exam", C.orange]
      ];
      for (var i = 0; i < 3; i++) {
        var y = 280 + i * 56;
        var grp = S('g', {}, g);
        box(grp, 80, y - 26, 600, 42, '#1b2530', C.line);
        TX(grp, 100, y + 2, chips[i][0], { fill: chips[i][1], 'font-size': 17, 'font-weight': 600 });
        fade.push(A(grp, 0.2 + i * 0.15, 0.35 + i * 0.15));
      }
      return { update: function (t) { fadeAll(fade, t); } };
    }
  );

  /* ---------- Scene 2: multimodal pipeline ---------- */
  step(
    "GPT-4's input is one prompt with interleaved text and images. Few-shot prompting and chain-of-thought reasoning - which fixed earlier models' behavior - transfer to the image setting too.",
    "One model reads text and images together - no separate vision pipeline.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "Multimodal, in one prompt", "text and images interleaved; outputs text");
      var fade = [];
      var tb = S('g', {}, g);
      box(tb, 70, 150, 240, 90, '#1b2530', C.blue);
      TX(tb, 90, 185, "Text prompt", { fill: C.blue, 'font-size': 18, 'font-weight': 700 });
      TX(tb, 90, 212, "question + examples", { fill: C.sub, 'font-size': 14 });
      var ib = S('g', {}, g);
      box(ib, 70, 270, 240, 90, '#1b2530', C.orange);
      TX(ib, 90, 305, "Image", { fill: C.orange, 'font-size': 18, 'font-weight': 700 });
      TX(ib, 90, 332, "chart, meme, screenshot", { fill: C.sub, 'font-size': 14 });
      var a1 = A(arrow(g, 310, 195, 430, 265, C.gray), 0.3, 0.45);
      var a2 = A(arrow(g, 310, 315, 430, 295, C.gray), 0.3, 0.45);
      var mid = S('g', {}, g);
      box(mid, 435, 210, 200, 140, '#132029', C.teal);
      TX(mid, 465, 265, "GPT-4", { fill: C.teal, 'font-size': 24, 'font-weight': 800 });
      TX(mid, 465, 295, "one model,", { fill: C.sub, 'font-size': 14 });
      TX(mid, 465, 315, "both inputs", { fill: C.sub, 'font-size': 14 });
      var a3 = A(arrow(g, 635, 280, 740, 280, C.gray), 0.45, 0.6);
      var out = S('g', {}, g);
      box(out, 745, 235, 150, 90, '#1b2530', C.ink);
      TX(out, 762, 272, "Text answer", { fill: C.ink, 'font-size': 16, 'font-weight': 700 });
      TX(out, 762, 298, "reasoning too", { fill: C.sub, 'font-size': 13 });
      var note = A(TX(g, 70, 420, "Few-shot + chain-of-thought prompting work with images (e.g. explaining memes)", { fill: C.dim, 'font-size': 15 }), 0.65, 0.85);
      fade.push(tb, ib, a1, a2, mid, a3, out, note);
      return { update: function (t) { fadeAll(fade, t); } };
    }
  );

  /* ---------- Scene 3: predictable scaling ---------- */
  step(
    "OpenAI fitted loss and a HumanEval subset against compute using small models only, then extrapolated. GPT-4's actual results landed on the predicted curves (Section 3).",
    "Fit on models 1,000-10,000x smaller; GPT-4 lands on the forecast.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "Predictable scaling", "final loss vs training compute, normalized so GPT-4 = 1");
      var fade = [];
      /* axes */
      var ax = S('g', {}, g);
      S('line', { x1: 100, y1: 420, x2: 880, y2: 420, stroke: C.dim, 'stroke-width': 1.5 }, ax);
      S('line', { x1: 100, y1: 420, x2: 100, y2: 120, stroke: C.dim, 'stroke-width': 1.5 }, ax);
      TX(ax, 700, 450, "training compute (log scale)", { fill: C.dim, 'font-size': 14 });
      TX(ax, 60, 130, "loss", { fill: C.dim, 'font-size': 14 });
      fade.push(A(ax, 0.0, 0.15));
      /* power-law curve L(C) = aC^b + c, drawn by sampling */
      function curveY(f) { /* f in 0..1 across plot -> loss */
        return 400 - 260 * Math.pow(f, 0.35);
      }
      var d = "";
      for (var f = 0; f <= 1.0001; f += 0.02) {
        var x = 110 + f * 760;
        var y = curveY(f);
        d += (d ? " L " : "M ") + x.toFixed(1) + " " + y.toFixed(1);
      }
      var curve = A(S('path', { d: d, fill: 'none', stroke: C.blue, 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }, g), 0.2, 0.55);
      fade.push(curve);
      /* small-model dots along the curve */
      var dots = [];
      var fr = [0.08, 0.2, 0.33, 0.47, 0.6, 0.72];
      for (var i = 0; i < fr.length; i++) {
        var cx = 110 + fr[i] * 760, cy = curveY(fr[i]);
        var dot = A(S('circle', { cx: cx, cy: cy, r: 5, fill: C.gray }, g), 0.3 + i * 0.05, 0.4 + i * 0.05);
        dots.push(dot);
        fade.push(dot);
      }
      var dl = A(TX(g, 130, 380, "small models (up to 10,000x less compute)", { fill: C.gray, 'font-size': 14 }), 0.45, 0.6);
      fade.push(dl);
      /* GPT-4 dot */
      var gx = 110 + 760, gy = curveY(1.0);
      var g4 = A(S('circle', { cx: gx - 4, cy: gy, r: 9, fill: C.teal }, g), 0.65, 0.8);
      var g4t = A(TX(g, 620, gy + 34, "GPT-4: prediction confirmed", { fill: C.teal, 'font-size': 16, 'font-weight': 700 }), 0.7, 0.9);
      var eq = A(TX(g, 560, 150, "L(C) = aC^b + c", { fill: C.blue, 'font-size': 18, 'font-weight': 700 }), 0.55, 0.75);
      fade.push(g4, g4t, eq);
      return { update: function (t) { fadeAll(fade, t); } };
    }
  );
  /* ---------- Scene 4: exam percentiles ---------- */
  step(
    "On simulated professional exams GPT-4 scores near the top of the human range: ~90th percentile on the Uniform Bar Exam, ~88th on the LSAT, ~99th on GRE Verbal - where GPT-3.5 scored lower (about 10th on the bar).",
    "Exam percentiles (Table 1): percent of human test-takers scoring at or below the model.",
    function (svg) {
      var g = S('g', {}, svg);
      chrome(g, "Near-expert exam scores", "percentile of test-takers (higher = better)");
      var r1 = barRow(g, 140, "Uniform Bar Exam", 10, 90, 100, function (v) { return v + "th"; });
      var r2 = barRow(g, 230, "LSAT", 40, 88, 100, function (v) { return v + "th"; });
      var r3 = barRow(g, 320, "GRE Verbal", 63, 99, 100, function (v) { return v + "th"; });
      var leg = TX(g, 300, 400, "gray = GPT-3.5    teal = GPT-4", { fill: C.dim, 'font-size': 14 });
      return { update: function (t) { r1.update(t, 0.1); r2.update(t, 0.3); r3.update(t, 0.5); leg.setAttribute('opacity', ease(seg(t, 0.7, 0.9))); } };
    }
  );

  /* ---------- Scene 5: benchmark bars ---------- */
  step(
    "GPT-4 beats GPT-3.5 on academic benchmarks too - MMLU 86.4 vs 70.0, HumanEval 67.0 vs 48.1 - and post-training cuts incorrect answers substantially while improving factuality on internal evals.",
    "Academic benchmarks (Table 2): accuracy %, GPT-3.5 in gray, GPT-4 in teal.",
    function (svg) {
      var g = S('g', {}, svg);
      chrome(g, "Benchmarks and safety", "accuracy on academic-style tasks");
      var r1 = barRow(g, 150, "MMLU (5-shot)", 70.0, 86.4, 100, function (v) { return v.toFixed(1); });
      var r2 = barRow(g, 240, "HumanEval (0-shot)", 48.1, 67.0, 100, function (v) { return v.toFixed(1); });
      var note = A(TX(g, 40, 400, "Safety: incorrect behavior much lower than GPT-3.5; +19 pts on internal factuality evals", { fill: C.dim, 'font-size': 15 }), 0.6, 0.85);
      var leg = TX(g, 300, 350, "gray = GPT-3.5    teal = GPT-4", { fill: C.dim, 'font-size': 14 });
      return { update: function (t) { r1.update(t, 0.1); r2.update(t, 0.35); leg.setAttribute('opacity', ease(seg(t, 0.5, 0.65))); fadeAll([note], t); } };
    }
  );

  /* ---------- Scene 6: headline ---------- */
  step(
    "Three numbers from the report: 86.4% on MMLU, ~90th percentile on the Uniform Bar Exam, and a +19 point factuality gain over GPT-3.5. Only the loss and HumanEval subset were forecast in advance.",
    "The headline: predictable loss scaling, and near-expert exam scores on a multimodal model.",
    function (svg) {
      defs(svg);
      var g = S('g', {}, svg);
      chrome(g, "GPT-4 in three numbers", "OpenAI, arXiv 2023");
      var tiles = [
        ["86.4%", "MMLU accuracy", C.teal],
        ["~90th pct", "Uniform Bar Exam", C.blue],
        ["+19 pts", "factuality vs GPT-3.5", C.orange]
      ];
      var fade = [];
      for (var i = 0; i < 3; i++) {
        var x = 70 + i * 285;
        var tl = S('g', {}, g);
        box(tl, x, 180, 250, 160, '#1b2530', C.line);
        TX(tl, x + 25, 255, tiles[i][0], { fill: tiles[i][2], 'font-size': 36, 'font-weight': 800 });
        TX(tl, x + 25, 295, tiles[i][1], { fill: C.sub, 'font-size': 16 });
        fade.push(A(tl, 0.1 + i * 0.2, 0.3 + i * 0.2));
      }
      var sub = A(TX(g, 70, 400, "Loss forecast from runs up to 10,000x smaller, before GPT-4 was finished.", { fill: C.dim, 'font-size': 16 }), 0.7, 0.9);
      fade.push(sub);
      return { update: function (t) { fadeAll(fade, t); } };
    }
  );
  function mount(el) {
    var svg = S('svg', { viewBox: '0 0 960 540', width: '100%' });
    svg.style.background = C.bg;
    svg.style.display = 'block';
    var cap = document.createElement('div');
    cap.style.fontSize = '16px';
    cap.style.color = C.ink;
    cap.style.marginTop = '10px';
    cap.style.minHeight = '44px';
    var ctl = document.createElement('div');
    ctl.className = 'pwa-ctl';
    ctl.style.display = 'flex';
    ctl.style.gap = '10px';
    ctl.style.marginTop = '8px';
    var btnCss = 'min-width:44px;min-height:44px;border:none;border-radius:8px;font:15px sans-serif;font-weight:700;cursor:pointer;';
    function mkBtn(txt, bg, fg) {
      var b = document.createElement('button');
      b.textContent = txt;
      b.setAttribute('style', btnCss + 'background:' + bg + ';color:' + fg + ';');
      ctl.appendChild(b);
      return b;
    }
    var prevB = mkBtn('Prev', '#3b82f6', '#fff');
    var playB = mkBtn('Play', '#2dd4bf', '#04231c');
    var nextB = mkBtn('Next', '#3b82f6', '#fff');
    el.appendChild(svg);
    el.appendChild(cap);
    el.appendChild(ctl);
    var DUR = 2600, HOLD = 500;
    var idx = 0, t = 0, playing = false, last = null;
    try {
      var q = new URLSearchParams(location.search).get('step');
      if (q !== null) {
        var n = parseInt(q, 10);
        if (n >= 0 && n < STEPS.length) { idx = n; t = 1; }
      }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) t = 1;
    var cur = null;
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var st = STEPS[idx];
      cur = st.build(svg) || { update: function () {} };
      var ft = S('text', { x: 40, y: 522, fill: C.dim, 'font-size': 16 }, svg);
      ft.textContent = st.footer;
      cap.textContent = st.caption;
      cur.update(t);
      playB.textContent = playing ? 'Pause' : 'Play';
    }
    function tick(now) {
      if (!playing) return;
      if (last === null) last = now;
      var dt = now - last;
      last = now;
      if (t < 1) {
        t = Math.min(1, t + dt / DUR);
        draw();
        requestAnimationFrame(tick);
        return;
      }
      setTimeout(function () {
        if (!playing) return;
        idx = (idx + 1) % STEPS.length;
        t = 0;
        last = null;
        draw();
        requestAnimationFrame(tick);
      }, HOLD);
    }
    function play() {
      playing = true;
      last = null;
      if (t >= 1) { t = 0; }
      playB.textContent = 'Pause';
      requestAnimationFrame(tick);
    }
    function pause() { playing = false; playB.textContent = 'Play'; }
    prevB.onclick = function () { pause(); idx = (idx - 1 + STEPS.length) % STEPS.length; t = 1; draw(); };
    nextB.onclick = function () { pause(); idx = (idx + 1) % STEPS.length; t = 1; draw(); };
    playB.onclick = function () { if (playing) pause(); else play(); };
    draw();
  }

  window.PaperAnim = { mount: mount };
})();