/* Weight initialization — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-weight-initialization.js"></script>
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

  /* ============ scene 1 — explode vs survive ============ */
  step("Same 5-layer net, two starting scales: one explodes, one stays put.",
    "toy: fan_in = 4 per layer; std of activations after each layer",
    function (g) {
      var bad = [1, 2, 4, 8, 16], good = [1, 1, 1, 1, 1];
      var x0 = 170, pitch = 140, base = 380, sc = 12, i;
      S("line", { x1: 120, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 40, 140, "activation std per layer (toy)", { "font-size": 16, fill: C.sub });
      var barsB = [], barsG = [], labsB = [], labsG = [];
      for (i = 0; i < 5; i++) {
        var x = x0 + i * pitch;
        barsB.push(S("rect", { x: x, y: base, width: 44, height: 0, rx: 4, fill: C.red }, g));
        barsG.push(S("rect", { x: x + 52, y: base, width: 44, height: 0, rx: 4, fill: C.teal }, g));
        labsB.push(TX(g, x + 22, base - bad[i] * sc - 8, bad[i].toFixed(0), { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 }));
        labsG.push(TX(g, x + 74, base - good[i] * sc - 8, "1", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
        TX(g, x + 48, base + 26, "layer " + (i + 1), { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      }
      S("rect", { x: 620, y: 130, width: 13, height: 13, rx: 3, fill: C.red }, g);
      TX(g, 639, 141, "std 1.0 weights (naive)", { "font-size": 15, fill: C.sub });
      S("rect", { x: 620, y: 156, width: 13, height: 13, rx: 3, fill: C.teal }, g);
      TX(g, 639, 167, "He: std √(2/fan_in)", { "font-size": 15, fill: C.sub });
      TX(g, 40, 112, "×2 per layer vs ×1 per layer: five layers is already 16× too loud", { "font-size": 16, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "naive init, layer 5" },
        { x: 480, c: C.teal, label: "He init, layer 5" },
        { x: 780, c: C.orange, label: "layers" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 5; i2++) {
            var on = clamp(e * 4.4 - i2 * 0.7, 0, 1);
            barsB[i2].setAttribute("height", bad[i2] * sc * on);
            barsB[i2].setAttribute("y", base - bad[i2] * sc * on);
            barsG[i2].setAttribute("height", good[i2] * sc * on);
            barsG[i2].setAttribute("y", base - good[i2] * sc * on);
            labsB[i2].setAttribute("opacity", on > 0.8 ? 1 : 0);
            labsG[i2].setAttribute("opacity", on > 0.8 ? 1 : 0);
          }
          ctr.set([e > 0.9 ? "16" : "…", e > 0.9 ? "1" : "…", fmt(5)]);
        }
      };
    });

  /* ============ scene 2 — fan-in sets the scale ============ */
  step("He's rule in one line: the wider the fan-in, the smaller the weights.",
    "std = √(2 / fan_in):  4 → 0.707,  100 → 0.141,  1024 → 0.044  (toy)",
    function (g) {
      var rows = [
        { name: "fan_in = 4", v: 0.707 },
        { name: "fan_in = 100", v: 0.141 },
        { name: "fan_in = 1024", v: 0.044 }
      ], x0 = 320, y0 = 180, rh = 70, bw = 460, i;
      TX(g, 40, 150, "He init std by layer width (toy):", { "font-size": 16, fill: C.sub });
      var bars = [], labs = [];
      for (i = 0; i < 3; i++) {
        var y = y0 + i * rh;
        TX(g, 40, y + 26, rows[i].name, { "font-size": 19, "font-family": "monospace", fill: C.ink });
        bars.push(S("rect", { x: x0, y: y, width: 0, height: 36, rx: 5, fill: C.teal }, g));
        labs.push(TX(g, x0 + 10, y + 26, rows[i].v.toFixed(3), { "font-size": 18, "font-weight": 700, fill: C.ink, opacity: 0 }));
      }
      S("line", { x1: x0, y1: y0 - 12, x2: x0, y2: y0 + 3 * rh - 22, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 40, 112, "256× more inputs → weights ~16× smaller, so the sum stays the same size", { "font-size": 16, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "std, fan_in 4" },
        { x: 480, c: C.blue, label: "std, fan_in 1024" },
        { x: 780, c: C.orange, label: "formula" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 3; i2++) {
            var on = clamp(e * 3.4 - i2, 0, 1);
            var w = rows[i2].v / 0.707 * bw * on;
            bars[i2].setAttribute("width", w);
            labs[i2].setAttribute("x", x0 + w + 10);
            labs[i2].setAttribute("opacity", on > 0.7 ? 1 : 0);
          }
          ctr.set([e > 0.4 ? "0.707" : "…", e > 0.9 ? "0.044" : "…", "√(2/n)"]);
        }
      };
    });

  /* ============ scene 3 — one layer's arithmetic ============ */
  step("One toy layer: four weights, four inputs, one dot product.",
    "out = −0.181·1 + 0.362·2 + (−0.160)·3 + (−0.223)·4 = −0.828  (toy, He std 0.707, seed 7)",
    function (g) {
      var w = [-0.181, 0.362, -0.160, -0.223], x = [1, 2, 3, 4];
      var x0 = 150, y0 = 150, rh = 52, i;
      TX(g, 40, 140, "weights drawn from N(0, 0.707²):", { "font-size": 16, fill: C.sub });
      var prods = [], rowsG = [];
      for (i = 0; i < 4; i++) {
        var y = y0 + i * rh;
        rowsG.push(TX(g, x0, y + 24, "w" + (i + 1) + " = " + w[i].toFixed(3).padStart(7) + "   x" + (i + 1) + " = " + x[i],
          { "font-size": 18, "font-family": "monospace", fill: C.ink }));
        prods.push(TX(g, x0 + 430, y + 24, "→ " + (w[i] * x[i]).toFixed(3), { "font-size": 18, "font-family": "monospace", fill: C.blue, opacity: 0 }));
      }
      S("line", { x1: x0, y1: y0 + 4 * rh - 14, x2: x0 + 700, y2: y0 + 4 * rh - 14, stroke: C.line, "stroke-width": 1 }, g);
      var sumTx = TX(g, x0, y0 + 4 * rh + 34, "sum = −0.828", { "font-size": 24, "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, 40, 112, "with std 1.0 instead, this sum would be ~4× wider — and 50 layers later, useless", { "font-size": 16, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "weights sampled" },
        { x: 480, c: C.teal, label: "layer output" },
        { x: 780, c: C.orange, label: "target std" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2, s = 0;
          for (i2 = 0; i2 < 4; i2++) {
            var on = clamp(e * 3.6 - i2 * 0.7, 0, 1);
            prods[i2].setAttribute("opacity", on);
            s += w[i2] * x[i2] * on;
          }
          sumTx.setAttribute("opacity", clamp(e * 3.6 - 2.8, 0, 1));
          ctr.set([fmt(4), e > 0.9 ? "−0.828" : "…", "0.707"]);
        }
      };
    });

  /* ============ scene 4 — which formula when ============ */
  step("Two formulas, one question: what activation sits on this layer?",
    "tanh / sigmoid → Xavier 2/(fan_in + fan_out)   ·   ReLU / GELU → He 2/fan_in",
    function (g) {
      function card(x, y, w, h, head, body, color) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 14, fill: "#1a222c", stroke: color, "stroke-width": 2 }, g);
        TX(g, x + 24, y + 42, head, { "font-size": 20, "font-weight": 800, fill: color });
        var lines = body.split("\n"), i;
        for (i = 0; i < lines.length; i++)
          TX(g, x + 24, y + 78 + i * 30, lines[i], { "font-size": 17, fill: C.sub });
      }
      card(90, 160, 380, 190, "tanh / sigmoid", "Var = 2 / (fan_in + fan_out)\n\nsymmetric around zero;\noutputs stay in a band", C.blue);
      card(500, 160, 380, 190, "ReLU family", "Var = 2 / fan_in\n\nhalf the inputs die;\nHe doubles the budget", C.teal);
      S("path", { d: "M470 255 L500 255", stroke: C.line, "stroke-width": 3, fill: "none" }, g);
      TX(g, 485, 400, "pick by activation, not by habit — modern nets: He (or Kaiming) everywhere", { "font-size": 17, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "Xavier for tanh" },
        { x: 480, c: C.teal, label: "He for ReLU" },
        { x: 780, c: C.orange, label: "inputs needed" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set(["2/(n+m)", "2/n", fmt(2)]);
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
    TX(svg, 40, 54, "Initialization: the first forward pass", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Weight scale at step 0 decides whether signals vanish, explode, or survive.", { "font-size": 17, fill: C.sub });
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