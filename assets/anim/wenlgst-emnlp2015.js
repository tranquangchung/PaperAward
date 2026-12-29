/* PaperAward animation — Semantically Conditioned LSTM-based NLG for Spoken Dialogue Systems,
   id: wenlgst-emnlp2015. Engine: vanilla JS + inline SVG, 5 scenes. */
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

  step("The input is not a sentence but a ticket: an act type and the slot-value pairs that must appear in the reply.",
    "One DA in: inform(name=Seven_Days, food=Chinese) - every value must show up in the generated response.",
    function (g) {
      head(g, "A Ticket, Not a Sentence");
      var da = chip(g, 250, 150, 460, 46, "inform(name=Seven_Days, food=Chinese)", C.orange);
      var dlab = TX(g, 480, 222, "delexicalised 1-hot vector  d0", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      var cells = [];
      var labels = ["inform", "name", "Seven_Days", "food", "Chinese"];
      var xs = [130, 250, 350, 520, 640];
      var ws = [100, 80, 150, 100, 130];
      for (var i = 0; i < 5; i++) {
        cells.push(chip(g, xs[i], 240, ws[i], 40, labels[i], i < 2 ? C.blue : C.teal));
      }
      var a1 = arrow(g, 400, 196, 320, 236, C.sub);
      var a2 = arrow(g, 560, 196, 640, 236, C.sub);
      var note = S("g", {}, g);
      S("rect", { x: 40, y: 316, width: 880, height: 96, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, note);
      TX(note, 60, 346, "Delexicalisation: reference replies have values swapped for slot tokens, so one", { "font-size": 15 });
      TX(note, 60, 370, "pattern covers every restaurant. The corpus needs no act-sentence alignment -", { "font-size": 15 });
      TX(note, 60, 394, "workers on AMT just typed a natural reply per turn (~5K per domain).", { "font-size": 15 });
      return {
        update: function (t) {
          da.setAttribute("opacity", ease(t / 0.2));
          a1.setAttribute("opacity", ease((t - 0.15) / 0.15));
          a2.setAttribute("opacity", ease((t - 0.15) / 0.15));
          dlab.setAttribute("opacity", ease((t - 0.2) / 0.15));
          for (var i = 0; i < cells.length; i++) {
            cells[i].setAttribute("opacity", ease((t - 0.25 - i * 0.08) / 0.15));
          }
          note.setAttribute("opacity", ease((t - 0.7) / 0.25));
        }
      };
    });

  step("As each slot's words appear, the reading gate zeroes that DA feature - planning happens mid-sentence, learned by gradients.",
    "Eq. 7-8: r_t = sigmoid(W_wr w_t + a W_hr h_t-1);  d_t = r_t (x) d_t-1. Fig 3 traces exactly this decay.",
    function (g) {
      head(g, "The Gate That Ticks Slots Off");
      var words = ["the", "seven", "days", "cafe", "serves", "chinese", "food", "."];
      var wEls = [];
      var x = 70;
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        var tw = 14 + w.length * 10;
        var wg = S("g", {}, g);
        TX(wg, x, 176, w, { "font-size": 19, "font-weight": 700, fill: C.ink });
        wEls.push(wg);
        x += tw + 14;
      }
      var feats = [
        { label: "inform", x: 70, w: 100, off: 0.30 },
        { label: "name", x: 190, w: 320, off: 0.62 },
        { label: "food", x: 530, w: 330, off: 0.86 }
      ];
      var fEls = [];
      for (var j = 0; j < feats.length; j++) {
        var fg = S("g", {}, g);
        var fr = S("rect", { x: feats[j].x, y: 212, width: feats[j].w, height: 42, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, fg);
        var ft = TX(fg, feats[j].x + 12, 238, feats[j].label, { "font-size": 14, "font-weight": 700, fill: C.teal });
        fEls.push({ g: fg, r: fr, t: ft });
      }
      var eqs = S("g", {}, g);
      chip(eqs, 70, 292, 380, 44, "r_t = sigmoid(W_wr w_t + a W_hr h_t-1)", C.orange);
      chip(eqs, 490, 292, 300, 44, "d_t = r_t (x) d_t-1", C.purple);
      var tick = TX(g, 70, 380, "keywords seen -> r closes -> feature vanishes: no exact-match heuristic needed", { "font-size": 15, fill: C.sub });
      var note = S("g", {}, g);
      S("rect", { x: 40, y: 400, width: 880, height: 72, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, note);
      TX(note, 60, 428, "Binary slots and don't-care values can't be string-matched, so the heuristic gates of", { "font-size": 15 });
      TX(note, 60, 452, "earlier RNN generators failed on them - the learned gate has no such blind spot.", { "font-size": 15 });
      return {
        update: function (t) {
          for (var i = 0; i < wEls.length; i++) {
            wEls[i].setAttribute("opacity", ease((t - i * 0.09) / 0.12));
          }
          for (var j = 0; j < fEls.length; j++) {
            var on = ease((t - 0.15) / 0.15);
            var off = ease((t - feats[j].off) / 0.15);
            fEls[j].r.setAttribute("stroke", off > 0.5 ? C.dim : C.teal);
            fEls[j].t.setAttribute("fill", off > 0.5 ? C.dim : C.teal);
            fEls[j].g.setAttribute("opacity", lerp(on, 0.35, off));
          }
          eqs.setAttribute("opacity", ease((t - 0.45) / 0.2));
          tick.setAttribute("opacity", ease((t - 0.7) / 0.2));
          note.setAttribute("opacity", ease((t - 0.8) / 0.2));
        }
      };
    });
  step("The surviving DA enters the LSTM cell additively - one network learns sentence planning and surface realisation together.",
    "Eq. 9: c_t = f_t(x)c_t-1 + i_t(x)c_hat_t + tanh(W_dc d_t). One cross-entropy objective trains both halves.",
    function (g) {
      head(g, "Planning + Wording in One Cell");
      var lstm = S("g", {}, g);
      S("rect", { x: 60, y: 150, width: 460, height: 120, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, lstm);
      TX(lstm, 80, 178, "LSTM cell - surface realisation", { "font-size": 15, "font-weight": 700, fill: C.blue });
      var ct = S("circle", { cx: 290, cy: 232, r: 30, fill: "none", stroke: C.ink, "stroke-width": 2 }, lstm);
      TX(lstm, 290, 238, "c_t", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var gates = ["i_t", "f_t", "o_t"];
      for (var i = 0; i < 3; i++) {
        TX(lstm, 120 + i * 60, 212, gates[i], { "font-size": 13, fill: C.sub });
        S("circle", { cx: 132 + i * 60, cy: 232, r: 14, fill: "none", stroke: C.sub, "stroke-width": 2 }, lstm);
      }
      TX(lstm, 430, 238, "h_t", { "font-size": 15, fill: C.sub });
      var dacell = S("g", {}, g);
      S("rect", { x: 60, y: 300, width: 460, height: 76, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 2 }, dacell);
      TX(dacell, 80, 326, "DA cell - sentence planning", { "font-size": 15, "font-weight": 700, fill: C.purple });
      TX(dacell, 80, 356, "d_t  (rendered slots ~ 0)", { "font-size": 14, fill: C.sub });
      var aIn = arrow(g, 290, 300, 290, 268, C.purple);
      var inj = TX(g, 320, 292, "+ tanh(W_dc d_t)", { "font-size": 15, "font-weight": 700, fill: C.purple });
      var out = S("g", {}, g);
      var aOut = arrow(g, 520, 210, 600, 210, C.blue);
      chip(out, 610, 188, 310, 44, "sample  w_{t+1} ~ softmax(W_ho h_t)", C.teal);
      var note = S("g", {}, g);
      S("rect", { x: 560, y: 268, width: 360, height: 156, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, note);
      TX(note, 580, 296, "Why additive injection?", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(note, 580, 322, "Re-applying d at every step made the", { "font-size": 14 });
      TX(note, 580, 344, "model omit and duplicate slots; Eq. 9 lets", { "font-size": 14 });
      TX(note, 580, 366, "the erasing gate schedule meaning over", { "font-size": 14 });
      TX(note, 580, 388, "the sentence in one differentiable path.", { "font-size": 14 });
      TX(note, 580, 412, "+deep stacks two layers with skips.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          lstm.setAttribute("opacity", ease(t / 0.2));
          dacell.setAttribute("opacity", ease((t - 0.2) / 0.2));
          aIn.setAttribute("opacity", ease((t - 0.35) / 0.15));
          inj.setAttribute("opacity", ease((t - 0.4) / 0.15));
          ct.setAttribute("stroke", ease((t - 0.4) / 0.15) > 0.5 ? C.purple : C.ink);
          aOut.setAttribute("opacity", ease((t - 0.6) / 0.15));
          out.setAttribute("opacity", ease((t - 0.6) / 0.2));
          note.setAttribute("opacity", ease((t - 0.75) / 0.25));
        }
      };
    });

  step("Generation is stochastic, so quality control is a reranking problem: score all 20 candidates with both language models plus a slot-error fine.",
    "Eq. 14: R = -(F_f + F_b + lambda ERR);  ERR = (missing + redundant slots) / N. Keep the top 5.",
    function (g) {
      head(g, "Over-generate 20, Keep 5");
      var grid = S("g", {}, g);
      var good = [3, 7, 11, 15, 18];
      var dots = [];
      for (var i = 0; i < 20; i++) {
        var cx = 90 + (i % 10) * 44, cy = 176 + Math.floor(i / 10) * 44;
        var isGood = good.indexOf(i) >= 0;
        var dg = S("g", {}, grid);
        S("circle", { cx: cx, cy: cy, r: 14, fill: "none", stroke: isGood ? C.teal : C.dim, "stroke-width": 2 }, dg);
        TX(dg, cx, cy + 4, String(i + 1), { "font-size": 11, fill: isGood ? C.teal : C.dim, "text-anchor": "middle" });
        dots.push({ el: dg, good: isGood });
      }
      TX(g, 90, 262, "20 sampled candidates per DA", { "font-size": 14, fill: C.sub });
      var scores = S("g", {}, g);
      var rows = [
        { label: "F_f  forward SC-LSTM cost", col: C.blue, y: 300 },
        { label: "F_b  backward SC-LSTM cost", col: C.purple, y: 336 },
        { label: "lambda x ERR  slot fine (missing/redundant)", col: C.red, y: 372 }
      ];
      for (var j = 0; j < rows.length; j++) {
        chip(scores, 420, rows[j].y - 24, 400, 36, rows[j].label, rows[j].col);
      }
      var sum = chip(g, 420, 402, 400, 40, "R = -(F_f + F_b + lambda ERR)   -> keep top 5", C.teal);
      var note = S("g", {}, g);
      S("rect", { x: 40, y: 300, width: 340, height: 100, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, note);
      TX(note, 58, 328, "ERR catches unfaithful drafts:", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(note, 58, 352, "'the cafe serves food.'  <- name missing", { "font-size": 13, fill: C.red });
      TX(note, 58, 378, "lambda is huge: nonsense pays heavily.", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < dots.length; i++) {
            dots[i].el.setAttribute("opacity", ease((t - i * 0.015) / 0.15));
          }
          scores.setAttribute("opacity", ease((t - 0.4) / 0.2));
          sum.setAttribute("opacity", ease((t - 0.65) / 0.2));
          for (var k = 0; k < dots.length; k++) {
            if (dots[k].good) dots[k].el.setAttribute("opacity", t > 0.75 ? 1 : 0.9);
          }
          note.setAttribute("opacity", ease((t - 0.55) / 0.25));
        }
      };
    });

  step("Delexicalise, gate the meaning, sample, rerank - the MSDialog recipe that powered task-oriented dialogue NLG for years.",
    "Table 2: BLEU 0.731 and ERR 0.46% (restaurant); Table 4: 64.3% preference over heuristic-gated RNN.",
    function (g) {
      head(g, "Delexicalise. Gate. Rerank.");
      var stats = [
        { t: "Best BLEU", v: "0.731", d: "restaurant, sc-lstm +deep", col: C.teal },
        { t: "Slot errors", v: "0.46%", d: "vs 8.7% class-based LM", col: C.blue },
        { t: "Sampling", v: "20 -> 5", d: "variation for free", col: C.orange }
      ];
      var boxes = [];
      for (var i = 0; i < 3; i++) {
        var bx = 40 + i * 300;
        var bg2 = S("g", {}, g);
        S("rect", { x: bx, y: 150, width: 280, height: 128, rx: 12, fill: "none", stroke: stats[i].col, "stroke-width": 2 }, bg2);
        TX(bg2, bx + 20, 182, stats[i].t, { "font-size": 15, "font-weight": 800, fill: stats[i].col });
        TX(bg2, bx + 20, 226, stats[i].v, { "font-size": 30, "font-weight": 800, fill: C.ink });
        TX(bg2, bx + 20, 256, stats[i].d, { "font-size": 13, fill: C.dim });
        boxes.push(bg2);
      }
      var recipe = S("g", {}, g);
      S("rect", { x: 40, y: 302, width: 880, height: 74, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, recipe);
      TX(recipe, 60, 332, "RECIPE:  DELEXICALISE -> READ-GATE ERASES SLOTS -> SAMPLE TOKENS -> RERANK (2 LMs + ERR)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(recipe, 60, 358, "One cross-entropy loss trains planning and wording jointly - no rules, no aligned corpora, no hand-coded gates.", { "font-size": 14, fill: C.sub });
      var next = TX(g, 40, 420, "Same year, Bahdanau/Cho/Bengio added attention to seq2seq; this paper brought it to dialogue.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < boxes.length; i++) {
            boxes[i].setAttribute("opacity", ease((t - i * 0.15) / 0.2));
          }
          recipe.setAttribute("opacity", ease((t - 0.5) / 0.25));
          next.setAttribute("opacity", ease((t - 0.75) / 0.25));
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
    TX(svg, 40, 54, "SC-LSTM: Semantically Controlled Dialogue Generation", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A to-do list of slots erases itself as the sentence is spoken.", { "font-size": 16, fill: C.sub });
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