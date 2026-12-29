/* DMDR: Distillation Meets Reinforcement Learning — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/dmdr-eccv2026.js"></script>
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

step("Step 1: distill and RL usually fight each other", "The usual pipeline: make the model fast first, align it later - and that breaks", function (g) {
  const els = [];
  els.push([box(g, 60, 130, 260, 250, "#161d26", C.line), 0.05]);
  els.push([TX(g, 190, 162, "Teacher: 50-step diffusion", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.1]);
  els.push([TX(g, 190, 190, "full quality, ~9.24s per image", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.15]);
  const ticks = [];
  for (let i = 0; i < 20; i++) ticks.push(hline(g, 82 + i * 11, 225, 82 + i * 11, 245, C.blue, 2));
  els.push([ticks, 0.22]);
  const c1 = chip(g, 85, 290, 210, "quality is great, speed is not", C.orange);
  els.push([c1, 0.35]);
  els.push([box(g, 350, 130, 260, 250, "#161d26", C.line), 0.42]);
  els.push([TX(g, 480, 162, "The usual chain", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.46]);
  els.push([TX(g, 480, 197, "distill: 50 steps  ->  4 steps", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.5]);
  els.push([TX(g, 480, 222, "then run RL on the student", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.55]);
  const c2 = chip(g, 372, 260, 216, "RL breaks the few-step student", C.red);
  els.push([c2, 0.62]);
  els.push([TX(g, 480, 325, "prompt following collapses", {"text-anchor": "middle", fill: C.red, "font-size": 11}), 0.68]);
  els.push([box(g, 640, 130, 260, 250, "#161d26", C.teal), 0.74]);
  els.push([TX(g, 770, 162, "DMDR: one joint pipeline", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.78]);
  els.push([TX(g, 770, 197, "one objective, both goals", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.82]);
  const c3 = chip(g, 665, 240, 210, "DMD loss + RL loss together", C.teal);
  els.push([c3, 0.86]);
  els.push([TX(g, 770, 305, "student keeps teacher quality", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.9]);
  els.push([TX(g, 480, 430, "the sequential order is the bug - not RL itself", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.94]);
  return { update: function (t) { return {}; } };
});

step("Step 2: why sequential RL fails", "Training reward keeps rising while true quality stalls and collapses", function (g) {
  const els = [];
  els.push([box(g, 60, 120, 400, 280, "#161d26", C.line), 0.05]);
  els.push([TX(g, 260, 148, "sequential: RL only", {"text-anchor": "middle", fill: C.red, "font-size": 13}), 0.1]);
  els.push([hline(g, 100, 360, 430, 360, C.dim, 1.5), 0.12]);
  els.push([hline(g, 100, 360, 100, 175, C.dim, 1.5), 0.12]);
  const pTrain = S("path", {d: "M 100 355 C 180 345, 260 300, 420 195", stroke: C.red, "stroke-width": 2.5, fill: "none"}, g);
  const pTest = S("path", {d: "M 100 355 C 170 320, 250 275, 420 265", stroke: C.blue, "stroke-width": 2.5, fill: "none"}, g);
  const l1 = pTrain.getTotalLength(); const l2 = pTest.getTotalLength();
  pTrain.setAttribute("stroke-dasharray", l1); pTest.setAttribute("stroke-dasharray", l2);
  els.push([TX(g, 300, 210, "training reward", {fill: C.red, "font-size": 11}), 0.4]);
  els.push([TX(g, 290, 300, "true quality plateaus", {fill: C.blue, "font-size": 11}), 0.5]);
  els.push([TX(g, 260, 388, "training steps", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.15]);
  els.push([box(g, 500, 120, 400, 280, "#161d26", C.teal), 0.58]);
  els.push([TX(g, 700, 148, "joint: DMD + RL", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.62]);
  els.push([hline(g, 540, 360, 870, 360, C.dim, 1.5), 0.64]);
  els.push([hline(g, 540, 360, 540, 175, C.dim, 1.5), 0.64]);
  const q1 = S("path", {d: "M 540 355 C 620 340, 700 290, 860 200", stroke: C.orange, "stroke-width": 2.5, fill: "none"}, g);
  const q2 = S("path", {d: "M 540 355 C 615 330, 695 280, 860 240", stroke: C.teal, "stroke-width": 2.5, fill: "none"}, g);
  const l3 = q1.getTotalLength(); const l4 = q2.getTotalLength();
  q1.setAttribute("stroke-dasharray", l3); q2.setAttribute("stroke-dasharray", l4);
  els.push([TX(g, 730, 215, "reward", {fill: C.orange, "font-size": 11}), 0.8]);
  els.push([TX(g, 720, 300, "prompt following", {fill: C.teal, "font-size": 11}), 0.85]);
  els.push([chip(g, 130, 435, 300, "no leash: the model games the reward", C.red), 0.9]);
  els.push([chip(g, 570, 435, 280, "DMD pulls ascent back to the manifold", C.teal), 0.94]);
  return { update: function (t) {
    pTrain.setAttribute("stroke-dashoffset", l1 * (1 - ramp(t, 0.16, 0.3)));
    pTest.setAttribute("stroke-dashoffset", l2 * (1 - ramp(t, 0.26, 0.3)));
    q1.setAttribute("stroke-dashoffset", l3 * (1 - ramp(t, 0.66, 0.24)));
    q2.setAttribute("stroke-dashoffset", l4 * (1 - ramp(t, 0.74, 0.24)));
    return {};
  } };
});
step("Step 3: Stage 1 - warm up with a reward-weighted gradient", "RT-DM scores whole 4-step rollouts, then two bridges fix the cold start", function (g) {
  const els = [];
  els.push([box(g, 60, 120, 270, 280, "#161d26", C.line), 0.05]);
  els.push([TX(g, 195, 150, "RT-DM weighting", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.1]);
  els.push([TX(g, 195, 178, "each rollout gets a score", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.15]);
  const w1 = chip(g, 85, 200, 220, "R = exp(r(x) / beta)", C.orange);
  els.push([w1, 0.2]);
  els.push([TX(g, 195, 250, "scores the whole 4-step", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.3]);
  els.push([TX(g, 195, 270, "rollout, no backprop", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.34]);
  els.push([TX(g, 195, 290, "through the denoiser", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.38]);
  const bars1 = [];
  const vals1 = [0.3, 0.55, 0.8, 0.6];
  for (let i = 0; i < 4; i++) {
    const b = box(g, 92 + i * 56, 340, 34, 40, "#141b23", C.teal);
    bars1.push(b);
    els.push([b, 0.42 + i * 0.03]);
  }
  els.push([TX(g, 195, 388, "high-reward rollouts weighted more", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.55]);
  els.push([box(g, 350, 120, 270, 280, "#161d26", C.line), 0.6]);
  els.push([TX(g, 485, 150, "DynaDG bridge", {"text-anchor": "middle", fill: C.blue, "font-size": 13}), 0.64]);
  els.push([TX(g, 485, 178, "cold student vs teacher gap", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.68]);
  const blobFake = dot(g, 410, 260, 34, "none");
  blobFake.setAttribute("stroke", C.red); blobFake.setAttribute("stroke-width", "1.5");
  const blobReal = dot(g, 560, 260, 34, "none");
  blobReal.setAttribute("stroke", C.teal); blobReal.setAttribute("stroke-width", "1.5");
  const walker = dot(g, 410, 260, 7, C.blue);
  const ar = harrow(g, 450, 260, 70, C.sub);
  els.push([[blobFake, blobReal, ar, walker], 0.72]);
  els.push([TX(g, 410, 320, "student dist", {"text-anchor": "middle", fill: C.red, "font-size": 10}), 0.76]);
  els.push([TX(g, 560, 320, "teacher dist", {"text-anchor": "middle", fill: C.teal, "font-size": 10}), 0.78]);
  const w2 = chip(g, 375, 345, 220, "trainable LoRA, annealed off", C.blue);
  els.push([w2, 0.84]);
  els.push([box(g, 640, 120, 260, 280, "#161d26", C.line), 0.86]);
  els.push([TX(g, 770, 150, "DynaRS renoise", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.88]);
  els.push([TX(g, 770, 180, "early: renoise to high noise", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.9]);
  els.push([TX(g, 770, 202, "late: anneal to uniform", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.92]);
  const bars2 = [];
  for (let i = 0; i < 6; i++) {
    const b = box(g, 668 + i * 36, 340, 24, 40, "#141b23", C.orange);
    bars2.push(b);
    els.push([b, 0.92]);
  }
  els.push([TX(g, 770, 388, "noise bias starts high, then evens out", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.94]);
  els.push([TX(g, 480, 445, "both bridges anneal to zero - by Stage 2 the model is on its own", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.96]);
  return { update: function (t) {
    const k = ramp(t, 0.42, 0.2);
    for (let i = 0; i < 4; i++) {
      const h = 40 * vals1[i] * (i === 2 ? k : 1);
      bars1[i].setAttribute("height", h);
      bars1[i].setAttribute("y", 370 - h);
    }
    const kb = ramp(t, 0.74, 0.2);
    walker.setAttribute("cx", 410 + 150 * kb);
    for (let i = 0; i < 6; i++) {
      const h = 40 * (1 - i * 0.16);
      bars2[i].setAttribute("height", h);
      bars2[i].setAttribute("y", 370 - h);
    }
    return {};
  } };
});

step("Step 4: Stage 2 - optimize DMD and RL jointly", "One loss, two forces: the reward pushes, the distillation leash projects", function (g) {
  const els = [];
  els.push([box(g, 240, 110, 480, 64, "#141b23", C.teal), 0.05]);
  els.push([TX(g, 480, 137, "L_total = L_dmd + lambda_rl * L_rl", {"text-anchor": "middle", fill: C.teal, "font-size": 15}), 0.1]);
  els.push([TX(g, 480, 160, "both terms trained together, 1.5K steps", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.15]);
  const diag1 = S("line", {x1: 400, y1: 180, x2: 310, y2: 224, stroke: C.orange, "stroke-width": 2}, g);
  const head1 = S("polygon", {points: "306,218 316,220 312,231", fill: C.orange}, g);
  els.push([[diag1, head1], 0.2]);
  const diag2 = S("line", {x1: 560, y1: 180, x2: 650, y2: 224, stroke: C.blue, "stroke-width": 2}, g);
  const head2 = S("polygon", {points: "644,220 654,218 648,231", fill: C.blue}, g);
  els.push([[diag2, head2], 0.25]);
  els.push([box(g, 120, 230, 300, 110, "#161d26", C.orange), 0.3]);
  els.push([TX(g, 270, 262, "Force 1: reward ascent", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.34]);
  els.push([TX(g, 270, 290, "RL gradient pulls images toward", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.38]);
  els.push([TX(g, 270, 310, "high-reward regions", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.42]);
  els.push([box(g, 540, 230, 300, 110, "#161d26", C.blue), 0.5]);
  els.push([TX(g, 690, 262, "Force 2: manifold projection", {"text-anchor": "middle", fill: C.blue, "font-size": 13}), 0.54]);
  els.push([TX(g, 690, 290, "DMD gradient keeps the student", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.58]);
  els.push([TX(g, 690, 310, "on the teacher output manifold", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.62]);
  const net = hline(g, 420, 285, 540, 285, C.dim, 1.5);
  els.push([net, 0.66]);
  const plug = chip(g, 350, 380, 260, "L_rl is plug-and-play: ReFL, DPO, GRPO", C.teal);
  els.push([plug, 0.74]);
  els.push([TX(g, 480, 440, "the gradient splits cleanly into push + leash", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.84]);
  return { update: function (t) { return {}; } };
});

step("Step 5: how much RL? 0.5 is the sweet spot", "DPG benchmark score vs the RL weight lambda_rl (SD3-Medium, 4-step)", function (g) {
  const els = [];
  const vals = [85.24, 85.30, 85.04, 82.48];
  const labs = ["0.1", "0.5", "1.0", "2.0"];
  const cols = [C.blue, C.teal, C.blue, C.red];
  const base = 440, scale = 8.0;
  const bars = [], vlabs = [];
  els.push([hline(g, 80, base, 880, base, C.dim, 1.5), 0.05]);
  for (let i = 0; i < 4; i++) {
    const x = 130 + i * 190;
    const b = S("rect", {x: x, y: base, width: 90, height: 0, rx: 4, fill: cols[i], "fill-opacity": "0.35", stroke: cols[i], "stroke-width": "1.5"}, g);
    bars.push(b);
    const vl = TX(g, x + 45, base - 8, vals[i].toFixed(2), {"text-anchor": "middle", fill: cols[i], "font-size": 12});
    vlabs.push(vl);
    els.push([b, 0.1 + i * 0.1]);
    els.push([vl, 0.1 + i * 0.1]);
    els.push([TX(g, x + 45, base + 24, "lambda_rl = " + labs[i], {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.12 + i * 0.1]);
  }
  els.push([TX(g, 480, 100, "DPG prompt-following score, higher is better", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.08]);
  els.push([TX(g, 480, 128, "axis starts at 80 to show the gap", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.1]);
  const peak = chip(g, 270, 300, 200, "0.5 peaks at 85.30", C.teal);
  els.push([peak, 0.62]);
  const warn = chip(g, 620, 300, 240, "2.0 collapses to 82.48", C.red);
  els.push([warn, 0.7]);
  els.push([TX(g, 480, 490, "too little RL barely helps; too much breaks composition", {"text-anchor": "middle", fill: C.dim, "font-size": 12}), 0.8]);
  return { update: function (t) {
    for (let i = 0; i < 4; i++) {
      const k = ramp(t, 0.1 + i * 0.1, 0.2);
      const h = scale * (vals[i] - 80) * k;
      bars[i].setAttribute("height", h);
      bars[i].setAttribute("y", base - h);
      vlabs[i].setAttribute("y", base - h - 8);
    }
    return {};
  } };
});

step("Step 6: the headline - 4 steps beat 50", "DPG overall score: DMDR students (teal) vs their 50-step teachers (dim)", function (g) {
  const els = [];
  const vals = [74.65, 76.48, 84.08, 85.30, 84.12, 85.33];
  const names = ["SDXL", "SDXL", "SD3-M", "SD3-M", "SD3.5-L", "SD3.5-L"];
  const who = ["teacher", "DMDR", "teacher", "DMDR", "teacher", "DMDR"];
  const cols = [C.dim, C.teal, C.dim, C.teal, C.dim, C.teal];
  const base = 440, scale = 3.6;
  const bars = [], vlabs = [];
  els.push([hline(g, 80, base, 880, base, C.dim, 1.5), 0.05]);
  for (let i = 0; i < 6; i++) {
    const x = 100 + i * 130;
    const b = S("rect", {x: x, y: base, width: 90, height: 0, rx: 4, fill: cols[i], "fill-opacity": i % 2 ? "0.4" : "0.25", stroke: cols[i], "stroke-width": "1.5"}, g);
    bars.push(b);
    const vl = TX(g, x + 45, base - 8, vals[i].toFixed(2), {"text-anchor": "middle", fill: cols[i], "font-size": 12});
    vlabs.push(vl);
    els.push([b, 0.08 + i * 0.09]);
    els.push([vl, 0.08 + i * 0.09]);
    els.push([TX(g, x + 45, base + 22, names[i], {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.1 + i * 0.09]);
    els.push([TX(g, x + 45, base + 40, who[i], {"text-anchor": "middle", fill: cols[i], "font-size": 10}), 0.12 + i * 0.09]);
  }
  const p1 = chip(g, 180, 120, 280, "the 4-step student beats its teacher", C.teal);
  els.push([p1, 0.7]);
  const p2 = chip(g, 500, 120, 300, "rollout 0.43s vs 9.24s: about 10x faster", C.orange);
  els.push([p2, 0.78]);
  els.push([TX(g, 480, 172, "distillation and alignment stop fighting - and both win", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.88]);
  return { update: function (t) {
    for (let i = 0; i < 6; i++) {
      const k = ramp(t, 0.08 + i * 0.09, 0.18);
      const h = scale * (vals[i] - 70) * k;
      bars[i].setAttribute("height", h);
      bars[i].setAttribute("y", base - h);
      vlabs[i].setAttribute("y", base - h - 8);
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
    TX(svg, 40, 54, "DMDR: Distillation Meets Reinforcement Learning", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Train the few-step student and the reward model in the same loop - ECCV 2026", { "font-size": 17, fill: C.sub });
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