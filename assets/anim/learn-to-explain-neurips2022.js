/* ScienceQA (NeurIPS 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/learn-to-explain-neurips2022.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, g);
    return ln;
  }
  function box(g, x, y, w, h, str, color, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
    return r;
  }

  /* ---------- scene 1: one ScienceQA example, four supervisory signals ---------- */
  step("A ScienceQA example is more than a question: it carries options, a text or image context, the correct answer — and a BECAUSE block with a general lecture plus the specific explanation.",
    "§3 Benchmark — 21,208 questions · 26 topics · 127 categories · 379 skills",
    function (g) {
      panel(g, 220, 100, 520, 385, "ScienceQA example", C.blue);
      var rows = [];
      function row(y, str, attrs) {
        var t = TX(g, 245, y, str, attrs);
        rows.push(t);
        return t;
      }
      row(160, "Q:  Which force from the baby's hand opens", { "font-size": 15, fill: C.ink });
      row(182, "    the cabinet door?", { "font-size": 15, fill: C.ink });
      row(214, "Options:   A. pull      B. push", { "font-size": 15, fill: C.sub });
      var gimg = S("g", { opacity: 0 }, g);
      S("rect", { x: 245, y: 232, width: 56, height: 42, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 1.6 }, gimg);
      S("circle", { cx: 262, cy: 246, r: 5, fill: C.orange, opacity: 0.8 }, gimg);
      S("path", { d: "M 250 268 L 268 252 L 282 264 L 296 250 L 296 268 Z", fill: C.orange, opacity: 0.5 }, gimg);
      TX(gimg, 315, 250, "image context: photo of a baby", { "font-size": 13, fill: C.dim });
      TX(gimg, 315, 270, "at a cabinet door  (48.7% of questions)", { "font-size": 13, fill: C.dim });
      rows.push(gimg);
      row(310, "Answer:  A  (pull)", { "font-size": 17, fill: C.teal, "font-weight": 700 });
      var gbc = S("g", { opacity: 0 }, g);
      S("rect", { x: 245, y: 328, width: 470, height: 140, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.8, "stroke-dasharray": "6 4" }, gbc);
      TX(gbc, 265, 356, "BECAUSE:", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(gbc, 265, 382, "Lecture: a force can push or pull an object.", { "font-size": 14, fill: C.ink });
      TX(gbc, 265, 402, "→ general knowledge (83.9% of questions)", { "font-size": 12, fill: C.dim });
      TX(gbc, 265, 428, "Explanation: the hand applies force toward itself.", { "font-size": 14, fill: C.ink });
      TX(gbc, 265, 448, "→ why this answer, here (90.5% of questions)", { "font-size": 12, fill: C.dim });
      rows.push(gbc);
      return { update: function (t) {
        for (var i = 0; i < rows.length; i++) {
          var e = ease(clamp(t * 3 - i * 0.35, 0, 1));
          rows[i].setAttribute("opacity", e);
        }
        gbc.setAttribute("stroke-width", 1.8 + 0.8 * Math.abs(Math.sin(t * 5)));
      } };
    });

  /* ---------- scene 2: multimodal input assembly — the captioner bridge ---------- */
  step("Images never reach a text-only LLM directly: a ViT+GPT-2 captioner turns each picture into text, which is packed with the question, options and optional text context into one prompt.",
    "The captioner is lossy — fine diagram details never make it through",
    function (g) {
      var gi = S("g", { opacity: 0 }, g);
      box(gi, 70, 115, 200, 58, "Image context · 48.7%", C.orange, 15);
      var gt = S("g", { opacity: 0 }, g);
      box(gt, 380, 115, 200, 58, "Text context · 48.2%", C.blue, 15);
      var gq = S("g", { opacity: 0 }, g);
      box(gq, 690, 115, 200, 58, "Question + options", C.teal, 15);
      var gcap = S("g", { opacity: 0 }, g);
      box(gcap, 70, 225, 200, 64, "ViT + GPT-2 captioner", C.purple, 15);
      var gtxt = S("g", { opacity: 0 }, g);
      box(gtxt, 70, 330, 200, 58, "“a baby at a cabinet door”", C.sub, 12);
      var ga = S("g", { opacity: 0 }, g);
      arrow(ga, 170, 173, 170, 225, C.orange);
      arrow(ga, 170, 289, 170, 330, C.purple);
      arrow(ga, 270, 359, 380, 352, C.dim);
      arrow(ga, 480, 173, 560, 300, C.dim);
      arrow(ga, 790, 173, 760, 300, C.dim);
      var gp = S("g", { opacity: 0 }, g);
      S("rect", { x: 380, y: 300, width: 510, height: 96, rx: 12, fill: C.panel, stroke: C.teal, "stroke-width": 2 }, gp);
      TX(gp, 635, 340, "CoT prompt — text only", { "font-size": 19, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(gp, 635, 370, "GPT-3 never sees the pixels", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var st = TX(g, 480, 462, "context mix:  text 48.2%  ·  image 48.7%  ·  both 30.8%  ·  none 33.9%", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        gi.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        gt.setAttribute("opacity", ease(clamp(t * 3 - 0.3, 0, 1)));
        gq.setAttribute("opacity", ease(clamp(t * 3 - 0.6, 0, 1)));
        ga.setAttribute("opacity", ease(clamp(t * 2.4 - 1.0, 0, 1)));
        gcap.setAttribute("opacity", ease(clamp(t * 2.4 - 1.2, 0, 1)));
        gtxt.setAttribute("opacity", ease(clamp(t * 2.4 - 1.6, 0, 1)));
        gp.setAttribute("opacity", ease(clamp(t * 2.4 - 1.9, 0, 1)));
        st.setAttribute("opacity", ease(clamp(t * 2 - 1.7, 0, 1)));
      } };
    });

  /* ---------- scene 3: the 2-shot CoT prompt with BECAUSE demos ---------- */
  step("The GPT-3 prompt stacks two demonstrations, each ending \"The answer is A. BECAUSE: lecture explanation\", then the test question. The BECAUSE tail is what teaches answer-plus-reasoning.",
    "§4.2 Fig 5 — prompt = instruction + demos + test example",
    function (g) {
      var blocks = [];
      function block(y, l1, l2, tealTail) {
        var gb = S("g", { opacity: 0 }, g);
        S("rect", { x: 120, y: y, width: 720, height: 92, rx: 10, fill: C.panel, stroke: C.line }, gb);
        TX(gb, 145, y + 34, l1, { "font-size": 14, fill: C.sub });
        TX(gb, 145, y + 66, l2, { "font-size": 15, fill: tealTail ? C.teal : C.ink, "font-weight": tealTail ? 700 : 400 });
        blocks.push(gb);
        return gb;
      }
      block(110, "Demo 1:  Q₁  options₁  context₁", "The answer is A. BECAUSE:  lecture₁  explanation₁", true);
      block(214, "Demo 2:  Q₂  options₂  context₂", "The answer is B. BECAUSE:  lecture₂  explanation₂", true);
      var gt = block(318, "Test:  Qₜ  optionsₜ  contextₜ", "The answer is", false);
      var cursor = S("rect", { x: 258, y: 368, width: 11, height: 18, fill: C.teal }, gt);
      var note = TX(g, 480, 452, "2-shot is the sweet spot: QCM→ALE peaks at 2 demos, then declines", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < blocks.length; i++) {
          var e = ease(clamp(t * 2.6 - i * 0.5, 0, 1));
          blocks[i].setAttribute("opacity", e);
          blocks[i].setAttribute("transform", "translate(0," + (24 * (1 - e)) + ")");
        }
        cursor.setAttribute("opacity", t > 0.7 ? (Math.sin(t * 20) > 0 ? 1 : 0.15) : 0);
        note.setAttribute("opacity", ease(clamp(t * 2 - 1.5, 0, 1)));
      } };
    });

  /* ---------- scene 4: generation order — answer first, rationale second ---------- */
  step("Generation order is not cosmetic. Emitting the answer first and the rationale second keeps 73.6% accuracy; making the model rationalize before committing collapses it to 51.5%.",
    "Table 7 — QCM→ALE 73.6% vs QCM→ELA 51.5% (1,000 test examples)",
    function (g) {
      TX(g, 480, 118, "generation order  (QCM→ALE)", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var chips = [];
      var c1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 110, y: 140, width: 80, height: 56, rx: 9, fill: "none", stroke: C.teal, "stroke-width": 2 }, c1);
      TX(c1, 150, 175, "A.", { "font-size": 22, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      chips.push(c1);
      var a1 = S("g", { opacity: 0 }, g);
      arrow(a1, 192, 168, 213, 168, C.dim);
      chips.push(a1);
      var c2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 215, y: 140, width: 330, height: 56, rx: 9, fill: "none", stroke: C.blue, "stroke-width": 1.8 }, c2);
      TX(c2, 380, 173, "lecture: a force can push or pull an object.", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      chips.push(c2);
      var a2 = S("g", { opacity: 0 }, g);
      arrow(a2, 547, 168, 568, 168, C.dim);
      chips.push(a2);
      var c3 = S("g", { opacity: 0 }, g);
      S("rect", { x: 570, y: 140, width: 340, height: 56, rx: 9, fill: "none", stroke: C.blue, "stroke-width": 1.8 }, c3);
      TX(c3, 740, 173, "explanation: the hand pulls the door open.", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      chips.push(c3);
      var bars = [];
      var bdef = [
        { y: 280, lab: "Answer first  (QCM→ALE)", v: 73.6, col: C.teal },
        { y: 350, lab: "Rationale first  (QCM→ELA)", v: 51.5, col: C.red }
      ];
      for (var i = 0; i < 2; i++) {
        var d = bdef[i];
        TX(g, 310, d.y + 29, d.lab, { "font-size": 15, fill: C.sub, "text-anchor": "end" });
        var r = S("rect", { x: 330, y: d.y, width: 0, height: 44, rx: 7, fill: d.col, opacity: 0.85 }, g);
        var vt = TX(g, 340, d.y + 29, d.v.toFixed(1) + "%", { "font-size": 16, fill: d.col, "font-weight": 700, opacity: 0 });
        bars.push({ r: r, vt: vt, d: d, i: i });
      }
      var note = TX(g, 480, 452, "reasoning helps only after the answer is committed", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < chips.length; i++) {
          chips[i].setAttribute("opacity", ease(clamp(t * 3 - i * 0.22, 0, 1)));
        }
        for (var n = 0; n < bars.length; n++) {
          var b = bars[n];
          var e = ease(clamp(t * 2.2 - 0.6 - b.i * 0.35, 0, 1));
          var w = (b.d.v / 100) * 520 * e;
          b.r.setAttribute("width", w);
          b.vt.setAttribute("opacity", e > 0.9 ? 1 : 0);
          b.vt.setAttribute("x", 340 + w);
        }
        note.setAttribute("opacity", ease(clamp(t * 2 - 1.6, 0, 1)));
      } };
    });

  /* ---------- scene 5: the accuracy race, Random → Human ---------- */
  step("On the test split, CoT lifts both regimes — the fine-tuned UnifiedQA gains 3.99 points and prompted GPT-3 gains 1.20 — but every model still trails the 88.40% human average.",
    "Table 3 — accuracy (%) · GPT-3 (CoT) QCM→ALE is the paper's best at 75.17",
    function (g) {
      var rows = [
        { v: 39.83, lab: "Random", col: C.dim },
        { v: 61.87, lab: "VisualBERT", col: C.blue },
        { v: 70.12, lab: "UnifiedQA ft", col: C.blue },
        { v: 73.97, lab: "GPT-3 2-shot", col: C.blue },
        { v: 75.17, lab: "GPT-3 + CoT", col: C.teal },
        { v: 88.40, lab: "Human", col: C.purple }
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var d = rows[i];
        var y = 128 + i * 54;
        TX(g, 215, y + 26, d.lab, { "font-size": 15, fill: C.sub, "text-anchor": "end" });
        var r = S("rect", { x: 235, y: y, width: 0, height: 38, rx: 6, fill: d.col, opacity: d.col === C.dim ? 0.6 : 0.85 }, g);
        var vt = TX(g, 245, y + 26, d.v.toFixed(2), { "font-size": 14, fill: d.col, "font-weight": 700, opacity: 0 });
        bars.push({ r: r, vt: vt, d: d, i: i });
      }
      var note = TX(g, 480, 472, "CoT: +3.99 fine-tuned, +1.20 prompted — humans still lead by 13.2 points", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        for (var n = 0; n < bars.length; n++) {
          var b = bars[n];
          var e = ease(clamp(t * 2.0 - b.i * 0.18, 0, 1));
          var w = (b.d.v / 100) * 540 * e;
          b.r.setAttribute("width", w);
          b.vt.setAttribute("opacity", e > 0.9 ? 1 : 0);
          b.vt.setAttribute("x", 245 + w);
        }
        note.setAttribute("opacity", ease(clamp(t * 2 - 1.4, 0, 1)));
      } };
    });

  /* ---------- scene 6: the oracle — gold rationales nearly close the gap ---------- */
  step("The decisive analysis: feed GPT-3 the gold lecture and explanation instead of its own and accuracy jumps from 75.17% to 94.13%. The human gap is mostly missing knowledge, not missing reasoning format.",
    "Table 6 — upper bound of GPT-3 (CoT): gold rationale = +18.96 points",
    function (g) {
      var gl = S("g", { opacity: 0 }, g);
      S("rect", { x: 90, y: 130, width: 340, height: 180, rx: 12, fill: C.panel, stroke: C.line }, gl);
      TX(gl, 260, 172, "model's own rationale", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(gl, 260, 244, "75.17%", { "font-size": 44, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(gl, 260, 282, "QCM→ALE", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var gr = S("g", { opacity: 0 }, g);
      S("rect", { x: 530, y: 130, width: 340, height: 180, rx: 12, fill: C.panel, stroke: C.teal, "stroke-width": 2.2 }, gr);
      TX(gr, 700, 172, "gold rationale in prompt", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(gr, 700, 244, "94.13%", { "font-size": 44, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      TX(gr, 700, 282, "QCMLE*→A", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ga = S("g", { opacity: 0 }, g);
      arrow(ga, 432, 220, 528, 220, C.teal);
      TX(ga, 480, 200, "+18.96", { "font-size": 20, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      var r1 = TX(g, 480, 362, "gold explanation alone (QCME*→A): 94.03 — nearly the full oracle", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var r2 = TX(g, 480, 394, "CoT reaches full-data accuracy with ~40% of training data (Fig 8)", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 452, "the ceiling is knowledge the model must supply — retrieval, not format", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      return { update: function (t) {
        gl.setAttribute("opacity", ease(clamp(t * 2.6, 0, 1)));
        gr.setAttribute("opacity", ease(clamp(t * 2.6 - 0.5, 0, 1)));
        ga.setAttribute("opacity", ease(clamp(t * 2.6 - 1.0, 0, 1)));
        r1.setAttribute("opacity", ease(clamp(t * 2.2 - 1.3, 0, 1)));
        r2.setAttribute("opacity", ease(clamp(t * 2.2 - 1.6, 0, 1)));
        note.setAttribute("opacity", ease(clamp(t * 2.2 - 1.9, 0, 1)));
      } };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();

    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.padding = "14px 14px 10px";
    root.style.fontFamily = "'Inter','Segoe UI',system-ui,sans-serif";

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, null);
    root.appendChild(svg);

    TX(svg, 40, 54, "ScienceQA: answer, then explain — a CoT showdown", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "21,208 K-12 science questions with lectures and explanations train and prompt models to reason", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g, svg) || { update: function () {} };
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    root.appendChild(bar);
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 18px;border-radius:10px;border:1px solid " + color +
        ";background:transparent;color:" + color + ";font-size:15px;font-weight:600;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.45;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      capTx.textContent = scenes[idx].caption;
      footerTx.textContent = scenes[idx].footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; render(); };
    bPlay.onclick = function () { playing = !playing; last = 0; render(); };

    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    el.appendChild(root);
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();