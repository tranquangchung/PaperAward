/* Zhu et al. (ACL 2025, arXiv 2503.01935) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/multiagentbench-acl2025.js"></script>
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
  /* ============ scene 1 — six scenarios ============ */
  step("Six scenarios: four shared goals, two conflicts",
    "Every run is scored twice — task performance AND coordination quality",
    function (g) {
      var defs = [
        [60, 140, C.teal, "Research", "write + review an ML paper", "33 easy · 34 med · 33 hard"],
        [285, 140, C.teal, "Minecraft", "build objects, voxel world", "mineflayer tool box"],
        [510, 140, C.teal, "Database", "5 agents localize errors", "role-specialized inspectors"],
        [735, 140, C.teal, "Coding", "solve coding challenges", "100 test cases per task"],
        [285, 314, C.red, "Bargaining", "buyer vs seller negotiation", "$14.99 banner · 4.8/5 stars"],
        [510, 314, C.red, "Werewolf", "social deduction game", "hidden roles, persuasion"]
      ];
      var lab1 = TX(g, 60, 128, "MUTUAL GOALS — collaborate", { fill: C.teal, "font-size": 15, "font-weight": 700 });
      var lab2 = TX(g, 285, 302, "CONFLICTING GOALS — compete", { fill: C.red, "font-size": 15, "font-weight": 700 });
      var cards = [];
      defs.forEach(function (d) {
        var x = d[0], y = d[1], col = d[2];
        var eg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: y, width: 205, height: 118, rx: 8, fill: "#141b23", stroke: col, "stroke-width": 1.6 }, eg);
        TX(eg, x + 16, y + 34, d[3], { fill: C.ink, "font-size": 17, "font-weight": 700 });
        TX(eg, x + 16, y + 62, d[4], { fill: C.sub, "font-size": 13 });
        TX(eg, x + 16, y + 84, d[5], { fill: C.dim, "font-size": 13 });
        cards.push(eg);
      });
      return {
        update: function (t) {
          var e = ease(t);
          lab1.setAttribute("opacity", clamp(e * 8, 0, 1));
          cards.forEach(function (c, i) { c.setAttribute("opacity", clamp(e * 8 - i - 1, 0, 1)); });
          lab2.setAttribute("opacity", clamp(e * 8 - 4, 0, 1));
        }
      };
    });

  /* ============ scene 2 — coordination topologies ============ */
  function topoNode(g, x, y, r, col) {
    return S("circle", { cx: x, cy: y, r: r, fill: col }, g);
  }
  step("Four topologies decide where planning power sits",
    "Star/tree: one central planner · graph-mesh/chain: agents self-plan; graph-mesh wins research tasks",
    function (g) {
      function E(x1, y1, x2, y2) {
        var eg = S("g", { opacity: 0 }, g);
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: C.line, "stroke-width": 1.8 }, eg);
        return eg;
      }
      var edges = [];
      TX(g, 60, 124, "Star · centralized", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(g, 480, 124, "Tree · centralized", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      edges.push(E(170, 205, 90, 155), E(170, 205, 90, 255), E(170, 205, 250, 205));
      var starP = topoNode(g, 170, 205, 15, C.teal);
      var starA = [topoNode(g, 90, 155, 12, C.blue), topoNode(g, 90, 255, 12, C.blue), topoNode(g, 250, 205, 12, C.blue)];
      TX(g, 170, 238, "planner", { fill: C.dim, "font-size": 11, "text-anchor": "middle" });
      edges.push(E(585, 150, 525, 215), E(585, 150, 645, 215), E(645, 215, 645, 268));
      topoNode(g, 585, 150, 15, C.teal);
      topoNode(g, 525, 215, 12, C.blue); topoNode(g, 645, 215, 12, C.blue); topoNode(g, 645, 268, 12, C.blue);
      TX(g, 60, 292, "one planner, actors hang off it", { fill: C.sub, "font-size": 13 });
      TX(g, 480, 306, "planner chain — tree is the worst protocol", { fill: C.sub, "font-size": 13 });
      TX(g, 60, 330, "Graph-Mesh · decentralized", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(g, 480, 330, "Chain · decentralized", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      var mesh = [[100, 390], [210, 360], [250, 440], [135, 458]];
      var me = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
      me.forEach(function (p) { edges.push(E(mesh[p[0]][0], mesh[p[0]][1], mesh[p[1]][0], mesh[p[1]][1])); });
      mesh.forEach(function (p) { topoNode(g, p[0], p[1], 12, C.blue); });
      var hl = S("rect", { x: 50, y: 342, width: 300, height: 140, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 60, 500, "", {});
      [490, 580, 670, 760].forEach(function (x, i) {
        if (i > 0) edges.push(E(x - 78, 420, x - 12, 420));
        topoNode(g, x, 420, 12, C.blue);
      });
      TX(g, 380, 458, "best on research tasks", { fill: C.teal, "font-size": 14, "font-weight": 700 });
      TX(g, 600, 460, "sequential handoff", { fill: C.sub, "font-size": 13 });
      var nodes = [starP].concat(starA);
      return {
        update: function (t) {
          var e = ease(t);
          edges.forEach(function (eg, i) { eg.setAttribute("opacity", clamp(e * 18 - i - 1, 0, 1)); });
          nodes.forEach(function (n, i) { n.setAttribute("opacity", clamp(e * 18 - i, 0, 1)); });
          hl.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
        }
      };
    });

  /* ============ scene 3 — planning strategies + cognitive loop ============ */
  step("Planning prompts: vanilla to cognitive self-evolving",
    "The self-evolving planner stores expectation-vs-actual experience and lifts CS and TS on research tasks",
    function (g) {
      function E(x1, y1, x2, y2, col) {
        var eg = S("g", { opacity: 0 }, g);
        arrow(eg, x1, y1, x2, y2, col);
        return eg;
      }
      var chips = ["Vanilla planning", "Chain-of-Thought", "Group Discussion", "Cognitive Self-Evolving"];
      var chipEls = [];
      chips.forEach(function (c, i) {
        var y = 140 + i * 66, last = i === 3;
        var eg = S("g", { opacity: 0 }, g);
        S("rect", { x: 60, y: y, width: 280, height: 52, rx: 8, fill: "#141b23", stroke: last ? C.teal : C.line, "stroke-width": last ? 2.2 : 1.6 }, eg);
        TX(eg, 80, y + 32, c, { fill: last ? C.teal : C.ink, "font-size": 16, "font-weight": last ? 700 : 400 });
        chipEls.push(eg);
      });
      TX(g, 60, 430, "+3% milestone rate on research tasks", { fill: C.sub, "font-size": 14 });
      function B(x, y, w, label, col) {
        var eg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: y, width: w, height: 40, rx: 8, fill: "#141b23", stroke: col || C.line, "stroke-width": 1.6 }, eg);
        TX(eg, x + w / 2, y + 26, label, { fill: col ? C.ink : C.sub, "font-size": 14, "text-anchor": "middle" });
        return eg;
      }
      var task = B(430, 120, 110, "Task");
      var plan = B(640, 120, 120, "Planner", C.teal);
      var tplan = B(790, 215, 120, "Task Plan");
      var agent = B(640, 330, 120, "Agent");
      var result = B(430, 330, 120, "Result");
      var exp = B(390, 215, 110, "Experience");
      var expe = B(530, 222, 140, "Expectation");
      var edges = [
        E(540, 140, 640, 140), E(755, 150, 830, 215), E(850, 255, 730, 330),
        E(640, 350, 550, 350), E(465, 330, 445, 258), E(500, 238, 528, 240), E(640, 222, 690, 162)
      ];
      TX(g, 430, 415, "expectation vs actual outcome", { fill: C.sub, "font-size": 13 });
      TX(g, 430, 435, "→ cognitive module updates experience", { fill: C.dim, "font-size": 13 });
      var all = [task, plan, tplan, agent, result, exp, expe].concat(edges);
      return {
        update: function (t) {
          var e = ease(t);
          chipEls.forEach(function (c, i) { c.setAttribute("opacity", clamp(e * 8 - i, 0, 1)); });
          all.forEach(function (n, i) { n.setAttribute("opacity", clamp(e * 16 - i - 1, 0, 1)); });
        }
      };
    });
  /* ============ scene 4 — milestone KPI ============ */
  step("Partial credit: milestone-based KPIs",
    "A task splits into M milestones; the team scores the fraction it completed, even on failure",
    function (g) {
      TX(g, 70, 128, "Task milestones (M = 20)", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      var sq = [], i;
      for (i = 0; i < 20; i++) {
        var x = 70 + (i % 5) * 40, y = 150 + Math.floor(i / 5) * 40;
        sq.push(S("rect", { x: x, y: y, width: 30, height: 30, rx: 5,
          fill: i < 7 ? C.teal : "none", stroke: i < 7 ? C.teal : C.dim,
          "stroke-width": 1.4, opacity: i < 7 ? 0 : 0.6 }, g));
      }
      TX(g, 70, 348, "achieved: n = 7", { fill: C.sub, "font-size": 15 });
      TX(g, 70, 376, "KPI = n / M = 7 / 20 = 0.35", { fill: C.teal, "font-size": 17, "font-weight": 700 });
      TX(g, 560, 160, "KPI 0.35", { fill: C.teal, "font-size": 18, "font-weight": 700 });
      S("rect", { x: 560, y: 180, width: 320, height: 36, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.6 }, g);
      var bar = S("rect", { x: 562, y: 182, width: 0, height: 32, rx: 6, fill: C.teal, opacity: 0.85 }, g);
      TX(g, 560, 260, "silent team (no communication):", { fill: C.sub, "font-size": 14 });
      var warn = TX(g, 560, 288, "CS = -1, never averaged as neutral", { fill: C.red, "font-size": 15, "font-weight": 700 });
      TX(g, 70, 448, "Rules grade code and builds; rubrics grade open-ended deliverables like paper drafts.", { fill: C.dim, "font-size": 13 });
      return {
        update: function (t) {
          var e = ease(t);
          sq.forEach(function (r, i2) {
            if (i2 < 7) r.setAttribute("opacity", clamp(e * 10 - i2, 0, 1));
          });
          bar.setAttribute("width", 316 * 0.35 * clamp(e * 2 - 0.6, 0, 1));
          warn.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
        }
      };
    });

  /* ============ scene 5 — Table 1 bars ============ */
  step("Table 1: the same five models, wildly different teamwork",
    "Research scenario — Task Score (teal) vs Coordination Score (blue), full grid in Table 1",
    function (g) {
      TX(g, 60, 124, "Research scenario", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      var models = ["Llama-3.1-8B", "Llama-3.1-70B", "Llama-3.3-70B", "gpt-3.5-turbo", "gpt-4o-mini"];
      var ts = [80.87, 80.80, 80.00, 70.20, 84.13];
      var cs = [52.40, 49.50, 72.00, 55.90, 52.00];
      var bars = [], labs = [], i;
      for (i = 0; i < 5; i++) {
        var y = 148 + i * 62;
        TX(g, 250, y + 16, models[i], { fill: C.sub, "font-size": 13, "text-anchor": "end" });
        bars.push(S("rect", { x: 270, y: y, width: 0, height: 20, rx: 4, fill: C.teal, opacity: 0.85 }, g));
        bars.push(S("rect", { x: 270, y: y + 24, width: 0, height: 20, rx: 4, fill: C.blue, opacity: 0.85 }, g));
        labs.push(TX(g, 0, y + 16, "", { fill: C.ink, "font-size": 12 }));
        labs.push(TX(g, 0, y + 40, "", { fill: C.ink, "font-size": 12 }));
      }
      TX(g, 60, 480, "Minecraft flips the ranking: Llama-3.1-70B scores TS 0.21 but CS 75.00.", { fill: C.sub, "font-size": 14 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i2 = 0; i2 < 5; i2++) {
            var p = clamp(e * 7 - i2, 0, 1);
            bars[i2 * 2].setAttribute("width", ts[i2] * 3.4 * p);
            bars[i2 * 2 + 1].setAttribute("width", cs[i2] * 3.4 * p);
            var l1 = labs[i2 * 2], l2 = labs[i2 * 2 + 1];
            l1.setAttribute("x", 276 + ts[i2] * 3.4 * p); l1.textContent = ts[i2].toFixed(2);
            l2.setAttribute("x", 276 + cs[i2] * 3.4 * p); l2.textContent = cs[i2].toFixed(2);
            l1.setAttribute("opacity", p > 0.95 ? 1 : 0); l2.setAttribute("opacity", p > 0.95 ? 1 : 0);
          }
        }
      };
    });

  /* ============ scene 6 — headline numbers ============ */
  step("Headline results",
    "Coordination is a separate skill — solo-model rankings flip inside teams",
    function (g) {
      TX(g, 480, 150, "Five models · six scenarios · two scores", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" });
      TX(g, 480, 182, "Table 1, Figure 6, and Tables 4-7 of the paper", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      var counters = makeCounters(g, [
        { x: 150, c: C.teal, label: "Research TS - gpt-4o-mini" },
        { x: 380, c: C.red, label: "Minecraft TS - 3.1-70B" },
        { x: 600, c: C.blue, label: "comm r, machine vs human" },
        { x: 810, c: C.violet, label: "Cog-Evolve CS research" }
      ]);
      counters.set(["84.13", "0.21", "0.8057", "59.00"]);
      TX(g, 480, 250, "Cognitive self-evolving planning: CS 55.50 → 59.00, TS 73.67 → 76.67,", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      TX(g, 480, 274, "but KPI dips 52.37 → 49.87 (Figure 6). Communication grades agree", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      TX(g, 480, 298, "with humans (r = 0.8057); planning grades do not (r = 0.2685).", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      counters.hide(0);
      return {
        update: function (t) {
          counters.hide(clamp((t - 0.45) * 4, 0, 1));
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
    TX(svg, 40, 54, "MultiAgentBench: six scenarios, two scores", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Teams of LLM agents run six cooperative and competitive scenarios, scored on task success and coordination.",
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