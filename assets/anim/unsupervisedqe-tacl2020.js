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

  /* ---------- Scene 1: two roads ---------- */
  step(
    "Supervised QE learns quality from thousands of human labels. Unsupervised QE reads signals the MT system already produces.",
    "",
    function (g) {
      var p = panel(g, 40, 110, 420, 240, "Supervised QE", C.orange);
      bullets(g, 60, 175, [
        "Learns quality from human annotations",
        "7K DA-scored sentences per language pair",
        "PredEst, BERT-BiRNN (trained)",
        "New pair or new MT system: re-annotate"
      ], C.sub, 15, 34);
      xmark(g, 430, 130, 9);
      var q = panel(g, 500, 110, 420, 240, "Unsupervised QE (this paper)", C.teal);
      bullets(g, 520, 175, [
        "No training, no resources beyond the MT",
        "Reads NMT internals as a by-product",
        "Probabilities + dropout + attention",
        "Works for any pair you can decode"
      ], C.ink, 15, 34);
      S("rect", { x: 40, y: 385, width: 880, height: 62, rx: 12, fill: C.panel, stroke: C.teal }, g);
      TX(g, 480, 424, "Same 6 pairs, same human judgments: trained vs untrained quality models", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      return null;
    }
  );

  /* ---------- Scene 2: Group I softmax ---------- */
  step(
    "One decode pass already leaks quality: average log-probability (TP), output entropy, and the spread of per-word probabilities.",
    "",
    function (g) {
      var bx = [{ x: 40, w: 170, t: "source sentence x" }, { x: 290, w: 220, t: "Transformer NMT" }, { x: 590, w: 190, t: "translation y" }];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: bx[i].x, y: 115, width: bx[i].w, height: 46, rx: 10, fill: C.panel, stroke: C.line }, g);
        TX(g, bx[i].x + bx[i].w / 2, 143, bx[i].t, { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      }
      arrow(g, 215, 138, 285, 138, C.dim);
      arrow(g, 515, 138, 585, 138, C.dim);
      S("rect", { x: 40, y: 190, width: 420, height: 120, rx: 12, fill: C.panel, stroke: C.line }, g);
      TX(g, 60, 222, "TP: length-normalized log-probability", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 60, 252, "TP = (1/T) sum_t log p(y_t | y_<t, x)", { "font-size": 15, fill: C.ink });
      TX(g, 60, 282, "Confident model, right words: high TP", { "font-size": 14, fill: C.sub });
      S("rect", { x: 500, y: 190, width: 420, height: 120, rx: 12, fill: C.panel, stroke: C.line }, g);
      TX(g, 520, 222, "Softmax-Ent and Sent-Std", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 520, 252, "Entropy of each output distribution", { "font-size": 14, fill: C.sub });
      TX(g, 520, 282, "Spread of per-word log-probs", { "font-size": 14, fill: C.sub });
      var p = panel(g, 40, 335, 880, 130, "Same TP, different truth (Et-En, human scores 62 vs 1)");
      TX(g, 60, 395, "TP: -0.50 vs -0.48 - indistinguishable", { "font-size": 14, fill: C.dim });
      var good = [0.35, 0.55, 0.45, 0.6, 0.4, 0.5], bad = [0.15, 0.8, 0.1, 0.85, 0.12, 0.9];
      for (var k = 0; k < 6; k++) {
        S("rect", { x: 420 + k * 22, y: 405 - good[k] * 45, width: 14, height: good[k] * 45, rx: 3, fill: C.teal }, g);
        S("rect", { x: 620 + k * 22, y: 405 - bad[k] * 45, width: 14, height: bad[k] * 45, rx: 3, fill: C.red }, g);
      }
      TX(g, 420, 428, "good: moderate profile", { "font-size": 12, fill: C.teal });
      TX(g, 620, 428, "bad: high on 'the/of', low on content", { "font-size": 12, fill: C.red });
      return null;
    }
  );

  /* ---------- Scene 3: Group II MC dropout ---------- */
  step(
    "Dropout left on at test time turns one point estimate into 30 perturbed models - and their spread is a real uncertainty signal.",
    "",
    function (g) {
      var p1 = panel(g, 40, 110, 290, 330, "MC dropout", C.blue);
      bullets(g, 60, 170, [
        "Dropout ON at test time",
        "rate 0.3 (as in training)",
        "N = 30 forward passes",
        "each pass: perturbed theta_n",
        "approximates the posterior"
      ], C.sub, 14, 32);
      var p2 = panel(g, 350, 110, 260, 330, "Pass statistics", C.teal);
      bullets(g, 370, 170, [
        "D-TP: mean TP over passes",
        "D-Var: variance",
        "D-Combo: 1 - D-TP / D-Var",
        "",
        "D-TP beats plain TP",
        "on all 6 pairs"
      ], C.ink, 14, 32);
      var p3 = panel(g, 630, 110, 290, 330, "Hypotheses: D-Lex-Sim", C.purple);
      S("rect", { x: 650, y: 150, width: 250, height: 120, rx: 10, fill: C.bg, stroke: C.teal }, g);
      TX(g, 665, 175, "Good sentence:", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(g, 665, 200, "split / viewpoints / gap", { "font-size": 13, fill: C.sub });
      TX(g, 665, 222, "valid paraphrases ->", { "font-size": 13, fill: C.sub });
      TX(g, 665, 244, "high METEOR similarity", { "font-size": 13, fill: C.sub });
      S("rect", { x: 650, y: 290, width: 250, height: 120, rx: 10, fill: C.bg, stroke: C.red }, g);
      TX(g, 665, 315, "Bad sentence:", { "font-size": 14, "font-weight": 700, fill: C.red });
      TX(g, 665, 340, "silver thread / greed", { "font-size": 13, fill: C.sub });
      TX(g, 665, 362, "silver bullet / coffin", { "font-size": 13, fill: C.sub });
      TX(g, 665, 384, "hypotheses wander ->", { "font-size": 13, fill: C.sub });
      TX(g, 665, 406, "low similarity", { "font-size": 13, fill: C.sub });
      return null;
    }
  );

  /* ---------- Scene 4: Group III attention ---------- */
  step(
    "Sharp attention says 'I knew which source word to translate'. Diffuse attention is a weaker signal - and averaging heads hides it.",
    "",
    function (g) {
      var p = panel(g, 40, 110, 420, 330, "Attention over source words", C.blue);
      TX(g, 60, 165, "sharp (aligned words):", { "font-size": 14, fill: C.sub });
      var sharp = [0.75, 0.12, 0.07, 0.06];
      for (var i = 0; i < 4; i++) S("rect", { x: 60 + i * 90, y: 175, width: 70, height: 14 + sharp[i] * 46, rx: 4, fill: C.teal, opacity: 0.85 }, g);
      TX(g, 60, 270, "diffuse (scanning):", { "font-size": 14, fill: C.sub });
      var diff = [0.34, 0.3, 0.26, 0.22];
      for (var j = 0; j < 4; j++) S("rect", { x: 60 + j * 90, y: 280, width: 70, height: 14 + diff[j] * 46, rx: 4, fill: C.orange, opacity: 0.85 }, g);
      TX(g, 60, 390, "Att-Ent = -(1/I) sum_ij a_ij log a_ij", { "font-size": 15, fill: C.ink });
      TX(g, 60, 418, "high entropy = unfocused attention", { "font-size": 13, fill: C.dim });
      var q = panel(g, 500, 110, 420, 330, "Aggregating heads and layers", C.purple);
      bullets(g, 520, 170, [
        "AW:Ent-Min, AW:Ent-Avg over heads",
        "best head/layer beats both",
        "",
        "But: weakest family overall",
        "AW:Ent-Min on En-De: r = 0.000",
        "and best head/layer needs labels",
        "- not fully unsupervised"
      ], C.sub, 14, 32);
      return null;
    }
  );

  /* ---------- Scene 5: correlations ---------- */
  step(
    "Pearson r against human DA on Si-En (low-resource): dropout hypotheses beat the trained PredEst, and edge past BERT-BiRNN.",
    "",
    function (g) {
      TX(g, 60, 130, "Pearson r vs human DA  -  Si-En (low-resource)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var rows = [
        ["D-Lex-Sim (ours)", 0.513, C.teal],
        ["BERT-BiRNN", 0.473, C.purple],
        ["D-TP (ours)", 0.460, C.blue],
        ["TP (ours)", 0.399, C.blue],
        ["PredEst", 0.374, C.orange]
      ];
      var vmax = 0.6, x0 = 240, wMax = 520;
      for (var i = 0; i < rows.length; i++) {
        var y = 160 + i * 42, r = rows[i];
        TX(g, x0 - 14, y + 17, r[0], { "font-size": 14, fill: C.sub, "text-anchor": "end" });
        var w = Math.max(4, wMax * r[1] / vmax);
        S("rect", { x: x0, y: y, width: w, height: 24, rx: 5, fill: r[2], opacity: 0.9 }, g);
        TX(g, x0 + w + 10, y + 17, r[1].toFixed(3), { "font-size": 14, "font-weight": 700, fill: C.ink });
      }
      S("rect", { x: 40, y: 385, width: 880, height: 92, rx: 12, fill: C.panel, stroke: C.line }, g);
      TX(g, 60, 418, "En-De (high-resource): r stays 0.15-0.32 for every method -", { "font-size": 15, fill: C.sub });
      TX(g, 60, 446, "translations are uniformly good (DA avg 84.8), little variance left to detect.", { "font-size": 15, fill: C.sub });
      return null;
    }
  );

  /* ---------- Scene 6: headline ---------- */
  step(
    "Zero labels, zero training: uncertainty-aware indicators from the MT system itself rival supervised QE, and hold up under domain shift.",
    "",
    function (g) {
      var cards = [
        { x: 40, v: "0.513", c: C.teal, l1: "D-Lex-Sim r on Si-En", l2: "supervised PredEst: 0.374" },
        { x: 345, v: "-0.685", c: C.orange, l1: "D-TP on out-of-domain", l2: "TP barely moves: -0.445" },
        { x: 650, v: "0", c: C.purple, l1: "labels and training needed", l2: "just run the MT system" }
      ];
      for (var i = 0; i < 3; i++) {
        var cd = cards[i];
        S("rect", { x: cd.x, y: 120, width: 270, height: 150, rx: 12, fill: C.panel, stroke: C.line }, g);
        TX(g, cd.x + 135, 190, cd.v, { "font-size": 42, "font-weight": 800, fill: cd.c, "text-anchor": "middle" });
        TX(g, cd.x + 135, 224, cd.l1, { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        TX(g, cd.x + 135, 248, cd.l2, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      S("rect", { x: 40, y: 310, width: 880, height: 110, rx: 12, fill: C.panel, stroke: C.teal }, g);
      TX(g, 480, 352, "Quality signals are by-products: ensemble or dropout uncertainty", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 480, 384, "rivals trained QE models - and reacts when the domain shifts.", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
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
      headTx.textContent = ["The MT system is its own sensor", "Group I: read the softmax", "Group II: MC dropout", "Group III: attention entropy", "Correlations on six language pairs", "Quality estimation with zero labels"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Unsupervised Quality Estimation for NMT (Fomicheva et al.; TACL 2020)";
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