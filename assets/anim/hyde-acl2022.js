/* Precise Zero-Shot Dense Retrieval without Relevance Labels (Gao, Ma, Lin, Callan, ACL 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/hyde-acl2022.js"></script>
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
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function bullets(g, x, y, lines, color, fs, dy) {
    for (var i = 0; i < lines.length; i++) {
      TX(g, x, y + i * (dy || 30), lines[i], { "font-size": fs || 15, fill: color || C.sub });
    }
  }
  function xmark(g, x, y, r) {
    S("line", { x1: x - r, y1: y - r, x2: x + r, y2: y + r, stroke: C.red, "stroke-width": 3 }, g);
    S("line", { x1: x - r, y1: y + r, x2: x + r, y2: y - r, stroke: C.red, "stroke-width": 3 }, g);
  }
  function hbar(g, x, y, wMax, val, vmax, color, label) {
    var w = Math.max(4, wMax * val / vmax);
    S("rect", { x: x, y: y, width: w, height: 24, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 10, y + 17, val.toFixed(2), { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 17, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }

  /* ---------- Scene 1: zero-shot dense retrieval is hard ---------- */
  step("Dense retrieval scores a pair by an inner product. Fitting both encoders needs relevance judgments - and zero-shot has none.", "", function (g) {
    panel(g, 40, 110, 430, 300, "The task");
    S("rect", { x: 66, y: 156, width: 378, height: 60, rx: 8, fill: C.bg, stroke: C.teal }, g);
    TX(g, 84, 180, "query q", { "font-size": 13, "font-weight": 700, fill: C.teal });
    TX(g, 84, 202, "how long does it take to remove a wisdom tooth?", { "font-size": 13, fill: C.ink });
    bullets(g, 66, 256, [
      "sim(q, d) = ( enc_q(q), enc_d(d) )",
      "both vectors must live in one space",
      "the space is fit on relevance judgments"
    ], C.sub, 14, 28);
    TX(g, 66, 350, "corpus: millions of documents", { "font-size": 14, fill: C.dim });

    panel(g, 500, 110, 420, 300, "Why zero-shot fails", C.red);
    bullets(g, 522, 176, [
      "zero-shot: no query set, no corpus,",
      "no relevance judgment r_ij to fit on",
      "→ learning enc_q, enc_d is intractable",
      "",
      "Contriever learns doc-doc similarity only",
      "DL19 nDCG@10: 44.5, below BM25 50.6"
    ], C.sub, 14, 27);
    TX(g, 522, 356, "the query side is the hard side", { "font-size": 14, "font-weight": 700, fill: C.red });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.red }, g);
    TX(g, 62, 459, "Define both encoders with zero labels? HyDE says: stop trying - pivot through a document.",
      { "font-size": 15, "font-weight": 700, fill: C.red });
  });

  /* ---------- Scene 2: the pivot - generate a hypothetical document ---------- */
  step("Instead of encoding the query, InstructGPT writes a fake answer document. It may be wrong; its shape is what matters.", "", function (g) {
    panel(g, 40, 110, 300, 300, "Input");
    S("rect", { x: 60, y: 156, width: 260, height: 62, rx: 8, fill: C.bg, stroke: C.orange }, g);
    TX(g, 76, 180, "INST", { "font-size": 12, "font-weight": 700, fill: C.orange });
    TX(g, 76, 202, "write a passage to answer the question", { "font-size": 12, fill: C.ink });
    S("rect", { x: 60, y: 238, width: 260, height: 62, rx: 8, fill: C.bg, stroke: C.teal }, g);
    TX(g, 76, 262, "q", { "font-size": 12, "font-weight": 700, fill: C.teal });
    TX(g, 76, 284, "how long to remove a wisdom tooth?", { "font-size": 12, fill: C.ink });
    bullets(g, 60, 336, ["one sentence of instruction", "is the only task surface"], C.sub, 13, 24);

    S("rect", { x: 386, y: 186, width: 150, height: 84, rx: 12, fill: C.panel, stroke: C.blue }, g);
    TX(g, 461, 222, "InstructGPT", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 461, 246, "text-davinci-003", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 344, 220, 382, 224, C.dim);
    arrow(g, 540, 228, 578, 228, C.dim);

    panel(g, 582, 110, 338, 300, "Hypothetical docs", C.orange);
    var docs = [
      "d1: It usually takes between 30",
      "     minutes and two hours...",
      "d2: Extraction time varies with",
      "     impaction and tooth position...",
      "d3: ...the surgeon may suture",
      "     the site afterward..."
    ];
    bullets(g, 602, 172, docs, C.ink, 13, 24);
    bullets(g, 602, 322, ["unreal, may contain false details", "only the relevance pattern required"], C.sub, 13, 26);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.orange }, g);
    TX(g, 62, 459, "Relevance modeling is offloaded from the retriever to a generative model.",
      { "font-size": 15, "font-weight": 700, fill: C.orange });
  });

  /* ---------- Scene 3: encode and average ---------- */
  step("Contriever encodes every sample; the mean becomes the query vector. Optionally the raw query joins the average.", "", function (g) {
    TX(g, 480, 138, "v_q = (1/N) sum_k  f(d_k)", { "font-size": 21, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    TX(g, 480, 166, "variant: add f(q) as one more hypothesis, divide by N+1", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });

    var i;
    for (i = 0; i < 3; i++) {
      S("rect", { x: 60, y: 190 + i * 50, width: 110, height: 36, rx: 8, fill: C.bg, stroke: C.orange }, g);
      TX(g, 115, 213 + i * 50, "d" + (i + 1) + " (fake)", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      arrow(g, 174, 208 + i * 50, 424, 222 + i * 10, C.dim);
    }
    S("rect", { x: 428, y: 204, width: 150, height: 56, rx: 10, fill: C.panel, stroke: C.purple }, g);
    TX(g, 503, 228, "Contriever f", { "font-size": 15, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    TX(g, 503, 248, "unsupervised, no labels", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 582, 232, 636, 232, C.dim);
    S("rect", { x: 640, y: 204, width: 110, height: 56, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 695, 238, "mean", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    arrow(g, 754, 232, 806, 232, C.teal);
    S("rect", { x: 810, y: 204, width: 110, height: 56, rx: 10, fill: C.panel, stroke: C.teal }, g);
    TX(g, 865, 238, "v_q", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });

    bullets(g, 430, 320, [
      "corpus encoded with the same f - one shared space",
      "averaging cancels sample-specific hallucinations",
      "standard MIPS index over document vectors"
    ], C.sub, 14, 28);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.purple }, g);
    TX(g, 62, 459, "The query vector lives in the document space - no query encoder is ever trained.",
      { "font-size": 15, "font-weight": 700, fill: C.purple });
  });

  /* ---------- Scene 4: the dense bottleneck grounds the hypothesis ---------- */
  step("The fake document contains wrong facts. The encoder's lossy vector filters them, leaving only the relevance pattern.", "", function (g) {
    panel(g, 40, 110, 380, 300, "Generated doc (unreal)", C.red);
    TX(g, 62, 172, "...takes 30 minutes to two hours...", { "font-size": 14, fill: C.ink });
    xmark(g, 396, 167, 8);
    TX(g, 62, 206, "...nerve damage is common...", { "font-size": 14, fill: C.ink });
    xmark(g, 396, 201, 8);
    TX(g, 62, 240, "...the site is sutured...", { "font-size": 14, fill: C.ink });
    xmark(g, 396, 235, 8);
    bullets(g, 62, 288, ["plausible-looking, unchecked", "nobody verified a word"], C.sub, 13, 26);
    TX(g, 62, 356, "false details stay in the text", { "font-size": 14, "font-weight": 700, fill: C.red });

    arrow(g, 424, 240, 468, 240, C.purple);
    S("rect", { x: 472, y: 200, width: 116, height: 80, rx: 10, fill: C.panel, stroke: C.purple }, g);
    TX(g, 530, 236, "f", { "font-size": 22, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
    TX(g, 530, 262, "lossy vector", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 592, 240, 636, 240, C.teal);

    panel(g, 640, 110, 280, 300, "Real corpus", C.teal);
    var rows = [
      ["doc A  extraction time", C.teal, true],
      ["doc B  dental surgery", C.teal, true],
      ["doc C  car insurance", C.dim, false],
      ["doc D  hiking trails", C.dim, false]
    ];
    for (var i = 0; i < 4; i++) {
      S("rect", { x: 660, y: 156 + i * 44, width: 240, height: 34, rx: 6, fill: C.bg, stroke: rows[i][2] ? C.teal : C.line }, g);
      TX(g, 674, 178 + i * 44, rows[i][0], { "font-size": 13, fill: rows[i][2] ? C.ink : C.dim });
    }
    TX(g, 660, 356, "top-k by inner product", { "font-size": 13, "font-weight": 700, fill: C.teal });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "The vector keeps the relevance pattern and drops the false facts - grounded in real docs.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 5: headline result ---------- */
  step("Swapping the instruction LM scales the gain. Zero-shot HyDE lands next to MS MARCO-fine-tuned ContrieverFT.", "", function (g) {
    TX(g, 40, 132, "TREC DL19 nDCG@10 (Table 4)", { "font-size": 15, "font-weight": 700, fill: C.sub });
    hbar(g, 340, 156, 250, 44.5, 70, C.red, "Contriever");
    hbar(g, 340, 216, 250, 48.9, 70, C.orange, "HyDE + Flan-T5 (11b)");
    hbar(g, 340, 276, 250, 53.8, 70, C.blue, "HyDE + Cohere (52b)");
    hbar(g, 340, 336, 250, 61.3, 70, C.teal, "HyDE + GPT-3 (175b)");
    TX(g, 40, 396, "larger instruction LM, larger gain", { "font-size": 14, "font-weight": 700, fill: C.orange });

    panel(g, 660, 110, 260, 300, "Context", C.purple);
    bullets(g, 680, 172, [
      "DL20 nDCG@10:",
      "   42.1 → 57.9",
      "fine-tuned",
      "   ContrieverFT: 62.1",
      "HyDE+ContrieverFT:",
      "   67.4 (DL19)"
    ], C.sub, 14, 28);
    TX(g, 680, 356, "same space, no labels", { "font-size": 13, "font-weight": 700, fill: C.purple });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "Zero-shot 61.3 ≈ fine-tuned 62.1 - with zero relevance labels.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["Zero-shot is hard", "Pivot: write a fake answer", "Encode, then average", "The bottleneck grounds it", "Zero-shot, near fine-tuned"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Precise Zero-Shot Dense Retrieval without Relevance Labels (Gao, Ma, Lin, Callan, ACL 2022)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
      return s;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (cleanup) cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();