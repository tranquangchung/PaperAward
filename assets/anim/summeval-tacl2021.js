/* SummEval: Grading the Graders — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/summeval-tacl2021.js"></script>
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

step("Step 1: assemble the pile", "23 papers, 44 outputs, one format", function (g) {
  const els = [];
  els.push([chip(g, 90, 130, 220, 60, "23 papers, 2017-2019", C.blue, 14), 0.04]);
  els.push([chip(g, 90, 210, 220, 60, "44 model outputs", C.blue, 14), 0.1]);
  els.push([arrow(g, 320, 200, 400, 200, C.teal), 0.18]);
  els.push([box(g, 410, 130, 240, 140, "#141b23", C.teal), 0.22]);
  els.push([TX(g, 530, 158, "CNN / DailyMail", {"text-anchor": "middle", fill: C.teal, "font-size": 15}), 0.26]);
  els.push([TX(g, 530, 186, "test split, no length cap", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.3]);
  els.push([TX(g, 530, 212, "extractive + abstractive", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.34]);
  els.push([TX(g, 530, 240, "aligned to source articles", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.38]);
  els.push([TX(g, 240, 330, "extractive: NEUSUM, LEAD-3, REFRESH ...", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.46]);
  els.push([TX(g, 240, 358, "abstractive: T5, BART, Pegasus, GPT-2 ...", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.52]);
  els.push([TX(g, 450, 420, "38 duplicate-reference examples dropped (0.3%)", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.6]);
  els.push([TX(g, 450, 450, "one shared pile: no paper can cherry-pick its baselines", {"text-anchor": "middle", fill: C.teal, "font-size": 15}), 0.68]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 2: collect human judgments", "5 crowd + 3 experts rate 4 dimensions", function (g) {
  const els = [];
  const dims = [["Coherence", "flows sentence to sentence", C.teal], ["Consistency", "facts entailed, no hallucinations", C.blue], ["Fluency", "sentences well-formed", C.blue], ["Relevance", "important content, no filler", C.blue]];
  dims.forEach((p, i) => {
    els.push([chip(g, 90, 130 + i * 56, 190, 44, p[0], p[2], 14), 0.05 + i * 0.06]);
    els.push([TX(g, 300, 158 + i * 56, p[1], {fill: C.sub, "font-size": 13}), 0.08 + i * 0.06]);
  });
  els.push([box(g, 620, 130, 250, 196, "#141b23", C.orange), 0.3]);
  els.push([TX(g, 745, 158, "protocol", {"text-anchor": "middle", fill: C.orange, "font-size": 15}), 0.34]);
  els.push([TX(g, 636, 188, "100 articles, 16 models", {fill: C.ink, "font-size": 13}), 0.38]);
  els.push([TX(g, 636, 212, "Likert 1 to 5 per dimension", {fill: C.ink, "font-size": 13}), 0.42]);
  els.push([TX(g, 636, 236, "12,800 summary-level ratings", {fill: C.ink, "font-size": 13}), 0.46]);
  els.push([TX(g, 636, 260, "experts: 2nd round on disputes", {fill: C.ink, "font-size": 13}), 0.5]);
  els.push([TX(g, 636, 284, "crowd: 10k HITs, 97% approval", {fill: C.ink, "font-size": 13}), 0.54]);
  els.push([TX(g, 300, 400, "judges see groups of 5 summaries, reference included as anchor", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.62]);
  els.push([TX(g, 300, 432, "before scoring anything, the judges themselves must pass an audit", {"text-anchor": "middle", fill: C.teal, "font-size": 15}), 0.7]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 3: audit the auditors", "alpha, spreads, and a near-zero correlation", function (g) {
  const els = [];
  const rows = [["crowd workers", 0.4920, C.red], ["experts, round 1", 0.4132, C.red], ["experts, round 2", 0.7127, C.teal]];
  rows.forEach((r, i) => {
    const y = 140 + i * 46;
    els.push([TX(g, 90, y + 16, r[0], {fill: C.ink, "font-size": 13}), 0.05 + i * 0.07]);
    els.push([box(g, 280, y, 300, 16, "#1a222c", C.line), 0.07 + i * 0.07]);
    els.push([box(g, 280, y, 300 * r[1], 16, r[2], r[2]), 0.09 + i * 0.07]);
    els.push([TX(g, 592, y + 14, r[1].toFixed(4), {fill: r[2], "font-size": 13}), 0.11 + i * 0.07]);
  });
  els.push([TX(g, 240, 300, "Krippendorff's alpha", {fill: C.sub, "font-size": 13}), 0.28]);
  els.push([TX(g, 380, 350, "good summary: experts 5.0  vs  crowd 3.4 - 3.8", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.4]);
  els.push([TX(g, 380, 382, "'camera camera camera': fluency 1.7 experts, 2.8 crowd", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.48]);
  els.push([TX(g, 380, 430, "crowd vs expert average correlation: close to 0", {"text-anchor": "middle", fill: C.red, "font-size": 16, "font-weight": "bold"}), 0.56]);
  els.push([TX(g, 380, 460, "crowd spreads are flat across all 4 dimensions - they rate 'vibe', not axes", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.64]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 4: score the metrics", "Kendall's tau vs experts, best per dimension", function (g) {
  const els = [];
  els.push([TX(g, 90, 128, "best correlation per dimension (Table 2)", {fill: C.sub, "font-size": 13}), 0.02]);
  const rows = [["Consistency", "ROUGE-3", 0.7059, C.teal], ["Fluency", "METEOR", 0.6126, C.teal], ["Relevance", "CHRF", 0.5882, C.blue], ["Coherence", "CHRF", 0.3971, C.red]];
  rows.forEach((r, i) => {
    const y = 150 + i * 52;
    els.push([TX(g, 90, y + 15, r[0], {fill: C.ink, "font-size": 13}), 0.05 + i * 0.07]);
    els.push([box(g, 250, y, 330, 16, "#1a222c", C.line), 0.07 + i * 0.07]);
    els.push([box(g, 250, y, 330 * r[2] / 0.75, 16, r[3], r[3]), 0.09 + i * 0.07]);
    els.push([TX(g, 592, y + 14, r[1], {fill: C.ink, "font-size": 13}), 0.11 + i * 0.07]);
    els.push([TX(g, 700, y + 14, r[2].toFixed(4), {fill: r[3], "font-size": 13}), 0.12 + i * 0.07]);
  });
  els.push([TX(g, 450, 372, "ROUGE-L on coherence: 0.0735   ROUGE-w: 0.0000", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.42]);
  els.push([TX(g, 450, 404, "higher-order n-grams beat BertScore and MoverScore", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.5]);
  els.push([TX(g, 450, 448, "n-gram overlap sees words; nobody measures the thread between sentences", {"text-anchor": "middle", fill: C.teal, "font-size": 15}), 0.58]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 5: re-rank the models", "human coherence ratings, 1-5 scale", function (g) {
  const els = [];
  const rows = [["BART", 4.18, C.teal], ["LEAD-3 (extractive)", 4.16, C.blue], ["Pegasus (C4)", 4.16, C.teal], ["T5", 4.00, C.teal], ["GPT-2 zero-shot", 3.63, C.sub], ["CNN/DM reference", 3.26, C.red]];
  rows.forEach((r, i) => {
    const y = 140 + i * 44;
    els.push([TX(g, 90, y + 15, r[0], {fill: C.ink, "font-size": 13}), 0.04 + i * 0.06]);
    els.push([box(g, 310, y, 300, 15, "#1a222c", C.line), 0.06 + i * 0.06]);
    els.push([box(g, 310, y, 300 * r[1] / 4.5, 15, r[2], r[2]), 0.08 + i * 0.06]);
    els.push([TX(g, 622, y + 13, r[1].toFixed(2), {fill: r[2], "font-size": 13}), 0.1 + i * 0.06]);
  });
  els.push([TX(g, 450, 418, "pretrained models win; LEAD-3's first 3 sentences beat most neural models", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.5]);
  els.push([TX(g, 450, 452, "the gold references themselves score worst: clickbait reads as hallucination", {"text-anchor": "middle", fill: C.red, "font-size": 15, "font-weight": "bold"}), 0.58]);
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
    TX(svg, 40, 54, "SummEval: Grading the Graders", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "4 dimensions, 14 metrics, expert vs crowd — TACL 2021", { "font-size": 17, fill: C.sub });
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