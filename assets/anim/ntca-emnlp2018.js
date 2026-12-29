/* PaperAward animation — Topic-Aware Convolutional Neural Networks for Extreme Summarization,
   id: ntca-emnlp2018. Engine: vanilla JS + inline SVG, 5 scenes. */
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

  step("XSum pairs 227k BBC articles with professional one-line summaries. 83% of gold bigrams never appear in the source.",
    "Victims mid-document; 'light aircraft' paraphrases 'small recreational plane' at the end. Nothing to copy.",
    function (g) {
      head(g, "Why One-Sentence Summaries Break Copying");
      var doc = S("g", {}, g);
      S("rect", { x: 40, y: 150, width: 560, height: 210, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, doc);
      TX(doc, 58, 176, "DOCUMENT (BBC article)", { "font-size": 13, "font-weight": 800, fill: C.dim });
      var lines = [
        ["Authorities said the incident took place on", 0],
        ["Sao Joao beach in Caparica, south-west of Lisbon.", 0],
        ["[6 sentences with 139 words are abbreviated...]", 1],
        ["Video footage showed a small recreational plane", 0],
        ["parked on the sand, apparently intact...", 0],
        ["[Last 2 sentences with 19 words are abbreviated.]", 1]
      ];
      var lineEls = [];
      for (var i = 0; i < lines.length; i++) {
        var lg = S("g", {}, doc);
        TX(lg, 58, 206 + i * 24, lines[i][0], { "font-size": 14, fill: lines[i][1] ? C.dim : C.sub, "font-style": lines[i][1] ? "italic" : "normal" });
        lineEls.push(lg);
      }
      var sum = S("g", {}, g);
      S("rect", { x: 620, y: 150, width: 300, height: 210, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, sum);
      TX(sum, 638, 176, "GOLD SUMMARY (one line)", { "font-size": 13, "font-weight": 800, fill: C.teal });
      TX(sum, 638, 206, "A man and a child have", { "font-size": 15, fill: C.ink });
      TX(sum, 638, 228, "been killed after a light", { "font-size": 15, fill: C.ink });
      TX(sum, 638, 250, "aircraft made an emergency", { "font-size": 15, fill: C.ink });
      TX(sum, 638, 272, "landing on a beach in", { "font-size": 15, fill: C.ink });
      TX(sum, 638, 294, "Portugal.", { "font-size": 15, fill: C.ink });
      TX(sum, 638, 326, "facts fused from 3 places", { "font-size": 13, fill: C.dim });
      var stats = S("g", {}, g);
      chip(stats, 40, 400, 300, 44, "83% of gold bigrams novel", C.orange);
      chip(stats, 360, 400, 260, 44, "lead R1: only 16.30", C.red);
      chip(stats, 640, 400, 280, 44, "ext-oracle R1: 29.79", C.red);
      TX(stats, 40, 470, "Copying scores near zero - the task forces real abstraction.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < lineEls.length; i++) lineEls[i].setAttribute("opacity", ease((t - i * 0.08) / 0.2));
          sum.setAttribute("opacity", ease((t - 0.5) / 0.25));
          stats.setAttribute("opacity", ease((t - 0.7) / 0.3));
        }
      };
    });

  step("Before the network trains, LDA tags every word and the document. The topic product decides which words matter.",
    "LDA with 512 topics: 'man', 'killed', 'beach' match the article theme and glow; function words stay dim.",
    function (g) {
      head(g, "Topics Tag Every Word");
      var words = ["man", "child", "killed", "light", "aircraft", "beach", "the", "said", "was"];
      var hot = [0, 1, 2, 3, 4, 5];
      var wEls = [];
      var x = 60;
      for (var i = 0; i < words.length; i++) {
        var wg = S("g", {}, g);
        var col = hot.indexOf(i) >= 0 ? C.teal : C.dim;
        S("rect", { x: x, y: 150, width: 88, height: 34, rx: 8, fill: hot.indexOf(i) >= 0 ? "rgba(45,212,167,0.12)" : "none", stroke: C.line, "stroke-width": 1.5 }, wg);
        TX(wg, x + 44, 172, words[i], { "font-size": 15, "font-weight": 700, fill: col, "text-anchor": "middle" });
        wEls.push(wg);
        x += 96;
      }
      var eq = S("g", {}, g);
      chip(eq, 60, 230, 400, 46, "e_i = [ (x_i + p_i) ; t_i' (x) t_D ]", C.purple);
      TX(eq, 60, 312, "t_i': topic distribution of word i (local)", { "font-size": 15, fill: C.sub });
      TX(eq, 60, 336, "t_D: topic distribution of the whole document (global)", { "font-size": 15, fill: C.sub });
      TX(eq, 60, 360, "(x) = element-wise product: high when the word matches the theme", { "font-size": 15, fill: C.sub });
      var note = S("g", {}, g);
      S("rect", { x: 560, y: 230, width: 360, height: 150, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, note);
      TX(note, 578, 258, "Why: convolution windows only", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(note, 578, 282, "see nearby words. The topic", { "font-size": 15 });
      TX(note, 578, 304, "product is a global signal,", { "font-size": 15 });
      TX(note, 578, 326, "injected at every position,", { "font-size": 15 });
      TX(note, 578, 348, "flagging on-theme content.", { "font-size": 15 });
      return {
        update: function (t) {
          for (var i = 0; i < wEls.length; i++) wEls[i].setAttribute("opacity", ease((t - i * 0.06) / 0.2));
          eq.setAttribute("opacity", ease((t - 0.5) / 0.25));
          note.setAttribute("opacity", ease((t - 0.7) / 0.3));
        }
      };
    });

  step("The encoder is pure convolution: k adjacent words interact, layers stack, and far words meet through short paths.",
    "Low layers fuse neighbours; higher layers reach far - all positions computed in parallel, unlike an RNN chain.",
    function (g) {
      head(g, "Convolutions Read Far, in Parallel");
      var words = ["w1", "w2", "w3", "w4", "w5", "w6", "w7", "w8"];
      function row(y, label, spans) {
        var rg = S("g", {}, g);
        TX(rg, 60, y - 10, label, { "font-size": 13, "font-weight": 800, fill: C.dim });
        for (var i = 0; i < words.length; i++) {
          S("rect", { x: 60 + i * 62, y: y, width: 54, height: 30, rx: 6, fill: "none", stroke: C.line, "stroke-width": 1.5 }, rg);
          TX(rg, 87 + i * 62, y + 20, words[i], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        }
        return rg;
      }
      var r0 = row(160, "INPUT  e = [word + pos ; topic]", []);
      var r1 = row(250, "LAYER 1  (window k=3)", []);
      var r2 = row(340, "LAYER 2  (wider context)", []);
      var sp1 = S("g", {}, g);
      for (var i = 0; i < words.length - 2; i++) {
        S("path", { d: "M " + (87 + i * 62) + " 190 L " + (87 + i * 62 + 62) + " 250", stroke: C.blue, "stroke-width": 1.5, fill: "none", opacity: 0.7 }, sp1);
        S("path", { d: "M " + (87 + i * 62 + 62) + " 190 L " + (87 + i * 62 + 62) + " 250", stroke: C.blue, "stroke-width": 1.5, fill: "none", opacity: 0.7 }, sp1);
        S("path", { d: "M " + (87 + (i + 1) * 62) + " 190 L " + (87 + i * 62 + 62) + " 250", stroke: C.blue, "stroke-width": 1.5, fill: "none", opacity: 0.7 }, sp1);
      }
      var sp2 = S("g", {}, g);
      S("path", { d: "M 87 280 C 200 310, 400 310, 497 340", stroke: C.purple, "stroke-width": 2, fill: "none" }, sp2);
      S("path", { d: "M 497 280 C 380 310, 200 310, 87 340", stroke: C.purple, "stroke-width": 2, fill: "none" }, sp2);
      var note = S("g", {}, g);
      S("rect", { x: 590, y: 250, width: 330, height: 130, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, note);
      TX(note, 608, 278, "Each block: 1-D conv over k", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(note, 608, 300, "adjacent states, GLU gate,", { "font-size": 15 });
      TX(note, 608, 322, "residual link. 'w1' and 'w6'", { "font-size": 15 });
      TX(note, 608, 344, "never touch directly - two", { "font-size": 15 });
      TX(note, 608, 366, "layers apart is enough.", { "font-size": 15 });
      return {
        update: function (t) {
          r0.setAttribute("opacity", ease(t / 0.2));
          sp1.setAttribute("opacity", ease((t - 0.2) / 0.25));
          r1.setAttribute("opacity", ease((t - 0.3) / 0.2));
          sp2.setAttribute("opacity", ease((t - 0.55) / 0.25));
          r2.setAttribute("opacity", ease((t - 0.65) / 0.2));
          note.setAttribute("opacity", ease((t - 0.75) / 0.25));
        }
      };
    });
  step("The decoder attends per layer: each layer's query includes the previous output, so it knows what earlier layers already read.",
    "d = W h + b + g queries the top layer z_u; context c sums z_u + e: encoder states and topic tags.",
    function (g) {
      head(g, "Multi-Hop Attention Per Layer");
      var enc = S("g", {}, g);
      S("rect", { x: 60, y: 150, width: 170, height: 260, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, enc);
      TX(enc, 145, 178, "ENCODER", { "font-size": 13, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      TX(enc, 145, 210, "e (topics)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(enc, 145, 240, "|", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(enc, 145, 262, "conv x U", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(enc, 145, 292, "|", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(enc, 145, 320, "z_u", { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(enc, 145, 350, "top layer", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var dec = S("g", {}, g);
      S("rect", { x: 420, y: 150, width: 170, height: 260, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, dec);
      TX(dec, 505, 178, "DECODER", { "font-size": 13, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      for (var l = 0; l < 3; l++) {
        var yy = 210 + l * 56;
        chip(dec, 440, yy, 130, 36, "layer " + (l + 1) + ": conv + GLU", C.line);
        if (l < 2) TX(dec, 505, yy + 52, "|", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      TX(dec, 505, 396, "h_L -> softmax", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var att = S("g", {}, g);
      for (var m = 0; m < 3; m++) {
        var y2 = 228 + m * 56;
        arrow(att, 230, y2, 420, y2, C.teal);
        arrow(att, 420, y2 + 14, 230, y2 + 14, C.purple);
      }
      TX(att, 325, 200, "attend", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(att, 325, 412, "context back", { "font-size": 13, fill: C.purple, "text-anchor": "middle" });
      var eqs = S("g", {}, g);
      chip(eqs, 60, 440, 380, 42, "d = W_d h + b + g   (query)", C.teal);
      chip(eqs, 460, 440, 460, 42, "c = SUM_j a_ij (z_u_j + e_j)   (context)", C.purple);
      var note = S("g", {}, g);
      S("rect", { x: 640, y: 150, width: 280, height: 250, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, note);
      TX(note, 658, 178, "Adding g to the query", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(note, 658, 204, "means layer 2 asks:", { "font-size": 15 });
      TX(note, 658, 228, "'what did layer 1", { "font-size": 15 });
      TX(note, 658, 250, "already read?' - so it", { "font-size": 15 });
      TX(note, 658, 272, "gathers different source", { "font-size": 15 });
      TX(note, 658, 294, "content. Adding e keeps", { "font-size": 15 });
      TX(note, 658, 316, "the topic tags visible.", { "font-size": 15 });
      return {
        update: function (t) {
          enc.setAttribute("opacity", ease(t / 0.2));
          dec.setAttribute("opacity", ease((t - 0.15) / 0.2));
          att.setAttribute("opacity", ease((t - 0.35) / 0.25));
          eqs.setAttribute("opacity", ease((t - 0.6) / 0.2));
          note.setAttribute("opacity", ease((t - 0.75) / 0.25));
        }
      };
    });

  step("Topic-conditioned convolutions beat RNNs and the extractive oracle on ROUGE - and humans agree.",
    "T-ConvS2S beats the extractive oracle on ROUGE; humans rank it 2nd of 5 systems, behind gold.",
    function (g) {
      head(g, "Topic. Convolve. Attend. Write.");
      var stats = [
        { k: "ROUGE (R1/R2/RL)", v: "31.9 / 11.5 / 25.8", s: "best of all systems; ext-oracle 29.8 / 8.8 / 22.7", col: C.teal },
        { k: "QA accuracy", v: "46.05%", s: "vs 30.9% ConvS2S, 15.7% ext-oracle", col: C.blue },
        { k: "Human BWS", v: "0.037", s: "2nd of 5 systems; gold scores 0.431", col: C.orange }
      ];
      var boxes = [];
      for (var i = 0; i < 3; i++) {
        var x = 45 + i * 300;
        var bg = S("g", {}, g);
        S("rect", { x: x, y: 160, width: 280, height: 130, rx: 10, fill: "none", stroke: stats[i].col, "stroke-width": 2 }, bg);
        TX(bg, x + 18, 190, stats[i].k, { "font-size": 14, "font-weight": 800, fill: stats[i].col });
        TX(bg, x + 18, 232, stats[i].v, { "font-size": 27, "font-weight": 800, fill: C.ink });
        TX(bg, x + 18, 262, stats[i].s.split(";")[0], { "font-size": 13, fill: C.sub });
        if (stats[i].s.indexOf(";") > 0) TX(bg, x + 18, 280, stats[i].s.split(";")[1], { "font-size": 13, fill: C.sub });
        boxes.push(bg);
      }
      var recipe = S("g", {}, g);
      S("rect", { x: 45, y: 320, width: 870, height: 62, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, recipe);
      TX(recipe, 65, 346, "RECIPE: LDA TOPICS -> ENRICHED EMBEDDINGS -> CONV STACK -> MULTI-HOP ATTENTION -> SOFTMAX", { "font-size": 14, "font-weight": 800, fill: C.ink });
      TX(recipe, 65, 370, "Attention weights are never labeled - cross-entropy on the one-line summary is the only supervision.", { "font-size": 14 });
      var tail = TX(g, 45, 425, "XSum forced genuine abstraction - the benchmark LLM evaluators still use today.", { "font-size": 15, fill: C.dim });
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
    TX(svg, 40, 54, "Topic-Aware Convolutional Summarization", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "XSum demands one-sentence abstraction; LDA topics guide every hop.", { "font-size": 16, fill: C.sub });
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
