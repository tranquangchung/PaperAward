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
  /* ===== scene 1: translated QA vs TyDi QA ===== */
  step("The problem: translated QA leaks and distorts",
    "Translationese and answer-visible writers make multilingual QA look easier than it is.", function (g) {
      box(g, 40, 120, 400, 300, C.red, "", 0);
      TX(g, 240, 152, "translated QA (MLQA, XQuAD)", { fill: C.red, "font-size": 16, "text-anchor": "middle", "font-weight": 800 });
      var t1 = TX(g, 62, 190, "English questions translated in:", { fill: C.sub, "font-size": 13 });
      var t2 = TX(g, 62, 216, "- English word order leaks into free-order languages", { fill: C.dim, "font-size": 13 });
      var t3 = TX(g, 62, 242, "- Translationese: formal, English-like phrasing", { fill: C.dim, "font-size": 13 });
      var t4 = TX(g, 62, 268, "- writers can see the answer -> words leak", { fill: C.dim, "font-size": 13 });
      var t5 = TX(g, 62, 294, "- lexical overlap: 0.91-1.52 shared tokens", { fill: C.dim, "font-size": 13 });
      var t6 = TX(g, 62, 330, "TF-IDF-style models fake progress", { fill: C.red, "font-size": 14, "font-weight": 700 });
      box(g, 520, 120, 400, 300, C.teal, "", 0);
      TX(g, 720, 152, "TyDi QA: collected natively", { fill: C.teal, "font-size": 16, "text-anchor": "middle", "font-weight": 800 });
      var n1 = TX(g, 542, 190, "writers ask questions they NEED answered:", { fill: C.sub, "font-size": 13 });
      var n2 = TX(g, 542, 216, "- no translation, so no Translationese", { fill: C.dim, "font-size": 13 });
      var n3 = TX(g, 542, 242, "- answer unseen -> nothing leaks", { fill: C.dim, "font-size": 13 });
      var n4 = TX(g, 542, 268, "- lexical overlap: 0.38 shared tokens", { fill: C.dim, "font-size": 13 });
      var n5 = TX(g, 542, 304, "local topics survive: \"What does sapodilla", { fill: C.ink, "font-size": 13 });
      var n6 = TX(g, 542, 326, "taste like?\" - a Bengali question no English", { fill: C.ink, "font-size": 13 });
      var n7 = TX(g, 542, 348, "corpus could ever produce", { fill: C.ink, "font-size": 13 });
      var st = TX(g, 40, 452, "11 languages x native questions: Arabic, Bengali, Finnish, Indonesian, Japanese, Kiswahili, Korean, Russian, Telugu, Thai (+EN debug)", { fill: C.dim, "font-size": 13 });
      st.setAttribute("opacity", 0);
      return { update: function (t) {
        st.setAttribute("opacity", ease(clamp(t * 3.2 - 2.2, 0, 1)));
      } };
    });

  /* ===== scene 2: collection pipeline ===== */
  step("Collect: prompt, question, search, article",
    "Three stages, each blocking a shortcut that translated pipelines cannot.", function (g) {
      var steps = [
        ["prompt", "first 100 chars of a\nWikipedia article", C.blue],
        ["question", "writer asks something\nthey NEED to know", C.teal],
        ["search", "Google restricted to\nthat-language Wikipedia", C.violet],
        ["article", "top result, 5K-30KB,\nsnapshot-frozen", C.orange]
      ];
      var bw = 200, gap = 27, x0 = 32, y = 150;
      for (var i = 0; i < 4; i++) {
        var grp = S("g", { opacity: 0 }, g);
        box(grp, x0 + i * (bw + gap), y, bw, 110, steps[i][2], "", 0);
        TX(grp, x0 + i * (bw + gap) + bw / 2, y + 34, steps[i][0], { fill: steps[i][2], "font-size": 17, "text-anchor": "middle", "font-weight": 800 });
        var lines = steps[i][1].split("\n");
        TX(grp, x0 + i * (bw + gap) + bw / 2, y + 62, lines[0], { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
        TX(grp, x0 + i * (bw + gap) + bw / 2, y + 82, lines[1], { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
        if (i > 0) {
          arrow(grp, x0 + i * (bw + gap) - gap + 4, y + 55, x0 + i * (bw + gap) - 4, y + 55, C.dim);
        }
        grp.__t = i;
      }
      var st1 = TX(g, 32, 310, "prompt \"Apple is a fruit...\" -> question \"What disease did Steve Jobs die of?\"", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      var st2 = TX(g, 32, 340, "retrieval is NOT answer-targeted: the article often cannot answer the question", { fill: C.sub, "font-size": 14 });
      var st3 = TX(g, 32, 385, "46%-82% of questions per language have no answer in their article", { fill: C.teal, "font-size": 16, "font-weight": 800 });
      var st4 = TX(g, 32, 415, "articles average 5K-30KB -> document-level reasoning, not paragraph scanning", { fill: C.dim, "font-size": 13 });
      st1.setAttribute("opacity", 0); st2.setAttribute("opacity", 0);
      st3.setAttribute("opacity", 0); st4.setAttribute("opacity", 0);
      return { update: function (t) {
        var kids = g.childNodes;
        for (var i = 0; i < kids.length; i++) {
          var k = kids[i];
          if (k.__t !== undefined) k.setAttribute("opacity", ease(clamp(t * 3 - k.__t * 0.45, 0, 1)));
        }
        st1.setAttribute("opacity", ease(clamp(t * 3.2 - 1.5, 0, 1)));
        st2.setAttribute("opacity", ease(clamp(t * 3.2 - 1.8, 0, 1)));
        st3.setAttribute("opacity", ease(clamp(t * 3.2 - 2.1, 0, 1)));
        st4.setAttribute("opacity", ease(clamp(t * 3.2 - 2.4, 0, 1)));
      } };
    });

  /* ===== scene 3: labeling + NULL consensus ===== */
  step("Label: three annotators, then a NULL consensus",
    "Unanswerability must be agreed by humans, not invented by the model.", function (g) {
      box(g, 40, 130, 250, 100, C.blue, "", 0);
      TX(g, 165, 165, "question + article", { fill: C.blue, "font-size": 15, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 165, 190, "full Wikipedia article", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
      var ann = [];
      for (var i = 0; i < 3; i++) {
        var grp = S("g", { opacity: 0 }, g);
        box(grp, 380, 118 + i * 72, 230, 58, i === 2 ? C.orange : C.teal, "", 0);
        TX(grp, 495, 142 + i * 72, "annotator " + (i + 1), { fill: C.ink, "font-size": 13, "text-anchor": "middle", "font-weight": 700 });
        TX(grp, 495, 162 + i * 72, i === 2 ? "NULL - no answer" : "passage + minimal span", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
        arrow(grp, 294, 180, 376, 147 + i * 72, C.dim);
        grp.__t = i;
        ann.push(grp);
      }
      var box3 = S("g", { opacity: 0 }, g);
      box(box3, 680, 150, 240, 130, C.violet, "", 0);
      TX(box3, 800, 182, "NULL consensus", { fill: C.violet, "font-size": 15, "text-anchor": "middle", "font-weight": 800 });
      TX(box3, 800, 210, "unanswerable iff", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
      TX(box3, 800, 232, ">= 2 of 3 say NULL", { fill: C.ink, "font-size": 15, "text-anchor": "middle", "font-weight": 700 });
      TX(box3, 800, 258, "2 of 3 answered: answerable", { fill: C.dim, "font-size": 11, "text-anchor": "middle" });
      arrow(box3, 614, 180, 676, 200, C.violet);
      var st1 = TX(g, 40, 330, "minimal answer = shortest span that fully answers, ideally 1-3 words; YES/NO for boolean questions; else NULL", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      var st2 = TX(g, 40, 360, "quality control: 90%+ training task to qualify, repeated training tasks, agreement monitoring, separate verification pool for dev/test", { fill: C.dim, "font-size": 13 });
      st1.setAttribute("opacity", 0); st2.setAttribute("opacity", 0);
      return { update: function (t) {
        for (var i = 0; i < 3; i++) {
          ann[i].setAttribute("opacity", ease(clamp(t * 3 - 0.4 - i * 0.4, 0, 1)));
        }
        box3.setAttribute("opacity", ease(clamp(t * 3 - 1.6, 0, 1)));
        st1.setAttribute("opacity", ease(clamp(t * 3.2 - 1.9, 0, 1)));
        st2.setAttribute("opacity", ease(clamp(t * 3.2 - 2.3, 0, 1)));
      } };
    });

  /* ===== scene 4: the two tasks ===== */
  step("Two tasks over a full article",
    "Select the passage, then the minimal span - or admit there is none.", function (g) {
      TX(g, 40, 128, "Wikipedia article (5K-30KB)", { fill: C.sub, "font-size": 14, "font-weight": 700 });
      var segs = [];
      for (var i = 0; i < 10; i++) {
        segs.push(S("rect", { x: 40 + i * 88, y: 142, width: 82, height: 66, fill: "#141b23", stroke: C.line, rx: 4 }, g));
      }
      var gold = S("g", { opacity: 0 }, g);
      S("rect", { x: 40 + 3 * 88, y: 142, width: 82, height: 66, fill: C.teal, opacity: 0.85, rx: 4 }, gold);
      var span = S("rect", { x: 40 + 3 * 88 + 18, y: 168, width: 46, height: 14, fill: C.ink, rx: 2 }, gold);
      TX(gold, 332, 232, "passage 4 holds the minimal answer", { fill: C.teal, "font-size": 13, "text-anchor": "middle", "font-weight": 700 });
      box(g, 40, 265, 420, 120, C.blue, "", 0);
      TX(g, 60, 295, "1. Passage selection", { fill: C.blue, "font-size": 15, "font-weight": 800 });
      TX(g, 60, 320, "return the index of the answering passage,", { fill: C.sub, "font-size": 13 });
      TX(g, 60, 342, "or NULL if no passage answers the question", { fill: C.sub, "font-size": 13 });
      TX(g, 60, 368, "naive first-passage baseline: 30.2 F1", { fill: C.dim, "font-size": 12 });
      box(g, 500, 265, 420, 120, C.orange, "", 0);
      TX(g, 520, 295, "2. Minimal answer span", { fill: C.orange, "font-size": 15, "font-weight": 800 });
      TX(g, 520, 320, "byte start/end of the shortest full answer,", { fill: C.sub, "font-size": 13 });
      TX(g, 520, 342, "or YES / NO for boolean questions, or NULL", { fill: C.sub, "font-size": 13 });
      TX(g, 520, 368, "scored with partial-overlap F1 vs best annotator", { fill: C.dim, "font-size": 12 });
      var st = TX(g, 40, 430, "macro-averaged over the 10 non-English languages; English is debug-only", { fill: C.dim, "font-size": 13 });
      st.setAttribute("opacity", 0);
      return { update: function (t) {
        gold.setAttribute("opacity", ease(clamp(t * 2.6 - 0.4, 0, 1)));
        st.setAttribute("opacity", ease(clamp(t * 3.2 - 2.0, 0, 1)));
      } };
    });

  /* ===== scene 5: results ===== */
  step("mBERT vs humans: a 17-20 point gap",
    "Overall F1 (Table 5) and question-answer lexical overlap (Table 6).", function (g) {
      TX(g, 40, 126, "overall F1 - 10 non-English languages", { fill: C.sub, "font-size": 14, "font-weight": 700 });
      var rows = [
        ["first passage", 30.2, C.dim],
        ["mBERT", 63.1, C.blue],
        ["human", 79.9, C.teal],
        ["mBERT span", 50.5, C.blue],
        ["human span", 70.1, C.teal]
      ];
      var bars = [];
      for (var i = 0; i < 5; i++) {
        var by = 145 + i * 52;
        TX(g, 40, by + 20, rows[i][0], { fill: C.ink, "font-size": 13, "font-weight": 700 });
        var grp = S("g", { opacity: 0 }, g);
        var w = rows[i][1] / 100 * 250;
        S("rect", { x: 170, y: by, width: w, height: 28, fill: rows[i][2], opacity: 0.85, rx: 4 }, grp);
        TX(grp, 170 + w + 8, by + 20, rows[i][1].toFixed(1), { fill: rows[i][2], "font-size": 14, "font-weight": 800 });
        grp.__t = i;
        bars.push(grp);
      }
      TX(g, 40, 420, "passage selection (top 3) and minimal span (bottom 2)", { fill: C.dim, "font-size": 12 });
      TX(g, 530, 126, "shared tokens q vs answer window", { fill: C.sub, "font-size": 14, "font-weight": 700 });
      var ov = [["XQuAD", 1.52, C.red], ["MLQA", 0.91, C.orange], ["TyDi QA", 0.38, C.teal]];
      var ovb = [];
      for (var j = 0; j < 3; j++) {
        var oy = 150 + j * 62;
        TX(g, 530, oy + 20, ov[j][0], { fill: C.ink, "font-size": 13, "font-weight": 700 });
        var g2 = S("g", { opacity: 0 }, g);
        var w2 = ov[j][1] / 1.6 * 230;
        S("rect", { x: 640, y: oy, width: w2, height: 28, fill: ov[j][2], opacity: 0.85, rx: 4 }, g2);
        TX(g2, 640 + w2 + 8, oy + 20, ov[j][1].toFixed(2), { fill: ov[j][2], "font-size": 14, "font-weight": 800 });
        g2.__t = j;
        ovb.push(g2);
      }
      TX(g, 530, 350, "unseen answers cut lexical overlap ~4x", { fill: C.teal, "font-size": 14, "font-weight": 700 });
      TX(g, 530, 376, "vs XQuAD on English", { fill: C.dim, "font-size": 12 });
      return { update: function (t) {
        for (var b = 0; b < 5; b++) {
          bars[b].setAttribute("opacity", ease(clamp(t * 3 - 0.3 - b * 0.35, 0, 1)));
        }
        for (var c = 0; c < 3; c++) {
          ovb[c].setAttribute("opacity", ease(clamp(t * 3 - 0.5 - c * 0.4, 0, 1)));
        }
      } };
    });

  /* ===== scene 6: headline counters ===== */
  step("TyDi QA in three numbers",
    "Trustworthy multilingual QA needs native data, unseen answers, and honest scoring.", function (g) {
      var cnt = makeCounters(g, [
        { x: 180, c: C.teal, label: "typologically diverse languages" },
        { x: 480, c: C.blue, label: "questions collected" },
        { x: 780, c: C.orange, label: "of questions unanswerable" }
      ]);
      cnt.hide(0);
      var st = TX(g, 480, 330, "mBERT 63.1 F1 passage, human 79.9 - the gap is the research agenda", { fill: C.ink, "font-size": 16, "text-anchor": "middle", "font-weight": 700 });
      var st2 = TX(g, 480, 362, "no translation - no Translationese - no lexical-overlap shortcuts", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      st.setAttribute("opacity", 0); st2.setAttribute("opacity", 0);
      return { update: function (t) {
        var f = ease(clamp(t * 1.8 - 0.3, 0, 1));
        cnt.hide(f);
        cnt.set(["11", "166,916", "46-82%"]);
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
    TX(svg, 40, 54, "Questions nobody knows the answer to", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Native info-seeking QA in 11 languages: no translation, no leaked answers, 17-20 F1 gap to humans.",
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