/* llama-arxiv2023 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/OUTllama-arxiv2023.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

    /* ============ scene 1 — the budget reframe ============ */
  step("Chinchilla optimizes training compute; LLaMA optimizes the cost of every future query.",
    "toy: Lab A 10B on 200B tokens (20 tok/param) vs Lab B 7B on 1T tokens (~143 tok/param)",
    function (g) {
      TX(g, 60, 140, "Lab A — Chinchilla recipe (toy)", { "font-size": 16, "font-weight": 700, fill: C.grey });
      S("rect", { x: 60, y: 155, width: 220, height: 52, rx: 8, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 170, 178, "10B params", { "font-size": 16, "text-anchor": "middle", fill: C.sub });
      TX(g, 170, 198, "200B tokens", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      TX(g, 500, 140, "Lab B — over-train (toy)", { "font-size": 16, "font-weight": 700, fill: C.teal });
      S("rect", { x: 500, y: 155, width: 150, height: 52, rx: 8, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 575, 178, "7B params", { "font-size": 16, "text-anchor": "middle", fill: C.sub });
      TX(g, 575, 198, "1T tokens", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      var b1 = S("rect", { x: 60, y: 250, width: 0, height: 20, rx: 5, fill: C.grey }, g);
      var b2 = S("rect", { x: 60, y: 290, width: 0, height: 20, rx: 5, fill: C.teal }, g);
      TX(g, 20, 265, "A", { "font-size": 15, "font-weight": 700, fill: C.grey });
      TX(g, 20, 305, "B", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var l1 = TX(g, 66, 265, "", { "font-size": 15, "font-weight": 700, fill: C.grey, opacity: 0 });
      var l2 = TX(g, 66, 305, "", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 60, 340, "tokens per parameter: A = 20 · B = 1,000/7 ≈ 143 — 7× the ratio, cheaper serving forever", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.grey, label: "Lab A tok/param" },
        { x: 480, c: C.teal, label: "Lab B tok/param" },
        { x: 780, c: C.orange, label: "serving weights: B" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var w1 = 20 * 1.4 * clamp(e * 3, 0, 1), w2 = 143 * 1.4 * clamp(e * 3 - 1, 0, 1);
          b1.setAttribute("width", w1);
          b2.setAttribute("width", w2);
          l1.textContent = "20 tok/param";
          l1.setAttribute("x", 66 + w1);
          l1.setAttribute("opacity", clamp(e * 3 - 0.5, 0, 1));
          l2.textContent = "143 tok/param";
          l2.setAttribute("x", 66 + w2);
          l2.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          ctr.set(["20", "143", "7B"]);
        }
      };
    });

  /* ============ scene 2 — public data mix ============ */
  step("1.4T BPE tokens from public sources only — CommonCrawl dominates the mix.",
    "CCNet-filtered CommonCrawl 67% · C4 / GitHub / Wikipedia / Books / arXiv / StackExchange fill the rest",
    function (g) {
      var parts = [
        ["CommonCrawl", 67, C.teal], ["C4", 4.5, C.blue], ["GitHub", 4.5, C.blue],
        ["Wikipedia", 4.5, C.blue], ["Books", 4.5, C.blue], ["arXiv", 2.5, C.purple], ["StackX", 2, C.purple]
      ];
      var x = 60, total = 840, i;
      for (i = 0; i < parts.length; i++) {
        var w = parts[i][1] / 100 * total;
        S("rect", { x: x, y: 160, width: w, height: 54, fill: parts[i][2], opacity: 0.85 }, g);
        x += w;
      }
      S("rect", { x: 60, y: 160, width: total, height: 54, fill: "none", stroke: C.line }, g);
      TX(g, 60 + 67 / 100 * total / 2, 192, "CommonCrawl 67%", { "font-size": 15, "text-anchor": "middle", "font-weight": 700, fill: "#0e1217" });
      var notes = [["C4 · GitHub · Wikipedia", C.blue], ["Books · arXiv · StackExchange", C.purple]];
      for (i = 0; i < 2; i++) {
        S("rect", { x: 60 + i * 320, y: 245, width: 16, height: 16, rx: 4, fill: notes[i][1] }, g);
        TX(g, 86 + i * 320, 258, notes[i][0], { "font-size": 14, fill: C.sub });
      }
      TX(g, 60, 310, "BPE tokens · numbers split into digits · dedup + quality filters", { "font-size": 15, fill: C.dim });
      TX(g, 60, 345, "100% public — no proprietary feeds anywhere in the mixture", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "tokens total" },
        { x: 480, c: C.teal, label: "CommonCrawl share" },
        { x: 780, c: C.blue, label: "data sources" }
      ]);
      return { update: function (t) { ctr.set(["1.4T", "67%", fmt(7)]); } };
    });

  /* ============ scene 3 — architecture swaps ============ */
  step("Three 2023 swaps: RMSNorm pre-norm, RoPE positions inside attention, SwiGLU feed-forwards.",
    "one decoder layer repeated 32–80 times · no absolute position embeddings · attention weights never stored",
    function (g) {
      var rows = [
        ["RMSNorm", "pre-normalize every sub-layer input", C.teal],
        ["RoPE", "rotary position injected into q, k", C.blue],
        ["SwiGLU FFN", "hidden dim = (2/3) · 4d", C.purple]
      ];
      var i;
      for (i = 0; i < 3; i++) {
        S("rect", { x: 60, y: 130 + i * 76, width: 560, height: 60, rx: 8, fill: "#1a222c", stroke: rows[i][2] }, g);
        TX(g, 84, 156 + i * 76, rows[i][0], { "font-size": 17, "font-weight": 700, fill: rows[i][2] });
        TX(g, 84, 178 + i * 76, rows[i][1], { "font-size": 14, fill: C.dim });
      }
      S("rect", { x: 660, y: 130, width: 240, height: 212, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 780, 162, "dropped", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      TX(g, 780, 195, "absolute pos", { "font-size": 16, "text-anchor": "middle", fill: C.red });
      TX(g, 780, 218, "embeddings", { "font-size": 16, "text-anchor": "middle", fill: C.red });
      S("line", { x1: 700, y1: 205, x2: 860, y2: 205, stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 780, 260, "causal attention", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(g, 780, 284, "via xformers,", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      TX(g, 780, 306, "weights never stored", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      TX(g, 60, 375, "h = h + attn(rms(h)) → h = h + swiglu_ffn(rms(h))", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "layer swaps" },
        { x: 480, c: C.blue, label: "decoder layers (7B–65B)" },
        { x: 780, c: C.orange, label: "pos-embed types" }
      ]);
      return { update: function (t) { ctr.set([fmt(3), "32–80", "0"]); } };
    });

  /* ============ scene 4 — engineering the run ============ */
  step("Engineer the run: 2,048 A100s, only expensive activations stored, communication overlapped.",
    "LLaMA-65B trained in ~21 days on 2048 A100-80GB GPUs with sequence-parallel sharding",
    function (g) {
      var dots = [], i;
      for (i = 0; i < 2048; i++) {
        var x = 96 + (i % 128) * 6, y = 130 + Math.floor(i / 128) * 6;
        dots.push(S("circle", { cx: x, cy: y, r: 1.8, fill: C.teal, opacity: 0 }, g));
      }
      TX(g, 480, 262, "2,048 A100 GPUs · sequence parallelism · overlapped communication", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      S("rect", { x: 160, y: 290, width: 640, height: 50, rx: 8, fill: "#1a222c", stroke: C.orange }, g);
      TX(g, 480, 320, "store only the expensive activations — recompute the rest", { "font-size": 15, "text-anchor": "middle", fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "A100 GPUs" },
        { x: 480, c: C.orange, label: "65B training days" },
        { x: 780, c: C.blue, label: "model size" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), n = Math.floor(e * 2048);
          for (i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", i < n ? 0.9 : 0);
          ctr.set([fmt(2048), "~21", "65B"]);
        }
      };
    });

  /* ============ scene 5 — results ============ */
  step("13B beats GPT-3 175B on most benchmarks; 65B rivals PaLM-540B.",
    "zero-shot · LLaMA 65B wins HellaSwag and OBQA; MMLU honestly lost — blamed on 177GB of books",
    function (g) {
      var groups = [
        ["HellaSwag", [["GPT-3 175B", 78.9, C.grey], ["PaLM 540B", 83.4, C.blue], ["LLaMA 65B", 84.2, C.teal]]],
        ["OBQA", [["GPT-3 175B", 57.6, C.grey], ["PaLM 540B", 53.4, C.blue], ["LLaMA 65B", 60.2, C.teal]]]
      ];
      var bars = [], labs = [], i, j, k = 0;
      for (i = 0; i < 2; i++) {
        TX(g, 40, 152 + i * 130, groups[i][0], { "font-size": 16, "font-weight": 700, fill: C.sub });
        for (j = 0; j < 3; j++) {
          bars.push(S("rect", { x: 260, y: 136 + i * 130 + j * 32, width: 0, height: 18, rx: 4, fill: groups[i][1][j][2] }, g));
          labs.push(TX(g, 266, 150 + i * 130 + j * 32, "", { "font-size": 14, "font-weight": 700, fill: groups[i][1][j][2], opacity: 0 }));
          labs[k].setAttribute("data-v", groups[i][1][j][1]);
          k++;
        }
      }
      S("rect", { x: 620, y: 140, width: 280, height: 100, rx: 10, fill: "#1a222c", stroke: C.orange }, g);
      TX(g, 760, 178, "13B > GPT-3 175B", { "font-size": 19, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      TX(g, 760, 208, "on most zero-shot benchmarks", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      S("rect", { x: 620, y: 260, width: 280, height: 80, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 760, 292, "weights released", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(g, 760, 318, "open LLM research took off", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      var legend = [["GPT-3 175B", C.grey], ["PaLM 540B", C.blue], ["LLaMA 65B", C.teal]];
      for (i = 0; i < 3; i++) {
        S("rect", { x: 40 + i * 190, y: 372, width: 14, height: 14, rx: 3, fill: legend[i][1] }, g);
        TX(g, 62 + i * 190, 384, legend[i][0], { "font-size": 14, fill: C.sub });
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "LLaMA HellaSwag" },
        { x: 480, c: C.orange, label: "public tokens" },
        { x: 780, c: C.blue, label: "params vs GPT-3" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < bars.length; i++) {
            var v = parseFloat(labs[i].getAttribute("data-v"));
            var w = (v - 45) * 7 * clamp(e * 8 - i, 0, 1);
            bars[i].setAttribute("width", Math.max(w, 0));
            labs[i].textContent = v.toFixed(1);
            labs[i].setAttribute("x", 266 + Math.max(w, 0) + 6);
            labs[i].setAttribute("opacity", clamp(e * 8 - i - 0.4, 0, 1));
          }
          ctr.set(["84.2", "1.4T", "13 vs 175"]);
        }
      };
    });

  /* ============ mount ============ */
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
    TX(svg, 40, 54, "How LLaMA changed the budget", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Train smaller models on far more tokens \u2014 inference cost, not training cost, is what deployment pays forever.", { "font-size": 17, fill: C.sub });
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