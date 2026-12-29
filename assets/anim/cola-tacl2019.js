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
  step("Experts mark each sentence acceptable or not; CoLA collects 10,600 such judgments.", "Section 3: the CoLA corpus.", function (g) {
    head(g, "The task: is this sentence well-formed English?");
    S("rect", { x: 40, y: 140, width: 420, height: 56, rx: 6, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 56, 166, "The gardener planted roses in the garden.", { "font-size": 14, fill: C.ink });
    TX(g, 56, 186, "from a published linguistics article", { "font-size": 12 });
    TX(g, 396, 178, "check", { "font-size": 16, fill: C.teal, "font-weight": 700 });
    S("rect", { x: 40, y: 216, width: 420, height: 56, rx: 6, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 56, 242, "The gardener planted roses in garden.", { "font-size": 14, fill: C.ink });
    TX(g, 56, 262, "same source, broken argument structure", { "font-size": 12 });
    TX(g, 392, 254, "star", { "font-size": 16, fill: C.orange, "font-weight": 700 });
    arrow(g, 470, 200, 520, 200, C.dim);
    S("rect", { x: 530, y: 160, width: 190, height: 80, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 552, 192, "expert judgment", { "font-size": 14, fill: C.ink, "font-weight": 700 });
    TX(g, 548, 214, "binary: accept / reject", { "font-size": 12 });
    arrow(g, 730, 200, 776, 200, C.dim);
    S("rect", { x: 786, y: 152, width: 134, height: 96, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 812, 182, "CoLA", { "font-size": 18, fill: C.ink, "font-weight": 700 });
    TX(g, 800, 204, "10,600 sentences", { "font-size": 12 });
    TX(g, 806, 222, "8,551 train", { "font-size": 12 });
    var n1 = TX(g, 40, 320, "in-domain test: same publication sources as training; out-of-domain: held-out sources", { "font-size": 14 });
    var n2 = TX(g, 40, 348, "development sentences carry 8 coarse phenomenon labels; argument alternations dominate", { "font-size": 14 });
    chip(g, 40, 430, 880, 44, "EXPERT YES/NO LABELS TURN GRAMMAR INTO A BENCHMARK.", C.teal);
    return {
      update: function (t) {
        n1.setAttribute("opacity", clamp(t * 2 - 0.6, 0, 1));
        n2.setAttribute("opacity", clamp(t * 2 - 0.9, 0, 1));
      }
    };
  });
  step("Five PhD students re-judge 200 development sentences; agreement with CoLA is high.", "Section 3: human validation.", function (g) {
    head(g, "Audit first: do the printed labels survive humans?");
    for (var i = 0; i < 5; i++) {
      S("circle", { cx: 70 + i * 46, cy: 190, r: 16, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    }
    TX(g, 52, 232, "5 PhD students", { "font-size": 13 });
    TX(g, 52, 252, "(not the authors)", { "font-size": 12 });
    arrow(g, 290, 190, 340, 190, C.dim);
    TX(g, 296, 178, "200 sentences", { "font-size": 12 });
    var rows = [
      "annotator vs CoLA labels: 86.1% agreement, MCC 0.697",
      "majority vote vs CoLA: 87% agreement, MCC 0.713",
      "annotator pairwise: 93% agreement, MCC 0.852",
      "OCR corruption in source PDFs: 1-2% of labels"
    ];
    var tx = [];
    for (var j = 0; j < rows.length; j++) {
      tx.push(TX(g, 360, 160 + j * 40, rows[j], { "font-size": 14, fill: j === 3 ? C.orange : C.ink }));
    }
    var note = TX(g, 40, 356, "the 13% of labels that contradict the human majority: dialect, missing context, OCR errors", { "font-size": 14 });
    chip(g, 40, 430, 880, 44, "THE LABELS HOLD UP - AND FIX A HUMAN CEILING AT MCC ~0.70.", C.orange);
    return {
      update: function (t) {
        for (var j = 0; j < tx.length; j++) tx[j].setAttribute("opacity", clamp(t * 3 - j * 0.6, 0, 1));
        note.setAttribute("opacity", clamp(t * 2 - 1, 0, 1));
      }
    };
  });
  step("A bidirectional LSTM reads the sentence; per-step states are max-pooled into one vector.", "Section 4.1: pooling classifier (Figure 2).", function (g) {
    head(g, "One sentence vector, then a thin readout");
    var xs = [120, 260, 400, 540];
    var words = ["w1", "w2", "w3", "w4"];
    for (var i = 0; i < 4; i++) {
      S("rect", { x: xs[i], y: 372, width: 70, height: 28, rx: 4, fill: "none", stroke: C.sub }, g);
      TX(g, xs[i] + 24, 391, words[i], { "font-size": 13 });
      arrow(g, xs[i] + 35, 372, xs[i] + 35, 352, C.dim);
      S("rect", { x: xs[i], y: 324, width: 70, height: 28, rx: 4, fill: "none", stroke: C.orange }, g);
      TX(g, xs[i] + 20, 343, "f" + (i + 1), { "font-size": 13 });
      arrow(g, xs[i] + 35, 324, xs[i] + 35, 304, C.dim);
      S("rect", { x: xs[i], y: 276, width: 70, height: 28, rx: 4, fill: "none", stroke: C.teal }, g);
      TX(g, xs[i] + 20, 295, "b" + (i + 1), { "font-size": 13 });
      arrow(g, xs[i] + 35, 276, xs[i] + 35, 254, C.dim);
    }
    S("ellipse", { cx: 365, cy: 232, rx: 95, ry: 20, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 322, 237, "MAX POOL", { "font-size": 13 });
    arrow(g, 365, 212, 365, 194, C.dim);
    S("rect", { x: 285, y: 166, width: 160, height: 28, rx: 4, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 300, 185, "sentence embedding", { "font-size": 12 });
    arrow(g, 445, 180, 476, 180, C.dim);
    S("rect", { x: 478, y: 166, width: 130, height: 28, rx: 4, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 500, 185, "classifier", { "font-size": 12 });
    TX(g, 640, 185, "thin readout", { "font-size": 13 });
    TX(g, 640, 260, "Encoder: BiLSTM", { "font-size": 13 });
    var note = TX(g, 640, 320, "f_i = forward, b_i = backward", { "font-size": 12 });
    var note2 = TX(g, 640, 340, "hidden states, concatenated", { "font-size": 12 });
    var note3 = TX(g, 640, 360, "per time step", { "font-size": 12 });
    chip(g, 40, 430, 880, 44, "THE WHOLE SENTENCE COMPRESSES TO ONE MAX-POOLED VECTOR.", C.teal);
    return {
      update: function (t) {
        note.setAttribute("opacity", clamp(t * 2 - 0.6, 0, 1));
        note2.setAttribute("opacity", clamp(t * 2 - 0.8, 0, 1));
        note3.setAttribute("opacity", clamp(t * 2 - 1, 0, 1));
      }
    };
  });
  step("The encoder first learns real-vs-fake discrimination with no grammar knowledge at all.", "Section 4.3: real/fake pretraining.", function (g) {
    head(g, "Pretrain on fake sentences, then freeze and transfer");
    S("rect", { x: 40, y: 154, width: 210, height: 52, rx: 6, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 56, 176, "LSTM LM on BNC", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    TX(g, 56, 194, "20 restarts, up to 7 days", { "font-size": 11 });
    arrow(g, 145, 206, 145, 230, C.dim);
    S("rect", { x: 40, y: 234, width: 210, height: 40, rx: 6, fill: "none", stroke: C.orange }, g);
    TX(g, 56, 259, "fake: LM-sampled text", { "font-size": 12 });
    S("rect", { x: 40, y: 286, width: 210, height: 40, rx: 6, fill: "none", stroke: C.teal }, g);
    TX(g, 56, 311, "real: BNC sentences", { "font-size": 12 });
    arrow(g, 250, 274, 300, 274, C.dim);
    S("rect", { x: 310, y: 240, width: 180, height: 68, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 328, 268, "encoder trained", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    TX(g, 328, 288, "real vs fake, end-to-end", { "font-size": 11 });
    arrow(g, 490, 274, 540, 274, C.dim);
    TX(g, 496, 262, "freeze", { "font-size": 12 });
    S("rect", { x: 550, y: 240, width: 150, height: 68, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 566, 268, "frozen encoder", { "font-size": 13 });
    TX(g, 566, 288, "grammar kept", { "font-size": 11 });
    arrow(g, 700, 274, 744, 274, C.dim);
    S("rect", { x: 754, y: 232, width: 166, height: 84, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 768, 258, "small head on CoLA", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    TX(g, 768, 276, "tanh + sigmoid", { "font-size": 11 });
    TX(g, 768, 294, "8,551 train items", { "font-size": 11 });
    var note = TX(g, 40, 372, "transfer beats end-to-end CoLA training; dev MCC grows log-linearly, and ~300 examples unlock most of it", { "font-size": 14 });
    chip(g, 40, 430, 880, 44, "UNSUPERVISED PRETRAINING CARRIES THE GRAMMAR.", C.orange);
    return {
      update: function (t) {
        note.setAttribute("opacity", clamp(t * 2 - 0.8, 0, 1));
      }
    };
  });
  step("Best model reaches MCC 0.341 in-domain; human aggregate judgments reach 0.695.", "Section 5: Table 4 results.", function (g) {
    head(g, "In-domain MCC: transferred models vs humans");
    var rows = [
      ["Human aggregate", 0.695, C.orange],
      ["Human average", 0.644, C.orange],
      ["Pooling ELMo R/F + CoLA", 0.341, C.teal],
      ["Pooling GloVe real/fake", 0.302, C.teal],
      ["LSTM LM, WLPM", 0.253, C.dim],
      ["CBOW", 0.063, C.dim]
    ];
    var bars = [];
    for (var i = 0; i < rows.length; i++) {
      var y = 130 + i * 42;
      TX(g, 40, y + 17, rows[i][0], { "font-size": 13 });
      var w = Math.round(rows[i][1] / 0.7 * 470);
      bars.push(S("rect", { x: 270, y: y, width: w, height: 24, rx: 3, fill: rows[i][2], opacity: 0.85 }, g));
      TX(g, 278 + w, y + 17, rows[i][1].toFixed(3), { "font-size": 12 });
    }
    var note = TX(g, 270, 396, "out-of-domain MCC drops by up to 50% for CoLA-trained models only", { "font-size": 14 });
    chip(g, 40, 430, 880, 44, "LOW-BIAS NETWORKS LEARN GRAMMAR - HUMANS STILL WIN.", C.teal);
    return {
      update: function (t) {
        for (var j = 0; j < bars.length; j++) bars[j].setAttribute("opacity", clamp(t * 2 - j * 0.25, 0, 0.85));
        note.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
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
    TX(svg, 40, 54, "Neural Network Acceptability Judgments", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "10,600 expert acceptability judgments: MCC benchmark, real/fake pretraining, human ceiling.", { "font-size": 16, fill: C.sub });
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

