/* PaperAward animation — The Lessons of Developing Process Reward Models,
   id: prm-lessons-arxiv2025. Engine: vanilla JS + inline SVG, 5 scenes. */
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
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }

  step("PRM training labels come from two sources: MC completion guesses or a judge reading the step.",
    "MC label = fraction of completions from the step that reach the right answer (860k samples).",
    function (g) {
      head(g, "Two ways to label a step");
      var cardA = S("g", {}, g);
      S("rect", { x: 40, y: 156, width: 430, height: 180, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, cardA);
      TX(cardA, 60, 188, "Monte Carlo estimation", { "font-size": 16, "font-weight": 700, fill: C.blue });
      TX(cardA, 60, 220, "Sample K completions from the step;", { "font-size": 15 });
      TX(cardA, 60, 244, "label = fraction reaching the", { "font-size": 15 });
      TX(cardA, 60, 268, "correct final answer (p_k).", { "font-size": 15 });
      TX(cardA, 60, 300, "Cheap, scales to 860k steps", { "font-size": 14, fill: C.dim });
      var cardB = S("g", {}, g);
      S("rect", { x: 514, y: 156, width: 406, height: 180, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 2 }, cardB);
      TX(cardB, 534, 188, "LLM-as-a-judge", { "font-size": 16, "font-weight": 700, fill: C.purple });
      TX(cardB, 534, 220, "Qwen2.5-72B-Instruct reads", { "font-size": 15 });
      TX(cardB, 534, 244, "each step and marks it correct", { "font-size": 15 });
      TX(cardB, 534, 268, "or incorrect - no sampling.", { "font-size": 15 });
      TX(cardB, 534, 300, "Purer, but also model-biased", { "font-size": 14, fill: C.dim });
      var n1 = TX(g, 40, 380, "Human annotation exists too: 264k MATH steps - best ProcessBench F1 (56.5)", { "font-size": 15, fill: C.sub });
      var n2 = TX(g, 40, 406, "but it does not scale. MC is the default; this paper audits whether it is good enough.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          cardA.setAttribute("opacity", ease(t / 0.4));
          cardB.setAttribute("opacity", ease((t - 0.35) / 0.3));
          n1.setAttribute("opacity", ease((t - 0.65) / 0.25));
          n2.setAttribute("opacity", ease((t - 0.85) / 0.15));
        }
      };
    });

  step("A wrong step whose lucky completions still land the right answer gets a high MC label.",
    "Step '3x + 5 = 20, so x = 3' is wrong, yet 2 of 8 completions reach the answer 5 anyway.",
    function (g) {
      head(g, "Why MC lies");
      var stp = S("g", {}, g);
      S("rect", { x: 40, y: 150, width: 560, height: 64, rx: 10, fill: "none", stroke: C.red, "stroke-width": 2 }, stp);
      TX(stp, 60, 176, "Step k: 'since 3x + 5 = 20, we get x = 3'", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(stp, 60, 200, "WRONG step - but completions can still recover", { "font-size": 14, fill: C.red });
      var dots = [];
      for (var i = 0; i < 8; i++) {
        dots.push(S("circle", { cx: 80 + i * 62, cy: 252, r: 9, fill: i < 2 ? C.teal : C.red }, g));
        TX(g, 80 + i * 62, 284, i < 2 ? "ok" : "no", { "font-size": 13, fill: i < 2 ? C.teal : C.dim, "text-anchor": "middle" });
      }
      var mc = S("g", {}, g);
      S("rect", { x: 40, y: 310, width: 270, height: 76, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, mc);
      TX(mc, 175, 340, "MC soft label p_k = 0.25", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(mc, 175, 366, "hard label at threshold 0 = 1", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var jd = S("g", {}, g);
      S("rect", { x: 330, y: 310, width: 270, height: 76, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 2 }, jd);
      TX(jd, 465, 340, "judge: incorrect", { "font-size": 15, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      TX(jd, 465, 366, "reads the line, not the outcome", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var r1 = TX(g, 640, 180, "Result: MC-trained PRMs", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var r2 = TX(g, 640, 212, "degenerate into value models.", { "font-size": 15 });
      var r3 = TX(g, 640, 244, "ProcessBench F1: MC 28.9-40.1", { "font-size": 15, fill: C.red });
      var r4 = TX(g, 640, 268, "vs human 56.5 (Table 4).", { "font-size": 15 });
      var r5 = TX(g, 640, 300, "Correct answers hide broken steps:", { "font-size": 15, fill: C.sub });
      var r6 = TX(g, 640, 324, "5.1% (GSM8K) to 43.4% (Omni)", { "font-size": 15, fill: C.sub });
      var r7 = TX(g, 640, 348, "of right answers have wrong steps", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          stp.setAttribute("opacity", ease(t / 0.25));
          for (var i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", ease((t - 0.2 - i * 0.03) / 0.12));
          mc.setAttribute("opacity", ease((t - 0.5) / 0.2));
          jd.setAttribute("opacity", ease((t - 0.6) / 0.2));
          r1.setAttribute("opacity", ease((t - 0.55) / 0.15));
          r2.setAttribute("opacity", ease((t - 0.6) / 0.15));
          r3.setAttribute("opacity", ease((t - 0.68) / 0.15));
          r4.setAttribute("opacity", ease((t - 0.73) / 0.15));
          r5.setAttribute("opacity", ease((t - 0.8) / 0.12));
          r6.setAttribute("opacity", ease((t - 0.85) / 0.1));
          r7.setAttribute("opacity", ease((t - 0.9) / 0.1));
        }
      };
    });

  step("Keep a step's label only where MC and the judge agree; about 40 percent of the data survives.",
    "Consensus filtering removes exactly the steps where completion success and step correctness diverge.",
    function (g) {
      head(g, "Consensus filtering");
      var cols = S("g", {}, g);
      TX(cols, 250, 168, "MC label", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(cols, 450, 168, "judge label", { "font-size": 15, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      TX(cols, 700, 168, "kept?", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var rows = [];
      var spec = [["correct", "correct", true], ["wrong", "wrong", true], ["p=0.5", "incorrect", false], ["correct", "incorrect", false]];
      for (var i = 0; i < 4; i++) {
        var y = 186 + i * 46;
        var rg = S("g", {}, g);
        S("rect", { x: 40, y: y, width: 880, height: 38, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1 }, rg);
        TX(rg, 250, y + 25, spec[i][0], { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
        TX(rg, 450, y + 25, spec[i][1], { "font-size": 14, fill: C.purple, "text-anchor": "middle" });
        TX(rg, 700, y + 25, spec[i][2] ? "KEEP -> hard label" : "drop (disagree)", { "font-size": 14, fill: spec[i][2] ? C.teal : C.red, "text-anchor": "middle", "font-weight": 700 });
        rows.push(rg);
      }
      var n1 = TX(g, 40, 400, "About 40% of MC steps survive; agreement marks labels both signals trust.", { "font-size": 15, fill: C.sub });
      var n2 = TX(g, 40, 426, "Train with hard labels at threshold 0 (best: Fig 5). 350k filtered samples beat", { "font-size": 15, fill: C.sub });
      var n3 = TX(g, 40, 452, "860k MC samples on both BoN (65.9 vs 64.3) and ProcessBench (40.1 vs 28.9).", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          cols.setAttribute("opacity", ease(t / 0.2));
          for (var i = 0; i < rows.length; i++) rows[i].setAttribute("opacity", ease((t - 0.1 - i * 0.12) / 0.12));
          n1.setAttribute("opacity", ease((t - 0.65) / 0.15));
          n2.setAttribute("opacity", ease((t - 0.75) / 0.15));
          n3.setAttribute("opacity", ease((t - 0.85) / 0.15));
        }
      };
    });

  step("Best-of-N picks the highest-scoring response - which can be a broken path that got lucky.",
    "Product score S(r) = product of step scores lets a flawed-but-lucky response outrank a true one.",
    function (g) {
      head(g, "BoN hides process errors");
      var rA = S("g", {}, g);
      S("rect", { x: 40, y: 156, width: 430, height: 150, rx: 10, fill: "none", stroke: C.red, "stroke-width": 2 }, rA);
      TX(rA, 60, 186, "Response A - broken but lucky", { "font-size": 15, "font-weight": 700, fill: C.red });
      var sa = [0.9, 0.85, 0.95, 0.9];
      for (var i = 0; i < 4; i++) chip(rA, 60 + i * 100, 202, 88, 34, "s=" + sa[i], C.orange);
      TX(rA, 60, 268, "one step is wrong, scores stay high;", { "font-size": 14 });
      TX(rA, 60, 290, "product = 0.65, answer correct", { "font-size": 14, fill: C.sub });
      var rB = S("g", {}, g);
      S("rect", { x: 514, y: 156, width: 406, height: 150, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, rB);
      TX(rB, 534, 186, "Response B - genuinely correct", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var sb = [0.95, 0.3, 0.9, 0.92];
      for (var j = 0; j < 4; j++) chip(rB, 534 + j * 94, 202, 82, 34, "s=" + sb[j], j === 1 ? C.red : C.teal);
      TX(rB, 534, 268, "all steps right; step 2 scored low", { "font-size": 14 });
      TX(rB, 534, 290, "product = 0.074 by a noisy PRM", { "font-size": 14, fill: C.sub });
      var pick = S("g", {}, g);
      S("rect", { x: 240, y: 330, width: 480, height: 46, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, pick);
      TX(pick, 480, 359, "BoN picks A: PRMs that score everything high win", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var n1 = TX(g, 40, 412, "Where the PRM minimum lands exposes it: MC-trained PRMs put the min score on the", { "font-size": 15, fill: C.sub });
      var n2 = TX(g, 40, 438, "final step 54.6% of the time (outcome graders); consensus PRMs: 17.5-18.0% (Fig 8).", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          rA.setAttribute("opacity", ease(t / 0.3));
          rB.setAttribute("opacity", ease((t - 0.25) / 0.3));
          pick.setAttribute("opacity", ease((t - 0.55) / 0.2));
          n1.setAttribute("opacity", ease((t - 0.75) / 0.15));
          n2.setAttribute("opacity", ease((t - 0.85) / 0.15));
        }
      };
    });

  step("Filter by consensus, label hard, evaluate with BoN AND ProcessBench: state-of-the-art open PRMs.",
    "Qwen2.5-Math-PRM-7B/72B: BoN 67.6/69.3, ProcessBench F1 73.5/78.3 - above GPT-4-0806 (61.9).",
    function (g) {
      head(g, "Judge the step, not the ending");
      var c1 = S("g", {}, g);
      S("rect", { x: 40, y: 160, width: 280, height: 170, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, c1);
      TX(c1, 60, 212, "67.6 / 69.3", { "font-size": 26, "font-weight": 800, fill: C.teal });
      TX(c1, 60, 244, "BoN-8 avg accuracy, PRM-7B/72B", { "font-size": 14 });
      TX(c1, 60, 264, "(maj@8 = 66.2, pass@8 = 74.7;", { "font-size": 14 });
      TX(c1, 60, 284, "best prior open PRM 64.9)", { "font-size": 14 });
      var c2 = S("g", {}, g);
      S("rect", { x: 340, y: 160, width: 280, height: 170, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, c2);
      TX(c2, 360, 212, "73.5 / 78.3", { "font-size": 26, "font-weight": 800, fill: C.blue });
      TX(c2, 360, 244, "ProcessBench avg F1; only o1-mini", { "font-size": 14 });
      TX(c2, 360, 264, "is higher (87.9); GPT-4-0806 gets", { "font-size": 14 });
      TX(c2, 360, 284, "61.9, PRM800K 56.5", { "font-size": 14 });
      var c3 = S("g", {}, g);
      S("rect", { x: 640, y: 160, width: 280, height: 170, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, c3);
      TX(c3, 660, 212, "Recipe", { "font-size": 26, "font-weight": 800, fill: C.purple });
      TX(c3, 660, 244, "consensus-filtered labels,", { "font-size": 14 });
      TX(c3, 660, 264, "hard at threshold 0, dual BoN +", { "font-size": 14 });
      TX(c3, 660, 284, "ProcessBench evaluation", { "font-size": 14 });
      var verdict = S("g", {}, g);
      S("rect", { x: 40, y: 366, width: 880, height: 46, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, verdict);
      TX(verdict, 480, 395, "A PRM earns its name only if step-level detection agrees with selection quality.", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var nt = TX(g, 40, 448, "Tables 3-7, Figures 1-9; Qwen2.5-Math-7B-Instruct as policy model.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          c1.setAttribute("opacity", ease(t / 0.3));
          c2.setAttribute("opacity", ease((t - 0.25) / 0.3));
          c3.setAttribute("opacity", ease((t - 0.5) / 0.3));
          verdict.setAttribute("opacity", ease((t - 0.75) / 0.15));
          nt.setAttribute("opacity", ease((t - 0.88) / 0.12));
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
    TX(svg, 40, 54, "PRM Lessons: Judge Steps, Not Endings", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "MC step labels and Best-of-N both mislead PRM research; consensus filtering fixes both.", { "font-size": 16, fill: C.sub });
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