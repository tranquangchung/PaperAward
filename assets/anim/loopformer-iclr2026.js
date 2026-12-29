/* PaperAward animation — LoopFormer (ICLR 2026 poster), id: loopformer-iclr2026
   Engine: vanilla JS + inline SVG, no libraries. 5 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    attrs = attrs || {};
    var t = S("text", { x: x, y: y, fill: attrs.fill || "#9aa8b6", "font-size": attrs["font-size"] || 16, "font-weight": attrs["font-weight"] || 400, "text-anchor": attrs["text-anchor"] || "start" }, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t * t * (3 - 2 * t); }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa" };

  var scenes = [];

  function arrow(g, x1, y1, x2, y2, col) {
    col = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var bx = x2 - 10 * dx / len, by = y2 - 10 * dy / len;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col, "stroke-width": 2 }, g);
    var px = -dy / len, py = dx / len;
    S("polygon", { points: x2 + "," + y2 + " " + (bx + 5 * px) + "," + (by + 5 * py) + " " + (bx - 5 * px) + "," + (by - 5 * py), fill: col }, g);
  }

  function box(g, x, y, w, h, label, col, fs, items, a, b) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: col || C.blue, "stroke-width": 1.6 }, g);
    if (label) {
      var t = TX(g, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label, { "text-anchor": "middle", fill: col || C.blue, "font-size": fs || 15, "font-weight": 700 });
      if (items) items.push(staged(t, a, b));
    }
    return r;
  }

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.setAttribute("style", "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;");
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    root.appendChild(svg);
    el.appendChild(root); /* attach BEFORE building scenes: getTotalLength needs a rendered element */

    TX(svg, 40, 54, "LoopFormer — one looped transformer, every inference budget", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Jeddi, Ciccone & Taati, ICLR 2026 — arXiv 2602.11451 · elastic-depth latent reasoning", { "font-size": 17, fill: C.sub });

    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    scenes = [
      loopScene1(svg), loopScene2(svg), loopScene3(svg), loopScene4(svg), loopScene5(svg)
    ];

    var stl = document.createElement("style");
    stl.textContent = ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;}" +
      ".pwa-ctl button:hover{filter:brightness(1.15);}.pwa-ctl button:active{transform:translateY(1px);}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px;}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff;}.pwa-play{background:#2dd4bf;color:#04231c;}";
    document.head.appendChild(stl);

    var ctl = document.createElement("div");
    ctl.setAttribute("class", "pwa-ctl");
    ctl.setAttribute("style", "display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;");
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;");
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext); ctl.appendChild(capTx); ctl.appendChild(indTx);
    el.appendChild(ctl);

    var n = scenes.length;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, n - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < n; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].footer;
      capTx.textContent = scenes[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + n;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / 2600;
        if (t >= 1 + 500 / 2600) { t = 0; idx = (idx + 1) % n; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + n) % n; t = 0; playing = false; render(); };
    bNext.onclick = function () { idx = (idx + 1) % n; t = 0; playing = false; render(); };
    bPlay.onclick = function () { playing = !playing; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
  }

  function ramp(it, t) {
    var d = it.b - it.a;
    return ease(clamp(d > 0 ? (t - it.a) / d : 1, 0, 1));
  }

  function makeUpdater(items) {
    return function (t) {
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var e = ramp(it, t);
        it.el.setAttribute("opacity", e);
        if (it.draw) it.el.setAttribute("stroke-dashoffset", (1 - e) * it.len);
      }
    };
  }
  function staged(el, a, b) { el.setAttribute("opacity", 0); return { el: el, a: a, b: b }; }
  function hgrow(el, a, b, wMax) {
    return { el: el, a: a, b: b, hgrow: true, wMax: wMax };
  }
  function makeGrower(items) {
    return function (t) {
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var e = ramp(it, t);
        it.el.setAttribute("opacity", e);
        if (it.hgrow) {
          it.el.setAttribute("width", Math.max(0.01, it.wMax * e));
        } else if (it.draw) {
          it.el.setAttribute("stroke-dashoffset", (1 - e) * it.len);
        }
      }
    };
  }
  function drawLine(el, a, b) {
    var len = el.getTotalLength ? el.getTotalLength() : 600;
    el.setAttribute("stroke-dasharray", len);
    el.setAttribute("stroke-dashoffset", len);
    return { el: el, a: a, b: b, draw: true, len: len };
  }

  /* ---------------- Scene 1: the looped backbone ---------------- */
  function loopScene1(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    items.push(staged(TX(g, 480, 138, "Depth comes from REUSE: one block, run again and again", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink }), 0.0, 0.15));

    /* left panel: the single block */
    var lp = S("rect", { x: 60, y: 170, width: 250, height: 260, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    items.push(staged(lp, 0.05, 0.18));
    items.push(staged(TX(g, 185, 200, "LoopFormer block Φ", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.blue }), 0.1, 0.22));
    items.push(staged(box(g, 90, 222, 190, 44, "MHSA (RMSNorm, AdaLN)", C.sub, 12, items, 0.15, 0.27), 0.15, 0.27));
    items.push(staged(box(g, 90, 288, 190, 44, "FFN (RMSNorm, AdaLN)", C.sub, 12, items, 0.22, 0.34), 0.22, 0.34));
    items.push(staged(TX(g, 185, 360, "one set of weights", { "text-anchor": "middle", "font-size": 13.5, fill: C.dim }), 0.3, 0.42));
    items.push(staged(TX(g, 185, 384, "k = 3 blocks stacked once", { "text-anchor": "middle", "font-size": 13.5, fill: C.dim }), 0.3, 0.42));
    items.push(staged(TX(g, 185, 414, "24× budget: 3 ⊗ 8 loops", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.ink }), 0.36, 0.48));

    /* right panel: the unrolled loop */
    var rp = S("rect", { x: 360, y: 170, width: 540, height: 260, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    items.push(staged(rp, 0.05, 0.18));
    items.push(staged(TX(g, 630, 200, "unrolled at inference: M visits to the same Φ", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.teal }), 0.1, 0.22));
    items.push(staged(TX(g, 392, 250, "h⁰", { "font-size": 15, "font-weight": 700, fill: C.ink }), 0.2, 0.3));
    items.push(staged(TX(g, 392, 306, "h¹", { "font-size": 15, "font-weight": 700, fill: C.ink }), 0.35, 0.45));
    items.push(staged(TX(g, 392, 362, "h²", { "font-size": 15, "font-weight": 700, fill: C.ink }), 0.5, 0.6));
    items.push(staged(TX(g, 392, 414, "hᴹ", { "font-size": 15, "font-weight": 700, fill: C.ink }), 0.65, 0.75));
    for (var i = 0; i < 3; i++) {
      var y = 216 + i * 56;
      var bx = S("rect", { x: 430, y: y, width: 150, height: 40, rx: 9, fill: "none", stroke: C.teal, "stroke-width": 1.6 }, g);
      items.push(staged(bx, 0.15 + i * 0.15, 0.25 + i * 0.15));
      var bt = TX(g, 505, y + 25, "Φ  (shared weights)", { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: C.teal });
      items.push(staged(bt, 0.15 + i * 0.15, 0.25 + i * 0.15));
      items.push(staged(TX(g, 600, y + 25, "time t=" + (i * 0.33).toFixed(2) + ",  step Δt=0.33", { "font-size": 12.5, fill: C.dim }), 0.2 + i * 0.15, 0.3 + i * 0.15));
      var e = S("path", { d: "M 392 240 L 428 234", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
      items.push(drawLine(e, 0.2 + i * 0.15, 0.3 + i * 0.15));
      var e2 = S("path", { d: "M 505 256 L 505 272", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
      items.push(drawLine(e2, 0.25 + i * 0.15, 0.35 + i * 0.15));
    }
    items.push(staged(TX(g, 845, 306, "…any M", { "text-anchor": "middle", "font-size": 13.5, fill: C.dim }), 0.6, 0.7));
    var eLast = S("path", { d: "M 505 368 L 505 404", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
    items.push(drawLine(eLast, 0.55, 0.65));
    items.push(staged(TX(g, 480, 470, "Same weights at every visit — depth is a knob you turn at runtime, not a budget you burn in training.", { "text-anchor": "middle", "font-size": 15.5, fill: C.sub }), 0.88, 1.0));

    return { g: g, api: { update: makeUpdater(items) },
      caption: "LoopFormer stacks k=3 blocks and re-runs the same weights M times; each visit is conditioned on its position in time t and step size Δt.",
      footer: "Looped backbone, k=3 blocks unrolled over loop visits (Figure 1a)." };
  }

  /* ---------------- Scene 2: shortcut modulation ---------------- */
  function loopScene2(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    items.push(staged(TX(g, 480, 138, "Each visit knows WHERE it is: time-conditioned modulation", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink }), 0.0, 0.15));

    /* inputs */
    items.push(staged(box(g, 60, 210, 120, 52, "t  (time)", C.purple, 14, items, 0.08, 0.2), 0.08, 0.2));
    items.push(staged(box(g, 60, 290, 120, 52, "Δt  (step size)", C.purple, 14, items, 0.14, 0.26), 0.14, 0.26));
    var e1 = S("path", { d: "M 180 236 L 248 262", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
    var e2 = S("path", { d: "M 180 316 L 248 290", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
    items.push(drawLine(e1, 0.2, 0.32));
    items.push(drawLine(e2, 0.26, 0.38));

    /* MLP */
    items.push(staged(box(g, 250, 240, 150, 72, "", C.orange, 14), 0.3, 0.42));
    items.push(staged(TX(g, 325, 268, "MLP", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.orange }), 0.3, 0.42));
    items.push(staged(TX(g, 325, 292, "per layer m", { "text-anchor": "middle", "font-size": 12.5, fill: C.sub }), 0.36, 0.48));

    /* outputs: gamma and alphas */
    var e3 = S("path", { d: "M 400 262 L 470 216", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
    var e4 = S("path", { d: "M 400 290 L 470 330", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
    items.push(drawLine(e3, 0.42, 0.54));
    items.push(drawLine(e4, 0.48, 0.6));
    items.push(staged(box(g, 472, 190, 180, 52, "γ  RMSNorm scale", C.blue, 13.5, items, 0.5, 0.62), 0.5, 0.62));
    items.push(staged(box(g, 472, 300, 180, 52, "α  residual gates", C.blue, 13.5, items, 0.56, 0.68), 0.56, 0.68));

    /* residual formula panel */
    var rp = S("rect", { x: 430, y: 360, width: 470, height: 82, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    items.push(staged(rp, 0.62, 0.74));
    items.push(staged(TX(g, 665, 392, "x ← x + αₘₛₐ ⊙ MHSA(RMSNorm(x) ⊙ (1+γₘₛₐ))", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink }), 0.66, 0.78));
    items.push(staged(TX(g, 665, 422, "AdaLN-style: same equation for MHSA and FFN branches", { "text-anchor": "middle", "font-size": 12.5, fill: C.dim }), 0.72, 0.84));

    /* right note */
    var np = S("rect", { x: 60, y: 372, width: 330, height: 70, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    items.push(staged(np, 0.7, 0.82));
    items.push(staged(TX(g, 225, 400, "A short Δt ⇒ fine steps near the end;", { "text-anchor": "middle", "font-size": 13, fill: C.sub }), 0.74, 0.86));
    items.push(staged(TX(g, 225, 424, "a long Δt ⇒ coarse steps early.", { "text-anchor": "middle", "font-size": 13, fill: C.sub }), 0.74, 0.86));

    items.push(staged(TX(g, 480, 470, "Without this signal the same block would repeat identical work — γ and α tell it which stage of the trajectory it is in.", { "text-anchor": "middle", "font-size": 15.5, fill: C.sub }), 0.88, 1.0));

    return { g: g, api: { update: makeUpdater(items) },
      caption: "An MLP reads normalized time t and step size Δt and emits AdaLN-style scales γ and gates α for every MHSA/FFN residual.",
      footer: "Shortcut (time/step) modulation, AdaLN-style conditioning (Figure 1a, Eq. 2)." };
  }

  /* ---------------- Scene 3: shortcut-consistency training ---------------- */
  function loopScene3(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    items.push(staged(TX(g, 480, 138, "Training: distill the long route into a short one", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink }), 0.0, 0.15));

    /* top: max trajectory */
    items.push(staged(TX(g, 120, 178, "max route  L=8", { "font-size": 14.5, "font-weight": 700, fill: C.blue }), 0.08, 0.2));
    for (var i = 0; i < 8; i++) {
      var bx = 260 + i * 58;
      var b = S("rect", { x: bx, y: 160, width: 44, height: 32, rx: 7, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g);
      items.push(staged(b, 0.1 + i * 0.03, 0.16 + i * 0.03));
      var lb = TX(g, bx + 22, 181, "Δ=0.125", { "text-anchor": "middle", "font-size": 9.5, fill: C.dim });
      items.push(staged(lb, 0.12 + i * 0.03, 0.18 + i * 0.03));
    }
    items.push(staged(TX(g, 748, 181, "→ h⁽⁸⁾, L_L", { "font-size": 14, "font-weight": 700, fill: C.blue }), 0.36, 0.46));

    /* bottom: shortcut trajectory */
    items.push(staged(TX(g, 120, 268, "shortcut  S=4", { "font-size": 14.5, "font-weight": 700, fill: C.teal }), 0.42, 0.52));
    var ssteps = [1, 3, 5, 7];
    for (var j = 0; j < 4; j++) {
      var sx = 260 + ssteps[j] * 58;
      var sb = S("rect", { x: sx, y: 250, width: 44, height: 32, rx: 7, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      items.push(staged(sb, 0.44 + j * 0.04, 0.5 + j * 0.04));
      var slb = TX(g, sx + 22, 271, "Δ=" + (j === 3 ? "0.25" : "0.25"), { "text-anchor": "middle", "font-size": 9.5, fill: C.dim });
      items.push(staged(slb, 0.46 + j * 0.04, 0.52 + j * 0.04));
    }
    items.push(staged(TX(g, 748, 271, "→ h⁽⁴⁾, L_S", { "font-size": 14, "font-weight": 700, fill: C.teal }), 0.6, 0.7));

    /* consistency pull */
    var pull = S("path", { d: "M 820 262 C 862 262 862 196 822 182", stroke: C.orange, "stroke-width": 2.2, fill: "none", "stroke-dasharray": "5 5" }, g);
    items.push(drawLine(pull, 0.64, 0.76));
    items.push(staged(TX(g, 862, 232, "stop-grad", { "font-size": 12, "font-weight": 700, fill: C.orange }), 0.68, 0.78));

    /* loss panel */
    var lp = S("rect", { x: 120, y: 330, width: 720, height: 92, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    items.push(staged(lp, 0.74, 0.84));
    items.push(staged(TX(g, 480, 362, "𝓛 = 𝓛_L + 0.1 · 𝓛_S + 0.1 · ‖stopgrad(h⁽⁸⁾) − h⁽⁴⁾‖²", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.ink }), 0.78, 0.88));
    items.push(staged(TX(g, 480, 396, "λ₁ = λ₂ = 0.1 · both passes share one batch · ≈1.5× the cost of a single pass", { "text-anchor": "middle", "font-size": 13, fill: C.dim }), 0.82, 0.92));

    items.push(staged(TX(g, 480, 470, "The 4-step exit learns to match the 8-step exit — so a trained checkpoint stays good at any shorter budget.", { "text-anchor": "middle", "font-size": 15.5, fill: C.sub }), 0.9, 1.0));

    return { g: g, api: { update: makeUpdater(items) },
      caption: "Each batch runs two trajectories — the max L=8 route and a sampled S=4 shortcut — and a consistency loss (λ=0.1) pulls the short exit toward the long one.",
      footer: "Shortcut-consistency training, Algorithm 1 (𝓛_S and 𝓛_cons, λ₁=λ₂=0.1)." };
  }

  /* ---------------- Scene 4: elastic depth at inference ---------------- */
  function loopScene4(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    items.push(staged(TX(g, 480, 138, "At inference: pick the route, keep the weights", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink }), 0.0, 0.15));

    /* axes */
    items.push(staged(S("line", { x1: 90, y1: 300, x2: 610, y2: 300, stroke: C.line, "stroke-width": 1.6 }, g), 0.08, 0.2));
    items.push(staged(TX(g, 90, 326, "t=0", { "text-anchor": "middle", "font-size": 12.5, fill: C.dim }), 0.08, 0.2));
    items.push(staged(TX(g, 610, 326, "t=1", { "text-anchor": "middle", "font-size": 12.5, fill: C.dim }), 0.08, 0.2));
    items.push(staged(TX(g, 350, 172, "trajectories from t=0 to t=1, 4 visits each", { "text-anchor": "middle", "font-size": 13.5, fill: C.sub }), 0.1, 0.22));

    /* uniform: visits at 0, .25, .5, .75, 1 */
    var uniX = [90, 220, 350, 480, 610];
    for (var i = 0; i < 5; i++) {
      var u = S("circle", { cx: uniX[i], cy: 230, r: 8, fill: C.blue }, g);
      items.push(staged(u, 0.16 + i * 0.04, 0.24 + i * 0.04));
    }
    var ul = S("path", { d: "M 90 230 L 610 230", stroke: C.blue, "stroke-width": 2, fill: "none" }, g);
    items.push(drawLine(ul, 0.2, 0.4));
    items.push(staged(TX(g, 90, 264, "uniform M=4", { "font-size": 13.5, "font-weight": 700, fill: C.blue }), 0.3, 0.42));
    items.push(staged(TX(g, 350, 205, "Δt = 0.25, 0.25, 0.25, 0.25", { "text-anchor": "middle", "font-size": 12, fill: C.dim }), 0.3, 0.42));

    /* coarse-early: visits at 0, .4, .7, .9, 1 */
    var ceX = [90, 298, 456, 558, 610];
    for (var j = 0; j < 5; j++) {
      var v = S("circle", { cx: ceX[j], cy: 390, r: 8, fill: C.teal }, g);
      items.push(staged(v, 0.44 + j * 0.04, 0.52 + j * 0.04));
    }
    var cl = S("path", { d: "M 90 390 L 610 390", stroke: C.teal, "stroke-width": 2, fill: "none" }, g);
    items.push(drawLine(cl, 0.48, 0.68));
    items.push(staged(TX(g, 90, 424, "coarse-early", { "font-size": 13.5, "font-weight": 700, fill: C.teal }), 0.58, 0.7));
    items.push(staged(TX(g, 350, 365, "Δt = 0.4, 0.3, 0.2, 0.1  — coarse first, fine later", { "text-anchor": "middle", "font-size": 12, fill: C.dim }), 0.58, 0.7));

    /* right note panel */
    var np = S("rect", { x: 660, y: 200, width: 240, height: 230, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    items.push(staged(np, 0.66, 0.78));
    items.push(staged(TX(g, 780, 232, "No retraining needed", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.ink }), 0.7, 0.8));
    items.push(staged(TX(g, 780, 266, "any M ≤ L works:", { "text-anchor": "middle", "font-size": 13, fill: C.sub }), 0.74, 0.84));
    items.push(staged(TX(g, 780, 294, "24× → 12× → 6× → …", { "text-anchor": "middle", "font-size": 13, fill: C.sub }), 0.78, 0.86));
    items.push(staged(TX(g, 780, 336, "schedule choice matters:", { "text-anchor": "middle", "font-size": 13, fill: C.sub }), 0.8, 0.88));
    items.push(staged(TX(g, 780, 364, "~1.4 ppl spread at M=4", { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: C.orange }), 0.84, 0.92));
    items.push(staged(TX(g, 780, 392, "(best schedules coarse-early)", { "text-anchor": "middle", "font-size": 11.5, fill: C.dim }), 0.86, 0.94));

    items.push(staged(TX(g, 480, 470, "More budget ⇒ more loops and sharper predictions; the same checkpoint serves every latency target.", { "text-anchor": "middle", "font-size": 15.5, fill: C.sub }), 0.9, 1.0));

    return { g: g, api: { update: makeUpdater(items) },
      caption: "Elastic depth: uniform M=4 vs coarse-early [0.4, 0.3, 0.2, 0.1]; schedules spread perplexity by ~1.4 at fixed budget, and coarse-early wins (Figure 6).",
      footer: "Inference-time trajectory schedules and their perplexity spread (Figure 2, Figure 6)." };
  }

  /* ---------------- Scene 5: headline results ---------------- */
  function loopScene5(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    items.push(staged(TX(g, 480, 138, "One checkpoint, every budget — and it wins at each one", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink }), 0.0, 0.15));
    items.push(staged(TX(g, 480, 168, "average zero-shot reasoning accuracy (10 tasks) at matched budgets — higher is better", { "text-anchor": "middle", "font-size": 13.5, fill: C.dim }), 0.08, 0.2));

    var groups = [
      { label: "24×  (3 blocks × 8 loops)", lo: 44.81, lf: "44.81", base: 44.69, bf: "44.69", bl: "TMLT", a: 0.2 },
      { label: "12×  (3 blocks × 4 loops)", lo: 43.73, lf: "43.73", base: 41.5, bf: "41.5", bl: "TMLT-EE", a: 0.45 },
      { label: "6×   (3 blocks × 2 loops)", lo: 40.36, lf: "40.36", base: 37.59, bf: "37.59", bl: "TMLT-EE", a: 0.7 }
    ];
    var scale = 320 / 46, barH = 18, barX = 300;
    for (var i = 0; i < groups.length; i++) {
      var gr = groups[i], top = 200 + i * 70;
      items.push(staged(TX(g, 90, top + 26, gr.label, { "font-size": 14, "font-weight": 700, fill: C.ink }), gr.a, gr.a + 0.1));
      var w1 = gr.lo * scale, w2 = gr.base * scale;
      var b1 = S("rect", { x: barX, y: top, width: 0.01, height: barH, rx: 5, fill: C.teal }, g);
      items.push(hgrow(b1, gr.a + 0.04, gr.a + 0.16, w1));
      items.push(staged(TX(g, barX - 10, top + 13, "LoopFormer", { "text-anchor": "end", "font-size": 12.5, fill: C.teal }), gr.a + 0.04, gr.a + 0.12));
      items.push(staged(TX(g, barX + w1 + 10, top + 13, gr.lf, { "font-size": 14, "font-weight": 700, fill: C.teal }), gr.a + 0.12, gr.a + 0.2));
      var b2 = S("rect", { x: barX, y: top + 24, width: 0.01, height: barH, rx: 5, fill: C.dim }, g);
      items.push(hgrow(b2, gr.a + 0.08, gr.a + 0.2, w2));
      items.push(staged(TX(g, barX - 10, top + 37, gr.bl, { "text-anchor": "end", "font-size": 12.5, fill: C.sub }), gr.a + 0.08, gr.a + 0.14));
      items.push(staged(TX(g, barX + w2 + 10, top + 37, gr.bf, { "font-size": 14, "font-weight": 700, fill: C.sub }), gr.a + 0.14, gr.a + 0.22));
    }

    /* perplexity side note */
    var pp = S("rect", { x: 120, y: 396, width: 720, height: 58, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    items.push(staged(pp, 0.8, 0.9));
    items.push(staged(TX(g, 480, 419, "Pile ppl too: 10.28 vs 10.38 at 24× (TMLT) · 11.12 vs 12.18 at 12× · 14.3 vs 15.79 at 6× (TMLT-EE)", { "text-anchor": "middle", "font-size": 13.5, fill: C.sub }), 0.82, 0.9));
    items.push(staged(TX(g, 480, 444, "At equal FLOPs the non-looped Base(24⊗1) still leads — 9.49 vs 10.28 ppl, 45.27 vs 44.81 acc — but LoopFormer stays competitive", { "text-anchor": "middle", "font-size": 12.5, fill: C.dim }), 0.86, 0.94));

    items.push(staged(TX(g, 480, 470, "At matched budgets LoopFormer leads every TMLT comparison — one checkpoint serves every latency target.", { "text-anchor": "middle", "font-size": 15.5, fill: C.sub }), 0.9, 1.0));

    return { g: g, api: { update: makeGrower(items) },
      caption: "Headline (Table 1): avg zero-shot accuracy 44.81 / 43.73 / 40.36 at 24× / 12× / 6× budgets vs 44.69 / 41.5 / 37.59 for TMLT / TMLT-EE.",
      footer: "Main results at matched inference budgets (Table 1)." };
  }

  window.PaperAnim = { mount: mount };
})();