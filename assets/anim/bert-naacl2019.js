/* bert-naacl2019 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/OUTbert-naacl2019.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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

    /* ============ scene 1 — masking ============ */
  step("15% of WordPiece tokens are hidden: 80% [MASK], 10% random, 10% untouched.",
    "the 80/10/10 rule stops the model from ever seeing the answer it must predict",
    function (g) {
      var toks = ["The", "capital", "of", "France", "is", "the", "capital", "of", "France", "."];
      var kinds = ["keep", "keep", "keep", "mask", "keep", "rand", "keep", "keep", "keep", "keep"];
      var els = [], i;
      for (i = 0; i < toks.length; i++) {
        var x = 60 + i * 88;
        var col = kinds[i] === "mask" ? C.orange : kinds[i] === "rand" ? C.red : "#1a222c";
        els.push(S("rect", { x: x, y: 170, width: 76, height: 40, rx: 8, fill: kinds[i] === "keep" ? "#1a222c" : col, opacity: 0, stroke: kinds[i] === "keep" ? C.line : col }, g));
        els.push(TX(g, x + 38, 196, kinds[i] === "mask" ? "[MASK]" : kinds[i] === "rand" ? "burger" : toks[i], { "font-size": 15, "text-anchor": "middle", fill: kinds[i] === "keep" ? C.sub : "#0e1217", "font-weight": 700, opacity: 0 }));
      }
      var legend = [["keep", C.line], ["[MASK] 80%", C.orange], ["random 10%", C.red]];
      for (i = 0; i < 3; i++) {
        S("rect", { x: 60 + i * 220, y: 260, width: 18, height: 18, rx: 4, fill: legend[i][1] }, g);
        TX(g, 88 + i * 220, 275, legend[i][0], { "font-size": 15, fill: C.sub });
      }
      TX(g, 60, 330, "chosen tokens: 15% of the sequence · toy sentence", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "tokens masked" },
        { x: 480, c: C.teal, label: "WordPiece vocab" },
        { x: 780, c: C.blue, label: "corpus words" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < els.length; i++) els[i].setAttribute("opacity", clamp(e * 22 - i, 0, 1));
          ctr.set(["15%", fmt(30000), "3.3B"]);
        }
      };
    });

  /* ============ scene 2 — bidirectional read ============ */
  step("A 12-layer encoder lets every position see left and right context at once.",
    "L+R attention vs one-directional readers: 12 layers · 768 dims · 12 heads",
    function (g) {
      var toks = ["The", "capital", "of", "France", "is", "[MASK]"], i, j;
      TX(g, 60, 150, "BERT: both directions", { "font-size": 16, "font-weight": 700, fill: C.teal });
      for (i = 0; i < 6; i++) {
        S("rect", { x: 60 + i * 145, y: 165, width: 120, height: 36, rx: 8, fill: i === 5 ? C.orange : "#1a222c", stroke: C.line }, g);
        TX(g, 120 + i * 145, 188, toks[i], { "font-size": 15, "text-anchor": "middle", fill: i === 5 ? "#0e1217" : C.sub, "font-weight": 700 });
      }
      var arcs = [];
      for (i = 0; i < 6; i++)
        for (j = i + 1; j < 6; j++) {
          if ((i + j) % 2) continue;
          arcs.push(S("path", {
            d: "M" + (120 + i * 145) + " 163 Q" + (120 + (i + j) / 2 * 145) + " " + (163 - 26 - (j - i) * 10) + " " + (120 + j * 145) + " 163",
            stroke: C.teal, "stroke-width": 1.4, fill: "none", opacity: 0
          }, g));
          arcs.push(S("path", {
            d: "M" + (120 + j * 145) + " 203 Q" + (120 + (i + j) / 2 * 145) + " " + (203 + 26 + (j - i) * 8) + " " + (120 + i * 145) + " 203",
            stroke: C.blue, "stroke-width": 1.4, fill: "none", opacity: 0
          }, g));
        }
      TX(g, 60, 300, "teal = left→right context · blue = right→left context", { "font-size": 15, fill: C.dim });
      TX(g, 60, 340, "one-directional readers can only use the teal half", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "layers" },
        { x: 480, c: C.blue, label: "dims" },
        { x: 780, c: C.orange, label: "heads" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < arcs.length; i++) arcs[i].setAttribute("opacity", clamp(e * 40 - i, 0, 1) * 0.8);
          ctr.set([fmt(12), fmt(768), fmt(12)]);
        }
      };
    });

  /* ============ scene 3 — guessing ============ */
  step("The masked position ranks 30,000 words; toy logits make 'Paris' almost certain.",
    "toy logits Paris 5.0, London 2.0, burger −1.0 → softmax P(Paris) ≈ 0.95; loss −log 0.95 ≈ 0.05",
    function (g) {
      S("rect", { x: 60, y: 130, width: 330, height: 44, rx: 8, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 76, 157, "\"The capital of France is [MASK].\"", { "font-size": 15, fill: C.sub });
      var rows = [["Paris", 5.0, C.teal], ["London", 2.0, C.orange], ["burger", -1.0, C.red]];
      var bars = [], labs = [], i;
      for (i = 0; i < 3; i++) {
        TX(g, 60, 220 + i * 56, rows[i][0], { "font-size": 16, fill: C.sub });
        TX(g, 150, 220 + i * 56, "logit " + rows[i][1].toFixed(1), { "font-size": 14, fill: C.dim });
        bars.push(S("rect", { x: 260, y: 204 + i * 56, width: 0, height: 22, rx: 5, fill: rows[i][2] }, g));
        labs.push(TX(g, 266, 221 + i * 56, "", { "font-size": 16, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      TX(g, 620, 205, "e^5 ≈ 148 · e^2 ≈ 7.4 · e^−1 ≈ 0.37", { "font-size": 15, fill: C.dim });
      TX(g, 620, 233, "P(Paris) = 148 / 156 ≈ 0.95", { "font-size": 16, fill: C.teal });
      TX(g, 620, 261, "loss = −log 0.95 ≈ 0.05", { "font-size": 16, fill: C.ink });
      TX(g, 620, 300, "(logits are toy; softmax is real)", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "P(Paris), toy" },
        { x: 480, c: C.orange, label: "loss, toy" },
        { x: 780, c: C.blue, label: "vocab ranked" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var p = [0.95, 0.047, 0.0024];
          for (i = 0; i < 3; i++) {
            var w = p[i] * 270 * clamp(e * 4 - i, 0, 1);
            bars[i].setAttribute("width", Math.max(w, 0));
            labs[i].textContent = "P = " + (p[i] * clamp(e * 4 - i, 0, 1)).toFixed(2);
            labs[i].setAttribute("x", 268 + w);
            labs[i].setAttribute("opacity", clamp(e * 4 - i - 0.4, 0, 1));
          }
          ctr.set(["0.95", "0.05", fmt(30000)]);
        }
      };
    });

  /* ============ scene 4 — two objectives ============ */
  step("Two losses train it: masked language modeling plus next-sentence prediction.",
    "MLM scores masked tokens; NSP asks whether sentence B truly follows A on 50/50 pairs",
    function (g) {
      S("rect", { x: 60, y: 140, width: 400, height: 150, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 80, 172, "1 · masked LM", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(g, 80, 202, "guess the hidden token", { "font-size": 15, fill: C.sub });
      TX(g, 80, 228, "cross-entropy over 30k words,", { "font-size": 15, fill: C.dim });
      TX(g, 80, 252, "loss only on the masked 15%", { "font-size": 15, fill: C.dim });
      S("rect", { x: 500, y: 140, width: 400, height: 150, rx: 10, fill: "#1a222c", stroke: C.blue }, g);
      TX(g, 520, 172, "2 · next-sentence", { "font-size": 17, "font-weight": 700, fill: C.blue });
      S("rect", { x: 520, y: 190, width: 160, height: 34, rx: 6, fill: "#0e1217", stroke: C.line }, g);
      TX(g, 600, 212, "sentence A", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      S("rect", { x: 700, y: 190, width: 160, height: 34, rx: 6, fill: "#0e1217", stroke: C.line }, g);
      TX(g, 780, 212, "sentence B", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(g, 520, 252, "IsNext? pairs balanced 50/50", { "font-size": 15, fill: C.dim });
      S("rect", { x: 280, y: 320, width: 400, height: 44, rx: 8, fill: "#1a222c", stroke: C.orange }, g);
      TX(g, 480, 347, "loss = loss_MLM + loss_NSP", { "font-size": 16, "text-anchor": "middle", fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "pre-training losses" },
        { x: 480, c: C.blue, label: "IsNext balance" },
        { x: 780, c: C.orange, label: "Adam lr · steps" }
      ]);
      return {
        update: function (t) { ctr.set([fmt(2), "50 / 50", "1e-4 · 1M"]); }
      };
    });

  /* ============ scene 5 — results ============ */
  step("Fine-tuning the same weights sets GLUE and SQuAD records.",
    "GLUE test average: pre-OpenAI SOTA 74.0 → OpenAI GPT 75.1 → BERT-BASE 79.6 → BERT-LARGE 82.1 (Table 1); SQuAD 1.1 test F1 93.2",
    function (g) {
      var rows = [
        ["Pre-OpenAI SOTA", 74.0, C.grey], ["OpenAI GPT", 75.1, C.grey],
        ["BERT_BASE", 79.6, C.blue], ["BERT_LARGE", 82.1, C.teal]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < 4; i++) {
        TX(g, 40, 166 + i * 48, rows[i][0], { "font-size": 16, fill: C.sub });
        bars.push(S("rect", { x: 260, y: 150 + i * 48, width: 0, height: 20, rx: 4, fill: rows[i][2] }, g));
        labs.push(TX(g, 266, 165 + i * 48, rows[i][1].toFixed(1), { "font-size": 16, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      TX(g, 260, 356, "GLUE test average", { "font-size": 15, fill: C.dim });
      S("rect", { x: 640, y: 150, width: 260, height: 120, rx: 10, fill: "#1a222c", stroke: C.orange }, g);
      TX(g, 770, 190, "93.2", { "font-size": 34, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      TX(g, 770, 220, "SQuAD 1.1 test F1", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(g, 770, 246, "BERT_LARGE + TriviaQA", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "BERT_LARGE GLUE" },
        { x: 480, c: C.orange, label: "SQuAD 1.1 F1" },
        { x: 780, c: C.blue, label: "SQuAD 2.0 F1 (single)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 4; i++) {
            var w = (rows[i][1] - 60) * 8 * clamp(e * 5 - i, 0, 1);
            bars[i].setAttribute("width", w);
            labs[i].setAttribute("x", 266 + w);
            labs[i].setAttribute("opacity", clamp(e * 5 - i - 0.4, 0, 1));
          }
          ctr.set(["82.1", "93.2", "83.1"]);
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
    TX(svg, 40, 54, "How BERT pre-training works", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hide 15% of the words, guess them from both directions \u2014 one cheap trick records on many tasks.", { "font-size": 17, fill: C.sub });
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