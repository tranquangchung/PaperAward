/* LoFTR: Matching Without Keypoints — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/loftr-cvpr2021.js"></script>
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
function arrow(g, x0, y0, x1, y1, color) {
  const l = document.createElementNS("http://www.w3.org/2000/svg", "line");
  l.setAttribute("x1", x0); l.setAttribute("y1", y0);
  l.setAttribute("x2", x1); l.setAttribute("y2", y1);
  l.setAttribute("stroke", color); l.setAttribute("stroke-width", "1.5");
  l.setAttribute("marker-end", "url(#arrowhead)");
  g.appendChild(l); return l;
}
function flatify(els) {
  const out = [];
  for (const e of els) { if (Array.isArray(e[0])) out.push(...flatify(e[0])); else out.push(e); }
  return out;
}

step("Step 1: the detector finds nothing", "white walls, blur, repetitive facades - no repeatable points", function (g) {
  const els = [];
  els.push([box(g, 110, 100, 170, 120, "#1d242e", C.line), 0.05]);
  els.push([TX(g, 195, 165, "blank white wall", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.1]);
  els.push([box(g, 620, 100, 170, 120, "#1d242e", C.line), 0.05]);
  els.push([TX(g, 705, 165, "repetitive facade", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.1]);
  els.push([arrow(g, 280, 160, 355, 160, C.line), 0.16]);
  els.push([arrow(g, 620, 160, 545, 160, C.line), 0.16]);
  els.push([box(g, 360, 130, 180, 60, "#141b23", C.red), 0.22]);
  els.push([TX(g, 450, 154, "keypoint detector", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.28]);
  els.push([TX(g, 450, 174, "finds almost nothing", {"text-anchor": "middle", fill: C.red, "font-size": 12}), 0.32]);
  els.push([chip(g, 300, 230, 300, "detect  -  describe  -  match", C.line), 0.4]);
  els.push([TX(g, 450, 285, "if stage 1 fails, nothing downstream can save the match", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.48]);
  els.push([box(g, 170, 320, 560, 58, "#141b23", C.teal), 0.56]);
  els.push([TX(g, 450, 344, "LoFTR: skip detection entirely", {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.64]);
  els.push([TX(g, 450, 364, "treat every pixel at 1/8 resolution as a match candidate", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.7]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 2: two-scale CNN features", "modified ResNet-18 - coarse for matching, fine for refinement", function (g) {
  const els = [];
  els.push([box(g, 90, 140, 150, 100, "#1d242e", C.line), 0.05]);
  els.push([TX(g, 165, 182, "image A", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.1]);
  els.push([TX(g, 165, 204, "image B", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.12]);
  els.push([arrow(g, 240, 190, 330, 190, C.line), 0.18]);
  els.push([box(g, 335, 150, 190, 80, "#141b23", C.blue), 0.24]);
  els.push([TX(g, 430, 182, "local feature CNN", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.3]);
  els.push([TX(g, 430, 202, "modified ResNet-18", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.34]);
  els.push([arrow(g, 525, 170, 610, 130, C.line), 0.4]);
  els.push([arrow(g, 525, 210, 610, 250, C.line), 0.4]);
  els.push([box(g, 615, 100, 240, 62, "#141b23", C.teal), 0.46]);
  els.push([TX(g, 735, 124, "coarse 1/8 features", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.52]);
  els.push([TX(g, 735, 144, "flattened: 4,800 tokens", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.56]);
  els.push([box(g, 615, 220, 240, 62, "#141b23", C.orange), 0.62]);
  els.push([TX(g, 735, 244, "fine 1/2 features", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.68]);
  els.push([TX(g, 735, 264, "lookup table for sub-pixel step", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.72]);
  els.push([TX(g, 450, 340, "trained end-to-end from random init - no hand-crafted keypoint anywhere", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.8]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 3: attention gives every patch global context", "PE added once, 4 self/cross layers, linear attention", function (g) {
  const els = [];
  els.push([box(g, 70, 130, 150, 70, "#141b23", C.line), 0.05]);
  els.push([TX(g, 145, 158, "flatten coarse maps", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.1]);
  els.push([TX(g, 145, 178, "1-D vectors", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.12]);
  els.push([arrow(g, 220, 165, 280, 165, C.line), 0.18]);
  els.push([chip(g, 285, 152, 200, "+ positional encoding (once!)", C.teal), 0.24]);
  els.push([arrow(g, 485, 165, 545, 165, C.line), 0.3]);
  els.push([box(g, 550, 110, 300, 120, "#141b23", C.blue), 0.36]);
  els.push([TX(g, 700, 138, "LoFTR module  x4", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.42]);
  els.push([TX(g, 700, 164, "self-attention: whole-image context", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.48]);
  els.push([TX(g, 700, 186, "cross-attention: image A queries B", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.52]);
  els.push([TX(g, 700, 208, "linear attention: O(N) not O(N^2)", {"text-anchor": "middle", fill: C.teal, "font-size": 11}), 0.56]);
  els.push([box(g, 170, 270, 560, 60, "#141b23", C.orange), 0.64]);
  els.push([TX(g, 450, 294, "why PE matters: blank patches look identical", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.7]);
  els.push([TX(g, 450, 314, "PCA of features shows smooth gradients even on white walls", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.74]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 4: score, filter, then refine to sub-pixel", "dual-softmax confidence 0.2 + MNN, then a 5x5 window", function (g) {
  const els = [];
  els.push([chip(g, 80, 130, 230, "score matrix S: dot product / tau", C.blue), 0.05]);
  els.push([arrow(g, 310, 143, 365, 143, C.line), 0.1]);
  els.push([chip(g, 370, 130, 230, "dual-softmax (or OT layer)", C.blue), 0.16]);
  els.push([arrow(g, 600, 143, 655, 143, C.line), 0.2]);
  els.push([chip(g, 660, 130, 190, "confidence 0.2 + MNN", C.teal), 0.26]);
  els.push([arrow(g, 755, 156, 755, 190, C.line), 0.32]);
  els.push([box(g, 610, 195, 250, 60, "#141b23", C.teal), 0.38]);
  els.push([TX(g, 735, 219, "coarse matches Mc", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.44]);
  els.push([TX(g, 735, 239, "thousands of pairs, one-to-one", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.46]);
  els.push([arrow(g, 610, 225, 500, 225, C.line), 0.52]);
  els.push([box(g, 250, 195, 245, 60, "#141b23", C.orange), 0.58]);
  els.push([TX(g, 372, 219, "crop 5x5 window in fine maps", {"text-anchor": "middle", fill: C.orange, "font-size": 12}), 0.64]);
  els.push([TX(g, 372, 239, "correlate + expectation", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.66]);
  els.push([arrow(g, 250, 225, 195, 225, C.line), 0.72]);
  els.push([chip(g, 70, 212, 120, "sub-pixel match", C.teal), 0.78]);
  els.push([TX(g, 450, 310, "dual-softmax = soft mutual-nearest-neighbor: high only if top match both ways", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.86]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 5: the gap is real - and it is the Transformer", "ScanNet pose AUC@5 degrees, higher is better", function (g) {
  const els = [];
  const rows = [
    ["LoFTR-DS", 22.06, C.teal],
    ["LoFTR-OT", 21.51, C.teal],
    ["SP+SuperGlue", 16.16, C.blue],
    ["DRC-Net", 7.69, C.line],
  ];
  let y = 120;
  for (const r of rows) {
    const w = Math.max(4, Math.round(r[1] * 13));
    els.push([TX(g, 195, y + 16, r[0], {"text-anchor": "end", fill: C.sub, "font-size": 12}), 0.05 + y / 1000]);
    els.push([box(g, 210, y, w, 24, r[2], r[2]), 0.07 + y / 1000]);
    els.push([TX(g, 220 + w, y + 16, r[1].toFixed(2), {"text-anchor": "start", fill: C.ink, "font-size": 12}), 0.09 + y / 1000]);
    y += 44;
  }
  els.push([box(g, 560, 110, 310, 190, "#141b23", C.orange), 0.5]);
  els.push([TX(g, 715, 136, "and it holds up", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.56]);
  els.push([TX(g, 715, 162, "MegaDepth AUC@10: 69.19 vs 61.16", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.6]);
  els.push([TX(g, 715, 184, "ablation: conv module drops 20.06 to 14.98", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.64]);
  els.push([TX(g, 715, 206, "116 ms per 640x480 pair, RTX 2080Ti", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.68]);
  els.push([TX(g, 715, 228, "ranked 1st on Aachen + InLoc at publication", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.72]);
  els.push([box(g, 90, 340, 780, 66, "#141b23", C.teal), 0.8]);
  els.push([TX(g, 450, 366, "global attention is the difference - matches exist where keypoints cannot", {"text-anchor": "middle", fill: C.teal, "font-size": 15}), 0.86]);
  els.push([TX(g, 450, 388, "the template for RoMa, MatchFormer, and MASt3R-era correspondence", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.9]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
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
    TX(svg, 40, 54, "LoFTR: Matching Without Keypoints", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Transformers align dense features, coarse to sub-pixel - CVPR 2021", { "font-size": 17, fill: C.sub });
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