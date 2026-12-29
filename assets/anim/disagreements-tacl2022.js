/* disagreements-tacl2022 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/disagreements-tacl2022.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 - the majority-vote problem ============ */
  step("Subjective tasks have no single right answer — yet pipelines force one gold label by majority vote.",
        "Abstract · Section 1", function (g) {
      S("rect", { x: 52, y: 128, width: 380, height: 96, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 242, 152, "\"They should force the 'refugees' to wear this crap.\"", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var ann = [["a1", "Hate", C.red], ["a2", "Hate", C.red], ["a3", "Hate", C.red], ["a4", "Not-hate", C.grey]];
      for (var i = 0; i < 4; i++) {
        S("rect", { x: 64 + i * 90, y: 172, width: 80, height: 36, rx: 6, fill: ann[i][2], "fill-opacity": 0.22, stroke: ann[i][2], opacity: 0 }, g);
        TX(g, 104 + i * 90, 188, ann[i][0], { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        TX(g, 104 + i * 90, 202, ann[i][1], { "font-size": 11, "font-weight": 700, "text-anchor": "middle", fill: ann[i][2], opacity: 0 });
      }
      S("path", { d: "M 242 224 L 242 250 M 238 244 L 242 250 L 246 244", fill: "none", stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
      S("rect", { x: 122, y: 252, width: 240, height: 44, rx: 8, fill: C.orange, "fill-opacity": 0.14, stroke: C.orange, opacity: 0 }, g);
      TX(g, 242, 270, "gold label: hate (3–1 vote)", { "font-size": 12.5, "font-weight": 800, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 242, 286, "a4's dissent is erased before training", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 512, y: 140, width: 396, height: 156, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 710, 166, "What the collapsed pipeline loses", { "font-size": 13.5, "font-weight": 800, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      var lost = ["Who disagreed — and how often (biases, values)", "Instances split 54%–44%, not 3–1", "Per-annotator predictions for individuals", "A signal of WHEN the model should abstain"];
      for (var j = 0; j < 4; j++) TX(g, 536, 198 + j * 24, lost[j], { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 710, 306, "Softmax confidence says nothing about human disagreement.", { "font-size": 11.5, "text-anchor": "middle", fill: C.red, opacity: 0 });
      S("rect", { x: 90, y: 340, width: 780, height: 60, rx: 9, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 364, "GHC: 27,665 hate-speech posts · 18 annotators · 86,529 annotations · 3.13 labels per post (SD 0.39)", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 386, "GoEmotions: 82 annotators · 194,412 annotations · six Ekman emotions as binary tasks", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 448, "Keep every annotator's judgement — delay the vote until prediction time.", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - four architectures ============ */
  step("Four ways to use the annotation matrix — only the multi-task model gets dissent AND cheap training.",
        "Figure 1 · Section 3", function (g) {
      S("rect", { x: 52, y: 128, width: 250, height: 170, rx: 10, fill: "#151c24", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 177, 152, "Ensemble", { "font-size": 13.5, "font-weight": 800, "text-anchor": "middle", fill: C.red, opacity: 0 });
      var en = ["|A| separate BERT fine-tunes,", "one per annotator", "each sees only its own labels", "vote of |A| models at test"];
      for (var i = 0; i < 4; i++) TX(g, 70, 180 + i * 22, en[i], { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 177, 278, "158.4 min / fold", { "font-size": 12.5, "font-weight": 800, "text-anchor": "middle", fill: C.red, opacity: 0 });
      S("rect", { x: 342, y: 128, width: 268, height: 170, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g);
      TX(g, 476, 152, "Multi-task (this paper)", { "font-size": 13.5, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      S("rect", { x: 402, y: 164, width: 148, height: 30, rx: 6, fill: C.blue, "fill-opacity": 0.18, stroke: C.blue, opacity: 0 }, g);
      TX(g, 476, 183, "shared BERT-base (768-d)", { "font-size": 10.5, "font-weight": 700, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      var hy = 210;
      for (var h = 0; h < 3; h++) {
        S("path", { d: "M 476 194 L " + (426 + h * 50) + " " + (hy - 4), fill: "none", stroke: C.dim, "stroke-width": 1.6, opacity: 0 }, g);
        S("rect", { x: 404 + h * 50, y: hy, width: 44, height: 24, rx: 5, fill: C.teal, "fill-opacity": 0.18, stroke: C.teal, opacity: 0 }, g);
        TX(g, 426 + h * 50, hy + 16, "head a" + (h + 1), { "font-size": 9.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      }
      TX(g, 476, 250, "… one head per annotator (18 or 82)", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 476, 278, "22.3 min / fold", { "font-size": 12.5, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      S("rect", { x: 650, y: 128, width: 258, height: 170, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 779, 152, "Multi-label", { "font-size": 13.5, "font-weight": 800, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      var ml = ["one head, |A| sigmoid outputs", "loss on available labels only", "no dedicated per-annotator layer", "vote of |A| outputs at test"];
      for (var k = 0; k < 4; k++) TX(g, 668, 180 + k * 22, ml[k], { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 779, 278, "22.8 min / fold", { "font-size": 12.5, "font-weight": 800, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      S("rect", { x: 90, y: 322, width: 780, height: 56, rx: 9, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 344, "Baseline: single head on the pre-computed majority label (20.5 min / fold)", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 364, "All four share one recipe: BERT-base + fully connected layer; the heads differ in who owns the parameters.", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 424, "Multi-task loss = sum over each annotator's available labels; shared layers learn from ALL instances.", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 480, 456, "At test time: vote over head outputs — no annotator identity needed.", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - GHC results ============ */
  step("On Gab Hate Corpus, predicting each annotator separately beats voting the labels first.",
        "Table 1 · Section 4.3", function (g) {
      TX(g, 300, 132, "Majority-vote F1 on GHC", { "font-size": 13.5, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var bars = [["Ensemble", 53.54, C.red], ["Multi-label", 56.94, C.purple], ["Baseline", 57.32, C.blue], ["Multi-task", 59.49, C.teal]];
      var baseY = 400;
      for (var i = 0; i < 4; i++) {
        var x = 90 + i * 110;
        var hgt = (bars[i][1] - 50) * 14;
        S("rect", { x: x, y: baseY - hgt, width: 76, height: hgt, rx: 4, fill: bars[i][2], "fill-opacity": 0.85, opacity: 0 }, g);
        TX(g, x + 38, baseY - hgt - 8, bars[i][1].toFixed(2), { "font-size": 12, "font-weight": 800, "text-anchor": "middle", fill: bars[i][2], opacity: 0 });
        TX(g, x + 38, baseY + 18, bars[i][0], { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      S("line", { x1: 80, y1: baseY, x2: 540, y2: baseY, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 720, 152, "Individual-label F1", { "font-size": 13.5, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var ind = [["Ensemble", 60.94], ["Multi-label", 60.65], ["Multi-task", 63.20]];
      for (var j = 0; j < 3; j++) {
        var y = 186 + j * 44;
        TX(g, 600, y, ind[j][0], { "font-size": 11.5, fill: C.sub, opacity: 0 });
        S("rect", { x: 600, y: y + 6, width: (ind[j][1] - 58) * 22, height: 16, rx: 4, fill: j === 2 ? C.teal : C.grey, "fill-opacity": 0.85, opacity: 0 }, g);
        TX(g, 600 + (ind[j][1] - 58) * 22 + 34, y + 19, ind[j][1].toFixed(2), { "font-size": 11.5, "font-weight": 800, fill: j === 2 ? C.teal : C.sub, opacity: 0 });
      }
      TX(g, 720, 330, "Only multi-annotator models", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 720, 348, "can produce these at all.", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 90, y: 440, width: 780, height: 44, rx: 9, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 458, "Baseline trades precision for recall (P 49.53, R 68.78); multi-task is balanced (P 59.03, R 59.98), spread ±0.2.", { "font-size": 11, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 476, "5 iterations of stratified 5-fold cross-validation · BERT-base · Adam", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - GoEmotions reality check ============ */
  step("Move to emotions and annotator sparsity bites: per-annotator heads need enough labels each.",
        "Table 3 · Section 4.4", function (g) {
      S("rect", { x: 52, y: 128, width: 400, height: 190, rx: 10, fill: "#151c24", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 252, 154, "Full pool · |A| = 82 annotators", { "font-size": 13, "font-weight": 800, "text-anchor": "middle", fill: C.red, opacity: 0 });
      var f1 = ["Multi-task wins only Joy + Sadness: 2 / 6", "29 annotators have < 1,000 train labels", "six have < 100 — some heads see zero positives", "label skew: 1.6% positive (fear) to 4.0% (joy)"];
      for (var i = 0; i < 4; i++) TX(g, 74, 186 + i * 24, f1[i], { "font-size": 11.5, fill: i === 0 ? C.ink : C.sub, opacity: 0 });
      TX(g, 252, 292, "F1 gaps overlap, but variance is large (±6.4 anger)", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 508, y: 128, width: 400, height: 190, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g);
      TX(g, 708, 154, "Active subset · 53 annotators (≥ 1,000 labels)", { "font-size": 13, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var f2 = ["Multi-task wins Anger, Fear, Sadness, Surprise", "…that is 4 / 6 tasks", "Anger 42.75 vs 41.95 · Fear 58.58 vs 57.68", "lower std than baseline: more robust fits"];
      for (var j = 0; j < 4; j++) TX(g, 530, 186 + j * 24, f2[j], { "font-size": 11.5, fill: j === 0 ? C.ink : C.sub, opacity: 0 });
      TX(g, 708, 292, "Same model, same recipe — only the data changed.", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 90, y: 344, width: 780, height: 52, rx: 9, fill: C.orange, "fill-opacity": 0.1, stroke: C.orange, opacity: 0 }, g);
      TX(g, 480, 366, "Uncertainty travels with the win: head spread beats Softmax (0.38) and MC dropout (0.35)", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 480, 386, "on every emotion except Joy in the full pool (Fig. 4). Training: 6.1 min/epoch vs 5.2 for baseline.", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 448, "Budget rule of thumb from this study: ~1,000 labels per annotator before heads pay off.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - headline ============ */
  step("The headline: keep dissent, pay almost nothing — and get uncertainty for free.",
        "Tables 1-3 · Figures 2, 4-5", function (g) {
      var cards = [
        ["+2.17 F1", "GHC majority vote", "59.49 vs 57.32 baseline", C.teal],
        ["22.3 min", "training per fold", "ensemble: 158.4 min · baseline: 20.5", C.blue],
        ["0.47", "uncertainty correlation", "vs 0.38 softmax · 0.35 MC dropout", C.purple]
      ];
      for (var i = 0; i < 3; i++) {
        var x = 52 + i * 296;
        S("rect", { x: x, y: 136, width: 272, height: 150, rx: 10, fill: "#151c24", stroke: cards[i][3], "stroke-width": 1.6, opacity: 0 }, g);
        TX(g, x + 136, 176, cards[i][0], { "font-size": 26, "font-weight": 800, "text-anchor": "middle", fill: cards[i][3], opacity: 0 });
        TX(g, x + 136, 206, cards[i][1], { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, x + 136, 232, cards[i][2], { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        TX(g, x + 136, 262, "Davani et al. · TACL 2022", { "font-size": 9.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      S("rect", { x: 110, y: 316, width: 740, height: 72, rx: 10, fill: C.teal, "fill-opacity": 0.12, stroke: C.teal, "stroke-opacity": 0.55, opacity: 0 }, g);
      TX(g, 480, 344, "One encoder, one head per annotator: vote last, keep the dissent.", { "font-size": 15.5, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 370, "Errors carry uncertainty — FPs at mean 0.199 vs TNs at 0.040 — so systems can abstain or route contested posts to humans.", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 436, "Seven tasks · two datasets · same-or-better accuracy · interpretable uncertainty.", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      return { update: fadeAll(g) };
    });
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Dealing with Disagreements: Looking Beyond the Majority Vote in Subjective Annotations", { "font-size": 13, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Aida Mostafazadeh Davani, Mark Díaz, Vinodkumar Prabhakaran · USC / Google Research · TACL 2022", { "font-size": 13.5, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();