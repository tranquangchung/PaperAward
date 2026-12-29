/* KG2RAG: Graph-Guided Retrieval — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/kg2rag-naacl2025.js"></script>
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

step("Offline: chunks meet a knowledge graph", "Llama-3-8B reads every chunk once", function (g) {
  const els = [];
  els.push([TX(g, 450, 118, "66,581 Wikipedia documents", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.03]);
  box(g, 90, 140, 180, 120, "#141b23", C.blue);
  for (let i = 0; i < 4; i++) S("rect", {x: 108, y: 158 + i * 24, width: 144 - i * 22, height: 12, rx: 3, fill: "#22303e"}, g);
  els.push([TX(g, 180, 282, "chunks", {"text-anchor": "middle", fill: C.blue, "font-size": 13}), 0.06]);
  els.push([arrow(g, 275, 200, 365, 200, C.teal), 0.12]);
  els.push([TX(g, 320, 184, "extract", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.15]);
  box(g, 370, 140, 190, 120, "#141b23", C.teal);
  els.push([TX(g, 465, 185, "Llama-3-8B", {"text-anchor": "middle", fill: C.teal, "font-size": 15}), 0.18]);
  els.push([TX(g, 465, 212, "triplet prompt", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.2]);
  els.push([arrow(g, 565, 200, 655, 200, C.orange), 0.26]);
  const nodes = [[700, 160], [780, 200], [720, 245], [810, 155], [660, 215]];
  [[0, 1], [1, 2], [1, 3], [0, 4], [4, 2]].forEach(e => {
    els.push([S("line", {x1: nodes[e[0]][0], y1: nodes[e[0]][1], x2: nodes[e[1]][0], y2: nodes[e[1]][1], stroke: C.orange, "stroke-width": 1.5}, g), 0.3 + e[0] * 0.04]);
  });
  nodes.forEach((n, i) => {
    els.push([S("circle", {cx: n[0], cy: n[1], r: 7, fill: "#1a222c", stroke: C.orange, "stroke-width": 1.5}, g), 0.32 + i * 0.04]);
  });
  els.push([TX(g, 740, 282, "chunk-linked KG", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.5]);
  els.push([chip(g, 200, 330, 240, 30, "211,356 triplets", C.teal, 14), 0.6]);
  els.push([chip(g, 470, 330, 240, 30, "98,226 entities", C.blue, 14), 0.66]);
  els.push([TX(g, 450, 408, "one call per chunk: 561 in / 22 out tokens, ~1 second", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.74]);
  els.push([TX(g, 450, 440, "built once, offline — new documents slot in incrementally", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.82]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Stage 1: semantic chunks are only seeds", "top-k by cosine similarity, k = 10", function (g) {
  const els = [];
  els.push([chip(g, 90, 140, 300, 44, "query q", C.blue, 15), 0.05]);
  els.push([TX(g, 240, 210, "mxbai-embed-large", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.1]);
  els.push([arrow(g, 400, 162, 490, 162, C.teal), 0.14]);
  els.push([TX(g, 445, 146, "cosine", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.17]);
  const rows = [["chunk: Big Stone Gap novels", true], ["chunk: film adaptation", true], ["chunk: unrelated town", false], ["chunk: Trigiani biography", false], ["chunk: other seeds ... x10", true]];
  rows.forEach((r, i) => {
    els.push([chip(g, 500, 116 + i * 42, 320, 34, r[0], r[1] ? C.teal : C.line, 13), 0.22 + i * 0.07]);
  });
  els.push([TX(g, 660, 350, "seeds — NOT the final context", {"text-anchor": "middle", fill: C.orange, "font-size": 15}), 0.62]);
  els.push([TX(g, 660, 382, "vanilla RAG would stop here and feed these to the LLM", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.7]);
  els.push([TX(g, 450, 430, "similarity finds the neighborhood; it misses bridges into other documents", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.78]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Stage 2: one graph hop pulls in bridges", "BFS from the seeds' triplets, m = 1", function (g) {
  const els = [];
  const nodes = [[170, 180, "Big Stone Gap", true], [340, 140, "Adriana Trigiani", true], [510, 190, "Greenwich Village", false], [250, 300, "film adaptation", true], [430, 320, "New York City", false]];
  [[0, 1], [1, 2], [0, 3], [2, 4]].forEach(e => {
    els.push([S("line", {x1: nodes[e[0]][0], y1: nodes[e[0]][1], x2: nodes[e[1]][0], y2: nodes[e[1]][1], stroke: C.orange, "stroke-width": 1.5}, g), 0.05 + e[0] * 0.05]);
  });
  nodes.forEach((n, i) => {
    els.push([S("circle", {cx: n[0], cy: n[1], r: 9, fill: n[3] ? "#1a222c" : "#232c38", stroke: n[3] ? C.teal : C.line, "stroke-width": 2}, g), 0.08 + i * 0.06]);
    els.push([TX(g, n[0], n[1] - 18, n[2], {"text-anchor": "middle", fill: n[3] ? C.teal : C.sub, "font-size": 12}), 0.1 + i * 0.06]);
  });
  els.push([TX(g, 660, 150, "teal = seed chunks", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.42]);
  els.push([TX(g, 660, 174, "gray = pulled in by 1 hop", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.46]);
  els.push([arrow(g, 660, 195, 660, 220, C.orange), 0.5]);
  els.push([TX(g, 660, 250, "shared entity = bridge", {"text-anchor": "middle", fill: C.orange, "font-size": 14}), 0.54]);
  els.push([TX(g, 450, 380, "Trigiani links the Big Stone Gap chunk to her biography chunk —", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.62]);
  els.push([TX(g, 450, 412, "no semantic similarity, no shared document needed", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.68]);
  els.push([TX(g, 450, 444, "m = 2, 3 change F1 by less than 1 point (0.656 / 0.658 vs 0.663)", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.76]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Stage 3: prune, order, rerank the context", "spanning trees turn a pile of chunks into paragraphs", function (g) {
  const els = [];
  els.push([TX(g, 150, 130, "expanded chunks", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.03]);
  const tangle = [[90, 170], [190, 150], [130, 230], [220, 210], [160, 290], [70, 260]];
  [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [4, 5], [5, 2], [3, 4], [1, 5]].forEach((e, i) => {
    els.push([S("line", {x1: tangle[e[0]][0], y1: tangle[e[0]][1], x2: tangle[e[1]][0], y2: tangle[e[1]][1], stroke: C.line, "stroke-width": 1}, g), 0.05 + i * 0.015]);
  });
  tangle.forEach((n, i) => {
    els.push([S("circle", {cx: n[0], cy: n[1], r: 6, fill: "#232c38", stroke: C.sub, "stroke-width": 1}, g), 0.05 + i * 0.015]);
  });
  els.push([arrow(g, 260, 220, 340, 220, C.teal), 0.22]);
  els.push([TX(g, 300, 200, "MST", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.25]);
  els.push([TX(g, 150, 320, "components -> max spanning tree", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.28]);
  const tree = [[400, 220], [470, 170], [470, 270], [540, 220]];
  [[0, 1], [0, 2], [0, 3]].forEach((e, i) => {
    els.push([S("line", {x1: tree[e[0]][0], y1: tree[e[0]][1], x2: tree[e[1]][0], y2: tree[e[1]][1], stroke: C.teal, "stroke-width": 2}, g), 0.3 + i * 0.05]);
  });
  tree.forEach((n, i) => {
    els.push([S("circle", {cx: n[0], cy: n[1], r: 7, fill: "#1a222c", stroke: C.teal, "stroke-width": 1.5}, g), 0.3 + i * 0.05]);
  });
  els.push([TX(g, 470, 320, "DFS from heaviest edge", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.48]);
  els.push([arrow(g, 590, 220, 660, 220, C.orange), 0.54]);
  els.push([chip(g, 665, 160, 170, 36, "rerank: bge", C.orange, 13), 0.58]);
  els.push([chip(g, 665, 210, 170, 36, "sort by score", C.orange, 13), 0.63]);
  els.push([chip(g, 665, 260, 170, 36, "fill top-k", C.orange, 13), 0.68]);
  els.push([TX(g, 450, 390, "16.76 avg chunks without organization -> 8.11 with it, same response F1", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.76]);
  els.push([TX(g, 450, 422, "reranker scores whole trees, so the LLM reads coherent paragraphs", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.84]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Headline: better answers, cheaper than GraphRAG", "Table 1 response F1 + serving cost", function (g) {
  const els = [];
  const rows = [["Semantic RAG + rerank", 65.2, C.blue], ["Hybrid RAG", 65.3, C.blue], ["LightRAG", 29.3, C.red], ["GraphRAG", 40.0, C.red], ["KG2RAG", 66.3, C.teal]];
  rows.forEach((r, i) => {
    const y = 150 + i * 44;
    els.push([TX(g, 90, y + 18, r[0], {fill: C.ink, "font-size": 14}), 0.04 + i * 0.07]);
    els.push([box(g, 300, y, 340, 28, "#1a222c", C.line), 0.06 + i * 0.07]);
    els.push([box(g, 300, y, 340 * r[1] / 100, 28, r[2], r[2]), 0.09 + i * 0.07]);
    els.push([TX(g, 652, y + 18, r[1].toFixed(1), {fill: r[2], "font-size": 14, "font-weight": "bold"}), 0.11 + i * 0.07]);
  });
  els.push([TX(g, 90, 126, "HotpotQA distractor, response F1 (KG2RAG fullwiki: 63.1 vs best baseline 58.7)", {fill: C.sub, "font-size": 14}), 0.02]);
  els.push([chip(g, 150, 400, 190, 34, "25ms retrieve", C.teal, 13), 0.5]);
  els.push([chip(g, 360, 400, 190, 34, "2.3s generate", C.teal, 13), 0.55]);
  els.push([chip(g, 570, 400, 220, 34, "vs 5.5s+ for graph RAGs", C.orange, 13), 0.6]);
  els.push([TX(g, 450, 464, "+7.9% retrieval precision over Semantic RAG - graph beats similarity", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.68]);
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
    TX(svg, 40, 54, "KG2RAG: Graph-Guided Retrieval", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A knowledge graph steers RAG past similarity — NAACL 2025", { "font-size": 17, fill: C.sub });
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