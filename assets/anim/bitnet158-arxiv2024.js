/* BitNet b1.58 — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/bitnet158-arxiv2024.js"></script>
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

step("The problem: 16-bit weights make LLMs expensive", "FP16 means costly multiplies; every token pulls billions of weights from memory.", function (g) {
  const els = [];
  els.push([TX(g, 480, 140, "FP16 WEIGHTS: EVERY PARAMETER STORED AT 16 BITS", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.05]);
  const vals = ["1.24", "-0.31", "0.87", "-1.02", "0.44", "-0.77", "2.13", "-0.18", "0.65", "-1.41",
                "0.09", "-0.53", "1.77", "-0.86", "0.32", "-0.05", "0.98", "-1.13", "0.21", "-0.64",
                "1.05", "-0.42", "0.58", "-0.91", "0.14", "-1.27", "0.73", "-0.36", "1.48", "-0.09"];
  const x0 = 120, y0 = 165, cw = 46, ch = 28;
  for (let i = 0; i < 30; i++) {
    const r = Math.floor(i / 10), c = i % 10;
    els.push([box(g, x0 + c * cw, y0 + r * ch, cw - 4, ch - 4, "#16324a", C.blue), 0.08 + 0.005 * i]);
    els.push([TX(g, x0 + c * cw + (cw - 4) / 2, y0 + r * ch + 16, vals[i], {"text-anchor": "middle", fill: C.ink, "font-size": 10, "font-family": "monospace"}), 0.09 + 0.005 * i]);
  }
  const a0 = harrow(g, 600, 205, 46, C.line);
  els.push([a0[0], 0.32]); els.push([a0[1], 0.32]);
  els.push([chip(g, 660, 192, 220, "y = W x : multiply-add", C.red), 0.36]);
  els.push([chip(g, 120, 280, 350, "3B model: 7.89 GB of weights to read", C.orange), 0.46]);
  els.push([chip(g, 120, 320, 350, "per token: memory reads + FP16 multiplies", C.orange), 0.53]);
  els.push([chip(g, 120, 360, 350, "cost grows with every parameter added", C.dim), 0.6]);
  els.push([TX(g, 720, 275, "SERVING COSTS", {"text-anchor": "middle", fill: C.dim, "font-size": 12}), 0.64]);
  els.push([chip(g, 615, 290, 210, "latency per token", C.blue), 0.68]);
  els.push([chip(g, 615, 326, 210, "GPU memory", C.blue), 0.72]);
  els.push([chip(g, 615, 362, 210, "energy per token", C.blue), 0.76]);
  els.push([chip(g, 290, 420, 380, "quantize only after training? quality drops", C.red), 0.84]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("One scale per matrix, round to -1, 0, +1", "Absmean scaling + round + clip turns each weight into one of 3 values.", function (g) {
  const els = [];
  els.push([TX(g, 285, 145, "TOY WEIGHT ROW (illustrative)", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.05]);
  const toy = ["0.8", "-0.1", "0.4", "-1.1"];
  for (let i = 0; i < 4; i++) {
    els.push([box(g, 115 + i * 90, 165, 80, 42, "#16324a", C.blue), 0.1 + 0.04 * i]);
    els.push([TX(g, 155 + i * 90, 192, toy[i], {"text-anchor": "middle", fill: C.ink, "font-size": 15, "font-family": "monospace"}), 0.12 + 0.04 * i]);
  }
  els.push([chip(g, 115, 225, 340, "scale: γ = mean |w| = 0.6  (toy)", C.orange), 0.3]);
  const dn = hline(g, 285, 260, 285, 292, C.line, 2);
  els.push([dn, 0.4]);
  els.push([S("polygon", {points: "280,292 290,292 285,301", fill: C.line}, g), 0.4]);
  const ter = ["+1", "0", "+1", "-1"];
  const cols = [C.blue, C.dim, C.blue, C.red];
  const fills = ["#16324a", "#0e141b", "#16324a", "#3a1620"];
  for (let i = 0; i < 4; i++) {
    els.push([box(g, 115 + i * 90, 310, 80, 42, fills[i], cols[i]), 0.48 + 0.05 * i]);
    els.push([TX(g, 155 + i * 90, 337, ter[i], {"text-anchor": "middle", fill: cols[i], "font-size": 16, "font-family": "monospace"}), 0.5 + 0.05 * i]);
  }
  els.push([chip(g, 115, 370, 340, "small weights → 0: feature filtering", C.teal), 0.72]);
  els.push([chip(g, 500, 170, 360, "γ = (1/nm) · sum of |W_ij|  (absmean)", C.blue), 0.76]);
  els.push([chip(g, 500, 210, 360, "round(W / (γ + ε)), clip to [-1, 1]", C.blue), 0.81]);
  els.push([chip(g, 500, 250, 360, "3 values = 1.58 bits in binary", C.orange), 0.86]);
  els.push([chip(g, 270, 425, 420, "trained FROM SCRATCH with ternary weights", C.teal), 0.92]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("BitLinear drops into a LLaMA-alike model", "Standard blocks stay; only the linear layers become ternary.", function (g) {
  const els = [];
  els.push([box(g, 90, 150, 520, 240, "#0e141b", C.teal), 0.05]);
  els.push([TX(g, 350, 178, "LLAMA-ALIKE BLOCK (REPEATED)", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.09]);
  els.push([TX(g, 140, 240, "tokens →", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.14]);
  els.push([box(g, 180, 210, 150, 62, "#16324a", C.blue), 0.18]);
  els.push([TX(g, 255, 236, "ATTENTION", {"text-anchor": "middle", fill: C.ink, "font-size": 11}), 0.22]);
  els.push([TX(g, 255, 254, "RMSNorm + rotary", {"text-anchor": "middle", fill: C.dim, "font-size": 9}), 0.24]);
  const a1 = harrow(g, 334, 241, 34, C.line);
  els.push([a1[0], 0.28]); els.push([a1[1], 0.28]);
  els.push([box(g, 372, 210, 190, 62, "#16324a", C.blue), 0.32]);
  els.push([TX(g, 467, 236, "SwiGLU FFN", {"text-anchor": "middle", fill: C.ink, "font-size": 11}), 0.36]);
  els.push([TX(g, 467, 254, "no biases anywhere", {"text-anchor": "middle", fill: C.dim, "font-size": 9}), 0.38]);
  els.push([chip(g, 150, 292, 180, "linears → BitLinear", C.red), 0.46]);
  els.push([chip(g, 372, 292, 190, "linears → BitLinear", C.red), 0.5]);
  els.push([TX(g, 350, 350, "weights: -1, 0, +1   |   activations: 8-bit", {"text-anchor": "middle", fill: C.ink, "font-size": 11, "font-family": "monospace"}), 0.56]);
  els.push([chip(g, 640, 170, 250, "activations: 8-bit per token", C.blue), 0.62]);
  els.push([chip(g, 640, 206, 250, "symmetric: no zero-point", C.dim), 0.66]);
  els.push([chip(g, 640, 242, 250, "embedding stays FP16", C.orange), 0.7]);
  els.push([chip(g, 640, 278, 250, "1.58-bit weights + 8-bit acts", C.teal), 0.74]);
  els.push([chip(g, 250, 425, 460, "drop-in: Hugging Face, vLLM, llama.cpp", C.teal), 0.82]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("Multiplication becomes addition", "With ternary weights, a row of matmul is add, subtract, skip.", function (g) {
  const els = [];
  els.push([box(g, 80, 150, 370, 150, "#0e141b", C.red), 0.05]);
  els.push([TX(g, 265, 178, "FP16 PATH", {"text-anchor": "middle", fill: C.red, "font-size": 12}), 0.09]);
  els.push([TX(g, 265, 210, "every weight × every activation", {"text-anchor": "middle", fill: C.ink, "font-size": 11}), 0.14]);
  els.push([TX(g, 265, 234, "FP16 multiply + FP16 add", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.18]);
  els.push([TX(g, 265, 266, "multipliers are big, fast-moving silicon", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.22]);
  const ar = harrow(g, 458, 220, 42, C.line);
  els.push([ar[0], 0.28]); els.push([ar[1], 0.28]);
  els.push([box(g, 510, 150, 370, 150, "#0e141b", C.teal), 0.32]);
  els.push([TX(g, 695, 178, "TERNARY PATH", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.36]);
  const ter = ["+1", "-1", "0", "+1"];
  const cols = [C.blue, C.red, C.dim, C.blue];
  for (let i = 0; i < 4; i++) {
    els.push([box(g, 545 + i * 82, 195, 68, 34, "#141b23", cols[i]), 0.4 + 0.04 * i]);
    els.push([TX(g, 579 + i * 82, 217, ter[i], {"text-anchor": "middle", fill: cols[i], "font-size": 13, "font-family": "monospace"}), 0.42 + 0.04 * i]);
  }
  els.push([TX(g, 695, 258, "y = x₁ + x₄ - x₂   (skip the 0)", {"text-anchor": "middle", fill: C.ink, "font-size": 12, "font-family": "monospace"}), 0.6]);
  els.push([TX(g, 695, 280, "add / subtract only; accumulation in INT8", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.64]);
  els.push([chip(g, 120, 330, 340, "no multiplication left in the matmul", C.teal), 0.7]);
  els.push([chip(g, 500, 330, 340, "matmul energy: 71.4x less on 7nm*", C.orange), 0.76]);
  els.push([chip(g, 230, 400, 500, "*paper's energy model, matrix-multiply arithmetic only", C.dim), 0.84]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("Parity from 3B; savings grow with size", "Speed-up 1.67x at 1.3B to 4.10x at 70B; memory down up to 7.16x.", function (g) {
  const els = [];
  els.push([TX(g, 480, 138, "3B PERPLEXITY: BITNET 9.91 vs FP16 10.04 (LOWER IS BETTER)", {"text-anchor": "middle", fill: C.ink, "font-size": 12}), 0.05]);
  const bx = 150, by = 430, bw = 560, bh = 250;
  els.push([hline(g, bx, by, bx + bw, by, C.line, 2), 0.1]);
  els.push([hline(g, bx, by, bx, by - bh, C.line, 2), 0.1]);
  els.push([TX(g, bx + bw / 2, by + 32, "model size (100B tokens, RedPajama)", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.12]);
  const sizes = ["1.3B", "3B", "7B", "13B", "70B"];
  const xs = [bx + 40, bx + 160, bx + 280, bx + 400, bx + 520];
  for (let i = 0; i < 5; i++) {
    els.push([TX(g, xs[i], by + 16, sizes[i], {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.14 + 0.02 * i]);
  }
  const spd = [1.67, 2.71, 2.90, 3.68, 4.10];
  const mem = [2.93, 3.55, 4.40, 5.12, 7.16];
  let d1 = "", d2 = "";
  for (let i = 0; i < 5; i++) {
    d1 += (i ? " L " : "M ") + xs[i] + " " + (by - spd[i] * 45);
    d2 += (i ? " L " : "M ") + xs[i] + " " + (by - mem[i] * 30);
  }
  const c1 = curve(g, d1, C.blue, 3);
  els.push([c1[0], 0.3]);
  const c2 = curve(g, d2, C.teal, 2.5);
  els.push([c2[0], 0.45]);
  els.push([TX(g, xs[4] - 6, by - 4.10 * 45 - 12, "4.10x", {"text-anchor": "end", fill: C.blue, "font-size": 12}), 0.6]);
  els.push([TX(g, xs[4] - 6, by - 7.16 * 30 - 12, "7.16x", {"text-anchor": "end", fill: C.teal, "font-size": 12}), 0.62]);
  els.push([chip(g, 60, 150, 260, "decoding speed-up vs FP16", C.blue), 0.66]);
  els.push([chip(g, 60, 186, 260, "memory reduction vs FP16", C.teal), 0.7]);
  els.push([chip(g, 560, 150, 340, "why: FP16 embedding shrinks, matmuls grow", C.dim), 0.76]);
  els.push([chip(g, 60, 222, 260, "end tasks 3B: 50.2 vs 49.7", C.orange), 0.82]);
  const curves = [[c1, 0.3], [c2, 0.45]];
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
      for (const c of curves) c[0][0].setAttribute("stroke-dashoffset", c[0][1] * (1 - ramp(t, c[1], 0.35)));
    }
  };
});

step("Headline: 1.58 bits, full-precision quality", "From 3B: matches FP16 while the model adds instead of multiplying.", function (g) {
  const els = [];
  els.push([TX(g, 480, 165, "-1      0      +1", {"text-anchor": "middle", fill: C.blue, "font-size": 46, "font-family": "monospace"}), 0.08]);
  els.push([TX(g, 480, 200, "every weight, trained from scratch", {"text-anchor": "middle", fill: C.dim, "font-size": 12}), 0.16]);
  els.push([TX(g, 220, 290, "2.71x", {"text-anchor": "middle", fill: C.blue, "font-size": 40}), 0.26]);
  els.push([TX(g, 220, 318, "faster decoding at 3B", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.3]);
  els.push([TX(g, 480, 290, "3.55x", {"text-anchor": "middle", fill: C.teal, "font-size": 40}), 0.36]);
  els.push([TX(g, 480, 318, "less GPU memory at 3B", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.4]);
  els.push([TX(g, 740, 290, "8.9x", {"text-anchor": "middle", fill: C.orange, "font-size": 40}), 0.46]);
  els.push([TX(g, 740, 318, "throughput at 70B, 2x A100", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.5]);
  els.push([chip(g, 130, 355, 330, "PPL 9.91 vs 10.04 at 3B (Table 1)", C.blue), 0.56]);
  els.push([chip(g, 500, 355, 330, "end tasks 50.2 vs 49.7 (Table 2)", C.blue), 0.6]);
  els.push([chip(g, 230, 395, 500, "2T tokens: 74.34 vs 73.22 avg vs StableLM-3B", C.teal), 0.68]);
  els.push([chip(g, 230, 435, 500, "the call: design hardware for 1-bit LLMs", C.orange), 0.78]);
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
    TX(svg, 40, 54, "BitNet b1.58", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Ternary weights {-1, 0, +1}: an LLM that adds instead of multiplies. MSR, 2024", { "font-size": 17, fill: C.sub });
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