/* pubmedqa-emnlp2019 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/pubmedqa-emnlp2019.js"></script>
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
  /* staggered window: 0 before a, 0..1 inside, 1 after b */
  function win(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- scene registry ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function head(g, str) { TX(g, 40, 148, str, { "font-size": 22, "font-weight": 700, fill: C.ink }); }
  function mono(str) { return { "font-family": "ui-monospace,SFMono-Regular,Menlo,monospace", fill: C.ink }; }

  /* ================================================================
   * Scene 1 — task: yes/no/maybe from evidence
   * ============================================================== */
  step(
    "PubMedQA: answer a biomedical research question yes / no / maybe from the abstract — with the authors' conclusion removed, so the evidence must be weighed, not read off.",
    "Goal: one label from question + evidence; 'maybe' is a first-class answer.",
    function (g) {
      head(g, "Read the evidence — the conclusion is removed");

      /* question card */
      var qc = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 180, width: 420, height: 100, rx: 12, fill: "#151b23", stroke: C.line }, qc);
      TX(qc, 70, 210, "question q", { "font-size": 13.5, fill: C.dim });
      TX(qc, 70, 244, "\u201cDo statins reduce heart risk?\u201d", Object.assign({}, mono(""), { "font-size": 18, fill: C.ink }));

      /* context card */
      var cc = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 292, width: 420, height: 130, rx: 12, fill: "#151b23", stroke: C.line }, cc);
      TX(cc, 70, 322, "abstract — conclusions section removed", { "font-size": 13.5, fill: C.dim });
      var lw = [380, 340, 380, 250];
      for (var i = 0; i < 4; i++) {
        S("rect", { x: 70, y: 336 + i * 20, width: lw[i], height: 8, rx: 4, fill: C.grey, opacity: 0.6 }, cc);
      }

      /* label chips */
      var chips = [];
      var lab = [["yes", "evidence supports it", C.teal], ["no", "evidence contradicts it", C.red], ["maybe", "evidence is not conclusive", C.orange]];
      for (var j = 0; j < 3; j++) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: 510, y: 180 + j * 58, width: 400, height: 48, rx: 10, fill: "#12181f", stroke: lab[j][2], "stroke-width": 2 }, cg);
        TX(cg, 536, 210 + j * 58, lab[j][0], { "font-size": 17, "font-weight": 700, fill: lab[j][2] });
        TX(cg, 616, 210 + j * 58, "— " + lab[j][1], { "font-size": 14.5 });
        chips.push(cg);
      }

      /* PQA-L label split */
      var sp = S("g", { opacity: 0 }, g);
      TX(sp, 510, 396, "PQA-L (1k expert-labeled) label split", { "font-size": 14, fill: C.dim });
      var segs = [[0.552, C.teal, "55.2%"], [0.338, C.red, "33.8%"], [0.11, C.orange, "11.0%"]];
      var x = 510;
      for (var k = 0; k < 3; k++) {
        var wpx = 400 * segs[k][0];
        S("rect", { x: x, y: 408, width: wpx - 3, height: 26, rx: 4, fill: segs[k][1] }, sp);
        TX(sp, x + wpx / 2 - 16, 456, segs[k][2], { "font-size": 14, fill: segs[k][1], "font-weight": 700 });
        x += wpx;
      }

      return { update: function (t) {
        qc.setAttribute("opacity", win(t, 0.04, 0.2));
        cc.setAttribute("opacity", win(t, 0.2, 0.36));
        chips.forEach(function (c, n) { c.setAttribute("opacity", win(t, 0.34 + n * 0.07, 0.5 + n * 0.07)); });
        sp.setAttribute("opacity", win(t, 0.6, 0.85));
      } };
    }
  );

  /* ================================================================
   * Scene 2 — three subsets
   * ============================================================== */
  step(
    "Three subsets from one question generator over paper titles: 211.3k artificial yes/no questions, 61.2k unlabeled, and 1k written by biomedical experts with long answers.",
    "Cheap labels ×211k · unlabeled ×61.2k · expert labels ×1k",
    function (g) {
      head(g, "Three subsets, one title-to-question generator");

      var cols = [
        { t: "PQA-A — artificial", n: "211.3k", c: C.blue,
          lines: ["copula/auxiliary verbs moved to front", "labels from negation status:", "92.8% yes · 7.2% no · no maybe", "200k train + 11.3k validation"] },
        { t: "PQA-U — unlabeled", n: "61.2k", c: C.grey,
          lines: ["questions from titles,", "no labels at all —", "the reservoir for", "pseudo-labeling later"] },
        { t: "PQA-L — labeled", n: "1k", c: C.teal,
          lines: ["expert yes/no/maybe labels", "(55.2 / 33.8 / 11.0%)", "plus a 'long answer'", "explaining each label"] }
      ];
      var gs = [];
      for (var i = 0; i < 3; i++) {
        var cg = S("g", { opacity: 0 }, g);
        var x = 50 + i * 300;
        S("rect", { x: x, y: 180, width: 270, height: 250, rx: 12, fill: "#151b23", stroke: cols[i].c, "stroke-width": 2 }, cg);
        TX(cg, x + 20, 212, cols[i].t, { "font-size": 16, "font-weight": 700, fill: cols[i].c });
        TX(cg, x + 20, 258, cols[i].n, { "font-size": 34, "font-weight": 800, fill: C.ink });
        for (var j = 0; j < cols[i].lines.length; j++) {
          TX(cg, x + 20, 300 + j * 28, cols[i].lines[j], { "font-size": 14 });
        }
        gs.push(cg);
      }

      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 448, width: 860, height: 40, rx: 8, fill: "#12181f", stroke: C.line }, note);
      TX(note, 70, 474, "Title \u201c… reduces risk\u201d \u2192 question \u201cDoes X reduce risk?\u201d labeled yes by negation — free, but noisy.", { "font-size": 14.5 });

      return { update: function (t) {
        gs.forEach(function (c, n) { c.setAttribute("opacity", win(t, 0.05 + n * 0.1, 0.22 + n * 0.1)); });
        note.setAttribute("opacity", win(t, 0.45, 0.65));
      } };
    }
  );

  /* ================================================================
   * Scene 3 — multi-phase fine-tuning pipeline
   * ============================================================== */
  step(
    "Multi-phase fine-tuning: start from BERT, train on 211.3k artificial questions, then pseudo-label the unlabeled 61.2k with a bootstrapped model, then fine-tune on the 1k expert set.",
    "Artificial data first, pseudo-labels second, expert labels last",
    function (g) {
      head(g, "Multi-phase fine-tuning: synthetic \u2192 pseudo-labeled \u2192 expert");

      /* Row 1: main pipeline */
      var chain = [
        { t: "\u03b8\u2080", s: "BERT" },
        { t: "Phase I", s: "211.3k artificial\n(2 epochs)" },
        { t: "\u03b8A", s: "PQA-A trained" },
        { t: "Phase II", s: "pseudo-labeled\nPQA-U" },
        { t: "\u03b8U", s: "PQA-U trained" },
        { t: "Final", s: "PQA-L 1k expert\n(4 epochs)" },
        { t: "\u03b8F", s: "final model" }
      ];
      var gs1 = [];
      for (var i = 0; i < chain.length; i++) {
        var cg = S("g", { opacity: 0 }, g);
        var x = 36 + i * 131;
        var accent = (i === 1 || i === 3 || i === 5) ? C.teal : (i % 2 === 0 ? C.blue : C.grey);
        S("rect", { x: x, y: 180, width: 118, height: 110, rx: 10, fill: "#151b23", stroke: accent, "stroke-width": 2 }, cg);
        TX(cg, x + 59, 210, chain[i].t, { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        var slines = chain[i].s.split("\n");
        for (var j = 0; j < slines.length; j++) {
          TX(cg, x + 59, 236 + j * 20, slines[j], { "font-size": 11.5, "text-anchor": "middle" });
        }
        if (i < chain.length - 1) {
          S("path", { d: "M " + (x + 120) + " 235 l 9 0 m -4 -4 l 4 4 l -4 4", stroke: C.sub, "stroke-width": 1.6, fill: "none" }, cg);
        }
        gs1.push(cg);
      }

      /* Row 2: bootstrapping that feeds Phase II */
      var gs2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 296, y: 340, width: 372, height: 96, rx: 10, fill: "#12181f", stroke: C.orange, "stroke-width": 1.6 }, gs2);
      TX(gs2, 316, 368, "Bootstrapping (for Phase II labels):", { "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(gs2, 316, 394, "\u03b8B1 trained on PQA-A questions + artificial answers;", { "font-size": 13 });
      TX(gs2, 316, 416, "\u03b8B2 trained on PQA-L questions + expert answers.", { "font-size": 13 });
      S("path", { d: "M 482 340 l 0 -46", stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "4 4", fill: "none" }, gs2);
      TX(gs2, 500, 322, "score PQA-U; keep most-confident to match PQA-L proportions", { "font-size": 12.5, fill: C.sub });

      var gs3 = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 452, width: 860, height: 40, rx: 8, fill: "#12181f", stroke: C.line }, gs3);
      TX(gs3, 70, 478, "Cheap labels teach format, pseudo-labels widen coverage, experts teach evidence.", { "font-size": 14 });

      return { update: function (t) {
        gs1.forEach(function (c, n) { c.setAttribute("opacity", win(t, 0.04 + n * 0.07, 0.18 + n * 0.07)); });
        gs2.setAttribute("opacity", win(t, 0.5, 0.68));
        gs3.setAttribute("opacity", win(t, 0.75, 0.9));
      } };
    }
  );

  /* ================================================================
   * Scene 4 — accuracy bars on PQA-L test (reasoning-required)
   * ============================================================== */
  step(
    "Accuracy on the reasoning-required half of the PQA-L test set: baselines sit near 55, ESIM reaches 63.72, BioBERT with artificial-data fine-tuning hits 68.08 — still ~10 points below the 78.0 human ceiling.",
    "Macro-F1 follows: 52.72 best model vs 72.20 human",
    function (g) {
      head(g, "Accuracy on PQA-L test (reasoning-required)");

      S("line", { x1: 50, y1: 450, x2: 910, y2: 450, stroke: C.line, "stroke-width": 1.5 }, g);

      var bars = [
        { n: "Majority", v: 55.20, c: C.grey },
        { n: "Shallow", v: 53.50, c: C.grey },
        { n: "BiLSTM", v: 59.82, c: C.blue },
        { n: "ESIM\n+BioELMo", v: 63.72, c: C.blue },
        { n: "BioBERT", v: 67.66, c: C.blue },
        { n: "BioBERT\n+A.S.", v: 68.08, c: C.teal },
        { n: "Human", v: 78.00, c: C.orange }
      ];
      var pitch = 110, bw = 62, base = 450;
      var parts = [];
      for (var i = 0; i < bars.length; i++) {
        var bg = S("g", { opacity: 0 }, g);
        var cx = 50 + i * pitch + (pitch - bw) / 2;
        var full = (bars[i].v - 40) / 40 * 270;
        var rect = S("rect", { x: cx, y: base, width: bw, height: 0, rx: 4, fill: bars[i].c }, bg);
        var val = TX(bg, cx + bw / 2, base - 8, bars[i].v.toFixed(2), { "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
        var nlines = bars[i].n.split("\n");
        for (var j = 0; j < nlines.length; j++) {
          TX(bg, cx + bw / 2, 472 + j * 16, nlines[j], { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
        }
        parts.push({ g: bg, rect: rect, val: val, full: full, cx: cx, bw: bw, base: base });
      }
      /* human ceiling line */
      var ceil = S("g", { opacity: 0 }, g);
      var cy = base - (78.0 - 40) / 40 * 270;
      S("line", { x1: 50, y1: cy, x2: 910, y2: cy, stroke: C.orange, "stroke-width": 1.4, "stroke-dasharray": "6 5" }, ceil);
      TX(ceil, 848, cy - 8, "human 78.0", { "font-size": 12.5, fill: C.orange });

      return { update: function (t) {
        parts.forEach(function (p, i) {
          p.g.setAttribute("opacity", win(t, 0.05 + i * 0.08, 0.18 + i * 0.08));
          var grow = clamp((t - (0.05 + i * 0.08)) * 4, 0, 1);
          var h = ease(grow) * p.full;
          p.rect.setAttribute("y", p.base - h);
          p.rect.setAttribute("height", h);
          p.val.setAttribute("y", p.base - h - 8);
          p.val.setAttribute("opacity", grow);
        });
        ceil.setAttribute("opacity", win(t, 0.75, 0.9));
      } };
    }
  );

  /* ================================================================
   * Scene 5 — headline
   * ============================================================== */
  step(
    "The takeaway: 211k cheap labels plus pseudo-labeling plus 1k expert examples get biomedical QA to 68.08% accuracy — 28 of 40 BioBERT+A.S. improvements were statistically significant, but reasoning-required questions still trail humans by ~10 points.",
    "PubMedQA: cheap labels + pseudo-labels + 1k expert examples = biomedical QA benchmark",
    function (g) {
      head(g, "The headline: a benchmark you can build from three label budgets");

      var big = S("g", { opacity: 0 }, g);
      TX(big, 120, 240, "68.08", { "font-size": 64, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(big, 120, 272, "BioBERT + A.S. accuracy", { "font-size": 15, "text-anchor": "middle" });
      TX(big, 480, 240, "78.0", { "font-size": 64, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(big, 480, 272, "human accuracy (reasoning-required)", { "font-size": 15, "text-anchor": "middle" });
      var gap = S("g", { opacity: 0 }, g);
      S("rect", { x: 240, y: 190, width: 130, height: 40, rx: 20, fill: "#151b23", stroke: C.red }, gap);
      TX(gap, 305, 217, "\u2248 10-pt gap", { "font-size": 17, "font-weight": 700, fill: C.red, "text-anchor": "middle" });

      var facts = [
        "28 of 40 BioBERT+A.S. improvements over baselines were statistically significant",
        "PQA-A \u00d7211.3k + PQA-U \u00d761.2k + PQA-L \u00d71k: the recipe, reusable for new QA tasks",
        "Long answers: reasoning-required items stay far below human — evidence-based QA is open"
      ];
      var fg = [];
      for (var i = 0; i < facts.length; i++) {
        var f = S("g", { opacity: 0 }, g);
        S("rect", { x: 50, y: 316 + i * 54, width: 860, height: 44, rx: 8, fill: "#12181f", stroke: C.line }, f);
        TX(f, 72, 344 + i * 54, facts[i], { "font-size": 15 });
        fg.push(f);
      }

      return { update: function (t) {
        big.setAttribute("opacity", win(t, 0.05, 0.25));
        gap.setAttribute("opacity", win(t, 0.3, 0.5));
        fg.forEach(function (c, n) { c.setAttribute("opacity", win(t, 0.4 + n * 0.12, 0.58 + n * 0.12)); });
      } };
    }
  );

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) { try { el._pwaDestroy(); } catch (e) {} }
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "PubMedQA: Biomedical Research Question Answering", { fill: C.ink, "font-size": 26, "font-weight": 800 });
    TX(svg, 40, 84, "Jin · Dhingra · Liu · Cohen · Lu — EMNLP 2019 · yes/no/maybe QA trained on 3 label budgets", { "font-size": 16 });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, st: st, api: api };
    });

    /* controls */
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#11161d;border-top:1px solid " + C.line + ";font:14px/1.4 system-ui,sans-serif;color:" + C.sub + "}" +
      ".pwa-ctl button{min-height:44px;padding:8px 16px;border-radius:8px;border:1px solid " + C.line + ";background:#1a222c;color:" + C.ink + ";font-size:14px;cursor:pointer}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;border-color:#3b82f6;color:#fff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;border-color:#2dd4bf;color:#04211a}" +
      ".pwa-ctl .pwa-cap{flex:1 1 240px;min-width:0}" +
      ".pwa-ctl .pwa-ind{white-space:nowrap;color:" + C.dim + "}";
    document.head.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.innerHTML =
      '<button class="pwa-nav" type="button">◀ Prev</button>' +
      '<button class="pwa-play" type="button">Pause</button>' +
      '<button class="pwa-nav" type="button">Next ▶</button>' +
      '<div class="pwa-cap"></div><div class="pwa-ind"></div>';
    root.appendChild(bar);
    var bPrev = bar.children[0], bPlay = bar.children[1], bNext = bar.children[2];
    var capTx = bar.querySelector(".pwa-cap"), indTx = bar.querySelector(".pwa-ind");

    var qs = new URLSearchParams(location.search);
    var q = parseInt(qs.get("step"), 10);
    var idx = (!isNaN(q) && q >= 1 && q <= scenes.length) ? q - 1 : 0;
    var t = 1, playing = false, last = 0, raf = 0;
    if (!isNaN(q)) playing = false;
    else if (!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? null : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPlay.addEventListener("click", function () {
      playing = !playing; last = 0;
      bPlay.textContent = playing ? "Pause" : "Play";
    });
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 1; render(); });

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (style.parentNode) style.parentNode.removeChild(style);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();