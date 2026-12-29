/* PaperAward animation — LLMs Get Lost in Multi-Turn Conversation (ICLR 2026), id: lost-multi-turn-iclr2026
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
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
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2 - 10, y2: y2, stroke: col || C.sub, "stroke-width": 2 }, ag);
    S("path", { d: "M " + (x2 - 12) + " " + (y2 - 6) + " L " + x2 + " " + y2 + " L " + (x2 - 12) + " " + (y2 + 6) + " Z", fill: col || C.sub }, ag);
    return ag;
  }

  /* Scene 1 — the phenomenon: 90% single-turn vs 65% multi-turn */
  step("Same tasks, same 15 LLMs: average performance falls from 90% to 65% when the spec arrives across turns.",
    "§1/§6.1: multi-turn average 65% vs single-turn 90% — a 25-point drop from delivery alone.",
    function (g) {
      TX(g, 40, 128, "What changes: not the task — how the instructions arrive", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var BX = 80, BW = 340;
      var rows = [{ y: 190, v: 90, col: C.teal, name: "SINGLE-TURN (FULL): all requirements in one prompt" },
        { y: 300, v: 65, col: C.red, name: "MULTI-TURN (SHARDED): requirements spread over turns" }];
      var bars = [], vals = [];
      for (var b = 0; b < 2; b++) {
        TX(g, BX, rows[b].y - 12, rows[b].name, { "font-size": 14, fill: C.sub });
        bars.push(S("rect", { x: BX, y: rows[b].y, width: 0, height: 34, rx: 7, fill: rows[b].col }, g));
        vals.push(TX(g, BX, rows[b].y + 24, "", { "font-size": 18, "font-weight": 800, fill: C.ink, opacity: 0 }));
      }
      var drop = S("g", { opacity: 0 }, g);
      arrow(drop, 560, 210, 560, 296, C.red);
      TX(drop, 580, 250, "−25 pts", { "font-size": 30, "font-weight": 800, fill: C.red });
      TX(drop, 580, 278, "average over 15 LLMs", { "font-size": 14, fill: C.sub });
      var note = TX(g, BX, 420, "One token of drift early in a conversation cascades — the model must integrate late details with everything before.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 2; i++) {
            var e = ease(clamp((t - i * 0.18) / 0.4, 0, 1));
            bars[i].setAttribute("width", rows[i].v / 100 * BW * e);
            vals[i].textContent = rows[i].v + "%";
            vals[i].setAttribute("x", BX + rows[i].v / 100 * BW * e + 10);
            vals[i].setAttribute("opacity", e > 0.85 ? 1 : 0);
          }
          drop.setAttribute("opacity", t > 0.6 ? 1 : 0);
          note.setAttribute("opacity", t > 0.78 ? 1 : 0);
        }
      };
    });

  /* Scene 2 — sharding: one GSM8K instruction becomes five shards */
  step("Sharding: rewrite a fully-specified instruction as shards that preserve every constraint, revealed one per turn.",
    "Figure 2: the snowball problem split into 5 shards; ~3 hours of human work per 100 sharded instructions.",
    function (g) {
      TX(g, 40, 128, "The original instruction (GSM8K) vs. its five shards", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var lb = S("rect", { x: 60, y: 160, width: 360, height: 190, rx: 10, fill: "#131c26", stroke: C.blue }, g);
      TX(g, 80, 190, "Fully-specified (one turn)", { "font-size": 15, "font-weight": 700, fill: C.blue });
      TX(g, 80, 220, "Jay builds 20 snowballs an hour,", { "font-size": 15, fill: C.ink });
      TX(g, 80, 244, "but 2 melt every 15 minutes.", { "font-size": 15, fill: C.ink });
      TX(g, 80, 268, "How long until he has 60?", { "font-size": 15, fill: C.ink });
      TX(g, 80, 306, "Every constraint visible at once.", { "font-size": 13, fill: C.dim });
      arrow(g, 440, 250, 520, 250, C.orange);
      TX(g, 442, 232, "shard", { "font-size": 13, fill: C.orange });
      var shards = ["T1 — How long till ready?", "T2 — Preparing a snowball fight", "T3 — 20 snowballs per hour", "T4 — Trying to reach 60", "T5 — But 2 melt / 15 min"];
      var sb = [];
      for (var i = 0; i < 5; i++) {
        var r = S("rect", { x: 540, y: 152 + i * 40, width: 360, height: 30, rx: 6, fill: "#131c26", stroke: C.orange, opacity: 0 }, g);
        var tx = TX(g, 552, 172 + i * 40, shards[i], { "font-size": 14, fill: C.ink, opacity: 0 });
        sb.push({ r: r, tx: tx });
      }
      TX(g, 540, 372, "Each turn the user reveals at most one shard (≤ 1 per turn).", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 5; i++) {
            var e = ease(clamp((t - 0.15 - i * 0.13) / 0.12, 0, 1));
            sb[i].r.setAttribute("opacity", e);
            sb[i].tx.setAttribute("opacity", e);
          }
        }
      };
    });

  /* Scene 3 — five simulation types */
  step("Five disclosure schedules from the same shards: FULL, CONCAT, SHARDED, RECAP, SNOWBALL (Figure 4).",
    "Figure 4: blocks = shards revealed per turn; CONCAT re-merges them into one bullet list.",
    function (g) {
      TX(g, 40, 128, "How fast do the shards arrive?", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var types = [
        { name: "FULL", turns: [[0]], note: "all at once" },
        { name: "CONCAT", turns: [[0, 1, 2, 3, 4]], note: "bullets, one turn" },
        { name: "SHARDED", turns: [[0], [1], [2], [3], [4]], note: "1 per turn" },
        { name: "RECAP", turns: [[0], [1], [2], [3], [4], [0, 1, 2, 3, 4]], note: "summary at the end" },
        { name: "SNOWBALL", turns: [[0], [0, 1], [0, 1, 2], [0, 1, 2, 3], [0, 1, 2, 3, 4]], note: "repeat everything" }
      ];
      var X0 = 60, CW = 170, Y0 = 170, CELL = 20, GAP = 4, CWCELL = 28, CGAP = 2;
      var cells = [];
      for (var ti = 0; ti < 5; ti++) {
        var cx = X0 + ti * CW;
        TX(g, cx + 70, Y0 - 8, types[ti].name, { "font-size": 15, "font-weight": 700, fill: ti < 2 ? C.blue : C.orange, "text-anchor": "middle" });
        var maxT = types[ti].turns.length;
        for (var row = 0; row < maxT; row++) {
          TX(g, cx - 14, Y0 + row * (CELL + GAP) + 15, row + 1, { "font-size": 12, fill: C.dim, "text-anchor": "end" });
          for (var bi = 0; bi < 5; bi++) {
            var on = types[ti].turns[row].indexOf(bi) >= 0;
            if (ti === 0) on = row === 0 && bi === 0;
            cells.push(S("rect", {
              x: cx + bi * (CWCELL + CGAP), y: Y0 + row * (CELL + GAP), width: 0, height: CELL, rx: 3,
              fill: on ? (ti < 2 ? C.blue : C.orange) : C.line, opacity: on ? 0.9 : 0.25
            }, g));
          }
        }
        TX(g, cx + 70, Y0 + 6 * (CELL + GAP) + 14, types[ti].note, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      var fb = S("rect", { x: X0, y: Y0, width: 0, height: CELL, rx: 4, fill: C.blue }, g);
      var noteT = TX(g, 40, 420, "Failing only SHARDED means the model gets lost via underspecification + turns, not rephrasing.", { "font-size": 15, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.5, 0, 1));
          fb.setAttribute("width", 150 * e);
          for (var ci = 0; ci < cells.length; ci++) cells[ci].setAttribute("width", CWCELL * e);
          noteT.setAttribute("opacity", t > 0.7 ? 1 : 0);
        }
      };
    });

  /* Scene 4 — the decomposition: aptitude vs unreliability */
  step("Decomposing the drop: aptitude falls 16% (not significant), but unreliability rises 112% — outcomes scatter.",
    "§6.2 / Figure 6: best-vs-worst simulation of the same task differs by up to 50 points.",
    function (g) {
      TX(g, 40, 128, "Two ways to fail: cannot do it (aptitude) vs. cannot repeat it (reliability)", { "font-size": 19, "font-weight": 700, fill: C.ink });
      /* box-plot style: single-turn narrow, multi-turn wide */
      function boxplot(x, label, p10, p50, p90, col) {
        TX(g, x + 60, 175, label, { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
        var y90 = 200, scale = 2.0; /* 0-100 -> 200px */
        function Y(v) { return 400 - v * scale; }
        S("line", { x1: x + 60, y1: Y(p90), x2: x + 60, y2: Y(p10), stroke: col, "stroke-width": 3 }, g);
        S("rect", { x: x + 38, y: Y(p90), width: 44, height: (p90 - p10) * scale, rx: 4, fill: col, opacity: 0.25, stroke: col }, g);
        S("line", { x1: x + 38, y1: Y(p50), x2: x + 82, y2: Y(p50), stroke: col, "stroke-width": 3 }, g);
        TX(g, x + 92, Y(p90) + 5, "A=" + p90, { "font-size": 13, fill: col });
        TX(g, x + 92, Y(p10) + 5, p10, { "font-size": 13, fill: col });
      }
      boxplot(90, "single-turn", 70, 85, 95, C.teal);
      arrow(g, 260, 300, 330, 300, C.sub);
      boxplot(360, "multi-turn", 40, 55, 65, C.orange);
      var br = S("g", { opacity: 0 }, g);
      TX(br, 560, 210, "aptitude (best case)", { "font-size": 15, fill: C.sub });
      TX(br, 740, 210, "−16%", { "font-size": 22, "font-weight": 800, fill: C.blue });
      TX(br, 560, 250, "avg, not significant", { "font-size": 12, fill: C.dim });
      TX(br, 560, 300, "unreliability (spread)", { "font-size": 15, fill: C.sub });
      TX(br, 740, 300, "+112%", { "font-size": 22, "font-weight": 800, fill: C.red });
      TX(br, 560, 340, "gap up to 50 pts between", { "font-size": 12, fill: C.dim });
      TX(br, 560, 358, "best and worst runs", { "font-size": 12, fill: C.dim });
      var note = TX(g, 40, 440, "A^90 = best-case percentile of scores;  U_10^90 = 90th − 10th percentile — capability survives, consistency does not.", { "font-size": 15, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          br.setAttribute("opacity", ease(clamp((t - 0.3) / 0.3, 0, 1)));
          note.setAttribute("opacity", t > 0.7 ? 1 : 0);
        }
      };
    });

  /* Scene 5 — interventions do not rescue multi-turn */
  step("Recap and Snowball help (GPT-4o: 59.1 → 76.6 / 65.3) but stay below Full; temperature cannot fix Sharded.",
    "Tables 2-3: Snowball recovers 15-20% of the gap; even AT=UT=0.0 leaves ~30 unreliability in Sharded.",
    function (g) {
      TX(g, 40, 128, "GPT-4o, 4-task average (Table 2): repetition helps, determinism does not", { "font-size": 19, "font-weight": 700, fill: C.ink });
      var BX = 80, BW = 440;
      var rows = [
        { name: "Full", v: 93.0, col: C.teal },
        { name: "Concat", v: 90.9, col: C.teal },
        { name: "Sharded", v: 59.1, col: C.red },
        { name: "Recap", v: 76.6, col: C.orange },
        { name: "Snowball", v: 65.3, col: C.orange }
      ];
      var bars = [], vals = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 165 + i * 44;
        TX(g, BX, y + 20, rows[i].name, { "font-size": 15, fill: C.sub });
        bars.push(S("rect", { x: BX + 90, y: y, width: 0, height: 26, rx: 6, fill: rows[i].col }, g));
        vals.push(TX(g, BX + 90, y + 19, "", { "font-size": 16, "font-weight": 800, fill: C.ink, opacity: 0 }));
      }
      var nb = S("g", { opacity: 0 }, g);
      S("rect", { x: 680, y: 160, width: 240, height: 190, rx: 10, fill: "#131c26", stroke: C.line }, nb);
      TX(nb, 700, 190, "Temperature sweep", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(nb, 700, 218, "AT, UT: 1.0 → 0.5 → 0.0", { "font-size": 13, fill: C.sub });
      TX(nb, 700, 246, "Full/Concat: U drops 50-80%", { "font-size": 13, fill: C.teal });
      TX(nb, 700, 274, "Sharded: stuck near U ≈ 30", { "font-size": 13, fill: C.red });
      TX(nb, 700, 302, "One early token can cascade;", { "font-size": 12, fill: C.dim });
      TX(nb, 700, 320, "greedy decoding will not undo it.", { "font-size": 12, fill: C.dim });
      TX(g, 40, 430, "Target from the paper: a reliable multi-turn model keeps U_10^90 below 15 at T = 1.0.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var e = ease(clamp((t - i * 0.1) / 0.35, 0, 1));
            bars[i].setAttribute("width", rows[i].v / 100 * BW * e);
            vals[i].textContent = rows[i].v.toFixed(1);
            vals[i].setAttribute("x", BX + 90 + rows[i].v / 100 * BW * e + 8);
            vals[i].setAttribute("opacity", e > 0.85 ? 1 : 0);
          }
          nb.setAttribute("opacity", t > 0.65 ? 1 : 0);
        }
      };
    });

  /* Scene 6 — headline result */
  step("Headline: across 15 LLMs, 6 tasks and 200,000+ simulated conversations, multi-turn costs 39% on average.",
    "§7.4: consolidate the spec into one prompt, or start fresh — pushing a lost chat never helps.",
    function (g) {
      TX(g, 40, 128, "The scorecard", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var stats = [
        { x: 60, big: "15", lab: "LLMs, 8 families" },
        { x: 290, big: "6", lab: "generation tasks" },
        { x: 520, big: "200k+", lab: "simulated conversations" },
        { x: 750, big: "−39%", lab: "avg performance drop", col: C.red }
      ];
      for (var i = 0; i < stats.length; i++) {
        var s = stats[i];
        S("rect", { x: s.x, y: 160, width: 200, height: 120, rx: 12, fill: "#131c26", stroke: C.line }, g);
        TX(g, s.x + 100, 225, s.big, { "font-size": 40, "font-weight": 800, fill: s.col || C.ink, "text-anchor": "middle" });
        TX(g, s.x + 100, 258, s.lab, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      var adv = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 310, width: 840, height: 96, rx: 12, fill: "#131c26", stroke: C.teal }, adv);
      TX(adv, 80, 342, "What to do instead:", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(adv, 80, 370, "1. Consolidate — ask the model to summarize everything, then paste it into one prompt.", { "font-size": 15, fill: C.ink });
      TX(adv, 80, 394, "2. Restart — a new conversation with the same info often beats continuing a lost one.", { "font-size": 15, fill: C.ink });
      var root = TX(g, 40, 448, "Root causes: premature answers, bloat from earlier wrong answers, lost middle turns, verbosity.", { "font-size": 15, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          adv.setAttribute("opacity", ease(clamp((t - 0.4) / 0.3, 0, 1)));
          root.setAttribute("opacity", t > 0.75 ? 1 : 0);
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
    TX(svg, 40, 54, "LLMs get lost in multi-turn conversation", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Same tasks, spec spread across turns — 15 LLMs lose 39% on average, mostly via unreliability.", { "font-size": 17, fill: C.sub });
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