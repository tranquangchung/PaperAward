/* Ego4D: 3,000 Hours of First Person — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/ego4d-cvpr2022.js"></script>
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
  const r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  r.setAttribute("x", x); r.setAttribute("y", y);
  r.setAttribute("width", w); r.setAttribute("height", h);
  r.setAttribute("rx", 8);
  r.setAttribute("fill", fill); r.setAttribute("stroke", stroke);
  r.setAttribute("stroke-width", "1.5");
  g.appendChild(r); return r;
}
function ramp(t, t0, dur) { return Math.max(0, Math.min(1, (t - t0) / dur)); }
function chip(g, x, y, w, label, color) {
  const r = box(g, x, y, w, 26, "#141b23", color);
  const tx = document.createElementNS("http://www.w3.org/2000/svg", "text");
  tx.setAttribute("x", x + w / 2); tx.setAttribute("y", y + 17);
  tx.setAttribute("text-anchor", "middle"); tx.setAttribute("fill", color);
  tx.setAttribute("font-size", "12"); tx.textContent = label;
  g.appendChild(tx); return r;
}
function arrow(g, x0, y0, x1, y1, color) {
  const l = document.createElementNS("http://www.w3.org/2000/svg", "line");
  l.setAttribute("x1", x0); l.setAttribute("y1", y0);
  l.setAttribute("x2", x1); l.setAttribute("y2", y1);
  l.setAttribute("stroke", color); l.setAttribute("stroke-width", "1.5");
  l.setAttribute("marker-end", "url(#arrowhead)");
  g.appendChild(l); return l;
}
function flatify(els) {
  const out = [];
  for (const e of els) { if (Array.isArray(e[0])) out.push(...flatify(e[0])); else out.push(e); }
  return out;
}

step("Step 1: collect at distributed scale", "14 teams, 9 countries - a wearable camera on, for hours", function (g) {
  const els = [];
  els.push([chip(g, 120, 110, 180, "931 camera wearers", C.teal), 0.05]);
  els.push([chip(g, 360, 110, 180, "74 locations", C.teal), 0.1]);
  els.push([chip(g, 600, 110, 180, "9 countries, 5 continents", C.teal), 0.15]);
  els.push([arrow(g, 210, 136, 380, 190, C.line), 0.2]);
  els.push([arrow(g, 450, 136, 450, 190, C.line), 0.24]);
  els.push([arrow(g, 690, 136, 520, 190, C.line), 0.28]);
  els.push([box(g, 250, 195, 400, 120, "#141b23", C.blue), 0.32]);
  els.push([TX(g, 450, 222, "3,670 hours of daily-life video", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.4]);
  els.push([TX(g, 450, 246, "7 head-mounted cameras", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.46]);
  els.push([TX(g, 450, 266, "GoPro, Vuzix, Pupil, ZShades, ORDRO,", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.52]);
  els.push([TX(g, 450, 284, "iVue Rincon, Weeview - unscripted, 1-10 h each", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.58]);
  els.push([box(g, 250, 350, 400, 66, "#141b23", C.line), 0.66]);
  els.push([TX(g, 450, 374, "consented participants, de-identification,", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.74]);
  els.push([TX(g, 450, 394, "blur where relevant - privacy by design", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.8]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 2: narrations mine the archive", "wearers caption their own lives; text becomes the index", function (g) {
  const els = [];
  els.push([box(g, 80, 140, 190, 130, "#141b23", C.line), 0.05]);
  els.push([TX(g, 175, 180, "3,670 h of", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.12]);
  els.push([TX(g, 175, 202, "unlabeled video", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.16]);
  els.push([TX(g, 175, 236, "no annotators hired", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.2]);
  els.push([arrow(g, 270, 205, 340, 205, C.teal), 0.26]);
  els.push([box(g, 345, 130, 240, 150, "#141b23", C.teal), 0.3]);
  els.push([TX(g, 465, 158, "wearer narrations", {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.36]);
  els.push([TX(g, 465, 182, "dense, timestamped text", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.42]);
  els.push([TX(g, 465, 206, "1,772 verbs", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.48]);
  els.push([TX(g, 465, 226, "4,336 nouns", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.52]);
  els.push([TX(g, 465, 256, "largest language-video pair", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.56]);
  els.push([arrow(g, 585, 205, 650, 150, C.line), 0.62]);
  els.push([arrow(g, 585, 205, 650, 205, C.line), 0.66]);
  els.push([arrow(g, 585, 205, 650, 260, C.line), 0.7]);
  els.push([chip(g, 655, 124, 200, "build action taxonomies", C.blue), 0.74]);
  els.push([chip(g, 655, 179, 200, "sort clips to tasks", C.blue), 0.78]);
  els.push([chip(g, 655, 234, 200, "seed annotation windows", C.blue), 0.82]);
  els.push([TX(g, 450, 350, "text mining replaces the annotation company", {"text-anchor": "middle", fill: C.orange, "font-size": 14}), 0.88]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});
step("Step 3: five benchmarks, past to future", "the suite mirrors how an embodied agent experiences time", function (g) {
  const els = [];
  els.push([box(g, 70, 110, 230, 240, "#141b23", C.red), 0.05]);
  els.push([TX(g, 185, 136, "PAST", {"text-anchor": "middle", fill: C.red, "font-size": 14}), 0.1]);
  els.push([TX(g, 185, 162, "Episodic Memory", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.16]);
  els.push([chip(g, 90, 185, 190, "visual query: where is it?", C.sub), 0.22]);
  els.push([chip(g, 90, 222, 190, "language query: when?", C.sub), 0.26]);
  els.push([chip(g, 90, 259, 190, "moment query: which span?", C.sub), 0.3]);
  els.push([box(g, 335, 110, 250, 240, "#141b23", C.blue), 0.36]);
  els.push([TX(g, 460, 136, "PRESENT", {"text-anchor": "middle", fill: C.blue, "font-size": 14}), 0.4]);
  els.push([chip(g, 355, 165, 210, "hands and objects (PNR)", C.sub), 0.46]);
  els.push([chip(g, 355, 202, 210, "audio-visual diarization", C.sub), 0.5]);
  els.push([chip(g, 355, 239, 210, "social: looking, talking at me", C.sub), 0.54]);
  els.push([box(g, 620, 110, 230, 240, "#141b23", C.teal), 0.6]);
  els.push([TX(g, 735, 136, "FUTURE", {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.64]);
  els.push([chip(g, 640, 165, 190, "locomotion prediction", C.sub), 0.7]);
  els.push([chip(g, 640, 202, 190, "future hand movement", C.sub), 0.74]);
  els.push([chip(g, 640, 239, 190, "objects I will touch", C.sub), 0.78]);
  els.push([chip(g, 640, 276, 190, "long-term actions", C.sub), 0.82]);
  els.push([TX(g, 460, 380, "state changes tie 'present' together: pre-condition, point-of-no-return, post-condition", {"text-anchor": "middle", fill: C.orange, "font-size": 12}), 0.88]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 4: baseline example - answer a language query", "SlowFast video features plus BERT text into a span localizer", function (g) {
  const els = [];
  els.push([box(g, 70, 130, 170, 60, "#141b23", C.line), 0.05]);
  els.push([TX(g, 155, 155, "clip: up to 8 min", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.1]);
  els.push([TX(g, 155, 175, "video features", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.14]);
  els.push([box(g, 70, 240, 170, 60, "#141b23", C.line), 0.18]);
  els.push([TX(g, 155, 265, "query sentence", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.22]);
  els.push([TX(g, 155, 285, "e.g. 'taking out trash'", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.26]);
  els.push([arrow(g, 240, 160, 330, 200, C.line), 0.32]);
  els.push([arrow(g, 240, 270, 330, 230, C.line), 0.36]);
  els.push([box(g, 335, 165, 200, 100, "#141b23", C.blue), 0.4]);
  els.push([TX(g, 435, 195, "2D-TAN / VSLNet", {"text-anchor": "middle", fill: C.blue, "font-size": 14}), 0.46]);
  els.push([TX(g, 435, 219, "shared Transformer", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.5]);
  els.push([TX(g, 435, 239, "SlowFast + BERT inputs", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.54]);
  els.push([arrow(g, 535, 215, 610, 215, C.teal), 0.6]);
  els.push([box(g, 615, 180, 220, 70, "#141b23", C.teal), 0.64]);
  els.push([TX(g, 725, 208, "localized span", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.7]);
  els.push([TX(g, 725, 230, "r@1 = 5.80% on test", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.74]);
  els.push([TX(g, 450, 330, "ablations: -visual drops r@1 to 2.29, -text to 3.46", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.82]);
  els.push([TX(g, 450, 356, "both streams are needed - and both are barely enough", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.88]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Step 5: every benchmark far from solved", "2021 baselines on the test splits", function (g) {
  const els = [];
  const rows = [["2D-TAN r@1", 5.80, C.teal], ["VSLNet r@1", 5.47, C.blue], ["VSGN mAP", 5.68, C.blue], ["2D-TAN -visual", 2.29, C.sub], ["2D-TAN -text", 3.46, C.sub]];
  rows.forEach((r, i) => {
    const y = 110 + i * 42;
    const w = Math.max(4, Math.round(r[1] * 34));
    els.push([TX(g, 195, y + 16, r[0], {"text-anchor": "end", fill: r[2], "font-size": 13}), 0.05 + i * 0.07]);
    els.push([box(g, 210, y, w, 24, r[2], r[2]), 0.08 + i * 0.07]);
    els.push([TX(g, 220 + w, y + 16, r[1].toFixed(2) + "%", {fill: C.ink, "font-size": 13}), 0.12 + i * 0.07]);
  });
  els.push([box(g, 560, 110, 300, 190, "#141b23", C.line), 0.5]);
  els.push([TX(g, 710, 138, "and the hard tasks", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.56]);
  els.push([TX(g, 710, 166, "best diarization DER: 73.14%", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.62]);
  els.push([TX(g, 710, 190, "locomotion: 4.84 m mean error", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.66]);
  els.push([TX(g, 710, 214, "correct trajectory: 0.58 at 5 m", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.7]);
  els.push([TX(g, 710, 246, "VQ success: 0.12 (find the object,", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.74]);
  els.push([TX(g, 710, 264, "most recently seen)", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.78]);
  els.push([box(g, 90, 350, 770, 70, "#141b23", C.teal), 0.84]);
  els.push([TX(g, 475, 380, "third-person SOTA collapses in first person - that gap is the agenda", {"text-anchor": "middle", fill: C.teal, "font-size": 15}), 0.9]);
  els.push([TX(g, 475, 404, "an order of magnitude more data made the problem visible", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.94]);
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
    TX(svg, 40, 54, "Ego4D: 3,000 Hours of First Person", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wearable video at scale, mined into five benchmarks - CVPR 2022", { "font-size": 17, fill: C.sub });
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