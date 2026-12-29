/* Feed-Forward Layers as Concept Promoters — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/ffn-concepts-emnlp2022.js"></script>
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
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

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

function box(g, x, y, w, h, fill, stroke) {
  return S("rect", {x: x, y: y, width: w, height: h, rx: 8, fill: fill || "none",
    stroke: stroke || C.line, "stroke-width": 1.5}, g);
}
function ramp(t, t0, d) { return clamp((t - t0) / d, 0, 1); }
function chip(g, x, y, w, h, label, color, fs) {
  box(g, x, y, w, h, "#1a222c", color);
  return TX(g, x + w / 2, y + h / 2 + 5, label, {"text-anchor": "middle", fill: color,
    "font-size": fs || 14});
}
function arrow(g, x1, y1, x2, y2, color) {
  const col = color || C.sub;
  const grp = S("g", {}, g);
  S("line", {x1: x1, y1: y1, x2: x2, y2: y2 - 6, stroke: col, "stroke-width": 2}, grp);
  S("polygon", {points: (x2 - 4) + "," + (y2 - 8) + " " + x2 + "," + y2 + " " + (x2 + 4) + "," + (y2 - 8),
    fill: col}, grp);
  return grp;
}
function flatify(els) {
  const flat = [];
  els.forEach(e => { if (Array.isArray(e[0])) e[0].forEach(el => flat.push([el, e[1]])); else flat.push(e); });
  return flat;
}

step("Why was the FFN a black box?", "attention had a story, the FFN had none", function (g) {
  const els = [];
  els.push([box(g, 70, 126, 370, 118, "#141b23", C.teal), 0.04]);
  els.push([TX(g, 90, 156, "MHSA", {fill: C.teal, "font-size": 16, "font-weight": 700}), 0.08]);
  els.push([TX(g, 90, 186, "which tokens influence which", {fill: C.ink, "font-size": 14}), 0.1]);
  els.push([TX(g, 90, 212, "keys, queries, values - understood", {fill: C.sub, "font-size": 12}), 0.12]);
  els.push([box(g, 520, 126, 370, 118, "#141b23", C.red), 0.16]);
  els.push([TX(g, 540, 156, "FFN", {fill: C.red, "font-size": 16, "font-weight": 700}), 0.2]);
  els.push([TX(g, 540, 186, "\"a nonlinear layer\"", {fill: C.ink, "font-size": 14}), 0.22]);
  els.push([TX(g, 540, 212, "end of story", {fill: C.sub, "font-size": 12}), 0.24]);
  els.push([TX(g, 70, 292, "The residual stream evolves - but which parameter makes", {fill: C.ink, "font-size": 15}), 0.34]);
  els.push([TX(g, 70, 320, "\"pancake\" more likely at layer 9?", {fill: C.red, "font-size": 15}), 0.42]);
  els.push([chip(g, 70, 396, 340, 40, "GPT2: 12 layers, |V| = 50,257", C.blue, 13), 0.6]);
  els.push([chip(g, 430, 396, 430, 40, "WIKILM: 16 layers, |V| = 267,744", C.blue, 13), 0.66]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Read every layer as a distribution", "project the stream: p = softmax(E x)", function (g) {
  const els = [];
  els.push([box(g, 70, 160, 120, 64, "#141b23", C.ink), 0.04]);
  els.push([TX(g, 130, 198, "x", {"text-anchor": "middle", fill: C.ink, "font-size": 18, "font-weight": 700}), 0.08]);
  els.push([arrow(g, 190, 192, 250, 192), 0.12]);
  els.push([TX(g, 220, 180, "E", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.14]);
  const bars = [["few", 30], ["pancake", 88], ["coffee", 62], ["butter", 40], ["...", 18]];
  bars.forEach((b, i) => {
    const x = 260 + i * 66, h = b[1];
    els.push([S("rect", {x: x, y: 300 - h, width: 44, height: h, rx: 3,
      fill: i === 1 ? C.teal : C.blue, opacity: 0.85}, g), 0.2 + i * 0.04]);
    els.push([TX(g, x + 22, 322, b[0], {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.22 + i * 0.04]);
  });
  els.push([S("line", {x1: 250, y1: 300, x2: 610, y2: 300, stroke: C.line, "stroke-width": 1.5}, g), 0.18]);
  els.push([TX(g, 660, 198, "p = softmax(E x)", {fill: C.ink, "font-size": 16}), 0.3]);
  els.push([TX(g, 660, 230, "E x̃ = E x + E o", {fill: C.teal, "font-size": 16}), 0.36]);
  els.push([TX(g, 70, 366, "The residual update is additive and the projection is linear:", {fill: C.ink, "font-size": 15}), 0.46]);
  els.push([TX(g, 70, 394, "each FFN layer edits the word distribution directly.", {fill: C.ink, "font-size": 15}), 0.52]);
  els.push([chip(g, 560, 420, 330, 40, "reads work even with layer norm (App. A)", C.sub, 12), 0.64]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Split the update into sub-updates", "one term per column of W_V - exact decomposition", function (g) {
  const els = [];
  els.push([box(g, 70, 130, 330, 74, "#141b23", C.orange), 0.04]);
  els.push([TX(g, 90, 158, "keys: rows k of W_K", {fill: C.orange, "font-size": 14, "font-weight": 700}), 0.08]);
  els.push([TX(g, 90, 186, "m_i = f(x · k_i)", {fill: C.ink, "font-size": 14}), 0.1]);
  els.push([box(g, 70, 224, 330, 74, "#141b23", C.blue), 0.14]);
  els.push([TX(g, 90, 252, "values: columns v of W_V", {fill: C.blue, "font-size": 14, "font-weight": 700}), 0.18]);
  els.push([TX(g, 90, 280, "v_1, v_2, ..., v_d   (d = 4096 for WIKILM)", {fill: C.ink, "font-size": 14}), 0.2]);
  els.push([arrow(g, 400, 167, 480, 220, C.orange), 0.28]);
  els.push([arrow(g, 400, 261, 480, 236, C.blue), 0.3]);
  els.push([box(g, 485, 196, 200, 64, "#141b23", C.teal), 0.36]);
  els.push([TX(g, 585, 222, "Σ  m_i · v_i", {"text-anchor": "middle", fill: C.teal, "font-size": 18, "font-weight": 700}), 0.4]);
  els.push([TX(g, 585, 248, "sub-updates", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.42]);
  els.push([TX(g, 70, 340, "FFN(x) = Σ f(x · k_i) v_i - every unit of the layer's effect", {fill: C.ink, "font-size": 15}), 0.5]);
  els.push([TX(g, 70, 368, "traces back to one parameter vector and one coefficient.", {fill: C.ink, "font-size": 15}), 0.54]);
  els.push([chip(g, 70, 420, 330, 40, "WIKILM: 65k value vectors, 16 layers", C.orange, 12), 0.62]);
  els.push([chip(g, 420, 420, 470, 40, "only a few get large m_i - the dominant ones", C.teal, 12), 0.66]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});
step("Every value vector is a concept", "annotate the ranking r_i = E v_i", function (g) {
  const els = [];
  els.push([box(g, 70, 126, 260, 150, "#141b23", C.orange), 0.04]);
  els.push([TX(g, 90, 154, "GPT2 v11", {fill: C.orange, "font-size": 13, "font-weight": 700}), 0.08]);
  els.push([TX(g, 90, 180, "\"Food and drinks\"", {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.1]);
  els.push([TX(g, 90, 208, "drinks coffee tea", {fill: C.sub, "font-size": 13}), 0.12]);
  els.push([TX(g, 90, 230, "soda burgers sushi", {fill: C.sub, "font-size": 13}), 0.14]);
  els.push([box(g, 350, 126, 260, 150, "#141b23", C.blue), 0.18]);
  els.push([TX(g, 370, 154, "WIKILM v1", {fill: C.blue, "font-size": 13, "font-weight": 700}), 0.22]);
  els.push([TX(g, 370, 180, "\"Pronouns\"", {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.24]);
  els.push([TX(g, 370, 208, "her  she  they  their", {fill: C.sub, "font-size": 13}), 0.26]);
  els.push([TX(g, 370, 230, "His  She  Their", {fill: C.sub, "font-size": 13}), 0.28]);
  els.push([box(g, 630, 126, 260, 150, "#141b23", C.teal), 0.32]);
  els.push([TX(g, 650, 154, "GPT2 v8", {fill: C.teal, "font-size": 13, "font-weight": 700}), 0.36]);
  els.push([TX(g, 650, 180, "\"WH-relativizers\"", {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.38]);
  els.push([TX(g, 650, 208, "which  whose  whom", {fill: C.sub, "font-size": 13}), 0.4]);
  els.push([TX(g, 650, 230, "where  who  wherein", {fill: C.sub, "font-size": 13}), 0.42]);
  els.push([TX(g, 70, 322, "40-70% of top tokens (WIKILM) and 20-65% (GPT2) match concepts,", {fill: C.ink, "font-size": 15}), 0.5]);
  els.push([TX(g, 70, 350, "with only 1.1-1.5 concepts per vector - concepts, not token lists.", {fill: C.ink, "font-size": 15}), 0.54]);
  els.push([chip(g, 70, 420, 470, 40, "8.5 min to annotate one vector - a floor, not a ceiling", C.orange, 12), 0.62]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Predictions rise by promotion", "saturation vs elimination (Table 4, GPT2 scores)", function (g) {
  const els = [];
  els.push([TX(g, 70, 140, "saturated token (rank 1)", {fill: C.ink, "font-size": 14}), 0.04]);
  els.push([box(g, 320, 122, 255, 28, "#141b23", C.teal), 0.08]);
  els.push([TX(g, 590, 141, "max 8.5", {fill: C.teal, "font-size": 14, "font-weight": 700}), 0.12]);
  els.push([TX(g, 70, 186, "  mean 1.3", {fill: C.sub, "font-size": 13}), 0.16]);
  els.push([box(g, 320, 168, 39, 28, "#141b23", C.teal), 0.18]);
  els.push([TX(g, 70, 250, "eliminated token (dropped)", {fill: C.ink, "font-size": 14}), 0.26]);
  els.push([box(g, 320, 232, 120, 28, "#141b23", C.red), 0.3]);
  els.push([TX(g, 455, 251, "max 4.0", {fill: C.red, "font-size": 14, "font-weight": 700}), 0.32]);
  els.push([TX(g, 70, 296, "  mean 0.1", {fill: C.sub, "font-size": 13}), 0.34]);
  els.push([box(g, 320, 278, 8, 28, "#141b23", C.red), 0.36]);
  els.push([TX(g, 345, 297, "near zero", {fill: C.sub, "font-size": 12}), 0.38]);
  els.push([TX(g, 70, 356, "Top tokens are pushed up by a few dominant vectors;", {fill: C.ink, "font-size": 15}), 0.46]);
  els.push([TX(g, 70, 384, "dropped tokens are not attacked - they are out-promoted.", {fill: C.red, "font-size": 15}), 0.52]);
  els.push([chip(g, 70, 420, 380, 40, "1,579 saturation events in GPT2", C.teal, 12), 0.6]);
  els.push([chip(g, 470, 420, 420, 40, "1,996 eliminations - both tracked before layer L", C.red, 12), 0.64]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Headline: one lever, two wins", "toxicity control and early exit from the same scores", function (g) {
  const els = [];
  const rows = [["GPT2 baseline", 58.5, C.red], ["WORDFILTER", 46.9, C.orange],
                ["self-debiasing", 37.2, C.orange], ["+10 value vectors", 30.8, C.teal]];
  rows.forEach((r, i) => {
    const y = 124 + i * 46;
    els.push([TX(g, 70, y + 19, r[0], {fill: C.ink, "font-size": 14}), 0.04 + i * 0.05]);
    els.push([box(g, 300, y, r[1] * 6, 28, "#141b23", r[2]), 0.08 + i * 0.05]);
    els.push([TX(g, 310 + r[1] * 6, y + 19, r[1].toFixed(1) + "%", {fill: r[2], "font-size": 14, "font-weight": 700}), 0.1 + i * 0.05]);
  });
  els.push([TX(g, 70, 330, "Boosting 10 anti-toxic value vectors (0.01% of the network):", {fill: C.ink, "font-size": 15}), 0.34]);
  els.push([TX(g, 70, 358, "toxicity 58.5% -> 30.8% (-47%), beating SD and WordFilter.", {fill: C.teal, "font-size": 15}), 0.4]);
  els.push([chip(g, 70, 410, 330, 40, "cost: perplexity 21.7 -> 25.3", C.orange, 12), 0.5]);
  els.push([chip(g, 420, 410, 470, 40, "early exit: 94.1% acc, 20% layers saved (WIKILM)", C.blue, 12), 0.56]);
  els.push([TX(g, 70, 476, "% toxic completions on RealToxicPrompts (Table 5)", {fill: C.dim, "font-size": 12}), 0.62]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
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
    TX(svg, 40, 54, "Feed-Forward Layers as Concept Promoters", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "How transformers build predictions — Geva et al., EMNLP 2022", { "font-size": 17, fill: C.sub });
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