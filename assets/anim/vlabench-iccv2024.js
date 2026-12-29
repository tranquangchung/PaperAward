/* PaperAward animation: vlabench-iccv2024 — VLABench: A Large-Scale Benchmark for Language-Conditioned Robotics Manipulation with Long-Horizon Reasoning Tasks (ICCV 2024) */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"};
  var DUR = 2600, HOLD = 500;
  var TITLE = "VLABench (ICCV 2024)";
  var SUBTITLE = "language-conditioned manipulation: 100 categories, long horizons, and a Progress Score for partial success";

  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, o) {
    o = o || {};
    var el = S("text", {x: x, y: y, "font-size": o.fs || 16, "font-weight": o.w || 400, "text-anchor": o.anchor || "start", fill: o.fill || C.ink, "font-family": "ui-sans-serif, system-ui, sans-serif"}, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

  function chip(parent, x, y, w, h, str, col) {
    var gg = S("g", {}, parent);
    S("rect", {x: x, y: y, width: w, height: h, rx: h / 2, fill: "#1a2330", stroke: col || C.line, "stroke-width": 1}, gg);
    TX(gg, x + w / 2, y + h / 2 + 4, str, {fs: 12, anchor: "middle", fill: col || C.sub});
    return gg;
  }
  function hbar(parent, x, y, w, h, col) {
    S("rect", {x: x, y: y, width: w, height: h, rx: 4, fill: "#1a2330"}, parent);
    var f = S("rect", {x: x, y: y, width: 0, height: h, rx: 4, fill: col || C.teal}, parent);
    f._w = w;
    return f;
  }
  function arrow(parent, x1, y1, x2, y2, col) {
    return S("line", {x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2, "marker-end": "url(#pwaArr)"}, parent);
  }
  function heading(parent, str) {
    TX(parent, 480, 118, str, {fs: 20, w: 700, fill: C.sub, anchor: "middle"});
  }
  function panel(parent, x, y, w, h, title, col) {
    var gg = S("g", {}, parent);
    S("rect", {x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1}, gg);
    if (title) TX(gg, x + 14, y + 24, title, {fs: 15, w: 700, fill: col || C.teal});
    return gg;
  }
  function fade(el, t, a, b) { el.setAttribute("opacity", ease(seg(t, a, b))); }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({caption: caption, footer: footer, build: build}); }

  var g, svg, capTx, indTx, footerTx, t0 = 0, stepIx = 0, current = null, playing = false, playBtn, style, raf;

  /* ---------- scene 1 — benchmark at a glance ---------- */
  function buildOverview(parent) {
    heading(parent, "100 task categories, built to stress long-horizon language-conditioned manipulation");
    var p1 = panel(parent, 60, 148, 410, 210, "60 primitive categories", C.blue);
    var dims = ["target", "location", "distractor", "disturbance", "language"];
    var chips = [];
    dims.forEach(function (d, i) {
      chips.push(chip(p1, 80 + (i % 3) * 128, 190 + Math.floor(i / 3) * 44, 118, 28, d, C.blue));
    });
    TX(p1, 80, 300, "5 design dimensions — vary each one to isolate", {fs: 12, fill: C.dim});
    TX(p1, 80, 322, "what a failure actually depends on", {fs: 12, fill: C.dim});
    var p2 = panel(parent, 490, 148, 410, 210, "40 composite categories", C.orange);
    TX(p2, 510, 190, "spans 10 skill types:", {fs: 13, fill: C.sub});
    var skills = ["pick & place", "hammering", "stacking", "pouring", "sorting", "tool use", "multi-step recipes", "…", "", ""];
    skills.forEach(function (s, i) {
      if (s) chip(p2, 510 + (i % 2) * 190, 204 + Math.floor(i / 2) * 38, 178, 26, s, C.orange);
    });
    var p3 = panel(parent, 60, 374, 840, 80, "built for reasoning, not just reflexes", C.teal);
    TX(p3, 78, 412, "tasks chain many sub-steps; the benchmark separates target selection from execution success", {fs: 14, fill: C.ink});
    TX(p3, 78, 438, "two tracks: VLA policies act in simulation · VLMs plan with a DAG of sub-tasks", {fs: 13, fill: C.sub});
    var cap = chip(parent, 170, 460, 620, 26, "every instruction is language — the robot must ground words in scenes, objects, and order", C.teal);
    return { update: function (t) {
      chips.forEach(function (c, i) { fade(c, t, 0.03 + i * 0.06, 0.12 + i * 0.06); });
      fade(p3, t, 0.4, 0.55);
      fade(cap, t, 0.65, 0.85);
    } };
  }

  /* ---------- scene 2 — seen vs unseen objects ---------- */
  function buildSeenUnseen(parent) {
    heading(parent, "same verbs, new nouns: unseen objects test genuine generalization");
    var p1 = panel(parent, 60, 148, 410, 190, "seen in training", C.teal);
    var seen = ["apple", "banana", "pear", "orange"];
    var sc = [];
    seen.forEach(function (o, i) {
      sc.push(chip(p1, 80 + (i % 2) * 190, 190 + Math.floor(i / 2) * 44, 170, 30, o, C.teal));
    });
    TX(p1, 80, 306, "policy saw these during training episodes", {fs: 12, fill: C.dim});
    var p2 = panel(parent, 490, 148, 410, 190, "unseen — only at test time", C.red);
    var unseen = ["kiwi", "mango", "strawberry", "lemon"];
    var uc = [];
    unseen.forEach(function (o, i) {
      uc.push(chip(p2, 510 + (i % 2) * 190, 190 + Math.floor(i / 2) * 44, 170, 30, o, C.red));
    });
    TX(p2, 510, 306, "shapes, colors, sizes never seen in training", {fs: 12, fill: C.dim});
    var p3 = panel(parent, 60, 354, 840, 116, "how: generated assets, not hand-picked", C.purple);
    TX(p3, 78, 392, "task assets come from an annotation library (163 categories, 2,164 items from Robocasa)", {fs: 13, fill: C.ink});
    TX(p3, 78, 418, "retrieval over Objaverse + text-to-3D generation + obj2mjcf conversion into the simulator", {fs: 13, fill: C.ink});
    TX(p3, 78, 444, "so the seen/unseen split is over objects, not just scenes", {fs: 13, fill: C.sub});
    return { update: function (t) {
      sc.forEach(function (c, i) { fade(c, t, 0.03 + i * 0.05, 0.11 + i * 0.05); });
      uc.forEach(function (c, i) { fade(c, t, 0.25 + i * 0.05, 0.33 + i * 0.05); });
      fade(p3, t, 0.55, 0.72);
    } };
  }

  /* ---------- scene 3 — horizon: primitive vs composite ---------- */
  function buildHorizon(parent) {
    heading(parent, "composite tasks run 4× longer than primitives — errors compound per step");
    var p1 = panel(parent, 60, 148, 840, 130, "primitive task — ~120 timesteps", C.blue);
    var X0 = 90, X1 = 870, y = 220;
    S("line", {x1: X0, y1: y, x2: X1, y2: y, stroke: C.line, "stroke-width": 1.5}, p1);
    var d1 = [];
    for (var i = 0; i < 24; i++) d1.push(S("circle", {cx: X0 + i * (X1 - X0) / 23, cy: y, r: 4, fill: C.blue}, p1));
    TX(p1, X0, 258, "grasp, place — short chains, one or two sub-goals", {fs: 12, fill: C.dim});
    var p2 = panel(parent, 60, 294, 840, 160, "composite task — 500+ timesteps", C.orange);
    S("line", {x1: X0, y1: 366, x2: X1, y2: 366, stroke: C.line, "stroke-width": 1.5}, p2);
    var d2 = [], hot = [];
    for (var j = 0; j < 60; j++) {
      var x = X0 + j * (X1 - X0) / 59;
      if (j < 6) hot.push(S("circle", {cx: x, cy: 366, r: 4, fill: C.orange}, p2));
      else d2.push(S("circle", {cx: x, cy: 366, r: 2.8, fill: C.grey}, p2));
    }
    var marks = [[0, "find target"], [0.25, "retrieve"], [0.5, "transform"], [0.75, "place"], [0.97, "done"]];
    marks.forEach(function (m) { TX(p2, X0 + m[0] * (X1 - X0), 400, m[1], {fs: 11, anchor: "middle", fill: C.orange}); });
    TX(p2, X0, 432, "many sub-steps, each one a chance to fail; success needs the whole chain", {fs: 12, fill: C.dim});
    var cap = TX(parent, 480, 480, "long horizon is the point: a per-step policy that is 99% reliable still fails a 500-step task ~99% of the time", {fs: 14, anchor: "middle", fill: C.teal});
    return { update: function (t) {
      d1.forEach(function (d, i) { fade(d, t, 0.03 + i * 0.012, 0.1 + i * 0.012); });
      fade(p2, t, 0.35, 0.5);
      hot.forEach(function (d, i) { fade(d, t, 0.5 + i * 0.02, 0.57 + i * 0.02); });
      d2.forEach(function (d) { fade(d, t, 0.6, 0.75); });
      fade(cap, t, 0.8, 0.95);
    } };
  }

  /* ---------- scene 4 — Progress Score ---------- */
  function buildPS(parent) {
    heading(parent, "Progress Score: binary success is too sparse — grade partial progress");
    var p1 = panel(parent, 60, 148, 460, 150, "the formula", C.teal);
    TX(p1, 80, 196, "PS = α · n_correct / N  +  (1−α) · m_done / M", {fs: 17, w: 700, fill: C.teal});
    TX(p1, 80, 228, "α = 0.2:  target selection counts for 20%", {fs: 13, fill: C.sub});
    TX(p1, 80, 254, "execution of the sub-steps counts for the rest", {fs: 13, fill: C.sub});
    TX(p1, 80, 280, "N candidate targets, M sub-steps per task", {fs: 12, fill: C.dim});
    var p2 = panel(parent, 550, 148, 350, 150, "why it matters", C.orange);
    TX(p2, 570, 190, "success rate alone:", {fs: 13, fill: C.sub});
    TX(p2, 570, 216, "every policy that misses the final", {fs: 13, fill: C.ink});
    TX(p2, 570, 240, "goal scores 0 — even 95% of the way", {fs: 13, fill: C.ink});
    TX(p2, 570, 270, "PS keeps the signal for learning curves", {fs: 13, fill: C.teal});
    var p3 = panel(parent, 60, 314, 840, 156, "worked example", C.blue);
    TX(p3, 80, 352, "a robot picks the right fruit but drops it before the goal:", {fs: 13, fill: C.ink});
    var b1 = hbar(p3, 80, 368, 780, 18, C.blue);
    TX(p3, 80, 408, "target selection: correct → full α share", {fs: 12, fill: C.blue});
    var b2 = hbar(p3, 80, 420, 780, 18, C.teal);
    TX(p3, 482, 434, "half the sub-steps done", {fs: 12, fill: C.dim});
    TX(p3, 80, 456, "PS lands between 0 and 1 — a failure with information in it", {fs: 12, fill: C.dim});
    return { update: function (t) {
      fade(p1, t, 0.02, 0.16);
      fade(p2, t, 0.2, 0.34);
      fade(p3, t, 0.4, 0.54);
      b1.setAttribute("width", b1._w * ease(seg(t, 0.55, 0.7)));
      b2.setAttribute("width", b2._w * 0.5 * ease(seg(t, 0.68, 0.85)));
    } };
  }

  /* ---------- scene 5 — VLA floor: results ---------- */
  function buildResults(parent) {
    heading(parent, "the state-of-the-art floor: even the best VLA scores in the low teens");
    var models = [
      {n: "Octo", seen: 1.34, unseen: 0.77, col: C.grey},
      {n: "OpenVLA", seen: 11.74, unseen: 7.93, col: C.blue},
      {n: "RDT-1B", seen: 15.37, unseen: 9.08, col: C.teal}
    ];
    var X0 = 140, baseY = 440, maxV = 16, scale = 250 / maxV;
    S("line", {x1: X0 - 20, y1: baseY, x2: 900, y2: baseY, stroke: C.line, "stroke-width": 1.5}, parent);
    var bars = [], labs = [];
    models.forEach(function (m, i) {
      var x = X0 + i * 250;
      var b1 = S("rect", {x: x, y: baseY, width: 64, height: 0, rx: 4, fill: m.col}, parent);
      b1._h = m.seen * scale;
      var b2 = S("rect", {x: x + 84, y: baseY, width: 64, height: 0, rx: 4, fill: m.col, opacity: 0.45}, parent);
      b2._h = m.unseen * scale;
      var t1 = TX(parent, x + 32, baseY - m.seen * scale - 8, m.seen.toFixed(2), {fs: 13, anchor: "middle", fill: C.ink, w: 700});
      var t2 = TX(parent, x + 116, baseY - m.unseen * scale - 8, m.unseen.toFixed(2), {fs: 13, anchor: "middle", fill: C.sub});
      labs.push(TX(parent, x + 74, baseY + 26, m.n, {fs: 14, anchor: "middle", fill: C.sub, w: 700}));
      bars.push(b1, b2); labs.push(t1, t2);
    });
    var lg = S("g", {}, parent);
    S("rect", {x: 700, y: 150, width: 14, height: 14, rx: 3, fill: C.teal}, lg);
    TX(lg, 722, 162, "seen objects", {fs: 13, fill: C.sub});
    S("rect", {x: 700, y: 174, width: 14, height: 14, rx: 3, fill: C.teal, opacity: 0.45}, lg);
    TX(lg, 722, 186, "unseen objects", {fs: 13, fill: C.sub});
    var cap = TX(parent, 480, 480, "Table 2 (Progress Score, averaged over categories): RDT-1B leads at 15.37 / 9.08 — still far from solved", {fs: 14, anchor: "middle", fill: C.teal});
    return { update: function (t) {
      bars.forEach(function (b, i) {
        var e = ease(seg(t, 0.1 + (i % 2) * 0.05 + Math.floor(i / 2) * 0.12, 0.3 + Math.floor(i / 2) * 0.12));
        b.setAttribute("height", b._h * e);
        b.setAttribute("y", baseY - b._h * e);
      });
      labs.forEach(function (l, i) { fade(l, t, 0.35 + i * 0.05, 0.48 + i * 0.05); });
      fade(cap, t, 0.85, 1);
    } };
  }

  /* ---------- scene 6 — headline ---------- */
  function buildHeadline(parent) {
    TX(parent, 480, 176, "Manipulation generalization is nowhere near solved.", {fs: 32, w: 800, anchor: "middle"});
    TX(parent, 480, 226, "PS = 0.2 · target selection + 0.8 · sub-step progress — best VLA: 15.37 on seen objects", {fs: 16, anchor: "middle", fill: C.teal, w: 600});
    var items = [
      "100 categories over 5 design dimensions: target, location, distractor, disturbance, language",
      "Unseen-object tasks drop every model further — 15.37 → 9.08 for the strongest policy",
      "Composite tasks run 500+ timesteps; long-horizon chaining is the hard part",
      "The authors: models remain 'far from' human-level embodied reasoning at this scale"
    ];
    var chips = [];
    items.forEach(function (s, i) {
      var gg = S("g", {}, parent);
      S("circle", {cx: 190, cy: 292 + i * 36, r: 4, fill: i === 3 ? C.orange : C.teal}, gg);
      TX(gg, 208, 297 + i * 36, s, {fs: 15, fill: C.ink});
      chips.push(gg);
    });
    var cite = TX(parent, 480, 456, "Zhang, Xu, … Qiu — Fudan University, ICCV 2024; benchmark + asset pipeline + evaluation protocol for VLA and VLM planners", {fs: 13, anchor: "middle", fill: C.dim});
    return { update: function (t) {
      chips.forEach(function (c, i) { fade(c, t, 0.15 + i * 0.1, 0.3 + i * 0.1); });
      fade(cite, t, 0.65, 0.85);
    } };
  }

  step("VLABench grades language-conditioned manipulation along five dimensions — target, location, distractor, disturbance, language — in 100 categories: 60 primitive, 40 composite.", "60 primitive categories vary five design dimensions; 40 composite categories span 10 skill types", buildOverview);
  step("The seen/unseen split is over objects: training uses apples, bananas, pears, oranges; test adds kiwis, mangoes, strawberries, lemons drawn from generated 3D assets.", "seen = trained objects · unseen = test-only objects, retrieved from Objaverse or generated by text-to-3D", buildSeenUnseen);
  step("Primitive tasks run about 120 timesteps; composite tasks exceed 500. At 99% per-step reliability, a 500-step chain still succeeds only ~0.7% of the time.", "long horizon is the point — every sub-step is a chance to fail", buildHorizon);
  step("Progress Score grades partial success: 20% of the score for choosing the right target, 80% for completing sub-steps — so a near-miss still yields signal.", "PS = α·n_correct/N + (1−α)·m_done/M, with α = 0.2", buildPS);
  step("The VLA floor: Octo 1.34/0.77, OpenVLA 11.74/7.93, RDT-1B 15.37/9.08 on seen/unseen objects — averaged Progress Score, Table 2.", "even the strongest policy scores in the low teens out of 100", buildResults);
  step("Embodied generalization is unsolved: long horizons, unseen objects, and language grounding all still bite — VLABench makes that measurable.", "VLABench, ICCV 2024: 100 categories · Progress Score · seen vs unseen split", buildHeadline);

  function show(ix) {
    stepIx = clamp(ix, 0, STEPS.length - 1);
    while (g.firstChild) g.removeChild(g.firstChild);
    S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, g);
    S("line", {x1: 0, y1: 496, x2: 960, y2: 496, stroke: C.line, "stroke-width": 1}, g);
    TX(g, 40, 54, TITLE, {fs: 25, w: 800});
    TX(g, 40, 84, SUBTITLE, {fs: 14, fill: C.sub});
    current = STEPS[stepIx].build(g);
    footerTx = TX(g, 40, 522, STEPS[stepIx].footer, {fs: 14, fill: C.dim});
    indTx.textContent = (stepIx + 1) + " / " + STEPS.length;
    capTx.textContent = STEPS[stepIx].caption;
    t0 = 0;
    if (!playing) current.update(1);
  }
  function frame(now) {
    if (!t0) t0 = now;
    var t = clamp((now - t0) / DUR, 0, 1);
    if (current) current.update(playing ? t : 1);
    if (playing && t >= 1) {
      if (now - t0 > DUR + HOLD) {
        if (stepIx < STEPS.length - 1) show(stepIx + 1);
        else { playing = false; playBtn.textContent = "Play"; }
      }
    }
    raf = requestAnimationFrame(frame);
  }
  var CSS = ".pwa-wrap{background:#0e1217;border-radius:12px;overflow:hidden}" +
    ".pwa-cap{padding:8px 40px;font-size:14px;color:#9aa8b6;min-height:20px}" +
    ".pwa-ctl{display:flex;gap:8px;padding:4px 40px 16px;align-items:center}" +
    ".pwa-ctl button{background:#1a2330;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:4px 14px;font-size:13px;cursor:pointer}" +
    ".pwa-ind{font-size:12px;color:#66737f;margin-left:auto}";
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    var wrap = document.createElement("div");
    wrap.className = "pwa-wrap";
    svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    var defs = S("defs", {}, svg);
    var mk = S("marker", {id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"}, defs);
    S("path", {d: "M 0 0 L 10 5 L 0 10 z", fill: C.dim}, mk);
    g = S("g", {}, svg);
    wrap.appendChild(svg);
    var capEl = document.createElement("div");
    capEl.className = "pwa-cap";
    capTx = capEl;
    wrap.appendChild(capEl);
    var ctlEl = document.createElement("div");
    ctlEl.className = "pwa-ctl";
    var prevBtn = document.createElement("button"); prevBtn.textContent = "Prev";
    playBtn = document.createElement("button"); playBtn.textContent = "Play";
    var nextBtn = document.createElement("button"); nextBtn.textContent = "Next";
    var ind = document.createElement("span"); ind.className = "pwa-ind"; indTx = ind;
    ctlEl.appendChild(prevBtn); ctlEl.appendChild(playBtn); ctlEl.appendChild(nextBtn);
    wrap.appendChild(ctlEl);
    el.appendChild(wrap);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var q = new URLSearchParams(location.search).get("step");
    playing = !reduced && !q;
    show(q ? parseInt(q, 10) - 1 : 0);
    prevBtn.onclick = function () { show(stepIx - 1); };
    nextBtn.onclick = function () { show(stepIx + 1); };
    playBtn.onclick = function () {
      playing = !playing;
      playBtn.textContent = playing ? "Pause" : "Play";
      if (playing) t0 = 0;
    };
    raf = requestAnimationFrame(frame);
    function destroy() {
      cancelAnimationFrame(raf);
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      if (style.parentNode) style.parentNode.removeChild(style);
      el._pwaDestroy = null;
    }
    el._pwaDestroy = destroy;
    return {destroy: destroy};
  }

  window.PaperAnim = {mount: mount};
})();