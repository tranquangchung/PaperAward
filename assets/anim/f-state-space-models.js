/* Attention — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-state-space-models.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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

  /* ============ scene 1 — one state, impulse in ============ */
  step("One impulse token enters; the state halves every step — memory fades geometrically.",
    "h_k = 0.5·h_{k−1} + x_k   with   x = [1, 0, 0, 0]", function (g) {
    TX(g, 40, 120, "Frames arrive one at a time; only one number (the state h) is carried.", { "font-size": 16 });
    var xs = [1, 0, 0, 0], hs = [1.0, 0.5, 0.25, 0.125];
    var base = 355, cw = 90, x0 = 180, i;
    for (i = 0; i < 4; i++) {
      var cx = x0 + i * (cw + 60);
      S("rect", { x: cx, y: 150, width: cw, height: 44, rx: 8, fill: "#141b22", stroke: xs[i] ? C.teal : C.line, "stroke-width": 2 }, g);
      TX(g, cx + cw / 2, 178, "x" + (i + 1) + " = " + xs[i], { "font-size": 16, "text-anchor": "middle", fill: xs[i] ? C.teal : C.dim });
      if (i > 0) TX(g, cx - 32, 178, "→", { "font-size": 18, fill: C.dim, "text-anchor": "middle" });
    }
    TX(g, 40, 228, "state h after each frame:", { "font-size": 15, fill: C.sub });
    var bars = [];
    for (i = 0; i < 4; i++) {
      var bx = x0 + i * (cw + 60);
      bars.push(S("rect", { x: bx, y: base, width: cw, height: 0, rx: 6, fill: C.blue }, g));
      TX(g, bx + cw / 2, base + 22, "h" + (i + 1), { "font-size": 14, "text-anchor": "middle", fill: C.dim });
    }
    var vals = hs.map(function (v, i2) {
      return TX(g, x0 + i2 * (cw + 60) + cw / 2, 0, "", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
    });
    var cnt = makeCounters(g, [
      { label: "h after frame 1", c: C.blue, x: 240 },
      { label: "h after frame 4", c: C.blue, x: 480 },
      { label: "decay per step", c: C.teal, x: 720 }
    ]);
    return {
      update: function (t) {
        for (var i = 0; i < 4; i++) {
          var p = ease(clamp((t - 0.15 - i * 0.14) / 0.2, 0, 1));
          var h = hs[i] * 100 * p;
          bars[i].setAttribute("y", base - h);
          bars[i].setAttribute("height", h);
          vals[i].setAttribute("y", base - h - 8);
          vals[i].textContent = (hs[i] * p).toFixed(3);
        }
        cnt.set([
          (1.0 * ease(clamp((t - 0.15) / 0.2, 0, 1))).toFixed(2),
          (0.125 * ease(clamp((t - 0.57) / 0.2, 0, 1))).toFixed(3),
          "× 0.5"
        ]);
      }
    };
  });

  /* ============ scene 2 — unroll = convolution ============ */
  step("Unrolled, the recurrence is a convolution with a decaying kernel — training runs in parallel.",
    "y_k = Σ_d 0.5^d · x_{k−d}   —   every position at once, no loop", function (g) {
    TX(g, 40, 120, "Each past token contributes with weight 0.5 raised to its distance.", { "font-size": 16 });
    TX(g, 40, 148, "So training computes all outputs as one big matrix multiply — GPU-friendly.", { "font-size": 16 });
    var x0 = 140, x1 = 880, base = 350, top = 200, i;
    S("line", { x1: x0, y1: base, x2: x1, y2: base, stroke: C.line, "stroke-width": 2 }, g);
    var pts = [];
    for (i = 0; i <= 8; i++) {
      var px = x0 + (x1 - x0) * i / 8;
      var py = base - Math.pow(0.5, i) * (base - top);
      pts.push([px, py]);
      TX(g, px, base + 22, String(i), { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    }
    TX(g, (x0 + x1) / 2, base + 44, "distance d (tokens back)", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
    var path = S("path", { d: "", fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
    var dots = pts.map(function (p) { return S("circle", { cx: p[0], cy: p[1], r: 5, fill: C.teal, opacity: 0 }, g); });
    var lab = TX(g, 640, 240, "0.5⁴ = 0.0625", { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
    var cnt = makeCounters(g, [
      { label: "weight of token just now", c: C.teal, x: 240 },
      { label: "weight of token 4 back", c: C.teal, x: 480 },
      { label: "memory half-life", c: C.ink, x: 720 }
    ]);
    return {
      update: function (t) {
        var p = ease(clamp(t / 0.7, 0, 1));
        var n = Math.max(2, Math.round(p * 9)), d = "", j;
        for (j = 0; j < n; j++) d += (j ? " L " : "M ") + pts[j][0].toFixed(1) + " " + pts[j][1].toFixed(1);
        path.setAttribute("d", d);
        for (j = 0; j < 9; j++) dots[j].setAttribute("opacity", j < n ? 1 : 0);
        lab.setAttribute("opacity", ease(clamp((t - 0.55) / 0.2, 0, 1)));
        cnt.set([
          (1.0 * ease(clamp(t / 0.25, 0, 1))).toFixed(2),
          (0.0625 * ease(clamp((t - 0.4) / 0.3, 0, 1))).toFixed(4),
          "1 step"
        ]);
      }
    };
  });

  /* ============ scene 3 — Mamba selectivity ============ */
  step("Mamba's twist: the token itself picks the decay — forget stale, keep fresh.",
    "ā₂ = 0.5 (fixed) vs ā₂ = 0.1 (chosen from x₂ = 3)", function (g) {
    TX(g, 40, 120, "Frame 2 carries a new fact x₂ = 3 while the old state h₁ = 1 is stale.", { "font-size": 16 });
    S("rect", { x: 340, y: 145, width: 280, height: 46, rx: 8, fill: "#141b22", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 480, 174, "x₂ = 3   (fresh fact)", { "font-size": 17, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
    function panel(x, title, col, formula, res, sub) {
      S("rect", { x: x, y: 225, width: 380, height: 130, rx: 12, fill: "#141b22", stroke: col, "stroke-width": 2 }, g);
      TX(g, x + 190, 255, title, { "font-size": 16, "text-anchor": "middle", fill: C.sub });
      TX(g, x + 190, 292, formula, { "font-size": 19, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      TX(g, x + 190, 336, res, { "font-size": 24, "text-anchor": "middle", fill: col, "font-weight": 800 });
      TX(g, x + 190, 380, sub, { "font-size": 14, "text-anchor": "middle", fill: C.dim });
    }
    panel(60, "fixed decay  ā = 0.5", C.red, "h₂ = 0.5·1 + 3 = 3.5", "y₂ = 3.50", "half of the stale state survives");
    panel(520, "selective  ā₂ = 0.1", C.teal, "h₂ = 0.1·1 + 3 = 3.1", "y₂ = 3.10", "the token drops the stale half");
    var cnt = makeCounters(g, [
      { label: "fixed-decay output", c: C.red, x: 250 },
      { label: "selective output", c: C.teal, x: 500 },
      { label: "stale memory kept", c: C.ink, x: 750 }
    ]);
    return {
      update: function (t) {
        var f = ease(clamp(t / 0.5, 0, 1));
        cnt.set([
          (3.5 * f).toFixed(2),
          (3.1 * ease(clamp((t - 0.3) / 0.5, 0, 1))).toFixed(2),
          "10%"
        ]);
      }
    };
  });

  /* ============ scene 4 — linear vs quadratic ============ */
  step("The payoff: attention cost grows as n², an SSM scan grows as n.",
    "at n = 8192 tokens: 67M pairwise scores vs 8.2k state updates", function (g) {
    TX(g, 40, 120, "Same sequence length, wildly different work — on a log scale.", { "font-size": 16 });
    var base = 350, up = 26, bw = 90;
    function bar(x, logs, col, val, lab) {
      var h = Math.max(6, (logs - 3.5) * up);
      S("rect", { x: x, y: base - h, width: bw, height: h, rx: 6, fill: col }, g);
      TX(g, x + bw / 2, base - h - 10, val, { "font-size": 18, "font-weight": 800, "text-anchor": "middle", fill: col });
      TX(g, x + bw / 2, base + 24, lab, { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    }
    TX(g, 480, 165, "log₁₀ of operations", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
    bar(180, Math.log10(8192 * 8192), C.red, "67.1M", "attention  n²");
    bar(360, Math.log10(8192), C.teal, "8.2k", "SSM scan  n");
    bar(620, Math.log10(65536 * 65536), C.red, "4.3B", "attention at n = 65k");
    bar(800, Math.log10(65536), C.blue, "65k", "SSM scan at n = 65k");
    var cnt = makeCounters(g, [
      { label: "gap at n = 8192", c: C.orange, x: 260 },
      { label: "gap at n = 65 536", c: C.orange, x: 520 },
      { label: "state size", c: C.ink, x: 760 }
    ]);
    return {
      update: function (t) {
        var f = ease(clamp(t / 0.6, 0, 1));
        cnt.set([
          fmt(8192 * f) + "×",
          fmt(65536 * f) + "×",
          "fixed"
        ]);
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
    TX(svg, 40, 54, "State-space models: one small state, linear cost", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A fixed-size state is updated token by token — no attention matrix, so length stays cheap.", { "font-size": 17, fill: C.sub });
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