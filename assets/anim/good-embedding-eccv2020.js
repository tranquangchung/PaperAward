/* A Good Embedding Is All You Need? — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/good-embedding-eccv2020.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

function box(g, x, y, w, h, fill, stroke) {
  const r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  r.setAttribute("x", x); r.setAttribute("y", y);
  r.setAttribute("width", w); r.setAttribute("height", h);
  r.setAttribute("rx", 8);
  r.setAttribute("fill", fill); r.setAttribute("stroke", stroke);
  r.setAttribute("stroke-width", "1.5");
  g.appendChild(r); return r;
}
function ramp(t, t0, dur) { return Math.max(0, Math.min(1, (t - t0) / dur)); }
function chip(g, x, y, w, label, color) {
  const r = box(g, x, y, w, 26, "#141b23", color);
  const tx = document.createElementNS("http://www.w3.org/2000/svg", "text");
  tx.setAttribute("x", x + w / 2); tx.setAttribute("y", y + 17);
  tx.setAttribute("text-anchor", "middle"); tx.setAttribute("fill", color);
  tx.setAttribute("font-size", "12"); tx.textContent = label;
  g.appendChild(tx); return r;
}
function hline(g, x1, y1, x2, y2, color, wdt) {
  return S("line", {x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": wdt || 2}, g);
}
function harrow(g, x, y, len, color) {
  const ln = hline(g, x, y, x + len, y, color, 2);
  const head = S("polygon", {points: (x + len) + "," + (y - 5) + " " + (x + len) + "," + (y + 5) + " " + (x + len + 9) + "," + y, fill: color}, g);
  return [ln, head];
}
function dot(g, x, y, r, fill) {
  return S("circle", {cx: x, cy: y, r: r, fill: fill}, g);
}

step("Meta-learning trains an algorithm; this paper trains one embedding", "Left: the old episodic recipe. Right: the reframing.", function (g) {
  const els = [];
  els.push([box(g, 60, 120, 380, 300, "#1d242e", C.red), 0.05]);
  els.push([TX(g, 250, 152, "episodic meta-learning", {"text-anchor": "middle", fill: C.red, "font-size": 14}), 0.08]);
  const loop = ["sample N-way K-shot task", "inner loop adapts learner on support", "meta-update on query loss"];
  for (let i = 0; i < 3; i++) {
    els.push([chip(g, 95, 180 + i * 46, 310, loop[i], C.sub), 0.14 + i * 0.08]);
    if (i < 2) { els.push([harrow(g, 250, 206 + i * 46, 16, C.dim), 0.2 + i * 0.08]); }
  }
  els.push([chip(g, 95, 330, 310, "...repeated for every task", C.dim), 0.42]);
  els.push([box(g, 520, 120, 380, 300, "#161d26", C.teal), 0.5]);
  els.push([TX(g, 710, 152, "this paper: ordinary classification", {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.54]);
  els.push([TX(g, 710, 196, "merge all meta-training classes", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.6]);
  els.push([TX(g, 710, 220, "into ONE task", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.64]);
  els.push([chip(g, 560, 246, 300, "64 classes = single 64-way problem", C.blue), 0.68]);
  els.push([chip(g, 560, 286, 300, "train with plain cross-entropy", C.blue), 0.72]);
  els.push([chip(g, 560, 326, 300, "no episodic loop at all", C.teal), 0.76]);
  els.push([TX(g, 480, 280, "vs", {"text-anchor": "middle", fill: C.dim, "font-size": 16}), 0.46]);
  return {update: function (t) {}};
});

step("Stage 1: one merged dataset trains the embedding f_phi", "ResNet-12 with 64-160-320-640 filters, standard augmentation.", function (g) {
  const els = [];
  const wall = [];
  for (let r0 = 0; r0 < 4; r0++) {
    for (let c0 = 0; c0 < 6; c0++) {
      const cols = [C.blue, C.teal, C.orange, C.red];
      wall.push(box(g, 70 + c0 * 34, 150 + r0 * 44, 26, 34, "#232c37", cols[(r0 + c0) % 4]));
    }
  }
  els.push([wall, 0.05]);
  els.push([TX(g, 170, 130, "merged classes (one task)", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.1]);
  els.push([harrow(g, 290, 265, 70, C.teal), 0.2]);
  els.push([box(g, 380, 220, 160, 90, "#161d26", C.teal), 0.24]);
  els.push([TX(g, 460, 258, "f_phi", {"text-anchor": "middle", fill: C.teal, "font-size": 18}), 0.28]);
  els.push([TX(g, 460, 282, "ResNet-12", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.3]);
  els.push([harrow(g, 560, 265, 70, C.teal), 0.36]);
  const feats = [];
  for (let i = 0; i < 5; i++) { feats.push(hline(g, 650, 225 + i * 20, 650 + 40 + i * 18, 225 + i * 20, C.blue, 3)); }
  els.push([feats, 0.42]);
  els.push([TX(g, 760, 200, "embeddings", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.46]);
  els.push([chip(g, 640, 340, 260, "loss: standard cross-entropy", C.blue), 0.55]);
  els.push([chip(g, 640, 380, 260, "100 epochs, SGD momentum 0.9", C.blue), 0.6]);
  els.push([chip(g, 90, 380, 480, "multi-task heads instead: 58.53 - worse than merged 62.02", C.orange), 0.7]);
  els.push([TX(g, 330, 330, "harder task is the point:", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.66]);
  els.push([TX(g, 330, 350, "merging makes pre-training harder, not wrong", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.68]);
  return {update: function (t) {}};
});

step("Meta-testing: freeze f_phi, fit logistic regression on 5 shots", "5-way 1-shot: five support images, one query image.", function (g) {
  const els = [];
  const sup = [];
  for (let i = 0; i < 5; i++) { sup.push(box(g, 70, 140 + i * 52, 60, 42, "#232c37", C.teal)); }
  els.push([sup, 0.05]);
  els.push([TX(g, 100, 424, "support (5 shots)", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.1]);
  els.push([box(g, 200, 250, 60, 42, "#232c37", C.orange), 0.12]);
  els.push([TX(g, 230, 316, "query", {"text-anchor": "middle", fill: C.orange, "font-size": 12}), 0.15]);
  els.push([harrow(g, 280, 271, 60, C.sub), 0.22]);
  els.push([box(g, 360, 210, 150, 110, "#161d26", C.teal), 0.26]);
  els.push([TX(g, 435, 250, "f_phi", {"text-anchor": "middle", fill: C.teal, "font-size": 18}), 0.3]);
  els.push([TX(g, 435, 274, "frozen", {"text-anchor": "middle", fill: C.red, "font-size": 12}), 0.33]);
  els.push([harrow(g, 530, 271, 55, C.sub), 0.4]);
  els.push([TX(g, 610, 150, "L-2 normalize", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.45]);
  const emb = [];
  for (let i = 0; i < 6; i++) { emb.push(dot(g, 580 + i * 18, 250 + (i % 2) * 30, 5, i === 5 ? C.orange : C.blue)); }
  els.push([emb, 0.5]);
  els.push([box(g, 700, 210, 170, 110, "#1d242e", C.blue), 0.56]);
  els.push([TX(g, 785, 250, "logistic reg.", {"text-anchor": "middle", fill: C.blue, "font-size": 14}), 0.6]);
  els.push([TX(g, 785, 274, "weights W, bias b", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.63]);
  els.push([chip(g, 70, 452, 380, "each support image becomes 5 random crops", C.orange), 0.72]);
  els.push([chip(g, 500, 452, 390, "query classified by the linear model", C.teal), 0.78]);
  return {update: function (t) {}};
});

step("Self-distillation: the network teaches its own next generation", "Same data, same architecture, soft targets from the previous generation.", function (g) {
  const els = [];
  const gens = ["Generation 0", "Generation 1", "Generation 2"];
  const bx = [];
  for (let i = 0; i < 3; i++) {
    bx.push(box(g, 110 + i * 300, 200, 180, 100, i === 2 ? "#161d26" : "#1d242e", i === 2 ? C.teal : C.line));
    els.push([bx[i], 0.08 + i * 0.14]);
    els.push([TX(g, 200 + i * 300, 240, gens[i], {"text-anchor": "middle", fill: i === 2 ? C.teal : C.ink, "font-size": 15}), 0.12 + i * 0.14]);
    els.push([TX(g, 200 + i * 300, 266, i === 0 ? "cross-entropy" : "CE + KL toward gen " + (i - 1), {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.15 + i * 0.14]);
  }
  for (let i = 0; i < 2; i++) { els.push([harrow(g, 295 + i * 300, 250, 90, C.teal), 0.24 + i * 0.14]); }
  els.push([chip(g, 290, 330, 120, "alpha 0.5, beta 0.5", C.blue), 0.45]);
  els.push([chip(g, 590, 330, 120, "alpha 0.5, beta 0.5", C.blue), 0.5]);
  els.push([chip(g, 110, 420, 760, "distill twice, keep generation 2 - no extra data, no bigger model", C.teal), 0.62]);
  els.push([TX(g, 485, 160, "teacher and student are the same network on the same merged data", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.36]);
  return {update: function (t) {}};
});

step("Ablation: each ingredient adds accuracy (miniImageNet 5-way 1-shot)", "ResNet-12, % accuracy.", function (g) {
  const els = [];
  const names = ["NN", "NN + L-2", "+ aug", "LR", "+ distill"];
  const vals = [56.29, 58.74, 61.56, 62.02, 64.82];
  const base = 440, scale = 3.0, bw = 90, gap = 60, x0 = 110;
  const bars = [], labs = [];
  els.push([hline(g, 80, base, 880, base, C.line, 2), 0.05]);
  for (let i = 0; i < 5; i++) {
    const x = x0 + i * (bw + gap);
    const col = i === 4 ? C.teal : C.blue;
    const b = box(g, x, base, bw, 0, col, "none");
    bars.push(b);
    els.push([b, 0.1 + i * 0.1]);
    const v = TX(g, x + bw / 2, base - 10, vals[i].toFixed(2), {"text-anchor": "middle", fill: col, "font-size": 13});
    labs.push([v, b]);
    els.push([TX(g, x + bw / 2, base + 24, names[i], {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.12 + i * 0.1]);
  }
  els.push([chip(g, 110, 140, 460, "L-2 projection alone: +2.45 points", C.orange), 0.66]);
  els.push([chip(g, 110, 180, 460, "LR after normalization beats NN; distill adds +2.80", C.teal), 0.72]);
  return {update: function (t) {
    for (let i = 0; i < 5; i++) {
      const h = scale * vals[i] * ramp(t, 0.15 + i * 0.1, 0.25);
      bars[i].setAttribute("height", h);
      bars[i].setAttribute("y", base - h);
      const pair = labs[i][0];
      pair.setAttribute("y", base - h - 10);
    }
  }};
});

step("Headline: frozen embedding + linear layer beats meta-learners", "miniImageNet 5-way 1-shot accuracy, Table 1.", function (g) {
  const els = [];
  const names = ["MAML", "ProtoNet", "MetaOptNet", "Ours-simple", "Ours-distill"];
  const vals = [48.70, 49.42, 62.64, 62.02, 64.82];
  const base = 440, scale = 3.6, bw = 100, gap = 52, x0 = 90;
  const bars = [], vlabs = [];
  els.push([hline(g, 60, base, 900, base, C.line, 2), 0.05]);
  for (let i = 0; i < 5; i++) {
    const x = x0 + i * (bw + gap);
    const col = i === 4 ? C.teal : (i === 2 ? C.blue : C.dim);
    const b = box(g, x, base, bw, 0, col, "none");
    bars.push(b);
    els.push([b, 0.1 + i * 0.1]);
    const vl = TX(g, x + bw / 2, base - 10, vals[i].toFixed(2), {"text-anchor": "middle", fill: i === 4 ? C.teal : C.sub, "font-size": 12});
    vlabs.push(vl);
    els.push([vl, 0.14 + i * 0.1]);
    els.push([TX(g, x + bw / 2, base + 24, names[i], {"text-anchor": "middle", fill: i === 4 ? C.teal : C.sub, "font-size": 12}), 0.12 + i * 0.1]);
  }
  els.push([TX(g, 60, 150, "64.82 vs 62.64 - and 71.52 on tieredImageNet 1-shot", {fill: C.teal, "font-size": 14}), 0.7]);
  els.push([chip(g, 620, 130, 280, "beats dedicated meta-learners", C.sub), 0.74]);
  return {update: function (t) {
    for (let i = 0; i < 5; i++) {
      const h = scale * vals[i] * ramp(t, 0.15 + i * 0.1, 0.25);
      bars[i].setAttribute("height", h);
      bars[i].setAttribute("y", base - h);
      vlabs[i].setAttribute("y", base - h - 8);
    }
  }};
});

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
    TX(svg, 40, 54, "A Good Embedding Is All You Need?", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Pre-train once, freeze, one linear layer - ECCV 2020", { "font-size": 17, fill: C.sub });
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