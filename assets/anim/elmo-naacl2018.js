/* ELMo — Deep Contextualized Word Representations (NAACL 2018).
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/elmo-naacl2018.js"></script>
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

  /* ---------- palette (same family as the wav2vec2 animation) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", grey: "#3d4956"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* shared counter strip near the bottom */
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

  /* ============ scene 1 — the problem: one vector for every "play" ============ */
  step("Static embeddings: 'play' gets ONE vector, no matter the sentence.",
    "GloVe/word2vec: one fixed vector per word type — baseball 'play' and theater 'play' collapse",
    function (g) {
      /* two sentence lines with 'play' highlighted */
      var S1 = "Kieffer hit a spectacular ", S2 = "she was signed to do a Broadway ";
      var rows = [
        { y: 170, head: S1, note: "baseball game" },
        { y: 240, head: S2, note: "theater show" }
      ];
      var marks = [], i, r;
      for (i = 0; i < rows.length; i++) {
        r = rows[i];
        TX(g, 60, r.y, r.head, { "font-size": 22, fill: C.ink, "font-family": "Georgia,serif" });
        var wHead = r.head.length * 11.0;
        marks.push(S("rect", { x: 64 + wHead, y: r.y - 24, width: 56, height: 34, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 2 }, g));
        TX(g, 64 + wHead, r.y, "play", { "font-size": 22, fill: C.orange, "font-family": "Georgia,serif", "font-weight": 700 });
        TX(g, 640, r.y, r.note, { "font-size": 16, fill: C.dim });
        /* arrow from highlighted word down to the single vector */
        S("path", {
          d: "M" + (60 + wHead + 20) + " " + (r.y + 14) + " Q480 " + (r.y + 70) + " 480 320",
          fill: "none", stroke: C.grey, "stroke-width": 1.6, "stroke-dasharray": "5 4"
        }, g);
      }
      /* the one vector */
      var box = S("rect", { x: 445, y: 322, width: 70, height: 70, rx: 10, fill: C.grey, stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 480, 363, "v", { "font-size": 30, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 545, 352, "the same numbers in both sentences", { "font-size": 17, fill: C.red });
      TX(g, 545, 378, "'river bank' and 'bank account' have the same problem", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "vector shared by both 'play's" },
        { x: 480, c: C.orange, label: "meanings in the two sentences" },
        { x: 780, c: C.blue, label: "fix" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          box.setAttribute("opacity", 0.4 + 0.6 * e);
          ctr.set([String(e > 0.6 ? 1 : 0), fmt(2), "context"]);
        }
      };
    });

  /* ============ scene 2 — pre-train a biLM ============ */
  step("Pre-train a bidirectional LSTM on 1 billion words — no labels.",
    "1B Word Benchmark (~30M sentences), 10 epochs; 2 biLSTM layers × 4096 units; char CNN input",
    function (g) {
      var toks = ["they", "sat", "on", "the", "river", "bank", "."], i;
      var x0 = 90, pitch = 112, y = 356;
      for (i = 0; i < toks.length; i++) {
        S("rect", { x: x0 + i * pitch, y: y, width: 92, height: 40, rx: 8, fill: "#1a222c", stroke: C.line }, g);
        TX(g, x0 + i * pitch + 46, y + 26, toks[i], { "font-size": 18, fill: C.ink, "text-anchor": "middle" });
        if (i < toks.length - 1)
          S("path", { d: "M" + (x0 + i * pitch + 94) + " " + (y + 20) + " h14", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g);
      }
      TX(g, 90, 332, "tokens (each from a char CNN over letters — unseen words still work)", { "font-size": 15, fill: C.dim });
      /* two LSTM blocks */
      function block(yTop, label, color) {
        S("rect", { x: 200, y: yTop, width: 560, height: 64, rx: 10, fill: "#141b23", stroke: color, "stroke-width": 2 }, g);
        TX(g, 480, yTop + 40, label, { "font-size": 19, fill: color, "text-anchor": "middle", "font-weight": 700 });
        /* bidirectional arrows */
        S("path", { d: "M230 " + (yTop + 20) + " h500 m-500 0 l10 -6 m-10 6 l10 6", stroke: color, "stroke-width": 1.6, fill: "none" }, g);
        S("path", { d: "M730 " + (yTop + 48) + " h-500 m500 0 l-10 -6 m10 6 l-10 6", stroke: color, "stroke-width": 1.6, fill: "none" }, g);
      }
      block(240, "biLSTM layer 1 — 4096 units, reads ← and →", C.teal);
      block(130, "biLSTM layer 2 — 4096 units (+ residual from layer 1)", C.violet);
      /* vertical arrows tokens -> blocks */
      for (i = 0; i < toks.length; i++)
        S("path", { d: "M" + (x0 + i * pitch + 46) + " " + (y - 4) + " V308", stroke: C.grey, "stroke-width": 1.4, fill: "none" }, g);
      S("path", { d: "M480 236 V200 m-6 10 l6 -10 l6 10", stroke: C.grey, "stroke-width": 1.4, fill: "none" }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "unlabeled pre-training words" },
        { x: 480, c: C.teal, label: "biLSTM units per layer" },
        { x: 780, c: C.blue, label: "pre-training perplexity" }
      ]);
      return {
        update: function (t) {
          ctr.set([fmt(1000000000), fmt(4096), "39.7"]);
        }
      };
    });

  /* ============ scene 3 — every word keeps 3 internal vectors ============ */
  step("Keep ALL internal layers: 3 vectors per word, not just the top one.",
    "h⁰ = char-CNN token vector · h¹, h² = biLSTM layer outputs — the paper's 'deep' idea",
    function (g) {
      var toks = ["they", "sat", "on", "the", "river", "bank", "."], i;
      var x0 = 100, pitch = 110, colors = [C.grey, C.teal, C.violet];
      var names = ["h⁰ token", "h¹ layer 1", "h² layer 2"];
      var cells = [];
      for (i = 0; i < toks.length; i++) {
        TX(g, x0 + i * pitch + 45, 128, toks[i], { "font-size": 18, fill: C.ink, "text-anchor": "middle" });
        for (var L = 0; L < 3; L++) {
          var yy = 160 + (2 - L) * 66;
          cells.push(S("rect", {
            x: x0 + i * pitch, y: yy, width: 90, height: 50, rx: 8,
            fill: colors[L], opacity: 0
          }, g));
          TX(g, x0 + i * pitch + 45, yy + 31, names[L], { "font-size": 14, fill: "#0e1217", "text-anchor": "middle", "font-weight": 700, opacity: 0 }).setAttribute("class", "lbl");
        }
      }
      /* legend */
      var lx = 220, j;
      for (j = 0; j < 3; j++) {
        S("rect", { x: lx, y: 392, width: 15, height: 15, rx: 3, fill: colors[j] }, g);
        var t2 = TX(g, lx + 22, 405, ["h⁰: which word (no context)", "h¹: syntax-like", "h²: meaning"][j], { "font-size": 15 });
        lx += 240;
      }
      TX(g, 100, 148, "layer 2 on top, layer 0 at the bottom — same column = same word", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "vectors kept per word" },
        { x: 480, c: C.violet, label: "biLSTM layers" },
        { x: 780, c: C.orange, label: "LSTM units (h¹, h²)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), labels = g.querySelectorAll(".lbl"), k;
          for (k = 0; k < cells.length; k++)
            cells[k].setAttribute("opacity", 0.85 * clamp(e * cells.length - k, 0, 1));
          for (k = 0; k < labels.length; k++)
            labels[k].setAttribute("opacity", clamp(e * cells.length - k, 0, 1));
          ctr.set([fmt(3), fmt(2), fmt(4096)]);
        }
      };
    });

  /* ============ scene 4 — the task learns softmax weights over layers ============ */
  step("The task itself learns how to weight the three layers (softmax).",
    "h = γ · Σᵢ sᵢ·hᵢ — toy scores 2, 1, 0 give weights 0.67 / 0.24 / 0.09",
    function (g) {
      var layers = [
        { y: 150, name: "h² (top layer)", score: "e² = 7.39", w: 0.67, c: C.violet },
        { y: 236, name: "h¹ (layer 1)", score: "e¹ = 2.72", w: 0.24, c: C.teal },
        { y: 322, name: "h⁰ (token CNN)", score: "e⁰ = 1.00", w: 0.09, c: C.grey }
      ];
      var bars = [], i, L;
      for (i = 0; i < layers.length; i++) {
        L = layers[i];
        S("rect", { x: 80, y: L.y, width: 64, height: 64, rx: 10, fill: L.c, opacity: 0.9 }, g);
        TX(g, 160, L.y + 26, L.name, { "font-size": 18, fill: C.ink, "font-weight": 700 });
        TX(g, 160, L.y + 50, L.score, { "font-size": 14, fill: C.dim });
        bars.push(S("rect", { x: 470, y: L.y + 14, width: 0, height: 36, rx: 6, fill: L.c }, g));
        TX(g, 880, L.y + 40, "", { "font-size": 24, fill: L.c === C.grey ? C.sub : L.c, "text-anchor": "end", "font-weight": 800, "class": "wl" });
      }
      TX(g, 160, 118, "softmax over raw scores (2, 1, 0):", { "font-size": 15, fill: C.dim });
      TX(g, 470, 128, "learned weight sᵢ", { "font-size": 15, fill: C.dim });
      var fin = S("rect", { x: 420, y: 408, width: 130, height: 46, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 485, 437, "h ELMo", { "font-size": 19, fill: C.blue, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 580, 428, "one 1024-d vector fed to the task model", { "font-size": 16, fill: C.sub });
      TX(g, 580, 450, "(a weighted sum of the layers, times a task-specific scalar γ)", { "font-size": 14, fill: C.dim });
      var wls = g.querySelectorAll(".wl");
      return {
        update: function (t) {
          var e = ease(t), j;
          for (j = 0; j < bars.length; j++) bars[j].setAttribute("width", (layers[j].w * 380 * e).toFixed(1));
          var txt = ["0.67", "0.24", "0.09"];
          for (j = 0; j < wls.length; j++) wls[j].textContent = e > 0.5 ? txt[j] : "";
          fin.setAttribute("opacity", 0.3 + 0.7 * e);
        }
      };
    });

  /* ============ scene 5 — payoff: two sentences, two vectors for "play" ============ */
  step("Payoff: the same word gets a different vector in each sentence.",
    "Both directions of context feed every token — 'play' in baseball ≠ 'play' in theater",
    function (g) {
      var rows = [
        { y: 168, words: ["Kieffer", "hit", "a", "spectacular", "play", "on", "the", "grounder"], hi: 4, c: C.teal, note: "sport" },
        { y: 300, words: ["she", "was", "signed", "to", "play", "on", "Broadway"], hi: 4, c: C.orange, note: "theater" }
      ];
      var vecs = [], i, r, k;
      for (i = 0; i < rows.length; i++) {
        r = rows[i];
        for (k = 0; k < r.words.length; k++) {
          var hot = k === r.hi;
          TX(g, 70 + k * 66, r.y, r.words[k], {
            "font-size": 20, fill: hot ? r.c : C.ink, "font-weight": hot ? 800 : 400,
            "font-family": "Georgia,serif"
          });
        }
        /* mini biLM under each sentence */
        S("rect", { x: 70, y: r.y + 18, width: 470, height: 34, rx: 8, fill: "#141b23", stroke: r.c, "stroke-width": 1.5 }, g);
        TX(g, 305, r.y + 40, "biLM reads ← and →", { "font-size": 15, fill: r.c, "text-anchor": "middle" });
        var v = S("rect", { x: 640, y: r.y - 6, width: 120, height: 56, rx: 10, fill: r.c, opacity: 0 }, g);
        vecs.push(v);
        S("path", { d: "M548 " + (r.y + 35) + " H632 m-10 -7 l10 7 l-10 7", stroke: r.c, "stroke-width": 1.6, fill: "none" }, g);
        TX(g, 776, r.y + 16, "ELMo('play')", { "font-size": 16, fill: r.c, "font-weight": 700 });
        TX(g, 776, r.y + 40, r.note + " sense", { "font-size": 14, fill: C.dim });
      }
      S("path", { d: "M700 216 Q700 258 700 292 m-6 -9 l6 9 l6 -9", stroke: C.red, "stroke-width": 1.6, fill: "none", "stroke-dasharray": "5 4" }, g);
      TX(g, 716, 262, "≠", { "font-size": 30, fill: C.red, "font-weight": 800 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "vector for the baseball 'play'" },
        { x: 480, c: C.orange, label: "vector for the theater 'play'" },
        { x: 780, c: C.blue, label: "shared word type" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), j;
          for (j = 0; j < vecs.length; j++) vecs[j].setAttribute("opacity", clamp(e * 2 - j, 0, 1) * 0.9);
          ctr.set(["≠", "≠", fmt(1)]);
        }
      };
    });

  /* ============ scene 6 — headline: new state of the art on six tasks ============ */
  step("Result: ELMo boosts six very different NLP tasks to new state of the art.",
    "Table 1 — baseline (grey) vs baseline + ELMo (teal); bar length starts at 50, not 0",
    function (g) {
      var data = [
        { t: "SQuAD (F1)", b: 81.1, e: 85.8, p: "prev 84.4" },
        { t: "SNLI (acc.)", b: 88.0, e: 88.7, p: "prev 88.6" },
        { t: "SRL (F1)", b: 81.4, e: 84.6, p: "prev 81.7" },
        { t: "Coref (avg F1)", b: 67.2, e: 70.4, p: "prev 67.2" },
        { t: "NER (F1)", b: 90.15, e: 92.22, p: "prev 91.93" },
        { t: "SST-5 (acc.)", b: 51.4, e: 54.7, p: "prev 53.7" }
      ];
      var px = function (v) { return (v - 50) / 45 * 540; };
      var x0 = 250, y0 = 132, pitch = 56, bars = [], vals = [], i, d;
      S("line", { x1: x0, y1: 112, x2: x0, y2: y0 + 5 * pitch + 40, stroke: C.line, "stroke-width": 1 }, g);
      for (i = 0; i < data.length; i++) {
        d = data[i];
        TX(g, 60, y0 + i * pitch + 26, d.t, { "font-size": 16, fill: C.ink, "font-weight": 600 });
        TX(g, 60, y0 + i * pitch + 46, d.p, { "font-size": 13, fill: C.dim });
        bars.push(S("rect", { x: x0, y: y0 + i * pitch, width: 0, height: 15, rx: 3, fill: C.grey }, g));
        bars.push(S("rect", { x: x0, y: y0 + i * pitch + 19, width: 0, height: 15, rx: 3, fill: C.teal }, g));
        var vb = TX(g, x0 + px(d.b) + 8, y0 + i * pitch + 12, "", { "font-size": 13, fill: C.sub });
        var ve = TX(g, x0 + px(d.e) + 8, y0 + i * pitch + 31, "", { "font-size": 13, fill: C.teal, "font-weight": 700 });
        vals.push({ b: vb, e: ve, d: d });
        TX(g, 920, y0 + i * pitch + 26, "+" + (Math.round((d.e - d.b) * 100) / 100),
          { "font-size": 16, fill: C.orange, "text-anchor": "end", "font-weight": 700 });
      }
      return {
        update: function (t) {
          var e = ease(t), j;
          for (j = 0; j < bars.length; j += 2) {
            bars[j].setAttribute("width", (px(data[j / 2].b) * e).toFixed(1));
            bars[j + 1].setAttribute("width", (px(data[j / 2].e) * e).toFixed(1));
          }
          for (j = 0; j < vals.length; j++) {
            if (e > 0.85) { vals[j].b.textContent = String(vals[j].d.b); vals[j].e.textContent = String(vals[j].d.e); }
            else { vals[j].b.textContent = ""; vals[j].e.textContent = ""; }
          }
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
    TX(svg, 40, 54, "How ELMo makes words contextual", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One vector per word collapses meanings — ELMo keeps every layer, task-weighted.",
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