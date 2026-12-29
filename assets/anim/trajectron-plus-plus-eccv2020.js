/* Trajectron++: Forecasting with Physics — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/trajectron-plus-plus-eccv2020.js"></script>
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

step("Step 1: the scene is a directed graph - agents see different ranges", "Nodes are agents; an edge points from i to j when j can perceive i", function (g) {
  const els = [];
  els.push([box(g, 60, 120, 380, 300, "#161d26", C.line), 0.05]);
  els.push([box(g, 60, 250, 380, 44, "#232c37", C.line), 0.08]);
  els.push([TX(g, 250, 150, "crosswalk scene", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.1]);
  const car = dot(g, 130, 272, 14, C.blue);
  els.push([car, 0.15]);
  els.push([TX(g, 130, 310, "Car", {"text-anchor": "middle", fill: C.blue, "font-size": 11}), 0.18]);
  const peds = [];
  for (let i = 0; i < 4; i++) { peds.push(dot(g, 220 + i * 40, 272, 8, C.teal)); }
  els.push([peds, 0.22]);
  els.push([TX(g, 280, 310, "Pedestrians", {"text-anchor": "middle", fill: C.teal, "font-size": 11}), 0.25]);
  const bus = dot(g, 390, 272, 16, C.orange);
  els.push([bus, 0.28]);
  els.push([TX(g, 390, 310, "Bus", {"text-anchor": "middle", fill: C.orange, "font-size": 11}), 0.31]);
  const e1 = hline(g, 150, 264, 205, 264, C.dim, 1.5);
  const e2 = hline(g, 200, 284, 152, 284, C.dim, 1.5);
  els.push([[e1, e2], 0.36]);
  els.push([TX(g, 178, 240, "both ways:", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.4]);
  els.push([TX(g, 178, 224, "short range", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.43]);
  els.push([box(g, 500, 120, 400, 300, "#1d242e", C.teal), 0.48]);
  els.push([TX(g, 700, 150, "edge rule: dist(i,j) within d of j", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.52]);
  els.push([TX(g, 700, 200, "directed because influence is asymmetric:", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.56]);
  els.push([TX(g, 700, 224, "a driver sees far ahead of", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.6]);
  els.push([TX(g, 700, 248, "a sidewalk pedestrian", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.64]);
  els.push([chip(g, 540, 280, 320, "no complete scene graph needed", C.teal), 0.68]);
  els.push([chip(g, 540, 320, 320, "each class carries its own range", C.blue), 0.72]);
  els.push([TX(g, 480, 452, "who influences whom, right now", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.8]);
  return { update: function (t) {
    car.setAttribute("r", 4 + 10 * ramp(t, 0.15, 0.1));
    for (const p of peds) p.setAttribute("r", 8 * ramp(t, 0.22, 0.08));
    bus.setAttribute("r", 16 * ramp(t, 0.28, 0.1));
    e1.setAttribute("x2", 150 + 55 * ramp(t, 0.36, 0.12));
    e2.setAttribute("x1", 200 - 48 * ramp(t, 0.36, 0.12));
  } };
});

step("Step 2: every agent gets one backbone vector", "History LSTM + neighbor influence + map CNN + ego plan", function (g) {
  const els = [];
  const col1 = box(g, 50, 130, 190, 60, "#242c38", C.line);
  els.push([col1, 0.05]);
  els.push([TX(g, 145, 155, "history: 8 steps", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.08]);
  els.push([TX(g, 145, 175, "node LSTM (32)", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.11]);
  const col2 = box(g, 50, 210, 190, 60, "#242c38", C.line);
  els.push([col2, 0.16]);
  els.push([TX(g, 145, 235, "same-class neighbor sum", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.19]);
  els.push([TX(g, 145, 255, "edge LSTM (8) + attention", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.22]);
  const col3 = box(g, 50, 290, 190, 60, "#242c38", C.line);
  els.push([col3, 0.27]);
  els.push([TX(g, 145, 315, "HD map crop (CNN)", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.3]);
  els.push([TX(g, 145, 335, "4 layers, rotated", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.33]);
  const col4 = box(g, 50, 370, 190, 60, "#242c38", C.line);
  els.push([col4, 0.36]);
  els.push([TX(g, 145, 395, "ego future plan", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.39]);
  els.push([TX(g, 145, 415, "BiLSTM (32)", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.42]);
  const a0 = hline(g, 245, 165, 328, 262, C.dim, 2);
  const a1 = harrow(g, 250, 250, 60, C.dim);
  const a2 = harrow(g, 250, 320, 60, C.dim);
  const a3 = harrow(g, 250, 400, 60, C.dim);
  els.push([[a0, a1, a2, a3], 0.48]);
  const bb = box(g, 330, 230, 130, 110, "#141b23", C.teal);
  els.push([bb, 0.52]);
  els.push([TX(g, 395, 280, "backbone", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.55]);
  els.push([TX(g, 395, 300, "e_x", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.58]);
  const a4 = harrow(g, 470, 285, 60, C.teal);
  els.push([a4, 0.62]);
  const dec = box(g, 550, 250, 150, 70, "#242c38", C.line);
  els.push([dec, 0.66]);
  els.push([TX(g, 625, 280, "mode + GRU head", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.69]);
  els.push([TX(g, 625, 300, "(next scene)", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.72]);
  els.push([chip(g, 50, 460, 380, "new sensor = one more encoder, no rearchitecting", C.blue), 0.78]);
  return { update: function (t) {
    a1[0].setAttribute("x2", 250 + 60 * ramp(t, 0.48, 0.12));
    a2[0].setAttribute("x2", 250 + 60 * ramp(t, 0.48, 0.12));
    a3[0].setAttribute("x2", 250 + 60 * ramp(t, 0.48, 0.12));
    a4[0].setAttribute("x2", 470 + 60 * ramp(t, 0.62, 0.12));
  } };
});
step("Step 3: sample a behavior mode, decode Gaussian controls", "25 discrete modes; the prior does the sampling at test time", function (g) {
  const els = [];
  els.push([TX(g, 200, 130, "prior p(z | x) over 25 modes", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.05]);
  const bars = [];
  const probs = [0.9, 0.55, 0.35, 0.5, 0.15, 0.1, 0.08, 0.2];
  const names = ["cross", "left", "right", "wait", "slow", "...", "...", "back"];
  const base = 330, maxh = 170;
  for (let i = 0; i < 8; i++) {
    const b = S("rect", {x: 80 + i * 32, y: base, width: 22, height: 0, fill: i < 4 ? C.teal : C.dim, rx: 3}, g);
    bars.push([b, probs[i]]);
    const lb = TX(g, 91 + i * 32, base + 16, names[i], {"text-anchor": "middle", fill: C.sub, "font-size": 10});
    els.push([lb, 0.2]);
  }
  hline(g, 70, base, 350, base, C.line, 1.5);
  els.push([[bars.map(function (b) { return b[0]; })], 0.15]);
  els.push([TX(g, 210, 380, "cross / left / right get the mass", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.28]);
  const a1 = harrow(g, 380, 240, 50, C.teal);
  els.push([a1, 0.34]);
  els.push([chip(g, 450, 225, 140, "sample z (discrete)", C.teal), 0.38]);
  const dec = box(g, 450, 280, 200, 80, "#242c38", C.line);
  els.push([dec, 0.44]);
  els.push([TX(g, 550, 310, "GRU decoder (128)", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.47]);
  els.push([TX(g, 550, 332, "Gaussian over u(t)", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.5]);
  const a2 = harrow(g, 660, 320, 50, C.orange);
  els.push([a2, 0.56]);
  const out = box(g, 730, 280, 180, 80, "#141b23", C.orange);
  els.push([out, 0.6]);
  els.push([TX(g, 820, 310, "controls per step", {"text-anchor": "middle", fill: C.orange, "font-size": 12}), 0.63]);
  els.push([TX(g, 820, 332, "accel, steer rate", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.66]);
  els.push([chip(g, 450, 130, 460, "InfoVAE: likelihood - beta KL + alpha info", C.blue), 0.7]);
  els.push([chip(g, 450, 170, 460, "25 atoms: likelihood summed exactly, no Gumbel", C.blue), 0.74]);
  els.push([TX(g, 700, 452, "modes are names you can inspect after training", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.8]);
  return { update: function (t) {
    for (let i = 0; i < bars.length; i++) {
      const h = maxh * bars[i][1] * ramp(t, 0.15 + i * 0.02, 0.15);
      bars[i][0].setAttribute("height", h);
      bars[i][0].setAttribute("y", base - h);
    }
    a1[0].setAttribute("x2", 380 + 50 * ramp(t, 0.34, 0.1));
    a2[0].setAttribute("x2", 660 + 50 * ramp(t, 0.56, 0.1));
  } };
});

step("Step 4: integrate dynamics - the physics keeps samples honest", "Single integrator for pedestrians, linearized unicycle for cars", function (g) {
  const els = [];
  els.push([box(g, 50, 130, 400, 220, "#1d242e", C.teal), 0.05]);
  els.push([TX(g, 250, 158, "pedestrian: single integrator", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.08]);
  els.push([TX(g, 250, 195, "mu_p(t+1) = mu_p(t) + mu_u(t) dt", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.12]);
  els.push([TX(g, 250, 225, "Gaussian velocity -> Gaussian position", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.16]);
  els.push([TX(g, 250, 245, "means and covariance propagate analytically", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.2]);
  els.push([chip(g, 80, 280, 340, "1 s: 0.18 m FDE -> 0.07 m with dynamics", C.teal), 0.26]);
  els.push([box(g, 510, 130, 400, 220, "#1d242e", C.orange), 0.32]);
  els.push([TX(g, 710, 158, "vehicle: dynamically-extended unicycle", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.35]);
  els.push([TX(g, 710, 195, "non-holonomic: no strafing, no spinning", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.38]);
  els.push([TX(g, 710, 220, "linearize about mean state + control,", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.41]);
  els.push([TX(g, 710, 240, "closed-form Gaussian propagation", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.44]);
  els.push([chip(g, 540, 280, 340, "no wheelbase or steer angle estimated", C.orange), 0.47]);
  const lane = box(g, 50, 380, 860, 70, "#161d26", C.line);
  els.push([lane, 0.55]);
  const bad = hline(g, 90, 430, 290, 395, C.red, 2.5);
  els.push([bad, 0.6]);
  els.push([TX(g, 190, 462, "raw sample: cuts the corner", {"text-anchor": "middle", fill: C.red, "font-size": 11}), 0.64]);
  const good = hline(g, 480, 430, 680, 430, C.teal, 2.5);
  els.push([good, 0.7]);
  els.push([TX(g, 580, 462, "integrated sample: stays on lane", {"text-anchor": "middle", fill: C.teal, "font-size": 11}), 0.74]);
  els.push([TX(g, 830, 415, "sampling lives only", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.78]);
  els.push([TX(g, 830, 432, "in the output head", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.81]);
  return { update: function (t) {
    bad.setAttribute("x2", 90 + 200 * ramp(t, 0.6, 0.15));
    bad.setAttribute("y2", 430 - 35 * ramp(t, 0.6, 0.15));
    good.setAttribute("x2", 480 + 200 * ramp(t, 0.7, 0.15));
  } };
});

step("Step 5: four output configurations, one model", "From the deterministic ML point to the full distribution", function (g) {
  const els = [];
  const rows = [
    ["Most Likely", "modes of prior and decoder; one deterministic path", C.blue],
    ["z_mode", "top mode, trajectory y sampled under it", C.blue],
    ["Full", "both z and y sampled - the generative output", C.teal],
    ["Distribution", "analytic mixture sum over all 25 modes", C.orange],
  ];
  for (let i = 0; i < 4; i++) {
    const y = 140 + i * 72;
    els.push([box(g, 60, y, 220, 52, "#242c38", rows[i][2]), 0.06 + i * 0.06]);
    els.push([TX(g, 170, y + 32, rows[i][0], {"text-anchor": "middle", fill: rows[i][2], "font-size": 13}), 0.09 + i * 0.06]);
    els.push([TX(g, 310, y + 32, rows[i][1], {"text-anchor": "start", fill: C.sub, "font-size": 12}), 0.12 + i * 0.06]);
  }
  els.push([chip(g, 60, 452, 560, "ETH/UCY: velocity-trained ML; nuScenes: dynamics + map + robot plan", C.teal), 0.42]);
  els.push([TX(g, 780, 200, "same backbone,", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.5]);
  els.push([TX(g, 780, 220, "four readouts", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.53]);
  return { update: function (t) {} };
});

step("Step 6: headline - best-of-20 FDE on ETH/UCY, metres", "Ours (Full) 0.41 m vs Trajectron 0.92 m - 55-60 pct lower", function (g) {
  const els = [];
  const base = 440, scale = 170;
  const bars = [];
  const data = [["S-GAN", 1.18, C.dim], ["SoPhie", 1.15, C.dim], ["MATF", 0.90, C.dim], ["Trajectron", 0.92, C.dim], ["Ours", 0.41, C.teal]];
  for (let i = 0; i < data.length; i++) {
    const x = 110 + i * 130;
    const b = S("rect", {x: x, y: base, width: 70, height: 0, fill: data[i][2], rx: 4}, g);
    bars.push([b, data[i][1]]);
    const lb = TX(g, x + 35, base + 20, data[i][0], {"text-anchor": "middle", fill: data[i][2] === C.teal ? C.teal : C.sub, "font-size": 12});
    els.push([lb, 0.15]);
    const vl = TX(g, x + 35, base - 8, data[i][1].toFixed(2), {"text-anchor": "middle", fill: C.ink, "font-size": 12});
    els.push([vl, 0.5]);
  }
  hline(g, 80, base, 780, base, C.line, 1.5);
  els.push([[bars.map(function (b) { return b[0]; })], 0.15]);
  els.push([chip(g, 560, 120, 340, "avg FDE over all 5 scenes, metres", C.sub), 0.6]);
  els.push([chip(g, 80, 120, 440, "Best of 20 samples per timestep", C.teal), 0.65]);
  els.push([chip(g, 80, 160, 440, "55-60 pct lower average errors than SOTA", C.teal), 0.7]);
  els.push([chip(g, 560, 160, 340, "KDE NLL: -1.14 vs Trajectron 1.79", C.blue), 0.75]);
  els.push([TX(g, 430, 500, "ADE 0.19 m, NLL -1.14, and under 1.2 s per horizon on a laptop CPU", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.8]);
  return { update: function (t) {
    for (let i = 0; i < bars.length; i++) {
      const h = scale * bars[i][1] * ramp(t, 0.2 + i * 0.08, 0.2);
      bars[i][0].setAttribute("height", h);
      bars[i][0].setAttribute("y", base - h);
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
    TX(svg, 40, 54, "Trajectron++: Forecasting with Physics", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Graph + latent modes + dynamics integration - ECCV 2020", { "font-size": 17, fill: C.sub });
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