/* Retrieval & RAG (dense retrieval) — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-rag-retrieval.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  var MONO = "ui-monospace,SFMono-Regular,Menlo,monospace";

  /* ---------- scene 1 — cosine ranking with real toy numbers ---------- */
  step("Scene 1 — rank passages by cosine similarity: the bars are the exact toy numbers from the page.",
    "cos = dot(q, d) / (|q| · |d|) — direction agreement, not word overlap.",
    function (g) {
      TX(g, 60, 140, "q = [0.6, 0.8, 0.0]   (question: \"why do cats purr?\")", { "font-size": 16, "font-family": MONO, fill: C.ink });
      var rows = [
        { l: "d1  \"cats purr\"", s: 0.9895, c: C.teal, tag: "★ top-1" },
        { l: "d3  \"dogs bark\"", s: 0.7581, c: C.orange, tag: "" },
        { l: "d2  \"bonds\"", s: 0.1103, c: C.grey, tag: "" }
      ];
      var bars = [], scores = [], tags = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 168 + i * 62;
        TX(g, 60, y + 20, rows[i].l, { "font-size": 15, "font-family": MONO, fill: C.sub });
        S("rect", { x: 330, y: y, width: 430, height: 28, rx: 5, fill: C.line }, g);
        bars.push(S("rect", { x: 330, y: y, width: 0, height: 28, rx: 5, fill: rows[i].c, opacity: 0.9 }, g));
        scores.push(TX(g, 910, y + 20, rows[i].s.toFixed(4), {
          "font-size": 16, "font-family": MONO, "font-weight": 700, fill: rows[i].c,
          "text-anchor": "end", opacity: 0
        }));
        if (rows[i].tag) {
          tags.push(TX(g, 910, y - 6, rows[i].tag, {
            "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "end", opacity: 0
          }));
        }
      }
      var note = TX(g, 60, 366, "d1: dot = 1.02, |d1| = 1.0308  →  1.02 / 1.0308 = 0.9895", {
        "font-size": 15, "font-family": MONO, fill: C.dim, opacity: 0
      });
      var counters = makeCounters(g, [
        { x: 180, c: C.teal, label: "cos(q, d1) — top-1", fs: 32 },
        { x: 480, c: C.orange, label: "cos(q, d3)", fs: 32 },
        { x: 780, c: C.sub, label: "cos(q, d2) — irrelevant", fs: 32 }
      ]);
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.8, 0, 1));
          for (var i = 0; i < bars.length; i++) {
            bars[i].setAttribute("width", (430 * rows[i].s * p).toFixed(1));
            bars[i].setAttribute("opacity", clamp(t * 5, 0, 1));
            scores[i].setAttribute("opacity", clamp((t - 0.3 - i * 0.12) * 6, 0, 1));
          }
          for (var j = 0; j < tags.length; j++) tags[j].setAttribute("opacity", clamp((t - 0.7) * 6, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.8) * 6, 0, 1));
          counters.set(["0.9895", "0.7581", "0.1103"]);
        }
      };
    });

  /* ---------- scene 2 — BM25 dies on a paraphrase, dense survives ---------- */
  step("Scene 2 — paraphrase battle: same question reworded; keywords find nothing, meaning still finds d1.",
    "BM25 needs shared words; a dense encoder needs shared meaning.",
    function (g) {
      /* left panel — BM25 */
      S("rect", { x: 60, y: 124, width: 390, height: 248, rx: 10, fill: "#131a22", stroke: C.line }, g);
      TX(g, 80, 154, "BM25 — keyword overlap", { "font-size": 16, "font-weight": 800, fill: C.orange });
      TX(g, 80, 180, "Q: How do felines make sound?", { "font-size": 14, "font-family": MONO, fill: C.ink });
      var qtok = ["felines", "make", "sound"], i;
      for (i = 0; i < qtok.length; i++) {
        S("rect", { x: 80 + i * 118, y: 192, width: 106, height: 26, rx: 5, fill: "none", stroke: C.orange }, g);
        TX(g, 133 + i * 118, 210, qtok[i], { "font-size": 13, "font-family": MONO, "text-anchor": "middle", fill: C.orange });
      }
      TX(g, 80, 244, "d1: Cats purr by vibrating…", { "font-size": 14, "font-family": MONO, fill: C.sub });
      var dtok = ["cats", "purr", "vibrating", "vocal", "folds"];
      for (i = 0; i < dtok.length; i++) {
        var dx = 80 + (i % 3) * 118, dy = 254 + Math.floor(i / 3) * 32;
        S("rect", { x: dx, y: dy, width: 106, height: 26, rx: 5, fill: "none", stroke: C.grey }, g);
        TX(g, dx + 53, dy + 18, dtok[i], { "font-size": 13, "font-family": MONO, "text-anchor": "middle", fill: C.sub });
      }
      var ov = TX(g, 80, 336, "shared words: 0   →   BM25 = 0", {
        "font-size": 16, "font-family": MONO, "font-weight": 700, fill: C.red, opacity: 0
      });
      /* right panel — dense */
      S("rect", { x: 510, y: 124, width: 390, height: 248, rx: 10, fill: "#131a22", stroke: C.line }, g);
      TX(g, 530, 154, "Dense — meaning in vectors", { "font-size": 16, "font-weight": 800, fill: C.teal });
      TX(g, 530, 186, "\"How do felines make sound?\"", { "font-size": 14, "font-family": MONO, fill: C.ink });
      TX(g, 530, 212, "\"Cats purr by vibrating…\"", { "font-size": 14, "font-family": MONO, fill: C.sub });
      var ln1 = S("line", { x1: 640, y1: 194, x2: 705, y2: 268, stroke: C.dim, "stroke-width": 1.5 }, g);
      var ln2 = S("line", { x1: 660, y1: 218, x2: 705, y2: 268, stroke: C.dim, "stroke-width": 1.5 }, g);
      var dotm = S("circle", { cx: 705, cy: 272, r: 9, fill: C.teal, opacity: 0 }, g);
      var rg = TX(g, 530, 306, "same region of the space", { "font-size": 14, fill: C.sub, opacity: 0 });
      var still = TX(g, 530, 336, "→ still retrieved: d1 (top-1)", {
        "font-size": 16, "font-family": MONO, "font-weight": 700, fill: C.teal, opacity: 0
      });
      TX(g, 480, 254, "VS", { "font-size": 18, "font-weight": 800, "text-anchor": "middle", fill: C.dim });
      var counters = makeCounters(g, [
        { x: 180, c: C.red, label: "BM25 score (0 shared words)", fs: 32 },
        { x: 480, c: C.orange, label: "shared query terms", fs: 32 },
        { x: 780, c: C.teal, label: "dense still finds d1", fs: 28 }
      ]);
      return {
        update: function (t) {
          ov.setAttribute("opacity", clamp((t - 0.45) * 6, 0, 1));
          dotm.setAttribute("opacity", clamp((t - 0.5) * 6, 0, 1));
          ln1.setAttribute("opacity", clamp((t - 0.35) * 6, 0, 1));
          ln2.setAttribute("opacity", clamp((t - 0.4) * 6, 0, 1));
          rg.setAttribute("opacity", clamp((t - 0.6) * 6, 0, 1));
          still.setAttribute("opacity", clamp((t - 0.72) * 6, 0, 1));
          counters.set(["0", "0", "✓ d1"]);
        }
      };
    });

  /* ---------- scene 3 — the retrieve-then-generate pipeline ---------- */
  step("Scene 3 — the RAG pipeline: score everything once, keep top-2, and hand one packed prompt to the LM.",
    "The retriever picks the evidence; the LM only has to read it well.",
    function (g) {
      var boxes = [
        { x: 40, t: "question + corpus", c: C.blue, lines: ["Q: why do cats purr?", "10,000 passages"] },
        { x: 270, t: "embed + score", c: C.purple, lines: ["v[d] cached offline", "cos over all d"] },
        { x: 500, t: "rank, keep top-2", c: C.orange, lines: ["d1  0.99  ✓", "d3  0.76  ✓", "d2  0.11  ✗"] },
        { x: 720, t: "one prompt → answer", c: C.teal, lines: ["Q + d1 + d3", "→ grounded answer"] }
      ];
      var gs = [], i;
      for (i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        var gb = S("g", { opacity: 0 }, g);
        gs.push(gb);
        S("rect", { x: b.x, y: 160, width: 200, height: 150, rx: 10, fill: "#131a22", stroke: b.c, "stroke-width": 1.5 }, gb);
        TX(gb, b.x + 100, 188, b.t, { "font-size": 14, "font-weight": 800, "text-anchor": "middle", fill: b.c });
        for (var j = 0; j < b.lines.length; j++) {
          TX(gb, b.x + 100, 218 + j * 28, b.lines[j], {
            "font-size": 14, "font-family": MONO, "text-anchor": "middle",
            fill: j === 2 ? C.dim : C.ink
          });
        }
        if (i < 3) {
          S("line", { x1: b.x + 204, y1: 235, x2: b.x + 226, y2: 235, stroke: C.dim, "stroke-width": 2 }, gb);
          S("path", { d: "M " + (b.x + 226) + " 230 L " + (b.x + 236) + " 235 L " + (b.x + 226) + " 240 Z", fill: C.dim }, gb);
        }
      }
      var note = TX(g, 480, 356, "retrieval is cheap: embeddings are precomputed, only the query is new", {
        "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0
      });
      var counters = makeCounters(g, [
        { x: 180, c: C.blue, label: "passages scored per query", fs: 32 },
        { x: 480, c: C.orange, label: "survive top-k", fs: 32 },
        { x: 780, c: C.teal, label: "final grounded answer", fs: 32 }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < gs.length; i++) {
            gs[i].setAttribute("opacity", clamp((t - i * 0.2) * 5, 0, 1));
          }
          note.setAttribute("opacity", clamp((t - 0.82) * 6, 0, 1));
          counters.set(["10,000", "2", "1"]);
        }
      };
    });

  /* ---------- scene 4 — parametric vs non-parametric knowledge ---------- */
  step("Scene 4 — why not just retrain? Frozen weights vs a library you can revise overnight.",
    "RAG = frozen parameters + an index that updates without touching the model.",
    function (g) {
      S("rect", { x: 60, y: 124, width: 390, height: 240, rx: 10, fill: "#131a22", stroke: C.line }, g);
      TX(g, 80, 154, "Parametric memory — weights", { "font-size": 16, "font-weight": 800, fill: C.blue });
      S("rect", { x: 80, y: 172, width: 350, height: 52, rx: 8, fill: C.line }, g);
      TX(g, 255, 204, "LM weights  ·  frozen after training", {
        "font-size": 15, "text-anchor": "middle", "font-family": MONO, fill: C.ink
      });
      TX(g, 80, 258, "knowledge cutoff baked in: 2023", { "font-size": 15, "font-family": MONO, fill: C.red });
      TX(g, 80, 288, "new facts require retraining", { "font-size": 15, fill: C.sub });
      TX(g, 80, 318, "answers can drift into hallucination", { "font-size": 15, fill: C.sub });
      S("rect", { x: 510, y: 124, width: 390, height: 240, rx: 10, fill: "#131a22", stroke: C.line }, g);
      TX(g, 530, 154, "Non-parametric — the index", { "font-size": 16, "font-weight": 800, fill: C.teal });
      S("rect", { x: 530, y: 172, width: 350, height: 52, rx: 8, fill: "#12352c", stroke: C.teal }, g);
      TX(g, 705, 204, "passage store  ·  2026 docs  ✓", {
        "font-size": 15, "text-anchor": "middle", "font-family": MONO, fill: C.teal
      });
      var add = TX(g, 530, 258, "+ new document: embed, insert, done", {
        "font-size": 15, "font-family": MONO, fill: C.ink, opacity: 0
      });
      TX(g, 530, 288, "update = rebuild index, not the model", { "font-size": 15, fill: C.sub });
      TX(g, 530, 318, "answers cite a retrievable source", { "font-size": 15, fill: C.sub });
      TX(g, 480, 250, "⇄", { "font-size": 26, "text-anchor": "middle", fill: C.dim });
      var note = TX(g, 480, 392, "frozen weights + a library you can revise overnight", {
        "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0
      });
      var counters = makeCounters(g, [
        { x: 180, c: C.blue, label: "weights after training", fs: 28 },
        { x: 480, c: C.teal, label: "index, updatable anytime", fs: 28 },
        { x: 780, c: C.orange, label: "cost of adding a fact", fs: 28 }
      ]);
      return {
        update: function (t) {
          add.setAttribute("opacity", clamp((t - 0.4) * 6, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.65) * 6, 0, 1));
          counters.set(["frozen", "live", "no retrain"]);
        }
      };
    });

  /* ---------- timing + mount ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Retrieval & RAG: answer with evidence", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Search as geometry: the nearest passages go into the prompt, and the LM answers from them.", { "font-size": 17, fill: C.sub });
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