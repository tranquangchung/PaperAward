/* knowledge-conflicts-emnlp2024 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/knowledge-conflicts-emnlp2024.js"></script>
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

  /* ---------- palette ---------- */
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ---------- local scene helpers ---------- */
  function rw(g, x, y, w, h, fill, stroke, rx) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: (rx == null ? 8 : rx),
      fill: fill, stroke: (stroke || C.line), "stroke-width": 1, opacity: 0 }, g);
  }
  function tx(g, x, y, str, attrs) {
    var a = attrs || {};
    if (a["font-size"] == null) a["font-size"] = 15;
    if (!a.fill) a.fill = C.sub;
    a.opacity = 0;
    return TX(g, x, y, str, a);
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g);
    S("path", { d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
      " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z", fill: color, opacity: 0 }, g);
  }

  /* ============ scene 1 - two knowledge stores, one question ============ */
  step("One question meets two knowledge stores: retrieved documents say Brazil, the weights say Italy.",
       "Survey · the setup", function (g) {
    tx(g, 40, 122, "Two knowledge stores feed every answer", { "font-size": 16, fill: C.sub });
    rw(g, 40, 140, 880, 50, "#151c24", C.purple);
    tx(g, 60, 172, "Question:  \"Which team won the most FIFA World Cups?\"", { "font-size": 15, fill: C.ink });
    rw(g, 40, 210, 420, 150, "#151c24", C.orange);
    tx(g, 60, 236, "I. Context  (prompt + retrieval)", { "font-size": 13, "font-weight": 700, fill: C.orange });
    tx(g, 60, 262, "\"Brazil … five World Cup triumphs\"", { "font-size": 13, fill: C.ink });
    tx(g, 60, 286, "\"Germany has officially claimed the title…\"", { "font-size": 13, fill: C.ink });
    tx(g, 60, 312, "(the two docs disagree: inter-context)", { "font-size": 12, fill: C.dim });
    rw(g, 500, 210, 420, 150, "#151c24", C.blue);
    tx(g, 520, 236, "II. Memory  (weights)", { "font-size": 13, "font-weight": 700, fill: C.blue });
    tx(g, 540, 262, "\"Italy … four titles (1934–2006)\"", { "font-size": 13, fill: C.ink });
    tx(g, 540, 286, "\"As of April 2023 … Brazil, five times\"", { "font-size": 13, fill: C.ink });
    tx(g, 540, 312, "(static: frozen at pre-training)", { "font-size": 12, fill: C.dim });
    rw(g, 380, 386, 200, 46, "#151c24", C.teal);
    tx(g, 402, 415, "LLM must choose", { "font-size": 13, "font-weight": 700, fill: C.teal });
    arrow(g, 250, 365, 430, 388, C.orange);
    arrow(g, 710, 365, 530, 388, C.blue);
    tx(g, 40, 466, "Contextual knowledge vs parametric knowledge — disagreements between them are knowledge conflicts", { "font-size": 13.5, fill: C.sub });
    return { update: fadeAll(g) };
  });

  /* ============ scene 2 - three conflict types ============ */
  step("Who disagrees with whom gives three types: context vs memory, context vs context, memory vs itself.",
       "Survey · the taxonomy", function (g) {
    tx(g, 40, 122, "Three places a disagreement can live", { "font-size": 16, fill: C.sub });
    rw(g, 40, 140, 280, 200, "#151c24", C.red);
    tx(g, 60, 166, "Context–memory  (CM)", { "font-size": 14, "font-weight": 700, fill: C.red });
    tx(g, 60, 196, "context vs memory", { "font-size": 13, fill: C.ink });
    tx(g, 60, 220, "docs say Brazil ×5", { "font-size": 12, fill: C.sub });
    tx(g, 60, 240, "weights say Italy ×4", { "font-size": 12, fill: C.sub });
    tx(g, 60, 268, "causes: stale weights,", { "font-size": 12, fill: C.dim });
    tx(g, 60, 286, "misinformation in docs", { "font-size": 12, fill: C.dim });
    tx(g, 60, 316, "§2", { "font-size": 12, fill: C.dim });
    rw(g, 340, 140, 280, 200, "#151c24", C.orange);
    tx(g, 360, 166, "Inter-context  (IC)", { "font-size": 14, "font-weight": 700, fill: C.orange });
    tx(g, 360, 196, "context vs context", { "font-size": 13, fill: C.ink });
    tx(g, 360, 220, "\"Germany claimed it\"", { "font-size": 12, fill: C.sub });
    tx(g, 360, 240, "vs \"Brazil five triumphs\"", { "font-size": 12, fill: C.sub });
    tx(g, 360, 268, "causes: misinformation,", { "font-size": 12, fill: C.dim });
    tx(g, 360, 286, "outdated documents", { "font-size": 12, fill: C.dim });
    tx(g, 360, 316, "§3", { "font-size": 12, fill: C.dim });
    rw(g, 640, 140, 280, 200, "#151c24", C.blue);
    tx(g, 660, 166, "Intra-memory  (IM)", { "font-size": 14, "font-weight": 700, fill: C.blue });
    tx(g, 660, 196, "memory vs memory", { "font-size": 13, fill: C.ink });
    tx(g, 660, 220, "Q1 → Brazil", { "font-size": 12, fill: C.sub });
    tx(g, 660, 240, "Q2 (paraphrase) → Italy", { "font-size": 12, fill: C.sub });
    tx(g, 660, 268, "causes: corpus bias,", { "font-size": 12, fill: C.dim });
    tx(g, 660, 286, "decoding, knowledge editing", { "font-size": 12, fill: C.dim });
    tx(g, 660, 316, "§4", { "font-size": 12, fill: C.dim });
    tx(g, 40, 386, "Behavior and fixes differ by type — the survey's whole taxonomy (Figure 3)", { "font-size": 15, fill: C.ink });
    tx(g, 40, 420, "Each type gets the same treatment: causes → measured behavior → solutions (pre-hoc / post-hoc)", { "font-size": 13, fill: C.sub });
    return { update: fadeAll(g) };
  });

  /* ============ scene 3 - CM: crafting decides the winner ============ */
  step("Under context-memory conflict the winner flips with the test: entity swaps favor memory, generated counter-memory favors context.",
       "Survey · CM behavior", function (g) {
    tx(g, 40, 122, "Context-memory conflict: who wins depends on the test", { "font-size": 16, fill: C.sub });
    rw(g, 120, 240, 90, 180, C.red, C.red);
    tx(g, 120, 228, ">60%", { "font-size": 16, "font-weight": 800, fill: C.ink });
    tx(g, 70, 442, "entity-substitution", { "font-size": 12, fill: C.sub });
    tx(g, 70, 458, "chose MEMORY", { "font-size": 12, fill: C.red });
    rw(g, 300, 180, 90, 240, C.teal, C.teal);
    tx(g, 300, 168, ">80%", { "font-size": 16, "font-weight": 800, fill: C.ink });
    tx(g, 250, 442, "generation-based", { "font-size": 12, fill: C.sub });
    tx(g, 250, 458, "chose CONTEXT", { "font-size": 12, fill: C.teal });
    S("line", { x1: 60, y1: 420, x2: 460, y2: 420, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
    tx(g, 60, 478, "Xie et al. 2023 · ChatGPT, GPT-4, PaLM2 (swap); all six models (generation)", { "font-size": 12, fill: C.dim });
    rw(g, 520, 140, 400, 130, "#151c24", C.orange);
    tx(g, 540, 166, "Misinformation in context", { "font-size": 13, "font-weight": 700, fill: C.orange });
    tx(g, 540, 192, "ChatGPT performance drops up to", { "font-size": 13, fill: C.ink });
    tx(g, 540, 236, "87%", { "font-size": 40, "font-weight": 800, fill: C.red });
    tx(g, 540, 258, "Pan et al. 2023b · NQ-1500, CovidNews", { "font-size": 11, fill: C.dim });
    rw(g, 520, 290, 400, 100, "#151c24", C.purple);
    tx(g, 540, 316, "Belief alteration across rounds", { "font-size": 13, "font-weight": 700, fill: C.purple });
    tx(g, 540, 344, "20.7% → 78.2%", { "font-size": 22, "font-weight": 800, fill: C.ink });
    tx(g, 540, 368, "as counter-memory context grows (Xu et al. 2023)", { "font-size": 11, fill: C.dim });
    return { update: fadeAll(g) };
  });

  /* ============ scene 4 - IC: noise and contradiction ============ */
  step("Inter-context conflict hurts through noise and contradictions; detection ability separates the models.",
       "Survey · IC behavior", function (g) {
    tx(g, 40, 122, "Inter-context conflict: noisy, contradictory evidence", { "font-size": 16, fill: C.sub });
    rw(g, 40, 140, 420, 160, "#151c24", C.orange);
    tx(g, 60, 166, "Noise in evidence (RGB)", { "font-size": 13, "font-weight": 700, fill: C.orange });
    tx(g, 60, 194, "noise rate > 0.8  →", { "font-size": 13, fill: C.ink });
    tx(g, 60, 236, "−20%", { "font-size": 36, "font-weight": 800, fill: C.red });
    tx(g, 60, 262, "performance for every model", { "font-size": 13, fill: C.ink });
    tx(g, 60, 284, "Chen et al. 2023b", { "font-size": 11, fill: C.dim });
    rw(g, 500, 140, 420, 160, "#151c24", C.blue);
    tx(g, 520, 166, "Spotting self-contradiction", { "font-size": 13, "font-weight": 700, fill: C.blue });
    tx(g, 520, 196, "GPT-4 on CONTRADOC: >70%", { "font-size": 13, fill: C.ink });
    tx(g, 520, 222, "all other models: <50%", { "font-size": 13, fill: C.ink });
    tx(g, 520, 248, "Li et al. 2023a", { "font-size": 11, fill: C.dim });
    tx(g, 40, 348, "Recall under conflicting evidence: ChatGPT declines least — still more than 10% (Jin et al. 2024a)", { "font-size": 14, fill: C.ink });
    tx(g, 40, 380, "Models favor documents that match their memory, are popular, or are well corroborated", { "font-size": 13, fill: C.sub });
    tx(g, 40, 412, "(Xie et al. 2023) — so fake documents aligned with memory are the hardest to resist", { "font-size": 13, fill: C.sub });
    return { update: fadeAll(g) };
  });

  /* ============ scene 5 - IM: self-inconsistency ============ */
  step("Intra-memory conflict shows up as self-inconsistency: rephrased questions flip answers, even for GPT-4.",
       "Survey · IM behavior", function (g) {
    tx(g, 40, 122, "Intra-memory conflict: the weights contradict themselves", { "font-size": 16, fill: C.sub });
    rw(g, 120, 304, 80, 96, C.red, C.red);
    tx(g, 120, 292, "32%", { "font-size": 15, "font-weight": 800, fill: C.ink });
    tx(g, 86, 422, "GPT-4", { "font-size": 12, fill: C.sub });
    tx(g, 86, 438, "FaVIQ", { "font-size": 12, fill: C.sub });
    rw(g, 260, 361, 80, 39, C.orange, C.orange);
    tx(g, 260, 349, "13%", { "font-size": 15, "font-weight": 800, fill: C.ink });
    tx(g, 226, 422, "GPT-4", { "font-size": 12, fill: C.sub });
    tx(g, 226, 438, "CommonsenseQA", { "font-size": 12, fill: C.sub });
    rw(g, 400, 250, 80, 150, C.purple, C.purple);
    tx(g, 400, 238, "50%", { "font-size": 15, "font-weight": 800, fill: C.ink });
    tx(g, 366, 422, "Alpaca-30B", { "font-size": 12, fill: C.sub });
    tx(g, 366, 438, "inconsistent", { "font-size": 12, fill: C.sub });
    S("line", { x1: 60, y1: 400, x2: 520, y2: 400, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
    tx(g, 60, 470, "Inconsistency rate on rephrased questions", { "font-size": 12, fill: C.dim });
    rw(g, 560, 140, 360, 130, "#151c24", C.teal);
    tx(g, 580, 166, "Encoders on knowledge triples", { "font-size": 13, "font-weight": 700, fill: C.teal });
    tx(g, 580, 192, "consistency barely above", { "font-size": 13, fill: C.ink });
    tx(g, 580, 232, "50–60%", { "font-size": 30, "font-weight": 800, fill: C.ink });
    tx(g, 580, 256, "Elazar et al. 2021 · BERT/RoBERTa/ALBERT", { "font-size": 11, fill: C.dim });
    tx(g, 560, 316, "Mündler et al. 2023: LLMs write contradictory", { "font-size": 13, fill: C.ink });
    tx(g, 560, 338, "content 15.7–22.9% of the time", { "font-size": 13, fill: C.ink });
    tx(g, 560, 372, "Fixes: consistency fine-tuning, plug-ins (CRM),", { "font-size": 13, fill: C.sub });
    tx(g, 560, 394, "output ensembling (ConCoRD), ITI, DoLa", { "font-size": 13, fill: C.sub });
    return { update: fadeAll(g) };
  });

  /* ============ scene 6 - headline ============ */
  step("Headline: behavior depends on the conflict type, and fixes matched to an objective deliver large measured gains.",
       "Survey · headline", function (g) {
    tx(g, 40, 148, "+54.4%  ·  +128%", { "font-size": 34, "font-weight": 800, fill: C.teal });
    tx(g, 40, 176, "Memotrap and NQ-SWAP gains for faithful-to-context (Shi et al. 2023a)", { "font-size": 13, fill: C.sub });
    tx(g, 40, 226, "20.7% → 78.2%", { "font-size": 26, "font-weight": 800, fill: C.orange });
    tx(g, 40, 252, "belief alteration grows with counter-memory rounds (Xu et al. 2023)", { "font-size": 13, fill: C.sub });
    tx(g, 40, 302, "up to 87% drop", { "font-size": 26, "font-weight": 800, fill: C.red });
    tx(g, 40, 328, "with misinformation in context and no defense (Pan et al. 2023b)", { "font-size": 13, fill: C.sub });
    rw(g, 40, 356, 880, 60, "#151c24", C.teal);
    tx(g, 60, 382, "Match the fix to the objective and the timing:", { "font-size": 14, "font-weight": 700, fill: C.teal });
    tx(g, 60, 404, "follow context · discriminate misinformation · disentangle sources — pre-hoc or post-hoc", { "font-size": 13, fill: C.ink });
    tx(g, 40, 456, "Three conflict types, one checklist: identify stores → name disagreement → measure behavior → fix", { "font-size": 13.5, fill: C.sub });
    return { update: fadeAll(g) };
  });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Knowledge Conflicts for LLMs: A Survey", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Rongwu Xu, Zehan Qi, Zhijiang Guo, et al. · EMNLP 2024", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();