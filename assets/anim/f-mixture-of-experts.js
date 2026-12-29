/* Attention — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-mixture-of-experts.js"></script>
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

  /* ============ scene 1 — the router scores every expert ============ */
  var G = [0.575, 0.211, 0.128, 0.086];
  var LOG = [2.0, 1.0, 0.5, 0.1];

  step("The router turns logits into gate weights — keep the top-2.",
    "logits [2.0, 1.0, 0.5, 0.1]  →  softmax  →  gates [0.575, 0.211, 0.128, 0.086]", function (g) {
    TX(g, 40, 122, "Router:  g = softmax(h)", { "font-size": 18, fill: C.ink, "font-weight": 700 });
    TX(g, 40, 150, "Only the two largest gates survive — the rest are dropped (k = 2).", { "font-size": 16 });
    var y0 = 186, bh = 34, gap = 22, x0 = 250, maxW = 540, i;
    var bars = [], vals = [], tags = [];
    for (i = 0; i < 4; i++) {
      var yy = y0 + i * (bh + gap);
      TX(g, 90, yy + 24, "E" + i + "   logit " + LOG[i].toFixed(1), { "font-size": 16, fill: C.sub });
      var keep = i < 2;
      bars.push(S("rect", { x: x0, y: yy, width: 0, height: bh, rx: 6, fill: keep ? C.teal : C.grey }, g));
      vals.push(TX(g, 0, yy + 24, "", { "font-size": 17, "font-weight": 700, fill: keep ? C.teal : C.dim }));
      tags.push(TX(g, 920, yy + 24, "", { "font-size": 15, "font-weight": 700, "text-anchor": "end", fill: keep ? C.teal : C.red }));
    }
    var cnt = makeCounters(g, [
      { label: "top gate  g₀", c: C.teal, x: 200 },
      { label: "experts kept  (k = 2)", c: C.ink, x: 480 },
      { label: "gate mass kept", c: C.blue, x: 760 }
    ]);
    return {
      update: function (t) {
        for (var i = 0; i < 4; i++) {
          var p = ease(clamp((t - i * 0.1) / 0.4, 0, 1));
          var w = G[i] / 0.6 * maxW * p;
          bars[i].setAttribute("width", w);
          vals[i].setAttribute("x", x0 + w + 12);
          vals[i].textContent = (G[i] * p).toFixed(3);
          var keep = i < 2;
          var q = ease(clamp((t - 0.55 - i * 0.05) / 0.25, 0, 1));
          if (!keep) { bars[i].setAttribute("opacity", lerp(1, 0.3, q)); vals[i].setAttribute("opacity", lerp(1, 0.35, q)); }
          tags[i].textContent = q > 0.05 ? (keep ? "keep" : "drop") : "";
          tags[i].setAttribute("opacity", q);
        }
        cnt.set([
          (0.575 * ease(clamp(t / 0.4, 0, 1))).toFixed(3),
          String(Math.min(2, Math.round(2 * ease(clamp((t - 0.5) / 0.3, 0, 1))))),
          (0.786 * ease(clamp((t - 0.55) / 0.35, 0, 1))).toFixed(3)
        ]);
      }
    };
  });

  /* ============ scene 2 — renormalize and blend ============ */
  step("Renormalize the kept gates and blend the two experts' outputs.",
    "y = 0.731·E₀(x) + 0.269·E₁(x)  —  only 2 of 4 FFNs run per token", function (g) {
    function box(x, y, w, h, label, sub, col) {
      S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141b22", stroke: col, "stroke-width": 2 }, g);
      TX(g, x + w / 2, y + h / 2 + (sub ? -2 : 7), label, { "font-size": 19, "font-weight": 800, fill: col, "text-anchor": "middle" });
      if (sub) TX(g, x + w / 2, y + h / 2 + 22, sub, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    }
    function edge(x1, y1, x2, y2) {
      S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: C.line, "stroke-width": 2 }, g);
      return { x1: x1, y1: y1, x2: x2, y2: y2 };
    }
    var eTR = edge(180, 265, 250, 265);
    var eR0 = edge(390, 250, 500, 180);
    var eR1 = edge(390, 280, 500, 340);
    var e0Y = edge(680, 180, 790, 250);
    var e1Y = edge(680, 340, 790, 280);
    box(60, 230, 120, 70, "token x", "one token", C.blue);
    box(250, 230, 140, 70, "router", "top-2 kept", C.orange);
    box(500, 140, 180, 80, "E₀  FFN", "gate 0.575 → 0.731", C.teal);
    box(500, 300, 180, 80, "E₁  FFN", "gate 0.211 → 0.269", C.teal);
    box(790, 230, 120, 70, "y", "Σ wᵢ·Eᵢ(x)", C.purple);
    var w0 = TX(g, 420, 200, "× 0.731", { "font-size": 17, "font-weight": 700, fill: C.teal });
    var w1 = TX(g, 420, 344, "× 0.269", { "font-size": 17, "font-weight": 700, fill: C.teal });
    var dots = [eTR, eR0, eR1, e0Y, e1Y].map(function (e) {
      return S("circle", { r: 6, fill: C.orange, opacity: 0 }, g);
    });
    TX(g, 40, 420, "", { opacity: 0 }); /* spacer keeps band clear */
    var cnt = makeCounters(g, [
      { label: "weight on E₀", c: C.teal, x: 240 },
      { label: "weight on E₁", c: C.teal, x: 480 },
      { label: "experts running", c: C.ink, x: 720 }
    ]);
    function dotOn(d, e, p) {
      d.setAttribute("cx", lerp(e.x1, e.x2, p));
      d.setAttribute("cy", lerp(e.y1, e.y2, p));
      d.setAttribute("opacity", p > 0 && p < 1 ? 1 : 0);
    }
    return {
      update: function (t) {
        var p1 = ease(clamp((t - 0.05) / 0.25, 0, 1));
        var p2 = ease(clamp((t - 0.3) / 0.3, 0, 1));
        var p3 = ease(clamp((t - 0.62) / 0.3, 0, 1));
        dotOn(dots[0], eTR, p1);
        dotOn(dots[1], eR0, p2);
        dotOn(dots[2], eR1, p2);
        dotOn(dots[3], e0Y, p3);
        dotOn(dots[4], e1Y, p3);
        w0.setAttribute("opacity", ease(clamp((t - 0.25) / 0.2, 0, 1)));
        w1.setAttribute("opacity", ease(clamp((t - 0.25) / 0.2, 0, 1)));
        var f = ease(clamp((t - 0.62) / 0.3, 0, 1));
        cnt.set([(0.731 * f).toFixed(3), (0.269 * f).toFixed(3), "2 / 4"]);
      }
    };
  });

  /* ============ scene 3 — the balance loss ============ */
  step("Greedy routing starves experts — the balance loss pushes counts toward even.",
    "L_bal = N · Σ fᵢ·Pᵢ   —   counts [5,2,1,0] (L=3.42)  →  [2,2,2,2] (L=2.00)", function (g) {
    TX(g, 40, 118, "Each expert must stay busy or its parameters are wasted.", { "font-size": 16 });
    TX(g, 480, 152, "L_bal  =  N · Σᵢ fᵢ · Pᵢ", { "font-size": 20, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    TX(g, 480, 176, "fᵢ = fraction of tokens sent to Eᵢ,  Pᵢ = mean router probability for Eᵢ", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    var base = 360, unit = 26, bw = 44, gap = 18;
    function hist(gx, counts, col, title) {
      TX(g, gx + 4 * (bw + gap) / 2 - gap / 2, 205, title, { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var bars = [];
      for (var i = 0; i < 4; i++) {
        var x = gx + i * (bw + gap);
        TX(g, x + bw / 2, base + 22, "E" + i, { "font-size": 14, "text-anchor": "middle", fill: C.dim });
        bars.push(S("rect", { x: x, y: base, width: bw, height: 0, rx: 4, fill: col }, g));
        TX(g, x + bw / 2, base - counts[i] * unit - 8, counts[i] > 0 ? String(counts[i]) : "0",
          { "font-size": 14, "text-anchor": "middle", fill: counts[i] === 0 ? C.red : C.ink });
      }
      return { bars: bars };
    }
    var before = hist(110, [5, 2, 1, 0], C.red, "before — imbalanced");
    var after = hist(590, [2, 2, 2, 2], C.teal, "with balance loss");
    TX(g, 480, 300, "→", { "font-size": 30, "font-weight": 800, fill: C.dim, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { label: "L_bal before", c: C.red, x: 220 },
      { label: "L_bal if counts even", c: C.teal, x: 480 },
      { label: "tokens routed to E₃", c: C.ink, x: 740 }
    ]);
    return {
      update: function (t) {
        var p1 = ease(clamp(t / 0.3, 0, 1));
        var p2 = ease(clamp((t - 0.45) / 0.35, 0, 1));
        for (var i = 0; i < 4; i++) {
          var h1 = Math.max(3, [5, 2, 1, 0][i] * unit) * p1;
          before.bars[i].setAttribute("y", base - h1);
          before.bars[i].setAttribute("height", h1);
          var h2 = Math.max(3, [2, 2, 2, 2][i] * unit) * p2;
          after.bars[i].setAttribute("y", base - h2);
          after.bars[i].setAttribute("height", h2);
        }
        cnt.set([
          (3.42 * ease(clamp((t - 0.2) / 0.25, 0, 1))).toFixed(2),
          (2.00 * ease(clamp((t - 0.7) / 0.25, 0, 1))).toFixed(2),
          "0"
        ]);
      }
    };
  });

  /* ============ scene 4 — capacity for cheap ============ */
  step("The payoff: same capacity, a fraction of the compute per token.",
    "dense 4× FFN vs MoE with 4 experts, top-2 — parameters equal, compute halved", function (g) {
    TX(g, 40, 120, "A dense FFN 4× as wide costs 4× the compute per token.", { "font-size": 16 });
    TX(g, 40, 146, "MoE stores the same 4× of weights but each token only runs 2 experts.", { "font-size": 16 });
    S("rect", { x: 590, y: 105, width: 13, height: 13, rx: 3, fill: C.purple }, g);
    TX(g, 609, 116, "parameters", { "font-size": 15 });
    S("rect", { x: 730, y: 105, width: 13, height: 13, rx: 3, fill: C.teal }, g);
    TX(g, 749, 116, "compute / token", { "font-size": 15 });
    var base = 350, up = 40, bw = 70;
    function bar(x, mult, col, valLab) {
      var h = mult * up;
      S("rect", { x: x, y: base - h, width: bw, height: h, rx: 6, fill: col }, g);
      TX(g, x + bw / 2, base - h - 10, valLab, { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: col });
    }
    bar(220, 4, C.purple, "4×");
    bar(320, 4, C.teal, "4×");
    bar(620, 4, C.purple, "4×");
    bar(720, 0.5, C.teal, "0.5×");
    TX(g, 320, base + 26, "dense 4× FFN", { "font-size": 16, "text-anchor": "middle", fill: C.sub });
    TX(g, 720, base + 26, "MoE · 4 experts · top-2", { "font-size": 16, "text-anchor": "middle", fill: C.sub });
    var cnt = makeCounters(g, [
      { label: "parameters vs dense 1×", c: C.purple, x: 240 },
      { label: "compute per token", c: C.teal, x: 500 },
      { label: "experts per token", c: C.ink, x: 740 }
    ]);
    return {
      update: function (t) {
        cnt.set(["4×", lerp(4, 0.5, ease(clamp((t - 0.35) / 0.4, 0, 1))).toFixed(1) + "×", "2 / 4"]);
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
    TX(svg, 40, 54, "Mixture of Experts: many experts, one router", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A tiny router picks the top-k experts per token; a balance loss keeps them all busy.", { "font-size": 17, fill: C.sub });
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