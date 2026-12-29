  /* PaperAward animation - LongBench: A Bilingual, Multitask Benchmark
     for Long Context Understanding (Bai et al., ACL 2024, arXiv 2308.14508) */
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
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: the design in one view ---- */
  step("Six task categories cover every way a model can use a long context: from 2-hop QA over scattered passages to counting passages in a book. 21 datasets, 4,750 test instances, English and Chinese.",
    "21 datasets in 6 categories; English contexts average 6,711 words, Chinese 13,386 characters.",
    function (g) {
      TX(g, 40, 128, "Scene 1 · 21 datasets, 6 categories", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var cards = [
        ["Single-doc QA", "4 datasets", "NarrativeQA · Qasper", "MultiFieldQA-en · -zh"],
        ["Multi-doc QA", "4 datasets", "HotpotQA · 2WikiMultihopQA", "MuSiQue · DuReader-zh"],
        ["Summarization", "4 datasets", "GovReport · MultiNews", "VCSUM-zh · QMSum"],
        ["Few-shot learning", "4 datasets", "TREC · TriviaQA", "SAMSum · LSHT"],
        ["Synthetic", "3 datasets", "PassageCount", "PassageRetrieval-en · -zh"],
        ["Code completion", "2 datasets", "LCC · RepoBench-P", ""]
      ];
      var cardEls = [];
      for (var i = 0; i < cards.length; i++) {
        var cx = 40 + (i % 2) * 285;
        var cy = 150 + Math.floor(i / 2) * 106;
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: cx, y: cy, width: 265, height: 94, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, grp);
        TX(grp, cx + 14, cy + 26, cards[i][0], { "font-size": 15, "font-weight": 700, fill: C.ink });
        TX(grp, cx + 14, cy + 47, cards[i][1], { "font-size": 12.5, fill: C.teal });
        TX(grp, cx + 14, cy + 67, cards[i][2], { "font-size": 11.5, fill: C.sub });
        TX(grp, cx + 14, cy + 83, cards[i][3], { "font-size": 11.5, fill: C.sub });
        cardEls.push(grp);
      }
      S("rect", { x: 620, y: 150, width: 300, height: 312, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 640, 182, "By the numbers", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var stats = [
        ["Datasets", "21"],
        ["Test instances", "4,750"],
        ["Avg EN context", "6,711 words"],
        ["Avg ZH context", "13,386 chars"],
        ["Longest avg", "22,337 chars"],
        ["Languages", "EN + ZH"]
      ];
      for (var j = 0; j < stats.length; j++) {
        var sy = 220 + j * 40;
        TX(g, 640, sy, stats[j][0], { "font-size": 13.5, fill: C.sub });
        TX(g, 900, sy, stats[j][1], { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "end" });
      }
      return {
        update: function (t) {
          for (var i = 0; i < cardEls.length; i++) {
            cardEls[i].setAttribute("opacity", ease(clamp(t * 3.2 - i * 0.22, 0, 1)));
          }
        }
      };
    });

  /* ---- Scene 2: overall leaderboard ---- */
  step("Overall = macro average over the six categories, so no task family can dominate. GPT-3.5-Turbo-16k leads at 44.7; the open ChatGLM2-6B-32k, extended to 32k tokens, reaches 41.4.",
    "Macro-averaged Overall scores: GPT-3.5-Turbo-16k 44.7, ChatGLM2-6B-32k 41.4, then a gap to the rest.",
    function (g) {
      TX(g, 40, 128, "Scene 2 · Overall leaderboard", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var models = [
        ["GPT-16k", 44.7, C.teal], ["ChatGLM2-32k", 41.4, C.teal], ["LongChat-32k", 31.6, C.blue],
        ["Vicuna-16k", 30.5, C.blue], ["Llama2-4k", 26.8, C.blue], ["ChatGLM2-6B", 25.7, C.blue],
        ["XGen-8k", 25.0, C.blue], ["InternLM-8k", 22.6, C.blue]
      ];
      var base = 440, maxH = 260, slot = 100, x0 = 105;
      S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var bars = [];
      for (var i = 0; i < models.length; i++) {
        var cx = x0 + i * slot + slot / 2;
        var h = models[i][1] / 50 * maxH;
        var rect = S("rect", { x: cx - 31, y: base, width: 62, height: 0, rx: 4, fill: models[i][2] }, g);
        var val = TX(g, cx, base - 10, models[i][1].toFixed(1), { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        var lab = TX(g, cx, 464, models[i][0], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        bars.push({ rect: rect, val: val, h: h });
      }
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var pp = ease(clamp(t * 2.6 - i * 0.12, 0, 1));
            var h = bars[i].h * pp;
            bars[i].rect.setAttribute("height", h);
            bars[i].rect.setAttribute("y", 440 - h);
            bars[i].val.setAttribute("opacity", pp);
            bars[i].val.setAttribute("y", 440 - h + 24);
          }
        }
      };
    });

  /* ---- Scene 3: task contrast ---- */
  step("The same model, two very different tasks. GPT-3.5-Turbo-16k nearly aces TriviaQA (91.4) but is near-random on PassageCount (4.5) - a task built so memorization cannot help.",
    "TriviaQA 91.4 vs PassageCount 4.5 for GPT-3.5-Turbo-16k - the spread across tasks is the point.",
    function (g) {
      TX(g, 40, 128, "Scene 3 · One model, two extremes", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 162, "GPT-3.5-Turbo-16k scores on each dataset:", { "font-size": 14, fill: C.sub });
      var rows = [
        ["TriviaQA (few-shot recall)", 91.4, C.teal, "91.4 - near perfect", 200],
        ["PassageCount (count passages)", 4.5, C.red, "4.5 - barely above chance", 300]
      ];
      var barEls = [], valEls = [];
      for (var i = 0; i < rows.length; i++) {
        TX(g, 40, rows[i][4] - 12, rows[i][0], { "font-size": 15, "font-weight": 700, fill: C.ink });
        S("rect", { x: 40, y: rows[i][4], width: 620, height: 42, rx: 6, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, g);
        var bw = rows[i][1] / 100 * 620;
        var bar = S("rect", { x: 40, y: rows[i][4], width: 0, height: 42, rx: 6, fill: rows[i][2] }, g);
        var val = TX(g, 40 + bw + 14, rows[i][4] + 27, rows[i][3], { "font-size": 15, "font-weight": 700, fill: rows[i][2], opacity: 0 });
        barEls.push({ bar: bar, bw: bw });
        valEls.push(val);
      }
      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 392, width: 880, height: 82, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, note);
      TX(note, 60, 422, "Why it matters", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(note, 60, 446, "No pretraining corpus contains PassageCount's inputs, so guessing fails. The paper", { "font-size": 13.5, fill: C.sub });
      TX(note, 60, 464, "finds that PassageCount correlates poorly with almost every other task - a genuine outlier.", { "font-size": 13.5, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < barEls.length; i++) {
            var pp = ease(clamp(t * 2.4 - i * 0.4, 0, 1));
            barEls[i].bar.setAttribute("width", barEls[i].bw * pp);
            valEls[i].setAttribute("opacity", pp);
          }
          note.setAttribute("opacity", ease(clamp(t * 2.4 - 1.2, 0, 1)));
        }
      };
    });

  /* ---- Scene 4: context length jump ---- */
  step("The same model with a longer window lifts scores dramatically. ChatGLM2 gains 62% relative (25.7 -> 41.4); LongChat-v1.5-7B-32k beats Llama2-7B-chat-4k by 19%.",
    "Extending context lifts scores more than swapping weights: ChatGLM2 gains +62%, LongChat +19%.",
    function (g) {
      TX(g, 40, 128, "Scene 4 · The context-window jump", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var pairs = [
        ["ChatGLM2-6B", 25.7, "ChatGLM2-32k", 41.4, "+62%", 260],
        ["Llama2-4k", 26.8, "LongChat-32k", 31.6, "+19%", 660]
      ];
      var base = 440, maxH = 220;
      S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var bars = [];
      for (var p = 0; p < pairs.length; p++) {
        var cx = pairs[p][5];
        var names = [pairs[p][0], pairs[p][2]];
        var vals = [pairs[p][1], pairs[p][3]];
        var cols = [C.blue, C.teal];
        for (var i = 0; i < 2; i++) {
          var bx = cx - 92 + i * 100;
          var h = vals[i] / 45 * maxH;
          var rect = S("rect", { x: bx, y: base, width: 72, height: 0, rx: 4, fill: cols[i] }, g);
          var val = TX(g, bx + 36, base - 10, String(vals[i]), { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
          TX(g, bx + 36, 464, names[i], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
          bars.push({ rect: rect, val: val, h: h, pair: p });
        }
        var badge = TX(g, cx, 224, pairs[p][4], { "font-size": 26, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
        bars.push({ badge: badge });
      }
      TX(g, 40, 162, "Same weights, longer window - the score jumps anyway:", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            if (b.badge) { b.badge.setAttribute("opacity", ease(clamp(t * 2.4 - 1.4, 0, 1))); continue; }
            var pp = ease(clamp(t * 2.6 - b.pair * 0.35, 0, 1));
            var h = b.h * pp;
            b.rect.setAttribute("height", h);
            b.rect.setAttribute("y", 440 - h);
            b.val.setAttribute("opacity", pp);
            b.val.setAttribute("y", 440 - h + 26);
          }
        }
      };
    });

  /* ---- Scene 5: length robustness ---- */
  step("LongBench-E re-scores the same tasks across three length ranges (0-4k, 4k-8k, 8k+). A model that craters as inputs grow is not really long-context - it is truncating quietly.",
    "Relative drop from 0-4k to 8k+: ChatGLM2-32k -4%, LongChat-32k -7%, GPT-3.5-Turbo-16k -17%.",
    function (g) {
      TX(g, 40, 128, "Scene 5 · Who survives 8k+ contexts?", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 162, "Relative score drop from the 0-4k bucket to 8k+ (LongBench-E):", { "font-size": 14, fill: C.sub });
      var models = [
        ["ChatGLM2-6B-32k", 4, C.teal],
        ["LongChat-v1.5-7B-32k", 7, C.blue],
        ["GPT-3.5-Turbo-16k", 17, C.red]
      ];
      var base = 430, maxH = 210;
      S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var bars = [];
      for (var i = 0; i < models.length; i++) {
        var bx = 120 + i * 280;
        var h = models[i][1] / 20 * maxH;
        var rect = S("rect", { x: bx, y: base, width: 120, height: 0, rx: 5, fill: models[i][2] }, g);
        var val = TX(g, bx + 60, base - 12, "-" + models[i][1] + "%", { "font-size": 22, "font-weight": 800, fill: models[i][2], "text-anchor": "middle", opacity: 0 });
        TX(g, bx + 60, base + 26, models[i][0], { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
        bars.push({ rect: rect, val: val, h: h });
      }
      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 190, width: 380, height: 118, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, note);
      TX(note, 60, 220, "What the drop means", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(note, 60, 244, "A -17% slope says the model copes with short", { "font-size": 13, fill: C.sub });
      TX(note, 60, 262, "contexts but quietly loses ground as inputs", { "font-size": 13, fill: C.sub });
      TX(note, 60, 280, "grow past 8k tokens.", { "font-size": 13, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var pp = ease(clamp(t * 2.6 - i * 0.35, 0, 1));
            var h = bars[i].h * pp;
            bars[i].rect.setAttribute("height", h);
            bars[i].rect.setAttribute("y", 430 - h);
            bars[i].val.setAttribute("opacity", pp);
            bars[i].val.setAttribute("y", 430 - h - 12);
          }
          note.setAttribute("opacity", ease(clamp(t * 2.4 - 1.6, 0, 1)));
        }
      };
    });

  /* ---- Scene 6: memorization gap (headline) ---- */
  step("The headline test: delete the context, keep the question. If the answer survives, the model memorized the dataset - it did not read the long input. MultiFieldQA-zh's 50-point gap is real reading; HotpotQA's smaller gap is recall.",
    "Delta = with-context minus without. Big gap = genuine long-context use; small gap = memorization.",
    function (g) {
      TX(g, 40, 128, "Scene 6 · Reading vs memorizing (GPT-3.5-Turbo)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var tasks = [
        ["MultiFieldQA-zh", 10.9, 61.2, 50.3],
        ["HotpotQA", 31.7, 51.6, 19.9],
        ["MuSiQue", 15.0, 26.9, 11.9]
      ];
      var base = 440, maxH = 230;
      S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 640, 236, "w/o context", { "font-size": 12.5, fill: C.sub });
      S("rect", { x: 620, y: 246, width: 14, height: 14, rx: 3, fill: C.blue }, g);
      TX(g, 760, 236, "with context", { "font-size": 12.5, fill: C.sub });
      S("rect", { x: 740, y: 246, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      var bars = [];
      for (var i = 0; i < tasks.length; i++) {
        var cx = 200 + i * 280;
        var vals = [tasks[i][1], tasks[i][2]];
        var cols = [C.blue, C.teal];
        for (var j = 0; j < 2; j++) {
          var bx = cx - 80 + j * 88;
          var h = vals[j] / 65 * maxH;
          var rect = S("rect", { x: bx, y: base, width: 66, height: 0, rx: 4, fill: cols[j] }, g);
          var val = TX(g, bx + 33, base - 10, vals[j].toFixed(1), { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
          bars.push({ rect: rect, val: val, h: h, task: i });
        }
        TX(g, cx + 4, 464, tasks[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        var delta = TX(g, cx + 4, 200, "+" + tasks[i][3], { "font-size": 24, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
        bars.push({ delta: delta });
      }
      TX(g, 40, 162, "Scores with and without the long context in the prompt:", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            if (b.delta) { b.delta.setAttribute("opacity", ease(clamp(t * 2.2 - 1.8, 0, 1))); continue; }
            var pp = ease(clamp(t * 2.6 - b.task * 0.3, 0, 1));
            var h = b.h * pp;
            b.rect.setAttribute("height", h);
            b.rect.setAttribute("y", 440 - h);
            b.val.setAttribute("opacity", pp);
            b.val.setAttribute("y", 440 - h + 22);
          }
        }
      };
    });


  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    TX(svg, 40, 54, "LongBench: 21 tasks, one long-context truth", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Bai et al. (ACL 2024) · 6 categories · 21 datasets · EN + ZH", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { st: st, g: grp, api: st.build(grp) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl button{min-height:44px}" +
      ".pwa-nav{background:#3b82f6;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-size:15px;cursor:pointer}" +
      ".pwa-play{background:#2dd4bf;color:#0e1217;border:0;border-radius:8px;padding:8px 14px;font-size:15px;font-weight:700;cursor:pointer}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap";
    var prevB = document.createElement("button"); prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    var playB = document.createElement("button"); playB.className = "pwa-play"; playB.textContent = "Pause";
    var nextB = document.createElement("button"); nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;line-height:1.35";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim;
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(window.location.search);
    var qStep = parseInt(q.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      playB.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    prevB.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; };
    nextB.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; };
    playB.onclick = function () { playing = !playing; last = null; };
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      if (style.parentNode) style.parentNode.removeChild(style);
    };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();