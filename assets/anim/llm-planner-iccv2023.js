/* LLM-Planner (ICCV 2023): five scenes — data bottleneck, prompt design,
   grounded re-planning loop, component ablation, headline result. Built on the dcgan engine. */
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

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
  /* ============ LLM-Planner scenes ============ */
  function fadeE(els, t, k) {
    var a = ease(clamp(t * 3 - k, 0, 1));
    for (var i = 0; i < els.length; i++) els[i].setAttribute("opacity", a);
  }

  /* ---- scene 1: the data bottleneck ---- */
  step("Embodied planners are usually trained on thousands of paired (instruction, plan) examples.",
    "ALFRED: 4,703 household tasks, 21,023 training examples — the annotation cost is the bottleneck",
    function (g) {
      var e = [];
      e.push(TX(g, 60, 122, "The data bottleneck of embodied planning", { "font-size": 19, fill: C.ink, "font-weight": 800 }));
      var b1 = box(g, 60, 142, 330, 62, C.blue, null);
      e.push(b1);
      e.push(TX(g, 78, 168, "21,023 paired examples", { "font-size": 17, fill: C.ink, "font-weight": 700 }));
      e.push(TX(g, 78, 190, "instruction + expert plan (ALFRED train)", { "font-size": 13, fill: C.sub }));
      arrow(g, 402, 173, 468, 173, C.dim);
      var b2 = box(g, 478, 142, 300, 62, C.dim, null);
      e.push(b2);
      e.push(TX(g, 496, 168, "Train a high-level planner", { "font-size": 17, fill: C.ink, "font-weight": 700 }));
      e.push(TX(g, 496, 190, "HLSM · FILM · M-TRACK · E.T. · LEBP", { "font-size": 13, fill: C.sub }));
      var b3 = box(g, 60, 240, 330, 52, C.orange, null);
      e.push(b3);
      e.push(TX(g, 78, 262, "Retrain on 100 examples instead?", { "font-size": 15, fill: C.ink, "font-weight": 700 }));
      e.push(TX(g, 78, 282, "under 0.5% of the training data", { "font-size": 13, fill: C.sub }));
      arrow(g, 402, 266, 468, 266, C.orange);
      e.push(TX(g, 478, 258, "Retrained planners collapse:", { "font-size": 15, fill: C.ink, "font-weight": 700 }));
      e.push(TX(g, 478, 282, "HLSM 0.61 SR · FILM 0.20 SR (test unseen)", { "font-size": 14, fill: C.red }));
      e.push(TX(g, 60, 340, "Can a frozen large language model be the planner instead?", { "font-size": 17, fill: C.teal, "font-weight": 700 }));
      var ctr = makeCounters(g, [
        { x: 220, c: C.blue, label: "full-data HLSM SR" },
        { x: 480, c: C.red, label: "HLSM retrained, 100 ex" },
        { x: 740, c: C.red, label: "FILM retrained, 100 ex" }
      ]);
      return {
        update: function (t) {
          fadeE(e.slice(0, 6), t, 0);
          fadeE(e.slice(6, 9), t, 0.5);
          fadeE(e.slice(9), t, 1);
          ctr.set(["20.27%", "0.61%", "0.20%"]);
        }
      };
    });

  /* ---- scene 2: the prompt GPT-3 sees ---- */
  step("LLM-Planner is prompt engineering: six parts, retrieved examples, and constrained decoding.",
    "Frozen GPT-3 (text-davinci-003) · temperature 0 · logit bias 0.1 on allowed tokens",
    function (g) {
      var rows = [
        { t: "1 · Task intro (household planning)", c: C.dim },
        { t: "2 · Allowed actions ×8 (Navigate…)", c: C.dim },
        { t: "3 · 9 kNN-retrieved examples", c: C.teal },
        { t: "4 · Completed subgoals so far", c: C.dim },
        { t: "5 · Observed objects (conf > 0.8)", c: C.blue },
        { t: "6 · Test instruction → “Next plan:”", c: C.orange }
      ];
      var e = [], lineEls = [], i;
      e.push(TX(g, 60, 112, "Prompt design (tuned by LOOCV)", { "font-size": 19, fill: C.ink, "font-weight": 800 }));
      for (i = 0; i < rows.length; i++) {
        lineEls.push(box(g, 60, 126 + i * 42, 340, 34, rows[i].c, null));
        lineEls.push(TX(g, 74, 148 + i * 42, rows[i].t, { "font-size": 13.5, fill: C.ink }));
      }
      arrow(g, 410, 250, 452, 250, C.dim);
      var bg = box(g, 458, 206, 160, 88, C.violet, null);
      e.push(TX(g, 538, 244, "GPT-3", { "font-size": 21, fill: C.ink, "font-weight": 800, "text-anchor": "middle" }));
      e.push(TX(g, 538, 270, "text-davinci-003", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }));
      arrow(g, 628, 250, 672, 250, C.teal);
      var bp = box(g, 678, 206, 132, 88, C.teal, null);
      e.push(TX(g, 744, 238, "High-level", { "font-size": 14, fill: C.ink, "font-weight": 700, "text-anchor": "middle" }));
      e.push(TX(g, 744, 258, "plan (HLP)", { "font-size": 14, fill: C.ink, "font-weight": 700, "text-anchor": "middle" }));
      e.push(TX(g, 744, 282, "Navigate → Put → …", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" }));
      e.push(TX(g, 60, 400, "kNN: Euclidean distance on frozen-BERT embeddings — cooking tasks retrieve cooking examples.", { "font-size": 13, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 220, c: C.teal, label: "in-context examples (K)" },
        { x: 480, c: C.orange, label: "logit bias, allowed tokens" },
        { x: 740, c: C.blue, label: "LLM calls per task" }
      ]);
      return {
        update: function (t) {
          fadeE(e.slice(0, 1), t, 0);
          for (var i = 0; i < 6; i++) fadeE(lineEls.slice(i * 2, i * 2 + 2), t, 0.2 + i * 0.18);
          fadeE([bg, bp].concat(e.slice(1)), t, 1.7);
          ctr.set(["9", "+0.1", "7"]);
        }
      };
    });

  /* ---- scene 3: grounded re-planning loop ---- */
  step("When the agent gets stuck, observations flow back and the plan is regenerated.",
    "Algorithm 1: re-plan on subgoal failure or after n time steps — the completed prefix is kept",
    function (g) {
      var e = [];
      e.push(TX(g, 60, 112, "Grounded re-planning loop (Algorithm 1)", { "font-size": 19, fill: C.ink, "font-weight": 800 }));
      var bA = box(g, 50, 140, 220, 56, C.blue, null);
      e.push(TX(g, 160, 164, "Instruction + objects O", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }));
      e.push(TX(g, 160, 184, "completed subgoals G", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }));
      var bB = box(g, 322, 140, 170, 56, C.violet, "GPT-3 prompt", 14);
      var bC = box(g, 544, 140, 220, 56, C.teal, null);
      e.push(TX(g, 654, 164, "Plan S: subgoal list", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }));
      e.push(TX(g, 654, 184, "e.g. navigate → pickup → put", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }));
      arrow(g, 274, 168, 316, 168, C.dim);
      arrow(g, 496, 168, 538, 168, C.dim);
      arrow(g, 654, 200, 654, 246, C.dim);
      var bD = box(g, 544, 250, 220, 48, C.dim, "Low-level planner (HLSM)", 13);
      arrow(g, 540, 274, 498, 274, C.dim);
      var bE = box(g, 322, 250, 170, 48, C.orange, "Actions in AI2-THOR", 13);
      arrow(g, 318, 274, 276, 274, C.dim);
      var bF = box(g, 50, 250, 220, 48, C.blue, "Detector → update O", 13);
      arrow(g, 160, 246, 160, 200, C.blue);
      arrow(g, 407, 246, 407, 200, C.red);
      e.push(TX(g, 420, 232, "fail or n steps", { "font-size": 12.5, fill: C.red, "font-weight": 700 }));
      e.push(TX(g, 60, 348, "t = 0:   static plan “navigate to cabinet”", { "font-size": 14, fill: C.sub }));
      e.push(TX(g, 60, 374, "t = 5:   “cannot find cup” → re-plan with observed objects", { "font-size": 14, fill: C.sub }));
      e.push(TX(g, 60, 400, "t = 20:  see fridge → commonsense plan routes through it", { "font-size": 14, fill: C.teal }));
      e.push(TX(g, 60, 432, "Grounded re-planning adds +1.83 SR on test unseen (goal-instruction setting).", { "font-size": 14, fill: C.ink, "font-weight": 700 }));
      return {
        update: function (t) {
          fadeE([bA, bB, bC], t, 0);
          fadeE(e.slice(1, 6), t, 0.2);
          fadeE([bD, bE, bF], t, 0.5);
          fadeE(e.slice(6), t, 1);
        }
      };
    });

  /* ---- scene 4: ablation bars ---- */
  step("Ablation on LOOCV high-level-planning accuracy: the kNN retriever is the load-bearing part.",
    "Leave-one-out cross-validation on ALFRED — planning accuracy in %",
    function (g) {
      var rows = [
        { t: "Best (all components)", v: 40.59, c: C.teal },
        { t: "− logit biases", v: 38.10, c: C.blue },
        { t: "− kNN retriever", v: 17.48, c: C.orange },
        { t: "− both", v: 13.43, c: C.red }
      ];
      var bars = [], labs = [], vals = [], e = [], i;
      e.push(TX(g, 60, 122, "Which components matter?", { "font-size": 19, fill: C.ink, "font-weight": 800 }));
      for (i = 0; i < rows.length; i++) {
        labs.push(TX(g, 60, 178 + i * 56, rows[i].t, { "font-size": 15, fill: C.sub }));
        bars.push(S("rect", { x: 300, y: 160 + i * 56, width: 0, height: 26, rx: 5, fill: rows[i].c }));
        g.appendChild(bars[i]);
        vals.push(TX(g, 310, 179 + i * 56, "", { "font-size": 15, fill: C.ink, "font-weight": 700 }));
      }
      var note = TX(g, 60, 416, "Without retrieval, accuracy more than halves — task-similar examples, not just any examples, carry the few-shot gain.",
        { "font-size": 14, fill: C.sub });
      var scale = 460 / 45;
      return {
        update: function (t) {
          var a = ease(clamp(t * 1.6 - 0.2, 0, 1));
          for (var i = 0; i < rows.length; i++) {
            var w = rows[i].v * scale * ease(clamp(a * 1.4 - i * 0.12, 0, 1));
            bars[i].setAttribute("width", w);
            vals[i].textContent = rows[i].v.toFixed(2);
            vals[i].setAttribute("x", 300 + w + 10);
            vals[i].setAttribute("opacity", a);
          }
          fadeE([e[0]], t, 0);
          fadeE(labs, t, 0.3);
          fadeE([note], t, 1.2);
        }
      };
    });

  /* ---- scene 5: headline result ---- */
  step("Headline: 100 examples, 0.5% of the data, near full-data performance.",
    "Test-unseen SR on ALFRED, step-by-step setting — LLM-Planner swaps only HLSM's high-level planner",
    function (g) {
      var rows = [
        { t: "HLSM, full 21k data", v: 20.27, c: C.dim },
        { t: "LLM-Planner + HLSM (100 ex)", v: 16.42, c: C.teal },
        { t: "HLSM retrained (100 ex)", v: 0.61, c: C.red }
      ];
      var bars = [], labs = [], vals = [], e = [], i;
      e.push(TX(g, 60, 122, "Few-shot SR vs the data it consumes", { "font-size": 19, fill: C.ink, "font-weight": 800 }));
      for (i = 0; i < rows.length; i++) {
        labs.push(TX(g, 60, 182 + i * 60, rows[i].t, { "font-size": 15, fill: C.sub }));
        bars.push(S("rect", { x: 330, y: 164 + i * 60, width: 0, height: 28, rx: 5, fill: rows[i].c }));
        g.appendChild(bars[i]);
        vals.push(TX(g, 342, 184 + i * 60, "", { "font-size": 15, fill: C.ink, "font-weight": 700 }));
      }
      var note = TX(g, 60, 392, "The frozen LLM keeps ~81% of the full-data score on 0.5% of the data; SayCan with oracle objects gets 9.88%.",
        { "font-size": 14, fill: C.sub });
      var scale = 440 / 22;
      var ctr = makeCounters(g, [
        { x: 220, c: C.teal, label: "few-shot SR (100 examples)" },
        { x: 480, c: C.orange, label: "of training data used" },
        { x: 740, c: C.blue, label: "LLM calls per task" }
      ]);
      return {
        update: function (t) {
          var a = ease(clamp(t * 1.6 - 0.2, 0, 1));
          for (var i = 0; i < rows.length; i++) {
            var w = rows[i].v * scale * ease(clamp(a * 1.4 - i * 0.15, 0, 1));
            bars[i].setAttribute("width", w);
            vals[i].textContent = rows[i].v.toFixed(2) + "%";
            vals[i].setAttribute("x", 330 + w + 12);
            vals[i].setAttribute("opacity", a);
          }
          fadeE([e[0]], t, 0);
          fadeE(labs, t, 0.3);
          fadeE([note], t, 1.2);
          ctr.set(["16.42%", "< 0.5%", "7"]);
        }
      };
    });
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
    TX(svg, 40, 54, "LLM-Planner: Prompting GPT-3 to Plan", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Song et al., ICCV 2023 — frozen GPT-3 plans household tasks from 100 examples",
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