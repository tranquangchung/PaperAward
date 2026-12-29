/* rethinking-demonstrations-emnlp2022 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/rethinking-demonstrations-emnlp2022.js"></script>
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
   * Scene 1 — the prompt everyone uses, and the taken-for-granted claim
   * ============================================================== */
  step(
    "In-context learning puts k demonstrations — input, label, input, label — in the prompt before the test input. The taken-for-granted claim: the correct labels teach the model the input\u2013label mapping.",
    "Setup: 12 models \u00d7 26 datasets \u2014 do the labels really need to be right?",
    function (g) {
      head(g, "The prompt: k demonstrations, then the test input");

      /* prompt card */
      var pc = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 180, width: 460, height: 268, rx: 12, fill: "#151b23", stroke: C.line }, pc);
      TX(pc, 72, 210, "prompt to the frozen model", { "font-size": 13.5, fill: C.dim });
      var rows = [
        ["Input: This movie was great!", C.sub],
        ["Sentiment: positive", C.teal],
        ["Input: A waste of two hours", C.sub],
        ["Sentiment: negative", C.red],
        ["\u2026  (k = 16 demonstrations total)", C.dim]
      ];
      for (var i = 0; i < rows.length; i++) {
        TX(pc, 72, 246 + i * 30, rows[i][0], Object.assign({}, mono(""), { "font-size": 15.5, fill: rows[i][1] }));
      }
      S("line", { x1: 72, y1: 388, x2: 488, y2: 388, stroke: C.line }, pc);
      TX(pc, 72, 418, "Input: Another fine performance", Object.assign({}, mono(""), { "font-size": 15.5 }));
      TX(pc, 372, 418, "Sentiment:", Object.assign({}, mono(""), { "font-size": 15.5, fill: C.dim }));
      TX(pc, 472, 418, "?", Object.assign({}, mono(""), { "font-size": 15.5, fill: C.orange, "font-weight": 700 }));

      /* right: the assumption */
      var as = S("g", { opacity: 0 }, g);
      S("rect", { x: 550, y: 180, width: 360, height: 120, rx: 12, fill: "#12181f", stroke: C.blue, "stroke-width": 2 }, as);
      TX(as, 572, 210, "the taken-for-granted story", { "font-size": 13.5, fill: C.dim });
      TX(as, 572, 240, "demonstrations act like", { "font-size": 15 });
      TX(as, 572, 262, "few-shot training examples:", { "font-size": 15 });
      TX(as, 572, 286, "correct labels \u2192 model learns the mapping", { "font-size": 14.5, fill: C.blue });

      var qm = S("g", { opacity: 0 }, g);
      S("rect", { x: 550, y: 322, width: 360, height: 126, rx: 12, fill: "#12181f", stroke: C.orange, "stroke-width": 2 }, qm);
      TX(qm, 572, 352, "the test of that story", { "font-size": 13.5, fill: C.dim });
      TX(qm, 572, 384, "Replace the gold labels with", { "font-size": 15 });
      TX(qm, 572, 406, "random ones from the label set.", { "font-size": 15 });
      TX(qm, 572, 434, "Does accuracy survive?", { "font-size": 15, "font-weight": 700, fill: C.orange });

      return { update: function (t) {
        pc.setAttribute("opacity", win(t, 0.04, 0.22));
        as.setAttribute("opacity", win(t, 0.3, 0.5));
        qm.setAttribute("opacity", win(t, 0.58, 0.8));
      } };
    }
  );

  /* ================================================================
   * Scene 2 — random labels vs gold labels: the small gaps
   * ============================================================== */
  step(
    "Swapping gold labels for random ones from the label set costs, on average, only 1.7% on multi-choice and 2.6% on classification tasks — a 0\u20135% range across nearly all models. MetaICL drops just 0.1\u20130.9%.",
    "Mean accuracy drop, random vs gold labels (k = 16): 1.7% MC \u00b7 2.6% cls \u00b7 0.1\u20130.9% MetaICL",
    function (g) {
      head(g, "Random labels barely move accuracy");

      var cards = [
        { t: "multi-choice tasks", big: "\u22121.7%", sub: "mean absolute drop", c: C.teal },
        { t: "classification tasks", big: "\u22122.6%", sub: "mean absolute drop", c: C.blue },
        { t: "MetaICL (meta-trained)", big: "0.1\u20130.9%", sub: "drop \u2014 almost ignores labels", c: C.purple }
      ];
      var gs = [];
      for (var i = 0; i < 3; i++) {
        var cg = S("g", { opacity: 0 }, g);
        var x = 50 + i * 300;
        S("rect", { x: x, y: 185, width: 270, height: 160, rx: 12, fill: "#151b23", stroke: cards[i].c, "stroke-width": 2 }, cg);
        TX(cg, x + 22, 218, cards[i].t, { "font-size": 15.5, "font-weight": 700, fill: cards[i].c });
        TX(cg, x + 22, 278, cards[i].big, { "font-size": 42, "font-weight": 800, fill: C.ink });
        TX(cg, x + 22, 316, cards[i].sub, { "font-size": 14 });
        gs.push(cg);
      }

      var rng = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 366, width: 860, height: 44, rx: 8, fill: "#12181f", stroke: C.line }, rng);
      TX(rng, 70, 394, "Consistent over 12 models: nearly all see a 0\u20135% absolute drop when labels go random.", { "font-size": 15 });

      var out = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 424, width: 860, height: 44, rx: 8, fill: "#12181f", stroke: C.orange, "stroke-width": 1.5 }, out);
      TX(out, 70, 452, "The one big exception: financial_phrasebank with GPT-J \u2014 nearly 14% drop (Appendix C).", { "font-size": 15 });

      return { update: function (t) {
        gs.forEach(function (c, n) { c.setAttribute("opacity", win(t, 0.05 + n * 0.1, 0.24 + n * 0.1)); });
        rng.setAttribute("opacity", win(t, 0.42, 0.6));
        out.setAttribute("opacity", win(t, 0.66, 0.85));
      } };
    }
  );

  /* ================================================================
   * Scene 3 — always-incorrect labels keep nearly all the gains
   * ============================================================== */
  step(
    "Push the labels to the extreme: demonstrations that are always wrong still preserve 92% (MetaICL, classification), 100% (MetaICL, multi-choice) and 97% (GPT-J, multi-choice) of the improvement over no demonstrations.",
    "Always-wrong labels \u226b no demonstrations \u2014 the mapping is not where the gains live",
    function (g) {
      head(g, "Even always-wrong labels beat no demonstrations");

      TX(g, 300, 210, "share of the ICL improvement preserved", { "font-size": 14, fill: C.dim });
      TX(g, 300, 234, "(0% = accuracy of the no-demonstrations baseline)", { "font-size": 13, fill: C.dim });

      var rows = [
        { t: "MetaICL \u00b7 classification", v: 92, c: C.purple },
        { t: "MetaICL \u00b7 multi-choice", v: 100, c: C.purple },
        { t: "GPT-J \u00b7 multi-choice", v: 97, c: C.blue }
      ];
      var bars = [];
      for (var i = 0; i < 3; i++) {
        var rg = S("g", { opacity: 0 }, g);
        var y = 258 + i * 62;
        TX(rg, 50, y + 20, rows[i].t, { "font-size": 15 });
        S("rect", { x: 300, y: y, width: 520, height: 30, rx: 6, fill: "#12181f", stroke: C.line }, rg);
        var bar = S("rect", { x: 300, y: y, width: 0, height: 30, rx: 6, fill: rows[i].c, opacity: 0.9 }, rg);
        var lab = TX(rg, 838, y + 21, "", { "font-size": 16, "font-weight": 700, fill: rows[i].c });
        bars.push({ g: rg, bar: bar, lab: lab, v: rows[i].v });
      }

      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 452, width: 860, height: 36, rx: 8, fill: "#12181f", stroke: C.line }, note);
      TX(note, 70, 476, "GPT-J classification is the exception: ~10% drop with always-wrong labels \u2014 yet still far above zero-shot.", { "font-size": 14.5 });

      return { update: function (t) {
        bars.forEach(function (b, n) {
          var a = 0.08 + n * 0.14;
          b.g.setAttribute("opacity", win(t, a, a + 0.16));
          var p = win(t, a + 0.05, a + 0.38);
          b.bar.setAttribute("width", 520 * (b.v / 100) * p);
          b.lab.textContent = Math.round(b.v * p) + "%";
        });
        note.setAttribute("opacity", win(t, 0.62, 0.82));
      } };
    }
  );

  /* ================================================================
   * Scene 4 — four aspects of the demonstrations (Figure 7)
   * ============================================================== */
  step(
    "A demonstration carries four separable aspects. Format matters most: keep the right format and random sentences with a random label set retain 95% (classification) / 82% (multi-choice) of the gains. The input distribution matters too — out-of-distribution inputs cost 3\u201316%.",
    "Four aspects: format \u00b7 input distribution \u00b7 label space \u00b7 demonstrations count",
    function (g) {
      head(g, "Four aspects \u2014 and which ones actually carry the gains");

      var cards = [
        { t: "format", l: ["keep the template, swap everything else:", "random sentences + label set \u2192", "95% (cls) / 82% (MC) retained"], c: C.teal, big: "95 / 82%" },
        { t: "input distribution", l: ["out-of-distribution inputs hurt:", "3\u201316% absolute drop; direct models", "also need in-distribution label space"], c: C.blue, big: "3\u201316%" },
        { t: "label space", l: ["direct models condition on the label set:", "random English words instead cost", "5\u201316%; channel models: only 0\u20132%"], c: C.purple, big: "5\u201316%" },
        { t: "count", l: ["k = 4\u202616 changes little:", "gaps of 0.8\u20131.6%; one 4.4% outlier", "at k = 4 (GPT-3 classification)"], c: C.orange, big: "0.8\u20131.6%" }
      ];
      var gs = [];
      for (var i = 0; i < 4; i++) {
        var cg = S("g", { opacity: 0 }, g);
        var x = 50 + (i % 2) * 445, y = 178 + Math.floor(i / 2) * 152;
        S("rect", { x: x, y: y, width: 415, height: 138, rx: 12, fill: "#151b23", stroke: cards[i].c, "stroke-width": 1.8 }, cg);
        TX(cg, x + 20, y + 30, cards[i].t, { "font-size": 16.5, "font-weight": 700, fill: cards[i].c });
        TX(cg, x + 250, y + 32, cards[i].big, { "font-size": 21, "font-weight": 800, fill: C.ink });
        for (var j = 0; j < cards[i].l.length; j++) {
          TX(cg, x + 20, y + 62 + j * 26, cards[i].l[j], { "font-size": 13.5 });
        }
        gs.push(cg);
      }

      return { update: function (t) {
        gs.forEach(function (c, n) { c.setAttribute("opacity", win(t, 0.05 + n * 0.11, 0.24 + n * 0.11)); });
      } };
    }
  );

  /* ================================================================
   * Scene 5 — format is the workhorse: random text + random labels
   * ============================================================== */
  step(
    "The punchline experiment: sample random sentences from a corpus (61,569-word dictionary) and pair them with a randomly drawn label set, keeping only the format \u2014 still 95% (classification) and 82% (multi-choice) of the gold-label gains. Meta-training with an ICL objective magnifies the trend.",
    "Format-only demonstrations keep 95% / 82% of the gains \u2014 MetaICL even more so",
    function (g) {
      head(g, "Keep the format, throw away the meaning");

      /* three ingredient chips */
      var ing = [
        { t: "random sentences", s: "from a 61,569-word corpus", c: C.blue },
        { t: "random label set", s: "one label drawn per example", c: C.purple },
        { t: "the format", s: "Input\u2026Sentiment\u2026 layout kept", c: C.teal }
      ];
      var gs = [];
      for (var i = 0; i < 3; i++) {
        var cg = S("g", { opacity: 0 }, g);
        var x = 50 + i * 300;
        S("rect", { x: x, y: 190, width: 270, height: 96, rx: 12, fill: "#151b23", stroke: ing[i].c, "stroke-width": 2 }, cg);
        TX(cg, x + 20, 222, ing[i].t, { "font-size": 16.5, "font-weight": 700, fill: ing[i].c });
        TX(cg, x + 20, 252, ing[i].s, { "font-size": 13.5 });
        if (i < 2) TX(g, x + 281, 244, "+", { "font-size": 26, "font-weight": 700, fill: C.dim });
        gs.push(cg);
      }

      /* arrow + result */
      var ar = S("g", { opacity: 0 }, g);
      S("line", { x1: 480, y1: 300, x2: 480, y2: 336, stroke: C.dim, "stroke-width": 2 }, ar);
      S("polygon", { points: "470,334 490,334 480,350", fill: C.dim }, ar);

      var res = S("g", { opacity: 0 }, g);
      S("rect", { x: 150, y: 356, width: 660, height: 78, rx: 12, fill: "#12181f", stroke: C.teal, "stroke-width": 2 }, res);
      TX(res, 176, 388, "gains retained vs gold labels:", { "font-size": 15 });
      TX(res, 176, 420, "95%", { "font-size": 26, "font-weight": 800, fill: C.teal });
      TX(res, 244, 420, "classification", { "font-size": 14.5 });
      TX(res, 430, 420, "82%", { "font-size": 26, "font-weight": 800, fill: C.teal });
      TX(res, 498, 420, "multi-choice", { "font-size": 14.5 });

      var meta = S("g", { opacity: 0 }, g);
      TX(meta, 50, 470, "Meta-trained models lean on this even harder \u2014 Direct MetaICL: nearly zero influence of the input\u2013label mapping.", { "font-size": 14.5, fill: C.purple });

      return { update: function (t) {
        gs.forEach(function (c, n) { c.setAttribute("opacity", win(t, 0.05 + n * 0.1, 0.22 + n * 0.1)); });
        ar.setAttribute("opacity", win(t, 0.4, 0.52));
        res.setAttribute("opacity", win(t, 0.5, 0.68));
        meta.setAttribute("opacity", win(t, 0.74, 0.9));
      } };
    }
  );

  /* ================================================================
   * Scene 6 — headline
   * ============================================================== */
  step(
    "Headline: random labels are as good as gold ones. Demonstrations work mostly by showing the format and the distribution of the input text — not by teaching correct input\u2013label mappings.",
    "Rethinking ICL: format + input distribution \u2248 gold labels",
    function (g) {
      head(g, "What in-context learning actually uses");

      var big = S("g", { opacity: 0 }, g);
      TX(big, 480, 232, "random labels \u2248 gold labels", { "text-anchor": "middle", "font-size": 40, "font-weight": 800, fill: C.ink });
      TX(big, 480, 268, "across 12 models, 26 datasets, 6 task categories", { "text-anchor": "middle", "font-size": 15.5, fill: C.dim });

      var pts = [
        { n: "1", t: "Mapping is not the point", l: ["random or always-wrong labels", "keep 92\u2013100% of the gains"], c: C.teal },
        { n: "2", t: "Format carries most of it", l: ["format-only prompts retain", "95% / 82% of the improvement"], c: C.blue },
        { n: "3", t: "Input distribution matters", l: ["OOD inputs cost 3\u201316%; the label", "space matters for direct models"], c: C.purple }
      ];
      var gs = [];
      for (var i = 0; i < 3; i++) {
        var cg = S("g", { opacity: 0 }, g);
        var x = 50 + i * 300;
        S("rect", { x: x, y: 306, width: 270, height: 140, rx: 12, fill: "#151b23", stroke: pts[i].c, "stroke-width": 1.8 }, cg);
        S("circle", { cx: x + 30, cy: 340, r: 14, fill: pts[i].c, opacity: 0.18 }, cg);
        TX(cg, x + 30, 345, pts[i].n, { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: pts[i].c });
        TX(cg, x + 52, 345, pts[i].t, { "font-size": 13.5, "font-weight": 700, fill: C.ink });
        for (var j = 0; j < pts[i].l.length; j++) {
          TX(cg, x + 20, 384 + j * 22, pts[i].l[j], { "font-size": 13 });
        }
        gs.push(cg);
      }

      var bot = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 462, width: 860, height: 30, rx: 8, fill: "#12181f", stroke: C.line }, bot);
      TX(bot, 70, 483, "Meta-training with an ICL objective amplifies it: MetaICL barely notices the labels (0.1\u20130.9%).", { "font-size": 14 });

      return { update: function (t) {
        big.setAttribute("opacity", win(t, 0.04, 0.24));
        gs.forEach(function (c, n) { c.setAttribute("opacity", win(t, 0.3 + n * 0.12, 0.5 + n * 0.12)); });
        bot.setAttribute("opacity", win(t, 0.72, 0.9));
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
    TX(svg, 40, 54, "Rethinking the Role of Demonstrations", { fill: C.ink, "font-size": 26, "font-weight": 800 });
    TX(svg, 40, 84, "Min \u00b7 Lyu \u00b7 Holtzman \u00b7 Artetxe \u00b7 Lewis \u00b7 Hajishirzi \u00b7 Zettlemoyer — EMNLP 2022 · what makes ICL work?", { "font-size": 16 });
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