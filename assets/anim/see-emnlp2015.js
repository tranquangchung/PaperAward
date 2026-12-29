/* ABS: A Neural Attention Model for Abstractive Sentence Summarization (EMNLP 2015)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/see-emnlp2015.js"></script>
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
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* rounded chip with centered label */
  function chip(g, cx, cy, w, h, label, col, fs) {
    var grp = S("g", null, g);
    S("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: h / 2,
      fill: "none", stroke: col, "stroke-width": 1.6 }, grp);
    TX(grp, cx, cy + (fs || 14) * 0.36, label, { "font-size": fs || 14, fill: col,
      "text-anchor": "middle", "font-weight": "600" });
    return grp;
  }

  /* panel with title inside a rounded rect */
  function panel(g, x, y, w, h, title, col) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22",
      stroke: col, "stroke-width": 1.6 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": "700",
      fill: col, "text-anchor": "middle" });
    return grp;
  }

  /* arrow with marker */
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var a = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim,
      "stroke-width": 2.2, "marker-end": "url(#pwaArr)" }, g);
    if (dash) a.setAttribute("stroke-dasharray", dash);
    return a;
  }

  /* horizontal bar; width animates via set(frac) */
  function hbar(g, x, y, wFull, h, col) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 4, fill: col }, g);
    return { el: r, set: function (frac) { r.setAttribute("width", Math.max(0, wFull * clamp(frac, 0, 1))); } };
  }

  /* ============ scene 1 — the input sentence ============ */
  step("The input: one long newswire sentence goes in, a short headline comes out.",
    "Each word becomes a 300-d embedding; an RNN encoder reads the sentence left to right.",
    function (g) {
      heading(g, "Input sentence (Gigaword newswire)");
      var p = S("g", null, g);
      panel(p, 110, 148, 740, 186, "INPUT", C.blue);
      var lines = [
        "The death toll from a school collapse in a Haitian",
        "shantytown rose to ## after rescue workers found a",
        "classroom containing ## dead students and teachers,",
        "officials said Saturday."
      ];
      lines.forEach(function (L, i) {
        TX(p, 480, 210 + i * 30, L, { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      });
      var a1 = arrow(g, 480, 338, 480, 376, C.dim);
      var out = chip(g, 480, 402, 460, 46, "Goal: a fluent headline of ≤ 75 bytes", C.orange, 16);
      function update(t) {
        var o1 = seg(t, 0, 0.25);
        p.setAttribute("opacity", o1);
        a1.setAttribute("opacity", seg(t, 0.45, 0.6));
        out.setAttribute("opacity", seg(t, 0.55, 0.75));
      }
      return { update: update };
    });

  /* ============ scene 2 — attention as a soft dictionary ============ */
  step("Attention scores every input word for the word being written.",
    "P is one learned matrix — a soft dictionary of phrases, not a hard copy table.",
    function (g) {
      heading(g, "Attention as a soft dictionary");
      TX(g, 480, 148, "p ∝ exp( x̃ P ỹ′ )   —  candidate word × input word scores",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var outWords = ["death", "toll", "Haiti", "school"];
      var inWords = ["death", "collapse", "haitian", "school", "rose", "toll"];
      var outG = S("g", null, g), inG = S("g", null, g), linkG = S("g", null, g);
      outWords.forEach(function (w, i) { chip(outG, 140, 196 + i * 64, 130, 40, w, C.orange, 15); });
      TX(outG, 140, 462, "word being written", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      inWords.forEach(function (w, i) { chip(inG, 800, 176 + i * 51, 150, 38, w, C.blue, 15); });
      TX(inG, 800, 478, "input words", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* (candidate row, input row, weight) */
      var links = [
        [0, 0, 0.52], [1, 5, 0.21], [2, 2, 0.33], [3, 3, 0.44], [3, 1, 0.08]
      ].map(function (L) {
        var y1 = 196 + L[0] * 64, y2 = 176 + L[1] * 51;
        var a = S("line", { x1: 208, y1: y1, x2: 722, y2: y2, stroke: C.teal,
          "stroke-width": 1 + L[2] * 7, "stroke-linecap": "round" }, linkG);
        return { a: a, w: L[2] };
      });
      TX(linkG, 470, 300, "P", { "font-size": 22, fill: C.teal, "font-weight": "700", "text-anchor": "middle" });
      function update(t) {
        outG.setAttribute("opacity", seg(t, 0, 0.2));
        inG.setAttribute("opacity", seg(t, 0.1, 0.3));
        links.forEach(function (L, i) {
          L.a.setAttribute("opacity", seg(t, 0.3 + i * 0.1, 0.45 + i * 0.1) * (0.35 + L.w));
        });
        linkG.querySelector("text").setAttribute("opacity", seg(t, 0.3, 0.45));
      }
      return { update: update };
    });

  /* ============ scene 3 — enc3: weighted blend ============ */
  step("enc3 blends the highlighted input words into one context vector.",
    "enc3(x, y_c) = pᵀ x̄ — every input word contributes a little; nothing is copied outright.",
    function (g) {
      heading(g, "enc3: a weighted blend, not a copy");
      var vecG = S("g", null, g), dstG = S("g", null, g), labG = S("g", null, g);
      var srcs = [
        ["x₁  \"death\"", 0.52, C.teal],
        ["x₂  \"toll\"", 0.21, C.blue],
        ["x₃  \"haitian\"", 0.18, C.blue],
        ["xₙ  …others", 0.09, C.dim]
      ];
      var arrows = [];
      srcs.forEach(function (s, i) {
        var cy = 180 + i * 62;
        chip(vecG, 210, cy, 210, 42, s[0], s[2], 14);
        var a = arrow(g, 320, cy, 618, 246 + i * 14, s[2]);
        a.setAttribute("stroke-width", 1.2 + s[1] * 6);
        TX(labG, 468, cy - 14, "p = " + s[1].toFixed(2), { "font-size": 13, fill: s[2], "text-anchor": "middle" });
        arrows.push(a);
      });
      chip(dstG, 710, 267, 190, 56, "enc3(x, y_c)", C.teal, 17);
      TX(dstG, 710, 316, "one dense vector", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 430, "enc3(x, y_c)  =  pᵀ x̄ ,      p ∝ exp( x̃ P ỹ′_c )",
        { "font-size": 19, fill: C.ink, "text-anchor": "middle", "font-weight": "600" });
      function update(t) {
        vecG.setAttribute("opacity", seg(t, 0, 0.25));
        arrows.forEach(function (a, i) { a.setAttribute("opacity", seg(t, 0.2 + i * 0.1, 0.35 + i * 0.1)); });
        labG.setAttribute("opacity", seg(t, 0.3, 0.5));
        dstG.setAttribute("opacity", seg(t, 0.6, 0.8));
      }
      return { update: update };
    });

  /* ============ scene 4 — NNLM scoring ============ */
  step("The NNLM turns the blend into a probability over the whole vocabulary.",
    "logits = V h + W enc3(x, y_c); the softmax below is one step of decoding.",
    function (g) {
      heading(g, "Scoring the next word");
      var hG = S("g", null, g), nnG = S("g", null, g), barG = S("g", null, g);
      chip(hG, 165, 200, 170, 44, "hidden state  h", C.blue, 14);
      chip(hG, 165, 310, 170, 44, "enc3(x, y_c)", C.teal, 14);
      panel(nnG, 390, 180, 190, 170, "NNLM", C.orange);
      TX(nnG, 485, 250, "logits =", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(nnG, 485, 276, "V h + W enc3", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(nnG, 485, 308, "→ softmax", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var a1 = arrow(g, 252, 200, 386, 240, C.dim);
      var a2 = arrow(g, 252, 310, 386, 290, C.dim);
      var cands = [
        ["death", 0.42, C.teal], ["toll", 0.31, C.blue],
        ["rises", 0.12, C.dim], ["storm", 0.05, C.dim], ["the", 0.03, C.dim]
      ];
      var bars = cands.map(function (c, i) {
        var y = 180 + i * 52;
        var grp = S("g", null, barG);
        TX(grp, 640, y + 14, c[0], { "font-size": 15, fill: C.ink, "text-anchor": "end" });
        var b = hbar(grp, 656, y, 200, 18, c[2]);
        var pTx = TX(grp, 866, y + 14, c[1].toFixed(2), { "font-size": 14, fill: C.sub });
        return { b: b, grp: grp, p: c[1], pTx: pTx };
      });
      TX(barG, 756, 452, "vocabulary: 30,000 words", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      function update(t) {
        hG.setAttribute("opacity", seg(t, 0, 0.2));
        nnG.setAttribute("opacity", seg(t, 0.15, 0.35));
        a1.setAttribute("opacity", seg(t, 0.3, 0.4));
        a2.setAttribute("opacity", seg(t, 0.35, 0.45));
        bars.forEach(function (r, i) {
          var o = seg(t, 0.45 + i * 0.08, 0.6 + i * 0.08);
          r.grp.setAttribute("opacity", o);
          r.b.set(o * r.p / 0.45);
          r.pTx.textContent = (r.p * o).toFixed(2);
        });
      }
      return { update: update };
    });

  /* ============ scene 5 — beam search assembles the headline ============ */
  step("Beam search keeps the best partial headlines and extends them one word at a time.",
    "Beam width 10, capped at 75 bytes; ABS+ reranks candidates with ROUGE-tuned extractive features.",
    function (g) {
      heading(g, "Beam search builds the headline");
      function layoutRow(words, cy, col) {
        var ws = words.map(function (w) { return w.length * 10 + 36; });
        var total = ws.reduce(function (a, b) { return a + b; }, 0) + (words.length - 1) * 14;
        var x = 480 - total / 2, out = [];
        words.forEach(function (w, i) {
          var cx = x + ws[i] / 2;
          out.push(chip(g, cx, cy, ws[i], 40, w, col, 15));
          x += ws[i] + 14;
        });
        return out;
      }
      TX(g, 130, 190, "beam 1", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 130, 282, "beam 2", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var rowA = layoutRow(["death", "toll", "in", "haiti", "school"], 186, C.teal);
      var rowB = layoutRow(["toll", "rises", "in", "haiti", "school"], 278, C.dim);
      var rowA2 = layoutRow(["accident", "rises", "to", "##"], 366, C.teal);
      var fin = S("g", null, g);
      S("rect", { x: 150, y: 156, width: 660, height: 240, rx: 14, fill: "none",
        stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, fin);
      TX(fin, 480, 434, "ABS output: “death toll in haiti school accident rises to ##”",
        { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": "600" });
      var all = rowA.concat(rowB, rowA2);
      function update(t) {
        all.forEach(function (c, i) {
          var row = i < 5 ? 0 : i < 10 ? 1 : 2;
          var j = i % 5;
          var base = row === 0 ? 0.05 : row === 1 ? 0.3 : 0.5;
          c.setAttribute("opacity", seg(t, base + j * 0.07, base + 0.08 + j * 0.07));
        });
        fin.setAttribute("opacity", seg(t, 0.75, 0.95));
      }
      return { update: update };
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
    var defs = S("defs", null, svg);
    var mk = S("marker", { id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
    TX(svg, 40, 54, "Neural Attention Summarizer", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "See, Liu & Manning, EMNLP 2015 - the first attention-based encoder-decoder for abstractive summarization.",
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