/* Zou et al. (EMNLP 2013, ACL Anthology D13-1141) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/biling-emb-emnlp2013.js"></script>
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
  step("The problem: count-based MT cannot see semantic equivalence",
    "Phrase tables store co-occurrence counts — rare pairs look unrelated even when meanings match",
    function (g) {
      TX(g, 60, 128, "Two languages, one problem: rare equivalents look unrelated", { fill: C.ink, "font-size": 17, "font-weight": 700 });
      var cards = [];
      function card(x, title, l1, l2, sub) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 150, width: 380, height: 150, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, cg);
        TX(cg, x + 20, 180, title, { fill: C.sub, "font-size": 15, "font-weight": 700 });
        TX(cg, x + 20, 216, l1, { fill: C.ink, "font-size": 16 });
        TX(cg, x + 20, 244, l2, { fill: C.ink, "font-size": 16 });
        TX(cg, x + 20, 280, sub, { fill: C.dim, "font-size": 13 });
        cards.push(cg);
      }
      card(60, "Fr-En phrase pair (from the paper)", "'un cas de force majeure'", "'case of absolute necessity'", "similar semantics, rare co-occurrence in training text");
      card(520, "Zh-En phrase pair (from the paper)", "'yiran guwo' (Chinese idiom)", "'persist in a stubborn manner'", "same story: meaning overlaps, counts do not");
      var warn = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 340, width: 840, height: 64, rx: 8, fill: C.bg, stroke: C.red, "stroke-width": 1.5 }, warn);
      TX(warn, 80, 368, "Classical phrase-based MT estimates phrase pairs by counts only:", { fill: C.red, "font-size": 15, "font-weight": 700 });
      TX(warn, 80, 392, "no evidence that two rare phrase pairs mean the same thing", { fill: C.sub, "font-size": 14 });
      var fix = TX(g, 60, 448, "Fix: put both languages in ONE vector space, learned without labels", { fill: C.teal, "font-size": 15, "font-weight": 700, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          cards.forEach(function (cg, i) { cg.setAttribute("opacity", clamp(e * 4 - i, 0, 1)); });
          warn.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          fix.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
        }
      };
    });

  step("Method: alignments bootstrap, monolingual text refines",
    "Berkeley Aligner counts + Chinese Gigaword, combined by Eqs 1-6, curriculum-trained to 100k words",
    function (g) {
      function box(x, y, w, h, title, sub, color) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.bg, stroke: color || C.line, "stroke-width": 1.5 }, g);
        TX(g, x + 14, y + 26, title, { fill: C.ink, "font-size": 14, "font-weight": 700 });
        if (sub) TX(g, x + 14, y + 48, sub, { fill: C.dim, "font-size": 12 });
      }
      function E(x1, y1, x2, y2) {
        var ag = S("g", { opacity: 0 }, g);
        arrow(ag, x1, y1, x2, y2, C.sub);
        return ag;
      }
      box(60, 130, 250, 62, "Parallel data", "NIST08 + 5 years of GALE");
      box(380, 130, 250, 62, "Berkeley Aligner", "counts C_ts of word pairs");
      box(700, 130, 200, 62, "Eq 2: init", "weighted, Laplace-smoothed");
      box(60, 250, 250, 62, "Chinese Gigaword", "100k vocabulary, unlabeled");
      box(380, 250, 250, 62, "Eq 1: context obj.", "J_CO, Collobert-style");
      var shared = S("g", { opacity: 0 }, g);
      S("rect", { x: 380, y: 370, width: 250, height: 62, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, shared);
      TX(shared, 394, 396, "Shared zh-en space", { fill: C.teal, "font-size": 14, "font-weight": 700 });
      TX(shared, 394, 418, "Eq 5: J_CO + 50 * J_TEO", { fill: C.dim, "font-size": 12 });
      var els = [
        E(310, 161, 380, 161), E(630, 161, 700, 161),
        E(310, 281, 380, 281),
        E(800, 192, 560, 370), E(505, 312, 505, 370)
      ];
      TX(g, 60, 466, "curriculum: frequency bands 5k-50k in parallel, 500k iterations, ~19 days on 8 cores", { fill: C.dim, "font-size": 13 });
      return {
        update: function (t) {
          var e = ease(t);
          els.forEach(function (ag, i) { ag.setAttribute("opacity", clamp(e * 8 - i - 1, 0, 1)); });
          shared.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
        }
      };
    });

  step("The equations: one context loss, one alignment constraint",
    "Eq 1 semantics + Eqs 3-4 equivalence, balanced by lambda = 50 during minibatch L-BFGS",
    function (g) {
      var rows = [
        [140, C.sub, "Eq 1 - context objective (Collobert et al. 2008):"],
        [168, C.ink, "J_CO = SUM over w_r in V_R of  max(0, 1 - f(c_w, d) + f(c_wr, d))"],
        [220, C.sub, "Eqs 3-4 - translation equivalence (A: row-normalized alignment matrices):"],
        [248, C.ink, "J_TEO(zh) = || V_zh - A_en->zh V_en ||^2     J_TEO(en) = || V_en - A_zh->en V_zh ||^2"],
        [300, C.sub, "Eqs 5-6 - combined objective, trained with minibatch L-BFGS:"],
        [328, C.teal, "J = J_CO + lambda * J_TEO,     lambda = 50 (both terms converge)"]
      ];
      var els = rows.map(function (r) {
        return TX(g, 60, r[0], r[2], { fill: r[1], "font-size": r[0] === 168 || r[0] === 248 ? 14 : 15, "font-weight": r[0] === 328 ? 700 : 400, opacity: 0 });
      });
      var notes = [
        TX(g, 60, 388, "W_t-init: Laplace-smoothed weighted average of aligned English vectors (Eq 2)", { fill: C.sub, "font-size": 14, opacity: 0 }),
        TX(g, 60, 414, "Bilingual-trained = Eq 5;  mono-trained = init only, no J_TEO (the ablation)", { fill: C.sub, "font-size": 14, opacity: 0 }),
        TX(g, 60, 452, "lambda chosen on a small human-similarity validation set (SemEval-2012 Task 4)", { fill: C.dim, "font-size": 13, opacity: 0 })
      ];
      return {
        update: function (t) {
          var e = ease(t);
          els.forEach(function (el, i) { el.setAttribute("opacity", clamp(e * 9 - i - 1, 0, 1)); });
          notes.forEach(function (el, i) { el.setAttribute("opacity", clamp(e * 6 - i - 2, 0, 1)); });
        }
      };
    });
  step("Table 1: bilingual-trained wins Chinese semantic similarity",
    "Spearman and Kendall tau (x100) on 297 human-scored Chinese word pairs",
    function (g) {
      TX(g, 60, 124, "Chinese semantic similarity (SemEval-2012 Task 4)", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      var models = ["Prior work (2012)", "Naive tf-idf", "Pruned tf-idf", "Align-Init", "Mono-trained", "Biling-trained"];
      var sp = [5.0, 41.5, 46.7, 52.9, 59.3, 60.8];
      var kt = [null, 28.7, 32.3, 37.6, 42.1, 43.3];
      var rows = [];
      for (var i = 0; i < 6; i++) {
        var y = 148 + i * 52;
        var best = i === 5;
        var lab = TX(g, 250, y + 14, models[i], { fill: best ? C.teal : C.sub, "font-size": 13, "text-anchor": "end", opacity: 0 });
        var b1 = S("rect", { x: 270, y: y, width: 0, height: 18, rx: 3, fill: best ? C.teal : C.blue }, g);
        var b2 = kt[i] === null ? null : S("rect", { x: 270, y: y + 21, width: 0, height: 12, rx: 3, fill: C.violet, opacity: 0.85 }, g);
        var v1 = TX(g, 276, y + 14, "", { fill: C.ink, "font-size": 13, opacity: 0 });
        var v2 = kt[i] === null ? null : TX(g, 276, y + 31, "", { fill: C.dim, "font-size": 12, opacity: 0 });
        rows.push({ lab: lab, b1: b1, b2: b2, v1: v1, v2: v2, sp: sp[i], kt: kt[i] });
      }
      var note = TX(g, 60, 470, "teal = Spearman, violet = Kendall tau (x100); +14.1 Spearman over pruned tf-idf, +7.9 over Align-Init", { fill: C.dim, "font-size": 13, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          rows.forEach(function (r, i) {
            var p = clamp(e * 7 - i, 0, 1);
            r.lab.setAttribute("opacity", p > 0.05 ? 1 : 0);
            var w1 = 460 * (r.sp / 60.8) * p;
            r.b1.setAttribute("width", w1);
            r.v1.setAttribute("x", 276 + w1 + 6);
            r.v1.textContent = r.sp.toFixed(1);
            r.v1.setAttribute("opacity", p > 0.95 ? 1 : 0);
            if (r.b2) {
              var w2 = 460 * (r.kt / 60.8) * p;
              r.b2.setAttribute("width", w2);
              r.v2.setAttribute("x", 276 + w2 + 6);
              r.v2.textContent = r.kt.toFixed(1);
              r.v2.setAttribute("opacity", p > 0.95 ? 0.9 : 0);
            }
          });
          note.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
        }
      };
    });

  step("Tables 2-3: equivalence helps alignment and NER too",
    "AER drops 0.71 to 0.59 with bilingual training; NER F1 gains 0.11 over Align-Init",
    function (g) {
      TX(g, 60, 124, "NER F1 (OntoNotes, Table 2)", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      TX(g, 500, 124, "Word-alignment AER, lower better (Table 3)", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      var bars = [];
      function addBar(x0, y0, name, val, best) {
        var lab = TX(g, x0 + 150, y0 + 15, name, { fill: best ? C.teal : C.sub, "font-size": 13, "text-anchor": "end", opacity: 0 });
        var bx = x0 + 170;
        var b = S("rect", { x: bx, y: y0, width: 0, height: 20, rx: 3, fill: best ? C.teal : C.blue }, g);
        var v = TX(g, bx + 6, y0 + 15, val.toFixed(2), { fill: C.ink, "font-size": 13, opacity: 0 });
        bars.push({ lab: lab, b: b, v: v, bx: bx, val: val });
      }
      addBar(70, 150, "Align-Init", 0.41, false);
      addBar(70, 206, "Mono-trained", 0.58, true);
      addBar(70, 262, "Biling-trained", 0.52, false);
      addBar(500, 150, "Mono-trained", 0.71, false);
      addBar(500, 206, "Biling-trained", 0.59, true);
      var n1 = TX(g, 70, 330, "+0.11 F1 over Align-Init, behind mono-trained: the constraint trades", { fill: C.dim, "font-size": 13, opacity: 0 });
      var n2 = TX(g, 70, 352, "some monolingual quality for cross-lingual structure", { fill: C.dim, "font-size": 13, opacity: 0 });
      var n3 = TX(g, 500, 280, "cosine nearest-neighbor alignment on 10,000 sentence pairs:", { fill: C.dim, "font-size": 13, opacity: 0 });
      var n4 = TX(g, 500, 302, "equivalence improves: AER 0.71 -> 0.59", { fill: C.teal, "font-size": 13, "font-weight": 700, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (r, i) {
            var p = clamp(e * 6 - i, 0, 1);
            r.lab.setAttribute("opacity", p > 0.05 ? 1 : 0);
            var w = 260 * (r.val / 0.75) * p;
            r.b.setAttribute("width", w);
            r.v.setAttribute("x", r.bx + w + 6);
            r.v.setAttribute("opacity", p > 0.95 ? 1 : 0);
          });
          [n1, n2].forEach(function (el, i) { el.setAttribute("opacity", clamp(e * 4 - i - 2, 0, 1)); });
          [n3, n4].forEach(function (el, i) { el.setAttribute("opacity", clamp(e * 4 - i - 2, 0, 1)); });
        }
      };
    });

  step("Headline: one similarity feature moves a real MT system",
    "Stanford Phrasal on NIST08 Zh-En: 30.01 to 30.49 BLEU, just past the 0.29 reference std",
    function (g) {
      TX(g, 480, 150, "Table 4: BLEU on NIST08 Chinese-English (Stanford Phrasal + MERT)", { fill: C.ink, "font-size": 17, "font-weight": 700, "text-anchor": "middle" });
      TX(g, 480, 182, "Baseline 30.01  |  Random-Init Mono 30.09  |  Align-Init 30.31  |  Mono 30.40  |  Biling 30.49", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      var counters = makeCounters(g, [
        { x: 150, c: C.teal, label: "BLEU gain" },
        { x: 380, c: C.blue, label: "NIST08 BLEU" },
        { x: 600, c: C.violet, label: "Spearman x100" },
        { x: 810, c: C.red, label: "AER bilingual" }
      ]);
      counters.set(["+0.48", "30.49", "60.8", "0.59"]);
      TX(g, 480, 260, "Phrase-mean vectors + cosine distance = one semantic feature;", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      TX(g, 480, 284, "random-init monolingual vectors add almost nothing (30.09) -", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      TX(g, 480, 308, "alignment init and bilingual training carry the gains.", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      counters.hide(0);
      return {
        update: function (t) {
          counters.hide(clamp((t - 0.45) * 4, 0, 1));
        }
      };
    });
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
    TX(svg, 40, 54, "Bilingual embeddings: one shared space", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chinese and English words share one vector space, bootstrapped from MT word alignments.",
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