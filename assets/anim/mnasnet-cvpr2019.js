/* MnasNet: Platform-Aware Neural Architecture Search for Mobile
   Tan, Chen, Pang, Vasudevan, Sandler, Howard & Le - CVPR 2019 - 5 scenes.
   All numbers from the paper (arxiv 1807.11626): Tables 1-5; Figures 2-7. */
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
  /* ---- scene 1: the proxy trap ---- */
  step("FLOPs say 'same cost'. The phone says otherwise.", "Why proxy metrics fail mobile design.",
    function (g, t) {
      heading(g, "The problem with proxies");
      card(g, 60, 160, 260, 180, C.blue, "The proxy trap", [
        "prior NAS penalized",
        "FLOPs / params,",
        "but equal FLOPs can",
        "mean very different",
        "speed on real phones"
      ]);
      card(g, 350, 160, 260, 180, C.red, "The evidence", [
        "two similar-FLOPs",
        "models measured at",
        "113ms vs 183ms",
        "on the same device -",
        "a proxy cannot see"
      ]);
      card(g, 640, 160, 260, 180, C.teal, "The fix", [
        "put a Pixel phone",
        "IN the search loop:",
        "single-thread big",
        "CPU core, batch 1 -",
        "measured latency is"
      ]);
      TX(g, 60, 400, "the reward signal. MnasNet = 'mobile neural architecture search', platform-aware by construction.",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 428, "Target: T = 75ms, the operating point of MobileNetV2. One search run, many Pareto-optimal models.",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 480, "Search cost: 4.5 days on 64 TPUv2 devices, ~8K sampled models, 5-epoch proxy training each.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    });
  /* ---- scene 2: the search loop ---- */
  step("Sample - evaluate twice - update", "The controller learns from accuracy AND latency.",
    function (g, t) {
      heading(g, "Platform-aware NAS loop");
      card(g, 60, 160, 260, 180, C.blue, "RNN controller", [
        "emits token sequences",
        "encoding whole CNNs",
        "in a factorized space:",
        "7 blocks x (conv op,",
        "kernel, SE, skip, N)"
      ]);
      card(g, 350, 160, 260, 180, C.orange, "Two evaluators", [
        "trainer: 5 epochs on",
        "ImageNet -> accuracy",
        "phones: run on Pixel",
        "big core -> latency",
        "both feed one reward"
      ]);
      card(g, 640, 160, 260, 180, C.teal, "The reward", [
        "R = ACC x (LAT/T)^w",
        "w = alpha or beta",
        "by meeting T; paper",
        "uses -0.07 both:",
        "2x latency = +5% acc"
      ]);
      TX(g, 60, 400, "beta = -0.07 is derived: demand equal reward for (l, a) and (2l, 1.05a), and it solves to -0.07.",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 428, "PPO updates the controller. Soft weights spread samples over 40-110ms - one run traces the front.",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 480, "Search space factorizes: ~10^13 candidates vs ~10^39 for a flat per-layer space.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    });
  /* ---- scene 3: Pareto family ---- */
  step("One search, a whole Pareto family", "ImageNet top-1 accuracy of the picked models (Table 1).",
    function (g, t) {
      heading(g, "The family the search returned");
      var bars = [
        ["MobileNetV2 (75ms)", 72.0, C.dim],
        ["MnasNet-A1 (78ms)", 75.2, C.teal],
        ["MnasNet-A2 (84ms)", 75.6, C.blue],
        ["MnasNet-A3 (103ms)", 76.7, C.blue]
      ];
      var ups = [];
      var x0 = 340, W = 420, y0 = 165, h = 26, sp = 56, SCALE = 80;
      for (var i = 0; i < bars.length; i++) {
        var y = y0 + i * sp;
        TX(g, x0 - 14, y + 18, bars[i][0], { "text-anchor": "end", "font-size": 15, fill: C.ink });
        S("rect", { x: x0, y: y, width: W, height: h, rx: 4, fill: C.sub, opacity: 0.15 }, g);
        var r = S("rect", { x: x0, y: y, width: 0, height: h, rx: 4, fill: bars[i][2] }, g);
        var v = TX(g, x0 + W + 14, y + 18, "", { "font-size": 14, "font-weight": 700, fill: bars[i][2] === C.dim ? C.sub : bars[i][2] });
        (function (r, v, val, idx) {
          ups.push(function (tt) {
            var e = ease(clamp((tt - 0.08 - idx * 0.06) / 0.35, 0, 1));
            r.setAttribute("width", W * val / SCALE * e);
            v.textContent = val.toFixed(1) + "%";
          });
        })(r, v, bars[i][1], i);
      }
      TX(g, 60, 440, "All three MnasNets come from the SAME search run - soft weights make the front fall out for free.",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 466, "A3 (76.7%) even beats ResNet-50 accuracy with 4.8x fewer parameters.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); } };
    });
  /* ---- scene 4: latency comparison ---- */
  step("Measured latency: MnasNet at MobileNet speed", "Inference latency on the Pixel 1 big core, batch 1 (Table 1).",
    function (g, t) {
      heading(g, "Speed nobody's proxy could promise");
      var bars = [
        ["MobileNetV2", 75, C.dim],
        ["MnasNet-A1", 78, C.teal],
        ["MobileNetV1", 113, C.dim],
        ["MNv2 (1.4x)", 143, C.dim],
        ["NASNet-A", 183, C.orange],
        ["AmoebaNet-A", 190, C.orange]
      ];
      var acc = ["72.0%", "75.2%", "70.6%", "74.7%", "74.0%", "74.5%"];
      var ups = [];
      var x0 = 340, W = 380, y0 = 156, h = 24, sp = 33, SCALE = 200;
      for (var i = 0; i < bars.length; i++) {
        var y = y0 + i * sp;
        TX(g, x0 - 14, y + 17, bars[i][0], { "text-anchor": "end", "font-size": 15, fill: C.ink });
        S("rect", { x: x0, y: y, width: W, height: h, rx: 4, fill: C.sub, opacity: 0.15 }, g);
        var r = S("rect", { x: x0, y: y, width: 0, height: h, rx: 4, fill: bars[i][2] }, g);
        var v = TX(g, x0 + W + 14, y + 17, "", { "font-size": 14, "font-weight": 700, fill: bars[i][2] === C.dim ? C.sub : bars[i][2] });
        (function (r, v, val, idx, a) {
          ups.push(function (tt) {
            var e = ease(clamp((tt - 0.08 - idx * 0.06) / 0.35, 0, 1));
            r.setAttribute("width", W * val / SCALE * e);
            v.textContent = val + "ms  (" + a + ")";
          });
        })(r, v, bars[i][1], i, acc[i]);
      }
      TX(g, 60, 444, "MnasNet-A1: same speed class as MobileNetV2 (78 vs 75ms) with 3.2 points more top-1 accuracy.",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 470, "1.8x faster than MobileNetV2 (1.4x) at +0.5%; 2.3x faster than NASNet-A at +1.2%.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); } };
    });
  /* ---- scene 5: legacy ---- */
  step("Search beats scaling - and it transferred", "What platform-aware NAS left behind.",
    function (g, t) {
      heading(g, "From benchmark to field");
      card(g, 60, 160, 260, 180, C.blue, "Search > scaling", [
        "at 22ms budget, a fresh",
        "search hits 66.0% top-1",
        "vs 64.1% for scaling",
        "MnasNet-A1 down by 0.35x",
        "(Table 4)"
      ]);
      card(g, 350, 160, 260, 180, C.teal, "It transferred", [
        "SSDLite on COCO: 23.0",
        "mAP at 203ms - matches",
        "SSD300's 23.2 with 7.4x",
        "fewer params and 42x",
        "fewer multiply-adds"
      ]);
      card(g, 640, 160, 260, 180, C.orange, "Cost & legacy", [
        "4.5 days x 64 TPUv2",
        "per search - heavy,",
        "but the lesson stuck:",
        "optimize the metric",
        "you deploy, on-device"
      ]);
      TX(g, 60, 390, "Optimize the metric your deployment actually cares about - measured on the real device.",
        { fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(g, 60, 425, "Both ingredients mattered: reward alone gave 100ms/72.0%; reward + factorized space gave 78ms/75.2%.",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 453, "MnasNet seeded EfficientNet and the whole platform-aware efficient-model line.",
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
    TX(svg, 40, 54, "MnasNet: Platform-Aware Neural Architecture Search", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Tan et al., CVPR 2019 — search mobile CNNs with measured Pixel-phone latency in the reward; 75.2% ImageNet top-1 at 78ms, a Pareto family from one search run.",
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