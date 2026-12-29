/* LSR (Lu et al., ECCV 2012):
 * Robust and Efficient Subspace Segmentation via Least Squares Regression -
 * Ridge-regression clustering criterion, EBD block-diagonal conditions, grouping effect,
 * closed-form solution - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/lsr-eccv2012.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  function cl01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  step("Data lives in a union of subspaces; the job is to label every sample with its subspace.",
    "LSR - scene 1 of 5: the subspace segmentation problem", function (g) {
    var geo = S("g", { opacity: 0 }, g);
    S("line", { x1: 60, y1: 250, x2: 330, y2: 250, stroke: C.teal, "stroke-width": 2 }, geo);
    S("line", { x1: 100, y1: 320, x2: 300, y2: 130, stroke: C.orange, "stroke-width": 2 }, geo);
    S("circle", { cx: 120, cy: 250, r: 5, fill: C.teal }, geo);
    S("circle", { cx: 180, cy: 250, r: 5, fill: C.teal }, geo);
    S("circle", { cx: 250, cy: 250, r: 5, fill: C.teal }, geo);
    S("circle", { cx: 150, cy: 272, r: 5, fill: C.orange }, geo);
    S("circle", { cx: 200, cy: 225, r: 5, fill: C.orange }, geo);
    S("circle", { cx: 250, cy: 177, r: 5, fill: C.orange }, geo);
    TX(geo, 60, 360, "two subspaces in the plane", { "font-size": 12, fill: C.sub });
    TX(geo, 60, 378, "every dot: one sample, one hidden label", { "font-size": 12, fill: C.dim });
    var bul = S("g", { opacity: 0 }, g);
    var lines = ["n samples X drawn from a union of k subspaces",
      "goal: recover which subspace made each sample",
      "spectral recipe: build affinity W, then cut it",
      "2012: SSC (l1) and LRR (nuclear norm) - iterative",
      "both hope their optimum comes out block diagonal"];
    for (var i = 0; i < lines.length; i++) {
      TX(bul, 400, 150 + i * 32, lines[i], { "font-size": 14, fill: i === 4 ? C.ink : C.sub });
    }
    var ch = S("g", { opacity: 0 }, g);
    var chips = [["union of subspaces", "each cluster = one subspace"], ["Hopkins155", "156 motion sequences"], ["Yale B", "faces, 5-10 classes"]];
    for (i = 0; i < 3; i++) {
      var cx = 180 + i * 300;
      S("rect", { x: cx - 130, y: 408, width: 260, height: 62, rx: 10, fill: "#141b23", stroke: C.line }, ch);
      TX(ch, cx, 436, chips[i][0], { "font-size": 18, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(ch, cx, 458, chips[i][1], { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    }
    return {
      update: function (tt) {
        geo.setAttribute("opacity", cl01(tt * 3));
        bul.setAttribute("opacity", cl01(tt * 3 - 0.7));
        ch.setAttribute("opacity", cl01(tt * 3 - 1.4));
      }
    };
  });
  step("If the objective prefers block-diagonal matrices, independent subspaces force that optimum.",
    "LSR - scene 2 of 5: the EBD conditions (Theorem 2)", function (g) {
    function mat(x, coupled) {
      var m = S("g", { opacity: 0 }, g);
      for (var r = 0; r < 6; r++) {
        for (var c = 0; c < 6; c++) {
          var diag = (r / 3 | 0) === (c / 3 | 0);
          var fill = diag ? "rgba(45,212,167,0.4)" : (coupled ? "rgba(248,113,113,0.3)" : "#232a33");
          S("rect", { x: x + c * 16, y: 150 + r * 16, width: 15, height: 15, fill: fill }, m);
        }
      }
      return m;
    }
    var m1 = mat(70, true);
    var m2 = mat(250, false);
    TX(m1, 70, 268, "coupled Z (feasible)", { "font-size": 12, fill: C.sub });
    TX(m2, 250, 268, "block-diagonal Z_D", { "font-size": 12, fill: C.sub });
    var ar = S("g", { opacity: 0 }, g);
    S("line", { x1: 175, y1: 200, x2: 235, y2: 200, stroke: C.ink, "stroke-width": 2 }, ar);
    TX(ar, 178, 188, "EBD (2)", { "font-size": 12, fill: C.teal });
    var con = S("g", { opacity: 0 }, g);
    var cl = ["(1) f invariant to sample permutations",
      "(2) f(Z) > f(Z_D) unless blocks uncoupled",
      "(3) f(Z_D) = f(A) + f(D)",
      "=> independent subspaces => Z* block diagonal"];
    for (var i = 0; i < cl.length; i++) {
      TX(con, 420, 150 + i * 34, cl[i], { "font-size": 14, fill: i === 3 ? C.teal : C.sub });
    }
    var note = S("g", { opacity: 0 }, g);
    TX(note, 70, 420, "Table 1: SSC, LRR, MSR and SSQP all satisfy (1)-(3) - special cases of one framework.", { "font-size": 13, fill: C.dim });
    TX(note, 70, 444, "Example (5): the rank model fails even on orthogonal subspaces - the nuclear norm is its own criterion.", { "font-size": 13, fill: C.dim });
    return {
      update: function (tt) {
        m1.setAttribute("opacity", cl01(tt * 3));
        m2.setAttribute("opacity", cl01(tt * 3 - 0.4));
        ar.setAttribute("opacity", cl01(tt * 3 - 0.8));
        con.setAttribute("opacity", cl01(tt * 3 - 1.2));
        note.setAttribute("opacity", cl01(tt * 3 - 1.8));
      }
    };
  });
  step("LSR is ridge regression as a criterion: one matrix inverse gives every coefficient.",
    "LSR - scene 3 of 5: objective, closed form, and why it is fast", function (g) {
    var card = S("g", { opacity: 0 }, g);
    S("rect", { x: 70, y: 110, width: 500, height: 150, rx: 10, fill: "#141b23", stroke: C.line }, card);
    TX(card, 90, 150, "min ||X - XZ||^2_F + lambda ||Z||^2_F    (15)", { "font-size": 17, fill: C.ink });
    TX(card, 90, 190, "Z* = (X^T X + lambda I)^-1 X^T X    (18)", { "font-size": 17, fill: C.teal });
    TX(card, 90, 228, "one n x n inverse - no iterations, no SVD cascade", { "font-size": 12, fill: C.dim });
    var bars = S("g", { opacity: 0 }, g);
    TX(bars, 90, 300, "Hopkins155 affinity time (s) - lower better", { "font-size": 13, fill: C.sub });
    var rows = [["SSC", 149.70, "#5b6472"], ["LRR", 129.30, "#5b6472"], ["LSR2", 21.35, C.teal]];
    for (var i = 0; i < 3; i++) {
      var y = 320 + i * 42;
      TX(bars, 90, y + 14, rows[i][0], { "font-size": 13, fill: C.sub });
      S("rect", { x: 190, y: y, width: rows[i][1] * 2.2, height: 20, rx: 4, fill: rows[i][2] }, bars);
      TX(bars, 198 + rows[i][1] * 2.2, y + 15, rows[i][1].toFixed(2) + " s", { "font-size": 13, fill: C.ink });
    }
    var notes = S("g", { opacity: 0 }, g);
    var nl = ["SSC: non-smooth l1 per sample", "LRR: hundreds of SVDs (inexact ALM)",
      "LSR: a single matrix inverse", "", "rank(Z*) = rank(X) is a side effect;", "the grouping effect is the mechanism"];
    for (i = 0; i < nl.length; i++) {
      TX(notes, 620, 150 + i * 32, nl[i], { "font-size": 13, fill: i === 5 ? C.teal : C.dim });
    }
    return {
      update: function (tt) {
        card.setAttribute("opacity", cl01(tt * 3));
        bars.setAttribute("opacity", cl01(tt * 3 - 0.8));
        notes.setAttribute("opacity", cl01(tt * 3 - 1.6));
      }
    };
  });
  step("Correlated samples get provably near-equal coefficients: the grouping effect.",
    "LSR - scene 4 of 5: Theorem 7 and the grouping bound", function (g) {
    var dia = S("g", { opacity: 0 }, g);
    S("line", { x1: 90, y1: 320, x2: 330, y2: 170, stroke: C.teal, "stroke-width": 2 }, dia);
    S("line", { x1: 90, y1: 320, x2: 330, y2: 340, stroke: C.red, "stroke-width": 2 }, dia);
    S("circle", { cx: 210, cy: 245, r: 6, fill: C.teal }, dia);
    S("circle", { cx: 250, cy: 220, r: 6, fill: C.teal }, dia);
    S("circle", { cx: 300, cy: 336, r: 6, fill: C.red }, dia);
    TX(dia, 150, 150, "x_i, x_j: correlation r near 1", { "font-size": 13, fill: C.teal });
    TX(dia, 240, 372, "one unrelated sample", { "font-size": 12, fill: C.red });
    var card = S("g", { opacity: 0 }, g);
    S("rect", { x: 430, y: 110, width: 500, height: 92, rx: 10, fill: "#141b23", stroke: C.line }, card);
    TX(card, 450, 148, "||z*_i - z*_j||_2 / ||y||_2  <=  (1/lambda) sqrt(2(1-r))", { "font-size": 16, fill: C.ink });
    TX(card, 450, 180, "Theorem 7 (Eq. 20) - a tight bound", { "font-size": 12, fill: C.dim });
    var gauge = S("g", { opacity: 0 }, g);
    TX(gauge, 450, 240, "bound size at lambda = 1", { "font-size": 13, fill: C.sub });
    var gs = [["r = 0", 1.414, "1.41"], ["r = 0.9", 0.447, "0.45"], ["r = 0.99", 0.141, "0.14"]];
    for (var i = 0; i < 3; i++) {
      var y = 260 + i * 46;
      TX(gauge, 450, y + 14, gs[i][0], { "font-size": 13, fill: C.sub });
      S("rect", { x: 540, y: y, width: 260 * gs[i][1] / 1.414, height: 18, rx: 4, fill: C.blue }, gauge);
      TX(gauge, 548 + 260 * gs[i][1] / 1.414, y + 14, gs[i][2], { "font-size": 12, fill: C.ink });
    }
    var foot = S("g", { opacity: 0 }, g);
    TX(foot, 90, 420, "correlated => near-equal coefficients => one cluster", { "font-size": 14, fill: C.teal });
    TX(foot, 90, 446, "sparse codes: no grouping bound; LRR: unclear", { "font-size": 12, fill: C.dim });
    return {
      update: function (tt) {
        dia.setAttribute("opacity", cl01(tt * 3));
        card.setAttribute("opacity", cl01(tt * 3 - 0.6));
        gauge.setAttribute("opacity", cl01(tt * 3 - 1.2));
        foot.setAttribute("opacity", cl01(tt * 3 - 1.8));
      }
    };
  });
  step("On both benchmarks LSR is more accurate and an order of magnitude faster.",
    "LSR - scene 5 of 5: accuracy and speed on both benchmarks (Tables 2-3)", function (g) {
    var lf = S("g", { opacity: 0 }, g);
    TX(lf, 90, 110, "Hopkins155 mean error (%) - lower better", { "font-size": 13, fill: C.sub });
    var lr = [["SSC", 4.02, "#5b6472"], ["LRR", 3.23, "#5b6472"], ["LSR1", 2.50, C.teal], ["LSR2", 2.84, C.teal]];
    for (var i = 0; i < 4; i++) {
      var y = 140 + i * 52;
      TX(lf, 95, y + 15, lr[i][0], { "font-size": 13, fill: C.sub });
      S("rect", { x: 210, y: y, width: lr[i][1] * 40, height: 22, rx: 4, fill: lr[i][2] }, lf);
      TX(lf, 218 + lr[i][1] * 40, y + 16, lr[i][1].toFixed(2), { "font-size": 13, fill: C.ink });
    }
    var rt = S("g", { opacity: 0 }, g);
    TX(rt, 560, 110, "Yale B accuracy (%) - higher better", { "font-size": 13, fill: C.sub });
    var rr = [["SSC", 76.88, "#5b6472"], ["LRR", 81.88, "#5b6472"], ["LSR1", 88.13, C.teal], ["LSR2", 91.56, C.teal]];
    for (i = 0; i < 4; i++) {
      y = 140 + i * 52;
      TX(rt, 560, y + 15, rr[i][0], { "font-size": 13, fill: C.sub });
      S("rect", { x: 640, y: y, width: rr[i][1] * 2.2, height: 22, rx: 4, fill: rr[i][2] }, rt);
      TX(rt, 648 + rr[i][1] * 2.2, y + 16, rr[i][1].toFixed(2), { "font-size": 13, fill: C.ink });
    }
    var ch = S("g", { opacity: 0 }, g);
    var chips = [["2.50%", "mean error, LSR1 vs 4.02 for SSC"], ["91.56%", "Yale B 5-class vs 76.88 for SSC"], ["~70x", "faster affinity: 0.009 s vs 0.657 s"]];
    for (i = 0; i < 3; i++) {
      var cx = 180 + i * 300;
      S("rect", { x: cx - 130, y: 408, width: 260, height: 62, rx: 10, fill: "#141b23", stroke: C.line }, ch);
      TX(ch, cx, 436, chips[i][0], { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(ch, cx, 458, chips[i][1], { "font-size": 11, "text-anchor": "middle", fill: C.dim });
    }
    return {
      update: function (tt) {
        lf.setAttribute("opacity", cl01(tt * 3));
        rt.setAttribute("opacity", cl01(tt * 3 - 0.7));
        ch.setAttribute("opacity", cl01(tt * 3 - 1.5));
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
TX(svg, 40, 54, "Robust and Efficient Subspace Segmentation via Least Squares Regression", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Lu et al. - ECCV 2012 - ridge regression as a clustering criterion, closed form, grouping effect", { "font-size": 15, fill: C.sub });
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
