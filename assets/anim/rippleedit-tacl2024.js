/* RippleEdits: The Facts Edits Forget — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/rippleedit-tacl2024.js"></script>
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

step("Step 1: one edit, a whole ripple", "Edit Prince's siblings — what else must change?", function (g) {
  const els = [];
  els.push([chip(g, 90, 120, 230, 64, "edit: Prince gains", C.blue, 14), 0.04]);
  els.push([TX(g, 205, 170, "sibling Nicholas Carminowe", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.08]);
  els.push([arrow(g, 330, 152, 420, 152, C.orange), 0.14]);
  els.push([box(g, 430, 100, 250, 110, "#141b23", C.orange), 0.18]);
  els.push([TX(g, 555, 130, "the ripple effect R(delta)", {"text-anchor": "middle", fill: C.orange, "font-size": 14}), 0.22]);
  els.push([TX(g, 555, 156, "every fact implied by the", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.26]);
  els.push([TX(g, 555, 176, "post-edit world must follow", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.3]);
  els.push([TX(g, 555, 198, "severity = how many facts move", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.34]);
  const facts = [["Nicholas's siblings incl. Prince", C.teal], ["2-hop facts through new sibling", C.teal], ["aliases: Prince Roger Nelson", C.teal], ["Tyka Nelson: must be kept", C.teal], ["Prince's Mother: must NOT move", C.teal]];
  facts.forEach((f, i) => {
    els.push([TX(g, 120, 268 + i * 30, f[0], {fill: f[1], "font-size": 13}), 0.4 + i * 0.06]);
  });
  els.push([box(g, 560, 250, 320, 170, "#141b23", C.line), 0.4]);
  els.push([TX(g, 720, 278, "the model's hidden graph", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.44]);
  els.push([chip(g, 590, 296, 120, 40, "Prince", C.blue, 13), 0.48]);
  els.push([chip(g, 730, 296, 120, 40, "Tyka", C.blue, 13), 0.52]);
  els.push([chip(g, 660, 360, 130, 40, "Nicholas (new)", C.orange, 12), 0.56]);
  els.push([arrow(g, 655, 316, 728, 316, C.sub), 0.6]);
  els.push([arrow(g, 668, 336, 706, 358, C.orange), 0.64]);
  els.push([TX(g, 450, 452, "editing one fact is a consistency problem, not a classification fix", {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.72]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 2: six criteria grade the ripple", "Each isolates one consistency obligation", function (g) {
  const els = [];
  const crit = [["LG  Logic", "symmetry, transitivity hold", C.teal], ["CI  Composition I", "2-hop via new object", C.blue], ["CII  Composition II", "2-hop via other subjects", C.blue], ["SA  Aliasing", "aliases work too", C.teal], ["PV  Preservation", "Tyka must be kept", C.teal], ["RS  Specificity", "Mother must not move", C.orange]];
  crit.forEach((c, i) => {
    const col = i < 3 ? 0 : 1;
    const row = i % 3;
    const x = 90 + col * 420, y = 110 + row * 62;
    els.push([chip(g, x, y, 180, 44, c[0], c[2], 14), 0.05 + i * 0.05]);
    els.push([TX(g, x + 192, y + 28, c[1], {fill: C.sub, "font-size": 12}), 0.08 + i * 0.05]);
  });
  els.push([box(g, 90, 320, 780, 60, "#141b23", C.line), 0.4]);
  els.push([TX(g, 480, 344, "queries generated from Wikidata: 54 relations,", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.46]);
  els.push([TX(g, 480, 366, "hand-written dependency sets and logical rules — 3+ queries per criterion, no LLM needed", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.5]);
  els.push([TX(g, 450, 440, "averages hide the story: only per-criterion scores show which reasoning broke", {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.58]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});
step("Step 3: build 5K edits from Wikidata", "Three popularity regimes, type-consistent fake targets", function (g) {
  const els = [];
  const subs = [["RECENT", "2,000 edits", "facts new since Jul 2022", C.blue], ["RANDOM", "1,000 edits", "10 popularity buckets", C.blue], ["POPULAR", "1,000 edits", "top-1000 Wikipedia views", C.orange]];
  subs.forEach((s, i) => {
    const x = 90 + i * 270;
    els.push([box(g, x, 100, 240, 120, "#141b23", s[3]), 0.05 + i * 0.07]);
    els.push([TX(g, x + 120, 128, s[0], {"text-anchor": "middle", fill: s[3], "font-size": 15}), 0.09 + i * 0.07]);
    els.push([TX(g, x + 120, 152, s[1], {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.13 + i * 0.07]);
    els.push([TX(g, x + 120, 176, s[2], {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.17 + i * 0.07]);
    els.push([TX(g, x + 120, 198, "18-26 queries each", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.21 + i * 0.07]);
  });
  els.push([arrow(g, 450, 230, 450, 262, C.teal), 0.32]);
  els.push([box(g, 140, 272, 620, 96, "#141b23", C.teal), 0.36]);
  els.push([TX(g, 450, 300, "fake but type-consistent targets", {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.4]);
  els.push([TX(g, 450, 326, "France Capital: Paris becomes another City from 100K candidates", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.44]);
  els.push([TX(g, 450, 350, "audit: 100% sound, 98.5% grammatical", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.48]);
  els.push([TX(g, 450, 420, "POPULAR subjects carry 115.2 triplets on average — big ripples", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.56]);
  els.push([TX(g, 450, 450, "severity is the difficulty knob the benchmark controls", {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.62]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 4: edit five models, score the ripple", "ROME, MEMIT, MEND vs the zero-parameter baseline", function (g) {
  const els = [];
  els.push([chip(g, 90, 100, 170, 44, "GPT-2 XL 1.5B", C.blue, 12), 0.04]);
  els.push([chip(g, 280, 100, 140, 44, "GPT-J 6B", C.blue, 12), 0.07]);
  els.push([chip(g, 440, 100, 170, 44, "GPT-NeoX 20B", C.blue, 12), 0.1]);
  els.push([chip(g, 630, 100, 150, 44, "LLAMA 7B", C.blue, 12), 0.13]);
  els.push([chip(g, 800, 100, 90, 44, "GPT-3", C.orange, 12), 0.16]);
  els.push([TX(g, 90, 176, "learned editors: MEND (hypernetwork) — ROME (rank-one MLP edits) — MEMIT (batches)", {fill: C.ink, "font-size": 13}), 0.2]);
  els.push([TX(g, 90, 204, "filtered: only edits correct before AND after — so no free passes", {fill: C.sub, "font-size": 13}), 0.24]);
  els.push([box(g, 90, 240, 780, 74, "#141b23", C.red), 0.3]);
  els.push([TX(g, 480, 268, "parametric editors average just 38-66", {"text-anchor": "middle", fill: C.red, "font-size": 16}), 0.34]);
  els.push([TX(g, 480, 294, "Subject Aliasing stays above 86.8 everywhere — surface patches, no propagation", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.38]);
  els.push([box(g, 90, 336, 780, 74, "#141b23", C.teal), 0.44]);
  els.push([TX(g, 480, 364, "ICE: prepend \"Imagine that\" — no weights change", {"text-anchor": "middle", fill: C.teal, "font-size": 16}), 0.48]);
  els.push([TX(g, 480, 390, "Bill Clinton as Obama's father, then answer Virginia Clinton Kelley", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.52]);
  els.push([TX(g, 450, 452, "68% of all failures introduce wrong changes, not refusals", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.6]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 5: prompting beats parameters", "Average accuracy per criterion — ICE vs ROME", function (g) {
  const els = [];
  const bars = [["LLAMA RECENT", 82.8, "ICE", C.teal], ["LLAMA RECENT", 60.8, "ROME", C.red], ["LLAMA RANDOM", 82.5, "ICE", C.teal], ["LLAMA RANDOM", 48.7, "ROME", C.red], ["GPT-3 RANDOM", 90.3, "ICE", C.teal], ["GPT-2 POPULAR LG", 5.7, "ROME", C.red]];
  bars.forEach((b, i) => {
    const y = 110 + i * 52;
    els.push([TX(g, 90, y + 16, b[0] + " " + b[2], {fill: C.ink, "font-size": 13}), 0.05 + i * 0.06]);
    const w = Math.max(4, Math.round(b[1] * 4.6));
    els.push([box(g, 320, y, w, 22, b[3] === C.teal ? "#123a33" : "#3a1520", b[3]), 0.08 + i * 0.06]);
    els.push([TX(g, 320 + w + 12, y + 16, String(b[1]), {fill: b[3], "font-size": 13}), 0.11 + i * 0.06]);
  });
  els.push([TX(g, 640, 440, "+22 LLAMA RECENT — +29 across subsets", {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.5]);
  els.push([TX(g, 450, 470, "the cheapest baseline propagates what learned editors forget", {"text-anchor": "middle", fill: C.teal, "font-size": 15}), 0.58]);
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
    TX(svg, 40, 54, "RippleEdits: The Facts Edits Forget", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "5K edits, six criteria — does the model update what follows? — TACL 2024", { "font-size": 17, fill: C.sub });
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