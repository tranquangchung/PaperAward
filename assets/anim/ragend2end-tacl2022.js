/* OpenResearcher: A Fully Open Pipeline for Long-Horizon Deep Research Trajectory Synthesis (Li et al., EMNLP 2026) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/openresearcher-emnlp2026.js"></script>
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
    TX(g, x + w + 10, y + 17, val.toFixed(1), { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 17, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }

  /* ---------- scene 1: the frozen half ---------- */
  step(
    "RAG fine-tunes only the question encoder. Off Wikipedia, the frozen passage encoder retrieves the wrong passages - zero-shot RAG scores 0.0 EM on PubMed.",
    null,
    function (g) {
      panel(g, 40, 108, 420, 250, "What RAG-original fine-tunes", C.ink);
      S("rect", { x: 64, y: 150, width: 372, height: 52, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 80, 172, "Question encoder  EQ", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 80, 192, "trained on the QA loss", { "font-size": 13, fill: C.sub });
      S("rect", { x: 64, y: 214, width: 372, height: 52, rx: 8, fill: C.bg, stroke: C.line }, g);
      TX(g, 80, 236, "Passage encoder  EP", { "font-size": 15, "font-weight": 700, fill: C.sub });
      TX(g, 80, 256, "frozen - used once on the whole KB", { "font-size": 13, fill: C.dim });
      xmark(g, 414, 240, 9);
      S("rect", { x: 64, y: 278, width: 372, height: 52, rx: 8, fill: C.bg, stroke: C.line }, g);
      TX(g, 80, 300, "KB embeddings + FAISS index", { "font-size": 15, "font-weight": 700, fill: C.sub });
      TX(g, 80, 320, "frozen - built before training", { "font-size": 13, fill: C.dim });
      xmark(g, 414, 304, 9);

      panel(g, 500, 108, 420, 250, "Ask it about a new domain", C.ink);
      TX(g, 524, 156, "Q: \"mortality of ventilated patients?\"", { "font-size": 15, fill: C.ink });
      TX(g, 524, 182, "(scientific literature - not Wikipedia)", { "font-size": 13, fill: C.dim });
      arrow(g, 524, 200, 524, 226, C.dim);
      TX(g, 524, 250, "retrieves general-web style passages", { "font-size": 15, fill: C.red });
      xmark(g, 880, 244, 9);
      S("rect", { x: 524, y: 272, width: 372, height: 62, rx: 8, fill: C.bg, stroke: C.line }, g);
      TX(g, 544, 296, "zero-shot on PubMed (Table 1, row 1)", { "font-size": 13, fill: C.sub });
      TX(g, 544, 320, "EM 0.0    F1 4.73    Top-5 10.56", { "font-size": 16, "font-weight": 800, fill: C.red });

      S("rect", { x: 40, y: 386, width: 880, height: 66, rx: 12, fill: C.panel, stroke: C.teal }, g);
      TX(g, 480, 412, "The score is EQ(q) dot EP(p) - if the passage side never learned the domain,", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 436, "no amount of question-encoder tuning can fix the ranking.", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      return null;
    }
  );

  /* ---------- scene 2: one loss, two encoders ---------- */
  step(
    "The RAG-Token loss marginalises over retrieved documents, so gradients flow through the document score into both DPR encoders - the retriever is trained by the QA objective.",
    null,
    function (g) {
      TX(g, 480, 140, "P(y|x)  =  prod over tokens i  of  sum over z in top-k(x)   P(z|x)  .  P(y_i | x, z, y_1..i-1)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 166, "each output token is a mixture over the retrieved documents, weighted by the retriever's score P(z|x)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

      var boxes = [[70, "x question"], [220, "EQ"], [360, "FAISS top-k"], [520, "z docs"], [660, "BART"], [810, "loss"]];
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        S("rect", { x: b[0], y: 210, width: 120, height: 50, rx: 9, fill: C.panel, stroke: (b[1] === "EQ" || b[1] === "z docs") ? C.teal : C.line, "stroke-width": 2 }, g);
        TX(g, b[0] + 60, 240, b[1], { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        if (i < boxes.length - 1) arrow(g, b[0] + 124, 235, boxes[i + 1][0] - 4, 235, C.sub);
      }
      arrow(g, 280, 262, 280, 320, C.red);
      arrow(g, 720, 262, 720, 320, C.red);
      TX(g, 280, 344, "grads -> EQ and EP", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      TX(g, 720, 344, "grads -> BART", { "font-size": 13, fill: C.red, "text-anchor": "middle" });

      S("rect", { x: 140, y: 370, width: 680, height: 56, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 480, 394, "gradients reach EQ and EP through P(z|x) -", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 480, 416, "the retriever improves without a single gold passage label", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      return null;
    }
  );

  /* ---------- scene 3: two tasks, one flag ---------- */
  step(
    "One BART reader runs two tasks: a question for QA, a <p> control token for statement reconstruction - an auxiliary signal that forces domain knowledge in.",
    null,
    function (g) {
      S("rect", { x: 70, y: 130, width: 190, height: 54, rx: 9, fill: C.panel, stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 165, 162, "question text", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 300, 162, "+", { "font-size": 22, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 330, y: 130, width: 240, height: 54, rx: 9, fill: C.panel, stroke: C.line }, g);
      TX(g, 450, 162, "retrieved passages", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      arrow(g, 578, 157, 640, 157, C.sub);
      S("rect", { x: 648, y: 130, width: 130, height: 54, rx: 9, fill: C.panel, stroke: C.line }, g);
      TX(g, 713, 162, "BART", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      arrow(g, 782, 157, 828, 157, C.sub);
      TX(g, 836, 162, "answer", { "font-size": 15, "font-weight": 700, fill: C.blue });

      S("rect", { x: 70, y: 240, width: 190, height: 54, rx: 9, fill: C.panel, stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 165, 272, "<p>  control token", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 300, 272, "+", { "font-size": 22, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 330, y: 240, width: 240, height: 54, rx: 9, fill: C.panel, stroke: C.line }, g);
      TX(g, 450, 272, "retrieved passages", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      arrow(g, 578, 267, 640, 267, C.sub);
      S("rect", { x: 648, y: 240, width: 130, height: 54, rx: 9, fill: C.panel, stroke: C.line }, g);
      TX(g, 713, 272, "BART", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      arrow(g, 782, 267, 828, 267, C.sub);
      TX(g, 836, 272, "paraphrase", { "font-size": 15, "font-weight": 700, fill: C.teal });

      S("rect", { x: 70, y: 330, width: 850, height: 100, rx: 12, fill: C.bg, stroke: C.line }, g);
      TX(g, 90, 358, "Table 2 example:  <p>Cough (82.5%), fever (75%) ... were the most common symptoms", { "font-size": 14, fill: C.ink });
      TX(g, 90, 382, "->  \"The most common signs and symptoms on admission were fever and cough ...\"", { "font-size": 14, fill: C.teal });
      TX(g, 90, 410, "the KB must NOT contain the input statement - else <p> mode just copies it", { "font-size": 13, fill: C.dim });
      return null;
    }
  );  /* ---------- scene 4: async re-encode + re-index ---------- */
  step(
    "Re-encoding 250K passages takes GPU-hours, so dedicated GPUs re-encode and FAISS re-indexes asynchronously - the training loop hot-swaps the index every ~750 steps.",
    null,
    function (g) {
      var pw = 260, py = 140, ph = 170;
      panel(g, 50, py, pw, ph, "1. Main training loop", C.teal);
      bullets(g, 70, py + 50, ["update EQ, EP, BART", "every step, on 4 V100s", "uses whatever index is", "currently loaded"], C.sub, 13, 24);
      panel(g, 350, py, pw, ph, "2. Re-encoding", C.blue);
      bullets(g, 370, py + 50, ["4 dedicated GPUs", "re-encode all 250K", "passages with the latest", "passage encoder EP"], C.sub, 13, 24);
      panel(g, 650, py, pw, ph, "3. Re-indexing", C.purple);
      bullets(g, 670, py + 50, ["FAISS HNSW rebuild", "(128 links per node)", "starts only after a", "complete re-encode"], C.sub, 13, 24);
      arrow(g, 312, py + 60, 346, py + 60, C.sub);
      TX(g, 330, 126, "new EP", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 612, py + 60, 646, py + 60, C.sub);
      arrow(g, 780, py + ph + 6, 780, py + ph + 44, C.dim);
      arrow(g, 780, py + ph + 44, 180, py + ph + 44, C.dim);
      arrow(g, 180, py + ph + 44, 180, py + ph + 10, C.dim);
      TX(g, 480, py + ph + 36, "hot-swap the fresh index  (~ every 750 steps)", { "font-size": 14, "font-weight": 700, fill: C.dim, "text-anchor": "middle" });

      S("rect", { x: 50, y: 400, width: 860, height: 60, rx: 10, fill: C.bg, stroke: C.line }, g);
      TX(g, 480, 424, "the three processes are serialised among themselves but parallel with training", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 446, "so some gradients are computed against a slightly stale index - REALM showed that is fine", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      return null;
    }
  );

  /* ---------- scene 5: retrieval nearly doubles ---------- */
  step(
    "Inside RAG-end2end the retriever roughly doubles Top-5 on News and Conversation - beating even a separately domain-adapted DPR trained with gold passages.",
    null,
    function (g) {
      panel(g, 40, 105, 880, 290, "Top-5 retrieval accuracy  (Table 3)", C.ink);
      TX(g, 300, 150, "News domain", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "end" });
      var x0 = 310, wMax = 480, vmax = 60, y = 160, dy = 36;
      hbar(g, x0, y, wMax, 20.95, vmax, C.dim, "DPR-original"); y += dy;
      hbar(g, x0, y, wMax, 20.98, vmax, C.dim, "DPR-domain-adapted"); y += dy;
      hbar(g, x0, y, wMax, 39.67, vmax, C.teal, "DPR-RAG-end2end"); y += dy + 12;
      TX(g, 300, y, "Conversation domain", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "end" }); y += 10;
      hbar(g, x0, y, wMax, 15.15, vmax, C.dim, "DPR-original"); y += dy;
      hbar(g, x0, y, wMax, 23.15, vmax, C.dim, "DPR-domain-adapted"); y += dy;
      hbar(g, x0, y, wMax, 49.11, vmax, C.teal, "DPR-RAG-end2end");

      S("rect", { x: 40, y: 412, width: 880, height: 58, rx: 10, fill: C.panel, stroke: C.teal }, g);
      TX(g, 480, 436, "the QA loss adapts the retriever better than the retrieval loss does -", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 458, "no gold passages, no BM25 hard negatives, no separate DPR pipeline", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      return null;
    }
  );

  /* ---------- scene 6: headline results ---------- */
  step(
    "Headline: end-to-end training wins all 15 cells of Table 1 - and still gains +11.9 EM on in-domain SQuAD, so the gain is not only about domain mismatch.",
    null,
    function (g) {
      var cards = [
        ["PubMed exact match", "0.0", "8.32", "zero-shot -> end2end-QA+R", C.red, C.teal],
        ["Conversation Top-5", "12.14", "49.11", "row 1 -> row 5 (Table 1)", C.red, C.teal],
        ["SQuAD EM (in-domain)", "28.12", "40.02", "Table 5: still wins here", C.orange, C.teal]
      ];
      for (var i = 0; i < 3; i++) {
        var cx = 40 + i * 300, c = cards[i];
        S("rect", { x: cx, y: 130, width: 280, height: 190, rx: 12, fill: C.panel, stroke: C.line }, g);
        TX(g, cx + 140, 162, c[0], { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
        TX(g, cx + 140, 200, c[1], { "font-size": 30, "font-weight": 800, fill: c[4], "text-anchor": "middle" });
        TX(g, cx + 140, 226, "before", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        arrow(g, cx + 140, 236, cx + 140, 250, C.teal);
        TX(g, cx + 140, 278, c[2], { "font-size": 30, "font-weight": 800, fill: c[5], "text-anchor": "middle" });
        TX(g, cx + 140, 300, c[3], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      S("rect", { x: 40, y: 356, width: 880, height: 96, rx: 12, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 480, 390, "RAG-end2end: fine-tune both halves, refresh the KB on the side,", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 416, "add the <p> reconstruction signal - best in every domain tested.", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 480, 440, "(Siriwardhana et al., TACL 2022)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return null;
    }
  );  function mount(el) {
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
      headTx.textContent = ["Half of the retriever is frozen", "One loss trains both halves", "Two tasks, one control token", "Refresh the knowledge base on the side", "The retriever nearly doubles", "End-to-end wins in every domain"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Improving the Domain Adaptation of RAG Models for Open Domain QA (Siriwardhana et al.; TACL 2022)";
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