/* Magic3D: Text to 3D in 40 Minutes — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/magic3d-cvpr2023.js"></script>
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

step("Step 1: why DreamFusion was slow and blurry", "one giant MLP + a 64x64 prior = two bottlenecks at once", function (g) {
  const els = [];
  els.push([box(g, 80, 110, 330, 160, "#1d242e", C.red), 0.05]);
  els.push([TX(g, 245, 138, "DreamFusion", {"text-anchor": "middle", fill: C.red, "font-size": 14}), 0.1]);
  els.push([TX(g, 245, 166, "giant MLP volume rendering", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.18]);
  els.push([TX(g, 245, 188, "dense ray samples, batch of 8", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.24]);
  els.push([TX(g, 245, 214, "prior only sees 64x64 images", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.3]);
  els.push([TX(g, 245, 236, "blurry geometry and texture", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.36]);
  els.push([arrow(g, 410, 190, 490, 190, C.line), 0.44]);
  els.push([box(g, 495, 110, 330, 160, "#141b23", C.teal), 0.5]);
  els.push([TX(g, 660, 138, "Magic3D: coarse-to-fine", {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.56]);
  els.push([TX(g, 660, 166, "cheap sparse field first", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.62]);
  els.push([TX(g, 660, 188, "differentiable mesh second", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.68]);
  els.push([TX(g, 660, 214, "high-res prior where it counts", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.74]);
  els.push([TX(g, 660, 236, "each stage fixes the other's weakness", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.8]);
  els.push([box(g, 170, 320, 560, 58, "#141b23", C.teal), 0.86]);
  els.push([TX(g, 450, 344, "match the representation to the resolution", {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.92]);
  els.push([TX(g, 450, 364, "low-res prior builds topology - high-res prior adds detail", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.97]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 2: stage 1 - coarse sparse neural field", "Instant NGP hash grid + octree, ~15 minutes", function (g) {
  const els = [];
  els.push([chip(g, 355, 96, 190, "text prompt", C.orange), 0.05]);
  els.push([box(g, 70, 150, 190, 90, "#141b23", C.blue), 0.12]);
  els.push([TX(g, 165, 178, "sparse neural field", {"text-anchor": "middle", fill: C.blue, "font-size": 13}), 0.18]);
  els.push([TX(g, 165, 200, "hash grid, 16 levels", {"text-anchor": "middle", fill: C.ink, "font-size": 11}), 0.24]);
  els.push([TX(g, 165, 220, "octree empty-space skip", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.3]);
  els.push([arrow(g, 260, 195, 330, 195, C.line), 0.36]);
  els.push([box(g, 335, 150, 170, 90, "#1d242e", C.line), 0.42]);
  els.push([TX(g, 420, 178, "render 64x64", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.48]);
  els.push([TX(g, 420, 200, "1024 samples / ray", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.54]);
  els.push([TX(g, 420, 220, "shaded + environment", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.6]);
  els.push([arrow(g, 505, 195, 575, 195, C.line), 0.64]);
  els.push([box(g, 580, 150, 250, 90, "#141b23", C.teal), 0.7]);
  els.push([TX(g, 705, 178, "image diffusion prior", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.76]);
  els.push([TX(g, 705, 200, "SDS gradient (Eq. 1)", {"text-anchor": "middle", fill: C.ink, "font-size": 11}), 0.82]);
  els.push([TX(g, 705, 220, "eDiff-I base model", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.88]);
  els.push([arrow(g, 705, 245, 165, 268, C.orange), 0.92]);
  els.push([TX(g, 450, 285, "update the field - batch 32, Adam lr 1e-2 (DreamFusion: batch 8)", {"text-anchor": "middle", fill: C.orange, "font-size": 12}), 0.95]);
  els.push([chip(g, 330, 310, 240, "5000 iters  -  about 15 minutes", C.teal), 0.98]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 3: DMTet - freeze the shape into a mesh", "density becomes SDF, marching tetrahedra extract the surface", function (g) {
  const els = [];
  els.push([box(g, 70, 130, 180, 80, "#1d242e", C.line), 0.05]);
  els.push([TX(g, 160, 158, "coarse density field", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.1]);
  els.push([TX(g, 160, 180, "from stage 1", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.16]);
  els.push([arrow(g, 250, 170, 310, 170, C.line), 0.22]);
  els.push([box(g, 315, 130, 180, 80, "#141b23", C.blue), 0.28]);
  els.push([TX(g, 405, 158, "subtract constant", {"text-anchor": "middle", fill: C.blue, "font-size": 12}), 0.34]);
  els.push([TX(g, 405, 180, "density becomes SDF", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.4]);
  els.push([arrow(g, 495, 170, 555, 170, C.line), 0.46]);
  els.push([box(g, 560, 130, 270, 80, "#141b23", C.teal), 0.52]);
  els.push([TX(g, 695, 152, "DMTet grid", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.58]);
  els.push([TX(g, 695, 172, "vertices: SDF value + offset", {"text-anchor": "middle", fill: C.ink, "font-size": 11}), 0.64]);
  els.push([TX(g, 695, 192, "differentiable marching tetrahedra", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.7]);
  els.push([box(g, 150, 260, 270, 60, "#141b23", C.orange), 0.76]);
  els.push([TX(g, 285, 284, "color field becomes volume texture", {"text-anchor": "middle", fill: C.orange, "font-size": 12}), 0.82]);
  els.push([TX(g, 285, 304, "textures start from stage 1, not scratch", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.88]);
  els.push([arrow(g, 695, 210, 620, 355, C.line), 0.8]);
  els.push([arrow(g, 420, 290, 520, 355, C.line), 0.84]);
  els.push([box(g, 300, 360, 400, 56, "#141b23", C.teal), 0.88]);
  els.push([TX(g, 500, 383, "textured 3D mesh - geometry now fixed", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.94]);
  els.push([TX(g, 500, 402, "stage 2 polishes detail, not topology", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.98]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 4: stage 2 - fine-tune at 512 resolution", "differentiable rasterizer + latent diffusion prior", function (g) {
  const els = [];
  els.push([box(g, 60, 130, 150, 80, "#141b23", C.teal), 0.05]);
  els.push([TX(g, 135, 162, "textured mesh", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.1]);
  els.push([TX(g, 135, 184, "from DMTet", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.16]);
  els.push([arrow(g, 210, 170, 260, 170, C.line), 0.22]);
  els.push([box(g, 265, 130, 190, 80, "#1d242e", C.line), 0.28]);
  els.push([TX(g, 360, 152, "rasterize 512x512", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.34]);
  els.push([TX(g, 360, 172, "differentiable renderer", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.4]);
  els.push([TX(g, 360, 192, "focal length zooms in", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.46]);
  els.push([arrow(g, 455, 170, 505, 170, C.line), 0.5]);
  els.push([box(g, 510, 130, 150, 80, "#141b23", C.blue), 0.56]);
  els.push([TX(g, 585, 162, "encoder", {"text-anchor": "middle", fill: C.blue, "font-size": 13}), 0.62]);
  els.push([TX(g, 585, 184, "latent z, 64x64", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.68]);
  els.push([arrow(g, 660, 170, 710, 170, C.line), 0.72]);
  els.push([box(g, 715, 130, 145, 80, "#141b23", C.orange), 0.78]);
  els.push([TX(g, 787, 152, "LDM prior", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.84]);
  els.push([TX(g, 787, 172, "Stable Diffusion", {"text-anchor": "middle", fill: C.sub, "font-size": 10}), 0.9]);
  els.push([TX(g, 787, 192, "t in U(0.02, 0.5)", {"text-anchor": "middle", fill: C.sub, "font-size": 10}), 0.94]);
  els.push([arrow(g, 787, 210, 135, 240, C.red), 0.96]);
  els.push([TX(g, 460, 245, "high-res SDS (Eq. 2): gradient gains one factor - the encoder Jacobian dz/dx", {"text-anchor": "middle", fill: C.red, "font-size": 12}), 0.98]);
  els.push([chip(g, 90, 300, 210, "face smoothness regularizer", C.line), 0.86]);
  els.push([chip(g, 330, 300, 210, "frozen environment map", C.line), 0.88]);
  els.push([chip(g, 570, 300, 230, "3000 iters - about 25 minutes", C.teal), 0.9]);
  els.push([box(g, 170, 360, 560, 56, "#141b23", C.teal), 0.94]);
  els.push([TX(g, 450, 383, "fur, stitching, material detail sharpen", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.97]);
  els.push([TX(g, 450, 402, "while the silhouette stays put - geometry barely moves", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.99]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 5: the headline - users prefer it, twice as fast", "1191 pairwise comparisons over 397 DreamFusion prompts", function (g) {
  const els = [];
  const rows = [
    ["vs DreamFusion: realistic", 58.3, C.blue],
    ["vs DreamFusion: detailed", 66.0, C.blue],
    ["vs DreamFusion: both", 61.7, C.teal],
    ["fine vs coarse (Magic3D)", 87.7, C.teal]
  ];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const y = 118 + i * 46;
    els.push([TX(g, 210, y + 18, r[0], {"text-anchor": "end", fill: C.ink, "font-size": 12}), 0.05 + i * 0.06]);
    const w = Math.max(4, Math.round(r[1] * 5.5));
    els.push([box(g, 220, y, w, 26, r[2] === C.teal ? "#12343a" : "#16263c", r[2]), 0.1 + i * 0.06]);
    els.push([TX(g, 228 + w, y + 18, r[1] + "%", {"fill": r[2], "font-size": 12}), 0.14 + i * 0.06]);
  }
  els.push([TX(g, 450, 320, "Amazon MTurk - 3 raters per prompt, videos from a canonical view", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.4]);
  els.push([box(g, 90, 345, 720, 66, "#141b23", C.teal), 0.5]);
  els.push([TX(g, 450, 370, "40 minutes from prompt to engine-ready mesh", {"text-anchor": "middle", fill: C.teal, "font-size": 15}), 0.58]);
  els.push([TX(g, 450, 393, "about 15 min coarse + 25 min fine on 8 A100s - 2x faster than DreamFusion", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.66]);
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
    TX(svg, 40, 54, "Magic3D: Text to 3D in 40 Minutes", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Coarse sparse field first, high-res mesh fine-tuning second - CVPR 2023", { "font-size": 17, fill: C.sub });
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