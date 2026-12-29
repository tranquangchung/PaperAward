/* PaperAward animation — Prompting Large Language Models with Speech Recognition Abilities (ICASSP 2024), id: llm-asr-prompting-icassp2024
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

  function STEPS() { return []; }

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

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.setAttribute("style", "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;");
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    root.appendChild(svg);
    el.appendChild(root); /* attach BEFORE building scenes: getTotalLength needs a rendered element */

    TX(svg, 40, 54, "Prompting an LLM with Speech", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Fathullah et al., ICASSP 2024 — audial prompting of LLaMA for ASR", { "font-size": 17, fill: C.sub });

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
    var wf = S("g", {}, g);
    S("rect", { x: 40, y: 175, width: 170, height: 120, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, wf);
    var d = "M52 235";
    for (var i = 0; i <= 146; i += 4) d += " L" + (52 + i) + " " + (235 + 26 * Math.sin(i / 8.5));
    var wave = S("path", { d: d, stroke: C.blue, fill: "none", "stroke-width": 2 }, wf);
    TX(wf, 125, 318, "raw waveform (16 kHz)", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    items.push(staged(wf, 0.0, 0.15));

    var sp = S("g", {}, g);
    S("rect", { x: 262, y: 165, width: 200, height: 140, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, sp);
    for (var r = 0; r < 7; r++) for (var c2 = 0; c2 < 10; c2++) {
      var v = 0.25 + 0.7 * Math.abs(Math.sin(r * 2.3 + c2 * 1.7));
      S("rect", { x: 276 + c2 * 17, y: 178 + r * 16, width: 13, height: 12, fill: C.teal, opacity: v * 0.85 }, sp);
    }
    TX(sp, 362, 330, "80-d filterbank · 10 ms frames", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
    items.push(staged(sp, 0.14, 0.16));

    var cv = S("g", {}, g);
    box(cv, 512, 190, 150, 90, "conv subsample ÷8", C.orange, 12);
    TX(cv, 587, 302, "1 frame per 80 ms", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    items.push(staged(cv, 0.28, 0.16));

    var en = S("g", {}, g);
    S("rect", { x: 706, y: 155, width: 214, height: 160, rx: 12, fill: "none", stroke: C.purple, "stroke-width": 1.8 }, en);
    TX(en, 813, 196, "Conformer encoder", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.purple });
    TX(en, 813, 226, "18 layers · 8 heads", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
    TX(en, 813, 250, "CTC-pretrained (1547 units)", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
    TX(en, 813, 286, "→ 512-d frames", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.teal });
    items.push(staged(en, 0.42, 0.16));

    var a1 = S("line", { x1: 214, y1: 235, x2: 256, y2: 235, stroke: C.sub, "stroke-width": 2 }, g);
    var a2 = S("line", { x1: 468, y1: 235, x2: 506, y2: 235, stroke: C.sub, "stroke-width": 2 }, g);
    var a3 = S("line", { x1: 668, y1: 235, x2: 700, y2: 235, stroke: C.sub, "stroke-width": 2 }, g);
    items.push(drawLine(a1, 0.12, 0.12), drawLine(a2, 0.26, 0.12), drawLine(a3, 0.40, 0.12));
    TX(g, 40, 400, "10 s of speech → 1000 filterbank frames → 125 Conformer frames (80 ms apart)", { "font-size": 15, fill: C.ink });
    return { g: g, api: { update: makeUpdater(items) }, caption: "Audio becomes “audial embeddings”: filterbank frames are subsampled by 8 and encoded by a CTC-pretrained Conformer.", footer: "Sec. 2 — audio encoder: 80-d filterbank → ÷8 conv → 18-layer Conformer (72M params)" };
  }

  function stScene2(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    var stk = S("g", {}, g);
    for (var i = 0; i < 12; i++) S("rect", { x: 60, y: 150 + i * 6, width: 46, height: 5, fill: C.teal, opacity: 0.75 }, stk);
    arrow(stk, 118, 186, 158, 186, C.sub);
    S("rect", { x: 162, y: 168, width: 52, height: 36, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 1.8 }, stk);
    TX(stk, 60, 260, "stack n = 12 frames", { "font-size": 13, fill: C.dim });
    TX(stk, 60, 280, "= 1 LLM step (960 ms)", { "font-size": 13, fill: C.dim });
    items.push(staged(stk, 0.0, 0.2));

    var row = S("g", {}, g);
    var toks = [];
    for (var j = 0; j < 6; j++) {
      toks.push(S("rect", { x: 250 + j * 40, y: 168, width: 32, height: 36, rx: 6, fill: C.teal, opacity: 0.9 }, row));
    }
    TX(row, 250, 240, "audial embeddings → projected to 4096-d", { "font-size": 14, fill: C.teal });
    items.push(staged(row, 0.16, 0.16));

    var llm = S("g", {}, g);
    S("rect", { x: 560, y: 130, width: 220, height: 190, rx: 14, fill: "none", stroke: C.orange, "stroke-width": 2 }, llm);
    TX(llm, 670, 172, "LLaMA-7B", { "text-anchor": "middle", "font-size": 19, "font-weight": 800, fill: C.orange });
    TX(llm, 670, 202, "❄ frozen weights", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
    TX(llm, 670, 226, "LoRA adapts K/Q/V/O only", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    TX(llm, 670, 262, "next-token decoder", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
    items.push(staged(llm, 0.3, 0.18));

    var out = S("g", {}, g);
    var lines = ["“ the quick brown fox ”", "“ …transcribe, token by token… ”", "“ greedy decode, ≤ 200 tokens ”"];
    for (var k = 0; k < lines.length; k++) TX(out, 600, 366 + k * 30, lines[k], { "font-size": 15, fill: C.ink });
    TX(out, 600, 352, "output:", { "font-size": 13, fill: C.dim });
    items.push(staged(out, 0.55, 0.2));

    arrow(g, 492, 186, 548, 186, C.sub);
    arrow(g, 788, 225, 850, 300, C.sub);
    var note = TX(g, 60, 440, "Audio tokens are prepended directly — no ASR-specific head; the LLM keeps its own vocabulary.", { "font-size": 15, fill: C.ink });
    items.push(staged(note, 0.72, 0.2));
    return { g: g, api: { update: makeUpdater(items) }, caption: "Stacked encoder frames are projected to 4096-d and prepended to the text embeddings; LLaMA continues the sequence into a transcript.", footer: "Sec. 2 — prompting the LLM: audio tokens + text tokens → LLaMA-7B (LoRA on attention)" };
  }

  function stScene3(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    var axes = S("g", {}, g);
    S("line", { x1: 120, y1: 400, x2: 560, y2: 400, stroke: C.line, "stroke-width": 1.4 }, axes);
    S("line", { x1: 120, y1: 400, x2: 120, y2: 150, stroke: C.line, "stroke-width": 1.4 }, axes);
    TX(axes, 340, 436, "striding (log2 scale)  80 → 960 ms", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
    TX(axes, 96, 160, "WER", { "text-anchor": "end", "font-size": 13, fill: C.dim });
    var strides = [80, 160, 240, 480, 960];
    var wers = [9.7, 10.1, 10.5, 10.8, 11.1];
    var pts = [];
    for (var i = 0; i < 5; i++) {
      var x = 140 + 100 * Math.log(strides[i] / 80) / Math.LN2;
      var y = 400 - (wers[i] - 9.4) / 2.0 * 230;
      pts.push([x, y]);
      var dot = S("circle", { cx: x, cy: y, r: 6, fill: C.teal }, g);
      TX(g, x, y - 14, wers[i].toFixed(1), { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, x, 420, strides[i], { "text-anchor": "middle", "font-size": 12, fill: C.dim });
      items.push(staged(dot, 0.1 + 0.12 * i, 0.1));
    }
    var pd = "M" + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L");
    var pl = S("path", { d: pd, stroke: C.teal, fill: "none", "stroke-width": 2.2 }, g);
    items.push(drawLine(pl, 0.2, 0.45));
    items.push(staged(axes, 0.0, 0.15));

    var bar = S("g", {}, g);
    TX(bar, 640, 176, "LLM sequence length", { "font-size": 15, "font-weight": 700, fill: C.ink });
    S("rect", { x: 640, y: 196, width: 250, height: 30, rx: 6, fill: C.blue, opacity: 0.85 }, bar);
    TX(bar, 898, 217, "80 ms", { "font-size": 13, fill: C.sub });
    S("rect", { x: 640, y: 246, width: 21, height: 30, rx: 4, fill: C.teal }, bar);
    TX(bar, 672, 267, "960 ms — 12× fewer steps", { "font-size": 13, fill: C.sub });
    TX(bar, 640, 320, "vs 10 ms raw frames: up to 96× shorter", { "font-size": 13, fill: C.dim });
    items.push(staged(bar, 0.55, 0.25));
    var note = TX(g, 120, 470, "Cheaper LLM passes, mildly worse accuracy: 9.7 → 11.1 average WER across 8 languages.", { "font-size": 15, fill: C.ink });
    items.push(staged(note, 0.75, 0.2));
    return { g: g, api: { update: makeUpdater(items) }, caption: "Striding trades accuracy for length: going 80 ms → 960 ms makes LLM sequences 12× shorter for +1.4 average WER.", footer: "Table 1 — striding sweep, LLaMA-7B, average WER over 8 languages" };
  }

  function stScene4(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    var ranks = ["R = 0", "R = 8", "R = 16", "R = 32"];
    var wers = [10.9, 10.5, 9.7, 9.5];
    var cols = [C.dim, C.blue, C.blue, C.teal];
    S("line", { x1: 110, y1: 420, x2: 620, y2: 420, stroke: C.line, "stroke-width": 1.4 }, g);
    for (var i = 0; i < 4; i++) {
      var x = 150 + i * 120, h = (wers[i] - 9.2) / 2.0 * 250;
      var r = S("rect", { x: x, y: 420 - h, width: 76, height: h, rx: 6, fill: cols[i] }, g);
      var lab = TX(g, x + 38, 420 - h - 12, wers[i].toFixed(1), { "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: i === 3 ? C.teal : C.ink });
      TX(g, x + 38, 444, ranks[i], { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      items.push(staged(r, 0.05 + 0.1 * i, 0.15), staged(lab, 0.15 + 0.1 * i, 0.12));
    }
    TX(g, 110, 140, "LoRA on attention K/Q/V/O:  W′ = W + (α/R)·B·A", { "font-size": 16, "font-weight": 700, fill: C.orange });
    TX(g, 110, 168, "≈ 1M extra params per rank (α = 16)", { "font-size": 13, fill: C.dim });
    var side = S("g", {}, g);
    S("rect", { x: 660, y: 180, width: 260, height: 150, rx: 12, fill: "none", stroke: C.purple, "stroke-width": 1.6 }, side);
    TX(side, 790, 216, "frame masking", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.purple });
    TX(side, 790, 246, "drop 25% of audio frames", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
    TX(side, 790, 272, "during joint training", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
    TX(side, 790, 306, "F = 0.25 → 9.9 WER", { "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: C.teal });
    items.push(staged(side, 0.55, 0.25));
    var note = TX(g, 110, 480, "R = 32 reaches 9.5 — better than every Table 1 row — with only 0.11B trainable parameters.", { "font-size": 15, fill: C.ink });
    items.push(staged(note, 0.78, 0.18));
    return { g: g, api: { update: makeUpdater(items) }, caption: "LoRA rank pays: R = 32 reaches 9.5 WER; masking 25% of text tokens brings the R = 8 model from 10.5 to 9.9.", footer: "Tables 3–4 — LoRA rank and frame masking (LLaMA-7B, 240 ms striding)" };
  }

  function stScene5(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    var base = 440, scale = 260 / 12.5;
    S("line", { x1: 120, y1: base, x2: 840, y2: base, stroke: C.line, "stroke-width": 1.4 }, g);
    var bars = [
      { x: 240, v: 11.8, col: C.red, lab: "CTC baseline", sub: "36-layer Conformer + LM" },
      { x: 560, v: 9.7, col: C.teal, lab: "audial prompting", sub: "LLaMA-7B, 80 ms striding" }
    ];
    for (var i = 0; i < 2; i++) {
      var b = bars[i], h = b.v * scale;
      var r = S("rect", { x: b.x, y: base - h, width: 160, height: h, rx: 8, fill: b.col }, g);
      var v = TX(g, b.x + 80, base - h + 32, b.v.toFixed(1) + " avg WER", { "text-anchor": "middle", "font-size": 19, "font-weight": 800, fill: "#0e1217" });
      var l1 = TX(g, b.x + 80, base + 28, b.lab, { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.ink });
      var l2 = TX(g, b.x + 80, base + 50, b.sub, { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      items.push(staged(r, 0.05 + 0.2 * i, 0.25), staged(v, 0.25 + 0.2 * i, 0.15), staged(l1, 0.3 + 0.2 * i, 0.12), staged(l2, 0.32 + 0.2 * i, 0.12));
    }
    var gain = S("g", {}, g);
    S("rect", { x: 262, y: 130, width: 436, height: 56, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 1.8 }, gain);
    TX(gain, 480, 166, "−18% relative WER vs monolingual baselines", { "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: C.teal });
    items.push(staged(gain, 0.6, 0.2));
    var note = TX(g, 480, 118, "8 languages, only 0.08B trainable parameters — the LLM does the recognizing.", { "text-anchor": "middle", "font-size": 15, fill: C.ink });
    items.push(staged(note, 0.72, 0.2));
    return { g: g, api: { update: makeUpdater(items) }, caption: "Audial prompting beats the CTC baseline: 9.7 vs 11.8 average multilingual WER with 0.08B trainable parameters.", footer: "Table 1 — headline result: averaged over en, de, nl, fr, es, it, pt, pl" };
  }

  window.PaperAnim = { mount: mount };
})();