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
  // ---- Scene 1: pairwise vs one pass ----
  step('Pairwise pipelines reconstruct 100 images as dozens of pairs plus global alignment; Fast3R eats them all at once.', 'THE PROBLEM', function (g) {
    TX(g, 60, 128, 'Pairwise (DUSt3R, MASt3R):', { fill: C.red, 'font-size': 17, 'font-weight': 700 });
    var gA = S('g', {}, g);
    for (var i = 0; i < 6; i++) {
      S('rect', { x: 60 + i * 78, y: 145, width: 56, height: 40, fill: C.line, stroke: C.sub, 'stroke-width': 1, rx: 4 }, gA);
      TX(gA, 88 + i * 78, 170, 'I' + (i + 1), { fill: C.ink, 'font-size': 14, 'text-anchor': 'middle' });
    }
    for (var a = 0; a < 5; a++) {
      arrow(gA, 116 + a * 78, 165, 138 + a * 78, 165, C.red);
      arrow(gA, 116 + a * 78, 198, 272 + a * 12, 198, C.dim);
    }
    TX(gA, 60, 226, '15+ pairs, then a costly global alignment step', { fill: C.sub, 'font-size': 14 });
    var gB = S('g', {}, g);
    TX(gB, 60, 268, 'Fast3R: one forward pass', { fill: C.teal, 'font-size': 17, 'font-weight': 700 });
    for (var j = 0; j < 6; j++) {
      S('rect', { x: 60 + j * 78, y: 285, width: 56, height: 40, fill: C.line, stroke: C.sub, 'stroke-width': 1, rx: 4 }, gB);
      TX(gB, 88 + j * 78, 310, 'I' + (j + 1), { fill: C.ink, 'font-size': 14, 'text-anchor': 'middle' });
    }
    arrow(gB, 540, 305, 640, 305, C.teal);
    S('rect', { x: 648, y: 272, width: 200, height: 66, fill: C.teal, rx: 8 }, gB);
    TX(gB, 748, 300, 'points + cameras', { fill: '#06281e', 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle' });
    TX(gB, 748, 322, 'for every view', { fill: '#06281e', 'font-size': 13, 'text-anchor': 'middle' });
    TX(gB, 60, 372, 'No pairs, no alignment: the model sees all views through all-to-all attention.', { fill: C.sub, 'font-size': 14 });
    return {
      update: function (t) {
        gA.setAttribute('opacity', ease(clamp(t * 2.4, 0, 1)));
        gB.setAttribute('opacity', ease(clamp(t * 2.4 - 0.9, 0, 1)));
      }
    };
  });

  // ---- Scene 2: architecture pipeline ----
  step('Shared ViT encoder per view, index embeddings, one fusion Transformer, two DPT heads: global frame plus per-view points.', 'ARCHITECTURE', function (g) {
    var stages = [];
    var s0 = S('g', {}, g); stages.push(s0);
    for (var i = 0; i < 4; i++) {
      S('rect', { x: 40, y: 130 + i * 62, width: 62, height: 46, fill: C.line, stroke: C.sub, rx: 4 }, s0);
      TX(s0, 71, 158 + i * 62, 'I' + (i + 1), { fill: C.ink, 'font-size': 14, 'text-anchor': 'middle' });
    }
    TX(s0, 71, 400, 'N views', { fill: C.dim, 'font-size': 13, 'text-anchor': 'middle' });
    var s1 = S('g', {}, g); stages.push(s1);
    S('rect', { x: 150, y: 130, width: 96, height: 240, fill: 'none', stroke: C.blue, 'stroke-width': 2, rx: 6 }, s1);
    TX(s1, 198, 240, 'ViT', { fill: C.blue, 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle' });
    TX(s1, 198, 262, 'encoder', { fill: C.blue, 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle' });
    TX(s1, 198, 392, 'shared', { fill: C.dim, 'font-size': 12, 'text-anchor': 'middle' });
    var s2 = S('g', {}, g); stages.push(s2);
    for (var k = 0; k < 3; k++) {
      S('rect', { x: 276, y: 150 + k * 70, width: 52, height: 44, fill: 'none', stroke: C.violet, rx: 4 }, s2);
      for (var c = 0; c < 3; c++) S('rect', { x: 284 + c * 14, y: 158 + k * 70, width: 10, height: 28, fill: C.violet }, s2);
    }
    TX(s2, 302, 392, '+ idx emb.', { fill: C.violet, 'font-size': 12, 'text-anchor': 'middle' });
    var s3 = S('g', {}, g); stages.push(s3);
    S('rect', { x: 360, y: 118, width: 116, height: 264, fill: 'none', stroke: C.orange, 'stroke-width': 2, rx: 6 }, s3);
    TX(s3, 418, 230, 'Fusion', { fill: C.orange, 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle' });
    TX(s3, 418, 252, 'Transformer', { fill: C.orange, 'font-size': 16, 'font-weight': 700, 'text-anchor': 'middle' });
    TX(s3, 418, 276, 'all-to-all', { fill: C.sub, 'font-size': 12, 'text-anchor': 'middle' });
    var s4 = S('g', {}, g); stages.push(s4);
    S('rect', { x: 520, y: 130, width: 118, height: 84, fill: 'none', stroke: C.teal, 'stroke-width': 2, rx: 6 }, s4);
    TX(s4, 579, 162, 'Global DPT', { fill: C.teal, 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle' });
    TX(s4, 579, 182, 'head', { fill: C.teal, 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle' });
    S('rect', { x: 520, y: 268, width: 118, height: 84, fill: 'none', stroke: C.blue, 'stroke-width': 2, rx: 6 }, s4);
    TX(s4, 579, 300, 'Local DPT', { fill: C.blue, 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle' });
    TX(s4, 579, 320, 'head', { fill: C.blue, 'font-size': 14, 'font-weight': 700, 'text-anchor': 'middle' });
    var s5 = S('g', {}, g); stages.push(s5);
    S('rect', { x: 680, y: 130, width: 150, height: 84, fill: C.teal, rx: 8 }, s5);
    TX(s5, 755, 162, 'X^G, \u03A3^G', { fill: '#06281e', 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle' });
    TX(s5, 755, 186, 'scene frame', { fill: '#06281e', 'font-size': 12, 'text-anchor': 'middle' });
    S('rect', { x: 680, y: 268, width: 150, height: 84, fill: C.blue, rx: 8 }, s5);
    TX(s5, 755, 300, 'X^L, \u03A3^L', { fill: '#0a1a2e', 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle' });
    TX(s5, 755, 324, 'per view', { fill: '#0a1a2e', 'font-size': 12, 'text-anchor': 'middle' });
    TX(s5, 866, 240, '+ pose', { fill: C.dim, 'font-size': 13, 'text-anchor': 'middle' });
    TX(s5, 866, 258, 'via PnP', { fill: C.dim, 'font-size': 13, 'text-anchor': 'middle' });
    arrow(s1, 106, 250, 146, 250, C.sub);
    arrow(s2, 250, 250, 272, 250, C.sub);
    arrow(s3, 332, 250, 356, 250, C.sub);
    arrow(s4, 480, 172, 516, 172, C.sub);
    arrow(s4, 480, 310, 516, 310, C.sub);
    arrow(s5, 642, 172, 676, 172, C.sub);
    arrow(s5, 642, 310, 676, 310, C.sub);
    return {
      update: function (t) {
        for (var i = 0; i < stages.length; i++) {
          stages[i].setAttribute('opacity', ease(clamp(t * 2.6 - i * 0.28, 0, 1)));
        }
      }
    };
  });

  // ---- Scene 3: index embeddings + position interpolation ----
  step('Index embeddings with sampled positions let a model trained on 20 views run on 1000+ without a loss spike.', 'INDEX EMBEDDINGS', function (g) {
    TX(g, 60, 130, 'Train: N = 20 views', { fill: C.ink, 'font-size': 16, 'font-weight': 700 });
    for (var i = 0; i < 20; i++) {
      S('rect', { x: 60 + (i % 10) * 22, y: 145 + Math.floor(i / 10) * 22, width: 16, height: 16, fill: C.violet, rx: 3 }, g);
    }
    arrow(g, 300, 165, 372, 165, C.sub);
    TX(g, 336, 152, 'interpolate', { fill: C.sub, 'font-size': 12, 'text-anchor': 'middle' });
    TX(g, 392, 130, 'Test: N′ = 1000+ views', { fill: C.ink, 'font-size': 16, 'font-weight': 700 });
    var dots = S('g', {}, g);
    for (var r = 0; r < 5; r++) {
      for (var q = 0; q < 20; q++) {
        S('rect', { x: 392 + q * 11, y: 145 + r * 11, width: 7, height: 7, fill: C.violet, rx: 1 }, dots);
      }
    }
    var rows = S('g', {}, g);
    TX(rows, 60, 246, 'Pointmap loss at 24 test views:', { fill: C.sub, 'font-size': 15 });
    var b1 = S('rect', { x: 120, y: 270, width: 70, height: 100, fill: C.red, rx: 4 }, rows);
    var b2 = S('rect', { x: 250, y: 362, width: 70, height: 8, fill: C.teal, rx: 4 }, rows);
    var t1 = TX(rows, 155, 262, '0.324', { fill: C.red, 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle' });
    var t2 = TX(rows, 285, 354, '0.031', { fill: C.teal, 'font-size': 16, 'font-weight': 800, 'text-anchor': 'middle' });
    TX(rows, 155, 444, 'no PE sampling', { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle' });
    TX(rows, 285, 444, 'with sampling', { fill: C.sub, 'font-size': 13, 'text-anchor': 'middle' });
    TX(rows, 400, 300, 'Training with random index positions keeps', { fill: C.sub, 'font-size': 14 });
    TX(rows, 400, 322, 'accuracy flat at 6x more views (Fig. 8).', { fill: C.sub, 'font-size': 14 });
    return {
      update: function (t) {
        dots.setAttribute('opacity', ease(clamp(t * 2.6 - 0.5, 0, 1)));
        rows.setAttribute('opacity', ease(clamp(t * 2.6 - 1.0, 0, 1)));
        var gr = ease(clamp(t * 2.6 - 1.2, 0, 1));
        b1.setAttribute('height', 8 + 92 * gr);
        b1.setAttribute('y', 420 - (8 + 92 * gr));
        b2.setAttribute('height', 4 + 6 * gr);
        b2.setAttribute('y', 420 - (4 + 6 * gr));
        t1.setAttribute('y', 412 - (8 + 92 * gr) - 6);
        t2.setAttribute('y', 412 - (4 + 6 * gr) - 6);
      }
    };
  });
  // ---- Scene 4: confidence-weighted loss ----
  step('Every point carries a learned confidence: the loss weights each point by Sigma+ = 1 + exp(Sigma), so outliers fade out.', 'THE LOSS', function (g) {
    TX(g, 60, 132, 'L_X = 1/|X| . sum_x [ Sigma+ . || Xhat/z - X/z ||^2 + alpha . log(Sigma+) ]', { fill: C.ink, 'font-size': 17, 'font-weight': 700 });
    TX(g, 60, 162, 'Sigma+ = 1 + exp(Sigmahat)   <- learned per-point confidence', { fill: C.teal, 'font-size': 15 });
    TX(g, 60, 186, 'z normalizes scene scale, so the loss is scale-invariant (Eq. 2).', { fill: C.sub, 'font-size': 13 });
    var good = S('g', {}, g);
    var pts = [[140, 320], [200, 280], [260, 340], [320, 300], [180, 380], [380, 360], [240, 420], [300, 240], [420, 300], [160, 250]];
    for (var i = 0; i < pts.length; i++) {
      S('circle', { cx: pts[i][0], cy: pts[i][1], r: 9, fill: C.teal }, good);
    }
    TX(good, 250, 460, 'confident: Sigma+ large, full weight', { fill: C.teal, 'font-size': 13, 'text-anchor': 'middle' });
    var bad = S('g', {}, g);
    var noise = [[520, 260], [560, 330], [600, 280], [540, 400], [640, 360], [680, 250]];
    for (var j = 0; j < noise.length; j++) {
      S('circle', { cx: noise[j][0], cy: noise[j][1], r: 5, fill: C.red }, bad);
    }
    TX(bad, 640, 460, 'outliers: Sigma+ ~ 1, down-weighted', { fill: C.red, 'font-size': 13, 'text-anchor': 'middle' });
    TX(g, 780, 300, 'Confidence makes', { fill: C.sub, 'font-size': 14, 'text-anchor': 'middle' });
    TX(g, 780, 322, 'bad pixels cheap', { fill: C.sub, 'font-size': 14, 'text-anchor': 'middle' });
    return {
      update: function (t) {
        bad.setAttribute('opacity', 1 - 0.65 * ease(clamp(t * 2.2 - 0.7, 0, 1)));
        good.setAttribute('opacity', ease(clamp(t * 2.6, 0, 1)));
      }
    };
  });

  // ---- Scene 5: scalability (Table 2) ----
  step('On one A100, Fast3R stays linear-ish while DUSt3R runs out of memory past 32 views (Table 2).', 'SCALING', function (g) {
    var views = [2, 8, 32, 320, 800, 1500];
    var f3 = [0.065, 0.122, 0.509, 15.9, 89.6, 308.9];
    var du = [0.092, 8.386, 129.0, null, null, null];
    TX(g, 60, 128, 'Seconds per pass, one A100, 512x384 images', { fill: C.ink, 'font-size': 16, 'font-weight': 700 });
    var base = 400, bars = [];
    for (var i = 0; i < 6; i++) {
      var x = 90 + i * 140;
      var hf = 16 + 96 * Math.log10(1 + f3[i]) / Math.log10(310);
      var bf = S('rect', { x: x, y: base, width: 34, height: 0, fill: C.teal, rx: 3 }, g);
      bars.push([bf, hf, 0]);
      TX(g, x + 17, base - hf - 6, f3[i] < 1 ? f3[i].toFixed(2) : f3[i].toFixed(1), { fill: C.teal, 'font-size': 12, 'text-anchor': 'middle' });
      if (du[i] !== null) {
        var hd = 16 + 96 * Math.log10(1 + du[i]) / Math.log10(310);
        var bd = S('rect', { x: x + 40, y: base, width: 34, height: 0, fill: C.red, rx: 3 }, g);
        bars.push([bd, hd, 0]);
        TX(g, x + 57, base - hd - 6, du[i] < 1 ? du[i].toFixed(2) : du[i].toFixed(1), { fill: C.red, 'font-size': 12, 'text-anchor': 'middle' });
      } else {
        TX(g, x + 57, base - 14, 'OOM', { fill: C.red, 'font-size': 14, 'font-weight': 800, 'text-anchor': 'middle' });
      }
      TX(g, x + 37, 424, String(views[i]), { fill: C.sub, 'font-size': 14, 'text-anchor': 'middle' });
    }
    TX(g, 90, 452, 'views ->', { fill: C.dim, 'font-size': 13 });
    S('rect', { x: 700, y: 140, width: 16, height: 16, fill: C.teal, rx: 3 }, g);
    TX(g, 724, 153, 'Fast3R', { fill: C.sub, 'font-size': 14 });
    S('rect', { x: 700, y: 168, width: 16, height: 16, fill: C.red, rx: 3 }, g);
    TX(g, 724, 181, 'DUSt3R (pairs)', { fill: C.sub, 'font-size': 14 });
    return {
      update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var gr = ease(clamp(t * 2.6 - i * 0.12, 0, 1));
          bars[i][0].setAttribute('height', bars[i][1] * gr);
          bars[i][0].setAttribute('y', base - bars[i][1] * gr);
        }
      }
    };
  });

  // ---- Scene 6: headline result ----
  step('251 FPS reconstruction, 1500 views in a single pass, 320x faster than DUSt3R at matching pose accuracy.', 'THE RESULT', function (g) {
    var chips = [
      ['CO3D RRA@15', '96.2', C.teal],
      ['CO3D RTA@15', '81.6', C.blue],
      ['CO3D mAA(30)', '75.0', C.violet],
      ['RE10K mAA(30)', '72.7', C.orange]
    ];
    for (var i = 0; i < 4; i++) {
      var x = 70 + i * 215;
      S('rect', { x: x, y: 130, width: 190, height: 76, fill: 'none', stroke: chips[i][2], 'stroke-width': 2, rx: 8 }, g);
      TX(g, x + 95, 160, chips[i][0], { fill: C.sub, 'font-size': 14, 'text-anchor': 'middle' });
      TX(g, x + 95, 190, chips[i][1], { fill: chips[i][2], 'font-size': 26, 'font-weight': 800, 'text-anchor': 'middle' });
    }
    TX(g, 480, 250, 'One pass. No pairs. No global alignment. Up to 1500 unordered views.', { fill: C.ink, 'font-size': 17, 'font-weight': 700, 'text-anchor': 'middle' });
    TX(g, 480, 280, 'Poses from RANSAC-PnP, then ICP glues local points into the global frame.', { fill: C.sub, 'font-size': 14, 'text-anchor': 'middle' });
    var cnt = makeCounters(g, [
      { x: 200, c: C.teal, label: 'recon FPS @108 views' },
      { x: 480, c: C.blue, label: 'views, one pass' },
      { x: 760, c: C.orange, label: 'faster than DUSt3R' }
    ]);
    return {
      update: function (t) {
        if (t > 0.3) cnt.set(['251.1', '1500', '320x']);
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
    TX(svg, 40, 54, "Fast3R: 1000+ views in one forward pass", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A Transformer that predicts cameras and 3D points for every unordered view simultaneously.",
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