/* Universal Sentence Encoder for English (Cer et al., EMNLP 2018) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/universal-sentence-encoder-emnlp2018.js"></script>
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
    TX(g, x + w + 10, y + 17, val % 1 ? val.toFixed(1) : String(val), { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 17, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }

  /* ---------- Scene 1: encode once, reuse everywhere ---------- */
  step("One encoder call turns any English string into one vector every task can reuse.", "", function (g) {
    panel(g, 40, 110, 300, 300, "The old way");
    bullets(g, 62, 170, [
      "every task re-encodes its own",
      "sentences from scratch:",
      "train a tower on MR, another",
      "on SST, another on retrieval...",
      "transfer meant word embeddings",
      "only - sentence meaning was",
      "relearned per dataset."
    ], C.sub, 14, 24);

    panel(g, 370, 110, 240, 300, "One call", C.teal);
    S("rect", { x: 392, y: 160, width: 196, height: 42, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 404, 186, "\"The movie was great.\"", { "font-size": 12, fill: C.ink });
    arrow(g, 490, 206, 490, 236, C.teal);
    S("rect", { x: 424, y: 240, width: 132, height: 40, rx: 8, fill: C.bg, stroke: C.teal }, g);
    TX(g, 440, 265, "sentence vector", { "font-size": 12, "font-weight": 700, fill: C.teal });
    TX(g, 392, 320, "fixed size, any length,", { "font-size": 13, fill: C.sub });
    TX(g, 392, 340, "usable out of the box.", { "font-size": 13, fill: C.sub });

    panel(g, 640, 110, 280, 300, "Many tasks", C.orange);
    bullets(g, 662, 170, [
      "sentiment (MR, CR, SST)",
      "subjectivity (SUBJ, MPQA)",
      "question type (TREC)",
      "similarity (STS Benchmark)",
      "retrieval, clustering, dedup",
      "-> a small task DNN on top,",
      "encoder frozen."
    ], C.sub, 14, 24);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "Universal Sentence Encoder: pretrained once, reused everywhere - English strings in, vectors out.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 2: two encoders, one tradeoff ---------- */
  step("Pick your frontier: a transformer for accuracy, a deep averaging network for speed.", "", function (g) {
    panel(g, 40, 110, 430, 300, "Transformer encoder", C.blue);
    bullets(g, 62, 168, [
      "encoding sub-graph of the",
      "Transformer (Vaswani et al.)",
      "attention -> context aware words",
      "mean over tokens -> vector",
      "",
      "best transfer accuracy",
      "time & memory: O(n^2) in",
      "sentence length n"
    ], C.sub, 14, 24);

    panel(g, 500, 110, 420, 300, "DAN encoder", C.purple);
    bullets(g, 522, 168, [
      "Deep Averaging Network",
      "(Iyyer et al., 2015)",
      "mean of word + bi-gram",
      "embeddings, then a DNN",
      "",
      "slightly lower accuracy",
      "time & memory: O(n) -",
      "nearly constant in practice"
    ], C.sub, 14, 24);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.blue }, g);
    TX(g, 62, 459, "Same interface, same training recipe - the choice is accuracy vs latency, not quality.",
      { "font-size": 15, "font-weight": 700, fill: C.blue });
  });

  /* ---------- Scene 3: inside the transformer encoder ---------- */
  step("Preprocessing is internal; OOV words are hashed into a 400k-entry embedding pool.", "", function (g) {
    panel(g, 40, 110, 880, 280, "Transformer pipeline");
    var boxes = [["raw string", ""], ["lower + strip", "punctuation"], ["whitespace", "tokenize"], ["embed + OOV", "hash 400k"], ["self-", "attention"], ["mean ->", "vector"]];
    for (var i = 0; i < boxes.length; i++) {
      var x = 60 + i * 143;
      S("rect", { x: x, y: 170, width: 124, height: 52, rx: 8, fill: C.bg, stroke: i === 3 || i === 4 ? C.teal : C.line }, g);
      if (boxes[i][1]) {
        TX(g, x + 62, 191, boxes[i][0], { "font-size": 11, "font-weight": 700, fill: i === 3 || i === 4 ? C.teal : C.ink, "text-anchor": "middle" });
        TX(g, x + 62, 207, boxes[i][1], { "font-size": 11, "font-weight": 700, fill: i === 3 || i === 4 ? C.teal : C.ink, "text-anchor": "middle" });
      } else {
        TX(g, x + 62, 200, boxes[i][0], { "font-size": 11, "font-weight": 700, fill: i === 3 || i === 4 ? C.teal : C.ink, "text-anchor": "middle" });
      }
      if (i < boxes.length - 1) arrow(g, x + 124, 196, x + 141, 196, C.dim);
    }
    TX(g, 60, 258, "attention: each word's vector depends on the ordering AND identity of the other words.",
      { "font-size": 14, fill: C.sub });
    TX(g, 60, 282, "the mean gives one fixed-size vector - downstream models never see variable length.",
      { "font-size": 14, fill: C.sub });
    TX(g, 60, 318, "cost: attention is quadratic, so time and memory grow as O(n^2) with sentence length n.",
      { "font-size": 14, "font-weight": 700, fill: C.orange });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "s = mean of context aware word vectors - the whole sentence in one averaging step.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });
  /* ---------- Scene 4: inside the DAN ---------- */
  step("The cheap encoder: average word and bi-gram vectors, then one feedforward DNN.", "", function (g) {
    panel(g, 40, 110, 880, 250, "DAN pipeline");
    function box(x, y, w, h, label, col, fs) {
      S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.bg, stroke: col ? C.purple : C.line }, g);
      TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": fs || 12, "font-weight": 700, fill: col || C.ink, "text-anchor": "middle" });
    }
    box(70, 205, 120, 52, "raw string");
    box(250, 175, 150, 44, "word embeddings");
    box(250, 245, 150, 44, "bi-gram embeddings");
    box(470, 205, 120, 52, "average them", C.purple);
    box(640, 205, 140, 52, "feedforward DNN");
    box(820, 205, 90, 52, "vector");
    arrow(g, 190, 215, 248, 200, C.dim);
    arrow(g, 190, 248, 248, 264, C.dim);
    arrow(g, 400, 197, 468, 222, C.dim);
    arrow(g, 400, 267, 468, 240, C.dim);
    arrow(g, 590, 231, 638, 231, C.dim);
    arrow(g, 780, 231, 818, 231, C.dim);

    TX(g, 60, 300, "no attention, no recurrence - bi-gram slots and the DNN's nonlinearity carry word order.",
      { "font-size": 14, fill: C.sub });
    TX(g, 60, 326, "compute time is linear in length and stays nearly constant across lengths (Figure 1).",
      { "font-size": 14, fill: C.sub });
    TX(g, 60, 352, "memory is dominated by the unigram + bi-gram embedding tables.",
      { "font-size": 14, "font-weight": 700, fill: C.purple });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.purple }, g);
    TX(g, 62, 459, "Strong baseline performance on classification - strictly behind the transformer, far cheaper.",
      { "font-size": 15, "font-weight": 700, fill: C.purple });
  });

  /* ---------- Scene 5: multi-task pretraining ---------- */
  step("One encoder, three task heads trained jointly on web text plus SNLI.", "", function (g) {
    panel(g, 40, 110, 430, 300, "Training tasks");
    S("rect", { x: 62, y: 158, width: 386, height: 52, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 78, 180, "Skip-Thought like (Kiros et al.)", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 78, 200, "predict neighbors - LSTM replaced by transformer", { "font-size": 12, fill: C.sub });
    S("rect", { x: 62, y: 220, width: 386, height: 52, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 78, 242, "conversational response prediction", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 78, 262, "pick the response that follows a query", { "font-size": 12, fill: C.sub });
    S("rect", { x: 62, y: 282, width: 386, height: 52, rx: 8, fill: C.bg, stroke: C.teal }, g);
    TX(g, 78, 304, "SNLI classification (supervised!)", { "font-size": 13, "font-weight": 700, fill: C.teal });
    TX(g, 78, 324, "the ONLY supervised data - improves embeddings", { "font-size": 12, fill: C.sub });

    panel(g, 500, 110, 420, 300, "Data & reuse", C.orange);
    bullets(g, 522, 170, [
      "unsupervised: Wikipedia, web news,",
      "QA pages, discussion forums.",
      "",
      "SNLI-only supervision means the",
      "encoder transfers to any task",
      "that does not overlap SNLI.",
      "",
      "downstream: freeze the encoder,",
      "train a small task DNN.",
      "similarity: angular distance,",
      "which beats cosine on STS."
    ], C.sub, 14, 22);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.orange }, g);
    TX(g, 62, 459, "Breadth of tasks is what makes ONE vector useful everywhere - that is the 'universal' in USE.",
      { "font-size": 15, "font-weight": 700, fill: C.orange });
  });

  /* ---------- Scene 6: headline results ---------- */
  step("Frozen USE embeddings + 1k labels rival InferSent trained on the full 67.3k SST set.", "", function (g) {
    panel(g, 40, 110, 560, 300, "SST accuracy (%) - data vs labels (Table 4)");
    hbar(g, 250, 160, 260, 88.9, 100, C.teal, "UT+CNNrnd 67.3k");
    hbar(g, 250, 200, 260, 85.0, 100, C.line, "CNNrnd 67.3k");
    hbar(g, 250, 240, 260, 84.8, 100, C.blue, "UT 1k");
    hbar(g, 250, 280, 260, 84.6, 100, C.line, "InferSent 67.3k");
    hbar(g, 250, 320, 260, 84.1, 100, C.line, "CNNw2v 67.3k");
    TX(g, 62, 372, "1k USE labels beat InferSent's full 67.3k;", { "font-size": 13, fill: C.sub });
    TX(g, 62, 392, "STS r: USE 0.766 test vs InferSent 0.758.", { "font-size": 13, fill: C.sub });

    panel(g, 620, 110, 300, 300, "Table 2 highlights", C.orange);
    bullets(g, 642, 170, [
      "UT beats InferSent on",
      "MR, SUBJ, TREC:",
      "  82.2 / 95.5 / 93.2",
      "  vs 81.1 / 92.4 / 88.2",
      "",
      "DAN (UD): 77.5 SST,",
      "O(n) time - the fast pick"
    ], C.sub, 14, 24);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "Sentence-level transfer > word-level transfer almost everywhere; TREC and SST the exceptions.",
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
      headTx.textContent = ["Encode once, reuse everywhere", "Two encoders, one tradeoff", "Inside the transformer", "Inside the DAN", "Trained on three tasks", "1k labels rival 67.3k"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Universal Sentence Encoder for English (Cer et al., EMNLP 2018)";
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