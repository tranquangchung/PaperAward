/* DoRA: Weight-Decomposed Low-Rank Adaptation (ICML 2024) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dora-icml2024.js"></script>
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

  /* ---------- palette (same dark card as the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", node: "#8fbc8f"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, color, w, dash) {
    var a = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 2.5, fill: "none" };
    if (dash) a["stroke-dasharray"] = dash;
    var ln = S("line", a, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    S("path", {
      d: "M" + x2 + " " + y2 +
        " L" + (x2 - L * Math.cos(ang - 0.42)) + " " + (y2 - L * Math.sin(ang - 0.42)) +
        " L" + (x2 - L * Math.cos(ang + 0.42)) + " " + (y2 - L * Math.sin(ang + 0.42)) + " Z",
      fill: color, stroke: "none"
    }, g);
    return ln;
  }
  /* live arrow whose endpoint follows a scene value; returns {set(x2,y2)} */
  function liveArrow(g, x1, y1, color, w) {
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 3, fill: "none" }, g);
    var hd = S("path", { d: "M0 0", fill: color, stroke: "none" }, g);
    var L = 10;
    return {
      set: function (x2, y2) {
        ln.setAttribute("x2", x2); ln.setAttribute("y2", y2);
        var ang = Math.atan2(y2 - y1, x2 - x1);
        hd.setAttribute("d", "M" + x2 + " " + y2 +
          " L" + (x2 - L * Math.cos(ang - 0.42)) + " " + (y2 - L * Math.sin(ang - 0.42)) +
          " L" + (x2 - L * Math.cos(ang + 0.42)) + " " + (y2 - L * Math.sin(ang + 0.42)) + " Z");
      }
    };
  }
  /* simple animated bar chart; data: [{label, value, color, vmax}] */
  function bars(g, data, x0, yBase, bw, gap, hMax, vFmt) {
    var recs = [];
    for (var i = 0; i < data.length; i++) {
      var d = data[i], x = x0 + i * (bw + gap);
      var rect = S("rect", { x: x, y: yBase, width: bw, height: 0, rx: 4, fill: d.color }, g);
      var val = TX(g, x + bw / 2, yBase - 8, "", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, x + bw / 2, yBase + 22, d.label, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      recs.push({ rect: rect, val: val, d: d, x: x });
    }
    return {
      update: function (t) {
        for (var i = 0; i < recs.length; i++) {
          var r = recs[i], e = ease(clamp(t * 1.4 - i * 0.12, 0, 1));
          var h = (r.d.value / r.d.vmax) * hMax * e;
          r.rect.setAttribute("y", yBase - h);
          r.rect.setAttribute("height", h);
          r.val.setAttribute("y", yBase - h - 8);
          r.val.textContent = e > 0.55 ? (vFmt ? vFmt(r.d.value) : String(r.d.value)) : "";
        }
      }
    };
  }

  /* ============ scene 1: LoRA's coupled lump ============ */
  step(
    "LoRA learns one low-rank update, ΔW = BA. Every weight column gets pushed along the same BA vector, so length and heading change together.",
    "Diagnostic: LoRA's magnitude and direction changes correlate at +0.83 - stretching a column always turns it too.",
    function (g) {
      var O = [185, 350], sc = 62;
      var cols = [[1.15, 0.30], [0.70, 1.05], [1.05, -0.45]];
      var u = [0.85, -0.50]; /* the shared BA direction */
      TX(g, 60, 140, "Three weight columns of W₀ (dashed) after one LoRA update (solid):", { "font-size": 17, fill: C.sub });
      TX(g, 60, 166, "all three slide along the same BA arrow — length and angle move as one lump.", { "font-size": 17, fill: C.dim });
      for (var i = 0; i < cols.length; i++) {
        var cx = O[0] + i * 12, cy = O[1] - i * 8;
        var x1 = O[0] + cols[i][0] * sc, y1 = O[1] - cols[i][1] * sc;
        var x2 = x1 + u[0] * sc, y2 = y1 - u[1] * sc;
        arrow(g, cx, cy, x1, y1, C.dim, 2, "5 5");
        arrow(g, cx, cy, x2, y2, C.red, 3);
        arrow(g, x1, y1, x2, y2, C.orange, 2, "3 4");
      }
      TX(g, O[0] + 150, O[1] - 10, "BA (same push for every column)", { "font-size": 15, fill: C.orange });
      TX(g, 70, 455, "W₀ columns (frozen)", { "font-size": 15, fill: C.dim });
      var chip = TX(g, 520, 200, "", { "font-size": 18, "font-weight": 800, fill: C.red });
      return {
        update: function (t) {
          chip.textContent = t > 0.45 ? "ΔM ↑ and ΔD ↑ together: corr = +0.83" : "";
        }
      };
    }
  );

  /* ============ scene 2: decompose into magnitude and direction ============ */
  step(
    "Every weight column is a length times a heading: w = m · (w/‖w‖c). DoRA makes the magnitude m trainable — just k scalars — and freezes the base.",
    "Init: m = ‖W₀‖c and V = W₀, so the product starts exactly at the pre-trained weight.",
    function (g) {
      /* toy column w = (3, 4), ‖w‖ = 5, unit dir = (0.6, 0.8) */
      var O = [170, 360], sc = 34;
      TX(g, 60, 140, "One column:  w = (3, 4)   →   ‖w‖c = 5.0   and   unit direction (0.60, 0.80)", { "font-size": 18, fill: C.sub });
      arrow(g, O[0], O[1], O[0] + 3 * sc, O[1] - 4 * sc, C.ink, 3.5);
      TX(g, O[0] + 120, O[1] - 160, "w", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* magnitude panel */
      var mBox = S("rect", { x: 520, y: 190, width: 380, height: 88, rx: 10, fill: "#122a24", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 540, 222, "m = ‖w‖c = 5.0", { "font-size": 20, "font-weight": 800, fill: C.teal });
      TX(g, 540, 252, "magnitude — trainable, k scalars per matrix", { "font-size": 15, fill: C.sub });
      /* direction panel */
      S("rect", { x: 520, y: 300, width: 380, height: 88, rx: 10, fill: "#12202e", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 540, 332, "V/‖V‖c = (0.60, 0.80)", { "font-size": 20, "font-weight": 800, fill: C.blue });
      TX(g, 540, 362, "direction — base frozen; LoRA rotates only this", { "font-size": 15, fill: C.sub });
      var link = arrow(g, O[0] + 3 * sc + 14, O[1] - 4 * sc + 10, 508, 234, C.teal, 2, "4 4");
      var link2 = arrow(g, O[0] + 3 * sc + 14, O[1] - 4 * sc + 24, 508, 344, C.blue, 2, "4 4");
      var eq = TX(g, 60, 448, "W = m · V/‖V‖c        (column-wise L₂ norm ‖·‖c)", { "font-size": 19, "font-weight": 700, fill: C.ink });
      return {
        update: function (t) {
          var e = ease(t);
          link.setAttribute("opacity", e);
          link2.setAttribute("opacity", e);
          eq.setAttribute("opacity", clamp(t * 1.6 - 0.6, 0, 1));
        }
      };
    }
  );

  /* ============ scene 3: the DoRA update on the toy column ============ */
  step(
    "DoRA's update: m grows 5.0 → 5.5 while BA rotates the direction by (0.4, −0.3); renormalizing the column gives w′ = (4.92, 2.46).",
    "W′ = m (W₀ + BA)/‖W₀ + BA‖c — at B = 0 this collapses to W₀, so training starts at the pre-trained model.",
    function (g) {
      var O = [190, 360], sc = 34;
      var w = [3, 4], wp = [4.92, 2.46];
      TX(g, 60, 140, "Training step on the same column:", { "font-size": 18, fill: C.sub });
      var live = liveArrow(g, O[0], O[1], C.teal, 4);
      arrow(g, O[0], O[1], O[0] + w[0] * sc, O[1] - w[1] * sc, C.dim, 2, "5 5");
      TX(g, O[0] + w[0] * sc + 10, O[1] - w[1] * sc, "w = (3, 4)", { "font-size": 16, fill: C.dim });
      TX(g, O[0] - 30, O[1] + 34, "O", { "font-size": 15, fill: C.dim });
      var mTx = TX(g, 560, 200, "m: 5.0 → 5.0", { "font-size": 22, "font-weight": 800, fill: C.teal });
      TX(g, 560, 232, "magnitude knob does the growing", { "font-size": 15, fill: C.sub });
      var dTx = TX(g, 560, 300, "direction: (0.60, 0.80) → (0.60, 0.80)", { "font-size": 18, "font-weight": 700, fill: C.blue });
      TX(g, 560, 332, "LoRA's BA does the rotating", { "font-size": 15, fill: C.sub });
      var ren = TX(g, 560, 392, "", { "font-size": 17, "font-weight": 700, fill: C.orange });
      var out = TX(g, 560, 440, "", { "font-size": 19, "font-weight": 800, fill: C.ink });
      return {
        update: function (t) {
          var e = ease(t);
          live.set(O[0] + lerp(w[0], wp[0], e) * sc, O[1] - lerp(w[1], wp[1], e) * sc);
          mTx.textContent = "m: 5.0 → " + lerp(5.0, 5.5, e).toFixed(1);
          dTx.textContent = "direction: (0.60, 0.80) → (" + lerp(0.60, 1.0, e).toFixed(2) + ", " + lerp(0.80, 0.5, e).toFixed(2) + ")";
          ren.textContent = t > 0.7 ? "renormalize: (1.0, 0.5)/‖·‖c = (0.89, 0.45)" : "";
          out.textContent = t > 0.85 ? "w′ = 5.5 · (0.89, 0.45) = (4.92, 2.46)" : "";
        }
      };
    }
  );

  /* ============ scene 4: the gradient gets rescaled and projected ============ */
  step(
    "Because the column is renormalized, the gradient is rescaled by m/‖V′‖c and its radial part is projected away — only the turning component survives.",
    "Detach the norms from the graph: −24.4% memory on LLaMA, −12.4% on VL-BART, accuracy within 0.2.",
    function (g) {
      var O = [200, 350];
      TX(g, 60, 140, "Gradient of the raw weight, ∇W′L (red) — split against the column direction V′ (blue):", { "font-size": 17, fill: C.sub });
      /* V' direction unit */
      var dvec = [0.89, 0.45];
      arrow(g, O[0], O[1], O[0] + dvec[0] * 200, O[1] - dvec[1] * 200, C.blue, 3, "6 5");
      TX(g, O[0] + 190, O[1] - 110, "V′ direction", { "font-size": 15, fill: C.blue });
      /* raw gradient */
      var gr = [130, 170];
      arrow(g, O[0], O[1], O[0] + gr[0], O[1] - gr[1], C.red, 3.5);
      TX(g, O[0] + 96, O[1] - gr[1] - 12, "∇W′L", { "font-size": 18, "font-weight": 800, fill: C.red });
      /* projection (radial part) */
      var proj = [168, 85];
      arrow(g, O[0], O[1], O[0] + proj[0], O[1] - proj[1], C.dim, 2.5, "4 4");
      var pTx = TX(g, O[0] + 150, O[1] - 40, "", { "font-size": 15, fill: C.dim });
      /* residual = turning part */
      var res = [gr[0] - proj[0], gr[1] - proj[1]];
      arrow(g, O[0] + proj[0], O[1] - proj[1], O[0] + gr[0], O[1] - gr[1], C.teal, 3.5);
      var rTx = TX(g, O[0] + gr[0] - 30, O[1] - gr[1] + 30, "", { "font-size": 16, "font-weight": 800, fill: C.teal });
      var eq = TX(g, 60, 440, "∇ΔV L = (m/‖V′‖c) (I − V′V′ᵀ/‖V′‖c²) ∇W′L", { "font-size": 19, "font-weight": 700, fill: C.ink });
      return {
        update: function (t) {
          pTx.textContent = t > 0.35 ? "radial part → projected out" : "";
          rTx.textContent = t > 0.6 ? "survivor: pure rotation" : "";
          eq.setAttribute("opacity", clamp(t * 1.5 - 0.4, 0, 1));
        }
      };
    }
  );

  /* ============ scene 5: half the rank, most of the gain ============ */
  step(
    "Rank ablation: at r = 8 DoRA retains 77.96% of full fine-tuning where LoRA keeps 40.74%; at r = 4 it is 61.89% vs 39.49%.",
    "With its magnitude knob, a narrow low-rank update carries far more of the full fine-tuning signal.",
    function (g) {
      TX(g, 60, 140, "% of full fine-tuning performance retained (higher is better):", { "font-size": 18, fill: C.sub });
      var b = bars(g, [
        { label: "r=8 LoRA", value: 40.74, vmax: 100, color: C.red },
        { label: "r=8 DoRA", value: 77.96, vmax: 100, color: C.teal },
        { label: "r=4 LoRA", value: 39.49, vmax: 100, color: C.red },
        { label: "r=4 DoRA", value: 61.89, vmax: 100, color: C.teal }
      ], 250, 430, 110, 60, 250, function (v) { return v.toFixed(2) + "%"; });
      var note = TX(g, 640, 168, "", { "font-size": 20, "font-weight": 800, fill: C.ink });
      TX(g, 640, 200, "DoRA at r = 4 still beats", { "font-size": 16, fill: C.sub });
      TX(g, 640, 224, "full-rank LoRA at r = 8.", { "font-size": 16, fill: C.sub });
      return { update: function (t) { b.update(t); note.textContent = t > 0.8 ? "2× the retained signal" : ""; } };
    }
  );

  /* ============ scene 6: headline ============ */
  step(
    "Headline result on LLaMA-7B commonsense reasoning (8-task average): 78.1 with DoRA vs 74.7 with LoRA — at 0.84% of the parameters.",
    "+3.4 pts · 0.84% trainable params · zero inference overhead — and it merges into W₀ like LoRA.",
    function (g) {
      TX(g, 60, 138, "LLaMA-7B, commonsense reasoning average (8 tasks):", { "font-size": 18, fill: C.sub });
      var b = bars(g, [
        { label: "LoRA", value: 74.7, vmax: 80, color: C.red },
        { label: "DoRA†", value: 77.5, vmax: 80, color: C.orange },
        { label: "DoRA", value: 78.1, vmax: 80, color: C.teal }
      ], 120, 430, 110, 70, 260, function (v) { return v.toFixed(1); });
      var plus = TX(g, 650, 170, "", { "font-size": 34, "font-weight": 800, fill: C.teal });
      TX(g, 650, 204, "avg points over LoRA", { "font-size": 16, fill: C.sub });
      var rows = [
        "LLaVA-1.5-7B: 67.6 vs 66.9 (LoRA)",
        "VL-BART video-text: 85.4 vs 83.5",
        "memory −24.4% on LLaMA, acc −0.2",
        "zero inference cost: W′ merges into W₀"
      ];
      for (var i = 0; i < rows.length; i++) TX(g, 650, 252 + i * 28, rows[i], { "font-size": 14, fill: C.dim });
      return { update: function (t) { b.update(t); plus.textContent = t > 0.8 ? "+3.4" : ""; } };
    }
  );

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
    TX(svg, 40, 54, "DoRA: one knob for length, LoRA for direction", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Weight-decomposed low-rank adaptation: split W into magnitude m and unit direction, train both.",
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