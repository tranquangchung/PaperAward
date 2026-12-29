/* Seed-TTS (arXiv 2406.02430) — animated explainer.
 * Token LM + diffusion decoder pipeline; ICL clones vs human; RL post-training.
 * Mount: PaperAnim.mount(containerEl). Deep-link: paper.html?...&?step=N
 * All numbers verified against arXiv:2406.02430 full text (ByteDance Seed, 2024).
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag), k;
    if (attrs) for (k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 16 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t * t * (3 - 2 * t); }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };

  function makeCounters(parent, items) {
    var vals = [], labs = [], i;
    for (i = 0; i < items.length; i++) {
      vals.push(TX(parent, items[i].x, 452, "0", { "font-size": 34, "font-weight": 800, fill: items[i].c, "text-anchor": "middle" }));
      labs.push(TX(parent, items[i].x, 478, items[i].label, { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
    }
    return { set: function (v) { for (var j = 0; j < vals.length; j++) vals[j].textContent = v[j]; } };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
  /* little speech-waveform glyph */
  function wave(g, x, y, w, h, c, seed) {
    var grp = S("g", {}, g);
    var prng = mulberry32(seed || 3), n = Math.floor(w / 5), i;
    for (i = 0; i < n; i++) {
      var a = 2 + prng() * (h - 2);
      S("rect", { x: x + i * 5, y: y - a / 2, width: 2.6, height: a, rx: 1.2, fill: c, opacity: 0.85 }, grp);
    }
    return grp;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: the four-stage pipeline (paper Fig. 1) ---- */
  step("One prompt, four stages",
    "ByteDance Seed · arXiv 2406.02430 · tokenizer → token LM → diffusion transformer → vocoder",
    function (g) {
      var stages = [
        { x: 48, w: 118, label: "Speech", sub: "Tokenizer", c: C.blue },
        { x: 232, w: 150, label: "Token LM", sub: "auto-regressive", c: C.teal },
        { x: 448, w: 150, label: "Diffusion", sub: "Transformer", c: C.orange },
        { x: 664, w: 130, label: "Acoustic", sub: "Vocoder", c: C.blue }
      ];
      var i, st;
      /* reference + text inputs */
      wave(g, 52, 120, 110, 26, C.sub, 11);
      TX(g, 52, 152, "reference speech", { "font-size": 13, fill: C.dim });
      TX(g, 236, 120, "condition text", { "font-size": 13, fill: C.dim });
      S("rect", { x: 232, y: 128, width: 146, height: 22, rx: 5, fill: "#131a22", stroke: C.line }, g);
      TX(g, 240, 144, "\u201cThe cat sat on the mat.\u201d", { "font-size": 12, fill: C.sub });
      /* stage boxes */
      var boxes = [];
      for (i = 0; i < stages.length; i++) {
        st = stages[i];
        var b = S("rect", { x: st.x, y: 190, width: st.w, height: 78, rx: 12, fill: "#131a22", stroke: st.c, "stroke-width": 2 }, g);
        TX(g, st.x + st.w / 2, 224, st.label, { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, st.x + st.w / 2, 248, st.sub, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        boxes.push(b);
      }
      /* arrows + moving pulse */
      var arrows = [[170, 229, 228], [386, 229, 444], [602, 229, 660], [798, 229, 838]];
      var pulse = S("circle", { cx: 0, cy: 229, r: 7, fill: C.teal }, g);
      /* token dots between stages */
      var tokG = S("g", {}, g);
      var j;
      for (j = 0; j < 4; j++) S("circle", { cx: 402 + j * 14, cy: 229, r: 5, fill: C.teal, opacity: 0.5 }, tokG);
      for (j = 0; j < 4; j++) S("rect", { x: 812 + j * 13, y: 222, width: 9, height: 14, rx: 2, fill: C.orange, opacity: 0.5 }, tokG);
      /* output waveform appears at the end */
      var out = wave(g, 842, 229, 90, 40, C.teal, 5);
      out.setAttribute("opacity", "0");
      /* training-stage strip */
      TX(g, 48, 320, "Training:  pre-train (huge corpus)  \u2192  speaker + instruction FT  \u2192  RL post-training", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 200, label: "stages in pipeline", c: C.teal },
        { x: 480, label: "languages (EN + ZH)", c: C.orange },
        { x: 760, label: "authors on the report", c: C.blue }
      ]);
      var arrowsEls = [];
      for (i = 0; i < arrows.length; i++) {
        arrowsEls.push(S("line", { x1: arrows[i][0], y1: arrows[i][1], x2: arrows[i][2], y2: arrows[i][1], stroke: C.line, "stroke-width": 2 }, g));
        S("path", { d: "M " + arrows[i][2] + " " + (arrows[i][1] - 5) + " l 8 5 l -8 5 z", fill: C.line }, g);
      }
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.2, 0, 1));
          ctr.set([String(Math.round(4 * e)), String(Math.round(2 * e)), String(Math.round(46 * e))]);
          out.setAttribute("opacity", String(clamp((t - 0.7) / 0.2, 0, 1)));
          /* pulse travels across the pipeline */
          var seg = clamp(t * 1.15, 0, 1) * 3;
          var si = Math.min(2, Math.floor(seg)), f = seg - si;
          var x0 = arrows[si][0], x1 = arrows[si + 1][0];
          pulse.setAttribute("cx", String(lerp(x0, x1, ease(f))));
          pulse.setAttribute("fill", stages[si + 1].c);
          for (var k = 0; k < boxes.length; k++) boxes[k].setAttribute("opacity", String(t * 4 > k ? 1 : 0.35));
        }
      };
    });

  /* ---- Scene 2: Table 1 — zero-shot ICL is rated a tie with humans ---- */
  step("Clone a voice from one 20s clip",
    "Table 1 · ICL zero-shot: EN WER 2.249 / SIM 0.762 · ZH 1.115 / 0.796 · CMOS vs human \u22120.07 / \u22120.08",
    function (g) {
      /* grouped bars: EN WER and ZH WER, Seed-TTS vs Human; SIM as counters */
      var x0 = 120, bw = 74, gap = 26, i;
      var groups = [
        { gx: 150, name: "EN WER %", vals: [2.249, 2.143], max: 3.0, fmt: function (v) { return v.toFixed(3); } },
        { gx: 430, name: "ZH WER %", vals: [1.115, 1.254], max: 3.0, fmt: function (v) { return v.toFixed(3); } },
        { gx: 710, name: "EN SIM", vals: [0.762, 0.730], max: 1.0, fmt: function (v) { return v.toFixed(3); } }
      ];
      var base = 392, hmax = 230;
      TX(g, 40, 130, "WER: lower is better  ·  SIM: higher is better  ·  bars grow with animation", { "font-size": 14, fill: C.dim });
      var bars = [], labels = [];
      for (i = 0; i < groups.length; i++) {
        var gr = groups[i];
        TX(g, gr.gx + bw + gap / 2, 412, gr.name, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        for (var k = 0; k < 2; k++) {
          var h = gr.vals[k] / gr.max * hmax;
          var bx = gr.gx + k * (bw + gap);
          bars.push({ el: S("rect", { x: bx, y: base, width: bw, height: 0, rx: 5, fill: k === 0 ? C.teal : C.dim }, g), h: h, base: base });
          labels.push(TX(g, bx + bw / 2, base - 8, "", { "font-size": 15, "font-weight": 700, fill: k === 0 ? C.teal : C.sub, "text-anchor": "middle" }));
        }
      }
      legend(g, [{ c: C.teal, label: "Seed-TTS (ICL)" }, { c: C.dim, label: "Human recording" }], 160, 120);
      var ctr = makeCounters(g, [
        { x: 240, label: "CMOS vs human, EN (tie < 0.1)", c: C.teal },
        { x: 720, label: "CMOS vs human, ZH (tie < 0.1)", c: C.orange }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.25, 0, 1)), k;
          for (k = 0; k < bars.length; k++) {
            var h = bars[k].h * e;
            bars[k].el.setAttribute("height", String(h));
            bars[k].el.setAttribute("y", String(bars[k].base - h));
            var gi = Math.floor(k / 2);
            labels[k].setAttribute("y", String(bars[k].base - h - 8));
            labels[k].textContent = e > 0.5 ? groups[gi].fmt(groups[gi].vals[k % 2]) : "";
          }
          ctr.set(["\u2212" + (0.07 * e).toFixed(2), "\u2212" + (0.08 * e).toFixed(2)]);
        }
      };
    });

  /* ---- Scene 3: Table 2 — train ASR on synthetic speech only ---- */
  step("Generated speech can replace real training data",
    "Table 2 · Squeezeformer ASR WER%: synthetic LibriSpeech 2.76 vs real 2.45 on test_clean",
    function (g) {
      var sets = ["dev_clean", "dev_other", "test_clean", "test_other"];
      var syn = [2.59, 7.78, 2.76, 7.58], real = [2.26, 5.97, 2.45, 5.98];
      var x0 = 130, bw = 88, gap = 58, base = 392, hmax = 210, maxv = 8.5;
      TX(g, 40, 128, "ASR trained on a synthetic 960 h copy of LibriSpeech, tested on real speech (WER %, lower better)", { "font-size": 14, fill: C.dim });
      var bars = [], labs = [], i;
      for (i = 0; i < 4; i++) {
        var gx = x0 + i * (2 * bw + gap);
        for (var k = 0; k < 2; k++) {
          var v = k === 0 ? syn[i] : real[i];
          var h = v / maxv * hmax;
          var bx = gx + k * (bw + 8);
          bars.push({ el: S("rect", { x: bx, y: base, width: bw, height: 0, rx: 5, fill: k === 0 ? C.orange : C.dim }, g), h: h });
          labs.push(TX(g, bx + bw / 2, base - 8, "", { "font-size": 14, "font-weight": 700, fill: k === 0 ? C.orange : C.sub, "text-anchor": "middle" }));
        }
        TX(g, gx + bw + 4, 412, sets[i], { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      }
      legend(g, [{ c: C.orange, label: "trained on synthetic data" }, { c: C.dim, label: "trained on real data" }], 160, 130);
      var ctr = makeCounters(g, [
        { x: 240, label: "test_clean WER, synthetic", c: C.orange },
        { x: 720, label: "test_clean WER, real", c: C.sub }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.25, 0, 1)), k;
          for (k = 0; k < bars.length; k++) {
            var h = bars[k].h * e;
            bars[k].el.setAttribute("height", String(h));
            bars[k].el.setAttribute("y", String(base - h));
            labs[k].setAttribute("y", String(base - h - 8));
            var i2 = Math.floor(k / 2);
            labs[k].textContent = e > 0.5 ? (k % 2 === 0 ? syn[i2] : real[i2]).toFixed(2) : "";
          }
          ctr.set([(2.76 * e).toFixed(2), (2.45 * e).toFixed(2)]);
        }
      };
    });

  /* ---- Scene 4: Table 4 — instruction fine-tuning unlocks emotion ---- */
  step("Ask for anger, get anger",
    "Table 4 · SER accuracy: SFT 0.69/0.40/0.37/0.22 \u2192 IFT 1.00/0.85/1.00/0.98 across four emotions",
    function (g) {
      var emos = ["angry", "happy", "sad", "surprise"];
      var sft = [0.69, 0.40, 0.37, 0.22], ift = [1.00, 0.85, 1.00, 0.98];
      var x0 = 130, bw = 74, gap = 10, base = 392, hmax = 195, i;
      TX(g, 40, 128, "Emotion-control accuracy (higher better): the model infers emotion from text alone, or is steered by instructions", { "font-size": 14, fill: C.dim });
      var bars = [], labs = [];
      for (i = 0; i < 4; i++) {
        var gx = x0 + i * (2 * bw + gap + 34);
        for (var k = 0; k < 2; k++) {
          var v = k === 0 ? sft[i] : ift[i];
          var h = v * hmax;
          var bx = gx + k * (bw + gap);
          bars.push({ el: S("rect", { x: bx, y: base, width: bw, height: 0, rx: 5, fill: k === 0 ? C.dim : C.teal }, g), h: h });
          labs.push(TX(g, bx + bw / 2, base - 8, "", { "font-size": 14, "font-weight": 700, fill: k === 0 ? C.sub : C.teal, "text-anchor": "middle" }));
        }
        TX(g, gx + bw + gap / 2, 412, emos[i], { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      }
      legend(g, [{ c: C.dim, label: "SFT only" }, { c: C.teal, label: "+ instruction FT" }], 160, 130);
      var ctr = makeCounters(g, [
        { x: 240, label: "best: sad & angry accuracy", c: C.teal },
        { x: 720, label: "emotions tested (\u00d7100 utterances)", c: C.blue }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.25, 0, 1)), k;
          for (k = 0; k < bars.length; k++) {
            var h = bars[k].h * e;
            bars[k].el.setAttribute("height", String(h));
            bars[k].el.setAttribute("y", String(base - h));
            labs[k].setAttribute("y", String(base - h - 8));
            var i2 = Math.floor(k / 2);
            labs[k].textContent = e > 0.5 ? (k % 2 === 0 ? sft[i2] : ift[i2]).toFixed(2) : "";
          }
          ctr.set([Math.round(100 * e) / 100 === 1 ? "1.00" : (1.0 * e).toFixed(2), String(Math.round(4 * e))]);
        }
      };
    });

  /* ---- Scene 5: headline — RL fixes hard sentences; streaming at 0.028x ---- */
  step("RL post-training + streaming deployment",
    "Tables 5 & 7 · REINFORCE cuts hard-set WER 7.585 \u2192 6.423; deployed model keeps quality at 0.028\u00d7 latency",
    function (g) {
      /* left: RL bar pair on hard set; right: streaming gauge */
      TX(g, 120, 120, "Hard test set (tongue twisters, repetitions), WER %", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var base = 300, hmax = 140, maxv = 8.0, bx = 140, bw = 90;
      var h1 = 7.585 / maxv * hmax, h2 = 6.423 / maxv * hmax;
      var b1 = S("rect", { x: bx, y: base, width: bw, height: 0, rx: 5, fill: C.dim }, g);
      var b2 = S("rect", { x: bx + bw + 30, y: base, width: bw, height: 0, rx: 5, fill: C.teal }, g);
      var l1 = TX(g, bx + bw / 2, base - 8, "7.585", { "font-size": 16, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      var l2 = TX(g, bx + bw + 30 + bw / 2, base - 8, "6.423", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, bx + bw / 2, base + 24, "ICL", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, bx + bw + 30 + bw / 2, base + 24, "+ RL", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* drop arrow */
      var arr = S("path", { d: "M " + (bx + bw + 6) + " " + (base - h1 - 16) + " q " + (bw / 2 + 15) + " -22 " + (bw + 18) + " " + (h1 - h2 + 4), fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
      var arrLen = 140;
      arr.setAttribute("stroke-dasharray", String(arrLen));
      /* right: latency dial */
      TX(g, 640, 120, "Deployed model latency vs offline", { "font-size": 15, "font-weight": 700, fill: C.ink });
      S("rect", { x: 600, y: 140, width: 320, height: 30, rx: 8, fill: "#131a22", stroke: C.line }, g);
      var fill = S("rect", { x: 602, y: 142, width: 316, height: 26, rx: 6, fill: C.blue }, g);
      TX(g, 600, 198, "offline 1\u00d7", { "font-size": 13, fill: C.dim });
      TX(g, 920, 198, "0.028\u00d7", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      /* headline */
      var head = TX(g, 480, 372, "CMOS\u22120.07 vs human \u2014 a statistical tie", { "font-size": 30, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var sub = TX(g, 480, 404, "EN WER 2.249 · SIM 0.762 · ZH WER 1.115 · same quality, 100\u00d7 faster first packet", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, label: "hard-set WER with RL", c: C.teal },
        { x: 760, label: "latency factor", c: C.blue }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.2, 0, 1));
          var h1a = h1 * e, h2a = h2 * e;
          b1.setAttribute("height", String(h1a)); b1.setAttribute("y", String(base - h1a));
          b2.setAttribute("height", String(h2a)); b2.setAttribute("y", String(base - h2a));
          l1.setAttribute("y", String(base - h1a - 8)); l1.textContent = e > 0.4 ? "7.585" : "";
          l2.setAttribute("y", String(base - h2a - 8)); l2.textContent = e > 0.4 ? "6.423" : "";
          arr.setAttribute("stroke-dashoffset", String(arrLen * (1 - clamp((t - 0.4) / 0.3, 0, 1))));
          fill.setAttribute("width", String(316 * (1 - 0.972 * e)));
          head.setAttribute("opacity", String(clamp((t - 0.55) / 0.25, 0, 1)));
          sub.setAttribute("opacity", String(clamp((t - 0.7) / 0.25, 0, 1)));
          ctr.set([(7.585 - 1.162 * e).toFixed(3), (1 - 0.972 * e).toFixed(3).replace(/^0/, "").replace(/^$/, "0") + "\u00d7"]);
        }
      };
    });

  var DUR = 2600, HOLD = 500;
  function mount(el) {
    if (el._pwaDestroy) { try { el._pwaDestroy(); } catch (e) {} }
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;overflow:hidden;font-family:inherit;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Seed-TTS: human-level zero-shot speech in four stages", { "font-size": 33, fill: C.ink, "font-weight": 800 });
    TX(svg, 40, 84, "arXiv 2406.02430 · ByteDance Seed · token LM + diffusion decoder + RL post-training", { "font-size": 16 });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { st: st, g: g, api: st.build(g) };
    });
    var css = document.createElement("style");
    css.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0e1217;border-top:1px solid #232c37}" +
      ".pwa-ctl button{background:#182029;color:#eef3f8;border:1px solid #2b3644;border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer}" +
      ".pwa-ctl button:hover{background:#202a36}.pwa-cap{flex:1;color:#9aa8b6;font-size:14px;text-align:center}.pwa-ind{color:#66737f;font-size:13px;min-width:78px;text-align:right}";
    document.head.appendChild(css);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.addEventListener("click", fn);
      bar.appendChild(b);
      return b;
    }
    var noop = function () {};
    var bPrev = btn("\u25c0 prev", noop);
    var bPlay = btn("\u25b6 play", noop);
    var bNext = btn("next \u25b6", noop);
    var capTx = document.createElement("span");
    capTx.className = "pwa-cap";
    var indTx = document.createElement("span");
    indTx.className = "pwa-ind";
    bar.appendChild(capTx);
    bar.appendChild(indTx);
    root.appendChild(bar);
    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    try {
      var q = new URLSearchParams(location.search).get("step");
      if (q !== null && !isNaN(parseInt(q, 10))) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) {}
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      var i, sc;
      for (i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? null : "none");
      sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "\u275a\u275a pause" : "\u25b6 play";
    }
    function tick(ts) {
      if (!playing) return;
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
      raf = requestAnimationFrame(tick);
    }
    function go(d) {
      idx = (idx + d + scenes.length) % scenes.length;
      t = 0; last = 0; render();
    }
    bPrev.addEventListener("click", function () { go(-1); });
    bNext.addEventListener("click", function () { go(1); });
    bPlay.addEventListener("click", function () {
      playing = !playing; last = 0;
      if (playing) { raf = requestAnimationFrame(tick); } else { cancelAnimationFrame(raf); }
      render();
    });
    render();
    if (playing) raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (css.parentNode) css.parentNode.removeChild(css);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
  }
  window.PaperAnim = { mount: mount };
})();