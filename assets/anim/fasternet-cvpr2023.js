/* Run, Don't Walk: Chasing Higher FLOPS for Faster Neural Networks
   Chen, Kao, He, Zhuo, Wen, Lee & Chan - CVPR 2023 - 5 scenes.
   All numbers from the paper (arxiv 2303.03667): Eqs 1-7, Tables 1-5. */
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
  /* ---- scene 1: the FLOPs-FLOPS gap ---- */
  step("Cheap FLOPs, slow network", "Latency = FLOPs / FLOPS — both halves matter.",
    function (g, t) {
      heading(g, "Why DWConv starves the chip");
      card(g, 60, 160, 260, 180, C.blue, "DWConv (the trap)", [
        "FLOPs h·w·k²·c",
        "1/c² of a Conv",
        "×6 width to recover",
        "accuracy -> memory ↑"
      ]);
      card(g, 350, 160, 260, 180, C.teal, "Regular Conv", [
        "FLOPs h·w·k²·c²",
        "memory h·w·2c (Eq.3)",
        "years of kernel",
        "optimization: high FLOPS"
      ]);
      card(g, 640, 160, 260, 180, C.red, "CPU FLOPS (avg)", [
        "Conv    71.89 G/s",
        "GConv   25.93",
        "DWConv   6.42",
        "FLOPS, not FLOPs, decide"
      ]);
      TX(g, 60, 390, "Eq.1:  L = FLOPs / FLOPS.   DWConv memory = h·w·2c′ > Conv h·w·2c (Eq.2 vs Eq.3).",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 418, "The I/O term is already the minimum cost — hard to optimize further, so it",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 446, "leaves the arithmetic units idle. Cutting FLOPs alone buys no speed.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    });
  /* ---- scene 2: PConv ---- */
  step("PConv: convolve a quarter of the channels", "Real Conv on c_p channels; the rest pass through.",
    function (g, t) {
      heading(g, "Partial convolution (PConv)");
      var cx = 70, cy = 165, sw = 56, sh = 170;
      S("rect", { x: cx, y: cy, width: sw, height: sh, fill: "rgba(37,99,235,0.25)", stroke: C.blue, "stroke-width": 2.5 }, g);
      TX(g, cx + sw / 2, cy + sh / 2, "c_p", { fill: C.blue, "font-size": 16, "font-weight": "bold", "text-anchor": "middle" });
      for (var i = 1; i < 4; i++) {
        S("rect", { x: cx + i * sw, y: cy, width: sw, height: sh, fill: "rgba(0,0,0,0.05)", stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      }
      TX(g, cx + 2.5 * sw, cy + sh / 2, "c − c_p", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      TX(g, cx + 2.5 * sw, cy + sh / 2 + 24, "identity", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
      TX(g, cx + sw / 2, cy - 12, "k×k Conv", { fill: C.ink, "font-size": 14, "text-anchor": "middle", "font-weight": "bold" });
      arrow(g, cx + 4 * sw + 14, cy + sh / 2, cx + 4 * sw + 54, cy + sh / 2, C.dim);
      TX(g, cx + 2 * sw, cy + sh + 30, "channels of one feature map (r = c_p/c = 1/4)",
        { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
      card(g, 500, 160, 190, 180, C.blue, "FLOPs (Eq.4)", [
        "h·w·k²·c_p²",
        "= 1/16 of Conv",
        "one optimized",
        "kernel, hot loop"
      ]);
      card(g, 710, 160, 190, 180, C.teal, "Memory (Eq.5)", [
        "h·w·2c_p",
        "= 1/4 of Conv",
        "untouched channels",
        "never touch the kernel"
      ]);
      TX(g, 60, 390, "Follow with a PWConv: information flows through all channels again, and the",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 418, "pair is cheaper than a true T-shaped Conv (Eq.7 < Eq.6) because (k²−1)c > k²c_p",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 446, "when c_p = c/4. Measured: 10.5× DWConv's FLOPS on GPU, 6.2× CPU, 22.8× ARM.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    });
  /* ---- scene 3: T-shape ---- */
  step("The receptive field is T-shaped", "Spend more compute on the center pixel.",
    function (g, t) {
      heading(g, "Center-saliency justifies the T");
      var gx = 90, gy = 170, cell = 52;
      for (var r = 0; r < 3; r++) {
        for (var c = 0; c < 3; c++) {
          var mid = (r === 1 && c === 1);
          S("rect", { x: gx + c * cell, y: gy + r * cell, width: cell - 6, height: cell - 6,
            fill: mid ? "rgba(37,99,235,0.35)" : "rgba(0,0,0,0.05)",
            stroke: mid ? C.blue : C.dim, "stroke-width": mid ? 2.5 : 1.5 }, g);
        }
      }
      TX(g, gx + cell * 1.5 - 3, gy + cell * 1.5 + 5, "k×k", { fill: C.blue, "font-size": 14, "font-weight": "bold", "text-anchor": "middle" });
      TX(g, gx + cell + 20, gy + cell * 3 + 16, "regular 3×3 patch", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
      card(g, 420, 160, 230, 180, C.teal, "Cost argument", [
        "T-shaped Conv: Eq.6",
        "h·w·(k²c_p·c + c(c−c_p))",
        "PConv+PWConv: Eq.7",
        "h·w·(k²c_p² + c²)  — less"
      ]);
      card(g, 670, 160, 230, 180, C.blue, "Evidence (Fig.6)", [
        "Frobenius norm per",
        "filter position, ResNet18",
        "center = salient most",
        "often, in every stage"
      ]);
      TX(g, 60, 390, "Pre-trained filters already concentrate weight at the center — so a block that",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 418, "computes k×k only on the center column/row and 1×1 elsewhere loses little,",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 446, "while reusing the fastest kernel available. FasterNet block: PConv → 2×PWConv.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    });
  /* ---- scene 4: operator benchmark ---- */
  step("Table 1: operators on the same hardware", "CPU FLOPS at 192×28×28, 10 stacked layers.",
    function (g, t) {
      heading(g, "Who actually runs fast?");
      var bars = [
        { label: "Conv 3×3 (2601M FLOPs)", val: 91.53, color: C.teal },
        { label: "PConv 3×3, r=1/4 (162M)", val: 52.43, color: C.blue },
        { label: "GConv 16 groups (162M)", val: 21.44, color: C.orange },
        { label: "DWConv 3×3 (13.54M)", val: 6.86, color: C.red }
      ];
      var y0 = 165, sp = 62, h = 28, x0 = 420, W = 400, SCALE = 100;
      var ups = [];
      for (var i = 0; i < bars.length; i++) {
        (function (b, i) {
          var y = y0 + i * sp;
          TX(g, x0 - 14, y + 19, b.label, { fill: C.ink, "font-size": 13, "text-anchor": "end" });
          S("rect", { x: x0, y: y, width: W, height: h, fill: "rgba(0,0,0,0.05)", rx: 4 }, g);
          var fill = S("rect", { x: x0, y: y, width: 1, height: h, fill: b.color, rx: 4 }, g);
          var v = TX(g, x0 + 8, y + 19, "", { fill: C.ink, "font-size": 13, "font-weight": "bold", "text-anchor": "start" });
          ups.push(function (tt) {
            var p = ease(clamp((tt - 0.1 - i * 0.12) / 0.6, 0, 1));
            var val = b.val * p;
            fill.setAttribute("width", Math.max(1, W * val / SCALE));
            v.textContent = val.toFixed(2) + " G/s";
            v.setAttribute("x", x0 + W * val / SCALE + 10);
          });
        })(bars[i], i);
      }
      TX(g, 60, 420, "PConv keeps Conv-class throughput at 1/16 the FLOPs; the FLOP-cheapest",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 448, "operator (DWConv) is the slowest one — the memory wall in one chart.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); } };
    });
  /* ---- scene 5: headline results ---- */
  step("FasterNet: the frontier on three devices", "Same training recipe — no KD, no NAS.",
    function (g, t) {
      heading(g, "ImageNet-1k speed-accuracy, 224×224");
      card(g, 60, 160, 260, 180, C.blue, "FasterNet-T0", [
        "71.9% top-1, 3.9M",
        "6807 fps GPU",
        "9.2 ms CPU / 143 ARM",
        "2.8×/3.3×/2.4× faster"
      ]);
      card(g, 350, 160, 260, 180, C.teal, "FasterNet-T2", [
        "78.9% top-1, 15.0M",
        "1991 fps GPU",
        "33.5 ms CPU / 497 ARM",
        "vs ConvNeXt-T 82.1%"
      ]);
      card(g, 640, 160, 260, 180, C.red, "FasterNet-L", [
        "83.5% top-1, 93.5M",
        "323 fps GPU (Swin-B 237)",
        "219.5 ms CPU (Swin-B 349)",
        "+36% fps, −37% CPU time"
      ]);
      TX(g, 60, 390, "COCO with Mask R-CNN: FasterNet-L 44.0 box / 39.9 mask AP at 93.8 ms —",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 418, "−38% latency vs PVT-Large (152.2 ms) with +1.1 box AP. A two-line operator",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 446, "change, state-of-the-art trade-offs: chase FLOPS, not just FLOPs.",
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
    TX(svg, 40, 54, "FasterNet: Run, Don't Walk", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chen et al., CVPR 2023 — PConv convolves a quarter of the channels at 1/16 the FLOPs; FasterNet-L hits 83.5% ImageNet with far higher throughput on GPU, CPU and ARM.",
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