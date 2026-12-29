/* Language modeling — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-speculative-decoding.js"></script>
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



  /* ============ scene 1 — the task: predict the next token ============ */
  step("The whole task: read the prefix, spread probability over the next token. Here 'i am' splits 50/50.",
    "one token at a time, forever",
    function (g) {
      TX(g, 40, 118, "A language model answers one question at every position: what comes next?", { "font-size": 16 });
      var sp = S("g", { opacity: 0 }, g);
      S("rect", { x: 90, y: 190, width: 180, height: 56, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, sp);
      TX(sp, 118, 226, "<s>  i  am", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(sp, 148, 270, "prefix", { "font-size": 12.5, fill: C.dim });
      S("line", { x1: 278, y1: 218, x2: 342, y2: 218, stroke: C.dim, "stroke-width": 2 }, sp);
      S("path", { d: "M 342 212 L 354 218 L 342 224 Z", fill: C.dim }, sp);
      S("rect", { x: 362, y: 190, width: 116, height: 56, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, sp);
      TX(sp, 384, 226, "next ?", { "font-size": 18, "font-weight": 700, fill: C.orange });
      S("line", { x1: 486, y1: 218, x2: 550, y2: 218, stroke: C.dim, "stroke-width": 2 }, sp);
      S("path", { d: "M 550 212 L 562 218 L 550 224 Z", fill: C.dim }, sp);
      TX(sp, 590, 210, "happy", { "font-size": 15, fill: C.ink });
      S("rect", { x: 660, y: 194, width: 150, height: 20, rx: 4, fill: C.teal }, sp);
      TX(sp, 820, 210, "0.5", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(sp, 590, 250, "sad", { "font-size": 15, fill: C.ink });
      S("rect", { x: 660, y: 234, width: 150, height: 20, rx: 4, fill: C.blue }, sp);
      TX(sp, 820, 250, "0.5", { "font-size": 15, "font-weight": 700, fill: C.blue });
      TX(sp, 590, 300, "unsure step: loss = −ln(0.5) = 0.693", { "font-size": 15, "font-weight": 700, fill: C.orange });
      var note = TX(g, 40, 372, "Every LLM is trained on exactly this question — over and over, on every position.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "candidates after 'i am'", c: C.blue, x: 260 },
        { label: "probability each", c: C.teal, x: 500 },
        { label: "loss on an unsure step", c: C.orange, x: 740 }
      ]);
      cnt.set(["2", "0.50", "0.693"]);
      return {
        update: function (t) {
          sp.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.6) * 4, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 2 — the corpus: count bigrams ============ */
  step("The toy corpus is two sentences. After 'am' both happy and sad occur once — probability 1/2 each.",
    "a bigram model is a count table",
    function (g) {
      TX(g, 40, 118, "Bigram modeling needs no learning: count how often each word follows each word.", { "font-size": 16 });
      var sp = S("g", { opacity: 0 }, g);
      var toks1 = ["<s>", "i", "am", "happy", "</s>"];
      var toks2 = ["<s>", "i", "am", "sad", "</s>"];
      for (var i = 0; i < 5; i++) {
        var x = 90 + i * 78;
        var hl1 = i === 2 ? C.teal : (i === 3 ? C.teal : C.line);
        var hl2 = i === 2 ? C.teal : (i === 3 ? C.blue : C.line);
        S("rect", { x: x, y: 176, width: 64, height: 40, rx: 8, fill: "none", stroke: hl1, "stroke-width": i === 2 || i === 3 ? 2 : 1.2 }, sp);
        TX(sp, x + 32, 202, toks1[i], { "font-size": 15, fill: i === 2 || i === 3 ? C.teal : C.sub, "text-anchor": "middle", "font-weight": i === 2 || i === 3 ? 700 : 400 });
        S("rect", { x: x, y: 240, width: 64, height: 40, rx: 8, fill: "none", stroke: hl2, "stroke-width": i === 2 || i === 3 ? 2 : 1.2 }, sp);
        TX(sp, x + 32, 266, toks2[i], { "font-size": 15, fill: i === 2 ? C.teal : (i === 3 ? C.blue : C.sub), "text-anchor": "middle", "font-weight": i === 2 || i === 3 ? 700 : 400 });
      }
      TX(sp, 478, 202, "sentence 1", { "font-size": 12.5, fill: C.dim });
      TX(sp, 478, 266, "sentence 2", { "font-size": 12.5, fill: C.dim });
      var rp = S("g", { opacity: 0 }, g);
      TX(rp, 560, 190, "counts from the corpus:", { "font-size": 13, fill: C.dim });
      TX(rp, 560, 220, "(am, happy) = 1", { "font-size": 15, fill: C.sub });
      TX(rp, 560, 246, "(am, sad) = 1", { "font-size": 15, fill: C.sub });
      TX(rp, 560, 272, "context total: C(am) = 2", { "font-size": 15, fill: C.sub });
      TX(rp, 560, 308, "P(happy | am) = 1 / 2 = 0.5", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var note = TX(g, 40, 372, "The whole model is a count table — memory of the corpus, nothing more.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "transitions", c: C.blue, x: 260 },
        { label: "certain (P = 1)", c: C.teal, x: 500 },
        { label: "split 50/50", c: C.orange, x: 740 }
      ]);
      cnt.set(["8", "6", "2"]);
      return {
        update: function (t) {
          sp.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
          rp.setAttribute("opacity", ease(clamp((t - 0.4) * 3, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.75) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 3 — score every transition in log space ============ */
  step("Score all 8 transitions: 6 are certain (loss 0), 2 cost 0.693 each. Mean negative log-likelihood = 0.173.",
    "logs turn products into sums",
    function (g) {
      TX(g, 40, 118, "Every transition gets a loss of −ln P. Average them — that average is the model's score.", { "font-size": 16 });
      var cells = [
        ["<s> → i", "0", 0], ["i → am", "0", 0], ["am → happy", "0.693", 1], ["happy → </s>", "0", 0],
        ["<s> → i", "0", 0], ["i → am", "0", 0], ["am → sad", "0.693", 1], ["sad → </s>", "0", 0]
      ];
      var sp = S("g", { opacity: 0 }, g);
      for (var i = 0; i < 8; i++) {
        var c = i % 4, r = Math.floor(i / 4);
        var x = 90 + c * 118, y = 170 + r * 84;
        S("rect", { x: x, y: y, width: 104, height: 64, rx: 8, fill: "none", stroke: cells[i][2] ? C.red : C.line, "stroke-width": cells[i][2] ? 2 : 1.2 }, sp);
        TX(sp, x + 52, y + 24, cells[i][0], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        TX(sp, x + 52, y + 50, cells[i][1], { "font-size": 16, "font-weight": 700, fill: cells[i][2] ? C.red : C.teal, "text-anchor": "middle" });
      }
      TX(sp, 90, 330, "loss per transition (−ln P):", { "font-size": 12.5, fill: C.dim });
      var rp = S("g", { opacity: 0 }, g);
      TX(rp, 590, 196, "mean negative log-likelihood:", { "font-size": 13, fill: C.dim });
      TX(rp, 590, 226, "(6 × 0 + 2 × 0.693) / 8", { "font-size": 16, fill: C.sub });
      TX(rp, 590, 258, "= 0.173", { "font-size": 20, "font-weight": 700, fill: C.teal });
      TX(rp, 590, 296, "why logs? multiplying tiny", { "font-size": 13, fill: C.dim });
      TX(rp, 590, 316, "probabilities underflows; sums", { "font-size": 13, fill: C.dim });
      TX(rp, 590, 336, "of logs stay in range", { "font-size": 13, fill: C.dim });
      var note = TX(g, 40, 372, "This mean is the cross-entropy of the model on the corpus — the number training drives down.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "loss on an unsure step", c: C.red, x: 260 },
        { label: "mean NLL", c: C.teal, x: 500 },
        { label: "transitions scored", c: C.blue, x: 740 }
      ]);
      cnt.set(["0.693", "0.173", "8"]);
      return {
        update: function (t) {
          sp.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
          rp.setAttribute("opacity", ease(clamp((t - 0.4) * 3, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.75) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 4 — perplexity = effective choices ============ */
  step("Perplexity = exp(mean NLL) = exp(0.173) = 1.189: this model behaves as if choosing between ~1.2 words.",
    "1 = certain, vocabulary size = random",
    function (g) {
      TX(g, 40, 118, "Exponentiate the mean loss and 'surprise' becomes 'how many options the model feels'.", { "font-size": 16 });
      var sp = S("g", { opacity: 0 }, g);
      TX(sp, 90, 200, "PPL = exp(0.173) = 1.189", { "font-size": 22, "font-weight": 800, fill: C.teal });
      S("rect", { x: 120, y: 250, width: 440, height: 14, rx: 7, fill: C.grey }, sp);
      S("rect", { x: 120, y: 250, width: 17, height: 14, rx: 7, fill: C.teal }, sp);
      S("line", { x1: 137, y1: 240, x2: 137, y2: 274, stroke: C.ink, "stroke-width": 2 }, sp);
      TX(sp, 120, 300, "1", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(sp, 108, 324, "certain", { "font-size": 12.5, fill: C.dim });
      TX(sp, 150, 232, "1.189 — this model", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(sp, 540, 300, "6", { "font-size": 15, "font-weight": 700, fill: C.red });
      TX(sp, 430, 324, "random over 6-word vocab", { "font-size": 12.5, fill: C.dim });
      TX(sp, 90, 366, "scale: 1 (certain) → 6 (random guessing)", { "font-size": 12.5, fill: C.dim });
      var rp = S("g", { opacity: 0 }, g);
      TX(rp, 590, 196, "reading the number:", { "font-size": 13, fill: C.dim });
      TX(rp, 590, 226, "1.0 = never surprised", { "font-size": 15, fill: C.sub });
      TX(rp, 590, 252, "1.189 = barely surprised", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(rp, 590, 278, "6 = coin-flip over vocab", { "font-size": 15, fill: C.sub });
      var note = TX(g, 40, 388, "Lower perplexity = the text was less surprising. Real LLMs reach 20-30 on ordinary text.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "this model", c: C.teal, x: 260 },
        { label: "a certain model", c: C.ink, x: 500 },
        { label: "random guessing", c: C.red, x: 740 }
      ]);
      cnt.set(["1.189", "1", "6"]);
      return {
        update: function (t) {
          sp.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
          rp.setAttribute("opacity", ease(clamp((t - 0.4) * 3, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.75) * 5, 0, 1)).toFixed(2));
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
    TX(svg, 40, 54, "Language modeling: predict + perplexity", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A toy bigram on two sentences: count, score in logs, exponentiate to perplexity.", { "font-size": 17, fill: C.sub });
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
