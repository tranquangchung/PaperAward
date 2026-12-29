/* LAMA: Language Models as Knowledge Bases? — animated explainer.
 * Fabio Petroni, Tim Rocktäschel, ... Sebastian Riedel — EMNLP 2019.
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/low-rank-multimodal-fusion-acl2018.js.
 * Usage: <script src="assets/anim/lama-emnlp2019.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* arrow with a proper head */
  function ARR(parent, x1, y1, x2, y2, color, w) {
    var g = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 3, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 11, sp = 0.42;
    var p = [[x2, y2]];
    p.push([x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)]);
    p.push([x2 - L * Math.cos(ang + sp), y2 + L * Math.sin(ang + sp) * -1]);
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }

  /* rounded card */
  function CARD(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: color || C.line, "stroke-width": 1.5 }, g);
  }

  /* horizontal bar growing left to right */
  function BAR(g, x, y, wMax, h, color) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: color }, g);
    return {
      set: function (frac) { r.setAttribute("width", Math.max(0, wMax * frac).toFixed(1)); },
      el: r
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---- Scene 1: two ways to ask for a fact ---- */
  step(
    "Step 1: A knowledge base answers (Barack Obama, place of birth, ?) with a symbolic triple lookup. LAMA asks a different system the same question: a frozen language model, asked to fill in a blank. No fine-tuning, no retrieval - only stored knowledge.",
    "Step 1 of 5 — two ways to ask for a fact",
    function (g) {
      var kb = S("g", { opacity: 0 }, g);
      CARD(kb, 50, 120, 400, 230, C.line);
      TX(kb, 72, 154, "Knowledge base", { "font-size": 17, "font-weight": 800, fill: C.orange });
      TX(kb, 72, 190, "(Barack Obama, place of birth,", { "font-size": 15, fill: C.ink });
      TX(kb, 72, 214, " Honolulu)", { "font-size": 15, fill: C.ink });
      ARR(kb, 72, 236, 380, 236, C.grey, 1.5);
      TX(kb, 72, 268, "query: exact triple match", { "font-size": 15, fill: C.sub });
      TX(kb, 72, 300, "answer: Honolulu  (100% precise", { "font-size": 14, fill: C.dim });
      TX(kb, 72, 322, "but only what was written down)", { "font-size": 14, fill: C.dim });

      var lm = S("g", { opacity: 0 }, g);
      CARD(lm, 510, 120, 400, 230, C.line);
      TX(lm, 532, 154, "Frozen language model", { "font-size": 17, "font-weight": 800, fill: C.teal });
      TX(lm, 532, 190, "\"Barack Obama was born in ___.\"", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(lm, 532, 226, "cloze template, blank = object slot", { "font-size": 14, fill: C.sub });
      ARR(lm, 532, 244, 880, 244, C.grey, 1.5);
      TX(lm, 532, 276, "read p(object) from the blank position", { "font-size": 15, fill: C.sub });
      TX(lm, 532, 308, "the fact is inside the weights -", { "font-size": 14, fill: C.dim });
      TX(lm, 532, 330, "if the LM saw it during pretraining", { "font-size": 14, fill: C.dim });

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 384, 860, 58, C.line);
      TX(note, 480, 418, "Question of the paper: how close does the cloze answer get to the triple lookup?", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          kb.setAttribute("opacity", ph(t, 0, 0.25));
          lm.setAttribute("opacity", ph(t, 0.35, 0.6));
          note.setAttribute("opacity", ph(t, 0.72, 0.94));
        }
      };
    }
  );

  /* ---- Scene 2: templates over four corpora ---- */
  step(
    "Step 2: Facts from four corpora become cloze sentences. Google-RE (5527 facts), T-REx from Wikidata (34039 facts, 41 relations), ConceptNet commonsense (11458) and SQuAD questions rewritten as fill-in-the-blank (305). Templates are hand-written, so scores are a lower bound on what the LM knows.",
    "Step 2 of 5 — templates turn facts into queries",
    function (g) {
      var rows = [
        ["Google-RE", "5527 facts, 3 relations", "\"(s) was born in ___.\""],
        ["T-REx", "34039 facts, 41 relations", "\"(s) located in the time zone ___.\""],
        ["ConceptNet", "11458 commonsense facts", "\"A person can ___ a computer.\""],
        ["SQuAD", "305 questions as cloze", "\"X was developed by ___.\""]
      ];
      for (var i = 0; i < rows.length; i++) {
        var y = 118 + i * 66;
        var r = S("g", { opacity: 0 }, g);
        CARD(r, 50, y, 860, 56, C.line);
        TX(r, 72, y + 26, rows[i][0], { "font-size": 16, "font-weight": 800, fill: C.teal });
        TX(r, 72, y + 46, rows[i][1], { "font-size": 13, fill: C.dim });
        TX(r, 320, y + 36, rows[i][2], { "font-size": 15, fill: C.ink });
      }
      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 428, "Only the object is blanked; subject and relation are given.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(note, 480, 456, "Bad phrasing can hide a fact the LM actually knows.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var gs = g.querySelectorAll(":scope > g");
          for (var j = 0; j < 4; j++)
            if (gs[j]) gs[j].setAttribute("opacity", ph(t, j * 0.08, j * 0.08 + 0.18));
          if (gs[4]) gs[4].setAttribute("opacity", ph(t, 0.55, 0.8));
        }
      };
    }
  );

  /* ---- Scene 3: scoring the blank ---- */
  step(
    "Step 3: Score the blank with the frozen model. The hidden state at the blank feeds a softmax restricted to the ~21K-token vocabulary shared by all models - so ELMo (800K vocab) and BERT (~30K) face the same answer sheet. The gold object must climb the ranking.",
    "Step 3 of 5 — frozen model scores the blank",
    function (g) {
      var sent = S("g", { opacity: 0 }, g);
      CARD(sent, 50, 116, 560, 60, C.line);
      TX(sent, 72, 146, "\"Barack Obama was born in ", { "font-size": 17, fill: C.ink });
      TX(sent, 344, 146, "[BLANK]", { "font-size": 17, "font-weight": 800, fill: C.orange });
      TX(sent, 432, 146, ".\"", { "font-size": 17, fill: C.ink });

      var enc = S("g", { opacity: 0 }, g);
      ARR(enc, 330, 180, 330, 226, C.dim, 2.5);
      TX(enc, 344, 210, "frozen LM", { "font-size": 14, fill: C.sub });
      TX(enc, 344, 230, "hidden state h", { "font-size": 14, fill: C.sub });

      var soft = S("g", { opacity: 0 }, g);
      CARD(soft, 200, 236, 260, 64, C.line);
      TX(soft, 330, 264, "softmax over", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(soft, 330, 288, "shared vocab ~21K tokens", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });

      var cands = S("g", { opacity: 0 }, g);
      var names = ["Jakarta", "Honolulu", "Paris", "London", "New York"];
      var bars = [];
      for (var i = 0; i < names.length; i++) {
        var y = 126 + i * 52;
        TX(cands, 640, y + 16, names[i], { "font-size": 15, fill: i === 1 ? C.teal : C.sub, "font-weight": i === 1 ? 800 : 400 });
        var b = S("rect", { x: 740, y: y + 2, width: 0, height: 18, rx: 3, fill: i === 1 ? C.teal : C.grey }, cands);
        bars.push(b);
      }
      TX(cands, 640, 424, "ranked candidates (P@k)", { "font-size": 14, fill: C.dim });

      var gold = S("g", { opacity: 0 }, g);
      CARD(gold, 60, 330, 430, 92, C.line);
      TX(gold, 80, 358, "Gold object: Honolulu  (T-REx 1-1)", { "font-size": 15, fill: C.ink });
      TX(gold, 80, 382, "P@1 = 1 iff it ranks first; N-M relations drop", { "font-size": 13, fill: C.dim });
      TX(gold, 80, 402, "other valid training objects first.", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          sent.setAttribute("opacity", ph(t, 0, 0.2));
          enc.setAttribute("opacity", ph(t, 0.15, 0.35));
          soft.setAttribute("opacity", ph(t, 0.3, 0.5));
          cands.setAttribute("opacity", ph(t, 0.45, 0.65));
          gold.setAttribute("opacity", ph(t, 0.7, 0.92));
          var w = [0.3, 0.95, 0.5, 0.42, 0.38];
          for (var i = 0; i < bars.length; i++)
            bars[i].setAttribute("width", Math.max(0, Math.min(1, (t - 0.5) * 2.4) * w[i] * 190));
        }
      };
    }
  );

  /* ---- Scene 4: results, T-REx P@1 ---- */
  step(
    "Step 4: Results on T-REx (mean P@1). BERT-large reaches 32.3, almost matching the oracle relation-extraction baseline at 33.8 - and on Google-RE it beats that baseline outright (10.5 vs 7.6). ELMo (8.9) and Transformer-XL (18.3) fall far behind: scale plus bidirectionality is what stores the facts.",
    "Step 4 of 5 — T-REx P@1, frozen models vs baselines",
    function (g) {
      var data = [
        ["RE-o (oracle)", 33.8, C.orange],
        ["BERT-large", 32.3, C.teal],
        ["BERT-base", 31.1, C.blue],
        ["Transformer-XL", 18.3, C.purple],
        ["ELMo", 8.9, C.grey]
      ];
      var bars = [];
      for (var i = 0; i < data.length; i++) {
        var y = 140 + i * 56;
        TX(g, 60, y + 20, data[i][0], { "font-size": 16, fill: C.ink, "font-weight": i < 3 ? 700 : 400 });
        var b = S("rect", { x: 280, y: y + 4, width: 0, height: 22, rx: 4, fill: data[i][2] }, g);
        var lab = TX(g, 286 + data[i][1] * 13, y + 21, String(data[i][1]), { "font-size": 15, fill: C.ink, "font-weight": 800, opacity: 0 });
        bars.push([b, lab]);
      }
      TX(g, 280, 116, "mean P@1 on T-REx (34039 facts)", { "font-size": 15, fill: C.dim });
      var note = S("g", { opacity: 0 }, g);
      CARD(note, 60, 430, 840, 52, C.line);
      TX(note, 480, 462, "On SQuAD the supervised DrQA still leads at P@1: 37.5 vs 17.4 for BERT-large.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var f = Math.max(0, Math.min(1, (t - i * 0.07) * 2.2));
            bars[i][0].setAttribute("width", f * data[i][1] * 13);
            bars[i][1].setAttribute("opacity", f);
          }
          note.setAttribute("opacity", ph(t, 0.72, 0.94));
        }
      };
    }
  );

  /* ---- Scene 5: stored but not ranked ---- */
  step(
    "Step 5: Where the knowledge hides. P@1 says BERT-large gets 32.3 right - but the correct object sits in the top 10 about 60% of the time and in the top 100 about 80%. The facts are stored; the ranking, and single-token surface forms, are what fail. Probing pays: P@1 tracks object mentions in training data.",
    "Step 5 of 5 — the fact is there, the rank is not",
    function (g) {
      var pts = [[0, 32.3], [10, 60], [100, 80]];
      var ax = S("g", { opacity: 0 }, g);
      ARR(ax, 120, 400, 880, 400, C.dim, 2);
      ARR(ax, 120, 400, 120, 120, C.dim, 2);
      TX(ax, 500, 434, "k (top-k)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(ax, 60, 260, "P@k %", { "font-size": 14, fill: C.dim });
      var xs = [120, 480, 840];
      for (var i = 0; i < 3; i++) TX(ax, xs[i], 380, "k = " + pts[i][0], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });

      var curve = S("path", { d: "M " + xs[0] + " " + (400 - pts[0][1] * 3) + " L " + xs[1] + " " + (400 - pts[1][1] * 3) + " L " + xs[2] + " " + (400 - pts[2][1] * 3), fill: "none", stroke: C.teal, "stroke-width": 4, opacity: 0 }, g);
      var dots = S("g", { opacity: 0 }, g);
      for (var j = 0; j < 3; j++)
        S("circle", { cx: xs[j], cy: 400 - pts[j][1] * 3, r: 7, fill: C.teal }, dots);
      var labs = S("g", { opacity: 0 }, g);
      TX(labs, 150, 290, "32.3", { "font-size": 18, "font-weight": 800, fill: C.teal });
      TX(labs, 510, 208, "~60", { "font-size": 18, "font-weight": 800, fill: C.teal });
      TX(labs, 760, 148, "~80", { "font-size": 18, "font-weight": 800, fill: C.teal });

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 560, 300, 340, 60, C.line);
      TX(note, 730, 328, "Stored knowledge, weak ranking:", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(note, 730, 350, "the gap is surface form, not facts.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          ax.setAttribute("opacity", ph(t, 0, 0.2));
          var f = Math.max(0, Math.min(1, (t - 0.2) * 1.8));
          curve.setAttribute("opacity", f);
          curve.setAttribute("stroke-dasharray", "900");
          curve.setAttribute("stroke-dashoffset", String(900 * (1 - f)));
          dots.setAttribute("opacity", ph(t, 0.55, 0.75));
          labs.setAttribute("opacity", ph(t, 0.6, 0.8));
          note.setAttribute("opacity", ph(t, 0.78, 0.96));
        }
      };
    }
  );  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "LAMA: does a frozen LM know facts?", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Cloze templates turn a frozen LM into a fact lookup: score the blank, rank objects, count P@k.", { "font-size": 17, fill: C.sub });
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