/* SWE-agent (NeurIPS 2024) — animated explainer */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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
  function ramp(t, a, sp) { return ease((t - a) * (sp || 4)); }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function card(parent, x, y, w, h, title, accent) {
    var grp = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "rgba(255,255,255,0.03)", stroke: C.line, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 20, y + 30, title, { "font-size": 15, "font-weight": 800, fill: accent || C.ink, "letter-spacing": "0.5" });
    return grp;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    var grp = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var ax = x2 - ux * 10, ay = y2 - uy * 10;
    S("polygon", {
      points: x2 + "," + y2 + " " + (ax + px * 5) + "," + (ay + py * 5) + " " + (ax - px * 5) + "," + (ay - py * 5),
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function hbar(parent, x, y, w, label, value, max, color) {
    var grp = S("g", {}, parent);
    TX(grp, x, y - 8, label, { "font-size": 14 });
    S("rect", { x: x, y: y, width: w, height: 18, rx: 6, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: 18, rx: 6, fill: color }, grp);
    var vt = TX(grp, x + w + 12, y + 14, value.toFixed(2), { "font-size": 14, "font-weight": 700, fill: color });
    return {
      g: grp,
      __set: function (t) {
        var v = value * clamp(t, 0, 1);
        fill.setAttribute("width", Math.max(0, w * v / max));
        vt.textContent = v.toFixed(2);
      }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- 1. the interface is the bottleneck ---- */
  step("Same GPT-4 Turbo model — only the interface changes.",
       "SWE-bench Lite, % Resolved (pass@1). RAG numbers: Table 1.",
       function (g) {
         var left = card(g, 40, 130, 380, 280, "BEFORE: WEAK INTERFACES", C.red);
         var lines = [
           "RAG: retrieve passages, write one patch",
           "Shell-only: the model types raw bash",
           "",
           "Best prior result on full SWE-bench:",
           "3.79% resolved (RAG + Claude 3 Opus)"
         ];
         for (var i = 0; i < lines.length; i++)
           TX(left, 60, 190 + i * 34, lines[i], { "font-size": 15, fill: i === 3 ? C.ink : C.sub });
         var note = TX(left, 60, 380, "The model was never the bottleneck.", { "font-size": 15, "font-weight": 700, fill: C.orange });

         var right = card(g, 470, 130, 450, 280, "% RESOLVED — LITE, GPT-4 TURBO", C.teal);
         var bars = [
           hbar(right, 500, 180, 280, "RAG", 2.67, 20, C.grey),
           hbar(right, 500, 248, 280, "Shell-only", 11.00, 20, C.orange),
           hbar(right, 500, 316, 280, "SWE-agent (ACI)", 18.00, 20, C.teal)
         ];
         return {
           update: function (t) {
             note.setAttribute("opacity", ramp(t, 0.3, 4));
             for (var k = 0; k < bars.length; k++) bars[k].__set(ramp(t, 0.15 + k * 0.2, 3));
           }
         };
       });
  /* ---- 2. designing the ACI ---- */
  step("Four design choices, each aimed at a limit of LMs.",
       "Components from Section 3; caps and window sizes measured in Table 3.",
       function (g) {
         var defs = [
           ["SEARCH", C.blue, ["find_file · search_file · search_dir", "≤ 50 results per query; vague ones rejected"]],
           ["VIEWER", C.blue, ["open shows a window of ≤ 100 lines", "scroll_down · scroll_up · goto to move"]],
           ["EDIT", C.teal, ["edit replaces a line range in the file", "viewer refreshes right after the edit"]],
           ["CONTEXT", C.purple, ["keep only the last five observations", "every extra line has a fixed cost"]],
           ["GUARDRAILS", C.orange, ["syntax checker runs on each edit", "errors return as environment feedback"]],
           ["WHY IT WORKS", C.ink, ["humans ignore noise; LMs cannot", "small context, sharp feedback"]]
         ];
         var cards = [];
         for (var i = 0; i < 6; i++) {
           var col = i % 2, row = Math.floor(i / 2);
           var x = 40 + col * 455, y = 115 + row * 118;
           var cg = card(g, x, y, 425, 100, defs[i][0], defs[i][1]);
           TX(cg, x + 20, y + 58, defs[i][2][0], { "font-size": 14 });
           TX(cg, x + 20, y + 82, defs[i][2][1], { "font-size": 14, fill: C.dim });
           cards.push(cg);
         }
         return {
           update: function (t) {
             for (var k = 0; k < cards.length; k++) cards[k].setAttribute("opacity", ramp(t, 0.08 + k * 0.12, 4));
           }
         };
       });

  /* ---- 3. the loop ---- */
  step("One command at a time: observe, act, get feedback, repeat.",
       "Context holds the last five observations until the agent submits a diff.",
       function (g) {
         function box(x, y, w, h, title, sub, accent) {
           var bg = card(g, x, y, w, h, title, accent);
           if (sub) TX(bg, x + 20, y + 52, sub, { "font-size": 13, fill: C.dim });
           return bg;
         }
         var issue = box(40, 150, 150, 70, "ISSUE", "GitHub task", C.ink);
         var lm = box(260, 150, 160, 70, "LM AGENT", "picks a command", C.blue);
         var aci = box(490, 150, 180, 70, "ACI", "search·viewer·edit", C.teal);
         var comp = box(740, 150, 180, 70, "COMPUTER", "repo + tests", C.purple);
         var diff = box(260, 360, 160, 60, "UNIFIED DIFF", null, C.orange);
         var tests = box(490, 360, 180, 60, "HIDDEN TESTS", null, C.orange);
         var res = box(740, 360, 180, 60, "RESOLVED?", null, C.teal);
         var a1 = arrow(g, 190, 185, 258, 185, C.dim);
         var a2 = arrow(g, 420, 185, 488, 185, C.blue);
         var a3 = arrow(g, 670, 185, 738, 185, C.teal);
         var a6 = arrow(g, 422, 390, 488, 390, C.dim);
         var a5 = arrow(g, 672, 390, 738, 390, C.dim);
         var a7 = arrow(g, 300, 222, 300, 356, C.orange);
         var back = S("polyline", {
           points: "830,222 830,285 355,285 355,226", fill: "none",
           stroke: C.teal, "stroke-width": 2
         }, g);
         var backTip = S("polygon", { points: "355,220 350,230 360,230", fill: C.teal }, g);
         var f1 = TX(g, 470, 275, "windowed obs. + guardrail feedback", { "font-size": 14, fill: C.teal });
         var f3 = TX(g, 145, 295, "submit patch", { "font-size": 13, fill: C.orange });
         var els = [issue, lm, aci, comp, diff, tests, res, a1, a2, a3, a6, a5, a7, back, backTip, f1, f3];
         return {
           update: function (t) {
             for (var k = 0; k < els.length; k++) els[k].setAttribute("opacity", ramp(t, 0.05 + k * 0.05, 5));
           }
         };
       });
  /* ---- 4. ablations ---- */
  step("Every component earns its keep: remove one at a time and the resolve rate drops.",
       "Table 3 (SWE-bench Lite): each row changes ONE component — rows are not cumulative.",
       function (g) {
         var left = card(g, 40, 118, 560, 344, "TABLE 3 ABLATIONS — LITE, % RESOLVED", C.teal);
         var rows = [
           ["Full SWE-agent (baseline)", 18.0, C.teal],
           ["No edit action", 10.3, C.red],
           ["Iterative search", 12.0, C.orange],
           ["Full-file viewer", 12.7, C.orange],
           ["Full context history", 15.0, C.orange],
           ["No demonstration", 16.3, C.orange]
         ];
         var bars = [];
         for (var k = 0; k < rows.length; k++) {
           bars.push(hbar(left, 70, 182 + k * 46, 290, rows[k][0], rows[k][1], 20, rows[k][2]));
         }
         var right = card(g, 632, 118, 288, 344, "READ ONE ROW AT A TIME", C.blue);
         var notes = [
           "Each row removes ONE",
           "component from the full",
           "agent. Rows are NOT",
           "cumulative.",
           " ",
           "Biggest drop: losing the",
           "edit action — 18.0 to",
           "10.3. Source: Table 3."
         ];
         for (var j = 0; j < notes.length; j++) {
           TX(right, 652, 182 + j * 28, notes[j], { "font-size": 14, fill: j === 4 ? C.ink : C.sub });
         }
         return {
           update: function (t) {
             for (var k = 0; k < bars.length; k++) bars[k].__set(ramp(t, 0.08 + k * 0.09, 3));
           }
         };
       });

  /* ---- 5. headline ---- */
  step("Headline: 12.47% of full SWE-bench, 18.00% of Lite — with GPT-4 Turbo.",
       "SWE-agent · NeurIPS 2024 · SWE-bench full & Lite, HumanEvalFix.",
       function (g) {
         var full = card(g, 40, 126, 430, 254, "SWE-bench FULL", C.teal);
         TX(full, 64, 248, "12.47%", { "font-size": 62, "font-weight": 800, fill: C.teal });
         TX(full, 64, 284, "286 of 2,294 issues solved", { "font-size": 16, fill: C.ink });
         TX(full, 64, 312, "base LM: GPT-4 Turbo", { "font-size": 14, fill: C.dim });
         var lite = card(g, 500, 126, 420, 254, "SWE-bench LITE", C.blue);
         TX(lite, 524, 248, "18.00%", { "font-size": 62, "font-weight": 800, fill: C.teal });
         TX(lite, 524, 284, "54 of 300 issues", { "font-size": 16, fill: C.ink });
         TX(lite, 524, 312, "previous best: 3.8% (RAG)", { "font-size": 14, fill: C.orange });
         var strip = card(g, 40, 400, 880, 78, null, C.purple);
         TX(strip, 64, 434, "HumanEvalFix (code debugging): 87.7% pass@1 on Python — best of all compared systems.", { "font-size": 15, fill: C.ink });
         TX(strip, 64, 460, "Paper's own caveat: 88–131× more costly per resolved issue, for a 6.7× better resolve rate.", { "font-size": 13, fill: C.dim });
         var els = [full, lite, strip];
         return {
           update: function (t) {
             for (var k = 0; k < els.length; k++) els[k].setAttribute("opacity", ramp(t, 0.1 + k * 0.15, 3));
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
    TX(svg, 40, 54, "SWE-agent: the interface is the method", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Agent–computer interfaces for automated software engineering · NeurIPS 2024", { "font-size": 16, fill: C.sub });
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