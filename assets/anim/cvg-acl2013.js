/* Parsing with Compositional Vector Grammars — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/cvg-acl2013.js"></script>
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
function ramp(t, t0, d) { return clamp((t - t0) / d, 0, 1); }
function chip(g, x, y, w, h, label, color, fs) {
  box(g, x, y, w, h, "#1a222c", color);
  return TX(g, x + w / 2, y + h / 2 + 5, label, {"text-anchor": "middle", fill: color,
    "font-size": fs || 14});
}

step("The same sentence, two correct readings", "PP attachment: 'with forks' modifies eats — 'with chicken' modifies udon", function (g) {
  TX(g, 60, 135, "\"She eats udon with forks.\"", {"fill": C.ink, "font-size": 18});
  const c1 = chip(g, 60, 150, 400, 46, "forks  →  attaches to VP ·eats  (instrument)", C.teal, 14);
  TX(g, 60, 240, "\"She eats udon with chicken.\"", {"fill": C.ink, "font-size": 18});
  const c2 = chip(g, 60, 255, 400, 46, "chicken  →  attaches to NP ·udon  (kind)", C.orange, 14);
  TX(g, 60, 340, "The right tree differs — and getting it wrong", {"fill": C.dim, "font-size": 14});
  TX(g, 60, 362, "changes the meaning of the sentence.", {"fill": C.dim, "font-size": 14});
  const pc = box(g, 510, 140, 400, 96, C.bg, C.line);
  const pt = TX(g, 530, 175, "PCFG: same categories, same rules", {"fill": C.sub, "font-size": 15});
  const pt2 = TX(g, 530, 200, "→ identical scores for both trees", {"fill": C.sub, "font-size": 15});
  const px = TX(g, 880, 220, "✗", {"fill": C.red, "font-size": 26, "text-anchor": "middle"});
  const cv = box(g, 510, 260, 400, 120, C.bg, C.teal);
  const ct = TX(g, 530, 295, "CVG: word vectors + per-rule weights", {"fill": C.ink, "font-size": 15});
  const ct2 = TX(g, 530, 322, "s(PP→VP) wins for forks,", {"fill": C.teal, "font-size": 15});
  const ct3 = TX(g, 530, 346, "s(PP→NP) wins for chicken", {"fill": C.orange, "font-size": 15});
  const cx = TX(g, 880, 365, "✓", {"fill": C.teal, "font-size": 26, "text-anchor": "middle"});
  const els = [[c1, 0.15], [c2, 0.4], [pc, 0.6], [pt, 0.6], [pt2, 0.65], [px, 0.75],
    [cv, 0.82], [ct, 0.82], [ct2, 0.87], [ct3, 0.9], [cx, 0.95]];
  return {update: function (t) {
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
  }};
});

step("One tied matrix is too weak", "Tied RNN on WSJ §23: 85.0 F1 — below the 86.56 PCFG it started from", function (g) {
  const words = ["EATS", "UDON", "WITH", "FORKS"];
  const cs = [120, 260, 400, 540];
  const edges = segline(g, [[cs[0], 392], [190, 348]], C.line, 1.6);
  edges.push(...segline(g, [[cs[1], 392], [190, 348]], C.line, 1.6));
  edges.push(...segline(g, [[cs[2], 392], [470, 348]], C.line, 1.6));
  edges.push(...segline(g, [[cs[3], 392], [470, 348]], C.line, 1.6));
  edges.push(...segline(g, [[190, 312], [330, 268]], C.line, 1.6));
  edges.push(...segline(g, [[470, 312], [330, 268]], C.line, 1.6));
  const leaves = [];
  for (let i = 0; i < 4; i++) {
    chip(g, cs[i] - 52, 392, 104, 36, words[i], C.sub, 13);
    leaves.push(g.lastChild);
  }
  const ws = [chip(g, 158, 312, 64, 36, "W", C.dim, 15),
    chip(g, 438, 312, 64, 36, "W", C.dim, 15),
    chip(g, 298, 232, 64, 36, "W", C.dim, 15)];
  TX(g, 330, 210, "every node: the same W", {"text-anchor": "middle", fill: C.dim, "font-size": 13});
  TX(g, 80, 466, "One matrix must model every composition type — complements, modifiers, adjuncts.", {"fill": C.dim, "font-size": 14});
  TX(g, 660, 150, "Result on WSJ §23", {"fill": C.sub, "font-size": 15});
  const big = TX(g, 660, 200, "85.0 F1", {"fill": C.red, "font-size": 34});
  TX(g, 660, 232, "worse than the 86.56 base PCFG", {"fill": C.dim, "font-size": 13});
  const els = [[big, 0.55], ...ws.map((w, i) => [w, 0.35 + i * 0.06])];
  return {update: function (t) {
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.12));
    const n = Math.floor(ramp(t, 0.05, 0.3) * edges.length);
    for (let i = 0; i < edges.length; i++) edges[i].setAttribute("opacity", i < n ? 1 : 0);
  }};
});

step("Untie the network by child category", "SU-RNN: 66 unary + 882 binary matrices — the rule type picks the weights", function (g) {
  const cs = [120, 260, 400, 540];
  const edges = segline(g, [[cs[0], 392], [190, 348]], C.line, 1.6);
  edges.push(...segline(g, [[cs[1], 392], [190, 348]], C.line, 1.6));
  edges.push(...segline(g, [[cs[2], 392], [470, 348]], C.line, 1.6));
  edges.push(...segline(g, [[cs[3], 392], [470, 348]], C.line, 1.6));
  edges.push(...segline(g, [[190, 312], [330, 268]], C.line, 1.6));
  edges.push(...segline(g, [[470, 312], [330, 268]], C.line, 1.6));
  for (let i = 0; i < 4; i++) chip(g, cs[i] - 52, 392, 104, 36, ["EATS", "UDON", "WITH", "FORKS"][i], C.sub, 13);
  const wa = chip(g, 148, 312, 84, 36, "W(V,N)", C.teal, 13);
  const wb = chip(g, 418, 312, 104, 36, "W(P,N)", C.blue, 13);
  const wr = chip(g, 278, 232, 104, 36, "W(VP,PP)", C.orange, 13);
  TX(g, 660, 140, "Compose, then score each node:", {"fill": C.sub, "font-size": 15});
  const e1 = TX(g, 660, 175, "p = tanh( W(B,C) [b; c] )", {"fill": C.ink, "font-size": 17});
  const e2 = TX(g, 660, 205, "s = v(B,C)·p + log P(rule)", {"fill": C.ink, "font-size": 17});
  const bank = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) {
    bank.push(S("rect", {x: 660 + c * 30, y: 250 + r * 26, width: 24, height: 20, rx: 3,
      fill: "#1a222c", stroke: C.line, "stroke-width": 1}, g));
  }
  const bankLbl = TX(g, 660, 350, "one bank of 66 + 882 matrices", {"fill": C.dim, "font-size": 13});
  box(g, 660, 380, 120, 70, "#1a222c", C.line);
  const d1 = S("line", {x1: 668, y1: 388, x2: 700, y2: 442, stroke: C.teal, "stroke-width": 3}, g);
  const d2 = S("line", {x1: 722, y1: 388, x2: 754, y2: 442, stroke: C.blue, "stroke-width": 3}, g);
  const init = TX(g, 800, 405, "init: 0.5[I I 0] + ε", {"fill": C.sub, "font-size": 13});
  const init2 = TX(g, 800, 425, "— average the children", {"fill": C.dim, "font-size": 12});
  TX(g, 80, 466, "Each rule right-hand side gets its own composition function and score vector.", {"fill": C.dim, "font-size": 14});
  const els = [[wa, 0.3], [wb, 0.38], [wr, 0.46], [e1, 0.55], [e2, 0.62], [bankLbl, 0.72],
    [d1, 0.8], [d2, 0.8], [init, 0.85], [init2, 0.88]];
  return {update: function (t) {
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
    const n = Math.floor(ramp(t, 0.05, 0.3) * edges.length);
    for (let i = 0; i < edges.length; i++) edges[i].setAttribute("opacity", i < n ? 1 : 0);
    const nb = Math.floor(ramp(t, 0.68, 0.12) * bank.length);
    for (let i = 0; i < bank.length; i++) bank[i].setAttribute("opacity", i < nb ? 1 : 0);
  }};
});

step("Training: a hinge against the best wrong tree", "Structured margin κ=0.1 per wrong node · BTS routes each gradient to one rule", function (g) {
  TX(g, 60, 135, "The gold tree must outscore its best rival:", {"fill": C.sub, "font-size": 15});
  const tg = segline(g, [[120, 300], [170, 258]], C.teal, 2);
  tg.push(...segline(g, [[170, 258], [220, 300]], C.teal, 2));
  tg.push(...segline(g, [[170, 258], [170, 216]], C.teal, 2));
  const tw = segline(g, [[360, 300], [410, 258]], C.red, 2);
  tw.push(...segline(g, [[410, 258], [460, 300]], C.red, 2));
  tw.push(...segline(g, [[410, 258], [410, 216]], C.red, 2));
  dot(g, 120, 300, 5, C.teal); dot(g, 220, 300, 5, C.teal); dot(g, 170, 216, 5, C.teal); dot(g, 170, 258, 6, C.teal);
  dot(g, 360, 300, 5, C.red); dot(g, 460, 300, 5, C.red); dot(g, 410, 216, 5, C.red); dot(g, 410, 258, 6, C.red);
  TX(g, 170, 196, "gold", {"text-anchor": "middle", fill: C.teal, "font-size": 14});
  TX(g, 410, 196, "best wrong", {"text-anchor": "middle", fill: C.red, "font-size": 14});
  S("line", {x1: 60, y1: 430, x2: 520, y2: 430, stroke: C.line, "stroke-width": 1.5}, g);
  const gb = S("rect", {x: 130, y: 430, width: 70, height: 0, fill: C.teal, opacity: 0.85}, g);
  const wb2 = S("rect", {x: 370, y: 430, width: 70, height: 0, fill: C.red, opacity: 0.85}, g);
  TX(g, 165, 452, "s(gold)", {"text-anchor": "middle", fill: C.teal, "font-size": 13});
  TX(g, 405, 452, "s(wrong)", {"text-anchor": "middle", fill: C.red, "font-size": 13});
  const marg = TX(g, 265, 330, "Δ = κ · wrong nodes", {"fill": C.ink, "font-size": 14});
  const marg2 = TX(g, 265, 352, "κ = 0.1", {"fill": C.dim, "font-size": 13});
  const node = chip(g, 580, 200, 130, 40, "node (VP,PP)", C.orange, 13);
  arrow(g, 720, 220, 60, C.teal, 2).grow(1);
  const bankw = [];
  for (let i = 0; i < 4; i++) {
    bankw.push(S("rect", {x: 800, y: 168 + i * 34, width: 110, height: 26, rx: 5,
      fill: "#1a222c", stroke: C.line, "stroke-width": 1}, g));
    TX(g, 855, 186 + i * 34, "W(" + ["V,N", "P,N", "VP,PP", "NP,N"][i] + ")",
      {"text-anchor": "middle", fill: C.dim, "font-size": 12});
  }
  const hot = S("rect", {x: 800, y: 236, width: 110, height: 26, rx: 5, fill: C.teal, opacity: 0}, g);
  const hotT = TX(g, 855, 254, "W(VP,PP)", {"text-anchor": "middle", fill: "#0e1217", "font-size": 12});
  TX(g, 580, 300, "BTS: this node's gradient lands", {"fill": C.sub, "font-size": 13});
  TX(g, 580, 320, "only on its own rule's matrix", {"fill": C.sub, "font-size": 13});
  TX(g, 580, 380, "AdaGrad: rarely-updated rules get", {"fill": C.dim, "font-size": 13});
  TX(g, 580, 400, "bigger steps — ≈3% dev F1 over L-BFGS", {"fill": C.dim, "font-size": 13});
  TX(g, 580, 440, "full training: ~4 h, one machine", {"fill": C.dim, "font-size": 13});
  return {update: function (t) {
    const nh = Math.floor(ramp(t, 0.05, 0.2) * tg.length);
    for (let i = 0; i < tg.length; i++) tg[i].setAttribute("opacity", i < nh ? 1 : 0);
    const nw = Math.floor(ramp(t, 0.15, 0.2) * tw.length);
    for (let i = 0; i < tw.length; i++) tw[i].setAttribute("opacity", i < nw ? 1 : 0);
    gb.setAttribute("height", 92 * ramp(t, 0.3, 0.2));
    gb.setAttribute("y", 430 - 92 * ramp(t, 0.3, 0.2));
    wb2.setAttribute("height", 46 * ramp(t, 0.4, 0.2));
    wb2.setAttribute("y", 430 - 46 * ramp(t, 0.4, 0.2));
    marg.setAttribute("opacity", ramp(t, 0.55, 0.1));
    marg2.setAttribute("opacity", ramp(t, 0.6, 0.1));
    hot.setAttribute("opacity", 0.9 * ramp(t, 0.7, 0.15));
    hotT.setAttribute("opacity", ramp(t, 0.75, 0.1));
  }};
});

step("Inference in two passes", "CKY proposes 200-best · CVG re-scores only phrases inside — 1320 s vs 1600 s", function (g) {
  const b1 = box(g, 60, 140, 380, 250, C.bg, C.line);
  TX(g, 80, 175, "Pass 1 — base PCFG (CKY)", {"fill": C.ink, "font-size": 16});
  TX(g, 80, 200, "fast: small-state grammar, 470 s / dev", {"fill": C.dim, "font-size": 13});
  const trees = [];
  for (let i = 0; i < 5; i++) {
    const x = 110 + i * 55, y = 250 + i * 10;
    trees.push(S("path", {d: "M " + x + " " + (y + 60) + " L " + (x + 30) + " " + y +
      " L " + (x + 60) + " " + (y + 60), fill: "none", stroke: i === 0 ? C.teal : C.dim,
      "stroke-width": 1.6, opacity: 0}, g));
    trees.push(S("line", {x1: x + 30, y1: y, x2: x + 30, y2: y + 30, stroke: i === 0 ? C.teal : C.dim,
      "stroke-width": 1.6, opacity: 0}, g));
  }
  const tl = TX(g, 80, 355, "200-best parses — oracle scores 95.46 F1", {"fill": C.sub, "font-size": 13});
  arrow(g, 452, 265, 60, C.sub, 2).grow(1);
  const b2 = box(g, 540, 140, 380, 250, C.bg, C.teal);
  TX(g, 560, 175, "Pass 2 — CVG beam reranking", {"fill": C.ink, "font-size": 16});
  TX(g, 560, 200, "re-scores only phrases inside the 200-best", {"fill": C.dim, "font-size": 13});
  const t2 = segline(g, [[600, 320], [660, 260]], C.line, 1.6);
  t2.push(...segline(g, [[720, 320], [660, 260]], C.line, 1.6));
  t2.push(...segline(g, [[660, 260], [700, 220]], C.line, 1.6));
  dot(g, 600, 320, 5, C.sub); dot(g, 720, 320, 5, C.sub); dot(g, 700, 220, 5, C.sub);
  const hotn = dot(g, 660, 260, 7, C.teal);
  const hl = TX(g, 745, 265, "SU-RNN scores here", {"fill": C.teal, "font-size": 13});
  const t2l = TX(g, 560, 355, "node scores stay local → no global features", {"fill": C.sub, "font-size": 13});
  const sp = TX(g, 60, 440, "Dev set, 1700 sentences:  PCFG 470 s   ·   CVG 1320 s   ·   Stanford factored 1600 s  (≈20% faster)", {"fill": C.ink, "font-size": 14});
  return {update: function (t) {
    b1.setAttribute("opacity", ramp(t, 0.02, 0.08));
    b2.setAttribute("opacity", ramp(t, 0.45, 0.08));
    const nt = Math.floor(ramp(t, 0.1, 0.25) * trees.length);
    for (let i = 0; i < trees.length; i++) trees[i].setAttribute("opacity", i < nt ? 0.9 : 0);
    tl.setAttribute("opacity", ramp(t, 0.3, 0.1));
    const n2 = Math.floor(ramp(t, 0.5, 0.15) * t2.length);
    for (let i = 0; i < t2.length; i++) t2[i].setAttribute("opacity", i < n2 ? 1 : 0);
    hotn.setAttribute("opacity", ramp(t, 0.65, 0.1));
    hl.setAttribute("opacity", ramp(t, 0.7, 0.1));
    t2l.setAttribute("opacity", ramp(t, 0.78, 0.1));
    sp.setAttribute("opacity", ramp(t, 0.85, 0.1));
  }};
});

step("WSJ section 23: 90.4 labeled F1", "+3.8 over the base PCFG · tied RNN 85.0 vs untied 90.4", function (g) {
  const ticks = [84, 87, 90, 93];
  for (const v of ticks) {
    const y = 430 - (v - 84) * 32;
    S("line", {x1: 100, y1: y, x2: 900, y2: y, stroke: C.line, "stroke-width": 1,
      "stroke-dasharray": v === 84 ? "none" : "4 6"}, g);
    TX(g, 90, y + 4, "" + v, {"text-anchor": "end", fill: C.dim, "font-size": 11});
  }
  S("line", {x1: 100, y1: 430, x2: 900, y2: 430, stroke: C.line, "stroke-width": 1.5}, g);
  const bars = [
    ["Stanford PCFG", 85.5, C.dim], ["Stanford Factored", 86.6, C.dim],
    ["CVG tied-RNN", 85.0, C.red], ["Berkeley", 90.1, C.dim],
    ["CVG SU-RNN", 90.4, C.teal], ["Charniak-RS", 92.1, C.dim]
  ];
  const rects = [], vals = [];
  for (let i = 0; i < bars.length; i++) {
    const x = 132 + i * 128;
    rects.push(S("rect", {x: x, y: 430, width: 76, height: 0,
      fill: bars[i][2], opacity: bars[i][2] === C.dim ? 0.55 : 0.95}, g));
    vals.push(TX(g, x + 38, 420, bars[i][1].toFixed(1), {"text-anchor": "middle",
      fill: bars[i][2], "font-size": 14}));
    const parts = bars[i][0].split(" ");
    TX(g, x + 38, 450, parts.slice(0, Math.ceil(parts.length / 2)).join(" "),
      {"text-anchor": "middle", fill: C.sub, "font-size": 11.5});
    TX(g, x + 38, 466, parts.slice(Math.ceil(parts.length / 2)).join(" "),
      {"text-anchor": "middle", fill: C.sub, "font-size": 11.5});
  }
  const note = TX(g, 270, 180, "+3.8 over base PCFG", {"text-anchor": "middle", fill: C.teal, "font-size": 14});
  const note2 = TX(g, 270, 202, "and ≈20% faster than the", {"text-anchor": "middle", fill: C.dim, "font-size": 12});
  const note3 = TX(g, 270, 220, "factored parser it beats", {"text-anchor": "middle", fill: C.dim, "font-size": 12});
  return {update: function (t) {
    for (let i = 0; i < bars.length; i++) {
      const h = (bars[i][1] - 84) * 32 * ramp(t, 0.08 + i * 0.07, 0.3);
      rects[i].setAttribute("height", h);
      rects[i].setAttribute("y", 430 - h);
      vals[i].setAttribute("y", 430 - h - 8);
      vals[i].setAttribute("opacity", ramp(t, 0.3 + i * 0.07, 0.1));
    }
    note.setAttribute("opacity", ramp(t, 0.75, 0.1));
    note2.setAttribute("opacity", ramp(t, 0.8, 0.1));
    note3.setAttribute("opacity", ramp(t, 0.83, 0.1));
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
    TX(svg, 40, 54, "Parsing with Compositional Vector Grammars", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Give every grammar rule its own composition matrix — Socher, Bauer, Manning & Ng, ACL 2013", { "font-size": 17, fill: C.sub });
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