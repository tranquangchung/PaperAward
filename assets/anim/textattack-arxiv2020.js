/* PaperAward animation — TextAttack: A Framework for Adversarial Attacks, Data Augmentation, and Adversarial Training in NLP,
   id: textattack-arxiv2020. Engine: vanilla JS + inline SVG, 5 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }

  step("Every published text attack answers the same four questions; TextAttack turns them into interfaces.",
    "Four questions every attack answers: what counts as success, what stays valid, what edits exist, what to try next.",
    function (g) {
      head(g, "An Attack Is Four Modules");
      var seed = S("g", {}, g);
      chip(seed, 45, 158, 76, 34, "SEED", C.blue);
      TX(seed, 140, 181, "“Perfect performance by the actor”", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(seed, 560, 181, "BERT sentiment: Positive (99%)", { "font-size": 15, fill: C.sub });
      var rows = [
        ["GOAL", C.teal, "did the model's prediction change?"],
        ["CONSTRAINTS", C.blue, "still grammatical; meaning kept; no stopword swaps"],
        ["TRANSFORMATION", C.purple, "propose edits - e.g. swap “perfect” for synonym “spotless”"],
        ["SEARCH", C.orange, "which candidate edits to try, in what order"]
      ];
      var groups = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 228 + i * 46;
        var rg = S("g", {}, g);
        chip(rg, 45, y, 190, 34, rows[i][0], rows[i][1]);
        TX(rg, 260, y + 23, rows[i][2], { "font-size": 16, fill: C.sub });
        groups.push(rg);
      }
      var note = S("g", {}, g);
      S("rect", { x: 45, y: 424, width: 870, height: 52, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, note);
      TX(note, 65, 446, "Every published attack answers these four questions -", { "font-size": 14, fill: C.sub });
      TX(note, 65, 466, "so TextAttack makes them interfaces and attacks become recipes.", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          seed.setAttribute("opacity", ease(t / 0.2));
          for (var i = 0; i < groups.length; i++) groups[i].setAttribute("opacity", ease((t - 0.15 - i * 0.12) / 0.18));
          note.setAttribute("opacity", ease((t - 0.7) / 0.25));
        }
      };
    });

  step("TextFooler and the Alzantot genetic attack: same goal and transformation, different search and constraints.",
    "Table 1 maps 16 published attacks onto the four modules - recipes are configuration, not separate codebases.",
    function (g) {
      head(g, "Sixteen Attacks, Sixteen Recipes");
      var cols = [
        { x: 45, name: "textfooler", col: C.blue, src: "Jin et al. (2019)" },
        { x: 480, name: "alzantot", col: C.teal, src: "Alzantot et al. (2018)" }
      ];
      var rows = [
        ["GOAL", ["UntargetedClassification", "UntargetedClassification"]],
        ["SEARCH", ["Greedy-WIR", "GeneticAlgorithm"]],
        ["TRANSFORM", ["WordSwapEmbedding(cf)", "WordSwapEmbedding(cf)"]],
        ["CONSTRAINTS", ["emb-dist, POS, USE-sim", "pct-perturbed, perplexity, LM"]]
      ];
      var gs = [];
      for (var c = 0; c < 2; c++) {
        var cg = S("g", {}, g);
        TX(cg, cols[c].x, 172, cols[c].name, { "font-size": 17, "font-weight": 800, fill: cols[c].col });
        TX(cg, cols[c].x + 120, 172, cols[c].src, { "font-size": 13, fill: C.dim });
        gs.push(cg);
      }
      var rowGs = [];
      for (var r = 0; r < rows.length; r++) {
        var y = 196 + r * 54;
        var rg = S("g", {}, g);
        TX(rg, 45, y + 20, rows[r][0], { "font-size": 13, "font-weight": 700, fill: C.dim });
        for (var c2 = 0; c2 < 2; c2++) {
          var same = rows[r][1][0] === rows[r][1][1];
          var w = c2 ? 290 : 260;
          S("rect", { x: cols[c2].x + 130, y: y, width: w, height: 32, rx: 7, fill: "none", stroke: same ? C.line : (c2 ? C.teal : C.blue), "stroke-width": same ? 1.5 : 2 }, rg);
          TX(rg, cols[c2].x + 145, y + 21, rows[r][1][c2], { "font-size": 14, fill: same ? C.sub : C.ink, "font-family": "ui-monospace,monospace" });
        }
        rowGs.push(rg);
      }
      var note = S("g", {}, g);
      S("rect", { x: 45, y: 424, width: 870, height: 52, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, note);
      TX(note, 65, 446, "Same goal and transformation, different search and constraints: one recipe per paper,", { "font-size": 14, fill: C.sub });
      TX(note, 65, 466, "all runnable against the same 82+ pretrained models in one command.", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", ease((t - i * 0.06) / 0.15));
          for (var j = 0; j < rowGs.length; j++) rowGs[j].setAttribute("opacity", ease((t - 0.15 - j * 0.14) / 0.16));
          note.setAttribute("opacity", ease((t - 0.72) / 0.25));
        }
      };
    });

  step("A single synonym swap flips BERT sentiment - the example from the paper's Figure 1.",
    "Figure 1: one swap - “perfect” to “spotless” - flips BERT sentiment from Positive 99% to Negative 100%.",
    function (g) {
      head(g, "One Word Flips BERT");
      var orig = S("g", {}, g);
      chip(orig, 45, 170, 96, 36, "ORIGINAL", C.blue);
      TX(orig, 165, 194, "“Perfect performance by the actor”", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(orig, 640, 194, "Positive (99%)", { "font-size": 16, "font-weight": 700, fill: C.blue });
      var swap = S("g", {}, g);
      arrow(swap, 300, 226, 300, 286, C.orange);
      TX(swap, 330, 250, "TRANSFORMATION: swap “perfect” → “spotless”", { "font-size": 16, "font-weight": 700, fill: C.orange });
      TX(swap, 330, 274, "SEARCH: greedy by word importance - “perfect” ranks first", { "font-size": 14, fill: C.sub });
      var adv = S("g", {}, g);
      chip(adv, 45, 306, 126, 36, "ADVERSARIAL", C.red);
      TX(adv, 190, 330, "“Spotless performance by the actor”", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(adv, 640, 330, "Negative (100%)", { "font-size": 16, "font-weight": 700, fill: C.red });
      var ok = S("g", {}, g);
      S("rect", { x: 45, y: 380, width: 870, height: 74, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, ok);
      TX(ok, 65, 406, "CONSTRAINTS all pass: 1 of 6 words changed, grammar intact,", { "font-size": 14, fill: C.sub });
      TX(ok, 65, 428, "high embedding similarity, POS match - GOAL: label flipped. 100% confident, 0% wiser.", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          orig.setAttribute("opacity", ease(t / 0.2));
          swap.setAttribute("opacity", ease((t - 0.25) / 0.2));
          adv.setAttribute("opacity", ease((t - 0.5) / 0.2));
          ok.setAttribute("opacity", ease((t - 0.72) / 0.25));
        }
      };
    });

  step("Attacks are not just evaluation: the same modules augment data and train robustness.",
    "One module: evaluate robustness, augment small data, regenerate training sets against current weaknesses.",
    function (g) {
      head(g, "Three Uses, One Machine");
      var src = S("g", {}, g);
      S("rect", { x: 45, y: 252, width: 210, height: 96, rx: 12, fill: "none", stroke: C.purple, "stroke-width": 2 }, src);
      TX(src, 150, 288, "ATTACK MODULE", { "font-size": 15, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(src, 150, 312, "goal + constraints", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(src, 150, 330, "+ transform + search", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var uses = [
        { y: 176, name: "Robustness evaluation", col: C.blue, s: "16 recipes vs 82+ models," },
        { y: 268, name: "Data augmentation", col: C.teal, s: "+5-6 pts at N=100 (WordCNN)" },
        { y: 360, name: "Adversarial training", col: C.orange, s: "23.5% -> 44.7% under deepwordbug" }
      ];
      var arrows = [], boxes = [];
      for (var i = 0; i < uses.length; i++) {
        var u = uses[i];
        arrows.push(arrow(g, 262, 300, 408, u.y + 34, u.col));
        var bg = S("g", {}, g);
        S("rect", { x: 420, y: u.y, width: 495, height: 68, rx: 12, fill: "none", stroke: u.col, "stroke-width": 2 }, bg);
        TX(bg, 444, u.y + 28, u.name, { "font-size": 16, "font-weight": 800, fill: u.col });
        TX(bg, 444, u.y + 52, u.s, { "font-size": 14, fill: C.sub });
        boxes.push(bg);
      }
      var tail = TX(g, 45, 462, "textattack attack / augment / train --attack - one abstraction, three jobs.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          src.setAttribute("opacity", ease(t / 0.2));
          for (var i = 0; i < 3; i++) {
            var o = ease((t - 0.25 - i * 0.15) / 0.18);
            arrows[i].setAttribute("opacity", o);
            boxes[i].setAttribute("opacity", o);
          }
          tail.setAttribute("opacity", ease((t - 0.75) / 0.25));
        }
      };
    });

  step("One four-module abstraction powers benchmarking, augmentation, and adversarial training.",
    "Table 2 and Figure 4: recipes benchmark 16 attacks, harden models, and lift small-data accuracy.",
    function (g) {
      head(g, "Attack. Augment. Harden.");
      var stats = [
        { lab: "BENCHMARK", t: "16", s: "attack recipes from 16", n: "papers, one benchmark env", col: C.blue },
        { lab: "ROBUSTNESS", t: "+21 pts", s: "deepwordbug-attack acc.;", n: "23.5 -> 44.7 on SST-2 LSTM", col: C.teal },
        { lab: "SMALL DATA", t: "+6 pts", s: "augmentation gain at N=100;", n: "merges with baseline by 10^3", col: C.orange }
      ];
      var boxes = [];
      for (var i = 0; i < 3; i++) {
        var x = 45 + i * 300;
        var bg = S("g", {}, g);
        S("rect", { x: x, y: 168, width: 280, height: 130, rx: 12, fill: "none", stroke: stats[i].col, "stroke-width": 2 }, bg);
        TX(bg, x + 18, 196, stats[i].lab, { "font-size": 14, "font-weight": 700, fill: stats[i].col });
        TX(bg, x + 18, 238, stats[i].t, { "font-size": 30, "font-weight": 800, fill: C.ink });
        TX(bg, x + 18, 264, stats[i].s, { "font-size": 13, fill: C.sub });
        TX(bg, x + 18, 282, stats[i].n, { "font-size": 13, fill: C.sub });
        boxes.push(bg);
      }
      var recipe = S("g", {}, g);
      S("rect", { x: 45, y: 326, width: 870, height: 62, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, recipe);
      TX(recipe, 65, 352, "RECIPE: GOAL + CONSTRAINTS + TRANSFORMATION + SEARCH -> ATTACK", { "font-size": 14, "font-weight": 800, fill: C.ink });
      TX(recipe, 65, 376, "-> reuse: Augmenter grows datasets; the loop retrains on regenerated attacks.", { "font-size": 14 });
      var tail = TX(g, 45, 428, "Benchmarking, augmentation, and robustness from one four-module abstraction.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) boxes[i].setAttribute("opacity", ease((t - i * 0.12) / 0.18));
          recipe.setAttribute("opacity", ease((t - 0.4) / 0.2));
          tail.setAttribute("opacity", ease((t - 0.6) / 0.3));
        }
      };
    });
    function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "TextAttack: Attacks, Augmentation, Adversarial Training", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One framework decomposes 16 NLP attacks into goal, constraints, transformation, and search.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();

