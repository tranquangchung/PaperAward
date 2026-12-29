/*
 * PaperAward animation - End-To-End Memory Networks
 * (Sukhbaatar, Szlam, Weston, NIPS 2015)
 * Host contract: window.PaperAnim.mount(containerEl)
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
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

  function stagger(els, t) {
    var e = ease(t), kk, st = 1.15 / els.length;
    for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
  }

  /* horizontal bar row helper */
  function barRow(parent, x, y, row, scale, col) {
    TX(parent, x, y + 4, row.lab, { "font-size": 14, fill: row.lc || C.sub, "text-anchor": "end" });
    var bar = S("rect", { x: x + 12, y: y - 11, width: 0, height: 18, rx: 3, fill: col || C.blue, opacity: 0.9 }, parent);
    var val = TX(parent, x + 20, y + 4, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
    return {
      set: function (t) {
        var w = row.v * scale * ease(t);
        bar.setAttribute("width", w.toFixed(1));
        val.setAttribute("x", (x + 12 + w + 8).toFixed(1));
        val.textContent = row.dis || row.v;
      }
    };
  }

  /* ============ scene 1 - the problem: hard attention has no gradient ============ */
  step("Memory Networks answer questions by retrieving a memory slot - but retrieval was a hard argmax, a discrete pick with no gradient, so it needed hand-labeled supporting facts. This paper swaps the argmax for a softmax over all slots: now every part of the read is differentiable, and the whole model trains end-to-end from question-answer pairs alone.",
    "Sec 1-2: replace hard retrieval with softmax attention - gradients flow, labels disappear",
    function (g) {
      var els = [];
      els.push(TX(g, 24, 122, "Memory Networks (old): hard argmax", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      var slots = [0.3, 0.9, 0.2, 0.7, 0.4];
      var i;
      for (i = 0; i < 5; i++) {
        els.push(S("rect", { x: 24 + i * 44, y: 140, width: 34, height: 54 * slots[i] + 12, rx: 4, fill: i === 1 ? C.blue : "#141b23", stroke: C.line }, g));
      }
      els.push(TX(g, 258, 158, "pick 1 slot", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 258, 178, "argmax: no gradient", { "font-size": 13, fill: C.red }));
      els.push(TX(g, 258, 198, "needs labeled supporting facts", { "font-size": 13, fill: C.red }));

      els.push(TX(g, 24, 250, "MemN2N (new): softmax over all slots", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      for (i = 0; i < 5; i++) {
        els.push(S("rect", { x: 24 + i * 44, y: 268, width: 34, height: 16 + 40 * slots[i], rx: 4, fill: i === 1 ? C.teal : "#141b23", stroke: i === 1 ? C.teal : C.line, opacity: i === 1 ? 1 : 0.85 }, g));
      }
      els.push(TX(g, 258, 288, "soft weights p_i = Softmax(u^T m_i)", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 258, 308, "weighted read o = sum p_i c_i", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 258, 328, "gradients flow to embeddings", { "font-size": 13, fill: C.teal }));

      els.push(TX(g, 520, 140, "Only supervision:", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 520, 166, "question + answer pairs", { "font-size": 14, fill: C.teal }));
      els.push(TX(g, 520, 190, "(bAbI: no supporting-fact labels)", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 520, 230, "Stack K hops to re-read the memory", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 520, 254, "u(k+1) = u(k) + o(k)", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 520, 294, "One architecture, two jobs:", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 520, 316, "QA (bAbI) and language modeling", { "font-size": 14, fill: C.sub }));
      return { update: function (t) { stagger(els, t); } };
    });

  /* ============ scene 2 - one layer: Eq 1-3 ============ */
  step("One layer has three equations. Score every memory slot against the question: p_i = Softmax(u^T m_i). Read a weighted sum of answer-embeddings: o = sum_i p_i c_i. Predict the response from what was read and what was asked: a_hat = Softmax(W(o + u)). Cross-entropy on the answer trains every matrix end-to-end.",
    "Sec 2, Eqs 1-3: score, read, predict - all differentiable",
    function (g) {
      var els = [];
      var sents = ["John went to the kitchen.", "Susan went to the hallway.", "The milk is in the kitchen."];
      var i;
      els.push(TX(g, 24, 118, "story (memories)", { "font-size": 13, fill: C.dim }));
      for (i = 0; i < 3; i++) {
        els.push(S("rect", { x: 24, y: 130 + i * 46, width: 220, height: 38, rx: 6, fill: "#141b23", stroke: C.line }, g));
        els.push(TX(g, 34, 154 + i * 46, sents[i], { "font-size": 12.5, fill: C.sub }));
        els.push(TX(g, 254, 154 + i * 46, "Ax -> m" + (i + 1), { "font-size": 12.5, fill: C.dim }));
      }
      els.push(S("rect", { x: 24, y: 280, width: 220, height: 40, rx: 6, fill: "#141b23", stroke: C.blue }, g));
      els.push(TX(g, 34, 305, "Q: Where is the milk?", { "font-size": 13, "font-weight": 700, fill: C.blue }));
      els.push(TX(g, 254, 305, "Bu -> u", { "font-size": 12.5, fill: C.dim }));
      for (i = 0; i < 3; i++) els = els.concat(ARW(g, 288, 149 + i * 46, 352, 240, C.dim));
      els = els.concat(ARW(g, 250, 300, 352, 260, C.blue));
      els.push(S("rect", { x: 356, y: 216, width: 232, height: 60, rx: 8, fill: "#141b23", stroke: C.teal }, g));
      els.push(TX(g, 472, 240, "Eq 1", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 472, 262, "p_i = Softmax(u^T m_i)", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
      els = els.concat(ARW(g, 592, 246, 624, 246, C.teal));
      els.push(S("rect", { x: 628, y: 216, width: 170, height: 60, rx: 8, fill: "#141b23", stroke: C.teal }, g));
      els.push(TX(g, 713, 240, "Eq 2", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 713, 262, "o = sum p_i c_i", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
            els.push(S("rect", { x: 600, y: 330, width: 220, height: 56, rx: 8, fill: "#141b23", stroke: C.orange }, g));
      els.push(TX(g, 710, 352, "Eq 3", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, 710, 374, "a_hat = Softmax(W(o + u))", { "font-size": 13.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle" }));
      els = els.concat(ARW(g, 700, 280, 706, 326, C.dim));
      els = els.concat(ARW(g, 300, 322, 640, 360, C.dim, true));
      els.push(TX(g, 24, 366, "weights: p = [0.08, 0.05, 0.87]", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 24, 390, "the milk sentence dominates the read", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 24, 424, "loss: cross-entropy on the answer word", { "font-size": 13, fill: C.sub }));
      return { update: function (t) { stagger(els, t); } };
    });
  /* ============ scene 3 - stacking hops + weight tying ============ */
  step("One hop reads the memory once; stacking hops lets the model re-attend after each read: u(k+1) = u(k) + o(k). Layers share weights - the next layer's input embedding is the previous layer's output embedding, A(k+1) = C(k) - so the whole stack stays small. Three hops is the paper's default; more hops keep helping.",
    "Sec 2.1-2.2: Eq 4 + weight tying - hops are reads, not layers of features",
    function (g) {
      var els = [];
      var k, xs = [190, 400, 610];
      els.push(S("rect", { x: 24, y: 150, width: 130, height: 60, rx: 8, fill: "#141b23", stroke: C.blue }, g));
      els.push(TX(g, 89, 174, "u(1)", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" }));
      els.push(TX(g, 89, 196, "question", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      for (k = 0; k < 3; k++) {
        els.push(S("rect", { x: xs[k], y: 130, width: 170, height: 100, rx: 10, fill: "#141b23", stroke: k === 2 ? C.teal : C.line }, g));
        els.push(TX(g, xs[k] + 85, 158, "layer " + (k + 1), { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
        els.push(TX(g, xs[k] + 85, 184, "p, o = Softmax, sum", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" }));
        els.push(TX(g, xs[k] + 85, 210, "A(k+1) = C(k)", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" }));
        if (k < 2) {
          els = els.concat(ARW(g, xs[k] + 174, 180, xs[k + 1] - 6, 180, C.teal));
        }
      }
      els = els.concat(ARW(g, 158, 180, xs[0] - 6, 180, C.blue));
      els.push(S("rect", { x: 820, y: 150, width: 116, height: 60, rx: 8, fill: "#141b23", stroke: C.orange }, g));
      els.push(TX(g, 878, 174, "answer", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle" }));
      els.push(TX(g, 878, 196, "Softmax(W(o+u))", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" }));
      els = els.concat(ARW(g, 784, 180, 816, 180, C.orange));
      els.push(TX(g, 366, 168, "o(1)", { "font-size": 12.5, fill: C.teal }));
      els.push(TX(g, 576, 168, "o(2)", { "font-size": 12.5, fill: C.teal }));
      els.push(TX(g, 24, 268, "Eq 4:  u(k+1) = u(k) + o(k)   -   each hop's read updates the query for the next hop", { "font-size": 14.5, fill: C.ink }));
      els.push(TX(g, 24, 300, "tying: A(k+1) = C(k),  W^T = C(K),  B = A(1)   -   one set of embeddings for the whole stack", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 24, 330, "for LM: all layers tied,  u(k+1) = H u(k) + o(k)   -   the hops become RNN-style time steps", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 24, 372, "3 hops default; on bAbI, 1 hop fails on many tasks, 3 hops fixes most", { "font-size": 13.5, fill: C.teal }));
      return { update: function (t) { stagger(els, t); } };
    });

  /* ============ scene 4 - bAbI bars ============ */
  step("On bAbI's 20 QA tasks with 1k examples each, end-to-end MemN2N (PE + linear start + random noise) averages 13.9% error on 11 failed tasks - close to the strongly supervised MemNN at 6.7%, and far ahead of LSTM (51.3%) and the weakly supervised WSH MemNN (40.2%). At 10k examples the gap narrows to 6.6% vs 3.2%.",
    "Tables 1 & 3: mean test error over 20 tasks, 1k examples per task",
    function (g) {
      var rows = [
        { lab: "MemNN (sup.)", v: 6.7, lc: C.dim },
        { lab: "LSTM", v: 51.3, lc: C.red },
        { lab: "MemNN-WSH", v: 40.2, lc: C.red },
        { lab: "BoW", v: 25.1 },
        { lab: "PE", v: 20.3 },
        { lab: "PE + LS", v: 16.3 },
        { lab: "PE + LS + RN", v: 13.9, lc: C.teal }
      ];
      var i, bars = [];
      for (i = 0; i < rows.length; i++) {
        bars.push(barRow(g, 150, 128 + i * 38, rows[i], 5.4, i === rows.length - 1 ? C.teal : C.blue));
      }
      var note1 = TX(g, 520, 140, "lower is better", { "font-size": 13, fill: C.dim });
      var note2 = TX(g, 520, 170, "failed tasks (>5% err):", { "font-size": 14, fill: C.sub });
      var note3 = TX(g, 520, 194, "LSTM 20  ->  MemN2N 11", { "font-size": 14, fill: C.teal });
      var note4 = TX(g, 520, 234, "10k examples: 6.6% vs 3.2%", { "font-size": 14, fill: C.sub });
      var note5 = TX(g, 520, 258, "(supervised MemNN)", { "font-size": 12.5, fill: C.dim });
      var note6 = TX(g, 520, 300, "PE: position encoding > BoW", { "font-size": 13.5, fill: C.sub });
      var note7 = TX(g, 520, 324, "LS: linear start rescues tasks", { "font-size": 13.5, fill: C.sub });
      var note8 = TX(g, 520, 348, "task 16: 53.6% -> 1.6% error", { "font-size": 13.5, fill: C.teal });
      var note9 = TX(g, 520, 372, "RN: 10% empty memories", { "font-size": 13.5, fill: C.sub });
      var els = [note1, note2, note3, note4, note5, note6, note7, note8, note9];
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) bars[i].set(clamp(t * 1.6 - i * 0.08, 0, 1));
          stagger(els, t);
        }
      };
    });

  /* ============ scene 5 - headline: language modeling ============ */
  step("Same model, no question-answering machinery: predict the next word from the previous words. With 7 hops and 200 memory slots it beats tuned RNN/LSTM/SCRN baselines - 111 vs 115 perplexity on Penn Treebank, 147 vs 154 on Text8 - with ~1.5x the parameters of an RNN. More hops keep helping: Text8 falls from 187 to 147 going from 2 to 7 hops.",
    "Table 2 + Sec 5: test perplexity - MemN2N (teal) vs best baseline (blue)",
    function (g) {
      var els = [];
      els.push(TX(g, 24, 118, "Penn Treebank (test)", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      var ptb = [
        { lab: "RNN", v: 129 }, { lab: "LSTM", v: 115 }, { lab: "SCRN", v: 115 },
        { lab: "MemN2N 7h", v: 111, lc: C.teal }
      ];
      var tx8 = [
        { lab: "RNN", v: 184 }, { lab: "LSTM", v: 154 }, { lab: "SCRN", v: 161 },
        { lab: "MemN2N 7h", v: 147, lc: C.teal }
      ];
      var i, bars = [];
      for (i = 0; i < 4; i++) {
        bars.push(barRow(g, 150, 148 + i * 34, ptb[i], 1.7, i === 3 ? C.teal : C.blue));
      }
      els.push(TX(g, 460, 118, "Text8 (test)", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      for (i = 0; i < 4; i++) {
        bars.push(barRow(g, 600, 148 + i * 34, tx8[i], 1.7, i === 3 ? C.teal : C.blue));
      }
      els.push(TX(g, 24, 316, "hop sweep, Text8:  2h 187  ->  3h 178  ->  4h 162  ->  5h 154  ->  7h 147", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 24, 344, "attention is not a decay: some hops re-read recent words (cache),", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 24, 364, "others scan broadly like a smoothed n-gram (Figure 3)", { "font-size": 13.5, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "PTB best test perp." },
        { x: 480, c: C.teal, label: "Text8 best test perp." },
        { x: 760, c: C.orange, label: "hops used" }
      ]);
      ctr.set([111, 147, 7]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) bars[i].set(clamp(t * 1.5 - i * 0.06, 0, 1));
          stagger(els, t);
          ctr.hide(ease(clamp(t * 2 - 1, 0, 1)));
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "12px";
    root.style.padding = "10px 10px 8px";
    root.style.boxShadow = "0 2px 18px rgba(0,0,0,0.45)";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 24, 54, "End-To-End Memory Networks", {
      "font-size": 28, "font-weight": 800, fill: C.ink
    });
    TX(svg, 24, 84, "Sukhbaatar, Szlam, Weston (NIPS 2015) - softmax attention over memory: trainable retrieval, no supporting-fact labels", {
      "font-size": 15, fill: C.sub
    });
    S("line", { x1: 24, y1: 496, x2: 936, y2: 496, stroke: C.line }, svg);
    var capTx = null, indTx = null, btnPrev, btnPause, btnNext;
    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      var ft = TX(g, 24, 522, st.footer, { "font-size": 14.5, fill: C.dim });
      var scene = st.build(g);
      return { g: g, scene: scene, st: st, ft: ft };
    });
    var DUR = 2600, HOLD = 500;
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:8px;";
    function mkBtn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      return b;
    }
    btnPrev = mkBtn("Prev"); btnPause = mkBtn("Pause"); btnNext = mkBtn("Next");
    capTx = document.createElement("span");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:13.5px;line-height:1.4;";
    indTx = document.createElement("span");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    bar.appendChild(btnPrev); bar.appendChild(btnPause); bar.appendChild(btnNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);
    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = {
      idx: isFinite(qStep) ? clamp(qStep - 1, 0, scenes.length - 1) : 0,
      t: 1,
      playing: false,
      last: 0,
      raf: 0
    };
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq && mq.matches && !isFinite(qStep)) { state.t = 1; state.playing = false; }
    else if (!isFinite(qStep)) state.playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.style.display = (i === state.idx) ? "" : "none";
      scenes[state.idx].scene.update(clamp(state.t, 0, 1));
      scenes[state.idx].ft.setAttribute("opacity", 1);
      capTx.textContent = scenes[state.idx].st.caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      btnPause.textContent = state.playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last;
      state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }
    btnPrev.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnNext.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnPause.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };
    state.raf = requestAnimationFrame(tick);
    render();
    el._pwaDestroy = function () {
      if (state.raf) cancelAnimationFrame(state.raf);
      el.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();
