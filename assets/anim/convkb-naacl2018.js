/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
  step("2018: knowledge bases store facts as triples — and the old score functions each miss a piece.",
    "Table 1 · how TransE, ConvE and ConvKB score (h, r, t)", function (g) {
    var gs = [];
    var rows = [
      { y: 126, t: "TransE", f: "f = ‖vh + vr − vt‖p", d: "transitional: r moves h toward t, but only as whole-vector shifts", col: C.line },
      { y: 226, t: "ConvE", f: "f = g(vec(g([bvh, bvr] ∗ Ω)) W) · vt", d: "first CNN for KBs — but 3×3 filters see only h and r; vt enters at the end", col: C.line },
      { y: 326, t: "ConvKB", f: "f = concat(g([vh, vr, vt] ∗ Ω)) · w", d: "1×3 filters span the WHOLE triple: same dimension of h, r, t read together", col: C.teal }
    ];
    var b1 = S("g", null, g); gs.push(b1);
    rows.forEach(function (r) {
      S("rect", { x: 40, y: r.y, width: 880, height: 84, rx: 10, fill: "none", stroke: r.col, "stroke-width": r.t === "ConvKB" ? 2.5 : 1.5 }, b1);
      TX(b1, 60, r.y + 28, r.t, { fill: r.t === "ConvKB" ? C.teal : C.ink, "font-size": 17, "font-weight": 800 });
      TX(b1, 170, r.y + 28, r.f, { fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(b1, 170, r.y + 56, r.d, { fill: C.sub, "font-size": 12.5 });
    });
    var b2 = S("g", null, g); gs.push(b2);
    TX(b2, 40, 448, "The gap ConvKB targets: global relationships among same-dimension entries of (vh, vr, vt).", { fill: C.sub, "font-size": 13 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("The triple matrix: stack vh, vr, vt and slide a 1×3 filter down every row.",
    "Section 2 + Figure 1 · k = 4, τ = 3 filters, g = ReLU", function (g) {
    var gs = [];
    var mx = S("g", null, g); gs.push(mx);
    var x0 = 80, y0 = 170, cw = 46, ch = 32;
    ["h", "r", "t"].forEach(function (n, c) { TX(mx, x0 + c * cw + 14, y0 - 14, n, { fill: C.ink, "font-size": 15, "font-weight": 800 }); });
    for (var r = 0; r < 4; r++) for (var c = 0; c < 3; c++) {
      S("rect", { x: x0 + c * cw, y: y0 + r * ch, width: cw, height: ch, fill: "none", stroke: C.line, "stroke-width": 1.5 }, mx);
    }
    TX(mx, 30, 240, "k = 4", { fill: C.sub, "font-size": 13 });
    TX(mx, 60, 340, "A = [vh, vr, vt] ∈ ℝ^(k×3)", { fill: C.sub, "font-size": 13.5 });
    var cols = [C.red, C.blue, C.orange];
    var labels = ["ω₁ = [1, 1, −1]", "ω₂ learned", "ω₃ learned"];
    var fl = S("g", null, g); gs.push(fl);
    for (var i = 0; i < 3; i++) {
      var fy = 130 + i * 100;
      for (var c = 0; c < 3; c++) S("rect", { x: 310 + c * 28, y: fy, width: 28, height: 24, fill: cols[i], opacity: 0.9 }, fl);
      TX(fl, 310, fy + 48, labels[i], { fill: C.sub, "font-size": 12.5 });
      arrow(fl, 226, 200 + i * 50, 302, fy + 12, cols[i]);
    }
    var fm = S("g", null, g); gs.push(fm);
    for (var i = 0; i < 3; i++) {
      var fy = 130 + i * 100;
      var top = 120 + i * 110;
      arrow(fm, 402, fy + 12, 550, top + 50, cols[i]);
      for (var r = 0; r < 4; r++) S("rect", { x: 560, y: top + r * 26, width: 26, height: 26, fill: cols[i], opacity: 0.55 }, fm);
      TX(fm, 600, top + 55, "v" + (i + 1) + " = g(ω ∙ A(i,:) + b)", { fill: C.sub, "font-size": 12.5 });
    }
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Concatenate the maps, dot with w, and train against corrupted triples.",
    "Section 2 · score function + logistic ranking loss", function (g) {
    var gs = [];
    var sc = S("g", null, g); gs.push(sc);
    S("rect", { x: 40, y: 120, width: 880, height: 70, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, sc);
    TX(sc, 60, 150, "f(h, r, t) = concat(g([vh, vr, vt] ∗ Ω)) · w", { fill: C.teal, "font-size": 19, "font-weight": 800 });
    TX(sc, 60, 176, "τ maps flattened into one ℝ^(τk) vector; shared w ∈ ℝ^(τk×1) turns it into a single score", { fill: C.sub, "font-size": 12.5 });
    var ls = S("g", null, g); gs.push(ls);
    S("rect", { x: 40, y: 206, width: 880, height: 70, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, ls);
    TX(ls, 60, 236, "L = Σ log(1 + exp(l(h,r,t) ∙ f(h,r,t))) + (λ/2)‖w‖²", { fill: C.ink, "font-size": 18, "font-weight": 700 });
    TX(ls, 60, 262, "l = +1 for valid triples, −1 for corrupted ones; λ = 0.001; Adam, batch 256, ≤ 200 epochs", { fill: C.sub, "font-size": 12.5 });
    var cg = S("g", null, g); gs.push(cg);
    S("rect", { x: 40, y: 296, width: 430, height: 120, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, cg);
    TX(cg, 60, 324, "valid triple (h, r, t) ∈ G", { fill: C.teal, "font-size": 13.5, "font-weight": 700 });
    TX(cg, 60, 350, "(Tom, sibling, 2) — label +1", { fill: C.sub, "font-size": 12.5 });
    TX(cg, 60, 374, "score must go UP", { fill: C.sub, "font-size": 12.5 });
    S("rect", { x: 490, y: 296, width: 430, height: 120, rx: 10, fill: "none", stroke: C.red, "stroke-width": 1.5 }, cg);
    TX(cg, 510, 324, "corrupted triple ∈ G′", { fill: C.red, "font-size": 13.5, "font-weight": 700 });
    TX(cg, 510, 350, "swap h or t (Bernoulli trick):", { fill: C.sub, "font-size": 12.5 });
    TX(cg, 510, 374, "(Jerry, sibling, 2) — label −1", { fill: C.sub, "font-size": 12.5 });
    TX(cg, 510, 398, "score must go DOWN", { fill: C.sub, "font-size": 12.5 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("One setting choice turns ConvKB back into plain TransE.",
    "Section 2 · the reduction that shows ConvKB strictly generalizes TransE", function (g) {
    var gs = [];
    var st = S("g", null, g); gs.push(st);
    var sets = ["τ = 1  (a single filter)", "b = 0  (no bias)", "g(x) = |x|  (absolute value)", "ω = [1, 1, −1]  (fixed)", "w = 1  (fixed)"];
    sets.forEach(function (s, i) {
      var y = 130 + i * 52;
      S("rect", { x: 60, y: y, width: 330, height: 40, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, st);
      TX(st, 80, y + 26, s, { fill: C.ink, "font-size": 14.5, "font-weight": 700 });
    });
    var out = S("g", null, g); gs.push(out);
    arrow(out, 410, 260, 500, 260, C.teal);
    S("rect", { x: 510, y: 200, width: 400, height: 120, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, out);
    TX(out, 535, 240, "f = ‖vh + vr − vt‖₁", { fill: C.teal, "font-size": 22, "font-weight": 800 });
    TX(out, 535, 272, "the classic TransE translation score", { fill: C.sub, "font-size": 13 });
    TX(out, 535, 296, "ConvKB ⊃ TransE", { fill: C.ink, "font-size": 14, "font-weight": 800 });
    TX(out, 40, 420, "So the learned filters are the whole story: they keep translational patterns where they help", { fill: C.sub, "font-size": 13 });
    TX(out, 40, 442, "and add gates, cancellations and switches that no fixed [1, 1, −1] can express.", { fill: C.sub, "font-size": 13 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Two non-reversible benchmarks, Filtered protocol: ConvKB wins on both.",
    "Table 3 · WN18RR (40,943 entities) and FB15k-237 (14,541 entities)", function (g) {
    var gs = [];
    var tb = S("g", null, g); gs.push(tb);
    var cols = ["Model", "MR", "MRR", "H@10"];
    var rows = [
      ["TransE (ours)", "347", "0.294", "46.5"],
      ["ConvE", "246", "0.316", "49.1"],
      ["ConvKB", "257", "0.396", "51.7"]
    ];
    var xs = [60, 300, 430, 560];
    cols.forEach(function (c, i) { TX(tb, xs[i], 140, c, { fill: C.dim, "font-size": 13, "font-weight": 800 }); });
    rows.forEach(function (r, ri) {
      var y = 172 + ri * 34;
      r.forEach(function (cell, ci) {
        var hl = r[0] === "ConvKB";
        TX(tb, xs[ci], y, cell, { fill: hl ? C.teal : C.ink, "font-size": 14.5, "font-weight": hl ? 800 : 500 });
      });
    });
    var wn = S("g", null, g); gs.push(wn);
    S("rect", { x: 60, y: 290, width: 560, height: 96, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, wn);
    TX(wn, 80, 318, "WN18RR, ConvKB:  MR 2554 · MRR 0.248 · H@10 52.5", { fill: C.ink, "font-size": 14.5, "font-weight": 700 });
    TX(wn, 80, 344, "best MR and best Hits@10 on WN18RR; ConvE keeps MRR (0.46)", { fill: C.sub, "font-size": 12.5 });
    TX(wn, 80, 368, "vs TransE: 90 lower MR (~26%), +0.102 MRR (>34% rel.)", { fill: C.sub, "font-size": 12.5 });
    var bars = S("g", null, g); gs.push(bars);
    TX(bars, 680, 170, "FB15k-237 MRR", { fill: C.dim, "font-size": 13, "font-weight": 800 });
    var bl = [["TransE", 0.294, C.slate], ["ConvE", 0.316, C.blue], ["ConvKB", 0.396, C.teal]];
    bl.forEach(function (b, i) {
      var y = 190 + i * 58;
      TX(bars, 660, y + 16, b[0], { fill: C.sub, "font-size": 12.5 });
      S("rect", { x: 660, y: y + 24, width: 240 * b[1], height: 18, rx: 4, fill: b[2], opacity: 0.85 }, bars);
      TX(bars, 660 + 240 * b[1] + 8, y + 38, b[1].toFixed(3), { fill: C.ink, "font-size": 12.5, "font-weight": 700 });
    });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Headline: a tiny CNN over triples beats the translation and 2D-conv baselines.",
    "ConvKB — Nguyen et al., NAACL 2018 · code: github.com/daiquocnguyen/ConvKB", function (g) {
    var gs = [];
    var t1 = S("g", null, g); gs.push(t1);
    var tiles = [
      { x: 40, big: "0.396", lab: "MRR on FB15k-237", sub: "TransE 0.294 · ConvE 0.316", col: C.teal },
      { x: 350, big: "51.7", lab: "Hits@10 on FB15k-237 (%)", sub: "TransE 46.5 · ConvE 49.1", col: C.teal },
      { x: 660, big: "52.5", lab: "Hits@10 on WN18RR (%)", sub: "best MR too: 2554", col: C.teal }
    ];
    tiles.forEach(function (tl) {
      S("rect", { x: tl.x, y: 140, width: 270, height: 150, rx: 12, fill: "none", stroke: tl.col, "stroke-width": 2 }, t1);
      TX(t1, tl.x + 24, 205, tl.big, { fill: tl.col, "font-size": 44, "font-weight": 800 });
      TX(t1, tl.x + 24, 238, tl.lab, { fill: C.ink, "font-size": 13.5, "font-weight": 700 });
      TX(t1, tl.x + 24, 262, tl.sub, { fill: C.sub, "font-size": 12 });
    });
    var t2 = S("g", null, g); gs.push(t2);
    TX(t2, 40, 350, "The takeaway: one 1×3 filter reading h, r, t of the same dimension is enough", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    TX(t2, 40, 376, "to generalize TransE — and a bank of them beats every 2018 baseline.", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    TX(t2, 40, 420, "Cited ~857 times · standard KGC baseline · filters: τ = 500 (WN18RR), τ = 50 (FB15k-237)", { fill: C.sub, "font-size": 12.5 });
    S("rect", { x: 40, y: 448, width: 880, height: 10, rx: 5, fill: C.line, opacity: 0.5 }, t2);
    S("rect", { x: 40, y: 448, width: 880, height: 10, rx: 5, fill: C.teal, opacity: 0.8 }, t2);
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "A Novel Embedding Model for KB Completion Based on a CNN", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Nguyen et al. - NAACL 2018: ConvKB slides 1x3 filters over the triple matrix; beats TransE and ConvE", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
