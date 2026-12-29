/* Regularization of Neural Networks using DropConnect (ICML 2013) — animated explainer.
 *
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dropconnect-icml2013.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  step("Dropout masks whole rows and columns; DropConnect scatters zeros", "Same keep rate p = 0.5: the difference is structure, not density", function (g) { var i, j, R = mulberry32(7); TX(g, 120, 128, "Dropout: effective weight mask", { "font-size": 17, fill: C.ink, "font-weight": 700 }); TX(g, 120, 152, "zeroed = whole input columns (red) + output rows (orange)", { "font-size": 13, fill: C.dim }); TX(g, 600, 128, "DropConnect: mask on W itself", { "font-size": 17, fill: C.ink, "font-weight": 700 }); TX(g, 600, 152, "zeroed = random weights, fresh every example", { "font-size": 13, fill: C.dim }); function cellGrid(x0) { var rows = []; for (i = 0; i < 7; i++) { rows.push([]); for (j = 0; j < 7; j++) { rows[i][j] = S("rect", { x: x0 + j * 26, y: 170 + i * 26, width: 22, height: 22, rx: 4, fill: "#232b36" }, g); } } return rows; } var doh = cellGrid(120), dc = cellGrid(600); for (i = 0; i < 7; i++) for (j = 0; j < 7; j++) { if (j === 1 || j === 4) doh[i][j].setAttribute("fill", C.red); if (i === 2 || i === 5) doh[i][j].setAttribute("fill", C.orange); if (R() < 0.5) dc[i][j].setAttribute("fill", C.teal); } var ct = makeCounters(g, [{ x: 240, c: C.red, label: "dropout zeroes structured lines" }, { x: 720, c: C.teal, label: "DropConnect zeroes random cells" }]); ct.set(["rows + cols", "~50% of cells"]); return { update: function (t) { var Rf = mulberry32(100 + Math.floor(t * 10)), k; for (k = 0; k < 49; k++) { dc[Math.floor(k / 7)][k % 7].setAttribute("fill", Rf() < 0.5 ? C.teal : "#232b36"); } } }; });
  step("Each example gets a fresh mask: one net trains 2^|M| sub-networks", "r = a((M * W) v) with M_ij ~ Bernoulli(p) i.i.d. per example; biases never masked", function (g) { var i, j; TX(g, 60, 132, "v (prev layer)", { "font-size": 14, fill: C.ink }); for (i = 0; i < 5; i++) S("rect", { x: 66, y: 148 + i * 24, width: 40, height: 20, rx: 4, fill: "#182029", stroke: C.sub, "stroke-width": 1 }, g); S("line", { x1: 120, y1: 208, x2: 175, y2: 208, stroke: C.sub, "stroke-width": 2 }, g); S("polygon", { points: "175,208 163,202 163,214", fill: C.sub }, g); TX(g, 205, 132, "W * M   (mask drawn NOW)", { "font-size": 14, fill: C.ink }); var wg = []; for (i = 0; i < 6; i++) { wg.push([]); for (j = 0; j < 6; j++) wg[i][j] = S("rect", { x: 205 + j * 26, y: 148 + i * 26, width: 22, height: 22, rx: 4, fill: C.teal }, g); } S("line", { x1: 375, y1: 208, x2: 430, y2: 208, stroke: C.sub, "stroke-width": 2 }, g); S("polygon", { points: "430,208 418,202 418,214", fill: C.sub }, g); TX(g, 455, 132, "u -> a(u) -> softmax", { "font-size": 14, fill: C.ink }); for (i = 0; i < 4; i++) S("rect", { x: 461, y: 148 + i * 24, width: 40, height: 20, rx: 4, fill: "#182029", stroke: C.teal, "stroke-width": 1 }, g); TX(g, 620, 132, "same W, new M per example:", { "font-size": 14, fill: C.dim }); var pats = [], k; for (k = 0; k < 3; k++) { var pg = []; for (i = 0; i < 4; i++) { pg.push([]); for (j = 0; j < 4; j++) pg[i][j] = S("rect", { x: 625 + j * 20, y: 148 + k * 92 + i * 20, width: 17, height: 17, rx: 3, fill: "#232b36" }, g); } pats.push(pg); TX(g, 715, 172 + k * 92, "example " + (k + 1), { "font-size": 13, fill: C.sub }); } var frame = -1; var ct = makeCounters(g, [{ x: 300, c: C.blue, label: "weight matrices stored (shared)" }, { x: 680, c: C.teal, label: "sub-networks seen per batch" }]); ct.set(["1", "2^|M|"]); return { update: function (t) { var f = Math.floor(t * 6), i, j, k; if (f === frame) return; frame = f; var R = mulberry32(200 + f); for (i = 0; i < 6; i++) for (j = 0; j < 6; j++) wg[i][j].setAttribute("fill", R() < 0.5 ? C.teal : "#232b36"); var hi = Math.min(2, Math.floor(t * 3)); for (k = 0; k < 3; k++) { var Rk = mulberry32(300 + k); for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) pats[k][i][j].setAttribute("fill", k === hi ? (Rk() < 0.5 ? C.teal : "#232b36") : "#232b36"); } } }; });
  step("Sweeping the keep rate: test error bottoms out near p = 0.5", "MNIST 400-400 nets: per-example masks beat batch-shared ones, which barely regularize", function (g) { var i; S("line", { x1: 120, y1: 380, x2: 560, y2: 380, stroke: C.line, "stroke-width": 2 }, g); S("line", { x1: 120, y1: 380, x2: 120, y2: 150, stroke: C.line, "stroke-width": 2 }, g); TX(g, 60, 270, "test error", { "font-size": 13, fill: C.dim, transform: "rotate(-90 60 270)" }); function px(p) { return 120 + p * 420; } function py(p) { var e = 0.9 + 3.4 * (p - 0.5) * (p - 0.5); return 380 - (e - 0.8) * 90; } var pts = []; for (i = 0; i <= 20; i++) pts.push(px(i / 20).toFixed(1) + "," + py(i / 20).toFixed(1)); S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.6 }, g); TX(g, 108, 402, "p = 0", { "font-size": 13, fill: C.dim }); TX(g, 310, 402, "p = 0.5", { "font-size": 13, fill: C.dim }); TX(g, 530, 402, "p = 1", { "font-size": 13, fill: C.dim }); var ring = S("circle", { cx: px(0.5), cy: py(0.5), r: 10, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g); var ringTx = TX(g, 348, 330, "optimum p = 0.5", { "font-size": 14, fill: C.orange }); var mk = S("circle", { cx: px(0.02), cy: py(0.02), r: 6, fill: C.blue }, g); TX(g, 640, 150, "mask sharing across the batch:", { "font-size": 14, fill: C.ink, "font-weight": 700 }); S("rect", { x: 660, y: 200, width: 90, height: 130, rx: 6, fill: C.teal, "fill-opacity": 0.85 }, g); S("rect", { x: 790, y: 170, width: 90, height: 160, rx: 6, fill: C.orange, "fill-opacity": 0.75 }, g); TX(g, 640, 356, "per-example", { "font-size": 14, fill: C.teal }); TX(g, 640, 376, "masks: regularizes", { "font-size": 13, fill: C.dim }); TX(g, 790, 356, "batch-shared:", { "font-size": 14, fill: C.orange }); TX(g, 790, 376, "barely regularizes", { "font-size": 13, fill: C.dim }); var ct = makeCounters(g, [{ x: 330, c: C.teal, label: "best keep rate p (MNIST 400-400)" }, { x: 730, c: C.orange, label: "shared-mask penalty" }]); ct.set(["≈ 0.5", "too weak"]); return { update: function (t) { var pm = Math.min(t / 0.7, 1) * 0.5; mk.setAttribute("cx", px(pm)); mk.setAttribute("cy", py(pm)); var on = t > 0.6 ? 1 : 0; ring.setAttribute("opacity", on); ringTx.setAttribute("opacity", on); } }; });
  step("Can't sample 2^|M| masks: match moments and average a Gaussian", "u ~ N(pWv, p(1-p)(W*W)(v*v)); sample, activate, average over Z = 1000 masks", function (g) { var i, R = mulberry32(11); S("line", { x1: 80, y1: 360, x2: 450, y2: 360, stroke: C.line, "stroke-width": 2 }, g); TX(g, 80, 128, "u = sum_ij m_ij W_ij v_j   ->   Gaussian", { "font-size": 15, fill: C.ink, "font-weight": 700 }); TX(g, 80, 150, "mean = pWv,  variance = p(1-p)(W*W)(v*v)", { "font-size": 13, fill: C.dim }); var pts = []; for (i = 0; i <= 74; i++) { var x = 90 + i * 4.8; var y = 360 - 190 * Math.exp(-Math.pow((x - 265) / 55, 2)); pts.push(x.toFixed(1) + "," + y.toFixed(1)); } S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.4 }, g); S("line", { x1: 265, y1: 170, x2: 265, y2: 360, stroke: C.sub, "stroke-width": 1, "stroke-dasharray": "4 4" }, g); TX(g, 275, 320, "mean pWv", { "font-size": 13, fill: C.sub }); var dots = []; for (i = 0; i < 40; i++) { var dx = 100 + R() * 330; var dy = 360 - 190 * Math.exp(-Math.pow((dx - 265) / 55, 2)); dots.push(S("circle", { cx: dx.toFixed(1), cy: dy.toFixed(1), r: 3.2, fill: C.blue }, g)); } var avg = S("line", { x1: 265, y1: 360, x2: 265, y2: 170, stroke: C.orange, "stroke-width": 2.5 }, g); TX(g, 520, 128, "why not just use a(E[u])?", { "font-size": 15, fill: C.ink, "font-weight": 700 }); TX(g, 520, 152, "ReLU vanishes at 0, so the shortcut fails:", { "font-size": 13, fill: C.dim }); S("line", { x1: 540, y1: 340, x2: 880, y2: 340, stroke: C.line, "stroke-width": 2 }, g); S("line", { x1: 710, y1: 180, x2: 710, y2: 340, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 4" }, g); var hpts = []; for (i = 0; i <= 34; i++) { var hx = 710 + i * 4.8; var hy = 340 - 130 * Math.exp(-Math.pow((hx - 710) / 60, 2)); hpts.push(hx.toFixed(1) + "," + hy.toFixed(1)); } S("polyline", { points: hpts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.4 }, g); S("line", { x1: 710, y1: 210, x2: 880, y2: 210, stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "5 4" }, g); TX(g, 540, 232, "E[a(u)] = 1/sqrt(2pi) = 0.4", { "font-size": 13, fill: C.orange }); TX(g, 718, 200, "0.4", { "font-size": 14, fill: C.orange }); TX(g, 540, 366, "but a(E[u]) = a(0) = 0", { "font-size": 14, fill: C.red }); var ct = makeCounters(g, [{ x: 265, c: C.blue, label: "mask samples averaged per unit (Z)" }, { x: 700, c: C.red, label: "ReLU: sampling vs shortcut" }]); ct.set(["Z = 1000", "0.4 vs 0"]); return { update: function (t) { var n = Math.floor(t * 40), i; for (i = 0; i < 40; i++) dots[i].setAttribute("opacity", i < n ? 1 : 0); avg.setAttribute("opacity", t > 0.5 ? 1 : 0); } }; });
  step("Per-example masks are cheap on GPU: 3401.6 ms becomes 8.2 ms", "Bit-packed masks + tex2D aligned memory beat CPU float by 414.8x; cuBLAS bound = 0.8 ms", function (g) { var rows = [["CPU float", 3401.6, "1.0x", C.red], ["CPU bit-packed", 1831.1, "1.9x", C.orange], ["GPU float, global mem", 35.0, "97.2x", C.blue], ["GPU float, tex1D mem", 27.2, "126.0x", C.blue], ["GPU bit, tex2D aligned", 8.2, "414.8x", C.teal]]; var bars = [], txs = [], i; for (i = 0; i < 5; i++) { var y = 150 + i * 52; TX(g, 60, y + 20, rows[i][0], { "font-size": 14, fill: C.ink }); bars.push(S("rect", { x: 320, y: y, width: 0.001, height: 30, rx: 5, fill: rows[i][3], "fill-opacity": 0.85 }, g)); txs.push(TX(g, 330, y + 20, "", { "font-size": 14, fill: C.sub })); } TX(g, 320, 128, "forward + both backward passes, batch 128, GTX 580", { "font-size": 13, fill: C.dim }); var ct = makeCounters(g, [{ x: 480, c: C.teal, label: "speedup of GPU bit masks over CPU float" }]); ct.set(["414.8x"]); return { update: function (t) { var i; for (i = 0; i < 5; i++) { var w = 430 * Math.sqrt(rows[i][1] / 3401.6) * clamp(t * 1.7 - i * 0.13, 0, 1); bars[i].setAttribute("width", Math.max(w, 0.001)); txs[i].setAttribute("x", 330 + Math.max(w, 0.001) + 8); txs[i].textContent = rows[i][1] + " ms · " + rows[i][2]; } } }; });
  step("DropConnect voting error beats the 2013 state of the art on all four", "Grey ticks = previous best; MNIST 0.23 came with elastic distortions, DropConnect did not", function (g) { var sets = [["MNIST", 0.21, 0.23], ["CIFAR-10", 9.32, 9.5], ["SVHN", 1.94, 2.8], ["NORB", 3.23, 3.57]]; var bars = [], vals = [], i; S("line", { x1: 80, y1: 400, x2: 880, y2: 400, stroke: C.line, "stroke-width": 2 }, g); for (i = 0; i < 4; i++) { var cx = 160 + i * 200, v = sets[i][1], vs = sets[i][2]; var h = 250 * Math.sqrt(v / 9.5), hs = 250 * Math.sqrt(vs / 9.5); bars.push(S("rect", { x: cx - 45, y: 400, width: 90, height: 0.001, rx: 5, fill: C.teal, "fill-opacity": 0.9 }, g)); TX(g, cx, 400 - hs - 24, sets[i][0], { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }); S("line", { x1: cx - 62, y1: 400 - hs, x2: cx + 62, y2: 400 - hs, stroke: C.dim, "stroke-width": 2.5 }, g); TX(g, cx + 68, 400 - hs + 16, "prev " + vs, { "font-size": 13, fill: C.dim }); vals.push(TX(g, cx, 400 - h + 22, v + "%", { "font-size": 15, fill: "#04231c", "text-anchor": "middle", "font-weight": 700 })); } var ct = makeCounters(g, [{ x: 320, c: C.teal, label: "benchmarks at state of the art" }, { x: 700, c: C.blue, label: "nets whose votes are averaged" }]); ct.set(["4 / 4", "5 (CIFAR: 12)"]); return { update: function (t) { var i; for (i = 0; i < 4; i++) { var h = 250 * Math.sqrt(sets[i][1] / 9.5) * clamp(t * 1.6 - i * 0.12, 0, 1); bars[i].setAttribute("height", Math.max(h, 0.001)); bars[i].setAttribute("y", 400 - Math.max(h, 0.001)); vals[i].setAttribute("y", 400 - Math.max(h, 0.001) + 22); } } }; });

  /* ============ mount ============ */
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
TX(svg, 40, 54, "DropConnect: Drop the Weights, Not the Units", { "font-size": 33, fill: C.ink });
    TX(svg, 40, 84, "Wan, Zeiler, Zhang, LeCun & Fergus · NYU · ICML 2013 · per-example Bernoulli masks on fully-connected layers", { "font-size": 16, fill: C.sub });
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
