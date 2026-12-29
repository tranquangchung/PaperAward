/* Compressive Tracking (ECCV 2012) - Zhang, Zhang, Yang */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#c084fc", grey: "#3d4956" };
  function el(parent, tag, attrs) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    if (!a.fill) a.fill = C.sub;
    if (!a['font-size']) a['font-size'] = 16;
    var n = el(parent, 'text', a);
    n.textContent = str;
    return n;
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function S(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  // ---- Scene 1: tracking as detection ----
  step('Tracking as detection: every frame, score candidate patches around the previous location', 'CT (ECCV 2012): the tracker is a detector run once per frame', function (svg, w, h) {
    var frame = el(svg, 'rect', { x: 120, y: 80, width: 720, height: 360, rx: 8, fill: C.bg, stroke: C.line });
    // scattered background texture
    for (var i = 0; i < 26; i++) {
      el(svg, 'circle', { cx: 150 + (i * 137) % 660, cy: 110 + (i * 83) % 300, r: 2.5, fill: C.grey, opacity: 0.6 });
    }
    // target blob
    el(svg, 'circle', { cx: 560, cy: 260, r: 26, fill: C.teal, opacity: 0.85 });
    var prev = el(svg, 'rect', { x: 410, y: 170, width: 90, height: 90, rx: 4, fill: 'none', stroke: C.orange, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
    TX(svg, 455, 300, 'previous', { 'text-anchor': 'middle', fill: C.orange, 'font-size': 13 });
    TX(svg, 455, 316, 'location', { 'text-anchor': 'middle', fill: C.orange, 'font-size': 13 });
    // candidate windows
    var cands = [];
    var offs = [[-70, -50], [0, -55], [60, -40], [-60, 20], [95, 5], [10, 55], [-20, -5], [70, 70], [-90, -10], [40, -75], [110, -60], [-40, 85]];
    for (var j = 0; j < offs.length; j++) {
      cands.push(el(svg, 'rect', { x: 560 + offs[j][0] - 30, y: 260 + offs[j][1] - 30, width: 60, height: 60, rx: 3, fill: 'none', stroke: C.blue, 'stroke-width': 1.2, opacity: 0 }));
    }
    var best = el(svg, 'rect', { x: 560 - 33, y: 260 - 33, width: 66, height: 66, rx: 4, fill: 'none', stroke: C.teal, 'stroke-width': 3, opacity: 0 });
    var score = TX(svg, 560, 462, 'score every candidate with H(v) = sum log p(v_i | y=1) / p(v_i | y=0)', { 'text-anchor': 'middle', fill: C.sub, 'font-size': 16, opacity: 0 });
    var pick = TX(svg, 560, 486, 'gamma = 20  ->  about 1100 candidates per frame', { 'text-anchor': 'middle', fill: C.teal, 'font-size': 15, opacity: 0 });
    var t0 = 0;
    function update(dt) {
      t0 += dt;
      var p = clamp((t0 - 0.6) / 1.2, 0, 1);
      for (var j = 0; j < cands.length; j++) {
        cands[j].setAttribute('opacity', 0.75 * clamp(p * 2 - j * 0.06, 0, 1));
      }
      best.setAttribute('opacity', clamp((t0 - 2.2) / 0.5, 0, 1));
      score.setAttribute('opacity', clamp((t0 - 1.6) / 0.5, 0, 1));
      pick.setAttribute('opacity', clamp((t0 - 2.8) / 0.5, 0, 1));
    }
    return update;
  });

  // ---- Scene 2: rectangle filter bank -> huge feature ----
  step('Rectangle filter bank: every anchored rectangle gives one intensity sum - m = (wh)^2 features', 'm ranges from 10^6 to 10^10: far too many dimensions for a per-frame classifier', function (svg, w, h) {
    // patch grid
    var px = 120, py = 110, cell = 12, N = 14;
    var inten = [];
    for (var r = 0; r < N; r++) {
      for (var c = 0; c < N; c++) {
        var v = ((r * 7 + c * 13) % 5) * 18 + 40 + (r > 6 && c > 6 ? 60 : 0);
        inten.push(v);
        el(svg, 'rect', { x: px + c * cell, y: py + r * cell, width: cell, height: cell, fill: 'rgb(' + v + ',' + v + ',' + Math.round(v * 0.9) + ')', stroke: C.line, 'stroke-width': 0.5 });
      }
    }
    TX(svg, px + N * cell / 2, py + N * cell + 26, 'patch (w x h pixels)', { 'text-anchor': 'middle', fill: C.sub, 'font-size': 14 });
    // one anchored rectangle highlighting
    var hi = el(svg, 'rect', { x: px, y: py, width: cell * 5, height: cell * 4, fill: C.teal, opacity: 0 });
    var lbl = TX(svg, 340, 160, 'h_{i,j}(x,y) = 1 inside an anchored i x j rectangle', { fill: C.sub, 'font-size': 16, opacity: 0 });
    var lbl2 = TX(svg, 340, 200, 'all rectangle sums = x in R^m,  m = (wh)^2', { fill: C.ink, 'font-size': 17, opacity: 0 });
    var lbl3 = TX(svg, 340, 240, 'integral image: every rectangle sum in constant time', { fill: C.sub, 'font-size': 15, opacity: 0 });
    var lbl4 = TX(svg, 340, 290, 'a 20x20 patch alone gives  m = 160,000 responses', { fill: C.orange, 'font-size': 16, opacity: 0 });
    var lbl5 = TX(svg, 340, 322, 'multi-scale banks push m to 10^6 - 10^10', { fill: C.orange, 'font-size': 16, opacity: 0 });
    var t0 = 0;
    function update(dt) {
      t0 += dt;
      hi.setAttribute('opacity', 0.35 * clamp((t0 - 0.5) / 0.5, 0, 1));
      lbl.setAttribute('opacity', clamp((t0 - 0.7) / 0.5, 0, 1));
      lbl2.setAttribute('opacity', clamp((t0 - 1.5) / 0.5, 0, 1));
      lbl3.setAttribute('opacity', clamp((t0 - 2.3) / 0.5, 0, 1));
      lbl4.setAttribute('opacity', clamp((t0 - 3.1) / 0.5, 0, 1));
      lbl5.setAttribute('opacity', clamp((t0 - 3.9) / 0.5, 0, 1));
    }
    return update;
  });

  // ---- Scene 3: very sparse random projection ----
  step('Very sparse random projection: v = Rx with n = 50, only ~4 nonzeros per row of R', 'Built once, offline, data-independent: Johnson-Lindenstrauss keeps the distances, so nothing else is stored', function (svg, w, h) {
    // x vector column
    var xg = el(svg, 'g', {});
    TX(xg, 120, 100, 'x  (m entries)', { fill: C.sub, 'font-size': 15, 'text-anchor': 'middle' });
    var xcells = [];
    for (var i = 0; i < 12; i++) {
      var on = i % 3 !== 2;
      xcells.push(el(xg, 'rect', { x: 95, y: 115 + i * 22, width: 50, height: 18, fill: on ? C.grey : C.line, stroke: C.line }));
    }
    // R matrix grid with scattered nonzeros
    var rg = el(svg, 'g', {});
    TX(rg, 340, 100, 'R   (n x m, very sparse)', { fill: C.sub, 'font-size': 15, 'text-anchor': 'middle' });
    var nz = [];
    var rows = 8, cols = 14;
    var cellw = 20, cellh = 22;
    for (var r2 = 0; r2 < rows; r2++) {
      for (var c2 = 0; c2 < cols; c2++) {
        var isnz = ((r2 * 31 + c2 * 17) % 13) < 4;
        var cell = el(rg, 'rect', { x: 250 + c2 * cellw, y: 115 + r2 * cellh, width: cellw - 2, height: cellh - 2, fill: isnz ? C.blue : C.bg, stroke: C.line, 'stroke-width': 0.5, opacity: isnz ? 0 : 1 });
        if (isnz) nz.push(cell);
      }
    }
    var vcol = el(svg, 'g', {});
    TX(vcol, 620, 100, 'v = Rx  (n = 50)', { fill: C.sub, 'font-size': 15, 'text-anchor': 'middle' });
    var vcells = [];
    for (var k = 0; k < 8; k++) {
      vcells.push(el(vcol, 'rect', { x: 595, y: 115 + k * 22, width: 50, height: 18, fill: C.teal, opacity: 0, stroke: C.line }));
    }
    var facts = [];
    facts.push(TX(svg, 700, 160, 'nonzeros: +/- sqrt(s),  s = m/4', { fill: C.sub, 'font-size': 15, opacity: 0 }));
    facts.push(TX(svg, 700, 186, 'zeros with prob. 1 - 1/s', { fill: C.sub, 'font-size': 15, opacity: 0 }));
    facts.push(TX(svg, 700, 226, 'c <= 4 nonzeros per row', { fill: C.blue, 'font-size': 16, opacity: 0 }));
    facts.push(TX(svg, 700, 252, 'cost per frame: O(c n)', { fill: C.blue, 'font-size': 16, opacity: 0 }));
    facts.push(TX(svg, 700, 292, 'each v_i = generalized Haar-like', { fill: C.orange, 'font-size': 16, opacity: 0 }));
    facts.push(TX(svg, 700, 318, 'feature: relative intensity diff.', { fill: C.orange, 'font-size': 16, opacity: 0 }));
    var t0 = 0;
    function update(dt) {
      t0 += dt;
      for (var i2 = 0; i2 < nz.length; i2++) {
        nz[i2].setAttribute('opacity', clamp((t0 - 0.5 - i2 * 0.012) / 0.3, 0, 1));
      }
      for (var k2 = 0; k2 < vcells.length; k2++) {
        vcells[k2].setAttribute('opacity', clamp((t0 - 1.8 - k2 * 0.1) / 0.4, 0, 0.9));
      }
      for (var f = 0; f < facts.length; f++) {
        facts[f].setAttribute('opacity', clamp((t0 - 1.2 - f * 0.55) / 0.4, 0, 1));
      }
    }
    return update;
  });

  // ---- Scene 4: Gaussian naive Bayes per coordinate ----
  step('Each compressed coordinate is a Gaussian: naive Bayes scores target vs background', 'Diaconis-Freedman: random projections are almost Gaussian; the model is 4 scalars per coordinate', function (svg, w, h) {
    var gx = 160, gy = 110, gw = 280, gh = 200;
    el(svg, 'rect', { x: gx, y: gy, width: gw, height: gh, fill: C.bg, stroke: C.line });
    // axes
    el(svg, 'line', { x1: gx, y1: gy + gh, x2: gx + gw, y2: gy + gh, stroke: C.dim });
    el(svg, 'line', { x1: gx, y1: gy, x2: gx, y2: gy + gh, stroke: C.dim });
    function bellPath(cx, spread, color, dash) {
      var pts = [];
      for (var i = 0; i <= 40; i++) {
        var x = i / 40;
        var yv = Math.exp(-Math.pow((x - cx) / spread, 2) / 2);
        pts.push((gx + x * gw) + ',' + (gy + gh - yv * (gh - 20)));
      }
      var p = el(svg, 'path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: color, 'stroke-width': 2.5, opacity: 0 });
      if (dash) p.setAttribute('stroke-dasharray', '6 4');
      return p;
    }
    var g1 = bellPath(0.3, 0.11, C.red, false);
    var g0 = bellPath(0.72, 0.13, C.blue, true);
    var t1 = TX(svg, 500, 98, 'target  N(mu_1, sigma_1)', { fill: C.red, 'font-size': 15, opacity: 0 });
    var t0b = TX(svg, 500, 120, 'background  N(mu_0, sigma_0)', { fill: C.blue, 'font-size': 15, opacity: 0 });
    // sample markers
    var marks = [];
    var mxs = [0.22, 0.28, 0.35, 0.31, 0.4];
    for (var i = 0; i < mxs.length; i++) {
      marks.push(el(svg, 'circle', { cx: gx + mxs[i] * gw, cy: gy + gh - 8, r: 4, fill: C.red, opacity: 0 }));
    }
    TX(svg, gx + gw / 2, gy + gh + 26, 'v_i values of target samples', { 'text-anchor': 'middle', fill: C.dim, 'font-size': 13 });
    // right side: score formula + model size
    var r1 = TX(svg, 500, 140, 'H(v) = sum_i log p(v_i | y=1) / p(v_i | y=0)', { fill: C.ink, 'font-size': 17, opacity: 0 });
    var r2 = TX(svg, 500, 176, 'uniform priors -> plain sum of', { fill: C.sub, 'font-size': 15, opacity: 0 });
    var r3 = TX(svg, 500, 198, 'log-likelihood ratios', { fill: C.sub, 'font-size': 15, opacity: 0 });
    var r4 = TX(svg, 500, 244, 'n = 50 coordinates  ->', { fill: C.orange, 'font-size': 16, opacity: 0 });
    var r5 = TX(svg, 500, 268, 'the ENTIRE model is 200 numbers', { fill: C.orange, 'font-size': 16, opacity: 0 });
    var r6 = TX(svg, 500, 314, 'no template library,', { fill: C.teal, 'font-size': 16, opacity: 0 });
    var r7 = TX(svg, 500, 338, 'no matrix inversion', { fill: C.teal, 'font-size': 16, opacity: 0 });
    var all = [g1, g0, t1, t0b].concat(marks, [r1, r2, r3, r4, r5, r6, r7]);
    var t = 0;
    function update(dt) {
      t += dt;
      var seq = [g1, t1, g0, t0b, r1, r2, r3, r4, r5, r6, r7];
      for (var i2 = 0; i2 < seq.length; i2++) {
        seq[i2].setAttribute('opacity', clamp((t - 0.4 - i2 * 0.4) / 0.4, 0, 1));
      }
      for (var j = 0; j < marks.length; j++) {
        marks[j].setAttribute('opacity', clamp((t - 2.4 - j * 0.15) / 0.3, 0, 1));
      }
    }
    return update;
  });

  // ---- Scene 5: online sampling + Gaussian update ----
  step('Online update: sample positives near the best hit, negatives on an annulus, blend with lambda = 0.85', 'Sampling at the confident detection - not the old location - is what resists drift (Fig. 4)', function (svg, w, h) {
    var cx = 330, cy = 280;
    // detection point
    var hit = el(svg, 'circle', { cx: cx, cy: cy, r: 8, fill: C.teal });
    TX(svg, cx + 14, cy - 10, 'best detection l_t', { fill: C.teal, 'font-size': 14 });
    // alpha disk
    var disk = el(svg, 'circle', { cx: cx, cy: cy, r: 0, fill: C.red, opacity: 0 });
    // annulus (approx with two circles: outer filled, inner bg-filled)
    var outer = el(svg, 'circle', { cx: cx, cy: cy, r: 0, fill: C.blue, opacity: 0 });
    var inner = el(svg, 'circle', { cx: cx, cy: cy, r: 0, fill: C.bg, opacity: 0 });
    var la = TX(svg, cx + 130, cy - 120, 'positives:  ||l(z) - l_t|| < alpha = 4', { fill: C.red, 'font-size': 15, opacity: 0 });
    var lb = TX(svg, cx + 130, cy + 130, 'negatives:  8 = zeta < d < beta = 30', { fill: C.blue, 'font-size': 15, opacity: 0 });
    var lc = TX(svg, cx, cy + 190, '~45 positives, ~50 negatives per frame', { 'text-anchor': 'middle', fill: C.sub, 'font-size': 14, opacity: 0 });
    // update formulas right
    var f1 = TX(svg, 660, 150, 'mu_1 <- 0.85 mu_1', { fill: C.ink, 'font-size': 16, opacity: 0 });
    var f2 = TX(svg, 700, 174, '+ 0.15 mu_bar', { fill: C.ink, 'font-size': 16, opacity: 0 });
    var f3 = TX(svg, 660, 220, 'sigma_1 <- sqrt(', { fill: C.ink, 'font-size': 16, opacity: 0 });
    var f4 = TX(svg, 680, 244, '0.85 s^2 + 0.15 sb^2', { fill: C.ink, 'font-size': 16, opacity: 0 });
    var f5 = TX(svg, 700, 268, '+ 0.85*0.15 (mu-mu_bar)^2)', { fill: C.ink, 'font-size': 16, opacity: 0 });
    var f6 = TX(svg, 660, 320, 'scalar updates only:', { fill: C.orange, 'font-size': 15, opacity: 0 });
    var f7 = TX(svg, 660, 344, 'microseconds per frame', { fill: C.orange, 'font-size': 15, opacity: 0 });
    var t = 0;
    function update(dt) {
      t += dt;
      var pd = clamp((t - 0.5) / 0.8, 0, 1);
      disk.setAttribute('r', 40 * pd);
      disk.setAttribute('opacity', 0.3 * pd);
      la.setAttribute('opacity', clamp((t - 1.0) / 0.4, 0, 1));
      var po = clamp((t - 1.8) / 0.9, 0, 1);
      outer.setAttribute('r', 110 * po);
      outer.setAttribute('opacity', 0.22 * po);
      inner.setAttribute('r', 40 * po);
      lb.setAttribute('opacity', clamp((t - 2.5) / 0.4, 0, 1));
      lc.setAttribute('opacity', clamp((t - 3.0) / 0.4, 0, 1));
      var fs = [f1, f2, f3, f4, f5, f6, f7];
      for (var i = 0; i < fs.length; i++) {
        fs[i].setAttribute('opacity', clamp((t - 3.2 - i * 0.35) / 0.35, 0, 1));
      }
    }
    return update;
  });

  // ---- Scene 6: headline results ----
  step('Headline: average SR 84, CLE 10 px, 35.2 FPS on 20 challenging sequences', 'Out of 7 state-of-the-art trackers on 8270 frames - and the fastest of all', function (svg, w, h) {
    var data = [["CT", 84, C.teal], ["MILTrack", 69, C.blue], ["Struck", 64, C.blue], ["OAB", 52, C.grey], ["TLD", 49, C.grey], ["SemiB", 48, C.grey], ["l1-track", 46, C.grey], ["Frag", 31, C.grey]];
    var bars = [];
    var bw = 78, gap = 22, x0 = 90, base = 380, maxh = 230;
    for (var i = 0; i < data.length; i++) {
      var bx = x0 + i * (bw + gap);
      var hh = maxh * data[i][1] / 100;
      var bar = el(svg, 'rect', { x: bx, y: base, width: bw, height: 0, fill: data[i][2], rx: 3, opacity: data[i][0] === 'CT' ? 1 : 0.85 });
      var val = TX(svg, bx + bw / 2, base - 8, String(data[i][1]), { 'text-anchor': 'middle', fill: data[i][2], 'font-size': 17, 'font-weight': 'bold', opacity: 0 });
      TX(svg, bx + bw / 2, base + 24, data[i][0], { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      bars.push({ bar: bar, val: val, hh: hh, i: i });
    }
    var foot = TX(svg, 480, 462, 'CLE: CT 10 px vs 19 (MILTrack), 36 (Struck)   |   Speed: 35.2 FPS vs 10.5, 3.8, 0.01', { 'text-anchor': 'middle', fill: C.sub, 'font-size': 16, opacity: 0 });
    var foot2 = TX(svg, 480, 486, '3.5x faster than MILTrack, ~3500x faster than l1-track', { 'text-anchor': 'middle', fill: C.teal, 'font-size': 16, opacity: 0 });
    function update(dt) {
      update._t = (update._t || 0) + dt;
      var t2 = update._t;
      for (var k = 0; k < bars.length; k++) {
        var b = bars[k];
        var p = ease(clamp((t2 - 0.3 - b.i * 0.12) / 0.7, 0, 1));
        b.bar.setAttribute('height', b.hh * p);
        b.bar.setAttribute('y', base - b.hh * p);
        b.val.setAttribute('opacity', clamp((t2 - 0.8 - b.i * 0.12) / 0.3, 0, 1));
        b.val.setAttribute('y', base - b.hh * p - 8);
      }
      foot.setAttribute('opacity', clamp((t2 - 1.8) / 0.5, 0, 1));
      foot2.setAttribute('opacity', clamp((t2 - 2.4) / 0.5, 0, 1));
    }
    return update;
  });

  var DUR = 4.0, HOLD = 0.8; /* seconds of animation per scene, then pause */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 44, "REAL-TIME COMPRESSIVE TRACKING", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 70, "Detect in 50 random projections instead of 10^10 Haar features. Zhang, Zhang & Yang, ECCV 2012.", { "font-size": 15, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      if (typeof api === "function") api = { update: api };
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var ctlStyle = document.createElement("style");
    ctlStyle.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap}" +
      ".pwa-ctl button{min-height:44px;min-width:44px;padding:8px 16px;border-radius:10px;border:1px solid #2c3947;" +
      "background:#1a222c;color:#eef3f8;font-size:15px;cursor:pointer}" +
      ".pwa-ctl button:hover{background:#232e3b}" +
      ".pwa-nav{background:#1d4ed8!important;border-color:#2563eb!important}" +
      ".pwa-nav:hover{background:#2563eb!important}" +
      ".pwa-play{background:#0f766e!important;border-color:#14b8a6!important}" +
      ".pwa-play:hover{background:#115e59!important}" +
      ".pwa-cap{flex:1 1 240px;color:#9aa8b6;font-size:14px;min-width:200px}" +
      ".pwa-ind{color:#66737f;font-size:13px;font-variant-numeric:tabular-nums}";
    root.appendChild(ctlStyle);

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    var bPrev = document.createElement("button");
    bPrev.type = "button"; bPrev.className = "pwa-nav"; bPrev.textContent = "← Prev";
    var bPlay = document.createElement("button");
    bPlay.type = "button"; bPlay.className = "pwa-play"; bPlay.textContent = "Pause";
    var bNext = document.createElement("button");
    bNext.type = "button"; bNext.className = "pwa-nav"; bNext.textContent = "Next →";
    var capTx = document.createElement("span");
    capTx.className = "pwa-cap";
    var indTx = document.createElement("span");
    indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);

    var idx = 0, sec = 0, playing = true, last = null, raf = 0, settledFor = -1;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) {
      idx = clamp(qStep - 1, 0, scenes.length - 1);
      playing = false;
    } else if (reduced) {
      playing = false;
    }

    function render() {
      for (var i = 0; i < scenes.length; i++) {
        scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      }
      var sc = scenes[idx];
      if (!playing && settledFor !== idx) { sc.api.update(6.0); settledFor = idx; }
      footerTx.textContent = sc.footer;
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.title = playing ? "Pause" : "Play";
    }

    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = (ts - last) / 1000;
      last = ts;
      if (!playing) { render(); return; }
      sec += dt;
      if (sec >= DUR + HOLD) {
        sec = 0;
        idx = (idx + 1) % scenes.length;
        settledFor = -1;
      } else {
        scenes[idx].api.update(dt);
      }
      render();
    }

    bPrev.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; sec = 0; settledFor = -1; last = null; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; sec = 0; settledFor = -1; last = null; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (!playing) settledFor = -1; render(); };

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();
