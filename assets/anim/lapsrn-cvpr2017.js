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
// ---- scenes for lapsrn-cvpr2017 ----
step('One network, three doublings', 'An 8x LapSRN is a cascade of log2(8)=3 level pairs; every intermediate is a usable SR image.', function (g) {
  var note = TX(g, 60, 132, '8x = three 2x doublings in ONE feed-forward pass', {fill: C.ink, 'font-size': 22, 'font-weight': 700});
  var note2 = TX(g, 60, 160, 'residuals are predicted at the coarse resolution of each level', {fill: C.sub, 'font-size': 16});
  var panels = [
    {x: 60,  y: 380, w: 40,  h: 30,  lab: 'LR input'},
    {x: 130, y: 350, w: 80,  h: 60,  lab: 'level 1 -> 2x'},
    {x: 250, y: 290, w: 160, h: 120, lab: 'level 2 -> 4x'},
    {x: 450, y: 170, w: 320, h: 240, lab: 'level 3 -> 8x'}
  ];
  var gs = [];
  for (var i = 0; i < panels.length; i++) {
    var p = panels[i];
    var gp = S('g', {}, g);
    S('rect', {x: p.x, y: p.y, width: p.w, height: p.h, fill: '#16202b', stroke: C.teal, 'stroke-width': 2}, gp);
    TX(gp, p.x + p.w / 2, p.y + p.h + 26, p.lab, {fill: C.sub, 'font-size': 15, 'text-anchor': 'middle'});
    gs.push(gp);
  }
  var ga = S('g', {}, g);
  arrow(ga, 104, 396, 126, 386, C.orange);
  arrow(ga, 214, 382, 246, 362, C.orange);
  arrow(ga, 414, 352, 446, 322, C.orange);
  TX(ga, 104, 372, 'x2', {fill: C.orange, 'font-size': 14});
  TX(ga, 214, 356, 'x2', {fill: C.orange, 'font-size': 14});
  TX(ga, 414, 326, 'x2', {fill: C.orange, 'font-size': 14});
  return {update: function (t) {
    note.setAttribute('opacity', ease(clamp(t * 3.2, 0, 1)));
    note2.setAttribute('opacity', ease(clamp(t * 3.2 - 0.3, 0, 1)));
    for (var i = 0; i < gs.length; i++) gs[i].setAttribute('opacity', ease(clamp(t * 3.2 - 0.5 - i * 0.35, 0, 1)));
    ga.setAttribute('opacity', ease(clamp(t * 3.2 - 1.6, 0, 1)));
  }};
});

step('Two branches per level', 'Feature branch extracts context at coarse resolution; reconstruction branch upsamples and adds the residual.', function (g) {
  var ga = S('g', {}, g);
  TX(ga, 70, 132, 'FEATURE EXTRACTION BRANCH (coarse resolution)', {fill: C.blue, 'font-size': 16, 'font-weight': 700});
  box(ga, 70, 150, 100, 64, C.line, 'x_s', 16);
  box(ga, 210, 150, 200, 64, C.line, 'd conv layers', 16);
  box(ga, 450, 150, 180, 64, C.line, 'transposed conv x2', 15);
  box(ga, 680, 150, 120, 64, C.teal, 'r_s', 18);
  arrow(ga, 172, 182, 206, 182, C.sub);
  arrow(ga, 412, 182, 446, 182, C.sub);
  arrow(ga, 632, 182, 676, 182, C.sub);
  var gb = S('g', {}, g);
  TX(gb, 70, 292, 'IMAGE RECONSTRUCTION BRANCH', {fill: C.blue, 'font-size': 16, 'font-weight': 700});
  box(gb, 70, 310, 100, 64, C.line, 'x_s', 16);
  box(gb, 210, 310, 200, 64, C.line, 'transposed conv x2', 15);
  TX(gb, 310, 398, 'bilinear init', {fill: C.dim, 'font-size': 13, 'text-anchor': 'middle'});
  S('circle', {cx: 470, cy: 342, r: 20, fill: 'none', stroke: C.teal, 'stroke-width': 2}, gb);
  TX(gb, 470, 349, '+', {fill: C.ink, 'font-size': 20, 'text-anchor': 'middle', 'font-weight': 700});
  box(gb, 520, 310, 200, 64, C.violet, 'y_s = x_s + r_s', 16);
  arrow(gb, 172, 342, 206, 342, C.sub);
  arrow(gb, 412, 342, 446, 342, C.sub);
  arrow(gb, 492, 342, 516, 342, C.sub);
  var gc = S('g', {}, g);
  arrow(gc, 740, 218, 484, 318, C.teal);
  TX(gc, 640, 262, 'add residual', {fill: C.teal, 'font-size': 14});
  TX(g, 70, 452, 'Most convolutions run on the smallest image - that is where the speed comes from.', {fill: C.sub, 'font-size': 16});
  return {update: function (t) {
    ga.setAttribute('opacity', ease(clamp(t * 3.2, 0, 1)));
    gb.setAttribute('opacity', ease(clamp(t * 3.2 - 0.5, 0, 1)));
    gc.setAttribute('opacity', ease(clamp(t * 3.2 - 1.1, 0, 1)));
  }};
});

step('Deep supervision, per-level targets', 'Ground truth is bicubic-downsampled to each level; every level is graded with the Charbonnier loss.', function (g) {
  var ga = S('g', {}, g);
  box(ga, 400, 110, 160, 100, C.violet, 'GT (HR)', 18);
  box(ga, 110, 290, 100, 70, C.line, 'x_1 (2x)', 15);
  box(ga, 270, 290, 140, 70, C.line, 'x_2 (4x)', 15);
  box(ga, 470, 290, 200, 70, C.line, 'x_3 (8x)', 15);
  arrow(ga, 450, 214, 170, 286, C.sub);
  arrow(ga, 480, 214, 340, 286, C.sub);
  arrow(ga, 510, 214, 560, 286, C.sub);
  TX(ga, 560, 250, 'bicubic downsample', {fill: C.dim, 'font-size': 13});
  var gb = S('g', {}, g);
  box(gb, 110, 408, 560, 56, C.red, 'L = mean_i  sum_s  rho((y_s - x_s) - r_s)', 16);
  arrow(gb, 160, 362, 160, 404, C.red);
  arrow(gb, 340, 362, 340, 404, C.red);
  arrow(gb, 570, 362, 570, 404, C.red);
  var gc = S('g', {}, g);
  TX(gc, 720, 140, 'Charbonnier loss', {fill: C.ink, 'font-size': 18, 'font-weight': 700});
  TX(gc, 720, 170, 'rho(x) = sqrt(x^2 + eps^2)', {fill: C.teal, 'font-size': 16});
  TX(gc, 720, 196, 'eps = 1e-3', {fill: C.sub, 'font-size': 15});
  TX(gc, 720, 240, 'l2 averages detail it cannot', {fill: C.sub, 'font-size': 15});
  TX(gc, 720, 262, 'recover -> blur + ringing;', {fill: C.sub, 'font-size': 15});
  TX(gc, 720, 284, 'Charbonnier keeps edges sharp.', {fill: C.sub, 'font-size': 15});
  return {update: function (t) {
    ga.setAttribute('opacity', ease(clamp(t * 3.2, 0, 1)));
    gb.setAttribute('opacity', ease(clamp(t * 3.2 - 0.6, 0, 1)));
    gc.setAttribute('opacity', ease(clamp(t * 3.2 - 1.2, 0, 1)));
  }};
});

step('What each ingredient buys', 'Ablation on SET5 PSNR (Table 2): residual learning first, then the robust loss, then the pyramid.', function (g) {
  var rows = [
    ['w/o residual learning', 30.58, '-0.70 dB', C.blue],
    ['w/o pyramid', 31.10, '-0.18 dB', C.blue],
    ['l2 instead of Charbonnier', 30.93, '-0.35 dB', C.blue],
    ['LapSRN (full)', 31.28, '', C.teal]
  ];
  var ga = S('g', {}, g);
  TX(ga, 60, 124, 'SET5 PSNR (dB) - the gap is vs the full model', {fill: C.sub, 'font-size': 16});
  for (var i = 0; i < rows.length; i++) {
    var y = 160 + i * 66;
    TX(ga, 250, y + 24, rows[i][0], {fill: C.ink, 'font-size': 15, 'text-anchor': 'end'});
    var w = (rows[i][1] - 30.4) * 600;
    S('rect', {x: 260, y: y, width: w, height: 34, fill: rows[i][3], opacity: 0.85}, ga);
    TX(ga, 260 + w + 12, y + 24, rows[i][1].toFixed(2), {fill: C.ink, 'font-size': 16, 'font-weight': 700});
    if (rows[i][2]) TX(ga, 930, y + 24, rows[i][2], {fill: C.red, 'font-size': 15, 'text-anchor': 'end'});
  }
  TX(ga, 60, 452, 'Dropping residual learning hurts most: the net must invent the whole image at once.', {fill: C.sub, 'font-size': 16});
  return {update: function (t) {
    ga.setAttribute('opacity', ease(clamp(t * 3.2, 0, 1)));
  }};
});

step('Accuracy at 4x, SET5', 'Table 4: LapSRN edges VDSR and DRCN while being faster than all but FSRCNN (Fig. 6).', function (g) {
  var rows = [
    ['FSRCNN', 30.71, C.blue],
    ['VDSR', 31.35, C.blue],
    ['DRCN', 31.53, C.blue],
    ['LapSRN 4x', 31.54, C.teal]
  ];
  var ga = S('g', {}, g);
  TX(ga, 60, 124, '4x super-resolution, SET5 PSNR (dB)', {fill: C.sub, 'font-size': 16});
  for (var i = 0; i < rows.length; i++) {
    var y = 164 + i * 62;
    TX(ga, 210, y + 25, rows[i][0], {fill: rows[i][2] === C.teal ? C.ink : C.sub, 'font-size': 16, 'text-anchor': 'end', 'font-weight': rows[i][2] === C.teal ? 700 : 400});
    var w = (rows[i][1] - 30.4) * 500;
    S('rect', {x: 220, y: y, width: w, height: 36, fill: rows[i][2], opacity: 0.85}, ga);
    TX(ga, 220 + w + 12, y + 25, rows[i][1].toFixed(2), {fill: C.ink, 'font-size': 16, 'font-weight': 700});
  }
  TX(ga, 60, 440, 'The 8x model read at its 4x output still scores 31.33 dB - one model, every scale.', {fill: C.sub, 'font-size': 16});
  return {update: function (t) {
    ga.setAttribute('opacity', ease(clamp(t * 3.2, 0, 1)));
  }};
});

step('Headline: fast and accurate', 'Best PSNR/SSIM/IFC balance at 2x/4x/8x on five datasets, at about 0.05 s per image.', function (g) {
  var ga = S('g', {}, g);
  TX(ga, 60, 140, 'LapSRN (CVPR 2017)', {fill: C.ink, 'font-size': 26, 'font-weight': 800});
  TX(ga, 60, 172, 'Deep supervision + Charbonnier + coarse-to-fine residuals', {fill: C.sub, 'font-size': 17});
  TX(ga, 60, 216, 'SET5 4x: 31.54 dB / 0.885 SSIM / 3.559 IFC - beats VDSR (31.35) and DRCN (31.53)', {fill: C.sub, 'font-size': 17});
  TX(ga, 60, 246, 'SET5 8x: 26.14 dB vs VDSR 25.72; best IFC on every dataset and scale', {fill: C.sub, 'font-size': 17});
  TX(ga, 60, 276, 'Faster than every baseline except FSRCNN at equal-or-better quality (Fig. 6)', {fill: C.sub, 'font-size': 17});
  var cnt = makeCounters(g, [
    {x: 140, c: C.teal, label: 'levels in 8x model'},
    {x: 380, c: C.blue, label: 'sec / image (4x)'},
    {x: 620, c: C.violet, label: 'PSNR dB SET5 4x'},
    {x: 860, c: C.orange, label: 'PSNR dB SET5 8x'}
  ]);
  cnt.set([3, 0.051, 31.54, 26.14]);
  return {update: function (t) {
    ga.setAttribute('opacity', ease(clamp(t * 3.2, 0, 1)));
  }};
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
    TX(svg, 40, 54, "LapSRN: add residuals, one doubling at a time", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Coarse-to-fine residual pyramid with deep supervision: one network super-resolves 2x/4x/8x, fast.",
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