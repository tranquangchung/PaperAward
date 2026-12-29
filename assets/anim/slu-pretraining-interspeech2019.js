/* PaperAward animation — Speech Model Pre-training for End-to-End Spoken Language Understanding (Interspeech 2019), id: slu-pretraining-interspeech2019
   Engine: vanilla JS + inline SVG, no libraries. 5 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    attrs = attrs || {};
    var t = S("text", { x: x, y: y, fill: attrs.fill || "#9aa8b6", "font-size": attrs["font-size"] || 16, "font-weight": attrs["font-weight"] || 400, "text-anchor": attrs["text-anchor"] || "start" }, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t * t * (3 - 2 * t); }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa" };

  var scenes = [];

  function arrow(g, x1, y1, x2, y2, col) {
    col = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var bx = x2 - 10 * dx / len, by = y2 - 10 * dy / len;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col, "stroke-width": 2 }, g);
    var px = -dy / len, py = dx / len;
    S("polygon", { points: x2 + "," + y2 + " " + (bx + 5 * px) + "," + (by + 5 * py) + " " + (bx - 5 * px) + "," + (by - 5 * py), fill: col }, g);
  }

  function box(g, x, y, w, h, label, col, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: col || C.blue, "stroke-width": 1.6 }, g);
    TX(g, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label, { "text-anchor": "middle", fill: col || C.blue, "font-size": fs || 15, "font-weight": 700 });
  }

  function wave(g, x, y, w, col) {
    S("rect", { x: x, y: y - 34, width: w, height: 68, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.2 }, g);
    var d = "M" + (x + 10) + " " + y;
    for (var i = 10; i <= w - 10; i += 4) d += " L" + (x + i) + " " + (y + 20 * Math.sin(i / 7) * Math.exp(-Math.abs(i - w / 2) / (w / 3)));
    S("path", { d: d, stroke: col || C.blue, fill: "none", "stroke-width": 1.8 }, g);
  }

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.setAttribute("style", "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;");
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    root.appendChild(svg);
    el.appendChild(root); /* attach BEFORE building scenes: getTotalLength needs a rendered element */

    TX(svg, 40, 54, "Pre-training for End-to-End SLU", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Lugosch et al., Interspeech 2019 — ASR pre-training + gradual unfreezing for intent & slots", { "font-size": 17, fill: C.sub });

    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    scenes = [
      stScene1(svg), stScene2(svg), stScene3(svg), stScene4(svg), stScene5(svg)
    ];

    var stl = document.createElement("style");
    stl.textContent = ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;}" +
      ".pwa-ctl button:hover{filter:brightness(1.15);}.pwa-ctl button:active{transform:translateY(1px);}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px;}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff;}.pwa-play{background:#2dd4bf;color:#04231c;}";
    document.head.appendChild(stl);

    var ctl = document.createElement("div");
    ctl.setAttribute("class", "pwa-ctl");
    ctl.setAttribute("style", "display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;");
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;");
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext); ctl.appendChild(capTx); ctl.appendChild(indTx);
    el.appendChild(ctl);

    var n = scenes.length;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, n - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < n; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].footer;
      capTx.textContent = scenes[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + n;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / 2600;
        if (t >= 1 + 500 / 2600) { t = 0; idx = (idx + 1) % n; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + n) % n; t = 0; playing = false; render(); };
    bNext.onclick = function () { idx = (idx + 1) % n; t = 0; playing = false; render(); };
    bPlay.onclick = function () { playing = !playing; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
  }

  function makeUpdater(items) {
    return function (t) {
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var e = ease(clamp((t - it.a) / it.b, 0, 1));
        it.el.setAttribute("opacity", e);
        if (it.draw) it.el.setAttribute("stroke-dashoffset", (1 - e) * it.len);
      }
    };
  }
  function staged(el, a, b) { el.setAttribute("opacity", 0); return { el: el, a: a, b: b }; }
  function drawLine(el, a, b) {
    var len = el.getTotalLength ? el.getTotalLength() : 600;
    el.setAttribute("stroke-dasharray", len);
    el.setAttribute("stroke-dashoffset", len);
    return { el: el, a: a, b: b, draw: true, len: len };
  }

  function stScene1(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    var top = S("g", {}, g);
    TX(top, 60, 132, "Conventional SLU", { "font-size": 17, "font-weight": 800, fill: C.purple });
    wave(top, 60, 200, 130);
    TX(top, 125, 252, "Speech", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    arrow(top, 200, 200, 236, 200);
    box(top, 240, 172, 84, 56, "ASR", C.blue, 16);
    arrow(top, 328, 200, 364, 200);
    S("rect", { x: 368, y: 158, width: 210, height: 84, rx: 9, fill: "none", stroke: C.line, "stroke-width": 1.4 }, top);
    TX(top, 473, 186, "TURN THE", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(top, 473, 208, "KITCHEN", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(top, 473, 230, "LIGHTS ON", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(top, 473, 262, "Text", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    arrow(top, 582, 200, 618, 200);
    box(top, 622, 172, 84, 56, "NLU", C.purple, 16);
    arrow(top, 710, 200, 746, 200);
    TX(top, 752, 180, "{ action: \"activate\",", { "font-size": 14, fill: C.sub });
    TX(top, 752, 202, "  object: \"lights\",", { "font-size": 14, fill: C.sub });
    TX(top, 752, 224, "  location: \"kitchen\" }", { "font-size": 14, fill: C.sub });
    TX(top, 800, 262, "Intent", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    items.push(staged(top, 0.0, 0.3));

    var bot = S("g", {}, g);
    TX(bot, 60, 322, "End-to-end SLU", { "font-size": 17, "font-weight": 800, fill: C.teal });
    wave(bot, 60, 390, 130);
    TX(bot, 125, 442, "Speech", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    arrow(bot, 200, 390, 300, 390);
    S("rect", { x: 304, y: 348, width: 200, height: 84, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 1.6, "stroke-dasharray": "6 5" }, bot);
    box(bot, 344, 362, 120, 56, "SLU", C.teal, 17);
    arrow(bot, 510, 390, 746, 390);
    TX(bot, 752, 370, "{ action: \"activate\",", { "font-size": 14, fill: C.sub });
    TX(bot, 752, 392, "  object: \"lights\",", { "font-size": 14, fill: C.sub });
    TX(bot, 752, 414, "  location: \"kitchen\" }", { "font-size": 14, fill: C.sub });
    TX(bot, 800, 442, "Intent", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    items.push(staged(bot, 0.35, 0.3));

    var note = TX(g, 60, 478, "The transcript never exists: intent and slots come straight from the waveform.", { "font-size": 15, fill: C.ink });
    items.push(staged(note, 0.72, 0.2));
    return { g: g, api: { update: makeUpdater(items) }, caption: "Conventional SLU pipes ASR text into an NLU module; end-to-end SLU maps speech straight to intent and slots — no transcription in between.", footer: "Figure 1 — conventional ASR→NLU pipeline vs one end-to-end SLU model" };
  }

  function stScene2(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    var tiles = [
      ["97", "speakers"], ["30,043", "utterances"], ["19.0 h", "of speech · 16 kHz"],
      ["31", "intents"], ["248", "phrases"], ["3", "slot types"]
    ];
    for (var i = 0; i < 6; i++) {
      var x = 70 + (i % 3) * 290, y = 130 + Math.floor(i / 3) * 140;
      var t = S("g", {}, g);
      S("rect", { x: x, y: y, width: 250, height: 110, rx: 12, fill: "none", stroke: C.line, "stroke-width": 1.4 }, t);
      TX(t, x + 125, y + 52, tiles[i][0], { "text-anchor": "middle", "font-size": 32, "font-weight": 800, fill: C.teal });
      TX(t, x + 125, y + 84, tiles[i][1], { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      items.push(staged(t, 0.05 + 0.09 * i, 0.14));
    }
    var ex = S("g", {}, g);
    TX(ex, 70, 428, "“switch on the kitchen lights”  →  action: activate · object: lights · location: kitchen", { "font-size": 16, "font-weight": 700, fill: C.ink });
    TX(ex, 70, 456, "Slots: action, object, location — an utterance counts correct only if all of them match.", { "font-size": 14, fill: C.sub });
    items.push(staged(ex, 0.65, 0.2));
    var note = TX(g, 70, 486, "Split by speaker: no speaker appears in two splits, yet every split keeps all phrasings.", { "font-size": 14, fill: C.dim });
    items.push(staged(note, 0.8, 0.16));
    return { g: g, api: { update: makeUpdater(items) }, caption: "Fluent Speech Commands: 97 speakers, 30,043 utterances, 31 intents over 248 phrases — small enough that random init starves.", footer: "Table 1 — Fluent Speech Commands dataset statistics" };
  }

  function stScene3(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    var col = S("g", {}, g);
    box(col, 70, 106, 240, 42, "Raw waveform", C.sub, 15);
    arrow(col, 190, 148, 190, 170);
    box(col, 70, 174, 240, 56, "Phoneme module", C.blue, 16);
    arrow(col, 190, 230, 190, 252);
    box(col, 70, 256, 240, 56, "Word module", C.blue, 16);
    arrow(col, 190, 312, 190, 334);
    box(col, 70, 338, 240, 56, "Intent module", C.teal, 16);
    items.push(staged(col, 0.0, 0.25));

    var cls = S("g", {}, g);
    arrow(cls, 310, 202, 344, 202, C.dim);
    S("rect", { x: 348, y: 178, width: 176, height: 48, rx: 9, fill: "none", stroke: C.dim, "stroke-width": 1.4, "stroke-dasharray": "5 4" }, cls);
    S("line", { x1: 356, y1: 184, x2: 516, y2: 220, stroke: C.red, "stroke-width": 2.4 }, cls);
    S("line", { x1: 516, y1: 184, x2: 356, y2: 220, stroke: C.red, "stroke-width": 2.4 }, cls);
    S("rect", { x: 366, y: 192, width: 140, height: 21, fill: C.bg }, cls);
    TX(cls, 436, 207, "phoneme classifier", { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: C.red });
    arrow(cls, 310, 284, 344, 284, C.dim);
    S("rect", { x: 348, y: 260, width: 176, height: 48, rx: 9, fill: "none", stroke: C.dim, "stroke-width": 1.4, "stroke-dasharray": "5 4" }, cls);
    S("line", { x1: 356, y1: 266, x2: 516, y2: 302, stroke: C.red, "stroke-width": 2.4 }, cls);
    S("line", { x1: 516, y1: 266, x2: 356, y2: 302, stroke: C.red, "stroke-width": 2.4 }, cls);
    S("rect", { x: 384, y: 274, width: 104, height: 21, fill: C.bg }, cls);
    TX(cls, 436, 289, "word classifier", { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: C.red });
    TX(cls, 436, 336, "discarded after pre-training", { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: C.red });
    items.push(staged(cls, 0.3, 0.22));

    var bl = S("g", {}, g);
    TX(bl, 580, 140, "Stage 1 — pre-train on ASR targets", { "font-size": 18, "font-weight": 800, fill: C.ink });
    var lines = [
      "960 h LibriSpeech + forced alignments",
      "Word targets: 10,000 most common words",
      "Phonemes cover the unlabelled speech",
      "Keep features h, discard the heads",
      "Intent module: trained from scratch"
    ];
    for (var i = 0; i < lines.length; i++) {
      TX(bl, 580, 180 + i * 34, "•  " + lines[i], { "font-size": 14.5, fill: C.sub });
    }
    items.push(staged(bl, 0.5, 0.3));

    var note = TX(g, 70, 452, "Blue = pre-trained on ASR · teal = trained on SLU targets only", { "font-size": 14, fill: C.dim });
    items.push(staged(note, 0.82, 0.14));
    return { g: g, api: { update: makeUpdater(items) }, caption: "Stage 1: phoneme and word modules pre-train on 960 h of LibriSpeech; both classifier heads are thrown away and the intent module starts from scratch.", footer: "Figure 2 — pre-train on ASR targets, discard the classifiers, keep the pre-trained features" };
  }

  function stScene4(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    var left = S("g", {}, g);
    TX(left, 80, 130, "Stage 2 — gradual unfreezing", { "font-size": 18, "font-weight": 800, fill: C.ink });
    box(left, 80, 152, 250, 50, "Phoneme module", C.blue, 15);
    box(left, 80, 216, 250, 50, "Word module", C.blue, 15);
    box(left, 80, 280, 250, 50, "Intent module", C.teal, 15);
    TX(left, 350, 182, "pre-trained", { "font-size": 13, fill: C.dim });
    TX(left, 350, 246, "pre-trained", { "font-size": 13, fill: C.dim });
    TX(left, 350, 310, "never pre-trained", { "font-size": 13, fill: C.dim });
    TX(left, 80, 372, "Thaw one frozen layer per epoch —", { "font-size": 14.5, fill: C.sub });
    TX(left, 80, 396, "stop at a pre-determined layer.", { "font-size": 14.5, fill: C.sub });
    items.push(staged(left, 0.0, 0.3));

    var right = S("g", {}, g);
    TX(right, 480, 130, "Four strategies · test acc @ 10% data", { "font-size": 17, "font-weight": 800, fill: C.ink });
    var rows = [
      ["No pre-training", "88.9%", C.red],
      ["Pre-trained, frozen", "97.9%", C.teal],
      ["Unfreeze word layers", "97.9%", C.teal],
      ["Unfreeze all layers", "95.8%", C.orange]
    ];
    for (var i = 0; i < 4; i++) {
      var y = 178 + i * 52;
      var r = S("g", {}, right);
      S("rect", { x: 480, y: y - 26, width: 420, height: 42, rx: 9, fill: "none", stroke: C.line, "stroke-width": 1.2 }, r);
      TX(r, 498, y, rows[i][0], { "font-size": 15, fill: C.sub });
      TX(r, 882, y + 2, rows[i][1], { "text-anchor": "end", "font-size": 19, "font-weight": 800, fill: rows[i][2] });
      items.push(staged(r, 0.25 + 0.12 * i, 0.14));
    }
    var note = S("g", {}, right);
    TX(note, 480, 418, "Unfreezing everything costs 2.1 points at 10% data —", { "font-size": 14, fill: C.dim });
    TX(note, 480, 440, "the paper suggests the model forgets its acoustic pre-training.", { "font-size": 14, fill: C.dim });
    items.push(staged(note, 0.78, 0.16));
    return { g: g, api: { update: makeUpdater(items) }, caption: "Stage 2: gradually unfreezing beats unfreezing all at once (ULMFiT-style); unfreezing everything costs 1.5 points on full data (2.1 at 10%) — the paper suggests it forgets its pre-training.", footer: "Section 4.5 — unfreeze one layer per epoch, stop at a pre-determined layer" };
  }

  function stScene5(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    var head = S("g", {}, g);
    TX(head, 480, 122, "10% of the data: 97.9% vs 88.9% — pre-training buys +9.0 points", { "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: C.ink });
    S("rect", { x: 600, y: 142, width: 14, height: 14, rx: 3, fill: C.teal }, head);
    TX(head, 620, 154, "full data", { "font-size": 13, fill: C.sub });
    S("rect", { x: 720, y: 142, width: 14, height: 14, rx: 3, fill: C.orange }, head);
    TX(head, 740, 154, "10% data", { "font-size": 13, fill: C.sub });
    S("line", { x1: 80, y1: 430, x2: 900, y2: 430, stroke: C.line, "stroke-width": 1.4 }, head);
    items.push(staged(head, 0.0, 0.18));

    var data = [
      ["No pre-training", 96.6, 88.9],
      ["Pre-trained, frozen", 98.8, 97.9],
      ["Unfreeze word layers", 98.7, 97.9],
      ["Unfreeze all layers", 97.2, 95.8]
    ];
    for (var i = 0; i < 4; i++) {
      var cx = 185 + i * 205;
      var grp = S("g", {}, g);
      var vals = [data[i][1], data[i][2]], cols = [C.teal, C.orange];
      for (var j = 0; j < 2; j++) {
        var h = (vals[j] - 85) * 18;
        var bx = cx - 58 + j * 60;
        S("rect", { x: bx, y: 430 - h, width: 52, height: h, rx: 4, fill: cols[j], opacity: 0.9 }, grp);
        TX(grp, bx + 26, 430 - h - 7, vals[j].toFixed(1), { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: cols[j] });
      }
      TX(grp, cx, 456, data[i][0], { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      items.push(staged(grp, 0.15 + 0.14 * i, 0.14));
    }
    var note = TX(g, 480, 484, "Pre-training + word-layer unfreezing wins at every data size.", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
    items.push(staged(note, 0.78, 0.16));
    return { g: g, api: { update: makeUpdater(items) }, caption: "Headline: with 10% of the training data, ASR pre-training plus word-layer unfreezing reaches 97.9% — nine points above the 88.9% random-init baseline.", footer: "Table 2 — test accuracy on Fluent Speech Commands, full vs 10% training data" };
  }

  window.PaperAnim = { mount: mount };
})();