/* MPRNet: Restore in Three Stages — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/mprnet-cvpr2021.js"></script>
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
  return S("rect", {x: x, y: y, width: w, height: h, rx: 8, fill: fill || "none",
    stroke: stroke || C.line, "stroke-width": 1.5}, g);
}
function ramp(t, t0, d) { return clamp((t - t0) / d, 0, 1); }
function chip(g, x, y, w, h, label, color, fs) {
  box(g, x, y, w, h, "#1a222c", color);
  return TX(g, x + w / 2, y + h / 2 + 5, label, {"text-anchor": "middle", fill: color,
    "font-size": fs || 14});
}
function arrow(g, x1, y1, x2, y2, color) {
  const col = color || C.sub;
  const grp = S("g", {}, g);
  S("line", {x1: x1, y1: y1, x2: x2, y2: y2 - 6, stroke: col, "stroke-width": 2}, grp);
  S("polygon", {points: (x2 - 4) + "," + (y2 - 8) + " " + x2 + "," + y2 + " " + (x2 + 4) + "," + (y2 - 8),
    fill: col}, grp);
  return grp;
}
function flatify(els) {
  const flat = [];
  els.forEach(e => { if (Array.isArray(e[0])) e[0].forEach(el => flat.push([el, e[1]])); else flat.push(e); });
  return flat;
}

step("Step 1: every stage predicts a residual", "Xs = I + Rs — each stage output is already a full image", function (g) {
  const els = [];
  els.push([chip(g, 60, 190, 150, 60, "degraded I", C.blue, 15), 0.04]);
  els.push([arrow(g, 215, 220, 280, 220, C.orange), 0.1]);
  els.push([box(g, 290, 150, 250, 140, "#141b23", C.orange), 0.14]);
  els.push([TX(g, 415, 180, "Stage 1: 4 patches", {"text-anchor": "middle", fill: C.orange, "font-size": 14}), 0.18]);
  for (let i = 0; i < 4; i++) {
    const px = 340 + (i % 2) * 45, py = 200 + Math.floor(i / 2) * 40;
    els.push([box(g, px, py, 38, 32, "#22303f", C.teal), 0.22 + i * 0.04]);
  }
  els.push([arrow(g, 545, 220, 615, 220, C.teal), 0.34]);
  els.push([chip(g, 620, 190, 170, 60, "X1 = I + R1", C.teal, 15), 0.38]);
  els.push([TX(g, 705, 285, "complete restored image", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.44]);
  els.push([box(g, 90, 340, 720, 70, "#141b23", C.line), 0.52]);
  els.push([TX(g, 450, 368, "the network never emits feature maps as stage outputs", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.58]);
  els.push([TX(g, 450, 392, "stop after any stage and you still have a usable restoration", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.64]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 2: CAB-boosted U-Nets build context", "Patches make global context cheap", function (g) {
  const els = [];
  const scales = [["1", 60], ["1/2", 44], ["1/4", 30]];
  scales.forEach((s, i) => {
    const x = 90 + i * 70, sz = s[1];
    els.push([box(g, x, 220 - sz / 2, 50, sz, "#22303f", C.blue), 0.05 + i * 0.08]);
    els.push([TX(g, x + 25, 260, s[0], {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.08 + i * 0.08]);
    els.push([chip(g, x + 2, 100, 46, 30, "CAB", C.teal, 11), 0.1 + i * 0.08]);
  });
  scales.forEach((s, i) => {
    const x = 560 - i * 70, sz = s[1];
    els.push([box(g, x, 220 - sz / 2, 50, sz, "#22303f", C.blue), 0.3 + i * 0.06]);
    els.push([chip(g, x + 2, 100, 46, 30, "CAB", C.teal, 11), 0.32 + i * 0.06]);
  });
  els.push([arrow(g, 288, 220, 412, 220, C.sub), 0.28]);
  els.push([S("line", {x1: 282, y1: 118, x2: 418, y2: 118, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4 3"}, g), 0.45]);
  els.push([TX(g, 350, 152, "skip connections also pass through CABs", {"text-anchor": "middle", fill: C.orange, "font-size": 11}), 0.55]);
  els.push([TX(g, 170, 300, "encoder: 2x2 max-pool", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.6]);
  els.push([TX(g, 570, 300, "decoder: bilinear up + conv", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.65]);
  els.push([box(g, 200, 340, 500, 70, "#141b23", C.line), 0.7]);
  els.push([TX(g, 450, 368, "no transposed convolutions anywhere", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.76]);
  els.push([TX(g, 450, 392, "checkerboard artifacts eliminated", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.82]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 3: SAM polices the handoff", "Attention masks from a ground-truth-checked output", function (g) {
  const els = [];
  els.push([chip(g, 70, 140, 180, 54, "stage output Xs", C.blue, 14), 0.04]);
  els.push([TX(g, 160, 220, "checked by the loss", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.08]);
  els.push([arrow(g, 255, 167, 320, 167, C.orange), 0.12]);
  els.push([box(g, 330, 130, 180, 74, "#141b23", C.orange), 0.16]);
  els.push([TX(g, 420, 160, "conv 1x1 + sigmoid", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.2]);
  els.push([TX(g, 420, 184, "mask M per pixel", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.24]);
  els.push([chip(g, 90, 300, 160, 50, "features Fin", C.blue, 13), 0.3]);
  els.push([arrow(g, 255, 325, 330, 325, C.sub), 0.34]);
  els.push([S("g", {}, g), 0.38]);
  els.push([chip(g, 340, 296, 60, 58, "M x", C.orange, 14), 0.4]);
  els.push([arrow(g, 405, 325, 470, 325, C.sub), 0.44]);
  els.push([S("g", {}, g), 0.48]);
  els.push([chip(g, 480, 296, 60, 58, "+", C.teal, 16), 0.5]);
  els.push([arrow(g, 545, 325, 615, 325, C.teal), 0.54]);
  els.push([chip(g, 620, 300, 180, 50, "Fout to next stage", C.teal, 13), 0.58]);
  els.push([S("line", {x1: 160, y1: 194, x2: 420, y2: 210, stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "4 3"}, g), 0.62]);
  els.push([arrow(g, 370, 208, 355, 290, C.teal), 0.66]);
  els.push([box(g, 90, 390, 720, 62, "#141b23", C.line), 0.72]);
  els.push([TX(g, 450, 414, "unsupervised attention can drift; SAM's masks are anchored", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.78]);
  els.push([TX(g, 450, 438, "to the target, so early errors cannot flow forward", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.84]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});
step("Step 4: CSFF and the full-resolution finish", "Stage 3 never downsamples — 3 ORB x 8 CABs", function (g) {
  const els = [];
  const st = [["Stage 1", "4 patches", 80], ["Stage 2", "2 patches", 360], ["Stage 3 ORSNet", "full image", 640]];
  st.forEach((s, i) => {
    els.push([box(g, s[2], 170, 180, 110, "#141b23", i === 2 ? C.orange : C.blue), 0.05 + i * 0.1]);
    els.push([TX(g, s[2] + 90, 205, s[0], {"text-anchor": "middle", fill: i === 2 ? C.orange : C.blue, "font-size": 14}), 0.08 + i * 0.1]);
    els.push([TX(g, s[2] + 90, 232, s[1], {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.11 + i * 0.1]);
  });
  els.push([arrow(g, 265, 225, 355, 225, C.teal), 0.3]);
  els.push([arrow(g, 545, 225, 635, 225, C.teal), 0.34]);
  els.push([chip(g, 275, 205, 70, 40, "SAM", C.orange, 12), 0.38]);
  els.push([chip(g, 555, 205, 70, 40, "SAM", C.orange, 12), 0.42]);
  for (let i = 0; i < 2; i++) {
    const x1 = 170 + i * 280, x2 = 450 + i * 280;
    els.push([S("line", {x1: x1, y1: 150, x2: x2, y2: 150, stroke: C.pink || "#e07bb0", "stroke-width": 1.5, "stroke-dasharray": "5 3"}, g), 0.5 + i * 0.06]);
    els.push([arrow(g, x2, 148, x2, 165, C.pink || "#e07bb0"), 0.52 + i * 0.06]);
  }
  els.push([TX(g, 450, 132, "CSFF: encoder features rerouted forward", {"text-anchor": "middle", fill: "#e07bb0", "font-size": 12}), 0.58]);
  els.push([TX(g, 730, 258, "no downsampling", {"text-anchor": "middle", fill: C.orange, "font-size": 12}), 0.62]);
  els.push([box(g, 90, 330, 720, 76, "#141b23", C.line), 0.68]);
  els.push([TX(g, 450, 358, "detail survives resampling because fusion reroutes it,", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.74]);
  els.push([TX(g, 450, 382, "and stage 3 spends its depth on pixels, not pooling", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.8]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 5: every stage beats single-stage SOTA", "GoPro deblurring PSNR — one design, three tasks", function (g) {
  const els = [];
  const rows = [["MPRNet stage 3", 32.66, C.teal], ["Suin et al.", 31.85, C.blue], ["DMPHN", 31.20, C.blue], ["SRN", 30.26, C.blue], ["DeblurGAN-v2", 29.55, C.sub]];
  rows.forEach((r, i) => {
    const y = 110 + i * 46;
    const w = Math.max(4, Math.round((r[1] - 29) * 55));
    els.push([TX(g, 175, y + 16, r[0], {"text-anchor": "end", fill: r[2], "font-size": 13}), 0.05 + i * 0.08]);
    els.push([box(g, 190, y, w, 24, r[2], r[2]), 0.08 + i * 0.08]);
    els.push([TX(g, 200 + w, y + 16, r[1].toFixed(2), {fill: C.ink, "font-size": 13}), 0.12 + i * 0.08]);
  });
  els.push([box(g, 600, 110, 280, 210, "#141b23", C.line), 0.5]);
  els.push([TX(g, 740, 138, "and the stages compound", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.55]);
  els.push([TX(g, 740, 168, "stage 1 alone: 30.43 dB", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.6]);
  els.push([TX(g, 740, 192, "5.6M params, 0.04 s/image", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.64]);
  els.push([TX(g, 740, 222, "stage 2 alone: 31.81 dB", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.68]);
  els.push([TX(g, 740, 246, "13x faster than DMPHN", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.72]);
  els.push([TX(g, 740, 282, "deraining avg +1.98 dB", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.76]);
  els.push([TX(g, 740, 304, "SIDD denoising 39.71 dB", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.8]);
  els.push([box(g, 90, 360, 790, 70, "#141b23", C.teal), 0.84]);
  els.push([TX(g, 485, 388, "one architecture tops three tasks on ten datasets", {"text-anchor": "middle", fill: C.teal, "font-size": 15}), 0.9]);
  els.push([TX(g, 485, 412, "each intermediate stage is itself competitive with state of the art", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.94]);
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
    TX(svg, 40, 54, "MPRNet: Restore in Three Stages", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Context early on patches, detail late at full resolution — CVPR 2021", { "font-size": 17, fill: C.sub });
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