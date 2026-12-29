/* PLIF: A Learnable Membrane Time Constant for SNNs — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/plif-iccv2021.js"></script>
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
  p.setAttribute("dashoffset", l);
  p.setAttribute("stroke-dashoffset", l);
  return [p, l];
}
function dash(g, x1, y1, x2, y2, color) {
  return S("line", {x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, "stroke-dasharray": "5 5"}, g);
}

step("A LIF neuron is a leaking bucket", "same input current: only a membrane whose leak is slow enough reaches the firing threshold", function (g) {
  const els = [];
  const anims = [];
  els.push([hline(g, 90, 420, 560, 420, C.line, 1.5), 0.05]);
  els.push([S("line", {x1: 90, y1: 420, x2: 90, y2: 140, stroke: C.line, "stroke-width": 1.5}, g), 0.05]);
  els.push([dash(g, 90, 180, 560, 180, C.red), 0.1]);
  els.push([TX(g, 100, 172, "Vth", {"text-anchor": "start", fill: C.red, "font-size": 11}), 0.12]);
  els.push([TX(g, 325, 440, "time-steps", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.12]);
  els.push([TX(g, 70, 280, "V", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.12]);
  const c1 = curve(g, "M 100 415 C 150 250, 195 178, 540 162", C.teal);
  const c2 = curve(g, "M 100 415 C 230 330, 350 235, 540 198", C.blue);
  const c3 = curve(g, "M 100 415 C 300 396, 430 350, 540 305", C.orange);
  anims.push([c1, 0.18], [c2, 0.34], [c3, 0.5]);
  els.push([TX(g, 470, 152, "tau small: fires early", {"text-anchor": "middle", fill: C.teal, "font-size": 10}), 0.55]);
  els.push([TX(g, 470, 240, "tau = right size: fires", {"text-anchor": "middle", fill: C.blue, "font-size": 10}), 0.6]);
  els.push([TX(g, 452, 325, "tau large: never fires", {"text-anchor": "middle", fill: C.orange, "font-size": 10}), 0.65]);
  els.push([box(g, 590, 140, 310, 200, "#161d26", C.line), 0.7]);
  els.push([TX(g, 605, 170, "input X charges the membrane", {"text-anchor": "start", fill: C.sub, "font-size": 11}), 0.72]);
  els.push([TX(g, 605, 196, "leak drains it every step", {"text-anchor": "start", fill: C.sub, "font-size": 11}), 0.76]);
  els.push([TX(g, 605, 222, "V >= Vth: spike, then reset", {"text-anchor": "start", fill: C.sub, "font-size": 11}), 0.8]);
  els.push([chip(g, 605, 250, 280, "tau = how long the memory lasts", C.orange), 0.85]);
  els.push([TX(g, 605, 312, "LIF hands you a fixed tau, by hand", {"text-anchor": "start", fill: C.red, "font-size": 11}), 0.9]);
  return { update: function (t) {
    for (const a of anims) {
      const r = ramp(t, a[1], 0.35);
      a[0][0].setAttribute("stroke-dashoffset", a[0][1] * (1 - r));
    }
    return {};
  } };
});

step("Memory stacks up over time-steps", "toy neuron: k = 0.5, Vth = 1 - steps 1-3 never fire alone; step 4 fires because they stacked", function (g) {
  const els = [];
  const hs = [0.4, 0.65, 0.925, 1.46];
  const xs = [0.8, 0.9, 1.2, 2.0];
  const base = 420, scale = 160;
  const bars = [], labs = [];
  els.push([hline(g, 130, base, 600, base, C.line, 1.5), 0.05]);
  els.push([dash(g, 130, base - scale, 600, base - scale, C.red), 0.1]);
  els.push([TX(g, 136, base - scale - 8, "Vth = 1", {"text-anchor": "start", fill: C.red, "font-size": 11}), 0.12]);
  for (let i = 0; i < 4; i++) {
    const x = 175 + i * 105;
    const col = i === 3 ? C.red : C.teal;
    const r = S("rect", {x: x, y: base, width: 70, height: 0, rx: 4, fill: col}, g);
    bars.push(r);
    const v = TX(g, x + 35, base + 18, String(hs[i]), {"text-anchor": "middle", fill: "#0b0f14", "font-size": 12});
    labs.push(v);
    els.push([TX(g, x + 35, base + 22, "X = " + xs[i], {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.15 + i * 0.08]);
    els.push([TX(g, x + 35, base + 42, "step " + (i + 1), {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.15 + i * 0.08]);
  }
  els.push([box(g, 640, 150, 260, 120, "#161d26", C.line), 0.55]);
  els.push([TX(g, 660, 180, "Ht = Vt-1", {"text-anchor": "start", fill: C.sub, "font-size": 12}), 0.58]);
  els.push([TX(g, 660, 200, "   + k(a)(-(Vt-1 - Vreset)", {"text-anchor": "start", fill: C.sub, "font-size": 12}), 0.62]);
  els.push([TX(g, 660, 220, "   + Xt)", {"text-anchor": "start", fill: C.sub, "font-size": 12}), 0.66]);
  els.push([TX(g, 660, 250, "k = 0.5  (tau = 2)", {"text-anchor": "start", fill: C.orange, "font-size": 12}), 0.7]);
  els.push([chip(g, 640, 300, 260, "Vreset = 0: after a spike, back to zero", C.blue), 0.75]);
  const spark = TX(g, 535, 150, "SPIKE!", {"text-anchor": "middle", fill: C.red, "font-size": 16});
  els.push([spark, 0.85]);
  els.push([TX(g, 350, 480, "the leak never fully erases history - that stacking span is exactly what tau controls", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.9]);
  return { update: function (t) {
    for (let i = 0; i < 4; i++) {
      const r = ramp(t, 0.2 + i * 0.12, 0.2);
      const h = scale * hs[i] * r;
      bars[i].setAttribute("height", h);
      bars[i].setAttribute("y", base - h);
      labs[i].setAttribute("y", base - h + 18);
    }
    spark.setAttribute("opacity", ramp(t, 0.85, 0.1));
    return {};
  } };
});

step("PLIF: one sigmoid makes tau trainable", "tau = 1/k(a) with k(a) = sigmoid(a) is always > 1, so the recursion can never blow up", function (g) {
  const els = [];
  const anims = [];
  els.push([box(g, 80, 150, 400, 170, "#161d26", C.line), 0.05]);
  els.push([TX(g, 100, 182, "PLIF update (Eq. 6)", {"text-anchor": "start", fill: C.sub, "font-size": 13}), 0.08]);
  els.push([TX(g, 100, 212, "Ht = Vt-1 + k(a)(-(Vt-1 - Vreset) + Xt)", {"text-anchor": "start", fill: C.ink, "font-size": 13}), 0.12]);
  els.push([TX(g, 100, 246, "tau = 1 / k(a)", {"text-anchor": "start", fill: C.teal, "font-size": 14}), 0.18]);
  els.push([TX(g, 100, 282, "only a is learned; tau follows it", {"text-anchor": "start", fill: C.dim, "font-size": 11}), 0.24]);
  els.push([harrow(g, 492, 235, 42, C.sub), 0.3]);
  els.push([hline(g, 560, 420, 900, 420, C.line, 1.5), 0.32]);
  els.push([S("line", {x1: 560, y1: 420, x2: 560, y2: 150, stroke: C.line, "stroke-width": 1.5}, g), 0.32]);
  const sg = curve(g, "M 575 410 C 660 408, 690 330, 730 300 C 775 265, 800 195, 885 185", C.teal);
  anims.push([sg, 0.38]);
  els.push([dash(g, 560, 190, 900, 190, C.dim), 0.5]);
  els.push([TX(g, 730, 178, "k(a) < 1  ->  tau > 1", {"text-anchor": "middle", fill: C.teal, "font-size": 11}), 0.55]);
  els.push([TX(g, 600, 350, "sigmoid(a)", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.55]);
  els.push([TX(g, 730, 445, "the raw parameter a", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.58]);
  els.push([chip(g, 560, 465, 340, "gradients still flow to a through the sigmoid", C.blue), 0.65]);
  els.push([box(g, 80, 350, 400, 120, "#22161c", C.red), 0.72]);
  els.push([TX(g, 100, 382, "why not just train 1/tau directly?", {"text-anchor": "start", fill: C.red, "font-size": 12}), 0.75]);
  els.push([TX(g, 100, 410, "LIF exposes 1/tau: training can push tau < 1,", {"text-anchor": "start", fill: C.sub, "font-size": 11}), 0.79]);
  els.push([TX(g, 100, 430, "and the charge-recursion explodes (Table 4).", {"text-anchor": "start", fill: C.sub, "font-size": 11}), 0.83]);
  return { update: function (t) {
    for (const a of anims) {
      const r = ramp(t, a[1], 0.35);
      a[0][0].setAttribute("stroke-dashoffset", a[0][1] * (1 - r));
    }
    return {};
  } };
});

step("Every layer learns its own tau", "Fig. 7: starts of 2 or 16 gather together; layers behind the FC layer grow tau toward infinity", function (g) {
  const els = [];
  const anims = [];
  els.push([chip(g, 250, 100, 170, "init tau0 = 2", C.blue), 0.05]);
  els.push([chip(g, 450, 100, 180, "init tau0 = 16", C.orange), 0.07]);
  const px = [100, 310, 520, 730];
  const titles = ["tau(0): front", "tau(1)", "tau(4): after FC", "tau(6): after FC"];
  const paths = [
    ["M " + 115 + " 240 C 160 268, 200 276, 270 279", "M 115 172 C 165 242, 210 273, 270 276"],
    ["M 325 244 C 370 268, 410 276, 480 279", "M 325 180 C 375 246, 420 274, 480 276"],
    ["M 535 276 C 590 256, 640 226, 690 206", "M 535 256 C 590 226, 640 192, 690 172"],
    ["M 745 279 C 800 240, 855 196, 895 170", "M 745 262 C 800 226, 850 186, 895 162"]
  ];
  for (let i = 0; i < 4; i++) {
    els.push([TX(g, px[i] + 90, 140, titles[i], {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.1 + i * 0.04]);
    els.push([box(g, px[i], 150, 180, 140, "#161d26", C.line), 0.1 + i * 0.04]);
    els.push([hline(g, px[i], 282, px[i] + 180, 282, C.line, 1.5), 0.12 + i * 0.04]);
    const c1 = curve(g, paths[i][0], C.blue, 2);
    const c2 = curve(g, paths[i][1], C.orange, 2);
    anims.push([c1, 0.25 + i * 0.1], [c2, 0.3 + i * 0.1]);
    els.push([TX(g, px[i] + 90, 312, "training steps", {"text-anchor": "middle", fill: C.dim, "font-size": 9}), 0.3 + i * 0.1]);
  }
  els.push([chip(g, 100, 350, 360, "conv layers: any init -> the same small tau", C.teal), 0.72]);
  els.push([chip(g, 490, 350, 380, "behind FC: 1/tau -> 0, neurons turn non-leaky", C.teal), 0.76]);
  els.push([TX(g, 485, 415, "robust to the initial value: PLIF neurons find their own memory span", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.82]);
  return { update: function (t) {
    for (const a of anims) {
      const r = ramp(t, a[1], 0.35);
      a[0][0].setAttribute("stroke-dashoffset", a[0][1] * (1 - r));
    }
    return {};
  } };
});

step("Bad tau init: LIF collapses, PLIF recovers", "Table 4: initialize every layer at tau = 16 - LIF drops to 47.50% on CIFAR-10, PLIF keeps 93.23%", function (g) {
  const els = [];
  const groups = [
    {x: 200, name: "CIFAR-10", lif: 47.50, plif: 93.23},
    {x: 480, name: "CIFAR10-DVS", lif: 62.40, plif: 70.50},
    {x: 760, name: "DVS128 Gesture", lif: 76.74, plif: 92.01}
  ];
  const base = 440, scale = 3.1;
  els.push([chip(g, 300, 100, 170, "LIF (tau = 16)", C.red), 0.05]);
  els.push([chip(g, 500, 100, 180, "PLIF (tau0 = 16)", C.teal), 0.07]);
  const bars = [], labs = [];
  for (let i = 0; i < 3; i++) {
    const gr = groups[i];
    const r1 = S("rect", {x: gr.x - 88, y: base, width: 80, height: 0, rx: 4, fill: C.red}, g);
    const r2 = S("rect", {x: gr.x + 8, y: base, width: 80, height: 0, rx: 4, fill: C.teal}, g);
    bars.push(r1, r2);
    const l1 = TX(g, gr.x - 48, base - 8, gr.lif.toFixed(1), {"text-anchor": "middle", fill: C.red, "font-size": 12});
    const l2 = TX(g, gr.x + 48, base - 8, gr.plif.toFixed(1), {"text-anchor": "middle", fill: C.teal, "font-size": 12});
    labs.push(l1, l2);
    els.push([TX(g, gr.x, base + 24, gr.name, {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.15 + i * 0.05]);
  }
  els.push([hline(g, 80, base, 900, base, C.line, 1.5), 0.1]);
  els.push([TX(g, 490, 490, "same bad initialization - PLIF still learns, LIF never recovers", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.75]);
  return { update: function (t) {
    const vals = [groups[0].lif, groups[0].plif, groups[1].lif, groups[1].plif, groups[2].lif, groups[2].plif];
    const xs = [112, 208, 392, 488, 672, 768];
    for (let i = 0; i < 6; i++) {
      const r = ramp(t, 0.2 + i * 0.07, 0.22);
      const h = scale * vals[i] * r;
      bars[i].setAttribute("height", h);
      bars[i].setAttribute("y", base - h);
      bars[i].setAttribute("x", xs[i]);
      labs[i].setAttribute("y", base - h - 8);
      labs[i].setAttribute("x", xs[i] + 40);
    }
    return {};
  } };
});

step("Headline: best or near-best on all six datasets", "Table 2: PLIF + spike max-pooling with only 8-20 inference time-steps", function (g) {
  const els = [];
  const vals = [99.72, 94.38, 93.50, 99.61, 74.80, 97.57];
  const names = ["MNIST", "Fashion-MNIST", "CIFAR-10", "N-MNIST", "CIFAR10-DVS", "DVS128"];
  const ts = ["T = 8", "T = 8", "T = 8", "T = 10", "T = 20", "T = 20"];
  const base = 440, scale = 2.6;
  els.push([TX(g, 490, 112, "test accuracy (%) vs the best prior method", {"text-anchor": "middle", fill: C.ink, "font-size": 16}), 0.05]);
  els.push([hline(g, 90, base, 900, base, C.line, 1.5), 0.1]);
  const bars = [], labs = [];
  for (let i = 0; i < 6; i++) {
    const x = 128 + i * 128;
    const r = S("rect", {x: x, y: base, width: 92, height: 0, rx: 4, fill: C.teal}, g);
    bars.push(r);
    const v = TX(g, x + 46, base + 22, vals[i].toFixed(2), {"text-anchor": "middle", fill: "#0b0f14", "font-size": 12});
    labs.push(v);
    els.push([TX(g, x + 46, base + 22, names[i], {"text-anchor": "middle", fill: C.sub, "font-size": 10}), 0.15 + i * 0.04]);
    els.push([TX(g, x + 46, base + 40, ts[i], {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.15 + i * 0.04]);
  }
  els.push([TX(g, 490, 142, "CIFAR-10: 93.50 vs prior best 93.63 with 256x fewer time-steps", {"text-anchor": "middle", fill: C.orange, "font-size": 12}), 0.75]);
  els.push([TX(g, 490, 166, "CIFAR10-DVS: 74.80 vs 60.50 prior best - +14.3 points", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.8]);
  return { update: function (t) {
    for (let i = 0; i < 6; i++) {
      const r = ramp(t, 0.15 + i * 0.08, 0.25);
      const h = scale * vals[i] * r;
      bars[i].setAttribute("height", h);
      bars[i].setAttribute("y", base - h);
      labs[i].setAttribute("y", base - h + 20);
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
    TX(svg, 40, 54, "PLIF: A Learnable Membrane Time Constant for SNNs", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Let every layer pick its own memory span - trained, not tuned. ICCV 2021", { "font-size": 17, fill: C.sub });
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