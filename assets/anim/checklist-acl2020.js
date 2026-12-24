/* checklist-acl2020 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/checklist-acl2020.js.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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

  /* ============ scene 1 — the capability x test-type matrix ============ */
  step("Step 1 — pick a task and its capabilities, then cross them with test types.",
    "same skill can break in different ways: MFT tiny cases, INV no-change, DIR direction",
    function (g) {
      var i, r, caps = ["negation", "NER", "temporal", "coreference", "SRL", "fairness"], cols = ["MFT · tiny cases", "INV · no change", "DIR · direction"], cells = [];
      TX(g, 60, 120, "task: sentiment analysis", { "font-size": 15, fill: C.blue });
      for (i = 0; i < 3; i++) TX(g, 260 + i * 200, 140, cols[i], { "font-size": 15, fill: C.sub });
      for (r = 0; r < 6; r++) {
        TX(g, 60, 172 + r * 38, caps[r], { "font-size": 15, fill: C.ink });
        for (i = 0; i < 3; i++) {
          var hot = r === 0 && i === 0;
          cells.push(S("rect", { x: 260 + i * 200, y: 152 + r * 38, width: 180, height: 30, rx: 6, fill: hot ? "rgba(45,212,167,0.14)" : "rgba(238,243,248,0.04)", stroke: hot ? C.teal : C.line, "stroke-width": hot ? 2 : 1.2, opacity: 0 }, g));
        }
      }
      TX(g, 350, 172, "write tests here", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      var note = TX(g, 60, 396, "each cell becomes many tests; failure rate is measured per cell, not per model", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "capabilities" },
        { x: 480, c: C.blue, label: "test types" },
        { x: 760, c: C.orange, label: "cells per task" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.6) / 0.15, 0, 1));
          cnt.set(t > 0.8 ? ["6", "3", "18"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — fill a cell with templates + MLM ============ */
  step("Step 2 — fill one cell: template with lexicon slots, plus rare words from a masked LM.",
    "template + lexicons + MLM suggestions = thousands of cases per cell (toy counts)",
    function (g) {
      var i, a = [], tpl = [["I", 40, C.sub], ["{NEG}", 80, C.orange], ["{VERB}", 80, C.blue], ["the", 50, C.sub], ["{THING}", 80, C.teal]], fill = [["I", 40, C.sub], ["never", 80, C.orange], ["enjoy", 80, C.blue], ["the", 50, C.sub], ["movie.", 80, C.teal]], x = 60;
      for (i = 0; i < 5; i++) {
        a.push(S("rect", { x: x, y: 130, width: tpl[i][1], height: 34, rx: 6, fill: "rgba(238,243,248,0.05)", stroke: tpl[i][2], "stroke-width": 1.5, opacity: 0 }, g));
        a.push(TX(g, x + tpl[i][1] / 2, 153, tpl[i][2] === C.sub ? tpl[i][0] : tpl[i][0], { "font-size": 15, fill: tpl[i][2], "text-anchor": "middle", opacity: 0 }));
        a.push(S("rect", { x: x, y: 200, width: fill[i][1], height: 34, rx: 6, fill: "rgba(45,212,167,0.10)", stroke: fill[i][2], "stroke-width": 1.5, opacity: 0 }, g));
        a.push(TX(g, x + fill[i][1] / 2, 223, fill[i][0], { "font-size": 15, fill: fill[i][2], "text-anchor": "middle", opacity: 0 }));
        x += tpl[i][1] + 8;
      }
      a.push(S("path", { d: "M480 168 L480 196", stroke: C.teal, "stroke-width": 2.2, opacity: 0 }, g));
      a.push(S("path", { d: "M474 196 L480 206 L486 196 z", fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, 60, 268, "lexicons: not/never/rarely × love/hate/enjoy × food/movie/service", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 292, "masked LM suggests rare words (+5,000 per cell, toy) — scaling is cheap", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 330, "example case: \"I never enjoy the movie.\"  (toy fills)", { "font-size": 15, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "template combos (toy)" },
        { x: 480, c: C.orange, label: "MLM words / cell" },
        { x: 760, c: C.blue, label: "cases shown (toy)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.025) / 0.1, 0, 1));
          cnt.set(t > 0.8 ? ["27", "5,000", "10,000"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — one real failure ============ */
  step("Step 3 — run the cases: a 'state of the art' model misreads negated praise.",
    "'The food is not poor.' is negative; the commercial model calls it positive 54.2% of the time",
    function (g) {
      var i, toks = [["The", 46], ["food", 52], ["is", 30], ["not", 40], ["poor.", 52]], x = 60, a = [];
      for (i = 0; i < 5; i++) {
        a.push(S("rect", { x: x, y: 124, width: toks[i][1], height: 36, rx: 6, fill: toks[i][0] === "not" ? "rgba(245,166,35,0.14)" : "rgba(238,243,248,0.06)", stroke: toks[i][0] === "not" ? C.orange : C.line, "stroke-width": 1.5, opacity: 0 }, g));
        a.push(TX(g, x + toks[i][1] / 2, 148, toks[i][0], { "font-size": 16, fill: toks[i][0] === "not" ? C.orange : C.ink, "text-anchor": "middle", opacity: 0 }));
        x += toks[i][1] + 8;
      }
      a.push(S("path", { d: "M180 168 L180 196", stroke: C.sub, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M174 196 L180 206 L186 196 z", fill: C.sub, opacity: 0 }, g));
      a.push(TX(g, 60, 228, "expected: negative", { "font-size": 16, fill: C.teal, opacity: 0 }));
      a.push(S("rect", { x: 300, y: 206, width: 260, height: 40, rx: 8, fill: "rgba(244,88,122,0.12)", stroke: C.red, "stroke-width": 1.8, opacity: 0 }, g));
      a.push(TX(g, 430, 232, "model says: positive  ✗", { "font-size": 16, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      var bars = [[C.red, 54.2, "commercial (Google)"], [C.orange, 29.4, "Amazon"]], bw = [];
      for (i = 0; i < 2; i++) {
        bw.push(S("rect", { x: 60, y: 272 + i * 34, width: 0, height: 22, rx: 4, fill: bars[i][0], opacity: 0 }, g));
        a.push(TX(g, 380, 289 + i * 34, bars[i][2] + "  " + bars[i][1] + "%", { "font-size": 15, fill: C.ink, opacity: 0 }));
      }
      var note = TX(g, 60, 366, "(real) negation at sentence end: 90-100% failure for all 3 commercial models", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "commercial (Google)" },
        { x: 480, c: C.orange, label: "Amazon" },
        { x: 760, c: C.red, label: "end-negation (real)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.1, 0, 1));
          for (i = 0; i < bw.length; i++) {
            bw[i].setAttribute("width", bars[i][1] / 100 * 300 * ease(clamp((t - 0.35 - i * 0.12) / 0.3, 0, 1)));
            bw[i].setAttribute("opacity", 1);
          }
          note.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
          cnt.set(t > 0.8 ? ["54.2%", "29.4%", "90-100%"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — failure-rate heat across cells ============ */
  step("Step 4 — report a failure rate per cell: rates localize bugs, averages hide them.",
    "heat = failure rate in that cell (toy except the real 54.2% and 90-100% figures)",
    function (g) {
      var i, r, caps = ["negation", "NER", "temporal", "coreference", "SRL", "fairness"], cols = ["MFT", "INV", "DIR"];
      var rates = [[54.2, 18.0, 95.0], [12.1, 9.4, 15.2], [8.4, 6.1, 11.9], [31.7, 22.5, 27.3], [22.9, 14.8, 19.6], [44.0, 30.2, 38.1]];
      function col(v) { return v > 40 ? C.red : v > 15 ? C.orange : C.teal; }
      for (r = 0; r < 6; r++) {
        TX(g, 60, 172 + r * 38, caps[r], { "font-size": 15, fill: C.ink });
        for (i = 0; i < 3; i++) {
          var v = rates[r][i];
          S("rect", { x: 260 + i * 200, y: 152 + r * 38, width: 180, height: 30, rx: 6, fill: col(v), opacity: 0 }, g).setAttribute("data-o", "1");
        }
      }
      var cells = g.querySelectorAll("rect[data-o]"), k = 0;
      for (r = 0; r < 6; r++) for (i = 0; i < 3; i++) {
        var v2 = rates[r][i];
        cells[k].setAttribute("fill-opacity", "0.25");
        cells[k].setAttribute("opacity", "0");
        k++;
      }
      var labs = [];
      for (r = 0; r < 6; r++) for (i = 0; i < 3; i++) {
        labs.push(TX(g, 350 + i * 200, 172 + r * 38, rates[r][i].toFixed(1) + "%", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      for (i = 0; i < 3; i++) TX(g, 260 + i * 200, 140, cols[i], { "font-size": 15, fill: C.sub });
      legend(g, [{ c: C.teal, label: "< 15% (toy)" }, { c: C.orange, label: "15-40% (toy)" }, { c: C.red, label: "> 40% (real: 54.2, 90-100)" }], 396);
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "negation MFT (real)" },
        { x: 480, c: C.red, label: "end-negation (real)" },
        { x: 760, c: C.teal, label: "cells per task" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", clamp((t - i * 0.015) / 0.1, 0, 1));
          for (i = 0; i < labs.length; i++) labs[i].setAttribute("opacity", clamp((t - 0.4 - i * 0.012) / 0.1, 0, 1));
          cnt.set(t > 0.85 ? ["54.2%", "90-100%", "18"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — fix and re-test loop ============ */
  step("Step 5 — testing is a loop: find failing cells, fix, re-run until rates drop.",
    "the CheckList team's commercial customers fixed real bugs this way; re-runs confirm",
    function (g) {
      var i, a = [], boxes = [[80, 140, "run the matrix"], [400, 140, "find failing cells"], [400, 250, "fix model / data"], [80, 250, "re-run"]];
      for (i = 0; i < 4; i++) {
        a.push(S("rect", { x: boxes[i][0], y: boxes[i][1], width: 200, height: 44, rx: 9, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, g));
        a.push(TX(g, boxes[i][0] + 100, boxes[i][1] + 28, boxes[i][2], { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(S("path", { d: "M284 162 L396 162", stroke: C.sub, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M396 156 L406 162 L396 168 z", fill: C.sub, opacity: 0 }, g));
      a.push(S("path", { d: "M500 188 L500 246", stroke: C.sub, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M494 246 L500 256 L506 246 z", fill: C.sub, opacity: 0 }, g));
      a.push(S("path", { d: "M396 272 L284 272", stroke: C.sub, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M284 266 L274 272 L284 278 z", fill: C.sub, opacity: 0 }, g));
      a.push(S("path", { d: "M180 246 L180 188", stroke: C.sub, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M174 188 L180 178 L186 188 z", fill: C.sub, opacity: 0 }, g));
      a.push(TX(g, 640, 150, "users wrote 2× more tests", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 640, 176, "and found ≈3× more bugs", { "font-size": 15, fill: C.sub, opacity: 0 }));
      var bw = [S("rect", { x: 60, y: 330, width: 0, height: 20, rx: 4, fill: C.red }, g), S("rect", { x: 60, y: 360, width: 0, height: 20, rx: 4, fill: C.teal }, g)];
      var bl = [TX(g, 60, 322, "before fix: 54.2% (real)", { "font-size": 14, fill: C.dim, opacity: 0 }), TX(g, 60, 396, "after fix: 8.4% (toy)", { "font-size": 14, fill: C.dim, opacity: 0 })];
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "tests written (users)" },
        { x: 480, c: C.teal, label: "bugs found (≈)" },
        { x: 760, c: C.orange, label: "grading is a" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.1, 0, 1));
          bw[0].setAttribute("width", 54.2 / 100 * 300 * ease(clamp((t - 0.4) / 0.25, 0, 1)));
          bw[1].setAttribute("width", 8.4 / 100 * 300 * ease(clamp((t - 0.55) / 0.25, 0, 1)));
          for (i = 0; i < bl.length; i++) bl[i].setAttribute("opacity", clamp((t - 0.5 - i * 0.1) / 0.12, 0, 1));
          cnt.set(t > 0.85 ? ["2×", "3×", "loop"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 6 — headline failure rates (headline result) ============ */
  step("Headline: CheckList failure rates on 'state of the art' systems (lower is better).",
    "Tables 1 and 3: negation, QA superlatives, taxonomy and gender-bias cells",
    function (g) {
      var i, rows = [
        { n: "Negation MFT · Google", v: 54.2, l: "54.2%", c: C.red },
        { n: "Negation MFT · Amazon", v: 29.4, l: "29.4%", c: C.orange },
        { n: "Negation at end · all 3", v: 95, l: "90-100%", c: C.red },
        { n: "QA superlative MFT", v: 91.3, l: "91.3%", c: C.red },
        { n: "QA taxonomy MFT", v: 82.4, l: "82.4%", c: C.orange },
        { n: "QA gender bias", v: 89.1, l: "89.1% picks man", c: C.red }
      ], bars = [], vls = [];
      TX(g, 380, 122, "failure rate (%) — accuracy never showed these", { "font-size": 14, fill: C.dim });
      for (i = 0; i < rows.length; i++) {
        TX(g, 370, 160 + i * 40, rows[i].n, { "font-size": 15, fill: C.ink, "text-anchor": "end" });
        bars.push(S("rect", { x: 380, y: 144 + i * 40, width: 0, height: 22, rx: 4, fill: rows[i].c }, g));
        vls.push(TX(g, 388 + rows[i].v / 100 * 420, 161 + i * 40, rows[i].l, { "font-size": 14, fill: C.ink, opacity: 0 }));
      }
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "negation MFT (Google)" },
        { x: 480, c: C.red, label: "end-negation, all 3" },
        { x: 760, c: C.blue, label: "bugs found (≈)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < bars.length; i++) bars[i].setAttribute("width", rows[i].v / 100 * 420 * ease(clamp((t - 0.1 - i * 0.09) / 0.35, 0, 1)));
          for (i = 0; i < vls.length; i++) vls[i].setAttribute("opacity", clamp((t - 0.5 - i * 0.06) / 0.12, 0, 1));
          cnt.set(t > 0.85 ? ["54.2%", "90-100%", "3×"] : ["", "", ""]);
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
    TX(svg, 40, 54, "CheckList: test behavior, not accuracy", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Cross capabilities with test types (MFT/INV/DIR): per-cell failure rates expose hidden bugs", { "font-size": 17, fill: C.sub });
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