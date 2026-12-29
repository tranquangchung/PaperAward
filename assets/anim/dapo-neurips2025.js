/* DAPO: Open RL at Scale for LLM Reasoning — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/dapo-neurips2025.js"></script>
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
function dot(g, x, y, r, c) {
  return S("circle", {cx: x, cy: y, r: r, fill: c}, g);
}
function segline(g, pts, color, wdt) {
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    out.push(S("line", {x1: pts[i - 1][0], y1: pts[i - 1][1], x2: pts[i][0], y2: pts[i][1],
      stroke: color, "stroke-width": wdt || 2, opacity: 0}, g));
  }
  return out;
}

step("Naive GRPO stalls: exploration dies mid-training", "Qwen2.5-32B base, AIME 2024, naive GRPO baseline", function (g) {
  TX(g, 250, 140, "AIME 2024 accuracy", {"text-anchor": "middle", fill: C.sub, "font-size": 15});
  S("line", {x1: 70, y1: 420, x2: 430, y2: 420, stroke: C.line, "stroke-width": 1.5}, g);
  S("line", {x1: 70, y1: 160, x2: 70, y2: 420, stroke: C.line, "stroke-width": 1.5}, g);
  TX(g, 60, 424, "0", {"text-anchor": "end", fill: C.dim, "font-size": 11});
  TX(g, 60, 304, "30", {"text-anchor": "end", fill: C.dim, "font-size": 11});
  TX(g, 60, 184, "60", {"text-anchor": "end", fill: C.dim, "font-size": 11});
  TX(g, 430, 440, "steps", {"text-anchor": "middle", fill: C.dim, "font-size": 11});
  const acc = [];
  for (let i = 0; i <= 36; i++) {
    const x = 70 + i * 10;
    const y = 420 - (i < 6 ? i * 19 : 116 + 11 * Math.sin(i * 1.7) + 7 * Math.sin(i * 0.9));
    acc.push([x, y]);
  }
  const accSegs = segline(g, acc, C.red, 2.2);
  const stall = TX(g, 300, 250, "stuck near 30", {"fill": C.red, "font-size": 15});
  TX(g, 700, 140, "Generation entropy", {"text-anchor": "middle", fill: C.sub, "font-size": 15});
  S("line", {x1: 530, y1: 420, x2: 890, y2: 420, stroke: C.line, "stroke-width": 1.5}, g);
  S("line", {x1: 530, y1: 160, x2: 530, y2: 420, stroke: C.line, "stroke-width": 1.5}, g);
  TX(g, 520, 184, "0.7", {"text-anchor": "end", fill: C.dim, "font-size": 11});
  TX(g, 520, 424, "0", {"text-anchor": "end", fill: C.dim, "font-size": 11});
  TX(g, 890, 440, "steps", {"text-anchor": "middle", fill: C.dim, "font-size": 11});
  const ent = [];
  for (let i = 0; i <= 36; i++) {
    const x = 530 + i * 10;
    const p = i < 5 ? 0.72 : Math.max(0.02, 0.72 * Math.exp(-(i - 5) * 0.28));
    ent.push([x, 420 - p * 340]);
  }
  const entSegs = segline(g, ent, C.orange, 2.2);
  const collapse = TX(g, 700, 250, "entropy \u2192 0", {"fill": C.orange, "font-size": 15});
  const punch = TX(g, 480, 480, "Symmetric clipping freezes rare tokens: the policy stops exploring.", {"text-anchor": "middle", fill: C.ink, "font-size": 15});
  return {update: function (t) {
    const n = Math.floor(t * 37);
    accSegs.forEach(function (s, i) { s.setAttribute("opacity", i < n ? 1 : 0); });
    entSegs.forEach(function (s, i) { s.setAttribute("opacity", i < n ? 1 : 0); });
    stall.setAttribute("opacity", clamp(t * 5 - 2.2, 0, 1));
    collapse.setAttribute("opacity", clamp(t * 5 - 2.6, 0, 1));
    punch.setAttribute("opacity", clamp(t * 5 - 4.2, 0, 1));
  }};
});

step("GRPO: sample a group, score by rule, normalize in-group", "No value model \u2014 the group is the baseline", function (g) {
  box(g, 60, 230, 150, 70, "rgba(90,167,240,0.08)", C.blue);
  TX(g, 135, 258, "prompt q", {"text-anchor": "middle", fill: C.blue, "font-size": 16});
  TX(g, 135, 282, "math question", {"text-anchor": "middle", fill: C.dim, "font-size": 12});
  S("line", {x1: 214, y1: 265, x2: 258, y2: 265, stroke: C.dim, "stroke-width": 2}, g);
  S("path", {d: "M266 265 l-9 -5 v10 z", fill: C.dim}, g);
  TX(g, 405, 130, "G = 16 responses", {"text-anchor": "middle", fill: C.sub, "font-size": 15});
  const rew = [1, -1, 1, 1, -1, 1, -1, 1, 1, 1, -1, 1, -1, -1, 1, 1];
  rew.forEach(function (r, i) {
    const x = 280 + (i % 4) * 62, y = 150 + Math.floor(i / 4) * 58;
    box(g, x, y, 52, 44, r > 0 ? "rgba(45,212,167,0.10)" : "rgba(244,88,122,0.10)",
        r > 0 ? C.teal : C.red);
    TX(g, x + 26, y + 27, r > 0 ? "+1" : "\u22121", {"text-anchor": "middle",
      fill: r > 0 ? C.teal : C.red, "font-size": 16});
  });
  S("line", {x1: 540, y1: 265, x2: 584, y2: 265, stroke: C.dim, "stroke-width": 2}, g);
  S("path", {d: "M592 265 l-9 -5 v10 z", fill: C.dim}, g);
  box(g, 596, 200, 290, 74, "rgba(45,212,167,0.08)", C.teal);
  TX(g, 741, 228, "A-hat = (r \u2212 mean) / std", {"text-anchor": "middle", fill: C.teal, "font-size": 16});
  TX(g, 741, 254, "rule: +1 iff answer matches truth", {"text-anchor": "middle", fill: C.sub, "font-size": 13});
  S("line", {x1: 741, y1: 278, x2: 741, y2: 318, stroke: C.dim, "stroke-width": 2}, g);
  S("path", {d: "M741 326 l-5 -9 h10 z", fill: C.dim}, g);
  box(g, 596, 330, 290, 60, "rgba(90,167,240,0.08)", C.blue);
  TX(g, 741, 356, "clipped policy update", {"text-anchor": "middle", fill: C.blue, "font-size": 15});
  TX(g, 741, 378, "16 mini-batch steps per rollout", {"text-anchor": "middle", fill: C.dim, "font-size": 12});
  const note = TX(g, 280, 430, "As training improves, whole groups turn all \u22121 or all +1: advantage 0, gradient 0.", {"text-anchor": "start", fill: C.orange, "font-size": 14});
  return {update: function (t) {
    note.setAttribute("opacity", clamp(t * 5 - 3.2, 0, 1));
  }};
});

step("One fix per failure mode", "Decoupled Clip and Dynamic sAmpling Policy Optimization", function (g) {
  const rows = [
    ["Clip-Higher", "split the clip: eps_low = 0.2, eps_high = 0.28  \u2192  rare tokens grow, entropy survives", C.teal],
    ["Dynamic Sampling", "drop groups with accuracy 0 or 1; oversample until every batch slot has gradient", C.blue],
    ["Token-Level Loss", "one weight 1/sum|o_i| for all batch tokens \u2014 long responses' failures finally count", C.orange],
    ["Overlong Shaping", "mask truncated samples; ramp the penalty across a 4,096-token cache", C.teal]
  ];
  const rowsG = rows.map(function (r, i) {
    const y = 130 + i * 86;
    const rg = S("g", {}, g);
    box(rg, 70, y, 820, 62);
    TX(rg, 92, y + 26, r[0], {"fill": r[2], "font-size": 17});
    TX(rg, 92, y + 50, r[1], {"fill": C.sub, "font-size": 14});
    return rg;
  });
  const punch = TX(g, 480, 482, "No new models, no reward networks \u2014 all four run inside standard verl training.", {"text-anchor": "middle", fill: C.ink, "font-size": 15});
  return {update: function (t) {
    rowsG.forEach(function (r, i) { r.setAttribute("opacity", clamp(t * 5 - i * 0.9, 0, 1)); });
    punch.setAttribute("opacity", clamp(t * 5 - 4.2, 0, 1));
  }};
});

step("Clip-Higher: widen the upper clip so rare tokens can grow", "Up-clipped tokens have probability below 0.2 (Figure 3a)", function (g) {
  const X = function (r) { return 100 + (r - 0.7) / 0.7 * 760; };
  S("line", {x1: 100, y1: 380, x2: 860, y2: 380, stroke: C.line, "stroke-width": 1.5}, g);
  [0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4].forEach(function (r) {
    S("line", {x1: X(r), y1: 375, x2: X(r), y2: 385, stroke: C.dim, "stroke-width": 1}, g);
    TX(g, X(r), 402, r.toFixed(1), {"text-anchor": "middle", fill: C.dim, "font-size": 12});
  });
  TX(g, 480, 432, "importance ratio r = pi_new / pi_old", {"text-anchor": "middle", fill: C.sub, "font-size": 14});
  const fence = function (r, color, label, dy) {
    S("line", {x1: X(r), y1: 150, x2: X(r), y2: 380, stroke: color, "stroke-width": 2,
      "stroke-dasharray": "6 5"}, g);
    TX(g, X(r), 140 + (dy || 0), label, {"text-anchor": "middle", fill: color, "font-size": 13});
  };
  fence(0.8, C.red, "1 \u2212 eps_low = 0.8 (kept)", 0);
  fence(1.2, C.red, "old ceiling 1.2", 0);
  fence(1.28, C.teal, "new ceiling 1 + eps_high = 1.28", -20);
  const zone = S("rect", {x: X(1.2), y: 170, width: X(1.28) - X(1.2), height: 210,
    fill: "rgba(45,212,167,0.10)", opacity: 0}, g);
  const toks = [];
  [1.21, 1.24, 1.15, 1.27, 1.18].forEach(function (r, i) {
    toks.push({n: dot(g, X(r), 200 + i * 34, 7, C.teal), base: r});
  });
  const lbl1 = TX(g, 300, 220, "symmetric clip: frozen here", {"fill": C.red, "font-size": 14});
  const lbl2 = TX(g, 735, 252, "Clip-Higher:", {"fill": C.teal, "font-size": 14});
  TX(g, 735, 274, "tokens keep growing", {"fill": C.teal, "font-size": 14});
  const punch = TX(g, 480, 470, "Raise the low bound too and rare tokens collapse to 0 \u2014 so eps_low stays at 0.2.", {"text-anchor": "middle", fill: C.ink, "font-size": 15});
  return {update: function (t) {
    zone.setAttribute("opacity", clamp(t * 4 - 1, 0, 1));
    toks.forEach(function (tk, i) {
      const drift = clamp(t * 2 - i * 0.15, 0, 1) * 0.05;
      tk.n.setAttribute("cx", X(Math.min(1.275, tk.base + drift)));
    });
    lbl1.setAttribute("opacity", clamp(t * 4 - 0.8, 0, 1));
    lbl2.setAttribute("opacity", clamp(t * 4 - 2, 0, 1));
    punch.setAttribute("opacity", clamp(t * 5 - 4.2, 0, 1));
  }};
});

step("Dynamic Sampling: keep only groups that can teach", "Over-sample, filter accuracy 0 and 1, refill the batch", function (g) {
  function card(x, y, pattern, ok) {
    const cg = S("g", {}, g);
    box(cg, x, y, 190, 92);
    TX(cg, x + 95, y + 20, ok ? "kept" : "dropped", {"text-anchor": "middle",
      fill: ok ? C.teal : C.red, "font-size": 13});
    pattern.forEach(function (p, i) {
      S("rect", {x: x + 15 + (i % 8) * 21, y: y + 34 + Math.floor(i / 8) * 21, width: 15,
        height: 15, rx: 3, fill: p ? C.teal : C.red, opacity: 0.85}, cg);
    });
    return cg;
  }
  const ones = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
  const zeros = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const mixA = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1];
  const mixB = [0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 0];
  const c1 = card(80, 130, ones, false);
  const c2 = card(300, 130, zeros, false);
  const c3 = card(520, 130, mixA, true);
  const c4 = card(740, 130, mixB, true);
  const x1 = S("path", {d: "M90 140 L260 212 M260 140 L90 212", stroke: C.red, "stroke-width": 3, opacity: 0}, g);
  const x2 = S("path", {d: "M310 140 L480 212 M480 140 L310 212", stroke: C.red, "stroke-width": 3, opacity: 0}, g);
  TX(g, 175, 248, "all correct: std = 0", {"text-anchor": "middle", fill: C.dim, "font-size": 13});
  TX(g, 395, 248, "all wrong: no signal", {"text-anchor": "middle", fill: C.dim, "font-size": 13});
  TX(g, 615, 248, "mixed: real gradient", {"text-anchor": "middle", fill: C.teal, "font-size": 13});
  TX(g, 835, 248, "mixed: real gradient", {"text-anchor": "middle", fill: C.teal, "font-size": 13});
  S("line", {x1: 175, y1: 300, x2: 175, y2: 330, stroke: C.dim, "stroke-width": 1.5}, g);
  S("line", {x1: 395, y1: 300, x2: 395, y2: 330, stroke: C.dim, "stroke-width": 1.5}, g);
  S("line", {x1: 175, y1: 330, x2: 615, y2: 330, stroke: C.dim, "stroke-width": 1.5}, g);
  S("line", {x1: 615, y1: 300, x2: 615, y2: 330, stroke: C.dim, "stroke-width": 1.5}, g);
  S("line", {x1: 395, y1: 340, x2: 395, y2: 370, stroke: C.dim, "stroke-width": 1.5}, g);
  S("path", {d: "M395 378 l-5 -9 h10 z", fill: C.dim}, g);
  box(g, 240, 382, 480, 62, "rgba(45,212,167,0.08)", C.teal);
  TX(g, 480, 408, "keep sampling until the batch holds only mixed groups", {"text-anchor": "middle", fill: C.teal, "font-size": 15});
  TX(g, 480, 430, "more generation, but every slot carries gradient", {"text-anchor": "middle", fill: C.sub, "font-size": 13});
  const punch = TX(g, 480, 482, "All-correct prompts pass 50% during training (Figure 3b) \u2014 dead slots would halve the batch.", {"text-anchor": "middle", fill: C.ink, "font-size": 14});
  return {update: function (t) {
    x1.setAttribute("opacity", clamp(t * 5 - 0.8, 0, 1));
    x2.setAttribute("opacity", clamp(t * 5 - 1.4, 0, 1));
    c3.setAttribute("opacity", clamp(t * 4 - 2.2, 0, 1));
    c4.setAttribute("opacity", clamp(t * 4 - 2.8, 0, 1));
    punch.setAttribute("opacity", clamp(t * 5 - 4.4, 0, 1));
  }};
});

step("The result: every fix pays, and the stack beats the closed baseline", "AIME 2024 avg@32, Qwen2.5-32B base (Table 1)", function (g) {
  const base = 445, sc = 6.4;
  const bars = [
    {l: "Naive GRPO", v: 30, c: C.dim},
    {l: "+Overlong Filter", v: 36, c: C.blue},
    {l: "+Clip-Higher", v: 38, c: C.blue},
    {l: "+Soft Overlong", v: 41, c: C.blue},
    {l: "+Token Loss", v: 42, c: C.blue},
    {l: "DAPO", v: 50, c: C.teal}
  ];
  S("line", {x1: 90, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5}, g);
  const rects = bars.map(function (b, i) {
    const x = 110 + i * 130;
    return S("rect", {x: x, y: base, width: 90, height: 0, rx: 4, fill: b.c,
      opacity: b.c === C.teal ? 0.95 : 0.75}, g);
  });
  const vals = bars.map(function (b, i) {
    return TX(g, 155 + i * 130, base - 10, "0", {"text-anchor": "middle", fill: C.ink, "font-size": 16});
  });
  bars.forEach(function (b, i) {
    TX(g, 155 + i * 130, base + 24, b.l, {"text-anchor": "middle", fill: C.sub, "font-size": 12});
  });
  const refY = base - 47 * sc;
  S("line", {x1: 90, y1: refY, x2: 900, y2: refY, stroke: C.red, "stroke-width": 1.5,
    "stroke-dasharray": "7 5"}, g);
  TX(g, 105, refY - 8, "DeepSeek-R1-Zero-Qwen-32B: 47", {"text-anchor": "start", fill: C.red, "font-size": 13});
  const punch = TX(g, 480, 492, "DAPO: 50 \u2014 in 50% of R1-Zero's training steps (Figure 1)", {"text-anchor": "middle", fill: C.ink, "font-size": 16});
  return {update: function (t) {
    const e = ease(clamp(t * 1.4, 0, 1));
    rects.forEach(function (r, i) {
      const h = bars[i].v * sc * e;
      r.setAttribute("height", h);
      r.setAttribute("y", base - h);
    });
    vals.forEach(function (v, i) {
      v.setAttribute("y", base - bars[i].v * sc * e - 8);
      v.textContent = (bars[i].v * e).toFixed(0);
    });
    punch.setAttribute("opacity", clamp(t * 4 - 3.6, 0, 1));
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
    TX(svg, 40, 54, "DAPO: Open RL at Scale for LLM Reasoning", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Four system-level fixes turn naive GRPO's 30 into 50 on AIME 2024 — Yu et al., NeurIPS 2025", { "font-size": 17, fill: C.sub });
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