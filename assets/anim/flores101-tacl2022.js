/* FLORES-101: 101 Languages, One Score — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/flores101-tacl2022.js"></script>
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

step("Step 1: harvest the sentences", "one English source text for every language", function (g) {
  const els = [];
  const src = [["Wikinews", "993 sentences"], ["Wikijunior", "1006 sentences"], ["WikiVoyage", "1002 sentences"]];
  src.forEach((s, i) => {
    els.push([box(g, 80, 130 + i * 64, 210, 52, "#1a222c", C.blue), 0.04 + i * 0.06]);
    els.push([TX(g, 185, 152 + i * 64, s[0], {"text-anchor": "middle", fill: C.blue, "font-size": 14}), 0.06 + i * 0.06]);
    els.push([TX(g, 185, 172 + i * 64, s[1], {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.08 + i * 0.06]);
  });
  els.push([arrow(g, 300, 210, 370, 210, C.teal), 0.22]);
  els.push([box(g, 380, 150, 250, 120, "#141b23", C.teal), 0.26]);
  els.push([TX(g, 505, 182, "3001 sentences", {"text-anchor": "middle", fill: C.teal, "font-size": 17, "font-weight": "bold"}), 0.3]);
  els.push([TX(g, 505, 210, "842 articles, 21 words avg", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.34]);
  els.push([TX(g, 505, 234, "10 annotators pick one paragraph", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.38]);
  els.push([TX(g, 505, 258, "begin / middle / end balanced", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.42]);
  els.push([arrow(g, 640, 210, 700, 210, C.teal), 0.46]);
  els.push([box(g, 710, 160, 160, 100, "#141b23", C.orange), 0.5]);
  els.push([TX(g, 790, 190, "splits", {"text-anchor": "middle", fill: C.orange, "font-size": 14}), 0.54]);
  els.push([TX(g, 790, 214, "dev 997", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.58]);
  els.push([TX(g, 790, 234, "devtest 1012", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.6]);
  els.push([TX(g, 790, 254, "test 992 (server)", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.62]);
  els.push([TX(g, 450, 360, "10 sub-topics, 40% of articles hyperlinked, 66% carry images", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.7]);
  els.push([TX(g, 450, 400, "one shared text means 101 aligned translations, not 5050 pairs", {"text-anchor": "middle", fill: C.teal, "font-size": 15}), 0.78]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});
step("Step 2: pilot the vendors", "best two LSPs per language, A-C-A loop", function (g) {
  const els = [];
  els.push([TX(g, 90, 130, "pilot: 100 sentences, 8 language pairs", {fill: C.sub, "font-size": 14}), 0.04]);
  els.push([chip(g, 90, 160, 180, 46, "LSP #1", C.blue, 14), 0.08]);
  els.push([chip(g, 90, 220, 180, 46, "LSP #2", C.blue, 14), 0.12]);
  els.push([chip(g, 90, 280, 180, 46, "LSP #3", C.sub, 14), 0.16]);
  els.push([arrow(g, 280, 210, 340, 210, C.teal), 0.24]);
  els.push([box(g, 350, 160, 200, 166, "#141b23", C.orange), 0.28]);
  els.push([TX(g, 450, 190, "independent LSP", {"text-anchor": "middle", fill: C.orange, "font-size": 14}), 0.32]);
  els.push([TX(g, 450, 214, "judges quality", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.36]);
  els.push([TX(g, 450, 238, "keeps best two", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.4]);
  els.push([TX(g, 450, 262, "never one, never more", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.44]);
  els.push([arrow(g, 560, 210, 620, 210, C.teal), 0.48]);
  els.push([box(g, 630, 160, 240, 166, "#141b23", C.teal), 0.52]);
  els.push([TX(g, 750, 190, "A-C-A workflow", {"text-anchor": "middle", fill: C.teal, "font-size": 15}), 0.56]);
  els.push([TX(g, 750, 216, "same LSP translates", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.6]);
  els.push([TX(g, 750, 240, "and re-translates its half", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.64]);
  els.push([TX(g, 750, 264, "beats A-C-B by ~nothing", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.68]);
  els.push([TX(g, 450, 380, "two vendors per language: no single vendor controls a language", {"text-anchor": "middle", fill: C.teal, "font-size": 15}), 0.76]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 3: quality gates", "copy detection, 9 errors, a 90% bar", function (g) {
  const els = [];
  els.push([box(g, 80, 130, 400, 150, "#141b23", C.red), 0.04]);
  els.push([TX(g, 280, 158, "engine-copy heuristic", {"text-anchor": "middle", fill: C.red, "font-size": 15}), 0.08]);
  els.push([TX(g, 280, 188, "flag if gap vs engines more than 20", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.12]);
  els.push([TX(g, 280, 212, "and similarity clears 50", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.16]);
  els.push([TX(g, 280, 240, "over 10% flagged: re-translate all", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.2]);
  els.push([TX(g, 280, 264, "vendors copied engines - caught", {"text-anchor": "middle", fill: C.red, "font-size": 12}), 0.24]);
  els.push([box(g, 520, 130, 350, 150, "#141b23", C.orange), 0.3]);
  els.push([TX(g, 695, 158, "human QA: Translation Quality Score", {"text-anchor": "middle", fill: C.orange, "font-size": 14}), 0.34]);
  els.push([TX(g, 695, 186, "9 error types x minor / major / critical", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.38]);
  els.push([TX(g, 695, 210, "grammar, spelling, omission, register...", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.42]);
  els.push([TX(g, 695, 240, "must clear 90% to be included", {"text-anchor": "middle", fill: C.teal, "font-size": 14, "font-weight": "bold"}), 0.46]);
  els.push([TX(g, 280, 320, "45 languages needed re-translation (max 3 rounds)", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.56]);
  els.push([TX(g, 280, 348, "26 days translate + 35 re-translate = 61 avg per language", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.62]);
  els.push([TX(g, 450, 420, "10,100 directions, every one human-verified above 90%", {"text-anchor": "middle", fill: C.teal, "font-size": 15}), 0.7]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 4: one tokenizer scores everything", "spBLEU: 256k pieces, validated against humans", function (g) {
  const els = [];
  els.push([chip(g, 80, 140, 190, 48, "any language text", C.blue, 13), 0.04]);
  els.push([arrow(g, 280, 164, 330, 164, C.teal), 0.1]);
  els.push([box(g, 340, 130, 220, 68, "#141b23", C.teal), 0.14]);
  els.push([TX(g, 450, 156, "one SentencePiece", {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.18]);
  els.push([TX(g, 450, 180, "256k pieces, all 101 langs", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.22]);
  els.push([arrow(g, 570, 164, 620, 164, C.teal), 0.26]);
  els.push([chip(g, 630, 140, 170, 48, "spBLEU score", C.teal, 14), 0.3]);
  els.push([TX(g, 90, 250, "validation vs standard BLEU (Spearman)", {fill: C.sub, "font-size": 13}), 0.4]);
  const rows = [["French / Italian / Spanish / Hindi", 0.99], ["Chinese", 0.99], ["Tamil", 0.41]];
  rows.forEach((r, i) => {
    const y = 272 + i * 40;
    els.push([TX(g, 90, y + 15, r[0], {fill: C.ink, "font-size": 13}), 0.44 + i * 0.05]);
    els.push([box(g, 420, y, 260, 15, "#1a222c", C.line), 0.46 + i * 0.05]);
    els.push([box(g, 420, y, 260 * r[1], 15, C.teal, C.teal), 0.48 + i * 0.05]);
    els.push([TX(g, 692, y + 13, r[1].toFixed(2), {fill: C.teal, "font-size": 13}), 0.5 + i * 0.05]);
  });
  els.push([TX(g, 450, 420, "vs WMT2020 human ranks (Kendall tau): Pashto 1.0, Chinese 0.90, Russian 0.71", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.66]);
  els.push([TX(g, 450, 452, "spBLEU picks the same best model as humans, in every language tested", {"text-anchor": "middle", fill: C.teal, "font-size": 15}), 0.74]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 5: the resource divide", "avg spBLEU on devtest by language-resource level", function (g) {
  const els = [];
  els.push([TX(g, 90, 126, "Table 7: source resource level to target resource level", {fill: C.sub, "font-size": 13}), 0.02]);
  const rows = [["very-low to very-low", 1.60, C.red], ["low to low", 5.89, C.orange], ["medium to medium", 12.93, C.blue], ["high to high", 27.32, C.teal]];
  rows.forEach((r, i) => {
    const y = 150 + i * 46;
    els.push([TX(g, 90, y + 16, r[0], {fill: C.ink, "font-size": 13}), 0.05 + i * 0.06]);
    els.push([box(g, 300, y, 340, 16, "#1a222c", C.line), 0.07 + i * 0.06]);
    els.push([box(g, 300, y, 340 * r[1] / 28, 16, r[2], r[2]), 0.09 + i * 0.06]);
    els.push([TX(g, 652, y + 14, r[1].toFixed(2), {fill: r[2], "font-size": 13}), 0.11 + i * 0.06]);
  });
  els.push([TX(g, 240, 356, "M2M-124 615M: 615M beats 175M beats OPUS-100 everywhere", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.4]);
  els.push([TX(g, 240, 384, "into English 20.24 spBLEU vs out of English 16.33", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.46]);
  els.push([TX(g, 240, 412, "but Masakhane's small models beat 615M on Zulu: 11.85 vs 3.89", {"text-anchor": "middle", fill: C.blue, "font-size": 13}), 0.52]);
  els.push([TX(g, 450, 456, "a 17x spread between rich and poor language pairs: data is the divide", {"text-anchor": "middle", fill: C.red, "font-size": 16, "font-weight": "bold"}), 0.6]);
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
    TX(svg, 40, 54, "FLORES-101: 101 Languages, One Score", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "3001 Wikipedia sentences, human-verified translations — TACL 2022", { "font-size": 17, fill: C.sub });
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