/* rag-neurips2020 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/rag-neurips2020.js"></script>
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

    /* ============ scene 1 — frozen facts vs a library ============ */
  step("A 11-billion-parameter model memorizes facts inside its weights — every correction means retraining.",
    "RAG moves knowledge outside: keep the weights, hang a swappable index of Wikipedia beside them",
    function (g) {
      TX(g, 80, 140, "CLOSED-BOOK \u2014 facts in weights", { "font-size": 15, "font-weight": 700, fill: C.grey });
      S("rect", { x: 80, y: 156, width: 360, height: 96, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 104, 188, "\u201cWho won the latest World Cup?\u201d", { "font-size": 15, fill: C.sub });
      TX(g, 104, 216, "T5-11B", { "font-size": 17, "font-weight": 700, fill: C.sub });
      TX(g, 104, 240, "\u201cFrance? \u2026 \u2014 a guess from memory\u201d", { "font-size": 14, fill: C.dim });
      TX(g, 80, 296, "new fact \u2192 full fine-tune", { "font-size": 14, fill: C.dim });
      TX(g, 540, 140, "OPEN-BOOK (RAG) \u2014 facts in an index", { "font-size": 15, "font-weight": 700, fill: C.teal });
      S("rect", { x: 540, y: 156, width: 150, height: 96, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 560, 188, "retriever", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 560, 212, "dense, BERT", { "font-size": 14, fill: C.sub });
      TX(g, 560, 232, "top-k chunks", { "font-size": 14, fill: C.sub });
      S("line", { x1: 694, y1: 204, x2: 736, y2: 204, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      S("rect", { x: 740, y: 156, width: 150, height: 96, rx: 10, fill: "#1a222c", stroke: C.purple }, g);
      TX(g, 760, 188, "BART", { "font-size": 16, "font-weight": 700, fill: C.purple });
      TX(g, 760, 212, "writes the answer", { "font-size": 14, fill: C.sub });
      TX(g, 760, 232, "from q + chunks", { "font-size": 14, fill: C.sub });
      TX(g, 540, 296, "new fact \u2192 rebuild the index", { "font-size": 14, fill: C.dim });
      S("rect", { x: 150, y: 330, width: 660, height: 52, rx: 10, fill: "#1a222c", stroke: C.orange }, g);
      TX(g, 180, 362, "same question, two sources of truth \u2014 only one is cheap to edit", { "font-size": 16, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 180, c: C.grey, label: "generator params" },
        { x: 480, c: C.teal, label: "Wikipedia chunks indexed" },
        { x: 780, c: C.purple, label: "chunks per question" }
      ]);
      return { update: function (t) { ctr.set(["400M\u201311B", "21M", "5\u201310"]); } };
    });

  /* ============ scene 2 — dense retrieval ============ */
  step("Retrieval is one dot product: embed the question, score all 21M chunks, keep the top five.",
    "both encoders are BERT \u00b7 document vectors are precomputed once \u00b7 scores here are toy numbers",
    function (g) {
      S("rect", { x: 80, y: 150, width: 250, height: 64, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 104, 178, "\u201cWho won the latest World Cup?\u201d", { "font-size": 14, fill: C.sub });
      TX(g, 104, 202, "q = BERT_q(x)   (toy)", { "font-size": 15, fill: C.blue });
      S("line", { x1: 334, y1: 182, x2: 376, y2: 182, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      TX(g, 380, 150, "score = q \u00b7 d,  over 21M chunks", { "font-size": 14, fill: C.dim });
      var docs = [["\u201cArgentina beat France in the final\u2026\u201d", 0.91], ["\u201c2022 FIFA World Cup squads\u2026\u201d", 0.87], ["\u201cMessi, Ballon d\u2019Or records\u2026\u201d", 0.83], ["\u201cStadium attendance 2022\u2026\u201d", 0.66], ["\u201cQatar tourism overview\u2026\u201d", 0.41], ["\u201c1998 final recap\u2026\u201d", 0.38]];
      var bars = [], i;
      for (i = 0; i < docs.length; i++) {
        var y = 168 + i * 32;
        bars.push(S("rect", { x: 380, y: y, width: 0, height: 20, rx: 3, fill: i < 5 ? C.teal : C.grey }, g));
        TX(g, 720, y + 15, docs[i][0].slice(0, 30), { "font-size": 13, fill: i < 5 ? C.sub : C.dim });
      }
      var labs = [];
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "chunks scored" },
        { x: 480, c: C.blue, label: "chunks kept, top-k" },
        { x: 780, c: C.orange, label: "BERT encoders" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < docs.length; i++) {
            var w = docs[i][1] * 300 * clamp(e * 7 - i, 0, 1);
            bars[i].setAttribute("width", w);
            if (!labs[i]) labs[i] = TX(g, 388, 183 + i * 32, "", { "font-size": 13, "font-weight": 700, fill: i < 5 ? C.teal : C.dim, opacity: 0 });
            labs[i].setAttribute("x", 388 + w);
            labs[i].textContent = docs[i][1].toFixed(2);
            labs[i].setAttribute("opacity", clamp(e * 7 - i - 0.5, 0, 1));
          }
          ctr.set(["21M", "5", "2"]);
        }
      };
    });

  /* ============ scene 3 — generate, marginalized ============ */
  step("BART writes the answer from the question plus the chunks — and training averages over all five.",
    "RAG-Sequence: p(y|x) = \u03a3\u2096 p(z|x) \u00b7 p(y|x,z) — the same passages the retriever would pick",
    function (g) {
      S("rect", { x: 80, y: 150, width: 300, height: 130, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 104, 180, "question", { "font-size": 15, "font-weight": 700, fill: C.sub });
      TX(g, 104, 204, "\u201cWho won the latest World Cup?\u201d", { "font-size": 14, fill: C.sub });
      TX(g, 104, 236, "+ chunk 1  \u00b7 \u201cArgentina beat\u2026\u201d", { "font-size": 14, fill: C.teal });
      TX(g, 104, 258, "+ chunks 2\u20135", { "font-size": 14, fill: C.dim });
      S("line", { x1: 384, y1: 215, x2: 436, y2: 215, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      S("rect", { x: 440, y: 170, width: 170, height: 90, rx: 10, fill: "#1a222c", stroke: C.purple }, g);
      TX(g, 468, 204, "BART", { "font-size": 17, "font-weight": 700, fill: C.purple });
      TX(g, 468, 230, "seq2seq writer", { "font-size": 14, fill: C.sub });
      S("line", { x1: 614, y1: 215, x2: 666, y2: 215, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      S("rect", { x: 670, y: 170, width: 210, height: 90, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 694, 204, "\u201cArgentina\u201d", { "font-size": 20, "font-weight": 700, fill: C.teal });
      TX(g, 694, 230, "grounded in chunk 1", { "font-size": 14, fill: C.sub });
      S("rect", { x: 130, y: 320, width: 700, height: 62, rx: 10, fill: "#1a222c", stroke: C.blue }, g);
      TX(g, 160, 346, "p(y|x) = \u03a3\u2096 p(z|x) \u00b7 p(y | x, z)      z \u2208 top-5", { "font-size": 17, fill: C.ink });
      TX(g, 160, 372, "toy retrieval probs: 0.55 \u00b7 0.20 \u00b7 0.12 \u00b7 0.08 \u00b7 0.05", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "passages fed in" },
        { x: 480, c: C.blue, label: "trained end-to-end" },
        { x: 780, c: C.purple, label: "answer tokens, argmax" }
      ]);
      return { update: function (t) { ctr.set(["5", "yes", "1"]); } };
    });

  /* ============ scene 4 — swap the index ============ */
  step("The world changes: 2026 has a winner now. Rebuild the index from the new snapshot — the answer follows.",
    "zero retraining: knowledge lives in the chunks, not the weights",
    function (g) {
      S("rect", { x: 80, y: 150, width: 230, height: 100, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 104, 182, "index, snapshot 2022", { "font-size": 15, "font-weight": 700, fill: C.sub });
      TX(g, 104, 208, "21M chunks", { "font-size": 14, fill: C.dim });
      TX(g, 104, 230, "answer: \u201cArgentina\u201d", { "font-size": 14, fill: C.teal });
      S("line", { x1: 314, y1: 200, x2: 366, y2: 200, stroke: C.orange, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      TX(g, 316, 186, "rebuild", { "font-size": 13, fill: C.orange });
      S("rect", { x: 370, y: 150, width: 230, height: 100, rx: 10, fill: "#1a222c", stroke: C.orange }, g);
      TX(g, 394, 182, "index, snapshot 2026", { "font-size": 15, "font-weight": 700, fill: C.orange });
      TX(g, 394, 208, "same model, new chunks", { "font-size": 14, fill: C.dim });
      TX(g, 394, 230, "+ page: 2026 winner", { "font-size": 14, fill: C.dim });
      S("line", { x1: 604, y1: 200, x2: 656, y2: 200, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      S("rect", { x: 660, y: 150, width: 220, height: 100, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 672, 182, "same question", { "font-size": 15, fill: C.sub });
      TX(g, 672, 208, "retriever finds new page", { "font-size": 14, fill: C.sub });
      TX(g, 672, 230, "answer updates instantly", { "font-size": 14, "font-weight": 700, fill: C.teal });
      S("rect", { x: 130, y: 296, width: 700, height: 84, rx: 10, fill: "#1a222c", stroke: C.purple }, g);
      TX(g, 160, 326, "closed-book alternative", { "font-size": 15, "font-weight": 700, fill: C.purple });
      TX(g, 160, 352, "teach 11B weights a new fact \u2192 collect data, fine-tune, re-serve", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "retraining needed" },
        { x: 480, c: C.teal, label: "weight updates" },
        { x: 780, c: C.purple, label: "cost: index rebuild" }
      ]);
      return { update: function (t) { ctr.set(["0", "0", "minutes"]); } };
    });

  /* ============ scene 5 — results ============ */
  step("Natural Questions: RAG-Sequence 44.5 exact match beats closed-book T5-11B\u2019s 34.5 by ten points.",
    "TriviaQA 68.0 vs 50.1 \u00b7 WebQuestions 45.2 \u00b7 CuratedTrec 52.2 \u00b7 exact match, higher is better",
    function (g) {
      var rows = [
        ["T5-11B \u00b7 closed-book", 34.5, C.grey],
        ["T5-11B + SSM", 36.6, C.grey],
        ["DPR", 41.5, C.grey],
        ["RAG-Token", 44.1, C.blue],
        ["RAG-Sequence", 44.5, C.teal]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, 158 + i * 46, rows[i][0], { "font-size": 15, fill: rows[i][2] === C.grey ? C.sub : rows[i][2] });
        bars.push(S("rect", { x: 280, y: 138 + i * 46, width: 0, height: 24, rx: 4, fill: rows[i][2] }, g));
        labs.push(TX(g, 288, 156 + i * 46, "", { "font-size": 15, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "NQ exact match" },
        { x: 480, c: C.blue, label: "TriviaQA (Wiki)" },
        { x: 780, c: C.orange, label: "vs T5-11B closed-book" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < rows.length; i++) {
            var w = rows[i][1] * 11 * clamp(e * 6 - i, 0, 1);
            bars[i].setAttribute("width", w);
            labs[i].setAttribute("x", 288 + w);
            labs[i].textContent = rows[i][1];
            labs[i].setAttribute("opacity", clamp(e * 6 - i - 0.5, 0, 1));
          }
          ctr.set(["44.5", "68.0", "+10"]);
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
    TX(svg, 40, 54, "How RAG looks things up first", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Retrieve top-5 Wikipedia chunks and let BART answer \u2014 swap the index to update knowledge.", { "font-size": 17, fill: C.sub });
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