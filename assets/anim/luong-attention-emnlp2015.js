/* Luong 2015: global vs local attention — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/bahdanau-iclr2015.js.
 * Usage: <script src="assets/anim/luong-attention-emnlp2015.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */(function () {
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
  /* ---- Scene 1: the setup — one state per source word ---- */
  step("The encoder keeps one hidden state per source word. The decoder emits one target word per step. Question: how should step t use the source states?",
    "WMT'14 English-German · 4-layer 1000-cell LSTM · 4.5M sentence pairs · top-50K vocab",
    function (g) {
      var words = ["the", "cat", "sat", "on", "the", "mat"];
      var i, xs = [], states = [];
      TX(g, 60, 138, "SOURCE", { "font-size": 14, fill: C.dim, "letter-spacing": 2 });
      for (i = 0; i < 6; i++) {
        var x = 60 + i * 145;
        xs.push(x);
        S("rect", { x: x, y: 152, width: 125, height: 40, rx: 8, fill: "#1b2430", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, x + 62, 178, words[i], { "text-anchor": "middle", "font-size": 15, fill: C.ink });
      }
      S("rect", { x: 60, y: 222, width: 845, height: 44, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 482, 250, "stacked LSTM encoder — top layer holds one state h̄ per word", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      for (i = 0; i < 6; i++) {
        var cx = xs[i] + 62;
        S("line", { x1: cx, y1: 192, x2: cx, y2: 222, stroke: C.line, "stroke-width": 2 }, g);
        states.push(S("circle", { cx: cx, cy: 312, r: 17, fill: "#22303e", stroke: C.teal, "stroke-width": 2 }, g));
        TX(g, cx, 352, "h̄" + (i + 1), { "text-anchor": "middle", "font-size": 15, fill: C.sub });
        S("line", { x1: cx, y1: 266, x2: cx, y2: 295, stroke: C.line, "stroke-width": 2 }, g);
      }
      S("rect", { x: 60, y: 392, width: 845, height: 44, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 482, 420, "LSTM decoder — at step t it holds h_t and emits one target word y_t", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      var q = TX(g, 482, 470, "How should h_t use  h̄₁ … h̄₆ ?", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.orange });
      function stag(e, i, n) { return ease(clamp(e * n - i, 0, 1)); }
      return {
        update: function (e) {
          for (var i = 0; i < 6; i++) {
            var k = stag(e, i, 9);
            states[i].setAttribute("opacity", k);
            states[i].setAttribute("r", 17 * (0.6 + 0.4 * k));
          }
          q.setAttribute("opacity", stag(e, 7, 9));
        }
      };
    });  /* ---- Scene 2: global attention — score every word (toy) ---- */
  step("Global attention: score(h_t, h̄_s) for EVERY source word, softmax into weights, context = weighted sum. Toy numbers — \"cat\" gets weight 0.56.",
    "Eq 7 · score = dot (h_tᵀh̄_s) | general (h_tᵀW_a h̄_s) | concat (v_aᵀ tanh(W_a[h_t;h̄_s]))",
    function (g) {
      var words = ["the", "cat", "sat", "on", "mat"];
      var scores = [0.5, 2.0, 0.3, 0.1, 0.6];
      var wts = ["0.12", "0.56", "0.10", "0.08", "0.14"];
      var base = 330, i;
      TX(g, 60, 116, "a_t(s) = softmax_s( score(h_t, h̄_s) )        (toy scores, S = 5)", { "font-size": 17, fill: C.sub });
      var bars = [], wt = [], slabs = [];
      for (i = 0; i < 5; i++) {
        var x = 90 + i * 160;
        S("rect", { x: x, y: 132, width: 130, height: 40, rx: 8, fill: i === 1 ? "#12352c" : "#1b2430", stroke: i === 1 ? C.teal : C.line, "stroke-width": i === 1 ? 2 : 1.5 }, g);
        TX(g, x + 65, 158, words[i], { "text-anchor": "middle", "font-size": 15, fill: C.ink });
        bars.push(S("rect", { x: x + 35, y: base, width: 60, height: 0, rx: 4, fill: i === 1 ? C.teal : C.blue, opacity: i === 1 ? 1 : 0.55 }, g));
        slabs.push(TX(g, x + 65, base - scores[i] * 55 - 8, String(scores[i]), { "text-anchor": "middle", "font-size": 12, fill: C.dim, opacity: 0 }));
        wt.push(TX(g, x + 65, base + 26, wts[i], { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: i === 1 ? C.teal : C.sub, opacity: 0 }));
      }
      S("line", { x1: 70, y1: base, x2: 890, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      var eq = TX(g, 60, 396, "c_t = 0.12·h̄₁ + 0.56·h̄₂ + 0.10·h̄₃ + 0.08·h̄₄ + 0.14·h̄₅", { "font-size": 18, "font-weight": 700, fill: C.ink, opacity: 0 });
      var note = TX(g, 60, 432, "every position is read at every step — that is the cost local attention removes", { "font-size": 15, fill: C.dim, opacity: 0 });
      function stag(e, i, n) { return ease(clamp(e * n - i, 0, 1)); }
      return {
        update: function (e) {
          for (var i = 0; i < 5; i++) {
            var k = stag(e, i, 8);
            var h = scores[i] * 55 * k;
            bars[i].setAttribute("y", base - h);
            bars[i].setAttribute("height", h);
            wt[i].setAttribute("opacity", stag(e, i + 2, 8));
            slabs[i].setAttribute("opacity", stag(e, i + 2, 8));
          }
          eq.setAttribute("opacity", stag(e, 5, 8));
          note.setAttribute("opacity", stag(e, 6, 8));
          bars[1].setAttribute("opacity", 0.75 + 0.25 * Math.abs(Math.sin(e * 6.28)));
        }
      };
    });  /* ---- Scene 3: local attention — predict, then window ---- */
  step("local-m slides a fixed window with t (p_t = t). local-p PREDICTS the aligned position p_t (toy 3.0) and reads a Gaussian window around it — differentiable, unlike hard attention.",
    "Eq 9-10 · D = 10, σ = D/2 · p_t = S·sigmoid(v_pᵀ tanh(W_p h_t)) ∈ [0, S]",
    function (g) {
      var i, s;
      /* left panel: local-m */
      TX(g, 70, 130, "local-m: p_t = t", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var win = S("rect", { x: 40, y: 170, width: 220, height: 64, rx: 10, fill: C.teal, opacity: 0.13, stroke: C.teal, "stroke-dasharray": "5 4" }, g);
      for (i = 0; i < 6; i++) {
        var cx = 80 + i * 60;
        S("circle", { cx: cx, cy: 202, r: 12, fill: "#22303e", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, cx, 252, String(i + 1), { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      }
      TX(g, 70, 292, "window = [p_t − D, p_t + D], fixed width 2D+1", { "font-size": 14, fill: C.sub });
      TX(g, 70, 316, "monotonic: breaks on heavy reordering", { "font-size": 14, fill: C.dim });
      /* right panel: local-p */
      TX(g, 520, 130, "local-p: p_t predicted", { "font-size": 18, "font-weight": 700, fill: C.ink });
      for (i = 0; i < 6; i++) {
        var cx2 = 560 + i * 60;
        S("circle", { cx: cx2, cy: 202, r: 12, fill: "#22303e", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, cx2, 252, String(i + 1), { "text-anchor": "middle", "font-size": 13, fill: C.dim });
        TX(g, cx2, 276, ["0.41", "0.80", "1.00", "0.80", "0.41", "0.14"][i], { "text-anchor": "middle", "font-size": 12, fill: i === 2 ? C.teal : C.sub });
        TX(g, cx2, 296, ["0.12", "0.22", "0.28", "0.22", "0.12", "0.04"][i], { "text-anchor": "middle", "font-size": 12, fill: C.dim });
      }
      var pts = [];
      for (s = 0; s <= 6.001; s += 0.25) pts.push([560 + (s - 1) * 60, 188 - 30 * Math.exp(-((s - 3) * (s - 3)) / (2 * 1.5 * 1.5))]);
      var curve = S("path", { d: "", fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      var peak = S("circle", { cx: 680, cy: 158, r: 5, fill: C.orange, opacity: 0 }, g);
      var plab = TX(g, 692, 150, "p_t = 3.0 (toy)", { "font-size": 14, fill: C.orange, opacity: 0 });
      TX(g, 520, 330, "multipliers exp(−(s−p_t)²/2σ²)  →  normalized weights", { "font-size": 14, fill: C.sub });
      TX(g, 520, 354, "soft window: gradients flow to p_t AND the weights", { "font-size": 14, fill: C.dim });
      function stag(e, i, n) { return ease(clamp(e * n - i, 0, 1)); }
      return {
        update: function (e) {
          win.setAttribute("x", 40 + ease(clamp(e * 2 - 0.4, 0, 1)) * 120);
          var n = Math.max(2, Math.floor(pts.length * ease(clamp(e * 1.6 - 0.2, 0, 1))));
          var d = "M" + pts[0][0] + " " + pts[0][1];
          for (var i = 1; i < n; i++) d += " L" + pts[i][0] + " " + pts[i][1];
          curve.setAttribute("d", d);
          var k = stag(e, 5, 8);
          peak.setAttribute("opacity", k);
          plab.setAttribute("opacity", k);
        }
      };
    });  /* ---- Scene 4: input-feeding — remember past alignments ---- */
  step("Input-feeding: the attentional vector h̃_t is concatenated into the NEXT decoder input (first layer 2n wide), so step t+1 sees what step t aligned to.",
    "Figure 4 of the paper · +1.3 BLEU on WMT'14 (Table 1) · coverage-like memory, no coverage constraint",
    function (g) {
      var i;
      var steps = [
        { x: 80, t: "step t", inp: "input: x_t  (n wide)", st: "h_t" },
        { x: 400, t: "step t+1", inp: "input: [x_t+1 ; h̃_t]  (2n wide)", st: "h_t+1" },
        { x: 720, t: "step t+2", inp: "input: [x_t+2 ; h̃_t+1]  (2n wide)", st: "h_t+2" }
      ];
      var boxes = [];
      for (i = 0; i < 3; i++) {
        var s = steps[i];
        S("rect", { x: s.x, y: 160, width: 240, height: 110, rx: 12, fill: "#1b2430", stroke: i === 1 ? C.teal : C.line, "stroke-width": i === 1 ? 2 : 1.5 }, g);
        TX(g, s.x + 120, 190, s.t, { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.ink });
        boxes.push(TX(g, s.x + 120, 222, s.inp, { "text-anchor": "middle", "font-size": 13, fill: i === 1 ? C.teal : C.sub, opacity: 0 }));
        TX(g, s.x + 120, 250, s.st + "  →  attention  →  h̃", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      }
      var a1 = arrow(g, 325, 215, 70, C.orange, 3);
      var a2 = arrow(g, 645, 215, 70, C.orange, 3);
      var eq = TX(g, 80, 330, "h̃_t = tanh(W_c [c_t ; h_t])        (Eq 5) — fed as input to step t+1", { "font-size": 17, fill: C.sub, opacity: 0 });
      var note = TX(g, 80, 366, "the network becomes deeper horizontally AND vertically: past alignment decisions inform future ones", { "font-size": 15, fill: C.dim, opacity: 0 });
      function stag(e, i, n) { return ease(clamp(e * n - i, 0, 1)); }
      return {
        update: function (e) {
          a1.grow(stag(e, 1, 6));
          a2.grow(stag(e, 2, 6));
          boxes[1].setAttribute("opacity", stag(e, 2, 6));
          boxes[2].setAttribute("opacity", stag(e, 3, 6));
          eq.setAttribute("opacity", stag(e, 4, 6));
          note.setAttribute("opacity", stag(e, 5, 6));
        }
      };
    });  /* ---- Scene 5: Table 4 — which attention wins ---- */
  step("Table 4 (newstest2014): local-p with the general score wins — 5.9 ppl, 19.0 BLEU, 20.9 after unknown replacement. dot fits global; general fits local; concat fails.",
    "BLEU after unknown-word replacement · perplexity in parentheses · newstest2014, tokenized BLEU",
    function (g) {
      var rows = [
        { m: "local-p (general)", b: 20.9, p: "5.9", best: true },
        { m: "global (dot)", b: 20.5, p: "6.1" },
        { m: "local-m (general)", b: 20.4, p: "6.2" },
        { m: "local-p (dot)", b: 19.6, p: "6.6" },
        { m: "global (location)", b: 19.3, p: "6.4" },
        { m: "global (general)", b: 19.1, p: "6.1" }
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 150 + i * 44;
        TX(g, 60, y + 20, rows[i].m, { "font-size": 15, fill: rows[i].best ? C.teal : C.sub, "font-weight": rows[i].best ? 700 : 400 });
        bars.push(S("rect", { x: 300, y: y, width: 0, height: 28, rx: 5, fill: rows[i].best ? C.teal : C.blue, opacity: rows[i].best ? 1 : 0.55 }, g));
        labs.push(TX(g, 306, y + 20, "(" + rows[i].p + " ppl)", { "font-size": 13, fill: C.dim, opacity: 0 }));
      }
      var note = TX(g, 60, 442, "concat underperforms here: ppl 6.7 (global), 7.1 (local-m / local-p) — W_a simplified, cause not fully diagnosed", { "font-size": 14, fill: C.dim, opacity: 0 });
      function stag(e, i, n) { return ease(clamp(e * n - i, 0, 1)); }
      return {
        update: function (e) {
          for (var i = 0; i < rows.length; i++) {
            var k = stag(e, i, 9);
            var w = (rows[i].b - 18.5) * 130 * k;
            bars[i].setAttribute("width", Math.max(0, w));
            labs[i].setAttribute("x", 300 + Math.max(0, w) + 8);
            labs[i].setAttribute("opacity", k > 0.6 ? 1 : 0);
          }
          note.setAttribute("opacity", stag(e, 6, 9));
        }
      };
    });  /* ---- Scene 6: headline — the BLEU ladder → WMT'15 SOTA ---- */
  step("WMT'14 En→De: base 11.3 vs 23.0 for the 8-model ensemble (tokenized BLEU); local attention adds 5.0 BLEU over the non-attentional systems. WMT'15: the ensemble hits 25.9 NIST BLEU, beating the reranked system (24.9).",
    "Tables 1-2 · tokenized BLEU (newstest2014) / NIST BLEU (newstest2015) · +11.7 total on WMT'14",
    function (g) {
      var ladder = [
        { v: 11.3, l: "Base", d: "" },
        { v: 12.6, l: "+rev", d: "+1.3" },
        { v: 14.0, l: "+drop", d: "+1.4" },
        { v: 16.8, l: "+glob", d: "+2.8" },
        { v: 18.1, l: "+feed", d: "+1.3" },
        { v: 19.0, l: "+loc", d: "+0.9" },
        { v: 20.9, l: "+unk", d: "+1.9" },
        { v: 23.0, l: "ens", d: "+2.1" }
      ];
      var base = 420, sc = 10.2, i, bars = [], vals = [], dts = [];
      TX(g, 60, 116, "WMT'14 En→De, tokenized BLEU (Table 1)", { "font-size": 16, fill: C.sub });
      for (i = 0; i < 8; i++) {
        var x = 60 + i * 80;
        var col = i === 3 ? C.teal : (i === 7 ? C.orange : C.blue);
        bars.push(S("rect", { x: x, y: base, width: 62, height: 0, rx: 4, fill: col, opacity: (i === 3 || i === 7) ? 1 : 0.6 }, g));
        vals.push(TX(g, x + 31, base - ladder[i].v * sc - 26, String(ladder[i].v), { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: C.ink, opacity: 0 }));
        dts.push(TX(g, x + 31, base - ladder[i].v * sc - 8, ladder[i].d, { "text-anchor": "middle", "font-size": 11, fill: C.orange, opacity: 0 }));
        TX(g, x + 31, 444, ladder[i].l, { "text-anchor": "middle", "font-size": 12, fill: C.dim });
      }
      S("line", { x1: 712, y1: 130, x2: 712, y2: 430, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 4" }, g);
      TX(g, 740, 116, "WMT'15 (Table 2)", { "font-size": 16, fill: C.sub });
      var bOurs = S("rect", { x: 740, y: base, width: 80, height: 0, rx: 4, fill: C.teal }, g);
      var bSota = S("rect", { x: 840, y: base, width: 70, height: 0, rx: 4, fill: C.dim, opacity: 0.8 }, g);
      var vOurs = TX(g, 780, base - 25.9 * sc - 12, "25.9 ours", { "text-anchor": "middle", "font-size": 13, "font-weight": 800, fill: C.teal, opacity: 0 });
      var vSota = TX(g, 875, base - 24.9 * sc - 12, "24.9", { "text-anchor": "middle", "font-size": 13, fill: C.sub, opacity: 0 });
      TX(g, 780, 444, "8-model ens.", { "text-anchor": "middle", "font-size": 12, fill: C.dim });
      TX(g, 875, 444, "rerank SOTA", { "text-anchor": "middle", "font-size": 12, fill: C.dim });
      var note = TX(g, 60, 478, "trained only on WMT'14 data — no 5-gram reranker, no large monolingual corpus", { "font-size": 14, fill: C.dim, opacity: 0 });
      function stag(e, i, n) { return ease(clamp(e * n - i, 0, 1)); }
      return {
        update: function (e) {
          for (var i = 0; i < 8; i++) {
            var k = stag(e, i, 11);
            var h = ladder[i].v * sc * k;
            bars[i].setAttribute("y", base - h);
            bars[i].setAttribute("height", h);
            vals[i].setAttribute("opacity", k > 0.7 ? 1 : 0);
            dts[i].setAttribute("opacity", k > 0.7 ? 1 : 0);
          }
          var k2 = stag(e, 8, 11);
          bOurs.setAttribute("y", base - 25.9 * sc * k2);
          bOurs.setAttribute("height", 25.9 * sc * k2);
          vOurs.setAttribute("opacity", k2 > 0.7 ? 1 : 0);
          var k3 = stag(e, 9, 11);
          bSota.setAttribute("y", base - 24.9 * sc * k3);
          bSota.setAttribute("height", 24.9 * sc * k3);
          vSota.setAttribute("opacity", k3 > 0.7 ? 1 : 0);
          note.setAttribute("opacity", stag(e, 10, 11));
        }
      };
    });  /* ============ mount ============ */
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
    TX(svg, 40, 54, "Luong 2015: global vs local attention", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Two ways to look back while translating: score every source word, or jump to a predicted window.", { "font-size": 17, fill: C.sub });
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