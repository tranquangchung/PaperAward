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

  /* ---------- scene 1: LDA topics are word soup ---------- */
  step("LDA hands you Topic 7 and a bag of word frequencies. Someone still has to read it and decide what it means.",
    null, function (g) {
      panel(g, 40, 110, 420, 215, "LDA - Topic 7", C.dim);
      bullets(g, 60, 180, ["government 0.12", "tax 0.11", "bill 0.09", "revenue 0.08", "regulation 0.07"], C.sub, 16, 30);
      panel(g, 500, 110, 420, 215, "LDA - Topic 8", C.dim);
      bullets(g, 520, 180, ["energy 0.11", "well 0.10", "drilling 0.09", "pipeline 0.08", "fuel 0.07"], C.sub, 16, 30);
      panel(g, 40, 350, 880, 120, "Who names these?");
      bullets(g, 60, 410, ["A topic is just an id plus word frequencies", "Humans read the list, guess the meaning, write a label by hand", "Rerun the model: the clusters change"], C.sub, 15, 26);
    });

  /* ---------- scene 2: topics are sentences ---------- */
  step("TopicGPT's topics ship named and described: a label plus one sentence, from the paper's own examples.",
    null, function (g) {
      panel(g, 40, 110, 300, 230, "LDA says:", C.dim);
      TX(g, 70, 200, "Topic 7", { "font-size": 30, "font-weight": 800, fill: C.dim });
      TX(g, 70, 260, "???", { "font-size": 30, "font-weight": 800, fill: C.red });
      arrow(g, 355, 220, 415, 220, C.teal);
      S("rect", { x: 420, y: 110, width: 500, height: 105, rx: 12, fill: C.panel, stroke: C.teal }, g);
      TX(g, 444, 148, "Trade", { "font-size": 21, "font-weight": 700, fill: C.teal });
      TX(g, 444, 182, "Mentions the exchange of capital, goods, and services.", { "font-size": 14, fill: C.sub });
      S("rect", { x: 420, y: 235, width: 500, height: 105, rx: 12, fill: C.panel, stroke: C.teal }, g);
      TX(g, 444, 273, "Agriculture", { "font-size": 21, "font-weight": 700, fill: C.teal });
      TX(g, 444, 307, "Discusses policies relating to agricultural practices", { "font-size": 14, fill: C.sub });
      TX(g, 444, 328, "and products.", { "font-size": 14, fill: C.sub });
      bullets(g, 40, 390, ["Topics arrive named - zero labeling work", "Readable without touching the model", "One uniform format: label + one-sentence description"], C.sub, 15, 28);
    });

  /* ---------- scene 3: stage 1 generation ---------- */
  step("Stage 1: GPT-4 reads sampled documents and either joins an existing topic or coins a new one. New topics dry up after ~600 documents.",
    null, function (g) {
      S("rect", { x: 40, y: 115, width: 210, height: 62, rx: 10, fill: C.panel, stroke: C.line }, g);
      TX(g, 60, 141, "2-3 example topics", { "font-size": 15, fill: C.ink });
      TX(g, 60, 163, "(human-written)", { "font-size": 13, fill: C.dim });
      S("rect", { x: 40, y: 197, width: 210, height: 50, rx: 10, fill: C.panel, stroke: C.line }, g);
      TX(g, 60, 228, "Document d", { "font-size": 15, fill: C.ink });
      arrow(g, 258, 150, 320, 185, C.dim);
      arrow(g, 258, 220, 320, 200, C.dim);
      S("rect", { x: 328, y: 150, width: 150, height: 68, rx: 10, fill: "#12242f", stroke: C.teal }, g);
      TX(g, 352, 190, "GPT-4", { "font-size": 18, "font-weight": 700, fill: C.teal });
      arrow(g, 486, 184, 546, 184, C.teal);
      S("rect", { x: 554, y: 125, width: 366, height: 122, rx: 10, fill: C.panel, stroke: C.line }, g);
      bullets(g, 578, 158, ["Assign d to an existing topic,", "or create a new one:", "new topic = label + description"], C.sub, 15, 27);
      panel(g, 40, 290, 880, 190, "Topic count vs. documents processed");
      S("line", { x1: 90, y1: 455, x2: 880, y2: 455, stroke: C.line }, g);
      S("line", { x1: 90, y1: 345, x2: 90, y2: 455, stroke: C.line }, g);
      S("polyline", { points: "90,450 200,405 300,378 400,364 475,358 600,349 730,340 860,331", fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      S("polyline", { points: "90,450 200,405 300,378 400,364 475,358 600,358 730,358 860,358", fill: "none", stroke: C.blue, "stroke-width": 3 }, g);
      S("line", { x1: 475, y1: 348, x2: 475, y2: 455, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      TX(g, 492, 372, "plateau after ~600 docs", { "font-size": 13, fill: C.red });
      TX(g, 620, 336, "raw topics (orange) keep drifting", { "font-size": 13, fill: C.orange });
      TX(g, 700, 400, "refined topics (blue) hold flat", { "font-size": 13, fill: C.blue });
      TX(g, 90, 476, "so generation runs on a sample: 1,000 Bills / 1,100 Wiki documents, not the full corpus", { "font-size": 14, fill: C.sub });
    });

  /* ---------- scene 4: refinement ---------- */
  step("Refinement: embeddings flag semantic twins (cos >= 0.5), the LLM merges real duplicates, and a frequency filter deletes one-off topics.",
    null, function (g) {
      panel(g, 40, 110, 430, 250, "Merge near-duplicates");
      S("rect", { x: 62, y: 175, width: 175, height: 46, rx: 9, fill: C.panel, stroke: C.orange }, g);
      TX(g, 78, 203, "Agricultural Policy", { "font-size": 14, fill: C.ink });
      S("rect", { x: 282, y: 175, width: 165, height: 46, rx: 9, fill: C.panel, stroke: C.orange }, g);
      TX(g, 298, 203, "Farm Bill Rules", { "font-size": 14, fill: C.ink });
      S("line", { x1: 240, y1: 198, x2: 279, y2: 198, stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 258, 160, "cos >= 0.5", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      arrow(g, 253, 232, 253, 268, C.dim);
      TX(g, 255, 292, "LLM reviews 5 flagged pairs", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 255, 322, "true duplicates get merged", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      panel(g, 490, 110, 430, 250, "Prune rare topics");
      S("rect", { x: 512, y: 175, width: 250, height: 46, rx: 9, fill: C.panel, stroke: C.line }, g);
      TX(g, 528, 203, "\"Culture\": 23 / 32,661 bills", { "font-size": 14, fill: C.sub });
      xmark(g, 800, 198, 14);
      bullets(g, 512, 265, ["Drop topics under 10 docs (Bills)", "or under 5 docs (Wiki)", "One-off topics are exploration noise"], C.sub, 14, 28);
      bullets(g, 40, 400, ["Similarity casts the net; the LLM decides what really duplicates", "Payoff: misaligned topics fall 62% -> 30% on Wiki (Table 3)"], C.sub, 15, 30);
    });

  /* ---------- scene 5: stage 2 assignment ---------- */
  step("Stage 2: a cheap model assigns every document a topic and quotes the evidence. A parser retries malformed outputs up to 10 times.",
    null, function (g) {
      panel(g, 40, 110, 380, 175, "Bill summary");
      TX(g, 62, 180, "\"...repeal of the agricultural", { "font-size": 15, fill: C.sub });
      TX(g, 62, 205, "export requirements...\"", { "font-size": 15, fill: C.sub });
      arrow(g, 428, 197, 490, 197, C.dim);
      S("rect", { x: 498, y: 160, width: 170, height: 74, rx: 10, fill: "#12242f", stroke: C.blue }, g);
      TX(g, 514, 192, "GPT-3.5-turbo", { "font-size": 16, "font-weight": 700, fill: C.blue });
      TX(g, 514, 216, "temperature 0", { "font-size": 12, fill: C.dim });
      arrow(g, 676, 197, 726, 197, C.dim);
      S("rect", { x: 734, y: 118, width: 186, height: 158, rx: 10, fill: C.panel, stroke: C.teal }, g);
      TX(g, 752, 152, "Agriculture", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(g, 752, 184, "\"...repeal of the", { "font-size": 13, fill: C.sub });
      TX(g, 752, 204, "agricultural export", { "font-size": 13, fill: C.sub });
      TX(g, 752, 224, "requirements...\"", { "font-size": 13, fill: C.sub });
      TX(g, 752, 254, "quote = evidence", { "font-size": 12, fill: C.dim });
      panel(g, 40, 320, 880, 150, "Self-correction");
      bullets(g, 62, 382, ["Parser checks every output; \"None\" or \"Error\" triggers a retry", "Up to 10 retries with feedback - all parsing issues resolved in the paper", "Runs over 15,242 Bills + 8,024 Wiki documents held out from generation"], C.sub, 15, 29);
    });

  /* ---------- scene 6: headline result ---------- */
  step("Headline: 0.74 harmonic-mean purity on human Wikipedia topics - 0.10 above LDA, the strongest baseline.",
    null, function (g) {
      panel(g, 40, 110, 880, 310, "Table 1 - P1 (harmonic-mean purity), refined Wiki topics");
      var rows = [
        ["LDA", 0.64, C.dim],
        ["SeededLDA", 0.62, C.dim],
        ["BERTopic", 0.58, C.dim],
        ["TopicGPT", 0.74, C.teal]
      ];
      for (var i = 0; i < rows.length; i++) {
        var y = 185 + i * 52, r = rows[i];
        var w = 520 * r[1] / 0.8;
        TX(g, 210, y + 19, r[0], { "font-size": 14, fill: C.sub, "text-anchor": "end" });
        S("rect", { x: 230, y: y, width: w, height: 27, rx: 5, fill: r[2], opacity: 0.9 }, g);
        TX(g, 240 + w, y + 19, r[1].toFixed(2), { "font-size": 15, "font-weight": 700, fill: C.ink });
      }
      TX(g, 40, 460, "+0.10 P1 over the best baseline - with topics you can actually read", { "font-size": 16, "font-weight": 700, fill: C.teal });
    });  function mount(el) {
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
      headTx.textContent = ["LDA topics: word soup with no name", "TopicGPT: every topic is a sentence", "Stage 1: GPT-4 grows the topic list", "Refine: merge twins, prune rare topics", "Stage 2: assignment with quoted evidence", "Table 1: P1 on human Wiki topics"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  TopicGPT: A Prompt-based Topic Modeling Framework (Pham, Hoyle, Sun, Resnik, Iyyer; NAACL 2024)";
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