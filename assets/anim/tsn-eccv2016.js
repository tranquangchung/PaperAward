/* DCGAN (arXiv 1511.06434, ICLR 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dcgan-iclr2016.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  // ---- Scene 1: dense vs sparse sampling ----
  step('Actions span seconds, but watching every frame is wasteful: TSN watches K snippets spread over the whole video.', 'THE PROBLEM', function (g) {
    var gA = S('g', {}, g);
    TX(gA, 60, 132, 'Dense sampling: every frame of a 25-frame clip', { fill: C.red, 'font-size': 16, 'font-weight': 700 });
    S('rect', { x: 60, y: 148, width: 840, height: 30, fill: C.line, stroke: C.sub, rx: 4 }, gA);
    for (var i = 0; i < 42; i++) {
      S('rect', { x: 64 + i * 20, y: 152, width: 14, height: 22, fill: C.dim, rx: 2 }, gA);
    }
    TX(gA, 60, 206, 'Memory blows up on long videos, so models stay shallow or clips stay short.', { fill: C.sub, 'font-size': 14 });
    var gB = S('g', {}, g);
    TX(gB, 60, 258, 'TSN: K = 3 segments, one random snippet per segment', { fill: C.teal, 'font-size': 16, 'font-weight': 700 });
    S('rect', { x: 60, y: 274, width: 280, height: 30, fill: 'none', stroke: C.sub, 'stroke-dasharray': '5 4', rx: 4 }, gB);
    S('rect', { x: 340, y: 274, width: 280, height: 30, fill: 'none', stroke: C.sub, 'stroke-dasharray': '5 4', rx: 4 }, gB);
    S('rect', { x: 620, y: 274, width: 280, height: 30, fill: 'none', stroke: C.sub, 'stroke-dasharray': '5 4', rx: 4 }, gB);
    var snip = [150, 430, 700];
    for (var k = 0; k < 3; k++) {
      S('rect', { x: snip[k], y: 270, width: 38, height: 38, fill: C.teal, rx: 4 }, gB);
      TX(gB, snip[k] + 19, 330, 'snippet ' + (k + 1), { fill: C.teal, 'font-size': 12, 'text-anchor': 'middle' });
    }
    TX(gB, 60, 372, '3 frames per video instead of 25+: sparse, uniform, and robust to one bad frame.', { fill: C.sub, 'font-size': 14 });
    TX(gB, 60, 398, 'The consensus over snippets sees a representative span of the action.', { fill: C.dim, 'font-size': 13 });
    return {
      update: function (t) {
        gA.setAttribute('opacity', ease(clamp(t * 2.4, 0, 1)));
        gB.setAttribute('opacity', ease(clamp(t * 2.4 - 0.9, 0, 1)));
      }
    };
  });

  // ---- Scene 2: architecture ----
  step('Every snippet goes through the same spatial and temporal ConvNets; scores fuse by segmental consensus (Eq. 1).', 'ARCHITECTURE', function (g) {
    var st = [];
    var s0 = S('g', {}, g); st.push(s0);
    S('rect', { x: 48, y: 150, width: 64, height: 150, fill: C.line, stroke: C.sub, rx: 4 }, s0);
    for (var i = 0; i < 5; i++) S('rect', { x: 54, y: 158 + i * 28, width: 52, height: 22, fill: C.dim, rx: 2 }, s0);
    TX(s0, 80, 322, 'video', { fill: C.dim, 'font-size': 12, 'text-anchor': 'middle' });
    var s1 = S('g', {}, g); st.push(s1);
    for (var k = 0; k < 3; k++) {
      S('rect', { x: 150, y: 140 + k * 70, width: 96, height: 52, fill: 'none', stroke: C.sub, 'stroke-dasharray': '4 4', rx: 4 }, s1);
      S('rect', { x: 178, y: 148 + k * 70, width: 40, height: 36, fill: C.teal, rx: 3 }, s1);
    }
    TX(s1, 198, 372, 'K segments', { fill: C.dim, 'font-size': 12, 'text-anchor': 'middle' });
    var s2 = S('g', {}, g); st.push(s2);
    arrow(s1, 250, 166, 300, 176, C.sub);
    arrow(s1, 250, 236, 300, 210, C.sub);
    arrow(s1, 250, 306, 300, 240, C.sub);
    S('rect', { x: 304, y: 150, width: 170, height: 56, fill: 'none', stroke: C.teal, 'stroke-width': 2, rx: 6 }, s2);
    TX(s2, 389, 172, 'Spatial ConvNet', { fill: C.teal, 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle' });
    TX(s2, 389, 192, 'RGB frame', { fill: C.sub, 'font-size': 12, 'text-anchor': 'middle' });
    S('rect', { x: 304, y: 240, width: 170, height: 56, fill: 'none', stroke: C.blue, 'stroke-width': 2, rx: 6 }, s2);
    TX(s2, 389, 262, 'Temporal ConvNet', { fill: C.blue, 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle' });
    TX(s2, 389, 282, 'flow stack', { fill: C.sub, 'font-size': 12, 'text-anchor': 'middle' });
    TX(s2, 389, 330, 'shared weights W', { fill: C.dim, 'font-size': 12, 'text-anchor': 'middle' });
    var s3 = S('g', {}, g); st.push(s3);
    arrow(s2, 478, 178, 540, 200, C.sub);
    arrow(s2, 478, 268, 540, 240, C.sub);
    S('rect', { x: 544, y: 176, width: 130, height: 88, fill: C.line, stroke: C.orange, rx: 6 }, s3);
    TX(s3, 609, 208, 'class scores', { fill: C.orange, 'font-size': 13, 'font-weight': 700, 'text-anchor': 'middle' });
    TX(s3, 609, 230, 'F(Tk; W)', { fill: C.ink, 'font-size': 15, 'text-anchor': 'middle' });
    var s4 = S('g', {}, g); st.push(s4);
    arrow(s3, 678, 220, 730, 220, C.teal);
    S('rect', { x: 734, y: 176, width: 160, height: 88, fill: 'none', stroke: C.teal, 'stroke-width': 2, rx: 6 }, s4);
    TX(s4, 814, 208, 'segmental', { fill: C.teal, 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle' });
    TX(s4, 814, 228, 'consensus G', { fill: C.teal, 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle' });
    TX(s4, 814, 250, 'average pooling', { fill: C.sub, 'font-size': 12, 'text-anchor': 'middle' });
    TX(g, 60, 420, 'Eq. 1:  TSN = H( G( F(T1; W), ..., F(TK; W) ) ),  H = softmax', { fill: C.ink, 'font-size': 15 });
    TX(g, 60, 448, 'One shared model scores every snippet; only the fusion changes the prediction.', { fill: C.dim, 'font-size': 13 });
    return {
      update: function (t) {
        for (var i = 0; i < st.length; i++) st[i].setAttribute('opacity', ease(clamp(t * 2.6 - i * 0.45, 0, 1)));
      }
    };
  });

  // ---- Scene 3: segmental consensus + loss ----
  step('Snippet scores for one class are averaged into the consensus; the loss lives on the consensus, not the snippets.', 'SEGMENTAL CONSENSUS', function (g) {
    var gA = S('g', {}, g);
    var vals = [0.42, 0.61, 0.35];
    for (var i = 0; i < 3; i++) {
      var x = 80 + i * 150;
      S('rect', { x: x, y: 150, width: 90, height: 150, fill: 'none', stroke: C.sub, rx: 4 }, gA);
      var h = vals[i] * 130;
      S('rect', { x: x + 25, y: 296 - h, width: 40, height: h, fill: C.blue, rx: 3 }, gA);
      TX(gA, x + 45, 296 - h - 8, vals[i].toFixed(2), { fill: C.ink, 'font-size': 14, 'text-anchor': 'middle' });
      TX(gA, x + 45, 322, 'snippet ' + (i + 1), { fill: C.dim, 'font-size': 12, 'text-anchor': 'middle' });
    }
    TX(gA, 80, 132, 'P(High Jump | Tk)', { fill: C.sub, 'font-size': 14 });
    var gB = S('g', {}, g);
    arrow(gA, 478, 220, 590, 220, C.teal);
    var avg = (vals[0] + vals[1] + vals[2]) / 3;
    S('rect', { x: 594, y: 170, width: 120, height: 100, fill: 'none', stroke: C.teal, 'stroke-width': 2, rx: 6 }, gB);
    TX(gB, 654, 210, 'G =', { fill: C.teal, 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle' });
    TX(gB, 654, 238, avg.toFixed(2), { fill: C.ink, 'font-size': 22, 'font-weight': 800, 'text-anchor': 'middle' });
    TX(gB, 654, 292, 'mean of 3', { fill: C.dim, 'font-size': 12, 'text-anchor': 'middle' });
    arrow(gB, 718, 220, 780, 220, C.teal);
    S('rect', { x: 784, y: 186, width: 130, height: 68, fill: C.teal, rx: 8 }, gB);
    TX(gB, 849, 214, 'High Jump', { fill: '#06281e', 'font-size': 15, 'font-weight': 800, 'text-anchor': 'middle' });
    TX(gB, 849, 236, 'prediction', { fill: '#06281e', 'font-size': 12, 'text-anchor': 'middle' });
    TX(gB, 60, 372, 'Eq. 2:  L(y, G) = - sum_c y_c log G_c     (cross-entropy on the consensus)', { fill: C.ink, 'font-size': 15 });
    TX(gB, 60, 400, 'Eq. 3: the chain rule sends each snippet a slice of the same gradient - no per-snippet labels needed.', { fill: C.sub, 'font-size': 14 });
    TX(gB, 60, 428, 'Average pooling beat max (91.6%) and weighted average (92.4%) on UCF101 split 1.', { fill: C.dim, 'font-size': 13 });
    return {
      update: function (t) {
        gA.setAttribute('opacity', ease(clamp(t * 2.6, 0, 1)));
        gB.setAttribute('opacity', ease(clamp(t * 2.6 - 0.8, 0, 1)));
      }
    };
  });

  // ---- Scene 4: good practices ----
  step('Three fixes make deep two-stream nets train on small video sets: cross-modality pre-training, partial BN, dropout.', 'GOOD PRACTICES', function (g) {
    var cards = [];
    var defs = [
      { x: 60, t: 'Cross-modality', t2: 'pre-training', c: C.blue, l1: 'RGB conv1 weights', l2: 'averaged -> flow init', n: 'temporal 81.7 -> 86.6' },
      { x: 350, t: 'Partial BN', t2: 'statistics', c: C.orange, l1: 'freeze BN stats', l2: 'except first layer', n: 'flow stats bias small sets' },
      { x: 640, t: 'Extra dropout', t2: 'after pooling', c: C.violet, l1: 'ratio 0.8 spatial', l2: '0.7 temporal', n: 'fights over-fitting' }
    ];
    for (var i = 0; i < 3; i++) {
      var d = defs[i];
      var cg = S('g', {}, g); cards.push(cg);
      S('rect', { x: d.x, y: 140, width: 260, height: 190, fill: C.line, stroke: d.c, 'stroke-width': 2, rx: 8 }, cg);
      TX(cg, d.x + 130, 176, d.t, { fill: d.c, 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle' });
      TX(cg, d.x + 130, 200, d.t2, { fill: d.c, 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle' });
      TX(cg, d.x + 130, 240, d.l1, { fill: C.ink, 'font-size': 14, 'text-anchor': 'middle' });
      TX(cg, d.x + 130, 262, d.l2, { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle' });
      TX(cg, d.x + 130, 300, d.n, { fill: C.dim, 'font-size': 12, 'text-anchor': 'middle' });
    }
    TX(g, 60, 380, 'Stacked on BN-Inception, the three practices take UCF101 split 1 from 90.0% to 93.5% (Table 5).', { fill: C.ink, 'font-size': 15 });
    TX(g, 60, 410, 'Drop RGB difference: unstable across datasets; flow + warped flow + RGB wins (92.3% vs 91.7%).', { fill: C.sub, 'font-size': 14 });
    return {
      update: function (t) {
        for (var i = 0; i < cards.length; i++) cards[i].setAttribute('opacity', ease(clamp(t * 2.6 - i * 0.5, 0, 1)));
      }
    };
  });

  // ---- Scene 5: component ablation bars ----
  step('Each component adds accuracy on UCF101 split 1 with a BN-Inception backbone; TSN on top adds the last 1.5 points.', 'ABLATIONS', function (g) {
    var data = [
      { n: 'two-stream', v: 90.0, c: C.dim },
      { n: '+ cross-pretrain', v: 91.5, c: C.blue },
      { n: '+ partial BN', v: 92.0, c: C.orange },
      { n: '+ TSN', v: 93.5, c: C.teal }
    ];
    var bars = [];
    var gA = S('g', {}, g);
    for (var i = 0; i < 4; i++) {
      var x = 100 + i * 210;
      var h = (data[i].v - 88) * 40;
      var rect = S('rect', { x: x, y: 400 - h, width: 120, height: h, fill: data[i].c, rx: 4 }, gA);
      var vt = TX(gA, x + 60, 400 - h - 10, data[i].v.toFixed(1), { fill: C.ink, 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle' });
      bars.push({ rect: rect, vt: vt, H: h });
      TX(gA, x + 60, 424, data[i].n, { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle' });
    }
    S('line', { x1: 70, y1: 400, x2: 900, y2: 400, stroke: C.line, 'stroke-width': 2 }, gA);
    TX(gA, 60, 140, 'UCF101 split 1, BN-Inception backbone', { fill: C.sub, 'font-size': 15 });
    TX(gA, 60, 170, 'Consensus aggregation: average 93.5 > weighted 92.4 > max 91.6 (Table 3).', { fill: C.dim, 'font-size': 13 });
    return {
      update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var u = ease(clamp(t * 2.2 - i * 0.35, 0, 1));
          var h = bars[i].H * u;
          bars[i].rect.setAttribute('y', 400 - h);
          bars[i].rect.setAttribute('height', h);
          bars[i].vt.setAttribute('y', 400 - h - 10);
          bars[i].vt.setAttribute('opacity', u);
        }
      }
    };
  });

  // ---- Scene 6: headline results ----
  step('TSN reaches state-of-the-art on both benchmarks: 94.2% on UCF101 and 69.4% on HMDB51, three modalities.', 'HEADLINE RESULT', function (g) {
    var uc = [
      { n: 'C3D', v: 85.2 }, { n: '2-stream', v: 88.0 }, { n: 'LTC', v: 91.7 }, { n: 'KVMF', v: 93.1 }, { n: 'TSN', v: 94.2 }
    ];
    var hm = [
      { n: '2-stream', v: 59.4 }, { n: 'TDD', v: 63.2 }, { n: 'KVMF', v: 63.3 }, { n: 'LTC', v: 64.8 }, { n: 'TSN', v: 69.4 }
    ];
    var panels = [
      { d: uc, x0: 70, lo: 80, t: 'UCF101 top-1' },
      { d: hm, x0: 540, lo: 55, t: 'HMDB51 top-1' }
    ];
    var bars = [];
    for (var p = 0; p < 2; p++) {
      var P = panels[p];
      TX(g, P.x0, 132, P.t, { fill: C.sub, 'font-size': 15, 'font-weight': 700 });
      for (var i = 0; i < 5; i++) {
        var x = P.x0 + i * 82;
        var last = i === 4;
        var h = (P.d[i].v - P.lo) * 12;
        var bg = S('g', {}, g); bars.push(bg);
        S('rect', { x: x, y: 380 - h, width: 56, height: h, fill: last ? C.teal : C.line, stroke: last ? C.teal : C.sub, rx: 4 }, bg);
        TX(bg, x + 28, 380 - h - 8, P.d[i].v.toFixed(1), { fill: last ? C.teal : C.ink, 'font-size': 13, 'font-weight': last ? 800 : 400, 'text-anchor': 'middle' });
        TX(bg, x + 28, 398, P.d[i].n, { fill: last ? C.teal : C.dim, 'font-size': 11, 'text-anchor': 'middle' });
      }
      S('line', { x1: P.x0 - 10, y1: 380, x2: P.x0 + 410, y2: 380, stroke: C.line, 'stroke-width': 2 }, g);
    }
    var counters = makeCounters(g, [
      { x: 300, c: C.teal, label: 'UCF101 split 1' },
      { x: 720, c: C.teal, label: 'HMDB51 split 1' }
    ]);
    TX(g, 60, 108, '+1.1% UCF101, +3.9% HMDB51 over the previous best (Table 6).', { fill: C.sub, 'font-size': 14 });
    return {
      update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          bars[i].setAttribute('opacity', ease(clamp(t * 2.4 - i * 0.12, 0, 1)));
        }
        var u = ease(clamp(t * 1.6, 0, 1));
        counters.set([(94.2 * u).toFixed(1) + '%', (69.4 * u).toFixed(1) + '%']);
      }
    };
  });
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
    TX(svg, 40, 54, "TSN: sparse snippets, video-level consensus", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Sample K snippets per video, score with a shared ConvNet, average the scores into one prediction.",
      { "font-size": 17, fill: C.sub });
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