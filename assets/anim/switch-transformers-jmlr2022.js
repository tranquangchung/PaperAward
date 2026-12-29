/* Fedus, Zoph & Shazeer 2022 (JMLR) — Switch Transformers: scaling to trillion-parameter
 * models with simple and efficient sparsity. PaperAward animation. Vanilla JS + SVG.
 * Usage: <script src="assets/anim/switch-transformers-jmlr2022.js"></script>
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
  function seg(t, a, b) { return ease((t - a) / (b - a)); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8"
  };

  function box(parent, x, y, w, h, fill, stroke, rx) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: rx == null ? 6 : rx,
      fill: fill, stroke: stroke, "stroke-width": 1.5
    }, parent);
  }
  function arrowLine(parent, x1, y1, x2, y2, color, wdt) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": wdt || 2 }, parent);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    return ln;
  }
  function reveal(ln, e) {
    var len = ln.__len || (ln.__len = ln.getTotalLength());
    ln.setAttribute("stroke-dasharray", len);
    ln.setAttribute("stroke-dashoffset", len * (1 - clamp(e, 0, 1)));
  }
  /* small arrowhead text glyph whose opacity follows e */
  function head(g, x, y, color) {
    return TX(g, x, y, "▶", { "font-size": 13, fill: color, "text-anchor": "middle", opacity: 0 });
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — why sparse: decouple params from compute ============ */
  step("Dense Transformers pay for size on every token: T5 grows from 0.2B to 11B parameters and all of " +
       "them run on every input. A Mixture-of-Experts layer instead holds many feed-forward experts but " +
       "fires only a chosen few — Switch Transformer picks exactly one. Parameters can grow toward a " +
       "trillion while the compute per token stays flat.",
    "dense: every parameter fires per token · sparse: params ↑, FLOPs per token flat",
    function (g) {
      TX(g, 60, 140, "Why sparse? Grow the weights without growing the bill", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var lg = S("g", {}, g);
      box(lg, 60, 165, 395, 230, "#151b23", C.line);
      TX(lg, 84, 197, "Dense scaling", { "font-size": 16, "font-weight": 800, fill: C.slate });
      var dLabels = [["T5-Base", "0.2B params"], ["T5-Large", "0.7B params"], ["T5-XXL", "11B params"]];
      var dW = [150, 205, 260], i;
      for (i = 0; i < 3; i++) {
        var dy = 215 + i * 46;
        box(lg, 84, dy, dW[i], 36, "#1c2530", C.slate);
        TX(lg, 96, dy + 23, dLabels[i][0] + " · " + dLabels[i][1], { "font-size": 13, fill: C.ink });
      }
      TX(lg, 84, 380, "every parameter fires on every token → cost per token grows", { "font-size": 12.5, fill: C.sub });

      var rg = S("g", {}, g);
      box(rg, 505, 165, 395, 230, "#151b23", C.line);
      TX(rg, 529, 197, "Switch — sparse MoE layer", { "font-size": 16, "font-weight": 800, fill: C.teal });
      var dots = [], r, c;
      for (r = 0; r < 3; r++) for (c = 0; c < 12; c++) {
        var idx = r * 12 + c;
        var on = idx === 14;
        dots.push(S("rect", {
          x: 529 + c * 22, y: 212 + r * 22, width: 16, height: 16, rx: 3,
          fill: on ? C.teal : "#2a3542", stroke: on ? C.teal : "none", "stroke-width": 1
        }, rg));
      }
      TX(rg, 529, 316, "experts: only the chosen one fires per token", { "font-size": 12.5, fill: C.sub });
      TX(rg, 529, 342, "up to 1.57T params · 2048 experts", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(rg, 529, 368, "same compute per token as the dense twin", { "font-size": 12.5, fill: C.teal });

      var tk = S("g", {}, g);
      box(tk, 60, 415, 840, 58, "#122a24", C.teal);
      TX(tk, 480, 440, "decouple knowledge from compute", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(tk, 480, 462, "more parameters in the weights, the same FLOPs per token — that is the Switch bet", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

      return {
        update: function (t) {
          lg.setAttribute("opacity", seg(t, 0.04, 0.16));
          rg.setAttribute("opacity", seg(t, 0.3, 0.42));
          for (i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", seg(t, 0.44 + (i % 12) * 0.015, 0.54 + (i % 12) * 0.015));
          tk.setAttribute("opacity", seg(t, 0.72, 0.84));
        }
      };
    });

  /* ============ scene 2 — top-1 routing with capacity ============ */
  step("Each MoE layer carries a router: a tiny linear layer plus softmax scores every expert for the " +
       "current token, and the output is just the top-1 expert, scaled by its probability. To bound load, " +
       "each expert gets a capacity — tokens per expert per batch — and overflow tokens are dropped and " +
       "pass through unchanged.",
    "router = softmax(x·W) · top-1 wins · capacity bounds load · overflow dropped",
    function (g) {
      TX(g, 60, 140, "Top-1 routing: one token visits exactly one expert", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var tg = S("g", {}, g);
      box(tg, 60, 190, 120, 60, "#151b23", C.gold);
      TX(tg, 120, 216, "token", { "font-size": 15, "font-weight": 800, fill: C.gold, "text-anchor": "middle" });
      TX(tg, 120, 238, "x", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });

      var a0 = arrowLine(g, 182, 220, 244, 220, C.dim, 2);
      var h0 = head(g, 242, 225, C.dim);

      var rG = S("g", {}, g);
      box(rG, 250, 172, 190, 96, "#151b23", C.blue);
      TX(rG, 345, 205, "router", { "font-size": 16, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      TX(rG, 345, 231, "p = softmax(x·W)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(rG, 345, 253, "one score per expert", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });

      var ex = [], probs = ["0.62", "0.18", "0.13", "0.07"], cols = [C.teal, C.slate, C.slate, C.slate], i;
      for (i = 0; i < 4; i++) {
        var ey = 162 + i * 54;
        var eg = S("g", {}, g);
        ex.push(eg);
        box(eg, 560, ey, 160, 42, i === 0 ? "#122a24" : "#1c2530", cols[i]);
        TX(eg, 576, ey + 27, "expert " + (i + 1), { "font-size": 13.5, "font-weight": 700, fill: i === 0 ? C.teal : C.sub });
        TX(eg, 656, ey + 27, "p=" + probs[i], { "font-size": 13, "font-weight": i === 0 ? 800 : 400, fill: i === 0 ? C.teal : C.dim });
        var ln = arrowLine(g, 444, 220, 554, ey + 21, i === 0 ? C.teal : C.dim, i === 0 ? 2.5 : 1.5);
        ex.push(ln, head(g, 550, ey + 26, i === 0 ? C.teal : C.dim));
      }
      TX(g, 600, 386, "…  up to 2048 experts, scores shown for 4", { "font-size": 12, fill: C.dim });

      var cp = S("g", {}, g);
      box(cp, 60, 402, 840, 76, "#151b23", C.line);
      TX(cp, 84, 428, "capacity = (tokens ÷ experts) × capacity factor — bounds each expert's batch", { "font-size": 13.5, fill: C.ink });
      TX(cp, 84, 452, "overflow tokens are dropped → they pass through unchanged (identity)", { "font-size": 13.5, fill: C.red });
      TX(cp, 84, 472, "output y(x) = p_top(x) · expert_top(x) — only the chosen expert runs", { "font-size": 12.5, fill: C.sub });

      return {
        update: function (t) {
          tg.setAttribute("opacity", seg(t, 0.04, 0.12));
          var e0 = seg(t, 0.12, 0.2); reveal(a0, e0); h0.setAttribute("opacity", e0);
          rG.setAttribute("opacity", seg(t, 0.18, 0.28));
          for (i = 0; i < 4; i++) {
            var e = seg(t, 0.3 + i * 0.06, 0.4 + i * 0.06);
            ex[i * 3].setAttribute("opacity", seg(t, 0.28 + i * 0.06, 0.36 + i * 0.06));
            reveal(ex[i * 3 + 1], e);
            ex[i * 3 + 2].setAttribute("opacity", e);
          }
          cp.setAttribute("opacity", seg(t, 0.62, 0.74));
        }
      };
    });

  /* ============ scene 3 — stability fixes + balance loss ============ */
  step("Large MoE training is brittle; the paper tames it with three cheap changes: keep only the router " +
       "in full precision (selective precision), initialize the router's weights small (scale 0.1), and " +
       "randomly drop experts during training (rate 0.4). Without them the same model diverges to −3.780 " +
       "instead of training to −1.716. A balance loss spreads tokens evenly across experts instead of " +
       "collapsing onto a few.",
    "selective precision · init ×0.1 · expert dropout 0.4 · balance loss α=0.01",
    function (g) {
      TX(g, 60, 140, "Three cheap fixes keep big MoE training stable", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var fixes = [
        ["1 · selective precision", "router in full precision; the rest of the model can be lower"],
        ["2 · small router init", "router weights × 0.1 — no confident wrong guesses early"],
        ["3 · expert dropout", "randomly skip 0.4 of experts during training — spreads the load"]
      ];
      var cards = [], i;
      for (i = 0; i < 3; i++) {
        var cg = S("g", {}, g);
        cards.push(cg);
        box(cg, 60, 165 + i * 72, 410, 60, "#151b23", C.orange);
        TX(cg, 80, 190 + i * 72, fixes[i][0], { "font-size": 14.5, "font-weight": 800, fill: C.orange });
        TX(cg, 80, 212 + i * 72, fixes[i][1], { "font-size": 12, fill: C.sub });
      }

      var rp = S("g", {}, g);
      box(rp, 500, 165, 400, 206, "#151b23", C.line);
      TX(rp, 524, 195, "validation loss, same model (Table 2)", { "font-size": 14.5, "font-weight": 800, fill: C.ink });
      var b1 = S("rect", { x: 640, y: 218, width: 240, height: 26, rx: 4, fill: C.red }, rp);
      TX(rp, 524, 236, "no fixes", { "font-size": 13, fill: C.sub });
      TX(rp, 640, 262, "−3.780 · diverged ✕", { "font-size": 12.5, "font-weight": 700, fill: C.red });
      var b2 = S("rect", { x: 640, y: 292, width: 110, height: 26, rx: 4, fill: C.teal }, rp);
      TX(rp, 524, 310, "all three", { "font-size": 13, fill: C.sub });
      TX(rp, 640, 336, "−1.716 · trains cleanly", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
      TX(rp, 524, 360, "bar length: worse = longer", { "font-size": 11, fill: C.dim });

      var bl = S("g", {}, g);
      box(bl, 60, 395, 840, 82, "#151b23", C.purple);
      TX(bl, 84, 423, "balance loss  =  α · N · Σ  fᵢ · Pᵢ        (α = 0.01)", { "font-size": 16, "font-weight": 800, fill: C.purple });
      TX(bl, 84, 447, "fᵢ = fraction of tokens routed to expert i · Pᵢ = router's probability mass for expert i", { "font-size": 12.5, fill: C.sub });
      TX(bl, 84, 468, "minimizing it pushes tokens toward the less-used experts instead of one popular favorite", { "font-size": 12.5, fill: C.sub });

      return {
        update: function (t) {
          for (i = 0; i < 3; i++) cards[i].setAttribute("opacity", seg(t, 0.05 + i * 0.09, 0.15 + i * 0.09));
          rp.setAttribute("opacity", seg(t, 0.36, 0.48));
          b1.setAttribute("width", 240 * seg(t, 0.46, 0.58));
          b2.setAttribute("width", 110 * seg(t, 0.54, 0.66));
          bl.setAttribute("opacity", seg(t, 0.72, 0.84));
        }
      };
    });

  /* ============ scene 4 — scaling at matched compute ============ */
  step("At matched compute, sparse wins. Switch-XXL (FLOP-matched to T5-XXL) reaches −1.008 negative log " +
       "perplexity on C4 versus T5-XXL's −1.095 after 500k steps — T5-XXL needs another 250k steps to " +
       "gain only 0.052. The 1.57T-parameter Switch-C with 2048 experts reaches −1.043 and trains with no " +
       "instability, while pre-training runs up to 7× faster at the same FLOPs.",
    "FLOP-matched · −1.008 vs −1.095 · up to 7× faster pre-training",
    function (g) {
      TX(g, 60, 140, "Same compute, more experts: quality and speed both win", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var lp = S("g", {}, g);
      box(lp, 60, 165, 420, 215, "#151b23", C.line);
      TX(lp, 84, 195, "C4 neg. log-perplexity after 500k steps", { "font-size": 15, "font-weight": 800, fill: C.ink });
      var rows = [
        ["T5-XXL (dense)", "−1.095", C.slate],
        ["Switch-XXL (FLOP-matched)", "−1.008", C.teal]
      ];
      var rowG = [], i;
      for (i = 0; i < 2; i++) {
        var ry = 226 + i * 58;
        var rg2 = S("g", {}, lp);
        rowG.push(rg2);
        TX(rg2, 84, ry, rows[i][0], { "font-size": 13, fill: C.sub });
        TX(rg2, 84, ry + 26, rows[i][1], { "font-size": 22, "font-weight": 800, fill: rows[i][2] });
      }
      TX(lp, 84, 344, "closer to 0 = better; Switch-XXL wins by 0.087", { "font-size": 11.5, fill: C.dim });
      TX(lp, 84, 366, "T5-XXL needs +250k more steps to gain only 0.052", { "font-size": 12.5, fill: C.sub });

      var rpp = S("g", {}, g);
      box(rpp, 510, 165, 390, 215, "#151b23", C.line);
      TX(rpp, 534, 195, "Switch-C: the trillion-parameter run", { "font-size": 15, "font-weight": 800, fill: C.ink });
      TX(rpp, 534, 232, "1.57T params · 2048 experts", { "font-size": 20, "font-weight": 800, fill: C.gold });
      TX(rpp, 534, 262, "reaches −1.043 with no training instability", { "font-size": 13, fill: C.sub });
      TX(rpp, 534, 286, "4× faster to a fixed perplexity than T5-XXL", { "font-size": 13, fill: C.teal });
      TX(rpp, 534, 310, "the gap grows as training progresses", { "font-size": 12.5, fill: C.sub });

      var chips = [
        ["up to 7×", "faster pre-training at equal FLOPs"],
        ["2.5×", "faster than T5-Large, sample- and wall-clock"],
        ["4×", "faster than mT5 on multilingual mC4"]
      ];
      var ch = [], j;
      for (j = 0; j < 3; j++) {
        var cx = 60 + j * 285;
        var cg = S("g", {}, g);
        ch.push(cg);
        box(cg, cx, 402, 270, 70, "#122a24", C.teal);
        TX(cg, cx + 135, 430, chips[j][0], { "font-size": 19, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
        TX(cg, cx + 135, 456, chips[j][1], { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      }

      return {
        update: function (t) {
          lp.setAttribute("opacity", seg(t, 0.04, 0.16));
          for (i = 0; i < 2; i++) rowG[i].setAttribute("opacity", seg(t, 0.14 + i * 0.1, 0.26 + i * 0.1));
          rpp.setAttribute("opacity", seg(t, 0.4, 0.52));
          for (j = 0; j < 3; j++) ch[j].setAttribute("opacity", seg(t, 0.58 + j * 0.08, 0.68 + j * 0.08));
        }
      };
    });

  /* ============ scene 5 — transfer: few-shot + multilingual ============ */
  step("The gains transfer. Fine-tuned, Switch-Base beats T5-Base on 10 of 11 downstream tasks — GLUE " +
       "86.7 vs 84.3 — and ARC-Challenge is the only loss. From a checkpoint pre-trained on just 503B " +
       "tokens (about half of T5-XXL's text), it few-shots to ANLI 65.7 versus a previous best of 49.4, " +
       "TriviaQA 47.5 vs 42.9, Natural Questions 34.4 vs 32.8. On mC4's 101 languages it trains on " +
       "average 5× faster, and 91% of languages see at least 4×.",
    "10 of 11 tasks better · ANLI 65.7 vs 49.4 · 101 languages, avg 5× faster",
    function (g) {
      TX(g, 60, 140, "Transfer: fewer tokens, more tasks won", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var tasks = [
        ["ANLI", "65.7", "49.4"], ["TriviaQA", "47.5", "42.9"],
        ["WebQ", "41.0", "37.2"], ["Nat. Questions", "34.4", "32.8"]
      ];
      var tcs = [], i;
      for (i = 0; i < 4; i++) {
        var tx0 = 60 + (i % 2) * 215, ty0 = 170 + Math.floor(i / 2) * 115;
        var tgg = S("g", {}, g);
        tcs.push(tgg);
        box(tgg, tx0, ty0, 200, 100, "#151b23", C.line);
        TX(tgg, tx0 + 16, ty0 + 26, tasks[i][0], { "font-size": 13, fill: C.sub });
        TX(tgg, tx0 + 16, ty0 + 58, tasks[i][1], { "font-size": 24, "font-weight": 800, fill: C.teal });
        TX(tgg, tx0 + 16, ty0 + 84, "prior best " + tasks[i][2], { "font-size": 11.5, fill: C.dim });
      }

      var mp = S("g", {}, g);
      box(mp, 510, 170, 390, 215, "#151b23", C.line);
      TX(mp, 534, 200, "mC4 · 101 languages · 107 tasks", { "font-size": 14.5, "font-weight": 800, fill: C.ink });
      TX(mp, 534, 248, "avg 5× faster", { "font-size": 30, "font-weight": 800, fill: C.gold });
      TX(mp, 534, 278, "step-time speedup over dense mT5 baseline", { "font-size": 12.5, fill: C.sub });
      TX(mp, 534, 306, "91% of languages: at least 4× faster", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(mp, 534, 332, "same quality, a fraction of the wall-clock", { "font-size": 12.5, fill: C.sub });
      TX(mp, 534, 366, "checkpoint: 503B tokens ≈ half of T5-XXL's text", { "font-size": 11.5, fill: C.dim });

      var fb = S("g", {}, g);
      box(fb, 60, 410, 840, 68, "#122a24", C.teal);
      TX(fb, 480, 438, "fine-tuned Switch-Base beats T5-Base on 10 of 11 tasks", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(fb, 480, 462, "GLUE 86.7 vs 84.3 · SuperGLUE 79.5 vs 75.1 · only ARC-Challenge (32.8 vs 35.5) loses", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });

      return {
        update: function (t) {
          for (i = 0; i < 4; i++) tcs[i].setAttribute("opacity", seg(t, 0.05 + i * 0.07, 0.15 + i * 0.07));
          mp.setAttribute("opacity", seg(t, 0.38, 0.5));
          fb.setAttribute("opacity", seg(t, 0.66, 0.78));
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("Switch Transformers made sparsity practical: route every token to exactly one expert, cap expert " +
       "capacity, balance the load with an auxiliary loss, and stabilize the router with three cheap " +
       "tricks. The payoff — pre-training up to 7× faster at equal compute, 1.57 trillion parameters " +
       "trained without instability, and dense-T5-beating quality from a fraction of the FLOPs.",
    "top-1 routing · 1.57T params · up to 7× faster · beats dense T5 at matched compute",
    function (g) {
      TX(g, 60, 140, "The headline", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var cards = [
        ["7×", "faster pre-training at equal FLOPs per token (up to)", C.teal],
        ["1.57T", "parameters · 2048 experts · no training instability (Switch-C)", C.gold],
        ["top-1", "one expert per token — only the top score runs", C.blue],
        ["−1.008", "C4 perplexity vs dense T5-XXL's −1.095 at matched compute", C.purple]
      ];
      var cs = [], i;
      for (i = 0; i < 4; i++) {
        var cx0 = 60 + (i % 2) * 430, cy0 = 170 + Math.floor(i / 2) * 130;
        var cg2 = S("g", {}, g);
        cs.push(cg2);
        box(cg2, cx0, cy0, 410, 112, "#151b23", cards[i][2]);
        TX(cg2, cx0 + 24, cy0 + 48, cards[i][0], { "font-size": 34, "font-weight": 800, fill: cards[i][2] });
        TX(cg2, cx0 + 24, cy0 + 76, cards[i][1], { "font-size": 12.5, fill: C.sub });
      }
      var tag = S("g", {}, g);
      TX(tag, 480, 452, "Fedus, Zoph & Shazeer — JMLR 2022 · arXiv 2101.03961", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(tag, 480, 476, "sparse routing turned trillion-parameter models into a routine experiment", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

      return {
        update: function (t) {
          for (i = 0; i < 4; i++) cs[i].setAttribute("opacity", seg(t, 0.06 + i * 0.1, 0.18 + i * 0.1));
          tag.setAttribute("opacity", seg(t, 0.56, 0.7));
        }
      };
    });

  var DUR = 2800, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Fedus, Zoph & Shazeer 2022 (JMLR): Switch Transformers", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Top-1 routing with expert capacity + three stability fixes = sparse models that train 7× faster and reach 1.57T parameters.",
      { "font-size": 15, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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