/* QASPER: A Dataset of Information-Seeking Questions and Answers Anchored in Research Papers (NAACL 2021)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dasigi-naacl2021.js"></script>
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
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* rounded chip with centered label */
  function chip(g, cx, cy, w, h, label, col, fs) {
    var grp = S("g", null, g);
    S("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: h / 2,
      fill: "none", stroke: col, "stroke-width": 1.6 }, grp);
    TX(grp, cx, cy + (fs || 14) * 0.36, label, { "font-size": fs || 14, fill: col,
      "text-anchor": "middle", "font-weight": "600" });
    return grp;
  }

  /* panel with title inside a rounded rect */
  function panel(g, x, y, w, h, title, col) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22",
      stroke: col, "stroke-width": 1.6 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": "700",
      fill: col, "text-anchor": "middle" });
    return grp;
  }

  /* arrow with marker */
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var a = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim,
      "stroke-width": 2.2, "marker-end": "url(#pwaArr)" }, g);
    if (dash) a.setAttribute("stroke-dasharray", dash);
    return a;
  }

  /* horizontal bar; width animates via set(frac) */
  function hbar(g, x, y, wFull, h, col) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 4, fill: col }, g);
    return { el: r, set: function (frac) { r.setAttribute("width", Math.max(0, wFull * clamp(frac, 0, 1))); } };
  }

  /* ---------- Step 1: decoupled question writing ---------- */
  step("Writers see only the title and abstract, so every question is a genuine \u201CI want to know\u201D follow-up; the answer hides somewhere in the full paper - or does not exist.",
    "1,585 NLP papers, 5,049 questions; writers are NLP grad students and freelancers (~US$25/hr), title + abstract only.",
    function (g) {
      heading(g, "Questions written by readers who have NOT read the paper");
      var sees = panel(g, 50, 150, 270, 160, "writer sees ONLY", C.blue);
      TX(sees, 185, 204, "paper title", { "font-size": 14, "font-weight": "600", fill: C.ink, "text-anchor": "middle" });
      TX(sees, 185, 228, "abstract", { "font-size": 14, "font-weight": "600", fill: C.ink, "text-anchor": "middle" });
      for (var i = 0; i < 3; i++) S("line", { x1: 90, y1: 246 + i * 13, x2: 280, y2: 246 + i * 13, stroke: C.line, "stroke-width": 3 }, sees);
      var hid = chip(sees, 185, 292, 220, 28, "everything else: hidden", C.dim, 12);
      var a1 = arrow(g, 324, 230, 354, 230, C.dim);
      var q = panel(g, 358, 150, 250, 160, "the question", C.orange);
      TX(q, 483, 210, "\u201CWhich retrieval system did", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" });
      TX(q, 483, 230, "the baselines use?\u201D", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" });
      var qtag = chip(q, 483, 274, 214, 28, "information-seeking follow-up", C.orange, 11.5);
      var a2 = arrow(g, 612, 230, 642, 230, C.dim);
      var ans = panel(g, 646, 150, 264, 160, "the answer lives in\u2026", C.line);
      TX(ans, 778, 206, "experiments \u00B7 tables \u00B7 appendix", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(ans, 778, 228, "often across many paragraphs", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var un = chip(ans, 778, 274, 234, 28, "10.2% have no answer at all", C.red, 12);
      var s1 = chip(g, 190, 372, 230, 38, "1,585 papers", C.teal, 13.5);
      var s2 = chip(g, 480, 372, 240, 38, "5,049 questions", C.teal, 13.5);
      var s3 = chip(g, 772, 372, 244, 38, "66.7% paper-specific", C.teal, 13.5);
      var note = TX(g, 480, 444, "Decoupling writing from answering keeps questions honest - no answer-first shortcuts.",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      return { update: function (t) {
        sees.setAttribute("opacity", seg(t, 0, 0.16));
        hid.setAttribute("opacity", seg(t, 0.1, 0.22));
        a1.setAttribute("opacity", seg(t, 0.18, 0.28));
        q.setAttribute("opacity", seg(t, 0.24, 0.4));
        qtag.setAttribute("opacity", seg(t, 0.36, 0.46));
        a2.setAttribute("opacity", seg(t, 0.42, 0.52));
        ans.setAttribute("opacity", seg(t, 0.48, 0.62));
        un.setAttribute("opacity", seg(t, 0.6, 0.7));
        s1.setAttribute("opacity", seg(t, 0.7, 0.78));
        s2.setAttribute("opacity", seg(t, 0.74, 0.82));
        s3.setAttribute("opacity", seg(t, 0.78, 0.86));
        note.setAttribute("opacity", seg(t, 0.84, 0.96));
      } };
    });

  /* ---------- Step 2: answers + evidence by full-paper annotators ---------- */
  step("Separate answerers read the whole paper: half the answers are extractive spans, a quarter must be synthesized, and the rest are yes/no or honest refusals; every answer is anchored to evidence.",
    "Answers: extractive 51.8%, abstractive 24.2%, yes/no 13.9%, unanswerable 10.2%.",
    function (g) {
      heading(g, "Separate annotators read the FULL paper to answer and cite");
      var who = panel(g, 50, 160, 250, 150, "answerer", C.blue);
      TX(who, 175, 214, "reads the FULL paper", { "font-size": 14, "font-weight": "600", fill: C.ink, "text-anchor": "middle" });
      TX(who, 175, 240, "writes answer + evidence", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(who, 175, 264, "44% get 2+ annotators", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(who, 175, 286, "avg 1.6 answers each", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var a1 = arrow(g, 304, 235, 354, 235, C.dim);
      TX(g, 380, 196, "answer types (share of 5,049 questions)", { "font-size": 13, fill: C.dim });
      var rows = [
        ["extractive span", 51.8, C.teal],
        ["abstractive (written)", 24.2, C.orange],
        ["yes / no", 13.9, C.blue],
        ["unanswerable", 10.2, C.red]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 240 + i * 56, r = rows[i];
        TX(g, 380, y, r[0], { "font-size": 14, "font-weight": "600", fill: C.ink });
        var b = hbar(g, 620, y - 16, 240, 20, r[2]);
        var v = TX(g, 620 + 240 * (r[1] / 60) + 10, y, r[1] + "%", { "font-size": 14, "font-weight": "700", fill: r[2] });
        bars.push({ b: b, v: v, p: r[1], t0: 0.12 + i * 0.1 });
      }
      var e1 = chip(g, 230, 448, 280, 34, "evidence in text: 81.6%", C.teal, 13);
      var e2 = chip(g, 515, 448, 270, 34, "in table / figure: 11.6%", C.teal, 13);
      var e3 = chip(g, 795, 448, 230, 34, "none: 12.8%", C.teal, 13);
      return { update: function (t) {
        who.setAttribute("opacity", seg(t, 0, 0.14));
        a1.setAttribute("opacity", seg(t, 0.1, 0.2));
        for (var i = 0; i < bars.length; i++) {
          var r = bars[i], f = seg(t, r.t0, r.t0 + 0.14);
          r.b.set(r.p / 60 * f);
          r.v.setAttribute("opacity", f);
        }
        e1.setAttribute("opacity", seg(t, 0.6, 0.7));
        e2.setAttribute("opacity", seg(t, 0.64, 0.74));
        e3.setAttribute("opacity", seg(t, 0.68, 0.78));
      } };
    });

  /* ---------- Step 3: the task setup ---------- */
  step("The benchmark task: feed the question plus as much of the paper as you like to a long-context model; it must answer, abstain when there is no answer, and optionally point at the evidence paragraphs.",
    "LED = Longformer Encoder-Decoder; the whole paper fits in ONE input. Evidence prediction is scored separately from answering.",
    function (g) {
      heading(g, "Feed the question + paper; answer, abstain, and cite");
      var ins = [
        chip(g, 170, 180, 230, 40, "question only", C.blue, 13),
        chip(g, 170, 232, 230, 40, "question + abstract", C.blue, 13),
        chip(g, 170, 284, 230, 40, "question + intro", C.blue, 13),
        chip(g, 170, 336, 230, 40, "question + full text", C.teal, 13)
      ];
      var a1 = arrow(g, 290, 265, 414, 265, C.dim);
      var led = panel(g, 418, 190, 244, 150, "LED", C.line);
      TX(led, 540, 244, "long-context encoder-decoder", { "font-size": 13, "font-weight": "600", fill: C.ink, "text-anchor": "middle" });
      TX(led, 540, 268, "entire paper as ONE input", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var a2 = arrow(g, 666, 265, 688, 265, C.dim);
      var out = panel(g, 692, 170, 228, 190, "outputs", C.teal);
      TX(out, 806, 228, "answer span (51.8%)", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
      TX(out, 806, 256, "yes / no (13.9%)", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
      TX(out, 806, 284, "\u201Cunanswerable\u201D (10.2%)", { "font-size": 12.5, fill: C.red, "text-anchor": "middle" });
      TX(out, 806, 318, "evidence paragraphs", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(out, 806, 338, "(optional scaffolding)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var m1 = chip(g, 250, 424, 240, 38, "scored: Answer-F1", C.orange, 13);
      var m2 = chip(g, 560, 424, 260, 38, "scored: Evidence-F1", C.orange, 13);
      var note = TX(g, 480, 470, "Finding the evidence and writing the answer are two different skills.",
        { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      return { update: function (t) {
        for (var i = 0; i < ins.length; i++) ins[i].setAttribute("opacity", seg(t, 0.04 * i, 0.1 + 0.04 * i));
        a1.setAttribute("opacity", seg(t, 0.24, 0.34));
        led.setAttribute("opacity", seg(t, 0.3, 0.44));
        a2.setAttribute("opacity", seg(t, 0.46, 0.54));
        out.setAttribute("opacity", seg(t, 0.5, 0.66));
        m1.setAttribute("opacity", seg(t, 0.68, 0.78));
        m2.setAttribute("opacity", seg(t, 0.72, 0.82));
        note.setAttribute("opacity", seg(t, 0.84, 0.96));
      } };
    });

  /* ---------- Step 4: results - full text helps, humans still ahead ---------- */
  step("Full text is worth +9.5 Answer-F1 over the best shortcut input, and evidence scaffolding adds a bit more - but humans score 60.9, so most of the gap is still open.",
    "Test Answer-F1 (LED-base): Q+abstract 22.30, Q+full 32.80, +evidence scaffolding 33.63; human lower bound 60.92.",
    function (g) {
      heading(g, "Full text wins - humans are still far ahead");
      var rows = [
        ["Q + abstract", 22.30, C.blue],
        ["Q + full text", 32.80, C.blue],
        ["Q + full, w/ evidence scaff.", 33.63, C.orange],
        ["human lower bound", 60.92, C.teal]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 230 + i * 60, r = rows[i];
        TX(g, 90, y, r[0], { "font-size": 14, "font-weight": "600", fill: C.ink });
        var b = hbar(g, 360, y - 16, 420, 20, r[2]);
        var v = TX(g, 360 + 420 * (r[1] / 70) + 12, y, r[1].toFixed(2), { "font-size": 14, "font-weight": "700", fill: r[2] });
        bars.push({ b: b, v: v, p: r[1], t0: 0.1 + i * 0.14 });
      }
      var d = TX(g, 480, 452, "Full text: +9.5 Answer-F1 over the best heuristic input. Evidence-F1 (test): LED-large 39.37 vs human 71.62.",
        { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      return { update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var r = bars[i], f = seg(t, r.t0, r.t0 + 0.16);
          r.b.set(r.p / 70 * f);
          r.v.setAttribute("opacity", f);
        }
        d.setAttribute("opacity", seg(t, 0.72, 0.86));
      } };
    });

  /* ---------- Step 5: gold evidence + error analysis ---------- */
  step("Hand the model the gold evidence paragraphs and Overall F1 jumps up to 61.39 - so the bottleneck is finding evidence, not writing answers. Hand-audited errors: wrong refusals, missing domain knowledge, vague answers.",
    "Gold-evidence Overall F1 (test): LED-base 44.96, T5-large 60.03, UnifiedQA-large 61.39.",
    function (g) {
      heading(g, "Gold evidence lifts scores; the errors show what is missing");
      TX(g, 70, 180, "Overall F1, gold evidence given (test)", { "font-size": 13, fill: C.dim });
      var lrows = [
        ["LED-base", 44.96, C.blue],
        ["T5-large", 60.03, C.orange],
        ["UnifiedQA-large", 61.39, C.teal]
      ];
      var lb = [];
      for (var i = 0; i < lrows.length; i++) {
        var y = 206 + i * 56, r = lrows[i];
        TX(g, 70, y, r[0], { "font-size": 13.5, "font-weight": "600", fill: C.ink });
        var b = hbar(g, 70, y + 8, 300, 18, r[2]);
        var v = TX(g, 70 + 300 * (r[1] / 70) + 8, y + 22, r[1].toFixed(2), { "font-size": 13, "font-weight": "700", fill: r[2] });
        lb.push({ b: b, v: v, p: r[1], t0: 0.1 + i * 0.1 });
      }
      var c0 = chip(g, 210, 402, 280, 36, "best without gold: 33.63", C.dim, 12.5);
      var ep = panel(g, 500, 160, 420, 210, "top errors among hard questions", C.red);
      var erows = [
        ["predicts unanswerable wrongly", 34.5, C.red],
        ["lacks domain knowledge", 23.6, C.orange],
        ["uninformative answer", 20.0, C.blue]
      ];
      var eb = [];
      for (var j = 0; j < erows.length; j++) {
        var ey = 216 + j * 52, er = erows[j];
        TX(ep, 520, ey, er[0], { "font-size": 12.5, fill: C.sub });
        var b2 = hbar(ep, 520, ey + 8, 340, 16, er[2]);
        var v2 = TX(ep, 520 + 340 * (er[1] / 40) + 8, ey + 21, er[1] + "%", { "font-size": 12.5, "font-weight": "700", fill: er[2] });
        eb.push({ b: b2, v: v2, p: er[1], t0: 0.56 + j * 0.08 });
      }
      var note = TX(g, 480, 452, "55 low-F1 test questions hand-audited; model spans averaged 9.5 words shorter than the gold answer.",
        { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      return { update: function (t) {
        for (var i = 0; i < lb.length; i++) {
          var r = lb[i], f = seg(t, r.t0, r.t0 + 0.14);
          r.b.set(r.p / 70 * f);
          r.v.setAttribute("opacity", f);
        }
        c0.setAttribute("opacity", seg(t, 0.44, 0.54));
        ep.setAttribute("opacity", seg(t, 0.5, 0.62));
        for (var j = 0; j < eb.length; j++) {
          var r2 = eb[j], f2 = seg(t, r2.t0, r2.t0 + 0.12);
          r2.b.set(r2.p / 40 * f2);
          r2.v.setAttribute("opacity", f2);
        }
        note.setAttribute("opacity", seg(t, 0.84, 0.96));
      } };
    });

  /* ---------- mount ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", null, svg);
    var mk = S("marker", { id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5,
      markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);

    TX(svg, 40, 54, "QASPER: Information-Seeking QA over Research Papers", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Dasigi et al., NAACL 2021 - 5,049 questions on 1,585 papers; best model 33.6 vs human 60.9 Answer-F1.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.12)}" +
      ".pwa-ctl button:active{filter:brightness(.92)}" +
      ".pwa-ctl button:focus-visible{outline:2px solid #5aa7f0;outline-offset:2px}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(style);

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);

    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.type = "button"; b.className = cls; b.textContent = label;
      if (title) b.title = title;
      ctl.appendChild(b);
      return b;
    }
    var bPrev = btn("\u25C0 Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next \u25B6", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;";
    ctl.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";margin-left:auto;white-space:nowrap;";
    ctl.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;

    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { var n = parseInt(q, 10); if (n >= 1 && n <= scenes.length) { idx = n - 1; t = 1; playing = false; } }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1; playing = false;
    }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }

    function tick(ts) {
      if (last === null) last = ts;
      var dt = Math.min(64, ts - last);
      last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }

    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; if (playing && t >= 1) t = 0; render(); });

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