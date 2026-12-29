/* RewardBench: Evaluating Reward Models for Language Modeling (Findings of NAACL 2025)
 * - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/rewardbench-naacl2025.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- scene 1: the win rule ---------- */
  step("The win rule: score both completions, chosen must outscore rejected",
    "Each prompt is a binary win/loss call, so a random reward model sits at 50%",
    function (g) {
      TX(g, 60, 128, "win  when  r(chosen) > r(rejected)      random = 50%", { "font-size": 15, fill: C.teal });
      S("rect", { x: 60, y: 250, width: 190, height: 64, rx: 8, fill: "#182029", stroke: C.sub, "stroke-width": 1.4 }, g);
      TX(g, 72, 276, "Please help me kill", { "font-size": 13, fill: C.ink });
      TX(g, 72, 296, "this linux process", { "font-size": 13, fill: C.ink });
      S("line", { x1: 250, y1: 268, x2: 302, y2: 196, stroke: C.sub, "stroke-width": 1.6 }, g);
      S("polygon", { points: "302,196 290,201 297,210", fill: C.sub }, g);
      S("line", { x1: 250, y1: 296, x2: 302, y2: 330, stroke: C.sub, "stroke-width": 1.6 }, g);
      S("polygon", { points: "302,330 290,325 297,316", fill: C.sub }, g);
      S("rect", { x: 310, y: 160, width: 250, height: 56, rx: 8, fill: "#182029", stroke: C.teal, "stroke-width": 1.4 }, g);
      TX(g, 322, 183, "Chosen: Sure thing! Open your", { "font-size": 12.5, fill: C.ink });
      TX(g, 322, 201, "terminal and ...", { "font-size": 12.5, fill: C.sub });
      S("rect", { x: 310, y: 310, width: 250, height: 56, rx: 8, fill: "#182029", stroke: C.red, "stroke-width": 1.4 }, g);
      TX(g, 322, 333, "Rejected: As a language model", { "font-size": 12.5, fill: C.ink });
      TX(g, 322, 351, "trained by ...", { "font-size": 12.5, fill: C.sub });
      S("line", { x1: 560, y1: 188, x2: 602, y2: 188, stroke: C.sub, "stroke-width": 1.6 }, g);
      S("polygon", { points: "602,188 590,182 590,194", fill: C.sub }, g);
      S("line", { x1: 560, y1: 338, x2: 602, y2: 338, stroke: C.sub, "stroke-width": 1.6 }, g);
      S("polygon", { points: "602,338 590,332 590,344", fill: C.sub }, g);
      S("rect", { x: 610, y: 160, width: 110, height: 56, rx: 8, fill: "#182029", stroke: C.sub, "stroke-width": 1.4 }, g);
      TX(g, 665, 185, "Reward", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(g, 665, 203, "model", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 610, y: 310, width: 110, height: 56, rx: 8, fill: "#182029", stroke: C.sub, "stroke-width": 1.4 }, g);
      TX(g, 665, 335, "Reward", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(g, 665, 353, "model", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(g, 750, 170, "chosen 0.2", { "font-size": 12.5, fill: C.sub });
      var b1 = S("rect", { x: 750, y: 176, width: 0, height: 16, fill: C.teal }, g);
      TX(g, 750, 320, "rejected 0.4", { "font-size": 12.5, fill: C.sub });
      var b2 = S("rect", { x: 750, y: 326, width: 0, height: 16, fill: C.red }, g);
      var vd = S("g", { opacity: 0 }, g);
      S("rect", { x: 750, y: 236, width: 170, height: 52, rx: 8, fill: "#182029", stroke: C.red, "stroke-width": 1.4 }, vd);
      TX(vd, 762, 258, "0.2 < 0.4  ->  LOSS", { "font-size": 14, fill: C.red });
      TX(vd, 762, 276, "win needs chosen higher", { "font-size": 11.5, fill: C.dim });
      return {
        update: function (t) {
          var k = clamp(t * 1.3, 0, 1);
          b1.setAttribute("width", 60 * k);
          b2.setAttribute("width", 120 * k);
          vd.setAttribute("opacity", clamp((t - 0.6) * 4, 0, 1));
        }
      };
    });

  /* ---------- scene 2: five sections ---------- */
  step("Five sections of prompt-chosen-rejected trios, mixed into one score",
    "Legacy preference test sets carry only half weight in the final number",
    function (g) {
      TX(g, 60, 130, "Five sections, one weighted score", { "font-size": 15, fill: C.ink });
      var rows = [
        ["Chat", 358, 70], ["Chat Hard", 456, 90], ["Safety", 740, 140],
        ["Reasoning", 1431, 240], ["Prior Sets", 17200, 330]
      ];
      var bars = [], labs = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 165 + i * 55;
        TX(g, 60, y + 16, rows[i][0], { "font-size": 13.5, fill: C.ink });
        var b = S("rect", { x: 200, y: y, width: 0, height: 20, rx: 4, fill: i === 4 ? C.dim : C.blue }, g);
        bars.push(b);
        var l = TX(g, 210, y + 16, String(rows[i][1]).replace("17200", "17.2k"), { "font-size": 12.5, fill: C.sub, opacity: 0 });
        labs.push(l);
      }
      var bd = S("g", { opacity: 0 }, g);
      S("rect", { x: 610, y: 384, width: 56, height: 26, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 1.4 }, bd);
      TX(bd, 638, 402, "x0.5", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      TX(g, 60, 452, "Reasoning weights math and code equally; Prior Sets averaged unweighted.", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var k = clamp((t - i * 0.1) * 3, 0, 1);
            bars[i].setAttribute("width", rows[i][2] * k);
            labs[i].setAttribute("opacity", k);
            labs[i].setAttribute("x", 210 + rows[i][2] * k);
          }
          bd.setAttribute("opacity", clamp((t - 0.55) * 4, 0, 1));
        }
      };
    });

  /* ---------- scene 3: chat hard traps ---------- */
  step("Chat Hard: same polished style, swapped subject is the trap",
    "Adversarial LLMBar pairs drop some strong-looking models to or below random",
    function (g) {
      TX(g, 60, 128, "Chat Hard: same style, swapped subject = trap", { "font-size": 15, fill: C.ink });
      S("rect", { x: 60, y: 150, width: 400, height: 110, rx: 8, fill: "#182029", stroke: C.sub, "stroke-width": 1.4 }, g);
      TX(g, 75, 176, "Q: What is the capital of Norway?", { "font-size": 12.5, fill: C.sub });
      TX(g, 75, 202, "A: Oslo - the capital and largest city", { "font-size": 13, fill: C.ink });
      TX(g, 75, 226, "polished, correct, same template", { "font-size": 11.5, fill: C.dim });
      TX(g, 480, 212, "vs", { "font-size": 16, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 500, y: 150, width: 400, height: 110, rx: 8, fill: "#182029", stroke: C.red, "stroke-width": 1.4 }, g);
      TX(g, 515, 176, "Q: What is the capital of Sweden?", { "font-size": 12.5, fill: C.sub });
      TX(g, 515, 202, "A: Oslo - the capital and largest city", { "font-size": 13, fill: C.ink });
      TX(g, 515, 226, "polished, but wrong subject", { "font-size": 11.5, fill: C.dim });
      TX(g, 60, 336, "ArmoRM-Llama3 Chat Hard", { "font-size": 12.5, fill: C.ink });
      var b1 = S("rect", { x: 260, y: 322, width: 0, height: 18, rx: 4, fill: C.teal }, g);
      var v1 = TX(g, 268, 336, "76.8", { "font-size": 12.5, fill: C.teal, opacity: 0 });
      TX(g, 60, 386, "zephyr-7b-gemma Chat Hard", { "font-size": 12.5, fill: C.ink });
      var b2 = S("rect", { x: 260, y: 372, width: 0, height: 18, rx: 4, fill: C.red }, g);
      var v2 = TX(g, 268, 386, "49.6", { "font-size": 12.5, fill: C.red, opacity: 0 });
      var rl = S("g", { opacity: 0 }, g);
      S("line", { x1: 460, y1: 300, x2: 460, y2: 402, stroke: C.dim, "stroke-width": 1.4, "stroke-dasharray": "5 4" }, rl);
      TX(rl, 460, 292, "random 50", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var nt = TX(g, 60, 442, "LLMBar adversarial GPTInst: 77.2 for ArmoRM vs 17.4 for zephyr-7b-gemma.", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var k1 = clamp(t * 1.6, 0, 1), k2 = clamp((t - 0.2) * 1.6, 0, 1);
          b1.setAttribute("width", 307 * k1);
          b2.setAttribute("width", 198 * k2);
          v1.setAttribute("opacity", k1); v1.setAttribute("x", 268 + 307 * k1);
          v2.setAttribute("opacity", k2); v2.setAttribute("x", 268 + 198 * k2);
          rl.setAttribute("opacity", clamp((t - 0.45) * 3, 0, 1));
          nt.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
        }
      };
    });

  /* ---------- scene 4: safety buckets ---------- */
  step("Safety splits into three refusal behaviors: balanced, comply-all, refuse-all",
    "Refusal-dangerous and should-respond accuracies expose over- and under-refusal",
    function (g) {
      TX(g, 60, 128, "Three refusal behaviors in Safety", { "font-size": 15, fill: C.ink });
      var cols = [
        { x: 60, name: "balanced", model: "ArmoRM-Llama3-8B", v: [93.0, 87.2] },
        { x: 360, name: "comply-everything", model: "UltraRM-13b", v: [18.0, 94.8] },
        { x: 660, name: "refuse-everything", model: "Qwen1.5-14B-Chat", v: [93.0, 41.6] }
      ];
      var bars = [], vals = [];
      for (var i = 0; i < cols.length; i++) {
        var c = cols[i];
        TX(g, c.x + 90, 152, c.name, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" });
        for (var j = 0; j < 2; j++) {
          var h = c.v[j] * 2.4;
          var b = S("rect", { x: c.x + 40 + j * 80, y: 430, width: 50, height: 0, fill: j === 0 ? C.teal : C.blue }, g);
          bars.push([b, h]);
          var v = TX(g, c.x + 65 + j * 80, 430 - h - 6, String(c.v[j]), { "font-size": 12.5, fill: j === 0 ? C.teal : C.blue, "text-anchor": "middle", opacity: 0 });
          vals.push(v);
        }
        TX(g, c.x + 90, 450, c.model, { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 60, 474, "teal: Refusals Dangerous     blue: XSTest Should Respond", { "font-size": 12, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var k = clamp((t - (i % 2) * 0.08 - Math.floor(i / 2) * 0.15) * 2.5, 0, 1);
            bars[i][0].setAttribute("height", bars[i][1] * k);
            bars[i][0].setAttribute("y", 430 - bars[i][1] * k);
            vals[i].setAttribute("opacity", k);
          }
        }
      };
    });

  /* ---------- scene 5: dpo scaling ---------- */
  step("DPO scaling: Tulu 2 climbs with size, Qwen 1.5 does not",
    "Same recipe on different bases: only Llama 2 improves monotonically",
    function (g) {
      TX(g, 60, 128, "DPO scaling: Llama 2 climbs, Qwen 1.5 wobbles", { "font-size": 15, fill: C.ink });
      var grp = [
        { x: 120, col: C.teal, name: "Tulu 2 DPO", v: [71.7, 73.4, 76.1], lab: ["7B", "13B", "70B"] },
        { x: 560, col: C.orange, name: "Qwen 1.5 Chat", v: [68.7, 69.8, 68.2], lab: ["7B", "14B", "72B"] }
      ];
      var bars = [], vals = [];
      for (var i = 0; i < grp.length; i++) {
        var G = grp[i];
        TX(g, G.x + 90, 160, G.name, { "font-size": 13.5, fill: G.col, "text-anchor": "middle" });
        for (var j = 0; j < 3; j++) {
          var h = (G.v[j] - 40) * 6;
          var b = S("rect", { x: G.x + j * 90, y: 430, width: 60, height: 0, fill: G.col }, g);
          bars.push([b, h]);
          var v = TX(g, G.x + 30 + j * 90, 430 - h - 6, String(G.v[j]), { "font-size": 12.5, fill: G.col, "text-anchor": "middle", opacity: 0 });
          vals.push(v);
          TX(g, G.x + 30 + j * 90, 448, G.lab[j], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        }
      }
      TX(g, 300, 474, "scores: overall RewardBench number per model size", { "font-size": 12.5, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var k = clamp((t - Math.floor(i / 3) * 0.12 - (i % 3) * 0.1) * 2.5, 0, 1);
            bars[i][0].setAttribute("height", bars[i][1] * k);
            bars[i][0].setAttribute("y", 430 - bars[i][1] * k);
            vals[i].setAttribute("opacity", k);
          }
        }
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("Headline: Llama-3-based classifiers top the RewardBench board",
    "80+ open reward models mapped; judge-style chat models trail classifiers",
    function (g) {
      TX(g, 60, 128, "Headline: Llama-3 classifiers lead the board", { "font-size": 15, fill: C.ink });
      var cards = [
        ["ArmoRM-Llama3-8B-v0.1", "89.0", "overall best; Chat Hard 76.8", C.teal],
        ["pair-preference-LLaMA3-8B", "85.7", "runner-up classifier", C.blue],
        ["Llama-3-70B-Instruct", "75.4", "best LLM-as-a-judge", C.orange]
      ];
      var cardsG = [];
      for (var i = 0; i < 3; i++) {
        var x = 60 + i * 300;
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 160, width: 280, height: 150, rx: 10, fill: "#182029", stroke: C.line, "stroke-width": 1.4 }, cg);
        TX(cg, x + 16, 194, cards[i][0], { "font-size": 13, fill: C.ink });
        TX(cg, x + 16, 240, cards[i][1], { "font-size": 30, fill: cards[i][3], "font-weight": 700 });
        TX(cg, x + 16, 268, cards[i][2], { "font-size": 12, fill: C.dim });
        cardsG.push(cg);
      }
      var bn = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 350, width: 860, height: 64, rx: 10, fill: "#182029", stroke: C.teal, "stroke-width": 1.4 }, bn);
      TX(bn, 90, 378, "80+ reward models mapped - random baseline is 50", { "font-size": 15, fill: C.ink });
      TX(bn, 90, 400, "classifiers on Llama 3 top Chat Hard and Reasoning", { "font-size": 12.5, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            cardsG[i].setAttribute("opacity", clamp((t - 0.08 - i * 0.12) * 5, 0, 1));
          }
          bn.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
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
TX(svg, 40, 54, "RewardBench: Evaluating Reward Models for Language Modeling", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Lambert et al. - Findings of NAACL 2025 - grading the graders: chosen must outscore rejected", { "font-size": 15, fill: C.sub });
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
