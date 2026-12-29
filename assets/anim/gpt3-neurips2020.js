/* assets/anim/gpt3-neurips2020.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/gpt3-neurips2020.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }  /* ============ scene 1 — describe the task, frozen model ============ */
  step("Step 1: the task is described in plain text. The 175B model is frozen — no gradient ever flows.",
    "no task-specific architecture, no fine-tuning: only the prompt changes",
    function (g) {
      S("rect", { x: 60, y: 120, width: 440, height: 250, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 80, 152, "instruction (just text)", { "font-size": 15, fill: C.dim });
      var lines = [
        TX(g, 80, 196, "# answer trivia questions briefly", { "font-size": 16, fill: C.sub, "font-family": "monospace" }),
        TX(g, 80, 232, "Q: what year was the first human", { "font-size": 16, fill: C.ink, "font-family": "monospace" }),
        TX(g, 80, 262, "   on the Moon?", { "font-size": 16, fill: C.ink, "font-family": "monospace" }),
        TX(g, 80, 298, "A:", { "font-size": 16, fill: C.teal, "font-family": "monospace", "font-weight": 700 })
      ];
      S("rect", { x: 560, y: 140, width: 340, height: 160, rx: 10, fill: "#16202b", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 730, 186, "GPT-3", { "font-size": 30, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 730, 222, "175B params · 96 layers", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(g, 730, 252, "trained on 300B tokens", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(g, 730, 282, "weights frozen at test time", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      TX(g, 730, 352, "backprop: OFF", { "font-size": 18, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      var slash = S("path", { d: "M660 346 L800 346", stroke: C.red, "stroke-width": 3 }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "parameters" },
        { x: 480, c: C.blue, label: "training tokens" },
        { x: 780, c: C.red, label: "updates at test time" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < lines.length; i++) lines[i].setAttribute("opacity", e > 0.15 + i * 0.18 ? 1 : 0);
          slash.setAttribute("opacity", e > 0.8 ? 1 : 0);
          ctr.set([e > 0.2 ? "175B" : "—", e > 0.4 ? "300B" : "—", "0"]);
        }
      };
    });

  /* ============ scene 2 — fill the context with demos ============ */
  step("Step 2: zero, one, or up to ~100 demos pack the context window. Here the prompt grows line by line.",
    "pattern continuation: every added demo makes the next-token pattern sharper",
    function (g) {
      S("rect", { x: 60, y: 110, width: 560, height: 300, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      var rows = [
        ["# task: answer questions briefly", C.dim],
        ["Q: name the first US president.", C.ink],
        ["A: George Washington.", C.sub],
        ["Q: name the 16th US president.", C.ink],
        ["A: Abraham Lincoln.", C.sub],
        ["Q: what year was the first human on the Moon?", C.ink],
        ["A:", C.teal]
      ];
      var txs = [];
      for (var i = 0; i < rows.length; i++)
        txs.push(TX(g, 80, 148 + i * 36, rows[i][0], { "font-size": 15, fill: rows[i][1], "font-family": "monospace" }));
      var cur = S("rect", { x: 106, y: 350, width: 9, height: 18, fill: C.teal }, g);
      S("rect", { x: 660, y: 140, width: 240, height: 150, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 780, 176, "context window", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(g, 780, 216, "demos: 0 → 2", { "font-size": 20, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 780, 250, "weights: frozen", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "demos in context" },
        { x: 480, c: C.blue, label: "prompt tokens (toy)" },
        { x: 780, c: C.red, label: "weight updates" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k = Math.floor(e * (rows.length + 1));
          for (var i = 0; i < txs.length; i++) txs[i].setAttribute("opacity", i < k ? 1 : 0);
          cur.setAttribute("opacity", k >= rows.length ? 1 : 0);
          var d = k >= 3 ? (k >= 5 ? 2 : 1) : 0;
          ctr.set([String(d), k >= 6 ? "~55" : k >= 4 ? "~30" : k >= 2 ? "~15" : "0", "0"]);
        }
      };
    });

  /* ============ scene 3 — scale and generate ============ */
  step("Step 3: the frozen model just continues the pattern. Zero-shot stalls; six demos complete 1969.",
    "generation is next-token prediction — nothing is trained on the task",
    function (g) {
      TX(g, 60, 168, "zero-shot:", { "font-size": 17, fill: C.sub, "font-weight": 700 });
      TX(g, 200, 168, "A: 19…", { "font-size": 18, fill: "#3d4956", "font-family": "monospace", "font-weight": 700 });
      TX(g, 300, 168, "stalls — part right only (toy)", { "font-size": 15, fill: C.dim });
      TX(g, 60, 228, "few-shot (6 demos):", { "font-size": 17, fill: C.sub, "font-weight": 700 });
      var pre = TX(g, 260, 228, "A: ", { "font-size": 20, fill: C.teal, "font-family": "monospace", "font-weight": 700 });
      var chars = [], cx = 296;
      for (var i = 0; i < 4; i++) {
        chars.push(TX(g, cx + i * 16, 228, "1969"[i], { "font-size": 20, fill: C.teal, "font-family": "monospace", "font-weight": 700 }));
      }
      var cur = S("rect", { x: 296, y: 212, width: 10, height: 20, fill: C.teal }, g);
      TX(g, 60, 292, "next-token probs after “A:” (toy):", { "font-size": 15, fill: C.dim });
      var cand = [["19", 0.62, C.teal], ["17", 0.11, "#3d4956"], ["20", 0.09, "#3d4956"]];
      var bars = [];
      for (i = 0; i < cand.length; i++) {
        TX(g, 320, 318 + i * 26, cand[i][0], { "font-size": 15, fill: C.sub, "text-anchor": "end", "font-family": "monospace" });
        bars.push(S("rect", { x: 336, y: 306 + i * 26, width: 0, height: 15, rx: 4, fill: cand[i][2] }, g));
        TX(g, 336 + cand[i][1] * 400 + 10, 318 + i * 26, cand[i][1].toFixed(2), { "font-size": 14, fill: C.dim });
      }
      TX(g, 60, 396, "the same frozen weights — only the prompt text changed", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "completion (toy)" },
        { x: 480, c: C.blue, label: "demos in context" },
        { x: 780, c: C.red, label: "weight updates" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < chars.length; i++) chars[i].setAttribute("opacity", e > 0.25 + i * 0.15 ? 1 : 0);
          var shown = Math.min(4, Math.max(0, Math.floor((e - 0.25) / 0.15) + 1));
          cur.setAttribute("x", 296 + shown * 16);
          for (i = 0; i < bars.length; i++)
            bars[i].setAttribute("width", cand[i][1] * 400 * clamp(e * 1.6 - i * 0.2, 0, 1));
          ctr.set([e > 0.85 ? "1969" : e > 0.5 ? "19…" : "—", "6", "0"]);
        }
      };
    });

  /* ============ scene 4 — one frozen model, every task ============ */
  step("Step 4: trivia, addition, unscrambling — one model does them all by swapping the prompt text.",
    "scored by F1, BLEU or exact match; zero updates anywhere",
    function (g) {
      var tasks = ["trivia QA", "2-digit addition", "word unscramble"], chips = [], i;
      for (i = 0; i < 3; i++) {
        var y = 140 + i * 84;
        chips.push(S("rect", { x: 60, y: y, width: 300, height: 60, rx: 10, fill: "#1b2530", stroke: C.line }, g));
        TX(g, 210, y + 37, tasks[i], { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
      }
      S("rect", { x: 620, y: 170, width: 280, height: 160, rx: 10, fill: "#16202b", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 760, 232, "frozen GPT-3", { "font-size": 22, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 760, 266, "175B · unchanged", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      var arrows = [];
      for (i = 0; i < 3; i++)
        arrows.push(S("path", { d: "M360 " + (170 + i * 84) + " C 480 " + (170 + i * 84) + " 500 250 620 250", stroke: C.blue, "stroke-width": 2, fill: "none" }, g));
      TX(g, 210, 402, "swap the text only", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "tasks shown" },
        { x: 480, c: C.teal, label: "models used" },
        { x: 780, c: C.red, label: "gradient updates" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < arrows.length; i++)
            arrows[i].setAttribute("opacity", e > 0.3 + i * 0.2 ? 0.9 : 0);
          ctr.set([e > 0.4 ? "3" : "—", e > 0.6 ? "1" : "—", "0"]);
        }
      };
    });

  /* ============ scene 5 — scale matters (Table 3.9) ============ */
  step("Scale flips arithmetic: the paper shows a big jump from 13B to 175B (Figure 3.10); 175B solves two-digit addition 100.0% (Table 3.9).",
    "Table 3.9: few-shot ability grows dramatically with model size",
    function (g) {
      var rows = [
        { m: "13B · 2-digit add", v: 50.0, c: "#3d4956" },
        { m: "175B · 2-digit add", v: 100.0, c: C.teal },
        { m: "175B · 2-digit sub", v: 98.9, c: C.blue }
      ];
      var X0 = 330, W = 520, i, bars = [], y = 150;
      S("path", { d: "M" + X0 + " 132 l0 208", stroke: C.line, "stroke-width": 2 }, g);
      for (i = 0; i <= 4; i++) {
        var gx = X0 + i * W / 4;
        S("path", { d: "M" + gx + " 330 l0 6", stroke: C.line, "stroke-width": 2 }, g);
        TX(g, gx, 356, (i * 25) + "%", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, y + 22, rows[i].m, { "font-size": 16, fill: C.sub });
        bars.push(S("rect", { x: X0, y: y + 6, width: 0, height: 24, rx: 5, fill: rows[i].c }, g));
        TX(g, X0 + rows[i].v / 100 * W + 12, y + 24, rows[i].v.toFixed(1), { "font-size": 17, fill: rows[i].c === "#3d4956" ? C.sub : rows[i].c, "font-weight": 700 });
        y += 64;
      }
      TX(g, 60, 396, "bigger frozen model → better at tasks it was never trained on", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.sub, label: "13B addition" },
        { x: 480, c: C.teal, label: "175B addition" },
        { x: 780, c: C.blue, label: "175B subtraction" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < bars.length; i++)
            bars[i].setAttribute("width", rows[i].v / 100 * W * clamp(e * 1.6 - i * 0.25, 0, 1));
          ctr.set([e > 0.4 ? "50%" : "—", e > 0.7 ? "100%" : "—", e > 0.9 ? "98.9%" : "—"]);
        }
      };
    });

  /* ============ scene 6 — headline: few-shot vs fine-tuned ============ */
  step("Headline (Tables 3.2, 3.7, 3.8, 3.11): few-shot 86.4 on LAMBADA and 71.2 on TriviaQA — SOTA.",
    "no fine-tuning anywhere; news detection at 52% is barely above human chance",
    function (g) {
      var rows = [
        { m: "LAMBADA acc", v: 86.4, c: C.teal },
        { m: "CoQA F1", v: 85.0, c: C.blue },
        { m: "SuperGLUE avg", v: 71.8, c: C.blue },
        { m: "TriviaQA acc", v: 71.2, c: C.teal },
        { m: "News detect", v: 52.0, c: "#3d4956" }
      ];
      var X0 = 330, W = 520, i, bars = [], y = 122;
      S("path", { d: "M" + X0 + " 110 l0 244", stroke: C.line, "stroke-width": 2 }, g);
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, y + 20, rows[i].m, { "font-size": 16, fill: rows[i].c === "#3d4956" ? C.sub : rows[i].c });
        bars.push(S("rect", { x: X0, y: y + 4, width: 0, height: 22, rx: 5, fill: rows[i].c }, g));
        TX(g, X0 + rows[i].v / 100 * W + 12, y + 21, rows[i].v.toFixed(1), { "font-size": 16, fill: rows[i].c === "#3d4956" ? C.sub : rows[i].c, "font-weight": 700 });
        y += 48;
      }
      TX(g, 60, 386, "GPT-3 few-shot vs fine-tuned references — all with zero gradient updates", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "LAMBADA (improves SOTA)" },
        { x: 480, c: C.teal, label: "TriviaQA (SOTA)" },
        { x: 780, c: C.sub, label: "news ≈ human chance" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < bars.length; i++)
            bars[i].setAttribute("width", rows[i].v / 100 * W * clamp(e * 1.7 - i * 0.15, 0, 1));
          ctr.set([e > 0.5 ? "86.4" : "—", e > 0.7 ? "71.2" : "—", e > 0.9 ? "52%" : "—"]);
        }
      };
    });  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "GPT-3: Language Models are Few-Shot Learners", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "175B frozen parameters; the task is just text in the context — no gradient updates", { "font-size": 17, fill: C.sub });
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
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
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