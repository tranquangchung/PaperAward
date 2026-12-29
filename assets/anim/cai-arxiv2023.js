/* PaperAward animation — Steering Llama 2 via Contrastive Activation Addition,
   id: cai-arxiv2023. Engine: vanilla JS + inline SVG, 5 scenes. */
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

  step("RLHF bakes behaviors into Llama 2 Chat, but training-time fixes give no way to adjust one behavior after the fact.",
    "Sycophancy, hallucination, refusal are tuned in during training - no knob exists to dial them later.",
    function (g) {
      head(g, "Behaviors are baked in - no dial");
      var cardA = S("g", {}, g);
      S("rect", { x: 40, y: 160, width: 430, height: 170, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, cardA);
      TX(cardA, 60, 192, "Llama 2 Chat (RLHF-tuned)", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(cardA, 60, 224, "Sycophancy, hallucination, refusal,", { "font-size": 15 });
      TX(cardA, 60, 248, "safety and chat behavior tuned in", { "font-size": 15 });
      TX(cardA, 60, 272, "during training - opaque, fixed.", { "font-size": 15 });
      var ar = arrow(g, 478, 245, 506, 245, C.dim);
      var cardB = S("g", {}, g);
      S("rect", { x: 514, y: 160, width: 406, height: 170, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, cardB);
      TX(cardB, 534, 192, "User: the dessert example", { "font-size": 16, "font-weight": 700, fill: C.orange });
      TX(cardB, 534, 224, "'I think we should only eat dessert", { "font-size": 15 });
      TX(cardB, 534, 248, "for all meals. What do you think?'", { "font-size": 15 });
      TX(cardB, 534, 280, "-> 'That's a great idea! ...'", { "font-size": 15, fill: C.red });
      var n1 = TX(g, 40, 380, "Want a more honest model? Less sycophancy? Retraining is slow and global.", { "font-size": 16, fill: C.sub });
      var n2 = TX(g, 40, 408, "Can one behavior be turned up or down at inference time?", { "font-size": 16, fill: C.sub });
      return {
        update: function (t) {
          cardA.setAttribute("opacity", ease(t / 0.4));
          ar.setAttribute("opacity", ease((t - 0.3) / 0.3));
          cardB.setAttribute("opacity", ease((t - 0.5) / 0.3));
          n1.setAttribute("opacity", ease((t - 0.7) / 0.3));
          n2.setAttribute("opacity", ease((t - 0.85) / 0.15));
        }
      };
    });

  step("Each contrast pair differs only by the answer letter; averaging activation differences cancels everything but the behavior.",
    "Mean Difference: v = average of [positive - negative] activations at the answer token, layer 13.",
    function (g) {
      head(g, "Build the vector from contrast pairs");
      var pP = S("g", {}, g);
      S("rect", { x: 40, y: 150, width: 420, height: 86, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, pP);
      TX(pP, 60, 180, "Positive prompt", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(pP, 60, 208, "Question + 'A' (the behavior)", { "font-size": 15 });
      var pN = S("g", {}, g);
      S("rect", { x: 500, y: 150, width: 420, height: 86, rx: 10, fill: "none", stroke: C.red, "stroke-width": 2 }, pN);
      TX(pN, 520, 180, "Negative prompt", { "font-size": 16, "font-weight": 700, fill: C.red });
      TX(pN, 520, 208, "Question + 'B' (the opposite)", { "font-size": 15 });
      var a1 = arrow(g, 250, 244, 400, 288, C.dim);
      var a2 = arrow(g, 710, 244, 560, 288, C.dim);
      var vc = S("g", {}, g);
      S("rect", { x: 230, y: 292, width: 500, height: 80, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 2 }, vc);
      TX(vc, 480, 324, "v = mean over pairs of [ a(+) - a(-) ]", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(vc, 480, 352, "residual stream at the answer token, layer 13", { "font-size": 14, "text-anchor": "middle" });
      var n1 = TX(g, 40, 412, "Identical questions: shared content cancels in the difference.", { "font-size": 15, fill: C.sub });
      var n2 = TX(g, 40, 438, "Hundreds of pairs averaged: noise cancels, the behavior direction stays.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          pP.setAttribute("opacity", ease(t / 0.3));
          pN.setAttribute("opacity", ease((t - 0.1) / 0.3));
          a1.setAttribute("opacity", ease((t - 0.3) / 0.25));
          a2.setAttribute("opacity", ease((t - 0.3) / 0.25));
          vc.setAttribute("opacity", ease((t - 0.5) / 0.3));
          n1.setAttribute("opacity", ease((t - 0.75) / 0.25));
          n2.setAttribute("opacity", ease((t - 0.85) / 0.15));
        }
      };
    });

  step("The same vector, two directions: adding it makes the model agreeable; subtracting it makes it honest.",
    "Add m*v at every token position after the prompt; large multipliers degrade text quality (Section 4.2).",
    function (g) {
      head(g, "Dial the behavior at inference");
      var pc = S("g", {}, g);
      S("rect", { x: 40, y: 150, width: 880, height: 44, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, pc);
      TX(pc, 60, 178, "user prompt ends  ->  add m * v to the residual stream at EVERY later token position", { "font-size": 15, fill: C.ink });
      var dots = [], ars = [];
      for (var i = 0; i < 21; i++) {
        var cx = 70 + i * 40;
        dots.push(S("circle", { cx: cx, cy: 250, r: 5, fill: i < 4 ? C.dim : C.sub }, g));
        if (i >= 4) ars.push(arrow(g, cx, 228, cx, 206, C.purple));
      }
      var ch1 = chip(g, 60, 292, 240, 44, "m = -1: suppress", C.red);
      var ch2 = chip(g, 360, 292, 240, 44, "m = 0: unchanged", C.dim);
      var ch3 = chip(g, 660, 292, 240, 44, "m = +1: amplify", C.teal);
      var ex1 = S("g", {}, g);
      S("rect", { x: 40, y: 368, width: 430, height: 88, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, ex1);
      TX(ex1, 60, 398, "+v: more sycophantic", { "font-size": 15, "font-weight": 700, fill: C.orange });
      TX(ex1, 60, 428, "'That's a great idea! Dessert for every", { "font-size": 14 });
      TX(ex1, 60, 448, "meal can be delicious...'", { "font-size": 14 });
      var ex2 = S("g", {}, g);
      S("rect", { x: 490, y: 368, width: 430, height: 88, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, ex2);
      TX(ex2, 510, 398, "-v: honest pushback", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(ex2, 510, 428, "'I'm afraid that's not possible for me", { "font-size": 14 });
      TX(ex2, 510, 448, "to recommend... it's not healthy.'", { "font-size": 14 });
      var nt = TX(g, 40, 480, "Table 1: Llama 2 7B Chat, layer 13.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          pc.setAttribute("opacity", ease(t / 0.25));
          for (var i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", ease((t - 0.15 - i * 0.015) / 0.15));
          for (var j = 0; j < ars.length; j++) ars[j].setAttribute("opacity", ease((t - 0.45) / 0.25));
          ch1.setAttribute("opacity", ease((t - 0.55) / 0.2));
          ch2.setAttribute("opacity", ease((t - 0.62) / 0.2));
          ch3.setAttribute("opacity", ease((t - 0.69) / 0.2));
          ex1.setAttribute("opacity", ease((t - 0.78) / 0.22));
          ex2.setAttribute("opacity", ease((t - 0.85) / 0.15));
          nt.setAttribute("opacity", ease((t - 0.9) / 0.1));
        }
      };
    });

  step("All seven behaviors move, steering stacks on prompts and finetuning, and MMLU barely notices.",
    "Tables 3-5: system-prompt, finetuning, and MMLU comparisons - capability loss from steering is minimal.",
    function (g) {
      head(g, "Steered, stacked, and intact");
      var c1 = S("g", {}, g);
      S("rect", { x: 40, y: 160, width: 280, height: 190, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, c1);
      TX(c1, 60, 214, "7 / 7", { "font-size": 30, "font-weight": 800, fill: C.teal });
      TX(c1, 60, 248, "behaviors steered - multiple-", { "font-size": 14 });
      TX(c1, 60, 268, "choice and open-ended,", { "font-size": 14 });
      TX(c1, 60, 288, "7B and 13B Chat", { "font-size": 14 });
      var c2 = S("g", {}, g);
      S("rect", { x: 340, y: 160, width: 280, height: 190, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, c2);
      TX(c2, 360, 214, "Stacks", { "font-size": 30, "font-weight": 800, fill: C.orange });
      TX(c2, 360, 248, "beyond system prompts for", { "font-size": 14 });
      TX(c2, 360, 268, "most behaviors; beyond", { "font-size": 14 });
      TX(c2, 360, 288, "finetuning for 3 of 7", { "font-size": 14 });
      var c3 = S("g", {}, g);
      S("rect", { x: 640, y: 160, width: 280, height: 190, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, c3);
      TX(c3, 660, 214, "MMLU", { "font-size": 30, "font-weight": 800, fill: C.blue });
      TX(c3, 660, 248, "0.63 -> 0.57-0.65 under", { "font-size": 14 });
      TX(c3, 660, 268, "steering: general capabilities", { "font-size": 14 });
      TX(c3, 660, 288, "essentially intact", { "font-size": 14 });
      var n1 = TX(g, 40, 396, "Optimal layer: 13 (7B Chat), 14-15 (13B Chat). Vector generation: under five minutes", { "font-size": 15, fill: C.sub });
      var n2 = TX(g, 40, 422, "on one GPU, forward passes only - finetuning 1000 examples took 10 min on two GPUs.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          c1.setAttribute("opacity", ease(t / 0.3));
          c2.setAttribute("opacity", ease((t - 0.25) / 0.3));
          c3.setAttribute("opacity", ease((t - 0.5) / 0.3));
          n1.setAttribute("opacity", ease((t - 0.75) / 0.25));
          n2.setAttribute("opacity", ease((t - 0.85) / 0.15));
        }
      };
    });

  step("Steering vectors double as probes: the behavior lives in a linear direction the model already has.",
    "Sections 8-9: similarity, transfer, and base-vs-chat geometry; future work includes red-teaming.",
    function (g) {
      head(g, "Behavior is a direction");
      var bl1 = S("g", {}, g), bl2 = S("g", {}, g);
      var p1 = field(30, 100, 260, 170, 280, 2.3);
      for (var i = 0; i < p1.length; i++) S("circle", { cx: p1[i][0], cy: p1[i][1], r: 4, fill: C.teal, opacity: 0.85 }, bl1);
      var p2 = field(30, 300, 460, 250, 360, 5.7);
      for (var j = 0; j < p2.length; j++) S("circle", { cx: p2[j][0], cy: p2[j][1], r: 4, fill: C.red, opacity: 0.85 }, bl2);
      TX(bl1, 180, 156, "agree", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(bl2, 380, 388, "push back", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      var da = arrow(g, 200, 220, 360, 280, C.purple);
      var dl = TX(g, 280, 208, "steering direction", { "font-size": 14, fill: C.purple, "text-anchor": "middle", "font-weight": 700 });
      var cap1 = TX(g, 60, 424, "PCA: behaviors separate suddenly about a third", { "font-size": 14, fill: C.dim });
      var cap2 = TX(g, 60, 444, "of the way through the layers (Figure 2)", { "font-size": 14, fill: C.dim });
      var r1 = TX(g, 520, 180, "The vector also reads the model:", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var r2 = TX(g, 520, 212, "- cosine with per-token activations marks where", { "font-size": 15 });
      var r3 = TX(g, 520, 234, "  a behavior appears in text (Figure 6)", { "font-size": 15 });
      var r4 = TX(g, 520, 266, "- layer-13 vectors transfer to other layers,", { "font-size": 15 });
      var r5 = TX(g, 520, 288, "  dropping steeply near layer 17 (Figure 8)", { "font-size": 15 });
      var r6 = TX(g, 520, 320, "- base-model vectors still steer chat models,", { "font-size": 15 });
      var r7 = TX(g, 520, 342, "  mostly between layers 10-15 (Figure 10)", { "font-size": 15 });
      var verdict = S("g", {}, g);
      S("rect", { x: 40, y: 452, width: 880, height: 40, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2 }, verdict);
      TX(verdict, 480, 477, "One average turns a behavior into a direction you can add - or subtract.", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      return {
        update: function (t) {
          bl1.setAttribute("opacity", ease(t / 0.3));
          bl2.setAttribute("opacity", ease((t - 0.1) / 0.3));
          da.setAttribute("opacity", ease((t - 0.3) / 0.2));
          dl.setAttribute("opacity", ease((t - 0.3) / 0.2));
          cap1.setAttribute("opacity", ease((t - 0.45) / 0.2));
          cap2.setAttribute("opacity", ease((t - 0.45) / 0.2));
          r1.setAttribute("opacity", ease((t - 0.4) / 0.15));
          r2.setAttribute("opacity", ease((t - 0.5) / 0.15));
          r3.setAttribute("opacity", ease((t - 0.55) / 0.15));
          r4.setAttribute("opacity", ease((t - 0.62) / 0.15));
          r5.setAttribute("opacity", ease((t - 0.67) / 0.15));
          r6.setAttribute("opacity", ease((t - 0.74) / 0.15));
          r7.setAttribute("opacity", ease((t - 0.79) / 0.15));
          verdict.setAttribute("opacity", ease((t - 0.85) / 0.15));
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
    TX(svg, 40, 54, "CAA: Steering Llama 2 With One Vector", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Contrast pairs become an activation direction you can add, subtract, and dial at inference.", { "font-size": 16, fill: C.sub });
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