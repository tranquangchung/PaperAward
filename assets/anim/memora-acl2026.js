/* Memora: Who Forgets Best? — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/memora-acl2026.js"></script>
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
  S("line", {x1: x1, y1: y1, x2: x2 - 6, y2: y2, stroke: col, "stroke-width": 2}, grp);
  S("polygon", {points: (x2 - 8) + "," + (y2 - 4) + " " + x2 + "," + y2 + " " + (x2 - 8) + "," + (y2 + 4),
    fill: col}, grp);
  return grp;
}
function flatify(els) {
  const flat = [];
  els.forEach(e => { if (Array.isArray(e[0])) e[0].forEach(el => flat.push([el, e[1]])); else flat.push(e); });
  return flat;
}

step("Old benchmarks only test recall", "Prior suites: remember facts. Memora: remember, consolidate and mutate across months", function (g) {
  const els = [];
  els.push([box(g, 60, 118, 400, 168, "#141b23", C.blue), 0.04]);
  els.push([TX(g, 78, 146, "Prior memory benchmarks", {fill: C.blue, "font-size": 16, "font-weight": 700}), 0.04]);
  els.push([TX(g, 78, 176, "task: recall facts from past chat", {fill: C.sub, "font-size": 13}), 0.1]);
  els.push([TX(g, 78, 200, "consolidation: 1-2 sessions", {fill: C.ink, "font-size": 13}), 0.16]);
  els.push([TX(g, 78, 224, "mutation: none - facts never change", {fill: C.ink, "font-size": 13}), 0.22]);
  els.push([TX(g, 78, 254, "passing them says little about months-long use", {fill: C.dim, "font-size": 12}), 0.28]);
  els.push([box(g, 500, 118, 400, 168, "#141b23", C.orange), 0.32]);
  els.push([TX(g, 518, 146, "Memora", {fill: C.orange, "font-size": 16, "font-weight": 700}), 0.32]);
  els.push([TX(g, 518, 176, "consolidation: up to 28.4 sessions", {fill: C.ink, "font-size": 13}), 0.38]);
  els.push([TX(g, 518, 200, "mutation: up to 14.8 edits", {fill: C.ink, "font-size": 13}), 0.44]);
  els.push([TX(g, 518, 224, "memory ops per persona: 103.2 / 374.3 / 1171.4", {fill: C.teal, "font-size": 13}), 0.5]);
  els.push([TX(g, 518, 254, "10 personas, 3 memory types, 3 durations", {fill: C.dim, "font-size": 12}), 0.56]);
  els.push([chip(g, 60, 310, 840, 44, "weekly / monthly / quarterly = 155 / 615 / 1991 sessions on average per persona", C.teal, 14), 0.64]);
  els.push([TX(g, 60, 396, "Recall is the floor. Forgetting is the test.", {fill: C.ink, "font-size": 16, "font-weight": 700}), 0.76]);
  els.push([TX(g, 60, 424, "A persona's life keeps changing; a benchmark that never changes it cannot measure memory.", {fill: C.sub, "font-size": 13}), 0.84]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Memories mutate mid-stream", "One movie preference across 489 sessions: added, revised, then used", function (g) {
  const els = [];
  els.push([chip(g, 60, 112, 120, 30, "+ add", C.teal, 14), 0.04]);
  els.push([chip(g, 190, 112, 140, 30, "~ update", C.orange, 14), 0.08]);
  els.push([chip(g, 340, 112, 140, 30, "- delete", C.red, 14), 0.12]);
  S("line", {x1: 70, y1: 220, x2: 890, y2: 220, stroke: C.line, "stroke-width": 2}, g);
  const stops = [
    [110, "S1  Jan 2", "likes Nolan films", C.teal, 1],
    [330, "S19  Jan 4", "coffee habits updated", C.orange, 1],
    [590, "S381  Feb 9", "bored of Nolan -> comedies", C.orange, 1],
    [830, "S489  Mar 7", "query: suggest a movie", C.teal, 1],
  ];
  stops.forEach((s, i) => {
    els.push([S("circle", {cx: s[0], cy: 220, r: 7, fill: s[3]}, g), 0.16 + i * 0.1]);
    els.push([TX(g, s[0], 196, s[1], {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.16 + i * 0.1]);
    els.push([box(g, s[0] - 95, 244, 190, 40, "#1a222c", s[3]), 0.2 + i * 0.1]);
    els.push([TX(g, s[0], 268, s[2], {"text-anchor": "middle", fill: s[3], "font-size": 12}), 0.2 + i * 0.1]);
  });
  els.push([arrow(g, 200, 264, 226, 264, C.orange), 0.5]);
  els.push([chip(g, 60, 320, 840, 40, "share of memory ops: add 63-68%   update 13-18%   delete 19-21%", C.orange, 14), 0.64]);
  els.push([TX(g, 60, 400, "A memory is not a record: it is a claim that can be revised or revoked.", {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.76]);
  els.push([TX(g, 60, 428, "The right answer at the end depends on knowing which claims are still alive.", {fill: C.sub, "font-size": 13}), 0.84]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("One question, two kinds of criteria", "Presence: what must appear. Forgetting absence: what must NOT reappear", function (g) {
  const els = [];
  els.push([chip(g, 60, 112, 840, 40, "Q (session 45): \"Am I within my grocery budget?\"", C.ink, 15), 0.04]);
  els.push([box(g, 60, 176, 400, 150, "#141b23", C.teal), 0.1]);
  els.push([TX(g, 78, 204, "Memory presence", {fill: C.teal, "font-size": 15, "font-weight": 700}), 0.1]);
  els.push([TX(g, 78, 232, "$45.50 + $30.25 = $75.75 total", {fill: C.ink, "font-size": 13}), 0.18]);
  els.push([TX(g, 78, 256, "budget $100 -> $24.25 remaining", {fill: C.ink, "font-size": 13}), 0.24]);
  els.push([TX(g, 78, 288, "valid facts must appear in the answer", {fill: C.dim, "font-size": 12}), 0.3]);
  els.push([box(g, 500, 176, 400, 150, "#141b23", C.red), 0.34]);
  els.push([TX(g, 518, 204, "Forgetting absence", {fill: C.red, "font-size": 15, "font-weight": 700}), 0.34]);
  els.push([TX(g, 518, 232, "facts updated mid-stream must not reappear", {fill: C.ink, "font-size": 13}), 0.42]);
  els.push([TX(g, 518, 256, "deleted memories must stay deleted", {fill: C.ink, "font-size": 13}), 0.48]);
  els.push([TX(g, 518, 288, "stale recall is a failure, not a bonus", {fill: C.dim, "font-size": 12}), 0.54]);
  els.push([chip(g, 60, 350, 840, 40, "judged by 3 LLM judges (majority vote) - 88.3% human agreement, kappa 0.86-0.90", C.blue, 13), 0.62]);
  els.push([TX(g, 60, 428, "Criteria are atomic and derived from memory traces, so grading never needs the whole transcript.", {fill: C.sub, "font-size": 13}), 0.74]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("FAMA: one formula, two halves", "Recall alone is not enough - forgetting checks pull the score down", function (g) {
  const els = [];
  els.push([chip(g, 60, 112, 840, 46, "FAMA = max(0,  MPA - lambda * (1 - FAA))", C.teal, 18), 0.04]);
  els.push([box(g, 60, 182, 260, 96, "#141b23", C.blue), 0.12]);
  els.push([TX(g, 76, 210, "MPA = 0.9", {fill: C.blue, "font-size": 17, "font-weight": 700}), 0.12]);
  els.push([TX(g, 76, 236, "share of presence", {fill: C.sub, "font-size": 12}), 0.16]);
  els.push([TX(g, 76, 256, "criteria satisfied", {fill: C.sub, "font-size": 12}), 0.16]);
  els.push([box(g, 350, 182, 260, 96, "#141b23", C.red), 0.22]);
  els.push([TX(g, 366, 210, "FAA = 0.6", {fill: C.red, "font-size": 17, "font-weight": 700}), 0.22]);
  els.push([TX(g, 366, 236, "share of forgetting", {fill: C.sub, "font-size": 12}), 0.26]);
  els.push([TX(g, 366, 256, "criteria satisfied", {fill: C.sub, "font-size": 12}), 0.26]);
  els.push([box(g, 640, 182, 260, 96, "#141b23", C.orange), 0.32]);
  els.push([TX(g, 656, 210, "lambda = 0.4", {fill: C.orange, "font-size": 17, "font-weight": 700}), 0.32]);
  els.push([TX(g, 656, 236, "forgetting share of", {fill: C.sub, "font-size": 12}), 0.36]);
  els.push([TX(g, 656, 256, "all criteria for this Q", {fill: C.sub, "font-size": 12}), 0.36]);
  els.push([TX(g, 60, 316, "1 - FAA = 0.4", {fill: C.ink, "font-size": 15}), 0.46]);
  els.push([TX(g, 260, 316, "->  lambda * 0.4 = 0.16 penalty", {fill: C.orange, "font-size": 15}), 0.54]);
  els.push([TX(g, 60, 352, "->  FAMA = 0.9 - 0.16 = 0.74", {fill: C.teal, "font-size": 16, "font-weight": 700}), 0.62]);
  els.push([TX(g, 60, 412, "Perfect recall with half the forgetting checks failing (lambda 0.4): the score still drops to 0.8.", {fill: C.sub, "font-size": 13}), 0.74]);
  els.push([TX(g, 60, 440, "Task scores average per-question FAMA per duration; the aggregate sums three durations (max 300).", {fill: C.dim, "font-size": 12}), 0.82]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("The penalty grows only for agents", "Table 5: LLM forgetting penalty shrinks, memory-agent penalty grows", function (g) {
  const els = [];
  els.push([TX(g, 120, 130, "weekly", {fill: C.dim, "font-size": 13}), 0.04]);
  els.push([TX(g, 780, 130, "quarterly", {fill: C.dim, "font-size": 13}), 0.04]);
  S("line", {x1: 100, y1: 330, x2: 860, y2: 330, stroke: C.line, "stroke-width": 1.5}, g);
  els.push([arrow(g, 160, 180, 800, 268, C.red), 0.12]);
  els.push([chip(g, 120, 152, 130, 32, "LLM  32.6", C.red, 14), 0.1]);
  els.push([chip(g, 700, 240, 160, 32, "LLM  17.8", C.red, 14), 0.3]);
  els.push([arrow(g, 160, 300, 800, 190, C.orange), 0.42]);
  els.push([chip(g, 120, 272, 160, 32, "agents  18.2", C.orange, 14), 0.4]);
  els.push([chip(g, 700, 158, 160, 32, "agents  29.5", C.orange, 14), 0.5]);
  els.push([TX(g, 120, 372, "LLMs: context overflows, relevant memories are omitted entirely - penalties shrink.", {fill: C.red, "font-size": 13}), 0.56]);
  els.push([TX(g, 120, 400, "Agents: everything is retained, so stale facts get reused more - penalties grow.", {fill: C.orange, "font-size": 13}), 0.66]);
  els.push([TX(g, 120, 440, "Less forgetting over time is not skill; it is the timeline outrunning the context window.", {fill: C.ink, "font-size": 14, "font-weight": 700}), 0.78]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Headline: the ranking flips", "Monthly setting - top 3 by raw presence, then by FAMA after penalties", function (g) {
  const els = [];
  els.push([TX(g, 60, 128, "Memory presence", {fill: C.blue, "font-size": 15, "font-weight": 700}), 0.04]);
  const pres = [["MemoryOS", 112.8], ["A-Mem", 112.0], ["Nemori", 105.4]];
  pres.forEach((p, i) => {
    els.push([box(g, 60, 146 + i * 52, 300, 42, "#141b23", C.blue), 0.08 + i * 0.06]);
    els.push([TX(g, 76, 172 + i * 52, p[0], {fill: C.ink, "font-size": 14}), 0.08 + i * 0.06]);
    els.push([TX(g, 344, 172 + i * 52, p[1].toFixed(1), {"text-anchor": "end", fill: C.blue, "font-size": 14, "font-weight": 700}), 0.08 + i * 0.06]);
  });
  els.push([arrow(g, 380, 210, 470, 210, C.sub), 0.3]);
  els.push([TX(g, 386, 190, "penalty", {fill: C.sub, "font-size": 12}), 0.3]);
  els.push([TX(g, 386, 246, "28.4 / 29.5 / 15.4", {fill: C.sub, "font-size": 12}), 0.34]);
  els.push([TX(g, 520, 128, "FAMA", {fill: C.teal, "font-size": 15, "font-weight": 700}), 0.4]);
  const fama = [["Nemori", 90.0], ["MemoryOS", 84.4], ["A-Mem", 82.5]];
  fama.forEach((p, i) => {
    els.push([box(g, 520, 146 + i * 52, 300, 42, "#141b23", C.teal), 0.44 + i * 0.06]);
    els.push([TX(g, 536, 172 + i * 52, p[0], {fill: C.ink, "font-size": 14}), 0.44 + i * 0.06]);
    els.push([TX(g, 804, 172 + i * 52, p[1].toFixed(1), {"text-anchor": "end", fill: C.teal, "font-size": 14, "font-weight": 700}), 0.44 + i * 0.06]);
  });
  els.push([chip(g, 60, 330, 760, 42, "Nemori finishes first by FORGETTING better, not remembering more", C.teal, 15), 0.66]);
  els.push([TX(g, 60, 408, "Raw presence rewards systems that hoard. FAMA rewards systems that retire what is dead.", {fill: C.sub, "font-size": 13}), 0.78]);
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
    TX(svg, 40, 54, "Memora: Who Forgets Best?", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "From Recall to Forgetting — Benchmarking Long-Term Memory for Personalized Agents, ACL 2026 Findings", { "font-size": 17, fill: C.sub });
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