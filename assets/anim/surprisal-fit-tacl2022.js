// Why Does Surprisal From Larger LMs Provide a Poorer Fit to Human Reading Times? (Oh & Schuler, TACL 2022)
// Shared engine from the animation template; the scenes below tell the paper's story.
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
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

step("Surprisal: how surprised is a model?", "surprisal = -log P(word | context); low surprisal = expected, high = surprising", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 480, 118, "the idea: score every word by how unexpected it is", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }), 0);
  F(TX(g, 480, 168, "S(w) = -log P(w | context)", { "font-size": 26, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.05);
  F(S("rect", { x: 110, y: 200, width: 310, height: 230, rx: 12, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g), 0.1);
  F(TX(g, 265, 230, "common verb", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }), 0.15);
  F(TX(g, 265, 262, "raised", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.15);
  F(S("rect", { x: 235, y: 350, width: 60, height: 40, rx: 4, fill: C.teal }, g), 0.3);
  F(TX(g, 227, 366, "P = 0.7", { "font-size": 13, fill: C.sub, "text-anchor": "end" }), 0.3);
  F(TX(g, 265, 415, "S = 0.51 bits", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }), 0.35);
  F(S("rect", { x: 540, y: 200, width: 310, height: 230, rx: 12, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g), 0.15);
  F(TX(g, 695, 230, "after a name", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }), 0.2);
  F(TX(g, 695, 262, "Presley", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.2);
  F(S("rect", { x: 665, y: 270, width: 60, height: 120, rx: 4, fill: C.orange }, g), 0.35);
  F(TX(g, 657, 286, "P = 0.3", { "font-size": 13, fill: C.sub, "text-anchor": "end" }), 0.35);
  F(TX(g, 695, 415, "S = 1.74 bits", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" }), 0.4);
  F(TX(g, 480, 462, "readers slow down on high-surprisal words -- that is the hypothesis under test", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }), 0.6);
  return { update: function (t) { for (var i = 0; i < els.length; i++) els[i][0].setAttribute("opacity", ease(clamp(2 * t - els[i][1], 0, 1))); } };
});
step("The test battery: 17 models, 2 corpora", "GPT-2, GPT-Neo and OPT variants up to 66B parameters; every model scores the same sentences", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(S("rect", { x: 40, y: 130, width: 430, height: 260, rx: 12, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g), 0);
  F(TX(g, 60, 168, "17 language models", { "font-size": 17, "font-weight": 700, fill: C.ink }), 0.05);
  var fam = [["GPT-2", "4 sizes -- 124M to 1558M params", C.teal], ["GPT-Neo", "5 sizes -- up to 20B params", C.teal], ["OPT", "8 sizes -- up to 66B params", C.teal]];
  for (var i = 0; i < 3; i++) {
    F(TX(g, 60, 212 + 52 * i, fam[i][0], { "font-size": 16, "font-weight": 700, fill: fam[i][2] }), 0.15 + 0.08 * i);
    F(TX(g, 170, 212 + 52 * i, fam[i][1], { "font-size": 14, fill: C.sub }), 0.15 + 0.08 * i);
  }
  F(TX(g, 60, 366, "Table 1: layers, heads, embeddings, params", { "font-size": 13, fill: C.dim }), 0.45);
  F(S("rect", { x: 500, y: 130, width: 420, height: 260, rx: 12, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g), 0.1);
  F(TX(g, 520, 168, "2 eye-tracking corpora", { "font-size": 17, "font-weight": 700, fill: C.ink }), 0.15);
  F(TX(g, 520, 212, "Natural Stories", { "font-size": 16, "font-weight": 700, fill: C.blue }), 0.25);
  F(TX(g, 520, 238, "181 readers -- 770,102 observations", { "font-size": 14, fill: C.sub }), 0.25);
  F(TX(g, 520, 286, "Dundee", { "font-size": 16, "font-weight": 700, fill: C.blue }), 0.35);
  F(TX(g, 520, 312, "10 readers -- 195,507 observations", { "font-size": 14, fill: C.sub }), 0.35);
  F(TX(g, 520, 360, "each corpus split: exploratory + held-out", { "font-size": 13, fill: C.dim }), 0.45);
  F(TX(g, 480, 445, "every model reads every sentence and predicts the next word", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }), 0.6);
  return { update: function (t) { for (var i = 0; i < els.length; i++) els[i][0].setAttribute("opacity", ease(clamp(2 * t - els[i][1], 0, 1))); } };
});
step("Paradox, part 1: perplexity keeps improving", "more parameters means lower perplexity on held-out text -- across all three families", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 480, 112, "GPT-2 124M -- 1558M   |   GPT-Neo up to 20B   |   OPT up to 66B", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }), 0);
  F(S("line", { x1: 120, y1: 400, x2: 840, y2: 400, stroke: C.line, "stroke-width": 2 }, g), 0.05);
  F(S("line", { x1: 120, y1: 400, x2: 120, y2: 150, stroke: C.line, "stroke-width": 2 }, g), 0.05);
  F(TX(g, 130, 160, "perplexity", { "font-size": 14, fill: C.dim }), 0.1);
  F(TX(g, 480, 430, "model size (parameters)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }), 0.1);
  F(S("path", { d: "M 150 185 C 380 205 560 300 815 372", fill: "none", stroke: C.teal, "stroke-width": 3 }, g), 0.25);
  F(S("polygon", { points: "815,364 833,374 815,384", fill: C.teal }, g), 0.5);
  F(TX(g, 160, 222, "small models", { "font-size": 13, fill: C.sub }), 0.3);
  F(TX(g, 800, 340, "large models", { "font-size": 13, fill: C.sub, "text-anchor": "end" }), 0.55);
  F(TX(g, 830, 190, "low perplexity = good text prediction", { "font-size": 14, fill: C.sub, "text-anchor": "end" }), 0.6);
  F(TX(g, 480, 462, "schematic: scaling up reliably predicts held-out text better", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }), 0.7);
  return { update: function (t) { for (var i = 0; i < els.length; i++) els[i][0].setAttribute("opacity", ease(clamp(2 * t - els[i][1], 0, 1))); } };
});
step("Paradox, part 2: but reading-time fit falls", "5 of 6 slopes significant at p < 0.05; the binomial test across the 6 results is significant", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(S("line", { x1: 120, y1: 400, x2: 840, y2: 400, stroke: C.line, "stroke-width": 2 }, g), 0);
  F(S("line", { x1: 120, y1: 400, x2: 120, y2: 150, stroke: C.line, "stroke-width": 2 }, g), 0);
  F(TX(g, 130, 160, "fit to reading times (delta LL)", { "font-size": 14, fill: C.dim }), 0.05);
  F(TX(g, 480, 430, "model size (parameters)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }), 0.05);
  F(S("path", { d: "M 150 190 C 380 220 560 320 815 382", fill: "none", stroke: C.red, "stroke-width": 3 }, g), 0.2);
  F(S("polygon", { points: "815,374 833,384 815,394", fill: C.red }, g), 0.45);
  F(S("rect", { x: 560, y: 150, width: 300, height: 92, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g), 0.3);
  F(TX(g, 580, 178, "held-out test, one per corpus:", { "font-size": 13, fill: C.dim }), 0.35);
  F(TX(g, 580, 204, "5 of 6 slopes p < 0.05", { "font-size": 16, "font-weight": 700, fill: C.teal }), 0.4);
  F(TX(g, 580, 228, "GPT-2 on Natural Stories: p = 0.07", { "font-size": 13, fill: C.sub }), 0.45);
  F(TX(g, 160, 228, "small models", { "font-size": 13, fill: C.sub }), 0.25);
  F(TX(g, 800, 352, "large models", { "font-size": 13, fill: C.sub, "text-anchor": "end" }), 0.5);
  F(TX(g, 480, 462, "delta LL measures how much better surprisal explains human reading times", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }), 0.65);
  return { update: function (t) { for (var i = 0; i < els.length; i++) els[i][0].setAttribute("opacity", ease(clamp(2 * t - els[i][1], 0, 1))); } };
});
step("Where the mispredictions live", "big models predict names too cheaply and read function words too optimistically", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(S("rect", { x: 40, y: 130, width: 430, height: 260, rx: 12, fill: "#141b23", stroke: C.orange, "stroke-width": 1.5 }, g), 0);
  F(TX(g, 60, 168, "UNDERPREDICTED -- humans slower", { "font-size": 15, "font-weight": 700, fill: C.orange }), 0.05);
  F(TX(g, 60, 208, "named entities (Elvis Presley)", { "font-size": 15, "font-weight": 700, fill: C.ink }), 0.15);
  F(TX(g, 60, 238, "top-2 subset in every corpus-by-LM test", { "font-size": 14, fill: C.sub }), 0.2);
  F(TX(g, 60, 268, "LM: Presley after Elvis is cheap", { "font-size": 14, fill: C.sub }), 0.3);
  F(TX(g, 60, 298, "humans: names take extra time to read", { "font-size": 14, fill: C.sub }), 0.35);
  F(TX(g, 60, 340, "smallest vs largest LM: over 2 bits gap", { "font-size": 15, "font-weight": 700, fill: C.orange }), 0.5);
  F(S("rect", { x: 500, y: 130, width: 420, height: 260, rx: 12, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5 }, g), 0.1);
  F(TX(g, 520, 168, "OVERPREDICTED -- humans faster", { "font-size": 15, "font-weight": 700, fill: C.blue }), 0.15);
  F(TX(g, 520, 208, "modals, conjunctions", { "font-size": 15, "font-weight": 700, fill: C.ink }), 0.25);
  F(TX(g, 520, 238, "function words: compensatory overprediction", { "font-size": 14, fill: C.sub }), 0.3);
  F(TX(g, 520, 268, "modals gap: less than 1 bit between variants", { "font-size": 14, fill: C.sub }), 0.4);
  F(TX(g, 520, 298, "models are too sure these words are easy", { "font-size": 14, fill: C.sub }), 0.45);
  F(TX(g, 520, 340, "opposite trend for GPT-2 and GPT-Neo", { "font-size": 15, "font-weight": 700, fill: C.blue }), 0.55);
  F(TX(g, 480, 445, "mispredictions on these subsets worsen as models get larger", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }), 0.7);
  return { update: function (t) { for (var i = 0; i < els.length; i++) els[i][0].setAttribute("opacity", ease(clamp(2 * t - els[i][1], 0, 1))); } };
});
step("Headline: bigger is not more human", "memorization is the suspect: models that reproduce text verbatim predict readers worse", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 480, 190, "Bigger is not more human", { "font-size": 40, "font-weight": 800, fill: C.ink, "text-anchor": "middle" }), 0.05);
  F(TX(g, 480, 232, "the LM that predicts text best fits human reading worst", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }), 0.1);
  F(S("rect", { x: 90, y: 280, width: 370, height: 76, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g), 0.25);
  F(TX(g, 275, 312, "verbatim memorization grows", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }), 0.3);
  F(TX(g, 275, 338, "with model scale (Carlini et al. 2022)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), 0.3);
  F(S("rect", { x: 500, y: 280, width: 370, height: 76, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g), 0.35);
  F(TX(g, 685, 312, "attention acts as a lookup", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }), 0.4);
  F(TX(g, 685, 338, "table of bigram facts (Elhage et al. 2021)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), 0.4);
  F(TX(g, 480, 410, "underpredict content words -- overpredict function words", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.55);
  F(TX(g, 480, 442, "names, entities, nouns, adjectives  vs  modals, conjunctions", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }), 0.6);
  F(TX(g, 480, 470, "one caveat: training data size confounds scale (GPT-2 ~15B tokens vs OPT ~180B)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }), 0.7);
  return { update: function (t) { for (var i = 0; i < els.length; i++) els[i][0].setAttribute("opacity", ease(clamp(2 * t - els[i][1], 0, 1))); } };
});

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    TX(svg, 40, 54, "Bigger LMs Fit Reading Worse", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Oh and Schuler, TACL 2022 -- surprisal vs human reading times", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { st: st, g: grp, api: st.build(grp) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl button{min-height:44px}" +
      ".pwa-nav{background:#3b82f6;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-size:15px;cursor:pointer}" +
      ".pwa-play{background:#2dd4bf;color:#0e1217;border:0;border-radius:8px;padding:8px 14px;font-size:15px;font-weight:700;cursor:pointer}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap";
    var prevB = document.createElement("button"); prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    var playB = document.createElement("button"); playB.className = "pwa-play"; playB.textContent = "Pause";
    var nextB = document.createElement("button"); nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;line-height:1.35";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim;
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(window.location.search);
    var qStep = parseInt(q.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      playB.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    prevB.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; };
    nextB.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; };
    playB.onclick = function () { playing = !playing; last = null; };
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      if (style.parentNode) style.parentNode.removeChild(style);
    };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();
