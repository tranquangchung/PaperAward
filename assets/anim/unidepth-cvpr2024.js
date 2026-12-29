/* UniDepth: Universal Monocular Metric Depth Estimation
   Piccinelli, Yang, Sakaridis, Segu, Li, Van Gool & Yu - CVPR 2024 - 5 scenes.
   All numbers from the paper (arxiv 2403.18913): Eqs 1-5, Tables 1-5. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  /* ---- scene 1: the entanglement problem ---- */
  step("One photo, metric depth — but the camera is entangled", "In Cartesian xyz, depth error bends the whole point.",
    function (g, t) {
      heading(g, "Why Cartesian xyz fails on new cameras");
      /* spherical mini-diagram */
      var sx = 90, sy = 300;
      arrow(g, sx, sy, sx + 130, sy, C.dim);
      arrow(g, sx, sy, sx, sy - 130, C.dim);
      TX(g, sx + 140, sy + 5, "φ", { fill: C.sub, "font-size": 14 });
      TX(g, sx - 4, sy - 140, "z", { fill: C.sub, "font-size": 14 });
      var ang = 0.9, L = 95;
      var px = sx + L * Math.cos(ang), py = sy - L * Math.sin(ang);
      S("line", { x1: sx, y1: sy, x2: px, y2: py, stroke: C.blue, "stroke-width": 3 }, g);
      S("circle", { cx: px, cy: py, r: 5, fill: C.blue }, g);
      TX(g, px + 8, py - 8, "prediction", { fill: C.blue, "font-size": 13 });
      var gx = sx + (L - 22) * Math.cos(ang), gy = sy - (L - 22) * Math.sin(ang);
      S("circle", { cx: gx, cy: gy, r: 5, fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
      TX(g, sx + 70, sy - 60, "εz along ONE ray:", { fill: C.blue, "font-size": 14, "font-weight": "bold" });
      TX(g, sx + 70, sy - 40, "camera untouched", { fill: C.blue, "font-size": 13 });
      /* cartesian mini-diagram */
      var cx = 380, cy = 300;
      arrow(g, cx, cy, cx + 150, cy, C.dim);
      arrow(g, cx, cy, cx, cy - 130, C.dim);
      arrow(g, cx, cy, cx - 55, cy + 45, C.dim);
      TX(g, cx + 160, cy + 5, "x", { fill: C.sub, "font-size": 14 });
      TX(g, cx - 4, cy - 140, "z", { fill: C.sub, "font-size": 14 });
      var qx = cx + 95, qy = cy - 70;
      S("line", { x1: cx, y1: cy, x2: qx, y2: qy, stroke: C.orange, "stroke-width": 3 }, g);
      S("circle", { cx: qx, cy: qy, r: 5, fill: C.orange }, g);
      S("line", { x1: cx, y1: cy, x2: qx - 34, y2: qy - 34, stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "6 4" }, g);
      S("circle", { cx: qx - 34, cy: qy - 34, r: 5, fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
      TX(g, 450, 218, "GT", { fill: C.ink, "font-size": 13 });
      TX(g, 400, 160, "εz bends x, y AND z:", { fill: C.red, "font-size": 14, "font-weight": "bold" });
      TX(g, 400, 180, "gradients entangle camera+depth", { fill: C.red, "font-size": 13 });
      card(g, 640, 150, 300, 210, C.teal, "UniDepth's two fixes", [
        "1. output = (θ, φ, z) angles",
        "   + log-depth, not xyz",
        "2. camera is self-prompted:",
        "   predicted per-pixel, fed",
        "   in via cross-attention,",
        "   gradients stopped at F"
      ]);
      TX(g, 60, 400, "Since x = rx·z in Cartesian space, a depth mistake and a calibration mistake are",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 428, "the same error to the loss. The pseudo-spherical output splits them apart (Fig.1).",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    });
  /* ---- scene 2: architecture ---- */
  step("The pipeline: one image, two augmented views, shared weights", "Camera self-prompts the depth module.",
    function (g, t) {
      heading(g, "UniDepth architecture (Fig.2)");
      function box(x, y, w, h, col, label) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141a22", stroke: col, "stroke-width": 2 }, g);
        TX(g, x + w / 2, y + h / 2 + 5, label, { fill: C.ink, "font-size": 14, "font-weight": "bold", "text-anchor": "middle" });
      }
      box(60, 215, 110, 50, C.dim, "image I");
      arrow(g, 170, 240, 225, 240, C.dim);
      TX(g, 175, 228, "T1, T2", { fill: C.sub, "font-size": 13 });
      box(225, 215, 130, 50, C.blue, "Encoder F");
      arrow(g, 355, 228, 430, 190, C.red);
      arrow(g, 355, 252, 430, 290, C.dim);
      TX(g, 360, 210, "detach", { fill: C.red, "font-size": 12 });
      box(430, 160, 165, 55, C.orange, "Camera Module");
      box(430, 262, 165, 55, C.teal, "Depth Module");
      arrow(g, 512, 215, 512, 260, C.orange);
      TX(g, 520, 242, "C", { fill: C.orange, "font-size": 14, "font-weight": "bold" });
      arrow(g, 595, 187, 690, 187, C.dim);
      box(690, 160, 120, 55, C.orange, "SHE → E");
      arrow(g, 750, 215, 750, 289, C.dim);
      arrow(g, 750, 289, 602, 289, C.dim);
      TX(g, 758, 250, "K,V", { fill: C.sub, "font-size": 13 });
      arrow(g, 810, 187, 875, 187, C.dim);
      TX(g, 882, 192, "C₁", { fill: C.ink, "font-size": 15, "font-weight": "bold" });
      arrow(g, 512, 317, 512, 355, C.dim);
      TX(g, 445, 378, "Z¹log  →  O = C‖Z", { fill: C.ink, "font-size": 14, "font-weight": "bold" });
      TX(g, 60, 410, "Cross-attention: depth features (Q) attend to the spherical-harmonic camera",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 438, "embedding (K,V) — D|E = MLP(CA(D,E)). Losses: LλMSE on (θ,φ,log z) + 0.1·Lcon.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    });
  /* ---- scene 3: self-promptable camera ---- */
  step("No intrinsics given — the model bootstraps them", "Size-normalized residuals + smooth angular field.",
    function (g, t) {
      heading(g, "Self-promptable camera");
      card(g, 60, 160, 270, 190, C.blue, "Intrinsics as residuals", [
        "fx = Δfx · W/2",
        "fy = Δfy · H/2",
        "cx = Δcx · W/2, cy = Δcy · H/2",
        "resolution-invariant by design",
        "ray: r = K⁻¹[u, v, 1]ᵀ"
      ]);
      card(g, 360, 160, 270, 190, C.orange, "Dense per-pixel angles", [
        "C ∈ R^(H×W×2)",
        "azimuth θ, elevation φ",
        "every pixel votes on",
        "the camera — not one global K",
        "overfits alone → detach helps"
      ]);
      card(g, 660, 160, 280, 190, C.teal, "SHE (Eq.1)", [
        "Y(θ,φ) = α·P(cosθ)·e^(imφ)",
        "81 harmonics, l ≤ 8",
        "nearby rays → similar E",
        "smooth camera field,",
        "no per-pixel noise"
      ]);
      TX(g, 60, 400, "Conditioning flows one way: E is injected into depth features through cross-attention,",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 428, "while the stop-gradient keeps depth error εz from re-training the camera (ablation:",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 452, "without detach, OOD δ1 drops 57.06 → 46.60; without the camera, 48.38).",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    });
  /* ---- scene 4: zero-shot δ1 bars ---- */
  step("Zero-shot on nuScenes — never trained, still wins", "δ1 accuracy, no intrinsics input, no fine-tuning.",
    function (g, t) {
      heading(g, "δ1 ↑ on unseen data (Table 1)");
      var bars = [
        { label: "UniDepth ViT-L (zero-shot)", val: 86.2, color: C.blue },
        { label: "Metric3D (zero-shot)", val: 72.3, color: C.orange },
        { label: "iDisc (zero-shot)", val: 39.4, color: C.red }
      ];
      var y0 = 170, sp = 64, h = 30, x0 = 430, W = 400, SCALE = 100;
      var ups = [];
      for (var i = 0; i < bars.length; i++) {
        (function (b, i) {
          var y = y0 + i * sp;
          TX(g, x0 - 14, y + 20, b.label, { fill: C.ink, "font-size": 13, "text-anchor": "end" });
          S("rect", { x: x0, y: y, width: W, height: h, fill: "rgba(0,0,0,0.05)", rx: 4 }, g);
          var fill = S("rect", { x: x0, y: y, width: 1, height: h, fill: b.color, rx: 4 }, g);
          var v = TX(g, x0 + 8, y + 20, "", { fill: C.ink, "font-size": 14, "font-weight": "bold", "text-anchor": "start" });
          ups.push(function (tt) {
            var p = ease(clamp((tt - 0.1 - i * 0.15) / 0.6, 0, 1));
            var val = b.val * p;
            fill.setAttribute("width", Math.max(1, W * val / SCALE));
            v.textContent = val.toFixed(1) + "%";
            v.setAttribute("x", x0 + W * val / SCALE + 10);
          });
        })(bars[i], i);
      }
      TX(g, 60, 400, "Same table: SUN-RGBD δ1 96.6, DDAD 86.4, DIODE 77.1 — all zero-shot. Averaged over",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 428, "8 datasets: +34.0% SIlog, +12.3% δ1, +12.3% FA. Rows using predicted intrinsics (‡)",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 452, "even beat models given ground-truth cameras on ETH3D and IBims-1 SIlog.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); } };
    });
  /* ---- scene 5: headline results ---- */
  step("Universal metric depth, with a quarter of the data", "KITTI #1, NYU zero-shot > in-domain trainers.",
    function (g, t) {
      heading(g, "The headline numbers");
      card(g, 60, 160, 270, 190, C.blue, "KITTI (Table 3)", [
        "δ1 93.4, A.Rel 4.21",
        "SIlog 5.84 — ranked #1",
        "on the official benchmark",
        "+15.5% SIlog over #2",
        "without ever training on it"
      ]);
      card(g, 360, 160, 270, 190, C.teal, "NYU zero-shot (Table 2)", [
        "δ1 98.4 vs 93.8 (iDisc",
        "trained IN-domain)",
        "RMS 0.201, SIlog 5.27",
        "beats models that saw NYU",
        "during training"
      ]);
      card(g, 660, 160, 280, 190, C.orange, "Data efficiency (Table 4)", [
        "3M images vs Metric3D 8M",
        "same setup, ConvNeXt-L",
        "KITTI SIlog 6.66 vs 7.28",
        "NYU SIlog 6.69 vs 9.13",
        "500k iters still ahead"
      ]);
      TX(g, 60, 400, "Honest limit: on scale-sensitive ETH3D and IBims-1, FA drops 11.8% and 31.4% even",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 428, "as SIlog improves 36.9% / 28.5% — scale-invariant metrics hide per-point errors.",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 452, "Decouple the output space, stop the gradients, and one image really is enough.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "UniDepth: Universal Monocular Metric Depth Estimation", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Piccinelli et al., CVPR 2024 — self-prompted camera + pseudo-spherical output; metric depth that transfers zero-shot and tops KITTI.",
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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