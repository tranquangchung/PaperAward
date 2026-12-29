/* PaperAward animation — Hierarchical Attention Networks for Document Classification,
   id: hierarchical-attention-naacl2016. Engine: vanilla JS + inline SVG, 5 scenes. */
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
    step("Documents are words inside sentences inside a whole", "Figure 2 layout: four learned components plus two context vectors; only the classification loss supervises them.", function (g) {
      head(g, "A Document Is Two Sequences Inside Each Other");
      var wx = [120, 210, 300], wl = ["w21", "w22", "w2T"];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: wx[i], y: 372, width: 64, height: 34, fill: C.line }, g);
        TX(g, wx[i] + 14, 394, wl[i], { "font-size": 14, "font-weight": 700, fill: C.ink });
        arrow(g, wx[i] + 32, 368, 160 + i * 100, 344, C.dim);
      }
      var sx = [120, 220, 320], sl = ["s1", "s2", "sL"];
      for (var j = 0; j < 3; j++) {
        S("rect", { x: sx[j], y: 300, width: 76, height: 40, fill: C.line }, g);
        TX(g, sx[j] + 26, 326, sl[j], { "font-size": 15, "font-weight": 700, fill: C.ink });
        arrow(g, sx[j] + 38, 296, 240 + j * 20, 254, C.dim);
      }
      S("rect", { x: 200, y: 206, width: 120, height: 44, fill: C.line, stroke: C.teal }, g);
      TX(g, 246, 234, "v", { "font-size": 17, "font-weight": 800, fill: C.teal });
      arrow(g, 260, 202, 260, 176, C.sub);
      chip(g, 200, 140, 120, 32, "softmax", C.sub);
      TX(g, 60, 393, "words", { "font-size": 13, fill: C.sub });
      TX(g, 60, 276, "sentences", { "font-size": 13, fill: C.sub });
      chip(g, 480, 160, 440, 44, "words -> sentences: bidirectional GRU", C.blue);
      chip(g, 480, 216, 440, 44, "sentences -> document: another GRU", C.blue);
      chip(g, 480, 272, 440, 44, "attention weights pool each level", C.teal);
      chip(g, 480, 328, 440, 44, "queries u_w and u_s are learned", C.purple);
      chip(g, 40, 430, 880, 44, "TWO GRU LEVELS, TWO ATTENTION LAYERS - NOTHING FLAT.", C.orange);
      return { update: function (t) {} };
    });
    step("One gate mixes memory and novelty", "GRU update, paper equation 1; the same cell encodes words and sentences.", function (g) {
      head(g, "The Update Gate Interpolates Old State and New");
      S("rect", { x: 120, y: 260, width: 64, height: 100, fill: C.line }, g);
      TX(g, 108, 384, "h(t-1)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      S("rect", { x: 280, y: 220, width: 64, height: 140, fill: C.line }, g);
      TX(g, 262, 384, "h~(t) candidate", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var bar = S("rect", { x: 470, y: 260, width: 64, height: 100, fill: C.teal }, g);
      bar.setAttribute("data-h", "100");
      TX(g, 462, 384, "h(t) new state", { "font-size": 15, "font-weight": 700, fill: C.ink });
      arrow(g, 190, 300, 462, 300, C.dim);
      arrow(g, 350, 280, 462, 292, C.dim);
      chip(g, 600, 180, 320, 48, "h(t) = (1 - z) h(t-1) + z h~(t)", C.teal);
      chip(g, 600, 244, 320, 44, "z in [0,1]: how much past survives", C.orange);
      chip(g, 600, 300, 320, 44, "reset gate r steers the candidate", C.blue);
      chip(g, 40, 430, 880, 44, "EVERY POSITION SUMMARIZES ITS WHOLE SEQUENCE FROM BOTH SIDES.", C.orange);
      return {
        update: function (t) {
          var e = ease(clamp(t));
          var dh = parseFloat(bar.getAttribute("data-h"));
          var h = dh + 40 * e;
          bar.setAttribute("height", h);
          bar.setAttribute("y", 360 - h);
        }
      };
    });
    step("Score every word against a learned query, then softmax", "Word attention, paper equations 5-7; weights are properties of the document.", function (g) {
      head(g, "Word Attention: Score, Softmax, Pool");
      var ws = [["fun", 0.7], ["and", 0.05], ["tasty", 0.8], ["cocktails", 0.6], ["the", 0.03]];
      for (var i = 0; i < 5; i++) {
        var x = 80 + i * 96;
        chip(g, x, 180, 84, 36, ws[i][0], C.blue);
        var h = ws[i][1] * 150;
        S("rect", { x: x + 26, y: 380 - h, width: 32, height: h, fill: i === 1 || i === 4 ? C.dim : C.teal }, g);
        TX(g, x + 18, 400, ws[i][1].toFixed(2), { "font-size": 13, fill: C.sub });
      }
      arrow(g, 80, 220, 80, 240, C.dim);
      chip(g, 600, 170, 320, 44, "query u_w: 'informative word?'", C.teal);
      chip(g, 600, 226, 320, 44, "u_it = tanh(W_w h_it + b_w)", C.sub);
      chip(g, 600, 282, 320, 44, "softmax over the sentence", C.sub);
      chip(g, 600, 338, 320, 44, "s_i = sum alpha_it h_it", C.purple);
      chip(g, 40, 430, 880, 44, "FILLER WORDS GET ALMOST ZERO WEIGHT - IMPORTANCE IS CONTEXT-DEPENDENT.", C.orange);
      return { update: function (t) {} };
    });
    step("The same recipe one level up", "Sentence attention, paper equations 8-10; v is the feature the classifier sees.", function (g) {
      head(g, "Sentence Attention Pools the Document Vector");
      var ss = [["s1 clue", 0.35], ["s2 filler", 0.1], ["s3 clue", 0.55]];
      for (var i = 0; i < 3; i++) {
        var y = 190 + i * 70;
        chip(g, 90, y, 130, 40, ss[i][0], i === 1 ? C.dim : C.blue);
        var h = ss[i][1] * 160;
        S("rect", { x: 250, y: y + 20 - h / 2, width: 26, height: h, fill: i === 1 ? C.dim : C.teal }, g);
        TX(g, 288, y + 26, ss[i][1].toFixed(2), { "font-size": 13, fill: C.sub });
        arrow(g, 320, y + 20, 430, 260, C.dim);
      }
      S("rect", { x: 440, y: 230, width: 110, height: 50, fill: C.line, stroke: C.teal }, g);
      TX(g, 480, 262, "v", { "font-size": 18, "font-weight": 800, fill: C.teal });
      arrow(g, 554, 255, 610, 255, C.sub);
      chip(g, 616, 232, 150, 44, "softmax", C.sub);
      arrow(g, 770, 255, 800, 255, C.sub);
      chip(g, 806, 232, 114, 44, "5 stars", C.orange);
      chip(g, 440, 320, 320, 44, "query u_s: 'classification clue?'", C.teal);
      chip(g, 440, 376, 320, 44, "v = sum alpha_i h_i", C.purple);
      chip(g, 40, 430, 880, 44, "SENTENCES THAT LOOK LIKE CLUES DOMINATE THE DOCUMENT VECTOR.", C.orange);
      return { update: function (t) {} };
    });
    step("Accuracy grows with structure, then with attention", "Table 2, Yelp 2013 column; HN-ATT is best on all six datasets.", function (g) {
      head(g, "Attention Beats Averaging on the Yelp Data");
      var bs = [["LSTM-GRNN", 65.1, C.dim], ["HN-AVE", 67.0, C.blue], ["HN-MAX", 66.9, C.purple], ["HN-ATT", 68.2, C.teal]];
      for (var i = 0; i < 4; i++) {
        var x = 110 + i * 120;
        var h = (bs[i][1] - 60) * 10;
        var r = S("rect", { x: x, y: 400 - h, width: 70, height: h, fill: bs[i][2] }, g);
        r.setAttribute("data-h", String(h));
        TX(g, x + 8, 392 - h, bs[i][1].toFixed(1), { "font-size": 14, "font-weight": 700, fill: C.ink });
        TX(g, x - 4, 420, bs[i][0], { "font-size": 12, fill: C.sub });
      }
      S("rect", { x: 600, y: 170, width: 320, height: 120, fill: "none", stroke: C.line }, g);
      TX(g, 620, 200, "Also best on all six (Table 2):", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, 620, 228, "Yelp'15 71.0  IMDB 49.4", { "font-size": 14, fill: C.teal });
      TX(g, 620, 254, "Yahoo 75.8  Amazon 63.6", { "font-size": 14, fill: C.teal });
      TX(g, 620, 280, "attention adds up to 1.6 pts over AVE", { "font-size": 13, fill: C.sub });
      chip(g, 40, 430, 880, 44, "HN-ATT WINS EVERY DATASET - STRUCTURE FIRST, THEN LEARNED ATTENTION.", C.orange);
      return { update: function (t) {} };
    });
function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Hierarchical Attention Networks for Document Classification", { "font-size": 21, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Bidirectional GRUs encode words and sentences; learned attention queries pool each level.", { "font-size": 16, fill: C.sub });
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

