/* DCGAN (arXiv 1511.06434, ICLR 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/glu-arxiv2020.js"></script>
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
  /* ============ scene 1 — the default FFN ============ */
  step("Step 1: the default feed-forward layer is one projection, a rectifier, one projection.",
    "T5 base FFN: max(xW1, 0)W2 with no biases, hidden width 3072, d_model 768.",
    function (g) {
      TX(g, 60, 126, "Baseline feed-forward: threshold, then project (Eq. 2)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var b = S("g", {}, g);
      box(b, 60, 180, 120, 60, C.dim, "x");
      box(b, 220, 180, 150, 60, C.blue, "project W1");
      box(b, 410, 180, 130, 60, C.orange, "ReLU");
      box(b, 580, 180, 150, 60, C.blue, "project W2");
      box(b, 770, 180, 130, 60, C.dim, "out");
      arrow(g, 180, 210, 220, 210, C.dim);
      arrow(g, 370, 210, 410, 210, C.dim);
      arrow(g, 540, 210, 580, 210, C.dim);
      arrow(g, 730, 210, 770, 210, C.dim);
      var n = S("g", {}, g);
      n.setAttribute("opacity", 0);
      TX(n, 60, 286, "Two weight matrices, one fixed nonlinearity, applied per position.", { "font-size": 14, fill: C.sub });
      TX(n, 60, 308, "Biases omitted, following the T5 codebase.", { "font-size": 13, fill: C.dim });
      TX(n, 60, 330, "GELU / Swish swap the curve but keep this exact shape.", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "hidden units (d_ff)" },
        { x: 480, c: C.orange, label: "weight matrices" },
        { x: 720, c: C.teal, label: "nonlinearity" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          b.setAttribute("opacity", clamp(e * 2, 0, 1));
          n.setAttribute("opacity", clamp(e * 2 - 0.9, 0, 1));
          ctr.set(["3072", "2", "1"]);
        }
      };
    });

  /* ============ scene 2 — the gate ============ */
  step("Step 2: a gate multiplies two projections entry-wise instead of thresholding one.",
    "GLU: sigma(xW + b) multiplied entry-wise by (xV + c); drop sigma and you get Bilinear.",
    function (g) {
      TX(g, 60, 126, "The gate: one branch opens, the other flows (Eq. 4)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var b = S("g", {}, g);
      box(b, 60, 170, 110, 56, C.dim, "x");
      box(b, 220, 150, 170, 52, C.teal, "gate: xW");
      box(b, 220, 214, 170, 52, C.teal, "activation");
      box(b, 220, 278, 170, 52, C.blue, "value: xV");
      box(b, 450, 214, 90, 52, C.orange, "");
      TX(b, 495, 248, "x", { "font-size": 26, fill: C.orange, "text-anchor": "middle", "font-weight": 800 });
      box(b, 600, 214, 150, 52, C.blue, "project W2");
      box(b, 800, 214, 100, 52, C.dim, "out");
      arrow(g, 170, 190, 220, 176, C.dim);
      arrow(g, 170, 208, 220, 300, C.dim);
      arrow(g, 390, 176, 450, 226, C.dim);
      arrow(g, 390, 240, 410, 240, C.dim);
      arrow(g, 390, 304, 450, 254, C.dim);
      arrow(g, 540, 240, 600, 240, C.dim);
      arrow(g, 750, 240, 800, 240, C.dim);
      var n = S("g", {}, g);
      n.setAttribute("opacity", 0);
      TX(n, 60, 350, "The activated branch is a valve in [0, 1]; the output is the value branch scaled entry by entry.", { "font-size": 13, fill: C.sub });
      TX(n, 60, 370, "Negative gate scores keep a small opening instead of dying like ReLU.", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "projections per layer" },
        { x: 480, c: C.orange, label: "combine operation" },
        { x: 720, c: C.blue, label: "bias terms" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          b.setAttribute("opacity", clamp(e * 2, 0, 1));
          n.setAttribute("opacity", clamp(e * 2 - 0.9, 0, 1));
          ctr.set(["2", "x", "0"]);
        }
      };
    });

  /* ============ scene 3 — five gates ============ */
  step("Step 3: swap the gate's activation and you get a family of five gated FFNs.",
    "GLU, Bilinear, ReGLU, GEGLU, SwiGLU - each replaces projection + activation in the FFN.",
    function (g) {
      TX(g, 60, 126, "Five gate activations (Eq. 5-6)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var rows = [
        ["sigmoid", "GLU", C.blue, false],
        ["none", "Bilinear", C.dim, false],
        ["ReLU", "ReGLU", C.blue, false],
        ["GELU", "GEGLU", C.teal, true],
        ["Swish", "SwiGLU", C.teal, true]
      ];
      var b = S("g", {}, g);
      var i;
      for (i = 0; i < rows.length; i++) {
        var y = 150 + i * 46;
        var col = rows[i][2];
        TX(b, 80, y + 20, "gate = " + rows[i][0], { "font-size": 14, fill: col, "font-weight": 700 });
        TX(b, 300, y + 20, "->  " + rows[i][1], { "font-size": 15, fill: C.ink, "font-weight": 800 });
        if (rows[i][3]) TX(b, 520, y + 20, "best held-out perplexity", { "font-size": 12, fill: C.teal });
        S("line", { x1: 70, y1: y + 32, x2: 890, y2: y + 32, stroke: C.line, "stroke-width": 1 }, b);
      }
      var n = S("g", {}, g);
      n.setAttribute("opacity", 0);
      TX(n, 60, 400, "Each gated FFN: (act(xW) multiplied entry-wise by xV) projected by W2 - three matrices, no biases.", { "font-size": 13, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "gate activations" },
        { x: 480, c: C.orange, label: "output matrix kept" },
        { x: 720, c: C.blue, label: "biases" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          b.setAttribute("opacity", clamp(e * 2, 0, 1));
          n.setAttribute("opacity", clamp(e * 2 - 0.9, 0, 1));
          ctr.set(["5", "W2", "0"]);
        }
      };
    });

  /* ============ scene 4 — parameter matching ============ */
  step("Step 4: three matrices cost more, so the hidden width shrinks by two thirds.",
    "3072 -> 2048 units keeps parameters and operations per token identical to the baseline.",
    function (g) {
      TX(g, 60, 126, "Matching the budget (Sec. 2)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var b = S("g", {}, g);
      box(b, 70, 150, 360, 150, C.blue, "");
      TX(b, 250, 178, "TWO-MATRIX BASELINE", { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(b, 90, 208, "W1 (768 x 3072), W2 (3072 x 768)", { "font-size": 13, fill: C.sub });
      TX(b, 90, 230, "ReLU between; biases omitted", { "font-size": 13, fill: C.sub });
      TX(b, 90, 258, "hidden width 3072", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      box(b, 530, 150, 360, 150, C.teal, "");
      TX(b, 710, 178, "THREE-MATRIX GATED", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(b, 550, 208, "W, V (768 x 2048), W2 (2048 x 768)", { "font-size": 13, fill: C.sub });
      TX(b, 550, 230, "gate times value, then project", { "font-size": 13, fill: C.sub });
      TX(b, 550, 258, "hidden width 2048", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      arrow(g, 430, 225, 530, 225, C.orange);
      TX(g, 480, 210, "x 2/3", { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": 800 });
      var n = S("g", {}, g);
      n.setAttribute("opacity", 0);
      TX(n, 60, 340, "Same parameters, same operations per token: any quality gap is the layer's shape, not capacity.", { "font-size": 13, fill: C.sub });
      TX(n, 60, 360, "All eight architectures in the study share this one adjustment.", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "baseline width" },
        { x: 480, c: C.teal, label: "gated width" },
        { x: 720, c: C.orange, label: "shrink factor" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          b.setAttribute("opacity", clamp(e * 2, 0, 1));
          n.setAttribute("opacity", clamp(e * 2 - 0.9, 0, 1));
          ctr.set(["3072", "2048", "2/3"]);
        }
      };
    });

  /* ============ scene 5 — headline results ============ */
  step("Step 5: at equal budget, gated layers win perplexity and most dev tasks.",
    "Held-out log-perplexity at 524,288 steps (Table 1); shorter is better.",
    function (g) {
      TX(g, 60, 126, "Held-out log-perplexity, T5-base scale (Table 1)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var rows = [
        ["FFN_Swish", 1.683, C.dim],
        ["FFN_GELU", 1.679, C.dim],
        ["FFN_ReLU", 1.677, C.dim],
        ["FFN_GLU", 1.663, C.blue],
        ["FFN_ReGLU", 1.645, C.blue],
        ["FFN_Bilinear", 1.648, C.blue],
        ["FFN_SwiGLU", 1.636, C.teal],
        ["FFN_GEGLU", 1.633, C.orange]
      ];
      var b = S("g", {}, g);
      var i;
      for (i = 0; i < rows.length; i++) {
        var y = 148 + i * 32;
        var w = (1.70 - rows[i][1]) * 9000;
        TX(b, 200, y + 16, rows[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "end" });
        S("rect", { x: 210, y: y, width: w, height: 20, rx: 3, fill: rows[i][2] }, b);
        TX(b, 216 + w, y + 16, rows[i][1].toFixed(3), { "font-size": 13, fill: C.ink, "font-weight": 700 });
      }
      var n = S("g", {}, g);
      n.setAttribute("opacity", 0);
      TX(n, 60, 412, "Gated variants also lift GLUE average to 84.67 and SQuAD F1 to 91.18 (Tables 2, 4).", { "font-size": 13, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.orange, label: "best perplexity (GEGLU)" },
        { x: 480, c: C.teal, label: "best GLUE average" },
        { x: 720, c: C.blue, label: "best SQuAD F1" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          b.setAttribute("opacity", clamp(e * 2, 0, 1));
          n.setAttribute("opacity", clamp(e * 2 - 0.9, 0, 1));
          ctr.set(["1.633", "84.67", "91.18"]);
        }
      };
    });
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
    TX(svg, 40, 54, "GLU Variants Improve Transformer", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Gate the feed-forward layer: two projections multiplied entry-wise at equal parameters.",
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