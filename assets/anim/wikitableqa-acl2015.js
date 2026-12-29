/* Semantic Parsing on Semi-Structured Tables — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/wikitableqa-acl2015.js"></script>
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

step("The task: answers only, questions like programs", "WikiTableQuestions: 22,033 question–table–answer triples over 2,108 Wikipedia tables", function (g) {
  TX(g, 60, 130, "Year", {"fill": C.sub, "font-size": 14});
  TX(g, 150, 130, "City", {"fill": C.sub, "font-size": 14});
  TX(g, 260, 130, "Country", {"fill": C.sub, "font-size": 14});
  TX(g, 400, 130, "Nations", {"fill": C.sub, "font-size": 14});
  const rows = [["1896", "Athens", "Greece", "14"], ["1900", "Paris", "France", "24"],
    ["2004", "Athens", "Greece", "201"], ["2012", "London", "UK", "204"]];
  const grid = [];
  rows.forEach((r, i) => {
    const y = 152 + i * 30;
    grid.push(box(g, 55, y - 18, 420, 28, "none", C.line));
    r.forEach((v, j) => {
      grid.push(TX(g, [65, 150, 260, 400][j], y, v, {"fill": C.ink, "font-size": 13}));
    });
  });
  const q1 = TX(g, 60, 320, "x1:  \"Greece held its LAST Summer Olympics in which year?\"", {"fill": C.ink, "font-size": 16});
  const a1 = chip(g, 620, 300, 120, 36, "y1 = {2004}", C.teal, 15);
  const n1 = TX(g, 60, 350, "needs: argmax by row order + projection of Year", {"fill": C.dim, "font-size": 13});
  const q2 = TX(g, 60, 395, "x5:  \"How many MORE participants in 1900 than in the first year?\"", {"fill": C.ink, "font-size": 16});
  const a2 = chip(g, 620, 375, 120, 36, "y5 = {10}", C.teal, 15);
  const n2 = TX(g, 60, 425, "needs: normalization (\"1900\"→1900.0) + arithmetic 24 − 14", {"fill": C.dim, "font-size": 13});
  TX(g, 60, 466, "Only 13.5% of questions are plain lookups — and supervision is just the answer set y.", {"fill": C.orange, "font-size": 14});
  const els = [[q1, 0.1], [a1, 0.2], [n1, 0.25], [q2, 0.45], [a2, 0.55], [n2, 0.6]];
  return {update: function (t) {
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.12));
    const n = Math.floor(ramp(t, 0, 0.25) * grid.length);
    for (let i = 0; i < grid.length; i++) grid[i].setAttribute("opacity", i < n ? 1 : 0);
  }};
});

step("Four stages: table → graph → parse → rank → execute", "The deterministic parts need no learning; all the learning lives in parsing and ranking", function (g) {
  const b1 = chip(g, 80, 140, 200, 50, "(1) Conversion", C.sub, 16);
  const b2 = chip(g, 380, 140, 200, 50, "(2) Parsing", C.teal, 16);
  const b3 = chip(g, 680, 140, 200, 50, "(3) Ranking", C.orange, 16);
  const b4 = chip(g, 680, 320, 200, 50, "(4) Execution", C.sub, 16);
  const t = chip(g, 90, 250, 160, 40, "table t", C.ink, 15);
  const w = chip(g, 380, 250, 200, 40, "knowledge graph w", C.ink, 15);
  const x = chip(g, 90, 340, 160, 40, "question x", C.ink, 15);
  const z = chip(g, 380, 340, 200, 40, "candidates Zx → z", C.teal, 15);
  const y = chip(g, 680, 430, 200, 40, "answer y = {2004}", C.teal, 15);
  const l1 = segline(g, [[170, 290], [170, 250]], C.line, 2);
  const l2 = segline(g, [[480, 250], [480, 190]], C.line, 2);
  const l3 = segline(g, [[580, 270], [680, 190]], C.line, 2);
  const l4 = segline(g, [[780, 190], [780, 320]], C.line, 2);
  const l5 = segline(g, [[780, 370], [780, 430]], C.line, 2);
  const l6 = segline(g, [[250, 360], [380, 360]], C.line, 2);
  const l7 = segline(g, [[580, 360], [680, 360]], C.line, 2);
  TX(g, 80, 235, "deterministic", {"fill": C.dim, "font-size": 12});
  TX(g, 60, 480, "Learning happens inside (2) and (3) — everything else is fixed machinery.", {"fill": C.dim, "font-size": 14});
  const els = [[b1, 0.1], [b2, 0.2], [b3, 0.3], [b4, 0.4], [t, 0.15], [w, 0.25],
    [x, 0.35], [z, 0.45], [y, 0.75]];
  const lines = [...l1, ...l2, ...l3, ...l4, ...l5, ...l6, ...l7];
  return {update: function (t) {
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.12));
    const n = Math.floor(ramp(t, 0.4, 0.35) * lines.length);
    for (let i = 0; i < lines.length; i++) lines[i].setAttribute("opacity", i < n ? 1 : 0);
  }};
});

step("The table becomes a graph you can type-check against", "Row nodes + column-header edges, plus blue order edges and red normalization edges", function (g) {
  const r0 = dot(g, 140, 160, 22, "none");
  r0.setAttribute("stroke", C.ink); r0.setAttribute("stroke-width", 2);
  TX(g, 140, 165, "row 0", {"text-anchor": "middle", fill: C.sub, "font-size": 12});
  const r1 = dot(g, 140, 330, 22, "none");
  r1.setAttribute("stroke", C.ink); r1.setAttribute("stroke-width", 2);
  TX(g, 140, 335, "row 1", {"text-anchor": "middle", fill: C.sub, "font-size": 12});
  const cells = [["Year", "1896"], ["City", "Athens"], ["Country", "Greece"]];
  const cl = [];
  cells.forEach((c, j) => {
    const x = 320 + j * 190;
    cl.push(...segline(g, [[162, 155], [x, 140]], C.line, 1.6));
    cl.push(TX(g, x + 40, 132, c[0], {"fill": C.sub, "font-size": 13, "text-anchor": "middle"}));
    cl.push(chip(g, x, 142, 130, 36, c[1], C.ink, 14));
  });
  const nxt = segline(g, [[140, 182], [140, 308]], C.blue, 2.2);
  const nl = TX(g, 152, 250, "Next", {"fill": C.blue, "font-size": 14});
  const idx = segline(g, [[120, 175], [70, 230]], C.blue, 2);
  const il = TX(g, 60, 250, "Index → 0", {"fill": C.blue, "font-size": 13});
  cl.push(...segline(g, [[162, 330], [320, 330]], C.line, 1.6));
  cl.push(TX(g, 360, 302, "Year", {"fill": C.sub, "font-size": 13, "text-anchor": "middle"}));
  cl.push(chip(g, 320, 312, 90, 36, "1900", C.ink, 14));
  const nrm = segline(g, [[350, 348], [260, 420]], C.red, 2);
  nrm.push(...segline(g, [[380, 348], [440, 420]], C.red, 2));
  const n1 = chip(g, 200, 420, 120, 36, "1900.0  Number", C.red, 13);
  const n2 = chip(g, 360, 420, 160, 36, "1900-XX-XX  Date", C.red, 13);
  const note = TX(g, 620, 250, "3,929 unique column headers", {"fill": C.ink, "font-size": 15});
  const note2 = TX(g, 620, 276, "(relations) over 13,396 columns —", {"fill": C.dim, "font-size": 13});
  const note3 = TX(g, 620, 298, "far more than Freebase's 635", {"fill": C.dim, "font-size": 13});
  const note4 = TX(g, 620, 340, "Normalizations are alternatives,", {"fill": C.dim, "font-size": 13});
  const note5 = TX(g, 620, 362, "picked later by type + features.", {"fill": C.dim, "font-size": 13});
  const els = [[r0, 0.05], [r1, 0.1], [nl, 0.3], [il, 0.35], [n1, 0.5], [n2, 0.55],
    [note, 0.65], [note2, 0.7], [note3, 0.75], [note4, 0.8], [note5, 0.85]];
  const lines = [...cl, ...nxt, ...idx, ...nrm];
  return {update: function (t) {
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
    const n = Math.floor(ramp(t, 0.15, 0.3) * lines.length);
    for (let i = 0; i < lines.length; i++) lines[i].setAttribute("opacity", i < n ? 1 : 0);
  }};
});
step("The floating parser: index by meaning size, not spans", "Cells (c, s) hold logical forms of category c and size s — predicates float anywhere", function (g) {
  TX(g, 60, 128, "x = \"Greece held its last Summer Olympics in which year?\"", {"fill": C.ink, "font-size": 16});
  const anch = chip(g, 60, 145, 110, 40, "(Entity,1)\nGreece", C.teal, 13);
  const an1 = TX(g, 60, 205, "anchored by NER", {"fill": C.teal, "font-size": 12});
  const f1 = chip(g, 220, 145, 130, 40, "(Relation,1)\nCountry", C.orange, 13);
  const f2 = chip(g, 380, 145, 120, 40, "(Relation,1)\nYear", C.orange, 13);
  const f3 = chip(g, 530, 145, 150, 40, "(Records,6)\nargmax(…, Index)", C.orange, 12);
  const fl = TX(g, 220, 205, "float from thin air:  ∅ → (c, 1)[f()]", {"fill": C.orange, "font-size": 13});
  const rule = chip(g, 60, 245, 480, 44, "(c₁,s₁)[z₁] + (c₂,s₂)[z₂] → (c, s₁+s₂+1)[f(z₁,z₂)]", C.ink, 15);
  const rl = TX(g, 560, 272, "compose by SIZE — skip tokens, any order", {"fill": C.dim, "font-size": 13});
  const kill = chip(g, 60, 320, 300, 40, "Beijing ⊔ Greece   ✗ type error", C.red, 14);
  const kill2 = TX(g, 380, 345, "typing kills most floating junk", {"fill": C.dim, "font-size": 13});
  const beam = chip(g, 60, 390, 340, 40, "beam K = 200 per cell", C.sub, 14);
  const prune = chip(g, 420, 390, 400, 40, "prune: empty exec · singleton superlative · reverse joins", C.sub, 13);
  const final = TX(g, 60, 466, "Root cells (ROOT, s) collect the full candidates Zx — the right one is small and typed.", {"fill": C.teal, "font-size": 14});
  const els = [[anch, 0.1], [an1, 0.15], [f1, 0.3], [f2, 0.35], [f3, 0.4], [fl, 0.45],
    [rule, 0.55], [rl, 0.6], [kill, 0.7], [kill2, 0.75], [beam, 0.82], [prune, 0.86], [final, 0.92]];
  return {update: function (t) {
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.08));
  }};
});

step("Training: give probability to every program that yields y", "Denotation supervision — gold logical forms are never written", function (g) {
  const q = TX(g, 60, 130, "x: \"Greece held its LAST Summer Olympics in which year?\"      gold y = {2004}", {"fill": C.ink, "font-size": 15});
  const z1 = chip(g, 60, 160, 430, 44, "R[λx[Year.Date.x]].argmax(Country.Greece, Index)", C.teal, 14);
  const e1 = TX(g, 60, 228, "⟦z₁⟧w = {2004}  ✓ semantically correct", {"fill": C.teal, "font-size": 14});
  const z2 = chip(g, 60, 255, 430, 44, "count( random rows where City ⊔ Greece )", C.red, 14);
  const e2 = TX(g, 60, 323, "⟦z₂⟧w = {2004}  ✗ nonsense that wins by luck", {"fill": C.red, "font-size": 14});
  const eq = chip(g, 540, 180, 360, 60, "p(y|x,w) = Σ  p(z|x,w)", C.ink, 18);
  const eq2 = TX(g, 540, 270, "z : ⟦z⟧w = y   (Eq. 3 — marginalize!)", {"fill": C.sub, "font-size": 14});
  const obj = TX(g, 540, 320, "maximize  (1/N) Σ log p(yᵢ|xᵢ,wᵢ) − λ‖θ‖₁", {"fill": C.sub, "font-size": 14});
  const obj2 = TX(g, 540, 344, "AdaGrad, 3 passes, L1 λ = 3×10⁻⁵", {"fill": C.dim, "font-size": 13});
  const note = TX(g, 60, 400, "The ranker learns the missing links: \"last\" ↔ argmax, \"year\" ↔ Year,", {"fill": C.orange, "font-size": 14});
  const note2 = TX(g, 60, 424, "\"which\" ↔ type — via phrase–predicate and denotation features.", {"fill": C.orange, "font-size": 14});
  const note3 = TX(g, 60, 462, "More data ⇒ the model disfavors lucky nonsense by learning what correct programs look like.", {"fill": C.dim, "font-size": 13});
  const els = [[q, 0.05], [z1, 0.15], [e1, 0.25], [z2, 0.4], [e2, 0.5], [eq, 0.6],
    [eq2, 0.65], [obj, 0.72], [obj2, 0.76], [note, 0.82], [note2, 0.86], [note3, 0.92]];
  return {update: function (t) {
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.08));
  }};
});

step("Headline: composition beats retrieval and restricted grammars", "Test accuracy (bars) with oracle ceilings (dashes) — Table 5 & Table 6a", function (g) {
  const y = v => 430 - v * 3.6;
  const bars = [
    {x: 130, v: 12.7, ora: 70.6, lab: "IR baseline", col: C.sub},
    {x: 370, v: 24.3, ora: 35.6, lab: "WQ (join+count)", col: C.orange},
    {x: 610, v: 37.1, ora: 76.6, lab: "this system", col: C.teal}
  ];
  const base = segline(g, [[90, 430], [820, 430]], C.line, 1.5);
  const parts = [...base];
  bars.forEach(b => {
    const h = 430 - y(b.v);
    parts.push(box(g, b.x, y(b.v), 130, h, b.col === C.sub ? "#2c3947" : b.col, b.col));
    parts.push(TX(g, b.x + 65, y(b.v) - 12, b.v.toFixed(1), {"text-anchor": "middle",
      fill: b.col, "font-size": 24}));
    parts.push(TX(g, b.x + 65, 456, b.lab, {"text-anchor": "middle", fill: C.sub,
      "font-size": 14}));
    parts.push(S("line", {x1: b.x - 10, y1: y(b.ora), x2: b.x + 140, y2: y(b.ora),
      stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "6 5"}, g));
    parts.push(TX(g, b.x + 145, y(b.ora) + 5, "ora " + b.ora.toFixed(1),
      {"fill": C.blue, "font-size": 12}));
  });
  TX(g, 90, 128, "accuracy = answer set exactly right", {"fill": C.dim, "font-size": 13});
  const abl = TX(g, 90, 215, "Rule ablation (dev acc): join only 10.6 → +count 23.6 → +superlative 30.7 → all 37.0", {"fill": C.sub, "font-size": 14});
  const note = TX(g, 90, 245, "Oracle tracks logical coverage: the right program exists for 76.6% of questions.", {"fill": C.teal, "font-size": 14});
  const els = [[abl, 0.55], [note, 0.7]];
  return {update: function (t) {
    const n = Math.floor(ramp(t, 0.05, 0.45) * parts.length);
    for (let i = 0; i < parts.length; i++) parts[i].setAttribute("opacity", i < n ? 1 : 0);
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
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
    TX(svg, 40, 54, "Semantic Parsing on Semi-Structured Tables", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Parse questions into typed programs over the table — Pasupat & Liang, ACL 2015 (WikiTableQuestions)", { "font-size": 17, fill: C.sub });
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