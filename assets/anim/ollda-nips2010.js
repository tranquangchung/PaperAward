/* Online LDA (NIPS 2010) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ollda-nips2010.js"></script>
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

  /* ============ scene 1 — batch VB: re-reading the archive ============ */
  step("Batch VB fits LDA by re-scanning the ENTIRE corpus every iteration.",
    "Hoffman, Blei & Bach, NIPS 2010 · one batch iteration over millions of articles takes days of CPU",
    function (g) {
      TX(g, 40, 128, "The corpus: ~3.3M Wikipedia articles", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      /* document grid: 28 cols x 12 rows */
      var COLS = 28, ROWS = 12, CW = 15, CH = 12, GAP = 3, OX = 40, OY = 146;
      var cells = [];
      var rnd = mulberry32(7);
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          cells.push(S("rect", {
            x: OX + c * (CW + GAP), y: OY + r * (CH + GAP),
            width: CW, height: CH, rx: 2,
            fill: C.line, opacity: 0.4 + 0.6 * rnd()
          }, g));
        }
      }
      var gridW = COLS * (CW + GAP) - GAP;
      var scan = S("rect", { x: OX, y: OY - 4, width: 26, height: ROWS * (CH + GAP) - GAP + 8, rx: 4, fill: C.orange, opacity: 0.35 }, g);
      TX(g, 40, OY + ROWS * (CH + GAP) + 26, "each sweep = 3.3M E-steps + M-steps before topics move once", { "font-size": 14, fill: C.dim });

      S("line", { x1: 600, y1: 116, x2: 600, y2: 402, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 630, 128, "What that costs", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(g, 630, 166, "· documents must be re-read forever", { "font-size": 15, fill: C.sub });
      TX(g, 630, 194, "· memory grows with the corpus", { "font-size": 15, fill: C.sub });
      TX(g, 630, 222, "· a stream of new articles is hopeless", { "font-size": 15, fill: C.sub });
      var itTx = TX(g, 630, 274, "iteration 1", { "font-size": 22, "font-weight": 800, fill: C.orange });
      TX(g, 630, 302, "per iteration over 3.3M docs:", { "font-size": 14, fill: C.dim });
      TX(g, 630, 328, "days of CPU time", { "font-size": 20, "font-weight": 800, fill: C.red });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "articles in the stream" },
        { x: 480, c: C.teal, label: "docs read per iteration" },
        { x: 780, c: C.blue, label: "iterations until topics settle" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var ee = Math.min(e * 4, 3.999);
          var passes = Math.floor(ee);
          var frac = ee - passes;
          scan.setAttribute("x", OX + frac * (gridW - 26));
          itTx.textContent = "iteration " + (passes + 1);
          var cellsOn = Math.floor(frac * cells.length);
          for (var i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", i < cellsOn ? 0.95 : 0.25 + 0.3 * ((i * 37) % 7) / 7);
          ctr.set([
            (3.3 * ease(clamp(e * 1.6, 0, 1))).toFixed(1) + "M",
            (3.3 * ease(clamp(e * 1.6, 0, 1))).toFixed(1) + "M",
            Math.round(1 + 99 * ease(clamp(e * 1.4 - 0.2, 0, 1))) + ""
          ]);
        }
      };
    });

  /* ============ scene 2 — the /D trick ============ */
  step("Trick: divide the corpus terms by D — one document now owns a complete update.",
    "ELBO = (1/D) · Σ_d ℓ(n_d, φ_d, γ_d, λ) + corpus term(λ)  — Eq. 3",
    function (g) {
      /* left: the decomposition */
      TX(g, 40, 128, "Rewrite the ELBO as a sum over documents", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 40, y: 146, width: 200, height: 58, rx: 8, fill: C.line, opacity: 0.6 }, g);
      TX(g, 140, 170, "corpus objective", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 140, 192, "ELBO over all D docs", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      S("path", { d: "M 250 175 L 300 175", stroke: C.orange, "stroke-width": 2.5, fill: "none", "marker-end": "" }, g);
      TX(g, 275, 162, "÷ D", { "font-size": 17, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      var box2 = S("g", {}, g);
      S("rect", { x: 310, y: 146, width: 190, height: 58, rx: 8, fill: C.line, opacity: 0.6 }, box2);
      TX(box2, 405, 170, "Σ_d  ℓ(n_d, ·, ·, λ)", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(box2, 405, 192, "per-doc objective ℓ", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 40, 236, "ℓ uses ONLY the document's word counts n_d —", { "font-size": 15, fill: C.sub });
      TX(g, 40, 260, "so the text can be thrown away after reading.", { "font-size": 15, fill: C.sub });

      S("line", { x1: 540, y1: 116, x2: 540, y2: 402, stroke: C.line, "stroke-width": 1 }, g);
      /* right: the toy proposal */
      TX(g, 570, 128, "One arriving doc, taken at corpus scale", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(g, 570, 164, "counts  n_t = {cat: 2, hat: 1}", { "font-size": 16, fill: C.sub });
      TX(g, 570, 192, "E-step  φ(cat)=0.9, φ(hat)=0.6", { "font-size": 16, fill: C.sub });
      var fTx = TX(g, 570, 232, "λ̃ = η + D · n_t · φ_t", { "font-size": 19, "font-weight": 800, fill: C.teal });
      TX(g, 570, 262, "with D = 352,549 (Nature corpus):", { "font-size": 14, fill: C.dim });
      var bigTx = TX(g, 570, 296, "λ̃ ≈ 0.01 + 634,588", { "font-size": 18, fill: C.ink, "font-weight": 700 });
      TX(g, 570, 336, "but the averaging weight holds it back:", { "font-size": 14, fill: C.dim });
      var rhoTx = TX(g, 570, 364, "ρ₀ = 1024^(-0.5) ≈ 0.031  →  λ moves ~3%", { "font-size": 16, fill: C.orange, "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "single-doc proposal λ̃" },
        { x: 520, c: C.orange, label: "weight ρ₀ = (τ₀+t)^(−κ)" },
        { x: 800, c: C.blue, label: "docs stored after reading" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          box2.setAttribute("opacity", clamp(e * 2 - 0.3, 0, 1));
          bigTx.textContent = "λ̃ ≈ 0.01 + " + Math.round(634588 * ease(clamp(e * 1.6 - 0.3, 0, 1))).toLocaleString("en-US");
          rhoTx.setAttribute("opacity", clamp(e * 2 - 1.0, 0, 1));
          ctr.set([
            Math.round(634589 * ease(clamp(e * 1.6 - 0.3, 0, 1))).toLocaleString("en-US"),
            (0.031 * ease(clamp(e * 2 - 1.0, 0, 1))).toFixed(3),
            "0"
          ]);
        }
      };
    });

  /* ============ scene 3 — the online loop (Algorithm 2) ============ */
  step("Algorithm 2: read one batch → E-step → scaled M-step → decayed average. Loop.",
    "ρ_t = (τ₀ + t)^(−κ) with κ ∈ (0.5, 1]  ·  memory stays O(K·W), the dictionary size",
    function (g) {
      /* five boxes in a chain with a return arrow */
      var boxes = [
        { x: 40,  w: 150, t1: "doc batch arrives", t2: "word counts only" },
        { x: 214, w: 165, t1: "E-step on this batch", t2: "fit γ, φ · λ frozen" },
        { x: 403, w: 165, t1: "λ̃ = η + (D/S)·Σ n φ", t2: "scaled M-step (Eq. 8)" },
        { x: 592, w: 135, t1: "ρ_t = (τ₀+t)^(−κ)", t2: "Robbins–Monro" },
        { x: 751, w: 169, t1: "λ ← (1−ρ_t)λ + ρ_tλ̃", t2: "average in" }
      ];
      var cards = [], i;
      for (i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        var card = S("g", {}, g);
        S("rect", { x: b.x, y: 150, width: b.w, height: 86, rx: 10, fill: C.line, opacity: 0.55 }, card);
        var bar = S("rect", { x: b.x, y: 150, width: b.w, height: 5, rx: 2, fill: C.teal, opacity: 0 }, card);
        TX(card, b.x + b.w / 2, 180, b.t1, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(card, b.x + b.w / 2, 206, b.t2, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        cards.push({ g: card, bar: bar });
        if (i < boxes.length - 1) {
          S("path", { d: "M " + (b.x + b.w) + " 193 L " + boxes[i + 1].x + " 193", stroke: C.dim, "stroke-width": 2, fill: "none" }, g);
          S("path", { d: "M " + (boxes[i + 1].x - 8) + " 188 L " + (boxes[i + 1].x - 2) + " 193 L " + (boxes[i + 1].x - 8) + " 198", stroke: C.dim, "stroke-width": 2, fill: "none" }, g);
        }
      }
      /* return arrow under the chain */
      S("path", { d: "M 835 236 L 835 268 L 115 268 L 115 240", stroke: C.orange, "stroke-width": 2, fill: "none", "stroke-dasharray": "6 5" }, g);
      TX(g, 475, 290, "next batch — repeat until perplexity plateaus", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });

      /* the moving document token */
      var token = S("g", {}, g);
      S("rect", { x: -14, y: -11, width: 28, height: 22, rx: 4, fill: C.teal, opacity: 0.9 }, token);
      TX(token, 0, 5, "doc", { "font-size": 12, fill: "#04231c", "text-anchor": "middle", "font-weight": 800 });

      /* lambda drift strip: running dictionary converging to target */
      TX(g, 40, 330, "dictionary λ drifts toward the batch-VB optimum:", { "font-size": 15, fill: C.sub });
      var lamY = 356, x0 = 60, x1 = 560;
      S("line", { x1: x0, y1: lamY, x2: x1, y2: lamY, stroke: C.line, "stroke-width": 2 }, g);
      S("path", { d: "M " + (x1 - 10) + " " + (lamY - 6) + " L " + (x1 + 2) + " " + lamY + " L " + (x1 - 10) + " " + (lamY + 6), stroke: C.teal, "stroke-width": 2.5, fill: "none" }, g);
      var dot = S("circle", { cx: x0, cy: lamY, r: 8, fill: C.orange }, g);
      TX(g, x0 - 10, lamY + 30, "random init", { "font-size": 13, fill: C.dim });
      TX(g, x1 - 60, lamY + 30, "ELBO optimum", { "font-size": 13, fill: C.teal });
      var stepTx = TX(g, 620, 330, "", { "font-size": 15, fill: C.ink });
      TX(g, 620, 360, "each step shrinks: bold early,", { "font-size": 14, fill: C.sub });
      TX(g, 620, 382, "careful late — noise cancels out", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 160, c: C.orange, label: "documents processed" },
        { x: 480, c: C.teal, label: "ρ_t at t = 3.3M" },
        { x: 800, c: C.blue, label: "memory (dictionary only)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          var act = Math.floor(e * 5);
          for (i2 = 0; i2 < 5; i2++) {
            cards[i2].bar.setAttribute("opacity", i2 === Math.min(act, 4) ? 1 : 0.15);
          }
          /* token travels 0→1 along chain x: 40→900 with y bob */
          var px = lerp(60, 890, e);
          var py = 120 + 6 * Math.sin(e * 12);
          token.setAttribute("transform", "translate(" + px + " " + py + ")");
          /* dot drifts toward optimum with noisy zigzag shrinking */
          var prog = e * e;
          var wobble = (1 - prog) * 26 * Math.sin(e * 60);
          dot.setAttribute("cx", x0 + (x1 - 20 - x0) * prog);
          dot.setAttribute("cy", lamY + wobble * 0.35);
          stepTx.textContent = "λ ← 0.97λ + 0.03λ̃  →  0.997λ + 0.003λ̃";
          ctr.set([
            Math.round(3.3e6 * e).toLocaleString("en-US"),
            (0.00055 * ease(clamp(e * 1.5, 0, 1))).toFixed(5),
            "O(K·W)"
          ]);
        }
      };
    });

  /* ============ scene 4 — the Robbins–Monro weight ============ */
  step("ρ_t = (τ₀ + t)^(−κ): big steps early, tiny steps late — and it provably converges.",
    "Robbins–Monro: Σ ρ_t = ∞ (never stop learning) · Σ ρ_t² < ∞ (noise averages out) · κ ∈ (0.5, 1]",
    function (g) {
      var X0 = 90, X1 = 900, Y0 = 150, Y1 = 372; /* plot area */
      S("line", { x1: X0, y1: Y1, x2: X1 + 10, y2: Y1, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: X0, y1: Y1 + 10, x2: X0, y2: Y0 - 10, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 920, Y1 + 28, "t (documents seen)", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      TX(g, X0 + 8, Y0 - 20, "ρ_t", { "font-size": 15, fill: C.dim });
      var TAU0 = 1024, KAP = 0.5, TMAX = 3.3e6, RMAX = Math.pow(TAU0, -KAP);
      function rho(tt) { return Math.pow(TAU0 + tt, -KAP); }
      function px(tt) { return X0 + (X1 - X0) * (tt / TMAX); }
      function py(r) { return Y1 - (Y1 - Y0) * (r / RMAX); }
      var path = "", tt;
      for (tt = 0; tt <= TMAX; tt += TMAX / 400) {
        path += (path ? " L " : "M ") + px(tt).toFixed(1) + " " + py(rho(tt)).toFixed(1);
      }
      var curve = S("path", { d: path, stroke: C.teal, "stroke-width": 2.5, fill: "none" }, g);
      var len = 1400;
      curve.setAttribute("stroke-dasharray", len);
      /* marks */
      var marks = [
        { t: 0, lab: "t = 0:  ρ ≈ 0.031" },
        { t: 1e5, lab: "t = 10⁵:  ρ ≈ 0.0031" },
        { t: TMAX, lab: "t = 3.3M:  ρ ≈ 0.00055" }
      ];
      var mk = [];
      for (var i = 0; i < marks.length; i++) {
        var grp = S("g", {}, g);
        S("circle", { cx: px(marks[i].t), cy: py(rho(marks[i].t)), r: 6, fill: C.orange }, grp);
        var anchor = marks[i].t === TMAX ? "end" : "start";
        var lx = marks[i].t === 0 ? px(0) + 12 : marks[i].t === TMAX ? px(TMAX) - 12 : px(marks[i].t) + 12;
        TX(grp, lx, py(rho(marks[i].t)) - 12, marks[i].lab, { "font-size": 15, fill: C.ink, "text-anchor": anchor, "font-weight": 700 });
        mk.push(grp);
      }
      TX(g, 380, 210, "Σ ρ_t = ∞", { "font-size": 18, "font-weight": 800, fill: C.teal });
      TX(g, 380, 236, "→ total movement still diverges:", { "font-size": 14, fill: C.sub });
      TX(g, 380, 258, "the optimum is reachable", { "font-size": 14, fill: C.sub });
      TX(g, 380, 300, "Σ ρ_t² < ∞", { "font-size": 18, "font-weight": 800, fill: C.orange });
      TX(g, 380, 326, "→ squared noise sums to a finite", { "font-size": 14, fill: C.sub });
      TX(g, 380, 348, "budget: gradient noise cancels out", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 560, c: C.teal, label: "ρ₀ = 1024^(−0.5)" },
        { x: 800, c: C.orange, label: "ρ at t = 3.3M" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          curve.setAttribute("stroke-dashoffset", String(len * (1 - e)));
          for (var i = 0; i < 3; i++) {
            mk[i].setAttribute("opacity", clamp(e * 3 - i * 0.7 - 0.3, 0, 1));
          }
          ctr.set([
            (0.031 * ease(clamp(e * 2, 0, 1))).toFixed(3),
            (5.5e-4 * ease(clamp(e * 2 - 1, 0, 1))).toExponential(1)
          ]);
        }
      };
    });

  /* ============ scene 5 — headline results ============ */
  step("Result: one pass over 3.3M Wikipedia articles in <3 days — matching or beating batch VB.",
    "K=100 topics, α=η=0.01 · best settings agree across corpora: κ=0.5, τ₀=64, S=4096 (Table 1)",
    function (g) {
      var tiles = [
        { x: 40,  c: C.teal,   big: "1030", unit: "",  lab: "Nature perplexity", det: "S=1: 1132 → best: 1030" },
        { x: 270, c: C.blue,   big: "580",  unit: "",  lab: "Wikipedia perplexity", det: "S=1: 675 → best: 580" },
        { x: 500, c: C.orange, big: "3.3M", unit: "docs", lab: "one streaming pass", det: "κ=0.5, τ₀=1024, S=1024" },
        { x: 730, c: C.red,    big: "<3",   unit: "days", lab: "total wall-clock", det: "~60K articles/hour" }
      ];
      var cards = [];
      for (var i = 0; i < tiles.length; i++) {
        var card = S("g", {}, g);
        S("rect", { x: tiles[i].x, y: 130, width: 200, height: 118, rx: 12, fill: C.line, opacity: 0.45 }, card);
        S("rect", { x: tiles[i].x, y: 130, width: 6, height: 118, rx: 3, fill: tiles[i].c }, card);
        TX(card, tiles[i].x + 28, 182, tiles[i].big, { "font-size": 42, "font-weight": 800, fill: tiles[i].c });
        if (tiles[i].unit) TX(card, tiles[i].x + 36 + tiles[i].big.length * 26, 182, tiles[i].unit, { "font-size": 18, fill: C.sub });
        TX(card, tiles[i].x + 28, 210, tiles[i].lab, { "font-size": 16, fill: C.ink, "font-weight": 700 });
        TX(card, tiles[i].x + 28, 232, tiles[i].det, { "font-size": 13, fill: C.dim });
        cards.push(card);
      }
      /* mini race chart: perplexity vs CPU-hours, Nature (Fig. 2 left) */
      TX(g, 40, 292, "Nature: perplexity vs CPU-hours — online reaches batch quality with less computation (Fig. 2)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var cx0 = 60, cy0 = 396, cx1 = 560, cy1 = 306; /* plot: x=CPU h (0→24), y=ppl (1020→1140) */
      S("line", { x1: cx0, y1: cy0, x2: cx1 + 8, y2: cy0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: cx0, y1: cy0 + 6, x2: cx0, y2: cy1 - 8, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 585, 414, "CPU-hours →", { "font-size": 12, fill: C.dim });
      function hpx(h) { return cx0 + (cx1 - cx0) * (h / 24); }
      function hpy(p) { return cy0 - (cy0 - cy1) * ((p - 1020) / 120); }
      function racePath(pts) {
        var d = "";
        for (var j = 0; j < pts.length; j++) d += (j ? " L " : "M ") + hpx(pts[j][0]).toFixed(1) + " " + hpy(pts[j][1]).toFixed(1);
        return d;
      }
      var pOnline = [[0, 1132], [3, 1090], [8, 1055], [14, 1038], [24, 1030]];
      var pBatch = [[0, 1132], [4, 1105], [10, 1072], [17, 1048], [24, 1032]];
      var pBatch10k = [[0, 1132], [2, 1108], [6, 1092], [12, 1080], [24, 1072]];
      var rO = S("path", { d: racePath(pOnline), stroke: C.teal, "stroke-width": 2.5, fill: "none" }, g);
      var rB = S("path", { d: racePath(pBatch), stroke: C.red, "stroke-width": 2.5, fill: "none" }, g);
      var rB10 = S("path", { d: racePath(pBatch10k), stroke: C.orange, "stroke-width": 2, fill: "none", "stroke-dasharray": "5 4" }, g);
      legend(g, [
        { c: C.teal, label: "online" },
        { c: C.red, label: "batch full" },
        { c: C.orange, label: "batch 10K" }
      ], 316, 600);
      var winTx = TX(g, 600, 352, "", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(g, 600, 380, "online = stochastic natural gradient", { "font-size": 14, fill: C.sub });
      TX(g, 600, 402, "on the same ELBO (Eq. 14)", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "Nature Δ perplexity" },
        { x: 480, c: C.blue, label: "Wikipedia Δ perplexity" },
        { x: 780, c: C.orange, label: "over 3.3M articles" }
      ]);
      var lens = [rO, rB, rB10].map(function (p) { return 1200; });
      [rO, rB, rB10].forEach(function (p) { p.setAttribute("stroke-dasharray", "1200"); });
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 4; i2++) {
            var o = clamp(e * 1.8 - i2 * 0.25, 0, 1);
            cards[i2].setAttribute("opacity", o);
            cards[i2].setAttribute("transform", "translate(0 " + (1 - o) * 14 + ")");
          }
          rO.setAttribute("stroke-dashoffset", String(1200 * (1 - clamp(e * 1.6, 0, 1))));
          rB.setAttribute("stroke-dashoffset", String(1200 * (1 - clamp(e * 1.6 - 0.1, 0, 1))));
          rB10.setAttribute("stroke-dashoffset", String(1200 * (1 - clamp(e * 1.6 - 0.2, 0, 1))));
          winTx.textContent = e > 0.75 ? "24 CPU-hours: online ≤ batch" : "";
          ctr.set([
            "−" + Math.round(102 * ease(clamp(e * 1.6 - 0.2, 0, 1))),
            "−" + Math.round(95 * ease(clamp(e * 1.6 - 0.35, 0, 1))),
            "1 pass"
          ]);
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
    TX(svg, 40, 54, "Online LDA reads each document once", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Online Learning for Latent Dirichlet Allocation — Hoffman, Blei & Bach, NIPS 2010 · NeurIPS 2021 Test of Time",
      { "font-size": 16, fill: C.sub });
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