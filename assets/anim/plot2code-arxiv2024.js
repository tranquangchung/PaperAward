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
  step("A multi-modal LLM sees a scientific plot and must write matplotlib code that redraws it.", "Figure 1: Overview of Plot2Code.", function (g) {
    head(g, "The task: plot image in, executable code out");
    S("rect", { x: 40, y: 170, width: 220, height: 160, rx: 6, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 56, 192, "streamplots (3 x 2)", { "font-size": 13, fill: C.ink });
    S("line", { x1: 62, y1: 306, x2: 130, y2: 306, stroke: C.sub, "stroke-width": 1.5 }, g);
    S("line", { x1: 62, y1: 306, x2: 62, y2: 210, stroke: C.sub, "stroke-width": 1.5 }, g);
    S("path", { d: "M 66 290 C 85 250, 100 285, 126 235", fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    S("rect", { x: 150, y: 216, width: 90, height: 40, rx: 4, fill: "none", stroke: C.dim }, g);
    S("rect", { x: 150, y: 266, width: 90, height: 40, rx: 4, fill: "none", stroke: C.dim }, g);
    arrow(g, 272, 250, 330, 250, C.dim);
    TX(g, 282, 240, "image", { "font-size": 12 });
    S("rect", { x: 340, y: 200, width: 150, height: 100, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 372, 236, "MLLM", { "font-size": 18, fill: C.ink, "font-weight": 700 });
    TX(g, 358, 260, "GPT-4V, Gemini,", { "font-size": 12 });
    TX(g, 358, 276, "Claude, Mini-Gemini", { "font-size": 12 });
    arrow(g, 500, 250, 556, 250, C.dim);
    TX(g, 512, 240, "code", { "font-size": 12 });
    S("rect", { x: 566, y: 164, width: 354, height: 180, rx: 6, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    var lines = [
      "fig, axes = plt.subplots(3, 2)",
      "for ax, cmap in zip(axes.flat, cmaps):",
      "    ax.streamplot(x, y, u, v, cmap=cmap)",
      "    ax.set_title('velocity field')",
      "fig.savefig('out.png')"
    ];
    var codeTx = [];
    for (var i = 0; i < lines.length; i++) {
      codeTx.push(TX(g, 582, 196 + i * 26, lines[i], { "font-size": 13, fill: i === 3 ? C.orange : C.ink }));
    }
    var note = TX(g, 40, 386, "132 curated plots, 6 types, 293 subplots - every item ships with runnable ground-truth code", { "font-size": 14 });
    chip(g, 40, 430, 880, 44, "SEE A PLOT, WRITE THE CODE THAT DRAWS IT.", C.teal);
    return {
      update: function (t) {
        for (var j = 0; j < codeTx.length; j++) codeTx[j].setAttribute("opacity", clamp(t * 6 - j, 0, 1));
        note.setAttribute("opacity", clamp(t * 2 - 0.8, 0, 1));
      }
    };
  });
  step("Direct Asking gives the image alone; Conditional Asking adds a GPT-4-written instruction.", "Section 3: two asking settings.", function (g) {
    head(g, "Two settings: pixels alone vs pixels + instruction");
    S("rect", { x: 40, y: 164, width: 420, height: 200, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    S("rect", { x: 500, y: 164, width: 420, height: 200, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 60, 192, "DIRECT ASKING", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    TX(g, 520, 192, "CONDITIONAL ASKING", { "font-size": 14, fill: C.orange, "font-weight": 700 });
    S("rect", { x: 60, y: 212, width: 80, height: 60, rx: 4, fill: "none", stroke: C.sub }, g);
    S("path", { d: "M 66 258 C 80 232, 96 254, 134 226", fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    arrow(g, 152, 242, 210, 242, C.dim);
    TX(g, 222, 236, "MLLM -> code", { "font-size": 14 });
    TX(g, 60, 306, "the model must infer the task, the data", { "font-size": 13 });
    TX(g, 60, 326, "and the layout from pixels alone", { "font-size": 13 });
    S("rect", { x: 520, y: 212, width: 80, height: 60, rx: 4, fill: "none", stroke: C.sub }, g);
    S("path", { d: "M 526 258 C 540 232, 556 254, 594 226", fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    S("rect", { x: 616, y: 206, width: 180, height: 72, rx: 4, fill: "none", stroke: C.orange }, g);
    TX(g, 628, 228, "'draw a 3x2 grid of", { "font-size": 12, fill: C.ink });
    TX(g, 628, 246, "streamplots using", { "font-size": 12, fill: C.ink });
    TX(g, 628, 264, "different colormaps'", { "font-size": 12, fill: C.ink });
    arrow(g, 700, 290, 700, 310, C.dim);
    TX(g, 712, 306, "MLLM -> code", { "font-size": 14 });
    var note = TX(g, 40, 392, "the instruction lifts text-match and rating - yet pass rate can drop: perception and coding fail separately", { "font-size": 14 });
    chip(g, 40, 430, 880, 44, "INSTRUCTIONS HELP PERCEPTION - AND RAISE THE BAR.", C.orange);
    return {
      update: function (t) {
        note.setAttribute("opacity", clamp(t * 2 - 0.9, 0, 1));
      }
    };
  });
  step("Every program runs in a sandbox; only rendered plots are scored on text-match and a GPT-4V rating.", "Section 3.2: the scoring pipeline.", function (g) {
    head(g, "Scoring: execute first, then two metrics");
    S("rect", { x: 40, y: 190, width: 160, height: 64, rx: 6, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 62, 218, "generated", { "font-size": 14 });
    TX(g, 62, 238, "matplotlib code", { "font-size": 14 });
    arrow(g, 208, 222, 262, 222, C.dim);
    S("rect", { x: 270, y: 190, width: 160, height: 64, rx: 6, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 296, 218, "sandbox", { "font-size": 14 });
    TX(g, 296, 238, "run it", { "font-size": 14 });
    arrow(g, 350, 262, 350, 300, C.red);
    S("rect", { x: 270, y: 308, width: 160, height: 52, rx: 6, fill: "none", stroke: C.red }, g);
    TX(g, 284, 330, "crash: no render,", { "font-size": 12, fill: C.red });
    TX(g, 284, 348, "hit to pass rate", { "font-size": 12, fill: C.red });
    arrow(g, 438, 210, 496, 196, C.teal);
    arrow(g, 438, 236, 496, 290, C.teal);
    S("rect", { x: 504, y: 164, width: 240, height: 76, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 520, 190, "text-match ratio", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    TX(g, 520, 212, "precision over ground-truth titles,", { "font-size": 12 });
    TX(g, 520, 228, "labels, ticks - no credit for extras", { "font-size": 12 });
    S("rect", { x: 504, y: 262, width: 240, height: 76, rx: 6, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 520, 288, "GPT-4V rating (1-10)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    TX(g, 520, 310, "appearance, colors, shapes,", { "font-size": 12 });
    TX(g, 520, 326, "positions vs the true render", { "font-size": 12 });
    var note = TX(g, 776, 200, "judge vs humans", { "font-size": 13, fill: C.sub });
    var note2 = TX(g, 776, 222, "n = 920 pairs:", { "font-size": 13, fill: C.sub });
    var note3 = TX(g, 776, 244, "Kendall 0.437", { "font-size": 13, fill: C.ink });
    var note4 = TX(g, 776, 264, "Pearson 0.479", { "font-size": 13, fill: C.ink });
    var note5 = TX(g, 776, 284, "Spearman 0.469", { "font-size": 13, fill: C.ink });
    chip(g, 40, 430, 880, 44, "ONLY CODE THAT RUNS GETS SCORED.", C.teal);
    return {
      update: function (t) {
        var e = ease(clamp(t * 1.6, 0, 1));
        for (var k = 0; k < 5; k++) {
          [note, note2, note3, note4, note5][k].setAttribute("opacity", clamp(e * 1.4 - k * 0.2, 0, 1));
        }
      }
    };
  });
  step("Conditional-asking code pass rates: closed models lead, open-source models trail badly.", "Table 3: main leaderboard (subset).", function (g) {
    head(g, "Leaderboard (conditional asking): pass rate %");
    var rows = [
      ["GPT-4V (PS+)", 85.6, "7.83", C.teal],
      ["GPT-4V", 81.8, "7.68", C.teal],
      ["ChatGPT (LLM)", 80.3, "6.59", C.blue],
      ["Claude-3-Opus", 78.0, "7.68", C.blue],
      ["Mini-Gemini-8x7B-HD", 58.4, "6.08", C.orange],
      ["Gemini-Pro", 55.3, "7.10", C.blue],
      ["Mini-Gemini-2B", 22.7, "2.80", C.red]
    ];
    var bars = [];
    for (var i = 0; i < rows.length; i++) {
      var y = 172 + i * 34;
      TX(g, 40, y + 15, rows[i][0], { "font-size": 13, "text-anchor": "start" });
      var w = rows[i][1] * 5.2;
      var r = S("rect", { x: 250, y: y, width: 0, height: 20, rx: 3, fill: rows[i][3] }, g);
      bars.push({ r: r, w: w });
      var vt = TX(g, 250 + w + 8, y + 15, rows[i][1].toFixed(1) + "%   rating " + rows[i][2], { "font-size": 12, fill: C.sub });
      bars[i].vt = vt;
    }
    var note = TX(g, 40, 408, "text-only LLMs score under Conditional Asking only; best open model trails the best closed one by 27 points", { "font-size": 14 });
    chip(g, 40, 430, 880, 44, "EVEN THE BEST MODEL SCORES 7.83 / 10.", C.orange);
    return {
      update: function (t) {
        var e = ease(clamp(t * 1.5, 0, 1));
        for (var j = 0; j < bars.length; j++) {
          var w = bars[j].w * ease(clamp(e * 1.5 - j * 0.06, 0, 1));
          bars[j].r.setAttribute("width", Math.max(w, 2));
          bars[j].vt.setAttribute("x", 258 + w);
          bars[j].vt.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1));
        }
        note.setAttribute("opacity", clamp(t * 2 - 1, 0, 1));
      }
    };
  });
  step("Welch t-tests split outputs into judge-similar vs judge-dissimilar groups: pixel losses fail, the judge passes.", "Table 4 and Equation 1: metric validation.", function (g) {
    head(g, "Which metrics can tell good from bad?");
    S("rect", { x: 40, y: 176, width: 250, height: 74, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 56, 202, "judge: visually similar", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    TX(g, 56, 226, "correct grid, titles, colormaps", { "font-size": 12 });
    S("rect", { x: 40, y: 274, width: 250, height: 74, rx: 6, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
    TX(g, 56, 300, "judge: visually dissimilar", { "font-size": 14, fill: C.red, "font-weight": 700 });
    TX(g, 56, 324, "one plot, default colormap, no titles", { "font-size": 12 });
    arrow(g, 300, 213, 356, 224, C.dim);
    arrow(g, 300, 311, 356, 292, C.dim);
    var metrics = [
      ["MSE", "p = 0.22", "blind", C.red],
      ["SSIM", "p = 0.21", "blind", C.red],
      ["text-match", "p = 1.22e-11", "separates", C.teal],
      ["GPT-4V judgement", "p = 9.62e-7", "separates", C.teal],
      ["CLIP-score", "p = 1.24e-4", "separates", C.teal]
    ];
    var txs = [];
    for (var i = 0; i < metrics.length; i++) {
      var y = 190 + i * 34;
      txs.push(TX(g, 372, y, metrics[i][0], { "font-size": 14, fill: C.ink }));
      txs.push(TX(g, 560, y, metrics[i][1], { "font-size": 14, fill: C.sub }));
      txs.push(TX(g, 730, y, (metrics[i][2] === "blind" ? "x  " : "OK ") + metrics[i][2], { "font-size": 14, fill: metrics[i][3], "font-weight": 700 }));
    }
    var note = TX(g, 372, 380, "Welch t-statistic (Eq. 1): does the metric's mean differ between the two groups?", { "font-size": 13 });
    chip(g, 40, 430, 880, 44, "PIXEL LOSSES ARE BLIND - THE JUDGE SEES.", C.teal);
    return {
      update: function (t) {
        for (var j = 0; j < txs.length; j++) txs[j].setAttribute("opacity", clamp(t * 2 - 0.4, 0, 1));
        note.setAttribute("opacity", clamp(t * 2 - 1, 0, 1));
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
    TX(svg, 40, 54, "Plot2Code: Multi-modal LLMs Write matplotlib Code from Plot Images", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "132 plots, two asking settings, three metrics - a GPT-4V judge validated against humans.", { "font-size": 16, fill: C.sub });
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

