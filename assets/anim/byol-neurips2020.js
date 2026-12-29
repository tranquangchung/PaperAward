/* BYOL (NeurIPS 2020) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/byol-neurips2020.js"></script>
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
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same dark card as the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* small "photo" tile: sky, hill, sun — used for image + augmented views */
  function photo(parent, x, y, w, h, tint, crop) {
    var g = S("g", null, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: tint.sky || "#22405e" }, g);
    S("circle", { cx: x + w * 0.72, cy: y + h * 0.3, r: w * 0.11, fill: tint.sun || "#f5a623" }, g);
    var hy = y + h * (crop ? 0.62 : 0.68);
    S("path", { d: "M" + x + " " + (y + h) + " L" + x + " " + hy + " Q" + (x + w * 0.5) + " " + (hy - h * 0.25) + " " + (x + w) + " " + hy + " L" + (x + w) + " " + (y + h) + " Z", fill: tint.hill || "#1f6b4f" }, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
    return g;
  }

  function box(parent, x, y, w, h, label, sub, color) {
    var g = S("g", null, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: color, "stroke-width": 2 }, g);
    TX(g, x + w / 2, y + h / 2 - (sub ? 4 : -5), label, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    if (sub) TX(g, x + w / 2, y + h / 2 + 17, sub, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    return g;
  }
  function arrow(parent, x1, y1, x2, y2, color, dash) {
    var a = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2.5, "marker-end": "url(#pwaArr)" };
    if (dash) a["stroke-dasharray"] = "6 5";
    return S("line", a, parent);
  }

  /* ============ scene 1 — two networks on one image ============ */
  step("One unlabeled image, two augmented views, two copies of the same network.",
    "No labels, no negatives — just image x and two random crops of it",
    function (g) {
      photo(g, 60, 180, 150, 130, {});
      TX(g, 135, 345, "image x", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      var v1 = photo(g, 300, 140, 130, 110, { sky: "#1c3f66", hill: "#177a55", sun: "#facc15" });
      var v2 = photo(g, 300, 280, 130, 110, { sky: "#2b3a6e", hill: "#0f5f68", sun: "#fb923c" }, true);
      TX(g, 365, 128, "view v", { "font-size": 15, "text-anchor": "middle", fill: C.teal });
      TX(g, 365, 415, "view v′", { "font-size": 15, "text-anchor": "middle", fill: C.teal });
      arrow(g, 215, 215, 292, 195, C.dim);
      arrow(g, 215, 270, 292, 330, C.dim);
      var b1 = box(g, 530, 150, 190, 74, "online network θ", "encoder + projector + predictor", C.teal);
      var b2 = box(g, 530, 300, 190, 74, "target network ξ", "EMA copy — stop-gradient", C.orange);
      arrow(g, 435, 195, 522, 185, C.teal);
      arrow(g, 435, 335, 522, 337, C.orange);
      var ema = arrow(g, 625, 292, 625, 232, C.purple, true);
      TX(g, 645, 268, "ξ ← 0.996·ξ + 0.004·θ", { "font-size": 15, fill: C.purple });
      TX(g, 60, 460, "Same architecture. θ is trained by gradient descent; ξ only drifts toward θ after every step.",
        { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          v1.setAttribute("opacity", clamp(e * 2, 0, 1));
          v2.setAttribute("opacity", clamp(e * 2 - 0.4, 0, 1));
          b1.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          b2.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          ema.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
        }
      };
    });

  /* ============ scene 2 — the prediction step ============ */
  step("The online view is predicted; the target view is just… regressed onto. Loss = 2 − 2·cosine.",
    "Normalize both vectors → squared error equals 2 minus twice their cosine similarity",
    function (g) {
      /* online chain */
      TX(g, 70, 140, "v", { "font-size": 15, fill: C.dim });
      box(g, 100, 120, 130, 50, "f_θ", "encoder", C.teal);
      box(g, 260, 120, 130, 50, "g_θ", "projector", C.teal);
      box(g, 420, 120, 140, 50, "q_θ", "predictor", C.blue);
      arrow(g, 88, 145, 96, 145, C.teal);
      arrow(g, 232, 145, 256, 145, C.teal);
      arrow(g, 392, 145, 416, 145, C.teal);
      TX(g, 585, 148, "q(z_θ)", { "font-size": 16, fill: C.blue, "font-weight": 700 });
      arrow(g, 562, 145, 578, 145, C.blue);
      /* target chain */
      TX(g, 70, 250, "v′", { "font-size": 15, fill: C.dim });
      box(g, 100, 230, 130, 50, "f_ξ", "target encoder", C.orange);
      box(g, 260, 230, 130, 50, "g_ξ", "target projector", C.orange);
      S("text", { x: 428, y: 260, fill: C.red, "font-size": 22 }, g).textContent = "✂";
      TX(g, 452, 258, "stop-gradient", { "font-size": 14, fill: C.red });
      arrow(g, 88, 255, 96, 255, C.orange);
      arrow(g, 232, 255, 256, 255, C.orange);
      arrow(g, 392, 255, 416, 255, C.orange);
      TX(g, 585, 258, "z′_ξ", { "font-size": 16, fill: C.orange, "font-weight": 700 });
      arrow(g, 562, 255, 578, 255, C.orange);
      /* cosine dial */
      var cx = 790, cy = 220, R = 84;
      S("circle", { cx: cx, cy: cy, r: R, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      arrow(g, cx, cy, cx + R * 0.9, cy, C.dim);
      var tgt = arrow(g, cx, cy, cx + R * 0.9 * Math.cos(-0.45), cy + R * 0.9 * Math.sin(-0.45), C.orange);
      var prd = arrow(g, cx, cy, cx + R * 0.9 * Math.cos(-0.45), cy + R * 0.9 * Math.sin(-0.45), C.teal);
      TX(g, cx, cy + R + 26, "angle = cosine", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      var lossTx = TX(g, 100, 380, "", { "font-size": 26, "font-weight": 800, fill: C.teal });
      TX(g, 100, 412, "L = ‖q̄(z_θ) − z̄′_ξ‖² = 2 − 2·cos(q(z_θ), z′_ξ)   (Eq. 2, symmetrized)",
        { "font-size": 15, fill: C.sub });
      TX(g, 100, 452, "Gradients flow only through θ — the ✂ branch never gets updated by the loss.",
        { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          var ang = lerp2(-1.25, -0.45, e);           /* prediction sweeps toward target */
          prd.setAttribute("x2", cx + R * 0.9 * Math.cos(ang));
          prd.setAttribute("y2", cy + R * 0.9 * Math.sin(ang));
          var cosv = Math.cos(lerp2(0.72, 0.45, e));  /* dial angles → cos 0.75 → 0.9 */
          var loss = 2 - 2 * lerp2(0.6, 0.9, e);
          lossTx.textContent = "loss = " + loss.toFixed(2) + "   (cos " + lerp2(0.6, 0.9, e).toFixed(2) + ")";
        }
      };
    });
  function lerp2(a, b, t) { return a + (b - a) * t; }

  /* ============ scene 3 — why the target lags (EMA) ============ */
  step("The target is a slow blur of the online weights — and that lag is the whole trick.",
    "ξ ← 0.996·ξ + 0.004·θ  (Eq. 1) — τ controls how fast the target chases θ",
    function (g) {
      var x0 = 90, y0 = 430, W = 620, H = 280;
      S("line", { x1: x0, y1: y0, x2: x0 + W, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y0 - H, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, x0 + W / 2, y0 + 30, "training step k", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      TX(g, x0 - 12, y0 - H + 6, "weight", { "font-size": 14, "text-anchor": "end", fill: C.dim });
      /* deterministic paths: online = noisy fast rise, EMA = smooth lag */
      var rnd = mulberry32(777), pts1 = [], pts2 = [], i, N = 120;
      for (i = 0; i <= N; i++) {
        var x = x0 + 20 + (W - 40) * i / N;
        var base = 40 + 190 * (1 - Math.exp(-i / 55));
        pts1.push([x, y0 - clamp(base + (rnd() - 0.5) * 34, 0, H)]);
        var emaV = 40 + 190 * (1 - Math.exp(-(i - 18) / 70));
        pts2.push([x, y0 - clamp(emaV, 0, H)]);
      }
      var p1 = S("path", { d: "M" + pts1.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L"), fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      var p2 = S("path", { d: "M" + pts2.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L"), fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
      TX(g, x0 + 30, 150, "θ (online, SGD)", { "font-size": 15, fill: C.teal });
      TX(g, x0 + 30, 176, "ξ (target, EMA)", { "font-size": 15, fill: C.orange });
      /* right panel: decay counters */
      var c1 = TX(g, 760, 190, "", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var c2 = TX(g, 760, 224, "", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var c3 = TX(g, 760, 258, "", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(g, 760, 160, "old weight share = τ^k", { "font-size": 14, fill: C.dim });
      TX(g, 760, 300, "0.996^100 ≈ 0.67", { "font-size": 14, fill: C.dim });
      TX(g, 760, 324, "0.996^500 ≈ 0.135", { "font-size": 14, fill: C.dim });
      TX(g, 760, 348, "so the target is a moving", { "font-size": 14, fill: C.dim });
      TX(g, 760, 368, "average — hard to fool,", { "font-size": 14, fill: C.dim });
      TX(g, 760, 388, "slow to drift", { "font-size": 14, fill: C.dim });
      TX(g, x0, y0 + 60, "τ = 0.996 base · 0.99 for the ablations · batch 4096 · 1000 epochs on 512 TPU v3 cores (~8 h)",
        { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          var frac1 = Math.floor(N * e), frac2 = Math.floor(N * e);
          p1.setAttribute("opacity", 1); p2.setAttribute("opacity", 1);
          /* draw progressively via stroke-dash trick */
          [p1, p2].forEach(function (p, idx) {
            var pts = idx === 0 ? pts1 : pts2;
            var d = "M" + pts.slice(0, Math.max(2, frac1 + 2)).map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L");
            p.setAttribute("d", d);
          });
          var k = Math.floor(1200 * e);
          c1.textContent = "k = " + k;
          c2.textContent = "τ^k = " + Math.pow(0.996, k).toFixed(3);
          c3.textContent = "τ = 0.996";
        }
      };
    });

  /* ============ scene 4 — the collapse puzzle ============ */
  step("Why doesn't the network just output the same constant for every image?",
    "The predictor + stop-gradient + slow target are what keep embeddings spread out (Table 5)",
    function (g) {
      /* left panel: collapse */
      var lx = 70, ly = 140, lw = 330, lh = 250;
      S("rect", { x: lx, y: ly, width: lw, height: lh, rx: 12, fill: "#141a22", stroke: C.red, "stroke-width": 1.5 }, g);
      TX(g, lx + lw / 2, ly - 14, "no slow target (τ = 0)", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      var rndL = mulberry32(42), dotsL = [], i;
      for (i = 0; i < 14; i++) {
        dotsL.push(S("circle", {
          cx: lx + 60 + rndL() * (lw - 120), cy: ly + 60 + rndL() * (lh - 120),
          r: 6, fill: C.red
        }, g));
      }
      var txL = TX(g, lx + lw / 2, ly + lh + 34, "", { "font-size": 17, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(g, lx + lw / 2, ly + lh + 60, "near-collapse → 0.3% top-1", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* right panel: spread */
      var rx = 560, ry = 140, rw = 330, rh = 250;
      S("rect", { x: rx, y: ry, width: rw, height: rh, rx: 12, fill: "#141a22", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, rx + rw / 2, ry - 14, "BYOL (predictor + stop-grad)", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var rndR = mulberry32(9), dotsR = [], ang, rad;
      for (i = 0; i < 14; i++) {
        ang = rndR() * Math.PI * 2; rad = 40 + rndR() * 70;
        dotsR.push(S("circle", {
          cx: rx + rw / 2 + Math.cos(ang) * rad, cy: ry + rh / 2 + Math.sin(ang) * rad * 0.72,
          r: 6, fill: C.teal
        }, g));
      }
      var txR = TX(g, rx + rw / 2, ry + rh + 34, "", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, rx + rw / 2, ry + rh + 60, "embeddings stay diverse → 72.5% top-1", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 300, "vs", { "font-size": 20, fill: C.dim, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 70, 478, "τ = 1 freezes a random target: 18.8%. τ = 0 (target = online): 0.3%. Full BYOL: 72.5% (Table 5a).",
        { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          var cxc = lx + lw / 2, cyc = ly + lh / 2;
          dotsL.forEach(function (d) {
            var ox = parseFloat(d.getAttribute("cx")), oy = parseFloat(d.getAttribute("cy"));
            d.setAttribute("cx", lerp2(ox, cxc, e * 0.85));
            d.setAttribute("cy", lerp2(oy, cyc, e * 0.85));
            d.setAttribute("opacity", 1 - e * 0.4);
          });
          txL.textContent = e > 0.9 ? "collapse!" : "drifting together…";
          txR.textContent = "spread: 72.5%";
        }
      };
    });

  /* ============ scene 5 — headline result ============ */
  step("BYOL beats the compared contrastive methods on ImageNet linear evaluation — with no negatives.",
    "ImageNet-1k linear eval, ResNet-50, BYOL trained 1000 epochs (Table 1a). Higher is better.",
    function (g) {
      var rows = [
        { name: "CMC (no labels)", v: 66.2, c: C.dim },
        { name: "SimCLR", v: 69.3, c: C.blue },
        { name: "MoCo v2", v: 71.1, c: C.purple },
        { name: "BYOL (this paper)", v: 74.3, c: C.teal },
        { name: "Supervised ref.", v: 76.5, c: C.sub }
      ];
      var x0 = 250, y0 = 150, bh = 44, gap = 22, scale = 4.8; /* px per % */
      var bars = [];
      rows.forEach(function (r, i) {
        var y = y0 + i * (bh + gap);
        TX(g, x0 - 14, y + bh / 2 + 5, r.name, { "font-size": 16, "text-anchor": "end", fill: i === 3 ? C.teal : C.sub, "font-weight": i === 3 ? 700 : 400 });
        var rect = S("rect", { x: x0, y: y, width: 0, height: bh, rx: 6, fill: r.c, opacity: i === 3 ? 1 : 0.55 }, g);
        var val = TX(g, x0 + 10, y + bh / 2 + 6, "", { "font-size": 17, "font-weight": 800, fill: C.ink });
        bars.push({ rect: rect, val: val, r: r });
      });
      S("line", { x1: x0, y1: y0 - 12, x2: x0, y2: y0 + rows.length * (bh + gap) + 4, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 700, 150, "no negatives,", { "font-size": 18, "font-weight": 700, fill: C.teal });
      TX(g, 700, 176, "no batch mining,", { "font-size": 18, "font-weight": 700, fill: C.teal });
      TX(g, 700, 202, "just two views.", { "font-size": 18, "font-weight": 700, fill: C.teal });
      TX(g, 700, 244, "Scaling: RN50 ×2 → 77.4%", { "font-size": 15, fill: C.sub });
      TX(g, 700, 268, "RN200 → 79.6% (Table 1b)", { "font-size": 15, fill: C.sub });
      TX(g, 700, 300, "16% lower error than", { "font-size": 14, fill: C.dim });
      TX(g, 700, 320, "SimCLR (ResNet-50)", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b, i) {
            var local = clamp(e * 1.6 - i * 0.12, 0, 1);
            var w = b.r.v * scale * local;
            b.rect.setAttribute("width", w.toFixed(1));
            b.val.setAttribute("x", x0 + w + 12);
            b.val.textContent = local > 0.15 ? b.r.v.toFixed(1) + "%" : "";
          });
        }
      };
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
    var defs = S("defs", null, svg);
    var mk = S("marker", { id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.sub }, mk);
    TX(svg, 40, 54, "How BYOL learns without negatives", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One network predicts an EMA copy of itself on another view of the same image — 74.3% ImageNet top-1.",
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