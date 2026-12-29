/* FunSearch — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/funsearch-nature2023.js"></script>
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
function curve(g, dd, color, wdt) {
  const p = S("path", {d: dd, fill: "none", stroke: color, "stroke-width": wdt || 2.5, "stroke-linecap": "round"}, g);
  const l = p.getTotalLength();
  p.setAttribute("stroke-dasharray", l);
  p.setAttribute("stroke-dashoffset", l);
  return [p, l];
}
function dash(g, x1, y1, x2, y2, color) {
  return S("line", {x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, "stroke-dasharray": "5 5"}, g);
}

step("Two problems: easy to check, hard to search", "Cap set: largest subset of a 3-value grid with no three vectors summing to zero. Bin packing: place each item the moment it arrives.", function (g) {
  const els = [];
  els.push([TX(g, 200, 140, "CAP SET in a 3x3 grid", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.05]);
  const xs = [110, 170, 230], ys = [180, 240, 300];
  for (let i = 0; i < 3; i++) {
    els.push([hline(g, xs[0], ys[i], xs[2], ys[i], C.line, 1), 0.1 + 0.02 * i]);
    els.push([hline(g, xs[i], ys[0], xs[i], ys[2], C.line, 1), 0.1 + 0.02 * i]);
  }
  els.push([hline(g, xs[0], ys[0], xs[2], ys[2], C.red, 1.5), 0.2]);
  els.push([hline(g, xs[2], ys[0], xs[0], ys[2], C.teal, 1.5), 0.22]);
  const blue = [[0, 1], [1, 1], [0, 2], [1, 2]];
  for (let b = 0; b < 4; b++) {
    els.push([dot(g, xs[blue[b][0]], ys[blue[b][1]], 11, C.blue), 0.3 + 0.05 * b]);
  }
  els.push([chip(g, 90, 340, 220, "4-cap: no three on any line", C.blue), 0.55]);
  els.push([TX(g, 700, 140, "ONLINE BIN PACKING", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.1]);
  const bins = [620, 680, 740];
  const fills = [70, 40, 90];
  for (let b = 0; b < 3; b++) {
    els.push([box(g, bins[b], 170, 40, 130, "#0e141b", C.line), 0.2 + 0.05 * b]);
    els.push([box(g, bins[b] + 4, 170 + 130 - 4 - fills[b], 32, fills[b], C.orange, "none"), 0.35 + 0.05 * b]);
  }
  els.push([chip(g, 600, 340, 210, "first fit / best fit: weak in practice", C.orange), 0.55]);
  els.push([chip(g, 330, 420, 300, "search PROGRAMS that generate solutions", C.teal), 0.7]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("The loop: LLM proposes, evaluator decides", "Specification feeds a prompt; a frozen LLM writes code; the evaluator scores it exactly.", function (g) {
  const els = [];
  els.push([box(g, 80, 170, 170, 56, "#0e141b", C.teal), 0.05]);
  els.push([TX(g, 165, 193, "SPECIFICATION", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.08]);
  els.push([TX(g, 165, 211, "evaluate + skeleton", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.08]);
  const a0 = harrow(g, 258, 198, 44, C.line);
  els.push([a0[0], 0.14]); els.push([a0[1], 0.14]);
  els.push([box(g, 310, 170, 150, 56, "#0e141b", C.blue), 0.18]);
  els.push([TX(g, 385, 193, "FROZEN LLM", {"text-anchor": "middle", fill: C.blue, "font-size": 12}), 0.21]);
  els.push([TX(g, 385, 211, "Codey, no fine-tuning", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.21]);
  const a1 = harrow(g, 468, 198, 44, C.line);
  els.push([a1[0], 0.28]); els.push([a1[1], 0.28]);
  els.push([box(g, 520, 170, 170, 56, "#0e141b", C.orange), 0.32]);
  els.push([TX(g, 605, 193, "EVALUATOR", {"text-anchor": "middle", fill: C.orange, "font-size": 12}), 0.35]);
  els.push([TX(g, 605, 211, "exact scores, time limits", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.35]);
  const a2 = harrow(g, 698, 198, 44, C.line);
  els.push([a2[0], 0.42]); els.push([a2[1], 0.42]);
  els.push([box(g, 750, 170, 140, 56, "#0e141b", C.teal), 0.46]);
  els.push([TX(g, 820, 193, "PROGRAMS DB", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.49]);
  els.push([TX(g, 820, 211, "scored, diverse", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.49]);
  const back = curve(g, "M 820 234 C 820 320, 385 320, 385 234", C.teal, 2);
  els.push([back[0], 0.56]);
  els.push([TX(g, 600, 350, "best programs become the next prompt", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.66]);
  const bad = curve(g, "M 605 234 C 605 290, 500 290, 500 250", C.red, 2);
  els.push([bad[0], 0.74]);
  els.push([TX(g, 492, 254, "incorrect: discarded", {"text-anchor": "end", fill: C.red, "font-size": 10}), 0.8]);
  const curves = [[back, 0.56], [bad, 0.74]];
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
      for (const c of curves) c[0][0].setAttribute("stroke-dashoffset", c[0][1] * (1 - ramp(t, c[1], 0.35)));
    }
  };
});

step("Three ingredients make it scale", "Best-shot prompts, islands with periodic resets, and an async fleet of samplers and evaluators.", function (g) {
  const els = [];
  els.push([box(g, 60, 160, 250, 150, "#0e141b", C.blue), 0.05]);
  els.push([TX(g, 185, 185, "BEST-SHOT PROMPTING", {"text-anchor": "middle", fill: C.blue, "font-size": 12}), 0.08]);
  els.push([chip(g, 80, 200, 100, "v0 weak", C.dim), 0.14]);
  els.push([chip(g, 190, 200, 100, "v1 strong", C.blue), 0.18]);
  els.push([TX(g, 185, 255, "k = 2 programs sorted by score;", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.26]);
  els.push([TX(g, 185, 272, "the LLM learns patterns across them", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.3]);
  els.push([box(g, 350, 160, 250, 150, "#0e141b", C.teal), 0.36]);
  els.push([TX(g, 475, 185, "ISLANDS + RESETS", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.39]);
  const isl = [[375, 200], [435, 200], [495, 200], [555, 200]];
  const col = [C.teal, C.red, C.teal, C.red];
  for (let i = 0; i < 4; i++) {
    els.push([box(g, isl[i][0], isl[i][1], 40, 40, "#0e141b", col[i]), 0.44 + 0.04 * i]);
  }
  els.push([TX(g, 475, 268, "every 4h: wipe worst m/2 islands,", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.62]);
  els.push([TX(g, 475, 285, "reseed from survivors' best", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.66]);
  els.push([box(g, 640, 160, 250, 150, "#0e141b", C.orange), 0.7]);
  els.push([TX(g, 765, 185, "ASYNC FLEET", {"text-anchor": "middle", fill: C.orange, "font-size": 12}), 0.73]);
  els.push([chip(g, 660, 200, 210, "15 samplers on accelerators", C.orange), 0.78]);
  els.push([chip(g, 660, 236, 210, "150 CPU evaluators = 5 x 32", C.orange), 0.82]);
  els.push([TX(g, 765, 292, "evaluation can take minutes per program", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.86]);
  els.push([chip(g, 330, 420, 300, "total samples on the order of 10^6", C.teal), 0.9]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});
step("Cap sets: every known optimum, then a new one", "Bar heights are cap-set sizes. FunSearch reproduces 9, 20, 45, 112 and 236, then jumps the record at n = 8.", function (g) {
  const els = [];
  const base = 400;
  els.push([hline(g, 150, base, 810, base, C.line, 2), 0.05]);
  els.push([TX(g, 120, base + 4, "size", {"text-anchor": "end", fill: C.dim, "font-size": 11}), 0.05]);
  function bar(x, v, color, lab) {
    const h = Math.round(v / 512 * 220);
    const r = box(g, x, base - h, 52, h, color, "none");
    return r;
  }
  els.push([bar(300, 236, C.dim), 0.12]);
  els.push([bar(364, 236, C.blue), 0.16]);
  els.push([TX(g, 356, 425, "n = 7", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.2]);
  els.push([TX(g, 326, base - 236 * 220 / 512 - 8, "236", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.2]);
  els.push([TX(g, 390, base - 236 * 220 / 512 - 8, "236", {"text-anchor": "middle", fill: C.blue, "font-size": 11}), 0.24]);
  els.push([bar(600, 496, C.dim), 0.34]);
  const big = bar(664, 512, C.blue);
  els.push([TX(g, 656, 425, "n = 8", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.38]);
  els.push([TX(g, 626, base - 496 * 220 / 512 - 8, "496", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.42]);
  els.push([TX(g, 690, base - 512 * 220 / 512 - 10, "512", {"text-anchor": "middle", fill: C.blue, "font-size": 13}), 0.46]);
  els.push([chip(g, 250, 118, 460, "reproduces every known optimum: 9, 20, 45, 112, 236", C.teal), 0.55]);
  els.push([chip(g, 300, 460, 360, "only 4 of 140 experiments found the 512-cap", C.orange), 0.62]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("The capacity ladder: past constructions in 20 years", "Lower bounds on the cap-set capacity C, from old hand constructions to FunSearch programs.", function (g) {
  const els = [];
  els.push([TX(g, 240, 150, "previous constructions", {"text-anchor": "middle", fill: C.dim, "font-size": 12}), 0.05]);
  const p1 = chip(g, 70, 165, 140, "2.2101  I(90,89)", C.dim);
  const p2 = chip(g, 240, 165, 140, "2.2173  I(10,5)", C.dim);
  const p3 = chip(g, 410, 165, 140, "2.2180  I(11,7)", C.dim);
  els.push([p1, 0.1]); els.push([p2, 0.16]); els.push([p3, 0.22]);
  const a0 = harrow(g, 214, 178, 20, C.line);
  els.push([a0[0], 0.18]); els.push([a0[1], 0.18]);
  const a1 = harrow(g, 384, 178, 20, C.line);
  els.push([a1[0], 0.24]); els.push([a1[1], 0.24]);
  els.push([chip(g, 640, 165, 250, "upper bound C <= 2.756", C.red), 0.28]);
  els.push([TX(g, 240, 260, "FunSearch programs", {"text-anchor": "middle", fill: C.blue, "font-size": 12}), 0.36]);
  const f1 = chip(g, 70, 275, 150, "2.2184  I(12,7)", C.blue);
  const f2 = chip(g, 270, 275, 150, "2.2194  I(15,10)", C.blue);
  const f3 = chip(g, 470, 275, 160, "2.2202  A(24,17)", C.blue);
  els.push([f1, 0.42]); els.push([f2, 0.5]); els.push([f3, 0.58]);
  const a2 = harrow(g, 224, 288, 40, C.blue);
  els.push([a2[0], 0.52]); els.push([a2[1], 0.52]);
  const a3 = harrow(g, 424, 288, 40, C.blue);
  els.push([a3[0], 0.6]); els.push([a3[1], 0.6]);
  els.push([chip(g, 150, 360, 620, "2.2184 found in 60% of experiments; A(24,17) has size 237,984", C.teal), 0.68]);
  els.push([chip(g, 250, 420, 420, "largest improvement in cap-set bounds in 20 years", C.orange), 0.76]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("Headline: 512 in a 3^8 grid, found by code", "FunSearch wrote a program generating larger cap sets than anything built by hand.", function (g) {
  const els = [];
  els.push([TX(g, 480, 150, "largest cap set in Z3^8", {"text-anchor": "middle", fill: C.dim, "font-size": 14}), 0.05]);
  const t1 = TX(g, 480, 260, "496", {"text-anchor": "middle", fill: C.dim, "font-size": 40});
  els.push([t1, 0.12]);
  els.push([TX(g, 480, 285, "previous best", {"text-anchor": "middle", fill: C.dim, "font-size": 12}), 0.16]);
  const t2 = TX(g, 480, 370, "512", {"text-anchor": "middle", fill: C.blue, "font-size": 56});
  els.push([t2, 0.26]);
  els.push([TX(g, 480, 398, "FunSearch program", {"text-anchor": "middle", fill: C.blue, "font-size": 12}), 0.32]);
  const ar = S("polygon", {points: "480,300 470,318 490,318", fill: C.teal}, g);
  els.push([ar, 0.22]);
  els.push([chip(g, 60, 180, 240, "capacity lower bound 2.2202", C.blue), 0.42]);
  els.push([chip(g, 660, 180, 240, "bin packing: 0.03% excess at 100k", C.blue), 0.48]);
  els.push([chip(g, 60, 420, 240, "4 of 140 runs found it", C.orange), 0.54]);
  els.push([chip(g, 660, 420, 240, "code readable by hand", C.teal), 0.6]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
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
    TX(svg, 40, 54, "FunSearch", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A frozen code LLM plus an exact evaluator evolves programs that beat human math constructions. DeepMind, Nature 2023", { "font-size": 17, fill: C.sub });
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