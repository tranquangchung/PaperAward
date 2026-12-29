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
  function arw(g, x1, y1, x2, y2, col, dash) {
    var ag = S("g", {opacity: 0}, g);
    arrow(ag, x1, y1, x2, y2, col, dash);
    return ag;
  }
  function fadeN(nodes, t) {
    var n = nodes.length, stag = n > 1 ? 0.62 / (n - 1) : 0;
    for (var i = 0; i < n; i++) { nodes[i].setAttribute("opacity", ease(clamp((t - i * stag) / 0.25, 0, 1))); }
  }
  // Scene 1: problem — CNN labels pixels alone, boundaries bleed
  step("Blurry boundaries", "An FCN scores each pixel in isolation — no notion of neighbours", function (svg) {
    var g = S("g", {}, svg);
    // FCN blurry mask first (wobbly, slightly oversized), GT outline on top
    var fc = S("polygon", {points: "115,295 145,170 250,130 365,190 372,295", fill: C.orange, opacity: 0}, g);
    var gt = S("polygon", {points: "130,290 165,185 260,155 345,195 350,290", fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0}, g);
    var lg1 = S("line", {x1: 130, y1: 335, x2: 165, y2: 335, stroke: C.teal, "stroke-width": 2.5, opacity: 0}, g);
    var lg1t = TX(g, 175, 340, "ground truth", {fill: C.sub, "font-size": 13, opacity: 0});
    var lg2 = S("rect", {x: 320, y: 328, width: 16, height: 14, fill: C.orange, opacity: 0}, g);
    var lg2t = TX(g, 345, 340, "FCN-8s: boundaries bleed", {fill: C.sub, "font-size": 13, opacity: 0});
    // right side: facts
    var f1 = TX(g, 520, 180, "CNN = per-pixel classifier", {fill: C.ink, "font-size": 16, "font-weight": 700, opacity: 0});
    var f2 = TX(g, 520, 215, "No edges, no smoothness,", {fill: C.sub, "font-size": 14, opacity: 0});
    var f3 = TX(g, 520, 238, "no appearance consistency", {fill: C.sub, "font-size": 14, opacity: 0});
    var f4 = TX(g, 520, 285, "CRFs model exactly that —", {fill: C.ink, "font-size": 14, opacity: 0});
    var f5 = TX(g, 520, 308, "but mean-field inference is", {fill: C.red, "font-size": 14, opacity: 0});
    var f6 = TX(g, 520, 331, "NOT differentiable", {fill: C.red, "font-size": 15, "font-weight": 800, opacity: 0});
    var f7 = TX(g, 520, 378, "So in 2015 CRFs were", {fill: C.sub, "font-size": 14, opacity: 0});
    var f8 = TX(g, 520, 401, "hand-tuned post-processing only", {fill: C.sub, "font-size": 14, opacity: 0});
    return {update: function (t) { fadeN([fc, gt, lg1, lg1t, lg2, lg2t, f1, f2, f3, f4, f5, f6, f7, f8], t); }};
  });

  // Scene 2: one mean-field iteration as a CNN stack (Fig 1)
  step("One iteration = a CNN stack", "Every mean-field step is an ordinary layer operation", function (svg) {
    var boxes = ["Message\nPassing", "Re-\nweighting", "Compat-\nTransform", "Unary\nAddition", "Normal-\nization"];
    var g = S("g", {}, svg);
    var dash = S("rect", {x: 130, y: 150, width: 660, height: 170, fill: "none", stroke: C.dim, "stroke-dasharray": "6 5", opacity: 0}, g);
    var ft = TX(g, 430, 140, "f\u03B8 (one iteration)", {fill: C.dim, "font-size": 13, "text-anchor": "middle", opacity: 0});
    var inputs = [TX(g, 40, 195, "U", {fill: C.ink, "font-size": 14, opacity: 0}),
                  TX(g, 40, 235, "Qin", {fill: C.ink, "font-size": 14, opacity: 0}),
                  TX(g, 40, 275, "I", {fill: C.ink, "font-size": 14, opacity: 0})];
    var lines = [], bs = [], bl = [];
    for (var i = 0; i < 5; i++) {
      var bx = 155 + i * 128;
      bs.push(S("rect", {x: bx, y: 185, width: 104, height: 110, fill: C.slate, stroke: C.line, opacity: 0}, g));
      var tl = boxes[i].split("\n");
      for (var j = 0; j < 2; j++) bl.push(TX(g, bx + 52, 232 + j * 20, tl[j], {fill: C.ink, "font-size": 13, "text-anchor": "middle", opacity: 0}));
      if (i < 4) lines.push(arw(g, bx + 104, 240, bx + 126, 240, C.sub));
    }
    var out = TX(g, 815, 240, "Qout", {fill: C.teal, "font-size": 14, "font-weight": 700, opacity: 0});
    var note = TX(g, 460, 380, "Gaussian filters, 1x1 convs, channel mix, softmax — all standard", {fill: C.sub, "font-size": 14, "text-anchor": "middle", opacity: 0});
    var all = [dash, ft].concat(inputs).concat(bs).concat(lines).concat(bl).concat([out, note]);
    return {update: function (t) { fadeN(all, t); }};
  });

  // Scene 3: repeat T times = RNN (Fig 2)
  step("Repeat with shared weights = RNN", "Same block, T steps — gradients unroll through time", function (svg) {
    var g = S("g", {}, svg);
    var blk = S("rect", {x: 330, y: 150, width: 240, height: 110, fill: C.slate, stroke: C.teal, opacity: 0}, g);
    var bt = TX(g, 450, 195, "f\u03B8 = mean-field", {fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle", opacity: 0});
    var bt2 = TX(g, 450, 218, "iteration (shared \u03B8)", {fill: C.sub, "font-size": 13, "text-anchor": "middle", opacity: 0});
    var inp = [TX(g, 120, 185, "I", {fill: C.ink, "font-size": 14, opacity: 0}),
               TX(g, 120, 235, "U", {fill: C.ink, "font-size": 14, opacity: 0})];
    var inL = [arw(g, 160, 180, 328, 180, C.sub), arw(g, 160, 230, 328, 230, C.sub)];
    var fb1 = arw(g, 450, 260, 450, 330, C.orange);
    var fb2 = arw(g, 450, 330, 250, 330, C.orange);
    var fb3 = arw(g, 250, 330, 250, 262, C.orange);
    var h1 = TX(g, 300, 355, "H2(t) feeds back as H1(t+1)", {fill: C.orange, "font-size": 13, opacity: 0});
    var y = TX(g, 610, 200, "Y", {fill: C.teal, "font-size": 15, "font-weight": 700, opacity: 0});
    var yL = arw(g, 572, 195, 600, 195, C.sub);
    var c1 = TX(g, 640, 165, "t = 1 ... T", {fill: C.ink, "font-size": 14, opacity: 0});
    var c2 = TX(g, 640, 195, "T = 5 training", {fill: C.sub, "font-size": 13, opacity: 0});
    var c3 = TX(g, 640, 218, "T = 10 test", {fill: C.sub, "font-size": 13, opacity: 0});
    var c4 = TX(g, 640, 265, "converges < 10 iters,", {fill: C.sub, "font-size": 13, opacity: 0});
    var c5 = TX(g, 640, 288, "so no LSTM needed", {fill: C.sub, "font-size": 13, opacity: 0});
    var all = [blk, bt, bt2].concat(inp).concat(inL).concat([fb1, fb2, fb3, h1, y, yL, c1, c2, c3, c4, c5]);
    return {update: function (t) { fadeN(all, t); }};
  });

  // Scene 4: end-to-end network + recipe
  step("Plug into FCN, train end-to-end", "BPTT through the loop trains CNN and CRF jointly", function (svg) {
    var g = S("g", {}, svg);
    var fcn = S("rect", {x: 80, y: 170, width: 150, height: 70, fill: C.slate, stroke: C.line, opacity: 0}, g);
    var fcnT = TX(g, 155, 200, "FCN-8s", {fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle", opacity: 0});
    var fcnT2 = TX(g, 155, 222, "(VGG-16)", {fill: C.sub, "font-size": 12, "text-anchor": "middle", opacity: 0});
    var uL = arw(g, 232, 205, 320, 205, C.teal);
    var uT = TX(g, 276, 192, "U", {fill: C.teal, "font-size": 14, "font-weight": 700, opacity: 0});
    var loop = S("rect", {x: 322, y: 160, width: 250, height: 90, fill: "none", stroke: C.teal, opacity: 0}, g);
    var loopT = TX(g, 447, 198, "CRF-RNN x T", {fill: C.teal, "font-size": 15, "font-weight": 700, "text-anchor": "middle", opacity: 0});
    var loopT2 = TX(g, 447, 222, "shared \u03B8 = {w, \u03BC}", {fill: C.sub, "font-size": 13, "text-anchor": "middle", opacity: 0});
    var yL = arw(g, 574, 205, 660, 205, C.sub);
    var loss = S("rect", {x: 662, y: 170, width: 170, height: 70, fill: C.slate, stroke: C.line, opacity: 0}, g);
    var lossT = TX(g, 747, 200, "Softmax loss", {fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle", opacity: 0});
    var lossT2 = TX(g, 747, 222, "vs GT mask", {fill: C.sub, "font-size": 12, "text-anchor": "middle", opacity: 0});
    var bp = arw(g, 747, 262, 155, 300, C.red, "5 4");
    var bpT = TX(g, 380, 320, "BPTT: error spends T steps in the loop, then reaches the CNN", {fill: C.red, "font-size": 13, opacity: 0});
    var r1 = TX(g, 80, 380, "Potts init for \u03BC + cross-validated kernel widths", {fill: C.sub, "font-size": 13, opacity: 0});
    var r2 = TX(g, 80, 404, "1 image/batch, lr 1e-13, momentum 0.99, Caffe", {fill: C.sub, "font-size": 13, opacity: 0});
    var all = [fcn, fcnT, fcnT2, uL, uT, loop, loopT, loopT2, yL, loss, lossT, lossT2, bp, bpT, r1, r2];
    return {update: function (t) { fadeN(all, t); }};
  });

  // Scene 5: end-to-end vs disconnected (Table 1)
  step("End-to-end wins", "Table 1: reduced VOC 2012 validation, mean IU", function (svg) {
    var g = S("g", {}, svg);
    var rows = [
      ["Plain FCN-8s", 61.3, 68.3, C.dim],
      ["FCN + CRF disconnected", 63.7, 69.5, C.orange],
      ["End-to-end CRF-RNN", 69.6, 72.9, C.teal]
    ];
    var all = [];
    var x0 = 300, w = 460, sc = w / 80;
    for (var i = 0; i < 3; i++) {
      var y = 150 + i * 84;
      var lab = TX(g, 280, y + 24, rows[i][0], {fill: C.ink, "font-size": 14, "text-anchor": "end", opacity: 0});
      var b1 = S("rect", {x: x0, y: y, width: rows[i][1] * sc * 0.62, height: 20, fill: rows[i][3], opacity: 0}, g);
      var v1 = TX(g, x0 + rows[i][1] * sc * 0.62 + 10, y + 16, String(rows[i][1]), {fill: C.sub, "font-size": 13, opacity: 0});
      var b2 = S("rect", {x: x0, y: y + 28, width: rows[i][2] * sc * 0.62, height: 20, fill: rows[i][3], "fill-opacity": 0.55}, g);
      var v2 = TX(g, x0 + rows[i][2] * sc * 0.62 + 10, y + 44, String(rows[i][2]), {fill: C.sub, "font-size": 13, opacity: 0});
      all = all.concat([lab, b1, v1, b2, v2]);
    }
    var h1 = TX(g, x0, 130, "without COCO  (top bar)   with COCO  (faded bar)", {fill: C.dim, "font-size": 12, opacity: 0});
    var note = S("rect", {x: 300, y: 380, width: 560, height: 56, rx: 8, fill: "none", stroke: C.line, opacity: 0}, g);
    var nt1 = TX(g, 316, 404, "+3.4 IU just from training CNN and CRF together;", {fill: C.ink, "font-size": 14, opacity: 0});
    var nt2 = TX(g, 316, 426, "per-class kernel weights +1.8, asymmetric \u03BC +0.9", {fill: C.sub, "font-size": 13, opacity: 0});
    all = all.concat([h1, note, nt1, nt2]);
    return {update: function (t) { fadeN(all, t); }};
  });

  // Scene 6: headline cards
  step("Headline — CRF becomes a layer", "One pretraining idea: unroll inference, share weights, back-propagate", function (svg) {
    var g = S("g", {}, svg);
    var cards = [
      ["74.7", "VOC 2012 test mean IU", "new SOTA with COCO (DeepLab 72.7)", C.teal],
      ["72.0", "VOC 2012 test, no COCO", "beats DeepLab-MSc 71.6", C.blue],
      ["55.3", "bicycle IU vs 38.3", "thin-structure classes gain most", C.orange],
      ["39.28", "Pascal Context mean IU", "vs 37.78 FCN-8s", C.violet]
    ];
    var all = [];
    for (var i = 0; i < 4; i++) {
      var cx = 70 + (i % 2) * 430, cy = 130 + Math.floor(i / 2) * 150;
      var box = S("rect", {x: cx, y: cy, width: 400, height: 126, rx: 10, fill: "none", stroke: cards[i][3], opacity: 0}, g);
      var big = TX(g, cx + 200, cy + 48, cards[i][0], {fill: cards[i][3], "font-size": 34, "font-weight": 800, "text-anchor": "middle", opacity: 0});
      var l1 = TX(g, cx + 200, cy + 76, cards[i][1], {fill: C.ink, "font-size": 14, "text-anchor": "middle", opacity: 0});
      var l2 = TX(g, cx + 200, cy + 100, cards[i][2], {fill: C.sub, "font-size": 13, "text-anchor": "middle", opacity: 0});
      all = all.concat([box, big, l1, l2]);
    }
    var foot = TX(g, 480, 442, "Code + models: github.com/torrvision/crfasrnn", {fill: C.dim, "font-size": 13, "text-anchor": "middle", opacity: 0});
    all.push(foot);
    return {update: function (t) { fadeN(all, t); }};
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
    TX(svg, 40, 54, "CRF-RNN: Conditional Random Fields as RNNs (ICCV 2015)", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Mean-field inference becomes differentiable layers - the CRF trains with the CNN", { "font-size": 16, fill: C.sub });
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
