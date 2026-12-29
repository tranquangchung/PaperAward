/* PointLLM: An LLM That Sees Point Clouds — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/pointllm-eccv2023.js"></script>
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

step("Step 1: one view lies, the 3D cloud does not", "A laptop render confuses a 2D MLLM; the point cloud settles it", function (g) {
  const els = [];
  els.push([box(g, 60, 120, 380, 230, "#161d26", C.line), 0.05]);
  els.push([TX(g, 250, 148, "single rendered view", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.1]);
  const img = box(g, 160, 170, 180, 110, "#232c37", C.dim);
  els.push([img, 0.14]);
  const wrong = chip(g, 110, 300, 280, "LLaVA reads: 'a letter j'", C.red);
  els.push([wrong, 0.22]);
  els.push([TX(g, 250, 232, "flat", {"text-anchor": "middle", fill: C.dim, "font-size": 12}), 0.18]);
  els.push([box(g, 500, 120, 400, 230, "#161d26", C.teal), 0.3]);
  els.push([TX(g, 700, 148, "object point cloud", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.34]);
  const pts = [];
  for (let i = 0; i < 14; i++) {
    pts.push(dot(g, 640 + (i % 7) * 18, 185 + Math.floor(i / 7) * 22, 3.5, C.teal));
  }
  els.push([pts, 0.4]);
  const right = chip(g, 560, 300, 280, "PointLLM reads: 'laptop computer'", C.teal);
  els.push([right, 0.5]);
  els.push([TX(g, 480, 400, "no depth ambiguity, no occlusion, no viewpoint choice", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.62]);
  els.push([TX(g, 480, 430, "geometry arrives complete - the LLM only has to talk about it", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.68]);
  return { update: function (t) {
    for (let i = 0; i < pts.length; i++) pts[i].setAttribute("r", 3.5 * ramp(t, 0.4 + i * 0.01, 0.1));
  } };
});

step("Step 2: the architecture - a translator, not a new model", "Frozen Point-BERT in, frozen LLM out, one trainable projector between", function (g) {
  const els = [];
  els.push([box(g, 60, 190, 150, 100, "#161d26", C.line), 0.05]);
  const pts = [];
  for (let i = 0; i < 10; i++) pts.push(dot(g, 85 + (i % 5) * 25, 225 + Math.floor(i / 5) * 28, 3, C.sub));
  els.push([pts, 0.1]);
  els.push([TX(g, 135, 315, "8,192 points", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.14]);
  els.push([harrow(g, 215, 240, 40, C.teal), 0.18]);
  els.push([box(g, 260, 190, 160, 100, "#141b23", C.blue), 0.22]);
  els.push([TX(g, 340, 228, "Point-BERT", {"text-anchor": "middle", fill: C.blue, "font-size": 13}), 0.26]);
  els.push([TX(g, 340, 252, "frozen", {"text-anchor": "middle", fill: C.dim, "font-size": 12}), 0.29]);
  els.push([TX(g, 340, 315, "513 features x 384", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.32]);
  els.push([harrow(g, 425, 240, 40, C.orange), 0.36]);
  els.push([box(g, 470, 190, 150, 100, "#141b23", C.orange), 0.4]);
  els.push([TX(g, 545, 228, "3-layer MLP", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.44]);
  els.push([TX(g, 545, 252, "trainable", {"text-anchor": "middle", fill: C.orange, "font-size": 12}), 0.47]);
  els.push([harrow(g, 625, 240, 40, C.teal), 0.5]);
  els.push([box(g, 670, 190, 230, 100, "#161d26", C.teal), 0.54]);
  els.push([TX(g, 785, 228, "Vicuna LLM 7B / 13B", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.58]);
  els.push([TX(g, 785, 252, "frozen then tuned", {"text-anchor": "middle", fill: C.dim, "font-size": 12}), 0.61]);
  const seq = [];
  const cols = [C.dim, C.dim, C.blue, C.blue, C.blue, C.dim, C.dim, C.teal];
  for (let i = 0; i < 8; i++) seq.push(box(g, 200 + i * 72, 360, 56, 26, "#232c37", cols[i]));
  els.push([seq, 0.68]);
  els.push([TX(g, 344, 377, "pt", {"text-anchor": "middle", fill: C.blue, "font-size": 11}), 0.72]);
  els.push([TX(g, 416, 377, "pt", {"text-anchor": "middle", fill: C.blue, "font-size": 11}), 0.72]);
  els.push([TX(g, 488, 377, "pt", {"text-anchor": "middle", fill: C.blue, "font-size": 11}), 0.72]);
  els.push([TX(g, 236, 377, "txt", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.72]);
  els.push([TX(g, 706, 377, "txt", {"text-anchor": "middle", fill: C.teal, "font-size": 10}), 0.72]);
  els.push([TX(g, 480, 420, "one token stream: special tokens bracket 513 point tokens, LLM attends over both", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.78]);
  els.push([chip(g, 355, 440, 250, "vocabulary = 32,003 (+2 specials)", C.teal), 0.84]);
  return { update: function (t) {
    for (let i = 0; i < pts.length; i++) pts[i].setAttribute("r", 3 * ramp(t, 0.1, 0.08));
  } };
});

step("Step 3: the data factory - no humans in the loop", "660K free alignment pairs plus 70K GPT-4 dialogues from 15K captions", function (g) {
  const els = [];
  els.push([box(g, 60, 130, 380, 150, "#161d26", C.blue), 0.05]);
  els.push([TX(g, 250, 160, "Cap3D generated captions", {"text-anchor": "middle", fill: C.blue, "font-size": 13}), 0.1]);
  els.push([TX(g, 250, 190, "660K objects x 30 brief templates", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.16]);
  els.push([chip(g, 130, 215, 240, "660K alignment samples", C.blue), 0.22]);
  els.push([box(g, 60, 300, 380, 150, "#161d26", C.teal), 0.32]);
  els.push([TX(g, 250, 330, "15K human-annotated captions", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.37]);
  els.push([harrow(g, 445, 375, 45, C.orange), 0.43]);
  els.push([box(g, 495, 300, 150, 150, "#141b23", C.orange), 0.47]);
  els.push([TX(g, 570, 368, "GPT-4", {"text-anchor": "middle", fill: C.orange, "font-size": 14}), 0.51]);
  els.push([TX(g, 570, 392, "expand + chat", {"text-anchor": "middle", fill: C.dim, "font-size": 12}), 0.54]);
  const outs = [
    ["15K detailed descriptions", 0.6],
    ["40K single-round Q&A", 0.66],
    ["15K multi-round chats", 0.72]
  ];
  for (let i = 0; i < 3; i++) {
    els.push([harrow(g, 650, 335 + i * 45, 30, C.dim), 0.58 + i * 0.06]);
    els.push([chip(g, 685, 322 + i * 45, 220, outs[i][0], C.teal), outs[i][1]]);
  }
  els.push([chip(g, 495, 470 - 20, 200, "70K complex samples", C.teal), 0.8]);
  els.push([TX(g, 480, 130, "730K+ instruction samples total", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.86]);
  return { update: function (t) { return {}; } };
});

step("Step 4: two stages - align first, converse second", "Loss only on response tokens; instruction tokens are masked out", function (g) {
  const els = [];
  els.push([box(g, 60, 130, 390, 260, "#161d26", C.blue), 0.05]);
  els.push([TX(g, 255, 162, "Stage 1: feature alignment", {"text-anchor": "middle", fill: C.blue, "font-size": 14}), 0.1]);
  const rows1 = [["Point-BERT", C.dim, "frozen"], ["Projector", C.orange, "TRAINS"], ["LLM", C.dim, "frozen"]];
  for (let i = 0; i < 3; i++) {
    els.push([box(g, 110, 190 + i * 52, 290, 38, "#232c37", rows1[i][1]), 0.16 + i * 0.06]);
    els.push([TX(g, 255, 214 + i * 52, rows1[i][0], {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.19 + i * 0.06]);
    els.push([TX(g, 355, 214 + i * 52, rows1[i][2], {"text-anchor": "middle", fill: rows1[i][1], "font-size": 11}), 0.22 + i * 0.06]);
  }
  els.push([TX(g, 255, 365, "trained on 660K brief descriptions", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.4]);
  els.push([harrow(g, 455, 260, 45, C.teal), 0.46]);
  els.push([box(g, 510, 130, 390, 260, "#161d26", C.teal), 0.5]);
  els.push([TX(g, 705, 162, "Stage 2: instruction tuning", {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.55]);
  const rows2 = [["Point-BERT", C.dim, "frozen"], ["Projector", C.orange, "TRAINS"], ["LLM", C.orange, "TRAINS"]];
  for (let i = 0; i < 3; i++) {
    els.push([box(g, 560, 190 + i * 52, 290, 38, "#232c37", rows2[i][1]), 0.6 + i * 0.06]);
    els.push([TX(g, 705, 214 + i * 52, rows2[i][0], {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.63 + i * 0.06]);
    els.push([TX(g, 805, 214 + i * 52, rows2[i][2], {"text-anchor": "middle", fill: rows2[i][1], "font-size": 11}), 0.66 + i * 0.06]);
  }
  els.push([TX(g, 705, 365, "trained on 70K GPT-4 conversations", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.78]);
  els.push([chip(g, 270, 430, 420, "negative log-likelihood on response tokens only", C.orange), 0.84]);
  return { update: function (t) { return {}; } };
});

step("Step 5: classification - points beat pixels", "Average accuracy across ModelNet40 and Objaverse, both prompt types", function (g) {
  const els = [];
  const labels = ["Instruct BLIP", "Point-Bind", "LLaVA", "3D-LLM", "PointLLM 7B", "PointLLM 13B"];
  const vals = [34.50, 25.53, 44.86, 45.25, 52.82, 53.39];
  const colors = [C.dim, C.dim, C.dim, C.dim, C.blue, C.teal];
  const bars = [], vlabs = [];
  for (let i = 0; i < 6; i++) {
    const x = 110 + i * 130;
    bars.push(box(g, x, 440, 90, 0, "#232c37", colors[i]));
    vlabs.push(TX(g, x + 45, 430, "", {"text-anchor": "middle", fill: colors[i], "font-size": 13}));
    els.push([[bars[i], vlabs[i]], 0.08 + i * 0.09]);
    els.push([TX(g, x + 45, 462, labels[i], {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.12 + i * 0.09]);
  }
  els.push([hline(g, 80, 440, 900, 440, C.line, 2), 0.04]);
  els.push([TX(g, 480, 110, "average classification accuracy (%)", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.06]);
  els.push([chip(g, 610, 140, 290, "Point-Bind collapses to 6.00 on Objaverse", C.red), 0.7]);
  return { update: function (t) {
    const base = 440, scale = 3.2;
    for (let i = 0; i < 6; i++) {
      const h = scale * vals[i] * ramp(t, 0.14 + i * 0.09, 0.2);
      bars[i].setAttribute("height", h);
      bars[i].setAttribute("y", base - h);
      vlabs[i].setAttribute("y", base - h - 8);
      vlabs[i].textContent = (vals[i] * ramp(t, 0.14 + i * 0.09, 0.2)).toFixed(2);
    }
  } };
});

step("Step 6: the headline - captions beat the humans", "Human evaluators preferred PointLLM-13B captions over each baseline, % of samples", function (g) {
  const els = [];
  const labels = ["vs LLaVA", "vs InstructBLIP", "vs Human", "vs 3D-LLM"];
  const vals = [51, 52, 55, 65];
  const colors = [C.dim, C.dim, C.orange, C.teal];
  const bars = [], vlabs = [];
  for (let i = 0; i < 4; i++) {
    const x = 170 + i * 190;
    bars.push(box(g, x, 440, 120, 0, "#232c37", colors[i]));
    vlabs.push(TX(g, x + 60, 430, "", {"text-anchor": "middle", fill: colors[i], "font-size": 14}));
    els.push([[bars[i], vlabs[i]], 0.08 + i * 0.1]);
    els.push([TX(g, x + 60, 462, labels[i], {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.12 + i * 0.1]);
  }
  els.push([hline(g, 110, 440, 880, 440, C.line, 2), 0.04]);
  els.push([TX(g, 480, 110, "win rate (%)", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.06]);
  els.push([TX(g, 130, 160, "machine captions:", {"fill": C.teal, "font-size": 14}), 0.55]);
  els.push([TX(g, 130, 184, "more correct, more detailed", {"fill": C.teal, "font-size": 14}), 0.58]);
  els.push([TX(g, 130, 208, "than the human ones", {"fill": C.teal, "font-size": 14}), 0.61]);
  els.push([chip(g, 620, 150, 260, "correctness 3.10 vs human 2.67", C.blue), 0.68]);
  return { update: function (t) {
    const base = 440, scale = 3.0;
    for (let i = 0; i < 4; i++) {
      const h = scale * vals[i] * ramp(t, 0.14 + i * 0.1, 0.22);
      bars[i].setAttribute("height", h);
      bars[i].setAttribute("y", base - h);
      vlabs[i].setAttribute("y", base - h - 8);
      vlabs[i].textContent = Math.round(vals[i] * ramp(t, 0.14 + i * 0.1, 0.22));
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
    TX(svg, 40, 54, "PointLLM: An LLM That Sees Point Clouds", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Frozen 3D encoder + projector + two-stage tuning - ECCV 2023", { "font-size": 17, fill: C.sub });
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