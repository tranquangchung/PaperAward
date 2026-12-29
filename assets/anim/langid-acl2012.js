(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(x, y, txt, attrs, parent) {
    const t = el("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = txt;
    return t;
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { t = clamp01(t); return t * t * (3 - 2 * t); }
  function seg(t, a, b) { return ease((t - a) / (b - a)); }
  const C = {
    bg: "#0e1420", panel: "#182234", panel2: "#1f2c44",
    ink: "#e8eefc", dim: "#93a3c0", line: "#33415e",
    blue: "#5aa2ff", green: "#4ade80", amber: "#fbbf24",
    red: "#f87171", violet: "#c084fc", teal: "#2dd4bf"
  };

  // scene 1: the problem - a pipeline meets four languages at once
  function scene1(root) {
    const g = el("g", {}, root);
    TX(330, 126, "One text pipeline. Four languages. Which is which?", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const msgs = ["Le chat est sur la table", "The cat is on the table", "Die Katze ist auf dem Tisch", "Il gatto e sul tavolo"];
    const rows = [];
    msgs.forEach(function (m, i) {
      const y = 150 + i * 58;
      const r = el("g", { opacity: 0 }, g);
      el("rect", { x: 60, y: y, width: 540, height: 44, rx: 8, fill: C.panel2, stroke: C.line }, r);
      TX(80, y + 28, m, { fill: C.ink, "font-size": 15 }, r);
      TX(560, y + 28, "?", { fill: C.amber, "font-size": 18, "font-weight": 800, "text-anchor": "middle" }, r);
      rows.push(r);
    });
    const cost = el("g", { opacity: 0 }, g);
    el("rect", { x: 640, y: 150, width: 270, height: 190, rx: 10, fill: "#3a1d24", stroke: C.red, "stroke-width": 1.5 }, cost);
    TX(775, 180, "the usual fix", { fill: C.red, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, cost);
    TX(775, 210, "train a per-app model:", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, cost);
    TX(775, 234, "label thousands of documents", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, cost);
    TX(775, 258, "per application...", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, cost);
    TX(775, 282, "per domain...", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, cost);
    TX(775, 312, "prohibitively expensive", { fill: C.red, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, cost);
    const fix = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 400, width: 850, height: 52, rx: 10, fill: "#16301f", stroke: C.green, "stroke-width": 1.5 }, fix);
    TX(485, 432, "langid.py: one Python file, 97 languages, no end-user training", { fill: C.green, "font-size": 16, "font-weight": 700, "text-anchor": "middle" }, fix);
    return {
      update: function (t) {
        rows.forEach(function (r, i) { r.setAttribute("opacity", seg(t, 0.05 + i * 0.1, 0.18 + i * 0.1)); });
        cost.setAttribute("opacity", seg(t, 0.55, 0.75));
        fix.setAttribute("opacity", seg(t, 0.8, 1));
      }
    };
  }

  // scene 2: byte n-grams fingerprint the language, not the topic
  function scene2(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Features: byte n-grams (1 to 4) - fingerprints of the script", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const rowsA = [
      { y: 160, lang: "French", text: "Le chat est sur la table", chips: [" ch", "hat", " es", " ur", " ta"], kind: ["fr", "fr", "fr", "fr", "both"] },
      { y: 300, lang: "English", text: "The cat is on the table", chips: [" th", "e c", " is", " on", " ta"], kind: ["en", "en", "en", "en", "both"] }
    ];
    rowsA.forEach(function (row) {
      el("rect", { x: 60, y: row.y, width: 300, height: 46, rx: 8, fill: C.panel2, stroke: C.line }, g);
      TX(76, row.y + 20, row.lang, { fill: C.dim, "font-size": 12, "font-weight": 700 }, g);
      TX(76, row.y + 38, row.text, { fill: C.ink, "font-size": 14 }, g);
      row.chips.forEach(function (ch, j) {
        const x = 390 + j * 106;
        const col = row.kind[j] === "both" ? C.amber : (row.kind[0] === "fr" ? C.green : C.blue);
        el("rect", { x: x, y: row.y + 4, width: 92, height: 38, rx: 8, fill: C.panel, stroke: col, "stroke-width": 1.5 }, g);
        TX(x + 46, row.y + 28, ch, { fill: col, "font-size": 14, "font-weight": 700, "text-anchor": "middle", "font-family": "monospace" }, g);
      });
    });
    const legend = el("g", { opacity: 0 }, g);
    TX(390, 250, "green: French-specific  ·  blue: English-specific  ·  amber: shared", { fill: C.dim, "font-size": 13 }, legend);
    const note = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 400, width: 850, height: 52, rx: 10, fill: C.panel, stroke: C.line }, note);
    TX(485, 424, "bytes, not words: no tokenization, no encoding assumptions,", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, note);
    TX(485, 444, "and markup like <div> or XML tags is simply ignored", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, note);
    return {
      update: function (t) {
        legend.setAttribute("opacity", seg(t, 0.5, 0.7));
        note.setAttribute("opacity", seg(t, 0.75, 1));
      }
    };
  }
  // scene 3: LD feature selection - keep language signal, drop domain signal
  function scene3(root) {
    const g = el("g", {}, root);
    TX(480, 126, "LD feature selection: language signal yes, domain signal no", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    el("line", { x1: 90, y1: 420, x2: 540, y2: 420, stroke: C.line, "stroke-width": 2 }, g);
    el("line", { x1: 90, y1: 140, x2: 90, y2: 420, stroke: C.line, "stroke-width": 2 }, g);
    TX(315, 452, "IG w.r.t. domain", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    TX(100, 132, "IG w.r.t. language", { fill: C.dim, "font-size": 13 }, g);
    const sel = el("g", { opacity: 0 }, g);
    el("rect", { x: 118, y: 152, width: 150, height: 175, rx: 8, fill: "none", stroke: C.green, "stroke-width": 2, "stroke-dasharray": "6 4" }, sel);
    const langPts = [[140, 180, "é"], [185, 215, "ão"], [150, 260, "й"], [215, 175, " est"], [235, 240, "š"], [170, 300, "ü"]];
    const domPts = [[420, 355, "<div"], [475, 330, "html"], [390, 390, "http"], [455, 385, "<td>"], [505, 360, "class"]];
    const midPts = [[300, 300, "the"], [330, 270, "of"], [285, 335, ","]];
    const lg = el("g", { opacity: 0 }, g);
    langPts.forEach(function (p) {
      el("circle", { cx: p[0], cy: p[1], r: 6, fill: C.green }, lg);
      TX(p[0] + 11, p[1] + 4, p[2], { fill: C.green, "font-size": 12, "font-family": "monospace" }, lg);
    });
    const dg = el("g", { opacity: 0 }, g);
    domPts.forEach(function (p) {
      el("circle", { cx: p[0], cy: p[1], r: 6, fill: C.red }, dg);
      TX(p[0] + 11, p[1] + 4, p[2], { fill: C.red, "font-size": 12, "font-family": "monospace" }, dg);
    });
    const mg = el("g", { opacity: 0 }, g);
    midPts.forEach(function (p) {
      el("circle", { cx: p[0], cy: p[1], r: 5, fill: C.dim }, mg);
      TX(p[0] + 11, p[1] + 4, p[2], { fill: C.dim, "font-size": 12, "font-family": "monospace" }, mg);
    });
    const panel = el("g", { opacity: 0 }, g);
    el("rect", { x: 580, y: 150, width: 330, height: 270, rx: 10, fill: C.panel, stroke: C.line }, panel);
    TX(745, 182, "LD score (Lui & Baldwin 2011)", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, panel);
    TX(745, 214, "LD(f) = IG(language) - IG(domain)", { fill: C.teal, "font-size": 14, "text-anchor": "middle", "font-family": "monospace" }, panel);
    TX(745, 248, "high LD: informative about the", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, panel);
    TX(745, 268, "language, blind to the domain", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, panel);
    TX(745, 300, "steps: prune candidates by term", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, panel);
    TX(745, 320, "frequency, then rank by LD and", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, panel);
    TX(745, 340, "keep the top byte n-grams", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, panel);
    TX(745, 385, "green = kept, red = dropped", { fill: C.green, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, panel);
    return {
      update: function (t) {
        lg.setAttribute("opacity", seg(t, 0.08, 0.25));
        dg.setAttribute("opacity", seg(t, 0.2, 0.4));
        mg.setAttribute("opacity", seg(t, 0.32, 0.5));
        sel.setAttribute("opacity", seg(t, 0.55, 0.72));
        panel.setAttribute("opacity", seg(t, 0.7, 0.9));
      }
    };
  }

  // scene 4: inference - one Aho-Corasick pass produces the feature counts
  function scene4(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Inference: one pass of the Aho-Corasick automaton", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(480, 156, "input document (any domain, any encoding):", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    const inChips = ["Le", " chat", " est", " sur", " la", " table", " ..."];
    inChips.forEach(function (ch, i) {
      const x = 105 + i * 108;
      el("rect", { x: x, y: 172, width: 96, height: 34, rx: 7, fill: C.panel2, stroke: C.line }, g);
      TX(x + 48, 194, ch, { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, g);
    });
    el("rect", { x: 120, y: 240, width: 720, height: 90, rx: 12, fill: C.panel, stroke: C.violet, "stroke-width": 2 }, g);
    TX(480, 264, "Aho-Corasick DFA - built once at training time from the selected n-grams", { fill: C.violet, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, g);
    for (let i = 0; i < 6; i++) {
      el("circle", { cx: 200 + i * 112, cy: 300, r: 12, fill: C.panel2, stroke: C.violet }, g);
      if (i < 5) el("line", { x1: 214 + i * 112, y1: 300, x2: 300 + i * 112, y2: 300, stroke: C.line, "stroke-width": 2 }, g);
    }
    const dot = el("circle", { cx: 200, cy: 300, r: 8, fill: C.teal }, g);
    const counters = [" ch x1", "hat x1", " es x1", " ur x1", " ta x1"];
    const cgs = [];
    counters.forEach(function (cn, i) {
      const cg = el("g", { opacity: 0 }, g);
      const x = 130 + i * 145;
      el("rect", { x: x, y: 366, width: 130, height: 38, rx: 8, fill: "#16301f", stroke: C.green, "stroke-width": 1.5 }, cg);
      TX(x + 65, 390, cn, { fill: C.green, "font-size": 14, "font-weight": 700, "text-anchor": "middle", "font-family": "monospace" }, cg);
      cgs.push(cg);
    });
    const note = el("g", { opacity: 0 }, g);
    TX(480, 448, "tokenization + feature selection in one pass; state-entry counts = the document representation", { fill: C.dim, "font-size": 14, "text-anchor": "middle" }, note);
    return {
      update: function (t) {
        const p = seg(t, 0.1, 0.75);
        dot.setAttribute("cx", 200 + p * 560);
        cgs.forEach(function (cg, i) { cg.setAttribute("opacity", seg(t, 0.2 + i * 0.12, 0.32 + i * 0.12)); });
        note.setAttribute("opacity", seg(t, 0.8, 1));
      }
    };
  }
  // scene 5: multinomial naive Bayes scores every language
  function scene5(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Score all 97 languages, return the argmax", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    el("rect", { x: 280, y: 148, width: 400, height: 40, rx: 8, fill: C.panel2, stroke: C.line }, g);
    TX(480, 174, "input: \"Le chat est sur la table\"", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, g);
    el("line", { x1: 120, y1: 420, x2: 840, y2: 420, stroke: C.line, "stroke-width": 2 }, g);
    const bars = [
      { lang: "fr", h: 200, win: true },
      { lang: "es", h: 60 }, { lang: "it", h: 45 }, { lang: "pt", h: 40 },
      { lang: "en", h: 35 }, { lang: "de", h: 25 }
    ];
    const bgs = [];
    bars.forEach(function (b, i) {
      const x = 160 + i * 110;
      const bg = el("g", {}, g);
      const rect = el("rect", { x: x, y: 420, width: 70, height: 0, rx: 6, fill: b.win ? C.green : C.blue, opacity: b.win ? 1 : 0.55 }, bg);
      const lab = TX(x + 35, 444, b.lang, { fill: b.win ? C.green : C.dim, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, bg);
      bgs.push({ rect: rect, h: b.h, lab: lab, win: b.win });
    });
    const arrow = el("g", { opacity: 0 }, g);
    TX(270, 200, "argmax: fr", { fill: C.green, "font-size": 15, "font-weight": 800 }, arrow);
    const note = el("g", { opacity: 0 }, g);
    TX(480, 478, "multinomial naive Bayes over the n-gram counts - bar heights illustrative, 97 languages scored per document", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, note);
    return {
      update: function (t) {
        bgs.forEach(function (b, i) {
          const p = seg(t, 0.1 + i * 0.08, 0.35 + i * 0.08);
          b.rect.setAttribute("height", b.h * p);
          b.rect.setAttribute("y", 420 - b.h * p);
        });
        arrow.setAttribute("opacity", seg(t, 0.7, 0.85));
        note.setAttribute("opacity", seg(t, 0.85, 1));
      }
    };
  }

  // scene 6: headline - accuracy stays high across every domain (Table 2)
  function scene6(root) {
    const g = el("g", {}, root);
    TX(480, 126, "One model, every domain: accuracy on the seven test sets", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(480, 156, "97 languages, one Python file, 7.7-367.9 docs/s on a single core (Table 2)", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    el("line", { x1: 130, y1: 180, x2: 130, y2: 430, stroke: C.line, "stroke-width": 2 }, g);
    [[190, "1.00"], [270, "0.95"], [350, "0.90"], [430, "0.85"]].forEach(function (tk) {
      el("line", { x1: 124, y1: tk[0], x2: 860, y2: tk[0], stroke: C.line, "stroke-width": 1, opacity: 0.5 }, g);
      TX(116, tk[0] + 4, tk[1], { fill: C.dim, "font-size": 11, "text-anchor": "end" }, g);
    });
    const data = [
      ["EUROGOV", 0.987], ["TCL", 0.904], ["WIKIPEDIA", 0.913], ["EMEA", 0.934],
      ["EUROPARL", 0.992], ["T-BE", 0.941], ["T-SC", 0.886]
    ];
    const rects = [];
    data.forEach(function (d, i) {
      const x = 150 + i * 100;
      const h = (d[1] - 0.85) * 1600;
      const col = i === 6 ? C.amber : C.teal;
      const r = el("rect", { x: x, y: 430, width: 64, height: 0, rx: 5, fill: col }, g);
      const v = TX(x + 32, 430 - h - 8, d[1].toFixed(3), { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle", opacity: 0 }, g);
      TX(x + 32, 450, d[0], { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g);
      rects.push({ r: r, h: h, v: v });
    });
    const note = el("g", { opacity: 0 }, g);
    TX(480, 480, "long docs and tweets alike; the amber bar (T-SC, 89-byte messages) is the shortest-text floor", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, note);
    return {
      update: function (t) {
        rects.forEach(function (b, i) {
          const p = seg(t, 0.08 + i * 0.09, 0.3 + i * 0.09);
          b.r.setAttribute("height", b.h * p);
          b.r.setAttribute("y", 430 - b.h * p);
          b.v.setAttribute("opacity", p);
        });
        note.setAttribute("opacity", seg(t, 0.8, 1));
      }
    };
  }

  const STEPS = [
    { build: scene1, footer: "Real text pipelines meet many languages at once; per-app LangID models need costly labelled data.", caption: "The problem: language ID without in-domain training data." },
    { build: scene2, footer: "Byte n-grams (1 to 4) fingerprint each language without tokenization or encoding assumptions.", caption: "Features: character-level fingerprints shared across domains." },
    { build: scene3, footer: "LD selection keeps n-grams informative about language but not about domain.", caption: "LD = IG(language) minus IG(domain); domain features are dropped." },
    { build: scene4, footer: "One Aho-Corasick DFA pass turns any document into n-gram counts.", caption: "Inference starts: a single automaton pass." },
    { build: scene5, footer: "Multinomial naive Bayes scores all 97 languages; the argmax is returned.", caption: "Scoring: pick the most likely language." },
    { build: scene6, footer: "Accuracy stays 0.886-0.992 across all seven datasets, up to 367.9 docs/s.", caption: "Headline: one model, every domain, no tuning (Table 2)." }
  ];

  /* ---------- mount ---------- */
  function mount(host) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    host.appendChild(root);
    var svg = el("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    el("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(40, 54, "langid.py: Language Identification Off the Shelf", { "font-size": 24, "font-weight": 800, fill: C.ink }, svg);
    TX(40, 84, "Lui & Baldwin (ACL 2012): byte n-gram naive Bayes + LD feature selection cover 97 languages in one file", { "font-size": 15, fill: C.dim }, svg);
    el("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(40, 522, "", { "font-size": 15, fill: C.dim }, svg);
    var scenes = STEPS.map(function (st) {
      var gr = el("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(txt, cls, title) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = txt;
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = null;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = Math.min(Math.max(parseInt(q, 10) - 1, 0), scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp01(t));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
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
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    host._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();