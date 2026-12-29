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
  step("Candidates come from BM25 in milliseconds; monoBERT reranks them with full attention.", "Retrieve-and-rerank: the simplest multi-stage architecture (Figure 6).", function (g) {
      head(g, "Stage One Proposes, Stage Two Decides");
      var boxes = [
        [45, 150, "Corpus", "8.8M passages"],
        [225, 160, "BM25", "inverted index"],
        [415, 160, "Top-1000", "candidates"],
        [605, 180, "monoBERT", "cross-encoder"],
        [815, 140, "Ranked", "list"]
      ];
      var rects = [];
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        var r = S("rect", { x: b[0], y: 190, width: b[1], height: 70, rx: 8, fill: C.line, stroke: C.line, "stroke-width": 2 }, g);
        rects.push(r);
        TX(g, b[0] + b[1] / 2, 218, b[2], { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, b[0] + b[1] / 2, 240, b[3], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        if (i < boxes.length - 1) arrow(g, b[0] + b[1] + 4, 225, boxes[i + 1][0] - 6, 225);
      }
      TX(g, 300, 300, "cheap: bag-of-words, milliseconds", { "font-size": 13, fill: C.dim });
      TX(g, 660, 300, "expensive: one BERT pass per candidate", { "font-size": 13, fill: C.dim });
      var pkt = S("circle", { cx: 60, cy: 350, r: 7, fill: C.teal }, g);
      TX(g, 60, 380, "query travels the pipeline", { "font-size": 13, fill: C.sub });
      chip(g, 40, 430, 880, 44, "FIRST-STAGE RECALL CAPS THE FINAL RANKING.", C.orange);
      return {
        update: function (t) {
          var x = lerp(60, 900, ease(t));
          pkt.setAttribute("cx", x);
          for (var i = 0; i < rects.length; i++) {
            rects[i].setAttribute("stroke", x > boxes[i][0] ? C.teal : C.line);
          }
        }
      };
    });
  step("Cross-encoders attend across query and document; bi-encoders encode once and compare vectors.", "Two classes of architecture, side by side (Figure 11).", function (g) {
      head(g, "Where the Interaction Lives");
      S("rect", { x: 40, y: 150, width: 420, height: 250, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 60, 180, "Cross-encoder: one joint pass", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var toks = ["[CLS]", "how", "do", "bees", "[SEP]", "hives", "store", "[SEP]"];
      var tx = [];
      for (var i = 0; i < toks.length; i++) {
        var r = S("rect", { x: 60 + i * 48, y: 200, width: 42, height: 26, rx: 4, fill: C.line, stroke: i === 0 ? C.blue : C.line, "stroke-width": 1.5 }, g);
        tx.push(r);
        TX(g, 60 + i * 48 + 21, 217, toks[i], { "font-size": 10, fill: C.ink, "text-anchor": "middle" });
      }
      var lines = [];
      var pairs = [[0, 5], [0, 6], [1, 6], [2, 5], [3, 6], [0, 3], [4, 7]];
      for (var p = 0; p < pairs.length; p++) {
        var a = pairs[p][0], b = pairs[p][1];
        var ln = S("path", { d: "M " + (81 + a * 48) + " 226 C " + (81 + a * 48) + " 268 " + (81 + b * 48) + " 268 " + (81 + b * 48) + " 226", fill: "none", stroke: C.purple, "stroke-width": 1.5, opacity: 0 }, g);
        lines.push(ln);
      }
      TX(g, 60, 320, "all-to-all attention across query + text", { "font-size": 12, fill: C.sub });
      TX(g, 60, 348, "[CLS] -> linear -> relevance score s", { "font-size": 13, fill: C.ink });
      S("rect", { x: 500, y: 150, width: 420, height: 250, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 520, 180, "Bi-encoder: two towers, one dot", { "font-size": 15, "font-weight": 700, fill: C.blue });
      S("rect", { x: 530, y: 200, width: 150, height: 40, rx: 6, fill: C.line, stroke: C.line }, g);
      TX(g, 605, 225, "Enc(query)", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 730, y: 200, width: 150, height: 40, rx: 6, fill: C.line, stroke: C.line }, g);
      TX(g, 805, 225, "Enc(document)", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      var v1 = S("circle", { cx: 605, cy: 270, r: 6, fill: C.blue }, g);
      var v2 = S("circle", { cx: 805, cy: 270, r: 6, fill: C.orange }, g);
      arrow(g, 605, 244, 605, 262);
      arrow(g, 805, 244, 805, 262);
      var dot = S("circle", { cx: 705, cy: 300, r: 8, fill: C.teal }, g);
      TX(g, 705, 330, "inner product s(q,d)", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(g, 520, 365, "vectors indexed once; NN search at query time", { "font-size": 12, fill: C.sub });
      chip(g, 40, 430, 880, 44, "ONE DOT PRODUCT VS ONE FULL ATTENTION PASS - THAT IS THE TRADE.", C.orange);
      return {
        update: function (t) {
          for (var i = 0; i < lines.length; i++) lines[i].setAttribute("opacity", clamp(t * 1.4 - i * 0.1, 0, 0.9));
          var m = ease(t);
          v1.setAttribute("cx", lerp(605, 690, m));
          v2.setAttribute("cx", lerp(805, 720, m));
        }
      };
    });
  step("Long documents are split into chunks; MaxP, CEDR and PARADE turn chunk scores into one.", "Section 3.3: ranking texts longer than the token limit.", function (g) {
      head(g, "Documents Beyond 512 Tokens");
      var scores = [0.2, 0.9, 0.4, 0.3];
      for (var i = 0; i < 4; i++) {
        var y = 160 + i * 62;
        S("rect", { x: 60, y: y, width: 90, height: 50, rx: 6, fill: C.line, stroke: i === 1 ? C.teal : C.line, "stroke-width": 2 }, g);
        TX(g, 105, y + 30, "chunk " + (i + 1), { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
        var bar = S("rect", { x: 180, y: y + 40 - scores[i] * 50, width: 40, height: scores[i] * 50, fill: i === 1 ? C.teal : C.dim }, g);
        TX(g, 232, y + 30, String(scores[i]), { "font-size": 12, fill: C.sub });
      }
      TX(g, 60, 420, "", { "font-size": 12 });
      arrow(g, 300, 250, 360, 250);
      var rules = [
        ["MaxP", "take the max chunk score", 0.9],
        ["CEDR", "softmax-weighted chunk mean", 0.55],
        ["PARADE", "learned aggregation weights", 0.62]
      ];
      for (var r = 0; r < 3; r++) {
        var yy = 170 + r * 80;
        S("rect", { x: 380, y: yy, width: 540, height: 62, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
        TX(g, 400, yy + 26, rules[r][0], { "font-size": 15, "font-weight": 700, fill: C.purple });
        TX(g, 400, yy + 48, rules[r][1], { "font-size": 13, fill: C.sub });
        var hb = S("rect", { x: 700, y: yy + 44 - rules[r][2] * 44, width: 200, height: rules[r][2] * 44, fill: C.blue, opacity: 0 }, g);
        TX(g, 912, yy + 30, String(rules[r][2]), { "font-size": 12, fill: C.sub });
        rules[r].bar = hb;
      }
      chip(g, 40, 430, 880, 44, "CHUNK, SCORE, AGGREGATE - THE RULE DECIDES WHAT THE SCORE MEANS.", C.orange);
      return {
        update: function (t) {
          for (var r = 0; r < 3; r++) {
            var m = ease(clamp(t * 1.6 - r * 0.25, 0, 1));
            rules[r].bar.setAttribute("opacity", m * 0.9);
          }
        }
      };
    });  step("On MS MARCO dev, BERT sits far above pre-BERT models on accuracy and far right on latency.", "Figure 16: MRR@10 vs query latency, log scale.", function (g) {
      head(g, "The Effectiveness/Efficiency Frontier");
      S("line", { x1: 120, y1: 380, x2: 900, y2: 380, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 120, y1: 150, x2: 120, y2: 380, stroke: C.line, "stroke-width": 2 }, g);
      var ticks = [[120, "1"], [315, "10"], [510, "100"], [705, "1000"]];
      for (var i = 0; i < ticks.length; i++) {
        S("line", { x1: ticks[i][0], y1: 380, x2: ticks[i][0], y2: 386, stroke: C.dim, "stroke-width": 1 }, g);
        TX(g, ticks[i][0], 402, ticks[i][1] + " ms", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      var yticks = [[380, "0.20"], [325, "0.25"], [270, "0.30"], [215, "0.35"], [160, "0.40"]];
      for (var y = 0; y < yticks.length; y++) {
        TX(g, 108, yticks[y][0] + 4, yticks[y][1], { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      }
      TX(g, 510, 420, "query latency (log scale)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var pts = [
        [285, 347, C.purple, "KNRM 0.23", 1],
        [323, 321, C.blue, "MatchP 0.254", 1],
        [330, 318, C.red, "PACRR 0.256", 1],
        [355, 302, C.orange, "DUET 0.271", 1],
        [382, 299, C.teal, "C-KNRM 0.274", 1],
        [763, 218, C.blue, "BERT 0.347", -1]
      ];
      var dots = [], labs = [], leads = [];
      for (var p = 0; p < pts.length; p++) {
        var d = S(p === 5 ? "rect" : "circle", p === 5 ? { x: pts[p][0] - 7, y: pts[p][1] - 7, width: 14, height: 14, fill: pts[p][2], opacity: 0 } : { cx: pts[p][0], cy: pts[p][1], r: 6, fill: pts[p][2], opacity: 0 }, g);
        dots.push(d);
        if (p === 5) {
          labs.push(TX(g, pts[p][0] - 14, pts[p][1] + 4, pts[p][3], { "font-size": 12, fill: C.sub, "text-anchor": "end", opacity: 0 }));
        } else {
          var ly = 184 + p * 22;
          labs.push(S("circle", { cx: 146, cy: ly - 4, r: 5, fill: pts[p][2], opacity: 0 }, g));
          labs.push(TX(g, 158, ly, pts[p][3], { "font-size": 12, fill: C.sub, opacity: 0 }));
        }
      }
      var glow = S("circle", { cx: 763, cy: 218, r: 14, fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      chip(g, 40, 430, 880, 44, "BERT: +0.08 MRR FOR ROUGHLY 100x THE LATENCY OF PRE-BERT MODELS.", C.orange);
      return {
        update: function (t) {
          for (var i = 0; i < dots.length; i++) {
            dots[i].setAttribute("opacity", clamp(t * 2 - i * 0.15, 0, 1));
          }
          for (var j = 0; j < labs.length; j++) {
            labs[j].setAttribute("opacity", clamp(t * 2 - Math.floor(j / 2) * 0.15, 0, 1));
          }
          glow.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 0.8));
        }
      };
    });
  step("Rerank the last thousand, retrieve the whole corpus, then compress what you ship.", "Sections 3-5: the survey's taxonomy of transformer ranking.", function (g) {
      head(g, "The Survey's Decision Map");
      S("rect", { x: 40, y: 150, width: 420, height: 200, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 60, 180, "RERANK: cross-encoders", { "font-size": 16, "font-weight": 800, fill: C.teal });
      TX(g, 60, 210, "monoBERT, monoT5", { "font-size": 14, fill: C.ink });
      TX(g, 60, 235, "long texts: MaxP / CEDR / PARADE", { "font-size": 14, fill: C.ink });
      TX(g, 60, 260, "shrink: distillation, TK kernels", { "font-size": 14, fill: C.ink });
      TX(g, 60, 285, "serve: cascade cheap then expensive", { "font-size": 14, fill: C.ink });
      TX(g, 60, 320, "accuracy ceiling, per-candidate cost", { "font-size": 12, fill: C.sub });
      S("rect", { x: 500, y: 150, width: 420, height: 200, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 520, 180, "RETRIEVE: bi-encoders", { "font-size": 16, "font-weight": 800, fill: C.blue });
      TX(g, 520, 210, "Sentence-BERT, DPR, ANCE", { "font-size": 14, fill: C.ink });
      TX(g, 520, 235, "ColBERT: late interaction", { "font-size": 14, fill: C.ink });
      TX(g, 520, 260, "query/doc representation refinement", { "font-size": 14, fill: C.ink });
      TX(g, 520, 285, "doc2query, DeepCT, DeepImpact", { "font-size": 14, fill: C.ink });
      TX(g, 520, 320, "corpus-scale latency, indexed once", { "font-size": 12, fill: C.sub });
      var mid = TX(g, 480, 255, "vs", { "font-size": 20, "font-weight": 800, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      chip(g, 40, 430, 880, 44, "PICK YOUR POINT ON THE FRONTIER, THEN COMPRESS IT FOR PRODUCTION.", C.orange);
      return {
        update: function (t) {
          mid.setAttribute("opacity", ease(t));
        }
      };
    });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Pretrained Transformers for Text Ranking: BERT and Beyond", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Cross-encoders rerank, bi-encoders retrieve: interaction buys accuracy, costs latency.", { "font-size": 16, fill: C.sub });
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

