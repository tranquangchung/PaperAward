/* GLM: One Model, Three Camps — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/glm-acl2022.js"></script>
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
function dot(g, x, y, r, c) {
  return S("circle", {cx: x, cy: y, r: r, fill: c}, g);
}
function segline(g, pts, color, wdt) {
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    out.push(S("line", {x1: pts[i - 1][0], y1: pts[i - 1][1], x2: pts[i][0], y2: pts[i][1],
      stroke: color, "stroke-width": wdt || 2, opacity: 0}, g));
  }
  return out;
}
function ramp(t, t0, d) { return clamp((t - t0) / d, 0, 1); }
function chip(g, x, y, w, h, label, color, fs) {
  box(g, x, y, w, h, "#1a222c", color);
  return TX(g, x + w / 2, y + h / 2 + 5, label, {"text-anchor": "middle", fill: color,
    "font-size": fs || 14});
}

step("Pick a camp and pay for it", "Three pretraining families, three trade-offs", function (g) {
  const cards = [
    {x: 60, c: C.blue, h: "BERT \u00b7 autoencoding",
     b: ["+ best understanding", "\u2212 cannot generate text", "\u2212 blank length must be known"]},
    {x: 355, c: C.orange, h: "GPT \u00b7 autoregressive",
     b: ["+ fluent generation", "\u2212 reads left context only", "\u2212 weak on NLU tasks"]},
    {x: 650, c: C.red, h: "T5 / BART \u00b7 encoder-decoder",
     b: ["+ understands and generates", "\u2212 parameter tax: T5Large 770M", "\u2212 BART: SuperGLUE 76.0"]}];
  const els = [];
  cards.forEach((cd, i) => {
    els.push([box(g, cd.x, 140, 270, 180, "#141b23", cd.c), 0.08 + i * 0.12]);
    els.push([TX(g, cd.x + 16, 172, cd.h, {fill: cd.c, "font-size": 15}), 0.08 + i * 0.12]);
    cd.b.forEach((ln, j) => {
      els.push([TX(g, cd.x + 16, 208 + j * 30, ln, {fill: ln[0] === "+" ? C.teal : C.sub, "font-size": 13}),
        0.16 + i * 0.12 + j * 0.04]);
    });
  });
  els.push([TX(g, 60, 390, "The question: one BERT-sized Transformer that wins understanding AND generation?",
    {fill: C.ink, "font-size": 16}), 0.6]);
  els.push([TX(g, 60, 430, "GLM: blank out spans, regenerate them autoregressively \u2014 one objective, three camps.",
    {fill: C.teal, "font-size": 15}), 0.72]);
  return {update: function (t) {
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
  }};
});

step("The idea: blank spans, regenerate in shuffled order", "One [MASK] per span \u2014 the answer length is discovered, not given", function (g) {
  TX(g, 60, 125, "original text x:", {fill: C.sub, "font-size": 14});
  const toks = ["x1", "x2", "x3", "x4", "x5", "x6"];
  const sp = {2: C.teal, 4: C.orange, 5: C.orange};
  const r1 = [];
  toks.forEach((tk, i) => {
    const c = sp[i] || C.sub;
    r1.push(chip(g, 190 + i * 86, 105, 70, 34, tk, c, 14));
  });
  const n1 = TX(g, 190, 165, "sample 2 spans: s1=[x3], s2=[x5,x6]  \u00b7  lengths ~ Poisson(\u03bb=3), resample until \u226515% masked",
    {fill: C.dim, "font-size": 13});
  TX(g, 60, 225, "Part A (input):", {fill: C.blue, "font-size": 14});
  const pa = ["x1", "x2", "[M]", "x4", "[M]"];
  const r2 = [];
  pa.forEach((tk, i) => r2.push(chip(g, 190 + i * 86, 205, 70, 34, tk,
    tk === "[M]" ? C.red : C.blue, 14)));
  TX(g, 60, 305, "Part B (targets,", {fill: C.orange, "font-size": 14});
  TX(g, 60, 323, "shuffled!):", {fill: C.orange, "font-size": 14});
  const pb = ["[S]", "x5", "x6", "[E]", "[S]", "x3", "[E]"];
  const r3 = [];
  pb.forEach((tk, i) => r3.push(chip(g, 190 + i * 86, 285, 70, 34, tk,
    tk === "[E]" ? C.dim : (i < 4 ? C.orange : C.teal), 14)));
  const n2 = TX(g, 60, 380, "Each span is generated left to right, but spans are predicted in RANDOM order:",
    {fill: C.ink, "font-size": 14});
  const n3 = TX(g, 60, 410, "span 2 first, then span 1 \u2014 conditioning on everything generated so far.",
    {fill: C.sub, "font-size": 14});
  const els = [[r1, 0.05], [n1, 0.2], [r2, 0.35], [r3, 0.5], [n2, 0.7], [n3, 0.8]];
  const flat = [];
  els.forEach(e => { if (Array.isArray(e[0])) e[0].forEach(el => flat.push([el, e[1]])); else flat.push(e); });
  return {update: function (t) {
    for (const e of flat) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
  }};
});

step("The machinery: one attention mask does both jobs", "Self-attention mask (Fig. 2d): grey = masked out", function (g) {
  const toks = ["x1", "x2", "[M]", "x4", "[M]", "[S]", "x5", "x6", "[S]", "x3"];
  const x0 = 430, y0 = 150, cs = 21;
  function col(r, c) {
    if (r < 5 && c < 5) return C.blue;
    if (r < 5) return C.dim;
    if (r < 8) return (c < 5 || c <= r) ? C.orange : C.dim;
    return (c < 5 || c <= r) ? C.teal : C.dim;
  }
  function allowed(r, c) { return (r < 5 && c < 5) || (r >= 5 && (c < 5 || c <= r)); }
  const cells = [];
  for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) {
    cells.push(S("rect", {x: x0 + c * cs, y: y0 + r * cs, width: cs - 2, height: cs - 2,
      fill: col(r, c), opacity: allowed(r, c) ? 0.85 : 0.22}, g));
  }
  const lab = [];
  toks.forEach((tk, i) => {
    lab.push(TX(g, x0 - 6, y0 + i * cs + 14, tk, {"text-anchor": "end", fill: C.sub, "font-size": 10}));
  });
  const leg = [
    [C.blue, "Part A \u2192 Part A (bidirectional)"],
    [C.orange, "span [S] x5 x6 \u2192 A + own tokens"],
    [C.teal, "span [S] x3 \u2192 A + earlier spans"],
    [C.dim, "masked out (grey)"]];
  const le = [];
  leg.forEach((L, i) => {
    le.push([S("rect", {x: 60, y: 170 + i * 36, width: 16, height: 16, fill: L[0]}, g), 0.3 + i * 0.08]);
    le.push([TX(g, 86, 183 + i * 36, L[1], {fill: C.sub, "font-size": 12}), 0.3 + i * 0.08]);
  });
  const note = TX(g, 60, 400, "One mask, one stack: Part A behaves as a BIDIRECTIONAL encoder,", {fill: C.ink, "font-size": 14});
  const note2 = TX(g, 60, 425, "Part B as a UNIDIRECTIONAL decoder. No XLNet two-stream, no T5 encoder-decoder.",
    {fill: C.sub, "font-size": 14});
  const els = [[cells, 0.05], [lab, 0.1]].concat(le);
  els.push([note, 0.65], [note2, 0.75]);
  const flat = [];
  els.forEach(e => { if (Array.isArray(e[0])) e[0].forEach(el => flat.push([el, e[1]])); else flat.push(e); });
  return {update: function (t) {
    for (const e of flat) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
  }};
});

step("2D positions hide the answer length", "Two position ids per token, summed from two learnable tables", function (g) {
  const toks = ["x1", "x2", "[M]", "x4", "[M]", "[S]", "x5", "x6", "[S]", "x3"];
  const p1 = [1, 2, 3, 4, 5, 5, 5, 5, 3, 3];
  const p2 = [0, 0, 0, 0, 0, 1, 2, 3, 1, 2];
  const x0 = 190, cw = 62, y0 = 140;
  const els = [];
  toks.forEach((tk, i) => {
    els.push([chip(g, x0 + i * cw, y0, cw - 4, 32, tk, sp_col(tk), 12), 0.05]);
  });
  function sp_col(tk) { return tk === "[M]" ? C.red : (tk === "x3" || tk === "x5" || tk === "x6" ? C.orange : C.sub); }
  TX(g, x0 - 10, y0 + 62, "pos 1:", {"text-anchor": "end", fill: C.blue, "font-size": 13});
  TX(g, x0 - 10, y0 + 106, "pos 2:", {"text-anchor": "end", fill: C.teal, "font-size": 13});
  p1.forEach((v, i) => els.push([TX(g, x0 + i * cw + (cw - 4) / 2, y0 + 62, String(v),
    {"text-anchor": "middle", fill: C.blue, "font-size": 13}), 0.25]));
  p2.forEach((v, i) => els.push([TX(g, x0 + i * cw + (cw - 4) / 2, y0 + 106, String(v),
    {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.4]));
  const n1 = TX(g, 60, 310, "pos 1 = position in the corrupted text: each span takes its [MASK]'s slot (5 or 3).",
    {fill: C.ink, "font-size": 14});
  const n2 = TX(g, 60, 340, "pos 2 = position inside the span: 0 in Part A, 1,2,3\u2026 in Part B.",
    {fill: C.ink, "font-size": 14});
  const n3 = TX(g, 60, 385, "Consequence: the model never learns the total masked-span length \u2014 exactly what",
    {fill: C.sub, "font-size": 14});
  const n4 = TX(g, 60, 410, "downstream generation needs, since answers have unknown length.",
    {fill: C.sub, "font-size": 14});
  els.push([n1, 0.55], [n2, 0.65], [n3, 0.78], [n4, 0.85]);
  const flat = [];
  els.forEach(e => { if (Array.isArray(e[0])) e[0].forEach(el => flat.push([el, e[1]])); else flat.push(e); });
  return {update: function (t) {
    for (const e of flat) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
  }};
});

step("Finetuning: classification becomes fill-in-the-blank", "Cloze pattern c(x) + verbalizer v(y) — same format as pretraining", function (g) {
  const sent = chip(g, 60, 380, 480, 44, "Coronet has the best lines of all day cruisers.", C.blue, 13);
  const mask = chip(g, 540, 380, 220, 44, "It is really [MASK]", C.teal, 13);
  const glmp = chip(g, 400, 280, 140, 40, "GLM", C.ink, 16);
  const a1 = segline(g, [[300, 380], [440, 320]], C.dim, 1.5);
  const a2 = segline(g, [[650, 380], [500, 320]], C.dim, 1.5);
  const good = chip(g, 250, 170, 110, 38, "good", C.teal, 15);
  const bad = chip(g, 580, 170, 110, 38, "bad", C.red, 15);
  const b1 = segline(g, [[430, 280], [305, 208]], C.teal, 2);
  const b2 = segline(g, [[510, 280], [635, 208]], C.red, 2);
  const l1 = TX(g, 230, 140, "label: Positive", {fill: C.teal, "font-size": 13});
  const l2 = TX(g, 565, 140, "label: Negative", {fill: C.red, "font-size": 13});
  const n1 = TX(g, 60, 200, "p(y|x) \u221d p(v(y) | c(x))", {fill: C.ink, "font-size": 15});
  const n2 = TX(g, 60, 460, "Verbalizer maps each label to a word; cross-entropy on the blank. Cloze finetuning is worth ~7 SuperGLUE points.",
    {fill: C.orange, "font-size": 14});
  const els = [[sent, 0.05], [mask, 0.15], [glmp, 0.3], [a1[0], 0.35], [a2[0], 0.4],
    [good, 0.5], [bad, 0.55], [b1[0], 0.6], [b2[0], 0.62], [l1, 0.65], [l2, 0.68], [n1, 0.75], [n2, 0.85]];
  return {update: function (t) {
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
  }};
});

step("Headline: one model tops both camps", "SuperGLUE dev average (Table 1) — GLM in teal, baselines in grey", function (g) {
  const rows = [["BERTBase", 66.1, C.dim], ["GLMBase", 70.7, C.teal], ["BERTLarge", 72.0, C.dim],
    ["GLMLarge", 77.0, C.teal], ["GLM515M", 78.8, C.teal], ["T5Large", 81.2, C.dim],
    ["RoBERTaL", 81.5, C.dim], ["GLMRoBERTa", 82.9, C.teal]];
  const base = 430, x0 = 110, bw = 62, gap = 32;
  const legend = TX(g, 110, 125, "GLMBase/Large match BERT size; GLMRoBERTa \u00b7 250k steps, 158GB",
    {fill: C.sub, "font-size": 13});
  const els = [[legend, 0.05]];
  rows.forEach((r, i) => {
    const h = (r[1] - 60) * 9.5;
    const x = x0 + i * (bw + gap);
    els.push([S("rect", {x: x, y: base - h, width: bw, height: h, rx: 4, fill: r[2]}, g), 0.1 + i * 0.07]);
    els.push([TX(g, x + bw / 2, base - h - 8, r[1].toFixed(1),
      {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.12 + i * 0.07]);
    els.push([TX(g, x + bw / 2, base + 20, r[0],
      {"text-anchor": "middle", fill: r[2] === C.teal ? C.teal : C.sub, "font-size": 11}), 0.12 + i * 0.07]);
  });
  els.push([S("line", {x1: 90, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5}, g), 0.05]);
  const n1 = TX(g, 110, 470, "+4.6 / +5.0 avg over same-size BERT; GLMRoBERTa 82.9 beats T5Large 81.2 with half the params.",
    {fill: C.orange, "font-size": 14});
  els.push([n1, 0.85]);
  return {update: function (t) {
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
  }};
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
    TX(svg, 40, 54, "GLM: One Model, Three Camps", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Autoregressive blank infilling with shuffled spans — Du et al., ACL 2022", { "font-size": 17, fill: C.sub });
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