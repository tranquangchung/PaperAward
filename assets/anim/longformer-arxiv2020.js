/* assets/anim/longformer-arxiv2020.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/word2vec-arxiv2013.js and glove-emnlp2014.js.
 * Usage: <script src="assets/anim/longformer-arxiv2020.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#3d4956"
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

  /* attention-matrix grid: n×n cells; lit(i,j) predicate decides colour per cell */
  function grid(g, x0, y0, n, cell, lit, col) {
    var cells = [], i, j;
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
      var on = lit(i, j);
      cells.push({
        i: i, j: j, on: on,
        n: S("rect", {
          x: x0 + j * cell, y: y0 + i * cell, width: cell - 2, height: cell - 2, rx: 2,
          fill: on ? col : "#16202b", stroke: C.line, "stroke-width": 0.5,
          opacity: on ? 0 : 1
        }, g)
      });
    }
    return {
      cells: cells,
      light: function (frac) { /* frac 0..1 of lit cells revealed */
        var m = 0, k;
        for (k = 0; k < cells.length; k++) if (cells[k].on) m++;
        var shown = Math.floor(frac * m);
        var cnt = 0;
        for (k = 0; k < cells.length; k++) {
          var c = cells[k];
          if (!c.on) continue;
          var idx = c.i * n + c.j;
          c.n.setAttribute("opacity", idx <= shown ? 0.9 : 0);
          void idx; cnt++;
        }
      }
    };
  }

  /* ============ scene 1 — full n² vs the sparse pattern ============ */
  step("Step 1: a 4,096-token document makes 16.8M attention pairs per layer. Longformer scores only a band + globals — 8× fewer.",
    "full self-attention: n² pairs · window w = 512 + globals: O(n·w) = O(n) · Figure 1: memory stops exploding",
    function (g) {
      var n = 16, cell = 14;
      TX(g, 60, 130, "full self-attention (every pair)", { "font-size": 15, fill: C.red });
      var ga = grid(g, 60, 142, n, cell, function () { return true; }, C.red);
      TX(g, 60 + n * cell + 24, 200, "n² = 264 pairs", { "font-size": 15, fill: C.sub });
      TX(g, 60 + n * cell + 24, 224, "→ ×65,536 at n = 4,096", { "font-size": 14, fill: C.dim });
      TX(g, 480, 130, "Longformer (window w + global [CLS])", { "font-size": 15, fill: C.teal });
      var W2 = 4; /* half-window in cells */
      var CLS = 0; /* global row/col: token 0 */
      var gb = grid(g, 480, 142, n, cell, function (i, j) {
        if (i === CLS || j === CLS) return true;
        return Math.abs(i - j) <= W2;
      }, C.teal);
      TX(g, 480 + n * cell + 24, 200, "band + row/col 0", { "font-size": 15, fill: C.sub });
      TX(g, 480 + n * cell + 24, 224, "→ still O(n) at any length", { "font-size": 14, fill: C.dim });
      TX(g, 60, 402, "teal = allowed pairs · dark = masked (never computed)", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "pairs, full attention" },
        { x: 480, c: C.teal, label: "pairs, Longformer" },
        { x: 780, c: C.ink, label: "document length" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ga.light(clamp(e / 0.45, 0, 1));
          gb.light(clamp((e - 0.4) / 0.45, 0, 1));
          ctr.set([
            e > 0.4 ? "16.8M" : "—",
            e > 0.8 ? "2.1M" : "—",
            e > 0.6 ? "4,096" : "—"
          ]);
        }
      };
    });

  /* ============ scene 2 — the four patterns (Figure 2) ============ */
  step("Step 2: the whole idea in one picture (Figure 2): full → sliding window → dilated → + global attention.",
    "window w/2 each side · dilation skips d positions → field ℓ·d·w · globals ([CLS], question) see everything",
    function (g) {
      var n = 14, cell = 12, x0s = [50, 285, 520, 755], i;
      var titles = ["(a) full  n²", "(b) sliding window", "(c) dilated (d=2)", "(d) global + window"];
      var cols = [C.red, C.teal, C.blue, C.orange];
      var lits = [
        function () { return true; },
        function (r, c) { return Math.abs(r - c) <= 3; },
        function (r, c) { return Math.abs(r - c) <= 3 && (r - c) % 2 === 0 || Math.abs(r - c) <= 1; },
        function (r, c) { return r === 0 || c === 0 || Math.abs(r - c) <= 2; }
      ];
      var gs = [];
      for (i = 0; i < 4; i++) {
        TX(g, x0s[i], 134, titles[i], { "font-size": 15, fill: cols[i], "font-weight": 700 });
        gs.push(grid(g, x0s[i], 146, n, cell, lits[i], cols[i]));
      }
      TX(g, 50, 350, "every token attends to everything", { "font-size": 14, fill: C.dim });
      TX(g, 285, 350, "…only ±w/2 neighbours", { "font-size": 14, fill: C.dim });
      TX(g, 520, 350, "…gaps widen reach to ℓ·d·w", { "font-size": 14, fill: C.dim });
      TX(g, 755, 350, "row 0 = [CLS]: sees all, all see it", { "font-size": 14, fill: C.dim });
      TX(g, 50, 386, "Stacking layers: receptive field grows ℓ×w (no dilation) or ℓ×d×w (dilated) — still linear cost per layer.", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "pairs per layer (full)" },
        { x: 480, c: C.teal, label: "window (paper)" },
        { x: 780, c: C.blue, label: "input length" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < 4; k++) gs[k].light(clamp((e - k * 0.22) / 0.2, 0, 1));
          ctr.set([e > 0.2 ? "n²" : "—", e > 0.5 ? "512" : "—", e > 0.8 ? "4,096" : "—"]);
        }
      };
    });

  /* ============ scene 3 — dual projections Qs/Ks/Vs + Qg/Kg/Vg ============ */
  step("Step 3: two projection sets. Window pairs use Qs,Ks,Vs; global tokens use Qg,Kg,Vg — both init'd from RoBERTa.",
    "WikiHop ablation (Table 10): dropping the separate global projections and globals costs 8.3 accuracy points (73.8 → 65.5)",
    function (g) {
      var n = 12, cell = 18, x0 = 70, y0 = 170, i;
      TX(g, x0, 140, "attention matrix", { "font-size": 15, fill: C.dim });
      for (i = 0; i < n; i++) for (var j = 0; j < n; j++) {
        var win = Math.abs(i - j) <= 2 && i > 0 && j > 0;
        var glob = i === 0 || j === 0;
        S("rect", {
          x: x0 + j * cell, y: y0 + i * cell, width: cell - 2, height: cell - 2, rx: 2,
          fill: win ? C.teal : glob ? C.orange : "#16202b",
          stroke: C.line, "stroke-width": 0.5, opacity: (win || glob) ? 0.85 : 1
        }, g);
      }
      S("rect", { x: x0 - 3, y: y0 - 3, width: cell + 4, height: n * cell + 4, rx: 3, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      S("rect", { x: x0 - 3, y: y0 - 3, width: n * cell + 4, height: cell + 4, rx: 3, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, x0 + 6, y0 - 12, "[CLS] / question tokens — global", { "font-size": 14, fill: C.orange });
      /* projection boxes */
      S("rect", { x: 400, y: 160, width: 250, height: 96, rx: 10, fill: "#1b2530", stroke: C.teal }, g);
      TX(g, 525, 190, "window projections", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 525, 218, "Qs, Ks, Vs", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" });
      TX(g, 525, 242, "init from RoBERTa", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 400, y: 272, width: 250, height: 96, rx: 10, fill: "#1b2530", stroke: C.orange }, g);
      TX(g, 525, 302, "global projections", { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 525, 330, "Qg, Kg, Vg", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" });
      TX(g, 525, 354, "same init, trained separately", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 690, y: 216, width: 220, height: 96, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 800, 248, "layer output", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(g, 800, 276, "Attn_w + Attn_g", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" });
      TX(g, 800, 300, "sum of the two", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 655, 208, 690, 240, C.teal);
      arrow(g, 655, 320, 690, 288, C.orange);
      TX(g, 70, 416, "one shared weight set per pair-type — the split is what makes finetuned globals work (Table 10).", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "projection sets" },
        { x: 480, c: C.orange, label: "accuracy without them" },
        { x: 780, c: C.ink, label: "with them (WikiHop)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.4 ? "2" : "—", e > 0.7 ? "65.5" : "—", e > 0.9 ? "73.8" : "—"]);
        }
      };
    });

  /* ============ scene 4 — linear memory (Figure 1) ============ */
  step("Step 4: the payoff (Figure 1): memory grows linearly with sequence length; full attention runs out of GPU memory.",
    "Longformer-loop (PyTorch, slow) · Longformer-chunk (vectorized, fastest) · Longformer-cuda (TVM kernel, LM experiments)",
    function (g) {
      var ox = 120, oy = 390, xw = 300, yh = 200;
      S("path", { d: "M" + ox + " 150 L" + ox + " " + oy + " L" + (ox + xw + 20) + " " + oy, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, ox - 10, 158, "memory", { "font-size": 15, fill: C.dim, "text-anchor": "end" });
      TX(g, ox + xw, 414, "sequence length n", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var ptsFull = [], ptsLin = [], i, x;
      for (i = 0; i <= 24; i++) {
        x = i / 24;
        ptsFull.push((ox + x * xw) + " " + (oy - x * x * yh));
        ptsLin.push((ox + x * xw) + " " + (oy - x * yh));
      }
      var pF = S("path", { d: "M" + ptsFull.join(" L"), fill: "none", stroke: C.red, "stroke-width": 3 }, g);
      var pL = S("path", { d: "M" + ptsLin.join(" L"), fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var clipF = S("rect", { x: ox, y: 150, width: 0, height: 250, fill: C.bg }, g); /* cover trick not used; animate via stroke-dash */
      clipF.setAttribute("opacity", 0);
      TX(g, ox + xw * 0.72, 178, "full attention: O(n²)", { "font-size": 15, fill: C.red });
      TX(g, ox + xw * 0.42, oy - xw / 300 * yh * 0.42 - 14, "Longformer: O(n)", { "font-size": 15, fill: C.teal });
      S("path", { d: "M" + (ox + xw) + " " + oy + " l0 6", stroke: C.line, "stroke-width": 1 }, g);
      TX(g, ox + xw, oy + 24, "n (GPU limit)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var oom = TX(g, ox + xw - 8, 168, "OOM", { "font-size": 15, fill: C.red, "text-anchor": "end", "font-weight": 700 });
      /* implementation panel */
      S("rect", { x: 500, y: 160, width: 410, height: 230, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 705, 192, "three implementations (Fig 1)", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var impls = [
        ["loop", "PyTorch, dilation OK — unusably slow"],
        ["chunks", "vectorized — used to pretrain & finetune"],
        ["cuda", "custom TVM kernel — LM experiments"]
      ];
      var implTx = [], k;
      for (k = 0; k < 3; k++) {
        dot(g, 528, 224 + k * 52, 6, [C.red, C.teal, C.blue][k]);
        implTx.push(TX(g, 546, 218 + k * 52, impls[k][0], { "font-size": 16, fill: C.ink, "font-weight": 700 }));
        implTx.push(TX(g, 546, 240 + k * 52, impls[k][1], { "font-size": 14, fill: C.sub }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "Longformer memory" },
        { x: 480, c: C.red, label: "full-attention memory" },
        { x: 780, c: C.ink, label: "tokens read (paper)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), len;
          len = 600 * clamp(e / 0.8, 0, 1);
          pF.setAttribute("stroke-dasharray", len);
          pL.setAttribute("stroke-dasharray", len);
          oom.setAttribute("opacity", e > 0.85 ? 1 : 0);
          for (var q = 0; q < implTx.length; q++)
            implTx[q].setAttribute("opacity", e > 0.25 + q * 0.1 ? 1 : 0.25);
          ctr.set([e > 0.4 ? "O(n)" : "—", e > 0.7 ? "OOM" : "—", e > 0.9 ? "4,096" : "—"]);
        }
      };
    });

  /* ============ scene 5 — copy init + continued RoBERTa (Table 5) ============ */
  step("Step 5: plug the pattern into RoBERTa. Copying the 512 position embeddings to 4,096 saves the model: BPC 10.299 → 1.957.",
    "continued MLM, 65K updates, batch 64 · final 1.705 beats RoBERTa-512's 1.846 — on 8× longer inputs",
    function (g) {
      var rows = [
        ["random positions", 10.299, C.red],
        ["copy init (0 updates)", 1.957, C.blue],
        ["+2K updates", 1.753, C.blue],
        ["+65K updates", 1.705, C.teal],
        ["RoBERTa-512 baseline", 1.846, C.gray]
      ];
      var X0 = 330, W = 480, i;
      TX(g, X0, 136, "test BPC, MLM (lower is better)", { "font-size": 14, fill: C.dim });
      var bars = [], vals = [];
      for (i = 0; i < 5; i++) {
        TX(g, 60, 172 + i * 50, rows[i][0], { "font-size": 15, fill: i === 4 ? C.sub : C.ink });
        bars.push(S("rect", { x: X0, y: 156 + i * 50, width: 0, height: 24, rx: 4, fill: rows[i][2] }, g));
        vals.push(TX(g, 0, 173 + i * 50, "", { "font-size": 15, fill: rows[i][2], "font-weight": 700 }));
      }
      TX(g, 60, 408, "10.299 → 1.957 is the copy-initialization win, before any new training.", { "font-size": 15, fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "copy-init gain" },
        { x: 480, c: C.teal, label: "final BPC" },
        { x: 780, c: C.ink, label: "vs RoBERTa-512" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 5; i++) {
            var f = clamp((e - i * 0.13) * 2.4, 0, 1);
            var w = rows[i][1] / 10.6 * W * f;
            bars[i].setAttribute("width", w);
            vals[i].setAttribute("x", X0 + w + 8);
            vals[i].textContent = f > 0.9 ? String(rows[i][1]) : "";
          }
          ctr.set([e > 0.35 ? "−8.3" : "—", e > 0.65 ? "1.705" : "—", e > 0.85 ? "win" : "—"]);
        }
      };
    });

  /* ============ scene 6 — headline results (Tables 7 + 8) ============ */
  step("Step 6: plain finetuning wins (Tables 7–8). Longformer beats RoBERTa on all six tasks — Hyperpartisan 87.4 → 94.8 F1.",
    "May 2020 leaderboard: WikiHop 81.9 vs prior SOTA 78.3 · TriviaQA 77.3 vs 73.3 (Longformer-large)",
    function (g) {
      var rows = [
        ["WikiHop", 72.4, 75.0],
        ["TriviaQA", 74.3, 75.2],
        ["HotpotQA", 63.5, 64.4],
        ["Hyperpartisan", 87.4, 94.8]
      ];
      var X0 = 260, W = 560, i, min = 60;
      TX(g, X0, 132, "dev score (F1 / acc) — RoBERTa-base vs Longformer-base", { "font-size": 14, fill: C.dim });
      for (i = 0; i <= 4; i++) TX(g, X0 + (i * 10) / 40 * W, 408, String(min + i * 10), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var bR = [], bL = [], vR = [], vL = [];
      for (i = 0; i < 4; i++) {
        TX(g, 60, 176 + i * 62, rows[i][0], { "font-size": 15, fill: C.ink });
        bR.push(S("rect", { x: X0, y: 158 + i * 62, width: 0, height: 20, rx: 4, fill: C.gray }, g));
        bL.push(S("rect", { x: X0, y: 182 + i * 62, width: 0, height: 20, rx: 4, fill: C.teal }, g));
        vR.push(TX(g, 0, 174 + i * 62, "", { "font-size": 14, fill: C.sub }));
        vL.push(TX(g, 0, 198 + i * 62, "", { "font-size": 14, fill: C.teal, "font-weight": 700 }));
      }
      TX(g, 860, 150, "■ RoBERTa", { "font-size": 14, fill: C.sub });
      TX(g, 860, 196, "■ Longf.", { "font-size": 14, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "Hyperpartisan F1" },
        { x: 480, c: C.ink, label: "tasks improved" },
        { x: 780, c: C.orange, label: "WikiHop (large)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 4; i++) {
            var f = clamp((e - i * 0.14) * 2.2, 0, 1);
            var wR = (rows[i][1] - min) / 40 * W * f, wL = (rows[i][2] - min) / 40 * W * f;
            bR[i].setAttribute("width", wR);
            bL[i].setAttribute("width", wL);
            vR[i].setAttribute("x", X0 + wR + 8);
            vL[i].setAttribute("x", X0 + wL + 8);
            vR[i].textContent = f > 0.9 ? String(rows[i][1]) : "";
            vL[i].textContent = f > 0.9 ? String(rows[i][2]) : "";
          }
          ctr.set([e > 0.55 ? "94.8" : "—", e > 0.75 ? "6 / 6" : "—", e > 0.9 ? "81.9" : "—"]);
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
    TX(svg, 40, 54, "LONGFORMER: ATTENTION THAT READS WHOLE DOCUMENTS", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Windowed + dilated + global attention: linear cost, 4,096-token inputs, records on six tasks", { "font-size": 16, fill: C.sub });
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