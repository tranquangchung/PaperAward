/* DCGAN (arXiv 1511.06434, ICLR 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dcgan-iclr2016.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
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
  /* ===== scene 1: trained RALM vs In-Context RALM ===== */
  step("Two ways to ground a language model",
    "Trained RALMs rebuild the architecture; In-Context RALM only edits the prompt.", function (g) {
      box(g, 40, 120, 400, 300, C.red, "", 0);
      TX(g, 240, 152, "trained RALMs (RETRO, COGM...)", { fill: C.red, "font-size": 16, "text-anchor": "middle", "font-weight": 800 });
      var a1 = TX(g, 62, 190, "special cross-attention blocks over chunks", { fill: C.dim, "font-size": 13 });
      var a2 = TX(g, 62, 216, "retrieval-aware pretraining objectives", { fill: C.dim, "font-size": 13 });
      var a3 = TX(g, 62, 242, "new weights, new training run", { fill: C.dim, "font-size": 13 });
      var a4 = TX(g, 62, 278, "=> closed / API-only models excluded", { fill: C.red, "font-size": 14, "font-weight": 700 });
      box(g, 520, 120, 400, 300, C.teal, "", 0);
      TX(g, 720, 152, "In-Context RALM", { fill: C.teal, "font-size": 16, "text-anchor": "middle", "font-weight": 800 });
      var b1 = TX(g, 542, 190, "retrieve documents, prepend them to input", { fill: C.dim, "font-size": 13 });
      var b2 = TX(g, 542, 216, "LM weights frozen, zero new parameters", { fill: C.dim, "font-size": 13 });
      var b3 = TX(g, 542, 242, "any frozen checkpoint or API endpoint", { fill: C.dim, "font-size": 13 });
      var b4 = TX(g, 542, 278, "=> grounding as a prompt trick", { fill: C.teal, "font-size": 14, "font-weight": 700 });
      var st = TX(g, 40, 452, "p(x1..xn) = prod p_theta(x_i | [R_C(x<i); x<i]) - the retrieved doc just joins the context", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      st.setAttribute("opacity", 0);
      return { update: function (t) {
        st.setAttribute("opacity", ease(clamp(t * 3.2 - 2.2, 0, 1)));
      } };
    });

  /* ===== scene 2: one retrieval cycle ===== */
  step("One retrieval cycle, stride 4",
    "Query, retrieve, rerank, prepend, generate four tokens - then repeat.", function (g) {
      var steps = [
        ["prefix x", "last l = 32 tokens\nare the query", C.blue],
        ["BM25 top-16", "Pyserini over corpus C;\npassages 100 words", C.violet],
        ["reranker", "zero-shot LM likelihood\nor trained softmax f", C.orange],
        ["frozen LM", "input = [d; x];\ntruncate front if long", C.teal]
      ];
      var bw = 200, gap = 27, x0 = 32, y = 150;
      for (var i = 0; i < 4; i++) {
        var grp = S("g", { opacity: 0 }, g);
        box(grp, x0 + i * (bw + gap), y, bw, 110, steps[i][2], "", 0);
        TX(grp, x0 + i * (bw + gap) + bw / 2, y + 34, steps[i][0], { fill: steps[i][2], "font-size": 16, "text-anchor": "middle", "font-weight": 800 });
        var lines = steps[i][1].split("\n");
        TX(grp, x0 + i * (bw + gap) + bw / 2, y + 62, lines[0], { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
        TX(grp, x0 + i * (bw + gap) + bw / 2, y + 82, lines[1], { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
        if (i > 0) arrow(grp, x0 + i * (bw + gap) - gap + 4, y + 55, x0 + i * (bw + gap) - 4, y + 55, C.dim);
        grp.__t = i;
      }
      var loop = S("g", { opacity: 0 }, g);
      arrow(loop, 832, 264, 832, 320, C.dim);
      arrow(loop, 832, 320, 132, 320, C.dim);
      arrow(loop, 132, 320, 132, 264, C.dim);
      TX(loop, 480, 345, "stride s = 4: after 4 new tokens, query again with the extended prefix", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
      var st2 = TX(g, 32, 395, "query length: l = 32 optimal for BM25, l = 64 for dense retrievers (dev-set search)", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      var st3 = TX(g, 32, 425, "passages truncated at 256 tokens; context overflow drops prefix tokens from the front", { fill: C.dim, "font-size": 13 });
      st2.setAttribute("opacity", 0); st3.setAttribute("opacity", 0);
      return { update: function (t) {
        var kids = g.childNodes;
        for (var i = 0; i < kids.length; i++) {
          var k = kids[i];
          if (k.__t !== undefined) k.setAttribute("opacity", ease(clamp(t * 3 - k.__t * 0.45, 0, 1)));
        }
        loop.setAttribute("opacity", ease(clamp(t * 3 - 1.6, 0, 1)));
        st2.setAttribute("opacity", ease(clamp(t * 3.2 - 1.9, 0, 1)));
        st3.setAttribute("opacity", ease(clamp(t * 3.2 - 2.3, 0, 1)));
      } };
    });

  /* ===== scene 3: two rerankers ===== */
  step("Reranking: the one free design knob",
    "Only one document is fed, so which document wins decides the gain.", function (g) {
      box(g, 40, 120, 420, 250, C.blue, "", 0);
      TX(g, 250, 152, "zero-shot reranking", { fill: C.blue, "font-size": 16, "text-anchor": "middle", "font-weight": 800 });
      var z1 = TX(g, 62, 186, "score d_i by LM likelihood of next text:", { fill: C.sub, "font-size": 13 });
      var z2 = TX(g, 62, 210, "i* = argmax_i p(y | [d_i; x])", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      var z3 = TX(g, 62, 240, "y unknown at test time -> proxy = last", { fill: C.dim, "font-size": 13 });
      var z4 = TX(g, 62, 262, "s' = 16 prefix tokens", { fill: C.dim, "font-size": 13 });
      var z5 = TX(g, 62, 292, "reranker LM may differ from generator,", { fill: C.dim, "font-size": 13 });
      var z6 = TX(g, 62, 314, "even smaller: GPT-2 110M reranks for all", { fill: C.dim, "font-size": 13 });
      box(g, 500, 120, 420, 250, C.orange, "", 0);
      TX(g, 710, 152, "predictive reranking", { fill: C.orange, "font-size": 16, "text-anchor": "middle", "font-weight": 800 });
      var p1 = TX(g, 522, 186, "trained bidirectional classifier f(x, d_i)", { fill: C.sub, "font-size": 13 });
      var p2 = TX(g, 522, 210, "p_rank = softmax(f) over top-16", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      var p3 = TX(g, 522, 240, "self-supervision from the LM signal;", { fill: C.dim, "font-size": 13 });
      var p4 = TX(g, 522, 262, "training data from GPT-2 110M on WikiText", { fill: C.dim, "font-size": 13 });
      var p5 = TX(g, 522, 292, "transfers to every GPT-2 size; needs", { fill: C.dim, "font-size": 13 });
      var p6 = TX(g, 522, 314, "corpus data, unlike zero-shot", { fill: C.dim, "font-size": 13 });
      var st = TX(g, 40, 420, "GPT-2 S: BM25 top-1 = 29.6 word ppl -> zero-shot 28.6 -> predictive 26.8 (WikiText-103)", { fill: C.teal, "font-size": 14, "font-weight": 700 });
      st.setAttribute("opacity", 0);
      return { update: function (t) {
        st.setAttribute("opacity", ease(clamp(t * 3.2 - 2.0, 0, 1)));
      } };
    });

  /* ===== scene 4: results bars ===== */
  step("Perplexity falls like a size doubling",
    "WikiText-103 word ppl: no retrieval vs BM25 vs predictive reranking.", function (g) {
      var groups = [
        ["GPT-2 S 117M", [37.5, 29.6, 28.6]],
        ["GPT-2 M 345M", [26.3, 21.5, 19.7]],
        ["GPT-2 XL 1.5B", [20.0, 16.6, 15.4]]
      ];
      var cols = [C.dim, C.red, C.orange];
      var labs = ["none", "BM25", "+rerank"];
      var gx = [90, 390, 690];
      var bars = [];
      for (var i = 0; i < 3; i++) {
        for (var j = 0; j < 3; j++) {
          var v = groups[i][1][j];
          var h = v / 40 * 210;
          var bx = gx[i] + j * 62;
          var grp = S("g", { opacity: 0 }, g);
          S("rect", { x: bx, y: 380 - h, width: 48, height: h, fill: cols[j], opacity: 0.85, rx: 4 }, grp);
          TX(grp, bx + 24, 372 - h, v.toFixed(1), { fill: cols[j], "font-size": 14, "font-weight": 800, "text-anchor": "middle" });
          grp.__t = i * 3 + j;
          bars.push(grp);
        }
        TX(g, gx[i] + 86, 408, groups[i][0], { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
      }
      var lg = S("g", { opacity: 0 }, g);
      for (var k = 0; k < 3; k++) {
        S("rect", { x: 620 + k * 100, y: 122, width: 14, height: 14, fill: cols[k], rx: 3 }, lg);
        TX(lg, 640 + k * 100, 134, labs[k], { fill: C.sub, "font-size": 13 });
      }
      var st = TX(g, 40, 452, "M + BM25 (21.5) beats L without retrieval (22.0); M + rerank (19.7) beats XL (20.0)", { fill: C.teal, "font-size": 14, "font-weight": 700 });
      st.setAttribute("opacity", 0);
      return { update: function (t) {
        for (var b = 0; b < 9; b++) {
          bars[b].setAttribute("opacity", ease(clamp(t * 3 - 0.2 - b * 0.22, 0, 1)));
        }
        lg.setAttribute("opacity", ease(clamp(t * 3 - 0.6, 0, 1)));
        st.setAttribute("opacity", ease(clamp(t * 3.2 - 2.4, 0, 1)));
      } };
    });

  /* ===== scene 5: scale + ODQA ===== */
  step("It scales, and it answers questions",
    "Gains hold to 66B parameters; frozen LLMs also do zero-shot ODQA.", function (g) {
      box(g, 40, 120, 420, 230, C.blue, "", 0);
      TX(g, 250, 150, "scale across families", { fill: C.blue, "font-size": 16, "text-anchor": "middle", "font-weight": 800 });
      var s1 = TX(g, 62, 184, "GPT-2, GPT-Neo/J, OPT, LLaMA:", { fill: C.sub, "font-size": 13 });
      var s2 = TX(g, 62, 212, "OPT 6.7B + BM25 matches OPT 66B", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      var s3 = TX(g, 62, 240, "LLaMA-33B: 6.3 -> 6.1 word ppl (WikiText)", { fill: C.dim, "font-size": 13 });
      var s4 = TX(g, 62, 266, "trend holds on RealNews, ArXiv,", { fill: C.dim, "font-size": 13 });
      var s5 = TX(g, 62, 288, "Stack Exchange, FreeLaw too", { fill: C.dim, "font-size": 13 });
      var s6 = TX(g, 62, 316, "BM25 > Contriever, Spider, BERT-avg", { fill: C.teal, "font-size": 13, "font-weight": 700 });
      box(g, 500, 120, 420, 230, C.teal, "", 0);
      TX(g, 710, 150, "zero-shot ODQA (exact match)", { fill: C.teal, "font-size": 16, "text-anchor": "middle", "font-weight": 800 });
      var o1 = TX(g, 522, 184, "NQ / TriviaQA, DPR top-2 docs prepended:", { fill: C.sub, "font-size": 13 });
      var o2 = TX(g, 522, 212, "LLaMA-7B:  10.3 -> 28.0  NQ", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      var o3 = TX(g, 522, 238, "LLaMA-7B:  47.5 -> 56.0  TriviaQA", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      var o4 = TX(g, 522, 268, "no task training, no examples,", { fill: C.dim, "font-size": 13 });
      var o5 = TX(g, 522, 290, "no weights changed - retrieval as prompt", { fill: C.dim, "font-size": 13 });
      var st = TX(g, 40, 400, "the whole recipe fits in one sentence: retrieve, rerank, prepend, repeat every 4 tokens", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      st.setAttribute("opacity", 0);
      return { update: function (t) {
        st.setAttribute("opacity", ease(clamp(t * 3.2 - 2.0, 0, 1)));
      } };
    });

  /* ===== scene 6: headline counters ===== */
  step("In-Context RALM in three numbers",
    "Grounding without architecture change, from 110M to 66B parameters.", function (g) {
      var cnt = makeCounters(g, [
        { x: 180, c: C.teal, label: "x larger models matched" },
        { x: 480, c: C.blue, label: "OPT matched by 6.7B + retrieval" },
        { x: 780, c: C.orange, label: "tokens between retrievals" }
      ]);
      cnt.hide(0);
      var st = TX(g, 480, 330, "345M + reranker beats 1.5B; NQ exact match 10.3 to 28.0 zero-shot", { fill: C.ink, "font-size": 16, "text-anchor": "middle", "font-weight": 700 });
      var st2 = TX(g, 480, 362, "frozen weights - retrieval as a prompt trick - works through any API", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      st.setAttribute("opacity", 0); st2.setAttribute("opacity", 0);
      return { update: function (t) {
        var f = ease(clamp(t * 1.8 - 0.3, 0, 1));
        cnt.hide(f);
        cnt.set(["2-3", "66B", "4"]);
        st.setAttribute("opacity", ease(clamp(t * 3.2 - 1.2, 0, 1)));
        st2.setAttribute("opacity", ease(clamp(t * 3.2 - 1.6, 0, 1)));
      } };
    });  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Retrieval as prompt, not architecture", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Frozen LM + prepended document: BM25 matches 2-3x larger models; rerankers add another 2x.",
      { "font-size": 17, fill: C.sub });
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