/* A-OKVQA: Questions That Need World Knowledge — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/a-okvqa-eccv2022.js"></script>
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
function hline(g, x1, y1, x2, y2, color, wdt) {
  return S("line", {x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": wdt || 2}, g);
}
function harrow(g, x, y, len, color) {
  const ln = hline(g, x, y, x + len, y, color, 2);
  const head = S("polygon", {points: (x + len) + "," + (y - 5) + " " + (x + len) + "," + (y + 5) + " " + (x + len + 9) + "," + y, fill: color}, g);
  return [ln, head];
}
function dot(g, x, y, r, fill) {
  return S("circle", {cx: x, cy: y, r: r, fill: fill}, g);
}

step("Step 1: a question no detector can answer", "Left: a COCO image. Right: what answering it actually requires", function (g) {
  const els = [];
  els.push([box(g, 60, 120, 360, 260, "#161d26", C.line), 0.05]);
  els.push([TX(g, 240, 148, "COCO image", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.1]);
  const chairs = [];
  for (let i = 0; i < 3; i++) chairs.push(box(g, 110 + i * 60, 280, 36, 44, "#232c37", C.blue));
  els.push([chairs, 0.16]);
  els.push([TX(g, 186, 346, "folding chairs", {"text-anchor": "middle", fill: C.blue, "font-size": 11}), 0.2]);
  const cow = dot(g, 330, 260, 30, C.orange);
  els.push([cow, 0.24]);
  els.push([TX(g, 330, 310, "cow", {"text-anchor": "middle", fill: C.orange, "font-size": 11}), 0.27]);
  const arrow = harrow(g, 425, 250, 45, C.teal);
  els.push([arrow, 0.32]);
  els.push([box(g, 480, 120, 420, 260, "#1d242e", C.teal), 0.36]);
  els.push([TX(g, 690, 152, "What makes those chairs", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.4]);
  els.push([TX(g, 690, 172, "easy to carry?", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.43]);
  const opts = [
    chip(g, 520, 200, 160, "They fold", C.teal),
    chip(g, 700, 200, 160, "They are red", C.dim),
    chip(g, 520, 240, 160, "They are new", C.dim),
    chip(g, 700, 240, 160, "They are heavy", C.dim)
  ];
  els.push([opts, 0.5]);
  els.push([TX(g, 690, 306, "object recognition alone cannot pick 'They fold':", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.58]);
  els.push([TX(g, 690, 326, "you must know folding chairs are portable", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.62]);
  els.push([chip(g, 555, 344, 270, "commonsense + world knowledge", C.teal), 0.68]);
  els.push([TX(g, 480, 452, "437 crowd-workers wrote 24,903 questions like this", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.78]);
  return { update: function (t) {
    for (const c of chairs) c.setAttribute("opacity", 0.3 + 0.7 * ramp(t, 0.16, 0.1));
    cow.setAttribute("r", 30 * ramp(t, 0.24, 0.1));
  } };
});

step("Step 2: filter the drafts until only reasoning survives", "Three layers reject the trivial - 60% of drafted questions die", function (g) {
  const els = [];
  els.push([TX(g, 250, 110, "question funnel", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.05]);
  const rows = [
    ["37,687 drafted questions", 400, C.blue],
    ["similar to prior ones? drop", 330, C.dim],
    ["Pythia can answer it? drop", 260, C.dim],
    ["3-worker majority review", 190, C.dim]
  ];
  const bars = [];
  for (let i = 0; i < rows.length; i++) {
    const w = rows[i][1];
    bars.push([box(g, 250 - w / 2, 130 + i * 62, w, 40, "#161d26", rows[i][2]), 0.1 + i * 0.1]);
    bars.push([TX(g, 250, 155 + i * 62, rows[i][0], {"text-anchor": "middle", fill: rows[i][2] === C.blue ? C.ink : C.sub, "font-size": 12}), 0.14 + i * 0.1]);
  }
  const fin = box(g, 250 - 80, 130 + 4 * 62, 160, 40, "#141b23", C.teal);
  els.push([fin, 0.56]);
  els.push([TX(g, 250, 155 + 4 * 62, "24,903 triplets kept", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.6]);
  els.push([chip(g, 120, 440, 260, "60% of drafts excluded", C.red), 0.72]);
  els.push([box(g, 500, 130, 400, 250, "#1d242e", C.line), 0.3]);
  els.push([TX(g, 700, 160, "the interface enforces diversity:", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.36]);
  els.push([TX(g, 700, 200, "a worker drafting a question sees", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.42]);
  els.push([TX(g, 700, 222, "the 5 most-similar prior questions", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.46]);
  els.push([TX(g, 700, 244, "with RoBERTa similarity scores", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.5]);
  els.push([chip(g, 545, 270, 310, "0.97 similar - rewrite yours", C.orange), 0.56]);
  els.push([chip(g, 545, 310, 310, "0.41 - good, submit", C.teal), 0.62]);
  els.push([TX(g, 700, 360, "then a model gate: if Pythia answers it,", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.68]);
  els.push([TX(g, 700, 380, "the question is too easy - dropped", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.71]);
  return { update: function (t) {
    for (let i = 0; i < 4; i++) {
      const w = rows[i][1];
      const r = ramp(t, 0.1 + i * 0.1, 0.08);
      bars[i * 2].setAttribute("x", 250 - (w / 2) * r);
      bars[i * 2].setAttribute("width", w * r);
    }
  } };
});

step("Step 3: score answers two ways - they catch different failures", "MC picks one of four options; DA must produce the answer", function (g) {
  const els = [];
  els.push([box(g, 60, 120, 400, 250, "#161d26", C.blue), 0.05]);
  els.push([TX(g, 260, 150, "Multiple Choice (MC)", {"text-anchor": "middle", fill: C.blue, "font-size": 14}), 0.1]);
  els.push([chip(g, 100, 175, 150, "Walking", C.teal), 0.16]);
  els.push([chip(g, 270, 175, 150, "Riding", C.dim), 0.19]);
  els.push([chip(g, 100, 215, 150, "Parking", C.dim), 0.22]);
  els.push([chip(g, 270, 215, 150, "Sitting", C.dim), 0.25]);
  els.push([TX(g, 260, 285, "plain accuracy over 4 options", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.3]);
  els.push([chip(g, 130, 310, 260, "random guessing scores 25.36", C.orange), 0.36]);
  els.push([box(g, 500, 120, 400, 250, "#161d26", C.teal), 0.44]);
  els.push([TX(g, 700, 150, "Direct Answer (DA)", {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.49]);
  const gen = box(g, 540, 175, 320, 40, "#232c37", C.line);
  els.push([gen, 0.55]);
  els.push([TX(g, 700, 200, "model writes free text", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.6]);
  els.push([TX(g, 700, 255, "scored by VQA soft accuracy against", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.65]);
  els.push([TX(g, 700, 275, "nine human answers", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.68]);
  els.push([chip(g, 570, 310, 260, "random guessing scores 0.06", C.orange), 0.73]);
  els.push([TX(g, 480, 452, "a lucky guess can hide in MC; DA cannot be guessed into existence", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.82]);
  return { update: function (t) {
    gen.setAttribute("opacity", ramp(t, 0.55, 0.1));
  } };
});

step("Step 4: give the model the rationale - GPT-3 leaps", "GPT-3 multiple-choice test accuracy when prompted with different context", function (g) {
  const els = [];
  const labels = ["no rationale", "ClipCap rationale", "ground-truth rationale"];
  const vals = [35.21, 43.84, 56.75];
  const colors = [C.dim, C.blue, C.teal];
  const bars = [], vlabs = [];
  for (let i = 0; i < 3; i++) {
    const x = 190 + i * 230;
    bars.push(box(g, x, 440, 120, 0, "#232c37", colors[i]));
    vlabs.push(TX(g, x + 60, 430, "", {"text-anchor": "middle", fill: colors[i], "font-size": 14}));
    els.push([[bars[i], vlabs[i]], 0.1 + i * 0.12]);
    els.push([TX(g, x + 60, 462, labels[i], {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.16 + i * 0.12]);
  }
  els.push([hline(g, 120, 440, 840, 440, C.line, 2), 0.05]);
  els.push([TX(g, 480, 110, "GPT-3 MC accuracy (%)", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.08]);
  const note = chip(g, 330, 150, 300, "the missing piece is context", C.teal);
  els.push([note, 0.55]);
  els.push([TX(g, 480, 200, "rationales carry the world knowledge the", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.62]);
  els.push([TX(g, 480, 220, "model lacks - generated ones capture only part", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.66]);
  return { update: function (t) {
    const base = 440, scale = 3.4;
    for (let i = 0; i < 3; i++) {
      const h = scale * vals[i] * ramp(t, 0.15 + i * 0.12, 0.2);
      bars[i].setAttribute("height", h);
      bars[i].setAttribute("y", base - h);
      vlabs[i].setAttribute("y", base - h - 8);
      vlabs[i].textContent = (vals[i] * ramp(t, 0.15 + i * 0.12, 0.2)).toFixed(2);
    }
  } };
});

step("Step 5: the models fail on different questions", "Overlap of correct answers shows errors are complementary, not shared", function (g) {
  const els = [];
  const cA = S("circle", {cx: 380, cy: 250, r: 0, fill: C.blue, opacity: 0.25}, g);
  const cB = S("circle", {cx: 600, cy: 250, r: 0, fill: C.teal, opacity: 0.25}, g);
  els.push([[cA, cB], 0.1]);
  els.push([TX(g, 300, 160, "GPV-2 correct", {"text-anchor": "middle", fill: C.blue, "font-size": 14}), 0.16]);
  els.push([TX(g, 680, 160, "GR-GPT correct", {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.2]);
  els.push([TX(g, 490, 240, "overlap", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.4]);
  els.push([TX(g, 490, 262, "29.2% of GR-GPT's correct", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.46]);
  els.push([TX(g, 490, 282, "answers are wrong for GPV-2", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.5]);
  els.push([chip(g, 320, 380, 340, "only 5.85% solved by ALL six models", C.orange), 0.6]);
  els.push([chip(g, 330, 420, 320, "no single trick unlocks the rest", C.teal), 0.7]);
  els.push([TX(g, 480, 470, "voting over the five weak models beats the best weak one (29.5 vs 27.1)", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.8]);
  return { update: function (t) {
    cA.setAttribute("r", 150 * ramp(t, 0.1, 0.15));
    cB.setAttribute("r", 150 * ramp(t, 0.2, 0.15));
  } };
});

step("Step 6: the headline - 40.7 vs an oracle at 56.87", "Direct-answer test accuracy: fine-tuned models vs an oracle ensemble", function (g) {
  const els = [];
  const labels = ["Pythia", "LXMERT", "ClipCap", "KRISP", "GPV-2", "oracle"];
  const vals = [21.9, 25.9, 25.9, 27.1, 40.7, 56.87];
  const colors = [C.dim, C.dim, C.dim, C.dim, C.blue, C.orange];
  const bars = [], vlabs = [];
  for (let i = 0; i < 6; i++) {
    const x = 110 + i * 130;
    bars.push(box(g, x, 440, 90, 0, "#232c37", colors[i]));
    vlabs.push(TX(g, x + 45, 430, "", {"text-anchor": "middle", fill: colors[i], "font-size": 13}));
    els.push([[bars[i], vlabs[i]], 0.08 + i * 0.08]);
    els.push([TX(g, x + 45, 462, labels[i], {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.12 + i * 0.08]);
  }
  els.push([hline(g, 80, 440, 900, 440, C.line, 2), 0.04]);
  els.push([TX(g, 480, 110, "DA test accuracy (%)", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.06]);
  els.push([TX(g, 60, 150, "best single model", {"fill": C.blue, "font-size": 13}), 0.66]);
  els.push([TX(g, 60, 172, "still 16 points", {"fill": C.blue, "font-size": 13}), 0.69]);
  els.push([TX(g, 60, 194, "below oracle", {"fill": C.blue, "font-size": 13}), 0.72]);
  els.push([chip(g, 640, 140, 260, "reasoning gap remains", C.orange), 0.76]);
  return { update: function (t) {
    const base = 440, scale = 3.4;
    for (let i = 0; i < 6; i++) {
      const h = scale * vals[i] * ramp(t, 0.12 + i * 0.08, 0.2);
      bars[i].setAttribute("height", h);
      bars[i].setAttribute("y", base - h);
      vlabs[i].setAttribute("y", base - h - 8);
      vlabs[i].textContent = (vals[i] * ramp(t, 0.12 + i * 0.08, 0.2)).toFixed(1);
    }
  } };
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
    TX(svg, 40, 54, "A-OKVQA: Questions That Need World Knowledge", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "25K images, rationales, two protocols - ECCV 2022", { "font-size": 17, fill: C.sub });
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