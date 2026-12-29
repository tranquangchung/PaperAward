/* MATHVERSE: Do Models See the Diagrams? — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/mathverse-eccv2024.js"></script>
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
function circleFig(g, cx, cy, r) {
  const c = S("circle", {cx: cx, cy: cy, r: r, fill: "none", stroke: C.sub, "stroke-width": 1.5}, g);
  const d1 = S("line", {x1: cx - r, y1: cy, x2: cx + r, y2: cy, stroke: C.dim, "stroke-width": 1.5}, g);
  const d2 = S("line", {x1: cx - r * 0.7, y1: cy - r * 0.7, x2: cx + r * 0.7, y2: cy + r * 0.7, stroke: C.dim, "stroke-width": 1.5}, g);
  const ch = S("line", {x1: cx - r * 0.35, y1: cy - r * 0.94, x2: cx + r * 0.94, y2: cy - r * 0.35, stroke: C.teal, "stroke-width": 1.5}, g);
  return [c, d1, d2, ch];
}

step("Step 1: one problem, two versions", "Same problem, same answer - one version lets the model skip the figure", function (g) {
  const els = [];
  els.push([box(g, 60, 120, 400, 260, "#161d26", C.line), 0.05]);
  els.push([TX(g, 260, 150, "text-dominant version", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.1]);
  els.push([TX(g, 85, 185, "AB and CD are diameters of circle O", {fill: C.orange, "font-size": 12}), 0.16]);
  els.push([TX(g, 85, 207, "chord DE parallel AB", {fill: C.blue, "font-size": 12}), 0.22]);
  els.push([TX(g, 85, 229, "arc DE is the arc of 50 degrees", {fill: C.teal, "font-size": 12}), 0.28]);
  els.push([TX(g, 85, 251, "then angle BOC is ( )", {fill: C.sub, "font-size": 12}), 0.34]);
  const fig1 = circleFig(g, 360, 235, 55);
  els.push([fig1, 0.4]);
  const wrong = chip(g, 100, 315, 320, "answers 115 - the figure was never read", C.red);
  els.push([wrong, 0.55]);
  els.push([box(g, 500, 120, 400, 260, "#161d26", C.teal), 0.62]);
  els.push([TX(g, 700, 150, "vision-only version", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.66]);
  const fig2 = circleFig(g, 700, 250, 62);
  els.push([fig2, 0.72]);
  els.push([TX(g, 700, 178, "the whole problem is painted on the figure", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.76]);
  const fail = chip(g, 555, 330, 290, "most models fail here", C.red);
  els.push([fail, 0.84]);
  els.push([TX(g, 480, 415, "a model that truly reads figures should get worse blind", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.9]);
  return { update: function (t) { return {}; } };
});

step("Step 2: tag every span of the question", "Only the essential condition truly needs to be told", function (g) {
  const els = [];
  els.push([box(g, 70, 130, 300, 250, "#161d26", C.line), 0.05]);
  const fig = circleFig(g, 220, 265, 78);
  els.push([fig, 0.1]);
  els.push([TX(g, 220, 160, "circle O: diameters AB, CD - chord DE", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.14]);
  const mkDI = box(g, 430, 140, 450, 58, "#141b23", C.orange);
  els.push([mkDI, 0.22]);
  els.push([TX(g, 448, 163, "Descriptive Information - redundant", {fill: C.orange, "font-size": 12}), 0.26]);
  els.push([TX(g, 448, 184, "the figure already shows it; text repeats the picture", {fill: C.sub, "font-size": 11}), 0.3]);
  const mkIP = box(g, 430, 218, 450, 58, "#141b23", C.blue);
  els.push([mkIP, 0.4]);
  els.push([TX(g, 448, 241, "Implicit Property - perceivable", {fill: C.blue, "font-size": 12}), 0.44]);
  els.push([TX(g, 448, 262, "parallel chords, similar triangles: read off the figure", {fill: C.sub, "font-size": 11}), 0.48]);
  const mkEC = box(g, 430, 296, 450, 58, "#141b23", C.teal);
  els.push([mkEC, 0.58]);
  els.push([TX(g, 448, 319, "Essential Condition - must be given", {fill: C.teal, "font-size": 12}), 0.62]);
  els.push([TX(g, 448, 340, "arc DE = 50 degrees: no diagram can reveal it", {fill: C.sub, "font-size": 11}), 0.66]);
  els.push([TX(g, 480, 415, "every question span is DI, IP, or EC", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.76]);
  els.push([TX(g, 480, 438, "now versions can delete spans without breaking the problem", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.82]);
  return { update: function (t) { return {}; } };
});

step("Step 3: peel the text, six rungs of one ladder", "2,612 problems x 6 versions = 15,672 test samples", function (g) {
  const els = [];
  const names = ["Text Dom", "Text Lite", "Text Only", "Vis Intensive", "Vis Dominant", "Vis Only"];
  const texts = [["DI", "IP", "EC", "Q"], ["IP", "EC", "Q"], ["DI", "IP", "EC", "Q"], ["EC", "Q"], ["IP", "Q"], []];
  const vis = [["diagram", C.dim], ["diagram", C.dim], ["no diagram", C.red], ["diagram", C.dim], ["diagram + EC", C.teal], ["diagram + all text", C.teal]];
  const col = {DI: C.orange, IP: C.blue, EC: C.teal, Q: C.dim};
  const bars = [];
  for (let i = 0; i < 6; i++) {
    const x = 55 + i * 148;
    els.push([TX(g, x + 62, 105, names[i], {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.05 + i * 0.1]);
    const stack = [];
    for (let j = 0; j < texts[i].length; j++) {
      const yy = 125 + j * 26;
      const r = box(g, x, yy, 124, 22, "#141b23", col[texts[i][j]]);
      const lb = TX(g, x + 62, yy + 15, texts[i][j], {"text-anchor": "middle", fill: col[texts[i][j]], "font-size": 11});
      stack.push(r, lb);
    }
    els.push([stack, 0.08 + i * 0.1]);
    const vb = box(g, x, 250, 124, 64, "#161d26", vis[i][1]);
    const vl = TX(g, x + 62, 287, vis[i][0], {"text-anchor": "middle", fill: vis[i][1], "font-size": 10});
    els.push([vb, 0.12 + i * 0.1]);
    els.push([vl, 0.14 + i * 0.1]);
    bars.push(vb);
  }
  els.push([TX(g, 117, 350, "text content", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.62]);
  els.push([TX(g, 117, 240, "text", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.62]);
  const ar = harrow(g, 60, 385, 820, C.sub);
  els.push([ar, 0.7]);
  els.push([TX(g, 480, 412, "more visual demand, less textual crutch", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.76]);
  return { update: function (t) {
    for (let i = 0; i < 6; i++) {
      const k = ramp(t, 0.12 + i * 0.1, 0.12);
      bars[i].setAttribute("opacity", k);
    }
    return {};
  } };
});

step("Step 4: grade the reasoning, not just the answer", "GPT-4 extracts the steps blind; GPT-4V scores each one", function (g) {
  const els = [];
  els.push([box(g, 60, 115, 420, 265, "#161d26", C.line), 0.05]);
  els.push([TX(g, 270, 143, "model output", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.09]);
  const lines = [["s1: DE parallel AB", true], ["s2: set up AB/BC = CD/DE", false], ["s3: 16x + 80 = 20x - 60", false], ["s4: solve x = 35", false], ["s5: CD = x + 5 = 40", false], ["s6: final answer D: 40", true]];
  for (let i = 0; i < 6; i++) {
    els.push([TX(g, 85, 178 + i * 28, lines[i][0], {fill: C.sub, "font-size": 12}), 0.14 + i * 0.07]);
    els.push([TX(g, 455, 178 + i * 28, lines[i][1] ? "1" : "0", {"text-anchor": "middle", fill: lines[i][1] ? C.teal : C.red, "font-size": 13}), 0.18 + i * 0.07]);
  }
  const ar = harrow(g, 495, 240, 48, C.sub);
  els.push([ar, 0.62]);
  els.push([TX(g, 519, 268, "blind extract", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.66]);
  els.push([box(g, 560, 130, 340, 100, "#161d26", C.line), 0.68]);
  els.push([TX(g, 730, 158, "mean step score = 1/6 = 0.33", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.72]);
  const score = TX(g, 730, 205, "0.00", {"text-anchor": "middle", fill: C.teal, "font-size": 26});
  els.push([score, 0.76]);
  const note = chip(g, 585, 260, 290, "final = 0.33 x 0.7 + 1 x 0.3", C.blue);
  els.push([note, 0.82]);
  const warn = chip(g, 585, 300, 290, "answer matched ground truth", C.orange);
  els.push([warn, 0.88]);
  els.push([TX(g, 480, 415, "a lucky final answer cannot hide wrong steps", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.92]);
  return { update: function (t) {
    score.textContent = (0.53 * ramp(t, 0.76, 0.2)).toFixed(2);
    return {};
  } };
});

step("Step 5: where GPT-4V actually fails", "Error mix by version - the visual perception share", function (g) {
  const els = [];
  els.push([TX(g, 480, 95, "visual perception error share (%)", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.05]);
  const vals = [32.4, 44.1, 0.0, 42.4, 47.1, 45.5];
  const labs = ["Text Dom", "Text Lite", "Text Only", "Vis Intens", "Vis Dom", "Vis Only"];
  const base = 440, scale = 4.0;
  const bars = [], vlabs = [], blabs = [];
  for (let i = 0; i < 6; i++) {
    const x = 100 + i * 130;
    const b = S("rect", {x: x, y: base, width: 90, height: 0, rx: 4, fill: "#1c2530", stroke: i === 2 ? C.teal : C.dim, "stroke-width": 1.5}, g);
    const v = TX(g, x + 45, base - 8, "0.0", {"text-anchor": "middle", fill: i === 2 ? C.teal : C.sub, "font-size": 12});
    const l = TX(g, x + 45, base + 20, labs[i], {"text-anchor": "middle", fill: C.sub, "font-size": 11});
    bars.push(b); vlabs.push(v); blabs.push(l);
    els.push([[b, v, l], 0.08 + i * 0.06]);
  }
  els.push([hline(g, 80, base, 900, base, C.line, 1.5), 0.05]);
  const note = chip(g, 560, 130, 300, "blind: misreading the figure cannot happen", C.teal);
  els.push([note, 0.6]);
  const note2 = chip(g, 100, 130, 300, "with a figure: error number one", C.red);
  els.push([note2, 0.55]);
  return { update: function (t) {
    for (let i = 0; i < 6; i++) {
      const k = ramp(t, 0.15 + i * 0.09, 0.22);
      const h = scale * vals[i] * k;
      bars[i].setAttribute("height", h);
      bars[i].setAttribute("y", base - h);
      vlabs[i].setAttribute("y", base - h - 8);
      vlabs[i].textContent = (vals[i] * k).toFixed(1);
    }
    return {};
  } };
});

step("Step 6: the headline - models that improve when blinded", "Plain accuracy on testmini - humans 64.9 vs best model 39.4", function (g) {
  const els = [];
  els.push([TX(g, 480, 95, "plain accuracy (%)", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.05]);
  const vals = [64.9, 39.4, 25.3, 23.5, 16.5, 7.6];
  const labs = ["Human", "GPT-4V", "Qwen-VL-Max", "Gemini-Pro", "InternLM-XC2", "LLaVA-1.5"];
  const cols = [C.teal, C.blue, C.dim, C.dim, C.dim, C.dim];
  const base = 440, scale = 3.0;
  const bars = [], vlabs = [];
  for (let i = 0; i < 6; i++) {
    const x = 100 + i * 130;
    const b = S("rect", {x: x, y: base, width: 90, height: 0, rx: 4, fill: "#1c2530", stroke: cols[i], "stroke-width": 1.5}, g);
    const v = TX(g, x + 45, base - 8, "0.0", {"text-anchor": "middle", fill: cols[i], "font-size": 12});
    const l = TX(g, x + 45, base + 20, labs[i], {"text-anchor": "middle", fill: C.sub, "font-size": 11});
    bars.push(b); vlabs.push(v);
    els.push([[b, v, l], 0.08 + i * 0.06]);
  }
  els.push([hline(g, 80, base, 900, base, C.line, 1.5), 0.05]);
  const punch = chip(g, 300, 125, 620, "+5.1% and +5.6%: two models scored higher with NO diagram", C.red);
  els.push([punch, 0.62]);
  els.push([TX(g, 480, 175, "the diagram was the weakest link all along", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.72]);
  return { update: function (t) {
    for (let i = 0; i < 6; i++) {
      const k = ramp(t, 0.15 + i * 0.09, 0.22);
      const h = scale * vals[i] * k;
      bars[i].setAttribute("height", h);
      bars[i].setAttribute("y", base - h);
      vlabs[i].setAttribute("y", base - h - 8);
      vlabs[i].textContent = (vals[i] * k).toFixed(1);
    }
    return {};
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
    TX(svg, 40, 54, "MATHVERSE: Do Models See the Diagrams?", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Six versions of one problem - ECCV 2024", { "font-size": 17, fill: C.sub });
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