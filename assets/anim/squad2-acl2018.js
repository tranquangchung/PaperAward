/* PaperAward animation — Know What You Don't Know: Unanswerable Questions for SQuAD,
   id: squad2-acl2018. Engine: vanilla JS + inline SVG, 5 scenes. */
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
  function field(n, x0, x1, y0, y1, seed) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = Math.sin((i + 1) * seed) * 43758.5453;
      var b = Math.sin((i + 1) * seed * 1.7 + 3.1) * 24634.6345;
      pts.push([x0 + (a - Math.floor(a)) * (x1 - x0), y0 + (b - Math.floor(b)) * (y1 - y0)]);
    }
    return pts;
  }
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }

  step("A crowdwritten question looks answerable: the paragraph really does contain a law-name span.",
    "The plausible span is real text in the paragraph - heuristics cannot tell it fails to answer.",
    function (g) {
      head(g, "The trap: a span that never answers");
      S("rect", { x: 40, y: 150, width: 520, height: 150, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 60, 182, "Article: Endangered Species Act", { "font-size": 15, fill: C.sub, "font-weight": 700 });
      TX(g, 60, 212, "...a 1937 treaty prohibiting the hunting of right", { "font-size": 15, fill: C.sub });
      TX(g, 60, 237, "and gray whales, and the", { "font-size": 15, fill: C.sub });
      TX(g, 60, 262, "Bald Eagle Protection Act of 1940. ...", { "font-size": 15, fill: C.sub });
      var ul = S("rect", { x: 60, y: 268, width: 0, height: 4, rx: 2, fill: C.teal }, g);
      S("rect", { x: 600, y: 150, width: 320, height: 100, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 620, 185, "Q: What was the name of the", { "font-size": 15, fill: C.ink });
      TX(g, 620, 210, "1937 treaty?", { "font-size": 15, fill: C.ink });
      var gold = chip(g, 620, 270, 250, 34, "gold: NA (unanswerable)", C.red);
      var pl = chip(g, 60, 330, 220, 34, "plausible span exists", C.teal);
      var note = TX(g, 40, 420, "Words and type both match, so overlap and type heuristics see a candidate.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          ul.setAttribute("width", 205 * e);
          pl.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1));
          gold.setAttribute("opacity", clamp(e * 2 - 0.3, 0, 1));
          note.setAttribute("opacity", clamp(e * 1.5 - 0.8, 0, 1));
        }
      };
    });

  step("Relevance and the plausible-answer rule are design requirements, checked before release.",
    "Relevance kills overlap heuristics; the plausible span kills type matching.",
    function (g) {
      head(g, "Two rules block the heuristics");
      var p1 = S("g", {}, g);
      S("rect", { x: 40, y: 150, width: 420, height: 120, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, p1);
      TX(p1, 60, 182, "Rule 1 - Relevance", { "font-size": 16, fill: C.teal, "font-weight": 700 });
      TX(p1, 60, 212, "question mentions entities of the paragraph,", { "font-size": 14, fill: C.sub });
      TX(p1, 60, 236, "so shared-word counts look normal", { "font-size": 14, fill: C.sub });
      var p2 = S("g", {}, g);
      S("rect", { x: 500, y: 150, width: 420, height: 120, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, p2);
      TX(p2, 520, 182, "Rule 2 - Plausible span", { "font-size": 16, fill: C.teal, "font-weight": 700 });
      TX(p2, 520, 212, "a matching-type span exists in the", { "font-size": 14, fill: C.sub });
      TX(p2, 520, 236, "paragraph, so type matching fails too", { "font-size": 14, fill: C.sub });
      var h1 = chip(g, 120, 330, 260, 40, "word-overlap check", C.sub);
      var h2 = chip(g, 540, 330, 260, 40, "type-match check", C.sub);
      var x1 = S("g", {}, g);
      S("line", { x1: 130, y1: 336, x2: 370, y2: 364, stroke: C.red, "stroke-width": 3 }, x1);
      S("line", { x1: 130, y1: 364, x2: 370, y2: 336, stroke: C.red, "stroke-width": 3 }, x1);
      var x2 = S("g", {}, g);
      S("line", { x1: 550, y1: 336, x2: 790, y2: 364, stroke: C.red, "stroke-width": 3 }, x2);
      S("line", { x1: 550, y1: 364, x2: 790, y2: 336, stroke: C.red, "stroke-width": 3 }, x2);
      var note = TX(g, 40, 430, "Neither cue survives: a negative looks exactly like an answerable question.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          p1.setAttribute("opacity", clamp(e * 2, 0, 1));
          p2.setAttribute("opacity", clamp(e * 2 - 0.3, 0, 1));
          var x = clamp(e * 2 - 0.8, 0, 1);
          x1.setAttribute("opacity", x);
          x2.setAttribute("opacity", x);
          note.setAttribute("opacity", clamp(e * 1.5 - 0.9, 0, 1));
        }
      };
    });

  step("The reader adds one more output: the probability that the question is unanswerable.",
    "Every reader now emits a no-answer probability next to its span scores.",
    function (g) {
      head(g, "Reader grows a no-answer head");
      chip(g, 40, 180, 130, 40, "q + c", C.blue);
      arrow(g, 170, 200, 230, 200, C.dim);
      S("rect", { x: 230, y: 155, width: 250, height: 90, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 250, 190, "encoder", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 250, 216, "BiDAF / DocQA + ELMo", { "font-size": 14, fill: C.sub });
      arrow(g, 480, 185, 555, 175, C.dim);
      arrow(g, 480, 225, 555, 310, C.dim);
      S("rect", { x: 555, y: 140, width: 180, height: 130, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 575, 168, "span scores", { "font-size": 14, fill: C.sub });
      var bars = [];
      var bh = [80, 50, 30];
      for (var i = 0; i < 3; i++) {
        bars.push(S("rect", { x: 580 + i * 45, y: 250, width: 30, height: 0, rx: 4, fill: C.blue }, g));
      }
      var na = chip(g, 555, 290, 135, 40, "P_NA", C.orange);
      var val = TX(g, 720, 318, "0.20", { "font-size": 18, fill: C.orange, "font-weight": 700 });
      var note = TX(g, 40, 420, "Abstention is a model output, so calibration - not ranking - decides the score.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 3; i++) {
            bars[i].setAttribute("height", bh[i] * e);
            bars[i].setAttribute("y", 250 - bh[i] * e);
          }
          val.textContent = (0.2 + 0.6 * e).toFixed(2);
          na.setAttribute("opacity", clamp(e * 2 - 0.4, 0, 1));
          note.setAttribute("opacity", clamp(e * 1.5 - 0.8, 0, 1));
        }
      };
    });
  step("One threshold on the dev set decides: refuse when the no-answer probability is high enough.",
    "Above the dev-tuned threshold the system refuses; refusal on a negative scores 1.",
    function (g) {
      head(g, "Abstain or answer: one threshold");
      S("line", { x1: 120, y1: 300, x2: 840, y2: 300, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 120, 330, "0", { "font-size": 14, fill: C.dim });
      TX(g, 472, 330, "0.5", { "font-size": 14, fill: C.dim });
      TX(g, 826, 330, "1", { "font-size": 14, fill: C.dim });
      S("line", { x1: 480, y1: 285, x2: 480, y2: 315, stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, 480, 272, "tau (dev-tuned)", { "font-size": 14, fill: C.purple, "text-anchor": "middle" });
      var dot = S("circle", { cx: 120, cy: 300, r: 9, fill: C.red }, g);
      TX(g, 120, 180, "P_NA", { "font-size": 15, fill: C.sub });
      var red = TX(g, 120, 390, "answer -> score 0 on a negative", { "font-size": 16, fill: C.red, "font-weight": 700 });
      var teal = TX(g, 120, 425, "abstain -> score 1", { "font-size": 16, fill: C.teal, "font-weight": 700 });
      return {
        update: function (t) {
          var e = ease(t);
          var p = lerp(0.15, 0.85, e);
          var x = 120 + p * 720;
          dot.setAttribute("cx", x);
          dot.setAttribute("fill", p > 0.5 ? C.teal : C.red);
          red.setAttribute("opacity", clamp((0.55 - p) * 4, 0, 1));
          teal.setAttribute("opacity", clamp((p - 0.45) * 4, 0, 1));
        }
      };
    });

  step("Dev EM: automatic negatives are easier than the human-written ones, and humans stay far above.",
    "Dev EM, Table 4 and Table 3: automatic negatives are easier; humans stay far above models.",
    function (g) {
      head(g, "Human negatives stay harder (dev EM)");
      var vals = [72.7, 80.1, 59.8, 86.3];
      var labs = ["TfIdf neg.", "Rule-based", "SQuAD 2.0", "Human"];
      var cols = [C.blue, C.blue, C.red, C.teal];
      var bars = [], vt = [];
      for (var i = 0; i < 4; i++) {
        var h = vals[i] * 3;
        bars.push(S("rect", { x: 140 + i * 180, y: 420, width: 90, height: 0, rx: 6, fill: cols[i] }, g));
        TX(g, 185 + i * 180, 450, labs[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        vt.push(TX(g, 185 + i * 180, 420 - h - 10, String(vals[i]), { "font-size": 15, fill: cols[i], "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      }
      var note = TX(g, 40, 158, "Training on automatic negatives does not fix the human ones.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 4; i++) {
            var h = vals[i] * 3 * e;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", 420 - h);
            vt[i].setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          }
          note.setAttribute("opacity", clamp(e * 1.5 - 0.7, 0, 1));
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
    TX(svg, 40, 54, "SQuAD 2.0: Questions With No Answer", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Crowdwritten unanswerable questions and a scored 'no answer' option reset the QA leaderboard.", { "font-size": 16, fill: C.sub });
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