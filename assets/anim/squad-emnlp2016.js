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
  /* ============ scene 1 — collection pipeline ============ */
  step("Step 1: Wikipedia paragraph in, question and span out - the collection pipeline.",
    "Top 10,000 articles by PageRank become 107,785 QA pairs; every answer is a span of the text.",
    function (g) {
      TX(g, 60, 126, "Collection: paragraph -> question -> span (Sec. 3)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var p = S("g", {}, g);
      box(p, 60, 150, 250, 130, C.blue, "");
      TX(p, 185, 176, "WIKIPEDIA PARAGRAPH", { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(p, 78, 202, "top 10,000 articles (PageRank)", { "font-size": 12, fill: C.sub });
      TX(p, 78, 220, "split into paragraphs", { "font-size": 12, fill: C.sub });
      TX(p, 78, 238, "drop those < 500 chars", { "font-size": 12, fill: C.sub });
      TX(p, 78, 260, "23,215 paragraphs kept", { "font-size": 12, fill: C.ink });
      arrow(g, 316, 215, 372, 215, C.dim);
      var q = S("g", {}, g);
      box(q, 378, 150, 230, 130, C.teal, "");
      TX(q, 493, 176, "WORKER 1: QUESTION", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(q, 396, 202, "own words, copy-paste OFF", { "font-size": 12, fill: C.sub });
      TX(q, 396, 220, "<= 5 questions / paragraph", { "font-size": 12, fill: C.sub });
      TX(q, 396, 238, "paraphrase, not copied spans", { "font-size": 12, fill: C.sub });
      TX(q, 396, 260, "107,785 QA pairs total", { "font-size": 12, fill: C.ink });
      arrow(g, 614, 215, 668, 215, C.dim);
      var a = S("g", {}, g);
      box(a, 674, 150, 226, 130, C.orange, "");
      TX(a, 787, 176, "WORKER 2: SPAN", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(a, 692, 202, "drags over answer segment", { "font-size": 12, fill: C.sub });
      TX(a, 692, 220, "dev/test: >= 2 extra answers", { "font-size": 12, fill: C.sub });
      TX(a, 692, 238, "2.6% questions unanswerable", { "font-size": 12, fill: C.sub });
      TX(a, 692, 260, "536 articles, 80/10/10 split", { "font-size": 12, fill: C.ink });
      var note = S("g", {}, g);
      note.setAttribute("opacity", 0);
      TX(g, 60, 330, "Answers must be spans, so grading is mechanical: no normalization,", { "font-size": 13, fill: C.sub });
      TX(g, 60, 350, "no answer paraphrase matching - just compare token bags.", { "font-size": 13, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "QA pairs collected" },
        { x: 480, c: C.blue, label: "Wikipedia articles" },
        { x: 720, c: C.orange, label: "paragraphs annotated" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          p.setAttribute("opacity", clamp(e * 4, 0, 1));
          q.setAttribute("opacity", clamp(e * 4 - 1, 0, 1));
          a.setAttribute("opacity", clamp(e * 4 - 2, 0, 1));
          note.setAttribute("opacity", clamp(e * 4 - 2.5, 0, 1));
          ctr.set(["107,785", "536", "23,215"]);
        }
      };
    });

  /* ============ scene 2 — the worker protocol ============ */
  step("Step 2: vetted crowdworkers, paid ~$9/hour, four minutes per paragraph.",
    "Copy-paste off forces paraphrase; a second worker marks the answer span; 97% HIT acceptance.",
    function (g) {
      TX(g, 60, 126, "The crowd protocol (Sec. 3)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var w1 = S("g", {}, g);
      box(w1, 60, 150, 400, 150, C.blue, "");
      TX(w1, 260, 176, "INTERFACE - QUESTION WRITING", { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(w1, 78, 202, "paragraph stays visible while writing", { "font-size": 12, fill: C.sub });
      TX(w1, 78, 220, "copy-paste disabled in the page", { "font-size": 12, fill: C.ink });
      TX(w1, 78, 238, "-> questions are paraphrases of the text", { "font-size": 12, fill: C.sub });
      TX(w1, 78, 262, "vetted: 97% HIT acceptance,", { "font-size": 12, fill: C.sub });
      TX(w1, 78, 280, ">= 1,000 HITs, US / Canada", { "font-size": 12, fill: C.sub });
      var w2 = S("g", {}, g);
      w2.setAttribute("opacity", 0);
      box(w2, 500, 150, 400, 150, C.orange, "");
      TX(w2, 700, 176, "INTERFACE - ANSWER MARKING", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(w2, 518, 202, "different worker, same paragraph", { "font-size": 12, fill: C.sub });
      TX(w2, 518, 220, "drag over the contiguous answer", { "font-size": 12, fill: C.ink });
      TX(w2, 518, 238, "span answers need no normalization", { "font-size": 12, fill: C.sub });
      TX(w2, 518, 262, "dev + test get >= 2 extra answers", { "font-size": 12, fill: C.sub });
      TX(w2, 518, 280, "so any acceptable phrasing counts", { "font-size": 12, fill: C.sub });
      var nt = S("g", {}, g);
      nt.setAttribute("opacity", 0);
      TX(g, 60, 340, "Why it matters: forced paraphrase removes lexical-trivia questions, and span answers", { "font-size": 13, fill: C.teal });
      TX(g, 60, 360, "keep the task verifiable - comprehension, not memory or matching.", { "font-size": 13, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "minutes per paragraph" },
        { x: 480, c: C.orange, label: "pay per hour ($)" },
        { x: 720, c: C.teal, label: "max questions each" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          w1.setAttribute("opacity", clamp(e * 4, 0, 1));
          w2.setAttribute("opacity", clamp(e * 4 - 1, 0, 1));
          nt.setAttribute("opacity", clamp(e * 4 - 2, 0, 1));
          ctr.set(["4", "9", "5"]);
        }
      };
    });

  /* ============ scene 3 — span scoring model ============ */
  step("Step 3: score every candidate span; logistic regression over match features wins.",
    "180M bucketed features; dependency-path match is the signal; AdaGrad, 3 passes.",
    function (g) {
      TX(g, 60, 126, "Span scoring: candidates, features, LR (Sec. 5)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      TX(g, 60, 158, "The Broncos won Super Bowl 50 by defeating the Carolina Panthers.", { "font-size": 13, fill: C.sub });
      var c1 = S("g", {}, g);
      box(c1, 60, 176, 150, 40, C.dim, "the Broncos", 12);
      TX(c1, 60, 236, "low score", { "font-size": 11, fill: C.dim });
      var c2 = S("g", {}, g);
      box(c2, 226, 176, 150, 40, C.dim, "Super Bowl 50", 12);
      TX(c2, 226, 236, "low score", { "font-size": 11, fill: C.dim });
      var c3 = S("g", {}, g);
      box(c3, 392, 176, 180, 40, C.teal, "Carolina Panthers", 12);
      TX(c3, 392, 236, "highest score -> argmax", { "font-size": 11, fill: C.teal, "font-weight": 700 });
      var ft = S("g", {}, g);
      ft.setAttribute("opacity", 0);
      box(ft, 600, 150, 300, 170, C.violet, "");
      TX(ft, 750, 176, "FEATURES per (Q, span)", { "font-size": 13, fill: C.violet, "text-anchor": "middle", "font-weight": 700 });
      TX(ft, 618, 200, "dep-path match, lex + unlex", { "font-size": 12, fill: C.sub });
      TX(ft, 618, 218, "word match, bigram match", { "font-size": 12, fill: C.sub });
      TX(ft, 618, 236, "span POS, constituency label", { "font-size": 12, fill: C.sub });
      TX(ft, 618, 254, "lengths, span word frequency", { "font-size": 12, fill: C.sub });
      TX(ft, 618, 278, "180M params after 10-way bucketing", { "font-size": 12, fill: C.ink });
      TX(ft, 618, 300, "77.3% of gold answers are constituents", { "font-size": 12, fill: C.teal });
      var tr = S("g", {}, g);
      tr.setAttribute("opacity", 0);
      TX(g, 60, 280, "Training: AdaGrad lr 0.1, L2 0.1 per number of batches,", { "font-size": 13, fill: C.sub });
      TX(g, 60, 300, "3 passes, one batch per paragraph's questions.", { "font-size": 13, fill: C.sub });
      TX(g, 60, 340, "Baselines plateau: random 4.3 test F1, sliding window 20.2.", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.violet, label: "features after bucketing" },
        { x: 480, c: C.teal, label: "gold answers = constituents" },
        { x: 720, c: C.blue, label: "training passes" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          c1.setAttribute("opacity", clamp(e * 4, 0, 1));
          c2.setAttribute("opacity", clamp(e * 4 - 0.5, 0, 1));
          c3.setAttribute("opacity", clamp(e * 4 - 1, 0, 1));
          ft.setAttribute("opacity", clamp(e * 4 - 1.5, 0, 1));
          tr.setAttribute("opacity", clamp(e * 4 - 2, 0, 1));
          ctr.set(["180M", "77.3%", "3"]);
        }
      };
    });
  /* ============ scene 4 — results: baselines vs LR vs human ============ */
  step("Step 4: 51.0 test F1 for the model vs 86.8 for humans; baselines stall near 20.",
    "Table 5 test F1: random 4.3, sliding window + divergence 20.0, LR 51.0, human 86.8.",
    function (g) {
      TX(g, 60, 126, "Test F1 by system (Table 5)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      function bar(y, label, val, color, txtcol) {
        var w = Math.max(6, Math.round(val / 86.8 * 560));
        TX(g, 60, y + 16, label, { "font-size": 13, fill: C.sub });
        box(g, 250, y, w, 24, color, "");
        TX(g, 250 + w + 10, y + 17, String(val), { "font-size": 14, fill: txtcol || C.ink, "font-weight": 700 });
      }
      bar(156, "Random", 4.3, C.dim);
      bar(196, "Sliding window + div.", 20.0, C.blue);
      bar(236, "Logistic regression", 51.0, C.teal);
      bar(276, "Human", 86.8, C.orange);
      var ab = S("g", {}, g);
      ab.setAttribute("opacity", 0);
      TX(g, 60, 336, "Ablation (Table 6): drop lexicalized + unlexicalized path features ->", { "font-size": 13, fill: C.sub });
      TX(g, 60, 356, "dev F1 51.0 -> 35.8. Word match costs ~3 points; other minor removals cost 1.3 or less.", { "font-size": 13, fill: C.sub });
      TX(g, 60, 384, "Sentence selection (right paragraph first): 79.3% accurate.", { "font-size": 12, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "LR test F1" },
        { x: 480, c: C.orange, label: "human test F1" },
        { x: 720, c: C.red, label: "dev F1 without paths" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ab.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          ctr.set(["51.0", "86.8", "35.8"]);
        }
      };
    });

  /* ============ scene 5 — headline: the divergence gap ============ */
  step("Step 5: as syntactic divergence rises, LR F1 falls (Figure 5, approximate values); humans are more uniform.",
    "Figure 5: the model-human gap is syntactic, not lexical; divergence is the difficulty lens.",
    function (g) {
      TX(g, 60, 110, "Dev F1 vs syntactic divergence (Sec. 6.3, Fig. 5)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      function X(d) { return 120 + d * 95; }
      function Y(v) { return 400 - (v - 35) * 4.1667; }
      [40, 60, 80].forEach(function (v) {
        TX(g, 84, Y(v) + 4, String(v), { "font-size": 11, fill: C.dim });
        arrow(g, 110, Y(v), 880, Y(v), C.line);
      });
      [0, 4, 8].forEach(function (d) {
        TX(g, X(d) - 4, 398, String(d), { "font-size": 11, fill: C.dim });
      });
      TX(g, 430, 398, "divergence", { "font-size": 11, fill: C.dim });
      var lr = [[0, 76], [1, 58], [2, 62], [3, 59], [4, 48], [5, 44], [6, 41], [7, 40]];
      var hu = [[0, 91], [2, 92], [4, 90], [6, 89], [8, 90]];
      var gl = S("g", {}, g);
      for (var i = 0; i < lr.length - 1; i++) arrow(gl, X(lr[i][0]), Y(lr[i][1]), X(lr[i + 1][0]), Y(lr[i + 1][1]), C.blue);
      for (var j = 0; j < hu.length - 1; j++) arrow(gl, X(hu[j][0]), Y(hu[j][1]), X(hu[j + 1][0]), Y(hu[j + 1][1]), C.teal);
      var lg = S("g", {}, g);
      TX(lg, 620, 235, "Logistic regression dev F1", { "font-size": 12, fill: C.blue });
      TX(lg, 620, 255, "Human dev F1", { "font-size": 12, fill: C.teal });
      var note = S("g", {}, g);
      note.setAttribute("opacity", 0);
      TX(note, 560, 275, "Model: 76 -> 40", { "font-size": 13, fill: C.blue, "font-weight": 700 });
      TX(note, 560, 295, "Human: flat ~90", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      TX(note, 560, 325, "Small divergence does not mean easy:", { "font-size": 12, fill: C.dim });
      TX(note, 560, 343, "other candidates may share the paths.", { "font-size": 12, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "LR F1 at divergence 0" },
        { x: 480, c: C.blue, label: "LR F1 at divergence 7" },
        { x: 720, c: C.teal, label: "human F1, flat" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          gl.setAttribute("opacity", clamp(e * 2, 0, 1));
          lg.setAttribute("opacity", clamp(e * 2 - 0.5, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          ctr.set(["76", "40", "90"]);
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
    TX(svg, 40, 54, "SQuAD: 100k+ questions, answers are spans", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Crowdworkers write paraphrased questions; a span classifier picks the answer.",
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