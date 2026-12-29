/* CopyNet: Copying in Seq2Seq — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/copynet-acl2016.js"></script>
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

step("The problem: a fixed-vocabulary decoder cannot say names", "Attention shows where to look — but the softmax still only spans V", function (g) {
  TX(g, 60, 130, "source X:", {"fill": C.sub, "font-size": 14});
  const words = ["hello", ",", "my", "name", "is", "Tony", "Jebara", "."];
  const cells = [];
  words.forEach((w, i) => {
    const x = 150 + i * 92;
    const hl = (w === "Tony" || w === "Jebara");
    cells.push(box(g, x, 112, 80, 30, hl ? "#12312a" : "none", hl ? C.teal : C.line));
    cells.push(TX(g, x + 40, 132, w, {"text-anchor": "middle",
      fill: hl ? C.teal : C.ink, "font-size": 14}));
  });
  const dec = chip(g, 300, 190, 360, 44, "decoder: softmax over V ∪ {UNK}", C.sub, 15);
  const vinfo = TX(g, 60, 275, "V = {hello, my, name, is, Tony, ., …}      Jebara ∉ V", {"fill": C.ink, "font-size": 15});
  const unk = TX(g, 60, 305, "…so a source-only word has zero probability mass anywhere to land.", {"fill": C.dim, "font-size": 14});
  const r1 = chip(g, 90, 350, 330, 40, "RNNSearch:  \"… Tony  <unk>  .\"", C.red, 15);
  const r2 = chip(g, 530, 350, 340, 40, "CopyNet:  \"… Tony  Jebara  .\"", C.teal, 15);
  const note = TX(g, 60, 452, "Names, numbers and entities are exactly the words worth copying verbatim.", {"fill": C.orange, "font-size": 15});
  const els = [[dec, 0.25], [vinfo, 0.4], [unk, 0.45], [r1, 0.6], [r2, 0.72], [note, 0.85]];
  return {update: function (t) {
    const n = Math.floor(ramp(t, 0, 0.3) * cells.length);
    for (let i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", i < n ? 1 : 0);
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
  }};
});

step("The model: memory M, two branches, one softmax", "BiRNN encoder keeps a hidden state per source word; the decoder reads it two ways", function (g) {
  const enc = chip(g, 70, 120, 220, 42, "BiRNN encoder", C.sub, 15);
  const hs = [];
  for (let i = 1; i <= 8; i++) {
    hs.push(box(g, 70 + (i - 1) * 46, 200, 38, 34, "#1a222c", C.line));
    hs.push(TX(g, 89 + (i - 1) * 46, 222, "h" + i, {"text-anchor": "middle",
      fill: (i === 5 || i === 6) ? C.teal : C.sub, "font-size": 13}));
  }
  const mlab = TX(g, 70, 262, "memory M — content + position per word", {"fill": C.dim, "font-size": 13});
  const st = chip(g, 130, 320, 120, 42, "state s_t", C.orange, 15);
  const att = segline(g, [[135, 234], [170, 320]], C.blue, 1.5);
  const att2 = segline(g, [[365, 234], [210, 320]], C.blue, 1.5);
  const alab = TX(g, 250, 296, "attentive read c_t", {"fill": C.blue, "font-size": 13});
  const gm = chip(g, 470, 120, 220, 42, "generate-mode  ψ_g(v)", C.blue, 15);
  const cm = chip(g, 470, 200, 220, 42, "copy-mode  ψ_c(x_j)", C.teal, 15);
  const zc = chip(g, 740, 160, 170, 44, "softmax  Z", C.orange, 15);
  const out = chip(g, 755, 270, 140, 42, "y_t", C.ink, 16);
  const l1 = segline(g, [[690, 141], [760, 172]], C.blue, 1.5);
  const l2 = segline(g, [[690, 221], [760, 192]], C.teal, 1.5);
  const l3 = segline(g, [[825, 204], [825, 270]], C.orange, 1.5);
  const sel = segline(g, [[825, 312], [825, 420], [190, 420], [190, 362]], C.orange, 2);
  const slab = TX(g, 380, 410, "selective read ζ(y_t) feeds the copied word's location back", {"fill": C.orange, "font-size": 13});
  const e1 = segline(g, [[180, 162], [180, 200]], C.line, 2);
  const e2 = segline(g, [[580, 162], [580, 200]], C.line, 1.5);
  const els = [[enc, 0.05], [e1[0], 0.08], [mlab, 0.3], [st, 0.35], [alab, 0.4],
    [gm, 0.5], [e2[0], 0.52], [cm, 0.58], [zc, 0.68], [out, 0.74], [slab, 0.82]];
  return {update: function (t) {
    const n = Math.floor(ramp(t, 0.1, 0.25) * 16);
    for (let i = 0; i < hs.length; i++) hs[i].setAttribute("opacity", i < n ? 1 : 0);
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
    for (const l of att.concat(att2)) l.setAttribute("opacity", ramp(t, 0.4, 0.12));
    for (const l of l1.concat(l2, l3)) l.setAttribute("opacity", ramp(t, 0.62, 0.12));
    for (const l of sel) l.setAttribute("opacity", ramp(t, 0.82, 0.15));
  }};
});

step("One softmax over two word sets", "Every score — vocabulary or source — is divided by the same Z", function (g) {
  const eX = S("ellipse", {cx: 260, cy: 280, rx: 150, ry: 95, fill: C.teal,
    opacity: 0, "fill-opacity": 0.12, stroke: C.teal, "stroke-width": 1.5}, g);
  const eV = S("ellipse", {cx: 470, cy: 280, rx: 150, ry: 95, fill: C.blue,
    opacity: 0, "fill-opacity": 0.12, stroke: C.blue, "stroke-width": 1.5}, g);
  const xlab = TX(g, 140, 200, "X  source words", {"fill": C.teal, "font-size": 15});
  const vlab = TX(g, 560, 200, "V  vocabulary", {"fill": C.blue, "font-size": 15});
  const ilab = TX(g, 342, 286, "X ∩ V", {"fill": C.ink, "font-size": 14});
  const ulab = TX(g, 660, 330, "unk", {"fill": C.sub, "font-size": 14});
  const f1 = TX(g, 60, 420, "source-only:  (1/Z) Σ e^ψc(x_j)", {"fill": C.teal, "font-size": 14});
  const f2 = TX(g, 380, 420, "shared:  both terms", {"fill": C.ink, "font-size": 14});
  const f3 = TX(g, 620, 420, "vocab-only:  (1/Z) e^ψg(v_i)", {"fill": C.blue, "font-size": 14});
  const eq = chip(g, 300, 118, 420, 44, "p(y_t|·) = p(y_t, g|·) + p(y_t, c|·)", C.orange, 16);
  const note = TX(g, 60, 468, "No mixing weight, no mode label — the shared Z makes the modes compete inside one softmax.", {"fill": C.orange, "font-size": 14});
  const els = [[eX, 0.05], [xlab, 0.1], [eV, 0.2], [vlab, 0.25], [ilab, 0.3], [ulab, 0.35],
    [eq, 0.5], [f1, 0.62], [f2, 0.7], [f3, 0.78], [note, 0.88]];
  return {update: function (t) {
    for (const e of els) {
      const o = ramp(t, e[1], 0.1);
      if (e[0].tagName === "ellipse") { e[0].setAttribute("opacity", o); e[0].setAttribute("fill-opacity", 0.12 * o); }
      else e[0].setAttribute("opacity", o);
    }
  }};
});

step("Scoring: recall vs pointing", "ψ_g is a linear readout over V; ψ_c scores each source word by its hidden state", function (g) {
  const g1 = chip(g, 90, 125, 380, 44, "ψ_g(y_t = v_i) = v_iᵀ W_o s_t", C.blue, 16);
  const g2 = chip(g, 520, 125, 350, 44, "ψ_c(y_t = x_j) = σ(h_jᵀ W_c s_t)", C.teal, 16);
  const cols = [90, 330, 480, 620, 790];
  const hdr = ["word", "in V?", "generate", "copy", "winner"];
  hdr.forEach((h, i) => TX(g, cols[i], 225, h, {"fill": C.sub, "font-size": 14}));
  const rows = [
    ["Tony", "yes", "high", "—", "generate", C.blue],
    ["Jebara", "no", "0", "high", "COPY", C.teal],
    ["the", "yes", "mid", "low", "generate", C.blue],
  ];
  const rowEls = [];
  rows.forEach((r, i) => {
    const y = 255 + i * 40;
    rowEls.push(box(g, 80, y - 22, 800, 34, "none", C.line));
    r.slice(0, 5).forEach((v, j) => {
      rowEls.push(TX(g, cols[j], y, v, {"fill": j === 4 ? r[5] : C.ink, "font-size": 14}));
    });
  });
  const note = TX(g, 60, 430, "Copy scores use h_j — content plus left/right context — so a word the vocabulary never saw still scores well.", {"fill": C.dim, "font-size": 14});
  const note2 = TX(g, 60, 458, "Several source positions holding the same word have their scores summed.", {"fill": C.dim, "font-size": 14});
  const els = [[g1, 0.15], [g2, 0.28], [note, 0.6], [note2, 0.68]];
  return {update: function (t) {
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
    const n = Math.floor(ramp(t, 0.38, 0.2) * rowEls.length);
    for (let i = 0; i < rowEls.length; i++) {
      rowEls[i].setAttribute("opacity", i < n ? 1 : 0);
    }
  }};
});

step("Selective read: how spans get copied", "After copying a word, the decoder stands at its source position and steps right", function (g) {
  const words = ["h₁", "h₂", "h₃", "h₄", "h₅ Tony", "h₆ Jebara", "h₇ .", "h₈"];
  const cells = [];
  words.forEach((w, i) => {
    const x = 70 + i * 105;
    const hl = (i === 4 || i === 5);
    cells.push(box(g, x, 120, 95, 34, hl ? "#12312a" : "none", hl ? C.teal : C.line));
    cells.push(TX(g, x + 47, 142, w, {"text-anchor": "middle",
      fill: hl ? C.teal : C.sub, "font-size": 12}));
  });
  const eq = chip(g, 90, 195, 470, 44, "ζ(y_t−1) = Σ_τ ρ_tτ h_τ   (0 if y_t−1 not in source)", C.orange, 15);
  const loop = TX(g, 60, 285, "ζ(y_t−1) → s_t → y_t → ζ(y_t)   acts like   location ← location + 1", {"fill": C.ink, "font-size": 15});
  const gx = 320, gy = 315, cw = 42, ch = 30;
  const heat = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 6; c++) {
      const on = (r === c);
      heat.push(box(g, gx + c * (cw + 4), gy + r * (ch + 4), cw, ch,
        on ? C.teal : "#161d26", on ? C.teal : C.line));
    }
  }
  const rlab = TX(g, 250, gy + 62, "decoding steps", {"fill": C.dim, "font-size": 12});
  const clab = TX(g, gx + 60, gy - 8, "source positions", {"fill": C.dim, "font-size": 12});
  const note = TX(g, 60, 478, "This is why a 15-symbol random span copies exactly — no counter, just anchored state updates.", {"fill": C.orange, "font-size": 14});
  const els = [[eq, 0.15], [loop, 0.4], [rlab, 0.5], [clab, 0.55], [note, 0.8]];
  return {update: function (t) {
    const n = Math.floor(ramp(t, 0, 0.25) * cells.length);
    for (let i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", i < n ? 1 : 0);
    const m = Math.floor(ramp(t, 0.55, 0.22) * heat.length);
    for (let i = 0; i < heat.length; i++) heat[i].setAttribute("opacity", i < m ? 1 : 0);
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
  }};
});

step("Headline: copying wins wherever words must be replicated", "Exact match and ROUGE-L and Top-1 — RNNSearch vs CopyNet", function (g) {
  TX(g, 90, 128, "higher is better; Table 1 · Table 3 · Table 4", {"fill": C.sub, "font-size": 13});
  const y = v => 430 - v * 2.6;
  const groups = [
    {x: 130, lab: "synthetic x→xx (exact match)", a: 22.3, b: 98.3},
    {x: 420, lab: "LCSTS R-L, word-based", a: 24.1, b: 32.0},
    {x: 700, lab: "dialogue DS-II Top-1", a: 13.5, b: 50.5},
  ];
  const els = [];
  els.push(S("line", {x1: 80, y1: 430, x2: 890, y2: 430, stroke: C.line, "stroke-width": 1.5}, g));
  groups.forEach(b => {
    els.push(box(g, b.x, y(b.a), 66, 430 - y(b.a), "#2c3947", C.sub));
    els.push(box(g, b.x + 76, y(b.b), 66, 430 - y(b.b), C.teal, C.teal));
    els.push(TX(g, b.x + 33, y(b.a) - 10, b.a.toFixed(1), {"text-anchor": "middle", fill: C.sub, "font-size": 17}));
    els.push(TX(g, b.x + 109, y(b.b) - 10, b.b.toFixed(1), {"text-anchor": "middle", fill: C.teal, "font-size": 20}));
    els.push(TX(g, b.x + 72, 456, b.lab, {"text-anchor": "middle", fill: C.sub, "font-size": 13}));
  });
  const lg1 = box(g, 640, 116, 16, 16, "#2c3947", C.sub);
  const legend = TX(g, 664, 130, "RNNSearch", {"fill": C.sub, "font-size": 14});
  const lg2 = box(g, 780, 116, 16, 16, C.teal, C.teal);
  const legend2 = TX(g, 804, 130, "CopyNet", {"fill": C.ink, "font-size": 14});
  lg1.setAttribute("opacity", 0);
  lg2.setAttribute("opacity", 0);
  legend2.setAttribute("opacity", 0);
  const note = TX(g, 310, 240, "Unseen fillers (DS-II) hit memorization hardest — copying barely notices them.", {"fill": C.orange, "font-size": 14});
  return {update: function (t) {
    const lo = ramp(t, 0.05, 0.1);
    legend.setAttribute("opacity", lo);
    legend2.setAttribute("opacity", lo);
    lg1.setAttribute("opacity", lo);
    lg2.setAttribute("opacity", lo);
    note.setAttribute("opacity", ramp(t, 0.85, 0.12));
    const p = ramp(t, 0.15, 0.55) * (els.length + 3);
    for (let k = 0; k < els.length; k++) {
      els[k].setAttribute("opacity", clamp(p - k, 0, 1));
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
    TX(svg, 40, 54, "CopyNet: Copying in Seq2Seq", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Generate-mode and copy-mode compete under one softmax — Gu et al., ACL 2016", { "font-size": 17, fill: C.sub });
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