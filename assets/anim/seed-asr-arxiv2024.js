(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    a.fill = (attrs && attrs.fill) || "#eef3f8";
    var el = S("text", a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  var DUR = 2600, HOLD = 500;

  function makeCounters(parent, items) {
    var g = S("g", {}, parent);
    var vals = [], labs = [];
    items.forEach(function (it, i) {
      var cx = it.x;
      TX(g, cx, 452, it.final, { "text-anchor": "middle", "font-size": 34, "font-weight": 800, fill: it.color || C.teal });
      TX(g, cx, 478, it.label, { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      vals.push(g.childNodes[g.childNodes.length - 2]);
      labs.push(g.childNodes[g.childNodes.length - 1]);
    });
    return { g: g, vals: vals };
  }

  // ---- Scene 1: AcLLM pipeline ----
  step(
    "Seed-ASR is an AcLLM: audio encoder, converter, then a text LLM - no CTC head, no transducer.",
    "AcLLM = Audio + LLM",
    function (g) {
      var waveG = S("g", {}, g);
      var i, n = 60;
      for (i = 0; i < n; i++) {
        S("rect", { x: 60 + i * 7, y: 150, width: 4, height: 6, fill: C.blue, rx: 1 }, waveG);
      }
      var wLabel = TX(g, 60, 130, "speech waveform  (~40 ms per frame)", { "font-size": 13, fill: C.sub });

      var boxes = [];
      function box(x, w, label, sub, color) {
        var bg = S("g", {}, g);
        S("rect", { x: x, y: 190, width: w, height: 84, rx: 10, fill: "#151c25", stroke: color, "stroke-width": 1.5 }, bg);
        TX(bg, x + w / 2, 224, label, { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: color });
        TX(bg, x + w / 2, 250, sub, { "text-anchor": "middle", "font-size": 12, fill: C.sub });
        boxes.push(bg);
        return bg;
      }
      box(60, 200, "LUISE encoder", "2B params, SSL, 20M h audio", C.blue);
      box(320, 200, "Converter", "splice 4 frames -> 160 ms tokens", C.teal);
      box(580, 300, "MoE text LLM", "tens of B params, decoder-only", C.orange);

      var arrow1 = TX(g, 290, 240, "\u2192", { "font-size": 26, fill: C.dim });
      var arrow2 = TX(g, 545, 240, "\u2192", { "font-size": 26, fill: C.dim });

      var frameInfo = TX(g, 60, 320, "7,500 frames in  \u2192  ~1,900 LLM tokens for a 5-min utterance", { "font-size": 15, fill: C.ink });
      var outG = S("g", {}, g);
      TX(outG, 580, 320, "output:", { "font-size": 14, fill: C.sub });
      var outTx = TX(outG, 640, 320, "", { "font-size": 15, "font-weight": 600, fill: C.teal });
      var fullText = "Transcribe the speech into text:";
      var shown = 0;

      var instrG = S("g", {}, g);
      S("rect", { x: 320, y: 350, width: 560, height: 40, rx: 8, fill: "#12181f", stroke: C.line }, instrG);
      TX(instrG, 340, 375, "prompt:  audio tokens + instruction \u2192 transcript", { "font-size": 14, fill: C.sub });

      return {
        update: function (t) {
          var p = ease(clamp(t * 3, 0, 1));
          boxes.forEach(function (b, j) {
            var bp = clamp(t * 3 - j * 0.6, 0, 1);
            b.setAttribute("opacity", bp);
          });
          arrow1.setAttribute("opacity", clamp(t * 3 - 0.5, 0, 1));
          arrow2.setAttribute("opacity", clamp(t * 3 - 1.1, 0, 1));
          frameInfo.setAttribute("opacity", clamp(t * 2 - 0.8, 0, 1));
          var tp = clamp((t - 0.5) * 2.2, 0, 1);
          var k = Math.floor(tp * fullText.length);
          if (k !== shown) { shown = k; outTx.textContent = fullText.slice(0, shown); }
          instrG.setAttribute("opacity", clamp(t * 2 - 1.4, 0, 1));
        }
      };
    }
  );

  // ---- Scene 2: four-stage recipe + ablation ----
  step(
    "Four training stages: SSL pretraining, SFT, context SFT, then MWER reinforcement learning.",
    "Ablation: dropping stages costs points",
    function (g) {
      var stages = [
        ["1. SSL", "LUISE, 20M h unlabeled", C.blue],
        ["2. SFT", "~900k h paired", C.teal],
        ["3. Ctx-SFT", "keywords in prompt", C.orange],
        ["4. RL", "MWER + CE anchor", C.red]
      ];
      var sg = [];
      stages.forEach(function (st, i) {
        var x = 60 + i * 225;
        var bg = S("g", {}, g);
        S("rect", { x: x, y: 120, width: 200, height: 76, rx: 10, fill: "#151c25", stroke: st[2], "stroke-width": 1.5 }, bg);
        TX(bg, x + 100, 150, st[0], { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: st[2] });
        TX(bg, x + 100, 176, st[1], { "text-anchor": "middle", "font-size": 12, fill: C.sub });
        sg.push(bg);
        if (i < 3) TX(g, x + 210, 165, "\u2192", { "font-size": 22, fill: C.dim });
      });

      // Ablation bars: context-strict recall 80.63 vs 61.26 (w/o ctx SFT)
      var lbl = TX(g, 60, 250, "Ablation (Table 9) - context-strict recall:", { "font-size": 15, fill: C.ink });
      var base = 400, hmax = 120;
      var bars = [
        ["Full Seed-ASR", 80.63, C.teal],
        ["w/o context SFT", 61.26, C.red],
        ["w/o RL", 80.63, C.blue]
      ];
      var barEls = [];
      bars.forEach(function (b, i) {
        var x = 130 + i * 260;
        var r = S("rect", { x: x, y: base, width: 90, height: 0, fill: b[2], rx: 4 }, g);
        var vt = TX(g, x + 45, base - 10, b[1] + "%", { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: b[2] });
        TX(g, x + 45, 424, b[0], { "text-anchor": "middle", "font-size": 12, fill: C.sub });
        barEls.push({ r: r, vt: vt, v: b[1] });
      });
      var note = TX(g, 60, 460, "Context SFT is what installs glossary biasing: recall falls 80.63% \u2192 61.26% without it.", { "font-size": 13, fill: C.sub });

      return {
        update: function (t) {
          sg.forEach(function (bg, j) { bg.setAttribute("opacity", clamp(t * 4 - j * 0.5, 0, 1)); });
          lbl.setAttribute("opacity", clamp(t * 3 - 1.2, 0, 1));
          barEls.forEach(function (b, j) {
            var bp = clamp(t * 2.5 - 1.4 - j * 0.3, 0, 1);
            var h = ease(bp) * hmax * (b.v / 100);
            b.r.setAttribute("height", h);
            b.r.setAttribute("y", base - h);
            b.vt.setAttribute("y", base - h - 10);
            b.vt.setAttribute("opacity", bp);
          });
          note.setAttribute("opacity", clamp(t * 2 - 2.2, 0, 1));
        }
      };
    }
  );

  // ---- Scene 3: Mandarin results ----
  step(
    "On six public Mandarin sets (Table 3), Seed-ASR cuts average CER from 4.07% to 2.98% - a >24% relative reduction.",
    "WER/CER %, lower is better",
    function (g) {
      var title = TX(g, 60, 110, "Average CER on 6 public Mandarin test sets (lower is better)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var base = 360, hmax = 190;
      var data = [
        ["Qwen-Audio", 5.23, C.dim],
        ["Paraformer-large", 4.07, C.dim],
        ["Hubert+Baichuan2", 3.96, C.blue],
        ["Seed-ASR (CN)", 2.98, C.teal]
      ];
      var els = [];
      data.forEach(function (d, i) {
        var x = 110 + i * 215;
        var r = S("rect", { x: x, y: base, width: 110, height: 0, fill: d[2], rx: 4 }, g);
        var vt = TX(g, x + 55, base - 10, d[1].toFixed(2), { "text-anchor": "middle", "font-size": 22, "font-weight": 800, fill: d[2] });
        TX(g, x + 55, 388, d[0], { "text-anchor": "middle", "font-size": 13, fill: C.sub });
        els.push({ r: r, vt: vt, v: d[1] });
      });
      var s0 = S("line", { x1: 90, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var cut = TX(g, 940, 150, "4.07 \u2192 2.98:  a 27% relative CER cut", { "font-size": 14, fill: C.orange, "text-anchor": "end" });
      cut.setAttribute("opacity", 0);

      return {
        update: function (t) {
          title.setAttribute("opacity", clamp(t * 4, 0, 1));
          els.forEach(function (b, j) {
            var bp = clamp(t * 2.4 - 0.4 - j * 0.45, 0, 1);
            var h = ease(bp) * hmax * (b.v / 6);
            b.r.setAttribute("height", h);
            b.r.setAttribute("y", base - h);
            b.vt.setAttribute("y", base - h - 10);
            b.vt.setAttribute("opacity", bp);
          });
          cut.setAttribute("opacity", clamp(t * 2 - 1.8, 0, 1));
        }
      };
    }
  );

  // ---- Scene 4: context biasing + joint decoding ----
  step(
    "With a keyword glossary, two decoding passes are mixed: one biased by context, one context-free veto.",
    "Joint decoding: P_joint = alpha/(1+alpha) P(y|x,c) + 1/(1+alpha) P(y|x)",
    function (g) {
      var inTx = TX(g, 60, 115, "audio: \"open by dot com\" spoken", { "font-size": 15, fill: C.ink });
      var ctxG = S("g", {}, g);
      S("rect", { x: 60, y: 140, width: 340, height: 44, rx: 8, fill: "#12181f", stroke: C.orange }, ctxG);
      TX(ctxG, 76, 167, "contexts:  openai.com   |   open by", { "font-size": 14, fill: C.orange });

      function passG(y, label, color, out) {
        var bg = S("g", {}, g);
        S("rect", { x: 60, y: y, width: 380, height: 64, rx: 10, fill: "#151c25", stroke: color, "stroke-width": 1.5 }, bg);
        TX(bg, 76, y + 26, label, { "font-size": 14, "font-weight": 700, fill: color });
        TX(bg, 76, y + 50, out, { "font-size": 14, fill: C.ink });
        return bg;
      }
      var p1 = passG(220, "pass A: with context  P(y|x,c)", C.blue, "\"openai.com\"");
      var p2 = passG(300, "pass B: context-free  P(y|x)", C.dim, "\"open by dot com\"");

      var mixG = S("g", {}, g);
      S("rect", { x: 500, y: 250, width: 400, height: 80, rx: 10, fill: "#151c25", stroke: C.teal, "stroke-width": 1.5 }, mixG);
      TX(mixG, 700, 282, "mixed beam score", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(mixG, 700, 310, "alpha pulls keywords in; pass B vetoes hallucinations", { "text-anchor": "middle", "font-size": 12, fill: C.sub });

      var a1 = TX(g, 460, 258, "\u2198", { "font-size": 22, fill: C.dim });
      var a2 = TX(g, 460, 340, "\u2197", { "font-size": 22, fill: C.dim });

      var resG = S("g", {}, g);
      TX(resG, 60, 420, "hardcase keyword F1:  ", { "font-size": 15, fill: C.ink });
      var resTx = TX(resG, 225, 420, "", { "font-size": 17, "font-weight": 800, fill: C.teal });
      var note = TX(g, 60, 452, "Context-aware recall: 61.26% \u2192 80.63% once context SFT is trained in.", { "font-size": 13, fill: C.sub });
      var f1 = 0;

      return {
        update: function (t) {
          ctxG.setAttribute("opacity", clamp(t * 4, 0, 1));
          p1.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
          p2.setAttribute("opacity", clamp(t * 3 - 1.0, 0, 1));
          a1.setAttribute("opacity", clamp(t * 3 - 1.5, 0, 1));
          a2.setAttribute("opacity", clamp(t * 3 - 1.5, 0, 1));
          mixG.setAttribute("opacity", clamp(t * 2.5 - 1.7, 0, 1));
          resG.setAttribute("opacity", clamp(t * 2 - 2.2, 0, 1));
          var fp = clamp((t - 0.65) * 3, 0, 1);
          f1 = lerp(61.26, 80.63, ease(fp));
          resTx.textContent = "61.26%  \u2192  " + f1.toFixed(2) + "%";
          note.setAttribute("opacity", clamp(t * 2 - 2.4, 0, 1));
        }
      };
    }
  );

  // ---- Scene 5: headline ----
  step(
    "One model, one recipe: state-of-the-art on Mandarin and English, with learned context biasing.",
    "Seed-ASR (ByteDance, 2024)",
    function (g) {
      var h1 = TX(g, 480, 160, "More than 24-40% relative WER reduction", { "text-anchor": "middle", "font-size": 29, "font-weight": 800, fill: C.teal });
      var h2 = TX(g, 480, 200, "on public Mandarin sets, and over 47% on internal multi-domain data", { "text-anchor": "middle", "font-size": 17, fill: C.ink });
      var h3 = TX(g, 480, 232, "while beating Whisper Large-v3 and Google USM on English too", { "text-anchor": "middle", "font-size": 14, fill: C.sub });

      var tiles = [
        ["20M h", "unlabeled SSL audio", C.blue],
        ["160 ms", "per LLM input token", C.orange],
        ["-8.8%", "WER vs VAD chunking", C.teal]
      ];
      var tg = [];
      tiles.forEach(function (tl, i) {
        var x = 120 + i * 300;
        var bg = S("g", {}, g);
        S("rect", { x: x - 110, y: 270, width: 220, height: 96, rx: 10, fill: "#151c25", stroke: C.line }, bg);
        TX(bg, x, 312, tl[0], { "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: tl[2] });
        TX(bg, x, 342, tl[1], { "text-anchor": "middle", "font-size": 13, fill: C.sub });
        tg.push(bg);
      });

      var cts = makeCounters(g, [
        { x: 240, final: "-24...40%", label: "public Mandarin WER", color: C.teal },
        { x: 480, final: "-47%", label: "internal multi-domain WER", color: C.blue },
        { x: 720, final: "80.6%", label: "context-strict recall", color: C.orange }
      ]);

      return {
        update: function (t) {
          h1.setAttribute("opacity", clamp(t * 3, 0, 1));
          h2.setAttribute("opacity", clamp(t * 3 - 0.5, 0, 1));
          h3.setAttribute("opacity", clamp(t * 3 - 1.0, 0, 1));
          tg.forEach(function (bg, j) { bg.setAttribute("opacity", clamp(t * 2.5 - 1.2 - j * 0.3, 0, 1)); });
          cts.g.setAttribute("opacity", clamp(t * 2 - 2.0, 0, 1));
        }
      };
    }
  );

  // ---- mount ----
  function mount(el) {
    if (el._pwaDestroy) { try { el._pwaDestroy(); } catch (e) {} }
    el.innerHTML = "";
    var wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;width:100%;";
    el.appendChild(wrap);
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    svg.style.background = C.bg;
    svg.style.borderRadius = "12px";
    wrap.appendChild(svg);

    var idx = 0, t0 = 0, playing = true, raf = 0, cur = null;
    var params = new URLSearchParams(location.search);
    var stepParam = parseInt(params.get("step"), 10);
    if (stepParam >= 1 && stepParam <= STEPS.length) idx = stepParam - 1;

    var titleTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800 });
    S("line", { x1: 0, y1: 496, x2: 960, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.sub });
    var sceneG = S("g", {}, svg);

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font-size:13px;";
      b.onclick = fn;
      bar.appendChild(b);
      return b;
    }
    btn("\u25c0 Prev", function () { idx = (idx - 1 + STEPS.length) % STEPS.length; show(); });
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; t0 = performance.now(); });
    btn("Next \u25b6", function () { idx = (idx + 1) % STEPS.length; show(); });

    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function show() {
      sceneG.innerHTML = "";
      titleTx.textContent = "Seed-ASR: LLM-based speech recognition";
      var s = STEPS[idx];
      footerTx.textContent = s.footer;
      cur = s.build(sceneG);
      if (reduced) { cur.update(1); playing = false; playBtn.textContent = "Play"; }
      else cur.update(0);
      t0 = performance.now();
    }
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (playing && cur) {
        var t = (now - t0) / DUR;
        if (t >= 1) {
          cur.update(1);
          if (now - t0 > DUR + HOLD) { idx = (idx + 1) % STEPS.length; show(); }
        } else cur.update(t);
      }
    }
    el.appendChild(bar);
    wrap.appendChild(bar);
    show();
    if (!reduced) raf = requestAnimationFrame(loop);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
  }
  window.PaperAnim = { mount: mount };
})();