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
  /* ============ scene 1 — the SDF idea ============ */
  step("A signed distance field assigns every point in space a number: negative inside, zero on the surface, positive outside.",
    "The shape is just the zero iso-surface {x : SDF(x) = 0} — continuous, watertight, and carrying normals",
    function (g) {
      var lg = S("g", {}, g);
      S("circle", { cx: 250, cy: 255, r: 78, fill: "none", stroke: C.teal, "stroke-width": 2.4 }, lg);
      var inside = [[230,240],[262,272],[244,286],[272,234],[224,272],[256,250],[238,258],[266,262]];
      var outside = [[148,178],[342,188],[158,332],[332,342],[250,146],[136,258],[358,262],[250,372],[178,158],[322,156],[178,352],[326,348]];
      var di = [], dobj = [];
      inside.forEach(function (p) { di.push(S("circle", { cx: p[0], cy: p[1], r: 4, fill: C.red }, lg)); });
      outside.forEach(function (p) { dobj.push(S("circle", { cx: p[0], cy: p[1], r: 4, fill: C.blue }, lg)); });
      TX(lg, 250, 312, "s < 0", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      TX(lg, 250, 372 + 26, "zero iso-surface = the shape", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      var leg = S("g", {}, g);
      S("circle", { cx: 70, cy: 436, r: 5, fill: C.red }, leg);
      TX(leg, 84, 441, "inside  s < 0", { "font-size": 13, fill: C.sub });
      S("circle", { cx: 220, cy: 436, r: 5, fill: "none", stroke: C.teal, "stroke-width": 2 }, leg);
      TX(leg, 234, 441, "surface  s = 0", { "font-size": 13, fill: C.sub });
      S("circle", { cx: 380, cy: 436, r: 5, fill: C.blue }, leg);
      TX(leg, 394, 441, "outside  s > 0", { "font-size": 13, fill: C.sub });
      var rg = S("g", {}, g);
      box(rg, 500, 140, 240, 52, C.blue, "mesh → 500k (x, s) samples", 14);
      arrow(rg, 620, 192, 620, 226, C.dim);
      box(rg, 500, 230, 240, 52, C.violet, "train decoder f(z, x) → s", 14);
      arrow(rg, 620, 282, 620, 316, C.dim);
      box(rg, 500, 320, 240, 52, C.teal, "shape = {x : f(z, x) = 0}", 14);
      TX(rg, 620, 408, "one network per class, not per shape", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(clamp(t * 3.2, 0, 1));
          lg.setAttribute("opacity", e);
          leg.setAttribute("opacity", ease(clamp(t * 3.2 - 0.6, 0, 1)));
          rg.setAttribute("opacity", ease(clamp(t * 3.2 - 1.2, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — auto-decoder ============ */
  step("The auto-decoder drops the encoder: every shape owns a latent vector optimized jointly with the decoder weights.",
    "At inference the encoder is replaced by an optimizer — MAP estimation of z from the shape's samples",
    function (g) {
      var top = S("g", {}, g);
      TX(top, 60, 166, "auto-encoder", { "font-size": 15, fill: C.dim, "font-weight": 700 });
      box(top, 170, 176, 90, 44, C.dim, "x", 15);
      arrow(top, 260, 198, 292, 198, C.dim);
      box(top, 296, 176, 116, 44, C.dim, "encoder", 15);
      arrow(top, 412, 198, 444, 198, C.dim);
      box(top, 448, 176, 64, 44, C.dim, "z", 15);
      arrow(top, 512, 198, 544, 198, C.dim);
      box(top, 548, 176, 116, 44, C.dim, "decoder", 15);
      arrow(top, 664, 198, 696, 198, C.dim);
      box(top, 700, 176, 90, 44, C.dim, "x̂", 15);
      S("line", { x1: 330, y1: 180, x2: 380, y2: 216, stroke: C.red, "stroke-width": 2.4 }, top);
      S("line", { x1: 380, y1: 180, x2: 330, y2: 216, stroke: C.red, "stroke-width": 2.4 }, top);
      TX(top, 60, 250, "needs a trained encoder that generalizes to new shapes", { "font-size": 13, fill: C.red });
      var bot = S("g", {}, g);
      TX(bot, 60, 316, "auto-decoder", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      box(bot, 170, 326, 130, 44, C.violet, "zᵢ (optimized)", 14);
      box(bot, 320, 326, 64, 44, C.blue, "x", 15);
      TX(bot, 402, 354, "→", { "font-size": 20, fill: C.sub });
      box(bot, 424, 326, 150, 44, C.teal, "f decoder", 15);
      arrow(bot, 574, 348, 616, 348, C.dim);
      box(bot, 620, 326, 90, 44, C.orange, "ŝ", 15);
      arrow(bot, 665, 370, 235, 386, C.teal);
      TX(bot, 330, 414, "∂L/∂z — codes trained together with the weights", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(bot, 60, 284, "no encoder at all — inference is optimization, not a forward pass", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(clamp(t * 3.2, 0, 1));
          top.setAttribute("opacity", e);
          bot.setAttribute("opacity", ease(clamp(t * 3.2 - 1.0, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — data and loss ============ */
  step("Training data: 500k SDF samples per shape from 100 virtual cameras; the loss is a clamped L1 plus an L2 code prior.",
    "δ = 0.01 focuses all capacity on a thin shell around the surface; half of every batch carries negative samples",
    function (g) {
      var lg = S("g", {}, g);
      S("polygon", { points: "110,320 185,170 260,320", fill: "none", stroke: C.dim, "stroke-width": 1.8 }, lg);
      var pts = [[150,290],[185,200],[220,290],[185,300],[160,250],[210,250],[185,240],[135,310],[235,310],[185,180],[170,270],[200,270]];
      pts.forEach(function (p) { S("circle", { cx: p[0], cy: p[1], r: 3.4, fill: C.blue }, lg); });
      TX(lg, 185, 352, "samples dense near the surface", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(lg, 185, 374, "100 virtual cameras orient the normals", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var rg = S("g", {}, g);
      TX(rg, 690, 160, "clamped L1: errors beyond δ cost nothing", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      S("line", { x1: 510, y1: 240, x2: 870, y2: 240, stroke: C.sub, "stroke-width": 1.8 }, rg);
      S("rect", { x: 682, y: 226, width: 16, height: 28, fill: C.orange, opacity: 0.85 }, rg);
      TX(rg, 690, 216, "clamp at δ = 0.01", { "font-size": 13, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(rg, 510, 268, "−1", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(rg, 690, 268, "0", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(rg, 870, 268, "+1", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(rg, 690, 310, "only the sign + near-surface distance matter", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(rg, 690, 344, "+ prior:  (1/σ²)‖z‖²  keeps codes small", { "font-size": 14, fill: C.violet, "text-anchor": "middle", "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 185, c: C.blue, label: "samples / shape" },
        { x: 480, c: C.violet, label: "virtual cameras" },
        { x: 775, c: C.orange, label: "samples / batch" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 3.2, 0, 1));
          lg.setAttribute("opacity", e);
          rg.setAttribute("opacity", ease(clamp(t * 3.2 - 0.8, 0, 1)));
          ctr.set(["500k", "100", "16384"]);
        }
      };
    });

  /* ============ scene 4 — architecture ============ */
  step("Architecture: 8 fully connected layers, 512 wide, with the latent code re-concatenated at layer 4 (skip).",
    "Ablation: without the skip the loss plateaus past 4 layers (9.7); with it, 8 layers reach 5.7 test loss",
    function (g) {
      var chain = S("g", {}, g);
      TX(chain, 60, 148, "z ⊕ xyz  (259-dim input)", { "font-size": 13, fill: C.sub });
      var xs = [60, 162, 264, 366, 468, 570, 672, 774];
      xs.forEach(function (x, i) { box(chain, x, 170, 84, 46, i === 3 ? C.orange : C.blue, "FC" + (i + 1), 13); });
      S("line", { x1: 408, y1: 170, x2: 408, y2: 128, stroke: C.teal, "stroke-width": 1.8 }, chain);
      S("line", { x1: 408, y1: 128, x2: 470, y2: 128, stroke: C.teal, "stroke-width": 1.8 }, chain);
      S("line", { x1: 470, y1: 128, x2: 470, y2: 164, stroke: C.teal, "stroke-width": 1.8 }, chain);
      S("line", { x1: 464, y1: 156, x2: 470, y2: 166, stroke: C.teal, "stroke-width": 1.8 }, chain);
      S("line", { x1: 476, y1: 156, x2: 470, y2: 166, stroke: C.teal, "stroke-width": 1.8 }, chain);
      TX(chain, 440, 118, "+ z  →  512-dim", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      arrow(chain, 858, 193, 892, 193, C.dim);
      TX(chain, 898, 198, "tanh", { "font-size": 13, fill: C.orange });
      var ab = S("g", {}, g);
      TX(ab, 60, 268, "depth ablation — test loss (lower better):", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 330, y: 300, width: 130, height: 96, fill: C.red, opacity: 0.85 }, ab);
      TX(ab, 395, 292, "9.7  no skip", { "font-size": 13, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      S("rect", { x: 510, y: 336, width: 130, height: 60, fill: C.teal, opacity: 0.85 }, ab);
      TX(ab, 575, 328, "5.7  with skip", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(ab, 60, 430, "ReLU + dropout 0.2 + weight norm; skip re-injects the code at layer 4", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(clamp(t * 3.2, 0, 1));
          chain.setAttribute("opacity", e);
          ab.setAttribute("opacity", ease(clamp(t * 3.2 - 1.0, 0, 1)));
        }
      };
    });

  /* ============ scene 5 — completion by MAP ============ */
  step("Inference on a partial depth scan: freeze the decoder and optimize one code with free-space constraints.",
    "Completion beats 3D-EPN on every metric — plane Chamfer median 0.37 vs 1.63",
    function (g) {
      var scan = S("g", {}, g);
      var arc = [];
      for (var i = 0; i <= 10; i++) { arc.push([110 + i * 4, 180 + i * 18]); }
      for (var j = 0; j <= 8; j++) { arc.push([150 + j * 14, 360]); }
      arc.forEach(function (p) { S("circle", { cx: p[0], cy: p[1], r: 3.6, fill: C.teal }, scan); });
      TX(scan, 175, 382, "depth scan (partial)", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(scan, 175, 402, "free space enforced where s > 0", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var mid = S("g", {}, g);
      box(mid, 360, 220, 140, 50, C.violet, "f decoder (frozen)", 13);
      box(mid, 560, 220, 80, 50, C.orange, "z", 16);
      arrow(mid, 500, 238, 552, 238, C.dim);
      arrow(mid, 600, 278, 600, 300, C.teal);
      arrow(mid, 600, 300, 430, 300, C.teal);
      arrow(mid, 430, 300, 430, 278, C.teal);
      TX(mid, 515, 326, "MAP: descend z (per-sample gradients)", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      var out = S("g", {}, g);
      S("rect", { x: 720, y: 180, width: 150, height: 180, fill: "none", stroke: C.teal, "stroke-width": 2.2 }, out);
      S("line", { x1: 720, y1: 180, x2: 870, y2: 360, stroke: C.line, "stroke-width": 1.2 }, out);
      S("line", { x1: 870, y1: 180, x2: 720, y2: 360, stroke: C.line, "stroke-width": 1.2 }, out);
      TX(out, 795, 396, "watertight completion", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "plane CD median — DeepSDF" },
        { x: 700, c: C.red, label: "plane CD median — 3D-EPN" }
      ]);
      return {
        update: function (t) {
          var e1 = ease(clamp(t * 3.2, 0, 1));
          var e2 = ease(clamp(t * 3.2 - 0.7, 0, 1));
          var e3 = ease(clamp(t * 3.2 - 1.4, 0, 1));
          scan.setAttribute("opacity", e1);
          mid.setAttribute("opacity", e2);
          out.setAttribute("opacity", e3);
          ctr.set(["0.37", "1.63"]);
        }
      };
    });

  /* ============ scene 6 — headline result ============ */
  step("Headline: state-of-the-art reconstruction and completion from a single 7.4 MB decoder.",
    "Known-car CD mean 0.084 (×10³) vs 0.157 for AtlasNet-25; EMD 0.043 matches OGN at ~1/20 the size",
    function (g) {
      var bars = S("g", {}, g);
      TX(bars, 60, 148, "Chamfer distance, known cars (×10³, lower is better)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var rows = [["OGN", 0.167, C.dim], ["AtlasNet-25", 0.157, C.dim], ["DeepSDF", 0.084, C.teal]];
      var rects = [];
      rows.forEach(function (r, i) {
        var y = 178 + i * 46;
        TX(bars, 160, y + 20, r[0], { "font-size": 14, fill: r[2] === C.dim ? C.sub : C.teal, "text-anchor": "end", "font-weight": 700 });
        var w = r[1] * 1500;
        rects.push(S("rect", { x: 175, y: y, width: w, height: 28, rx: 4, fill: r[2], opacity: 0.9 }, bars));
        TX(bars, 175 + w + 10, y + 20, r[1].toFixed(3), { "font-size": 14, fill: r[2] === C.dim ? C.sub : C.teal, "font-weight": 700 });
      });
      var comp = S("g", {}, g);
      box(comp, 600, 150, 190, 54, C.dim, "512³ bitmap: 16.8 MB", 13);
      arrow(comp, 695, 204, 695, 232, C.dim);
      box(comp, 600, 236, 190, 54, C.teal, "DeepSDF: 7.4 MB", 15);
      TX(comp, 695, 322, "vs 0.42 GB for 3D-EPN", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(comp, 695, 348, "whole ShapeNet class in one net", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "model size" },
        { x: 480, c: C.teal, label: "CD mean, known cars" },
        { x: 760, c: C.blue, label: "EMD mean, known cars" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 3.2, 0, 1));
          bars.setAttribute("opacity", e);
          comp.setAttribute("opacity", ease(clamp(t * 3.2 - 0.8, 0, 1)));
          ctr.set(["7.4 MB", "0.084", "0.043"]);
        }
      };
    });  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "DeepSDF: Shapes as Signed Distance Fields", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One latent-code-conditioned decoder regresses SDFs for whole ShapeNet classes in 7.4 MB.",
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