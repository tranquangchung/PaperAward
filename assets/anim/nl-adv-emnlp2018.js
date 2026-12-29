/* GENERATING NATURAL LANGUAGE ADVERSARIAL EXAMPLES - animation.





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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }


  function F(t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); }
  function O(el, v) { el.setAttribute("opacity", v); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }

  /* ---------- scene 1: why gradients fail on words ---------- */
  step("In images, tiny pixel shifts are invisible. In language, every change is perceptible.",
    "Words are discrete tokens - the loss has no gradient with respect to them.", function (g) {
    var b1 = box(g, 40, 120, 420, 170, C.blue);
    txt(g, 60, 150, "THE IMAGE RECIPE", { "font-size": 15.5, fill: C.blue, "font-weight": 700 });
    txt(g, 60, 178, "perturb many pixels at once", { "font-size": 14.5, fill: C.ink });
    txt(g, 60, 202, "gradients flow through continuous pixels", { "font-size": 14.5, fill: C.sub });
    txt(g, 60, 226, "change invisible to the human eye", { "font-size": 14.5, fill: C.sub });
    txt(g, 60, 256, "FGSM, DeepFool, adversarial training", { "font-size": 14, fill: C.dim });
    var b2 = box(g, 520, 120, 400, 170, C.red);
    txt(g, 540, 150, "LANGUAGE BREAKS IT", { "font-size": 15.5, fill: C.red, "font-weight": 700 });
    txt(g, 540, 178, "words are discrete tokens", { "font-size": 14.5, fill: C.ink });
    txt(g, 540, 202, "no gradient of the loss w.r.t. input words", { "font-size": 14.5, fill: C.sub });
    txt(g, 540, 226, "embedding shifts break grammar; swaps look odd", { "font-size": 14.5, fill: C.sub });
    txt(g, 540, 256, "every substitution is perceptible", { "font-size": 14, fill: C.dim });
    arrow(g, 470, 200, 512, 200, C.sub, true);
    var n1 = txt(g, 40, 330, "so this paper searches with a genetic algorithm instead - no gradients, no model internals", { "font-size": 15, fill: C.ink });
    var n2 = txt(g, 40, 356, "black-box attacker: only queries and label confidences", { "font-size": 14, fill: C.sub });
    var n3 = txt(g, 40, 392, "and a hard rule: the swap must keep the sentence readable", { "font-size": 15, fill: C.orange, "font-weight": 700 });
    return { update: function (t) {
      O(b1, F(t, 0, 0.2)); O(b2, F(t, 0.2, 0.4));
      O(n1, F(t, 0.5, 0.65)); O(n2, F(t, 0.6, 0.75)); O(n3, F(t, 0.8, 0.95));
    } };
  });

  /* ---------- scene 2: the Perturb subroutine ---------- */
  step("Perturb: one call = one readable word swap chosen by three filters.",
    "GloVe counter-fitted for synonyms, Google 1B-word LM for grammar, victim for direction.", function (g) {
    var steps = [["1. PICK WORD w", "prob. proportional to its\\nneighbor count; articles and\\nprepositions excluded", C.blue],
                 ["2. NEIGHBORS", "GloVe words within Euclid.\\ndelta = 0.5, counter-fitted\\nso neighbors are synonyms", C.purple],
                 ["3. LM FILTER", "Google 1B-word LM scores\\ncontext fits; keep top K = 4\\ncandidates", C.orange],
                 ["4. BEST SWAP", "the candidate maximizing\\nthe victim's target-label\\nprobability goes in", C.teal]];
    var boxes = [];
    for (var i = 0; i < 4; i++) {
      var x = 40 + i * 232;
      var b = box(g, x, 120, 208, 130, steps[i][2]);
      boxes.push(b);
      txt(g, x + 16, 148, steps[i][0], { "font-size": 14, fill: steps[i][2], "font-weight": 700 });
      var lines = steps[i][1].split("\\n");
      for (var j = 0; j < lines.length; j++)
        txt(g, x + 16, 176 + j * 24, lines[j], { "font-size": 13, fill: C.sub });
      if (i < 3) arrow(g, x + 210, 185, x + 230, 185, C.sub);
    }
    var ex = box(g, 40, 290, 880, 76, C.line);
    txt(g, 60, 318, "from Table 1:  \"terrible acting, terrible plot\"  ->  \"horrific acting, horrific plot\"", { "font-size": 14.5, fill: C.ink });
    txt(g, 60, 344, "readable, similar in meaning, and closer to the attacker's label", { "font-size": 13.5, fill: C.dim });
    var q = txt(g, 40, 400, "filters use the attacker's own embedding space - independent of whatever the victim uses", { "font-size": 14, fill: C.sub });
    return { update: function (t) {
      for (var i = 0; i < 4; i++) O(boxes[i], F(t, 0.05 + i * 0.12, 0.2 + i * 0.12));
      O(ex, F(t, 0.6, 0.75)); O(q, F(t, 0.8, 0.95));
    } };
  });

  /* ---------- scene 3: one genetic-algorithm generation ---------- */
  step("One generation: query fitness, keep the best, breed, mutate.",
    "S = 60 members, at most G = 20 generations; a success ends the search early.", function (g) {
    var pops = [];
    for (var i = 0; i < 6; i++) {
      var x = 60 + i * 148;
      var col = i === 2 ? C.teal : C.gray;
      var b = box(g, x, 130, 110, 64, col);
      pops.push(b);
      txt(g, x + 55, 156, "x" + (i + 1), { "font-size": 14, fill: i === 2 ? C.teal : C.sub, "text-anchor": "middle", "font-weight": i === 2 ? 700 : 400 });
      txt(g, x + 55, 180, "f = " + ["0.31", "0.12", "0.86", "0.09", "0.44", "0.18"][i], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    }
    txt(g, 40, 118, "generation g:  fitness = victim's target-label probability, one query per sentence", { "font-size": 13.5, fill: C.dim });
    var s1 = txt(g, 40, 240, "1  success check: any member already predicting the target label? -> return it", { "font-size": 14.5, fill: C.ink });
    var s2 = txt(g, 40, 268, "2  elitism: the best member (x3, f = 0.86) copies unchanged into generation g+1", { "font-size": 14.5, fill: C.teal });
    var s3 = txt(g, 40, 296, "3  parents sampled with probability proportional to normalized fitness", { "font-size": 14.5, fill: C.sub });
    var s4 = txt(g, 40, 324, "4  crossover: child samples each word position from either parent", { "font-size": 14.5, fill: C.sub });
    var s5 = txt(g, 40, 352, "5  mutation: Perturb runs on the child, adding one more label-raising swap", { "font-size": 14.5, fill: C.sub });
    var caps = txt(g, 40, 400, "budget caps keep swaps scarce: max 20% of words (sentiment) / 25% (entailment), G <= 20", { "font-size": 14, fill: C.orange, "font-weight": 700 });
    var ctrl = txt(g, 40, 426, "control: greedy Perturb baseline = step 5 repeated without any population", { "font-size": 13.5, fill: C.dim });
    return { update: function (t) {
      for (var i = 0; i < 6; i++) O(pops[i], F(t, 0.02 + i * 0.03, 0.15 + i * 0.03));
      O(s1, F(t, 0.25, 0.35)); O(s2, F(t, 0.35, 0.45)); O(s3, F(t, 0.45, 0.55));
      O(s4, F(t, 0.55, 0.65)); O(s5, F(t, 0.65, 0.75)); O(caps, F(t, 0.8, 0.9)); O(ctrl, F(t, 0.88, 0.98));
    } };
  });

  /* ---------- scene 4: the Table 1 sentiment flip ---------- */
  step("Table 1, sentiment: four synonym swaps flip a 78%-confident negative review.",
    "IMDB LSTM victim, 90% test accuracy; attacker flips negative -> positive.", function (g) {
    var o = box(g, 40, 120, 880, 96, C.line);
    txt(g, 60, 146, "ORIGINAL   ->   Prediction: Negative (confidence 78.0%)", { "font-size": 14, fill: C.red, "font-weight": 700 });
    txt(g, 60, 172, "\"This movie had terrible acting, terrible plot, and terrible choice of actors. ... the one part I", { "font-size": 13.5, fill: C.ink });
    txt(g, 60, 194, "considered slightly funny ... they didn't understand that theme.\"", { "font-size": 13.5, fill: C.ink });
    var a = box(g, 40, 240, 880, 96, C.teal);
    txt(g, 60, 266, "ADVERSARIAL   ->   Prediction: Positive (confidence 59.8%)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    txt(g, 60, 292, "\"This movie had horrific acting, horrific plot, and horrifying choice of actors. ... the one part I", { "font-size": 13.5, fill: C.ink });
    txt(g, 60, 314, "regarded slightly funny ... mainly youngsters ...\"", { "font-size": 13.5, fill: C.ink });
    var sw = txt(g, 40, 366, "swaps:  terrible x2 -> horrific / horrifying   -   considered -> regarded   -   kids -> youngsters", { "font-size": 14.5, fill: C.orange, "font-weight": 700 });
    var hm = txt(g, 40, 396, "a human reads the same pan as before; only the model's label moved", { "font-size": 14, fill: C.sub });
    return { update: function (t) {
      O(o, F(t, 0, 0.2)); O(a, F(t, 0.3, 0.5)); O(sw, F(t, 0.6, 0.75)); O(hm, F(t, 0.8, 0.95));
    } };
  });

  /* ---------- scene 5: the Table 2 entailment flip ---------- */
  step("Table 2, entailment: one word in the hypothesis flips 86% entailment to contradiction.",
    "SNLI victim, 83% accuracy; only the hypothesis is editable, hypotheses average 9 words.", function (g) {
    var p = box(g, 40, 120, 880, 60, C.line);
    txt(g, 60, 146, "PREMISE   \"A runner wearing purple strives for the finish line.\"", { "font-size": 14, fill: C.ink });
    txt(g, 60, 168, "(untouched - the attacker may only edit the hypothesis)", { "font-size": 12.5, fill: C.dim });
    var o = box(g, 40, 200, 880, 76, C.line);
    txt(g, 60, 226, "ORIGINAL HYPOTHESIS   ->   Entailment (confidence 86%)", { "font-size": 14, fill: C.red, "font-weight": 700 });
    txt(g, 60, 252, "\"A runner wants to head for the finish line.\"", { "font-size": 13.5, fill: C.ink });
    var a = box(g, 40, 296, 880, 76, C.teal);
    txt(g, 60, 322, "ADVERSARIAL HYPOTHESIS   ->   Contradiction (confidence 43%)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    txt(g, 60, 348, "\"A racer wants to head for the finish line.\"   -   swap: runner -> racer", { "font-size": 13.5, fill: C.ink });
    var why = txt(g, 40, 404, "9-word hypotheses leave few swappable words - which is why entailment stalls at 70% vs sentiment's 97%", { "font-size": 14, fill: C.orange, "font-weight": 700 });
    return { update: function (t) {
      O(p, F(t, 0, 0.15)); O(o, F(t, 0.2, 0.35)); O(a, F(t, 0.45, 0.6)); O(why, F(t, 0.75, 0.9));
    } };
  });

  /* ---------- scene 6: headline results ---------- */
  step("The genetic attack beats greedy Perturb on success and on modification count.",
    "Table 3, and the 20-human study that keeps the examples human-plausible.", function (g) {
    txt(g, 40, 118, "attack success rate (Table 3)", { "font-size": 13.5, fill: C.dim });
    var names = ["Sent.\\nPerturb", "Sent.\\nGenetic", "NLI\\nPerturb", "NLI\\nGenetic"];
    var vals = [52, 97, 0, 70];
    var cols6 = [C.gray, C.teal, C.gray, C.teal];
    var bars = [], vt = [];
    for (var i = 0; i < 4; i++) {
      var x = 90 + i * 220, h = vals[i] * 2.6;
      var b = S("rect", { x: x, y: 380, width: 100, height: 0, fill: cols6[i], rx: 4 }, g);
      bars.push([b, h]);
      var v = TX(g, x + 50, 374, "", { "font-size": 15, fill: vals[i] === 0 ? C.dim : cols6[i], "text-anchor": "middle", "font-weight": 700 });
      vt.push([v, vals[i]]);
      var nm = names[i].split("\\n");
      for (var j = 0; j < 2; j++)
        txt(g, x + 50, 404 + j * 18, nm[j], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    }
    S("line", { x1: 40, y1: 380, x2: 930, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
    var k1 = txt(g, 40, 452, "97% sentiment / 70% entailment - with only 14.7% / 23% of words modified (caps 20% / 25%)", { "font-size": 15, fill: C.teal, "font-weight": 700 });
    var pr = txt(g, 40, 480, "and 20 human volunteers keep the original label on 92.3% of the sentiment flips - similarity 2.23 of 4", { "font-size": 13, fill: C.dim });
    return { update: function (t) {
      var e = ease(Math.min(1, t / 0.7));
      for (var i = 0; i < bars.length; i++) {
        var hh = bars[i][1] * e;
        bars[i][0].setAttribute("height", hh);
        bars[i][0].setAttribute("y", 380 - hh);
        vt[i][0].textContent = vals[i] === 0 ? "0 successes" : (vals[i] * e).toFixed(0) + "%";
        vt[i][0].setAttribute("y", 380 - hh - 8);
        O(vt[i][0], e > 0.95 ? 1 : 0);
      }
      O(k1, F(t, 0.75, 0.9)); O(pr, F(t, 0.85, 1.0));
    } };
  });

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "GENERATING NATURAL LANGUAGE ADVERSARIAL EXAMPLES", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Alzantot et al. (EMNLP 2018): genetic word swaps flip sentiment 97%, entailment 70%; humans stay at 92.3%", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

    /* state */
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.title = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };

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