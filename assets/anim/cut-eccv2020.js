/* CUT: Contrastive Learning for Image Translation — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/cut-eccv2020.js"></script>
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
function flatify(els) {
  const out = [];
  for (const e of els) { if (Array.isArray(e[0])) out.push(...flatify(e[0])); else out.push(e); }
  return out;
}

step("Step 1: the setup - keeping content without a round trip", "CycleGAN pays for content preservation twice; CUT pays once", function (g) {
  const els = [];
  els.push([box(g, 40, 110, 420, 250, "#1d242e", C.line), 0.05]);
  els.push([TX(g, 250, 136, "CycleGAN: two-sided", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.1]);
  els.push([box(g, 70, 190, 100, 46, "#242c38", C.line), 0.15]);
  els.push([TX(g, 120, 218, "horse x", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.18]);
  els.push([harrow(g, 175, 213, 60, C.orange), 0.21]);
  els.push([box(g, 245, 190, 100, 46, "#242c38", C.line), 0.24]);
  els.push([TX(g, 295, 218, "zebra y", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.27]);
  els.push([harrow(g, 350, 213, 55, C.orange), 0.3]);
  els.push([box(g, 300, 290, 100, 46, "#242c38", C.red), 0.33]);
  els.push([TX(g, 350, 318, "rev. gen", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.36]);
  els.push([hline(g, 405, 236, 405, 290, C.red, 2), 0.39]);
  els.push([hline(g, 300, 313, 250, 313, C.red, 2), 0.42]);
  els.push([TX(g, 250, 340, "cycle: x - y - x must reconstruct", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.45]);
  els.push([chip(g, 60, 370, 380, "2 generators + 2 discriminators to train", C.red), 0.5]);
  els.push([box(g, 500, 110, 420, 250, "#1d242e", C.teal), 0.55]);
  els.push([TX(g, 710, 136, "CUT: one-sided", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.58]);
  els.push([box(g, 540, 200, 110, 46, "#242c38", C.line), 0.61]);
  els.push([TX(g, 595, 228, "horse x", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.64]);
  els.push([harrow(g, 655, 223, 60, C.teal), 0.67]);
  els.push([box(g, 730, 200, 110, 46, "#242c38", C.teal), 0.7]);
  els.push([TX(g, 785, 228, "zebra y_hat", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.73]);
  els.push([TX(g, 710, 300, "content kept by a contrastive loss,", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.76]);
  els.push([TX(g, 710, 322, "not by reconstruction", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.79]);
  els.push([chip(g, 520, 370, 380, "1 generator, 1 discriminator", C.teal), 0.84]);
  els.push([chip(g, 250, 420, 460, "same speed class as CycleGAN: 40 pct faster, 31 pct lighter (Table 1)", C.blue), 0.9]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.08)); }};
});

step("Step 2: the loss is a retrieval problem", "each output patch must find its input twin", function (g) {
  const els = [];
  els.push([box(g, 60, 120, 260, 200, "#242c38", C.line), 0.05]);
  els.push([TX(g, 190, 145, "input: horse", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.08]);
  for (let i = 0; i < 6; i++) {
    const px = 80 + (i % 3) * 78, py = 165 + Math.floor(i / 3) * 72;
    els.push([box(g, px, py, 66, 60, "#2e3947", C.line), 0.12 + i * 0.02]);
  }
  els.push([box(g, 80, 165, 66, 60, "#2e3947", C.teal), 0.2]);
  els.push([TX(g, 113, 200, "head", {"text-anchor": "middle", fill: C.teal, "font-size": 11}), 0.23]);
  els.push([box(g, 236, 237, 66, 60, "#2e3947", C.orange), 0.26]);
  els.push([TX(g, 269, 270, "leg", {"text-anchor": "middle", fill: C.orange, "font-size": 11}), 0.29]);
  els.push([box(g, 158, 237, 66, 60, "#2e3947", C.orange), 0.26]);
  els.push([TX(g, 191, 270, "body", {"text-anchor": "middle", fill: C.orange, "font-size": 11}), 0.29]);
  els.push([box(g, 620, 120, 260, 200, "#242c38", C.line), 0.32]);
  els.push([TX(g, 750, 145, "generated: zebra", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.35]);
  for (let i = 0; i < 6; i++) {
    const px = 640 + (i % 3) * 78, py = 165 + Math.floor(i / 3) * 72;
    els.push([box(g, px, py, 66, 60, "#2e3947", C.line), 0.38 + i * 0.02]);
  }
  els.push([box(g, 640, 165, 66, 60, "#2e3947", C.teal), 0.46]);
  els.push([TX(g, 673, 200, "query", {"text-anchor": "middle", fill: C.teal, "font-size": 11}), 0.49]);
  els.push([hline(g, 146, 195, 636, 195, C.teal, 2.5), 0.55]);
  els.push([TX(g, 390, 182, "same location = positive", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.6]);
  els.push([TX(g, 390, 240, "everything else in the same image = negatives", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.65]);
  els.push([chip(g, 120, 360, 320, "query: zebra head patch (output)", C.teal), 0.72]);
  els.push([chip(g, 460, 360, 380, "positive: horse patch at the same spot", C.teal), 0.76]);
  els.push([chip(g, 120, 396, 720, "255 competing patches from the same horse image - legs, body, grass, sky", C.orange), 0.8]);
  els.push([chip(g, 230, 432, 500, "winning this softmax is maximizing mutual information", C.blue), 0.86]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.08)); }};
});

step("Step 3: the encoder is free - it is the generator's first half", "multilayer features, one shared embedding space", function (g) {
  const els = [];
  els.push([box(g, 50, 180, 90, 50, "#242c38", C.line), 0.05]);
  els.push([TX(g, 95, 210, "x (horse)", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.08]);
  els.push([harrow(g, 145, 205, 45, C.blue), 0.11]);
  els.push([box(g, 200, 160, 330, 90, "#1d242e", C.teal), 0.14]);
  els.push([box(g, 210, 170, 150, 70, "#242c38", C.teal), 0.17]);
  els.push([TX(g, 285, 210, "Genc (encoder)", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.2]);
  els.push([box(g, 370, 170, 150, 70, "#242c38", C.line), 0.23]);
  els.push([TX(g, 445, 210, "Gdec (decoder)", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.26]);
  for (let i = 0; i < 5; i++) {
    els.push([S("circle", {cx: 225 + i * 30, cy: 185, r: 4, fill: C.blue}, g), 0.3 + i * 0.03]);
  }
  els.push([TX(g, 285, 272, "5 taps, shallow to deep", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.45]);
  els.push([harrow(g, 535, 205, 45, C.teal), 0.48]);
  els.push([box(g, 590, 180, 100, 50, "#242c38", C.teal), 0.51]);
  els.push([TX(g, 640, 210, "y_hat", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.54]);
  els.push([hline(g, 640, 176, 640, 130, C.blue, 2), 0.58]);
  els.push([hline(g, 640, 130, 285, 130, C.blue, 2), 0.61]);
  els.push([hline(g, 285, 130, 285, 156, C.blue, 2), 0.64]);
  els.push([TX(g, 462, 118, "y_hat re-encoded by the same Genc", {"text-anchor": "middle", fill: C.blue, "font-size": 12}), 0.67]);
  els.push([box(g, 740, 160, 170, 90, "#1d242e", C.line), 0.7]);
  els.push([TX(g, 825, 185, "per layer:", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.73]);
  els.push([TX(g, 825, 207, "2-layer MLP H_l", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.76]);
  els.push([TX(g, 825, 229, "L2-normalize", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.79]);
  els.push([box(g, 740, 300, 170, 60, "#1d242e", C.orange), 0.82]);
  els.push([TX(g, 825, 325, "LSGAN", {"text-anchor": "middle", fill: C.orange, "font-size": 12}), 0.85]);
  els.push([TX(g, 825, 345, "PatchGAN judge", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.87]);
  els.push([chip(g, 60, 380, 440, "no separate encoder to train - features already exist", C.teal), 0.9]);
  els.push([chip(g, 520, 380, 400, "shallow layers: texture and edges", C.blue), 0.93]);
  els.push([chip(g, 520, 416, 400, "deep layers: whole objects", C.blue), 0.96]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.06)); }};
});
step("Step 4: one softmax per patch - InfoNCE", "similarity logits, temperature 0.07, cross-entropy", function (g) {
  const els = [];
  const cx = 200, cy = 250;
  els.push([S("circle", {cx: cx, cy: cy, r: 26, fill: "#242c38", stroke: C.teal, "stroke-width": 2}, g), 0.05]);
  els.push([TX(g, cx, cy + 4, "query", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.08]);
  const bars = [];
  const names = ["twin (pos)", "neg 1", "neg 2", "neg 3", "neg 4"];
  const sims = [0.86, 0.22, 0.31, 0.18, 0.27];
  for (let i = 0; i < 5; i++) {
    const by = 130 + i * 56;
    els.push([hline(g, cx + 30, cy, 520, by + 10, i === 0 ? C.teal : C.dim, 2), 0.15 + i * 0.05]);
    els.push([TX(g, 540, by + 14, names[i], {"fill": i === 0 ? C.teal : C.sub, "font-size": 12}), 0.2 + i * 0.05]);
    const bar = S("rect", {x: 660, y: by, width: 0, height: 20, rx: 4, fill: i === 0 ? C.teal : "#3a4654"}, g);
    bars.push([bar, i]);
    els.push([[bar, 0.3 + i * 0.06]]);
  }
  els.push([TX(g, 350, 108, "logits = cosine sim / 0.07", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.55]);
  els.push([chip(g, 560, 420, 360, "softmax must pick the twin", C.blue), 0.6]);
  els.push([chip(g, 60, 420, 440, "N = 255 negatives, summed over 5 layers x all locations", C.orange), 0.65]);
  return {update: function (t) {
    for (const e of flatify(els)) { if (e[0] !== undefined) e[0].setAttribute("opacity", ramp(t, e[1], 0.08)); }
    for (const b of bars) b[0].setAttribute("width", 220 * sims[b[1]] * ramp(t, b[1] * 0.3, 0.3));
  }};
});

step("Step 5: ablation - what actually carries the load", "layers and internal negatives are essential; identity buys stability", function (g) {
  const els = [];
  const cols = [
    {name: "CUT default", hz: "45.5", ct: "56.4", color: C.teal},
    {name: "last layer only", hz: "441.7", ct: "141.1", color: C.red},
    {name: "external negatives", hz: "60.1", ct: "389.1", color: C.red},
  ];
  for (let i = 0; i < 3; i++) {
    const x = 70 + i * 290;
    els.push([box(g, x, 120, 250, 190, "#1d242e", cols[i].color), 0.05 + i * 0.08]);
    els.push([TX(g, x + 125, 148, cols[i].name, {"text-anchor": "middle", fill: cols[i].color, "font-size": 14}), 0.1 + i * 0.08]);
    els.push([TX(g, x + 125, 190, "Horse-Zebra FID", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.15 + i * 0.08]);
    els.push([TX(g, x + 125, 222, cols[i].hz, {"text-anchor": "middle", fill: C.ink, "font-size": 26}), 0.2 + i * 0.08]);
    els.push([TX(g, x + 125, 254, "Cityscapes FID", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.25 + i * 0.08]);
    els.push([TX(g, x + 125, 286, cols[i].ct, {"text-anchor": "middle", fill: C.ink, "font-size": 26}), 0.3 + i * 0.08]);
  }
  els.push([chip(g, 130, 340, 700, "Figure 4: single layer explodes FID; dataset-wide negatives do too (qualitatively: repeated buildings)", C.blue), 0.5]);
  els.push([chip(g, 130, 376, 700, "identity loss: dropping it still scores well (FastCUT) but training wobbles and can collapse", C.orange), 0.6]);
  els.push([chip(g, 130, 412, 700, "same-image negatives spare the encoder from modeling intra-class variation", C.teal), 0.7]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.08)); }};
});

step("Step 6: headline - best FID, lower cost (Table 1)", "Horse-Zebra FID, lower is better", function (g) {
  const els = [];
  const groups = [["CycleGAN", 77.2], ["MUNIT", 133.8], ["DRIT", 140.0], ["GcGAN", 86.7], ["CUT", 45.5], ["FastCUT", 73.4]];
  const base = 440, scale = 1.45;
  els.push([hline(g, 90, base, 900, base, C.line, 1.5), 0.05]);
  const bars = [];
  for (let i = 0; i < groups.length; i++) {
    const x = 130 + i * 130;
    const isCut = groups[i][0] === "CUT", isFast = groups[i][0] === "FastCUT";
    const color = isCut ? C.teal : (isFast ? C.orange : "#3a4654");
    const bar = S("rect", {x: x, y: base, width: 54, height: 0, rx: 4, fill: color, "fill-opacity": isCut ? 1 : 0.75}, g);
    bars.push([bar, groups[i][1], 0.1 + i * 0.07]);
    els.push([TX(g, x + 27, base - groups[i][1] * scale - 8, String(groups[i][1]), {"text-anchor": "middle", fill: isCut ? C.teal : C.sub, "font-size": 13}), 0.3 + i * 0.07]);
    els.push([TX(g, x + 27, base + 20, groups[i][0], {"text-anchor": "middle", fill: isCut ? C.teal : (isFast ? C.orange : C.sub), "font-size": 12}), 0.35 + i * 0.07]);
  }
  els.push([chip(g, 230, 104, 500, "CUT 45.5 vs CycleGAN 77.2 - one-sided wins two-sided", C.teal), 0.72]);
  els.push([chip(g, 230, 140, 500, "Cat-Dog 76.2 vs 85.9   Cityscapes 56.4 vs 76.3", C.blue), 0.8]);
  els.push([chip(g, 230, 176, 500, "training: 0.24 sec/iter, 3.33 GB vs 0.40 and 4.81", C.orange), 0.87]);
  return {update: function (t) {
    for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.08));
    for (const b of bars) {
      const h = b[1] * scale * ramp(t, b[2], 0.25);
      b[0].setAttribute("height", h);
      b[0].setAttribute("y", base - h);
    }
  }};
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
    TX(svg, 40, 54, "CUT: Contrastive Learning for Image Translation", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One generator, one retrieval problem - ECCV 2020", { "font-size": 17, fill: C.sub });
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