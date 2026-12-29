(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function heading(g, str) { TX(g, 480, 118, str, { "text-anchor": "middle", fill: C.ink, "font-size": 17, "font-weight": 600 }); }

  function chip(g, cx, cy, w, h, label, col, fs) {
    var r = S("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: h / 2, fill: "none", stroke: col, "stroke-width": 1.6 }, g);
    var t = TX(g, cx, cy + (fs || 15) * 0.35, label, { "text-anchor": "middle", fill: C.ink, "font-size": fs || 15 });
    return { rect: r, text: t };
  }

  function panel(g, x, y, w, h, title, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22", stroke: col, "stroke-width": 1.6 }, g);
    if (title) TX(g, x + w / 2, y + 26, title, { "text-anchor": "middle", fill: col, "font-size": 16, "font-weight": 700 });
  }

  function arrow(g, x1, y1, x2, y2, col, dash) {
    var a = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.2, "marker-end": "url(#pwaArr)" };
    if (dash) a["stroke-dasharray"] = dash;
    return S("line", a, g);
  }

  function hbar(g, x, y, wFull, h, col) {
    S("rect", { x: x, y: y, width: wFull, height: h, rx: 4, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, g);
    var el = S("rect", { x: x, y: y, width: 0, height: h, rx: 4, fill: col }, g);
    return { el: el, set: function (frac) { el.setAttribute("width", Math.max(0, wFull * clamp(frac, 0, 1))); } };
  }

  // ---------- Scene 1: two fields, one gap ----------
  step("Two fields, one gap: LLMs correlate, causal inference intervenes.",
    "The survey maps both directions: Sec. 3 applies causality to LLMs; Sec. 4 puts LLMs to work for causality.",
    function (svg) {
      var g = S("g", {}, svg);
      heading(g, "WHY THESE TWO FIELDS MEET");
      var pL = S("g", { opacity: 0 }, g);
      panel(pL, 60, 150, 340, 220, "Large language models", C.blue);
      TX(pL, 230, 208, "trained to predict the", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      TX(pL, 230, 230, "next token from context", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      TX(pL, 230, 272, "fluent at correlations in text", { "text-anchor": "middle", fill: C.ink, "font-size": 15 });
      TX(pL, 230, 300, "no formal notion of \"if I act\"", { "text-anchor": "middle", fill: C.dim, "font-size": 14, "font-style": "italic" });
      TX(pL, 230, 322, "correlation vs. causation?", { "text-anchor": "middle", fill: C.dim, "font-size": 14, "font-style": "italic" });
      var pR = S("g", { opacity: 0 }, g);
      panel(pR, 560, 150, 340, 220, "Causal inference", C.teal);
      TX(pR, 730, 208, "potential outcomes  (ATE)", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      TX(pR, 730, 236, "structural equations (SEM)", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      TX(pR, 730, 264, "DAGs  +  do-operator", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      TX(pR, 730, 306, "separates what co-occurs", { "text-anchor": "middle", fill: C.ink, "font-size": 15 });
      TX(pR, 730, 328, "from what actually drives", { "text-anchor": "middle", fill: C.ink, "font-size": 15 });
      var aR = S("g", { opacity: 0 }, g);
      arrow(aR, 408, 226, 552, 226, C.blue);
      TX(aR, 480, 214, "audit & repair", { "text-anchor": "middle", fill: C.blue, "font-size": 13 });
      arrow(aR, 552, 296, 408, 296, C.teal);
      TX(aR, 480, 322, "knowledge & counterfactuals", { "text-anchor": "middle", fill: C.teal, "font-size": 13 });
      var bot = S("g", { opacity: 0 }, g);
      TX(bot, 480, 424, "Sec. 3:  causal inference FOR LLMs      Sec. 4:  LLMs FOR causal inference", { "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 600 });
      return {
        update: function (t) {
          pL.setAttribute("opacity", seg(t, 0, 0.25));
          pR.setAttribute("opacity", seg(t, 0.18, 0.42));
          aR.setAttribute("opacity", seg(t, 0.42, 0.65));
          bot.setAttribute("opacity", seg(t, 0.65, 0.88));
        }
      };
    });

  // ---------- Scene 2: direction one, CI for LLMs ----------
  step("Direction one: causality audits LLMs across six fronts (Sec. 3).",
    "Six fronts: reasoning, fairness & bias, safety, explainability, multimodality, benchmarks (Sec. 3.1-3.6).",
    function (svg) {
      var g = S("g", {}, svg);
      heading(g, "DIRECTION 1 — CAUSAL INFERENCE FOR LLMS (SEC. 3)");
      var top = S("g", { opacity: 0 }, g);
      chip(top, 240, 168, 300, 42, "Causal tools: ATE, SEM, DAG, do-op", C.teal, 14);
      chip(top, 720, 168, 240, 42, "Large language models", C.blue, 15);
      arrow(top, 396, 168, 594, 168, C.teal);
      var topics = [
        { x: 180, y: 268, t: "Reasoning (3.1)", s: "understand? commonsense?\ncounterfactual data" },
        { x: 480, y: 268, t: "Fairness & bias (3.2)", s: "cut spurious proxy paths" },
        { x: 780, y: 268, t: "Safety (3.3)", s: "trace harmful pathways" },
        { x: 180, y: 368, t: "Explainability (3.4)", s: "causal view of internals" },
        { x: 480, y: 368, t: "Multi-modality (3.5)", s: "interventions on LVLMs" },
        { x: 780, y: 368, t: "Benchmarks (3.6)", s: "ECHo, CREPE, CLOMO..." }
      ];
      var cells = [];
      for (var i = 0; i < topics.length; i++) {
        var tp = topics[i];
        var cg = S("g", { opacity: 0 }, g);
        arrow(cg, 480, 196, tp.x, tp.y - 34, C.dim, "4 4");
        panel(cg, tp.x - 130, tp.y - 30, 260, 74, null, C.line);
        TX(cg, tp.x, tp.y - 6, tp.t, { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 600 });
        var lines = tp.s.split("\n");
        for (var j = 0; j < lines.length; j++) TX(cg, tp.x, tp.y + 18 + j * 18, lines[j], { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
        cells.push(cg);
      }
      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 448, "bias is correlation to remove, reasoning is a claim to test — same machinery", { "text-anchor": "middle", fill: C.dim, "font-size": 14, "font-style": "italic" });
      return {
        update: function (t) {
          top.setAttribute("opacity", seg(t, 0, 0.2));
          for (var i = 0; i < cells.length; i++) {
            var a0 = 0.2 + i * 0.09;
            cells[i].setAttribute("opacity", seg(t, a0, a0 + 0.16));
          }
          note.setAttribute("opacity", seg(t, 0.78, 0.95));
        }
      };
    });

  // ---------- Scene 3: backdoor path / do-operator ----------
  step("Bias as a backdoor path — cut it with an intervention, not a filter.",
    "The confounder carries the spurious correlation; a do-intervention blocks it (Sec. 3.2).",
    function (svg) {
      var g = S("g", {}, svg);
      heading(g, "BIAS AS A BACKDOOR PATH — THE ICE-CREAM EXAMPLE");
      var e1 = S("g", { opacity: 0 }, g);
      arrow(e1, 430, 184, 302, 296, C.sub);
      var e2 = S("g", { opacity: 0 }, g);
      arrow(e2, 530, 184, 658, 296, C.sub);
      var corr = S("g", { opacity: 0 }, g);
      S("line", { x1: 352, y1: 330, x2: 608, y2: 330, stroke: C.red, "stroke-width": 2.2, "stroke-dasharray": "7 6", "marker-end": "url(#pwaArr)", "marker-start": "url(#pwaArr)" }, corr);
      TX(corr, 480, 356, "observed correlation (via backdoor)", { "text-anchor": "middle", fill: C.red, "font-size": 14 });
      var nodes = S("g", { opacity: 0 }, g);
      chip(nodes, 480, 160, 210, 44, "S: summer heat (confounder)", C.orange, 13);
      chip(nodes, 260, 320, 190, 44, "T: ice-cream sales", C.teal, 14);
      chip(nodes, 700, 320, 190, 44, "D: drownings", C.blue, 14);
      var xg = S("g", { opacity: 0 }, g);
      S("line", { x1: 585, y1: 230, x2: 605, y2: 250, stroke: C.red, "stroke-width": 3 }, xg);
      S("line", { x1: 605, y1: 230, x2: 585, y2: 250, stroke: C.red, "stroke-width": 3 }, xg);
      var doChip = S("g", { opacity: 0 }, g);
      chip(doChip, 480, 240, 170, 36, "do(T = 1): intervene", C.teal, 13);
      var res = S("g", { opacity: 0 }, g);
      TX(res, 480, 418, "adjust for S and the T···D correlation no longer implies causation", { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 600 });
      TX(res, 480, 444, "Ding 2022 · Zhou 2023 (ICM) · Wang 2023 (do-ops) — vs. token filters", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      return {
        update: function (t) {
          nodes.setAttribute("opacity", seg(t, 0, 0.2));
          e1.setAttribute("opacity", seg(t, 0.18, 0.32));
          e2.setAttribute("opacity", seg(t, 0.26, 0.4));
          corr.setAttribute("opacity", seg(t, 0.38, 0.52));
          var cut = seg(t, 0.55, 0.7);
          e2.setAttribute("opacity", lerp(1, 0.18, cut));
          xg.setAttribute("opacity", cut);
          doChip.setAttribute("opacity", seg(t, 0.52, 0.66));
          res.setAttribute("opacity", seg(t, 0.7, 0.88));
        }
      };
    });

  // ---------- Scene 4: direction two, LLMs for CI ----------
  step("Direction two: LLMs feed causal inference with data and priors (Sec. 4).",
    "LLMs return the favor: counterfactual data for effects (4.1), causal-order priors for discovery (4.2).",
    function (svg) {
      var g = S("g", {}, svg);
      heading(g, "DIRECTION 2 — LLMS FOR CAUSAL INFERENCE (SEC. 4)");
      var pL = S("g", { opacity: 0 }, g);
      panel(pL, 50, 140, 210, 280, "LLM", C.blue);
      TX(pL, 155, 205, "read world knowledge", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      TX(pL, 155, 229, "from pretraining", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      TX(pL, 155, 271, "counterfactual", { "text-anchor": "middle", fill: C.ink, "font-size": 14 });
      TX(pL, 155, 293, "imagination", { "text-anchor": "middle", fill: C.ink, "font-size": 14 });
      TX(pL, 155, 335, "direction judgment:", { "text-anchor": "middle", fill: C.ink, "font-size": 14 });
      TX(pL, 155, 357, "cause before effect", { "text-anchor": "middle", fill: C.ink, "font-size": 14 });
      var arrows = S("g", { opacity: 0 }, g);
      arrow(arrows, 262, 205, 284, 205, C.teal);
      arrow(arrows, 262, 355, 284, 355, C.teal);
      var p41 = S("g", { opacity: 0 }, g);
      panel(p41, 290, 140, 620, 130, "Treatment effect estimation (4.1)", C.teal);
      TX(p41, 312, 202, "DISCO — LLM-distilled counterfactual training data", { fill: C.sub, "font-size": 14 });
      TX(p41, 312, 228, "Feder et al. 2023 — estimates align across domains", { fill: C.sub, "font-size": 14 });
      TX(p41, 312, 254, "Zhang et al. 2023 — self-supervised causal learning", { fill: C.sub, "font-size": 14 });
      var p42 = S("g", { opacity: 0 }, g);
      panel(p42, 290, 290, 620, 130, "Causal relationship discovery (4.2)", C.orange);
      TX(p42, 312, 338, "pairwise causal-direction accuracy (Kıcıman et al. 2023)", { fill: C.sub, "font-size": 13 });
      var bar = hbar(p42, 312, 346, 520, 14, C.orange);
      var val = TX(p42, 878, 358, "0%", { fill: C.orange, "font-size": 14, "font-weight": 700, "text-anchor": "end" });
      TX(p42, 312, 384, "LLM order orients edges for constraint- and score-based methods", { fill: C.sub, "font-size": 13 });
      TX(p42, 312, 406, "meta-init (Li 2024) · output refinement (Khatibi 2024) fix the rest", { fill: C.sub, "font-size": 13 });
      return {
        update: function (t) {
          pL.setAttribute("opacity", seg(t, 0, 0.18));
          arrows.setAttribute("opacity", seg(t, 0.16, 0.3));
          p41.setAttribute("opacity", seg(t, 0.28, 0.48));
          p42.setAttribute("opacity", seg(t, 0.48, 0.66));
          var f = seg(t, 0.66, 0.9) * 0.97;
          bar.set(f);
          val.textContent = Math.round(f * 100) + "%";
        }
      };
    });

  // ---------- Scene 5: open problems ----------
  step("Open problems live in the seams; hybrid methods are the working fix.",
    "Judgments shift with prompts, graphs can cycle, skill tracks pretraining — hybrids patch the seams (4.3).",
    function (svg) {
      var g = S("g", {}, svg);
      heading(g, "THE SEAMS — OPEN PROBLEMS (SEC. 4.3)");
      var probs = [
        { x: 180, t: "Prompt sensitivity", l1: "judgments flip when", l2: "the prompt is reworded" },
        { x: 480, t: "Cyclic votes", l1: "pairwise picks can form", l2: "A → B → C → A graphs" },
        { x: 780, t: "Corpus bias", l1: "skill tracks the web text", l2: "each model was trained on" }
      ];
      var cells = [];
      for (var i = 0; i < probs.length; i++) {
        var p = probs[i];
        var cg = S("g", { opacity: 0 }, g);
        panel(cg, p.x - 140, 150, 280, 116, null, C.red);
        TX(cg, p.x, 180, p.t, { "text-anchor": "middle", fill: C.red, "font-size": 15, "font-weight": 700 });
        TX(cg, p.x, 212, p.l1, { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
        TX(cg, p.x, 234, p.l2, { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
        arrow(cg, p.x, 270, 480, 326, C.dim, "4 4");
        cells.push(cg);
      }
      var sol = S("g", { opacity: 0 }, g);
      panel(sol, 190, 332, 580, 92, "Hybrid: LLM priors × data-driven discovery", C.teal);
      TX(sol, 480, 392, "LLM seeds candidate edges · algorithms enforce acyclicity · consistency becomes a metric", { "text-anchor": "middle", fill: C.ink, "font-size": 14 });
      TX(sol, 480, 458, "Long 2023 · Vashishtha 2023 · Feng 2024 — the collaboration agenda, Sec. 4.3", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      return {
        update: function (t) {
          for (var i = 0; i < cells.length; i++) {
            var a0 = i * 0.14;
            cells[i].setAttribute("opacity", seg(t, a0, a0 + 0.18));
          }
          sol.setAttribute("opacity", seg(t, 0.55, 0.78));
        }
      };
    });

  // ---------- mount ----------
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:#0e1217;border:1px solid #27313d;border-radius:14px;padding:12px;font-family:ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#eef3f8";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", {}, svg);
    var mk = S("marker", { id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
    TX(svg, 40, 54, "Causal Inference and LLMs, Two-Way", { fill: C.ink, "font-size": 30, "font-weight": 800 });
    TX(svg, 40, 84, "Liu et al., Findings of NAACL 2025 — survey of the interplay (arXiv:2403.09606)", { fill: C.sub, "font-size": 17 });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.dim, "font-size": 16 });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { st: st, g: g, api: st.build(g) };
    });

    var st = document.createElement("style");
    st.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap}" +
      ".pwa-ctl button{min-height:44px;padding:0 18px;border-radius:10px;border:1px solid #27313d;background:#131a22;color:#eef3f8;font-size:15px;cursor:pointer}" +
      ".pwa-nav{background:#3b82f6!important;color:#fff!important;border:none!important}" +
      ".pwa-play{background:#2dd4bf!important;color:#04231c!important;border:none!important}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da}" +
      ".pwa-ind{font-size:14px;color:#66737f;white-space:nowrap;margin-left:auto}";
    root.appendChild(st);

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    function btn(label, cls, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      if (cls) b.className = cls;
      b.addEventListener("click", fn);
      ctl.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); });
    var bPlay = btn("Pause", "pwa-play", function () { playing = !playing; if (playing && t >= 1) t = 0; render(); });
    var bNext = btn("Next ▶", "pwa-nav", function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); });
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    ctl.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    ctl.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    try {
      var q = new URLSearchParams(location.search).get("step");
      if (q) { var n = parseInt(q, 10); if (n >= 1 && n <= scenes.length) { idx = n - 1; t = 1; playing = false; } }
    } catch (e) { }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      footerTx.setAttribute("font-size", sc.st.footer.length > 100 ? 14 : 16);
      capTx.textContent = sc.st.caption;
      indTx.textContent = (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(64, ts - last);
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    render();
    raf = requestAnimationFrame(tick);
    function destroy() { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; }
    el._pwaDestroy = destroy;
    return { destroy: destroy };
  }

  window.PaperAnim = { mount: mount };
})();