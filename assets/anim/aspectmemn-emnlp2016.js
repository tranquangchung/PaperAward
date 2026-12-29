/* PaperAward animation — Aspect Level Sentiment Classification with Deep Memory Network,
   id: aspectmemn-emnlp2016. Engine: vanilla JS + inline SVG, 5 scenes. */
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

  step("One sentence carries two opposite opinions. A single document label cannot say both - the aspect word must pick which opinion to read.",
    "'great food but the service was dreadful!' - food: +1, service: -1. The aspect word becomes the query.",
    function (g) {
      head(g, "One Sentence, Two Opinions");
      var words = ["great", "food", "but", "the", "service", "was", "dreadful", "!"];
      var wEls = [];
      var x = 75;
      for (var i = 0; i < words.length; i++) {
        var wg = S("g", {}, g);
        TX(wg, x, 185, words[i], { "font-size": 21, "font-weight": 700, fill: C.ink });
        wEls.push(wg);
        x += 22 + words[i].length * 11.5;
      }
      var fChip = chip(g, 150, 225, 110, 44, "food  +1", C.teal);
      var sChip = chip(g, 455, 225, 130, 44, "service  -1", C.red);
      var a1 = arrow(g, 225, 200, 210, 221, C.teal);
      var a2 = arrow(g, 505, 200, 515, 221, C.red);
      var note = S("g", {}, g);
      S("rect", { x: 40, y: 310, width: 880, height: 110, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, note);
      TX(note, 60, 340, "LSTM-style readers apply the same operation to every word, so they cannot say which", { "font-size": 15 });
      TX(note, 60, 364, "context words drove the prediction. This model stores the other words' embeddings in", { "font-size": 15 });
      TX(note, 60, 388, "an external memory and lets the aspect vector query it - 'dreadful' for 'service',", { "font-size": 15 });
      TX(note, 60, 412, "'great' for 'food'. Importance becomes explicit, per aspect.", { "font-size": 15 });
      return {
        update: function (t) {
          for (var i = 0; i < wEls.length; i++) {
            wEls[i].setAttribute("opacity", ease((t - i * 0.06) / 0.12));
          }
          a1.setAttribute("opacity", ease((t - 0.45) / 0.15));
          a2.setAttribute("opacity", ease((t - 0.45) / 0.15));
          fChip.setAttribute("opacity", ease((t - 0.5) / 0.15));
          sChip.setAttribute("opacity", ease((t - 0.55) / 0.15));
          note.setAttribute("opacity", ease((t - 0.7) / 0.25));
        }
      };
    });

  step("Hop by hop, the aspect re-queries the same memory: 'dreadful' climbs from 0.20 to 0.45 while function words fade (Table 4a).",
    "Eq. 2-3: g_i = tanh(W_att[m_i; v] + b_att), alpha = softmax(g). Eq. 1: vec = sum alpha_i m_i.",
    function (g) {
      head(g, "The Aspect Queries the Memory");
      var mem = ["great", "food", "but", "the", "was", "dreadful", "!"];
      var mEls = [];
      var x = 60;
      for (var i = 0; i < mem.length; i++) {
        var mg = S("g", {}, g);
        var mw = 20 + mem[i].length * 11;
        S("rect", { x: x, y: 155, width: mw, height: 36, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, mg);
        TX(mg, x + mw / 2, 179, mem[i], { "font-size": 14, "text-anchor": "middle", fill: C.sub });
        mEls.push(mg);
        x += mw + 12;
      }
      var aspect = chip(g, 60, 215, 150, 40, "aspect: service", C.orange);
      var hops = [
        { name: "hop 1", great: 0.20, dread: 0.20 },
        { name: "hop 2", great: 0.15, dread: 0.45 },
        { name: "hop 3", great: 0.14, dread: 0.45 }
      ];
      var bars = [];
      for (var h = 0; h < 3; h++) {
        var bx = 130 + h * 270;
        TX(g, bx + 80, 280, hops[h].name, { "font-size": 14, "text-anchor": "middle", fill: C.dim });
        var gb = S("rect", { x: bx, y: 400, width: 60, height: 0, fill: C.blue, opacity: 0.55 }, g);
        var gr = S("rect", { x: bx + 100, y: 400, width: 60, height: 0, fill: C.red, opacity: 0.55 }, g);
        var gt = TX(g, bx + 30, 394, "", { "font-size": 13, "text-anchor": "middle", fill: C.blue });
        var rt = TX(g, bx + 130, 394, "", { "font-size": 13, "text-anchor": "middle", fill: C.red });
        bars.push({ g: gb, r: gr, gt: gt, rt: rt });
      }
      var leg = S("g", {}, g);
      TX(leg, 130, 425, "blue = 'great'", { "font-size": 14, fill: C.blue });
      TX(leg, 250, 425, "red = 'dreadful'", { "font-size": 14, fill: C.red });
      TX(leg, 420, 425, "weights from Table 4(a), aspect 'service' (answer -1, predicted -1)", { "font-size": 14, fill: C.sub });
      var eq = chip(g, 60, 445, 400, 40, "g_i = tanh(W_att[m_i; v] + b_att)", C.purple);
      var eq2 = chip(g, 490, 445, 300, 40, "vec = sum_i alpha_i m_i", C.teal);
      return {
        update: function (t) {
          for (var i = 0; i < mEls.length; i++) {
            mEls[i].setAttribute("opacity", ease((t - i * 0.05) / 0.12));
          }
          aspect.setAttribute("opacity", ease((t - 0.35) / 0.15));
          for (var h = 0; h < 3; h++) {
            var on = ease((t - 0.45 - h * 0.15) / 0.15);
            var gh = 100 * hops[h].great / 0.5 * on;
            var rh = 100 * hops[h].dread / 0.5 * on;
            bars[h].g.setAttribute("y", 400 - gh);
            bars[h].g.setAttribute("height", gh);
            bars[h].r.setAttribute("y", 400 - rh);
            bars[h].r.setAttribute("height", rh);
            bars[h].gt.setAttribute("y", 400 - gh - 6);
            bars[h].rt.setAttribute("y", 400 - rh - 6);
            bars[h].gt.textContent = hops[h].great.toFixed(2);
            bars[h].rt.textContent = hops[h].dread.toFixed(2);
            bars[h].gt.setAttribute("opacity", on);
            bars[h].rt.setAttribute("opacity", on);
          }
          leg.setAttribute("opacity", ease((t - 0.8) / 0.15));
          eq.setAttribute("opacity", ease((t - 0.85) / 0.15));
          eq2.setAttribute("opacity", ease((t - 0.9) / 0.1));
        }
      };
    });

  step("Every hop is the same Attention + Linear block with the same weights - stacking hops refines the read without adding parameters.",
    "Parameters shared across hops: 9 hops = 1 hop's parameter count. Only the query changes each time.",
    function (g) {
      head(g, "Same Weights, Stacked");
      var boxX = 350, boxW = 280, boxH = 72;
      var hops = [];
      for (var h = 0; h < 3; h++) {
        var y = 400 - h * 96;
        var bg = S("g", {}, g);
        S("rect", { x: boxX, y: y, width: boxW, height: boxH, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, bg);
        TX(bg, boxX + 14, y + 22, "hop " + (h + 1), { "font-size": 14, "font-weight": 800, fill: C.dim });
        chip(bg, boxX + 14, y + 32, 115, 30, "Attention", C.orange);
        chip(bg, boxX + 140, y + 32, 85, 30, "Linear", C.blue);
        TX(bg, boxX + 238, y + 52, "sum", { "font-size": 14, fill: C.sub });
        hops.push(bg);
        if (h < 2) arrow(g, boxX + boxW / 2, y - 4, boxX + boxW / 2, y - 26, C.sub);
      }
      var q = chip(g, 60, 416, 230, 40, "v = aspect embedding e_i", C.orange);
      arrow(g, 292, 436, 344, 436, C.orange);
      var up = S("g", {}, g);
      TX(up, boxX + boxW + 16, 372, "next", { "font-size": 13, fill: C.purple });
      TX(up, boxX + boxW + 16, 390, "query", { "font-size": 13, fill: C.purple });
      TX(up, boxX + boxW + 16, 276, "next", { "font-size": 13, fill: C.purple });
      TX(up, boxX + boxW + 16, 294, "query", { "font-size": 13, fill: C.purple });
      var sm = chip(g, 390, 148, 200, 38, "softmax classifier", C.teal);
      arrow(g, 490, 204, 490, 192, C.sub);
      var note = S("g", {}, g);
      S("rect", { x: 40, y: 160, width: 280, height: 150, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, note);
      TX(note, 58, 190, "Why it works: each hop", { "font-size": 15 });
      TX(note, 58, 214, "re-highlights the memory with", { "font-size": 15 });
      TX(note, 58, 238, "a better query, so simple", { "font-size": 15 });
      TX(note, 58, 262, "weighted averages compound", { "font-size": 15 });
      TX(note, 58, 286, "into abstract meaning.", { "font-size": 15 });
      return {
        update: function (t) {
          for (var h = 0; h < 3; h++) {
            hops[h].setAttribute("opacity", ease((t - h * 0.15) / 0.15));
          }
          q.setAttribute("opacity", ease((t - 0.4) / 0.15));
          up.setAttribute("opacity", ease((t - 0.55) / 0.2));
          sm.setAttribute("opacity", ease((t - 0.7) / 0.15));
          note.setAttribute("opacity", ease((t - 0.75) / 0.25));
        }
      };
    });

  step("No recurrence means no sequential bottleneck: nine hops train one epoch in 29 seconds where an LSTM needs 417 (Table 3).",
    "Seconds per epoch, restaurant set, same CPU + GloVe: LSTM 417, TDLSTM+ATT 520, MemNet(9) 29, MemNet(1) 3.",
    function (g) {
      head(g, "Recurrence Is the Bottleneck");
      var rows = [
        { name: "TDLSTM+ATT", secs: 520, col: C.red },
        { name: "LSTM", secs: 417, col: C.red },
        { name: "MemNet (9 hops)", secs: 29, col: C.teal },
        { name: "MemNet (1 hop)", secs: 3, col: C.teal }
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 170 + i * 56;
        TX(g, 60, y + 22, rows[i].name, { "font-size": 15, fill: C.ink });
        var w = Math.max(6, rows[i].secs / 520 * 480);
        var bar = S("rect", { x: 280, y: y, width: w, height: 30, rx: 6, fill: rows[i].col, opacity: 0.75 }, g);
        var lab = TX(g, 290 + w, y + 21, rows[i].secs + "s", { "font-size": 15, "font-weight": 700, fill: rows[i].col });
        bars.push({ bar: bar, lab: lab, w: w, y: y });
      }
      var note = S("g", {}, g);
      S("rect", { x: 40, y: 400, width: 880, height: 84, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, note);
      TX(note, 60, 428, "Same accuracy class, ~15x less wall-clock: MemNet(9) hits 72.21 / 80.95 on", { "font-size": 15 });
      TX(note, 60, 452, "laptop / restaurant vs Feature+SVM 72.10 / 80.89 - comparable, not better.", { "font-size": 15 });
      TX(note, 60, 474, "The honest win is speed plus interpretability, not accuracy over feature engineering.", { "font-size": 15 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var on = ease((t - i * 0.12) / 0.2);
            bars[i].bar.setAttribute("width", bars[i].w * on);
            bars[i].lab.setAttribute("x", 290 + bars[i].w * on);
            bars[i].lab.setAttribute("opacity", on);
          }
          note.setAttribute("opacity", ease((t - 0.6) / 0.3));
        }
      };
    });

  step("Aspect sentiment as retrieval over the sentence's own embeddings: matches the feature SVM, trains 15x faster, and shows its work.",
    "MemNet(9): 72.21 / 80.95 acc vs Feature+SVM 72.10 / 80.89; 29s vs 417s per epoch; weights visible per hop.",
    function (g) {
      head(g, "Query. Hop. Classify.");
      var stats = [
        { k: "Accuracy", v: "72.2 / 81.0", s: "on par with Feature+SVM; laptop / restaurant (Table 2)", col: C.teal },
        { k: "Train speed", v: "15x", s: "29s vs 417s per epoch; 9 hops, same params (Table 3)", col: C.blue },
        { k: "Sharpening", v: "0.20 -> 0.45", s: "'dreadful' weight for 'service'; hop 1 -> hop 2 (Table 4a)", col: C.orange }
      ];
      var boxes = [];
      for (var i = 0; i < 3; i++) {
        var x = 45 + i * 300;
        var bg = S("g", {}, g);
        S("rect", { x: x, y: 160, width: 280, height: 130, rx: 10, fill: "none", stroke: stats[i].col, "stroke-width": 2 }, bg);
        TX(bg, x + 18, 190, stats[i].k.toUpperCase(), { "font-size": 14, "font-weight": 800, fill: stats[i].col });
        TX(bg, x + 18, 232, stats[i].v, { "font-size": 27, "font-weight": 800, fill: C.ink });
        TX(bg, x + 18, 262, stats[i].s.split(";")[0], { "font-size": 13, fill: C.sub });
        if (stats[i].s.indexOf(";") > 0) TX(bg, x + 18, 280, stats[i].s.split(";")[1], { "font-size": 13, fill: C.sub });
        boxes.push(bg);
      }
      var recipe = S("g", {}, g);
      S("rect", { x: 45, y: 320, width: 870, height: 62, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, recipe);
      TX(recipe, 65, 346, "RECIPE: EMBED WORDS -> ASPECT QUERIES MEMORY -> SHARED-WEIGHT HOPS -> SOFTMAX", { "font-size": 15, "font-weight": 800, fill: C.ink });
      TX(recipe, 65, 370, "Cross-entropy is the only supervision - attention weights emerge, they are never labeled.", { "font-size": 14 });
      var tail = TX(g, 45, 425, "Fast and interpretable, blind to word order - that blind spot is what sequence models kept for later.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            boxes[i].setAttribute("opacity", ease((t - i * 0.12) / 0.18));
          }
          recipe.setAttribute("opacity", ease((t - 0.4) / 0.2));
          tail.setAttribute("opacity", ease((t - 0.65) / 0.25));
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
    TX(svg, 40, 54, "Deep Memory Network for Aspect Sentiment", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "The aspect word queries the sentence's own word vectors, hop by hop.", { "font-size": 16, fill: C.sub });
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
