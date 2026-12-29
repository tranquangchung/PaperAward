/* PaperAward animation — Linguistic Regularities in Continuous Space Word Representations,
   id: linguistic-regularities-naacl2013. Engine: vanilla JS + inline SVG, 5 scenes. */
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
    step("Vectors fall out of the input matrix", "RNNLM trained on 320M Broadcast News words, 82k vocabulary; nothing supervises syntax or morphology.", function (g) {
      head(g, "A Language Model Hides a Dictionary");
      S("rect", { x: 100, y: 180, width: 36, height: 130, fill: C.line }, g);
      TX(g, 96, 170, "w(t)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      arrow(g, 136, 245, 236, 245, C.sub);
      TX(g, 170, 232, "U", { "font-size": 16, "font-weight": 800, fill: C.teal });
      S("rect", { x: 240, y: 205, width: 36, height: 80, fill: C.line }, g);
      TX(g, 236, 195, "s(t)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      S("rect", { x: 150, y: 360, width: 36, height: 60, fill: C.line }, g);
      TX(g, 96, 396, "s(t-1)", { "font-size": 14, fill: C.sub });
      arrow(g, 244, 292, 190, 356, C.dim);
      TX(g, 205, 330, "W", { "font-size": 15, "font-weight": 700, fill: C.sub });
      arrow(g, 276, 245, 376, 245, C.sub);
      TX(g, 310, 232, "V", { "font-size": 16, "font-weight": 800, fill: C.teal });
      S("rect", { x: 380, y: 195, width: 36, height: 100, fill: C.line }, g);
      TX(g, 376, 185, "y(t)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      for (var i = 0; i < 5; i++) { arrow(g, 416, 210 + i * 18, 460, 210 + i * 18, C.dim); }
      S("rect", { x: 560, y: 175, width: 140, height: 100, fill: C.line }, g);
      S("rect", { x: 595, y: 175, width: 2, height: 100, fill: C.bg }, g);
      S("rect", { x: 665, y: 175, width: 2, height: 100, fill: C.bg }, g);
      S("rect", { x: 632, y: 175, width: 33, height: 100, fill: C.teal, opacity: 0.55 }, g);
      TX(g, 566, 232, "U", { "font-size": 16, "font-weight": 800, fill: C.ink });
      arrow(g, 648, 279, 648, 306, C.teal);
      chip(g, 524, 310, 300, 44, "columns of U = word vectors", C.teal);
      chip(g, 524, 366, 300, 44, "one column per vocabulary word", C.blue);
      chip(g, 40, 430, 880, 44, "TRAINING ONLY GUESSES THE NEXT WORD - THE COLUMNS ARE THE EMBEDDINGS.", C.orange);
      return { update: function (t) {} };
    });
    step("One relation, one constant offset", "Fig. 2 projections: gender/kinship (left) and singular/plural (right) offsets stay parallel in 2-D.", function (g) {
      head(g, "A Relation Is a Constant Vector Step");
      S("rect", { x: 60, y: 160, width: 390, height: 250, fill: "none", stroke: C.line }, g);
      var gp = [["MAN", 100, 330, "WOMAN", 210, 250], ["UNCLE", 175, 355, "AUNT", 290, 275], ["KING", 110, 395, "QUEEN", 230, 330]];
      for (var i = 0; i < gp.length; i++) {
        TX(g, gp[i][1], gp[i][2], gp[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink });
        TX(g, gp[i][4], gp[i][5], gp[i][3], { "font-size": 14, "font-weight": 700, fill: C.ink });
        arrow(g, gp[i][1] + 30, gp[i][2] - 8, gp[i][4] - 14, gp[i][5] + 6, C.blue);
      }
      S("rect", { x: 500, y: 160, width: 390, height: 250, fill: "none", stroke: C.line }, g);
      TX(g, 545, 395, "KING", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, 660, 300, "KINGS", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, 720, 395, "QUEEN", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, 810, 250, "QUEENS", { "font-size": 14, "font-weight": 700, fill: C.ink });
      arrow(g, 585, 380, 665, 315, C.red);
      arrow(g, 760, 380, 820, 268, C.red);
      arrow(g, 600, 392, 710, 392, C.blue);
      chip(g, 40, 430, 880, 44, "SAME STEP DIRECTION FOR EVERY PAIR - THAT STEP IS THE RELATION.", C.teal);
      return { update: function (t) {} };
    });
    step("Eight morphological relations, 8,000 questions", "Built from 267M Penn-Treebank-tagged newswire words; both orderings of every pattern are included.", function (g) {
      head(g, "A Test Set Made of Inflection Patterns");
      var cats = [
        ["JJ / JJR", "JJ / JJS", "JJR / JJS"],
        ["NN / NNS", "NN / NN POS"],
        ["VB / VBD", "VB / VBZ", "VBD / VBZ"]
      ];
      var labels = ["adj base/comp", "adj base/super", "adj comp/super", "noun sing/plur", "noun non-poss/poss", "verb base/past", "verb base/3sg", "verb past/3sg"];
      var k = 0;
      for (var r = 0; r < cats.length; r++) {
        for (var c = 0; c < cats[r].length; c++) {
          var x = 60 + c * 290, y = 170 + r * 62;
          chip(g, x, y, 270, 44, labels[k] + "   x1000", r === 0 ? C.teal : (r === 1 ? C.blue : C.purple));
          k++;
        }
      }
      TX(g, 60, 380, "100 most frequent words per category, 5 random partners each, both orderings", { "font-size": 15, fill: C.sub });
      chip(g, 40, 420, 880, 44, "8 RELATIONS x 1000 QUESTIONS = A NEW SYNTACTIC ANALOGY BENCHMARK.", C.orange);
      return { update: function (t) {} };
    });
    step("Answering king:queen :: man:_", "Unit-normalized vectors; the exact offset spot is usually empty, so cosine search decodes.", function (g) {
      head(g, "Offset Arithmetic Plus One Nearest-Neighbor Search");
      chip(g, 60, 180, 130, 44, "x_king", C.line);
      chip(g, 210, 180, 150, 44, "x_queen", C.line);
      chip(g, 380, 180, 130, 44, "x_man", C.line);
      arrow(g, 190, 202, 210, 202, C.dim);
      arrow(g, 360, 202, 380, 202, C.dim);
      chip(g, 560, 178, 340, 48, "y = x_queen - x_king + x_man", C.teal);
      arrow(g, 510, 202, 560, 202, C.teal);
      arrow(g, 730, 226, 730, 268, C.teal);
      chip(g, 560, 268, 340, 44, "cos(x_w, y) over 82k words", C.blue);
      arrow(g, 730, 312, 730, 352, C.blue);
      chip(g, 610, 352, 240, 48, "answer: woman", C.orange);
      S("rect", { x: 60, y: 270, width: 440, height: 96, fill: "none", stroke: C.line }, g);
      TX(g, 80, 302, "The offset lands between words, never", { "font-size": 15, fill: C.sub });
      TX(g, 80, 326, "exactly on one: the vocabulary search", { "font-size": 15, fill: C.sub });
      TX(g, 80, 350, "picks the closest direction in space.", { "font-size": 15, fill: C.sub });
      chip(g, 40, 420, 880, 44, "ADD THE RELATION OFFSET, SEARCH THE VOCAB, TAKE THE NEAREST VECTOR.", C.teal);
      return { update: function (t) {} };
    });
    step("More dimensions, more regularity", "Percent correct on 8,000 syntactic analogies (Table 2); guessing scores a fraction of a percent.", function (g) {
      head(g, "RNN Vectors Beat LSA and Keep Improving with Size");
      var bars = [["LSA-320", 16.5, C.dim], ["RNN-80", 16.2, C.blue], ["RNN-640", 34.7, C.teal], ["RNN-1600", 39.6, C.teal]];
      var base = 400, maxH = 190, maxV = 45;
      var rects = [];
      for (var i = 0; i < bars.length; i++) {
        var x = 80 + i * 130, dh = bars[i][1] / maxV * maxH;
        var r = S("rect", { x: x, y: base, width: 76, height: 0, fill: bars[i][2], "data-h": dh }, g);
        rects.push([r, dh, x]);
        TX(g, x - 6, 424, bars[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink });
        TX(g, x + 14, base - dh - 8, bars[i][1] + "%", { "font-size": 14, "font-weight": 800, fill: C.ink });
      }
      S("rect", { x: 620, y: 180, width: 300, height: 150, fill: "none", stroke: C.line }, g);
      TX(g, 640, 212, "SemEval-2012 Task 2:", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 640, 240, "RNN-1600  rho 0.275", { "font-size": 15, fill: C.teal });
      TX(g, 640, 264, "MaxDiff 0.418", { "font-size": 15, fill: C.teal });
      TX(g, 640, 292, "UTD-NB (prev best) 0.230", { "font-size": 14, fill: C.sub });
      TX(g, 640, 314, "LSA-640  0.149", { "font-size": 14, fill: C.sub });
      chip(g, 40, 440, 880, 40, "UNSUPERVISED NEXT-WORD PREDICTION LEAVES USABLE LINGUISTIC STRUCTURE.", C.orange);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.4));
          for (var i = 0; i < rects.length; i++) {
            var h = rects[i][1] * e;
            rects[i][0].setAttribute("height", h);
            rects[i][0].setAttribute("y", base - h);
          }
        }
      };
    });    function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Linguistic Regularities in Continuous Space Word Representations", { "font-size": 21, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "RNNLM word vectors store relations as constant offsets: King - Man + Woman lands on Queen.", { "font-size": 16, fill: C.sub });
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

