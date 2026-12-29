/* VoiceBench: Benchmarking LLM-Based Voice Assistants
   Chen, Yue, Zhang, Gao, Tan & Li - TACL 2026 - 5 scenes.
   All numbers from the paper (aclanthology 2026.tacl-1.18): Tables 2-8; Figures 1-5. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- tiny DOM/SVG helpers ---------- */
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var n = S("text", a, parent);
    n.textContent = str;
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  /* ---- scene 1: the benchmark design ---- */
  step("VoiceBench: one benchmark, two axes", "Capability across 8 tasks + robustness across 4 variation types.",
    function (g, t) {
      heading(g, "What does VoiceBench test?");
      card(g, 60, 160, 260, 180, C.blue, "Capability (8 tasks)", [
        "Knowledge: AlpacaEval,",
        "CommonEval, SD-QA, OBQA",
        "MCQ: MMSU (3074 items)",
        "Instruction: BBH, IFEval",
        "Safety: AdvBench",
        "6,783 spoken instructions"
      ]);
      card(g, 350, 160, 260, 180, C.teal, "Two run modes", [
        "every model answers",
        "the text instruction",
        "and the spoken one;",
        "the T.-to-S. gap",
        "is a headline result"
      ]);
      card(g, 640, 160, 260, 180, C.orange, "Robustness (4 axes)", [
        "Speaker: speed, age,",
        "volume, pitch",
        "Accent: 11 real accents",
        "Environment: noise,",
        "reverb, packet loss",
        "Content: disfluencies"
      ]);
      TX(g, 60, 400, "Models: Whisper+LLaMA-3.1 pipeline, Whisper+GPT-4o, LLaMA-Omni, Mini-Omni(2),",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 428, "DiVA, Qwen2-Audio, VITA, Moshi, GPT-4o-Audio — 11 configurations in total.",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 480, "Judged by GPT-4o-mini (1-5, human-validated .92-.94), scaled to 100.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    });
  /* ---- scene 2: headline overall scores ---- */
  step("Pipelines win: 20+ points over every open-source end-to-end model",
    "Overall score out of 100, spoken instructions (S. rows of Table 4).",
    function (g, t) {
      heading(g, "Who is actually good at answering?");
      var bars = [
        ["Naive-4o (pipeline)", 87.23, C.teal],
        ["GPT-4o-Audio", 86.14, C.teal],
        ["Naive (pipeline)", 76.77, C.teal],
        ["Qwen2-Audio", 55.26, C.blue],
        ["LLaMA-Omni", 38.96, C.orange],
        ["VITA", 36.31, C.orange],
        ["Moshi", 29.97, C.red]
      ];
      var SCALE = 100, x0 = 340, W = 420, y0 = 160, h = 30, sp = 44;
      var ups = [];
      for (var i = 0; i < bars.length; i++) {
        var y = y0 + i * sp;
        TX(g, x0 - 14, y + 21, bars[i][0], { "text-anchor": "end", "font-size": 14, fill: C.ink });
        S("rect", { x: x0, y: y, width: W, height: h, rx: 4, fill: C.sub, opacity: 0.15 }, g);
        var r = S("rect", { x: x0, y: y, width: 0, height: h, rx: 4, fill: bars[i][2] }, g);
        var v = TX(g, x0 + W + 16, y + 21, "", { "font-size": 14, "font-weight": 700, fill: bars[i][2] });
        (function (r, v, val, idx) {
          ups.push(function (tt) {
            var e = ease(clamp((tt - 0.08 - idx * 0.1) / 0.35, 0, 1));
            r.setAttribute("width", W * val / SCALE * e);
            v.textContent = val.toFixed(2);
          });
        })(r, v, bars[i][1], i);
      }
      TX(g, 60, 478, "Table 4. Open-source end-to-end models trail the simplest pipeline by 20+ points.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); } };
    });
  /* ---- scene 3: the text-to-speech collapse ---- */
  step("Hearing costs end-to-end models far more than pipelines",
    "Overall score with text instructions vs spoken instructions (Table 4, T. vs S.).",
    function (g, t) {
      heading(g, "The text-to-speech gap");
      var rows = [
        ["Naive", 81.84, 76.77, "-4.37"],
        ["Naive-4o", 89.75, 87.23, "-2.52"],
        ["LLaMA-Omni", 72.64, 38.96, "-33.68"],
        ["VITA", 74.46, 36.31, "-38.15"],
        ["Mini-Omni2", 41.94, 33.20, "-8.74"]
      ];
      var x0 = 300, W = 380, y0 = 160, h = 20, sp = 52, SCALE = 100;
      for (var i = 0; i < rows.length; i++) {
        var y = y0 + i * sp;
        TX(g, x0 - 14, y + 12, rows[i][0], { "text-anchor": "end", "font-size": 15, fill: C.ink });
        S("rect", { x: x0, y: y, width: W * rows[i][1] / SCALE, height: h, rx: 4, fill: C.blue, opacity: 0.85 }, g);
        S("rect", { x: x0, y: y + 24, width: W * rows[i][2] / SCALE, height: h, rx: 4, fill: C.orange }, g);
        TX(g, x0 + W * rows[i][1] / SCALE + 10, y + 15, "T. " + rows[i][1].toFixed(2),
          { "font-size": 13, fill: C.blue });
        TX(g, x0 + W * rows[i][2] / SCALE + 10, y + 39, "S. " + rows[i][2].toFixed(2),
          { "font-size": 13, fill: C.orange });
        TX(g, 830, y + 26, rows[i][3], { "text-anchor": "end", "font-size": 16, "font-weight": 700,
          fill: parseFloat(rows[i][3]) < -20 ? C.red : C.teal });
      }
      TX(g, 60, 452, "Blue = text instructions, orange = spoken. Stronger backends absorb ASR errors;",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 478, "VITA loses 38 points just from having to hear the question.", { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    });
  /* ---- scene 4: robustness — accents and noise ---- */
  step("Real speech breaks weak encoders first",
    "Accent accuracy on SD-QA (Figure 3) and content-noise degradation (Table 8).",
    function (g, t) {
      heading(g, "Accents and content errors");
      card(g, 60, 160, 400, 200, C.blue, "11 real accents (SD-QA)", [
        "AU / BR / US: everyone similar",
        "Naive: 64-72% everywhere",
        "Indian English (N & S):",
        "Mini-Omni ~12%, VITA ~17%",
        "synthetic TTS understates damage",
        "seen with real accents"
      ]);
      card(g, 500, 160, 400, 200, C.orange, "Content noise (avg. drop)", [
        "Mispronunciation: -20.34%",
        "Repairs ('nocebo... I mean'): -12.55%",
        "Repeats / pauses: ~-10%",
        "Grammar errors: -2.68%",
        "LLMs tolerate bad grammar;",
        "they cannot survive bad WER"
      ]);
      arrow(g, 462, 255, 498, 255, C.ink);
      TX(g, 60, 400, "Environment: 3 s reverberation halves Naive; 90% packet loss sends",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 428, "every model to ~1.1 (Figure 5). The transcription step acts as an", { fill: C.dim, "font-size": 15 });
      TX(g, 60, 456, "implicit denoiser — which is why pipelines degrade most gracefully.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    });
  /* ---- scene 5: takeaways ---- */
  step("Three lessons for voice assistants", "What the benchmark says about building them.",
    function (g, t) {
      heading(g, "What to do about it");
      card(g, 60, 160, 260, 170, C.teal, "Encoder", [
        "Use a strong pretrained",
        "speech foundation model",
        "(Whisper). VITA's smaller",
        "custom encoder is the",
        "least accent-robust here"
      ]);
      card(g, 350, 160, 260, 170, C.blue, "Training", [
        "Keep text-only data in",
        "speech post-training:",
        "LLaMA-Omni lost 11+",
        "text-task points;",
        "Mini-Omni lost safety"
      ]);
      card(g, 640, 160, 260, 170, C.orange, "Evaluation", [
        "WER is not quality:",
        "same WER ~50%,",
        "quality differs by 1.5",
        "points. Judge answers,",
        "not transcriptions"
      ]);
      TX(g, 60, 390, "github.com/MatthewCYM/VoiceBench", { fill: C.blue, "font-size": 15 });
      TX(g, 60, 445, "A voice assistant is not an ASR system with a chatbot glued on.",
        { fill: C.ink, "font-size": 17, "font-weight": 700 });
      TX(g, 60, 480, "Test it the way users talk: fast, accented, noisy, and slightly wrong.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "VoiceBench: Benchmarking LLM-Based Voice Assistants", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chen et al., TACL 2026 — 6,783 spoken instructions expose the 20-point pipeline gap and the WER-is-not-quality trap.",
      { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
    root.appendChild(st);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

    /* state */
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.title = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();