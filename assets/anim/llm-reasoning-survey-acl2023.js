/* PaperAward animation — Towards Reasoning in Large Language Models: A Survey,
   id: llm-reasoning-survey-acl2023. Engine: vanilla JS + inline SVG, 5 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function field(n, x0, x1, y0, y1, seed) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = Math.sin((i + 1) * seed) * 43758.5453;
      var b = Math.sin((i + 1) * seed * 1.7 + 3.1) * 24634.6345;
      pts.push([x0 + (a - Math.floor(a)) * (x1 - x0), y0 + (b - Math.floor(b)) * (y1 - y0)]);
    }
    return pts;
  }
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }

  step("Three classic senses of reasoning; the survey narrows to informal deductive reasoning in large models.",
    "Deductive: true premises guarantee a true conclusion. Inductive and abductive stay likely, not certain.",
    function (g) {
      head(g, "What is reasoning?");
      var cards = [
        { t: "Deductive", l1: "All whales are mammals;", l2: "so whales have kidneys.", tag: "must be true", col: C.teal },
        { t: "Inductive", l1: "Every winged creature seen", l2: "was a bird; this one flies.", tag: "likely true", col: C.blue },
        { t: "Abductive", l1: "Car dead + puddle below:", l2: "best guess, radiator leak.", tag: "best explanation", col: C.purple }
      ];
      var gs = [];
      for (var i = 0; i < 3; i++) {
        var c = cards[i], x = 40 + i * 300;
        var gg = S("g", {}, g);
        S("rect", { x: x, y: 170, width: 270, height: 150, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, gg);
        TX(gg, x + 16, 202, c.t, { "font-size": 16, "font-weight": 800, fill: C.ink });
        TX(gg, x + 16, 234, c.l1, { "font-size": 13, fill: C.sub });
        TX(gg, x + 16, 256, c.l2, { "font-size": 13, fill: C.sub });
        TX(gg, x + 16, 296, c.tag, { "font-size": 13, "font-weight": 700, fill: c.col });
        gs.push(gg);
      }
      var n1 = TX(g, 40, 392, "The survey narrows to informal deductive reasoning in LLMs (Section 2).", { "font-size": 15, fill: C.sub });
      var n2 = TX(g, 40, 420, "And it warns: using the word 'reasoning' is not proof that models reason.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) gs[i].setAttribute("opacity", ease(clamp(t * 3 - i * 0.6, 0, 1)));
          n1.setAttribute("opacity", ease(clamp(t * 3 - 1.6, 0, 1)));
          n2.setAttribute("opacity", ease(clamp(t * 3 - 2.0, 0, 1)));
        }
      };
    });

  step("Techniques split by whether model weights change: finetune, prompt, or mix.",
    "Hybrids change the model; prompting steers frozen weights; pure finetuning is costly and domain-locked.",
    function (g) {
      head(g, "Three routes to reasoning");
      var routes = [
        { n: "1 - Supervised finetuning", b1: "Train on rationale data:", b2: "CoS-E, scratchpads, CoT sets.", tag: "costly, domain-locked", col: C.red },
        { n: "2 - Prompting & ICL", b1: "Frozen weights; exemplars", b2: "carry the reasoning steps.", tag: "no training needed", col: C.teal },
        { n: "3 - Hybrid", b1: "CoT data in training (Flan);", b2: "self-bootstrapping (STaR).", tag: "weights + prompts", col: C.orange }
      ];
      var gs = [];
      for (var i = 0; i < 3; i++) {
        var r = routes[i], x = 40 + i * 307;
        var gg = S("g", {}, g);
        S("rect", { x: x, y: 175, width: 265, height: 170, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, gg);
        TX(gg, x + 14, 207, r.n, { "font-size": 15, "font-weight": 800, fill: C.ink });
        TX(gg, x + 14, 240, r.b1, { "font-size": 13, fill: C.sub });
        TX(gg, x + 14, 262, r.b2, { "font-size": 13, fill: C.sub });
        TX(gg, x + 14, 316, r.tag, { "font-size": 13, "font-weight": 700, fill: r.col });
        gs.push(gg);
      }
      var n1 = TX(g, 40, 404, "Section 3: only the hybrid route changes what the model knows -", { "font-size": 15, fill: C.sub });
      var n2 = TX(g, 40, 432, "prompting only changes how a frozen model answers.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) gs[i].setAttribute("opacity", ease(clamp(t * 3 - i * 0.6, 0, 1)));
          n1.setAttribute("opacity", ease(clamp(t * 3 - 1.6, 0, 1)));
          n2.setAttribute("opacity", ease(clamp(t * 3 - 2.0, 0, 1)));
        }
      };
    });

  step("Chain-of-thought exemplars make the model emit intermediate steps before the answer.",
    "Zero-shot CoT needs no exemplars; self-consistency samples many paths and keeps the majority answer.",
    function (g) {
      head(g, "Chain-of-thought, worked");
      var inG = S("g", {}, g);
      S("rect", { x: 40, y: 160, width: 880, height: 46, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, inG);
      TX(inG, 56, 189, "Input: Roger has 5 tennis balls. He buys 2 more cans of 3 each. How many now?", { "font-size": 14, fill: C.ink });
      arrow(g, 480, 206, 480, 226);
      var raG = S("g", {}, g);
      S("rect", { x: 40, y: 228, width: 560, height: 64, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, raG);
      TX(raG, 56, 254, "[chain of thought] 2 cans x 3 = 6 balls;", { "font-size": 14, fill: C.sub });
      TX(raG, 56, 278, "5 + 6 = 11.", { "font-size": 14, fill: C.sub });
      arrow(g, 604, 260, 656, 260);
      var outG = S("g", {}, g);
      S("rect", { x: 660, y: 228, width: 260, height: 64, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, outG);
      TX(outG, 676, 254, "[output]", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(outG, 676, 278, "The answer is 11.", { "font-size": 14, fill: C.ink });
      var ch1 = chip(g, 40, 336, 352, 40, "Zero-shot CoT: 'Let's think step by step'", C.blue);
      var ch2 = chip(g, 412, 336, 330, 40, "Self-consistency: vote over paths", C.purple);
      var note = TX(g, 40, 424, "Exemplars carry intermediate steps; the model copies the pattern (Section 3.2.1).", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          inG.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
          raG.setAttribute("opacity", ease(clamp(t * 3 - 0.7, 0, 1)));
          outG.setAttribute("opacity", ease(clamp(t * 3 - 1.4, 0, 1)));
          ch1.setAttribute("opacity", ease(clamp(t * 3 - 1.8, 0, 1)));
          ch2.setAttribute("opacity", ease(clamp(t * 3 - 2.0, 0, 1)));
          note.setAttribute("opacity", ease(clamp(t * 3 - 2.2, 0, 1)));
        }
      };
    });

  step("Refine exemplars, explore many paths, verify candidates - plus decomposition for hard problems.",
    "These three levers (rationale engineering) drive most reported accuracy gains in CoT prompting.",
    function (g) {
      head(g, "Engineer the rationale");
      var cols = [
        { n: "Refine exemplars", b1: "Auto-CoT clusters questions,", b2: "one written rationale per cluster.", col: C.blue },
        { n: "Explore paths", b1: "sample many reasoning chains;", b2: "keep the majority answer.", col: C.purple },
        { n: "Verify candidates", b1: "trained verifier scores each;", b2: "or the LLM verifies itself.", col: C.orange }
      ];
      var gs = [];
      for (var i = 0; i < 3; i++) {
        var c = cols[i], x = 40 + i * 307;
        var gg = S("g", {}, g);
        S("rect", { x: x, y: 170, width: 265, height: 150, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, gg);
        TX(gg, x + 14, 202, c.n, { "font-size": 15, "font-weight": 800, fill: c.col });
        TX(gg, x + 14, 236, c.b1, { "font-size": 13, fill: C.sub });
        TX(gg, x + 14, 258, c.b2, { "font-size": 13, fill: C.sub });
        gs.push(gg);
      }
      var strip = S("g", {}, g);
      S("rect", { x: 40, y: 350, width: 880, height: 52, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, strip);
      TX(strip, 56, 382, "Decomposition (least-to-most): split into subproblems, solve in order, chain answers forward.", { "font-size": 14, fill: C.ink });
      var note = TX(g, 40, 444, "Sections 3.2.2-3.2.3: most prompting gains come from these levers.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) gs[i].setAttribute("opacity", ease(clamp(t * 3 - i * 0.5, 0, 1)));
          strip.setAttribute("opacity", ease(clamp(t * 3 - 1.6, 0, 1)));
          note.setAttribute("opacity", ease(clamp(t * 3 - 2.2, 0, 1)));
        }
      };
    });

  step("Evidence on both sides; the survey refuses to declare LLMs reasoners.",
    "Emergent scale and CoT gains vs planning failures and frequency sensitivity: verdict - too early.",
    function (g) {
      head(g, "Do LLMs really reason?");
      var forG = S("g", {}, g);
      S("rect", { x: 40, y: 168, width: 420, height: 164, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, forG);
      TX(forG, 58, 200, "For reasoning:", { "font-size": 15, "font-weight": 800, fill: C.teal });
      var forItems = [
        "Reasoning emerges around 100B parameters",
        "CoT gains and better OOD robustness",
        "Human-like content effects in judgments"
      ];
      for (var i = 0; i < 3; i++) {
        S("circle", { cx: 64, cy: 228 + i * 30 - 4, r: 3, fill: C.teal }, forG);
        TX(forG, 76, 228 + i * 30, forItems[i], { "font-size": 14, fill: C.sub });
      }
      var agG = S("g", {}, g);
      S("rect", { x: 500, y: 168, width: 420, height: 164, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, agG);
      TX(agG, 518, 200, "Against:", { "font-size": 15, "font-weight": 800, fill: C.red });
      var agItems = [
        "Fails simple commonsense planning",
        "Scores track term frequencies",
        "Invalid rationales, right answers"
      ];
      for (var j = 0; j < 3; j++) {
        S("circle", { cx: 524, cy: 228 + j * 30 - 4, r: 3, fill: C.red }, agG);
        TX(agG, 536, 228 + j * 30, agItems[j], { "font-size": 14, fill: C.sub });
      }
      var verdict = S("g", {}, g);
      S("rect", { x: 40, y: 366, width: 880, height: 60, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, verdict);
      TX(verdict, 60, 402, "Verdict (Section 6): too early to conclude; robust reasoning is not there yet.", { "font-size": 16, "font-weight": 700, fill: C.orange });
      return {
        update: function (t) {
          forG.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
          agG.setAttribute("opacity", ease(clamp(t * 3 - 0.8, 0, 1)));
          verdict.setAttribute("opacity", ease(clamp(t * 3 - 1.7, 0, 1)));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "LLM Reasoning: A Survey Map", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A taxonomy of techniques to elicit reasoning - and an honest verdict on whether models truly reason.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();