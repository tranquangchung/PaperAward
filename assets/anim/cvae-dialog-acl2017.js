/* CVAE Dialog: Diverse Chatbot Replies — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/cvae-dialog-acl2017.js"></script>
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

step("The problem: every sampled reply is the same intent", "Softmax sampling adds word-level noise, not discourse-level variety", function (g) {
  TX(g, 60, 130, "A:", {"fill": C.sub, "font-size": 15});
  const q = chip(g, 100, 108, 560, 40, "\u201care they doing a lot of recycling out in Georgia?\u201d", C.ink, 15);
  TX(g, 60, 190, "B (baseline + sampling, Table 2):", {"fill": C.sub, "font-size": 14});
  const reps = ["\u201cwell I\u2019m a graduate student\u2026\u201d", "\u201cwell I was in last year\u2026\u201d",
                "\u201cwell I don\u2019t know\u2026\u201d", "\u201cwell I\u2019m not sure\u2026\u201d"];
  const bs = [];
  reps.forEach((r, i) => {
    bs.push(box(g, 100 + (i % 2) * 390, 210 + Math.floor(i / 2) * 62, 360, 44, "#2a1620", C.red));
    bs.push(TX(g, 120 + (i % 2) * 390, 238 + Math.floor(i / 2) * 62, r, {"fill": C.ink, "font-size": 14}));
  });
  const pre = TX(g, 100, 366, "All four share the prefix \u201cwell I\u2019m\u2026\u201d \u2014 one intent, four word shuffles.", {"fill": C.dim, "font-size": 14});
  const note = TX(g, 60, 448, "Dozens of replies are actually valid \u2014 the fix must choose the INTENT first.", {"fill": C.orange, "font-size": 15});
  const els = [[q, 0.05], [bs[0], 0.2], [bs[1], 0.3], [bs[2], 0.4], [bs[3], 0.5], [pre, 0.62], [note, 0.8]];
  return {update: function (t) {
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
  }};
});

step("The idea: a latent intent between context and reply", "Graphical model (Fig. 2): the response x depends on context c only through z", function (g) {
  TX(g, 60, 130, "One context, many valid replies:", {"fill": C.sub, "font-size": 14});
  const opts = ["statement about my job", "yes / no answer", "ask for clarification", "backchannel \u201cuh-huh\u201d"];
  const ob = [];
  opts.forEach((o, i) => {
    ob.push(box(g, 60, 150 + i * 52, 270, 40, "#12312a", C.teal));
    ob.push(TX(g, 80, 176 + i * 52, o, {"fill": C.ink, "font-size": 14}));
  });
  const gc = chip(g, 470, 250, 110, 46, "c", C.sub, 18);
  const gz = chip(g, 640, 250, 110, 46, "z", C.teal, 18);
  const gx = chip(g, 810, 250, 110, 46, "x", C.ink, 18);
  const l1 = segline(g, [[580, 273], [640, 273]], C.blue, 2);
  const l2 = segline(g, [[750, 273], [810, 273]], C.blue, 2);
  const l3 = segline(g, [[525, 250], [695, 175]], C.dim, 1.5);
  const l4 = segline(g, [[695, 175], [865, 250]], C.dim, 1.5);
  const clab = TX(g, 448, 340, "context: prior turns", {"fill": C.dim, "font-size": 12});
  const zlab = TX(g, 652, 340, "intent", {"fill": C.teal, "font-size": 12});
  const xlab = TX(g, 810, 340, "response", {"fill": C.dim, "font-size": 12});
  const note = TX(g, 460, 396, "Train: z inferred from (x, c).", {"fill": C.ink, "font-size": 14});
  const note2 = TX(g, 460, 420, "Test: sample z from the prior, decode greedily \u2014 diversity lives in z.", {"fill": C.ink, "font-size": 14});
  const els = [[gc, 0.1], [gz, 0.25], [gx, 0.4], [l1[0], 0.3], [l2[0], 0.45], [l3[0], 0.55], [l4[0], 0.6],
               [clab, 0.5], [zlab, 0.5], [xlab, 0.5], [note, 0.72], [note2, 0.78]];
  return {update: function (t) {
    const n = Math.floor(ramp(t, 0, 0.3) * ob.length);
    for (let i = 0; i < ob.length; i++) ob[i].setAttribute("opacity", i < n ? 1 : 0);
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
  }};
});

step("The machinery: conditional VAE with a KL tug-of-war", "Recognition net reads the truth; the prior must meet it halfway", function (g) {
  const xin = chip(g, 70, 130, 200, 42, "response x  +  context c", C.sub, 14);
  const rec = chip(g, 340, 130, 210, 42, "recognition  q(z|x,c)", C.blue, 14);
  const mu = chip(g, 630, 108, 150, 38, "\u03bc, \u03c3\u00b2", C.blue, 14);
  const pin = chip(g, 70, 250, 200, 42, "context c", C.sub, 14);
  const pri = chip(g, 340, 250, 210, 42, "prior  p(z|c)", C.orange, 14);
  const mup = chip(g, 630, 228, 150, 38, "\u03bc\u2032, \u03c3\u2032\u00b2", C.orange, 14);
  const l1 = segline(g, [[270, 151], [340, 151]], C.blue, 2);
  const l2 = segline(g, [[550, 151], [630, 127]], C.blue, 2);
  const l3 = segline(g, [[270, 271], [340, 271]], C.orange, 2);
  const l4 = segline(g, [[550, 271], [630, 247]], C.orange, 2);
  const kl = segline(g, [[705, 146], [705, 228]], C.red, 2.5);
  const kllab = TX(g, 725, 192, "KL(q \u2016 p)", {"fill": C.red, "font-size": 14});
  const zs = chip(g, 630, 330, 220, 42, "z = \u03bc + \u03c3\u2299\u03b5", C.teal, 15);
  const l5 = segline(g, [[705, 266], [720, 330]], C.teal, 2);
  const dec = chip(g, 340, 330, 210, 42, "decoder GRU \u2192 x\u0302", C.ink, 14);
  const l6 = segline(g, [[630, 351], [550, 351]], C.teal, 2);
  const lb1 = TX(g, 70, 120, "training: infer z from the true reply", {"fill": C.dim, "font-size": 13});
  const lb2 = TX(g, 70, 240, "test: no reply available \u2014 prior only", {"fill": C.dim, "font-size": 13});
  const lb3 = TX(g, 70, 420, "L = \u2212KL( q(z|x,c) \u2016 p(z|c) ) + E_q[ log p(x | z, c) ]", {"fill": C.ink, "font-size": 15});
  const lb4 = TX(g, 70, 450, "KL pulls the two Gaussians together so a prior sample stays in-distribution for the decoder.", {"fill": C.dim, "font-size": 13});
  const els = [[xin, 0.05], [rec, 0.15], [l1[0], 0.2], [mu, 0.25], [l2[0], 0.3],
               [pin, 0.35], [pri, 0.42], [l3[0], 0.46], [mup, 0.5], [l4[0], 0.54],
               [kl[0], 0.6], [kllab, 0.62], [l5[0], 0.66], [zs, 0.7], [l6[0], 0.74], [dec, 0.76],
               [lb1, 0.28], [lb2, 0.44], [lb3, 0.84], [lb4, 0.9]];
  return {update: function (t) {
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
  }};
});

step("kgCVAE: steer the intent with dialog acts", "Table 2 — same context, greedy decoder, different speech acts", function (g) {
  TX(g, 60, 126, "A: \u201care they doing a lot of recycling out in Georgia?\u201d", {"fill": C.sub, "font-size": 14});
  TX(g, 60, 170, "prior sample \u2192 z  \u2192  act y\u2032 = MLP_y(z, c)  \u2192  greedy decoder", {"fill": C.teal, "font-size": 14});
  const rows = [
    ["z\u2081", "non-understand", "\u201cpardon\u201d"],
    ["z\u2082", "statement", "\u201coh you\u2019re not going to have a curbside pick up here\u201d"],
    ["z\u2083", "yes-answer", "\u201cyeah so\u201d"],
  ];
  const rg = [];
  rows.forEach((r, i) => {
    const y = 200 + i * 62;
    rg.push(chip(g, 70, y, 60, 40, r[0], C.teal, 14));
    rg.push(chip(g, 160, y, 190, 40, r[1], C.orange, 13));
    rg.push(box(g, 380, y, 530, 40, "#1a222c", C.line));
    rg.push(TX(g, 396, y + 26, r[2], {"fill": C.ink, "font-size": 14}));
  });
  const note = TX(g, 60, 470, "Dialog acts (42 types) are auxiliary training targets: z must encode the act too.", {"fill": C.dim, "font-size": 13});
  const els = [[rg[0], 0.1], [rg[1], 0.14], [rg[2], 0.18], [rg[3], 0.28], [rg[4], 0.32],
               [rg[5], 0.36], [rg[6], 0.46], [rg[7], 0.5], [rg[8], 0.54], [note, 0.7]];
  return {update: function (t) {
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
  }};
});

step("Curing the vanishing latent: bag-of-words loss", "Penn Treebank VAE, Table 3 — KL cost keeps the intent alive", function (g) {
  const setups = ["Standard", "KLA", "BOW", "BOW+KLA"];
  const kl = [0.05, 2.02, 7.41, 15.94];
  const ppl = [122.0, 111.5, 97.72, 73.04];
  TX(g, 120, 130, "KL cost  (higher = latent used)", {"fill": C.sub, "font-size": 14});
  TX(g, 560, 130, "perplexity  (lower = better)", {"fill": C.sub, "font-size": 14});
  const kb = [], pb = [], lb = [];
  for (let i = 0; i < 4; i++) {
    const x1 = 120 + i * 90, h1 = Math.max(kl[i] * 10, 4);
    kb.push(box(g, x1, 340 - h1, 60, h1, "#12312a", C.teal));
    kb.push(TX(g, x1 + 30, 332 - h1, kl[i].toFixed(2), {"text-anchor": "middle", fill: C.teal, "font-size": 13}));
    lb.push(TX(g, x1 + 30, 362, setups[i], {"text-anchor": "middle", fill: C.sub, "font-size": 12}));
    const x2 = 560 + i * 90, h2 = ppl[i] * 1.5;
    pb.push(box(g, x2, 340 - h2, 60, h2, "#2a2016", C.orange));
    pb.push(TX(g, x2 + 30, 332 - h2, String(ppl[i]), {"text-anchor": "middle", fill: C.orange, "font-size": 13}));
  }
  const ax = segline(g, [[100, 340], [900, 340]], C.line, 1.5);
  const n1 = TX(g, 100, 420, "Standard KL annealing collapses to KL \u2248 0 \u2014 the decoder reconstructs without z.", {"fill": C.dim, "font-size": 14});
  const n2 = TX(g, 100, 448, "BOW loss scores words order-free, so only real content in z can minimize it.", {"fill": C.ink, "font-size": 14});
  const n3 = TX(g, 100, 476, "Result: KL 0.05 \u2192 15.94 and perplexity 122.0 \u2192 73.04.", {"fill": C.teal, "font-size": 15});
  const els = [[kb[0], 0.15], [kb[2], 0.27], [kb[4], 0.39], [kb[6], 0.51],
               [lb[0], 0.15], [lb[1], 0.27], [lb[2], 0.39], [lb[3], 0.51],
               [pb[0], 0.15], [pb[1], 0.21], [pb[2], 0.27], [pb[3], 0.33],
               [pb[4], 0.39], [pb[5], 0.45], [pb[6], 0.51], [pb[7], 0.57],
               [ax[0], 0.05], [n1, 0.66], [n2, 0.74], [n3, 0.84]];
  return {update: function (t) {
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
  }};
});

step("Headline: precision AND recall improve together", "Table 1, Switchboard — the only model that beats the baseline on both", function (g) {
  const groups = [["BLEU-4 prec", 0.226, 0.262], ["BLEU-4 rec", 0.215, 0.272], ["DA rec", 0.514, 0.604]];
  const bars = [], gl = [];
  for (let i = 0; i < 3; i++) {
    const gx = 140 + i * 260;
    const h1 = groups[i][1] * 380, h2 = groups[i][2] * 380;
    bars.push([box(g, gx, 380 - h1, 70, h1, "#2a1620", C.red), 0.15 + i * 0.12]);
    bars.push([TX(g, gx + 35, 372 - h1, groups[i][1].toFixed(3), {"text-anchor": "middle", fill: C.red, "font-size": 14}), 0.2 + i * 0.12]);
    bars.push([box(g, gx + 90, 380 - h2, 70, h2, "#12312a", C.teal), 0.25 + i * 0.12]);
    bars.push([TX(g, gx + 125, 372 - h2, groups[i][2].toFixed(3), {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.3 + i * 0.12]);
    gl.push([TX(g, gx + 80, 410, groups[i][0], {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.15 + i * 0.12]);
  }
  const ax = segline(g, [[100, 380], [900, 380]], C.line, 1.5);
  const lg1 = box(g, 140, 120, 22, 22, "#2a1620", C.red);
  const lt1 = TX(g, 172, 137, "Baseline (softmax sampling)", {"fill": C.sub, "font-size": 13});
  const lg2 = box(g, 430, 120, 22, 22, "#12312a", C.teal);
  const lt2 = TX(g, 462, 137, "kgCVAE (sampled latent + greedy)", {"fill": C.sub, "font-size": 13});
  const n1 = TX(g, 100, 452, "Word-level sampling trades precision for recall; the latent gains both.", {"fill": C.ink, "font-size": 15});
  const n2 = TX(g, 100, 478, "DA recall 0.514 \u2192 0.604: the latent captures discourse, not just wording.", {"fill": C.teal, "font-size": 14});
  const els = [[lg1, 0.05], [lt1, 0.05], [lg2, 0.05], [lt2, 0.05], [ax[0], 0.05]];
  const all = els.concat(bars, gl);
  return {update: function (t) {
    for (const e of all) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
    n1.setAttribute("opacity", ramp(t, 0.78, 0.1));
    n2.setAttribute("opacity", ramp(t, 0.86, 0.1));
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
    TX(svg, 40, 54, "CVAE Dialog: Diverse Chatbot Replies", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A latent intent between context and response — Zhao et al., ACL 2017", { "font-size": 17, fill: C.sub });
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