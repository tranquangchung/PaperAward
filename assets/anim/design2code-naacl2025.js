/* Design2Code: Screenshot In, Code Out — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/design2code-naacl2025.js"></script>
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

step("One screenshot in, one webpage out", "the task: reproduce a real page as HTML/CSS", function (g) {
  const els = [];
  box(g, 90, 150, 300, 240, "#141b23", C.blue);
  S("rect", {x: 110, y: 172, width: 260, height: 34, rx: 4, fill: "#22303e"}, g);
  S("rect", {x: 110, y: 218, width: 120, height: 60, rx: 4, fill: "#22303e"}, g);
  S("rect", {x: 244, y: 218, width: 126, height: 60, rx: 4, fill: "#22303e"}, g);
  S("rect", {x: 110, y: 292, width: 260, height: 16, rx: 3, fill: "#1d2732"}, g);
  S("rect", {x: 110, y: 318, width: 200, height: 16, rx: 3, fill: "#1d2732"}, g);
  S("rect", {x: 110, y: 344, width: 230, height: 16, rx: 3, fill: "#1d2732"}, g);
  els.push([TX(g, 240, 130, "screenshot of a real webpage", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.05]);
  els.push([arrow(g, 420, 270, 520, 270, C.teal), 0.15]);
  els.push([TX(g, 470, 250, "VLM", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.2]);
  box(g, 550, 150, 300, 240, "#141b23", C.teal);
  TX(g, 574, 190, "<nav>", {fill: C.teal, "font-family": "monospace", "font-size": 15});
  TX(g, 574, 220, "  <header>...</header>", {fill: C.sub, "font-family": "monospace", "font-size": 15});
  TX(g, 574, 250, "  <main>...</main>", {fill: C.sub, "font-family": "monospace", "font-size": 15});
  TX(g, 574, 280, "  <footer>...</footer>", {fill: C.sub, "font-family": "monospace", "font-size": 15});
  TX(g, 574, 310, "</nav>", {fill: C.teal, "font-family": "monospace", "font-size": 15});
  els.push([TX(g, 700, 130, "full HTML + CSS out", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.3]);
  els.push([chip(g, 330, 440, 300, 34, "avg reference: 31,216 tokens", C.orange, 14), 0.45]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Curate: 127.9k pages become 484", "filter, dedupe, strip dependencies, hand-check", function (g) {
  const els = [];
  const stages = [["127.9k", "scraped from C4 links", C.blue], ["14k", "auto-filter + dedupe", C.orange], ["484", "hand-curated, self-contained", C.teal]];
  stages.forEach((st, i) => {
    const x = 110 + i * 280;
    els.push([box(g, x, 180, 220, 120, "#141b23", st[2]), 0.05 + i * 0.12]);
    els.push([TX(g, x + 110, 232, st[0], {"text-anchor": "middle", fill: st[2], "font-size": 30, "font-weight": "bold"}), 0.08 + i * 0.12]);
    els.push([TX(g, x + 110, 268, st[1], {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.1 + i * 0.12]);
    if (i < 2) els.push([arrow(g, x + 224, 240, x + 276, 240, C.sub), 0.12 + i * 0.12]);
  });
  els.push([chip(g, 150, 350, 200, 32, "158 HTML tags avg", C.blue, 13), 0.5]);
  els.push([chip(g, 380, 350, 200, 32, "DOM depth 13 avg", C.blue, 13), 0.56]);
  els.push([chip(g, 610, 350, 200, 32, "84 HTML5 tag types", C.blue, 13), 0.62]);
  els.push([TX(g, 480, 440, "harder than synthetic WebSight on every axis", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.7]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Judge the render, not the code", "same code can look different; the pixels decide", function (g) {
  const els = [];
  els.push([TX(g, 240, 140, "CLIP (text masked out)", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.05]);
  box(g, 110, 160, 260, 90, "#141b23", C.teal);
  TX(g, 130, 210, "90.4 GPT-4o", {fill: C.teal, "font-size": 16, "font-weight": "bold"});
  els.push([TX(g, 720, 140, "Block suite (matched blocks)", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.15]);
  const rows = [["Block-Match 93.0", C.teal], ["Position 85.5", C.blue], ["Color 84.1", C.orange], ["Text 98.2", C.dim]];
  rows.forEach((r, i) => {
    els.push([chip(g, 570, 160 + i * 34, 300, 28, r[0], r[1], 13), 0.2 + i * 0.1]);
  });
  els.push([box(g, 110, 290, 760, 130, "#141b23", C.line), 0.6]);
  els.push([TX(g, 130, 320, "Block-Match = matched area / (matched + unmatched area, both sides)", {fill: C.ink, "font-size": 15}), 0.65]);
  els.push([TX(g, 130, 352, "miss a big section  ->  score drops a lot", {fill: C.red, "font-size": 14}), 0.72]);
  els.push([TX(g, 130, 380, "invent content      ->  score drops a lot", {fill: C.red, "font-size": 14}), 0.78]);
  els.push([TX(g, 130, 408, "(GPT-4o, direct prompting)", {fill: C.dim, "font-size": 12}), 0.84]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Three ways to prompt", "each mode shifts burden between OCR, layout, self-fix", function (g) {
  const els = [];
  const cols = [["Direct", "screenshot only", C.blue, "GPT-4V recall 85.8"], ["Text-Augmented", "+ extracted text", C.teal, "DeepSeek-VL 39.7 -> 66.1"], ["Self-Revision", "+ own render + code", C.orange, "GPT-4V recall -> 1.00 case"]];
  cols.forEach((c, i) => {
    const x = 100 + i * 270;
    els.push([box(g, x, 150, 230, 200, "#141b23", c[2]), 0.05 + i * 0.12]);
    els.push([TX(g, x + 115, 184, c[0], {"text-anchor": "middle", fill: c[2], "font-size": 17, "font-weight": "bold"}), 0.08 + i * 0.12]);
    els.push([TX(g, x + 115, 214, c[1], {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.12 + i * 0.12]);
    els.push([chip(g, x + 20, 250, 190, 64, c[3], c[2], 12), 0.2 + i * 0.12]);
  });
  els.push([TX(g, 480, 400, "weak models: text augmentation is the rescue", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.62]);
  els.push([TX(g, 480, 432, "strong models: self-revision adds the polish", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.7]);
  els.push([TX(g, 480, 464, "weak + self-revision: DeepSeek-VL collapses to 30.1", {"text-anchor": "middle", fill: C.red, "font-size": 14}), 0.78]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Humans agree — and say what they see", "5 annotators per pair, 100 examples, regression check", function (g) {
  const els = [];
  els.push([TX(g, 250, 140, "GPT-4o vs Gemini baseline", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.05]);
  els.push([chip(g, 120, 160, 260, 40, "Win 92%", C.teal, 17), 0.12]);
  els.push([chip(g, 120, 212, 260, 40, "Tie 4%  |  Lose 4%", C.dim, 14), 0.18]);
  els.push([chip(g, 120, 264, 260, 40, "GPT-4V self-rev: Win 76%", C.blue, 14), 0.24]);
  els.push([TX(g, 700, 140, "What predicts a human win? (Table 2)", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.34]);
  const coefs = [["Position  +0.76", C.teal], ["Block-Match  +0.74", C.teal], ["CLIP  +0.49", C.blue], ["Color  +0.35", C.blue], ["Text  -0.35 (negative!)", C.red]];
  coefs.forEach((c, i) => {
    els.push([chip(g, 540, 160 + i * 34, 320, 28, c[0], c[1], 13), 0.4 + i * 0.08]);
  });
  els.push([TX(g, 480, 396, "logistic regression on metric differences: 79.9% test accuracy", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.82]);
  els.push([TX(g, 480, 428, "humans judge layout, position, color — not wording", {"text-anchor": "middle", fill: C.orange, "font-size": 15}), 0.88]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("The frontier: Design2Code-HARD", "80 brutal pages — 26% over 500 HTML tags", function (g) {
  const els = [];
  const rows = [["GPT-4o direct", 56.6, C.blue], ["GPT-4o + self-revision", 72.1, C.teal], ["Claude 3.5 Sonnet + TA", 75.1, C.teal], ["Gemini 1.5 Pro direct", 72.3, C.blue]];
  rows.forEach((r, i) => {
    const y = 160 + i * 56;
    els.push([TX(g, 110, y + 20, r[0], {fill: C.ink, "font-size": 14}), 0.05 + i * 0.1]);
    els.push([box(g, 360, y, 300, 30, "#1a222c", C.line), 0.07 + i * 0.1]);
    els.push([box(g, 360, y, 300 * r[1] / 100, 30, r[2], r[2]), 0.1 + i * 0.1]);
    els.push([TX(g, 672, y + 20, r[1].toFixed(1) + "%", {fill: r[2], "font-size": 14, "font-weight": "bold"}), 0.12 + i * 0.1]);
  });
  els.push([TX(g, 110, 140, "Block-Match on HARD (full benchmark was 93.0 for GPT-4o)", {fill: C.sub, "font-size": 14}), 0.02]);
  els.push([TX(g, 480, 420, "scale + non-English content (19%) break today's best models", {"text-anchor": "middle", fill: C.orange, "font-size": 15}), 0.55]);
  els.push([TX(g, 480, 452, "484 real webpages still the standard screenshot-to-code benchmark", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.65]);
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
    TX(svg, 40, 54, "Design2Code: Screenshot In, Code Out", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "484 real webpages judge screenshot-to-code models — NAACL 2025", { "font-size": 17, fill: C.sub });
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