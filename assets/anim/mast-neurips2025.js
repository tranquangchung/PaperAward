/* Neural Tangent Kernel (NeurIPS 2018) — animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ntk-neurips2018.js"></script>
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
  step("A team of agents, one broken hand-off",
    "ChatDev agents chat, review, and ship - yet only 33.3% of ProgramDev tasks are correct",
    function (g) {
      var agents = [
        { x: 90, y: 170, name: "Planner", col: C.blue },
        { x: 90, y: 280, name: "Programmer", col: C.teal },
        { x: 90, y: 390, name: "Reviewer", col: C.orange }
      ];
      agents.forEach(function (a) {
        S("rect", { x: a.x, y: a.y, width: 150, height: 62, rx: 10, fill: C.line, "fill-opacity": 0.45 }, g);
        S("circle", { cx: a.x + 28, cy: a.y + 31, r: 13, fill: a.col, "fill-opacity": 0.85 }, g);
        TX(g, a.x + 52, a.y + 36, a.name, { "font-size": 14, fill: C.ink });
      });
      var b1 = S("line", { x1: 240, y1: 201, x2: 240, y2: 201, stroke: C.dim, "stroke-width": 2 }, g);
      var b2 = S("line", { x1: 240, y1: 311, x2: 240, y2: 311, stroke: C.dim, "stroke-width": 2 }, g);
      var bub1 = TX(g, 258, 190, "\"validate all moves\"", { "font-size": 12, fill: C.sub, opacity: 0 });
      var bub2 = TX(g, 258, 300, "\"only checked: compiles\"", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 470, y: 150, width: 430, height: 250, rx: 12, fill: C.line, "fill-opacity": 0.25 }, g);
      TX(g, 490, 182, "task: \"build a chess program\"", { "font-size": 15, fill: C.ink });
      var ok = TX(g, 490, 220, "[x] code compiles", { "font-size": 14, fill: C.teal, opacity: 0 });
      var ok2 = TX(g, 490, 246, "[x] no TODO comments", { "font-size": 14, fill: C.teal, opacity: 0 });
      var bad = TX(g, 490, 278, "[ ] accepts malformed moves", { "font-size": 14, fill: C.red, opacity: 0 });
      var bad2 = TX(g, 490, 304, "[ ] declares the wrong winner", { "font-size": 14, fill: C.red, opacity: 0 });
      var superf = TX(g, 490, 344, "verifier exists - but checks are superficial", { "font-size": 13, fill: C.dim, opacity: 0 });
      S("rect", { x: 470, y: 430, width: 430, height: 26, rx: 6, fill: C.red, "fill-opacity": 0.75 }, g);
      var bar = S("rect", { x: 470, y: 430, width: 0, height: 26, rx: 6, fill: C.teal, "fill-opacity": 0.85 }, g);
      var barTx = TX(g, 685, 424, "33.3% correct  /  66.7% failed   (ProgramDev, GPT-4o)", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        var p = ease(clamp(t * 2, 0, 1));
        b1.setAttribute("y2", (201 + 79 * p).toFixed(1));
        b2.setAttribute("y2", (311 + 79 * p).toFixed(1));
        bub1.setAttribute("opacity", clamp((t - 0.2) * 4, 0, 1));
        bub2.setAttribute("opacity", clamp((t - 0.45) * 4, 0, 1));
        ok.setAttribute("opacity", clamp((t - 0.5) * 4, 0, 1));
        ok2.setAttribute("opacity", clamp((t - 0.56) * 4, 0, 1));
        bad.setAttribute("opacity", clamp((t - 0.64) * 4, 0, 1));
        bad2.setAttribute("opacity", clamp((t - 0.72) * 4, 0, 1));
        superf.setAttribute("opacity", clamp((t - 0.8) * 4, 0, 1));
        bar.setAttribute("width", (430 * 0.333 * ease(clamp((t - 0.55) * 2.2, 0, 1))).toFixed(1));
        barTx.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
      } };
    });
  step("Code the traces, don't guess",
    "Grounded Theory over 150+ real MAS traces surfaces 14 recurring failure modes",
    function (g) {
      TX(g, 60, 140, "150+ execution traces", { "font-size": 15, fill: C.ink });
      var rnd = mulberry32(11);
      for (var r = 0; r < 7; r++) {
        S("rect", { x: 60, y: 160 + r * 34, width: 210, height: 24, rx: 4, fill: C.line, "fill-opacity": 0.4 }, g);
        var w = 90 + rnd() * 100;
        S("rect", { x: 68, y: 168 + r * 34, width: w.toFixed(0), height: 8, rx: 3, fill: C.dim, "fill-opacity": 0.8 }, g);
      }
      TX(g, 60, 420, "6 expert annotators", { "font-size": 13, fill: C.dim });
      var arrow = S("line", { x1: 300, y1: 280, x2: 300, y2: 280, stroke: C.orange, "stroke-width": 3 }, g);
      var chips = [];
      var names = ["FM-1.3 step repetition", "FM-2.6 reasoning-action", "FM-1.1 disobey task spec", "FM-3.3 bad verification"];
      names.forEach(function (nm, i) {
        var tx = TX(g, 340, 180 + i * 36, nm, { "font-size": 13, fill: i === 0 ? C.orange : C.sub, opacity: 0 });
        chips.push(tx);
      });
      TX(g, 340, 348, "... 14 modes total", { "font-size": 13, fill: C.dim, opacity: 0 });
      var cats = [
        { y: 170, h: 150, col: C.blue, name: "System Design", n: "5 modes" },
        { y: 330, h: 100, col: C.red, name: "Misalignment", n: "6 modes" },
        { y: 440, h: 0, col: C.teal, name: "Verification", n: "3 modes" }
      ];
      cats[2].y = 440; cats[2].h = 56;
      var bars = cats.map(function (c) {
        S("rect", { x: 640, y: c.y, width: 4, height: c.h, rx: 4, fill: c.col, "fill-opacity": 0.8 }, g);
        return TX(g, 660, c.y + c.h / 2 + 5, c.name + "  (" + c.n + ")", { "font-size": 14, fill: C.ink, opacity: 0 });
      });
      TX(g, 640, 150, "3 categories", { "font-size": 15, fill: C.ink });
      return { update: function (t) {
        var p = ease(clamp((t - 0.15) * 2, 0, 1));
        arrow.setAttribute("x2", (300 + 36 * p).toFixed(1));
        chips.forEach(function (c, i) {
          c.setAttribute("opacity", clamp((t - 0.3 - i * 0.08) * 4, 0, 1));
        });
        bars.forEach(function (b, i) {
          b.setAttribute("opacity", clamp((t - 0.6 - i * 0.1) * 4, 0, 1));
        });
      } };
    });
  step("Where the failures live",
    "Across 1,642 traces: system design 44.2%, misalignment 32.3%, verification 23.5%",
    function (g) {
      var rows = [
        { name: "System Design Issues", v: 44.2, col: C.blue, note: "spec, roles, repetition, context, termination" },
        { name: "Inter-Agent Misalignment", v: 32.3, col: C.red, note: "resets, wrong assumptions, derailment, silence" },
        { name: "Task Verification", v: 23.5, col: C.teal, note: "early stops, missing or wrong checks" }
      ];
      rows.forEach(function (r, i) {
        var y = 160 + i * 86;
        TX(g, 60, y - 8, r.name, { "font-size": 15, fill: C.ink });
        TX(g, 60, y + 46, r.note, { "font-size": 12, fill: C.dim });
        S("rect", { x: 400, y: y, width: 480, height: 30, rx: 6, fill: C.line, "fill-opacity": 0.35 }, g);
        r.bar = S("rect", { x: 400, y: y, width: 0, height: 30, rx: 6, fill: r.col, "fill-opacity": 0.85 }, g);
        r.tx = TX(g, 410, y + 21, "", { "font-size": 15, fill: C.ink });
      });
      var top = [
        { k: "FM-1.3 step repetition", v: "15.7%" },
        { k: "FM-2.6 reasoning-action mismatch", v: "13.2%" },
        { k: "FM-1.5 unaware of termination", v: "12.4%" },
        { k: "FM-1.1 disobey task spec", v: "11.8%" }
      ];
      TX(g, 60, 424, "most common individual modes", { "font-size": 14, fill: C.sub });
      var chipsFade = [];
      top.forEach(function (m, i) {
        var tx = TX(g, 60 + (i % 2) * 300, 450 + Math.floor(i / 2) * 26, m.k + "  " + m.v, { "font-size": 13, fill: C.orange, opacity: 0 });
        chipsFade.push(tx);
      });
      return { update: function (t) {
        rows.forEach(function (r, i) {
          var p = ease(clamp((t - 0.1 - i * 0.15) * 2.2, 0, 1));
          r.bar.setAttribute("width", (480 * (r.v / 50) * p).toFixed(1));
          r.tx.textContent = (r.v * p).toFixed(1) + "%";
          r.tx.setAttribute("x", (400 + 480 * (r.v / 50) * p + 12).toFixed(1));
        });
        chipsFade.forEach(function (c, i) {
          c.setAttribute("opacity", clamp((t - 0.55 - i * 0.06) * 4, 0, 1));
        });
      } };
    });
  step("Do the labels mean the same thing?",
    "Three IAA rounds push agreement to kappa 0.88; unseen systems still score 0.79",
    function (g) {
      TX(g, 60, 150, "human validation", { "font-size": 15, fill: C.ink });
      TX(g, 60, 178, "3 annotators  x  15 shared traces", { "font-size": 13, fill: C.sub });
      TX(g, 60, 198, "3 rounds, ~10h of disagreement talks", { "font-size": 13, fill: C.sub });
      var k1 = TX(g, 60, 268, "kappa = 0.88", { "font-size": 30, fill: C.teal, opacity: 0 });
      var strong = TX(g, 60, 296, "strong: the taxonomy is unambiguous", { "font-size": 13, fill: C.dim, opacity: 0 });
      var g2 = TX(g, 60, 360, "frozen MAST, two unseen systems", { "font-size": 15, fill: C.ink, opacity: 0 });
      var g3 = TX(g, 60, 388, "OpenManus+MMLU, Magentic-One+GAIA", { "font-size": 13, fill: C.sub, opacity: 0 });
      var k2 = TX(g, 60, 430, "kappa = 0.79", { "font-size": 24, fill: C.blue, opacity: 0 });
      S("line", { x1: 470, y1: 130, x2: 470, y2: 500, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 510, 150, "LLM judge (OpenAI o1)", { "font-size": 15, fill: C.ink });
      function jbar(x, label, acc, kap, col, delay) {
        TX(g, x, 176, label, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        S("rect", { x: x - 35, y: 210, width: 70, height: 220, rx: 6, fill: C.line, "fill-opacity": 0.3 }, g);
        var b = S("rect", { x: x - 35, y: 430, width: 70, height: 0, rx: 6, fill: col, "fill-opacity": 0.85 }, g);
        var v = TX(g, x, 200, "", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        return { b: b, v: v, acc: acc, kap: kap, delay: delay };
      }
      var j1 = jbar(560, "o1 raw", 0.89, 0.58, C.dim, 0.25);
      var j2 = jbar(760, "o1 few-shot", 0.94, 0.77, C.teal, 0.45);
      TX(g, 510, 462, "accuracy vs held-out human labels", { "font-size": 12, fill: C.dim });
      TX(g, 510, 482, "numbers above bars: accuracy / kappa", { "font-size": 12, fill: C.dim });
      return { update: function (t) {
        k1.setAttribute("opacity", clamp((t - 0.2) * 3, 0, 1));
        strong.setAttribute("opacity", clamp((t - 0.25) * 3, 0, 1));
        g2.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
        g3.setAttribute("opacity", clamp((t - 0.45) * 3, 0, 1));
        k2.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
        [j1, j2].forEach(function (j) {
          var p = ease(clamp((t - j.delay) * 2.4, 0, 1));
          var h = 220 * j.acc * p;
          j.b.setAttribute("y", (430 - h).toFixed(1));
          j.b.setAttribute("height", h.toFixed(1));
          j.v.textContent = p > 0.9 ? j.acc.toFixed(2) + " / " + j.kap.toFixed(2) : "";
        });
      } };
    });
  step("Scale it: 1,642 annotated traces",
    "Six popular MAS fail most of their tasks - and each leaves its own fingerprint",
    function (g) {
      var big = TX(g, 90, 210, "1,642", { "font-size": 54, fill: C.orange, opacity: 0 });
      TX(g, 90, 240, "annotated traces", { "font-size": 15, fill: C.ink });
      TX(g, 90, 264, "7 frameworks", { "font-size": 14, fill: C.sub });
      TX(g, 90, 288, "human-validated at kappa 0.88,", { "font-size": 13, fill: C.dim });
      TX(g, 90, 306, "annotated by a kappa 0.77 judge", { "font-size": 13, fill: C.dim });
      var systems = [
        { n: "AppWorld", v: 13.3 }, { n: "HyperAgent", v: 25.3 },
        { n: "ChatDev", v: 33.3 }, { n: "Magentic-One", v: 38.0 },
        { n: "MetaGPT", v: 40.0 }, { n: "AG2", v: 59.0 }
      ];
      TX(g, 400, 150, "task success on each system's own benchmark", { "font-size": 14, fill: C.sub });
      systems.forEach(function (s, i) {
        var y = 180 + i * 46;
        TX(g, 400, y + 20, s.n, { "font-size": 13, fill: C.ink });
        S("rect", { x: 520, y: y, width: 380, height: 26, rx: 5, fill: C.orange, "fill-opacity": 0.55 }, g);
        s.b = S("rect", { x: 520, y: y, width: 0, height: 26, rx: 5, fill: C.blue, "fill-opacity": 0.9 }, g);
        s.t = TX(g, 908, y + 18, "", { "font-size": 12, fill: C.ink });
      });
      var note = TX(g, 400, 470, "profiles differ: AppWorld stops early, OpenManus repeats steps, HyperAgent mis-verifies", { "font-size": 12, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        big.setAttribute("opacity", clamp(t * 3, 0, 1));
        systems.forEach(function (s, i) {
          var p = ease(clamp((t - 0.15 - i * 0.08) * 2.6, 0, 1));
          s.b.setAttribute("width", (380 * (s.v / 100) * p).toFixed(1));
          s.t.textContent = (s.v * p).toFixed(1) + "%";
          s.t.setAttribute("x", (520 + 380 * (s.v / 100) * p + 8).toFixed(1));
        });
        note.setAttribute("opacity", clamp((t - 0.75) * 4, 0, 1));
      } };
    });
  step("Same model, better design",
    "ChatDev with fixed GPT-4o: prompts +9.4 points, topology +15.6 - failures remain",
    function (g) {
      TX(g, 90, 160, "ChatDev on ProgramDev", { "font-size": 16, fill: C.ink });
      var cfg = [
        { n: "baseline", v: 25.0, col: C.dim, d: 0.15 },
        { n: "improved prompts", v: 34.4, col: C.blue, d: 0.35 },
        { n: "new topology", v: 40.6, col: C.teal, d: 0.55 }
      ];
      cfg.forEach(function (c, i) {
        var x = 110 + i * 160;
        c.b = S("rect", { x: x, y: 430, width: 110, height: 0, rx: 6, fill: c.col, "fill-opacity": 0.85 }, g);
        c.t = TX(g, x + 55, 420, "", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
        TX(g, x + 55, 455, c.n, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      });
      var d1 = TX(g, 245, 280, "+9.4", { "font-size": 16, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var d2 = TX(g, 402, 240, "+15.6", { "font-size": 16, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      S("line", { x1: 560, y1: 150, x2: 560, y2: 470, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 600, 180, "AG2 on GSM-Plus (GPT-4)", { "font-size": 15, fill: C.ink });
      var a1 = TX(g, 600, 230, "84.75  ->  89.75", { "font-size": 22, fill: C.teal, opacity: 0 });
      var subA = TX(g, 600, 260, "after improved prompts", { "font-size": 13, fill: C.dim, opacity: 0 });
      var verdict = TX(g, 600, 330, "MAST tracks which modes shrink:", { "font-size": 14, fill: C.sub, opacity: 0 });
      var l2 = TX(g, 600, 356, "topology edits beat prompt edits", { "font-size": 14, fill: C.orange, opacity: 0 });
      var l3 = TX(g, 600, 380, "but no intervention clears every mode", { "font-size": 14, fill: C.red, opacity: 0 });
      var v1 = TX(g, 600, 430, "=> failures are structural,", { "font-size": 15, fill: C.ink, opacity: 0 });
      var v2 = TX(g, 600, 454, "not just a weak-model problem", { "font-size": 15, fill: C.ink, opacity: 0 });
      return { update: function (t) {
        cfg.forEach(function (c) {
          var p = ease(clamp((t - c.d) * 2.4, 0, 1));
          var h = 250 * (c.v / 50) * p;
          c.b.setAttribute("y", (430 - h).toFixed(1));
          c.b.setAttribute("height", h.toFixed(1));
          c.t.textContent = (c.v * p).toFixed(1) + "%";
          c.t.setAttribute("y", (430 - h - 10).toFixed(1));
        });
        d1.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
        d2.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
        [a1, verdict].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.35) * 3, 0, 1)); });
        subA.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
        l2.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
        l3.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
        v1.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1));
        v2.setAttribute("opacity", clamp((t - 0.76) * 3, 0, 1));
      } };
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
TX(svg, 40, 54, "Why Do Multi-Agent LLM Systems Fail?", { "font-size": 33, fill: C.ink });
    TX(svg, 40, 84, "Cemri, Pan, Yang et al. - NeurIPS 2025", { "font-size": 16, fill: C.sub });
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
