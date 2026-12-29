(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8"
  };
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, size, fill, weight, anchor) {
    var t = S("text", {
      x: x, y: y, "font-size": size, fill: fill || C.ink,
      "font-weight": weight || 400, "text-anchor": anchor || "start",
      "font-family": "inherit"
    }, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }
  function box(g, x, y, w, h, stroke, fill, r) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: r == null ? 8 : r,
      fill: fill || "#141b23", stroke: stroke || C.line, "stroke-width": 1.5
    }, g);
  }
  function arrowLine(g, x1, y1, x2, y2, color) {
    var ln = S("line", {
      x1: x1, y1: y1, x2: x2, y2: y2,
      stroke: color || C.dim, "stroke-width": 2
    }, g);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    ln.setAttribute("stroke-dasharray", ln.__len);
    ln.setAttribute("stroke-dashoffset", ln.__len);
    return ln;
  }
  function reveal(ln, e) { ln.setAttribute("stroke-dashoffset", ln.__len * (1 - e)); }
  function fade(e, o) { e.setAttribute("opacity", o); }

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var svg = S("svg", {
      viewBox: "0 0 960 540", width: "100%", role: "img",
      style: "background:" + C.bg + ";border-radius:12px;display:block"
    });
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Yang et al. 2019 (NeurIPS): XLNet, generalized AR pretraining", 22, C.ink, 800);
    TX(svg, 40, 84, "Permute the factorization order, not the sentence — bidirectional context with a true AR objective", 15, C.sub);
    var scenes = STEPS.map(function (st) {
      var g = S("g", { opacity: 0 }, svg);
      var built = st.build(g);
      return { g: g, st: st, upd: built && built.update };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", 13, C.sub);

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML =
      '<button class="pwa-b" data-a="prev" aria-label="Previous step">◀</button>' +
      '<button class="pwa-b" data-a="play" aria-label="Play or pause">⏸</button>' +
      '<button class="pwa-b" data-a="next" aria-label="Next step">▶</button>' +
      '<span class="pwa-cap"></span><span class="pwa-ind"></span>';
    el.appendChild(ctl);
    if (!document.getElementById("pwa-anim-css")) {
      var css = document.createElement("style");
      css.id = "pwa-anim-css";
      css.textContent =
        ".pwa-ctl{display:flex;align-items:center;gap:8px;margin-top:8px;font:13px/1.4 inherit;color:#9aa8b6}" +
        ".pwa-b{background:#141b23;border:1px solid #27313d;color:#eef3f8;border-radius:6px;padding:4px 10px;cursor:pointer;font-size:13px}" +
        ".pwa-b:hover{border-color:#2dd4a7}" +
        ".pwa-cap{flex:1;min-width:0}" +
        ".pwa-ind{color:#66737f;white-space:nowrap}";
      document.head.appendChild(css);
    }
    var bPrev = ctl.querySelector('[data-a="prev"]');
    var bPlay = ctl.querySelector('[data-a="play"]');
    var bNext = ctl.querySelector('[data-a="next"]');
    var capTx = ctl.querySelector(".pwa-cap");
    var indTx = ctl.querySelector(".pwa-ind");

    var idx = 0, playing = true, t0 = null, raf = null;
    var q = new URLSearchParams(location.search);
    var qstep = parseInt(q.get("step"), 10);
    if (!isNaN(qstep)) { idx = clamp(qstep - 1, 0, scenes.length - 1); playing = false; }
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) playing = false;

    function render() {
      scenes.forEach(function (sc, i) {
        sc.g.setAttribute("opacity", i === idx ? 1 : 0);
      });
      var st = scenes[idx].st;
      capTx.textContent = st.caption;
      indTx.textContent = (idx + 1) + " / " + scenes.length;
      footerTx.textContent = st.footer;
      bPlay.textContent = playing ? "⏸" : "▶";
    }
    function tick(ts) {
      if (t0 == null) t0 = ts;
      var t = ((ts - t0) / (DUR + HOLD)) % 1;
      var sc = scenes[idx];
      if (sc.upd) sc.upd(clamp(t * (DUR + HOLD) / DUR, 0, 1));
      if (playing && !reduced) raf = requestAnimationFrame(tick);
    }
    function play() {
      playing = true; t0 = null;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
      render();
    }
    function goto(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t0 = null;
      cancelAnimationFrame(raf);
      var sc = scenes[idx];
      if (sc.upd) sc.upd(1);
      render();
      if (playing) raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { goto(idx - 1); });
    bNext.addEventListener("click", function () { goto(idx + 1); });
    bPlay.addEventListener("click", function () {
      if (playing) { playing = false; cancelAnimationFrame(raf); render(); }
      else play();
    });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    render();
    if (scenes[idx].upd) scenes[idx].upd(playing ? 0 : 1);
    if (playing) raf = requestAnimationFrame(tick);
    else render();
  }

  // Scene 1: two objectives, two failures, one fix
  step(
    "BERT sees both directions but masks the input and predicts targets independently; AR language models keep the product rule but see only the left.",
    "XLNet keeps both advantages: bidirectional context AND a true autoregressive objective.",
    function (g) {
      var left = box(g, 50, 112, 420, 150, C.red, "#1a1216");
      var lt = TX(g, 70, 142, "BERT: denoising autoencoding", 16, C.ink, 700);
      var l1 = TX(g, 70, 170, "+ deep bidirectional context", 13, C.teal, 600);
      var l2 = TX(g, 70, 194, "− [MASK] never seen at finetuning", 13, C.red, 600);
      var l3 = TX(g, 70, 218, "− masked tokens predicted independently", 13, C.red, 600);
      var l4 = TX(g, 70, 242, "≈ sign hides the independence assumption", 12, C.sub);
      var right = box(g, 490, 112, 420, 150, C.orange, "#1a160e");
      var rt = TX(g, 510, 142, "AR language modeling (GPT-style)", 16, C.ink, 700);
      var r1 = TX(g, 510, 170, "+ product rule, no independence", 13, C.teal, 600);
      var r2 = TX(g, 510, 194, "− context only to the left of t", 13, C.red, 600);
      var r3 = TX(g, 510, 218, "− gap with bidirectional tasks", 13, C.red, 600);
      var fix = box(g, 250, 292, 460, 130, C.teal, "#0f1a17");
      var ft = TX(g, 480, 322, "XLNet: permutation language modeling", 17, C.teal, 800, "middle");
      var f1 = TX(g, 480, 350, "maximize expected likelihood over all T! orders", 13, C.ink, 600, "middle");
      var f2 = TX(g, 480, 374, "each position sees left AND right in expectation", 13, C.sub, 400, "middle");
      var f3 = TX(g, 480, 398, "no [MASK], no corruption, no independence assumption", 13, C.sub, 400, "middle");
      var els = [left, lt, l1, l2, l3, l4, right, rt, r1, r2, r3, fix, ft, f1, f2, f3];
      els.forEach(function (e) { fade(e, 0); });
      return {
        update: function (t) {
          fade(left, seg(t, 0, 0.15)); fade(lt, seg(t, 0.02, 0.16));
          fade(l1, seg(t, 0.08, 0.2)); fade(l2, seg(t, 0.14, 0.26)); fade(l3, seg(t, 0.2, 0.32)); fade(l4, seg(t, 0.26, 0.38));
          fade(right, seg(t, 0.34, 0.48)); fade(rt, seg(t, 0.36, 0.5));
          fade(r1, seg(t, 0.42, 0.54)); fade(r2, seg(t, 0.48, 0.6)); fade(r3, seg(t, 0.54, 0.66));
          fade(fix, seg(t, 0.66, 0.8)); fade(ft, seg(t, 0.7, 0.82));
          fade(f1, seg(t, 0.76, 0.86)); fade(f2, seg(t, 0.82, 0.92)); fade(f3, seg(t, 0.88, 0.98));
        }
      };
    }
  );

  // Scene 2: same target, different visible context per order
  step(
    "Predicting the same token x3 under two sampled orders: with order 3→2→4→1 it sees only memory; with 1→4→2→3 it sees x1, x4 and x2.",
    "Over all T! orders every token eventually predicts with context from both sides — bidirectionality in expectation.",
    function (g) {
      var toks = ["x1", "x2", "x3", "x4"];
      var cols = [C.orange, C.blue, C.teal, C.red];
      function panel(x0, title, orderIdx, ctxIdx, capY) {
        box(g, x0, 108, 420, 300, C.line, "#10161d");
        TX(g, x0 + 210, 134, title, 14, C.ink, 700, "middle");
        var mem = box(g, x0 + 20, 152, 74, 26, C.slate, "#1a222c", 5);
        TX(g, x0 + 57, 170, "mem", 12, C.sub, 600, "middle");
        var tb = [];
        for (var i = 0; i < 4; i++) {
          var bx = x0 + 118 + i * 74;
          var b = box(g, bx, 152, 56, 26, cols[i], "#10161d", 5);
          var tx = TX(g, bx + 28, 170, toks[i], 12, cols[i], 700, "middle");
          tb.push(b, tx);
        }
        var tgt = box(g, x0 + 192, 268, 56, 30, C.teal, "#0f1a17", 6);
        var tgtTx = TX(g, x0 + 220, 288, "x3", 13, C.teal, 800, "middle");
        var arrows = [];
        var srcs = [x0 + 57].concat(orderIdx.map(function (i) { return x0 + 118 + i * 74 + 28; }));
        for (var k = 0; k < srcs.length; k++) {
          arrows.push(arrowLine(g, srcs[k], 182, x0 + 220, 266, k === 0 ? C.slate : cols[orderIdx[k - 1]]));
        }
        var cap = TX(g, x0 + 210, capY, "target x3 sees: " + (ctxIdx.length ? ctxIdx.join(", ") + " + memory" : "memory only"), 12, C.gold, 600, "middle");
        return { arrows: arrows, cap: cap, tgt: tgt, tgtTx: tgtTx };
      }
      var pA = panel(50, "Order 3 → 2 → 4 → 1", [], "", 330);
      var pB = panel(490, "Order 1 → 4 → 2 → 3", [0, 3, 1], ["x1", "x4", "x2"], 330);
      var note = TX(g, 480, 440, "Same sequence, same target — different context. Average over orders:", 13, C.sub, 400, "middle");
      var note2 = TX(g, 480, 466, "E_z [ Σ_t log p_θ(x_{z_t} | x_{z<t}) ]   (Eq. 3)", 15, C.gold, 700, "middle");
      var all = [pA.cap, pB.cap, note, note2, pA.tgt, pA.tgtTx, pB.tgt, pB.tgtTx];
      all.forEach(function (e) { fade(e, 0); });
      pA.arrows.concat(pB.arrows).forEach(function (a) { reveal(a, 0); });
      return {
        update: function (t) {
          var eA = seg(t, 0.05, 0.3);
          pA.arrows.forEach(function (a, i) { reveal(a, seg(t, 0.05 + i * 0.04, 0.2 + i * 0.04)); });
          fade(pA.cap, eA); fade(pA.tgt, seg(t, 0.02, 0.12)); fade(pA.tgtTx, seg(t, 0.02, 0.12));
          var eB = seg(t, 0.4, 0.65);
          pB.arrows.forEach(function (a, i) { reveal(a, seg(t, 0.4 + i * 0.04, 0.55 + i * 0.04)); });
          fade(pB.cap, eB); fade(pB.tgt, seg(t, 0.37, 0.47)); fade(pB.tgtTx, seg(t, 0.37, 0.47));
          fade(note, seg(t, 0.7, 0.82)); fade(note2, seg(t, 0.78, 0.92));
        }
      };
    }
  );
  // Scene 3: two-stream attention
  step(
    "Content stream h attends to self + past; query stream g attends to past content only — the target token is never in its own view.",
    "Target-aware prediction: softmax over e(x)ᵀ g(z_t) — the target steers its own representation. Query stream is dropped at finetuning.",
    function (g) {
      // content stream panel
      box(g, 60, 110, 400, 260, C.line, "#10161d");
      TX(g, 260, 136, "Content stream  h", 15, C.ink, 700, "middle");
      var n = 5, cw = 30, gx = 0;
      var hCells = [];
      for (var r = 0; r < n; r++) {
        hCells.push([]);
        for (var c = 0; c < n; c++) {
          var cell = S("rect", {
            x: 170 + c * (cw + 4), y: 158 + r * (cw + 4), width: cw, height: cw,
            rx: 4, fill: (c <= r) ? "#1d4a3e" : "#151c24", stroke: C.line, "stroke-width": 1
          }, g);
          hCells[r].push(cell);
        }
      }
      TX(g, 130, 178, "h1", 12, C.slate, 600);
      TX(g, 130, 340, "h5", 12, C.slate, 600);
      TX(g, 170 + 4 * 34 + 15, 380, "self + past ✓", 12, C.teal, 600, "middle");
      // query stream panel
      box(g, 500, 110, 400, 260, C.line, "#10161d");
      TX(g, 700, 136, "Query stream  g", 15, C.ink, 700, "middle");
      var gCells = [];
      for (var r2 = 0; r2 < n; r2++) {
        gCells.push([]);
        for (var c2 = 0; c2 < n; c2++) {
          var cell2 = S("rect", {
            x: 610 + c2 * (cw + 4), y: 158 + r2 * (cw + 4), width: cw, height: cw,
            rx: 4, fill: (c2 < r2) ? "#3a2d5c" : "#151c24", stroke: C.line, "stroke-width": 1
          }, g);
          gCells[r2].push(cell2);
        }
      }
      TX(g, 570, 178, "g1", 12, C.purple, 600);
      TX(g, 570, 340, "g5", 12, C.purple, 600);
      TX(g, 610 + 4 * 34 + 15, 380, "past only, self excluded ✗", 12, C.red, 600, "middle");
      // init + softmax notes
      var note1 = box(g, 60, 398, 400, 66, C.line, "#141b23");
      var n1t = TX(g, 260, 422, "g⁽⁰⁾ initialized from trainable w", 13, C.ink, 600, "middle");
      var n1b = TX(g, 260, 446, "content attends to self + past; query to past content only", 12, C.sub, 400, "middle");
      var note2 = box(g, 500, 398, 400, 66, C.teal, "#0f1a17");
      var n2t = TX(g, 700, 422, "p(x) = softmax( e(x)ᵀ g(zₜ) )   (Eq. 4)", 14, C.teal, 700, "middle");
      var n2b = TX(g, 700, 446, "only the target position is used; g is dropped at finetuning", 12, C.sub, 400, "middle");
      var all = [note1, n1t, n1b, note2, n2t, n2b];
      all.forEach(function (e) { fade(e, 0); });
      var cells = hCells.concat(gCells).reduce(function (a, b) { return a.concat(b); }, []);
      cells.forEach(function (e) { fade(e, 0); });
      return {
        update: function (t) {
          for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
            fade(hCells[r][c], (c <= r) ? seg(t, 0.05 + (r + c) * 0.02, 0.2 + (r + c) * 0.02) : seg(t, 0.15, 0.3) * 0.9);
          }
          for (var r3 = 0; r3 < n; r3++) for (var c3 = 0; c3 < n; c3++) {
            fade(gCells[r3][c3], (c3 < r3) ? seg(t, 0.35 + (r3 + c3) * 0.02, 0.5 + (r3 + c3) * 0.02) : seg(t, 0.45, 0.6) * 0.9);
          }
          fade(note1, seg(t, 0.62, 0.74)); fade(n1t, seg(t, 0.66, 0.78)); fade(n1b, seg(t, 0.7, 0.82));
          fade(note2, seg(t, 0.76, 0.88)); fade(n2t, seg(t, 0.8, 0.92)); fade(n2b, seg(t, 0.84, 0.96));
        }
      };
    }
  );

  // Scene 4: paired bars, fair comparison (Table 1 subset)
  step(
    "Same data and hyperparameters as BERT (Table 1, wikibooks-scale setting), BERT-Large-sized model: XLNet wins on all 11 Table 1 columns.",
    "Table 1 subset — finetuned dev scores. SQuAD1.1 F1 94.0 vs 92.8 · RTE 81.2 vs 74.0 · CoLA 65.2 vs 63.7 · STS-B 91.1 vs 90.2.",
    function (g) {
      var rows = [
        { name: "SQuAD1.1 F1", b: 92.8, x: 94.0, min: 88, max: 96 },
        { name: "RTE", b: 74.0, x: 81.2, min: 70, max: 88 },
        { name: "CoLA (Mcc)", b: 63.7, x: 65.2, min: 60, max: 68 },
        { name: "STS-B (P/S)", b: 90.2, x: 91.1, min: 86, max: 94 }
      ];
      var x0 = 210, wmax = 420, rh = 74;
      TX(g, 480, 122, "XLNet-Large vs BERT-Large, identical setup", 15, C.ink, 700, "middle");
      var bars = [];
      rows.forEach(function (row, i) {
        var yb = 150 + i * rh;
        TX(g, x0 - 14, yb + 18, row.name, 13, C.ink, 600, "end");
        function mk(y, v, color, lab) {
          var frac = (v - row.min) / (row.max - row.min);
          var wpx = Math.max(6, frac * wmax);
          var bar = box(g, x0, y, wpx, 22, color, color === C.blue ? "#16273c" : "#12352b", 4);
          bar.__target = wpx;
          var vt = TX(g, x0 + wpx + 10, y + 16, v.toFixed(1), 13, color, 700);
          bars.push({ bar: bar, vt: vt, wpx: wpx });
          return bar;
        }
        mk(yb, row.b, C.blue);
        mk(yb + 28, row.x, C.teal);
      });
      var legend = [];
      legend.push(box(g, 210, 452, 18, 14, C.blue, "#16273c", 3));
      legend.push(TX(g, 236, 464, "BERT-Large", 12, C.blue, 600));
      legend.push(box(g, 360, 452, 18, 14, C.teal, "#12352b", 3));
      legend.push(TX(g, 386, 464, "XLNet-Large", 12, C.teal, 600));
      var note = TX(g, 480, 490, "", 12, C.sub, 400, "middle");
      legend.forEach(function (e) { fade(e, 0); });
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var e = seg(t, 0.05 + i * 0.05, 0.3 + i * 0.05);
            var wpx = b.wpx * e;
            b.bar.setAttribute("width", Math.max(2, wpx));
            b.bar.setAttribute("opacity", e);
            b.vt.setAttribute("opacity", seg(t, 0.15 + i * 0.05, 0.35 + i * 0.05));
          });
          legend.forEach(function (e) { fade(e, seg(t, 0.55, 0.7)); });
        }
      };
    }
  );

  // Scene 5: headline stat cards + verbatim quote
  step(
    "Under comparable settings, XLNet outperforms BERT on 20 tasks — question answering, natural language inference, sentiment analysis, and document ranking.",
    "XLNet: permutation LM — one objective that keeps bidirectional context and the product rule, and beats BERT almost everywhere.",
    function (g) {
      var cards = [
        { big: "20 tasks", lab: "XLNet beats BERT", col: C.teal },
        { big: "95.080", lab: "SQuAD1.1 test F1", col: C.blue },
        { big: "85.4%", lab: "RACE test accuracy", col: C.gold },
        { big: "K = 6", lab: "partial prediction (Large)", col: C.purple }
      ];
      var cEls = [];
      cards.forEach(function (cd, i) {
        var cx = 55 + i * 218;
        var b = box(g, cx, 118, 196, 120, cd.col, "#10161d", 10);
        var big = TX(g, cx + 98, 176, cd.big, 30, cd.col, 800, "middle");
        var lab = TX(g, cx + 98, 210, cd.lab, 11, C.sub, 600, "middle");
        cEls.push(b, big, lab);
      });
      var quoteBox = box(g, 120, 272, 720, 96, C.line, "#141b23", 10);
      var q1 = TX(g, 480, 304, "“Under comparable experiment settings, XLNet outperforms BERT", 15, C.ink, 600, "middle");
      var q2 = TX(g, 480, 328, "on 20 tasks, often by a large margin.”", 15, C.ink, 600, "middle");
      var q3 = TX(g, 480, 354, "— XLNet abstract", 12, C.dim, 400, "middle");
      var take = TX(g, 480, 406, "One sentence: pretrain by maximizing expected log-likelihood over all", 14, C.sub, 400, "middle");
      var take2 = TX(g, 480, 428, "factorization orders — no masks, no independence, bidirectional in expectation.", 14, C.sub, 400, "middle");
      var all = [quoteBox, q1, q2, q3, take, take2];
      all.forEach(function (e) { fade(e, 0); });
      cEls.forEach(function (e) { fade(e, 0); });
      return {
        update: function (t) {
          cards.forEach(function (cd, i) {
            var e = seg(t, 0.04 + i * 0.07, 0.2 + i * 0.07);
            fade(cEls[i * 3], e); fade(cEls[i * 3 + 1], seg(t, 0.1 + i * 0.07, 0.26 + i * 0.07)); fade(cEls[i * 3 + 2], seg(t, 0.12 + i * 0.07, 0.28 + i * 0.07));
          });
          fade(quoteBox, seg(t, 0.42, 0.55)); fade(q1, seg(t, 0.48, 0.6)); fade(q2, seg(t, 0.52, 0.64)); fade(q3, seg(t, 0.58, 0.7));
          fade(take, seg(t, 0.72, 0.84)); fade(take2, seg(t, 0.78, 0.92));
        }
      };
    }
  );

  window.PaperAnim = { mount: mount };
})();